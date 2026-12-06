# Research report: group gE (missions 1 to 4)

Revision read: `/home/claude/billtap---emailpayments-src` at `f91b06bc17197723cd85dcfa5470a7666c38262e` (src and context), design copies from the same revision. All paths below are relative to `/home/claude/billtap---emailpayments-src` unless prefixed `design/` (= `/home/claude/billtap---emailpayments-design`).

Reproductions ran only in a disposable copy (`git archive HEAD` extracted to `/tmp/r18`, `npm ci`, `npx jest <probe file>`). Probe files were added only there (`src/store/__tests__/probe.test.ts`, `src/engine/__tests__/probe2.test.ts`, `probe3.test.ts`). The source roots and their Git state were not touched.

Note on the missions as written: they are labelled with types in parentheses, e.g. "(B, A)". I answered each against the contract of each type named.

---

## Mission 1 (B, A): `StoreWriter.put` of kind `Claim`, same `id` twice in one `transact`

### Answer

Two `put('Claim', x)` calls with the same `id` in one `transact` are accepted. The second replaces the first in the transaction's working copy; the last write wins; nothing refuses, merges or reports the repeat. This holds whether the second record has the same or different content. Only the final text reaches the commit.

Path, in order (`src/store/kernel.ts`):
1. `put` (285): `callMode = mode` (`'user'` during `fn`); kind checked against `RECORD_KINDS` (287); the `BillEmailState` guard does not apply to `Claim` (288).
2. Key = `keyOf('Claim', record)` (289); `keyOf` has no `Claim` case so it falls to `default: r.id` (`src/records/records.ts:254-275`, `default` at 271). Empty or non-string key throws (290); `'__proto__'` throws (291).
3. `before = await currentText(kind, key)` (293). `currentText` (248-252) reads `working` first, then the backend. After the first put, `before` is the first put's text.
4. Read-first rule (294): `if (before !== undefined && !seen.has(s) && !working.has(s)) throw ...`. After the first put, `working.has(s)` is true (349), so the check is bypassed. That is the only gate that mentions a stored or earlier record, and it is bypassed for the second put.
5. `committedText = await backend.get(...)` (299); `stored` is the committed record or undefined (300). The `cycleFloors` branch applies only to `CycleState` (303).
6. Mode `'user'`: `value = withManaged(kind, record, stored)` (345). `MANAGED_FIELDS` has entries only for `CycleState` and `PaymentAttempt` (`src/store/effects.ts:34-37`), so for `Claim` `withManaged` returns the record unchanged (`kernel.ts:79-80`). No field of a second `Claim` is taken from the first or from the committed row.
7. `encode(kind, value)` (347) validates against the `Claim` schema (`src/records/records.ts:100-112`); a schema failure throws `SchemaError` from the `put`.
8. `working.set(s, {kind, key, text})` (349) overwrites the slot. `seen.add(s)` (350).
9. At commit, "identical writes" are dropped by comparing each working slot to the committed text only (`kernel.ts:440-453`): the first put is never compared with the second. If the surviving working text equals the committed text, the slot is dropped and nothing is written. Otherwise one `RecordChange` is made per slot.
10. `Claim` raises nothing (`src/store/effects.ts:154-157`, `default` branch comment lists `Claim`).
11. Port documentation (`src/store/port.ts:42-45`): "A record already stored must have been read (or written) in this transaction first". "Written" is the bypass in step 4; the port text does not say what a second write does.

### Reach

observed (reproduced) for the memory store, which is the only backend in `src/` (`src/store/memory.ts`; the kernel is shared with a future SQLite store, `kernel.ts:1-3`, not present). The kernel logic is the same for any backend, so the working-copy behavior is derived for every backend; the final `commit` call is backend-specific and was run only for memory.

### Evidence (reproduction, `/tmp/r18`, memory store)

