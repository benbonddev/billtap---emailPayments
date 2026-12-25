# Change set: twelfth impact round candidate

Only C10a-2 and C10d, the last two entries, are new for c12. Comparison source for both: baa5d7c9a2d40520cb320217923307745d285579, where every other entry is built. The earlier entries are retained as history. C10c, the as-paid reading c11 covered, is withdrawn (OWNER-2026-12-23.md); C10a's entry below is amended by C10a-2.

Only C7b was new for c10. Preserve the following c9 history.

Only C7a below is new for c9. The previous entries are retained as c8 history.

Comparison source: 7fede5571de0c24d696acc5c96f7fd839d2dc526. C1/C2/C8 are built
and carried unchanged. C7/C9 and the earlier statement guard remain unfinished carried
work; their exact contracts and cases remain in DESIGN.md. The changed mechanisms in
this round are C3, C4/C5/C6 membership/placement, C10 and C11 below. This file describes
proposals; it does not claim they are built or cleared.

## C1/C2/C7/C8/C9 — carried scope

C1 rekeys all allocations under lineage; C2 supplies allocation state and last-holder
ranking; C7 cards/candidates carry every required payment occurrence while pickers list
only offered keys; C8 refuses repeated event indexes and repeated claim kind within one
interpretation; C9 replaces older statement balance figures and applies D-013 same-
figure rules. Their unchanged obligations remain in their original owning slices.

## C3. Normalize input membership before positional reads; select amounts by purpose (carried)

- Where: engine canonical primitives, resolveOwner entry, applyChanges entry/return;
  shared amount selectors and their financial/display/provenance operands.
- Before: outer arrays are keyed/sorted, nested membership arrays survive into parent
  ties/context, direct ownership reads raw input, and applyChanges sorts only afterward.
  Several amount readers fall back to first usable meaning.
- After: normalize nested calendar closures, binding signingDomains, occurrence replaces,
  redaction paymentsToCheck, pending countedEmailPayments and verdict reasonCodes as
  text membership before parent ties; preserve values, duplicates and optional absence.
  Keep attempt/overlay evidenceIds in recorded sequence. Normalize direct resolveOwner
  and applyChanges input before positional reads and output afterward; keep changes in
  operation order. Move unchanged KIND_RANK to a leaf to avoid owner/canonical imports
  cycling. Primary keys and lazy full canonical tie comparisons are unchanged.
- After amounts: received paid only; scheduled scheduled only; credit credit only;
  past_due past_due only; statement keeps its target priority. Corrections prefer paid,
  then scheduled, then the sole usable USD amount, else absent. Zero is usable. Missing
  amount disables amount matching, never independent identifier matching. Receipt-only
  display fallback can show the first canonical usable amount and its provenance;
  all other kinds display their semantic amount or none. Display supplies no money,
  matching, allocation or hold. Qualified extractor fallback must arrive with scheduled
  meaning/provenance. Equal-meaning ambiguity remains the separately assigned X7.
- New outputs: full context values independent of unordered nested membership; absent
  financial operand when its meaning is missing, with receipt-only display exception.
- Must remain: purity, original evidence sequence and optionality, operation order,
  unchanged ranking/statement priority/identifier conditions, and no extra refusal.

## C4. Receipt membership before placement and live-number precedence (carried)

- Where: resolveReceived number, live/withdrawn amount and group anchor branches.
- Before: withdrawn first; first named live or ended; grouped amount matches anchor only
  through first member. No allocation/home on that member may hide a later anchor.
- After: whole exact live-number group first. Sole live preserves existing relation and
  special scheduled placement; several live ask naming all. With no live number member,
  collect ended and withdrawn number members together; any withdrawn gives group Ask,
  otherwise C5. Amount group predicates remain T2/T0, with T3 added when withdrawn but
  no live as already specified. Membership is independent of anchor existence.
- Anchor group: first placeable in (effectiveDate,id) order using last-held key then the
  existing receipt home fallback; keep all member IDs. No anchor returns terminal null,
  not a lower matching tier. A retained absent-host key remains an anchor.
- Must remain: exact-number precedence over unrelated amount matches, all date/conflict
  conditions, sole scheduled placement, C7 occurrence coverage, no invented uniqueness.

## C5. Receipt relation from every fitting failure date (carried)

