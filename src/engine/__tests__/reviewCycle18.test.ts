// Regression tests for code review cycle 18 (items/FEAT-001-S3/fix-C18; findings F1 to F6). Each test names its case
// id from the fix's Contracts, "Cases", and the authority it asserts; every expected figure is worked from the specs,
// the S3 notes or a ruling, with its derivation in one comment line, never read from the code under test. A competing
// pair or permutation is built explicitly, one order per input.

import { cycleFacts, combineFacts, findOccurrence } from '../combine';
import { displace } from '../displace';
import type { DisplaceInput, DisplacementPlan } from '../displace';
import { allocationState, lastHeldAllocation, occurrenceOfAttempt } from '../relate';
import { applyChanges } from '../state';
import type { DecideInput, DecisionProposal, EngineEvent, EngineState } from '../types';
import type { HostBill, HostOccurrence } from '../../ports/host';
import type { Allocation, CycleState, PaymentAttempt } from '../../records/records';
import {
  alloc, at, attempt, bill, binding, claim, cycle, ev, input, interp, loc, occ, only, openOcc, run, verified,
} from './fixturesA';

// ---------------------------------------------------------------------------------------------
// Helpers

let renames = 0;

/**
 * The state after a decide call's proposals, its provisional IDs renamed as S6 renames them (one decision's
 * `@n:m` becomes that decision's own ID), so the next call's provisional IDs never collide with stored ones.
 */
function after(s: EngineState, ps: readonly { readonly changes: DecisionProposal['changes'] }[]): EngineState {
  let next: EngineState = s;
  ps.forEach((p, n) => { next = applyChanges(next, p.changes, n); });
  const tag = `d${(renames += 1)}`;
  return JSON.parse(JSON.stringify(next).replace(/"@(\d+):(\d+)"/g, `"${tag}-$1:$2"`)) as EngineState;
}

function stateOf(i: DecideInput): EngineState {
  return {
    bindings: i.bindings, host: i.host, cycles: i.cycles, attempts: i.attempts, allocations: i.allocations,
    overlays: i.overlays, pending: i.pending,
  };
}

/** The next email, read on `on` against the state the earlier ones left. */
function next(s: EngineState, on: string, events: readonly EngineEvent[]): DecideInput {
  const base = input({ bills: s.host, bindings: s.bindings, verdict: verified(at(on)), now: at(on), events });
  return { ...base, cycles: s.cycles, attempts: s.attempts, allocations: s.allocations, overlays: s.overlays, pending: s.pending };
}

function one(s: EngineState, on: string, c: ReturnType<typeof claim>): { proposal: DecisionProposal; state: EngineState } {
  const proposal = only(run(next(s, on, [ev(0, interp('bnd-A1', [c]))])));
  return { proposal, state: after(s, [proposal]) };
}

function view(s: EngineState, key: string): { settled: boolean; remainingCents: number } {
  const found = findOccurrence(s, key);
  if (found === undefined) throw new Error(`no ${key} in the host read`);
  const r = combineFacts(found.occurrence, cycleFacts(key, s));
  return { settled: r.settled, remainingCents: r.remainingCents };
}

/** A displacement plan applied to the state, its host read replaced by the watch read (S6's order: pickers, moves). */
function applyPlan(s: EngineState, watchRead: readonly HostBill[], plan: DisplacementPlan): EngineState {
  let state: EngineState = { ...s, host: watchRead };
  plan.proposals.forEach((p, n) => { state = applyChanges(state, p.changes, n); });
  plan.moves.forEach((m, n) => { state = applyChanges(state, m.changes, plan.proposals.length + n); });
  return state;
}

function displaceInput(s: EngineState, watchRead: readonly HostBill[], today: string, window: DisplaceInput['window']): DisplaceInput {
  return { cycles: s.cycles, allocations: s.allocations, attempts: s.attempts, watchRead, window, today, now: at(today, '16:00:00.000') };
}

