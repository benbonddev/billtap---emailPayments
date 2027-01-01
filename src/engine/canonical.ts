// One canonical order for every collection the engine reads (principle 3: "The same email, rules and stored verdict
// always give the same result"; 03:21, arrival order never decides; code review cycle 18, F2 and its class). The entry
// points (`decide`, `replay`, `displace`) canonicalize what they are handed before any reader runs, and `applyChanges`
// returns canonical state, so no reader's result depends on the order S6 supplies records in. Each function returns
// new arrays and keeps every other property of its argument; nothing is sorted in place.

import { stableStringify } from '../core/digest';
import type { CycleState, Verdict } from '../records/records';
import type { HostBill } from '../ports/host';
import type { DisplaceInput } from './displace';
import { KIND_RANK } from './claimOrder';
import type { ClaimView, DecideInput, DecisionContext, EngineEvent, EngineState, ReportedFailure } from './types';

type KeyPart = string | number;

const textOrder = <T extends string>(xs: readonly T[]): T[] => xs.slice().sort();

function canonicalCalendar(calendar: DecideInput['calendar']): DecideInput['calendar'] {
  return { ...calendar, closuresAdded: textOrder(calendar.closuresAdded), closuresRemoved: textOrder(calendar.closuresRemoved) };
}

function canonicalCycles(cycles: EngineState['cycles']): EngineState['cycles'] {
  return sortByKey(cycles.map((c) => ({
    ...c,
    ...(c.openRedacted === undefined ? {} : { openRedacted: { ...c.openRedacted, paymentsToCheck: textOrder(c.openRedacted.paymentsToCheck) } }),
    ...(c.shownOwed === undefined ? {} : { shownOwed: owedOrder(c.shownOwed) }),
    ...(c.ownStated === undefined ? {} : { ownStated: owedOrder(c.ownStated) }),
    ...(c.credits === undefined ? {} : { credits: sortByKey(c.credits, (x) => [x.on, x.id]) }),
    ...(c.answered === undefined ? {} : {
      answered: { ...c.answered, counted: textOrder(c.answered.counted), read: sortByKey(c.answered.read, (n) => [n]) },
    }),
  })), (c) => [c.occurrence]);
}

/** One amount given for a cycle as of a day (`CycleState.shownOwed`, `ownStated`; C12). */
export type DatedFigure = NonNullable<CycleState['ownStated']>[number];
export type ReadCredit = NonNullable<CycleState['credits']>[number];

/** Figures by day, one with no day first, then by amount and what it means. */
export function owedOrder<F extends DatedFigure>(figures: readonly F[]): F[] {
  return sortByKey(figures, (f) => [f.asOf ?? '', f.amountCents, f.meaning ?? '']);
}

/**
 * What the cycle's own statements gave, in order. The set is stored only where the cycle's amount and its day do not say it
 * all: one statement read, with a date of its own, is `expected` as of `statementDate`.
 */
export function ownStated(cs: CycleState | undefined): readonly DatedFigure[] {
  if (cs?.ownStated !== undefined) return cs.ownStated;
  const given = cs?.expected;
  const asOf = given?.asOf ?? cs?.statementDate;
  return given === undefined || asOf === undefined || (given.basis !== 'statement' && given.basis !== 'minimum_due')
    ? [] : [{ amountCents: given.amountCents, asOf, ...(given.basis === 'minimum_due' ? { meaning: 'minimum_due' as const } : {}) }];
}

/**
 * Those of a month's own figures that count for what the user tracks (A39). On a card a figure of another meaning stands in
 * only while the month has none of the tracked one, whatever their days. An amount due of $0.00 may only say that the minimum
 * is paid, and the minimum never stands for the balance; of a card tracked by its minimum any $0.00 says that nothing is owed.
 */
export function trackedFigures<F extends DatedFigure>(figures: readonly F[], target: 'statement_balance' | 'minimum_due' | undefined): readonly F[] {
  if (target === undefined) return figures;
  const means = (f: F): string => f.meaning ?? 'statement_balance';
  const known = figures.some((f) => means(f) === target);
  return figures.filter((f) => means(f) === target ||
    (target === 'minimum_due' ? !known || f.amountCents === 0 : !known && f.meaning === 'due' && f.amountCents > 0));
}

