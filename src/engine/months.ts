// The months of one bill (C12): what an email gave again (rule 9), and what one month's money may have paid of another
// (rules 13 and 14). `combine.ts` hands the outcome to a month's facts.

import { dayNumber } from '../core/civilDate';
import type { Cents, CivilDate, OccurrenceKey, PaymentId } from '../core/types';
import type { HostBill, HostOccurrence } from '../ports/host';
import type { CycleState } from '../records/records';
import { lastHeldAllocation } from './allocation';
import { charged, choices, leftBy, near, stoodOn } from './balance';
import type { Paid, Refund, Word } from './balance';
import { ownStated, withStated } from './canonical';
import type { DatedFigure, ReadCredit, ShownFigure } from './canonical';
import type { EngineState } from './types';
import {
  billerDue, monthOf, newest, newestOwn, recordedFacts, rowCounts, rowsOf, runLeaves, runsOf, statedOf, total, widest, withinDays, withoutFigure,
  withoutZero,
} from './month';
import type { EmailCycleFacts, MaybeOne, Month, Moves, RefundFact, Run } from './month';

/** One statement of a month and the past-due amounts it showed for the month before; more than one where a day leaves two. */
interface ReadBill {
  readonly figure: DatedFigure;
  readonly on: CivilDate;
  readonly pastDue: readonly Cents[];
}

const cycleStateOf = (state: EngineState, key: OccurrenceKey): CycleState | undefined => state.cycles.find((c) => c.occurrence === key);

/** A bill's months in the order of the biller's due dates (A34). An occurrence that another replaces (DD-09) is no month of its own. */
function otherMonths(bill: HostBill | undefined): HostOccurrence[] {
  const all = bill?.occurrences ?? [];
  const replaced = new Set(all.flatMap((o) => o.replaces ?? []));
  return all.filter((o) => !(o.state === 'canceled' && replaced.has(o.key)))
    .sort((a, b) => (billerDue(a) < billerDue(b) ? -1 : billerDue(a) > billerDue(b) ? 1 : a.key < b.key ? -1 : 1));
}

/**
 * The statements read of a month, with what each showed past due for the month before. The record keeps the past due of a
 * bill and of a notice in one set, so one whose email prints a date is told from one that prints none, and where that
 * still leaves two amounts, or none and one, either counts.
 */
function billsRead(state: EngineState, months: readonly HostOccurrence[], i: number): ReadBill[] {
  const key = months[i]?.key;
  const before = i > 0 ? cycleStateOf(state, (months[i - 1] as HostOccurrence).key)?.shownOwed ?? [] : [];
  return (key === undefined ? [] : ownStated(cycleStateOf(state, key))).flatMap((figure) => {
    const on = figure.asOf;
    if (on === undefined) return [];
    const thatDay = before.filter((o) => o.asOf === on);
    const its = thatDay.filter((o) => o.undated === figure.undated);
    const pastDue = its.length > 0 ? its.map((o) => o.amountCents) : [0, ...thatDay.map((o) => o.amountCents)];
    return [{ figure, on, pastDue }];
  });
}

const sameBill = (a: ReadBill, b: ReadBill): boolean =>
  a.figure.amountCents === b.figure.amountCents && a.figure.meaning === b.figure.meaning && a.pastDue.some((p) => b.pastDue.includes(p));

/** What emails with no statement date gave again for a month (rule 9). */
interface GivenAgain {
  readonly figures: ReadonlySet<string>;
  /** An older month's bill that BillTap could place only by the day it was sent. */
  readonly olderBills: ReadonlySet<string>;
}

export const markOf = (g: { readonly amountCents: Cents; readonly asOf?: string; readonly own?: true }): string => `${g.own === true}|${g.asOf}|${g.amountCents}`;

function givenAgain(state: EngineState, months: readonly HostOccurrence[], i: number, zeros: readonly ShownFigure[]): GivenAgain {
  const key = (months[i] as HostOccurrence).key;
  const cs = cycleStateOf(state, key);
  const figures = new Set<string>();
  const olderBills = new Set<string>();
  const mine = billsRead(state, months, i);
  const older = months.slice(0, i).flatMap((_m, n) => billsRead(state, months, n));
  const before = (a: string | undefined, b: string): boolean => a !== undefined && a < b;
  for (const b of mine) {
    const { figure } = b;
    if (figure.sent !== true) continue;
    const own = { ...figure, own: true as const };
    const given = mine.some((x) => x.on < b.on && x.figure.amountCents === figure.amountCents) ||
      (figure.amountCents > 0 && cs?.answered?.amountCents === figure.amountCents && cs.answered.on <= b.on);
    if (given && (figure.amountCents === 0 || figure.undated === true)) figures.add(markOf(own));
    if (figure.undated !== true || !older.some((x) => x.on < b.on && sameBill(x, b))) continue;
    // It may be an older month's bill once more: everything it gives is read with it and without it, an amount above
    // $0.00 only where the month has another one.
    if (figure.amountCents === 0 || mine.some((x) => x.figure.amountCents > 0 && x.figure.amountCents !== figure.amountCents)) figures.add(markOf(own));
    if (!given) olderBills.add(markOf(own));
  }
  const showed = months.slice(0, i + 1).map((m) => cycleStateOf(state, m.key)?.shownOwed ?? []);
  const later = i + 1 < months.length ? billsRead(state, months, i + 1) : [];
  const olderThanLater = [...older, ...mine];
  for (const o of cs?.shownOwed ?? []) {
    if (o.sent !== true || o.amountCents === 0) continue;
    // One that prints its bill's due date is no older month's: only this month's own amounts tell whether it was given before.
    const toldBefore = (o.undated === true ? showed : showed.slice(-1)).some((set) => set.some((x) => x.amountCents === o.amountCents && before(x.asOf, o.asOf)));
    const withBill = o.undated === true && later.some((b) => b.on === o.asOf && b.figure.undated === true && olderThanLater.some((x) => x.on < b.on && sameBill(x, b)));
    if (toldBefore || withBill) figures.add(markOf(o));
  }
  for (const z of zeros) if (z.again === true) figures.add(markOf(z));
  return { figures, olderBills };
}

