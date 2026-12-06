# Plan 2 (fix) report: Group 3, owner resolution of a `received` claim (M10, M11, M12)

## Revisions, method, availability

- Repository read: `/home/claude/billtap---emailpayments-src` at `f91b06bc17197723cd85dcfa5470a7666c38262e` (`git rev-parse HEAD`). The working tree was clean and I did not touch it. Roots read: `src/` and `context/`.
- Reproductions ran only in a disposable copy, `/tmp/rq-g3/repo`: a tar copy without `.git`, `items` or `history`, then `npm ci`, then `npx jest`. Repro tests, result JSON and mutation scripts are in `/tmp/rq-g3/` (`out.json`, `out2.json`, `out3.json`, `mut.py`, `mut2.py`, `hold/zzRepro*.test.ts`). Histories were built with the `fixturesA.ts` helpers.
- Baseline in the copy: `npx jest src/engine` passes 26 suites and 417 tests.
- The three claim types are kept apart: **specified** (specs in `context/`), **built** (code at this revision, read or run), **available** (reachable from outside `src/engine`).
- **Available, for every mission:** nothing outside `src/engine` calls `decide`, `resolveOwner` or `resolveEvent`, or builds an `EngineState` or `DecideInput`. `src/app/` holds only `types.ts` ("Declarations only: the application layer ... is S6's", `src/app/types.ts:3-4`), and there is no `src/index.ts`. Everything below is built and test-exercised, and available to no consumer.
- **Corrections to the mission text:**
  - `EngineState.reportedFailures` is at `src/engine/types.ts:53-67` and `ReportedFailure` at `src/engine/types.ts:71-75`. `src/core/types.ts` is 52 lines and has no such type.
  - The labels A21, A30, A31, "cycle 9, P1" and "S3 notes" cite documents (`build/S3-REVIEW.md`, the S3 design notes) that are not in `src/` or `context/`. `grep -rE "A21|A30|A31|S3 notes" context` finds nothing. I did not read them. What I say about those labels is only what code comments and test titles say.

---

# M10 · A · path trace: owner resolution of a `received` claim

Reach: **observed** for the reproduced histories, **enumerated** for the steps of `resolveReceived` (all read), **derived** for the end-to-end chain.

## 10.1 Path in execution order

Event-level steps:

| # | Step | Where | What it does |
|---|---|---|---|
| E1 | `decide` orders units | `decide.ts:100-135`, `unitsOf :75-89`, `KIND_RANK owner.ts:68-70` | Resolves every event against the starting state (`:105-107`). Sorts units by 03's kind rank (statement 0, past_due 1, failed/returned 2, cancelled 3, received 4). Re-resolves each event at its first unit against the state earlier claims left (`:113-117`). Decides each unit with `decideUnit` and applies its changes before the next (`:121-123`). |
| E2 | `resolveEvent` | `owner.ts:131-141` | `candidatesOf`, then `resolveCandidate` per candidate. One resolved candidate gives `single`, several give `several`, none gives `none`. |
| E3 | `candidatesOf` | `owner.ts:80-105` | One candidate per interpretation with a binding view that is `active` or `broken` (`:77,:90`), is not ruled out by a differing biller-account suffix (`:92`) and has a host bill (`:93-94`). Sorted by (billId, bindingId, revision) (`:103`). Claims inside a candidate are **not** sorted. |
| E4 | `resolveCandidate` | `owner.ts:155-164`, `primaryClaim :112` | Primary claim is the one with the lowest `KIND_RANK`. A `received` claim is primary only when no statement, past-due, failure, return or cancellation shares its interpretation. Otherwise `refineUnit` (`decide.ts:490-503`) resolves it on its own via `resolveCandidateFor` (`owner.ts:167-175`). |
| E5 | `resolveReceived` | `owner.ts:386-529` | The steps below. |
| E6 | facts | `decide.ts:177-218`, `receivedFacts :244-262` | Builds `ReceivedFacts`: relation, owner count, uncertain, source, `matchAmount`. |
| E7 | `firstMatch` | `rules.ts` | The received rules, in order: `R9.same_payment` (:172), `R9.user_payment` (:177), `R9.kept_as_evidence` (:181, needs only `relation === 'failed_on_or_before'`), `R9.unverified_evidence` (:185), `R9.auto` (:191), `R9.ask` (:199), `R9.no_owner` (:202). The R1-R4 rows (:53-74) can pre-empt. |
| E8 | proposal | `decide.ts:573-628`, `autoChanges :711-758`, `askCard :760-825` | `ask` gives card `another_payment_email` for relations `same_payment`, `confirms_scheduled`, `user_payment_same` and `other_accepted`. It gives `receipt_differs` for `user_payment_differs` and `receipt_after_return` for `failed_after`, and otherwise decides by cycle count, early and match. `ignore` writes a change only for `R8.same_payment` and `R6.already_ended` (`:586-590`), so `R9.kept_as_evidence` writes nothing. |

