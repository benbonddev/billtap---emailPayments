// What one month owes, worked under every reading its own statements allow (C12; 07 steps 4 and 5; 03:161; D-016 to
// D-020). Pure arithmetic over dated amounts: no records, no host, no clock. `combine.ts` hands it the month's payments
// and figures and turns what the readings leave into the combined view's two figures.
//
// A reading is an amount as of a day and the payments it already counts. Its amount is signed: below zero is money paid
// beyond the bill, which a $0.00 cannot show and the reading keeps. Days are day numbers (`dayNumber`); half a day after
// a day is "that day, after the user looked".

import type { Cents } from '../core/types';

/** A payment of the month. */
export interface Paid {
  /** Every name it goes by: an entry's own, and those of the email payments held as it. */
  readonly names: readonly string[];
  readonly cents: Cents;
  readonly on: number;
  /** The day it came back, or null while it stands. */
  readonly endedOn: number | null;
  /** Money recorded on another month that this month's figure of that day shows: every figure from that day on has it. */
  readonly carried?: true;
}

/** Money that went back or away: a payment below zero, never surely in a figure (rules 2, 12 and 14). */
export interface Refund {
  readonly cents: Cents;
  readonly on: number;
  /** Money that may have paid another month: only as much as the reading holds payments of. */
  readonly moved?: true;
  /** That month is an older one, so it counts under this month's $0.00 too. */
  readonly older?: true;
}

/** A figure given for the month: a $0.00, a statement, or an email that may be a mere reminder (rule 2). */
export interface Stated {
  readonly cents: Cents;
  readonly on: number;
  readonly kind: 'zero' | 'reminder' | 'statement';
}

/** The user's answer to the month's balance question. */
export interface Answer {
  readonly cents: Cents;
  readonly on: number;
  /** Whether BillTap counted a payment when the user answered. */
  readonly counted: (p: Paid) => boolean;
  /** Whether BillTap had read an amount dated that day when the user answered. */
  readonly read: (cents: Cents) => boolean;
}

/** A day on which another month may have taken what was paid beyond this one (rule 13). */
export interface Word {
  readonly on: number;
  /** A payment dated just after it does not count. */
  readonly exact: boolean;
}

export interface Reading {
  /** What it leaves on its day, below zero where more was paid than billed. */
  readonly base: Cents;
  /** Its day; before every day for an amount that says what the bill is. */
  readonly on: number;
  readonly counts: ReadonlySet<Paid>;
  readonly holds: ReadonlySet<Refund>;
  /** Payments it counts whose return it has already (rule 3). */
  readonly backIn: ReadonlySet<Paid>;
  /** False where nothing speaks for it: it counts only under a $0.00 (rule 5). */
  readonly real: boolean;
  /** The amount given that it rests on. */
  readonly amount: Cents;
  /** A first statement that leaves out a payment the biller had posted by then: a later $0.00 ends it (rule 1). */
  readonly leavesOutOld?: true;
  /** It rests on a statement that nothing accounts for (rules 1 and 3). */
  readonly alone?: true;
  /** Only a reminder gives it, which settles nothing: no later statement is read against it (rule 2). */
  readonly reminder?: true;
}

/** What the statements are read with. */
export interface Money {
  readonly payments: readonly Paid[];
  readonly refunds: readonly Refund[];
}

/** A biller posts late and a user records late: within five days of a figure, the fifth counted (03:33). */
const NEAR_DAYS = 5;
/** A choice is looked for among at most six payments; beyond that only all of them and none are read. */
const MOST_CHOSEN = 6;
const NOTHING: ReadonlySet<never> = new Set<never>();

const sum = (xs: Iterable<{ readonly cents: Cents }>): Cents => {
  let total = 0;
  for (const x of xs) total += x.cents;
  return total;
};
const joined = <T>(a: Iterable<T>, ...more: readonly Iterable<T>[]): Set<T> => {
  const out = new Set(a);
  for (const xs of more) for (const x of xs) out.add(x);
  return out;
};

