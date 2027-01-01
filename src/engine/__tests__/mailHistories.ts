// Drawn histories of a bill whose emails all go through the engine's own matching (A32 to A36): receipts, autopay notices,
// failures, cancellations and returns, with numbers and without, beside the user's own marks and deferrals. Each is held
// against the biller's own account (`billerAccount.ts`: the oldest month is paid first), which knows nothing of BillTap.
// The draws come from a seed, so each history is the same in every run; no figure expected here comes from the engine.

import { addDays, dayNumber } from '../../core/civilDate';
import { combinedOf } from '../combine';
import type { EngineState } from '../types';
import { AUTUMN, lettersOf, opening, parseSteps, play } from './balanceRows';
import { NEW_ACCOUNT, ORDER, charge, comeBack, owed, pay } from './billerAccount';
import type { Account, Month } from './billerAccount';

/** One email or one act of the user, with what it tells BillTap and what it does to the biller's account. */
export interface Told {
  readonly day: string;
  readonly tells: string;
  readonly moves?: (a: Account) => Account;
  /** What the user taps where BillTap asks about a receipt: "Record" on the month they paid, or "Same payment" where BillTap has it. */
  readonly answer?: (told: EngineState) => string;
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
  /** What told BillTap of it: the day it gives, and the day it came. */
  readonly receipt?: { readonly day: string; readonly toldOn: string; readonly number?: string };
  readonly mark?: { readonly day: string; readonly month: Month; readonly toldOn: string };
  /** `named`: with the number or the ID that BillTap was given before; `own`: with a number of the bounce's own. */
  readonly ended?: { readonly day: string; readonly toldOn: string; readonly how: 'returned' | 'failed' | 'cancelled'; readonly named: boolean; readonly own: boolean; readonly amount: boolean };
}

export interface History {
  readonly seed: number;
  readonly kind: 'F' | 'V';
  readonly events: readonly Told[];
  readonly transfers: readonly Transfer[];
  readonly deferred: readonly Month[];
}

const DUE = AUTUMN as Readonly<Record<Month, string>>;
const MONTHS: readonly Month[] = ORDER;
const billOf = (m: Month): string => `${DUE[m].slice(0, 8)}01`;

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

interface Plan { readonly day: string; readonly rank: number; readonly tells: () => string; readonly moves?: (a: Account) => Account; readonly answer?: Told['answer'] }

