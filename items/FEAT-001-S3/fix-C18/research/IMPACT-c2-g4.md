# REPORT: group 4 (M11, M12, M13): recorded decisions, repetition and replay

Revision read: `/home/claude/billtap---emailpayments-src/src` and `.../context` at `f91b06bc17197723cd85dcfa5470a7666c38262e`. The checkout is a detached HEAD and `git status` is clean. Design copies read from `/home/claude/billtap---emailpayments-design`: HANDOFF = `FEAT-001-design-08_HANDOFF.md`, DECISIONS = `FEAT-001-design-04_DECISIONS.md`, NOTES = `FEAT-001-S3-DESIGN-NOTES.md`. Paths below are relative to `src/` unless they start with HANDOFF, DECISIONS or NOTES.

Conventions:
- "Reproduced" means I ran code in a disposable copy under `/tmp/m13work` (`npm ci`, `npx jest <file>`, `npm run typecheck`). The output shows what the code does, not what the spec requires. Figures in reproductions are inputs I chose, not expectations.
- Specified, built and available are kept apart. Built means in `src` at this revision. The application layer (S6) is not built: `app/types.ts:1-4` is declarations only, and `store/memory.ts:1-3` names a not-built `openEmailStore`. So "available to a consumer" is mostly "no" below.
- Reach words: observed, enumerated, derived, excluded, unresolved.

Framing facts:
1. `decide` and `replay` are pure. Nothing in `src` calls them except tests, `replay` itself and the engine. Nothing writes a `Decision`, `Card` or `CycleState` from a `DecisionProposal`. The map from `Change` to records is S6's (NOTES §0 item 3, §6 item 16, §10; `engine/state.ts:1-3`).
2. The store kernel (`store/kernel.ts`, `store/effects.ts`) is built and works on records. It never sees the engine's `Change` list.
3. `decide` has no deduplication of its own. The only input of that kind is the caller-supplied `copyOf`.
4. No deployed data is in the repository: no non-`.ts` files under `src`, no tags, and all 34 commits touching `src` fall on 2026-12-05/06. What users or devices hold is outside the repositories and unknown.

---

## M11 · consumers of a decision's change list

### Answer
`DecisionProposal.changes: readonly Change[]` (`engine/types.ts:296`). `Change` has 19 kinds (`types.ts:108-206`): create_attempt, reschedule_attempt, attach_evidence, set_attempt_status, allocate, reverse_allocation, suspend_allocation, reallocate, set_settled_amount, apply_statement, set_balance_assertion, set_closure, clear_closure, set_hold, end_hold, set_displaced, move_cycle_state, put_overlay, update_binding. It is built in `buildProposal` (`engine/decide.ts:573-628`; the statement path is `statementChanges`, `:867-931`) and returned by `decideUnit` (`:525`).

| # | Consumer | Where | Dispatch on kind | Equal-valued change |
|---|---|---|---|---|
| 1 | `applyChanges` between units of one `decide` call | `decide.ts:123`, `:132` → `engine/state.ts:49-224` | `switch (c.kind)` with 19 cases (`state.ts:90-221`). No `default`, no `never` check. `set_hold` is an explicit no-op (`:170-172`). | No equality test. `apply_statement`, `set_balance_assertion`, `set_closure` and `clear_closure` always go through `updateCycle` (`:72-82`), which copies the cycle and writes the fields. Equal values give an equal-content copy. The engine never writes `cycleRevision`: `state.ts:41` seeds 0 for a new cycle, and `combine.ts:348` only reads it. |
| 2 | `contextOf` building `DecisionInputs` | `decide.ts:964-1004`, `:528` | Does not read `changes`. It stores the state the unit read: after earlier units' changes, before its own (`:121-123`, `:993-1002`). | n/a |
| 3 | `replay` | `engine/replay.ts:24-61` | Runs `decideUnit` (`:59`), which recomputes changes, then returns only `{outcome, ruleId, facts}` (`:60`). | n/a |
| 4 | `displace` and `CycleMove` | `engine/displace.ts:26`, `:66`, `:79-81`, `:99` | Emits reallocate, move_cycle_state, suspend_allocation, end_hold, set_displaced. Consumed only by tests (`displace.test.ts:61-62`, via `applyChanges`). | n/a |
| 5 | Store, persistence, digests | `store/*`, `core/digest.ts` | None. See below. | see below |

Unknown kinds. `applyChanges` silently ignores a kind with no case. Reproduced: I deleted the `update_binding` case in the disposable copy and `npm run typecheck` still passed. Nothing in `src` checks the union for exhaustiveness. Tests branch on kind through helpers (`engine/__tests__/fixturesA.ts:375-399`).

