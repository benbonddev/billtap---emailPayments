// Regression tests for code review cycle 18 (items/FEAT-001-S3/fix-C18; findings F1 to F6). Each test names its case
// id from the fix's Contracts, "Cases", and the authority it asserts; every expected figure is worked from the specs,
// the S3 notes or a ruling, with its derivation in one comment line, never read from the code under test. A competing
// pair or permutation is built explicitly, one order per input.

import { cycleFacts, combineFacts, findOccurrence } from '../combine';
import { decide, decideUnit, envOf, malformedEvidence, unitsOf } from '../decide';
import { displace } from '../displace';
import type { DisplaceInput, DisplacementPlan } from '../displace';
import { allocationState, lastHeldAllocation, occurrenceOfAttempt } from '../relate';
import { decodeDecisionInputs, replay, replayProposal } from '../replay';
import { canonicalContext, canonicalInput, canonicalState } from '../canonical';
import { mapContext, mapInput, orderVariants, rotate } from './permute';
import { resolveEvent, resolveOwner } from '../owner';
import { bankingCalendar } from '../../core/bankingCalendar';
import { encode, decodeStored } from '../../records/codec';
import { stableStringify } from '../../core/digest';
import { applyChanges } from '../state';
import type { Change, ClaimView, DecideInput, DecisionContext, DecisionInputs, DecisionProposal, EngineEvent, EngineState } from '../types';
import type { HostBill, HostOccurrence } from '../../ports/host';
import type { Allocation, Claim, CycleState, Decision, PaymentAttempt, PendingManualPayment } from '../../records/records';
import {
  alloc, at, attempt, bill, binding, claim, cycle, ev, gen, input, interp, loc, occ, only, openOcc, run, settledOcc, tpl, verified,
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

function stateOf(i: EngineState): EngineState {
  return {
    bindings: i.bindings, host: i.host, cycles: i.cycles, attempts: i.attempts, allocations: i.allocations,
    overlays: i.overlays, pending: i.pending,
    ...(i.reportedFailures === undefined ? {} : { reportedFailures: i.reportedFailures }),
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

// ---------------------------------------------------------------------------------------------
// Slice 2: one canonical order, one rule for a claim's amount, and refusing repeated keys (F2's class, F5)

const NOV15 = 'bill-A@2026-11-15';

/** A fixed $100.00 bill due Nov 15, its stored cycle, and one verified email read on `on`. */
function oneEmail(on: string, events: readonly EngineEvent[], o: Partial<Parameters<typeof input>[0]> = {}): DecideInput {
  return input({
    bills: [bill({ occurrences: [openOcc('bill-A', '2026-11-15', 10000)] })], bindings: [binding()], cycles: [cycle(NOV15)],
    verdict: verified(at(on)), now: at(on), events, ...o,
  });
}

function bothInputs(make: (flip: boolean) => DecideInput): [DecisionProposal[], DecisionProposal[]] {
  return [run(make(false)), run(make(true))];
}

const twice = <T>(flip: boolean, a: T, b: T): T[] => (flip ? [b, a] : [a, b]);

function deepFreeze<T>(x: T): T {
  if (x !== null && typeof x === 'object' && !Object.isFrozen(x)) {
    Object.freeze(x);
    for (const v of Object.values(x as Record<string, unknown>)) deepFreeze(v);
  }
  return x;
}

describe('[logic] code review cycle 18, Slice 2: R2, one canonical order (principle 3; 03:21)', () => {
  it('[C18-3a][principle 3] every existing run() input, permuted, gives equal proposals and replays (checked after every test by the fixtures)', () => {
    // The check itself runs in fixturesA's afterEach (`expectOrderFree`) for every run() input of every suite, these
    // cases' included; here, one input with several members in every collection shows the helper enumerates them.
    const i = oneEmail('2026-11-04', [
      ev(1, interp('bnd-A1', [claim('received', [loc(4000, 'paid'), loc(9999, 'due')], '2026-11-04', { conf: 'C2' })])),
      ev(0, interp('bnd-A1', [claim('received', [loc(10000, 'paid')], '2026-11-03', { conf: 'C1' })])),
    ], {
      attempts: [attempt({ id: 'att-2', amountCents: 5000, effectiveDate: '2026-10-21' }), attempt({ id: 'att-1', amountCents: 5000, effectiveDate: '2026-10-20' })],
      allocations: [alloc('al-2', 'att-2', NOV15, 5000), alloc('al-1', 'att-1', NOV15, 5000)],
    });
    run(i);
  });

  it('[C18-3b][03 Auto row: "never an amount due or a balance"; B2: a receipt\'s card shows its paid amount] a receipt carrying a due and a paid amount reads its paid amount in both orders', () => {
    const [a, b] = bothInputs((flip) => oneEmail('2026-11-04', [ev(0, interp('bnd-A1', [
      claim('received', twice(flip, loc(9999, 'due'), loc(4000, 'paid')), '2026-11-04')]))]));
    for (const ps of [a, b]) {
      const p = only(ps);
      // 03 "Matching rules": $40.00 paid against $100.00 owed is below; the card shows the $40.00 paid.
      expect(p.outcome).toBe('ask');
      expect((p.inputs.facts as { match?: string }).match).toBe('below');
      expect(p.cards[0]?.amountCents).toBe(4000);
      expect(p.ownerLocator).toBe('loc-paid');
    }
    expect(b).toEqual(a);
  });

  it('[C18-3c][03 "A failure tied to a payment"; claimAmount] a failure stating a balance and a paid amount ties to the $100.00 payment in both orders', () => {
    const [a, b] = bothInputs((flip) => oneEmail('2026-10-30', [ev(0, interp('bnd-A1', [
      claim('failed', twice(flip, loc(20000, 'balance'), loc(10000, 'paid')), '2026-10-30')]))], {
      attempts: [attempt({ id: 'att-1', amountCents: 10000, effectiveDate: '2026-10-26' })],
      allocations: [alloc('al-1', 'att-1', NOV15, 10000)],
    }));
    // The failure's own amount is the payment's ($100.00 paid), equal to the accepted payment's within its watch.
    for (const ps of [a, b]) expect(only(ps).owner).toEqual({ kind: 'existing_attempt', attemptId: 'att-1' });
    expect(b).toEqual(a);
  });

  it('[C18-3d][B2: a minimum-due target prefers the statement balance to the amount due; A28 (3)] a statement with no minimum expects its statement balance in both orders', () => {
    const [a, b] = bothInputs((flip) => input({
      bills: [bill({ cardTarget: 'minimum_due', occurrences: [openOcc('bill-A', '2026-11-15', 12000)] })], bindings: [binding()],
      cycles: [cycle(NOV15)], verdict: verified(at('2026-10-28')), now: at('2026-10-28'),
      events: [ev(0, interp('bnd-A1', [claim('statement', twice(flip, loc(5000, 'due'), loc(12000, 'statement_balance')), '2026-10-28')]))],
    }));
    for (const ps of [a, b]) {
      const p = only(ps);
      const stmt = p.changes.find((c) => c.kind === 'apply_statement');
      // No minimum due: the target's preference falls to the statement balance, $120.00, before the $50.00 due.
      expect(stmt?.kind === 'apply_statement' ? stmt.expected?.amountCents : undefined).toBe(12000);
      expect(p.ownerLocator).toBe('loc-sb');
    }
    expect(b).toEqual(a);
  });

  it('[C18-3e][03 "Credits"; claimAmount] a credit stating a paid and a credit amount shows its credit amount in both orders', () => {
    const [a, b] = bothInputs((flip) => oneEmail('2026-10-30', [ev(0, interp('bnd-A1', [
      claim('credit', twice(flip, loc(2500, 'paid'), loc(10000, 'credit')), '2026-10-30')]))], {
      attempts: [attempt({ id: 'att-1', amountCents: 10000, effectiveDate: '2026-10-26' })],
      allocations: [alloc('al-1', 'att-1', NOV15, 10000)],
    }));
    // The credit's own amount is $100.00, the accepted payment's.
    for (const ps of [a, b]) expect(only(ps).cards[0]?.amountCents).toBe(10000);
    expect(b).toEqual(a);
  });

  it('[C18-3f][B2: of a failure and a return in one interpretation the earlier-dated is decided first] the failure of Oct 12 decides first, and the payment ends Oct 12, in both orders', () => {
    const OCT = 'bill-A@2026-10-15';
    const make = (flip: boolean): DecideInput => input({
      bills: [bill({ occurrences: [openOcc('bill-A', '2026-10-15', 10000)] })], bindings: [binding()], cycles: [cycle(OCT)],
      attempts: [attempt({ id: 'att-1', amountCents: 10000, effectiveDate: '2026-10-08' })],
      allocations: [alloc('al-1', 'att-1', OCT, 10000)],
      verdict: verified(at('2026-10-14')), now: at('2026-10-14'),
      events: [ev(0, interp('bnd-A1', twice(flip, claim('failed', [loc(10000, 'paid')], '2026-10-12'), claim('returned', [loc(10000, 'paid')], '2026-10-14'))))],
    });
    const [a, b] = bothInputs(make);
    for (const [ps, flip] of [[a, false], [b, true]] as const) {
      expect(ps.map((p) => p.inputs.context.claimKind)).toEqual(['failed', 'returned']);
      const ended = after(stateOf(make(flip)), ps).attempts.find((x) => x.id === 'att-1');
      expect(ended?.endedOn).toBe('2026-10-12');
    }
    expect(b).toEqual(a);
  });

  it('[C18-3g][principle 3] two views of one binding revision, and two verified signers, in either order give equal proposals and one accepted signer', () => {
    const second = binding({ autoLevel: 'ask', signingDomains: ['acmepower.example', 'pay.acmepower.example'] });
    const first = binding({ signingDomains: ['acmepower.example', 'pay.acmepower.example'] });
    const [a, b] = bothInputs((flip) => oneEmail('2026-11-04', [ev(0, interp('bnd-A1', [claim('received', [loc(10000, 'paid')], '2026-11-04')]))], {
      bindings: twice(flip, first, second), verdict: verified(at('2026-11-04'), ...twice(flip, 'pay.acmepower.example', 'acmepower.example')),
    }));
    expect(b).toEqual(a);
    expect(only(a).acceptedSigner).toBe(only(b).acceptedSigner);
    expect(only(a).acceptedSigner).toBeDefined();
  });

  it('[C18-3h][04 "Three replay promises"] a stored decision replays to its recorded outcome, rule and facts with its other events reordered', () => {
    const i = oneEmail('2026-10-25', [
      ev(0, interp('bnd-A1', [claim('scheduled', [loc(10000, 'scheduled')], '2026-11-10', { scheduleId: 'SCH-1' })])),
      ev(1, interp('bnd-A1', [claim('cancelled', [loc(10000, 'scheduled')], '2026-10-25', { scheduleId: 'SCH-1' })])),
      ev(2, interp('bnd-A1', [claim('received', [loc(4000, 'paid')], '2026-10-24')])),
    ]);
    const ps = run(i);
    for (const p of ps) {
      const recorded = { outcome: p.outcome, ruleId: p.ruleId, facts: p.inputs.facts };
      for (const otherEvents of [p.inputs.context.otherEvents.slice().reverse(), [...p.inputs.context.otherEvents.slice(1), ...p.inputs.context.otherEvents.slice(0, 1)]]) {
        expect(replay(i.observation.verdict, { ...p.inputs, context: { ...p.inputs.context, otherEvents } })).toEqual(recorded);
      }
    }
  });

  it('[C18-3i][numbers compare as numbers] event 9 decides before event 10 of the same rank, and binding revisions order 9 before 10', () => {
    const r9 = binding({ revision: 9, current: false });
    const r10 = binding({ revision: 10 });
    const ps = run(oneEmail('2026-11-04', [
      ev(10, interp('bnd-A1', [claim('received', [loc(3000, 'paid')], '2026-11-03', { conf: 'C10' })], 10)),
      ev(9, interp('bnd-A1', [claim('received', [loc(2000, 'paid')], '2026-11-04', { conf: 'C9' })], 10)),
    ], { bindings: [r10, r9] }));
    expect(ps.map((p) => (p.subject.kind === 'claim' ? p.subject.eventKey : ''))).toEqual(['9:received', '10:received']);
    expect(ps[0]?.inputs.context.state.bindings.map((b) => b.revision)).toEqual([9, 10]);
  });

  it('[C18-3m][B2: across events the built order, kind rank then event index] index 0 decides before index 1 whatever their dates, in both orders', () => {
    const [a, b] = bothInputs((flip) => oneEmail('2026-10-07', twice(flip,
      ev(0, interp('bnd-A1', [claim('received', [loc(5000, 'paid')], '2026-10-06', { conf: 'C0' })])),
      ev(1, interp('bnd-A1', [claim('received', [loc(5000, 'paid')], '2026-10-05', { conf: 'C1' })])))));
    for (const ps of [a, b]) expect(ps.map((p) => (p.subject.kind === 'claim' ? p.subject.eventKey : ''))).toEqual(['0:received', '1:received']);
    expect(b).toEqual(a);
  });

  it('[C18-3j][04 "Three replay promises"] a call of twelve proposals: each replays to its recorded outcome and rule', () => {
    const events = Array.from({ length: 12 }, (_, n) =>
      ev(n, interp('bnd-A1', [claim('received', [loc(100 + n, 'paid')], `2026-10-${String(10 + n).padStart(2, '0')}`, { conf: `C${n}` })])));
    const i = oneEmail('2026-10-25', events);
    const ps = run(i);
    expect(ps).toHaveLength(12);
    for (const p of ps) expect(replay(i.observation.verdict, p.inputs)).toMatchObject({ outcome: p.outcome, ruleId: p.ruleId });
  });

  it('[C18-3k][the engine is pure] decide, replay, displace and applyChanges leave a deep-frozen input byte-identical', () => {
    const i = deepFreeze(oneEmail('2026-11-04', [
      ev(1, interp('bnd-A1', [claim('received', [loc(4000, 'paid'), loc(9999, 'due')], '2026-11-04', { conf: 'C2' })])),
      ev(0, interp('bnd-A1', [claim('received', [loc(10000, 'paid')], '2026-11-03', { conf: 'C1' })])),
    ], {
      attempts: [attempt({ id: 'att-2', amountCents: 5000, effectiveDate: '2026-10-21' }), attempt({ id: 'att-1', amountCents: 5000, effectiveDate: '2026-10-20' })],
      allocations: [alloc('al-2', 'att-2', NOV15, 5000), alloc('al-1', 'att-1', NOV15, 5000)],
    }));
    const text = JSON.stringify(i);
    const ps = run(i);
    for (const p of ps) replay(i.observation.verdict, deepFreeze(JSON.parse(JSON.stringify(p.inputs))));
    const withExtra = deepFreeze({ ...i, extra: 'kept' });
    const applied = applyChanges(withExtra, ps[0]?.changes ?? [], 0) as typeof withExtra;
    expect(applied.extra).toBe('kept');
    expect(applied.events).toBe(i.events);
    const dInput = deepFreeze(displaceInput(stateOf(i), [bill({ occurrences: [openOcc('bill-A', '2026-12-15', 10000)] })], '2026-11-04', { from: '2026-10-01', through: '2026-12-31' }));
    const dText = JSON.stringify(dInput);
    displace(dInput);
    expect(JSON.stringify(i)).toBe(text);
    expect(JSON.stringify(dInput)).toBe(dText);
  });

  it('[C18-3l][NOTES:75-76; 03 Auto row] negative: a receipt carrying only an amount due asks, reads no paid amount, and shows the amount due', () => {
    const p = only(run(oneEmail('2026-11-04', [ev(0, interp('bnd-A1', [claim('received', [loc(10000, 'due')], '2026-11-04')]))])));
    expect(p.outcome).toBe('ask');
    expect((p.inputs.facts as { paid?: boolean }).paid).toBe(false);
    expect(p.cards[0]?.amountCents).toBe(10000);
  });
});

describe('[logic] code review cycle 18, Slice 2 review: claims with no amount of their own meaning, and displacement, in every order (principle 3)', () => {
  // Which amount the fallback reads (`anyAmount` over canonical order) is the open question the Slice 2 review raised
  // (C18-S2-REVIEW P2, for adjudication); these assert only that the supply order never decides it.
  const cases: { label: string; kind: 'scheduled' | 'credit' | 'received'; amounts: [ReturnType<typeof loc>, ReturnType<typeof loc>]; card?: boolean }[] = [
    { label: 'a scheduled notice stating a due amount and a balance', kind: 'scheduled', amounts: [loc(10000, 'due'), loc(50000, 'balance')] },
    { label: 'a credit stating a balance and a paid amount', kind: 'credit', amounts: [loc(50000, 'balance'), loc(10000, 'paid')] },
    { label: 'a receipt on a card stating a due amount and a balance', kind: 'received', amounts: [loc(10000, 'due'), loc(50000, 'balance')], card: true },
  ];
  for (const c of cases) {
    it(`[R2; claimAmount's fallback] ${c.label}: equal proposals in both orders`, () => {
      const [a, b] = bothInputs((flip) => input({
        bills: [bill({ ...(c.card === true ? { cardTarget: 'statement_balance' as const } : {}), occurrences: [openOcc('bill-A', '2026-11-15', 10000)] })],
        bindings: [binding()], cycles: [cycle(NOV15)],
        attempts: c.kind === 'credit' ? [attempt({ id: 'att-1', amountCents: 10000, effectiveDate: '2026-10-26' })] : [],
        allocations: c.kind === 'credit' ? [alloc('al-1', 'att-1', NOV15, 10000)] : [],
        verdict: verified(at('2026-10-30')), now: at('2026-10-30'),
        events: [ev(0, interp('bnd-A1', [claim(c.kind, twice(flip, c.amounts[0], c.amounts[1]), c.kind === 'scheduled' ? '2026-11-10' : '2026-10-30')]))],
      }));
      expect(b).toEqual(a);
    });
  }

  describe('[C18-3a for displace][DD-09; principle 3] every collection of a displacement input, reordered, gives an equal plan', () => {
    const K1 = 'bill-A@2026-11-10';
    const K2 = 'bill-A@2026-11-11';
    const host = (...os: HostOccurrence[]): HostBill[] => [bill({ occurrences: os })];
    const withPayments = occ('bill-A', '2026-10-15', { owed: 10000, payments: [
      { paymentId: 'pay-2', amountCents: 3000, paidOn: '2026-10-12' }, { paymentId: 'pay-1', amountCents: 2000, paidOn: '2026-10-12' }] });
    const inputs: { label: string; input: DisplaceInput }[] = [
      {
        label: 'pickers: two payments, a live and a reversed allocation on the displaced key',
        input: displaceInput(emptyState([], {
          cycles: [cycle(K1, { expected: { amountCents: 10000, basis: 'statement', decisionId: 'd-9' } }), cycle('bill-A@2026-10-15')],
          attempts: [attempt({ id: 'att-2', amountCents: 2000, effectiveDate: '2026-10-19' }), attempt({ id: 'att-1', amountCents: 6000, effectiveDate: '2026-10-18' }),
            attempt({ id: 'att-3', amountCents: 2000, effectiveDate: '2026-10-10', lifecycle: 'failed', endedOn: '2026-10-12' })],
          allocations: [alloc('al-2', 'att-2', K1, 2000), alloc('al-3', 'att-3', K1, 2000, at('2026-10-12')), alloc('al-1', 'att-1', K1, 6000)],
        }), host(openOcc('bill-A', '2026-11-12', 10000), withPayments), '2026-10-20', { from: '2026-09-15', through: '2026-11-19' }),
      },
      {
        label: 'a successor replacing two keys',
        input: displaceInput(emptyState([], {
          cycles: [cycle(K2), cycle(K1, { expected: { amountCents: 10000, basis: 'statement', decisionId: 'd-9' } })],
          attempts: [attempt({ id: 'att-2', amountCents: 5000, effectiveDate: '2026-10-14', lifecycle: 'failed', endedOn: '2026-10-19' }),
            attempt({ id: 'att-1', amountCents: 6000, effectiveDate: '2026-10-15' })],
          allocations: [alloc('al-2', 'att-2', K2, 5000, at('2026-10-19')), alloc('al-1', 'att-1', K1, 6000)],
        }), host(withReplaces(openOcc('bill-A', '2026-11-13', 10000), K2, K1), withPayments), '2026-10-22', { from: '2026-09-15', through: '2026-11-19' }),
      },
      {
        // Which successor a key moves to when two list it is T-X11's; only that the order never decides it is asserted.
        label: 'two successors listing one key',
        input: displaceInput(emptyState([], {
          cycles: [cycle(K1, { expected: { amountCents: 10000, basis: 'statement', decisionId: 'd-9' } })],
          attempts: [attempt({ id: 'att-1', amountCents: 6000, effectiveDate: '2026-10-15' })],
          allocations: [alloc('al-1', 'att-1', K1, 6000)],
        }), host(withReplaces(openOcc('bill-A', '2026-11-14', 10000), K1), withReplaces(openOcc('bill-A', '2026-11-13', 10000), K1)), '2026-10-22', { from: '2026-09-15', through: '2026-11-19' }),
      },
    ];
    const reorder = <T>(xs: readonly T[], how: 'reversed' | 'rotated'): T[] =>
      how === 'reversed' ? xs.slice().reverse() : xs.length < 2 ? xs.slice() : [...xs.slice(1), xs[0] as T];
    const variants = (i: DisplaceInput, how: 'reversed' | 'rotated'): { label: string; input: DisplaceInput }[] => {
      const read = (all: boolean, part: 'bills' | 'occurrences' | 'payments' | null): HostBill[] =>
        (all || part === 'bills' ? reorder(i.watchRead, how) : i.watchRead.slice()).map((b) => ({
          ...b,
          occurrences: (all || part === 'occurrences' ? reorder(b.occurrences, how) : b.occurrences.slice()).map((o) => ({
            ...o, payments: all || part === 'payments' ? reorder(o.payments, how) : o.payments.slice(),
          })),
        }));
      return [
        { label: `cycles ${how}`, input: { ...i, cycles: reorder(i.cycles, how) } },
        { label: `attempts ${how}`, input: { ...i, attempts: reorder(i.attempts, how) } },
        { label: `allocations ${how}`, input: { ...i, allocations: reorder(i.allocations, how) } },
        { label: `watch read occurrences ${how}`, input: { ...i, watchRead: read(false, 'occurrences') } },
        { label: `watch read payments ${how}`, input: { ...i, watchRead: read(false, 'payments') } },
        { label: `every collection ${how}`, input: {
          ...i, cycles: reorder(i.cycles, how), attempts: reorder(i.attempts, how), allocations: reorder(i.allocations, how), watchRead: read(true, null),
        } },
      ];
    };
    for (const t of inputs) {
      it(t.label, () => {
        const want = displace(t.input);
        expect(want.proposals.length + want.moves.length).toBeGreaterThan(0);
        for (const how of ['reversed', 'rotated'] as const) {
          for (const v of variants(t.input, how)) expect({ variant: v.label, plan: displace(v.input) }).toEqual({ variant: v.label, plan: want });
        }
      });
    }
  });
});

describe('[logic] code review cycle 18, Slice 2: R5, one key per decision; the seam refuses a repeated key (04; C6; DD-47)', () => {
  const twoReceived = (eventIndex = 0) => ev(eventIndex, interp('bnd-A1', [
    claim('received', [loc(10000, 'paid')], '2026-11-04'), claim('received', [loc(4000, 'paid')], '2026-11-04')]));

  it('[C18-8a][C6: "malformed_evidence"; F5\'s probe] two received claims in one interpretation are refused by malformedEvidence, decide and replay', () => {
    expect(malformedEvidence([twoReceived()])).toEqual([
      { kind: 'repeated_key', eventIndex: 0, binding: { bindingId: 'bnd-A1', revision: 1 }, claimKind: 'received', reason: 'malformed_evidence' },
    ]);
    expect(() => decide(oneEmail('2026-11-04', [twoReceived()]))).toThrow(/repeated_key.*received.*malformed_evidence/);
    // A stored context holding it (built from a well-formed decision's, its interpretation replaced) is refused too.
    const i = oneEmail('2026-11-04', [ev(0, interp('bnd-A1', [claim('received', [loc(10000, 'paid')], '2026-11-04')]))]);
    const p = only(run(i));
    const bad = { ...p.inputs, context: { ...p.inputs.context, interpretations: twoReceived().interpretations } };
    expect(() => replay(i.observation.verdict, bad)).toThrow(/repeated_key/);
  });

  it('[C18-8b][an event index is a position] two events with one index are refused, with no C6 reason', () => {
    const events = [
      ev(0, interp('bnd-A1', [claim('received', [loc(10000, 'paid')], '2026-11-04')])),
      ev(0, interp('bnd-A1', [claim('received', [loc(4000, 'paid')], '2026-11-03')])),
    ];
    expect(malformedEvidence(events)).toEqual([{ kind: 'repeated_event_index', eventIndex: 0 }]);
    expect(() => decide(oneEmail('2026-11-04', events))).toThrow(/repeated_event_index/);
  });

  it('[C18-8c][C6] valid inputs survive: one kind in two events; one kind in two interpretations of one event', () => {
    const twoEvents = [
      ev(0, interp('bnd-A1', [claim('received', [loc(10000, 'paid')], '2026-11-04', { conf: 'C1' })])),
      ev(1, interp('bnd-A1', [claim('received', [loc(4000, 'paid')], '2026-11-04', { conf: 'C2' })])),
    ];
    expect(malformedEvidence(twoEvents)).toEqual([]);
    run(oneEmail('2026-11-04', twoEvents));
    const twoReadings = [ev(0,
      interp('bnd-A1', [claim('received', [loc(10000, 'paid')], '2026-11-04')]),
      interp('bnd-B1', [claim('received', [loc(10000, 'paid')], '2026-11-04')]))];
    expect(malformedEvidence(twoReadings)).toEqual([]);
    run(oneEmail('2026-11-04', twoReadings, {
      bills: [bill({ occurrences: [openOcc('bill-A', '2026-11-15', 10000)] }), bill({ billId: 'bill-B', occurrences: [openOcc('bill-B', '2026-11-15', 10000)] })],
      bindings: [binding(), binding({ bindingId: 'bnd-B1', billId: 'bill-B' })],
      cycles: [cycle(NOV15), cycle('bill-B@2026-11-15')],
    }));
  });

  it('[C18-8c][C6] both problems together are both listed, in canonical order, whatever the supply order', () => {
    const want = [
      { kind: 'repeated_event_index', eventIndex: 0 },
      { kind: 'repeated_key', eventIndex: 0, binding: { bindingId: 'bnd-A1', revision: 1 }, claimKind: 'received', reason: 'malformed_evidence' },
    ];
    const plain = ev(0, interp('bnd-A1', [claim('scheduled', [loc(10000, 'scheduled')], '2026-11-10')]));
    expect(malformedEvidence([twoReceived(), plain])).toEqual(want);
    expect(malformedEvidence([plain, twoReceived()])).toEqual(want);
  });
});

// The following fixtures implement the independently settled synthetic S-69–71 observations.
type Amount = Claim['amounts'][number];
const OCT1 = '2026-10-01', OCT3 = '2026-10-03', OCT6 = '2026-10-06', OCT8 = '2026-10-08', OCT9 = '2026-10-09';

function syntheticInput(ids: readonly string[], events: readonly EngineEvent[], due = '2026-10-15', owed = 10000, scenario = 71): DecideInput {
  const now = at(scenario === 70 ? '2026-10-15' : OCT9);
  const i = input({
    bills: ids.map((x) => bill({
      billId: 'bill-' + x, name: 'Synthetic ' + x, occurrences: [{
        ...openOcc('bill-' + x, due, owed), fingerprint: 'fp' + scenario + '-' + x,
      }]
    })),
    bindings: ids.map((x) => binding({ bindingId: x, billId: 'bill-' + x, accountId: 'acct-' + scenario })),
    cycles: ids.map((x) => cycle('bill-' + x + '@' + due)),
    verdict: { ...verified(now), verifierVersion: 'synthetic-verifier' }, now, events,
  });
  return { ...i, observation: { ...i.observation, id: 'obs-' + scenario, sentAt: at(now.slice(0, 10), '13:00:00.000') } };
}

function finalState(i: DecideInput, ps: readonly DecisionProposal[]): EngineState {
  return ps.reduce((state, p, n) => applyChanges(state, p.changes, n), i as EngineState);
}

function recordFor(p: DecisionProposal, inputs = p.inputs): Decision {
  return {
    id: 'synthetic-decision', billId: p.billId, occurrence: p.occurrence, subject: p.subject,
    revision: 1, ruleId: p.ruleId, rulesVersion: 'synthetic-rules', current: true,
    candidates: [...p.candidates], outcome: p.outcome, result: p.result, reasons: [...p.reasons],
    inputs: JSON.parse(JSON.stringify(inputs)), contentDigest: 'supplied-synthetic-digest', decidedAt: at(OCT9),
  };
}

function identity(p: DecisionProposal) {
  const { subject, billId, occurrence, owner, candidates, cards, changes, effects, outcome, ruleId } = p;
  return { subject, billId, occurrence, owner, candidates, cards, changes, effects, outcome, ruleId, facts: p.inputs.facts };
}

function expectTransport(i: DecideInput, p: DecisionProposal): void {
  const encoded = encode('Decision', recordFor(p));
  const stored = decodeStored('Decision', encoded).inputs;
  for (const wire of [JSON.parse(JSON.stringify(p.inputs)), stored]) {
    expect(wire).toEqual(p.inputs);
    const decoded = decodeDecisionInputs(deepFreeze(wire));
    expect(decoded).not.toBeNull();
    expect(replay(i.observation.verdict, decoded!)).toEqual({ outcome: p.outcome, ruleId: p.ruleId, facts: p.inputs.facts });
    expect(identity(replayProposal(i.observation.verdict, decoded!))).toEqual(identity(p));
  }
}

function decideVariants(i: DecideInput): DecisionProposal[] {
  const initial = JSON.stringify(i);
  const ps = decide(deepFreeze(i));
  for (const p of ps) expectTransport(i, p);
  const raw = ps.map((p) => JSON.stringify(p.inputs.context));
  for (const { input: other } of orderVariants(i)) {
    const otherBytes = JSON.stringify(other);
    const result = decide(deepFreeze(other));
    expect(result).toEqual(ps);
    expect(result.map((p) => JSON.stringify(p.inputs.context))).toEqual(raw);
    expect(JSON.stringify(other)).toBe(otherBytes);
  }
  expect(JSON.stringify(i)).toBe(initial);
  return ps;
}

describe('[logic] synthetic S-69 semantic amount authority (C18-3b–e, 3l, 3n–q)', () => {
  const due = loc(10000, 'due'), balance = loc(50000, 'balance'), paid = loc(10000, 'paid');
  const key = 'bill-A@2026-10-07';
  const base = (c: ClaimView, owed = 10000, ids = ['A']) => {
    const i = syntheticInput(ids, [ev(0, ...ids.map((id) => interp(id, [c])))], '2026-10-07', owed, 69);
    return {
      ...i, bindings: i.bindings.map((v) => ({
        ...v, statementLabel: { label: 'Amount due', meaning: 'due', confirmed: true },
      }))
    };
  };
  const withP = (i: DecideInput, cents: number, confirmation = true): DecideInput => ({
    ...i, attempts: [attempt({
      id: 'P', effectiveDate: OCT6, amountCents: cents, evidenceIds: ['obs-old'],
      ...(confirmation ? { confirmationNumber: 'CONF100' } : {})
    })],
    allocations: [alloc('AP', 'P', key, cents)],
    cycles: [cycle(key, { expected: { amountCents: i.host[0]!.occurrences[0]!.owedCents, basis: 'statement', decisionId: null } })],
  });
  const qualify = (i: DecideInput, digest: string): DecideInput => ({
    ...i,
    bindings: i.bindings.map((v) => ({ ...v, autoBasis: { templateId: 'synthetic-template', digest }, directoryEntryId: 'synthetic-entry' })),
  });
  const schedule = (i: DecideInput, date: string): DecideInput => ({
    ...i,
    attempts: [attempt({
      id: 'S', amountCents: 10000, effectiveDate: date, source: 'scheduled', lifecycle: 'scheduled',
      scheduleId: 'SCH69', evidenceIds: ['obs-z', 'obs-a']
    })], allocations: [alloc('AS', 'S', key, 10000)],
    cycles: [cycle(key, { holdEndsAt: at(OCT9), backupReminderAt: at(OCT9) })],
  });

  it.each(['R1', 'R2', 'R3', 'R4', 'R5', 'R6'])('%s received display and financial authority', (id) => {
    const hasPaid = id === 'R1' || id === 'R5', mixed = id === 'R3' || id === 'R4';
    const amounts = hasPaid ? [loc(9999, 'due'), loc(4000, 'paid')] : mixed ? [due, balance] :
      id === 'R6' ? [tpl(10000, 'due', 'synthetic-t69', 'loc-template-due')] : [due];
    const owed = hasPaid ? 4000 : id === 'R3' ? 50000 : 10000;
    let i: DecideInput = base(claim('received', amounts, OCT6), owed, id === 'R4' ? ['A', 'B'] : ['A']);
    if (id === 'R5') i = { ...i, bindings: i.bindings.map((v) => ({ ...v, autoLevel: 'ask' })) };
    if (id === 'R6') i = qualify(i, 'synthetic-t69');
    const p = only(decideVariants(i));
    expect(p.ruleId).toBe(id === 'R1' ? 'R9.auto' : 'R9.ask');
    expect(p.cards[0]?.amountCents).toBe(hasPaid ? 4000 : mixed ? 50000 : 10000);
    expect(p.ownerLocator).toBe(hasPaid ? 'loc-paid' : mixed ? 'loc-balance' : id === 'R6' ? 'loc-template-due' : 'loc-due');
    if (id === 'R6') expect(p.templateDigest).toBe('synthetic-t69');
    if (!hasPaid) expect(p.inputs.facts).toMatchObject({ paid: false, source: 'generic', match: 'no_basis' });
    if (id === 'R4') expect(p.cards[0]?.billIds).toEqual(['bill-A', 'bill-B']);
    const end = finalState(i, [p]);
    expect(end.attempts).toHaveLength(id === 'R1' ? 1 : 0);
    expect(end.allocations).toHaveLength(id === 'R1' ? 1 : 0);
    expect(view(end, key).remainingCents).toBe(id === 'R1' ? 0 : owed);
    if (id === 'R4') expect(view(end, 'bill-B@2026-10-07').remainingCents).toBe(10000);
  });

  it.each(['S1', 'S2', 'S3', 'S4', 'S5', 'S6'])('%s scheduled meaning controls matching, writes and holds', (id) => {
    const usable = ['S4', 'S5', 'S6'].includes(id), cents = id === 'S6' ? 1000 : 10000;
    const amount = id === 'S5' ? tpl(cents, 'scheduled', 'synthetic-s69', 'loc-due-template') : loc(cents, 'scheduled');
    const owed = id === 'S2' ? 50000 : 10000;
    let i: DecideInput = base(claim('scheduled', usable ? [amount] : [due, balance], id === 'S3' ? OCT9 : OCT8,
      id === 'S3' ? { scheduleId: 'SCH69' } : {}), owed);
    if (id === 'S3') i = schedule(i, OCT8);
    if (id === 'S5') i = qualify(i, 'synthetic-s69');
    const p = only(decideVariants(i)), end = finalState(i, [p]);
    expect(p.ruleId).toBe(id === 'S3' ? 'R8.same_payment' : id === 'S4' || id === 'S5' ? 'R8.pending' : 'R8.notice');
    expect(p.ownerLocator).toBe(usable ? amount.locatorId : undefined);
    if (!usable) expect(p.inputs.facts).toMatchObject({ money: 'no_basis' });
    expect(p.changes.some((c) => c.kind === 'set_hold')).toBe(id === 'S4' || id === 'S5');
    const combined = combineFacts(i.host[0]!.occurrences[0]!, cycleFacts(key, end));
    expect(combined.countedPayments).toEqual([]);
    expect(combined.remainingCents).toBe(owed);
    expect(combined.notYetScheduledCents).toBe(owed - (usable ? cents : id === 'S3' ? 10000 : 0));
    if (id === 'S5') expect(p.templateDigest).toBe('synthetic-s69');
    if (id === 'S3') {
      expect(p.changes.map((c) => c.kind)).toEqual(['attach_evidence']);
      expect(end.attempts[0]).toMatchObject({ id: 'S', amountCents: 10000, effectiveDate: OCT8, evidenceIds: ['obs-z', 'obs-a', 'obs-69'] });
      expect(end.cycles).toEqual(i.cycles);
      expect(end.allocations).toEqual(i.allocations);
    } else {
      expect(end.attempts.map((a) => a.amountCents)).toEqual(usable ? [cents] : []);
      expect(end.allocations.map((a) => a.amountCents)).toEqual(usable ? [cents] : []);
    }
  });

  it.each(['C1', 'C2', 'C3', 'C4', 'C5', 'C6'])('%s credit requires the credit meaning or independent named payment', (id) => {
    const owed = id === 'C2' || id === 'C6' ? 50000 : 10000;
    const amounts = id === 'C4' ? [loc(7000, 'paid'), loc(10000, 'credit')] : [paid, balance];
    let i: DecideInput = base(claim('credit', amounts, OCT9, id === 'C3' ? { conf: 'CONF100' } : {}), owed);
    if (id === 'C5' || id === 'C6') i = { ...i, host: [bill({ occurrences: [settledOcc('bill-A', '2026-10-07', owed, 'H', OCT6)] })] };
    else i = withP(i, owed);
    const p = only(decideVariants(i));
    const matches = id === 'C3' || id === 'C4';
    expect(p.ruleId).toBe(matches ? 'R4.credit.ask' : 'R4.credit.ignore');
    expect(p.cards).toHaveLength(matches ? 1 : 0);
    if (matches) expect(p.cards[0]?.attempts).toEqual([{ id: 'P' }]);
    expect(p.ownerLocator).toBe(id === 'C4' ? 'loc-credit' : undefined);
    expect(p.cards[0]?.amountCents).toBe(id === 'C4' ? 10000 : undefined);
    expect(p.changes).toEqual([]);
    expect(view(i, key).remainingCents).toBe(0);
  });

  it.each(['F1', 'F2', 'F2z', 'F3', 'F4', 'F5', 'F6', 'F7', 'F8', 'F9', 'F10'])('%s correction cardinality and identifier precedence', (id) => {
    const unusable: Amount[] = [{ ...loc(undefined, 'balance', 'foreign'), currency: 'unsupported' }, loc(undefined, 'due', 'unset')];
    const amounts: Record<string, Amount[]> = {
      F1: [loc(20000, 'balance'), paid], F2: [due], F2z: [loc(0, 'balance', 'loc-zero')], F3: unusable,
      F4: [due, loc(20000, 'balance')], F5: [due, ...unusable], F6: [paid, loc(20000, 'scheduled')],
      F7: [due, loc(20000, 'balance')], F8: unusable, F9: [paid, loc(20000, 'balance')], F10: [due, loc(20000, 'balance')],
    };
    const opts = id === 'F10' ? { scheduleId: 'SCH69' } : id === 'F7' || id === 'F8' ? { conf: 'CONF100' } : id === 'F9' ? { conf: 'OTHER999' } : {};
    const given = base(claim(id === 'F10' ? 'cancelled' : 'failed', amounts[id]!, OCT8, opts));
    const i = id === 'F10' ? schedule(given, OCT6) : withP(given, id === 'F2z' ? 0 : 10000, !['F2', 'F2z', 'F3', 'F4', 'F5'].includes(id));
    const p = only(decideVariants(i)), end = finalState(i, [p]);
    const unresolved = ['F3', 'F4', 'F9'].includes(id), open = ['F2z', 'F10'].includes(id);
    expect(p.ruleId).toBe(unresolved ? 'R6.failed.reconcile' : open ? 'R6.open.alert' : 'R6.failed.reopen');
    expect(end.allocations[0]?.reversedAt !== undefined).toBe(!unresolved);
    expect(end.attempts[0]?.endedOn).toBe(unresolved ? undefined : OCT8);
    expect(view(end, key).remainingCents).toBe(unresolved ? 0 : 10000);
    if (['F3', 'F4', 'F7', 'F8', 'F10'].includes(id)) expect(p.ownerLocator).toBeUndefined();
    if (id === 'F2z') expect(p.ownerLocator).toBe('loc-zero');
  });

  it.each(['T1', 'T2'])('%s minimum-due target and actual provenance', (id) => {
    const amounts = [loc(3500, 'due'), loc(50000, 'statement_balance', 'loc-statement')];
    if (id === 'T2') amounts.push(loc(2500, 'minimum_due', 'loc-minimum'));
    const i = base(claim('statement', amounts, OCT1), 50000);
    const p = only(decideVariants({ ...i, host: i.host.map((b) => ({ ...b, cardTarget: 'minimum_due' })) }));
    expect(p.ruleId).toBe('R7.statement');
    expect(p.ownerLocator).toBe(id === 'T1' ? 'loc-statement' : 'loc-minimum');
    expect(finalState(i, [p]).cycles[0]?.expected).toMatchObject({ amountCents: id === 'T1' ? 50000 : 2500, basis: id === 'T1' ? 'statement' : 'minimum_due' });
  });
});

const received = (amount = 10000, date = OCT3, conf?: string) => claim('received', [loc(amount, 'paid')], date, conf === undefined ? {} : { conf });
const scheduled = (amount = 5000) => claim('scheduled', [loc(amount, 'scheduled')], '2026-10-04');
const sourceHistories: Readonly<Record<'identity' | 'pastdue' | 'statement' | 'primary', DecideInput>> = require('./syntheticS71.json');

function rangeHistory(joined: boolean, label: boolean, amount: number): DecideInput {
  const t = claim('statement', [label ? loc(10000, 'due') : gen(10000, 'due')], OCT1), r = received(amount);
  const i = syntheticInput(['B'], joined ? [ev(0, interp('B', [t, r]))] : [ev(0, interp('B', [t])), ev(1, interp('B', [r]))]);
  return {
    ...i, host: i.host.map((b) => ({ ...b, amount: { kind: 'varies' } })), bindings: i.bindings.map((b) => ({
      ...b, rangeIsWholeBill: true, ...(label ? { statementLabel: { label: 'Amount due', meaning: 'due', confirmed: true } } : {}),
    }))
  };
}

describe('[logic] synthetic S-70 ordering, refusal and genuine other-event permutations', () => {
  it.each([[9, 10, 11], [0, 1]])('ordered receipt events beginning at %i never compare dates before indexes', (...indexes) => {
    const ids = indexes[0] === 9 ? ['NINE100', 'TEN100', 'ELEVEN100'] : ['ZERO100', 'ONE100'];
    const events = indexes.map((n, k) => ev(n, interp('A', [received(4000, k === 1 ? '2026-10-05' : OCT6, ids[k])])));
    const i = syntheticInput(['A'], events, '2026-10-07', 4000, 70), ps = decideVariants(i);
    expect(ps.map((p) => p.outcome)).toEqual(indexes.map((_, k) => k === 0 ? 'auto' : 'ask'));
    expect(finalState(i, ps).attempts.map((a) => a.confirmationNumber)).toEqual([ids[0]]);
    for (const [n, p] of ps.entries()) {
      expect(p.inputs.context.eventKey).toBe(indexes[n] + ':received');
      const ctx = p.inputs.context, reversed = ctx.otherEvents.slice().reverse();
      if (indexes.length === 3) expect(reversed).not.toEqual(ctx.otherEvents);
      expect(identity(replayProposal(i.observation.verdict, { ...p.inputs, context: { ...ctx, otherEvents: reversed } }))).toEqual(identity(p));
    }
  });

  it.each(['O1', 'O6'])('%s correction rank, then date and kind, preserves the first ending', (id) => {
    const date = '2026-10-12', key = 'bill-A@2026-10-07';
    const f = claim('failed', [loc(10000, 'paid')], date, { conf: 'CONF100' });
    const r = claim('returned', [loc(10000, 'paid')], id === 'O6' ? date : '2026-10-14', { conf: 'CONF100' });
    const i = {
      ...syntheticInput(['A'], [ev(0, interp('A', [r, f]))], '2026-10-07', 10000, 70),
      attempts: [attempt({ id: 'P', amountCents: 10000, effectiveDate: OCT6, confirmationNumber: 'CONF100', evidenceIds: ['obs-z', 'obs-a'] })],
      allocations: [alloc('AP', 'P', key, 10000)], cycles: [cycle(key, { expected: { amountCents: 10000, basis: 'statement', decisionId: null } })]
    };
    const ps = decideVariants(i), end = finalState(i, ps);
    expect(ps.map((p) => p.inputs.context.claimKind)).toEqual(['failed', 'returned']);
    expect(end.attempts[0]).toMatchObject({ endedOn: date, evidenceIds: ['obs-z', 'obs-a', 'obs-70'] });
    expect(view(end, key).remainingCents).toBe(10000);
  });

  it.each(['O4', 'O5'])('%s canonical view and accepted signer', (id) => {
    const i = syntheticInput(['A'], [], '2026-10-07', 4000, 70);
    const v = i.bindings[0]!, c = received(4000, OCT6, 'REV100');
    const views = id === 'O4' ? [9, 10].map((revision) => ({ ...v, revision })) :
      ['z', 'a'].map((s) => ({ ...v, signingDomains: [v.senderDomain, s + '.' + v.senderDomain] }));
    const events = [ev(0, ...(id === 'O4' ? [9, 10] : [1]).map((r) => interp('A', [c], r)))];
    const q = {
      ...i, bindings: views, events, observation: {
        ...i.observation, verdict: {
          ...i.observation.verdict,
          verifiedSigners: [{ domain: 'z.acmepower.example', selector: 's2' }, { domain: 'acmepower.example', selector: 's1' }]
        }
      }
    };
    const p = only(decideVariants(q));
    if (id === 'O4') expect(p.inputs.context.state.bindings.map((v) => v.revision)).toEqual([9, 10]);
    else {
      expect(p.inputs.context.state.bindings[0]?.signingDomains).toEqual(['a.acmepower.example', 'acmepower.example']);
      expect(p.acceptedSigner).toBe('acmepower.example');
    }
  });

  it.each(['M1', 'M2', 'M3', 'M4', 'M5', 'M6', 'M7'])('%s repeated-key guard and direct owner boundary', (id) => {
    const a = received(10000, OCT6, 'ONE100'), b = received(4000, OCT6, 'TWO100'), mixed = (c: ClaimView) => ({ ...c, amounts: [...c.amounts, loc(9999, 'due')] });
    const events: Record<string, EngineEvent[]> = {
      M1: [ev(0, interp('A', [a, b]))], M2: [ev(7, interp('A', [b])), ev(7, interp('A', [scheduled(4000)]))],
      M3: [ev(0, interp('A', [received(4000, OCT6, 'ONE100')])), ev(1, interp('A', [b]))],
      M4: [ev(0, interp('A', [received(4000, OCT6, 'ONE100')]), interp('B', [b]))],
      M5: [ev(7, interp('A', [a, b])), ev(7, interp('A', [scheduled(4000)]))],
      M6: [ev(0, interp('A', [mixed(a), mixed(b)]))], M7: [ev(0, interp('A', [a]), interp('A', [b]))],
    };
    const i = syntheticInput(id === 'M4' ? ['A', 'B'] : ['A'], events[id]!, '2026-10-07', 4000, 70);
    const errors = malformedEvidence(i.events);
    if (['M3', 'M4', 'M7'].includes(id)) {
      expect(errors).toEqual([]); const ps = decideVariants(i);
      if (id === 'M3') expect(ps.map((p) => p.outcome)).toEqual(['auto', 'ask']);
      if (id === 'M4') expect(ps[0]?.outcome).toBe('ask');
      return;
    }
    const index = id === 'M2' || id === 'M5' ? 7 : 0;
    const repeated = { kind: 'repeated_key', eventIndex: index, binding: { bindingId: 'A', revision: 1 }, claimKind: 'received', reason: 'malformed_evidence' };
    const expected = [...(index === 7 ? [{ kind: 'repeated_event_index', eventIndex: 7 }] : []), ...(id === 'M2' ? [] : [repeated])];
    expect(errors).toHaveLength(expected.length);
    expect(errors).toEqual(expect.arrayContaining(expected));
    const good = only(decide({ ...i, events: [ev(index, interp('A', [b]))] })).inputs;
    for (const candidate of [i, ...orderVariants(i).map((v) => v.input)]) {
      const before = JSON.stringify(candidate), [first, ...otherEvents] = deepFreeze(candidate.events);
      expect(malformedEvidence(candidate.events)).toEqual(errors);
      for (const e of expected) {
        expect(() => decide(candidate)).toThrow(e.kind);
        expect(() => replay(i.observation.verdict, { ...good, context: { ...good.context, interpretations: first!.interpretations, otherEvents } })).toThrow(e.kind);
      }
      expect(() => resolveOwner({ event: first!, email: candidate.events, state: candidate, calendar: bankingCalendar(i.calendar) })).not.toThrow();
      expect(JSON.stringify(candidate)).toBe(before);
    }
  });
});

describe('[logic] synthetic S-71 original cached unit and v2 transport', () => {
  it.each([true, false])('[C18-11a] one event caches its owner; separate events select after prior changes (joined=%s)', (joined) => {
    for (const [label, amount] of [[false, 10000], [true, 10000], [true, 9000]] as const) {
      const i = rangeHistory(joined, label, amount), ps = decideVariants(i), p = ps[1]!;
      const match = label ? amount === 10000 ? 'equal' : 'below' : joined ? 'in_range_on' : 'no_basis';
      expect(p.inputs.facts).toMatchObject({ paid: true, match });
      expect(p.ruleId).toBe(['equal', 'in_range_on'].includes(match) ? 'R9.auto' : 'R9.ask');
      expect(p.inputs.context.eventKey).toBe((joined ? '0' : '1') + ':received');
      expect(p.inputs.context.state.bindings[0]?.statementSeen).toBe(true);
      if (joined) expect(p.inputs.context.selectionState?.bindings[0]?.statementSeen).toBe(false);
      else expect(p.inputs.context.selectionState).toBeNull();
      expect(view(finalState(i, ps), 'bill-B@2026-10-15').remainingCents).toBe(p.outcome === 'auto' ? 0 : 10000);
    }
  });

  it('[C18-11b/c] first actual resolution includes earlier provisional writes; a gained credit keeps that selection', () => {
    const OA = 'bill-A@2026-10-15', OB = 'bill-B@2026-10-15';
    const i = syntheticInput(['A', 'B'], [
      ev(0, interp('B', [received()])), ev(1, interp('A', [scheduled()]), interp('B', [scheduled()])),
    ]);
    const p = decideVariants(i)[1]!;
    expect(p).toMatchObject({ subject: { eventKey: '1:scheduled' }, occurrence: OA, ruleId: 'R8.notice' });
    expect(p.inputs.context.selectionState).toBeNull();
    expect(p.inputs.context.state.attempts).toMatchObject([{ id: '@0:0', billId: 'bill-B' }]);
    const tail: DecideInput = {
      ...i,
      attempts: [attempt({ id: 'EB', billId: 'bill-B', amountCents: 10000, effectiveDate: OCT1, confirmationNumber: 'EB100', evidenceIds: ['obs-z', 'obs-a'] })],
      allocations: [alloc('AEB', 'EB', OB, 10000)], cycles: [cycle(OA), cycle(OB, { expected: { amountCents: 10000, basis: 'statement', decisionId: null } })],
      events: [ev(0, interp('B', [claim('failed', [loc(10000, 'paid')], '2026-10-02', { conf: 'EB100' })])),
      ev(2, interp('A', [received()])), ev(1, interp('A', [scheduled()]), interp('B', [scheduled(), claim('credit', [loc(10000, 'credit')], '2026-10-04')]))],
    };
    const ps = decideVariants(tail), last = ps[ps.length - 1]!, first = ps.find((v) => v.inputs.context.eventKey === '1:scheduled')!;
    expect(last).toMatchObject({ subject: { eventKey: '1:credit' }, billId: 'bill-B', occurrence: OB });
    expect(last.inputs.context.selectionState).toEqual(first.inputs.context.state);
    expect(last.inputs.context.state.attempts).toEqual(expect.arrayContaining([expect.objectContaining({ billId: 'bill-B', source: 'scheduled', amountCents: 5000 })]));
    expect(view(finalState(tail, ps), OB).remainingCents).toBe(10000);
  });

  it.each(['identity', 'pastdue', 'statement', 'primary'] as const)('[C18-11c–e] exact S-71 I invocation %s', (name) => {
    const i = sourceHistories[name], ps = decideVariants(i);
    const key = { identity: '0:credit', pastdue: '0:past_due', statement: '1:statement', primary: '1:returned' }[name];
    const p = ps.find((v) => v.inputs.context.eventKey === key)!;
    expect(p.inputs.context.selectionState).not.toBeNull();
    const binding = { bindingId: 'A', revision: name === 'identity' ? 2 : 1 };
    if (name === 'identity') {
      expect(p.owner).toMatchObject({ binding });
      expect(p.inputs.context.selectionState?.attempts).toEqual(expect.arrayContaining([expect.objectContaining({ id: 'S', amountCents: 5000 })]));
      expect(p.inputs.context.state.attempts).toEqual(expect.arrayContaining([expect.objectContaining({ id: 'S', amountCents: 7000 })]));
    } else if (name === 'pastdue') {
      expect(p).toMatchObject({ ruleId: 'R6.open.alert', occurrence: 'bill-A@2026-09-07', owner: { binding } });
    } else if (name === 'statement') {
      expect(p).toMatchObject({ ruleId: 'R7.statement', occurrence: 'bill-A@2026-10-07', owner: { binding } });
      expect(p.changes).toContainEqual(expect.objectContaining({ kind: 'apply_statement', occurrence: 'bill-A@2026-10-07' }));
    } else {
      expect(p.occurrence).toBe('bill-A@2026-10-07');
      expect(p.ruleId).toBe('R6.already_ended');
      expect(p.owner).toEqual({ kind: 'existing_attempt', attemptId: 'AA' });
      expect(p.changes).toEqual([{ kind: 'attach_evidence', attempt: { id: 'AA' }, observationId: 'obs-1' }]);
      expect(ps.map((q) => q.inputs.context.eventKey)).toEqual(['0:statement', '1:failed', '2:failed', '1:returned']);
      expect(ps[1]?.changes).toContainEqual(expect.objectContaining({ kind: 'reverse_allocation', allocationId: 'ALA' }));
      expect(ps.flatMap((q) => q.changes).filter((c) => c.kind === 'reverse_allocation' && c.allocationId === 'ALA')).toHaveLength(1);
      const end = finalState(i, ps);
      expect(end.attempts.find((a) => a.id === 'AA')?.endedOn).toBe('2026-10-03');
      expect(view(end, 'bill-A@2026-10-07').remainingCents).toBe(10000);
      expect(view(end, 'bill-B@2026-10-07').remainingCents).toBe(5000);
    }
  });
});

const OA = 'bill-A@2026-10-15', OB = 'bill-B@2026-10-15', HIST = 'history@2026-08-15';
function pending(id: string, billId: string, occurrence: string, countedEmailPayments: string[]): PendingManualPayment {
  return {
    operationId: id, billId, occurrence, amountCents: 10000, amountSource: 'user', countedEmailPayments,
    paidOn: OCT3, paidAt: at(OCT3), timeZone: 'America/New_York', settlementIntent: 'settled',
    expectedFingerprint: 'fp71-' + billId.slice(5), state: 'saving', decisionId: null
  };
}

function population(): DecideInput {
  const i = syntheticInput(['A', 'B'], [ev(0, interp('A', [received()])), ev(2, interp('C', [received(3000)])),
  ev(3, interp('U', [received(3000)])), ev(4, interp('A', [scheduled()]), interp('U', [scheduled()]))]);
  return {
    ...i, bindings: [...i.bindings, { ...i.bindings[0]!, signingDomains: ['z.acmepower.example', 'acmepower.example', 'acmepower.example'] },
    { ...i.bindings[0]!, revision: 2, current: false }, binding({ bindingId: 'C', billId: 'bill-A' }), binding({ bindingId: 'U', billId: 'bill-U' })],
    host: [i.host[0]!, { ...i.host[1]!, occurrences: i.host[1]!.occurrences.map((o) => ({ ...o, replaces: [] })) }],
    cycles: [...i.cycles, cycle(HIST, {
      billId: 'bill-H', openRedacted: { paymentsToCheck: ['pay-z', 'pay-a', 'pay-a'] },
      expected: { amountCents: 10000, basis: 'statement', decisionId: null }
    })],
    attempts: [attempt({ id: '@0:0', billId: 'bill-A', amountCents: 4000, effectiveDate: '2026-10-02', source: 'recorded', evidenceIds: ['obs-z', 'obs-a'] }),
    attempt({ id: 'Z', billId: 'bill-H', amountCents: 6000, effectiveDate: '2026-08-01', source: 'recorded', evidenceIds: ['old-z', 'old-a'] })],
    allocations: [{ ...alloc('L', '@0:0', HIST, 4000), billId: 'bill-B' }],
    overlays: [{
      id: 'V', billId: 'bill-B', paymentId: 'pay-cross', amountCents: 3000, effectiveDate: '2026-10-02', status: 'confirmed',
      evidenceIds: ['ov-z', 'ov-a'], decisionId: null
    }],
    pending: [pending('op-z', 'bill-B', OB, ['@0:0', 'Z', 'Z']), pending('op-a', 'bill-B', OB, [])],
  };
}

function captureAt(i: DecideInput, selection: EngineState, evaluation: EngineState): DecisionProposal {
  const env = envOf(canonicalInput(i)), event = env.events[0]!;
  const owner = resolveEvent({ event, state: canonicalState(selection), email: env.events, calendar: env.calendar });
  return decideUnit(unitsOf(event, owner)[0]!, evaluation, env, 0, selection);
}

function assertContextPermutations(i: DecideInput, p: DecisionProposal): void {
  const ctx = p.inputs.context, paths = new Set<string>();
  mapContext(ctx, (path, xs) => { if (xs.length > 1) paths.add(path); return xs.slice(); });
  for (const path of [...paths, '*']) for (const reverse of [true, false]) {
    const variant = mapContext(ctx, (name, xs) => name !== path && path !== '*' ? xs.slice() : reverse ? xs.slice().reverse() : rotate(xs));
    const bytes = JSON.stringify(variant);
    expect(canonicalContext(variant)).toEqual(ctx);
    expect(identity(replayProposal(i.observation.verdict, { ...p.inputs, context: deepFreeze(variant) }))).toEqual(identity(p));
    expect(JSON.stringify(variant)).toBe(bytes);
  }
}

describe('[logic] synthetic S-71 complete state, global joins, pairing and envelope', () => {
  it.each(['equal', 'nonfocal', 'history', 'option', 'billmove'])('[C18-11f/h] direct capture %s retains the complete typed populations', (mode) => {
    const i = population();
    let sel: EngineState = stateOf(i), end: EngineState = sel;
    if (mode === 'equal') end = stateOf(mapInput({ ...i, reportedFailures: [] }, (_n, xs) => xs.slice().reverse()));
    if (mode === 'equal') sel = { ...sel, reportedFailures: [] };
    if (mode === 'nonfocal') end = { ...sel, bindings: sel.bindings.map((b) => b.bindingId === 'U' ? { ...b, rangeIsWholeBill: true } : b) };
    if (mode === 'history') end = { ...sel, attempts: sel.attempts.map((a) => a.id === '@0:0' ? { ...a, evidenceIds: [...a.evidenceIds, 'obs-71'] } : a) };
    if (mode === 'option') end = { ...sel, reportedFailures: [] };
    if (mode === 'billmove') sel = { ...sel, bindings: sel.bindings.map((b) => b.bindingId === 'C' ? { ...b, billId: 'bill-B' } : b) };
    const before = JSON.stringify([sel, end]);
    const p = captureAt(i, deepFreeze(sel), deepFreeze(end)), c = p.inputs.context;
    expect(c.state).toEqual(canonicalState(end));
    expect(c.selectionState).toEqual(mode === 'equal' ? null : canonicalState(sel));
    expect(c.otherEvents.map((e) => [e.eventIndex, e.interpretations.map((r) => r.binding.bindingId)])).toEqual([[2, ['C']], [4, ['A']]]);
    expect(c.state.bindings).toHaveLength(6);
    expect(c.state.host).toHaveLength(2);
    expect(c.state.cycles).toHaveLength(3);
    expect(c.state.attempts).toHaveLength(2);
    expect(c.state.allocations).toHaveLength(1);
    expect(c.state.overlays).toHaveLength(1);
    expect(c.state.pending).toHaveLength(2);
    expect(c.state.overlays[0]?.evidenceIds).toEqual(['ov-z', 'ov-a']);
    expect(c.state.host[0]!.occurrences[0]).not.toHaveProperty('replaces');
    expect(c.state.host[1]!.occurrences[0]?.replaces).toEqual([]);
    expect(c.state.pending[1]?.countedEmailPayments).toEqual(['@0:0', 'Z', 'Z']);
    expect(c.state.cycles.find((cs) => cs.occurrence === HIST)?.openRedacted?.paymentsToCheck).toEqual(['pay-a', 'pay-a', 'pay-z']);
    expectTransport(i, p); assertContextPermutations(i, p); expect(JSON.stringify([sel, end])).toBe(before);
  });

  it('[C18-11f] each unordered path in the optional selection snapshot can be permuted independently', () => {
    const base = population();
    const host = base.host[0]!;
    const pair = ['Y', 'X'].map((id) => settledOcc('bill-A', '2026-10-15', 1500, id, OCT3).payments[0]!);
    const fail = claim('failed', [loc(700, 'balance'), loc(800, 'due')], OCT1, {
      identifiers: [{ meaning: 'unknown', value: 'Z' }, { meaning: 'unknown', value: 'A' }],
    });
    const q: DecideInput = {
      ...base,
      host: [{ ...host, occurrences: [
        { ...host.occurrences[0]!, replaces: ['old-z', 'old-a'], payments: pair },
        openOcc('bill-A', '2026-11-15', 10000),
      ] }, base.host[1]!],
      allocations: [...base.allocations, { ...base.allocations[0]!, id: 'other-allocation' }],
      overlays: [...base.overlays, { ...base.overlays[0]!, id: 'other-overlay' }],
      reportedFailures: ['z', 'a'].map((id) => ({ billId: 'bill-H', observationId: id, claim: fail })),
    };
    const selection = stateOf(q);
    const unit = captureAt(q, selection, { ...selection, reportedFailures: [] });
    const paths = new Set<string>();
    mapContext(unit.inputs.context, (path, values) => {
      if (path.startsWith('selectionState.') && values.length >= 2) {
        paths.add(path.slice('selectionState.'.length).replace(/\[\d+\]/g, '[]'));
      }
      return values.slice();
    });
    // Two of the 18 state array paths are ordered evidence and must never be permuted.
    expect([...paths].sort()).toEqual([
      'bindings', 'bindings[].signingDomains', 'host', 'host[].occurrences', 'host[].occurrences[].payments',
      'host[].occurrences[].replaces', 'cycles', 'cycles[].paymentsToCheck', 'attempts', 'allocations',
      'overlays', 'pending', 'pending[].countedEmailPayments', 'reportedFailures',
      'reportedFailures[].claim.amounts', 'reportedFailures[].claim.identifiers',
    ].sort());
    expectTransport(q, unit);
    assertContextPermutations(q, unit);
  });

  it.each(['cross', 'key', 'kind', 'occ', 'pending', 'attempt', 'holder', 'linked'])('[C18-11g] global joins %s preserve every competitor and duplicate', (mode) => {
    const i = syntheticInput(['A', 'B'], [ev(0, interp('A', [received()]))]);
    const h = settledOcc('bill-A', '2026-10-15', 10000, 'H', OCT3), match = !['key', 'kind'].includes(mode);
    let q: DecideInput = {
      ...i, host: [{ ...i.host[0]!, occurrences: [h] }, i.host[1]!],
      overlays: [{
        id: mode === 'kind' ? 'H' : 'V', paymentId: match ? 'H' : 'H-other', billId: 'bill-B', status: 'failed',
        failedOn: '2026-10-04', evidenceIds: ['ov-z', 'ov-a'], decisionId: null
      }]
    };
    if (mode === 'occ') q = { ...q, host: [q.host[0]!, { ...q.host[1]!, occurrences: [{ ...q.host[1]!.occurrences[0]!, key: OA }] }] };
    if (mode === 'pending') q = { ...q, pending: [pending('op-E', 'bill-B', OA, ['email-X', 'email-Y'])] };
    if (['attempt', 'holder', 'linked'].includes(mode)) q = {
      ...q, attempts: ['A', 'B'].map((b) => attempt({
        id: 'SAME', billId: 'bill-' + b, amountCents: b === 'A' ? 4000 : 6000, effectiveDate: b === 'A' ? '2026-10-02' : OCT3,
        source: 'recorded', evidenceIds: ['obs-z', 'obs-a'], ...(mode === 'linked' && b === 'A' ? { confirmationNumber: 'LINK100' } : {}),
      }))
    };
    if (['holder', 'linked'].includes(mode)) q = {
      ...q, cycles: [...q.cycles, cycle(HIST, { billId: 'bill-H' })],
      allocations: [{ ...alloc('LH', 'SAME', HIST, 4000), billId: 'bill-B' }]
    };
    if (mode === 'linked') q = {
      ...q, allocations: [...q.allocations, alloc('LA', 'SAME', OA, 4000)],
      events: [ev(0, interp('A', [claim('failed', [loc(4000, 'paid')], '2026-10-04', { conf: 'LINK100' })]))]
    };
    const p = only(decideVariants(q)), s = p.inputs.context.state;
    expect(s).toEqual(canonicalState(stateOf(q)));
    expect(s.overlays[0]?.paymentId).toBe(match ? 'H' : 'H-other');
    if (mode === 'linked') {
      expect(p.inputs.facts).toMatchObject({ role: 'failed', link: 'one' });
      expect(p.owner).toMatchObject({ kind: 'existing_attempt', attemptId: 'SAME' });
      expect(s.allocations).toHaveLength(2);
    }
  });

  it.each(['explicit', 'inferred', 'excluded'])('[C18-11e] %s host/email pairing after codec transport', (mode) => {
    const i = syntheticInput(['A', 'B'], [ev(0, interp('A', [received()]))]);
    const h = settledOcc('bill-A', '2026-10-15', 10000, 'H', OCT3), explicit = mode === 'explicit';
    const q: DecideInput = {
      ...i, host: [{ ...i.host[0]!, occurrences: [h] }, i.host[1]!],
      cycles: [cycle(OA, { expected: { amountCents: 10000, basis: 'statement', decisionId: null } }), cycle(OB)],
      attempts: [{ ...attempt({ id: 'P', amountCents: 10000, effectiveDate: OCT3, evidenceIds: ['obs-z', 'obs-a'] }), ...(explicit ? { linkedPaymentId: 'H' } : {}) }],
      allocations: [{ ...alloc('AP', 'P', OA, 10000), ...(explicit ? { mergedAt: at(OCT3) } : {}) }],
      overlays: explicit ? [{ id: 'OF', billId: 'bill-A', paymentId: 'H', status: 'confirmed', evidenceIds: ['obs-z', 'obs-a'], decisionId: null }] : [],
      pending: mode === 'excluded' ? [{ ...pending('op-F', 'bill-A', OA, ['P']), state: 'recorded', result: { paymentId: 'H' } }] : []
    };
    const p = only(decideVariants(q)), s = p.inputs.context.state;
    const f = cycleFacts(OA, s), combined = combineFacts(h, f);
    expect(combined.totalsCents).toBe(mode === 'excluded' ? 20000 : 10000);
    expect(combined.remainingCents).toBe(0);
    if (mode === 'excluded') expect(f.manualPayments).toEqual([{ paymentId: 'H', notLinkableTo: ['P'] }]);
    expect(s.attempts[0]?.id).toBe('P');
    expect(s.host[0]?.occurrences[0]?.payments[0]?.paymentId).toBe('H');
  });

  it('[C18-11d] exact nullable claim identity on ordinary, owner-only and multiple-cycle units', () => {
    const event = ev(0, interp('A', [received()]));
    const none = syntheticInput([], [event]);
    const several = syntheticInput(['A', 'B'], [ev(0, interp('A', [received()]), interp('B', [received()]))]);
    const n = syntheticInput(['A'], [ev(0, interp('A', [received(10000, '2026-10-30')]))]);
    const extra = openOcc('bill-A', '2026-11-15', 10000);
    const cycles = {
      ...n, now: { device: at('2026-10-30'), anchored: { ...n.now.anchored, at: at('2026-10-30') } },
      observation: { ...n.observation, sentAt: at('2026-10-30', '13:00:00.000') }, host: [{ ...n.host[0]!, occurrences: [...n.host[0]!.occurrences, extra] }], cycles: [...n.cycles, cycle(extra.key)]
    };
    for (const [i, kind, outcome] of [[none, null, 'ignore'], [several, null, 'ask'], [cycles, 'received', 'ask']] as const) {
      const p = only(decideVariants(i));
      expect(p.outcome).toBe(outcome);
      expect(p.inputs.context).toMatchObject({ eventKey: '0:owner', claimKind: kind });
      expect(p.changes).toEqual([]);
    }
    const repeated = syntheticInput(['A'], [ev(0, interp('A', [received(), received(9000)]))]);
    expect(() => decide(repeated)).toThrow('repeated_key');
    const separate = { ...repeated, events: [ev(0, interp('A', [received()]), interp('A', [received(9000)]))] };
    expect(only(decideVariants(separate)).inputs.context.interpretations).toHaveLength(2);
  });

  it('[C18-11f] shallow v2 keys, domains, required state arrays, exact reconstruction and version-first rejection', () => {
    const i = rangeHistory(true, false, 10000), p = decide(i)[1]!, v = p.inputs, c = v.context;
    const keys = ['eventIndex', 'eventKey', 'kind', 'interpretations', 'claimKind', 'observation', 'otherEvents', 'copyOf', 'freshness', 'calendar', 'homeZone', 'now', 'state', 'selectionState'];
    expect(Object.keys(v).sort()).toEqual(['context', 'facts', 'version']);
    expect(v.version).toBe(2);
    expect(Object.keys(c).sort()).toEqual(keys.sort());
    const omit = (o: object, k: string) => Object.fromEntries(Object.entries(o).filter(([key]) => key !== k));
    const invalid: unknown[] = [null, [], { ...v, version: 1 }, { ...v, version: 3 }, { ...v, surprise: true }, { ...v, context: null }, { ...v, context: [] },
      ...Object.keys(v).map((k) => omit(v, k)), ...keys.map((k) => ({ ...v, context: omit(c, k) }))];
    for (const delta of [{ unitOwner: {} }, { kind: 'scheduled' }, { eventIndex: '1' }, { eventKey: 1 }, { claimKind: 1 }, { claimKind: 'invented_kind' }, { claimKind: 'toString' },
    { interpretations: {} }, { otherEvents: {} }]) invalid.push({ ...v, context: { ...c, ...delta } });
    for (const key of Object.keys(v.facts)) invalid.push({ ...v, facts: { ...v.facts, [key]: 'outside-domain' } });
    for (const slot of ['state', 'selectionState']) {
      const bad: unknown[] = [[], {}, { ...c.state, reportedFailures: {} }];
      if (slot === 'state') bad.push(null);
      for (const k of ['bindings', 'host', 'cycles', 'attempts', 'allocations', 'overlays', 'pending']) bad.push(omit(c.state, k), { ...c.state, [k]: {} });
      for (const item of bad) invalid.push({ ...v, context: { ...c, [slot]: item } });
    }
    for (const x of invalid) expect(decodeDecisionInputs(x)).toBeNull();
    expect(decodeDecisionInputs({ ...v, context: { ...c, selectionState: null } })).not.toBeNull();
    expect(decodeDecisionInputs({ ...v, context: { ...c, state: { ...c.state, host: [{ unknown: true }] } } })).not.toBeNull();
    for (const version of [1, 3]) expect(() => replay(i.observation.verdict, { version } as unknown as DecisionInputs)).toThrow('version');
    for (const delta of [{ eventKey: 'no-such-unit' }, { claimKind: 'statement' as const }]) {
      expect(() => replay(i.observation.verdict, { ...v, context: { ...c, ...delta } })).toThrow('stored inputs do not give');
    }
    const changedFacts = { ...v, facts: { ...v.facts, trust: 'unverified' } } as DecisionInputs;
    const record = { ...recordFor(p, changedFacts), owner: { kind: 'none' as const } };
    const restored = decodeStored('Decision', encode('Decision', record));
    expect(identity(replayProposal(i.observation.verdict, decodeDecisionInputs(restored.inputs)!))).toEqual(identity(p));
    expect(decodeStored('Decision', encode('Decision', { ...record, inputs: {} })).inputs).toEqual({});
  });
});

describe('[logic] synthetic nested order, public entry points and ordered histories', () => {
  it('[S-69 R4] a rejected or later candidate cannot lend a paid amount to the displayed receipt', () => {
    const fallback = claim('received', [loc(10000, 'due'), loc(50000, 'balance')], OCT6);
    const i = syntheticInput(['A', 'B', 'C'], [ev(0, interp('A', [fallback]), interp('B', [fallback]), interp('C', [received()]))]);
    const excluded = { ...i, bindings: i.bindings.map((b) => b.bindingId === 'C' ? { ...b, status: 'paused' as const } : b) };
    for (const q of [i, excluded]) {
      const p = only(decideVariants(q));
      expect(p.cards[0]?.amountCents).toBe(50000);
      expect(p.ownerLocator).toBe('loc-balance');
      expect(p.inputs.facts).toMatchObject({ role: 'received', paid: false, source: 'generic', match: 'no_basis' });
      expect(p.changes).toEqual([]);
    }
  });

  it('[C18-3r/t,11f] nested ties normalize before parent selection, ordered evidence stays fixed, direct resolveOwner is pure', () => {
    const base = syntheticInput(['A'], [ev(0, interp('A', [received()])), ev(1, interp('A', [scheduled()]))]);
    const host = base.host[0]!, first = host.occurrences[0]!, b = base.bindings[0]!, cs = base.cycles[0]!;
    const q: DecideInput = {
      ...base,
      observation: { ...base.observation, verdict: { ...base.observation.verdict, reasonCodes: ['z', 'a', 'a'] } },
      calendar: { closuresAdded: ['2026-01-05', '2026-01-02', '2026-01-02'], closuresRemoved: ['2026-12-25', '2026-01-01'] },
      bindings: [{ ...b, signingDomains: ['zz', 'acmepower.example'] }, { ...b, signingDomains: ['z', 'a'] }],
      host: [{ ...host, occurrences: [{ ...first, replaces: ['z', 'a'], uncertain: true }, { ...first, replaces: ['c', 'b'], uncertain: false }] }],
      cycles: [{ ...cs, openRedacted: { paymentsToCheck: ['z', 'a'] } }, { ...cs, openRedacted: { paymentsToCheck: ['c', 'b'] } }],
      pending: [pending('op', 'bill-A', OA, ['z', 'a']), pending('op', 'bill-A', OA, ['c', 'b'])],
      reportedFailures: [{
        billId: 'bill-A', observationId: 'obs-z', claim: claim('failed', [loc(20000, 'paid'), loc(10000, 'balance')], OCT1,
          { identifiers: [{ meaning: 'unknown', value: 'z' }, { meaning: 'unknown', value: 'a' }] })
      }],
    };
    const ps = decideVariants(q), canonical = canonicalInput(q), s = ps[0]!.inputs.context.state;
    expect(canonicalInput(canonical)).toEqual(canonical);
    expect(canonical.observation.verdict.reasonCodes).toEqual(['a', 'a', 'z']);
    expect(ps[0]?.inputs.context.calendar.closuresAdded).toEqual(['2026-01-02', '2026-01-02', '2026-01-05']);
    expect(s.bindings[0]?.signingDomains).toEqual(['a', 'z']);
    expect(s.host[0]?.occurrences[0]?.replaces).toEqual(['a', 'z']);
    expect(s.cycles[0]?.openRedacted?.paymentsToCheck).toEqual(['a', 'z']);
    expect(s.pending[0]?.countedEmailPayments).toEqual(['a', 'z']);
    expect(ps[0]?.inputs.facts).toMatchObject({ trust: 'verified_unaccepted', uncertain: true });
    expect(cycleFacts(OA, s).toCheck).toEqual(['a', 'z']);
    const calendar = bankingCalendar(q.calendar);
    for (const v of [q, ...orderVariants(q).map((x) => x.input)]) {
      for (const email of [undefined, v.events]) {
        const event = v.events.find((e) => e.eventIndex === 0)!;
        const args = { event, state: v, calendar, ...(email === undefined ? {} : { email }) };
        const expected = resolveOwner({ event: canonical.events[0]!, state: canonical, calendar, ...(email === undefined ? {} : { email: canonical.events }) });
        const bytes = JSON.stringify(v);
        expect(resolveOwner(deepFreeze(args))).toEqual(expected);
        expect(JSON.stringify(v)).toBe(bytes);
      }
      const moved = displaceInput(v, v.host, OCT3, { from: OCT1, through: '2026-11-30' });
      expect(displace(deepFreeze(moved))).toEqual(displace(displaceInput(canonical, canonical.host, OCT3, moved.window)));
      expect(applyChanges(v, [], 0)).toEqual({ ...v, ...canonicalState(stateOf(q)) });
    }
    const firstUnit = captureAt(q, stateOf(q), { ...stateOf(q), reportedFailures: [] });
    assertContextPermutations(q, firstUnit);
  });

  it('[C18-3t] direct owner resolution canonicalizes duplicate binding keys before selecting a bill', () => {
    const i = syntheticInput(['A', 'B'], [ev(0, interp('same', [received()])), ev(1, interp('A', [scheduled()]))]);
    const q = { ...i, bindings: i.bindings.map((b) => ({ ...b, bindingId: 'same' })) };
    const calendar = bankingCalendar(q.calendar);
    for (const v of [q, ...orderVariants(q).map((x) => x.input)]) {
      const event = v.events.find((e) => e.eventIndex === 0)!;
      for (const extra of [{}, { email: v.events }]) {
        expect(resolveOwner({ event, state: deepFreeze(v), calendar, ...extra })).toEqual({
          kind: 'owner', binding: { bindingId: 'same', revision: 1 }, occurrence: OA, early: false,
        });
      }
      expect(only(decide(v).filter((p) => p.inputs.context.eventIndex === 0)).occurrence).toBe(OA);
    }
  });

  it('[C18-3r] direct put_overlay reads canonical predecessors before inheriting their correction scalars', () => {
    const i = syntheticInput(['A'], [ev(0, interp('A', [received()]))]), q = stateOf(i);
    const overlays = ['z', 'a'].map((id) => ({
      id, billId: 'bill-A', paymentId: 'H', status: 'confirmed' as const, decisionId: null,
      amountCents: id === 'z' ? 8000 : 3000, effectiveDate: id === 'z' ? OCT8 : OCT3, evidenceIds: ['ov-z', 'ov-a']
    }));
    const put: Change = { kind: 'put_overlay', local: 0, billId: 'bill-A', paymentId: 'H', status: 'failed', failedOn: OCT9, evidenceIds: ['new'] };
    for (const supplied of [overlays, overlays.slice().reverse()]) {
      const s = { ...q, overlays: supplied }; const end = applyChanges(deepFreeze(s), [put], 0);
      expect(end.overlays[0]).toMatchObject({ id: '@0:0', amountCents: 8000, effectiveDate: OCT8, evidenceIds: ['new'] });
      expect(end.overlays.slice(1).map((o) => o.evidenceIds)).toEqual([['ov-z', 'ov-a'], ['ov-z', 'ov-a']]);
    }
  });

  it('[C18-3s] ordered changes preserve evidence, notices and absent closure dates', () => {
    const i = syntheticInput(['A'], [ev(0, interp('A', [received()]))]), s = stateOf(i);
    const old = ['obs-z', 'obs-a'];
    const create: Change = {
      kind: 'create_attempt', local: 0, billId: 'bill-A', bindingRevision: 1, amountCents: 10000, effectiveDate: OCT3,
      source: 'scheduled', lifecycle: 'scheduled', evidenceIds: old, noticeSentAt: at(OCT1)
    };
    const attach: Change = { kind: 'attach_evidence', attempt: { local: 0 }, observationId: 'obs-new' };
    const reschedule: Change = { kind: 'reschedule_attempt', attempt: { local: 0 }, observationId: 'obs-new', amountCents: 9000, effectiveDate: OCT8 };
    const end: Change = { kind: 'set_attempt_status', attempt: { local: 0 }, observationId: 'obs-new', lifecycle: 'failed', endedOn: OCT9 };
    expect(applyChanges(s, [attach, create], 0).attempts[0]?.evidenceIds).toEqual(old);
    for (const action of [attach, reschedule, end]) {
      const result = applyChanges(s, [create, action, attach, { ...attach, observationId: 'obs-z' }], 0);
      expect(result.attempts[0]?.evidenceIds).toEqual([...old, 'obs-new']);
      expect(result.attempts[0]?.noticeSentAt).toBe(at(OCT1));
    }
    const close: Change = { kind: 'set_closure', occurrence: OA, closedBy: 'nothing_due', asOf: OCT1 };
    const clear: Change = { kind: 'clear_closure', occurrence: OA };
    expect(applyChanges(s, [close, clear], 0).cycles[0]).not.toHaveProperty('closedBy');
    expect(applyChanges(s, [clear, close], 0).cycles[0]?.closedAsOf).toBe(OCT1);
    const absent = applyChanges(s, [close, { kind: 'set_closure', occurrence: OA, closedBy: 'nothing_due' }], 0);
    expect(absent.cycles[0]).not.toHaveProperty('closedAsOf');
    expect(absent.cycles[0]).not.toHaveProperty('openRedacted');
    expect(absent).not.toHaveProperty('reportedFailures');
    const empty = applyChanges({ ...s, cycles: [cycle(OA, { openRedacted: { paymentsToCheck: [] } })], reportedFailures: [] }, [], 0);
    expect(empty.cycles[0]?.openRedacted?.paymentsToCheck).toEqual([]);
    expect(empty.reportedFailures).toEqual([]);
  });
});

function twelveTransfers(): DecideInput {
  const ids = Array.from({ length: 12 }, (_, n) => 'Q' + n);
  const q = syntheticInput(ids, ids.map((id, n) => ev(n, interp(id, [received(10000, OCT3, id + '100')]))));
  return { ...q, cycles: q.cycles.map((c) => ({ ...c, expected: { amountCents: 10000, basis: 'statement', decisionId: null } })) };
}

it('[C18-11h/i, S-71 G] twelve independent transfers retain 66 earlier provisional references across each record population', () => {
  const i = twelveTransfers(), ps = decideVariants(i);
  expect(ps).toHaveLength(12);
  for (const [n, p] of ps.entries()) {
    const c = p.inputs.context;
    expect(p).toMatchObject({ ruleId: 'R9.auto', billId: 'bill-Q' + n, occurrence: 'bill-Q' + n + '@2026-10-15' });
    expect(c.selectionState).toBeNull();
    expect(c.state.attempts).toHaveLength(n);
    expect(c.state.allocations).toHaveLength(n);
    expect(c.state.host).toHaveLength(12);
    expect(c.otherEvents).toEqual([]);
    expect(c.state.attempts.map((a) => a.id).sort()).toEqual(Array.from({ length: n }, (_, k) => '@' + k + ':0').sort());
  }
  expect(ps.reduce((sum, p) => sum + p.inputs.context.state.allocations.length, 0)).toBe(66);
  const s = finalState(i, ps);
  expect(s.attempts.reduce((n, a) => n + a.amountCents, 0)).toBe(120000);
  expect(s.host.map((b) => view(s, b.occurrences[0]!.key).remainingCents)).toEqual(Array(12).fill(0));
});
