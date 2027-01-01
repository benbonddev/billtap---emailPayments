// The combined view (07 "The combined view", DD-06, DD-38, DD-45; S3 notes, section 5): one
// computation of "what's paid, and what's still owed?" for an occurrence, used by the engine's
// matching and coverage tests and by every surface through `combineCycle`.

import { addDays, dayNumber } from '../core/civilDate';
import { emailDerived, readEmailDerived } from '../core/emailDerived';
import type { EmailDerived } from '../core/emailDerived';
import type { Cents, CivilDate, OccurrenceKey } from '../core/types';
import type { HostOccurrence } from '../ports/host';
import type { EmailCycleView } from '../app/types';
import { near } from './balance';
import type { CombinedCycle, EngineState } from './types';
import { figuresOf, findOccurrence, monthOf, movesOf, paidOf, recordedFacts, rowCounts, rowsOf, runsOf } from './month';
import type { EmailCycleFacts, RefundFact } from './month';
import { amountKnown, billOfState, markOf, movesFor, onTwoMonths, remembered } from './months';
import type { Bill, Neighbour } from './months';

export { autopaySpan, billerDue, correctionFor, emailHeldByBilltap, entryNumbers, findOccurrence, numbersConflict, overlayFor, withinDays } from './month';
export type { EmailCycleFacts, RefundFact, UserAnswer } from './month';
export { clearedBy, pastDueToldAgain } from './months';

/** Every field of the engine's facts is in the view, those of its entries included (C12, "The seam"). */
type EveryField<T> = T extends readonly (infer E)[] ? readonly EveryField<E>[]
  : T extends object ? { readonly [K in keyof T]-?: EveryField<Exclude<T[K], undefined>> } : T;
export type HoldsEveryFact<View> = EveryField<View> extends EveryField<EmailCycleFacts> ? true : false;
export const VIEW_HOLDS_EVERY_FACT: HoldsEveryFact<EmailCycleView> = true;

/** The combined arithmetic for one occurrence (07 steps 1 to 8 with DD-38 and DD-45; C12). */
export function combineFacts(host: HostOccurrence, f: EmailCycleFacts): CombinedCycle {
  const rows = rowsOf(host, f);
  // Email payments: accepted ones count unless held by BillTap (linked, or paired by the same-payment test).
  const countedEmail = f.emailPayments.filter((e) => e.status === 'accepted' && !rows.heldBy.has(e.ref));
  const countedPayments = [
    ...rows.billtap.filter(rowCounts).map((r) => ({ side: 'billtap' as const, id: r.paymentId, amountCents: r.amountCents, paidOn: r.paidOn })),
    ...countedEmail.map((e) => ({ side: 'email' as const, id: e.ref, amountCents: e.amountCents, paidOn: e.paidOn })),
  ];
  const flaggedPayments = rows.billtap.filter((r) => r.flagged).map((r) => r.paymentId);
  const totalsCents = countedPayments.reduce((s, p) => s + p.amountCents, 0);

  // Step 3. A closed state owes nothing, unless the $0.00 it stands for came with an email that may only repeat a bill.
  const again = closedByStatement(f.closed?.reason) && f.figuresShown.some((g) => g.own !== true && g.amountCents === 0 && g.again === true && g.asOf === f.closed?.asOf);
  if (f.closed !== undefined && !again) {
    return {
      owedCents: 0, remainingCents: 0, settled: true, countedPayments, flaggedPayments, notYetScheduledCents: 0,
      totalsCents: f.closed.reason === 'details_removed' ? 0 : totalsCents, basis: 'closed',
    };
  }
  // Steps 4 and 5, under every reading the month's figures allow (C12).
  const { low, high } = figuresOf(host, f, rows);
  return {
    owedCents: f.expected?.amountCents ?? host.owedCents,
    remainingCents: high,
    ...(low < high ? { atLeastCents: low } : {}),
    settled: high === 0 && flaggedPayments.length === 0,
    countedPayments,
    flaggedPayments,
    notYetScheduledCents: Math.max(0, high - (f.scheduled?.amountCents ?? 0)),
    totalsCents,
    basis: f.balanceAsOf !== undefined ? 'balance' : f.expected !== undefined ? 'expected' : 'billtap',
  };
}

const closedByStatement = (reason: NonNullable<EmailCycleFacts['closed']>['reason'] | undefined): boolean =>
  reason === 'nothing_due' || reason === 'settled_per_statement';

/** The exported combined reader (DD-06): BillTap's reader and the engine call this one function. */
export function combineCycle(host: HostOccurrence, view: EmailDerived<EmailCycleView>): EmailDerived<CombinedCycle> {
  return emailDerived(combineFacts(host, readEmailDerived(view)));
}

/** Cycle facts from stored records (S3 notes, item 12; C12); S6's `cycleViews` adds cards and links to the same mapping. */
export function cycleFacts(key: OccurrenceKey, state: EngineState): EmailCycleFacts {
  const found = findOccurrence(state, key);
  if (found === undefined) return recordedFacts(key, state);
  const bill = billOfState(state, found.billId);
  const i = bill.months.findIndex((m) => m.key === key);
  if (i < 0) return recordedFacts(key, state);
  return remembered(bill, `facts|${i}`, () => factsAmong(bill, i));
}