Digests (`stableStringify`):
- It is called in `store/kernel.ts:52` (identity salt), `core/bankingCalendar.ts:110` (calendar version) and tests. It is never applied to a `Change`, `DecisionProposal` or `DecisionInputs`.
- No code in `src` computes a `contentDigest`. Outside tests and the store, `contentDigest` appears only as the record field (`records/records.ts:151`) and in the kernel's comparisons (`kernel.ts:203-209`, `:422-426`).
- Specified, not built: `sha256Hex(stableStringify({subject, outcome, ruleId, owner, changes}))` with timestamps stripped from `changes` (HANDOFF:299-309; DD-12, DECISIONS:87). The statement kinds carry no timestamp. `reverse_allocation`, `suspend_allocation`, `set_displaced`, `move_cycle_state` and `noticeSentAt` do.

Revision counters. All are store-level and computed over record changes:
- **`cycleRevision`**: raised at most once per occurrence per commit (`kernel.ts:477-506`, `raisesOf` at `effects.ts:74-159`).
  - A `CycleState` created or removed raises it.
  - A changed one raises it unless only managed fields (`cycleRevision`, `planRevision`, `planDigest`; `effects.ts:34-37`) or bookkeeping (`dueDate`; `effects.ts:40-44`) changed (`:124-128`).
  - `statementDate`, `expected`, `minimumDue`, `closedBy`, `closedAsOf` and `balanceAssertion` are neither, so changing any raises it.
  - Pinned by test for `expected`, `minimumDue` and `closedBy` (storeSuite `[S-25]`, `testing/storeSuite.ts:1287-1322`). `statementDate` alone is not pinned.
- **`emailRevision`** (bill): raised for every record that names a bill.
- **`PaymentAttempt.revision`**: raised on attempt changes (`kernel.ts:508-515`).
- **A `Decision` whose `result` is applied, held or resolved_by_user** (`MONEY_RESULTS`, `effects.ts:47`) raises its `occurrence`'s `cycleRevision` on creation, whatever changes the commit carries (`effects.ts:133-139`; `[S-26]`). `resultOf('statement')` is `applied`, so a statement decision that emitted no changes still has `result: 'applied'` and `occurrence` set (reproduced: `C5 proposal.result/occurrence: applied bill-A@2026-11-15`). This is derived from kernel rule plus engine output; nothing writes the `Decision`.
- **`update_binding` (`statementSeen`)** maps to a `BillEmailBinding` field outside the cycle-guarding list (`effects.ts:93-107`), so it raises the bill's `emailRevision` only.
- **Others**: binding `revision`, `Decision.revision`, `storeEpoch` and `eventSeq` are not driven by statement changes.

Identical writes:
- The kernel drops a write whose stored JSON text equals the committed text (`kernel.ts:440-448`).
- Managed fields are first replaced from the committed record (`kernel.ts:345`, `withManaged` `:78-89`), so they cannot make records differ.
- Pinned by `[S-17]` (`testing/storeSuite.ts:1019-1060`). So at the store, an equal rewrite is not a change and moves no revision, provided the whole record text is equal.
- The engine writes `decisionId: null` into `expected`, `minimumDue`, `balanceAssertion` and `settledAmount` (`state.ts:142-156`, `:114-119`). The schema has `decisionId: nullable(str)` in all four (`records.ts:188-194`, `:199`). Test fixtures carry non-null ones: `'d-st1'` (`combined.test.ts:28`), `'d-pd'` (`reviewCycle3.test.ts:56`), `'d-7'` (`displace.test.ts:216`), `'d-1'` (`reviewCycle16.test.ts:142`), `'d-8'` on `settledAmount`.
- Whether S6 stamps the new decision's ID on a repeated equal statement, making the record differ and raising `cycleRevision`, is **unresolved**. No file I read specifies it (HANDOFF:209 gives only the C2 field).

Card staleness:
- `Card.cycleRevisions` and `hostFingerprints` are record fields (`records.ts:153-157`). `CardSpec` (`types.ts:225-246`) carries no stamps.
- The kernel only limits what a finalizer may do: stamp cards written in the commit, or flip an open card to `stale` (`kernel.ts:312-331`).
- The module's finalizer is specified (HANDOFF:316-323, stamp table `:342-347`) and is **not in `src`**. Only no-op finalizers exist (`testing/storeSuite.ts:61-76`).
- So whether a change stales a shown card is decided by the specified rule "a `cycleRevision` moved". No built code applies it.