/** One history: four months, in each of which the user pays by hand or by autopay, marks it or not, pays again or not. */
export function history(seed: number): History {
  const rnd = drawn(seed);
  const chance = (p: number): boolean => rnd() < p;
  const between = (a: number, b: number): number => a + Math.floor(rnd() * (b - a + 1));
  const kind = chance(0.5) ? 'F' as const : 'V' as const;
  const plans: Plan[] = [], transfers: Transfer[] = [], deferred: Month[] = [];
  const numbers = chance(0.6), marker = chance(0.7), autopay = chance(0.4);
  let count = 0;
  const offBill = (day: string): string => (day.endsWith('-01') ? addDays(day, 1) : day);
  const transfer = (month: Month, day: string, cents: number, auto: boolean, tries: number): void => {
    const n = ++count, name = `t${n}`, q = numbers && chance(0.9) ? `Q${n}` : undefined, s = `S${n}`;
    const fate = rnd();
    const fails = auto && fate < 0.3, cancelled = auto && !fails && fate < 0.4, back = !fails && !cancelled && fate > (auto ? 0.85 : 0.7);
    const receipt = !fails && !cancelled && chance(0.75) ? { day, toldOn: addDays(day, between(0, 2)), ...(q === undefined ? {} : { number: q }) } : undefined;
    // A few mark the month before or after the one they meant.
    const beside = MONTHS[MONTHS.indexOf(month) + (chance(0.5) ? 1 : -1)];
    const on = beside !== undefined && billOf(beside) <= day && chance(0.1) ? beside : month;
    // An autopay that came to nothing is marked before the user hears of it, or without hearing of it.
    const unaware = auto && (fails || cancelled), heard = fails ? addDays(day, between(0, 2)) : undefined;
    const marked = marker && chance(0.75) ? { day: addDays(day, unaware ? -between(0, 1) : between(-1, 1)), month: on, toldOn: addDays(day, between(0, 4)) } : undefined;
    const end = fails ? day : cancelled ? addDays(day, -between(1, 4)) : back ? offBill(addDays(day, between(2, 8))) : undefined;
    // The user marks a payment that has not been told as ended by then, or an autopay without knowing that it failed.
    const marks = marked !== undefined && (end === undefined || marked.toldOn < end || unaware);
    const own = back && chance(0.15);
    const named = !own && end !== undefined && (auto && !back ? chance(0.8) : receipt?.number !== undefined && chance(0.7)), amount = !named || chance(0.7);
    const noticed = auto ? addDays(day, -between(6, 10)) : undefined;
    if (noticed !== undefined) plans.push({ day: noticed, rank: 2, tells: () => `Sch(${day},${cents},#${s})` });
    if (!fails && !cancelled) plans.push({ day, rank: 1, tells: () => '', moves: (a) => pay(a, name, cents) });
    const has = marks && receipt !== undefined && marked.toldOn < receipt.toldOn;
    const id = receipt?.number === undefined ? '' : `,#${receipt.number}`;
    const answer = (told: EngineState): string => told.attempts.some((a) => a.scheduleId === s && a.lifecycle === 'scheduled') ? `Conf(${month},#${s}${id})` : has ? `Same(${on},${name}${id})`
      : `${receipt?.number ?? name}=${receipt?.number === undefined ? 'Pu' : 'P'}(${month},${day},${cents})`;
    if (receipt !== undefined) plans.push({ answer, day: receipt.toldOn, rank: 3, tells: () => `Rc(${receipt.day},${cents}${receipt.number === undefined ? '' : `,#${receipt.number}`})` });
    if (marks) plans.push({ day: marked.toldOn, rank: 4, tells: () => `${name}=U(${marked.month},${marked.day},${cents})` });
    if (end !== undefined) {
      const id = named ? `,#${auto && !back ? s : receipt?.number}` : own ? `,#R${n}` : '';
      const fn = fails ? 'Fl' : cancelled ? 'Cx' : 'Rt';
      plans.push({ day: heard ?? end, rank: 5, tells: () => `${fn}(${end}${amount ? `,${cents}` : ''}${id}${heard === undefined ? '' : `,sent ${heard}`})`, ...(back ? { moves: (a: Account) => comeBack(a, name) } : {}) });
    }
    transfers.push({
      name, cents, day, month, autopay: auto, ...(noticed === undefined ? {} : { noticed }), ...(receipt === undefined ? {} : { receipt }), ...(marks ? { mark: marked } : {}),
      ...(end === undefined ? {} : { ended: { day: end, toldOn: heard ?? end, how: fails ? 'failed' : cancelled ? 'cancelled' : 'returned', named, own, amount } }),
    });
    if (end !== undefined && tries < 3 && chance(0.7)) transfer(month, offBill(addDays(end, between(1, 7))), cents, false, tries + 1);
  };
  for (const m of MONTHS) {
    const bill = billOf(m);
    plans.push({ day: bill, rank: 0, tells: () => '', moves: (a) => charge(a, m, 10000) });
    if (m === 'Z') break;
    if (chance(0.15)) {
      const to = addDays(DUE[m], between(8, 20));
      deferred.push(m);
      plans.push({ day: addDays(DUE[m], -between(1, 5)), rank: 6, tells: () => `Df(${m},${to})` });
    }
    if (chance(0.12)) continue;   // not paid: the next bill says so
    const auto = autopay && chance(0.8);
    const parts = !auto && chance(0.12) ? [4000, 6000] : [10000];
    for (const cents of parts) transfer(m, addDays(bill, auto ? between(11, 14) : chance(0.2) ? between(24, 36) : between(2, 22)), cents, auto, 1);
  }
  const months = new Set(plans.filter((p) => p.rank === 0).map((p) => p.day));
  // Each day in turn: the bill first, as the account stands then, and then what the day brings.
  const events = plans.sort((a, b) => (a.day < b.day ? -1 : a.day > b.day ? 1 : a.rank - b.rank))
    .filter((p) => p.day <= '2026-12-10').map((p): Told => ({
      day: p.day, tells: months.has(p.day) && p.rank === 0 ? 'bill' : p.tells(), ...(p.moves === undefined ? {} : { moves: p.moves }), ...(p.answer === undefined ? {} : { answer: p.answer }),
    }));
  return { seed, kind, events, transfers, deferred };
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
}

/** Plays a history through `decide`, one email or act at a time. */
export function playHistory(h: History, visit: (at: Reached) => void, check = false): void {
  let told = opening({ months: AUTUMN_FOUR, kind: h.kind }), account: Account = NEW_ACCOUNT;
  let rules: string[] = [];
  const steps: string[] = [], open = new Map<string, number>();
  for (const e of h.events) {
    if (!open.has(e.day)) open.set(e.day, ORDER.filter((m) => (account.open[m] ?? 0) > 0 || (h.deferred.includes(m) && account.open[m] !== undefined)).length);
    account = e.moves === undefined ? account : e.moves(account);
    const bill = MONTHS.find((m) => billOf(m) === e.day);
    const tells = e.tells !== 'bill' || bill === undefined ? e.tells
      : `S(${bill},${e.day},${account.open[bill]},pd ${owed(account, ORDER.slice(0, ORDER.indexOf(bill)))})`;
    if (tells !== '') {
      rules = [];
      steps.push(tells);
      for (const x of parseSteps(tells)) {
        const played = play(told, x, AUTUMN_FOUR, check);
        told = played.state;
        rules.push(...played.proposals.flatMap((p) => [p.ruleId, ...p.cards.map((c) => c.kind)]));
      }
      if (e.answer !== undefined && rules.includes('R9.ask')) {
        const answer = e.answer(told);
        told = parseSteps(answer).reduce((s, x) => play(s, x, AUTUMN_FOUR, check).state, told);
        steps.push(answer);
      }
    }
    const says = Object.fromEntries(ORDER.filter((m) => account.open[m] !== undefined)
      .map((m) => [m, combinedOf(lettersOf(told, AUTUMN_FOUR).get(m) ?? '', told)?.remainingCents ?? 0]));
    visit({ history: h, steps: steps.slice(), day: e.day, account, told, rules, says, openOn: (day) => open.get(day) ?? 0 });
  }
}
const AUTUMN_FOUR = { M: DUE.M, K: DUE.K, N: DUE.N, Z: DUE.Z };

export const daysApart = (a: string, b: string): number => Math.abs(dayNumber(a) - dayNumber(b));
/** What BillTap is short of: what the biller is owed over the months it has billed, less the higher figures together. */
export const shortOf = (at: Reached): number => owed(at.account) - Object.values(at.says).reduce((t, x) => t + (x ?? 0), 0);

/** The known defects and stated limits by which such a history may read too low, as the history itself shows them. */
export type Limit = 'a bounce of a payment that BillTap has no record of (X69)' | 'a bounce whose number no record carries, of a numbered receipt (X69, X71)'
  | 'a bounce that fits several payments (X71)' | 'an autopay that the biller canceled, marked as paid (A33)'
  | 'an autopay marked as paid whose failure has not been told yet'
  | 'the failure of an autopay whose notice fitted several open months (X42, X69)'
  | 'a receipt taken for an autopay whose failure had not been told yet (X42)';

/** The payments BillTap had been told of by a day: by a receipt, a mark, or the notice of an autopay. */
const toldBy = (t: Transfer, day: string): boolean =>
  (t.receipt !== undefined && t.receipt.toldOn <= day) || (t.mark !== undefined && t.mark.toldOn <= day);

/** The months that the payments told before a day leave open, each on the month it was marked or meant for. */
const openByRecord = (h: History, day: string): number => MONTHS.filter((m) => billOf(m) <= day && 10000 > h.transfers
  .filter((t) => toldBy(t, addDays(day, -1)) && (t.ended === undefined || t.ended.toldOn > day) && (t.mark?.month ?? t.month) === m).reduce((x, t) => x + t.cents, 0)).length;

/** Why BillTap may not know which payment came back; none where the email and the record name it. */
function unknownBounce(h: History, t: Transfer, openOn: Reached['openOn']): Limit | undefined {
  const end = t.ended;
  if (end?.how === 'failed') {
    if (t.mark === undefined) return undefined;
    const noticed = t.noticed ?? '';
    if (openOn(noticed) > 1 || openByRecord(h, noticed) > 1) return 'the failure of an autopay whose notice fitted several open months (X42, X69)';
  }
  if (end?.how === 'cancelled' && t.mark !== undefined) return 'an autopay that the biller canceled, marked as paid (A33)';
  if (end === undefined || end.how === 'cancelled') return undefined;
  if (end.how === 'returned' && !toldBy(t, end.day)) return 'a bounce of a payment that BillTap has no record of (X69)';
  const taken = h.transfers.some((o) => o !== t && o.cents === t.cents && o.ended?.how === 'failed' && t.receipt !== undefined &&
    o.ended.day <= t.receipt.toldOn && t.receipt.toldOn <= o.ended.toldOn && daysApart(o.day, t.day) <= 7);
  if (taken) return 'a receipt taken for an autopay whose failure had not been told yet (X42)';
  // A mark on another month than the payment was meant for stands beside its receipt as one more payment (A35).
  const receipt = t.receipt !== undefined && t.receipt.toldOn <= end.day, mark = t.mark !== undefined && t.mark.toldOn <= end.day;
  const twice = receipt && mark && t.mark?.month !== t.month;
  if (end.own && receipt && t.receipt?.number !== undefined && (!mark || twice)) {
    return 'a bounce whose number no record carries, of a numbered receipt (X69, X71)';
  }
  if (end.named) return undefined;
  // Another payment of that amount within 35 days: one that stands, for all BillTap knows, one that ended within five days, or
  // an autopay that never went out (A36).
  const other = twice || h.transfers.some((o) => o !== t && o.cents === t.cents && o.day <= addDays(end.day, 0) && daysApart(o.day, end.day) <= 35 && (
    (o.autopay && (o.receipt === undefined || o.receipt.toldOn > end.day)) ||
    (toldBy(o, end.day) && (o.ended === undefined || o.ended.day > end.day || daysApart(o.ended.day, end.day) <= 5 ||
      (o.mark !== undefined && o.mark.month !== o.month) ||
      (o.ended.day < end.day && unknownBounce(h, o, openOn) !== undefined)))));
  return other ? 'a bounce that fits several payments (X71)' : undefined;
}

/**
 * The limits that explain why a history reads too low: those of its bounces since the last bill, where they come to as much; or
 * since the one before it, where a payment made after the bounce was then taken for the next month, as the bounced one's still
 * read paid (X71).
 */
export function limitOf(at: Reached): string | undefined {
  const bills = MONTHS.map(billOf).filter((d) => d <= at.day), bill = bills[bills.length - 1] ?? '', before = bills[bills.length - 2] ?? bill;
  const why = at.history.transfers.flatMap((t) => {
    const end = t.ended?.day;
    const open = end !== undefined && end <= at.day && (end >= bill || (end >= before && at.history.transfers.some((o) => o.day > end && o.day <= bill && toldBy(o, at.day))));
    const unheard = t.ended?.how === 'failed' && t.mark !== undefined && t.mark.toldOn <= at.day && t.ended.toldOn >= at.day;
    const limit = unheard ? 'an autopay marked as paid whose failure has not been told yet' as const : open ? unknownBounce(at.history, t, at.openOn) : undefined;
    return limit === undefined ? [] : [{ limit, cents: t.cents }];
  });
  return why.reduce((x, w) => x + w.cents, 0) < shortOf(at) ? undefined : [...new Set(why.map((w) => w.limit))].sort().join(' + ');
}
