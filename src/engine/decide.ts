// decide (C4): an email's claims, each against the state the earlier ones leave, in 03's order, one
// proposal per decision (S3 notes, sections 2 to 6).

import { bankingCalendar } from '../core/bankingCalendar';
import type { BankingCalendar } from '../core/bankingCalendar';
import { stableStringify } from '../core/digest';
import { addDays } from '../core/civilDate';
import type { Cents, CivilDate, OccurrenceKey } from '../core/types';
import type { HostBill } from '../ports/host';
import type { Claim, CycleState, OwnerResolution, PaymentAttempt, Verdict } from '../records/records';
import {
  anyEndedSince, billerDue, clearedBy, combinedOf, countedNames, cycleFacts, emailHeldByBilltap, findOccurrence, pastDueToldAgain, statementsMayCount,
} from './combine';
import { lastHeldOf } from './allocation';
import type {
  ClaimFacts, CommonFacts, CorrectionFacts, CreditFacts, Mail, OwnerCount, PastDueFacts, ReceivedFacts, ScheduledFacts,
  Source, StatementFacts, Trust,
} from './facts';
import type { Candidate, CandidateResolution, EventOwner, OwnerInput } from './owner';
import {
  SEVERAL_PRECEDENCE, actedOn, entryEnded, namesScheduled, optionsOf, pastDueCycle, primaryClaim, resolveCandidateFor, resolveEvent,
  withoutPayment,
} from './owner';
import {
  acceptSigner, acceptedSignerOf, amountOf, displayAmount, cycleOf, holdMoney, isDuplicatedHeader, isOpen, matchAmount,
  occurrenceOfAttempt, occurrencesInOrder, statementAmount, statementDateOf,
} from './relate';
import { firstMatch, resultOf } from './rules';
import type { OutcomeRule } from './rules';
import { KIND_RANK } from './claimOrder';
import { canonicalInput, canonicalState, figuresShown, ownStated, sortByKey, trackedFigures, withStated } from './canonical';
import type { DatedFigure } from './canonical';
import { applyChanges, refId, refTo } from './state';
import type {
  CardSpec, Change, ClaimView, CombinedCycle, DecideInput, DecisionContext, DecisionProposal, Effect, EngineEvent, EngineState, Reason, RecordRef,
} from './types';

/** One decision to make: a claim of an event's single owner, or an event with no single owner. */
interface Unit {
  readonly event: EngineEvent;
  readonly eventKey: string;
  readonly kind: Claim['kind'];
  /** The claim decided, for a single owner; null for an `eventIndex:owner` decision. */
  readonly claim: ClaimView | null;
  readonly owner: EventOwner;
}

/** The parts of the input every decision reads besides the state. */
export interface DecideEnv {
  readonly observation: DecideInput['observation'];
  readonly copyOf: DecideInput['copyOf'];
  readonly freshness: DecideInput['freshness'];
  readonly calendarClosures: DecideInput['calendar'];
  readonly calendar: BankingCalendar;
  readonly homeZone: DecideInput['homeZone'];
  readonly now: DecideInput['now'];
  /** Every event of the email, for what one claim says about another (03 "Still current"; cycle 3, P1). */
  readonly events: readonly EngineEvent[];
}

export function envOf(input: DecideInput): DecideEnv {
  return {
    observation: input.observation,
    copyOf: input.copyOf,
    freshness: input.freshness,
    calendarClosures: input.calendar,
    calendar: bankingCalendar(input.calendar),
    homeZone: input.homeZone,
    now: input.now,
    events: input.events,
  };
}

function stateOf(input: EngineState): EngineState {
  return {
    bindings: input.bindings, host: input.host, cycles: input.cycles, attempts: input.attempts,
    allocations: input.allocations, overlays: input.overlays, pending: input.pending,
    ...(input.reportedFailures !== undefined ? { reportedFailures: input.reportedFailures } : {}),
  };
}

/** A claim's place in 03's deciding order: kind rank, then (within one rank) the earlier date, then kind (cycle 18). */
const claimKey = (c: ClaimView): readonly (string | number)[] => [KIND_RANK[c.kind], c.effectiveDate, c.kind];

/** The units an event gives under an owner, in 03's order. */
export function unitsOf(event: EngineEvent, owner: EventOwner): Unit[] {
  if (owner.kind === 'single') {
    // Several open cycles of one bill are no single owner either (DD-47): the event is one `:owner` decision.
    const severalCycles = owner.res.cycles !== undefined;
    return sortByKey(owner.res.cand.claims, claimKey)
      .slice(0, severalCycles ? 1 : undefined)
      .map((claim) => ({ event, eventKey: severalCycles ? `${event.eventIndex}:owner` : `${event.eventIndex}:${claim.kind}`, kind: claim.kind, claim, owner }));
  }
  const kinds = new Set(event.interpretations.flatMap((i) => i.claims.map((c) => c.kind)));
  const kind = SEVERAL_PRECEDENCE.find((k) => kinds.has(k));
  if (kind === undefined) return [];
  return [{ event, eventKey: `${event.eventIndex}:owner`, kind, claim: null, owner }];
}

/**
 * 03's deciding order of units: kind rank, then event index (across events, as built: B2), then within one event the
 * claim's date and kind, then the claim's canonical JSON. Total, so the order never rests on a stable sort or on the
 * order claims were supplied in (principle 3; cycle 18). A unit with no claim is its event's only unit.
 */
function compareUnits(a: Unit, b: Unit): number {
  const rank = KIND_RANK[a.kind] - KIND_RANK[b.kind] || a.event.eventIndex - b.event.eventIndex;
  if (rank !== 0) return rank;
  const da = a.claim?.effectiveDate ?? '';
  const db = b.claim?.effectiveDate ?? '';
  if (da !== db) return da < db ? -1 : 1;
  if (a.kind !== b.kind) return a.kind < b.kind ? -1 : 1;
  const sa = stableStringify(a.claim);
  const sb = stableStringify(b.claim);
  return sa < sb ? -1 : sa > sb ? 1 : 0;
}

/** A problem that makes an email's evidence malformed: the seam refuses it, so nothing is decided (C6; DD-47). */
export type MalformedEvidence =
  | {
      readonly kind: 'repeated_key';
      readonly eventIndex: number;
      readonly binding: { readonly bindingId: string; readonly revision: number };
      readonly claimKind: Claim['kind'];
      readonly reason: 'malformed_evidence';
    }
  | { readonly kind: 'repeated_event_index'; readonly eventIndex: number };

/**
 * The problems that make an email's events malformed, in canonical order; empty when well formed (cycle 18, F5). An
 * interpretation holding two claims of one kind repeats a decision key (`eventIndex:kind`; C6: the seam answers
 * `malformed_evidence`), and two events with one index repeat a position (an event index is a position, HANDOFF:195).
 * A kind repeated across events or across interpretations of one event is well formed.
 */
export function malformedEvidence(events: readonly EngineEvent[]): MalformedEvidence[] {
  const problems: MalformedEvidence[] = [];
  const indexes = new Map<number, number>();
  for (const e of events) indexes.set(e.eventIndex, (indexes.get(e.eventIndex) ?? 0) + 1);
  for (const [eventIndex, count] of indexes) if (count > 1) problems.push({ kind: 'repeated_event_index', eventIndex });
  for (const e of events) {
    for (const i of e.interpretations) {
      const kinds = new Map<Claim['kind'], number>();
      for (const c of i.claims) kinds.set(c.kind, (kinds.get(c.kind) ?? 0) + 1);
      for (const [claimKind, count] of kinds) {
        if (count > 1) {
          problems.push({
            kind: 'repeated_key', eventIndex: e.eventIndex, binding: { bindingId: i.binding.bindingId, revision: i.binding.revision },
            claimKind, reason: 'malformed_evidence',
          });
        }
      }
    }
  }
  // Canonical order: by event index, then problem kind, binding and claim kind; a problem found twice (two events of
  // one index reading alike) is listed once.
  const ordered = sortByKey(problems, (p) => p.kind === 'repeated_key'
    ? [p.eventIndex, p.kind, p.binding.bindingId, p.binding.revision, KIND_RANK[p.claimKind], p.claimKind]
    : [p.eventIndex, p.kind]);
  return ordered.filter((p, n) => n === 0 || stableStringify(p) !== stableStringify(ordered[n - 1]));
}

/** Refuses malformed evidence: throws an `Error` naming each problem, deciding nothing (C6; DD-47; cycle 18). */
export function refuseMalformed(events: readonly EngineEvent[]): void {
  const problems = malformedEvidence(events);
  if (problems.length === 0) return;
  const named = problems.map((p) => (p.kind === 'repeated_key'
    ? `repeated_key (event ${p.eventIndex}, binding ${p.binding.bindingId} revision ${p.binding.revision}, kind ${p.claimKind}): ${p.reason}`
    : `repeated_event_index (event ${p.eventIndex})`));
  throw new Error(`malformed evidence: ${named.join('; ')}`);
}

/** C4 `decide`: one proposal per decision, in 03's order, each against the state the earlier ones leave. */
export function decide(supplied: DecideInput): DecisionProposal[] {
  refuseMalformed(supplied.events);
  // One canonical order before any reader runs: supply order never decides (principle 3; 03:21; cycle 18).
  const input = canonicalInput(supplied);
  const env = envOf(input);
  let state = stateOf(input);
  // Order every unit by 03's kind order, from owners resolved against the email's starting state.
  const provisional = input.events.flatMap((event) => unitsOf(event, resolveEvent(ownerInputOf(event, state, env))));
  provisional.sort(compareUnits);
  const proposals: DecisionProposal[] = [];
  const resolved = new Map<number, { units: Unit[]; selectionState: EngineState }>();
  const decided = new Set<string>();
  const evaluate = (unit: Unit, selectionState: EngineState): void => {
    decided.add(unit.eventKey);
    const index = proposals.length;
    const proposal = decideUnit(unit, state, env, index, selectionState);
    proposals.push(proposal);
    state = applyChanges(state, proposal.changes, index);
  };
  for (const p of provisional) {
    let cached = resolved.get(p.event.eventIndex);
    if (cached === undefined) {
      cached = { units: unitsOf(p.event, resolveEvent(ownerInputOf(p.event, state, env))), selectionState: state };
      resolved.set(p.event.eventIndex, cached);
    }
    const { units, selectionState } = cached;
    const hasKind = units.some((u) => u.kind === p.kind);
    const now = units.filter((u) => !decided.has(u.eventKey) && (u.kind === p.kind || !hasKind));
    for (const unit of now.sort(compareUnits)) evaluate(unit, selectionState);
  }
  // Units gained on actual resolution run last, with the same cached selection as the main loop.
  const left = [...resolved.values()].flatMap(({ units, selectionState }) =>
    units.filter((u) => !decided.has(u.eventKey)).map((unit) => ({ unit, selectionState })));
  left.sort((a, b) => compareUnits(a.unit, b.unit));
  for (const { unit, selectionState } of left) evaluate(unit, selectionState);
  return proposals;
}

// ---------------------------------------------------------------------------------------------
// Facts

function trustOf(verdict: Verdict, views: readonly { signingDomains: readonly string[] }[]): Trust {
  if (isDuplicatedHeader(verdict)) return 'dup_header';
  if (verdict.class === 'verified') {
    return views.length > 0 && views.every((v) => acceptSigner(verdict, v)) ? 'verified_accepted' : 'verified_unaccepted';
  }
  if (verdict.class === 'failed') return 'mismatch';
  return verdict.class === 'key_unavailable' ? 'key_unavailable' : 'unverified';
}

function mailOf(env: DecideEnv): Mail {
  if (env.copyOf !== null) return 'copy';
  if (env.observation.setAsideReason !== undefined) return 'set_aside';
  return env.observation.location;
}