- Where: ended number group and ended/reported-failure tier, relation and anchor logic.
- Before: first fitting failed attempt or report determines relation.
- After: retain all matches under the existing number/amount/date tests; compare receipt
  date with every failure date, including non-anchor/unplaceable attempts. Only all
  defined dates on/after the receipt permit failed_on_or_before. Otherwise failed_after.
  Reports contribute dates but no invented payment identity. Names/anchor follow C4's
  group rule; reports alone keep assignReceipt/home placement.
- Must remain: C18-5f's report number route and conflict/date conditions, current cross-
  tier priority, same-email inputs, no automatic payment write for kept-as-evidence.

## C6. Credit group precedence and first placeable anchor (carried)

- Where: resolveCredit email candidates, anchor and matchesPayment fact.
- Before: first accepted number-or-amount fit, then host/home when it lacks allocation;
  a later allocated match is not tried.
- After: complete exact-number accepted group if present, otherwise complete existing
  amount/watch group. First with last-held allocation key anchors; retain every group
  attempt ID when anchored. Single keeps existing_attempt; multiple ordinary owner and
  matchesPayment=true. A missing current host occurrence does not invalidate the key.
  If no member anchors, retain existing host-entry/home terminal fallback; do not open
  an email amount tier behind a nonempty exact-number group.
- Must remain: accepted lifecycle filter, watch/identifier conditions, existing host
  predicates/fallback and cross-tier separation; no new host/email pairing rule.

## C10. Separate correction matching, zero evidence retention and closure permission (carried)

- Where: internal relate correction endpoint, resolveCorrection went-out/host amount
  routes, statementChanges earlier-cycle loop.
- Before: ordinary watch uses current next window; a statement can shorten it. Earlier
  zero-past-due work skips every combined-settled cycle and stores no cutoff there.
- After endpoint: keep ordinary W. For the immediate next supplied due/key-ordered
  occurrence, provisional opening is due minus 21 monthly or round(0.7*cycleDays),
  raised to day after K's latest counted payment without a settled predicate. Endpoint
  is max(W, min(mark+35,max(mark+14,provisional opening))). Missing bill/key/next uses W.
  Apply only current-binding failed/returned with dateMeaning payment, to the existing
  went-out attempt and corrected host amount/date routes. Mark<=claim<=end inclusive.
  One common pool contains ordinary/extra matches; identifiers still precede it and
  linked pairs retain deduplication. Other kinds, date meanings, earlier revisions,
  scheduled/never-out and other watch users keep ordinary behavior.
- After retention: keep existing qualified-zero gates and old-open closure/card path.
  Dated template zero past_due on a later statement may write only zero balance on an
  earlier payment-settled, counted-payment-bearing, noncanceled, unclosed, nonredacted
  cycle when newer than its retained balance evidence. Equal existing zero is no-op;
  equal conflict stays outside. No closure/clear/hold/card/effect is added by this path.
  Newer evidence, existing closures/redaction, undated and statement_balance target
  controls stay. Existing open-cycle C10 hypothetical-zero closure test remains.
- Must remain: D-014 both arrival orders and correct add-back, C9 own-cycle metadata,
  trust/probation, identity/multiplicity/finality controls, 35-day cap, ordinary windows,
  no new deadline or host field, no settlement permission from evidence retention.

## C11. Population of the two version-2 replay states (new this round)

- Where: decide's first-main-resolution cache, normal/leftover decideUnit/contextOf,
  DecisionContext/DecisionInputs types, canonicalContext, replay/decoder.
- Before: per-event cached units can retain candidate values from first resolution;
  context holds only later evaluation state and coarse owner kind/binding/revision.
  Replay freshly resolves on that state, selects first kind, then may build a placeholder.
- After: cache units plus state at actual first main resolution (not provisional pass).
  At that selection point and at pre-unit evaluation, preserve the complete normalized
  EngineState received at each point: bindings, host, cycles, attempts, allocations,
  overlays, pending and optional reportedFailures. Keep every row irrespective of bill,
  in canonical order with nested data, duplicates, optional absence and ordered
  evidence preserved. Store selectionState as null exactly when the canonical
  serialized states agree, otherwise store it in full. No additional inputs fetched.
  The union of focal candidate bills and their binding IDs across both states filters
  only related otherEvents. Preserve all focal interpretations.
- Newly stored: state rows outside one unit's focal bills, in one or both existing v2
  containers. Serialized size and canonicalization work vary with the supplied
  population and number of units. No new refusal, remote read or change in timing.