export function near(a: number, b: number): boolean {
  return Math.abs(a - b) <= NEAR_DAYS;
}

/** Not yet come back on a day. */
export function stoodOn(p: Paid, day: number): boolean {
  return p.endedOn === null || p.endedOn > day;
}

/** Every choice among payments, one with the earlier payments before one without them. */
export function choices<T>(xs: readonly T[]): T[][] {
  if (xs.length > MOST_CHOSEN) return [xs.slice(), []];
  let out: T[][] = [[]];
  for (let i = xs.length - 1; i >= 0; i--) out = [...out.map((c) => [xs[i] as T, ...c]), ...out];
  return out;
}

/** A payment made on or after the day another came back makes up for that one: no older figure counts it. */
function followsReturn(p: Paid, day: number, payments: readonly Paid[]): boolean {
  return p.on > day && payments.some((q) => q !== p && q.endedOn !== null && q.endedOn > day && q.endedOn <= p.on);
}

/** The payments that a figure of a day may count, by when they were made; `counts` are in the reading before it already. */
function around(day: number, counts: ReadonlySet<Paid>, payments: readonly Paid[]): { posted: Paid[]; near: Paid[]; later: Paid[] } {
  const open = payments.filter((p) => !counts.has(p) && stoodOn(p, day) && !followsReturn(p, day, payments));
  return {
    posted: open.filter((p) => (p.carried === true ? p.on <= day : p.on < day - NEAR_DAYS)),
    near: open.filter((p) => p.carried !== true && near(p.on, day)),
    later: open.filter((p) => p.carried !== true && p.on > day + NEAR_DAYS),
  };
}

/** What a reading leaves by a day before the payments it does not count: its amount, and what of it came back by then. */
function dueBy(r: Reading, day: number): Cents {
  let due = r.base;
  for (const p of r.counts) if (p.endedOn !== null && p.endedOn > r.on && p.endedOn <= day && !r.backIn.has(p)) due += p.cents;
  return due;
}

/** What a reading leaves now, below zero where the payments that stand are more than it asks. */
export function leftBy(r: Reading, payments: readonly Paid[]): Cents {
  return dueBy(r, Infinity) - sum(payments.filter((p) => !r.counts.has(p) && p.endedOn === null));
}

/** The whole bill in a reading: what it leaves on its day and the payments in it that stood then. */
export function charged(r: Reading): Cents {
  return r.base + sum([...r.counts].filter((p) => stoodOn(p, r.on) && !r.backIn.has(p)));
}

/** The readings, each once. */
export function distinct(readings: readonly Reading[], money: Money): Reading[] {
  const place = <T>(all: readonly T[], some: ReadonlySet<T>): string => all.map((x) => (some.has(x) ? '1' : '0')).join('');
  const seen = new Map<string, Reading>();
  for (const r of readings) {
    const key = [r.base, r.on, r.amount, r.real, r.leavesOutOld, r.reminder, place(money.payments, r.counts), place(money.refunds, r.holds),
      place(money.payments, r.backIn)].join('|');
    if (!seen.has(key)) seen.set(key, r);
  }
  return [...seen.values()];
}

/** The bill as an amount says it, before any payment. */
export function billOf(cents: Cents): Reading {
  return { base: cents, on: -Infinity, counts: NOTHING, holds: NOTHING, backIn: NOTHING, real: true, amount: cents };
}

function rests(s: { readonly cents: Cents; readonly on: number }, counts: Iterable<Paid>, holds: Iterable<Refund>, o: Partial<Reading> = {}): Reading {
  return { base: s.cents, on: s.on, counts: new Set(counts), holds: new Set(holds), backIn: NOTHING, real: true, amount: s.cents, ...o };
}