Terms used in the steps below:
- `amount` is the claim's usd amount with meaning `paid` only (`:388`, `relate.ts:141`). With no such amount, steps 2, 3, 4 and the amount arm of 3b are skipped.
- `attempts` is the bill's attempts without `withdrawn`, sorted by (effectiveDate, id) (`:389`, `billAttempts :381-384`).
- A return and a failure both become lifecycle `failed` (`decide.ts:320`). A cancellation stays `cancelled`.
- "Undone or removed by the user" is lifecycle `withdrawn` with `withdrawnBy` `undo` or `remove` (`records.ts`, PaymentAttempt schema).

`resolveReceived` steps:

| Step | Lines | Inputs | What it matches | Zero / one / several | Ends resolution? |
|---|---|---|---|---|---|
| 0 undone or removed | `:423-433` | All attempts including `withdrawn`; claim number; `amount`; date | The first `withdrawn` attempt (either `withdrawnBy`) that has the same confirmation number (no amount or date test), **or** the same amount with no conflicting number (`relate.ts:119-122`, both set and different) within 5 days of the receipt | Zero: falls through. One or several: takes the first by (effectiveDate, id) with `.find`. Returns relation `other_accepted`, `attemptIds: [that one]`, owner `owner` on `occurrenceOfAttempt` (live allocation, else the latest, `relate.ts:94-99`) else `homeCycle` (:253-258). If no cycle is found it falls through. | Yes, when found |
| 1 confirmation number | `:434-443` | Claim number; non-withdrawn attempts | `named` is the first live attempt (not failed or cancelled) with that number, else the first numbered one | Zero: falls through. One or several live: the first by (date, id), no ask. Live plus ended: the live one. Only ended: that one. Step 1 tests no dates. | Yes, when named. Ended: `failedRelation(endedOn)` (`:418-419`: receipt date <= endedOn gives `failed_on_or_before`, else `failed_after`). Live: same amount gives `knownRelation` (`:421-422`, `confirms_scheduled` for scheduled or assumed, else `same_payment`), another amount gives `other_accepted` (`:441`). |
| 2 same-payment test on email payments | `:444-457` | `amount`; attempts `accepted` or `scheduled`; `samePaymentAsAttempt` (`relate.ts:125-139`): equal amount, no conflicting number, accepted within 5 days, scheduled or assumed from 2 days before through 5 banking days after | All that pass | Zero: falls through. One: `laterCycle` (`:450-451`, `:243-250`) may ask `other_accepted` naming a later cycle, else `at(a, knownRelation)`. **Several (`:454-457`): relation `other_accepted`, `attemptIds` all, so it asks and names all.** | Yes |
| 3 failed attempt by amount and date | `:458-462` | `amount`; attempts `failed` or `cancelled`; no conflicting number; within 5 days of the attempt date | The first such attempt | Zero: falls through. One or several: first by (date, id), no ask. | Yes |
| 3b reported failure with no attempt | `:464-479`, `reportedFailuresOf :307-313`, `watchedAt :328-331` | Claim number; `amount`; failure list = this candidate's claims, then the email's other events' claims for the bill, then `state.reportedFailures` for the bill, each filtered to failed, returned or cancelled | The first in that list order with the same number, **or** the same `anyAmount` with no number on both sides and (failure within the paid mark's watch period, **or** receipt 1 to 5 days after the failure) | Zero: falls through. One or several: the **first in supply order** (`.find`, no sort). Relation `failedRelation(f.effectiveDate)`, `attemptIds: []`, cycle from `assignReceipt` else `homeCycle`. | Yes |
| 4 the user's entries | `:480-515` | `amount`; every occurrence in due-date order; every entry in (paidOn, id) order (`relate.ts:48-62`); entry as the user's overlay corrected it (`entryNow :319-322`); `entryEnded :334-339` | Equal amount and corrected paidOn within 5 days, on any cycle, standing or ended | Zero: falls through. **Several (`:498-503`): `other_accepted`, `attemptIds: []`, `paymentIds` all, sorted, so it asks and names all.** One: ended gives a `failed_*` relation with `paymentId`; else `laterCycle` may ask; else `user_payment_same`. | Yes |
| 5 place by cycle | `:516-528`, `assignReceipt :538-551` | Open cycles and windows (`windowOpens relate.ts:74-92`), D+5 in `receiptCycle :215-221` | Oldest open cycle whose window opened. Several such: `cycles` (a two-cycles ask). None opened: a paid cycle whose window holds the date, else the oldest open (early), else the latest opened. | `heldPayment :348-360`: a cycle already holding a payment the receipt does not attach to gives `user_payment_differs` or `other_accepted`, else `new` | Ends |

