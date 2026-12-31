// Group B scenarios S-62 to S-64: DD-09 displacement (`displace`; C4a "Displacement"; S3 notes section 7 and A6).
// Every expected value is the settled scenario's (items/FEAT-001-S3/scenarios/S-62.md to S-64.md); orders the
// scenarios removed, the instant written, holds on a moved cycle (OP-6) and a moved key's `displacedAt` are not
// asserted.

import { cycleFacts } from '../combine';
import type { EmailCycleFacts } from '../combine';
import { displace } from '../displace';
import type { DisplaceInput, DisplacementPlan, DisplacementProposal } from '../displace';
import { applyChanges } from '../state';
import type { EngineState } from '../types';
import type { HostBill, HostOccurrence } from '../../ports/host';
import type { Allocation, CycleState } from '../../records/records';
import {
  BILL_A, O1, allocation, attempt, combineView, cycleState, expectFigures, hostBill, hostOccurrenceOf, occurrence, sorted,
} from './fixturesB';

const O3 = 'bill-A@2026-11-12';
const CS2 = 'bill-A@2026-11-10';
const TODAY = '2026-10-20';
const RUN_AT = '2026-10-20T16:00:00.000Z';
const WINDOW = { from: '2026-09-15', through: '2026-11-19' };
const EXPECTED_D9 = { amountCents: 10000, basis: 'statement' as const, decisionId: 'd-9' };

/** The watch read: O1 and O3 of bill-A (S-62), with any extra occurrences. */
function read(o: { o3?: Partial<HostOccurrence>; extra?: readonly HostOccurrence[]; status?: HostBill['status'] } = {}): HostBill {
  return hostBill([
    occurrence(O1, { owedCents: 10000, remainingCents: 10000 }),
    occurrence(O3, { owedCents: 10000, remainingCents: 10000, ...o.o3 }),
    ...(o.extra ?? []),
  ], { status: o.status ?? 'active' });
}

const att1 = () => attempt('att-1', 6000, '2026-10-18');
const att2 = () => attempt('att-2', 2000, '2026-10-19');
const cs1 = () => cycleState(O1);
const cs2 = (key = CS2, o: Partial<CycleState> = {}) => cycleState(key, {
  expected: EXPECTED_D9, holdEndsAt: '2026-11-11T05:00:00.000Z', backupReminderAt: '2026-11-11T17:00:00.000Z', ...o,
});

function input(o: Partial<DisplaceInput> & Pick<DisplaceInput, 'cycles' | 'allocations' | 'attempts' | 'watchRead'>): DisplaceInput {
  return { window: WINDOW, today: TODAY, now: RUN_AT, ...o };
}

/** S-62's input; `watchRead` replaced for S-63. */
function s62(watchRead: HostBill = read()): DisplaceInput {
  return input({
    cycles: [cs1(), cs2()],
    attempts: [att1(), att2()],
    allocations: [allocation('al-1', 'att-1', CS2, 6000), allocation('al-2', 'att-2', CS2, 2000)],
    watchRead: [watchRead],
  });
}

function stateOf(i: DisplaceInput): EngineState {
  return { bindings: [], host: i.watchRead, cycles: i.cycles, attempts: i.attempts, allocations: i.allocations, overlays: [], pending: [] };
}

function applyPlan(i: DisplaceInput, plan: DisplacementPlan): EngineState {
  let state = stateOf(i);
  plan.proposals.forEach((p, n) => { state = applyChanges(state, p.changes, n); });
  plan.moves.forEach((m, n) => { state = applyChanges(state, m.changes, plan.proposals.length + n); });
  return state;
}

function proposalFor(plan: DisplacementPlan, attemptId: string): DisplacementProposal {
  const found = plan.proposals.filter((p) => p.subject.kind === 'cycle' && p.subject.attemptId === attemptId);
  expect(found).toHaveLength(1);
  const p = found[0];
  if (p === undefined) throw new Error(`no proposal for ${attemptId}`);
  return p;
}

const suspended = (p: DisplacementProposal) =>
  sorted(p.changes.flatMap((c) => (c.kind === 'suspend_allocation' ? [c.allocationId] : [])));
const carriesEndAndMark = (p: DisplacementProposal, key: string) =>
  p.changes.some((c) => c.kind === 'end_hold' && c.occurrence === key) &&
  p.changes.some((c) => c.kind === 'set_displaced' && c.occurrence === key);
const allocationById = (s: EngineState, id: string): Allocation | undefined => s.allocations.find((a) => a.id === id);