- Relies on: EngineState values at selection and evaluation, their copy-on-change
  semantics, stable canonical JSON, and candidate-bill lookup of other interpretations.
- Envelope: version 2; outer version/facts/context unchanged. Replace unitOwner with
  required eventKey and required nullable selectionState (14 required context keys).
  Preserve exact :owner key and original nullable claimKind. Replay resolves/unitsOf
  against selectionState??state, requires exactly one key+nullable-kind match, then
  ordinary refine/decide against evaluation state. No first-kind/placeholder fallback.
- Decoder: v2 exact outer/context names, shallow required containers, key/kind domains
  and existing checkFacts. v1 returns null; direct replay rejects unsupported version
  before context use. Generic record/store JSON remains unchanged, including {} fixtures.
- Public replay stays outcome/rule/facts; internal replayProposal exposes reconstructed
  subject/selection for tests, without a barrel export or new public full-output promise.
- Must remain: forward decision behavior, all normal/leftover and owner-unit classes,
  cache candidate/primary/refinement semantics, pair identities, C3 ordering/purity and
  evidence sequences, no stored facts/outer owner used to manufacture the answer.

## C7a. Non-picker question coverage for split attempts (new, impact round c9)

At the pure decision engine's question builders and shared payment-card projection,
a card carries the unit occurrence, a last-held key per named attempt and the host
keys for named user payments, sorted and deduplicated. This describes the previous
C7 proposal. At 7fede55 compare the actual producers as well. The new delta is
to union into each non-picker payment question's occurrence set, for every attempt
it names, every distinct occurrence of an allocation for that attempt with no
reversal instant. Keep the existing last-held key even for an ended history. Base
the projection on the same state and identities the decision uses, including the
prefix of changes already applied for this input. Do not substitute an allocation
amount for the attempt amount, or an occurrence list for the choice list.

The question can now list multiple cycles for one attempt, including a key with
no current host row. Include correction Review and Reconcile with any named
attempts. Preserve membership, owner and placement anchor, options, candidates,
order rules, actions, financial writes, effects and picker exclusions. A question
with several possible corrections is not a cycle picker. No change to payment rows,
the chosen-option pickers, persistence format, clocks, stamp format or action
implementation. The projection uses existing attempt/record references, allocation
fields and occurrence keys, including ended states. Check how those fields,
the ownership/option computation, current and later observers, and revision
effects relate through each allocation and payment transition.

## C7b. Host entry occurrence coverage for a named payment attempt (new this round)

- Where: pure engine decision question occurrence projection. No new payment matching policy.
- Before: a non-picker question lists the unit, the named attempts' last-held and unreversed allocation keys and keys of explicitly named host payments in the current evaluation state. Compare actual producers at 7fede55.
- After: resolve the host entry identity of each named attempt according to the existing correction pairing relation. Include a stored linkedPaymentId independently of the attempt's placement or the question's payments list. Where no explicit link exists, account for host entries identified by actual pairing, using the existing pairing rules at the applicable placement. Project every supplied occurrence listing such a host identity. Sort and deduplicate the combined occurrence keys. An absent host match adds no fabricated key.
- Newly emitted: distinct occurrence keys for host entries associated with the same transfer on a different key from the anchor or allocation set. Use evaluation state after the earlier proposals. Preserve the original C7a union, named identities and financial meaning. Do not expose an extra payment choice, create a pairing or mint a payment identity in order to expand coverage.
- Relies on: engine payment/attempt/host identities, placement and pairing predicates, allocation and link states and the correction and overlay rules.
- Must keep true: “A card's staleness covers every cycle its answer can act on (DD-23).” Actual placement pickers retain only offered choices. No change to priority, authority, matching, payment IDs, options, amounts, actions, effects, financial writes, timestamp or shape.

## C10a-2. The correction end reads no other payment (new for c12)

