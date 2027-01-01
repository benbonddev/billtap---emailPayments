// C18-12: what each email's decision says and keeps, for the rows of S-83 and S-85 whose results state it: the rule, the
// events, the question and the records written (C12, "The question", "What stays", "The figures are kept"; REVIEW-C18-S5-A
// part 1, "Decisions to assert"). Every expectation is worked in the scenarios by hand; none comes from the engine.

import type { Change, DecisionProposal, EngineState } from '../types';
import type { CycleState } from '../../records/records';
import { combinedOf, otherMonthsOwe } from '../combine';
import { billOfState } from '../months';
import type { Bill } from '../months';
import { MAY, OCTOBER, figures, keyOf, lettersOf, monthsNamed, opening, playAsking, sectionsOf } from './balanceRows';
import type { Months, Played, Setting, Step } from './balanceRows';
import { applyChanges, cycleStateOrNew } from '../state';
import { addDays } from '../../core/civilDate';
import { only } from './fixturesA';

type Read = Played & { readonly step: Step };
interface Setup extends Partial<Pick<Setting, 'card' | 'second'>> { readonly kind?: string; readonly months?: Months; readonly open?: string }

/** The events in the order given, with what each did. */
function read(events: string, o: Setup = {}, from?: EngineState): Read[] {
  const kind = o.kind ?? 'F', months = o.months ?? monthsNamed(events, o.open);
  let state = from ?? opening({ months, kind, ...(o.card === undefined ? {} : { card: o.card }), ...(o.second === undefined ? {} : { second: o.second }) });
  return sectionsOf(events, kind).flatMap((s) => s.steps).map((step) => {
    const played = playAsking(state, step, months);
    state = played.state;
    return { ...played, step };
  });
}

/** A decision in one line: its rule, then its events and its cards. */
const said = (p: DecisionProposal): string => [p.ruleId, ...p.effects.map((e) => `${e.event} ${e.priority}`), ...p.cards.map((c) => (
  c.kind === 'balance_check' ? `asks ${c.wording.params['at_least']}..${c.wording.params['at_most']}` : c.kind))].join('; ');
const told = (r: Read): string => r.proposals.map(said).join(' + ');
const kinds = (r: Read): string[] => r.proposals.flatMap((p) => p.changes.map((c) => c.kind));
const changes = (r: Read, kind: Change['kind']): Change[] => r.proposals.flatMap((p) => p.changes.filter((c) => c.kind === kind));
const last = (rs: readonly Read[]): Read => rs[rs.length - 1] as Read;
const cycleOf = (r: Read, letter = 'K', months: Months = OCTOBER): CycleState => cycleStateOrNew(r.state, lettersOf(r.state, months).get(letter) as string);
const K = keyOf(OCTOBER, 'K');

const AB = 'A=P(K,10-10,5000); B=P(K,10-14,5000)';
const ABC = `${AB}; C=P(K,11-03,2000)`;
const TWICE = 'A=P(K,04-28,10000); B=P(K,05-06,10000)';
const O = 'S(K,10-01,10000); A=P(K,10-04,10000); S(K,10-05,11000)';
const S1 = 'S1; p1=P(K,Oct8,10000); p2=P(K,Oct12,10000)';
const NOVEMBER = 'NB(11-05)';
const CORRECT = 'R6.failed.correct; payment_corrected medium', REOPEN = 'R6.failed.reopen; payment_reopened high';
const back = (range: string): string => `R6.failed.reopen; payment_failed high; asks ${range}`;
const word = (rule: string, range: string): string => `${rule}; payment_needs_review medium; asks ${range}`;

