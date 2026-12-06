import { displace } from '../displace';
import type { DisplaceInput } from '../displace';
import { applyChanges } from '../state';
import { cycleFacts } from '../combine';
import { occurrenceOfAttempt } from '../relate';
import type { EngineState } from '../types';
import type { HostBill } from '../../ports/host';
import { at, bill, binding, claim, cycle, ev, input, interp, loc, occ, settledOcc, verified } from './fixturesA';
import { decideStep, deepFreeze, snap, stateSummary, viewOf, write } from './probeLib';

const PREV = 'bill-A@2026-09-15';
const CS2 = 'bill-A@2026-11-10';
const O3 = 'bill-A@2026-11-12';
const OA = 'bill-A@2026-10-15';

function rowsFor(state: EngineState, keys: string[]): Record<string, unknown> {
  const out: Record<string, unknown> = {};
  for (const k of keys) {
    const v = viewOf(state, k);
    const f = v.facts as Record<string, unknown>;
    const c = v.combined as Record<string, unknown> | null;
    out[k] = {
      inHostRead: v.inHostRead, openInRead: state.host.flatMap((b) => b.occurrences).find((o) => o.key === k)?.state ?? null,
      emailRows: f.emailPayments, scheduled: f.scheduled ?? null, withdrawn: f.withdrawnPayments ?? null, needsPlacing: f.needsPlacing ?? null,
      combined: c === null ? null : { owedCents: c.owedCents, remainingCents: c.remainingCents, settled: c.settled, basis: c.basis, notYetScheduledCents: c.notYetScheduledCents, counted: (c.countedPayments as { id: string; amountCents: number }[]).map((p) => `${p.id}:${p.amountCents}`) },
    };
  }
  return out;
}

const marks = (s: EngineState) => s.allocations.map((a) => ({ id: a.id, attemptId: a.attemptId, occurrence: a.occurrence, amountCents: a.amountCents, reversedAt: a.reversedAt, suspendedAt: a.suspendedAt, mergedAt: a.mergedAt }));

function seq2(o: { name: string; twoOpen: boolean }): Record<string, unknown> {
  const hostBefore = (): HostBill[] => [bill({ occurrences: [settledOcc('bill-A', '2026-09-15', 10000, 'pay-0', '2026-09-10'), occ('bill-A', '2026-11-10', { owed: 10000 })] })];
  const hostAfter = (): HostBill[] => [bill({
    occurrences: [
      settledOcc('bill-A', '2026-09-15', 10000, 'pay-0', '2026-09-10'),
      ...(o.twoOpen ? [occ('bill-A', '2026-10-15', { owed: 10000 })] : []),
      occ('bill-A', '2026-11-12', { owed: 10000 }),
    ],
  })];
  let state: EngineState = { bindings: [binding()], host: hostBefore(), cycles: [cycle(PREV), cycle(CS2)], attempts: [], allocations: [], overlays: [], pending: [] };
  const keys = [PREV, OA, CS2, O3];
  const steps: Record<string, unknown>[] = [];
  const snapStep = (label: string, extra: Record<string, unknown> = {}): void => {
    steps.push({ label, ...extra, marks: marks(state), occurrenceOfAttempt: state.attempts.map((a) => [a.id, occurrenceOfAttempt(state, a.id) ?? null]), attempts: state.attempts, cycles: state.cycles, rows: rowsFor(state, keys) });
  };
  snapStep('initial');
  const decideAt = (label: string, step: string, date: string, c: ReturnType<typeof claim>, sentAt?: string): void => {
    const i = input({
      bills: state.host as HostBill[], bindings: state.bindings as never, cycles: state.cycles, attempts: state.attempts, allocations: state.allocations,
      overlays: state.overlays, verdict: verified(at(date), 'acmepower.example'), now: at(date), events: [ev(0, interp('bnd-A1', [c]))],
    });
    void sentAt;
    const r = decideStep(label, state, i, step);
    state = r.after;
    snapStep(label, { decision: r.out.proposals, argsBeforeEqualAfter: r.out.argsBeforeEqualAfter, thrown: r.out.thrown });
  };
  // Step 1: a verified scheduled notice for $100.00 on 2026-11-08, schedule SCH-1.
  decideAt('step 1: verified scheduled notice $100.00 on 2026-11-08, scheduleId SCH-1 (decide)', 's1', '2026-10-21',
    claim('scheduled', [loc(10000, 'scheduled')], '2026-11-08', { scheduleId: 'SCH-1' }));
  // Step 2: displace (the watch read no longer lists CS2; no successor).
  const watchRead = hostAfter();
  const dIn: DisplaceInput = {
    cycles: state.cycles, allocations: state.allocations, attempts: state.attempts, watchRead,
    window: { from: '2026-09-15', through: '2026-11-19' }, today: '2026-10-22', now: '2026-10-22T16:00:00.000Z',
  };
  const b = snap(dIn);
  deepFreeze(dIn);
  const plan = displace(dIn);
  const eq = snap(dIn) === b;
  state = { ...state, host: watchRead };
  plan.proposals.forEach((p, n) => { state = applyChanges(state, p.changes, n); });
  plan.moves.forEach((m, n) => { state = applyChanges(state, m.changes, plan.proposals.length + n); });
  snapStep('step 2: displace (CS2 absent from the read, no successor)', { plan, argsUnchanged: eq });
  // Step 3: reschedule: a verified notice, same scheduleId, new date 2026-11-11 (same amount).
  decideAt('step 3: verified scheduled notice, scheduleId SCH-1, $100.00 now on 2026-11-11 (reschedule; decide)', 's3', '2026-10-23',
    claim('scheduled', [loc(10000, 'scheduled')], '2026-11-11', { scheduleId: 'SCH-1' }));
  // Step 4: confirmation: a verified $100.00 receipt dated 2026-11-11.
  decideAt('step 4: verified $100.00 receipt dated 2026-11-11 (confirmation; decide)', 's4', '2026-11-11',
    claim('received', [loc(10000, 'paid')], '2026-11-11'));
  return { name: o.name, steps };
}

