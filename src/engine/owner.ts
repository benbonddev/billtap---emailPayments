// Who owns a claim (03 "Who owns a claim", "Check windows"; DD-24, DD-47; S3 notes, section 4). Owner
// resolution runs once per event, over every interpretation's candidates, each judged with its own
// reading; discovery order never matters (candidates are sorted before anything reads them).

import { addDays, dayNumber } from '../core/civilDate';
import type { BankingCalendar } from '../core/bankingCalendar';
import { stableStringify } from '../core/digest';
import type { BillId, CivilDate, Instant, OccurrenceKey, PaymentId } from '../core/types';
import type { HostBill } from '../ports/host';
import type { Claim, OwnerResolution, PaymentAttempt } from '../records/records';
import { autopaySpan, billerDue, correctionFor, cycleFacts, emailHeldByBilltap, entryNumbers, numbersConflict, overlayFor } from './combine';
import type { ReceivedRelation } from './facts';
import { canonicalEvents, canonicalState } from './canonical';
import { KIND_RANK } from './claimOrder';
import {
  allocationState, amountOf, billerSuffix, claimAmount, conflictingNumber, correctionEndFor, isOpen, occurrenceOfAttempt, occurrencesInOrder, ruledOut,
  samePaymentAsAttempt, watchEnds, watchEndsFor, windowOpens, entriesInOrder } from './relate';
import type { BindingRevisionView, ClaimView, EngineEvent, EngineState } from './types';

export interface Candidate {
  readonly view: BindingRevisionView;
  /** The revision the interpretation names (it may be earlier than the view's, when only the current view is known). */
  readonly revision: number;
  /** The claims other events of the same email give for this candidate's bill (cycle 3, P1). */
  readonly emailClaims: readonly ClaimView[];
  /** The email's receipt and correction of this bill the later end may rest on, by identity (`actedOn`; C10d). */
  readonly acted: ReadonlySet<ClaimView>;
  /** The email's signature failed: its own corrections say nothing about its receipt (C10e). */
  readonly signatureFailed: boolean;
  readonly earlier: boolean;
  readonly claims: readonly ClaimView[];
  readonly bill: HostBill;
  /** When this email was sent, when known (A22). */
  readonly sentAt?: Instant;
}

/** One candidate's answer: what its reading of the event is about. */
export interface CandidateResolution {
  readonly cand: Candidate;
  readonly owner: Exclude<OwnerResolution, { kind: 'none' }>;
  /** The cycle the event concerns (for an existing payment: its cycle). */
  readonly occurrence: OccurrenceKey;
  readonly early: boolean;
  /** Several open cycles could own a new payment (CYC-05). */
  readonly cycles?: readonly OccurrenceKey[];
  readonly relation?: ReceivedRelation;
  readonly scheduledRelation?: 'new' | 'same_payment';
  readonly link?: 'one' | 'several' | 'none' | 'same_email';
  readonly attemptIds: readonly string[];
  readonly paymentId?: PaymentId;
  /** A receipt confirming a scheduled payment that sits on no cycle places it on `occurrence` (cycle 11; A25). */
  readonly places?: boolean;
  /** The user's entries a correction could belong to, besides `attemptIds` (link several; A21). */
  readonly paymentIds?: readonly PaymentId[];
  /** A scheduled payment this notice changes, which it reschedules (cycle 5; A23). */
  readonly reschedules?: string;
  /** A receipt that fits no payment on record: it reached placement, whatever that cycle holds (in memory only; C10d). */
  readonly unrecorded?: true;
}

export type EventOwner =
  | { readonly kind: 'single'; readonly res: CandidateResolution }
  | { readonly kind: 'several'; readonly list: readonly CandidateResolution[] }
  | { readonly kind: 'none'; readonly cands: readonly Candidate[]; readonly bound: boolean };

export interface OwnerInput {
  readonly event: EngineEvent;
  readonly state: EngineState;
  readonly calendar: BankingCalendar;
  /** Every event of the email (this one included), for what one claim says about another (03 "Still current"). */
  readonly email?: readonly EngineEvent[];
  /** When the email was sent, when known: a notice older than the one a schedule rests on never changes it (A22). */
  readonly sentAt?: Instant;
  /**
   * Whether the engine acts on a claim of this kind as a view reads it (its mail, signature and probation; C10d).
   * Without it no claim of the email is acted on, and two claims of one email meet by the ordinary end.
   */
  readonly acts?: (view: BindingRevisionView, kind: Claim['kind']) => boolean;
  /** Whether the email's signature failed (trust `mismatch`; C10e). Absent means it did not. */
  readonly signatureFailed?: boolean;
}

/** The reading an event with no single owner is decided as: the most cautious first (S3 notes, section 4). */
export const SEVERAL_PRECEDENCE: readonly Claim['kind'][] = [
  'failed', 'returned', 'cancelled', 'past_due', 'received', 'scheduled', 'statement', 'credit',
];

const bound = (v: BindingRevisionView): boolean => v.status === 'active' || v.status === 'broken';

const isCorrection = (c: ClaimView): boolean => c.kind === 'failed' || c.kind === 'returned' || c.kind === 'cancelled';

/** The claims of an event about a bill: every reading any of its bindings gives, whatever that reading's standing. */
function claimsAbout(event: EngineEvent, state: EngineState, billId: BillId): ClaimView[] {
  return event.interpretations
    .filter((i) => state.bindings.some((b) => b.bindingId === i.binding.bindingId && b.billId === billId))
    .flatMap((i) => i.claims);
}

/** What a claim says, never how it was read: two revisions of one sender read one notice by their own locators (02). */
function saidBy(c: ClaimView): string {
  return stableStringify({
    kind: c.kind, effectiveDate: c.effectiveDate, dateMeaning: c.dateMeaning, confirmationNumber: c.confirmationNumber, scheduleId: c.scheduleId,
    amounts: c.amounts.map(({ meaning, currency, amountCents }) => stableStringify({ meaning, currency, amountCents })).sort(),
    identifiers: c.identifiers.map(({ meaning, value }) => stableStringify({ meaning, value })).sort(),
  });
}

/**
 * Whether an email gives a bill exactly one receipt and exactly one failure, return or cancellation (C10d), given its
 * claims about the bill event by event. Every one counts, whatever its amount, date, number or sender; two readings of
 * one event count once only when they say the same.
 */
function lonePair(events: readonly (readonly ClaimView[])[]): boolean {
  const said = events.flatMap((claims) => [...new Map(claims.map((c) => [saidBy(c), c])).values()]);
  return said.filter((c) => c.kind === 'received').length === 1 && said.filter(isCorrection).length === 1;
}

/**
 * The claims the later end may rest on when an email's receipt and correction of one bill meet (C10d): those the engine
 * acts on, and only in a lone pair, where no third claim is left for a dropped alert to hide. Each event is read alone,
 * without the rest of the email: it has one owner, whose reading is no earlier sender's; `acts` holds; and the claim,
 * apart from its siblings, fits no payment on record, nor, for a correction, one the email schedules, since a claim
 * about another payment says nothing about this one.
 */
export function actedOn({ event, state, calendar, email = [], acts }: OwnerInput, billId: BillId): ReadonlySet<ClaimView> {
  // The event's own claims, not the email list's copy of them: they are matched by identity, and replay rebuilds both.
  const events = [event, ...email.filter((e) => e.eventIndex !== event.eventIndex)];
  const about = events.map((e) => claimsAbout(e, state, billId));
  if (acts === undefined || !lonePair(about)) return new Set();
  const scheduled = about.flat().filter((c) => c.kind === 'scheduled');
  return new Set(events.flatMap((e) => {
    const owner = resolveEvent({ event: e, state, calendar });
    if (owner.kind !== 'single' || owner.res.cand.earlier || owner.res.cand.view.billId !== billId) return [];
    const { cand } = owner.res;
    return cand.claims.filter((claim) => {
      if (!acts(cand.view, claim.kind)) return false;
      const alone = resolveCandidateFor({ ...cand, claims: [claim] }, claim, state, calendar);
      return alone?.unrecorded === true || (alone?.link === 'none' && !scheduled.some((s) => namesScheduled(claim, s, cand.bill)));
    });
  }));
}