/** Each reading, and beside it the same with a return already in it that came in the five days after (rule 3). */
function withReturnsIn(r: Reading, surely: Iterable<Paid>): Reading[] {
  const back = [...surely].filter((p) => p.endedOn !== null && p.endedOn > r.on && p.endedOn <= r.on + NEAR_DAYS);
  return choices(back).map((in_) => (in_.length === 0 ? r : { ...r, backIn: new Set(in_) }));
}

/** How much of the refunds a reading can hold beside the payments it counts: no more left the month than was paid on it. */
function refunded(refunds: readonly Refund[], counts: Iterable<Paid>): Cents {
  return sum(refunds.filter((r) => r.moved !== true)) + Math.min(sum(refunds.filter((r) => r.moved === true)), sum(counts));
}

/**
 * How much of a refund goes with the payments a statement counts. Money that left the month by the day of the reading's
 * own figure is one of the payments that figure did not count, recorded up to five days after it (rule 14).
 */
function heldSince(r: Reading, x: Refund, counts: ReadonlySet<Paid>): Cents {
  if (x.moved !== true || x.on > r.on) return refunded([x], counts);
  return Math.min(x.cents, sum([...counts].filter((p) => !r.counts.has(p) && p.on <= x.on + NEAR_DAYS)));
}

interface Account {
  readonly counts: ReadonlySet<Paid>;
  readonly chosen: readonly Paid[];
  readonly held: readonly Refund[];
}

/** The payments that account for a statement to the cent from a reading (rule 2), or none. */
function byPayments(r: Reading, s: Stated, payments: readonly Paid[]): Account | undefined {
  const { posted, near: close } = around(s.on, r.counts, payments);
  const rest = dueBy(r, s.on) - sum(posted) - s.cents;
  const chosen = choices(close).find((c) => sum(c) === rest);
  return chosen === undefined ? undefined : { counts: joined(r.counts, posted, chosen), chosen, held: [] };
}

/**
 * The same with refunds that an email told of, as many as fit: those dated by the statement or up to five days after it.
 * One told after the statement goes only with payments dated by it; one dated by it goes with a payment marked just after
 * it only where those dated by it do not do.
 */
function byRefunds(r: Reading, s: Stated, money: Money, moved: boolean): Account | undefined {
  const open = money.refunds.filter((x) => !r.holds.has(x) && x.on <= s.on + NEAR_DAYS && (x.moved === true ? moved : x.on > r.on));
  if (open.length === 0) return undefined;
  const { posted, near: close } = around(s.on, r.counts, money.payments);
  const due = dueBy(r, s.on);
  const some = choices(open).filter((c) => c.length > 0 && (!moved || c.some((x) => x.moved === true))).sort((a, b) => b.length - a.length);
  const dated = close.filter((p) => p.on <= s.on);
  for (const held of some) {
    const tries = held.some((x) => x.on > s.on) ? [dated] : [dated, close];
    for (const among of tries) {
      for (const chosen of choices(among)) {
        const counts = joined(r.counts, posted, chosen);
        const back = held.reduce((t, x) => t + heldSince(r, x, counts), 0);
        if (moved && !held.some((x) => x.moved === true && heldSince(r, x, counts) > 0)) continue;
        if (due + back - sum(posted) - sum(chosen) === s.cents) return { counts, chosen, held };
      }
    }
  }
  return undefined;
}

/**
 * The readings of a statement that something accounts for (rule 2). A payment dated by it that the account leaves out may
 * be in it or not. One made on its day or after it may only seem to be in it: where another near it is left out, the
 * statement by itself is real beside it, with that one in it and the later one not.
 */
function accountedFor(r: Reading, s: Stated, a: Account, payments: readonly Paid[]): Reading[] {
  const left = around(s.on, a.counts, payments).near;
  const holds = joined(r.holds, a.held);
  const out = choices(left.filter((p) => p.on <= s.on)).map((in_) => rests(s, joined(a.counts, in_), holds, { backIn: r.backIn }));
  const seeming = a.chosen.filter((p) => p.on >= s.on);
  if (seeming.length > 0 && left.length > 0) {
    out.push(rests(s, joined([...a.counts].filter((p) => !seeming.includes(p)), left), holds));
  }
  // A refund told after the statement is never surely in it.
  if (a.held.some((x) => x.on > s.on)) out.push(rests(s, a.counts, joined(r.holds, a.held.filter((x) => x.on <= s.on)), { backIn: r.backIn }));
  return out;
}

