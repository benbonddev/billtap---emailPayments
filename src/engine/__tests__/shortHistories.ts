// Every short history of a bill after October's first statement, for `shortHistories.test.ts` (C12; Slice 5). A history is
// a list of steps in date order. Each step moves the biller's own account (`billerAccount.ts`) and tells BillTap what an
// email or the user would, in the rows' own notation (`balanceRows.ts`). After each step the account is held against what
// BillTap says. No figure expected here comes from the engine.

import { combinedOf, otherMonthsOwe } from '../combine';
import type { CombinedCycle, EngineState } from '../types';
import { AUTUMN, keyOf, opening, parseSteps, playAsking } from './balanceRows';
import type { Months } from './balanceRows';
import { NEW_ACCOUNT, ORDER, charge, comeBack, credit, oldestFirst, owed, paidOn, pay, said, sendBack } from './billerAccount';
import type { Account, Month } from './billerAccount';

/** An email that gave amounts: a bill of a month, or a notice about it, with what it showed past due. */
interface Sent { readonly of: Month; readonly on: number; readonly notice?: true; readonly cents: number; readonly pastDue: number; readonly odd?: true }

/** Where a history has come to. */
export interface Reached {
  readonly steps: readonly string[];
  readonly day: number;
  readonly account: Account;
  /** The same by month as the user's answer divides it, until a dated bill or notice says what is left. */
  readonly share: Account | null;
  /** What BillTap holds, and what it would hold without the emails that only gave something again. */
  readonly told: EngineState;
  readonly plain: EngineState | null;
  readonly sent: readonly Sent[];
  /** Payments on record that stand, and one the biller has that BillTap was not told of yet. */
  readonly standing: readonly { readonly name: string; readonly month: Month; readonly cents: number; readonly on: number; readonly ahead?: true }[];
  readonly unrecorded?: { readonly name: string; readonly month: Month; readonly cents: number; readonly on: number };
  readonly skipped: ReadonlySet<Month>;
  /** On a bill that varies BillTap doesn't know what a month costs. */
  readonly varies: boolean;
  readonly answered: boolean;
  /**
   * What the last word on each month leaves of it now, less what was recorded on the month since and with what came back: its
   * own bill (`own`), and what a later bill, a notice or the user said of it (`told`).
   */
  readonly words: Words;
  /** The stated limits the history runs into, each with the most that it can leave out. */
  readonly limits: Limits;
  /**
   * What payments that came back had paid of another month than they were recorded on, `<recorded on> <paid>`, until a dated
   * bill or notice says what is left of that other month. What a bill shows past due is one sum: it says so of no month where
   * two older ones are open.
   */
  readonly paidOther: PaidOther;
  /** The same of payments recorded on a month whose bill was not out yet. */
  readonly paidAhead: PaidOther;
  /**
   * New charges of a month that no email names: its bill shows one sum, in which money recorded on another month hides the
   * charge as far as it had paid the month, `<recorded on> <charged>`.
   */
  readonly hidden: PaidOther;
  /** A payment that was on no record when a $0.00 counted it, and has not been put on its own day since: on a later one it tells nothing of that $0.00. */
  readonly unseen: number;
  /**
   * X75: months whose bill came once more with only its due date, sent after that date and showing an older month past due,
   * with what the month owed more than that past due, which BillTap puts on the month itself instead of the older one. Until
   * a newer word on the month.
   */
  readonly sentLate: Readonly<Partial<Record<Month, number>>>;
  /** Payments on a bill's day or up to five days after it, where the bill held a new charge, was $0.00, or money came back that day; and those on a notice's own day. */
  readonly nearOddBill: number;
}

type PaidOther = Readonly<Partial<Record<`${Month} ${Month}`, number>>>;
const toldOf = (paid: PaidOther, months: readonly Month[]): PaidOther =>
  Object.fromEntries(Object.entries(paid).filter(([k]) => !months.some((m) => k.endsWith(m))));

/** What a dated bill or notice leaves of the two: nothing for the months it speaks of. */
const saidOf = (at: Reached, months: readonly Month[]): Pick<Reached, 'paidOther' | 'paidAhead'> =>
  ({ paidOther: toldOf(at.paidOther, months), paidAhead: toldOf(at.paidAhead, months) });

/** With what a payment had paid of other months than its own. */
const withWhatItPaid = (at: Reached, p: Reached['standing'][number], so_far: PaidOther): PaidOther => ORDER.filter((m) => m !== p.month)
  .reduce<PaidOther>((o, m) => ({ ...o, [`${p.month} ${m}`]: (o[`${p.month} ${m}`] ?? 0) + paidOn(at.account, p.name, [m]) }), so_far);

const lateBut = (late: Reached['sentLate'], month: Month): Reached['sentLate'] =>
  Object.fromEntries(Object.entries(late).filter(([m]) => m !== month));

type Words = Readonly<Partial<Record<`${Month} ${'own' | 'told'}`, number>>>;
const wordsMoved = (words: Words, month: Month, cents: number): Words =>
  Object.fromEntries(Object.entries(words).map(([k, x]) => [k, k.startsWith(month) ? (x ?? 0) + cents : x]));

/** The stated limits by which a history may read too low (C12, "Limits, stated"), as the history itself shows them. */
export type Limit = 'a return dated on a bill\'s day' | 'a payment on record for a later day than a bill that counts it' | 'a charge under a $0.00'
  | 'a charge that no email named hides a part' | 'two payments ahead' | 'a skipped month\'s payment had paid the next month, and the next one\'s the skipped' | 'an older month that a payment of the skipped one had paid'
  | 'an answer for one month alone' | 'a month\'s price that BillTap doesn\'t know' | 'a payment that BillTap never saw'
  | 'the past due of a bill sent after its own due date (X75)';