function withReplaces(o: HostOccurrence, ...replaces: string[]): HostOccurrence {
  return { ...o, replaces };
}

function emptyState(host: readonly HostBill[], o: { cycles?: readonly CycleState[]; attempts?: readonly PaymentAttempt[]; allocations?: readonly Allocation[] }): EngineState {
  return {
    bindings: [binding()], host, cycles: o.cycles ?? [], attempts: o.attempts ?? [], allocations: o.allocations ?? [],
    overlays: [], pending: [],
  };
}

function marked(a: Allocation, marks: Partial<Pick<Allocation, 'reversedAt' | 'suspendedAt' | 'mergedAt'>>): Allocation {
  return { ...a, ...marks };
}

/** Both array orders of a pair. */
function bothOrders<T>(a: T, b: T): (readonly T[])[] {
  return [[a, b], [b, a]];
}

const rowsOf = (s: EngineState, key: string) => cycleFacts(key, s).emailPayments.map((e) => ({ ref: e.ref, status: e.status, amountCents: e.amountCents }));

// ---------------------------------------------------------------------------------------------
// Slice 1: one rule for the allocation that holds a payment; the lineage move carries it (F1, F6)

describe('[logic] code review cycle 18, Slice 1: R1, the lineage move carries every allocation (DD-09; 03:161; principle 7)', () => {
  const NOV = 'bill-A@2026-11-15';
  const SUCC = 'bill-A@2026-11-16';
  const WINDOW = { from: '2026-10-01', through: '2026-12-31' };

  it('[C18-1a][DD-09 "the open email state of a replaced key moves to the replacing key"; 03 "Balance as of the statement"; principle 7] the review\'s probe: the successor owes the returned payment, as the replaced cycle did', () => {
    // A $100.00 fixed bill due Nov 15: a verified $100.00 receipt of Oct 26, a $0.00 statement of Oct 28, a return of Nov 2.
    const i = input({
      bills: [bill({ occurrences: [openOcc('bill-A', '2026-11-15', 10000)] })], bindings: [binding()], cycles: [cycle(NOV)],
      verdict: verified(at('2026-10-26')), now: at('2026-10-26'),
      events: [ev(0, interp('bnd-A1', [claim('received', [loc(10000, 'paid')], '2026-10-26')]))],
    });
    const paid = only(run(i));
    expect(paid.outcome).toBe('auto');
    const s1 = after(stateOf(i), [paid]);
    const s2 = one(s1, '2026-10-28', claim('statement', [loc(0, 'due')], '2026-10-28')).state;
    const ret = one(s2, '2026-11-02', claim('returned', [loc(10000, 'paid')], '2026-11-02'));
    expect(ret.proposal.outcome).toBe('reopen');
    const s3 = ret.state;
    // 03 "Balance as of the statement": $0.00 as of Oct 28, plus the Oct 26 payment returned after it: $100.00 owed.
    expect(view(s3, NOV)).toEqual({ settled: false, remainingCents: 10000 });

    // A schedule change: the watch read shows Nov 16, replacing Nov 15.
    const watchRead = [bill({ occurrences: [withReplaces(openOcc('bill-A', '2026-11-16', 10000), NOV)] })];
    const plan = displace(displaceInput(s3, watchRead, '2026-11-03', WINDOW));
    expect(plan.proposals).toEqual([]);
    const move = only(plan.moves);
    expect({ from: move.from, to: move.to }).toEqual({ from: NOV, to: SUCC });
    const attemptId = only(s3.attempts).id;
    const allocationId = only(s3.allocations).id;
    expect(move.changes).toContainEqual({ kind: 'reallocate', allocationId, occurrence: SUCC });

    const moved = applyPlan(s3, watchRead, plan);
    // DD-09: the same open state on the replacing key: $0.00 as of Oct 28 plus the $100.00 returned after it.
    expect(view(moved, SUCC)).toEqual({ settled: false, remainingCents: 10000 });
    expect(rowsOf(moved, SUCC)).toEqual([{ ref: attemptId, status: 'failed', amountCents: 10000 }]);
  });

  it('[C18-1b][DD-09; HANDOFF C4a settle table] a replaced key whose only email state is an ended payment moves, so the user\'s settle stays voided on the successor', () => {
    // Owed $100.00; a $100.00 email payment of Oct 17 returned Oct 19; the user's $40.00 entry of Oct 20, intent settled.
    const O1 = 'bill-A@2026-11-05';
    const S1 = 'bill-A@2026-11-06';
    const entry = { paymentId: 'pay-1', amountCents: 4000, paidOn: '2026-10-20', intent: 'settled' as const };
    const before = emptyState([bill({ occurrences: [occ('bill-A', '2026-11-05', { owed: 10000, state: 'settled', payments: [entry] })] })], {
      cycles: [cycle(O1)],
      attempts: [attempt({ id: 'att-1', amountCents: 10000, effectiveDate: '2026-10-17', lifecycle: 'failed', endedOn: '2026-10-19' })],
      allocations: [alloc('al-1', 'att-1', O1, 10000, at('2026-10-19'))],
    });
    // C4a: an email payment dated on or before the entry failed, so "settled" counts for nothing: $100.00 less the $40.00 entry.
    expect(view(before, O1)).toEqual({ settled: false, remainingCents: 6000 });

    // The fixture's host read lists the entry on the successor (H-03's and unstated; the engine computes from that read).
    const watchRead = [bill({ occurrences: [withReplaces(occ('bill-A', '2026-11-06', { owed: 10000, state: 'settled', payments: [entry] }), O1)] })];
    const plan = displace(displaceInput(before, watchRead, '2026-10-21', { from: '2026-10-01', through: '2026-12-31' }));
    expect(plan.proposals).toEqual([]);
    const move = only(plan.moves);
    expect({ from: move.from, to: move.to }).toEqual({ from: O1, to: S1 });
    // Same derivation on the successor: the Oct 17 payment's failure voids the Oct 20 settle; $100.00 less $40.00.
    expect(view(applyPlan(before, watchRead, plan), S1)).toEqual({ settled: false, remainingCents: 6000 });
  });

  describe('[C18-1c][DD-09] reversed, suspended and merged allocations beside a live one on the replaced key', () => {
    const O1 = 'bill-A@2026-11-10';
    const S1 = 'bill-A@2026-11-13';
    const allocations: Allocation[] = [
      alloc('al-L', 'att-L', O1, 6000),
      alloc('al-R', 'att-R', O1, 2000, at('2026-10-19')),
      marked(alloc('al-S', 'att-S', O1, 1500), { suspendedAt: at('2026-10-18') }),
      marked(alloc('al-M', 'att-M', O1, 500), { mergedAt: at('2026-10-17') }),
    ];
    const attempts = [
      attempt({ id: 'att-L', amountCents: 6000, effectiveDate: '2026-10-15' }),
      attempt({ id: 'att-R', amountCents: 2000, effectiveDate: '2026-10-14', lifecycle: 'failed', endedOn: '2026-10-19' }),
      attempt({ id: 'att-S', amountCents: 1500, effectiveDate: '2026-10-13' }),
      { ...attempt({ id: 'att-M', amountCents: 500, effectiveDate: '2026-10-12' }), linkedPaymentId: 'pay-9' },
    ];
    const watchRead = [bill({ occurrences: [openOcc('bill-A', '2026-10-15', 10000), withReplaces(openOcc('bill-A', '2026-11-13', 10000), O1)] })];
    const s = emptyState([], {
      cycles: [cycle(O1, { expected: { amountCents: 10000, basis: 'statement', decisionId: 'd-9' } })], attempts, allocations,
    });

    for (const [label, order] of [['as supplied', allocations], ['reversed', allocations.slice().reverse()]] as const) {
      it(`every allocation of the key is re-keyed to the successor with its marks unchanged (allocations ${label})`, () => {
        const state = { ...s, allocations: order };
        const plan = displace(displaceInput(state, watchRead, '2026-10-22', { from: '2026-09-15', through: '2026-11-19' }));
        expect(plan.proposals).toEqual([]);
        const move = only(plan.moves);
        // DD-09: the move carries the key's open email state; every allocation of the key is part of it.
        expect(move.changes.filter((c) => c.kind === 'reallocate').map((c) => (c.kind === 'reallocate' ? c.allocationId : '')).sort())
          .toEqual(['al-L', 'al-M', 'al-R', 'al-S']);
        const moved = applyPlan(state, watchRead, plan);
        for (const a of allocations) {
          expect(moved.allocations.find((x) => x.id === a.id)).toEqual({ ...a, occurrence: S1 });
        }
      });
    }
  });

  describe('[C18-1c, negatives of the widened gate][DD-09; A29 (3)] a successor and a key with nothing open on it', () => {
    const K = 'bill-A@2026-11-10';
    const S1 = 'bill-A@2026-11-13';
    const O3 = 'bill-A@2026-11-20';
    const watchRead = [bill({ occurrences: [withReplaces(openOcc('bill-A', '2026-11-13', 10000), K), openOcc('bill-A', '2026-11-20', 10000)] })];
    const WIN = { from: '2026-09-15', through: '2026-11-30' };

    it('a key holding no allocation and no email state does not move, though a successor lists it', () => {
      const s = emptyState([], { cycles: [cycle(K)] });
      expect(displace(displaceInput(s, watchRead, '2026-10-22', WIN))).toEqual({ proposals: [], moves: [] });
    });

    it('a key holding only the reversed allocation of a payment rescheduled away moves, and no row or figure changes', () => {
      // A scheduled $100.00 payment moved off K by a notice: K's allocation reversed, a live one on O3.
      const s = emptyState([], {
        cycles: [cycle(K), cycle(O3)],
        attempts: [attempt({ id: 'att-1', amountCents: 10000, effectiveDate: '2026-11-18', source: 'scheduled', lifecycle: 'scheduled', scheduleId: 'SCH-1' })],
        allocations: [alloc('al-k', 'att-1', K, 10000, at('2026-10-20')), alloc('al-3', 'att-1', O3, 10000)],
      });
      const plan = displace(displaceInput(s, watchRead, '2026-10-22', WIN));
      expect(plan.proposals).toEqual([]);
      expect(only(plan.moves).changes.filter((c) => c.kind === 'reallocate')).toEqual([{ kind: 'reallocate', allocationId: 'al-k', occurrence: S1 }]);
      const moved = applyPlan(s, watchRead, plan);
      // A29 (3): the live allocation on O3 holds the payment, so the moved reversed one places no row anywhere.
      expect(occurrenceOfAttempt(moved, 'att-1')).toBe(O3);
      expect(rowsOf(moved, S1)).toEqual([]);
      expect(cycleFacts(S1, moved).scheduled).toBeUndefined();
      expect(cycleFacts(O3, moved).scheduled).toEqual({ amountCents: 10000, on: '2026-11-18' });
      // 07: S1 holds nothing of the email side, so it reads BillTap's own $100.00 owed.
      expect(view(moved, S1)).toEqual({ settled: false, remainingCents: 10000 });
    });
  });

  it('[C18-1c][DD-09] a successor replacing two keys: every allocation of each key is re-keyed to it, marks unchanged', () => {
    const K1 = 'bill-A@2026-11-10';
    const K2 = 'bill-A@2026-11-11';
    const S1 = 'bill-A@2026-11-13';
    const allocations: Allocation[] = [
      alloc('al-1', 'att-1', K1, 6000),
      alloc('al-2', 'att-2', K2, 5000, at('2026-10-19')),
    ];
    const s = emptyState([], {
      cycles: [cycle(K1, { expected: { amountCents: 10000, basis: 'statement', decisionId: 'd-9' } }), cycle(K2)],
      attempts: [
        attempt({ id: 'att-1', amountCents: 6000, effectiveDate: '2026-10-15' }),
        attempt({ id: 'att-2', amountCents: 5000, effectiveDate: '2026-10-14', lifecycle: 'failed', endedOn: '2026-10-19' }),
      ],
      allocations,
    });
    const watchRead = [bill({ occurrences: [withReplaces(openOcc('bill-A', '2026-11-13', 10000), K1, K2)] })];
    const plan = displace(displaceInput(s, watchRead, '2026-10-22', { from: '2026-09-15', through: '2026-11-19' }));
    expect(plan.proposals).toEqual([]);
    // DD-09: each replaced key's open email state moves to the replacing key; every allocation is part of it.
    expect(plan.moves.map((m) => ({ from: m.from, to: m.to }))).toEqual([{ from: K1, to: S1 }, { from: K2, to: S1 }]);
    const moved = applyPlan(s, watchRead, plan);
    for (const a of allocations) expect(moved.allocations.find((x) => x.id === a.id)).toEqual({ ...a, occurrence: S1 });
    // The cycle fields two moves write onto one successor (a target holding state, redaction) are T-X2's, not asserted.
  });

  it('[C18-1d][S-64 case e; DD-09] no successor and only a reversed allocation: the plan is empty', () => {
    const O1 = 'bill-A@2026-11-10';
    const s = emptyState([], {
      cycles: [cycle(O1)],
      attempts: [attempt({ id: 'att-1', amountCents: 10000, effectiveDate: '2026-10-14', lifecycle: 'failed', endedOn: '2026-10-19' })],
      allocations: [alloc('al-1', 'att-1', O1, 10000, at('2026-10-19'))],
    });
    const watchRead = [bill({ occurrences: [openOcc('bill-A', '2026-10-15', 10000), openOcc('bill-A', '2026-11-12', 10000)] })];
    // S-64 e: a key holding no email state is not displaced; without a successor the gate is today's.
    expect(displace(displaceInput(s, watchRead, '2026-10-22', { from: '2026-09-15', through: '2026-11-19' }))).toEqual({ proposals: [], moves: [] });
  });

  it('[C18-1e][S-62; DD-09] no successor and live allocations: one picker per payment, suspending live allocations only', () => {
    const CS2 = 'bill-A@2026-11-10';
    const s = emptyState([], {
      cycles: [cycle(CS2, { expected: { amountCents: 10000, basis: 'statement', decisionId: 'd-9' } })],
      attempts: [
        attempt({ id: 'att-1', amountCents: 6000, effectiveDate: '2026-10-18' }),
        attempt({ id: 'att-2', amountCents: 2000, effectiveDate: '2026-10-19' }),
        attempt({ id: 'att-3', amountCents: 2000, effectiveDate: '2026-10-10', lifecycle: 'failed', endedOn: '2026-10-12' }),
      ],
      allocations: [alloc('al-1', 'att-1', CS2, 6000), alloc('al-2', 'att-2', CS2, 2000), alloc('al-3', 'att-3', CS2, 2000, at('2026-10-12'))],
    });
    const watchRead = [bill({ occurrences: [openOcc('bill-A', '2026-10-15', 10000), openOcc('bill-A', '2026-11-12', 10000)] })];
    const plan = displace(displaceInput(s, watchRead, '2026-10-20', { from: '2026-09-15', through: '2026-11-19' }));
    expect(plan.moves).toEqual([]);
    // DD-09: one picker per payment with live allocations on the key; the ended payment's allocation is not suspended.
    expect(plan.proposals.map((p) => (p.subject.kind === 'cycle' ? p.subject.attemptId : '')).sort()).toEqual(['att-1', 'att-2']);
    expect(plan.proposals.flatMap((p) => p.changes.flatMap((c) => (c.kind === 'suspend_allocation' ? [c.allocationId] : []))).sort())
      .toEqual(['al-1', 'al-2']);
  });
});

