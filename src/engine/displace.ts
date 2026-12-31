// The displacement rule (DD-09; C4a "Displacement"; S3 notes, section 7): an occurrence holding email
// state that a watch read covering its date no longer shows. Pure: `today` is the caller's device date.

import type { CivilDate, Instant, OccurrenceKey } from '../core/types';
import type { HostBill } from '../ports/host';
import type { Allocation, CycleState, PaymentAttempt } from '../records/records';
import { allocationState } from './allocation';
import { canonicalDisplaceInput } from './canonical';
import type { CardSpec, Change, DecisionProposal } from './types';

export interface DisplaceInput {
  readonly cycles: readonly CycleState[];
  readonly allocations: readonly Allocation[];
  readonly attempts: readonly PaymentAttempt[];
  /** The watch read: every bill the module binds that the read covered. */
  readonly watchRead: readonly HostBill[];
  /** The civil dates the watch read covered. */
  readonly window: { readonly from: CivilDate; readonly through: CivilDate };
  readonly today: CivilDate;
  readonly now: Instant;
}

/** A lineage move (not a decision): re-key a displaced occurrence's records to the one that replaces it. */
export interface CycleMove {
  readonly billId: string;
  readonly from: OccurrenceKey;
  readonly to: OccurrenceKey;
  readonly changes: readonly Change[];
}

/** The proposals for the pickers, without `inputs` (the app records the read it made). */
export type DisplacementProposal = Omit<DecisionProposal, 'inputs'>;

export interface DisplacementPlan {
  readonly proposals: readonly DisplacementProposal[];
  readonly moves: readonly CycleMove[];
}

const live = (a: Allocation): boolean => allocationState(a) === 'live';

/**
 * Holds email state: a live allocation, a statement's date or minimum due, an expected or settled amount, a balance
 * assertion, a closure or a hold, a figure, a refund or the user's answer (every field a move carries; cycle 13; C12).
 */
function holdsEmailState(cs: CycleState, allocations: readonly Allocation[]): boolean {
  return allocations.some((a) => a.occurrence === cs.occurrence && live(a)) || cs.statementDate !== undefined ||
    cs.minimumDue !== undefined || cs.expected !== undefined || cs.settledAmount !== undefined || cs.balanceAssertion !== undefined ||
    cs.shownOwed !== undefined || cs.ownStated !== undefined || cs.credits !== undefined || cs.answered !== undefined ||
    cs.closedBy !== undefined || cs.holdEndsAt !== undefined || cs.backupReminderAt !== undefined;
}

export function displace(supplied: DisplaceInput): DisplacementPlan {
  // One canonical order before any reader runs (principle 3; cycle 18).
  const input = canonicalDisplaceInput(supplied);
  const proposals: DisplacementProposal[] = [];
  const moves: CycleMove[] = [];
  const cycles = input.cycles.slice().sort((a, b) => (a.occurrence < b.occurrence ? -1 : a.occurrence > b.occurrence ? 1 : 0));
  for (const cs of cycles) {
    const bill = input.watchRead.find((b) => b.billId === cs.billId);
    if (bill === undefined || bill.status === 'deleted' || bill.status === 'canceled') continue;
    if (cs.dueDate < input.today || cs.dueDate < input.window.from || cs.dueDate > input.window.through) continue;
    if (bill.occurrences.some((o) => o.key === cs.occurrence)) continue;
    if (cs.displacedAt !== undefined) continue;
    const successor = bill.occurrences.find((o) => (o.replaces ?? []).includes(cs.occurrence));
    const byId = (a: Allocation, b: Allocation): number => (a.id < b.id ? -1 : a.id > b.id ? 1 : 0);
    // DD-09: "the open email state of a replaced key moves to the replacing key in one commit". An ended payment's row
    // and its add-back sit on the cycle of the allocation that last held it (A29 (3), A30 (3)), so the move re-keys
    // every allocation of the key, reversed, suspended and merged ones with their marks unchanged, and a key whose only
    // email state is such an allocation moves too (cycle 18, F1). With no successor, the gate is today's.
    const every = input.allocations.filter((a) => a.occurrence === cs.occurrence).sort(byId);
    if (!holdsEmailState(cs, input.allocations) && (successor === undefined || every.length === 0)) continue;
    const here = every.filter(live);
    if (successor !== undefined) {
      moves.push({
        billId: cs.billId, from: cs.occurrence, to: successor.key,
        changes: [
          ...every.map((a): Change => ({ kind: 'reallocate', allocationId: a.id, occurrence: successor.key })),
          { kind: 'move_cycle_state', from: cs.occurrence, to: successor.key, at: input.now },
        ],
      });
      continue;
    }
    // Each payment with live allocations here gets one picker (DD-09; one per suspended payment).
    const offered = [...new Set(bill.occurrences.filter((o) => o.state === 'open').map((o) => o.key))].sort();
    const options = offered.map((occurrence) => ({ billId: bill.billId, occurrence }));
    const byAttempt = new Map<string, Allocation[]>();
    for (const a of here) byAttempt.set(a.attemptId, [...(byAttempt.get(a.attemptId) ?? []), a]);
    let first = true;
    for (const [attemptId, allocations] of byAttempt) {
      const attempt = input.attempts.find((x) => x.id === attemptId);
      const changes: Change[] = allocations.map((a) => ({ kind: 'suspend_allocation' as const, allocationId: a.id, at: input.now }));
      if (first) {
        changes.push({ kind: 'end_hold', occurrence: cs.occurrence }, { kind: 'set_displaced', occurrence: cs.occurrence, at: input.now });
        first = false;
      }
      const amountCents = allocations.reduce((s, a) => s + a.amountCents, 0);
      const card: CardSpec = {
        kind: 'displaced_payment', billIds: [bill.billId], occurrences: options.map((o) => o.occurrence), actions: ['pick', 'reject'],
        amountCents, ...(attempt !== undefined ? { paidOn: attempt.effectiveDate } : {}), verified: attempt?.source === 'reported',
        priority: 'medium', wording: { reasonCode: 'displaced_payment', params: {} }, attempts: [{ id: attemptId }], options,
      };
      proposals.push({
        subject: { kind: 'cycle', occurrence: cs.occurrence, prompt: 'displaced_payment', attemptId },
        billId: bill.billId, occurrence: cs.occurrence, outcome: 'ask', ruleId: 'DD-09.displaced', result: 'asked',
        reasons: [{ code: 'cycle_changed', params: {} }], owner: { kind: 'existing_attempt', attemptId },
        candidates: [], changes, effects: [], cards: [card],
      });
    }
    if (byAttempt.size === 0) {
      // Email state without a payment (an expected amount, a closure, a hold): marked displaced, its hold ended; it counts nowhere.
      moves.push({
        billId: cs.billId, from: cs.occurrence, to: cs.occurrence,
        changes: [{ kind: 'end_hold', occurrence: cs.occurrence }, { kind: 'set_displaced', occurrence: cs.occurrence, at: input.now }],
      });
    }
  }
  return { proposals, moves };
}
