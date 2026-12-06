Revision read: `/home/claude/billtap---emailpayments-src` at `f91b06bc17197723cd85dcfa5470a7666c38262e` (`src/`, `context/`), plus the design copies at the same revision. Paths are relative to the source repository unless prefixed: `design:08` = `FEAT-001-design-08_HANDOFF.md`, `design:04` = `FEAT-001-design-04_DECISIONS.md`, `design:S3` = `FEAT-001-S3-DESIGN-NOTES.md`.

Reproductions ran in a disposable copy, `/tmp/gE-copy` (`git archive` of the revision, then `npm ci`; the roots and their Git state were untouched). Probe files: `/tmp/gE-copy/src/engine/__tests__/gEprobe.test.ts` and `gEprobe2` to `gEprobe5`. They call `decide` (`src/engine/decide.ts:100`) and `replay` (`src/engine/replay.ts:23`) through the existing fixtures (`src/engine/__tests__/fixturesA.ts`), run with `npx jest <file>`. Reach words: observed / enumerated / derived / excluded / unresolved.

---

## Cross-cutting facts

1. **The seam is not in `src/`.** `src/app/` holds only `types.ts` (declarations; header says the behavior "is S6's", `src/app/types.ts:1-4`). There is no `src/app/ingest.ts`, no `src/index.ts`, and no `ingestEvidence` symbol. Enumerated over all 66 `.ts` files under `src/`.
2. **No file outside `src/engine/` imports `src/engine/`**, and nothing outside tests calls `decide`, `replay`, `decideUnit`, `unitsOf`, `resolveEvent` or `decodeDecisionInputs`. Enumerated.
3. **`decide` and `replay` do not validate the event, interpretation or claim structure.** They have tolerant skips (an unknown binding, an empty claim list, an unknown kind produce "no unit" or a `none` owner) and incidental throws inside date arithmetic and property access (E-M01.2).
4. Specified / built / available. C6's `malformed_evidence` answer is specified (design:08:640-643) and not built. The engine behavior in E-M01 and E-M04 is built and observed, but no consumer can reach it, because the seam is unbuilt (E-M02).

---

## E-M01 · Input shape, existing validations, the unit key

### E-M01.1 Input shape (observed; enumerated for the type declarations)

`decide(input: DecideInput): DecisionProposal[]` (`decide.ts:100`). `DecideInput extends EngineState` (`engine/types.ts:92`). The fields are:

- `observation: Pick<Observation,'id'|'location'|'verdict'|'setAsideReason'> & {sentAt?}` (`types.ts:94`)
- `events: readonly EngineEvent[]` (`types.ts:95`)
- `copyOf`, `freshness`, `calendar`, `homeZone`, `now` (`types.ts:96-100`)
- state records: `bindings, host, cycles, attempts, allocations, overlays, pending, reportedFailures?` (`types.ts:53-69`)

`EngineEvent` (`types.ts:44-50`) is `{ eventIndex: number; interpretations: { binding: {bindingId, revision}; claims: ClaimView[] }[] }`. That is events outermost, one `binding` (singular) per interpretation, claims inside.

`ClaimView = Pick<Claim,'kind'|'amounts'|'effectiveDate'|'dateMeaning'|'identifiers'|'confirmationNumber'|'scheduleId'|'plainTextAgrees'>` (`types.ts:39-42`). From the stored `Claim` schema (`records/records.ts:100-113`):

- `kind` is one of `scheduled, received, failed, returned, cancelled, past_due, credit, statement` (`records.ts:102`).
- `amounts[]` has `{amountCents?: int, currency: 'usd'|'unsupported', meaning, source, locatorId?, templateDigest?}`.
- `effectiveDate` is a civil date; the record also has `dateMeaning`, `identifiers[]`, `confirmationNumber?`, `scheduleId?`, `plainTextAgrees`.
- Engine rank `KIND_RANK`: statement 0, past_due 1, failed 2, returned 2, cancelled 3, received 4, scheduled 5, credit 6 (`engine/owner.ts:68-70`). No-single-owner precedence `SEVERAL_PRECEDENCE`: failed, returned, cancelled, past_due, received, scheduled, statement, credit (`owner.ts:73-75`).

`eventIndex` is a bare `number` (`types.ts:45`). The design calls it "the event's position in the email as the parser lists events, the same in every interpretation" (design:08:195). Nothing in `src/` enforces uniqueness, integrality, sign or contiguity.