/** A later bill's $0.00 past due, on the month that keeps it. */
interface KeptZero {
  readonly month: number;
  readonly figure: DatedFigure & { readonly asOf: CivilDate };
  readonly again: boolean;
}

const zerosOn = (state: EngineState, key: OccurrenceKey): KeptZero['figure'][] =>
  (cycleStateOf(state, key)?.shownOwed ?? []).filter((o) => o.amountCents === 0);

/**
 * Every $0.00 past due that the bill's later bills showed, each on the newest month that it cleared; every older month reads it
 * there (C10b). One is `again` where every bill that gave it prints no date at all and may only repeat an earlier bill of its
 * amount that had shown nothing past due (rule 9).
 */
function keptZeros(state: EngineState, months: readonly HostOccurrence[]): KeptZero[] {
  const kept = months.flatMap((m, month) => zerosOn(state, m.key).map((figure) => ({ month, figure })));
  if (kept.length === 0) return [];
  const clear = months.map((_m, n) => billsRead(state, months, n).filter((b) => b.pastDue.includes(0)));
  const repeats = (b: ReadBill, n: number): boolean => b.figure.undated === true &&
    clear.slice(0, n + 1).some((bills) => bills.some((x) => x.on < b.on && x.figure.amountCents === b.figure.amountCents));
  return kept.map(({ month, figure }) => {
    const gave = figure.undated === true ? clear.flatMap((bills, n) => (n <= month ? [] : bills.filter((b) => b.on === figure.asOf).map((b) => repeats(b, n)))) : [];
    return { month, figure, again: gave.length > 0 && gave.every((g) => g) };
  });
}

/**
 * Those of them that a month reads, one of a day; of one day the bill that prints its date speaks. One dated before the day
 * the user deferred the month to may only say that the biller agreed to wait, so it is read both ways too (A34).
 */
function zerosFor(kept: readonly KeptZero[], i: number, host: HostOccurrence): (ShownFigure & { readonly asOf: CivilDate })[] {
  const mine = kept.filter((k) => k.month >= i);
  const waits = (on: CivilDate): boolean => host.originalDueDate !== undefined && host.deferred && on < host.dueDate;
  return mine.map((k) => k.figure).reduce<DatedFigure[]>(withStated, []).map((f) => {
    const asOf = f.asOf as CivilDate;
    return { ...f, asOf, ...(waits(asOf) || mine.every((k) => k.figure.asOf !== asOf || k.again) ? { again: true as const } : {}) };
  });
}

/** Every $0.00 past due that a month reads from later bills, also those kept on a newer month. */
export function clearedBy(state: EngineState, key: OccurrenceKey): readonly (ShownFigure & { readonly asOf: CivilDate })[] {
  const months = otherMonths(state.host.find((b) => b.occurrences.some((o) => o.key === key)));
  const i = months.findIndex((m) => m.key === key);
  return i < 0 ? [] : zerosFor(keptZeros(state, months), i, months[i] as HostOccurrence);
}

/** Whether an email gave a past-due amount for this month before, or, where it prints no due date either, for an older one. */
export function pastDueToldAgain(state: EngineState, key: OccurrenceKey, amountCents: Cents, on: CivilDate, undated: boolean): boolean {
  const months = otherMonths(state.host.find((b) => b.occurrences.some((o) => o.key === key)));
  const i = months.findIndex((o) => o.key === key);
  return months.slice(undated ? 0 : Math.max(0, i), i + 1)
    .some((m) => (cycleStateOf(state, m.key)?.shownOwed ?? []).some((x) => x.amountCents === amountCents && x.asOf < on));
}

/** A month of the bill, as the other months' questions read it: without the figures an email only gave again. */
export interface Neighbour {
  readonly key: OccurrenceKey;
  readonly due: number;
  readonly month: Month;
  /** The same with the figures an email only gave again. */
  readonly withAgain: Month;
  readonly host: HostOccurrence;
  readonly facts: EmailCycleFacts;
  readonly again: GivenAgain;
  readonly credits: readonly RefundFact[];
  readonly skipped: boolean;
  /** The entries that a receipt confirmed. */
  readonly confirmed: readonly PaymentId[];
  /** Closed with no day kept: a skip, here or in BillTap, or details the user removed. */
  readonly noDay: boolean;
  /** The days of its statements, also of those that gave no amount. */
  readonly statedOn: readonly number[];
  /** The days on which an email that may only have given something again says, if it is this month's, that its bill is out. */
  readonly mayBeOut: readonly number[];
  /** The days of its payments and of those a notice scheduled. */
  readonly paidOn: readonly number[];
}

/** What an older figure of a month fell by, more than its own payments explain (rule 14). */
interface Fall {
  /** The day the figure shows it; a skip keeps none. */
  readonly on: number | null;
  /** `Infinity` where nothing says the month's amount. */
  readonly cents: Cents;
  readonly source: 'own' | 'notice' | 'later' | 'answer' | 'skip';
  /** Of the user's answer: below the least that BillTap had the month owing. */
  readonly least?: Cents;
}

export interface Bill {
  readonly months: readonly Neighbour[];
  readonly memo: Map<string, unknown>;
  /** Only an answer given before this day shows a fall (`answeredBefore`). */
  readonly answersBefore: number;
  /** The bill as an answer of each day is worked out from it, once for the whole bill. */
  readonly forAnswers: Map<number, Bill>;
  /** The bill with every figure that an email only gave again, where there is one (rule 9). */
  readonly given?: Bill;
}

/** Work kept for the state it was worked out from: a state is never changed in place. */
const BILLS = new WeakMap<EngineState, Map<string, Bill>>();

export function billOfState(state: EngineState, billId: string): Bill {
  const known = BILLS.get(state) ?? new Map<string, Bill>();
  BILLS.set(state, known);
  const found = known.get(billId);
  if (found !== undefined) return found;
  const occurrences = otherMonths(state.host.find((b) => b.billId === billId));
  const zeros = keptZeros(state, occurrences);
  const months = withoutIdleZeros(occurrences.map((o, i) => neighbourOf(state, occurrences, i, zerosFor(zeros, i, o))));
  const plain: Bill = { months, memo: new Map(), answersBefore: Infinity, forAnswers: new Map() };
  const bill: Bill = months.every((n) => n.withAgain === n.month) ? plain
    : { ...plain, given: { ...plain, months: months.map((n) => ({ ...n, month: n.withAgain })), memo: new Map(), forAnswers: new Map() } };
  known.set(billId, bill);
  return bill;
}