/**
 * Whether the engine acts on a claim of this email as a view reads it, from what its facts say (C10d): mail that counts
 * for a receipt and a correction alike, a signature the view accepts, and, for any kind but a receipt, no probation (R5).
 */
function actsOn(env: DecideEnv): NonNullable<OwnerInput['acts']> {
  return (view, kind) => mailOf(env) === 'inbox' && trustOf(env.observation.verdict, [view]) === 'verified_accepted' &&
    (kind === 'received' || !view.probation);
}

/** What owner resolution reads for an event of the email: one reading for `decide`, each later claim and `replay`. */
export function ownerInputOf(event: EngineEvent, state: EngineState, env: DecideEnv): OwnerInput {
  const { sentAt, verdict } = env.observation;
  return {
    event, state, calendar: env.calendar, email: env.events, acts: actsOn(env), signatureFailed: trustOf(verdict, []) === 'mismatch',
    ...(sentAt !== undefined ? { sentAt } : {}),
  };
}

function isUncertain(state: EngineState, bill: HostBill, key: OccurrenceKey | null): boolean {
  if (!bill.captureComplete) return true;
  const occ = key === null ? undefined : bill.occurrences.find((o) => o.key === key);
  return occ?.uncertain === true;
}

const isTemplateBinding = (c: Candidate): boolean => c.view.autoBasis !== undefined || c.view.directoryEntryId !== undefined;
const stampFresh = (env: DecideEnv): boolean => env.freshness?.fresh === true;

function sourceOf(amount: Claim['amounts'][number] | undefined, c: Candidate, env: DecideEnv): Source {
  if (amount === undefined) return 'generic';
  if (amount.source === 'locator') return 'label';
  if (amount.source === 'template') {
    if (c.view.autoBasis !== undefined && amount.templateDigest === c.view.autoBasis.digest) {
      return stampFresh(env) ? 'template_fresh' : 'template_stale';
    }
    return 'other_template';
  }
  return 'generic';
}

/** The facts of one unit (S3 notes, section 2). */
export function factsOf(unit: Unit, state: EngineState, env: DecideEnv): ClaimFacts {
  const owner = unit.owner;
  const verdict = env.observation.verdict;
  let common: CommonFacts;
  if (owner.kind === 'single') {
    const res = owner.res;
    const claim = unit.claim as ClaimView;
    const occurrence = occurrenceForUnit(unit, res);
    const count: OwnerCount = res.cycles !== undefined ? 'several' : res.early ? 'early' : 'one';
    common = {
      trigger: 'claim', trust: trustOf(verdict, [res.cand.view]), mail: mailOf(env), bound: true,
      revision: res.cand.earlier ? 'earlier' : 'current', owner: occurrence === null ? 'none' : count,
      uncertain: isUncertain(state, res.cand.bill, occurrence), agrees: claim.plainTextAgrees,
    };
  } else if (owner.kind === 'several') {
    const claims = owner.list.flatMap((r) => r.cand.claims);
    common = {
      trigger: 'claim', trust: trustOf(verdict, owner.list.map((r) => r.cand.view)), mail: mailOf(env), bound: true,
      revision: owner.list.every((r) => r.cand.earlier) ? 'earlier' : 'current', owner: 'several',
      uncertain: owner.list.some((r) => isUncertain(state, r.cand.bill, r.occurrence)),
      agrees: claims.every((c) => c.plainTextAgrees),
    };
  } else {
    const claims = unit.event.interpretations.flatMap((i) => i.claims);
    common = {
      trigger: 'claim', trust: trustOf(verdict, owner.cands.map((c) => c.view)), mail: mailOf(env), bound: owner.bound,
      revision: owner.cands.length > 0 && owner.cands.every((c) => c.earlier) ? 'earlier' : 'current', owner: 'none',
      uncertain: false, agrees: claims.every((c) => c.plainTextAgrees),
    };
  }
  if (owner.kind !== 'single' || common.owner === 'none') return neutralFacts(unit, common);
  const res = owner.res;
  const claim = unit.claim as ClaimView;
  switch (claim.kind) {
    case 'received': return receivedFacts(common, claim, res, state, env);
    case 'scheduled': return scheduledFacts(common, claim, res, state, env);
    case 'statement': return statementFacts(common, claim, res, state, env);
    case 'failed': case 'returned': case 'cancelled': return correctionFacts(common, claim, res, state, env);
    case 'past_due': return pastDueFacts(common, claim, res, state, unit);
    case 'credit': return { ...common, role: 'credit', matchesPayment: res.attemptIds.length > 0 || res.paymentId !== undefined || (res.paymentIds?.length ?? 0) > 0 };
  }
}

/** The cycle a unit's claim concerns: the event's occurrence, or the one before it for a past-due claim (C15-4). */
function occurrenceForUnit(unit: Unit, res: CandidateResolution): OccurrenceKey | null {
  if (unit.kind === 'past_due') return pastDueCycle(res.cand.bill, res.occurrence, unit.claim?.effectiveDate ?? '');
  return res.occurrence;
}

/** Facts for an event with no single owner: only the common facts decide (S3 notes, section 4). */
function neutralFacts(unit: Unit, common: CommonFacts): ClaimFacts {
  const kind = unit.kind;
  switch (kind) {
    case 'received': {
      // Ambiguous cards already choose a displayed claim in canonical candidate order. Only
      // that claim supplies its paid flag; a rejected interpretation cannot lend it an operand.
      const chosen = unit.claim ?? (unit.owner.kind === 'several' ? shownClaim(unit.owner.list, kind)?.claim : undefined);
      const paid = chosen === undefined
        ? unit.event.interpretations.some((r) => r.claims.some((c) => c.kind === kind && amountOf(c, ['paid']) !== undefined))
        : amountOf(chosen, ['paid']) !== undefined;
      return { ...common, role: 'received', relation: 'new', source: 'generic', paid, match: 'no_basis', history: false, demoted: false };
    }
    case 'scheduled':
      return { ...common, role: 'scheduled', relation: 'new', source: 'generic', templateBinding: false, stampFresh: false, money: 'no_basis', current: true };
    case 'statement':
      return { ...common, role: 'statement', templateBinding: false, stampFresh: false, amount: 'none' };
    case 'failed': case 'returned': case 'cancelled':
      return { ...common, role: kind, probation: false, link: 'none', cycle: 'open', coverage: 'uncovered', target: 'accepted', dateKnown: true, ended: false };
    case 'past_due':
      return { ...common, role: 'past_due', probation: false, cycle: 'open', contradicts: false, dateKnown: true, paymentsHeld: false };
    case 'credit':
      return { ...common, role: 'credit', matchesPayment: false };
  }
}

function receivedFacts(common: CommonFacts, claim: ClaimView, res: CandidateResolution, state: EngineState, env: DecideEnv): ReceivedFacts {
  const paid = amountOf(claim, ['paid']);
  // 03 "Bill edits": on a deferred occurrence, or one marked to cancel, a receipt that arrives asks (A16).
  const occ = res.cand.bill.occurrences.find((o) => o.key === res.occurrence);
  const relation = res.relation ?? 'new';
  // 03 Auto row: a new payment needs "exactly one bill and open cycle"; placed on a cycle that is not open (closed, or
  // settled with no open cycle to take it), it asks (cycle 6, P2; folded into `uncertain`, as A16 (4) is).
  const notOpen = relation === 'new' && occ !== undefined && !isOpen(state, occ);
  const asks = occ !== undefined && (occ.deferred || occ.cancelling || notOpen);
  const confirmed = relation === 'confirms_scheduled' ? res.attemptIds[0] : undefined;
  return {
    ...common, uncertain: common.uncertain || asks, role: 'received', relation, source: sourceOf(paid, res.cand, env), paid: paid !== undefined,
    // A receipt confirming a scheduled or assumed payment is matched against what the cycle owes apart from that
    // payment, as the receipt of a new one is (03 Auto row, "Partial payments", "Overpayment"; cycle 14, A28).
    match: matchAmount(confirmed === undefined ? state : withoutPayment(state, confirmed, claim.confirmationNumber), res.cand.bill, res.occurrence, res.cand.view, paid?.amountCents),
    history: res.cand.view.autoLevel === 'auto', demoted: res.cand.view.demotedCyclesLeft > 0,
  };
}

function scheduledFacts(common: CommonFacts, claim: ClaimView, res: CandidateResolution, state: EngineState, env: DecideEnv): ScheduledFacts {
  const amount = amountOf(claim, ['scheduled']);
  // 03 "Still current": no cancellation in the same email names this payment.
  // 03 "Still current": no failure or cancellation anywhere in the email names this payment for this bill (cycle 3, P1).
  // So does one read earlier that tied to no payment (03: "Arrival order never decides what happened to the money"; A21).
  const earlier = (state.reportedFailures ?? []).filter((r) => r.billId === res.cand.view.billId).map((r) => r.claim);
  const cancelled = [...res.cand.claims, ...res.cand.emailClaims, ...earlier].some((c) =>
    (c.kind === 'cancelled' || c.kind === 'failed' || c.kind === 'returned') && c !== claim && namesScheduled(c, claim, res.cand.bill));
  return {
    ...common, role: 'scheduled', relation: res.scheduledRelation ?? 'new', source: sourceOf(amount, res.cand, env),
    templateBinding: isTemplateBinding(res.cand), stampFresh: stampFresh(env),
    money: holdMoney(state, res.cand.bill, res.occurrence, res.cand.view, amount?.amountCents), current: !cancelled,
  };
}

function qualifies(amount: Claim['amounts'][number], c: Candidate): boolean {
  return amount.source === 'locator' ||
    (amount.source === 'template' && c.view.autoBasis !== undefined && amount.templateDigest === c.view.autoBasis.digest);
}

function statementFacts(common: CommonFacts, claim: ClaimView, res: CandidateResolution, state: EngineState, env: DecideEnv): StatementFacts {
  void state;
  const chosen = statementAmount(claim, res.cand.bill);
  let amount: StatementFacts['amount'] = 'none';
  if (chosen !== undefined) {
    amount = qualifies(chosen, res.cand) ? (chosen.amountCents === 0 ? 'qualifying_zero' : 'qualifying') : 'generic';
  } else if (claim.amounts.some((a) => a.meaning !== 'past_due' && a.amountCents !== undefined)) {
    amount = 'generic';
  }
  return { ...common, role: 'statement', templateBinding: isTemplateBinding(res.cand), stampFresh: stampFresh(env), amount };
}

function heldPaymentsOn(state: EngineState, occurrence: OccurrenceKey): Map<string, string> | undefined {
  const found = findOccurrence(state, occurrence);
  return found === undefined ? undefined : emailHeldByBilltap(found.occurrence, cycleFacts(occurrence, state));
}

/** A scheduled or assumed payment, before any receipt confirms it. */
const unconfirmed = (a: PaymentAttempt): boolean => a.source === 'scheduled' || a.source === 'assumed';

/**
 * The pair a payment is one transfer with (DD-30): its linked user payment, or one the same-payment test pairs it with. Of a
 * payment that no receipt confirmed the mark may be it or one made instead, so it does not end with it (A33).
 */
function pairOf(state: EngineState, attemptId: string, occurrence: OccurrenceKey): string | undefined {
  const att = state.attempts.find((a) => a.id === attemptId);
  if (att?.linkedPaymentId !== undefined) return att.linkedPaymentId;
  if (att !== undefined && unconfirmed(att)) return undefined;
  return heldPaymentsOn(state, occurrence)?.get(attemptId);
}

/** What an email calls a payment, for the record of the user's entry (A32). */
const idsOf = (claim: ClaimView): { confirmationNumber?: string; scheduleId?: string } => ({
  ...(claim.confirmationNumber === undefined ? {} : { confirmationNumber: claim.confirmationNumber }),
  ...(claim.scheduleId === undefined ? {} : { scheduleId: claim.scheduleId }),
});