Branch inside `at` (`:390-417`): a receipt confirming a scheduled payment counted on no cycle is placed by `assignReceipt` (`:395-405`). Otherwise it gets `confirmChecks` (`:372-379`).

State changes:
- Resolution itself is pure.
- `R9.same_payment` writes `attach_evidence`, plus `upgrade`, `allocate`, settlement and `end_hold` when confirming a scheduled or assumed payment, and the effect `payment_confirmed` (`decide.ts:714-735`).
- `R9.user_payment` writes `put_overlay confirmed` (`:736-743`).
- `R9.auto` writes `create_attempt`, `allocate` and a `payment_row` card (`:745-757`).
- `ask`, `R9.kept_as_evidence` and `R9.unverified_evidence` write no change (runs show `changes: []`).
- The decision's inputs are stored in `DecisionProposal.inputs` (`contextOf :964-1004`) and replayed by `replay.ts:25-61` with the same unsorted `reportedFailures` order.

## 10.2 Reproductions

Common frame: `bill-A`, fixed $100, monthly, occurrences due Nov 7 and Dec 7 (both open), verified $100 label receipt. In (a) the live attempt `att-live` (accepted, $100, Nov 4, number C123) has a live allocation to Nov 7. The undone attempt `att-undone` (`withdrawn`, `withdrawnBy: undo`, $100, Nov 1) has a reversed allocation to Nov 7. "Names" means `card.attempts`.

### (a) undone attempt, live attempt, receipt

| Case | Receipt | Undone attempt | Step | Rule | Relation / owner | Card; names |
|---|---|---|---|---|---|---|
| a0 base | Nov 4, C123 | no number, Nov 1 | 0 | `R9.ask` | `other_accepted`, `owner` Nov 7 | `another_payment_email`; `att-undone` only |
| a1 | Nov 4, C123 | number C999 | 1 (step 0 skipped on conflict) | `R9.same_payment` | `same_payment`, `existing_attempt att-live` | none; change `attach_evidence att-live` |
| a2 | Nov 4, C123 | number C123 | 0 (number arm) | `R9.ask` | `other_accepted` | `another_payment_email`; `att-undone` only (the live C123 attempt is not named) |
| a3 | Nov 4, no number | no number | 0 | `R9.ask` | `other_accepted` | `att-undone` |
| a3b | Nov 4, no number | C123 | 0 | `R9.ask` | `other_accepted` | `att-undone` |
| a3c | Nov 4, no number | C999 | 0 (no conflict, the claim has no number) | `R9.ask` | `other_accepted` | `att-undone` |
| a4 outside window | Nov 10, C123 | no number, Nov 1 (9 days) | 1 | `R9.same_payment` | `existing_attempt att-live` | none (step 1 tests no dates) |
| a4b | Nov 10, C123 | number C123, Nov 1 | 0 (number arm has no date test) | `R9.ask` | `other_accepted` | `att-undone` |
| a4c edge | Nov 6, C123 | no number, Nov 1 (5 days) | 0 | `R9.ask` | `other_accepted` | `att-undone` |
| a4d edge | Nov 7, C123 | no number, Nov 1 (6 days) | 1 | `R9.same_payment` | `existing_attempt att-live` | none |
| a4e | Nov 10, no number | no number, Nov 1 | step 0 off (9 days), step 2 off (6 days), step 5 and `heldPayment` | `R9.ask` | `other_accepted` | `another_payment_email`; `att-live` |
| a5 control | Nov 4, C123 | none | 1 | `R9.same_payment` | `existing_attempt att-live` | none |
| a6 | Nov 4, C123 | $90, no number | 1 | `R9.same_payment` | `existing_attempt att-live` | none |
| a7 | Nov 4, C123 | no number, no allocation | 0 (cycle by `homeCycle`) | `R9.ask` | `other_accepted` | `att-undone` |

Further probes, same frame:

| Probe | Setup | Result |
|---|---|---|
| p0a | Two withdrawn attempts both match (`att-z` Nov 2, `att-a` Nov 3) | Step 0 takes `att-z` (earlier date). `R9.ask`, card names only `att-z`. |
| p0b | Two withdrawn, same date, ids `att-b` and `att-a` | Takes `att-a` (id order). Names only it. |
| p6 | `withdrawnBy: remove` | Same as undo: `R9.ask`, names it. |
| p1a | Number C1 names a failed attempt (Nov 2) and a live one (Nov 4) | Live wins: `R9.same_payment` on `att-b`. |
| p1b | Number C1 names two live attempts (`att-b` Nov 2, `att-a` Nov 3) | `R9.same_payment` on `att-b` (first by date). No ask. |
| p1c / p1d | Number names only a failed attempt (ended Nov 3 / Nov 5), receipt Nov 4 | After the failure: `R9.ask`, `receipt_after_return` names `att-a`. On or before: `R9.kept_as_evidence`, no card. |
| p2a | No number, two accepted unnumbered $100 attempts within 5 days | `R9.ask`, `another_payment_email` names both. |
| p3a | No number, two failed attempts match by amount and date | Step 3 takes `att-b` (earlier date). `R9.ask`, `receipt_after_return` names only it. |
| p4a | Two user entries within 5 days (host lists p-2 first) | `R9.ask`, `payments: [p-1, p-2]`. |
| p4b | One accepted email payment and one entry both match | Step 2 decides: `R9.same_payment` on the email payment. The entry is never examined. |
| p4c | One failed attempt and one entry both match | Step 3 decides: `R9.kept_as_evidence`. The entry is never examined. |
| p4d | One undone attempt and one entry both match | Step 0 decides: `R9.ask`, names the undone attempt. The entry is not named. |

