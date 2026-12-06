# REPORT: Group 6, evidence input validation (M28, M29, M30)

Revision read: `f91b06bc17197723cd85dcfa5470a7666c38262e` of `/home/claude/billtap---emailpayments-src` (`git rev-parse HEAD`
matches `CONTEXT.md`; the working tree was clean and I did not touch it). All paths below are relative to
`/home/claude/billtap---emailpayments-src/src` unless they start with `context/` or name the design copies.

Reproduction: under the command grant, in a disposable copy (`/tmp/m28work`, a copy of `src/` plus the build config, with
`node_modules` linked from an existing install; `npm ci` was run in the older directory `/tmp/ep-copy`, see "Process note").
I ran `npx jest` on probe tests I wrote in the copy only. Probe results are labelled "probe" and are observed, not
derived. Probe sources: `/tmp/m28work/src/engine/__tests__/zz*.test.ts`; outputs `/tmp/m28work/out*.txt`.
"Claim kind" means `Claim['kind']`, one of `scheduled received failed returned cancelled past_due credit statement`.

Three things stay separate throughout: **specified** (design copies), **built** (code at this revision) and **available**
(reachable by a consumer). At this revision nothing in `src/` outside `src/engine/` imports the engine (grep for imports
of `engine/` from outside `src/engine/`, including `scripts/`: none), and `src/app/` holds only `types.ts`. So no
consumer can reach `decide` or `replay`; everything below about callers is about tests.

---------------------------------------------------------------------------------------------------------------

## M28 · Event input shape and existing validation

### The shape

`decide`'s input is `DecideInput` (`engine/types.ts:92-101`), which extends `EngineState` (`:53-68`) with:

- `events: readonly EngineEvent[]` (`:95`). `EngineEvent` (`:44-50`) is
  `{ eventIndex: number; interpretations: { binding: { bindingId: string; revision: number }; claims: ClaimView[] }[] }`.
- `ClaimView` (`:39-42`) is `Pick<Claim, 'kind' | 'amounts' | 'effectiveDate' | 'dateMeaning' | 'identifiers' |
  'confirmationNumber' | 'scheduleId' | 'plainTextAgrees'>`. It has no id, no `eventIndex`, no `eventKey`, no
  interpretation reference. A claim view carries its position only by being in `interpretations[i].claims[j]` of an event.
- `observation` (`:94`), `copyOf`, `freshness`, `calendar`, `homeZone`, `now`.

The stored `Claim` record (`records/records.ts:100-111`) adds `id`, `observationId`, `eventIndex: int`, `eventKey: str`,
`interpretation: {bindingId, revision}`, `attemptId?`. `eventIndex` and `eventKey` are plain `int` and `str`: the schema has
no uniqueness rule, no pattern, no cross-field rule. Records are stored under `id` (`records/records.ts:272`, `keyOf` default).
`Decision.subject` is `{kind:'claim', eventKey, observationId}` or a cycle subject (`records/records.ts:138-146`), and
`Decision.inputs` is `json` (`:150-151`): any JSON. `json` (`records/schema.ts:175-198`) checks JSON-ness only.

