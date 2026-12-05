// An independent oracle of 03's outcome table ("Outcomes": "Outcome | All of these must hold | What happens"),
// written from the specification's words and the facts vocabulary (src/engine/facts.ts, S3 notes sections 0-2,
// amendments A1 and A2) only, never from the engine's rule table.
//
// ORACLE[o](f) is true iff every condition in 03's "All of these must hold" cell for outcome o holds for f. Each
// row is judged on its own: the numbered evaluation order is what is tested against these rows, so rows may
// overlap and some facts may hold no row. Time conditions (settlement has ended, the hold's end, the 72-hour
// key_unavailable wait) are met by the trigger in which the facts arrive. Every reading is in ORACLE_NOTES.

import type {
  ClaimFacts, CorrectionFacts, OutcomeFacts, PastDueFacts, ReceivedFacts, ScheduledFacts, Source,
} from '../facts';
import type { Outcome } from '../../records/records';

/** "verified" in every cell: a verified signature whose signer the owner's binding revision accepts. */
function verified(f: ClaimFacts): boolean {
  return f.trust === 'verified_accepted';
}

/** "not from spam". */
function notSpam(f: ClaimFacts): boolean {
  return f.mail !== 'spam';
}

/** "an Auto-eligible directory template" supplied the amount, under either stamp. */
function autoEligibleTemplate(s: Source): boolean {
  return s === 'template_fresh' || s === 'template_stale';
}

/** "a failed or returned claim". */
function isFailedOrReturned(f: ClaimFacts): f is CorrectionFacts {
  return f.role === 'failed' || f.role === 'returned';
}

/** "failed, returned, past-due or cancellation claim". */
function isCorrectionClaim(f: ClaimFacts): f is CorrectionFacts | PastDueFacts {
  return f.role === 'failed' || f.role === 'returned' || f.role === 'cancelled' || f.role === 'past_due';
}

/** "tied to exactly one accepted payment". */
function tiedToOneAccepted(f: CorrectionFacts): boolean {
  return f.link === 'one' && f.target === 'accepted';
}

/** Auto's cell, every conjunct. */
function autoCell(f: ReceivedFacts): boolean {
  return f.bound                                                        // Bound sender
    && f.trust === 'verified_accepted'                                  // verified, signer accepted by the final owner's revision
    // received claim reporting a completed payment: the type is ReceivedFacts
    && notSpam(f)                                                     // not from spam
    && f.owner === 'one'                                                // exactly one bill and open cycle, not as an early payment
    && (f.source === 'label' || autoEligibleTemplate(f.source))         // label or Auto-eligible template (Phase 2 sources: none)
    && (f.match === 'equal' || f.match === 'in_range_on')               // amount matches under the matching rules
    && (f.history || (autoEligibleTemplate(f.source) && f.match === 'equal')) // recorded payment, or exact template match
    && !f.demoted                                                       // not demoted
    && f.mail !== 'copy'                                                // not a copy
    && f.paid                                                           // a paid amount, never an amount due or a balance
    && f.relation !== 'other_accepted' && f.relation !== 'user_payment_differs' // no other accepted payment on the cycle
    && f.source !== 'template_stale';                                   // a fresh stamp when a directory template supplied the amount
}

/** The reminder-hold rule's conditions that facts express: One owner, Enough money, Still current. */
function holdRulePasses(f: ScheduledFacts): boolean {
  return f.owner === 'one'                                   // One owner, not as an early payment
    && (f.money === 'equal' || f.money === 'in_range')       // Enough money: matches under the matching rules
    && f.current;                                            // Still current
}

function auto(f: OutcomeFacts): boolean {
  if (f.trigger !== 'claim' || f.role !== 'received') return false;
  return autoCell(f);
}

function pending(f: OutcomeFacts): boolean {
  if (f.trigger !== 'claim' || f.role !== 'scheduled') return false;
  return f.bound                                  // Bound sender
    && verified(f)                                // verified
    && notSpam(f)                                 // not from spam
    && holdRulePasses(f)                          // passes the reminder-hold rule
    && (!f.templateBinding || f.stampFresh);      // a fresh stamp on a directory-template binding
}

