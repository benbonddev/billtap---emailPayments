import { displace } from '../displace';
import type { DisplaceInput } from '../displace';
import { applyChanges } from '../state';
import type { EngineState } from '../types';
import type { CycleState, Allocation, PaymentAttempt } from '../../records/records';
import type { HostBill, HostOccurrence } from '../../ports/host';
import { allocation, attempt, cycleState, hostBill, occurrence } from './fixturesB';
import { deepFreeze, snap, stateSummary, viewOf, write } from './probeLib';

const O1 = 'bill-A@2026-11-10';       // the replaced / displaced key (S-62's CS2)
const SUCC = 'bill-A@2026-11-13';
const OA = 'bill-A@2026-10-15';        // S-62's O1
const OB = 'bill-A@2026-11-12';        // S-62's O3
const WINDOW = { from: '2026-09-15', through: '2026-11-19' };
const TODAY = '2026-10-22';
const NOW = '2026-10-22T16:00:00.000Z';
const EXP = { amountCents: 10000, basis: 'statement' as const, decisionId: 'd-9' };

function plan(dIn: DisplaceInput, hostBefore: HostBill[], oldKey: string): Record<string, unknown> {
  const state: EngineState = {
    bindings: [], host: hostBefore, cycles: dIn.cycles, attempts: dIn.attempts, allocations: dIn.allocations, overlays: [], pending: [],
  };
  const before = snap(dIn);
  deepFreeze(dIn);
  let p; let thrown;
  try { p = displace(dIn); } catch (e) { thrown = String(e); }
  const equal = snap(dIn) === before;
  let after: EngineState = { ...state, host: dIn.watchRead };
  if (p !== undefined) {
    p.proposals.forEach((pr, n) => { after = applyChanges(after, pr.changes, n); });
    p.moves.forEach((m, n) => { after = applyChanges(after, m.changes, p.proposals.length + n); });
  }
  const oldHostOcc = hostBefore.flatMap((b) => b.occurrences).find((o) => o.key === oldKey) as HostOccurrence;
  const keys = [...new Set([oldKey, ...dIn.watchRead.flatMap((b) => b.occurrences.map((o) => o.key))])];
  return {
    plan: p, thrown, argsUnchanged: equal,
    allocationsBefore: dIn.allocations.map((a) => ({ id: a.id, attemptId: a.attemptId, occurrence: a.occurrence, reversedAt: a.reversedAt, suspendedAt: a.suspendedAt, mergedAt: a.mergedAt })),
    allocationsAfter: after.allocations.map((a) => ({ id: a.id, attemptId: a.attemptId, occurrence: a.occurrence, reversedAt: a.reversedAt, suspendedAt: a.suspendedAt, mergedAt: a.mergedAt })),
    cyclesBefore: dIn.cycles, stateAfter: stateSummary(after),
    viewsBefore: Object.fromEntries(hostBefore.flatMap((b) => b.occurrences.map((o) => [o.key, viewOf(state, o.key)]))),
    viewsAfter: Object.fromEntries(keys.map((k) => [k, viewOf(after, k, k === oldKey ? oldHostOcc : undefined)])),
  };
}

const win = { window: WINDOW, today: TODAY, now: NOW };

// ---------------------------------------------------------------- C18-1c
function c1c(o: { name: string; displaced?: boolean; oneAttempt?: boolean; mergedLinked?: boolean }): Record<string, unknown> {
  const attempts: PaymentAttempt[] = o.oneAttempt === true
    ? [attempt('att-1', 7500, '2026-10-18')]
    : [
      attempt('att-L', 3000, '2026-10-18'),
      attempt('att-R', 2000, '2026-10-17', { lifecycle: 'failed', endedOn: '2026-10-19' }),
      attempt('att-S', 1500, '2026-10-16'),
      attempt('att-M', 1000, '2026-10-15', o.mergedLinked === false ? {} : { linkedPaymentId: 'pay-9' }),
    ];
  const at = (n: string): string => (o.oneAttempt === true ? 'att-1' : n);
  const allocations: Allocation[] = [
    allocation('al-L', at('att-L'), O1, 3000),
    allocation('al-R', at('att-R'), O1, 2000, { reversedAt: '2026-10-19T12:00:00.000Z' }),
    allocation('al-S', at('att-S'), O1, 1500, { suspendedAt: '2026-10-20T12:00:00.000Z' }),
    allocation('al-M', at('att-M'), O1, 1000, { mergedAt: '2026-10-21T12:00:00.000Z' }),
  ];
  const cs: CycleState[] = [
    cycleState(OA),
    cycleState(O1, { expected: EXP, holdEndsAt: '2026-11-11T05:00:00.000Z', backupReminderAt: '2026-11-11T17:00:00.000Z', ...(o.displaced === true ? { displacedAt: '2026-10-20T12:00:00.000Z' } : {}) }),
  ];
  const mergedEntry = o.mergedLinked === false ? [] : [{ paymentId: 'pay-9', amountCents: 1000, paidOn: '2026-10-15', intent: 'partial' as const }];
  const before: HostBill[] = [hostBill([
    occurrence(OA, { owedCents: 10000, remainingCents: 10000 }),
    occurrence(O1, { owedCents: 10000, remainingCents: 10000, payments: mergedEntry }),
  ])];
  const watchRead: HostBill[] = [hostBill([
    occurrence(OA, { owedCents: 10000, remainingCents: 10000 }),
    occurrence(SUCC, { owedCents: 10000, remainingCents: 10000, payments: mergedEntry, replaces: [O1] }),
  ])];
  const dIn: DisplaceInput = { cycles: cs, allocations, attempts, watchRead, ...win };
  return { name: o.name, ...plan(dIn, before, O1) };
}

