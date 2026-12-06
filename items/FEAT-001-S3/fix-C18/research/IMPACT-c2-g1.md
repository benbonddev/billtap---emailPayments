# Report: group 1 (M01 to M04), statement outcome, stored balance assertions, the cycle balance read

## 0. Basis, method, how to read this

- Source read: `/home/claude/billtap---emailpayments-src/src` at `f91b06bc17197723cd85dcfa5470a7666c38262e`. `git status` was clean before and after. Nothing in the roots was modified. Context read: `context/specs/BillTap-Email-Payment-Detection/03-Decisions-and-scheduling.md` and `/home/claude/billtap---emailpayments-design/FEAT-001-S3-DESIGN-NOTES.md`. Both are context only, never proof of behavior.
- Paths are relative to `src/engine/` unless they begin with another directory. `T:` means a test file under `src/engine/__tests__/`.
- Behavior was reproduced under the command grant, in a disposable copy `/tmp/probe18`. That copy holds `src`, an `npm ci` install, and probe files I wrote there. The probes call the real `decide` and `applyChanges` and print the output. Every figure in a "probe" row is an input I chose and an output the code gave. None is offered as an expected figure. "Probe" rows are observed for that input only. "Code" rows are derived by reading, not run.
- Probe fixtures are the repository's own (`T:fixturesA.ts`):
  - bill-A is monthly, with a locator-labelled binding (`loc(...)` amounts have `source: 'locator'`, so they qualify), a verified verdict, a fresh stamp and `captureComplete` true.
  - Occurrences are due 2026-09-15, 10-15 and 11-15.
  - The statement is dated 2026-10-20 ("D") and resolves to the 2026-11-15 occurrence ("NOV").
  - "Undated" means `dateMeaning: 'due'`, with `effectiveDate` equal to NOV's due date.
- Reach words are those of the contract: observed, enumerated, derived, excluded, unresolved.
- `Change[]` is consumed by exactly one function in `src`, `applyChanges`. No code in `src` maps changes to store writes. The design notes call that "S6" (`FEAT-001-S3-DESIGN-NOTES.md` section 0, item 3). "Stored state" below therefore means the engine's in-memory `CycleState` after `applyChanges`, plus what the store's own rules would do with a write.

---

## 1. Shared path (M01 to M04)

### 1.1 From `decide` to `statementChanges`

1. `decide` (`decide.ts:100-135`) resolves each event's owner and builds units with `unitsOf` (`decide.ts:75-91`). Statement claims have `KIND_RANK` 0 (`owner.ts:69`), so they sort first. For each unit it calls `decideUnit` (`decide.ts:121, 130`) and then `applyChanges(state, proposal.changes, n)` (`decide.ts:123, 132`). A later claim of the same email is therefore decided against the state the earlier one left.
2. Owner of a statement claim is `resolveStatement` (`owner.ts:182-189`):
   - It takes the first occurrence in due-date order with `dueDate >= claim.effectiveDate`, whatever the claim's `dateMeaning`. It is never `early` and never has `cycles`.
   - If none exists and the event also carries a past-due claim, the event resolves by the past due (`owner.ts:155-165`).
   - `refineUnit` (`decide.ts:490-498`) then gives the statement no owner when the resolved occurrence's due date is before the statement's `effectiveDate`.
3. `decideUnit` (`decide.ts:506-532`) runs `refineUnit`, `factsOf` (`decide.ts:177-219`; statement facts at `293-304`), `firstMatch` (`rules.ts:216-220`) and `buildProposal` (`decide.ts:573`). The `'statement'` case of `buildProposal` calls `statementChanges` (`decide.ts:600-602`).
4. Rules that stop a statement before `R7.statement`:
   - `R1.trash`, `R1.copy`, `R1.set_aside` (`rules.ts:53-55`).
   - `R2.spam` (`57-60`): a statement in spam is always ignored.
   - `R3` duplicated header (`62`).
   - `R4.unbound` (`64`).
   - `R4.earlier_sender` (`66-69`): a statement read under an earlier binding revision.
   - `R7.unverified` (`148`): trust other than `verified_accepted`.
   - `R7.ambiguous` (`149`): several owners.
   - `R7.no_owner` (`150`).
   - `R7.statement` (`151`) is unconditional for the rest.
   - So `statementChanges` runs only for inbox mail, a bound current-revision sender, a verified signer the binding accepts, and one owning occurrence. Reach: enumerated.
5. Facts that `statementChanges` reads (`decide.ts:293-304`):
   - `amount`: `none | generic | qualifying | qualifying_zero`.
   - `agrees`: `claim.plainTextAgrees`.
   - `uncertain`: `!bill.captureComplete` or the occurrence's `uncertain` (`decide.ts:155-159`).
   - `templateBinding`: `autoBasis` or `directoryEntryId` present.
   - `stampFresh`: `env.freshness?.fresh === true` (`decide.ts:162`).
6. Every `R7.statement` decision has `outcome: 'statement'` and `result: 'applied'` (`rules.ts:233-236`), with reasons `[{ code: 'statement' }]` only (`decide.ts:515`). A statement that changes nothing (stale, window-only or empty) is still recorded as `applied` with the same reason. The record carries no marker of staleness. Probe: rows marked "update_binding only" below all returned `R7.statement/statement`.

### 1.2 Order of `statementChanges` output (code `decide.ts:867-931`, probe-confirmed)

Each step is conditional, in this order:
1. `apply_statement` for the owning occurrence, unless `olderStatement` (`decide.ts:893`). `olderStatement` means a stored `statementDate` exists and the statement is undated or dated earlier. It carries:
   - `statementDate`, iff `statementDateOf` returns one (`879`).
   - `expected` and `minimumDueCents`, iff `sets && chosen defined && !staleBalance` (`888-892`).
2. `clear_closure` for the same occurrence, iff `change.expected` was set, its amount is above 0, and the stored `closedBy === 'nothing_due'` (`897-899`). It tests `change.expected`, not whether `apply_statement` was pushed. The two coincide because `olderStatement` implies `staleBalance`.
3. `update_binding {statementSeen: true}`, iff the binding's `statementSeen` is false (`900`).
4. `set_closure {nothing_due, asOf: statementDate}` (asOf omitted when undated) plus `end_hold`, iff `sets && facts.amount === 'qualifying_zero' && !staleBalance` (`901-905`). `end_hold` is emitted only if the cycle holds `holdEndsAt` or `backupReminderAt` (`decide.ts:477-480`).
5. The earlier-open-cycle block (`906-930`): per earlier occurrence, either `set_closure {settled_per_statement, asOf}` plus `end_hold`, or an `earlier_open` card. Detail is in 2.4.

