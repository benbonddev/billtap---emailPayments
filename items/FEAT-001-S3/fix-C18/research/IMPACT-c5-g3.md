The write to out/REPORT.md was refused by the harness ("Subagents should return findings as text, not write report files"), and my standing instructions also say not to write report .md files. So nothing was written under `/home/claude/billtap---emailpayments/items/FEAT-001-S3/fix-C18/dispatch/54-plan2-c5-g3/out/`, and the three files' full text is below for the coordinator to save: REPORT.md, then FOLLOWUP.md, then RESULT.md. No file in either root was changed. All probe code lives in a disposable copy at `/tmp/g3probe/copy`, with outputs in `/tmp/g3probe/probe*.out` and `/tmp/g3probe/perm.jsonl`.

===== out/RESULT.md =====
verdict: partial

All seven missions (M14 to M20) are answered from source at revision f91b06bc17197723cd85dcfa5470a7666c38262e, and reproduced with probes in a disposable copy. The verdict is partial because several "is this shape producible, and by which operations" sub-questions and the production supply order of state arrays depend on S6 (`src/app/types.ts` holds declarations only) and on other layers outside the repository. No question was marked trail cold; each open item is a documented absence.

Requests for further work: see FOLLOWUP.md.

===== out/FOLLOWUP.md =====
Neutral missions:
1. Find every producer outside `src/engine` of each of these inputs: `Decision.inputs` already stored on devices, state arrays handed to `decide` (S6, once it exists), claim lists with repeated kinds, repeated `eventIndex`, several overlays of one payment, duplicate current binding views. Report which sequences of operations can produce each, and what order each producer emits.
2. Locate where `Decision.contentDigest`, `HostOccurrence.fingerprint`, `CycleState.planDigest` and `EmailFingerprint.keyedDigest` are computed, and list the arrays each covers in supply or append order. No computing function exists in `src`.
3. Run the existing replay helper (`engine/__tests__/fixturesA.ts:302-318`) alongside a comparison of stored `changes`, `cards` and chosen occurrence, and report where they differ. (Observation request only.)
4. Exercise the placeholder-unit replay path (`replay.ts:44-57`, `occurrence: ''`) and report whether any stored context reaches it.

===== out/REPORT.md =====

# Group 3 report: collection order at entry points, in state and in stored contexts (M14 to M20)

Revision read: `/home/claude/billtap---emailpayments-src/src` at f91b06bc17197723cd85dcfa5470a7666c38262e. Paths are relative to `src/` unless absolute.

## Method

- Read: `engine/*.ts` (decide, replay, displace, state, owner, relate, combine, types, facts, rules), `core/digest.ts`, `core/bankingCalendar.ts`, `store/{kernel,memory,effects}.ts`, `records/{records,schema,codec}.ts`, `ports/host.ts`, `app/types.ts`, and the tests named per mission. Context prose (`context/CONTRACTS.md:81`, `specs/BillTap-Email-Payment-Detection/04-Data-privacy-and-compliance.md:204-208`, `05-Testing-and-scenarios.md:37,87`) is cited as specification only.
- Reproduced in `/tmp/g3probe/copy` (outside both roots). Baseline: `npx jest src/engine` gave 26 suites, 417 tests, all passing.
- Probe method: a scratch harness re-ran every `decide` and `replay` input with each array reversed and with three shuffles, one array at a time, and logged differences in outcome, rule, changes, cards, facts. Over the 241 `run()` inputs the existing tests produce it found zero differences. Targeted scenarios of my own (probe2 to probe9) found the differences reported below. They are my probes, not repository tests.
- Specified, built and available are kept apart. S6 (the app layer) is not built, so nothing at this revision supplies `decide` with real stored state. For "which order do arrays arrive in" the production answer is `unresolved`; I give the order the code and stores would produce (derived).
- Reach words: observed (I ran it), enumerated (listed by search), derived (read, not run), excluded (searched and absent), unresolved.

## Cross-cutting facts

1. `decide` takes `DecideInput` (`engine/types.ts:92-101`), which extends `EngineState` (`engine/types.ts:46-65`). The stored `Decision.inputs` is a different shape, `DecisionInputs` = `{version: 1, facts, context}` (built `engine/decide.ts:524-525`, read `engine/replay.ts:67-82`).
2. Input becomes environment and state at `envOf` (`decide.ts:53-64`) and `stateOf` (`decide.ts:66-72`). Both copy references; no sorting, no de-duplication.
3. The only sorts in non-test `src` (search `\.sort\(`): `engine/decide.ts:81,107,119,127`; `engine/displace.ts:52,61`; `engine/relate.ts:49,58`; `engine/combine.ts:219,221,329`; `engine/owner.ts:103,113,383`; id-list sorts `decide.ts:654`, `owner.ts:501,732`; outside the engine `store/memory.ts:21`, `store/kernel.ts:264,485,492,506,515`, `core/bankingCalendar.ts:92`, `core/zoneCalendar.ts:122`, `core/digest.ts:215`, `records/schema.ts:113,189`.
4. Store `list` returns rows sorted by string key (`store/memory.ts:21`, `store/kernel.ts:254-264`), and `newId` returns `${installationId}:${kind}:${counter}` with an unpadded integer (`store/kernel.ts:360-363`). Observed: string sort gives `["1abc","@10:0","@1:0","@2:0","Zed","att-1"]` (probe7), so `:10` precedes `:2`. Whether S6 builds state arrays by `store.list` is unresolved.

## M14 . Entry-point inputs and order

**Answer.** `decide(input)` (`decide.ts:100`), `replay(verdict, inputs)` (`replay.ts:24`) and `displace(input)` (`displace.ts:50`, input type `displace.ts:9-19`). For `decide`, input becomes environment and state at `envOf`/`stateOf` (`decide.ts:53-72`); between units the state is replaced by `applyChanges(...)` output (`decide.ts:123,132`). For `replay`, the environment is built literally from the stored context (`replay.ts:25-39`) and `ctx.state` is used unchanged. Reach: enumerated; "no sort" claims observed where a probe permuted the collection.

