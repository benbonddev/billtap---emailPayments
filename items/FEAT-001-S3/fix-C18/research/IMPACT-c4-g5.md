# Group 5 (consumers outside the engine): M14 and M15

Delivery note: the dispatch asked for out/REPORT.md, out/FOLLOWUP.md and out/RESULT.md. The Write tool refused the REPORT.md write ("Subagents should return findings as text, not write report files"). **No files were written to out/.** The three documents follow in this message as RESULT, FOLLOWUP and REPORT. Memory: nothing was needed or learned that is worth saving.

---
## RESULT (would be out/RESULT.md)

verdict: complete

Both missions (M14, M15) are answered at revision f91b06bc17197723cd85dcfa5470a7666c38262e. No mission is cold. The outputs could not be written as files, which is a delivery issue rather than a research gap.

Headline findings:
- M14: nothing outside `src/engine` reads any engine output at this revision. The consumers are tests, type declarations and the store kernel.
- M15: the engine computes no digest or fingerprint. The store compares only counters and caller-supplied strings.

---
## FOLLOWUP (would be out/FOLLOWUP.md)

None.

---
## REPORT (would be out/REPORT.md)

Revision read: `/home/claude/billtap---emailpayments-src/src` and `.../context` at f91b06bc17197723cd85dcfa5470a7666c38262e. `git status` was empty before and after. Paths below are relative to `/home/claude/billtap---emailpayments-src/src` unless they start with `/` or `context/`.

No web access was used. Reproductions ran only in a disposable copy (`/tmp/p2c4g5/work`, `npm ci` there). The roots and their Git state were not touched. The baseline in the copy was 32 suites, 670 tests, all passing, with `outcomeTable.test.ts` excluded because of its size. I read that file but did not run it. The scratch experiments (E1 to E7) were removed after use.

Reach labels are observed, enumerated, derived, excluded and unresolved.

### Orientation: what exists outside `src/engine`

Directories outside the engine are `app/`, `core/`, `ports/`, `records/`, `store/` and `testing/`.

- `app/types.ts` is declarations only (196 lines). There is no `src/index.ts`, no `src/app/openStore.ts`, no ingest code and no SQLite store. I checked `git ls-tree -r` over `main`, `item/FEAT-001`, `item/FEAT-001-S3`, `origin/main` and `origin/item/FEAT-001-S1`, `-S2`, `-S3`. `git log --all --name-only -- src/index.ts 'src/app/*' 'src/store/sqlite*'` lists only `src/app/types.ts`.
- `ports/host.ts`, `ports/feat002.ts` and `ports/random.ts` are interfaces only.
- `records/` holds schemas and the codec. `store/` holds `port.ts`, `effects.ts`, `kernel.ts` and `memory.ts`. `core/` holds digest, calendars and boxes. `testing/storeSuite.ts` is the store contract suite.
- `scripts/check.mjs` and `scripts/__tests__/check.test.ts` sit outside `src/`. They read source text and the import graph, never engine data.

Nothing outside `src/engine` imports from `src/engine`.

- Searching for `engine` outside `src/engine` finds only comments.
- The names `DecisionProposal`, `DecisionContext`, `DecisionInputs`, `CardSpec`, `EngineState`, `Change`, `decide`, `replay`, `displace` and `applyChanges` appear outside the engine only in the comment at `records/records.ts:150`.

---
## M14 (type A, path trace): who reads the order of engine outputs

### Answer

At this revision no code outside `src/engine` reads any engine output. That covers change lists, cards, proposals, candidates, decision contexts and state arrays.

These are not in the repository:
- the seam and the adapters;
- the view and card builders;
- the finalizer that stamps cards;
- the code that writes a proposal's changes and decision as records;
- every screen, notification or API that would show them.

What exists outside the engine and bears on order:
1. The record shapes the engine's outputs are meant to be written into (`records/`).
2. The store kernel that lists, compares and re-writes those records (`store/`).
3. Type declarations of the public API (`app/types.ts`, `ports/`).
4. Tests and test helpers. These are the only code that reads engine outputs.

Reach:
- Enumerated for the import and type-name searches, which covered every `.ts` file under `src/`.
- Derived for the conclusion that nothing outside the engine reads engine output.
- Observed for each behavior reproduced in section B.
- Excluded: deployed data, the BillTap host application (read-only reference, not in these roots), and unbuilt slices (S4 to S7, FEAT-002).

### A. Declared consumers (types only, no implementation)

These are the places where engine output order would become visible. They are declared but not built.

- `app/types.ts:44-56`, public `Card`: `token, kind, billIds, occurrences, actions, amountCents?, paidOn?, verified, link, priority, wording`. It has no `options`, `attempts` or `payments` field.
- `app/types.ts:183-196`, `EmailPaymentsCore` (`cycleViews`, `billStatus`, `reminderPlans`, `attention`, `monitoringEvents`, `readLog`, `onChange`).
  - Related shapes: `EmailBillStatus.cards` (`:106`), `AttentionItem` (`:120-123`), `EmailMonitoringEvent.seq` (`:131-139`), `ReadLogPage.entries/next` (`:141-151`).
  - Search finds no implementer of `EmailPaymentsCore` and no caller of any member. No comment states an ordering for any member.