- Where: `src/engine/relate.ts`, `correctionWatchEnd`.
- Before: the end is the later of the ordinary end and an end worked from the next cycle's due date. That second opening is raised to the day after the latest paid date among the cycle's payments that count now.
- After: the second opening is not raised. It is the next due date less 21 days (monthly) or less round(0.7 * cycleDays). The end stays the later of the two, each never before 14 days after the mark and never past 35. With no bill, key or next cycle it stays 35 days after the mark.
- Unchanged: `watchEnds`, `watchEndsFor`, `windowOpens`, and the claims that use the correction end.
- Newly refused: a payment-dated failure or return from the current sender no longer ties by amount to a payment it reached only because a later payment sits on the same cycle.
- Must keep true: "Arrival order never decides what happened to the money." A statement read first never shortens the correction end below the due-derived one (D-014). "The watch lasts until the later of the next cycle's window opening and 14 days after the mark, but never more than 35 days."

## C10d. One function for a correction's end date, and when one claim may explain another (c11, amended for c12)

- Where: `src/engine/owner.ts`: the choice inside `resolveCorrection`; `watchedAt`, read by `namesReceived` and by the reported-failure branch of `resolveReceived`; `Candidate`, built in `candidatesOf`; `OwnerInput`. `src/engine/decide.ts` and `src/engine/replay.ts`: the three `resolveEvent` calls, and `contextOf`.
- Before: `resolveCorrection` compares a payment-dated `failed` or `returned` claim from the current sender with `correctionWatchEnd`. `watchedAt` compares every claim with `watchEndsFor`, whoever sent it.
- After: one function makes the choice for all three. In one email, a receipt explains a correction (`namesReceived`) up to the correction end only when the engine would act on **both**; a correction explains a receipt (`resolveReceived`) up to it when the engine would act on **the correction**. Acted on, the event read alone, means: `resolveEvent` on the event by itself gives one owner, this bill's current sender; the email is in the inbox and its signature is accepted for that sender; for a correction, the sender is not on probation; and the claim, read alone and with its siblings set aside, fits no payment on record (a receipt: it reached placement, carried by an in-memory `CandidateResolution.unrecorded`). Otherwise the ordinary end applies, as today.
- Carried in memory: `Candidate.acted`, the set of the email's claims that pass; `OwnerInput.acts`, a predicate over the verdict and folder, given by `decide` and `replay`. Without it no claim passes. `emailClaims` and its other reader, `scheduledFacts`, do not change. A failure from `reportedFailures` ties a receipt read after it up to the correction end whatever the receipt's own signature: it has had its own decision and alert.
- Carried in the stored decision (`contextOf`, `decide.ts:1127-1155`): `otherEvents` keeps each related event **whole**. Before, it kept only the interpretations bound to the focal event's bills. An event with no such interpretation is still left out. Shape, version and decoder do not change.
- Unchanged: a cancellation, a sent-dated claim and every other date meaning keep `watchEndsFor`. The cycle of a receipt is still the one its date is assigned to. The allowance for a failure dated up to 5 days before the receipt is unchanged. Matching by confirmation number reads neither end nor sender.
- In one email the correction end applies only when the email gives the bill exactly one receipt and exactly one failure, return or cancellation, counted by event over every reading for the bill, whatever they say and whatever their standing; two readings of one event count once only when they agree in what the email says; the locator or template that read it is not compared. In that email, a failure or return that belongs to a payment the email schedules keeps the ordinary end toward the receipt. A failure that fits both a paid and a scheduled payment on record asks which one failed. Otherwise the ordinary end, as before. A failure from `reportedFailures` is outside this rule and always meets a receipt by the correction end.
- C10e, `rules.ts`: `R9.kept_as_evidence` no longer takes a receipt whose trust is `mismatch`; it asks (MN-45, NOTES A11), and `askCard` gives that question the `receipt_after_return` card with its own reason where BillTap holds the payment as returned. When the email's signature failed, its own corrections are left out when its receipt is resolved, so the receipt gets the card it would have had alone.
- The acted-on set is worked again for each later claim of an event, against the state that claim is decided in, so a return and its receipt always read one set.
- Newly allowed: between the ordinary and the correction end, a payment-dated failure or return and a receipt in one email are read as one transfer; a receipt read after such a reported failure relates to it instead of being recorded as a new payment. Nothing new is stored but the other readings of a related event.
- Relies on: `reportedFailures` holding exactly this set (gate 191): every failure, return and cancellation read earlier for the candidate bills, within 35 days of its effective date, whose own decision had one owner, that bill's current sender, who is still its current sender when the failure is supplied; a signature accepted for that sender; a sender not on probation; and no payment on record that it tied to. It counts whether it was found in the inbox or in spam, and also when it was decided `R6.same_email`. Trash, copies and set-aside mail are excluded; an interpretation's binding id and revision being present on every event; replay receiving the stored verdict.
- Must keep true: NOTES A23 (3), one watch rule whichever is read first. 03:133, an earlier sender corrects only its own payments. "Arrival order never decides what happened to the money." A verified failure that BillTap cannot tie still alerts. A claim BillTap would not act on never silences another further than it does today.