| Collection | Element and candidate keys (type) | Sort or keyed lookup today |
|---|---|---|
| `state.bindings` | `BindingRevisionView`: `bindingId` string, `revision` number, `billId`, `current` boolean | Keyed `find` by (`bindingId`,`revision`), fallback `bindingId` + `current` (`owner.ts:88-89`); first wins, no uniqueness check. Observed: duplicate current views of one bindingId change outcome with order (probe9 S10). `contextOf` filters keeping order (`decide.ts:965-969,998`). |
| `state.host` | `HostBill`: `billId` string | `find` by `billId` (`owner.ts:93`, `relate.ts:102`, `displace.ts:54`); first match. |
| `HostBill.occurrences` | `key` OccurrenceKey string, `dueDate` CivilDate string, `fingerprint` string | `occurrencesInOrder` sorts a copy by (`dueDate`,`key`) (`relate.ts:48-51`); keyed `find` by `key` elsewhere (`decide.ts:157,248,495,914`, `owner.ts:204,247,248,400,410,526`, `combine.ts:272-277`). `displace.ts:59` successor `find` and `displace.ts:73` `options` use supplied order. |
| `HostOccurrence.payments` | `paymentId` string, `paidOn` CivilDate | `entriesInOrder` sorts a copy by (`paidOn`,`paymentId`) (`relate.ts:57-60`), used by owner readers. Not sorted in `combineFacts`: `host.payments.map` in supplied order (`combine.ts:102`) into `countedPayments` (`combine.ts:128-133`). |
| `state.cycles` | `occurrence` string (store key), `billId`, `dueDate` | Keyed `find` by `occurrence` (`relate.ts:62-64`, `state.ts:34,67`, `combine.ts:282`); `applyChanges` appends unseen cycles last (`state.ts:63-69`; observed `["bill-A@2026-11-15","bill-A@2026-10-15","bill-A@2026-12-15"]`). `displace.ts:52` sorts a copy by `occurrence`. |
| `state.attempts` | `id` string, `billId`, `revision` number, `confirmationNumber?`, `scheduleId?`, `effectiveDate`, `linkedPaymentId?` | `billAttempts` sorts a bill's attempts by (`effectiveDate`,`id`) (`owner.ts:381-384`), used for received, scheduled, correction, credit. Keyed `find` by `id` elsewhere (`decide.ts:307,427,436,717`, `displace.ts:75`); `combine.ts:283` map by `id`. |
| `state.allocations` | `id`, `billId`, `attemptId`, `occurrence` strings; `reversedAt?`, `suspendedAt?`, `mergedAt?` | No sort at entry. Array-order readers: `occurrenceOfAttempt` (`relate.ts:94-98`), loops at `decide.ts:324-327,840-842`. `cycleFacts` `lastHeld` is a total order (reversal instant then `id`, `combine.ts:293-300`). `displace.ts:60-61` sorts live ones by `id`. |
| `state.overlays` | `id`, `paymentId` strings; `status?`, `amountCents?`, `effectiveDate?`, `failedOn?` | No sort. `combine.ts:331-345` filters and maps in order; `correctionFor`, `overlayFor` read order (M19). |
| `state.pending` | `operationId` string (store key, `records.ts:258-259`), `billId`, `occurrence` | Filtered by bill in `contextOf` (`decide.ts:995`). No engine reader found (search `\.pending`): excluded. |
| `state.reportedFailures?` | `billId`, `claim`, `observationId` | No sort; first-match `find` (`owner.ts:468-478`). Observed order-dependent (probe9 S4). |
| `verdict.verifiedSigners` | `{domain, selector}` strings | No sort. `acceptSigner` uses `some` (`relate.ts:15-19`); `acceptedSignerOf` returns the first accepted domain in order (`relate.ts:22-26`), stored as `Decision.acceptedSigner` (`decide.ts:537`). |
| `input.events` | `eventIndex` number | `flatMap` in supplied order, then `compareUnits` sort (`decide.ts:104-107`). `env.events` keeps supplied order and feeds `emailClaims` (`owner.ts:96-99`). Map keyed by `eventIndex` (`decide.ts:109,113`). |
| `event.interpretations` | `{binding: {bindingId, revision}, claims}` | Iterated in order (`owner.ts:87`), then candidates sorted by (`billId`,`bindingId`,`revision`) (`owner.ts:103`). |
| claims | `ClaimView`: `kind`, `effectiveDate`, `confirmationNumber?`, `scheduleId?`; stored `Claim` adds `id`, `observationId`, `eventIndex`, `eventKey`, `interpretation`, `attemptId?` (`records.ts:100-111`) | Sorted by `KIND_RANK` only, stable (`decide.ts:81`, `owner.ts:113`); `find` by kind (`owner.ts:161`, `decide.ts:676`). |
| claim amounts | `{amountCents?, currency, meaning, source, locatorId?, templateDigest?}` | No sort; first-match `find` (`relate.ts:141-143,156-158`, `decide.ts:907`). Observed order-dependent (probe9 S6). |
| claim identifiers | `{value string, meaning}` | `billerSuffix` collects a Set and answers only if one distinct value (`relate.ts:37-41`): order-independent. No other read found. |
| `context.otherEvents` | `EngineEvent[]` | Built by filter/map/filter of `env.events` in order (`decide.ts:979-982`); replay uses `[this event, ...otherEvents]` (`replay.ts:39`). |
| displace inputs | `cycles`, `allocations`, `attempts`, `watchRead: HostBill[]`, `window`, `today`, `now` | cycles sorted by `occurrence` (`displace.ts:52`); live allocations by `id` (`displace.ts:60-61`); `watchRead.find(billId)` (`displace.ts:54`); successor `find` over occurrences in supplied order whose `replaces` includes the key (`displace.ts:59`); `options` follow supplied `bill.occurrences` (`displace.ts:73`); `byAttempt` Map follows the id-sorted allocations (`displace.ts:74-77`). Displace proposals carry no `inputs` (`displace.ts:30`). |
| rule table | `OUTCOME_RULES` | `firstMatch` takes the first matching rule; table order, not input order (`rules.ts:212-217`). |