describe('[logic] C18-12: the rule, the events and the question of a decision', () => {
  // What the last emails of the line say, in the order they are read.
  const rows: readonly [id: string, events: string, says: readonly string[], o?: Setup][] = [
    ['01-01, the $0.00 first', `${TWICE}; NB(05-10); R(A,05-20)`, ['R7.statement', back('0..10000')], { months: MAY }],
    ['01-01, the return first', `${TWICE}; R(A,05-20); NB(05-10)`, [CORRECT, word('R7.statement', '0..10000')], { months: MAY }],
    ['15-01, the $0.00 first', `${TWICE}; S(K,04-28,0); R(A,05-05)`, ['R7.statement', CORRECT], { months: MAY }],
    ['15-01, the return first', `${TWICE}; R(A,05-05); S(K,04-28,0)`, [CORRECT, 'R7.statement'], { months: MAY }],
    ['15-02, the $0.00 first', 'A=P(K,04-28,10000); B=P(K,05-06,15000); S(K,04-28,0); R(A,05-05)', ['R7.statement', CORRECT], { months: MAY }],
    ['18-11', 'S(K,10-01,10000); B=P(K,10-23,8500); PD(K,10-22,2000)', ['R6.open.alert; payment_failed high; asks 1500..2000']],
    ['28-01', `${AB}; C=P(K,10-18,2000); Ans(K,10-20,0); R(C,10-24); PD(K,10-17,2000)`, [CORRECT, 'R6.past_due.reopen; payment_reopened high; past_due_after_payments']],
    ['28-02', `${AB}; C=P(K,10-18,2000); NB(10-20); R(C,10-24); PD(K,10-17,2000)`, [back('0..2000'), 'R6.not_contradicted']],
    ['28-03', 'A=P(K,10-10,10000); S(K,09-25,10000); S(K,10-01,12000); S(K,10-01,12000)', ['R7.statement', 'R7.statement; payment_reopened high', 'R7.statement']],
    ['28-04', 'A=P(K,10-10,10000); S(K,09-25,10000); S(K,10-01,9000)', ['R7.statement', 'R7.statement']],
    ['28-05', 'A=P(K,10-10,10000); S(K,10-01,12000)', ['R7.statement']],
    ['29-03', 'A=P(K,10-12,10000); B=P(K,11-08,3000); NB(10-18); PD(K,11-06,3000); R(B,11-12); PD(K,11-03,2000)', ['R6.not_contradicted', REOPEN, 'R6.not_contradicted']],
    ['30-01', `${ABC}; S(K,09-25,10000); NB(11-11); R(C,11-15); R(A,11-16); PD(K,11-01,2000)`, ['R6.not_contradicted']],
    ['30-02', `${ABC}; S(K,09-25,10000); Ans(K,11-11,0); R(C,11-15); R(A,11-16); PD(K,11-01,2000)`, ['R6.open.alert; payment_failed high']],
    ['32-02', 'A=P(K,10-20,5000); B=P(K,10-23,8000); S(K,10-05,4000); NB(11-06); R(B,11-13); S(K,10-08,10000)', [back('0..8000'), 'R7.statement; asks 5000..8000']],
    ['35-03', 'A=P(K,10-01,6000); B=P(K,10-03,4000); C=P(K,10-13,4500); S(K,10-05,0); R(B,10-08); S(K,10-11,4500); R(C,10-29); S(K,10-15,0)',
      ['R7.statement', CORRECT, 'R7.statement', REOPEN, 'R7.statement']],
    ['36-06 and 50-05', 'S(K,09-25,10000); A=P(K,10-01,10000); S(K,10-05,10000)', [word('R7.statement', '0..10000')]],
    ['38-01', 'S(K,09-25,10000); A=P(K,10-01,6000); B=P(K,10-03,4000); S(K,10-11,4500)', ['R7.statement; payment_reopened high']],
    ['38-02', 'S(K,09-25,10000); A=P(K,10-01,6000); S(K,10-11,4500)', ['R7.statement']],
    ['38-03', 'A=P(K,10-01,6000); B=P(K,10-03,4000); S(K,10-11,4500)', [word('R7.statement', '0..4500')]],
    ['38-04', 'S(K,10-11,4500)', ['R7.statement']],
    ['40-01', 'A=P(K,10-03,4000); B=P(K,10-08,6000); S(K,10-01,10000); S(K,10-06,6000); Rs(B,10-13)', [REOPEN]],
    ['40-02', 'A=P(K,10-24,10000); PD(K,10-22,10000); Rs(A,10-30)', [REOPEN]],
    ['41-01', 'A=P(K,10-24,6000); PD(K,10-22,5000)', ['R6.open.alert; payment_failed high; asks 4000..5000']],
    ['41-05', 'A=P(K,10-24,6000); PD(K,10-22,5000); PD(K,10-23,3000)', ['R6.open.alert; payment_failed high; asks 4000..5000', 'R6.not_contradicted']],
    ['44-01', 'S(K,09-25,10000); A=P(K,10-01,4000); B=P(K,10-08,6000); S(K,10-09,6000)', [word('R7.statement', '0..6000')]],
    ['57-01', 'A=P(K,10-02,10000); S(K,10-01,10000); Sdue(K,10-10,10000)', ['R7.statement']],
    ['57-04', `${O}; S(K,10-12,11000)`, ['R7.statement']],
    ['57-12', 'A=P(K,10-04,10000); S(K,10-01,10000); S(K,10-09,3000); S(K,10-14,8000)', ['R7.statement']],
    ['58-01', `${S1}; C(Oct18,10000); R(p1,Oct22)`, ['R4.credit.ask; refund_matches', back('0..10000')]],
    ['58-04', `${S1}; R(p1,Oct22); C(Oct18,10000)`, [CORRECT, word('R4.credit.ask', '0..10000')]],
    ['58-05', `${S1}; R(p1,Oct22); C(Oct18,4000)`, [CORRECT, word('R4.credit.ignore', '0..4000')]],
    ['58-06', `${S1}; C(Oct18,10000)`, ['R4.credit.ask; refund_matches']],
    ['58-08', `${S1}; C(Oct18,4000)`, ['R4.credit.ignore']],
    ['58-09', `${S1}; R(p1,Oct22)`, [CORRECT]],
    ['58-14', 'S1; p=P(K,Oct8,13000); C(Oct18,3000); R(p,Oct22)', ['R6.failed.reopen; payment_reopened high; asks 10000..13000']],
    ['58-20', `${S1}; R(p1,Oct23); S(N,Oct20,0,pd 0)`, [CORRECT, word('R7.statement', '0..10000')]],
    ['58-25', `${S1}; S(N,Oct20,10000,pd 0); R(p1,Oct23); Ans(K,Oct25,0); R(p2,Oct27)`, [REOPEN]],
    ['59-11, the $0.00 first', 'p=P(K,Oct4,10000); Sdue(K,sent Oct8,0); R(p,Oct12)', [REOPEN]],
    ['59-11, the return first', 'p=P(K,Oct4,10000); R(p,Oct12); Sdue(K,sent Oct8,0)', [REOPEN, 'R7.statement']],
    ['59-12', 'p=P(K,Oct6,15000); q=P(K,Oct8,10000); R(p,Oct12)', [back('0..5000')]],
    ['60-06', 'S1; p=P(K,Oct2,10000); C(Oct4,4000)', ['R4.credit.ignore']],
    ['60-16', 'S1; p=P(K,Oct5,6000); q=P(K,Oct6,4000); C(Oct8,6000); R(q,Oct12)', ['R6.failed.reopen; payment_reopened high; asks 4000..10000']],
    ['61-24', 'S1; S(N,Nov4,10000,pd 10000); p=P(N,Nov9,10000); S(N,Nov10,10000,pd 0)', [word('R7.statement', '0..10000')]],
    ['62-08', `${S1}; R(p2,Oct16); S(N,Nov8,10000,pd 0)`, [CORRECT, 'R7.statement']],
    ['62-15', 'p=P(K,Sep20,10000); S(K,Oct1,10000,pd 0)', [word('R7.statement', '0..10000')], { open: 'M' }],
    ['63-08', `${S1}; R(p2,Oct16)`, [CORRECT]],
    ['67-01 and 67-03', 'S1; p=P(K,Oct2,10000); S(K,Oct8,10000); S(K,Oct14,10000)', [word('R7.statement', '0..10000'), 'R7.statement']],
    // October asks already, so it is open, by its higher figure.
    ['67-09', 'S1; p=P(K,Oct2,10000); S(K,Oct8,10000); R(p,Oct20)', ['R6.open.alert; payment_failed high; asks 10000..20000']],
    ['67-16', 'S1; s=P(K,Oct2,6000); S(K,Oct5,4000); q=P(K,Oct6,4000); Sdue(K,sent Oct12,10000)', [word('R7.statement', '0..10000')]],
    ['67-21', 'S1; p=P(K,Oct2,10000); S(K,Oct8,10000); Ans(K,Oct9,0); S(K,Oct14,10000)', ['R7.statement; payment_reopened high']],
    ['69-10', 'S1; p=P(K,Oct2,10000); C(Oct5,10000); Sdue(K,sent Oct8,10000)', [word('R7.statement', '0..10000')]],
  ];
  it.each(rows.map(([id, events, says, o = {}]) => ({ id, events, says, o })))('[C18-12 $id]', ({ events, says, o }) => {
    const emails = read(events, o).filter((r) => r.proposals.length > 0);
    expect(emails.slice(-says.length).map(told)).toEqual(says);
    // A second reason records the two figures of each question.
    for (const p of emails.flatMap((r) => r.proposals)) {
      const asked = p.cards.filter((c) => c.kind === 'balance_check').map((c) => c.wording.params);
      expect(p.reasons.filter((r) => r.code === 'balance_unconfirmed').map((r) => r.params)).toEqual(asked);
    }
  });

  it('[C18-12 50-01, 50-02] the return: what it ends, the card it leaves and the same return read again', () => {
    const steps = read('A=P(K,10-01,5000); B=P(K,10-09,5000); S(K,10-03,5000); NB(11-05); R(B,11-08); R(B,11-08)', { kind: 'V' });
    const [first, again] = steps.slice(-2) as [Read, Read], p = only(first.proposals);
    expect(said(p)).toBe(back('0..5000'));
    expect(kinds(first)).toEqual(expect.arrayContaining(['set_attempt_status', 'reverse_allocation']));
    expect(first.state.attempts.find((a) => a.id === 'B')).toMatchObject({ lifecycle: 'failed', endedOn: '2026-11-08' });
    expect(first.state.allocations.find((a) => a.attemptId === 'B')?.reversedAt).toBeDefined();
    const card = only(p.cards);
    expect(card).toMatchObject({ kind: 'balance_check', priority: 'high', verified: true, attempts: [{ id: 'B' }], amountCents: 5000, paidOn: '2026-10-09', occurrences: [K] });
    expect(card.actions.slice().sort()).toEqual(['balance_is', 'not_yet', 'still_paid']);
    expect([said(only(again.proposals)), again.asked]).toEqual(['R6.already_ended', []]);
    expect(figures(again.state, OCTOBER, ['K'])).toBe('K 0..5000');
  });

  it('[C18-12 49-05] a change made in BillTap that leaves the same two figures asks nothing, and one that leaves two asks', () => {
    const steps = read('A=P(K,10-01,5000); B=P(K,10-09,5000); S(K,10-03,5000); NB(11-05); R(B,11-08); Whole(K,11-09,5000)', { kind: 'V' });
    expect(steps.map((r) => r.asked.length)).toEqual([0, 0, 0, 0, 1, 0]);
    // 10-01: the second payment recorded last.
    const recorded = read('A=P(K,04-28,10000); NB(05-10); R(A,05-20); B=P(K,05-06,10000)', { months: MAY });
    expect(last(recorded).asked.map((q) => [q.atLeastCents, q.remainingCents])).toEqual([[0, 10000]]);
    expect(last(recorded).proposals).toEqual([]);
  });

  it('[C18-12 56-06] a return that shows only the day it was sent, a week after a statement that may count the payment', () => {
    const steps = read('A=P(K,09-28,10000); S(K,09-24,10000); S(K,10-05,12500); Rs(A,10-12)'), p = only(last(steps).proposals);
    expect([p.ruleId, p.outcome, p.cards.map((c) => c.kind), p.effects.map((e) => e.event)])
      .toEqual(['R6.date_unknown', 'reconcile', ['which_payment_failed'], ['payment_needs_review']]);
    expect([figures(last(steps).state, OCTOBER, ['K']), last(steps).state.attempts[0]?.lifecycle]).toEqual(['K 12500', 'accepted']);
    // The same after a first statement that nothing accounts for: $40 on a bill that varies may hold the $60 or not (rule 1).
    const first = read('A=P(K,09-28,6000); S(K,10-05,4000); Rs(A,10-12)', { kind: 'V' });
    expect([only(last(first).proposals).ruleId, figures(last(first).state, OCTOBER, ['K'])]).toEqual(['R6.date_unknown', 'K 0..4000']);
  });

  it('[C18-12 58-18] an unverified refund leaves nothing', () => {
    const end = last(read(`${S1}; Cu(Oct18,10000)`));
    expect([only(end.proposals).changes, cycleOf(end).credits]).toEqual([[], undefined]);
  });

  it('[C18-12 61-19, 61-20] a refund that two bills could own is noted on each and changes neither', () => {
    const base = 'S(K,Oct1,10000); S(B:K,Oct1,10000); a=P(K,Oct4,10000); b=P(K,Oct6,10000)';
    const noted = (r: Read): unknown[] => changes(r, 'note_credit').map((c) => (c.kind === 'note_credit' ? [c.occurrence.split('@')[0], c.on, c.amountCents, c.shared] : c));
    const both = [['bill85', '2026-10-10', 10000, true], ['bill85b', '2026-10-10', 10000, true]];
    const first = read(`${base}; C2(Oct10,10000); R(a,Oct14)`, { second: true }).slice(-2) as [Read, Read];
    expect([told(first[0]), told(first[1])]).toEqual(['R4.credit.ignore', back('0..10000')]);
    expect(noted(first[0])).toEqual(both);
    const later = last(read(`${base}; R(a,Oct14); C2(Oct10,10000)`, { second: true }));
    expect([told(later), noted(later)]).toEqual([word('R4.credit.ignore', '0..10000'), both]);
    expect(kinds(later)).toEqual(['note_credit', 'note_credit']);
    expect(only(only(later.proposals).cards).occurrences).toEqual([K]);
  });

  it('[C18-12 70-01, 70-02] an answer about one month asks about the next, which had its extra money', () => {
    const steps = read('S1; a=P(K,Oct5,10000); b=P(K,Oct12,10000); S(N,Nov1,0); R(b,Nov10); Ans(K,Nov14,0)');
    expect(steps.slice(-2).map((r) => r.asked.map((q) => [q.occurrence, q.atLeastCents, q.remainingCents]))).toEqual([[[K, 0, 10000]], [[keyOf(OCTOBER, 'N'), 0, 10000]]]);
    expect(told(steps[steps.length - 2] as Read)).toBe(back('0..10000'));
    expect(figures(last(steps).state, OCTOBER, ['K', 'N'])).toBe('K 0; N 0..10000');
  });

  it('[MN-13] a refund by itself writes one note and nothing else', () => {
    for (const events of [`${S1}; C(Oct18,10000)`, `${S1}; C(Oct18,4000)`, 'S1; p=P(K,Oct2,10000); C(Oct4,4000)', `${S1}; R(p1,Oct22); C(Oct18,4000)`]) {
      expect(kinds(last(read(events)))).toEqual(['note_credit']);
    }
  });
});