Tests that count or pin changes (no snapshots exist: grep for `toMatchSnapshot|toMatchInlineSnapshot` finds none):
- `expectChangeKinds` multiset pins on statement decisions: `decideStatements.test.ts:28`, `:43`, `:60`, `:92`, `:188`, `:257`. For example `['apply_statement','set_closure','update_binding']` at `:28`, and `['apply_statement']` alone at `:188`. There are also 11 in `decideOutcomes.test.ts`, 2 in `decideCorrections.test.ts` and 3 in `decideOwners.test.ts`.
- `expect(p.changes).toEqual([])`: 26 in `decideOutcomes.test.ts`, 8 in `decideCorrections.test.ts`, 7 in `decideOwners.test.ts`, and one each in `decideStatements.test.ts:205`, `matching.test.ts:104` and `reviewCycle6.test.ts:62`.
- Kind presence or absence in regressions: `reviewCycle11.test.ts:33`, `reviewCycle12.test.ts:84`, `reviewCycle10.test.ts:63`/`:70`, `reviewCycle5.test.ts:54`, `reviewCycle3.test.ts:102`, `reviewCycle16.test.ts:46`, `reviewCycle6.test.ts:43`/`:79`.
- No test pins what `statementChanges` emits for a statement equal in date and amount to the stored one, a repeated statement, or the same statement twice in one call. The only statement-adjacent hit for `twice|again|same date|repeat|idempot` is `combined.test.ts:59`, which tests the combined view on a hand-built world and does not call `decide`.

### Reach
- Enumerated: `src` consumers.
- Observed: the 19-case switch and the missing exhaustiveness check.
- Derived: store revision effects.
- Unresolved: the `decisionId` stamp, the module finalizer, and whether S6 writes an `applied` decision with empty changes.

### Contradictions
NOTES §6 item 16 (`:377-386`) says S6 maps each change to records "and the engine's own `applyChanges` applies the same list". Only the second half exists. I looked for any other reader of `changes` (`reevaluate`, `act`, `cycleViews`). They are declared in `app/types.ts:178-196` and have no implementation.

### Coverage
- Searches over `src/**/*.ts`: `\.changes`, `changes:`, `Change\b`, `DecisionProposal`, `ChangeKind`, each statement-related kind name, `cycleRevision|cycleRevisions|hostFingerprints|planRevision`, `stableStringify`, `contentDigest`, `toMatchSnapshot`.
- Full reads: `engine/state.ts`, `decide.ts`, `replay.ts`, `displace.ts`; `store/effects.ts`, `kernel.ts`, `port.ts`; `records/records.ts`.
- Partial reads: `testing/storeSuite.ts` ([S-10], [S-11], [S-17], [S-18], [S-25], [S-26]); HANDOFF `:255-350`; NOTES §0, §6, §8, §10.
- Reproduction: typecheck with a case deleted.

### Surprises
- The engine has no notion of a revision and the store has no notion of a `Change`. They meet only in a layer that does not exist yet.
- An `applied` decision with an empty change list still raises its occurrence's `cycleRevision` under the kernel's rule.

---

## M12 · already-issued state: stored decisions, cycle states, `replay`

### What replay reads, recomputes and compares
`replay(verdict, inputs)` is at `engine/replay.ts:24`. NOTES §8 (`:20`) says `replay(claims, verdict, inputs)`; in code the claims come from `inputs.context.interpretations`.
- **Reads**, and nothing else (no store, host, clock or DNS):
  - `ctx.observation.{id, location, setAside, sentAt}`, `copyOf`, `freshness`, `homeZone`, `now`, `interpretations`, `otherEvents`, `claimKind`, `unitOwner`, `state`.
  - The calendar is rebuilt from the stored closure lists (`:35`).
  - A set-aside observation is rebuilt with `setAsideReason: 'replayed'` (`:29`).
- **Recomputes**: owner resolution against `ctx.state` (`:42`), unit selection (`:43`), re-resolution of a later single-owner claim (`:48-57`), then `decideUnit` (`:59`): facts, `firstMatch` and `buildProposal`, including changes.
- **Returns** `{outcome, ruleId, facts}` (`:60`). The stored outcome, `ruleId`, `Decision.rulesVersion`, `Decision.owner`, stored changes and stored facts are not parameters. Replay compares nothing against them.
- **Mismatch handling**: none in `src`.
  - The only comparison is in tests (`engine/__tests__/fixturesA.ts:299-312`, `expectReplays`, run in `afterEach` at `:315-318`). It compares `outcome` and `ruleId` with what `decide` just returned, directly and after a JSON round trip. Facts and changes are not compared. A mismatch is a failed `expect`.
  - The one throw is `replay.ts:58` (no unit can be rebuilt).
