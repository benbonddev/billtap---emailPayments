(Transcribed verbatim under D-010 from the runtime's saved copy of the worker's returned text; RESULT and FOLLOWUP sections are also saved apart as `dispatch/77-plan2-p2-g2/out/RESULT.md` and `research/FOLLOWUP-p2-g2.md`.)

# HANDBACK: Plan 2 research, Group 2 (M06 to M13)

**Delivery note.** The dispatch asks for `out/REPORT.md`, `out/FOLLOWUP.md`, `out/RESULT.md`. My `Write` call for `out/REPORT.md` was refused by the harness ("Subagents should return findings as text, not write report files"), so I did not write any file under `out/` and did not work around the refusal. The full content of the three files is below, under three headings. Nothing in the roots was changed; `git status --short` of the source root was empty before and after.

===== out/RESULT.md =====
verdict: complete

All eight missions (M06 to M13) are answered against their contracts. Caveats that do not make a mission partial: `claimAmount`, `malformedEvidence`, `repeated_key`, `repeated_event_index` do not exist at the revision (so cannot be called); the parser contract "C6" is not under `context/` (it exists only in the design copy); per-case facts are given as a common block plus role facts rather than one full object per case.

===== out/FOLLOWUP.md =====
Neutral missions found outside the group or not completable from the roots:

1. **(B) Order of every engine input array at its producer.** For each of `DecideInput.events`, `events[].interpretations`, `interpretations[].claims`, `claims[].amounts`, `observation.verdict.verifiedSigners`, `bindings` (views of one binding), `state.reportedFailures`, and the stored `DecisionContext.otherEvents` / `state.*` arrays: find every statement, in the design copy and in `context/`, of which component supplies it and in what order, and what a JSON round trip of `DecisionInputs` preserves. (No producer is built in `src` at the revision.)
2. **(J) Consumers of a decision's identity.** For `DecisionProposal.subject` (`eventKey`) and `inputs`: find every place the design copy says the identity is read after the engine returns (commit identity DD-12, supersede-chain position, `${decisionId}:${local}` renaming, `decodeDecisionInputs`), and what it says happens when two proposals of one `decide` call share a subject.
3. **(J) Specs and design on which amount of a claim is read.** Find every statement in `context/specs/` and the design copy of which amount (by meaning or by position) a received, failed, returned, credit, scheduled or statement claim is matched at and shown at, and the places the design says a claim carries exactly one amount.

===== out/REPORT.md =====

# REPORT: Plan 2 research, Group 2 (M06 to M13)

Supply order, event identity and entry-point purity of the FEAT-001-S3 decision engine.

- Revision read: `f91b06bc17197723cd85dcfa5470a7666c38262e`. Roots read: `/home/claude/billtap---emailpayments-src/src`, `.../context`, `/home/claude/billtap---emailpayments-design`.
- Blind fix researcher. This states what the code produces; it recommends nothing. No web access; nothing described from memory.

## 0. Method and conventions

**Disposable copies (outside the roots).**
- `/tmp/g2m-pristine`: verbatim source copy. `npm run typecheck` exit 0; `npx jest` 34 suites, 744 tests, all pass.
- `/tmp/g2m`: probe copy. Added: `src/engine/__tests__/probeKit.ts`, `src/engine/__tests__/g2/{kit,m08,m09,m09x,m10,m11,m12,m13,m13x}.test.ts`. Existing tests edited only to route calls through probes: `fixturesA.ts` (body of `run`), `displace.test.ts`, `decideCombined.test.ts`, `matching.test.ts`. No engine file changed. There `npx jest` gives 41 suites / 766 tests, 765 pass; the one failure (`scripts/__tests__/check.test.ts:318`, passes in the pristine copy) and one typecheck error (probe file `g2/m11.test.ts:47`) come from the probe files, not the engine.
- Scratch output is under `/tmp/g2m-out/` (not durable); Appendix A gives every literal needed to rebuild each probe.

**Fixture defaults** (`src/engine/__tests__/fixturesA.ts`): bill `bill-A` (`bill()` :79), kind `fixed` unless stated, `lastPaid {10000, 2026-09-04}`, occurrence `bill-A@2026-10-15` due 2026-10-15 with `owedCents` per case (`occ()` :39). Binding `bnd-A1` revision 1, `current true`, `active`, `signingDomains ['acmepower.example']`, `autoLevel auto`, `statementSeen false`, `probation false` (`binding()` :99). Verdict `verified`, signer `{acmepower.example, s1}` (`verified()` :125). Observation `obs-1`, `inbox`. `now.device = now.anchored.at = <email day>T15:00:00.000Z` (`at()` :23, `input()` :267); freshness `{7,fresh}`; empty calendar; zone `America/New_York`. `loc(cents, meaning, locatorId)` (:146) = `{amountCents, currency usd, meaning, source locator, locatorId}`; `claim()` (:176): `identifiers []`, `plainTextAgrees true`, default `dateMeaning` payment (received, failed, returned, credit), statement (statement), scheduled (scheduled); `conf` sets `confirmationNumber`. `interp(bindingId, claims, revision=1)` :186; `ev(eventIndex, ...interps)` :190.

**Reach tags:** observed (I ran it), enumerated (whole set listed by search), derived (followed from code), excluded (searched, not found), unresolved.

**Standard fields.**
- `F0` = `trigger claim, trust verified_accepted, mail inbox, bound true, revision current, uncertain false, agrees true`, plus `owner one` for a single-owner decision. Role facts are listed per case.
- True for every probe call below and not repeated: no thrown error; the whole `DecideInput` serialises identically before and after the call (`JSON.stringify` comparison, blind to non-enumerable properties and to properties holding `undefined`); `decide` on a deep-frozen deep clone threw nothing and returned a result identical to the unfrozen run; each recorded decision was replayed with `replay(verdict, proposal.inputs)` (exceptions per case). Observed for all 102 `probe()` calls.
- Combined-view rows are `side:id:amountCents:paidOn`. `comb0` = before any step; `comb k` = after `applyChanges(state, proposal_k.changes, k-1)` (the order `decide` uses, `decide.ts:123`).
- Proposal fields follow `DecisionProposal` (`engine/types.ts:282-301`); "key" = `subject.eventKey`.

**Common path** (cited once; cases name only decisive branches).
1. `decide` (`engine/decide.ts:100-135`): `envOf` :101, `stateOf` :102.
2. Provisional units, every event in supply order (:105-106): `resolveEvent` (`engine/owner.ts:131-141`) -> `candidatesOf` (`owner.ts:80-105`) -> `resolveCandidate` (:155-165) -> `primaryClaim` (:112-114, first claim by `KIND_RANK`, stable) -> `resolveCandidateFor` (:167-180) -> `resolveStatement` :182 / `resolveReceived` :386 / `resolveScheduled` :553 / `resolveCorrection` :618 / `resolveCredit` :704; `unitsOf` (`decide.ts:75-89`).
3. `provisional.sort(compareUnits)` :107 (`compareUnits` :93-97; `KIND_RANK` `owner.ts:68-70`).
4. Loop :111-125 (units of an `eventIndex` re-resolved once, :113-117; `now.sort(compareUnits)` :119; `decideUnit` :121; `applyChanges` :123); leftovers :127-133.
5. `decideUnit` (:506-532): `refineUnit` :490 -> `factsOf` :177 -> `receivedFacts` :244 / `scheduledFacts` :264 / `statementFacts` :293 / `correctionFacts` :419 / `pastDueFacts` :444 -> `firstMatch` (`rules.ts:216-220`) -> `buildProposal` (`decide.ts:573-633`) -> `ownerResolutionOf` :554 -> `withSigner` :534-546 -> `contextOf` :964-1005.

---

## M06 · identifiers and input shapes (C and B)

### Identifiers

