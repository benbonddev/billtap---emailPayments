# REPORT.md

## Basis
- Source: `/home/claude/billtap---emailpayments-src/src` at `f91b06bc17197723cd85dcfa5470a7666c38262e`, confirmed by `git rev-parse HEAD`. The tree was not modified.
- Spec copies under `context/specs/BillTap-Email-Payment-Detection/` and `/home/claude/billtap---emailpayments-design` were read as context only. `design/` below means `/home/claude/billtap---emailpayments-design`.
- Reproductions ran in a disposable copy at `/tmp/r18copy`, using `npm ci` and `npx jest`. The probe files are `src/engine/__tests__/probe18.test.ts` and `probe18b.test.ts`. "Observed" below means the probe ran that history; "seeded" means the starting cycle state was hand-built.
- Paths are relative to `src/` unless prefixed.
- The application layer is declared but not built. `app/types.ts:182-196` declares `EmailPaymentsCore` with no implementation, and no non-test file imports `engine/decide`, `displace`, `state` or `replay`.
- Abbreviations: BA = balanceAssertion, E = expected, SD = statementDate, MD = minimumDue, SA = settledAmount, CR = closedRedacted.

## M08 · D · outcome writers

Reach: enumerated for built `src/`. The unbuilt application layer is specified only.

### How changes reach a cycle
- All engine writes are `Change` values (`engine/types.ts:108-209`) applied by `applyChanges` (`engine/state.ts:49-225`). It copies its input (`:48-54`).
- Cycle writes go through `updateCycle` (`:72-80`) and then `cycleStateOrNew` (`:33-46`).
  - The cycle is created on first touch from the host read, with `closedRedacted:false`, revisions 0 and `planDigest ''` (`:39-42`).
  - It throws `no occurrence <key> in the host read` when the key is absent from `state.host` (`:45`, observed).
- The store does not write balance fields. Managed fields are only `cycleRevision`, `planRevision` and `planDigest` (`store/effects.ts:34-37`, `store/kernel.ts:285-346`). Generic `put` writes any other field as the caller gives it (`store/port.ts:40-47`).

### Change kinds that touch a cycle
Emitters were found by grepping every `kind: '<kind>'` literal over non-test files.

| Change | Fields written (`state.ts`) | Emitters |
|---|---|---|
| `apply_statement` | SD `:144`; E replaced and SA deleted `:145-148`; MD `:149` | `decide.ts:874-875`, pushed `:893` |
| `set_balance_assertion` | BA replaced whole `:152-156` | `decide.ts:642` (inside `unclose`), `:939` |
| `set_closure` | `closedBy` set; `closedAsOf` set, or deleted if the change has no `asOf` `:157-163` | `decide.ts:903` (nothing_due), `:926` (settled_per_statement) |
| `clear_closure` | deletes `closedBy` and `closedAsOf` `:164-169` | `decide.ts:638` (inside `unclose`), `:898`, `:940` |
| `set_settled_amount` | SA replaced `:137-141` | `decide.ts:708` |
| `move_cycle_state` | target receives the present `MOVED_FIELDS`; source is emptied, `closedRedacted=false`, `displacedAt` set `:184-199` (field list `:27-30`) | `displace.ts:67` |
| `set_displaced` | `displacedAt` `:181-183` | `displace.ts:81`, `:101` |
| `end_hold` | deletes hold instants `:173-180` | `decide.ts:479`, `displace.ts:81`, `:101` |
| `set_hold` | nothing `:170-172` | `decide.ts:848`, `:861` |

Other change kinds write attempts, allocations, overlays or bindings, not cycles. They are `create_attempt`, `reschedule_attempt`, `attach_evidence`, `set_attempt_status`, `allocate`, `reverse_allocation`, `suspend_allocation`, `reallocate`, `put_overlay` and `update_binding` (`state.ts:84-136`, `:200-221`).

### Operations
The entry for all claim operations is `decide()` (`decide.ts:100`), then `decideUnit` (`:506`), then `buildProposal` (`:573`).