function neighbourOf(state: EngineState, occurrences: readonly HostOccurrence[], i: number, zeros: readonly ShownFigure[]): Neighbour {
  const host = occurrences[i] as HostOccurrence;
  const cs = cycleStateOf(state, host.key);
  const recorded = recordedFacts(host.key, state);
  const facts: EmailCycleFacts = {
    ...recorded, figuresShown: [...recorded.figuresShown.filter((g) => g.own === true || g.amountCents > 0), ...zeros.map(({ again: _again, ...z }) => z)],
  };
  const again = givenAgain(state, occurrences, i, zeros);
  const isAgain = (g: ShownFigure): boolean => again.figures.has(markOf(g)) || again.olderBills.has(markOf(g));
  const all = monthOf(host, { ...facts, figuresShown: facts.figuresShown.map((g) => (isAgain(g) ? { ...g, again: true } : g)) }, rowsOf(host, facts));
  const month = all.zerosAgain.reduce(withoutZero, [...all.own, ...all.notices].filter((g) => g.again).reduce(withoutFigure, all));
  const repeated = new Set(facts.figuresShown.flatMap((g) => (g.own === true && isAgain(g) && g.asOf !== undefined ? [g.asOf] : [])));
  const skipped = cs?.closedBy === 'skipped';
  return {
    key: host.key, due: dayNumber(billerDue(host)), month, withAgain: all, host, facts, again, credits: creditsFor(state, host.key), skipped,
    confirmed: state.overlays.flatMap((o) => (o.status === 'confirmed' ? [o.paymentId] : [])),
    noDay: skipped || host.state === 'canceled' || cs?.closedRedacted === true || (statementClosed(cs) && cs?.closedAsOf === undefined),
    statedOn: [
      ...month.own.map((g) => g.on),
      ...(cs?.statementDate === undefined || repeated.has(cs.statementDate) ? [] : [dayNumber(cs.statementDate)]),
    ],
    mayBeOut: [...repeated].map(dayNumber),
    paidOn: [...month.payments.map((p) => p.on), ...(facts.scheduled === undefined ? [] : [dayNumber(facts.scheduled.on)])],
  };
}

/**
 * The months without each later bill's $0.00 that says nothing more than the one before it: nothing between them could have
 * left the month owing again, for no money went back on the bill, no past-due figure was given on it, and no payment, figure
 * or answer came on the month itself, a payment of the next five days among them. One that an email only gave again stands
 * for the next such one alone. Those of the day the month was closed on, and of its balance, stay: they say whether it stands.
 */
function withoutIdleZeros(months: readonly Neighbour[]): readonly Neighbour[] {
  const moved = months.flatMap(({ withAgain: m, credits }) => [
    ...m.payments.flatMap((p) => (p.endedOn === null ? [] : [p.endedOn])), ...credits.map((c) => dayNumber(c.on)), ...m.notices.map((g) => g.on),
  ]);
  return months.map((n) => {
    const m = n.withAgain;
    const onRecord = [n.facts.closed?.asOf, n.facts.balanceAsOf?.asOf].flatMap((d) => (d === undefined ? [] : [dayNumber(d)]));
    const own = [...m.payments.map((p) => p.on), ...m.own.map((g) => g.on), ...(m.answer === undefined ? [] : [m.answer.on])];
    const idle = new Set<number>();
    const between = (from: number, z: number): boolean => moved.some((d) => d >= from && d <= z) || own.some((d) => d > from && (d <= z || near(d, z)));
    let last: number | undefined, stands: number | undefined;
    for (const z of m.zeros.slice().sort((a, b) => a - b)) {
      const again = m.zerosAgain.includes(z), from = again ? last : stands;
      if (from !== undefined && !onRecord.includes(z) && !between(from, z)) { idle.add(z); continue; }
      last = z;
      if (!again) stands = z;
    }
    if (idle.size === 0) return n;
    const busy = (x: Month): Month => ({ ...x, zeros: x.zeros.filter((z) => !idle.has(z)), zerosAgain: x.zerosAgain.filter((z) => !idle.has(z)) });
    const month = busy(n.month);
    return {
      ...n, month, withAgain: n.withAgain === n.month ? month : busy(n.withAgain),
      facts: { ...n.facts, figuresShown: n.facts.figuresShown.filter((g) => g.own === true || g.amountCents > 0 || g.asOf === undefined || !idle.has(dayNumber(g.asOf))) },
    };
  });
}

const statementClosed = (cs: CycleState | undefined): boolean => cs?.closedBy === 'nothing_due' || cs?.closedBy === 'settled_per_statement';

/**
 * The refunds and credits read for the bill that a month reads (rule 12). One that names a payment by its number counts on
 * that payment's month alone. One that two bills could own, or whose question the user answered "still paid", is read with
 * it and without it; after "not paid" the payment's own end says it.
 */
function creditsFor(state: EngineState, key: OccurrenceKey): RefundFact[] {
  const bill = state.host.find((b) => b.occurrences.some((o) => o.key === key));
  const keys = new Set(bill?.occurrences.map((o) => o.key));
  const credits: ReadCredit[] = state.cycles.filter((c) => keys.has(c.occurrence)).flatMap((c) => c.credits ?? []);
  return credits
    .filter((c) => {
      if (c.answered === 'not_paid') return false;
      const named = c.number === undefined ? undefined : state.attempts.find((a) => a.billId === bill?.billId && a.confirmationNumber === c.number);
      return named === undefined || lastHeldAllocation(state, named.id)?.occurrence === key;
    })
    .sort((a, b) => (a.on < b.on ? -1 : a.on > b.on ? 1 : a.id < b.id ? -1 : 1))
    .map((c) => ({
      on: c.on, ...(c.amountCents === undefined ? {} : { amountCents: c.amountCents }), ...(c.number === undefined ? {} : { number: c.number }),
      ...(c.shared === true || c.answered === 'still_paid' ? { either: true as const } : {}),
    }));
}

/** Just after a day: what is dated on it counts as before. */
const AFTER = 0.25;

