verdict: complete

M11, M12 and M13 are answered against their type contracts. One item is unresolved: what deployed devices hold. It is outside the repositories.

**The out/ files are not written.** My Write call for `out/REPORT.md` was refused with "Subagents should return findings as text". Nothing was written to `/home/claude/billtap---emailpayments/items/FEAT-001-S3/fix-C18/dispatch/48-plan2-c4-g4/out/`. The REPORT, FOLLOWUP and RESULT content is below, so the caller can persist it.

The source roots and their Git state are untouched (`git status` clean). All reproductions ran in disposable copies under `/tmp` (`/tmp/m13-copy`, `/tmp/eras/*`, `/tmp/dumps`) with `npm ci` and `npx jest` only.

# REPORT: Group 4, entry points, execution and replay

## Basis
- Revision read: `/home/claude/billtap---emailpayments-src/src` at `f91b06bc17197723cd85dcfa5470a7666c38262e`. `src` is byte-identical to `32851b2` (`git diff --quiet 32851b2 f91b06b -- src` exits 0).
- Design copies and `context/specs/.../04-Data-privacy-and-compliance.md:204-210` (the "Three replay promises") were read as context only.
- Reach words are as the contract defines them: observed, enumerated, derived, excluded, unresolved.
- No S6 (application) code exists in `src`. `src/app` holds only `types.ts`, and there is no `src/index.ts`. Everything the design assigns to S6 is specified-only, not built.

## M11 (A): from caller input to engine state and environment

### Exported surface and callers
- The exported surface is `src/engine/index.ts:4-26`.
- **Enumerated: no caller outside `src/engine` exists in `src`.** The only non-engine hits for the engine are comments (`src/records/records.ts:150`, `src/core/bankingCalendar.ts:1`).
- Callers that do exist are the tests in `src/engine/__tests__`.

### `decide(input)` (`decide.ts:100-135`)
1. **`envOf(input)`** (`:101`, defined `:53-64`).
   - It copies nothing. `observation`, `copyOf`, `freshness`, the `input.calendar` object, `homeZone`, `now` and the `events` array are the caller's references.
   - The one transformation is `bankingCalendar(input.calendar)` (`:59`; `src/core/bankingCalendar.ts:89-93,100-108`). **This is the first read of any caller collection.**
   - It throws `TypeError` if a closure list is not an array, `RangeError` on a malformed date, and `RangeError` if a date is both added and removed. It then works on a sorted copy (`[...new Set(list)].sort()`, `:92`).
2. **`stateOf(input)`** (`:102`, defined `:66-72`) builds a new object holding the same array references. `reportedFailures` is included only when defined. Nothing is copied, validated, de-duplicated or ordered.
3. **Phase 1** (`:104-107`): `resolveEvent` then `unitsOf` for every event, in caller order. First readers, in order:
   - `event.interpretations.flatMap` and `billerSuffix` (`owner.ts:83-84`, `relate.ts:37-41`).
   - `state.bindings.find`: exact revision, else `current`; the first match wins (`owner.ts:88-89`).
   - `state.host.find` by `billId`; the first match wins (`owner.ts:93`).
   - The `email.filter(...).flatMap` over other events (`owner.ts:96-100`).
   - The other state arrays are first read inside `resolveCandidate`, and which one depends on the claim kind. A receipt reads `billAttempts` (`owner.ts:381-386`). Statements and past dues read only `cand.bill` (`owner.ts:182-188`).
4. **Rejection and filtering.** Nothing is validated or rejected.
   - An interpretation is dropped silently if its binding is unknown or not active or broken, it is ruled out by the biller suffix, or its bill is not in `host` (`owner.ts:90,92,94`).
   - Observed, none of these throw: no events (0 proposals), an unknown binding, no stored cycle, an empty host, a duplicate `eventIndex`, and a malformed claim date on that path.
   - `dayNumber`, `addDays` and `withinDays` throw `RangeError` on a bad date wherever they are reached (`civilDate.ts:50,94,108`).

**Mutation of caller input: none (observed and enumerated).**
- I audited every `sort`, `push`, `pop`, `splice`, `reverse`, `delete` and `Object.assign` in `src/engine/*.ts` and in `bankingCalendar.ts` and `emailDerived.ts`. Each acts on a local array, a `.slice()`, or a fresh `.filter`/`.map` result (for example `decide.ts:81`, `relate.ts:49,58`, `combine.ts:219,221`, `state.ts:50-54`).
- I deep-froze the argument at entry to `decide`, `displace`, `replay`, `applyChanges`, `combineFacts` and `cycleFacts` in the disposable copy. All 417 engine tests still pass.
- Reach is the tests' input population. `matchAmount`, `usualRange` and `firstMatch` called directly from tests were not frozen-wrapped.