/**
 * The month's amount by its own statements: the one kept, which the newest of them gave, or, where that figure is left out
 * (A39), the newest that counts.
 */
export function expectedOf(cs: CycleState | undefined, target: 'statement_balance' | 'minimum_due' | undefined): Pick<NonNullable<CycleState['expected']>, 'amountCents' | 'basis'> | undefined {
  const given = cs?.expected, figures = ownStated(cs), counted = trackedFigures(figures, target);
  const gave = figures.filter((f) => f.amountCents === given?.amountCents && f.asOf === (given.asOf ?? cs?.statementDate));
  if (gave.length === 0 || gave.some((f) => counted.includes(f))) return given;
  const left = counted.filter((f) => f.amountCents > 0).pop() ?? counted[counted.length - 1];
  return left === undefined ? undefined : { amountCents: left.amountCents, basis: left.meaning === 'minimum_due' ? 'minimum_due' : 'statement' };
}

/** 2 for a figure whose email prints its day, 1 for one that prints no date at all, 0 for one that prints only a due date. */
const printed = (f: DatedFigure): number => (f.sent === undefined ? 2 : f.undated === true ? 1 : 0);

/**
 * The set with a figure in it: one entry for an amount, a day and, on a card, a meaning. Of the same amount and day, the one printed with that
 * date stands before the one sent on it, and an email with no date at all before one with a due date, since it asks (C12).
 */
export function withStated<F extends DatedFigure>(figures: readonly F[], figure: F): F[] {
  const same = figures.find((f) => f.amountCents === figure.amountCents && f.asOf === figure.asOf && f.meaning === figure.meaning);
  if (same !== undefined && printed(same) >= printed(figure)) return owedOrder(figures);
  return owedOrder([...figures.filter((f) => f !== same), figure]);
}

/** The set with a refund in it: one entry for one email's refund; an answer to its question takes the entry's place. */
export function withCredits(credits: readonly ReadCredit[], credit: ReadCredit): ReadCredit[] {
  return sortByKey([...credits.filter((c) => c.id !== credit.id), credit], (c) => [c.on, c.id]);
}

/** One entry of `EmailCycleFacts.figuresShown`: an amount given for the month, by its own statement or by a notice. */
export interface ShownFigure {
  readonly amountCents: number;
  readonly asOf?: string;
  readonly own?: true;
  readonly sent?: true;
  readonly undated?: true;
  readonly again?: true;
}

/** Every figure that counts for a cycle, worked out from its two sets (C12, "The seam"; A39). */
export function figuresShown(cs: CycleState | undefined, target: 'statement_balance' | 'minimum_due' | undefined): ShownFigure[] {
  return [
    ...trackedFigures(ownStated(cs), target).map(({ meaning: _meaning, ...f }): ShownFigure => ({ ...f, own: true })),
    ...owedOrder(cs?.shownOwed ?? []),
  ];
}

/** Numbers compare as numbers; ids, keys, dates and kinds compare as text, as the engine's own sorts do. */
function comparePart(a: KeyPart, b: KeyPart): number {
  if (typeof a === 'number' && typeof b === 'number') return a - b;
  const x = String(a);
  const y = String(b);
  return x < y ? -1 : x > y ? 1 : 0;
}

/**
 * The collection ordered by its key; two members with equal keys are ordered by their canonical JSON, computed only for
 * that tie (`stableStringify` refuses non-plain data, so a tie between non-plain values throws).
 */
export function sortByKey<T>(xs: readonly T[], key: (x: T) => readonly KeyPart[]): T[] {
  const keyed = xs.map((x) => ({ x, k: key(x), s: undefined as string | undefined }));
  const text = (e: (typeof keyed)[number]): string => (e.s ??= stableStringify(e.x));
  keyed.sort((a, b) => {
    for (let i = 0; i < Math.max(a.k.length, b.k.length); i++) {
      const c = comparePart(a.k[i] ?? '', b.k[i] ?? '');
      if (c !== 0) return c;
    }
    const ta = text(a);
    const tb = text(b);
    return ta < tb ? -1 : ta > tb ? 1 : 0;
  });
  return keyed.map((e) => e.x);
}