describe('[logic] C18-12: what a cycle keeps of the figures it was given', () => {
  const card = { kind: 'F8000', card: 'minimum_due' as const };
  const bothOrders = (a: string, b: string): string[] => [`${a}; ${b}`, `${b}; ${a}`];

  it('[C18-12 01-01] a later bill\'s $0.00 is kept as the balance, and closes nothing that payments settle', () => {
    for (const events of [`${TWICE}; NB(05-10); R(A,05-20)`, `${TWICE}; R(A,05-20); NB(05-10)`]) {
      const cs = cycleOf(last(read(events, { months: MAY })), 'K', MAY);
      expect([cs.balanceAssertion?.amountCents, cs.balanceAssertion?.statementDate, cs.closedBy]).toEqual([0, '2026-05-10', undefined]);
    }
  });

  it('[C18-12 15-01] a payment that the month\'s own $0.00 reflected comes back: the closure falls and the $0.00 stays', () => {
    for (const events of [`${TWICE}; S(K,04-28,0); R(A,05-05)`, `${TWICE}; R(A,05-05); S(K,04-28,0)`]) {
      const end = last(read(events, { months: MAY })), cs = cycleOf(end, 'K', MAY);
      expect([cs.balanceAssertion?.amountCents, cs.balanceAssertion?.statementDate, cs.closedBy, cs.ownStated ?? [cs.expected?.amountCents, cs.statementDate]])
        .toEqual([0, '2026-04-28', undefined, [0, '2026-04-28']]);
      expect(combinedOf(cs.occurrence, end.state)).toMatchObject({ remainingCents: 0, settled: true, basis: 'balance' });
    }
  });

  it('[C18-12 21-10, 21-11, 21-12] the amount and the minimum each follow the newest statement that gives one', () => {
    const older = 'Scard(K,04-05,12000,2500)';
    const given = (newer: string): unknown[] => bothOrders(older, newer).map((e) => {
      const cs = cycleOf(last(read(e, { ...card, months: MAY })), 'K', MAY);
      return [cs.expected?.amountCents, cs.minimumDue?.amountCents];
    });
    expect(given('Scard(K,04-10,15000,3500)')).toEqual([[3500, 3500], [3500, 3500]]);
    expect(given('Scard(K,04-10,15000)')).toEqual([[15000, 2500], [15000, 2500]]);
    // A minimum of $0.00 stands. What the expected amount is then is not settled, only that no order decides it.
    const [a, b] = given('Scard(K,04-10,15000,0)') as [[number, number], [number, number]];
    expect([a[1], b[1], a[0]]).toEqual([0, 0, b[0]]);
  });

  it('[C18-12 21-13] the user\'s whole bill answers a statement that is read again', () => {
    const cs = cycleOf(last(read('S(K,04-10,9000); Whole(K,04-12,12000); S(K,04-10,9000)', { months: MAY })), 'K', MAY);
    expect(cs.settledAmount?.amountCents).toBe(12000);
  });

  it('[C18-12 21-14] an older statement read late adds its figure to the kept ones and moves nothing', () => {
    const [before, after] = read('S(K,04-10,15000); S(K,04-05,9000)', { months: MAY }) as [Read, Read];
    expect(only(after.proposals).changes).toEqual([{ kind: 'note_stated', occurrence: keyOf(MAY, 'K'), amountCents: 9000, statementDate: '2026-04-05' }]);
    const [was, is] = [cycleOf(before, 'K', MAY), cycleOf(after, 'K', MAY)];
    expect([is.expected, is.statementDate, is.balanceAssertion, is.dueDate]).toEqual([was.expected, was.statementDate, was.balanceAssertion, was.dueDate]);
    expect([is.expected?.amountCents, is.statementDate]).toEqual([15000, '2026-04-10']);
  });

  it('[C18-12 21-23, 21-24, 21-24b] an email that prints no date is placed by the day it was sent, or not at all', () => {
    const given = (other: string): unknown[] => bothOrders('S(K,04-20,10000)', other).map((e) => cycleOf(last(read(e, { months: MAY })), 'K', MAY).expected?.amountCents);
    expect(given('Snd(04-15,9500)')).toEqual([10000, 10000]);
    expect(given('Snd(04-25,9500)')).toEqual([9500, 9500]);
    expect(given('Sdue!(K,9500)')).toEqual([10000, 10000]);
  });

  it('[C18-12 24-07, 24-08, 24-09, 24-10] each past-due amount is kept once, with its day, and moves with the occurrence', () => {
    const owed = (r: Read): unknown => cycleOf(r).shownOwed;
    // November's bill of Nov 5 shows nothing past due: its $0.00 is kept with its day too.
    const N = { amountCents: 2000, asOf: '2026-11-01' }, clear = { amountCents: 0, asOf: '2026-11-05' };
    expect(owed(last(read(`${ABC}; PD(K,11-01,2000); PD(K,11-01,2000); ${NOVEMBER}; R(C,11-08)`)))).toEqual([N, clear]);
    expect(owed(last(read(`${ABC}; Snd(11-01,pd 2000); ${NOVEMBER}; R(C,11-08)`)))).toEqual([{ ...N, sent: true, undated: true }, clear]);
    const moved = last(read('PD(K,11-01,2000); Repl(K,10-16)'));
    expect([owed(moved), figures(moved.state, OCTOBER, ['K'])]).toEqual([[N], 'K 2000']);
    // The occurrence that replaces it already holds one of its own.
    const held = last(read(`${ABC}; PD(K,11-01,2000)`)).state, next = 'bill85@2026-10-16', one = { amountCents: 1500, asOf: '2026-10-30' };
    const own: CycleState = { ...cycleStateOrNew(held, K), occurrence: next, dueDate: '2026-10-16', shownOwed: [one] };
    const { balanceAssertion: _none, ...bare } = own;
    const joined = last(read(`Repl(K,10-16); ${NOVEMBER}; R(C,11-08)`, { months: OCTOBER }, { ...held, cycles: [...held.cycles, bare] }));
    expect([owed(joined), figures(joined.state, OCTOBER, ['K'])]).toEqual([[one, N, clear], 'K 2000']);
  });

  describe('[DD-09] an occurrence that is replaced, where the one that replaces it has read emails of its own', () => {
    const next = 'bill85@2026-10-16', moved: Months = { K: '2026-10-16', N: '2026-11-15' };
    const theirs = (state: EngineState): CycleState => cycleStateOrNew(state, next);
    /** What the emails leave, read in the order given on the occurrence that replaces the other. */
    const direct = (events: string, o: Setup): CycleState => theirs(last(read(events, { ...o, months: moved })).state);
    /** The same with some read on the replaced occurrence and some on the other, and then the move. */
    const joined = (old: string, held: string, o: Setup): CycleState => {
      const before = last(read(old, o)).state, there = last(read(held, { ...o, months: moved })).state;
      return theirs(last(read('Repl(K,10-16)', o, { ...before, cycles: [...before.cycles.filter((c) => c.occurrence !== next), theirs(there)] })).state);
    };
    const kept = ({ statementDate, expected, minimumDue, ownStated: set, shownOwed }: CycleState): unknown => ({ statementDate, expected, minimumDue, ownStated: set, shownOwed });
    const cards: Setup = { card: 'statement_balance' };
    const rows: readonly [id: string, one: string, other: string, amount: number, o?: Setup][] = [
      ['one statement each', 'S(K,Oct1,10000)', 'S(K,Oct5,15000)', 15000],
      ['two and one', 'S(K,Sep28,9000); S(K,Oct1,10000)', 'S(K,Oct5,15000)', 15000],
      ['one and two', 'S(K,Oct1,10000)', 'S(K,Oct5,15000); S(K,Oct7,20000)', 20000],
      ['a lower one last', 'S(K,Oct1,15000)', 'S(K,Oct5,9000)', 9000],
      ['two of one day', 'S(K,Oct5,10000)', 'S(K,Oct5,15000)', 15000],
      ['the same statement on both', 'S(K,Oct1,10000)', 'S(K,Oct1,10000)', 10000],
      ['one with only a due date', 'S(K,Oct1,10000)', 'Sdue(K,sent Oct5,15000)', 15000],
      ['one with no date at all', 'S(K,Oct1,10000)', 'Snd(Oct5,15000)', 15000],
      ['a reminder dated by its sending', 'S(K,Oct1,10000); S(K,Oct3,8000)', 'Ssent(K,Oct5,10000)', 10000],
      ['an amount and a later $0.00', 'S(K,Oct1,10000)', 'S(K,Oct5,0)', 10000],
      ['only marked ones', 'Snd(Oct3,10000)', 'Sdue(K,sent Oct5,15000)', 15000],
      ['a minimum on the older', 'Scard(K,Oct1,12000,2500)', 'Scard(K,Oct5,15000)', 15000, cards],
      ['a minimum on each', 'Scard(K,Oct1,12000,2500)', 'Scard(K,Oct5,15000,3500)', 15000, cards],
    ];
    it.each(rows.flatMap(([id, one, other, amount, o = {}]) => ['F', 'V'].map((kind) => ({ id, one, other, amount, o: { ...o, kind }, kind }))))(
      '$id, $kind: the move leaves what the same emails leave read on it, whichever holds which', ({ one, other, amount, o }) => {
        const want = kept(direct(`${one}; ${other}`, o));
        expect(want).toMatchObject({ expected: { amountCents: amount } });
        expect(kept(direct(`${other}; ${one}`, o))).toEqual(want);
        expect(kept(joined(one, other, o))).toEqual(want);
        expect(kept(joined(other, one, o))).toEqual(want);
      });
    it('owes the newest amount after the move, also where the replaced one held an older one', () => {
      for (const [old, held] of [['S(K,Oct1,10000)', 'S(K,Oct5,15000)'], ['S(K,Oct5,15000)', 'S(K,Oct1,10000)']] as const) {
        for (const kind of ['F', 'V']) {
          const before = last(read(old, { kind })).state, there = last(read(held, { kind, months: moved })).state;
          const end = last(read('Repl(K,10-16)', { kind }, { ...before, cycles: [...before.cycles, theirs(there)] }));
          expect(figures(end.state, OCTOBER, ['K'])).toBe('K 15000');
        }
      }
    });
  });

  it('[C18-12 18-11, 41-01, 41-02, 41-05, 28-01, 28-02, 29-03, 30-01, 30-02] a notice that lowers nothing only leaves its figure', () => {
    const notices: [events: string, on: string, cents: number, o?: Setup][] = [
      ['S(K,10-01,10000); B=P(K,10-23,8500); PD(K,10-22,2000)', '2026-10-22', 2000], ['A=P(K,10-24,6000); PD(K,10-22,5000)', '2026-10-22', 5000],
      ['A=P(K,10-24,6000); PD(K,10-22,5000); PD(K,10-23,3000)', '2026-10-23', 3000],
      [`${AB}; C=P(K,10-18,2000); Ans(K,10-20,0); R(C,10-24); PD(K,10-17,2000)`, '2026-10-17', 2000],
      [`${AB}; C=P(K,10-18,2000); NB(10-20); R(C,10-24); PD(K,10-17,2000)`, '2026-10-17', 2000],
      ['A=P(K,10-12,10000); B=P(K,11-08,3000); NB(10-18); PD(K,11-06,3000); R(B,11-12); PD(K,11-03,2000)', '2026-11-03', 2000],
      [`${ABC}; S(K,09-25,10000); NB(11-11); R(C,11-15); R(A,11-16); PD(K,11-01,2000)`, '2026-11-01', 2000],
      [`${ABC}; S(K,09-25,10000); Ans(K,11-11,0); R(C,11-15); R(A,11-16); PD(K,11-01,2000)`, '2026-11-01', 2000],
    ];
    for (const [events, statementDate, amountCents, o] of notices) {
      expect({ events, changes: only(last(read(events, o)).proposals).changes }).toEqual({ events, changes: [{ kind: 'note_owed', occurrence: K, amountCents, statementDate }] });
    }
    const target = { kind: 'V100000', card: 'statement_balance' as const };
    const before = last(read('Scard(K,09-25,100000); A=P(K,10-24,30000); H=Sched(K,10-24,70000 on 10-28)', target)).state;
    const holding = { ...before, cycles: before.cycles.map((c) => (c.occurrence === K ? { ...c, holdEndsAt: '2026-10-30T15:00:00.000Z', backupReminderAt: '2026-10-29T15:00:00.000Z' } : c)) };
    const notice = last(read('PD(K,10-22,2500)', { ...target, months: OCTOBER }, holding));
    expect([told(notice), only(notice.proposals).changes]).toEqual(['R6.not_contradicted', [{ kind: 'note_owed', occurrence: K, amountCents: 2500, statementDate: '2026-10-22' }]]);
    expect(cycleOf(notice)).toMatchObject({ holdEndsAt: '2026-10-30T15:00:00.000Z', backupReminderAt: '2026-10-29T15:00:00.000Z' });
    expect([holding, notice.state].map((s) => figures(s, OCTOBER, ['K']))).toEqual(['K 70000', 'K 70000']);
  });

  it('[C18-12 56-13 to 56-23] a statement that prints only its due date: its figure on the day it was sent, and nothing else', () => {
    const rows: [events: string, sent: string, cents: number][] = [
      ['A=P(K,10-04,10000); S(K,10-02,10000); Sdue(K,10-10,3000)', '2026-10-10', 3000], ['A=P(K,10-04,10000); S(K,10-02,10000); Sdue(K,10-10,15000)', '2026-10-10', 15000],
      ['A=P(K,10-10,4000); Sdue(K,10-05,10000); Sdue(K,10-13,6000)', '2026-10-13', 6000], ['A=P(K,10-07,10000); Sdue(K,10-05,10000); Sdue(K,10-13,3000)', '2026-10-13', 3000],
      ['A=P(K,10-10,4000); Sdue(K,10-05,10000)', '2026-10-05', 10000], ['A=P(K,10-02,10000); S(K,10-01,10000); S(K,10-08,0); Sdue(K,10-12,3000)', '2026-10-12', 3000],
      [`${O}; Ans(K,10-09,0); Sdue(K,10-12,3000)`, '2026-10-12', 3000], [`${O}; Ans(K,10-09,1000); Sdue(K,10-12,3000)`, '2026-10-12', 3000],
    ];
    for (const [events, figuresAsOf, cents] of rows) {
      const end = last(read(events));
      const [stated] = changes(end, 'apply_statement');
      expect({ events, stated }).toMatchObject({ events, stated: { figuresAsOf, figuresSent: true, expected: { amountCents: cents } } });
      expect(stated).not.toHaveProperty('statementDate');
      expect({ events, others: kinds(end).filter((k) => !['apply_statement', 'clear_closure'].includes(k)) }).toEqual({ events, others: [] });
    }
    // Read before the dated statement that it is older than, it gives only a figure.
    const late = last(read('S(K,10-12,8000); Sdue(K,10-10,3000)'));
    expect(only(late.proposals).changes).toEqual([{ kind: 'note_stated', occurrence: K, amountCents: 3000, statementDate: '2026-10-10', sent: true }]);
    // With no day it was sent there is no day to place it by.
    const unplaced = last(read('A=P(K,10-04,10000); S(K,10-02,10000); Sdue!(K,3000)'));
    expect(kinds(unplaced).filter((k) => ['set_balance_assertion', 'set_closure', 'clear_closure'].includes(k))).toEqual([]);
    expect([unplaced.state.attempts[0]?.lifecycle, unplaced.state.cycles.filter((c) => c.closedBy !== undefined)]).toEqual(['accepted', []]);
  });

  it('[C18-12 67-05, 67-06, 67-30] an amount given twice for one day is kept once, and a printed date takes the sent one\'s place', () => {
    const S2 = 'S1; p=P(K,Oct2,10000)', one = { amountCents: 10000, asOf: '2026-10-01' };
    for (const events of [`${S2}; Sdue(K,sent Oct8,10000); S(K,Oct8,10000)`, `${S2}; S(K,Oct8,10000); Sdue(K,sent Oct8,10000)`]) {
      expect(cycleOf(last(read(events))).ownStated).toEqual([one, { ...one, asOf: '2026-10-08' }]);
    }
    const again = read(`${S2}; S(K,Oct1,10000)`).slice(-2) as [Read, Read];
    expect(cycleOf(again[1])).toEqual(cycleOf(again[0]));
    const sent = last(read('Sdue(K,sent Oct8,10000)'));
    expect(changes(sent, 'apply_statement')).toMatchObject([{ figuresAsOf: '2026-10-08', figuresSent: true }]);
    expect(cycleOf(sent).ownStated).toEqual([{ amountCents: 10000, asOf: '2026-10-08', sent: true }]);
    const [none] = changes(last(read('Sdue!(K,10000)')), 'apply_statement');
    expect(Object.keys(none as object).filter((k) => k.startsWith('figures'))).toEqual([]);
  });

  it('[C18-12 34-05, 34-07, 34-08] a closure stands only while no payment it reflected has ended', () => {
    const closed = (events: string, kind = 'F'): unknown => {
      const end = last(read(events, { kind }));
      return [figures(end.state, OCTOBER, ['K']), cycleOf(end).closedBy];
    };
    const paid = 'a=P(K,Oct1,10000); b=P(K,Oct6,10000); S(K,Oct9,0); R(a,Oct14)';
    expect([closed(paid), closed(paid, 'V')]).toEqual([['K 0', undefined], ['K 0..10000', undefined]]);
    expect(closed('a=P(K,Oct1,10000); S(K,Oct9,0); c=P(K,Oct16,10000); R(c,Oct18)')).toEqual(['K 0', 'nothing_due']);
    expect(closed('a=P(K,Oct1,10000); S(K,Oct9,0); Undo(a,Oct15)')).toEqual(['K 0', 'nothing_due']);
  });

  it('[C18-12 69-02] the figures are the same once the state has been stored and read back', () => {
    const end = last(read('p=P(K,Sep28,10000); S(K,Oct1,10000,pd 0); n=P(N,Oct29,10000); S(N,Nov1,10000,pd 0)', { open: 'M' }));
    const months = monthsNamed('', 'M'), again = JSON.parse(JSON.stringify(end.state)) as EngineState;
    expect([figures(end.state, months, ['M', 'K', 'N']), figures(again, months, ['M', 'K', 'N'])]).toEqual(Array(2).fill('M 0; K 0; N 0..10000'));
  });
});