function correctionChanges(
  claim: ClaimView, res: CandidateResolution, state: EngineState, env: DecideEnv, attemptId: string, startLocal: number,
): Change[] {
  const changes: Change[] = [];
  const paymentId = pairOf(state, attemptId, res.occurrence);
  const att = state.attempts.find((a) => a.id === attemptId);
  const base = {
    kind: 'set_attempt_status' as const, attempt: refTo(attemptId), lifecycle: claim.kind === 'cancelled' ? 'cancelled' as const : 'failed' as const,
    endedOn: claim.effectiveDate, observationId: env.observation.id,
    // A mark made before the email of an autopay's failure came may be that payment (A33).
    ...(att !== undefined && claim.kind !== 'cancelled' && unconfirmed(att) && env.observation.sentOn !== undefined && env.observation.sentOn > claim.effectiveDate
      ? { endedSentOn: env.observation.sentOn } : {}),
  };
  changes.push(paymentId !== undefined ? { ...base, linkedPaymentId: paymentId } : base);
  for (const a of state.allocations) {
    if (a.attemptId === attemptId && a.reversedAt === undefined) changes.push({ kind: 'reverse_allocation', allocationId: a.id, at: env.now.device });
  }
  if (paymentId !== undefined) {
    changes.push({
      kind: 'put_overlay', local: startLocal, billId: res.cand.view.billId, paymentId, status: 'failed',
      failedOn: claim.effectiveDate, evidenceIds: [env.observation.id],
    });
  }
  return changes;
}

/**
 * A correction tied to the user's own entry: the entry is marked failed, with the date it took effect (03; A21), and keeps the
 * number that the correction gives it, so that the payment's late receipt is known by it (A32).
 */
function entryCorrectionChanges(claim: ClaimView, res: CandidateResolution, env: DecideEnv, paymentId: string, local: number): Change[] {
  return [{
    kind: 'put_overlay', local, billId: res.cand.view.billId, paymentId, status: 'failed', failedOn: claim.effectiveDate,
    evidenceIds: [env.observation.id], ...idsOf(claim),
  }];
}

/** The changes a correction tied to one payment makes: an email attempt's, or the user's entry's. */
function linkedCorrectionChanges(claim: ClaimView, res: CandidateResolution, state: EngineState, env: DecideEnv): Change[] {
  if (res.link !== 'one') return [];
  const attemptId = res.attemptIds[0];
  if (attemptId !== undefined) return correctionChanges(claim, res, state, env, attemptId, 0);
  return res.paymentId === undefined ? [] : entryCorrectionChanges(claim, res, env, res.paymentId, 0);
}

/**
 * A statement's closure ("nothing due" on the cycle's own statement, or "settled per statement" by a later one) is a
 * $0.00 balance as of that statement's date (03 Statement row, "Old open cycles", "Balance as of the statement"; A16,
 * cycle 16, A30): one reading for both, so a payment returned after the statement adds its amount back either way.
 */
function statementClosure(cs: ReturnType<typeof cycleOf>): boolean {
  return cs?.closedBy === 'settled_per_statement' || cs?.closedBy === 'nothing_due';
}

/**
 * The date a cycle's balance is as of (03 "Balance as of the statement"): its balance assertion's statement date, the
 * statement's that closed it, or the newest later bill's that showed nothing past due, whichever is latest, but for a bill
 * that an email only gave again (rule 9); coverage and the date test read the same one (A16, A21, A30; C10b).
 */
function balanceAsOf(state: EngineState, key: OccurrenceKey): string | undefined {
  const cs = cycleOf(state, key);
  const settled = statementClosure(cs) ? cs?.closedAsOf : undefined;
  const balance = cs?.balanceAssertion;
  const clear = clearedBy(state, key);
  const onlyAgain = (on: string | undefined): boolean => clear.some((z) => z.again === true && z.asOf === on) &&
    !figuresShown(cs, state.host.find((b) => b.billId === cs?.billId)?.cardTarget).some((g) => g.own === true && g.amountCents === 0 && g.asOf === on);
  const clearOn = [balance?.amountCents === 0 ? balance.statementDate : undefined, settled, ...clear.map((z) => z.asOf)].filter((on) => !onlyAgain(on));
  return [balance === undefined || balance.amountCents === 0 ? undefined : balance.statementDate, ...clearOn].filter((d) => d !== undefined).sort().pop();
}

/**
 * The newest statement evidence a cycle's balance already rests on: its own statement's date, its balance assertion's,
 * or the statement that settled it. One rule for every statement-borne claim about a balance, whichever is read first
 * (03 "Arrival order never decides what happened to the money"; "A newer statement replaces the assertion"; cycle 13,
 * A27): a claim older than this changes nothing about the cycle's balance.
 */
function balanceRestsOn(state: EngineState, key: OccurrenceKey): string | undefined {
  const own = cycleOf(state, key)?.statementDate;
  const asOf = balanceAsOf(state, key);
  if (own === undefined) return asOf;
  if (asOf === undefined) return own;
  return own > asOf ? own : asOf;
}

/**
 * Whether a statement dated `date` is older than what the cycle's balance already rests on. One whose date can't be
 * read can't be shown newer, so it counts as older (03 "When the dates can't be read"; A26 (4)).
 */
function olderThanBalance(state: EngineState, key: OccurrenceKey, date: string | undefined): boolean {
  const restsOn = balanceRestsOn(state, key);
  return restsOn !== undefined && (date === undefined || date < restsOn);
}

/** A cycle a statement closed is covered as its $0.00 balance as of that statement, not by its closure (A16, A30). */
function statementClosureAsBalance(state: EngineState, key: OccurrenceKey): Change[] {
  const cs = cycleOf(state, key);
  return statementClosure(cs) && cs?.closedAsOf !== undefined ? unclose(state, key) : [];
}

/**
 * A statement closed the cycle but gave no date its balance is as of: whether a failed or returned payment was in that
 * $0.00 can't be told, so the failure goes to Reconcile (03 "Balance as of the statement": "its date can't be told, and
 * it goes to Reconcile"; E4; A30).
 */
function undatedStatementClosure(state: EngineState, key: OccurrenceKey): boolean {
  const cs = cycleOf(state, key);
  return statementClosure(cs) && cs?.closedAsOf === undefined;
}

function isClosed(state: EngineState, key: OccurrenceKey): boolean {
  const cs = cycleOf(state, key);
  if (cs?.closedBy !== undefined) return true;
  return combinedOf(key, state)?.settled === true;
}

function correctionFacts(common: CommonFacts, claim: ClaimView, res: CandidateResolution, state: EngineState, env: DecideEnv): CorrectionFacts {
  const link = res.link ?? 'none';
  const cycle = isClosed(state, res.occurrence) ? 'closed' : 'open';
  let coverage: CorrectionFacts['coverage'] = 'uncovered';
  let target: CorrectionFacts['target'] = 'accepted';
  const linkedId = link === 'one' ? res.attemptIds[0] : undefined;
  const linkedEntry = link === 'one' && linkedId === undefined ? res.paymentId : undefined;
  if (linkedId !== undefined || linkedEntry !== undefined) {
    const att = linkedId === undefined ? undefined : state.attempts.find((a) => a.id === linkedId);
    if (att !== undefined && (att.lifecycle === 'scheduled' || att.source === 'assumed')) target = 'scheduled_or_assumed';
    const after = applyChanges(state, [...linkedCorrectionChanges(claim, res, state, env), ...statementClosureAsBalance(state, res.occurrence)], -1);
    coverage = combinedOf(res.occurrence, after)?.settled === true ? 'covered' : 'uncovered';
  }
  // A return dated only by when it was sent can't be placed against the balance's date once sent after it (03).
  const asOf = balanceAsOf(state, res.occurrence);
  const dateKnown = !(claim.dateMeaning === 'sent' && asOf !== undefined && claim.effectiveDate > asOf) &&
    !(claim.dateMeaning === 'sent' && dayMatters(state, res, claim.effectiveDate)) &&
    !(link === 'one' && undatedStatementClosure(state, res.occurrence));
  const linkedAttempt = linkedId === undefined ? undefined : state.attempts.find((a) => a.id === linkedId);
  const ended = (linkedAttempt !== undefined && (linkedAttempt.lifecycle === 'failed' || linkedAttempt.lifecycle === 'cancelled')) ||
    (linkedEntry !== undefined && entryEnded(cycleFacts(res.occurrence, state), linkedEntry) !== null);
  return {
    ...common, role: claim.kind as CorrectionFacts['role'], probation: res.cand.view.probation, link, cycle, coverage, target, dateKnown, ended,
  };
}

/**
 * Whether the day a return is dated by decides what is owed: it was sent more than five days after one of the cycle's own
 * statements that may count the payment and that nothing accounts for (C12; 03 "Balance as of the statement").
 */
function dayMatters(state: EngineState, res: CandidateResolution, sentOn: CivilDate): boolean {
  const name = res.link === 'one' ? res.attemptIds[0] ?? res.paymentId : undefined;
  return name !== undefined && statementsMayCount(res.occurrence, state, name).some((on) => addDays(on, 5) < sentOn);
}

/** A verified notice's amount for a cycle, as it is kept (`note_owed`), or none where it gives no amount or no day. */
function noteOwed(key: OccurrenceKey, claim: ClaimView, res: CandidateResolution, state: EngineState): Change[] {
  const amount = amountOf(claim, ['past_due'])?.amountCents ?? 0;
  const statementDate = statementDateOf(claim);
  if (amount <= 0 || statementDate === undefined) return [];
  const marks = marksOf(claim, res);
  const kept = cycleOf(state, key)?.shownOwed ?? [];
  const same = withStated(kept, { amountCents: amount, asOf: statementDate, ...marks });
  return stableStringify(same) === stableStringify(kept) ? [] : [{ kind: 'note_owed', occurrence: key, amountCents: amount, statementDate, ...marks }];
}

/**
 * How a figure's day is known (C12, rule 9): nothing where the email prints a statement date; `sent` where the day is the
 * one it was sent; `undated` too where the email prints no date at all.
 */
function marksOf(claim: ClaimView, res: CandidateResolution): { sent?: true; undated?: true } {
  if (claim.dateMeaning === 'statement') return {};
  const printsDate = [claim, ...res.cand.claims, ...res.cand.emailClaims]
    .some((c) => (c.kind === 'statement' || c.kind === 'past_due') && c.dateMeaning !== 'sent');
  return printsDate ? { sent: true } : { sent: true, undated: true };
}

/** Whether a notice's figure, kept beside the others, raises what the cycle owes. */
function noteRaises(key: OccurrenceKey, note: readonly Change[], state: EngineState): boolean {
  if (note.length === 0) return false;
  const before = combinedOf(key, state)?.remainingCents ?? 0;
  return (combinedOf(key, applyChanges(state, note, -1))?.remainingCents ?? 0) > before;
}

/**
 * Whether a notice's amount becomes the cycle's balance: one with a date, not older than what the balance rests on, and
 * not answered by the payments made after it (03 "Statements"; MN-01). A newer notice's amount stands, and a larger one of
 * the same date, but for an amount that an email only gave again (rule 9).
 */
function belowShown(key: OccurrenceKey, claim: ClaimView, state: EngineState): boolean {
  const amount = amountOf(claim, ['past_due'])?.amountCents ?? 0;
  const statementDate = statementDateOf(claim);
  if (statementDate === undefined || olderThanBalance(state, key, statementDate)) return false;
  const notices = cycleFacts(key, state).figuresShown.filter((x) => x.own !== true && x.amountCents > 0 && x.again !== true);
  if (notices.some((x) => x.asOf !== undefined && (x.asOf > statementDate || (x.asOf === statementDate && x.amountCents > amount)))) return false;
  return amount > paidAfter(state, key, statementDate);
}