| Name | Status | Where | Signature / shape |
|---|---|---|---|
| `decide` | exists as named | `engine/decide.ts:100`; `index.ts:19` | `decide(input: DecideInput): DecisionProposal[]` |
| `replay` | exists as named | `engine/replay.ts:24`; `index.ts:26` | `replay(verdict: Verdict, inputs: DecisionInputs): Replayed`, `Replayed = {outcome, ruleId, facts}` (:14-18). It takes no event key and no `DecisionSubject`. |
| `displace` | exists | `engine/displace.ts:49`; `index.ts:24` | `displace(input: DisplaceInput): DisplacementPlan` (`DisplaceInput` :9-18, plan `{proposals, moves}` :36-39) |
| `applyChanges` | exists | `engine/state.ts:49`; `index.ts:22` | `applyChanges(state: EngineState, changes: readonly Change[], proposal: number): EngineState` |
| `run()` helper | exists | `engine/__tests__/fixturesA.ts:292-296` | `run(i: DecideInput): DecisionProposal[]`; calls `decide(i)`, queues `{input, proposals}` for a post-test replay check (:288-290, `expectReplays` :299). `matching.test.ts` and `decideCombined.test.ts` define their own local `run`; `combined.test.ts` has an unrelated local `run`. |
| `combinedOf` | exists | `engine/combine.ts:385` (not in `index.ts`; `index.ts:21` exports `combineCycle`, defined `combine.ts:267`) | `combinedOf(key: OccurrenceKey, state: EngineState): CombinedCycle \| undefined` |
| `claimAmount` | **absent** | no hit in `src`, `context`, design copy, or `git log --all -S claimAmount -- src context` | n/a |
| `amountFields` | exists, private | `decide.ts:658-661` | `(claim: ClaimView): {amountCents?: Cents; paidOn?: string}`; amount = `anyAmount(claim)?.amountCents`; `paidOn` = `claim.effectiveDate` |
| `withSigner` | exists, private | `decide.ts:534-546` | `(p, single, unit, env): DecisionProposal`; sets `acceptedSigner`, `templateDigest`, `ownerLocator` |
| `statementAmount` | exists, private | `decide.ts:280-286` | `(claim: ClaimView, bill: HostBill): Claim['amounts'][number] \| undefined` |
| `unitsOf` | exists, exported from `decide.ts` only | `decide.ts:75-89`; used `replay.ts:8,42` | `(event: EngineEvent, owner: EventOwner): Unit[]` |
| `compareUnits` | exists, private | `decide.ts:93-97` (`unitRank` :91) | `(a: Unit, b: Unit): number` = `KIND_RANK` difference, then `eventIndex` difference (numeric subtraction) |
| `malformedEvidence` | **absent** | same searches | n/a |
| `repeated_key`, `repeated_event_index` | **absent** | same searches | n/a |
| `malformed_evidence` | absent from `src` and `context`; **design copy only** | `FEAT-001-design-08_HANDOFF.md:641` | string in the evidence seam's answer `{ kind: 'ignored', reason: 'malformed_evidence' }` "when one interpretation repeats a key" (C6, `src/app/ingest.ts`, which does not exist: `src/app/` holds only `types.ts`) |
| `otherEvents` | exists | type `types.ts:273`; built `decide.ts:983-986`; read `replay.ts:38`; required-key list `replay.ts:74` | the email's other events, kept to interpretations whose binding belongs to a candidate bill |
| `acceptedSigner` | exists | `types.ts:292`; set `decide.ts:537-538`; computed `relate.ts:22-26`; stored `records/records.ts:148` | domain of the first verdict signer the selected view accepts |
| `eventIndex` | exists | `types.ts:45`, `types.ts:261`, `records/records.ts:101` | `number` (`int` in the record) |
| decision key | exists as `eventKey` | `DecisionSubject` `types.ts:243-245`: `{kind:'claim', eventKey, observationId}` or `{kind:'cycle', occurrence, prompt:'displaced_payment', attemptId}`; built `decide.ts:83` and `:88` as `` `${eventIndex}:${kind}` `` or `` `${eventIndex}:owner` ``; recorded `decide.ts:509-511` | no other identifier on a `DecisionProposal`. The design's decision ID (HANDOFF.md:299-304: `sha256Hex(stableStringify({salt, subject, position}))`, records `${decisionId}:${localIndex}`) is specified, not built. |
| provisional ids `@N:M` | exists | `state.ts:11-13` `provisionalId(proposal, local)` = `` `@${proposal}:${local}` ``; `state.ts:15-18` `refTo` maps `/^@(\d+):(\d+)$/` to `{proposal: N, local: M}`, anything else to `{id}`; `state.ts:20-22` `refId` | `N` = index of the proposal in the `decide` call (`decide.ts:123`), `M` = the change's `local`; comment :10 says S6 renames to `${decisionId}:${local}` |

### Shapes

- **Event** (`types.ts:44-50`): `{eventIndex: number; interpretations: readonly {binding: {bindingId: string; revision: number}; claims: readonly ClaimView[]}[]}`. Producers: tests only (`fixturesA.ts:186-192`, `fixturesB.ts`). Readers: `decide.ts:105,113-116`, `owner.ts:80-105`, `replay.ts:38-42`.
- **Interpretation**: the element type above; resolved to a binding view at `owner.ts:88-89`.
- **Claim** (`records/records.ts:100-110`): `id, observationId, eventIndex: int, eventKey: str, interpretation: {bindingId, revision}, kind, amounts[], effectiveDate, dateMeaning, identifiers[], confirmationNumber?, scheduleId?, plainTextAgrees, attemptId?`. `kind` in `scheduled, received, failed, returned, cancelled, past_due, credit, statement`. The engine reads `ClaimView = Pick<Claim, 'kind'|'amounts'|'effectiveDate'|'dateMeaning'|'identifiers'|'confirmationNumber'|'scheduleId'|'plainTextAgrees'>` (`types.ts:39-42`): no `id`, `eventKey`, `eventIndex`. `dateMeaning` in `payment, scheduled, statement, due, sent`; identifier meaning in `biller_account, funding, processor_customer, unknown`.
- **Claim amount fields** (`records.ts:102-106`): one array `amounts` of `{amountCents?, currency 'usd'|'unsupported', meaning 'paid'|'due'|'statement_balance'|'minimum_due'|'balance'|'past_due'|'scheduled'|'credit', source 'locator'|'template'|'generic', locatorId?, templateDigest?}`. Due, paid, balance, statement_balance, credit and minimum_due are entries of that one array distinguished by `meaning`; any number of entries of any meaning are accepted. No validation of `amounts` or of event shape exists in the engine: its three `throw` sites are `replay.ts:58`, `rules.ts:218`, `state.ts:45` (observed/enumerated by `grep -rn "throw "`).
- **Binding and `current` view** (`types.ts:15-36`): `bindingId, billId, accountId, revision, current, status 'active'|'broken'|'paused', senderDomain, signingDomains[], accountSuffix?, amountLocator?, statementLabel?, autoBasis?, directoryEntryId?, statementSeen, probation, autoLevel 'ask'|'auto', demotedCyclesLeft 0|1|2, assumeAutopay, rangeIsWholeBill`. `DecideInput.bindings` is a flat array of views; nothing checks uniqueness of `(bindingId, revision)` or of `current`. Producers: tests only.
- **Signer**: `Verdict.verifiedSigners: {domain, selector}[]` (`records.ts:56`) inside `observation.verdict` (`types.ts:93`); a binding accepts by lower-cased `signingDomains` membership (`relate.ts:15-26`).
- **Stored context `replay` reads** (`DecisionInputs {version 1, facts, context}` `types.ts:253-258`; `DecisionContext` :260-280): `eventIndex, kind 'claim', interpretations, claimKind (Claim['kind']|null), unitOwner ({kind 'single', bindingId, revision} | {kind 'several'|'none'}), observation {id, location, setAside, sentAt?}, otherEvents, copyOf, freshness, calendar, homeZone, now, state`. `replay.ts:74` lists 13 required keys; `decodeDecisionInputs` (:67-82) also requires `version 1`, facts in the domains, the seven state arrays (`bindings, host, cycles, attempts, allocations, overlays, pending`) and optional `reportedFailures`. Built by `contextOf` (`decide.ts:964-1005`): `state` holds only the candidate bills' records; `otherEvents` drops every event whose `eventIndex` equals this one's (:984).
- **Array fields.** `decide` input: `bindings[]` (`signingDomains[]`), `host[]` (`HostBill`, `ports/host.ts:34-58`, with `occurrences[]` (:6-33) -> `payments[]`, `replaces[]`), `cycles[]`, `attempts[]` (`evidenceIds[]`), `allocations[]`, `overlays[]` (`evidenceIds[]`), `pending[]`, optional `reportedFailures[]` (claim with `amounts[]`, `identifiers[]`), `events[]` -> `interpretations[]` -> `claims[]` -> `amounts[]`, `identifiers[]`, `observation.verdict.reasonCodes[]`, `verifiedSigners[]`, `calendar.closuresAdded[]`, `closuresRemoved[]`. `replay` inputs: verdict arrays plus `context.interpretations[]`/`claims[]`/`amounts[]`/`identifiers[]`, `otherEvents[]` (same nesting), `calendar.*[]`, `state.*[]`. `displace` input (`displace.ts:9-18`): `cycles[]`, `allocations[]`, `attempts[]`, `watchRead[]` (`HostBill[]`).

### Who imports an engine entry point outside `src/engine/`: none (enumerated)
Searches (source root): (1) `grep -rnE "from ['\"][^'\"]*engine[^'\"]*['\"]|require\([^)]*engine|import\([^)]*engine" src`, minus `src/engine/`: no match. (2) Identifiers `decide|replay|displace|applyChanges|combinedOf|combineCycle` over `src` minus `src/engine/`: one comment word, `src/core/bankingCalendar.ts:26`; no import. (3) Every ts/js/mjs/cjs/tsx file outside `node_modules` naming `src/engine|../engine|./engine`: `src/engine/types.ts`, `src/engine/__tests__/oracle.ts` (inside the engine) and `scripts/__tests__/check.test.ts` (path strings used as guard fixtures). (4) `src/` holds `app` (only `types.ts`, declarations; its header says the application layer "is S6's"), `core`, `engine`, `ports`, `records`, `store`, `testing`; no `src/index.ts`.
Specified vs built vs available: the design names the evidence seam (C6) and S6 as callers (specified, HANDOFF.md:628-649); the engine is built; no consumer reaches it except tests (available: tests only). `context/CONTRACTS.md` (164 lines) has sections for toolchain (:9), guard (:26), C1 (:46), C2 (:101), C3 (:120) only; no C4, C5, C6.

**Coverage.** Files read: engine `types, decide, owner, relate, state, replay, displace, facts, index, rules, combine`; `records/records.ts`; `ports/host.ts`; `app/types.ts`; `fixturesA.ts`; `context/CONTRACTS.md` headings; design `HANDOFF.md` (:190-198, 299-306, 428-438, 622-649), `DECISIONS.md:176`. Searches: the four import searches; per-identifier greps (17 names) over `src`, `context`, design; `git log --all -S<name> -- src context` for the four absent names (empty). **Surprise:** `malformed_evidence` exists only as a design string, and nothing in the engine validates event shape.

---

## M07 · the suite's `run()` inputs under permutation (A)

