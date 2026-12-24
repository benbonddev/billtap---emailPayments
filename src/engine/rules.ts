// The outcome table (03 "Outcomes"; 05 "Executable outcome table"; S3 notes, section 3). The order is
// written once, here, as data: the first rule whose `when` holds decides. Rule IDs are stable.

import type { Outcome } from '../records/records';
import type { ClaimFacts, CorrectionFacts, OutcomeFacts, PastDueFacts, ReceivedFacts, Role, ScheduledFacts } from './facts';
import { isCorrectionRole } from './facts';

const isCorrection = (f: ClaimFacts): f is CorrectionFacts | PastDueFacts => isCorrectionRole(f.role);

export interface OutcomeRule {
  readonly ruleId: string;
  readonly order: number;
  readonly outcome: Outcome;
  /** The fixed reason code the decision records (03: "logged with its reason"). */
  readonly reason: string;
  readonly when: (facts: OutcomeFacts) => boolean;
}

type ClaimPredicate = (f: ClaimFacts) => boolean;

const claim = (p: ClaimPredicate) => (f: OutcomeFacts): boolean => f.trigger === 'claim' && p(f);
const is = (...roles: Role[]) => (f: ClaimFacts): boolean => roles.includes(f.role);
const trusted = (f: ClaimFacts): boolean => f.trust === 'verified_accepted';
const failedOrReturned = is('failed', 'returned');

const received = (p: (f: ReceivedFacts) => boolean) => claim((f) => f.role === 'received' && p(f));
const scheduled = (p: (f: ScheduledFacts) => boolean) => claim((f) => f.role === 'scheduled' && p(f));

/** A failed, returned or cancellation claim (link-bearing corrections). */
const linkCorrection = (p: (f: Extract<ClaimFacts, { role: 'failed' | 'returned' | 'cancelled' }>) => boolean) =>
  claim((f) => (f.role === 'failed' || f.role === 'returned' || f.role === 'cancelled') && p(f));

type Draft = Omit<OutcomeRule, 'order'>;

/**
 * The Auto row's conditions about the evidence itself, which confirming a scheduled or assumed payment, or the
 * user's entry, needs as much as a new payment does (cycle 1, P1): a paid amount from the owner's label or an
 * Auto-eligible template under a fresh stamp, parts that agree, BillTap certain, the binding not demoted.
 */
const autoEvidence = (f: ReceivedFacts): boolean =>
  !f.uncertain && f.agrees && f.paid && (f.source === 'label' || f.source === 'template_fresh') && !f.demoted;

/**
 * Confirming a scheduled or assumed payment counts it as a completed payment, so it meets the Auto row's amount
 * rules as a new receipt does: below a fixed or statement-backed remaining amount it is a partial payment, above it an
 * overpayment, and both ask (03 "Partial payments", "Overpayment"; cycle 14, A28). A variable bill's range keeps
 * E1's reading: the scheduled payment was matched when it was scheduled.
 */
const confirmMatch = (f: ReceivedFacts): boolean => f.match !== 'below' && f.match !== 'above';

