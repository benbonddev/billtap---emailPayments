// Every short history of a bill after October's first statement, for `shortHistories.test.ts` (C12; Slice 5). A history is
// a list of steps in date order. Each step moves the biller's own account (`billerAccount.ts`) and tells BillTap what an
// email or the user would, in the rows' own notation (`balanceRows.ts`). After each step the account is held against what
// BillTap says. No figure expected here comes from the engine.

import { combinedOf, otherMonthsOwe } from '../combine';
import type { CombinedCycle, EngineState } from '../types';
import { AUTUMN, keyOf, opening, parseSteps, playAsking } from './balanceRows';
import type { Months } from './balanceRows';
import { NEW_ACCOUNT, charge, comeBack, credit, oldestFirst, owed, paidOn, pay, said, sendBack } from './billerAccount';
import type { Account, Month } from './billerAccount';

/** An email that gave amounts: a bill of a month, or a notice about it, with what it showed past due. */
interface Sent { readonly of: Month; readonly on: number; readonly notice?: true; readonly cents: number; readonly pastDue: number; readonly odd?: true }

/** Where a history has come to. */
export interface Reached {
  readonly steps: readonly string[];
  readonly day: number;
  readonly account: Account;
  /** The same by month as the user's answer divides it, until a dated bill says what is left of each. */
  readonly share: Account | null;
  /** What BillTap holds, and what it would hold without the emails that only gave something again. */
  readonly told: EngineState;
  readonly plain: EngineState | null;
  readonly sent: readonly Sent[];
  /** Payments on record that stand, and one the biller has that BillTap was not told of yet. */
  readonly standing: readonly { readonly name: string; readonly month: Month; readonly cents: number; readonly on: number }[];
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
  /** What payments of a month that came back had paid of an older one. */
  readonly paidOlder: Readonly<Partial<Record<Month, number>>>;
  /** Payments on a bill's day or up to five days after it, where the bill held a new charge, was $0.00, or money came back that day; and those on a notice's own day. */
  readonly nearOddBill: number;
}

type Words = Readonly<Partial<Record<`${Month} ${'own' | 'told'}`, number>>>;
const wordsMoved = (words: Words, month: Month, cents: number): Words =>
  Object.fromEntries(Object.entries(words).map(([k, x]) => [k, k.startsWith(month) ? (x ?? 0) + cents : x]));

/** The stated limits by which a history may read too low (C12, "Limits, stated"), as the history itself shows them. */
export type Limit = 'a return dated on a bill\'s day' | 'a payment on record for a later day than a bill that counts it' | 'a charge under a $0.00'
  | 'a payment recorded on a month whose bill is not out yet (X68)' | 'an older month that a payment of the skipped one had paid'
  | 'an answer for one month alone' | 'a month\'s price that BillTap doesn\'t know';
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
const text = (day: number): string => (day < 1 ? `Sep${day + 30}` : day <= 31 ? `Oct${day}` : `Nov${day - 31}`);
const iso = (day: number): string => new Date(Date.UTC(2026, 9, day)).toISOString().slice(0, 10);
const DUE: Readonly<Record<Month, number>> = { M: -15, K: 15, N: 46 };
const NOVEMBER = 32;