Differences between specification and code:
- The seam's declared input differs from the engine's. C6 uses `interpretations: { bindings[] (plural); claims: ClaimInput[] }[]`, with `eventIndex` per claim (design:08:631-640). The engine groups by `eventIndex` with a singular `binding`. The conversion between the two is not stated in the text I read. The only built conversion is the fixture `eventOf`, which copies the claims into one interpretation per binding (`engine/__tests__/fixturesB.ts:240-242`). Unresolved for production.
- `replay` takes `(verdict, inputs)` (`replay.ts:23`), not the `replay(claims, verdict, inputs)` of design:S3 item 20 (`design:S3:438`). The claims travel in `DecisionContext.interpretations` (`types.ts:264`).
- `DecisionContext` (`types.ts:260-280`) holds `eventIndex`, `claimKind`, `unitOwner`, `interpretations`, `otherEvents` and more. It does not hold the unit key.

### E-M01.2 Every existing validation (enumerated by reading all engine paths over events, interpretations and claims, plus every `throw` and `return null` in `src/`)

| # | Where | Checks | Rejects how | Cite |
|---|---|---|---|---|
| V1 | `candidatesOf`: binding unknown or status not active/broken | binding lookup by (id, revision), else the `current` view | skip the interpretation | `owner.ts:86-90`, `owner.ts:77` |
| V2 | `candidatesOf`: suffix | `ruledOut` | skip | `owner.ts:91`, `relate.ts:43-45` |
| V3 | `candidatesOf`: bill not in `host` | `host.find` | skip | `owner.ts:92-93` |
| V4 | `resolveCandidate`: empty claims | `primaryClaim` undefined | return null | `owner.ts:155-158` |
| V5 | unknown claim `kind` | none explicit: `resolveCandidateFor`'s switch returns `undefined`, which passes the `!== null` test and then fails `list[0] !== undefined` | silent skip: owner `none`, `unitsOf` returns `[]` | `owner.ts:135-138`, `decide.ts:85-87` |
| V6 | `unitsOf`: no recognised kind in the event | `kind === undefined` | return `[]` | `decide.ts:86-87` |
| V7 | `firstMatch` | a rule matched | throw `Error('no outcome rule matched: the table is not exhaustive')` | `rules.ts:216-219` |
| V8 | `replay` | unit rebuilt | throw `Error('replay: the stored inputs do not give the decision they were recorded for')` | `replay.ts:58` |
| V9 | `decodeDecisionInputs` | version 1, facts fit, context key set, arrays, numeric `eventIndex` | return null | `replay.ts:68-82` |
| V10 | `checkFacts` | facts in role domains | return null | `facts.ts:177-196` |
| V11 | store `encode` for `Claim` records | stored-record schema (`eventIndex` safe int, `eventKey` string, `effectiveDate` civil date, `kind` literal) | throw `SchemaError` in the transaction | `records.ts:100-113`, `schema.ts:15-22`, `store/kernel.ts:347`, `records/codec.ts:15-17` |
| V12 | `transact`: repeated decision ID in one commit | ID set | throw `Error('a decision ID is repeated within one commit (DD-47)')` | `store/kernel.ts:200-201`; `testing/storeSuite.ts:696-730` |

V11 and V12 apply to stored records, not to the engine input. The code that would produce those records (the seam, the ID derivation) is unbuilt.

**Not validated** (observed with `decide`; probes `gEprobe`, `gEprobe4`, `gEprobe5`; reach: the listed cases, not all inputs):
- `eventIndex` values `-1`, `1.5`, `NaN`, `5` (a gap), `undefined` and the string `"0"` are accepted, giving keys `-1:received`, `1.5:received`, `NaN:received`, `5:received`, `undefined:received`, `0:received`.
- Duplicate `eventIndex` across events is accepted (E-M01.3 (b)).
- Zero events, an event with no interpretations, and an interpretation with no claims give no decision and no error.
- A non-civil-date `effectiveDate` (`"garbage"`, `"0000-00-00"`, `"2026-02-30"`, `"2026-10-7"`, `""`, `"2026-10-07T00:00"`; grid of 8 kinds x 7 dates x with/without an attempt the claim names):
  - `received`, `scheduled`, `failed`, `returned` and `cancelled` with no matching attempt throw `RangeError: not a civil date (YYYY-MM-DD): "<value>"` (`core/civilDate.ts:48-52` via `dayNumber`/`addDays`) at `owner.ts:493` (received), `owner.ts:558` (scheduled `near`) and `owner.ts:632` (corrections, `addDays(claim.effectiveDate, -35)`).
  - The same kinds, when the claim names an existing attempt by confirmation number, do not throw and produce `R9.same_payment`, `R8.same_payment`, `R6.failed.reopen` or `R6.cancelled.accepted`.
  - `statement` never throws. `"garbage"` gives `R7.no_owner` (string comparison at `owner.ts:187`). The other bad values give a `statement` decision that writes the bad value, e.g. `{kind:'apply_statement', occurrence:'bill-A@2026-09-07', statementDate:'0000-00-00', ...}`.
  - `past_due` and `credit` never throw. `past_due` outcomes vary by string comparison (`R6.open.alert`, `R6.no_owner`, `R6.past_due.reopen`).
  - `"9999-12-31"` is accepted everywhere tried.