export type Limits = Readonly<Partial<Record<Limit, number>>>;
const plus = (limits: Limits, limit: Limit, cents: number): Limits => (cents <= 0 ? limits : { ...limits, [limit]: (limits[limit] ?? 0) + cents });

interface Move {
  readonly name: string;
  readonly day: number;
  /** The events, as BillTap is told them. */
  readonly tells: string;
  readonly again?: true;
  /** What it does to the biller's account. */
  readonly moves?: (a: Account) => Account;
  readonly next: Partial<Omit<Reached, 'steps' | 'day' | 'account' | 'told' | 'plain'>>;
}

// Days as day numbers of October: Nov 1 is 32.
const text = (day: number): string => (day < 1 ? `Sep${day + 30}` : day <= 31 ? `Oct${day}` : day <= 61 ? `Nov${day - 31}` : `Dec${day - 61}`);
const iso = (day: number): string => new Date(Date.UTC(2026, 9, day)).toISOString().slice(0, 10);
const DUE: Readonly<Record<Month, number>> = { M: -15, K: 15, N: 46, Z: 76 };
const NOVEMBER = 32, DECEMBER = 63;

interface Start {
  readonly months: readonly Month[];
  readonly steps: readonly ((at: Reached) => readonly Move[])[];
}

export interface Kind {
  readonly name: string;
  /** BillTap's side: `F` a fixed amount, `V` a bill that varies. */
  readonly bills: readonly string[];
  /** Fewer steps than the five of `npm test`. */
  readonly depth?: number;
  /** What has happened before the first step, on its days; October's bill of Oct 1 alone where none is given. */
  readonly start?: Start;
  /** The days steps fall on, before November's bill and after it; a day given twice holds two steps. */
  readonly days: readonly number[];
  /** `wide`: with the steps that only the deeper run takes. */
  readonly moves: (at: Reached, day: number, wide: boolean) => Move[];
}

const nextDay = (at: Reached, days: readonly number[]): number => {
  const after = days.indexOf(at.day) + 1;
  const from = days.indexOf(at.day) >= 0 && days[after] === at.day && at.steps.filter((s) => s.includes(text(at.day))).length < 2 ? after : days.findIndex((d) => d > at.day);
  return from < 0 ? at.day + 6 : days[from] as number;
};

const with_ = <T>(set: ReadonlySet<T>, one: T): ReadonlySet<T> => new Set([...set, one]);
const billed = (at: Reached, m: Month): boolean => at.account.open[m] !== undefined;
const newest = (at: Reached): Month => ORDER.filter((m) => billed(at, m)).pop() ?? 'K';
const later = (m: Month): Month[] => ORDER.slice(ORDER.indexOf(m) + 1);
const older = (m: Month): Month[] => ORDER.slice(0, ORDER.indexOf(m));

// ---------------------------------------------------------------------------------------------
// Steps

type Way = 'dated' | 'due date' | 'no date';
const emailText = (e: Sent, day: number, way: Way): string => {
  if (e.notice === true) return way === 'dated' ? `PD(${e.of},${text(day)},${e.cents})` : `Snd(${text(day)},pd ${e.cents})`;
  if (way === 'no date') return `Snd(${text(day)},${e.cents},pd ${e.pastDue})`;
  return way === 'dated' ? `S(${e.of},${text(day)},${e.cents},pd ${e.pastDue})` : `Sdue(${e.of},sent ${text(day)},${e.cents},pd ${e.pastDue})`;
};
/** BillTap puts a bill's past due on the month before the bill's (X64). */
const pastDueOf = (at: Reached, e: Sent, day = e.on, way: Way = 'dated'): Pick<Reached, 'words'> => {
  // Where the line has no date of its own, one sent after a month's due date is taken for that month's (X75).
  const before = way !== 'dated' && day > DUE[e.of] && e.pastDue > 0 ? e.of : older(e.of).filter((m) => billed(at, m)).pop();
  return { words: before === undefined ? at.words : { ...at.words, [`${before} told`]: e.pastDue } };
};
/**
 * A word that a skipped month is owed brings it back; its own bill does not (C12, "A month the user skipped"), but for one
 * of $0.00, which closes it in the skip's place, nor does an amount past due given before in an email with no date (rule 9).
 */
const shownOwing = (at: Reached, e: Sent, way: Way): ReadonlySet<Month> => {
  const of = e.notice === true ? e.of : older(e.of).pop(), cents = e.notice === true ? e.cents : e.pastDue;
  const before = at.sent.some((x) => (x.notice === true ? x.of === of && x.cents === cents : older(x.of).pop() === of && x.pastDue === cents));
  return new Set([...at.skipped].filter((m) => m !== of || cents === 0 || (way !== 'dated' && before)));
};

/** What a month owes by its charges and the payments on record for it alone. */
const recorded = (at: Reached, m: Month): number => (at.account.charged[m] ?? 0) - standingOn(at, m);
/** The same, or all that was charged for it where a skipped older month may have taken those payments (rule 14). */
const mayOwe = (at: Reached, m: Month): number => (older(m).some((o) => at.skipped.has(o)) ? at.account.charged[m] ?? 0 : recorded(at, m));
const standingOn = (at: Reached, m: Month): number => at.standing.filter((p) => p.month === m).reduce((x, p) => x + p.cents, 0);

/** What payments recorded on one month have paid of another. */
const paidAcross = (at: Reached, on: Month, paid: Month): number =>
  at.standing.filter((p) => p.month === on).reduce((t, p) => t + paidOn(at.account, p.name, [paid]), 0);

