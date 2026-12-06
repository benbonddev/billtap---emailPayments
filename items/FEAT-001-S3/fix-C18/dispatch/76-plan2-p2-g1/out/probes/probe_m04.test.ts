import { applyChanges } from '../state';
import { decide } from '../decide';
import type { DecideInput, EngineState } from '../types';
import type { Allocation, PaymentAttempt, CycleState } from '../../records/records';
import type { HostBill } from '../../ports/host';
import { at, bill, binding, claim, cycle, ev, input, interp, loc, occ, verified } from './fixturesA';
import { deepFreeze, occOf, proposalOut, renameProvisional, snap, stateSummary, viewOf, write } from './probeLib';

const A = 'bill-A@2026-10-15';   // "Oct"
const B = 'bill-A@2026-11-12';   // "Nov"
const host = (): HostBill[] => [bill({ occurrences: [occ('bill-A', '2026-10-15', { owed: 10000 }), occ('bill-A', '2026-11-12', { owed: 10000 })] })];

function att(id: string, o: Partial<PaymentAttempt> = {}): PaymentAttempt {
  return {
    id, billId: 'bill-A', revision: 1, bindingRevision: 1, amountCents: 10000, effectiveDate: '2026-10-28', source: 'reported',
    lifecycle: 'accepted', evidenceIds: ['obs-0'], confirmationNumber: 'C1', ...o,
  };
}
function al(id: string, attemptId: string, occurrence: string, amountCents: number, o: Partial<Allocation> = {}): Allocation {
  return { id, billId: 'bill-A', attemptId, occurrence, amountCents, ...o };
}

interface Ev { name: string; date: string; claimV: ReturnType<typeof claim> }
const events = (): Ev[] => [
  { name: 'E1 returned, conf C1, $100.00, 2026-11-04', date: '2026-11-04', claimV: claim('returned', [loc(10000, 'paid')], '2026-11-04', { conf: 'C1' }) },
  { name: 'E2 received, conf C1, $100.00, 2026-11-04', date: '2026-11-04', claimV: claim('received', [loc(10000, 'paid')], '2026-11-04', { conf: 'C1' }) },
  { name: 'E3 returned, no number, $100.00, 2026-11-04', date: '2026-11-04', claimV: claim('returned', [loc(10000, 'paid')], '2026-11-04') },
  { name: 'E4 returned, no number, $100.00, 2026-11-20', date: '2026-11-20', claimV: claim('returned', [loc(10000, 'paid')], '2026-11-20') },
  { name: 'E5 received, no number, $100.00, 2026-11-04', date: '2026-11-04', claimV: claim('received', [loc(10000, 'paid')], '2026-11-04') },
];

function decideOn(state: EngineState, e: Ev): Record<string, unknown> {
  const i: DecideInput = input({
    bills: state.host as HostBill[], bindings: state.bindings as never, cycles: state.cycles, attempts: state.attempts,
    allocations: state.allocations, overlays: state.overlays, verdict: verified(at(e.date), 'acmepower.example'), now: at(e.date),
    events: [ev(0, interp('bnd-A1', [e.claimV]))],
  });
  const before = snap(i);
  deepFreeze(i);
  let out: Record<string, unknown>;
  try {
    const ps = decide(i);
    out = {
      event: e.name,
      proposals: ps.map((p) => ({
        outcome: p.outcome, ruleId: p.ruleId, owner: p.owner, occurrence: p.occurrence, candidates: p.candidates,
        changes: p.changes, cards: p.cards.map((c) => ({ kind: c.kind, occurrences: c.occurrences, attempts: c.attempts, payments: c.payments, options: c.options })),
        facts: p.inputs.facts,
      })),
    };
  } catch (err) { out = { event: e.name, thrown: String(err) }; }
  out.argsUnchanged = snap(i) === before;
  return out;
}

function observe(state: EngineState, attemptId: string, withEvents: boolean): Record<string, unknown> {
  const keys = [A, B];
  const per = Object.fromEntries(keys.map((k) => {
    const v = viewOf(state, k);
    const f = v.facts as { emailPayments: unknown[]; withdrawnPayments?: unknown[]; needsPlacing?: unknown[]; scheduled?: unknown };
    const c = v.combined as { remainingCents: number; settled: boolean; basis: string } | null;
    return [k, { rows: f.emailPayments, withdrawn: f.withdrawnPayments ?? null, needsPlacing: f.needsPlacing ?? null, scheduled: f.scheduled ?? null, remaining: c?.remainingCents, settled: c?.settled, basis: c?.basis }];
  }));
  return {
    allocations: state.allocations.map((a, n) => ({ pos: n, id: a.id, occurrence: a.occurrence, amountCents: a.amountCents, reversedAt: a.reversedAt, suspendedAt: a.suspendedAt, mergedAt: a.mergedAt })),
    occurrenceOfAttempt: occOf(state, attemptId) ?? null,
    perCycle: per,
    ...(withEvents ? { decisions: events().map((e) => decideOn(state, e)) } : {}),
  };
}