`DecisionContext` (`engine/types.ts:260-280`) is what a decision stores to be replayed: `eventIndex`, `interpretations` (this
unit's event only), `claimKind` (a kind, or `null` for an `:owner` decision), `unitOwner`, `observation`, `otherEvents`
(`:273`), `copyOf`, `freshness`, `calendar`, `homeZone`, `now`, `state`. It records a claim by kind (`claimKind`), not by
position in the interpretation.

### Producers

- Production producers of `EngineEvent`/`DecideInput`: **none in `src/`**. The design names `ingestEvidence`
  (`src/app/ingest.ts`) as the seam that builds events and computes `eventKey` (`FEAT-001-design-08_HANDOFF.md:628-653`,
  DD-47). `src/app/ingest.ts` does not exist at this revision: `ls src/app` gives `types.ts` only, and
  `git log --all -- src/app/ingest.ts 'src/**/ingest*'` is empty across all 184 commits and all branches.
- Engine-internal producer: `contextOf` (`engine/decide.ts:964-1004`) writes `eventIndex` (`:972`), `interpretations`
  (`:974`, this event only), `claimKind` (`:975`) and `otherEvents` (`:984-987`, every `env.events` entry whose `eventIndex`
  differs from this unit's event, with interpretations filtered to the candidate bills' bindings).
- Test producers: `ev(eventIndex, ...interps)`, `interp(bindingId, claims, revision)` (`engine/__tests__/fixturesA.ts`, near
  `claim()`), and `eventOf(claims, bindings)` (`engine/__tests__/fixturesB.ts:240`; one event, `eventIndex` fixed by that helper).
  `replay` itself re-creates events from a stored context (`engine/replay.ts:38,40`).

### Validators: what exists today

Enumerated (every place that reads or checks these shapes):

1. `decide` and `decideUnit` validate nothing about `events`. I read `decide.ts:100-135`, `unitsOf :75-89`, `decideUnit :506-532`,
   `factsOf :177-218`. There is no check that `eventIndex` is unique, an integer or non-negative; none that claims in one
   interpretation have distinct kinds; none that a claim's `effectiveDate` is a civil date, that `kind` is in the domain, or
   that arrays exist. Probes (below) confirm: negative and fractional `eventIndex` produced `eventKey`s `-1:received` and
   `1.5:owner` with no error; a claim with `effectiveDate: 'garbage'` of kind `received` gave `auto/R9.auto`.
2. `decodeDecisionInputs` (`engine/replay.ts:67-82`) checks a stored value for: object shape, `version === 1`, `checkFacts`,
   the exact key set of `inputs` (3) and `context` (13), arrays for the seven state parts and `interpretations`/`otherEvents`,
   and `typeof eventIndex === 'number'`. It does not look inside the arrays. It returns `null`; it never throws.
3. `checkFacts` (`engine/facts.ts:179-197`) validates the facts value only.
4. Record codecs (`records/schema.ts`, `records/codec.ts:10-24`) validate stored records field by field; no uniqueness.
5. The store kernel (`store/kernel.ts:201`): "a decision ID is repeated within one commit (DD-47)" throws. It keys on decision
   ID only (`:201,205-210,421-424`). It does not look at `subject`, `eventKey` or `inputs`.
6. Scripts: `scripts/check.mjs` rules R1-R7 concern imports, dependencies and clock use; none concerns event shape.

Nothing else. In particular **nothing prevents** two claims of one kind in one interpretation, or two events with one
`eventIndex`, from reaching `decide`. The only place the design says this is refused is the seam
(`HANDOFF.md:641-642`: "answers `{ kind: 'ignored', reason: 'malformed_evidence' }` when one interpretation repeats a key";
`04_DECISIONS.md:176`, DD-47: "repeated keys in one interpretation are refused"). The design text says nothing about two
events sharing an `eventIndex`, and it treats the same key across different interpretations as normal (DD-24,
`04_DECISIONS.md:99`). That is *specified* but not *built*.

Reach: enumerated for `src/` (all of `src/engine`, `src/records`, `src/store`, `src/app`, `src/ports`, `src/core`, `scripts/`).

### Keys: how resolution and unit state are keyed

| Structure | Key | Where |
|---|---|---|
| Per-event resolved units | `eventIndex` (number): `resolved = new Map<number, Unit[]>()` | `engine/decide.ts:109,113-117` |
| Per-unit "already decided" | `Unit.eventKey` (string): `decided = new Set<string>()` | `engine/decide.ts:110,118,120,128-129` |
| `Unit.eventKey` value | single owner: `${eventIndex}:${claim.kind}`; several open cycles of one bill: `${eventIndex}:owner` (only the first claim in kind order is kept, `.slice(0, 1)`); several owners or none: `${eventIndex}:owner` | `decide.ts:75-89` (`:83` the template string) |
| Unit order | `KIND_RANK[kind]`, then `eventIndex`; ties keep array order (stable sort) | `decide.ts:91-97`, `owner.ts:68-70` |
| Other events seen by an event's candidates | all events whose `eventIndex !==` this event's | `owner.ts:96-100` (`emailClaims`) |
| Other events recorded in context | all events whose `eventIndex !==` this unit's event | `decide.ts:984-987` |
| Decision subject | `{claim, eventKey, observationId}` | `decide.ts:516` |
| Replay's pick of the claim | first unit with `u.kind === ctx.claimKind && u.claim !== null`, or the first with `claim === null` for `claimKind === null` | `replay.ts:43`; fallback `cand.claims.find(kind)` `replay.ts:49` |
| New-record IDs inside one `decide` call | proposal position: `@${proposalIndex}:${local}` | `engine/state.ts:10-12` (comment `:9` says S6 renames it `${decisionId}:${local}`) |
| Decision ID in a commit | not derived anywhere in `src/` (the design derives it from observation, `eventKey`, interpretation; `HANDOFF.md:648-650`) | no code; kernel only checks uniqueness `kernel.ts:201` |

### Collision behavior

**(a) Two claims of one kind in one interpretation (one event, one binding).**
Trace (derived from code, confirmed by probe): `candidatesOf` hands the interpretation's `claims` array to the candidate whole
(`owner.ts:101`). If the event has a single owner, `unitsOf` maps *each* claim to a unit (`decide.ts:79-83`), so two units get the
same `eventKey`. `decide` computes `now` (the units not yet in `decided`) once per outer iteration (`:118`), before the inner loop
adds keys (`:119-120`), so both same-key units are decided in that one pass, in array order, the second against the state the
first one's changes left (`:121-123`). The second unit then goes through `refineUnit` (`:490-503`): it is not the candidate's
`primaryClaim` (`owner.ts:112-114`, identity compare at `decide.ts:498`), so it is resolved on its own against the new state
(`:499`).

Probe results (P1, P2, P2b, P3a; `/tmp/m28work/out.txt`, `out3.txt`), event `[ev(0, interp('bnd-A1', [K1, K2]))]`:

| Claims in the one interpretation | Proposals | `eventKey`s | Outcomes |
|---|---|---|---|
| two `received` ($100 conf C-1; $100 conf C-2) | 2 | `0:received`, `0:received` | `auto/R9.auto`, then `ask/R9.ask` (no changes) |
| two `received` ($100 C-1; $40 C-2) | 2 | same | `auto/R9.auto`, `ask/R9.ask` |
| two identical `received` | 2 | same | `auto/R9.auto`, `auto/R9.same_payment` (`attach_evidence`, owner `existing_attempt @0:0`) |
| two `scheduled` ($100; $50) | 2 | `0:scheduled` x2 | `pending/R8.pending` (set_hold), `notice/R8.notice` (create_attempt, allocate) |
| two of each of `statement`, `failed`, `returned`, `cancelled`, `past_due`, `credit` | 2 each | same key twice | same outcome both times in those probes |

If the owner is several open cycles of one bill, `unitsOf` keeps only the first claim in kind order (`decide.ts:78,82`): one
proposal `0:owner`, the other claims (of any kind) are not decided (probe: two receipts, or receipt plus scheduled, with two open
cycles gave one `0:owner ask/R9.ask`). If the owner is several candidates or none, `unitsOf` builds one unit from the set of
kinds (`:85-88`), so repeated kinds collapse (derived; probe P5 shows the `0:owner` path for duplicated interpretations).

What each record does when two inputs share a key: the engine returns two proposals with equal `subject`s; each has its own
`DecisionContext` whose `interpretations` holds both claims and whose `claimKind` is the kind only (`decide.ts:974-975`); the second
context's `state` is the state after the first proposal's changes (`decide.ts:121-123` passes the updated `state` to
`decideUnit`, which passes it to `contextOf :1004`). Nothing in the proposal tells the two apart except order.

**(b) Two events with one `eventIndex`.**
`provisional` units come from every event (`decide.ts:105-106`) and are sorted (`:107`). The first unit encountered for an
`eventIndex` re-resolves *its own event* and stores that event's unit list under the index (`:113-117`); every later unit with the
same index reads that list back (`:113`), never its own event's. `now` is then taken from the stored list (`:118`) and the
`left` loop reads only `resolved` (`:127`). So the second event's units are never decided. Which event survives is the one whose
unit sorts first: lowest `KIND_RANK`, ties by array order. Probe (P4a-d, `out.txt`):

| Events (all `eventIndex 0`, same binding) | Proposals | Survivor |
|---|---|---|
| `received`, then `scheduled` | 1 | `0:received` (first event) |
| `scheduled`, then `received` | 1 | `0:received` (the *second* event; received ranks first) |
| `received` C-1, then `received` C-2 | 1 | first event (C-1) |
| `received`, then `statement` | 1 | `0:statement` (the second event) |

No error, no proposal and no trace for the dropped event. It is also absent from every stored context: it is excluded from the
survivor's `otherEvents` (`decide.ts:985`) and from `candidatesOf`'s `emailClaims` (`owner.ts:97`), both of which drop every event
sharing the unit's `eventIndex`. (Probe: `otherEvents=0` in P4a-d.)

Two events sharing an index that differs from the decided unit's own index are not dropped from context: they are both kept in
`otherEvents` (probe P11: events `0 scheduled`, `1 cancelled`, `1 received` gave `0:scheduled` with
`otherEvents=[[1,[cancelled]],[1,[received]]]`). The second index-1 event got no decision (only `1:cancelled` and `0:scheduled`
were returned), yet its claim sits in the stored context of the other decision and replay reads it
(`replay.ts:38`). Replay of both P11 decisions matched.

**(c) Same binding named twice as two interpretations of one event** (adjacent, not asked): `candidatesOf` yields two candidates
(`owner.ts:87-101`), so the owner is "several"; probe P5 gave one `0:owner ask/R9.ask` whose `owner.options` list the same
binding and occurrence twice. Outside the mission; see FOLLOWUP.

**Tests that pin this.** None. I patched the copy's `decide` to log any call whose input had a repeated `eventIndex`, a repeated kind
inside an interpretation, or a repeated binding reference inside an event, then ran all 26 engine test files (417 tests, all
passing): the log stayed empty. The suite never feeds `decide` such an input. Tests with several events use distinct indexes
(`decideCorrections.test.ts:386`, `reviewCycle1.test.ts:180,194`, `reviewCycle3.test.ts:40`, `reviewCycle4.test.ts:100`,
`reviewCycle7.test.ts:39`). `reviewCycle5.test.ts:79-91` has two claims of *different* kinds (`returned`, `cancelled`) in one
interpretation. The store kernel's repeated-decision-ID throw is pinned in the store suite (`testing/storeSuite.ts`, the
identity scenarios around `:600`).