- **Reproduced**: `decodeDecisionInputs` accepts a context whose `state.cycles` is `[{foo:1},'x',null]`. `replay` then throws `Cannot read properties of null (reading 'occurrence')`, a TypeError rather than the `:58` error.

`decodeDecisionInputs` (`replay.ts:67-82`) accepts a value if and only if:
- it is an object with `version === 1`;
- `facts` passes `checkFacts` (`engine/facts.ts:176-196`);
- there are exactly 3 top-level keys and exactly the 13 required context keys (`:74-75`);
- `state` has the 7 parts as arrays, and optional `reportedFailures` is an array (`:77-79`).

Elements of `cycles`, `attempts` and the rest are not checked. Reproduced: version 2 returns null, `{}` returns null, an extra context key returns null. A cycle with `closedBy:'nothing_due'`, `expected` 5000, an assertion dated after `statementDate` and a `statementDate` decodes and replays (C4).

### Versions carried by stored records
- **`DecisionInputs.version: 1`** (`types.ts:253-257`, written `decide.ts:528`) is a shape version. It was 1 in the first engine commit (`d5667a3`, found by `git log -S'version: 1'`) and is 1 at HEAD. It does not identify engine or rules.
- **`Decision.rulesVersion: str`** is a required record field (`records.ts:147`).
  - Nothing in `src` writes or reads it except test literals (`testing/storeSuite.ts:154`, `records/__tests__/codec.test.ts:139`).
  - `DecisionProposal` has no such field (`types.ts:279-299`).
- **Other version-like fields on other records**: `verifierVersion` (`records.ts:58`), `parserVersion` (`:98`), `CompletedCheck.rulesVersion` (`:164`).
- **Calendar version**: `core/bankingCalendar.ts:15`, `:110`. It is not stored in `DecisionContext` (`types.ts:260-290`), which keeps only the closure lists, so replay recomputes the calendar under the running `BANKING_RULES_VERSION`. CONTRACTS.md `:81` and HANDOFF `:176-181` say each decision stores the calendar version.
- **`Decision.inputs`** is `json` in the record schema (`records.ts:151`; `schema.ts:175-197` checks only JSON-ness). NOTES §8/§9 (`:20`) say it was "tightened" to a schema. The tightening exists only in `decodeDecisionInputs`, applied by a reader.

### Shapes, producers, eras, observed or only producible
"Fixture" means a literal in a test file under `src`. No store snapshot or data file exists.

| Shape | Producer | Era | Status |
|---|---|---|---|
| Stored `Decision` record | none in `src` | n/a | Observed only as test literals with `inputs: {}` (`testing/storeSuite.ts:150-155`; `codec.test.ts:139-140`), which `decodeDecisionInputs` rejects. Engine-built `DecisionInputs` are producible (`decide.ts:528`) and replay in every test. |
| `DecisionInputs` v1 | `decide` | since `d5667a3` (2026-12-05) | Observed (tests). |
| `reportedFailures` absent or present | `decide.ts:1001` | present since A21 (`7142561`) | Both observed; decode accepts both (`replay.ts:79`). |
| `CycleState` with no `balanceAssertion` | `apply_statement`; fresh cycle (`state.ts:33-45`) | all | Observed (`cycle(NOV)` fixtures). Reproduced (C1). |
| Assertion **later** than `statementDate` | past-due claim writes the assertion on the cycle before its statement's, dated with the past-due's date (`decide.ts:933-951`; owner reading `owner.ts:182-190`, `:203-208`) | `set_balance_assertion` since `d5667a3`; date was `claim.effectiveDate` until `e3e2498` | Reproduced (D3: past-due plus statement in one event gives an Oct 15 cycle assertion dated 2026-11-01; E1 with a deferred due date). |
| Assertion **equal** to `statementDate` | `unclose` after a return reopens a `nothing_due` cycle (`decide.ts:635-645`); the closure's `asOf` is the statement date (`:903`) | `98aa454` (A30, 2026-12-06) onward | Reproduced (F1: `statementDate` 2026-10-28, `balanceAssertion {0, 2026-10-28}`). |
| Assertion **earlier** than `statementDate` | After the F1 assertion, a newer statement for the same cycle writes a later `statementDate`; nothing clears the assertion (`state.ts:142-151`) | `98aa454` onward | Reproduced (F1: `statementDate` 2026-11-03, assertion 2026-10-28). |
| Closed `nothing_due`, no `closedAsOf` | `set_closure` without `asOf` (`state.ts:157-163` deletes the field) | all closures before `98aa454`; at HEAD whenever the statement date is unreadable (`decide.ts:903` conditional spread) | Observed in fixtures `combined.test.ts:449`, `:932`, `reviewCycle17.test.ts:64`, `:110` (the last two also hold `statementDate`). Reproduced under `7754b57`. |
| Closed `nothing_due` with `closedAsOf` | `decide.ts:903` | `98aa454` onward | Reproduced (F1). No fixture holds it directly. |
| Closed `settled_per_statement` with `closedAsOf` | `decide.ts:926` | `asOf` since `7f8cd93` | Observed: `reviewCycle2.test.ts:123`, `reviewCycle3.test.ts:55`, `reviewCycle7.test.ts:78`, `reviewCycle10.test.ts:60`. |
| Closed `nothing_due` with `expected` above zero | At HEAD `decide` does not produce it: `statementChanges` always lifts the closure when an amount above zero is set (`decide.ts:897-899`), and `expected` is written only by `apply_statement` and moved only with `closedBy` (`state.ts:27-31`, `:142-151`, `:184-198`). | Before `6151699` (A28, 2026-12-05) it was producible. | Reproduced under `6151699~1` (`85bc0e7`): `closedBy nothing_due`, `expected 5000`. HEAD with the same inputs emits `apply_statement` plus `clear_closure`. Derived (not produced by `decide`) at HEAD. Unresolved for S6's user-action writers (`whole_bill`, `assumed_from_range` bases are in the schema, `records.ts:188-190`). In no fixture. |
| Later nonzero statement after an assertion | `apply_statement` writes `expected`; no statement path clears `balanceAssertion` | HEAD | Reproduced (F1). See cross-mission discovery 1. |

