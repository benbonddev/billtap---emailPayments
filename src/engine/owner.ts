// Who owns a claim (03 "Who owns a claim", "Check windows"; DD-24, DD-47; S3 notes, section 4). Owner
// resolution runs once per event, over every interpretation's candidates, each judged with its own
// reading; discovery order never matters (candidates are sorted before anything reads them).

import { addDays, dayNumber } from '../core/civilDate';
import type { BankingCalendar } from '../core/bankingCalendar';
import type { BillId, CivilDate, OccurrenceKey, PaymentId } from '../core/types';
import type { HostBill } from '../ports/host';
import type { Claim, OwnerResolution, PaymentAttempt } from '../records/records';
import { cycleFacts, overlayFor } from './combine';
import type { ReceivedRelation } from './facts';
import {
  amountOf, anyAmount, billerSuffix, conflictingNumber, isOpen, occurrenceOfAttempt, occurrencesInOrder, ruledOut,
  samePaymentAsAttempt, watchEnds, windowOpens,
} from './relate';
import type { BindingRevisionView, ClaimView, EngineEvent, EngineState } from './types';

export interface Candidate {
  readonly view: BindingRevisionView;
  /** The revision the interpretation names (it may be earlier than the view's, when only the current view is known). */
  readonly revision: number;
  /** The claims other events of the same email give for this candidate's bill (cycle 3, P1). */
  readonly emailClaims: readonly ClaimView[];
  readonly earlier: boolean;
  readonly claims: readonly ClaimView[];
  readonly bill: HostBill;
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
  /** A scheduled payment this notice changes, which it replaces (cycle 5). */
  readonly replaces?: string;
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
}

/** The rank of a claim kind in 03's order (statement, past-due, failed or returned, cancellation, received, scheduled, credit). */
export const KIND_RANK: Readonly<Record<Claim['kind'], number>> = {
  statement: 0, past_due: 1, failed: 2, returned: 2, cancelled: 3, received: 4, scheduled: 5, credit: 6,
};

/** The reading an event with no single owner is decided as: the most cautious first (S3 notes, section 4). */
export const SEVERAL_PRECEDENCE: readonly Claim['kind'][] = [
  'failed', 'returned', 'cancelled', 'past_due', 'received', 'scheduled', 'statement', 'credit',
];

const bound = (v: BindingRevisionView): boolean => v.status === 'active' || v.status === 'broken';