/** The statement by itself: a charge or a credit that no email named (rule 3). */
function byItself(before: readonly Reading[], s: Stated, money: Money, nearIsPossible = false): Reading[] {
  const always = money.payments.filter((p) => stoodOn(p, s.on) && before.length > 0 && before.every((r) => r.counts.has(p)));
  const { posted, near: close } = around(s.on, new Set(always), money.payments);
  const surely = [...always, ...posted];
  const holds = money.refunds.filter((x) => x.on <= s.on);
  return choices(close).flatMap((in_) => {
    // A payment dated after it, and exactly its amount, pays it: that it is in it is only possible.
    const real = in_.length === 0 || !(nearIsPossible || in_.some((p) => p.on > s.on && p.cents === s.cents));
    return withReturnsIn(rests(s, [...surely, ...in_], holds, { alone: true, real }), surely);
  });
}

/** A payment the biller had not posted yet: only some of the older payments are in the statement, or none (rule 3). */
function notPosted(r: Reading, s: Stated, payments: readonly Paid[]): Reading[] {
  const { posted, near: close } = around(s.on, r.counts, payments);
  const carried = posted.filter((p) => p.carried === true);
  const old = posted.filter((p) => p.carried !== true);
  const due = dueBy(r, s.on) - sum(carried) - s.cents;
  for (const some of choices(old)) {
    if (some.length === old.length) continue;
    const chosen = choices(close).find((c) => sum(some) + sum(c) === due);
    if (chosen !== undefined) return [rests(s, joined(r.counts, carried, some, chosen), r.holds)];
  }
  return [];
}

/** A payment the user recorded late: one or more dated more than five days after the figure complete the sum (rule 3). */
function recordedLate(r: Reading, s: { readonly cents: Cents; readonly on: number }, payments: readonly Paid[]): Reading[] {
  const { posted, near: close, later } = around(s.on, r.counts, payments);
  const due = dueBy(r, s.on) - sum(posted) - s.cents;
  for (const late of choices(later)) {
    // One that the reading counts already may be the late one: the figure before was read so.
    if (late.length === 0 && ![...r.counts].some((p) => p.on > s.on + NEAR_DAYS)) continue;
    const chosen = choices(close).find((c) => sum(late) + sum(c) === due);
    if (chosen !== undefined) return [rests(s, joined(r.counts, posted, chosen, late), r.holds)];
  }
  return [];
}

/**
 * The first statement read (rule 1). It says what the bill is, or what is left of BillTap's amount, or, where neither can
 * be told, a payment dated before it may be in it or not.
 */