/** A month as it stood before a day: the figures given by then, and the payments made and returned up to that day. */
function asItStood(n: Neighbour, before: number): Month {
  const m = n.month;
  if (before === Infinity) return m;
  const by = Math.floor(before);
  return {
    ...m,
    payments: m.payments.filter((p) => p.on <= by).map((p) => (p.endedOn !== null && p.endedOn > by ? { ...p, endedOn: null } : p)),
    own: m.own.filter((g) => g.on < before), notices: m.notices.filter((g) => g.on < before), zeros: m.zeros.filter((z) => z < before),
    // A newer balance stands in the way of no older notice: it had been the balance by then.
    balance: m.balance !== undefined && m.balance.on >= before ? { cents: 0, on: before } : m.balance,
    answer: m.answer !== undefined && m.answer.on < before ? m.answer : undefined,
  };
}

export function remembered<T>(bill: Bill, key: string, work: () => T): T {
  if (!bill.memo.has(key)) bill.memo.set(key, work());
  return bill.memo.get(key) as T;
}

/** A month's readings before a day, by rules 1 to 14, whatever closure it has. */
function workedAt(bill: Bill, i: number, before: number, skips: boolean): { runs: readonly Run[]; high: Cents; low: Cents } {
  return remembered(bill, `worked|${i}|${before}|${skips}`, () => {
    const n = bill.months[i] as Neighbour;
    const month = asItStood(n, before);
    const moves = movesFor(bill, i, before, skips);
    const runs = runsOf(month, moves);
    return { runs, ...widest(runs.map((r) => runLeaves(r, moves))) };
  });
}

/** Whether something says what a month's bill is by a day. */
export function amountKnown(n: Neighbour, before: number): boolean {
  const m = n.month;
  return m.says !== 'nothing' || [...m.own, ...m.notices].some((g) => g.on < before && g.cents > 0) || (m.answer !== undefined && m.answer.on < before);
}

/**
 * What a month's own words had left open before a day, the higher where they left two (rule 14). Money paid on it by the
 * day an older month's figure fell may have gone there, so it explains nothing here; what had come back by this day has gone
 * nowhere.
 */
function openBefore(bill: Bill, i: number, day: number, skips: boolean): Cents {
  const { runs, high } = workedAt(bill, i, day, skips);
  const older = bill.months.slice(0, i).flatMap((_m, x) => fallsOf(bill, x, day + AFTER, skips).map((f) => ({ f, x })));
  if (older.length === 0) return high;
  return runs.reduce((most, r) => r.readings.reduce((m, reading) => {
    const since = r.money.payments.filter((p) => p.carried !== true && !reading.counts.has(p) && (p.endedOn === null || p.endedOn > day));
    const gone = older.reduce((t, { f }) => t + Math.min(f.cents, total(since.filter((p) => f.on === null || p.on <= f.on + 5))), 0);
    return Math.max(m, leftBy(reading, r.money.payments) + Math.min(gone, total(since)));
  }, most), high);
}

/**
 * What a month's own payments, recorded in the five days after its figure, explain of a fall (rule 14): of a $0.00 what
 * they come to; of a higher figure the whole of the fall or nothing, for a part comes off that figure, and money can't clear
 * two months.
 */
function recordedAfter(m: Month, on: number, figure: Cents, fall: Cents): Cents {
  const late = m.payments.filter((p) => p.on > on && near(p.on, on));
  if (figure === 0) return total(late);
  return choices(late.filter((p) => p.cents !== figure)).some((some) => some.length > 0 && total(some) === fall) ? fall : 0;
}

/**
 * The bill as an answer of a day is worked out from it: what an answer shows rests on the answers of earlier days alone, so
 * two of one day, or one beside another figure of its day, never wait for each other. It is the same whichever bill it is
 * asked from: one that counts the answers before a later day asks only for an earlier one, and what is before both days is
 * what is before the earlier. So each day is worked out once, however many months the user has answered.
 */
function answeredBefore(bill: Bill, day: number): Bill {
  const known = bill.forAnswers.get(day);
  if (known !== undefined) return known;
  const before: Bill = { ...bill, memo: new Map(), answersBefore: day };
  bill.forAnswers.set(day, before);
  return before;
}

/** The falls of a month's figures before a day, in date order (rule 14); a skip as $0.00 last. */
function fallsOf(bill: Bill, i: number, before: number, skips: boolean): readonly Fall[] {
  return remembered(bill, `falls|${i}|${before}|${skips}`, () => {
    const n = bill.months[i] as Neighbour;
    const m = n.month;
    const out: Fall[] = [];
    const reminders = new Set(statedOf(m).filter((s) => s.kind === 'reminder').map((s) => `${s.on}|${s.cents}`));
    const given = [
      ...m.own.filter((g) => !reminders.has(`${g.on}|${g.cents}`)).map((g) => ({ on: g.on, cents: g.cents, source: 'own' as const })),
      ...m.notices.map((g) => ({ on: g.on, cents: g.cents, source: 'notice' as const })),
      ...m.zeros.map((on) => ({ on, cents: 0, source: 'later' as const })),
    ].filter((g) => g.on < before).sort((a, b) => a.on - b.on);
    for (const g of given) {
      // Once shown clear, a month owes what came since, whatever its bill was.
      if (amountKnown(n, g.on) || given.some((z) => z.cents === 0 && z.on < g.on)) {
        // A later bill's $0.00 for a month that the user skipped, as the skip itself: not what has left the month already.
        const left = g.source === 'later' && n.skipped && skips ? leftAlready(bill, i, g.on + AFTER) : 0;
        const cents = openBefore(bill, i, g.on, skips) - g.cents - left;
        if (cents > 0) out.push({ on: g.on, cents, source: g.source });
      } else if (g.cents === 0 && !m.payments.some((p) => p.on <= g.on && stoodOn(p, g.on))) out.push({ on: g.on, cents: Infinity, source: g.source });
    }
    const a = m.answer;
    if (a !== undefined && a.on < before && a.on < bill.answersBefore && a.most !== undefined) {
      const cents = a.most - a.cents - leftAlready(answeredBefore(bill, a.on), i, a.on + AFTER);
      if (cents > 0) out.push({ on: a.on, cents, source: 'answer', ...(a.least === undefined ? {} : { least: a.least - a.cents }) });
    }
    if (n.skipped && skips) {
      const known = amountKnown(n, before) || m.payments.some((p) => p.endedOn !== null);
      if (!known && m.payments.length === 0) out.push({ on: null, cents: Infinity, source: 'skip' });
      const cents = known ? openBefore(bill, i, before, false) - leftAlready(bill, i, before) : 0;
      if (cents > 0) out.push({ on: null, cents, source: 'skip' });
    }
    return out;
  });
}