describe('[logic] C18-12: the other months a question names (C12, "It asks for everything the biller shows")', () => {
  const [M, N] = ['2026-09-15', '2026-11-15'].map((d) => `bill85@${d}`) as [string, string];
  const A12 = 'a=P(K,Oct5,10000); b=P(K,Oct12,10000)';
  const K1 = 'S(K,Oct1,6000); p=P(K,Oct10,6000); S(N,Nov1,15000,pd 0); q=P(K,Nov2,6000); S(N,Nov8,9000,pd 0); R(q,Nov12)', six = { kind: 'F6000' };
  const rows: [id: string, events: string, about: string, today: string, want: unknown[], o?: Setup][] = [
    ['62-19', K1, 'K', '2026-11-12', [{ occurrence: N, remainingCents: 9000 }], six],
    ['62-20', K1, 'K', '2026-11-12', [{ occurrence: N, remainingCents: 9000 }], { ...six, open: 'Z' }],
    ['62-21', `m=P(M,Sep5,6000); ${K1}`, 'K', '2026-11-12', [{ occurrence: N, remainingCents: 9000 }], six],
    ['62-22', `S1; ${A12}; R(b,Nov20)`, 'K', '2026-11-20', [{ occurrence: M, unread: true }, { occurrence: N, unread: true }], { kind: 'V', open: 'M' }],
    ['62-23, before K is due', 'S1; a=P(K,Oct5,10000)', 'K', '2026-10-14', []],
    ['62-23, after', 'S1; a=P(K,Oct5,10000)', 'K', '2026-10-20', [{ occurrence: N, remainingCents: 10000, unread: true }]],
    ['64-09', 'S1; S(N,Nov4,10000,pd 10000); p=P(N,Nov9,6000); S(N,Nov10,10000,pd 4000)', 'N', '2026-11-10', [{ occurrence: K, remainingCents: 4000 }]],
    ['64-10', 'S1; a=P(K,Oct12,10000); S(N,Nov1,10000); b=P(K,Nov3,13000); R(a,Nov12)', 'K', '2026-11-12', [{ occurrence: N, remainingCents: 10000 }]],
    ['65-11 F', `S1; ${A12}; C(Oct20,10000); R(b,Nov10)`, 'K', '2026-11-11', [{ occurrence: N, remainingCents: 10000, unread: true }]],
    ['65-11 V', `S1; ${A12}; C(Oct20,10000); R(b,Nov10)`, 'K', '2026-11-11', [{ occurrence: N, unread: true }], { kind: 'V' }],
    ['65-11, on the due date', `S1; ${A12}`, 'K', '2026-10-15', []],
    ['68-14', 'S1; S(N,Nov4,10000,pd 11000); n=P(N,Nov5,10000); PD(K,Nov9,1000); R(n,Nov12)', 'N', '2026-11-12', [{ occurrence: K, remainingCents: 11000, atLeastCents: 1000 }]],
  ];
  it.each(rows.map(([id, events, about, today, want, o = {}]) => ({ id, events, about, today, want, o })))('[C18-12 $id]', ({ events, about, today, want, o }) => {
    const months = monthsNamed(events, o.open), { state } = last(read(events, o));
    expect(otherMonthsOwe(keyOf(months, about), state, today)).toEqual(want);
  });
});

