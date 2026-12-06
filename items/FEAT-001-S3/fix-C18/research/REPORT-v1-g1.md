# Handback: dispatch 62-plan2-v1-g1 (Group 1, M01 to M04)

verdict: partial (see "Open" below)

## Files written (under /home/claude/billtap---emailpayments/items/FEAT-001-S3/fix-C18/dispatch/62-plan2-v1-g1/out/)
- FOLLOWUP.md (written; 5 neutral follow-up missions)
- RESULT.md (written; first line `verdict: partial`)
- REPORT.md: NOT WRITTEN. The Write tool refused it ("Subagents should return findings as text, not write report files"). The full report is below in this message; the caller must save it as out/REPORT.md if the file is required. RESULT.md notes this.

## Process disclosure
- /tmp/ep-copy already existed (leftovers of other workers; contained zzprobe*.test.ts, zzaudit.ts). Before switching to my own directory I overlaid it with root sources via tar (files with matching names now hold pristine f91b06b content), ran `npm ci` there (rebuilt its node_modules), ran jest once with an instrumented src/engine/decide.ts, then restored that file from the root. I also deleted a pre-existing /tmp/ep-log.jsonl. My own work is in /tmp/m1g1-qGsber (instrumented decide.ts, probeM1.test.ts, probeM1b.test.ts, logs; node_modules symlinked to /tmp/ep-copy/node_modules). /tmp/ep-m05 looks like a parallel worker's and was not touched. The roots and their Git state were not touched.
- No new memory items.

## Open (reason for "partial")
- M01: whether the post-loop pass (decide.ts:126-133) and the "no unit of p.kind" branch (decide.ts:118) are reachable; derived from code, not exercised.
- M01/M02: stability of the production runtime's sort for equal-key units; not documented in the roots.
- M03: whether Phase 1 emails may carry two payment-role claims (spec 02:239 against active scenarios SEQ-35, SEQ-40); parser behavior is outside the roots.

---

# REPORT: Group 1, unit ordering inside one decide call (M01 to M04)

Revision read: `/home/claude/billtap---emailpayments-src` at `f91b06bc17197723cd85dcfa5470a7666c38262e`. Paths are relative to `src/` for code and tests, `context/` for specs, and `design/` for the three design copies (`H` = 08_HANDOFF, `D` = 04_DECISIONS, `N` = S3 design notes). Spec files are `context/specs/BillTap-Email-Payment-Detection/0X-*.md`, written `spec 03:39` for file 03 line 39.

Method. Every cited line was read in the root. For behavior, I also ran code in a disposable copy (/tmp/m1g1-qGsber): (a) logged every `decide` call of the engine tests, (b) ran the engine suite under small edits to the sort and state handoff to see which tests notice, (c) ran two probe tests of synthetic inputs. These are labelled "probe" or "mutation" and are observations of the code, not statements of what the specs require. No expected figure is derived from engine output.

Line corrections to the missions' cited lines (decide.ts): unit key is 79-83 inside `unitsOf` (75-89); `unitRank` is 91 and `compareUnits` 93-97; `provisional.sort(compareUnits)` is at 107 (cited 106); the decide loop is 111-125 (`const now` at 118, inner `for` at 119-124; cited 118-123); post-loop pass 126-133.

Type locations: `src/engine/types.ts` holds `EngineEvent` (44-50), `ClaimView` (39-42), `EngineState` (53-68), `DecideInput` (92-101), `Change` (108-209), `DecisionContext` (260-280). `src/core/types.ts` holds plain aliases (`Cents`, `CivilDate`, `Instant`, `OccurrenceKey`, ...) and `AnchoredInstant`. `src/app/types.ts` has no event or claim input type. `Claim`, `Observation`, `PaymentAttempt`, `CycleState` are schema-inferred in `src/records/records.ts` (schemas 100, 95, 112, 184). `Unit` is declared in `decide.ts:31-38`. `Candidate`, `CandidateResolution`, `EventOwner` are in `owner.ts:17,31,52`.

---

## M01 · path trace: events to decided order

### Path (observed by reading; mutation/probe confirm the marked points)
1. `decide(input)` `decide.ts:100`. `env = envOf(input)` (53-64, static for the call, including `env.events`). `state = stateOf(input)` (66-72), a `let` at 102.
2. Provisional units 104-106: `input.events.flatMap(event => unitsOf(event, resolveEvent({event, state, ...})))`. Events visited in supply order; owners resolved against the starting state.
3. `unitsOf` 75-89:
   - single owner: one unit per claim of that candidate's interpretation, claims sorted by `KIND_RANK` (80-81), key `${eventIndex}:${claim.kind}` (83). Exception, several open cycles of one bill (`res.cycles !== undefined`, DD-47): `.slice(0, 1)` keeps only the first claim by rank, key `${eventIndex}:owner` (78, 82-83); the other claims get no unit (derived; not run).
   - several or no owner: one unit per event, `claim: null`, kind = first of `SEVERAL_PRECEDENCE` (`owner.ts:73-75`) present among all interpretations' claims, key `${eventIndex}:owner` (85-88). No claims, no unit (87).
   - Interpretations other than the owner's contribute no units; they matter only via owner resolution (`owner.ts:80-141`).