Reach: enumerated for the code paths (decide, owner, replay, state, store kernel); observed for the probe cases. Not exhaustively
probed: every combination of kinds across several events with a shared index.

Surprises: (1) a malformed `effectiveDate` is accepted without error for `received`, `scheduled`, `statement`, `past_due` and `credit`
(probe: `received` with `'garbage'` gave `auto/R9.auto`), while for `failed`, `returned`, `cancelled` it throws a `RangeError`
from `core/civilDate.ts:50` via `owner.ts:632`. (2) An unknown `kind` string gives zero proposals and no error (probe). (3)
Dropping a same-index event is silent and depends on kind order.

---------------------------------------------------------------------------------------------------------------

## M29 · Callers of `decide` and `replay`, errors and the seam

### Callers

Production callers in `src/` (non-test): `decide` is called by nobody; `replay` by nobody. `engine/decide.ts` exports `decide`
(`:100`) and `decideUnit` (`:506`); `engine/replay.ts` exports `replay` (`:24`) and `decodeDecisionInputs` (`:67`);
`replay` calls `decideUnit` and `unitsOf` (`replay.ts:8,43,59`); the barrel `engine/index.ts:101,108` re-exports `decide`, `replay`,
`decodeDecisionInputs`. No file outside `src/engine/` imports `engine/` (grep, including `scripts/`); `src/index.ts` does not exist.