export interface Kind {
  readonly name: string;
  /** BillTap's side: `F` a fixed amount, `V` a bill that varies. */
  readonly bills: readonly string[];
  readonly start?: 'three months';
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
const newest = (at: Reached): Month => (billed(at, 'N') ? 'N' : 'K');
const later = (m: Month): Month[] => (m === 'M' ? ['K', 'N'] : m === 'K' ? ['N'] : []);
const older = (m: Month): Month[] => (m === 'N' ? ['M', 'K'] : m === 'K' ? ['M'] : []);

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
 * A word that a skipped month is owed brings it back; its own bill does not (C12, "A month the user skipped"), nor does an
 * amount past due given before in an email with no date (rule 9).
 */
const shownOwing = (at: Reached, e: Sent, way: Way): ReadonlySet<Month> => {
  const of = e.notice === true ? e.of : older(e.of).pop(), cents = e.notice === true ? e.cents : e.pastDue;
  const before = at.sent.some((x) => (x.notice === true ? x.of === of && x.cents === cents : older(x.of).pop() === of && x.pastDue === cents));
  return new Set([...at.skipped].filter((m) => m !== of || cents === 0 || (way !== 'dated' && before)));
};

const monthOf = (key: string): Month => (['M', 'K', 'N'] as const).find((m) => keyOf(AUTUMN, m) === key) as Month;

export const step = {
  pay: (at: Reached, day: number, month: Month, cents: number): Move => {
    const name = `p${at.account.posted.length + 1}`;
    return {
      name: `${name} ${cents} on ${month} ${text(day)}`, day, tells: `${name}=P(${month},${text(day)},${cents})`, moves: (a) => pay(a, name, cents),
      next: {
        standing: [...at.standing, { name, month, cents, on: day }],
        words: wordsMoved(at.words, month, -cents), nearOddBill: at.nearOddBill + (at.sent.some((e) => (e.odd === true && e.on <= day && day - e.on <= 5) || (e.notice === true && e.on === day)) ? cents : 0),
        ...(billed(at, month) ? {} : { limits: plus(at.limits, 'a payment recorded on a month whose bill is not out yet (X68)', cents) }),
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
      next: { ...rest, unrecorded: undefined as never, words: wordsMoved(at.words, p.month, -p.cents), standing: [...at.standing, { ...p, on }], ...(on === p.on || !at.sent.some((e) => e.on >= p.on) ? {} : { limits: plus(at.limits, 'a payment on record for a later day than a bill that counts it', p.cents) }) },
    }));
  },
  comesBack: (at: Reached, day: number): Move[] => at.standing.map((p) => ({
    name: `${p.name} returned ${text(day)}`, day, tells: `R(${p.name},${text(day)})`, moves: (a) => comeBack(a, p.name),
    next: {
      words: wordsMoved(at.words, p.month, p.cents),
      standing: at.standing.filter((x) => x !== p),
      paidOlder: { ...at.paidOlder, [p.month]: (at.paidOlder[p.month] ?? 0) + paidOn(at.account, p.name, older(p.month)) },
      sent: at.sent.map((e) => (e.on === day ? { ...e, odd: true as const } : e)),
      limits: plus(
        plus(at.limits, 'a return dated on a bill\'s day', at.sent.some((e) => e.on === day) ? p.cents : 0),
        // The later month's own bill was lower by it.
        'a month\'s price that BillTap doesn\'t know', at.varies ? paidOn(at.account, p.name, later(p.month)) : 0),
    },
  })),
  /** A month's bill, first or later, for what is left of it, with a new charge on it or without. */
  bill: (at: Reached, day: number, month: Month, cents: number, way: Way = 'dated'): Move[] => {
    if (day > DUE[month]) return [];   // a bill after its month's due date is the next month's
    const more = (a: Account): Account => (cents === 0 ? a : charge(a, month, cents)), account = more(at.account);
    const e: Sent = { of: month, on: day, cents: account.open[month] as number, pastDue: owed(account, older(month)), ...((cents > 0 && at.account.charged[month] !== undefined) || account.open[month] === 0 ? { odd: true as const } : {}) };
    return [{
      name: `bill of ${month}${cents === 0 ? '' : `, ${cents} more`}, ${way} ${text(day)}: ${e.cents}, ${e.pastDue} past due`, day, tells: emailText(e, day, way), moves: more,
      next: { ...(way === 'dated' ? { share: null } : {}), words: { ...pastDueOf(at, e, day, way).words, [`${month} own`]: e.cents }, sent: [...at.sent, e], skipped: shownOwing(at, e, way), limits: plus(at.limits, 'a charge under a $0.00', e.cents === 0 ? cents : 0) },
    }];
  },
  notice: (at: Reached, day: number, month: Month): Move[] => {
    const cents = at.account.open[month] ?? 0;
    if (cents === 0 || day <= DUE[month] || day > DUE[month] + 31) return [];
    const e: Sent = { of: month, on: day, notice: true, cents, pastDue: 0 };
    return [{ name: `notice of ${month} ${text(day)}: ${cents}`, day, tells: emailText(e, day, 'dated'), next: { sent: [...at.sent, e], words: { ...at.words, [`${month} told`]: cents }, skipped: shownOwing(at, e, 'dated') } }];
  },
  /** An earlier email once more, with no date at all or with only its due date. */
  again: (at: Reached, day: number, ways: readonly Way[]): Move[] => {
    const seen = new Set<string>();
    return at.sent.flatMap((e) => ways.filter((w) => e.notice !== true || w === 'no date').flatMap((way) => {
      const tells = emailText(e, day, way);
      if (seen.has(tells)) return [];
      seen.add(tells);
      return [{ name: `${e.notice === true ? 'notice' : 'bill'} of ${e.of} (${e.cents}, ${e.pastDue}) again, ${way} ${text(day)}`, day, tells, again: true as const, next: e.notice === true || e.pastDue === 0 ? {} : pastDueOf(at, e, day, way) }];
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
  answer: (at: Reached, day: number): Move[] => (['M', 'K', 'N'] as const).flatMap((month) => {
    if (figure(at.told, month)?.atLeastCents === undefined || !billed(at, month)) return [];
    const named = otherMonthsOwe(keyOf(AUTUMN, month), at.told, iso(day)).filter((o) => (['M', 'K', 'N'] as const).some((m) => billed(at, m) && keyOf(AUTUMN, m) === o.occurrence));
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

function monthsOf(kind: Kind): Months {
  return kind.start === undefined ? { K: AUTUMN['K'] as string, N: AUTUMN['N'] as string } : { M: AUTUMN['M'] as string, K: AUTUMN['K'] as string, N: AUTUMN['N'] as string };
}

function tell(state: EngineState, tells: string, months: Months): EngineState {
  return parseSteps(tells).reduce((s, x) => playAsking(s, x, months, false).state, state);
}

export function begin(kind: Kind, bill: string): Reached {
  const months = monthsOf(kind);
  let at: Reached = {
    steps: [], day: 1, account: NEW_ACCOUNT, share: null, told: opening({ months, kind: bill }), plain: null, sent: [], standing: [], words: {}, skipped: new Set(), varies: bill.startsWith('V'), answered: false, limits: {}, paidOlder: {}, nearOddBill: 0,
  };
  const go = (moves: readonly Move[]): void => { at = after(kind, at, moves[0] as Move); };
  if (kind.start === 'three months') {
    go(step.bill(at, -29, 'M', 10000));
    go([step.pay(at, -25, 'M', 10000)]);
  }
  go(step.bill(at, 1, 'K', 10000));
  if (kind.start === 'three months') {
    go([step.pay(at, 5, 'K', 10000)]);
    go(step.bill(at, NOVEMBER, 'N', 10000));
  }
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
  const months = (['M', 'K', 'N'] as const).filter((m) => billed(at, m) && !at.skipped.has(m));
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
export const monthByMonth = (at: Reached): number => (['M', 'K', 'N'] as const).filter((m) => billed(at, m) && !at.skipped.has(m)).reduce((t, m) => {
  const recorded = (at.account.charged[m] ?? 0) - at.standing.filter((p) => p.month === m).reduce((x, p) => x + p.cents, 0);
  return t + Math.max(0, recorded, at.words[`${m} own`] ?? 0, at.words[`${m} told`] ?? 0);
}, at.nearOddBill);

/** The stated limits that explain why BillTap says too little, the fewest that do; none where they do not. */
export function limitOf(at: Reached, j: Judged): string | undefined {
  const paidOlder = [...at.skipped].reduce((t, m) => t + (at.paidOlder[m] ?? 0), 0);
  const short = j.truth - j.says, all = Object.entries(plus(at.limits, 'an older month that a payment of the skipped one had paid', paidOlder)) as [Limit, number][];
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
  return (['M', 'K', 'N'] as const).filter((m) => {
    const without = figure(plain, m)?.remainingCents ?? 0, with__ = figure(at.told, m)?.remainingCents ?? 0;
    return billed(at, m) && without > with__ && with__ < (open[m] ?? 0);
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
    name: 'three months', bills: ['F', 'V'], start: 'three months', days: DAYS,
    moves: (at, d, wide) => [
      ...(paidTimes(at) < 4 ? [step.pay(at, d, 'N', 10000)] : []), ...step.comesBack(at, d), ...(count(at, 'bill of N') < 1 ? step.bill(at, d, 'N', 0) : []),
      ...step.answer(at, d), ...step.skip(at, d, 'M'), ...step.skip(at, d, 'K'), ...(count(at, 'again') < 1 ? step.again(at, d, ['no date']) : []),
      ...(wide ? [...(paidTimes(at) < 4 ? [step.pay(at, d, 'K', 10000)] : []), ...(count(at, 'notice of') === 0 ? step.notice(at, d, 'K') : [])] : []),
    ],
  },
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
  ...KINDS.map((kind) => ({ kind, depth: 5, wide: false })), ...KINDS.map((kind) => ({ kind: close(kind), depth: kind.name === 'repeated amounts' ? 5 : 4, wide: true })),
];
/** Those of `--deep`: every step, on both sets of days, to six; from the start of three months to five. */
export const DEEP_RUNS: readonly Run[] = [...KINDS, ...KINDS.map(close)].map((kind) => ({ kind, depth: kind.start === undefined ? 6 : 5, wide: true }));