4. Sort 107: `provisional.sort(compareUnits)` over units of all events together. The same comparator sorts `now` (119) and leftovers (127).
5. Loop 111-125. For each provisional `p` in sorted order: at the first unit reached for an event, the event is re-resolved against the current `state` (after every unit already decided, any event) and cached by `eventIndex` in `resolved` (113-117); `now` = that event's re-resolved units not yet in `decided` (a Set of `eventKey`s) with kind equal to `p.kind`, or all its undecided units if the re-resolved set has none of `p.kind` (118); each of `now`, sorted again, goes through `decideUnit(unit, state, env, proposals.length)` (121), is pushed, and `state = applyChanges(state, proposal.changes, proposals.length - 1)` (123).
6. Post-loop 126-133: units an event gained on re-resolution that no provisional unit pulled in are decided last, after every other event's units whatever their rank.
7. `decideUnit` 506-532: `refineUnit` (490-503), `factsOf` (177-218), `firstMatch` (rules.ts:216), `buildProposal` (573-628), `contextOf` (964-1004), `withSigner` (534-546). `index` is unused (`void index`, 530).

### Full sort key and tie-breaks
- Primary: `KIND_RANK[kind]` ascending (`owner.ts:68-70`): statement 0, past_due 1, failed 2, returned 2, cancelled 3, received 4, scheduled 5, credit 6. For several/none units the kind is the `SEVERAL_PRECEDENCE` pick, then ranked by `KIND_RANK`.
- Secondary: `unit.event.eventIndex` ascending (`decide.ts:91,96`). `unitRank` returns a triple whose third element (0) is never compared (93-97).
- No further explicit tie-break. Remaining ties keep array order: events in supply order, then within an event the `unitsOf` order, which for failed/returned is the claim's position in the `claims` array (relies on `Array.prototype.sort` stability; tsconfig target ES2022, `tsconfig.json:3`; no test or doc on the production runtime).
- Dates are not part of the key (`effectiveDate`, `dateMeaning`, `sentAt` never read by `unitRank`/`compareUnits`).

### What the sort spans
- Units of different events of one email: yes, one global sort. Result is all statement units by index, then all past_due, and so on; not event by event.
- Different interpretations: no separate units; one reading per event decides.
- Claims inside one interpretation: yes, by rank.
- Probe (observed): two `received` events, different confirmation numbers, same amount, supplied `[idx1, idx0]` or `[idx5, idx2]`: decided in ascending eventIndex regardless of supply order; lower index got Auto (`create_attempt, allocate`, `R9.auto`), higher got Ask (`R9.ask`). With index 0 on the later-dated receipt (2026-10-06) and index 1 on the earlier-dated (2026-10-05), the later-dated one got Auto: index, not date, decided.
- Probe: one interpretation with two same-rank claims (`failed`, `returned`) for two different payments: `[failed, returned]` gave `R6.failed.reopen` to the failed claim and `R6.open.alert` to the returned; `[returned, failed]` gave `R6.failed.reopen` to the returned and `R6.open.alert` to the failed. Claim array position decided.
- Probe: duplicate eventIndex (two events both 0, received then scheduled) gave one proposal; the second event produced no decision and no error (`resolved` keyed by index, `decided` by key, 109-117; `owner.ts:97` excludes other events with the same index from `emailClaims`).
- Probe: two `received` claims in one interpretation gave two proposals both keyed `0:received` (`decided` is filled after `now` is computed, so both pass the filter at 118). The seam is specified to refuse repeated keys (H:631-632, D:176) but no seam code exists (M02) and `decide` does not check.

### State handed from unit to unit
- Returned value, never mutated. `applyChanges` (`state.ts:49-225`) copies `attempts`, `allocations`, `overlays`, `cycles`, `bindings` (50-54) and each updated record (59, 67, 74); header says input state is never modified (48). Next unit reads that value (decide.ts:121,123).
- Carried: attempts (`create_attempt` 84-95, `reschedule_attempt` 96-103, `attach_evidence` incl. upgrade to accepted 104-113, `set_attempt_status` 114-121), allocations (122-130), overlays (`put_overlay` 200-218), cycles (`set_settled_amount`, `apply_statement`, `set_balance_assertion`, `set_closure`, `clear_closure`, `end_hold`, 137-180), bindings (`update_binding` sets `statementSeen`, 219-221).
- Not carried: `host`, `pending`, `reportedFailures`, bindings other than `statementSeen`. `set_hold` is a no-op in state (170-172). `env` is static. Failures reported by other events of the same email reach a decision via `cand.emailClaims` (`owner.ts:96-101`), reading `env.events`, not state.
- `decide` emits no `suspend_allocation`, `reallocate`, `set_displaced`, `move_cycle_state` (belong to `displace.ts`).
- Each proposal records the state it saw: `contextOf` (964-1004, state at 993-1002, filtered to candidate bills). `replay` rebuilds one unit from stored state (`replay.ts:24-61`), does not re-sort or run other units.
- Mutation (observed): with the handoff removed, two tests fail: S-35 SEQ-40 (`decideCorrections.test.ts:375`) and `reviewCycle1.test.ts` "a later proposal refers to a record an earlier one created" (197).