Test and test-helper callers:

| Caller | What it does | On a throw |
|---|---|---|
| `engine/__tests__/fixturesA.ts:292-296` `run(i)`: `decide(i)`, queues `{input, proposals}` | returns proposals to the test body | no try/catch: propagates into the test, which fails. The queue entry is pushed only after `decide` returns (`:294`) |
| `fixturesA.ts:302-312` `expectReplays`, run from `afterEach` (`:315-318`) for every `run` result | `replay(i.observation.verdict, p.inputs)` directly and again after `decodeDecisionInputs(JSON.parse(JSON.stringify(p.inputs)))`; compares `outcome` and `ruleId` only (`:304-310`); `expect(decoded).not.toBeNull()` | no try/catch: a throw or a mismatch fails the hook, hence the test (probe `zzhelper.test.ts` below) |
| `run` is used by every engine test file that imports `./fixturesA` (21 files: `decideCorrections`, `decideOwners`, `decideOutcomes`, `decideStatements` and `reviewCycle1` to `reviewCycle17`, all 21 found by `grep -l "from './fixturesA'"`) | as above | as above |
| `matching.test.ts:89,141` and `decideCombined.test.ts:54,151` call `decide` directly via `only(decide(...))`; they do not import `fixturesA`, so no replay check | none | propagates, test fails |
| `reviewCycle5.test.ts:91` `expect(() => run(i)).not.toThrow()` | asserts `decide` (not replay, which runs later in `afterEach`) does not throw | n/a |