describe('[logic] C18-12: the same message twice', () => {
  // Each read once, then the last email again: no month's figures move, nothing is asked and nobody is told.
  const histories: [id: string, events: string, o?: Setup][] = [
    ['58-01', `${S1}; C#77(Oct18,10000); R(p1,Oct22)`], ['58-13, the refund', `${S1}; R(p1,Oct22); C#77(Oct18,4000)`],
    ['01-01, the $0.00', `${TWICE}; R(A,05-20); NB(05-10)`, { months: MAY }], ['41-01, the notice', 'A=P(K,10-24,6000); PD(K,10-22,5000)'],
    ['67-01, the statement', 'S1; p=P(K,Oct2,10000); S(K,Oct8,10000)'], ['67-16, a due date only', 'S1; s=P(K,Oct2,6000); S(K,Oct5,4000); q=P(K,Oct6,4000); Sdue(K,sent Oct12,10000)'],
    ['61-24, two months', 'S1; S(N,Nov4,10000,pd 10000); p=P(N,Nov9,10000); S(N,Nov10,10000,pd 0)'], ['73-12, no date at all', 'S1; k=P(K,Oct5,10000); R(k,Oct20); Snd(Oct20,10000,pd 0)'],
  ];
  it.each(histories.map(([id, events, o = {}]) => ({ id, events, o })))('[C18-12 $id]', ({ events, o }) => {
    const months = o.months ?? monthsNamed(events), before = last(read(events, o));
    const letters = Object.keys(months);
    const again = playAsking(before.state, before.step, months);
    expect(figures(again.state, months, letters)).toBe(figures(before.state, months, letters));
    expect([again.asked, again.proposals.flatMap((p) => p.cards.filter((c) => c.kind === 'balance_check'))]).toEqual([[], []]);
    expect(again.proposals.flatMap((p) => p.effects.map((e) => e.event)).filter((e) => e !== 'payment_failed')).toEqual([]);
  });
});