### (b) $100 receipt of Nov 10, two reported failures tied to no attempt

Frame: no attempts or entries. `reportedFailures` holds a `failed` $100 claim and a `returned` $100 claim for `bill-A`, with no numbers. Step 3b decides.
- Failed Nov 12 matches through `watchedAt`: receipt Nov 10 <= Nov 12 <= watch end Nov 24 (`watchEndsFor`: later of next window open Nov 16 and mark+14 = Nov 24, under the 35-day cap).
- Returned Nov 8 matches through the "receipt within 5 days after" arm.
- Relation is `failedRelation(f.effectiveDate)`.

| Case | `reportedFailures` order | Selected | Relation | Rule | Card | Changes |
|---|---|---|---|---|---|---|
| b1 | [failed Nov 12, returned Nov 8] | failed Nov 12 | `failed_on_or_before` | `R9.kept_as_evidence` (ignore) | none | none |
| b2 | [returned Nov 8, failed Nov 12] | returned Nov 8 | `failed_after` | `R9.ask` | `receipt_after_return`, `attempts: []`, no payments | none |
| b3 | only failed Nov 12 | it | `failed_on_or_before` | `R9.kept_as_evidence` | none | none |
| b4 | only returned Nov 8 | it | `failed_after` | `R9.ask` | `receipt_after_return` | none |
| b5 / b6 | both after (failed Nov 12, returned Nov 14), either order | first in list | `failed_on_or_before` | `R9.kept_as_evidence` | none | none |
| b7 / b8 | both before (failed Nov 8, returned Nov 6), either order | first in list | `failed_after` | `R9.ask` | `receipt_after_return` | none |
| b9 | failed Nov 10 and returned Nov 10 | first in list | `failed_on_or_before` | `R9.kept_as_evidence` | none | none |
| b10 control | none | n/a | `new` | `R9.auto` | `payment_row` | `create_attempt`, `allocate` |

- When the failures straddle the receipt date (b1 vs b2), supply order alone decides ignore versus ask.
- When both are on one side (b5-b8), order changes nothing observable.
- No card or decision names the failure used: `attempts: []`, no `payments`. `inputs.context.state.reportedFailures` lists all of them.
- Same-email variant (probe `zzRepro3`): a received claim with a failed Nov 12 and a returned Nov 8 as other events, or as claims of the same interpretation, gives the same dependence. Failed first gives `R9.kept_as_evidence`. Returned first gives `R9.ask` with `receipt_after_return`. So the order of `interpretations[].claims` and of `DecideInput.events` decides too (`owner.ts:309-310`, `candidatesOf :96-100`).

## 10.3 Tests that pin each step and step-order interaction

Method: I ran the suite against single-line mutations of `owner.ts` in the disposable copy (`/tmp/rq-g3/mut.py`, `mut2.py`; 33 mutations). A test pins a line if the mutation makes it fail. "Unpinned" means all 417 tests still passed.