- `amounts` empty, negative (`-500`), fractional (`100.5`), `0` or `currency:'unsupported'` give no throw and `R9.ask`.
- Missing `amounts`, `identifiers`, `claims`, `interpretations`, `binding` or `events`, or a `null` event, throw `TypeError` from property access (`relate.ts:39`, `relate.ts:142`, `owner.ts:83`, `owner.ts:88`, `decide.ts:105`). These are not authored checks.

Disconfirming checks: no `isCivilDate` call exists in `src/engine/`. No test pins malformed-input behavior (the only `toThrow` in the engine tests is `.not.toThrow()` at `reviewCycle5.test.ts:91`; no `malformed` or `refus` text in them).

### E-M01.3 The unit key `${eventIndex}:${kind}`

**Construction** (`decide.ts:75-89`; one builder and one rebuilder, enumerated):
- Single owner, one cycle: `${eventIndex}:${claim.kind}` for each claim of the owning interpretation (`decide.ts:79-83`).
- Single owner where `res.cycles !== undefined` (several open cycles could own a new payment; `owner.ts:267,545,399,525,608`): `.slice(0,1)` keeps the first claim by `KIND_RANK`, with key `${eventIndex}:owner` (`decide.ts:78-83`).
- Several owners or none: one unit, key `${eventIndex}:owner`, `claim: null`, `kind` = first of `SEVERAL_PRECEDENCE` among all interpretations' claims (`decide.ts:85-88`).
- `replay` rebuilds `${eventIndex}:${claim.kind}` only in its fallback branch (`replay.ts:47-57`, key at `replay.ts:53`).

**Every use** (enumerated by grep of `eventKey`, `eventIndex` and `:owner` over `src/`, `context/` and the design copies):

| Use | Cite |
|---|---|
| `Unit.eventKey` field | `decide.ts:33` |
| de-duplication: `decided: Set<string>`, `!decided.has(u.eventKey)` | `decide.ts:110,118,120,127,129` |
| decision subject `{kind:'claim', eventKey, observationId}` | `decide.ts:516`, `types.ts:243-247` |
| stored `Decision.subject` schema | `records.ts:136-145` |
| stored `Claim.eventKey` (and `eventIndex: int`) | `records.ts:101` |
| fixtures and tests | `testing/storeSuite.ts:153,1411`; many `expectDecision(... {eventKey})` in `engine/__tests__` |
| `DecisionContext` | no key stored; `eventIndex` + `claimKind` (null for `:owner`) (`types.ts:261,265-266`; `decide.ts:972,975`) |
| `replay` | finds the unit by `claimKind` (`replay.ts:43`); the rebuilt key is never compared |
| card IDs, proposal IDs, change refs | not keyed by `eventKey`: `CardSpec` has no ID (`types.ts:225-241`); provisional record IDs are `@${proposalIndex}:${local}` (`state.ts:10-12,20-22`) |
| sort | `compareUnits` uses `KIND_RANK` then `eventIndex`, not the key (`decide.ts:91-98`) |

Designed uses (specified, unbuilt; S6 per `design:S3:24`): decision ID = `sha256Hex(stableStringify({salt, subject, position}))` (design:08:299-304); claim ID from observation ID, `eventKey` and interpretation index (design:08:648-650); records a decision creates (cards included) take `${decisionId}:${localIndex}` (design:08:303-304). The kernel throws on a repeated decision ID within a commit (`kernel.ts:200-201`). No code in `src/` derives a decision ID or claim ID.

