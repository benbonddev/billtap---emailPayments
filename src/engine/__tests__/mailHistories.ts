// Drawn histories of a bill whose emails all go through the engine's own matching (A32 to A36): receipts, autopay notices,
// failures, cancellations and returns, with numbers and without, beside the user's own marks and deferrals. Each is held
// against the biller's own account (`billerAccount.ts`: the oldest month is paid first), which knows nothing of BillTap.
// The draws come from a seed, so each history is the same in every run; no figure expected here comes from the engine.

import { addDays, dayNumber } from '../../core/civilDate';
import { combinedOf } from '../combine';
import type { EngineState } from '../types';
import { AUTUMN, lettersOf, opening, parseSteps, play } from './balanceRows';
import type { Step } from './balanceRows';
import { NEW_ACCOUNT, ORDER, charge, comeBack, owed, pay } from './billerAccount';
import type { Account, Month } from './billerAccount';

/** One email or one act of the user, with what it tells BillTap and what it does to the biller's account. */
export interface Told {
  readonly day: string;
  readonly tells: string;
  readonly moves?: (a: Account) => Account;
  /**
   * What the user taps where BillTap asks about a receipt: "Record" on the month they paid, or "Same payment" where the card
   * names their mark of it (`offered`). Where it doesn't and the mark stands, they have it already and leave the card.
   */
  readonly answer?: (told: EngineState, offered: ReadonlySet<string>) => string;
  /** The payment whose first receipt this is. */
  readonly receiptOf?: string;
  /** The payment whose second email this is, with a number of its own. */
  readonly postedOf?: string;
}

/** What the history itself says of one transfer, for the named limits. */
export interface Transfer {
  readonly name: string;
  readonly cents: number;
  readonly day: string;
  /** The month the user meant it for. */
  readonly month: Month;
  readonly autopay: boolean;
  /** The day the notice of an autopay came. */
  readonly noticed?: string;
  /** The day that an autopay was first announced for, where the biller moved it. */
  readonly movedFrom?: string;
  /** What told BillTap of it: the day it gives, and the day it came. */
  readonly receipt?: { readonly day: string; readonly toldOn: string; readonly number?: string };
  /** The second email of it, with a number of its own. */
  readonly posted?: { readonly day: string; readonly toldOn: string };
  readonly mark?: { readonly day: string; readonly month: Month; readonly toldOn: string };
  /** `named`: with the number or the ID that BillTap was given before; `own`: with a number of the bounce's own. */
  readonly ended?: { readonly day: string; readonly toldOn: string; readonly how: 'returned' | 'failed' | 'cancelled'; readonly named: boolean; readonly own: boolean; readonly amount: boolean };
}

export interface History {
  readonly seed: number;
  readonly kind: 'F' | 'V';
  /** Due every week, not every month. */
  readonly weekly: boolean;
  readonly events: readonly Told[];
  readonly transfers: readonly Transfer[];
  readonly deferred: readonly Month[];
}

const DUE = AUTUMN as Readonly<Record<Month, string>>;
const MONTHS: readonly Month[] = ORDER;
const WEEKS: Readonly<Record<Month, string>> = { M: '2026-09-15', K: '2026-09-22', N: '2026-09-29', Z: '2026-10-06' };
const dueOf = (m: Month, weekly: boolean): string => (weekly ? WEEKS : DUE)[m];
/** The day a bill is dated: the first of its month, or six days before a week's due date. */
const billOf = (m: Month, weekly: boolean): string => (weekly ? addDays(WEEKS[m], -6) : `${DUE[m].slice(0, 8)}01`);