const hiddenBy = (at: Reached, month: Month, cents: number): PaidOther => ORDER.filter((m) => m !== month)
  .reduce<PaidOther>((o, m) => ({ ...o, [`${m} ${month}`]: (o[`${m} ${month}`] ?? 0) + Math.min(cents, paidAcross(at, m, month)) }), at.hidden);

const monthOf = (key: string): Month => ORDER.find((m) => keyOf(AUTUMN, m) === key) as Month;

export const step = {
  pay: (at: Reached, day: number, month: Month, cents: number): Move => {
    const name = `p${at.account.posted.length + 1}`;
    return {
      name: `${name} ${cents} on ${month} ${text(day)}`, day, tells: `${name}=P(${month},${text(day)},${cents})`, moves: (a) => pay(a, name, cents),
      next: {
        standing: [...at.standing, { name, month, cents, on: day, ...(billed(at, month) ? {} : { ahead: true as const }) }],
        words: wordsMoved(at.words, month, -cents), nearOddBill: at.nearOddBill + (at.sent.some((e) => (e.odd === true && e.on <= day && day - e.on <= 5) || (e.notice === true && e.on === day)) ? cents : 0),
      },
    };
  },
  /** The biller has a payment that is not on record yet. */
  unrecorded: (at: Reached, day: number, month: Month, cents: number): Move[] => {
    if (at.unrecorded !== undefined) return [];
    const name = `p${at.account.posted.length + 1}`;
    return [{ name: `${name} ${cents} on ${month} ${text(day)}, not recorded`, day, tells: '', moves: (a) => pay(a, name, cents), next: { unrecorded: { name, month, cents, on: day } } }];
  },
  record: (at: Reached, day: number): Move[] => {
    const p = at.unrecorded;
    if (p === undefined) return [];
    const { unrecorded: _done, ...rest } = at;
    return [p.on, day].map((on) => ({
      name: `record ${p.name} as ${text(on)}`, day, tells: `${p.name}=P(${p.month},${text(on)},${p.cents})`,
      next: { ...rest, unrecorded: undefined as never, ...(on === p.on ? { unseen: 0 } : {}), words: wordsMoved(at.words, p.month, -p.cents), standing: [...at.standing, { ...p, on }], ...(on === p.on || !at.sent.some((e) => e.on >= p.on) ? {} : { limits: plus(at.limits, 'a payment on record for a later day than a bill that counts it', p.cents) }) },
    }));
  },
  comesBack: (at: Reached, day: number): Move[] => at.standing.map((p) => ({
    name: `${p.name} returned ${text(day)}`, day, tells: `R(${p.name},${text(day)})`, moves: (a) => comeBack(a, p.name),
    next: {
      words: wordsMoved(at.words, p.month, p.cents),
      standing: at.standing.filter((x) => x !== p),
      paidOther: withWhatItPaid(at, p, at.paidOther), ...(p.ahead === true ? { paidAhead: withWhatItPaid(at, p, at.paidAhead) } : {}),
      sent: at.sent.map((e) => (e.on === day ? { ...e, odd: true as const } : e)),
      limits: plus(at.limits, 'a return dated on a bill\'s day', at.sent.some((e) => e.on === day) ? p.cents : 0),
    },
  })),
  /** A month's bill, first or later, for what is left of it, with a new charge on it or without. */
  bill: (at: Reached, day: number, month: Month, cents: number, way: Way = 'dated'): Move[] => {
    if (day > DUE[month]) return [];   // a bill after its month's due date is the next month's
    const more = (a: Account): Account => (cents === 0 ? a : charge(a, month, cents)), account = more(at.account);
    const e: Sent = { of: month, on: day, cents: account.open[month] as number, pastDue: owed(account, older(month)), ...((cents > 0 && at.account.charged[month] !== undefined) || account.open[month] === 0 ? { odd: true as const } : {}) };
    return [{
      name: `bill of ${month}${cents === 0 ? '' : `, ${cents} more`}, ${way} ${text(day)}: ${e.cents}, ${e.pastDue} past due`, day, tells: emailText(e, day, way), moves: more,
      next: {
        ...(way === 'dated' ? { share: null, ...saidOf(at, [month, ...(older(month).filter((m) => (account.open[m] ?? 0) > 0).length > 1 ? [] : older(month))]) } : {}), words: { ...pastDueOf(at, e, day, way).words, [`${month} own`]: e.cents }, sent: [...at.sent, e], skipped: new Set([...shownOwing(at, e, way)].filter((m) => m !== month || e.cents > 0)), limits: plus(at.limits, 'a charge under a $0.00', e.cents === 0 && at.account.charged[month] !== undefined ? cents : 0),
        ...(cents === 0 || at.account.charged[month] === undefined ? {} : { hidden: hiddenBy(at, month, cents) }),
        ...(way === 'dated' ? { sentLate: lateBut(at.sentLate, month) } : {}), unseen: e.cents === 0 ? at.unrecorded?.cents ?? at.unseen : at.unseen,
      },
    }];
  },
  notice: (at: Reached, day: number, month: Month): Move[] => {
    const cents = at.account.open[month] ?? 0;
    if (cents === 0 || day <= DUE[month] || day > DUE[month] + 31) return [];
    const e: Sent = { of: month, on: day, notice: true, cents, pastDue: 0 };
    return [{ name: `notice of ${month} ${text(day)}: ${cents}`, day, tells: emailText(e, day, 'dated'), next: { share: null, sent: [...at.sent, e], sentLate: lateBut(at.sentLate, month), ...saidOf(at, [month]), words: { ...at.words, [`${month} told`]: cents }, skipped: shownOwing(at, e, 'dated') } }];
  },
  /** An earlier email once more, with no date at all or with only its due date. */
  again: (at: Reached, day: number, ways: readonly Way[]): Move[] => {
    const seen = new Set<string>();
    return at.sent.flatMap((e) => ways.filter((w) => e.notice !== true || w === 'no date').flatMap((way) => {
      const tells = emailText(e, day, way);
      if (seen.has(tells)) return [];
      seen.add(tells);
      const late = way === 'due date' && e.pastDue > 0 && day > DUE[e.of];
      return [{ name: `${e.notice === true ? 'notice' : 'bill'} of ${e.of} (${e.cents}, ${e.pastDue}) again, ${way} ${text(day)}`, day, tells, again: true as const, next: {
        ...(e.notice === true || e.pastDue === 0 ? {} : pastDueOf(at, e, day, way)),
        ...(late ? { sentLate: { ...at.sentLate, [e.of]: Math.max(0, Math.max(at.account.open[e.of] ?? 0, mayOwe(at, e.of)) - e.pastDue) } } : {}),
      } }];
    }));
  },
  refund: (at: Reached, day: number): Move[] => {
    const cents = credit(at.account);
    return cents === 0 ? [] : [{ name: `${cents} refunded ${text(day)}`, day, tells: `C(${text(day)},${cents})`, moves: (a) => sendBack(a, cents), next: {} }];
  },
  skip: (at: Reached, day: number, month: Month): Move[] => (at.skipped.has(month) || !billed(at, month) ? [] : [{
    name: `skip ${month} ${text(day)}`, day, tells: `Skip(${month})`, next: { skipped: with_(at.skipped, month) },
  }]),
  /**
   * The true answer to what the card of a month asks (C12, "It asks for everything the biller shows"): everything the biller
   * shows, less what the card says that the other months it names owe; where it names one without an amount, this month's part.
   */
  answer: (at: Reached, day: number): Move[] => ORDER.flatMap((month) => {
    if (figure(at.told, month)?.atLeastCents === undefined || !billed(at, month)) return [];
    const named = otherMonthsOwe(keyOf(AUTUMN, month), at.told, iso(day)).filter((o) => ORDER.some((m) => billed(at, m) && keyOf(AUTUMN, m) === o.occurrence));
    const theirs = named.reduce((t, o) => t + (o.atLeastCents ?? o.remainingCents ?? NaN), 0);
    // What the card names is left out of the answer, which says nothing of it.
    const cents = Number.isNaN(theirs) ? at.account.open[month] as number : Math.max(0, owed(at.account) - theirs);
    return [{ name: `answer for ${month} ${text(day)}: ${cents}`, day, tells: `Ans(${month},${text(day)},${cents})`, next: { share: said(at.account, month, cents, Object.fromEntries(named.map((o) => [monthOf(o.occurrence), o.atLeastCents ?? o.remainingCents ?? 0]))), answered: true,
      limits: plus(at.limits, 'an answer for one month alone', theirs), words: { ...at.words, [`${month} told`]: cents } } }];
  }),
};