/**
 * What came back of a month and has already left it with a later month's doubt (rule 14, "What was left over came back"):
 * only what came back after the newest figure that said how much the month owes, the user's answer among them, for that figure
 * counts what came before.
 */
function leftAlready(bill: Bill, i: number, before: number): Cents {
  const m = (bill.months[i] as Neighbour).month;
  const answered = m.answer !== undefined && m.answer.on < bill.answersBefore ? [m.answer.on] : [];
  const shown = newest([...[...m.notices, ...m.own.filter((g) => g.cents > 0)].map((g) => g.on), ...answered].filter((d) => d < before));
  return Math.max(0, ...bill.months.map((_m, n) => (n === i ? 0
    : total(carriedInto(bill, n, before, false).filter((c) => c.from === i && c.endedOn !== null && c.endedOn > shown)))));
}

/**
 * How much more was paid on a month by a day than its bill, or since a $0.00 that is its own last word (rule 14). Where the
 * biller shows the month past due on that very day, as much of what was paid by then as that figure says went elsewhere.
 */
function leftOver(bill: Bill, i: number, on: number): Cents {
  const n = bill.months[i] as Neighbour;
  const paid = n.month.payments.filter((p) => (p.on <= on || near(p.on, on)) && stoodOn(p, on));
  const own = n.month.own.filter((g) => g.on <= on).sort((a, b) => a.on - b.on).pop();
  const since = own?.cents === 0 ? total(paid.filter((p) => p.on > own.on)) : 0;
  if (!amountKnown(n, on + AFTER)) return Math.max(since, total(paid) - paid.reduce((m, p) => Math.max(m, p.cents), 0));
  const { runs } = workedAt(bill, i, on, false);
  const pastDue = Math.max(0, ...n.month.notices.filter((g) => g.on === on).map((g) => g.cents));
  const byThen = pastDue === 0 ? 0 : total(paid.filter((p) => p.on <= on));
  const beyond = runs.flatMap((r) => r.readings.map((reading) => {
    const held = new Set([...reading.holds]);
    const back = total(r.money.refunds.filter((x) => x.moved !== true && x.on <= on && !held.has(x)));
    const carried = total(r.money.payments.filter((p) => p.carried === true && stoodOn(p, on)));
    return Math.max(total(paid) + carried - back - charged(reading), Math.min(byThen, byThen + pastDue - charged(reading)));
  }));
  return Math.max(since, ...beyond);
}

interface Carried extends Paid {
  readonly on: number;
  readonly from: number;
}

/**
 * What another month may have had left over for this one (rule 14, "Into this month"): where a figure of the biller's
 * fell by more than the month's payments explain and more had been paid on another month than its bill, as much as both
 * allow, on the figure's day. It ends on the day the biller shows an older month owing again, or on the day it came back
 * where the user has said since what the month it was recorded on owes, or has skipped that month.
 */
function carriedInto(bill: Bill, i: number, before: number, skips: boolean): readonly Carried[] {
  return remembered(bill, `carried|${i}|${before}|${skips}`, () => {
    const out: Carried[] = [];
    const falls = fallsByBiller(bill, i, before);
    const used = new Map<number, Cents>();
    const parts: { on: number; from: number; cents: Cents }[] = [];
    for (const f of falls) {
      let open = f.cents;
      const sources = bill.months.map((_m, n) => n).filter((n) => n !== i)
        .map((n) => ({ n, cents: leftOver(bill, n, f.on) - (used.get(n) ?? 0), back: total(cameBack(bill.months[n] as Neighbour, f.on, before)) }))
        .filter((s) => s.cents > 0)
        .sort((a, b) => (b.back > 0 ? 1 : 0) - (a.back > 0 ? 1 : 0) || a.n - b.n);
      for (const s of sources) {
        const cents = Math.min(open, s.cents);
        if (cents <= 0) continue;
        open -= cents;
        used.set(s.n, (used.get(s.n) ?? 0) + cents);
        parts.push({ on: f.on, from: s.n, cents });
      }
    }
    // What came back is taken from one fall of this month, the newest first, the newest return first.
    const taken = new Map<number, Cents>();
    for (const part of parts.slice().reverse()) {
      const shownAgain = bill.months.slice(0, i).flatMap((o) => [...o.month.notices, ...o.month.own]
        .filter((g) => g.cents > 0 && g.on > part.on && g.on < before).map((g) => g.on)).sort((a, b) => a - b)[0];
      const pool = cameBack(bill.months[part.from] as Neighbour, part.on, before).slice().reverse();
      let rest = part.cents;
      let skip = taken.get(part.from) ?? 0;
      for (const p of pool) {
        const free = Math.max(0, p.cents - skip);
        skip = Math.max(0, skip - p.cents);
        const cents = Math.min(rest, free);
        if (cents <= 0) continue;
        rest -= cents;
        taken.set(part.from, (taken.get(part.from) ?? 0) + cents);
        out.push({ names: [], carried: true, on: part.on, from: part.from, cents, endedOn: Math.min(p.endedOn, shownAgain ?? Infinity) });
      }
      if (rest > 0) out.push({ names: [], carried: true, on: part.on, from: part.from, cents: rest, endedOn: shownAgain ?? null });
    }
    return out.sort((a, b) => a.on - b.on);
  });
}

/** The falls that the month's own statements and the notices about it show. */
const fallsByBiller = (bill: Bill, i: number, before: number): { on: number; cents: Cents }[] =>
  fallsOf(bill, i, before, false).flatMap((f) => (f.on !== null && (f.source === 'own' || f.source === 'notice') ? [{ on: f.on, cents: f.cents }] : []));

/**
 * What of a month's payments made by a day (five days after it allowed) came back since, once the user has said since what
 * the month owes, less that, or has skipped the month (rule 14, "What was left over came back").
 */