export function first(s: Stated, billed: Cents | undefined, money: Money): Reading[] {
  const { payments, refunds } = money;
  const { posted, near: close } = around(s.on, new Set(), payments);
  const old = posted.filter((p) => p.carried !== true);
  const carried = posted.filter((p) => p.carried === true);
  const by = payments.filter((p) => p.on <= s.on && stoodOn(p, s.on));
  const holds = refunds.filter((x) => x.on <= s.on && x.moved !== true);
  const out: Reading[] = [];
  // Money that paid another month may be in it, only together with the payments dated by it, and then all of them (rule 14).
  const moved = refunds.filter((x) => x.moved === true && x.on <= s.on + NEAR_DAYS);
  if (moved.length > 0 && by.length > 0) out.push(rests(s, by, [...holds, ...moved]));
  // Payments and refunds before it that come to nothing may all be in it.
  if (holds.length > 0 && by.length > 0 && (billed === undefined || billed === s.cents) && sum(by) === sum(holds)) out.push(rests(s, by, holds));
  if (billed === s.cents) {
    for (const in_ of choices(old)) {
      const partly = in_.length > 0 && in_.length < old.length;
      out.push(rests(s, [...carried, ...in_], [], partly ? { leavesOutOld: true } : {}));
    }
    return out;
  }
  const bill = billed === undefined ? undefined : billOf(billed);
  const paid = bill === undefined ? undefined : byPayments(bill, s, payments);
  const back = bill === undefined ? undefined : byRefunds(bill, s, money, false);
  if (paid !== undefined || back !== undefined) {
    const counted = [paid, back].filter((a) => a !== undefined);
    for (const a of counted) {
      const left = around(s.on, a.counts, payments).near.filter((p) => p.on <= s.on);
      for (const in_ of choices(left)) out.push(rests(s, joined(a.counts, in_), a.held));
    }
    // A payment dated after the statement may have been made for it all the same: both meanings are real.
    if (paid === undefined || !paid.chosen.some((p) => p.on > s.on)) return out;
  } else if (bill !== undefined) {
    out.push(...recordedLate(bill, s, payments));
  }
  // The only payment by then, within five days before it and exactly its amount, is taken for the payment of it, unless an
  // email told of a refund by then.
  const itsPayment = holds.length === 0 && by.length === 1 && (by[0] as Paid).on < s.on && near((by[0] as Paid).on, s.on) && (by[0] as Paid).cents === s.cents;
  for (const in_ of choices([...old, ...close])) {
    const real = in_.every((p) => p.on < s.on) && !(itsPayment && in_.length > 0);
    const leavesOut = old.some((p) => !in_.includes(p));
    out.push(rests(s, [...carried, ...in_], holds.length > 0 && in_.length > 0 ? holds : [], { real, alone: true, ...(leavesOut ? { leavesOutOld: true } : {}) }));
  }
  return out;
}

/**
 * Whether the same amount given again makes a reading real that was only possible: the payments in it were made before the
 * statement it rests on, which a biller that has them may well repeat, or one of them has come back (rule 2).
 */
function restated(r: Reading, on: number): boolean {
  return [...r.counts].every((p) => p.on < r.on) || [...r.counts].some((p) => p.endedOn !== null && p.endedOn > r.on && p.endedOn <= on);
}

/** Whether two readings of one statement differ only in payments made by its day. */
function differBefore(a: Reading, b: Reading): boolean {
  return a.on === b.on && a.amount === b.amount && [...a.counts, ...b.counts].every((p) => (a.counts.has(p) && b.counts.has(p)) || p.on <= a.on);
}

/** A later statement, read against the readings before it (rules 2 and 3). */
export function next(all: readonly Reading[], s: Stated, money: Money): Reading[] {
  const before = all.filter((r) => r.reminder !== true);
  const real = before.filter((r) => r.real);
  const possible = before.filter((r) => !r.real);
  const out: Reading[] = [];
  const beside: Reading[] = [];
  const accounting: Reading[] = [];
  for (const r of real) {
    const paid = byPayments(r, s, money.payments);
    const back = byRefunds(r, s, money, false);
    for (const a of [paid, back]) if (a !== undefined) out.push(...accountedFor(r, s, a, money.payments));
    const away = byRefunds(r, s, money, true);
    if (away !== undefined) beside.push(...accountedFor(r, s, away, money.payments));
    if (paid !== undefined || back !== undefined) accounting.push(r);
  }
  const fromPossible = possible.flatMap((r) => {
    const a = byPayments(r, s, money.payments);
    return a === undefined ? [] : [{ r, readings: accountedFor(r, s, a, money.payments) }];
  });
  accounting.push(...fromPossible.map((x) => x.r));
  // The same amount again says nothing of the payments made before the statement before: a question about them stays as it was.
  const stay = real.filter((r) => r.amount === s.cents && !accounting.includes(r) && accounting.some((a) => differBefore(r, a)));
  if (out.length > 0) {
    for (const { r, readings } of fromPossible) out.push(...readings.map((x) => ({ ...x, real: r.amount === s.cents && restated(r, s.on) })));
    return [...out, ...beside, ...stay];
  }
  out.push(...fromPossible.flatMap((x) => x.readings), ...byItself(before, s, money, fromPossible.length > 0));
  const allPosted = fromPossible.some(({ r }) => [...r.counts].every((p) => p.on <= r.on));
  for (const r of real) {
    if (!allPosted) out.push(...notPosted(r, s, money.payments));
    out.push(...recordedLate(r, s, money.payments));
  }
  return [...out, ...beside, ...stay];
}