**What happens today when two units share a key** (observed; `gEprobe`, `gEprobe2`, `gEprobe5`; mechanism derived):

(a) **Two claims of one kind in one interpretation of a single-owner event.** Both get the same key and both are decided: the `now` list is built before its loop (`decide.ts:118`), so the `decided` set (`decide.ts:120`) does not stop the second. Observed with two `received` claims, C-1 and C-2:
- Two proposals, both `eventKey '0:received'`.
- The first is `auto`/`R9.auto` and creates the attempt.
- The second is decided against the state the first left: `ask`/`R9.ask`, card `another_payment_email`.
- Three same-kind claims give three proposals under one key.
- **Replay of the second does not reproduce it.** `replay` takes the first unit of that kind (`replay.ts:43`), i.e. the first claim. Recorded `ask`/`R9.ask`, replayed `auto`/`R9.same_payment`. With identical claims (P1b) replay agrees.
- The stored context has all claims and `claimKind` but no claim index.

(b) **Two events with the same `eventIndex`.** `decide` caches by index: `resolved: Map<number, Unit[]>` (`decide.ts:109,113-116`). The first unit of an index (order: kind rank, then eventIndex, ties by input order) resolves that event. Later units of the same index take the cached list (`decide.ts:113`), are filtered by `decided` (`decide.ts:118`), and the `left` loop reads only `resolved` (`decide.ts:127`). The other event gets no decision and no error. Observed:
- two `received` events, index 0: only C-1's decision (`0:received`);
- `received` C-1 and `returned` C-9, both index 0: only `0:returned`, because `returned` ranks first, so the `received` event is dropped;
- `scheduled` event then `received` event, index 0: only the `received`;
- two different bills, same index: only bill-A;
- index 3, `received` then `statement`: only `3:statement`;
- `eventIndex` `0` and `"0"` also collide and the second is dropped.

The dropped event is also invisible to the survivor's stored context and owner resolution, because both exclude events sharing the index (`decide.ts:985`, `owner.ts:97`).

(c) `:owner` keys never collide within an event, because there is one `:owner` unit per event (`decide.ts:78-88`).

Consequences for keyed structures (derived; the writers are unbuilt). The decision subject is identical for the (a) proposals. Under the design's ID rule the ID would be identical unless `position` (index in that subject's supersede chain, design:08:303-304) differs; the text does not say whether the second would supersede the first or clash (`kernel.ts:200-201` throws on an identical ID in one commit). The claim ID derived from (observation, eventKey, interpretation index) would also be identical for same-kind claims in one interpretation. Cards would inherit identity from the decision ID.

Re-resolution: an event can gain units after the first is decided (`decide.ts:126-133`), and `decided` still de-duplicates them by key. Not reproduced; cited only.

Surprises:
- For a single-owner event with several open cycles, claims after the first by rank are never decided (`decide.ts:82`). Observed (`gEprobe3` R2-R4): `received` + `scheduled`, `received` + `credit`, and two `received` each give one `0:owner` decision (`claimKind 'received'`) and nothing for the other claim.
- The unit key is not stored in `DecisionContext`; replay never compares keys.

Coverage (E-M01): read `engine/types.ts` (all); `decide.ts` 1-140, 177-243, 486-535, 554-566, 664-698, 960-1007; `replay.ts` (all); `owner.ts` 1-190, 380-410, 470-560, 618-640; `facts.ts` 150-197; `state.ts` 1-75; `rules.ts` 205-246; `relate.ts` 20-90, 140-143; `core/civilDate.ts`; `core/bankingCalendar.ts` 84-138; `records/records.ts` 85-175, 218-260; `records/schema.ts` 1-80; `records/codec.ts`; `store/kernel.ts` 185-260, 284-360; `testing/storeSuite.ts` 696-730; fixtures A and B. Searches: `eventKey|eventIndex` over `src`, `context`, design; `:owner`; `throw |new Error|RangeError|TypeError|SchemaError`; `isCivilDate|requireCivilDate|parseCivilDate`; `toThrow|rejects|try|catch` over the engine tests. Reproductions: `gEprobe`, `gEprobe2`, `gEprobe3`, `gEprobe4`, `gEprobe5`.

---

## E-M02 · The seam and contract C6 (`malformed_evidence`)