- **Statement outcome** (`R7.statement`, `rules.ts:151`; `decide.ts:600-602`, `:867-931`).
  - Own cycle: `apply_statement` unless the statement is older than the stored one; `clear_closure` when new E is above zero and the closure is `nothing_due`; `set_closure nothing_due` for a qualifying `$0.00`.
  - Earlier open cycles of the bill: `set_closure settled_per_statement` plus `end_hold`, for an Auto-eligible `$0.00` past-due locator (`:915-928`). A statement proposal therefore writes cycles other than `proposal.occurrence`.
- **Past-due `reopen` or `alert`** (`rules.ts:122-125`, `:139-145`; `decide.ts:933-951`): `set_balance_assertion` (only when the claim has a statement or sent date), `clear_closure` on reopen, `end_hold`.
- **Failed, returned or cancelled with outcome `reopen`** (`decide.ts:953-961`, `:635-645`): `unclose`, meaning `clear_closure` plus BA `$0.00` as of `closedAsOf`. The BA is written only when the closure is a dated statement closure and the stored BA is absent or strictly older.
- **Other correction outcomes** (`correct`, `alert`, `reconcile`, `review`, `ignore`): no SD, E, BA or closure writes.
- **Received Auto** (`R9.same_payment` with upgrade, `R9.auto`): `set_settled_amount` with basis `assumed_from_range` only (`decide.ts:699-709`, called at `:730` and `:751`). The bill must be variable, E, SA and BA absent, and the amount `in_range_on`.
- **Ask, scheduled, credit, pending, notice:** no writes to these fields.
- **`displace()`** (`displace.ts:49-106`):
  - With lineage: `reallocate` then `move_cycle_state`.
  - Without lineage and with live allocations: `suspend_allocation` plus `end_hold` and `set_displaced`.
  - Without lineage and without live allocations: a `CycleMove` with `from === to` carrying `end_hold` and `set_displaced` only (`:97-103`).
- **`replay()`** (`replay.ts:24-61`) writes nothing. It returns `{outcome, ruleId, facts}` and discards `changes`.
- **Hypothetical application:** `decide.ts:429` runs `applyChanges(..., -1)` on a local copy for the coverage fact and discards it.
- **Store `put` and `remove`** (`store/kernel.ts:285-346`, `:427-438`, `:457-474`): see M10, S7.

### Writers asked about for which `src/` has no writer
- **Card answers and user corrections.** `CardAction` kinds are declared (`app/types.ts:20-41`) and `act()` is declared (`:188`), but nothing implements them. Specified writers, from spec copies only:
  - `skip` closes as skipped (`context/specs/.../03-Decisions-and-scheduling.md:150`; closure reason at `07-BillTap-App-Integration.md:211`).
  - `whole_bill` writes SA with basis `user` (`design/FEAT-001-design-08_HANDOFF.md:734`).
  - The engine emits neither `closedBy 'skipped'` nor SA basis `user`.
- **Host reads.** Specified: the app writes `dueDate` (`design/...HANDOFF.md:209`). Built: only `cycleStateOrNew` seeds `dueDate` (`state.ts:40`), plus `displace`.
- **Delete email data.** It would set `closedRedacted` and `openRedacted` (`04-Data-privacy-and-compliance.md:196-197`; `07:472`). Nothing in `src` writes `closedRedacted: true`, `openRedacted` or `skipped` (grep).
- **Merge and reset.** No merge or reset of a `CycleState` exists. The only clearing is `clear_closure`, `delete cs.settledAmount` (`state.ts:147`), `end_hold`, and the source side of `move_cycle_state`.

### Ordering
**Within one `decide` call** (`decide.ts:100-135`):
- Units sort by `KIND_RANK`: statement 0, past_due 1, failed/returned 2, cancelled 3, received 4, scheduled 5, credit 6 (`owner.ts:68-70`; comparator `decide.ts:93-97`).
- Each unit sees the state the earlier units left (`:123`, `:132`).
- Changes inside one proposal apply in list order (`state.ts:82`).
  - Statement proposal: `apply_statement`, `clear_closure`, `update_binding`, `set_closure`, `end_hold`, then the earlier-cycle closures (`:893-928`).
  - `clear_closure` (`:897`, needs E > 0) and `set_closure nothing_due` (`:903`, needs a qualifying zero) are mutually exclusive.
  - Past-due proposal: BA, `clear_closure`, `end_hold` (`:939-941`).