/** A month's own facts, with what an email gave again and what the bill's other months did to its money. */
function factsAmong(bill: Bill, i: number): EmailCycleFacts {
  const { facts, again } = bill.months[i] as Neighbour;
  const moves = movesFor(bill, i, Infinity, true);
  const civil = (day: number): CivilDate => addDays('1970-01-01', day);
  const refunds: RefundFact[] = [
    ...moves.credits,
    ...moves.out.map((r): RefundFact => ({ on: civil(r.on), amountCents: r.cents, moved: 'out', ...(r.older === true ? { older: true } : {}) })),
    ...moves.shown.map((r): RefundFact => ({ on: civil(r.on), amountCents: r.cents, moved: 'out', ...(r.older === true ? { older: true } : {}), shown: true })),
    ...moves.carried.map((c): RefundFact => ({ on: civil(c.on), amountCents: c.cents, moved: 'in', ...(c.endedOn === null ? {} : { endedOn: civil(c.endedOn) }) })),
  ];
  const maybeOne = [...(facts.maybeOne ?? []), ...(onTwoMonths(bill).get(i) ?? [])];
  return {
    ...facts,
    ...(maybeOne.length === 0 ? {} : { maybeOne }),
    figuresShown: facts.figuresShown.map((g) => (again.figures.has(markOf(g)) ? { ...g, again: true as const } : g)),
    ...(refunds.length === 0 ? {} : { refunds }),
    ...(moves.words.length === 0 ? {} : { laterWords: moves.words.map((w) => ({ on: civil(w.on), ...(w.exact ? { exact: true as const } : {}) })) }),
  };
}

/** A month that the balance question names beside the one it asks about (C12, "It asks for everything the biller shows"). */
export interface OtherMonth {
  readonly occurrence: OccurrenceKey;
  /** What BillTap has it owing, the higher of two figures; absent where nothing says what its bill was. */
  readonly remainingCents?: Cents;
  readonly atLeastCents?: Cents;
  /** BillTap has read no bill of it, so it may not be on the biller's page yet. */
  readonly unread?: true;
}

/**
 * The other months of the bill that BillTap has as owing: each it has read or been told something of, each that has come
 * due, and the next month once this one's due date has passed.
 */
export function otherMonthsOwe(key: OccurrenceKey, state: EngineState, today: CivilDate): OtherMonth[] {
  const found = findOccurrence(state, key);
  if (found === undefined) return [];
  const { months } = billOfState(state, found.billId);
  const i = months.findIndex((m) => m.key === key);
  const now = dayNumber(today);
  return months.flatMap((n, x): OtherMonth[] => {
    if (x === i || n.host.state === 'canceled') return [];
    const told = n.statedOn.length > 0 || n.month.notices.length > 0 || n.paidOn.length > 0 || n.month.answer !== undefined || n.month.zeros.length > 0;
    const passed = i >= 0 && (months[i] as Neighbour).due < now;
    if (!told && n.due > now && !(x === i + 1 && passed)) return [];
    const c = combinedOf(n.key, state);
    if (c === undefined || c.remainingCents === 0) return [];
    const amount = !amountKnown(n, Infinity) ? {} : {
      remainingCents: c.remainingCents, ...(c.atLeastCents === undefined ? {} : { atLeastCents: c.atLeastCents }),
    };
    return [{ occurrence: n.key, ...amount, ...(n.statedOn.length === 0 ? { unread: true as const } : {}) }];
  });
}

/** The payments a month counts, by every name each goes by: what the user's answer to its question keeps. */
export function countedNames(key: OccurrenceKey, state: EngineState): string[] {
  const found = findOccurrence(state, key);
  if (found === undefined) return [];
  const facts = recordedFacts(key, state);
  return [...new Set(paidOf(facts, rowsOf(found.occurrence, facts)).filter((p) => p.endedOn === null).flatMap((p) => p.names))].sort();
}

/**
 * Whether a payment that a statement of a day may have reflected has ended since: one dated by it, or up to five days
 * after it (rule 4).
 */
export function anyEndedSince(key: OccurrenceKey, state: EngineState, statementDate: CivilDate): boolean {
  const found = findOccurrence(state, key);
  if (found === undefined) return false;
  const facts = recordedFacts(key, state);
  const day = dayNumber(statementDate);
  return paidOf(facts, rowsOf(found.occurrence, facts)).some((p) => (p.on <= day || near(p.on, day)) && p.endedOn !== null && p.endedOn > day);
}

/**
 * The days of the month's own statements that nothing accounts for and that may count a payment (C12): there the day it
 * came back decides what is owed.
 */
export function statementsMayCount(key: OccurrenceKey, state: EngineState, name: string): CivilDate[] {
  const found = findOccurrence(state, key);
  if (found === undefined) return [];
  const facts = cycleFacts(key, state);
  const month = monthOf(found.occurrence, facts, rowsOf(found.occurrence, facts));
  const readings = runsOf(month, movesOf(facts)).flatMap((r) => r.readings);
  const days = readings.filter((r) => r.alone === true && r.amount > 0 && [...r.counts].some((p) => p.names.includes(name))).map((r) => r.on);
  return [...new Set(days)].map((d) => addDays('1970-01-01', Math.floor(d)));
}

const COMBINED = new WeakMap<EngineState, Map<OccurrenceKey, CombinedCycle>>();

/** The combined state of an occurrence in an engine state, or undefined when the host read has no such occurrence. */
export function combinedOf(key: OccurrenceKey, state: EngineState): CombinedCycle | undefined {
  const known = COMBINED.get(state) ?? new Map<OccurrenceKey, CombinedCycle>();
  COMBINED.set(state, known);
  const worked = known.get(key);
  if (worked !== undefined) return worked;
  const found = findOccurrence(state, key);
  if (found === undefined) return undefined;
  const combined = combineFacts(found.occurrence, cycleFacts(key, state));
  known.set(key, combined);
  return combined;
}
