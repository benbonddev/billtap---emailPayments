# Change set: eighteenth impact round candidate

**Only C12 is new for c18.** Its comparison source is 9a63d7d, where C1 to C11 are built. C13, after it, was covered by round c17 and is unchanged. Everything before C12 is history.

C10a-2 and C10d were new for c12. Comparison source for both: baa5d7c9a2d40520cb320217923307745d285579, where every other entry is built. The earlier entries are retained as history. C10c, the as-paid reading c11 covered, is withdrawn (OWNER-2026-12-23.md); C10a's entry below is amended by C10a-2.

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

## C12. What a cycle owes is worked under every reading its own statements allow; two figures ask (new for c18; replaces C12 to C12e, none of them built)

Comparison source for this entry: 9a63d7d, where C1 to C11 are built. Only this entry is new.

- Where: a new `src/engine/balance.ts`; `src/engine/combine.ts`, `combineFacts`, `cycleFacts`, one new reader beside step 5's add-back list; `src/engine/decide.ts`, `statementChanges`, `zeroStatementChanges`' own-cycle call, the outcomes of a past-due notice (`R6.past_due.reopen`, `R6.open.alert`, `R6.not_contradicted`), `pastDueFacts`, `pastDueChanges`, `correctionOutcome`, and `olderThanBalance`, one step after a proposal is built; `src/engine/state.ts`, `apply_statement`, `move_cycle_state`, three new change kinds; `src/engine/canonical.ts`; `src/engine/displace.ts`, `holdsEmailState`; `src/engine/types.ts`, `Change` and `CombinedCycle`; `src/engine/index.ts`; `EmailCycleFacts` in `src/engine/combine.ts`; `src/app/types.ts`, `EmailCycleView` and `CardAction`; `src/records/records.ts`, `CycleState`, `CARD_KINDS`, `CARD_ACTION_KINDS`.

