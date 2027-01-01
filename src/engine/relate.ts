// Signer acceptance, the suffix rule, windows, watch periods, the same-payment tests and matching
// (03 "How emails relate", "Who owns a claim", "Check windows", "Watch period", "Matching rules";
// S3 notes, section 4). Pure date and amount comparisons only.

import { addDays, dayNumber } from '../core/civilDate';
import type { BankingCalendar } from '../core/bankingCalendar';
import type { Cents, CivilDate, OccurrenceKey } from '../core/types';
import type { HostBill, HostOccurrence } from '../ports/host';
import type { Claim, CycleState, PaymentAttempt, Verdict } from '../records/records';
import { lastHeldAllocation } from './allocation';
import { billerDue, combinedOf, findOccurrence, withinDays } from './combine';
import type { ReceivedMatch } from './facts';
import type { BindingRevisionView, ClaimView, EngineState } from './types';

/** 06, 03 "The final owner's rules": a verified signer the binding revision accepts. */
export function acceptSigner(verdict: Verdict, binding: Pick<BindingRevisionView, 'signingDomains'>): boolean {
  if (verdict.class !== 'verified') return false;
  const accepted = new Set(binding.signingDomains.map((d) => d.toLowerCase()));
  return verdict.verifiedSigners.some((s) => accepted.has(s.domain.toLowerCase()));
}

/** The signer domain the revision accepts, for the decision record. */
export function acceptedSignerOf(verdict: Verdict, binding: Pick<BindingRevisionView, 'signingDomains'>): string | undefined {
  if (verdict.class !== 'verified') return undefined;
  const accepted = new Set(binding.signingDomains.map((d) => d.toLowerCase()));
  return verdict.verifiedSigners.find((s) => accepted.has(s.domain.toLowerCase()))?.domain;
}

/** 02: "failed" for a duplicated header (FEAT-002's verifier writes the reason code). */
export function isDuplicatedHeader(verdict: Verdict): boolean {
  return verdict.class === 'failed' && verdict.reasonCodes.includes('duplicated_header');
}

/**
 * 03 "Only a biller account rules out": the one biller-account suffix the claims name, or null when
 * they name none or several that differ.
 */
export function billerSuffix(claims: readonly ClaimView[]): string | null {
  const values = new Set<string>();
  for (const c of claims) for (const id of c.identifiers) if (id.meaning === 'biller_account') values.add(id.value.trim());
  return values.size === 1 ? [...values][0] ?? null : null;
}

export function ruledOut(binding: Pick<BindingRevisionView, 'accountSuffix'>, suffix: string | null): boolean {
  return suffix !== null && binding.accountSuffix !== undefined && binding.accountSuffix.trim() !== suffix;
}

/** A bill's occurrences in the order of the biller's due dates (A34), then of their keys, so the order never depends on the read. */
export function occurrencesInOrder(bill: HostBill): HostOccurrence[] {
  return bill.occurrences.slice().sort((a, b) =>
    billerDue(a) < billerDue(b) ? -1 : billerDue(a) > billerDue(b) ? 1 : a.key < b.key ? -1 : a.key > b.key ? 1 : 0);
}

/**
 * A cycle's entries (the user's own payments) in one stable order, by date paid then ID, so the order the host lists
 * them in never decides which payment a claim is about (principle 3; cycle 17, A31).
 */
export function entriesInOrder(o: HostOccurrence): HostOccurrence['payments'][number][] {
  return o.payments.slice().sort((a, b) =>
    a.paidOn < b.paidOn ? -1 : a.paidOn > b.paidOn ? 1 : a.paymentId < b.paymentId ? -1 : a.paymentId > b.paymentId ? 1 : 0);
}

export function cycleOf(state: EngineState, key: OccurrenceKey): CycleState | undefined {
  return state.cycles.find((c) => c.occurrence === key);
}

/** By the date in force: the check window and the watch follow the user's deferral (A34), as the reminders do. */
function provisionalOpening(bill: HostBill, dueDate: CivilDate): CivilDate {
  const lead = bill.recurrence.frequency === 'monthly' ? 21 : Math.round(0.7 * bill.recurrence.cycleDays);
  return addDays(dueDate, -lead);
}