### State reads by unit kind (enumerated from code; "written by an earlier unit" = Change kinds the earlier unit emits)
- statement (rank 0): owner `resolveStatement` reads host only (`owner.ts:182-189`, `void state`); facts `statementFacts` none (`decide.ts:293-303`). Changes read `cycleOf(...).statementDate` (882-883), `olderThanBalance` (887; defined 392-395 over `balanceRestsOn` 380-386, `balanceAsOf` 365-372), `closedBy` (897), `isOpen` for earlier cycles (916, 918, via `combinedOf` `combine.ts:385-389`, `cycleFacts` 280-382), `endHold` (477-480), `res.cand.view.statementSeen` (900). Written by earlier statement units of lower index: `apply_statement`, `set_closure`, `clear_closure`, `update_binding`.
- past_due (1): owner host only (`owner.ts:182-189,203-207`); facts `pastDueFacts` (444-469): `combinedOf` 452, `olderThanBalance` 456, `isClosed` 413-417, 466; changes `closedBy` 940, `endHold` 941. Written by earlier statement and past_due units.
- failed/returned (2), cancelled (3): owner `resolveCorrection` (`owner.ts:618-701`): `billAttempts` 619, identifiers 623-628, `occurrenceOfAttempt` (`relate.ts:94-98`) 645, `watchEndsFor` (`relate.ts:106-116`, via `windowOpens` 74-91) 637, `emailHeldByBilltap` 659, `entryNow` 661, `newPaymentCycle` 694, `homeCycle` 698. Facts `correctionFacts` (419-442): `isClosed` 421, attempt `lifecycle` 428/437, `applyChanges` simulation then `combinedOf` 429-430, `balanceAsOf` 433, `undatedStatementClosure` 435, `entryEnded` 438. Changes `correctionChanges` 314-334, `unclose` 635-645, `endHold`. Written by earlier statement/past_due units and earlier failed/returned units (`set_attempt_status`, `reverse_allocation`, `put_overlay`): a second correction of one payment sees `ended` and gets `R6.already_ended` (`rules.ts:94-97`).
- received (4): owner `resolveReceived` (`owner.ts:386-529`): attempts 389, withdrawn 424-433, confirmation numbers 435-443, same-payment test 445-463 (`samePaymentAsAttempt` `relate.ts:125-138`), failures 468-479 (`reportedFailuresOf` 307-313, static), user entries 487-515, `assignReceipt` 538-551, `heldPayment` 348-360, `laterCycle` 243-250, `confirmChecks` 372-379. Facts `receivedFacts` (244-262): `isOpen` 252, `matchAmount` 259 (`relate.ts:161-183`), `withoutPayment` (`owner.ts:363-365`). Changes `autoChanges` (711-758): `state.attempts.find` 717, `variableSettlement` 699-709, `endHold` 731, 752. Written by earlier received units (created attempt and allocation give `same_payment`/`R9.same_payment` or `other_accepted` for a later receipt; a settled cycle moves `assignReceipt` elsewhere), earlier statement/past_due units, earlier corrections.
- scheduled (5): owner `resolveScheduled` (`owner.ts:553-609`): attempts 564-565, 572, `noticeSentAt` guard 579, `occurrenceOfAttempt` 567, 586, user entries 591-600, `newPaymentCycle` 602 (`owner.ts:261-270`). Facts `scheduledFacts` (264-277): `holdMoney` 275 (`relate.ts:195-212`). Changes `scheduledChanges` 827-865. Written by earlier received (accepted attempt gives `R8.same_payment`; a settled only-open cycle makes owner resolution fail), statements, corrections.
- credit (6): owner `resolveCredit` (`owner.ts:704-739`): accepted attempts 706-710, `watchEnds` (`relate.ts:101-103`), user entries 717-727, `homeCycle` 736. Written by earlier received (a created `@n:0` attempt is refundable; card refers to `{proposal, local}`), earlier corrections.
- several/none (`:owner` unit): owner re-resolution at first unit (decide.ts:115) reads the same state per candidate; facts `neutralFacts` (227-242) and `several` (664-692) read only host.

Re-resolution is itself an order effect. Probe (observed): `ev0` a received settling the only open cycle, `ev1` a scheduled of a different amount. Alone, `ev1` was `1:scheduled`, `notice`/`R8.notice`, owner single, `create_attempt, allocate`. After `ev0`, the same event came out `1:owner`, `ignore`/`R8.no_owner`, owner none, no changes (`decide.ts:113-117`; `owner.ts:602-603` returns null with no open cycle). Same with indexes swapped.

`refineUnit` (490-503) re-resolves every non-primary, non-past_due claim against the state at its decision time (`resolveCandidateFor`, `owner.ts:167-175`); the primary claim (lowest rank) and past_due keep the earlier resolution (498). A statement is re-pointed to `none` if its occurrence is due before the statement date (494-497).