`sets` means: amount is qualifying or qualifying-zero, `agrees`, not `uncertain`, and (not a template binding, or a fresh stamp) (`870-871`).

---

## 2. M01 (A, path trace): statement claim to stored cycle state

### 2.1 Answer

The path is 1.1 and 1.2. `statementChanges` never emits `set_balance_assertion`. The only producers of that kind are `pastDueChanges` and `unclose` (see M02). Its closure-related emissions are:
- `set_closure`: `nothing_due` on the own cycle, `settled_per_statement` on earlier cycles.
- `clear_closure`: own cycle only, and only when the stored closure is `nothing_due`.

It never writes or clears `balanceAssertion`, `closedRedacted`, `settledAmount` (other than the deletion inside `apply_statement`), or `cycleRevision`. It has no early return and no refusal. The only skips are the conditions above.

Reach: enumerated for the code branches (the function is 65 lines, read in full). Observed for the table rows below.

### 2.2 Rules that decide each row (derived, then probed)

Notation:
- D: the statement's date (`statementDateOf`).
- sd: stored `statementDate`.
- A: stored `balanceAssertion.statementDate`.
- C: `closedAsOf`, counted only when `closedBy` is `nothing_due` or `settled_per_statement` (`decide.ts:357-372`).
- R: the latest of sd, A, C (`decide.ts:380-387`).

Tests:
- `olderStatement` = sd defined and (D undefined or D < sd) (`883`).
- `staleBalance` = R defined and (D undefined or D < R) (`olderThanBalance`, `392-395`). Equal dates are not older in either test.

Application of `apply_statement` (`state.ts:142-151`):
- `statementDate` is set if present.
- If `expected` is present, it is replaced with `{amountCents, basis, decisionId: null}` and `settledAmount` is deleted.
- `minimumDueCents` replaces `minimumDue`.
- Absent optionals leave stored values alone.

### 2.3 Table: prior state x statement -> emitted changes (in order) -> CycleState after `applyChanges`

Setup:
- Dated statement D = 2026-10-20.
- "$X" is a locator `due` amount above 0.
- "$0" is a qualifying zero.
- "W" is a window-only statement (generic amount, no usable amount, or any case where `sets` is false).
- Every row also emits `update_binding` while `statementSeen` is false. I omit it below.
- Evidence for all rows is the probe `/tmp/probe18/src/engine/__tests__/probeM01.test.ts` (outputs in `/tmp/probe18/matrix.txt`), run against `decide.ts:867-931` and `state.ts:142-169`.
- The "Test" column names the test that pins the behavior, with figures as written, or "no test".

**Dated statement (D = 10-20)**

| Prior cycle state | $0 | amount > 0 | W | Test |
|---|---|---|---|---|
| No row, or a bare row | `apply{sd=D, expected 0/statement}`, `set_closure{nothing_due, asOf D}`. Row ends with `statementDate D`, `expected 0`, `closedBy nothing_due`, `closedAsOf D` | `apply{sd=D, expected X/statement}`. Row has `statementDate D`, `expected X` | `apply{sd=D}`. Row has `statementDate D` only | S-12 A/B/C `T:decideStatements.test.ts:23-67`. A: expected 0, closure `nothing_due`, statementDate 2026-09-20. B (generic $0): no `expected`, no `minimumDueCents`. C (template, stale stamp): same as B. No test asserts the `asOf` value |
| sd < D, with `expected` | Same as row 1: overwrites `expected` and `statementDate` | Same | `apply{sd=D}`. Stored `expected` stays | `T:reviewCycle14.test.ts:40-55` ($0 dated Oct 20, then $50.00 dated Oct 25, either order, owes 5000) |
| sd == D, with `expected` | Same as row 1 | Same | `apply{sd=D}` | no test |
| sd > D (any other fields) | `update_binding` only. Cycle unchanged | Same | Same | `T:reviewCycle11.test.ts:21-40`. Stored sd 2026-10-25, expected 12000. Statements dated 10-20 of $0 and $80.00: no `set_closure`, owes 12000 |
| `expected` with no sd, or sd only (< D), or `minimumDue` only | As row 1. `minimumDue` stays unless the claim has a qualifying minimum | As row 1 | `apply{sd=D}` | no test |
| Assertion A < D, no sd | As row 1. Assertion is kept | `apply{sd=D, expected X}`. Assertion kept | `apply{sd=D}` | no test of a statement over an older assertion (see 2.5) |
| Assertion A == D | As row 1. Assertion kept | Same | Same | no test |
| Assertion A > D, no sd | `apply{sd=D}` only: no `expected`, no closure | Same | Same | `T:reviewCycle13.test.ts:62-74`. Assertion $50.00 as of Nov 25 on NOV, $0 statement Oct 20, either read order: no `closedBy`, owes 5000 |
| `nothing_due`, C <= D or no C | `apply`, then `set_closure` again with asOf D | `apply{sd=D, expected X}`, then `clear_closure` (deletes `closedBy` and `closedAsOf`) | `apply{sd=D}`. Closure and its old `closedAsOf` stay | `T:reviewCycle14.test.ts:40-55` (behavioral). No test asserts the `clear_closure` kind |
| `nothing_due`, C > D, no sd | `apply{sd=D}` only (code; a probe with sd also 10-25 gave `update_binding` only) | Same | Same | no test |
| `settled_per_statement`, C <= D or no C | `apply`, then `set_closure{nothing_due, asOf D}`, which overwrites `settled_per_statement` | `apply{sd=D, expected X}` only. `closedBy` stays `settled_per_statement`, `expected` is written, `closedAsOf` stays | `apply{sd=D}` | no test |
| `settled_per_statement`, C > D | `apply{sd=D}` only | Same | Same | no test |
| `skipped` | `set_closure{nothing_due, asOf D}` overwrites `skipped` (R is undefined, so not stale) | `apply{sd=D, expected X}` only. `skipped` stays | `apply{sd=D}` | no test |
| `closedRedacted: true` (no `closedBy`) | `closedBy nothing_due` written. `closedRedacted` stays true | `expected` written. Flag stays | `statementDate` only | no test |
| `settledAmount` (user, 9000 in the probe) | `expected 0` written, `settledAmount` deleted, then closure | `expected X` written, `settledAmount` deleted | `settledAmount` stays. `statementDate` written | no test |