- P1: put `cl-1` twice with identical content: result `{"kind":"committed","emailRevisions":{}}`; one `Claim` stored.
- P2: put `cl-1` (`eventIndex 0, eventKey '0:received', kind 'received'`), then `cl-1` with `eventIndex 1, eventKey '1:failed', kind 'failed'`: `committed`; stored claim is the second (`eventIndex 1`, `kind failed`); the first is gone. No other field carried over (all other fields were equal in the probe, so this does not by itself show whole-record replacement; step 6 above, derived, covers it).
- P3: `cl-1` already committed; a new transaction puts `cl-1` (different `eventIndex`) without reading: throws `put of Claim cl-1: the record is stored and was not read first (C3)`.
- P4: `cl-1` committed; transaction reads it (`get`), puts a changed version, then puts the original back: `committed`; stored claim equals the original (the second put won; the slot equals committed text so it was dropped as identical).
- P6: two un-awaited puts of the same id: throws `the transaction function returned while a store writer call was still running (an unawaited call): nothing is committed` (`kernel.ts:404-408`).
- Existing tests: no test in `src/store/__tests__/` or `src/testing/storeSuite.ts` pins a double put of one id (searched "twice", "read first", "second put", "last write"; hits only for unrelated cases: `storeSuite.ts:696-725` is about repeated decision IDs in `identities`, not `put`). The only test that writes a `Claim` writes it once (`src/testing/storeSuite.ts:1410-1429`).

### Contradictions and disconfirming cases checked

