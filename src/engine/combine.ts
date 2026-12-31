// The combined view (07 "The combined view", DD-06, DD-38, DD-45; S3 notes, section 5): one
// computation of "what's paid, and what's still owed?" for an occurrence, used by the engine's
// matching and coverage tests and by every surface through `combineCycle`.

import { addDays, dayNumber } from '../core/civilDate';
import { emailDerived, readEmailDerived } from '../core/emailDerived';
import type { EmailDerived } from '../core/emailDerived';
import type { Cents, CivilDate, OccurrenceKey, PaymentId } from '../core/types';
import type { HostBill, HostOccurrence } from '../ports/host';
import type { EmailCycleView } from '../app/types';
import type { Allocation, CycleState } from '../records/records';
import { allocationState, lastHeldAllocation, lastHeldOf } from './allocation';
import {
  afterTheLook, billOf, charged, distinct, first, fromAnswer, leaves, leftBy, near, next, noticed, reminded, stoodOn, unknownBill, zero,
} from './balance';
import type { Answer, Leaves, Money, Paid, Reading, Refund, Stated, Word } from './balance';
import { figuresShown, ownStated } from './canonical';
import type { DatedFigure, ReadCredit, ShownFigure } from './canonical';
import type { CombinedCycle, EngineState } from './types';

/** `EmailCycleView` without cards and links: the fields the arithmetic reads (S3 notes, item 10). */
export interface EmailCycleFacts {
  readonly emailPayments: readonly {
    readonly ref: string;
    readonly amountCents: Cents;
    readonly paidOn: CivilDate;
    readonly source: 'reported' | 'recorded' | 'assumed' | 'manual';
    readonly status: 'accepted' | 'failed' | 'cancelled';
    readonly endedOn: CivilDate | null;
    readonly linkedTo?: PaymentId;
  }[];
  readonly overlays: readonly {
    readonly paymentId: PaymentId;
    readonly status: 'confirmed' | 'failed';
    readonly amountCents?: Cents;
    readonly paidOn?: CivilDate;
    readonly failedOn?: CivilDate;
  }[];
  readonly toCheck: readonly PaymentId[];
  readonly expected?: { readonly amountCents: Cents; readonly basis: 'statement' | 'minimum_due' | 'whole_bill' | 'assumed_from_range' };
  readonly balanceAsOf?: { readonly amountCents: Cents; readonly asOf: CivilDate };
  readonly closed?: { readonly reason: 'nothing_due' | 'settled_per_statement' | 'skipped' | 'details_removed'; readonly asOf?: CivilDate };
  readonly scheduled?: { readonly amountCents: Cents; readonly on: CivilDate };
  readonly revision: number;
  readonly needsPlacing?: readonly { readonly ref: string; readonly amountCents: Cents; readonly paidOn: CivilDate; readonly source: string }[];
  readonly manualPayments?: readonly { readonly paymentId: PaymentId; readonly notLinkableTo: readonly string[] }[];
  readonly withdrawnPayments?: readonly { readonly ref: string; readonly amountCents: Cents; readonly effectiveDate: CivilDate; readonly withdrawnBy: 'undo' | 'remove' }[];
  readonly amountKind: HostBill['amount']['kind'];
  /** What the month's own statements and the notices about it gave (C12); `again`: an email with no date gave it once more. */
  readonly figuresShown: readonly ShownFigure[];
  readonly answered?: UserAnswer;
  readonly refunds?: readonly RefundFact[];
  readonly laterWords?: readonly { readonly on: CivilDate; readonly exact?: true }[];
  /** For a month whose $0.00 came with an email of a later month that may only repeat a bill: the day of the $0.00 left without it. */
  readonly zeroAgainOf?: CivilDate | null;
}

/** The user's answer to the month's balance question, as it is kept. */
export interface UserAnswer {
  readonly amountCents: Cents;
  readonly on: CivilDate;
  readonly counted: readonly string[];
  readonly read: readonly Cents[];
  readonly least?: Cents;
  readonly most?: Cents;
}

/**
 * A refund or credit read for the bill (rule 12), or money that may have moved between this month and another (rule 14):
 * `out` of it, or `in` from one, `endedOn` where it went back. `either`: read with it and without it.
 */
export interface RefundFact {
  readonly on: CivilDate;
  readonly amountCents?: Cents;
  readonly number?: string;
  readonly either?: true;
  readonly moved?: 'in' | 'out';
  /** The other month is the older one, so it counts under this month's $0.00 too. */
  readonly older?: true;
  /** An older month's own figure, or the user's word on it, shows it: it counts outside this month's statements. */
  readonly shown?: true;
  readonly endedOn?: CivilDate;
}

/** Every field of the engine's facts is in the view, those of its entries included (C12, "The seam"). */
type EveryField<T> = T extends readonly (infer E)[] ? readonly EveryField<E>[]
  : T extends object ? { readonly [K in keyof T]-?: EveryField<Exclude<T[K], undefined>> } : T;
export type HoldsEveryFact<View> = EveryField<View> extends EveryField<EmailCycleFacts> ? true : false;
export const VIEW_HOLDS_EVERY_FACT: HoldsEveryFact<EmailCycleView> = true;

/**
 * The user's own correction of an entry: the latest amount and date any of its overlays carries, whether it later
 * failed or not (cycle 10: a failure never erases what the user said the payment was). Read by the combined view and
 * by every relation test (`entryNow`), so the two agree.
 */
export function correctionFor<O extends { readonly paymentId: PaymentId; readonly amountCents?: Cents; readonly paidOn?: CivilDate }>(
  overlays: readonly O[], paymentId: PaymentId,
): { amountCents?: Cents; paidOn?: CivilDate } {
  const out: { amountCents?: Cents; paidOn?: CivilDate } = {};
  for (const o of overlays) {
    if (o.paymentId !== paymentId) continue;
    if (o.amountCents !== undefined) out.amountCents = o.amountCents;
    if (o.paidOn !== undefined) out.paidOn = o.paidOn;
  }
  return out;
}

/** The overlay that speaks for a user's entry: a failed one whatever its position (03: "Failed is final"), else the last. */
export function overlayFor<O extends { readonly paymentId: PaymentId; readonly status: 'confirmed' | 'failed' }>(
  overlays: readonly O[], paymentId: PaymentId,
): O | undefined {
  let last: O | undefined;
  for (const o of overlays) {
    if (o.paymentId !== paymentId) continue;
    if (o.status === 'failed') return o;
    last = o;
  }
  return last;
}

/** Two payments are one transfer when their amounts are equal and their dates within 5 days (03 "How emails relate"). */
export function withinDays(a: CivilDate, b: CivilDate, days: number): boolean {
  return Math.abs(dayNumber(a) - dayNumber(b)) <= days;
}

interface BilltapRow {
  readonly paymentId: PaymentId;
  readonly originalCents: Cents;
  readonly originalOn: CivilDate;
  readonly amountCents: Cents;
  readonly paidOn: CivilDate;
  readonly intent: 'settled' | 'partial';
  readonly failed: boolean;
  readonly failedOn: CivilDate | null;
  readonly flagged: boolean;
  readonly hasOverlay: boolean;
  readonly amountChanged: boolean;
}

const byDateThenId = <T>(date: (t: T) => CivilDate, id: (t: T) => string) => (a: T, b: T): number =>
  date(a) < date(b) ? -1 : date(a) > date(b) ? 1 : id(a) < id(b) ? -1 : id(a) > id(b) ? 1 : 0;

// ---------------------------------------------------------------------------------------------
// One month: its payments and the figures given for it, as `balance.ts` reads them