| Behavior | Pinned by | Unpinned |
|---|---|---|
| Step 0 exists | `reviewCycle3.test.ts:80-92` (a number-bearing receipt; asserts only "not auto" and no `create_attempt`). It is the only test that fails when step 0 is removed. | The amount/date arm. The number arm alone. The `conflictingNumber` exclusion. The 5-day window (widening to 30 days passes). First versus last of several withdrawn. Step 0 running before step 1 (guarding step 0 off when a live attempt has the number passes). The rule and card that result. |
| Step 1 exists | `decideOutcomes.test.ts:720-731` (S-34 C), `reviewCycle12.test.ts:49-58` | Live preferred over ended (`:438`). First live among several live. The other-amount branch (`:441`; `reviewCycle1.test.ts:44-46` passes without it). |
| Step 2, one match | `decideOutcomes.test.ts:278-314` (S-05), `:588-606` (S-29 B) | The several-matches branch (`:454-457`). `laterCycle` in step 2 (`:450-451`). |
| Step 3 | `decideOutcomes.test.ts:693-718` (S-34 B) | Which of several failed attempts is taken. |
| Step 3b | `reviewCycle7.test.ts:36-46` (same-email claims), `:48-56` (state list) | List order. Each of the two matching arms alone. `reviewCycle9.test.ts:85-98` does not satisfy the 3b test and exercises the no-tie path. |
| Step 4 | `reviewCycle1.test.ts:95-107`, `reviewCycle2.test.ts:65-75`, `reviewCycle15.test.ts:87-111`, `reviewCycle16.test.ts:90-118`, `reviewCycle17.test.ts:86-103`, `decideOutcomes.test.ts:543-563` (S-27) | Sorting of entries within `tied` (`paymentIds` is sorted afterwards). |
| Step 5 `heldPayment` | S-29 A, S-30, S-31, S-61 C, `reviewCycle2.test.ts:26-61` | |
| Interactions (0 vs 1, 1 vs 2, 2 vs 4, 3 vs 4, 3b vs 4, 0 vs 4) | none found | All of them. Reproductions p4b, p4c, p4d and a0-a4 are the only observations. |

## 10.4 Contradictions, disconfirming checks, surprises

- The header comment `owner.ts:1-3` says "discovery order never matters (candidates are sorted before anything reads them)". Candidates, attempts, occurrences and entries are sorted. Claims inside a candidate, the email's other events and `reportedFailures` are not, and step 3b selects from them by list order.
- The step 0 comment (`:423`) says a different email about an undone payment asks. Observed: step 0 also fires for a receipt whose number names a **live** payment (a0, a2, a4b, a4c). The live attempt is then not matched, not named and not attached, and steps 1-4 never run.
- Step 0 treats `withdrawnBy: remove` like `undo` (p6). Spec 03:169 speaks of Undo.
- `R9.kept_as_evidence` needs only `relation === 'failed_on_or_before'`, with no trust check, and sits before `R9.unverified_evidence`. This is read from the rule, not reproduced for an unverified receipt.
- The selected reported failure, including its `observationId`, is not carried to the decision.

## 10.5 Specified, built, available

- **Specified:**
  - 03 "Same payment" (`03-Decisions-and-scheduling.md:28`).
  - 03:29, "Possible match ... Ask when it could belong to more than one payment".
  - 03:157, a later receipt tied to a failed payment.
  - 03:159, "Same day".
  - 03:21, "Arrival order never decides what happened to the money".
  - The spec states no order among steps 0-5, nothing about step 0, and no tie between a receipt and a failure that records no payment (step 3b).
- **Built:** 10.1 and 10.2.
- **Available:** nothing outside `src/engine`.

**Coverage (M10):**
- Source read in full: `owner.ts`, `relate.ts`, `rules.ts`, `facts.ts`, `replay.ts`, `decide.ts`, `src/records/records.ts`, `src/ports/host.ts`.
- Partially read: `state.ts` (1-60, 224), `combine.ts` (1-200, 280-310).
- Spec 03 lines 7-36 and 104-170.
- All 26 engine test files by title, about 14 by body.
- Runs: 14 + 13 + 4 reproduction cases, and 33 mutations.
- Not read: `combine.ts` 200-280 and the rest after 310, git history.

---

# M11 · B · contract: `reportedFailures`

Reach: **enumerated** for fields, producers and consumers in `src/` (every hit of the identifiers read). **Excluded** for producers in the specs (searches below). **Unresolved** for the S6 supplier, whose text is not in the roots.

## 11.1 Field table

| Where | Field | Type | Optional | Meaning |
|---|---|---|---|---|
| `types.ts:53-67` `EngineState` | `reportedFailures` | `readonly ReportedFailure[]` | Optional; absent means none (`:65`). `DecideInput extends EngineState`, so the input carries it too. | "Failures, returns and cancellations already read for the candidate bills, verified, that tied to no known payment (earlier decisions' claims; S6 supplies them while within 35 days of their effective date)" (`:61-64`) |
| `types.ts:71-75` | `billId` | `BillId` | Required | The bill the failure was read for. |
| | `claim` | `ClaimView` (`types.ts:36-39`: kind, amounts, effectiveDate, dateMeaning, identifiers, confirmationNumber?, scheduleId?, plainTextAgrees) | Required | The failure claim as read earlier. |
| | `observationId` | `string` | Required | The observation it came from. |

Not carried: an id of its own, a decision id or event key, a sent or observed time, a verdict, a binding id or revision, an ordering key. `kind` is not restricted by the type.

## 11.2 What a failure tied to no attempt is, and how it arises