**Undated statement (D undefined)**

| Prior | $0 | amount > 0 | W | Test |
|---|---|---|---|---|
| No row, bare, `expected` only, closure with no C, `skipped`, `closedRedacted`, or `settledAmount` | `apply{expected 0}` (no `statementDate`), `set_closure{nothing_due}` (no `asOf`). An earlier `closedAsOf` is deleted by `set_closure` (`state.ts:159-161`) | `apply{expected X}`. `clear_closure` if the prior was `nothing_due` | `apply{}`: an `apply_statement` with only `occurrence`, a no-op in value. Emitted when the cycle has no stored sd | no test with these priors. Undated with no prior: `T:reviewCycle5.test.ts:40-55` (no `statementDate` in the change) |
| Any stored sd | `update_binding` only | Same | Same | `T:reviewCycle12.test.ts:162-173`. Stored sd 2026-10-25 and expected 12000, undated $0: no `set_closure`, owes 12000 |
| Assertion, or a `settled_per_statement` / `nothing_due` with C, and no sd | `apply{}` empty (`staleBalance` is true, so no `expected` and no closure) | Same | Same | no test |

### 2.4 Earlier-open-cycle block (`decide.ts:906-930`), probed (`probeM01b.test.ts`, `probeM01c.test.ts`)

It runs when `eligible`:
- The claim has a past-due amount of exactly 0, the first such amount in `claim.amounts` (`907`).
- That amount has `source: template`, a `locatorId`, and a `templateDigest` equal to the binding's `autoBasis.digest`.
- The stamp is fresh, the own cycle is not `uncertain`, and `agrees` holds.

It is not gated on `sets`, on the chosen amount, on `olderStatement`, or on `staleBalance` of the statement's own cycle. Probe: the own cycle held sd 2026-10-30 and the statement was dated 10-20. Both earlier open cycles still got `set_closure settled_per_statement`, while the own-cycle `apply_statement` was absent.

For each other occurrence, in due order:
- Skipped if `o.dueDate >= (D ?? ownDue)` (`916`).
- Skipped if not open in the combined view (`isOpen`, `relate.ts:67-71`: closed, settled or canceled).
- Skipped if `olderThanBalance(o, D)` (`918`). For undated D this holds whenever `o` has any R.
- Otherwise:
  - An `earlier_open` card (reason `earlier_open_minimum_only` when dated, `earlier_open_date_unknown` when undated) is emitted iff `bill.cardTarget === 'statement_balance'` or D is undefined.
  - Else `set_closure {settled_per_statement, asOf: D}` plus `end_hold`.

Observed:
- Dated, no target or target `minimum_due`, fresh stamp: both earlier cycles closed with `asOf 2026-10-20`.
- Dated, target `statement_balance`: two cards.
- Undated, any target: two cards.
- Stale stamp: nothing beyond the own-cycle `apply_statement`.
- An earlier cycle with an assertion dated 10-25, or with sd 10-25: skipped.
- An earlier cycle already `skipped`, `nothing_due`, `settled_per_statement` or `closedRedacted`: skipped, by `isOpen`.
- An earlier cycle with an assertion dated 10-05: closed.

Test pins:
- S-14 `T:decideStatements.test.ts:86-100`: the Oct 1 statement closes September as `settled_per_statement`.
- S-15 A/B/C `104-164`:
  - A statement dated before September's due date closes nothing.
  - A template with no past-due locator closes nothing.
  - A card tracking the statement balance asks with `earlier_open`, actions `['i_paid','not_yet','skip']`, priority medium.
- `T:reviewCycle6.test.ts:158-174`: due-dated, no closure, card for September.
- `T:reviewCycle13.test.ts:48-60`: an older statement's $0.00 past due leaves a cycle that a newer past due says owes; owes 10000 in either order.
- No test for the case where the own cycle is stale but earlier cycles are still settled.

### 2.5 Who observes the written fields (final consumers; derived and probed)

- `statementDate`:
  - `windowOpens` (`relate.ts:74-76`), used for owner placement and early-payment tests (`owner.ts:218, 256, 265, 411, 543, 549`) and the watch period (`relate.ts:113`).
  - `balanceRestsOn` (`decide.ts:381`).
  - Displacement (`displace.ts:44`, `state.ts:28`).
- `expected`, `settledAmount`, `balanceAssertion`, `closedBy`, `closedRedacted`: `cycleFacts` (`combine.ts:350-362`), then `combineFacts` (`combine.ts:139-179`).
  - Precedence: closed (`139-144`) over `balanceAsOf` (`148-159`) over `expected` (`160-163`) over BillTap's side.
  - Within the expected branch, `settledAmount` outranks `expected` (`combine.ts:350-356`).
  - `owedCents` reports `expected` in every branch (`171`).
- Presence of `expected`, `settledAmount` or `balanceAssertion`:
  - `matchAmount` "statement-backed" (`relate.ts:171-173`).
  - `variableSettlement` (`decide.ts:701`).
  - `statementSeen`: any `R7.statement` sets it, even window-only. For a variable bill it makes the range test return `no_basis` (`relate.ts:178`).
- `minimumDue`: `askCard` card_below_balance (`decide.ts:807-810`) and displacement.
- `closedAsOf` and `closedBy`: `balanceAsOf`, `isClosed`, `statementClosure*`, `unclose` (`decide.ts:357-418, 635-646`) and `isOpen`.