- `app/types.ts:67-103`, `EmailCycleView`. Its `revision` is described in `context/specs/.../07-BillTap-App-Integration.md:214` as "the bill's email revision when this was read". `reminderPlans` returns `revision` and `hostFingerprint` (`app/types.ts:191`).
- `ports/host.ts:84-92`, `BillTapEmailHost` (`listOccurrences`, `guardedCommit(expected[])`, `recordUserPayment`). Types only.

Stored-card gap (observed in the schema):
- `CardSpec` (`engine/types.ts:225-241`) carries `amountCents, paidOn, verified, priority, attempts, payments, options`.
- The stored `Card` record (`records/records.ts:153-158`) has none of these seven. It has `id, kind, decisionId, decisionRevision, billIds, occurrences, cycleRevisions, hostFingerprints, attemptRevision, bindingRevision, actions, state, wording`.
- The public `Card` has `amountCents, paidOn, verified, priority` but not `attempts, payments, options`.

At this revision the order of `CardSpec.options`, `.attempts` and `.payments` therefore has no declared storage or public destination. One exception for `displaced_payment` cards: `engine/displace.ts:86` sets `occurrences: options.map(o => o.occurrence)`, so options order reaches `Card.occurrences`. Other cards set `occurrences` at `engine/decide.ts:609,618,754,767,776,921,944`. I did not trace those further, because they belong to groups 1 to 4.

### B. Persistence: how stored arrays and maps keep or lose order (observed, with reproductions)

Chain: engine array, then record (`records/records.ts`), then `encode` (`records/codec.ts:15-17`, `JSON.stringify(schema.check(...))`), then backend text (`store/memory.ts`), then `list`/`get` (`store/kernel.ts:143-160`), then tests.

1. **Arrays keep their order, objects are re-keyed.**
   - `arr` copies in order (`records/schema.ts:91-103`).
   - `obj` writes fields in the schema's field order (`schema.ts:138`).
   - `dict` writes keys sorted (`schema.ts:106-120`).
   - `json` is the schema of `Decision.inputs`, `Decision.candidates` elements, and `BillEmailBinding.positionCandidates/learnedPosition`. It sorts object keys at every depth and keeps array order (`schema.ts:175-199`, sort at `:189`).
   - Decoded then re-encoded text is equal (`records/__tests__/codec.test.ts:104-110`).
2. **`list` returns key order.**
   - `MemoryStorage.all` sorts `[key, text]` entries by UTF-16 code unit (`store/memory.ts:18-22`), and `find` filters that sorted list (`:24-26`).
   - Inside a transaction, `currentAll` merges and re-sorts the same way (`store/kernel.ts:253-265`). The port documents "in key order" (`store/port.ts:35-36`).
   - Most record kinds are keyed by `id`, and `newId` gives `${installationId}:${kind}:${counter}` (`kernel.ts:360-364`).
   - **Observed (E1):** 12 ids issued as `...:1` to `...:12` list as `1, 10, 11, 12, 2, 3, ..., 9`.
   - `CycleState` is keyed by `occurrence` (`records.ts:257-258`), `PendingManualPayment` by `operationId`, and `BillEmailState` by `billId` (`records.ts:253-274`).
3. **A write whose JSON text differs only in array order is not an identical write.**
   - The kernel drops a write only when `beforeText === w.text` (`kernel.ts:441-447`). Texts keep array order, so a reordered array is a content change and flows into `raisesOf` (`store/effects.ts:74-260`).
   - Observed in scratch runs E2, E4, E5 and E6:
     - `Card` re-put with `cycleRevisions` keys in another order was an identical write and raised nothing. `store/__tests__/kernel.test.ts:213-225` pins this.
     - `Card` re-put with `occurrences`, then `billIds`, then `actions` reordered: each raised both bills' `emailRevision` by 1 (`Card` case, `effects.ts:140-142`).
     - `BillEmailBinding` re-put with `signingDomains` reordered raised the bill's `emailRevision` and its open cycle's `cycleRevision` (`'signingDomains'` is in the guard-field list, `effects.ts:98`). `BindingRevisionView.signingDomains` (`engine/types.ts:24`) is the engine's view of that field.
     - `Decision` (result `applied`, occurrence set) re-put with `inputs` object keys swapped was identical and raised nothing. Re-put with an inner array of `inputs` reordered, then with `candidates` reordered, each raised the bill and the occurrence (`effects.ts:133-139`, `MONEY_RESULTS` at `:47`). Stored `inputs` text came back with sorted keys (`{"a":[1,2],"b":1}`).
     - `PaymentAttempt.evidenceIds` reordered alone raised no revision (`BOOKKEEPING`, `effects.ts:40-44`; `addsEvidence` is membership-based, `:63-67`), but the write is a content change and appears in `RaisedRevisions.changed`.
     - `EmailAccount.recipientSet` reordered raised nothing. Only `homeTimeZone` raises.