describe('[logic] C18-12: what is pinned though it is not right', () => {
  it('[C18-12 60-37] money carried in beside the figure: November\'s higher figure', () => {
    // On the fixed bill whether November also has 7000 is not settled; its higher figure and October's question are.
    const end = last(read('S1; a=P(K,Oct26,11000); S(N,Nov1,8000); R(a,Nov12)'));
    expect(figures(end.state, OCTOBER, ['K'])).toBe('K 10000..11000');
    expect(combinedOf(keyOf(OCTOBER, 'N'), end.state)).toMatchObject({ remainingCents: 8000, settled: false });
    expect(end.state.attempts.map((x) => x.lifecycle)).toEqual(['failed']);
  });
  it('[C18-12 63-04a] on a bill that varies: October\'s lower figure, and every other payment as it was', () => {
    for (const p of ['a', 'b']) {
      const { state } = last(read(`S1; m=P(M,Oct5,10000); a=P(K,Oct5,10000); b=P(K,Oct6,10000); R(${p},Oct20)`, { kind: 'V' }));
      const c = combinedOf(K, state);
      expect(c?.atLeastCents ?? c?.remainingCents).toBe(0);
      expect(state.attempts.map((x) => [x.id, x.lifecycle])).toEqual(['a', 'b', 'm'].map((id) => [id, id === p ? 'failed' : 'accepted']));
    }
  });
});