// ---------------------------------------------------------------------------------------------
// Playing and judging

const figure = (s: EngineState, m: Month): CombinedCycle | undefined => combinedOf(keyOf(AUTUMN, m), s);

const monthsOf = (kind: Kind): Months =>
  Object.fromEntries((kind.start?.months ?? (['K', 'N'] as const)).map((m) => [m, AUTUMN[m] as string]));

function tell(state: EngineState, tells: string, months: Months): EngineState {
  return parseSteps(tells).reduce((s, x) => playAsking(s, x, months, false).state, state);
}

const first = (at: Reached): Move[] => step.bill(at, 1, 'K', 10000);

export function begin(kind: Kind, bill: string): Reached {
  const months = monthsOf(kind);
  let at: Reached = {
    steps: [], day: 1, account: NEW_ACCOUNT, share: null, told: opening({ months, kind: bill }), plain: null, sent: [], standing: [], words: {}, skipped: new Set(), varies: bill.startsWith('V'), answered: false, limits: {}, paidOther: {}, paidAhead: {}, hidden: {}, unseen: 0, sentLate: {}, nearOddBill: 0,
  };
  for (const move of kind.start?.steps ?? [first]) at = after(kind, at, move(at)[0] as Move);
  return { ...at, steps: [] };
}

export function after(kind: Kind, at: Reached, move: Move): Reached {
  const months = monthsOf(kind);
  const told = tell(at.told, move.tells, months);
  const plain = move.again === true ? at.plain ?? at.told : at.plain === null ? null : tell(at.plain, move.tells, months);
  // Money that comes in or goes back moves the divided account as it moves the biller's.
  const [account, share] = move.moves === undefined ? [at.account, at.share] : [move.moves(at.account), at.share === null ? null : move.moves(at.share)];
  return { ...at, account, share, ...move.next, steps: [...at.steps, move.name], day: move.day, told, plain };
}

export interface Judged {
  readonly truth: number;
  /** What BillTap has the bill owing: the higher figures together, and whether it asks. */
  readonly says: number;
  readonly asks: boolean;
}

/** The account against BillTap's figures, over the months the biller has billed. A month the user skipped is left out of both. */
export function judge(at: Reached): Judged {
  const months = ORDER.filter((m) => billed(at, m) && !at.skipped.has(m));
  const figures = months.map((m) => figure(at.told, m));
  return {
    truth: owed(at.share ?? at.account, months), says: figures.reduce((t, c) => t + (c?.remainingCents ?? 0), 0), asks: figures.some((c) => c?.atLeastCents !== undefined),
  };
}