// ---------------------------------------------------------------- C18-1d
function c1d(o: { name: string; successor: boolean; state?: boolean }): Record<string, unknown> {
  const attempts = [attempt('att-1', 6000, '2026-10-18')];
  const allocations = [allocation('al-1', 'att-1', O1, 6000, { reversedAt: '2026-10-19T12:00:00.000Z' })];
  const cs = [cycleState(OA), o.state === true ? cycleState(O1, { expected: EXP }) : cycleState(O1)];
  const before: HostBill[] = [hostBill([occurrence(OA, { owedCents: 10000, remainingCents: 10000 }), occurrence(O1, { owedCents: 10000, remainingCents: 10000 })])];
  const watchRead: HostBill[] = [hostBill([
    occurrence(OA, { owedCents: 10000, remainingCents: 10000 }),
    occurrence(OB, { owedCents: 10000, remainingCents: 10000, ...(o.successor ? { replaces: [O1] } : {}) }),
  ])];
  const dIn: DisplaceInput = { cycles: cs, allocations, attempts, watchRead, ...win };
  return { name: o.name, ...plan(dIn, before, O1) };
}

// ---------------------------------------------------------------- C18-1e
function c1e(o: { name: string; shape: 'two_attempts' | 'one_attempt_two_allocs' | 'no_attempt_record' | 'scheduled_attempt' | 'settled_occ_in_read' }): Record<string, unknown> {
  let attempts: PaymentAttempt[] = [attempt('att-1', 6000, '2026-10-18'), attempt('att-2', 2000, '2026-10-19')];
  let allocations: Allocation[] = [allocation('al-1', 'att-1', O1, 6000), allocation('al-2', 'att-2', O1, 2000)];
  if (o.shape === 'one_attempt_two_allocs') {
    attempts = [attempt('att-1', 8000, '2026-10-18')];
    allocations = [allocation('al-1', 'att-1', O1, 6000), allocation('al-2', 'att-1', O1, 2000)];
  } else if (o.shape === 'no_attempt_record') {
    attempts = [];
  } else if (o.shape === 'scheduled_attempt') {
    attempts = [attempt('att-1', 6000, '2026-10-30', { source: 'scheduled', lifecycle: 'scheduled' }), attempt('att-2', 2000, '2026-10-19')];
  }
  const cs = [cycleState(OA), cycleState(O1, { expected: EXP, holdEndsAt: '2026-11-11T05:00:00.000Z', backupReminderAt: '2026-11-11T17:00:00.000Z' })];
  const before: HostBill[] = [hostBill([occurrence(OA, { owedCents: 10000, remainingCents: 10000 }), occurrence(O1, { owedCents: 10000, remainingCents: 10000 })])];
  const occs: HostOccurrence[] = [
    occurrence(OA, { owedCents: 10000, remainingCents: 10000 }),
    occurrence(OB, { owedCents: 10000, remainingCents: 10000 }),
  ];
  if (o.shape === 'settled_occ_in_read') occs.push(occurrence('bill-A@2026-11-14', { owedCents: 10000, remainingCents: 0, state: 'settled' }));
  const watchRead: HostBill[] = [hostBill(occs)];
  const dIn: DisplaceInput = { cycles: cs, allocations, attempts, watchRead, ...win };
  return { name: o.name, ...plan(dIn, before, O1) };
}

it('C18-1c/d/e', () => {
  write('m03_1c', [
    c1c({ name: 'V1 four attempts, merged one linked to pay-9, cycle not marked displaced' }),
    c1c({ name: 'V2 as V1, cycle already marked displacedAt', displaced: true }),
    c1c({ name: 'V3 all four allocations on one attempt', oneAttempt: true }),
    c1c({ name: 'V4 as V1, merged allocation without linkedPaymentId', mergedLinked: false }),
  ]);
  write('m03_1d', [
    c1d({ name: 'D1 literal: bare cycle, only a reversed allocation, no successor', successor: false }),
    c1d({ name: 'D2 as D1 but a successor replaces the key', successor: true }),
    c1d({ name: 'D3 substitute: as D1 but the cycle holds an expected amount (email state, no live payment)', successor: false, state: true }),
  ]);
  write('m03_1e', [
    c1e({ name: 'E1 S-62 shape: two attempts, one live allocation each', shape: 'two_attempts' }),
    c1e({ name: 'E2 one attempt with two live allocations', shape: 'one_attempt_two_allocs' }),
    c1e({ name: 'E3 attempt records absent', shape: 'no_attempt_record' }),
    c1e({ name: 'E4 one attempt is scheduled-lifecycle', shape: 'scheduled_attempt' }),
    c1e({ name: 'E5 the read also lists a settled occurrence', shape: 'settled_occ_in_read' }),
  ]);
});