/** An amount given for the month as of a day. */
interface Given {
  readonly cents: Cents;
  readonly on: number;
  readonly sent: boolean;
  readonly undated: boolean;
  readonly again: boolean;
}

interface Month {
  readonly payments: readonly Paid[];
  /** What says the bill where no statement of the month's own does: the user, BillTap's amount, or nothing (rules 6 to 8). */
  readonly says: 'user' | 'billtap' | 'nothing';
  readonly bill: Cents;
  /** BillTap's amount, where the bill is not marked as varying (rule 6). */
  readonly trusted: Cents | undefined;
  readonly own: readonly Given[];
  readonly notices: readonly Given[];
  /** The days of the $0.00s that a later month's statement gave it. */
  readonly zeros: readonly number[];
  /** The balance it keeps. */
  readonly balance: { readonly cents: Cents; readonly on: number } | undefined;
  readonly answer: (Answer & { readonly least?: Cents; readonly most?: Cents }) | undefined;
}

/** What other months and refunds may have done to a month's money. */
interface Moves {
  readonly credits: readonly RefundFact[];
  readonly out: readonly Refund[];
  readonly shown: readonly Refund[];
  readonly carried: readonly Paid[];
  readonly words: readonly Word[];
}

const NO_MOVES: Moves = { credits: [], out: [], shown: [], carried: [], words: [] };

const total = (xs: readonly { readonly cents: Cents }[]): Cents => xs.reduce((t, x) => t + x.cents, 0);
const newest = (days: readonly number[]): number => days.reduce((m, d) => Math.max(m, d), -Infinity);

interface Rows {
  readonly billtap: readonly BilltapRow[];
  /** Email ref to the BillTap payment that holds it. */
  readonly heldBy: ReadonlyMap<string, PaymentId>;
}

const rowCounts = (r: BilltapRow): boolean => !r.failed && !r.flagged;

/** Step 1. BillTap's payments, with overlays and flags. A payment whose linked email pair failed or was cancelled fails
 * with it (DD-30; C4 settle table: "an overlay, or its linked pair"). */
function rowsOf(host: HostOccurrence, f: EmailCycleFacts): Rows {
  const pairEnded = new Map<PaymentId, CivilDate | null>();
  for (const e of f.emailPayments) {
    if (e.linkedTo !== undefined && e.status !== 'accepted') pairEnded.set(e.linkedTo, e.endedOn);
  }
  const billtap: BilltapRow[] = host.payments.map((p) => {
    const overlay = overlayFor(f.overlays, p.paymentId);
    const corrected = correctionFor(f.overlays, p.paymentId);
    const amountCents = corrected.amountCents ?? p.amountCents;
    const overlayFailed = overlay?.status === 'failed';
    const pairFailed = pairEnded.has(p.paymentId);
    return {
      paymentId: p.paymentId,
      originalCents: p.amountCents,
      originalOn: p.paidOn,
      amountCents,
      paidOn: corrected.paidOn ?? p.paidOn,
      intent: p.intent,
      failed: overlayFailed || pairFailed,
      failedOn: overlayFailed ? overlay?.failedOn ?? null : pairFailed ? pairEnded.get(p.paymentId) ?? null : null,
      flagged: f.toCheck.includes(p.paymentId),
      // Only an overlay that changes the entry (its amount, its date, or a failure) takes it out of pairing (cycle 1, P1).
      hasOverlay: overlay !== undefined && (overlay.amountCents !== undefined || overlay.paidOn !== undefined || overlay.status === 'failed'),
      amountChanged: overlay?.amountCents !== undefined && overlay.amountCents !== p.amountCents,
    };
  });
  return { billtap, heldBy: heldByBilltap(billtap, f) };
}

/** The month's payments, each once: those that stand and count, and those that came back on a day that can be told. */
function paidOf(f: EmailCycleFacts, rows: Rows): Paid[] {
  const names = new Map<PaymentId, string[]>();
  const add = (paymentId: PaymentId, ref: string): void => { names.set(paymentId, [...(names.get(paymentId) ?? []), ref]); };
  for (const [ref, paymentId] of rows.heldBy) add(paymentId, ref);
  for (const e of f.emailPayments) if (e.status !== 'accepted' && e.linkedTo !== undefined) add(e.linkedTo, e.ref);
  const day = (d: CivilDate | null): number | null => (d === null ? null : dayNumber(d));
  const entries = rows.billtap.filter((r) => !r.flagged && !(r.failed && r.failedOn === null)).map((r): Paid => ({
    names: [r.paymentId, ...(names.get(r.paymentId) ?? [])], cents: r.amountCents, on: dayNumber(r.paidOn), endedOn: day(r.failedOn),
  }));
  const emails = f.emailPayments
    .filter((e) => (e.status === 'accepted' ? !rows.heldBy.has(e.ref) : e.linkedTo === undefined && e.endedOn !== null))
    .map((e): Paid => ({ names: [e.ref], cents: e.amountCents, on: dayNumber(e.paidOn), endedOn: day(e.endedOn) }));
  return [...entries, ...emails].sort((a, b) => a.on - b.on || ((a.names[0] ?? '') < (b.names[0] ?? '') ? -1 : 1));
}

/**
 * What says the bill where no own statement above $0.00 does. The user's word on the whole bill; a stored amount whose
 * statement is not among the kept ones; an entry marked as settling the bill (DD-45); BillTap's amount, for a bill not
 * marked as varying; else nothing, and BillTap's amount or the assumed one is an estimate (07 step 4; rules 6 to 8).
 */
function billSaid(host: HostOccurrence, f: EmailCycleFacts, rows: Rows, payments: readonly Paid[], stated: boolean): Pick<Month, 'says' | 'bill'> {
  if (f.expected?.basis === 'whole_bill') return { says: 'user', bill: f.expected.amountCents };
  if (f.expected?.basis === 'assumed_from_range') return { says: 'nothing', bill: f.expected.amountCents };
  if (f.expected !== undefined && f.expected.amountCents > 0 && !stated) return { says: 'user', bill: f.expected.amountCents };
  const known = f.amountKind !== 'varies' && host.owedCents > 0;
  const counted = rows.billtap.filter(rowCounts);
  if (host.reconciled) {
    const bill = billtapSide(host, f, rows.billtap, rowCounts) + counted.reduce((t, r) => t + r.amountCents, 0);
    return { says: known ? 'billtap' : 'nothing', bill };
  }
  const settling = settlingEntries(f, rows.billtap, rowCounts);
  if (settling.length > 0 && !stated && host.owedCents > 0) {
    const on = newest(settling.map((r) => dayNumber(r.originalOn)));
    return { says: 'user', bill: Math.min(host.owedCents, total(payments.filter((p) => p.endedOn === null && p.on <= on))) };
  }
  return { says: known ? 'billtap' : 'nothing', bill: host.owedCents };
}

const givenOf = (g: ShownFigure): Given[] => (g.asOf === undefined ? [] : [{
  cents: g.amountCents, on: dayNumber(g.asOf), sent: g.sent === true, undated: g.undated === true, again: g.again === true,
}]);