/**
 * The most that any stated limit lets BillTap say in one figure (C12, "Limits", "Which of two months owes it", "A user who is
 * one month behind"): for each month by itself, its charges less the payments on record for it, or what the last word on it
 * leaves. Beside a new charge, or money that came back on the bill's day, the sums may fit by chance ("An account to the cent
 * can be a coincidence"), one just after a $0.00 may be in it (rule 4), and one on a notice's own
 * day is ("A notice counts every payment dated by it"): so a payment near such an email may be missing.
 */
export const monthByMonth = (at: Reached): number => ORDER.filter((m) => billed(at, m) && !at.skipped.has(m)).reduce((t, m) => {
  return t + Math.max(0, recorded(at, m), at.words[`${m} own`] ?? 0, at.words[`${m} told`] ?? 0);
}, at.nearOddBill);

/** The stated limits that explain why BillTap says too little, the fewest that do; none where they do not. */
export function limitOf(at: Reached, j: Judged): string | undefined {
  const of = (skipped: boolean, side: (m: Month) => Month[]): number => ORDER.filter((m) => at.skipped.has(m) === skipped)
    .reduce((t, m) => t + side(m).reduce((x, other) => x + (at.paidOther[`${m} ${other}`] ?? 0), 0), 0);
  const sum = (each: (m: Month) => number): number => ORDER.reduce((t, m) => t + each(m), 0);
  // What a payment recorded on one month had paid of another and came back, as far as a new charge of that other hid it: of an
  // older month, or of a later one where the user skipped the month it was recorded on.
  const underCharge = sum((m) => ORDER.reduce((t, n) => t + (later(m).includes(n) || at.skipped.has(n)
    ? Math.min(at.paidOther[`${n} ${m}`] ?? 0, at.hidden[`${n} ${m}`] ?? 0) : 0), 0));
  // One payment ahead came back that had paid a month; another, recorded on that month, had paid an older one, and BillTap
  // counts it there.
  const twice = sum((m) => Math.min(later(m).reduce((t, n) => t + (at.paidAhead[`${n} ${m}`] ?? 0), 0), at.standing.filter((p) => p.month === m && p.ahead === true).reduce((t, p) => t + paidOn(at.account, p.name, older(m)), 0)));
  // As far as each of two payments had paid the other's month, BillTap has each on its own: what came back of the one recorded
  // on the skipped month is that month's, and "a month the user skips owes nothing, whatever comes back of it".
  const crossed = sum((m) => (at.skipped.has(m) ? Math.min(later(m).reduce((t, o) => t + (at.paidOther[`${m} ${o}`] ?? 0), 0), later(m).reduce((t, o) => t + paidAcross(at, o, m), 0)) : 0));
  // The past due that lands on the bill's own month is also a word since on what a payment of it had paid of the older one.
  const late = ORDER.filter((m) => at.sentLate[m] !== undefined);
  // "What went into a later month and out again": its own bill was lower by money that has gone back since.
  const more: readonly [Limit, number][] = [
    ['a month\'s price that BillTap doesn\'t know', at.varies ? of(false, later) + of(true, later) : 0],
    ['an older month that a payment of the skipped one had paid', of(true, older)],
    ['a charge that no email named hides a part', underCharge],
    ['two payments ahead', twice],
    ['a skipped month\'s payment had paid the next month, and the next one\'s the skipped', crossed],
    ['a payment that BillTap never saw', at.unseen],
    ['the past due of a bill sent after its own due date (X75)', late.reduce((t, m) => t + (at.sentLate[m] ?? 0) + older(m).reduce((x, o) => x + (at.paidOther[`${m} ${o}`] ?? 0), 0), 0)],
  ];
  const short = j.truth - j.says, all = Object.entries(more.reduce((l, [limit, cents]) => plus(l, limit, cents), at.limits)) as [Limit, number][];
  const one = all.find(([, cents]) => cents >= short);
  if (one !== undefined) return one[0];
  return all.reduce((t, [, cents]) => t + cents, 0) >= short ? all.map(([l]) => l).join(' + ') : undefined;
}

/** Whether the figures say what is owed, or ask with the truth not above the higher figure. */
export const holds = (j: Judged): boolean => (j.asks ? j.truth <= j.says : j.truth === j.says);

/**
 * The months for which the same history without its repeated emails has a higher figure (rule 9), but where the figure with
 * them is still not below the biller's account for the month.
 */
export function loweredByRepeats(at: Reached): Month[] {
  const { plain } = at;
  if (plain === null || at.answered) return [];
  const open = at.skipped.size > 0 ? at.account.open : oldestFirst(at.account);
  const misplaced = ORDER.filter((m) => at.sentLate[m] !== undefined).flatMap((m) => [m, ...older(m)]);   // X75
  return ORDER.filter((m) => {
    const without = figure(plain, m)?.remainingCents ?? 0, with__ = figure(at.told, m)?.remainingCents ?? 0;
    return !misplaced.includes(m) && billed(at, m) && without > with__ && with__ < (open[m] ?? 0);
  });
}

/** Goes through every history of a kind, a state after each step. */
export function walk({ kind, depth, wide }: Run, bill: string, visit: (at: Reached) => void): void {
  const go = (at: Reached): void => {
    if (at.steps.length > 0) visit(at);
    if (at.steps.length < depth) for (const move of kind.moves(at, nextDay(at, kind.days), wide)) go(after(kind, at, move));
  };
  go(begin(kind, bill));
}

export const lineOf = (kind: Kind, bill: string, at: Reached): string => `${kind.name} | ${bill} | ${at.steps.join('; ')}`;

// ---------------------------------------------------------------------------------------------
// The six kinds