function autopayAssumed(f: OutcomeFacts): boolean {
  if (f.trigger !== 'settlement_end') return false;
  return f.setting                                // the "assume autopay worked" setting is on
    && f.checkCovers                              // a completed check covers the sender through settlement, with spam, no gap
    && !f.failureClaim                            // no failed, returned or cancellation claim
    && f.stampOk;                                 // a fresh stamp on a directory-template binding
}

function statement(f: OutcomeFacts): boolean {
  if (f.trigger !== 'claim' || f.role !== 'statement') return false;
  return f.bound                                  // Bound sender
    && verified(f)                                // verified
    && notSpam(f)                                 // not from spam
    // no past-due amount, or $0.00: a past-due amount is its own past_due claim (no fact here)
    && (f.owner === 'one' || f.owner === 'early'); // exactly one bill and cycle can own it
}

function ask(f: OutcomeFacts): boolean {
  if (f.trigger !== 'claim') return false;
  if (f.role === 'received') {
    return f.bound                                // Bound sender
      && notSpam(f)                               // not from spam
      && !autoCell(f)                             // any Auto condition fails
      && f.trust !== 'dup_header';                // verdict is not failed for a duplicated header
  }
  if (f.role === 'credit') {
    return verified(f) && f.matchesPayment;       // a verified credit that matches an accepted payment in its watch period
  }
  return false;
}

function notice(f: OutcomeFacts): boolean {
  if (f.trigger !== 'claim' || f.role !== 'scheduled') return false;
  const failsHoldRule = !verified(f) || !holdRulePasses(f); // unverified, too small or ambiguous (and the rest)
  return f.bound                                  // Bound sender
    && notSpam(f)                                 // not from spam
    && (failsHoldRule || !f.stampFresh);          // fails the hold rule, or the stamp is stale
}

function alert(f: OutcomeFacts): boolean {
  if (f.trigger !== 'claim') return false;
  if (f.role !== 'failed' && f.role !== 'past_due' && f.role !== 'cancelled') return false; // failed, past-due or cancellation
  return f.bound                                  // Bound sender
    && verified(f)                                // verified
    && !f.probation                               // not on probation
    && f.cycle === 'open';                        // the cycle is open
}

function reopen(f: OutcomeFacts): boolean {
  if (f.trigger !== 'claim' || !isCorrectionClaim(f)) return false;
  const shared = f.bound && verified(f) && !f.probation; // Bound sender · verified · not on probation
  if (!shared) return false;
  if (f.role === 'past_due') {
    return f.cycle === 'closed' && f.contradicts; // past-due above $0.00, closed cycle, statement dated after its payments
  }
  if (f.role === 'cancelled') {
    // a cancellation of a scheduled or assumed payment on a closed cycle
    return f.link === 'one' && f.target === 'scheduled_or_assumed' && f.cycle === 'closed';
  }
  // a failed or returned claim tied to exactly one accepted payment, with the cycle no longer covered
  return tiedToOneAccepted(f) && f.coverage === 'uncovered';
}

function correct(f: OutcomeFacts): boolean {
  if (f.trigger !== 'claim' || !isFailedOrReturned(f)) return false;
  return f.bound                                  // Bound sender
    && verified(f)                                // verified
    && !f.probation                               // not on probation
    && tiedToOneAccepted(f)                       // a failed or returned claim tied to exactly one accepted payment
    && f.coverage === 'covered';                  // other payments still cover the cycle
}

function reconcile(f: OutcomeFacts): boolean {
  if (f.trigger !== 'claim' || !isFailedOrReturned(f)) return false;
  return f.bound                                  // Bound sender
    && verified(f)                                // verified
    && !f.probation                               // not on probation
    && (f.link === 'several' || (f.link === 'none' && f.cycle === 'closed')); // more than one, or none on a closed cycle
}