**Answer: exists differently.** It is specified in the design and absent from `src/`. Reach: enumerated for the absence in `src/`; read for the design text.

**Where specified.**
- **C6, "The evidence seam (`src/app/ingest.ts`): module-internal (DD-07, DD-16)"**, design:08:628-653. Signature: `ingestEvidence(deps, {observation, identifiers, interpretations: {bindings[], claims: ClaimInput[]}[], now}): Promise<IngestResult>` (design:08:631-639).
- DD-07 (design:04:82), DD-16 (design:04:91), DD-24 (design:04:99).
- DD-47 (design:04:176): "`eventKey = eventIndex:kind`, computed by the evidence seam; repeated keys in one interpretation are refused; a repeated decision ID in one commit throws".
- DD-47 amended (design:04:185); the C6 row (design:04:204); the seam census row "set-aside observations become Ignore with reason" (design:08:844).
- Build slice **S6** (design:08:986-1056; files `src/app/*`, `src/index.ts`). S3 leaves IDs, identities, digests, the processed mark and copy detection to S6 (`design:S3:24-26`) and takes `copyOf` as input (`design:S3:44`).
- `context/CONTRACTS.md` mentions the symbol only in guard rule R6 and S6 obligations (`CONTRACTS.md:37,43,62,153,156`); it does not describe seam behavior.

**Contract text** (design:08:640-643):
> `// ObservationInput and ClaimInput are Observation and Claim (C2) without ids, eventKey and attemptId.`
> `// The seam computes each eventKey (DD-47) and answers { kind: 'ignored', reason: 'malformed_evidence' }`
> `// when one interpretation repeats a key, and { kind: 'ignored', reason: 'duplicate' } per the text below.`
> `// IngestResult = { kind: 'decided'; decisionIds: string[] } | { kind: 'ignored'; reason } | { kind: 'deferred'; reason }`

**When the contract says the seam answers `malformed_evidence`:** one condition only, "when one interpretation repeats a key". By DD-47's key rule that is two claims in one interpretation with the same `eventIndex` and `kind`. The contract does not say:
- whether the check spans interpretations (DD-24 makes `eventKey` identical across interpretations on purpose);
- anything about two events with the same `eventIndex` and different kinds (different keys);
- any other malformed-evidence condition (dates, amounts, indexes, empty interpretations).

**Every reason listed** (enumerated in all of design:08 and design:04):

| Reason | When | Cite |
|---|---|---|
| `malformed_evidence` | one interpretation repeats a key | design:08:641 |
| `duplicate` | repeated ingest of a stored message, unless the stored verdict was temporary (`key_unavailable`) and the new one differs, in which case the new claims supersede and are decided again | design:08:642, 651-654; design:04:204 |

The `reason` type is unconstrained for `ignored` and `deferred` (design:08:643); no `deferred` values are named. The set-aside case (design:08:844) is an engine Ignore decision (`R1.set_aside`, `rules.ts:55`; `decide.ts:151,550`), not an `IngestResult` reason.

**What implements any of it in `src/`:** nothing. Absence is enumerated, not sampled:
- no `src/app/ingest.ts`, no `src/index.ts`;
- no code match for `ingestEvidence|IngestResult|malformed_evidence|ObservationInput|ClaimInput` over `src/` and `context/`;
- `src/app/` has one file and `src/testing/` has only `storeSuite.ts` (no `testbed.ts` or `evidence.ts`, which design:08:986-988 plans);
- `git log --all -S"ingestEvidence" -- src` finds no commit that held it.

Built pieces the seam would use: the store port and kernel (including the repeated-ID throw, `kernel.ts:200-201`), the record schemas, and `decide`/`replay`.

Specified / built / available for the input check: specified for one condition; not built (check or seam); not reachable by any consumer.

Surprises:
- The engine has no counterpart to the check: a repeated key inside one interpretation is decided (E-M01.3 (a)), not refused.
- C6's `ClaimInput` carries `eventIndex` per claim, while the engine groups by `eventIndex`; the conversion is unspecified in the text read.

Coverage (E-M02): `design:08` lines 56-58, 190-202, 295-306, 424-445, 600-700, 826-856, 986-1056, 1040-1046; `design:04` lines 82, 87, 91, 99, 170-204; `design:S3` 12-60, 435-442, 565-610; `context/CONTRACTS.md` 1-65, 150-160; `context/specs/.../02-Detection-and-trust.md` 113-130, 232-242. Searches: `ingestEvidence|ingest\b|IngestResult|ObservationInput|ClaimInput|malformed|evidence seam` over `src`, `context`, design; `find src -type f`; `ls src src/app src/testing`; `git log --all -S`.