/** What was paid on a cycle after a day. */
function paidAfter(state: EngineState, key: OccurrenceKey, day: CivilDate): Cents {
  return (combinedOf(key, state)?.countedPayments ?? []).filter((p) => p.paidOn > day).reduce((s, p) => s + p.amountCents, 0);
}

/**
 * A past-due amount given only once more, about a month the user skipped: by an email with no statement date (C12, rule 9;
 * D-020), or by the same email or one of the same day, read again (rule 2). It is kept, moves nothing and lifts no skip.
 */
function repeatsForSkipped(key: OccurrenceKey, claim: ClaimView, res: CandidateResolution, state: EngineState): boolean {
  const amount = amountOf(claim, ['past_due'])?.amountCents;
  const marks = marksOf(claim, res);
  const cs = cycleOf(state, key);
  if (cs?.closedBy !== 'skipped' || amount === undefined) return false;
  // A kept figure whose email printed no statement date was a reminder, so a dated email of its day is another one.
  const kept = (cs.shownOwed ?? []).some((x) => x.amountCents === amount && x.asOf === statementDateOf(claim) && (x.sent !== true || marks.sent === true));
  return kept || (marks.sent === true && pastDueToldAgain(state, key, amount, claim.effectiveDate, marks.undated === true));
}

function pastDueFacts(common: CommonFacts, claim: ClaimView, res: CandidateResolution, state: EngineState, unit: Unit): PastDueFacts {
  const key = occurrenceForUnit(unit, res);
  const amount = amountOf(claim, ['past_due'])?.amountCents ?? 0;
  const statementDate = statementDateOf(claim);
  const dateKnown = statementDate !== undefined;
  if (key === null) {
    return { ...common, role: 'past_due', probation: res.cand.view.probation, cycle: 'open', contradicts: false, dateKnown, paymentsHeld: false };
  }
  const counted = combinedOf(key, state)?.countedPayments ?? [];
  const raises = noteRaises(key, noteOwed(key, claim, res, state), state);
  // A figure given before for a month the user skipped contradicts no skip.
  const repeated = repeatsForSkipped(key, claim, res, state);
  // A statement older than what the cycle's balance already rests on contradicts nothing: the newer stands (03 "A
  // newer statement replaces the assertion"; "a later past-due statement reopens it"; cycles 10 and 13, A27), unless its
  // figure still leaves more than the cycle has owing (C12). One whose date can't be read is asked about below (03
  // "Statements": "When the dates can't be read, Ask").
  if (repeated || (statementDate !== undefined && olderThanBalance(state, key, statementDate))) {
    return {
      ...common, role: 'past_due', probation: res.cand.view.probation, cycle: isClosed(state, key) ? 'closed' : 'open',
      contradicts: !repeated && raises, dateKnown, paymentsHeld: counted.length > 0,
    };
  }
  // Only payments after the statement's date are outside its balance. With that date unreadable, none can be placed
  // after it: the amount is read against every payment, as if the statement came first (03 "Statements"; cycle 6).
  const after = statementDate === undefined ? 0 : paidAfter(state, key, statementDate);
  return {
    ...common, role: 'past_due', probation: res.cand.view.probation, cycle: isClosed(state, key) ? 'closed' : 'open',
    contradicts: statementDate === undefined ? amount > after : belowShown(key, claim, state) || raises, dateKnown, paymentsHeld: counted.length > 0,
  };
}

// ---------------------------------------------------------------------------------------------
// Proposals

const verifiedOf = (facts: ClaimFacts): boolean => facts.trust === 'verified_accepted';

/** `end_hold` for a cycle that holds a hold (its stored instants): closing or reopening ends it (03). */
function endHold(state: EngineState, key: OccurrenceKey): Change[] {
  const cs = cycleOf(state, key);
  return cs !== undefined && (cs.holdEndsAt !== undefined || cs.backupReminderAt !== undefined) ? [{ kind: 'end_hold', occurrence: key }] : [];
}

function monitoring(event: Effect['event'], priority: Effect['priority'], billId: string, occurrence: OccurrenceKey | null): Effect {
  return { kind: 'monitoring_event', event, priority, billId, occurrence };
}

/**
 * Each claim of a single owner's event is resolved on its own, against the state it is decided in, within the
 * owner's reading (cycle 1, P1): only the statement and past-due pair share the event's resolution (C15-4). Which claims
 * the engine acts on is worked in that state too: an earlier claim of the email can move which payment one fits (C10d).
 */
function refineUnit(unit: Unit, state: EngineState, env: DecideEnv): Unit {
  if (unit.owner.kind !== 'single' || unit.claim === null) return unit;
  const res = unit.owner.res;
  // A statement belongs only to an occurrence due on or after its date: on an event its past due owns (A29), it has none.
  if (unit.claim.kind === 'statement') {
    const of = res.cand.bill.occurrences.find((o) => o.key === res.occurrence);
    return of !== undefined && billerDue(of) < unit.claim.effectiveDate ? { ...unit, owner: { kind: 'none', cands: [res.cand], bound: true } } : unit;
  }
  if (unit.claim.kind === 'past_due' || unit.claim === primaryClaim(res.cand.claims)) return unit;
  const cand = { ...res.cand, acted: actedOn(ownerInputOf(unit.event, state, env), res.cand.view.billId) };
  const own = resolveCandidateFor(cand, unit.claim, state, env.calendar);
  return own === null
    ? { ...unit, owner: { kind: 'none', cands: [res.cand], bound: true } }
    : { ...unit, owner: { kind: 'single', res: own } };
}

/** Decide one unit: facts, the first matching rule, and the proposal it implies. */
export function decideUnit(given: Unit, state: EngineState, env: DecideEnv, _index: number, selectionState = state): DecisionProposal {
  const unit = refineUnit(given, state, env);
  const facts = factsOf(unit, state, env);
  const rule = firstMatch(facts);
  const single = unit.owner.kind === 'single' ? unit.owner.res : null;
  const occurrence = single === null ? null : occurrenceForUnit(unit, single);
  const reasons: Reason[] = [{ code: rule.reason, params: reasonParams(rule, env) }];
  const built = withBalanceCheck(withClosureLifted(buildProposal(unit, facts, rule, state, env), state, unit), state, unit, rule, reasons);
  const owner = ownerResolutionOf(unit);
  const proposal: DecisionProposal = {
    subject: { kind: 'claim', eventKey: unit.eventKey, observationId: env.observation.id },
    billId: single?.cand.view.billId ?? null,
    occurrence: owner.kind === 'none' ? null : occurrence,
    outcome: rule.outcome,
    ruleId: rule.ruleId,
    result: resultOf(rule.outcome),
    reasons,
    owner,
    candidates: owner.kind === 'candidates' ? owner.options : [],
    changes: built.changes,
    effects: built.effects,
    cards: built.cards,
    inputs: { version: 2, facts, context: contextOf(given, state, selectionState, env) },
  };
  return withSigner(proposal, single, unit, env);
}

/** A question about payments covers its unit and every cycle an answer may affect (DD-23).
 * A placement picker instead covers precisely its offered choices. */
function paymentCard(card: CardSpec, res: CandidateResolution, state: EngineState, attemptIds?: readonly string[]): CardSpec {
  const namedAttempts = new Set(attemptIds);
  const displayedAttempts = attemptIds === undefined ? {} : { attempts: Array.from(namedAttempts, refTo) };
  if (res.cycles !== undefined) return { ...card, ...displayedAttempts };
  const occurrences = new Set(card.occurrences);
  const paymentIds = new Set(card.payments);
  // This map belongs to this question's evaluation state. Earlier units may change its partners.
  const pairs = new Map<OccurrenceKey, Map<string, string> | undefined>();
  for (const id of namedAttempts) {
    const allocations = state.allocations.filter((a) => a.attemptId === id);
    const holder = lastHeldOf(allocations);
    if (holder !== undefined) occurrences.add(holder.occurrence);
    const linked = state.attempts.find((a) => a.id === id)?.linkedPaymentId;
    if (linked !== undefined) paymentIds.add(linked);
    for (const a of allocations) {
      if (a.reversedAt === undefined) occurrences.add(a.occurrence);
      if (linked !== undefined) continue;
      if (!pairs.has(a.occurrence)) pairs.set(a.occurrence, heldPaymentsOn(state, a.occurrence));
      const partner = pairs.get(a.occurrence)?.get(id);
      if (partner !== undefined) paymentIds.add(partner);
    }
  }
  if (paymentIds.size > 0) {
    for (const bill of state.host) {
      for (const o of bill.occurrences) {
        if (o.payments.some((p) => paymentIds.has(p.paymentId))) occurrences.add(o.key);
      }
    }
  }
  const options = res.link === 'several' && res.owner.kind === 'candidates'
    ? res.owner.options.map((o) => ({ billId: res.cand.bill.billId, occurrence: o.occurrence })) : undefined;
  return { ...card, ...displayedAttempts, occurrences: [...occurrences].sort(), ...(options === undefined ? {} : { options }) };
}

function withSigner(p: DecisionProposal, single: CandidateResolution | null, unit: Unit, env: DecideEnv): DecisionProposal {
  const out: { -readonly [K in keyof DecisionProposal]: DecisionProposal[K] } = { ...p };
  if (single !== null) {
    const signer = acceptedSignerOf(env.observation.verdict, single.cand.view);
    if (signer !== undefined) out.acceptedSigner = signer;
  }
  const shown = single !== null && unit.claim !== null ? { claim: unit.claim, bill: single.cand.bill }
    : unit.owner.kind === 'several' && p.cards.length > 0 ? shownClaim(unit.owner.list, unit.kind) : undefined;
  const amount = shown === undefined ? undefined : displayAmount(shown.claim, shown.bill);
  if (amount?.source === 'template' && amount.templateDigest !== undefined) out.templateDigest = amount.templateDigest;
  if (amount?.source === 'locator' || amount?.source === 'template') {
    const locator = amount.locatorId ?? (amount.source === 'template' ? amount.templateDigest : undefined);
    if (locator !== undefined) out.ownerLocator = locator;
  }
  return out;
}

function reasonParams(rule: OutcomeRule, env: DecideEnv): Record<string, string | number> {
  if (rule.ruleId === 'R1.copy' && env.copyOf?.rejected === true) return { inherits_rejection: 1 };
  if (rule.ruleId === 'R1.set_aside' && env.observation.setAsideReason !== undefined) return { set_aside: env.observation.setAsideReason };
  return {};
}

function ownerResolutionOf(unit: Unit): OwnerResolution {
  const o = unit.owner;
  if (o.kind === 'none') return { kind: 'none' };
  if (o.kind === 'several') return { kind: 'candidates', options: o.list.flatMap(optionsOf) };
  if (unit.kind === 'past_due') {
    const prev = pastDueCycle(o.res.cand.bill, o.res.occurrence, unit.claim?.effectiveDate ?? '');
    if (prev === null) return { kind: 'none' };
    return { kind: 'owner', binding: { bindingId: o.res.cand.view.bindingId, revision: o.res.cand.view.revision }, occurrence: prev, early: false };
  }
  if (o.res.cycles !== undefined) return { kind: 'candidates', options: optionsOf(o.res) };
  return o.res.owner;
}

interface Built {
  readonly changes: Change[];
  readonly effects: Effect[];
  readonly cards: CardSpec[];
}