/** The event's bound candidates, sorted by (billId, bindingId, revision), with the suffix rule applied. */
export function candidatesOf(input: OwnerInput): { cands: Candidate[]; anyBound: boolean } {
  const { event, state, email = [], sentAt, signatureFailed = false } = input;
  const allClaims = event.interpretations.flatMap((i) => i.claims);
  const suffix = billerSuffix(allClaims);
  const cands: Candidate[] = [];
  let anyBound = false;
  for (const interp of event.interpretations) {
    const view = state.bindings.find((b) => b.bindingId === interp.binding.bindingId && b.revision === interp.binding.revision) ??
      state.bindings.find((b) => b.bindingId === interp.binding.bindingId && b.current);
    if (view === undefined || !bound(view)) continue;
    anyBound = true;
    if (ruledOut(view, suffix)) continue;
    const bill = state.host.find((b) => b.billId === view.billId);
    if (bill === undefined) continue;
    const earlier = interp.binding.revision < view.revision || (view.revision === interp.binding.revision && !view.current);
    const emailClaims = email
      .filter((e) => e.eventIndex !== event.eventIndex)
      .flatMap((e) => claimsAbout(e, state, view.billId));
    cands.push({
      view, revision: interp.binding.revision, earlier, claims: interp.claims, emailClaims, bill,
      acted: actedOn(input, view.billId), signatureFailed, ...(sentAt !== undefined ? { sentAt } : {}),
    });
  }
  cands.sort((a, b) => cmp(a.view.billId, b.view.billId) || cmp(a.view.bindingId, b.view.bindingId) || a.view.revision - b.view.revision);
  return { cands, anyBound };
}

function cmp(a: string, b: string): number {
  return a < b ? -1 : a > b ? 1 : 0;
}

/** The claim an interpretation's ownership is judged by: its statement, else its first claim in 03's order. */
export function primaryClaim(claims: readonly ClaimView[]): ClaimView | undefined {
  return claims.slice().sort((a, b) => KIND_RANK[a.kind] - KIND_RANK[b.kind])[0];
}

/** The event's owner (C4 `resolveOwner`). */
export function resolveOwner(input: OwnerInput): OwnerResolution {
  const [event] = canonicalEvents([input.event]);
  const owner = resolveEvent({
    ...input, event: event!, state: canonicalState(input.state),
    ...(input.email === undefined ? {} : { email: canonicalEvents(input.email) }),
  });
  switch (owner.kind) {
    case 'single': return owner.res.owner;
    case 'several': return { kind: 'candidates', options: owner.list.flatMap(optionsOf) };
    case 'none': return { kind: 'none' };
  }
}

export function optionsOf(r: CandidateResolution): { binding: { bindingId: string; revision: number }; occurrence: OccurrenceKey }[] {
  const binding = { bindingId: r.cand.view.bindingId, revision: r.cand.view.revision };
  return (r.cycles ?? [r.occurrence]).map((occurrence) => ({ binding, occurrence }));
}

export function resolveEvent(input: OwnerInput): EventOwner {
  const { cands, anyBound } = candidatesOf(input);
  const list: CandidateResolution[] = [];
  for (const cand of cands) {
    const r = resolveCandidate(cand, input.state, input.calendar);
    if (r !== null) list.push(r);
  }
  if (list.length === 1 && list[0] !== undefined) return { kind: 'single', res: list[0] };
  if (list.length > 1) return { kind: 'several', list };
  return { kind: 'none', cands, bound: anyBound };
}

function bindingRef(c: Candidate): { bindingId: string; revision: number } {
  return { bindingId: c.view.bindingId, revision: c.view.revision };
}

function ownerOf(c: Candidate, occurrence: OccurrenceKey, early: boolean): CandidateResolution['owner'] {
  return { kind: 'owner', binding: bindingRef(c), occurrence, early };
}

function existing(attempt: PaymentAttempt): CandidateResolution['owner'] {
  return { kind: 'existing_attempt', attemptId: attempt.id };
}

function resolveCandidate(cand: Candidate, state: EngineState, calendar: BankingCalendar): CandidateResolution | null {
  const claim = primaryClaim(cand.claims);
  if (claim === undefined) return null;
  const res = resolveCandidateFor(cand, claim, state, calendar);
  // A statement no occurrence follows owns nothing, but the past due it carries is still about the cycle it says is past
  // due (A28 (4)): the event resolves by its past due, and the statement is decided with no owner (cycle 15, A29).
  const pastDue = cand.claims.find((c) => c.kind === 'past_due');
  if (res === null && claim.kind === 'statement' && pastDue !== undefined) return resolveCandidateFor(cand, pastDue, state, calendar);
  return res;
}

/** One claim of a candidate's reading, resolved on its own against the state it is decided in (cycle 1, P1). */
export function resolveCandidateFor(cand: Candidate, claim: ClaimView, state: EngineState, calendar: BankingCalendar): CandidateResolution | null {
  switch (claim.kind) {
    case 'statement': case 'past_due': return resolveStatement(cand, claim, state);
    case 'received': return resolveReceived(cand, claim, state, calendar);
    case 'scheduled': return resolveScheduled(cand, claim, state);
    case 'failed': case 'returned': case 'cancelled': return resolveCorrection(cand, claim, state);
    case 'credit': return resolveCredit(cand, claim, state);
  }
}

/**
 * A statement belongs to the first occurrence due on or after its date, by the biller's dates (03 "Who owns a claim": the
 * period it names; A34).
 * A past due with no occurrence due on or after its date (a one-time bill, a final cycle, a read that stops at the
 * current cycle) is about the latest occurrence due before it, the cycle it says is past due (cycle 14, A28).
 */
function resolveStatement(cand: Candidate, claim: ClaimView, state: EngineState): CandidateResolution | null {
  void state;
  const ordered = occurrencesInOrder(cand.bill);
  const occ = ordered.find((o) => billerDue(o) >= claim.effectiveDate) ??
    (claim.kind === 'past_due' ? ordered.filter((o) => billerDue(o) < claim.effectiveDate).pop() : undefined);
  if (occ === undefined) return null;
  return { cand, owner: ownerOf(cand, occ.key, false), occurrence: occ.key, early: false, attemptIds: [] };
}

/** The occurrence immediately before one, in due-date order. */
export function previousOccurrence(bill: HostBill, key: OccurrenceKey): OccurrenceKey | null {
  const ordered = occurrencesInOrder(bill);
  const i = ordered.findIndex((o) => o.key === key);
  return i > 0 ? ordered[i - 1]?.key ?? null : null;
}

/**
 * The cycle a past-due claim concerns (C15-4): the latest occurrence due before its date. That is the one before the
 * cycle its statement names, or, when none follows it, the occurrence the claim resolved to (A28). One rule for the
 * decision's facts, changes and owner alike.
 */
export function pastDueCycle(bill: HostBill, key: OccurrenceKey, date: CivilDate): OccurrenceKey | null {
  const own = bill.occurrences.find((o) => o.key === key);
  if (own !== undefined && billerDue(own) < date) return key;
  return previousOccurrence(bill, key);
}

/**
 * The cycle a receipt is about for the user's entries and other accepted payments (S3 notes, section 4, step 4,
 * with A13): the latest occurrence holding a payment, the user's or an accepted email one, whose window opened by its
 * date and has not closed (D+5) by it. A cycle closed without a payment (skipped, settled per statement, nothing due)
 * holds none, so it never takes a receipt this way (cycle 6, P2). A window closes by the date in force (A34).
 */
export function receiptCycle(state: EngineState, bill: HostBill, date: CivilDate): OccurrenceKey | null {
  let home: OccurrenceKey | null = null;
  for (const o of occurrencesInOrder(bill)) {
    if (o.state !== 'canceled' && holdsPayment(state, o) && windowOpens(state, bill, o) <= date && date <= addDays(o.dueDate, 5)) home = o.key;
  }
  return home;
}

/** A cycle holds a payment: a user's entry, or an accepted email payment allocated to it. */
function holdsPayment(state: EngineState, o: HostBill['occurrences'][number]): boolean {
  return liveEntries(state, o).length > 0 || cycleFacts(o.key, state).emailPayments.some((e) => e.status === 'accepted');
}

/**
 * The user's entries on a cycle that still stand: one that failed (its overlay, or its DD-30 pair) is no accepted
 * payment, as a failed email payment is none (03 Auto row: "no other accepted payment"; cycle 15, A29).
 */
function liveEntries(state: EngineState, o: HostBill['occurrences'][number]): HostBill['occurrences'][number]['payments'][number][] {
  const facts = cycleFacts(o.key, state);
  return entriesInOrder(o).filter((p) => entryEnded(facts, p.paymentId) === null);
}

