// Applying a proposal's changes to the engine's in-memory state (S3 notes, item 16). `decide` uses it
// between an email's claims, so each claim is decided against the state the earlier ones leave
// (03 "Outcomes"); S6 maps the same changes to record writes.

import type { OccurrenceKey } from '../core/types';
import type { Allocation, CycleState, Overlay, PaymentAttempt } from '../records/records';
import { canonicalState, ownStated, withCredits, withStated } from './canonical';
import type { DatedFigure } from './canonical';
import { stableStringify } from '../core/digest';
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
  'openRedacted', 'holdEndsAt', 'backupReminderAt', 'shownOwed', 'ownStated', 'credits', 'answered',
] as const satisfies readonly (keyof CycleState)[];

/** What an answer or a statement leaves of a closure: nothing. */
function reopen(cs: Mutable<CycleState>): void {
  delete cs.closedBy;
  delete cs.closedAsOf;
}

/** The day and the marks of a figure, as a change gives them (C12, rule 9). */
function figureOf(amountCents: number, asOf: string | undefined, sent: true | undefined, undated: true | undefined, meaning?: DatedFigure['meaning']): DatedFigure {
  return {
    amountCents, ...(asOf === undefined ? {} : { asOf }), ...(sent === undefined ? {} : { sent }),
    ...(undated === undefined ? {} : { undated }), ...(meaning === undefined ? {} : { meaning }),
  };
}

/** One more notice of a payment, whose schedule rests on the one sent at `rests`: the first is kept beside it (A37). */
function noticed(a: Mutable<PaymentAttempt>, sentAt: string, rests: string | undefined): void {
  const first = [a.firstNoticeAt, a.noticeSentAt, sentAt].filter((at) => at !== undefined).sort()[0];
  if (rests !== undefined) a.noticeSentAt = rests;
  if (first !== undefined && first !== rests) a.firstNoticeAt = first;
}

/** An amount with its day made plain: the cycle's statement date where it has none of its own. */
function dayFrom<A extends { asOf?: string }>(given: A, statementDate: string | undefined): A {
  return given.asOf !== undefined || statementDate === undefined ? given : { ...given, asOf: statementDate };
}

/** An amount with a day of its own only where that is not the cycle's statement date. */
function dayUnless<A extends { asOf?: string }>(given: A, statementDate: string | undefined): A {
  if (given.asOf === undefined || given.asOf !== statementDate) return given;
  const { asOf: _asOf, ...rest } = given;
  return rest as A;
}

/** Keeps what a cycle's own statements gave: as a set only where its amount and its day do not say it all (`ownStated`). */
function keepStated(cs: Mutable<CycleState>, figures: readonly DatedFigure[]): void {
  delete cs.ownStated;
  if (stableStringify(ownStated(cs)) !== stableStringify(figures)) cs.ownStated = figures.slice();
}

/** Of two amounts the one that a cycle's own statements leave: one above $0.00, then the newest, then the larger. */
function leftOf<A extends { readonly amountCents: number; readonly asOf?: string }>(a: A | undefined, b: A | undefined): A | undefined {
  if (a === undefined || b === undefined) return a ?? b;
  if ((a.amountCents > 0) !== (b.amountCents > 0)) return a.amountCents > 0 ? a : b;
  const [on, other] = [a.asOf ?? '', b.asOf ?? ''];
  return on === other ? (a.amountCents >= b.amountCents ? a : b) : on > other ? a : b;
}

/** The newer of two minimums; $0.00 is one too. */
const newerOf = <A extends { readonly asOf?: string }>(a: A | undefined, b: A | undefined): A | undefined =>
  (a === undefined || b === undefined ? a ?? b : (a.asOf ?? '') >= (b.asOf ?? '') ? a : b);

/**
 * What two cycles' own statements gave, joined as if the emails of both had been read for one: every figure with its marks,
 * the newest statement's date, and the amount and the minimum that those leave.
 */
function joinStated(cs: Mutable<CycleState>, held: CycleState, from: CycleState): void {
  const figures = ownStated(from).reduce(withStated, ownStated(held).slice());
  const statementDate = [held.statementDate, from.statementDate].filter((d) => d !== undefined).sort().pop();
  const dayed = <A extends { asOf?: string }>(c: CycleState, a: A | undefined): A | undefined => (a === undefined ? undefined : dayFrom(a, c.statementDate));
  const expected = leftOf(dayed(from, from.expected), dayed(held, held.expected));
  const minimumDue = newerOf(dayed(from, from.minimumDue), dayed(held, held.minimumDue));
  if (statementDate !== undefined) cs.statementDate = statementDate;
  if (expected !== undefined) cs.expected = dayUnless(expected, statementDate);
  if (minimumDue !== undefined) cs.minimumDue = dayUnless(minimumDue, statementDate);
  keepStated(cs, figures);
}

/**
 * Two cycles joined (DD-09: what a replaced occurrence holds moves to the one that replaces it, beside what that already
 * holds): the sets of both, and what their own statements gave. The other fields are the replaced cycle's where it has them.
 */
