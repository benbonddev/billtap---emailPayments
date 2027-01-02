// The view and the engine agree (Slice 5; B3): after every email and every change of the histories of C18-12 (68) to (73) and
// (80) to (84) and of S-87 to S-91, `combineCycle` over the view that is handed over gives the same `CombinedCycle` as the engine has, and each
// new pair of figures brought one question (`playAsking` refuses any other number). The short histories run the same check
// (`shortHistories.test.ts`). Each mark of the hand-over is then left out in turn.

import type { EmailCycleView } from '../../app/types';
import type { HoldsEveryFact } from '../combine';
import type { EngineState } from '../types';
import { everyOrder, monthsNamed, opening, parseSteps, playAsking, sectionsOf } from './balanceRows';
import { S85 } from './rowsS85';
import { S86 } from './rowsS86';
import { S87 } from './rowsS87';
import { S88 } from './rowsS88';
import { S89 } from './rowsS89';
import { S90 } from './rowsS90';
import { S91 } from './rowsS91';
import { asB3Says, disagreements } from './viewAgrees';
import type { HandOver } from './viewAgrees';

const handOver: HandOver = asB3Says;
const byKind = (rows: typeof S85) => rows.flatMap((row) => row.kinds.split(' ').map((kind) => ({ id: row.id, kind, row })));
const cases = byKind(S85.filter((row) => /^(68|69|7[0-3])-/.test(row.id)));

/** Every state the row's listed order goes through. */
function statesOf({ kind, row }: (typeof cases)[number]): EngineState[] {
  const months = monthsNamed(row.events, row.open);
  let state = opening({ months, kind, ...(row.second === undefined ? {} : { second: row.second }), ...(row.card === undefined ? {} : { card: row.card }) });
  return [state, ...sectionsOf(row.events, kind).flatMap((s) => s.steps).map((step) => { state = playAsking(state, step, months).state; return state; })];
}

/** Every state that the emails and the user's steps of a row of S-87 to S-91 go through. */
function mailStatesOf(events: string, kind: 'F' | 'V', more: Partial<Pick<(typeof S88)[number], 'card' | 'weekly'>> = {}): EngineState[] {
  const months = more.weekly ?? monthsNamed(events, 'M');
  let state = opening({ months, kind, ...(more.card === undefined ? {} : { card: more.card }), weekly: more.weekly !== undefined });
  return [state, ...parseSteps(events).map((step) => { state = playAsking(state, step, months).state; return state; })];
}

describe('[logic] the view and the engine agree (C18-12, B3)', () => {
  it.each([...cases, ...byKind(S86)])('[C18-12 $id] $kind: after every email, in the listed order', (c) => {
    expect(statesOf(c).flatMap((s) => disagreements(s, handOver))).toEqual([]);
  });

  it.each([...S87.map((row) => ({ ...row, card: undefined, weekly: undefined })), ...S88, ...S89, ...S90, ...S91].flatMap((row) => row.kinds.map((kind) => ({ id: row.id, kind, row }))))('[$id] $kind: after every email', ({ kind, row }) => {
    const more = { ...(row.card === undefined ? {} : { card: row.card }), ...(row.weekly === undefined ? {} : { weekly: row.weekly }) };
    expect(mailStatesOf(row.events, kind, more).flatMap((s) => disagreements(s, handOver))).toEqual([]);
  });

  it('[C18-12 (68) to (73)] and where each history ends, in every order it may be read in', () => {
    // The histories of up to six events; the longer ones end alike in every order (`reviewCycle18c12b.test.ts`).
    const wrong = cases.flatMap(({ id, kind, row }) => {
      const months = monthsNamed(row.events, row.open), parts = sectionsOf(row.events, kind);
      if (parts.length > 1 || parts[0]?.free !== true || parts[0].steps.length > 6) return [];
      const start = opening({ months, kind, ...(row.second === undefined ? {} : { second: row.second }) });
      return everyOrder(start, parts[0].steps, months, false).flatMap((e) => disagreements(e.state, handOver).map((d) => `${id} ${kind} ${e.order}: ${d}`));
    });
    expect(wrong).toEqual([]);
  });
});