Probe result worth stating plainly: an older stored `balanceAssertion` stays after a newer statement writes `expected`, and the combined view keeps reading the assertion.
- Input: a prior assertion of 2500 as of 10-10 (or 10-20), then a locator statement of $120.00 dated 10-20.
- After `applyChanges`, the cycle holds both `balanceAssertion` and `expected 12000`.
- `combinedOf` reported `remaining 2500, basis balance` before and after (`probeM01b.test.ts`, output `/tmp/probe18/matrixB.txt`).
- `combine.ts:148` reads `balanceAsOf` first. No change kind that a statement emits replaces or clears an assertion.
- The spec says "A newer statement replaces the assertion" (`03-Decisions-and-scheduling.md` line 161). The only test of that sentence (`T:combined.test.ts:158-175`, S-42 E and F) hand-builds the cycle with the newer assertion and never goes through a statement claim.
- Reach: observed for these inputs. Derived for the class, because no path in `statementChanges` touches `balanceAssertion`.

### 2.6 Other probe observations (observed)

- A $0.00 statement balance with a $35.00 minimum:
  - On a bill with no card target, it closes as `nothing_due` and stores `minimumDue 3500`.
  - With target `minimum_due`, it writes expected 3500/`minimum_due` and no closure (M04).
- "Processed again": the same statement was replayed into the state its first run left. It emitted `apply_statement` again (and `set_closure` again for $0.00), not `update_binding`. The resulting `CycleState` array was JSON-identical in all five cases tried: $120.00 dated, $0.00 dated, no-amount dated, $120.00 undated, $0.00 undated. Output is in `/tmp/probe18/matrixB.txt`.
  - Spec (`03` line 161): "processing the same statement again changes nothing".
  - Tests `T:combined.test.ts:59-70` and `158-164` pin only the combined arithmetic with a hand-built assertion. No test re-runs `decide` on a statement.
- With no CycleState row and a window-only undated statement, the change is `apply_statement{occurrence}`. `updateCycle` creates a row via `cycleStateOrNew` with `cycleRevision 0, planRevision 0, planDigest ''` (`state.ts:33-46, 72-80`). If the host read lacks the occurrence it throws `no occurrence ... in the host read` (`state.ts:45`).

### 2.7 Coverage line (M01)

- `decide.ts` 1-135, 140-304, 357-480, 490-660 and 867-931, read in full.
- `rules.ts`, `relate.ts`, `facts.ts`, `combine.ts`, `state.ts`, `types.ts`, `owner.ts` 76-210, `records.ts` CycleState (185-202), `displace.ts` 30-106.
- Tests read: `decideStatements`, `reviewCycle1/3/5/6/10/11/12/13/14/16/17`, and `combined.test.ts` S-40..S-42.
- Greps across `src`: `apply_statement|set_balance_assertion|clear_closure|set_closure|closedBy|statementDate|expected|minimumDue|settledAmount|windowOpens`.
- Probes: 4 probe files, a 201-row matrix, about 60 earlier-cycle rows.
- Not run: statement plus past-due sibling claims on the same occurrence, beyond reading `unitsOf` and `refineUnit`.

---

## 3. M02 (B, contract): `set_balance_assertion`, `clear_closure`, `apply_statement`

### 3.1 Shapes (`types.ts`) and application (`state.ts`)

| Kind | Fields (optionality, meaning) | Application | Fields touched |
|---|---|---|---|
| `apply_statement` (`types.ts:171-178`) | `occurrence` (required). `statementDate?` (absent when the statement is dated only by its due date: "opens no window"). `expected?: {amountCents, basis: 'statement' \| 'minimum_due'}`. `minimumDueCents?` | `state.ts:142-151`. Each present field overwrites. `expected` present: replaces `expected` with `decisionId: null` and deletes `settledAmount`. Absent fields change nothing and are never cleared | writes `statementDate`, `expected`, `minimumDue`. Deletes `settledAmount` |
| `set_balance_assertion` (`types.ts:179-184`) | `occurrence`, `amountCents`, `statementDate`, all required | `state.ts:152-156`. Replaces `balanceAssertion` with `{amountCents, statementDate, decisionId: null}`. No comparison with a stored assertion: it always overwrites | writes `balanceAssertion` |
| `clear_closure` (`types.ts:193-194`; comment "A Reopen of a cycle closed by a reason") | `occurrence` only | `state.ts:164-169`. Deletes `closedBy` and `closedAsOf` whatever the stored `closedBy` is (also `skipped`). Leaves `balanceAssertion` and `closedRedacted` | deletes `closedBy`, `closedAsOf` |
| `set_closure` (neighbour, `types.ts:185-192`) | `occurrence`, `closedBy: 'nothing_due' \| 'settled_per_statement'`, `asOf?` | `state.ts:157-163`. Sets `closedBy`. Sets `closedAsOf` if given, deletes it if not | `closedBy`, `closedAsOf` |

`CycleState` fields (`records/records.ts:185-202`):
- `statementDate?`
- `expected?` (basis `statement | minimum_due | whole_bill | assumed_from_range`, `decisionId` nullable)
- `minimumDue?`
- `settledAmount?`
- `closedBy?` (`nothing_due | settled_per_statement | skipped`)
- `closedAsOf?`
- `balanceAssertion?`
- `closedRedacted` (required boolean)
- `openRedacted?`, `holdEndsAt?`, `backupReminderAt?`, `displacedAt?`
- `cycleRevision`, `planRevision`, `planDigest` (required)

Validation and rejection:
- The engine has none. `applyChanges` does not validate values.
- The only throw is `cycleStateOrNew` when the occurrence is neither a stored row nor in the host read (`state.ts:45`).
- Schema validation (integer cents, real `YYYY-MM-DD` civil date) happens only when a record is encoded for the store (`records/schema.ts:49-63`, `records/codec.ts:16`).

Reading a field written earlier in the same list:
- None of the three kinds' application branches depends on a stored value (`state.ts:142-169`). Each only writes or deletes.
- `updateCycle` re-reads the cycles array, so a later change sees an earlier change's result (`state.ts:72-80`).
- Producers (not application) read stored state when they build a list (3.2).

Order within a list:
- The three kinds, and `set_closure`, touch disjoint fields, with these exceptions:
  - `set_closure` and `clear_closure` on one occurrence: last wins, since both write `closedBy` and `closedAsOf`.
  - Two `set_balance_assertion` or two `apply_statement` on one occurrence: last wins per field.
  - `apply_statement` with `expected` versus `set_settled_amount` (`state.ts:137-141`): whichever is last decides whether `settledAmount` survives.