## C12. A $0.00 balance never makes a cycle owe more than its known amount less the payments that stand (new for c13; amended on its findings)

Comparison source for this entry: 9a63d7d, where every other entry is built. Only this entry is new.

- Where: `src/engine/combine.ts`, `combineFacts`, the arm for a cycle that rests on a statement's balance, and `cycleFacts`; `src/engine/decide.ts`, the own-cycle call of `zeroStatementChanges`; one required field, `amountKind` (the host bill's), on `EmailCycleFacts` and on `EmailCycleView` in `src/app/types.ts`.
- Before: remaining is the balance, plus each payment that took effect by the statement's date and failed after it, less each counted payment after it, never below 0.
- After: the same, except when the balance is exactly $0.00 and the cycle's own amount is known: an expected amount above $0.00 that a statement or the user gave (one assumed from the usual range is not known), or a bill not marked as varying with `owedCents` above $0.00. The amount itself is C12b's. The throwaway state on which the cycle's own $0.00 statement tests a closure now includes that statement's own amount. Then remaining is the smaller of that and what the cycle would owe with no balance figure: the expected amount, when there is one above $0.00, less every counted payment; otherwise BillTap's side less the counted email payments BillTap does not hold; never below 0.
- Unchanged: a balance above $0.00, a closed cycle, a cycle with no balance; `basis`, `owedCents`, `countedPayments`, `flaggedPayments`, `totalsCents`; the settled test (remaining 0 and nothing flagged). A bill that varies, or an `owedCents` of $0.00, with no expected amount above $0.00. No record, change kind, stored field, version, rule or card (for C12b, see its entry).
- Newly allowed: a cycle with a $0.00 balance reads settled after one of its payments fails, when the payments that stand cover its amount. A $0.00 statement read after such a failure closes its own cycle.
- Relies on: `billtapSide`; the expected amount; which payments count; the pairing of an email payment with BillTap's own.
- Must keep true: "A late failure notice for one payment never reopens a bill that another payment covers" (05 MN-04). "When an earlier payment is returned, a return dated after the statement adds its amount back" (03:161), up to what is not covered. "Arrival order never decides what happened to the money." 07's example with $20 past due.

## C12b. The cycle's amount is its newest own statement's that gives one (new for c14)

Comparison source for this entry: 9a63d7d. C12 above was covered by round c13; only this entry is new.

- Where: `src/engine/decide.ts`, `statementChanges`, `zeroStatementChanges`' own-cycle call, a new `givesFigure`; `src/engine/state.ts`, `apply_statement` and `move_cycle_state`; `src/engine/types.ts`, the `apply_statement` change; `src/records/records.ts`, `CycleState.expected` and `CycleState.minimumDue`.
- Before: an own statement writes its amount and minimum due only when it is not older than the cycle's balance or its stored own statement date. The last one read of one date wins. An own $0.00 replaces the amount and removes the user's.
- After: an own statement writes an amount above $0.00 when the stored one is $0.00 or absent; when its date is later (a readable date before none); or, for one date, when it is larger. The minimum due the same by date and size, on its own, $0.00 included. A statement with no usable amount never bars another's. An own $0.00 replaces no statement's amount, keeps the user's, and is written only with its balance or closure. A dated closure a statement made becomes its $0.00 balance when a late amount leaves the cycle owing. The own $0.00's closure is tested on the state that statement leaves.
- Stored: an optional `statementDate` (a civil date, or null for none readable) on each of the two figures, present only when it is not the cycle's `statementDate`. The change `apply_statement` gains an optional `figuresAsOf`. A figure that stays when the cycle's statement date changes, or when the cycle's state moves to another occurrence, takes the date it had.
- Unchanged: the conditions on which a statement's amount is usable; the cycle's statement date and the window it opens; a balance above $0.00 and when one is written; holds, cards and rules.
- Newly allowed: a proposal of `apply_statement` alone from a statement older than the cycle's stored one. A cycle with no balance takes an older statement's amount after a newer one gave none.
- Relies on: `sets`; `olderThanBalance`; no stored record of either kind yet (DF-01); S6's writer mirroring `applyChanges`.
- Must keep true: "Arrival order never decides what happened to the money." "Expected amount. The amount on a verified statement for this cycle." An older statement never settles, reopens or lowers what a newer one says is owed.

