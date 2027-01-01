// Regression tests for code review cycle 18 (items/FEAT-001-S3/fix-C18; findings F1 to F6). Each test names its case
// id from the fix's Contracts, "Cases", and the authority it asserts; every expected figure is worked from the specs,
// the S3 notes or a ruling, with its derivation in one comment line, never read from the code under test. A competing
// pair or permutation is built explicitly, one order per input.

import { cycleFacts, combineFacts, findOccurrence } from '../combine';
import { balanceQuestion, decide, decideUnit, envOf, malformedEvidence, unitsOf } from '../decide';
import { displace } from '../displace';
import type { DisplaceInput, DisplacementPlan } from '../displace';
import { allocationState, correctionWatchEnd, lastHeldAllocation, occurrenceOfAttempt, watchEndsFor } from '../relate';
import { decodeDecisionInputs, replay, replayProposal } from '../replay';
import { canonicalContext, canonicalInput, canonicalState } from '../canonical';
import { mapContext, mapInput, orderVariants, rotate } from './permute';
import { resolveEvent, resolveOwner } from '../owner';
import { bankingCalendar } from '../../core/bankingCalendar';
import { addDays } from '../../core/civilDate';
import { encode, decodeStored } from '../../records/codec';
import { stableStringify } from '../../core/digest';
import { applyChanges } from '../state';
import type { BindingRevisionView, Change, ClaimView, DecideInput, DecisionContext, DecisionInputs, DecisionProposal, EngineEvent, EngineState } from '../types';
import type { HostBill, HostOccurrence } from '../../ports/host';
import type { Allocation, Claim, CycleState, Decision, PaymentAttempt, PendingManualPayment } from '../../records/records';
import {
  alloc, at, attempt, bill, binding, claim, creditNote, cycle, ev, expectBalanceCheck, gen, input, interp, loc, occ, only, openOcc, run, settledOcc, tpl, verified,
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
    // C3 gives no credit amount: the note takes the 10000 of the payment its number names.
    expect(p.changes).toEqual([creditNote(key, OCT9, matches ? 10000 : undefined, id === 'C3' ? 'CONF100' : undefined)]);
    expect(view(i, key).remainingCents).toBe(0);
    expect(view(finalState(i, [p]), key).remainingCents).toBe(0);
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

/** Per decision, the other events its context keeps, as `index:binding IDs`. */
const othersKept = (ps: readonly DecisionProposal[]): Record<string, string[]> => Object.fromEntries(ps.map(({ inputs: { context: c } }) =>
  [c.eventKey, c.otherEvents.map((e) => `${e.eventIndex}:${e.interpretations.map((r) => r.binding.bindingId).join()}`)]));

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
    expect(othersKept(decide(i))).toEqual({ '0:received': ['1:A,B'], '1:scheduled': ['0:B'] });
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
    expect(othersKept(ps)).toEqual({ '0:failed': ['1:A,B'], '1:scheduled': ['0:B', '2:A'], '1:credit': ['0:B', '2:A'], '2:received': ['1:A,B'] });
  });

  // S-71-C18: a related event is kept whole. pastdue, statement and primary each keep event 1's or 0's A reading beside
  // B's; an event none of whose readings is on a focal bill is dropped (C's event 2 for focal 0 above).
  it.each([
    ['identity', { 0: ['1:C'], 1: ['0:A,B'] }], ['pastdue', { 0: ['1:B'], 1: ['0:A,B'] }],
    ['statement', { 0: ['1:A,B', '2:B'], 1: ['0:B', '2:B'], 2: ['0:B', '1:A,B'] }],
    ['primary', { 0: ['1:A,B', '2:B'], 1: ['0:B', '2:B'], 2: ['0:B', '1:A,B'] }],
  ] as const)('[C18-11h] %s: every decision keeps each related event with all its readings', (name, want) => {
    const kept = othersKept(decide(sourceHistories[name]));
    expect(Object.keys(kept).length).toBeGreaterThan(0);
    for (const [key, events] of Object.entries(kept)) expect({ key, events }).toEqual({ key, events: want[Number(key.split(':')[0]) as 0 | 1] });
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
    expect(c.otherEvents.map((e) => [e.eventIndex, e.interpretations.map((r) => r.binding.bindingId)])).toEqual([[2, ['C']], [4, ['A', 'U']]]);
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

// Synthetic S-72–74. Payment amounts are USD 100.00 unless the independent case specifies USD 75.00.
// Keys denote stored allocations even when the host read omits their occurrences.
const O72 = 'bill-A@2026-10-07', N72 = 'bill-A@2026-11-07', K72 = 'bill-A@2026-09-07';
const oct = (d: number): string => '2026-10-' + String(d).padStart(2, '0');
const nov = (d: number): string => '2026-11-' + String(d).padStart(2, '0');
function clock73(i: DecideInput, date: string): DecideInput {
  return { ...i, now: { device: at(date), anchored: { at: at(date), source: 'google_date', skewMs: 0 } } };
}
const row72 = (key: string): HostOccurrence => ({
  ...openOcc('bill-A', key.slice(-10), 10000), fingerprint: 'fp-' + (key === O72 ? 'O' : key === N72 ? 'N' : 'K'),
});
const userRow = (key: string, paymentId: string, paidOn: string): HostOccurrence => ({
  ...row72(key), remainingCents: 0, userPaymentCeilingCents: 0, payments: [{ paymentId, paidOn, amountCents: 10000, intent: 'partial' }],
});

interface Member72 {
  readonly id: string;
  readonly lifecycle: PaymentAttempt['lifecycle'];
  readonly date: string;
  readonly key?: string | undefined;
  readonly number?: string | undefined;
  readonly end?: string | undefined;
  readonly reversed?: boolean;
}
function member(id: string, lifecycle: Member72['lifecycle'], date: string, key?: string, number?: string, end?: string, reversed = false): Member72 {
  return { id, lifecycle, date, key, number, end, reversed };
}

function groupInput(
  scenario: 72 | 73 | 74, c: ClaimView, members: readonly Member72[] = [], rows: readonly HostOccurrence[] = [row72(O72), row72(N72)],
): DecideInput {
  const now = at(scenario === 74 ? addDays(c.effectiveDate, 1) : c.effectiveDate);
  const attempts = members.map((m) => attempt({
    id: m.id, lifecycle: m.lifecycle, effectiveDate: m.date, amountCents: 10000, source: m.lifecycle === 'scheduled' ? 'scheduled' : 'recorded',
    ...(m.number === undefined ? {} : { confirmationNumber: m.number }), ...(m.end === undefined ? {} : { endedOn: m.end }), evidenceIds: [scenario === 72 ? 'old-observation' : 'obs-old'],
    ...(m.lifecycle === 'withdrawn' ? { withdrawnBy: 'undo' as const } : {}),
  }));
  const reversedAt = at(scenario === 72 ? nov(3) : scenario === 73 ? oct(15) : oct(25), '12:00:00.000');
  const allocations = members.flatMap((m) => m.key === undefined ? [] : [
    alloc('al-' + m.id, m.id, m.key, 10000, m.reversed || ['failed', 'cancelled', 'withdrawn'].includes(m.lifecycle) ? reversedAt : undefined),
  ]);
  const i = input({
    bills: [bill({ occurrences: rows })], bindings: [binding({
      bindingId: 'bnd-A', senderDomain: 'acme.example', signingDomains: ['acme.example'], amountLocator: scenario === 74 && c.kind === 'credit' ? 'credit-label' : 'paid-label',
    })], cycles: [cycle(O72), cycle(N72)], attempts, allocations,
    verdict: verified(now, 'acme.example'), now, events: [ev(0, interp('bnd-A', [c]))],
  });
  return { ...i, observation: { ...i.observation, id: 'obs-current', sentAt: at(c.effectiveDate, '13:00:00.000') }, reportedFailures: [] };
}
const paidReceipt = (date: string, conf?: string) => claim('received', [loc(10000, 'paid', 'paid-label')], date, conf === undefined ? {} : { conf });
const credit74 = (conf?: string, date = oct(27)) => claim('credit', [loc(10000, 'credit', 'credit-label')], date, conf === undefined ? {} : { conf });
const namedOwner = (attemptId: string) => ({ kind: 'existing_attempt', attemptId });
const bindingOwner = (occurrence: string) => ({ kind: 'owner', occurrence, binding: { bindingId: 'bnd-A', revision: 1 }, early: false });

function groupCard(
  p: DecisionProposal, kind: string, ids: readonly string[], keys: readonly string[], payments: readonly string[] = [],
): void {
  const c = only(p.cards);
  expect(c.kind).toBe(kind);
  expect(c.attempts ?? []).toEqual(ids.map((id) => ({ id })));
  expect(c.payments ?? []).toEqual(payments);
  expect(c.occurrences).toEqual(keys);
}
function groupAsk(i: DecideInput, key: string, ids: readonly string[], keys: readonly string[], payments: readonly string[] = []): DecisionProposal {
  const p = only(decideVariants(i));
  expect(p).toMatchObject({ ruleId: 'R9.ask', outcome: 'ask', occurrence: key, owner: bindingOwner(key), changes: [], effects: [] });
  expect(p.inputs.facts).toMatchObject({ role: 'received', relation: 'other_accepted' });
  groupCard(p, 'another_payment_email', ids, keys, payments);
  return p;
}

describe('[logic] synthetic S-72 receipt group membership before placement (C18-4a–g)', () => {
  const w = member('att-w', 'withdrawn', nov(8), N72), l = member('att-l', 'accepted', nov(6), O72);

  it.each([['A', nov(4), 'C123'], ['C1 supplement', nov(10), undefined]] as const)('%s: sole named/amount live receipt attaches on N', (label, date, number) => {
    const live = member('att-l', 'accepted', label === 'A' ? nov(4) : nov(6), N72, number);
    const members = label === 'A' ? [member('att-w', 'withdrawn', nov(1), O72), live] : [live];
    const i = groupInput(72, paidReceipt(date, number), members);
    const p = only(decideVariants(i));
    expect(p).toMatchObject({ ruleId: 'R9.same_payment', occurrence: N72, owner: namedOwner('att-l'), cards: [] });
    expect(p.inputs.facts).toMatchObject({ relation: 'same_payment' });
    expect(p.changes).toEqual([{ kind: 'attach_evidence', attempt: { id: 'att-l' }, observationId: 'obs-current' }]);
    const end = finalState(i, [p]);
    expect(end.allocations).toEqual(canonicalState(i).allocations);
    expect([view(end, O72).remainingCents, view(end, N72).remainingCents]).toEqual([10000, 0]);
  });

  it.each([['att-l', 'att-w'], ['aa', 'zz'], ['zz', 'aa']])('B: dated live/withdrawn amount group (%s, %s)', (live, undone) => {
    groupAsk(groupInput(72, paidReceipt(nov(10)), [{ ...w, id: undone }, { ...l, id: live }]), O72, [live, undone], [O72, N72]);
  });
  it('C1 original: fully paid O, later open N asks about the same amount', () => {
    groupAsk(groupInput(72, paidReceipt(nov(10)), [l]), N72, ['att-l'], [O72, N72]);
  });
  it('C2: numbered withdrawn member outranks the other live amount', () => {
    groupAsk(groupInput(72, paidReceipt(nov(10), 'ONLY-W'), [{ ...w, number: 'ONLY-W' }, { ...l, date: nov(9), number: 'OTHER' }]),
      N72, ['att-w'], [N72]);
  });
  it('D: withdrawn amount tier excludes a matching host entry', () => {
    const host = settledOcc('bill-A', oct(7), 10000, 'pay-user', nov(9));
    groupAsk(groupInput(72, paidReceipt(nov(10)), [w], [host, row72(N72)]), N72, ['att-w'], [N72]);
  });
  const ended = member('att-f', 'failed', oct(30), O72, 'C9', nov(3)), undone = member('att-w', 'withdrawn', nov(1), N72);
  it('E: exact ended receipt excludes the withdrawn amount tie', () => {
    const p = only(decideVariants(groupInput(72, paidReceipt(nov(4), 'C9'), [undone, ended])));
    expect(p).toMatchObject({ ruleId: 'R9.ask', occurrence: O72, owner: namedOwner('att-f'), changes: [], effects: [] });
    expect(p.inputs.facts).toMatchObject({ relation: 'failed_after' });
    groupCard(p, 'receipt_after_return', ['att-f'], [O72]);
  });
  it('F: the inclusive five-day ended tie joins the withdrawn group', () => {
    groupAsk(groupInput(72, paidReceipt(nov(4)), [undone, ended]), O72, ['att-f', 'att-w'], [O72, N72]);
  });
  it('G2: only exactly numbered ended/withdrawn members join', () => {
    groupAsk(groupInput(72, paidReceipt(nov(4), 'MULTI'), [
      { ...ended, number: 'MULTI' }, { ...undone, number: 'MULTI' }, member('att-extra', 'accepted', nov(2), N72),
    ]), O72, ['att-f', 'att-w'], [O72, N72]);
  });
  const a = member('att-a', 'accepted', nov(1), O72, 'MULTI'), b = member('att-b', 'accepted', nov(4), N72, 'MULTI');
  it('G1: both live exact-number members ask even when the paid amount fits both', () => {
    groupAsk(groupInput(72, paidReceipt(nov(4), 'MULTI'), [a, b]), O72, ['att-a', 'att-b'], [O72, N72]);
  });
  it.each(['H1', 'H1 no host', 'H1 fallback', 'H1 later fallback', 'H3', 'H3 no host'])('%s: keyless and retained members remain named', (mode) => {
    const retained = mode.startsWith('H3'), fallback = mode.includes('fallback');
    const rows = mode.endsWith('no host') ? [] : retained ? [row72(N72)] : [row72(O72), row72(N72)];
    const members = [{ ...a, key: retained ? O72 : undefined, reversed: retained }, { ...b, key: fallback ? O72 : N72 }];
    // A full Nov 4 mark on O pushes N's opening to Nov 5. On Nov 5 the first member's home
    // is N even though the second member holds O; on Nov 4 its home and the held key are both O.
    const later = mode === 'H1 later fallback', key = retained || (fallback && !later) ? O72 : N72;
    const keys = retained || later ? [O72, N72] : [key];
    groupAsk(groupInput(72, paidReceipt(nov(later ? 5 : 4), 'MULTI'), members, rows), key, ['att-a', 'att-b'], keys);
  });
  it('H2: no anchor returns no owner, including a tempting amount-only record', () => {
    const i = { ...groupInput(72, paidReceipt(nov(4), 'MULTI'), [
      { ...a, key: undefined }, { ...b, key: undefined }, member('att-l', 'accepted', nov(3)),
    ], []), cycles: [] };
    const p = only(decideVariants(i));
    expect(p).toMatchObject({ owner: { kind: 'none' }, occurrence: null, cards: [], changes: [], effects: [] });
  });
  it('H2 control: a fully keyless exact group cannot fall through to a lower live amount with a retained key', () => {
    const i = groupInput(72, paidReceipt(nov(4), 'MULTI'), [
      { ...a, key: undefined }, { ...b, key: undefined }, member('att-l', 'accepted', nov(3), O72),
    ], []);
    expect(only(decideVariants(i))).toMatchObject({ owner: { kind: 'none' }, occurrence: null, cards: [], changes: [], effects: [] });
  });
  it('I: only N remains open. Due-only display cannot match an email payment', () => {
    const i = groupInput(72, claim('received', [loc(10000, 'due', 'due-label')], nov(10)), [w, l]);
    const p = only(decideVariants(i));
    expect(p).toMatchObject({ ruleId: 'R9.ask', owner: bindingOwner(N72), occurrence: N72, ownerLocator: 'due-label', changes: [], effects: [] });
    expect(p.inputs.facts).toMatchObject({ paid: false, relation: 'new', match: 'no_basis' });
    groupCard(p, 'ask', [], [N72]);
    expect(only(p.cards)).toMatchObject({ amountCents: 10000 });
  });
});

describe('[logic] synthetic S-73 complete failure dates and original receipt predicates (C18-5a–g)', () => {
  const ret = (date: string, conf?: string) => claim('returned', [loc(10000, 'paid', 'failure-label')], date, conf === undefined ? {} : { conf });
  const history = (i: DecideInput, ...claims: ClaimView[]): DecideInput => ({
    ...i, reportedFailures: claims.map((c, n) => ({ billId: 'bill-A', observationId: 'report-' + n, claim: c })),
  });
  const result = (p: DecisionProposal, after: boolean, key: string, ids: string[], keys: string[]) => {
    expect(p).toMatchObject({
      ruleId: after ? 'R9.ask' : 'R9.kept_as_evidence', outcome: after ? 'ask' : 'ignore', occurrence: key, changes: [], effects: [],
      owner: ids.length === 1 ? namedOwner(ids[0]!) : bindingOwner(key),
    });
    expect(p.inputs.facts).toMatchObject({ role: 'received', relation: after ? 'failed_after' : 'failed_on_or_before' });
    if (after) groupCard(p, 'receipt_after_return', ids, keys);
    else expect(p.cards).toEqual([]);
  };

  it.each([['A', 8], ['B', 10]] as const)('%s: all report dates count, with no invented payment IDs', (_label, day) => {
    const i = history(groupInput(73, paidReceipt(nov(10))), ret(nov(12)), ret(nov(day)));
    result(only(decideVariants(i)), day === 8, O72, [], [O72]);
    for (const [keys, anchor] of [[[O72, N72], O72], [[N72], N72], [[O72], O72]] as const) {
      const dated = history(clock73(groupInput(73, paidReceipt(nov(10)), [], keys.map(row72)), nov(13)), ret(nov(12)), ret(nov(day)));
      result(only(decideVariants(dated)), day === 8, anchor, [], [anchor]);
    }
  });
  it.each([['att-a', 'att-b'], ['aa', 'zz'], ['zz', 'aa']])('C: ended number group includes both dates (%s, %s)', (a, b) => {
    const i = groupInput(73, paidReceipt(oct(5), 'C-SHARED'), [
      member(a, 'failed', oct(1), O72, 'C-SHARED', oct(2)), member(b, 'cancelled', oct(2), N72, 'C-SHARED', oct(9)),
    ]);
    result(only(decideVariants(i)), true, O72, [a, b], [O72, N72]);
  });
  it.each([10, 3])('D/D2: Oct 3 reported return contributes a date beside a single attempt ended Oct %i', (day) => {
    const i = history(groupInput(73, paidReceipt(oct(5)), [member('att-f', 'failed', oct(1), O72, undefined, oct(day))]), ret(oct(3)));
    result(only(decideVariants(i)), true, O72, ['att-f'], [O72]);
  });
  it.each(['one event', 'separate events'])('E: return first, one linked transfer and one reversal (%s)', (layout) => {
    const receipt = paidReceipt(oct(12)), returned = ret(oct(10));
    const base = groupInput(73, receipt, [member('a1', 'accepted', oct(8), O72)]);
    const events = layout === 'one event' ? [ev(0, interp('bnd-A', [receipt, returned]))] :
      [ev(0, interp('bnd-A', [receipt])), ev(1, interp('bnd-A', [returned]))];
    const i = { ...base, events };
    const ps = decideVariants(i);
    expect(ps).toHaveLength(2);
    expect(ps[0]).toMatchObject({ outcome: 'reopen', owner: namedOwner('a1') });
    expect(ps[0]!.changes).toEqual(expect.arrayContaining([
      expect.objectContaining({ kind: 'set_attempt_status', attempt: { id: 'a1' }, endedOn: oct(10) }),
      expect.objectContaining({ kind: 'reverse_allocation', allocationId: 'al-a1' }),
    ]));
    expect(ps[0]!.effects).toEqual([expect.objectContaining({ event: 'payment_reopened', priority: 'high' })]);
    result(ps[1]!, true, O72, ['a1'], [O72]);
    expect(view(i, O72).remainingCents).toBe(0);
    expect(view(finalState(i, ps), O72).remainingCents).toBe(10000);
  });
  const c1 = paidReceipt(oct(10), 'C1');
  it('F1: an exact report number ties the receipt even though two numbered claims cannot use the amount route', () => {
    const i = history(groupInput(73, c1), ret(oct(14), 'C1'));
    for (const snapshot of [i, clock73(i, oct(15))]) result(only(decideVariants(snapshot)), false, O72, [], []);
  });
  it.each(['one event', 'separate events'])('F2: named receipt/return, all supply orders (%s)', (layout) => {
    const returned = ret(oct(14), 'C1');
    const events = layout === 'one event' ? [ev(0, interp('bnd-A', [c1, returned]))] :
      [ev(0, interp('bnd-A', [c1])), ev(1, interp('bnd-A', [returned]))];
    const base = groupInput(73, c1);
    const i = { ...clock73(base, oct(15)), events,
      observation: { ...base.observation, sentAt: at(oct(14), '13:00:00.000') } };
    const ps = decideVariants(i);
    expect(ps).toHaveLength(2);
    expect(ps[0]).toMatchObject({ ruleId: 'R6.same_email', outcome: 'ignore', occurrence: O72, cards: [], changes: [], effects: [] });
    result(ps[1]!, false, O72, [], []);
    const end = finalState(i, ps);
    expect([view(end, O72).remainingCents, view(end, N72).remainingCents]).toEqual([10000, 10000]);
  });
  it('F2: independently permute both event and claim arrays with stable roles and identities', () => {
    // Two claims alone can share one event or occupy two single-claim events (tested above).
    // An empty interpretation-free event is a separate control making both permutations observable together.
    const base = clock73(groupInput(73, c1), oct(15)), returned = ret(oct(14), 'C1');
    let expected: readonly DecisionProposal[] | undefined;
    for (const claims of [[c1, returned], [returned, c1]]) {
      const pair = ev(0, interp('bnd-A', claims)), empty = ev(1);
      for (const events of [[pair, empty], [empty, pair]]) {
        const i = { ...base, events, observation: { ...base.observation, sentAt: at(oct(14), '13:00:00.000') } };
        const ps = decide(i);
        if (expected !== undefined) expect(ps).toEqual(expected);
        expected = ps;
        const pairOnly = ps.filter((p) => p.subject.kind === 'claim' && p.subject.eventKey.startsWith('0:'));
        expect(pairOnly.map((p) => [p.ruleId, p.occurrence])).toEqual([['R6.same_email', O72], ['R9.kept_as_evidence', O72]]);
        for (const p of ps) {
          expect(p.changes).toEqual([]);
          expect(p.effects).toEqual([]);
          expectTransport(i, p);
        }
      }
    }
  });
  it.each([8, 14])('F3/F4: exact report number and amount-only failed attempt both count (Oct %i)', (day) => {
    const i = history(groupInput(73, c1, [member('f1', 'failed', oct(9), O72, undefined, oct(12))]), ret(oct(day), 'C1'));
    for (const snapshot of [i, clock73(i, oct(15))]) result(only(decideVariants(snapshot)), day === 8, O72, ['f1'], [O72]);
  });
  const noOperand = (conf?: string) => claim('returned', [loc(10000, 'due', 'due-label'), loc(7000, 'balance', 'bal-label')], oct(14), conf === undefined ? {} : { conf });
  it('H: exact number matches a return without a financial correction operand', () => {
    const i = history(groupInput(73, c1), noOperand('C1'));
    for (const snapshot of [i, clock73(i, oct(15))]) result(only(decideVariants(snapshot)), false, O72, [], []);
  });
  it.each(['F5', 'H2'])('%s: no matching report leaves an eligible USD 100 receipt on O', (mode) => {
    const number = mode === 'F5' ? 'C2' : 'C1';
    const i = history(groupInput(73, paidReceipt(oct(10), number)), mode === 'F5' ? ret(oct(14), 'C1') : noOperand());
    const p = only(decideVariants(i));
    expect(p).toMatchObject({ ruleId: 'R9.auto', owner: bindingOwner(O72), occurrence: O72, ownerLocator: 'paid-label' });
    expect(p.inputs.facts).toMatchObject({ paid: true, relation: 'new', match: 'equal' });
    expect(p.changes).toEqual([
      expect.objectContaining({ kind: 'create_attempt', lifecycle: 'accepted', amountCents: 10000, confirmationNumber: number }),
      expect.objectContaining({ kind: 'allocate', amountCents: 10000, occurrence: O72 }),
    ]);
    expect(p.effects).toEqual([expect.objectContaining({ event: 'payment_confirmed', priority: 'silent' })]);
    const end = finalState(i, [p]);
    expect([view(end, O72).remainingCents, view(end, N72).remainingCents]).toEqual([0, 10000]);
    expect(identity(only(decideVariants(clock73(i, oct(15)))))).toEqual(identity(p));
  });
  it.each(['G1', 'G2', 'G1 no host', 'G2 no host', 'G3', 'G4', 'G4 no host'])('%s: keyless members and missing end dates survive selection', (mode) => {
    const none = mode === 'G3', retained = mode.startsWith('G4'), missing = mode.startsWith('G2');
    const originalRows = mode === 'G1' || mode === 'G2';
    const rows = originalRows ? [row72(O72), row72(N72)] : mode === 'G4' ? [row72(N72)] : [];
    const i = groupInput(73, paidReceipt(oct(5), 'C-G'), [
      member('att-a', 'failed', oct(1), retained ? O72 : undefined, 'C-G', missing ? undefined : oct(2)),
      member('att-b', 'cancelled', oct(2), none ? undefined : N72, 'C-G', oct(9)),
    ], rows);
    if (none) {
      const withReport = history({ ...i, cycles: [] }, ret(oct(9), 'C-G'));
      for (const snapshot of [withReport, clock73(withReport, oct(10))]) {
        expect(only(decideVariants(snapshot))).toMatchObject({ owner: { kind: 'none' }, occurrence: null, cards: [], changes: [], effects: [] });
      }
    } else {
      const key = retained || originalRows ? O72 : N72;
      for (const snapshot of [i, clock73(i, oct(16))]) result(only(decideVariants(snapshot)), true, key, ['att-a', 'att-b'], key === O72 ? [O72, N72] : [N72]);
    }
  });
});

describe('[logic] synthetic S-74 credit tiers, fallbacks and projections (C18-6a–i)', () => {
  const a = member('a1', 'accepted', oct(20), O72), b = member('a2', 'accepted', oct(22), N72);
  const groupNoKey = [{ ...a, key: undefined, number: 'C-G' }, { ...b, key: undefined, number: 'C-G' },
    member('a3', 'accepted', oct(23), N72, 'DIFFERENT')];
  function creditResult(i: DecideInput, key: string, ids: string[], keys: string[], payments: string[] = [],
    note: { on?: string; cents?: number | undefined; number?: string | undefined } = {}): DecisionProposal {
    const p = only(decideVariants(i));
    const ask = ids.length + payments.length > 0;
    expect(p).toMatchObject({ ruleId: ask ? 'R4.credit.ask' : 'R4.credit.ignore', outcome: ask ? 'ask' : 'ignore', occurrence: key,
      owner: ids.length === 1 ? namedOwner(ids[0]!) : bindingOwner(key),
      changes: [creditNote(key, note.on ?? oct(27), 'cents' in note ? note.cents : 10000, note.number)], effects: [] });
    expect(p.inputs.facts).toMatchObject({ role: 'credit', matchesPayment: ask });
    if (ask) groupCard(p, 'refund_matches', ids, keys, payments);
    else expect(p.cards).toEqual([]);
    return p;
  }
  it.each(['A', 'B', 'E'])('%s: whole selected group retained, anchor may be the second payment', (mode) => {
    const number = mode === 'E' ? 'C-G' : undefined;
    const firstKey = mode === 'A' ? O72 : undefined;
    const i = groupInput(74, credit74(number), [{ ...a, key: firstKey, number }, { ...b, number }]);
    creditResult(i, firstKey ?? N72, ['a1', 'a2'], firstKey ? [O72, N72] : [N72], [], { number });
  });
  it.each(['C', 'D1', 'H2'])('%s: single email fit, other amounts and host entries excluded', (mode) => {
    const numbered = mode !== 'D1';
    const members = numbered ? [{ ...a, number: 'C1' }, { ...b, number: 'C2' }] : [a];
    const rows = [row72(O72), mode === 'H2' ? userRow(N72, 'pay-h', oct(22)) : row72(N72)];
    creditResult(groupInput(74, credit74(numbered ? 'C1' : undefined), members, rows), O72, ['a1'], [O72], [], { number: numbered ? 'C1' : undefined });
  });
  it.each(['D2', 'F', 'K', 'L'])('%s: home-only credit ignore, one note and no other write', (mode) => {
    const c = mode === 'K' ? claim('credit', [loc(10000, 'due', 'due-label')], oct(27)) : credit74(mode === 'F' ? 'C-G' : undefined, mode === 'L' ? nov(6) : oct(27));
    const members = mode === 'F' ? groupNoKey : mode === 'K' ? [a, b] : mode === 'L' ? [a] : [];
    const note = { on: mode === 'L' ? nov(6) : oct(27), cents: mode === 'K' ? undefined : 10000, number: mode === 'F' ? 'C-G' : undefined };
    const p = creditResult(groupInput(74, c, members), N72, [], [], [], note);
    if (mode === 'K') expect(p.ownerLocator).toBeUndefined();
    const onlyO = groupInput(74, c, members, [row72(O72)]);
    creditResult(onlyO, O72, mode === 'L' ? ['a1'] : [], [O72], [], note);
  });
  it.each(['G1', 'G2'])('%s: retained last-held keys still anchor with the host row absent', (mode) => {
    const same = mode === 'G1';
    const i = groupInput(74, credit74('C-G'), [
      { ...a, key: same ? K72 : O72, reversed: true, number: 'C-G' }, { ...b, key: same ? K72 : N72, reversed: true, number: 'C-G' },
    ], same ? [row72(O72), row72(N72)] : []);
    creditResult({ ...i, cycles: same ? [cycle(K72), ...i.cycles] : i.cycles }, same ? K72 : O72, ['a1', 'a2'], same ? [K72] : [O72, N72], [], { number: 'C-G' });
  });
  it('H1: all exact members keyless, matching host transfer wins over the unrelated email amount', () => {
    creditResult(groupInput(74, credit74('C-G'), groupNoKey, [userRow(O72, 'pay-h', oct(20)), row72(N72)]), O72, [], [O72], ['pay-h'], { number: 'C-G' });
  });
  it('I: six attempt orders times both allocation orders give the same recorded group and anchor', () => {
    const i = groupInput(74, credit74('C-G'), [
      member('a0', 'accepted', oct(19), undefined, 'C-G'), { ...a, number: 'C-G' }, { ...b, number: 'C-G' },
    ]);
    const expected = creditResult(i, O72, ['a0', 'a1', 'a2'], [O72, N72], [], { number: 'C-G' });
    for (const [x, y, z] of [[0, 1, 2], [0, 2, 1], [1, 0, 2], [1, 2, 0], [2, 0, 1], [2, 1, 0]] as const) {
      for (const allocations of [i.allocations, i.allocations.slice().reverse()]) {
        const variant = { ...i, attempts: [i.attempts[x]!, i.attempts[y]!, i.attempts[z]!], allocations };
        const p = only(decide(variant));
        expect(p).toEqual(expected);
        expectTransport(variant, p);
      }
    }
  });
  it.each(['original', 'home-only second reading'])('J: two binding interpretations of one bill still Ignore (%s)', (mode) => {
    const c = credit74(), other = mode === 'original' ? c : claim('credit', [loc(7500, 'credit', 'alternate-credit-label')], oct(27));
    const base = groupInput(74, c, [a]);
    const v = { ...base.bindings[0]!, amountLocator: 'credit-label' };
    const i = { ...base, bindings: [v, { ...v, bindingId: 'bnd-B', amountLocator: mode === 'original' ? 'credit-label' : 'alternate-credit-label' }],
      events: [ev(0, interp('bnd-A', [c]), interp('bnd-B', [other]))] };
    const r = resolveEvent({ event: i.events[0]!, state: i, calendar: bankingCalendar(i.calendar) });
    expect(r.kind).toBe('several');
    if (r.kind === 'several') {
      expect(r.list.map((part) => part.attemptIds)).toEqual([['a1'], mode === 'original' ? ['a1'] : []]);
      expect(r.list.map((part) => part.occurrence)).toEqual([O72, mode === 'original' ? O72 : N72]);
    }
    const p = only(decideVariants(i));
    expect(p.inputs.facts).toMatchObject({ role: 'credit', owner: 'several', matchesPayment: false });
    expect(p).toMatchObject({ ruleId: 'R4.credit.ignore', outcome: 'ignore', effects: [], cards: [] });
    // Two readings of one bill keep one refund, and it is that bill's.
    expect(p.changes).toEqual([creditNote(expect.stringMatching(/^bill-A@/) as string, oct(27), 10000)]);
    if (mode === 'original') expect(p.changes).toMatchObject([{ occurrence: O72 }]);
  });
});

describe('[logic] synthetic S-74 card cycles and choices (C18-7a–f)', () => {
  const failed = (date: string) => claim('failed', [loc(10000, 'paid', 'failure-label')], date);
  const opts = (...keys: string[]) => keys.map((occurrence) => ({ billId: 'bill-A', occurrence }));
  it.each(['verified', 'unsigned'])('P1: link-several correction, both named payments and owner options (%s)', (mode) => {
    const base = groupInput(74, failed(nov(3)), [member('att-email', 'accepted', oct(30), O72)], [row72(O72), userRow(N72, 'pay-user', nov(1))]);
    const i = mode === 'verified' ? base : { ...base, observation: { ...base.observation,
      verdict: { ...base.observation.verdict, class: 'unsigned' as const, verifiedSigners: [] } } };
    const p = only(decideVariants(i));
    expect(p.outcome).toBe(mode === 'verified' ? 'reconcile' : 'review');
    groupCard(p, mode === 'verified' ? 'which_payment_failed' : 'failure_unverified', ['att-email'], [O72, N72], ['pay-user']);
    expect(p.owner).toEqual({ kind: 'candidates', options: [O72, N72].map((occurrence) => ({ binding: { bindingId: 'bnd-A', revision: 1 }, occurrence })) });
    expect(p.candidates).toEqual(p.owner.kind === 'candidates' ? p.owner.options : undefined);
    expect(only(p.cards).options).toEqual(opts(O72, N72));
  });
  it.each(['received', 'failed', 'unverified failure'])('P2: distinct bindings render a single selectable bill/cycle (%s)', (mode) => {
    const key = 'bill-A@2026-10-05';
    const c = claim(mode === 'received' ? 'received' : 'failed', [loc(7500, 'paid', 'paid-label')], oct(4));
    const base = groupInput(74, c, [], [openOcc('bill-A', oct(5), 7500)]);
    const i = { ...base, host: [{ ...base.host[0]!, lastPaid: { amountCents: 7500, paidOn: '2026-09-04' } }], cycles: [cycle(key)],
      bindings: [...base.bindings, { ...base.bindings[0]!, bindingId: 'bnd-B' }], events: [ev(0, interp('bnd-A', [c]), interp('bnd-B', [c]))],
      observation: mode === 'unverified failure' ? { ...base.observation, verdict: { ...base.observation.verdict, class: 'unsigned' as const, verifiedSigners: [] } } : base.observation };
    const p = only(decideVariants(i));
    expect(p.inputs.facts).toMatchObject({ owner: 'several' });
    expect([...new Set(p.candidates.map((x) => x.occurrence))]).toEqual([key]);
    groupCard(p, mode === 'received' ? 'two_bills' : mode === 'failed' ? 'which_payment_failed' : 'failure_unverified', [], [key]);
    expect(only(p.cards).options).toEqual(opts(key));
  });
  it('P3: two accepted attempts on O and N both lie within five days of Oct 23', () => {
    groupAsk(groupInput(74, paidReceipt(oct(23)), [member('a1', 'accepted', oct(20), O72), member('a2', 'accepted', oct(22), N72)]),
      O72, ['a1', 'a2'], [O72, N72]);
  });
  it.each(['P4', 'P5'])('%s: two host entries project both cycles, preserving dated O ownership and sorted IDs', (mode) => {
    const receipt = mode === 'P4';
    const i = groupInput(74, receipt ? paidReceipt(oct(23)) : credit74(), [], [
      userRow(O72, 'pay-o', oct(receipt ? 20 : 14)), userRow(N72, 'pay-n', oct(receipt ? 22 : 20)),
    ]);
    if (receipt) groupAsk(i, O72, [], [O72, N72], ['pay-n', 'pay-o']);
    else {
      const p = only(decideVariants(i));
      expect(p).toMatchObject({ owner: bindingOwner(O72), ruleId: 'R4.credit.ask', changes: [creditNote(O72, oct(27), 10000)], effects: [] });
      groupCard(p, 'refund_matches', [], [O72, N72], ['pay-n', 'pay-o']);
    }
  });
  it('P6: same host identity on both rows contributes two cycles and one payment ID', () => {
    const i = groupInput(74, failed(oct(25)), [], [userRow(O72, 'pay-shared', oct(20)), userRow(N72, 'pay-shared', oct(20))]);
    const r = resolveEvent({ event: i.events[0]!, state: i, calendar: bankingCalendar(i.calendar) });
    expect(r.kind === 'single' && r.res.paymentIds).toEqual(['pay-shared']);
    const p = only(decideVariants(i));
    expect(only(p.cards)).toMatchObject({ payments: ['pay-shared'], occurrences: [O72, N72] });
  });
  it('P7: two-cycle picker excludes the scheduled payment’s retained reversed K', () => {
    const base = groupInput(74, paidReceipt(oct(23), 'C-S'), [member('a-s', 'scheduled', oct(22), K72, 'C-S', undefined, true)], [
      { ...row72(K72), remainingCents: 0, userPaymentCeilingCents: 0, state: 'settled' }, row72(O72), row72(N72),
    ]);
    const i = { ...base, allocations: base.allocations.map((a) => ({ ...a, reversedAt: at(oct(22), '12:00:00.000') })),
      cycles: [cycle(K72, { closedBy: 'skipped' }), ...base.cycles] };
    const p = only(decideVariants(i));
    groupCard(p, 'two_cycles', ['a-s'], [O72, N72]);
    expect(only(p.cards).options).toEqual(opts(O72, N72));
    expect(occurrenceOfAttempt(i, 'a-s')).toBe(K72);
    expect(only(p.cards).actions).toEqual(['pick', 'reject']);
    expect([money4(i, K72), money4(i, O72), money4(i, N72)]).toEqual([[0, 0], [10000, 0], [10000, 0]]);
    expect(p.changes).toEqual([]);
  });
  it('P8: picker at displacement and the subsequent already-displaced repeat', () => {
    const d = member('a-d', 'accepted', oct(20), K72);
    const base = groupInput(74, credit74(), [d]);
    const offered = [O72, N72], suspendedAt = at(oct(25), '12:00:00.000');
    const existing: DisplaceInput = {
      cycles: [cycle(K72, { displacedAt: suspendedAt, cycleRevision: 9 }), ...base.cycles],
      attempts: base.attempts.map((a) => ({ ...a, revision: 4 })),
      allocations: [alloc('al-d', 'a-d', K72, 10000)].map((a) => ({ ...a, suspendedAt })), watchRead: base.host,
      window: { from: '2026-09-01', through: '2026-11-27' }, today: oct(28), now: at(oct(28)),
    };
    expect(displace(existing)).toEqual({ proposals: [], moves: [] });
    // A fresh in-window live displacement generates the picker once. The returned CardSpec
    // supplies offered keys; revision/fingerprints for the later issuer are read from this same input.
    for (const day of [30, 28, 27]) {
      const key = 'bill-A@' + oct(day);
      const initial: DisplaceInput = { ...existing, cycles: [cycle(key, { cycleRevision: 9 }), ...base.cycles],
        allocations: [alloc('al-d', 'a-d', key, 10000)] };
      const plan = displace(initial);
      expect(displace(JSON.parse(JSON.stringify(initial)))).toEqual(plan);
      expect(displace({ ...initial, cycles: initial.cycles.slice().reverse(), attempts: initial.attempts.slice().reverse(),
        allocations: initial.allocations.slice().reverse(), watchRead: [{ ...base.host[0]!, occurrences: base.host[0]!.occurrences.slice().reverse() }] })).toEqual(plan);
      if (day === 27) {
        expect(plan).toEqual({ proposals: [], moves: [] });
        continue;
      }
      const p = only(plan.proposals), card = only(p.cards);
      expect(card).toMatchObject({ kind: 'displaced_payment', attempts: [{ id: 'a-d' }], occurrences: offered, options: opts(...offered) });
      expect(plan.moves).toEqual([]);
      expect(p.changes.map((c) => c.kind)).toEqual(['suspend_allocation', 'end_hold', 'set_displaced']);
      expect(initial.attempts.find((a) => a.id === 'a-d')?.revision).toBe(4);
      expect(card.options?.map((o) => initial.watchRead[0]!.occurrences.find((k) => k.key === o.occurrence)?.fingerprint)).toEqual(['fp-O', 'fp-N']);
      expect(card).not.toHaveProperty('cycleRevisions');
      const recorded = applyChanges({ ...base, attempts: initial.attempts, cycles: initial.cycles, allocations: initial.allocations }, p.changes, 0);
      expect(recorded.allocations).toEqual([expect.objectContaining({ id: 'al-d', occurrence: key, amountCents: 10000, suspendedAt: initial.now })]);
      expect(recorded.cycles.find((cs) => cs.occurrence === key)?.displacedAt).toBe(initial.now);
      expect([view(recorded, O72).remainingCents, view(recorded, N72).remainingCents]).toEqual([10000, 10000]);
      expect(displace({ ...initial, cycles: recorded.cycles, allocations: recorded.allocations })).toEqual({ proposals: [], moves: [] });
      if (day === 30) expect(displace({ ...initial, cycles: [cycle(key, { cycleRevision: 9, displacedAt: suspendedAt }), ...base.cycles],
        allocations: [{ ...initial.allocations[0]!, suspendedAt }] })).toEqual({ proposals: [], moves: [] });
    }
  });
});

// Synthetic S-75–77. Each call supplies the original event date and a distinct observation.
// A reordered delivery uses the clock of its later observation while the payment/end dates stay fixed.
function statementInput(n: number, rows: HostOccurrence[], cycles = rows.map((o) => cycle(o.key))): DecideInput {
  const billId = 'bill' + n, domain = 'billing' + n + '.example', now = at(nov(12));
  return input({ bills: [bill({ billId, occurrences: rows })], bindings: [binding({
    billId, bindingId: 'b' + n, accountId: 'acct' + n, senderDomain: domain, signingDomains: [domain],
    directoryEntryId: 'entry' + n, autoBasis: { templateId: 'tpl' + n, digest: 'digest' + n },
    amountLocator: 'loc-paid', statementSeen: n !== 76, accountSuffix: n + '15',
  })], cycles, verdict: verified(now, domain), now, events: [], freshness: { sequence: n, fresh: true } });
}
function step4(i: DecideInput, c: ClaimView, id: string, clock: string, revision = 1, minute = 0, sentDate = c.effectiveDate) {
  const v = i.bindings[0]!, stamp = at(clock, '15:' + String(minute).padStart(2, '0') + ':00.000');
  const observed = i.observation.verdict;
  const verdict = { ...observed, verifiedAt: stamp, verifiedSigners: observed.verifiedSigners.map((signer) => ({ ...signer, selector: 's' + v.bindingId.slice(1) })) };
  const event = { ...c, identifiers: [{ meaning: 'biller_account' as const, value: v.accountSuffix! }] };
  const q = { ...i, now: { device: stamp, anchored: { at: stamp, source: 'google_date' as const, skewMs: 0 } },
    observation: { ...i.observation, verdict, id, sentAt: at(sentDate, '13:00:00.000') }, events: [ev(0, interp(v.bindingId, [event], revision))] };
  const p = only(decide(deepFreeze(q)));
  expectTransport(q, p);
  return { p, state: { ...q, ...after(stateOf(q), [p]) } };
}
function ledger4(i: EngineState, key: string): [number, number, boolean] {
  const c = combineFacts(findOccurrence(i, key)!.occurrence, cycleFacts(key, i));
  return [c.remainingCents, c.totalsCents, c.settled];
}
/** The least and the most a cycle owes. */
function range4(i: EngineState, key: string): [number, number] {
  const c = combineFacts(findOccurrence(i, key)!.occurrence, cycleFacts(key, i));
  return [c.atLeastCents ?? c.remainingCents, c.remainingCents];
}
function money4(i: EngineState, key: string): [number, number] {
  const [remaining, spending] = ledger4(i, key);
  return [remaining, spending];
}
const assertion4 = (cents: number, date: string) => ({ amountCents: cents, statementDate: date, decisionId: null });
const expected4 = (cents: number) => ({ amountCents: cents, basis: 'statement' as const, decisionId: null });
function paid4(i: DecideInput, key: string, id: string, cents: number, date: string, number?: string): DecideInput {
  const a = attempt({ billId: i.host[0]!.billId, id, effectiveDate: date, amountCents: cents, source: 'recorded', evidenceIds: ['seed-' + id],
    ...(number === undefined ? {} : { confirmationNumber: number }) });
  return { ...i, attempts: [...i.attempts, a], allocations: [...i.allocations, alloc('al-' + id, id, key, cents)] };
}
const st75 = (date: string, cents?: number) => claim('statement', cents === undefined ? [] : [tpl(cents, 'due', 'digest75', 'loc-due')], date);
const ret4 = (date: string, cents = 10000, conf?: string) => claim('returned', [loc(cents, 'paid', 'loc-paid')], date, conf ? { conf } : {});

describe('[logic] synthetic S-75 dated figures C18-9a–h', () => {
  const k = 'bill75@' + nov(15);
  const seed = (extra: Partial<CycleState> = {}) => statementInput(75, [openOcc('bill75', nov(15), 10000)], [cycle(k, extra)]);
  // November's own statement of Oct 28 said $0.00, and the cycle keeps what it gave.
  const zero = { closedBy: 'nothing_due' as const, closedAsOf: oct(28), balanceAssertion: assertion4(0, oct(28)), ownStated: [{ amountCents: 0, asOf: oct(28) }] };
  // Each return ends its original transfer once. Nov 6 includes all payments through that date;
  // only the later Nov 8/10 end adds the second payment back to that figure. A payment of Nov 4, two days before the
  // statement, may not be in its figure: `least` then leaves it off. B's of Oct 20 is surely in it.
  const cases = [
    { label: 'A', first: ['a100', 10000, oct(26), 'A10000'], second: null, figure: 13500, before: [10000, 0], stBefore: [13500, 10000], finish: [13500, 0], least: 13500 },
    { label: 'B', first: ['b40', 4000, oct(26), 'B40000'], second: ['b60', 6000, oct(20), 'B60000'], figure: 4500, before: [4000, 6000], stBefore: [4500, 10000], finish: [4500, 6000], least: 4500 },
    { label: 'C', first: ['c100', 10000, oct(26), 'C10000'], second: ['cnew', 10000, nov(4), 'C20000'], figure: 15000, before: [0, 10000], stBefore: [15000, 20000], finish: [15000, 10000], least: 5000 },
    { label: 'D', first: ['d100', 10000, oct(26), 'D10000'], second: ['d50', 5000, nov(4), 'D50000'], figure: 8500, before: [5000, 5000], stBefore: [8500, 15000], finish: [8500, 5000], least: 3500 },
  ] as const;
  it.each(cases)('$label: replacement balances, both arrival orders and original transfers', (row) => {
    let base = paid4(seed(zero), k, row.first[0], row.first[1], row.first[2], row.first[3]);
    if (row.second !== null) base = paid4(base, k, row.second[0], row.second[1], row.second[2], row.second[3]);
    const receiptEnd = ret4(nov(2), row.first[1], row.first[3]), statement = st75(nov(6), row.figure);
    for (const firstIsStatement of [false, true]) {
      const events = firstIsStatement ? [statement, receiptEnd] : [receiptEnd, statement];
      const first = step4(base, events[0]!, '75-' + row.label + '-1', nov(6), 1, 1);
      expect(money4(first.state, k)).toEqual(firstIsStatement ? row.stBefore : row.before);
      const last = step4(first.state, events[1]!, '75-' + row.label + '-2', nov(6), 1, 2);
      expect(money4(last.state, k)).toEqual(row.finish);
      expect(range4(last.state, k)).toEqual([row.least, row.figure]);
      if (row.least < row.figure) expectBalanceCheck(firstIsStatement ? first.p : last.p, k, row.least, row.figure);
      expect(last.state.cycles[0]).toMatchObject({ expected: expected4(row.figure), statementDate: nov(6), balanceAssertion: assertion4(row.figure, nov(6)) });
      expect(last.state.cycles[0]?.closedBy).toBeUndefined();
      expect(last.state.attempts.find((a) => a.id === row.first[0])?.endedOn).toBe(nov(2));
      if (row.label === 'B' || row.label === 'D') {
        const day = row.label === 'B' ? 10 : 8;
        const next = step4(last.state, ret4(nov(day), row.second[1], row.second[3]), '75-later', nov(day));
        const again = step4(next.state, statement, '75-repeat', nov(day + 1));
        expect(money4(next.state, k)).toEqual([row.label === 'B' ? 10500 : 13500, 0]);
        // B: the 6000 came back four days after the statement, which may already have taken it back: 4500 or 10500.
        // D: 8500 if the 5000 was not in the figure, 13500 if it was.
        const [least, most] = row.label === 'B' ? [4500, 10500] : [8500, 13500];
        expect(range4(next.state, k)).toEqual([least, most]);
        expectBalanceCheck(next.p, k, least!, most!);
        expect(again.p.cards).toEqual([]);
        expect(money4(again.state, k)).toEqual(money4(next.state, k));
        expect(again.p.changes.map((c) => c.kind)).toEqual(['apply_statement']);
      }
    }
  });
  it('E: repeating a reopened zero keeps its add-back', () => {
    const i = paid4(seed(zero), k, 'e100', 10000, oct(26), 'E10000');
    const returned = step4(i, ret4(nov(2), 10000, 'E10000'), 'E-return', nov(2));
    const again = step4(returned.state, st75(oct(28), 0), 'E-repeat', nov(3));
    expect(again.p.changes.map((c) => c.kind)).toEqual(['apply_statement']);
    expect(ledger4(again.state, k)).toEqual([10000, 0, false]);
    expect(again.state.cycles[0]?.balanceAssertion).toEqual(assertion4(0, oct(28)));
  });
  it('F: positive same-date statement lifts a nothing-due closure and absorbs the earlier 10000 payment', () => {
    const i = paid4(seed({ closedBy: 'nothing_due', closedAsOf: oct(28), statementDate: oct(28), expected: expected4(0) }), k, 'f100', 10000, oct(26), 'F10000');
    const s = step4(i, st75(oct(28), 5000), 'F', oct(29));
    expect(s.state.cycles[0]?.closedBy).toBeUndefined();
    expect(s.state.cycles[0]?.balanceAssertion).toEqual(assertion4(5000, oct(28)));
    expect(ledger4(s.state, k)).toEqual([5000, 10000, false]);
  });
  it.each(['older', 'newer amountless'])('G: %s statement preserves the balance date and original end', (mode) => {
    const i = paid4(seed({ balanceAssertion: assertion4(8500, nov(6)), statementDate: nov(6), expected: expected4(8500) }), k, 'g100', 10000, oct(26), 'G10000');
    const ended = step4(i, ret4(nov(8), 10000, 'G10000'), 'G-return', nov(8));
    const s = step4(ended.state, mode === 'older' ? st75(nov(5), 2500) : st75(nov(9)), 'G', nov(9));
    expect(s.p.changes.map((c) => c.kind)).toEqual([mode === 'older' ? 'note_stated' : 'apply_statement']);
    if (mode === 'older') expect(s.p.changes).toEqual([{ kind: 'note_stated', occurrence: k, amountCents: 2500, statementDate: nov(5) }]);
    expect([s.p.cards, s.p.effects]).toEqual([[], []]);
    expect(s.state.cycles[0]).toMatchObject({ expected: expected4(8500), balanceAssertion: assertion4(8500, nov(6)), statementDate: mode === 'older' ? nov(6) : nov(9) });
    expect(ledger4(s.state, k)).toEqual([18500, 0, false]);
  });
  it('H: independent statement metadata still updates on equal figure/date', () => {
    const i = seed({ balanceAssertion: assertion4(8000, nov(6)), statementDate: nov(1), expected: expected4(7000), minimumDue: { amountCents: 2000, decisionId: null } });
    const s = step4({ ...i, host: [{ ...i.host[0]!, cardTarget: 'statement_balance' }] }, claim('statement', [
      tpl(8000, 'statement_balance', 'digest75', 'loc-balance'), tpl(2500, 'minimum_due', 'digest75', 'loc-min'),
    ], nov(6)), 'H', nov(6));
    expect(s.p.changes.map((c) => c.kind)).toEqual(['apply_statement']);
    expect(s.state.cycles[0]).toMatchObject({ expected: expected4(8000), minimumDue: { amountCents: 2500 }, statementDate: nov(6), balanceAssertion: assertion4(8000, nov(6)) });
    expect(ledger4(s.state, k)).toEqual([8000, 0, false]);
  });
  it.each([false, true])('J1/J2: supplied Nov 10 replacement includes only earlier payments, Nov 11 payment present=%s', (fourth) => {
    const o = 'bill75@' + oct(15);
    let i = statementInput(75, [openOcc('bill75', oct(15), 10000)], [cycle(o, { balanceAssertion: { ...assertion4(1500, nov(10)), decisionId: 'd-st2' } })]);
    for (const [id, cents, date] of [['j1', 5000, oct(5)], ['j2', 5000, oct(10)], ['j3', 1000, nov(3)]] as const) i = paid4(i, o, id, cents, date);
    if (fourth) i = paid4(i, o, 'j4', 1000, nov(11));
    i = { ...i, attempts: i.attempts.map((a) => ({ ...a, source: 'reported' })) };
    expect(ledger4(i, o)).toEqual(fourth ? [500, 12000, false] : [1500, 11000, false]);
    expect(ledger4(JSON.parse(JSON.stringify(stateOf(i))), o)).toEqual(ledger4(i, o));
  });
});

const whole4 = (replacedCents: number) => ({ amountCents: 10000, basis: 'user' as const, decisionId: 'seed-whole', replacedCents });
const hostPayment4 = (billId: string, date: string, owed: number, paidOn: string, id: string, settled = true) =>
  occ(billId, date, { owed, remaining: settled ? 0 : owed - 10000, state: settled ? 'settled' : 'open',
    payments: [{ paymentId: id, paidOn, amountCents: 10000, intent: settled ? 'settled' : 'partial' }] });
function transfer4(n: 76 | 77, form = 'H', paid = oct(10), due = oct(15), next = nov(15)): DecideInput {
  const name = 'bill' + n, a = n === 76 ? 'e100' : 'e1', h = n === 76 ? 'h100' : 'h1';
  const row = form === 'E' ? openOcc(name, due, 15000) : hostPayment4(name, due, 15000, paid, h);
  const later = openOcc(name, next, 15000);
  let base = statementInput(n, [row, later], [cycle(row.key, form === 'E' ? { settledAmount: whole4(15000) } : {}),
    cycle(later.key, n === 77 ? { statementDate: oct(20), expected: expected4(8000) } : {})]);
  base = { ...base, host: [{ ...base.host[0]!, lastPaid: { amountCents: 10000, paidOn: paid } }] };
  if (form !== 'H') base = paid4(base, row.key, a, 10000, paid);
  return form === 'P' ? { ...base, attempts: base.attempts.map((v) => ({ ...v, linkedPaymentId: h })),
    allocations: base.allocations.map((v) => ({ ...v, mergedAt: at(paid) })) } : base;
}
const zero76 = (date = oct(20)) => claim('statement', [tpl(8000, 'due', 'digest76', 'loc-own-due'),
  tpl(0, 'past_due', 'digest76', 'loc-pastdue')], date);
const ownZero76 = (date: string) => claim('statement', [tpl(0, 'due', 'digest76', 'loc-own-due')], date);
const changesOn = (p: DecisionProposal, key: string) => p.changes.filter((c) => 'occurrence' in c && c.occurrence === key);
const cs4 = (s: EngineState, key: string) => s.cycles.find((c) => c.occurrence === key)!;
/** S-76 supplement (RULING-S-86): the $0.00 past due is kept with its day on the earlier month, whatever that month's state. */
const kept76 = (occurrence: string) => ({ kind: 'note_owed', occurrence, amountCents: 0, statementDate: oct(20) });
const besideKept = ({ shownOwed: _kept, ...rest }: CycleState) => rest;

describe('[logic] synthetic S-76 earlier-cycle zero, C18-10b/o/p/q', () => {
  const k = 'bill76@' + oct(15), l = 'bill76@' + nov(15);
  it.each(['H', 'E', 'P', 'I'])('%s: dated zero and the same transfer ending on Oct 23 or Oct 25 in either order', (form) => {
    for (const day of [23, 25]) for (const statementFirst of [false, true]) {
      const i = transfer4(76, form), s = zero76(), r = ret4(oct(day));
      expect(ledger4(i, k)).toEqual([0, 10000, true]);
      const first = step4(i, statementFirst ? s : r, '76-first', oct(day), 1, 1);
      expect(money4(first.state, k)).toEqual(statementFirst ? [0, 10000] : [form === 'E' ? 10000 : 15000, 0]);
      const second = step4(first.state, statementFirst ? r : s, '76-second', oct(day), 1, 2);
      const z = statementFirst ? first : second, end = statementFirst ? second : first;
      expect(changesOn(z.p, k)).toEqual([{ kind: 'set_balance_assertion', occurrence: k, amountCents: 0, statementDate: oct(20) }, kept76(k)]);
      expect(z.p.cards).toEqual([]); expect(z.p.effects).toEqual([]);
      expect(end.p.outcome).toBe('reopen');
      expect(end.p.changes.filter((c) => c.kind === 'set_attempt_status')).toHaveLength(form === 'H' ? 0 : 1);
      expect(end.p.changes.filter((c) => c.kind === 'reverse_allocation')).toHaveLength(form === 'H' ? 0 : 1);
      if (form !== 'E') expect(second.state.overlays).toEqual(expect.arrayContaining([expect.objectContaining({ paymentId: 'h100', status: 'failed', failedOn: oct(day) })]));
      if (form !== 'H') expect(second.state.attempts).toEqual([expect.objectContaining({ lifecycle: 'failed', endedOn: oct(day) })]);
      expect(cs4(second.state, k).closedBy).toBeUndefined();
      expect(cs4(second.state, k).balanceAssertion).toEqual(assertion4(0, oct(20)));
      expect(ledger4(second.state, k)).toEqual([10000, 0, false]);
      expect(cs4(second.state, l)).toMatchObject({ expected: expected4(8000), statementDate: oct(20) });
      expect(cs4(second.state, l).balanceAssertion).toBeUndefined();
      expect(ledger4(second.state, l)).toEqual([8000, 0, false]);
    }
  });
  it.each(['B-before', 'B-equal', 'B-after', 'B-newer-positive', 'B-equal-conflict'])('%s: qualification never overwrites a newer or conflicting equal-date basis on the new path', (mode) => {
    const positive = mode.includes('positive') || mode.includes('conflict');
    const day = mode === 'B-before' ? 19 : mode === 'B-after' || mode === 'B-newer-positive' ? 21 : 20;
    const base = transfer4(76, 'H', positive ? oct(day + 1) : oct(10));
    const i = { ...base, cycles: [cycle(k, { balanceAssertion: assertion4(positive ? 3000 : 0, oct(day)) }), cycle(l)] };
    expect(ledger4(i, k)).toEqual([0, 10000, true]);
    const z = step4(i, zero76(), mode, oct(23));
    expect(changesOn(z.p, k)).toEqual([...(day === 19 ? [{ kind: 'set_balance_assertion', occurrence: k, amountCents: 0, statementDate: oct(20) }] : []), kept76(k)]);
    if (mode !== 'B-equal-conflict') expect(ledger4(z.state, k)).toEqual([0, 10000, true]);
    if (day === 20) expect(changesOn(step4(z.state, zero76(), 'fresh-repeat', oct(24)).p, k)).toEqual([]);
  });
  it.each([['P-before', 19, 25, 10000], ['P-on', 20, 25, 10000], ['P-after', 21, 25, 10000],
    ['F-before', 10, 19, 0], ['F-on', 10, 20, 0], ['F-after', 10, 21, 10000]] as const)('%s: inclusive payment and strict end cutoffs', (label, paid, ended, remaining) => {
    for (const firstIsZero of [false, true]) {
      const base = transfer4(76, 'H', oct(paid)), zero = zero76(), r = ret4(oct(ended));
      const observed = oct(Math.max(20, ended));
      const first = step4(base, firstIsZero ? zero : r, 'cutoff-1', observed, 1, 1);
      const second = step4(first.state, firstIsZero ? r : zero, 'cutoff-2', observed, 1, 2);
      const z = firstIsZero ? first : second;
      expect(z.p.changes.some((c) => c.kind === 'end_hold')).toBe(false);
      if (label === 'P-after') {
        // Paid the day after the $0.00 and returned Oct 25: gone if the $0.00 counted it (10000), and never in it if not (0).
        expect([range4(second.state, k), ledger4(second.state, k)]).toEqual([[0, 10000], [10000, 0, false]]);
        expect(changesOn(z.p, k)).toEqual([{ kind: 'set_balance_assertion', occurrence: k, amountCents: 0, statementDate: oct(20) }, kept76(k)]);
        expect(cs4(second.state, k).balanceAssertion).toEqual(assertion4(0, oct(20)));
        expect(cs4(second.state, k).closedBy).toBeUndefined();
        expect(second.state.overlays).toEqual([expect.objectContaining({ paymentId: 'h100', status: 'failed', failedOn: oct(25) })]);
        expectBalanceCheck(second.p, k, 0, 10000);
        const back = firstIsZero ? second : first, told = (p: DecisionProposal) => p.effects.map((e) => [e.event, e.priority]);
        expect([back.p.ruleId, back.p.outcome, told(back.p)]).toEqual(['R6.failed.reopen', 'reopen', [[firstIsZero ? 'payment_failed' : 'payment_reopened', 'high']]]);
        if (firstIsZero) expect([first.p.cards, first.p.effects]).toEqual([[], []]);
        else expect([ledger4(first.state, k)[0], told(second.p)]).toEqual([15000, [['payment_needs_review', 'medium']]]);
        continue;
      }
      expect(ledger4(second.state, k)).toEqual([remaining, 0, remaining === 0]);
      expect(changesOn(z.p, k).map((c) => c.kind)).toEqual([firstIsZero || remaining > 0 ? 'set_balance_assertion' : 'set_closure', 'note_owed']);
    }
  });
  it.each([15, 20, 21])('strict earlier due: original K due Oct %i', (day) => {
    const i = transfer4(76, 'H', oct(10), oct(day)), key = i.host[0]!.occurrences[0]!.key;
    const z = step4(i, zero76(), 'due-' + day, oct(20));
    expect(z.p.occurrence).toBe(day < 20 ? l : key);
    expect(cs4(z.state, key).balanceAssertion).toEqual(day < 20 ? assertion4(0, oct(20)) : undefined);
    if (day >= 20) {
      expect(cs4(z.state, key).expected).toEqual(expected4(8000));
      expect(money4(z.state, l)).toEqual([15000, 0]);
      // The statement is October's own: 8000, ten days after the 10000 was paid. In the 8000 or not: 8000 or 0 owed.
      expect([range4(z.state, key), ledger4(z.state, key)]).toEqual([[0, 8000], [8000, 10000, false]]);
      expectBalanceCheck(z.p, key, 0, 8000);
      expect([z.p.ruleId, z.p.effects.map((e) => [e.event, e.priority])]).toEqual(['R7.statement', [['payment_needs_review', 'medium']]]);
      return;
    }
    expect(ledger4(z.state, key)).toEqual([0, 10000, true]);
  });
  it.each(['skip', 'canceled', 'closed-redacted', 'statement-closed', 'nothing-due-closed', 'no-counted', 'nonsettled-counted', 'probation-only'])('%s: preserve old open closure authority and separate payment-settled evidence', (mode) => {
    const base = transfer4(76), b = base.host[0]!, old = b.occurrences[0]!;
    const flags: Partial<CycleState> = mode === 'skip' ? { closedBy: 'skipped' } : mode === 'closed-redacted' ? { closedRedacted: true } :
      mode === 'statement-closed' || mode === 'nothing-due-closed' ? { closedBy: mode === 'statement-closed' ? 'settled_per_statement' : 'nothing_due', closedAsOf: oct(18) } : {};
    const row = mode === 'canceled' ? { ...old, state: 'canceled' as const } :
      mode === 'no-counted' ? { ...openOcc('bill76', oct(15), 0), state: 'settled' as const } :
      mode === 'nonsettled-counted' ? hostPayment4('bill76', oct(15), 15000, oct(10), 'h100', false) : old;
    const i = { ...base, cycles: [cycle(k, flags), cycle(l)], host: [{ ...b, occurrences: [row, b.occurrences[1]!] }],
      bindings: base.bindings.map((v) => ({ ...v, probation: mode === 'probation-only' })) };
    const z = step4(i, zero76(), mode, oct(20));
    expect(changesOn(z.p, k).map((c) => c.kind)).toEqual([...(mode === 'probation-only' ? ['set_balance_assertion'] : mode === 'nonsettled-counted' ? ['set_closure'] : []),
      ...(['canceled', 'closed-redacted'].includes(mode) ? [] : ['note_owed'])]);
    if (mode === 'nonsettled-counted') expect([ledger4(i, k), ledger4(z.state, k)]).toEqual([[5000, 10000, false], [0, 10000, true]]);
    else if (mode !== 'probation-only') expect(besideKept(cs4(z.state, k))).toEqual(cs4(i, k));
  });
  it.each(['stale', 'stamp-file', 'template-unqualified', 'binding-digest', 'claim-digest', 'locator-missing', 'agreement', 'certainty', 'unverified',
    'prior-revision', 'minimum-only', 'due-date'])('%s: no earlier zero authority', (mode) => {
    const b = transfer4(76), v = b.bindings[0]!, billA = b.host[0]!;
    let z = zero76();
    if (mode === 'claim-digest' || mode === 'locator-missing') z = { ...z, amounts: [z.amounts[0]!, mode === 'locator-missing' ? gen(0, 'past_due') : tpl(0, 'past_due', 'other', 'loc-pastdue')] };
    if (mode === 'minimum-only') z = { ...z, amounts: [tpl(0, 'minimum_due', 'digest76', 'loc-min')] };
    if (mode === 'agreement') z = { ...z, plainTextAgrees: false };
    if (mode === 'due-date') z = { ...z, dateMeaning: 'due' };
    const bindings = mode === 'template-unqualified' ? [binding({ ...v }, ['autoBasis'])] : mode === 'binding-digest' ? [{ ...v, autoBasis: { templateId: 'tpl76', digest: 'old' } }] : [v];
    const i = { ...b, bindings, host: [{ ...billA, occurrences: [billA.occurrences[0]!, { ...billA.occurrences[1]!, uncertain: mode === 'certainty' }] }],
      freshness: { sequence: 76, fresh: mode !== 'stale' && mode !== 'stamp-file' },
      observation: { ...b.observation, verdict: mode === 'unverified' ? { ...b.observation.verdict, class: 'unsigned' as const, verifiedSigners: [] } : b.observation.verdict } };
    const result = step4(i, z, mode, oct(21), mode === 'prior-revision' ? 0 : 1);
    expect(changesOn(result.p, k)).toEqual([]);
    expect(ledger4(result.state, k)).toEqual([0, 10000, true]);
  });
  it.each([false, true])('statement balance target: earlier card only when K remains open=%s', (open) => {
    const base = transfer4(76), b = base.host[0]!;
    const i = { ...base, host: [{ ...b, cardTarget: 'statement_balance' as const, occurrences: [open ? openOcc('bill76', oct(15), 15000) : b.occurrences[0]!, b.occurrences[1]!] }] };
    const z = claim('statement', [tpl(8000, 'statement_balance', 'digest76', 'loc-own-balance'), tpl(2000, 'minimum_due', 'digest76', 'loc-min'),
      tpl(0, 'past_due', 'digest76', 'loc-pastdue')], oct(open ? 21 : 20));
    const result = step4(i, z, 'card-target', oct(21));
    expect(changesOn(result.p, k)).toEqual([]);
    expect(result.p.cards.map((card) => [card.kind, card.occurrences])).toEqual(open ? [['earlier_open', [k]]] : []);
    expect(cs4(result.state, l)).toMatchObject({ expected: expected4(8000), minimumDue: { amountCents: 2000 } });
  });
});

// S-76 own-cycle controls. q100 took effect Oct 26, then ended Nov 2. It adds back only
// against a readable zero dated between those two dates.
describe('[logic] synthetic S-76 own-cycle zero, C18-10a/c–g', () => {
  const q = 'bill76@' + nov(15), hold = at(nov(14));
  const bare = () => statementInput(76, [openOcc('bill76', nov(15), 10000)]);
  const live = () => paid4({ ...bare(), cycles: [cycle(q, { settledAmount: whole4(10000) })] }, q, 'q100', 10000, oct(26), 'Q10000');
  const failed = () => {
    const i = live();
    return { ...i, attempts: i.attempts.map((a) => ({ ...a, lifecycle: 'failed' as const, endedOn: nov(2) })),
      allocations: i.allocations.map((a) => ({ ...a, reversedAt: at(nov(2)) })) };
  };
  it.each([false, true])('both orders, dated statement first=%s', (statementFirst) => {
    const z = ownZero76(oct(28)), r = ret4(nov(2), 10000, 'Q10000');
    const a = step4(live(), statementFirst ? z : r, 'Q-first', nov(2));
    expect(ledger4(a.state, q)).toEqual(statementFirst ? [0, 10000, true] : [10000, 0, false]);
    const b = step4(a.state, statementFirst ? r : z, 'Q-second', nov(2));
    const s = statementFirst ? a : b, end = statementFirst ? b : a;
    expect(changesOn(s.p, q).map((c) => c.kind)).toEqual(['apply_statement', statementFirst ? 'set_closure' : 'set_balance_assertion']);
    expect(s.p.changes.some((c) => c.kind === 'end_hold')).toBe(false);
    expect(end.state.attempts[0]).toMatchObject({ id: 'q100', lifecycle: 'failed', endedOn: nov(2) });
    expect(end.state.allocations[0]?.reversedAt).toBe(at(nov(2)));
    expect(cs4(b.state, q)).toMatchObject({ expected: expected4(0), balanceAssertion: assertion4(0, oct(28)) });
    expect(cs4(b.state, q).closedBy).toBeUndefined();
    expect(ledger4(b.state, q)).toEqual([10000, 0, false]);
    expect(changesOn(step4(b.state, z, 'Q-repeat', nov(3)).p, q).map((c) => c.kind)).toEqual(['apply_statement']);
  });
  it.each(['empty', 'flagged'])('zero with no counted transfer, %s', (mode) => {
    let i = bare();
    if (mode === 'flagged') i = statementInput(76, [hostPayment4('bill76', nov(15), 10000, oct(26), 'qflag')],
      [cycle(q, { openRedacted: { paymentsToCheck: ['qflag'] } })]);
    const z = step4(i, ownZero76(oct(28)), 'Q-zero', oct(28));
    expect(ledger4(z.state, q)).toEqual([0, 0, true]);
    expect(cs4(z.state, q)).toMatchObject({ closedBy: 'nothing_due', closedAsOf: oct(28) });
    expect(cs4(z.state, q).openRedacted).toEqual(cs4(i, q).openRedacted);
    expect(z.state.attempts).toEqual([]); expect(z.state.allocations).toEqual([]);
    expect(z.p.changes.some((c) => c.kind === 'end_hold')).toBe(false);
  });
  it.each([false, true])('existing hold ends exactly when remaining is zero, return already applied=%s', (ended) => {
    const base = ended ? failed() : live(), i = { ...base, cycles: [cycle(q, { ...cs4(base, q), holdEndsAt: hold })] };
    const s = step4(i, ownZero76(oct(28)), 'Q-hold', nov(3));
    expect(s.p.changes.some((c) => c.kind === 'end_hold')).toBe(!ended);
    expect(cs4(s.state, q).holdEndsAt).toBe(ended ? hold : undefined);
  });
  it.each([false, true])('an older closed date cannot cover a newer zero after a return, statement first=%s', (statementFirst) => {
    const i = statementInput(76, [hostPayment4('bill76', nov(15), 10000, oct(20), 'qhost')], [cycle(q, { closedBy: 'nothing_due', closedAsOf: oct(10) })]);
    const z = ownZero76(oct(25)), r = ret4(oct(28));
    const a = step4(i, statementFirst ? z : r, 'older-1', oct(28));
    const b = step4(a.state, statementFirst ? r : z, 'older-2', oct(28));
    if (!statementFirst) expect(changesOn(b.p, q).map((c) => c.kind)).toEqual(['apply_statement', 'clear_closure', 'set_balance_assertion']);
    expect(cs4(b.state, q).balanceAssertion).toEqual(assertion4(0, oct(25)));
    expect(cs4(b.state, q).closedBy).toBeUndefined();
    expect(b.state.overlays).toEqual([expect.objectContaining({ paymentId: 'qhost', status: 'failed', failedOn: oct(28) })]);
    expect(ledger4(b.state, q)).toEqual([10000, 0, false]);
  });
  it.each([false, true])('a sent-date return retains the pinned order dependence, statement first=%s', (statementFirst) => {
    const z = ownZero76(oct(28)), r = { ...ret4(nov(2), 10000, 'Q10000'), dateMeaning: 'sent' as const };
    const a = step4(live(), statementFirst ? z : r, 'sent-1', statementFirst ? oct(28) : nov(2));
    const b = step4(a.state, statementFirst ? r : z, 'sent-2', statementFirst ? nov(2) : nov(3));
    expect(b.state.attempts[0]?.lifecycle).toBe(statementFirst ? 'accepted' : 'failed');
    expect(ledger4(b.state, q)).toEqual(statementFirst ? [0, 10000, true] : [10000, 0, false]);
    if (statementFirst) {
      expect(b.p.outcome).toBe('reconcile'); expect(cs4(b.state, q).closedBy).toBe('nothing_due');
    } else expect(cs4(b.state, q).balanceAssertion).toEqual(assertion4(0, oct(28)));
  });
  it.each([
    ['Q-statement-after-end', 'statement', nov(3), false], ['Q-sent-after-end', 'sent', nov(3), false],
    ['Q-due-only-after-end', 'due', nov(15), false], ['Q-statement-before-end', 'statement', oct(28), false],
    ['Q-sent-before-end', 'sent', oct(28), false], ['Q-sent-prior-basis', 'sent', nov(3), true],
    ['Q-due-prior-basis', 'due', nov(15), true],
  ] as const)('%s: use admitted date independently of observation time', (_name, meaning, date, prior) => {
    const base = failed(), i = { ...base, cycles: [cycle(q, { ...cs4(base, q), ...(prior ? { balanceAssertion: assertion4(0, oct(28)) } : {}) })] };
    const s = step4(i, { ...ownZero76(date), dateMeaning: meaning }, 'Q-date', nov(3), 1, 0, meaning === 'due' ? nov(3) : date);
    const masked = meaning === 'due' && prior, owed = date === oct(28) || masked;
    expect(cs4(s.state, q).closedBy).toBe(owed ? undefined : 'nothing_due');
    expect(cs4(s.state, q).closedAsOf).toBe(owed || meaning === 'due' ? undefined : date);
    expect(ledger4(s.state, q)).toEqual([owed ? 10000 : 0, 0, !owed]);
    if (owed || prior) expect(cs4(s.state, q).balanceAssertion).toEqual(assertion4(0, masked || owed ? oct(28) : nov(3)));
  });
});

describe('[logic] synthetic S-76 supplementary earlier-cycle state and date controls', () => {
  const k = 'bill76@' + oct(15), l = 'bill76@' + nov(15);
  function example(mode: string, form: 'statement' | 'sent' | 'due', date = oct(20), basis?: string): DecideInput {
    const paid = mode === 'paid' || mode === 'card-paid', flagged = mode.includes('flagged');
    const partial = !paid && !flagged;
    const row = mode === 'no-counted' ? { ...openOcc('bill76', oct(15), 0), state: 'settled' as const } :
      hostPayment4('bill76', oct(15), 15000, basis === oct(21) ? oct(22) : oct(10), 'h100', !partial);
    const guard: Partial<CycleState> = mode === 'skipped' ? { closedBy: 'skipped' } : mode === 'closed-redacted' ? { closedRedacted: true } :
      mode === 'statement-closed' || mode === 'nothing-due' ? { closedBy: mode === 'nothing-due' ? 'nothing_due' : 'settled_per_statement', closedAsOf: oct(18) } :
      flagged ? { openRedacted: { paymentsToCheck: ['h100'] } } : {};
    const i = statementInput(76, [mode === 'canceled' ? { ...row, state: 'canceled' } : row, openOcc('bill76', nov(15), 15000)],
      [cycle(k, { ...guard, ...(basis ? { balanceAssertion: assertion4(3000, basis) } : {}) }), cycle(l)]);
    const card = mode.startsWith('card-');
    const z = { ...zero76(date), dateMeaning: form, amounts: card ? [tpl(8000, 'statement_balance', 'digest76', 'loc-own-balance'),
      tpl(2000, 'minimum_due', 'digest76', 'loc-min'), zero76().amounts[1]!] : zero76().amounts };
    return { ...i, host: [{ ...i.host[0]!, lastPaid: row.payments[0] ? { paidOn: row.payments[0].paidOn, amountCents: row.payments[0].amountCents } : null, ...(card ? { cardTarget: 'statement_balance' as const } : {}) }],
      events: [ev(0, interp('b76', [z]))] };
  }
  function evaluate(mode: string, form: 'statement' | 'sent' | 'due', date = form === 'due' ? nov(15) : oct(20), basis?: string) {
    const i = example(mode, form, date, basis), z = i.events[0]!.interpretations[0]!.claims[0]!;
    const d = step4(i, z, 'supp-' + mode + form, basis === oct(21) ? oct(23) : oct(20), 1, 0, form === 'due' ? oct(20) : date);
    const own = cs4(d.state, l);
    expect(own.statementDate).toBe(form === 'due' ? undefined : date);
    expect(own.expected).toEqual(expected4(8000)); expect(own.minimumDue?.amountCents).toBe(mode.startsWith('card-') ? 2000 : undefined);
    expect(own.balanceAssertion).toBeUndefined(); expect(own.closedBy).toBeUndefined(); expect(ledger4(d.state, l)).toEqual([8000, 0, false]);
    return { i, ...d };
  }
  it.each(['paid', 'open', 'flagged'])('%s: statement, sent and due-only readings', (mode) => {
    for (const form of ['statement', 'sent', 'due'] as const) {
      const { i, p, state } = evaluate(mode, form);
      expect(p.occurrence).toBe(l);
      const kinds = changesOn(p, k).map((c) => c.kind);
      expect(kinds).toEqual(form === 'due' ? [] : [mode === 'paid' ? 'set_balance_assertion' : 'set_closure', ...(mode === 'flagged' ? [] : ['note_owed'])]);
      expect(p.cards.map((c) => c.wording.reasonCode)).toEqual(form === 'due' && mode !== 'paid' ? ['earlier_open_date_unknown'] : []);
      expect(cs4(state, k).openRedacted).toEqual(cs4(i, k).openRedacted);
      expect(ledger4(state, k)).toEqual(form === 'due' ? ledger4(i, k) : [0, mode === 'flagged' ? 0 : 10000, true]);
    }
  });
  it.each(['canceled', 'skipped', 'closed-redacted', 'statement-closed', 'nothing-due', 'no-counted', 'card-open', 'card-flagged', 'card-paid'])('%s: excluded and card-only controls', (mode) => {
    const { i, state, p } = evaluate(mode, 'statement');
    const none = ['canceled', 'closed-redacted', 'card-open', 'card-flagged', 'card-paid'].includes(mode);
    expect(changesOn(p, k)).toEqual(none ? [] : [kept76(k)]); expect(besideKept(cs4(state, k))).toEqual(cs4(i, k));
    expect(p.cards.map((c) => c.wording.reasonCode)).toEqual(['card-open', 'card-flagged'].includes(mode) ? ['earlier_open_minimum_only'] : []);
  });
  it.each(['sent', 'due'] as const)('card-open %s', (form) => {
    const { p } = evaluate('card-open', form);
    expect(changesOn(p, k)).toEqual([]);
    expect(p.cards.map((c) => c.wording.reasonCode)).toEqual([form === 'due' ? 'earlier_open_date_unknown' : 'earlier_open_minimum_only']);
  });
  it.each([oct(20), oct(23)])('payment-settled with Oct 21 balance and sent %s', (date) => {
    const { state } = evaluate('paid', 'sent', date, oct(21));
    expect(cs4(state, k).balanceAssertion).toEqual(date === oct(20) ? assertion4(3000, oct(21)) : assertion4(0, oct(23)));
  });
  it('a due-only input cannot change or question an existing dated balance', () => {
    const { state, p } = evaluate('open', 'due', nov(15), oct(19));
    expect(changesOn(p, k)).toEqual([]); expect(p.cards).toEqual([]);
    expect(cs4(state, k).balanceAssertion).toEqual(assertion4(3000, oct(19)));
  });
});

// Synthetic S-77. The next supplied due date is independent of the next actual statement.
// In the base, Oct 10 + 14 = Oct 24 and Nov 15 - 21 = Oct 25. Each date resets state.
describe('[logic] synthetic S-77 explicit went-out correction, C18-10r/s', () => {
  const k = 'bill77@' + oct(15), l = 'bill77@' + nov(15), dec15 = '2026-12-15';
  function configuration(mode: string, form = 'H'): DecideInput {
    const next = mode === 'minimum14' ? nov(1) : mode === 'cap35' ? dec15 : mode.startsWith('nonmonthly') ? nov(10) : nov(15);
    const base = transfer4(77, form, oct(10), oct(15), next), b = base.host[0]!;
    const row = b.occurrences[1]!, extra = { ...openOcc('bill77', nov(1), 15000), state: 'canceled' as const };
    const rows = mode === 'no-next' ? [b.occurrences[0]!] : mode === 'canceled-next' ? [row, extra, b.occurrences[0]!] : b.occurrences;
    const statementDate = mode === 'W-later' ? nov(5) : mode === 'minimum14' ? oct(15) : oct(20);
    return { ...base, host: [{ ...b, occurrences: rows, recurrence: mode.startsWith('nonmonthly') ?
      { frequency: 'other', cycleDays: mode === 'nonmonthly-down' ? 19 : 18 } : b.recurrence }],
      cycles: rows.map((o) => o.key === k ? cs4(base, k) : cycle(o.key, { statementDate, expected: expected4(8000) })) };
  }
  const endpoints = [
    ['M', oct(24), oct(25), [oct(10), oct(23), oct(24), oct(25)], [oct(9), oct(26)]],
    ['W-later', nov(5), nov(5), [oct(26), nov(5)], [nov(6)]],
    ['minimum14', oct(24), oct(24), [oct(24)], [oct(25)]],
    ['cap35', oct(24), nov(14), [nov(14)], [nov(15)]],
    ['nonmonthly-down', oct(24), oct(28), [oct(28)], [oct(29)]],
    ['nonmonthly-up', oct(24), oct(28), [oct(28)], [oct(29)]],
    ['canceled-next', oct(24), oct(24), [oct(24)], [oct(25)]],
    ['no-next', nov(14), nov(14), [nov(14)], [nov(15)]],
  ] as const;
  it.each(endpoints)('%s endpoint arithmetic for ordinary and correction watch', (mode, ordinary, end) => {
    const i = configuration(mode);
    expect(watchEndsFor(i, i.host[0], k, oct(10))).toBe(ordinary);
    expect(correctionWatchEnd(i, i.host[0], k, oct(10))).toBe(end);
  });
  it('missing K or bill endpoint arithmetic preserves the ordinary 35-day cap', () => {
    const i = configuration('M'), b = { ...i.host[0]!, occurrences: [i.host[0]!.occurrences[1]!] };
    for (const bill77 of [b, undefined]) {
      const s = { ...i, host: bill77 ? [bill77] : [], cycles: bill77 ? [cs4(i, l)] : [] };
      expect(watchEndsFor(s, bill77, k, oct(10))).toBe(nov(14));
      expect(correctionWatchEnd(s, bill77, k, oct(10))).toBe(nov(14));
    }
  });
  it.each(endpoints)('%s inclusive/exclusive dates through decide and replay', (mode, _ordinary, _end, included, excluded) => {
    for (const [dates, match] of [[included, true], [excluded, false]] as const) for (const date of dates) {
      for (const kind of (mode === 'M' ? ['failed', 'returned'] as const : ['returned'] as const)) {
        const i = configuration(mode), d = step4(i, { ...ret4(date), kind }, '77-' + mode + date, [mode === 'W-later' ? nov(5) : oct(26), date].sort()[1]!);
        const end = d.state.overlays.find((o) => o.paymentId === 'h1');
        expect(end?.failedOn).toBe(match ? date : undefined);
        expect(ledger4(d.state, k)).toEqual(match ? [15000, 0, false] : [0, 10000, true]);
      }
    }
  });
  it.each(['H', 'E', 'P', 'I'])('M inclusive Oct 25, exclusive Oct 26, one %s transfer', (form) => {
    for (const day of [25, 26]) {
      const i = configuration('M', form), d = step4(i, ret4(oct(day)), '77-repr', oct(day));
      expect(ledger4(d.state, k)).toEqual(day === 26 ? [0, 10000, true] : [form === 'E' ? 10000 : 15000, 0, false]);
      if (form !== 'H') {
        expect(d.state.attempts[0]).toMatchObject({ id: 'e1', effectiveDate: oct(10), lifecycle: day === 25 ? 'failed' : 'accepted' });
        expect(d.state.allocations[0]?.reversedAt).toBe(day === 25 ? at(oct(25)) : undefined);
      }
      if (form !== 'E') expect(d.state.overlays.find((o) => o.paymentId === 'h1')?.failedOn).toBe(day === 25 ? oct(25) : undefined);
    }
  });
  function withRow(row: HostOccurrence): DecideInput {
    const base = configuration('M'), b = base.host[0]!;
    return { ...base, host: [{ ...b, occurrences: [row, b.occurrences[1]!] }] };
  }
  function twoHost(mode: 'floor-open' | 'floor-settled' | 'floor-pair' | 'rivals' | 'rival-pair'): DecideInput {
    const floor = mode.startsWith('floor'), settled = mode === 'floor-settled';
    const i = withRow(occ('bill77', oct(15), { owed: floor ? 20000 : 25000, remaining: settled ? 0 : 5000, state: settled ? 'settled' : 'open',
      payments: [{ paymentId: 'h1', amountCents: 10000, intent: 'partial', paidOn: oct(10) },
        { paymentId: 'h2', amountCents: floor ? 5000 : 10000, intent: settled ? 'settled' : 'partial', paidOn: floor ? nov(1) : oct(11) }] }));
    if (mode === 'floor-pair') return paid4(i, k, 'e2', 5000, nov(1));
    return mode === 'rival-pair' ? paid4(i, k, 'e1', 10000, oct(10)) : i;
  }
  it.each(['floor-open', 'floor-settled', 'floor-pair'] as const)('[S-77-C18] %s: the Nov 01 payment does not move the end of Oct 25', (mode) => {
    const i = twoHost(mode), settled = mode === 'floor-settled';
    expect(ledger4(i, k)).toEqual([settled ? 0 : 5000, 15000, settled]);
    // Nov 15 - 21 = Oct 25, later than Oct 10 + 14 = Oct 24. Nov 2 is past it: L's window (Oct 20) makes L the home cycle.
    const late = step4(i, ret4(nov(2)), mode + '-late', nov(2));
    expect(late.p).toMatchObject({ ruleId: 'R6.open.alert', outcome: 'alert', occurrence: l, changes: [] });
    expect(ledger4(late.state, k)).toEqual(ledger4(i, k));
    // Oct 25 ties h1. h2 (and e2, once) stays: 20000 - 5000. Its settled intent fails with a payment dated before it.
    const d = step4(i, ret4(oct(25)), mode, nov(2));
    expect(d.p).toMatchObject({ ruleId: settled ? 'R6.failed.reopen' : 'R6.open.alert', occurrence: k,
      effects: [{ event: settled ? 'payment_reopened' : 'payment_failed', priority: 'high' }] });
    expect(d.state.overlays).toEqual([expect.objectContaining({ paymentId: 'h1', failedOn: oct(25) })]);
    expect(ledger4(d.state, k)).toEqual([15000, 5000, false]);
    expect(d.state.host).toEqual(i.host); expect(d.state.attempts).toEqual(i.attempts);
    for (const s of [late.state, d.state]) expect(ledger4(s, l)).toEqual([8000, 0, false]);
  });
  it.each(['rivals', 'rival-pair'] as const)('%s: reconcile the ordinary plus extra match in either array order', (mode) => {
    const base = twoHost(mode);
    for (const i of [base, mapInput(base, (_k, xs) => [...xs].reverse())]) {
      const d = step4(i, ret4(oct(25)), mode, oct(25)), c = only(d.p.cards);
      expect(d.p).toMatchObject({ outcome: 'reconcile', ruleId: 'R6.several' });
      expect(c.attempts ?? []).toEqual(mode === 'rival-pair' ? [{ id: 'e1' }] : []);
      expect(c.payments).toEqual(mode === 'rival-pair' ? ['h2'] : ['h1', 'h2']);
      expect(d.p.effects).toEqual([expect.objectContaining({ event: 'payment_needs_review', priority: 'medium' })]);
      expect(ledger4(d.state, k)).toEqual([5000, 20000, false]);
      expect(d.state.attempts).toEqual(i.attempts); expect(d.state.overlays).toEqual([]);
    }
  });
  it.each(['id-extra', 'id-outside', 'id-no-amount', 'conflicting'])('%s: exact ID precedence and conflict preservation', (mode) => {
    const base = withRow(openOcc('bill77', oct(15), 25000));
    const i = paid4(paid4(base, k, 'e1', 10000, oct(10), 'CONF1001'), k, 'e2', 10000, oct(11), 'CONF1002');
    const date = mode === 'id-extra' || mode === 'conflicting' ? oct(25) : oct(26);
    const c = ret4(date, 10000, mode === 'conflicting' ? 'CONF9999' : 'CONF1001');
    for (const state of [i, mapInput(i, (_k, xs) => [...xs].reverse())]) {
      const d = step4(state, mode === 'id-no-amount' ? { ...c, amounts: [] } : c, mode, date);
      expect(d.state.attempts.find((a) => a.id === 'e1')?.endedOn).toBe(mode === 'conflicting' ? undefined : date);
      expect(d.state.attempts.find((a) => a.id === 'e2')?.lifecycle).toBe('accepted');
      expect(ledger4(d.state, k)).toEqual(mode === 'conflicting' ? [5000, 20000, false] : [15000, 10000, false]);
    }
  });
  it.each([24, 25])('earlier revision retains its ordinary Oct 24 watch: Oct %i', (day) => {
    const base = configuration('M', 'E'), cur = base.bindings[0]!, domain = 'old77.example';
    const i = { ...base, bindings: [cur, { ...cur, revision: 0, current: false, senderDomain: domain, signingDomains: [domain], autoBasis: { templateId: 'tpl77', digest: 'old-digest77' } }],
      attempts: base.attempts.map((a) => ({ ...a, bindingRevision: 0 })), observation: { ...base.observation, verdict: verified(at(oct(day)), domain) } };
    const d = step4(i, ret4(oct(day)), '77-old', oct(day), 0);
    expect(d.state.attempts[0]?.endedOn).toBe(day === 24 ? oct(24) : undefined);
    expect(ledger4(d.state, k)).toEqual(day === 24 ? [10000, 0, false] : [0, 10000, true]);
  });
  it.each(['canceled-kind', 'sent', 'due', 'scheduled', 'unsigned', 'probation', 'number-conflict', 'credit'])('%s: preserve date, kind, authority and operand boundaries', (mode) => {
    const base = configuration('M', 'E');
    const c = mode === 'credit' ? claim('credit', [loc(10000, 'credit')], oct(25)) : ret4(oct(25), 10000, mode === 'number-conflict' ? 'CONF9999' : undefined);
    const i = { ...base, attempts: base.attempts.map((a) => mode === 'number-conflict' ? { ...a, confirmationNumber: 'CONF1001' } : a),
      bindings: base.bindings.map((v) => ({ ...v, probation: mode === 'probation' })),
      observation: { ...base.observation, verdict: mode === 'unsigned' ? { ...base.observation.verdict, class: 'unsigned' as const, verifiedSigners: [] } : base.observation.verdict } };
    const d = step4(i, { ...c, kind: mode === 'canceled-kind' ? 'cancelled' : c.kind,
      dateMeaning: mode === 'sent' || mode === 'due' || mode === 'scheduled' ? mode : c.dateMeaning }, mode, oct(25));
    expect(d.state.attempts).toEqual(i.attempts); expect(d.state.allocations).toEqual(i.allocations);
    expect(d.state.overlays).toEqual([]); expect(ledger4(d.state, k)).toEqual([0, 10000, true]);
    if (mode === 'unsigned' || mode === 'probation') {
      expect(d.p.outcome).toBe('review');
      expect(d.p.effects).toEqual([expect.objectContaining({ event: 'payment_needs_review', priority: 'medium' })]);
    }
  });
  it('a stored host correction sets both the money operand and the effective mark', () => {
    const base = configuration('M');
    const i = { ...base, overlays: [{ id: 'ol-h1', billId: 'bill77', paymentId: 'h1', evidenceIds: ['seed-correction'],
      decisionId: null, status: 'confirmed' as const, amountCents: 9000, effectiveDate: oct(11) }] };
    for (const [date, amount, match] of [[oct(10), 9000, false], [oct(25), 10000, false], [oct(25), 9000, true], [oct(26), 9000, false]] as const) {
      const d = step4(i, ret4(date, amount), 'corrected-h1', oct(26));
      expect(d.state.overlays.find((v) => v.paymentId === 'h1')?.failedOn).toBe(match ? date : undefined);
      expect(ledger4(d.state, k)[1]).toBe(match ? 0 : 9000);
    }
  });
  it.each([false, true])('ordinary scheduled matching retains 35 days either side, previously ended=%s', (ended) => {
    const base = configuration('M', 'E'), i = { ...base, cycles: [cycle(k), cs4(base, l)],
      attempts: [attempt({ billId: 'bill77', id: 'e1', amountCents: 10000, effectiveDate: oct(10), source: 'scheduled',
        lifecycle: ended ? 'failed' : 'scheduled', ...(ended ? { endedOn: oct(12) } : {}) })],
      allocations: [alloc('al-e1', 'e1', k, 10000, ended ? at(oct(12)) : undefined)] };
    const d = step4(i, ret4(oct(25)), 'scheduled', oct(25));
    expect(d.state.attempts[0]?.endedOn).toBe(ended ? oct(12) : oct(25));
    expect(d.state.allocations[0]?.reversedAt).toBe(at(ended ? oct(12) : oct(25)));
    expect(d.p.changes.filter((c) => c.kind === 'reverse_allocation')).toHaveLength(ended ? 0 : 1);
    expect(ledger4(d.state, k)).toEqual([15000, 0, false]);
  });
  it('already-ended went-out transfer retains exact evidence and a single end/reversal', () => {
    const i = configuration('M', 'E'), r = ret4(oct(25)), end = step4(i, r, 'original-return', oct(25));
    const again = step4(end.state, r, 'later-return', oct(26));
    expect(again.p).toMatchObject({ ruleId: 'R6.already_ended', outcome: 'ignore' });
    expect(again.p.changes.map((c) => c.kind)).toEqual(['attach_evidence']);
    expect(again.state.attempts[0]).toMatchObject({ lifecycle: 'failed', endedOn: oct(25), evidenceIds: expect.arrayContaining(['original-return', 'later-return']) });
    expect(again.state.allocations).toEqual(end.state.allocations); expect(ledger4(again.state, k)).toEqual([10000, 0, false]);
  });
  const unstored = (): DecideInput => {
    const base = configuration('M', 'E');
    return { ...base, attempts: [], allocations: [], cycles: [cycle(k), cs4(base, l)] };
  };
  it('a reported failure with no receipt changes no payment', () => {
    const i = unstored(), r = ret4(oct(25));
    const q = { ...clock73(i, oct(25)), events: [ev(0, interp('b77', [r]))],
      reportedFailures: [{ billId: 'bill77', observationId: '77-reported', claim: { ...r, kind: 'failed' as const, effectiveDate: oct(10) } }] };
    const ps = decide(deepFreeze(q));
    for (const p of ps) expectTransport(q, p);
    expect(ps[0]?.ruleId).not.toBe('R6.same_email');
    expect(ps.flatMap((p) => p.changes).filter((c) => ['set_attempt_status', 'reverse_allocation', 'put_overlay'].includes(c.kind))).toEqual([]);
    expect(ledger4(after(i, ps), k)).toEqual([15000, 0, false]);
  });
  it.each(['one interpretation', 'return at 0', 'return at 1'])('[S-77-C18] same-email-hypothetical, %s: a receipt and its return on the end date are one transfer', (shape) => {
    const base = unstored(), i = { ...base, host: [{ ...base.host[0]!, lastPaid: { amountCents: 10000, paidOn: '2026-09-04' } }] };
    const suffix = { identifiers: [{ meaning: 'biller_account' as const, value: '7715' }] };
    const r = { ...ret4(oct(25)), ...suffix }, receipt = { ...claim('received', [loc(10000, 'paid')], oct(10)), ...suffix };
    const events = shape === 'one interpretation' ? [ev(0, interp('b77', [r, receipt]))]
      : [ev(shape === 'return at 0' ? 0 : 1, interp('b77', [r])), ev(shape === 'return at 0' ? 1 : 0, interp('b77', [receipt]))];
    const q = { ...clock73(i, oct(25)), events, observation: { ...i.observation, sentAt: at(oct(25), '13:00:00.000') } };
    const ps = decide(deepFreeze(q));
    for (const p of ps) expectTransport(q, p);
    // Oct 25 is on the end (Nov 15 - 21): the return names the receipt, and the receipt precedes its failure.
    expect(ps.map((p) => [p.ruleId, p.outcome, p.changes, p.cards, p.effects])).toEqual([
      ['R6.same_email', 'ignore', [], [], []], ['R9.kept_as_evidence', 'ignore', [], [], []]]);
    expect(ps.map((p) => p.inputs.facts)).toMatchObject([{ link: 'same_email' }, { relation: 'failed_on_or_before' }]);
    expect([ledger4(after(i, ps), k), ledger4(after(i, ps), l)]).toEqual([[15000, 0, false], [8000, 0, false]]);
  });
});

// S-78 uses literal synthetic cents, dates and membership from the independent comparison.
const O78 = O72, N78 = N72, X78 = 'bill-A@2026-12-07', Y78 = 'bill-B@2026-11-07';
const marked78 = at(oct(25), '12:00:00.000');
const paid78 = (paymentId: string, paidOn: string, amountCents = 4000) =>
  ({ paymentId, paidOn, amountCents, intent: 'partial' as const });

function row78(key: string, ...payments: HostOccurrence['payments'][number][]): HostOccurrence {
  const [billId, dueDate] = key.split('@');
  const remaining = Math.max(0, 10000 - payments.reduce((total, p) => total + p.amountCents, 0));
  return {
    ...openOcc(billId!, dueDate!, 10000), fingerprint: 'fp-' + key, payments,
    remainingCents: remaining, userPaymentCeilingCents: remaining
  };
}

function transfer78(id = 'a1', date = oct(20), number = 'C1', amountCents = 10000): PaymentAttempt {
  return attempt({
    id, effectiveDate: date, confirmationNumber: number, amountCents,
    source: 'recorded', lifecycle: 'accepted', evidenceIds: ['obs-old']
  });
}

function correction78(kind: 'failed' | 'returned', date: string, number?: string, amount = 10000): ClaimView {
  return claim(kind, [loc(amount, 'paid', 'failure-label')], date, number === undefined ? {} : { conf: number });
}

function input78(c: ClaimView, attempts = [transfer78()], allocations = [
  alloc('al-01', 'a1', O78, 6000), alloc('al-02', 'a1', N78, 4000),
], rows = [row78(O78), row78(N78)]): DecideInput {
  const base = groupInput(74, c);
  const ids = [...new Set(rows.map((o) => o.key.split('@')[0]!))];
  const host = ids.map((billId) => bill({ billId, occurrences: rows.filter((o) => o.key.startsWith(billId + '@')) }));
  const keys = new Set([...rows.map((o) => o.key), ...allocations.map((a) => a.occurrence)]);
  return {
    ...base, attempts, allocations, host, cycles: [...keys].map((key) => cycle(key)),
    bindings: base.bindings.map((b) => ({ ...b, amountLocator: c.amounts[0]!.locatorId! }))
  };
}

function unsigned78(i: DecideInput): DecideInput {
  return {
    ...i, observation: {
      ...i.observation, verdict: {
        ...i.observation.verdict,
        class: 'unsigned', reasonCodes: ['unsigned'], verifiedSigners: []
      }
    }
  };
}

// Check the complete reconstructed proposal separately from the public rule/outcome/facts triple.
function decide78(i: DecideInput): DecisionProposal[] {
  const ps = decideVariants(i);
  for (const p of ps) {
    expect(JSON.parse(JSON.stringify(p.cards))).toEqual(p.cards);
    expect(p.inputs.version).toBe(2);
    expect(p.inputs.context).not.toHaveProperty('unitOwner');
    const stored = decodeStored('Decision', encode('Decision', recordFor(p))).inputs;
    for (const wire of [JSON.parse(JSON.stringify(p.inputs)), stored]) {
      expect(replayProposal(i.observation.verdict, decodeDecisionInputs(wire)!)).toEqual(p);
    }
  }
  return ps;
}

function review78(i: DecideInput, anchor: string, keys: string[], id = 'a1'): DecisionProposal {
  const p = only(decide78(unsigned78(i)));
  expect(p).toMatchObject({
    owner: namedOwner(id), occurrence: anchor, billId: 'bill-A', candidates: [],
    outcome: 'review', result: 'reviewed', ruleId: 'R5.review', changes: []
  });
  groupCard(p, 'failure_unverified', [id], keys);
  const card = only(p.cards);
  expect(card).toMatchObject({
    billIds: ['bill-A'], amountCents: 10000, verified: false, priority: 'medium',
    actions: ['didnt_go_through', 'did_pay']
  });
  expect(card.options).toBeUndefined();
  expect(p.effects).toEqual([{ kind: 'monitoring_event', event: 'payment_needs_review', priority: 'medium', billId: 'bill-A', occurrence: anchor }]);
  return p;
}

function refund78(p: DecisionProposal, keys: string[], id = 'a1', number = 'C1'): void {
  expect(p).toMatchObject({
    owner: namedOwner(id), occurrence: O78, billId: 'bill-A', candidates: [],
    outcome: 'ask', result: 'asked', ruleId: 'R4.credit.ask', changes: [creditNote(O78, oct(27), 10000, number)], effects: []
  });
  groupCard(p, 'refund_matches', [id], keys);
  const card = only(p.cards);
  expect(card).toMatchObject({ billIds: ['bill-A'], amountCents: 10000, actions: ['still_paid', 'not_paid'], priority: 'medium', verified: true });
  expect(card.options).toBeUndefined();
}

describe('[logic] synthetic S-78 split and allocation histories (C18-7g/h)', () => {
  it.each([O78, N78])('G-U / G-A: independent C2 holder %s and complete split coverage', (anchor) => {
    const allocations = [alloc(anchor === O78 ? 'al-01' : 'al-02', 'a1', O78, 6000),
    alloc(anchor === N78 ? 'al-01' : 'al-02', 'a1', N78, 4000)];
    const i = input78(correction78('failed', oct(27), 'C1'), [transfer78()], allocations);
    review78(i, anchor, [O78, N78]);
    expect([money4(i, O78), money4(i, N78)]).toEqual([[4000, 6000], [6000, 4000]]);

    const rivals = input78(correction78('failed', oct(27)), [...i.attempts, transfer78('a2', oct(22), 'C2')],
      [...allocations, alloc('al-03', 'a2', O78, 10000)]);
    const p = only(decide78(rivals));
    const placements = anchor === O78 ? [O78] : [N78, O78];
    const options = placements.map((occurrence) => ({ binding: { bindingId: 'bnd-A', revision: 1 }, occurrence }));
    expect(p).toMatchObject({ ruleId: 'R6.several', outcome: 'reconcile', result: 'asked', occurrence: anchor, changes: [] });
    expect(p.owner).toEqual({ kind: 'candidates', options });
    expect(p.candidates).toEqual(options);
    groupCard(p, 'which_payment_failed', ['a1', 'a2'], [O78, N78]);
    expect(only(p.cards)).toMatchObject({
      amountCents: 10000, billIds: ['bill-A'], actions: ['didnt_go_through', 'reject'],
      verified: true, priority: 'medium', options: placements.map((occurrence) => ({ billId: 'bill-A', occurrence }))
    });
    expect(p.effects).toEqual([{ kind: 'monitoring_event', event: 'payment_needs_review', priority: 'medium', billId: 'bill-A', occurrence: anchor }]);
    expect([money4(rivals, O78), money4(rivals, N78)]).toEqual([[0, 16000], [6000, 4000]]);
  });

  const o = alloc('al-01', 'a1', O78, 6000), n = alloc('al-02', 'a1', N78, 4000);
  const suspended = { ...n, suspendedAt: marked78 }, merged = { ...n, mergedAt: marked78 };
  const reversed = { ...n, reversedAt: marked78 }, both = { ...merged, suspendedAt: marked78 };
  const late = at(oct(26), '12:00:00.000');
  const hostPayment = row78(N78, paid78('pN', oct(20)));
  const cases: [string, Allocation[], HostOccurrence | null, string, string[], number, number | null][] = [
    ['H-repeat', [o, { ...n, amountCents: 2000 }, { ...n, id: 'al-03', amountCents: 2000 }], row78(N78), O78, [O78, N78], 6000, 4000],
    ['H-absent', [o, n], null, O78, [O78, N78], 6000, null],
    ['H-suspended', [o, suspended], row78(N78), O78, [O78, N78], 6000, 0],
    ['H-merged', [o, merged], hostPayment, O78, [O78, N78], 6000, 4000],
    ['H-mixed', [o, both], hostPayment, O78, [O78, N78], 6000, 4000],
    ['H-reversed', [o, reversed], row78(N78), O78, [O78], 6000, 0],
    ['H-reversed-mixed', [o, { ...both, reversedAt: marked78 }], hostPayment, O78, [O78], 6000, 4000],
    ['H-only-reversed-O', [{ ...o, reversedAt: late }, reversed], row78(N78), O78, [O78], 0, 0],
    ['H-only-reversed-N', [{ ...o, reversedAt: marked78 }, { ...n, reversedAt: late }], row78(N78), N78, [N78], 0, 0],
    ['H-no-live', [{ ...o, suspendedAt: marked78 }, merged], hostPayment, O78, [O78, N78], 0, 4000],
  ];
  it.each(cases)('%s: coverage and counted amounts are independent', (label, allocations, secondary, anchor, keys, oSpend, nSpend) => {
    const i = input78(correction78('failed', oct(27), 'C1'), [transfer78()], allocations, secondary ? [row78(O78), secondary] : [row78(O78)]);
    review78(i, anchor, keys);
    expect(money4(i, O78)).toEqual([10000 - oSpend, oSpend]);
    if (nSpend === null) expect(findOccurrence(i, N78)).toBeUndefined();
    else expect(money4(i, N78)).toEqual([10000 - nSpend, nSpend]);
    if (label === 'H-suspended') expect(cycleFacts(O78, i).needsPlacing).toEqual([
      { ref: 'a1', amountCents: 4000, paidOn: oct(20), source: 'recorded' },
    ]);
  });
});

describe('[logic] synthetic S-78 question paths, prefixes and exclusions (C18-7i/j)', () => {
  it('I-receipt and I-refund: transfer membership, choices and money survive secondary coverage', () => {
    const i = input78(credit74('C1'));
    refund78(only(decide78(i)), [O78, N78]);
    const receipt = input78(paidReceipt(oct(23)), [...i.attempts, transfer78('a2', oct(22), 'C2')],
      [...i.allocations, alloc('al-03', 'a2', O78, 10000)]);
    const p = only(decide78(receipt));
    expect(p).toMatchObject({ outcome: 'ask', ruleId: 'R9.ask', owner: bindingOwner(O78), occurrence: O78, candidates: [], changes: [], effects: [] });
    groupCard(p, 'another_payment_email', ['a1', 'a2'], [O78, N78]);
    expect(only(p.cards)).toMatchObject({ amountCents: 10000, actions: ['same_payment', 'separate_payment'], priority: 'medium', billIds: ['bill-A'] });
    expect(only(p.cards).options).toBeUndefined();
    expect([money4(receipt, O78), money4(receipt, N78)]).toEqual([[0, 16000], [6000, 4000]]);
    expect([money4(i, O78), money4(i, N78)]).toEqual([[4000, 6000], [6000, 4000]]);
  });

  it('I-secondary, J-codec and J-secondary-guard: move, reverse or re-version only the secondary', () => {
    const rows = [row78(O78), row78(N78), row78(X78)];
    const i = input78(credit74('C1'), undefined, undefined, rows);
    const [o, n] = i.allocations as [Allocation, Allocation];
    refund78(only(decide78(i)), [O78, N78]);
    const moved = { ...i, allocations: [o, { ...n, occurrence: X78 }] };
    refund78(only(decide78(moved)), [O78, X78]);
    expect([money4(moved, O78), money4(moved, N78), money4(moved, X78)]).toEqual([[4000, 6000], [10000, 0], [6000, 4000]]);
    const reversed = { ...i, allocations: [o, { ...n, reversedAt: marked78 }] };
    refund78(only(decide78(reversed)), [O78]);
    const notice = input78(correction78('failed', oct(27), 'C1'), undefined, undefined, rows);
    const unchanged = review78(notice, O78, [O78, N78]);
    const revised = { ...notice, cycles: notice.cycles.map((cs) => cs.occurrence === N78 ? { ...cs, cycleRevision: 2 } : cs) };
    const second = review78(revised, O78, [O78, N78]);
    expect(second.cards).toEqual(unchanged.cards);
    expect(second.inputs.context.state.cycles.find((cs) => cs.occurrence === N78)?.cycleRevision).toBe(2);
    expect(unchanged.inputs.context.state.cycles.find((cs) => cs.occurrence === N78)?.cycleRevision).toBe(1);
    review78({ ...notice, allocations: reversed.allocations }, O78, [O78]);
    expect([money4(reversed, O78), money4(reversed, N78)]).toEqual([[4000, 6000], [10000, 0]]);
    const unrelated = {
      ...notice, attempts: [...notice.attempts, transfer78('unrelated', oct(23), 'C-other', 3000)],
      allocations: [...notice.allocations, alloc('al-other', 'unrelated', X78, 3000)]
    };
    review78(unrelated, O78, [O78, N78]);
    expect([money4(unrelated, O78), money4(unrelated, N78), money4(unrelated, X78)]).toEqual([[4000, 6000], [6000, 4000], [7000, 3000]]);
  });

  it('I-local: the payment-row and later credit keep their own references through reconstruction', () => {
    const receipt = paidReceipt(oct(23), 'C-NEW'), credit = credit74('C-NEW');
    const base = input78(receipt, [], [], [{ ...row78(O78), state: 'settled', remainingCents: 0, userPaymentCeilingCents: 0 }, row78(N78)]);
    const i = {
      ...clock73(base, oct(28)), cycles: [cycle(O78, { closedBy: 'skipped' }), cycle(N78)],
      events: [ev(0, interp('bnd-A', [receipt])), ev(1, interp('bnd-A', [credit]))]
    };
    const ps = decide78(i);
    expect(ps).toHaveLength(2);
    const [first, second] = ps as [DecisionProposal, DecisionProposal];
    expect(first).toMatchObject({ outcome: 'auto', occurrence: N78 });
    expect(first.changes).toEqual([
      {
        kind: 'create_attempt', local: 0, billId: 'bill-A', bindingRevision: 1, amountCents: 10000, effectiveDate: oct(23),
        source: 'reported', lifecycle: 'accepted', evidenceIds: ['obs-current'], confirmationNumber: 'C-NEW'
      },
      { kind: 'allocate', local: 1, billId: 'bill-A', attempt: { local: 0 }, occurrence: N78, amountCents: 10000 },
    ]);
    expect(only(first.cards)).toMatchObject({
      kind: 'payment_row', occurrences: [N78], attempts: [{ local: 0 }],
      amountCents: 10000, actions: ['undo', 'remove']
    });
    expect(first.effects).toEqual([{ kind: 'monitoring_event', event: 'payment_confirmed', priority: 'silent', billId: 'bill-A', occurrence: N78 }]);
    expect(second).toMatchObject({ outcome: 'ask', ruleId: 'R4.credit.ask', owner: namedOwner('@0:0'), occurrence: N78, candidates: [], changes: [creditNote(N78, oct(27), 10000, 'C-NEW')], effects: [] });
    expect(only(second.cards)).toMatchObject({
      kind: 'refund_matches', occurrences: [N78], attempts: [{ proposal: 0, local: 0 }],
      actions: ['still_paid', 'not_paid'], amountCents: 10000, billIds: ['bill-A']
    });
    const state = finalState(i, ps);
    expect([money4(state, O78), money4(state, N78)]).toEqual([[0, 0], [0, 10000]]);
    // Distinct observations use successive public calls. Apply the receipt under its own synthetic record name.
    const single = { ...i, observation: { ...i.observation, id: 'obs-unit-1' }, events: [i.events[0]!] };
    const paid = only(decide78(single));
    const posted = after(stateOf(single), [paid]);
    const nextCredit = {
      ...clock73(base, oct(28)), ...posted, observation: { ...i.observation, id: 'obs-unit-2', sentAt: at(oct(27), '13:00:00.000') },
      events: [ev(0, interp('bnd-A', [credit]))]
    };
    const later = only(decide78(nextCredit));
    expect(later.owner).toEqual(namedOwner(only(posted.attempts).id));
    expect(only(later.cards)).toMatchObject({ occurrences: [N78], attempts: [{ id: only(posted.attempts).id }], kind: 'refund_matches' });
    expect([later.changes, later.effects]).toEqual([[creditNote(N78, oct(27), 10000, 'C-NEW')], []]);
  });

  it('J-row and J-no-attempt: independent history rows and a failure question naming no payment', () => {
    const split = input78(credit74('C1'));
    for (const [key, amountCents] of [[O78, 6000], [N78, 4000]] as const) {
      expect(cycleFacts(key, split).emailPayments).toEqual([expect.objectContaining({ ref: 'a1', amountCents, status: 'accepted' })]);
      expect(money4(split, key)).toEqual([10000 - amountCents, amountCents]);
    }
    const i = unsigned78(input78(correction78('failed', oct(27)), [], []));
    const p = only(decide78(i));
    expect(p).toMatchObject({ ruleId: 'R5.review', owner: bindingOwner(N78), occurrence: N78, candidates: [], changes: [] });
    groupCard(p, 'failure_unverified', [], [N78]);
    expect(p.effects).toEqual([{ kind: 'monitoring_event', event: 'payment_needs_review', priority: 'medium', billId: 'bill-A', occurrence: N78 }]);
    expect(only(p.cards)).toMatchObject({ actions: ['didnt_go_through', 'did_pay'], amountCents: 10000 });
    expect([money4(i, O78), money4(i, N78)]).toEqual([[10000, 0], [10000, 0]]);
  });

  it.each(['cycles', 'bills'])('J-picker-%s: only the offered choices', (mode) => {
    const c = paidReceipt(oct(23));
    const second = mode === 'bills' ? Y78 : N78;
    const base = input78(c, [], [], [row78(O78), row78(second)]);
    const i = mode === 'bills' ? {
      ...base, bindings: [...base.bindings, { ...base.bindings[0]!, billId: 'bill-B', bindingId: 'bnd-B' }],
      events: [ev(0, interp('bnd-A', [c]), interp('bnd-B', [c]))]
    } : base;
    const p = only(decide78(i));
    groupCard(p, mode === 'bills' ? 'two_bills' : 'two_cycles', [], [O78, second]);
    expect(only(p.cards)).toMatchObject({
      actions: ['pick', 'reject'], amountCents: 10000,
      options: [{ billId: 'bill-A', occurrence: O78 }, { billId: mode === 'bills' ? 'bill-B' : 'bill-A', occurrence: second }]
    });
    expect(p.changes).toEqual([]);
    expect([money4(i, O78), money4(i, second)]).toEqual([[10000, 0], [10000, 0]]);
  });
});

const KO78 = 'bill-A@2026-10-15', KN78 = 'bill-A@2026-11-15';
function linked78(mode: string): DecideInput {
  const a = transfer78('aK', oct(30), 'K1');
  const linked = mode === 'no-link' ? a : { ...a, linkedPaymentId: mode === 'missing' ? 'p-missing' : 'p-old' };
  const older = row78(KO78, paid78('p-old', oct(15), 10000));
  const newer = mode === 'link' ? row78(KN78) : row78(KN78, paid78('p-near', oct(30), 10000));
  return input78(correction78('returned', nov(3), 'K1'), [linked], [alloc('al-K', 'aK', KN78, 10000)], [older, newer]);
}
describe('[logic] synthetic S-78 cross-occurrence stored links (C18-7k)', () => {
  it.each(['link', 'missing', 'competitor', 'no-link'])('K-%s unsigned: keep partner coverage and the original transfer identity', (mode) => {
    const i = linked78(mode);
    review78(i, KN78, mode === 'link' || mode === 'competitor' ? [KO78, KN78] : [KN78], 'aK');
    expect([money4(i, KO78), money4(i, KN78)]).toEqual([[0, 10000], mode === 'link' ? [10000, 0] : [0, 10000]]);
  });
});

// Each table row in the reviewed L controls supplies the partner and amounts independently.
// The N allocation is 4000 of a 10000 transfer. Neither the C1 credit nor a named a1 selects the other 4000 transfer.
const partial78 = paid78('p-first', oct(19)), later78 = paid78('p-later', oct(20));
function pairInput78(mode: string): DecideInput {
  const id = mode === 'spelling' ? 'p-first' : 'a1';
  const rival = ['competition', 'earlier-competition', 'existing-link'].includes(mode);
  const two = rival || ['entries', 'overlay-amount', 'overlay-failed', 'manual-exclusion'].includes(mode);
  const a = transfer78(id);
  const a2 = transfer78('a2', oct(mode === 'earlier-competition' ? 19 : 21), 'C2', 4000);
  const attempts = [
    mode === 'manual-email' ? { ...a, source: 'manual' as const } : a,
    ...(rival ? [mode === 'existing-link' ? { ...a2, linkedPaymentId: 'p-first' } : a2] : []),
  ];
  const secondary = alloc('al-02', id, N78, 4000);
  const allocations = [alloc('al-01', id, O78, 6000), mode === 'ended-key' ? { ...secondary, reversedAt: marked78 } : secondary,
  ...(rival ? [alloc('al-a2', 'a2', N78, 4000)] : [])];
  const rows = [row78(O78)];
  if (mode !== 'missing-key') {
    const entries = mode === 'spelling' ? [] : two ? [partial78, later78] : [partial78];
    rows.push(row78(N78, ...entries));
  }
  rows.push(mode === 'repeat-one-key' ? row78(X78, partial78, partial78) : row78(X78, partial78));
  if (two || mode === 'repeat-many-keys') rows.push(row78(Y78, two ? later78 : partial78));
  const i = input78(credit74('C1'), attempts, allocations, rows);
  if (mode === 'manual-exclusion') {
    return {
      ...i, pending: [{
        ...pending('manual-78', 'bill-A', N78, ['a1']), amountCents: 4000,
        settlementIntent: 'partial', paidAt: at(oct(19)), paidOn: oct(19), state: 'recorded', result: { paymentId: 'p-first' }
      }]
    };
  }
  if (mode === 'overlay-amount' || mode === 'overlay-failed') {
    const o = { id: 'ov-78', billId: 'bill-A', paymentId: 'p-first', evidenceIds: ['obs-prev'], decisionId: null };
    return {
      ...i, overlays: [mode === 'overlay-failed' ? { ...o, status: 'failed', failedOn: oct(25) }
        : { ...o, status: 'confirmed', amountCents: 5000, effectiveDate: oct(19) }]
    };
  }
  return i;
}
describe('[logic] synthetic S-78 complete implicit pair maps and host ID expansion (C18-7l)', () => {
  const rows: [string, string[], number | null, number, number | null][] = [
    ['secondary', [O78, N78, X78], 4000, 4000, null],
    ['entries', [O78, N78, X78], 8000, 4000, 4000],
    ['competition', [O78, N78, X78], 8000, 4000, 4000],
    ['earlier-competition', [O78, N78, Y78], 8000, 4000, 4000],
    ['existing-link', [O78, N78, Y78], 8000, 4000, 4000],
    ['overlay-amount', [O78, N78, Y78], 9000, 5000, 4000],
    ['overlay-failed', [O78, N78, Y78], 4000, 0, 4000],
    ['manual-exclusion', [O78, N78, Y78], 8000, 4000, 4000],
    ['manual-email', [O78, N78], 8000, 4000, null],
    ['repeat-one-key', [O78, N78, X78], 4000, 8000, null],
    ['repeat-many-keys', [O78, N78, X78, Y78], 4000, 4000, 4000],
    ['missing-key', [O78, N78], null, 4000, null],
    ['ended-key', [O78], 4000, 4000, null],
    ['spelling', [O78, N78], 4000, 4000, null],
  ];
  it.each(rows)('L-%s: only selected payment identities expand the question', (mode, keys, n, x, y) => {
    const i = pairInput78(mode);
    refund78(only(decide78(i)), keys, mode === 'spelling' ? 'p-first' : 'a1');
    for (const [key, spend] of [[O78, 6000], [N78, n], [X78, x], [Y78, y]] as const) {
      if (spend === null) expect(findOccurrence(i, key)).toBeUndefined();
      else expect(money4(i, key)).toEqual([10000 - spend, spend]);
    }
  });

  it('L-direct-user: one named host identity across two supplied keys', () => {
    const c = claim('credit', [loc(4000, 'credit', 'credit-label')], oct(27));
    const i = input78(c, [], [], [row78(O78), row78(N78, partial78), row78(X78, partial78)]);
    const p = only(decide78(i));
    expect(p).toMatchObject({ outcome: 'ask', ruleId: 'R4.credit.ask', owner: bindingOwner(N78), occurrence: N78, candidates: [], changes: [creditNote(N78, oct(27), 4000)], effects: [] });
    groupCard(p, 'refund_matches', [], [N78, X78], ['p-first']);
    expect(only(p.cards)).toMatchObject({ amountCents: 4000, billIds: ['bill-A'], actions: ['still_paid', 'not_paid'] });
    expect([money4(i, O78), money4(i, N78), money4(i, X78)]).toEqual([[10000, 0], [6000, 4000], [6000, 4000]]);
  });
});

describe('[logic] synthetic S-78 displacement and reversed-only picker exclusions (C18-7j)', () => {
  it('J-picker-displacement: a previously displaced January key cannot issue a second picker', () => {
    const z = 'bill-A@2027-01-07';
    const a = attempt({ id: 'a-d', effectiveDate: oct(20), source: 'recorded', lifecycle: 'accepted', amountCents: 10000, evidenceIds: ['obs-old'] });
    const i = input78(credit74(), [{ ...a, revision: 4 }], [
      { ...alloc('al-d', 'a-d', z, 10000), suspendedAt: marked78 },
    ]);
    const d: DisplaceInput = {
      cycles: [cycle(z, { displacedAt: marked78, cycleRevision: 9 }), cycle(O78), cycle(N78)],
      attempts: i.attempts, allocations: i.allocations, watchRead: i.host,
      window: { from: '2026-09-01', through: '2027-01-31' }, today: oct(28), now: at(oct(28)),
    };
    expect(displace(d)).toEqual({ proposals: [], moves: [] });
    expect([money4(i, O78), money4(i, N78)]).toEqual([[10000, 0], [10000, 0]]);
    // The fresh in-window P8 positive checks the emitted card and offered host fingerprints.
  });
});

describe('[logic] synthetic S-78-T preserved trusted correction rules (C18-7g/k)', () => {
  it.each([O78, N78])('G-T: an already open %s remains open after both allocations reverse', (anchor) => {
    const secondary = anchor === O78 ? N78 : O78;
    const i = input78(correction78('failed', oct(27), 'C1'), [transfer78()], [
      alloc('al-01', 'a1', anchor, anchor === O78 ? 6000 : 4000),
      alloc('al-02', 'a1', secondary, secondary === O78 ? 6000 : 4000),
    ]);
    const p = only(decide78(i));
    expect(p).toMatchObject({
      ruleId: 'R6.open.alert', outcome: 'alert', result: 'applied', owner: namedOwner('a1'),
      occurrence: anchor, cards: [], candidates: []
    });
    expect(p.changes).toEqual([
      { kind: 'set_attempt_status', attempt: { id: 'a1' }, lifecycle: 'failed', endedOn: oct(27), observationId: 'obs-current' },
      { kind: 'reverse_allocation', allocationId: 'al-01', at: at(oct(28)) },
      { kind: 'reverse_allocation', allocationId: 'al-02', at: at(oct(28)) },
    ]);
    expect(p.effects).toEqual([{ kind: 'monitoring_event', event: 'payment_failed', priority: 'high', billId: 'bill-A', occurrence: anchor }]);
    const end = finalState(i, [p]);
    expect(only(end.attempts)).toEqual({ ...i.attempts[0], lifecycle: 'failed', endedOn: oct(27), evidenceIds: ['obs-old', 'obs-current'] });
    expect(end.allocations).toEqual(i.allocations.map((a) => ({ ...a, reversedAt: at(oct(28)) })));
    expect(end.overlays).toEqual([]);
    expect(cycleFacts(secondary, end).emailPayments).toEqual([expect.objectContaining({ ref: 'a1', status: 'failed' })]);
    expect(cycleFacts(anchor, end).emailPayments).toEqual([]);
    expect([money4(i, O78), money4(i, N78), money4(end, O78), money4(end, N78)]).toEqual([[4000, 6000], [6000, 4000], [10000, 0], [10000, 0]]);
  });

  const KX = 'bill-A@2026-12-15';
  const cases = [
    ['link', false, 'p-old', 'alert', 'R6.open.alert', 'payment_failed', 0, 0],
    ['missing', false, 'p-missing', 'reopen', 'R6.failed.reopen', 'payment_failed', 10000, 10000],
    ['competitor', false, 'p-old', 'correct', 'R6.failed.correct', 'payment_corrected', 0, 10000],
    ['no-link', false, 'p-near', 'reopen', 'R6.failed.reopen', 'payment_reopened', 10000, 0],
    ['missing', true, 'p-missing', 'reopen', 'R6.failed.reopen', 'payment_failed', 10000, 10000],
    ['competitor', true, 'p-old', 'correct', 'R6.failed.correct', 'payment_corrected', 0, 10000],
  ] as const;
  it.each(cases)('K-%s, extra competing host key %s: correction affects exactly its selected partner', (mode, extra, partner, outcome, ruleId, event, ko, kn) => {
    const base = linked78(mode);
    const i = extra ? {
      ...base, host: [{ ...base.host[0]!, occurrences: [...base.host[0]!.occurrences, row78(KX, paid78('p-near', oct(30), 10000))] }],
      cycles: [...base.cycles, cycle(KX)]
    } : base;
    if (extra) {
      review78(i, KN78, mode === 'competitor' ? [KO78, KN78] : [KN78], 'aK');
      expect([money4(i, KO78), money4(i, KN78), money4(i, KX)]).toEqual([[0, 10000], [0, 10000], [0, 10000]]);
    }
    const p = only(decide78(i));
    expect(p).toMatchObject({ ruleId, outcome, result: 'applied', owner: namedOwner('aK'), occurrence: KN78, billId: 'bill-A', candidates: [] });
    if (mode === 'missing') expect(expectBalanceCheck(p, KN78, 0, 10000).attempts).toEqual([{ id: 'aK' }]);
    expect(p.cards).toHaveLength(mode === 'missing' ? 1 : 0);
    expect(p.changes).toEqual([
      { kind: 'set_attempt_status', attempt: { id: 'aK' }, lifecycle: 'failed', endedOn: nov(3), observationId: 'obs-current', linkedPaymentId: partner },
      { kind: 'reverse_allocation', allocationId: 'al-K', at: at(nov(4)) },
      { kind: 'put_overlay', local: 0, billId: 'bill-A', paymentId: partner, status: 'failed', failedOn: nov(3), evidenceIds: ['obs-current'] },
    ]);
    expect(p.effects).toEqual([{ kind: 'monitoring_event', event, priority: outcome === 'correct' ? 'medium' : 'high', billId: 'bill-A', occurrence: KN78 }]);
    const end = finalState(i, [p]);
    expect(only(end.attempts)).toEqual({ ...i.attempts[0], lifecycle: 'failed', endedOn: nov(3), linkedPaymentId: partner, evidenceIds: ['obs-old', 'obs-current'] });
    expect(only(end.allocations)).toEqual({ ...i.allocations[0], reversedAt: at(nov(4)) });
    expect(only(end.overlays)).toMatchObject({ billId: 'bill-A', paymentId: partner, status: 'failed', failedOn: nov(3), evidenceIds: ['obs-current'] });
    expect(money4(end, KO78)).toEqual([10000 - ko, ko]);
    // `missing`: the user's own 10000 of Oct 30 may be the returned payment entered again, so November owes 0 or 10000.
    expect([money4(end, KN78), range4(end, KN78)[0]]).toEqual(mode === 'missing' ? [[10000, 10000], 0] : [[10000 - kn, kn], 10000 - kn]);
    if (extra) expect(money4(end, KX)).toEqual([0, 10000]);
  });
});

describe('[logic] synthetic S-78-T L and P correction prefixes (C18-7i/l)', () => {
  const credit = credit74('C1');
  function prefix(positive: boolean) {
    const ret = correction78('returned', oct(12), positive ? 'B1' : undefined, 4000);
    const first = paid78('p-first', oct(10)), later = paid78('p-later', oct(20));
    const a = transfer78('a1', oct(15), 'C1');
    const b = { ...transfer78('aB', oct(10), 'B1', 4000), billId: 'bill-B', linkedPaymentId: 'p-first', evidenceIds: ['obs-old-B'] };
    const i = input78(credit, positive ? [a, b] : [a], [alloc('al-01', 'a1', O78, 6000), alloc('al-02', 'a1', N78, 4000),
    ...(positive ? [alloc('al-B', 'aB', Y78, 4000)] : [])],
      [row78(O78), row78(N78, first, later), row78(X78, first), positive ? row78(Y78, first, later) : row78(Y78, later)]);
    const bindingId = positive ? 'bnd-B' : 'bnd-A';
    const bindings = positive ? [...i.bindings, { ...i.bindings[0]!, billId: 'bill-B', bindingId, amountLocator: 'failure-label' }] : i.bindings;
    const initial: DecideInput = {
      ...i, bindings, observation: { ...i.observation, id: positive ? 'obs-P' : 'obs-L-one' },
      events: [ev(0, interp(bindingId, [ret])), ev(1, interp('bnd-A', [credit]))]
    };
    return { initial, ret };
  }
  function observeMoney(s: EngineState) {
    return [O78, N78, X78, Y78].map((key) => money4(s, key));
  }
  function returnResult(p: DecisionProposal, positive: boolean, id: string) {
    const billId = positive ? 'bill-B' : 'bill-A', key = positive ? Y78 : O78;
    expect(p).toMatchObject({
      outcome: 'alert', result: 'applied', ruleId: 'R6.open.alert', billId, occurrence: key,
      owner: positive ? namedOwner('aB') : bindingOwner(O78), candidates: [], cards: []
    });
    expect(p.inputs.facts).toMatchObject({ link: positive ? 'one' : 'none', cycle: 'open' });
    expect(p.effects).toEqual([{ kind: 'monitoring_event', event: 'payment_failed', priority: 'high', billId, occurrence: key }]);
    expect(p.changes).toEqual(positive ? [
      { kind: 'set_attempt_status', attempt: { id: 'aB' }, lifecycle: 'failed', linkedPaymentId: 'p-first', endedOn: oct(12), observationId: id },
      { kind: 'reverse_allocation', allocationId: 'al-B', at: at(oct(28)) },
      { kind: 'put_overlay', local: 0, billId: 'bill-B', paymentId: 'p-first', status: 'failed', failedOn: oct(12), evidenceIds: [id] },
    ] : []);
  }
  it.each([false, true])('L negative / P positive, second binding transfer present %s', (positive) => {
    const { initial, ret } = prefix(positive);
    const startingMoney = [[4000, 6000], [2000, 8000], [6000, 4000], positive ? [2000, 8000] : [6000, 4000]];
    const finalMoney = positive ? [[4000, 6000], [6000, 4000], [10000, 0], [6000, 4000]] : startingMoney;
    const startKeys = positive ? [O78, N78, X78, Y78] : [O78, N78, X78], endKeys = positive ? [O78, N78, Y78] : startKeys;
    const control = only(decide78({ ...initial, events: [initial.events[1]!] }));
    refund78(control, startKeys);
    expect(observeMoney(initial)).toEqual(startingMoney);
    expect(control.inputs.context.state.overlays).toEqual([]);
    const ps = decide78(initial);
    expect(ps).toHaveLength(2);
    const [first, second] = ps as [DecisionProposal, DecisionProposal];
    returnResult(first, positive, initial.observation.id);
    refund78(second, endKeys);
    expect(second.subject).toEqual({ kind: 'claim', eventKey: '1:credit', observationId: initial.observation.id });
    expect(second.inputs.context).toMatchObject({
      eventIndex: 1, eventKey: '1:credit', claimKind: 'credit', selectionState: null,
      otherEvents: positive ? [] : [initial.events[0]]
    });
    expect(second.inputs.context.state).toEqual(canonicalState(stateOf(finalState(initial, [first]))));
    expect(observeMoney(finalState(initial, ps))).toEqual(finalMoney);
    expect(observeMoney(second.inputs.context.state)).toEqual(finalMoney);
    expect(second.inputs.context.state.reportedFailures).toEqual([]);
    expect(second.inputs.context.state.attempts.find((a) => a.id === 'a1')).toEqual(initial.attempts[0]);
    if (positive) {
      expect(second.inputs.context.state.attempts.find((a) => a.id === 'aB')).toMatchObject({
        lifecycle: 'failed', endedOn: oct(12), evidenceIds: ['obs-old-B', 'obs-P'], linkedPaymentId: 'p-first',
      });
      expect(only(second.inputs.context.state.overlays)).toMatchObject({ paymentId: 'p-first', failedOn: oct(12), evidenceIds: ['obs-P'] });
    }
    const separate = { ...initial, observation: { ...initial.observation, id: 'obs-unit-1', sentAt: at(oct(12), '13:00:00.000') }, events: [initial.events[0]!] };
    const earlier = only(decide78(separate));
    returnResult(earlier, positive, 'obs-unit-1');
    const earlierState = after(stateOf(separate), [earlier]);
    const reportedFailures = positive ? [] : [{ billId: 'bill-A', observationId: 'obs-unit-1', claim: ret }];
    const later: DecideInput = {
      ...initial, ...earlierState, reportedFailures, observation: { ...initial.observation, id: 'obs-unit-2' },
      events: [ev(0, interp('bnd-A', [credit]))]
    };
    const question = only(decide78(later));
    refund78(question, endKeys);
    expect(question.subject).toEqual({ kind: 'claim', eventKey: '0:credit', observationId: 'obs-unit-2' });
    expect(question.inputs.context.otherEvents).toEqual([]);
    expect(question.inputs.context.state.reportedFailures).toEqual(reportedFailures);
    expect(observeMoney(finalState(later, [question]))).toEqual(finalMoney);
  });
});

// C18 repair 3 review 2: the financial rows are allocation parts, while the card names transfers.
describe('[logic] C7 email payment identities after many-to-one lineage', () => {
  const successor = 'bill-A@2026-10-20';
  const transfer = transfer78('a1', oct(16), 'C1');
  const failure = correction78('failed', oct(20), undefined, 5000);
  const receipt = claim('received', [loc(5000, 'paid', 'paid-label')], oct(20));
  const parts = [alloc('part-1', 'a1', successor, 6000), alloc('part-2', 'a1', successor, 4000)];
  const needsReview = [{ kind: 'monitoring_event', event: 'payment_needs_review', priority: 'medium', billId: 'bill-A', occurrence: successor }];

  it.each([['failure', failure], ['receipt', receipt]] as const)('%s keeps both moved parts and names the transfer once', (_label, c) => {
    const first = 'bill-A@2026-10-18', second = 'bill-A@2026-10-21';
    const originals = [alloc('part-1', 'a1', first, 6000), alloc('part-2', 'a1', second, 4000)];
    const host = { ...row78(successor), replaces: [first, second] };
    const i = input78(c, [transfer], originals, [host]);
    const plan = displace({
      cycles: i.cycles, attempts: i.attempts, allocations: i.allocations, watchRead: i.host,
      window: { from: oct(16), through: oct(23) }, today: oct(17), now: at(oct(17)),
    });
    expect(plan.proposals).toEqual([]);
    expect(plan.moves.map((m) => [m.from, m.to, m.changes])).toEqual([first, second].map((from, index) => [
      from, successor, [
        { kind: 'reallocate', allocationId: originals[index]!.id, occurrence: successor },
        { kind: 'move_cycle_state', from, to: successor, at: at(oct(17)) },
      ],
    ]));
    const moved = { ...i, ...plan.moves.reduce<EngineState>((s, m) => applyChanges(s, m.changes, 0), i) };
    expect(moved.allocations).toEqual(parts);
    expect(lastHeldAllocation(moved, 'a1')?.id).toBe('part-1');
    expect(cycleFacts(successor, moved).emailPayments.map((e) => [e.ref, e.amountCents])).toEqual([['a1', 6000], ['a1', 4000]]);
    expect(money4(moved, successor)).toEqual([0, 10000]);

    const p = only(decide78(moved));
    const failed = c.kind === 'failed';
    expect(p).toMatchObject({
      owner: bindingOwner(successor), occurrence: successor, candidates: [], billId: 'bill-A', changes: [],
      ruleId: failed ? 'R6.failed.reconcile' : 'R9.ask', outcome: failed ? 'reconcile' : 'ask',
      effects: failed ? needsReview : [], inputs: { facts: failed ? { link: 'none' } : { relation: 'other_accepted' } },
    });
    expect(p.cards).toEqual([{
      kind: failed ? 'which_payment_failed' : 'another_payment_email', billIds: ['bill-A'], occurrences: [successor],
      actions: failed ? ['didnt_go_through', 'reject'] : ['same_payment', 'separate_payment'],
      amountCents: 5000, paidOn: oct(20), verified: true, priority: 'medium', attempts: [{ id: 'a1' }],
      wording: { reasonCode: failed ? 'which_payment' : 'another_payment_email', params: {} },
    }]);
    expect(money4(finalState(moved, [p]), successor)).toEqual([0, 10000]);
  });

  it('retains first encounter and all distinct email and host identities', () => {
    const earlier = transfer78('z', oct(15), 'Z1');
    const i = input78(failure, [transfer, earlier], [
      ...parts, alloc('early', 'z', successor, 10000),
    ], [occ('bill-A', oct(20), {
      owed: 21200, remaining: 20000, payments: [paid78('a1', oct(12), 1200)],
    })]);
    const p = only(decide78(i));
    expect(p.ruleId).toBe('R6.failed.reconcile');
    // z precedes a1 by effective date. The host entry called a1 belongs to the separate user-payment field.
    groupCard(p, 'which_payment_failed', ['z', 'a1'], [successor], ['a1']);
    expect(p.changes).toEqual([]);
    expect(p.effects).toEqual(needsReview);
    expect(money4(finalState(i, [p]), successor)).toEqual([0, 21200]);
  });

  it('keeps two same-date, same-amount transfers independently selectable', () => {
    const unmatched = correction78('failed', oct(20), undefined, 3000);
    const i = input78(unmatched, [transfer78('a2', oct(16), 'C2', 5000), transfer78('a1', oct(16), 'C1', 5000)],
      [alloc('part-b', 'a2', successor, 5000), alloc('part-a', 'a1', successor, 5000)], [row78(successor)]);
    const p = only(decide78(i));
    groupCard(p, 'which_payment_failed', ['a1', 'a2'], [successor]);
    expect(p.ruleId).toBe('R6.failed.reconcile');
    expect(p.changes).toEqual([]);
    expect(money4(finalState(i, [p]), successor)).toEqual([0, 10000]);
  });

  it.each([false, true])('names an attempt with one accepted row once, reversed secondary %s', (ended) => {
    const allocations = ended ? [parts[0]!, { ...parts[1]!, reversedAt: at(oct(19)) }] : [alloc('whole', 'a1', successor, 10000)];
    const counted = ended ? 6000 : 10000;
    const i = input78(failure, [transfer], allocations, [openOcc('bill-A', oct(20), counted)]);
    const p = only(decide78(i));
    groupCard(p, 'which_payment_failed', ['a1'], [successor]);
    expect(p.changes).toEqual([]);
    expect(money4(finalState(i, [p]), successor)).toEqual([0, counted]);
  });

  it('preserves empty choices, payment-row locality and both trusted reversals', () => {
    const i = input78(failure, [transfer], parts, [row78(successor)]);
    const untrusted = only(decide78(unsigned78(i)));
    expect(untrusted.ruleId).toBe('R5.review');
    expect(only(untrusted.cards).attempts).toEqual([]);
    expect(untrusted.changes).toEqual([]);
    expect(money4(finalState(i, [untrusted]), successor)).toEqual([0, 10000]);

    const fresh = input78(paidReceipt(oct(20)), [], [], [row78(successor)]);
    const auto = only(decide78(fresh));
    expect(auto.ruleId).toBe('R9.auto');
    expect(only(auto.cards)).toMatchObject({ kind: 'payment_row', occurrences: [successor], attempts: [{ local: 0 }], actions: ['undo', 'remove'] });
    expect(money4(finalState(fresh, [auto]), successor)).toEqual([0, 10000]);

    const identified = input78(correction78('failed', oct(20), 'C1'), [transfer], parts, [row78(successor)]);
    const linked = only(decide78(identified));
    expect(linked.ruleId).toBe('R6.failed.reopen');
    expect(linked.owner).toEqual(namedOwner('a1'));
    expect(linked.cards).toEqual([]);
    expect(linked.changes).toEqual([
      { kind: 'set_attempt_status', attempt: { id: 'a1' }, lifecycle: 'failed', endedOn: oct(20), observationId: 'obs-current' },
      { kind: 'reverse_allocation', allocationId: 'part-1', at: identified.now.device },
      { kind: 'reverse_allocation', allocationId: 'part-2', at: identified.now.device },
    ]);
    expect(linked.effects).toEqual([{ kind: 'monitoring_event', event: 'payment_reopened', priority: 'high', billId: 'bill-A', occurrence: successor }]);
    expect(money4(finalState(identified, [linked]), successor)).toEqual([10000, 0]);
  });
});

// ---------------------------------------------------------------------------------------------
// Slice 4, one end date for a correction (C10a, C10d). Synthetic S-79 to S-81 with the corrections and "Not asserted"
// lists of REVIEW-C18-R4-A and -B, as RULING-C18-R4-A and -B amend them. Ledgers read [remaining, counted, settled] in cents.

interface Mail79 {
  readonly id: string;
  readonly sent: string;
  readonly clock: string;
  readonly events: readonly EngineEvent[];
  readonly location?: 'inbox' | 'spam';
  readonly verdict?: DecideInput['observation']['verdict'];
}
type Told = readonly [ruleId: string, occurrence: string | null];

/** What each correction and evidence rule tells the user (S-79, header); a rule absent here is checked by its own case. */
const EFFECTS79: Readonly<Record<string, readonly (readonly [string, string])[]>> = {
  'R6.open.alert': [['payment_failed', 'high']], 'R6.failed.reopen': [['payment_reopened', 'high']],
  'R6.cancelled.accepted': [['payment_reopened', 'high']], 'R6.failed.correct': [['payment_corrected', 'medium']],
  'R6.cancelled.correct': [['payment_corrected', 'medium']], 'R6.same_email': [], 'R6.already_ended': [], 'R9.kept_as_evidence': [],
};
const orders79 = <T>(xs: readonly T[]): T[][] => xs.length < 2 ? [xs.slice()]
  : xs.flatMap((x, n) => orders79([...xs.slice(0, n), ...xs.slice(n + 1)]).map((rest) => [x, ...rest]));
const told79 = (p: DecisionProposal): Told => [p.ruleId, p.occurrence];
const minute79 = (n: number): string => `15:${String(n * 5).padStart(2, '0')}:00.000`;

/**
 * The failures one decision adds to what S6 later supplies (B3): one owner, the current sender, an accepted signature, no
 * probation, no payment it tied to, from the inbox or spam. Every read below is within 35 days of its claim's date.
 */
function reported79(p: DecisionProposal): NonNullable<EngineState['reportedFailures']>[number][] {
  const f = p.inputs.facts;
  if (!('link' in f) || p.owner.kind !== 'owner' || f.revision !== 'current' || f.trust !== 'verified_accepted' || f.probation ||
    (f.link !== 'none' && f.link !== 'same_email') || (f.mail !== 'inbox' && f.mail !== 'spam')) return [];
  const { bindingId, revision } = p.owner.binding;
  const reading = p.inputs.context.interpretations.find((r) => r.binding.bindingId === bindingId && r.binding.revision === revision);
  return [{ billId: p.billId!, observationId: p.inputs.context.observation.id, claim: reading!.claims.find((c) => c.kind === f.role)! }];
}

function decide79(w: DecideInput, m: Mail79): { q: DecideInput; ps: DecisionProposal[] } {
  const q: DecideInput = {
    ...w, events: m.events, now: { device: m.clock, anchored: { at: m.clock, source: 'google_date', skewMs: 0 } },
    observation: { id: m.id, location: m.location ?? 'inbox', sentAt: at(m.sent, '13:00:00.000'), verdict: { ...(m.verdict ?? w.observation.verdict), verifiedAt: m.clock } },
  };
  return { q, ps: decide(deepFreeze(q)) };
}

function settle79(q: DecideInput, ps: readonly DecisionProposal[]): DecideInput {
  const reported = [...(q.reportedFailures ?? []), ...ps.flatMap(reported79)];
  return { ...q, ...after(stateOf(q), ps), ...(reported.length === 0 ? {} : { reportedFailures: reported }) };
}

/** One email read against what the earlier ones left: frozen inputs, every decision stored, decoded and replayed. */
function read79(w: DecideInput, m: Mail79): { ps: DecisionProposal[]; w: DecideInput } {
  const { q, ps } = decide79(w, m);
  for (const p of ps) {
    expectTransport(q, p);
    const effects = EFFECTS79[p.ruleId];
    if (effects !== undefined) expect(p.effects.map((e) => [e.event, e.priority])).toEqual(effects);
    if (p.ruleId === 'R6.same_email' || p.ruleId === 'R9.kept_as_evidence') expect([p.outcome, p.changes, p.cards]).toEqual(['ignore', [], []]);
    const f = p.inputs.facts;
    if ('link' in f && f.link !== 'one') expect(p.changes).toEqual([]);
  }
  return { ps, w: { ...settle79(q, ps), observation: w.observation } };
}

/** Every payment marked failed or cancelled, with its date; an email payment's allocations are all reversed with it. */
function ended79(s: EngineState): string[] {
  const attempts = s.attempts.filter((a) => a.lifecycle === 'failed' || a.lifecycle === 'cancelled');
  for (const a of attempts) expect(s.allocations.filter((x) => x.attemptId === a.id && x.reversedAt === undefined)).toEqual([]);
  return [...attempts.map((a) => `${a.id} ${a.endedOn}`), ...s.overlays.filter((o) => o.status === 'failed').map((o) => `${o.paymentId} ${o.failedOn}`)].sort();
}

type Form79 = 'H' | 'E' | 'PL' | 'PI';
interface Paid79 { readonly id: string; readonly cents: number; readonly on: string; readonly form: Form79; readonly conf?: string; readonly entryOn?: string }
interface Row79 { readonly due: string; readonly paid?: readonly Paid79[]; readonly state?: Partial<CycleState> }
const K79 = 'bill79@' + oct(15), L79 = 'bill79@' + nov(15), DEC79 = '2026-12-15';
const statement79 = (cents: number, date = oct(20)): Partial<CycleState> => ({ statementDate: date, expected: expected4(cents) });
const halves79 = (p: Paid79, on: string): string[] => [...(p.form === 'H' ? [] : [`${p.id} ${on}`]), ...(p.form === 'E' ? [] : [`h-${p.id} ${on}`])];

/** S-79's base: one fixed bill, each cycle with its stored payments in the form a row names. */
function world79(cents: number, rows: readonly Row79[], recurrence: HostBill['recurrence'] = { frequency: 'monthly', cycleDays: 30 }): DecideInput {
  const domain = 'billing79.example', key = (r: Row79): string => 'bill79@' + r.due;
  const paid = rows.flatMap((r) => (r.paid ?? []).map((p) => ({ ...p, key: key(r) })));
  const host = rows.map((r) => {
    const payments = (r.paid ?? []).filter((p) => p.form !== 'E').map((p) =>
      ({ paymentId: 'h-' + p.id, amountCents: p.cents, paidOn: p.entryOn ?? p.on, intent: 'partial' as const }));
    const left = Math.max(0, cents - payments.reduce((sum, p) => sum + p.amountCents, 0));
    return occ('bill79', r.due, { owed: cents, remaining: left, state: left === 0 ? 'settled' : 'open', payments });
  });
  const emails = paid.filter((p) => p.form !== 'H');
  return input({
    bills: [{ ...bill({ billId: 'bill79', occurrences: host }), recurrence }], verdict: verified(at(OCT1), domain), now: at(OCT1), events: [],
    bindings: [binding({ bindingId: 'b79', billId: 'bill79', accountId: 'acct79', senderDomain: domain, signingDomains: [domain], amountLocator: 'loc-paid', statementSeen: true })],
    cycles: rows.map((r) => cycle(key(r), r.state)),
    attempts: emails.map((p) => ({
      ...attempt({ billId: 'bill79', id: p.id, amountCents: p.cents, effectiveDate: p.on, source: 'recorded', evidenceIds: ['seed'], ...(p.conf === undefined ? {} : { confirmationNumber: p.conf }) }),
      ...(p.form === 'PL' ? { linkedPaymentId: 'h-' + p.id } : {}),
    })),
    allocations: emails.map((p) => ({ ...alloc('al-' + p.id, p.id, p.key, p.cents), ...(p.form === 'PL' ? { mergedAt: at(p.entryOn ?? p.on) } : {}) })),
    overlays: emails.filter((p) => p.form === 'PL').map((p) =>
      ({ id: 'ov-' + p.id, billId: 'bill79', paymentId: 'h-' + p.id, status: 'confirmed' as const, evidenceIds: ['seed'], decisionId: null })),
  });
}

const back79 = (cents: number, on: string, conf?: string): ClaimView => claim('returned', [loc(cents, 'paid')], on, conf === undefined ? {} : { conf });

/** Reads one correction per email, in the order given; what each said, by payment. */
function returns79(w0: DecideInput, on: string, list: readonly { id: string; claim: ClaimView; revision?: number }[]) {
  let w = w0;
  const said: Record<string, Told> = {}, between: [number, number, boolean][] = [], key = w0.host[0]!.occurrences[0]!.key;
  list.forEach((r, n) => {
    const step = read79(w, { id: `obs-${r.id}`, sent: r.claim.effectiveDate, clock: at(on, minute79(n)), events: [ev(0, interp('b79', [r.claim], r.revision))] });
    said[r.id] = told79(only(step.ps));
    w = step.w;
    between.push(ledger4(w, key));
  });
  return { w, said, between };
}
const ALERT_K: Told = ['R6.open.alert', K79], ALERT_L: Told = ['R6.open.alert', L79];

describe('[logic] synthetic S-79 two stored payments and their returns (C18-10u, 10v)', () => {
  // Ends against L's statement of Oct 20. $100 of Oct 10: later of Oct 24 (+14) and Nov 15 - 21 = Oct 25. $50 of Nov 1: Nov 15.
  // Against Dec 15: Dec 15 - 21 = Nov 24, held to Oct 10 + 35 = Nov 14.
  const all: readonly Form79[] = ['H', 'E', 'PL', 'PI'], pairs: readonly Form79[] = ['PL', 'PI'];
  interface RowU { id: string; d100?: string; d50?: string; forms?: readonly Form79[]; conf?: string; entryOn?: string; far?: true; ends: readonly string[]; k: [number, number, boolean] }
  const rows: RowU[] = [
    { id: '10u] u1', d100: oct(25), d50: nov(3), ends: ['p100', 'p50'], k: [20000, 0, false] },
    { id: '10u] u2', d100: nov(2), d50: nov(3), ends: ['p50'], k: [10000, 10000, false] },
    { id: '10u] u3', d100: nov(2), d50: nov(3), forms: ['E', 'PL', 'PI'], conf: 'CN-100', ends: ['p100', 'p50'], k: [20000, 0, false] },
    { id: '10u] u-pair-25', d100: oct(25), d50: nov(3), forms: pairs, entryOn: oct(12), ends: ['p100', 'p50'], k: [20000, 0, false] },
    // The email half's date (Oct 10) is the mark. The entry's own (Oct 12) would reach Oct 26.
    { id: '10u] u-pair-26', d100: oct(26), d50: nov(3), forms: pairs, entryOn: oct(12), ends: ['p50'], k: [10000, 10000, false] },
    { id: '10v] v-100-d26', d100: oct(26), d50: nov(3), ends: ['p50'], k: [10000, 10000, false] },
    { id: '10v] v-50-d15', d100: oct(25), d50: nov(15), ends: ['p100', 'p50'], k: [20000, 0, false] },
    { id: '10v] v-50-d16', d100: oct(25), d50: nov(16), ends: ['p100'], k: [15000, 5000, false] },
    { id: '10v] v-far-d14', d100: nov(14), far: true, ends: ['p100'], k: [15000, 5000, false] },
    { id: '10v] v-far-d15', d100: nov(15), far: true, ends: [], k: [5000, 15000, false] },
  ];
  it.each(rows)('[C18-$id: the same payments end in both orders, in every form', (row) => {
    const next = row.far ? DEC79 : nov(15), l = 'bill79@' + next;
    for (const form of row.forms ?? all) {
      const paid: Paid79[] = [{ id: 'p100', cents: 10000, on: oct(10), form, conf: 'CN-100', ...(row.entryOn === undefined ? {} : { entryOn: row.entryOn }) },
        { id: 'p50', cents: 5000, on: nov(1), form, conf: 'CN-50' }];
      const base = world79(20000, [{ due: oct(15), paid }, { due: next, state: statement79(8000) }]);
      expect(ledger4(base, K79)).toEqual([5000, 15000, false]);
      const returns = [...(row.d100 === undefined ? [] : [{ id: 'p100', claim: back79(10000, row.d100, row.conf) }]),
        ...(row.d50 === undefined ? [] : [{ id: 'p50', claim: back79(5000, row.d50) }])];
      for (const order of orders79(returns)) {
        const { w, said, between } = returns79(base, nov(20), order);
        // K is open throughout, so a tied return alerts on K and an untied one on the home cycle.
        for (const r of returns) expect([r.id, said[r.id]]).toEqual([r.id, row.ends.includes(r.id) ? ALERT_K : ['R6.open.alert', l]]);
        expect(ended79(w)).toEqual(paid.filter((p) => row.ends.includes(p.id)).flatMap((p) => halves79(p, returns.find((r) => r.id === p.id)!.claim.effectiveDate)).sort());
        expect([ledger4(w, K79), ledger4(w, l)]).toEqual([row.k, [8000, 0, false]]);
        if (row.id.includes('u-pair-26')) expect(between[0]).toEqual(order[0]!.id === 'p100' ? [5000, 15000, false] : [10000, 10000, false]);
      }
    }
  });
});

interface Transfer79 { readonly id: string; readonly cents: number; readonly paid: string; readonly back?: string; readonly tied: boolean }

/** A user's Record of a receipt that asked (S-79, section 2): one accepted attempt with a live whole allocation, no settled amount. */
const recorded79 = (w: DecideInput, key: string, t: Pick<Transfer79, 'id' | 'cents' | 'paid'>): DecideInput => paid4(w, key, t.id, t.cents, t.paid);

/** Receipts and returns delivered in one order from nothing stored; each receipt that asks is recorded on K at once. */
function deliver79(on: string, transfers: readonly Transfer79[], order: readonly string[], sharedReceiptIndex?: number): DecideInput {
  let w = world79(20000, [{ due: oct(15) }, { due: nov(15), state: statement79(8000) }]);
  const known = new Set<string>();
  order.forEach((name, n) => {
    const [what, id] = name.split(' ') as [string, string], t = transfers.find((x) => x.id === id)!;
    const receipt = claim('received', [loc(t.cents, 'paid')], t.paid), clock = at(on, minute79(n));
    if (what === 'both') {
      const events = [ev(sharedReceiptIndex!, interp('b79', [receipt])), ev(1 - sharedReceiptIndex!, interp('b79', [back79(t.cents, t.back!)]))];
      const step = read79(w, { id: 'obs-both', sent: t.back!, clock, events });
      expect(step.ps.map((p) => p.ruleId)).toEqual(['R6.same_email', 'R9.kept_as_evidence']);
      w = step.w;
    } else if (what === 'return') {
      const step = read79(w, { id: 'obs-return-' + id, sent: t.back!, clock, events: [ev(0, interp('b79', [back79(t.cents, t.back!)]))] });
      expect([name, told79(only(step.ps))]).toEqual([name, t.tied && known.has('receipt ' + id) ? ALERT_K : ALERT_L]);
      w = step.w;
    } else {
      const step = read79(w, { id: 'obs-receipt-' + id, sent: t.paid, clock, events: [ev(0, interp('b79', [receipt]))] }), p = only(step.ps);
      const kept = t.tied && known.has('return ' + id);
      expect([name, p.ruleId, p.changes]).toEqual([name, kept ? 'R9.kept_as_evidence' : 'R9.ask', []]);
      w = kept ? step.w : recorded79(step.w, K79, t);
    }
    known.add(name);
  });
  // REVIEW-A 2.2: a receipt read after the return it ties to stores nothing; a tied one read first is one ended payment.
  const stored = transfers.flatMap((t) => {
    const receipt = order.indexOf('receipt ' + t.id), ret = order.indexOf('return ' + t.id);
    if (receipt < 0 || (t.tied && ret < receipt)) return [];
    return [t.tied ? [t.id, 'failed', t.back] : [t.id, 'accepted', undefined]];
  });
  const byId = (a: unknown[], b: unknown[]): number => String(a[0]) < String(b[0]) ? -1 : 1;
  expect(w.attempts.map((a) => [a.id, a.lifecycle, a.endedOn]).sort(byId)).toEqual(stored.sort(byId));
  ended79(w);
  expect(w.allocations.filter((a) => a.reversedAt === undefined).map((a) => a.attemptId).sort()).toEqual(stored.filter((s) => s[1] === 'accepted').map((s) => s[0]));
  expect(w.overlays).toEqual([]);
  return w;
}

describe('[logic] synthetic S-79 receipts and returns from nothing stored, every delivery order (C18-10u2, 10aa examples)', () => {
  const r100 = { id: 'r100', cents: 10000, paid: oct(10) }, r50 = { id: 'r50', cents: 5000, paid: nov(1) };
  // The ends are those of 10u. For aa2: Oct 8, Oct 2 and Oct 9 end Oct 25 (Nov 15 - 21); Oct 13 ends Oct 27 (+14).
  const rows: { id: string; on: string; transfers: Transfer79[]; shared?: true; k: [number, number, boolean] }[] = [
    { id: '10u2] u2-a', on: nov(4), transfers: [{ ...r100, back: oct(25), tied: true }, { ...r50, back: nov(3), tied: true }], k: [20000, 0, false] },
    { id: '10u2] u2-b', on: nov(4), transfers: [{ ...r100, back: nov(2), tied: false }, { ...r50, back: nov(3), tied: true }], k: [10000, 10000, false] },
    { id: '10u2] u2-c', on: nov(4), transfers: [{ ...r100, back: nov(2), tied: false }, { ...r50, tied: false }], k: [5000, 15000, false] },
    { id: '10u2] u2-d', on: nov(4), transfers: [{ ...r100, back: oct(25), tied: true }, { ...r50, tied: false }], k: [15000, 5000, false] },
    { id: '10u2] u2-a-shared', on: nov(4), shared: true, transfers: [{ ...r100, back: oct(25), tied: true }, { ...r50, back: nov(3), tied: true }], k: [20000, 0, false] },
    { id: '10u2] u2-b-shared', on: nov(4), shared: true, transfers: [{ ...r100, back: nov(2), tied: false }, { ...r50, back: nov(3), tied: true }], k: [10000, 10000, false] },
    { id: '10aa] aa2-A', on: oct(30), transfers: [{ id: 'r60', cents: 6000, paid: oct(8), back: oct(24), tied: true }, { id: 'r70', cents: 7000, paid: oct(13), back: oct(29), tied: false }], k: [13000, 7000, false] },
    { id: '10aa] aa2-B', on: oct(30), transfers: [{ id: 'r50', cents: 5000, paid: oct(2), back: oct(25), tied: true }, { id: 'r80', cents: 8000, paid: oct(9), back: oct(26), tied: false }], k: [12000, 8000, false] },
  ];
  it.each(rows)('[C18-$id: every order counts the same transfers', (row) => {
    const emails = row.transfers.flatMap((t) => row.shared && t.id === 'r50' ? ['both r50'] : ['receipt ' + t.id, ...(t.back === undefined ? [] : ['return ' + t.id])]);
    const all = orders79(emails);
    expect(all).toHaveLength({ 3: 6, 4: 24 }[emails.length]!);
    for (const order of all) for (const index of row.shared ? [0, 1] : [undefined]) {
      const w = deliver79(row.on, row.transfers, order, index);
      expect([order, ledger4(w, K79), ledger4(w, L79)]).toEqual([order, row.k, [8000, 0, false]]);
    }
  });
});

describe('[logic] synthetic S-79 pinned known differences (C18-10w; X42 replaces these)', () => {
  const paid: Paid79[] = [{ id: 'p100', cents: 10000, on: oct(10), form: 'E' }, { id: 'p50', cents: 5000, on: nov(1), form: 'E' }];
  it.each(['paid', 'sent', 'cancel', 'old'])('[C18-10w] w1-%s, X42, present behavior as before this repair: with no November statement the reading order decides', (mode) => {
    const plain = world79(10000, [{ due: oct(15), paid }, { due: nov(15) }]), cur = plain.bindings[0]!, old = 'old79.example';
    const base: DecideInput = mode !== 'old' ? plain : { ...plain, bindings: [{ ...cur, current: false, senderDomain: old, signingDomains: [old] }, { ...cur, revision: 2 }],
      observation: { ...plain.observation, verdict: verified(at(OCT1), old) } };
    const c = (cents: number, on: string): ClaimView => ({ ...back79(cents, on), ...(mode === 'cancel' ? { kind: 'cancelled' as const } : {}), ...(mode === 'sent' ? { dateMeaning: 'sent' as const } : {}) });
    const on100 = { id: 'p100', claim: c(10000, nov(2)) }, on50 = { id: 'p50', claim: c(5000, nov(3)) };
    expect(ledger4(base, K79)).toEqual([0, 15000, true]);
    // $50 counted: L opens Nov 2, so the $100's end is Nov 2 and its return ties; 5000 no longer covers 10000.
    const first = returns79(base, nov(4), [on100, on50]);
    expect(first.said).toEqual({ p100: [mode === 'cancel' ? 'R6.cancelled.accepted' : 'R6.failed.reopen', K79], p50: ALERT_K });
    expect([ledger4(first.w, K79), ledger4(first.w, L79), ended79(first.w)]).toEqual([[10000, 0, false], [10000, 0, false], ['p100 ' + nov(2), 'p50 ' + nov(3)]]);
    // $50 ended first: L opens Oct 25 (Nov 15 - 21), the $100's end is Oct 25 and its return of Nov 2 ties to nothing.
    const last = returns79(base, nov(4), [on50, on100]);
    expect(last.said.p50).toEqual([mode === 'cancel' ? 'R6.cancelled.correct' : 'R6.failed.correct', K79]);
    if (mode !== 'old') expect(last.said.p100).toEqual(ALERT_L);   // the earlier sender's is not settled by the rules (REVIEW-A 4.1)
    expect([ledger4(last.w, K79), ledger4(last.w, L79), ended79(last.w)]).toEqual([[0, 10000, true], [10000, 0, false], ['p50 ' + nov(3)]]);
  });
  it('[C18-10w] w2, X42, present behavior as before this repair: a return read before and after November\'s statement', () => {
    const base = world79(15000, [{ due: oct(15), paid }, { due: nov(15) }]);
    const ret = ev(0, interp('b79', [back79(10000, nov(2))])), st = ev(0, interp('b79', [claim('statement', [loc(8000, 'due')], oct(20))]));
    for (const returnFirst of [true, false]) {
      let w = base;
      const said: Told[] = [];
      for (const [n, event] of (returnFirst ? [ret, st] : [st, ret]).entries()) {
        const step = read79(w, { id: `obs-w2-${n}`, sent: event === ret ? nov(2) : oct(20), clock: at(nov(4), minute79(n)), events: [event] });
        said.push(told79(only(step.ps))); w = step.w;
      }
      // Before it, L opens Nov 2 and the return ties. After it, the end is Oct 25 (Nov 15 - 21) and it does not.
      expect(said).toEqual(returnFirst ? [['R6.failed.reopen', K79], ['R7.statement', L79]] : [['R7.statement', L79], ALERT_L]);
      expect([ledger4(w, K79), ledger4(w, L79)]).toEqual([returnFirst ? [10000, 5000, false] : [0, 15000, true], [8000, 0, false]]);
      expect(ended79(w)).toEqual(returnFirst ? ['p100 ' + nov(2)] : []);
    }
  });
});

describe('[logic] synthetic S-79 three payments (C18-10x)', () => {
  // Next due Dec 6, statement Nov 8; Dec 6 - 21 = Nov 15. Ends: Oct 10 -> Nov 14 (+35), Nov 1 -> Nov 15, Nov 20 -> Dec 4 (+14).
  const k = 'bill79@' + nov(6), m = 'bill79@2026-12-06';
  const rows = [
    { id: 'x1', dates: [nov(2), nov(14), nov(21)], stays: false }, { id: 'x2', dates: [nov(2), nov(18), nov(21)], stays: true },
    { id: 'x3-swap', dates: [nov(14), nov(2), nov(21)], stays: false },
  ].flatMap((r) => [{ ...r, owed: 20000 }, { ...r, id: r.id + '-exp', owed: 18000 }]);
  it.each(rows)('[C18-10x] $id: six delivery orders and six index orders', ({ dates, stays, owed }) => {
    for (const form of ['H', 'E'] as const) {
      const paid: Paid79[] = [{ id: 'q100', cents: 10000, on: oct(10), form }, { id: 'q50', cents: 5000, on: nov(1), form }, { id: 'q30', cents: 3000, on: nov(20), form }];
      const base = world79(20000, [{ due: nov(6), paid, ...(owed === 18000 ? { state: { expected: expected4(18000) } } : {}) }, { due: '2026-12-06', state: statement79(8000, nov(8)) }]);
      const returns = paid.map((p, n) => ({ id: p.id, claim: back79(p.cents, dates[n]!) }));
      const ends = paid.filter((p) => !(stays && p.id === 'q50')).flatMap((p) => halves79(p, returns.find((r) => r.id === p.id)!.claim.effectiveDate)).sort();
      const finish = (w: DecideInput): void => {
        // 20000 or 18000 owed, less the $50 when its return of Nov 18 is past Nov 15.
        expect([ledger4(w, k), ledger4(w, m), ended79(w)]).toEqual([[owed - (stays ? 5000 : 0), stays ? 5000 : 0, false], [8000, 0, false], ends]);
      };
      for (const order of orders79(returns)) {
        const { w, said } = returns79(base, nov(22), order), tied = order.filter((r) => !(stays && r.id === 'q50'));
        for (const r of order) expect([r.id, said[r.id]]).toEqual([r.id, !tied.includes(r) ? ['R6.open.alert', m] : [owed === 18000 && r === tied[0] ? 'R6.failed.reopen' : 'R6.open.alert', k]]);
        finish(w);
        const { ps, w: one } = read79(base, { id: 'obs-three', sent: nov(21), clock: at(nov(22)), events: order.map((r, n) => ev(n, interp('b79', [r.claim]))) });
        // Which event takes the reopen is not settled (REVIEW-A 4.2): exactly one tied return does.
        const want: Told[] = [[owed === 18000 ? 'R6.failed.reopen' : 'R6.open.alert', k], ...(stays ? [] : [['R6.open.alert', k] as const]), ['R6.open.alert', k]];
        expect(ps.filter((p) => p.occurrence === k).map(told79).sort()).toEqual(want.sort());
        expect(ps.filter((p) => p.occurrence !== k).map((p) => [told79(p), p.inputs.context.interpretations[0]!.claims[0]!.effectiveDate])).toEqual(stays ? [[['R6.open.alert', m], nov(18)]] : []);
        finish(one);
      }
    }
  });
});

/** Rule 2 of S-79 in calendar arithmetic, for a next cycle whose statement date is stored: the generated cases' own oracle. */
function end79(mark: string, next?: { due: string; statement: string }): string {
  const cap = addDays(mark, 35);
  if (next === undefined) return cap;
  const later = [addDays(mark, 14), next.statement, addDays(next.due, -21)].sort()[2]!;
  return later < cap ? later : cap;
}

/** A linear congruential generator of full period 2^32 (c odd, a - 1 divisible by 4), read from its high bits. */
function generator79(seed: number) {
  let x = seed >>> 0;
  const below = (n: number): number => { x = (Math.imul(x, 1664525) + 1013904223) >>> 0; return Math.floor((x / 2 ** 32) * n); };
  return { below, pick: <T>(xs: readonly T[]): T => xs[below(xs.length)]! };
}

describe('[logic] synthetic S-79 examples and generated orders (C18-10aa)', () => {
  const A = K79, B = L79, C = 'bill79@' + DEC79;
  it('[C18-10aa] aa1-A: three cycles, one payment each; six orders, decisions included', () => {
    const base = world79(10000, [{ due: oct(15), paid: [{ id: 'a40', cents: 4000, on: oct(10), form: 'H' }] },
      { due: nov(15), state: statement79(7000), paid: [{ id: 'b70', cents: 7000, on: nov(1), form: 'E' }] },
      { due: DEC79, state: { statementDate: nov(20) }, paid: [{ id: 'c90', cents: 9000, on: nov(25), form: 'PL' }] }]);
    expect([A, B, C].map((key) => ledger4(base, key))).toEqual([[6000, 4000, false], [0, 7000, true], [1000, 9000, false]]);
    // Ends Oct 25, Nov 24 (Dec 15 - 21) and Dec 30 (+35): every return ties.
    const returns = [{ id: 'a40', claim: back79(4000, oct(25)) }, { id: 'b70', claim: back79(7000, nov(22)) }, { id: 'c90', claim: back79(9000, '2026-12-20') }];
    for (const order of orders79(returns)) {
      const { w, said } = returns79(base, '2026-12-22', order);
      expect(said).toEqual({ a40: ['R6.open.alert', A], b70: ['R6.failed.reopen', B], c90: ['R6.open.alert', C] });
      expect([A, B, C].map((key) => ledger4(w, key))).toEqual([[10000, 0, false], [7000, 0, false], [10000, 0, false]]);
      expect(ended79(w)).toEqual(['b70 ' + nov(22), 'c90 2026-12-20', 'h-a40 ' + oct(25), 'h-c90 2026-12-20']);
    }
  });
  it('[C18-10aa] aa1-B: an untied return and a payment after its cycle\'s dated balance', () => {
    const base = world79(10000, [{ due: oct(15), paid: [{ id: 'a100', cents: 10000, on: oct(10), form: 'E' }] },
      { due: nov(15), state: { statementDate: oct(20), balanceAssertion: assertion4(8000, oct(20)) }, paid: [{ id: 'b30', cents: 3000, on: nov(18), form: 'H' }] },
      { due: DEC79, state: { statementDate: nov(20) } }]);
    expect([A, B, C].map((key) => ledger4(base, key))).toEqual([[0, 10000, true], [5000, 3000, false], [10000, 0, false]]);
    for (const order of orders79([{ id: 'a100', claim: back79(10000, oct(27)) }, { id: 'b30', claim: back79(3000, nov(22)) }])) {
      const { w, said } = returns79(base, nov(23), order);
      // Oct 27 is past Oct 25. The $30 was paid after the balance date, so it stops being subtracted and is not added back.
      expect(said).toEqual({ a100: ['R6.open.alert', B], b30: ['R6.open.alert', B] });
      expect([A, B, C].map((key) => ledger4(w, key))).toEqual([[0, 10000, true], [8000, 0, false], [10000, 0, false]]);
      expect(ended79(w)).toEqual(['h-b30 ' + nov(22)]);
    }
  });
  it.each([
    // No statement on L, and K still owes in both, so its payments do not move L's opening: Oct 25 (Nov 15 - 21; RULING-A).
    // The $100 of Oct 10 ends Oct 25, the $50 of Nov 1 ends Nov 15 (+14).
    ['aa3-A', 10000, oct(25), true, [15000, 0, false]], ['aa3-A', 10000, oct(26), false, [5000, 10000, false]],
    ['aa3-B', 10000, oct(25), true, [15000, 5000, false]], ['aa3-B', 10000, oct(26), false, [5000, 15000, false]],
    ['aa3-B', 10000, nov(2), false, [5000, 15000, false]], ['aa3-B', 10000, nov(3), false, [5000, 15000, false]],
    ['aa3-B', 5000, nov(15), true, [10000, 10000, false]], ['aa3-B', 5000, nov(16), false, [5000, 15000, false]],
  ] as const)('[C18-10aa] %s with no statement: %i returned %s, tied=%s', (id, cents, on, tied, k) => {
    const two = id === 'aa3-B', owed = two ? 20000 : 15000;
    const paid: Paid79[] = [{ id: 'p100', cents: 10000, on: oct(10), form: 'H' }, ...(two ? [{ id: 'p50', cents: 5000, on: nov(1), form: 'H' as const }] : [])];
    const base = world79(owed, [{ due: oct(15), paid }, { due: nov(15) }]), b = base.host[0]!;
    for (const [mark, end] of [[oct(10), oct(25)], ...(two ? [[nov(1), nov(15)]] : [])] as [string, string][]) {
      expect([mark, watchEndsFor(base, b, K79, mark), correctionWatchEnd(base, b, K79, mark)]).toEqual([mark, end, end]);
    }
    const { w, said } = returns79(base, two ? nov(17) : oct(27), [{ id: 'r', claim: back79(cents, on) }]);
    expect(said.r).toEqual(tied ? ALERT_K : ALERT_L);
    expect([ledger4(w, K79), ledger4(w, L79)]).toEqual([k, [owed, 0, false]]);
    expect(ended79(w)).toEqual(tied ? [`h-${cents === 10000 ? 'p100' : 'p50'} ${on}`] : []);
  });

  const forms: readonly Form79[] = ['H', 'E', 'PL', 'PI'];
  /** A return date near the end's edges, or anywhere from the payment to a week past the 35 days. */
  const returnDay = (g: ReturnType<typeof generator79>, mark: string, end: string): string => {
    const day = g.pick([addDays(end, -1), end, end, addDays(end, 1), addDays(mark, 15), addDays(mark, g.below(43))]);
    return day < mark ? mark : day;
  };
  const quietly = (w: DecideInput, id: string, on: string, clock: string, event: EngineEvent) => {
    const { q, ps } = decide79(w, { id, sent: on, clock, events: [event] });
    return { p: only(ps), w: settle79(q, ps) };
  };

  it('[C18-10aa] (1) generated stored payments: every order gives the same money and ended payments', () => {
    const g = generator79(79);
    for (let n = 0; n < 160; n += 1) {
      const dues = [oct(15), nov(15), DEC79], statements = [undefined, addDays(oct(16), g.below(20)), addDays(nov(16), g.below(20))];
      const amounts = [3000, 4100, 5200, 6300, 7400], together = g.below(3) > 0;
      const payments = Array.from({ length: 2 + g.below(2) }, (_, i) => {
        const at0 = together ? (i < 2 ? 0 : g.below(3)) : g.below(3);
        return { row: at0, id: 'g' + i, cents: amounts.splice(g.below(amounts.length), 1)[0]!, on: addDays(dues[at0]!, g.below(32) - 14), form: g.pick(forms) };
      });
      const rows = dues.map((due, row): Row79 => {
        const extra = g.below(6), asOf = addDays(due, g.below(20) - 10);
        const state: Partial<CycleState> = extra === 0 ? { expected: expected4(9000) } : extra === 1 ? { balanceAssertion: assertion4(g.pick([0, 6000]), asOf) }
          : extra === 2 ? { closedBy: g.pick(['nothing_due', 'settled_per_statement'] as const), closedAsOf: asOf } : extra === 3 && g.below(2) === 0 ? { closedBy: 'skipped' } : {};
        return { due, paid: payments.filter((p) => p.row === row), state: { ...state, ...(statements[row] === undefined ? {} : { statementDate: statements[row] }) } };
      });
      const base = world79(g.pick([10000, 20000]), rows);
      const ends = payments.map((p) => end79(p.on, p.row === 2 ? undefined : { due: dues[p.row + 1]!, statement: statements[p.row + 1]! }));
      const returns = payments.map((p, i) => ({ p, on: returnDay(g, p.on, ends[i]!), kind: g.pick(['failed', 'returned'] as const) }));
      const want = returns.filter((r, i) => r.on <= ends[i]!).flatMap((r) => halves79(r.p, r.on)).sort();
      let first: unknown;
      for (const order of orders79(returns)) {
        let w = base;
        order.forEach((r, i) => { w = quietly(w, 'obs-' + r.p.id, r.on, at('2027-02-01', minute79(i)), ev(0, interp('b79', [{ ...back79(r.p.cents, r.on), kind: r.kind }]))).w; });
        expect({ n, ended: ended79(w) }).toEqual({ n, ended: want });
        const money = { n, money: rows.map((r) => ledger4(w, 'bill79@' + r.due)) };
        first ??= money;
        expect(money).toEqual(first);
      }
    }
  });

  it('[C18-10aa] (2) generated receipts and returns from nothing stored: every order counts the same transfers', () => {
    const g = generator79(1079);
    for (let n = 0; n < 60; n += 1) {
      const statement = addDays(oct(16), g.below(18)), amounts = [3000, 4100, 5200, 6300, 7400];
      const transfers = ['r1', 'r2'].map((id) => {
        const paid = addDays(oct(1), g.below(36)), end = end79(paid, { due: nov(15), statement });
        let on = returnDay(g, paid, end);
        // Both cycles could own a receipt dated in L's window; the end it then uses is not settled between K's and L's.
        if (paid >= statement && on > end) on = addDays(paid, 36);
        return { id, cents: amounts.splice(g.below(amounts.length), 1)[0]!, paid, on, tied: on <= end };
      });
      const counted = transfers.filter((t) => !t.tied), total = counted.reduce((sum, t) => sum + t.cents, 0);
      for (const order of orders79(transfers.flatMap((t) => [{ t, receipt: true }, { t, receipt: false }]))) {
        let w = world79(20000, [{ due: oct(15) }, { due: nov(15), state: statement79(8000, statement) }]);
        order.forEach(({ t, receipt }, i) => {
          const c = receipt ? claim('received', [loc(t.cents, 'paid')], t.paid) : back79(t.cents, t.on);
          const step = quietly(w, `obs-${t.id}-${receipt}`, c.effectiveDate, at('2026-12-20', minute79(i)), ev(0, interp('b79', [c])));
          w = step.p.ruleId === 'R9.ask' ? recorded79(step.w, K79, t) : step.w;
        });
        expect({ n, counted: w.attempts.filter((a) => a.lifecycle === 'accepted').map((a) => a.id).sort() }).toEqual({ n, counted: counted.map((t) => t.id) });
        ended79(w);
        expect({ n, money: [ledger4(w, K79), ledger4(w, L79)] }).toEqual({ n, money: [[20000 - total, total, false], [8000, 0, false]] });
      }
    }
  });

  it('[C18-10aa] (3) with no statement on the next cycle the correction end is the ordinary end, for every generated state and mark', () => {
    const g = generator79(2079);
    for (let n = 0; n < 300; n += 1) {
      const recurrence = g.pick([{ frequency: 'monthly', cycleDays: 30 }, { frequency: 'other', cycleDays: 14 + g.below(50) }] as const);
      const paid = Array.from({ length: g.below(4) }, (_, i): Paid79 => ({ id: 'g' + i, cents: 3000 + 1100 * i, on: addDays(oct(1), g.below(45)), form: g.pick(forms) }));
      const base = world79(g.pick([3000, 7100, 20000]), [{ due: oct(15), paid }, ...(g.below(6) === 0 ? [] : [{ due: g.pick([nov(1), nov(15), DEC79]) }])], recurrence);
      const s = { ...base, attempts: base.attempts.map((a) => g.below(3) > 0 ? a : { ...a, lifecycle: g.pick(['failed', 'withdrawn', 'scheduled'] as const) }) };
      const mark = addDays(oct(1), g.below(45)), b = s.host[0]!;
      expect({ n, end: correctionWatchEnd(s, b, K79, mark) }).toEqual({ n, end: watchEndsFor(s, b, K79, mark) });
    }
  });
});

// S-80 and S-81: one $100 receipt R of Oct 10 on October (K, due Oct 15) and its return X. L is due Nov 15, statement Oct 20:
// ordinary end Oct 24 (Oct 10 + 14), correction end Oct 25 (Nov 15 - 21).
const K80 = 'bill77@' + oct(15), L80 = 'bill77@' + nov(15), J80 = 'bill77@2026-09-15';
const M88 = 'bill88@' + oct(15), N88 = 'bill88@' + nov(15);
type Reading80 = 'RF' | 'XF' | 'OE01' | 'OE10' | 'OI';
type Entry80 = HostOccurrence['payments'][number];
const suffix80 = (value = '7715') => [{ meaning: 'biller_account' as const, value }];
const R80 = (on = oct(10), over: Partial<ClaimView> = {}, cents = 10000): ClaimView =>
  ({ ...claim('received', [loc(cents, 'paid', 'loc-77')], on, { identifiers: suffix80() }), ...over });
const X80 = (on: string, over: Partial<ClaimView> = {}, cents = 10000): ClaimView => ({ ...R80(on, {}, cents), kind: 'returned', ...over });
const by80 = (c: ClaimView, bindingId = 'b77', revision = 1) => interp(bindingId, [c], revision);
const entry80 = (paymentId: string, amountCents: number, paidOn: string, intent: Entry80['intent']): Entry80 => ({ paymentId, amountCents, paidOn, intent });
const binding80 = (over: Partial<BindingRevisionView> = {}, drop: readonly (keyof BindingRevisionView)[] = []) => binding({
  bindingId: 'b77', billId: 'bill77', accountId: 'acct77', senderDomain: 'billing77.example', signingDomains: ['billing77.example'], accountSuffix: '7715',
  amountLocator: 'loc-77', statementLabel: { label: 'loc-stmt', meaning: 'statement_balance', confirmed: true }, statementSeen: true, ...over }, drop);
const november80 = (statementDate = oct(20), key = L80) => cycle(key, { statementDate, expected: expected4(8000) });

function row80(key: string, owed: number, payments: readonly Entry80[] = []): HostOccurrence {
  const left = Math.max(0, owed - payments.reduce((sum, p) => sum + p.amountCents, 0));
  return occ('bill77', key.slice(7), { owed, remaining: left, state: left === 0 ? 'settled' : 'open', payments });
}

interface World80 {
  readonly rows?: readonly HostOccurrence[];
  readonly cycles?: readonly CycleState[];
  readonly bindings?: readonly BindingRevisionView[];
  readonly bill?: Partial<HostBill>;
  readonly two?: boolean;
}
/** The base records, with the rows a case changes; `two` supplies bill88 and its binding. */
function world80(o: World80 = {}): DecideInput {
  const lastPaid = { amountCents: 10000, paidOn: '2026-09-12' };
  return input({
    bills: [{ ...bill({ billId: 'bill77', lastPaid, occurrences: o.rows ?? [row80(K80, 10000), row80(L80, 10000)] }), ...o.bill },
      ...(o.two ? [bill({ billId: 'bill88', lastPaid, occurrences: [openOcc('bill88', oct(15), 10000), openOcc('bill88', nov(15), 10000)] })] : [])],
    bindings: [...(o.bindings ?? [binding80()]), ...(o.two ? [binding80({ bindingId: 'b88', billId: 'bill88', statementSeen: false }, ['accountSuffix'])] : [])],
    cycles: o.cycles ?? [november80()], verdict: verified(at(OCT1), 'billing77.example'), now: at(OCT1), events: [], freshness: { sequence: 77, fresh: true },
  });
}
function email80(w: DecideInput, id: string, cents: number, on: string, over: Partial<PaymentAttempt> = {}, key = K80, reversedAt?: string): DecideInput {
  return { ...w, attempts: [...w.attempts, { ...attempt({ billId: 'bill77', id, amountCents: cents, effectiveDate: on, source: 'recorded', evidenceIds: ['seed-' + id] }), ...over }],
    allocations: [...w.allocations, alloc('al-' + id, id, key, cents, reversedAt)] };
}
const record80 = (w: DecideInput, r: ClaimView): DecideInput => email80(w, 'recorded', r.amounts[0]!.amountCents!, r.effectiveDate);

type Letter80 = Pick<Mail79, 'events' | 'sent' | 'location' | 'verdict'>;
/** Separate emails read hourly from 15:00Z on one day, in the order given. */
function letters80(w0: DecideInput, from: string, list: readonly Letter80[]): { said: DecisionProposal[][]; w: DecideInput } {
  let w = w0;
  const said = list.map((m, n) => {
    const step = read79(w, { ...m, id: `obs-${from}-${n}`, clock: at(from, `${15 + n}:00:00.000`) });
    w = step.w;
    return step.ps;
  });
  return { said, w };
}

interface Side80 { readonly claim: ClaimView; readonly by?: EngineEvent['interpretations']; readonly location?: 'inbox' | 'spam'; readonly verdict?: Mail79['verdict'] }
/**
 * The receipt and its return in one reading (S-80, "Reading names"). `open` is the state with any question unanswered; `w`
 * is the state once the user records the receipt that asked, `now` (before a return read second) or at the end.
 */
function pair80(w0: DecideInput, reading: Reading80, r: Side80, x: Side80, o: { from?: string; record?: 'now' | 'end' } = {}) {
  const late = [r.claim.effectiveDate, x.claim.effectiveDate].sort()[1]!, from = o.from ?? late;
  const interps = (s: Side80) => s.by ?? [by80(s.claim)];
  const letter = (s: Side80): Letter80 => ({ events: [ev(0, ...interps(s))], sent: s.claim.effectiveDate, ...(s.location ? { location: s.location } : {}), ...(s.verdict ? { verdict: s.verdict } : {}) });
  let pr: DecisionProposal, px: DecisionProposal, w: DecideInput;
  if (reading === 'RF' || reading === 'XF') {
    const first = letters80(w0, from, [letter(reading === 'RF' ? r : x)]), p1 = only(only(first.said));
    const between = reading === 'RF' && o.record === 'now' && p1.ruleId === 'R9.ask' ? record80(first.w, r.claim) : first.w;
    const second = read79(between, { ...letter(reading === 'RF' ? x : r), id: 'obs-second', clock: at(from, '16:00:00.000') }), p2 = only(second.ps);
    [pr, px, w] = reading === 'RF' ? [p1, p2, second.w] : [p2, p1, second.w];
  } else {
    const [nr, nx] = reading === 'OE10' ? [1, 0] : [0, 1];
    const events = reading === 'OI' ? [ev(0, interp('b77', [r.claim, x.claim]))] : [ev(nr, ...interps(r)), ev(nx, ...interps(x))];
    const { said, w: end } = letters80(w0, from, [{ ...letter(r), events, sent: late }]), ps = only(said);
    expect(ps).toHaveLength(2);
    [px, pr] = reading === 'OI' ? [ps.find((p) => p.inputs.context.claimKind === x.claim.kind)!, ps.find((p) => p.inputs.context.claimKind === 'received')!]
      : [ps.find((p) => p.inputs.context.eventIndex === nx)!, ps.find((p) => p.inputs.context.eventIndex === nr)!];
    w = end;
  }
  const answered = o.record !== undefined && pr.ruleId === 'R9.ask' && !w.attempts.some((a) => a.id === 'recorded') ? record80(w, r.claim) : w;
  return { r: pr, x: px, open: w, w: answered };
}
const R9 = { auto: 'R9.auto', kept: 'R9.kept_as_evidence', ask: 'R9.ask' }, R6 = { alert: 'R6.open.alert', reopen: 'R6.failed.reopen', same: 'R6.same_email' };
/** The $100 email payments of Oct 10 a case leaves, by lifecycle and end. */
const hundred80 = (s: EngineState) => s.attempts.filter((a) => a.amountCents === 10000 && a.effectiveDate === oct(10)).map((a) => [a.lifecycle, a.endedOn]);
const expectAlertL = (p: DecisionProposal): void => { expect([told79(p), p.changes]).toEqual([[R6.alert, L80], []]); };

type Fifty80 = 'entry' | 'email' | 'ended' | 'absent' | 'sched' | 'withdrawn';
/** 10y's $50 item of Nov 1 on K, in one of its states. */
function fifty80(state: Fifty80, statement: boolean, owed: number): DecideInput {
  const row = row80(K80, owed, state === 'entry' ? [entry80('h50', 5000, nov(1), owed === 5000 ? 'settled' : 'partial')] : []);
  const w = world80({ rows: [row, row80(L80, 10000)], cycles: statement ? [november80()] : [] }), gone = at(nov(1), '18:00:00.000');
  switch (state) {
    case 'entry': case 'absent': return w;
    case 'email': return email80(w, 'e50', 5000, nov(1));
    case 'ended': return email80(w, 'e50', 5000, nov(1), { lifecycle: 'failed', endedOn: nov(1) }, K80, gone);
    case 'withdrawn': return email80(w, 'e50', 5000, nov(1), { lifecycle: 'withdrawn', withdrawnBy: 'undo' }, K80, gone);
    case 'sched': return email80(w, 's50', 5000, nov(1), { source: 'scheduled', lifecycle: 'scheduled' });
  }
}

describe('[logic] synthetic S-80 what the end reads (C18-10y)', () => {
  const states: readonly Fifty80[] = ['entry', 'email', 'ended', 'absent', 'sched', 'withdrawn'];
  const counts = (state: Fifty80): boolean => state === 'entry' || state === 'email';
  /**
   * The dates tied and untied. With the statement the end is Oct 25 in every state. Without one L opens Oct 25, or Nov 2,
   * the day after a counted $50, only while K's payments settle it (RULING-B, point 1).
   */
  const dates = (state: Fifty80, statement: boolean, settled: boolean): [string, boolean][] => statement ? [[oct(25), true], [oct(26), false]]
    : [[oct(25), true], [oct(26), counts(state) && settled], [nov(2), counts(state) && settled], [nov(3), false]];
  const grid = states.flatMap((state) => [true, false].map((statement) => ({ state, statement, name: `${statement ? 'S' : 'N'}-${state}` })));

  it.each(grid)('[C18-10y] y-st-$name: a stored receipt, the cycle settled or not', ({ state, statement }) => {
    for (const settled of [true, false]) {
      const counted = counts(state) ? 5000 : 0, owed = 10000 + counted + (settled ? 0 : 5000);
      const base = email80(fifty80(state, statement, owed), 'e100', 10000, oct(10), { source: owed === 10000 ? 'reported' : 'recorded' });
      expect(ledger4(base, K80)).toEqual([settled ? 0 : 5000, 10000 + counted, settled]);
      if (statement) expect(correctionWatchEnd(base, base.host[0], K80, oct(10))).toBe(oct(25));
      else for (const end of [watchEndsFor, correctionWatchEnd]) expect(end(base, base.host[0], K80, oct(10))).toBe(counts(state) && settled ? nov(2) : oct(25));
      for (const [on, tied] of dates(state, statement, settled)) {
        const { said, w } = letters80(base, nov(4), [{ events: [ev(0, by80(X80(on)))], sent: on }]), p = only(only(said));
        if (tied) expect(told79(p)).toEqual([settled ? R6.reopen : R6.alert, K80]);
        else expectAlertL(p);
        expect({ on, k: ledger4(w, K80) }).toEqual({ on, k: tied ? [owed - counted, counted, false] : [settled ? 0 : 5000, 10000 + counted, settled] });
        expect(hundred80(w)).toEqual([tied ? ['failed', on] : ['accepted', undefined]]);
        expect(ledger4(w, L80)[0]).toBe(statement ? 8000 : 10000);
      }
    }
  });

  it.each(grid)('[C18-10y] y-un-$name: the receipt not stored, read after its return and beside it', ({ state, statement }) => {
    for (const owed of counts(state) ? [5000, 15000] : [10000, 15000]) {
      const counted = counts(state) ? 5000 : 0, base = fifty80(state, statement, owed), left = owed - counted;
      for (const [on, tied] of dates(state, statement, owed === 5000)) for (const reading of ['XF', 'OE01', 'OE10'] as const) {
        const { r, x, open } = pair80(base, reading, { claim: R80() }, { claim: X80(on) }, { from: nov(4) });
        if (tied && reading !== 'XF') expect(x.ruleId).toBe(R6.same);
        // K settled by the $50 keeps L closed until Nov 2: an earlier return's home is K, which is closed (RULING-B, point 2).
        else if (!statement && owed === 5000 && on < nov(2)) expect([told79(x), x.changes]).toEqual([['R6.failed.reconcile', K80], []]);
        else expectAlertL(x);
        // Untied: a counted $50 makes the receipt ask; else 10000 is Auto and 15000 is a partial payment that asks.
        const auto = !tied && counted === 0 && owed === 10000;
        expect({ on, reading, rule: r.ruleId }).toEqual({ on, reading, rule: tied ? R9.kept : auto ? R9.auto : R9.ask });
        if (!tied && !auto) expect(only(r.cards).kind).toBe({ entry: 'receipt_differs', email: 'another_payment_email' }[state as string] ?? 'partial');
        expect(ledger4(open, K80)).toEqual(auto ? [0, 10000, true] : [left, counted, left === 0]);
        expect(hundred80(open)).toEqual(auto ? [['accepted', undefined]] : []);
      }
    }
  });

  it.each(['email-S', 'email-N', 'entry-S', '12-S'])('[C18-10y] y-rival-%s: two fitting payments reconcile', (mode) => {
    const entries = mode === 'entry-S' ? [entry80('h100', 10000, oct(10), 'partial'), entry80('h101', 10000, oct(11), 'settled')] : [];
    const w = world80({ rows: [row80(K80, 20000, entries), row80(L80, 10000)], cycles: mode === 'email-N' ? [] : [november80()] });
    const second = mode === '12-S' ? ['e102', oct(12)] as const : ['e101', oct(11)] as const;
    const base = mode === 'entry-S' ? w : email80(email80(w, 'e100', 10000, oct(10)), second[0], 10000, second[1]);
    for (const on of [oct(25), oct(26)]) {
      const { said, w: end } = letters80(base, on, [{ events: [ev(0, by80(X80(on)))], sent: on }]), p = only(only(said));
      // Oct 10 and Oct 11 (+14) both end Oct 25; Oct 12 + 14 = Oct 26, which only the ordinary end of e102 reaches.
      const one = mode === '12-S' && on === oct(26);
      if (on === oct(25)) expect([p.ruleId, p.outcome]).toEqual(['R6.several', 'reconcile']);
      else if (one) expect(told79(p)).toEqual([R6.reopen, K80]);
      else expectAlertL(p);
      expect(ledger4(end, K80)).toEqual(one ? [10000, 10000, false] : [0, 20000, true]);
      expect(ended79(end)).toEqual(one ? ['e102 ' + oct(26)] : []);
    }
  });

  it.each(['S', 'N', 'entry-S', '50-S', '50-N'])('[C18-10y] y-repeat-%s: a second notice changes nothing', (mode) => {
    const fifty = mode.startsWith('50'), entry = mode === 'entry-S', owed = fifty ? 15000 : 10000;
    const w = world80({ rows: [row80(K80, owed, entry ? [entry80('h100', 10000, oct(10), 'settled')] : []), row80(L80, 10000)], cycles: mode.endsWith('N') ? [] : [november80()] });
    const paid = entry ? w : email80(w, 'e100', 10000, oct(10), { source: fifty ? 'recorded' : 'reported' });
    const base = fifty ? email80(paid, 'e50', 5000, nov(1)) : paid;
    const notice = { events: [ev(0, by80(X80(oct(25))))] };
    const first = letters80(base, fifty ? nov(4) : oct(26), [{ ...notice, sent: oct(25) }]);
    expect(told79(only(only(first.said)))).toEqual([R6.reopen, K80]);
    const again = letters80(first.w, fifty ? nov(5) : oct(27), [{ ...notice, sent: oct(26) }]), p = only(only(again.said));
    expect([p.ruleId, p.outcome]).toEqual(['R6.already_ended', 'ignore']);
    for (const s of [first.w, again.w]) expect([ledger4(s, K80), ended79(s)]).toEqual([[10000, fifty ? 5000 : 0, false], [(entry ? 'h100 ' : 'e100 ') + oct(25)]]);
  });

  it.each([
    // Oct 12 ends Oct 26 (+14). Oct 9 ends Oct 25 (Nov 15 - 21; +14 is Oct 23).
    ['a', oct(12), 10000, oct(26), true], ['b', oct(12), 10000, oct(27), false], ['c', oct(12), 9000, oct(25), false],
    ['d', oct(9), 10000, oct(25), true], ['e', oct(9), 10000, oct(26), false],
  ] as const)('[C18-10y] y-corr-%s: the entry as the user corrected it is the one matched', (_id, corrected, cents, on, tied) => {
    const base: DecideInput = { ...world80({ rows: [row80(K80, 10000, [entry80('h1', 9000, oct(10), 'partial')]), row80(L80, 10000)] }),
      overlays: [{ id: 'o1', billId: 'bill77', paymentId: 'h1', status: 'confirmed', amountCents: 10000, effectiveDate: corrected, evidenceIds: ['seed-o1'], decisionId: null }] };
    expect(ledger4(base, K80)).toEqual([0, 10000, true]);
    const { said, w } = letters80(base, on, [{ events: [ev(0, by80(X80(on, {}, cents)))], sent: on }]), p = only(only(said));
    if (tied) expect(told79(p)).toEqual([R6.reopen, K80]);
    else expectAlertL(p);
    expect(ledger4(w, K80)).toEqual(tied ? [10000, 0, false] : [0, 10000, true]);
    expect(w.overlays.filter((o) => o.status === 'failed')).toEqual(tied ? [expect.objectContaining({ paymentId: 'h1', amountCents: 10000, effectiveDate: corrected, failedOn: on })] : []);
  });
});

const ALL80: readonly Reading80[] = ['RF', 'XF', 'OE01', 'OE10', 'OI'];

describe('[logic] synthetic S-80 one receipt and its return, every reading (C18-10z)', () => {
  const sent = { dateMeaning: 'sent' as const }, cancelled = { kind: 'cancelled' as const }, failed = { kind: 'failed' as const }, number = { confirmationNumber: 'CONF-80' };
  const noStatement: World80 = { cycles: [] }, noNext: World80 = { rows: [row80(K80, 10000)], cycles: [] };
  const DEC80 = 'bill77@' + DEC79, december: World80 = { rows: [row80(K80, 10000), row80(DEC80, 10000)], cycles: [november80(oct(20), DEC80)] };
  interface RowZ { id: string; x: ClaimView; tied: boolean; r?: ClaimView; w?: World80; ends?: string; home?: string; late?: string }
  const rows: RowZ[] = [
    { id: 'z-24', x: X80(oct(24)), tied: true }, { id: 'z-25', x: X80(oct(25)), tied: true }, { id: 'z-26', x: X80(oct(26)), tied: false },
    { id: 'z-failed-25', x: X80(oct(25), failed), tied: true }, { id: 'z-failed-26', x: X80(oct(26), failed), tied: false },
    // Dated only by when it was sent, or a cancellation: the ordinary end, Oct 24.
    { id: 'z-sent-24', x: X80(oct(24), sent), tied: true }, { id: 'z-sent-25', x: X80(oct(25), sent), tied: false },
    { id: 'z-cancel-24', x: X80(oct(24), cancelled), tied: true, ends: 'R6.cancelled.accepted' }, { id: 'z-cancel-25', x: X80(oct(25), cancelled), tied: false },
    // No statement: L opens Oct 25 (Nov 15 - 21) and both ends are Oct 25.
    { id: 'z-nostmt-25', x: X80(oct(25)), w: noStatement, tied: true }, { id: 'z-nostmt-26', x: X80(oct(26)), w: noStatement, tied: false },
    // Paid Oct 1, statement Oct 12: ordinary Oct 15 (+14), correction Oct 25.
    { id: 'z-oct1', r: R80(oct(1)), x: X80(oct(20)), w: { cycles: [november80(oct(12))] }, tied: true },
    { id: 'z-num-1120', r: R80(oct(10), number), x: X80(nov(20), number), tied: true },
    // Dec 15 - 21 = Nov 24, held to Oct 10 + 35 = Nov 14; the same 35 days with no next cycle.
    { id: 'z-dec-14', x: X80(nov(14)), w: december, home: DEC80, tied: true }, { id: 'z-dec-15', x: X80(nov(15)), w: december, home: DEC80, tied: false },
    { id: 'z-nonext-14', x: X80(nov(14)), w: noNext, home: K80, tied: true },
    { id: 'z-nonext-15', x: X80(nov(15)), w: noNext, home: K80, tied: false, late: 'R6.failed.reconcile' },
  ];
  it.each(rows)('[C18-10z] $id: receipt first, return first and in one email agree', ({ x, tied, r = R80(), w = {}, ends = R6.reopen, home = L80, late = R6.alert }) => {
    for (const reading of ALL80) {
      const got = pair80(world80(w), reading, { claim: r }, { claim: x }), said = [got.r.ruleId, got.x.ruleId];
      expect({ reading, said }).toEqual({ reading, said: reading === 'RF' ? [R9.auto, tied ? ends : late] : [tied ? R9.kept : R9.auto, tied && reading !== 'XF' ? R6.same : R6.alert] });
      if (got.x.ruleId !== R6.same) expect(got.x.occurrence).toBe(reading === 'RF' && tied ? K80 : home);
      expect({ reading, k: ledger4(got.w, K80) }).toEqual({ reading, k: tied ? [10000, 0, false] : [0, 10000, true] });
      // One transfer: at most one attempt, ended on the return's date where the receipt was read first.
      expect(got.w.attempts.map((a) => [a.lifecycle, a.endedOn])).toEqual(!tied ? [['accepted', undefined]]
        : reading === 'RF' ? [[x.kind === 'cancelled' ? 'cancelled' : 'failed', x.effectiveDate]] : []);
      ended79(got.w);
    }
  });

  it('[C18-10z] z-before-05: a return five days before the receipt keeps its present result, which readings do not share', () => {
    for (const reading of ALL80) {
      const got = pair80(world80(), reading, { claim: R80() }, { claim: X80(oct(5)) }, { record: 'end' });
      expect([reading, told79(got.x), got.x.changes]).toEqual([reading, [reading === 'RF' ? 'R6.failed.reconcile' : R6.alert, K80], []]);
      expect(got.r.ruleId).toBe(reading === 'RF' ? R9.auto : R9.ask);
      if (reading !== 'RF') expect(only(got.r.cards).kind).toBe('receipt_after_return');
      expect([ledger4(got.open, K80), ledger4(got.w, K80)]).toEqual([reading === 'RF' ? [0, 10000, true] : [10000, 0, false], [0, 10000, true]]);
    }
  });

  const T = claim('statement', [loc(8000, 'statement_balance', 'loc-stmt')], oct(20), { identifiers: suffix80() });
  const unseen = (): DecideInput => world80({ cycles: [], bindings: [binding80({ statementSeen: false })] });
  it.each([25, 26])('[C18-10z] z-six-%i: with the November statement as a third email, six orders', (day) => {
    const claims = { R: R80(), X: X80(oct(day)), T }, tied = day === 25;
    for (const order of orders79(['R', 'X', 'T'] as const)) {
      const { said, w } = letters80(unseen(), oct(27), order.map((name) => ({ events: [ev(0, by80(claims[name]))], sent: claims[name].effectiveDate })));
      const receiptFirst = order.indexOf('R') < order.indexOf('X');
      const want: Record<string, Told> = { T: ['R7.statement', L80], R: [receiptFirst || !tied ? R9.auto : R9.kept, K80], X: receiptFirst && tied ? [R6.reopen, K80] : [R6.alert, L80] };
      order.forEach((name, n) => expect([order, name, told79(only(said[n]!))]).toEqual([order, name, want[name]]));
      expect([ledger4(w, K80), ledger4(w, L80)]).toEqual([tied ? [10000, 0, false] : [0, 10000, true], [8000, 0, false]]);
      expect(cs4(w, L80)).toMatchObject({ statementDate: oct(20), expected: expected4(8000) });
    }
  });
  it.each([
    ['z-3claims-25', [ev(0, interp('b77', [T, X80(oct(25)), R80()]))]],
    ['z-3events-25, statement at 0', [ev(0, by80(T)), ev(1, by80(X80(oct(25)))), ev(2, by80(R80()))]],
    ['z-3events-25, receipt at 0', [ev(0, by80(R80())), ev(1, by80(X80(oct(25)))), ev(2, by80(T))]],
  ])('[C18-10z] %s: statement, return and receipt in one email', (_id, events) => {
    // Each claim is judged alone: the return and the receipt, siblings of one reading, do not disqualify each other.
    const { said, w } = letters80(unseen(), oct(25), [{ events, sent: oct(25) }]);
    expect(only(said).map((p) => p.ruleId)).toEqual(['R7.statement', R6.same, R9.kept]);
    expect([ledger4(w, K80), ledger4(w, L80), w.attempts]).toEqual([[10000, 0, false], [8000, 0, false], []]);
  });

  it.each([25, 26])('[C18-10z] z-two-%i: a return inside the ordinary end and a second one', (day) => {
    const f1 = X80(oct(20)), f2 = X80(oct(day)), sentOn = (c: ClaimView) => ({ events: [ev(0, by80(c))], sent: c.effectiveDate }), past = day === 26;
    const separate: [ClaimView[], string[], string[]][] = [
      [[R80(), f1, f2], [R9.auto, R6.reopen, past ? R6.alert : 'R6.already_ended'], [oct(20)]],
      [[R80(), f2, f1], [R9.auto, past ? R6.alert : R6.reopen, past ? R6.reopen : 'R6.already_ended'], [past ? oct(20) : oct(25)]],
      [[f1, f2, R80()], [R6.alert, R6.alert, R9.kept], []],
    ];
    for (const [claims, rules, ends] of separate) {
      const { said, w } = letters80(world80(), oct(day), claims.map(sentOn));
      expect(said.map((ps) => only(ps).ruleId)).toEqual(rules);
      expect([ledger4(w, K80), w.attempts.map((a) => a.endedOn)]).toEqual([[10000, 0, false], ends]);
    }
    // Two returns beside one receipt are no lone pair, so both sides use Oct 24: the second return is past it (S-80-C18).
    for (const claims of orders79([R80(), f1, f2])) {
      const { said, w } = letters80(world80(), oct(day), [{ events: claims.map((c, n) => ev(n, by80(c))), sent: oct(day) }]);
      const of = (c: ClaimView) => only(said).find((p) => p.inputs.context.eventIndex === claims.indexOf(c))!;
      expect([of(f1).ruleId, of(claims.find((c) => c.kind === 'received')!).ruleId]).toEqual([R6.same, R9.kept]);
      expectAlertL(of(f2));
      expect([ledger4(w, K80), w.attempts]).toEqual([[10000, 0, false], []]);
    }
  });
});

describe('[logic] synthetic S-80 the same readings beside a $50 payment (C18-10z2)', () => {
  /** The $50 of Nov 1 on October, returned Nov 3 first (Nov 1 + 14 = Nov 15) or standing. */
  function beside(form: 'entry' | 'email', returned: boolean, o: World80 & { owed?: number } = {}): DecideInput {
    const owed = o.owed ?? 10000;
    const w = world80({ ...o, rows: [row80(K80, owed, form === 'entry' ? [entry80('h50', 5000, nov(1), 'partial')] : []), row80(L80, owed)] });
    const base = form === 'email' ? email80(w, 'e50', 5000, nov(1)) : w;
    expect(ledger4(base, K80)).toEqual([owed - 5000, 5000, false]);
    if (!returned) return base;
    const { said, w: end } = letters80(base, nov(3), [{ events: [ev(0, by80(X80(nov(3), {}, 5000)))], sent: nov(3) }]);
    expect(told79(only(only(said)))).toEqual([R6.alert, K80]);
    expect([ledger4(end, K80), ended79(end)]).toEqual([[owed, 0, false], [(form === 'entry' ? 'h50 ' : 'e50 ') + nov(3)]]);
    return end;
  }
  const cases = (['entry', 'email'] as const).flatMap((form) => [true, false].flatMap((returned) => [oct(25), nov(2)].map((on) => ({ form, returned, on }))));
  it.each(cases)('[C18-10z2] $form, returned=$returned, the $100 returned $on', ({ form, returned, on }) => {
    const tied = on === oct(25), base = beside(form, returned), fifty = returned ? 0 : 5000;
    for (const reading of ['RF', 'XF', 'OE01', 'OE10'] as const) {
      const got = pair80(base, reading, { claim: R80() }, { claim: X80(on) }, { from: returned ? nov(4) : nov(3), record: 'now' });
      // After the $50's return the receipt is new and equals what is owed (Auto). Beside a standing $50 it asks.
      const unpaired = returned ? R9.auto : R9.ask;
      expect({ reading, said: [got.r.ruleId, got.x.ruleId] }).toEqual({ reading, said: reading === 'RF' ? [unpaired, tied ? R6.reopen : R6.alert]
        : [tied ? R9.kept : unpaired, tied && reading !== 'XF' ? R6.same : R6.alert] });
      if (got.r.ruleId === R9.ask) expect(only(got.r.cards).kind).toBe(form === 'entry' ? 'receipt_differs' : 'another_payment_email');
      // 10000 less the $50 if it stands, and less the $100 when its return is past Oct 25.
      expect({ reading, k: ledger4(got.w, K80) }).toEqual({ reading, k: tied ? [10000 - fifty, fifty, false] : [0, 10000 + fifty, true] });
      if (!returned && !tied && reading !== 'RF') expect(ledger4(got.open, K80)).toEqual([5000, 5000, false]);
    }
  });

  it.each(['alone', 'alone-nostmt', 'ret-entry', 'ret-email', 'stays-entry', 'stays-email'])('[C18-10z2] v-%s: a variable bill with the usual-range setting on stays unpaid; the figures owed differ by reading (X38)', (mode) => {
    const o: World80 = { bill: { amount: { kind: 'varies' } }, bindings: [binding80({ statementSeen: false, rangeIsWholeBill: true })], cycles: mode === 'alone-nostmt' ? [] : [november80()] };
    const alone = mode.startsWith('alone'), stays = mode.startsWith('stays');
    const base = alone ? world80({ ...o, rows: [row80(K80, 11000), row80(L80, 11000)] }) : beside(mode.endsWith('entry') ? 'entry' : 'email', !stays, { ...o, owed: 11000 });
    for (const reading of ['RF', 'XF', 'OE01', 'OE10'] as const) {
      const got = pair80(base, reading, { claim: R80() }, { claim: X80(oct(25)) }, { from: alone ? oct(25) : stays ? nov(3) : nov(4), record: 'now' });
      expect([got.r.ruleId, got.x.ruleId]).toEqual(reading === 'RF' ? [stays ? R9.ask : R9.auto, R6.reopen] : [R9.kept, reading === 'XF' ? R6.alert : R6.same]);
      // Auto fixes the amount at the $100 paid, and its failure leaves it; a receipt kept as evidence fixes none.
      const auto = reading === 'RF' && !stays;
      if (auto) expect(cs4(got.w, K80).settledAmount).toMatchObject({ amountCents: 10000, basis: 'assumed_from_range', replacedCents: 11000 });
      expect(ledger4(got.w, K80)).toEqual(stays ? [6000, 5000, false] : [auto ? 10000 : 11000, 0, false]);
    }
  });
});

describe('[logic] synthetic S-81 claims the engine would not act on (C18-10z3)', () => {
  const FOUR = ['OE01', 'OE10', 'RF', 'XF'] as const, one = (reading: Reading80): boolean => reading.startsWith('O');
  const b78 = (over: Partial<BindingRevisionView> = {}) => [binding80(), binding80({ bindingId: 'b78', ...over })];
  const earlier = [binding80(), binding80({ revision: 0, current: false })], other = ['other77.example'];
  const unsigned = { ...verified(at(OCT1), 'billing77.example'), class: 'unsigned' as const, verifiedSigners: [] };
  const open: [number, number, boolean] = [10000, 0, false], paid: [number, number, boolean] = [0, 10000, true];
  interface Row81 { readonly id: string; readonly w: World80; readonly by: (c: ClaimView) => EngineEvent['interpretations'] }
  const dates = [oct(24), oct(25), oct(26)];

  const returns: (Row81 & { rule: string })[] = [
    { id: '01-earlier', w: { bindings: earlier }, by: (c) => [by80(c, 'b77', 0)], rule: 'R6.no_owner' },
    { id: '01-paused', w: { bindings: b78({ status: 'paused' }) }, by: (c) => [by80(c, 'b78')], rule: 'R4.unbound' },
    { id: '01-suffix', w: { bindings: b78({ accountSuffix: '1111' }) }, by: (c) => [by80(c, 'b78')], rule: 'R6.no_owner' },
    { id: '01-probation', w: { bindings: b78({ probation: true }) }, by: (c) => [by80(c, 'b78')], rule: 'R5.review' },
    { id: '01-unaccepted', w: { bindings: b78({ signingDomains: other }) }, by: (c) => [by80(c, 'b78')], rule: 'R5.review' },
    { id: '01-twobills', w: { two: true }, by: (c) => [by80(c), by80(c, 'b88')], rule: 'R6.several' },
  ];
  it.each(returns)('[C18-10z3 (1), (5)] $id: a return the engine would not act on does not stop the receipt', ({ id, w, by, rule }) => {
    for (const on of dates.slice(1)) for (const reading of FOUR) {
      const got = pair80(world80(w), reading, { claim: R80() }, { claim: X80(on), by: by(X80(on)) });
      expect({ on, reading, said: [got.r.ruleId, got.x.ruleId], changes: got.x.changes }).toEqual({ on, reading, said: [R9.auto, rule], changes: [] });
      expect([ledger4(got.w, K80), hundred80(got.w)]).toEqual([paid, [['accepted', undefined]]]);
      // The review names the stored payment's cycle while the return is within Oct 25, else its home, L.
      if (rule === 'R5.review') expect(got.x.occurrence).toBe(reading === 'RF' && on === oct(25) ? K80 : L80);
      if (id === '01-twobills') expect(got.x.candidates.map((c) => c.occurrence)).toContain(N88);
    }
    for (const reading of ['RF', 'XF'] as const) {
      const got = pair80(world80(w), reading, { claim: R80() }, { claim: X80(oct(24)), by: by(X80(oct(24))) });
      expect([got.r.ruleId, got.x.ruleId, ledger4(got.w, K80)]).toEqual([R9.auto, rule, paid]);
    }
  });
  it.each(returns)('[S-81 @10-24] X43, present behavior as before this repair: $id in one email still keeps the receipt as evidence', ({ w, by, rule }) => {
    for (const reading of ['OE01', 'OE10'] as const) {
      const got = pair80(world80(w), reading, { claim: R80() }, { claim: X80(oct(24)), by: by(X80(oct(24))) });
      expect([got.r.ruleId, got.x.ruleId, ledger4(got.w, K80), got.w.attempts]).toEqual([R9.kept, rule, open, []]);
    }
  });

  const receipts: (Row81 & { rule: string; spam?: true })[] = [
    { id: '02-earlier', w: { bindings: earlier }, by: (c) => [by80(c, 'b77', 0)], rule: 'R4.earlier_sender' },
    { id: '02-paused', w: { bindings: b78({ status: 'paused' }) }, by: (c) => [by80(c, 'b78')], rule: 'R4.unbound' },
    { id: '02-suffix', w: { bindings: b78({ accountSuffix: '1111' }) }, by: (c) => [by80(c, 'b78')], rule: 'R9.no_owner' },
    { id: '02-twobills', w: { two: true }, by: (c) => [by80(c), by80(c, 'b88')], rule: R9.ask },
    // Its event carries account 1111, which rules b77 (7715) out: the receipt is bill88's.
    { id: '02-otheracct', w: { bindings: [binding80(), binding80({ bindingId: 'b88', billId: 'bill88', accountSuffix: '1111', statementSeen: false })] },
      by: (c) => [by80({ ...c, identifiers: [] }), by80({ ...c, identifiers: suffix80('1111') }, 'b88')], rule: R9.auto },
    { id: '02-spam', w: {}, by: (c) => [by80(c)], rule: 'R2.spam', spam: true },
  ];
  const world81 = (row: Row81): DecideInput => row.id !== '02-otheracct' ? world80(row.w)
    : { ...world80(row.w), host: world80({ two: true }).host };
  it.each(receipts)('[C18-10z3 (2), (5)] $id: a receipt the engine would not act on does not end the return\'s alert', (row) => {
    const place = row.spam ? { location: 'spam' as const } : {};
    for (const on of dates) for (const reading of FOUR) {
      if (on === oct(24) && one(reading)) continue;   // pinned below
      const got = pair80(world81(row), reading, { claim: R80(), by: row.by(R80()), ...place }, { claim: X80(on), ...place });
      expect({ on, reading, rule: got.r.ruleId }).toEqual({ on, reading, rule: row.rule });
      expectAlertL(got.x);
      expect([ledger4(got.w, K80), ended79(got.w)]).toEqual([open, []]);
      if (row.id === '02-twobills') expect([only(got.r.cards).kind, ledger4(got.w, M88)]).toEqual(['two_bills', open]);
      if (row.id === '02-otheracct') expect([got.r.occurrence, ledger4(got.w, M88)]).toEqual([M88, paid]);
    }
  });
  it.each(receipts)('[S-81 @10-24] X43, present behavior as before this repair: $id in one email still ends the alert', (row) => {
    const place = row.spam ? { location: 'spam' as const } : {};
    for (const reading of ['OE01', 'OE10'] as const) {
      const got = pair80(world81(row), reading, { claim: R80(), by: row.by(R80()), ...place }, { claim: X80(oct(24)), ...place });
      expect([got.r.ruleId, got.x.ruleId, ledger4(got.w, K80)]).toEqual([row.rule, R6.same, open]);
      if (row.id === '02-otheracct') expect(ledger4(got.w, M88)).toEqual(paid);
    }
  });

  const unaccepted: World80 = { bindings: b78({ signingDomains: other }) }, unacceptedReceipt = { claim: R80(), by: [by80(R80(), 'b78')] };
  it('[C18-10z3 (2)] 02-unaccepted: the acted-on return keeps the receipt as evidence up to Oct 25, whatever its signature', () => {
    for (const on of dates) for (const reading of ['OE01', 'OE10', 'XF'] as const) {
      if (on === oct(24) && one(reading)) continue;   // pinned below
      const got = pair80(world80(unaccepted), reading, unacceptedReceipt, { claim: X80(on) }, { record: 'end' }), tied = on !== oct(26);
      expect({ on, reading, rule: got.r.ruleId }).toEqual({ on, reading, rule: tied ? R9.kept : R9.ask });
      expectAlertL(got.x);
      expect([ledger4(got.open, K80), ledger4(got.w, K80)]).toEqual([open, tied ? open : paid]);
    }
    for (const on of dates) for (const record of ['now', undefined] as const) {
      const got = pair80(world80(unaccepted), 'RF', unacceptedReceipt, { claim: X80(on) }, record === undefined ? {} : { record }), ends = record === 'now' && on !== oct(26);
      expect(got.r.ruleId).toBe(R9.ask);
      if (ends) expect(told79(got.x)).toEqual([R6.reopen, K80]);
      else expectAlertL(got.x);
      // A Record made after the return was read is not pinned (REVIEW-B 4.3).
      expect({ on, record, k: ledger4(got.w, K80) }).toEqual({ on, record, k: record === undefined || ends ? open : paid });
    }
  });
  it('[S-81 @10-24] X43, present behavior as before this repair: 02-unaccepted in one email', () => {
    for (const reading of ['OE01', 'OE10'] as const) {
      const got = pair80(world80(unaccepted), reading, unacceptedReceipt, { claim: X80(oct(24)) });
      expect([got.r.ruleId, got.x.ruleId, ledger4(got.w, K80)]).toEqual([R9.kept, R6.same, open]);
    }
  });

  it('[C18-10z3 (3)] 03-unsigned: the receipt asks and the return is reviewed', () => {
    for (const on of dates) for (const reading of FOUR) for (const record of ['now', 'end'] as const) {
      if (on === oct(24) && one(reading)) continue;   // pinned below
      const got = pair80(world80(), reading, { claim: R80(), verdict: unsigned }, { claim: X80(on), verdict: unsigned }, { record });
      expect({ on, reading, said: [got.r.ruleId, got.x.ruleId] }).toEqual({ on, reading, said: [R9.ask, 'R5.review'] });
      expect([got.x.changes, ledger4(got.w, K80)]).toEqual([[], paid]);
      if (reading !== 'RF' || record === 'end') expect(ledger4(got.open, K80)).toEqual(open);
    }
  });
  it('[S-81 @10-24] X43, present behavior as before this repair: 03-unsigned in one email asks nothing', () => {
    for (const reading of ['OE01', 'OE10'] as const) {
      const got = pair80(world80(), reading, { claim: R80(), verdict: unsigned }, { claim: X80(oct(24)), verdict: unsigned });
      expect([got.r.ruleId, got.x.ruleId, ledger4(got.w, K80)]).toEqual([R9.kept, 'R5.review', open]);
    }
  });

  const template = (templateDigest: string): ClaimView['amounts'][number] => ({ amountCents: 10000, currency: 'usd', meaning: 'paid', source: 'template', templateDigest });
  const acting: { id: string; w: World80; r?: string; x?: (c: ClaimView) => EngineEvent['interpretations'] }[] = [
    { id: '04-one', w: {} }, { id: '04-two', w: { bindings: b78() }, x: (c) => [by80(c, 'b78')] },
    { id: '04-probation', w: { bindings: b78({ probation: true }) }, r: 'b78' },
    { id: '04-second', w: { bindings: earlier }, x: (c) => [by80(c), by80(c, 'b77', 0)] },
    // The same facts read another way (S-81-C18 (b)): still one return, so still a lone pair.
    { id: '04-locator', w: { bindings: [binding80(), binding80({ revision: 0, current: false, amountLocator: 'loc-77-old' })] },
      x: (c) => [by80(c), by80({ ...c, amounts: [loc(10000, 'paid', 'loc-77-old')] }, 'b77', 0)] },
    { id: '04-template', w: { bindings: earlier }, x: (c) => [by80(c), by80({ ...c, amounts: [template('tpl-77-old')] }, 'b77', 0)] },
    { id: '04-digest', w: { bindings: earlier }, x: (c) => [by80({ ...c, amounts: [template('tpl-77-new')] }), by80({ ...c, amounts: [template('tpl-77-old')] }, 'b77', 0)] },
  ];
  it.each(acting)('[C18-10z3 (4), (5)] $id: the engine acts on both', ({ w, r = 'b77', x = (c) => [by80(c)] }) => {
    for (const on of dates.slice(1)) for (const reading of FOUR) {
      const got = pair80(world80(w), reading, { claim: R80(), by: [by80(R80(), r)] }, { claim: X80(on), by: x(X80(on)) }), tied = on === oct(25);
      expect({ on, reading, said: [got.r.ruleId, got.x.ruleId] }).toEqual({ on, reading, said: reading === 'RF' ? [R9.auto, tied ? R6.reopen : R6.alert]
        : [tied ? R9.kept : R9.auto, tied && one(reading) ? R6.same : R6.alert] });
      expect(ledger4(got.w, K80)).toEqual(tied ? open : paid);
      expect(hundred80(got.w)).toEqual(!tied ? [['accepted', undefined]] : reading === 'RF' ? [['failed', on]] : []);
      expect(got.x.inputs.context.eventKey).toMatch(/:returned$/);
      // Supply order never decides which claims are acted on.
      if (one(reading)) decideVariants({ ...world80(w), events: reading === 'OE01' ? [ev(0, by80(R80(), r)), ev(1, ...x(X80(on)))] : [ev(0, ...x(X80(on))), ev(1, by80(R80(), r))] });
    }
  });

  it.each([
    ['01-twobills, the receipt', returns[5]!, 'received', R9.auto, R9.kept], ['02-twobills, the return', receipts[3]!, 'returned', R6.alert, R6.same],
    ['02-otheracct, the return', receipts[4]!, 'returned', R6.alert, R6.same],
  ] as const)('[C18-10z3 (5)] %s: replays because its other event is stored whole', (_label, row, kind, rule, wrong) => {
    const mine = kind === 'received', r = mine ? [by80(R80())] : row.by(R80()), x = mine ? row.by(X80(oct(25))) : [by80(X80(oct(25)))];
    const q: DecideInput = { ...world81(row), events: [ev(0, ...r), ev(1, ...x)], now: { device: at(oct(25)), anchored: { at: at(oct(25)), source: 'google_date', skewMs: 0 } } };
    const p = decide(q)[mine ? 1 : 0]!, others = p.inputs.context.otherEvents;
    expect(p.ruleId).toBe(rule);
    expect(only(others).interpretations.map((i) => i.binding.bindingId)).toEqual(['b77', 'b88']);
    const focal = others.map((e) => ({ ...e, interpretations: e.interpretations.filter((i) => i.binding.bindingId === 'b77') }));
    // With only the focal bill's reading kept, the other event would look like one owner's claim the engine acts on.
    expect(replay(q.observation.verdict, { ...p.inputs, context: { ...p.inputs.context, otherEvents: focal } }).ruleId).toBe(wrong);
  });

  it('[C18-10z3 (6)] resolveOwner without `acts` keeps the ordinary end between two claims of one email, not for a stored payment', () => {
    const w = canonicalState(world80()), calendar = bankingCalendar(world80().calendar);
    for (const day of [24, 25]) {
      const email = [ev(0, by80(R80())), ev(1, by80(X80(oct(day))))];
      const read = (n: number) => resolveEvent({ event: email[n]!, state: w, calendar, email });
      expect(read(1)).toMatchObject({ kind: 'single', res: day === 24 ? { link: 'same_email' } : { link: 'none', occurrence: L80 } });
      expect(read(0)).toMatchObject({ kind: 'single', res: { relation: day === 24 ? 'failed_on_or_before' : 'new', occurrence: K80 } });
      const owner = resolveOwner({ event: email[0]!, state: w, calendar, email });
      expect(owner).toMatchObject({ kind: 'owner', occurrence: K80 });
      if (day === 25) expect(resolveOwner({ event: email[1]!, state: w, calendar, email })).toMatchObject({ kind: 'owner', occurrence: L80 });
    }
    const stored = email80(world80(), 'e100', 10000, oct(10), { source: 'reported' });
    expect(resolveOwner({ event: ev(0, by80(X80(oct(25)))), state: stored, calendar })).toEqual({ kind: 'existing_attempt', attemptId: 'e100' });
  });

  it.each(['email', 'entry'])('[C18-10z3 (7)] 07-%s: a return of a recorded Sep 20 payment does not also stop the new receipt', (form) => {
    // Sep 20 ends Oct 25 (Nov 15 - 21, also + 35).
    const base = form === 'email' ? email80(world80(), 'e0', 10000, '2026-09-20')
      : world80({ rows: [row80(K80, 10000, [entry80('h0', 10000, '2026-09-20', 'settled')]), row80(L80, 10000)] });
    const old = (form === 'email' ? 'e0 ' : 'h0 '), both: [number, number, boolean] = [0, 20000, true];
    // November's statement of Oct 20 came when October had 20000 on record, 10000 beyond its bill. The return leaves that
    // 10000 on October (0 owed) or shows it gone (10000 owed).
    const either = [[0, 10000], [10000, 10000, false]];
    for (const on of dates) for (const reading of FOUR) for (const record of ['now', 'end'] as const) {
      const got = pair80(base, reading, { claim: R80() }, { claim: X80(on) }, { record });
      const tied = on !== oct(26), late = reading === 'RF' && record === 'end', where = { on, reading, record };
      if (on === oct(24) && one(reading)) continue;   // pinned below
      if (!tied) {
        expect({ ...where, rule: got.r.ruleId }).toEqual({ ...where, rule: R9.ask });
        expectAlertL(got.x);
        expect([ledger4(got.open, K80)[0], ledger4(got.w, K80)]).toEqual([0, both]);
      } else if (reading !== 'RF') {
        expect({ ...where, said: [got.r.ruleId, told79(got.x)] }).toEqual({ ...where, said: [R9.auto, [R6.reopen, K80]] });
        expect([range4(got.w, K80), ledger4(got.w, K80)]).toEqual(either);
        expectBalanceCheck(got.r, K80, 0, 10000);
        expect(got.r.effects.map((e) => [e.event, e.priority])).toContainEqual(['payment_needs_review', 'medium']);
      } else {
        // Read first, the receipt asks beside the old payment. Unanswered, the return ends that payment; recorded, both fit.
        expect({ ...where, said: [got.r.ruleId, got.x.ruleId] }).toEqual({ ...where, said: [R9.ask, late ? R6.reopen : 'R6.several'] });
        if (late) expect(ledger4(got.open, K80)).toEqual(open);
        expect([range4(got.w, K80), ledger4(got.w, K80)]).toEqual(late ? either : [[0, 0], both]);
        if (late) expect(only(balanceQuestion(got.open, got.w, 'bill77'))).toMatchObject({ occurrence: K80, atLeastCents: 0, remainingCents: 10000 });
      }
      if (got.r.ruleId === R9.ask) expect(only(got.r.cards).kind).toBe(form === 'email' ? 'another_payment_email' : 'receipt_differs');
      expect(ended79(got.w)).toEqual(got.x.ruleId === R6.reopen ? [old + on] : []);
    }
    for (const reading of ['OE01', 'OE10'] as const) {
      // X48 and X43, present behavior: the return ends the old payment, and within the ordinary end it also stops the new
      // receipt, as before this repair.
      const got = pair80(base, reading, { claim: R80() }, { claim: X80(oct(24)) });
      expect([got.r.ruleId, told79(got.x), ledger4(got.w, K80), ended79(got.w)]).toEqual([R9.kept, [R6.reopen, K80], open, [old + oct(24)]]);
    }
  });

  it.each(['email', 'entry'])('[C18-10z3 (8)] 08-%s: a recorded payment\'s own receipt does not end the alert', (form) => {
    // Sep 19 ends Oct 24 (+35), so the return fits nothing. The receipt of Sep 24 is that payment's, within 5 days.
    const cycles = [november80(oct(12))];
    const base = form === 'email' ? email80(world80({ cycles }), 'e0', 10000, '2026-09-19')
      : world80({ cycles, rows: [row80(K80, 10000, [entry80('h0', 10000, '2026-09-19', 'settled')]), row80(L80, 10000)] });
    for (const on of dates.slice(1)) for (const reading of FOUR) {
      const got = pair80(base, reading, { claim: R80('2026-09-24') }, { claim: X80(on) });
      expectAlertL(got.x);
      // A reported failure is read before the user's entries (A21 (2), A31 (2)), and after a recorded email payment.
      const kept = form === 'entry' && on === oct(25) && reading !== 'RF';
      expect({ on, reading, rule: got.r.ruleId }).toEqual({ on, reading, rule: kept ? R9.kept : form === 'email' ? 'R9.same_payment' : 'R9.user_payment' });
      expect([ledger4(got.w, K80), ended79(got.w)]).toEqual([paid, []]);
      expect(got.w.overlays.map((o) => [o.paymentId, o.status])).toEqual(form === 'entry' && !kept ? [['h0', 'confirmed']] : []);
      expect(got.w.attempts.map((a) => a.lifecycle)).toEqual(form === 'email' ? ['accepted'] : []);
    }
  });

  it.each([20, 25])('[C18-10z3 (9)] 09-spam-%i: a verified return found in spam', (day) => {
    for (const reading of ['RF', 'XF'] as const) {
      const got = pair80(world80(), reading, { claim: R80() }, { claim: X80(oct(day)), location: 'spam' });
      expect([got.r.ruleId, got.x.ruleId, ledger4(got.w, K80)]).toEqual([...(reading === 'RF' ? [R9.auto, R6.reopen] : [R9.kept, R6.alert]), open]);
    }
  });

  it.each([20, 25])('[C18-10z3 (10)] 10-second-%i: a second, different email of the receipt', (day) => {
    const x = X80(oct(day)), second = { events: [ev(0, by80(R80(oct(11))))], sent: oct(11) };
    for (const events of [[ev(0, by80(R80())), ev(1, by80(x))], [ev(0, by80(x)), ev(1, by80(R80()))]]) {
      const both = { events, sent: oct(day) };
      const first = letters80(world80(), oct(day), [both, second]);
      // The return is supplied although it was decided R6.same_email.
      expect(first.said.map((ps) => ps.map((p) => p.ruleId))).toEqual([[R6.same, R9.kept], [R9.kept]]);
      expect([ledger4(first.w, K80), first.w.attempts]).toEqual([open, []]);
      const last = letters80(world80(), oct(day), [second, both]);
      expect(last.said.map((ps) => ps.map((p) => p.ruleId))).toEqual([[R9.auto], [R6.reopen, R9.kept]]);
      expect([ledger4(last.w, K80), last.w.attempts.map((a) => a.endedOn)]).toEqual([open, [oct(day)]]);
    }
  });

  it('[C18-10z3 (11)] an unsigned receipt and a verified return', () => {
    const r = { claim: R80(), verdict: unsigned }, x = { claim: X80(oct(25)) };
    const known = pair80(world80(), 'XF', r, x);
    expectAlertL(known.x);
    expect([known.r.ruleId, ledger4(known.w, K80)]).toEqual([R9.kept, open]);
    const answered = pair80(world80(), 'RF', r, x, { record: 'now' });
    expect([answered.r.ruleId, told79(answered.x), ledger4(answered.w, K80)]).toEqual([R9.ask, [R6.reopen, K80], open]);
    const unanswered = pair80(world80(), 'RF', r, x);
    expectAlertL(unanswered.x);
    expect([unanswered.r.ruleId, ledger4(unanswered.w, K80)]).toEqual([R9.ask, open]);
  });

  const SCH = { scheduleId: 'SCH-77' };
  const notice = { ...claim('scheduled', [loc(10000, 'scheduled', 'loc-77')], oct(14), { identifiers: suffix80() }), ...SCH };
  const cancel = X80(oct(9), { kind: 'cancelled', ...SCH });
  const schedules: { id: string; w: World80; two?: true; rule: string }[] = [
    { id: 'current', w: {}, rule: R6.alert }, { id: 'probation', w: { bindings: [binding80({ probation: true })] }, rule: 'R5.review' },
    { id: 'twobills', w: { two: true }, two: true, rule: 'R6.several' },
  ];
  const cancelledBy = (two?: true) => two ? [by80(cancel), by80(cancel, 'b88')] : [by80(cancel)];
  it.each(schedules)('[C18-10z3 (12)] 12-$id: a notice and an earlier or later cancellation', ({ id, w, two, rule }) => {
    const s = { events: [ev(0, by80(notice))], sent: oct(8) }, q = { events: [ev(0, ...cancelledBy(two))], sent: oct(9) }, current = id === 'current';
    const first = letters80(world80(w), oct(9), [q, s]), [pq, ps] = first.said.map((x) => only(x));
    // Only the current sender's cancellation, off probation, is supplied to the notice read after it.
    expect([pq!.ruleId, pq!.changes, ps!.ruleId]).toEqual([rule, [], current ? 'R8.notice' : 'R8.pending']);
    if (current) expect(pq!.occurrence).toBe(K80);
    expect(ps!.changes.some((c) => c.kind === 'set_hold')).toBe(!current);
    expect(ledger4(first.w, K80)).toEqual(open);

    const held = letters80(world80(w), oct(9), [s]);
    expect(only(only(held.said))).toMatchObject({ ruleId: 'R8.pending', changes: expect.arrayContaining([expect.objectContaining({ kind: 'set_hold', scheduledOn: oct(14) })]) });
    // S4 writes the hold's instants; any instant stands for it here.
    const holding = { ...held.w, cycles: [...held.w.cycles.filter((c) => c.occurrence !== K80), cycle(K80, { holdEndsAt: at(oct(20)) })] };
    const last = letters80(holding, oct(10), [q]);
    expect(only(only(last.said)).ruleId).toBe(rule);
    expect(cs4(last.w, K80).holdEndsAt).toBe(current ? undefined : at(oct(20)));
    expect([ended79(last.w).length, only(last.w.attempts).lifecycle, ledger4(last.w, K80)]).toEqual([current ? 1 : 0, current ? 'cancelled' : 'scheduled', open]);
  });
  it.each(schedules)('[C18-10z3 (13)] 13-sched-$id: in one email every claim counts for "still current", acted on or not', ({ id, w, two, rule }) => {
    for (const events of [[ev(0, by80(notice)), ev(1, ...cancelledBy(two))], [ev(0, ...cancelledBy(two)), ev(1, by80(notice))]]) {
      const { said, w: end } = letters80(world80(w), oct(9), [{ events, sent: oct(9) }]);
      expect(only(said).map((p) => [p.ruleId, p.changes])).toEqual([[id === 'current' ? R6.same : rule, []], ['R8.notice', []]]);
      expect([ledger4(end, K80), end.attempts]).toEqual([open, []]);
    }
  });

  it.each([25, 26])('[C18-10z3 (13)] 13-%i: two receipts and the return of one', (day) => {
    const w = world80({ rows: [row80(K80, 5000), row80(L80, 10000)] }), r50 = R80(oct(10), {}, 5000), r = R80(), x = X80(oct(day));
    const check = (ps: readonly DecisionProposal[], end: DecideInput, together: boolean): void => {
      const of = (kind: string, cents: number) => ps.find((p) => { const { claimKind, interpretations } = p.inputs.context;
        return claimKind === kind && interpretations[0]!.claims.find((c) => c.kind === kind)!.amounts[0]!.amountCents === cents; })!;
      expectAlertL(of('returned', 10000));
      // In one email two receipts are no lone pair: both sides use Oct 24 (S-81-C18 (a)). Read alone, the return reaches Oct 25.
      expect([of('received', 5000).ruleId, of('received', 10000).ruleId]).toEqual([R9.auto, !together && day === 25 ? R9.kept : R9.ask]);
      expect([ledger4(end, K80), end.attempts.map((a) => a.amountCents)]).toEqual([[0, 5000, true], [5000]]);
    };
    // Three events; then the return and its own receipt in one interpretation, beside the other receipt's event (RULING-B).
    const pair = interp('b77', [r, x]), singly = (claims: ClaimView[]) => claims.map((c, n) => ev(n, by80(c)));
    for (const events of [...orders79([r50, r, x]).map(singly), [ev(0, pair), ev(1, by80(r50))], [ev(0, by80(r50)), ev(1, pair)]]) {
      const { said, w: end } = letters80(w, oct(day), [{ events, sent: oct(day) }]);
      check(only(said), end, true);
    }
    for (const claims of [[x, r50, r], [x, r, r50]]) {
      const { said, w: end } = letters80(w, oct(day), claims.map((c) => ({ events: [ev(0, by80(c))], sent: c.effectiveDate })));
      check(said.flat(), end, false);
    }
    // Both receipts in one interpretation repeat a decision key: the seam refuses it (C8; C18-8a). The scenario settles only
    // the refusal; the reason code is the engine's own.
    expect(() => decide(deepFreeze({ ...w, events: [ev(0, interp('b77', [r50, r, x]))] }))).toThrow('repeated_key');
  });

  const SEP19 = '2026-09-19', SEP20 = '2026-09-20';
  interface Row14 { id: string; j: HostOccurrence; stored?: (w: DecideInput) => DecideInput; skipped?: true; r?: Partial<ClaimView>; entries?: string[]; emails?: string[]; owes: [number, number] }
  const beside14: Row14[] = [
    { id: 'email', j: row80(J80, 10000), stored: (w) => email80(w, 'e0', 10000, SEP19, {}, J80), emails: ['e0'], owes: [0, 10000] },
    { id: 'entry', j: row80(J80, 10000, [entry80('h0', 10000, SEP19, 'settled')]), entries: ['h0'], owes: [0, 10000] },
    { id: 'twoemail', j: row80(J80, 20000), stored: (w) => email80(email80(w, 'e0', 10000, SEP19, {}, J80), 'e1', 10000, SEP20, {}, J80), emails: ['e0', 'e1'], owes: [0, 10000] },
    { id: 'twoentry', j: row80(J80, 20000, [entry80('h0', 10000, SEP19, 'partial'), entry80('h1', 10000, SEP20, 'settled')]), entries: ['h0', 'h1'], owes: [0, 10000] },
    { id: 'undone', j: row80(J80, 10000), stored: (w) => email80(w, 'e0', 10000, SEP19, { lifecycle: 'withdrawn', withdrawnBy: 'undo' }, J80, at(SEP20)), skipped: true, owes: [10000, 0] },
    { id: 'number', j: row80(J80, 9000), stored: (w) => email80(w, 'e0', 9000, SEP19, { confirmationNumber: 'CONF-14' }, J80), r: { confirmationNumber: 'CONF-14' }, owes: [0, 10000] },
    { id: 'scheduled', j: row80(J80, 15000), stored: (w) => email80(email80(w, 'e50', 5000, '2026-09-10', {}, J80), 's100', 10000, '2026-09-18',
      { source: 'scheduled', lifecycle: 'scheduled', scheduleId: 'SCH-14', noticeSentAt: '2026-09-10T13:00:00.000Z' }, J80), owes: [10000, 10000] },
  ];
  it.each(beside14)('[C18-10z3 (14)] 14-$id: a receipt that fits a recorded payment by any route is about that payment', ({ id, j, stored = (w) => w, skipped, r = {}, entries, emails, owes }) => {
    const base = stored(world80({ rows: [j, row80(K80, 10000), row80(L80, 10000)], cycles: [november80(oct(12)), ...(skipped ? [cycle(K80, { closedBy: 'skipped' })] : [])] }));
    const before = [J80, K80].map((key) => ledger4(base, key));
    expect(before.map((l) => l[0])).toEqual(owes);
    for (const on of dates.slice(1)) for (const reading of FOUR) {
      const got = pair80(base, reading, { claim: R80('2026-09-24', r) }, { claim: X80(on) });
      expectAlertL(got.x);
      // The return explains the receipt up to Oct 25 on K. An entry is read after a reported failure, an email payment before.
      const kept = entries !== undefined && on === oct(25) && reading !== 'RF';
      expect({ id, on, reading, rule: got.r.ruleId }).toEqual({ id, on, reading, rule: kept ? R9.kept : R9.ask });
      if (!kept && entries !== undefined) expect(only(got.r.cards).payments).toEqual(entries);
      if (!kept && emails !== undefined) expect(only(got.r.cards).attempts).toEqual(emails.map((e) => ({ id: e })));
      expect([J80, K80].map((key) => ledger4(got.w, key))).toEqual(before);
      expect(got.w.attempts).toEqual(base.attempts);
    }
  });
});

// S-82: one email with several receipts or corrections, October's (K) $100 unless said and November's (L) statement of Oct 12
// unless said. Ends of a mark, ordinary and then correction (the later of the ordinary one and Nov 15 - 21 = Oct 25, within
// 35 days): Oct 1, Oct 15 (+14); Oct 3, Oct 17; Oct 6, Oct 20; Oct 8, Oct 22; Oct 10, Oct 24. REVIEW-C18-R4-C and
// RULING-C18-R4-C govern the figures; where they settle no order between two receipts, only the pair of answers is asserted.
type Parts82 = Readonly<Record<string, ClaimView | { readonly claim: ClaimView; readonly by: EngineEvent['interpretations'] }>>;
type Ledger82 = [remaining: number, counted: number, settled: boolean];
/** What a decision told the user: its rule, the cycle an alert, reopening or new payment is on, and each card with its cycles. */
type Want82 = Readonly<Record<string, string | RegExp | readonly string[]>>;
const letter82: Readonly<Record<string, string>> = { [J80]: 'J', [K80]: 'K', [L80]: 'L' };
const cyclesOf82 = (keys: readonly string[]): string => keys.map((k) => letter82[k]).join('');
function told82(p: DecisionProposal): string {
  const where = [R6.alert, R6.reopen, R9.auto].includes(p.ruleId) && p.occurrence !== null ? [cyclesOf82([p.occurrence])] : [];
  return [p.ruleId, ...where, ...p.cards.filter((c) => c.kind !== 'payment_row').map((c) => `${cyclesOf82(c.occurrences)}:${c.kind}`)].join(' ');
}
const claimOf82 = (part: Parts82[string]): ClaimView => 'claim' in part ? part.claim : part;
const by82 = (part: Parts82[string]): EngineEvent['interpretations'] => 'claim' in part ? part.by : [by80(part)];

interface Mail82 { readonly verdict?: Mail79['verdict']; readonly on?: string; readonly sent?: string; readonly layout?: readonly (readonly string[])[] }
/** One email holding the named claims, each its own event unless `layout` groups them in one interpretation, in every index order. */
function email82(w0: DecideInput, parts: Parts82, o: Mail82, check: (said: Record<string, DecisionProposal>, w: DecideInput) => void): void {
  const dates = Object.values(parts).map(claimOf82).filter((c) => c.kind !== 'scheduled').map((c) => c.effectiveDate).sort();
  const sent = o.sent ?? dates[dates.length - 1]!;
  for (const order of orders79(o.layout ?? Object.keys(parts).map((name) => [name]))) {
    const events = order.map((names, n) => ev(n, ...(names.length === 1 ? by82(parts[names[0]!]!) : [interp('b77', names.map((name) => claimOf82(parts[name]!)))])));
    const { said, w } = letters80(w0, o.on ?? sent, [{ events, sent, ...(o.verdict ? { verdict: o.verdict } : {}) }]), ps = only(said);
    expect(ps).toHaveLength(Object.keys(parts).length);
    check(Object.fromEntries(order.flatMap((names, n) => names.map((name) => [name, ps.find((p) => p.inputs.context.eventIndex === n &&
      (names.length === 1 || p.inputs.context.claimKind === claimOf82(parts[name]!).kind))!]))), w);
  }
}
/** Each decision by its claim's name; `A|B` names two whose answers no rule orders. An alert that ties nothing changes nothing. */
function expectTold82(said: Record<string, DecisionProposal>, want: Want82): void {
  expect(Object.keys(want).flatMap((name) => name.split('|')).sort()).toEqual(Object.keys(said).sort());
  for (const [name, answer] of Object.entries(want)) {
    const told = name.split('|').map((n) => told82(said[n]!)).sort();
    if (Array.isArray(answer)) expect({ name, told }).toEqual({ name, told: answer.slice().sort() });
    else expect({ name, told: told[0] }).toEqual({ name, told: answer instanceof RegExp ? expect.stringMatching(answer) : answer });
  }
}
const payments82 = (s: EngineState): string[] => s.attempts.map((a) => [a.amountCents, a.effectiveDate.slice(5), a.lifecycle, a.endedOn?.slice(5)].filter((x) => x !== undefined).join(' '));

const F80 = (on: string, over: Partial<ClaimView> = {}, cents = 10000): ClaimView => X80(on, { kind: 'failed', ...over }, cents);
const Q80 = (on: string, cents = 10000): ClaimView => X80(on, { kind: 'cancelled' }, cents);
const N80 = (on: string, over: Partial<ClaimView> = {}): ClaimView => ({ ...claim('scheduled', [loc(10000, 'scheduled', 'loc-77')], on, { identifiers: suffix80() }), ...over });
const C82 = (confirmationNumber: string) => ({ confirmationNumber }), S82 = (scheduleId: string) => ({ scheduleId });
const revision0 = [binding80(), binding80({ revision: 0, current: false })];
/** October owing `owed`; `statement` is November's date, or none; the rest as `world80`. */
function world82(o: World80 & { owed?: number; statement?: string | null; october?: Partial<CycleState>; september?: HostOccurrence; october0?: HostOccurrence } = {}): DecideInput {
  const { owed = 10000, statement = oct(12), october, september, october0, ...rest } = o;
  return world80({ rows: [...(september ? [september] : []), october0 ?? row80(K80, owed), row80(L80, 10000)],
    cycles: [...(october ? [cycle(K80, october)] : []), ...(statement === null ? [] : [november80(statement)])], ...rest });
}
const same82 = R6.same, alertL = 'R6.open.alert L', alertK = 'R6.open.alert K', reopenK = 'R6.failed.reopen K', autoK = 'R9.auto K', attach = 'R9.same_payment';
const partial = 'R9.ask K:partial', another = 'R9.ask K:another_payment_email', afterReturn = 'R9.ask K:receipt_after_return', asks = /^R9\.ask/;

describe('[logic] synthetic S-82 only a lone pair takes the later end (C18-10z4)', () => {
  const both = (on: string, ...marks: [number, number]): Parts82 => ({ R1: R80(oct(marks[0])), R2: R80(oct(marks[1])), X: X80(on) });
  // Pins of what stands, not of what is intended. X42_NEW marks the rows the later end of this repair changed (Residual Risks).
  const X42 = '; X42, present behavior as before this repair', X43 = '; X43, present behavior as before this repair';
  const X42_NEW = 'X42, present behavior, changed by this repair';
  interface Row82 { id: string; w?: DecideInput; parts: Parts82; want: Want82; k: Ledger82; paid?: string | RegExp; j?: Ledger82; o?: Mail82; note?: string }
  const none = (owed = 10000): Ledger82 => [owed, 0, false], settled: Ledger82 = [0, 10000, true];
  const oneOf = [autoK, another], evidence = [autoK, attach];
  const september = email80(world82({ september: row80(J80, 7000) }), 'e0', 7000, '2026-09-10', C82('S0'), J80);
  const own = (owed: number) => ({ owed, october: { statementDate: '2026-09-12', expected: expected4(owed) } });
  const due: ClaimView = { ...R80(), amounts: [loc(10000, 'due', 'loc-77')] }, blank: ClaimView = { ...R80(), amounts: [] };
  const at20 = { statement: oct(20) }, five = { ...at20, owed: 5000 };
  const pair = (r1: ClaimView, r2: ClaimView, day: number): Parts82 => ({ R1: r1, R2: r2, X: X80(oct(day)) });
  const rows: Row82[] = [
    { id: '01@10-20', w: world82({ owed: 20000 }), parts: both(oct(20), 1, 8), want: { R1: partial, R2: R9.kept, X: same82 }, k: none(20000) },
    ...[23, 25].map((d): Row82 => ({ id: `01@10-${d}`, w: world82({ owed: 20000 }), parts: both(oct(d), 1, 8), want: { R1: partial, R2: partial, X: alertL }, k: none(20000) })),
    { id: '02@10-20', parts: both(oct(20), 1, 8), want: { R1: autoK, R2: R9.kept, X: same82 }, k: settled, paid: '10000 10-01 accepted' },
    ...[23, 25].map((d): Row82 => ({ id: `02@10-${d}`, parts: both(oct(d), 1, 8), want: { 'R1|R2': oneOf, X: alertL }, k: settled, paid: /^10000 10-0[18] accepted$/ })),
    { id: '03a@10-20', w: world82({ owed: 20000 }), parts: both(oct(20), 3, 8), want: { R1: partial, R2: R9.kept, X: same82 }, k: none(20000) },
    { id: '03a@10-25', w: world82({ owed: 20000 }), parts: both(oct(25), 3, 8), want: { R1: partial, R2: partial, X: alertL }, k: none(20000) },
    // The Oct 8 receipt is the Oct 3 payment's evidence, or the return's, by which is decided first.
    ...[18, 20, 22].map((d): Row82 => ({ id: `03b@10-${d}`, note: X43, parts: both(oct(d), 3, 8), want: { R1: autoK, R2: /^R9\.(same_payment|kept_as_evidence)$/, X: same82 }, k: settled, paid: '10000 10-03 accepted' })),
    { id: '03b@10-25', note: X42, parts: both(oct(25), 3, 8), want: { 'R1|R2': evidence, X: alertL }, k: settled, paid: /^10000 10-0[38] accepted$/ },
    { id: '04-plain', w: world82({ owed: 20000 }), parts: { R1: R80(oct(6), C82('C1')), R2: R80(oct(8), C82('C2')), X: X80(oct(25)) }, want: { R1: partial, R2: partial, X: alertL }, k: none(20000) },
    { id: '04-numbered', w: world82({ owed: 20000 }), parts: { R1: R80(oct(6), C82('C1')), R2: R80(oct(8), C82('C2')), X: X80(oct(25), C82('C1')) }, want: { R1: R9.kept, R2: partial, X: same82 }, k: none(20000) },
    { id: '05@10-25', w: world82(at20), parts: { F: F80(oct(7)), R: R80(), X: X80(oct(25)) }, want: { F: alertK, R: afterReturn, X: alertL }, k: none() },
    { id: '05@10-24', note: X43, w: world82(at20), parts: { F: F80(oct(7)), R: R80(), X: X80(oct(24)) }, want: { F: alertK, R: asks, X: same82 }, k: none() },
    { id: '06', w: world82({ statement: oct(19) }), parts: { R1: R80(oct(1)), R2: R80(oct(3)), F: F80(oct(2)), X: X80(oct(22)) }, want: { R1: R9.kept, R2: afterReturn, F: same82, X: alertL }, k: none() },
    { id: '07', w: world82({ owed: 20000, bindings: revision0 }), parts: { R1: R80(oct(1)), R2: { claim: R80(oct(8)), by: [by80(R80(oct(8)), 'b77', 0)] }, X: X80(oct(25)) }, want: { R1: partial, R2: 'R4.earlier_sender', X: alertL }, k: none(20000) },
    // S-82-EXTRA rows 8 and 9: 07 with the second receipt from a paused sender, or one its account number rules out. Both
    // count. A lone pair would owe the same 20000, so the alert and the question are what tell the two apart.
    ...([['07 paused', { status: 'paused' }, 'R4.unbound'], ['07 ruled out', { accountSuffix: '1111' }, 'R9.no_owner']] as const).map(([id, over, rule]): Row82 => ({
      id, w: world82({ owed: 20000, bindings: [binding80(), binding80({ bindingId: 'b78', ...over })] }),
      parts: { R1: R80(oct(1)), R2: { claim: R80(oct(8)), by: [by80(R80(oct(8)), 'b78')] }, X: X80(oct(25)) }, want: { R1: partial, R2: rule, X: alertL }, k: none(20000),
    })),
    // October's own statement of Sep 12: Sep 19 and Sep 24 both end Oct 12, L's opening (+14 is Oct 3 and Oct 8).
    { id: '08', w: world82(own(10000)), parts: { R1: R80('2026-09-19'), R2: R80('2026-09-24'), X: X80(oct(25)) }, want: { 'R1|R2': evidence, X: alertL }, k: settled, paid: /^10000 09-(19|24) accepted$/ },
    { id: '08-higher', w: world82(own(20000)), parts: { R1: R80('2026-09-19'), R2: R80('2026-09-24'), X: X80(oct(25)) }, want: { R1: partial, R2: partial, X: alertL }, k: none(20000) },
    { id: '08-demoted', w: world82({ ...own(10000), bindings: [binding80({ demotedCyclesLeft: 2 })] }), parts: { R1: R80('2026-09-19'), R2: R80('2026-09-24'), X: X80(oct(25)) }, want: { R1: asks, R2: asks, X: alertL }, k: none() },
    // The failure of S0 ends September's payment; whether its $100 form also explains the receipt is not settled.
    { id: '09-f100', w: september, parts: { X: X80(oct(25)), F: F80(oct(5), C82('S0')), R: R80(oct(1)) }, want: { X: alertL, F: 'R6.failed.reopen J', R: /^(?!R9\.auto)/ }, k: none(), j: [7000, 0, false], paid: '7000 09-10 failed 10-05' },
    { id: '09-f70', w: september, parts: { X: X80(oct(25)), F: F80(oct(5), C82('S0'), 7000), R: R80(oct(1)) }, want: { X: alertL, F: 'R6.failed.reopen J', R: 'R9.ask JK:two_cycles' }, k: none(), j: [7000, 0, false], paid: '7000 09-10 failed 10-05' },
    { id: '10', parts: { R1: R80(oct(1), C82('C1')), R2: R80(oct(8), C82('C1')), X: X80(oct(25)) }, want: { 'R1|R2': evidence, X: alertL }, k: settled, paid: /^10000 10-0[18] accepted$/ },
    // A failure read earlier is outside the lone-pair rule: it meets both receipts by Oct 25.
    { id: '11', note: '; ' + X42_NEW, w: { ...world82({ owed: 20000 }), reportedFailures: [{ billId: 'bill77', claim: X80(oct(20)), observationId: 'obs-earlier' }] }, parts: { R1: R80(oct(1)), R2: R80(oct(8)) }, o: { on: oct(21) }, want: { R1: R9.kept, R2: R9.kept }, k: none(20000) },
    { id: '12', parts: { R: R80(), X1: X80(oct(20)), X2: X80(oct(25)) }, want: { R: R9.kept, X1: same82, X2: alertL }, k: none() },
    // A second receipt counts whatever its amount: only due, none, or another payment's.
    ...([['14-due', due], ['14-none', blank]] as const).flatMap(([id, second]): Row82[] => [
      { id: `${id}@10-25`, note: X42, w: world82(at20), parts: pair(R80(), second, 25), want: { R1: autoK, R2: asks, X: alertL }, k: settled, paid: '10000 10-10 accepted' },
      { id: `${id}@10-24`, note: X43, w: world82(at20), parts: pair(R80(), second, 24), want: { R1: R9.kept, R2: asks, X: same82 }, k: none() },
    ]),
    ...([['14-num', C82('C1')], ['14-plain', {}]] as const).flatMap(([id, number]): Row82[] => [
      { id: `${id}@10-25`, note: X42, w: world82(five), parts: pair(R80(oct(10), number), R80(oct(10), number, 5000), 25), want: { R1: asks, R2: autoK, X: alertL }, k: [0, 5000, true], paid: '5000 10-10 accepted' },
      { id: `${id}@10-24`, note: X43, w: world82(five), parts: pair(R80(oct(10), number), R80(oct(10), number, 5000), 24), want: { R1: id === '14-num' ? /^R9\.(kept_as_evidence|ask)/ : R9.kept, R2: autoK, X: same82 }, k: [0, 5000, true], paid: '5000 10-10 accepted' },
    ]),
    { id: '15', note: X42, w: world82(at20), parts: { R: R80(), X: X80(oct(25)), Q: Q80(oct(24), 4000) }, want: { R: autoK, X: alertL, Q: alertL }, k: settled, paid: '10000 10-10 accepted' },
    { id: '15-nocancel', w: world82(at20), parts: { R: R80(), X: X80(oct(25)) }, want: { R: R9.kept, X: same82 }, k: none() },
  ];
  const check82 = ({ w = world82(), parts, want, k, paid, j, o = {} }: Row82): void => email82(w, parts, o, (said, end) => {
    expectTold82(said, want);
    expect([ledger4(end, K80), ledger4(end, L80)]).toEqual([k, [8000, 0, false]]);
    if (j) expect(ledger4(end, J80)).toEqual(j);
    expect(payments82(end)).toEqual(paid === undefined ? [] : [paid instanceof RegExp ? expect.stringMatching(paid) : paid]);
    ended79(end);
  });
  it.each(rows.map((row) => ({ ...row, title: row.id + (row.note ?? '') })))('[C18-10z4] $title', (row) => check82(row));

  it('[C18-10z4 (10)] the one payment recorded carries the number both receipts name', () => {
    email82(world82(), { R1: R80(oct(1), C82('C1')), R2: R80(oct(8), C82('C1')), X: X80(oct(25)) }, {}, (_said, w) => expect(only(w.attempts).confirmationNumber).toBe('C1'));
  });

  it(`[C18-10z4 (20)] in separate emails, the return first: both receipts are kept; ${X42_NEW}`, () => {
    for (const marks of orders79([1, 8])) {
      const { said, w } = letters80(world82({ owed: 20000 }), oct(20), [X80(oct(20)), ...marks.map((d) => R80(oct(d)))].map((c) => ({ events: [ev(0, by80(c))], sent: c.effectiveDate })));
      expectAlertL(only(said[0]!));
      expect(said.slice(1).map((ps) => told82(only(ps)))).toEqual([R9.kept, R9.kept]);
      expect([ledger4(w, K80), w.attempts]).toEqual([none(20000), []]);
    }
  });

  // -------------------------------------------------------------------------------------------
  // Part 13 (C10e; 05 MN-45): a receipt of Oct 10 whose signature failed, and an unsigned one.
  const signed = verified(at(OCT1), 'billing77.example');
  const mismatch = { ...signed, class: 'failed' as const, reasonCodes: ['signature_mismatch'], verifiedSigners: [] };
  const unsigned = { ...signed, class: 'unsigned' as const, verifiedSigners: [] };
  const known = [20, 25].flatMap((day) => [
    { id: '13-rep', day, owed: 10000, stored: false }, { id: '13-rep-200', day, owed: 20000, stored: false },
    { id: '13-stored', day, owed: 10000, stored: true }, { id: '13-stored-200', day, owed: 20000, stored: true },
  ]);
  const returned = (day: number, owed: number, stored: boolean): DecideInput => stored
    ? email80(world82({ owed }), 'e100', 10000, oct(10), { source: owed === 10000 ? 'reported' : 'recorded', lifecycle: 'failed', endedOn: oct(day) }, K80, at(oct(day), '18:00:00.000'))
    : { ...world82({ owed }), reportedFailures: [{ billId: 'bill77', claim: X80(oct(day)), observationId: 'obs-earlier' }] };
  it.each(known)('[C18-10z4 (13)] $id@10-$day: a failed signature asks, saying the payment is held as returned', ({ day, owed, stored }) => {
    const base = returned(day, owed, stored);
    email82(base, { R: R80() }, { verdict: mismatch, on: oct(26) }, ({ R }, w) => {
      expect([R!.ruleId, R!.changes]).toEqual([R9.ask, []]);
      const card = only(R!.cards);
      expect(card).toMatchObject({ kind: 'receipt_after_return', actions: ['record', 'reject'], verified: false, wording: { reasonCode: 'receipt_of_returned_payment' }, occurrences: [K80] });
      expect([card.attempts, card.payments ?? []]).toEqual([stored ? [{ id: 'e100' }] : [], []]);
      expect([ledger4(w, K80), w.attempts]).toEqual([none(owed), base.attempts]);
    });
  });
  it.each(known.filter((r) => r.owed === 10000))('[C18-10z4 (13)] 13u: an unsigned receipt is kept ($id@10-$day)', ({ day, owed, stored }) => {
    const base = returned(day, owed, stored);
    email82(base, { R: R80() }, { verdict: unsigned, on: oct(26) }, ({ R }, w) => {
      expect([told82(R!), ledger4(w, K80), w.attempts]).toEqual([R9.kept, none(), base.attempts]);
    });
  });
  it('[C18-10z4 (13)] S-82-EXTRA row 10: the user\'s entry failed, and the card names it', () => {
    // The entry of Oct 10 failed Oct 20 counts nothing, so October owes the whole 10000; the receipt is on or before the failure.
    const base: DecideInput = { ...world82({ october0: row80(K80, 10000, [entry80('h0', 10000, oct(10), 'settled')]) }),
      overlays: [{ id: 'o1', billId: 'bill77', paymentId: 'h0', status: 'failed', failedOn: oct(20), evidenceIds: ['seed-o1'], decisionId: null }] };
    email82(base, { R: R80() }, { verdict: mismatch, on: oct(26) }, ({ R }, w) => {
      expect([R!.ruleId, R!.outcome, R!.changes]).toEqual([R9.ask, 'ask', []]);
      const card = only(R!.cards);
      expect(card).toMatchObject({ kind: 'receipt_after_return', actions: ['record', 'reject'], priority: 'medium', verified: false, wording: { reasonCode: 'receipt_of_returned_payment' }, payments: ['h0'] });
      expect(card.attempts ?? []).toEqual([]);
      expect([ledger4(w, K80), ledger4(w, L80), w.attempts, w.allocations, w.overlays]).toEqual([none(), [8000, 0, false], [], [], base.overlays]);
    });
  });
  const alone = [20, 25].flatMap((day) => [
    { id: '13-one', day, w: world82(), card: 'K:ask', k: none(), names: undefined, code: 'ask_unverified' },
    { id: '13-one-paid', day, w: email80(world82({ owed: 20000 }), 'e1', 10000, oct(1)), card: 'K:another_payment_email', k: [10000, 10000, false] as Ledger82, names: ['e1'], code: undefined },
    { id: '13-one-twocycles', day, w: world82({ september: row80(J80, 10000) }), card: 'JK:two_cycles', k: none(), names: undefined, code: undefined },
  ]);
  it.each(alone)('[C18-10z4 (13)] $id@10-$day: beside its return in one failed-signature email the receipt gets the card it gets alone', ({ day, w, card, k, names, code }) => {
    email82(w, { R: R80(), X: X80(oct(day)) }, { verdict: mismatch }, ({ R, X }, end) => {
      expect([X!.ruleId, only(X!.cards).kind, X!.changes]).toEqual(['R5.review', 'failure_unverified', []]);
      expect([told82(R!), only(R!.cards).verified, R!.changes]).toEqual([`R9.ask ${card}`, false, []]);
      if (names) expect(only(R!.cards).attempts).toEqual(names.map((id) => ({ id })));
      if (code) expect(only(R!.cards).wording.reasonCode).toBe(code);
      expect([ledger4(end, K80), end.attempts]).toEqual([k, w.attempts]);
      if (card.startsWith('J')) expect(ledger4(end, J80)).toEqual(none());
    });
  });
  it.each([20, 25])('[C18-10z4 (13)] 13u-one@10-%i: an unsigned email with its return', (day) => {
    // The return is not acted on: Oct 24.
    email82(world82(), { R: R80(), X: X80(oct(day)) }, { verdict: unsigned }, ({ R, X }, w) => {
      expect([X!.ruleId, only(X!.cards).kind, X!.changes]).toEqual(['R5.review', 'failure_unverified', []]);
      expect(told82(R!)).toBe(day === 20 ? R9.kept : 'R9.ask K:ask');
      if (day === 25) expect(only(R!.cards).verified).toBe(false);
      expect([ledger4(w, K80), w.attempts]).toEqual([none(), []]);
    });
  });

  // -------------------------------------------------------------------------------------------
  // Part 16: no email holds a receipt and a correction. R1 of Oct 10 ends Oct 25, R2 is dated Oct 12.
  const seconds = [
    { id: '16-40', r2: R80(oct(12), {}, 4000), card: 'partial' }, { id: '16-due', r2: { ...due, effectiveDate: oct(12) }, card: 'ask' },
    { id: '16-none', r2: { ...blank, effectiveDate: oct(12) }, card: 'ask' }, { id: '16-earlier', r2: R80(oct(12)), card: null },
  ];
  const sequences: string[][][] = [[['R1', 'R2'], ['X']], [['R2', 'R1'], ['X']], [['X'], ['R1', 'R2']], [['X'], ['R2', 'R1']], ...orders79([['R1'], ['R2'], ['X']])];
  /** Each email in turn; with `answer`, each question is answered by recording its receipt as a separate payment before the next. */
  function sequence16(emails: readonly (readonly string[])[], r2: ClaimView, earlier: boolean, answer: boolean) {
    const claims: Record<string, ClaimView> = { R1: R80(), R2: r2, X: X80(oct(25)) }, said: Record<string, DecisionProposal> = {};
    let w = world82({ ...at20, bindings: revision0 });
    emails.forEach((names, n) => {
      const events = names.map((name, i) => ev(i, by80(claims[name]!, 'b77', earlier && name === 'R2' ? 0 : 1)));
      const step = read79(w, { id: `obs-16-${n}`, sent: names.map((name) => claims[name]!.effectiveDate).sort().pop()!, clock: at(oct(25), `${15 + n}:00:00.000`), events });
      w = step.w;
      names.forEach((name, i) => {
        const p = said[name] = step.ps.find((q) => q.inputs.context.eventIndex === i)!, c = claims[name]!;
        if (answer && p.ruleId === R9.ask) w = email80(w, 'answer-' + name, c.amounts[0]!.amountCents!, c.effectiveDate);
      });
    });
    return { said, w };
  }
  it.each(seconds)('[C18-10z4 (16)] $id: beside a second receipt the returned $100 is never counted, in any order', ({ id, r2, card }) => {
    for (const emails of sequences) {
      const { said, w } = sequence16(emails, r2, card === null, false), order = emails.flat(), together = emails.length === 2;
      const receiptFirst = order.indexOf('R1') < order.indexOf('X');
      const r2After = order.indexOf('R1') < order.indexOf('R2') && order.indexOf('R2') < order.indexOf('X');
      // R2 decided while R1's payment stands asks about that payment; in one email no rule says which comes first.
      const second = card === null ? 'R4.earlier_sender' : together && receiptFirst ? asks : r2After ? another : `R9.ask K:${card}`;
      expectTold82(said, { R1: receiptFirst ? autoK : R9.kept, R2: second, X: receiptFirst ? reopenK : alertL });
      expect({ id, order, k: ledger4(w, K80), paid: payments82(w) }).toEqual({ id, order, k: none(), paid: receiptFirst ? ['10000 10-10 failed 10-25'] : [] });
    }
  });
  it('[C18-10z4 (16)] 16-40 answered: the $40 is recorded and the returned $100 is never counted', () => {
    for (const emails of sequences) {
      const { said, w } = sequence16(emails, seconds[0]!.r2, false, true), order = emails.flat();
      if (order.join() === 'R2,R1,X' && emails.length === 3) expect(told82(said.R1!)).toBe(another);
      const returned = order.indexOf('R1') < order.indexOf('X'), last = order[2] === 'R2';
      expect(told82(said.X!)).toBe(!returned ? alertL : last ? reopenK : reopenK + ' K:balance_check');
      // 10000 less the $40. Where the $100 was counted, October had 4000 beyond its bill by November's statement of Oct 20,
      // and the return may show that gone: 10000. After R1, X, R2 the question comes with the user's own Record.
      expect({ order, k: ledger4(w, K80), range: range4(w, K80) })
        .toEqual({ order, k: [returned ? 10000 : 6000, 4000, false], range: [6000, returned ? 10000 : 6000] });
      if (returned && !last) {
        expectBalanceCheck(said.X!, K80, 6000, 10000);
        expect(said.X!.effects.map((e) => [e.event, e.priority])).toEqual([['payment_reopened', 'high']]);
      }
      ended79(w);
    }
  });

  it.each([
    ['17-one', [['T', 'R', 'X']]], ['17-TR', [['T', 'R'], ['X']]], ['17-TX', [['T', 'X'], ['R']]], ['17-RX', [['R', 'X'], ['T']]], ['17-three', [['T'], ['R'], ['X']]],
  ])('[C18-10z4 (17)] %s: the email\'s own statement moves the return\'s tie, and both claims are read after it', (_id, layout) => {
    // Before the statement October opens Oct 16 (Oct 15 + 1) and the Sep 15 payment is watched to it; after, to Sep 29 (+14).
    const w0 = email80(email80(world82({ september: row80(J80, 15000) }), 'e0', 10000, '2026-09-15', {}, J80), 'e50', 5000, oct(15), {}, J80);
    const T = claim('statement', [loc(10000, 'statement_balance', 'loc-stmt')], '2026-09-20', { identifiers: suffix80() });
    email82(w0, { T, R: R80(oct(1)), X: X80(oct(16)) }, { layout }, (said, w) => {
      expectTold82(said, { T: 'R7.statement', R: R9.kept, X: same82 });
      expect([ledger4(w, K80), ledger4(w, J80), ledger4(w, L80), w.attempts]).toEqual([none(), [0, 15000, true], [8000, 0, false], w0.attempts]);
    });
  });

  const x25 = X80(oct(25)), r10 = R80();
  it.each([
    { id: '18-date', old: X80(oct(8)), receipt: afterReturn, k: none() },
    { id: '18-amount', old: X80(oct(8), {}, 5000), receipt: autoK, k: settled }, { id: '18-number', old: X80(oct(25), C82('CONF-18')), receipt: autoK, k: settled },
  ])('[C18-10z4 (18)] $id: two readings of one notice that differ are two returns', ({ old, receipt, k }) => {
    email82(world82({ ...at20, bindings: revision0 }), { R: r10, X: { claim: x25, by: [by80(x25), by80(old, 'b77', 0)] } }, {}, (said, w) => {
      expectTold82(said, { R: receipt, X: alertL });
      expect(said.X!.owner).toMatchObject({ kind: 'owner', binding: { bindingId: 'b77', revision: 1 } });
      if (receipt === afterReturn) expect([said.R!.inputs.facts, only(said.R!.cards).attempts]).toMatchObject([{ relation: 'failed_after' }, []]);
      expect([ledger4(w, K80), payments82(w)]).toEqual([k, k === settled ? ['10000 10-10 accepted'] : []]);
    });
  });
  // S-82-EXTRA rows 1 to 7: C10d's list of what two readings must agree in, one field at a time, both dated Oct 25. No
  // lone pair, so Oct 24: the return is past it and alerts, no reading ties the receipt, and it is new for the whole 10000.
  it.each<[string, Partial<ClaimView>]>([
    ['kind', { kind: 'failed' }], ['dateMeaning', { dateMeaning: 'sent' }], ['cents', { amounts: [loc(5000, 'paid', 'loc-77')] }],
    ['meaning', { amounts: [loc(10000, 'scheduled', 'loc-77')] }], ['currency', { amounts: [{ ...loc(10000, 'paid', 'loc-77'), currency: 'unsupported' }] }],
    ['identifier value', { identifiers: [...suffix80(), { meaning: 'funding', value: '4242' }] }], ['scheduleId', S82('S1')],
  ])('[C18-10z4 (18)] two readings of one notice that differ only in %s are two returns (C10d)', (_field, over) => {
    email82(world82({ ...at20, bindings: revision0 }), { R: r10, X: { claim: x25, by: [by80(x25), by80({ ...x25, ...over }, 'b77', 0)] } }, {}, (said, w) => {
      expectTold82(said, { R: autoK, X: alertL });
      expect([ledger4(w, K80), payments82(w)]).toEqual([settled, ['10000 10-10 accepted']]);
    });
  });
  it('[C18-10z4 (18)] 18-receipt: two readings of the receipt that differ are two receipts, and the event asks (RULING-C18-R4-C)', () => {
    email82(world82({ ...at20, bindings: revision0 }), { R: { claim: r10, by: [by80(r10), by80(R80(oct(3)), 'b77', 0)] }, X: x25 }, {}, (said, w) => {
      expectTold82(said, { R: asks, X: alertL });
      expect(said.R!.inputs.context.eventKey).toMatch(/:owner$/);
      expect([ledger4(w, K80), w.attempts]).toEqual([none(), []]);
    });
  });

  // -------------------------------------------------------------------------------------------
  // Part 21: a failure of a payment the same email schedules keeps Oct 22 toward the receipt of Oct 8.
  const scheduled = [
    { id: 'failed-id', c: F80(oct(25), S82('S1')), n: N80(oct(25), S82('S1')) }, { id: 'failed-noid', c: F80(oct(25)), n: N80(oct(25)) },
    { id: 'returned-id', c: X80(oct(25), S82('S1')), n: N80(oct(25), S82('S1')) }, { id: 'returned-noid', c: X80(oct(25)), n: N80(oct(25)) },
    { id: 'control', c: X80(oct(25)), n: N80(nov(15), S82('S9')) },
  ];
  // But for the control the receipt is recorded and the failure raises nothing: X43's ninth form.
  it.each(scheduled.map((row) => ({ ...row, title: row.id + (row.id === 'control' ? '' : X43) })))('[C18-10z4 (21)] 21-$title', ({ id, c, n }) => {
    const pairStands = id === 'control';   // the next autopay is another payment: the return and the receipt are a lone pair
    for (const layout of [[['R'], ['C'], ['N']], [['R', 'C', 'N']]]) {
      email82(world82(), { R: R80(oct(8)), C: c, N: n }, { layout }, (said, w) => {
        expectTold82(said, { R: pairStands ? R9.kept : autoK, C: same82, N: 'R8.notice' });
        expect([ledger4(w, K80), payments82(w)]).toEqual(pairStands ? [none(), []] : [settled, ['10000 10-08 accepted']]);
      });
    }
  });
  it.each(scheduled)('[C18-10z4 (21)] 21-stored-$id: with the Oct 8 payment on record the correction ends it, as built', ({ c, n }) => {
    email82(email80(world82(), 'e100', 10000, oct(8), { source: 'reported' }), { C: c, N: n }, {}, (said, w) => {
      expectTold82(said, { C: reopenK, N: 'R8.notice' });
      expect([ledger4(w, K80), payments82(w), ended79(w)]).toEqual([none(), ['10000 10-08 failed 10-25'], ['e100 ' + oct(25)]]);
    });
  });
  it(`[C18-10z4 (21)] 21-reported: read later, the receipt meets the scheduled payment's failure; ${X42_NEW}`, () => {
    email82(world82(), { F: scheduled[0]!.c, N: scheduled[0]!.n }, {}, (said, w) => {
      expectTold82(said, { F: same82, N: 'R8.notice' });
      const second = read79(w, { id: 'obs-later', sent: oct(8), clock: at(oct(25), '16:00:00.000'), events: [ev(0, by80(R80(oct(8))))] });
      expect([told82(only(second.ps)), ledger4(second.w, K80), second.w.attempts]).toEqual([R9.kept, none(), []]);
    });
  });

  // -------------------------------------------------------------------------------------------
  // Part 22: October settled by a $100 of Oct 8 (ends Oct 25, with November's statement or without), beside a scheduled $100 on L.
  const settledBy = (form: 'email' | 'entry', on: string, o: Parameters<typeof world82>[0] = {}): DecideInput => form === 'email'
    ? email80(world82(o), 'e100', 10000, on, { source: 'reported' }) : world82({ ...o, october0: row80(K80, 10000, [entry80('h0', 10000, on, 'settled')]) });
  const beside = (w: DecideInput, on: string, over: Partial<PaymentAttempt> = {}): DecideInput => email80(w, 's1', 10000, on,
    { source: 'scheduled', lifecycle: 'scheduled', noticeSentAt: '2026-09-15T13:00:00.000Z', ...over }, L80, over.endedOn === undefined ? undefined : at(over.endedOn, '18:00:00.000'));
  const forms = (['email', 'entry'] as const).flatMap((form) => [oct(12), null].map((statement) => ({ form, statement })));
  const old82 = { email: 'e100 ' + oct(25), entry: 'h0 ' + oct(25) }, several = 'R6.several';
  const failedOn = (endedOn: string) => ({ lifecycle: 'failed' as const, endedOn }), SEP22 = '2026-09-22', SEP25 = '2026-09-25';
  interface Row22 { id: string; on: string; over?: Partial<PaymentAttempt>; returned: 'several' | 'reopen'; cancel?: 'first' | 'second' }
  const besides: Row22[] = [
    { id: '22-live-1025', on: oct(25), returned: 'several' }, { id: '22-live-1023', on: oct(23), returned: 'several' }, { id: '22-live-0922', on: SEP22, returned: 'several' },
    { id: '22-ended-1025', on: oct(25), over: failedOn(oct(25)), returned: 'several' }, { id: '22-ended-1023', on: oct(23), over: failedOn(oct(25)), returned: 'several' },
    { id: '22-ended-0925', on: SEP25, over: failedOn(SEP25), returned: 'several' },
    // Money that has not gone out cannot come back: a return never fits the Nov 15 payment.
    { id: '22-nov-live', on: nov(15), returned: 'reopen' }, { id: '22-nov-failed', on: nov(15), over: failedOn(oct(25)), returned: 'reopen' },
    { id: '22-nov-cancelled', on: nov(15), over: { lifecycle: 'cancelled', endedOn: oct(25) }, returned: 'reopen' },
    { id: '22-nov-cancel-first', on: nov(15), returned: 'reopen', cancel: 'first' }, { id: '22-nov-cancel-second', on: nov(15), returned: 'reopen', cancel: 'second' },
  ];
  it.each(besides)('[C18-10z4 (22)] $id: a correction that fits a paid payment and a scheduled one', ({ on, over, returned, cancel }) => {
    for (const { form, statement } of forms) for (const c of [F80(oct(25)), X80(oct(25))]) {
      const base = beside(settledBy(form, oct(8), { statement }), on, over), q = Q80(oct(25));
      const { said, w } = letters80(base, oct(25), (cancel === 'first' ? [q, c] : cancel === 'second' ? [c, q] : [c]).map((x) => ({ events: [ev(0, by80(x))], sent: oct(25) })));
      const p = only(said[cancel === 'first' ? 1 : 0]!), asked = c.kind === 'failed' || returned === 'several', where = { form, statement, kind: c.kind };
      if (cancel) expect(told82(only(said[cancel === 'first' ? 0 : 1]!))).toBe(alertL);
      if (asked) {
        expect({ ...where, rule: p.ruleId, changes: p.changes }).toEqual({ ...where, rule: several, changes: [] });
        const card = only(p.cards);
        expect([card.kind, (card.attempts ?? []).map((a) => ('id' in a ? a.id : a)).sort(), card.payments ?? []])
          .toEqual(['which_payment_failed', form === 'email' ? ['e100', 's1'] : ['s1'], form === 'email' ? [] : ['h0']]);
      } else expect({ ...where, told: told82(p) }).toEqual({ ...where, told: reopenK });
      expect({ ...where, k: ledger4(w, K80), l: ledger4(w, L80)[1] }).toEqual({ ...where, k: asked ? settled : none(), l: 0 });
      const stood = over?.endedOn ?? (cancel ? oct(25) : undefined);
      expect(ended79(w)).toEqual([...(asked ? [] : [old82[form]]), ...(stood === undefined ? [] : ['s1 ' + stood])].sort());
    }
  });
  it.each([['22-id-1025', oct(25)], ['22-id-1023', oct(23)], ['22-id-0922', SEP22], ['22-id-nov-failed', nov(15)]])('[C18-10z4 (22)] %s: a shared schedule ID names only the scheduled payment', (id, on) => {
    for (const { form, statement } of forms) for (const c of id === '22-id-nov-failed' ? [F80(oct(25), S82('S5'))] : [F80(oct(25), S82('S5')), X80(oct(25), S82('S5'))]) {
      const { said, w } = letters80(beside(settledBy(form, oct(8), { statement }), on, S82('S5')), oct(25), [{ events: [ev(0, by80(c))], sent: oct(25) }]);
      expect([told82(only(only(said))), ended79(w), ledger4(w, K80)]).toEqual([alertL, ['s1 ' + oct(25)], settled]);
    }
  });
  it.each([
    ['22-retry-noid', { X: X80(oct(25)), N: N80(oct(25)) }], ['22-retry-id', { X: X80(oct(25), S82('S7')), N: N80(oct(28), S82('S7')) }],
  ])('[C18-10z4 (22)] %s: a return and its retry in one email end the paid payment, November\'s statement before or after', (_id, parts) => {
    // Oct 10 ends Oct 25: by November's statement of Oct 20, or by its opening without one.
    const T = claim('statement', [loc(8000, 'statement_balance', 'loc-stmt')], oct(20), { identifiers: suffix80() });
    for (const form of ['email', 'entry'] as const) for (const before of [true, false]) {
      const base = settledBy(form, oct(10), before ? at20 : { statement: null, bindings: [binding80({ statementSeen: false })] });
      email82(base, parts, { sent: oct(25) }, (said, first) => {
        expectTold82(said, { X: reopenK, N: 'R8.notice' });
        const second = before ? null : read79(first, { id: 'obs-statement', sent: oct(20), clock: at(oct(25), '16:00:00.000'), events: [ev(0, by80(T))] });
        if (second) expect(only(second.ps).ruleId).toBe('R7.statement');
        const w = second?.w ?? first;
        expect([ledger4(w, K80), ledger4(w, L80), ended79(w), w.attempts.length]).toEqual([none(), [8000, 0, false], [old82[form]], form === 'email' ? 1 : 0]);
      });
    }
  });

  // -------------------------------------------------------------------------------------------
  // Part 23: the payment a failure is about is not on record.
  const paid = (): DecideInput => settledBy('email', oct(8)), fail = F80(oct(25));
  it.each([['23-never', null], ['23-later-23', N80(oct(23))], ['23-later-25', N80(oct(25))]] as const)(`[C18-10z4 (23)] %s: the failure ends the payment on record; ${X42_NEW}`, (_id, notice) => {
    const { said, w } = letters80(paid(), oct(25), [{ events: [ev(0, by80(fail))], sent: oct(25) }, ...(notice ? [{ events: [ev(0, by80(notice))], sent: oct(18) }] : [])]);
    expect(said.map((ps) => told82(only(ps)))).toEqual([reopenK, ...(notice ? ['R8.notice'] : [])]);
    expect([ledger4(w, K80), payments82(w)]).toEqual([none(), ['10000 10-08 failed 10-25']]);
  });
  it(`[C18-10z4 (23)] 23-same: beside a notice of another date and no ID; ${X42_NEW}`, () => {
    for (const layout of [[['F'], ['N']], [['F', 'N']]]) {
      email82(paid(), { F: fail, N: N80(oct(23)) }, { layout }, (said, w) => {
        expectTold82(said, { F: reopenK, N: 'R8.notice' });
        expect([ledger4(w, K80), payments82(w)]).toEqual([none(), ['10000 10-08 failed 10-25']]);
      });
    }
  });
  it('[C18-10z4 (23)] 23-notice-first: the notice on record, the failure asks', () => {
    const { said, w } = letters80(paid(), oct(25), [{ events: [ev(0, by80(N80(oct(25))))], sent: oct(18) }, { events: [ev(0, by80(fail))], sent: oct(25) }]);
    expect(said.map((ps) => only(ps).ruleId)).toEqual(['R8.notice', several]);
    expect([only(said[1]!).changes, ledger4(w, K80), payments82(w).sort()]).toEqual([[], settled, ['10000 10-08 accepted', '10000 10-25 scheduled']]);
    expect(w.allocations.find((a) => a.attemptId !== 'e100')).toMatchObject({ occurrence: L80, amountCents: 10000 });
  });
  it('[C18-10z4 (23)] 23-older: a return that ties to a scheduled payment already failed; older than this repair, present behavior', () => {
    const base = email80(world82(), 's1', 10000, SEP25, { source: 'scheduled', ...failedOn(SEP25), noticeSentAt: '2026-09-15T13:00:00.000Z' }, K80, at(SEP25, '18:00:00.000'));
    const { said, w } = letters80(base, oct(25), [x25, R80(oct(8))].map((c) => ({ events: [ev(0, by80(c))], sent: c.effectiveDate })));
    expect(said.map((ps) => told82(only(ps)))).toEqual(['R6.already_ended', autoK]);
    expect([ledger4(w, K80), payments82(w).sort()]).toEqual([settled, ['10000 09-25 failed 09-25', '10000 10-08 accepted']]);
  });
});

// -------------------------------------------------------------------------------------------
// Slice 6: a receipt that fits both a failed payment and a scheduled one (C13, X28; S-84)

describe('[logic] synthetic S-84 a late receipt for a returned payment does not confirm the scheduled retry (C18-13)', () => {
  const hold = { holdEndsAt: at(oct(13)), backupReminderAt: at(oct(14)) };
  /** A fixed $100 due Oct 15, on hold for the payment scheduled for Oct 4. */
  const october = (payments: readonly Entry80[] = []): DecideInput =>
    world80({ rows: [{ ...row80(K80, 10000), payments }, row80(L80, 10000)], cycles: [cycle(K80, hold)] });
  /** A: $100 of Oct 2, returned Oct 3. B: $100 scheduled for Oct 4. */
  const withA = (w: DecideInput, over: Partial<PaymentAttempt> = {}, cents = 10000): DecideInput =>
    email80(w, 'A', cents, oct(2), { lifecycle: 'failed', endedOn: oct(3), ...over }, K80, at(oct(3), '18:00:00.000'));
  const withB = (w: DecideInput, over: Partial<PaymentAttempt> = {}): DecideInput => email80(w, 'B', 10000, oct(4), { source: 'scheduled', lifecycle: 'scheduled', ...over });
  const both = (a: Partial<PaymentAttempt> = {}, b: Partial<PaymentAttempt> = {}): DecideInput => withB(withA(october(), a), b);
  const failed = (...ids: string[]) => ids.map((paymentId) => ({ id: `o-${paymentId}`, billId: 'bill77', paymentId, status: 'failed' as const, failedOn: oct(3), evidenceIds: ['seed'], decisionId: null }));
  const stateOfB = (w: EngineState) => w.attempts.find((a) => a.id === 'B');
  const holdOf = (w: EngineState) => { const c = w.cycles.find((x) => x.occurrence === K80); return { holdEndsAt: c?.holdEndsAt, backupReminderAt: c?.backupReminderAt }; };
  const named = (p: DecisionProposal) => { const c = only(p.cards); return { attempts: (c.attempts ?? []).map((a) => ('id' in a ? a.id : a)), payments: [...(c.payments ?? [])].sort() }; };
  const read = (w: DecideInput, r: ClaimView, verdict?: DecideInput['observation']['verdict']) => {
    const { said, w: end } = letters80(w, oct(10), [{ events: [ev(0, by80(r))], sent: r.effectiveDate, ...(verdict === undefined ? {} : { verdict }) }]);
    return { p: only(only(said)), end };
  };
  const signed = verified(at(OCT1), 'billing77.example');
  const mismatch = { ...signed, class: 'failed' as const, reasonCodes: ['signature_mismatch'], verifiedSigners: [] };
  const unsigned = { ...signed, class: 'unsigned' as const, verifiedSigners: [] };

  interface Asks { id: string; w: DecideInput; r: ClaimView; names: string[]; payments?: string[]; owed?: number; verdict?: DecideInput['observation']['verdict'] }
  const asked: Asks[] = [
    ...([['a', 2], ['b', 3], ['c', 4], ['d', 5], ['e', 7]] as const).map(([id, day]): Asks => ({ id: `1${id}`, w: both(), r: R80(oct(day)), names: ['B', 'A'] })),
    { id: '2', w: both({}, { source: 'assumed', lifecycle: 'accepted' }), r: R80(oct(5)), names: ['B', 'A'], owed: 0 },
    { id: '3a', w: both(), r: R80(oct(5), C82('C1')), names: ['B', 'A'] },
    { id: '3d', w: both(C82('C1')), r: R80(oct(5), C82('C1')), names: ['A'] },
    { id: '4a', w: both({ lifecycle: 'cancelled' }), r: R80(oct(5)), names: ['B', 'A'] },
    { id: '5a', w: withB({ ...october([entry80('h0', 10000, oct(2), 'settled')]), overlays: failed('h0') }), r: R80(oct(5)), names: ['B'], payments: ['h0'] },
    { id: '5b', w: withB({ ...october([entry80('h0', 10000, oct(2), 'settled'), entry80('h1', 10000, oct(1), 'settled')]), overlays: failed('h0', 'h1') }), r: R80(oct(5)), names: ['B'], payments: ['h0', 'h1'] },
    { id: '8a', w: both(), r: R80(oct(5)), names: ['B', 'A'], verdict: mismatch },
    { id: '8b', w: both(), r: R80(oct(5)), names: ['B', 'A'], verdict: unsigned },
  ];
  it.each(asked)('[C18-13 84-$id] asks, and nothing moves', ({ w, r, names, payments = [], owed = 10000, verdict }) => {
    expect(ledger4(w, K80)[0]).toBe(owed);
    const { p, end } = read(w, r, verdict);
    expect([told82(p), p.outcome, p.changes]).toEqual([afterReturn, 'ask', []]);
    expect(p.inputs.facts).toMatchObject({ role: 'received', relation: 'failed_after' });
    expect(only(p.cards)).toMatchObject({ actions: ['record', 'reject'], occurrences: [K80], verified: verdict === undefined });
    expect(named(p)).toEqual({ attempts: names, payments });
    expect([ledger4(end, K80)[0], stateOfB(end), holdOf(end)]).toEqual([owed, stateOfB(w), hold]);
  });

  const confirmed: { id: string; w: DecideInput; r: ClaimView }[] = [
    { id: '1f', w: both(), r: R80(oct(8)) }, { id: '1g', w: both(), r: R80(oct(9)) },
    { id: '3b', w: both(C82('C1')), r: R80(oct(5), C82('C2')) }, { id: '3e', w: both({}, C82('C1')), r: R80(oct(5), C82('C1')) },
    { id: '4b', w: withB(withA(october(), {}, 5000)), r: R80(oct(5)) }, { id: '4c', w: withB(october()), r: R80(oct(5)) },
    { id: '4d', w: both({}, { source: 'reported', lifecycle: 'accepted' }), r: R80(oct(5)) },
  ];
  it.each(confirmed)('[C18-13 84-$id] the receipt is the later payment\'s', ({ id, w, r }) => {
    const { p, end } = read(w, r);
    expect([told82(p), p.cards]).toEqual([attach, []]);
    expect([ledger4(end, K80), stateOfB(end)?.lifecycle]).toEqual([[0, 10000, true], 'accepted']);
    if (id !== '4d') expect(holdOf(end)).toEqual({ holdEndsAt: undefined, backupReminderAt: undefined });
    expect(end.attempts.filter((a) => a.id !== 'B')).toEqual(w.attempts.filter((a) => a.id !== 'B'));
  });

  it('[C18-13 84-3c] the number names the returned payment: kept as evidence', () => {
    const w = both(C82('C1')), { p, end } = read(w, R80(oct(2), C82('C1')));
    expect([told82(p), ledger4(end, K80)[0], end.attempts, holdOf(end)]).toEqual([R9.kept, 10000, w.attempts, hold]);
  });

  it.each([{ id: '7a', day: 2, says: R9.kept }, { id: '7b', day: 5, says: afterReturn }])('[C18-13 84-$id] a number that only a reported return carries comes before an amount', ({ day, says }) => {
    const w: DecideInput = { ...email80(october(), 'D', 10000, oct(4)), reportedFailures: [{ billId: 'bill77', claim: X80(oct(3), C82('C1')), observationId: 'obs-earlier' }] };
    const { p, end } = read(w, R80(oct(day), C82('C1')));
    expect([told82(p), p.changes]).toEqual([says, []]);
    if (day === 5) expect(named(p)).toEqual({ attempts: [], payments: [] });
    expect([ledger4(end, K80), end.attempts]).toEqual([[0, 10000, true], w.attempts]);
  });

  it('[C18-13] beside an entry of the user\'s that stands, nothing failed: it is no receipt after a return', () => {
    const { p } = read(withB(october([entry80('h0', 10000, oct(2), 'settled')])), R80(oct(5)));
    expect(p.inputs.facts).not.toMatchObject({ relation: 'failed_after' });
    expect(p.cards.map((c) => c.kind)).not.toContain('receipt_after_return');
  });

  it('[C18-13 84-1d, 84-5b] the order the records are supplied in decides nothing', () => {
    for (const id of ['1d', '5b']) {
      const { w, r } = asked.find((x) => x.id === id)!;
      expect(told82(only(decideVariants({ ...clock73(w, oct(10)), events: [ev(0, by80(r))] })))).toBe(afterReturn);
    }
  });

  // -------------------------------------------------------------------------------------------
  // 84-6: nothing stored; three emails read Oct 3: the return X, the notice N of Oct 4, the receipt R of Oct 2.
  type Name = 'X' | 'N' | 'R';
  const three = (order: readonly Name[], number: Partial<ClaimView>) => {
    const claims = { X: X80(oct(3), number), N: N80(oct(4)), R: R80(oct(2), number) };
    let w = world80({ cycles: [cycle(K80)] });
    return order.map((name, n) => {
      const { q, ps } = decide79(w, { id: `obs-84-${n}`, sent: name === 'N' ? oct(2) : claims[name].effectiveDate, clock: at(oct(3), `${15 + n}:00:00.000`), events: [ev(0, by80(claims[name]))] });
      const was = w, p = only(ps);
      expectTransport(q, p);
      w = { ...settle79(q, ps), observation: w.observation };
      // The hold of a pending payment is the application layer's to set.
      if (p.ruleId === 'R8.pending') w = { ...w, cycles: w.cycles.map((c) => (c.occurrence === K80 ? { ...c, ...hold } : c)) };
      return { name, p, was, w };
    });
  };
  const orders = orders79<Name>(['X', 'N', 'R']);
  it.each(orders.map((order) => ({ order, title: order.join(', ') })))('[C18-13 84-6a] no number: $title', ({ order, title }) => {
    const steps = three(order, {}), end = steps[2]!;
    if (title === 'N, R, X') {
      // Whether the return ties to the payment the receipt confirmed is not settled.
      expect(steps.slice(0, 2).map((s) => told82(s.p))).toEqual(['R8.pending', attach]);
      expect(ledger4(steps[1]!.w, K80)[0]).toBe(0);
      return;
    }
    expect(ledger4(end.w, K80)[0]).toBe(10000);
    if (title === 'N, X, R') expect([told82(steps[1]!.p), holdOf(steps[1]!.w).holdEndsAt]).toEqual([alertK, undefined]);
    if (end.name !== 'R') return;
    const b = only(end.w.attempts);
    expect([told82(end.p), end.p.changes, named(end.p)]).toEqual([afterReturn, [], { attempts: [b.id], payments: [] }]);
    expect(b.lifecycle).toBe('scheduled');
  });
  it.each(orders.map((order) => ({ order, title: order.join(', ') })))('[C18-13 84-6b] the return and the receipt share a number: $title', ({ order }) => {
    const steps = three(order, C82('C1'));
    expect(ledger4(steps[2]!.w, K80)[0]).toBe(10000);
    const returned = steps.findIndex((s) => s.name === 'X'), late = steps.find((s, n) => s.name === 'R' && n > returned);
    if (late !== undefined) expect([told82(late.p), late.w.attempts]).toEqual([R9.kept, late.was.attempts]);
    // No payment is confirmed after the return is read.
    for (const s of steps.slice(returned)) expect(s.w.attempts.filter((a) => a.lifecycle === 'accepted')).toEqual([]);
  });
});