describe('[logic] S-62 DD-09 displacement without replaces: suspended allocations, one picker per payment', () => {
  it('[S-62][DD-09] CS2 is displaced and CS1 is not: one proposal per payment on CS2, no moves', () => {
    const plan = displace(s62());
    expect(plan.moves).toEqual([]);
    expect(plan.proposals).toHaveLength(2);
    expect(proposalFor(plan, 'att-1').subject).toEqual({ kind: 'cycle', occurrence: CS2, prompt: 'displaced_payment', attemptId: 'att-1' });
    expect(proposalFor(plan, 'att-2').subject).toEqual({ kind: 'cycle', occurrence: CS2, prompt: 'displaced_payment', attemptId: 'att-2' });
  });

  for (const [attemptId, allocationId, amountCents, paidOn] of [['att-1', 'al-1', 6000, '2026-10-18'], ['att-2', 'al-2', 2000, '2026-10-19']] as const) {
    it(`[S-62][DD-09] ${attemptId}: suspend_allocation ${allocationId} and one displaced_payment picker offering the bill's open occurrences`, () => {
      const p = proposalFor(displace(s62()), attemptId);
      expect(suspended(p)).toEqual([allocationId]);
      expect(p.cards).toHaveLength(1);
      const card = p.cards[0];
      expect(card).toMatchObject({ kind: 'displaced_payment', billIds: [BILL_A], amountCents, paidOn, priority: 'medium' });
      expect(sorted(card?.actions ?? [])).toEqual(sorted(['pick', 'reject']));
      // Offers O1 and O3, never CS2's own key; their order is not asserted.
      expect(sorted((card?.options ?? []).map((o) => `${o.billId}|${o.occurrence}`))).toEqual(sorted([`${BILL_A}|${O1}`, `${BILL_A}|${O3}`]));
    });
  }

  it('[S-62][DD-09] exactly one of the two proposals carries end_hold and set_displaced for CS2', () => {
    const plan = displace(s62());
    expect(plan.proposals.filter((p) => carriesEndAndMark(p, CS2))).toHaveLength(1);
    expect(plan.proposals.filter((p) => p.changes.some((c) => c.kind === 'end_hold' || c.kind === 'set_displaced'))).toHaveLength(1);
  });

  it('[S-62][DD-09] no allocation is reversed and no attempt changes lifecycle', () => {
    const changes = displace(s62()).proposals.flatMap((p) => p.changes);
    expect(changes.filter((c) => c.kind === 'reverse_allocation' || c.kind === 'set_attempt_status')).toEqual([]);
  });

  it('[S-62][DD-09] after applying: CS2 keeps its expected amount, its hold ended and marked displaced; allocations suspended, attempts accepted', () => {
    const i = s62();
    const after = applyPlan(i, displace(i));
    const c2 = after.cycles.find((c) => c.occurrence === CS2);
    expect(c2?.expected).toEqual(EXPECTED_D9);
    expect(c2?.holdEndsAt).toBeUndefined();
    expect(c2?.backupReminderAt).toBeUndefined();
    expect(c2?.displacedAt).toBeDefined();
    for (const id of ['al-1', 'al-2']) {
      const a = allocationById(after, id);
      expect(a?.suspendedAt).toBeDefined();
      expect(a?.reversedAt).toBeUndefined();
    }
    expect(after.attempts.map((a) => a.lifecycle)).toEqual(['accepted', 'accepted']);
    // The new occurrence's reminder is normal: no hold carried.
    expect(after.cycles.find((c) => c.occurrence === O3)?.holdEndsAt).toBeUndefined();
  });

  for (const key of [O3, O1]) {
    it(`[S-62][DD-09] after applying: ${key} lists both payments in needsPlacing, counting nowhere: $100.00 due`, () => {
      const i = s62();
      const after = applyPlan(i, displace(i));
      const f = cycleFacts(key, after);
      expect([...(f.needsPlacing ?? [])].sort((a, b) => (a.ref < b.ref ? -1 : 1))).toEqual([
        { ref: 'att-1', amountCents: 6000, paidOn: '2026-10-18', source: 'reported' },
        { ref: 'att-2', amountCents: 2000, paidOn: '2026-10-19', source: 'reported' },
      ]);
      expect(f.emailPayments).toEqual([]);
      expectFigures(combineView(hostOccurrenceOf(after, key), f), { owed: 10000, rem: 10000, counted: {}, totals: 0, basis: 'billtap' });
    });
  }

  it('[S-62][DD-09] case B: a cycle due on today itself is displaced: one proposal, one card, suspend_allocation al-1', () => {
    const key = 'bill-A@2026-10-20';
    const plan = displace(input({
      cycles: [cs1(), cs2(key)],
      attempts: [att1()],
      allocations: [allocation('al-1', 'att-1', key, 6000)],
      watchRead: [read()],
    }));
    expect(plan.proposals).toHaveLength(1);
    const p = proposalFor(plan, 'att-1');
    expect(p.subject).toEqual({ kind: 'cycle', occurrence: key, prompt: 'displaced_payment', attemptId: 'att-1' });
    expect(p.cards).toHaveLength(1);
    expect(suspended(p)).toEqual(['al-1']);
  });
});