/**
 * An email that gives an amount again and prints only a due date (rule 2). It settles nothing. Where BillTap has been told
 * what accounts for it, or a payment that was only possibly counted accounts for it, that is real beside the rest; and
 * where no real reading leaves that amount, it may as well be a new charge. Else that a payment made since is in it, and as
 * much was charged again, is only possible, until the amount is given once more.
 */
export function reminded(before: readonly Reading[], s: Stated, money: Money): Reading[] {
  const out = [...before];
  const real = before.filter((r) => r.real);
  let known = real.some((r) => dueBy(r, s.on) === s.cents || byPayments(r, s, money.payments) !== undefined);
  for (const r of real) {
    for (const a of [byRefunds(r, s, money, false), byRefunds(r, s, money, true)]) {
      if (a === undefined) continue;
      known = true;
      out.push(rests(s, a.counts, joined(r.holds, a.held)));
    }
  }
  for (const r of before) {
    const a = r.real || !restated(r, s.on) ? undefined : byPayments(r, s, money.payments);
    if (a !== undefined) out.push(rests(s, a.counts, r.holds, { backIn: r.backIn }));
  }
  const alone = byItself(before, s, money);
  return [...out, ...(known ? alone.map((r) => ({ ...r, real: false, reminder: true as const })) : alone)];
}

/** A $0.00 of a day: it counts what was dated by it, and may stand for a credit (rule 4). */
export function zero(before: readonly Reading[], on: number, money: Money): Reading[] {
  const s = { cents: 0, on };
  const kept = before.some((r) => r.leavesOutOld !== true) ? before.filter((r) => r.leavesOutOld !== true) : before;
  const through = kept.flatMap((r): Reading[] => {
    const open = money.payments.filter((p) => !r.counts.has(p) && stoodOn(p, on));
    const by = open.filter((p) => p.on <= on);
    let left = dueBy(r, on) - sum(by);
    const counts = joined(r.counts, by);
    if (left > 0) {
      // A payment dated up to five days after it is in it where the reading needs it to reach $0.00.
      const after = open.filter((p) => p.on > on && near(p.on, on) && p.carried !== true && !followsReturn(p, on, money.payments));
      const exact = choices(after).find((c) => sum(c) === left);
      for (const p of exact ?? after) {
        if (left <= 0) break;
        counts.add(p);
        left -= p.cents;
      }
    }
    const o = { base: left, real: r.real };
    const out = [rests(s, counts, r.holds, o)];
    const refunds = money.refunds.filter((x) => !r.holds.has(x) && x.on <= on && x.on > r.on && (x.moved !== true || x.older === true));
    const back = Math.min(refunded(refunds, counts), Math.max(0, -left));
    if (back > 0) out.push(rests(s, counts, joined(r.holds, refunds), { ...o, base: left + back }));
    return out;
  });
  const reached = through.filter((r) => r.base <= 0);
  if (reached.length > 0) return reached;
  // Every reading leaves something: a payment or a credit BillTap never saw closed the gap, and the $0.00 stands by itself.
  const by = money.payments.filter((p) => p.on <= on && stoodOn(p, on));
  const after = money.payments.filter((p) => p.on > on && near(p.on, on) && p.carried !== true);
  const holds = money.refunds.filter((x) => x.on <= on);
  return choices(after).map((in_) => rests(s, [...by, ...in_], holds, { real: in_.length === 0, alone: true }));
}

