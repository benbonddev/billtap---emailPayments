import { displace } from '../displace';
import type { DisplaceInput } from '../displace';
import { applyChanges } from '../state';
import type { EngineState } from '../types';
import type { CycleState } from '../../records/records';
import type { HostBill, HostOccurrence } from '../../ports/host';
import { at, bill, binding, claim, cycle, ev, input, interp, loc, occ, verified } from './fixturesA';
import { decideStep, deepFreeze, snap, stateSummary, viewOf, write } from './probeLib';

const O1 = 'bill-A@2026-11-05';
const SUCC = 'bill-A@2026-11-06';

interface Variant {
  name: string;
  cycleRec: CycleState | null;     // the stored CycleState of the replaced key (null: no record)
  succRemaining: number;
  succReconciled: boolean;
}

function run(v: Variant): Record<string, unknown> {
  const hostRead = (payments: boolean): HostBill[] => [bill({
    occurrences: [occ('bill-A', '2026-11-05', {
      owed: 10000, remaining: payments ? 6000 : 10000,
      payments: payments ? [{ paymentId: 'pay-1', amountCents: 4000, paidOn: '2026-10-20', intent: 'settled' }] : [],
    })],
  })];
  let state: EngineState = {
    bindings: [binding()], host: hostRead(false), cycles: v.cycleRec === null ? [] : [{ ...v.cycleRec }], attempts: [], allocations: [],
    overlays: [], pending: [],
  };
  const steps: Record<string, unknown>[] = [];
  const emails = [
    { label: 'email 1: verified $100.00 receipt dated 2026-10-17', step: 's1', date: '2026-10-17', c: claim('received', [loc(10000, 'paid')], '2026-10-17') },
    { label: 'email 2: verified return of $100.00 dated 2026-10-19', step: 's2', date: '2026-10-19', c: claim('returned', [loc(10000, 'paid')], '2026-10-19') },
  ];
  steps.push({ label: 'initial', views: { [O1]: viewOf(state, O1) } });
  for (const e of emails) {
    const i = input({
      bills: state.host as HostBill[], bindings: state.bindings as never, cycles: state.cycles, attempts: state.attempts,
      allocations: state.allocations, overlays: state.overlays, verdict: verified(at(e.date), 'acmepower.example'), now: at(e.date),
      events: [ev(0, interp('bnd-A1', [e.c]))],
    });
    const r = decideStep(e.label, state, i, e.step);
    state = r.after;
    steps.push({ ...r.out, viewsAfter: { [O1]: viewOf(state, O1) } });
  }
  // The user's $40 entry of Oct 20 (intent settled) appears in the host read on the replaced key.
  state = { ...state, host: hostRead(true) };
  steps.push({ label: 'host read now lists pay-1 ($40.00, 2026-10-20, settled) on the replaced key', viewsAfter: { [O1]: viewOf(state, O1) } });
  const oldHostOcc = (state.host[0] as HostBill).occurrences[0] as HostOccurrence;
  const succOcc: HostOccurrence = {
    ...occ('bill-A', '2026-11-06', {
      owed: 10000, remaining: v.succRemaining,
      payments: [{ paymentId: 'pay-1', amountCents: 4000, paidOn: '2026-10-20', intent: 'settled' }],
    }),
    reconciled: v.succReconciled, replaces: [O1],
  };
  const watchRead: HostBill[] = [bill({ occurrences: [succOcc] })];
  const dIn: DisplaceInput = {
    cycles: state.cycles, allocations: state.allocations, attempts: state.attempts, watchRead,
    window: { from: '2026-10-01', through: '2026-12-31' }, today: '2026-10-21', now: '2026-10-21T16:00:00.000Z',
  };
  const before = snap(dIn);
  deepFreeze(dIn);
  let plan; let thrown;
  try { plan = displace(dIn); } catch (err) { thrown = String(err); }
  const equal = snap(dIn) === before;
  let after: EngineState = { ...state, host: watchRead };
  if (plan !== undefined) {
    plan.proposals.forEach((p, n) => { after = applyChanges(after, p.changes, n); });
    plan.moves.forEach((m, n) => { after = applyChanges(after, m.changes, plan.proposals.length + n); });
  }
  return {
    variant: v, steps, plan, thrown, argsUnchanged: equal,
    before: { [O1]: viewOf(state, O1) },
    after: { [SUCC]: viewOf(after, SUCC), [O1]: viewOf(after, O1, oldHostOcc) },
    stateAfterPlan: stateSummary(after), succHost: succOcc,
  };
}

const bare = cycle(O1);
const variants: Variant[] = [
  { name: 'A literal: stored cycle with no email state; successor remaining 6000, not reconciled', cycleRec: bare, succRemaining: 6000, succReconciled: false },
  { name: 'B no CycleState record for the key', cycleRec: null, succRemaining: 6000, succReconciled: false },
  { name: 'C stored cycle holds statementDate only (2026-10-10)', cycleRec: cycle(O1, { statementDate: '2026-10-10' }), succRemaining: 6000, succReconciled: false },
  { name: 'D stored cycle holds minimumDue only', cycleRec: cycle(O1, { minimumDue: { amountCents: 2500, decisionId: 'd-1' } }), succRemaining: 6000, succReconciled: false },
  { name: 'E stored cycle holds a hold (holdEndsAt, backupReminderAt) only', cycleRec: cycle(O1, { holdEndsAt: '2026-11-06T05:00:00.000Z', backupReminderAt: '2026-11-06T17:00:00.000Z' }), succRemaining: 6000, succReconciled: false },
  { name: 'C2 as C, successor remaining 10000 (host remaining not reduced), not reconciled', cycleRec: cycle(O1, { statementDate: '2026-10-10' }), succRemaining: 10000, succReconciled: false },
  { name: 'C3 as C, successor reconciled true, remaining 6000', cycleRec: cycle(O1, { statementDate: '2026-10-10' }), succRemaining: 6000, succReconciled: true },
  { name: 'C4 as C, successor reconciled true, remaining 10000', cycleRec: cycle(O1, { statementDate: '2026-10-10' }), succRemaining: 10000, succReconciled: true },
];

it('C18-1b', () => {
  write('m02_1b', variants.map(run));
});