describe('[logic] code review cycle 18, Slice 1: R6 and R2, one rule for the allocation that last held a payment (NOTES A29 (3), A30 (3); principle 3)', () => {
  const A = 'bill-A@2026-10-15';
  const B = 'bill-A@2026-11-12';

  describe('[C18-2a][A29 (3): "else the one reversed last"; principle 3] the review\'s probe: an ended attempt with two reversed allocations', () => {
    const variants: { label: string; allocations: readonly Allocation[] }[] = [];
    for (const [idA, idB] of [['al-a', 'al-b'], ['al-z', 'al-b']] as const) {
      const onA = alloc(idA, 'att-1', A, 10000, at('2026-10-30'));
      const onB = alloc(idB, 'att-1', B, 10000, at('2026-11-03'));
      for (const order of bothOrders(onA, onB)) variants.push({ label: `ids ${idA}/${idB}, ${order[0]?.occurrence === A ? 'A first' : 'B first'}`, allocations: order });
    }
    const decided = variants.map((v) => {
      const i = input({
        bills: [bill({ occurrences: [openOcc('bill-A', '2026-10-15', 10000), openOcc('bill-A', '2026-11-12', 10000)] })],
        bindings: [binding()], cycles: [cycle(A), cycle(B)],
        attempts: [attempt({ id: 'att-1', amountCents: 10000, effectiveDate: '2026-10-28', lifecycle: 'failed', endedOn: '2026-11-03', confirmationNumber: 'C1' })],
        allocations: v.allocations, verdict: verified(at('2026-11-04')), now: at('2026-11-04'),
        events: [ev(0, interp('bnd-A1', [claim('returned', [loc(10000, 'paid')], '2026-11-04', { conf: 'C1' })]))],
      });
      return { label: v.label, i, p: only(run(i)) };
    });

    for (const d of decided) {
      it(`the decision's occurrence and the failed row are B, reversed last (${d.label})`, () => {
        // A29 (3): no live allocation, so the one reversed last (Nov 3, on B) holds the payment.
        expect(occurrenceOfAttempt(stateOf(d.i), 'att-1')).toBe(B);
        expect(d.p.occurrence).toBe(B);
        expect(rowsOf(stateOf(d.i), B)).toEqual([{ ref: 'att-1', status: 'failed', amountCents: 10000 }]);
        expect(rowsOf(stateOf(d.i), A)).toEqual([]);
      });
    }

    it('every order gives the same outcome, rule and owner (principle 3)', () => {
      const first = decided[0]?.p;
      for (const d of decided) expect({ outcome: d.p.outcome, ruleId: d.p.ruleId, owner: d.p.owner }).toEqual({ outcome: first?.outcome, ruleId: first?.ruleId, owner: first?.owner });
    });
  });

  describe('[C18-2b][A29 (3): "live if any"; A30 (3)] a withdrawn attempt with a live allocation L and a suspended one S', () => {
    const attempts = [attempt({ id: 'att-1', amountCents: 10000, effectiveDate: '2026-10-20', lifecycle: 'withdrawn', withdrawnBy: 'undo' })];
    for (const [idL, idS] of [['al-1', 'al-2'], ['al-2', 'al-1']] as const) {
      const L = alloc(idL, 'att-1', A, 6000);
      const S = marked(alloc(idS, 'att-1', B, 4000), { suspendedAt: at('2026-10-22') });
      for (const order of bothOrders(L, S)) {
        it(`the withdrawn row is on L's cycle and the attempt's occurrence is L's (S id ${idS > idL ? 'above' : 'below'} L's, ${order[0] === L ? 'L' : 'S'} first)`, () => {
          const s = emptyState([bill({ occurrences: [openOcc('bill-A', '2026-10-15', 10000)] })], { cycles: [cycle(A), cycle(B)], attempts, allocations: order });
          // A29 (3): a live allocation holds the payment ahead of a suspended one; the row is L's, at L's $60.00.
          expect(cycleFacts(A, s).withdrawnPayments).toEqual([{ ref: 'att-1', amountCents: 6000, effectiveDate: '2026-10-20', withdrawnBy: 'undo' }]);
          expect(cycleFacts(B, s).withdrawnPayments).toBeUndefined();
          expect(occurrenceOfAttempt(s, 'att-1')).toBe(A);
          expect(lastHeldAllocation(s, 'att-1')).toEqual(L);
        });
      }
    }
  });

  describe('[C18-2c][A30 (3); principle 3] a failure reverses a live and a suspended allocation at one instant', () => {
    const D = 'bill-A@2026-11-10';   // displaced: no longer in the host read
    for (const [idL, idS] of [['al-1', 'al-2'], ['al-2', 'al-1']] as const) {
      const L = alloc(idL, 'att-1', A, 6000);
      const S = marked(alloc(idS, 'att-1', D, 4000), { suspendedAt: at('2026-11-01') });
      for (const order of bothOrders(L, S)) {
        it(`the allocation never suspended holds the failed row (S id ${idS > idL ? 'above' : 'below'} L's, ${order[0] === L ? 'L' : 'S'} first)`, () => {
          const i = input({
            bills: [bill({ occurrences: [openOcc('bill-A', '2026-10-15', 10000), openOcc('bill-A', '2026-11-12', 10000)] })],
            bindings: [binding()], cycles: [cycle(A), cycle(D, { displacedAt: at('2026-11-01') })],
            attempts: [attempt({ id: 'att-1', amountCents: 10000, effectiveDate: '2026-10-28', confirmationNumber: 'C1' })],
            allocations: order, verdict: verified(at('2026-11-03')), now: at('2026-11-03'),
            events: [ev(0, interp('bnd-A1', [claim('returned', [loc(10000, 'paid')], '2026-11-03', { conf: 'C1' })]))],
          });
          const p = only(run(i));
          const s = after(stateOf(i), [p]);
          // The case's premise: both allocations ended at one instant, S suspended before.
          const l = s.allocations.find((a) => a.id === idL);
          const sus = s.allocations.find((a) => a.id === idS);
          expect(l?.reversedAt).toBeDefined();
          expect(sus?.reversedAt).toBe(l?.reversedAt);
          expect(allocationState(sus as Allocation)).toBe('reversed');
          // A30 (3): the payment was counted on A's live allocation; the tie at one instant keeps it there.
          expect(rowsOf(s, A)).toEqual([{ ref: 'att-1', status: 'failed', amountCents: 6000 }]);
          expect(rowsOf(s, D)).toEqual([]);
          expect(occurrenceOfAttempt(s, 'att-1')).toBe(A);
        });
      }
    }
  });

  it('[C18-2d][DD-09 (1): listed "until placed"; 07 combined view] a displaced scheduled payment rescheduled onto the open cycle and confirmed is a counted row there, needing no placing', () => {
    const PREV = 'bill-A@2026-09-15';
    const CS2 = 'bill-A@2026-11-10';
    const O3 = 'bill-A@2026-11-12';
    const prev = occ('bill-A', '2026-09-15', { state: 'settled', owed: 10000, payments: [{ paymentId: 'pay-0', amountCents: 10000, paidOn: '2026-09-04' }] });
    // A scheduled $100.00 payment of Nov 8 on CS2.
    const i = input({
      bills: [bill({ occurrences: [prev, openOcc('bill-A', '2026-11-10', 10000)] })], bindings: [binding()],
      cycles: [cycle(PREV), cycle(CS2)], verdict: verified(at('2026-10-25')), now: at('2026-10-25'),
      events: [ev(0, interp('bnd-A1', [claim('scheduled', [loc(10000, 'scheduled')], '2026-11-08', { scheduleId: 'SCH-1' })]))],
    });
    const notice = only(run(i));
    const s1 = after(stateOf(i), [notice]);
    const attemptId = only(s1.attempts).id;
    expect(s1.allocations.map((a) => a.occurrence)).toEqual([CS2]);
    // CS2 displaced, one open cycle left (O3): its allocation is suspended.
    const watchRead = [bill({ occurrences: [prev, openOcc('bill-A', '2026-11-12', 10000)] })];
    const plan = displace(displaceInput(s1, watchRead, '2026-10-26', { from: '2026-09-15', through: '2026-11-19' }));
    const s2 = after(applyPlan(s1, watchRead, plan), []);
    expect(s2.allocations.map((a) => allocationState(a))).toEqual(['suspended']);
    // A notice moving it to Nov 11: the suspended allocation is reversed and a live one made on O3.
    const moved = one(s2, '2026-10-27', claim('scheduled', [loc(10000, 'scheduled')], '2026-11-11', { scheduleId: 'SCH-1' }));
    const s3 = moved.state;
    expect(s3.allocations.filter((a) => allocationState(a) === 'live').map((a) => a.occurrence)).toEqual([O3]);
    expect(s3.allocations.filter((a) => a.occurrence === CS2).map((a) => allocationState(a))).toEqual(['reversed']);
    // Its receipt of Nov 11 confirms it.
    const s4 = one(s3, '2026-11-11', claim('received', [loc(10000, 'paid')], '2026-11-11')).state;
    expect(s4.attempts.find((a) => a.id === attemptId)?.lifecycle).toBe('accepted');
    // DD-09 (1): a payment is listed as needing placing only until placed; this one is counted on O3.
    expect(rowsOf(s4, O3)).toEqual([{ ref: attemptId, status: 'accepted', amountCents: 10000 }]);
    expect(cycleFacts(O3, s4).needsPlacing).toBeUndefined();
    // 07: owed $100.00 less the counted $100.00 payment.
    expect(view(s4, O3)).toEqual({ settled: true, remainingCents: 0 });
  });

  describe('[C18-2e][DD-09 (1): "shown on each open occurrence until placed"] negative: a suspended allocation of an accepted payment', () => {
    const O1 = 'bill-A@2026-10-15';
    const CS2 = 'bill-A@2026-11-10';
    const O3 = 'bill-A@2026-11-12';
    const host = [bill({ occurrences: [openOcc('bill-A', '2026-10-15', 10000), openOcc('bill-A', '2026-11-12', 10000)] })];
    const s = emptyState(host, {
      cycles: [cycle(O1), cycle(CS2, { displacedAt: at('2026-10-20') }), cycle(O3)],
      attempts: [
        attempt({ id: 'att-1', amountCents: 6000, effectiveDate: '2026-10-18' }),
        attempt({ id: 'att-2', amountCents: 2000, effectiveDate: '2026-10-19' }),
      ],
      allocations: [
        marked(alloc('al-1', 'att-1', CS2, 6000), { suspendedAt: at('2026-10-20') }),
        // att-2 was placed by a later move: its suspended allocation reversed, a live one on O3.
        marked(alloc('al-2', 'att-2', CS2, 2000), { suspendedAt: at('2026-10-20'), reversedAt: at('2026-10-21') }),
        alloc('al-3', 'att-2', O3, 2000),
      ],
    });
    for (const key of [O1, O3]) {
      it(`${key} lists the unplaced payment only`, () => {
        expect(cycleFacts(key, s).needsPlacing).toEqual([{ ref: 'att-1', amountCents: 6000, paidOn: '2026-10-18', source: 'reported' }]);
      });
    }
    it('the placed payment is a counted row on O3, and the displaced key lists nothing to place', () => {
      expect(rowsOf(s, O3)).toEqual([{ ref: 'att-2', status: 'accepted', amountCents: 2000 }]);
      expect(cycleFacts(CS2, s).needsPlacing).toBeUndefined();
    });
  });
});