4. **`RaisedRevisions.changed` is in first-put order.**
   - `working` is a `Map` keyed by first write (`kernel.ts:238,349`). `changes` is built by iterating it (`:441-453`) and `changed` is `changes.map(...)` (`:516`).
   - Observed (E3): puts `z1, a1, m1` give `["z1","a1","m1"]`.
   - Revisions are raised in sorted order (`kernel.ts:485,492,506`), not change order.
   - Only `recordingFinalizer` and inline test finalizers consume `changed`.
5. **Order-independent places in the kernel (derived from code).**
   - The identity loop completes before it decides, so the result does not depend on the order of `identities` (`kernel.ts:199-210`).
   - `expected.bills` stops at the first stale bill and records only `'bill'` (`:214-220`).
   - Guard names always come out in the fixed order bill, generation, stamp, directory (`:213-235`).
   - `TransactResult.committed.emailRevisions` is an object (`:535-538`).
6. **Stored decision content that follows engine array order.**
   - Fields: `Decision.owner` (`OwnerResolutionSchema`, `records.ts:64-74`, options array), `Decision.candidates` (`arr(json)`, `:148`), `Decision.reasons` (`:149`), `Decision.inputs` (`json`, `:151`), `Decision.templateDigest` and `ownerLocator` (`:147-148`).
   - The engine picks the recorded `templateDigest` and `ownerLocator` from the first matching element of `claim.amounts`. `amountOf` and `anyAmount` use `Array.prototype.find` (`engine/relate.ts:141-142,156-158`), and `withSigner` copies the result (`engine/decide.ts:534-546`).

### C. State arrays: the only producers and consumers in the tree are tests