describe('[logic] S-63 DD-09 displacement with replaces lineage: the move', () => {
  const lineage = () => s62(read({ o3: { replaces: [CS2] } }));

  it('[S-63][DD-09] a lineage move asks nothing: no proposal, one move from CS2 to O3', () => {
    const plan = displace(lineage());
    expect(plan.proposals).toEqual([]);
    expect(plan.moves).toHaveLength(1);
    expect(plan.moves[0]).toMatchObject({ from: CS2, to: O3 });
  });

  it('[S-63][DD-09] applying the move re-keys al-1 and al-2 to O3, still live and never suspended; needsPlacing empty', () => {
    const i = lineage();
    const plan = displace(i);
    expect(plan.moves.flatMap((m) => m.changes).filter((c) => c.kind === 'suspend_allocation' || c.kind === 'reverse_allocation')).toEqual([]);
    const after = applyPlan(i, plan);
    for (const [id, amountCents] of [['al-1', 6000], ['al-2', 2000]] as const) {
      const a = allocationById(after, id);
      expect(a).toMatchObject({ occurrence: O3, amountCents });
      expect(a?.suspendedAt).toBeUndefined();
      expect(a?.reversedAt).toBeUndefined();
      expect(a?.mergedAt).toBeUndefined();
    }
    for (const key of [O1, O3]) expect(cycleFacts(key, after).needsPlacing ?? []).toEqual([]);
    expect(sorted(cycleFacts(O3, after).emailPayments.map((r) => `${r.ref}|${r.amountCents}|${r.status}`))).toEqual([
      'att-1|6000|accepted', 'att-2|2000|accepted',
    ]);
  });

  it('[S-63][DD-09] applying the move moves CS2\'s expected amount to the new key', () => {
    const i = lineage();
    const after = applyPlan(i, displace(i));
    expect(after.cycles.find((c) => c.occurrence === O3)?.expected).toEqual(EXPECTED_D9);
  });

  it('[S-63][DD-09] combineCycle on O3 after the move: $20.00 due on the expected amount', () => {
    const facts: EmailCycleFacts = {
      amountKind: 'fixed', figuresShown: [],
      emailPayments: [
        { ref: 'att-1', amountCents: 6000, paidOn: '2026-10-18', source: 'reported', status: 'accepted', endedOn: null },
        { ref: 'att-2', amountCents: 2000, paidOn: '2026-10-19', source: 'reported', status: 'accepted', endedOn: null },
      ],
      overlays: [], toCheck: [], expected: { amountCents: 10000, basis: 'statement' }, revision: 1,
    };
    const host = occurrence(O3, { owedCents: 10000, remainingCents: 10000 });
    expectFigures(combineView(host, facts), {
      owed: 10000, rem: 2000, settled: false, counted: { 'att-1': 6000, 'att-2': 2000 }, notYet: 2000, totals: 8000, basis: 'expected',
    });
  });

  const caseB = () => {
    const CS4 = 'bill-A@2026-11-11';
    const O4 = 'bill-A@2026-11-13';
    const i = input({
      cycles: [cs1(), cycleState(CS4, {
        settledAmount: { amountCents: 7000, basis: 'user', decisionId: 'd-8', replacedCents: 10000 },
        balanceAssertion: { amountCents: 2000, statementDate: '2026-11-01', decisionId: 'd-7' },
      })],
      attempts: [],
      allocations: [],
      watchRead: [read({ extra: [occurrence(O4, { owedCents: 10000, remainingCents: 10000, replaces: [CS4] })] })],
    });
    return { CS4, O4, i };
  };

  it('[S-63][DD-09] case B: a stored cycle with a settled amount and a balance assertion named by lineage: one move, no proposal', () => {
    const { CS4, O4, i } = caseB();
    const plan = displace(i);
    expect(plan.proposals).toEqual([]);
    expect(plan.moves).toHaveLength(1);
    expect(plan.moves[0]).toMatchObject({ from: CS4, to: O4 });
  });

  it('[S-63][DD-09] case B: applying the move moves the settled amount and the balance assertion to the new key', () => {
    const { O4, i } = caseB();
    const after = applyPlan(i, displace(i));
    const moved = after.cycles.find((c) => c.occurrence === O4);
    expect(moved?.settledAmount).toEqual({ amountCents: 7000, basis: 'user', decisionId: 'd-8', replacedCents: 10000 });
    expect(moved?.balanceAssertion).toEqual({ amountCents: 2000, statementDate: '2026-11-01', decisionId: 'd-7' });
  });
});