---

## E-M03 · Callers of `decide` and `replay`; error propagation

**Callers (enumerated).** Searches covered every identifier (`decide`, `replay`, `decideUnit`, `decodeDecisionInputs`, `unitsOf`, `resolveEvent`, `resolveOwner`) and every import specifier containing `engine`, over all of `src/`.
- **Production callers: none.** `src/engine/index.ts:19-26` re-exports `decide`, `replay` and `decodeDecisionInputs`; no non-test file imports that barrel. Inside the engine, `decide` calls `decideUnit` (`decide.ts:121,130`) and `resolveEvent` (`decide.ts:106,115`); `replay` calls `resolveEvent` (`replay.ts:42`) and `decideUnit` (`replay.ts:59`).
- **Test callers of `decide`:** `engine/__tests__/fixturesA.ts:293` (inside `run`), `matching.test.ts:89,141`, `decideCombined.test.ts:54,151`. Every other test goes through `run` (`fixturesA.ts:292-296`).
- **Test callers of `replay`:** `fixturesA.ts:305,310`, inside `expectReplays` (from about line 300), which a global `afterEach` (`fixturesA.ts:315`) runs over every proposal queued by `run`. `decodeDecisionInputs` is called at `fixturesA.ts:307`.
- **Specified callers, unbuilt:** the seam "reads the host, decides, and writes" (design:08:648-650); `reevaluate` and `resume` re-decide eligible claims (design:08:299-302, 668); `replay` is a verification promise (`context/specs/.../04-Data-privacy-and-compliance.md:204`) and a test-harness check (`design:S3:435-441`; design:08:1040-1044).

**Propagation (observed and derived).** `decide` and `replay` are synchronous and pure. No `try` or `catch` exists in `src/engine/*.ts`. A throw lands at the call site:
- `run`: no catch, so a `decide` throw fails the `it` body.
- `expectReplays` in `afterEach`: no catch, so a `replay` throw fails the test as a hook error. `reviewCycle5.test.ts:91` (`expect(() => run(i)).not.toThrow()`) covers only `decide`, not the later replay.
- direct `decide(...)` calls in `matching.test.ts` and `decideCombined.test.ts`: no catch.
- no store, background task or seam exists to catch anything (E-M02).

**Errors `decide` and `replay` already throw** (enumerated for authored throws in `src/engine/` and `src/core/`; observed for the reproduced ones):

| Type | Message | Raised from | Reached from |
|---|---|---|---|
| `Error` | `no outcome rule matched: the table is not exhaustive` | `rules.ts:218` | `decideUnit` (`decide.ts:509`), so `decide` and `replay` |
| `Error` | `` no occurrence ${key} in the host read `` | `state.ts:45` (called `state.ts:73`) | `applyChanges`, so `decide` (`decide.ts:123,132`) |
| `Error` | `replay: the stored inputs do not give the decision they were recorded for` | `replay.ts:58` | `replay` |
| `RangeError` | `` not a civil date (YYYY-MM-DD): ${JSON.stringify(value)} `` | `core/civilDate.ts:50` via `dayNumber` (`civilDate.ts:87-90`) and `addDays` (`civilDate.ts:107-109`) | any date arithmetic on claim, host, attempt or binding dates; reproduced on claim dates at `owner.ts:493,558,632` |
| `RangeError` | `` civil date out of range (years 0001..9999): day ${days} `` | `civilDate.ts:94` | `addDays` |
| `RangeError` | `` day count must be a safe integer: ${n} `` | `civilDate.ts:108` | `addDays` |
| `TypeError` / `RangeError` | `bankingCalendar: ${name} must be an array`; `bankingCalendar: <date> is both added and removed`; `banking-day count must be a whole number of at least 1: ${n}`; plus the civil-date `RangeError` for a malformed closure date | `core/bankingCalendar.ts:90,91,107,135` | `envOf` (`decide.ts:59`) and `replay.ts:35`: a malformed `calendar` input throws at `decide`/`replay` entry |
| `TypeError` | e.g. `Cannot read properties of undefined (reading 'identifiers')` | `relate.ts:39,142`; `owner.ts:83,88`; `decide.ts:105` | observed in `gEprobe5`; not authored |