- `EngineState` and `DecideInput` arrays (`bindings, host, cycles, attempts, allocations, overlays, pending, reportedFailures?`, `engine/types.ts:53-68`) are built only by test fixtures.
  - Builders: `engine/__tests__/fixturesA.ts` `input()` (about `:258-278`), `fixturesB.ts` `world()` (`:110-133`, which concatenates emails' attempts then explicit attempts, `:122-126`), `decideInput()` (`:245-258`), and `displace.test.ts:55-57` `stateOf`.
  - No code reads them out of the store, and `StoreReader.list` has no caller outside tests.
- A store re-read would return these arrays in key order (B.2). The engine's in-memory state does not follow that order.
  - `applyChanges` appends new attempts, allocations and cycles at the end (`engine/state.ts:78,93,123`) and moves a replaced overlay to the end (`:215-216`).
  - So the order of `state.attempts/allocations/cycles/overlays` after `applyChanges` differs from what a `list` would give for the same records.
  - Whether any engine function depends on that order is for groups 1 to 4. One visible case is that `overlayFor` returns the last overlay unless one is failed (`engine/combine.ts:62-69`).
- `contextOf` keeps input order when it filters state into the stored context (`engine/decide.ts:964-1002`), and keeps `interpretations` as the event gave them (`:970`). So `Decision.inputs.context.*` arrays have the order of the decide input arrays at that decision.
- `replay` reads those stored arrays as given (`engine/replay.ts:38-59`). `decodeDecisionInputs` checks only that the seven state parts, `interpretations` and `otherEvents` are arrays, never their content or order (`:74-80`).

### D. Test-side stand-ins for the unbuilt consumers

- `fixturesB.ts:135-150`, `toView`, is the only builder of an `EmailCycleView` (the shape `app/types.ts:67-103` declares) from `EmailCycleFacts`.
  - It copies `toCheck`, `manualPayments`, `withdrawnPayments` and `scheduled` through unchanged, and maps `emailPayments`, `overlays` and `needsPlacing` in order.
  - `combineView` boxes it with `emailDerived` and calls the exported `combineCycle` (`fixturesB.ts:159-161`; `engine/combine.ts:266-269`, documented there as the function both BillTap's reader and the engine call).
- `after(i, ps)` helpers apply `ps.forEach((p, n) => applyChanges(s, p.changes, n))`. They use the proposal's array position as the proposal index that `{ local, proposal }` references resolve against (`engine/state.ts:10-23,49`).
  - Defined at `reviewCycle1.test.ts:17`, `2:14`, `3:14`, `4:14`, `6:12`, `7:12`, `8:11`, `9:12`, `10:10`, `11:9`, `12:9`, `13:12`, `14:12`, `15:13`, `16:12`, `17:13`.
  - `displace.test.ts:59-63` `applyPlan` uses `n` for proposals and `plan.proposals.length + n` for moves.
  - `decideCombined.test.ts:120` and `matching.test.ts:97` use index 0.
- `fixturesA.ts:292-321`: `run()` queues every `decide` result, and an `afterEach` replays each proposal by position `n`, comparing outcome and ruleId only. It replays directly and after `decodeDecisionInputs(JSON.parse(JSON.stringify(p.inputs)))`.
  - Every test file importing `fixturesA` gets this (21 files).
  - The five that import only `fixturesB`, plus `outcomeTable.test.ts`, do not. These are `combined`, `displace`, `decideCombined`, `matching` and `reviewCycle13`.

### E. Tests that assert on array order, or deliberately do not (enumerated over `src/**/__tests__` and `src/testing`)

No test uses `toMatchSnapshot`, `toMatchInlineSnapshot` or a `__snapshots__` directory (grep over `src` and `scripts`; `find -name __snapshots__` is empty). No test asserts a digest or hash of engine data. `stableStringify` and `sha256` appear only in `core/__tests__/digest.test.ts`, `records/__tests__/codec.test.ts:4,108,264` and `core/__tests__/bankingCalendar.test.ts`.

**E1. Engine tests that assert order or position of engine outputs**

| Where | What is asserted |
|---|---|
| `decideStatements.test.ts:197-199, 211-213, 249-252` | `ps` has length 2 and `[st, pd] = ps`: the statement decision is element 0, the past-due decision element 1 |
| `decideCorrections.test.ts:386-390` (S-35) | `[ret, rec] = ps`: the return (`1:returned`) is element 0 and the receipt (`0:received`) element 1, though event order is the reverse. `:410` `expectRefToNewAttempt(rec, 1, ...)` pins proposal index 1 |
| `reviewCycle1.test.ts:198-199` | `ps[1]`'s card `attempts` contains `{ proposal: 0, local: 0 }` and no id starting with `@` |
| `reviewCycle2.test.ts:131`, `reviewCycle3.test.ts:64` | `ps[0].outcome` |
| `fixturesA.ts:400-408` `expectRefToNewAttempt` (callers `decideOwners:95,98`; `decideOutcomes:40,117,271,382,486,514`; `decideCorrections:410`) | `ref.proposal === index` when given, and the `create_attempt` with that `local` sits at a lower index than the referrer within `p.changes` |
| `fixturesA.ts:302-313`, `:315-321` | replay of proposal n equals proposal n's outcome and ruleId, directly and after JSON round trip |
| `decideOwners.test.ts:163-198` (S-37, both discovery orders) | `decisionOf` deep-equals `outcome, ruleId, result, owner, candidates, changes, effects, cards, facts` between `interpretations` order `[a, b]` and `[b, a]`. `owner` includes the `options` array, so its order is pinned equal across the two orders. In A, `p.changes` is also empty |
| `decideOwners.test.ts:~235-247` (S-38) | same comparison across swapped readings. Card `actions` and `billIds` are sorted before comparing; `owner`, `changes` and `effects` are not |
| `reviewCycle17.test.ts:93-97, 126-134, 137-147` | the proposal for host `payments` `[p1, p2]` equals that for `[p2, p1]` in `outcome, ruleId, changes, cards` (deep equality including array order) for four claim kinds |
| `reviewCycle5.test.ts:57-65` | `combineFacts` with overlays `[failed, confirmed]` and `[confirmed, failed]` both give `countedPayments` `[]` |
| `reviewCycle3.test.ts:27-48` | the same cancel and schedule claims in two events (either order) or one event give no `set_hold`, no `create_attempt`, no high-priority effect |
| `reviewCycle13.test.ts:42-90`, `reviewCycle14.test.ts:42-53`, `reviewCycle9.test.ts:86-97`, `reviewCycle7.test.ts:48-53,121-130`, `reviewCycle8.test.ts:74-98` | arrival order of emails over several `decide` calls (state carried by `after`). They assert equal `settled`/`remainingCents` or presence/absence of change kinds, not array order |
| `displace.test.ts:298` | `displace(s62())` equals `displace(s62())` (deep, so proposal, move and change order repeat for identical inputs) |
| `displace.test.ts:127` | `after.attempts.map(lifecycle)` equals `['accepted','accepted']` (positional, but both values equal) |
| `displace.test.ts:169, 230` | `plan.moves[0]` after `toHaveLength(1)` |
| `reviewCycle13.test.ts:90` | `plan.moves.map(...)` equals `[[OLD, NEW]]` (one element) |
| `outcomeTable.test.ts:165-168, 182-190, 218`; `decideCorrections.test.ts:111` | first match over `OUTCOME_RULES` order (`firstMatch`, `matching[0]`), later matches as overlaps; each rule reached |
| `matching.test.ts:28` | `p.cards.map(kind)` equals `[kind]` (one card) |
| `combined.test.ts:855-865` | rows of `emailPayments` are sorted by ref in the test before indexing. `:891` is a single row. `:293` is `payments[0]` of a host input |

**E2. Engine tests that neutralize order on purpose**
- `fixturesA.ts:360-368` (`sortOptions`, `expectCandidatesOwner`), `:370-374` (`sameSet`), `:379-382` (`expectChangeKinds` as multiset), `:458-468` (`expectCard`: actions, bills and occurrences as sets).
- `fixturesB.ts:183-208` (`figuresOf`: `counted` becomes a map by id, `flagged` is sorted) and `:258-261` (`sorted`).
- `displace.test.ts:75, 97-99, 185` ("their order is not asserted").
- `reviewCycle16.test.ts:102` and `reviewCycle17.test.ts:90,152` (`payments` sorted).
- `decideOwners.test.ts:28-33` (number of effects not asserted).
- Single-element list assertions do not discriminate order. There are 47 instances of `effectsOf(p)).toEqual([[...]])` across `decideOutcomes`, `decideCorrections`, `decideStatements`, `decideOwners`, `matching` and `reviewCycle*`.
- No multi-element `effects` or `cards` order is asserted anywhere. Grep for `effectsOf(...).toEqual([[...],[...]])` finds none, and `decideCombined.test.ts:94` asserts one pair.

**E3. Tests outside the engine**

| Where | What is asserted |
|---|---|
| `testing/storeSuite.ts:574, 584` (S-08) | `email_changed` with `what` equal to `['bill','generation','stamp','directory']` and `['stamp','directory']`: positional, produced by the fixed push order at `kernel.ts:213-235` |
| `testing/storeSuite.ts:797, 809, 816, 850, 1034, 1059, 1150` | `await dump(store)` deep-equals a prior dump. `dumpWith` is `list(kind)` for every kind (`:292-296`), so equality is over key-ordered arrays |
| `testing/storeSuite.ts:836, 635, 1556-1570, 1533-1545` | single-element id lists (`[dec5]`, `['dec-1']`, `['a3']`, `['a1']`, `[]`) |
| `testing/storeSuite.ts:~1480` (S-29) | compares `Number()` of the ID suffixes, not lexical order. No test pins `list` order for ids of 10 or more |
| `store/__tests__/kernel.test.ts:137` | `changed` checked with `expect.arrayContaining` (order deliberately not asserted). `:169` `seqs` equal `[1,2,3,3]` (order of `nextEventSeq` calls). `:213-225` map-key order is an identical write. `:25` the card fixture sorts `occurrences` itself |
| `records/__tests__/codec.test.ts:230-236` | `Claim.amounts` round-trips in order (`[12000, 3500]`). `:104-110` re-encode equals encode via `stableStringify`. `Decision` is round-tripped only with `candidates: []`, `inputs: {}` (`:137-141`) |
| `core/__tests__/digest.test.ts:131-140` | `stableStringify` does not depend on key insertion order. Arrays keep order (`:121`) |
| `core/__tests__/bankingCalendar.test.ts:217-222` | `version` is the same for `['2026-12-31','2026-12-24']` and `['2026-12-24','2026-12-31','2026-12-24']` |

### M14 coverage line

- All of `src/{app,core,ports,records,store,testing}/**` was read or grepped.
- `src/engine/__tests__/*.ts` (32 files, 7054 lines) was searched, and read where hits were found. Patterns: `toEqual(\[`, `\[[0-9]\]`, `.at(`, `indexOf`, `findIndex`, `ps[`, `.cards`, `.effects`, `effectsOf`, `.options`, `.candidates`, `.moves`, `kinds(`, `toMatchSnapshot`, and `reverse|permut|order|first|last|sorted|listed`.
- Files read in full or in the relevant sections: `fixturesA`, `fixturesB`, `displace.test`, `reviewCycle17`, `reviewCycle5`, the `reviewCycle13/14` helpers, `decideOwners` 160-247, the ordering sections of `decideStatements` and `decideCorrections`, `combined.test` 835-1012, and `outcomeTable` 100-245.
- `store/__tests__/kernel.test.ts` was read in full. `testing/storeSuite.ts` was read by structure and assertion grep. `records/__tests__/codec.test.ts` and `core/__tests__/{digest,bankingCalendar,core}.test.ts` were read by section.
- Other searches: engine imports from outside the engine, engine type names outside the engine, `implements EmailPaymentsCore`, `list(` callers.
- History: `git ls-tree` on seven branches and `git log --all -- src/index.ts src/app/* src/store/sqlite*`.
- Reproductions: scratch tests E1 to E7 in `/tmp/p2c4g5/work`, removed after use.
- Not read: `engine/__tests__/oracle.ts` beyond a grep for order constructs (it contains none), and `scripts/` beyond headers.

### M14 contradictions and disconfirming cases checked

- I looked for a hidden consumer through string keys, re-exports, dynamic import and registration, and found none. `engine/index.ts` is the only barrel and nothing imports it.
- `bankingCalendar.ts:22-26` says every decision stores the calendar version "with each deadline it computed". No code stores it (see M15 row 9).
- `engine/displace.ts` types `CycleMove` and `DisplacementPlan` are consumed only by tests.

### M14 surprises

- Stored `Card` cannot carry `options`, `attempts` or `payments` (section A).
- Provisional ids and cross-proposal references are position-dependent and land in stored contexts (cross-mission discovery 1).
- `store.list` order is lexical on `id`, so ids with counters of 10 or more list out of issue order (E1). No test pins this.
- Reordering an array inside a record the kernel guards is a content change that raises revisions. The guarded arrays are `Card.occurrences`, `Card.billIds`, `Card.actions`, `BillEmailBinding.signingDomains`, `Decision.candidates` and the array parts of `Decision.inputs`. Reordering a map is not a change.

---
## M15 (type B, contract): digests and fingerprints over engine data

### Answer: inventory

I searched `src`, non-test and test, for `sha256`, `sha256Hex`, `hmacSha256`, `stableStringify`, `digest`, `Digest`, `fingerprint`, `Fingerprint`, `planDigest`, `contentDigest`, `Revision` and `revision`.

The engine computes no hash, digest or fingerprint of any kind. `engine/*.ts` has no call to `core/digest`. A grep for `sha256|hash|digest|stableStringify|JSON\.` in `engine/*.ts` finds only identifier mentions of `templateDigest` and `autoBasis.digest`, plus a comment at `facts.ts:5`.

Outside the engine the only hash computations are `kernel.ts:51-53` (`identitySalt`) and `core/bankingCalendar.ts:110` (`version`). Everything else listed below is a counter, a stamp field, or a string a caller will supply.

Canonical-form facts any digest producer would share:
- `stableStringify` (`core/digest.ts:170-224`) sorts object keys at every depth by UTF-16 code unit (`:215`).
- It keeps array order (`:193-204`) and omits `undefined` properties (`:216`).
- It writes `-0` as `0` and throws on non-plain objects, holes, `NaN` and cycles. `core/__tests__/digest.test.ts:117-162` pins these.
- The stored form (`json` schema, `dict`) has the same key rule. A digest over the stored record and one over the in-memory object therefore agree on key order, and both depend on array order.

| # | Value | Covers | Array order affects value? | Producer | Stored | Compared by whom, against what |
|---|---|---|---|---|---|---|
| 1 | `CycleState.cycleRevision` | A counter, not a hash: +1 per commit that raises that occurrence | Indirectly. A reorder of an array in a guarded record is a content change that raises it (B.3, E2/E4/E5) | `kernel.ts:491-504`. ABA floors at `kernel.ts:301-309, 457-474` into `StoreMeta.cycleFloors` (`records.ts:289, 294`) | `CycleState` (`records.ts:201`); `StoreMeta` | Nothing in the tree compares it for staleness. Read into `EmailCycleFacts.revision` at `engine/combine.ts:348` (declared `:36`). No engine code reads `.revision` of facts. `toView` copies it (`fixturesB.ts:138-140`) into `EmailCycleView.revision` (`app/types.ts:99`). Pinned by `storeSuite.ts` S-18 (`:1062`), S-20 to S-27, and `kernel.test.ts:299-323` (floors) |
| 2 | `BillEmailState.emailRevision` | A counter per bill, +1 per commit raising the bill | Same as row 1 | `kernel.ts:484-490` (store-only write, `:288`) | `BillEmailState` | `kernel.ts:214-220` against `StoreExpectation.bills[].emailRevision`, by strict equality (`'bill'` guard). Returned in `committed.emailRevisions` (`:535-538`). S-03, S-04, S-08, S-14 |
| 3 | `PaymentAttempt.revision` | A counter per attempt | Same | `kernel.ts:505-512`. The engine writes `revision: 1` for a provisional attempt (`state.ts:86` region, `create_attempt`) | `PaymentAttempt` | No in-tree comparer. `Card.attemptRevision` is the declared stamp (`records.ts:155`) |
| 4 | `CycleState.planRevision`, `.planDigest` | Declared: the reminder plan of a cycle | Unknown, because there is no producer | Only a finalizer may set them (`kernel.ts:332-340`, never lowered, `:337`). The engine creates cycles with `0` and `''` (`engine/state.ts:41`). Tests set `'pd'` and `'pd-1'` (`kernel.test.ts:265`, `storeSuite.ts:1310`) | `CycleState` | Nothing compares `planDigest`, and no code computes it. `grep planDigest` shows declarations, the kernel guard and tests |
| 5 | `Decision.contentDigest` | A caller-supplied string naming a decision's content | Unresolved: no producer in `src`. Tests pass literals `'g1'`, `'g2'` (`storeSuite.ts:150-156`). `core/digest.ts:2-3` says digests are for "derived IDs, content digests and keyed fingerprints" | None in tree | `Decision.contentDigest` (`records.ts:151`) | `kernel.ts:206` compares stored vs `CommitIdentity.contentDigest` (`port.ts:13-16`). Equal gives `already_applied`; different gives `email_changed ['identity']`. `kernel.ts:419-424` requires the committed decision to carry the identity's digest. The result is independent of the order of `identities` (B.5). S-09 to S-12. Observed in E5: a same-id, same-digest commit with different decision content returns `already_applied` and writes nothing |
| 6 | `Card.cycleRevisions` (map occurrence to revision), `.hostFingerprints` (map occurrence to string), `.attemptRevision`, `.bindingRevision`, `.decisionRevision` | Stamps copied from the values above at the time a card was written | The maps: no (`dict` sorts keys, `kernel.test.ts:213-225`). The arrays `billIds` and `occurrences` beside them: yes (B.3, E2) | Only the finalizer may set these, and only on a card written in the same commit (`kernel.ts:317-331`, stamp set at `:324`). Any other card may only go `open` to `stale`. No finalizer exists in `src` except `noopFinalizer`, `recordingFinalizer` and inline test finalizers | `Card` (`records.ts:153-158`) | No in-tree comparer. `Card.state` `'stale'` is reachable only through the finalizer path. `app/types.ts:63` declares `stale` reasons. Spec prose `06-Contracts-and-ownership.md:40` and `07-...md:252` say stale taps compare decision, cycle and binding revisions (not built) |
| 7 | `HostOccurrence.fingerprint`, `PendingManualPayment.expectedFingerprint`, `RecordUserPaymentRequest.expectedFingerprint`, `guardedCommit.expected[].fingerprint` | An opaque string the host computes over an occurrence (`ports/host.ts:8-9`) | Unknown to this repository (host-side). `guardedCommit` receives an array `expected[]` (`host.ts:87-90`). Spec prose `07-...md:335` says the host locks the roots "as one sorted set" | The host (BillTap, outside these roots). Tests use `fp:${key}` (`fixturesA.ts` about `:48`, `fixturesB.ts` `occurrence()`) | Inside every stored context as `Decision.inputs.context.state.host[].occurrences[].fingerprint` (the engine passes `host` through, `decide.ts:995`), and in `PendingManualPayment.expectedFingerprint` (`records.ts:130`) | The engine never reads `fingerprint` (no match in `engine/*.ts`). Nothing in tree compares it. The host would compare it inside `guardedCommit` (`host.ts:84-90`, types only) |
| 8 | Template digest: `Claim.amounts[].templateDigest` (`records.ts:106`), `BillEmailBinding.autoBasis.digest` (`:88`), `Decision.templateDigest` (`:147`), `DecisionProposal.templateDigest` (`engine/types.ts:294`), `DirectoryVersion.templateDigests` (`:173`), `DirectoryFile.templateDigests` (`ports/feat002.ts:58`) | An opaque string identifying the directory template an amount was read with | The digest string itself: no. Which digest gets recorded: yes. `withSigner` takes it from the first matching amount (`engine/decide.ts:540-544`, `relate.ts:141-142,156-158`) | None in `src` (parser and directory are FEAT-002) | On claims, bindings and decisions | String equality only, in the engine: `decide.ts:168` (`sourceOf`), `:290` (`qualifies`), `:909` (zero past due), each `amount.templateDigest === c.view.autoBasis.digest`. Tests use literals `'D1'`, `'D2'` (`fixturesA.ts` about `:158`, `tpl`) |
| 9 | `BankingCalendar.version` | `fed-holidays-1+` plus SHA-256 of `stableStringify({added, removed})` over the closure lists after sort and de-duplication (`core/bankingCalendar.ts:88-93,110`) | No: sorted and de-duplicated first (`bankingCalendar.test.ts:217-222`) | `bankingCalendar(input.calendar)` in `engine/decide.ts:59` and `engine/replay.ts:35`, over `DecideInput.calendar` / `DecisionContext.calendar` | Not stored. `DecisionContext.calendar` stores the raw `closuresAdded/closuresRemoved` lists as given, unsorted (`decide.ts:988`, `types.ts:276`) | Nothing reads `.version`. There is no hit for `.version` on a calendar outside `core/__tests__/bankingCalendar.test.ts`. The doc comment at `:22-26` claims decisions store it |
| 10 | `StoreMeta.identitySalt` | `sha256Hex(stableStringify({installationId, storeNonce, storeEpoch}))` | n/a (fixed object keys) | `kernel.ts:51-53`, re-derived on `raiseStoreEpoch` (`:369-372`) | `StoreMeta` | Excluded: not over engine data. `kernel.test.ts:173-181` |
| 11 | `EmailFingerprint.keyedDigest` | Keyed digest of an email for copy detection (`records.ts:179`, key `SecretStore.fingerprintKey`, `core/types.ts:47-49`) | Excluded: not engine data | None in `src`. The engine receives only `DecideInput.copyOf` (`types.ts:96`) | `EmailFingerprint` | None in tree |
| 12 | `DirectoryVersion.digest`, `FreshnessStamp.fileDigest`, `.signature` | Directory and stamp integrity (`records.ts:172,176-177`) | Excluded: not engine data | FEAT-002 | Records | `kernel.ts:226-233` compares only `sequence` and `version`, never these digests |

Producers and comparers that do not exist at this revision (derived by exhaustive search):
- any code computing `contentDigest`, `planDigest`, `hostFingerprints`, `cycleRevisions` stamps, `Card` stamps, a template digest or a `keyedDigest`;
- any code deciding that a card is stale;
- any code comparing `HostOccurrence.fingerprint` or `expectedFingerprint`.

### M15 coverage line

- Searches over all of `src/**`, non-test and test, for `sha256|sha256Hex|hmacSha256|stableStringify|digest|Digest|fingerprint|Fingerprint|contentDigest|planDigest|planRevision|cycleRevision|emailRevision|\.revision|revision:`, and for `\.version` on calendars.
- Files read: `core/digest.ts`, `core/bankingCalendar.ts`, `store/{kernel,effects,port,memory}.ts`, `records/{records,schema,codec}.ts`, `ports/{host,feat002}.ts`, `app/types.ts`.
- Engine call sites read: `decide.ts:59,168,290,534-546,909,964-1002`, `replay.ts:35`, `combine.ts:348`, `state.ts:41`, `relate.ts:141-158`.
- Spec prose consulted only as context: `context/CONTRACTS.md:40-175`, `07-BillTap-App-Integration.md:214,252,291-335,351`, `06-Contracts-and-ownership.md:40`.
- Reproductions: E2 to E6 (B.3).
- No git history was read for M15, since it was not asked for.

### M15 contradictions and disconfirming cases

- `core/digest.ts:2-3` and `core/bankingCalendar.ts:22-26` describe uses (content digests, keyed fingerprints, a stored version) that no code in `src` performs.
- `Decision.contentDigest` is the only hash-like value the kernel compares, yet nothing produces it. Identity checks (`already_applied`) therefore rest entirely on a caller-chosen string. E5 shows that the same id and digest with different content still gives `already_applied`.

### M15 surprises

- The engine contains no digest at all. Every comparison of "same data" at the store boundary is either a counter or a caller string.
- `HostOccurrence.fingerprint` rides through the engine untouched into every stored decision context, but the engine never reads it.

---
## Cross-mission discoveries

1. **Provisional ids and proposal indices appear inside stored contexts (observed, E7).**
   - `decide` numbers records created in a proposal as `@${proposalIndex}:${local}` (`engine/state.ts:10-12`). `proposalIndex` is the position in the returned array (`decide.ts:121-123,130-132`).
   - The context of a later proposal in the same call is built from the state the earlier ones left (`decide.ts:121`, `contextOf` at `:964`), so it contains those ids.
   - With two events (receipt, then credit), the second proposal's `inputs.context.state.attempts[].id` was `["@0:0"]` and `allocations[].id` was `["@0:1"]`. Its card `attempts` was `[{"proposal":0,"local":0}]`, while the first proposal's was `[{"local":0}]` (no `proposal`).
   - The `state.ts:9` comment says S6 renames these to `${decisionId}:${local}`. No code does.
   - Any digest over `Decision.inputs` computed before such a rename would cover those ids.
2. **`decideUnit`'s `index` parameter is unused** (`void index`, `engine/decide.ts:530`). A proposal does not contain its own position. Position enters only through ids in later contexts and through `{proposal}` references.
3. **Order of `displace` outputs** (`engine/displace.ts`).
   - Cycles are sorted by occurrence key (`:52`) and a cycle's live allocations are sorted by id (`:60-61`).
   - One proposal is made per attempt, in the insertion order of a `Map` keyed by attempt (`:74-77`). The first such proposal alone carries `end_hold` and `set_displaced` (`:79-84` region).
   - Proposal order, and which proposal carries the marking, therefore follow lexical allocation ids.
   - `options` follow the order of `bill.occurrences` in the watch read (`:73`) and feed `card.occurrences` (`:86`).
   - `displace.test.ts:103-108` asserts only that exactly one proposal carries the marking.
4. **`CombinedCycle` arrays** (`engine/combine.ts:130-134,174-175`).
   - `countedPayments` is BillTap's counted payments in the host's `occurrence.payments` order, followed by counted email payments in `emailPayments` order. `cycleFacts` sorts those by date then ref (`:329`).
   - `flaggedPayments` is in host order.
   - The only in-tree readers (`fixturesB.figuresOf`) turn `counted` into a map and sort `flagged`. The external BillTap reader named in `combine.ts:266` is outside the roots.
5. **Store key order vs engine append order.** Section C and the lexical id order in B.2 together mean that the order of a state array depends on where it came from: store `list` or `applyChanges`.

## Partial or `trail cold` missions

None is cold. One scoping note: M14's final-consumer step ("a screen, a notification, a stored record, an external API") ends at declarations, because no consumer code exists on any branch of the repository. Whether S6 will add a reader would be settled only by the S6 slice's code, which is outside the revision read.

## Summary of what surprised me

The most load-bearing items:
- The stored `Card` cannot hold `options`, `attempts` or `payments`.
- Reordering an array in a guarded record raises revisions.
- Provisional ids and proposal positions reach stored contexts.
- Nothing in `src` computes the digests the store compares.

Files relevant (all read-only, untouched): `/home/claude/billtap---emailpayments-src/src` (records, store, core, ports, app, engine and their tests). Scratch work: `/tmp/p2c4g5/work` (disposable). Intended output directory, not written because of the tool refusal: `/home/claude/billtap---emailpayments/items/FEAT-001-S3/fix-C18/dispatch/49-plan2-c4-g5/out/`.