describe('[logic] S-64 DD-09: cases never displaced; repeat reads', () => {
  /** A stored cycle holding a live al-1 of att-1 and an expected amount, its key absent from the read unless stated. */
  function stored(key: string, o: { cycle?: CycleState; allocations?: Allocation[]; watchRead?: HostBill[] } = {}): DisplaceInput {
    return input({
      cycles: [cs1(), o.cycle ?? cycleState(key, { expected: EXPECTED_D9 })],
      attempts: [att1()],
      allocations: o.allocations ?? [allocation('al-1', 'att-1', key, 6000)],
      watchRead: o.watchRead ?? [read()],
    });
  }
  const none: DisplacementPlan = { proposals: [], moves: [] };
  const cases: { name: string; i: () => DisplaceInput }[] = [
    { name: 'a: due before today, inside the window', i: () => stored('bill-A@2026-10-10') },
    { name: 'b: due after the window\'s end', i: () => stored('bill-A@2027-01-10') },
    { name: 'c: the bill deleted in the read', i: () => stored(CS2, { watchRead: [read({ status: 'deleted' })] }) },
    { name: 'd: the bill canceled in the read', i: () => stored(CS2, { watchRead: [read({ status: 'canceled' })] }) },
    {
      name: 'e: its only allocation reversed, no other email state',
      i: () => stored(CS2, { cycle: cycleState(CS2), allocations: [allocation('al-1', 'att-1', CS2, 6000, { reversedAt: '2026-10-19T12:00:00.000Z' })] }),
    },
    { name: 'f: a due date only, no allocations', i: () => ({ ...stored(CS2, { cycle: cycleState(CS2), allocations: [] }), attempts: [] }) },
    { name: 'g: the bill not in the read at all', i: () => stored(CS2, { watchRead: [] }) },
    { name: 'h: its key present in the read', i: () => stored(O3) },
  ];
  for (const c of cases) {
    it(`[S-64][DD-09] ${c.name}: nothing proposed, nothing moved`, () => {
      expect(displace(c.i())).toEqual(none);
    });
  }

  /** CS2 after S-62's changes were applied (att-1's part): al-1 suspended, hold ended, displacedAt set, expected kept. */
  function afterS62(watchRead: HostBill): DisplaceInput {
    return stored(CS2, {
      cycle: cycleState(CS2, { expected: EXPECTED_D9, displacedAt: RUN_AT }),
      allocations: [allocation('al-1', 'att-1', CS2, 6000, { suspendedAt: RUN_AT })],
      watchRead: [watchRead],
    });
  }

  it('[S-64][DD-09] i: a second watch read of an occurrence already displaced: no new picker, al-1 stays suspended', () => {
    expect(displace(afterS62(read()))).toEqual(none);
  });

  it('[S-64][DD-09] j: the key returns in a later read: nothing proposed, al-1 stays suspended, att-1 still to place', () => {
    const i = afterS62(read({ extra: [occurrence(CS2, { owedCents: 10000, remainingCents: 10000 })] }));
    const plan = displace(i);
    expect(plan).toEqual(none);
    const state = applyPlan(i, plan);
    expect(allocationById(state, 'al-1')?.suspendedAt).toBe(RUN_AT);
    for (const key of [O1, O3]) {
      expect(cycleFacts(key, state).needsPlacing).toContainEqual({ ref: 'att-1', amountCents: 6000, paidOn: '2026-10-18', source: 'reported' });
    }
  });

  it('[S-64][DD-09] repeating displace on the same inputs gives the same output', () => {
    expect(displace(s62())).toEqual(displace(s62()));
  });
});