/** The view without one of its marks. */
type Marks = Readonly<Record<string, (v: EmailCycleView) => unknown>>;
const without = <T extends object>(x: T, ...keys: string[]): unknown => Object.fromEntries(Object.entries(x).filter(([k]) => !keys.includes(k)));
const each = <K extends 'figuresShown' | 'refunds' | 'laterWords'>(field: K, key: string) => (v: EmailCycleView): unknown =>
  (v[field] === undefined ? v : { ...v, [field]: (v[field] as readonly object[]).map((x) => without(x, key)) });
const inAnswer = (key: string) => (v: EmailCycleView): unknown => (v.answered === undefined ? v : { ...v, answered: without(v.answered, key) });

const MARKS: Marks = {
  amountKind: (v) => without(v, 'amountKind'),
  figuresShown: (v) => ({ ...v, figuresShown: [] }),
  'figuresShown.own': each('figuresShown', 'own'),
  'figuresShown.sent': each('figuresShown', 'sent'),
  'figuresShown.undated': each('figuresShown', 'undated'),
  'figuresShown.again': each('figuresShown', 'again'),
  answered: (v) => without(v, 'answered'),
  'answered.least': inAnswer('least'),
  'answered.most': inAnswer('most'),
  refunds: (v) => without(v, 'refunds'),
  'refunds.moved': each('refunds', 'moved'),
  'refunds.older': each('refunds', 'older'),
  'refunds.shown': each('refunds', 'shown'),
  'refunds.endedOn': each('refunds', 'endedOn'),
  'refunds.number': each('refunds', 'number'),
  'refunds.either': each('refunds', 'either'),
  laterWords: (v) => without(v, 'laterWords'),
  'laterWords.exact': each('laterWords', 'exact'),
  'closed.asOf': (v) => (v.closed === undefined ? v : { ...v, closed: without(v.closed, 'asOf') }),
  needsPlacing: (v) => without(v, 'needsPlacing'),
  manualPayments: (v) => without(v, 'manualPayments'),
  withdrawnPayments: (v) => without(v, 'withdrawnPayments'),
  'emailPayments.markedFrom': (v) => ({ ...v, emailPayments: v.emailPayments.map((x) => without(x, 'markedFrom')) }),
  maybeOne: (v) => without(v, 'maybeOne'),
  'maybeOne.came': (v) => (v.maybeOne === undefined ? v : { ...v, maybeOne: v.maybeOne.map((x) => without(x, 'came')) }),
};

/** Marks that no history of (68) to (73) needs, each with one that does. */
const mailStates = (): EngineState[] => S87.flatMap((r) => mailStatesOf(r.events, 'F'));
const BESIDE: Readonly<Record<string, () => EngineState[]>> = {
  // The notice's day is more than five days before the autopay's, and the user marks the month on it.
  'emailPayments.markedFrom': () => mailStatesOf('S(K,Oct1,10000,pd 0); Sch(Oct12,10000,#S1,sent Oct5); Rc(Oct12,10000,#Q1); u=U(K,Oct5,10000)', 'F'),
  maybeOne: () => mailStates(),
  'maybeOne.came': () => mailStates(),
  'refunds.number': () => rowOf('58-13'),
  'refunds.either': () => rowOf('61-17'),
  'laterWords.exact': () => rowOf('65-07'),
  // The user says that the entry is another payment than the one BillTap counted: both count.
  manualPayments: () => statesFor('a=P(K,Oct5,10000); b=Un(K,Oct6,10000)'),
  // An entry marked as settling the bill settles it no more once a payment made before it was undone, or waits to be placed.
  withdrawnPayments: () => statesFor('a=P(K,Oct4,2000); b=Us(K,Oct5,8000); Undo(a,Oct6)'),
  needsPlacing: () => statesFor('a=P(N,Oct4,2000); b=Us(K,Oct5,8000)').slice(-1).map((s) => ({
    ...s, allocations: s.allocations.map((a) => ({ ...a, suspendedAt: '2026-10-06T15:00:00.000Z' })),
    host: s.host.map((b) => ({ ...b, occurrences: b.occurrences.map((o) => ({ ...o, state: 'open' as const })) })),
  })),
};
/**
 * No reading of a view needs these: the least and the most of an answer speak of the other months, which `cycleFacts` has
 * worked out by then, and a statement's closure that another reading would open is a balance (`closuresThatFall`). The
 * type requires them all the same.
 */