/**
 * The other month that a receipt would pay, beside a payment of its amount within five days on `paymentCycle`: the receipt
 * could be that payment or a second one, so it asks (03 "Possible match": "Ask when it could belong to more than one
 * payment"; A29 (4), A42, A43). Where several open months could own it, the first of them. One that `attaches` to the payment
 * by itself could be another only on a later open month: a "posted" email inside the paid cycle's window (D+5) stays that
 * payment's evidence. An early payment asks by its own question, and is never recorded by itself (MN-68).
 */
function otherCycle(state: EngineState, bill: HostBill, date: CivilDate, paymentCycle: OccurrenceKey | undefined, attaches: boolean): OccurrenceKey | null {
  const placed = assignReceipt(state, bill, date);
  const paid = bill.occurrences.find((o) => o.key === paymentCycle);
  if (placed === null || placed.early || paid === undefined) return null;
  const could = placed.cycles ?? [placed.occurrence];
  return occurrencesInOrder(bill).find((o) => could.includes(o.key) && o !== paid &&
    (!attaches || (billerDue(o) > billerDue(paid) && isOpen(state, o))))?.key ?? null;
}

/**
 * The payments that stand on a bill with a receipt's amount, dated within five days of it, before or after, whatever their
 * numbers: some billers give a payment a new number when it posts (03 "Same payment"; A43). An entry that an email payment is
 * paired with goes by that one; any other by its own day or that of the email that confirmed it, for a mark may be days older.
 */
function standingNear(state: EngineState, bill: HostBill, amount: number | undefined, date: CivilDate): { occurrence: OccurrenceKey; attemptId?: string; paymentId?: PaymentId }[] {
  const near = (on: CivilDate): boolean => Math.abs(dayNumber(on) - dayNumber(date)) <= 5;
  return occurrencesInOrder(bill).filter((o) => o.state !== 'canceled').flatMap((o) => {
    const facts = cycleFacts(o.key, state), paired = new Set(emailHeldByBilltap(o, facts).values());
    const emails = facts.emailPayments.filter((e) => e.status === 'accepted' && near(e.paidOn) && state.attempts.find((a) => a.id === e.ref)?.amountCents === amount);
    const entries = liveEntries(state, o).filter((p) => {
      const now = entryNow(state, o.key, p);
      const told = state.overlays.flatMap((x) => (x.paymentId === p.paymentId && x.confirmedOn !== undefined ? [x.confirmedOn] : []));
      return now.amountCents === amount && [now.paidOn, ...told].some(near) && !paired.has(p.paymentId);
    });
    return [...emails.map((e) => ({ occurrence: o.key, attemptId: e.ref })), ...entries.map((p) => ({ occurrence: o.key, paymentId: p.paymentId }))];
  });
}

/** The latest occurrence whose window opened by a date, else the earliest one (S3 notes, section 4, step 4). */
export function homeCycle(state: EngineState, bill: HostBill, date: CivilDate): OccurrenceKey | null {
  const ordered = occurrencesInOrder(bill);
  let home: OccurrenceKey | null = null;
  for (const o of ordered) if (windowOpens(state, bill, o) <= date) home = o.key;
  return home ?? ordered[0]?.key ?? null;
}

/** 03 "Oldest open cycle first" for a new payment dated `date`. */
export function newPaymentCycle(
  state: EngineState, bill: HostBill, date: CivilDate,
): { occurrence: OccurrenceKey; early: boolean; cycles?: OccurrenceKey[] } | null {
  const open = occurrencesInOrder(bill).filter((o) => isOpen(state, o));
  const opened = open.filter((o) => windowOpens(state, bill, o) <= date);
  if (opened.length === 1 && opened[0] !== undefined) return { occurrence: opened[0].key, early: false };
  if (opened.length > 1 && opened[0] !== undefined) return { occurrence: opened[0].key, early: false, cycles: opened.map((o) => o.key) };
  if (open[0] !== undefined) return { occurrence: open[0].key, early: true };
  return null;
}

/**
 * Whether a failure, return or cancellation names the payment a scheduled claim describes (A18, re-grounded after
 * code review cycle 4): the same schedule ID or confirmation number, or, with neither on both, the same amount on
 * the same date. A return of an earlier payment and a retry scheduled for later are different payments.
 */
export function namesScheduled(correction: ClaimView, scheduled: ClaimView, bill: HostBill): boolean {
  if (correction.scheduleId !== undefined && scheduled.scheduleId !== undefined) return correction.scheduleId === scheduled.scheduleId;
  if (correction.confirmationNumber !== undefined && scheduled.confirmationNumber !== undefined) {
    return correction.confirmationNumber === scheduled.confirmationNumber;
  }
  const a = claimAmount(correction, bill)?.amountCents;
  const b = amountOf(scheduled, ['scheduled'])?.amountCents;
  return a !== undefined && a === b && correction.effectiveDate === scheduled.effectiveDate;
}

/**
 * Whether a failure, return or cancellation names the payment a receipt of the same email reports (A21): the same
 * confirmation number, or, with no conflicting one, the same amount, the failure following the receipt within that
 * payment's watch period (03 "A failure tied to a payment", "Watch period"). `later`: both claims are in `acted`, so the
 * correction end applies (`correctionEndFor`; C10d): the alert is given up on the receipt's word.
 */
export function namesReceived(correction: ClaimView, receipt: ClaimView, state: EngineState, bill: HostBill, later: boolean): boolean {
  if (correction.confirmationNumber !== undefined && receipt.confirmationNumber !== undefined) {
    return correction.confirmationNumber === receipt.confirmationNumber;
  }
  const a = claimAmount(correction, bill)?.amountCents;
  const b = amountOf(receipt, ['paid'])?.amountCents;
  // The failure follows the reported payment within its watch period, as for a stored payment (cycle 9, P2).
  return a !== undefined && a === b && watchedAt(state, bill, receipt.effectiveDate, correction, later);
}

/**
 * The failures BillTap knows of that no stored attempt records (A21): those this email reports for the bill, and
 * those read earlier that tied to no payment (`EngineState.reportedFailures`). 03 "Payment attempt": one transfer,
 * which several claims can describe; "Arrival order never decides what happened to the money". Each with whether it
 * reaches a receipt by the correction end (C10d): one of this email when it is in `acted`; one read earlier always, since
 * its own decision is made. An email whose signature failed gives none of its own: BillTap acts on no correction in it,
 * so its receipt is resolved as if it were alone (C10e).
 */
function reportedFailuresOf(cand: Candidate, state: EngineState): { claim: ClaimView; acted: boolean }[] {
  return [
    ...(cand.signatureFailed ? [] : [...cand.claims, ...cand.emailClaims]).map((claim) => ({ claim, acted: cand.acted.has(claim) })),
    ...(state.reportedFailures ?? []).filter((r) => r.billId === cand.view.billId).map((r) => ({ claim: r.claim, acted: true })),
  ].filter(({ claim }) => isCorrection(claim));
}

/**
 * The user's entry as it stands: its amount and date after the user's own correction (an overlay), as the combined
 * view counts it (cycle 9, P2). Every relation test matches against this, never the host's original figures.
 */
export function entryNow(state: EngineState, key: OccurrenceKey, p: HostBill['occurrences'][number]['payments'][number]): { amountCents: number; paidOn: CivilDate } {
  const corrected = correctionFor(cycleFacts(key, state).overlays, p.paymentId);
  return { amountCents: corrected.amountCents ?? p.amountCents, paidOn: corrected.paidOn ?? p.paidOn };
}

/**
 * Whether a payment dated `paid` is still watched at a correction's date (03 "Watch period and corrections"): on or after
 * it, and no later than the correction's end for it on the cycle a payment of that date belongs to (A21, A23; C10d).
 */
function watchedAt(state: EngineState, bill: HostBill, paid: CivilDate, correction: ClaimView, later: boolean): boolean {
  const key = assignReceipt(state, bill, paid)?.occurrence ?? homeCycle(state, bill, paid) ?? undefined;
  return paid <= correction.effectiveDate && correction.effectiveDate <= correctionEndFor(correction, later)(state, bill, key, paid);
}

/** When a user's entry failed (a failed overlay, or its linked or paired email payment ended): the date, else null. */
export function entryEnded(facts: ReturnType<typeof cycleFacts>, paymentId: PaymentId): CivilDate | undefined | null {
  const overlay = overlayFor(facts.overlays, paymentId);
  if (overlay?.status === 'failed') return overlay.failedOn;
  const pair = facts.emailPayments.find((e) => e.linkedTo === paymentId && e.status !== 'accepted');
  return pair === undefined ? null : pair.endedOn ?? undefined;
}