/** Open: not closed and not settled in the combined view, and not cancelled in BillTap. */
export function isOpen(state: EngineState, occurrence: HostOccurrence): boolean {
  if (occurrence.state === 'canceled') return false;
  const combined = combinedOf(occurrence.key, state);
  return combined !== undefined && !combined.settled;
}

/** 03 "Check windows": the date a cycle's window opens. */
export function windowOpens(state: EngineState, bill: HostBill, occurrence: HostOccurrence): CivilDate {
  const statementDate = cycleOf(state, occurrence.key)?.statementDate;
  if (statementDate !== undefined) return statementDate;
  let opens = provisionalOpening(bill, occurrence.dueDate);
  const ordered = occurrencesInOrder(bill);
  const i = ordered.findIndex((o) => o.key === occurrence.key);
  const previous = i > 0 ? ordered[i - 1] : undefined;
  if (previous !== undefined) {
    const combined = combinedOf(previous.key, state);
    if (combined !== undefined && combined.settled && combined.countedPayments.length > 0) {
      const mark = combined.countedPayments.reduce((m, p) => (p.paidOn > m ? p.paidOn : m), combined.countedPayments[0]?.paidOn ?? '');
      const dayAfter = addDays(mark, 1);
      if (dayAfter > opens) opens = dayAfter;
    }
  }
  return opens;
}

export { allocationState, lastHeldAllocation } from './allocation';

/**
 * The occurrence an attempt is allocated to: that of the allocation that last held it (NOTES A29 (3), A30 (3); one
 * rule with the combined view's rows, code review cycle 18, F6), never the supplied order's last element.
 */
export function occurrenceOfAttempt(state: EngineState, attemptId: string): OccurrenceKey | undefined {
  return lastHeldAllocation(state, attemptId)?.occurrence;
}

/** 03 "Watch period": until the later of the next window opening and 14 days after the mark, never past 35 days. */
export function watchEnds(state: EngineState, attempt: PaymentAttempt): CivilDate {
  return watchEndsFor(state, state.host.find((b) => b.billId === attempt.billId), occurrenceOfAttempt(state, attempt.id), attempt.effectiveDate);
}

/** The watch period's end for a paid mark on a cycle, whoever made it (an email payment or the user's entry; A21). */
export function watchEndsFor(state: EngineState, bill: HostBill | undefined, key: OccurrenceKey | undefined, mark: CivilDate): CivilDate {
  const next = nextWatchOccurrence(bill, key);
  if (next === undefined || bill === undefined) return addDays(mark, 35);
  return boundedWatchEnd(mark, windowOpens(state, bill, next));
}

function nextWatchOccurrence(bill: HostBill | undefined, key: OccurrenceKey | undefined): HostOccurrence | undefined {
  if (bill === undefined || key === undefined) return undefined;
  const ordered = occurrencesInOrder(bill);
  const index = ordered.findIndex((o) => o.key === key);
  return index < 0 ? undefined : ordered[index + 1];
}

function boundedWatchEnd(mark: CivilDate, opens: CivilDate): CivilDate {
  const floor = addDays(mark, 14), cap = addDays(mark, 35);
  const later = opens > floor ? opens : floor;
  return later < cap ? later : cap;
}

/** The later end a correction can use: the ordinary one, or the one the next cycle's provisional opening gives. A
 * statement can move the ordinary opening; it never shortens this range. The provisional opening reads no payment, so
 * where the next cycle has a statement date no other payment moves this end (DD-26: a correction is decided once; C10a).
 * Without that date this is the ordinary end, which a payment that settles the cycle still moves (`windowOpens`; X42). */
export function correctionWatchEnd(state: EngineState, bill: HostBill | undefined, key: OccurrenceKey | undefined, mark: CivilDate): CivilDate {
  const next = nextWatchOccurrence(bill, key);
  if (bill === undefined || key === undefined || next === undefined) return addDays(mark, 35);
  const ordinary = boundedWatchEnd(mark, windowOpens(state, bill, next));
  const provisional = boundedWatchEnd(mark, provisionalOpening(bill, next.dueDate));
  return ordinary > provisional ? ordinary : provisional;
}

