files written: none. The Write tool refused `out/REPORT.md` ("Subagents should return findings as text, not write report files"), so I did not write any of the three `out/` files. I did not work around the refusal. Below are the full contents of `out/REPORT.md`, `out/FOLLOWUP.md` and `out/RESULT.md` for the caller to persist.

(Coordinator note under D-010: the worker's RESULT and FOLLOWUP texts are transcribed to `dispatch/64-plan2-v1-g3/out/RESULT.md` and `research/FOLLOWUP-v1-g3.md`; its REPORT text follows verbatim.)

# REPORT.md (content)

## Header
Revision read: `f91b06bc17197723cd85dcfa5470a7666c38262e`. The `-src` checkout's `git status --short` was empty before and after my work.

Roots read:
- `/home/claude/billtap---emailpayments-src/src`
- `/home/claude/billtap---emailpayments-src/context` (CONTRACTS.md, SCOPE.md, specs 03 and 04 in particular)
- `/home/claude/billtap---emailpayments-design` (HANDOFF, DECISIONS, S3 DESIGN-NOTES)

Paths are relative to `-src/` unless prefixed `design:` (the design root).

**Reproduction method (command grant).**
- I copied `src/`, `package*.json`, `jest.config.js`, `babel.config.js` and the tsconfigs to `/tmp/ep-repro-g3` and ran `npm ci`, `npx jest` and `tsc --noEmit` there.
- The copy as supplied passes the two suites I ran first (`reviewCycle17`, `decideOutcomes`).
- In the copy only, I added scratch probe tests and a behavior-neutral step logger inside `resolveReceived`. The full suite then ran 33 suites, 676 tests, all passing.
- The logger is how I mapped tests to steps. About 60 hand-built histories were run in total.
- "Observed by probe" means one of those runs. "Read" means source only.
- No expected figure comes from the engine as a requirement. Governing text is quoted separately.

**Line drift.**
- `resolveReceived` is `owner.ts:386-529`, not 407-480. `owner.ts:477` is still the step 3b return.
- `at()` is `owner.ts:390-417`.
- `reportedFailuresOf` is `owner.ts:307-313`.
- Link-several is `owner.ts:679-688`.
- The several-bills card is `decide.ts:679-690`, inside `several()` at `decide.ts:664-692`.
- The review card is `decide.ts:616-624`.
- The reconcile card is `decide.ts:607-615`.
- `ReportedFailure` is `types.ts:71`; the `reportedFailures` field is `types.ts:61-67`.

**Which `types.ts`.**
- `src/engine/types.ts` holds `EngineState`, `ReportedFailure`, `ClaimView`, `EngineEvent`, `DecisionProposal`, `CardSpec`, `DecisionInputs`, `DecisionContext` and `Change`.
- `src/core/types.ts` holds primitives only.
- `src/app/types.ts` holds the public `Card`, declarations only.
- `OwnerResolution` is `src/records/records.ts:63-75`, re-exported at `src/engine/types.ts:12`.
- `PaymentAttempt` is in the records schema, `records.ts:112-118`.
- `ReceivedRelation` is `src/engine/facts.ts:22-24`.
- `CandidateResolution` and `EventOwner` are `src/engine/owner.ts:31-55`.

## Shared shapes
- A step returns a `CandidateResolution` (`owner.ts:31-50`), not an `OwnerResolution`. Its fields are:
  - `cand`
  - `owner` (an `OwnerResolution` minus `none`)
  - `occurrence`
  - `early`
  - optional `cycles`, `relation`, `scheduledRelation`, `link`
  - `attemptIds`
  - optional `paymentId`, `places`, `paymentIds`, `reschedules`
- Only `OwnerResolution` is stored as the owner (`records.ts:64-75`): `existing_attempt{attemptId}`, `owner{binding, occurrence, early}`, `candidates{options[]}`, or `none`. `decide` records it through `ownerResolutionOf` (`decide.ts:554-565`) and also sets `DecisionProposal.candidates` (`decide.ts:524`).
- `relation` reaches the record only through `inputs.facts.relation` (`decide.ts:249-262`).
- `attemptIds`, `paymentId` and `paymentIds` reach it only through card fields (`CardSpec.attempts`, `CardSpec.payments`, `decide.ts:765-797`) and through `changes`.

Relation to rule to card for a received claim (rules at `rules.ts:169-202`):
- `same_payment`, or `confirms_scheduled` with `autoEvidence` and `confirmMatch`, with a trusted verdict and owner `one`: `R9.same_payment`. It is auto and writes `attach_evidence` (`decide.ts:714-735`).
- `user_payment_same` with a trusted verdict and `autoEvidence`: `R9.user_payment`, which writes a `confirmed` overlay (`decide.ts:736-743`).
- `failed_on_or_before`: `R9.kept_as_evidence`.
  - It is ignore, for any trust and any owner count, and it writes no change.
  - `attach_evidence` is written only for `R8.same_payment` and `R6.already_ended` (`decide.ts:586-590`).
- `same_payment`, `confirms_scheduled`, `user_payment_same` or `user_payment_differs`, when untrusted and not a signature mismatch: `R9.unverified_evidence` (ignore).
- `new` with every qualification: `R9.auto`.
- Everything else with owner `one`, `early` or `several`: `R9.ask`. The card comes from `askCard` (`decide.ts:760-825`):
  - `cycles` set: `two_cycles`.
  - `same_payment`, `confirms_scheduled`, `user_payment_same` or `other_accepted`: `another_payment_email`, naming `attemptIds` and `payments`.
  - `user_payment_differs`: `receipt_differs`.
  - `failed_after`: `receipt_after_return`, naming `attemptIds` and `payments`.
  - `early`: `early_payment`.
  - otherwise by `match`: `partial`, `card_below_balance` or `ask`.
- A received card's `occurrences` is `[res.occurrence]` (`decide.ts:767`). `two_cycles` is the exception (`decide.ts:773-780`).

## M07 · A · path trace of `resolveReceived`

**Reach.** The steps and their branches are enumerated: every `return` in `owner.ts:386-529` was read, and the full suite was run with a step logger. The cross-step outcomes are observed by probe only. The several-fit behavior of steps 0, 1, 3 and 3b is derived from the `.find` over arrays sorted by `(effectiveDate, id)` (`owner.ts:381-384`); no probe covers every input.

**Entry.** `resolveReceived(cand, claim, state, calendar)` is `owner.ts:386`. The path to it is:
1. `resolveEvent` (`owner.ts:131-141`)
2. `resolveCandidate` (`owner.ts:155-164`)
3. `resolveCandidateFor` (`owner.ts:167-175`)

`refineUnit` (`decide.ts:490-503`) also reaches it for a non-primary `received` claim of a single-owner event.

Preparation, before step 0:
- `amount = amountOf(claim, ['paid'])` (`owner.ts:388`). Only a `paid` amount in usd with `amountCents` counts. An amount due or a balance gives `undefined`.
- `attempts` is the bill's attempts without `withdrawn`, sorted by `(effectiveDate, id)` (`billAttempts`, `owner.ts:381-384`).

**Step table.** "Observed by logger" means I recorded which tests reach each step.

| Step | Lines | Matches on | Candidate kinds | Returned resolution | Several fit within the step | Tests that reach it |
|---|---|---|---|---|---|---|
| **0** | `owner.ts:424-433` | A `withdrawn` attempt (undo or remove) with the claim's confirmation number, or with equal paid amount, no conflicting number, and `|attempt.effectiveDate - claim.effectiveDate| <= 5`. | Withdrawn attempts only. | `owner{cycle via occurrenceOfAttempt or homeCycle}`, `early=false`, `relation=other_accepted`, `attemptIds=[withdrawn.id]`. If the cycle is null it falls through. | `.find` takes the first by `(effectiveDate, id)`. One id is named. | `decideCorrections.test.ts:160` (S-11, 3 cases); `reviewCycle3.test.ts:79`. |
| **1** | `owner.ts:435-443` | Confirmation number equality. `numbered` is every non-withdrawn attempt with that number. `named` is the first non-failed, non-cancelled one, else `numbered[0]`. | Live (`accepted`, `scheduled`) and ended (`failed`, `cancelled`) attempts. | Via `at()`. Ended: `failed_on_or_before` if `claim.effectiveDate <= named.endedOn`, else `failed_after` (an undefined `endedOn` gives `failed_after`; `owner.ts:418-419`). Live: `knownRelation` when the amount equals, else `other_accepted`. `knownRelation` is `confirms_scheduled` if the attempt is scheduled or `source==='assumed'`, else `same_payment`. `owner=existing_attempt{named.id}`, `attemptIds=[named.id]`, `occurrence` from the attempt's live or latest allocation. | Picks one silently. A live attempt beats an ended one. Among several of either, the first by `(effectiveDate, id)`. | Ended: `reviewCycle1.test.ts:125`, `decideOutcomes.test.ts:672` (S-33), `:693` (S-34 A and C). Live: 12 tests (`reviewCycle1.test.ts:29` group, `reviewCycle9.test.ts:49`, `reviewCycle12.test.ts:27`, others). Live with another amount: `reviewCycle1.test.ts:44` and the MN-27 case. |
| **2** | `owner.ts:445-457` | A paid amount is present. Attempts that are `accepted` or `scheduled` and pass `samePaymentAsAttempt` (`relate.ts:125-138`): equal amount, no conflicting number. A scheduled attempt, or one with `source==='assumed'`, matches from D-2 through 5 banking days after D. Other accepted attempts match within 5 calendar days. | Live attempts. | **One:** `laterCycle` (`owner.ts:243-250`) is tried first for a `same_payment` relation. If the receipt's date falls in a later open cycle's window, the result is `owner{later}`, `other_accepted`, `attemptIds=[a.id]`. Otherwise `at(a, knownRelation(a))`. **Several:** `at(same[0],'other_accepted')` with `owner` replaced by `owner{cycle of same[0]}` and `attemptIds` set to every fitting id. | **Several: asks.** All ids are named, in `(effectiveDate, id)` order. The recorded owner and the card's `occurrences` hold only the first attempt's cycle. | `2:one`: 11 tests (`reviewCycle14.test.ts:57`, `decideOwners.test.ts` S-18 E, `reviewCycle6`, others). **No test reached the step 2 several-fit branch or the step 2 `laterCycle` branch.** |
| **3** | `owner.ts:458-462` | Inside `if (amount !== undefined)`. A `failed` or `cancelled` attempt with equal amount, no conflicting number, and `|attempt.effectiveDate - claim.effectiveDate| <= 5`. The test reads the attempt's `effectiveDate`, not `endedOn`. | Ended attempts. | `at(failed, failedRelation(failed.endedOn))`: `existing_attempt`, `attemptIds=[failed.id]`. | Picks one silently: `.find` by `(effectiveDate, id)`, not the nearest. | `decideOutcomes.test.ts:693` (S-34 B), one test. |
| **3b** | `owner.ts:464-479` (relation at 477) | Outside the amount guard. Candidates come from `reportedFailuresOf` (`owner.ts:307-313`, see M08). A failure matches if its confirmation number equals the claim's (no amount test), or if the amounts are equal, the numbers do not both exist, and either `watchedAt(...)` holds or the receipt falls in `(f.date, f.date+5]`. | Reported failures only: failure, return or cancellation claims (this event's, other events' of the same email, and `state.reportedFailures`). | `owner{assignReceipt(...)?.occurrence ?? homeCycle}`, `early=false`, `relation=failedRelation(reported.effectiveDate)`, `attemptIds=[]`. No `existing_attempt`, no `paymentId`. If no cycle, it falls through to step 4. | Picks one silently: `.find` over the order `[cand.claims, cand.emailClaims, state.reportedFailures as supplied]`. `assignReceipt` returns its first cycle even with several open, so `cycles` is never set here (probe). | `reviewCycle7.test.ts:28` (2 tests). `reviewCycle9.test.ts:85` supplies a reported failure but reaches step 5, not 3b. |
| **4** | `owner.ts:487-515` | A paid amount is present. Every user entry on every cycle (`occurrencesInOrder`, then `entriesInOrder`) whose `entryNow` amount (overlay-corrected, `owner.ts:319-322`) equals the amount and whose `paidOn` is within 5 days. | User entries, standing or ended. Ended means a failed overlay or a failed or cancelled linked pair (`entryEnded`, `owner.ts:334-339`). | **Several:** `owner{first.occurrence}`, `relation=other_accepted`, `attemptIds=[]`, `paymentIds` sorted. **One ended:** `failedRelation(ended date or undefined)` with `paymentId`. **One standing:** `laterCycle(...)` gives `other_accepted` on the later cycle, else `user_payment_same`. | **Several: asks.** Every id is named, sorted. The recorded `occurrence` and the card's `occurrences` hold only the first entry's cycle. | Several: `reviewCycle16.test.ts:88` (2), `reviewCycle17.test.ts:88` (2). Ended: `reviewCycle1`, `reviewCycle2`, `reviewCycle17`. Later cycle: `reviewCycle15.test.ts:84`. One: 9 tests. |
| **5** | `owner.ts:519-528`; `assignReceipt` `owner.ts:538-551`; `heldPayment` `owner.ts:348-360` | Nothing tied. Oldest open cycle(s) whose window has opened; else the paid cycle whose window holds the date; else the oldest open cycle as `early`; else the latest opened cycle. | None (a new payment). | `relation=new`. When the chosen cycle already holds a payment: `user_payment_differs` (the first non-attaching live entry, `paymentId`) or `other_accepted` (`attemptIds` = all accepted email payments). Several open cycles: `cycles=[...]`, `owner{first}`. | Several open cycles: ask (`two_cycles`). Several held entries: `heldPayment` names only the first non-attaching entry (`owner.ts:353-357`). | New: 70 tests. Several cycles: S-04 (`decideOutcomes.test.ts:230`). Held payment: 12 tests. |

`at()` branches (`owner.ts:390-417`), reached from steps 1 to 3:
- **Places** (`owner.ts:395-405`): the relation is `confirms_scheduled` and the attempt has no live allocation. It returns `places:true` with `cycles`, a `confirmChecks` ask, or `early`. Tests: `reviewCycle11.test.ts:43`, `reviewCycle12.test.ts:27`.
- **Asks** (`owner.ts:413-414`): `confirmChecks` on a not-early `confirms_scheduled` (`reviewCycle14.test.ts:57`).
- **Plain** (`owner.ts:415-416`): `owner = early ? owner{occ,early} : existing_attempt{a}`, `attemptIds=[a.id]`.

`confirmChecks` (`owner.ts:372-379`) returns `user_payment_differs` or `other_accepted` when the cycle holds another payment. It returns `other_accepted` when the cycle is not open apart from this payment.

**Cross-step outcomes (observed by probe).** Common setup: bill-A, monthly, $100 fixed, cycles OCT (due 10-07) and NOV (due 11-07), verified `received $100`.

| History | Result | Step that decided |
|---|---|---|
| **Ended attempt and a standing user's entry, both by amount.** `f1` failed (eff 10-01, ended 10-03) on OCT; entry `p-1` $100 on 10-04; receipt 10-02. | `R9.kept_as_evidence`, `failed_on_or_before`, `existing_attempt(f1)`. The entry is not named. | 3 |
| The same, with receipt 10-09 (past the attempt's 5-day reach) and entry `p-1` on 10-10. | `R9.user_payment` (`user_payment_same`, overlay `confirmed`). | 4 |
| **Ended attempt and an ended entry.** `f1` eff 10-04 ended 10-06; `p-1` 10-03 failed 10-04 by overlay; receipt 10-05. | `R9.kept_as_evidence`, `existing_attempt(f1)`. The entry is not named. | 3 |
| **Failed attempt and reported failure.** `f1` eff 10-01 ended 10-10; reported return dated 10-03; receipt 10-05. | `kept_as_evidence` (`failed_on_or_before`, from `f1`'s `endedOn`). The reported failure alone would give `failed_after`. | 3 |
| `f1` ended 10-03; reported return dated 10-10; receipt 10-05. | `R9.ask` (`failed_after`), `receipt_after_return` naming `f1`. The reported failure alone would give `failed_on_or_before`. | 3 |
| `f1` eff 10-01 ended 10-10, and a reported return dated 10-10 (one failure, both forms); receipt 10-12. | `R9.ask`, `failed_after`, owner kind `owner` on OCT (not `existing_attempt`), `receipt_after_return` naming no attempt. | 3 misses on date, so 3b |
| **Reported failure and a standing entry.** Reported return 10-03; entry `p-1` $100 on 10-04; receipt 10-05. | `R9.ask`, `failed_after`, `receipt_after_return`, no `payments`. The entry is not named. | 3b, before 4 |
| **Two failed attempts on different cycles.** `f1` eff 10-01 ended 10-02 on OCT; `f2` eff 10-04 ended 10-05 on NOV; receipt 10-03. | `R9.ask`, `failed_after`, `existing_attempt(f1)`, occurrence OCT, card names only `f1`. | 3. The first by `(effectiveDate, id)`, not the nearest (`f2` is 1 day away, `f1` 2). |
| The same two, `f1` ended 10-06. | `R9.kept_as_evidence`, `existing_attempt(f1)`. | 3 |
| The same two with ids swapped (the earlier-dated one is `f2`). | `R9.ask`, `existing_attempt(f2)`, OCT. | 3. Date decides, not id. |
| `f1` failed (eff 10-01, ended 10-02) and live `a2` (eff 10-04); receipt 10-03. | `R9.same_payment`, `existing_attempt(a2)`, `attach_evidence`. | 2 |
| Live `a1` and a standing entry `p-1`, both within 5 days (same cycle, or `a1` on NOV and `p-1` on OCT). | `R9.same_payment` on `a1`. The entry is not consulted. | 2 |
| Withdrawn `w1` (NOV) and live accepted `a1` (OCT), both fit. | `R9.ask`, `other_accepted`, card names only `w1`, occurrence NOV. | 0 |
| **Ended entry and standing entry**, both within 5 days (`p-1` 10-03 failed 10-06; `p-2` 10-08; receipt 10-05). | `R9.ask`, `other_accepted`, `another_payment_email`, `payments=[p-1,p-2]`. | 4, several |
| Two entries on different cycles (`p-1` OCT 10-04, `p-2` NOV 10-06). | The same ask. Card `occurrences=[OCT]` only; owner OCT. | 4, several |
| Two accepted attempts fit (a1 OCT 10-01, a2 NOV 10-03), receipt 10-02. | `R9.ask`, `other_accepted`, `attempts=[a1,a2]`, `occurrences=[OCT]`, `owner{OCT}`, `candidates=[]`. | 2, several |
| Accepted `a1` and scheduled `s1` both fit. | The same ask with `attempts=[a1,s1]`. | 2, several |
| Confirmation number on two live attempts (a2 eff 10-01 on NOV; a1 eff 10-03 on OCT). | `R9.same_payment`, `existing_attempt(a2)` (earliest date), `attach_evidence`. | 1, silent |
| Confirmation number on a live and a failed attempt. | The live attempt: `R9.same_payment`. | 1 prefers live |
| Confirmation number on a failed attempt (ended 10-02) and a cancelled one (ended 10-09); receipt 10-05. | `existing_attempt(g1)` (first by id at equal date), `failed_after`, ask. | 1, `numbered[0]` |
| Failed attempt with no `endedOn`, receipt 10-02 (before the attempt date). | `failed_after`, `R9.ask`. | 1, `owner.ts:418-419` |
| Two reported returns `[dated 10-03, dated 10-10]`, receipt 10-05. | `R9.ask`, `failed_after`. | 3b, first element |
| The same two in reverse array order. | `R9.kept_as_evidence`, `failed_on_or_before`. | 3b, first element |

**Rules and cards from the chosen failure's date** (`owner.ts:418-419`, `477`; `decide.ts:795-797`):
- A receipt dated on or before it gives `failed_on_or_before` and `R9.kept_as_evidence`, with no card and no change.
- A receipt dated after it gives `failed_after`, `R9.ask`, and a `receipt_after_return` card with actions `record` and `reject`.
- At step 3b the date is the reported failure's `effectiveDate`, whatever its `dateMeaning`. At steps 1 and 3 it is `attempt.endedOn`, which `decide.ts:321` sets from `claim.effectiveDate`.

**What the governing text says versus what the code does.** The specs govern behavior. From `context/specs/BillTap-Email-Payment-Detection/03-Decisions-and-scheduling.md`:
- `:29`: Possible match, "Ask when it could belong to more than one payment".
- `:159`: Same day, "the return or failure wins".
- `:153`: a receipt tied to a failed payment "is kept as evidence when it is dated on or before the failure; dated after the failure, it asks".
- `:15`: "A payment the user marks by hand is an attempt too."
- `:21`: "Arrival order never decides what happened to the money."

The code asks on several fits at steps 2, 4 and 5. It picks silently at steps 0, 1, 3 and 3b: by `(effectiveDate, id)` at 0, 1 and 3, and by input array order at 3b. I found no governing sentence that says which of several fitting failed payments, several same-number attempts, or several withdrawn attempts a receipt belongs to.
- `design:FEAT-001-S3-DESIGN-NOTES.md:277-295` lists relation steps 1 to 6 with no several-fit rule for the confirmation-number step or the failed-payment step. It does say several accepted attempts at the same-payment step give `other_accepted`.
- Step 0 (withdrawn) is not in that list. Step 3b is added by A21 (`design:...:623-647`).

**Why it matters, in terms of what is persisted.**
- Steps 2 and 4 several-fit: owner `owner{first cycle}` (kind `owner`, not `candidates`), `occurrence` of the first fit, `candidates=[]`, ids only in the card, `inputs.facts.owner='one'`.
- Steps 0, 1, 3, 3b: one chosen item. The unchosen fitting items appear nowhere in the proposal.
- Step 5 several cycles and the places branch: owner `candidates`, `candidates=options`, `facts.owner='several'`.

**Coverage (M07).**
- Read: `owner.ts` 1-739; `relate.ts` 1-219; `decide.ts` 1-1007; `rules.ts` 1-246; `combine.ts` 1-389; `facts.ts` 1-80; `state.ts` 80-135; `replay.ts`; `records.ts` 20-200; spec 03 lines 10-38 and 112-165; design notes sections 1, 4, 10 and A21, A29-A31.
- Searched tests for `kept_as_evidence`, `receipt_after_return`, `failed_after`, `withdrawn`, `reportedFailures`.
- Logged step labels for all 676 tests.
- Probes in `/tmp/ep-repro-g3` (scratch, disposable).

## M08 · I · reported failures and attempt failures

**Reach.** Type shapes and producers are enumerated: grep for `reportedFailures`, `ReportedFailure` and "reported failure" over `src/`, `context/` and the design copies. Coexistence of the two forms is observed for the same-`decide`-call case and derived for cross-call histories.

**`EngineState.reportedFailures` (`types.ts:61-67`).**
- It is `reportedFailures?: readonly ReportedFailure[]`, optional. Absent means none.
- The comment reads: "Failures, returns and cancellations already read for the candidate bills, verified, that tied to no known payment (earlier decisions' claims; S6 supplies them while within 35 days of their effective date)."

**`ReportedFailure` (`types.ts:71-75`).**
- `billId: BillId`
- `claim: ClaimView`
- `observationId: string`

`ClaimView` (`types.ts:39-42`) is `Pick<Claim, kind | amounts | effectiveDate | dateMeaning | identifiers | confirmationNumber | scheduleId | plainTextAgrees>`. It has no claim id, `eventKey`, `eventIndex`, interpretation, or `attemptId`.
- The stored `Claim` record has an optional `attemptId` (`records.ts:110`), which `ClaimView` drops.
- Nothing in `src/` writes `Claim.attemptId`. The only other `attemptId` uses in `src/store/` are on `PaymentAttempt` and `Allocation` records.

**Identity it carries.**
- `observationId` is the only identity. It is the same id space as `PaymentAttempt.evidenceIds`, because `set_attempt_status`, `attach_evidence` and `reschedule_attempt` push the observation id into `evidenceIds` (`state.ts:96-121`).
- No engine code reads `ReportedFailure.observationId`. The only fields read from a `ReportedFailure` are `r.billId` and `r.claim`.
- No engine code reads `PaymentAttempt.evidenceIds` for matching.

**Who is specified to supply it.**
- `types.ts:63-64` names S6 and a 35-day window.
- `design:FEAT-001-S3-DESIGN-NOTES.md:630` (A21) says "S6 supplies them".
- The S3 obligations list (`design:...:453-462`, section 10) lists S6 duties, and `reportedFailures` is not among them.
- There is no mention of it in `design:FEAT-001-design-08_HANDOFF.md`, `design:FEAT-001-design-04_DECISIONS.md`, `context/CONTRACTS.md`, `context/SCOPE.md`, `context/HOST-REFERENCE.md` or the specs.
- S6's application layer is not in the tree. `src/app/types.ts:1-4` says "Declarations only". The only producers are tests: `reviewCycle7.test.ts:50` and `:127`, `reviewCycle9.test.ts:93`.
- The 35-day window is not enforced in code. The confirmation-number test at `owner.ts:469` has no date condition.

**Order guarantee.** None is stated and none is enforced.
- The array is read in supplied order. `decide.ts:1001` (`inBills`) preserves it into `DecisionContext.state`, and replay reads the stored order.
- `decodeDecisionInputs` checks only that `reportedFailures` is an array (`replay.ts:79`).
- At step 3b the order decides the outcome when two entries fit with different dates. For the same receipt on 10-05, `[10-03, 10-10]` gives `R9.ask` and the reverse gives `R9.kept_as_evidence`.

**`reportedFailuresOf` (`owner.ts:307-313`).** It builds a list, in this order:
1. `cand.claims`, the candidate's own interpretation, filtered to `failed`, `returned` or `cancelled`.
2. `cand.emailClaims` (`owner.ts:96-100`): claims of other events of the same email whose binding belongs to the candidate's bill, filtered likewise.
3. `state.reportedFailures` with `billId === cand.view.billId`, mapped to `.claim` and filtered likewise.

Not applied: dedupe, a date window, a binding-revision check, any use of `observationId`. `scheduledFacts` reads the same sources for "still current" with `.some` (`decide.ts:269-271`), where duplicates do no harm. `namesScheduled` and `namesReceived` (`owner.ts:277-300`) also read these claims.

**Coupling rules.**
1. A failure tied to an attempt writes the attempt, not `reportedFailures`.
   - `correctionChanges` (`decide.ts:314-334`) sets `lifecycle failed|cancelled`, `endedOn = claim.effectiveDate`, reverses allocations, and for a DD-30 pair writes a failed overlay.
   - Nothing in `src/` appends to `reportedFailures`. `applyChanges` returns `{...state, attempts, allocations, overlays, cycles, bindings}` (`state.ts:224`), so the field is carried through unchanged.
2. **Same `decide` call: both forms coexist (observed).** Stored accepted `a1` ($100, 10-01, conf C-1). One event carries `returned $100 10-10 conf C-1` and then `received $100 10-12`.
   - The return is decided first (`R6.failed.reopen`: `set_attempt_status` and `reverse_allocation`).
   - The receipt is then decided against the updated state. `a1` is failed with `endedOn=10-10`, and the return claim is still in `cand.claims`.
   - Step 3 misses (11 days). Step 3b matches the claim, giving `failed_after`, `owner{OCT}`, `attemptIds=[]` and a `receipt_after_return` card naming no attempt.
   - With the receipt dated 10-04 (within 5 days of `a1`), step 3 finds the failed attempt first: `kept_as_evidence`, `existing_attempt(a1)`.
   - In this same-email case both forms carry the same date, so the relation is the same. They differ only in `attemptIds` and owner kind.
3. **Current email's own failure, no stored attempt (observed).**
   - The failure is decided as `same_email` (`R6.same_email`, ignore; `owner.ts:691-696`).
   - The receipt reads it from `cand.claims` at step 3b and gets `kept_as_evidence`.
4. **Attempt and reported failure from different observations (observed).**
   - Step 3 wins whenever it fits, and the reported failure is not consulted. The cross-step table shows the same receipt getting opposite relations from the two forms, depending on their dates.
   - When the attempt is outside step 3's 5-day reach, step 3b answers from the reported failure (owner kind `owner`, no attempt named).
5. **Cross-call (derived, not observed).** Nothing in `src/` removes a `ReportedFailure` when a later decision records or fails a payment for it. The engine cannot enforce "tied to no known payment" (`types.ts:62`). Whether such an entry persists after the payment later fails as an attempt is undetermined by the code.

**Can the code tell two items are the same event?** No.
- `confirmationNumber`, `scheduleId`, `amounts` and `effectiveDate`: no code compares a `ReportedFailure` with a `PaymentAttempt` failure for identity. The comparisons that exist are receipt-to-failure (3b, `namesReceived`) and correction-to-attempt (`resolveCorrection`).
- `observationId` and `evidenceIds`: unread.

**Histories that remain indistinguishable** (derived from the code above):
- A reported return plus a failed attempt for one transfer, versus two distinct failures. Both appear as one failed attempt and one failure claim with equal amounts.
- A second notice of one untied failure, versus a retry that failed again. Both are two `ReportedFailure`s with equal amounts, and the earlier-listed one wins at 3b.
- A `ReportedFailure` that S6 has since tied to an attempt (if S6 does not remove it), versus one still untied.

**Coverage (M08).**
- Read: `types.ts` 1-319; `owner.ts` 287-313 and 686-701; `decide.ts` 262-280, 314-350 and 963-1004; `state.ts` 80-135 and 224; `replay.ts` 63-82; `records.ts` 100-152; `src/app/types.ts` 1-60.
- Grepped `reportedFailures`, `ReportedFailure`, "reported failure", `attemptId`, `evidenceIds` and `observationId` over `src/`, `context/` and the design copies.
- Probes: 3b ordering, failed-versus-reported combinations, reported failure with a standing entry, the same-event return plus receipt cases.

## M09 · J · every site that decides among several possible matches

**Reach.** Enumerated: every `.find`, `.filter`, `.some` and sort that selects among payments, attempts, entries, bills or cycles in `owner.ts`, `decide.ts`, `combine.ts` and `displace.ts` was read. "Observed" marks sites I ran. Those probes ran through the suite's replay-after-every-test hook, which passed. Sites without that mark were read only.

Column key: **Owner** is the stored `OwnerResolution`. **Occ** is `DecisionProposal.occurrence`. **Cand** is `DecisionProposal.candidates`.

| # | Site | Decides | Owner / occurrence / candidates | Card or effect | Ask or silent pick |
|---|---|---|---|---|---|
| 1 | `resolveEvent` `owner.ts:131-141`; `unitsOf` `decide.ts:75-89`; `ownerResolutionOf` `decide.ts:557`; `several()` `decide.ts:664-692` | Several bound bills or bindings each resolve (twin bindings). A candidate that resolves `null` is dropped (`owner.ts:135-137`). | Owner `candidates{options = flatMap(optionsOf)}`; billId `null`, occ `null`; cand = the same options. One unit, key `:owner`, `claim:null`; kind by `SEVERAL_PRECEDENCE` (`owner.ts:73`). `facts.owner='several'`, `unitOwner{kind:'several'}`. | Received: `two_bills` (`occurrences` = all options). Failure, return or cancellation: `R6.several`, `which_payment_failed`. Unverified failure: `R5.review`, `failure_unverified`. Scheduled: `R8.notice`, effects only (`payment_scheduled` per bill), no card. Statement: `R7.ambiguous`, ignore. Credit: `R4.credit.ignore`. Observed. | Ask, or notice |
| 2 | `newPaymentCycle` `owner.ts:261-270`; `assignReceipt` `owner.ts:538-551`; reached from step 5 (`owner.ts:525`), the places branch (`owner.ts:399`), `resolveScheduled` (`owner.ts:602-608`) | One bill, several open cycles whose window has opened (CYC-05). | Owner `candidates{options per cycle}` (`decide.ts:563`); billId set; occ = first cycle; cand = the options (`decide.ts:524`). `facts.owner='several'`, `unitOwner{kind:'single'}`. `unitsOf` makes one `:owner` unit and keeps only the highest-ranked claim of the event (`decide.ts:82`). | Received: `two_cycles`, `occurrences` = all, with `options`. With `places`, `attempts` is the scheduled attempt (`decide.ts:773-780`). Scheduled: `R8.notice`, `payment_scheduled` with a `null` occurrence, no card (`decide.ts:864`). Observed. | Ask, or notice |
| 3 | `resolveReceived` step 2 several, `owner.ts:454-457` | Several accepted or scheduled attempts fit one receipt. | Owner `owner{cycle of same[0]}`; occ = that cycle; cand `[]`; `facts.owner='one'`; `relation=other_accepted`. | `R9.ask`, `another_payment_email`, `attempts` = all ids, `occurrences=[first cycle]`. Observed. | Ask |
| 4 | Step 4 several, `owner.ts:498-503` | Several user entries, ended or standing, fit one receipt. | Owner `owner{first entry's cycle}`; occ = it; cand `[]`; `relation=other_accepted`. | `R9.ask`, `another_payment_email`, `payments` = sorted ids, `attempts=[]`, `occurrences=[first]`. Observed. | Ask |
| 5 | Steps 0, 1, 3, 3b (`owner.ts:424-428`, `437-438`, `459-462`, `468-473`) | Several withdrawn, numbered, failed or reported-failure candidates fit one receipt. | The one picked, as in the step table. Cand `[]`. | The standard card for the relation; the unpicked items appear nowhere. Observed. | Silent pick, by `(effectiveDate, id)` at 0, 1, 3 and by input order at 3b |
| 6 | `heldPayment` `owner.ts:348-360`; step 5 `owner.ts:527`; `confirmChecks` `owner.ts:372-379` | The cycle a new or confirming receipt lands on already holds payments. | Owner `owner{cycle}`; cand `[]`. `user_payment_differs` names the first non-attaching live entry (`paymentId`). `other_accepted` names all accepted email payments (`attemptIds`). | `receipt_differs` or `another_payment_email`. Observed for the email-payment case. | Ask. For entries, one is named. Read only for several entries. |
| 7 | `laterCycle` `owner.ts:243-250` (from steps 2 and 4) | Receipt within 5 days of a counted payment but dated in a later open cycle's window. | Owner `owner{later}`; occ = the later cycle; `other_accepted`; one id. | `another_payment_email`, `occurrences=[later]`. Observed for step 4. | Ask |
| 8 | `resolveCorrection` link several, `owner.ts:679-688` | A failure, return or cancellation fits several attempts and/or entries. Entries exclude DD-30 pairs (`pairedTo`, `owner.ts:657-662`). | Owner `candidates{options = distinct occurrences, one binding}`; occ = first occurrence; **cand = `[]`** (`single.cycles` is unset, `decide.ts:524`). `link='several'`, `attemptIds`, `paymentIds`. | `R6.several` (not for `past_due`, `rules.ts:82-89`), `which_payment_failed`, `occurrences=[occ]`, `attempts`, `payments` (`decide.ts:607-615`). Observed. | Ask |
| 9 | `resolveCorrection` no fit, `link none`, closed cycle; `R6.failed.reconcile` `rules.ts:112-115`; card `decide.ts:611-612`, `acceptedOn` `decide.ts:648-650`, `entriesOn` `decide.ts:653-656` | A failure ties to no payment on a closed cycle. The card offers every accepted email payment and every entry on that cycle. | Owner `owner{home cycle}`; cand `[]`. | `which_payment_failed`, `attempts` = all accepted on the cycle, `payments` = all entries on it (sorted). Observed. | Ask |
| 10 | `resolveCredit` `owner.ts:704-739` | A credit fits several accepted attempts (`.find`) or several user entries. | Attempts: the first `.find` by `(effectiveDate, id)`, `existing_attempt`. Entries: `paymentIds` sorted if several, `paymentId` if one; owner `owner{first entry's cycle}`; cand `[]`. | `R4.credit.ask`, `refund_matches` with `payments`. Observed for entries. | Attempts: silent pick (read only). Entries: ask, all named. |
| 11 | `resolveScheduled` `owner.ts:553-609` | Which attempt a scheduled notice names: `ended` (`.find`, 564), `changed` (`.find`, 580), `known` (`.find`, 582), and the first matching entry per cycle (`owner.ts:592-601`). | One attempt or entry: `existing_attempt` or `owner`; cand `[]`. | `R8.same_payment`, ignore. Observed: two scheduled attempts equal in amount and date, the first by `(date, id)` is named. | Silent pick |
| 12 | `resolveStatement` `owner.ts:182-189` | The first occurrence due on or after the statement date. For `past_due`, otherwise the latest before. | `owner{occurrence}`. | n/a | Silent, by order |
| 13 | `pairOf` `decide.ts:306-312`; `emailHeldByBilltap` and `heldByBilltap` `combine.ts:187-232` | Which user entry an email attempt is "one transfer" with: an explicit link, else a greedy pairing by `(paidOn, id)` to the first unclaimed entry of equal amount within 5 days. | Not an owner. It decides which entry gets a `failed` overlay (`decide.ts:327-331`) and which entries `resolveCorrection` excludes (`owner.ts:659`). | n/a | Silent pick (greedy). Read only. |
| 14 | `displace` `displace.ts:49-106` (DD-09) | An occurrence that held email state is no longer in the watch read. One picker per suspended payment. | Subject `cycle/displaced_payment/attemptId`; `owner = existing_attempt{attemptId}`; occ = the displaced occurrence; cand `[]`. | `displaced_payment`, `occurrences` = all open occurrences, `options` the same (`displace.ts:73,85-89`). | Ask. Not an engine-event path. |
| 15 | `refineUnit` `decide.ts:490-503`; `resolveCandidate` `owner.ts:155-164` | A later claim of a single-owner event resolves its own owner. | A null resolution gives `owner none` (`cands:[res.cand]`). | n/a | n/a |

**The exported `resolveOwner` and `decide` disagree for several open cycles (observed).**
- `resolveOwner` (`owner.ts:117-124`) returns `owner.res.owner` for a single owner. For a several-cycles resolution that is `{"kind":"owner",...,"occurrence":"bill-A@2026-10-07"}`.
- `decide(...).owner` for the same state is `candidates` over both cycles.
- For step 2 several-fit, `resolveOwner` also returns a single `owner{first cycle}`.
- No test calls `resolveOwner`. Only `index.ts` and `owner.ts` mention it.

**Several-match outcomes share no single representation.**
- Kind `candidates` owner plus options: rows 1, 2 and 8. Rows 1 and 2 also fill `candidates`; row 8 does not.
- Kind `owner{first item}` plus ids only on the card: rows 3, 4, 6, 7, 9 and 10 (entries).
- Kind `existing_attempt` (the one picked), unpicked items unrecorded: rows 5, 10 (attempts) and 11.
- Row 14 carries one picker per payment.
- Card `occurrences` is every option for rows 1 and 2, the first occurrence only for rows 3, 4, 8 and 9, and every open occurrence for row 14.

**Replay: how `replay.ts` uses owner, occurrence and decision key.**

`replay(verdict, inputs)` (`replay.ts:24-61`) takes only a `Verdict` and `DecisionInputs` (`types.ts:253-257`). It is never given the decision's stored `owner`, `occurrence`, `candidates`, `subject.eventKey`, `ruleId` or `cards`.
1. It rebuilds `DecideEnv` from `inputs.context` (`replay.ts:26-39`): `events = [{eventIndex, interpretations}, ...otherEvents]`.
2. It re-resolves the owner from the stored state: `unitsOf(event, resolveEvent({event, state: ctx.state, ...}))` (`replay.ts:42`).
3. It picks the unit. `ctx.claimKind === null` selects the unit whose `claim === null` (the several-owner unit). Otherwise it selects the unit whose `kind === ctx.claimKind` and `claim !== null` (`replay.ts:43`). The several-cycles unit is keyed `:owner` but carries a claim, so it is found the second way.
4. **Fallback for a single owner** (`replay.ts:44-57`). If `ctx.unitOwner.kind === 'single'`, a claim kind is recorded, and re-resolution gives no single unit, replay rebuilds the unit from the candidate named by `unitOwner.{bindingId, revision}`, with a placeholder `owner` whose `occurrence` is `''` (`replay.ts:51`). `refineUnit` then resolves that claim on its own.
5. If there is still no unit it throws `replay: the stored inputs do not give the decision they were recorded for` (`replay.ts:58`). That is the only failure path. Replay does not check that a recorded `unitOwner.kind === 'several'` matches what re-resolution gave.
6. It runs `decideUnit(unit, ctx.state, env, 0)` (`replay.ts:59`) and returns `{outcome, ruleId, facts}` (`replay.ts:60`).

What is recorded for replay (`decide.ts:963-1004`, `contextOf`):
- `claimKind`: null for a several-owner unit, else `unit.kind`.
- `unitOwner`: `single{bindingId, revision}`, `several` or `none`, taken from the unit as the event gave it, before the claim's own resolution (`decide.ts:976-979`).
- The candidate bills' state, including `reportedFailures` (`decide.ts:1001`).

When several candidates were recorded, replay does not read the recorded options, attempt ids, payment ids or cycles. It re-derives them from `ctx.state`. The suite's check (`fixturesA.ts` `expectReplays`) compares only `{outcome, ruleId}` after a JSON round trip through `decodeDecisionInputs`. Owner, occurrence, candidates and card contents are compared nowhere in `src/`. Grep for `replay(` finds only `replay.ts` and tests.

**Decision key and identity.**
- The `eventKey` is `${eventIndex}:${claim.kind}` for a single owner. It is `${eventIndex}:owner` for a several-owner event or a several-cycles one (`decide.ts:83,88`).
- The HANDOFF (`design:...08_HANDOFF.md:299-306`) derives the decision id from `subject {observationId, eventKey}` and the supersede position.
- Nothing in `src/` maps a `DecisionProposal` to a stored `Decision`, because `src/app/types.ts` is declarations only. "Persisted" therefore means the proposal's shape and the `Decision` schema (`records.ts:134-152`: `owner`, `candidates`, `occurrence`, `inputs`).

**Coverage (M09).**
- Read: all of `owner.ts`; `decide.ts` 1-1007; `combine.ts` 182-232 and 280-389; `displace.ts` 1-106; `replay.ts` 1-82; `rules.ts` 66-210; `records.ts` 63-75 and 134-152.
- Grepped `.find(`, `.filter(`, `candidates`, `options`, `paymentIds`, `attemptIds` and `cycles` across `src/engine` (non-test).
- Probes M1 to M18, plus the `resolveOwner` probe. HANDOFF `:299-306`, `:424-440`, `:645-660`.

## Cross-mission discoveries
- **Test coverage of `resolveReceived`.**
  - No test reaches step 2 several-fit or step 2 `laterCycle`.
  - Steps 3 and 3b are reached by one or two tests each.
  - No test holds two fitting failed attempts, two same-number attempts, two withdrawn attempts or two reported failures.
- **Step order is a precedence.** Earlier steps hide later ones completely: 0, 1, 2, 3, 3b, 4, 5. A user entry is never consulted once any attempt (live, ended or withdrawn) or reported failure fits. A live attempt hides ended ones at steps 1 and 2.
- **`resolveOwner` and `decide` disagree** on the owner kind for several open cycles (M09, observed).
- **`candidates` on the proposal is empty** for link-several and for step 2 and 4 several-fit. For link-several the owner is `candidates` with options.
- **Card `occurrences` hold one cycle** for several fits that span cycles (rows 3, 4, 8, 9). The ids span cycles; `occurrences` does not.
- **`R9.kept_as_evidence` writes no `attach_evidence`** (`decide.ts:586-590`), unlike `R8.same_payment` and `R6.already_ended`. In every `kept_as_evidence` probe `changes` was empty.
- **`unitsOf` for several cycles keeps only the highest-ranked claim of the event** (`decide.ts:82`). That is observed only for single-claim events. That a multi-claim event loses claims is derived, not observed (see FOLLOWUP 1).

## Partial or `trail cold`
No mission is cold.
- **M08, who supplies `reportedFailures` and whether it removes entries once tied.** Unresolved in the code, because `src/` has no producer. What would settle it is S6's implementation, or a ruling stating the removal rule. Searches tried: grep for `reportedFailures` over `src/`; grep over `context/` and the design copies; a read of `src/app/types.ts`.
- **M07, behavior over the whole input space of steps 0, 1, 3 and 3b.** Reproduced for chosen histories only (observed). The general claim is derived from the `.find` over sorted arrays (`owner.ts:381-384`).

## What surprised me
- Step 1 ties by confirmation number with no amount check for ended attempts. A failed attempt with another amount still claims the receipt (`owner.ts:440`). A live attempt with another amount gives `other_accepted` (`owner.ts:441`).
- A `failed` attempt with no `endedOn` makes every receipt `failed_after`, including one dated before the attempt (observed).
- The step 3b relation comes from the failure's date, but the owner cycle is the receipt's own `assignReceipt` cycle (`owner.ts:475`), not the failed payment's cycle. Only an attempt-backed failure carries the payment's cycle.