const RULES: readonly Draft[] = [
  // 03 rule 1: trash, a copy, set aside.
  { ruleId: 'R1.trash', outcome: 'ignore', reason: 'trash', when: claim((f) => f.mail === 'trash') },
  { ruleId: 'R1.copy', outcome: 'ignore', reason: 'copy', when: claim((f) => f.mail === 'copy') },
  { ruleId: 'R1.set_aside', outcome: 'ignore', reason: 'set_aside', when: claim((f) => f.mail === 'set_aside') },
  // 03 rule 2: spam continues only for a verified failed, returned, past-due or cancellation claim.
  {
    ruleId: 'R2.spam', outcome: 'ignore', reason: 'spam',
    when: claim((f) => f.mail === 'spam' && !(isCorrectionRole(f.role) && trusted(f))),
  },
  // 03 rule 3.
  { ruleId: 'R3.duplicated_header', outcome: 'ignore', reason: 'duplicated_header', when: claim((f) => f.trust === 'dup_header') },
  // Every other outcome needs a bound sender (03's rows); 03 rule 4; an earlier sender only corrects.
  { ruleId: 'R4.unbound', outcome: 'ignore', reason: 'unbound', when: claim((f) => !f.bound) },
  { ruleId: 'R4.other', outcome: 'ignore', reason: 'other', when: claim(is('other')) },
  {
    ruleId: 'R4.earlier_sender', outcome: 'ignore', reason: 'earlier_sender',
    when: claim((f) => f.revision === 'earlier' && !isCorrectionRole(f.role)),
  },
  {
    ruleId: 'R4.credit.ask', outcome: 'ask', reason: 'refund_matches',
    when: claim((f) => f.role === 'credit' && trusted(f) && f.matchesPayment && f.owner === 'one'),
  },
  { ruleId: 'R4.credit.ignore', outcome: 'ignore', reason: 'credit_no_match', when: claim(is('credit')) },
  // 03 rule 5.
  {
    ruleId: 'R5.review', outcome: 'review', reason: 'failure_unverified',
    when: claim((f) => isCorrection(f) && f.owner !== 'none' && (!trusted(f) || f.probation)),
  },
  // 03 rule 6.
  { ruleId: 'R6.no_owner', outcome: 'ignore', reason: 'no_owner', when: claim((f) => isCorrectionRole(f.role) && f.owner === 'none') },
  {
    ruleId: 'R6.several', outcome: 'reconcile', reason: 'which_payment',
    when: claim((f) => {
      if (!isCorrection(f)) return false;
      if (f.owner === 'several') return true;
      return f.role !== 'past_due' && f.link === 'several';
    }),
  },
  {
    ruleId: 'R6.same_email', outcome: 'ignore', reason: 'about_same_email',
    when: linkCorrection((f) => f.link === 'same_email'),
  },
  {
    ruleId: 'R6.already_ended', outcome: 'ignore', reason: 'already_ended',
    when: linkCorrection((f) => f.link === 'one' && f.ended),
  },
  {
    // A cancellation of an accepted payment is that payment's failure (E5), so its date is read against the balance's
    // as a return's is (03 "Balance as of the statement"; cycle 17, A31). A cancelled scheduled payment never went out.
    ruleId: 'R6.date_unknown', outcome: 'reconcile', reason: 'date_unknown',
    when: linkCorrection((f) => (failedOrReturned(f) || (f.role === 'cancelled' && f.target === 'accepted')) && f.link === 'one' && !f.dateKnown),
  },
  {
    ruleId: 'R6.failed.reopen', outcome: 'reopen', reason: 'payment_failed',
    when: linkCorrection((f) => failedOrReturned(f) && f.link === 'one' && f.cycle === 'closed' && f.coverage === 'uncovered'),
  },
  {
    ruleId: 'R6.failed.correct', outcome: 'correct', reason: 'payment_failed_covered',
    when: linkCorrection((f) => failedOrReturned(f) && f.link === 'one' && f.cycle === 'closed' && f.coverage === 'covered'),
  },
  {
    ruleId: 'R6.failed.reconcile', outcome: 'reconcile', reason: 'which_payment',
    when: linkCorrection((f) => failedOrReturned(f) && f.link === 'none' && f.cycle === 'closed'),
  },
  {
    // 03 "Statements": "When the dates can't be read, Ask", on any cycle whose closure or payments the statement's date
    // would be read against (cycles 5, 6). An open cycle holding no payment has nothing to date: it alerts below.
    ruleId: 'R6.past_due.date_unknown', outcome: 'reconcile', reason: 'date_unknown',
    when: claim((f) => f.role === 'past_due' && !f.dateKnown && f.contradicts && (f.cycle === 'closed' || f.paymentsHeld)),
  },
  {
    ruleId: 'R6.past_due.reopen', outcome: 'reopen', reason: 'past_due_after_payments',
    when: claim((f) => f.role === 'past_due' && f.cycle === 'closed' && f.contradicts),
  },
  {
    ruleId: 'R6.cancelled.reopen', outcome: 'reopen', reason: 'payment_cancelled',
    when: linkCorrection((f) => f.role === 'cancelled' && f.link === 'one' && f.cycle === 'closed' && f.target === 'scheduled_or_assumed' &&
      f.coverage === 'uncovered'),
  },
  {
    ruleId: 'R6.cancelled.accepted', outcome: 'reopen', reason: 'payment_cancelled',
    when: linkCorrection((f) => f.role === 'cancelled' && f.link === 'one' && f.cycle === 'closed' && f.target === 'accepted' && f.coverage === 'uncovered'),
  },
  {
    ruleId: 'R6.cancelled.correct', outcome: 'correct', reason: 'payment_cancelled_covered',
    when: linkCorrection((f) => f.role === 'cancelled' && f.link === 'one' && f.cycle === 'closed' && f.coverage === 'covered'),
  },
  {
    ruleId: 'R6.open.alert', outcome: 'alert', reason: 'payment_failed_open',
    when: claim((f) => {
      if (!isCorrection(f) || f.cycle !== 'open') return false;
      return f.role !== 'past_due' || f.contradicts;
    }),
  },
  { ruleId: 'R6.not_contradicted', outcome: 'ignore', reason: 'not_contradicted', when: claim((f) => isCorrectionRole(f.role)) },
  // 03 rule 7.
  { ruleId: 'R7.unverified', outcome: 'ignore', reason: 'statement_unverified', when: claim((f) => f.role === 'statement' && !trusted(f)) },
  { ruleId: 'R7.ambiguous', outcome: 'ignore', reason: 'ambiguous_owner', when: claim((f) => f.role === 'statement' && f.owner === 'several') },
  { ruleId: 'R7.no_owner', outcome: 'ignore', reason: 'no_owner', when: claim((f) => f.role === 'statement' && f.owner === 'none') },
  { ruleId: 'R7.statement', outcome: 'statement', reason: 'statement', when: claim(is('statement')) },
  // 03 rule 8.
  {
    ruleId: 'R8.same_payment', outcome: 'ignore', reason: 'already_known',
    when: scheduled((f) => f.relation === 'same_payment'),
  },
  {
    ruleId: 'R8.pending', outcome: 'pending', reason: 'scheduled_hold',
    when: scheduled((f) =>
      trusted(f) && f.owner === 'one' && !f.uncertain && f.agrees && (f.money === 'equal' || f.money === 'in_range') &&
      f.current && (f.source === 'label' || f.source === 'template_fresh') && (!f.templateBinding || f.stampFresh)),
  },
  {
    ruleId: 'R8.notice', outcome: 'notice', reason: 'scheduled_notice',
    when: scheduled((f) => f.owner === 'one' || f.owner === 'early' || f.owner === 'several'),
  },
  { ruleId: 'R8.no_owner', outcome: 'ignore', reason: 'no_owner', when: claim(is('scheduled')) },
  // 03 rule 9, with the relations of 03 "How emails relate" and "Watch period" first.
  {
    // More evidence for an accepted payment; or a receipt confirming a scheduled or assumed one, which then needs
    // the Auto row's evidence conditions (cycle 1, P1).
    ruleId: 'R9.same_payment', outcome: 'auto', reason: 'same_payment',
    when: received((f) => trusted(f) && f.owner === 'one' &&
      (f.relation === 'same_payment' || (f.relation === 'confirms_scheduled' && autoEvidence(f) && confirmMatch(f)))),
  },
  {
    ruleId: 'R9.user_payment', outcome: 'auto', reason: 'user_payment_confirmed',
    when: received((f) => f.relation === 'user_payment_same' && trusted(f) && f.owner === 'one' && autoEvidence(f)),
  },
  {
    // A receipt whose signature failed is never kept in silence (05 MN-45; A11 (1); C10e): it asks.
    ruleId: 'R9.kept_as_evidence', outcome: 'ignore', reason: 'kept_as_evidence',
    when: received((f) => f.relation === 'failed_on_or_before' && f.trust !== 'mismatch'),
  },
  {
    ruleId: 'R9.unverified_evidence', outcome: 'ignore', reason: 'unverified_evidence',
    when: received((f) =>
      (f.relation === 'same_payment' || f.relation === 'confirms_scheduled' || f.relation === 'user_payment_same' ||
        f.relation === 'user_payment_differs') && !trusted(f) && f.trust !== 'mismatch'),
  },
  {
    ruleId: 'R9.auto', outcome: 'auto', reason: 'auto',
    when: received((f) =>
      f.relation === 'new' && trusted(f) && f.owner === 'one' && !f.uncertain && f.agrees && f.paid &&
      (f.source === 'label' || f.source === 'template_fresh') &&
      (f.match === 'equal' || f.match === 'in_range_on') &&
      (f.history || (f.source === 'template_fresh' && f.match === 'equal')) && !f.demoted),
  },
  {
    ruleId: 'R9.ask', outcome: 'ask', reason: 'ask',
    when: received((f) => f.owner === 'one' || f.owner === 'early' || f.owner === 'several'),
  },
  { ruleId: 'R9.no_owner', outcome: 'ignore', reason: 'no_owner', when: claim(is('received')) },
  // The settlement-end row (03 "Autopay"; S4 drives the trigger).
  {
    ruleId: 'RA.assumed', outcome: 'autopay_assumed', reason: 'autopay_assumed',
    when: (f) => f.trigger === 'settlement_end' && f.setting && f.checkCovers && !f.failureClaim && f.stampOk && !f.uncertain,
  },
  { ruleId: 'RA.backup_ask', outcome: 'ask', reason: 'autopay_unconfirmed', when: (f) => f.trigger === 'settlement_end' },
];