function buildProposal(unit: Unit, facts: ClaimFacts, rule: OutcomeRule, state: EngineState, env: DecideEnv): Built {
  const out: Built = { changes: [], effects: [], cards: [] };
  const owner = unit.owner;
  if (owner.kind !== 'single' || unit.claim === null) {
    if (['ask', 'reconcile', 'review', 'notice'].includes(rule.outcome)) several(unit, facts, rule, out);
    if (owner.kind === 'several' && unit.kind === 'credit') {
      const claim = shownClaim(owner.list, 'credit')?.claim;
      if (claim !== undefined && rule.ruleId === 'R4.credit.ignore') out.changes.push(...noteCredit(owner.list, claim, state, `${env.observation.id}:${unit.event.eventIndex}`, verifiedOf(facts)));
    }
    return out;
  }
  const res = owner.res;
  const claim = unit.claim;
  const billId = res.cand.view.billId;
  const occ = occurrenceForUnit(unit, res);
  const verified = verifiedOf(facts);
  switch (rule.outcome) {
    case 'ignore':
      if ((rule.ruleId === 'R8.same_payment' || rule.ruleId === 'R6.already_ended') && verified && res.attemptIds[0] !== undefined) {
        out.changes.push({
          kind: 'attach_evidence', attempt: refTo(res.attemptIds[0]), observationId: env.observation.id,
          ...(claim.kind === 'scheduled' && env.observation.sentAt !== undefined ? { noticeSentAt: env.observation.sentAt } : {}),
        });
      }
      // A notice of a payment that the user marked names it: a later failure by that ID is this entry's (A32).
      if (rule.ruleId === 'R8.same_payment' && verified && res.paymentId !== undefined && Object.keys(idsOf(claim)).length > 0) {
        out.changes.push({ kind: 'put_overlay', local: 0, billId, paymentId: res.paymentId, ...idsOf(claim), evidenceIds: [env.observation.id] });
      }
      // A notice that contradicts nothing is kept all the same: a payment that answered it can still come back (C12).
      if (rule.ruleId === 'R6.not_contradicted' && claim.kind === 'past_due' && verified && occ !== null) out.changes.push(...noteOwed(occ, claim, res, state));
      // An email in the trash or in spam, a copy or one set aside changes nothing on a bill (03 rules 1 and 2), its refund neither.
      if (claim.kind === 'credit' && facts.mail === 'inbox') out.changes.push(...noteCredit([res], claim, state, `${env.observation.id}:${unit.event.eventIndex}`, verified));
      return out;
    case 'auto':
      autoChanges(rule, claim, res, state, env, out);
      return out;
    case 'ask':
      askCard(rule, facts as ReceivedFacts | CreditFacts, claim, res, state, out);
      if (claim.kind === 'credit') out.changes.push(...noteCredit([res], claim, state, `${env.observation.id}:${unit.event.eventIndex}`, verified));
      return out;
    case 'pending': case 'notice':
      scheduledChanges(rule, facts as ScheduledFacts, claim, res, state, env, out);
      return out;
    case 'statement':
      statementChanges(facts as StatementFacts, claim, res, state, env, out);
      return out;
    case 'reopen': case 'correct': case 'alert':
      if (unit.kind === 'past_due') pastDueChanges(rule, claim, res, occ, state, out);
      else correctionOutcome(rule, claim, res, state, env, out);
      return out;
    case 'reconcile':
      out.cards.push(paymentCard({
        kind: 'which_payment_failed', billIds: [billId], occurrences: [occ ?? res.occurrence], actions: ['didnt_go_through', 'reject'],
        ...amountFields(claim, res.cand.bill), verified, priority: 'medium', wording: { reasonCode: rule.reason, params: {} },
        ...(res.paymentIds !== undefined ? { payments: res.paymentIds } : res.attemptIds.length === 0 ? entriesOn(res.cand.bill, occ ?? res.occurrence) : {}),
      }, res, state, res.attemptIds.length > 0 || res.paymentIds !== undefined ? res.attemptIds : acceptedOn(state, occ ?? res.occurrence)));
      out.effects.push(monitoring('payment_needs_review', 'medium', billId, occ));
      return out;
    case 'review':
      out.cards.push(paymentCard({
        kind: 'failure_unverified', billIds: [billId], occurrences: occ === null ? [] : [occ], actions: ['didnt_go_through', 'did_pay'],
        ...amountFields(claim, res.cand.bill), verified: false, priority: 'medium', wording: { reasonCode: rule.reason, params: {} },
        ...(res.paymentId !== undefined ? { payments: [res.paymentId] } : res.paymentIds !== undefined ? { payments: res.paymentIds } : {}),
      }, res, state, res.attemptIds));
      out.effects.push(monitoring('payment_needs_review', 'medium', billId, occ));
      return out;
    case 'autopay_assumed':
      return out;
  }
}

/**
 * Reopening a cycle a statement closed: its closure becomes the $0.00 balance it stood for, as of that statement's
 * date, so a return dated after the statement adds its amount back (03 "Balance as of the statement", "Old open
 * cycles", the Statement row; A16, A30).
 */
function unclose(state: EngineState, key: OccurrenceKey): Change[] {
  const cs = cycleOf(state, key);
  if (cs?.closedBy === undefined) return [];
  const out: Change[] = [{ kind: 'clear_closure', occurrence: key }];
  // The newer statement's balance stands (03 "A newer statement replaces the assertion"; cycle 3, P2).
  const older = cs.balanceAssertion === undefined || cs.balanceAssertion.statementDate < (cs.closedAsOf ?? '');
  if (statementClosure(cs) && cs.closedAsOf !== undefined && older) {
    out.push({ kind: 'set_balance_assertion', occurrence: key, amountCents: 0, statementDate: cs.closedAsOf });
  }
  return out;
}

/** The accepted email payments of a cycle: the candidates a "which payment failed" card offers when none is tied. */
function acceptedOn(state: EngineState, key: OccurrenceKey): string[] {
  return cycleFacts(key, state).emailPayments.filter((e) => e.status === 'accepted').map((e) => e.ref);
}

/** The user's entries on a cycle, which a "which payment failed" card also offers (A18). */
function entriesOn(bill: HostBill, key: OccurrenceKey): { payments?: string[] } {
  const ids = [...new Set(bill.occurrences.find((o) => o.key === key)?.payments.map((p) => p.paymentId))].sort();
  return ids.length === 0 ? {} : { payments: ids };
}

/** A card's amount and date: the claim's own amount (`claimAmount`; a receipt's card shows its paid amount, cycle 18). */
function amountFields(claim: ClaimView, bill: HostBill): { amountCents?: Cents; paidOn?: string } {
  const amount = displayAmount(claim, bill)?.amountCents;
  return amount === undefined ? { paidOn: claim.effectiveDate } : { amountCents: amount, paidOn: claim.effectiveDate };
}

function shownClaim(list: readonly CandidateResolution[], kind: ClaimView['kind']): { claim: ClaimView; bill: HostBill } | undefined {
  for (const { cand } of list) {
    const claim = cand.claims.find((c) => c.kind === kind);
    if (claim !== undefined) return { claim, bill: cand.bill };
  }
  return undefined;
}

/** An event with no single owner asks, reconciles or reviews with a picker; it records nothing (DD-47). */
function several(unit: Unit, facts: ClaimFacts, rule: OutcomeRule, out: Built): void {
  if (unit.owner.kind !== 'several') return;
  const list = unit.owner.list;
  if (rule.outcome === 'notice') {
    // 03 "Monitoring events": a Notice raises `payment_scheduled`; with several candidates, one per candidate bill.
    for (const r of list) out.effects.push(monitoring('payment_scheduled', 'silent', r.cand.view.billId, r.occurrence));
    return;
  }
  // Interpretations remain distinct owners even when they offer the same selectable bill/cycle pair.
  const byBill = new Map<string, Set<OccurrenceKey>>();
  for (const r of list) {
    const billId = r.cand.view.billId;
    const keys = byBill.get(billId) ?? new Set<OccurrenceKey>();
    for (const key of r.cycles ?? [r.occurrence]) keys.add(key);
    byBill.set(billId, keys);
  }
  const options = [...byBill].flatMap(([billId, keys]) => [...keys].map((occurrence) => ({ billId, occurrence })));
  const billIds = [...new Set(options.map((o) => o.billId))];
  const occurrences = [...new Set(options.map((o) => o.occurrence))].sort();
  // The card shows the claim being decided: one of the unit's kind, in the candidates' sorted order (cycle 6, P2).
  const shown = shownClaim(list, unit.kind);
  const amount = shown === undefined ? {} : amountFields(shown.claim, shown.bill);
  const verified = facts.trust === 'verified_accepted';
  if (rule.outcome === 'ask') {
    out.cards.push({
      kind: 'two_bills', billIds, occurrences, actions: ['pick', 'reject'], ...amount, verified, priority: 'medium',
      wording: { reasonCode: 'two_bills', params: {} }, options,
    });
    return;
  }
  out.cards.push({
    kind: rule.outcome === 'review' ? 'failure_unverified' : 'which_payment_failed', billIds, occurrences,
    actions: rule.outcome === 'review' ? ['didnt_go_through', 'did_pay'] : ['didnt_go_through', 'reject'], ...amount,
    verified: rule.outcome === 'review' ? false : verified, priority: 'medium', wording: { reasonCode: rule.reason, params: {} }, options,
  });
  for (const b of billIds) out.effects.push(monitoring('payment_needs_review', 'medium', b, null));
}

/**
 * 03 Auto row on a variable bill with no statement: "the cycle closes at the paid amount, as assumed from the usual
 * range". One settlement for every Auto that counts a payment on such a cycle, a new receipt or one confirming a
 * scheduled or assumed payment (cycle 14, A28).
 */
function variableSettlement(state: EngineState, res: CandidateResolution, amount: number, matchedIn: EngineState): Change[] {
  const facts = cycleOf(state, res.occurrence);
  const variable = res.cand.bill.amount.kind === 'varies' && facts?.expected === undefined && facts?.settledAmount === undefined &&
    facts?.balanceAssertion === undefined;
  // Only "with the user's setting on" and the amount in the usual range (03 "Variable bills: payment and settlement";
  // the Auto row): otherwise the payment counts and settles nothing (cycle 15, A29). `matchedIn` is the state the
  // amount is matched in: the cycle apart from a payment being confirmed.
  if (!variable || matchAmount(matchedIn, res.cand.bill, res.occurrence, res.cand.view, amount) !== 'in_range_on') return [];
  const host = findOccurrence(state, res.occurrence)?.occurrence;
  return [{ kind: 'set_settled_amount', occurrence: res.occurrence, amountCents: amount, basis: 'assumed_from_range', replacedCents: host?.owedCents ?? 0 }];
}

