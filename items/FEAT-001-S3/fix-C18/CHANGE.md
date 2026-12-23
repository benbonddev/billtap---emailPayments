# Change set: eleventh impact round candidate

Only C10c and C10d, the last entries, are new for c11. Comparison source for both: baa5d7c9a2d40520cb320217923307745d285579, where every other entry is built. The earlier entries are retained as history.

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

## C10c. The state a correction's reach is read from (new this round)

- Where: `src/engine/owner.ts`, `resolveCorrection`; a new pure derivation of `EngineState` used only there.
- Before: `resolveCorrection` reads the current state for three things that set how far a correction reaches. (1) The earlier-revision filter, `watchEnds(state, attempt)`. (2) The end date for went-out attempts and host entries on the amount route, `correctionWatchEnd` or `watchEndsFor`. (3) The occurrence key of a went-out attempt given to that end date, from its last-held allocation. Payments already failed or cancelled do not count in (1) and (2).
- After: those three reads use an *as-paid* state derived from the current one:
  - an attempt with lifecycle `failed` or `cancelled` whose source is not `scheduled` is read as `accepted` with no `endedOn`;
  - that attempt's allocations whose `reversedAt` equals the latest `reversedAt` among its allocations are read without `reversedAt`. Any `suspendedAt` or `mergedAt` stays, and allocations reversed earlier stay reversed;
  - an overlay with status `failed` is read as `confirmed` with no `failedOn`, keeping its amount and date;
  - every other record is read unchanged: withdrawn attempts, scheduled and ended-scheduled attempts, cycle records, balance assertions, closures, redaction flags, host rows, links.
  With no ended payment the as-paid state is the current state. The formulas of `windowOpens`, `watchEnds`, `watchEndsFor` and `correctionWatchEnd` do not change.
- Everything else in `resolveCorrection` reads the current state: the candidate pool, lifecycle classes, identifier matching, amounts and dates of the target, the explicit and inferred pairs that exclude a host entry, the returned occurrence and owner, the same-email relation, and the cycle given to a correction that ties to nothing. So do facts, rules, coverage, changes, cards, receipts, scheduled notices, credits, statements, displacement and the combined view.
- Newly allowed: a correction can tie by amount to a payment whose end date is later under the as-paid state than under the current one. Nothing is newly refused. Nothing new is stored or emitted.
- Relies on: ended attempts, reversed allocations and failed overlays keeping their amounts, dates and marks; one correction giving every allocation it reverses the same instant; later decisions carrying later instants.
- Must keep true: "Arrival order never decides what happened to the money." "The watch lasts until the later of the next cycle's window opening and 14 days after the mark, but never more than 35 days." "Failed is final." A correction ties by amount "when exactly one accepted payment fits".

## C10d. One end date for a correction and a payment, whichever is read first (new this round)

- Where: `src/engine/owner.ts`, `watchedAt`, read by `namesReceived` (a correction and a receipt in one email) and by the reported-failure branch of `resolveReceived` (a receipt read after a failure that tied to nothing).
- Before: `watchedAt` compares the correction's date with the ordinary end, `watchEndsFor`. `resolveCorrection` compares the same date with `correctionWatchEnd` when the claim is `failed` or `returned`, its `dateMeaning` is `payment` and its sender is current. So a stored payment is reached later than the same payment read from a receipt.
- After: `watchedAt` receives the correction claim, the receipt's amount and date, and picks the end by the same condition. It reads that end from the as-paid state of C10c with the receipt itself added as an accepted payment of its amount and date on the cycle it is assigned to. On a variable bill, when Auto would also write a settled amount from the usual range for this receipt, that amount is in the derived state too. The addition exists only for this comparison; nothing is created or stored. A cancellation, a sent-dated claim and every other date meaning keep the ordinary end. The cycle whose window bounds it is still the one the receipt's date is assigned to, read from the current state. The separate allowance for a failure dated up to 5 days before the receipt is unchanged.
- Newly allowed: between the ordinary and the correction end, a failure and a receipt in one email are read as one transfer (`R6.same_email`, and the receipt relates to the failed payment); a receipt read after such a reported failure relates to it instead of being recorded as a new payment. Nothing new is stored.
- Relies on: `reportedFailures` carrying the claim's kind, date and `dateMeaning`. The record does not name the sender's revision. The input contract is narrowed instead: a failure an earlier sender reported that tied to none of its own payments has no owner and is not supplied.
- Must keep true: "A failure is tied to a receipt by the watch-period rule a stored payment gets, so the order the two are read in decides nothing" (NOTES A23 (3)). "Arrival order never decides what happened to the money."