- No producer puts two conflicting kinds for one occurrence in one list:
  - `unclose` emits `clear_closure` then `set_balance_assertion`, which touch disjoint fields.
  - `statementChanges` emits `clear_closure` or `set_closure` for the own cycle, never both, because one needs expected > 0 and the other a zero amount.
- Order across proposals follows `decide`'s unit order (`decide.ts:100-135`).
- Reach: derived for the engine kinds. Observed for the producer lists read.

### 3.2 Producers in `src`

Searches: `rg 'apply_statement|set_balance_assertion|clear_closure' src`. Non-test hits are only in `decide.ts`, `state.ts` and `types.ts`.

| Kind | Producer | Emitted when |
|---|---|---|
| `apply_statement` | `statementChanges` (`decide.ts:874-893`) | This is the only producer. It runs whenever an `R7.statement` decision runs and `!olderStatement` (1.2 step 1). It may carry no fields besides `occurrence` |
| `set_balance_assertion` | `pastDueChanges` (`decide.ts:939`) | Outcome `reopen` or `alert` for a past-due claim, and `statementDateOf(claim)` defined. Amount is the claim's `past_due` amount, `0` if none (`936`). No stored-assertion comparison at the write. The staleness protection is in `pastDueFacts` (`decide.ts:456-462`): an older past due gets `contradicts false` and an ignore rule, so it normally never reaches this write |
| `set_balance_assertion` | `unclose` (`decide.ts:635-646`, line 642) | Called by `correctionOutcome` for outcome `reopen` (`decide.ts:956`). Also called by `statementClosureAsBalance` (`decide.ts:398-401, 429`), applied only to an in-memory copy with proposal index -1. It writes `{0, statementDate: closedAsOf}` iff the closure is a statement closure with `closedAsOf` and (no assertion, or a stored assertion dated before `closedAsOf`) |
| `clear_closure` | `unclose` (`decide.ts:638`) | `closedBy` is defined (any kind, including `skipped`), on a `reopen` correction |
| `clear_closure` | `statementChanges` (`decide.ts:897-899`) | expected set and > 0, and `closedBy === 'nothing_due'` |
| `clear_closure` | `pastDueChanges` (`decide.ts:940`) | Outcome `reopen` and `closedBy` defined (any kind). Pinned for a `skipped` cycle, behaviorally, by `T:reviewCycle1.test.ts:156-170` |

Reach: enumerated. The `testing/`, `store/`, `records/`, `ports/` and `app/` directories contain no producer.

### 3.3 Revision and fingerprint fields

Engine:
- It never changes `cycleRevision`, `planRevision`, `planDigest` or any fingerprint field, in these three kinds or any other (`state.ts:82-223`).
- A new row starts at 0, 0 and '' (`state.ts:41`).

Store rules that would act on a write of the resulting `CycleState` (derived from `src/store`; whether anything writes it is not in `src`):
- `put` replaces store-managed fields with the committed values (`store/kernel.ts:78-88, 311-322`).
- At commit, identical records are dropped by comparing canonical encoded text (`kernel.ts:440-451`). Encoding follows schema field order (`records/schema.ts:130-148`, `codec.ts:16`). A write of values equal to the stored ones therefore changes nothing and raises nothing.
- A content change to a `CycleState` raises that occurrence's `cycleRevision` by exactly 1, once per commit (`kernel.ts:476-503`). Changed fields are compared as JSON per top-level field (`effects.ts:50-61`). Only `dueDate` counts as bookkeeping (`effects.ts:40-44, 124-128`).
- Separately, a written `Decision` whose `result` is `applied`, `held` or `resolved_by_user` raises its `occurrence` (`effects.ts:47, 133-137`). `R7.statement` decisions have `result: 'applied'` (`rules.ts:235`). So a newly written statement Decision would raise the cycle even when the `CycleState` content is unchanged (stale or empty change).
- A commit whose Decision identities are already stored with the same digest returns `already_applied` and writes nothing (`kernel.ts:200-211`). The same id with another digest returns `email_changed: identity` (`kernel.ts:206`).
- How decision ids and digests are produced, and whether re-processing writes a new Decision, is not in `src` (design notes: S6). Reach: derived for the store rules. Unresolved for the end-to-end effect.

`decisionId` inside `expected`, `minimumDue` and `balanceAssertion` is always written `null` by `applyChanges` (`state.ts:146, 149, 154`). A re-applied value over a stored non-null `decisionId` would differ in JSON and count as a content change under the rule above (derived).

### 3.4 Tests that pin application

- `apply_statement`:
  - Only through `decide` plus `applyChanges` in helpers: `T:reviewCycle6.test.ts:105-109` and the `after()` helpers in reviewCycle10-14.
  - `T:decideStatements.test.ts` asserts the change objects at lines 29-31, 94-96, 110-112, 158-160, 189-191, 258-260 and 309-311.
  - No unit test calls `applyChanges` with a hand-built `apply_statement`.
  - No test asserts the `settledAmount` deletion. The probe shows it.
- `set_balance_assertion`:
  - Emitted-change assertions: `T:decideStatements.test.ts:218-220` (amount 10000 as of 2026-10-21) and `268-270` (amount 2000 as of 2026-11-01).
  - Absence assertions: `T:reviewCycle10.test.ts:160-165` and `T:reviewCycle6.test.ts:132-137`.
- `clear_closure`:
  - Only absence assertions: `T:reviewCycle3.test.ts:102` and `T:reviewCycle10.test.ts:63`.
  - Behavioral via `remaining(...)` after reopen: `T:reviewCycle1.test.ts:156-170` and `T:reviewCycle16.test.ts:54-60`.

### 3.5 Coverage line (M02)

- `types.ts` and `state.ts` in full; `records.ts` 185-202.
- `store/kernel.ts` 78-92, 190-232, 280-330, 425-510; `store/effects.ts` in full; `store/port.ts` 1-60; `records/schema.ts` and `codec.ts` partial.
- Greps for each kind and for `cycleRevision` across `src`.
- Tests listed above.

---

## 4. M03 (C, assumption): `olderThanBalance` and `statementDateOf`

### 4.1 `statementDateOf` (`relate.ts:151-153`): exists as stated