Key-field types: `id`, `occurrence`, `operationId`, `bindingId`, `billId`, `key`, `paymentId`, `observationId`, `domain`, `selector`, `value`, `dueDate` and `paidOn` (civil-date strings) are strings; `revision` and `eventIndex` are numbers; `meaning` is an enum string (not unique within a claim). No schema declares any of these unique within an array of `EngineState`; uniqueness of `id` holds only through the store key (`records.ts:254-272`).

Surprises: `decide` never validates uniqueness. Observed: a second event with the same `eventIndex` is silently dropped (probe3); two same-kind claims in one interpretation give two units with the same key `0:received` (probe3).

Contradictions: none between document and code on input shape.

Pinning tests: `reviewCycle17.test.ts:93,122-145` (host entry order changes nothing), `reviewCycle5.test.ts:57` (failed overlay whatever the order), `decideOwners.test.ts:225` (several-binding event), `displace.test.ts`. No test permutes attempts, allocations, bindings, reportedFailures, amounts, events or verifiedSigners (observed: zero differences over 241 inputs).

Coverage: `engine/{decide,replay,displace,state,owner,relate,combine,types}.ts`; searches `\.sort\(`, `\.find\(`, `\.pending`, `identifiers`, `verifiedSigners`; tests named.

## M15 . `applyChanges` and the stored decision context

**Answer.** `applyChanges(state, changes, proposal)` (`state.ts:49-225`) returns a new `EngineState`; the input is never mutated (arrays copied `state.ts:50-54`; records replaced by copies `state.ts:56-70`; header comment `state.ts:48`). Observed on a frozen input: no throw, shared parts unchanged (probe7). `host`, `pending`, `reportedFailures` pass through as the same references (`state.ts:224`). Provisional id is `@${proposal}:${local}` (`state.ts:10-12`), with `proposal` = `proposals.length - 1` (`decide.ts:123,132`). `refTo`/`refId` convert (`state.ts:15-22`).

Placement per change kind (derived; observed where noted):

| Change | Where it lands | Lines |
|---|---|---|
| `create_attempt` | appended to `attempts`, `revision: 1` | 84-95 |
| `reschedule_attempt` | in place; evidence appended if absent | 96-103 |
| `attach_evidence` | in place; optional upgrade; confirmation number only if absent | 104-113 |
| `set_attempt_status` | in place | 114-121 |
| `allocate` | appended to `allocations` | 122-127 |
| `reverse_allocation` | in place; overwrites `reversedAt` even if set; unknown id: no change, no throw (observed) | 128-130 |
| `suspend_allocation`, `reallocate` | in place | 131-136 |
| `set_settled_amount`, `apply_statement`, `set_balance_assertion`, `set_closure`, `clear_closure`, `set_displaced` | cycle updated in place, or a fresh cycle from the host read appended; throws `no occurrence ... in the host read` if the host has none (observed) | 137-169, 181-183, `cycleStateOrNew` 33-46 |
| `set_hold` | records nothing | 170-172 |
| `end_hold` | updates only a cycle holding `holdEndsAt` or `backupReminderAt` | 173-180 |
| `move_cycle_state` | no-op if `from` cycle absent; else MOVED_FIELDS (`state.ts:27-30`) copied to `to` (appended if absent) and deleted from `from` | 184-199 |
| `put_overlay` | appended last as `@proposal:local`; copies `amountCents` and `effectiveDate` from every earlier overlay of that payment (last array element carrying the field wins); removes earlier overlays of that payment with the same failed-ness (absent status counts as not failed) | 200-218 |
| `update_binding` | every view with that `bindingId` replaced | 219-221 |

How the next decision reads it: units are decided in sequence, each against the state after the earlier units' `applyChanges` (`decide.ts:119-123`; leftover units `decide.ts:127-133`). New records are last in their arrays, so last-element readers (`occurrenceOfAttempt`) see them first-last and first-match readers over unsorted arrays see them last. `correctionFacts` applies changes hypothetically with proposal `-1` (`decide.ts:429`) only to ask `combinedOf(...).settled`.