/** A claim with its amounts by meaning and its identifiers by (meaning, value). */
export function canonicalClaim<C extends ClaimView>(c: C): C {
  return {
    ...c,
    amounts: sortByKey(c.amounts, (a) => [a.meaning]),
    identifiers: sortByKey(c.identifiers, (i) => [i.meaning, i.value]),
  };
}

/** An interpretation's claims by (kind rank, effective date, kind): 03's deciding order of kinds first. */
function canonicalClaims(claims: readonly ClaimView[]): ClaimView[] {
  return sortByKey(claims.map(canonicalClaim), (c) => [KIND_RANK[c.kind], c.effectiveDate, c.kind]);
}

function canonicalInterpretations(list: EngineEvent['interpretations']): EngineEvent['interpretations'] {
  return sortByKey(
    list.map((i) => ({ ...i, claims: canonicalClaims(i.claims) })),
    (i) => [i.binding.bindingId, i.binding.revision],
  );
}

/** Events by index, each event's interpretations by (binding ID, revision). */
export function canonicalEvents(events: readonly EngineEvent[]): EngineEvent[] {
  return sortByKey(events.map((e) => ({ ...e, interpretations: canonicalInterpretations(e.interpretations) })), (e) => [e.eventIndex]);
}

/** Host bills by ID; their occurrences by (due date, key); each occurrence's payments by (date paid, payment ID). */
export function canonicalHost(bills: readonly HostBill[]): HostBill[] {
  return sortByKey(
    bills.map((b) => ({
      ...b,
      occurrences: sortByKey(
        b.occurrences.map((o) => ({
          ...o, payments: sortByKey(o.payments, (p) => [p.paidOn, p.paymentId]),
          ...(o.replaces === undefined ? {} : { replaces: textOrder(o.replaces) }),
        })),
        (o) => [o.dueDate, o.key],
      ),
    })),
    (b) => [b.billId],
  );
}

function canonicalFailures(list: readonly ReportedFailure[]): ReportedFailure[] {
  return sortByKey(
    list.map((f) => ({ ...f, claim: canonicalClaim(f.claim) })),
    (f) => [f.claim.effectiveDate, f.claim.kind, f.observationId],
  );
}

/** A verdict with its verified signers by (domain, selector). */
export function canonicalVerdict(v: Verdict): Verdict {
  return { ...v, reasonCodes: textOrder(v.reasonCodes), verifiedSigners: sortByKey(v.verifiedSigners, (s) => [s.domain, s.selector]) };
}

export function canonicalState<S extends EngineState>(state: S): S {
  return {
    ...state,
    bindings: sortByKey(state.bindings.map((b) => ({ ...b, signingDomains: textOrder(b.signingDomains) })), (b) => [b.bindingId, b.revision]),
    host: canonicalHost(state.host),
    cycles: canonicalCycles(state.cycles),
    attempts: sortByKey(state.attempts, (a) => [a.id]),
    allocations: sortByKey(state.allocations, (a) => [a.id]),
    overlays: sortByKey(state.overlays, (o) => [o.id]),
    pending: sortByKey(state.pending.map((p) => ({ ...p, countedEmailPayments: textOrder(p.countedEmailPayments) })), (p) => [p.operationId]),
    ...(state.reportedFailures !== undefined ? { reportedFailures: canonicalFailures(state.reportedFailures) } : {}),
  } as S;
}

export function canonicalInput(input: DecideInput): DecideInput {
  return {
    ...canonicalState(input),
    calendar: canonicalCalendar(input.calendar),
    observation: { ...input.observation, verdict: canonicalVerdict(input.observation.verdict) },
    events: canonicalEvents(input.events),
  };
}

export function canonicalContext(ctx: DecisionContext): DecisionContext {
  return {
    ...ctx,
    interpretations: canonicalInterpretations(ctx.interpretations),
    otherEvents: canonicalEvents(ctx.otherEvents),
    calendar: canonicalCalendar(ctx.calendar),
    state: canonicalState(ctx.state),
    selectionState: ctx.selectionState === null ? null : canonicalState(ctx.selectionState),
  };
}

export function canonicalDisplaceInput(input: DisplaceInput): DisplaceInput {
  return {
    ...input,
    cycles: canonicalCycles(input.cycles),
    allocations: sortByKey(input.allocations, (a) => [a.id]),
    attempts: sortByKey(input.attempts, (a) => [a.id]),
    watchRead: canonicalHost(input.watchRead),
  };
}