**(a) What is owed.**
- Before: on a cycle that rests on a balance, the balance, plus each payment that took effect by its date and failed after it, less each counted payment after it, never below 0. With no balance, the expected amount (the last own statement's read that was not older than the balance) less every counted payment, or BillTap's side less the email payments it does not hold.
- After: one or two figures. The cycle's own dated statements, and the $0.00 it keeps, are read in date order: of one date the larger amount alone, after a $0.00 of that date. A statement that prints only a due date is placed by the day its email was sent. The first is the bill, unless BillTap's amount, less payments, gives it to the cent; then it is what is left, and where one of those payments is dated after it, both are read. A later statement that what was owed, less payments dated more than five days before it and some choice of those within five days either way (the fifth day included), equals to the cent changes nothing, and one reading that accounts for it is enough. Any other later one stands by itself, with each payment near it in it or not, but one of its own date or after it and exactly its amount pays it; or it is read as posted before some earlier payment, or as counting one recorded more than five days after it, where that gives it to the cent; and a payment it surely counts that came back in the five days after it may have been back already. A payment dated on or after the day another came back is in no figure older than that return. A $0.00 counts payments dated by it, and one dated up to five days after it where it needs it; it drops a reading that still leaves something owed when another does not, and keeps what was paid beyond the bill as a credit. While the cycle rests on a $0.00, the readings also include what a figure may count with nothing to show for it. Each reading leaves its amount, plus the payments in it that ended after its date, less the payments not in it that stand.
- After, where no own dated statement gives an amount: BillTap's amount for a bill not marked as varying. Where nothing gives one, under a $0.00: at least the largest payment the cycle took by that $0.00 or up to five days after it, one that has ended and the user's own entries included; at most all of them that stood on its date.
- After, with an answer of the user's. $0.00 is read like a statement's $0.00 of that day, after everything BillTap had read for that day or before. Above $0.00, only it and what is dated after it are read, in the same way. Payments dated before its day are in it, and those of its day that BillTap counted then. One told of afterwards, of that day or up to five days later, pays it where it is exactly the amount, and otherwise may be in it. A payment BillTap counted then that came back that day, and a statement or notice of that day it had not read, may have come before or after the answer: both.
- After, bounds: under a $0.00, no less than an older past-due notice still leaves once it is read through that $0.00. The figure is no longer held to today's where it is higher: a payment dated just after the $0.00 may be in it. Always, no less than a past-due notice not older than the balance the cycle keeps still leaves. No notice lowers anything.
- New output: optional `CombinedCycle.atLeastCents`, there only when the lowest figure is below the highest. `remainingCents` is the highest. A figure between the two is not given: the user enters what the biller shows. `settled` is `remainingCents` of 0 and nothing flagged, as today.
- Unchanged: a closed cycle; which payments count; the pairing of an email payment with BillTap's own, and how `owedCents`, `countedPayments`, `flaggedPayments` and `totalsCents` are worked from them.
- One change to which payments count, DD-30 (4): a link to an entry that no occurrence in the host read lists is read as no link. An accepted email payment whose entry is gone counts again, in `countedPayments` and the totals too, where as built neither side counted. A failed one is added back under a $0.00 (X61).

**(b) What is kept.**
- `CycleState` gains `shownOwed`, a set of (amount, date): each past-due amount above $0.00 with a readable date on a past-due claim one of the three rules decided, whatever became of it; and `ownStated`, a set of (amount, date or none): what each own statement gave, each $0.00 included, present once `expected` and its date do not tell the same set: a second statement, a $0.00 beside an amount, an undated amount beside a dated one. A cycle whose one own statement gave the amount it holds has none. Change kinds `note_owed` and `note_stated`. A move joins them; the moved cycle's other fields replace the target's, as today (X62). The canonical form sorts them and drops repeats.
- `expected` and `minimumDue` gain an optional `statementDate` (null for none readable), present when it is not the cycle's; `apply_statement` gains an optional `figuresAsOf`.
- `DecideInput.observation` gains the optional `sentOn`, the day the email was sent in the home zone; the stored context keeps it and replay hands it back. It is read only for an own statement with no statement date: its amounts carry it (`apply_statement.figuresAsOf`, `note_stated.statementDate`). Without it such a statement's changes are as built. No window, balance or earlier cycle reads it.
- The amount stored is the newest own statement's that gives one above $0.00, of one date the larger, whichever is read first. An own $0.00 replaces no statement's amount and keeps the user's. The minimum due by the same order, on its own.
- `CycleState` gains the optional `answered` (amount, day, the names of the payments counted then, the amounts of that day read by then), written only by `answer_balance`, moved with the cycle (`MOVED_FIELDS`, `holdsEmailState`). `EmailCycleFacts` and `EmailCycleView` gain it, optional, as stored.
- `EmailCycleFacts` and `EmailCycleView` gain the required `amountKind` and `figuresShown` (each amount, its date where readable, `own` for the cycle's own statements).

**(c) Closures and notices.**
- A dated statement closure becomes its $0.00 balance once a payment dated by it, or up to five days after it, has ended after its date (at Correct, and when a $0.00 statement is read), or when a late amount or notice leaves the cycle owing. The own $0.00's closure is tested on the state that statement leaves.
- A notice's fact `contradicts` is true when its figure raises `remainingCents`. One that a shown figure ranks above, by later date and then by larger amount on one date, moves no balance.
- A statement that takes a paid cycle to owing adds `payment_reopened`, high; not a first amount on its own cycle.

**(d) The question.**
- New: after any proposal that changes a cycle of the bill, if the cycle has two figures and either differs from before (or it had one), one card for that cycle of the new kind `balance_check`, with the new action kind `balance_is` beside `still_paid` and `not_yet`, the two figures in its wording, and the payment that came back when a failure, return or cancellation caused it. A card for the same cycle replaces the one before it. A second reason, `balance_unconfirmed`, after the rule's own.
- When the lower figure is $0.00: `payment_failed`, high, in place of `payment_reopened` for a payment that came back; for any other claim `payment_needs_review`, medium, in place of `payment_reopened` where that would have been raised for the cycle, else added. Above $0.00 the effects are those the higher figure gives.
- Any other claim that leaves the lower figure at $0.00, a receipt or a notice included, is treated like a statement. A change made in BillTap raises no event.
- The outcome, the rule and the changes are those the higher figure gives. The payment is marked failed and its allocation reversed whatever the figures are.
- New exports: `balanceQuestion(billId, occurrence, before, after)`, the card or none, from the two combined states alone; `balanceAnswer(occurrence, amount, date, state)`, the one change an answer writes, the new kind `answer_balance`: it lifts a closure, sets the balance to that amount and date, and stores `answered`. `still_paid` answers with $0.00, `balance_is` with the amount entered, each as of the day of the answer; `not_yet` writes nothing. A statement or notice dated later moves the balance as today, and a statement is read against the answer; one dated by the answer's day does not, that day's included.

- Newly allowed: a decision with an unsettled cycle whose `atLeastCents` is 0; the outcome "ignore" with a change to the cycle; an own statement older than another that writes a change; a balance written by the user's answer and not by a statement; a decision with two reasons.
- Relies on: which payments count; `statementDateOf`; `sets` (which statement amounts qualify); BillTap's `owedCents` and `amount.kind`; the host read listing every entry of the occurrences it names; no stored record of these kinds yet (DF-01); S6's writer mirroring `applyChanges`; no built reader of `CombinedCycle` outside `src/engine`.
- Must keep true: "A late failure notice for one payment never reopens a bill that another payment covers" (05 MN-04). "Arrival order never decides what happened to the money" (03:21). "A past-due email never closes a bill" (05 MN-01). "Processing the same statement again changes nothing" (03:161). "When rules cannot decide, BillTap asks a one-tap question. It never guesses." (00). 07's example with $20 past due. Replay: each decision gives the same outcome, rule, facts, cards and changes from its stored form. Every single-statement cycle's change list and stored record.

## C13. A receipt that fits a failed payment does not confirm a scheduled one by its amount alone (new for c17; X28)

- Where: `resolveReceived` (`src/engine/owner.ts`).
- Before: number ties of stored attempts; then live and undone amount ties; then failed attempts and reported failures; then the user's entries. One live amount tie to a scheduled or assumed payment confirms it, whatever failed payment also fits. A reported failure that carries the receipt's number is read only after the amount ties.
- After: a receipt whose number a reported failure carries, and no stored attempt does, goes straight to the failures. One live amount tie to a scheduled or assumed payment, where a failed or cancelled attempt, a reported failure or a failed entry of the user's fits too by today's tests, resolves with relation `failed_after`, naming the scheduled attempt and then the failed ones, with failed entries in `paymentIds`, on the scheduled payment's cycle.
- New outputs: `R9.ask` and the card `receipt_after_return` naming a scheduled attempt, where `R9.same_payment` confirmed it; `R9.kept_as_evidence` where a live amount tie took the receipt.
- Must remain: no new relation, rule, card kind or stored shape; ties by a stored attempt's number; an accepted live payment's receipt; C5's collection; C10d's and C10e's results.

**After c18 (gates 261 to 265), for the next round, c19:** the input `observation.sentOn` and its place in the stored context; a sent-dated return after an own statement going to Reconcile (`R6.date_unknown`); the stored field `answered`, its change kind, `olderThanBalance` on an answer's own day, the bound that is gone under a $0.00, and the wider closure rule. Everything else in C12 was in c18's scope or is arithmetic inside `balance.ts`.

**After gate 265 (DC-15, and the owner's standard for what may stay a limit), also for c19:**
- *A stored field and a change kind.* `CycleState.credits`, a list of `{on, amountCents?, number?, shared?, answered?}`; `note_credit`, written by every verified credit or refund, whatever its rule decides (`R4.credit.ask`, `R4.credit.ignore`), on the cycle its decision names. Where two bills could own it, on the home cycle of each, marked `shared`: a decision with no owner (`occurrence` null) then carries changes to two bills, and may carry `balance_check` for either. The user's answer to a refund's card writes it again with `answered`. It moves and joins with a replaced occurrence. Before: such a decision wrote nothing.
- *Two inputs of the combined view.* The optional `refunds` and `laterWords` in `EmailCycleFacts` and `EmailCycleView`: what an email said was sent back, with the money that may have gone from this cycle to another or come from one (rule 14), and the days on which another of the bill's months may have taken what was paid beyond this one (rule 13, DC-16; each `{on, exact?}`, no amounts). `cycleFacts` works both out from the bill's cycles. For the days it reads, of every other month the host lists: the dates of its statements and notices (`statementDate`, `ownStated`, `shownOwed`, `minimumDue`), its $0.00 and `answered`, its payments' own days, an attempt's `noticeSentAt`, `closedBy`, `closedRedacted` and `openRedacted`, the host's `state` where it holds no payment and `deferred`, and its due date; and `replaces`, to leave out an occurrence that another replaces. So what a cycle owes can now depend on another cycle's statements, payments and $0.00 and on a credit noted on any cycle of the bill, and a decision about one cycle can raise the question on an earlier one.
- *A closure can fall in any decision about the bill* (`closuresThatFall`, new export): a cycle that a dated $0.00 closed goes back to that $0.00 as its balance where it now leaves something owed. As built only a return or a statement of its own lifted one.
- *A second statement of a month* that repeats its amount can ask, where an earlier month's past due fell without a payment of its own; as built it changed nothing.
- *A statement after a refund* can take a cycle from paid to owing (`payment_reopened`, high), where as built the same amount again changed nothing.
- *New outputs.* A credit's decision, and a next statement's, can carry `balance_check`; on a credit's it replaces `refund_matches`. `R4.credit.ignore` can carry a card.
- *A return after a refund* that was `R6.failed.correct` can be `R6.failed.reopen` with the question.
- *A first statement read after a payment* can ask, where as built it read the payment as made toward it; one of BillTap's own amount only where the payment is more than five days older. *A past-due notice* counts a payment dated up to five days after it where the statement before it accounts for its amount so. *An own $0.00 with no printed date* closes as of `observation.sentOn`, so `R6.date_unknown` is no longer reached through it.
- *An entry of the user's* that is just like a payment that came back leaves two figures whatever was read for the cycle (rule 10); as built it covered the bill, which S-78-T's K-missing pins.
- *Must keep true:* a credit or refund never changes a bill by itself (MN-13); it never proves or undoes a payment (03:114); ROLE-14's question where nothing came back; the same question for the same emails in any order.
- *More returns ask* (DC-16): a payment of a month paid beyond its bill that comes back after another month's statement, notice, answer, close, payment or scheduled payment, or a later month's due date, is `R6.failed.reopen` with `balance_check`, where the form before said `R6.failed.correct`, and as built it was owed whole. S6's reminder stays on for them.
- *`otherMonthsOwe`* (new export; the cycle, the state, today): what the bill's other months owe, or that nothing says, for the card's wording and its one check on an entered amount. No stored field.

**The scope of round c19.** The entries under "After c18" and "After gate 265" above, and what they do to the rest of C12. Everything else in C1 to C13 is built, was covered by an earlier round, or is arithmetic inside `balance.ts`. Two directions the owner asked for by name (DC-17, his fifth point):
- *Two figures are now common, and can arise late.* A month that was settled can come to have two figures through an email about another month, a refund, a skip, an answer, or the user's own entry or undo, long after its own last email. While it has them, `remainingCents` is the higher figure and `settled` is false. So whatever reads a cycle as open or settled, or adds up what is owed, now meets a month that was settled before and may owe nothing: the reminder and its hold and backup time, which month a receipt or a scheduled payment is placed on, the partial payment's card, a statement's settling of earlier months, coverage, displacement, replay, the application's contracts, and the figures that BillTap's own views, budget, paycheck, debt and forecast take from them.
- *What an answer or a later email then does* to the same readers: the month settles again, or owes a lower amount; a card is replaced or withdrawn; a reminder stops.

**Answers to the mission writer's eleven points (c19).**
1. `sentOn` is read for an own statement with no printed date, and nowhere else: it dates that statement's amounts, and closes the cycle as of that day where it says $0.00. The sentence in C12(b) that nothing else reads it holds for windows and for balances above $0.00; other months read the dates kept for this one, this among them.
2. A credit or refund that comes alone changes no figure (MN-13). It counts only beside a payment that came back, a statement that shows it, or an answer.
3. The question is worked out for every month of the bill in the read; one card for each month whose two figures are new. The outcome, rule and occurrence stay those of the email.
4. After a change made in BillTap S6 applies `closuresThatFall` and then asks `balanceQuestion` (B3). No event is raised.
5. `CycleState.answered` is the user's answer to `balance_check`, written by `answer_balance`. `credits[].answered` is the answer to a refund's own card, written by `note_credit`. Where `balance_check` takes that card's place, only the first is written.
6. `closuresThatFall` is the one rule for a dated $0.00 closure and takes in C12(c)'s. A closure with no date (a skip, removed details, an unreadable one) never falls by it.
7. The bound is a cap: under a $0.00 the figure was held to what today's rule gives. It is gone.
8. A cycle with one statement and nothing else keeps its change list and record, but for a statement with no printed date (below), one read after a payment, and a credit's note.
9. `R6.date_unknown`: a return dated only by its email's day that falls after a balance's date, or more than five days after an own statement that may count the payment and that nothing accounts for; or a closure with no day at all.
10. The rules are APPROACH.md's; `exact` marks a day on which money must have been there, with no five-day allowance. S-78-T's K-missing changes by a supplement.
11. A statement read again is known by its date and amount, not by its email.

**Added by round c19.**
- An own statement that gives the amount before once more, and prints a statement date, can leave two figures: each payment dated before it and not yet counted may be in it or not. As built, and in the form before, it changed nothing. One that prints none stays a reminder.
- `ownStated` entries, `EmailCycleFacts.figuresShown` and `EmailCycleView.figuresShown` gain the optional `sent: true`; `apply_statement` gains `figuresSent`, `note_stated` gains `sent`. A cycle whose only statement printed no date keeps an `ownStated` of one, where its email's day is given.
- S6's read of a bill lists every month from the oldest that is open, was closed with no day kept, or is known to the email store, and the month before it, through the bill's next cycle from today (as widened after closing reviews C32 and C34).
- *After closing review C32:* `figuresShown` keeps its shape. A statement that accounts for all but a payment made before it can now ask, where as built it read paid. An undated amount shown before the last one asks, where as built it changed nothing on a paid bill and the form before stated it as owed.
- *After closing review C33:* an undated amount shown before never settles a question or lowers a figure; as built it moved nothing on a paid bill, and the form before could drop the higher figure on it. A figure that nothing accounts for counts a payment whose return the figure before may have held. `EmailCycleFacts.refunds` and `EmailCycleView.refunds` gain the optional `shown: true` and `endedOn`, on moved money only (rule 14): a past-due notice about an older month, or its own statement, can now leave two figures on a later month, and a return on the later month two on the older one. One email can so carry a card for another month of the bill, as c19 already allows. No stored field, change kind, outcome or event is new.
- *After closing review C34:* a payment of a statement's own day is read both ways where that statement shows an older month clear that nothing on record paid, on a first statement, on a changed one and on the same amount again; the form before took it as made for the statement. An older month's unexplained fall also counts where this month has only a $0.00: a return after it can ask, where the form before said that the other payment covers the bill. A refund told before a reminder, or an unpaid month that was skipped, makes a third outcome of that reminder: two figures, where the form before changed nothing. `EmailCycleFacts.refunds` and `EmailCycleView.refunds` gain the optional `older: true`, on moved money only. A payment that a month's own statement takes as made for it now explains that month's later $0.00, so rule 14 asks less often than the form before about the month after it. Nothing stored changes.
- *After closing review C35:* `CycleState.answered`, `EmailCycleFacts.answered`, `EmailCycleView.answered` and the change `answer_balance` gain `least` and `most`, what BillTap had the cycle owing at least and at most when the user answered; each stored only where the answer is below it. An answer about one month can leave another month of the bill with two figures, with a card of its own: the month its extra had gone to, or a later month whose payment may have paid it. The form before said that the other month was paid. An answer is followed by `closuresThatFall`, as a change made in BillTap is (B3): a month that a $0.00 closed can open again by an answer about another. A skip of a month that a dated past-due figure had shown as owing makes the month after it ask; the form before said paid. The card asks for everything the biller shows but the months it names.
- *Found by the designer's accounts after that:* an open question that a later bill settles, or that the user ends by skipping the month, now leaves the month whose payment may have settled it with two figures; the form before said paid. So a skip can open another month of the bill, and is followed by `closuresThatFall` like an answer. A month can ask after a refund and a returned payment on the month before it, where its own payment came by the day of its first statement; more questions, few (`paid-twice`: 5 in 20,000). Worked out when read, from facts already stored; nothing stored changes.
- *After closing review C36:* no rule changes. The text says that money carried in from more than one month is read together, all or none, as the trial does. X65 to X72 are stated as known defects with an owed repair (DC-18), in one table that a program made (`every-kind-of-email`).
- *After closing review C38:* a mere reminder is no "newer own amount", so it leaves no past-due notice out (`combineCycle`, not `figuresShown`, works that out); rule 14, "What was left over came back": what else was left over is taken at its least. Row (71). Outside the engine: `context/release-blockers.json`, `scripts/release-gate.mjs` with its tests, and the script `release-gate` in `package.json` (D-019). They touch nothing that S3 builds.
- *After closing review C39:* rule 2, a payment dated on the statement's day or after it that accounts for it while another is left out, and a refund told after it or beside a payment left out (`explained`, `balance.ts`); rule 14, "What was left over came back", sets nothing else against what came back, and takes a returned payment from one fall only (`carriedInto`; `leftOver` has one meaning). One day: a mere reminder stands in place of no other statement (`combineCycle`), and a payment of a later statement's very day may be in it or not (`once`, `explained`, `next`; `onDay` is gone). Row C18-12 (72).
- *After closing review C40 (DC-20, D-020):* `ownStated` and `shownOwed` entries, `figuresShown`, `apply_statement`, `note_stated` and `note_owed` gain the optional `undated: true`, for an email that printed no date at all; `EmailCycleFacts` and `EmailCycleView` gain the optional `zeroAgainOf`, and `closed` its optional `asOf`. `combineCycle` works a month with and without each figure that such an email gave a second time, and gives two figures where they differ. Where as built a second $0.00, or the same past-due amount, replaced what came between, it can now ask. A payment left out of a later statement counts as left out whichever day it has. *After closing review C41:* a past-due amount with no date is read both ways also where an email gave an older month that amount before; as built it became the newer month's balance. *After closing review C42 (DC-21, D-021):* such a figure ends no doubt about another month and lifts no skip; a payment of a skipped month that came back leaves the next month in doubt, as a past-due figure does; and `EmailCycleView` gains `zeroAgainOf`, `again` and `undated` on a figure, `older` on a refund's entry, `laterWords` and the day of `closed`, with a check at compile time that it carries every field of `EmailCycleFacts`.