**Retention of caller input: yes (observed).**
- `proposal.inputs.context` holds references to caller objects.
- `context.interpretations` is the caller's event array (`decide.ts:974`).
- `context.now`, `context.calendar`, `context.freshness` and `context.copyOf` are the caller's objects (`:988-992`).
- `context.state.*` are new arrays (`:994-1001`) whose elements, such as `HostBill`, binding views and cycles, are the caller's objects.
- `context.observation` is a fresh object (`:980-983`).
- Probe B1: mutating `input.host[0].occurrences[0].owedCents` after the call changed what the stored context shows.

### `applyChanges(state, changes, proposal)` (`state.ts:49-225`)
- It is called after every decision (`decide.ts:123,132`). `factsOf` also calls it on a discarded hypothetical state with `proposal = -1` (`decide.ts:429`).
- It slices five arrays (`state.ts:50-54`) and clones each changed element.
- It returns `{...state, attempts, allocations, overlays, cycles, bindings}` (`:224`). The consequences are:
  - `host`, `pending`, `reportedFailures` and every unchanged element stay the caller's objects.
  - **Every other property of the object passed as `state` survives.** A `DecideInput` passed in keeps `observation`, `events`, `now` and the rest.
  - `reviewCycle16.test.ts:27` and `reviewCycle17.test.ts:27` cast the result back to `DecideInput` and spread it, which works only because of this.
- It throws when a change names an occurrence that is in neither `state.cycles` nor the host read (`cycleStateOrNew`, throw at `state.ts:45`).
- It is not idempotent: `create_attempt` pushes unconditionally (`state.ts:93`).

### `replay(verdict, inputs)` (`replay.ts:24-61`)
1. It reads `inputs.context` with no validation. `{}`, `null`, `[]` and `{version:2,...}` all throw `TypeError` (observed).
2. It builds the env (`:26-39`):
   - The observation comes from the context plus the separately passed verdict.
   - `setAsideReason: 'replayed'` is a placeholder; only its presence is read.
   - `bankingCalendar(ctx.calendar)` (`:35`) is the first collection read.
   - `events` is `[{current event}, ...ctx.otherEvents]`.
3. It runs `unitsOf(event, resolveEvent({event, state: ctx.state, ...}))` (`:42`) against the stored state. That state is the one the decision saw, because `contextOf` is given the pre-change state (`decide.ts:121,993`).
4. It selects the unit by `claimKind` or `:owner` (`:43`). A recorded `single` owner that no longer resolves as single is rebuilt from `candidatesOf` with a placeholder owner (`:46-57`). No unit gives `throw` (`:58`).
5. It runs `decideUnit(unit, ctx.state, env, 0)` (`:59`) and returns `{outcome, ruleId, facts}` only (`:60`).
   - It discards `changes`, `effects`, `cards` and `owner`.
   - It never calls `applyChanges`.
   - **It does not read `inputs.facts`.** Observed: altering the stored `facts.trust` leaves the output unchanged.
- It does not mutate its argument. `decodeDecisionInputs` is a separate function that `replay` never calls.

### `displace(input)` (`displace.ts:49-106`)
- First read: `input.cycles.slice().sort(...)` by occurrence string (`:52`). Then `watchRead.find` (first match), date tests and `holdsEmailState` (`:43-47`).
- Allocations "here" are `filter(live)` then `sort` by id, on sorted copies (`:60-61`). The `byAttempt` Map is filled in that order, so pickers come out in order of first allocation id (`:75-77`).
- Skips are silent and nothing is validated. It does not mutate its argument; the displace tests pass under the frozen run.

### Other exported functions a caller outside the engine could invoke
- All are pure readers.
- `combineCycle(host, view)` (`combine.ts:267-269`) unwraps the box (`readEmailDerived` throws `TypeError` on a non-box, `emailDerived.ts:25`). It then runs `combineFacts` on the caller's `emailPayments` **in the caller's order**.
- The remaining exports are `combineFacts`, `cycleFacts`, `emailHeldByBilltap`, `withinDays`, `resolveOwner`, `assignReceipt`, `acceptSigner`, `matchAmount`, `holdMoney`, `usualRange`, `watchEnds`, `windowOpens`, `samePaymentAsAttempt`, `applyChanges`, `provisionalId`, `decodeDecisionInputs`, `firstMatch` and the rule table exports (`index.ts:13-26`).
- `resolveOwner` and `assignReceipt` reach `resolveEvent` and `candidatesOf` with unprepared caller state (`owner.ts:117-124,538+`).

