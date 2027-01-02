// One month of a bill (07 "The combined view"; C12): its payments, the figures given for it, and the two figures that every
// reading of them leaves. `balance.ts` has the arithmetic, `months.ts` what the bill's other months may have done to it.

import { addDays, dayNumber } from '../core/civilDate';
import type { Cents, CivilDate, Instant, OccurrenceKey, PaymentId } from '../core/types';
import type { HostBill, HostOccurrence } from '../ports/host';
import type { Allocation } from '../records/records';
import { allocationState, lastHeldOf } from './allocation';
import {
  afterTheLook, billOf, distinct, first, fromAnswer, leaves, near, next, noticed, reminded, stoodOn, unknownBill, zero,
} from './balance';
import type { Answer, Leaves, Money, Paid, Reading, Refund, Stated, Word } from './balance';
import { expectedOf, figuresShown } from './canonical';
import type { ShownFigure } from './canonical';
import type { EngineState } from './types';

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
    /** Of an autopay announced more than five days ahead: the day of its notice, from which a mark may be it (A33). */
    readonly markedFrom?: CivilDate;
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
  /**
   * What the month's own statements, the notices about it and the $0.00 past due of later bills gave (C12); `again`: an email
   * with no date gave it once more.
   */
  readonly figuresShown: readonly ShownFigure[];
  readonly answered?: UserAnswer;
  readonly refunds?: readonly RefundFact[];
  readonly laterWords?: readonly { readonly on: CivilDate; readonly exact?: true }[];
  readonly maybeOne?: readonly MaybeOne[];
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
 * A payment of the month that may be one transfer with another that BillTap holds (A33, A35), read with it and without it
 * (rule 10): an entry, by its ID, or an email payment, by its `ref`. `came`: the other one, which came back, in its place.
 */