No fixture holds both `statementDate` and `balanceAssertion` on one cycle (checked: `grep balanceAssertion` over `engine/__tests__` and `testing`). The three orderings were therefore reproduced by running `decide` and `applyChanges`, not observed in fixtures.

### What the next operations do with each literal shape
- **Next `decide` on the cycle**: `balanceRestsOn` takes the latest of own `statementDate`, assertion date and a statement closure's `closedAsOf` (`decide.ts:365-386`). An older statement or past-due then changes nothing about the balance (`:392-395`, `:887-893`, `:456-461`). A `nothing_due` closure without `closedAsOf` is an undated closure, so a linked return or cancellation goes to Reconcile (`R6.date_unknown`; `decide.ts:408-411`, `:433-435`).
- **Replay** reads only the stored context.
- **Cross-version replay, reproduced.**
  - I recorded a decision under `7754b57` (parent of `98aa454`): a receipt, then a $0.00 statement dated Oct 28 (closure stored without `closedAsOf`), then a return dated Nov 2. The old code decided `correct / R6.failed.correct`.
  - Replaying its stored `inputs` with the same verdict under HEAD gave `reconcile / R6.date_unknown`.
  - The reverse direction also differs: a HEAD-recorded `reopen / R6.failed.reopen` replays under `7754b57` as `correct / R6.failed.correct`.
  - `DecisionInputs.version` was 1 in both. Nothing in `src` notices or reports the difference.
- **`decodeStored`**: a stored `CycleState` with an unknown field throws (`records/schema.ts:140-158`; `codec.ts:22-26`). Absent optional fields (`closedAsOf`, `balanceAssertion`) decode. No field has been removed in the history I read; `statementDate` was added in S2 (`00919ef`) and `closedAsOf` in `7f8cd93`.

### History of the producing code (`git log -S`, `git log -L`, commits read)
- `d5667a3`: `apply_statement` always carried `statementDate: claim.effectiveDate`, due-dated statements included. `set_closure` had no `asOf`. `set_balance_assertion` was dated `claim.effectiveDate`.
- `7f8cd93` (cycle 2): `closedAsOf` introduced for `settled_per_statement`; `unclose` introduced.
- `e69c995` and `e3e2498` (cycles 5-6): a due-dated or unreadable-date statement no longer writes `statementDate` or an assertion; `statementDateOf` introduced.
- `807dc37` (cycle 11): an older statement writes no `apply_statement`.
- `91631f5` (cycle 12): an undated statement counts as older when a date is stored.
- `d6fd4fc` (cycle 13): `staleBalance` withholds the expected amount and closure.
- `6151699` (cycle 14): an amount above zero lifts `nothing_due`.
- `98aa454` (cycle 16, A30): the `nothing_due` closure carries `asOf`, and `unclose` covers it.