### Other constructors of `EngineState`, input and environment (enumerated over `src/**/*.ts`)
**Production code**
- Engine-internal only: `stateOf` (`decide.ts:66-72`), `envOf` (`:53-64`), `contextOf` (`:964-1003`, a filtered state plus `otherEvents`), `replay`'s env and placeholder unit (`replay.ts:26-39,51-55`), `applyChanges`' return (`state.ts:224`), and `cycleStateOrNew` (builds a `CycleState`, `state.ts:36-44`).
- `src/store`, `src/records`, `src/ports`, `src/core` and `src/app` construct none of these and call no entry point.

**Test builders** (`src/engine/__tests__`)
- `fixturesA.input` (`:267-284`).
- `fixturesB.world` (`:108-128`) and `decideInput` (`:245-257`).
- `displace.test.ts:55-64` (`stateOf`, `applyPlan`).
- Literals and spreads: `reviewCycle4.test.ts:73`, `reviewCycle6.test.ts:47`, `reviewCycle7.test.ts:122`, `reviewCycle9.test.ts:21,87`, `reviewCycle10.test.ts:34`, `reviewCycle11.test.ts:57`, `reviewCycle16.test.ts:27`, `reviewCycle17.test.ts:27`.
- `reportedFailures` appears only in `reviewCycle7.test.ts:50,127` and `reviewCycle9.test.ts:93`.

**Direct callers of readers without an entry point** (tests only)
- `combineFacts`, `cycleFacts`, `matchAmount`, `usualRange`, `firstMatch`, `combineCycle` (`fixturesB.ts:161`) and about 25 `applyChanges` call sites.
- No test calls `occurrenceOfAttempt` directly.
- `decide` is called directly, bypassing the replay check, at `decideCombined.test.ts:54,151` and `matching.test.ts:89,141`.

### Tests pinning M11
No test asserts non-mutation, retention or preparation order. Closest is `fixturesA.ts:289-318` (replays every `run()` result) and `displace.test.ts:297` (equal results for equal inputs).

### Reach
- Non-mutation: observed (417 tests, six frozen entry points) plus an enumerated code audit.
- Retention: observed in one scenario and derived from `decide.ts:964-1003`.
- Other constructors and the absence of outside callers: enumerated.

### Coverage line
- Read: `src/engine/{decide,replay,displace,state,types,combine,index}.ts`, `owner.ts` (1-215, 307-392, 538+), `relate.ts` (1-125), `src/core/{bankingCalendar,emailDerived,civilDate}`, `src/records/*`, `src/app/types.ts`, and the `fixtures*.ts` files.
- Greps over `src/**` for engine imports, every exported function's call sites, and mutating methods.
- Probes: B1, B5, B6 and the frozen run.

### Surprises
- The `index` parameter of `decideUnit` is unused (`decide.ts:530`).
- `applyChanges` keeps extra properties of its argument, and test code depends on it.
- A duplicate `eventIndex` is not rejected: the second event is never decided (probe E2).

## M12 (H): one `decide` call, step by step

### Phases (`decide.ts:100-135`)
- **Phase 0:** env (calendar validated here) and state references.
- **Phase 1 (`:105-107`):**
  - Every event is resolved against the starting state and expanded to units.
  - Units are sorted by `(KIND_RANK, eventIndex)` (`:91-97`; `owner.ts:68-70`: statement 0, past_due 1, failed/returned 2, cancelled 3, received 4, scheduled 5, credit 6).
  - A single owner gives one unit per claim (`:79-83`); one open-cycles case gives one `:owner` unit. Several or no owner gives one `:owner` unit of kind `SEVERAL_PRECEDENCE` (`:85-88`).
- **Phase 2 (`:109-125`):** for each provisional unit `p`:
  - The event is re-resolved once, at its first unit, against the current state and cached by `eventIndex` (`:113-117`). Later units of the same event reuse that cached list. `refineUnit` re-resolves each claim, except statement, past_due and the primary claim (`:490-503`).
  - `now` is the undecided cached units whose kind is `p.kind` (or all of them when none has that kind), sorted (`:118-119`).
  - Each unit is decided with `decideUnit(unit, state, env, proposals.length)`, pushed, then `state = applyChanges(state, proposal.changes, proposals.length - 1)` (`:121-123`). **`applyChanges` runs after every decision, including those with no changes.**
- **Phase 3 (`:126-133`):** leftover units (gained on re-resolution) are decided last, in order.
- Inside `decideUnit` (`:506-532`), the order is `refineUnit`, `factsOf`, `firstMatch`, `buildProposal`, then `contextOf(unit, state, ...)`. `contextOf` receives the pre-change state, so a stored context is the state the decision saw.
- `factsOf` for corrections also evaluates a discarded hypothetical state with `applyChanges(..., -1)` (`:429`).