No `try`/`catch` exists around any call of `decide`, `replay` or `decodeDecisionInputs` in `src/` (grep `try|catch` over non-test
`src/`: only `records/schema.ts:162,202`, `store/kernel.ts:116,167,382,410,521`, `core/zoneCalendar.ts:86`, none on these calls).
No test asserts that `decide` or `replay` throws (grep `toThrow` in `engine/__tests__`: only the `.not.toThrow` above).

Probe: `run()` on two `received` claims in one interpretation fails the `afterEach` check: expected proposal 1 `ask/R9.ask`,
replay gave `auto/R9.same_payment` (`zzhelper.test.ts`).

### Errors `decide` and `replay` throw

Enumerated by `grep` of `throw|new Error|Error(` over non-test `src/` and by tracing which are reachable from `decide`/`replay`;
reachability marked observed (reproduced by probe), derived, or unresolved.

| Error | Origin | Reached from | Reach |
|---|---|---|---|
| `Error('replay: the stored inputs do not give the decision they were recorded for')` | `engine/replay.ts:58` | `replay` when no unit matches `claimKind` | observed: removing the claim from the stored interpretation; `claimKind` set to another kind or `null`; `state.host` emptied; `state.bindings` emptied |
| `Error('no outcome rule matched: the table is not exhaustive')` | `engine/rules.ts:218` (in `firstMatch :216`) | `decideUnit :509` (`decide`, `replay`) | not triggered by any probe; `outcomeTable.test.ts:198` enumerates every facts combination for exactly one outcome; unresolved for facts values outside the domains (`decodeDecisionInputs` passes only `checkFacts`-valid facts, but `decideUnit` builds facts itself, so a malformed `ClaimView` could in principle yield one) |
| `Error('no occurrence ${key} in the host read')` | `engine/state.ts:45` (`cycleStateOrNew`) | `applyChanges :73` (`updateCycle`), called from `decide :123,132` and from `factsOf` via `decide.ts:429` (so also from `replay`) | not triggered; derived: needs a change naming an occurrence in neither `state.cycles` nor `state.host`, and the engine takes its keys from the host read |
| `RangeError`/`TypeError` from `bankingCalendar` | `core/bankingCalendar.ts:90` (not an array), `:107` (a date in both lists), `core/civilDate.ts:50` (malformed date) | `envOf` `decide.ts:59` (every `decide` call) and `replay.ts:35` | observed for all three, in `decide` and, for the overlap, in `replay` |
| `RangeError('not a civil date (YYYY-MM-DD)...')` | `core/civilDate.ts:50` (also `:94`, `:108`) | wherever the engine does day arithmetic on a claim or host date | observed: `failed`/`returned`/`cancelled` with a non-date `effectiveDate` (`owner.ts:632` via `dayNumber`, `civilDate.ts:109`); host occurrence with non-date `dueDate`. Not observed for the other kinds (no throw) |
| native `TypeError` (undefined property access) | no explicit check | `decide` with `events`, `interpretations`, `claims`, `state.bindings`, `host[].occurrences` or `observation.verdict` missing | observed for each |
| `RangeError` from `core/time.ts:43,53,57` | instant parsing | none reached: `now.device`, `anchored.at` and `observation.sentAt` set to `'xx'` gave no error | observed (no throw) |

Not thrown: a claim with an unknown `kind` (zero proposals); an invalid `homeZone` (no error); an event with no interpretations,
an interpretation with no claims, or an empty `events` array (zero proposals, no error); a binding reference that names no
known binding (decided `ignore/R4.unbound`). All probe-observed (`out4.txt`, `out.txt`).

`decodeDecisionInputs` never throws; it returns `null` (probe: `version: 2` and a wrong facts value both gave `null`).

### The `{ kind: 'ignored', reason }` seam