`replay`'s other failure for stored inputs is a return value: `decodeDecisionInputs` returns `null` (`replay.ts:68-82`), and the only caller asserts non-null (`fixturesA.ts:308`). No engine file imports `core/time`, so instant-parsing errors are not reached from the engine. **No caller catches** (enumerated: the five test call sites).

Surprise: no non-test code anywhere handles an engine throw, and no consumer in `src/` exists to do so.

Coverage (E-M03): `grep -rnw "decide|replay|decideUnit|decodeDecisionInputs|unitsOf|resolveEvent|resolveOwner" src`; `grep "from '.*engine'"` over `src`; `grep "decide(|replay(|decodeDecisionInputs("` over `src/engine/__tests__`, `src/testing`, `src/store`; `grep "throw |new Error|RangeError|TypeError|assert"` over `src/engine/*.ts` and `src/core/*.ts`; `grep "try|catch"` over `src/engine/*.ts`. Read: `fixturesA.ts` 268-340, `reviewCycle5.test.ts` 66-95, `core/civilDate.ts`, `core/bankingCalendar.ts` 84-138, `rules.ts` 205-246, `state.ts` 25-75, `engine/index.ts`.

---

## E-M04 · Several interpretations of one event

**Representation.** One `EngineEvent` holds one entry per binding in `interpretations[]`, each with its own claim list (`types.ts:44-50`). Observed: two interpretations can name different bindings of different bills (twin), different bindings of one bill, or the same binding twice. The fixture replicates one claim list across bindings (`fixturesB.ts:240-242`). The design has interpretations per distinct label or template with `bindings[]` plural (design:04:99; design:08:636), so the singular `binding` implies a flattening that is not in `src/`.

**One chosen, or all?** Neither uniformly; it depends on `resolveEvent` (`owner.ts:131-141`). `candidatesOf` makes one candidate per usable interpretation (V1-V3), sorted by (billId, bindingId, revision) (`owner.ts:103`). Each candidate is judged by its own primary claim (`resolveCandidate`, `owner.ts:155-165`, with the statement/past-due fallback at `owner.ts:160-163`). Then:

| Candidates that resolve | Owner | Decided |
|---|---|---|
| exactly one | `single` | only that interpretation's claims, one unit each (key `eventIndex:kind`), or one `eventIndex:owner` unit when several cycles could own it (`decide.ts:76-83`) |
| two or more (even the same bill twice) | `several` | one unit, key `eventIndex:owner`, `claim: null`, `kind` = first of `SEVERAL_PRECEDENCE` among the claims of all interpretations, including non-candidates (`decide.ts:85-88`); facts come from common facts only (`decide.ts:190-199`, `neutralFacts` at `decide.ts:227-241`) |
| none | `none` | one unit as above if any claim has a recognised kind, else no unit |

Observed (`gEprobe`, `gEprobe2`; reach: the listed cases):
- Twin bindings on two bills with `received`/`scheduled` (Q1), `received`/`received` (Q1b), or `received`+`statement`/`scheduled` (Q1c): one proposal each, key `0:owner`, owner `candidates`, `R9.ask`, card `two_bills`, no `create_attempt` or `allocate`. In Q1c the `statement` claim, and in Q1 the `scheduled` claim, get no decision of their own.
- The same binding twice with different claims (P4): one `0:owner` `ask`.
- A suffix rule leaves one candidate (Q2, Q2b, Q2c): that interpretation's claims are decided under `0:received` / `0:statement`. **The ruled-out interpretation's claims are never decided and leave no record** (Q2c: its `received` C-9 appears in no proposal; it stays in `DecisionContext.interpretations`, `decide.ts:975`).
- An unknown binding as the only interpretation (P6): `0:owner`, owner `none`, `R4.unbound`, ignore.

**Claims of one kind in different events** have different keys (`0:received`, `1:received`) and are decided in sequence, each against the state the earlier left (observed P3, Q3, Q3b: the second `received` on the same cycle gives `ask`, card `another_payment_email`). Order is `(KIND_RANK, eventIndex)` (`decide.ts:91-98,107`), so it does not depend on the array order of distinct indexes (Q3b lists index 1 before 0; index 0 decides first). Same kind and same index tie by input order (stable sort). Across events the order is all statements, then past-dues, failed/returned, cancelled, received, scheduled, credit (`owner.ts:68-70`; test `decideCorrections.test.ts:392-400` shows `1:returned` before `0:received`). After an event's first unit is decided, its owner is re-resolved once against the then-current state and cached (`decide.ts:111-117`); units that appear only then are decided last (`decide.ts:126-133`).