## C12c. What the biller showed the cycle to owe is kept (new for c15)

Comparison source for this entry: 9a63d7d. C12 and C12b above were covered by rounds c13 and c14; only this entry is new.

- Where: `src/engine/decide.ts`, the outcomes of a past-due notice (`R6.past_due.reopen`, `R6.open.alert`, `R6.not_contradicted`); `src/engine/state.ts` and `src/engine/types.ts`, one new change kind; `src/records/records.ts`, `CycleState`; `src/engine/canonical.ts`, the cycles' canonical form; `src/engine/combine.ts`, `cycleFacts` and the arm of `combineFacts` for a $0.00 balance; `src/app/types.ts`, `EmailCycleView`.
- Before: a past-due notice sets the cycle's one balance, or nothing when it is not contradicted or is older than the balance. A newer balance replaces it, and nothing else on the cycle records it.
- After: every past-due notice above $0.00 with a readable date that one of those three rules decides also adds its amount and date to a set on the cycle, once. Under C12's rule, a $0.00 balance never leaves less owed than 07 step 5 gives on any figure in that set. A dated closure a statement made becomes its $0.00 balance when a notice read late leaves the cycle owing. (Amended after gate 234.) A notice whose figure raises what the cycle owes contradicts it: `R6.past_due.reopen` on a cycle read as paid, `R6.open.alert` on one that owes, with the card and event they have today. It moves no balance a newer figure or later payments already answer. (After gate 235.) A figure dated after the $0.00 is the cycle's balance in its place. (After closing reviews C27 and C29.) An older notice does not displace that figure. A dated statement closure becomes its $0.00 balance once a payment it reflected has ended after its date, at the Correct outcome and when a $0.00 statement is read; the cycle stays settled while the other payments cover it. A statement that does so, by a $0.00 kept on a cycle or an amount read late, adds `payment_reopened`, high.
- Stored: an optional set of (amount, date) on `CycleState`, carried by a move to another occurrence. One new change kind that adds to it. A required list on `EmailCycleFacts` and `EmailCycleView`.
- Unchanged: the rules and their order; the cards, events and balances of a notice that contradicts today; a notice whose figure raises nothing; which notices ask; a cycle with no balance, or a balance above $0.00.
- Newly allowed: a proposal with the outcome "ignore" that carries a change to the cycle.
- Relies on: the rule that decided the notice; `statementDateOf`; which payments count; no stored record yet (DF-01); S6's writer mirroring `applyChanges`.
- Must keep true: "A past-due amount on a verified statement is a claim about the remaining balance for that account on the statement date" (03:161). "Processing the same statement again changes nothing." "Weaker evidence may warn or ask ... but it never changes the bill on its own." 07's example.

## C12d. A closure stands only while no payment it reflected has ended since (new for c16; from closing review C29)

