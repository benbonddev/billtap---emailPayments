// Applying a proposal's changes to the engine's in-memory state (S3 notes, item 16). `decide` uses it
// between an email's claims, so each claim is decided against the state the earlier ones leave
// (03 "Outcomes"); S6 maps the same changes to record writes.

import type { OccurrenceKey } from '../core/types';
import type { Allocation, CycleState, Overlay, PaymentAttempt } from '../records/records';
import { canonicalState } from './canonical';
import type { Change, EngineState, RecordRef } from './types';

/** The ID a new record takes inside one decide call; S6 renames it `${decisionId}:${local}`. */
export function provisionalId(proposal: number, local: number): string {
  return `@${proposal}:${local}`;
}

/** A reference to a record by ID: a provisional ID of this decide call becomes `{ proposal, local }` (cycle 1, P2). */
export function refTo(id: string): RecordRef {
  const m = /^@(\d+):(\d+)$/.exec(id);
  return m === null ? { id } : { proposal: Number(m[1]), local: Number(m[2]) };
}

export function refId(ref: RecordRef, proposal: number): string {
  return 'id' in ref ? ref.id : provisionalId(ref.proposal ?? proposal, ref.local);
}

type Mutable<T> = { -readonly [K in keyof T]: T[K] };

/** The email-side fields of a cycle that a lineage move carries to the replacing occurrence (DD-09). */
const MOVED_FIELDS = [
  'statementDate', 'expected', 'minimumDue', 'settledAmount', 'closedBy', 'closedAsOf', 'balanceAssertion', 'closedRedacted',
  'openRedacted', 'holdEndsAt', 'backupReminderAt',
] as const satisfies readonly (keyof CycleState)[];

/** The cycle's state, or a fresh one from the host read (the app writes it before anything that belongs to the cycle). */
export function cycleStateOrNew(state: EngineState, key: OccurrenceKey): CycleState {
  const existing = state.cycles.find((c) => c.occurrence === key);
  if (existing !== undefined) return existing;
  for (const bill of state.host) {
    const occurrence = bill.occurrences.find((o) => o.key === key);
    if (occurrence !== undefined) {
      return {
        occurrence: key, billId: bill.billId, dueDate: occurrence.dueDate, closedRedacted: false,
        cycleRevision: 0, planRevision: 0, planDigest: '',
      };
    }
  }
  throw new Error(`no occurrence ${key} in the host read`);
}