/** The month as its own records give it. */
function monthOf(host: HostOccurrence, f: EmailCycleFacts, rows: Rows): Month {
  const payments = paidOf(f, rows);
  const own = f.figuresShown.filter((g) => g.own === true).flatMap(givenOf);
  const notices = f.figuresShown.filter((g) => g.own !== true).flatMap(givenOf);
  const balance = f.balanceAsOf === undefined ? undefined : { cents: f.balanceAsOf.amountCents, on: dayNumber(f.balanceAsOf.asOf) };
  const closedOn = f.closed?.asOf === undefined ? [] : [dayNumber(f.closed.asOf)];
  const a = f.answered;
  const zeros = [...(balance?.cents === 0 && !(a?.amountCents === 0 && dayNumber(a.on) === balance.on) ? [balance.on] : []), ...closedOn];
  return {
    payments,
    ...billSaid(host, f, rows, payments, own.some((g) => g.cents > 0)),
    trusted: f.amountKind !== 'varies' && host.owedCents > 0 ? host.owedCents : undefined,
    own: own.filter((g) => g.cents === 0 || f.expected?.basis !== 'whole_bill'),
    notices,
    zeros: [...new Set(zeros)].filter((z) => !own.some((g) => g.cents === 0 && g.on === z)),
    balance,
    answer: a === undefined ? undefined : {
      cents: a.amountCents, on: dayNumber(a.on),
      counted: (p) => p.names.some((n) => a.counted.includes(n)),
      read: (cents) => a.read.includes(cents),
      ...(a.least === undefined ? {} : { least: a.least }), ...(a.most === undefined ? {} : { most: a.most }),
    },
  };
}

/**
 * The month's own figures and the $0.00s it was given, in the order they are read: by day, and of one day a $0.00 first,
 * then an email that may be a mere reminder, then the larger amount alone (C12, "The rule").
 */
function statedOf(m: Month): Stated[] {
  const shownBefore = (g: Given): boolean => g.cents === m.trusted || (m.answer !== undefined && m.answer.on <= g.on && m.answer.cents === g.cents) ||
    m.own.some((x) => x !== g && x.cents === g.cents && x.on <= g.on);
  const all = [
    ...m.zeros.map((on): Stated => ({ cents: 0, on, kind: 'zero' })),
    ...m.own.map((g): Stated => ({
      cents: g.cents, on: g.on, kind: g.cents === 0 ? 'zero' : g.sent && !g.undated && shownBefore(g) ? 'reminder' : 'statement',
    })),
  ];
  const rank = { zero: 0, reminder: 1, statement: 2 };
  return all
    .filter((s) => s.kind !== 'statement' || !all.some((x) => x.kind === 'statement' && x.on === s.on && x.cents > s.cents))
    .sort((a, b) => a.on - b.on || rank[a.kind] - rank[b.kind] || a.cents - b.cents);
}

/** The readings of the month's own figures and the user's answer, in date order, up to a day. */
function readOwn(m: Month, money: Money, start: readonly Reading[], until = Infinity): readonly Reading[] {
  const opening = (on: number): readonly Reading[] => (m.says === 'nothing' ? unknownBill(on, money.payments) : start);
  const read = (before: readonly Reading[] | undefined, s: Stated): readonly Reading[] => distinct(
    s.kind === 'zero' ? zero(before ?? opening(s.on), s.on, money)
      : before === undefined ? first(s, m.trusted, money)
        : s.kind === 'reminder' ? reminded(before, s, money) : next(before, s, money), money);
  const given = statedOf(m).filter((s) => s.on <= until);
  const a = m.answer !== undefined && m.answer.on <= until ? m.answer : undefined;
  if (a === undefined) return given.reduce<readonly Reading[] | undefined>(read, undefined) ?? start;
  // What BillTap had not read of the answer's own day may have come after the user looked: both are read.
  const unread = given.filter((s) => s.on === a.on && s.cents !== a.cents && !a.read(s.cents));
  const before = given.filter((s) => s.on <= a.on && !unread.includes(s)).reduce<readonly Reading[] | undefined>(read, undefined);
  const looked = a.cents === 0 ? zero(before ?? opening(a.on), a.on, money) : fromAnswer(before ?? start, a, money);
  const since = unread.length === 0 ? looked : [...looked, ...unread.reduce<readonly Reading[]>(read, looked)];
  return given.filter((s) => s.on > a.on).reduce<readonly Reading[]>(read, distinct(since, money));
}

/** The day of the newest figure the month's own statements, its $0.00s or the user gave; a mere reminder gives none. */
function newestOwn(m: Month): number {
  return newest([...statedOf(m).filter((s) => s.kind !== 'reminder').map((s) => s.on), ...(m.answer === undefined ? [] : [m.answer.on])]);
}

/** Whether the month rests on a $0.00: then what is only possible counts too (rule 5). */
function restsOnZero(m: Month): boolean {
  const stated = statedOf(m).filter((s) => s.kind !== 'reminder');
  const last = stated[stated.length - 1];
  if (m.answer !== undefined && (last === undefined || m.answer.on >= last.on)) return m.answer.cents === 0;
  return last?.kind === 'zero';
}

/** One way to read a month: its readings, with the payments and refunds they are read with. */
interface Run {
  readonly readings: readonly Reading[];
  readonly money: Money;
  /** What the notices leave that raise both figures and lower none (C12, "What stays"). */
  readonly raised: readonly (readonly Reading[])[];
  readonly unrefunded: boolean;
}

/**
 * The past-due notices that still speak: the one whose amount is the balance, and those that raise what is owed. One that
 * the user's answer covers, or older than the newest of two or more amounts of the month's own, says nothing.
 */
function noticesOf(m: Month): { balance: Given | undefined; unread: readonly Given[]; raise: readonly Given[]; under: readonly Given[] } {
  const stated = statedOf(m);
  const amounts = stated.filter((s) => s.kind === 'statement');
  const last = newestOwn(m);
  const zeros = [...stated.filter((s) => s.kind === 'zero').map((s) => s.on), ...(m.answer?.cents === 0 ? [m.answer.on] : [])];
  const a = m.answer;
  const live = m.notices.filter((n) => {
    if (a !== undefined && (n.on < a.on ? a.cents > 0 : n.on === a.on && (n.cents === a.cents || a.read(n.cents)))) return false;
    if (amounts.length > 1 && (amounts[amounts.length - 1] as Stated).on > n.on) return false;
    // A statement of the month's own after a $0.00 is what is owed since.
    return !zeros.some((z) => z > n.on && amounts.some((s) => s.on > z));
  });
  const under = live.filter((n) => zeros.some((z) => z > n.on));
  const unread = live.filter((n) => a !== undefined && n.on === a.on && a.on === last);
  const open = live.filter((n) => !under.includes(n) && !unread.includes(n));
  const kept = m.balance;
  const balance = open
    .filter((n) => n.on >= last && kept !== undefined && n.on <= kept.on && (n.on > last || n.cents === kept.cents))
    .sort((x, y) => y.on - x.on || y.cents - x.cents)[0];
  return { balance, unread, under, raise: balance === undefined ? open : open.filter((n) => n.on > balance.on) };
}

/** Reads a month with the payments and refunds given. */
function runOf(m: Month, money: Money, start: readonly Reading[]): Run {
  const n = noticesOf(m);
  const from = (g: Given): Reading[] => noticed(g, readOwn(m, money, start, g.on).filter((r) => r.real), money);
  const own = readOwn(m, money, start);
  const kept = m.balance;
  // A balance above $0.00 that no kept figure gave is read as it stands: payments dated by it are in it (07 step 5).
  const bare = kept !== undefined && kept.cents > 0 && kept.on >= newestOwn(m) && m.answer?.on !== kept.on &&
    ![...m.own, ...m.notices].some((g) => g.on === kept.on && g.cents === kept.cents);
  const real = restsOnZero(m) ? own : own.filter((r) => r.real);
  const readings = bare ? [{ ...billOf(kept.cents), on: kept.on, counts: new Set(money.payments.filter((p) => p.on <= kept.on)) }]
    : n.balance !== undefined ? from(n.balance)
      : [...real, ...n.unread.flatMap(from)];
  const zeros = [...statedOf(m).filter((s) => s.kind === 'zero').map((s) => s.on), ...(m.answer?.cents === 0 ? [m.answer.on] : [])];
  const through = (g: Given): readonly Reading[] => zeros.filter((z) => z > g.on).sort((x, y) => x - y).reduce<readonly Reading[]>(
    (rs, z) => zero(rs, z, money).filter((r) => r.real),
    [{ ...billOf(g.cents), on: g.on, counts: new Set(money.payments.filter((p) => p.on <= g.on && stoodOn(p, g.on))) }]);
  const since = Math.max(newestOwn(m), newest(m.notices.map((g) => g.on)));
  return {
    readings: distinct(readings, money), money,
    raised: bare ? [] : [...n.raise.map(from), ...n.under.map(through)],
    unrefunded: lessThanOnce(money.payments, since),
  };
}