Out-of-rank decisions: if the re-resolved set has no unit of `p.kind`, all the event's undecided units are decided at `p`'s position (118); a unit the event gained is decided after all others (126-133). Reach: derived from code; no input constructed that reaches the post-loop pass.

### Tests that pin unit order
- `decideCorrections.test.ts:375` (S-35 SEQ-40; events 385-386): `ret` (`1:returned`) before `rec` (`0:received`) with keys, rules, changes (391-410).
- `decideStatements.test.ts:197, 211, 232` (S-28 A/B, S-32): claims supplied `[past_due, statement]`, asserts `[st, pd]` (198-199, 212-213, 254-255).
- `reviewCycle1.test.ts:197`: `ps[1]` card refers `{proposal: 0, local: 0}`.
- Mutation results (engine suite, 417 tests, edits in the copy only): rank then index (as written): 0 fail. Index first, then rank: 1 fails (S-35). Rank descending: 5 fail (S-28 A, S-28 B, S-32, S-35, reviewCycle1:197). Rank only (index tie-break removed): 0 fail. Index tie-break descending: 0 fail. Within-event claim sort removed: 0 fail. No handoff: 2 fail.

Contradictions: header and comments say "in 03's order" (`decide.ts:1-2,99,103`) while the code adds an eventIndex secondary key and a post-loop pass the text never mentions; no code orders by date. `index` looks meant to be used and is not.

Reach: path and sort key derived/observed (code read, 5 mutations, 4 probes); state-read table enumerated (every function reachable from `decideUnit` read; not every row exercised).

Coverage line (M01): read in full decide.ts, owner.ts, relate.ts, combine.ts, state.ts, rules.ts, replay.ts, types.ts, index.ts, records/records.ts; facts.ts and displace.ts only heads and as referenced; searches for `decide(`, `decideUnit`, `unitsOf`, `resolveEvent`, `KIND_RANK`, `SEVERAL_PRECEDENCE`, `eventKey`, `eventIndex`, `set_displaced|move_cycle_state|suspend_allocation|reallocate`; engine suite run with logging wrapper (305 calls) and the edits above; git history not read.

Surprises: sort key ignores dates; ties after the key follow supplied array order; a unit's key and owner can change between provisional and final resolution; `decided` is keyed by `eventKey`, so repeated keys/indexes silently collapse or duplicate.

---

## M02 · contract: eventIndex, kind rank, claim dates

### Where eventIndex is produced
- Engine: nowhere; only read (`decide.ts:83,88,91,96,113,116,972,985-986`; `owner.ts:97`; `replay.ts:38,40,53,80`). `EngineEvent.eventIndex: number` (`engine/types.ts:45`); `DecisionContext.eventIndex` (261). No validation of uniqueness, order, range, non-negativity.
- Record schema: `Claim.eventIndex: int`, `eventKey: str` (`records/records.ts:101`); `int` accepts any safe integer, negatives included (`records/schema.ts:50-52`).
- Parser/evidence seam (C6): specified at `H:628-650`, with `ClaimInput` = Claim without ids, eventKey and attemptId (H:631-633). Not built: `src/app/` holds only `types.ts`; grep of `src/` for `ingestEvidence` and `extractClaims` finds nothing. `context/CONTRACTS.md` has no C6 section (covers toolchain, C1-C3, lines 9-164). The parser behind the seam is `extractClaims` (spec 06:36, FEAT-002).
- Test helpers: `fixturesA.ts:190-192` `ev(eventIndex, ...interpretations)` takes the caller's number; `fixturesB.ts:240-241` `eventOf` hard-codes 0; `testing/storeSuite.ts:1411` and `records/__tests__/codec.test.ts:72,126` use 0.
- Shape mismatch: C6 carries `interpretations: { bindings: {bindingId, revision}[]; claims: ClaimInput[] }[]` (H:628-640, D:99), flat claims per interpretation with several bindings; the engine takes `EngineEvent { eventIndex; interpretations: { binding (one); claims: ClaimView[] }[] }` (`engine/types.ts:39-50`; `ClaimView` omits eventIndex). Grouping by eventIndex is the caller's (S6's) job; no code does it yet.

### What governing texts say eventIndex denotes
- H:195: "eventIndex `number` (the event's position in the email as the parser lists events, the same in every interpretation); eventKey `string` (computed by the evidence seam, DD-47: `${eventIndex}:${kind}` for a claim of the event's single owner, `${eventIndex}:owner` for an event with no single owner)".
- D:99 (DD-24): Claim persists an eventKey "(the event's index in the email), identical across interpretations; the decision subject is the event key, so one email event yields one decision whatever the number of interpretations".
- D:176 (DD-47): "`eventKey = eventIndex:kind`, computed by the evidence seam; repeated keys in one interpretation are refused"; H:631-632 repeats as `malformed_evidence`.
- Answer: a position in the email in the parser's listing order, same across interpretations. Not stated: 0- or 1-based, contiguity, whether listing follows document order, date order or other, stability across parserVersions. Searched "eventIndex", "event", "position", "listing" in design copies, CONTRACTS.md, specs 02, 03, 06, 07: silent.
- Stability across replays: derived. Persisted on the claim (`records.ts:101`), copied into each decision's context with other events (`decide.ts:972,984-987`), read back by `replay` (`replay.ts:38,40`), which does not re-parse or re-sort. Spec 06:36 says `extractClaims` gives the same claims for the same input; `Observation.parserVersion` is stored (`records.ts:98`); no text says the index is stable across parser versions. A repeated ingest "supersedes" stored claims when a temporary verdict changed (H:648-650); whether indexes would match is silent.