/** Where nothing says what the bill was, it was at least the largest payment by a $0.00 and at most their sum (rule 7). */
export function unknownBill(on: number, payments: readonly Paid[]): Reading[] {
  const by = payments.filter((p) => stoodOn(p, on) && p.on <= on + NEAR_DAYS && !followsReturn(p, on, payments));
  const among = by.length > 0 ? by : payments;
  const largest = among.reduce((m, p) => Math.max(m, p.cents), 0);
  return [...new Set([largest, Math.max(largest, sum(by))])].map(billOf);
}

/**
 * An amount above $0.00 that the user entered (C12, "What an answer is"). It counts the payments made before that day and
 * those of the day that BillTap counted then. One of that day told of later, or of the five days after, may be in it.
 */
export function fromAnswer(before: readonly Reading[], a: Answer, money: Money): Reading[] {
  const counted = money.payments.filter((p) => stoodOn(p, a.on) && (p.on < a.on || (p.on === a.on && (p.carried === true || a.counted(p)))));
  const inIt = new Set(counted);
  const maybe = money.payments.filter((p) =>
    !inIt.has(p) && p.carried !== true && p.on >= a.on && near(p.on, a.on) && p.cents !== a.cents && !followsReturn(p, a.on, money.payments));
  const held = money.refunds.filter((x) => x.on < a.on);
  const close = money.refunds.filter((x) => x.on >= a.on && x.on <= a.on + NEAR_DAYS);
  const out = choices(maybe).flatMap((in_) => (close.length > 0 ? [[], close] : [[]]).flatMap((more) =>
    withReturnsIn(rests(a, [...counted, ...in_], [...held, ...more]), counted)));
  for (const r of before) if (r.real) out.push(...recordedLate(r, a, money.payments));
  return out;
}

/** The payments as they are if one that BillTap counted at the answer came back that day, after the user looked. */
export function afterTheLook(a: Answer, payments: readonly Paid[]): readonly Paid[] | undefined {
  const late = payments.filter((p) => p.endedOn === a.on && a.counted(p));
  return late.length === 0 ? undefined : payments.map((p) => (late.includes(p) ? { ...p, endedOn: a.on + 0.5 } : p));
}

/**
 * What a past-due notice leaves (C12, "What stays"). It counts every payment dated by it. Which of those dated in the five
 * days after are in it is worked from what was owed before it; where nothing accounts for it, one that is not exactly its
 * amount may be in it already.
 */
export function noticed(n: { readonly cents: Cents; readonly on: number }, before: readonly Reading[], money: Money): Reading[] {
  const by = money.payments.filter((p) => p.on <= n.on && stoodOn(p, n.on));
  const after = around(n.on, new Set(by), money.payments).near;
  const holds = money.refunds.filter((x) => x.on <= n.on);
  const s: Stated = { ...n, kind: 'statement' };
  const as = (in_: readonly Paid[]): Reading => rests(n, [...by, ...in_], holds);
  const counted = (r: Reading): Paid[] => [...r.counts].filter((p) => p.on > n.on && stoodOn(p, n.on));
  if (after.length === 0 && before.every((r) => counted(r).length === 0)) return [as([])];
  const accounts = before.flatMap((r) => {
    // One that the figure before counts, recorded late, is in the notice as well.
    if (dueBy(r, n.on) === n.cents) return [as(counted(r))];
    const a = byPayments(r, s, money.payments);
    return a === undefined ? [] : [as([...counted(r), ...a.chosen.filter((p) => p.on > n.on)])];
  });
  if (accounts.length > 0) return accounts;
  const owed = Math.max(0, ...before.map((r) => dueBy(r, n.on) - sum(by.filter((p) => !r.counts.has(p)))));
  if (owed === 0) return [as([])];
  return choices(after)
    .filter((in_) => in_.length === 0 || (!(in_.length === 1 && sum(in_) === n.cents) && (owed - sum(in_) <= n.cents || sum(in_) > n.cents)))
    .map(as);
}