- It takes a `ClaimView`, reads only `dateMeaning` and then `effectiveDate`, and returns `effectiveDate` when `dateMeaning` is `'statement'` or `'sent'`. It returns `undefined` for `'due'`, `'payment'` and `'scheduled'`. These are all the values in `records.ts:108`.
- There is no parsing, no time zone and no format check. The value is the claim's civil-date string.
- Callers (search `statementDateOf` in `src`): `decide.ts:447` (`pastDueFacts`), `decide.ts:878` (`statementChanges`) and `decide.ts:938` (`pastDueChanges`). There are no other callers.
- Two reads of the claim's date do not use it: owner resolution and `refineUnit` use `claim.effectiveDate` regardless of `dateMeaning` (`owner.ts:186`, `decide.ts:497`).
- Tests:
  - `'due'` gives undefined: `T:reviewCycle5.test.ts:40-55`, `T:reviewCycle6.test.ts:119-130, 158-174`, `T:reviewCycle12.test.ts:162-173`, `T:reviewCycle16.test.ts:44, 81-83`.
  - `'statement'` is the fixture default for statement and past-due claims (`T:fixturesA.ts:170-174`), so every other test uses it.
  - `'sent'` on a statement or past-due claim has no test. Probe: a $120.00 statement with `dateMeaning: sent` dated 10-20 set `statementDate 2026-10-20`.
  - `'payment'` or `'scheduled'` on a statement claim has no test. Derived: undefined.

### 4.2 `olderThanBalance` (`decide.ts:392-395`): exists as stated

- Inputs are `(state, key, date: string | undefined)`.
- It returns `restsOn !== undefined && (date === undefined || date < restsOn)`.
- `restsOn = balanceRestsOn(state, key)` (`decide.ts:380-387`): the later of the cycle's own `statementDate` and `balanceAsOf`. `balanceAsOf` is the later of `balanceAssertion.statementDate` and `closedAsOf`, and the latter counts only when `closedBy` is `nothing_due` or `settled_per_statement` (`decide.ts:357-372`).
- Not read: `closedAsOf` beside `skipped` or no closure, payment dates, `expected`, `minimumDue`, `settledAmount`.
- Dates are compared as JavaScript strings with `<` and `>`. That is valid because `CivilDate` is zero-padded `YYYY-MM-DD` (`core/civilDate.ts:6, 29-45`). The engine does not re-validate; the records schema does (`records/schema.ts:61-63`). No time zone is involved.

| restsOn (R) | date (D) | result | Test pins |
|---|---|---|---|
| absent | any, including absent | false | all first statements (S-12, S-15, ...) |
| present | absent | true ("can't be shown newer") | `T:reviewCycle12.test.ts:162-173` (R from `statementDate`). No test for R from an assertion or closure with an undated statement |
| present | D < R | true | `T:reviewCycle11.test.ts:21-40` (R from `statementDate`); `T:reviewCycle10.test.ts:143-165` (past-due path; R from `closedAsOf` and from an assertion); `T:reviewCycle13.test.ts:62-74` (statement path; R from an assertion) |
| present | D == R | false (not older) | no test |
| present | D > R | false | `T:reviewCycle14.test.ts:40-55` (Oct 25 after Oct 20) |

Callers (search `olderThanBalance`):
- `decide.ts:456`: `pastDueFacts`, own occurrence of a past-due claim, only when `statementDate !== undefined`.
- `decide.ts:887`: `statementChanges`, own cycle.
- `decide.ts:918`: `statementChanges`, each earlier open cycle.

Other date-order tests on the same fields that do not call it:
- `olderStatement` (`decide.ts:883`), which tests own `statementDate` only.
- `unclose`'s `older` (`decide.ts:640`).
- The `balanceAsOf` and `balanceRestsOn` maxima (`367-370`, `383-386`).
- `correctionFacts`' `dateKnown` (`decide.ts:433-435`).

### 4.3 Does every path in `statementChanges` that writes `expected` pass through `olderThanBalance`?

- Inside `statementChanges`, yes.
  - The only assignment to `change.expected` is `decide.ts:890`, inside `if (sets && chosen?.amountCents !== undefined && !staleBalance)` (`888`). `minimumDueCents` (`891`) is in the same block.
  - Derived and probed (the stale rows in 2.3).
- The window date (`statementDate`) does not pass through it. It is written whenever `!olderStatement` (`883, 893`), which tests only the stored `statementDate`.
  - Observed: a stored assertion dated 10-25 with no stored `statementDate`, and a statement dated 10-20, emitted `apply_statement{statementDate 2026-10-20}`. `statementDate` goes to 10-20 although the balance rests on 10-25. The same happened with `closedAsOf` 10-25.
- The own-cycle `nothing_due` closure passes through it (`901`). The earlier-cycle `settled_per_statement` closure is tested per earlier cycle (`918`), not against the statement's own cycle (2.4).
- Writers of `expected`, or of something that outranks it, outside `statementChanges`, none through `olderThanBalance`:
  - `move_cycle_state` copies `expected`, `statementDate`, `minimumDue`, `settledAmount`, closure and assertion fields from a displaced cycle (`state.ts:26-30, 184-199`). It is produced by `displace` (`displace.ts:60-70`).
  - `set_settled_amount` writes `settledAmount`, which outranks `expected` in `cycleFacts` (`combine.ts:350-356`). It is produced by `variableSettlement` (`decide.ts:699-709`, called at 730 and 751).
  - The store test suite writes `expected` directly (`testing/storeSuite.ts:983, 1320`).
  - No other writer exists in `src` (searches `expected =` and `\.expected` over non-test code).

### 4.4 Coverage line (M03)

- `relate.ts` in full; `decide.ts` 355-480 and 867-945; `owner.ts` 155-210; `core/civilDate.ts` 1-60; `records/schema.ts` 49-70.
- Greps: `statementDateOf`, `olderThanBalance`, `olderStatement`, `balanceRestsOn`, `expected =`.
- Tests above.
- Probe rows for every combination in the table, except D == R with R from an assertion or closure in the past-due path (read, not run).

---

## 5. M04 (C/J): the amount a statement writes

### 5.1 `statementAmount` (`decide.ts:280-286`) with `amountOf` (`relate.ts:141-143`) and `anyAmount` (`relate.ts:156-158`)