- **Specified:** `ingestEvidence(deps, input)` in `src/app/ingest.ts` (`FEAT-001-design-08_HANDOFF.md:628-653`, C6). It returns
  `IngestResult = { kind: 'decided'; decisionIds } | { kind: 'ignored'; reason } | { kind: 'deferred'; reason }` (`:643`). The text
  gives two reasons: `'malformed_evidence'` "when one interpretation repeats a key" and `'duplicate'` for a message already stored
  (`:641-642,650-653`). It also says repeated ingest of a stored message answers `ignored: 'duplicate'` unless a temporary verdict
  (`key_unavailable`) changed. Related rulings: DD-07 (`04_DECISIONS.md:82`), DD-16 (`:91`), DD-47 (`:176,185`), C6 row (`:204`).
  The design says nothing about the order of those checks.
- **Built:** absent. No file `src/app/ingest.ts`; `src/app/` has `types.ts` only. Searches: (1) `grep -rn "ingestEvidence\|IngestResult\|malformed_evidence"`
  over `src/`, `context/`, `decisions/`, `views/`, `AUTHORITY.md`, `STANDING.md`: hits only in `context/CONTRACTS.md:37,43`
  (guard rule R6 text) and `scripts/` (the guard that forbids exporting it); (2) `grep "kind: 'ignored'\|'ignored'"` over `src/`:
  only `DECISION_RESULTS` (`records/records.ts:21`) and `resultOf` (`engine/rules.ts:233-246`), which are decision results, not
  an ingest result; (3) `git log --all -- src/app/ingest.ts 'src/**/ingest*'`: no commit ever touched such a path.
  Not *available*: nothing exports it.
- **Contract text in `context/`:** `context/CONTRACTS.md` has sections for S1 (toolchain, guard), C1 core, C2 records and C3 store only
  (`grep '^## '`: lines 9, 26, 46, 101, 120). It has no section for the engine (C4) or the seam (C6). It mentions `ingestEvidence`
  only inside the R6 guard rule and its known limits (`:37,43`). `grep -rniE "seam|ingest|eventKey|eventIndex"` over `context/`
  (including `context/specs/`) finds the word "seam" only in `context/SCOPE.md:9,24` (host seams, unrelated) and no other
  mention. The seam's contract is stated only in the design copy named above.

### Other sites that decide an email is malformed or ignorable

- The outcome table: every rule with `outcome: 'ignore'`, which `resultOf` maps to `result: 'ignored'` (`engine/rules.ts:233-246`). Rule IDs and lines:
  `R1.trash :53`, `R1.copy :54`, `R1.set_aside :55`, `R2.spam :58`, `R3.duplicated_header :62`, `R4.unbound :64`, `R4.other :65`,
  `R4.earlier_sender :67`, `R4.credit.ignore :74`, `R6.no_owner :81`, `R6.same_email :91`, `R6.already_ended :95`,
  `R6.not_contradicted :146`, `R7.unverified :148`, `R7.ambiguous :149`, `R7.no_owner :150`, `R8.same_payment :154`, `R8.no_owner :167`,
  `R9.kept_as_evidence :181`, `R9.unverified_evidence :185`, `R9.no_owner :202`. Pinned by `outcomeTable.test.ts` (exhaustive over facts) and by
  scenario tests (e.g. `decideCorrections.test.ts:96-131,176-190,291,331`, `decideOutcomes.test.ts:558,684,712,766`, `decideStatements.test.ts:201`).
  `R1.trash` is not reachable through `decide`: `mailOf` (`decide.ts:149-153`) returns `'copy'`, `'set_aside'` or `observation.location`,
  and `Observation.location` is `'inbox' | 'spam'` (`records/records.ts:96`); derived.
- Silent non-decisions inside `decide`: `unitsOf` returns `[]` for an event with no claim kind in `SEVERAL_PRECEDENCE` (`decide.ts:85-88`); `candidatesOf`
  skips interpretations whose binding is unknown or not `active`/`broken`, rejected by the suffix rule, or whose bill is not in the host read
  (`owner.ts:88-94`); `resolveCandidate` returns `null` for no claims (`owner.ts:156-157`); the same-`eventIndex` drop (M28 b).
- Verdict-level: `isDuplicatedHeader` (`engine/relate.ts:29-31`) gives trust `dup_header` (`decide.ts:141`), which `R3.duplicated_header` ignores.
- Storage-level "malformed": record `decode` returns `{ok:false}` (`records/schema.ts`, `records/codec.ts:10`); `decodeDecisionInputs` returns `null`; the kernel
  throws the errors listed in `store/kernel.ts` (e.g. `:201,210,423`).