const OCTOBER = [4, 8, 12, 18, 24, 29], AFTER = [34, 39, 44, 49, 55, 61];
const DAYS = [...OCTOBER, ...AFTER];
const paidTimes = (at: Reached): number => at.account.posted.length;
const count = (at: Reached, word: string): number => at.steps.filter((s) => s.includes(word)).length;
const THREE: Start = { months: ['M', 'K', 'N'], steps: [
  (at) => step.bill(at, -29, 'M', 10000), (at) => [step.pay(at, -25, 'M', 10000)], first, (at) => [step.pay(at, 5, 'K', 10000)],
  (at) => step.bill(at, NOVEMBER, 'N', 10000),
] };
/** September is not paid, and October's bill says so; or $60 of it is. */
const BEHIND: Start = { months: ['M', 'K'], steps: [(at) => step.bill(at, -29, 'M', 10000), first] };
const PART_PAID: Start = { months: ['M', 'K'], steps: [(at) => step.bill(at, -29, 'M', 10000), (at) => [step.pay(at, -17, 'M', 6000)], first] };
const BOTH_PAID: Start = { months: ['M', 'K'], steps: [(at) => step.bill(at, -29, 'M', 10000), (at) => [step.pay(at, -25, 'M', 10000)], first, (at) => [step.pay(at, 5, 'K', 10000)]] };
/** October is paid beyond its $100, and November's own bill of $0.00 shows that it had a part of it. */
const paidAhead = (payments: readonly number[]): Start => ({ months: ['K', 'N', 'Z'], steps: [
  first, ...payments.map((cents, n) => (at: Reached): Move[] => [step.pay(at, [10, 14, 20][n] as number, 'K', cents)]), (at) => step.bill(at, NOVEMBER, 'N', 10000),
] });

const november = (at: Reached, ways: readonly Way[] = ['dated']): Move[] => (billed(at, 'N') ? [] : ways.flatMap((w) => step.bill(at, NOVEMBER, 'N', 10000, w)));

export const KINDS: readonly Kind[] = [
  {
    name: 'undated emails', bills: ['F', 'V'], days: DAYS,
    moves: (at, d, wide) => [
      ...(paidTimes(at) < 2 ? [step.pay(at, d, newest(at), 10000)] : []), ...(wide && billed(at, 'N') && paidTimes(at) < 2 ? [step.pay(at, d, 'K', 10000)] : []),
      ...step.comesBack(at, d), ...november(at, ['dated', 'due date', 'no date']), ...(wide ? step.skip(at, d, 'K') : []),
      ...(count(at, 'again') < 2 ? step.again(at, d, ['no date', 'due date']) : []), ...(count(at, 'notice of K') === 0 ? step.notice(at, d, 'K') : []),
    ],
  },
  {
    name: 'repeated amounts', bills: ['F', 'V'], days: DAYS,
    moves: (at, d, wide) => {
      const m = newest(at);
      return [
        ...(paidTimes(at) < 3 ? [step.pay(at, d, m, 10000), step.pay(at, d, m, 5000)] : []), ...step.comesBack(at, d), ...november(at),
        ...(count(at, 'more') < 1 ? step.bill(at, d, m, 5000) : []), ...(wide && count(at, 'more') < 2 ? step.bill(at, d, m, 10000) : []),
        ...(count(at, 'bill of') < 2 ? step.bill(at, d, m, 0) : []),
      ];
    },
  },
  {
    name: 'same day', bills: ['F', 'V'], days: [4, 4, 10, 10, 18, 18, 32, 32, 38, 38, 44, 44],
    moves: (at, d, wide) => {
      const m = newest(at);
      return [
        ...(paidTimes(at) < 2 ? [step.pay(at, d, m, 10000), ...(wide ? [step.pay(at, d, m, 5000)] : [])] : []), ...step.comesBack(at, d), ...november(at),
        ...(count(at, 'more') < 1 ? step.bill(at, d, m, 5000) : []), ...(count(at, 'bill of') < 2 ? step.bill(at, d, m, 0) : []),
        ...(count(at, 'notice of K') === 0 ? step.notice(at, d, 'K') : []),
      ];
    },
  },
  {
    name: 'late entries', bills: ['F', 'V'], days: DAYS,
    moves: (at, d) => {
      const m = newest(at);
      return [
        ...(paidTimes(at) < 2 ? [step.pay(at, d, m, 10000), ...step.unrecorded(at, d, m, 10000), ...step.unrecorded(at, d, m, 5000)] : []),
        ...step.record(at, d), ...step.comesBack(at, d), ...november(at), ...(count(at, 'more') < 1 ? step.bill(at, d, m, 5000) : []), ...(count(at, 'bill of') < 2 ? step.bill(at, d, m, 0) : []),
      ];
    },
  },
  {
    name: 'refunds', bills: ['F', 'V'], days: DAYS,
    moves: (at, d, wide) => {
      const m = newest(at);
      return [
        ...(paidTimes(at) < 3 ? [step.pay(at, d, m, 10000)] : []), ...(paidTimes(at) < 2 ? [step.pay(at, d, m, 5000)] : []), ...step.comesBack(at, d), ...november(at),
        ...step.refund(at, d), ...(count(at, 'bill of') < 2 ? step.bill(at, d, m, 0) : []), ...(wide && count(at, 'more') < 1 ? step.bill(at, d, m, 5000) : []),
      ];
    },
  },
  {
    name: 'across months', bills: ['F', 'V'], days: DAYS,
    moves: (at, d, wide) => [
      ...(paidTimes(at) < (wide ? 3 : 2) ? [step.pay(at, d, 'K', 10000), step.pay(at, d, 'N', 10000)] : []), ...step.comesBack(at, d), ...november(at),
      ...(billed(at, 'N') && count(at, 'bill of N') < 2 ? step.bill(at, d, 'N', 0) : []), ...step.answer(at, d), ...step.skip(at, d, 'K'), ...(wide ? step.skip(at, d, 'N') : []),
      ...(count(at, 'notice of K') === 0 ? step.notice(at, d, 'K') : []),
    ],
  },
  {
    name: 'three months', bills: ['F', 'V'], start: THREE, days: DAYS,
    moves: (at, d, wide) => [
      ...(paidTimes(at) < 4 ? [step.pay(at, d, 'N', 10000)] : []), ...step.comesBack(at, d), ...(count(at, 'bill of N') < 1 ? step.bill(at, d, 'N', 0) : []),
      ...step.answer(at, d), ...step.skip(at, d, 'M'), ...step.skip(at, d, 'K'), ...(count(at, 'again') < 1 ? step.again(at, d, ['no date']) : []),
      ...(wide ? [...(paidTimes(at) < 4 ? [step.pay(at, d, 'K', 10000)] : []), ...(count(at, 'notice of') === 0 ? step.notice(at, d, 'K') : [])] : []),
    ],
  },
];