### Kind rank (`owner.ts:68-70`)
statement 0, past_due 1, failed 2, returned 2, cancelled 3, received 4, scheduled 5, credit 6. Shared rank: failed and returned. `SEVERAL_PRECEDENCE` (73-75): failed, returned, cancelled, past_due, received, scheduled, statement, credit; its pick is then ranked by `KIND_RANK`. Used through `unitsOf`/`compareUnits` (`decide.ts:81,86,91`) and `primaryClaim` (`owner.ts:112-114`). Agrees with spec 03:39, H:400-401, N:35, which list "failed or returned" as one position.

### Date fields
- Per claim: `effectiveDate: CivilDate` and `dateMeaning: 'payment'|'scheduled'|'statement'|'due'|'sent'` (`records.ts:108`; `ClaimView` keeps both, `engine/types.ts:39-42`). No `sentAt`/`observedAt` on a claim. Spec 04:100-102 agrees.
- Per email: `Observation.sentAt` and `observedAt` (`records.ts:98`; spec 04:92). Engine receives optional `observation.sentAt` (`engine/types.ts:94`) and `now.device`/`now.anchored` (87-90, 100). Spec 03:21: "Each claim keeps three times: when the payment or statement took effect, when the email was sent, and when BillTap observed it." Two of the three are per observation, shared by every claim of an email.
- Per unit: none (`Unit` is `{event, eventKey, kind, claim, owner}`, `decide.ts:31-38`).
- Stored dates the units relate to: `PaymentAttempt.effectiveDate`, `endedOn`, `noticeSentAt` (`records.ts:112-118`); `CycleState.dueDate`, `statementDate`, `closedAsOf`, `balanceAssertion.statementDate`, `holdEndsAt`, `backupReminderAt`, `displacedAt` (184-202).
- Used when ordering claims: none (`decide.ts:91-97`).
- Used when relating: `effectiveDate` in same-payment and watch tests (`owner.ts:277-285, 292-331, 418-419, 427, 461, 472-473, 493, 558, 584, 593, 632-648, 691-692`; `relate.ts:125-138, 151-153`), statement/balance dating (`decide.ts:392-395, 434, 882-883`), `endedOn`/`failedOn` (321, 330, 339). `sentAt` only: a notice sent before the one a schedule rests on never changes it (`owner.ts:579`), plus writing `noticeSentAt` (`decide.ts:838, 857`) and recording it (982). `observedAt` read nowhere in `src/engine/`. `dateMeaning` read at `decide.ts:434` and through `statementDateOf` (`relate.ts:151-153`).

### What governing texts say about decision order of one email's events and claims
- spec 03:39 (verbatim): "When one email carries several claims, they are decided in this order, each against the state the earlier ones leave: statement, past-due, failed or returned, cancellation, received, scheduled, credit. A correction lands before a new payment, and a statement opens its window and sets the expected amount before its scheduled claim is read. All of them commit together with the email's processed mark."
- spec 06:38 (`decide`): "An email's claims are decided in the order Decisions and scheduling sets, each against the state the earlier ones leave."
- H:400-401 repeats 03:39 ("returns one proposal per claim"); N:35 ("one proposal per decision, in 03's order").
- spec 03:21: "Arrival order never decides what happened to the money." spec 03:159 ("Same day"): "When a return or failure and a receipt for one attempt share an effective date, the return or failure wins, whichever arrived last, so a late receipt never brings a returned attempt back."
- Event-level: H:429-437 (owner resolution once per eventIndex; one decision per no-single-owner event); D:185 (DD-47 amended). Past-due placement H:435-438 / D:103, D:207.
- Active scenarios: SEQ-40 (spec 05:381): "The return is decided first and reopens October; the receipt then pays it." SEQ-35 (05:376): receipt and return of one attempt share an effective date, receipt processed last.
- Silent (searched "order", "decided in", "earlier ones", "tie", "same kind", "event" across specs 00-07, H, D, N, CONTRACTS.md): order among claims of one rank other than the failed/returned pairing (two statements, two receipts, two cancellations, or one failed and one returned in one email); whether the order is across events or within one event (03:39 says "claims" of "one email"); any use of eventIndex, supply order or dates as tie-break; any rule for a failure and a return together in one interpretation. The code comments call this "03's order" (`decide.ts:1-2,99,103`), but the tie-breaks (eventIndex, then array order) are the implementer's. N does not state them either.
- Whether the ordering is covered by AUTHORITY.md or decisions/DECISIONS.md is outside this group's roots; not checked.

Reach: code and record facts observed/derived; text quotations verbatim.