- `Observation.deferredReason` (`records/records.ts:98`) has no reader in `src/` (grep). `ports/feat002.ts:24` mentions "rejected as malformed"
  in a comment on `MailConnector.search`; no code.

Reach: enumerated for the throw sites and ignore rules in `src/`; observed for the probe inputs only; unresolved for the reachability of `rules.ts:218` and `state.ts:45` from inputs a future caller might build.

---------------------------------------------------------------------------------------------------------------

## M30 · Stored inputs with repeated keys

### Can the current code store such a decision?

Two separate questions.

**Can a store hold one?** Yes, if something hands it one. `Decision.inputs` is `json` (`records/records.ts:151`), the kernel checks
decision IDs only (`store/kernel.ts:201-210,421-424`), and `Claim` has no uniqueness rule. Probe (`zzstore.test.ts`, memory store
via `MemoryEmailStore`): one `transact` with two `Decision` records whose `subject` is identical (`{claim, 0:received, obs-1}`),
distinct ids `dec-1`/`dec-2`, `inputs` = the two proposals' `inputs` from the two-`received` event, committed
(`{"kind":"committed"}`) and both were read back. Two `Claim` records with equal `observationId`, `eventIndex`, `eventKey`,
`interpretation` and distinct `id`s also committed. The same decision ID twice in one commit threw
`a decision ID is repeated within one commit (DD-47)`.

**Does any shipped code path produce one?** No: nothing in `src/` calls `decide` and then writes a `Decision` (no caller, no
`src/app/` behavior). The sequence `decide(input with repeated kind) -> put('Decision', ...)` exists only if composed by a test, as in my probe. The
design's guard against this (the seam's `malformed_evidence`) is not built. Producibility by operation sequence therefore: *excluded for
shipped operations (none exist)*; *producible by composition* of the built `decide` with the built store (observed).

**Two events with one `eventIndex`.** Through `decide`, a stored context cannot hold two events with the decision's own `eventIndex`:
`contextOf` keeps only the decided unit's event in `interpretations` (`decide.ts:974`), and removes every other event with that index from
`otherEvents` (`:985`) (derived; probes P4a-d: `otherEvents=0`). It can hold two events that share a *different* index in `otherEvents`
(probe P11), and a dropped same-index event leaves no decision at all. A hand-written `inputs` value can carry anything: `decodeDecisionInputs`
does not look inside the arrays (`replay.ts:67-82`).

**Two claims of one kind in one interpretation.** Producible by `decide` as in M28 (a): the decisions' contexts hold both claims in
`interpretations`; `claimKind` names only the kind.

Reach: observed (probes) plus derived from the single path `decide -> contextOf`; `inputs` values of another origin are unresolved (no other producer exists).

### What `replay` does with them

`replay(verdict, inputs)` (`engine/replay.ts:24-61`): rebuilds `env.events` as `[this event, ...otherEvents]` (`:38`); calls `unitsOf(event, resolveEvent(... ctx.state ...))`
(`:42`); selects the unit with `units.find(u => u.kind === ctx.claimKind && u.claim !== null)` (`:43`), that is **the first claim of that kind**; for a
recorded single owner it falls back to the candidate's first claim of the kind (`:47-57`); throws `Error` if none (`:58`); then `decideUnit(unit, ctx.state, env, 0)` (`:59`).
`ctx.state` is the state after the earlier proposals' changes.

Observed (probes, `out.txt` / `out3.txt`; replay also run after a JSON round trip through `decodeDecisionInputs`, same results):

| Stored decision | `replay` result |
|---|---|
| first of two `received` in one interpretation (`auto/R9.auto`) | `auto/R9.auto`: same |
| second of two `received` (recorded `ask/R9.ask`) | `auto/R9.same_payment`: **different**, no error (it decided the first claim against a state that already holds its payment) |
| second of two `scheduled` (recorded `notice/R8.notice`) | `ignore/R8.same_payment`: **different**, no error |
| second of two identical `received` (`auto/R9.same_payment`) | `auto/R9.same_payment`: same |
| second of two `statement`, `failed`, `returned`, `cancelled`, `past_due` or `credit` | same outcome and rule as recorded (both claims gave the same outcome in the probes; replay still decides the first claim) |
| stored context whose `otherEvents` holds two events sharing an index (P11) | same outcome, no error |
| event with several open cycles and repeated claims (`0:owner`, `claimKind` null) | same |