describe('[logic] C18-12: the work does not grow with every month the user has answered', () => {
  /** A weekly bill of $100: each week billed, asked about at $100 and answered "Nothing due" on its due date. */
  function answered(weeks: number): EngineState {
    const months: Months = Object.fromEntries(Array.from({ length: weeks }, (_, n) => [`W${n}`, addDays('2026-01-08', 7 * n)]));
    return applyChanges(opening({ months, kind: 'F' }), Object.values(months).flatMap((due): Change[] => [
      { kind: 'apply_statement', occurrence: `bill85@${due}`, statementDate: addDays(due as string, -6), expected: { amountCents: 10000, basis: 'statement' } },
      { kind: 'answer_balance', occurrence: `bill85@${due}`, amountCents: 0, on: due as string, counted: [], read: [], most: 10000 },
    ]), 0);
  }
  /** Every bill that working one out has made, itself among them. */
  function made(bill: Bill, seen = new Set<Bill>()): Set<Bill> {
    if (seen.has(bill)) return seen;
    seen.add(bill);
    for (const b of bill.forAnswers.values()) made(b, seen);
    return seen;
  }
  it.each([8, 24])('%i answered months: the bill is worked out once for each day of an answer', (weeks) => {
    const state = answered(weeks), keys = state.host.flatMap((b) => b.occurrences.map((o) => o.key));
    const started = process.hrtime.bigint();
    expect(keys.map((key) => combinedOf(key, state)?.remainingCents)).toEqual(keys.map(() => 0));
    const bill = billOfState(state, 'bill85');
    expect(bill.months.filter((m) => m.month.answer !== undefined)).toHaveLength(weeks);
    expect(made(bill).size).toBeLessThanOrEqual(weeks + 1);
    // Seconds on any machine; hours, were each answer to double the work.
    expect(Number(process.hrtime.bigint() - started) / 1e9).toBeLessThan(30);
  });
});
