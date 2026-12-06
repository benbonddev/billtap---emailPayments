import { displace } from '../displace';
import type { DisplaceInput } from '../displace';
import { applyChanges } from '../state';
import type { EngineState } from '../types';
import type { HostBill } from '../../ports/host';
import { at, bill, binding, claim, cycle, ev, input, interp, loc, occ, verified } from './fixturesA';
import { clone, decideStep, deepFreeze, renameProvisional, snap, stateSummary, viewOf, write } from './probeLib';

const O1 = 'bill-A@2026-11-12';
const SUCC = 'bill-A@2026-11-13';

interface Variant {
  name: string;
  kind: 'fixed' | 'varies' | 'unset';
  stmtMeaning: 'statement_balance' | 'due';
  conf: boolean;
  rangeWhole?: boolean;
}

function run(v: Variant): Record<string, unknown> {
  const host = (): HostBill[] => [bill({ kind: v.kind, occurrences: [occ('bill-A', '2026-11-12', { owed: 10000 })] })];
  const bnd = binding(v.rangeWhole === true ? { rangeIsWholeBill: true } : {});
  let state: EngineState = {
    bindings: [bnd], host: host(), cycles: [cycle(O1)], attempts: [], allocations: [], overlays: [], pending: [],
  };
  const steps: Record<string, unknown>[] = [];
  const emails: { label: string; step: string; date: string; claimV: ReturnType<typeof claim> }[] = [
    { label: 'email 1: verified $100.00 receipt dated 2026-10-26', step: 's1', date: '2026-10-26',
      claimV: claim('received', [loc(10000, 'paid')], '2026-10-26', v.conf ? { conf: 'CONF-1' } : {}) },
    { label: `email 2: verified $0.00 statement (meaning ${v.stmtMeaning}) dated 2026-10-28`, step: 's2', date: '2026-10-28',
      claimV: claim('statement', [loc(0, v.stmtMeaning)], '2026-10-28') },
    { label: 'email 3: verified return of $100.00 dated 2026-11-02', step: 's3', date: '2026-11-02',
      claimV: claim('returned', [loc(10000, 'paid')], '2026-11-02', v.conf ? { conf: 'CONF-1' } : {}) },
  ];
  steps.push({ label: 'initial', views: { [O1]: viewOf(state, O1) }, state: stateSummary(state) });
  for (const e of emails) {
    const i = input({
      bills: state.host as HostBill[], bindings: state.bindings as never, cycles: state.cycles, attempts: state.attempts,
      allocations: state.allocations, overlays: state.overlays, verdict: verified(at(e.date), 'acmepower.example'), now: at(e.date),
      events: [ev(0, interp('bnd-A1', [e.claimV]))],
    });
    const r = decideStep(e.label, state, i, e.step);
    state = r.after;
    steps.push({ ...r.out, viewsAfter: { [O1]: viewOf(state, O1) } });
  }
  // The host read that lists a successor replacing the cycle's key (O1 is absent from it).
  const oldHostOcc = (state.host[0] as HostBill).occurrences[0];
  const watchRead: HostBill[] = [bill({ kind: v.kind, occurrences: [{ ...occ('bill-A', '2026-11-13', { owed: 10000 }), replaces: [O1] }] })];
  const dIn: DisplaceInput = {
    cycles: state.cycles, allocations: state.allocations, attempts: state.attempts, watchRead,
    window: { from: '2026-10-01', through: '2026-12-31' }, today: '2026-11-03', now: '2026-11-03T16:00:00.000Z',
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
  // The same state with the pre-move host read, for the replaced key's view before the move.
  const beforeState: EngineState = state;
  return {
    variant: v, steps, displaceInput: { ...dIn, cycles: undefined, allocations: undefined, attempts: undefined, note: 'cycles/allocations/attempts = state after step 3' },
    plan, thrown, argsUnchanged: equal,
    before: { [O1]: viewOf(beforeState, O1) },
    after: {
      [SUCC]: viewOf(after, SUCC), [O1]: viewOf(after, O1, oldHostOcc),
    },
    stateAfterPlan: stateSummary(after), cyclesBefore: clone(state.cycles),
  };
}

const variants: Variant[] = [
  { name: 'V1 fixed, statement_balance, no numbers', kind: 'fixed', stmtMeaning: 'statement_balance', conf: false },
  { name: 'V2 fixed, statement meaning due', kind: 'fixed', stmtMeaning: 'due', conf: false },
  { name: 'V3 fixed, confirmation number CONF-1 on receipt and return', kind: 'fixed', stmtMeaning: 'statement_balance', conf: true },
  { name: 'V4 unset kind', kind: 'unset', stmtMeaning: 'statement_balance', conf: false },
  { name: 'V5 varies, rangeIsWholeBill true', kind: 'varies', stmtMeaning: 'statement_balance', conf: false, rangeWhole: true },
  { name: 'V6 varies, rangeIsWholeBill false', kind: 'varies', stmtMeaning: 'statement_balance', conf: false, rangeWhole: false },
];

it('C18-1a', () => {
  const all = variants.map(run);
  write('m02_1a', all);
  void renameProvisional;
});