type EntryOn = { readonly occurrence: OccurrenceKey; readonly paymentId: PaymentId; readonly ended: CivilDate | null | undefined };

/**
 * The user's entries whose payment an email named before by this claim's number or schedule ID (A32): the claim is about
 * that entry, before any test by amount or date. One that still stands goes before one that ended, as for an email payment.
 */
function namedEntries(cand: Candidate, claim: ClaimView, state: EngineState): EntryOn[] {
  const named = new Set(state.overlays.filter((o) =>
    (claim.confirmationNumber !== undefined && o.confirmationNumber === claim.confirmationNumber) ||
    (claim.scheduleId !== undefined && o.scheduleId === claim.scheduleId)).map((o) => o.paymentId));
  if (named.size === 0) return [];
  const all = occurrencesInOrder(cand.bill).flatMap((o) => entriesInOrder(o).filter((p) => named.has(p.paymentId))
    .map((p) => ({ occurrence: o.key, paymentId: p.paymentId, ended: entryEnded(cycleFacts(o.key, state), p.paymentId) })));
  const standing = all.filter((e) => e.ended === null);
  return standing.length > 0 ? standing : all;
}

/** The email payments that an entry is paired with on its month. */
const pairsOf = (state: EngineState, o: HostBill['occurrences'][number], paymentId: PaymentId): string[] =>
  [...emailHeldByBilltap(o, cycleFacts(o.key, state))].flatMap(([ref, p]) => (p === paymentId ? [ref] : []));

/**
 * Whether a receipt or a notice bears another number than the user's entry goes by, that of the email payment it is paired
 * with among them: then it is about another payment (03; A32, A41).
 */
function otherNumber(state: EngineState, bill: HostBill, o: HostBill['occurrences'][number], number: string | undefined, paymentId: PaymentId): boolean {
  if (number === undefined) return false;
  const paired = pairsOf(state, o, paymentId).flatMap((ref) => state.attempts.find((a) => a.id === ref)?.confirmationNumber ?? []);
  return numbersConflict([...entryNumbers(state, bill.billId, paymentId), ...paired], number);
}

/**
 * The user's mark that may be one transfer with a scheduled or assumed payment (A33): a standing entry of its month and
 * amount, dated in its span, that no other payment holds, that is not recorded as another one and that goes by no other
 * `number`, where a receipt gives the payment one. The nearest to its day.
 */
export function markOf(state: EngineState, bill: HostBill, a: PaymentAttempt, number = a.confirmationNumber): PaymentId | undefined {
  const counted = state.allocations.find((x) => x.attemptId === a.id && allocationState(x) === 'live');
  const o = bill.occurrences.find((x) => x.key === counted?.occurrence);
  if (o === undefined || (a.source !== 'scheduled' && a.source !== 'assumed')) return undefined;
  const facts = cycleFacts(o.key, state), { from, through } = autopaySpan(a.effectiveDate, a.firstNoticeAt ?? a.noticeSentAt);
  const held = new Set([...emailHeldByBilltap(o, facts)].flatMap(([ref, p]) => (ref === a.id ? [] : [p])));
  const other = new Set((facts.manualPayments ?? []).flatMap((m) => (m.notLinkableTo.includes(a.id) ? [m.paymentId] : [])));
  const away = (p: { paidOn: CivilDate }): number => Math.abs(dayNumber(p.paidOn) - dayNumber(a.effectiveDate));
  return liveEntries(state, o).map((p) => ({ paymentId: p.paymentId, ...entryNow(state, o.key, p) }))
    .filter((p) => p.amountCents === a.amountCents && p.paidOn >= from && p.paidOn <= through && !held.has(p.paymentId) && !other.has(p.paymentId) &&
      !otherNumber(state, bill, o, number, p.paymentId))
    .sort((x, y) => away(x) - away(y))[0]?.paymentId;
}

/**
 * 03 "How emails relate": a receipt counted on a cycle that already holds an accepted payment it does not attach to by
 * the same-payment test goes to Ask: the user's entry (`user_payment_differs`) or an accepted email payment
 * (`other_accepted`). One test for every receipt counted on a cycle, a new one, one that places a payment and one
 * that confirms a scheduled or assumed payment, so no path counts a receipt beside a payment it was never compared
 * with (A16, A26 (2); cycle 14, A28). `except` is the payment the receipt confirms, never held against it.
 */
function heldPayment(
  state: EngineState, bill: HostBill, o: HostBill['occurrences'][number], claim: ClaimView, amount: number | undefined, except?: string,
): { relation: ReceivedRelation; paymentId?: PaymentId; attemptIds?: string[] } | null {
  // An entry the receipt attaches to (the same amount within 5 days of the entry as the user corrected it) is that
  // payment, not another one (03: "attaches to that payment as evidence instead of creating a second one").
  const fits = (p: HostBill['occurrences'][number]['payments'][number]): boolean => {
    const now = entryNow(state, o.key, p);
    return amount !== undefined && now.amountCents === amount && Math.abs(dayNumber(now.paidOn) - dayNumber(claim.effectiveDate)) <= 5;
  };
  const entries = liveEntries(state, o);
  const entry = entries.find((p) => !fits(p));
  if (entry !== undefined) return { relation: 'user_payment_differs', paymentId: entry.paymentId };
  // One that only the number tells apart is asked about as an email payment is: the same payment, or a second one (A41)?
  const numbered = entries.find((p) => otherNumber(state, bill, o, claim.confirmationNumber, p.paymentId));
  if (numbered !== undefined) return { relation: 'other_accepted', paymentId: numbered.paymentId, attemptIds: pairsOf(state, o, numbered.paymentId).filter((ref) => ref !== except) };
  const accepted = cycleFacts(o.key, state).emailPayments.filter((e) => e.status === 'accepted' && e.ref !== except);
  return accepted.length > 0 ? { relation: 'other_accepted', attemptIds: accepted.map((e) => e.ref) } : null;
}

/**
 * The engine state without one payment's allocations: the cycle as it stands apart from the payment confirmed, and from the
 * user's mark of it, which is that payment and no other one (A33).
 */
export function withoutPayment(state: EngineState, attemptId: string, number?: string): EngineState {
  const a = state.attempts.find((x) => x.id === attemptId), bill = state.host.find((b) => b.billId === a?.billId);
  const mark = a === undefined || bill === undefined ? undefined : markOf(state, bill, a, number ?? a.confirmationNumber);
  return {
    ...state, allocations: state.allocations.filter((x) => x.attemptId !== attemptId),
    ...(mark === undefined || a === undefined ? {} : {
      overlays: [...state.overlays, { id: `apart:${mark}`, billId: a.billId, paymentId: mark, evidenceIds: [], status: 'failed' as const, decisionId: null }],
    }),
  };
}

/**
 * A receipt that confirms a scheduled or assumed payment gets a new receipt's checks on the cycle it is counted on
 * (03 "How emails relate"; the Auto row's open cycle; A26 (2), A28): that cycle, apart from the payment confirmed, not
 * open, or holding another payment the receipt does not attach to, asks.
 */
function confirmChecks(
  state: EngineState, bill: HostBill, o: HostBill['occurrences'][number] | undefined, claim: ClaimView, amount: number | undefined, a: PaymentAttempt,
): { relation: ReceivedRelation; paymentId?: PaymentId; attemptIds?: string[] } | null {
  if (o === undefined) return null;
  const apart = withoutPayment(state, a.id, claim.confirmationNumber);
  const held = heldPayment(apart, bill, o, claim, amount, a.id);
  if (held !== null) return { ...held, attemptIds: [a.id, ...(held.attemptIds ?? [])] };
  return isOpen(apart, o) ? null : { relation: 'other_accepted', attemptIds: [a.id] };
}

function billAttempts(state: EngineState, billId: BillId): PaymentAttempt[] {
  return state.attempts.filter((a) => a.billId === billId)
    .sort((a, b) => cmp(a.effectiveDate, b.effectiveDate) || cmp(a.id, b.id));
}

