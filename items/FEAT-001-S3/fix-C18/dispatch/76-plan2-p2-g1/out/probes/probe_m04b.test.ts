import { displace } from '../displace';
import { applyChanges } from '../state';
import { cycleFacts } from '../combine';
import { occurrenceOfAttempt } from '../relate';
import type { EngineState } from '../types';
import type { HostBill } from '../../ports/host';
import { allocation, attempt, cycleState, hostBill, occurrence } from './fixturesB';
import { write } from './probeLib';

const A = 'bill-A@2026-10-15';
const B = 'bill-A@2026-11-10';
const C = 'bill-A@2026-11-12';
it('2b built through displace then withdrawn by hand', () => {
  const out: unknown[] = [];
  for (const sAbove of [true, false]) {
    for (const lFirst of [true, false]) {
      const lId = sAbove ? 'al-1' : 'al-2'; const sId = sAbove ? 'al-2' : 'al-1';
      const L = allocation(lId, 'att-1', A, 6000);
      const S0 = allocation(sId, 'att-1', B, 4000);
      const allocs = lFirst ? [L, S0] : [S0, L];
      const watchRead: HostBill[] = [hostBill([occurrence(A, { owedCents: 10000, remainingCents: 10000 }), occurrence(C, { owedCents: 10000, remainingCents: 10000 })])];
      let state: EngineState = {
        bindings: [], host: watchRead, cycles: [cycleState(A), cycleState(B, { expected: { amountCents: 10000, basis: 'statement', decisionId: 'd' } })],
        attempts: [attempt('att-1', 10000, '2026-10-28')], allocations: allocs, overlays: [], pending: [],
      };
      const plan = displace({ cycles: state.cycles, allocations: state.allocations, attempts: state.attempts, watchRead, window: { from: '2026-09-15', through: '2026-11-19' }, today: '2026-10-22', now: '2026-10-22T16:00:00.000Z' });
      plan.proposals.forEach((p, n) => { state = applyChanges(state, p.changes, n); });
      state = { ...state, attempts: state.attempts.map((a) => ({ ...a, lifecycle: 'withdrawn' as const, withdrawnBy: 'undo' as const })) };
      out.push({
        sAbove, lFirst, plan: plan.proposals.map((p) => p.changes.map((c) => c.kind)),
        marks: state.allocations.map((a) => ({ id: a.id, occ: a.occurrence, susp: a.suspendedAt })),
        occurrenceOfAttempt: occurrenceOfAttempt(state, 'att-1'),
        withdrawnOnA: cycleFacts(A, state).withdrawnPayments ?? null, withdrawnOnB: cycleFacts(B, state).withdrawnPayments ?? null, withdrawnOnC: cycleFacts(C, state).withdrawnPayments ?? null,
      });
    }
  }
  write('m04_2b_displace', out);
});