/**
 * The end a correction is tied to a payment by, one choice for every reader (A23 (3); C10d): the correction end for a
 * failure or return dated by the payment, when `later` (its sender is current and, within one email, it and the receipt
 * are a lone pair the engine acts on); otherwise the ordinary end.
 */
export function correctionEndFor(correction: ClaimView, later: boolean): typeof watchEndsFor {
  return later && (correction.kind === 'failed' || correction.kind === 'returned') && correction.dateMeaning === 'payment'
    ? correctionWatchEnd : watchEndsFor;
}

/** Both set and different: a confirmation number conflicts (03; a schedule ID never conflicts with a transaction ID). */
export function conflictingNumber(claim: ClaimView, attempt: PaymentAttempt): boolean {
  return claim.confirmationNumber !== undefined && attempt.confirmationNumber !== undefined &&
    claim.confirmationNumber !== attempt.confirmationNumber;
}

/** 03 "Same payment" between a receipt and a known email payment (S3 notes, section 4, step 2). */
export function samePaymentAsAttempt(
  claim: ClaimView,
  amountCents: Cents,
  attempt: PaymentAttempt,
  calendar: BankingCalendar,
): boolean {
  if (attempt.amountCents !== amountCents || conflictingNumber(claim, attempt)) return false;
  if (attempt.lifecycle === 'scheduled' || attempt.source === 'assumed') {
    const from = addDays(attempt.effectiveDate, -2);
    const through = calendar.addBankingDays(attempt.effectiveDate, 5);
    return claim.effectiveDate >= from && claim.effectiveDate <= through;
  }
  return attempt.lifecycle === 'accepted' && withinDays(claim.effectiveDate, attempt.effectiveDate, 5);
}

const usable = (a: Claim['amounts'][number]): boolean => a.currency === 'usd' && a.amountCents !== undefined;

/**
 * The amount a claim uses (S3 notes, item 8): its amount of the given meanings, if usable. `meanings` is a preference
 * order: the first meaning with a usable amount wins; within it, the first in canonical order (cycle 18: the order the
 * parser lists amounts in never decides).
 */
export function amountOf(claim: ClaimView, meanings: readonly Claim['amounts'][number]['meaning'][]): Claim['amounts'][number] | undefined {
  for (const meaning of meanings) {
    const found = claim.amounts.find((a) => a.meaning === meaning && usable(a));
    if (found !== undefined) return found;
  }
  return undefined;
}

/**
 * The date a statement's balance is as of (03 "Statements", "Balance as of the statement"; A20, re-grounded after code
 * review cycle 6): its statement date, or the date it was sent, which a statement cannot postdate. A due date never
 * stands for it, so a claim dated only by its due date opens no window, writes no balance assertion and settles no
 * cycle (03: "When the dates can't be read, Ask").
 */
export function statementDateOf(claim: ClaimView): CivilDate | undefined {
  return claim.dateMeaning === 'statement' || claim.dateMeaning === 'sent' ? claim.effectiveDate : undefined;
}

/** The first usable amount, whatever its meaning, in canonical order (amounts by meaning; cycle 18). */
export function anyAmount(claim: ClaimView): Claim['amounts'][number] | undefined {
  return claim.amounts.find(usable);
}

/** The statement amount that would set the expected amount, per the card target (S3 notes, "Expected amount"). */
export function statementAmount(claim: ClaimView, bill: HostBill): Claim['amounts'][number] | undefined {
  // A card tracked by its minimum: where the email gives none, a $0.00 of another meaning says that nothing is owed (A39).
  if (bill.cardTarget === 'minimum_due') {
    return amountOf(claim, ['minimum_due']) ?? claim.amounts.find((a) => (a.meaning === 'statement_balance' || a.meaning === 'due') && usable(a) && a.amountCents === 0) ??
      amountOf(claim, ['statement_balance', 'due']);
  }
  // A card tracked by its statement balance expects that balance (03 "Enough money": "the amount the user tracks"):
  // a minimum alone never stands for it, so paying the minimum is never read as paying the bill (cycle 14, A28).
  if (bill.cardTarget === 'statement_balance') return amountOf(claim, ['statement_balance']) ?? amountOf(claim, ['due']);
  return amountOf(claim, ['statement_balance']) ?? amountOf(claim, ['due']) ?? amountOf(claim, ['minimum_due']);
}