/**
 * How much of what was paid beyond the bill may be gone to another month by a day (rule 13), and what of it an email told
 * was refunded by then: in the reading's own bill, and no more than its figure leaves room for.
 */
export function mayBeGone(r: Reading, w: Word, money: Money): { gone: Cents; refunded: Cents } {
  const until = w.exact ? w.on : w.on + NEAR_DAYS;
  const paid = money.payments.filter((p) => p.on <= until && stoodOn(p, w.on));
  const back = refunded(money.refunds.filter((x) => x.moved !== true && !r.holds.has(x) && x.on <= w.on), []);
  const beyond = sum(paid) - back - charged(r);
  // By the figure the reading rests on, no more had gone than the credit it leaves and what it may have missed.
  const room = w.on > r.on ? Infinity : -r.base + sum(paid.filter((p) => !r.counts.has(p) && stoodOn(p, r.on)));
  return { gone: Math.max(0, Math.min(beyond, room)), refunded: back };
}

/** How much of the money that another month's own figure shows gone may have left a reading (rule 14). */
export function mayHaveMoved(r: Reading, shown: readonly Refund[], payments: readonly Paid[]): Cents {
  // What came back left no money of its own behind: only the payments that stand explain some of it.
  const held = refunded([...r.holds].filter((x) => x.moved === true), [...r.counts].filter((p) => p.endedOn === null));
  const standing = sum(payments.filter((p) => p.endedOn === null && p.carried !== true));
  // A newer figure of this month's says what is owed whatever left it before.
  const since = sum(shown.filter((x) => x.on > r.on));
  return Math.max(0, Math.min(since, standing - held));
}

/**
 * What refunds told after another month took `gone` of what was paid beyond the bill add to it (rule 12): each by what had
 * been paid beyond the bill by its own day, whether or not it has come back since, and neither was gone nor sent back before.
 */
function refundedLater(r: Reading, w: Word, gone: Cents, money: Money): Cents {
  const open = money.refunds.filter((x) => x.moved !== true && !r.holds.has(x));
  const used = gone + sum(open.filter((x) => x.on <= w.on));
  return open.filter((x) => x.on > w.on && x.on > r.on).sort((a, b) => a.on - b.on).reduce((added, x) => {
    const paid = sum(money.payments.filter((p) => (p.on <= x.on || near(p.on, x.on)) && stoodOn(p, Math.min(w.on, p.on))));
    return added + Math.max(0, Math.min(x.cents, paid - charged(r) - used - added));
  }, 0);
}

/** What else may raise a month's higher figure, beside its readings. */
export interface Doubts {
  /** Whether a payment came back and was not made good: then a refund that no figure holds counts (rule 12). */
  readonly unrefunded: boolean;
  readonly shown: readonly Refund[];
  readonly words: readonly Word[];
}

export interface Leaves {
  readonly low: Cents;
  readonly high: Cents;
}

/** The lowest and the highest that the readings leave. */
export function leaves(readings: readonly Reading[], money: Money, d: Doubts): Leaves {
  let low = Infinity;
  let high = 0;
  for (const r of readings) {
    const left = leftBy(r, money.payments);
    const back = d.unrefunded ? sum(money.refunds.filter((x) => x.moved !== true && !r.holds.has(x) && x.on > r.on)) : 0;
    let away = Math.max(back, mayHaveMoved(r, d.shown, money.payments));
    for (const w of d.words) {
      const g = mayBeGone(r, w, money);
      if (g.gone > 0) away = Math.max(away, g.gone + (d.unrefunded ? Math.min(back, g.refunded + refundedLater(r, w, g.gone, money)) : 0));
    }
    low = Math.min(low, Math.max(0, left));
    high = Math.max(high, left + away);
  }
  return { low: low === Infinity ? 0 : low, high };
}