function resolveReceived(cand: Candidate, claim: ClaimView, state: EngineState, calendar: BankingCalendar): CandidateResolution | null {
  // Only a paid amount can tie a receipt to a known payment (03 Auto row: "never an amount due or a balance").
  const amount = amountOf(claim, ['paid'])?.amountCents;
  const attempts = billAttempts(state, cand.view.billId);
  const at = (a: PaymentAttempt, relation: ReceivedRelation): CandidateResolution | null => {
    // A scheduled payment counted on no cycle (every allocation reversed: a notice moved it where several cycles could
    // own it) is placed by its receipt as a new payment would be (03 "Check windows and cycle assignment"; A25): one
    // open cycle, or ask, with the same checks a new receipt gets (cycle 12). A suspended allocation is placed by the
    // DD-09 picker, never by a receipt. Every allocation's state is `reversed` (one rule for allocation state, cycle 18).
    if (relation === 'confirms_scheduled' && state.allocations.every((x) => x.attemptId !== a.id || allocationState(x) === 'reversed')) {
      const placed = assignReceipt(state, cand.bill, claim.effectiveDate);
      if (placed === null) return null;
      const base = { cand, occurrence: placed.occurrence, relation, attemptIds: [a.id], places: true };
      if (placed.cycles !== undefined) return { ...base, owner: ownerOf(cand, placed.occurrence, false), early: false, cycles: placed.cycles };
      const host = cand.bill.occurrences.find((o) => o.key === placed.occurrence);
      // A cycle not open, or one already holding a payment, asks (03 "How emails relate"; the Auto row's open cycle).
      const asks = confirmChecks(state, cand.bill, host, claim, amount, a);
      if (asks !== null) return { ...base, owner: ownerOf(cand, placed.occurrence, false), early: false, ...asks, attemptIds: asks.attemptIds ?? [a.id] };
      return { ...base, owner: placed.early ? ownerOf(cand, placed.occurrence, true) : existing(a), early: placed.early };
    }
    const occ = occurrenceOfAttempt(state, a.id) ?? homeCycle(state, cand.bill, claim.effectiveDate);
    if (occ === null || occ === undefined) return null;
    // Confirming a scheduled payment whose cycle's window has not opened is an early payment (03: an early payment
    // never reaches Auto; A18).
    const hostOcc = cand.bill.occurrences.find((o) => o.key === occ);
    const early = relation === 'confirms_scheduled' && hostOcc !== undefined && windowOpens(state, cand.bill, hostOcc) > claim.effectiveDate;
    // Confirming it gets a new receipt's checks wherever the payment is counted (A28; the places branch above).
    const asks = relation === 'confirms_scheduled' && !early ? confirmChecks(state, cand.bill, hostOcc, claim, amount, a) : null;
    if (asks !== null) return { cand, owner: ownerOf(cand, occ, false), occurrence: occ, early, ...asks, attemptIds: asks.attemptIds ?? [a.id] };
    const owner = early ? ownerOf(cand, occ, true) : existing(a);
    return { cand, owner, occurrence: occ, early, relation, attemptIds: [a.id] };
  };
  const failedRelation = (dates: readonly (CivilDate | undefined)[]): ReceivedRelation =>
    dates.every((date) => date !== undefined && claim.effectiveDate <= date) ? 'failed_on_or_before' : 'failed_after';
  const ended = (a: PaymentAttempt): boolean => a.lifecycle === 'failed' || a.lifecycle === 'cancelled';
  const live = (a: PaymentAttempt): boolean => a.lifecycle === 'accepted' || a.lifecycle === 'scheduled';
  const knownRelation = (a: PaymentAttempt): ReceivedRelation =>
    a.lifecycle === 'scheduled' || a.source === 'assumed' ? 'confirms_scheduled' : 'same_payment';
  // Group membership (including dates of keyless payments) is decided before finding a cycle.
  // The fallback is available to each member in effective-date/id order, as on the single-payment path.
  const group = (members: readonly PaymentAttempt[], relation: ReceivedRelation): CandidateResolution | null => {
    const home = homeCycle(state, cand.bill, claim.effectiveDate);
    for (const a of members) {
      const occurrence = occurrenceOfAttempt(state, a.id) ?? home;
      if (occurrence !== null) {
        const owner = members.length === 1 && ended(a) ? existing(a) : ownerOf(cand, occurrence, false);
        return { cand, owner, occurrence, early: false, relation, attemptIds: members.map((m) => m.id) };
      }
    }
    return null;
  };

  // A reported failure contributes its date but never an invented payment identity. The number
  // route is independent of amount and watches; two numbered claims cannot use the amount route.
  // The failure's word alone ties the receipt, whatever the receipt's own standing: a plain question would let a tap
  // record a payment already returned (C10d). The rules keep it, or ask saying so when its signature failed (C10e).
  const reported = reportedFailuresOf(cand, state).filter(({ claim: f, acted }) =>
    (claim.confirmationNumber !== undefined && f.confirmationNumber === claim.confirmationNumber) ||
    (amount !== undefined && claimAmount(f, cand.bill)?.amountCents === amount &&
      !(claim.confirmationNumber !== undefined && f.confirmationNumber !== undefined) &&
      (watchedAt(state, cand.bill, claim.effectiveDate, f, acted) ||
        (claim.effectiveDate > f.effectiveDate && claim.effectiveDate <= addDays(f.effectiveDate, 5)))));
  /** The user's entries of the receipt's amount within five days of it, each with the day it failed (`entryEnded`). */
  const entriesThatFit = (): EntryOn[] =>
    occurrencesInOrder(cand.bill).flatMap((o) => {
      const facts = cycleFacts(o.key, state);
      return entriesInOrder(o).flatMap((p) => {
        const now = entryNow(state, o.key, p);
        if (now.amountCents !== amount || Math.abs(dayNumber(now.paidOn) - dayNumber(claim.effectiveDate)) > 5 || otherNumber(state, cand.bill, o, claim.confirmationNumber, p.paymentId)) return [];
        return [{ occurrence: o.key, paymentId: p.paymentId, ended: entryEnded(facts, p.paymentId) }];
      });
    });

  // A known number takes precedence over every amount tie and over reported failures.
  if (claim.confirmationNumber !== undefined) {
    const numbered = attempts.filter((a) => a.confirmationNumber === claim.confirmationNumber);
    const standing = numbered.filter(live);
    if (standing.length === 1 && standing[0] !== undefined) {
      const a = standing[0];
      return at(a, amount === a.amountCents ? knownRelation(a) : 'other_accepted');
    }
    if (standing.length > 1) return group(standing, 'other_accepted');
    if (numbered.length > 0) {
      const relation = numbered.some((a) => a.lifecycle === 'withdrawn') ? 'other_accepted' : failedRelation(numbered.map((a) => a.endedOn));
      return group(numbered, relation);
    }
  }
  const named = namedEntries(cand, claim, state), known = named[0];
  if (known !== undefined) {
    const entry = cand.bill.occurrences.flatMap((o) => o.payments).find((p) => p.paymentId === known.paymentId);
    const same = entry !== undefined && entryNow(state, known.occurrence, entry).amountCents === amount;
    const relation = named.length > 1 ? 'other_accepted' : known.ended !== null ? failedRelation([known.ended]) : same ? 'user_payment_same' : 'other_accepted';
    return {
      cand, owner: ownerOf(cand, known.occurrence, false), occurrence: known.occurrence, early: false, relation, attemptIds: [],
      ...(named.length > 1 ? { paymentIds: named.map((e) => e.paymentId).sort() } : { paymentId: known.paymentId }),
    };
  }
  // Preserve the distinct live/scheduled same-payment and withdrawn/ended five-day tests.
  const near = (a: PaymentAttempt): boolean => amount !== undefined && amount === a.amountCents && !conflictingNumber(claim, a) &&
    Math.abs(dayNumber(a.effectiveDate) - dayNumber(claim.effectiveDate)) <= 5;
  const failed = attempts.filter((a) => ended(a) && near(a));
  // A number that only a reported failure carries says which payment the receipt is about, whatever fits by amount (C13).
  const namesFailure = claim.confirmationNumber !== undefined && reported.some((f) => f.claim.confirmationNumber === claim.confirmationNumber);
  if (amount !== undefined && !namesFailure) {
    const tied = attempts.filter((a) => live(a) ? samePaymentAsAttempt(claim, amount, a, calendar) : a.lifecycle === 'withdrawn' && near(a));
    const first = tied[0];
    if (first !== undefined) {
      if (tied.length === 1 && live(first)) {
        const relation = knownRelation(first);
        if (relation === 'confirms_scheduled') {
          // The receipt may be a failed payment's instead: a scheduled one counts only once a receipt confirms it, so BillTap
          // asks, whatever the receipt's date (C13; 03 "Possible match").
          const entries = entriesThatFit().filter((e) => e.ended !== null).map((e) => e.paymentId);
          if (failed.length > 0 || reported.length > 0 || entries.length > 0) {
            const both = group([first, ...failed], 'failed_after');
            return both === null || entries.length === 0 ? both : { ...both, paymentIds: [...new Set(entries)].sort() };
          }
        }
        const later = relation === 'same_payment' ? otherCycle(state, cand.bill, claim.effectiveDate, occurrenceOfAttempt(state, first.id), true) : null;
        if (later !== null) return { cand, owner: ownerOf(cand, later, false), occurrence: later, early: false, relation: 'other_accepted', attemptIds: [first.id] };
        return at(first, relation);
      }
      // Only withdrawn fits: the ended amount matches join them, in the original group order.
      const members = !tied.some(live) && failed.length > 0 ? attempts.filter((a) => near(a) && (ended(a) || a.lifecycle === 'withdrawn')) : tied;
      return group(members, 'other_accepted');
    }
  }
  if (failed.length > 0 || reported.length > 0) {
    const relation = failedRelation([...failed.map((a) => a.endedOn), ...reported.map((f) => f.claim.effectiveDate)]);
    if (failed.length > 0) return group(failed, relation);
    const occurrence = assignReceipt(state, cand.bill, claim.effectiveDate)?.occurrence ?? homeCycle(state, cand.bill, claim.effectiveDate);
    return occurrence === null ? null : { cand, owner: ownerOf(cand, occurrence, false), occurrence, early: false, relation, attemptIds: [] };
  }
  // 4. The user's own entries. A receipt of equal amount within 5 days of an entry is about it on whatever cycle,
  // confirmed already or not (03 "How emails relate"; SEQ-10; cycle 1, P1); an entry that failed (its overlay, or its
  // DD-30 pair) is a failed payment, as step 3 (cycle 1, P2). Any other entry relates only on the cycle whose window
  // holds the receipt's date (A13, Dispute 1). Several entries the receipt ties to this way, standing or ended, are
  // several payments it could belong to: it asks, naming them, as step 2 does for email payments (03 "Possible match":
  // "Ask when it could belong to more than one payment"; cycles 16, 17, A30, A31), so no entry is ever chosen by the
  // order the host lists cycles or payments in.
  if (amount !== undefined) {
    const tied = entriesThatFit();
    const first = tied[0];
    if (tied.length > 1 && first !== undefined) {
      return {
        cand, owner: ownerOf(cand, first.occurrence, false), occurrence: first.occurrence, early: false, relation: 'other_accepted',
        attemptIds: [], paymentIds: [...new Set(tied.map((e) => e.paymentId))].sort(),
      };
    }
    if (first !== undefined) {
      if (first.ended !== null) {
        return {
          cand, owner: ownerOf(cand, first.occurrence, false), occurrence: first.occurrence, early: false,
          relation: failedRelation([first.ended ?? undefined]), attemptIds: [], paymentId: first.paymentId,
        };
      }
      const later = otherCycle(state, cand.bill, claim.effectiveDate, first.occurrence, true);
      if (later !== null) return { cand, owner: ownerOf(cand, later, false), occurrence: later, early: false, relation: 'other_accepted', attemptIds: [], paymentId: first.paymentId };
      return { cand, owner: ownerOf(cand, first.occurrence, false), occurrence: first.occurrence, early: false, relation: 'user_payment_same', attemptIds: [], paymentId: first.paymentId };
    }
  }
  // 5. Not tied to a known payment: assign the receipt to its cycle (A16, re-grounded after code review cycle 2), then
  // ask when that cycle already holds a payment, the user's or email's (03 "How emails relate": a receipt for a cycle
  // that already has an accepted payment always goes to Ask; one that differs from a marked payment goes to Ask).
  const placed = assignReceipt(state, cand.bill, claim.effectiveDate);
  if (placed === null) return null;
  const base: CandidateResolution = {
    cand, owner: ownerOf(cand, placed.occurrence, placed.early), occurrence: placed.occurrence, early: placed.early,
    relation: 'new', attemptIds: [], unrecorded: true,
  };
  // Before it pays another month by itself: is it a payment BillTap already has (A43)?
  const beside = standingNear(state, cand.bill, amount, claim.effectiveDate);
  const other = beside.flatMap((p) => otherCycle(state, cand.bill, claim.effectiveDate, p.occurrence, false) ?? [])[0];
  if (other !== undefined) {
    const entries = [...new Set(beside.flatMap((p) => p.paymentId ?? []))].sort();
    return {
      cand, owner: ownerOf(cand, other, false), occurrence: other, early: false, relation: 'other_accepted', unrecorded: true,
      attemptIds: [...new Set(beside.flatMap((p) => p.attemptId ?? []))].sort(),
      ...(entries.length === 0 ? {} : entries.length === 1 && entries[0] !== undefined ? { paymentId: entries[0] } : { paymentIds: entries }),
    };
  }
  if (placed.cycles !== undefined) return { ...base, cycles: placed.cycles };
  // An early payment asks by its own question, and is never recorded by itself (03; MN-68).
  const marks = placed.early ? [] : marksElsewhere(state, cand.bill, placed.occurrence, amount, claim.effectiveDate, claim.confirmationNumber);
  if (marks.length > 0) {
    return {
      ...base, relation: 'other_accepted',
      ...(marks.length === 1 && marks[0] !== undefined ? { paymentId: marks[0] } : { paymentIds: marks }),
    };
  }
  const host = cand.bill.occurrences.find((o) => o.key === placed.occurrence);
  const held = host === undefined ? null : heldPayment(state, cand.bill, host, claim, amount);
  return held === null ? base : { ...base, ...held, attemptIds: held.attemptIds ?? [] };
}