/** The amount authorized for financial decisions. An ambiguous correction can still match by identifier. */
export function claimAmount(claim: ClaimView, bill: HostBill): Claim['amounts'][number] | undefined {
  switch (claim.kind) {
    case 'received': return amountOf(claim, ['paid']);
    case 'scheduled': return amountOf(claim, ['scheduled']);
    case 'credit': return amountOf(claim, ['credit']);
    case 'past_due': return amountOf(claim, ['past_due']);
    case 'statement': return statementAmount(claim, bill);
    case 'failed': case 'returned': case 'cancelled': {
      const named = amountOf(claim, ['paid', 'scheduled']);
      if (named !== undefined) return named;
      const alternatives = claim.amounts.filter(usable);
      return alternatives.length === 1 ? alternatives[0] : undefined;
    }
  }
}

/** A receipt card can show a figure of another meaning without treating it as payment evidence. */
export function displayAmount(claim: ClaimView, bill: HostBill): Claim['amounts'][number] | undefined {
  return claimAmount(claim, bill) ?? (claim.kind === 'received' ? anyAmount(claim) : undefined);
}

/** 03 "Matching rules" for a receipt amount against its owner cycle (S3 notes, section 4). */
export function matchAmount(
  state: EngineState,
  bill: HostBill,
  key: OccurrenceKey,
  binding: BindingRevisionView,
  amountCents: Cents | undefined,
): ReceivedMatch {
  if (amountCents === undefined) return 'no_basis';
  const combined = combinedOf(key, state);
  const cs = cycleOf(state, key);
  const statementBacked = cs !== undefined &&
    (cs.expected !== undefined || cs.settledAmount !== undefined || cs.balanceAssertion !== undefined);
  if (statementBacked || bill.amount.kind === 'fixed' || bill.amount.kind === 'unset') {
    const remaining = combined?.remainingCents ?? 0;
    if (remaining > 0 && amountCents === remaining) return 'equal';
    return amountCents < remaining ? 'below' : 'above';
  }
  if (binding.statementSeen) return 'no_basis';
  const inRange = usualRange(bill, amountCents);
  if (inRange === null) return 'no_basis';
  if (!inRange) return 'out_of_range';
  return binding.rangeIsWholeBill ? 'in_range_on' : 'in_range_off';
}

/** Within the user's range, else ±15% of the last paid amount, bounds inclusive in whole cents; null with no basis. */
export function usualRange(bill: HostBill, amountCents: Cents): boolean | null {
  const range = bill.amount.rangeCents;
  if (range !== undefined) return amountCents >= range.min && amountCents <= range.max;
  if (bill.lastPaid === null) return null;
  const last = bill.lastPaid.amountCents;
  return amountCents * 100 >= last * 85 && amountCents * 100 <= last * 115;
}

/** The hold rule's "Enough money" (03; MN-05): the same comparison, with the usual range whatever the setting. */
export function holdMoney(
  state: EngineState,
  bill: HostBill,
  key: OccurrenceKey,
  binding: BindingRevisionView,
  amountCents: Cents | undefined,
): 'equal' | 'in_range' | 'below' | 'above' | 'no_basis' {
  const m = matchAmount(state, bill, key, binding, amountCents);
  switch (m) {
    case 'in_range_on': case 'in_range_off': return 'in_range';
    case 'out_of_range': {
      const range = bill.amount.rangeCents;
      const low = range !== undefined ? (amountCents ?? 0) < range.min : (amountCents ?? 0) * 100 < (bill.lastPaid?.amountCents ?? 0) * 85;
      return low ? 'below' : 'above';
    }
    default: return m;
  }
}

/** Days between two civil dates (b − a). */
export function daysBetween(a: CivilDate, b: CivilDate): number {
  return dayNumber(b) - dayNumber(a);
}

export { findOccurrence };