- `amountOf(claim, meanings)` returns the first element of `claim.amounts`, in array order, whose `meaning` is in the list, whose `currency === 'usd'` and whose `amountCents` is defined. It does not prefer by the order of `meanings`.
- `anyAmount` returns the first usable element of any meaning.

Selection:

| Bill `cardTarget` (`ports/host.ts:41`) | Order of attempts | Result |
|---|---|---|
| `'minimum_due'` | `amountOf(['minimum_due'])`, else `amountOf(['statement_balance','due'])` (first of either by array order) | The minimum due; else the first of statement balance or due |
| `'statement_balance'` | `amountOf(['statement_balance'])`, else `amountOf(['due'])`. A minimum alone never stands (A28 (3)) | Statement balance, else due; none for a minimum only |
| Absent (fixed, varies or unset; bill `amount.kind` is not read here) | `statement_balance`, else `due`, else `minimum_due` | A minimum alone does stand |
| No usable amount | `undefined` | `facts.amount` is `generic` if the claim has any non-`past_due` amount with defined cents (the check at `decide.ts:299` does not test currency), else `none`. Either way `sets` is false |

Classification into `facts.amount` (`decide.ts:295-301`):
- The chosen amount is `qualifying` (or `qualifying_zero` when 0) if its `source` is `locator`, or `template` with `templateDigest` equal to the binding's `autoBasis.digest` (`qualifies`, `decide.ts:288-290`). Otherwise it is `generic`.
- When a generic amount is the first of its meaning, a later qualifying amount of the same meaning is never consulted. Probe: `[generic due 40000, locator due 30000]` gave `generic` and nothing written, in every mode.

`basis` written:
- `'minimum_due'` iff the target is `minimum_due` and the chosen amount's meaning is `minimum_due`. Otherwise `'statement'` (`decide.ts:889`).
- That includes the case where the chosen amount is a minimum due on a bill with no target. Probe: minimum 3500 only, no target, gave `expected {3500, 'statement'}` and `minimumDue 3500`.

### 5.2 Table: claim amounts by meaning x mode -> amount selected

Evidence: probe `probeM01.test.ts` rows "mode=..." and `probeM04.test.ts`; output `/tmp/probe18/matrixE.txt` and `/tmp/probe18/matrix.txt`. All amounts are locator amounts unless marked. All rows are observed.

| Claim amounts (array order) | mode none | `statement_balance` | `minimum_due` |
|---|---|---|---|
| sb 50000, min 3500 | expected 50000/statement, `minimumDue` 3500 | same | expected 3500/minimum_due, `minimumDue` 3500 |
| sb only 50000 | 50000/statement | 50000/statement | 50000/statement |
| min only 3500 | 3500/statement, `minimumDue` 3500 | no expected (window only) | 3500/minimum_due |
| due only 40000 | 40000/statement | 40000/statement | 40000/statement |
| due 40000, min 3500 | 40000/statement, `minimumDue` 3500 | same | 3500/minimum_due |
| [due 40000, sb 50000] | 50000 | 50000 | 40000 (first of the two in array order) |
| [sb 50000, due 40000] | 50000 | 50000 | 50000 |
| sb 0 + min 3500 | expected 0, closure `nothing_due`, `minimumDue` 3500 | same | expected 3500/minimum_due, no closure |
| sb 0 + min 0 | expected 0 + `nothing_due`, `minimumDue` 0 | same | expected 0/minimum_due + `nothing_due` |
| min 0 only | expected 0 + `nothing_due` | window only | expected 0/minimum_due + `nothing_due` |
| balance only 9000, or past_due only 700 | window only | window only | window only |
| single unsupported-currency amount | generic, nothing written | same | same |

`minimumDueCents` rule (`decide.ts:873, 891`): it is `amountOf(['minimum_due'])`, written iff it exists and qualifies. It is independent of the mode and of which amount became `expected`.

### 5.3 Every site that selects an amount from a statement claim

Searches: `amountOf(`, `anyAmount(` and `\.amounts` over `src`.

| Site | Selects | Claim read | Agrees with `statementAmount`? |
|---|---|---|---|
| `statementFacts` (`decide.ts:295`) and `statementChanges` (`decide.ts:872`) | `statementAmount` | the statement claim | Same function, same result (computed twice) |
| `statementChanges` minimum (`decide.ts:873, 891`) | First usable `minimum_due`, qualifying | statement claim | Differs by design. Stored beside `expected`, not instead of it. Independent of mode |
| Zero past due (`decide.ts:907`) | First `past_due` amount equal to 0 (not the first past-due amount), usd, template, locator, digest | statement claim | Different meaning. Ignores `statementAmount` and `sets` (see 2.4) |
| `withSigner` (`decide.ts:541-545`) | For a statement claim `meaning` is null, so `anyAmount(claim)`: the first usable amount of any meaning | statement claim | Can differ. It names `ownerLocator` / `templateDigest` of the first-listed amount. Probe: `[due 40000, sb 50000]` in every mode gave `expected 50000` and `ownerLocator loc-due`. Affects the decision record, not the cycle |
| `pastDueFacts` (`decide.ts:446`) and `pastDueChanges` (`decide.ts:936`) | `amountOf(['past_due']) ?? 0` | the past-due claim (a separate claim of the same email) | Different claim. A past-due claim with no usable amount reads as 0 |
| `amountFields` (`decide.ts:658-661`) | `anyAmount` | correction cards only | Not a statement site |
| `askCard` card_below_balance (`decide.ts:807-810`) | Stored `cycle.minimumDue` against the receipt's paid amount | stored value, not the claim | Reads what `statementChanges` stored |
| `matchAmount` / `holdMoney` (`relate.ts:161-212`) via `combinedOf` | Remaining of the stored figures | stored | "Statement-backed" is presence of `expected`, `settledAmount` or `balanceAssertion` |
| `cycleFacts` (`combine.ts:350-360`) / `combineFacts` | `settledAmount` over `expected`; `balanceAsOf` over `expected` | stored | Selection among stored figures: closure, then assertion, then settled amount, then expected |