**Answer (observed, enumerated): no permutation of any array of any existing suite call changes any compared field or any replay result.**

- **Calls found (enumerated).** `run` = `fixturesA.ts:292`. Static call sites in files that import it: 187 across 21 test files (regex `(?<![\w.])run\(` over `src/engine/__tests__/*.ts` for files whose `./fixturesA` import lists `run`). Executed in the jest suite: 241 `run` calls (decideCorrections 17, decideOutcomes 44, decideOwners 14, decideStatements 12, reviewCycle1 15, 2 11, 3 6, 4 6, 5 5, 6 9, 7 10, 8 5, 9 11, 10 4, 11 5, 12 5, 13 8, 14 10, 15 6, 16 18, 17 20) plus 64 executions of direct `decide(` through file-local helpers (decideCombined 26, matching 38) = 305 calls, 328 baseline decisions. `combined.test.ts`, `displace.test.ts`, `outcomeTable.test.ts` make no `decide` call.
- **Scheme (fixed, recorded).** Baseline = run on a JSON deep clone. Arrays = every JSON array at any depth, named by key path with indexes folded (e.g. `$.events[].interpretations[].claims[].amounts[]`). Classes = arrays with length >= 2 in that input (69 calls have none, 118 have 1, 54 have 2, 43 have 3, 18 have 4, 3 have 5). Ops: `rev` (reverse) and `rot` (rotate left by one: `[a0,a1,...] -> [a1,...,a0]`; for length 2 `rev` and `rot` coincide). Variants per call: for each op, one variant per class (every array of that class at every position, inner arrays permuted first) and one `ALL` variant (every array): 2(k+1) variants, 1494 in total.
- **Comparison.** Per proposal: the whole proposal minus `inputs`, plus `inputs.facts` (so `outcome, ruleId, result, reasons, owner, candidates, acceptedSigner, ownerLocator, templateDigest, changes, effects, cards, billId, occurrence, subject, facts`), as an ordered list, key-sorted JSON, strict equality ("identical"). Looser classes computed only if strict failed: `ids_only` (`@N:M` and `proposal` numbers masked), `nested_list_order_only`, `proposal_order_only`, `value`. `inputs.context` compared separately (it echoes the supplied arrays). Replay: each permuted run's proposals replayed and compared with the baseline's replay (outcome, ruleId, facts; ids and list order normalised) and against the recorded outcome and rule. Stored-context step: for each baseline decision, each array of length >= 2 in its stored `inputs` (and `ALL`) permuted with `rev`/`rot` and replayed.
- **Results.** 1494/1494 variants strictly identical in the compared fields; none `ids_only`, `proposal_order_only` or `value`; none threw. `inputs.context` differed in 1332 variants, only as `nested_list_order_only` (it carries the permuted arrays). Replay of the permuted runs matched the baseline replay and the recorded outcome and rule in all 1494. Stored-context permutations: 1472 (233 calls), all strictly identical to the baseline replay and all matching the recorded outcome and rule.
- **Which arrays the suite varies (calls where the class has >= 2 elements, enumerated).** `$.host[].occurrences[]` 209; `$.cycles[]` 73; `$.allocations[]` 27; `$.attempts[]` 23; `$.bindings[]` 21; `$.host[]` 19; `$.events[].interpretations[]` 18; `$.events[].interpretations[].claims[]` 18; `$.host[].occurrences[].payments[]` 13; `$.events[].interpretations[].claims[].amounts[]` 8; `$.events[]` 6; `$.attempts[].evidenceIds[]` 5; `$.events[].interpretations[].claims[].identifiers[]` 1; `$.overlays[]` 1. **Never** >= 2 elements in the suite: `observation.verdict.verifiedSigners[]`, `reportedFailures[]`, duplicate views of one `(bindingId, revision)`. In stored contexts, `$.context.otherEvents[]` is never >= 2 long (stored-context classes permuted: `ALL` 506, `state.host[].occurrences[]` 446, `state.cycles[]` 170, `interpretations[].claims[]` 70, `state.allocations[]` 56, `state.attempts[]` 48, `state.bindings[]` 42, `interpretations[]` 36, `state.host[]` 36, `...payments[]` 26, `evidenceIds[]` 16, `amounts[]` 16, `identifiers[]` 2, `state.overlays[]` 2).
- **Same harness on the constructed inputs of M08 to M13** (98 calls, 450 variants: 234 identical, 194 value, 22 proposal_order_only). Arrays whose reordering changed the result, and the fields that differ: `claims[].amounts[]` (3b, 3d, 3e: card amount; 3c: outcome, owner, changes, effects; 3d: expected amount and `ownerLocator`); `interpretations[].claims[]` (3f: `endedOn`, role, key; 8a: card amount, and outcome/rule/changes in the owed-10000 and accepted-payment cases); `interpretations[]` (8c ii-c: card amount); `observation.verdict.verifiedSigners[]` (3g: `acceptedSigner`); `bindings[]` with duplicate views (3g, 3h-extra2: outcome, cards, changes, bill, owner); `reportedFailures[]` (3h-extra: outcome, rule, relation, card); `events[]` (3h: outcome and rule of the receipt; 8b and 8c-iii: number of proposals and card amount).

**Coverage.** Probe copy run of the full suite through `probeRun` (`probeKit.ts`), outputs `m07.suite.jsonl`; grep for call sites. **Surprise:** the suite as written never reorders the arrays that the constructed cases below show to matter.

---

## M08 · claims carrying more than one amount (A)

### How the engine chooses among a claim's amount fields
- `amountOf(claim, meanings)` (`relate.ts:141-143`) returns the first array element whose `meaning` is any of the listed meanings (not priority by list position), `currency 'usd'`, `amountCents` defined. `anyAmount(claim)` (`relate.ts:156-158`) returns the first usable element of any meaning. Both depend on array order whenever two elements qualify.
- **Every site that chooses an amount** (enumerated by `grep -rn "amountOf\|anyAmount\|\.amounts\|amountFields\|statementAmount" engine records ports`):

| Site | Rule |
|---|---|
| `decide.ts:245-246` (receivedFacts) | `paid = amountOf(['paid'])`; `amount = paid ?? anyAmount`; `amount` only feeds `sourceOf` (:164); `paid` fact = a paid amount exists; `match` uses `paid?.amountCents` (:259) |
| `decide.ts:265` (scheduledFacts) | `amountOf(['scheduled']) ?? anyAmount`; feeds `sourceOf` and `holdMoney` |
| `decide.ts:280-286` `statementAmount` | target `minimum_due`: `amountOf(['minimum_due']) ?? amountOf(['statement_balance','due'])`; target `statement_balance`: `amountOf(['statement_balance']) ?? amountOf(['due'])`; no target: `statement_balance ?? due ?? minimum_due`. Used :295 (facts) and :872 (changes) |
| `decide.ts:299` | no chosen amount but any non-`past_due` amount present: facts `amount 'generic'` |
| `decide.ts:446`, `:936`; `:907` | `amountOf(['past_due'])?.amountCents ?? 0`; zero-past-due test `find(meaning past_due && amountCents 0 && usd)` |
| `decide.ts:541-544` (`withSigner`) | meaning by claim kind (received `paid`, scheduled `scheduled`, credit `credit`, other none): `amountOf([meaning]) ?? anyAmount` -> `ownerLocator` (locator id or template digest) and `templateDigest` |
| `decide.ts:610,619,658-660,677,763` | every card amount: `anyAmount(claim)` via `amountFields` (first usable amount of any meaning) |
| `decide.ts:713` (autoChanges) | `amountOf(['paid'])?.amountCents ?? anyAmount?.amountCents ?? 0` -> `create_attempt` amount |
| `decide.ts:808` (askCard) | `amountOf(['paid'])` for `card_below_balance` |
| `decide.ts:829` (scheduledChanges) | `amountOf(['scheduled'])?.amountCents ?? anyAmount?.amountCents` |
| `decide.ts:872-873` (statementChanges) | `statementAmount`; `amountOf(['minimum_due'])` |
| `owner.ts:282-283` `namesScheduled` | correction side `anyAmount`; scheduled side `amountOf(['scheduled']) ?? anyAmount` |
| `owner.ts:296-297` `namesReceived` | correction side `anyAmount`; receipt side `amountOf(['paid'])` only |
| `owner.ts:388` `resolveReceived` | `amountOf(['paid'])` only |
| `owner.ts:470` | reported failure side `anyAmount(f)` compared with the receipt's paid amount |
| `owner.ts:557` `resolveScheduled` | `amountOf(['scheduled']) ?? anyAmount` |
| `owner.ts:631` `resolveCorrection` | `anyAmount(claim)` (failed, returned, cancelled) |
| `owner.ts:705` `resolveCredit` | `amountOf(['credit']) ?? anyAmount` |

Spec contrast (documents, not code): `context/specs/BillTap-Email-Payment-Detection/02-Detection-and-trust.md:237` says a received claim takes its amount only from a paid amount; `:239` says one email yields one payment claim; the design Claim row (HANDOFF.md:195) says a payment claim carries exactly one paid, scheduled, failed or credit amount. The code accepts any list (above).

### C18-3b: receipt, `[due 9999 (loc-due), paid 4000 (loc-paid)]` and reverse (observed)
Chosen: bill fixed, owed 9999, claim received dated 2026-10-06 with `conf C-1`, now 10-06. Payments on record: P0 none; P1 attempt `att-1` reported accepted $40 dated 10-06 with allocation `al-1` on OCT; P2 `att-1` $99.99 (9999) dated 10-06; P3 user entry `p-user` $40 paidOn 10-05 intent partial (host occurrence payment). In every row, matched at 4000 (paid by meaning: `owner.ts:388`, `decide.ts:259`) in both orders.