function review(f: OutcomeFacts): boolean {
  if (f.trigger !== 'claim' || !isCorrectionClaim(f)) return false; // failed, returned, past-due or cancellation claim
  return f.bound                                  // Bound sender
    && (!verified(f) || f.probation)              // not verified, or from a binding on probation
    && notSpam(f)                                 // not from spam
    && f.trust !== 'dup_header';                  // not failed for a duplicated header
}

function ignore(f: OutcomeFacts): boolean {
  if (f.trigger !== 'claim') return false;
  const cases: boolean[] = [
    f.mail === 'set_aside',                                                          // Set aside
    f.mail === 'trash',                                                              // in trash
    f.mail === 'copy',                                                               // a copy
    f.mail === 'spam' && !(verified(f) && isCorrectionClaim(f)),                     // from spam, unless a verified correction
    f.trust === 'dup_header'
      && (f.role === 'received' || f.role === 'scheduled' || f.role === 'statement'), // duplicated header on those claims
    f.role === 'statement' && (!verified(f) || f.owner === 'several'),               // unverified or ambiguously owned statement
    f.role === 'other',                                                              // other
    f.role === 'credit' && !f.matchesPayment,                                        // a credit that matches no accepted payment
    f.role === 'past_due' && !f.contradicts,                                         // a past-due statement that contradicts no payment
  ];
  return cases.some((c) => c);
}

export const ORACLE: Readonly<Record<Outcome, (f: OutcomeFacts) => boolean>> = {
  auto,
  pending,
  autopay_assumed: autopayAssumed,
  statement,
  ask,
  notice,
  alert,
  reopen,
  correct,
  reconcile,
  review,
  ignore,
};