function cameBack(n: Neighbour, on: number, before: number): { cents: Cents; endedOn: number }[] {
  const a = n.month.answer;
  const back = n.month.payments.flatMap((p) => ((p.on <= on || near(p.on, on)) && p.endedOn !== null && p.endedOn > on && p.endedOn < before
    ? [{ cents: p.cents, endedOn: p.endedOn }] : [])).sort((x, y) => x.endedOn - y.endedOn);
  if (n.skipped) return back;
  if (a === undefined || a.on >= before) return [];
  let owes = a.cents;
  return back.filter((p) => p.endedOn <= a.on).map((p) => {
    const kept = Math.min(owes, p.cents);
    owes -= kept;
    return { ...p, cents: p.cents - kept };
  }).filter((p) => p.cents > 0);
}

/** The days a month was shown clear by the biller's $0.00 or the user's answer. */
function clearDays(n: Neighbour, before: number): number[] {
  const m = n.month;
  return [...m.zeros, ...m.own.filter((g) => g.cents === 0).map((g) => g.on), ...(m.answer?.cents === 0 ? [m.answer.on] : [])].filter((d) => d < before);
}

/**
 * The newest word that a skipped month is owed: a past-due figure, but one that an email with no date only gave again, or
 * the day a payment of it came back.
 */
function owedWord(n: Neighbour, before: number): number {
  return newest([
    ...n.month.notices.map((g) => g.on), ...n.month.payments.flatMap((p) => (p.endedOn === null ? [] : [p.endedOn])),
  ].filter((d) => d < before));
}

/** The payments of a month that a skipped older month may have taken: those made until a month after the skipped one is
 * shown clear by a word newer than that it is owed. */
function reachedBySkip(bill: Bill, skipped: number, i: number, before: number): Paid[] {
  const word = owedWord(bill.months[skipped] as Neighbour, before);
  const ends = Math.min(Infinity, ...bill.months.slice(skipped + 1).flatMap((n) => clearDays(n, before)).filter((d) => d > word));
  return (bill.months[i] as Neighbour).month.payments.filter((p) => p.on < before && p.on <= ends);
}

/** Payments that stand and were made after the last day their month was shown clear. */
function notClearSince(payments: readonly Paid[], n: Neighbour, before: number): Paid[] {
  const clear = clearDays(n, before);
  return payments.filter((p) => (p.endedOn === null || p.endedOn >= before) && !clear.some((d) => d >= p.on));
}

/** The money that may have left a month for another, by each fall of another's figure (rule 14, "Out of this month"). */
function movedFor(bill: Bill, i: number, before: number, skips: boolean): { out: Refund[]; shown: Refund[] } {
  const me = bill.months[i] as Neighbour;
  const out: Refund[] = [];
  const shown: Refund[] = [];
  const push = (to: Refund[], cents: Cents, on: number, older: boolean): void => {
    if (cents > 0) to.push({ cents, on, moved: true, ...(older ? { older: true as const } : {}) });
  };
  const lastWord = Math.max(newestOwn(asItStood(me, before)), newest(me.month.notices.map((g) => g.on).filter((d) => d < before)));
  bill.months.forEach((other, x) => {
    if (x === i) return;
    const older = x < i;
    for (const f of fallsOf(bill, x, before, skips)) {
      if (f.on === null) {
        if (!older) continue;
        const reached = reachedBySkip(bill, x, i, before);
        if (reached.length === 0) continue;
        push(out, Math.min(f.cents, total(reached)), Math.min(...reached.map((p) => p.on)), true);
        // The skip of a month that the biller had said is owed counts outside this month's statements too.
        const word = owedWord(other, before);
        const standing = notClearSince(reached, me, before);
        if (word > -Infinity && standing.length > 0) push(shown, Math.min(f.cents, total(standing)), Math.max(...standing.map((p) => p.on)), true);
        // Shown clear before that word, a month stays clear while a later one may be short of it, or once one is shown clear
        // after the word. Else the last of them may be.
        const later = bill.months.slice(i + 1).some((n, y) => notClearSince(reachedBySkip(bill, x, i + 1 + y, before), n, before).length > 0);
        const ended = bill.months.slice(x + 1).some((n) => clearDays(n, before).some((d) => d > word));
        const cleared = later || ended ? [] : reached.filter((p) => (p.endedOn === null || p.endedOn >= before) && !standing.includes(p));
        if (word > -Infinity && cleared.length > 0) push(shown, Math.min(f.cents, total(cleared)), word, true);
        continue;
      }
      const day = f.on;
      const figure = f.source === 'later' || f.source === 'answer' ? 0 : [...other.month.own, ...other.month.notices].find((g) => g.on === day)?.cents ?? 0;
      const fell = f.cents - recordedAfter(other.month, day, f.source === 'answer' ? other.month.answer?.cents ?? 0 : figure, f.cents);
      const by = me.month.payments.filter((p) => (p.on <= day || near(p.on, day)) && p.on < before);
      push(out, Math.min(fell, total(by.filter((p) => stoodOn(p, day)))), day, older);
      const speaks = f.source === 'answer' ? f.least ?? 0 : f.source !== 'later' && day > other.due ? fell : 0;
      if (older && speaks > 0 && day > lastWord) push(shown, Math.min(speaks, fell, total(by.filter((p) => p.endedOn === null || p.endedOn >= before))), day, true);
    }
  });
  return { out, shown };
}

/** A figure by which a month may have owed less than its own payments explain: money recorded on a later month may be in it. */
interface Shows {
  readonly month: number;
  readonly on: number;
  /** How much less; `Infinity` where nothing says the month's amount. */
  readonly cents: Cents;
  /** As far as BillTap had the month owing for certain just before that day. */
  readonly certain: Cents;
  readonly source: 'biller' | 'answer' | 'first bill';
}

/**
 * The figures that show a month owing less (rule 14, "If such a payment then comes back"): its falls by the biller's figures
 * and by the user's answer, and the first bill of a month whose price nothing says, for that may have been lowered already.
 * Only of a month with a statement, a notice, a payment or an answer of its own. Its figures are read with what an email only
 * gave again and without it.
 */