| Record | Result (same in both orders unless noted) |
|---|---|
| P0 | key `0:received`, `ask` / `R9.ask` asked; owner `{owner, bnd-A1 r1, OCT, early false}`; facts F0+owner one, role received, relation new, source label, paid true, match **below**, history true, demoted false; no payment matched; no changes; card `partial` (actions `record_partial, whole_bill`, medium, verified, paidOn 10-06) with **amountCents 9999 for `[due,paid]` and 4000 for `[paid,due]`**; `ownerLocator loc-paid` both; signer acmepower.example; comb0 = comb1: owed 9999, remaining 9999, settled false, basis billtap, no rows |
| P1 | `auto` / `R9.same_payment` applied; owner `existing_attempt att-1`; relation same_payment, match below; change `attach_evidence {att-1, obs-1, confirmationNumber C-1}`; effect `payment_confirmed/silent`; no card; comb0 = comb1: remaining 5999, row `email:att-1:4000:2026-10-06`; after: `att-1.evidenceIds [obs-0, obs-1]`, confirmation C-1 |
| P2 | `ask` / `R9.ask`; owner `owner`; relation other_accepted, match above; matched to `att-1`; card `another_payment_email` (`same_payment, separate_payment`, attempts `[att-1]`) with **amountCents 9999 / 4000 by order**; comb0 = comb1: remaining 0, settled true, row `email:att-1:9999:2026-10-06` |
| P3 | `auto` / `R9.user_payment` applied; relation user_payment_same; matched to entry `p-user`; change `put_overlay {local 0, bill-A, p-user, confirmed, evidenceIds [obs-1]}` (id `@0:0`); effect `payment_confirmed/silent`; comb0 = comb1: remaining 5999, row `billtap:p-user:4000:2026-10-05` |

Branches: `resolveReceived` step 5 (`owner.ts:516-532`) for P0; step 2 same-payment (:444-462) for P1; `heldPayment` (`owner.ts:348-361`) for P2; step 4 user entries (:480-513) for P3; card kind `partial` at `decide.ts:806-815` with `...amountFields` (:763); `withSigner` :541 picks paid for the locator.

### C18-3c: failure / return, `[balance 20000 (loc-balance), paid 10000 (loc-paid)]` and reverse (observed)
Chosen: owed 10000; `att-1` reported accepted dated 10-01, amount 10000 (att100) or 20000 (att200), allocation `al-1` on OCT; claim kind `failed` or `returned` dated 10-08; now 10-08. comb0: remaining 0, settled true, row `email:att-1:<amount>:2026-10-01`. Amount used to link: `anyAmount` = first element (`owner.ts:631`), compared with attempt amounts at `owner.ts:642-657`.

| Attempt | Order | Result (kind failed and returned identical, role field differs) |
|---|---|---|
| att100 | `[balance, paid]` | amount 20000 matches nothing: `reconcile` / `R6.failed.reconcile` asked, link none, owner `owner`; facts role failed/returned, probation false, link none, cycle closed, coverage uncovered, target accepted, dateKnown true, ended false; card `which_payment_failed` (`didnt_go_through, reject`, attempts `[att-1]`) **amountCents 20000**; effect `payment_needs_review/medium`; no changes; `ownerLocator loc-balance`; comb unchanged (remaining 0) |
| att100 | `[paid, balance]` | amount 10000 = `att-1`: `reopen` / `R6.failed.reopen` applied, link one, owner `existing_attempt att-1`; changes `set_attempt_status {att-1, failed, endedOn 2026-10-08, obs-1}` and `reverse_allocation {al-1, at 2026-10-08T15:00:00.000Z}`; effect `payment_reopened/high`; `ownerLocator loc-paid`; comb1: remaining 10000, settled false, no rows; after: `att-1.lifecycle failed, endedOn 10-08` |
| att200 | `[balance, paid]` | 20000 = `att-1`: reopen as above, `ownerLocator loc-balance`; comb1 remaining 10000 |
| att200 | `[paid, balance]` | 10000 matches nothing: reconcile, card amount **10000**, `ownerLocator loc-paid`, comb unchanged (remaining 0, row `email:att-1:20000`) |

So the outcome and rule, the changes, the cycle's money, the card amount and the recorded locator all depend on field order. Branches: `resolveCorrection` (`owner.ts:618-702`) `linked.length + entries.length === 1` -> link one (:687-696), else fall to home cycle link none (:699-701); `correctionFacts` (`decide.ts:419-441`); rules `R6.failed.reopen` (`rules.ts:105-106`) and `R6.failed.reconcile` (:113); reconcile card `decide.ts:607-615`; reopen `correctionOutcome` :953.

### C18-3d: statement `[due 25000 (loc-due), statement_balance 50000 (loc-sb)]` and reverse (observed)
Chosen: bill kind `varies`, due 2026-10-25 (key `bill-A@2026-10-25`), owed 50000, claim statement dated 10-01 (`dateMeaning statement`), now 10-01, no minimum_due amount; targets `minimum_due`, `statement_balance`, and unset. Result for all six: key `0:statement`, `statement` / `R7.statement` applied; facts role statement, templateBinding false, stampFresh true, amount `qualifying`; changes `apply_statement {OCT25, statementDate 2026-10-01, expected {amountCents X, basis 'statement'}}` and `update_binding {bnd-A1, statementSeen true}`; comb0 owed 50000 basis billtap, comb1 owed X remaining X, settled false, **basis expected**, no rows; `after.cycles[OCT25].expected = {X, statement}`.

| Target | `[due, sb]` expected X / `ownerLocator` | `[sb, due]` expected X / `ownerLocator` |
|---|---|---|
| minimum_due | **25000** / loc-due | **50000** / loc-sb |
| statement_balance | 50000 / **loc-due** | 50000 / loc-sb |
| unset | 50000 / **loc-due** | 50000 / loc-sb |

With target `minimum_due` and no minimum amount, `statementAmount` (:281) falls to `amountOf(['statement_balance','due'])`, the first of those two in array order, so X is order dependent; `basis` stays `statement` (`decide.ts:888-889`, because the chosen meaning is not `minimum_due`) and no `minimumDueCents` is set. In the other rows X is order independent but `ownerLocator` (`withSigner`, `decide.ts:541-544`, which has no statement case and uses `anyAmount`) names the first element's locator, which for `[due, sb]` is not the locator of the amount used for X.

### C18-3e: credit `[paid X 7000 (loc-paid), credit Y 10000 (loc-credit)]` and reverse (observed)
Chosen: owed 10000; `att-1` accepted dated 10-01 with allocation: attY (10000) or attX (7000); claim credit dated 10-06.
- attY: both orders `ask` / `R4.credit.ask` asked, owner `existing_attempt att-1`, facts role credit, matchesPayment true; card `refund_matches` (`still_paid, not_paid`, attempts `[att-1]`) **amountCents 7000 for `[paid,credit]`, 10000 for `[credit,paid]`**; no changes; `ownerLocator loc-credit` both; comb unchanged (remaining 0, row `email:att-1:10000`).
- attX: both orders `ignore` / `R4.credit.ignore`, owner `owner`, matchesPayment false (matched at Y=10000 by meaning, `owner.ts:705`; the paid X is never consulted); no card; comb remaining 3000 (row `email:att-1:7000`), unchanged.

### C18-3l: receipt carrying only `due 10000 (loc-due)` (observed)
Chosen: owed 10000, `conf C-1` (also one run without conf). P0 no payment: `ask` / `R9.ask`; facts relation new, source label, **paid false, match no_basis** (`relate.ts:164`); card `ask` (`record, whole_bill, record_partial, reject`, reason `whole_bill_prefilled`) **amountCents 10000** from `anyAmount`; `ownerLocator loc-due`; no changes; comb unchanged (owed 10000). P1 with `att-1` $100 accepted dated 10-06: `ask`, relation other_accepted (`resolveReceived` step 5 -> `heldPayment`), card `another_payment_email` amount 10000, comb remaining 0. A due amount never supplies a matched amount (`owner.ts:388`) but does supply the card amount and the locator.

**Coverage.** `grep` of the amount identifiers over engine/records/ports; read of every site above; 24 probe calls (3b 8, 3c 8, 3d 6, 3e 4, 3l 3 = 29 calls) each in both orders, each frozen, replayed (all 29 replays match recorded). **Surprise:** a card of kind `partial` for an owed amount of 9999 shows $99.99 when the due amount is listed first, while the match used $40.00.

---

## M09 · order in which units of one call are decided (A)

**Trace.** Ordering key = `KIND_RANK` (statement 0, past_due 1, failed 2, returned 2, cancelled 3, received 4, scheduled 5, credit 6; `owner.ts:68-70`), then `event.eventIndex`; both compared by numeric subtraction (`decide.ts:91-97`; `eventIndex: number` `types.ts:45`). `Array.prototype.sort` is stable (Node >= 22, `package.json:7-9`), so ties keep their pre-sort order: within an event the order is the order of the claims inside the candidate (`unitsOf` sorts a copy of `cand.claims` by `KIND_RANK`, `decide.ts:79-83`), across events the provisional list is built in supply order (:105-106) and re-sorted by (rank, `eventIndex`). Same-rank claims of one event therefore decide in claim-array order; same-rank claims of different events decide by `eventIndex` regardless of supply order. After the first unit of an event is reached, all its still-undecided units of that kind are decided together (`now`, :118-124).