function autoChanges(rule: OutcomeRule, claim: ClaimView, res: CandidateResolution, state: EngineState, env: DecideEnv, out: Built): void {
  const billId = res.cand.view.billId;
  const amount = amountOf(claim, ['paid'])?.amountCents;
  if (rule.ruleId === 'R9.same_payment') {
    const id = res.attemptIds[0];
    if (id === undefined) return;
    const att = state.attempts.find((a) => a.id === id);
    // Only a receipt the rule found to meet the Auto row's evidence conditions upgrades (cycle 1, P1).
    const upgrade = res.relation === 'confirms_scheduled';
    const change: Change = {
      kind: 'attach_evidence', attempt: refTo(id), observationId: env.observation.id,
      ...(upgrade ? { upgrade: { source: 'reported' as const, lifecycle: 'accepted' as const } } : {}),
      ...(claim.confirmationNumber !== undefined && att?.confirmationNumber === undefined ? { confirmationNumber: claim.confirmationNumber } : {}),
    };
    out.changes.push(change);
    // A payment counted on no cycle is allocated where its receipt placed it (cycle 11; A25).
    if (upgrade && res.places === true && att !== undefined) {
      out.changes.push({ kind: 'allocate', local: 0, billId, attempt: refTo(id), occurrence: res.occurrence, amountCents: att.amountCents });
    }
    if (upgrade && att !== undefined && amount !== undefined) out.changes.push(...variableSettlement(state, res, amount, withoutPayment(state, id)));
    if (upgrade) out.changes.push(...endHold(state, res.occurrence));
    // 03 "Monitoring events": every Auto raises the silent `payment_confirmed` (A11).
    out.effects.push(monitoring('payment_confirmed', 'silent', billId, res.occurrence));
    return;
  }
  if (rule.ruleId === 'R9.user_payment') {
    if (res.paymentId === undefined) return;
    out.changes.push({
      kind: 'put_overlay', local: 0, billId, paymentId: res.paymentId, status: 'confirmed', evidenceIds: [env.observation.id], ...idsOf(claim),
      confirmedOn: claim.effectiveDate,
    });
    out.effects.push(monitoring('payment_confirmed', 'silent', billId, res.occurrence));
    return;
  }
  // R9.auto requires a paid operand.
  if (amount === undefined) return;
  out.changes.push({
    kind: 'create_attempt', local: 0, billId, bindingRevision: res.cand.view.revision, amountCents: amount,
    effectiveDate: claim.effectiveDate, source: 'reported', lifecycle: 'accepted', evidenceIds: [env.observation.id],
    ...(claim.confirmationNumber !== undefined ? { confirmationNumber: claim.confirmationNumber } : {}),
  });
  out.changes.push({ kind: 'allocate', local: 1, billId, attempt: { local: 0 }, occurrence: res.occurrence, amountCents: amount });
  out.changes.push(...variableSettlement(state, res, amount, state));
  out.changes.push(...endHold(state, res.occurrence));
  out.cards.push({
    kind: 'payment_row', billIds: [billId], occurrences: [res.occurrence], actions: ['undo', 'remove'], amountCents: amount,
    paidOn: claim.effectiveDate, verified: true, priority: 'low', wording: { reasonCode: 'auto', params: {} }, attempts: [{ local: 0 }],
  });
  out.effects.push(monitoring('payment_confirmed', 'silent', billId, res.occurrence));
}

function askCard(rule: OutcomeRule, facts: ReceivedFacts | CreditFacts, claim: ClaimView, res: CandidateResolution, state: EngineState, out: Built): void {
  const billId = res.cand.view.billId;
  const verified = facts.trust === 'verified_accepted';
  const base = { billIds: [billId], ...amountFields(claim, res.cand.bill), verified, priority: 'medium' as const };
  // The user's entries the card concerns: the one the receipt is about, or the several it could be (A30).
  const entry = res.paymentId !== undefined ? { payments: [res.paymentId] } : res.paymentIds !== undefined ? { payments: [...res.paymentIds] } : {};
  const card = (kind: CardSpec['kind'], actions: CardSpec['actions'], reasonCode: string, ids?: readonly string[]): void => {
    out.cards.push(paymentCard({ kind, actions, occurrences: [res.occurrence], wording: { reasonCode, params: {} }, ...base, ...entry }, res, state, ids));
  };
  if (facts.role === 'credit') {
    card('refund_matches', ['still_paid', 'not_paid'], rule.reason, res.attemptIds);
    return;
  }
  if (res.cycles !== undefined) {
    const occurrences = [...new Set(res.cycles)].sort();
    const options = occurrences.map((occurrence) => ({ billId, occurrence }));
    out.cards.push({
      kind: 'two_cycles', actions: ['pick', 'reject'], occurrences, options, wording: { reasonCode: 'two_cycles', params: {} }, ...base,
      // The scheduled payment a receipt confirms is the one to place (cycle 12; A26).
      ...(res.places === true ? { attempts: res.attemptIds.map(refTo) } : {}),
    });
    return;
  }
  switch (facts.relation) {
    case 'same_payment': case 'confirms_scheduled': case 'user_payment_same':
      // A receipt about a known payment that cannot be applied by itself: same payment, or a second one?
      card('another_payment_email', ['same_payment', 'separate_payment'], 'another_payment_email', res.attemptIds);
      return;
    case 'user_payment_differs':
      card('receipt_differs', ['update_entry', 'separate_payment', 'reject'], 'receipt_differs');
      return;
    case 'other_accepted':
      card('another_payment_email', ['same_payment', 'separate_payment'], 'another_payment_email', res.attemptIds);
      return;
    case 'failed_after':
      card('receipt_after_return', ['record', 'reject'], 'receipt_after_return', res.attemptIds);
      return;
    case 'failed_on_or_before':
      // Only a receipt whose signature failed asks here (C10e): BillTap holds its payment as returned, and says so.
      card('receipt_after_return', ['record', 'reject'], 'receipt_of_returned_payment', res.attemptIds);
      return;
    default:
      break;
  }
  if (res.early) {
    card('early_payment', ['record', 'reject'], 'early_payment');
    return;
  }
  switch (facts.match) {
    case 'below': {
      const minimum = cycleOf(state, res.occurrence)?.minimumDue?.amountCents;
      const paid = amountOf(claim, ['paid'])?.amountCents;
      if (res.cand.bill.cardTarget !== undefined && minimum !== undefined && paid !== undefined && paid >= minimum) {
        card('card_below_balance', ['paid_minimum', 'record_partial', 'whole_bill'], 'card_below_balance');
      } else {
        card('partial', ['record_partial', 'whole_bill'], 'partial');
      }
      return;
    }
    case 'in_range_off': case 'no_basis':
      card('ask', ['record', 'whole_bill', 'record_partial', 'reject'], 'whole_bill_prefilled');
      return;
    case 'out_of_range':
      card('ask', ['record', 'whole_bill', 'record_partial', 'reject'], 'out_of_range');
      return;
    default:
      card('ask', ['record', 'reject'], verified ? 'ask' : 'ask_unverified');
  }
}

function scheduledChanges(rule: OutcomeRule, facts: ScheduledFacts, claim: ClaimView, res: CandidateResolution, state: EngineState, env: DecideEnv, out: Built): void {
  const billId = res.cand.view.billId;
  const amount = amountOf(claim, ['scheduled'])?.amountCents;
  const single = facts.owner === 'one' || facts.owner === 'early';
  // A notice that changes a known scheduled payment reschedules that payment (03: one transfer, whose state follows
  // its latest claim; cycle 5, re-grounded in A23): its old allocation and hold end, and it is allocated and held
  // again as this notice's outcome allows. No second attempt shares its identifiers.
  if (res.reschedules !== undefined && facts.trust === 'verified_accepted' && amount !== undefined) {
    const id = res.reschedules;
    out.changes.push({
      kind: 'reschedule_attempt', attempt: refTo(id), amountCents: amount, effectiveDate: claim.effectiveDate, observationId: env.observation.id,
      ...(env.observation.sentAt !== undefined ? { noticeSentAt: env.observation.sentAt } : {}),
    });
    for (const a of state.allocations) {
      if (a.attemptId === id && a.reversedAt === undefined) out.changes.push({ kind: 'reverse_allocation', allocationId: a.id, at: env.now.device });
    }
    // The cycle it is leaving: its live allocation's (cycle 12; A26).
    const oldOcc = occurrenceOfAttempt(state, id);
    if (oldOcc !== undefined) out.changes.push(...endHold(state, oldOcc));
    if (single && facts.current) {
      out.changes.push({ kind: 'allocate', local: 0, billId, attempt: refTo(id), occurrence: res.occurrence, amountCents: amount });
      if (rule.outcome === 'pending') out.changes.push({ kind: 'set_hold', occurrence: res.occurrence, attempt: refTo(id), scheduledOn: claim.effectiveDate });
    }
  } else if (facts.trust === 'verified_accepted' && single && amount !== undefined && facts.current) {
    // A notice of a payment the same email cancels records nothing scheduled (cycle 3, P1).
    out.changes.push({
      kind: 'create_attempt', local: 0, billId, bindingRevision: res.cand.view.revision, amountCents: amount,
      effectiveDate: claim.effectiveDate, source: 'scheduled', lifecycle: 'scheduled', evidenceIds: [env.observation.id],
      ...(claim.confirmationNumber !== undefined ? { confirmationNumber: claim.confirmationNumber } : {}),
      ...(claim.scheduleId !== undefined ? { scheduleId: claim.scheduleId } : {}),
      ...(env.observation.sentAt !== undefined ? { noticeSentAt: env.observation.sentAt } : {}),
    });
    out.changes.push({ kind: 'allocate', local: 1, billId, attempt: { local: 0 }, occurrence: res.occurrence, amountCents: amount });
    if (rule.outcome === 'pending') {
      out.changes.push({ kind: 'set_hold', occurrence: res.occurrence, attempt: { local: 0 }, scheduledOn: claim.effectiveDate });
    }
  }
  if (single || facts.owner === 'several') out.effects.push(monitoring('payment_scheduled', 'silent', billId, single ? res.occurrence : null));
}

/**
 * Each verified refund or credit that rules 1 and 2 let through is kept, whatever its rule decides (C12, rule 12): its day and, where the
 * email gives them, its amount, else that of the one payment it names, and its number. Where two bills could own it, it is
 * noted on each and moves nothing by itself. One email is noted once on a bill, though its month may be told anew by a payment
 * recorded since.
 */
function noteCredit(list: readonly CandidateResolution[], claim: ClaimView, state: EngineState, id: string, verified: boolean): Change[] {
  if (!verified) return [];
  const byBill = new Map(list.map((r) => [r.cand.view.billId, r]));
  return [...byBill.values()].flatMap((res): Change[] => {
    const named = claim.confirmationNumber === undefined || res.attemptIds.length !== 1 ? undefined
      : state.attempts.find((a) => a.id === res.attemptIds[0] && a.confirmationNumber === claim.confirmationNumber);
    const amountCents = amountOf(claim, ['credit'])?.amountCents ?? named?.amountCents;
    if (state.cycles.some((cs) => cs.billId === res.cand.bill.billId && (cs.credits ?? []).some((c) => c.id === id))) return [];
    return [{
      kind: 'note_credit', occurrence: res.occurrence, id, on: claim.effectiveDate,
      ...(amountCents === undefined ? {} : { amountCents }),
      ...(claim.confirmationNumber === undefined ? {} : { number: claim.confirmationNumber }),
      ...(byBill.size > 1 ? { shared: true as const } : {}),
    }];
  });
}

/** A dated zero closes only when the combined balance on that date, including later ends,
 * owes nothing. Read without a dominating closure; only an older statement closure can be lifted. */
function zeroStatementChanges(
  state: EngineState, key: OccurrenceKey, date: string | undefined, reason: 'nothing_due' | 'settled_per_statement', replaceAssertion = false,
): Change[] {
  const closure: Change = { kind: 'set_closure', occurrence: key, closedBy: reason, ...(date === undefined ? {} : { asOf: date }) };
  if (date === undefined) return [closure, ...endHold(state, key)];
  const zero: Change = { kind: 'set_balance_assertion', occurrence: key, amountCents: 0, statementDate: date };
  const clear: Change = { kind: 'clear_closure', occurrence: key };
  const hypothetical = applyChanges(state, [clear, zero], -1);
  if (combinedOf(key, hypothetical)?.remainingCents === 0) {
    return [...(replaceAssertion ? [zero] : []), closure, ...endHold(state, key)];
  }
  const cs = cycleOf(state, key);
  const lift = statementClosure(cs) && cs?.closedAsOf !== undefined && cs.closedAsOf < date;
  return [...(lift ? [clear] : []), zero];
}

/**
 * Whether one of a cycle's own statements gives it its amount (C12): the newest that gives one above $0.00, and of one
 * date the larger, whichever is read last. One with no day at all gives it only where no dated one does. One read again
 * gives nothing new, so the user's later word on the whole bill stands.
 */