/** Money on record for a month whose bill is not out yet, each $0.00 of a later bill once more, and answers beside reminders. */
export const AHEAD: readonly Kind[] = [
  {
    name: 'a payment recorded ahead', bills: ['F', 'V'], start: { months: ['K', 'N', 'Z'], steps: [first] }, days: [3, 6, 9, 14, 24, 33, 37, 42, 50],
    moves: (at, d, wide) => {
      const m = newest(at), ahead = later(m)[0] as Month;
      return [
        ...(paidTimes(at) < 3 ? [step.pay(at, d, ahead, 10000), step.pay(at, d, m, 10000)] : []), ...(paidTimes(at) < 2 ? [step.pay(at, d, ahead, 6000)] : []),
        ...step.comesBack(at, d), ...(count(at, `bill of ${m}`) < 1 || wide ? step.bill(at, d, m, 0) : []), ...(d > NOVEMBER ? [] : november(at)),
        ...(count(at, 'notice of K') === 0 ? step.notice(at, d, 'K') : []), ...step.answer(at, d),
        ...(wide ? [...(count(at, 'more') < 1 ? step.bill(at, d, m, 4000) : []), ...step.skip(at, d, 'K')] : []),
      ];
    },
  },
  {
    name: 'each $0.00 again on a later bill', bills: ['F', 'V'], days: [34, 36, 42, 45, 63, 66, 72],
    start: { months: ['K', 'N', 'Z'], steps: [first, (at) => [step.pay(at, 5, 'K', 10000)], (at) => step.bill(at, NOVEMBER, 'N', 10000)] },
    moves: (at, d, wide) => [
      ...(paidTimes(at) < 3 ? [step.pay(at, d, newest(at), 10000)] : []), ...(wide && paidTimes(at) < 3 ? [step.pay(at, d, 'K', 10000)] : []), ...step.comesBack(at, d), ...step.unrecorded(at, d, 'K', 10000),
      ...(count(at, 'bill of N') < 2 ? step.bill(at, d, 'N', 0) : []), ...(billed(at, 'Z') ? [] : step.bill(at, Math.max(d, DECEMBER), 'Z', 10000)),
      ...(count(at, 'again') < 1 && d <= DUE.Z ? step.again(at, d, ['no date']) : []),
    ],
  },
  {
    name: 'an answer on the day of a reminder', bills: ['F', 'V'], days: [25, 25, 27, 34, 34, 39, 44],
    start: { months: ['K', 'N'], steps: [first, (at) => [step.pay(at, 3, 'N', 10000)], (at) => step.bill(at, 10, 'K', 0)] },
    moves: (at, d) => [
      // Money of another month that comes back on the very day of the answer is not read both ways: the answer keeps the
      // payments of its own month alone.
      ...(at.steps.some((x) => x.startsWith('answer') && x.includes(`${text(d)}:`)) ? [] : step.comesBack(at, d)),
      ...(count(at, 'again') < 2 ? step.again(at, d, ['due date']) : []), ...step.answer(at, d), ...(d > NOVEMBER ? [] : november(at)),
      ...(paidTimes(at) < 2 ? [step.pay(at, d, 'K', 10000)] : []), ...(count(at, 'notice of K') === 0 ? step.notice(at, d, 'K') : []),
    ],
  },
];

/**
 * Debts that a payment splits into unequal parts, and what a skip or a second return then says of the next month: each kind
 * small, from a start of its own, so that five steps reach far.
 */