### C18-3f (observed). Payment `att-1` $100 reported accepted dated 10-06 + allocation `al-1`; owed 10000; failed claim dated 10-12 and returned claim dated 10-14, each `[paid 10000 (loc-paid)]`; now 10-14.
comb0 (all variants): remaining 0, settled true, row `email:att-1:10000:2026-10-06`.

| Variant | Decided order | 1st proposal | 2nd proposal | `att-1` after | allocation after |
|---|---|---|---|---|---|
| one interpretation `[failed, returned]` | `0:failed`, `0:returned` | `reopen`/`R6.failed.reopen` applied; link one; owner `existing_attempt att-1`; changes `set_attempt_status {failed, endedOn 2026-10-12, obs-1}`, `reverse_allocation {al-1, at 2026-10-14T15:00:00.000Z}`; effect `payment_reopened/high` | `ignore`/`R6.already_ended` applied; link one, cycle open, ended true; change `attach_evidence {att-1, obs-1}` | lifecycle failed, **endedOn 2026-10-12**, evidenceIds `[obs-0, obs-1]` | `al-1.reversedAt 2026-10-14T15:00:00.000Z` |
| one interpretation `[returned, failed]` | `0:returned`, `0:failed` | same reopen, role returned, **endedOn 2026-10-14** | same ignore, role failed | **endedOn 2026-10-14** | same |
| two events, ev0 failed, ev1 returned (supply `[ev0, ev1]` or `[ev1, ev0]`) | `0:failed`, `1:returned` in both supply orders | reopen, endedOn 10-12 | ignore `R6.already_ended` | endedOn 10-12 | same |
| two events, ev0 returned, ev1 failed | `0:returned`, `1:failed` | reopen, endedOn 10-14 | ignore | endedOn 10-14 | same |

comb1 = comb2 in every variant: remaining 10000, settled false, no rows. Replays all match. The date-earlier claim is not decided first; the first-listed (or lower `eventIndex`) one is, and its date becomes the recorded `endedOn`.

### C18-3i (observed). Index and revision ordering
- **eventIndex 9 and 10** (and separately 2 and 10): two received events, index a `[paid 10000]` `conf C-a`, index b `[paid 4000]` `conf C-b`, owed 10000, both rank 4. Both supply orders decide `9:received` then `10:received` (and `2:received` then `10:received`): compared as **numbers**. First: `auto`/`R9.auto` applied (`create_attempt {local 0, 10000, 10-06, conf C-9}`, `allocate {local 1, attempt {local 0}, OCT, 10000}`, card `payment_row`); second: `ask`/`R9.ask`, relation other_accepted, card `another_payment_email` amountCents 4000, attempts `[{proposal 0, local 0}]`. comb0: remaining 10000 no rows; comb1 = comb2: remaining 0, settled true, row `email:@0:0:10000:2026-10-06`; after: attempt id `@0:0`, allocation `@0:1`; no `endedOn`.
- **Binding revisions 9 and 10** (views `r9 {current false}`, `r10 {current true}`):
  - Event 0 with two interpretations naming r9 and r10 (each `[paid 10000]`), views `[9,10]` or `[10,9]`, interpretations `[9,10]`, `[10,9]` or crossed (3 supply combinations): one decision `0:owner`, `ask`/`R9.ask`, owner kind `candidates` with options `[{bnd-A1 r9, OCT}, {bnd-A1 r10, OCT}]` in **all three** (candidates sorted by `a.view.revision - b.view.revision`, `owner.ts:103`, numeric); facts owner several, source generic, match no_basis, history false; card `two_bills` (`pick, reject`, billIds `[bill-A]`, occurrences `[OCT, OCT]`, amount 10000); proposal `candidates` equal to the options; no changes.
  - Single interpretation naming r9, views `[9,10]` or `[10,9]`: `ignore`/`R4.earlier_sender`, facts revision earlier, match equal (`earlier` computed at `owner.ts:94`: `interp.binding.revision < view.revision`, numeric).
  - Failed claim (dated 10-08) via an r9 interpretation, `att-1` (10000, bindingRevision 9, dated 10-01) + allocation: `reopen`/`R6.failed.reopen`, facts revision earlier, link one.
- **String comparison elsewhere (observed, extra probes 3i-x):** `cmp` (`owner.ts:107-109`) is `<`/`>` on strings and orders `billId` and `bindingId` in the candidate sort (:103) and attempt ids/dates in `billAttempts` (:381-384): bills `bill-9`/`bill-10` with bindings `bnd-9`/`bnd-10` in one event give options order `bnd-10` then `bnd-9` in both interpretation orders; two tied attempts `att-9`/`att-10` give card attempts `[att-10, att-9]` in both supply orders. Only `eventIndex` and `revision` are compared numerically.

### C18-3m (observed). Two received events, same email: index 0 dated 10-06 `conf C-1`, index 1 dated 10-05 `conf C-2`, each `[paid 10000]`, owed 10000, now 10-06.
Both supply orders: decided `0:received`, `1:received`. First: `auto`/`R9.auto`, `create_attempt {10000, 2026-10-06, C-1}`, `allocate`; second: `ask`/`R9.ask`, relation other_accepted, match above, card `another_payment_email` (attempts `[{proposal 0, local 0}]`, amount 10000, paidOn **2026-10-05**). comb1 = comb2: remaining 0, settled true, row `email:@0:0:10000:2026-10-06`. The index decides; the date and supply order do not. No payment has `endedOn`. Replays match.

**Coverage.** `decide.ts:75-135`, `owner.ts:68-113,381-384`; 27 probe calls. **Surprise:** in 3f the recorded `endedOn` is the date of whichever claim is first in claim-array order.

---

## M10 · duplicate binding views and several verified signers (A)

**Selection (observed + derived).** View: for each interpretation, `state.bindings.find(b => b.bindingId === binding.bindingId && b.revision === binding.revision)`, else `find(... && b.current)` (`owner.ts:88-89`): the **first** array match; later duplicates are never read. Signer: `acceptedSignerOf` returns `verdict.verifiedSigners.find(s => accepted.has(s.domain.toLowerCase()))?.domain` (`relate.ts:22-26`): the **first verdict signer** (in verdict order) the selected view accepts, independent of the view's `signingDomains` order. Trust uses `acceptSigner` (`relate.ts:15-19`, `.some`) through `trustOf` (`decide.ts:140-146`, `views.every`), order independent.
**Other sites that select among bindings or signers (enumerated by `grep -rn "bindings\b\|verifiedSigners\|acceptSigner\|acceptedSigner\|signingDomains" engine records ports`):** `owner.ts:99` (`some`, existence only), `owner.ts:103` (candidate sort), `decide.ts:967-969,994` (`contextOf` keeps views of candidate bills in state order), `decide.ts:537` (`withSigner` uses the selected view), `state.ts:220` (`update_binding` maps every view with that `bindingId`, setting `statementSeen true`, order independent), `replay.ts:42,48` (`resolveEvent` and `candidatesOf(...).cands.find(bindingId && revision)` over the stored `state.bindings`).

### Duplicate `current` views (observed). One event, one interpretation `bnd-A1 r1`, received `[paid 10000]` `conf C-1`, owed 10000 on `bill-A` and `bill-B` (for the billId variant), views `v1` and `v2`, supplied `[v1,v2]` and `[v2,v1]`; both `current true`, same revision.

| v1 vs v2 | `[v1,v2]` | `[v2,v1]` |
|---|---|---|
| identical | `auto`/`R9.auto`, create_attempt + allocate, signer acmepower.example | same |
| autoLevel auto vs ask | `auto`/`R9.auto` (history true) | `ask`/`R9.ask`, card `ask` (`record, reject`), no changes |
| signingDomains acme vs other | `auto`/`R9.auto`, signer acmepower.example | `ask`/`R9.ask`, card `ask`/`ask_unverified` (verified false), **no `acceptedSigner`**, trust verified_unaccepted |
| status active vs paused | `auto`/`R9.auto` | key `0:owner`, `ignore`/`R4.unbound`, owner kind none, no bill |
| billId bill-A vs bill-B | `auto` on `bill-A@2026-10-15` | `auto` on **`bill-B@2026-10-15`**, create_attempt billId bill-B |
| statementSeen false vs true (statement claim `[due 10000]`, 10-01) | `statement`/`R7.statement`, changes include `update_binding {statementSeen true}` | `statement`/`R7.statement`, **no** `update_binding` |

All replays match; comb for the `auto` rows: before remaining 10000, after remaining 0 settled true.

### Two verified signers (observed). Signers `A {acmepower.example, s1}`, `B {pay.acmepower.example, s2}`; verdict `[A,B]` or `[B,A]`.

| Binding `signingDomains` | verdict `[A,B]` | verdict `[B,A]` |
|---|---|---|
| `[acme, pay.acme]` | `auto`/`R9.auto`, `acceptedSigner acmepower.example` | `auto`/`R9.auto`, **`acceptedSigner pay.acmepower.example`** |
| `[pay.acme, acme]` (reversed) | acmepower.example | pay.acmepower.example |
| `[pay.acme]` only | pay.acmepower.example | pay.acmepower.example |
| same domain, selectors s1 then s9 (verdict `[s1,s9]`) | acmepower.example (the stored signer list order is not recorded) | n/a |
| two candidates (bnd-A1 accepts A; bnd-B1 on bill-B accepts B), event with both interpretations | key `0:owner`, `ask`/`R9.ask`, card `two_bills` options `[A@OCT, B@OCT]`, no `acceptedSigner` (`withSigner` returns early when no single owner, `decide.ts:535`) | identical |