function givesFigure(cs: CycleState | undefined, amountCents: Cents, day: CivilDate | undefined): boolean {
  if (amountCents <= 0) return false;
  const amounts = ownStated(cs).filter((f) => f.amountCents > 0);
  if (cs?.settledAmount !== undefined && amounts.some((f) => f.amountCents === amountCents && f.asOf === day)) return false;
  const dated = [
    ...amounts.flatMap((f) => (f.asOf === undefined ? [] : [{ on: f.asOf, cents: f.amountCents }])),
    ...(cs?.expected !== undefined && cs.expected.amountCents > 0 && amounts.length === 0 && cs.statementDate !== undefined
      ? [{ on: cs.expected.asOf ?? cs.statementDate, cents: cs.expected.amountCents }] : []),
  ];
  if (day === undefined) return dated.length === 0;
  return !dated.some((f) => f.on > day || (f.on === day && f.cents > amountCents));
}

/** What a statement gives is kept (`note_stated`), where it does not give the cycle its amount and is not kept already. */
function noteStated(key: OccurrenceKey, cs: CycleState | undefined, amountCents: Cents, day: CivilDate | undefined, marks: { sent?: true; undated?: true }, meant: Pick<DatedFigure, 'meaning'>): Change[] {
  const kept = ownStated(cs);
  const with_ = withStated(kept, { amountCents, ...(day === undefined ? {} : { asOf: day, ...marks }), ...meant });
  if (stableStringify(with_) === stableStringify(kept)) return [];
  return [{ kind: 'note_stated', occurrence: key, amountCents, ...(day === undefined ? {} : { statementDate: day, ...marks }), ...meant }];
}

function statementChanges(facts: StatementFacts, claim: ClaimView, res: CandidateResolution, state: EngineState, env: DecideEnv, out: Built): void {
  const bill = res.cand.bill;
  const billId = res.cand.view.billId;
  const sets = (facts.amount === 'qualifying' || facts.amount === 'qualifying_zero') && facts.agrees && !facts.uncertain &&
    (!facts.templateBinding || facts.stampFresh);
  const chosen = statementAmount(claim, bill);
  const given = sets ? chosen?.amountCents : undefined;
  const minimum = amountOf(claim, ['minimum_due']);
  const cs = cycleOf(state, res.occurrence);
  // Only a statement or sent date opens the window; a due date cannot stand for the statement's (cycles 5, 6).
  const statementDate = statementDateOf(claim);
  // Its figures are as of that date or, where it prints only a due date, of the day its email was sent (C12, rule 9).
  const day = statementDate ?? env.observation.sentOn;
  const marks = marksOf(claim, res);
  // It changes the cycle's balance only when it is not older than anything the balance already rests on, a newer past due
  // included, so reading order never settles a cycle a newer statement says still owes (03 "Arrival order never decides
  // what happened to the money"; cycle 13, A27). The cycle's amount and minimum follow its own statements alone (C12).
  const staleBalance = olderThanBalance(state, res.occurrence, day);
  // On a card the figure keeps what it means, and one of another meaning than the tracked says nothing where the month has one
  // of that (A39): `told` is what it says. It is kept all the same.
  const meant: Pick<DatedFigure, 'meaning'> = bill.cardTarget !== undefined && (chosen?.meaning === 'minimum_due' || chosen?.meaning === 'due') ? { meaning: chosen.meaning } : {};
  const figure: DatedFigure = { amountCents: given ?? 0, ...(day === undefined ? {} : { asOf: day }), ...meant };
  const kept = ownStated(cs), counted = trackedFigures([...kept, figure], bill.cardTarget);
  const told = counted.includes(figure) ? given : undefined;
  // A statement older than one of the same cycle opens no window: the newer did (03 "A newer statement replaces the
  // assertion"; A25 (1)). One whose date can't be read can't be shown newer, so it counts as older (A26 (4)). On a card an email
  // whose figure is left out opens none either once another did, whichever is read first (A39).
  const opened = kept.filter((f) => f.asOf === cs?.statementDate);
  const openedByOther = told !== undefined && opened.length > 0 && !opened.some((f) => counted.includes(f));
  const olderStatement = cs?.statementDate !== undefined &&
    (statementDate === undefined || (statementDate < cs.statementDate && !openedByOther) || (given !== undefined && told === undefined));
  const change: { -readonly [K in keyof Extract<Change, { kind: 'apply_statement' }>]: Extract<Change, { kind: 'apply_statement' }>[K] } = {
    kind: 'apply_statement', occurrence: res.occurrence,
  };
  if (statementDate !== undefined && !olderStatement) change.statementDate = statementDate;
  // The cycle's amount follows the newest statement, and its readers leave out what does not count (`expectedOf`). One left out
  // takes the place of no word of the user's on the whole bill.
  if (given !== undefined && (given === 0 ? told === 0 && !staleBalance : (told !== undefined || cs?.settledAmount === undefined) && givesFigure(cs, given, day))) {
    change.expected = { amountCents: given, basis: bill.cardTarget === 'minimum_due' && chosen?.meaning === 'minimum_due' ? 'minimum_due' : 'statement' };
    if (meant.meaning !== undefined) change.meaning = meant.meaning;
  }
  const minimumAsOf = cs?.minimumDue === undefined ? undefined : cs.minimumDue.asOf ?? cs.statementDate;
  if (given !== undefined && minimum?.amountCents !== undefined && qualifies(minimum, res.cand) &&
    (minimumAsOf === undefined || (day !== undefined && day >= minimumAsOf))) change.minimumDueCents = minimum.amountCents;
  if (change.expected !== undefined || change.minimumDueCents !== undefined) {
    if (change.statementDate === undefined && day !== undefined) change.figuresAsOf = day;
    if (day !== undefined && marks.sent === true && marks.undated !== true) change.figuresSent = true;
    if (statementDate !== undefined && marks.undated === true) change.undated = true;
  }
  if (!olderStatement || change.expected !== undefined || change.minimumDueCents !== undefined) out.changes.push(change);
  if (given !== undefined && change.expected === undefined) out.changes.push(...noteStated(res.occurrence, cs, given, day, marks, meant));
  const assertion = cs?.balanceAssertion;
  const amount = staleBalance ? undefined : told;
  // An equal-date, equal-figure repeat keeps the financial basis after a later return.
  // The independent own statement date, expected amount and minimum still apply above.
  const sameFigure = day !== undefined && (statementClosure(cs) && cs?.closedAsOf === day
    ? amount === 0 : assertion?.statementDate === day && assertion.amountCents === amount);
  const replace = day !== undefined && assertion !== undefined && assertion.statementDate < day;
  if (amount !== undefined && amount > 0 && !sameFigure) {
    const lift = cs?.closedBy === 'nothing_due';
    if (lift) out.changes.push({ kind: 'clear_closure', occurrence: res.occurrence });
    // A figure that only stands in is no balance: the tracked one takes its place, whatever its day.
    if (statementDate !== undefined && (lift || replace) && (bill.cardTarget === undefined || chosen?.meaning === bill.cardTarget)) {
      out.changes.push({ kind: 'set_balance_assertion', occurrence: res.occurrence, amountCents: amount, statementDate });
    }
  }
  if (!res.cand.view.statementSeen) out.changes.push({ kind: 'update_binding', bindingId: res.cand.view.bindingId, set: { statementSeen: true } });
  if (amount === 0 && !sameFigure) {
    out.changes.push(...zeroStatementChanges(state, res.occurrence, day, 'nothing_due', replace));
  }
  // 03 "Old open cycles": an explicit $0.00 past due from an Auto-eligible template's past-due locator.
  const zeroPastDue = claim.amounts.find((a) => a.meaning === 'past_due' && a.amountCents === 0 && a.currency === 'usd');
  const eligible = zeroPastDue !== undefined && zeroPastDue.source === 'template' && zeroPastDue.locatorId !== undefined &&
    res.cand.view.autoBasis !== undefined && zeroPastDue.templateDigest === res.cand.view.autoBasis.digest &&
    stampFresh(env) && !facts.uncertain && facts.agrees;
  if (eligible) {
    // "Dated after an earlier open cycle's due date" needs the statement's date. Without one, the cycles before the
    // statement's own are asked about, never settled (03 "Statements": "When the dates can't be read, Ask"; cycle 6).
    const own = bill.occurrences.find((o) => o.key === res.occurrence);
    const ownDue = own === undefined ? claim.effectiveDate : billerDue(own);
    for (const o of occurrencesInOrder(bill)) {
      if (o.key === res.occurrence || billerDue(o) >= (statementDate ?? ownDue) || o.state === 'canceled') continue;
      const earlier = cycleOf(state, o.key);
      const combined = combinedOf(o.key, state);
      if (combined === undefined) continue;
      if (combined.settled) {
        // Retain a newer dated zero on a payment-settled cycle without closing it, ending a hold or creating a card.
        const restsOn = balanceRestsOn(state, o.key);
        if (statementDate !== undefined && bill.cardTarget !== 'statement_balance' &&
          earlier?.closedBy === undefined && earlier?.closedRedacted !== true && earlier?.openRedacted === undefined &&
          combined.countedPayments.length > 0 && (restsOn === undefined || restsOn < statementDate)) {
          out.changes.push({ kind: 'set_balance_assertion', occurrence: o.key, amountCents: 0, statementDate });
        }
        continue;
      }
      // An earlier cycle whose balance rests on newer evidence is not this statement's to settle or ask about (A27).
      if (olderThanBalance(state, o.key, statementDate)) continue;
      if (bill.cardTarget === 'statement_balance' || statementDate === undefined) {
        out.cards.push({
          kind: 'earlier_open', billIds: [billId], occurrences: [o.key], actions: ['i_paid', 'not_yet', 'skip'], verified: true,
          priority: 'medium',
          wording: { reasonCode: statementDate === undefined ? 'earlier_open_date_unknown' : 'earlier_open_minimum_only', params: {} },
        });
      } else {
        out.changes.push(...zeroStatementChanges(state, o.key, statementDate, 'settled_per_statement'));
      }
    }
    if (statementDate !== undefined && bill.cardTarget !== 'statement_balance') out.changes.push(...noteClear(bill, ownDue, statementDate, marks, state));
  }
}

/**
 * A bill's $0.00 past due is kept with its day on the newest month that it clears, whatever that month's state: one before the
 * bill's own, due before that day, neither canceled nor with its details removed (C10b). Every older month reads it there.
 */
function noteClear(bill: HostBill, ownDue: CivilDate, statementDate: CivilDate, marks: { sent?: true; undated?: true }, state: EngineState): Change[] {
  const clears = occurrencesInOrder(bill).filter((o) => billerDue(o) < ownDue && billerDue(o) < statementDate && o.state !== 'canceled' &&
    cycleOf(state, o.key)?.closedRedacted !== true && cycleOf(state, o.key)?.openRedacted === undefined).pop();
  if (clears === undefined) return [];
  const kept = cycleOf(state, clears.key)?.shownOwed ?? [];
  const same = withStated(kept, { amountCents: 0, asOf: statementDate, ...marks });
  return stableStringify(same) === stableStringify(kept) ? [] : [{ kind: 'note_owed', occurrence: clears.key, amountCents: 0, statementDate, ...marks }];
}

function pastDueChanges(rule: OutcomeRule, claim: ClaimView, res: CandidateResolution, occ: OccurrenceKey | null, state: EngineState, out: Built): void {
  if (occ === null) return;
  const billId = res.cand.view.billId;
  const amount = amountOf(claim, ['past_due'])?.amountCents ?? 0;
  // A balance is asserted only as of a date the statement gives; a due date never stands for it (cycle 6, P1). A notice
  // older than the balance, or that payments answered, is kept and moves none (C12).
  const statementDate = statementDateOf(claim);
  out.changes.push(...noteOwed(occ, claim, res, state));
  if (statementDate !== undefined && belowShown(occ, claim, state)) {
    out.changes.push({ kind: 'set_balance_assertion', occurrence: occ, amountCents: amount, statementDate });
  }
  if (rule.outcome === 'reopen' && cycleOf(state, occ)?.closedBy !== undefined) out.changes.push({ kind: 'clear_closure', occurrence: occ });   // the past due's own balance follows
  out.changes.push(...endHold(state, occ));
  if (rule.outcome === 'reopen') {
    out.cards.push({
      kind: 'past_due_after_payments', billIds: [billId], occurrences: [occ], actions: ['didnt_go_through', 'will_pay'],
      amountCents: amount, paidOn: claim.effectiveDate, verified: true, priority: 'high', wording: { reasonCode: rule.reason, params: {} },
    });
    out.effects.push(monitoring('payment_reopened', 'high', billId, occ));
  } else {
    out.effects.push(monitoring('payment_failed', 'high', billId, occ));
  }
}