- Where: `correctionOutcome` and `zeroStatementChanges` (`src/engine/decide.ts`); one new reader beside step 5's add-back list (`src/engine/combine.ts`).
- Before: the outcome Correct leaves a dated statement closure in place; a $0.00 statement closes a cycle whenever nothing is owed.
- After: (C12c's note above, in full.) When Correct ends a payment that took effect on or before the closure's date and ended after it, the decision also turns the closure into the $0.00 balance of its date (`clear_closure`, `set_balance_assertion` 0). A $0.00 statement read on a cycle where such a payment has already ended writes the $0.00 balance and `end_hold`, and no closure, though nothing is owed.
- New outputs: those change lists; a cycle that is settled, not closed, on basis `balance`.
- Must remain: outcome, card and effects of both; closures with no such payment.

## C12e. A cycle never owes less than a figure the biller showed still leaves (c16; amended for c17 after gate 248; from closing review C30; answers X60 and X56 (a)'s low form)

- Where: the end of the balance step in `combineFacts` and `cycleFacts` (`src/engine/combine.ts`); `statementChanges`, `belowShown` with its two readers `pastDueFacts` and `pastDueChanges` (`src/engine/decide.ts`); `apply_statement`, `move_cycle_state` and one new case in `applyChanges` (`src/engine/state.ts`); `src/engine/canonical.ts`; `holdsEmailState` (`src/engine/displace.ts`); `Change` (`src/engine/types.ts`); `CycleState` (`src/records/records.ts`).
- Before (C12 to C12c, unbuilt): a shown figure takes the balance's place only when the balance kept is $0.00 and the figure is newer. The figures shown are past-due notices' only. A cycle with no balance owes its expected amount, the newest own statement's, less every standing payment.
- After, reading: whatever the balance step gave, a cycle owes no less than step 5 on each figure shown that is not older than the balance it keeps (each figure, where it keeps none). It only raises. Basis `balance` where a figure decides.
- After, the figures shown (`figuresShown` on the facts and the view, filled by one function of that name; the stored `shownOwed` holds the notices alone): every amount and date the cycle's own dated statements gave, marked `own`, and the notices' set, but for notices older than the newest own statement after the first. While an amount the user gave stands (`settledAmount`, basis `user`), the own statements are left out.
- After, what the own statements give the floor: what the newest one leaves. From the first, every standing payment comes off. Each later one has taken in, of the payments dated by its date and not yet taken in, the set whose sum brings the amount before it (plus what had been taken in and failed between the two) nearest to its own, never below $0.00; of two sums as near, the larger, but where that sum pays more than the amount before, payments that come to exactly the statement's amount are left out if the rest still cover it; of one sum, the earliest payments. Those no longer come off and are added back if they fail later; the rest come off.
- After, under a $0.00 (closing review C31): the cycle's amount, where a dated own statement gave it, is worked as step 5 on that statement's date, not less every standing payment; but every payment of exactly that amount in the five days up to that date counts as made after it where BillTap's amount for the bill equals it (not marked as varying, `owedCents` the same). A payment the own statements show was taken in is not so counted. Where BillTap's amount is not the statement's, a payment dated in the five days after the statement counts as in it already. An undated statement amount is known only where BillTap has the same; otherwise the amount is not known. The user's and BillTap's amounts stay less every counted payment.
- After, notices: one that another notice's figure ranks above (later date, or larger on one date) moves no balance and is only noted.
- New stored data: optional `CycleState.ownStated`, a set of (amount, date) of the own dated statements' amounts. Absent while `expected` and its date tell the same. A $0.00 stays only as the earliest. Moved and joined like `shownOwed`; sorted, without repeats, by the canonical form.
- New change kind: `note_stated` {occurrence, amountCents, statementDate}, written by an own dated statement whose amount is not taken as `expected`, when it adds to the set. `apply_statement` with `expected` keeps the set itself. Where it leaves a closed cycle owing, the closure becomes its $0.00 balance, as for a late amount.
- New output: `payment_reopened`, high, when an own statement that is not the cycle's first takes it from paid to owing.
- New inputs that change: an own statement older than another writes a change where it wrote none; a cycle with no balance can have basis `balance`; `R6.failed.reopen` or `R6.open.alert` in place of `R6.failed.correct` where a figure is still owed.
- Must remain: an ignored notice changes nothing that is owed; the amount's order (C12b); the first own statement read by step 4; every single-statement cycle's change list and stored record; replay.

## C13. A receipt that fits a failed payment does not confirm a scheduled one by its amount alone (new for c17; X28)

- Where: `resolveReceived` (`src/engine/owner.ts`).
- Before: number ties of stored attempts; then live and undone amount ties; then failed attempts and reported failures; then the user's entries. One live amount tie to a scheduled or assumed payment confirms it, whatever failed payment also fits. A reported failure that carries the receipt's number is read only after the amount ties.
- After: a receipt whose number a reported failure carries, and no stored attempt does, goes straight to the failures. One live amount tie to a scheduled or assumed payment, where a failed or cancelled attempt, a reported failure or a failed entry of the user's fits too by today's tests, resolves with relation `failed_after`, naming the scheduled attempt and then the failed ones, with failed entries in `paymentIds`, on the scheduled payment's cycle.
- New outputs: `R9.ask` and the card `receipt_after_return` naming a scheduled attempt, where `R9.same_payment` confirmed it; `R9.kept_as_evidence` where a live amount tie took the receipt.
- Must remain: no new relation, rule, card kind or stored shape; ties by a stored attempt's number; an accepted live payment's receipt; C5's collection; C10d's and C10e's results.