Coverage line (M02): read records.ts, schema.ts (the `int` check), engine/types.ts, app/types.ts (grep), core/types.ts (grep), fixturesA.ts, fixturesB.ts (grep), storeSuite.ts and codec.test.ts (grep), CONTRACTS.md in full, specs 02 (112-120, 175-247), 03 (1-60, 155-162), 04 (84-106), 05 (105-112, 340-381), 06 (26-40), H 185-200, 365-445, 625-650, D rows DD-24, DD-28, DD-47, N by search; searches `eventIndex`, `eventKey`, `ingestEvidence`, `extractClaims`, `C6`, `observedAt`, `sentAt`, `noticeSentAt`.

Surprises: no producer exists in code; `ClaimView` lacks the index while the Claim record has it; C6's `bindings[]` per interpretation does not match the engine's single `binding`.

---

## M03 · assumption: inputs carrying several same-rank events or claims

The only definition of "event" is H:195 and spec 06:36 ("the event it belongs to"). The spec's own vocabulary is "claim" (spec 03:14), so "several claims" is not "several events" anywhere in the texts.

Seam contract: C6 `ingestEvidence` (H:628-640); keys and repeated-key refusal H:631-632, D:176. Engine seam type `DecideInput.events: EngineEvent[]` (`engine/types.ts:95`). Types limit neither the number of events, claims per interpretation, repeated kinds, nor indexes. Within one interpretation, repeating an eventKey is forbidden; since the key is `${eventIndex}:${kind}` for a single owner, that forbids two claims of one kind in one event. Not enforced in code (M01 probe).

| Input class | Verdict | Index/date relation | Evidence |
|---|---|---|---|
| One event, claims of different kinds in one interpretation: statement + past_due | allowed | one event; dates per claim (test pairs share one date) | D:103 (DD-28), H:435-438, spec 02:201, 02:239 |
| One event: statement + past_due + scheduled on an Auto-eligible template naming both locators, or autopay sentence giving a scheduled claim | allowed (kinds differ); whether the scheduled claim is the same event or its own is silent | scheduled dated by its own date; index silent | spec 02:239; CYC-27/28 (spec 05:272-273) |
| One email, a receipt plus the future payment it mentions | allowed as two claims, each date its own; event grouping silent | received date precedes scheduled; index silent | spec 02:237, 02:199 |
| One email, a return/failure of an earlier payment plus a new receipt (SEQ-40), or receipt and return of one attempt (SEQ-35) | allowed (active scenarios, not in the deferral list at spec 05:109) | SEQ-40: return Oct 6, receipt Oct 7; SEQ-35: same date; index silent | spec 05:376, 381; tests S-35 (`decideCorrections.test.ts:375`), `reviewCycle1.test.ts:136` |
| One email, two or more payment-role claims of one kind rank (two receipts, two failures/returns, two scheduled notices, two statements) | unresolved: forbidden in Phase 1 by one text, required by none | silent | spec 02:239 "One email yields one payment claim; line-item layouts that yield one claim per line item arrive in Phase 2"; EXT-12, BND-07, SEQ-15 ("two $75.00 claims") deferred to Phase 2 (spec 05:109); no text forbids two failed/returned claims from one email |
| Bundle covering two bills (line items) | deferred to Phase 2 (forbidden for Phase 1 by implication) | silent | spec 03:14, 02:119, 05:121, 05:156, 05:356 with 05:109 |
| Activity digest listing several receipts | silent | silent | searched "digest", "summary", "history", "several receipts", "multiple", "activity" in specs 00-07: only 02:200 and 02:239 |
| Templates/keyword rules emitting several events | one role per email by precedence (02:198); template locators can add past_due and scheduled to a statement (02:239); otherwise silent | n/a | spec 02:177-201, 02:118, 02:239 |
| Same event read differently by several interpretations | allowed | index identical across interpretations (H:195) | D:99, D:185; test S-38 (`decideOwners.test.ts:215-235`) |

- Tension (flagged, not resolved): spec 02:239 says Phase 1 yields one payment claim per email, while SEQ-40 and SEQ-35 are active and need a return/failure and a receipt (two payment-role claims) from one email. D:176 cites 02:237 and 02:239 as the basis of DD-47.
- Index versus date: no governing text relates eventIndex to claim dates. Fixtures already run dates against index (`decideCorrections.test.ts:385-386`: ev0 dated 2026-10-07, ev1 2026-10-06; `reviewCycle1.test.ts:178-181`: ev0 2026-10-06, ev1 2026-10-05).
- The parser (FEAT-002) is not in these roots, so which real emails produce more than one event is not observable.

Reach: texts enumerated by search; parser behavior unresolved.

Coverage line (M03): specs 02 (112-120, 175-247), 03 (14, 21, 28-60, 157-161), 05 (105-112, rows with "same email|one email|two claims|bundle|both|statement and"), 06 (26-40), H 185-200, 428-440, 625-650, D rows DD-24, DD-28, DD-47; grep over specs 00-07, CONTRACTS.md, SCOPE.md, HOST-REFERENCE.md and the design copies for the terms above; `src/app/types.ts`, `src/ports/feat002.ts` (no event or claim type). SCOPE.md only searched, not read in full.

---

## M04 · assumption: test coverage of multi-event decide calls