/** What a run leaves, with what other months may have taken. */
function runLeaves(r: Run, moves: Moves): Leaves {
  const left = leaves(r.readings, r.money, { unrefunded: r.unrefunded, shown: moves.shown, words: moves.words });
  return r.raised.reduce((l, readings) => {
    const x = leaves(readings, { payments: r.money.payments, refunds: [] }, { unrefunded: false, shown: [], words: [] });
    return { low: Math.max(l.low, x.low), high: Math.max(l.high, x.high) };
  }, left);
}

/**
 * Whether a payment came back after a day and was not made good since (rule 12): less is paid now than was at some time
 * since. A payment marked on the day it came back, or later, had been paid all the same.
 */
function lessThanOnce(payments: readonly Paid[], since: number): boolean {
  const mine = payments.filter((p) => p.carried !== true);
  if (!mine.some((p) => p.endedOn !== null && p.endedOn > since)) return false;
  const paidBy = (day: number): Cents => total(mine.filter((p) =>
    p.on <= day && (stoodOn(p, day) || (p.on === day && p.endedOn !== null && p.endedOn <= p.on && p.endedOn > since))));
  const days = [...(Number.isFinite(since) ? [since] : []), ...mine.map((p) => p.on).filter((d) => d > since)];
  return Math.max(0, ...days.map(paidBy)) > total(mine.filter((p) => p.endedOn === null));
}

/**
 * How much of each refund counts (rule 12): its amount, else the largest payment by then, and no more than was paid by
 * its day. One number is one refund. One of exactly the amount of a payment that came back in the five days before it is
 * that return told again: it counts only as far as other payments stood then, or more had been paid than the bill.
 */
function refundsOf(credits: readonly RefundFact[], payments: readonly Paid[], bill: Cents): Refund[] {
  const out: Refund[] = [];
  const seen = new Set<string>();
  for (const c of credits) {
    if (c.number !== undefined && seen.has(c.number)) continue;
    if (c.number !== undefined) seen.add(c.number);
    const on = dayNumber(c.on);
    const by = payments.filter((p) => (p.on <= on || near(p.on, on)) && (p.endedOn === null || p.endedOn >= on || near(p.endedOn, on)));
    const largest = by.filter((p) => p.on <= on).reduce((m, p) => Math.max(m, p.cents), 0);
    let cents = Math.min(c.amountCents ?? largest, total(by));
    const told = payments.find((p) => p.cents === cents && p.endedOn !== null && p.endedOn <= on && near(p.endedOn, on));
    if (told !== undefined) {
      const others = total(by.filter((p) => p !== told && stoodOn(p, on)));
      const beyond = total(payments.filter((p) => p.on <= on && (p === told || stoodOn(p, on)))) - bill;
      cents = Math.min(cents, Math.max(others, beyond));
    }
    const ever = total(payments.filter((p) => p.on <= on || near(p.on, on)));
    cents = Math.min(cents, ever - total(out));
    if (cents > 0) out.push({ cents, on });
  }
  return out;
}

/** The month without one of the figures that an email with no date gave again, or with the $0.00 left without it (rule 9). */
interface Variant {
  readonly month: Month;
}

/** A month without one of its figures. A balance that rests on it is none: an older notice had been the balance before. */
function withoutFigure(m: Month, g: Given): Month {
  return {
    ...m, own: m.own.filter((x) => x !== g), notices: m.notices.filter((x) => x !== g),
    balance: m.balance?.on === g.on && m.balance.cents === g.cents ? { cents: 0, on: g.on } : m.balance,
  };
}

/** Every way the figures given again may stand or fall: of up to three each combination, of more all, none and each alone. */
function variantsOf(m: Month, zeroAgainOf: CivilDate | null | undefined): Variant[] {
  const given: ((x: Month) => Month)[] = [
    ...[...m.own, ...m.notices].filter((g) => g.again).map((g) => (x: Month): Month => withoutFigure(x, g)),
    ...(zeroAgainOf === undefined ? [] : [(x: Month): Month => ({ ...x, zeros: zeroAgainOf === null ? [] : [dayNumber(zeroAgainOf)] })]),
  ];
  const masks = given.length <= 3
    ? Array.from({ length: 2 ** given.length }, (_, i) => given.filter((_g, n) => (i >> n) % 2 === 1))
    : [[], given, ...given.map((g) => given.filter((x) => x !== g))];
  return masks.map((without) => ({ month: without.reduce((x, f) => f(x), m) }));
}

/** Every way to read a month: with and without money another month left over, a refund that may be none of this bill's, and
 * a payment that came back on the day of the user's answer. */
function runsOf(m: Month, moves: Moves): Run[] {
  const carried = moves.carried.length === 0 ? [[]] : [moves.carried, []];
  const credits = moves.credits.some((c) => c.either === true) ? [moves.credits, moves.credits.filter((c) => c.either !== true)] : [moves.credits];
  return carried.flatMap((more) => {
    const all = [...m.payments, ...more].sort((a, b) => a.on - b.on);
    const looked = m.answer === undefined ? undefined : afterTheLook(m.answer, all);
    return (looked === undefined ? [all] : [all, looked]).flatMap((payments) => credits.map((some) => {
      const bill = m.own.filter((g) => g.cents > 0).map((g) => g.cents).pop() ?? m.bill;
      const money: Money = { payments, refunds: [...refundsOf(some, m.payments, bill), ...moves.out] };
      const start = [billOf(m.bill)];
      const run = runOf(m, money, start);
      const largest = m.payments.reduce((x, p) => Math.max(x, p.cents), 0);
      // One payment larger than BillTap's amount says that it may be out of date: where it would read paid on that amount
      // and nothing else says what the bill was, the bill may have been that payment's amount (rule 6).
      const alone = m.says === 'billtap' && !m.own.some((g) => g.cents > 0) && m.answer === undefined &&
        !m.notices.some((g) => g.cents === m.bill) && largest > m.bill;
      return alone && runLeaves(run, moves).low === 0 ? runOf(m, money, [...start, billOf(largest)]) : run;
    }));
  });
}

const widest = (all: readonly Leaves[]): Leaves => ({ low: Math.min(...all.map((l) => l.low)), high: Math.max(...all.map((l) => l.high)) });

const monthLeaves = (m: Month, moves: Moves): Leaves => widest(runsOf(m, moves).map((r) => runLeaves(r, moves)));

/** The refunds and other months' doings, as the facts carry them. */
function movesOf(f: EmailCycleFacts): Moves {
  const all = f.refunds ?? [];
  const asRefund = (r: RefundFact): Refund => ({
    cents: r.amountCents ?? 0, on: dayNumber(r.on), moved: true, ...(r.older === true ? { older: true as const } : {}),
  });
  return {
    credits: all.filter((r) => r.moved === undefined),
    out: all.filter((r) => r.moved === 'out' && r.shown !== true).map(asRefund),
    shown: all.filter((r) => r.moved === 'out' && r.shown === true).map(asRefund),
    carried: all.filter((r) => r.moved === 'in').map((r): Paid => ({
      names: [], cents: r.amountCents ?? 0, on: dayNumber(r.on), endedOn: r.endedOn === undefined ? null : dayNumber(r.endedOn), carried: true,
    })),
    words: (f.laterWords ?? []).map((w) => ({ on: dayNumber(w.on), exact: w.exact === true })),
  };
}