So shapes differ by era: undated `nothing_due` closures and `statementDate` on due-dated statements (before `e69c995`), older statements overwriting newer (before `807dc37`), and closed-with-amount (before `6151699`). Whether any such record exists outside the repositories is a deployment fact, excluded from this report.

### Reach
- Observed: fixtures as listed.
- Reproduced: decode strictness C1-C7, cross-version replay, F1, E1, D3, the `6151699~1` closed-with-amount shape.
- Derived: owner and due-date ordering reasoning.
- Unresolved: S6-written fields, and whether any deployed store holds an earlier-era record (excluded, per the contract's "reachable is not real").

### Contradictions
- NOTES §8/§9 say `Decision.inputs` has a schema and `replay(claims, verdict, inputs)`. The code has `inputs: json` and `replay(verdict, inputs)`.
- HANDOFF and CONTRACTS say each decision stores the calendar version. `DecisionContext` stores closure lists only.
- Fixtures with `nothing_due` and no `closedAsOf` remain at HEAD and are decided as undated closures.

### Coverage
- Full reads: `engine/replay.ts`, `state.ts`, `facts.ts`; `records/records.ts`, `schema.ts`, `codec.ts`; `decide.ts` `:357-470`, `:635-645`, `:867-951`, `:964-1004`.
- Searches: `closedAsOf`, `balanceAssertion`, `nothing_due`, `rulesVersion|RULES_VERSION`, `contentDigest`, `decodeDecisionInputs`, `replay(`, `version: 1`, `parserVersion|verifierVersion`, non-`.ts` files under `src`.
- Git history: `git log -S` for `closedAsOf`, `set_balance_assertion`, `balanceAssertion`, `statementDate`, `settled_per_statement`, `version: 1`; `git log -L` on `statementChanges`, `pastDueChanges`, `unclose` and `applyChanges` `set_closure`; the commits named above.
- Disposable copies: HEAD, `7754b57`, `6151699~1`.

### Surprises
- Replay can report a changed outcome across code versions, yet no record says which version wrote a decision and nothing in `src` would notice.
- `Decision.rulesVersion` exists on the record and has no writer.

---

## M13 · producer execution model, units within a call, the same statement again

### Execution order (`decide`, `engine/decide.ts:100-135`)
1. Start state is `stateOf(input)` (`:66-72`, `:102`).
2. Provisional units are built for every event with `unitsOf(event, resolveEvent(...))` against the **starting** state (`:105-106`).
   - `unitsOf` (`:75-89`) gives a single owner one unit per claim, sorted by `KIND_RANK` (`owner.ts:68-70`: statement 0, past_due 1, failed/returned 2, cancelled 3, received 4, scheduled 5, credit 6).
   - Several open cycles of one bill give one `eventIndex:owner` unit. No single owner gives one `eventIndex:owner` unit with `claim: null`.
3. `provisional.sort(compareUnits)` (`:107`; `:91-97`) orders by `KIND_RANK`, then `eventIndex`. The sort is stable.
4. Loop (`:111-125`):
   - At each event's first unit, its owner is re-resolved against the state earlier units left (`:113-117`).
   - Its undecided units of the same kind are decided in order (`:118-119`) with `decideUnit(unit, state, env, ...)` (`:121`).
   - Then `state = applyChanges(state, proposal.changes, ...)` (`:123`). Each unit's changes are applied before the next unit reads state.
5. Units gained on re-resolution are decided last (`:127-133`).
6. `decided` is a `Set` of `eventKey` (`:110`). It is filtered before the inner loop (`:118-119`) and added to inside it (`:120`). So two units with the same key in one `now` list are both decided.

What the next unit reads:
- It reads the accumulated cycles, attempts, allocations, overlays and bindings (`state.ts:224`).
- `host`, `pending` and `reportedFailures` are not changed by `applyChanges`.
- `res.cand` (binding view and host bill) comes from the event's first resolution and is not refreshed per unit. `refineUnit` (`:490-503`) re-resolves only non-primary claims.
- Reproduced C2b: two statement claims in one interpretation both emit `update_binding`. Two events (C2) emit it once.

Statement ownership reads no stored state. It goes to the first occurrence due on or after the claim's date (`owner.ts:182-190`, `void state` `:183`).

### Identity and deduplication mechanisms
| Mechanism | Where | Keys on | Built or specified |
|---|---|---|---|
| `copyOf` input | `decide.ts:149-153`; rule `R1.copy` `rules.ts:54`; `replay.ts:32` | A caller-supplied `{rejected}` flag. Computation from `Observation.copyKeys` (`records.ts:97`) or `EmailFingerprint` (`:179`) is S6's (NOTES §0 `:24`, §1 `:44`). No code in `src` reads `copyKeys` or `EmailFingerprint`. | Rule built; computation not built. |
| Decision identity at commit | `store/kernel.ts:196-210` | `(decisionId, contentDigest)` supplied by the caller. Same ID with a different digest returns `email_changed ['identity']` before `fn` runs. All present with equal digests returns `already_applied`. A repeated ID in one commit throws (`:201`). Some present and some absent throws (`:210`). Pinned by `[S-10]` (`testing/storeSuite.ts:642`) and `[S-11]` (`:696`). | Store built. ID and digest derivation (HANDOFF:299-309) specified, not built. |
| `eventKey` | `decide.ts:83`, `:88`; `Decision.subject` (`records.ts:137-146`) | `eventIndex:kind` within one observation. DD-47 (DECISIONS `:176`) says the seam refuses repeated keys in one interpretation. The engine does not: reproduced C2b gives two proposals, both `0:statement`. At commit that is a repeated decision ID, which throws. | Engine: no check. Seam: not built. |
| `ProcessedMessage` | `records.ts:170`, key `:267-270` | (account, provider message id, location). No reader or writer in `src`. | Specified, not built. |
| Claim identity | none | `decide` takes `ClaimView` with no `id` (`types.ts:41-45`). | none |
| Statement content | none | No fact or rule compares a statement with a stored one for equality (`statementFacts` `decide.ts:293-303`, `void state`). Only strict date order is compared (`:883`, `:887`). | Built. |

### Case table
Reproduced in the disposable copy with fixture bill-A: a varying-amount bill, due Oct 15 and Nov 15, statements owned by Nov 15, label-sourced amounts, verified signature. "Later call" means I carried the resulting state forward.

| Case | Mechanism | `statementChanges` emits | Resulting cycle state |
|---|---|---|---|
| Same email, later call, same observation ID (C1) | In `decide`: none. At commit: kernel identity check if S6 supplies the same ID and digest. | `apply_statement{statementDate, expected}`. `update_binding` only while `statementSeen` is false in the input. | Same content; `decisionId` null in the engine's state. |
| Same email with `copyOf` supplied (C6) | `R1.copy` | `[]` (outcome `ignore`) | Unchanged. |
| Same claim twice in one call, two events (C2) | none | Event 0: `apply_statement`, `update_binding`. Event 1: `apply_statement` with the same values. | Same as after one. |
| Same claim twice in one interpretation (C2b) | None in the engine. A repeated decision ID throws at commit. | Two proposals, both `0:statement`, each with `apply_statement` and `update_binding`. | Same as after one. |
| Different email, same cycle, same date, same amount (C3) | none (new observation ID) | `apply_statement` with the same values | Same content. |
| Same date, different amount: 120 then 80 (C4); 0 then 50 (C4b); 50 then 0 (C4c) | None. The date test is strict (`:883`, `:392-395`). | C4: replaces `expected`. C4b: `apply_statement{5000}` plus `clear_closure` (`:897-899`), `closedAsOf` removed (`state.ts:164-168`). C4c: `apply_statement{0}` plus `set_closure nothing_due asOf`. | Last reading wins: C4 `expected 8000`; C4b open, 5000; C4c closed `nothing_due`, `closedAsOf` = the date. |
| Same date, $0.00 twice (C4d) | none | `apply_statement` and `set_closure nothing_due asOf` again | Same content. |
| Earlier date: 120 Oct 25 then 80 Oct 20 (C5); then $0.00 Oct 20 (C5b) | `olderStatement` (`:883`) and `staleBalance` (`:887`) | `[]` (plus `update_binding` if `statementSeen` is false) | Unchanged. |
| Later date: 120 Oct 25 then 80 Oct 28 (C7) | none | `apply_statement{statementDate Oct 28, expected 8000}` | Replaced. |
| Two events in one call, ascending dates (D1) or descending (D1b) | event order within the same kind | Ascending: both emit, second replaces. Descending: second emits `[]`. | Both end with the later date's values; the emitted lists differ. |
| Received in event 0 plus statement in event 1 (D2) | `KIND_RANK` | Statement decided first (`1:statement`), then `0:owner` | n/a |
| Statement plus past-due in one event (D3) | rank 0 before rank 1 | Statement `apply_statement` on Nov 15; past-due `set_balance_assertion` on Oct 15 dated Nov 1 | n/a |
| Same-date statement after an assertion (F1) | none | `apply_statement{expected 5000}`; assertion left in place | `balanceAssertion {0, 2026-10-28}` kept alongside `expected 5000`. |

Tests pinning each case:
- Earlier date: `reviewCycle11.test.ts:30-41`, `reviewCycle12.test.ts:75-86`, `reviewCycle13.test.ts:48-74`, `reviewCycle10.test.ts:59-72`.
- Newer replaces older in either order: `reviewCycle14.test.ts:42-55`.
- Copy of a return: `decideCorrections.test.ts:321-336`, `:160-185`. No test pins `R1.copy` on a statement claim.
- Same date and amount; same date, different amount; reprocessed email; same claim twice in one call; two statement events in one call: no test.
- Every `decide` call in the test kit is replayed afterwards for outcome and rule ID only (`fixturesA.ts:291-318`).

### Reach
Observed (reproduced) for the table rows: one binding, one bill shape, one verified verdict class. Derived for the order (code read end to end). Unresolved: the ID and digest S6 will assign, so the kernel's behavior for a reprocessed email is built but its inputs are not.

### Contradictions
DD-47 (DECISIONS `:176`) says repeated keys in one interpretation are refused by the seam. `decide` accepts them and emits both.

### Coverage
- Full reads: `decide.ts`, `relate.ts`, `combine.ts`, `rules.ts`, `state.ts`.
- Partial reads: `owner.ts:60-215`; `store/kernel.ts:1-540`; storeSuite [S-10] and [S-11].
- Searches: `copyOf`, `copyKeys|keyedDigest|ProcessedMessage|EmailFingerprint`, and the repeat patterns above.
- Reproduction scripts: `scratch13.test.ts` (C1-C7, D1-D3), `scratch13b.test.ts` (E1, F1), `scratch13c.test.ts` (decode strictness), all under `/tmp/m13work/repo`.
- Not varied: template bindings, stale stamps, other claim kinds, cards, other bills.

### Surprises
- On equal dates nothing orders two statements except reading order. The later-read one replaces the amount and can add or lift a closure; strict `<` is the only tie-break.
- A repeated statement emits a full `apply_statement`, not an empty list. Only the store can absorb the equal rewrite, and only if the record text is identical.

---

## Cross-mission discoveries
1. **An older balance assertion shadows a newer statement's expected amount in the combined view.**
   - Reproduced F1: a return reopened a $0.00-closed cycle, so `unclose` wrote assertion `{0, 2026-10-28}`. A later statement dated 2026-11-03 for a nonzero amount wrote `expected 5000` and left the assertion.
   - `combineFacts` takes the `balanceAsOf` branch first (`engine/combine.ts:148`) and `expected` only otherwise (`:160`). The combined result was `basis 'balance'`, `remainingCents 10000`, `owedCents 5000`.
   - No statement path in `src` clears `balanceAssertion` (`state.ts:142-151`).
   - This is observed behavior only. Whether it meets 03's "A newer statement replaces the assertion" is for the designer to judge from the spec text (quoted at `decide.ts:376`, `:389`).
2. A statement dated equal to an existing assertion also leaves the assertion in place (F1, last line).
3. The questions on repetition, revision movement and replay all lean on a layer that is not built: S6's decision ID and digest, `decisionId` stamping, `copyOf` computation, the finalizer. Everything the code does today is on the engine side of that line.
4. `Decision.result` (through `MONEY_RESULTS`) and `CycleState` record content (through `changedFields`) are two separate routes to a `cycleRevision` raise. The kernel raises each occurrence at most once per commit (`kernel.ts:490-505`).
5. Three different version-like things exist and only the first is written by the engine: `DecisionInputs.version`, `Decision.rulesVersion`, and the calendar version.

## Partial or trail-cold missions
All three are answered against their contracts. Open sub-questions:
- **Does a repeated equal statement move `cycleRevision`?** It depends on whether S6 stamps `expected.decisionId`, `minimumDue.decisionId` or `balanceAssertion.decisionId` with the new decision's ID.
  - Searches tried: `decisionId` across `src` (schema, engine `null` placeholders and test literals only); HANDOFF and NOTES for `decisionId` or `decisionRef` (only HANDOFF:209).
  - The observation that would settle it is the S6 write mapping, or a ruling stating the stamp.
- **Is the module finalizer's card-stale rule built anywhere?** Searches for `finalize` found only the kernel, the port and no-op test finalizers. It would be settled by the S6/openEmailStore implementation.
- **Does any deployed store hold records of an earlier era?** A deployment fact, outside the repositories.