function c2e(o: { name: string; shape: 'base' | 'two_suspended_one_attempt' | 'scheduled_attempt' | 'failed_attempt' | 'withdrawn_attempt' }): Record<string, unknown> {
  const mk = (id: string, amountCents: number, date: string, extra: Record<string, unknown> = {}) => ({
    id, billId: 'bill-A', revision: 1, bindingRevision: 1, amountCents, effectiveDate: date, source: 'reported' as const, lifecycle: 'accepted' as const,
    evidenceIds: ['obs-0'], ...extra,
  });
  const attempts = [mk('att-1', 6000, '2026-10-18',
    o.shape === 'scheduled_attempt' ? { source: 'scheduled', lifecycle: 'scheduled' }
      : o.shape === 'failed_attempt' ? { lifecycle: 'failed', endedOn: '2026-10-19' }
        : o.shape === 'withdrawn_attempt' ? { lifecycle: 'withdrawn', withdrawnBy: 'undo' } : {})];
  const allocations = [{ id: 'al-1', billId: 'bill-A', attemptId: 'att-1', occurrence: CS2, amountCents: o.shape === 'two_suspended_one_attempt' ? 4000 : 6000, suspendedAt: '2026-10-22T16:00:00.000Z' }];
  if (o.shape === 'two_suspended_one_attempt') allocations.push({ id: 'al-2', billId: 'bill-A', attemptId: 'att-1', occurrence: CS2, amountCents: 2000, suspendedAt: '2026-10-22T16:00:00.000Z' });
  const host: HostBill[] = [
    bill({ occurrences: [occ('bill-A', '2026-10-15', { owed: 10000 }), occ('bill-A', '2026-11-12', { owed: 10000 }),
      occ('bill-A', '2026-11-14', { owed: 10000, state: 'settled', payments: [{ paymentId: 'pay-5', amountCents: 10000, paidOn: '2026-10-01' }] }),
      occ('bill-A', '2026-11-16', { owed: 10000, state: 'canceled' }),
      occ('bill-A', '2026-11-18', { owed: 10000 }), occ('bill-A', '2026-11-10', { owed: 10000 })] }),
    bill({ billId: 'bill-B', occurrences: [occ('bill-B', '2026-11-12', { owed: 5000 })] }),
  ];
  const state: EngineState = {
    bindings: [], host, cycles: [cycle(CS2, { displacedAt: '2026-10-22T16:00:00.000Z' })], attempts, allocations, overlays: [], pending: [],
  };
  const keys = ['bill-A@2026-10-15', 'bill-A@2026-11-12', 'bill-A@2026-11-14', 'bill-A@2026-11-16', 'bill-A@2026-11-18', CS2, 'bill-B@2026-11-12'];
  const out: Record<string, unknown> = {};
  for (const k of keys) {
    const f = cycleFacts(k, state);
    const found = host.flatMap((b) => b.occurrences.map((x) => ({ b: b.billId, o: x }))).find((x) => x.o.key === k);
    out[k] = { hostState: found?.o.state, needsPlacing: f.needsPlacing ?? null, emailRows: f.emailPayments };
  }
  return { name: o.name, allocations, attempts: attempts.map((a) => ({ id: a.id, lifecycle: a.lifecycle, source: a.source })), perOccurrence: out };
}

it('C18-2d/2e', () => {
  write('m05_2d', [
    seq2({ name: 'S1 single open cycle after the displacement (read: PREV settled, O3 open)', twoOpen: false }),
    seq2({ name: 'S2 two open cycles after the displacement (read: PREV settled, 2026-10-15 open, O3 open)', twoOpen: true }),
  ]);
  write('m05_2e', [
    c2e({ name: 'N1 accepted payment, one suspended allocation', shape: 'base' }),
    c2e({ name: 'N2 accepted payment, two suspended allocations (4000 + 2000)', shape: 'two_suspended_one_attempt' }),
    c2e({ name: 'N3 scheduled-lifecycle attempt', shape: 'scheduled_attempt' }),
    c2e({ name: 'N4 failed attempt', shape: 'failed_attempt' }),
    c2e({ name: 'N5 withdrawn attempt', shape: 'withdrawn_attempt' }),
  ]);
  void stateSummary;
});