- Type comment: a failure decided earlier that "tied to no known payment" (`types.ts:62,70`).
- In the engine, `resolveCorrection` reaches its last branch with `link: 'none'` on `homeCycle` (`owner.ts:698-700`) when all of these find nothing:
  - no attempt by number or schedule ID (`:623-628`);
  - no attempt by amount and date (`:630-649`);
  - no user entry (`:656-666`);
  - no same-email scheduled or received payment (`:690-697`).
- Rules then decide it: `R5.review`, `R6.failed.reconcile` (closed cycle), `R6.open.alert` (open cycle), `R6.not_contradicted`.
- A `link: 'none'` correction writes no change (`linkedCorrectionChanges decide.ts:345-350`), so the engine records nothing that would later tie it to a receipt.

## 11.3 Producers

- **In `src/` outside tests: none.**
  - `decide.ts:70` and `:1001` copy the list through.
  - `applyChanges` returns `{...state, ...}` (`state.ts:224`) and never adds to the list. A failure decided earlier in the same `decide` call reaches a receipt only as `cand.claims` or `cand.emailClaims`.
- `src/ports/host.ts`: nothing. `records.ts`: no record kind holds it, and `Decision.inputs` is `json` (`records.ts:151`).
- Tests: `reviewCycle7.test.ts:50` and `:127`, `reviewCycle9.test.ts:93`. All are single-element lists.
- **Specs or contracts for S6 or any supplier: none found.**
  - Searches: `grep -rniE "reportedFailure|reported failure|tied to no|supplies|35 days|arrival order|unmatched" context`, and `grep -rn "S6" context`.
  - `grep S6` hits only `CONTRACTS.md:62,153,156,157`, about core exports, record naming, identities and overlays.
  - 03:155-163 and 07:340 (watch read, at most 35 days back, includes closed cycles) are the nearest text. Neither names this list.
  - The only supply rule is the type comment (`types.ts:62-64`).
  - `CONTRACTS.md` has S1 and S2 sections only, with no S3 or S6 section.

## 11.4 Validation, order, uniqueness, identity

- Validators: none for `ReportedFailure`. `decodeDecisionInputs` (`replay.ts:79`) checks only `Array.isArray` when the key is present. There is no uniqueness, duplicate, id, 35-day age or verified-verdict check. "Verified" and "within 35 days" are comment-only obligations on the supplier.
- **Order: none specified or enforced.**
  - No spec, `CONTRACTS.md` or comment states one.
  - No code sorts the list (`decide.ts:269`, `:1001`, `owner.ts:311`).
  - Replay reads the stored order.
- Identity: none. Duplicates are not detected.

## 11.5 Consumers

| Consumer | Where | Selection among several | Fields that drive it |
|---|---|---|---|
| Received owner, step 3b | `owner.ts:307-313`, `:468-473` | **First in list order** (this candidate's claims, then the email's other claims, then state entries) that matches. No sort, no count, no ask (b1 vs b2). | Number equal to the receipt's. Or `anyAmount(f).amountCents` equal, no number on both sides, and (`watchedAt` using `f.effectiveDate`, or receipt in (f.effectiveDate, f.effectiveDate+5]). Then `failedRelation(reported.effectiveDate)` (`:477`) sets the relation. `kind` is used only by the filter. `dateMeaning`, `scheduleId`, `plainTextAgrees` and `observationId` are not read. |
| Scheduled "still current" | `decide.ts:269-271` | `.some` over this candidate's claims, the email's claims and these entries. Order-independent: any naming claim makes `current` false. | `kind` in cancelled, failed or returned. `namesScheduled` (`owner.ts:277-285`): same `scheduleId`, else same `confirmationNumber`, else (neither on both) same amount and `effectiveDate`. |
| Context capture | `decide.ts:1001` | Filter by `billId`, order kept. | `billId` |
| Replay decoder | `replay.ts:79` | none | Array type only. |

`ReportedFailure.observationId` has no reader in `src/`. The `.observationId` uses in `state.ts:101-118` belong to `Change`.

## 11.6 Specified, built, available

- **Specified:** the principle that arrival order does not decide the outcome (03:21) and the watch cap (03:155). The list, its fields, its order and the 35-day supply are not specified in the roots.
- **Built:** the type, the two consumers, and the unsorted `.find`.
- **Available:** no supplier exists, and no caller builds the list.

**Coverage (M11):**
- Grep of `ReportedFailure|reportedFailure|reported failure|tied to no` over `src`, `context`, `decisions` and top-level `*.md`.
- Read: `types.ts`, `replay.ts`, `decide.ts` 60-75, 264-277, 996-1004, `owner.ts` 277-313, 464-479, `state.ts` 1-60 and 224, `records.ts`, `host.ts`, `app/types.ts` 1-60, `CONTRACTS.md` (all), spec 03 (7-36, 104-170), spec 07:340, spec 05 scenarios 340-381 and 438-504.
- `items/`, `history/` and `decisions/` were not read (outside the roots).

---