export interface MaybeOne {
  readonly leave: string;
  readonly came?: Omit<EmailCycleFacts['emailPayments'][number], 'linkedTo' | 'markedFrom'>;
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

/**
 * The days on which the user's mark may be a scheduled or assumed payment (A33): from the day its first notice was sent, or
 * five days before the scheduled day if that is earlier, to five days after that day. An instant before noon in UTC may be the
 * evening before where the user is.
 */
export function autopaySpan(scheduledOn: CivilDate, noticeSentAt: Instant | undefined): { from: CivilDate; through: CivilDate } {
  const notice = noticeSentAt === undefined ? scheduledOn : addDays(noticeSentAt.slice(0, 10), noticeSentAt.slice(11, 13) < '12' ? -1 : 0);
  const near_ = addDays(scheduledOn, -5);
  return { from: notice < near_ ? notice : near_, through: addDays(scheduledOn, 5) };
}

/**
 * Whether the user's entry and a payment that an email reports bear different confirmation numbers: then they are never one
 * transfer (03 "Same payment"; A41). `numbers` are all that the entry goes by; where one of them is the email's, or either
 * side has none, they do not conflict. Every place that ties an entry to a receipt or an email payment asks this.
 */
export const numbersConflict = (numbers: readonly string[], number: string | undefined): boolean =>
  number !== undefined && numbers.length > 0 && !numbers.includes(number);

/**
 * The confirmation numbers an entry goes by: that of the emails that confirmed it (A32), and that of the payment it is linked
 * to. One that only its bounce gave is none of them: a bounce may bear a reference of its own, so it finds the same number and
 * conflicts with no other.
 */
export function entryNumbers(state: EngineState, billId: string, paymentId: PaymentId): string[] {
  return [
    ...state.overlays.filter((o) => o.billId === billId && o.paymentId === paymentId && o.status !== 'failed').map((o) => o.confirmationNumber),
    ...state.attempts.filter((a) => a.billId === billId && a.linkedPaymentId === paymentId).map((a) => a.confirmationNumber),
  ].filter((n) => n !== undefined);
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

export interface Month {
  readonly payments: readonly Paid[];
  /** What says the bill where no statement of the month's own does: the user, BillTap's amount, or nothing (rules 6 to 8). */
  readonly says: 'user' | 'billtap' | 'nothing';
  readonly bill: Cents;
  /** BillTap's amount, where the bill is not marked as varying (rule 6). */
  readonly trusted: Cents | undefined;
  readonly own: readonly Given[];
  readonly notices: readonly Given[];
  /** The days of the $0.00s that a later month's statement gave it, and those of them that an email only gave again. */
  readonly zeros: readonly number[];
  readonly zerosAgain: readonly number[];
  /** The balance it keeps. */
  readonly balance: { readonly cents: Cents; readonly on: number } | undefined;
  readonly answer: (Answer & { readonly least?: Cents; readonly most?: Cents }) | undefined;
}

/** What other months and refunds may have done to a month's money. */
export interface Moves {
  readonly credits: readonly RefundFact[];
  readonly out: readonly Refund[];
  readonly shown: readonly Refund[];
  readonly carried: readonly Paid[];
  readonly words: readonly Word[];
}

export const total = (xs: readonly { readonly cents: Cents }[]): Cents => xs.reduce((t, x) => t + x.cents, 0);
export const newest = (days: readonly number[]): number => days.reduce((m, d) => Math.max(m, d), -Infinity);

interface Rows {
  readonly billtap: readonly BilltapRow[];
  /** Email ref to the BillTap payment that holds it. */
  readonly heldBy: ReadonlyMap<string, PaymentId>;
}

export const rowCounts = (r: BilltapRow): boolean => !r.failed && !r.flagged;

/** Step 1. BillTap's payments, with overlays and flags. A payment whose linked email pair failed or was cancelled fails
 * with it (DD-30; C4 settle table: "an overlay, or its linked pair"). */
export function rowsOf(host: HostOccurrence, f: EmailCycleFacts): Rows {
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
export function paidOf(f: EmailCycleFacts, rows: Rows): Paid[] {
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
export function monthOf(host: HostOccurrence, f: EmailCycleFacts, rows: Rows): Month {
  const payments = paidOf(f, rows);
  const own = f.figuresShown.filter((g) => g.own === true).flatMap(givenOf);
  const told = f.figuresShown.filter((g) => g.own !== true).flatMap(givenOf);
  const notices = told.filter((g) => g.cents > 0), clear = told.filter((g) => g.cents === 0);
  const balance = f.balanceAsOf === undefined ? undefined : { cents: f.balanceAsOf.amountCents, on: dayNumber(f.balanceAsOf.asOf) };
  const closedOn = f.closed?.asOf === undefined ? [] : [dayNumber(f.closed.asOf)];
  const a = f.answered;
  const zeros = [...(balance?.cents === 0 && !(a?.amountCents === 0 && dayNumber(a.on) === balance.on) ? [balance.on] : []), ...closedOn, ...clear.map((g) => g.on)];
  return {
    payments,
    ...billSaid(host, f, rows, payments, own.some((g) => g.cents > 0)),
    trusted: f.amountKind !== 'varies' && host.owedCents > 0 ? host.owedCents : undefined,
    own: own.filter((g) => g.cents === 0 || f.expected?.basis !== 'whole_bill'),
    notices,
    zeros: [...new Set(zeros)].filter((z) => !own.some((g) => g.cents === 0 && g.on === z)),
    zerosAgain: clear.filter((g) => g.again).map((g) => g.on),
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
export function statedOf(m: Month): Stated[] {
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
export function newestOwn(m: Month): number {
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
export interface Run {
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
    // Nor once a later bill has shown nothing past due and a newer notice has come since.
    if (m.zeros.some((z) => z > n.on && m.notices.some((x) => x.on > z))) return false;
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
export function runLeaves(r: Run, moves: Moves): Leaves {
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

/** A month without one of its figures. A balance that rests on it is none: an older notice had been the balance before. */
export function withoutFigure(m: Month, g: Given): Month {
  return {
    ...m, own: m.own.filter((x) => x !== g), notices: m.notices.filter((x) => x !== g),
    balance: m.balance?.on === g.on && m.balance.cents === g.cents ? { cents: 0, on: g.on } : m.balance,
  };
}

/** A month without the $0.00 that a later bill of a day gave it. */
export const withoutZero = (m: Month, on: number): Month => ({ ...m, zeros: m.zeros.filter((z) => z !== on) });

/** Every way the figures given again may stand or fall: of up to three each combination, of more all, none and each alone. */
function variantsOf(m: Month): Month[] {
  const given: ((x: Month) => Month)[] = [
    ...[...m.own, ...m.notices].filter((g) => g.again).map((g) => (x: Month): Month => withoutFigure(x, g)),
    ...m.zerosAgain.map((on) => (x: Month): Month => withoutZero(x, on)),
  ];
  const masks = given.length <= 3
    ? Array.from({ length: 2 ** given.length }, (_, i) => given.filter((_g, n) => (i >> n) % 2 === 1))
    : [[], given, ...given.map((g) => given.filter((x) => x !== g))];
  return masks.map((without) => without.reduce((x, f) => f(x), m));
}

/**
 * Every way to read a month: with the money of other months, with what of it came back or still stands alone, and with none;
 * with a refund that may be none of this bill's and without it; and a payment that came back on the day of the user's answer.
 */
export function runsOf(m: Month, moves: Moves): Run[] {
  const back = moves.carried.filter((p) => p.endedOn !== null), stands = moves.carried.filter((p) => p.endedOn === null);
  const carried = [...(back.length > 0 && stands.length > 0 ? [moves.carried, back, stands] : moves.carried.length > 0 ? [moves.carried] : []), []];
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

export const widest = (all: readonly Leaves[]): Leaves => ({ low: Math.min(...all.map((l) => l.low)), high: Math.max(...all.map((l) => l.high)) });

const monthLeaves = (m: Month, moves: Moves): Leaves => widest(runsOf(m, moves).map((r) => runLeaves(r, moves)));

/** The refunds and other months' doings, as the facts carry them. */
export function movesOf(f: EmailCycleFacts): Moves {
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
 * it and before its return, not marked as another payment. A payment linked to its own entry is not another one. With them
 * what `maybeOne` names.
 */
function enteredAgain(f: EmailCycleFacts, rows: Rows): Set<string> {
  const other = new Map((f.manualPayments ?? []).map((m) => [m.paymentId, m.notLinkableTo] as const));
  const again = rows.billtap.filter((r) => rowCounts(r) && f.emailPayments.some((e) =>
    e.status !== 'accepted' && e.linkedTo === undefined && e.endedOn !== null && e.amountCents === r.amountCents &&
    withinDays(e.paidOn, r.paidOn, 5) && r.paidOn < e.endedOn && !(other.get(r.paymentId) ?? []).includes(e.ref)));
  return new Set([...again.map((r) => r.paymentId), ...(f.maybeOne ?? []).map((x) => x.leave)]);
}

/** The two figures a month's facts leave: the lowest and the highest of its readings (C12). */
export function figuresOf(host: HostOccurrence, f: EmailCycleFacts, rows: Rows): Leaves {
  const moves = movesOf(f);
  const all = widest(variantsOf(monthOf(host, f, rows)).map((v) => monthLeaves(v, moves)));
  const again = enteredAgain(f, rows);
  if (again.size === 0) return all;
  // The higher figure leaves out what may be another payment entered again.
  const gone = rows.billtap.filter((r) => again.has(r.paymentId)), others = rows.billtap.filter((r) => rowCounts(r) && !again.has(r.paymentId));
  // BillTap's own remaining amount, which a reconciled month goes by, has them in it: they are added back, up to what the
  // others leave open (A40).
  const open = Math.max(host.remainingCents, host.owedCents - others.reduce((t, r) => t + r.amountCents, 0));
  const without = {
    ...host, payments: host.payments.filter((p) => !again.has(p.paymentId)),
    ...(host.reconciled ? { remainingCents: Math.min(open, host.remainingCents + gone.reduce((t, r) => t + r.originalCents, 0)) } : {}),
  };
  const { maybeOne = [], ...rest } = f;
  const left = { ...rest, emailPayments: [...f.emailPayments.filter((e) => !again.has(e.ref)), ...maybeOne.flatMap((x) => x.came ?? [])] };
  return { low: all.low, high: Math.max(all.high, figuresOf(without, left, rowsOf(without, left)).high) };
}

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
  // An entry that may be another payment already, as the mark of an autopay that failed (A33), comes after the others.
  const maybe = new Set((f.maybeOne ?? []).map((x) => x.leave));
  const inOrder = billtap.filter((r) => !r.hasOverlay && counts(r)).slice().sort(byDateThenId((r) => r.paidOn, (r) => r.paymentId));
  const candidates = [...inOrder.filter((r) => !maybe.has(r.paymentId)), ...inOrder.filter((r) => maybe.has(r.paymentId))];
  for (const e of pairable) {
    const partner = candidates.find((r) =>
      !taken.has(r.paymentId) && r.amountCents === e.amountCents &&
      (withinDays(r.paidOn, e.paidOn, 5) || (e.markedFrom !== undefined && r.paidOn >= e.markedFrom && r.paidOn <= e.paidOn)) &&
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

/**
 * The biller's due date of a month (A34): what it was before the user deferred the month in BillTap, of which the biller knows
 * nothing. It says which month an email is about, which month is older, and when a bill is out. Where the host gives none,
 * the date in force counts.
 */
export const billerDue = (o: HostOccurrence): CivilDate => o.originalDueDate ?? o.dueDate;

/** The occurrence a key names in the state's host read, with its bill. */
export function findOccurrence(state: EngineState, key: OccurrenceKey): { billId: string; occurrence: HostOccurrence } | undefined {
  for (const bill of state.host) {
    for (const occurrence of bill.occurrences) if (occurrence.key === key) return { billId: bill.billId, occurrence };
  }
  return undefined;
}

/** A month's facts from its own records alone (S3 notes, item 12). */
export function recordedFacts(key: OccurrenceKey, state: EngineState): EmailCycleFacts {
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
  // Each autopay that failed before any receipt, with the days on which a mark may be it (A33).
  const autopays: { ref: string; amountCents: Cents; from: CivilDate; through: CivilDate }[] = [];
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
    const span = autopaySpan(att.effectiveDate, att.firstNoticeAt ?? att.noticeSentAt);
    const oneRow = lastHeld.get(a.attemptId) === a;   // on this cycle and not suspended, by the loop's own filter
    if (oneRow && att.lifecycle === 'failed' && att.linkedPaymentId === undefined && (att.source === 'scheduled' || att.source === 'assumed')) {
      const ended = [att.endedOn, att.endedSentOn].filter((d) => d !== undefined).sort().pop();
      autopays.push({ ref: att.id, amountCents: a.amountCents, from: span.from, through: ended !== undefined && ended < span.through ? ended : span.through });
    }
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
        const row = { ref: att.id, amountCents: a.amountCents, paidOn: att.effectiveDate, source, status: 'accepted' as const, endedOn: null,
          ...(span.from < addDays(att.effectiveDate, -5) ? { markedFrom: span.from } : {}) };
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
  const bill = state.host.find((b) => b.billId === found?.billId), target = bill?.cardTarget;
  const expected = expectedOf(cs, target);
  const facts: {
    -readonly [K in keyof EmailCycleFacts]: EmailCycleFacts[K];
  } = {
    emailPayments,
    overlays,
    toCheck: cs?.openRedacted?.paymentsToCheck ?? [],
    revision: cs?.cycleRevision ?? 0,
    amountKind: bill?.amount.kind ?? 'unset',
    figuresShown: figuresShown(cs, target),
  };
  if (cs?.settledAmount !== undefined) {
    facts.expected = {
      amountCents: cs.settledAmount.amountCents,
      basis: cs.settledAmount.basis === 'user' ? 'whole_bill' : 'assumed_from_range',
    };
  } else if (expected !== undefined) {
    facts.expected = { amountCents: expected.amountCents, basis: expected.basis };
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
  const recorded = state.pending
    .filter((p) => p.occurrence === key && p.state === 'recorded' && p.result?.paymentId !== undefined)
    .map((p) => ({ paymentId: p.result?.paymentId as PaymentId, notLinkableTo: p.countedEmailPayments }));
  // An entry is not linkable to a payment of another number either, whatever its amount and day (A41).
  const apart = (found?.occurrence.payments ?? []).flatMap((p) => {
    const numbers = entryNumbers(state, found?.billId ?? '', p.paymentId);
    const refs = numbers.length === 0 ? [] : state.attempts
      .filter((a) => a.billId === found?.billId && a.linkedPaymentId !== p.paymentId && numbersConflict(numbers, a.confirmationNumber)).map((a) => a.id);
    return refs.length === 0 ? [] : [{ paymentId: p.paymentId, notLinkableTo: refs }];
  });
  const manual = [
    ...recorded.map((m) => ({ ...m, notLinkableTo: [...new Set([...m.notLinkableTo, ...apart.flatMap((x) => (x.paymentId === m.paymentId ? x.notLinkableTo : []))])] })),
    ...apart.filter((x) => !recorded.some((m) => m.paymentId === x.paymentId)),
  ];
  if (manual.length > 0) facts.manualPayments = manual;
  const marks = found === undefined ? [] : rowsOf(found.occurrence, facts).billtap.filter((r) => rowCounts(r) && autopays.some((x) =>
    r.amountCents === x.amountCents && r.paidOn >= x.from && r.paidOn <= x.through &&
    !manual.some((m) => m.paymentId === r.paymentId && m.notLinkableTo.includes(x.ref))));
  if (marks.length > 0) facts.maybeOne = marks.map((r) => ({ leave: r.paymentId }));
  return facts;
}