/**
 * The user's marks on other months that a receipt about to be placed on one may be (A38; 03 "Possible match": "Ask when it
 * could belong to more than one payment"): standing, of its amount, up to ten days before it, that no email has confirmed or
 * pairs with. The biller sends receipts, so a payment the user made would have brought one by then. On an older month only
 * where months are 28 days or longer: on a weekly bill last week's mark is always near.
 */
function marksElsewhere(state: EngineState, bill: HostBill, placed: OccurrenceKey, amount: number | undefined, date: CivilDate, number: string | undefined): PaymentId[] {
  const ordered = occurrencesInOrder(bill), at = ordered.findIndex((o) => o.key === placed);
  const confirmed = new Set(state.overlays.filter((o) => o.status === 'confirmed').map((o) => o.paymentId));
  return ordered.flatMap((o, i) => {
    if (i === at || o.state === 'canceled' || (i < at && bill.recurrence.cycleDays < 28)) return [];
    const paired = new Set(emailHeldByBilltap(o, cycleFacts(o.key, state)).values());
    return liveEntries(state, o).filter((p) => {
      const now = entryNow(state, o.key, p);
      return now.amountCents === amount && now.paidOn <= date && date <= addDays(now.paidOn, 10) && !confirmed.has(p.paymentId) && !paired.has(p.paymentId) &&
        !otherNumber(state, bill, o, number, p.paymentId);
    }).map((p) => p.paymentId);
  }).sort();
}

/**
 * The cycle a receipt not tied to a known payment belongs to (03 "Check windows and cycle assignment"; A16): the
 * oldest open cycle whose window has opened by its date (several such: each could own it); when none has, a paid
 * cycle whose window still holds the date (opened, and not past its D+5 close) is the one it is about (Dispute 1);
 * otherwise the oldest open cycle, as an early payment (MN-68); with no open cycle, the latest cycle whose window
 * opened by its date.
 */
export function assignReceipt(
  state: EngineState, bill: HostBill, date: CivilDate,
): { occurrence: OccurrenceKey; early: boolean; cycles?: OccurrenceKey[] } | null {
  const ordered = occurrencesInOrder(bill);
  const open = ordered.filter((o) => isOpen(state, o));
  const opened = open.filter((o) => windowOpens(state, bill, o) <= date);
  if (opened.length === 1 && opened[0] !== undefined) return { occurrence: opened[0].key, early: false };
  if (opened.length > 1 && opened[0] !== undefined) return { occurrence: opened[0].key, early: false, cycles: opened.map((o) => o.key) };
  const paid = receiptCycle(state, bill, date);
  if (paid !== null) return { occurrence: paid, early: false };
  if (open[0] !== undefined) return { occurrence: open[0].key, early: true };
  const latest = ordered.filter((o) => o.state !== 'canceled' && windowOpens(state, bill, o) <= date).pop();
  return latest === undefined ? null : { occurrence: latest.key, early: false };
}