const base = (attempts: PaymentAttempt[], allocations: Allocation[], cycles: CycleState[] = [cycle(A), cycle(B)]): EngineState => ({
  bindings: [binding()], host: host(), cycles, attempts, allocations, overlays: [], pending: [],
});

// ---------------------------------------------------------------- C18-2a
function c2a(): unknown[] {
  const out: unknown[] = [];
  for (const octId of ['al-1', 'al-2'] as const) {
    const novId = octId === 'al-1' ? 'al-2' : 'al-1';
    const oct = al(octId, 'att-1', A, 10000, { reversedAt: '2026-10-30T12:00:00.000Z' });
    const nov = al(novId, 'att-1', B, 10000, { reversedAt: '2026-11-03T15:00:00.000Z' });
    for (const order of ['oct_first', 'nov_first'] as const) {
      const st = base([att('att-1', { lifecycle: 'failed', endedOn: '2026-11-03' })], order === 'oct_first' ? [oct, nov] : [nov, oct]);
      out.push({ case: `C18-2a Oct id ${octId} (Nov id ${novId}); array ${order}`, ...observe(st, 'att-1', true) });
    }
  }
  return out;
}

// ---------------------------------------------------------------- C18-2b
function c2b(): unknown[] {
  const out: unknown[] = [];
  for (const sRel of ['S_id_above_L', 'S_id_below_L'] as const) {
    const lId = sRel === 'S_id_above_L' ? 'al-1' : 'al-2';
    const sId = sRel === 'S_id_above_L' ? 'al-2' : 'al-1';
    // The split payment: L (6000) live on A, S (4000) suspended on B; the attempt is then withdrawn (undo).
    const L = al(lId, 'att-1', A, 6000);
    const S = al(sId, 'att-1', B, 4000, { suspendedAt: '2026-10-31T10:00:00.000Z' });
    for (const order of ['L_first', 'S_first'] as const) {
      const st = base([att('att-1', { lifecycle: 'withdrawn', withdrawnBy: 'undo' })], order === 'L_first' ? [L, S] : [S, L]);
      const ws = [
        { name: 'W1 received, conf C1, $100.00, 2026-10-29', date: '2026-10-29', claimV: claim('received', [loc(10000, 'paid')], '2026-10-29', { conf: 'C1' }) },
        { name: 'W2 received, no number, $100.00, 2026-10-29 (amount and date within 5 days)', date: '2026-10-29', claimV: claim('received', [loc(10000, 'paid')], '2026-10-29') },
      ];
      const o = observe(st, 'att-1', false);
      out.push({ case: `C18-2b ${sRel}; array ${order}`, ...o, decisions: ws.map((e) => decideOn(st, e)) });
    }
  }
  return out;
}

// ---------------------------------------------------------------- C18-2c
function c2c(): unknown[] {
  const out: unknown[] = [];
  for (const sRel of ['S_id_above_L', 'S_id_below_L'] as const) {
    const lId = sRel === 'S_id_above_L' ? 'al-1' : 'al-2';
    const sId = sRel === 'S_id_above_L' ? 'al-2' : 'al-1';
    for (const order of ['L_first', 'S_first'] as const) {
      const L = al(lId, 'att-1', A, 6000);
      const S = al(sId, 'att-1', B, 4000, { suspendedAt: '2026-10-31T10:00:00.000Z' });
      const st0 = base([att('att-1')], order === 'L_first' ? [L, S] : [S, L]);
      const before = observe(st0, 'att-1', false);
      // The failure: a verified return naming the payment; decided, then applied.
      const ret = { name: 'R returned, conf C1, $100.00, 2026-11-03', date: '2026-11-03', claimV: claim('returned', [loc(10000, 'paid')], '2026-11-03', { conf: 'C1' }) };
      const i: DecideInput = input({
        bills: st0.host as HostBill[], bindings: st0.bindings as never, cycles: st0.cycles, attempts: st0.attempts, allocations: st0.allocations,
        overlays: [], verdict: verified(at(ret.date), 'acmepower.example'), now: at(ret.date), events: [ev(0, interp('bnd-A1', [ret.claimV]))],
      });
      const snapBefore = snap(i);
      deepFreeze(i);
      const ps = decide(i);
      let st1: EngineState = st0;
      ps.forEach((p, n) => { st1 = applyChanges(st1, p.changes, n); });
      st1 = renameProvisional(st1, 's1');
      out.push({
        case: `C18-2c ${sRel}; array ${order}`, argsUnchanged: snap(i) === snapBefore,
        returnDecision: ps.map(proposalOut), beforeReturn: before, afterReturn: { ...observe(st1, 'att-1', true), attemptsAfter: st1.attempts, stateAfter: stateSummary(st1).allocations },
      });
    }
  }
  return out;
}

it('C18-2 a/b/c', () => {
  write('m04_2a', c2a());
  write('m04_2b', c2b());
  write('m04_2c', c2c());
});
