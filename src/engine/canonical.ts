// One canonical order for every collection the engine reads (principle 3: "The same email, rules and stored verdict
// always give the same result"; 03:21, arrival order never decides; code review cycle 18, F2 and its class). The entry
// points (`decide`, `replay`, `displace`) canonicalize what they are handed before any reader runs, and `applyChanges`
// returns canonical state, so no reader's result depends on the order S6 supplies records in. Each function returns
// new arrays and keeps every other property of its argument; nothing is sorted in place.

import { stableStringify } from '../core/digest';
import type { Verdict } from '../records/records';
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
  return sortByKey(cycles.map((c) => c.openRedacted === undefined ? c : {
    ...c, openRedacted: { ...c.openRedacted, paymentsToCheck: textOrder(c.openRedacted.paymentsToCheck) },
  }), (c) => [c.occurrence]);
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