Population method. (1) Dynamic: a logging wrapper at the `decide` entry recorded every call of the engine suite (26 suites, 417 tests): 305 `decide` calls from 23 files, all under `src/engine/__tests__/`. No `decide` call in `src/core`, `src/records`, `src/store`, `src/testing`, `scripts`; `decideUnit`, `unitsOf`, `resolveEvent`, `compareUnits`, `KIND_RANK` are referenced by no test; `replay` is called only by `fixturesA.ts:305,310` on proposals `decide` returned. (2) Static grep of `ev(` with non-zero index and `eventIndex: <non-zero>` agrees. Population declared complete for `decide` calls in the repository's tests at this revision.

Of 305 calls: 281 have one event and one claim per interpretation; 18 have one event with several claims in an interpretation; 6 have two events; 17 single-event calls have two interpretations. Event indexes used: 0 (305 times), 1 (6 times). Every call supplies events in ascending index order.

### Calls with more than one event (all 6)
| Call site | Events (index: kind rank, date) | Rank order vs index | Date order vs index | Asserts |
|---|---|---|---|---|
| `decideCorrections.test.ts:375` (S-35 SEQ-40; events 385-386) | 0: received (4) 2026-10-07; 1: returned (2) 2026-10-06 | opposite | opposite | positions and keys: `ret` `1:returned` reopen, then `rec` `0:received` auto (391-410) |
| `reviewCycle1.test.ts:183` (events 178-181) | 0: cancelled (3) 2026-10-06 on bill-B; 1: scheduled (5) 2026-10-05 on bill-A | same | opposite | bill-A decision is `pending` (184) |
| `reviewCycle1.test.ts:197` (events 192-195) | 0: received (4) 2026-10-05; 1: credit (6) 2026-10-06 | same | same | `ps[1]` card refers `{proposal:0, local:0}` (198-201) |
| `reviewCycle3.test.ts:40` | 0: cancelled (3) 2026-10-03; 1: scheduled (5) 2026-10-05 | same | same | no hold, no attempt, no high effect |
| `reviewCycle4.test.ts:103` (events 100-101; bindings bnd-A2, bnd-A1 of one bill) | 0: cancelled (3) 2026-10-03; 1: scheduled (5) 2026-10-05 | same | same | nothing scheduled |
| `reviewCycle7.test.ts:42` (second loop shape, events at 39) | 0: received (4) 2026-10-10; 1: returned (2) 2026-10-14 | opposite | same | no `create_attempt`, October not settled |

None has two events of one rank. Rank order differs from index order only in rows 1 and 6.

### Calls with more than one claim in one event (all 18; one interpretation unless noted)
- `decideStatements.test.ts:197, 211, 232` (S-28 A, B; S-32): past_due (1), statement (0), same date; positions asserted `[st, pd]`; array order opposite to rank.
- `reviewCycle1.test.ts:121`: statement (0) 2026-10-20, scheduled (5) 2026-11-05; no second attempt created.
- `reviewCycle1.test.ts:136`: returned (2) 2026-10-06, received (4) 2026-10-01, same confirmation number; no `create_attempt`, balance unchanged.
- `reviewCycle1.test.ts:166`, `reviewCycle5.test.ts:51`, `reviewCycle6.test.ts:41, 60`, `reviewCycle10.test.ts:61, 69`, `reviewCycle15.test.ts:61`: statement (0), past_due (1), same date (due-dated at `reviewCycle5:51`, `reviewCycle6:41,60`); outcome-level checks.
- `reviewCycle3.test.ts:43`: scheduled (5) 2026-10-05, cancelled (3) 2026-10-03; array order opposite to rank.
- `reviewCycle4.test.ts:68`: returned (2) 2026-10-06, scheduled (5) 2026-10-10; follow-up receipt in a second call.
- `reviewCycle4.test.ts:90`: scheduled (5) 2026-10-05, returned (2) 2026-10-05; array order opposite to rank.
- `reviewCycle5.test.ts:91`: returned (2), cancelled (3), same date, earlier-sender binding revision 1; `not.toThrow` and replay.
- `reviewCycle6.test.ts:153`: two interpretations (bnd-A1, bnd-B1), each statement (0) 2026-10-25 and received (4) 2026-11-02.
- `reviewCycle7.test.ts:42` (first loop shape): received (4) 2026-10-10, returned (2) 2026-10-14, same confirmation number; array order opposite to rank.

No call has two claims of one kind in one interpretation, none has failed and returned together (the only same-rank pair), none has two statements.

### Tests that permute order
- Events array within one call: none (supply is ascending in all 305 calls; the "rank only" mutation, which leaves ties to supply order, fails nothing).
- Interpretations within one event: `decideOwners.test.ts:163-203` (S-37, `make(order)` at 174 gives `[a, b]` or `[b, a]`), asserting equal outcome, rule, result, owner, candidates, changes, effects, cards, facts (177-181, 196, 211); `:215-235` (S-38) swaps which binding reads which kind (226).
- Host listing order of the user's entries: `reviewCycle17.test.ts:93-98`, `:122-150` (`[p1, p2]` vs `[p2, p1]`; scheduled, receipt, credit); asserts equal outcome, rule, changes, cards.
- Emails read in different orders (separate calls with state carried): `reviewCycle13.test.ts:24-36, 56-57, 67-68` and `reviewCycle14.test.ts:24-36, 51-53` (`readInOrder`); `reviewCycle7.test.ts:50`, `reviewCycle7.test.ts:127` and `reviewCycle9.test.ts:93` feed a failure read earlier through `reportedFailures`.
- Records arrays (attempts, allocations, overlays, bindings, cycles): none found by grep for "permut", "reverse", "order", "either order", "both orders".