/** The event's bound candidates, sorted by (billId, bindingId, revision), with the suffix rule applied. */
export function candidatesOf(event: EngineEvent, state: EngineState, email: readonly EngineEvent[] = []): { cands: Candidate[]; anyBound: boolean } {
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
      .flatMap((e) => e.interpretations)
      .filter((i) => state.bindings.some((b) => b.bindingId === i.binding.bindingId && b.billId === view.billId))
      .flatMap((i) => i.claims);
    cands.push({ view, revision: interp.binding.revision, earlier, claims: interp.claims, emailClaims, bill });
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
  const owner = resolveEvent(input);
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
  const { cands, anyBound } = candidatesOf(input.event, input.state, input.email ?? []);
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
  return resolveCandidateFor(cand, claim, state, calendar);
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

/** A statement belongs to the first occurrence due on or after its date (03 "Who owns a claim": the period it names). */
function resolveStatement(cand: Candidate, claim: ClaimView, state: EngineState): CandidateResolution | null {
  void state;
  const occ = occurrencesInOrder(cand.bill).find((o) => o.dueDate >= claim.effectiveDate);
  if (occ === undefined) return null;
  return { cand, owner: ownerOf(cand, occ.key, false), occurrence: occ.key, early: false, attemptIds: [] };
}

/** The occurrence immediately before one, in due-date order (C15-4: the past-due claim's cycle). */
export function previousOccurrence(bill: HostBill, key: OccurrenceKey): OccurrenceKey | null {
  const ordered = occurrencesInOrder(bill);
  const i = ordered.findIndex((o) => o.key === key);
  return i > 0 ? ordered[i - 1]?.key ?? null : null;
}

/**
 * The cycle a receipt is about for the user's entries and other accepted payments (S3 notes, section 4, step 4,
 * with A13): the latest occurrence holding a payment, the user's or an accepted email one, whose window opened by its
 * date and has not closed (D+5) by it. A cycle closed without a payment (skipped, settled per statement, nothing due)
 * holds none, so it never takes a receipt this way (cycle 6, P2).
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
  return o.payments.length > 0 || cycleFacts(o.key, state).emailPayments.some((e) => e.status === 'accepted');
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
export function namesScheduled(correction: ClaimView, scheduled: ClaimView): boolean {
  if (correction.scheduleId !== undefined && scheduled.scheduleId !== undefined) return correction.scheduleId === scheduled.scheduleId;
  if (correction.confirmationNumber !== undefined && scheduled.confirmationNumber !== undefined) {
    return correction.confirmationNumber === scheduled.confirmationNumber;
  }
  const a = anyAmount(correction)?.amountCents;
  const b = (amountOf(scheduled, ['scheduled']) ?? anyAmount(scheduled))?.amountCents;
  return a !== undefined && a === b && correction.effectiveDate === scheduled.effectiveDate;
}

/** When a user's entry failed (a failed overlay, or its linked or paired email payment ended): the date, else null. */
function entryEnded(facts: ReturnType<typeof cycleFacts>, paymentId: PaymentId): CivilDate | undefined | null {
  const overlay = overlayFor(facts.overlays, paymentId);
  if (overlay?.status === 'failed') return overlay.failedOn;
  const pair = facts.emailPayments.find((e) => e.linkedTo === paymentId && e.status !== 'accepted');
  return pair === undefined ? null : pair.endedOn ?? undefined;
}

function billAttempts(state: EngineState, billId: BillId): PaymentAttempt[] {
  return state.attempts.filter((a) => a.billId === billId)
    .sort((a, b) => cmp(a.effectiveDate, b.effectiveDate) || cmp(a.id, b.id));
}

function resolveReceived(cand: Candidate, claim: ClaimView, state: EngineState, calendar: BankingCalendar): CandidateResolution | null {
  // Only a paid amount can tie a receipt to a known payment (03 Auto row: "never an amount due or a balance").
  const amount = amountOf(claim, ['paid'])?.amountCents;
  const attempts = billAttempts(state, cand.view.billId).filter((a) => a.lifecycle !== 'withdrawn');
  const at = (a: PaymentAttempt, relation: ReceivedRelation): CandidateResolution | null => {
    const occ = occurrenceOfAttempt(state, a.id) ?? homeCycle(state, cand.bill, claim.effectiveDate);
    if (occ === null || occ === undefined) return null;
    // Confirming a scheduled payment whose cycle's window has not opened is an early payment (03: an early payment
    // never reaches Auto; A18).
    const hostOcc = cand.bill.occurrences.find((o) => o.key === occ);
    const early = relation === 'confirms_scheduled' && hostOcc !== undefined && windowOpens(state, cand.bill, hostOcc) > claim.effectiveDate;
    const owner = early ? ownerOf(cand, occ, true) : existing(a);
    return { cand, owner, occurrence: occ, early, relation, attemptIds: [a.id] };
  };
  const failedRelation = (endedOn: CivilDate | undefined): ReceivedRelation =>
    endedOn !== undefined && claim.effectiveDate <= endedOn ? 'failed_on_or_before' : 'failed_after';
  /** A receipt about a known scheduled or assumed payment confirms it; about an accepted one, it is more evidence. */
  const knownRelation = (a: PaymentAttempt): ReceivedRelation =>
    a.lifecycle === 'scheduled' || a.source === 'assumed' ? 'confirms_scheduled' : 'same_payment';
  // 0. A payment the user undid or removed: a different email about it asks, never records it again (cycle 3, P2).
  const withdrawn = billAttempts(state, cand.view.billId).find((a) => a.lifecycle === 'withdrawn' &&
    ((claim.confirmationNumber !== undefined && a.confirmationNumber === claim.confirmationNumber) ||
      (amount !== undefined && a.amountCents === amount && !conflictingNumber(claim, a) &&
        Math.abs(dayNumber(a.effectiveDate) - dayNumber(claim.effectiveDate)) <= 5)));
  if (withdrawn !== undefined) {
    const occ = occurrenceOfAttempt(state, withdrawn.id) ?? homeCycle(state, cand.bill, claim.effectiveDate);
    if (occ !== null && occ !== undefined) {
      return { cand, owner: ownerOf(cand, occ, false), occurrence: occ, early: false, relation: 'other_accepted', attemptIds: [withdrawn.id] };
    }
  }
  // 1. A confirmation number names a known payment; with another amount it is not the same payment (cycle 1, P1).
  if (claim.confirmationNumber !== undefined) {
    const named = attempts.find((a) => a.confirmationNumber === claim.confirmationNumber);
    if (named !== undefined) {
      if (named.lifecycle === 'failed' || named.lifecycle === 'cancelled') return at(named, failedRelation(named.endedOn));
      return at(named, amount === named.amountCents ? knownRelation(named) : 'other_accepted');
    }
  }
  // 2. The same-payment test against known email payments.
  if (amount !== undefined) {
    const same = attempts.filter((a) =>
      (a.lifecycle === 'accepted' || a.lifecycle === 'scheduled') && samePaymentAsAttempt(claim, amount, a, calendar));
    if (same.length === 1 && same[0] !== undefined) return at(same[0], knownRelation(same[0]));
    if (same.length > 1 && same[0] !== undefined) {
      const r = at(same[0], 'other_accepted');
      return r === null ? null : { ...r, owner: ownerOf(cand, r.occurrence, false), attemptIds: same.map((a) => a.id) };
    }
    // 3. A failed payment the receipt is tied to by amount and date (SEQ-39).
    const failed = attempts.find((a) =>
      (a.lifecycle === 'failed' || a.lifecycle === 'cancelled') && a.amountCents === amount && !conflictingNumber(claim, a) &&
      Math.abs(dayNumber(a.effectiveDate) - dayNumber(claim.effectiveDate)) <= 5);
    if (failed !== undefined) return at(failed, failedRelation(failed.endedOn));
  }
  // 4. The user's own entries. A receipt of equal amount within 5 days of an entry is about it on whatever cycle,
  // confirmed already or not (03 "How emails relate"; SEQ-10; cycle 1, P1); an entry that failed (its overlay, or its
  // DD-30 pair) is a failed payment, as step 3 (cycle 1, P2). Any other entry relates only on the cycle whose window
  // holds the receipt's date (A13, Dispute 1).
  if (amount !== undefined) {
    for (const o of occurrencesInOrder(cand.bill)) {
      const facts = cycleFacts(o.key, state);
      for (const p of o.payments) {
        if (p.amountCents !== amount || Math.abs(dayNumber(p.paidOn) - dayNumber(claim.effectiveDate)) > 5) continue;
        const ended = entryEnded(facts, p.paymentId);
        if (ended !== null) {
          return {
            cand, owner: ownerOf(cand, o.key, false), occurrence: o.key, early: false, relation: failedRelation(ended ?? undefined),
            attemptIds: [], paymentId: p.paymentId,
          };
        }
        return { cand, owner: ownerOf(cand, o.key, false), occurrence: o.key, early: false, relation: 'user_payment_same', attemptIds: [], paymentId: p.paymentId };
      }
    }
  }
  // 5. Not tied to a known payment: assign the receipt to its cycle (A16, re-grounded after code review cycle 2), then
  // ask when that cycle already holds a payment, the user's or email's (03 "How emails relate": a receipt for a cycle
  // that already has an accepted payment always goes to Ask; one that differs from a marked payment goes to Ask).
  const placed = assignReceipt(state, cand.bill, claim.effectiveDate);
  if (placed === null) return null;
  const base: CandidateResolution = {
    cand, owner: ownerOf(cand, placed.occurrence, placed.early), occurrence: placed.occurrence, early: placed.early,
    relation: 'new', attemptIds: [],
  };
  if (placed.cycles !== undefined) return { ...base, cycles: placed.cycles };
  const entry = cand.bill.occurrences.find((o) => o.key === placed.occurrence)?.payments[0];
  if (entry !== undefined) return { ...base, relation: 'user_payment_differs', paymentId: entry.paymentId };
  const accepted = cycleFacts(placed.occurrence, state).emailPayments.filter((e) => e.status === 'accepted');
  if (accepted.length > 0) return { ...base, relation: 'other_accepted', attemptIds: accepted.map((e) => e.ref) };
  return base;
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

function resolveScheduled(cand: Candidate, claim: ClaimView, state: EngineState): CandidateResolution | null {
  // A notice about a payment already known is that payment, kept as evidence (A18, re-grounded after code review
  // cycle 4): an attempt it names by schedule ID or confirmation number; a scheduled one of equal amount on the same
  // date; an accepted one of equal amount within 5 days; or the user's own entry of equal amount within 5 days.
  const amount = (amountOf(claim, ['scheduled']) ?? anyAmount(claim))?.amountCents;
  const near = (date: CivilDate): boolean => Math.abs(dayNumber(date) - dayNumber(claim.effectiveDate)) <= 5;
  const named = (a: PaymentAttempt): boolean =>
    (claim.scheduleId !== undefined && a.scheduleId === claim.scheduleId) ||
    (claim.confirmationNumber !== undefined && a.confirmationNumber === claim.confirmationNumber);
  const attempts = billAttempts(state, cand.view.billId).filter((a) => a.lifecycle === 'scheduled' || a.lifecycle === 'accepted');
  // A notice naming a scheduled payment with another amount or date changes it (03 "Still current": "changed it"):
  // the old schedule is replaced and the notice decided on its own (cycle 5). Only a usable amount and a scheduled
  // date can state a change; a notice naming the payment without them says nothing new about it (cycle 6, P1).
  const states = amount !== undefined && claim.dateMeaning === 'scheduled';
  const changed = !states ? undefined : attempts.find((a) => a.lifecycle === 'scheduled' && named(a) &&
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
    for (const o of occurrencesInOrder(cand.bill)) {
      const entry = o.payments.find((p) => p.amountCents === amount && near(p.paidOn));
      if (entry !== undefined) {
        return {
          cand, owner: ownerOf(cand, o.key, false), occurrence: o.key, early: false, scheduledRelation: 'same_payment',
          attemptIds: [], paymentId: entry.paymentId,
        };
      }
    }
  }
  const placed = newPaymentCycle(state, cand.bill, claim.effectiveDate);
  if (placed === null) return null;
  const r: CandidateResolution = {
    cand, owner: ownerOf(cand, placed.occurrence, placed.early), occurrence: placed.occurrence, early: placed.early,
    scheduledRelation: 'new', attemptIds: [], ...(changed !== undefined ? { replaces: changed.id } : {}),
  };
  return placed.cycles !== undefined ? { ...r, cycles: placed.cycles } : r;
}

/** Corrections are matched against payments, in any cycle (03 "Who owns a claim"; S3 notes, "Corrections"). */
function resolveCorrection(cand: Candidate, claim: ClaimView, state: EngineState): CandidateResolution | null {
  let pool = billAttempts(state, cand.view.billId).filter((a) => a.lifecycle !== 'withdrawn');
  if (cand.earlier) {
    pool = pool.filter((a) => a.bindingRevision === cand.revision && claim.effectiveDate <= watchEnds(state, a));
  }
  let linked = pool.filter((a) =>
    (claim.confirmationNumber !== undefined && a.confirmationNumber === claim.confirmationNumber) ||
    (claim.kind === 'cancelled' && claim.scheduleId !== undefined && a.scheduleId === claim.scheduleId));
  if (linked.length === 0) {
    const amount = anyAmount(claim)?.amountCents;
    linked = pool.filter((a) => {
      if (amount === undefined || a.amountCents !== amount || conflictingNumber(claim, a)) return false;
      // An accepted payment took effect on or before its failure; a scheduled one may be cancelled or fail before
      // its date (05 ROLE-09; cycle 5), so within 35 days either side.
      if (a.lifecycle === 'accepted') return a.effectiveDate <= claim.effectiveDate && a.effectiveDate >= addDays(claim.effectiveDate, -35);
      return a.lifecycle === 'scheduled' && a.effectiveDate >= addDays(claim.effectiveDate, -35) && a.effectiveDate <= addDays(claim.effectiveDate, 35);
    });
  }
  if (linked.length === 1 && linked[0] !== undefined) {
    const occ = occurrenceOfAttempt(state, linked[0].id);
    if (occ === undefined) return null;
    return { cand, owner: existing(linked[0]), occurrence: occ, early: false, link: 'one', attemptIds: [linked[0].id] };
  }
  if (linked.length > 1) {
    const occurrences = [...new Set(linked.flatMap((a) => occurrenceOfAttempt(state, a.id) ?? []))];
    const first = occurrences[0];
    if (first === undefined) return null;
    return {
      cand, owner: { kind: 'candidates', options: occurrences.map((occurrence) => ({ binding: bindingRef(cand), occurrence })) },
      occurrence: first, early: false, link: 'several', attemptIds: linked.map((a) => a.id),
    };
  }
  if (cand.earlier) return null;   // an earlier sender only corrects its own payments (03 "An earlier sender")
  // A payment this same email schedules (in another event, or this one) is the one it fails or cancels (cycle 3, P1).
  const scheduledHere = [...cand.claims, ...cand.emailClaims].some((c) => c.kind === 'scheduled' && namesScheduled(claim, c));
  if (scheduledHere) {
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
  const amount = (amountOf(claim, ['credit']) ?? anyAmount(claim))?.amountCents;
  const match = billAttempts(state, cand.view.billId).find((a) =>
    a.lifecycle === 'accepted' &&
    ((claim.confirmationNumber !== undefined && a.confirmationNumber === claim.confirmationNumber) ||
      (amount !== undefined && a.amountCents === amount && a.effectiveDate <= claim.effectiveDate &&
        claim.effectiveDate <= watchEnds(state, a))));
  if (match !== undefined) {
    const occ = occurrenceOfAttempt(state, match.id);
    if (occ !== undefined) return { cand, owner: existing(match), occurrence: occ, early: false, attemptIds: [match.id] };
  }
  // The user's own entry is a payment too (03's records table; cycle 5): a refund of it in its watch asks.
  if (amount !== undefined) {
    for (const o of occurrencesInOrder(cand.bill)) {
      const entry = o.payments.find((p) => p.amountCents === amount && p.paidOn <= claim.effectiveDate &&
        claim.effectiveDate <= addDays(p.paidOn, 35));
      if (entry !== undefined) {
        return { cand, owner: ownerOf(cand, o.key, false), occurrence: o.key, early: false, attemptIds: [], paymentId: entry.paymentId };
      }
    }
  }
  const home = homeCycle(state, cand.bill, claim.effectiveDate);
  if (home === null) return null;
  return { cand, owner: ownerOf(cand, home, false), occurrence: home, early: false, attemptIds: [] };
}