function showsLess(bill: Bill, before: number): readonly Shows[] {
  return bill.months.flatMap((n, month): Shows[] => {
    const m = n.withAgain;
    if (m.own.length + m.notices.length + m.payments.length === 0 && m.answer === undefined) return [];
    const out = new Map<string, Shows>();
    for (const b of bill.given === undefined ? [bill] : [bill, bill.given]) {
      const own = (b.months[month] as Neighbour).month;
      for (const f of fallsOf(b, month, before, false)) {
        if (f.on === null) continue;
        const on = f.on, source = f.source === 'answer' ? 'answer' as const : 'biller' as const;
        const figure = source === 'answer' ? own.answer?.cents ?? 0 : f.source === 'later' ? 0 : [...own.own, ...own.notices].find((g) => g.on === on)?.cents ?? 0;
        const late = recordedAfter(own, on, figure, f.cents);
        const had = source === 'answer' ? f.least ?? 0 : amountKnown(n, on) ? workedAt(bill, month, on, false).low - figure : 0;
        const known = out.get(`${on}|${source}`);
        out.set(`${on}|${source}`, {
          month, on, source, cents: Math.max(known?.cents ?? 0, f.cents - late), certain: Math.max(known?.certain ?? 0, had - late),
        });
      }
    }
    const first = m.own.reduce<number>((d, g) => Math.min(d, g.on), Infinity);
    if (first < before && !amountKnown(n, first)) out.set('first', { month, on: first, source: 'first bill', cents: Infinity, certain: 0 });
    return [...out.values()].filter((s) => s.cents > 0);
  });
}

/**
 * How much of a payment of a later month may have been in a figure of an older one, by what the later month says for itself
 * (rule 14): its own dated statement from the figure's day to the return has it, but for what the first figure after the return
 * leaves out; the user has said since what it owes; shown clear that same day, only what was paid beyond its bill, and what of
 * that still stands pays the older month first. The user's answer about the older month, given while the later one's bill was
 * out, and a payment recorded after the figure count only as far as the older month was owing for certain.
 */
function mayBeIn(bill: Bill, s: Shows, p: Returned, before: number): Cents {
  const y = bill.months[p.from] as Neighbour;
  const m = y.month;
  const out = [...y.statedOn, ...m.notices.map((g) => g.on), y.due].some((d) => d <= s.on);
  let most = p.on > s.on || (s.source === 'answer' && out) ? s.certain : s.cents;
  if (!y.skipped) {
    if (m.answer !== undefined && m.answer.on >= p.endedOn && m.answer.on < before) return 0;
    if (m.own.some((g) => !g.sent && g.on >= s.on && g.on <= p.endedOn)) {
      const settles = [...statedOf(m).filter((g) => g.kind === 'statement'), ...m.notices].filter((g) => g.on > p.endedOn && g.on < before).sort((a, b) => a.on - b.on)[0];
      if (settles === undefined) return 0;
      most = Math.min(most, openBefore(bill, p.from, settles.on, false) - settles.cents);
    }
  }
  if (clearDays(y, before).includes(s.on)) {
    const beyond = leftOver(bill, p.from, s.on);
    const back = total(m.payments.filter((q) => (q.on <= s.on || near(q.on, s.on)) && stoodOn(q, s.on) && q.endedOn !== null && q.endedOn < before));
    most = Math.min(most, beyond, s.cents - Math.max(0, beyond - back));
  }
  return most;
}

interface Returned extends Paid {
  readonly endedOn: number;
  readonly from: number;
}

/**
 * Money recorded on a later month that came back and may have paid an older one, which may then owe it again (rule 14), by month:
 * as a payment of the day of the figure that shows it, ended on the day of the return. It came back once, so each dollar is put
 * on one month, by the first figure that shows it: those from the payment's own day on, then those of the five days before it,
 * then a first bill dated by then; of one day the newer month's first. What is put on a month the user skipped is not used up.
 */
function cameBackAhead(bill: Bill, before: number): ReadonlyMap<number, readonly Paid[]> {
  return remembered(bill, `ahead|${before}`, () => {
    const out = new Map<number, Paid[]>();
    const returned = bill.months.flatMap((n, from) => (from === 0 ? [] : n.month.payments.flatMap((p): Returned[] =>
      (p.endedOn !== null && p.endedOn < before ? [{ ...p, endedOn: p.endedOn, from }] : []))))
      .sort((a, b) => a.on - b.on || a.endedOn - b.endedOn || ((a.names[0] ?? '') < (b.names[0] ?? '') ? -1 : 1));
    if (returned.length === 0) return out;
    const shows = showsLess(bill, before).slice().sort((a, b) => a.on - b.on || b.month - a.month);
    const open = new Map(shows.map((s) => [s, s.cents]));
    for (const p of returned) {
      const older = shows.filter((s) => s.month < p.from && p.endedOn > s.on);
      const figures = older.filter((s) => s.source !== 'first bill');
      let rest = p.cents;
      for (const s of [
        ...figures.filter((f) => f.on >= p.on), ...figures.filter((f) => f.on < p.on && near(p.on, f.on)),
        ...older.filter((f) => f.source === 'first bill' && f.on >= p.on),
      ]) {
        const left = open.get(s) as Cents, cents = Math.min(rest, left, mayBeIn(bill, s, p, before));
        if (cents <= 0) continue;
        out.set(s.month, [...(out.get(s.month) ?? []), { names: [], carried: true, on: s.on, cents, endedOn: p.endedOn }]);
        open.set(s, left - cents);
        if (!(bill.months[s.month] as Neighbour).skipped) rest -= cents;
      }
    }
    return out;
  });
}