- Closure decisions use `statementAmount`'s result (`facts.amount === 'qualifying_zero'`, `decide.ts:901`) for the own cycle, and the past-due-zero rule for earlier cycles.
- `earlier_open` cards carry no amount.
- The combined view (`combine.ts`) does no claim-side selection.
- Reach: enumerated. The `amountOf` and `anyAmount` call sites in `src` are `decide.ts` 246, 265, 281-285, 299, 446, 541, 659, 713, 808, 829, 873, 907, 936. The sites in `owner.ts` (282-297, 388, 470, 557, 631, 705) read other claim kinds and are not statement sites.

### 5.4 Disagreements, as facts

1. `expected` under mode `minimum_due` with `[due, sb]` follows array order. With no target it prefers the statement balance. Both can differ from the `ownerLocator` the decision records.
2. A bill with no target stores a minimum as `expected` with basis `statement` when the statement carries only a minimum. With target `statement_balance` the same statement writes nothing.
3. The own-cycle closure and the earlier-cycle closures read different amounts of the same claim. Own: the chosen amount equal to 0. Earlier: a template past-due amount equal to 0, a different amount meaning.
4. The `facts.amount` classification tests `currency` for the chosen amount (through `amountOf`), but its fallback `generic` test (`decide.ts:299`) does not.

### 5.5 Tests

- Target selection: S-36 A/B `T:decideStatements.test.ts:299-315`. Statement balance 50000 and minimum due 3500, dated 2026-09-20. Target `minimum_due` gives expected 3500/`minimum_due`. Target `statement_balance` gives 50000/`statement`. Both store `minimumDueCents 3500`.
- A minimum alone under `statement_balance` never stands: `T:reviewCycle14.test.ts:99-115` (expected is not 3500).
- Template and locator qualification: S-12 B/C `T:decideStatements.test.ts:38-67`.
- Card amounts on other claims: `T:matching.test.ts:236-291` and `T:decideOutcomes.test.ts:175-215`. Stored values are given by hand; these test receipts.
- No test for any of:
  - Minimum-only under no target.
  - `[due, sb]` array-order dependence.
  - `withSigner` locator versus `expected`.
  - A first-listed generic amount masking a later qualifying one.
  - Zero statement balance with a nonzero minimum under no target.

### 5.6 Coverage line (M04)

- `decide.ts` 164-306, 480-660, 700-760, 800-830 and 867-945.
- `relate.ts` 141-212; `owner.ts` amount sites; `combine.ts` 95-180 and 285-389; `ports/host.ts` 20-60.
- Probes: `probeM01.test.ts` (card rows) and `probeM04.test.ts`.
- Tests above.

---

## 6. Cross-mission discoveries (observed unless marked)

1. Staleness is invisible in the decision record.
   - A statement older than the cycle's evidence returns `R7.statement`, `outcome statement`, `result applied`, reason `statement`, and changes of only `update_binding` (or none).
   - Nothing in `reasons`, `ruleId` or `facts` distinguishes it (`decide.ts:515, 573-602`; `StatementFacts` in `facts.ts` has no stale dimension).
   - `replay` returns `outcome`, `ruleId` and `facts` only (`replay.ts:23-27, 75-77`). The test helper compares outcome and rule id (`T:fixturesA.ts:302-309`). Replay therefore never compares the change list.
2. A newer statement does not clear or replace a stored balance assertion (2.5). `combine.ts:148` keeps reading the assertion.
3. A $0.00 statement overwrites a user's `skipped` closure and an earlier `settled_per_statement` closure with `nothing_due` when its date is not older than R. R ignores `skipped`. A positive statement leaves both closures and writes `expected` under them. `closedRedacted` is untouched in both cases. In the combined view, `closed` (`details_removed`) still wins (`combine.ts:361`).
4. The window date and the balance use different staleness tests. `olderStatement` tests `statementDate` only; `olderThanBalance` tests R. So `statementDate` can move to a date earlier than an existing assertion or closure date. Earlier-cycle settlement ignores the own cycle's staleness (2.4).
5. `apply_statement` can be empty (only `occurrence`) and is still emitted. This happens for an undated statement on a cycle with no stored `statementDate`.
6. No change in this group alters `cycleRevision` in the engine. In the store, a changed `CycleState` and, separately, any new `applied` Decision raise it (3.3).
7. `update_binding statementSeen` is set by any `R7.statement`, including window-only. A variable bill's range matching then reads `no_basis` (`relate.ts:178`), whether or not `expected` was written.
8. Spec sentences relevant here: "A newer statement replaces the assertion" and "processing the same statement again changes nothing" (`03-Decisions-and-scheduling.md` line 161).
   - Specified: both.
   - Built: the second, only for in-memory cycles in the five cases probed. The first, only in the combined arithmetic with a hand-built assertion.
   - Available: nothing in `src` writes engine changes to the store.

## 7. Partial or trail cold

None of M01 to M04 is trail cold. Three sub-facts are unresolved. Each lists the observation that would settle it.
- End-to-end effect of re-processing a statement on stored revisions and `decisionId`s.
  - Needs the application layer that turns `Change[]` and decision ids into store writes. It is not in `src`; the design notes call it S6.
  - Searches tried: `rg 'applyChanges|Change\b'` (only `engine/` hits), `rg decisionId`, `rg contentDigest` (only `store/` and the schema).
- Which `dateMeaning` values a real statement claim can carry. Only `statement`, `sent` and `due` were exercised.
  - Needs the claim producer on the FEAT-002 side. `ports/feat002.ts` has no mention; `rg dateMeaning src/ports context/CONTRACTS.md` was empty.
- Who writes `closedBy: 'skipped'` and `closedRedacted`. They do not appear in `src` outside tests and the store suite (`rg "'skipped'" src`).

Files and artifacts:
- Probe copy and outputs (disposable, outside the roots): `/tmp/probe18/` containing `src/engine/__tests__/probeM01.test.ts`, `probeM01b.test.ts`, `probeM01c.test.ts`, `probeM04.test.ts`, and the outputs `matrix.txt`, `matrixB.txt`, `matrixC.txt`, `matrixD.txt`, `matrixE.txt`.
- Intended report files (not written, see the note at the top): `/home/claude/billtap---emailpayments/items/FEAT-001-S3/fix-C18/dispatch/33-plan2-c2-g1/out/REPORT.md`, `FOLLOWUP.md`, `RESULT.md`.

Memory: nothing from the user's memory was used. Nothing new is worth saving.