# M12 · C · assumption: the two recorded rules

Reach: **enumerated** for owner-resolution paths (every `.find`, `.filter` and ask site in `owner.ts`). **Observed** for reproduced paths. **Unresolved** for the original text of A30, A31 and "cycle 9, P1".

## 12.1 Rule (1): several possible payments are asked about, not picked by order (cycle 16/17, A30, A31)

**Verdict: exists differently from a general rule.** It is built for two collections in two claim kinds, plus a stable-order convention elsewhere.

Where it is stated:
- Code comments:
  - `owner.ts:480-486` (step 4: "so no entry is ever chosen by the order the host lists cycles or payments in", citing "cycles 16, 17, A30, A31").
  - `owner.ts:715-717` (credit: "never one chosen by order ... A31").
  - `owner.ts:239-242` (`laterCycle`, cycle 15 A29).
  - `relate.ts:52-55` (`entriesInOrder`: one stable order so list order "never decides which payment a claim is about ... cycle 17, A31").
  - `decide.ts:764`.
- Tests:
  - `reviewCycle16.test.ts:90-118`: two entries, on two cycles and on one, ask with `payments` p-1 and p-2.
  - `reviewCycle17.test.ts:86-94`: a failed and a standing entry, asks naming both.
  - `reviewCycle17.test.ts:96-103`: host order is irrelevant.
  - `reviewCycle17.test.ts:131-159`: credits, same result in either order, and asks naming both entries.
- Specs: 03:29 ("Possible match ... Ask when it could belong to more than one payment") and 03:158 ("An ambiguous failure ... Reconcile asks which one"). They say "payment" generally, with nothing on order or on entries versus email payments. `CONTRACTS.md` is silent. A30 and A31 are not in the roots.

Scope as built:

| Claim kind / path | Collection | Several candidates handled by | Where | Pinned by |
|---|---|---|---|---|
| received, step 2 | email attempts, accepted or scheduled | **ask**, names all | `owner.ts:454-457` | not pinned (p2a reproduced) |
| received, step 4 | user entries, standing or ended, all cycles | **ask**, names all (`paymentIds` sorted) | `:498-503` | `reviewCycle16.test.ts:91-118`, `reviewCycle17.test.ts:86-94` |
| received, step 0 | withdrawn attempts | **first** by (date, id), names one | `:424` | not pinned |
| received, step 1 | attempts sharing a number | **first live**, else first | `:437-438` | not pinned |
| received, step 3 | failed or cancelled by amount and date | **first** by (date, id) | `:459` | not pinned |
| received, step 3b | reported failures | **first in supply order** | `:468` | not pinned |
| received, across steps | email payments vs entries vs failed vs withdrawn | The earlier step wins. A candidate in a later collection is never counted (p4b, p4c, p4d), so one email payment plus one entry is not "several". | step order | not pinned |
| credit | accepted attempts | **first** match | `:706-714` | not pinned; derived from code, not reproduced |
| credit | user entries | **ask**, names all, sorted | `:717-734` | `reviewCycle17.test.ts:131-159` |
| scheduled | attempts, then entries | **first**, no ask; stable order only | `:582-584`, `:591-601` | order invariance only (reviewCycle17 "re-grounded" describe) |
| failed, returned, cancelled | attempts plus entries | **ask** (`link: 'several'`, `R6.several`, Reconcile) | `:679-688` | `outcomeTable.test.ts:64,240` (comments); not mutated here |
| several candidate bills | bindings | ask with a bill picker (`two_bills`), or one Notice | `:138-139`, `decide.ts:663-692` | `decideOwners.test.ts` |
| several open cycles | cycles | ask which cycle (`two_cycles`) | `:545`, `:525` | `decideOutcomes.test.ts:245-256` |
| undone attempt | excluded from steps 1-3 (`:389`); only step 0 sees it | single pick, no multi-candidate ask | `:389`, `:424` | |

The recorded intent "never chosen by order" is built for receipts (user entries, and email payments in step 2), for credits (user entries) and for corrections. It is **not built** for receipt steps 0, 1, 3 and 3b, for credits against attempts, or for scheduled notices, which take the first by a stable order (by an unsorted order in step 3b). Whether the rule is meant to cover those is not stated in the roots.

## 12.2 Rule (2): an identifier naming a live and an ended payment names the live one (cycle 9, `owner.ts:436`)

**Verdict: exists as stated for the identifier paths, in the same words at two sites plus a third in different form. It does not cover undone attempts or two live payments.**

Implementing paths:
1. Received, step 1: `named = numbered.find(live) ?? numbered[0]` (`:437-438`). The ended branch applies only when no live attempt has the number (`:440`).
2. Failure, return or cancellation: `linked` is narrowed to the live ones when any exist (`:626-628`), but only for the number or schedule-ID selection (`:623-625`). The amount and date selection (`:630-649`) has no such preference.
3. Scheduled notice: `ended !== undefined && !liveNamed` (`:564-571`).