function correctionOutcome(rule: OutcomeRule, claim: ClaimView, res: CandidateResolution, state: EngineState, env: DecideEnv, out: Built): void {
  const billId = res.cand.view.billId;
  out.changes.push(...linkedCorrectionChanges(claim, res, state, env));
  if (rule.outcome === 'reopen') out.changes.push(...unclose(state, res.occurrence));
  out.changes.push(...endHold(state, res.occurrence));
  const event = rule.outcome === 'alert' ? 'payment_failed' : rule.outcome === 'reopen' ? 'payment_reopened' : 'payment_corrected';
  const priority = rule.outcome === 'correct' ? 'medium' : 'high';
  out.effects.push(monitoring(event, priority, billId, res.occurrence));
}

// ---------------------------------------------------------------------------------------------
// The balance question (C12, "Two figures", "The question")

/** The bills a unit's owner names. */
function billsOf(unit: Unit): string[] {
  const o = unit.owner;
  return [...new Set((o.kind === 'single' ? [o.res] : o.kind === 'several' ? o.list : []).map((r) => r.cand.view.billId))];
}

const monthsOf = (state: EngineState, billId: string): OccurrenceKey[] =>
  state.host.find((b) => b.billId === billId)?.occurrences.map((o) => o.key) ?? [];

/**
 * The closures of a bill's cycles that no longer stand (C12): a statement's closure stands only while no payment it may
 * have reflected has ended since, and while its $0.00, read as the balance of its day, leaves nothing owed. The cycle then
 * rests on that $0.00. S6 applies it after a change made in BillTap too, before it asks `balanceQuestion`.
 */
export function closuresThatFall(state: EngineState, billId: string): Change[] {
  return monthsOf(state, billId).flatMap((key) => {
    const lifted = statementClosureAsBalance(state, key);
    const asOf = cycleOf(state, key)?.closedAsOf;
    if (lifted.length === 0 || asOf === undefined) return [];
    const falls = anyEndedSince(key, state, asOf) || combinedOf(key, applyChanges(state, lifted, -1))?.remainingCents !== 0;
    return falls ? lifted : [];
  });
}

function withClosureLifted(built: Built, state: EngineState, unit: Unit): Built {
  if (built.changes.length === 0) return built;
  const after = applyChanges(state, built.changes, -1);
  return { ...built, changes: [...built.changes, ...billsOf(unit).flatMap((b) => closuresThatFall(after, b))] };
}

/** A cycle that a change leaves with two figures it did not have before, and the card that asks. */
export interface BalanceQuestion {
  readonly occurrence: OccurrenceKey;
  readonly atLeastCents: Cents;
  readonly remainingCents: Cents;
  readonly card: CardSpec;
}

/** The payment of a cycle that came back last, which its question names. */
function lastCameBack(state: EngineState, key: OccurrenceKey): Pick<CardSpec, 'amountCents' | 'paidOn' | 'attempts' | 'payments'> {
  const facts = cycleFacts(key, state);
  const emails = facts.emailPayments.flatMap((e) => (e.endedOn === null || e.status === 'accepted' ? []
    : [{ on: e.endedOn, card: { amountCents: e.amountCents, paidOn: e.paidOn, attempts: [refTo(e.ref)] } }]));
  const entries = facts.overlays.flatMap((o) => {
    const p = findOccurrence(state, key)?.occurrence.payments.find((x) => x.paymentId === o.paymentId);
    if (o.status !== 'failed' || o.failedOn === undefined || p === undefined || facts.emailPayments.some((e) => e.linkedTo === o.paymentId)) return [];
    return [{ on: o.failedOn, card: { amountCents: o.amountCents ?? p.amountCents, paidOn: o.paidOn ?? p.paidOn, payments: [o.paymentId] } }];
  });
  return [...emails, ...entries].reduce<{ on: CivilDate; card: Pick<CardSpec, 'amountCents' | 'paidOn' | 'attempts' | 'payments'> } | undefined>(
    (last, x) => (last === undefined || x.on >= last.on ? x : last), undefined)?.card ?? {};
}

const samePair = (a: CombinedCycle | undefined, b: CombinedCycle): boolean =>
  a?.atLeastCents === b.atLeastCents && a?.remainingCents === b.remainingCents;

/**
 * The questions a change raises (C12, "The question"): one for each month of the bill that it leaves with two figures the
 * month did not have before. It reads the two states alone, so S6 asks through it after a change made in BillTap too.
 */
export function balanceQuestion(before: EngineState, after: EngineState, billId: string): BalanceQuestion[] {
  return monthsOf(after, billId).flatMap((occurrence) => {
    const now = combinedOf(occurrence, after);
    if (now?.atLeastCents === undefined || samePair(combinedOf(occurrence, before), now)) return [];
    const { atLeastCents, remainingCents } = now;
    return [{
      occurrence, atLeastCents, remainingCents,
      card: {
        kind: 'balance_check', billIds: [billId], occurrences: [occurrence], actions: ['still_paid', 'balance_is', 'not_yet'],
        ...lastCameBack(after, occurrence), verified: true, priority: 'high',
        wording: { reasonCode: 'balance_unconfirmed', params: { at_least: atLeastCents, at_most: remainingCents } },
      },
    }];
  });
}

/**
 * The user's answer to a cycle's question (C12): what the biller shows, as of the day the user looked; "Nothing due" is
 * $0.00. It keeps the payments that BillTap counts then, the amounts dated that day that it has read, a later bill's $0.00
 * kept on a newer month among them, and, where the answer is below them, the least and the most that BillTap has the cycle
 * owing.
 */
export function balanceAnswer(state: EngineState, occurrence: OccurrenceKey, amountCents: Cents, on: CivilDate): Change {
  const cs = cycleOf(state, occurrence);
  const now = combinedOf(occurrence, state);
  const least = now?.atLeastCents ?? now?.remainingCents ?? 0;
  const most = now?.remainingCents ?? 0;
  const zeros = [cs?.balanceAssertion?.amountCents === 0 ? cs.balanceAssertion.statementDate : undefined, cs?.closedAsOf].includes(on) ? [0] : [];
  const read = [...ownStated(cs), ...(cs?.shownOwed ?? []), ...clearedBy(state, occurrence)].filter((f) => f.asOf === on).map((f) => f.amountCents);
  return {
    kind: 'answer_balance', occurrence, amountCents, on, counted: countedNames(occurrence, state),
    read: [...new Set([...read, ...zeros])].sort((a, b) => a - b),
    ...(least > amountCents ? { least } : {}), ...(most > amountCents ? { most } : {}),
  };
}

/** Whether a cycle had a figure of its own before: its first statement is its ordinary opening (C12, "Never in silence"). */
function hadFigures(cs: CycleState | undefined): boolean {
  return cs !== undefined && (ownStated(cs).length > 0 || cs.expected !== undefined || cs.balanceAssertion !== undefined || cs.closedBy !== undefined);
}

/**
 * The cards and events of a decision that leaves a month with two figures, or a paid one owing (C12, "The question",
 * "Never in silence"). A return's question with $0.00 as its lower figure says only that the payment failed; any other
 * claim's asks for a look. Where the lower figure is above $0.00 the bill is owed in every reading, so the events are the
 * ones that figure raises. A refund that raises the question has this card in place of its own.
 */
function withBalanceCheck(built: Built, state: EngineState, unit: Unit, rule: OutcomeRule, reasons: Reason[]): Built {
  if (built.changes.length === 0) return built;
  const after = applyChanges(state, built.changes, -1);
  const own = unit.owner.kind === 'single' ? occurrenceForUnit(unit, unit.owner.res) : null;
  const cards = built.cards.slice();
  const effects = built.effects.slice();
  const isReturn = unit.kind === 'failed' || unit.kind === 'returned' || unit.kind === 'cancelled';
  const drop = (event: Effect['event'], key: OccurrenceKey): boolean => {
    const i = effects.findIndex((e) => e.event === event && e.occurrence === key);
    if (i >= 0) effects.splice(i, 1);
    return i >= 0;
  };
  for (const billId of billsOf(unit)) {
    const asked = balanceQuestion(state, after, billId);
    for (const q of asked) {
      if (unit.kind === 'credit' && q.occurrence === own) {
        const i = cards.findIndex((c) => c.kind === 'refund_matches');
        if (i >= 0) cards.splice(i, 1);
      }
      cards.push(q.card);
      reasons.push({ code: 'balance_unconfirmed', params: { at_least: q.atLeastCents, at_most: q.remainingCents } });
      if (q.atLeastCents > 0) continue;
      if (isReturn && q.occurrence === own) {
        if (rule.outcome === 'reopen' && drop('payment_reopened', q.occurrence)) effects.unshift(monitoring('payment_failed', 'high', billId, q.occurrence));
      } else {
        drop('payment_reopened', q.occurrence);
        effects.push(monitoring('payment_needs_review', 'medium', billId, q.occurrence));
      }
    }
    if (unit.kind !== 'statement') continue;
    for (const key of monthsOf(after, billId)) {
      const now = combinedOf(key, after);
      const paid = combinedOf(key, state)?.settled === true && now !== undefined && now.remainingCents > 0 && now.atLeastCents !== 0;
      if (paid && (key !== own || hadFigures(cycleOf(state, key)))) effects.push(monitoring('payment_reopened', 'high', billId, key));
    }
  }
  return { changes: built.changes, cards, effects };
}

/** Capture the original unit and both lookup populations; of the email's other events, keep the related ones, each whole. */
function contextOf(unit: Unit, evaluation: EngineState, selection: EngineState, env: DecideEnv): DecisionContext {
  const state = canonicalState(stateOf(evaluation));
  const selected = selection === evaluation ? state : canonicalState(stateOf(selection));
  const selectionState = selected === state || stableStringify(selected) === stableStringify(state) ? null : selected;
  const views = selectionState === null ? state.bindings : [...state.bindings, ...selectionState.bindings];
  const focal = new Set(unit.event.interpretations.map((i) => i.binding.bindingId));
  const bills = new Set(views.filter((v) => focal.has(v.bindingId)).map((v) => v.billId));
  const bindingIds = new Set(views.filter((v) => bills.has(v.billId)).map((v) => v.bindingId));
  return {
    eventIndex: unit.event.eventIndex,
    eventKey: unit.eventKey,
    kind: 'claim',
    interpretations: unit.event.interpretations,
    claimKind: unit.claim?.kind ?? null,
    observation: {
      id: env.observation.id, location: env.observation.location, setAside: env.observation.setAsideReason !== undefined,
      ...(env.observation.sentAt !== undefined ? { sentAt: env.observation.sentAt } : {}),
      ...(env.observation.sentOn !== undefined ? { sentOn: env.observation.sentOn } : {}),
    },
    otherEvents: env.events
      .filter((e) => e.eventIndex !== unit.event.eventIndex && e.interpretations.some((i) => bindingIds.has(i.binding.bindingId)))
      .map((e) => ({ eventIndex: e.eventIndex, interpretations: e.interpretations })),
    copyOf: env.copyOf,
    freshness: env.freshness,
    calendar: env.calendarClosures,
    homeZone: env.homeZone,
    now: env.now,
    state, selectionState,
  };
}

export { refId };
export type { RecordRef, Unit };