/**
 * The user's entries that may be a payment that came back, entered again (rule 10): its amount, dated within five days of
 * it and before its return, not marked as another payment. A payment linked to its own entry is not another one.
 */
function enteredAgain(f: EmailCycleFacts, rows: Rows): Set<PaymentId> {
  const other = new Map((f.manualPayments ?? []).map((m) => [m.paymentId, m.notLinkableTo] as const));
  return new Set(rows.billtap.filter((r) => rowCounts(r) && f.emailPayments.some((e) =>
    e.status !== 'accepted' && e.linkedTo === undefined && e.endedOn !== null && e.amountCents === r.amountCents &&
    withinDays(e.paidOn, r.paidOn, 5) && r.paidOn < e.endedOn && !(other.get(r.paymentId) ?? []).includes(e.ref))).map((r) => r.paymentId));
}

/** The two figures a month's facts leave: the lowest and the highest of its readings (C12). */
function figuresOf(host: HostOccurrence, f: EmailCycleFacts, rows: Rows): Leaves {
  const moves = movesOf(f);
  const all = widest(variantsOf(monthOf(host, f, rows), f.zeroAgainOf).map((v) => monthLeaves(v.month, moves)));
  const again = enteredAgain(f, rows);
  if (again.size === 0) return all;
  // The higher figure leaves out an entry that may be the returned payment entered again.
  const without = { ...host, payments: host.payments.filter((p) => !again.has(p.paymentId)) };
  return { low: all.low, high: Math.max(all.high, figuresOf(without, f, rowsOf(without, f)).high) };
}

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
  if (f.closed !== undefined && (f.zeroAgainOf === undefined || !closedByStatement(f.closed.reason))) {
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

/**
 * The email payments BillTap already holds (07 step 1; DD-27, DD-30, DD-34): linked ones, and unlinked
 * accepted ones paired with a BillTap payment of equal amount within 5 days that has no overlay, greedily
 * by date then ID, never a pair DD-34 excludes; manual email payments never pair. Email ref → payment ID.
 */
export function emailHeldByBilltap(host: HostOccurrence, f: EmailCycleFacts): Map<string, PaymentId> {
  const rows = host.payments.map((p) => {
    const overlay = overlayFor(f.overlays, p.paymentId);
    const corrected = correctionFor(f.overlays, p.paymentId);
    return {
      paymentId: p.paymentId, amountCents: corrected.amountCents ?? p.amountCents, paidOn: corrected.paidOn ?? p.paidOn,
      hasOverlay: overlay !== undefined && (overlay.amountCents !== undefined || overlay.paidOn !== undefined || overlay.status === 'failed'),
      counts: overlay?.status !== 'failed' && !f.toCheck.includes(p.paymentId) &&
        !f.emailPayments.some((e) => e.linkedTo === p.paymentId && e.status !== 'accepted'),
    };
  });
  return heldByBilltap(rows, f);
}

function heldByBilltap(
  billtap: readonly { paymentId: PaymentId; amountCents: Cents; paidOn: CivilDate; hasOverlay: boolean; failed?: boolean; flagged?: boolean; counts?: boolean }[],
  f: EmailCycleFacts,
): Map<string, PaymentId> {
  const notLinkable = new Map<string, readonly string[]>();
  for (const m of f.manualPayments ?? []) notLinkable.set(m.paymentId, m.notLinkableTo);
  const heldBy = new Map<string, PaymentId>();
  const taken = new Set<PaymentId>();
  for (const e of f.emailPayments) {
    if (e.status === 'accepted' && e.linkedTo !== undefined) {
      heldBy.set(e.ref, e.linkedTo);
      taken.add(e.linkedTo);
    }
  }
  const counts = (r: (typeof billtap)[number]): boolean => r.counts ?? (!r.failed && !r.flagged);
  const pairable = f.emailPayments
    .filter((e) => e.status === 'accepted' && e.linkedTo === undefined && e.source !== 'manual')
    .slice()
    .sort(byDateThenId((e) => e.paidOn, (e) => e.ref));
  const candidates = billtap.filter((r) => !r.hasOverlay && counts(r)).slice()
    .sort(byDateThenId((r) => r.paidOn, (r) => r.paymentId));
  for (const e of pairable) {
    const partner = candidates.find((r) =>
      !taken.has(r.paymentId) && r.amountCents === e.amountCents && withinDays(r.paidOn, e.paidOn, 5) &&
      !(notLinkable.get(r.paymentId) ?? []).includes(e.ref));
    if (partner !== undefined) {
      heldBy.set(e.ref, partner.paymentId);
      taken.add(partner.paymentId);
    }
  }
  return heldBy;
}

/** DD-45: BillTap's side of what is still owed, under the settle-premise table. */
function billtapSide(
  host: HostOccurrence,
  f: EmailCycleFacts,
  billtap: readonly BilltapRow[],
  counts: (r: BilltapRow) => boolean,
): Cents {
  if (host.reconciled) {
    let extra = 0;
    for (const r of billtap) {
      if (!counts(r)) extra += r.originalCents;
      else if (r.amountCents < r.originalCents) extra += r.originalCents - r.amountCents;
    }
    return Math.min(host.owedCents, host.remainingCents + extra);
  }
  if (settlingEntries(f, billtap, counts).length > 0) return 0;
  const counted = billtap.filter(counts).reduce((s, r) => s + r.amountCents, 0);
  return Math.max(0, host.owedCents - counted);
}

/** The entries the user marked as settling the bill that still do (DD-45, the settle-premise table). */
function settlingEntries(f: EmailCycleFacts, billtap: readonly BilltapRow[], counts: (r: BilltapRow) => boolean): BilltapRow[] {
  return billtap.filter((p) => {
    if (p.intent !== 'settled' || !counts(p) || p.amountChanged) return false;
    const on = p.originalOn;
    for (const r of billtap) {
      if (r === p || r.originalOn > on) continue;
      if (!counts(r) || r.amountCents < r.originalCents) return false;
    }
    for (const e of f.emailPayments) if (e.paidOn <= on && e.status !== 'accepted') return false;
    for (const w of f.withdrawnPayments ?? []) if (w.effectiveDate <= on) return false;
    for (const n of f.needsPlacing ?? []) if (n.paidOn <= on) return false;
    return true;
  });
}

/** The exported combined reader (DD-06): BillTap's reader and the engine call this one function. */
export function combineCycle(host: HostOccurrence, view: EmailDerived<EmailCycleView>): EmailDerived<CombinedCycle> {
  return emailDerived(combineFacts(host, readEmailDerived(view)));
}

/** The occurrence a key names in the state's host read, with its bill. */
export function findOccurrence(state: EngineState, key: OccurrenceKey): { billId: string; occurrence: HostOccurrence } | undefined {
  for (const bill of state.host) {
    for (const occurrence of bill.occurrences) if (occurrence.key === key) return { billId: bill.billId, occurrence };
  }
  return undefined;
}

/** A month's facts from its own records alone (S3 notes, item 12). */
function recordedFacts(key: OccurrenceKey, state: EngineState): EmailCycleFacts {
  const found = findOccurrence(state, key);
  const cs = state.cycles.find((c) => c.occurrence === key);
  const attemptsById = new Map(state.attempts.map((a) => [a.id, a]));
  // A link to an entry that BillTap no longer lists is over, and the email payment counts again (DD-30 (4); X61).
  const listed = new Set(state.host.find((b) => b.billId === found?.billId)?.occurrences.flatMap((o) => o.payments.map((p) => p.paymentId)));
  const linkOf = (paymentId: PaymentId | undefined): PaymentId | undefined =>
    (paymentId !== undefined && (found === undefined || listed.has(paymentId)) ? paymentId : undefined);
  const emailPayments: EmailCycleFacts['emailPayments'][number][] = [];
  const withdrawn: NonNullable<EmailCycleFacts['withdrawnPayments']>[number][] = [];
  let scheduledCents = 0;
  let scheduledOn: CivilDate | null = null;
  // An ended or withdrawn payment is one row, on the cycle whose allocation last held it, however many allocations it
  // had on this cycle or others (a notice that moved its date reverses one and allocates another): the allocation that
  // last held it, live if any, else the one reversed last, across all its allocations (cycle 15, A29; cycle 16, A30),
  // by the one rule `lastHeldOf` states (cycle 18, F6). It shows on that allocation's cycle unless that allocation is
  // suspended (a displaced payment is placed by its picker, item 12). An accepted payment's rows are its live
  // allocations, as before. Every state is `allocationState`'s: a reversed allocation is ended even if it was suspended
  // before.
  const byAttempt = new Map<string, Allocation[]>();
  for (const a of state.allocations) byAttempt.set(a.attemptId, [...(byAttempt.get(a.attemptId) ?? []), a]);
  const lastHeld = new Map<string, Allocation | undefined>();
  for (const [attemptId, allocations] of byAttempt) lastHeld.set(attemptId, lastHeldOf(allocations));
  for (const a of state.allocations) {
    const status = allocationState(a);
    if (a.occurrence !== key || status === 'suspended') continue;
    const att = attemptsById.get(a.attemptId);
    if (att === undefined) continue;
    const live = status === 'live';
    const oneRow = lastHeld.get(a.attemptId) === a;   // on this cycle and not suspended, by the loop's own filter
    if (att.lifecycle === 'withdrawn') {
      if (!oneRow) continue;
      withdrawn.push({ ref: att.id, amountCents: a.amountCents, effectiveDate: att.effectiveDate, withdrawnBy: att.withdrawnBy ?? 'undo' });
    } else if (att.lifecycle === 'scheduled') {
      if (live) {
        scheduledCents += a.amountCents;
        if (scheduledOn === null || att.effectiveDate > scheduledOn) scheduledOn = att.effectiveDate;
      }
    } else if (att.source !== 'scheduled') {
      const source = att.source;
      if (att.lifecycle === 'accepted') {
        // A merged allocation counts only as the user's entry it merged into (DD-27; cycle 3, P2).
        const linkedTo = linkOf(att.linkedPaymentId);
        if (status === 'reversed' || (status === 'merged' && att.linkedPaymentId === undefined)) continue;
        const row = { ref: att.id, amountCents: a.amountCents, paidOn: att.effectiveDate, source, status: 'accepted' as const, endedOn: null };
        emailPayments.push(linkedTo !== undefined ? { ...row, linkedTo } : row);
      } else {
        if (!oneRow) continue;
        const row = { ref: att.id, amountCents: a.amountCents, paidOn: att.effectiveDate, source, status: att.lifecycle, endedOn: att.endedOn ?? null };
        const linkedTo = linkOf(att.linkedPaymentId);
        emailPayments.push(linkedTo !== undefined ? { ...row, linkedTo } : row);
      }
    }
  }
  emailPayments.sort(byDateThenId((e) => e.paidOn, (e) => e.ref));
  const paymentIds = new Set(found?.occurrence.payments.map((p) => p.paymentId) ?? []);
  const overlays = state.overlays
    .filter((o) => paymentIds.has(o.paymentId))
    .map((o) => {
      const base: { paymentId: PaymentId; status: 'confirmed' | 'failed'; amountCents?: Cents; paidOn?: CivilDate; failedOn?: CivilDate } = {
        paymentId: o.paymentId, status: o.status ?? 'confirmed',
      };
      if (o.amountCents !== undefined) base.amountCents = o.amountCents;
      if (o.effectiveDate !== undefined) base.paidOn = o.effectiveDate;
      if (o.failedOn !== undefined) base.failedOn = o.failedOn;
      return base;
    });
  const facts: {
    -readonly [K in keyof EmailCycleFacts]: EmailCycleFacts[K];
  } = {
    emailPayments,
    overlays,
    toCheck: cs?.openRedacted?.paymentsToCheck ?? [],
    revision: cs?.cycleRevision ?? 0,
    amountKind: state.host.find((b) => b.billId === found?.billId)?.amount.kind ?? 'unset',
    figuresShown: figuresShown(cs),
  };
  if (cs?.settledAmount !== undefined) {
    facts.expected = {
      amountCents: cs.settledAmount.amountCents,
      basis: cs.settledAmount.basis === 'user' ? 'whole_bill' : 'assumed_from_range',
    };
  } else if (cs?.expected !== undefined) {
    facts.expected = { amountCents: cs.expected.amountCents, basis: cs.expected.basis };
  }
  if (cs?.balanceAssertion !== undefined) {
    facts.balanceAsOf = { amountCents: cs.balanceAssertion.amountCents, asOf: cs.balanceAssertion.statementDate };
  }
  if (cs?.closedRedacted === true) facts.closed = { reason: 'details_removed' };
  else if (cs?.closedBy !== undefined) facts.closed = { reason: cs.closedBy, ...(cs.closedAsOf === undefined ? {} : { asOf: cs.closedAsOf }) };
  if (cs?.answered !== undefined) facts.answered = cs.answered;
  if (scheduledOn !== null) facts.scheduled = { amountCents: scheduledCents, on: scheduledOn };
  if (withdrawn.length > 0) facts.withdrawnPayments = withdrawn;
  // Suspended payments show on every other open occurrence of their bill (DD-09) until placed; an allocation reversed
  // after it was suspended (a notice that moved the payment, a failure) is ended, not waiting to be placed (cycle 18).
  if (found !== undefined && found.occurrence.state === 'open') {
    const needsPlacing = state.allocations
      .filter((a) => allocationState(a) === 'suspended' && a.billId === found.billId && a.occurrence !== key)
      .flatMap((a) => {
        const att = attemptsById.get(a.attemptId);
        return att === undefined || att.lifecycle !== 'accepted'
          ? []
          : [{ ref: att.id, amountCents: a.amountCents, paidOn: att.effectiveDate, source: att.source }];
      });
    if (needsPlacing.length > 0) facts.needsPlacing = needsPlacing;
  }
  const manual = state.pending
    .filter((p) => p.occurrence === key && p.state === 'recorded' && p.result?.paymentId !== undefined)
    .map((p) => ({ paymentId: p.result?.paymentId as PaymentId, notLinkableTo: p.countedEmailPayments }));
  if (manual.length > 0) facts.manualPayments = manual;
  return facts;
}

// ---------------------------------------------------------------------------------------------
// The months of one bill: what an email gave again (rule 9), and what one month's money may have paid of another (rules 13, 14)

/** One statement of a month and the past-due amounts it showed for the month before; more than one where a day leaves two. */
interface ReadBill {
  readonly figure: DatedFigure;
  readonly on: CivilDate;
  readonly pastDue: readonly Cents[];
}

const cycleStateOf = (state: EngineState, key: OccurrenceKey): CycleState | undefined => state.cycles.find((c) => c.occurrence === key);

/** A bill's months in due order. An occurrence that another replaces (DD-09) is no month of its own. */
function otherMonths(bill: HostBill | undefined): HostOccurrence[] {
  const all = bill?.occurrences ?? [];
  const replaced = new Set(all.flatMap((o) => o.replaces ?? []));
  return all.filter((o) => !(o.state === 'canceled' && replaced.has(o.key)))
    .sort((a, b) => (a.dueDate < b.dueDate ? -1 : a.dueDate > b.dueDate ? 1 : a.key < b.key ? -1 : 1));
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
  a.figure.amountCents === b.figure.amountCents && a.pastDue.some((p) => b.pastDue.includes(p));

/** What emails with no statement date gave again for a month (rule 9). */
interface GivenAgain {
  readonly figures: ReadonlySet<string>;
  /** An older month's bill that BillTap could place only by the day it was sent. */
  readonly olderBills: ReadonlySet<string>;
  readonly zeroAgainOf?: CivilDate | null;
}

const markOf = (g: { readonly amountCents: Cents; readonly asOf?: string; readonly own?: true }): string => `${g.own === true}|${g.asOf}|${g.amountCents}`;

function givenAgain(state: EngineState, months: readonly HostOccurrence[], i: number): GivenAgain {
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
    if (o.undated !== true) continue;
    const toldBefore = showed.some((set) => set.some((x) => x.amountCents === o.amountCents && before(x.asOf, o.asOf)));
    const withBill = later.some((b) => b.on === o.asOf && b.figure.undated === true && olderThanLater.some((x) => x.on < b.on && sameBill(x, b)));
    if (toldBefore || withBill) figures.add(markOf(o));
  }
  const zeroAgainOf = zeroAgain(state, months, i, cs);
  return { figures, olderBills, ...(zeroAgainOf === undefined ? {} : { zeroAgainOf }) };
}

/**
 * For a month whose $0.00 came with an email of a later month that prints no date and may only repeat a bill: the day of
 * the newest bill of that later month before it that showed nothing past due, and has a statement date or gave something
 * new; `null` where there is none. Undefined where the month's $0.00 is no such one.
 */
function zeroAgain(state: EngineState, months: readonly HostOccurrence[], i: number, cs: CycleState | undefined): CivilDate | null | undefined {
  const on = cs?.closedBy === 'settled_per_statement' ? cs.closedAsOf : cs?.balanceAssertion?.amountCents === 0 ? cs.balanceAssertion.statementDate : undefined;
  if (on === undefined || ownStated(cs).some((g) => g.amountCents === 0 && g.asOf === on) || (cs?.answered?.on === on && cs.answered.amountCents === 0)) return undefined;
  for (let n = i + 1; n < months.length; n++) {
    const bills = billsRead(state, months, n).filter((b) => b.pastDue.includes(0));
    const older = months.slice(0, n).flatMap((_m, x) => billsRead(state, months, x)).filter((b) => b.pastDue.includes(0));
    const repeats = (b: ReadBill): boolean => b.figure.undated === true &&
      [...bills, ...older].some((x) => x.on < b.on && x.figure.amountCents === b.figure.amountCents);
    if (!bills.some((b) => b.on === on && repeats(b))) continue;
    const left = bills.filter((b) => b.on < on && (b.figure.sent !== true || (b.figure.undated === true && !repeats(b)))).map((b) => b.on).sort().pop();
    return left ?? null;
  }
  return undefined;
}

/** Whether an email gave a past-due amount for this month before, or, where it prints no due date either, for an older one. */
export function pastDueToldAgain(state: EngineState, key: OccurrenceKey, amountCents: Cents, on: CivilDate, undated: boolean): boolean {
  const months = otherMonths(state.host.find((b) => b.occurrences.some((o) => o.key === key)));
  const i = months.findIndex((o) => o.key === key);
  return months.slice(undated ? 0 : Math.max(0, i), i + 1)
    .some((m) => (cycleStateOf(state, m.key)?.shownOwed ?? []).some((x) => x.amountCents === amountCents && x.asOf < on));
}

/** A month of the bill, as the other months' questions read it: without the figures an email only gave again. */
interface Neighbour {
  readonly key: OccurrenceKey;
  readonly due: number;
  readonly month: Month;
  readonly host: HostOccurrence;
  readonly facts: EmailCycleFacts;
  readonly again: GivenAgain;
  readonly credits: readonly RefundFact[];
  readonly skipped: boolean;
  /** Closed with no day kept: a skip, here or in BillTap, or details the user removed. */
  readonly noDay: boolean;
  /** The days of its statements, also of those that gave no amount. */
  readonly statedOn: readonly number[];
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

interface Bill {
  readonly months: readonly Neighbour[];
  readonly memo: Map<string, unknown>;
}

/** Work kept for the state it was worked out from: a state is never changed in place. */
const BILLS = new WeakMap<EngineState, Map<string, Bill>>();

function billOfState(state: EngineState, billId: string): Bill {
  const known = BILLS.get(state) ?? new Map<string, Bill>();
  BILLS.set(state, known);
  const found = known.get(billId);
  if (found !== undefined) return found;
  const occurrences = otherMonths(state.host.find((b) => b.billId === billId));
  const bill: Bill = { months: occurrences.map((_o, i) => neighbourOf(state, occurrences, i)), memo: new Map() };
  known.set(billId, bill);
  return bill;
}

function neighbourOf(state: EngineState, occurrences: readonly HostOccurrence[], i: number): Neighbour {
  const host = occurrences[i] as HostOccurrence;
  const cs = cycleStateOf(state, host.key);
  const facts = recordedFacts(host.key, state);
  const again = givenAgain(state, occurrences, i);
  const isAgain = (g: ShownFigure): boolean => again.figures.has(markOf(g)) || again.olderBills.has(markOf(g));
  const all = monthOf(host, { ...facts, figuresShown: facts.figuresShown.map((g) => (isAgain(g) ? { ...g, again: true } : g)) }, rowsOf(host, facts));
  const month = [...all.own, ...all.notices].filter((g) => g.again).reduce(withoutFigure, all);
  const zeros = again.zeroAgainOf === undefined ? month.zeros : again.zeroAgainOf === null ? [] : [dayNumber(again.zeroAgainOf)];
  const repeated = new Set(facts.figuresShown.filter((g) => g.own === true && isAgain(g)).map((g) => g.asOf));
  const skipped = cs?.closedBy === 'skipped';
  return {
    key: host.key, due: dayNumber(host.dueDate), month: { ...month, zeros }, host, facts, again, credits: creditsFor(state, host.key), skipped,
    noDay: skipped || host.state === 'canceled' || cs?.closedRedacted === true || (statementClosed(cs) && cs?.closedAsOf === undefined),
    statedOn: [
      ...month.own.map((g) => g.on),
      ...(cs?.statementDate === undefined || repeated.has(cs.statementDate) ? [] : [dayNumber(cs.statementDate)]),
    ],
    paidOn: [...month.payments.map((p) => p.on), ...(facts.scheduled === undefined ? [] : [dayNumber(facts.scheduled.on)])],
  };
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

function remembered<T>(bill: Bill, key: string, work: () => T): T {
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
function amountKnown(n: Neighbour, before: number): boolean {
  const m = n.month;
  return m.says !== 'nothing' || [...m.own, ...m.notices].some((g) => g.on < before && g.cents > 0) || (m.answer !== undefined && m.answer.on < before);
}

/**
 * What a month's own words had left open before a day, the higher where they left two (rule 14). Money paid on it by the
 * day an older month's figure fell may have gone there, so it explains nothing here.
 */
function openBefore(bill: Bill, i: number, day: number, skips: boolean): Cents {
  const { runs, high } = workedAt(bill, i, day, skips);
  const older = bill.months.slice(0, i).flatMap((_m, x) => fallsOf(bill, x, day + AFTER, skips).map((f) => ({ f, x })));
  if (older.length === 0) return high;
  return runs.reduce((most, r) => r.readings.reduce((m, reading) => {
    const since = r.money.payments.filter((p) => p.carried !== true && !reading.counts.has(p));
    const gone = older.reduce((t, { f }) => t + Math.min(f.cents, total(since.filter((p) => f.on === null || p.on <= f.on + 5))), 0);
    return Math.max(m, leftBy(reading, r.money.payments) + Math.min(gone, total(since)));
  }, most), high);
}

/** What a month's own payments, recorded in the five days after its figure, explain of a fall first (rule 14). */
function recordedAfter(m: Month, on: number, figure: Cents, fall: Cents): Cents {
  const late = m.payments.filter((p) => p.on > on && near(p.on, on));
  if (figure === 0) return total(late);
  return total(late.filter((p) => p.cents !== figure && p.cents <= fall));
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
      if (amountKnown(n, g.on)) {
        const cents = openBefore(bill, i, g.on, skips) - g.cents;
        if (cents > 0) out.push({ on: g.on, cents, source: g.source });
      } else if (g.cents === 0 && !m.payments.some((p) => p.on <= g.on && stoodOn(p, g.on))) out.push({ on: g.on, cents: Infinity, source: g.source });
    }
    const a = m.answer;
    if (a !== undefined && a.on < before && a.most !== undefined) {
      const cents = a.most - a.cents - leftAlready(bill, i, a.on + AFTER);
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

/** What came back of a month and has already left it with a later month's doubt (rule 14, "What was left over came back"). */
function leftAlready(bill: Bill, i: number, before: number): Cents {
  return Math.max(0, ...bill.months.map((_m, n) => (n === i ? 0 : total(carriedInto(bill, n, before, false).filter((c) => c.from === i && c.endedOn !== null)))));
}

/** How much more was paid on a month by a day than its bill, or since a $0.00 that is its own last word (rule 14). */
function leftOver(bill: Bill, i: number, on: number): Cents {
  const n = bill.months[i] as Neighbour;
  const paid = n.month.payments.filter((p) => (p.on <= on || near(p.on, on)) && stoodOn(p, on));
  const own = n.month.own.filter((g) => g.on <= on).sort((a, b) => a.on - b.on).pop();
  const since = own?.cents === 0 ? total(paid.filter((p) => p.on > own.on)) : 0;
  if (!amountKnown(n, on + AFTER)) return Math.max(since, total(paid) - paid.reduce((m, p) => Math.max(m, p.cents), 0));
  const { runs } = workedAt(bill, i, on, false);
  const beyond = runs.flatMap((r) => r.readings.map((reading) => {
    const held = new Set([...reading.holds]);
    const back = total(r.money.refunds.filter((x) => x.moved !== true && x.on <= on && !held.has(x)));
    const carried = total(r.money.payments.filter((p) => p.carried === true && stoodOn(p, on)));
    return total(paid) + carried - back - charged(reading);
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
    // What came back is taken from one fall of this month, the newest first.
    const taken = new Map<number, Cents>();
    for (const part of parts.slice().reverse()) {
      const shownAgain = bill.months.slice(0, i).flatMap((o) => [...o.month.notices, ...o.month.own]
        .filter((g) => g.cents > 0 && g.on > part.on && g.on < before).map((g) => g.on)).sort((a, b) => a - b)[0];
      const pool = cameBack(bill.months[part.from] as Neighbour, part.on, before);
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
    ...n.month.notices.map((g) => g.on),
    ...n.month.payments.flatMap((p) => (p.endedOn === null ? [] : [p.endedOn])),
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
        // after the word; else the last of them may be.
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

/**
 * What an older month may owe again: a payment of a later month that may have paid it, by its own figure or the user's
 * word, and came back since (rule 14). Where that later month's own dated statement was read since, its readings say so.
 */
function owedAgain(bill: Bill, i: number, before: number): Paid[] {
  const me = bill.months[i] as Neighbour;
  if (me.skipped) return [];
  return fallsOf(bill, i, before, false).flatMap((f) => {
    const on = f.on;
    const cents = f.source === 'answer' ? f.least ?? 0 : f.source !== 'later' && on !== null && on > me.due ? f.cents : 0;
    if (on === null || cents <= 0) return [];
    let open = cents - recordedAfter(me.month, on, f.source === 'answer' ? me.month.answer?.cents ?? 0 : [...me.month.own, ...me.month.notices].find((g) => g.on === on)?.cents ?? 0, cents);
    return bill.months.slice(i + 1).flatMap((later) => {
      const m = later.month;
      const since = m.own.some((g) => !g.sent && g.on >= on && g.on < before);
      const lastWord = newest([...m.own, ...m.notices].map((g) => g.on).concat(m.zeros).filter((d) => d < before));
      if (since || lastWord >= on) return [];
      return m.payments.flatMap((p): Paid[] => {
        if (!(p.on <= on || near(p.on, on)) || p.endedOn === null || p.endedOn <= on || p.endedOn >= before) return [];
        const part = Math.min(open, p.cents);
        open -= part;
        return part > 0 ? [{ names: [], carried: true, on, cents: part, endedOn: p.endedOn }] : [];
      });
    });
  });
}

/** The days on which another month may have taken what was paid beyond this one (rule 13). */
function wordsOnOthers(bill: Bill, i: number, before: number, skips: boolean): Word[] {
  const me = bill.months[i] as Neighbour;
  const mine = me.month.payments.filter((p) => p.on < before);
  // The bill of a later month may have been out once this one's own due date had passed; from the first, where the user moved it.
  const passed = me.host.deferred ? Math.min(...mine.map((p) => p.on)) : me.due + 1;
  const later: Word[] = bill.months.slice(i + 1).flatMap((n): Word[] => {
    const days = [...n.statedOn, ...n.month.notices.map((g) => g.on), ...n.month.zeros, ...(n.month.answer === undefined ? [] : [n.month.answer.on])];
    const known = [...days, ...(n.host.deferred ? [] : [n.due])];
    const unknown = n.noDay || n.host.deferred || n.paidOn.some((p) => !known.some((d) => d <= p));
    const told = days.filter((on) => on < before).map((on) => ({ on, exact: false }));
    // A due date says only that the bill is out by then, so it adds nothing to an earlier day that shows it.
    const out_ = [...(n.host.deferred ? [] : [n.due]), ...(unknown ? [passed] : [])].filter((on) => on < before && Number.isFinite(on));
    const first_ = Math.min(...out_);
    return out_.length === 0 || told.some((w) => w.on <= first_) ? told : [...told, { on: first_, exact: true }];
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

/** What refunds and the other months may have done to a month's money before a day (rules 12 to 14). */
function movesFor(bill: Bill, i: number, before: number, skips: boolean): Moves {
  return remembered(bill, `moves|${i}|${before}|${skips}`, () => ({
    credits: (bill.months[i] as Neighbour).credits.filter((c) => dayNumber(c.on) < before || dayNumber(c.on) === Math.floor(before)),
    ...movedFor(bill, i, before, skips),
    carried: [...carriedInto(bill, i, before, skips), ...owedAgain(bill, i, before)],
    words: wordsOnOthers(bill, i, before, skips),
  }));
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
  return {
    ...facts,
    figuresShown: facts.figuresShown.map((g) => (again.figures.has(markOf(g)) ? { ...g, again: true as const } : g)),
    ...(refunds.length === 0 ? {} : { refunds }),
    ...(moves.words.length === 0 ? {} : { laterWords: moves.words.map((w) => ({ on: civil(w.on), ...(w.exact ? { exact: true as const } : {}) })) }),
    ...(again.zeroAgainOf === undefined ? {} : { zeroAgainOf: again.zeroAgainOf }),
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