export const ORACLE_NOTES: readonly { outcome: Outcome; reading: string }[] = [
  {
    outcome: 'auto',
    reading: 'Every row: "verified" (Auto: "verified, with the signer accepted by the final owner\'s binding revision") '
      + 'is trust verified_accepted; "not verified" and "unverified" are every other trust value, verified_unaccepted '
      + 'included, because 03 "The final owner\'s rules" lets no binding inherit another\'s authority (notes 1.7: the '
      + 'only trusted reading).',
  },
  {
    outcome: 'pending',
    reading: 'Every row: "not from spam" is mail !== spam, so trash, set_aside and copy meet it. Only Auto ("not a '
      + 'copy") and Ignore name those values, so other rows can hold beside Ignore\'s first three cases.',
  },
  {
    outcome: 'auto',
    reading: 'Every row: "Bound sender" is bound. No cell names the binding revision, uncertain (DD-42) or agrees '
      + '(02 "One interpretation"), so no row reads revision, uncertain or agrees; 03 "An earlier sender" lies '
      + 'outside the table.',
  },
  {
    outcome: 'auto',
    reading: '"received claim reporting a completed payment" is role received; "the amount is a paid amount, never '
      + 'an amount due or a balance" is paid.',
  },
  {
    outcome: 'auto',
    reading: '"exactly one bill and open cycle can own it, not as an early payment" is owner one.',
  },
  {
    outcome: 'auto',
    reading: '"amount from the binding\'s label, an Auto-eligible directory template or, from Phase 2, a learned '
      + 'position or enabled structured data" with "a fresh stamp when a directory template supplied the amount" is '
      + 'source label or template_fresh. Phase 2 sources have no fact value and are not read as available; '
      + 'other_template, generic and template_stale fail.',
  },
  {
    outcome: 'auto',
    reading: '"amount matches under the matching rules: equal to the remaining amount ..., or within ±15% ... whose '
      + 'usual-range setting is on, and never above a fixed or statement amount" is match equal or in_range_on; '
      + 'in_range_off, below, above, out_of_range and no_basis fail.',
  },
  {
    outcome: 'auto',
    reading: '"binding has a recorded payment, or this is an exact match on an Auto-eligible template with the '
      + 'amount equal to expected" is history, or source template_fresh or template_stale with match equal.',
  },
  {
    outcome: 'auto',
    reading: '"not demoted" is !demoted; "not a copy" is mail !== copy.',
  },
  {
    outcome: 'auto',
    reading: '"the cycle has no other accepted payment" fails for relation other_accepted and user_payment_differs '
      + '(the cycle has an accepted payment, for the latter the user\'s mark, that this receipt does not attach to). '
      + 'same_payment and user_payment_same attach to the cycle\'s payment rather than being another, and '
      + 'failed_on_or_before and failed_after tie to a failed payment, which counts for nothing; all four pass. 03 '
      + '"Watch period" sends failed_after to Ask, but that is outside the cell.',
  },
  {
    outcome: 'pending',
    reading: '"passes the reminder-hold rule below" is owner one ("One owner ... not as an early payment"), money '
      + 'equal or in_range ("Enough money. It matches the amount the reminder is for under the matching rules") and '
      + 'current ("Still current"). "An end" and "A backup" are timing and effects, met by the trigger. above and '
      + 'no_basis do not "match", so they fail despite the heading "Enough money".',
  },
  {
    outcome: 'pending',
    reading: '"a fresh stamp on a directory-template binding" is !templateBinding || stampFresh. No Pending or '
      + 'Notice condition names a scheduled claim\'s source or relation, so neither is read; notes A1\'s '
      + 'same_payment Ignore is exception E8 and not part of this oracle.',
  },
  {
    outcome: 'notice',
    reading: '"fails the hold rule (unverified, too small or ambiguous)" is: not verified, or not all of the hold '
      + 'rule\'s conditions as read for Pending. The parenthetical is read as examples, so owner early or none, '
      + 'money above or no_basis, and current false fail it too; dup_header counts as unverified, since the Notice '
      + 'cell has no duplicated-header exclusion.',
  },
  {
    outcome: 'notice',
    reading: '"or the stamp is stale" is stampFresh false on any binding, as written. On a label binding with a '
      + 'stale stamp this overlaps Pending, whose stamp condition binds only a directory-template binding.',
  },
  {
    outcome: 'autopay_assumed',
    reading: 'Holds only for the settlement_end trigger. "The bill\'s ... setting is on" (assume autopay worked) is '
      + 'setting; "a completed check covers the sender through the end of settlement, including spam, with no '
      + 'coverage gap and no failed, returned or cancellation claim" is checkCovers && !failureClaim; "a fresh stamp '
      + 'on a directory-template binding" is stampOk.',
  },
  {
    outcome: 'autopay_assumed',
    reading: '"a Pending payment for this cycle, whose owner is checked again" and "settlement has ended" are met by '
      + 'the trigger (03 "Carried forward": an owner or cycle that changed is decided again as a claim, not at this '
      + 'row). The cell does not name uncertain, so the settlement_end uncertain fact is not read.',
  },
  {
    outcome: 'ask',
    reading: 'The cell is two alternatives split at "; or": (Bound sender · received claim · not from spam · any '
      + 'Auto condition fails · verdict is not failed for a duplicated header) or "a verified credit that matches an '
      + 'accepted payment still in its watch period", the second standing alone, without the first\'s "Bound sender" '
      + 'or "not from spam". "(key_unavailable first waits for a retry, at most 72 hours or until the reminder)" is '
      + 'timing, so key_unavailable can hold Ask.',
  },
  {
    outcome: 'ask',
    reading: '"any Auto condition fails" is the negation of Auto\'s whole cell, so a copy, a demoted binding, an '
      + 'unaccepted signer or a stale template stamp, among others, can hold Ask.',
  },
  {
    outcome: 'ask',
    reading: '"a verified credit that matches an accepted payment still in its watch period" is role credit, '
      + 'verified and matchesPayment (whose meaning includes the watch period and a named confirmation number).',
  },
  {
    outcome: 'ask',
    reading: '03 "Autopay"\'s backup Ask ("Did your autopay clear?") is not a row of the table: Ask\'s cell needs a '
      + 'received or credit claim, so for a settlement_end trigger no row but Autopay assumed can hold.',
  },
  {
    outcome: 'statement',
    reading: '"no past-due amount, or $0.00" has no fact in StatementFacts: a past-due amount is its own past_due '
      + 'claim, decided by its own rows, so the condition is read as met by a statement claim.',
  },
  {
    outcome: 'statement',
    reading: '"exactly one bill and cycle can own it" is owner one or early: early is one owner, and unlike Auto and '
      + 'the hold rule the Statement cell does not exclude an early payment.',
  },
  {
    outcome: 'ignore',
    reading: '"an unverified or ambiguously owned statement" is a statement claim not verified, or with owner '
      + 'several ("ambiguous" as 03 rule 7 words it: "more than one bill or cycle could own it"). A verified '
      + 'statement with owner none therefore holds no row.',
  },
  {
    outcome: 'alert',
    reading: '"failed, past-due or cancellation claim" is role failed, past_due or cancelled. returned is not named '
      + '(the Reopen, Correct, Reconcile and Review cells name "returned" separately), so a verified returned claim '
      + 'on an open cycle does not hold Alert.',
  },
  {
    outcome: 'alert',
    reading: 'The Alert, Reopen, Correct and Reconcile cells have no "not from spam" condition, so those rows do not '
      + 'read mail.',
  },
  {
    outcome: 'reopen',
    reading: '"tied to exactly one accepted payment" (Reopen and Correct) is link one and target accepted. target '
      + 'scheduled_or_assumed is not "accepted" in the fact\'s own split, so a failed or returned claim tied to one '
      + 'scheduled or assumed payment holds none of Reopen, Correct or Reconcile.',
  },
  {
    outcome: 'reopen',
    reading: '"with the cycle no longer covered" is coverage uncovered; the cycle fact is not read for that '
      + 'alternative.',
  },
  {
    outcome: 'reopen',
    reading: '"a past-due amount above $0.00 for a closed cycle, on a statement dated after its payments took '
      + 'effect" is role past_due, cycle closed and contradicts (the past-due amount exceeds the payments that took '
      + 'effect after the statement date, which a $0.00 amount never does).',
  },
  {
    outcome: 'reopen',
    reading: '"a cancellation of a scheduled or assumed payment on a closed cycle" is role cancelled, link one, target '
      + 'scheduled_or_assumed and cycle closed: target describes "the linked payment", so it is read only when '
      + 'exactly one payment is linked.',
  },
  {
    outcome: 'correct',
    reading: '"other payments still cover the cycle" is coverage covered.',
  },
  {
    outcome: 'reconcile',
    reading: '"a failed or returned claim that could belong to more than one payment, or to none on a closed cycle" '
      + 'is link several (any cycle) or link none with cycle closed: "on a closed cycle" qualifies "none" only. '
      + 'dateKnown is not read: 03 "Balance as of the statement" sends an undatable return to Reconcile, but the '
      + 'cell does not.',
  },
  {
    outcome: 'review',
    reading: '"not verified, or from a binding on probation" is trust other than verified_accepted, or probation; '
      + '"not failed for a duplicated header" excludes dup_header.',
  },
  {
    outcome: 'ignore',
    reading: 'Each listed case holds the row alone. "from spam, unless a verified failed, returned, past-due or '
      + 'cancellation claim" is mail spam and not (verified and role failed, returned, past_due or cancelled).',
  },
  {
    outcome: 'ignore',
    reading: '"verdict failed for a duplicated header on a received, scheduled or statement claim" is limited to those '
      + 'three roles as written; a dup_header failed, returned, past-due or cancellation claim, or a dup_header '
      + 'credit that matches a payment, holds no row (03 rule 3\'s "whatever its claim" is not in the cell).',
  },
  {
    outcome: 'ignore',
    reading: '"a credit that matches no accepted payment" is !matchesPayment; the fact folds in the watch period, so '
      + 'a credit matching a payment outside its watch period counts as matching none. An unverified credit that '
      + 'matches holds neither Ask nor Ignore.',
  },
  {
    outcome: 'ignore',
    reading: '"a past-due statement that contradicts no payment" is role past_due and !contradicts; "other" is role '
      + 'other.',
  },
];
