// One rule for an allocation's state and one for the allocation that last held a payment (S3 notes, A29 (3), A30 (3);
// code review cycle 18, F6). Every reader that asks whether an allocation is live, suspended or ended, or which of a
// payment's allocations holds it, goes through these two, so no reader decides by array position or by a rule of its
// own. Pure; a leaf module (the combined view and the relation tests both read it), re-exported from `relate`.

import type { Allocation } from '../records/records';
import type { EngineState } from './types';

/**
 * An allocation's state: `reversed` when `reversedAt` is set; else `merged` when `mergedAt` is set; else `suspended`
 * when `suspendedAt` is set (DD-09: displaced, waiting for its picker); else `live`. A reversal ends an allocation
 * whatever happened to it before (a failure reverses a suspended allocation too).
 */
export function allocationState(a: Allocation): 'reversed' | 'merged' | 'suspended' | 'live' {
  if (a.reversedAt !== undefined) return 'reversed';
  if (a.mergedAt !== undefined) return 'merged';
  if (a.suspendedAt !== undefined) return 'suspended';
  return 'live';
}

const cmp = (a: string, b: string): number => (a < b ? -1 : a > b ? 1 : 0);

/** 2 for live, 1 for suspended, 0 for ended (reversed or merged). */
function holdRank(a: Allocation): number {
  const s = allocationState(a);
  return s === 'live' ? 2 : s === 'suspended' ? 1 : 0;
}

/**
 * Whether `a` holds its payment ahead of `b` (two allocations of one payment): a live one first, else a suspended one
 * (the least `id` among several of either); else the one ended last, by `reversedAt ?? mergedAt` (canonical instants,
 * compared as text); of several ended at that instant, one never suspended before one that was (a failure that
 * reverses a live and a suspended allocation together leaves the payment where it was counted), then the greatest
 * `id`. The order is total over distinct ids, so the result never depends on the order the allocations are supplied in.
 */
function holdsBefore(a: Allocation, b: Allocation): boolean {
  const ra = holdRank(a);
  const rb = holdRank(b);
  if (ra !== rb) return ra > rb;
  if (ra > 0) return cmp(a.id, b.id) < 0;
  const ended = cmp(a.reversedAt ?? a.mergedAt ?? '', b.reversedAt ?? b.mergedAt ?? '');
  if (ended !== 0) return ended > 0;
  const neverSuspended = (x: Allocation): number => (x.suspendedAt === undefined ? 1 : 0);
  if (neverSuspended(a) !== neverSuspended(b)) return neverSuspended(a) > neverSuspended(b);
  return cmp(a.id, b.id) > 0;
}

/** The allocation that last held a payment, among that payment's allocations (NOTES A29 (3), A30 (3)). */
export function lastHeldOf(allocations: readonly Allocation[]): Allocation | undefined {
  let held: Allocation | undefined;
  for (const a of allocations) if (held === undefined || holdsBefore(a, held)) held = a;
  return held;
}

/**
 * NOTES A29 (3), A30 (3): "the allocation that last held it, live if any, else the one reversed last". Among the
 * attempt's allocations: a live one; else a suspended one; else the one ended last (`lastHeldOf`).
 */
export function lastHeldAllocation(state: EngineState, attemptId: string): Allocation | undefined {
  return lastHeldOf(state.allocations.filter((a) => a.attemptId === attemptId));
}