export const OUTCOME_RULES: readonly OutcomeRule[] = Object.freeze(
  RULES.map((r, i) => Object.freeze({ ...r, order: i + 1 })),
);

/** The rule that decides: the first whose `when` holds. Every facts value has one (the last rule of each role is unconditional for it). */
export function firstMatch(facts: OutcomeFacts): OutcomeRule {
  for (const rule of OUTCOME_RULES) if (rule.when(facts)) return rule;
  throw new Error('no outcome rule matched: the table is not exhaustive');
}

/** Every rule whose `when` holds, in order (the enumerator's overlap report reads it). */
export function matchingRules(facts: OutcomeFacts): OutcomeRule[] {
  return OUTCOME_RULES.filter((r) => r.when(facts));
}

const RULE_BY_ID = new Map(OUTCOME_RULES.map((r) => [r.ruleId, r]));

export function ruleById(ruleId: string): OutcomeRule | undefined {
  return RULE_BY_ID.get(ruleId);
}

/** The decision result each outcome records (S3 notes, item 15). */
export function resultOf(outcome: Outcome): 'applied' | 'held' | 'asked' | 'reviewed' | 'ignored' {
  switch (outcome) {
    case 'auto': case 'statement': case 'reopen': case 'correct': case 'alert': case 'autopay_assumed':
      return 'applied';
    case 'pending':
      return 'held';
    case 'ask': case 'reconcile': case 'notice':
      return 'asked';
    case 'review':
      return 'reviewed';
    case 'ignore':
      return 'ignored';
  }
}