- Decision identities: a repeated `decisionId` in `identities` is refused (`kernel.ts:200-201`, "DD-47"). That check is on the `identities` argument, not on `put`; a repeated `Decision` id in `put` calls is not refused by this code either (same working-copy logic, no `Decision`-specific branch in `put` for user mode). Not reproduced for `Decision`.
- Producers of `Claim` in `src/`: none outside tests. `grep "'Claim'"` finds only `records.ts` (schema/type) and `storeSuite.ts` (the single test write). `ingestEvidence` (`design/FEAT-001-design-08_HANDOFF.md` C6, "`src/app/ingest.ts`") does not exist: `src/app/` holds only `types.ts`. So no built code writes Claims; the contract for how ids are derived (design C6: each claim's id from observation id, eventKey and interpretation index) is specified, not built.

### Coverage line
Read: `src/store/kernel.ts` whole (1-540), `src/store/effects.ts:25-70,140-175`, `src/store/port.ts:38-52`, `src/store/memory.ts:1-40`, `src/records/records.ts:60-135,240-275`, `src/records/codec.ts`; searched `src/` for `'Claim'`, `ingest`, tests for double-put wording; ran probes P1-P6.

### Surprised me
The read-first rule's wording ("read (or written)") is the whole of the guard against overwriting within a transaction; a distinct-content second write to a never-stored id is wholly unconstrained for `Claim` (no managed fields).

---

## Mission 2 (A, G): consumers of `statementDate` and `closedAsOf` on `CycleState`, and handling of a non-civil-date value

### Answer: where the fields are written

`CycleState.statementDate?` and `closedAsOf?` are both `opt(civilDate)` in the record schema (`src/records/records.ts:187`, `198`); `balanceAssertion.statementDate` is `civilDate` too (`199`). The `civilDate` schema accepts only strings that parse as a real `YYYY-MM-DD` date, years 1 to 9999 (`src/records/schema.ts:61-63`; `src/core/civilDate.ts:33-45`: `year < 1` rejects `0000-00-00`).

Engine-side writes (the pure state function `applyChanges`, `src/engine/state.ts`):
- `apply_statement` copies `c.statementDate` to `cs.statementDate` when defined (`state.ts:143-145`).
- `set_balance_assertion` copies `c.statementDate` into `cs.balanceAssertion` (`state.ts:152-155`).
- `set_closure` sets `cs.closedAsOf = c.asOf` when defined, else deletes it (`state.ts:158-162`); `clear_closure` deletes it (`165-168`).
- `move_cycle_state` copies both fields (and the balance assertion) to the replacing occurrence and deletes them from the source (`state.ts:27-30` `MOVED_FIELDS`; `184-197`).

Producers of the change values (`src/engine/decide.ts`): all take the date from `statementDateOf(claim)` (`src/engine/relate.ts:151-153`: `claim.effectiveDate` when `dateMeaning` is `'statement'` or `'sent'`, else `undefined`): `apply_statement` (878-879), `set_closure ... asOf` (903, 926), `set_balance_assertion` (939); plus `unclose` re-asserting from `closedAsOf` (640-643). Nothing validates that `claim.effectiveDate` is a civil date inside the engine: `ClaimView` is a `Pick` of the stored `Claim` type (`src/engine/types.ts:39-42`), a type, not a check; `grep isCivilDate|parseCivilDate|requireCivilDate` finds no use in `src/engine/`.

### Answer: every consumer

(`<`, `>`, `<=` on these values are JavaScript string comparisons, which equal date order only for valid zero-padded civil dates.)

`statementDate` (cycle's own):
- `decide.ts:381-386` `balanceRestsOn`: `own > asOf ? own : asOf` (string compare). Feeds `olderThanBalance` (392-395: `date === undefined || date < restsOn`), used at 456 (past-due), 887 (statement), 918 (earlier open cycles).
- `decide.ts:882-883`: `olderStatement = stored !== undefined && (statementDate === undefined || statementDate < stored)`; if true, `apply_statement` is not emitted (`893`: `if (!olderStatement) out.changes.push(change)`).
- `relate.ts:74-77` `windowOpens` returns `statementDate` verbatim as the window's opening date. Its consumers compare with `<=`, `>`: `owner.ts:218, 256, 265, 411, 543, 549`; `relate.ts:113-115` `watchEndsFor` (`nextOpen > addDays(mark, 14)`, then `later < cap`; the returned `later` can be the raw `nextOpen`, so a non-civil string that compares greater than `mark+14` and less than `mark+35` would be returned as a watch end; derived, not run).
- `displace.ts:44` `holdsEmailState`: only `!== undefined`.
- `state.ts:143-145`, `MOVED_FIELDS` (copy).

`closedAsOf`:
- `decide.ts:368` `balanceAsOf`: `statementClosure(cs) ? cs.closedAsOf : undefined`; later of it and `balanceAssertion.statementDate` by string `>` (369-372). Feeds `balanceRestsOn` (381), and `correctionFacts` 433-436: `claim.effectiveDate > asOf` decides `dateKnown` for a return dated by when it was sent.
- `decide.ts:400` `statementClosureAsBalance`: `!== undefined` only.
- `decide.ts:410` `undatedStatementClosure`: `=== undefined` only.
- `decide.ts:640-643` `unclose`: `cs.balanceAssertion.statementDate < (cs.closedAsOf ?? '')`; then `set_balance_assertion` with `statementDate: cs.closedAsOf`.
- `state.ts:158-168` (write/delete), `MOVED_FIELDS`.
- No consumer in `combine.ts` or `displace.ts` (displace does not read `closedAsOf`; it reads `closedBy` at 45).

`balanceAssertion.statementDate`:
- `decide.ts:367, 640`; `combine.ts:359` copies it into `facts.balanceAsOf.asOf`, consumed at `combine.ts:148-158` (`r.paidOn <= asOf`, `r.failedOn > asOf`, `e.paidOn <= asOf`, `e.endedOn > asOf`, `p.paidOn > asOf`; string compares). `app/types.ts:95` declares the outward `EmailCycleView.balanceAsOf` type only; no code builds it in `src/` (`src/app/` has only `types.ts`). `ports/host.ts:53` `debt.balanceAsOf` is an unrelated host field.

Persistence: nothing in `src/` writes engine output to the store (state.ts:34 comment: "the app writes it"; the application layer is unbuilt). The store would reject a non-civil value: `put` runs `encode` (`kernel.ts:347`), which checks `civilDate` and throws `SchemaError` for `CycleState.statementDate`, `closedAsOf`, `balanceAssertion.statementDate`.

### Answer: a value that is not a civil date (observed)

The string `'0000-00-00'` appears nowhere in `src/`, `context/` or the design copies (`grep "0000-00-00"`: no hits). I reproduced the observation by giving a statement claim `effectiveDate: '0000-00-00'` with `dateMeaning: 'statement'` (probe2, fixtures of the S-12 test, `src/engine/__tests__/decideStatements.test.ts:19-40` pattern):
- `decide` output (cycle `bill-A@2026-09-07`, i.e. the earlier, settled occurrence): `apply_statement {statementDate:'0000-00-00', expected:{0,'statement'}}`, `update_binding`, `set_closure {closedBy:'nothing_due', asOf:'0000-00-00'}`.
- `applyChanges` then gave a `CycleState` with `statementDate:'0000-00-00'`, `closedAsOf:'0000-00-00'`, `closedBy:'nothing_due'`.
- `encode('CycleState', ...)` of that state throws `SchemaError: bad_value at $.statementDate`.
- `windowOpens` of that cycle returned `'0000-00-00'` (so `windowOpens(...) <= date` is true for every real date).
- Same behavior, with the same write and the same `encode` failure, for `'2026-02-31'` and `''`. For `'garbage'`, `decide` returned one proposal whose `changes` list was empty (I did not record its outcome or why; unresolved).
- The owner chosen differs from the valid-date case (the earlier cycle was chosen, not `2026-10-07`): ownership compares the claim's date by string against windows (`owner.ts:218-265, 543-549`). I did not trace this further.

So: engine-internal consumers never reject; they compare as strings. A non-civil value is written into engine state, treated as "known" (defined) by every `!== undefined` test, and ordered lexicographically. The only gate is the store's `encode`, after the engine.

### Reach
Enumerated for the fields named (searched `statementDate|closedAsOf` across `src/`, non-test and test files; every non-test hit is listed above). Observed for the three non-civil strings tried. Derived for the `watchEndsFor` leak. Unresolved: the `'garbage'` case outcome.

### Contradictions and checks
- `src/engine/types.ts:175` doc: `statementDate` is "absent when the statement is dated only by its due date"; consistent with `statementDateOf`. Absent versus invalid is not distinguished anywhere: invalid dates are never `undefined`.
- Tests that mention these fields (`decideStatements`, `reviewCycle2,3,5,7,10-13,15-17`, `displace`, `combined`, `decideCorrections`, `decideOutcomes`) all use valid dates (searched `effectiveDate: '[^2]` and `0000`: none).

### Coverage line
`grep -rn "statementDate|closedAsOf" src` (all files), read `decide.ts:360-475, 625-650, 860-945`, `state.ts:20-225`, `relate.ts:60-160`, `displace.ts:35-50`, `combine.ts:140-165, 340-375`, `core/civilDate.ts:1-60`, `records/schema.ts:55-65`, `records.ts:180-200`; ran probe2.

---

## Mission 3 (C): text stating how the C6 shape maps to `EngineEvent[]`

### Answer: exists differently

No text states the mapping. Two shapes are written, in different places; no document connects them.

C6 seam (design, frozen), `design/FEAT-001-design-08_HANDOFF.md:636`: `interpretations: { bindings: { bindingId: string; revision: number }[]; claims: ClaimInput[] }[]` (plural `bindings` per interpretation; `ClaimInput` = `Claim` without ids, `eventKey`, `attemptId`, line 640; so each claim carries its own `eventIndex`, per the Claim record at `design/...08_HANDOFF.md:195`: "the event's position in the email as the parser lists events, the same in every interpretation"). Also `design/FEAT-001-design-04_DECISIONS.md:99` (DD-24: same shape; "`eventKey` ... identical across interpretations; the decision subject is the event key, so one email event yields one decision whatever the number of interpretations").

Engine input, `design/FEAT-001-S3-DESIGN-NOTES.md:38-43`: `events: { eventIndex: number; interpretations: { binding: {bindingId, revision}; claims: Claim[] }[] }[]`, comment "the email's events, by eventIndex (DD-24, DD-47)". Built as `EngineEvent` (`src/engine/types.ts:44-50`): `eventIndex` on the event, one `binding` per interpretation, and `ClaimView` that omits `eventIndex` (the `Pick` at 39-42 has no `eventIndex`).

Differences visible by comparison (not stated anywhere): C6 has many bindings per interpretation, the engine one; C6 has `eventIndex` on each claim, the engine on the event, none on the claim.

Statements nearest to a mapping (none is a rule):
- S3 notes `A2` (`design/FEAT-001-S3-DESIGN-NOTES.md:473-475`): "twin bindings reach the engine as interpretations from the evidence seam".
- Notes item 3 (`design/FEAT-001-S3-DESIGN-NOTES.md:24`, "Left to S6 (application)"): IDs, identities, `guardedCommit` are S6's; `ingestEvidence` is not built (`src/app/` only has `types.ts`).
- `design/FEAT-001-design-08_HANDOFF.md:428-440`: owner resolution "once per `eventIndex`, over every interpretation's candidates".
- Spec `context/specs/BillTap-Email-Payment-Detection/06-Contracts-and-ownership.md:36` (`extractClaims`): claims carry "the event it belongs to"; "runs for each candidate owner whose label or template differs".
- `context/` contains no occurrence of `eventIndex`, `ClaimInput` or `interpretations[]` in the C6 sense (`grep -rn -i "eventIndex|claiminput|interpretations|ingestEvidence" context`: only `context/CONTRACTS.md:37,43`, which name `ingestEvidence` as a public-API check, and `03-...md:129`, `02-...md:162`, prose about "interpretation").

### Reach
enumerated for the files searched: `design/*.md` (3 files), `context/**/*.md`. Excludes `decisions/`, `items/` and other workspace paths not named in `CONTEXT.md` (not read).

### Built side
The only code that forms an `EngineEvent` from a source is `src/engine/replay.ts:38, 40` (rebuilds from stored `DecisionInputs`) and `decide.ts:972-986` (writes `DecisionContext`); both consume `EngineEvent` already formed. No code in `src/` converts from the C6 shape.

### Coverage line
grep `eventIndex|bindings\[\]|interpretations|ClaimInput|seam|twin|group` over the three design files; reads of design 04 line 99, 176, 185; design 08 lines 195, 425-440, 615-650; notes 20-75, 470-478; context/06 line 36.

---

## Mission 4 (J): every site deciding which event a claim belongs to or comparing `eventIndex`

### Answer: how membership is represented

In the engine, a claim's event is its position in the input: `EngineEvent.interpretations[].claims` (`src/engine/types.ts:44-50`). `ClaimView` has no `eventIndex` field (`types.ts:39-42`), so no engine code can test "does this claim have event index N". The stored `Claim` has `eventIndex` and `eventKey` (`src/records/records.ts:101`) but nothing in `src/` reads them (only the schema and one test fixture, `src/testing/storeSuite.ts:1411`).

### Sites that compare or use `eventIndex` or `eventKey` (non-test, all of `src/`)

| Site | What it decides | Test |
|---|---|---|
| `decide.ts:83` | `eventKey` of a single owner's unit: `${eventIndex}:owner` if several cycles, else `${eventIndex}:${claim.kind}` | built from `event.eventIndex` |
| `decide.ts:88` | `eventKey` of a no-single-owner unit: `${eventIndex}:owner` | same |
| `decide.ts:91-98` `unitRank`/`compareUnits` | order of units: kind rank, then `event.eventIndex` | numeric `-` |
| `decide.ts:113-116` | `resolved` map keyed by `p.event.eventIndex`: first unit of an event re-resolves the whole event once, later units reuse it | `Map.get(eventIndex)` |
| `decide.ts:118, 120, 127, 129` | `decided` set keyed by `unit.eventKey`: a unit already decided is skipped | string equality of `eventKey` |
| `decide.ts:972` | `DecisionContext.eventIndex` recorded | copy |
| `decide.ts:985` | `otherEvents` of the stored context: events whose `eventIndex !== unit.event.eventIndex`, trimmed to interpretations of the candidate bills | `!==` |
| `owner.ts:97` `candidatesOf` | "other events" of the email for `emailClaims`: `email.filter(e => e.eventIndex !== event.eventIndex)`, then interpretations of bindings on the same bill (98-100) | `!==` |
| `replay.ts:38, 40` | rebuilds the events list: this event (from `ctx.eventIndex`) first, then `ctx.otherEvents` | copy |
| `replay.ts:53` | rebuilds `eventKey` as `${event.eventIndex}:${claim.kind}` for the later-claim-of-single-owner case | built string |
| `replay.ts:73-80` `decodeDecisionInputs` | checks `typeof ctx.eventIndex === 'number'`; `otherEvents` is an array | type test only |
| `types.ts:244, 261, 265`; `records.ts:139-143` | the decision subject `{kind:'claim', eventKey, observationId}` and `DecisionContext.eventIndex` types | types |

The consumers of `emailClaims` are `owner.ts:310` and `owner.ts:691` and `decide.ts:270`: each takes `[...cand.claims, ...cand.emailClaims]` (the event's own claims plus other events' claims on the same bill) with no further event test.

### Sites that decide the same fact under other names

- Candidate claims per event: `candidatesOf` (`owner.ts:80-103`): `claims: interp.claims` binds a claim to its candidate by nesting; `allClaims = event.interpretations.flatMap(i => i.claims)` (86) groups every claim of the event for the suffix rule.
- `unitsOf` (`decide.ts:75-89`): claims of the single owner's interpretation, ordered by `KIND_RANK`; for "no single owner" the kinds are collected across all interpretations of the event (`decide.ts:85`).
- "Same email, other event" reasoning: `owner.ts:96-100` (email claims of other events on the same bill). Identity is by `eventIndex` inequality only.
- Store side: kernel has no event concept; `identities` check decision ids (`kernel.ts:200-210`).
- Design/spec statements of the same fact: `design/FEAT-001-design-04_DECISIONS.md:176` (DD-47: `eventKey = eventIndex:kind`, computed by the seam; "repeated keys in one interpretation are refused"), `:185` (amended), `design/...08_HANDOFF.md:195, 428-440`. The refusal and the `eventKey` computation by the seam are specified, not built (no `ingest.ts`).

### Where the sites agree and disagree (observed, `/tmp/r18` probe3, engine fixtures)

- Two distinct `eventIndex` values (0 and 1) each holding a `received` claim: two proposals, keys `0:received` and `1:received`.
- Two events both with `eventIndex 0` (different claims): one proposal, key `0:received`. The second event is not decided: `decide.ts:113-117` reuses the first event's `resolved` entry for the second event's units, and `decided` (118) skips the repeated key. No refusal or notice. Also `owner.ts:97` would exclude both events from each other's `emailClaims`.
- One interpretation with two claims of the same kind in one event: two proposals, both with key `0:received` (`decide.ts:83` makes both units; `now` is computed before `decided.add`, 118-120). DD-47's refusal of repeated keys is the seam's (unbuilt); the engine does not check.
- The outcome in these probes was `ask / R9.ask` (my fixture's binding, not tuned); only the count and keys matter here.

### Reach
enumerated: `grep -rn "eventIndex|eventKey" src` (non-test files all listed above; test files used `eventIndex` only as fixtures `ev(n, ...)`, not listed). observed for the three duplicate-input probes. Design copies: lines listed.

### Coverage line
`grep eventIndex|eventKey|otherEvents|\.events|email:` over `src/` (engine, store, records); read `decide.ts:60-135, 960-1007`, `owner.ts:56-135`, `replay.ts:25-82`, `types.ts:36-50, 240-275`; design 04 DD-24, DD-47; design 08 lines 195, 428-440; ran probe3.

---

## Cross-mission discoveries

1. `ClaimView` drops `eventIndex` (mission 4) while the C6 `ClaimInput` has it (mission 3). The stored `Claim` keeps it. The engine's only event identity is `EngineEvent.eventIndex` plus nesting.
2. Neither the engine (`decide`) nor the store (`put`) refuses a repeated `eventKey` or a repeated `Claim` id (missions 1, 4); DD-47's refusal is placed in the seam, which is not built.
3. The engine accepts non-civil date strings from `ClaimView.effectiveDate` and writes them into `CycleState`-shaped state (mission 2); the store's `encode` is the first and only validator (missions 1 and 2 share `kernel.ts:347`).

## Partial or trail-cold missions

- Mission 2, `'garbage'` input: one proposal with empty `changes`; its outcome, rule and why (probably ownership by string comparison in `owner.ts`) were not traced. Settling observation: print the proposal's `outcome`/`ruleId`/`owner` for `claim('statement', [loc(0,'due')], 'garbage')` with the S-12 fixture.
- Mission 2, `watchEndsFor` leak of a non-civil `nextOpen`: derived from `relate.ts:113-115`, not run. Settling observation: a two-occurrence bill with the next cycle's `statementDate` set to an invalid string that sorts between `mark+14` and `mark+35`, call `watchEnds`.
- Mission 1, `Decision` double-put: not reproduced (outside the mission).
