import { displace } from '../displace';
import { applyChanges } from '../state';
import { cycleFacts } from '../combine';
import { occurrenceOfAttempt } from '../relate';
import type { EngineState } from '../types';
import type { HostBill } from '../../ports/host';
import { at, bill, binding, claim, cycle, ev, input, interp, loc, occ, settledOcc, verified } from './fixturesA';
import { decideStep, write } from './probeLib';
const PREV = 'bill-A@2026-09-15'; const CS2 = 'bill-A@2026-11-10'; const O3 = 'bill-A@2026-11-12';
it('seq2 without the reschedule: displaced then confirmed', () => {
  const hostBefore: HostBill[] = [bill({ occurrences: [settledOcc('bill-A', '2026-09-15', 10000, 'pay-0', '2026-09-10'), occ('bill-A', '2026-11-10', { owed: 10000 })] })];
  const hostAfter: HostBill[] = [bill({ occurrences: [settledOcc('bill-A', '2026-09-15', 10000, 'pay-0', '2026-09-10'), occ('bill-A', '2026-11-12', { owed: 10000 })] })];
  let state: EngineState = { bindings: [binding()], host: hostBefore, cycles: [cycle(PREV), cycle(CS2)], attempts: [], allocations: [], overlays: [], pending: [] };
  const run = (label: string, step: string, date: string, c: ReturnType<typeof claim>) => {
    const i = input({ bills: state.host as HostBill[], bindings: state.bindings as never, cycles: state.cycles, attempts: state.attempts, allocations: state.allocations, overlays: [], verdict: verified(at(date), 'acmepower.example'), now: at(date), events: [ev(0, interp('bnd-A1', [c]))] });
    const r = decideStep(label, state, i, step); state = r.after; return r.out;
  };
  const out: unknown[] = [];
  out.push(run('s1', 's1', '2026-10-21', claim('scheduled', [loc(10000, 'scheduled')], '2026-11-08', { scheduleId: 'SCH-1' })));
  const plan = displace({ cycles: state.cycles, allocations: state.allocations, attempts: state.attempts, watchRead: hostAfter, window: { from: '2026-09-15', through: '2026-11-19' }, today: '2026-10-22', now: '2026-10-22T16:00:00.000Z' });
  state = { ...state, host: hostAfter }; plan.proposals.forEach((p, n) => { state = applyChanges(state, p.changes, n); });
  const o4 = run('s4 receipt 2026-11-08 confirms the displaced scheduled payment', 's4', '2026-11-08', claim('received', [loc(10000, 'paid')], '2026-11-08'));
  out.push({ decision: (o4 as { proposals: unknown[] }).proposals, marks: state.allocations, attempts: state.attempts, occOf: occurrenceOfAttempt(state, 'att-s1.0.0'), O3np: cycleFacts(O3, state).needsPlacing ?? null, O3rows: cycleFacts(O3, state).emailPayments, CS2rows: cycleFacts(CS2, state).emailPayments });
  write('m05_2d_noreschedule', out);
});