### Atomicity and throwing
- `proposals` and `state` are locals. A throw discards everything produced so far; nothing partial is returned and the caller's input is untouched.
- Throw sites reachable from `decide`:
  - `bankingCalendar` (`bankingCalendar.ts:90,107`), before any decision.
  - `cycleStateOrNew` (`state.ts:45`).
  - `firstMatch` when no rule matches (`rules.ts:218`).
  - `RangeError` from civil-date or instant arithmetic on an unreadable date (`civilDate.ts:50,94,108`, `time.ts:43,53,57`).
- No `try`/`catch` exists in the engine.

### Provisional ids
- **Generator:** `provisionalId(proposal, local)` returns `'@'+proposal+':'+local` (`state.ts:10-12`). It is called only inside `applyChanges`, for `create_attempt` (`:84-95`), `allocate` (`:122-127`) and `put_overlay` (`:200-217`).
- **`N`** is the zero-based index of the proposal in the array `decide` returns (`decide.ts:122-123,131-132`). It counts in processing order, not event order. Probe C3: a `failed` event 1 is proposal 0, and the received event 0 is proposal 1. Probe E3: caller event order does not change `N`.
- **`M`** is the literal `local` the code writes into the change.
  - `create_attempt` is 0 and `allocate` is 1 (`decide.ts:745-750,852-859`).
  - `allocate` with no attempt created in that proposal is 0 (`:728,847`).
  - `put_overlay` is 0 (`:329,339,739`; `linkedCorrectionChanges` passes 0, `:348-349`).
  - Attempts, allocations and overlays share one `@N:M` namespace. Distinctness depends on the call sites; no check exists.
- **Where provisional ids appear:**
  - Inside later decisions' `context.state`. Observed in probe C1: `ctx.attempts=["@0:0"]` and `ctx.allocs=["@0:1"]`.
  - **In `owner.attemptId` of a later proposal, verbatim.** Observed: `{"kind":"existing_attempt","attemptId":"@0:0"}`, set by `existing()` at `owner.ts:151-153`.
  - In `reverse_allocation`, `suspend_allocation` and `reallocate` as a plain `allocationId` string (`decide.ts:325,841`; `displace.ts:66,79`).
  - In references: changes and cards use `refTo(id)`, which turns `^@(\d+):(\d+)$` into `{proposal, local}` (`state.ts:15-18`), applied at `decide.ts:320,588,611,620,721,728,770,778,786,793,796,837,847,848`. Observed: `attach_evidence.attempt={"proposal":0,"local":0}`.
- **Parsers:** exactly one place parses them, `refTo`. It accepts multi-digit `N` and `M`.
- **Comparers** (string `<`, `>` or `cmp`, UTF-16 code-unit order) that can see an attempt or allocation id:
  - `byDateThenId` (`combine.ts:91-92,219,329`).
  - `lastHeld` (`combine.ts:297`).
  - `billAttempts` (`owner.ts:381-384`).
  - `displace.ts:61`.
- **Ordering under string comparison:**
  - Among provisional ids, observed: `['@10:0','@2:0','@0:10','@0:2'].sort()` gives `['@0:10','@0:2','@10:0','@2:0']`. A 12-proposal call sorts `@0:0,@10:0,@11:0,@1:0,...`. Order is lexicographic, not numeric, from 10 upward.
  - Against stored ids (derived): ids starting with a digit sort before every `@...` id, and ids starting with a letter sort after. DD-12 stored ids are `${decisionId}:${local}` with a SHA-256 hex `decisionId` (handoff `:222-224,299-306`), so rank depends on the first hex character.
  - The alphabet of `${installationId}:${kind}:${counter}` ids is unstated.
  - A tie in a real comparison between a provisional and a stored id was not exercised.
- **Sizes the tests imply** (instrumented run, 305 `decide` calls, maxima):
  - Proposals 2 (282 calls of 1, 23 of 2), events 2, interpretations per event 2, claims per interpretation 2.
  - Bindings 2, bills 2, cycles 3, attempts 3, allocations 3, overlays 2, pending 1, `reportedFailures` 1.
  - Occurrences per bill 3, payments per occurrence 2, changes per proposal 5, cards per proposal 1.
  - **No test has `N` >= 10**, so multi-digit ordering is untested. The engine has no capacity limit.
- **Rebuilds and scans per call** (per-proposal median / max): `cycleFacts` 7 / 33, `findOccurrence` 10 / 44, `combinedOf` 3 / 16, `occurrencesInOrder` 4 / 18, `resolveEvent` 2 per proposal, `candidatesOf` 2, `decideUnit` 1, `contextOf` 1, `applyChanges` 1 / 2. A 12-event, 12-bill probe call used 24 `resolveEvent`, 120 `cycleFacts`, 168 `findOccurrence`, 72 `occurrencesInOrder`, 48 `combinedOf`, 12 `contextOf` and 12 `applyChanges`.