Outcome, rule, changes and cards are identical between orders; only the recorded `acceptedSigner` differs. Replays match.

**Coverage.** `owner.ts:80-105`, `relate.ts:15-26`, `decide.ts:140-146,534-546`; 22 probe calls. **Surprise:** `status paused` listed first changes the decision from `auto` to `ignore`/`R4.unbound`.

---

## M11 · replay against reordered context; twelve proposals in one call (A)

**How `replay` picks the unit it rebuilds (`replay.ts:24-61`, derived and observed).** It builds `env.events = [{eventIndex: ctx.eventIndex, interpretations: ctx.interpretations}, ...ctx.otherEvents]` (:38), re-resolves the event against `ctx.state` (:42), then takes `units.find(u => u.kind === ctx.claimKind && u.claim !== null)` (:43): the **first unit of that kind** (or the unit with `claim === null` when `claimKind` is null). It reads no event key. If a recorded single owner is absent after re-resolution it rebuilds from `candidatesOf(...)` filtered by `unitOwner.bindingId/revision` and the first claim of that kind (:46-57). Then `decideUnit(unit, ctx.state, env, 0)` (:59). It throws only at :58.
**Provisional ids:** `provisionalId(proposal, local)` = `@${proposal}:${local}` (`state.ts:11-13`), `proposal` = index in the call (`decide.ts:123`); a ref to an earlier id is `{proposal, local}` via `refTo` (`state.ts:15-18`); `decideUnit`'s `index` argument is unused (`void index`, `decide.ts:531`).

### C18-3h (observed). Four events on one bill (owed 10000, now 10-12, verdict at 10-10): event 0 received `[paid 10000]` dated 10-10; event 1 failed dated 10-12; event 2 returned dated 10-08; event 3 cancelled dated 10-09, each `[paid 10000]`.
Decided order in all five supply orders tried (`[0,1,2,3]`, `[0,2,3,1]`, `[0,3,1,2]`, `[3,2,1,0]`, `[1,2,3,0]`): `1:failed`, `2:returned`, `3:cancelled`, `0:received`. Decisions 1:failed `ignore`/`R6.same_email`; 2:returned and 3:cancelled `alert`/`R6.open.alert` (effect `payment_failed/high`); none changes anything; comb unchanged (remaining 10000). The receipt's decision depends on supply order:

| Supply order of `events` | stored `otherEvents` of `0:received` | `0:received` recorded |
|---|---|---|
| `[0,1,2,3]` | `[1,2,3]` | `ignore`/`R9.kept_as_evidence`, relation failed_on_or_before |
| `[1,2,3,0]` | `[1,2,3]` | same |
| `[0,2,3,1]` | `[2,3,1]` | `ask`/`R9.ask`, relation failed_after, card `receipt_after_return` (`record, reject`, 10000, paidOn 10-10) |
| `[0,3,1,2]` | `[3,1,2]` | same ask |
| `[3,2,1,0]` | `[3,2,1]` | same ask |

Cause: `emailClaims` are built in `env.events` order (`owner.ts:96-100`), `reportedFailuresOf` concatenates them (`owner.ts:307-314`), and `resolveReceived` takes `.find` over them (`owner.ts:468-479`): the first failure-kind claim that fits decides `failedRelation(reported.effectiveDate)` (`owner.ts:418-419`): event 1 (10-12 >= receipt 10-10) gives on_or_before; event 2 (10-08) or 3 (10-09) gives failed_after.

**`replay` with `otherEvents` as stored, reversed, rotated** (also rotate-2, swap-first-two, swap-last-two, 24 replays per supply order). All replays of decisions 1, 2, 3 matched in every ordering. For `0:received`, replay outcome/rule vs recorded:
- supply `[0,1,2,3]` (recorded ignore, stored `[1,2,3]`): as stored match; reversed `[3,2,1]`, rot1 `[2,3,1]`, rot2 `[3,1,2]`, swap-first `[2,1,3]` -> `ask`/`R9.ask` (mismatch); swap-last `[1,3,2]` match.
- supply `[1,2,3,0]` (recorded ignore, stored `[1,2,3]`): identical pattern to the above.
- supply `[0,2,3,1]` (recorded ask, stored `[2,3,1]`): reversed `[1,3,2]` and rot2 `[1,2,3]` -> `ignore`/`R9.kept_as_evidence` (mismatch); others match.
- supply `[0,3,1,2]` (recorded ask, stored `[3,1,2]`): rot1 `[1,2,3]` and swap-first `[1,3,2]` -> ignore (mismatch); others match.
- supply `[3,2,1,0]` (recorded ask, stored `[3,2,1]`): reversed `[1,2,3]` and rot2 `[1,3,2]` -> ignore (mismatch); others match.
Rule observed: replay yields ignore when event 1 is first among the stored failure-kind events, ask otherwise.
- **Same via state arrays (extra).** `state.reportedFailures` (no failure events; receipt event 0 dated 10-10): `[failed 10-12, returned 10-08]` -> `ignore`/`R9.kept_as_evidence`; `[returned, failed]` -> `ask`/`R9.ask` with `receipt_after_return`; the stored order is replayed faithfully.
- **Duplicate views in the stored state (extra).** Decision from `bindings [autoLevel auto, autoLevel ask]` is `auto`/`R9.auto` (create_attempt); replay with `state.bindings` as stored matches; reversed or rotated `[ask, auto]` -> `ask`/`R9.ask` (mismatch).

### C18-3j (observed). One call, twelve proposals.
Six bills `bill-A..F` (owed 10000, due 10-15), six bindings `bnd-A1..F1`, twelve events: for k = 0..5, event `2k` and event `2k+1` each `[paid 10000]` `conf C-<k letter>` on binding k, now 10-06.
- Decided order `0:received ... 11:received` (also with the supply reversed: same order, same results).
- Proposals 0,2,4,6,8,10: `auto`/`R9.auto`, `create_attempt {local 0}` + `allocate {local 1, attempt {local 0}}`; proposals 1,3,5,7,9,11: `auto`/`R9.same_payment`, `attach_evidence {attempt {proposal 2k, local 0}, obs-1}`. Ids after applying: attempts `@0:0 @2:0 @4:0 @6:0 @8:0 @10:0`, allocations `@0:1 @2:1 @4:1 @6:1 @8:1 @10:1` (`@N:M` with N up to two digits).
- Stored `state` of decision n shows only its own bill's records (decision 1 holds attempt `@0:0`, allocation `@0:1`; decision 3 holds `@2:0`, `@2:1`).
- Replay of each of the 12: all match recorded outcome and rule and facts (both supply orders). Combined view: every bill remaining 10000 -> 0, rows `email:@<n>:0:10000:2026-10-06`.

**Coverage.** `replay.ts` read in full; 5 supply orders x 24 replays; 3 extra probes; the twelve-proposal probe. **Surprise:** a decision's replay depends on the stored order of `otherEvents`, `reportedFailures` and duplicate views, none of which the suite varies (M07).

---

## M12 · frozen inputs (A)