Same-kind paths that do not implement it:
- Step 0: a number naming an undone attempt and a live one resolves to the undone one (a2).
- Step 3, and the failure amount-and-date selection.
- Credit (`:706`): accepted attempts only.
- Two **live** attempts with one number: first by date, no ask (p1b).

Tests: `reviewCycle9.test.ts` contains **no** test of this rule. Its describes are a changed schedule (`:32`), a return and a payment not yet made (`:67`), a failure read before an earlier cycle's receipt (`:85`) and the user's corrected entry (`:101`). The nearest is `:60-65` (a cancellation naming `SCH-1`, with only one attempt). Removing the live preference at `owner.ts:438`, `:627` and `:565` each leaves 417 of 417 tests passing, so it is unpinned at all three sites. No test history has a live and an ended attempt sharing a number. Spec text: none states this rule.

## 12.3 Specs on number versus amount-and-date precedence, and on the undone attempt

From `03-Decisions-and-scheduling.md`:
- `:28` "Same payment | Same confirmation number; a receipt or 'posted' email and an accepted receipt for the same cycle and amount, with effective dates within 5 days; or a receipt and a scheduled or assumed payment ... Either way, no conflicting confirmation number."
  - The tests are alternatives joined by "or". The spec states no precedence between the number test and the amount and date test, and no tie-break among several attempts that pass.
- `:34` "A new confirmation number alone doesn't prove a new transfer, because some billers issue a new reference when a payment posts."
- `:124` "Another email about an accepted payment | Existing attempts, by the same-payment test, before any new transfer is considered."
- `:157` For failures, matched "by confirmation number, or by amount and date when exactly one accepted payment fits". A later receipt is tied "by its confirmation number or, with no conflicting one, by amount and a date within 5 days".
  - The number tie has no date limit in the text. SEQ-39 (`05-Testing-and-scenarios.md:380`) has "C-1 dated Oct 12" asking.
- The engine runs the number step first (step 1), then amount and date (steps 2-4), with step 0 before both. That order is **built, not specified**.

The undone attempt in the specs (`grep -niE "undo|undone|undid|withdrawn|rejected"` over `context`):
- `03:169`: "Undo never deletes the evidence; it records the decision as `rejected`. A copy of the email inherits the rejection."
- `05:262` CYC-17 ("Identity keys match; it inherits the rejection and never closes the bill"), `05:310` SYNC-16, `05:475` MN-38 ("an undone one never pays").
- `04:183` `EmailFingerprint.rejected`.
- These cover the same email by identity keys. The spec has no text on a **different** email about an undone payment, or on its number or amount and date matching an undone attempt.
- Step 0 (card `another_payment_email` naming the undone attempt) is built (`owner.ts:423-433`, `reviewCycle3.test.ts:80-92`) with only a code comment and a test title behind it.
- The same-email case is handled before owner resolution by `R1.copy` (`rules.ts:54`; S-11 in `decideCorrections.test.ts:157-200`).

**Coverage (M12):**
- Source read in full: `owner.ts`, `relate.ts`, `decide.ts`, `rules.ts`. Also `combine.ts` 1-200 and 280-310.
- Tests: `reviewCycle16`, `reviewCycle17` and `reviewCycle9` read in full. Partly read: `reviewCycle3` 70-118, `reviewCycle1` 29-202, `reviewCycle7` 28-57, `reviewCycle2` 26-76, `reviewCycle15` 84-127, `decideOutcomes` 278-314 and 565-774, `decideCorrections` 155-200. Titles only for the other engine tests.
- Spec 03 (7-36, 104-170) and `CONTRACTS.md` (all).
- Greps over `context` for undo and withdrawn terms, "Possible match", A30, A31 and "S3 notes".
- 33 mutations in `/tmp/rq-g3`.
- Not read: `build/S3-REVIEW.md` and the S3 notes (outside the roots), git history, `combine.ts` 200-280.

---

# Cross-mission discoveries

1. Step 3b's outcome depends on the order of `reportedFailures`, and also on the order of claims within an email. No contract defines that order (M10 b1 vs b2, M11).
2. Step 0 precedes the confirmation-number step and also fires on a number that names a live payment. The live attempt is then not named on the card (M10 a2, a4b, M12).
3. The two recorded rules cover different sets. Rule (1) is built for step 2, step 4 and credit versus entries, but not for steps 0, 1, 3, 3b or scheduled. Rule (2) is built at three sites and unpinned (M12).
4. `ReportedFailure.observationId` is never read, and the decision does not record which reported failure it used.
5. The step-order interactions (0 vs 1, 1 vs 2, 2 vs 4, 3 vs 4, 0 vs 4) have no test.