### Does `replay` assign the same provisional ids?
**No, it assigns none.**
- It calls `decideUnit` with an unused index of 0 and never calls `applyChanges`. It returns outcome, rule id and facts only (`replay.ts:59-60`).
- It reads the ids already inside the stored `context.state` and `owner` as ordinary strings.
- A second `decide` on the same `DecideInput` does assign the same ids (derived). There is no clock or randomness in `src` (`scripts/check.mjs` rule R4), and `compareUnits` depends only on kind and `eventIndex`. Observed in E3/E4: caller order of events does not change `N`.

### Replacement of provisional ids by stored ids
- **In `src`, nothing replaces them and nothing rewrites references** (enumerated). Only `state.ts`, `decide.ts`, `index.ts` and tests mention `provisionalId`, `refTo` or `refId`. The store takes finished records and `CommitIdentity` (`port.ts:14-15`).
- **Documented external step (specified, not built):**
  - S3 notes `:384-385` ("S6 gives them `${decisionId}:${n}`") and `:566-569` (an `allocationId` may name a provisional id "which S6 maps (obligation)").
  - Handoff `:222-224,299-306` and DD-12.
- **Not addressed in any design copy read:** rewriting `owner.attemptId` and the ids inside the stored `context.state`. Unresolved.
- **Harness behavior (observed, probe B4):** the tests' S6 emulation applies `applyChanges(s, p.changes, n)` and feeds the result to the next call (`reviewCycle11.test.ts:9-13`, `reviewCycle13.test.ts:10-35`, `reviewCycle17.test.ts:13-28`). Two calls that each create an attempt give two attempts with id `@0:0`. I did not find an existing scenario that does this, but did not check exhaustively.

### Tests pinning M12
- `reviewCycle1.test.ts:186-201`: a later proposal's card refers to `{proposal:0, local:0}`, and no `{id}` card ref starts with `@`.
- `fixturesA.ts:398-407` (`expectRefToNewAttempt`), used at `decideOwners.test.ts:95,98` and `decideCorrections.test.ts:410`: a `{local}` ref points to an earlier `create_attempt` in the same proposal.
- No test asserts the id string, multi-digit order, `owner.attemptId`, or a provisional `allocationId`.

### Identity oddities within one call (observed, constructed inputs; reachability from FEAT-002 parsing not established)
- **Two same-kind claims in one interpretation share an `eventKey`.**
  - `unitsOf` keys units `${eventIndex}:${kind}` (`decide.ts:83`), and `now` is computed before `decided` is updated (`:118-120`).
  - Probe E1 gives proposals `0:received auto/R9.auto` and `0:received ask/R9.ask` with the same subject.
  - DD-12 derives a decision id from (observationId, eventKey) plus chain position.
- **Replay cannot tell them apart.** `context.claimKind` is a kind, and replay takes the first unit of that kind (`replay.ts:43`). Probe F: the second decision (stored `ask/R9.ask`) replays to `auto/R9.same_payment`, both directly and after a JSON round trip.
- **A duplicate `eventIndex` drops the second event** (E2), because `resolved` is keyed by `eventIndex` (`decide.ts:113-117`).

### Reach
- Phases, order, state read and throw sites: derived and observed (probes C and E, the instrumented run).
- Id generation, parsing and comparers: enumerated by grep over `src`.
- Sizes and counts: observed over the existing tests only, so not an upper bound.
- The replacement step is enumerated as absent from `src`.

### Coverage line
- Read: the engine files above, `src/core/{bankingCalendar,civilDate,time}.ts`, design notes sections 0, 1, 6, 8, 10 and the amendments near `:560-612`, handoff `:215-226,296-306`, and DD-12.
- Greps over `src` for `provisionalId|refTo|refId|@\d|throw|cmp(|byDateThenId|.sort(`.
- An instrumented jest run of all of `src/engine` (417 tests) and probes B, C, E and F.

### Surprises
- Provisional ids leak into `owner.attemptId`.
- `N` is processing order.
- Same-kind claims share an `eventKey` and replay mismatches on the second.
- About 7 `cycleFacts` calls per decision at test sizes.

## M13 (G): stored decision contexts and replay

### What a stored context holds
`Decision.inputs` is `{version: 1, facts, context}` (`types.ts:253-280`). The store keeps it as plain `json` (`records.ts:150-151`, `schema.ts:175-197`): object keys are sorted and `undefined` members dropped on encode.