/**
 * The month that a scheduled payment keeps when the biller changes it (A37): the one it is counted on, while its new day is no
 * later than five days after that month's due date, the one in force. A mark of it may have settled that month already.
 */
function staysOn(state: EngineState, bill: HostBill, changed: PaymentAttempt | undefined, date: CivilDate): { occurrence: OccurrenceKey; early: boolean; cycles?: undefined } | null {
  const on = state.allocations.find((a) => a.attemptId === changed?.id && allocationState(a) === 'live')?.occurrence;
  const o = bill.occurrences.find((x) => x.key === on && x.state !== 'canceled');
  return o === undefined || date > addDays(o.dueDate, 5) ? null : { occurrence: o.key, early: windowOpens(state, bill, o) > date };
}

function resolveScheduled(cand: Candidate, claim: ClaimView, state: EngineState): CandidateResolution | null {
  // A notice about a payment already known is that payment, kept as evidence (A18, re-grounded after code review
  // cycle 4): an attempt it names by schedule ID or confirmation number; a scheduled one of equal amount on the same
  // date; an accepted one of equal amount within 5 days; or the user's own entry of equal amount within 5 days.
  const amount = amountOf(claim, ['scheduled'])?.amountCents;
  const near = (date: CivilDate): boolean => Math.abs(dayNumber(date) - dayNumber(claim.effectiveDate)) <= 5;
  const named = (a: PaymentAttempt): boolean =>
    (claim.scheduleId !== undefined && a.scheduleId === claim.scheduleId) ||
    (claim.confirmationNumber !== undefined && a.confirmationNumber === claim.confirmationNumber);
  // A notice naming a payment already failed or cancelled is that payment: failed and cancelled are final, never
  // restored by a later-read notice (03 "Payment attempt"; "Arrival order never decides"; A21).
  const ended = billAttempts(state, cand.view.billId).find((a) => (a.lifecycle === 'failed' || a.lifecycle === 'cancelled') && named(a));
  const liveNamed = billAttempts(state, cand.view.billId).some((a) => (a.lifecycle === 'scheduled' || a.lifecycle === 'accepted') && named(a));
  if (ended !== undefined && !liveNamed) {
    const occ = occurrenceOfAttempt(state, ended.id);
    if (occ !== undefined) {
      return { cand, owner: existing(ended), occurrence: occ, early: false, scheduledRelation: 'same_payment', attemptIds: [ended.id] };
    }
  }
  const attempts = billAttempts(state, cand.view.billId).filter((a) => a.lifecycle === 'scheduled' || a.lifecycle === 'accepted');
  // A notice naming a scheduled payment with another amount or date changes it (03 "Still current": "changed it"):
  // the old schedule is replaced and the notice decided on its own (cycle 5). Only a usable amount and a scheduled
  // date can state a change; a notice naming the payment without them says nothing new about it (cycle 6, P1).
  // A notice sent before the one the schedule rests on is about that payment as it then stood; it never changes it
  // back (03: each claim keeps when its email was sent; "Arrival order never decides"; A22).
  const states = amount !== undefined && claim.dateMeaning === 'scheduled';
  const older = (a: PaymentAttempt): boolean => cand.sentAt !== undefined && a.noticeSentAt !== undefined && cand.sentAt < a.noticeSentAt;
  const changed = !states ? undefined : attempts.find((a) => a.lifecycle === 'scheduled' && named(a) && !older(a) &&
    (a.amountCents !== amount || a.effectiveDate !== claim.effectiveDate));
  const known = changed !== undefined ? undefined : attempts.find((a) => named(a) ||
    (amount !== undefined && a.amountCents === amount && !conflictingNumber(claim, a) &&
      (a.lifecycle === 'scheduled' ? a.effectiveDate === claim.effectiveDate : near(a.effectiveDate))));
  if (known !== undefined) {
    const occ = occurrenceOfAttempt(state, known.id);
    if (occ !== undefined) {
      return { cand, owner: existing(known), occurrence: occ, early: false, scheduledRelation: 'same_payment', attemptIds: [known.id] };
    }
  }
  if (amount !== undefined && changed === undefined) {
    // So is a mark of the month that the payment is due in, from the day of the notice on (A33).
    const { from } = autopaySpan(claim.effectiveDate, cand.sentAt);
    const marked = (o: HostBill['occurrences'][number], on: CivilDate): boolean =>
      near(on) || (on >= from && on <= claim.effectiveDate && claim.effectiveDate <= addDays(o.dueDate, 5));
    // A mark that a notice named by this ID before stays that payment when the biller moves it within the month (A32, A37).
    const named_ = namedEntries(cand, claim, state).filter((e) => e.ended === null).map((e) => e.paymentId);
    const inOrder = occurrencesInOrder(cand.bill);
    const moved = inOrder.filter((o) => claim.effectiveDate <= addDays(o.dueDate, 5) && o.payments.some((p) => named_.includes(p.paymentId)));
    for (const o of [...moved, ...inOrder]) {
      const entry = entriesInOrder(o).find((p) => {
        const now = entryNow(state, o.key, p);
        return now.amountCents === amount && (moved.includes(o) ? named_.includes(p.paymentId) : marked(o, now.paidOn)) && !otherNumber(state, cand.bill, o, claim.confirmationNumber, p.paymentId);
      });
      if (entry !== undefined) {
        return {
          cand, owner: ownerOf(cand, o.key, false), occurrence: o.key, early: false, scheduledRelation: 'same_payment',
          attemptIds: [], paymentId: entry.paymentId,
        };
      }
    }
  }
  const placed = staysOn(state, cand.bill, changed, claim.effectiveDate) ?? newPaymentCycle(state, cand.bill, claim.effectiveDate);
  if (placed === null) return null;
  const r: CandidateResolution = {
    cand, owner: ownerOf(cand, placed.occurrence, placed.early), occurrence: placed.occurrence, early: placed.early,
    scheduledRelation: 'new', attemptIds: [], ...(changed !== undefined ? { reschedules: changed.id } : {}),
  };
  return placed.cycles !== undefined ? { ...r, cycles: placed.cycles } : r;
}

/**
 * Corrections are matched against every payment known for the bill, in any cycle (03 "Who owns a claim", "A failure
 * tied to a payment"; A21, re-grounded after code review cycle 7): email attempts by confirmation number or schedule ID,
 * whatever the correction's kind; else by amount and date, email attempts and the user's own entries alike (03 "A
 * payment the user marks by hand is an attempt too"), an entry one transfer with an email attempt counting once (as
 * that attempt); then a payment this same email reports, scheduled or received.
 */