### What the suite can and cannot observe (mutation, observed)
- Can: kind rank against index across events (S-35 only); kind rank against array order within an event (S-28, S-32 positional asserts); handoff of changed state from a received to a later credit (`reviewCycle1:197`) and from a return to a receipt (S-35).
- Cannot: the eventIndex tie-break among same-rank units (index descending changes nothing); supply order; claim-array order among same-rank claims; date order against index order (the two date-opposite fixtures pass under every edit that keeps rank first); `reportedFailures` interplay with several events; the post-loop pass and re-resolution changing unit kind (no test reaches it; unverified).

Reach: enumerated (decide call population), observed (mutation outcomes).

Coverage line (M04): all 26 engine test files executed; call population from the logging wrapper (305 calls) plus grep of `ev(`, `eventIndex`, `decide(`, `run(`, `replay(`, `decideUnit`, `unitsOf`, `resolveEvent`, `KIND_RANK`, and "order|permut|reverse|either|both orders" under `src/`; read the listed test regions, `fixturesA.ts` (1-400), `fixturesB.ts` (grep). Not read: `oracle.ts`, `outcomeTable.test.ts` bodies (no `decide` calls from them in the log); items/ and history/ directories and the S3 scenario files not read.

---

## Cross-mission discoveries
1. Dates play no part in unit ordering or in index assignment, while spec 03:21 says "Arrival order never decides what happened to the money". Date-sensitive behavior comes from per-decision relation tests (`olderThanBalance`, `namesScheduled`, `sentAt`) run against whatever state earlier units left (M01 table).
2. The tie-breaks (eventIndex, then array order) are the code's own; the texts do not set them and no test observes them (M01, M02, M04).
3. A unit's eventKey and owner are fixed at the event's first-reached unit against the state then, so the same email can decide an event as `1:scheduled` or `1:owner` depending on what other events did (M01 probe). `DecisionContext.unitOwner` records the owner "as the event gave it" so replay rebuilds it (`decide.ts:976-979`, `replay.ts:46-57`).
4. The seam that produces indexes and enforces unique keys is unbuilt at this revision; its only enforcement is specified text (H:631-632).

## Unresolved items
- Stability of `Array.prototype.sort` on the production runtime (Hermes, host obligation H-10, `CONTRACTS.md:96`): not documented in the roots; tests run on Node. Settling observation: the runtime's conformance test or a repository statement.
- Whether a "payment claim" in spec 02:239 includes returned and failed claims (SEQ-40 requires both with a receipt): settled only by the text owner.
- Which real emails produce more than one event and in what index order: needs the parser (FEAT-002), not in the roots.
- The post-loop pass (`decide.ts:126-133`) and the `now` filter's "no unit of p.kind" branch (118): derived, not reproduced. Settling observation: an input whose provisional and re-resolved units differ in kind.

---

# FOLLOWUP (also written to out/FOLLOWUP.md)
1. Type A. Trace, from the engine's `decide` result to the final consumer, what the caller does with the proposals of one call: commit order, how `{proposal, local}` references and `@n:m` provisional ids are mapped, how duplicate eventKeys or a repeated decision ID in one commit are handled (CONTRACTS.md and H place this in S6 / `ingestEvidence`; `src/app/` holds only `types.ts` at f91b06b). Establish whether any code at the revision groups claims into `EngineEvent`s by eventIndex.
2. Type H. Establish how the production runtime orders equal elements in `Array.prototype.sort` (host obligation H-10 names Hermes conformance), and which engine code paths depend on a stable sort (`decide.ts:107,119,127`; `owner.ts:81,113`; `relate.ts:49,58`; `combine.ts:219-221`).
3. Type A. Construct and decide, in a disposable copy, an input whose provisional units and re-resolved units differ in kind, to observe the `now` filter branch at `decide.ts:118` and the post-loop pass at `decide.ts:126-133`; record resulting proposal order, keys and rule ids.
4. Type C. Establish which governing text decides whether an email may carry more than one payment-role claim in Phase 1: spec 02:239 against active scenarios SEQ-35 and SEQ-40 (spec 05:376, 381; deferral list 05:109), and whether AUTHORITY.md or decisions/DECISIONS.md (outside group 1's roots) rules on it.
5. Type J. Find every site in `src/engine/` that orders two same-fact items by array position rather than an explicit key (seen: `unitsOf` claim order for failed/returned, `candidatesOf` sort `owner.ts:103`, `billAttempts` `owner.ts:381-384`, `occurrencesInOrder`/`entriesInOrder` `relate.ts:48-60`), and for each whether a test varies that order.