export const DOUBTS: readonly Kind[] = [
  {
    name: 'part payments', bills: ['F'], start: BEHIND, days: [6, 9, 11, 20, 21, 24, 27],
    moves: (at, d) => [
      ...(count(at, ' on K') < 2 ? [5000, 6000].filter((c) => !at.steps.some((s) => s.includes(` ${c} on K`))).map((c) => step.pay(at, d, 'K', c)) : []),
      ...[4000, 1000].filter((c) => !at.steps.some((s) => s.includes(` ${c} on M`))).map((c) => step.pay(at, d, 'M', c)),
      ...(count(at, 'notice') < 1 ? step.notice(at, d, 'M') : []), ...(count(at, 'more') < 1 ? step.bill(at, d, 'K', 10000) : []),
      ...step.skip(at, d, 'M'),
    ],
  },
  {
    name: 'a skip of a month that asks', bills: ['F', 'V'], start: BEHIND, days: [4, 7, 14, 20, 23, 30, 33],
    moves: (at, d) => [
      ...(paidTimes(at) < 3 ? [step.pay(at, d, 'K', 5000), step.pay(at, d, 'K', 10000)] : []), ...(count(at, 'notice') < 1 ? step.notice(at, d, 'M') : []),
      ...step.comesBack(at, d), ...step.skip(at, d, 'M'), ...step.bill(at, d, 'K', 0),
    ],
  },
  {
    name: 'a part of an older month', bills: ['F', 'V'], start: PART_PAID, depth: 4, days: [4, 6, 9, 14, 20, 24, 30],
    moves: (at, d) => [
      ...(count(at, ' on ') < 2 ? [step.pay(at, d, 'M', 4000), step.pay(at, d, 'K', 10000)] : []), ...step.comesBack(at, d),
      ...(count(at, 'again') < 2 ? step.again(at, d, ['due date', 'no date']) : []), ...step.skip(at, d, 'M'), ...step.notice(at, d, 'M').slice(0, count(at, 'notice of M') < 1 ? 1 : 0),
    ],
  },
  {
    name: 'a bill after a return', bills: ['F', 'V'], start: BOTH_PAID, days: [6, 7, 10, 13, 20, 24, 30],
    moves: (at, d, wide) => [
      ...(paidTimes(at) < 3 ? [step.pay(at, d, 'K', 10000)] : []), ...step.comesBack(at, d), ...(count(at, 'bill of') < 2 ? [...(wide || credit(at.account) === 0 ? step.bill(at, d, 'K', 5000) : []), ...step.bill(at, d, 'K', 0)] : []),
      ...step.skip(at, d, 'M'),
    ],
  },
  {
    name: 'a refund after the next bill', bills: ['F', 'V'], start: paidAhead([10000, 10000]), days: [43, 47, 53, 56, 60],
    moves: (at, d) => [
      ...[10000, 4000].filter((c) => count(at, ' on K') < 2 && !at.steps.some((s) => s.includes(` ${c} on K`))).map((c) => step.pay(at, d, 'K', c)),
      ...step.refund(at, d), ...step.comesBack(at, d),
    ],
  },
  {
    name: 'answers and emails of one day', bills: ['F', 'V'], start: paidAhead([20000]), days: [36, 41, 41, 45, 45, 53, 53],
    moves: (at, d) => [
      // Money that comes back on a bill's day, or after the skip, is for the other kinds.
      ...(at.skipped.size > 0 || at.sent.some((e) => e.on === d) ? [] : step.comesBack(at, d)), ...step.answer(at, d), ...(paidTimes(at) < 2 ? [step.pay(at, d, 'N', 10000)] : []),
      ...(count(at, 'bill of N') < 2 && !at.steps.some((s) => s.endsWith(`returned ${text(d)}`)) ? step.bill(at, d, 'N', 0) : []),
      ...step.skip(at, d, 'K'),
    ],
  },
  {
    name: 'a next bill that prints no date', bills: ['F', 'V'], start: { months: ['K', 'N'], steps: [first, (at) => [step.pay(at, 5, 'K', 10000)]] }, days: [32, 33, 37, 39, 44, 50],
    moves: (at, d) => [
      ...(count(at, 'more') < 2 ? step.bill(at, d, 'N', 10000, 'no date') : []), ...(count(at, 'bill of N') === 1 ? step.bill(at, d, 'N', 0, 'no date') : []),
      ...(paidTimes(at) < 2 ? [step.pay(at, d, 'K', 10000)] : []), ...step.comesBack(at, d),
    ],
  },
  ...([['one payment for two months', [20000]], ['three payments and a $0.00', [10000, 10000, 10000]]] as const).map(([name, payments]): Kind => ({
    name, bills: ['F', 'V'], start: paidAhead(payments), depth: 4, days: [36, 41, 45, 48, 55, 66, 70],
    moves: (at, d, wide) => [
      ...step.comesBack(at, d), ...(count(at, 'bill of N') < 1 ? step.bill(at, d, 'N', wide ? 10000 : 0) : []), ...(paidTimes(at) <= payments.length ? [step.pay(at, d, 'N', 10000)] : []),
      ...(billed(at, 'Z') ? [] : step.bill(at, Math.max(d, DECEMBER), 'Z', 10000)), ...step.skip(at, d, 'K'), ...step.skip(at, d, 'N'),
    ],
  })),
];

/** The same kind with its steps on days close together: within five days of each other, of a bill and of a due date. */
const close = (k: Kind): Kind => ({
  ...k, name: `${k.name}, days close together`,
  days: k.name === 'same day' ? [3, 3, 9, 9, 14, 14, 28, 28, 32, 32, 35, 35, 47, 47] : [3, 6, 9, 14, 28, 30, 33, 35, 37, 41, 47, 50],
});

/** One pass over a kind: how many steps, and whether every step of the kind is taken. */
export interface Run { readonly kind: Kind; readonly depth: number; readonly wide: boolean }

/**
 * Those of `npm test`: each kind to five steps, and with every step it knows, on days close together, to four; repeated
 * amounts to five there too, where a month's own $0.00 follows two payments of one bill.
 */
export const RUNS: readonly Run[] = [
  ...KINDS.map((kind) => ({ kind, depth: 5, wide: false })), ...[...DOUBTS, ...AHEAD].map((kind) => ({ kind, depth: kind.depth ?? 5, wide: false })), ...KINDS.map((kind) => ({ kind: close(kind), depth: kind.name === 'repeated amounts' ? 5 : 4, wide: true })),
];
/** Those of `--deep`: every step, on both sets of days, to six; from three months billed and paid to five. */
export const DEEP_RUNS: readonly Run[] = [...KINDS, ...KINDS.map(close), ...DOUBTS, ...AHEAD].map((kind) => ({ kind, depth: kind.start === THREE ? 5 : 6, wide: true }));