function joinCycles(cs: Mutable<CycleState>, held: CycleState, from: CycleState): void {
  for (const field of MOVED_FIELDS) if (from[field] !== undefined) (cs as Record<string, unknown>)[field] = from[field];
  if (held.shownOwed !== undefined) cs.shownOwed = (from.shownOwed ?? []).reduce(withStated, held.shownOwed.slice());
  if (held.credits !== undefined) cs.credits = (from.credits ?? []).reduce(withCredits, held.credits.slice());
  joinStated(cs, held, from);
}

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
          if (c.noticeSentAt !== undefined) noticed(a, c.noticeSentAt, c.noticeSentAt);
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
          if (c.noticeSentAt !== undefined) noticed(a, c.noticeSentAt, a.noticeSentAt);
        });
        break;
      case 'set_attempt_status':
        updateAttempt(refId(c.attempt, proposal), (a) => {
          a.lifecycle = c.lifecycle;
          a.endedOn = c.endedOn;
          if (!a.evidenceIds.includes(c.observationId)) a.evidenceIds.push(c.observationId);
          if (c.linkedPaymentId !== undefined) a.linkedPaymentId = c.linkedPaymentId;
          if (c.endedSentOn !== undefined) a.endedSentOn = c.endedSentOn;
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
          const stated = ownStated(cs).slice();
          const asOf = c.figuresAsOf ?? c.statementDate;
          const dated = asOf === undefined ? {} : { asOf };
          if (cs.expected !== undefined) cs.expected = dayFrom(cs.expected, cs.statementDate);
          if (cs.minimumDue !== undefined) cs.minimumDue = dayFrom(cs.minimumDue, cs.statementDate);
          if (c.statementDate !== undefined) cs.statementDate = c.statementDate;
          if (c.expected !== undefined) {
            // A $0.00 replaces no statement's amount and keeps the user's (C12, "One order over the cycle's own statements").
            if (c.expected.amountCents > 0 || cs.expected === undefined || cs.expected.amountCents === 0) {
              cs.expected = { amountCents: c.expected.amountCents, basis: c.expected.basis, decisionId: null, ...dated };
            }
            if (c.expected.amountCents > 0) delete cs.settledAmount;
            const sent = c.figuresSent ?? c.undated;
            stated.splice(0, stated.length, ...withStated(stated, figureOf(c.expected.amountCents, asOf, sent, c.undated, c.meaning)));
          }
          if (c.minimumDueCents !== undefined) cs.minimumDue = { amountCents: c.minimumDueCents, decisionId: null, ...dated };
          if (cs.expected !== undefined) cs.expected = dayUnless(cs.expected, cs.statementDate);
          if (cs.minimumDue !== undefined) cs.minimumDue = dayUnless(cs.minimumDue, cs.statementDate);
          keepStated(cs, stated);
        });
        break;
      case 'note_stated':
        updateCycle(c.occurrence, (cs) => {
          keepStated(cs, withStated(ownStated(cs), figureOf(c.amountCents, c.statementDate, c.sent, c.undated, c.meaning)));
        });
        break;
      case 'note_owed':
        updateCycle(c.occurrence, (cs) => {
          cs.shownOwed = withStated(cs.shownOwed ?? [], { ...figureOf(c.amountCents, c.statementDate, c.sent, c.undated), asOf: c.statementDate });
        });
        break;
      case 'note_credit': {
        const { kind: _kind, occurrence, ...credit } = c;
        updateCycle(occurrence, (cs) => { cs.credits = withCredits(cs.credits ?? [], credit); });
        break;
      }
      case 'answer_balance': {
        const { kind: _kind, occurrence, ...answer } = c;
        updateCycle(occurrence, (cs) => {
          reopen(cs);
          cs.balanceAssertion = { amountCents: c.amountCents, statementDate: c.on, decisionId: null };
          cs.answered = { ...answer, counted: answer.counted.slice(), read: answer.read.slice() };
        });
        break;
      }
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
        updateCycle(c.occurrence, reopen);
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
        updateCycle(c.to, (cs) => { joinCycles(cs, { ...cs }, from); });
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
          ...(c.status === undefined ? {} : { status: c.status }), decisionId: null,
        };
        if (c.failedOn !== undefined) o.failedOn = c.failedOn;
        // The overlay it replaces may hold the user's own correction of the entry (its amount or date); a confirmation
        // or failure keeps it (cycle 9, P2: the entry as it stands is what later claims are matched against).
        // Whatever its status: a failure keeps what the user said the payment was too (cycle 10).
        // So does the first number and schedule ID that an email gave for it, the day of the first that confirmed it, and a
        // confirmation under a mere notice (A32, A43). The number of a bounce is not taken over by a confirmation after it.
        const failed = c.status === 'failed';
        for (const x of overlays) {
          if (x.paymentId !== c.paymentId) continue;
          if (x.amountCents !== undefined) o.amountCents = x.amountCents;
          if (x.effectiveDate !== undefined) o.effectiveDate = x.effectiveDate;
          if (x.confirmationNumber !== undefined && (failed || x.status !== 'failed')) o.confirmationNumber = x.confirmationNumber;
          if (x.scheduleId !== undefined) o.scheduleId = x.scheduleId;
          if (x.confirmedOn !== undefined) o.confirmedOn = x.confirmedOn;
          if (c.status === undefined && x.status === 'confirmed') o.status = x.status;
        }
        if (c.confirmationNumber !== undefined && o.confirmationNumber === undefined) o.confirmationNumber = c.confirmationNumber;
        if (c.scheduleId !== undefined && o.scheduleId === undefined) o.scheduleId = c.scheduleId;
        if (c.confirmedOn !== undefined && o.confirmedOn === undefined) o.confirmedOn = c.confirmedOn;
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
