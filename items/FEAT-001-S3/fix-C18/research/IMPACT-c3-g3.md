# REPORT: Group 3, resolution of receipts and credits (M13 to M18)

Revision read: `/home/claude/billtap---emailpayments-src/src` at `f91b06bc17197723cd85dcfa5470a7666c38262e` (HEAD confirmed with `git rev-parse`; working tree untouched).
All paths below are relative to `src/engine/` unless they start with `src/`. Line numbers are of that revision.

Reach words: observed / enumerated / derived / excluded / unresolved. "Reproduced" = a scratch jest file (not committed) run in a disposable copy `/tmp/ep-copy` (`npm ci`, `npx jest <file>` only). The scratch files were `src/engine/__tests__/scratch*.test.ts` there; they build inputs with the committed fixtures (`fixturesA.ts`). Repository prose (`context/`, the design copies) was not read and is not used as proof.

Vocabulary used throughout: "owner" = `OwnerResolution` (`records/records.ts`), kinds that `resolveReceived` and `resolveCredit` can return are only `owner` `{binding, occurrence, early}` and `existing_attempt` `{attemptId}` (`owner.ts:30-34`, `147-153`). `candidates` and `none` are produced elsewhere (see M15).

---

## M13 · `resolveReceived` path trace (type A)

### Entry and callers (enumerated)
- `resolveReceived(cand, claim, state, calendar)` is `owner.ts:386`. It is reached only through `resolveCandidateFor` (`owner.ts:167-175`, `case 'received'`), which has two callers: `resolveCandidate` (`owner.ts:155-164`, for the candidate's primary claim, `primaryClaim` `owner.ts:112-114`) and `refineUnit` (`decide.ts:490-503`, which re-resolves a unit's claim on its own when it is not the candidate's primary claim). `resolveEvent` (`owner.ts:131-141`) runs `resolveCandidate` per candidate, in the sorted order from `candidatesOf` (billId, bindingId, revision; `owner.ts:103`); a `null` result drops that candidate.
- `replay.ts:40-58` calls `resolveEvent` again from stored inputs, so the same sequence runs on replay.

### Set-up before any test (`owner.ts:388-422`)
- `amount` = cents of the claim's first usable amount with meaning `paid` (`amountOf`, `relate.ts:141-143`; usd and defined only). An amount of another meaning never counts (`owner.ts:387-388`).
- `attempts` = the bill's attempts without `lifecycle === 'withdrawn'`, ordered by `effectiveDate` then `id` (`billAttempts` `owner.ts:381-384`; filter `owner.ts:389`). Every `.find`/`.filter` below inherits this order.
- Local helpers: `at(a, relation)` (`owner.ts:390-417`), `failedRelation(endedOn)` (`owner.ts:418-419`: `failed_on_or_before` iff `endedOn !== undefined && claim.effectiveDate <= endedOn`, else `failed_after`), `knownRelation(a)` (`owner.ts:421-422`: `confirms_scheduled` if `a.lifecycle === 'scheduled' || a.source === 'assumed'`, else `same_payment`).

### The helper `at(a, relation)` (`owner.ts:390-417`), used by steps 0 (partly), 1, 2, 3
Two branches:
1. **Places branch** (`owner.ts:395-404`): taken only when `relation === 'confirms_scheduled'` and the attempt has no allocation with `reversedAt === undefined` (a suspended or merged allocation counts as "live" here; the test reads only `reversedAt`).
   - `placed = assignReceipt(state, bill, claim.effectiveDate)` (`owner.ts:538-551`); `null` -> `at` returns `null`.
   - If `placed.cycles` is set: returns `{owner: ownerOf(placed.occurrence, early false), occurrence: placed.occurrence, early:false, relation:'confirms_scheduled', attemptIds:[a.id], places:true, cycles}` (`owner.ts:399`).
   - Else `confirmChecks(...)` (`owner.ts:372-379`) on the host occurrence; if it returns non-null, result is `{..., ...asks (relation other_accepted or user_payment_differs, paymentId?, attemptIds), attemptIds: asks.attemptIds ?? [a.id]}` (`owner.ts:403`) with `places:true`.
   - Else `owner = placed.early ? ownerOf(.., early true) : existing(a)`, `relation 'confirms_scheduled'`, `places:true` (`owner.ts:404`).
2. **Ordinary branch** (`owner.ts:406-416`): `occ = occurrenceOfAttempt(state, a.id) ?? homeCycle(state, bill, claim.effectiveDate)` (`relate.ts:94-98`; `owner.ts:253-258`); `null`/undefined -> returns `null`. `early = relation==='confirms_scheduled' && window(hostOcc) opens after claim date` (`owner.ts:411`). `asks = confirmChecks(...)` only when `confirms_scheduled && !early` (`owner.ts:413`); if non-null result is an `owner`-kind with `...asks` (`owner.ts:414`). Otherwise `owner = early ? ownerOf(occ, true) : existing(a)`, `attemptIds:[a.id]` (`owner.ts:415-416`).
   - So for every relation other than `confirms_scheduled`, the cycle is the attempt's own allocated cycle (live allocation, else the last allocation in array order), not the cycle the receipt's date would be placed on.

`confirmChecks` (`owner.ts:372-379`) -> `heldPayment` (`owner.ts:348-360`): first live user entry on the cycle that the receipt does NOT attach to (attaching = equal amount and within 5 days of the entry as the user corrected it, `owner.ts:353-356`) gives `{relation:'user_payment_differs', paymentId}`; else accepted email payments on the cycle other than the confirmed one give `{relation:'other_accepted', attemptIds:[refs...]}`; confirmChecks prepends the confirmed attempt id (`owner.ts:377`). If neither, and the cycle (without that attempt's allocations) is not open, `{relation:'other_accepted', attemptIds:[a.id]}` (`owner.ts:378`).

### The tests in order (first return wins; each "falls through" if its guard fails)

**Step 0, undone/removed payment** (`owner.ts:423-433`). Candidate: first attempt (in `billAttempts` order, withdrawn included, `owner.ts:424`) with `lifecycle === 'withdrawn'` and (claim has a confirmation number equal to the attempt's, OR amount defined and equal, no conflicting number (`relate.ts:119-122`), and |date difference| <= 5 days). Result when its cycle is found (`occurrenceOfAttempt ?? homeCycle`, non-null): `{owner: ownerOf(occ,false), occurrence: occ, early:false, relation:'other_accepted', attemptIds:[withdrawn.id]}`. If the cycle is null it falls through to step 1. Runs before everything else, including a confirmation number that names a live attempt.

**Step 1, confirmation number** (`owner.ts:435-443`), guard `claim.confirmationNumber !== undefined`. `numbered` = non-withdrawn attempts with that number; `named` = the first one that is not failed/cancelled, else `numbered[0]` (`owner.ts:437-438`). If none: falls through.
- `named` failed or cancelled -> `at(named, failedRelation(named.endedOn))` (`owner.ts:440`). The amount is NOT compared on this branch.
- else `at(named, amount === named.amountCents ? knownRelation(named) : 'other_accepted')` (`owner.ts:441`). A `scheduled`/`accepted` attempt only; an attempt whose lifecycle is neither (impossible after the filters) is not reachable.

**Step 2, same-payment test on email payments** (`owner.ts:445-457`), guard `amount !== undefined` (this guard encloses steps 2 and 3). `same` = attempts with lifecycle `accepted` or `scheduled` passing `samePaymentAsAttempt` (`relate.ts:125-138`): equal amount and no conflicting number; for a `scheduled` lifecycle or `source === 'assumed'` the claim date must lie in [attempt date - 2 days, attempt date + 5 banking days]; for an accepted attempt, within 5 days.
- `same.length === 1`: `a = same[0]`. If `knownRelation(a) === 'same_payment'`, `laterCycle(...)` (`owner.ts:243-250`) is consulted; non-null -> `{owner: ownerOf(later,false), occurrence: later, early:false, relation:'other_accepted', attemptIds:[a.id]}` (`owner.ts:451`). Else `at(a, knownRelation(a))` (`owner.ts:452`).
  - `laterCycle` is non-null only when the attempt has a cycle, `assignReceipt` for the receipt date returns a single non-early cycle different from the attempt's, that cycle is due after the attempt's and is open.
- `same.length > 1`: `r = at(same[0], 'other_accepted')`; `null` -> the whole function returns `null` (it does not fall through, `owner.ts:455`); else `{...r, owner: ownerOf(r.occurrence,false), attemptIds: same.map(id)}` (`owner.ts:456`). The cycle is that of `same[0]` (earliest attempt date, then id).
- `same.length === 0`: falls to step 3.

**Step 3, failed attempt tied by amount and date (SEQ-39)** (`owner.ts:458-462`), inside the amount guard: first attempt (by order) with lifecycle failed/cancelled, equal amount, no conflicting number, |date diff| <= 5 -> `at(failed, failedRelation(failed.endedOn))`. Only the first is taken; a second failed attempt matching the same way is never consulted (reproduced: two failed attempts, only the earlier-dated one is named).

**Step 3b, reported failures that tie to no attempt** (`owner.ts:464-479`). Candidates = `reportedFailuresOf` (`owner.ts:307-313`): failure/return/cancellation claims from `cand.claims`, then `cand.emailClaims`, then `state.reportedFailures` of this bill, in that order; `.find` takes the first that satisfies: same confirmation number as the receipt's, OR (amount defined, failure's first usable amount equal, NOT (both have confirmation numbers), AND (`watchedAt(receipt date, failure date)` OR the receipt is 1 to 5 days after the failure)). On match: `occ = assignReceipt(...)?.occurrence ?? homeCycle(...)`; if `occ !== null` returns `{owner: ownerOf(occ,false), occurrence: occ, early:false, relation: failedRelation(f.effectiveDate), attemptIds: []}` (`owner.ts:477`); if null falls through to step 4. `failedRelation` here receives the failure's claim date, so a receipt dated on or before the failure date is `failed_on_or_before`.
- `watchedAt` (`owner.ts:328-331`): cycle = `assignReceipt(receipt date)?.occurrence ?? homeCycle`; true iff `paid <= at && at <= watchEndsFor(...)`.

**Step 4, the user's entries** (`owner.ts:480-515`), guard `amount !== undefined`. Builds `tied` by iterating `occurrencesInOrder(bill)` (due date, then key; `relate.ts:48-51`) and each cycle's `entriesInOrder` (paidOn, then paymentId; `relate.ts:57-60`): every entry whose corrected amount (`entryNow`, `owner.ts:319-322`) equals the receipt amount and whose corrected date is within 5 days. Ended entries are included (`ended = entryEnded(...)`, `owner.ts:334-339`: `null` = not ended; a `Date` = ended on it; `undefined` = ended with no known date).
- `tied.length > 1`: `{owner: ownerOf(first cycle,false), occurrence: first.occurrence, early:false, relation:'other_accepted', attemptIds:[], paymentIds: ids sorted}` (`owner.ts:498-503`). Standing and ended entries are counted together.
- `tied.length === 1`: if `first.ended !== null` -> `{..., relation: failedRelation(first.ended ?? undefined), attemptIds:[], paymentId}` (`owner.ts:505-510`); else `laterCycle(...)` non-null -> `{occurrence: later, relation:'other_accepted', attemptIds:[], paymentId}` (`owner.ts:511-512`); else `{occurrence: first.occurrence, relation:'user_payment_same', attemptIds:[], paymentId}` (`owner.ts:513`).
- `tied.length === 0`: falls through.

**Step 5, not tied: place the receipt** (`owner.ts:516-528`). `assignReceipt` (`owner.ts:538-551`): the open cycles (`isOpen`, `relate.ts:67-71`) whose window opened by the date; one -> that cycle; several -> first plus `cycles` list; none -> `receiptCycle` (the latest cycle holding a payment whose window opened and has not closed at D+5, `owner.ts:215-221`) as non-early; else the oldest open cycle as `early:true`; else the latest non-canceled cycle whose window opened; else `null`. `null` -> `resolveReceived` returns `null` (`owner.ts:520`). Base = `{owner: ownerOf(placed.occurrence, placed.early), occurrence, early, relation:'new', attemptIds:[]}`; with `cycles` adds `cycles` and returns (`owner.ts:525`); else `heldPayment(state, host, claim, amount)` (no `except`): non-null merges `{relation, paymentId?|attemptIds}` (`owner.ts:527-528`).

### Every result shape (enumerated from the return statements above)
- `null` (candidate dropped): places-branch `assignReceipt` null (`owner.ts:397`); `at` with no cycle (`owner.ts:407`); step 2 several with `at` null (`owner.ts:455`); step 5 `assignReceipt` null (`owner.ts:520`).
- Relation values and where each is produced:
  - `new`: step 5 only (`owner.ts:523`).
  - `same_payment`: step 1 and step 2 via `knownRelation` for an accepted non-assumed attempt.
  - `confirms_scheduled`: step 1 and step 2 for a scheduled or assumed attempt, ordinary or places branch.
  - `user_payment_same`: step 4 only (`owner.ts:513`).
  - `user_payment_differs`: only from `heldPayment` (`owner.ts:357`), i.e. step 5 and `confirmChecks`.
  - `other_accepted`: step 0; step 1 (amount differs); step 2 (`laterCycle`, or several attempts); step 4 (several entries, or `laterCycle`); `heldPayment` accepted list; `confirmChecks` not-open fallback.
  - `failed_on_or_before` / `failed_after`: step 1 (named failed or cancelled), step 3, step 3b, step 4 (ended entry). A failed attempt with no `endedOn` gives `failed_after` (reproduced).
- Owner kinds: `existing_attempt` (ordinary non-early non-asking `at`; places branch non-early without asks) and `owner` (everything else). Never `candidates` or `none` from this function; several open cycles are carried in the `cycles` field and turned into `candidates` later (`decide.ts:554-565`, `owner.ts:117-129`).
- Fields: `attemptIds` (0, 1 or several), `paymentId` (step 4 single/ended/later; `heldPayment` entry), `paymentIds` (step 4 several), `cycles` (step 5 and places branch), `places` (places branch), `early`, `occurrence`. `link`, `reschedules`, `scheduledRelation` are never set here.
- `attemptIds` length by shape: 0 (3b, step 4, step 5 with entry or none), 1 (all `at` results without extras; confirmChecks not-open), several (step 2 `same.length>1`; `confirmChecks` with accepted email payments; the confirmed attempt is always `[0]`).
- Attempts together with a payment id: `confirmChecks` returning `user_payment_differs` gives `attemptIds:[a.id]` and `paymentId` (reproduced, see M15).
- Cycle chosen: attempt's cycle (steps 0-3 ordinary), `laterCycle` cycle, first tied entry's cycle (step 4, earliest cycle in due order, not sorted by id), receipt placement (3b, 5, places branch).

Reach: enumerated (every return in `owner.ts:386-529` read). Reproduced by scratch run: steps 1, 2(>1), 3, 3b, 4 (several), 5, places branch with two cycles, `confirmChecks` with entry and with an accepted payment.

### Tests per branch (committed; observed by reading, not all re-run)
- Step 0: `engine/__tests__/reviewCycle3.test.ts:79`.
- Step 1: `reviewCycle1.test.ts:44` (number with another amount); `decideOutcomes.test.ts:672-691` (S-33, number names a failed attempt, `failed_on_or_before`); `reviewCycle9.test.ts:30-66` area is about schedules (not this step).
- Step 2: `matching.test.ts:212,220` (S-61 C1, C2, `other_accepted`); `decideOutcomes.test.ts:278` (S-05) and `:608` (S-30) with `another_payment_email` cards at `:583`, `:626`; `reviewCycle15.test.ts:100` (same payment, `laterCycle` null), `:87` (`laterCycle` non-null with an entry); `reviewCycle1.test.ts:59` (confirms scheduled). No committed test found for `same.length > 1` among attempts (grep for `another_payment_email` assertions found only the tests above, none with two attempts).
- Step 3: `decideOutcomes.test.ts:693-731` (S-34, cases A, B on or before; later cases after, card at `:728`).
- Step 3b: `reviewCycle7.test.ts:36,48` (return in same email or in `reportedFailures`); `reviewCycle9.test.ts:85-99`.
- Step 4: `reviewCycle1.test.ts:68,81,95`; `reviewCycle2.test.ts:49,65`; `reviewCycle16.test.ts:91,105,119`; `reviewCycle17.test.ts:73-99,122-143`; `decideOutcomes.test.ts:529,632` (S-27, S-31).
- Step 5: `reviewCycle2.test.ts:26-47,118-140`; `reviewCycle3.test.ts:68`; `reviewCycle12.test.ts:38,49` and `reviewCycle11.test.ts:47,73` (places branch); `reviewCycle14.test.ts:61,74,84` (confirmChecks); `decideOutcomes.test.ts:230` (S-04, two cycles card at `:253`).

Surprises: (a) step 1 does not compare amounts for a failed or cancelled named attempt. (b) the comment above step 4 (`owner.ts:480-486`) says other entries relate "only on the cycle whose window holds the receipt's date", but step 4 itself tests only amount and 5-day proximity on any cycle; the window logic is in step 5/`heldPayment`. (c) The places-branch condition reads only `reversedAt`, so an attempt whose only allocation is suspended or merged is not treated as unplaced (`owner.ts:395`).

---

## M14 · `PaymentAttempt.endedOn` and reported failures (type B)

### `endedOn`
- Type: optional civil-date string. Schema `endedOn: opt(civilDate)` (`src/records/records.ts:116`, inside `PaymentAttempt` `:113-117`). No cross-field rule ties it to `lifecycle`: `records.ts` contains no validator mentioning `lifecycle` besides the literal set at `:115` (grep `lifecycle` over `src/records`, `src/store`, `src/core`, `src/ports` found only that line).
- Writers of `endedOn` in `src` (enumerated by grep `endedOn` over `src`, tests excluded): only `applyChanges` case `set_attempt_status` (`state.ts:114-119`: sets `a.lifecycle = c.lifecycle; a.endedOn = c.endedOn`, appends the observation to `evidenceIds`, optionally sets `linkedPaymentId`). The only producer of that change is `correctionChanges` (`decide.ts:314-322`): `lifecycle = claim.kind === 'cancelled' ? 'cancelled' : 'failed'` (a `returned` claim gives `failed`), `endedOn = claim.effectiveDate` (the failure's own date, whatever its `dateMeaning`). The change type requires `endedOn` (`types.ts:145-153`, non-optional). `create_attempt` (`state.ts:84-96`) never writes it and only creates `scheduled`/`accepted` (`types.ts:110-124`).
- Transitions that write it: `scheduled|accepted -> failed` and `scheduled|accepted -> cancelled` through that one change (also possible from an already failed/cancelled attempt: a second set overwrites `endedOn`, but `decide` routes a second notice of a failure to "already ended" and `ignore`; `rules.ts:119-122`; not reproduced). `attach_evidence` with `upgrade` writes `source`/`lifecycle` to `reported`/`accepted` and leaves `endedOn` alone (`state.ts:105-113`). The `withdrawn` lifecycle is written by nothing in `src` (grep `withdrawn` non-test: only schema, `combine.ts`, `owner.ts`, `app/types.ts`); the writer is outside the repository (undo/remove belongs to S6 per the comments, e.g. `src/app/types.ts:3`). Documentation-labelled only.
- Can a failed or cancelled attempt lack it? In the engine's own output: no, every engine write sets it. In stored data the schema allows it, and a store-level patch can set `lifecycle` without it (the store suite patches both together, `src/testing/storeSuite.ts:1239`). No committed test builds a failed/cancelled attempt without `endedOn` (grep `lifecycle: 'failed'|'cancelled'` across `src` leaves no line without `endedOn` except the type at `types.ts:147`). How each reader treats a missing value:
  - `resolveReceived`: `failedRelation(undefined)` -> `failed_after` (`owner.ts:418-419`). Reproduced: a failed attempt without `endedOn` gives `failed_after`, rule `R9.ask`, card `receipt_after_return`.
  - `entryEnded` for a user entry whose linked or paired email payment ended: `pair.endedOn ?? undefined`, i.e. "ended, date unknown" (`owner.ts:337-338`), distinct from `null` = not ended.
  - Combined view: `endedOn: att.endedOn ?? null` (`combine.ts:323`); the balance add-back requires `endedOn !== null` (`combine.ts:155-156`) so an undated ended attempt adds nothing back; `pairEnded` maps it to `failedOn: null` (`combine.ts:100,110`).
  - `owner.ts:101-103` (`watchEnds`) does not read it.
- Consumers outside the engine: the store keeps it as an opaque record field; `app/types.ts:75` exposes `endedOn: CivilDate | null` on the email payment view (`EmailCycleView`), built in `combine.ts:318-323` (accepted rows get `null`).
- Rows with an ended attempt exist in `combine` only for `source !== 'scheduled'` (`combine.ts:312-323`); a failed attempt whose `source` is `scheduled` produces no row and so no DD-30 pair (relevant to `entryEnded`).
- Tests: `decideOutcomes.test.ts:679,701`; `decideCombined.test.ts:102`; `combined.test.ts:88-128,185-237,490,540-589,642,681-691,834-863`; `reviewCycle1.test.ts:144`; `reviewCycle8.test.ts:28`; `reviewCycle15.test.ts:72`; `reviewCycle16.test.ts:139`. None omit `endedOn` for a failed attempt.

### Reported failures, shape, writer and the places `resolveReceived` reads them
1. **Candidate's claims** `cand.claims` (`owner.ts:309-311`): the claims of this candidate's interpretation of the current event (`Candidate.claims`, `owner.ts:24`; assigned `owner.ts:101`). Shape `ClaimView` = `Pick<Claim, kind | amounts | effectiveDate | dateMeaning | identifiers | confirmationNumber | scheduleId | plainTextAgrees>` (`types.ts:39-41`); there is no id, event index or observation id on it. Writer: the caller of `decide`/`resolveEvent` (S6, outside `src`; the engine only receives `DecideInput.events`, `types.ts:44-52,94-105`).
2. **The email's other events' claims** `cand.emailClaims` (`owner.ts:96-100`): claims of every interpretation of every other event of the same email (`e.eventIndex !== event.eventIndex`) whose binding's `billId` equals the candidate's bill (any binding of that bill, any revision), all claim kinds; filtered to failures at `owner.ts:308-311`. Source `OwnerInput.email` / `DecideEnv.events` (`decide.ts:96-100`). Same writer as 1.
3. **`EngineState.reportedFailures`** (`types.ts:60-76`): `readonly ReportedFailure[]`, optional (absent means none); `ReportedFailure = {billId, claim: ClaimView, observationId: string}`. The doc comment says it holds failures read earlier, verified, that tied to no known payment, and that "S6 supplies them while within 35 days of their effective date" (`types.ts:60-65`). No code in `src` writes it (grep `reportedFailures`: only `types.ts`, `decide.ts:70,269,1001`, `replay.ts:79`, `owner.ts:311`). Documentation-labelled: writer outside `src`. The engine stores it in each decision's context filtered to the decision's bills (`decide.ts:1001`) and replay accepts it as optional (`replay.ts:79`).

Only kinds `failed`, `returned`, `cancelled` are read (`isFailure`, `owner.ts:308`).

### Can one failure appear in more than one place? Identity
- Same event and email: a failure in the same event is in `cand.claims` only; `emailClaims` excludes the same event. A failure in another event of the email is in `emailClaims` only. So within one email a failure is in exactly one of 1 and 2.
- 3 can also hold a claim identical in content to one in 1 or 2 (S6 supplies earlier decisions' claims; nothing in `src` prevents including the email's own). Nothing in the engine deduplicates and no engine code compares `observationId`. The identifying fields available are the claim's `kind`, `amounts`, `effectiveDate`, `confirmationNumber` and `scheduleId` (plus `billId`/`observationId` on `ReportedFailure`); `resolveReceived` uses `confirmationNumber`, first usable amount and date (`owner.ts:468-473`). Duplicates are harmless in `resolveReceived`: `.find` returns the first match in the order 1, 2, 3 (`owner.ts:309-311`) and the predicate depends on claim content only. `scheduledFacts` also concatenates the same three sources with `.some` (`decide.ts:267-271`; `c !== claim` is an object-identity exclusion at `decide.ts:271`).
- Reproduced: a receipt with the same return both in another event of the email and in `reportedFailures` -> the return decides `R6.same_email` (ignore) and the receipt `R9.kept_as_evidence`, same as with one copy.
- Tests: failure in the same email, two orders (`reviewCycle7.test.ts:36`); failure only in `reportedFailures` (`reviewCycle7.test.ts:48`; `reviewCycle9.test.ts:86`). No committed test with the same failure in more than one place.

Reach: enumerated for writers in `src` (grep over the whole of `src`); the S6 writer of `reportedFailures` and of record writes is unresolved (outside the repository).

---

## M15 · Consumers of each resolution shape (type A)

### Consumers (enumerated)
All in `decide.ts` (callers of `resolveEvent`: `decide` `:107,114`, `replay.ts:40-58`).
1. `unitsOf` (`:75-92`): with `res.cycles` set the event yields ONE unit (the first claim in 03's order) keyed `<eventIndex>:owner` (`:78-85`).
2. `factsOf` (`:171-218`): `owner` count `several` if `res.cycles`, `early` if `res.early`, else `one` (`:185`); `uncertain` from the bill's `captureComplete` and the occurrence's `uncertain` flag (`isUncertain` `:150-154`, on `res.occurrence`).
3. `receivedFacts` (`:244-261`): `relation = res.relation ?? 'new'`; `notOpen` only for `relation === 'new'` (`:252`); `confirmed = res.attemptIds[0]` only for `confirms_scheduled` (`:254`); `match = matchAmount(confirmed ? withoutPayment(state, confirmed) : state, bill, res.occurrence, ...)` (`:258`), i.e. against the cycle in `res.occurrence`.
4. `firstMatch` over `rules.ts` rules (`rules.ts:163-202`): `R9.same_payment` (trusted, owner `one`, relation `same_payment`, or `confirms_scheduled` with evidence and non-partial match), `R9.user_payment` (`user_payment_same`, trusted, owner `one`, evidence), `R9.kept_as_evidence` (relation `failed_on_or_before`, no trust, owner, or mail condition of its own; but `R1-R4` come first), `R9.unverified_evidence` (same/confirms/user_payment_same/user_payment_differs, not trusted, not `mismatch`), `R9.auto` (relation `new` only), `R9.ask` (any received with owner `one`/`early`/`several`).
5. `buildProposal` (`decide.ts:564-648`) and its builders: `autoChanges` (`:711-758`), `askCard` (`:760-840`), generic `ignore` (`:586-592`: attaches evidence only for rules `R8.same_payment` and `R6.already_ended`, so no received rule attaches evidence on `ignore`).
6. `ownerResolutionOf` / `decideUnit` (`:506-532,554-565`): proposal `owner` is `res.owner`, or `candidates` when `res.cycles` is set; `proposal.occurrence = res.occurrence`; `proposal.candidates` = `optionsOf(res)` when `cycles`.
7. `contextOf` (`:964-1003`): stores `interpretations`, `claimKind`, `unitOwner`, the filtered state (attempts, allocations, overlays, cycles, host bills, `reportedFailures` of the bills), not the resolution itself. Replay re-resolves from that state (`replay.ts:40-58`). `holds`: `set_hold` is a no-op in `applyChanges` (`state.ts:~150`: "The hold's instants are S4's") and is emitted only by `scheduledChanges`, not by receipts; receipts end holds via `endHold` (`decide.ts:477-481`) on `res.occurrence`, in `autoChanges` for `R9.same_payment` upgrade and `R9.auto` (`:731,749`).
8. Beyond `decide.ts`: the cards and changes are consumed by S6 (record writes, card store, `act`), which is not in `src` (grep for `decide(`/`applyChanges` outside `engine`: none; `state.ts:1-3,9`, `app/types.ts:3` say S6 does it). `src/app/types.ts` declares the public `Card` and `act` but implements nothing. Documentation-labelled; unresolved beyond the engine.

### Per resolution shape (reasoned from code; items marked "reproduced" were also run)
| Shape | Rule reached | Changes | Card (kind; `attempts`; `payments`; `occurrences`) |
|---|---|---|---|
| `same_payment`, one attempt, trusted | `R9.same_payment` | `attach_evidence` on `attemptIds[0]` (+`confirmationNumber` if attempt lacks one) (`decide.ts:714-723`), silent `payment_confirmed` | none |
| `same_payment`/`user_payment_same`/`user_payment_differs`/`confirms_scheduled` unverified | `R9.unverified_evidence` (ignore) | none | none |
| `confirms_scheduled` trusted, evidence ok, match not below/above | `R9.same_payment` | `attach_evidence` with `upgrade`; if `places` also `allocate` on `res.occurrence`; `variableSettlement`; `endHold` (`:719-731`) | none |
| `confirms_scheduled` otherwise (no evidence, partial/over) | `R9.ask` -> `askCard` | none | `another_payment_email`, `attempts = attemptIds` (`:782-787`) |
| `confirms_scheduled` placed with `cycles` | `R9.ask` | none | `two_cycles` (`:773-780`): `occurrences = res.cycles`, `options`, `attempts` only when `places` |
| `user_payment_same` trusted + evidence | `R9.user_payment` | `put_overlay confirmed` for `res.paymentId` (`:736-742`) | none |
| `user_payment_differs` | `R9.ask` | none | `receipt_differs`; `payments=[paymentId]`; NO `attempts` field even if `attemptIds` is non-empty (`:789-791`) |
| `other_accepted` | `R9.ask` | none | `another_payment_email`; `attempts = attemptIds` (all of them); `payments` from `paymentId`/`paymentIds` (`:792-794`, `:765`) |
| `failed_on_or_before` | `R9.kept_as_evidence` (ignore), before `R9.ask` | none (no `attach_evidence`) | none |
| `failed_after` | `R9.ask` | none | `receipt_after_return`; `attempts = attemptIds`; `payments` from entry (`:795-797`) |
| `new` | `R9.auto` or `R9.ask` | `create_attempt`+`allocate`+... | `payment_row` or `early_payment`/`partial`/`card_below_balance`/`ask` |

### The four questions
- **More than one attempt named.** Only `other_accepted` carries several (step 2 `same.length>1`; `confirmChecks` + accepted email payments). The unit is one decision on the first attempt's cycle; the card `another_payment_email` lists all attempt refs in `attempts` and `occurrences:[res.occurrence]` only (reproduced: two accepted attempts on two cycles give `attempts:[att-1,att-2]` and `occurrences:[Oct]`; owner kind `owner`, not `candidates`). No change is made. The facts' `match` and `uncertain` read only `res.occurrence`.
- **Attempts together with reported failures.** Excluded by construction: the 3b return has `attemptIds: []` and no field names the failure (`owner.ts:477`), so no consumer receives an attempt and a reported failure together. Reproduced: a receipt tied to a reported failure after it gives `receipt_after_return` with `attempts: []`, owner kind `owner`. The card carries nothing that identifies the failure. Attempts together with a user entry do occur: `confirmChecks` -> `user_payment_differs` gives `attemptIds:[att-s]` and `paymentId:p-1`, and the card `receipt_differs` lists `payments:['p-1']` but not the scheduled attempt (reproduced).
- **Result on a cycle other than the receipt's.** Occurs for: attempt-based relations (the attempt's cycle, `owner.ts:406`), `laterCycle` results (`other_accepted`, occurrence = the later open cycle; reproduced: weekly bill, entry on Nov 4 cycle, receipt Nov 8 gives card on the Nov 11 cycle with `payments:['p-1']`), step 4 entries on whatever cycle (reproduced: two entries on two cycles give one card on the first (earliest due) cycle `occurrences:[Nov 4]` with `payments:[p-1,p-2]`). Consumers use `res.occurrence` throughout: facts (`isUncertain`, `matchAmount`), proposal `occurrence`, card `occurrences`, `endHold`, `variableSettlement`, and allocation only in the `places` case. Owner kind `owner` carries that occurrence (`optionsOf`/`ownerResolutionOf`).
- **`failed_on_or_before` / `failed_after` with several attempts.** Excluded as a producible shape: every failed-relation return names at most one attempt (`at(named|failed, ...)` -> `attemptIds:[a.id]`; 3b and step 4: `[]`; step 3 takes `.find`, only the first). Reproduced: two failed attempts both within 5 days -> only the earlier-dated is named, `failed_on_or_before` per its `endedOn`. With a relation of either value, consumers act as in the table (ignore, or one ask). With `failed_after` the card is `receipt_after_return` even for unverified mail (`verified:false`, no trust test in `R9.ask`).
- Other shapes: relation `failed_*` never reaches `askCard`'s `res.cycles` branch (not produced with `cycles`).

Tests per shape: `same_payment`/R9.same_payment `reviewCycle15.test.ts:100`; `confirms_scheduled` `reviewCycle1.test.ts:44-66`, `reviewCycle14.test.ts:61,74,84`; places and `two_cycles` `reviewCycle12.test.ts:38,49`, `reviewCycle11.test.ts:47,73`, `decideOutcomes.test.ts:230-253`; `user_payment_same` `reviewCycle1.test.ts:81`, `decideOutcomes.test.ts:529`; `user_payment_differs` `decideOutcomes.test.ts:632`, `reviewCycle2.test.ts:49`, `matching.test.ts:226`; `other_accepted` `reviewCycle2.test.ts:36-47`, `matching.test.ts:212-224`, `reviewCycle16.test.ts:91-117`, `reviewCycle17.test.ts:73-96`, `reviewCycle15.test.ts:87`; `failed_on_or_before` `decideOutcomes.test.ts:672-715`, `reviewCycle17.test.ts:99`; `failed_after` `decideOutcomes.test.ts:728`, `reviewCycle1.test.ts:95`, `reviewCycle2.test.ts:65`.

Surprises: (a) `R9.kept_as_evidence` writes no `attach_evidence` although the rule's reason says "kept as evidence"; the only `ignore` rules that attach evidence are `R8.same_payment` and `R6.already_ended` (`decide.ts:587-589`). (b) The card for `user_payment_differs` drops the scheduled attempt that `confirmChecks` named.

---

## M16 · `resolveCredit` (type A)

`owner.ts:703-739`, reached via `resolveCandidateFor` `case 'credit'` (`owner.ts:173`) from `resolveCandidate` and `refineUnit` (as in M13).

Steps, in order:
1. `amount = (amountOf(claim, ['credit']) ?? anyAmount(claim))?.amountCents` (`owner.ts:705`): the first usable usd amount of meaning `credit`, else the first usable amount of any meaning.
2. Accepted-attempt test (`owner.ts:706-710`): `billAttempts(...)` (bill's attempts ordered by `effectiveDate`, then `id`, withdrawn included in the array but excluded by the test) `.find` the FIRST attempt with `lifecycle === 'accepted'` AND (confirmation number equal to the claim's (no amount, date or watch test), OR (amount defined AND `a.amountCents === amount` AND `a.effectiveDate <= claim.effectiveDate` AND `claim.effectiveDate <= watchEnds(state, a)`)). The amount branch has no `conflictingNumber` test, so an attempt with a different confirmation number but the same amount in its watch matches. Scheduled, failed, cancelled and withdrawn attempts never match.
3. If a match: `occ = occurrenceOfAttempt(state, match.id)` (`relate.ts:94-98`: live allocation, else the LAST allocation in `state.allocations` array order; `undefined` only when the attempt has no allocation row at all; a reversed-only attempt still has a cycle). If `occ !== undefined` returns `{owner: existing(match), occurrence: occ, early:false, attemptIds:[match.id]}` (`owner.ts:711-714`).
4. If the matched attempt has no occurrence: the function does NOT try the next matching attempt (`.find` already chose one) and falls through to step 5 (reproduced: att-1 with no allocation and att-2 with one, both matching; result `R4.credit.ignore`, owner kind `owner`, `matchesPayment:false`).
5. User entries (`owner.ts:715-735`), guard `amount !== undefined`: iterate `occurrencesInOrder` and `entriesInOrder`; an entry matches when its corrected amount (`entryNow`) equals `amount`, its corrected `paidOn <= claim date` and `claim date <= watchEndsFor(state, bill, o.key, now.paidOn)`. No test excludes a failed entry (no `entryEnded` check) or an entry already paired with an email attempt (no `pairedTo` check, unlike `resolveCorrection` `owner.ts:657-664`). With `refunded.length >= 1`: `{owner: ownerOf(first cycle,false), occurrence: first.occurrence, early:false, attemptIds:[], ...(1 ? {paymentId} : {paymentIds: sorted})}` (`owner.ts:728-734`); the occurrence is the first cycle in due order, not the one of `paymentIds[0]` after sorting.
6. Fallthrough (`owner.ts:736-738`): `home = homeCycle(state, bill, claim.effectiveDate)`; `null` -> returns `null`; else `{owner: ownerOf(home,false), occurrence: home, early:false, attemptIds:[]}`.

Result shapes (enumerated, three returns plus `null`): `existing_attempt` with `attemptIds:[id]` (1); `owner` with `paymentId` (1 entry) or `paymentIds` (several), `attemptIds:[]`; `owner` with no payment ids; `null`. `paymentId` and `paymentIds` are never both set; `attemptIds` is never longer than 1; an `existing_attempt` owner never carries payment ids; `owner` kind never carries attempt ids.

Reproduced (scratch, `reversedOnly` run): an accepted attempt whose only allocation is reversed still matches (`existing_attempt`, `R4.credit.ask`).
Tests: `decideOutcomes.test.ts:733-775` (S-39 A, D: attempt match by amount and by number alone; B, C, E: no match, unverified, outside watch); `reviewCycle5.test.ts:67` (entry); `reviewCycle7.test.ts:136` (entry outside watch); `reviewCycle17.test.ts:145-160` (two entries, one entry); `reviewCycle1.test.ts:186-201` (attempt created by an earlier proposal of the same call). No committed test for step 4 (matched attempt without allocation), for number-only match outside the watch window, or for a failed entry matching.

Reach: enumerated (all returns read; scratch reproductions as noted).

---

## M17 · `matchesPayment` and other deciders (type J)

### `matchesPayment`
- Field: `CreditFacts.matchesPayment: boolean` (`facts.ts:81-84`; domain `facts.ts:158`).
- Computed in one place for credits resolved to a single owner: `res.owner.kind === 'existing_attempt' || res.paymentId !== undefined || (res.paymentIds?.length ?? 0) > 0` (`decide.ts:216`). It never reads `attemptIds`, `cycles` or `relation`. For an event with several candidates or none, `neutralFacts` gives `matchesPayment:false` (`decide.ts:227,239-240`, `factsOf` `:201-203`).
- Readers: `R4.credit.ask` (`rules.ts:70-73`: `role credit && trusted && matchesPayment && owner === 'one'`); `R4.credit.ignore` (`rules.ts:74`) is the fallback for every credit; `checkFacts`/domains (`facts.ts:158`). Outcome `ask` -> `buildProposal` -> `askCard` (`decide.ts:595`; `facts.role === 'credit'` at `:769-772`): card `refund_matches` with actions `still_paid`/`not_paid`, `attempts = res.attemptIds.map(refTo)`, `payments` from `res.paymentId`/`res.paymentIds` (`:765`), `occurrences:[res.occurrence]`. `R4.credit.ignore` makes no card and no change. Earlier rules decide first: `R1`-`R3` (mail, copy, header), `R4.unbound`, `R4.earlier_sender` (a credit from an earlier binding revision is ignored before `R4.credit.ask`, `rules.ts:66-69`).
- `refund_matches` is also the `rule.reason` for `R4.credit.ask` (`rules.ts:71`).

### Other sites that decide whether a credit matches a payment (enumerated by grep `credit|refund` over all non-test `src`)
Only `resolveCredit` (`owner.ts:703-739`) decides it; `decide.ts:216` is the translation of its result into the fact; the oracle `engine/__tests__/oracle.ts:109,314-315,401` restates the rule from the spec as a test oracle (it takes `matchesPayment` as given). No other code in `src/engine`, `src/store`, `src/app`, `src/ports`, `src/core`, `src/records` tests a credit against a payment (grep result: `records.ts:28,102,105`, `facts.ts`, `decide.ts:216,239,540,769-770`, `owner.ts` as listed, `rules.ts:71-74`). Nearby matchers with other names exist but are for other claim kinds and do not read credits: `samePaymentAsAttempt` (receipts, `relate.ts:125`), `namesScheduled`/`namesReceived` (corrections, `owner.ts:277,292`). Reach: enumerated (the whole non-test source searched by identifier; trail on other names: searched `refund`, `matchesPayment`, `credit`, `existing_attempt` consumers; nothing else).

### Owner shapes against the sites
- `owner` kind with `attemptIds` zero, one or several: `resolveCredit` never returns `owner` kind with any attempt id (`owner.ts:731,738` give `attemptIds: []`). `matchesPayment` would not read them anyway; so for `owner` kind the fact is true only via `paymentId`/`paymentIds`. The `owner` kind with `attemptIds` of one or several occurs only in receipt resolutions, which never reach credit facts. Excluded as a producible credit shape.
- Both `paymentIds` and `attemptIds`: not produced by `resolveCredit` (`paymentIds` only with `attemptIds: []`, `owner.ts:731-733`; an `existing_attempt` result sets neither). If such a value were supplied, `matchesPayment` would be true via `paymentIds`, and `askCard` would put both lists on the card (`attempts` and `payments`) (`decide.ts:765,770`). Derived.
- `existing_attempt` with `attemptIds:[id]`: true; card `attempts:[id]`, `payments` absent.
- Single entry: `owner` + `paymentId`: true; card `payments:[id]`, `attempts:[]`.
- Several entries: `owner` + `paymentIds` (sorted): true; card `payments` all, `occurrences` only the first entry's cycle (reproduced for the receipt analogue; credit by code `owner.ts:731`; committed test `reviewCycle17.test.ts:149-153`).
- Replay: a replay-rebuilt unit uses a placeholder resolution with `attemptIds: []` (`replay.ts:49-58`) only when the event no longer resolves to a single owner; for a non-primary claim `refineUnit` re-resolves (`decide.ts:490-503`). Observed from code only.

The single site agrees with itself for every shape `resolveCredit` can produce: enumerated. The tests for the shapes: `decideOutcomes.test.ts:733-775`, `reviewCycle5.test.ts:67`, `reviewCycle17.test.ts:145-160`, `reviewCycle7.test.ts:136`.

Surprise: because there is a single decider, "do the sites agree" is vacuous; the one disagreement with the receipt side is that `resolveCredit` has no failed-entry or paired-entry exclusion, which `resolveCorrection` has (`owner.ts:657-664`) and which receipts handle via `entryEnded` (`owner.ts:334-339`).

---

## M18 · `watchEnds` (type C)

Exists as stated? Exists, with details below.

- Definition `relate.ts:100-103`: `watchEnds(state, attempt) = watchEndsFor(state, state.host.find(b => b.billId === attempt.billId), occurrenceOfAttempt(state, attempt.id), attempt.effectiveDate)`. Inputs it reads: `attempt.billId`, `attempt.id`, `attempt.effectiveDate`, and from `state`: `host` (the bill), `allocations` (via `occurrenceOfAttempt`), `cycles` (via `windowOpens`), and, through `windowOpens`, the combined view of the attempt's own cycle (`combinedOf`).
- `watchEndsFor(state, bill, key, mark)` (`relate.ts:106-116`):
  1. `cap = addDays(mark, 35)`.
  2. If `key === undefined` or `bill === undefined`: returns `cap`.
  3. `ordered = occurrencesInOrder(bill)`; `next` = the occurrence after `key`'s in due order. If `key` is not found in the bill, or there is no next occurrence: returns `cap`.
  4. `nextOpen = windowOpens(state, bill, next)` (`relate.ts:74-91`): the next cycle's `statementDate` if stored; else due date minus `21` (monthly) or `round(0.7*cycleDays)` (other frequencies) days, then, if the previous occurrence in due order (that is, the attempt's own cycle) is settled in the combined view with counted payments, the later of that and the day after the latest counted payment's `paidOn`.
  5. `later = max(nextOpen, addDays(mark, 14))` (ISO string comparison); returns `min(later, cap)`.
- Date returned: a civil date, the last day on which the payment is still watched, inclusive. All callers test `claim date <= watchEnds` (`owner.ts:621,710`, via `watchEndsFor` also `owner.ts:330,637,723`), and the credit test also needs `a.effectiveDate <= claim date` (`owner.ts:709`).
- Missing inputs: no allocation row for the attempt -> `key undefined` -> 35 days (derived from `relate.ts:107`; the scratch run for a credit with such an attempt returned `R4.credit.ignore` for a different reason, no cycle, `owner.ts:711-714`, so the 35-day cap was not observed there). Bill not in `state.host` -> 35 days (`relate.ts:107`). Last cycle of the bill -> 35 days, not 14 (`relate.ts:111-112`). Missing `effectiveDate` is not representable (schema `effectiveDate: civilDate`, `records.ts:114`); an invalid date would throw from `addDays` (`core/civilDate.ts:107-110`). `watchEnds` reads no lifecycle field.
- The bill used is `attempt.billId`'s in `state.host`; `watchEndsFor` callers with a candidate (`owner.ts:330,637,723`) pass `cand.bill`.
- Callers of `watchEnds`: `owner.ts:621` (`resolveCorrection`, only when `cand.earlier`: pool restricted to attempts of that binding revision and `claim date <= watchEnds`), `owner.ts:710` (`resolveCredit`); re-exported as public engine API (`engine/index.ts:16`); no other caller in `src` (grep `watchEnds` over `src`). External callers: unresolved (outside the repository).
- Reproduced boundaries (disposable copy, credit decided by `R4.credit.ask` vs `ignore`, attempt on Oct 7 cycle, `effectiveDate` Oct 3, accepted, one allocation): next cycle due Nov 7 (opens Oct 17, equals mark+14): Oct 17 ask, Oct 18 ignore. Next cycle due Nov 20 (opens Oct 30): Oct 30 ask, Oct 31 ignore. Next cycle due Oct 25 (opens Oct 4 < mark+14): Oct 17 ask, Oct 18 ignore. Next due Dec 20 (opens past the cap): Nov 7 (mark+35) ask, Nov 8 ignore. Next cycle with stored `statementDate` Oct 25: Oct 25 ask, Oct 26 ignore. A credit dated Oct 2 (before the mark) ignores, Oct 3 asks. So the end date is inclusive and the cap is mark+35.
- Boundary tests committed: none found. Searches: grep `watchEnds` in `__tests__` (only `oracle.ts` prose); `watch`, `35 days`, `14 days`, `D+14`, `D+35`, `the watch`, `past its watch` over `engine/__tests__` found only prose and the credit tests that are coarse (`decideOutcomes.test.ts:733-775` case E is 14 days after, `reviewCycle7.test.ts:136`). So no exact-boundary day is pinned by a committed test.

---

## Cross-mission discoveries
1. `resolveReceived` and `resolveCredit` both choose their attempt with a single `.find` in (effectiveDate, id) order; the second matching attempt is never consulted, even when the first cannot be used (credit step 4 above; failed attempts in step 3).
2. Card fields `attempts`, `payments` and `occurrences` are assembled from different parts of the resolution (`res.attemptIds`, `res.paymentId(s)`, `res.occurrence`), so a multi-cycle or multi-payment resolution produces a card whose `occurrences` is one cycle while its payment lists span several (`decide.ts:760-800`).
3. `entryEnded` has three states (not ended, ended on a date, ended with unknown date) while `ReceivedRelation` collapses the last into `failed_after` (`owner.ts:418-419,505-510`).

## Partial or trail-cold missions
None cold. Items unresolved because they lie outside `src` (documentation-labelled, no repository evidence): the writer of `reportedFailures`; the code that maps `Change` records to stored writes and cards (S6); any external caller of `watchEnds`; the writer of `lifecycle 'withdrawn'`. Observation that would settle each: the S6 module source or the host-side integration.

## Coverage line
Read in full: `src/engine/owner.ts`, `relate.ts`, `facts.ts`, `rules.ts`, `state.ts` (lines 60-225), `replay.ts` (1-82); read in part: `src/engine/decide.ts` (20-345, 405-500, 500-830 incl. buildProposal/askCard/autoChanges, 940-1007), `combine.ts` (1-125, 140-165, 285-345), `types.ts` (40-319), `src/records/records.ts` (95-135), `src/app/types.ts` (grep and 60-90), `src/store/kernel.ts` (grep only), `src/testing/storeSuite.ts` (1225-1250). Searches over all of `src`: `endedOn`, `reportedFailures`, `watchEnds`, `credit|refund`, `withdrawn`, `applyChanges|set_attempt_status|create_attempt`, `lifecycle`, `S6`, imports of the engine from outside `src/engine`; and over `src/engine/__tests__`: `watch`, `endedOn`, relation names, `another_payment_email|receipt_after_return|two_cycles`, plus test-title listings of `reviewCycle1,2,3,9,11,12,13,14,15,16,17.test.ts` and `decideOutcomes.test.ts`. Not read: `context/`, `decisions/`, the design copies (by design), `engine/displace.ts`, `core/`, `ports/`. Commands run only in `/tmp/ep-copy` (a copy without `.git`): `npm ci`, `npx jest src/engine/__tests__/scratch*.test.ts`.