/** Numbers from a seed (mulberry32): a history is the same in every run. */
export function drawn(seed: number): () => number {
  let s = seed;
  return () => {
    s = (s + 0x6d2b79f5) | 0;
    let t = Math.imul(s ^ (s >>> 15), 1 | s);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/** Whether BillTap shows a mark as come back: by an email about it, or with the email payment it was paired with. */
const markEnded = (told: EngineState, name: string): boolean => told.overlays.some((o) => o.paymentId === name && o.status === 'failed') ||
  told.attempts.some((a) => a.linkedPaymentId === name && (a.lifecycle === 'failed' || a.lifecycle === 'cancelled'));

interface Plan { readonly day: string; readonly rank: number; readonly tells: () => string; readonly moves?: (a: Account) => Account; readonly answer?: Told['answer']; readonly receiptOf?: string; readonly postedOf?: string }

/**
 * One history: four months, in each of which the user pays by hand or by autopay, marks it or not, pays again or not. Or four
 * weeks, paid by hand, where a payment comes back more often and the next one follows within days. In one account of six the
 * biller tells each payment twice, the second time with a new number one to four days later; nothing comes back there.
 */
export function history(seed: number, weekly = false): History {
  const rnd = drawn(seed);
  const chance = (p: number): boolean => rnd() < p;
  const between = (a: number, b: number): number => a + Math.floor(rnd() * (b - a + 1));
  const kind = chance(0.5) ? 'F' as const : 'V' as const;
  const plans: Plan[] = [], transfers: Transfer[] = [], deferred: Month[] = [];
  const twice = seed % 6 === 5, posts = drawn(seed + 1e6);
  const numbers = chance(0.6) || twice, marker = chance(0.7), autopay = !weekly && chance(0.4) && !twice;
  let count = 0;
  const offBill = (day: string): string => (MONTHS.some((m) => billOf(m, weekly) === day) ? addDays(day, 1) : day);
  const transfer = (month: Month, day: string, cents: number, auto: boolean, tries: number, likely = weekly ? 0.4 : auto ? 0.15 : 0.3): void => {
    const returns = twice ? 0 : likely;
    const n = ++count, name = `t${n}`, q = numbers && chance(0.9) ? `Q${n}` : undefined, s = `S${n}`;
    const fate = rnd();
    const fails = auto && fate < 0.3, cancelled = auto && !fails && fate < 0.4, back = !fails && !cancelled && fate > 1 - returns;
    const receipt = !fails && !cancelled && chance(0.75) ? { day, toldOn: addDays(day, between(0, 2)), ...(q === undefined ? {} : { number: q }) } : undefined;
    // A few mark the month before or after the one they meant.
    const beside = MONTHS[MONTHS.indexOf(month) + (chance(0.5) ? 1 : -1)];
    const on = beside !== undefined && billOf(beside, weekly) <= day && chance(0.1) ? beside : month;
    // An autopay that came to nothing is marked before the user hears of it, or without hearing of it.
    const unaware = auto && (fails || cancelled), heard = fails ? addDays(day, between(0, 2)) : undefined;
    const noticed = auto ? addDays(day, -between(6, 10)) : undefined;
    // The biller moves a few autopays: most by some days, some to after the month.
    const movedFrom = noticed !== undefined && chance(0.25) ? addDays(day, -between(1, 3)) : undefined;
    // Some mark an autopay on the day of its notice, or a payment when they order it, days before the biller has it.
    const early = noticed !== undefined ? (chance(0.25) ? noticed : undefined) : chance(0.1) ? addDays(day, -between(6, 10)) : undefined;
    const marked = !marker || !chance(0.75) ? undefined : early !== undefined ? { day: early, month: on, toldOn: early }
      : { day: addDays(day, unaware ? -between(0, 1) : between(-1, 1)), month: on, toldOn: addDays(day, between(0, 4)) };
    const end = fails ? day : cancelled ? addDays(day, -between(1, 4)) : back ? offBill(addDays(day, weekly ? between(1, 5) : between(2, 8))) : undefined;
    // The user marks a payment that has not been told as ended by then, or an autopay without knowing that it failed.
    const marks = marked !== undefined && (end === undefined || marked.toldOn < end || unaware);
    const own = back && chance(0.15);
    const named = !own && end !== undefined && (auto && !back ? chance(0.8) : receipt?.number !== undefined && chance(0.7)), amount = !named || chance(0.7);
    if (noticed !== undefined) plans.push({ day: noticed, rank: 2, tells: () => `Sch(${movedFrom ?? day},${cents},#${s},sent ${noticed})` });
    if (noticed !== undefined && movedFrom !== undefined) {
      const again = addDays(noticed, between(1, 2));
      plans.push({ day: again, rank: 2, tells: () => `Sch(${day},${cents},#${s},sent ${again})` });
    }
    if (!fails && !cancelled) plans.push({ day, rank: 1, tells: () => '', moves: (a) => pay(a, name, cents) });
    const has = marks && receipt !== undefined && marked.toldOn < receipt.toldOn;
    const id = receipt?.number === undefined ? '' : `,#${receipt.number}`;
    const answer = (told: EngineState, offered: ReadonlySet<string>): string => told.attempts.some((a) => a.scheduleId === s && a.lifecycle === 'scheduled') ? `Conf(${month},#${s}${id})`
      : has && offered.has(name) ? `Same(${on},${name},${receipt?.number === undefined ? '' : `#${receipt.number}`},${receipt?.day})`
      : has && !markEnded(told, name) ? ''
      : `${receipt?.number ?? name}=${receipt?.number === undefined ? 'Pu' : 'P'}(${month},${day},${cents})`;
    if (receipt !== undefined) plans.push({ answer, receiptOf: name, day: receipt.toldOn, rank: 3, tells: () => `Rc(${receipt.day},${cents}${receipt.number === undefined ? '' : `,#${receipt.number}`})` });
    let again: Transfer['posted'];
    if (twice && receipt?.number !== undefined) {
      // "Posted": the user says that it is the same payment, so BillTap records none, and joins a mark with the payment it has.
      const posted = addDays(day, 1 + Math.floor(posts() * 4)), toldOn = posted > receipt.toldOn ? posted : receipt.toldOn;
      again = { day: posted, toldOn };
      const same = (_told: EngineState, offered: ReadonlySet<string>): string => (offered.has(name) ? `Same(${on},${name},#R${n},${posted})` : '');
      plans.push({ answer: same, postedOf: name, day: toldOn, rank: 3.5, tells: () => `Rc(${posted},${cents},#R${n})` });
    }
    if (marks) plans.push({ day: marked.toldOn, rank: 4, tells: () => `${name}=U(${marked.month},${marked.day},${cents})` });
    if (end !== undefined) {
      const id = named ? `,#${auto && !back ? s : receipt?.number}` : own ? `,#R${n}` : '';
      const fn = fails ? 'Fl' : cancelled ? 'Cx' : 'Rt';
      plans.push({ day: heard ?? end, rank: 5, tells: () => `${fn}(${end}${amount ? `,${cents}` : ''}${id}${heard === undefined ? '' : `,sent ${heard}`})`, ...(back ? { moves: (a: Account) => comeBack(a, name) } : {}) });
    }
    transfers.push({
      name, cents, day, month, autopay: auto, ...(noticed === undefined ? {} : { noticed }), ...(movedFrom === undefined ? {} : { movedFrom }), ...(receipt === undefined ? {} : { receipt }), ...(again === undefined ? {} : { posted: again }), ...(marks ? { mark: marked } : {}),
      ...(end === undefined ? {} : { ended: { day: end, toldOn: heard ?? end, how: fails ? 'failed' : cancelled ? 'cancelled' : 'returned', named, own, amount } }),
    });
    if (end !== undefined && tries < 3 && chance(0.7)) transfer(month, offBill(addDays(end, weekly ? between(0, 3) : between(1, 7))), cents, false, tries + 1);
  };
  for (const m of MONTHS) {
    const bill = billOf(m, weekly);
    plans.push({ day: bill, rank: 0, tells: () => '', moves: (a) => charge(a, m, 10000) });
    if (m === 'Z') break;
    if (!weekly && chance(0.15)) {
      const to = addDays(DUE[m], between(8, 20));
      deferred.push(m);
      plans.push({ day: addDays(DUE[m], -between(1, 5)), rank: 6, tells: () => `Df(${m},${to})` });
    }
    if (chance(0.12)) continue;   // not paid: the next bill says so
    const auto = autopay && chance(0.8);
    const parts = !auto && chance(0.15) ? (chance(0.5) ? [4000, 6000] : [5000, 5000]) : [10000];
    const day = (): string => offBill(addDays(bill, weekly ? between(0, 7) : auto ? between(11, 14) : chance(0.2) ? between(24, 36) : between(2, 22)));
    for (const cents of parts) transfer(m, day(), cents, auto, 1);
    // A few pay twice within five days, and both may come back, as from an empty account.
    if (!auto && chance(0.1)) {
      const first = day();
      transfer(m, first, 10000, false, 3, 0.6);
      transfer(m, offBill(addDays(first, between(0, 5))), 10000, false, 3, 0.6);
    }
  }
  const months = new Set(plans.filter((p) => p.rank === 0).map((p) => p.day));
  // Each day in turn: the bill first, as the account stands then, and then what the day brings.
  const events = plans.sort((a, b) => (a.day < b.day ? -1 : a.day > b.day ? 1 : a.rank - b.rank))
    .filter((p) => p.day <= '2026-12-10').map((p): Told => ({
      day: p.day, tells: months.has(p.day) && p.rank === 0 ? 'bill' : p.tells(), ...(p.moves === undefined ? {} : { moves: p.moves }), ...(p.answer === undefined ? {} : { answer: p.answer }), ...(p.receiptOf === undefined ? {} : { receiptOf: p.receiptOf }), ...(p.postedOf === undefined ? {} : { postedOf: p.postedOf }),
    }));
  return { seed, kind, weekly, events, transfers, deferred };
}

/** Where a history has come to: the biller's account, and what BillTap has. */
export interface Reached {
  readonly history: History;
  readonly steps: readonly string[];
  readonly day: string;
  readonly account: Account;
  readonly told: EngineState;
  /** The rules that decided the step, and the cards it raised. */
  readonly rules: readonly string[];
  /** What BillTap has each billed month owing, the higher of two figures. */
  readonly says: Readonly<Partial<Record<Month, number>>>;
  /** How many months the biller had open on a day, or the user had deferred: each of them a notice may be about. */
  readonly openOn: (day: string) => number;
  /** The payments whose receipt's card the user left, since it did not name their mark: BillTap has the mark alone. */
  readonly left: ReadonlySet<string>;
  /** The payments whose receipt BillTap kept as evidence of one that had come back, and recorded nothing of. */
  readonly kept: ReadonlySet<string>;
  /** The payments whose second email BillTap recorded by itself as a payment. */
  readonly booked: ReadonlySet<string>;
}

/** Plays a history through `decide`, one email or act at a time. */
export function playHistory(h: History, visit: (at: Reached) => void, check = false): void {
  const four = Object.fromEntries(MONTHS.map((m) => [m, dueOf(m, h.weekly)]));
  let told = opening({ months: four, kind: h.kind, weekly: h.weekly }), account: Account = NEW_ACCOUNT;
  let rules: string[] = [];
  const steps: string[] = [], open = new Map<string, number>(), left = new Set<string>(), kept = new Set<string>(), booked = new Set<string>();
  for (const e of h.events) {
    if (!open.has(e.day)) open.set(e.day, ORDER.filter((m) => (account.open[m] ?? 0) > 0 || (h.deferred.includes(m) && account.open[m] !== undefined)).length);
    account = e.moves === undefined ? account : e.moves(account);
    const bill = MONTHS.find((m) => billOf(m, h.weekly) === e.day);
    const tells = e.tells !== 'bill' || bill === undefined ? e.tells
      : `S(${bill},${e.day},${account.open[bill]},pd ${owed(account, ORDER.slice(0, ORDER.indexOf(bill)))})`;
    if (tells !== '') {
      rules = [];
      const offered = new Set<string>();
      steps.push(tells);
      for (const x of parseSteps(tells)) {
        const played = play(told, x, four, check);
        told = played.state;
        for (const c of played.proposals.flatMap((p) => p.cards)) {
          if (c.actions.some((x) => x === 'same_payment' || x === 'update_entry')) for (const p of c.payments ?? []) offered.add(p);
        }
        rules.push(...played.proposals.flatMap((p) => [p.ruleId, ...p.cards.map((c) => c.kind)]));
      }
      if (e.receiptOf !== undefined && rules.includes('R9.kept_as_evidence')) kept.add(e.receiptOf);
      if (e.postedOf !== undefined && rules.includes('R9.auto')) booked.add(e.postedOf);
      if (e.answer !== undefined && rules.includes('R9.ask')) {
        const answer = e.answer(told, offered);
        if (answer === '' && e.receiptOf !== undefined) left.add(e.receiptOf);
        told = parseSteps(answer).reduce((s, x) => play(s, x, four, check).state, told);
        steps.push(answer);
      }
    }
    const says = Object.fromEntries(ORDER.filter((m) => account.open[m] !== undefined)
      .map((m) => [m, combinedOf(lettersOf(told, four).get(m) ?? '', told)?.remainingCents ?? 0]));
    visit({ history: h, steps: steps.slice(), day: e.day, account, told, rules, says, openOn: (day) => open.get(day) ?? 0, left, kept, booked });
  }
}

const daysApart = (a: string, b: string): number => Math.abs(dayNumber(a) - dayNumber(b));
/** What BillTap is short of: what the biller is owed over the months it has billed, less the higher figures together. */
export const shortOf = (at: Reached): number => owed(at.account) - Object.values(at.says).reduce((t, x) => t + (x ?? 0), 0);

/** The known defects and stated limits by which such a history may read too low, as the history itself shows them. */
export type Limit = 'a bounce of a payment that BillTap has no record of (X69)' | 'a bounce whose number no record carries, of a numbered receipt (X69, X71)'
  | 'a bounce that fits several payments (X71)' | 'an autopay that the biller canceled, marked as paid (A33)'
  | 'an autopay marked as paid whose failure has not been told yet'
  | 'a payment marked before the biller has it'
  | 'a bounce after the watch of a payment marked when it was ordered (X69)'
  | 'an autopay moved after a notice that fitted several open months, marked as paid (X42)'
  | 'an autopay that failed, marked on another month than its own (A33)'
  | 'the failure of an autopay announced after its month was marked as paid (X42)'
  | 'a receipt that fits the mark of a payment that came back (X71)'
  | 'a bounce that gives only a number that is on no record (X69)'
  | 'the second email of a payment whose first is an open question, recorded as another payment (X71)'
  | 'a receipt taken for an equal payment that had come back, and then its own bounce (X42, X69)'
  | 'a receipt read after the bounce that ended its mark, with no number in common (X42)'
  | 'two payments, each marked on another month than its own (A35)'
  | 'a payment told again after its first email was taken for an equal one with no number (A43)'
  | 'a payment told twice and marked on another month than its own (A35)'
  | 'a mark that the receipt of another equal payment was taken for (X79)'
  | 'the failure of an autopay whose notice fitted several open months (X42, X69)'
  | 'a receipt taken for an autopay whose failure had not been told yet (X42)';

/** The payments BillTap had been told of by a day: by a receipt or a mark. */
const toldBy = (t: Transfer, day: string): boolean =>
  (t.receipt !== undefined && t.receipt.toldOn <= day) || (t.mark !== undefined && t.mark.toldOn <= day);

/**
 * The months that the payments told before a day leave open, each on the month it was marked or meant for. One made within five
 * days of a later month's bill may be in that bill's past due or not, so its month may read open.
 */
const openByRecord = (h: History, day: string): number => MONTHS.filter((m) => billOf(m, h.weekly) <= day && 10000 > h.transfers
  .filter((t) => toldBy(t, addDays(day, -1)) && (t.ended === undefined || t.ended.toldOn > day) && (t.mark?.month ?? t.month) === m &&
    !MONTHS.some((n) => billOf(n, h.weekly) > billOf(m, h.weekly) && billOf(n, h.weekly) <= day && daysApart(t.day, billOf(n, h.weekly)) <= 5)).reduce((x, t) => x + t.cents, 0)).length;

/** The first day that BillTap has a payment dated: a mark may be of the day it was ordered. */
const known = (t: Transfer): string => (t.mark !== undefined && t.mark.day < t.day ? t.mark.day : t.day);

/** An autopay whose first notice fitted several open months and is kept nowhere: the next one puts it on the month its mark left open. */
const misplaced = (h: History, t: Transfer, openOn: Reached['openOn']): boolean => t.movedFrom !== undefined && t.mark !== undefined &&
  t.ended?.how !== 'failed' && t.ended?.how !== 'cancelled' && (openOn(t.noticed ?? '') > 1 || openByRecord(h, t.noticed ?? '') > 1);

/**
 * Why the second email of one payment may pay another month: the first was taken for an equal payment that had no number, dated
 * more than five days before the second; the mark is on another month than the payment; or the user left the card about the first,
 * which the engine isn't given, and the second was recorded by itself.
 */
function toldAgain(at: Reached, t: Transfer): Limit | undefined {
  const posted = t.posted, h = at.history;
  if (posted === undefined || posted.toldOn > at.day) return undefined;
  if (at.left.has(t.name) && at.booked.has(t.name)) return 'the second email of a payment whose first is an open question, recorded as another payment (X71)';
  if (t.mark !== undefined && t.mark.month !== t.month) return 'a payment told twice and marked on another month than its own (A35)';
  const taken = h.transfers.some((o) => o !== t && o.cents === t.cents && o.receipt !== undefined && o.receipt.number === undefined &&
    daysApart(o.day, t.day) <= 5 && daysApart(o.day, posted.day) > 5);
  if (taken) return 'a payment told again after its first email was taken for an equal one with no number (A43)';
  // The mark keeps the number and the day of the other payment, whose receipt came first.
  return t.mark !== undefined && markTaken(h, t) ? 'a mark that the receipt of another equal payment was taken for (X79)' : undefined;
}

/**
 * Whether the payments on record had covered the month of a payment when its receipt came, before its mark: BillTap puts such a
 * receipt on the next month, and the user marks the right one.
 */
const monthCovered = (h: History, t: Transfer): boolean => t.receipt !== undefined && t.mark !== undefined && t.receipt.toldOn <= t.mark.toldOn &&
  10000 * (MONTHS.indexOf(t.month) + 1) <= h.transfers.filter((o) => o !== t && t.receipt !== undefined && toldBy(o, t.receipt.toldOn) && o.day <= t.day &&
    (o.ended === undefined || !o.ended.named || o.ended.toldOn > t.receipt.toldOn)).reduce((x, o) => x + o.cents, 0);

/** Whether a payment is one of two equal ones within days of each other, where an email of the other came first and was taken for the mark. */
const markTaken = (h: History, t: Transfer): boolean => h.transfers.some((u) => h.transfers.some((o) => {
  const m = u.mark;
  if (m === undefined || o === u || (t !== u && t !== o) || o.cents !== u.cents) return false;
  // The other payment's own mark was there and nearer, so its receipt went there.
  const own = o.mark !== undefined && o.receipt !== undefined && o.mark.toldOn < o.receipt.toldOn && daysApart(o.mark.day, o.day) < daysApart(m.day, o.day);
  return [...(own || o.receipt === undefined ? [] : [o.receipt]), ...(o.posted === undefined ? [] : [o.posted])]
    .some((e) => e.toldOn >= m.toldOn && daysApart(e.day, m.day) <= 5 && (u.receipt === undefined || e.toldOn <= u.receipt.toldOn));
}));

/** Why BillTap may not know which payment came back; none where the email and the record name it. */
function unknownBounce(h: History, t: Transfer, openOn: Reached['openOn'], left: Reached['left'], kept: Reached['kept'], at?: string): Limit | undefined {
  const end = t.ended;
  if (end?.how === 'failed') {
    if (t.mark === undefined) return undefined;
    if (t.mark.month !== t.month) return 'an autopay that failed, marked on another month than its own (A33)';
    const noticed = t.noticed ?? '';
    if (openOn(noticed) > 1 || openByRecord(h, noticed) > 1) return 'the failure of an autopay whose notice fitted several open months (X42, X69)';
    if (h.transfers.some((o) => o !== t && o.mark !== undefined && o.mark.month === t.month && o.mark.toldOn <= noticed && (o.ended === undefined || o.ended.toldOn > noticed))) {
      return 'the failure of an autopay announced after its month was marked as paid (X42)';
    }
  }
  if (end?.how === 'cancelled' && t.mark !== undefined) return 'an autopay that the biller canceled, marked as paid (A33)';
  if (end === undefined || end.how === 'cancelled') return undefined;
  if (end.how === 'returned' && !toldBy(t, end.day)) return 'a bounce of a payment that BillTap has no record of (X69)';
  const taken = h.transfers.some((o) => o !== t && o.cents === t.cents && o.ended?.how === 'failed' && t.receipt !== undefined &&
    o.ended.day <= t.receipt.toldOn && t.receipt.toldOn <= o.ended.toldOn && daysApart(o.day, t.day) <= 7);
  if (taken) return 'a receipt taken for an autopay whose failure had not been told yet (X42)';
  // A mark on another month than the payment was meant for stands beside its receipt as one more payment (A35).
  const receipt = t.receipt !== undefined && t.receipt.toldOn <= end.day && !left.has(t.name), mark = t.mark !== undefined && t.mark.toldOn <= end.day;
  const twice = receipt && mark && t.mark?.month !== t.month;
  // Within five days of an equal payment that had come back, and dated by that bounce, a receipt with no number against it is that
  // payment's by 03's own test: it stores nothing, and its bounce tells of the same end again.
  const evidence = receipt && kept.has(t.name) && !(t.mark !== undefined && t.receipt !== undefined && t.mark.toldOn < t.receipt.toldOn) && h.transfers.some((o) => o !== t && o.cents === t.cents && o.ended !== undefined &&
    t.receipt !== undefined && o.ended.toldOn <= t.receipt.toldOn && daysApart(known(o), t.receipt.day) <= 5 && t.receipt.day <= o.ended.day &&
    toldBy(o, o.ended.toldOn) && (o.receipt?.number === undefined || t.receipt.number === undefined));
  if (evidence) return 'a receipt taken for an equal payment that had come back, and then its own bounce (X42, X69)';
  // After a bounce that was not tied to its payment, the next payment stands on the month after its own.
  const misled = (): boolean => h.transfers.some((o) => o !== t && o.ended !== undefined && o.ended.day < end.day && unknownBounce(h, o, openOn, left, kept) !== undefined);
  if (end.own && receipt && t.receipt?.number !== undefined && (!mark || twice || misled())) {
    return 'a bounce whose number no record carries, of a numbered receipt (X69, X71)';
  }
  const sameDays = (a: string | undefined, b: string): boolean => a !== undefined && daysApart(a, b) <= 5;
  const near = h.transfers.filter((o) => o !== t && o.cents === t.cents && o.day !== t.day && toldBy(o, at ?? end.day));
  if (twice && near.some((o) => o.receipt !== undefined && o.receipt.toldOn > end.day && sameDays(t.mark?.day, o.day))) return 'a receipt that fits the mark of a payment that came back (X71)';
  // The bounce of an unknown payment, with no number, was taken for this one, so this one's own says nothing new.
  const spent = h.transfers.some((o) => o !== t && o.cents === t.cents && o.ended?.how === 'returned' && !o.ended.named && o.ended.day >= t.day && o.ended.day <= end.day &&
    (!toldBy(o, o.ended.day) || (o.receipt === undefined && o.mark !== undefined && daysApart(o.mark.day, t.day) <= 5)));
  // So was one with a number of its own, whose payment's receipt had another: only this one's mark was left to fit it.
  const mistaken = t.mark !== undefined && h.transfers.some((o) => o !== t && o.cents === t.cents && o.ended?.own === true && o.receipt?.number !== undefined &&
    o.receipt.toldOn <= o.ended.day && o.ended.day >= t.day && o.ended.day <= end.day);
  if (mistaken) return 'a bounce whose number no record carries, of a numbered receipt (X69, X71)';
  if (spent) return 'a bounce of a payment that BillTap has no record of (X69)';
  // A number names the payment only where its receipt came first.
  if (end.named && (receipt || end.how === 'failed')) return receipt && markTaken(h, t) ? 'a mark that the receipt of another equal payment was taken for (X79)' : undefined;
  if (end.named && !end.amount) return 'a bounce that gives only a number that is on no record (X69)';
  // Another payment of that amount within 35 days: one that stands, for all BillTap knows, one that ended within five days, or
  // an autopay that never went out (A36).
  const other = twice || (receipt && mark && monthCovered(h, t)) || misplaced(h, t, openOn) || h.transfers.some((o) => o !== t && o.cents === t.cents && known(o) <= end.day && Math.min(daysApart(known(o), end.day), daysApart(o.day, end.day)) <= 35 && (
    (o.autopay && (o.receipt === undefined || o.receipt.toldOn > end.day)) ||
    (toldBy(o, end.day) && (o.ended === undefined || o.ended.day > end.day || daysApart(o.ended.day, end.day) <= 5 ||
      (t.mark !== undefined && daysApart(t.mark.day, o.day) <= 5) ||
      (o.mark !== undefined && o.mark.month !== o.month) ||
      (o.ended.day < end.day && unknownBounce(h, o, openOn, left, kept) !== undefined)))));
  if (other) return 'a bounce that fits several payments (X71)';
  if (markTaken(h, t)) return 'a mark that the receipt of another equal payment was taken for (X79)';
  // The watch of a mark counts from its own day, and ends 14 days after it at the earliest.
  return t.mark !== undefined && known(t) < t.day && daysApart(known(t), end.day) > 14 ? 'a bounce after the watch of a payment marked when it was ordered (X69)' : undefined;
}

/**
 * The limits that explain why a history reads too low: those of its bounces since the last bill, where they come to as much; or
 * since an older one, where after each bill a payment was taken for the month after its own, as the bounced one's still read
 * paid (X71).
 */
export function limitOf(at: Reached): string | undefined {
  const bills = MONTHS.map((m) => billOf(m, at.history.weekly)).filter((d) => d <= at.day);
  const why = at.history.transfers.flatMap((t) => {
    const end = t.ended?.day;
    const since = (from: string, to: string): boolean => at.history.transfers.some((o) => o.day > from && o.day <= to && toldBy(o, at.day));
    const open = end !== undefined && end <= at.day && bills.every((b, i) => b <= end || since(i > 0 && (bills[i - 1] as string) > end ? bills[i - 1] as string : t.day, b));
    const sinceBill = (day: string): boolean => day <= at.day && !bills.some((b) => b > day);
    // A bill had taken the payment out, and a later mark was then taken for it.
    const markedAgain = end !== undefined && at.history.transfers.some((u) => u !== t && u.cents === t.cents && u.mark !== undefined && daysApart(u.mark.day, t.day) <= 5 && u.mark.toldOn > end && sinceBill(u.mark.toldOn));
    // No bounce at all: the mark of the next payment is taken for this one, whose own mark stands on the month before.
    const shifted = t.mark !== undefined && t.mark.month !== t.month && at.history.transfers.some((u) => u !== t && u.cents === t.cents && u.mark !== undefined &&
      u.mark.month === t.month && u.month !== t.month && daysApart(u.mark.day, t.day) <= 5 && t.mark !== undefined && t.mark.toldOn <= at.day && sinceBill(u.mark.toldOn));
    const late = end !== undefined && t.ended?.how === 'returned' && t.mark !== undefined && t.receipt !== undefined && !(t.ended.named && t.receipt.number !== undefined) &&
      t.mark.toldOn < end && t.receipt.toldOn > t.ended.toldOn && t.receipt.toldOn <= at.day && daysApart(t.mark.day, t.day) > 5;
    const unheard = t.ended?.how === 'failed' && t.mark !== undefined && t.mark.toldOn <= at.day && t.ended.toldOn >= at.day;
    // The user marks a payment when they order it: until its day it is on its way.
    const ordered = t.mark !== undefined && t.mark.toldOn <= at.day && t.day >= at.day && (t.ended === undefined || t.ended.toldOn > at.day);
    const limit = ordered ? 'a payment marked before the biller has it' as const : unheard ? 'an autopay marked as paid whose failure has not been told yet' as const
      : late && open ? 'a receipt read after the bounce that ended its mark, with no number in common (X42)' as const
      : open || markedAgain ? unknownBounce(at.history, t, at.openOn, at.left, at.kept, at.day) : undefined;
    return [limit, shifted ? 'two payments, each marked on another month than its own (A35)' as const : undefined, toldAgain(at, t), misplaced(at.history, t, at.openOn) && t.day <= at.day && !ordered ? 'an autopay moved after a notice that fitted several open months, marked as paid (X42)' as const : undefined]
      .flatMap((x) => (x === undefined ? [] : [{ limit: x, cents: t.cents }]));
  });
  const sum = (list: typeof why): number => list.reduce((x, w) => x + w.cents, 0);
  if (sum(why) < shortOf(at)) return undefined;
  // Only the limits it takes: one that the others explain without is none.
  const needed = why.reduce((left, w) => (sum(left) - w.cents >= shortOf(at) ? left.filter((x) => x !== w) : left), why);
  return [...new Set(needed.map((w) => w.limit))].sort().join(' + ');
}

/** `told`: the payments an email tells of, by its receipt or, by the minimum, by an amount due of $0.00; `back`: one that came back. */
interface CardStep { readonly tells: string; readonly day: string; readonly figure?: boolean; readonly told?: readonly string[]; readonly pays?: string; readonly back?: string }

/**
 * October of a card, read in any order (A39): its bill and up to three reminders, each naming the statement balance, the
 * minimum, an amount due, or several of them; payments of the minimum, of the whole and of a part, and a few that come back.
 * `owes` is the tracked figure less the payments BillTap has been told of that stand, once an email has given that figure.
 */
export interface CardHistory {
  readonly tracks: 'statement_balance' | 'minimum_due';
  readonly steps: readonly CardStep[];
  readonly cents: Readonly<Record<string, number>>;
  readonly owed: number;
}

export function cardHistory(seed: number): CardHistory {
  const rnd = drawn(seed), chance = (p: number): boolean => rnd() < p, between = (a: number, b: number): number => a + Math.floor(rnd() * (b - a + 1));
  const tracks = chance(0.5) ? 'statement_balance' as const : 'minimum_due' as const;
  const balance = 100000, minimum = 4000, oct = (d: number): string => `2026-10-${String(d).padStart(2, '0')}`;
  const payments = Array.from({ length: between(0, 3) }, (_x, n) => ({
    name: `c${n + 1}`, cents: [minimum, minimum, balance, balance - minimum, 2500][between(0, 4)] as number, day: between(2, 13), numbered: chance(0.8), back: chance(0.2) ? between(1, 6) : 0,
  }));
  const gives = (names: readonly string[]): boolean => names.some((x) => x.startsWith(tracks === 'statement_balance' ? 'balance' : 'minimum'));
  const both = between(0, 3);
  const bill = both === 0 ? [`balance ${balance}`] : both === 1 ? [`minimum ${minimum}`] : [`balance ${balance}`, `minimum ${minimum}`];
  const emails: CardStep[] = [
    { day: oct(1), figure: gives(bill), tells: both === 1 ? `Smin(K,Oct1,${minimum})` : `Scard(K,Oct1,${bill.map((x) => x.split(' ')[1]).join(',')})` },
  ];
  for (let n = between(0, 3); n > 0; n--) {
    const day = between(3, 14), made = payments.filter((p) => p.day < day && !(p.back > 0 && p.day + p.back <= day)), paid = made.reduce((t, p) => t + p.cents, 0);
    // "Amount due" is the minimum here, and $0.00 once that is paid.
    const named = [`balance ${balance}`, `minimum ${minimum}`, `due ${paid >= minimum ? 0 : minimum}`].filter(() => chance(0.5));
    if (named.length > 0) emails.push({ day: oct(day), figure: gives(named), tells: `Rem(${oct(day)},${named.join(',')})`,
      ...(tracks === 'minimum_due' && named.includes('due 0') ? { told: made.map((p) => p.name) } : {}) });
  }
  for (const p of payments) emails.push({ day: oct(p.day), pays: p.name, told: [p.name], tells: `Rc(${oct(p.day)},${p.cents}${p.numbered ? `,#${p.name.toUpperCase()}` : ''})` });
  const steps: typeof emails = [];
  while (emails.length > 0) steps.push(...emails.splice(between(0, emails.length - 1), 1));
  for (const p of payments) {
    if (p.back === 0 || !p.numbered) continue;
    const told = steps.findIndex((x) => x.pays === p.name);
    steps.splice(between(told + 1, steps.length), 0, { day: oct(p.day + p.back), back: p.name, tells: `Rt(${oct(p.day + p.back)},${p.cents},#${p.name.toUpperCase()})` });
  }
  return { tracks, steps, cents: Object.fromEntries(payments.map((p) => [p.name, p.cents])), owed: tracks === 'statement_balance' ? balance : minimum };
}

/** Plays a card's history; gives each step after which October reads below what the user tracks and still owes. */
export function cardTooLow(h: CardHistory, check = false): string[] {
  const months = { M: DUE.M, K: DUE.K, N: DUE.N };
  let told = play(opening({ months, kind: 'V', card: h.tracks }), parseSteps('m=P(M,Sep5,10000)')[0] as Step, months, check).state;
  const paid = new Set<string>(), back = new Set<string>();
  let known = false;
  const low: string[] = [], read: string[] = [];
  for (const s of h.steps) {
    const played = play(told, parseSteps(s.tells)[0] as Step, months, check);
    told = played.state;
    read.push(s.tells);
    if (s.pays !== undefined && played.proposals.some((p) => p.ruleId === 'R9.ask')) {
      const number = /#(\w+)/.exec(s.tells)?.[1], answer = `${number ?? s.pays}=${number === undefined ? 'Pu' : 'P'}(K,${s.day},${h.cents[s.pays]})`;
      told = play(told, parseSteps(answer)[0] as Step, months, check).state;
      read.push(answer);
    }
    known = known || s.figure === true;
    for (const p of s.told ?? []) paid.add(p);
    if (s.back !== undefined) back.add(s.back);
    const sum = [...paid].reduce((t, p) => t + (back.has(p) ? 0 : h.cents[p] ?? 0), 0);
    const says = combinedOf(lettersOf(told, months).get('K') ?? '', told)?.remainingCents ?? 0, owes = Math.max(0, h.owed - sum);
    if (known && says < owes) low.push(`${h.tracks}: ${says}, ${owes} is owed: ${read.join('; ')}`);
  }
  return low;
}