/** The days on which another month may have taken what was paid beyond this one (rule 13). */
function wordsOnOthers(bill: Bill, i: number, before: number, skips: boolean): Word[] {
  const me = bill.months[i] as Neighbour;
  const mine = me.month.payments.filter((p) => p.on < before);
  // The bill of a later month may have been out once this one's own due date had passed; from the first, where the user moved
  // it and the host doesn't say what the biller's was.
  const moved = (h: HostOccurrence): boolean => h.deferred && h.originalDueDate === undefined;
  const passed = moved(me.host) ? Math.min(...mine.map((p) => p.on)) : me.due + 1;
  const later: Word[] = bill.months.slice(i + 1).flatMap((n): Word[] => {
    const days = [...n.statedOn, ...n.month.notices.map((g) => g.on), ...n.month.zeros, ...(n.month.answer === undefined ? [] : [n.month.answer.on])];
    const known = [...days, ...(moved(n.host) ? [] : [n.due])];
    const unknown = n.noDay || moved(n.host) || n.paidOn.some((p) => !known.some((d) => d <= p));
    const told = days.filter((on) => on < before).map((on) => ({ on, exact: false }));
    // A due date says only that the bill is out by then, so it adds nothing to an earlier day that shows it.
    const out_ = [...(moved(n.host) ? [] : [n.due]), ...(unknown ? [passed] : [])].filter((on) => on < before && Number.isFinite(on));
    const first_ = Math.min(...out_);
    // An email with no date may be this month's bill or an older one's once more: as this month's it says that the bill is out
    // by its day, and as the other nothing, so it takes the place of no other day (rule 9).
    const maybe = n.mayBeOut.filter((on) => on < before).map((on) => ({ on, exact: false }));
    return [...told, ...maybe, ...(out_.length === 0 || told.some((w) => w.on <= first_) ? [] : [{ on: first_, exact: true }])];
  });
  const out = later.length === 0 ? [] : [
    ...later,
    // A later month's bill stays out: the day of each payment made since, that stands, is looked at too.
    ...mine.filter((p) => (p.endedOn === null || p.endedOn >= before) && p.on >= Math.min(...later.map((w) => w.on)))
      .map((p) => ({ on: p.on, exact: mine.some((q) => q.endedOn !== null && q.endedOn <= p.on) })),
  ];
  bill.months.slice(0, i).forEach((n, x) => {
    const until = fallsOf(bill, x, before, skips).flatMap((f) => (f.on === null ? [] : [f.on]));
    const m = n.month;
    // Where BillTap doesn't know what its bill was, its payments explain nothing.
    if (m.says === 'nothing') until.push(...clearDays(n, before).filter((d) => !amountKnown(n, d)));
    const skip = fallsOf(bill, x, before, skips).some((f) => f.on === null) ? reachedBySkip(bill, x, i, before) : [];
    // An older month's bill was out all along: it may have taken a payment of this one on that payment's own day.
    const took = [...skip, ...mine.filter((p) => until.some((d) => p.on <= d || near(p.on, d)))];
    out.push(...took.map((p) => ({ on: p.on, exact: true })));
  });
  const seen = new Set<string>();
  return out.filter((w) => !seen.has(`${w.on}|${w.exact}`) && seen.add(`${w.on}|${w.exact}`) !== undefined);
}

/**
 * Payments on two months of the bill that may be one transfer (A35): an email payment on one, and on another a standing entry of
 * its amount within five days, that no email of its own month pairs with or confirmed, and that the user has not recorded as
 * another payment. One to one, by date, an entry of the payment's own month first. The later month is read with its one and
 * without it; where the email payment came back, the entry's month is read also with that payment in the entry's place.
 */
export function onTwoMonths(bill: Bill): ReadonlyMap<number, readonly MaybeOne[]> {
  return remembered(bill, 'two months', () => {
    const out = new Map<number, MaybeOne[]>();
    const add = (month: number, one: MaybeOne): void => { out.set(month, [...(out.get(month) ?? []), one]); };
    const byDay = <T extends { readonly on: CivilDate; readonly id: string }>(a: T, b: T): number => (`${a.on}|${a.id}` < `${b.on}|${b.id}` ? -1 : 1);
    const months = bill.months.map((n) => ({ facts: n.facts, rows: rowsOf(n.host, n.facts), confirmed: n.confirmed }));
    const emails = months.flatMap(({ facts, rows }, month) => facts.emailPayments
      .filter((e) => e.source !== 'manual' && e.linkedTo === undefined && !rows.heldBy.has(e.ref) && (e.status === 'accepted' || e.endedOn !== null))
      .map((e) => ({ month, e, on: e.paidOn, id: e.ref }))).sort(byDay);
    if (emails.length === 0) return out;
    const entries = months.flatMap(({ facts, rows, confirmed }, month) => {
      const held = new Set([...rows.heldBy.values(), ...confirmed]);
      return rows.billtap.filter((r) => rowCounts(r) && !held.has(r.paymentId)).map((r) => ({
        month, on: r.paidOn, id: r.paymentId, cents: r.amountCents,
        others: (facts.manualPayments ?? []).flatMap((m) => (m.paymentId === r.paymentId ? m.notLinkableTo : [])),
      }));
    }).sort(byDay);
    for (const { month, e } of emails) {
      // A payment that is split over two months is as large as its parts together.
      const cents = emails.reduce((t, x) => t + (x.e.ref === e.ref ? x.e.amountCents : 0), 0);
      const fits = entries.filter((p) => p.cents === cents && withinDays(p.on, e.paidOn, 5) && (e.endedOn === null || p.on < e.endedOn) && !p.others.includes(e.ref));
      const p = fits.find((x) => x.month === month) ?? fits[0];
      if (p === undefined) continue;
      entries.splice(entries.indexOf(p), 1);
      if (p.month === month) continue;
      const { linkedTo: _linked, markedFrom: _from, ...came } = e;
      if (e.status === 'accepted') add(Math.max(month, p.month), { leave: month > p.month ? e.ref : p.id });
      else {
        // A payment recorded on another month is in no figure from before its day (rule 14): then the month only leaves the entry out.
        const figure = newestOwn((bill.months[p.month] as Neighbour).month);
        add(p.month, { leave: p.id, ...(Number.isFinite(figure) && figure < dayNumber(e.paidOn) ? {} : { came }) });
      }
    }
    return out;
  });
}

/** What refunds and the other months may have done to a month's money before a day (rules 12 to 14). */
export function movesFor(bill: Bill, i: number, before: number, skips: boolean): Moves {
  return remembered(bill, `moves|${i}|${before}|${skips}`, () => ({
    credits: (bill.months[i] as Neighbour).credits.filter((c) => dayNumber(c.on) < before || dayNumber(c.on) === Math.floor(before)),
    ...movedFor(bill, i, before, skips),
    carried: [...carriedInto(bill, i, before, skips), ...(cameBackAhead(bill, before).get(i) ?? [])],
    words: wordsOnOthers(bill, i, before, skips),
  }));
}