/** Returns the state with the changes applied; the input state is never modified. */
export function applyChanges(supplied: EngineState, changes: readonly Change[], proposal: number): EngineState {
  const state = canonicalState(supplied);
  let attempts = state.attempts.slice();
  let allocations = state.allocations.slice();
  let overlays = state.overlays.slice();
  let cycles = state.cycles.slice();
  let bindings = state.bindings.slice();

  const updateAttempt = (id: string, f: (a: Mutable<PaymentAttempt>) => void): void => {
    attempts = attempts.map((a) => {
      if (a.id !== id) return a;
      const copy: Mutable<PaymentAttempt> = { ...a, evidenceIds: a.evidenceIds.slice() };
      f(copy);
      return copy;
    });
  };
  const updateAllocation = (id: string, f: (a: Mutable<Allocation>) => void): void => {
    allocations = allocations.map((a) => {
      if (a.id !== id) return a;
      const copy: Mutable<Allocation> = { ...a };
      f(copy);
      return copy;
    });
  };
  const updateCycle = (key: OccurrenceKey, f: (c: Mutable<CycleState>) => void): void => {
    const current = cycleStateOrNew({ ...state, cycles }, key);
    const copy: Mutable<CycleState> = { ...current };
    f(copy);
    const i = cycles.findIndex((c) => c.occurrence === key);
    if (i >= 0) cycles[i] = copy;
    else cycles.push(copy);
    cycles = cycles.slice();
  };

  for (const c of changes) {
    switch (c.kind) {
      case 'create_attempt': {
        const a: Mutable<PaymentAttempt> = {
          id: provisionalId(proposal, c.local), billId: c.billId, revision: 1, bindingRevision: c.bindingRevision,
          amountCents: c.amountCents, effectiveDate: c.effectiveDate, source: c.source, lifecycle: c.lifecycle,
          evidenceIds: c.evidenceIds.slice(),
        };
        if (c.confirmationNumber !== undefined) a.confirmationNumber = c.confirmationNumber;
        if (c.scheduleId !== undefined) a.scheduleId = c.scheduleId;
        if (c.noticeSentAt !== undefined) a.noticeSentAt = c.noticeSentAt;
        attempts.push(a);
        break;
      }
      case 'reschedule_attempt':
        updateAttempt(refId(c.attempt, proposal), (a) => {
          a.amountCents = c.amountCents;
          a.effectiveDate = c.effectiveDate;
          if (c.noticeSentAt !== undefined) a.noticeSentAt = c.noticeSentAt;
          if (!a.evidenceIds.includes(c.observationId)) a.evidenceIds.push(c.observationId);
        });
        break;
      case 'attach_evidence':
        updateAttempt(refId(c.attempt, proposal), (a) => {
          if (!a.evidenceIds.includes(c.observationId)) a.evidenceIds.push(c.observationId);
          if (c.upgrade !== undefined) {
            a.source = c.upgrade.source;
            a.lifecycle = c.upgrade.lifecycle;
          }
          if (c.confirmationNumber !== undefined && a.confirmationNumber === undefined) a.confirmationNumber = c.confirmationNumber;
        });
        break;
      case 'set_attempt_status':
        updateAttempt(refId(c.attempt, proposal), (a) => {
          a.lifecycle = c.lifecycle;
          a.endedOn = c.endedOn;
          if (!a.evidenceIds.includes(c.observationId)) a.evidenceIds.push(c.observationId);
          if (c.linkedPaymentId !== undefined) a.linkedPaymentId = c.linkedPaymentId;
        });
        break;
      case 'allocate':
        allocations.push({
          id: provisionalId(proposal, c.local), billId: c.billId, attemptId: refId(c.attempt, proposal),
          occurrence: c.occurrence, amountCents: c.amountCents,
        });
        break;
      case 'reverse_allocation':
        updateAllocation(c.allocationId, (a) => { a.reversedAt = c.at; });
        break;
      case 'suspend_allocation':
        updateAllocation(c.allocationId, (a) => { a.suspendedAt = c.at; });
        break;
      case 'reallocate':
        updateAllocation(c.allocationId, (a) => { a.occurrence = c.occurrence; });
        break;
      case 'set_settled_amount':
        updateCycle(c.occurrence, (cs) => {
          cs.settledAmount = { amountCents: c.amountCents, basis: c.basis, decisionId: null, replacedCents: c.replacedCents };
        });
        break;
      case 'apply_statement':
        updateCycle(c.occurrence, (cs) => {
          if (c.statementDate !== undefined) cs.statementDate = c.statementDate;
          if (c.expected !== undefined) {
            cs.expected = { amountCents: c.expected.amountCents, basis: c.expected.basis, decisionId: null };
            delete cs.settledAmount;
          }
          if (c.minimumDueCents !== undefined) cs.minimumDue = { amountCents: c.minimumDueCents, decisionId: null };
        });
        break;
      case 'set_balance_assertion':
        updateCycle(c.occurrence, (cs) => {
          cs.balanceAssertion = { amountCents: c.amountCents, statementDate: c.statementDate, decisionId: null };
        });
        break;
      case 'set_closure':
        updateCycle(c.occurrence, (cs) => {
          cs.closedBy = c.closedBy;
          if (c.asOf !== undefined) cs.closedAsOf = c.asOf;
          else delete cs.closedAsOf;
        });
        break;
      case 'clear_closure':
        updateCycle(c.occurrence, (cs) => {
          delete cs.closedBy;
          delete cs.closedAsOf;
        });
        break;
      case 'set_hold':
        // The hold's instants are S4's (S3 notes, item 2); S3 records nothing on the cycle for it.
        break;
      case 'end_hold':
        if (cycles.some((cs) => cs.occurrence === c.occurrence && (cs.holdEndsAt !== undefined || cs.backupReminderAt !== undefined))) {
          updateCycle(c.occurrence, (cs) => {
            delete cs.holdEndsAt;
            delete cs.backupReminderAt;
          });
        }
        break;
      case 'set_displaced':
        updateCycle(c.occurrence, (cs) => { cs.displacedAt = c.at; });
        break;
      case 'move_cycle_state': {
        const from = cycles.find((cs) => cs.occurrence === c.from);
        if (from === undefined) break;
        updateCycle(c.to, (cs) => {
          for (const field of MOVED_FIELDS) {
            const value = from[field];
            if (value !== undefined) (cs as Record<string, unknown>)[field] = value;
          }
        });
        updateCycle(c.from, (cs) => {
          for (const field of MOVED_FIELDS) delete (cs as Record<string, unknown>)[field];
          cs.closedRedacted = false;
          cs.displacedAt = c.at;
        });
        break;
      }
      case 'put_overlay': {
        const o: Mutable<Overlay> = {
          id: provisionalId(proposal, c.local), billId: c.billId, paymentId: c.paymentId, evidenceIds: c.evidenceIds.slice(),
          status: c.status, decisionId: null,
        };
        if (c.failedOn !== undefined) o.failedOn = c.failedOn;
        // The overlay it replaces may hold the user's own correction of the entry (its amount or date); a confirmation
        // or failure keeps it (cycle 9, P2: the entry as it stands is what later claims are matched against).
        // Whatever its status: a failure keeps what the user said the payment was too (cycle 10).
        const failed = c.status === 'failed';
        for (const x of overlays) {
          if (x.paymentId !== c.paymentId) continue;
          if (x.amountCents !== undefined) o.amountCents = x.amountCents;
          if (x.effectiveDate !== undefined) o.effectiveDate = x.effectiveDate;
        }
        overlays = overlays.filter((x) => x.paymentId !== c.paymentId || (x.status === 'failed') !== failed);
        overlays.push(o);
        break;
      }
      case 'update_binding':
        bindings = bindings.map((b) => (b.bindingId === c.bindingId ? { ...b, statementSeen: true } : b));
        break;
    }
  }
  // Canonical order out, so the state the next reader gets never depends on append order (cycle 18).
  return canonicalState({ ...state, attempts, allocations, overlays, cycles, bindings });
}