**`context` fields** (`decide.ts:964-1003`):
- `eventIndex` and `kind: 'claim'`.
- `interpretations`.
- `claimKind` (or null for an `:owner` decision).
- `unitOwner` (`single` with binding and revision, or `several` / `none`).
- `observation {id, location, setAside, sentAt?}`. There is **no verdict**: it is passed to `replay` separately.
- `otherEvents` (the other events' interpretations, filtered to the candidate bills' bindings).
- `copyOf`, `freshness`.
- `calendar` (the closures, not the banking-calendar version).
- `homeZone`, `now`.
- `state` (the candidate bills' bindings, host, cycles, attempts, allocations, overlays, pending, and optional `reportedFailures`).

Related facts:
- The context is the state the decision saw, after earlier claims of the same email. It can therefore hold provisional ids.
- The decision's outputs are not in `inputs`.
- No digest of the context is computed anywhere in `src`; `contentDigest` is a caller string compared only at `kernel.ts:206,422`.

**Gap against the design text.** Handoff `:215-224` lists binding revision state, the completed check and coverage gaps, stamp age, the banking-calendar version, deadlines and switches. Those are not in `context`. S3 settled the current shape (`S3-DESIGN-NOTES.md:433-441`). Whether later slices extend it is unresolved.

### Where produced, stored, read
- **Produced:** `contextOf`, called from `decideUnit` (`decide.ts:528`).
- **Stored:** nowhere in `src`. No `Decision` writer exists. The fixtures write `inputs: {}` (`src/testing/storeSuite.ts:149-155`, `src/records/__tests__/codec.test.ts:140`), and the codec test refuses `[1,,2]` (`src/store/__tests__/kernel.test.ts:402`).
- **Readers (enumerated):** `replay` and `decodeDecisionInputs` only.

### What `replay` does with a stored context
- It recomputes from the context and returns values. It does not compare against the stored outcome, rule id, facts, changes or owner. It does not digest, and it does not read `inputs.facts`.
- Probe B5: a different verdict changes the outcome (`ask/R9.ask` instead of `auto/R9.auto`). A tampered host owed amount changes the outcome and the recomputed `facts.match`. A wrong `claimKind` throws.
- `decodeDecisionInputs` (`replay.ts:67-82`) is the only validator, and `replay` does not call it. It checks:
  - `version === 1`.
  - `facts` fit `checkFacts` (an exact key set and values in the domain tables, `facts.ts:179-197`).
  - `context` has **exactly** the 13 current keys.
  - The seven required state arrays exist, and `reportedFailures` is an array when present.
  - `interpretations` and `otherEvents` are arrays and `eventIndex` is a number.
  - It does not look inside elements.
- Observed (probe D):
  - **Decode returns null for:** missing `unitOwner`, missing `otherEvents`, an extra context or top-level key, a missing `facts` key or an out-of-domain facts value, and missing `state.pending`.
  - **Decode is ok** with `sentAt` or `reportedFailures` absent.
  - **Replay still works** with an extra context key or bad facts, because it ignores them.
  - **Replay throws** (`TypeError` / `RangeError`) when `unitOwner`, `otherEvents` or `state.pending` is missing, or when the calendar overlaps.
  - **`interpretations: []`** throws the replay error.

### The three replay promises (`04-Data-privacy-and-compliance.md:204-210`)
1. **Historical replay**
   - *Specified:* a stored claim, verdict and inputs reproduce the decision with no DNS and no email.
   - *Built:* `replay` plus `decodeDecisionInputs`. The engine imports no I/O.
   - *Tested:* `fixturesA.ts:289-318`. An `afterEach` replays every `run()` proposal, directly and after a JSON round trip through decode. It asserts only `outcome` and `ruleId`.
   - Observed: 264 of the suite's 328 proposals are checked, and all pass. The 64 unchecked ones come from direct `decide` calls (`decideCombined.test.ts:54,151` with 26, `matching.test.ts:89,141` with 38).
   - No test compares facts, owner, changes, effects or cards. None covers decode returning null, replay throwing, the store codec round trip, or older-writer contexts.
   - Probe D, not in the repository: encoding a proposal as a `Decision` with `encode` and `decodeStored`, then decoding and replaying, reproduces the outcome.
   - *Available:* no consumer calls `replay` outside tests.
2. **Repeat delivery**
   - *Built:* in the store, not the engine. `kernel.ts:200-210` answers `already_applied` for the same id and digest, `email_changed` for the same id with another digest, and throws if some decisions of a commit are present.
   - *Tested:* `storeSuite.ts:602-627,733,760`.
   - The engine has no guard: `applyChanges` is not idempotent.
3. **Re-evaluation**
   - Only record fields exist (`supersedes`, `current`, `revision`, `records.ts:147,151`).
   - Grep for `supersed` over `src` finds only the schema line. No code or test produces, reads or enforces it, and the paths read in the kernel have no write-once rule for `Decision`. Not built in `src`.

### Inventory of stored shapes
**Observed in a readable file: none.**
- There is no stored `DecisionInputs`, golden file or snapshot in the three roots. `git ls-files` filtered for json, snapshot, golden and fixture patterns gives only `package.json`, `package-lock.json`, `tsconfig*.json` and the test helpers `fixtures*.ts`. `toMatchSnapshot` and `__snapshots__` do not appear.
- The only `inputs` literals are `{}` and `[1,,2]`. `{}` makes `decodeDecisionInputs` return null and `replay` throw `TypeError ... reading 'observation'`.
- `items/` in the same Git repository holds prose scenario files. It is outside the `CONTEXT.md` roots and was not read.
- The repositories cannot show what deployed devices hold. No `Decision` writer exists, so no device can yet hold an engine-written context (derived; the deployment fact is the owner's).

**Only producible by the code** (from `git log -L` on `DecisionContext`, `facts.ts`, `replay.ts` and `records.ts`):

| Shape | Writer commits | Context keys | Differences |
|---|---|---|---|
| S-A | `d5667a3` (no replay test at that commit), `41fcb67`, `2312c6f`, `27c5482`, `7f8cd93` | 11 (no `otherEvents`, no `unitOwner`) | facts `trust` gains `mismatch` (`41fcb67`); `ended` and `confirms_scheduled` (`27c5482`) |
| S-B | `728ec58`, `8e82bb2` | 12 (+`otherEvents`) | facts `link` gains `same_email` |
| S-C | `e69c995` onward | 13 (+`unitOwner`) | past_due facts gain `dateKnown` (`e69c995`) and `paymentsHeld` (`e3e2498`); `state.reportedFailures` optional (`7142561`); `observation.sentAt` optional and attempt `noticeSentAt` (`55b9adb`); cycle `closedAsOf` (`7f8cd93`) |

### Replay behavior per shape (observed)
- **Method:** for each of 20 commits (`41fcb67` to `32851b2`) I made a disposable `git archive` copy. I extended its own `fixturesA` `afterEach` to dump every replay-checked proposal's `inputs`, verdict, outcome and rule id. The current `replay` and `decodeDecisionInputs` then replayed all 3,521 stored contexts.
- `d5667a3` produced none, because it has no replay-checking test.
- `41fcb67`'s own suite had one failing test.

| Writer commit | Contexts | decode null | current `replay` throws | outcome or rule differs | facts differ (outcome same) |
|---|---|---|---|---|---|
| 41fcb67, 2312c6f, 27c5482, 7f8cd93 (S-A) | 91, 91, 111, 122 | all | all: `TypeError: ctx.otherEvents is not iterable` (`replay.ts:38`) | n/a | n/a |
| 728ec58, 8e82bb2 (S-B) | 130, 139 | all | all: `TypeError ... reading 'kind'` (`replay.ts:47`) | n/a | n/a |
| e69c995 | 146 | 5 | 0 | 2 | 7 |
| e3e2498 | 157 | 0 | 0 | 2 | 2 |
| 7142561 | 169 | 0 | 0 | 1 | 2 |
| 55b9adb | 174 | 0 | 0 | 0 | 2 |
| 68fbcb6 | 185 | 0 | 0 | 1 | 2 |
| 0b547bd | 191 | 0 | 0 | 1 | 2 |
| 807dc37 | 196 | 0 | 0 | 1 | 2 |
| 91631f5 | 201 | 0 | 0 | 1 | 3 |
| d6fd4fc | 209 | 0 | 0 | 1 | 3 |
| 6151699 | 219 | 0 | 0 | 1 | 0 |
| 7eb1f59, 98aa454, 4a708ec, 32851b2 | 226, 244, 256, 264 | 0 | 0 | 0 | 0 |

- In the `e69c995` row, the 5 decode-null contexts are past_due facts without `paymentsHeld`; direct replay works on them.
- An outcome difference means the rule table or relation tests changed between that commit and now. Examples observed:
  - `auto/R9.same_payment` stored, `ask/R9.ask` replayed.
  - `reconcile/R6.failed.reconcile` stored, `reopen/R6.failed.reopen` replayed.
  - `ignore/R6.no_owner` stored, `ignore/R6.already_ended` replayed.
- `version: 1` stayed constant across three incompatible shapes, and no writer-version field exists.
- The other next operations (retry, undo, reverse, reconcile) are S6 or later and do not exist in `src`. There is no migration or upgrade path for older context shapes.
- The 13-key S-C shape has four variants from the optional `sentAt` and `reportedFailures` members. In the `32851b2` dump: 259 have neither, 3 have `reportedFailures`, and 2 have `sentAt`.

### Reach
- Contents, producers and readers: enumerated.
- Replay per shape: observed over the 3,521 contexts that those 20 commits' suites produce.
- Stored shapes in files: enumerated as none in the three roots.
- Deployed data: unresolved.

### Coverage line
- Read: `replay.ts`, `decide.ts` (`contextOf`), `types.ts`, `facts.ts` (including its history), `records.ts`, `codec.ts`, `schema.ts`, the `kernel.ts` and `port.ts` identity code, `storeSuite.ts`, `codec.test.ts`, `kernel.test.ts:395-405`, and `fixturesA.ts`.
- `git log`, `git log -L`, `git show` and `git archive` over `src/engine` and `src/records`.
- Greps for `DecisionInputs`, `decodeDecisionInputs`, `inputs`, `supersed`, `already_applied`, and snapshot and fixture patterns.
- Probes B5 and D, and the 20-commit dump and replay.

### Surprises
- The compare in `replay` exists only in test code, and only on outcome and rule id.
- Older-shape contexts make `replay` itself throw, and `version: 1` never changed.
- The `Decision.inputs` schema is `json`, so nothing at write time ties it to the engine type.

## Cross-mission discoveries
- **Identity within one call is weaker than the design's subject model assumes.** Same-kind claims of one interpretation share `(observationId, eventKey)`, and replay cannot select between them (probes E1 and F).
- **Provisional ids reach three kinds of stored data:** `context.state`, `owner.attemptId`, and the `allocationId` in changes. Only `refTo` references use the structured `{proposal, local}` form. The S6 mapping text names `{local}` references and `allocationId`, not the other two.
- **Id order is plain string order.** `billAttempts`, `byDateThenId` and `lastHeld` compare ids as strings, so renaming provisional ids to stored ids changes what those readers see unless order is preserved. The design copies state no such property.
- **The test-side S6 emulation reuses provisional ids across calls** and depends on `applyChanges` preserving extra properties.

## Partial, `trail cold` and open items
- **Deployed devices' `Decision.inputs`:** unresolved, outside the repositories. What would settle it is an owner statement that no engine-written `Decision` was ever persisted, or an export of one.
- **A provisional-versus-stored id tie:** not observed. It needs a scenario with two same-bill attempts of equal date under the final S6 id scheme.
- **`${installationId}:${kind}:${counter}` alphabet:** not stated in the design copies read (handoff `:222-224`).
- **FEAT-002 claim parser reachability:** not in the roots read. It would settle whether it can emit two same-kind claims in one interpretation, or two events with one `eventIndex`.
- **S3 amendments:** the amendment text was read only near `:560-612`. I did not search the rest for id or replay statements beyond the greps listed.

# FOLLOWUP.md (neutral missions found outside this group)

1. **Same-kind claims in one interpretation.** For an event interpretation that carries two claims of one kind, trace every place that keys, stores or replays a decision by `(observationId, eventKey)` or by `claimKind`: `unitsOf`, `decided`, `contextOf`, `replay`'s unit selection, and the S3 notes' and handoff's decision subject and identity text. Report what each does with the second claim.
2. **Duplicate `eventIndex`.** Establish what the engine, `replay` and the design copies say about two events of one email that share an `eventIndex`, and which input sources could produce them.
3. **Provisional-id sites.** Enumerate every field of `DecisionProposal` (`owner`, `candidates`, `changes`, `cards`, `effects`, `inputs`) that can carry a record id of this call, with `path:line` for each producer, and state its form (`@N:M` string or `{proposal, local}`).
4. **Id order in element choice.** For each reader that chooses an element or orders output by comparing attempt, allocation, overlay or payment ids (`billAttempts`, `byDateThenId`, `lastHeld`, `displace` allocation sort, `entriesInOrder`, default `.sort()` calls), list the sort keys before the id and the inputs that make ids the deciding key.

# RESULT.md

```
verdict: complete
```
- M11, M12 and M13 are answered against their type contracts. Reach is stated per mission.
- Unresolved: what deployed devices hold, and the id-alphabet and tie-order items above.
- Requested further work is the four FOLLOWUP lines above.
- Isolation was procedural: no mount of `in/` alone. I read `in/CONTEXT.md` and `in/MISSIONS.md`, the two shared contract files, the application repository and the design copies.
- Files written: none, because the Write tool refused. This message is the content of `out/REPORT.md`, `out/FOLLOWUP.md` and `out/RESULT.md`.

# Notes for memory
None. Nothing new about the user came up in this session.