Stored context: `contextOf` (`decide.ts:964-1004`) returns `DecisionContext` (`types.ts:260-280`): `eventIndex`, `kind: 'claim'`, `interpretations`, `claimKind` (null for several or none), `unitOwner` (single `{bindingId, revision}` or `{kind: several|none}`, from the unit as the event gave it, `decide.ts:983-986`), `observation` (`id`, `location`, `setAside` boolean, `sentAt?`), `otherEvents` (trimmed to candidate bills' bindings, `decide.ts:979-982`), `copyOf`, `freshness`, `calendar`, `homeZone`, `now`, and `state`: bindings of the candidate bills, host bills of them, and cycles, attempts, allocations, overlays, pending, reportedFailures filtered by `billId` (`decide.ts:991-1002`), keeping array order. It holds neither the unit's own changes nor its outputs, and not the verdict (replay takes the stored verdict, `replay.ts:23-24`).

Capture point: inside `decideUnit` (`inputs` at `decide.ts:524-525`, `contextOf` call at 528) from the `state` passed in, which is before `applyChanges` for this proposal (`decide.ts:121-123`).

Serialization: `Decision.inputs` is `json` (`records.ts:151`). The `json` schema (`records/schema.ts:175-199`) rejects non-finite numbers and holes, drops `undefined` members, sorts object keys (line 189), keeps array order. The codec stores `JSON.stringify` of the checked value (`records/codec.ts:15`). `decodeDecisionInputs` (`replay.ts:67-82`) checks `version === 1`, `checkFacts` (`facts.ts:179-197`), 13 context keys, state parts are arrays; it does not check elements. `contentDigest` is compared by the store (`store/kernel.ts:204-210,418-425`); nothing in `src` computes it (M17).

Surprises: `put_overlay` carries a user's correction forward by copying from earlier array elements (M19). `applyChanges` can add cycles the input never had, so a context's `cycles` can contain more than the input's.

Pinning tests: `decideCombined.test.ts:112-205` (apply a proposal's changes, evaluate), `displace.test.ts`, and the cycle review tests that call `applyChanges` (`grep -l`: `reviewCycle1,3,4,6..17`). None checks array position or duplicates.

Coverage: `engine/state.ts` full; `decide.ts:100-135,490-546,964-1004`; `records/{schema,codec,records}.ts`.

## M16 . Order-sensitive readers

Search patterns (non-test `.ts` in `src`, each hit read): `\.find\(`, `findLast`, `findIndex`, `\.at\(`, `\[0\]`, `\.pop\(`, `\.shift\(`, `length - 1`, `\.reduce\(`, `\.sort\(`, `\.get\(`, `new Map`, `Object\.(assign|fromEntries)`, `\.some\(`, `\.indexOf`. `findLast`, `.at(` and `.shift(` have no hits. Reach: enumerated. Probe results marked P (`/tmp/g3probe`).

| # | Site | Collection and rule | Existing sort | Output under another order |
|---|---|---|---|---|
| 1 | `relate.ts:141-143` `amountOf` | `claim.amounts`, first element in the meaning set, usd, amount present | none | First listed wins. P: two paid amounts 10000 and 6000 swapped change outcome, rule, changes, cards, facts (probe9 S6). |
| 2 | `relate.ts:156-158` `anyAmount` | first usable amount of any meaning | none | First listed wins. |
| 3 | `decide.ts:280-286` `statementAmount` | preference lists over `amountOf` | list order, then #1 | `['statement_balance','due']` is a set match: whichever is listed first in `amounts` wins. |
| 4 | `decide.ts:75-89` `unitsOf` | `cand.claims` sorted by `KIND_RANK` (line 81) | stable, rank only | `failed` and `returned` share rank 2, so input order decides. P: swapping changes `subject` and facts (probe9). Same-kind claims keep input order. |
| 5 | `decide.ts:93-97` `compareUnits` | ranks (`KIND_RANK`, `eventIndex`) | stable sort | Ties keep input order. |
| 6 | `decide.ts:104-107` | `events.flatMap` then sort | stable | Event order matters through ties and through `env.events` (#18). |
| 7 | `decide.ts:658-661` `amountFields` | `anyAmount` | none | Card amount follows #2. |
| 8 | `decide.ts:534-546` `withSigner` | `amountOf`/`anyAmount`, `acceptedSignerOf` | none | Recorded `templateDigest`, `ownerLocator`, `acceptedSigner` follow #1, #2, #16. |
| 9 | `owner.ts:277-285` `namesScheduled` | `anyAmount`, `amountOf(scheduled)` | none | Follows #1, #2. |
| 10 | `owner.ts:292-300` `namesReceived` | `anyAmount`, `amountOf(paid)` | none | Follows #1, #2. |
| 11 | `owner.ts:112-114` `primaryClaim` | rank-sorted copy, `[0]` | stable | First of the lowest-rank claims in input order. |
| 12 | `owner.ts:307-313` `reportedFailuresOf` and `owner.ts:468-478` | `[...cand.claims, ...cand.emailClaims]` filtered, then `state.reportedFailures`; first match | none | First matching failure decides `failedRelation(reported.effectiveDate)` (`owner.ts:480`). P: two reported failures of one amount (1 Nov, 6 Nov) swapped change outcome, rule, reasons, cards, facts; replay differs too (probe9 S4). |
| 13 | `owner.ts:618-701` `resolveCorrection` | `billAttempts`, entries, `linked[0]`, `entries[0]`, `occurrences[0]` | sorted (`owner.ts:381-384`, `relate.ts:48-60`) | Order-independent over attempts and host order (P: probe7 reversed arrays same). Amount follows #1, #2. |
| 14 | `owner.ts:704-739` `resolveCredit` | first accepted match from `billAttempts`; sorted entries | sorted | Order-independent (P: probe7 two attempts, tie by id). |
| 15 | `owner.ts:424,438,448-455,459,497` `resolveReceived` | `withdrawn`, `named`, `same[0]`, `failed`, `tied[0]` | over sorted `billAttempts` and entries | Depends on (`effectiveDate`,`id`), total for distinct ids. P: reversed attempts same result (probe7). |
| 16 | `relate.ts:22-26` `acceptedSignerOf` | first accepted verified signer | none | Recorded signer is the first accepted in verdict order. |
| 17 | `relate.ts:94-98` `occurrenceOfAttempt` | first live allocation, else the last array element | none | P: an attempt with two reversed allocations on two cycles, order swapped, changes the occurrence and the card (probe9 S1). Callers `relate.ts:102`, `owner.ts` correction and received paths, `decide.ts:842`. |
| 18 | `owner.ts:96-99` `emailClaims` | other events' claims in `env.events` order | none | Feeds #12 and the `here` test. P: events `[0,1,2]` vs `[0,2,1]` changes event 0's decision; replay of event 2 with `otherEvents` reordered differs (probe9). |
| 19 | `owner.ts:80-105` `candidatesOf` | candidates | sorted by (`billId`,`bindingId`,`revision`) | Ties keep input order; `owner.ts:88-89` first duplicate wins. P: duplicate current binding views swapped change outcome and rule (probe9 S10). |
| 20 | `owner.ts:161` | `cand.claims.find(past_due)` | none | Matters only with two past_due claims. |
| 21 | `owner.ts:182-189` `resolveStatement` | first occurrence due on or after the date; `.pop()` of earlier ones | `occurrencesInOrder` | Order-independent. |
| 22 | `owner.ts:337-339` `entryEnded` | `overlayFor`, then first `emailPayments` with `linkedTo` | email payments sorted (`combine.ts:329`) | Overlay choice is #24; pair choice is first by date. |
| 23 | `combine.ts:47-57` `correctionFor` | later overlay overwrites `amountCents` and `paidOn` | none | Last listed overlay carrying the field wins. P: two confirmed overlays 9000 and 8000 swapped give 9000 instead of 8000 (probe7). |
| 24 | `combine.ts:60-70` `overlayFor` | first failed overlay, else last | none | Two failed overlays with different `failedOn`: P: 4 Nov and 9 Nov, as-of 5 Nov, gives 0 versus 10000 remaining when reversed (probe8). |
| 25 | `combine.ts:98-101` `pairEnded` | Map; later element overwrites for one `linkedTo` | email payments sorted (`combine.ts:329`) | Last by date here, first by date in `entryEnded` (#22): the two can disagree. Not input-order dependent (P: probe8 same under reversal). |
| 26 | `combine.ts:102,128-133` `combineFacts` | `host.payments.map` in supplied order | none for host rows | `countedPayments` order follows host order; sums do not. |
| 27 | `combine.ts:187-232` `heldByBilltap` | sorted `pairable` and `candidates`, first partner | both sorted | Order-independent. |
| 28 | `combine.ts:293-300` `lastHeld` | maximal rank then `id` | total order | Order-independent. |
| 29 | `decide.ts:324-327`, `decide.ts:840-842` | loops over `state.allocations` | none | Order of `reverse_allocation` changes follows allocation order. P: two live allocations of one attempt swapped swap the changes list (probe9 S2). The applied state is the same; the stored proposal differs. |
| 30 | `decide.ts:664-692` `several()` | `options` from `list.flatMap`, claim = first of the unit's kind over candidates | candidates sorted (#19) | Card `options` and `occurrences` follow candidate then `cycles` order. |
| 31 | `displace.ts:59,73-77` | successor `find`, `options`, `byAttempt` | cycles by `occurrence`, allocations by `id` | Successor is the first supplied occurrence whose `replaces` includes the key; card `occurrences` follow supplied `bill.occurrences`; the attempt owning the smallest live allocation id gets `end_hold`/`set_displaced`. |
| 32 | `decide.ts:107-127` | `resolved` Map keyed by `eventIndex` | none | A second event with equal `eventIndex` is never decided (P: probe3). |
| 33 | `state.ts:208-212` | later overlay overwrites copied amount/date | none | Copied amount/date come from the last element carrying them. |
| 34 | keyed uniques | `find` by unique key: `decide.ts:307,427,436,717`, `owner.ts:93,204,247,248,400,410,526`, `combine.ts:272-277,282-283`, `relate.ts:62-64,102`, `state.ts:34,67` | none | A repeated key resolves to the first. Derived. |
| 35 | `rules.ts:216-217` `firstMatch` | fixed table | table order | Not an input order. |

Outside the engine: `store/memory.ts:21`, `store/kernel.ts:264` return key-sorted rows; `store/kernel.ts:485-515` sort raised id sets; nothing takes first or last of a list.

Existing mitigations (#13 to #15, #21, #27, #28) rest on total orders over distinct keys; a repeated key would keep input order.

Pinning tests: `reviewCycle17.test.ts:93,122-145`, `reviewCycle5.test.ts:57`, `core/__tests__/bankingCalendar.test.ts:217`, `core/__tests__/digest.test.ts:131`. Sites #1, #2, #4, #12, #17, #18, #19, #23, #24, #29: no test pins them (zero differences over 241 inputs).

Surprise: the engine keeps at most one failed and one non-failed overlay per payment (`state.ts:214-215`), but only for overlays it produced inside a call, not for overlays handed in.

Coverage: all `engine/*.ts`, `store/*.ts`, `core/*.ts`, `records/*.ts` hits of the patterns.

## M17 . `stableStringify` and digests

**Answer.** `stableStringify` (`core/digest.ts:170-224`) writes canonical JSON. Observed with probe6:

- Objects: own enumerable string keys sorted by default `Array.sort` (UTF-16 code-unit order, `digest.ts:215`); `undefined` members skipped (`digest.ts:216`). `{a:undefined}` and `{}` give the same text; `{a:null}` differs from `{}`. Numeric-like keys sort as strings (`"1","10","2","B","b"`). An own `__proto__` key from `JSON.parse` is kept.
- Arrays: order kept (`[1,2]` differs from `[2,1]`; arrays of objects keep order). Extra properties, holes, or `undefined` elements throw (`digest.ts:193-203`).
- Numbers: `JSON.stringify` after a finite check (`digest.ts:179-181`); NaN and Infinity throw; `-0` writes `0`; `1e21` writes `1e+21`.
- Strings: `JSON.stringify`; a lone surrogate writes `\ud800` and differs from U+FFFD.
- Non-plain values: any prototype other than `Object.prototype` or `null` (Date, boxed Number, class instance, Uint8Array) throws; functions, symbols, bigint, symbol keys, cycles throw; a shared non-cyclic reference is written twice; getters are invoked; non-enumerable properties are ignored.
- Collisions: records differing only by an `undefined` member versus absent member, `-0` versus `0`, or two numeric literals that are the same double serialize identically. Records going through the `obj`/`json` schemas cannot hold `undefined` members (`schema.ts:189-192`). `"1"` and `1` differ. I found no collision between distinct JSON values.

Callers (search `stableStringify|sha256Hex|hmacSha256|contentDigest|fingerprint|Digest\(` over non-test `src`; enumerated):

| Caller | Input | Arrays |
|---|---|---|
| `store/kernel.ts:50-53` `identitySaltOf` | `{installationId, storeNonce, storeEpoch}` | none |
| `core/bankingCalendar.ts:110` calendar `version` | `{added, removed}` | two arrays of civil dates, each de-duplicated and sorted first (`bankingCalendar.ts:89-93`): neither supply nor append order. Pinned by `bankingCalendar.test.ts:217`. |

`core/index.ts:31` re-exports. Tests: `digest.test.ts`, `codec.test.ts`.

Digest values the engine reads or compares but nothing in `src` computes: `Decision.contentDigest` (`records.ts:151`; compared `store/kernel.ts:204-210,418-425`), `templateDigest` and `autoBasis.digest` (equality `decide.ts:168,290,542-544,909`), `CycleState.planDigest` (store-owned, `store/kernel.ts:85,306,340`, `store/effects.ts:35`), `HostOccurrence.fingerprint` (`ports/host.ts:8-9`, host-supplied), `EmailFingerprint.keyedDigest` (`records.ts:179`; `core/types.ts:49` declares `fingerprintKey()`). Searches `hmacSha256`, `keyedDigest`: no caller outside tests, so the arrays those cover are not in this repository: unresolved. No context digest is computed in `src`. The engine writes neither `rulesVersion` nor `calendar.version` (search `rulesVersion`, `\.version`: only `replay.ts:70` and `records.ts`).

A digest of `Decision.inputs` would inherit: object keys sorted, arrays in the order `contextOf` produced (M15).

Coverage: `core/digest.ts`, `core/bankingCalendar.ts`, `store/kernel.ts`, `records/{records,schema,codec}.ts`; tests `digest.test.ts`, `codec.test.ts`, `bankingCalendar.test.ts`.

## M18 . Replay execution and stored contexts

**Reads.** From `inputs.context`: `observation` (`id`, `location`, `setAside`, `sentAt`), `copyOf`, `freshness`, `calendar`, `homeZone`, `now`, `eventIndex`, `interpretations`, `otherEvents`, `state`, `claimKind`, `unitOwner` (`replay.ts:25-41`). From outside the inputs only the `verdict` argument (`replay.ts:24`). `inputs.facts` is validated by `decodeDecisionInputs` (`replay.ts:68`) but not read by `replay`. Stored outputs (outcome, rule, changes, cards) are not parameters. The stored instant is `ctx.now` and `ctx.observation.sentAt`; the clock is not read.

**Execution (`replay.ts:24-61`).** Builds `env` with events `[this event, ...otherEvents]` (`26-39`); resolves the owner afresh against `ctx.state` (`43`); picks the unit with `units.find` by kind and claim presence (first match, `43`); when the recorded `unitOwner` is single and the unit is missing or no longer single, rebuilds it from the recorded binding with a placeholder `occurrence: ''` (`44-57`); throws if no unit (`58`); runs `decideUnit(unit, ctx.state, env, 0)` (`59`); returns `{outcome, ruleId, facts}` (`60`).

**Comparison: absent in `replay`.** It compares nothing and does nothing on a difference. The comparison exists only in the test helper `expectReplays` (`engine/__tests__/fixturesA.ts:302-318`), run in `afterEach` for every `run()` call (`fixturesA.ts:292-300,320-324`): it compares `outcome` and `ruleId` only, directly and after a JSON round trip through `decodeDecisionInputs`. It never compares `changes`, `cards`, `facts`, `reasons`, `owner` or the occurrence.

**Specified, built, available.** Specified: "Three replay promises" (`04-Data-privacy-and-compliance.md:204-208`), same outcome and rule ID (`05-Testing-and-scenarios.md:37,87`), `CONTRACTS.md:81`. Built: `replay` returns outcome, rule, facts. Available: only to callers of the engine; `app/types.ts` declares no replay consumer.

Tests that name replay: `reviewCycle1.test.ts:172`, `reviewCycle4.test.ts:93`, `reviewCycle5.test.ts:79`, plus the `afterEach` hook in `fixturesA.ts:320-324`. `decodeDecisionInputs` is used in `expectReplays` only.

**Stored shapes the code produces (derived).** State arrays in a context are the candidate bills' records in the order of the state `decide` was handed, with records appended by earlier units last (M15); whether the handed state is in supply or store-key order is unresolved. Owners naming one attempt come from `billAttempts` (sorted), so the choice does not depend on array order; the attempt's occurrence does (#17). Receipts and credits: `attemptIds` come from sorted `billAttempts` (P: reversed and shuffled attempts gave the same owner, probe7).

**Order-dependent replay outputs, and replay when read in another order.** Replay re-runs the same pure code on stored arrays, so every M16 site reads stored order.

| Output | Depends on | Replay with inputs read in a different order |
|---|---|---|
| unit order, event key | rank ties, same-kind duplicates, `eventIndex` (M20) | `replay` rebuilds one unit and picks it by `claimKind` (`replay.ts:43`), so a second same-kind claim replays as the first. Observed: stored `[a,b]` gives `R9.auto`, `R9.ask`; replay of the second gives `R9.auto` via `R9.same_payment` (probe4, `same:false`). Stored `[b,a]`: the second replays `R9.ask` versus stored `R9.auto`. |
| provisional ids | proposal index = unit position | replay passes index 0 (`replay.ts:59`) and returns no changes: not applicable. |
| change order | allocation order (#29) | replay returns no changes. |
| card fields | #17, #1, #30 | replay returns no cards. |
| chosen amount | #1, #2 over stored `amounts` | outcome, rule, facts change (probe9 S6 replay). |
| outcome, rule, facts | #12, #19, #18, #4 | observed to differ for reordered `state.reportedFailures`, `state.bindings`, `otherEvents`, claims (probe9 S4, S10, emailClaims, same-kind). |

Replay is order-independent in outcome and rule for `attempts`, host occurrences, host payments, allocations (the only allocation-dependent output is change order, not returned by replay). The `failed`/`returned` tie replays as stored in both orders (probe4 `same:true`).

**Open.** The placeholder-unit path is derived, not exercised: unresolved. Whether any stored `Decision.inputs` exists on real devices, and from which engine version, is outside the repository: unresolved. `replay` checks only `version === 1`.

Surprise: the helper compares two fields and its order coverage is nil, so every order-dependent output above is unpinned.

Coverage: `engine/replay.ts` full; `decide.ts:100-135,506-532,964-1004`; `facts.ts:179-197`; `fixturesA.ts:286-324`; `grep -rln replay` over tests; `context/` greps for "replay".

## M19 . Overlays of one payment

**Writers (search `put_overlay`, `Overlay`, `overlays`; enumerated).**
1. `decide.ts:329` in `correctionChanges`: `status: 'failed'`, `failedOn: claim.effectiveDate`, only when a paired payment id exists (`pairOf`, `decide.ts:306-311`).
2. `decide.ts:337-342` `entryCorrectionChanges`: `status: 'failed'`, `failedOn`, for a failure tied to the user's entry.
3. `decide.ts:739` (`R9.user_payment`): `status: 'confirmed'`.
4. `state.ts:200-218`: in-memory application (M15).

The `put_overlay` change has no `amountCents` or `effectiveDate` field (`types.ts:200-208`). Excluded: no writer of an overlay amount or date in `src`; only `state.ts:208-212` copies them from existing overlays. The producer of overlay amounts and dates is outside the engine: unresolved.

**Shape (`records.ts:119-122`).** `id`, `billId`, `paymentId`, `evidenceIds[]`, `amountCents?`, `effectiveDate?`, `status?` ('confirmed' | 'failed'), `failedOn?`, `decisionId` (string or null). Mapped for combine as `{paymentId, status ?? 'confirmed', amountCents?, paidOn: effectiveDate?, failedOn?}` (`combine.ts:331-345`).

**Can two overlays of one payment differ?** Schema and store: yes, nothing constrains it (key is `id`, `records.ts:254-272`; `store/effects.ts:119-124` only raises the bill). Engine-produced: `put_overlay` removes earlier overlays with the same failed-ness and copies amount and date forward. Observed (probe7):
- empty then confirmed: one overlay.
- confirmed(9000, D1) then failed: both remain; the failed one carries 9000 and D1.
- failed then confirmed: both remain; the confirmed one carries the failed one's amount.
- confirmed 9000 and 8000 then confirmed: one overlay, 8000. Then failed: three overlays, failed one carries 8000; reversed input gives 9000.
- failed twice: one failed overlay, the later `failedOn`, amount absent.

So differing amounts or dates coexist only in handed-in state. Whether S6 can produce that: unresolved.

**Combination.** `correctionFor` (`combine.ts:47-57`): in array order, the last overlay carrying `amountCents` sets the amount and the last carrying `paidOn` sets the date, independently, whatever status. `overlayFor` (`combine.ts:60-70`): first failed overlay in array order, else the last. Used by `combineFacts` (`combine.ts:102-123`), `emailHeldByBilltap` (`combine.ts:187-199`) and `entryNow` (`owner.ts:319-322`). `hasOverlay` is true only when the selected overlay has an amount, a date, or is failed (`combine.ts:119`).

Can coexist (observed): failed plus confirmed overlays; two overlays with different amounts; two failed overlays with different `failedOn` (each only if handed in). After `applyChanges` two failed or two non-failed overlays of one payment cannot coexist.

Persisted outside the engine: `put_overlay` mapping to record writes is S6's (`state.ts:3-4`); S6 is unbuilt. Excluded: no store-level or other check that overlays of one payment agree.

Tests: `reviewCycle5.test.ts:57` (failed overlay whatever the order); other review-cycle and combined tests exercise overlays by their titles (`reviewCycle9`, `reviewCycle10`, `combined.test.ts`, `decideCombined.test.ts`) but I did not verify each; none, as far as I read, builds two failed overlays with different `failedOn` or two with different amounts.

Surprise: record `status` is optional, `overlayFor` requires it; the mapping supplies `'confirmed'` (`combine.ts:333-335`), while `put_overlay` treats an absent status as not failed (`state.ts:214`): consistent in effect.

Coverage: `engine/{state,decide,combine,owner}.ts`, `records/records.ts`, `store/effects.ts`, `app/types.ts`.

## M20 . From events to decided units

**Path (`decide.ts:100-135`).**
1. For each event in supplied order, `resolveEvent` (`owner.ts:131-141`) gives `single`, `several` or `none`, then `unitsOf` (`decide.ts:75-89`) gives units; `provisional` is their concatenation.
2. `provisional.sort(compareUnits)` (`decide.ts:107`).
3. For each provisional unit: re-resolve its event once, at its first unit, against the current state (`decide.ts:113-117`, Map by `eventIndex`); take that event's re-resolved units not yet decided whose kind equals this one's, or all undecided ones when the re-resolved set has no unit of that kind (`decide.ts:118`), sorted by `compareUnits`; decide each with `decideUnit`, then `state = applyChanges(state, proposal.changes, proposals.length - 1)` (`decide.ts:119-123`).
4. Units that exist only after re-resolution are decided last in `compareUnits` order (`decide.ts:127-133`).

**Units.** Single owner: one per claim, `cand.claims` sorted by `KIND_RANK`, key `${eventIndex}:${claim.kind}` (`decide.ts:75-84`). A single owner with several open cycles of one bill (`owner.res.cycles !== undefined`, DD-47) yields one unit, the first by rank, keyed `${eventIndex}:owner` (`decide.ts:76-83`). Several owners or none: if the event has claims, one unit with `claim: null`, kind = first of `SEVERAL_PRECEDENCE` present among all claims (`decide.ts:85-88`), key `${eventIndex}:owner`; no claims, no unit. The key becomes `Decision.subject.eventKey` (`decide.ts:513`, `records.ts:136`).

**Rank table (`owner.ts:68-70`).** statement 0, past_due 1, failed 2, returned 2, cancelled 3, received 4, scheduled 5, credit 6. Reading precedence for several or none (`owner.ts:73-75`) is a different order: failed, returned, cancelled, past_due, received, scheduled, statement, credit. It only labels the kind; the unit is then ranked by `KIND_RANK[kind]` (`decide.ts:91`).

**Order rule and ties.** `unitRank` returns `[KIND_RANK[kind], eventIndex, 0]` (`decide.ts:91`); `compareUnits` uses the first two (`decide.ts:93-97`, the third is unused). `Array.prototype.sort` is stable, so equal rank and equal `eventIndex` keep the order of `provisional`. `failed` and `returned` of one interpretation tie, so their unit order is the supplied claim order. Observed: probe2 gave the order `statement, past_due, failed, returned, cancelled, received, scheduled, credit` for claims supplied in rank order and in the reverse order, except the failed/returned pair, which followed the supplied order (second run `returned, failed`). Two same-kind claims: key `0:received` appears twice, decided in supplied order, and the outcomes swap with the order (`R9.auto` then `R9.ask`, or the reverse; probe3). Duplicate `eventIndex`: only the first event's units are decided (probe3). Events supplied `[e1, e0]` or `[e0, e1]` give the same decisions in probe3; the `emailClaims` order can still change a decision (M16 #18, probe9).

**A unit with no claim.** It has no date: ordering uses only rank and `eventIndex` (`decide.ts:91-97`). Its position is `KIND_RANK[its reading kind]` and its event's index. Where a card needs a date or amount it reads the first claim of its kind across candidates (`several()`, `decide.ts:676`; `amountFields`, `decide.ts:658-661`). Its context records `claimKind: null` (`decide.ts:982`).

**What depends on unit order.**
- State each unit reads: each unit is decided against the state left by earlier units (`decide.ts:119-123`). Observed (probe3): of two receipts of one payment the first is `R9.auto` (creates attempt and allocation) and the second asks `another_payment_email`; swapped, the other receipt is auto.
- Provisional ids: `@${proposals.length - 1}:${local}`, so the proposal part is the unit's decision position. `decideUnit`'s `index` argument is unused (`void index`, `decide.ts:531`).
- Stored context per unit: the state before that unit's changes (M15). Observed: the second unit's context contains the first's attempt and allocation (probe3 `ctxAttempts: ["@0:0:10000:accepted"]`).
- Card order and content: proposals are returned in decision order, and card content depends on the state the unit saw.
- Re-resolution: `refineUnit` re-resolves each non-primary, non-statement, non-past-due claim of a single-owner event against the state it is decided in (`decide.ts:490-503`). `contextOf` stores `unitOwner` as the event gave it, before refinement (`decide.ts:983-986`), so replay can rebuild the unit (`replay.ts:44-57`).

Surprises: same-kind duplicates are accepted and produce duplicate unit keys, and replay of the second finds the first (M18). Duplicate `eventIndex` drops the second event without error. `failed` and `returned` rank equal. The several-or-none precedence puts statement near last, while the rank puts it first.

Tests: `decideOwners.test.ts:225` (several, `eventIndex:owner`), `outcomeTable.test.ts:231` (overlaps resolved by 03's order), `decideStatements.test.ts`, `decideCorrections.test.ts`, `reviewCycle1.test.ts:172`, `reviewCycle4.test.ts:93`, `reviewCycle5.test.ts:79`. No test pins the failed/returned tie, same-kind duplicates or duplicate `eventIndex`.

Coverage: `engine/{decide,owner,state,replay}.ts` ranges above; tests named; probes 2, 3, 4, 9.

## Cross-mission discoveries

1. `replay` never compares with stored output; the only comparison is the test helper's, on outcome and rule ID. Order-dependent outputs (changes, cards, occurrence) are covered by no check (M18, M16).
2. Replay selects a stored decision's unit by `claimKind`, so the second of two same-kind claims is replayed as the first (observed; M18, M20).
3. The existing tests never present an input whose order matters: zero differences over 241 inputs under permutation. Differences appear only in new targeted inputs (M14, M16).
4. The mitigated readers (`occurrencesInOrder`, `entriesInOrder`, `billAttempts`, sorted email payments, `lastHeld`) sort before reading. The unmitigated ones are amounts, reported failures, bindings, events, overlays, allocations (change order and `occurrenceOfAttempt`), and claim ties (M16).
5. `pairEnded` takes the last by date and `entryEnded` the first by date for ended payments linked to one entry (M16 #22, #25).
6. Overlay amount and date have no writer in `src`; only a copy in `applyChanges` (M19).
7. Store lists return string-key order and `newId` counters are unpadded, so `:10` precedes `:2` (cross-cutting 4).

## Partial or unresolved (none `trail cold`; each is a documented absence)

- Production supply order of the state arrays: unresolved, S6 unbuilt (`app/types.ts` declarations only; `store.list` returns key order).
- Producibility, and the sequence of operations, for: duplicate `eventIndex`; same-kind duplicate claims in one interpretation; two failed attempts linked to one payment; several overlays of one payment with different amounts or dates; duplicate current binding views; two live allocations of one attempt; an attempt with several reversed allocations on different cycles. The current code accepts each shape (observed); the producers are outside the repository (extraction, S6, host): unresolved.
- Placeholder-unit replay path: derived, not exercised.
- Existence and content of stored `Decision.inputs` on real devices: unresolved.
- Which arrays `contentDigest`, `HostOccurrence.fingerprint`, `planDigest` and `keyedDigest` cover: unresolved; no computing function in `src`.

===== end of file contents =====

Items worth recording from this run (no memory changes made by me): none new beyond the repository facts above.