function resolveCorrection(cand: Candidate, claim: ClaimView, state: EngineState): CandidateResolution | null {
  let pool = billAttempts(state, cand.view.billId).filter((a) => a.lifecycle !== 'withdrawn');
  if (cand.earlier) {
    pool = pool.filter((a) => a.bindingRevision === cand.revision && claim.effectiveDate <= watchEnds(state, a));
  }
  let linked = pool.filter((a) =>
    (claim.confirmationNumber !== undefined && a.confirmationNumber === claim.confirmationNumber) ||
    (claim.scheduleId !== undefined && a.scheduleId === claim.scheduleId));
  // An identifier naming a live payment and an ended one names the live one (cycle 9, P1).
  const live = linked.filter((a) => a.lifecycle !== 'failed' && a.lifecycle !== 'cancelled');
  if (live.length > 0) linked = live;
  let entries: EntryOn[] = linked.length > 0 || cand.earlier ? [] : namedEntries(cand, claim, state);
  if (linked.length === 0 && entries.length === 0) {
    const amount = claimAmount(claim, cand.bill)?.amountCents;
    const lookback = addDays(claim.effectiveDate, -35);
    // An accepted payment, the email's or the user's, is one the failure follows within that payment's watch period
    // (03 "Watch period and corrections": the watch after a paid mark is when a failure is tied to it; A21). A
    // scheduled one may be cancelled or fail before its date (05 ROLE-09; cycle 5), so within 35 days either side.
    const endpoint = correctionEndFor(claim, !cand.earlier);
    const watched = (mark: CivilDate, key: OccurrenceKey | undefined): boolean =>
      mark <= claim.effectiveDate && claim.effectiveDate <= endpoint(state, cand.bill, key, mark);
    // A payment that has already failed or been cancelled is matched as it was before it ended, so a second notice of
    // one failure reaches it and is kept as evidence (03 "Failed and cancelled are final"; A22): one that had gone out
    // as a payment by its watch period, one that never went out (scheduled) within 35 days either side.
    const wentOut = (a: PaymentAttempt): boolean => a.lifecycle === 'accepted' || ((a.lifecycle === 'failed' || a.lifecycle === 'cancelled') && a.source !== 'scheduled');
    const neverOut = (a: PaymentAttempt): boolean => a.lifecycle === 'scheduled' || ((a.lifecycle === 'failed' || a.lifecycle === 'cancelled') && a.source === 'scheduled');
    // A number that no record carries rules the user's entry out no more than the email payment it is one transfer with: a
    // bounce may bear a reference of its own (A32).
    const marked = new Set(cand.bill.occurrences.flatMap((o) => [...emailHeldByBilltap(o, cycleFacts(o.key, state)).keys()]));
    linked = pool.filter((a) => {
      if (amount === undefined || a.amountCents !== amount || (conflictingNumber(claim, a) && !marked.has(a.id))) return false;
      if (wentOut(a)) return watched(a.effectiveDate, occurrenceOfAttempt(state, a.id));
      // Money that never went out cannot come back: a return ties only to a payment whose date has come (cycle 9, P1).
      const latest = claim.kind === 'returned' ? claim.effectiveDate : addDays(claim.effectiveDate, 35);
      return neverOut(a) && a.effectiveDate >= lookback && a.effectiveDate <= latest;
    });
    // A cancellation is about a payment not yet gone out: one that fits a scheduled payment is that payment (03's
    // Reopen row names "a cancellation of a scheduled or assumed payment"; one of an accepted payment is its failure, E5).
    const scheduledFits = claim.kind === 'cancelled' ? linked.filter((a) => a.lifecycle === 'scheduled') : [];
    if (scheduledFits.length > 0) linked = scheduledFits;
    // The user's own entries: a number that no record carries rules none out, for a bounce may bear one of its own (03 "no
    // conflicting confirmation number"; A22, A32). An earlier sender's claims correct only its own payments.
    if (amount !== undefined && !cand.earlier && scheduledFits.length === 0) {
      // A mark that may be a scheduled payment the claim fits is no second payment it could be about (A33).
      const pairedTo = new Set([
        ...billAttempts(state, cand.view.billId).flatMap((a) => a.linkedPaymentId ?? []),
        ...linked.filter((a) => a.lifecycle === 'scheduled').flatMap((a) => markOf(state, cand.bill, a) ?? []),
      ]);
      for (const o of occurrencesInOrder(cand.bill)) {
        const facts = cycleFacts(o.key, state);
        for (const id of emailHeldByBilltap(o, facts).values()) pairedTo.add(id);
        for (const p of entriesInOrder(o)) {
          const now = entryNow(state, o.key, p);
          if (now.amountCents !== amount || !watched(now.paidOn, o.key) || pairedTo.has(p.paymentId)) continue;
          entries.push({ occurrence: o.key, paymentId: p.paymentId, ended: entryEnded(facts, p.paymentId) });
        }
      }
    }
    // Where one standing payment fits, one that had gone out and ended more than five days before is not what the claim is
    // about (A36). One ended since may be: the claim may be a second notice of that end.
    const standing = (a: PaymentAttempt): boolean => a.lifecycle === 'accepted' || a.lifecycle === 'scheduled';
    if (linked.filter(standing).length + entries.filter((e) => e.ended === null).length === 1) {
      const longAgo = (on: CivilDate | null | undefined): boolean => on !== null && on !== undefined && addDays(on, 5) < claim.effectiveDate;
      linked = linked.filter((a) => standing(a) || neverOut(a) || !longAgo(a.endedOn));
      entries = entries.filter((e) => !longAgo(e.ended));
    }
  }
  if (linked.length + entries.length === 1) {
    const att = linked[0];
    if (att !== undefined) {
      const occ = occurrenceOfAttempt(state, att.id);
      if (occ === undefined) return null;
      return { cand, owner: existing(att), occurrence: occ, early: false, link: 'one', attemptIds: [att.id] };
    }
    const e = entries[0];
    if (e === undefined) return null;
    return { cand, owner: ownerOf(cand, e.occurrence, false), occurrence: e.occurrence, early: false, link: 'one', attemptIds: [], paymentId: e.paymentId };
  }
  if (linked.length + entries.length > 1) {
    const occurrences = [...new Set([...linked.flatMap((a) => occurrenceOfAttempt(state, a.id) ?? []), ...entries.map((e) => e.occurrence)])];
    const first = occurrences[0];
    if (first === undefined) return null;
    return {
      cand, owner: { kind: 'candidates', options: occurrences.map((occurrence) => ({ binding: bindingRef(cand), occurrence })) },
      occurrence: first, early: false, link: 'several', attemptIds: linked.map((a) => a.id),
      ...(entries.length > 0 ? { paymentIds: [...new Set(entries.map((e) => e.paymentId))].sort() } : {}),
    };
  }
  if (cand.earlier) return null;   // an earlier sender only corrects its own payments (03 "An earlier sender")
  // A payment this same email reports, scheduled (cycle 3, P1) or received (A21), is the one it fails or cancels.
  const here = [...cand.claims, ...cand.emailClaims].some((c) =>
    c !== claim && ((c.kind === 'scheduled' && namesScheduled(claim, c, cand.bill)) ||
      (c.kind === 'received' && namesReceived(claim, c, state, cand.bill, cand.acted.has(claim) && cand.acted.has(c)))));
  if (here) {
    const where = newPaymentCycle(state, cand.bill, claim.effectiveDate)?.occurrence ?? homeCycle(state, cand.bill, claim.effectiveDate);
    if (where === null) return null;
    return { cand, owner: ownerOf(cand, where, false), occurrence: where, early: false, link: 'same_email', attemptIds: [] };
  }
  const home = homeCycle(state, cand.bill, claim.effectiveDate);
  if (home === null) return null;
  return { cand, owner: ownerOf(cand, home, false), occurrence: home, early: false, link: 'none', attemptIds: [] };
}

/** A credit relates to an accepted payment still watched, by amount or confirmation number (03 rule 4). */
function resolveCredit(cand: Candidate, claim: ClaimView, state: EngineState): CandidateResolution | null {
  const amount = amountOf(claim, ['credit'])?.amountCents;
  const accepted = billAttempts(state, cand.view.billId).filter((a) => a.lifecycle === 'accepted');
  const numbered = claim.confirmationNumber === undefined ? [] : accepted.filter((a) => a.confirmationNumber === claim.confirmationNumber);
  const members = numbered.length > 0 ? numbered : accepted.filter((a) =>
    amount !== undefined && a.amountCents === amount && a.effectiveDate <= claim.effectiveDate && claim.effectiveDate <= watchEnds(state, a));
  for (const a of members) {
    const occurrence = occurrenceOfAttempt(state, a.id);
    if (occurrence !== undefined) {
      const owner = members.length === 1 ? existing(a) : ownerOf(cand, occurrence, false);
      return { cand, owner, occurrence, early: false, attemptIds: members.map((m) => m.id) };
    }
  }
  // The user's own entry is a payment too (03's records table; cycle 5): a refund of it in its watch asks. Several it
  // could refund are named together, never one chosen by order (03 "Possible match"; A31).
  if (amount !== undefined) {
    const refunded: { occurrence: OccurrenceKey; paymentId: PaymentId }[] = [];
    for (const o of occurrencesInOrder(cand.bill)) {
      // Still in its watch period (03 rule 4), as an email payment's is (A21).
      for (const p of entriesInOrder(o)) {
        const now = entryNow(state, o.key, p);
        if (now.amountCents === amount && now.paidOn <= claim.effectiveDate && claim.effectiveDate <= watchEndsFor(state, cand.bill, o.key, now.paidOn)) {
          refunded.push({ occurrence: o.key, paymentId: p.paymentId });
        }
      }
    }
    const first = refunded[0];
    if (first !== undefined) {
      return {
        cand, owner: ownerOf(cand, first.occurrence, false), occurrence: first.occurrence, early: false, attemptIds: [],
        ...(refunded.length === 1 ? { paymentId: first.paymentId } : { paymentIds: [...new Set(refunded.map((e) => e.paymentId))].sort() }),
      };
    }
  }
  const home = homeCycle(state, cand.bill, claim.effectiveDate);
  if (home === null) return null;
  return { cand, owner: ownerOf(cand, home, false), occurrence: home, early: false, attemptIds: [] };
}