**Observed.** Deep freeze = recursive `Object.freeze` of every nested object and array (`probeKit.ts` `deepFreeze`); comparison = `JSON.stringify` of each argument before and after (not sensitive to non-enumerable properties or `undefined`).
- `decide`: 305 suite calls and 102 constructed calls, each on a frozen deep clone: no throw; arguments unchanged; result identical to the unfrozen run.
- `replay`: for every proposal of those 305 calls, `replay(frozenVerdict, frozenInputs)`: no throw; both arguments unchanged.
- `displace`: 26 frozen calls (every `displace` call of `displace.test.ts`): no throw; argument unchanged; plan identical to the unfrozen run.
- `applyChanges`: for every proposal of the 305 suite calls, applied in sequence on a frozen state with frozen changes: no throw. Targeted probe on a state carrying extra properties, frozen and unfrozen: no throw, state and changes unchanged. State carried: `extraTop` (top level), `extraBinding`, `extraHost` (a host bill), `extraOcc` (a host occurrence), `extraCycle`, `extraAtt1` (an attempt a change updates), `extraAtt2` (never updated), `extraAl1` (allocation reversed), `extraAl2` (untouched), `extraOverlay` (existing overlay) and `bogus*` properties on all eight change kinds used (`set_attempt_status, reverse_allocation, apply_statement, update_binding, create_attempt, allocate, put_overlay, set_settled_amount`). **The returned state keeps all ten `extra*` properties** (including `extraTop`; returned keys `bindings, host, cycles, attempts, allocations, overlays, pending, extraTop`); it keeps **none** of the `bogus*` change properties; a new overlay created by `put_overlay` copies `amountCents` and `effectiveDate` from an existing overlay of the same payment but not other properties (`state.ts:209-214`). Aliasing of the returned state: `attempts, allocations, overlays, cycles, bindings` are new arrays; `host` is the same array and the same element objects as the input; untouched attempts/allocations are the same objects; updated ones are copies (`state.ts:59,67,74`).
- **Aliasing of `decide` results (observed):** `proposal.inputs.context.interpretations === input.events[0].interpretations` true; the claim object is the same reference; `context.state.host[0] === input.host[0]` and `context.state.bindings[0] === input.bindings[0]` true; `context.state.host` array is new; `calendar`, `now`, `freshness` are the same references. (The returned value shares objects with the caller's argument.)

**Every write the entry points make to a value they were given (enumerated).** `grep -rnE "\.(sort|reverse|splice|push|unshift|pop|shift|fill|copyWithin)\(|\bdelete\b|Object\.assign|\.set\(|\.add\("` over `engine records ports core`, each hit checked for its target:
- None writes to an argument. Every `sort`/`pop`/`push`/`delete` target is a fresh array or object: `decide.ts:107` (`provisional`, from `flatMap`), `:119` (`now`, from `filter`), `:127` (from `flat`), `:654` (`map().sort()`), `owner.ts:103` (`cands`, local), `:113`, `:186`, `:381-383` (`filter().sort()`), `:549`, `relate.ts:49,58` (`slice().sort()`), `displace.ts:52,61` (`slice()`, `filter()`), `combine.ts:219,221,329` (`slice()`/local). `state.ts:50-54` copies the five arrays first; its writes (`attempts.push` :93, `allocations.push` :123, `overlays.push` :216, `cycles.push`/`cycles[i] =` :77-78, `delete cs.*` :147,161,166-167,176-177,194, `a.evidenceIds.push` :101,106,118) act on those copies or on per-record copies made at `state.ts:59` (`{...a, evidenceIds: a.evidenceIds.slice()}`), `:67`, `:74`. `decide.ts:535-538` (`withSigner`) writes to a spread copy of the proposal. Locals `Map`/`Set` writes (`decide.ts:109-120`, `combine.ts`, `core/*`) are not arguments.
- `Object.freeze`, `structuredClone`, `JSON.parse/stringify`: not used in the engine.

**Coverage.** `state.ts`, `displace.ts`, `decide.ts`, `owner.ts`, `relate.ts`, `combine.ts` write-site reading; 305 + 102 frozen `decide`, 305 `replay` and chained `applyChanges`, 26 `displace`, 2 targeted `applyChanges`, 1 aliasing probe. **Surprise:** `applyChanges` returns `host` by reference and preserves unknown properties.

---

## M13 · repeated claim kinds and repeated event indexes (A)

**Keys and selection (traced).** Key: `` `${event.eventIndex}:${claim.kind}` `` per claim of the single owner's candidate, or `` `${eventIndex}:owner` `` (`decide.ts:83,88`); one key can therefore be produced twice. De-duplication state: `decided = new Set<string>()` keyed by `eventKey` (:110,120,129) and `resolved = new Map<number, Unit[]>()` keyed by **`eventIndex`** (:109,113,116). `now` (:118) is computed before any `decided.add`, so two same-key units of one event are both decided in one pass; any later unit of that key finds `decided` set. A second **event** with an already-resolved `eventIndex` reuses the first event's units (:113) and so is never resolved or decided. `contextOf` stores `claimKind` and the **whole** `interpretations` array, never which claim (`decide.ts:969-973`). `replay` picks the first unit of `claimKind` (`replay.ts:43`).
**`malformedEvidence`: absent (M06)**; nothing was called.

### C18-8a (observed). One interpretation, two received claims `[$100 (loc-paid)]` then `[$40]`
Chosen: bill fixed; owed 14000 and (separately) 10000; claims with no conf and with `C-1`/`C-2`; both orders `[100,40]`, `[40,100]`; date 10-06.
- Owed 14000, every conf/order combination (4 runs): **two** proposals, both key `0:received`, subject `{claim, 0:received, obs-1}` identical; both `ask`/`R9.ask`; facts relation new, match below, source label; cards `partial`: first claim's amount then second's (10000 then 4000, or 4000 then 10000); ownerLocator loc-paid; no changes; comb0..2 remaining 14000. Stored contexts: `claimKind received`, `eventIndex 0`, `unitOwner single bnd-A1 r1`, `interpretations` both claims; the two stored `inputs` (facts and context) are **byte-identical** (differences: none). Replays of both: `ask`/`R9.ask` (match, because both decisions have the same rule).
- Owed 10000, `[100,40]` no conf: proposal 0 `auto`/`R9.auto` (`create_attempt {10000}`, `allocate`, `payment_row`); proposal 1 `ask`/`R9.ask` relation other_accepted, card `another_payment_email` amount 4000, attempts `[{proposal 0, local 0}]`; both key `0:received`. comb0 remaining 10000; comb1 = comb2 remaining 0, row `email:@0:0:10000:2026-10-06`. Stored `inputs` differ only in `facts.relation`, `facts.match`, `context.state.attempts`, `context.state.allocations`. Replay of proposal 0 matches; **replay of proposal 1 returns `auto`/`R9.same_payment` (recorded `ask`/`R9.ask`; facts differ)** because it rebuilds the first received claim ($100) against the stored state.
- Accepted $40 on record (`att-1` 4000 dated 10-05, allocation; owed 14000), `[100,40]`: proposal 0 (the $100 claim) `ask`/`R9.ask`, relation other_accepted, card `another_payment_email` amount 10000, attempts `[att-1]`; proposal 1 (the $40 claim) `auto`/`R9.same_payment` applied (`attach_evidence {att-1, obs-1}`); both key `0:received`. **Replay of proposal 1 returns `ask`/`R9.ask` (mismatch).**

### C18-8b (observed). Two events sharing `eventIndex 0`
Each event has one interpretation `bnd-A1`, one claim. Owed 14000 unless stated.
- `[rcv $100]`,`[rcv $40]`, supply `[A,B]`: **one** proposal, `0:received`, `ask`/`R9.ask`, card partial amount **10000**; supply `[B,A]`: one proposal, card amount **4000**. The other event's claim yields no proposal, no change, no error.
- `[rcv $100]`,`[scheduled $40 loc-sched, dated 10-12]`, both supply orders: one proposal, `0:received` (rank 4 before 5), card 10000; the scheduled event is dropped.
- `[rcv $100]`,`[failed $100]` (owed 10000), both supply orders: one proposal, **`0:failed`** `alert`/`R6.open.alert` (effect `payment_failed/high`); the received event is dropped.
- In each, `context.otherEvents` is `[]` (the sibling is filtered out by `eventIndex`, `decide.ts:984`; `emailClaims` also exclude it, `owner.ts:97`). Replay matches. No throw. Control with distinct indexes (0 and 1): two proposals `0:received` (card 10000) and `1:received` (card 4000), `otherEvents` `[1]` and `[0]`.
- Cause: `resolved` is keyed by `eventIndex` (`decide.ts:113,116`); the second event's units never enter it.

### C18-8c (observed)
- **(i) one kind in two events** (indexes 0 and 1, `$100 C-1`, `$40 C-2`, owed 14000): two proposals `0:received`, `1:received`, both `ask`/`R9.ask` (partial; 10000 and 4000); replays match.
- **(ii) one kind in two interpretations of one event** (owed 10000 except ii-a):
  - ii-a two bindings of two bills (`$100` each): one decision `0:owner`, `ask`/`R9.ask`, owner `candidates [A@OCT, B@OCT]`, card `two_bills` (billIds `[bill-A, bill-B]`, amount 10000); stored `claimKind null`, `unitOwner several`.
  - ii-b same binding twice, identical `$100`/`$100`: one `0:owner`, options `[A@OCT, A@OCT]`, card `two_bills` occurrences `[OCT, OCT]`.
  - ii-c same binding twice, `$100` and `$40`, both orders: one `0:owner`; card amount 10000 for `[100,40]`, 4000 for `[40,100]` (the first claim of the unit kind in the candidates' order, `decide.ts:675-677`; ties keep interpretation order, `owner.ts:103`).
  - ii-d two bindings (`bnd-A1`, `bnd-A2`) of one bill: one `0:owner`, options `[A1@OCT, A2@OCT]`.
  - Each has facts owner several, source generic, match no_basis, history false; no changes; replays match.
- **(iii) both shapes** (owed 21000): event 0 = `[rcv $100, rcv $40]`, another event 0 = `[rcv $70]`. Supply `[A,B]`: two proposals, both `0:received`, `ask` partial 10000 and 4000; the $70 event is dropped. Supply `[B,A]`: one proposal `0:received`, partial **7000**; the two-claim event is dropped. Replays match; comb remaining 21000 unchanged.

### The parser contract (C6)
C6 is **not** under `context/` (searches: `grep -rn "C6\b" context` no match; `context/CONTRACTS.md` has sections up to C3; no `eventIndex`/`eventKey` text in `context/` at all). It exists in the design copy: `FEAT-001-design-08_HANDOFF.md:628-642`, whose comment at :640-642 reads: the seam computes each eventKey (DD-47) and answers `{ kind: 'ignored', reason: 'malformed_evidence' }` "when one interpretation repeats a key". DD-47 (`FEAT-001-design-04_DECISIONS.md:176`): "`eventKey = eventIndex:kind`, computed by the evidence seam; repeated keys in one interpretation are refused; a repeated decision ID in one commit throws". The Claim row (HANDOFF.md:195) defines `eventIndex` as "the event's position in the email as the parser lists events, the same in every interpretation". Reading (derived): two claims of one kind in one interpretation share `eventIndex` (a claim view has no index of its own) and so repeat the key, so C6 as worded refuses 8a; C6 does not state a rule for two events sharing an `eventIndex` (the position wording implies uniqueness but no sentence says so). Specs: `02-Detection-and-trust.md:239` says one email yields one payment claim (line-item layouts later). The seam is not built (`src/app/ingest.ts` absent), so no check runs before `decide`; the engine itself does not check (above).

**Coverage.** `decide.ts:75-135,964-1005`, `owner.ts:80-141`, `replay.ts`, design `HANDOFF.md:195,299-306,622-649`, `DECISIONS.md:176`, spec `02:237,239`; 20 probe calls plus `m13x` (context diff and replay of the two same-key decisions). **Surprise:** in 8b the engine neither throws nor reports that a whole event was left undecided.

---

## Cross-mission discoveries

1. **Three amount rules coexist inside one claim** (M08 table): matching by meaning (first match in array order), matching by `anyAmount` (first usable element), and card/locator amounts by `anyAmount`. Where a claim has two entries the order feeds the matched amount (failed/returned/cancelled: `owner.ts:631`; statement under target `minimum_due`: `decide.ts:281`), the card amount, and `ownerLocator`; `ownerLocator` can name a locator other than that of the amount the decision acted on (3d `[due, sb]`).
2. **Which inputs' order reaches a result** (observed): `amounts[]` (3c, 3d), claims within an interpretation (3f, 8a: `endedOn`, key, amounts), interpretations (ii-c), `events[]` (3h, 8b, 8c-iii), `verdict.verifiedSigners[]` (recorded `acceptedSigner`), duplicate `bindings[]` views (3g), `state.reportedFailures[]` (3h-extra). `eventIndex` is the only supplied number the engine treats as an ordering key; it ignores claim dates for order (3f, 3m).
3. **Stored decisions and replay depend on stored list order and on a first-match unit pick** (M11, M13): replay mismatches observed with reordered `otherEvents`, reordered stored bindings, and for the second of two decisions that share a key.
4. **Decision identity at this revision is `eventKey` only**; two decisions of one `decide` call can share the same subject and, with equal facts, the same stored `inputs` (8a, owed 14000); `decide` does not detect or report it. A second event with a repeated `eventIndex` is dropped silently (8b).
5. **Purity (M12):** no argument is written (observed on frozen inputs and enumerated by write-site search), but returned proposals alias the input objects, and `applyChanges` returns `host` by reference and keeps unknown properties.
6. **Reach (specified / built / available):** the engine is built and reachable only from `src/engine/__tests__`; its producers (C6 seam, S6) are specified in the design copy and not built; the validity checks the design assigns to the seam (`malformed_evidence`) are not built and not performed by the engine.
7. Existing suite and baseline: the suite found no order dependence (M07) while constructed inputs find it in every array above; the suite never supplies the arrays that matter with >= 2 elements.

## Partial or cold missions
None partial. Absent by search: `claimAmount`, `malformedEvidence`, `repeated_key`, `repeated_event_index` (searches in M06). Not settleable from the roots: who will produce and order the engine's inputs (no producer is built; see FOLLOWUP 1 and 2).

---

## Appendix A: literals for every probe (all use the fixture defaults of section 0)

- Common: `OCT = 'bill-A@2026-10-15'`; `paid(c) = loc(c,'paid','loc-paid')`; default locator ids `loc-paid`, `loc-due`, `loc-balance`, `loc-credit`, `loc-sb`. `mk` builds `input({bills:[bill({kind, cardTarget?, occurrences:[occ('bill-A', due, {owed, payments?})]})], bindings:[binding()], cycles, attempts, allocations, verdict: verified(at(day)), now: at(day), events:[ev(0, interp('bnd-A1', claims))]})`.
- 3b: owed 9999, `claim('received', [due9999 loc-due, paid4000 loc-paid] or reverse, '2026-10-06', {conf:'C-1'})`, now 10-06; P1 `attempt({id:'att-1', amountCents:4000, effectiveDate:'2026-10-06'}) + alloc('al-1','att-1',OCT,4000)`; P2 same with 9999; P3 `occ(..., {owed:9999, payments:[{paymentId:'p-user', amountCents:4000, paidOn:'2026-10-05', intent:'partial'}]})`.
- 3c: owed 10000; `attempt({id:'att-1', amountCents:A, effectiveDate:'2026-10-01'}) + alloc('al-1','att-1',OCT,A)`, A in {10000, 20000}; `claim(kind, [balance 20000 loc-balance, paid 10000 loc-paid] or reverse, '2026-10-08')`, kind in {failed, returned}; now 10-08.
- 3d: `kind 'varies'`, `cardTarget` in {minimum_due, statement_balance, undefined}, due `2026-10-25`, owed 50000; `claim('statement', [due 25000 loc-due, statement_balance 50000 loc-sb] or reverse, '2026-10-01')`; now 10-01.
- 3e: owed 10000; attempt amount in {10000, 7000} dated 10-01 with allocation; `claim('credit', [paid 7000 loc-paid, credit 10000 loc-credit] or reverse, '2026-10-06')`.
- 3l: owed 10000; `claim('received', [due 10000 loc-due], '2026-10-06', {conf:'C-1'})`, also without conf; P1 attempt `att-1` 10000 dated 10-06 + allocation.
- 3f: owed 10000; `att-1` 10000 dated 10-06 + `al-1`; `failed = claim('failed',[paid 10000],'2026-10-12')`, `returned = claim('returned',[paid 10000],'2026-10-14')`; now 10-14; five event layouts as in the M09 table.
- 3i: owed 10000; events `ev(a, interp('bnd-A1',[claim('received',[paid 10000],'2026-10-06',{conf:'C-a'})]))` and `ev(b, ... [paid 4000] ... {conf:'C-b'})`, (a,b) in {(9,10),(2,10)}. Revisions: `binding({revision 9, current false})`, `binding({revision 10, current true})`; `interp('bnd-A1', [received paid 10000, conf C-<rev>], rev)`; failed variant `att-1` (10000, 10-01, bindingRevision 9), claim failed 10-08, now 10-08. 3i-x: attempts `att-9`/`att-10` ($100, 10-06, allocations to OCT), owed 30000; bills `bill-9`/`bill-10` with bindings `bnd-9`/`bnd-10`.
- 3m: `e0 = ev(0, interp('bnd-A1',[claim('received',[paid 10000],'2026-10-06',{conf:'C-1'})]))`, `e1 = ev(1, ... '2026-10-05' ... {conf:'C-2'})`, owed 10000, now 10-06.
- 3g views: `binding(x)` and `binding(y)` per row (`autoLevel`, `signingDomains`, `status`, `billId`, `statementSeen`), bills `bill-A`, `bill-B` owed 10000, claim received `[paid 10000]` `conf C-1`; statement variant `claim('statement',[due 10000],'2026-10-01')`, now 10-01. Signers: `sA {acmepower.example, s1}`, `sB {pay.acmepower.example, s2}`, `sA2 {acmepower.example, s9}`; `verified()` with `verifiedSigners` replaced; bindings as listed in M10.
- 3h: bill owed 10000, verdict at 10-10, now 10-12; `e0 received [paid 10000] 10-10`, `e1 failed [paid 10000] 10-12`, `e2 returned [paid 10000] 10-08`, `e3 cancelled [paid 10000] 10-09`; `reportedFailures` entries `{billId:'bill-A', claim, observationId:'obs-f12'|'obs-r08'}`; duplicate-view probe `[binding({autoLevel:'auto'}), binding({autoLevel:'ask'})]`.
- 3j: bills/bindings `bill-A..F`/`bnd-A1..F1`, owed 10000; events `ev(2n, ...)` and `ev(2n+1, ...)` each `claim('received',[paid 10000],'2026-10-06',{conf:'C-<letter>'})`.
- 8a/8b/8c: owed 14000 unless stated; `rcv(c, conf?)` = `claim('received',[paid c],'2026-10-06')`; 8b scheduled = `claim('scheduled',[loc(4000,'scheduled','loc-sched')],'2026-10-12')`; 8c-iii owed 21000, events `ev(0, interp('bnd-A1',[rcv(10000), rcv(4000)]))` and `ev(0, interp('bnd-A1',[rcv(7000)]))`; accepted-$40 case `attempt({id:'att-1', amountCents:4000, effectiveDate:'2026-10-05'}) + alloc('al-1','att-1',OCT,4000)`.
- M12 targeted: state of one bill (owed 10000) with `att-1` 6000, `att-2` 2000, allocations `al-1`, `al-2`, a cycle, a binding, an overlay `ov-0`, plus the `extra*` fields listed in M12; changes: the eight kinds listed there, with `proposal` argument 3.

## Appendix B: code-evidence index (`path:line`)
`decide.ts` 75-97 (units, ranks), 100-135 (decide), 140-146 (trust), 177-219 (factsOf), 244-262, 264-278, 280-299 (amount choice in facts), 419-441, 490-532, 534-546, 554, 573-633, 658-661, 664-697 (several), 711-757, 760-825, 827-865, 867-931, 933-960, 964-1005; `owner.ts` 68-113, 131-180, 282-297, 307-314, 348-361, 381-384, 386-537, 553, 618-702, 704-; `relate.ts` 15-26, 141-158, 161-176; `state.ts` 11-22, 49-225; `replay.ts` 24-82; `displace.ts` 9-106; `types.ts` 15-100, 243-319; `records/records.ts` 56, 100-110, 139-148; `ports/host.ts` 6-58; `rules.ts` 64-202, 216-220; `__tests__/fixturesA.ts` 23, 39, 79, 99, 125, 146, 176, 186, 190, 267, 292.

===== end of files =====

**Files written:** none (the harness refused the `Write`). Disposable scratch only: `/tmp/g2m`, `/tmp/g2m-pristine`, `/tmp/g2m-out`, plus `/tmp/probeKit.g2.ts`.

**Memory-worthy items (learned this run; I cannot write memory):**
- Parallel dispatch agents share `/tmp`: another agent wrote probe files into `/tmp/probe` during my run (learned when a stray `zp/` directory and an `m23` test showed up in my jest run). Use a unique scratch directory per agent (for example `/tmp/<dispatch-id>`).
- In this harness a subagent's `Write` of report files is refused ("Subagents should return findings as text"); a dispatch that names `out/*.md` deliverables cannot be satisfied by file write, so the report must travel through `SubagentHandback` and the coordinator must write the files.