So replay never throws for these inputs and never distinguishes the second claim from the first; for `received` and `scheduled` the two decisions can replay to different results from what was recorded. Replay equality is the invariant that `fixturesA.expectReplays` asserts (`:302-312`), and it fails here.

### How replay's callers handle an error

Same as M29: the only callers are test helpers, none catches. `expectReplays` (`fixturesA.ts:302-312`, from `afterEach :315-318`) turns a throw into a hook failure; for a silent mismatch it fails at `:306` (probe `zzhelper.test.ts`: expected `ask/R9.ask`, got `auto/R9.same_payment`). `decodeDecisionInputs` returning `null` fails `expect(decoded).not.toBeNull()` (`:308`). No production caller, so no production handling exists; no test pins replay's throw (grep) and none constructs a stored input with repeated keys.

Stored inputs of other shapes (stored `Decision` written by an older engine) cannot exist in the repository: there is no `Decision` fixture holding engine-built `inputs` outside the tests (the store suite uses `inputs: {}`, `testing/storeSuite.ts:153`). The git history shows engine commits only on the S3 branch; I did not examine earlier engine versions' `inputs` shape because no mission asked for it. Whether any persisted data exists outside the repository is a deployment fact, not shown here.

---------------------------------------------------------------------------------------------------------------

## Cross-mission discoveries

1. The design places the refusal of repeated keys in a seam that does not exist, and the engine's own behavior for such input is a *decision pair with equal `subject`* (same-kind claims) or a *silent drop of one whole event* (same `eventIndex`). Both are accepted by the store as written.
2. Replay identifies a claim by kind, not position; this is the reason repeated kinds do not round-trip. `DecisionContext` has no field that distinguishes them (`engine/types.ts:260-280`).
3. `decide`'s ordering state is keyed by two different things at once (`eventIndex` for resolution, `eventKey` for "decided"), and the `decided` filter is evaluated before the loop that adds keys (`decide.ts:118-120`); this is why same-key units in one event are both decided while same-index events are not.
4. `context/CONTRACTS.md` does not yet describe C4 or C6; the engine and seam contracts exist only in the design copies and S3 notes.

## Partial or `trail cold` missions

None is cold. Partial, with what would settle each:
- Reachability of `rules.ts:218` and `state.ts:45` from caller-built inputs (M29): unresolved. A grant-allowed fuzz of `ClaimView` fields against `decide` would settle it; I only probed hand-picked malformed inputs.
- Same-index events with several kinds in each event, and three or more events sharing an index (M28 b): observed only for the cases tabled.

## Coverage line

Read: `engine/{types,decide,owner,replay,state,rules,facts}.ts` (decide and owner in full for the paths cited; `relate.ts` and `combine.ts` by search), `records/{records,schema,codec}.ts`, `store/{port,kernel,memory}.ts`, `testing/storeSuite.ts` (identity and fixture parts), `ports/feat002.ts`, `app/types.ts`, `context/CONTRACTS.md` in full, `context/{SCOPE,SETUP,HOST-REFERENCE}.md`, the design copies at the cited lines. Searches over all of `src/` and `scripts/`: `decide(|replay(|decodeDecisionInputs`, imports of `engine/`, `throw|new Error|Error(`, `try|catch`, `eventKey|eventIndex|eventKey`, `ingest`, `ignored|malformed|deferredReason|setAsideReason`, `toThrow`, `afterEach`; `git log --all -- src/app/ingest.ts`; `grep -rniE` for seam/ingest/eventKey/eventIndex over `context/`, `decisions/`, `views/`. Ran: 417 existing engine tests (green) with a logging patch in the copy, plus probe tests `zzprobe`, `zzstore`, `zzmatrix`, `zzthrow`, `zzhelper`, `zzstack`.

Process note: my first copy command targeted `/tmp/ep-copy`, which already existed (another worker's disposable copy with `zzprobe5.test.ts`, `zzprobe6.test.ts`, `zzaudit.ts`). I overwrote its `src/` files with the revision's identical files and ran `npm ci` there, then switched to my own `/tmp/m28work` (with `node_modules` linked to `/tmp/ep-copy/node_modules`). The repository roots and their Git state were not touched.