- Facts are computed once per unit, before its changes (`:506-511`).

**Across calls:** there is no ordering code in `src`. The caller supplies `DecideInput.cycles`. No arrival counter or decision sequence is compared by any writer. Freshness guards are date-based and not uniform:

| Writer | Guard | Location |
|---|---|---|
| `apply_statement` SD | skipped when older than the stored SD, or undated while an SD is stored (`olderStatement`) | `decide.ts:882-883`, `:893` |
| `apply_statement` E and MD | only if not `staleBalance` (date at least `balanceRestsOn`, the latest of SD, BA date, and a statement closure's `closedAsOf`) | `:887-892`, `:380-396` |
| `set_closure nothing_due` | `staleBalance` | `:901` |
| `clear_closure` (own cycle) | rides on `change.expected` | `:897` |
| `set_closure settled_per_statement` | `olderThanBalance` per earlier cycle | `:918` |
| `set_balance_assertion` (past due) | an older claim gets `contradicts:false`, so no rule fires | `:456-462` |
| `set_balance_assertion` (`unclose`) | only if stored BA is absent or older than `closedAsOf` | `:640-643` |
| `set_settled_amount` | no date test, only absence of E, SA, BA | `:701-706` |

Equal dates pass every guard (`<`, not `<=`).

### Re-processing and replay
- The engine has no dedupe. An exact repeat is classified before it by `DecideInput.copyOf`, giving `R1.copy` and `ignore` (`decide.ts:149-153`, `rules.ts:54`; test `decideCorrections.test.ts:321`). Nothing in `src/` produces `copyOf`.
- Observed (P3, P4): the same statement decided twice leaves the same cycle. For the 7000 statement of 2026-10-12, `apply_statement` is re-emitted with the same SD and E. For the `$0.00` statement, `set_closure` is re-emitted with the same `asOf`.
- **Observed (Q3):** a `$0.00` statement (2026-10-28) closed the cycle, and a return (2026-11-02) reopened it (BA `$0.00` as of 2026-10-28). The same statement decided again with `copyOf:null` emitted `apply_statement, set_closure` and closed the cycle again (`settled:true`, basis `closed`). The cause is the equal date passing `olderThanBalance` (`decide.ts:392-396`) and `set_closure` being unconditional (`:901-903`). Spec text: "processing the same statement again changes nothing" (`03-Decisions-and-scheduling.md:161`).
- **Replay** re-runs `decideUnit` on `ctx.state`, the pre-decision state (`decide.ts:993-1002`, `replay.ts:59`), and returns outcome, rule and facts only (`replay.ts:14-18`, `:60`). `decodeDecisionInputs` checks only that the seven state parts are arrays (`:74-79`). The test harness checks outcome and rule after a JSON round trip (`fixturesA.ts:299-315`).

**Surprise:** an empty `apply_statement` (undated, non-qualifying, nothing stored) is still pushed (`:893`) and creates an empty `CycleState`. Observed (P9).

**Coverage:**
- Read: `engine/{decide,state,displace,replay,combine,relate,rules,owner,types}.ts`; `store/{kernel,effects,port}.ts`; `records/records.ts`; `app/types.ts`.
- Searched: greps over `src` for the field names, `merge|reset|copyOf|unclose|applyChanges|cycleStateOrNew`, and every change-kind literal.
- Tests: `decideCorrections`, `displace`, `combined`, `reviewCycle3/7/13/14/16/17`, `storeSuite`.
- Probes: P3, P4, P9, Q3.
- Git history was not read.

## M09 · I · joint consistency

Reach: derived for the built writers, since every writer is enumerated and each rule follows from the cited guards. Observed where marked.

### Written together
- One statement proposal on its own cycle writes SD, E and MD in one `apply_statement` (`decide.ts:874-893`).
- With a qualifying `$0.00` it also writes `set_closure nothing_due` with `asOf` equal to that SD (`:878-879`, `:903`).
- E and the closure rest on the same condition (`:870`, `:888`, `:901`), so a `nothing_due` closure is always written with E = 0. Observed (P4; `decideStatements.test.ts:23`).
- Past due writes BA, and on reopen also `clear_closure` (`:939-940`). BA is always above zero here, because `contradicts` means `amount > after` (`:464-465`).
- A reopen correction writes `clear_closure` plus BA `$0.00` (`:635-645`).
- Variable Auto writes SA only (`:701-702`).

### Coupling rules
- **R1:** `closedAsOf` is written, cleared and moved only with `closedBy` (`state.ts:157-169`, `:27-30`). `settled_per_statement` always has it (`decide.ts:926`). `nothing_due` lacks it only for an undated statement.
- **R2:** `closedAsOf` equals the SD of the same proposal at write time, but later statements can move SD alone.
- **R3:** `apply_statement` with E deletes SA (`state.ts:145-148`). SA is written only when E, SA and BA are absent (`decide.ts:701-702`). The engine's own writers never leave E and SA together.
- **R4:** BA is written only by past due (date at least `balanceRestsOn`, amount above payments after the date) or `unclose` (stored BA absent or strictly older). BA's date never decreases per cycle. An equal-dated past due replaces BA's amount. An equal-dated `unclose` keeps the stored BA.
- **R5:** while a `nothing_due` or `settled_per_statement` closure stands, BA is frozen. Reopen clears the closure in the same proposal (`:940`, `:956` via `:638`), and alert needs an open cycle (`rules.ts:139-145`, `decide.ts:413-417`).
- **R6:** SD and E are guarded differently. A newer non-qualifying statement updates SD and leaves the older statement's E, so SD is not E's date. MD is replaced only when the new statement carries a qualifying minimum (`:891`), so MD can be stale against E.
- **R7:** a closure's `asOf` is not older than BA's date when written (`:901`, `:918`; equal allowed).
- **R8:** a statement owing more than zero clears a `nothing_due` closure but not `settled_per_statement` (`:897`).
- **R9:** nothing deletes BA, E, SD or MD (grep over emitters and `state.ts`), except the source side of `move_cycle_state`. **`apply_statement` does not touch BA (`state.ts:142-151`).**

### Can BA and E differ, and who prefers which
Yes, in amount and in date. Observed:
- **Q1** (built only from `decide` plus `applyChanges`):
  - Receipt of `$100.00` on 2026-10-26.
  - `$0.00` statement on 2026-10-28: E 0, closure `nothing_due` as of 2026-10-28.
  - Return on 2026-11-02: rule `R6.failed.reopen`, closure cleared, BA `$0.00` as of 2026-10-28, E still 0.
  - Statement owing `$70.00` on 2026-11-10.
  - Final cycle: SD 2026-11-10, E 7000, BA 0 as of 2026-10-28.
  - Combined: `basis:'balance'`, `remainingCents:10000`, `owedCents:7000`, `settled:false`.
  - Before the last statement: `owedCents:0`, `remainingCents:10000`.
- **P5** (seeded BA 5000 as of 2026-10-10, then a 7000 statement dated 2026-10-12): BA kept; `basis:'balance'`, `remainingCents:5000`, `owedCents:7000`.

| Reader | Rule | Location |
|---|---|---|
| `combineFacts` | closure, then BA, then E, then BillTap, chosen by presence and not by date; `owedCents` = E or SA else host | `combine.ts:139-144`, `:148-163`, `:171` |
| `cycleFacts` | SA hides E; CR hides `closedBy` (`details_removed`) | `:350-362` |
| `balanceAsOf`, `balanceRestsOn`, `olderThanBalance` | the latest date among SD, BA date and statement-closure `closedAsOf` wins | `decide.ts:365-396` |
| `matchAmount` | "statement-backed" if E, SA or BA exists, then reads combined remaining | `relate.ts:171-175` |
| `variableSettlement` | acts only if E, SA and BA are absent; closure is ignored | `decide.ts:701-702` |
| `askCard` | reads MD | `:807` |
| `windowOpens` | reads SD | `relate.ts:74-76` |
| `holdsEmailState` | any of the fields | `displace.ts:43-47` |

The two preference rules, latest date on the decision side and BA-over-E on the combined side, agree when BA's date is not older than SD. They diverge in Q1 and P5.

### Dates
- SD is at most the cycle's due date, because a statement belongs only to an occurrence due on or after its date (`decide.ts:235-238`).
- A past-due BA is on `pastDueCycle` (`owner.ts:203-207`), normally dated after that due date.
- A past due dated 2026-10-10 against a cycle due 2026-10-15 got `R6.no_owner` (P1, P1b, P2).
- `unclose` BA takes `closedAsOf` (equal to SD for `nothing_due`). A later same-cycle statement then gives BA older than SD. That history is reachable (Q1).

### Reachability of combinations
Reachable:
1. SD + E (+MD). Observed (P3).
2. SD alone. Derived.
3. E without SD. Derived.
4. Empty record. Observed (P9).
5. `nothing_due` + E 0 + SD + `closedAsOf`. Observed (Q1 step 1).
6. `nothing_due` without `closedAsOf`. Derived. Read by `undatedStatementClosure` (`:408-411`); tests `reviewCycle16.test.ts:81`, `reviewCycle17.test.ts:48`.
7. `settled_per_statement` + older BA. Observed (P11: BA 10000 as of 2026-10-28, closure as of 2026-11-05) and pinned by `reviewCycle3.test.ts:48-66` (hand-built). With E > 0: derived, because the closure loop only checks `isOpen` (`:916`).
8. BA alone. Observed (P11 step 1; `combined.test.ts:28`, `:136`).
9. BA `$0.00` + E 0 + SD, no closure. Observed (Q1 step 3).
10. BA older than SD with E present. Observed (Q1, P5).
11. `nothing_due` over an equal-dated BA `$0.00`. Observed (Q3).
12. SA + BA, SA + closure. Derived (`decide.ts:701-702`, `:939`, `:926`). Hand-built at `displace.test.ts:215-239`.
13. E + SA together: only through `move_cycle_state` onto a target that holds SA. Observed (P8 "a").

Not reachable from built writers (derived):
- `nothing_due` with E > 0.
- BA dated later than a standing closure's `closedAsOf`.
- E basis `whole_bill` or `assumed_from_range`.
- SA basis `user`.
- `skipped`, `closedRedacted:true` and `openRedacted`. They are schema-legal and read (`records.ts:187-200`, `combine.ts:350-362`) but have no writer.
- `closedAsOf` without `closedBy`.

**Disconfirming checks:**
- No change deletes BA or E on a newer statement.
- SD's guard looks only at the stored SD.
- The tests pin neither Q1 nor Q3. No test sets E and BA together with BA older than SD (grep of `balanceAssertion` in tests).

### Closure with BA or E > 0
- Closure + BA: yes. `combineFacts` reads `closed` and ignores BA. The decision side reads both. A `skipped` closure contributes no date (`statementClosure`, `:357-359`).
- Closure + E > 0: yes for `settled_per_statement` (derived); no for `nothing_due`.
- Reopening an equal-dated assertion-plus-closure keeps the assertion's amount instead of `$0.00` (`:640-643`). Derived; no test or probe covers it.
- E is never cleared on reopen, so E 0 persists beside BA (Q1).

**Coverage:**
- Source: `engine/*` and `records/records.ts:184-203`.
- Tests: grep of all tests for `balanceAssertion`; partial reads of `combined`, `reviewCycle3/7/13/14/16`, `displace`.
- Probes: P1, P1b, P2, P3, P4, P5, P5b, P8, P9, P11, Q1, Q2, Q3.
- Seeded probes: P5, P5b, P8.

## M10 · F · container lifecycle

Reach: enumerated for engine transitions. Removal and reset are excluded in the engine (none exist). Store `remove` was read in code. Application transitions are specified only.

Readers: SC = `statementChanges`, OTB = `olderThanBalance`, CF = `combineFacts` with `cycleFacts`.

| State | How reached | SC / OTB / CF see | Path back to an open cycle |
|---|---|---|---|
| **S0 absent** | no record (`state.ts:32`, comment: the app creates it before anything belonging to the cycle) | `cycleOf` undefined (`relate.ts:62-64`). Never older or stale. Facts revision 0, basis `billtap` (`combine.ts:164-167`, `:347-349`) | first touching change creates it; throws if the key is not in the host read (observed) |
| **S1 created, empty** | any cycle-touching change on S0. Not `end_hold` (`state.ts:174-179`). Observed: empty `apply_statement` (P9), `clear_closure` on an absent key (P8 "c") | as S0 | already open-reading |
| **S2 statement applied** | `apply_statement` (`state.ts:142-151`) | older: no change. Equal or newer: re-applied. E and MD also need `!staleBalance`. Undated on a stored SD: nothing pushed (`decide.ts:882-883`). Basis `expected` (`combine.ts:160-163`) | open |
| **S3a `nothing_due`** | `decide.ts:903` | newer owing: E set and closure cleared (`:897`). Newer non-qualifying: SD only. Newer `$0.00` or equal re-read: closure rewritten (Q3). CF `closed`, owes 0 (`combine.ts:139-144`) | `clear_closure` via own newer statement owing (`:897`), past-due reopen (`:940`), or correction reopen via `unclose` (`:956`, `:635-645`) |
| **S3b `settled_per_statement`** | `decide.ts:926` on earlier open cycles | its own statements are older than `closedAsOf` (always later than its due date), so they cannot change it; `:897` tests `nothing_due` only | reopen routes only (`:940`, `:956`) |
| **S3c `skipped`** | no writer in `src` (`records.ts:195`; store tests `testing/storeSuite.ts:116`, `:1316`) | closure present; `statementClosure` false, so no date contribution | reopen routes; `unclose` clears only |
| **S3d `closedRedacted:true`** | no writer (specified, `04-...:196`) | `isClosed` reaches it via `combinedOf` (`decide.ts:413-417`). CF `details_removed`, totals 0 (`combine.ts:139-143`, `:361`) | `clear_closure` does not touch CR (`state.ts:164-169`). The only built reset is the source side of a move (`:195`) |
| **S4 closure cleared** | `clear_closure` | open. E, SD, MD and BA are kept. After `unclose`, BA `$0.00` at `closedAsOf` raises `restsOn`. CF shows BA if present, else E (E 0 survives a reopen) | already open-reading |
| **S5 moved, source** | `move_cycle_state` from `displace.ts:67` | key absent from the host read, so no owner resolves to it. `combinedOf` undefined (`combine.ts:385-389`), `isOpen` false (`relate.ts:67-71`) | none. `displacedAt` is set, so `displace` skips it (`displace.ts:58`) |
| **S5′ moved, target** | same change | as the fields received | n/a |
| **S6 key not listed (no lineage)** | `displace` marks `displacedAt` and ends the hold; fields stay (`displace.ts:97-103`; `design/...04_DECISIONS.md:84`) | not reached | key returns in a later read: nothing proposed (`displace.test.ts:285-294`). No code clears `displacedAt` |
| **S7 removed or reset** | none in the engine (searched all change kinds, `delete `, `remove(`, `reset`). Store `remove` is allowed only if no Allocation, PendingManualPayment or money Decision names the occurrence (`store/kernel.ts:427-438`); a removed key leaves revision floors (`:457-474`) and a recreated cycle starts from them with `planDigest ''` (`:301-309`) | n/a | recreated at S1; no field is restored. The only caller of `remove('CycleState')` is test-only (`testing/storeSuite.ts`) |

### `move_cycle_state` details (observed, P8 and Q2)
- It overlays rather than replaces. For each of the 11 `MOVED_FIELDS`, the target takes the source value when it is not `undefined` (`state.ts:189-190`).
- A field the target holds that the source lacks stays. The target kept SA while taking the source's E, BA and closure.
- A target `closedRedacted:true` is overwritten by the source's `false` (Q2 output `cr:false`).
- The target is not marked displaced.
- `dueDate`, revisions and `planDigest` are not moved.
- The source keeps its identity fields, with `closedRedacted:false` and `displacedAt` set (`state.ts:193-197`).
- The no-lineage, no-allocation case is a `from === to` move carrying only `end_hold` and `set_displaced`. No field moves.
- Displacement selection (`displace.ts:53-58`): bill present and not deleted or canceled; due date not before today and inside the window; key absent from the read; `displacedAt` unset; email state held. Exclusion table: `displace.test.ts:253-265`.
- `displacedAt` appears only at `displace.ts:58` and `state.ts:182`, `:196`. A displaced key that returns keeps it and can never be displaced again.
- `olderStatement` implies `staleBalance`, because `balanceRestsOn` includes SD. The converse fails. A statement older than BA but not older than SD still rewrites SD, not E or closure.

**Surprises:**
- Reopen never clears E, and nothing clears BA.
- An empty `apply_statement` creates a record.
- A move can lower a target's `closedRedacted` from true to false.

**Coverage:**
- Read: `engine/{state,decide,combine,relate,displace,types}.ts`; `store/{kernel,effects,port}.ts`; `records/records.ts:184-203`, `:286-292`.
- Tests: `displace.test.ts:162-299`, `reviewCycle13.test.ts:77-95`.
- Searched: greps for `displacedAt`, `closedRedacted`, `remove(`, `reset`.
- Probes: P8, P9, Q2.
- Git history was not read.

## Cross-mission discoveries
1. The combined view picks BA over E by presence. The decision side picks the latest date. Observed split (Q1, P5): `remainingCents` follows BA while `owedCents` follows E, and E's statement is the newer. Spec `03-...:161` says "A newer statement replaces the assertion". No built writer does that (R9).
2. A reopened cycle keeps E at its old value (E 0 with `remainingCents` 10000, Q1 step 3).
3. Re-reading an already-processed statement re-closes a cycle a later event reopened (Q3), unless `copyOf` marks it a copy first. Nothing in `src` sets `copyOf`.
4. Equal dates pass every freshness guard, so equal-date evidence is last-writer-wins.
5. A statement proposal also writes earlier cycles of the bill (`decide.ts:915-928`).
6. `set_settled_amount` checks presence only, with no date test (`:701-706`).
7. SD is not the date of E, and MD can be stale against E (R6).

## Partial or unresolved parts (none is `trail cold`)
- **Application-layer writers** (card answers, host-read `dueDate` writes, Delete email data, user-entered SA, Skip, any app-level removal or reset). They are absent from `src`. Observation that would settle it: the S6 implementation, read for every `put` of `CycleState`.
- **Whether a past due can land on a predecessor cycle dated before that cycle's own due date.** Tried: P1, P1b, P2, which gave `R6.no_owner` with default windows. Observation that would settle it: a trace of owner resolution and `windowOpens` when the next cycle's window is opened by a stored SD (`relate.ts:74-76`, `owner.ts`). Q1 does not depend on this, since it reaches BA older than SD through `unclose`.

All figures come from probe output or from tests as cited. No expected figure was derived from the code under test beyond what a probe printed.

Files written: none (see the delivery note at the top).
Probe files in the disposable copy (outside the roots): `/tmp/r18copy/src/engine/__tests__/probe18.test.ts` and `/tmp/r18copy/src/engine/__tests__/probe18b.test.ts`.
Note: a `ls` of `/home/claude/billtap---emailpayments-src/items/FEAT-001-S3` listed item file names (`ITEM.yaml`, `NEXT.md`, `REQUEST.md`). I did not open any of them.