**Claims of one kind in different interpretations of one event:**
- Single owner: only the owning interpretation's claims get units. The other interpretations' claims are not decided (Q2c).
- Several or none: not decided per claim. They affect only the `kind` choice, `agrees` (`claims.every(c => c.plainTextAgrees)`, `decide.ts:197,204`) and the card's displayed claim (`decide.ts:676`). They never get their own unit keys.

**Which inputs share a unit key, given this flattening** (derived, observed on the cases above):
1. Same kind twice inside one interpretation of a single-owner event (E-M01.3 (a)).
2. Any two events with the same `eventIndex` (E-M01.3 (b)).
3. Keys of different interpretations of one event do not collide, because only the owning interpretation (single) or one `:owner` unit (several/none) is flattened to units.
4. Under several open cycles an interpretation contributes only its first claim by rank (`:owner`); its other claims never reach a unit.

Disconfirming checks: the engine does not merge same-kind claims before keying (`unitsOf` maps every claim, `decide.ts:79-83`); same-key units of one event are both decided (P1, Q6); twin interpretations never produce per-claim units.

Surprise: with a single owner and a ruled-out second interpretation, the ruled-out claims leave no trace in decisions. In `several` events the decided kind follows the precedence, so a statement claim is never the decided kind when a `received`/`scheduled` is present (Q1c).

Coverage (E-M04): `owner.ts` 1-190, 380-410, 470-560, 618-640; `decide.ts` 75-135, 177-243, 554-566, 664-698, 960-1007; `fixturesB.ts` 225-270; tests `decideOwners.test.ts` (headers), `decideCombined.test.ts` 140-200, `reviewCycle4.test.ts` 1-45, `decideCorrections.test.ts` 360-405. Reproductions: `gEprobe2` (Q1-Q7c), `gEprobe3` (R1-R5), `gEprobe` (P1-P10).

---

## Cross-mission discoveries

1. **Three structures drop claims or events with no signal:** (i) an event whose `eventIndex` repeats; (ii) the claims after the first of a single-owner event with several open cycles (`decide.ts:82`); (iii) the claims of a ruled-out interpretation, or of non-chosen interpretations in `several`/`none` events. A consumer sees only the surviving proposals.
2. **The unit key cannot identify a decided claim when two same-kind claims share an interpretation.** Stored inputs hold the claims plus `claimKind` and no claim index, so `replay` returns the first claim's decision for each (observed mismatch).
3. **Claim date handling is validated by nothing and consumed two ways.** Arithmetic throws `RangeError`; string comparison silently orders or excludes. The same bad date can throw for one kind and be written as a stored `statementDate` for another; which happens depends on kind and on whether an attempt is named.
4. **The only built check on claim data is the store's schema check on stored `Claim`/`Decision` records**, not on the engine input (`records.ts:100-145`, `kernel.ts:347`). The design puts the input check on the seam (C6), which is not in `src/`.
5. **Document versus code differences:** `replay`'s signature differs from design:S3 item 20; the seam's input grouping differs from the engine's event grouping; DD-47's "repeated keys in one interpretation are refused" has no engine counterpart (it is decided instead).

## Partial or `trail cold` missions

None is `trail cold`. Partial pieces:
- **Production event flattening: unresolved.** The conversion from the seam's `interpretations[].claims[].eventIndex` to `EngineEvent[]` is neither in `src/` nor stated in the text read. Would settle it: S6's `src/app/ingest.ts` or a design paragraph stating the grouping.
- **Identity consequences of a shared key: derived, not observed.** Whether two same-key decisions clash or supersede depends on the unbuilt ID derivation (`position`, design:08:303-304). Would settle it: S6's ID code, or a store-level test with two identical subjects.
- **Host-side callers: unresolved.** No host-app code is in these roots; I did not search `context/HOST-REFERENCE.md` for engine callers, since the engine is module-internal by DD-16.
- **Reach limits.** The malformed-date grid is observed for 8 kinds x 7 dates x 2 state setups, not enumerated for all inputs. The `TypeError` cases are observed only for the listed missing-field shapes.