const READ_BY_THE_ENGINE_ALONE = ['answered.least', 'answered.most', 'closed.asOf'];

const statesFor = (events: string): EngineState[] => statesOf({ id: '', kind: 'F', row: { id: '', kinds: 'F', events, want: '' } });
const rowOf = (id: string): EngineState[] => S85.filter((r) => r.id === id).flatMap((row) => statesOf({ id, kind: 'F', row }));

describe('[logic] each mark of the hand-over left out in turn (B3)', () => {
  const states = cases.flatMap(statesOf);
  const missed = (mark: string, among: readonly EngineState[]): boolean =>
    among.some((s) => disagreements(s, (state, key) => (MARKS[mark] as Marks[string])(handOver(state, key)) as EmailCycleView).length > 0);
  it.each(Object.keys(MARKS))('%s', (mark) => {
    const here = !(mark in BESIDE) && !READ_BY_THE_ENGINE_ALONE.includes(mark);
    expect([mark, missed(mark, states)]).toEqual([mark, here]);
    if (mark in BESIDE) {
      const beside = (BESIDE[mark] as () => EngineState[])();
      expect(beside.flatMap((s) => disagreements(s, handOver))).toEqual([]);
      expect([mark, missed(mark, beside)]).toEqual([mark, true]);
    }
  });
});

// The compile-time check refuses a view without any of them: each line type-checks only while it does.
type Refused<T extends readonly false[]> = T;
type Lacks<K extends keyof EmailCycleView> = HoldsEveryFact<Omit<EmailCycleView, K>>;
type Listed = 'figuresShown' | 'refunds' | 'laterWords' | 'emailPayments' | 'maybeOne';
type EntryOf<K extends Listed> = NonNullable<EmailCycleView[K]>[number];
type LacksIn<K extends Listed, E extends keyof EntryOf<K>> =
  HoldsEveryFact<Omit<EmailCycleView, K> & { readonly [P in K]: readonly Omit<EntryOf<K>, E>[] }>;
type LacksWithin<K extends 'answered' | 'closed', E extends keyof NonNullable<EmailCycleView[K]>> =
  HoldsEveryFact<Omit<EmailCycleView, K> & { readonly [P in K]: Omit<NonNullable<EmailCycleView[K]>, E> }>;
export type EVERY_MARK_IS_REFUSED = Refused<[
  Lacks<'amountKind'>, Lacks<'figuresShown'>, Lacks<'answered'>, Lacks<'refunds'>, Lacks<'laterWords'>,
  Lacks<'maybeOne'>, LacksIn<'maybeOne', 'leave'>, LacksIn<'maybeOne', 'came'>, LacksIn<'emailPayments', 'markedFrom'>,
  Lacks<'closed'>, Lacks<'needsPlacing'>, Lacks<'manualPayments'>, Lacks<'withdrawnPayments'>,
  LacksIn<'figuresShown', 'asOf'>, LacksIn<'figuresShown', 'own'>, LacksIn<'figuresShown', 'sent'>, LacksIn<'figuresShown', 'undated'>,
  LacksIn<'figuresShown', 'again'>, LacksIn<'refunds', 'amountCents'>, LacksIn<'refunds', 'number'>, LacksIn<'refunds', 'either'>,
  LacksIn<'refunds', 'moved'>, LacksIn<'refunds', 'older'>, LacksIn<'refunds', 'shown'>, LacksIn<'refunds', 'endedOn'>,
  LacksIn<'laterWords', 'exact'>, LacksWithin<'answered', 'least'>, LacksWithin<'answered', 'most'>, LacksWithin<'closed', 'asOf'>,
]>;
