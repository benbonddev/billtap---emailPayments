# Report: Group 1, M01 to M06 (neutral research, no fix recommended)

**Files:** none written. The Write tool refused `out/REPORT.md` ("subagents should return findings as text"), so REPORT, FOLLOWUP and RESULT are all in this message. `out/` in `/home/claude/billtap---emailpayments/items/FEAT-001-S3/fix-C18/dispatch/52-plan2-c5-g1/` is empty.

**Revision read:** `/home/claude/billtap---emailpayments-src/src` at `f91b06bc17197723cd85dcfa5470a7666c38262e`. The repository is untouched.

**Reproduction:** I ran the granted commands in a disposable copy, `/tmp/repro` (`npm ci`, `npx jest`). The scratch files `zzRepro{A,B,C,D,F,G}.test.ts` and `store/__tests__/zzReproE.test.ts` only print observations. "Repro X" below refers to those. The existing displace tests pass in the copy (29 tests).

**Reach words:** observed, enumerated, derived, excluded, unresolved.

Paths are relative to `/home/claude/billtap---emailpayments-src/`. Engine paths are under `src/engine/`.

## Framing facts

- **F-1.** `displace` has no caller outside tests. The calls are in `__tests__/displace.test.ts` and `__tests__/reviewCycle13.test.ts:86`. `decide` (`decide.ts:100-133`) and `replay` (`replay.ts:24-61`) never call it. Reach: enumerated.
- **F-2.** `applyChanges` is called only from `decide.ts:123,132,429` and tests. No code turns a `Change` into store writes. `src/app/types.ts` is declarations only. `src/store`, `app`, `ports` and `records` never import `engine/`. There is no S6 code and no SQLite backend.
- **F-3.** No engine code writes `Allocation.mergedAt`, and no `Change` kind sets it. Only fixtures and `src/testing/storeSuite.ts:1277` do. The design prose says the app layer sets it (`context/CONTRACTS.md:483`; context only).
- **F-4.** `CycleState.displacedAt` is written only by `state.ts:182` (`set_displaced`) and `state.ts:196` (`move_cycle_state` on the source). It is read only by `displace.ts:58`, and nothing clears it. Reach: enumerated.
- **F-5.** "Live" means none of `reversedAt`, `suspendedAt` or `mergedAt` (`displace.ts:37`).

## M01 · `displace` end to end

Input: `DisplaceInput` (`displace.ts:9-19`). Output: `{proposals, moves}` as two separate arrays (`displace.ts:32-35`). Cycles are processed in ascending order of the `occurrence` string (`displace.ts:52`).

### Gates (all branches)

| # | Gate | Cite | Observed in repro A |
|---|---|---|---|
| 1 | A bill with `billId === cs.billId` is in `watchRead` and its status is not `deleted` or `canceled` | 54-55 | `paused` passes |
| 2 | The stored `cs.dueDate` is `>= today`, `>= window.from` and `<= window.through` | 56 | `due=today` passes; `today-1` and `through+1` skip |
| 3 | The key is not among that bill's `occurrences`, whatever their state | 57 | A listed key is never displaced, even if another occurrence lists it in `replaces` |
| 4 | `displacedAt` is undefined and `holdsEmailState` is true | 58 | see below |

`holdsEmailState` (43-47) is true if any of these hold:
- a live allocation has `occurrence === key` (no check on the allocation's `billId`, attempt or lifecycle);
- `statementDate`, `minimumDue`, `expected`, `settledAmount`, `balanceAssertion`, `closedBy` (any value), `holdEndsAt` or `backupReminderAt` is defined.

It ignores `closedAsOf`, `closedRedacted`, `openRedacted`, `dueDate`, `cycleRevision`, `planRevision`, `planDigest` and `displacedAt`. A cycle holding only `closedAsOf`, only `closedRedacted: true`, only `openRedacted`, or only plan fields gives an empty plan, with or without `replaces`. Three of those ignored fields (`closedAsOf`, `closedRedacted`, `openRedacted`) are in the set `move_cycle_state` carries (`state.ts:27-30`).

An allocation with any of `reversedAt`, `suspendedAt` or `mergedAt`, alone or combined, never counts as email state.

### Branches

| Branch | Condition | Cite | Changes emitted, in order | Allocations |
|---|---|---|---|---|
| **L** lineage | `successor` is the first occurrence in the host read's order (not sorted) whose `replaces` includes the key; same bill only; the successor's state is not checked | 59, 62-71 | One entry in `moves`: `reallocate` per live allocation sorted by id (60-61, 66), then `move_cycle_state {from, to, at: now}` (67). No proposal. | Live ones included. Allocations with `reversedAt`, `suspendedAt` or `mergedAt`, alone or combined, stay on the old key. Repro B1: `al-b` and `al-e` move, in that order; `al-a` (reversed), `al-c` (suspended) and `al-d` (merged) stay. |
| **P** picker | No successor and at least one live allocation | 72-96 | One proposal per attempt, grouped by attempt in order of first appearance in the id-sorted live list. Each carries `suspend_allocation` for that attempt's live allocations (79). The first group only also carries `end_hold`, then `set_displaced` (80-83). `end_hold` is emitted even when the key holds no hold. | Live ones suspended. No lifecycle filter, so `scheduled` attempts' allocations are suspended too. |
| **E** fields only | No successor and no live allocation | 97-103 | One entry in `moves` (not `proposals`) with `from === to === key`: `[end_hold, set_displaced]`. No `move_cycle_state`. | None touched. |

Branch P proposal details (85-95):
- It is a `DecisionProposal` without `inputs`: subject `{cycle, occurrence, 'displaced_payment', attemptId}`, outcome `ask`, rule `DD-09.displaced`, result `asked`, reason `cycle_changed`, owner `existing_attempt`.
- The card is `displaced_payment`, actions `pick` and `reject`, priority `medium`.
- Its `amountCents` is the sum of that attempt's live allocations on the key.
- `paidOn` is set only if the attempt is in `input.attempts`.
- `verified` is true only when the attempt's `source` is `reported`.
- `options` and `occurrences` are the bill's occurrences with host state `open` (73). The list is empty if none are open (repro B2b).

Not tracked: the successor's state (`settled` and `canceled` successors receive the move), whether the successor has a stored cycle, and a `replaces` entry on an occurrence of another bill (that key falls to P or E). The arrays are not interleaved by `displace`. The only application order in the repository is the test harness: proposals first, then moves, numbered consecutively (`displace.test.ts:57-62`).

### Case labels

| Label | Meaning | Tests |
|---|---|---|
| S-62 | No `replaces`, branch P | `displace.test.ts:81-160` (due-today case at 146) |
| S-63 | Lineage, branch L | `displace.test.ts:162-240` (case B at 205-240: stored cycle with `settledAmount` and `balanceAssertion`, no allocation) |
| S-64 a to h | Never displaced: a before today, b after the window, c bill deleted, d bill canceled, e only allocation reversed, f due date only, g bill absent, h key listed | `displace.test.ts:244-270` (e at 259) |
| S-64 i, j | Already displaced; key listed again later | `displace.test.ts:272-294` |
| determinism | Same input gives same output | `displace.test.ts:296-298` |
| A27 (2) | Statement date or minimum due alone is moved | `reviewCycle13.test.ts:77-96` |

- Branch E has no label and no test.
- `displace.test.ts:3-5` says holds on a moved cycle (OP-6) and a moved key's `displacedAt` are not asserted.
- Not tested: `paused` status, the `through` edge, the successor read order, a successor in another bill, a `settled` or `canceled` successor, and flagged-allocation inputs to branch L.

Reach: observed (repro A, about 40 cases) and derived (all 106 lines of `displace.ts`).
Coverage: `displace.ts`, `state.ts`, `types.ts`, both test files, `fixturesB.ts`; searches `displace(`, `replaces`, `displacedAt`.

## M02 · `reallocate` and `move_cycle_state`

Shapes: `reallocate {allocationId, occurrence}` (`types.ts:163`); `move_cycle_state {from, to, at}` (`types.ts:199`). Only `displace` emits them.

### `reallocate` (`state.ts:134-136`)

- It writes only `Allocation.occurrence` on the allocation with that id.
- It leaves `reversedAt`, `suspendedAt` and `mergedAt` intact.
- It touches no overlay, cycle, attempt, binding or pending record, and no revision. Nothing in `applyChanges` writes revisions except the creation values (`state.ts:41,86`).
- It has no guard. An unknown id is a silent no-op. A target naming no cycle and no host occurrence is accepted without error. Repeating it is harmless. Flagged allocations are re-keyed with their flags intact (repro A6).

### `move_cycle_state` (`state.ts:184-199`)

- **Absent source:** `break`, silent no-op. Nothing is created or marked (repro A4).
- **Target:** `cycleStateOrNew` (33-46) returns the stored cycle. Otherwise it builds a fresh one from `state.host` with zero revisions and `closedRedacted: false`. If the key is in neither, it throws `no occurrence <key> in the host read`. The whole `applyChanges` call is then lost (repro A5).
- **Target fields:** for each of the 11 `MOVED_FIELDS` (`statementDate`, `expected`, `minimumDue`, `settledAmount`, `closedBy`, `closedAsOf`, `balanceAssertion`, `closedRedacted`, `openRedacted`, `holdEndsAt`, `backupReminderAt`), a defined source value overwrites the target's. Other target fields are retained.
- **Source after:** the 11 fields are deleted, `closedRedacted` is set to `false`, and `displacedAt` is set to `at` (193-198). `occurrence`, `billId`, `dueDate` and the revisions are kept.
- **Target `displacedAt`:** untouched.
- **Allocations, attempts and overlays:** not touched.

Observed quirks (repro A1 to A3):
- `closedRedacted` is a boolean and so always copied. A target `true` becomes `false` when the source is `false`.
- The source's `expected`, `settledAmount` and `closedBy` replace the target's with no recency check. `expected` and `settledAmount` can then coexist on the target.
- A target `closedAsOf` stays if the source has none, leaving a stale date next to the new `closedBy`.
- The hold fields move; they are not ended.
- A second application is not idempotent. It overwrites the source's `displacedAt` with the later instant and resets the target's `closedRedacted` to `false`.

Tests: `displace.test.ts:172-188` (re-key), `190-194` (`expected`), `233-240` (`settledAmount` and `balanceAssertion`), `reviewCycle13.test.ts:77-96` (plan pairs only). No test covers flagged allocations, unknown ids, an existing target state, a repeat, an absent source or an unknown target.

Reach: observed (repro A1 to A6, C5) and derived (all of `state.ts`).

## M03 · Cycles and revisions

Store code exists (`src/store/kernel.ts`, `effects.ts`, `port.ts`, `memory.ts`). S6 does not (F-2).

### Does every named occurrence have a stored cycle?

**Engine alone: no guarantee.**
- `allocate` pushes an allocation and never touches `cycles` (`state.ts:122-127`). Only `set_*`, `apply_statement`, `clear_closure`, `end_hold` (when the cycle holds hold fields), `set_displaced` and `move_cycle_state` do.
- `state.ts:32` states a convention ("the app writes it before"), not code.
- Repro F: a `decide` receipt with `cycles: []` gives `create_attempt` and `allocate`. After applying, `cycles` is still empty.
- `reallocate` never creates a target cycle; the following `move_cycle_state` does, or throws.

**Store: guarded per commit.**
- A created or changed `Allocation` raises both its `before` and `after` occurrences (`effects.ts:115-118`).
- The kernel throws `a write raises occurrence X, which has no CycleState (S2 choice 9)` if a raised occurrence has no cycle after the commit's writes (`kernel.ts:493-500`). The exception is a cycle removed in the same commit (`removedHere`, 497-498).
- Cycle removal is refused while any allocation, `PendingManualPayment` or money-result `Decision` names it, whatever the allocation's flags (`kernel.ts:427-438`).
- Unchanged stored allocations are not re-checked. The schema does not tie `occurrence` to a cycle.

### What raises `cycleRevision`

- Raises are computed in `raisesOf` (`effects.ts:74-160`) and applied once each, by +1 (`kernel.ts:476-505`). The field is store-managed (`effects.ts:34-35`; `kernel.ts:78-91`).
- The engine never writes it.

| Write | Occurrences raised |
|---|---|
| Allocation created | its `occurrence` |
| Allocation changed in any field (including `occurrence`) | both the `before` and `after` occurrence, once each (repro E: one `occurrence` change took K and S from 1 to 2) |
| Allocation removed | its `occurrence`, only if the cycle remains |
| PaymentAttempt change (not bookkeeping-only) | the occurrence of every allocation of the attempt, flagged ones included |
| CycleState change (not `dueDate` or managed fields) | its own key |
| PendingManualPayment | its occurrence |
| Decision with result `applied`, `held` or `resolved_by_user` | its occurrence |
| Binding or account time-zone change | every non-closed cycle of the affected bills |

Several writes to one occurrence in a commit give a single +1.

Tests: `kernel.test.ts:89-99,113-120,246-258,299-323`; `storeSuite.ts` S-18 (1062), S-23 (1221), S-24 (1249; allocate, reverse, suspend and merge each raise), S-25 (1287). No test asserts that a changed `occurrence` raises both keys; repro E observed it.

### Paths to a cycle-less allocation

- A `decide` `allocate` with no stored cycle (`decide.ts:728,750,847,859`). Producible in memory; a store commit throws unless the cycle is written in the same commit.
- `reallocate` or `allocate` to a key with no cycle. No engine guard.
- `allocate` onto a displaced key (repro C3). The cycle exists but is marked displaced.
- Allocations stored before this code or by other writers: unresolved.
- A store commit of a changed allocation, or removal of a named cycle: excluded by the kernel guards.

Reach: enumerated (writers in `src`), derived (kernel guards), observed (repro E and F).

## M04 · Readers of `Allocation.occurrence`

R, S and M below mean `reversedAt`, `suspendedAt` and `mergedAt`. There is no UI in the repository. The final outputs are `cycleFacts`, `combineFacts` and `combineCycle` (`index.ts:21`), the declared `EmailCycleView` (`app/types.ts:73-102`), and decision proposals.

### Readers (enumerated over all non-test `src`)

- **`cycleFacts` rows** (`combine.ts:293-328`)
  - `lastHeld` rank is `'￿'` when neither R nor M is set, so S is ignored in the rank. Otherwise the rank is the `reversedAt` or `mergedAt` instant; ties go to the larger id.
  - The loop skips every allocation with S (300).
  - `withdrawn`: a row only if it is `lastHeld`.
  - `scheduled`: counted only when neither R nor M is set.
  - Accepted with source other than `scheduled`: no row if R, or if M without `linkedPaymentId` (317). An M allocation with a link gives a row with `linkedTo` (319-320).
  - Failed or cancelled with source other than `scheduled`: a row only if `lastHeld`, whatever R or M it carries.
  - An ended attempt with source `scheduled` gets no row (313).
- **`needsPlacing`** (`combine.ts:365-376`): on an open host occurrence, every S allocation of the same bill naming a different key, only when the attempt is `accepted`. R and M are not consulted.
- **`combineFacts`** (95-180): the balance add-back (151-156) sums unlinked ended rows with `paidOn <= asOf < endedOn`. `closed` totals the counted payments (139-144). `stillSettles` (257-258) reads `withdrawnPayments` and `needsPlacing`. It sees allocations only through the rows above.
- **`occurrenceOfAttempt`** (`relate.ts:94-98`): the first allocation in array order with no R, S or M; otherwise the last in array order, whatever its flags. This differs from `lastHeld`. No test references it by name. Callers: `relate.ts:102`, `owner.ts:406,429,450,567,586,645,671,680,712`, `decide.ts:844`.
- **`owner.ts:395`:** "counted on no cycle" means no allocation with `reversedAt === undefined`. A suspended or merged allocation counts as counted.
- **`withoutPayment`** (`owner.ts:363-365`): removes all of an attempt's allocations.
- **`decide.ts:324-326` and `840-842`:** emit `reverse_allocation` where `reversedAt === undefined`, so suspended and merged allocations are reversed too.
- **`contextOf`** (`decide.ts:998`): copies allocations, flags included, into the stored context.
- **`displace`:** `live()` only.
- **`replay.ts:77`:** shape check only; it reads allocations through `decideUnit`.
- **Kernel and `effects.ts:112,115-118`:** index by occurrence and by attempt with no flag filter.
- **Indirect readers via `cycleFacts` or `combinedOf`:** `isOpen`, `windowOpens`, `matchAmount`, `holdsPayment`, `liveEntries`, `entryNow`, `heldPayment`, `pairOf`, `acceptedOn` and the resolution steps in `owner.ts`.

### Per input (repro C)

Cells below are one allocation of one attempt on key K, with K listed by the host.

**I1: a key whose only allocations carry flags.**

| Flags | accepted | accepted + link | failed | withdrawn | scheduled |
|---|---|---|---|---|---|
| none | row | row with `linkedTo` | ended row | withdrawn row | scheduled amount |
| R | nothing | nothing | ended row | withdrawn row | nothing |
| S | nothing on K; `needsPlacing` on other open occurrences | same | nothing anywhere | nothing anywhere | nothing anywhere |
| M | nothing (not counted) | row with `linkedTo` | ended row | withdrawn row | nothing |
| R+S, S+M, R+S+M | as S | as S | nothing | nothing | nothing |
| R+M | nothing | nothing | ended row | withdrawn row | nothing |

`combinedK` counted only the host payment in every cell. `occurrenceOfAttempt` returned K in every cell. Reach: enumerated (5 lifecycles by 8 flag sets).

**I2: flagged allocations beside a live allocation of another attempt on the same key.**
- K's figures come only from the live attempt (`rem 9970`).
- With S, the flagged attempt appears in `needsPlacing` on the bill's other open occurrence. That occurrence's figures are unchanged (`rem 10000`).

**I3: key holds a `balanceAssertion` or a closure** (failed attempt, allocation reversed).
- Balance basis: R, M or R+M keep the ended row, so the add-back applies (`rem 10060`). Adding S hides the row and the add-back is lost (`rem 10000`).
- Closure: `rem 0` in every case.
- `expected` basis: `rem 10000` in every case.

**I4: listing and marker.**
- A key the host does not list is read by no combined-view consumer (`combine.ts:272-277,385-388`). Allocations on it are still reached through `occurrenceOfAttempt`.
- The displaced marker is read only by `displace`. A marked key that is listed again reads as an unmarked one (repro G3).

**Cross-reader effect (repro I4):**
1. Key K has a `balanceAssertion` as of 10-10. A payment on it failed on 10-15, so its allocation is reversed.
2. Before K is displaced, the combined view of K has `rem 14000`.
3. A lineage move carries live allocations only, so the reversed allocation stays on unlisted K.
4. After the move, S has `rem 8000`.
5. The same state with that allocation also re-keyed to S gives `rem 14000`.

`reviewCycle16.test.ts:134-158` pins the one-row-on-last-holding-cycle rule.

### Tests on the three fields

- Rows: `combined.test.ts` S-65 (823-905), S-44 (223-248), S-46 (279-), S-52 (478), S-53 (491), S-55 (594), S-58 (709), S-66 (990); `reviewCycle3.test.ts:107-119`.
- `needsPlacing`: `combined.test.ts:594-601,868-893`; `displace.test.ts:133-145,285-294`.
- One-row rule: `reviewCycle16.test.ts:134-158`.
- `owner.ts:395`: `reviewCycle12.test.ts:28-36` (S) and `38-60` (R).
- `decide` reverse loops: `decideCorrections.test.ts:20-26` with live allocations only. No test has a suspended or merged allocation.
- Store: S-24 and `kernel.test.ts:246-258`.

## M05 · Competition within a commit

### Call order

- `decide` applies `applyChanges` after each unit (`decide.ts:117-133`). Changes within a proposal apply in list order (`state.ts:82`).
- `displace` is in neither `decide` nor `replay` (F-1). `replay` decides one stored unit from its stored context and applies nothing (`replay.ts:59-60`).
- No `decide` or `replay` call contains a displacement. The only repository ordering is the test harness, proposals then moves (`displace.test.ts:57-62`).

### Emitters (enumerated)

- `decide` emits: `create_attempt`, `reschedule_attempt`, `attach_evidence`, `set_attempt_status`, `allocate`, `reverse_allocation`, `set_settled_amount`, `apply_statement`, `set_balance_assertion`, `set_closure`, `clear_closure`, `set_hold`, `end_hold`, `put_overlay`, `update_binding`.
- `decide` never emits `suspend_allocation`, `reallocate`, `move_cycle_state` or `set_displaced`.
- A "`reallocate` from resolution" does not exist.
- There is no merge or placing change kind (F-3). The `pick` action is only declared (`app/types.ts:28`).
- `set_hold` writes nothing (`state.ts:170-172`).

### Pairs (repro B, C1 to C5, both orders)

| Pair | Result |
|---|---|
| `reallocate` with `reverse_allocation` or `suspend_allocation` on one allocation | The occurrence moves and the flag is set; the two orders give equal states |
| Picker `suspend` then `reverse_allocation` | Both R and S set |
| `suspend` then `reallocate` | On the new key, suspended |
| `allocate` on K after the move | Succeeds; no guard on displaced keys |
| Move K to S with `apply_statement`, `set_balance_assertion`, `set_closure`, `clear_closure`, `set_settled_amount` or `end_hold` on K | Order decides: write then move carries the write to S; move then write leaves it on K |
| Move with `set_closure`, `apply_statement` (`expected`) or `end_hold` on S | Order decides: the move overwrites S's closure and `expected`, and the hold reappears when the move comes after `end_hold` |
| Move with `set_balance_assertion` on S | Same either way when the source holds none |
| `set_displaced` with `move_cycle_state` on one key | Last applied wins |

`applyChanges` has no conflict detection.

### Named cases

- **Chains within one call:**
  - Only `replaces` on occurrences listed in the read is used, with no transitive closure.
  - With stored cycles A and B, and a read listing S with `replaces [B]`, A gets a picker and B moves.
- **Two sources, one listed successor naming both:**
  - Two moves in key order.
  - Fields merge with the later key winning: S ended with `expected` and `closedBy` from B and the `balanceAssertion` from A.
- **A successor displaced in a later call:**
  - One hop per call.
  - Observed: `A→B` in call 1, `B→T` in call 2, and call 3 empty.
- **A successor displaced in the same call:** impossible, because gate 3 skips listed keys.
- **Two occurrences listing one key:** the first in read order wins; swapping the read order swaps the successor.
- **A replaced key the host still lists:** skipped.
- **Successor with no stored cycle:** created from `state.host` with zero revisions. If `state.host` lacks it, the `applyChanges` call throws. `displace` reads `watchRead` while `applyChanges` reads the state's `host`; nothing ties the two.

Reach: observed (one fixture per pair), enumerated (emitters), derived (order).

## M06 · Displacement over time

### Entry points and frequency

- **Callers:** none outside tests (F-1).
- **Calls per `decide` and per `replay`:** zero.
- **Re-running `displace` on its own applied output:** empty in the observed cases, because the key is marked (S-64 i; repro C4iii call 3) or the successor is listed.
- **Same input twice:** same output (`displace.test.ts:296-298`).
- **Marker:** `displacedAt` is set by `set_displaced` or by `move_cycle_state` on the source. It is never cleared and never set on a lineage target. A target already marked keeps its marker (repro G2).
- **Consequence:** live allocations moved onto a marked successor that later leaves the read are never proposed again (repro G2: 0 proposals, 0 moves).

### Shapes (producible by calls to `displace`, `decide` and `applyChanges`; no stored data exists in the repository)

| # | Shape | Sequence | Marked? |
|---|---|---|---|
| a | S on K | branch P applied | yes |
| b | S on K without marker | apply only a later proposal (G1) | no |
| c | R+S on K | a, then a failure or reschedule reverses the suspended allocation (D1, D3, D5) | yes |
| d | R, S or M left on K by a lineage move | branch L leaves non-live allocations (B1) | yes |
| e | Reversed allocations of an ended payment on K, then K displaced by lineage | I4 | yes |
| f | M on K | no writer in the repository (F-3); store suite or external code only | n/a |
| g | Flagged allocations on K whose successor holds the attempt's live allocation | d, with the live allocation moved | yes |
| h | Live allocation on a marked successor that later disappears | G2 | yes |
| i | S on a scheduled attempt | branch P has no lifecycle filter | yes or no |

**Excluded:** R, S or M alone never makes `displace` touch a key (S-64 e).

### Next operations

- **Shapes a and i:**
  - **Next `displace`:** skipped. It stays skipped even if K is listed again (S-64 j; repro G3).
  - **A failure claim:**
    - It resolves to K, which the host does not list.
    - Result: `alert`, `R6.open.alert`, with `set_attempt_status` and `reverse_allocation`, and a `payment_failed` effect naming K (D1).
  - **A same-payment receipt:**
    - Result: `auto`, `R9.same_payment`, with only `attach_evidence`.
    - The allocation stays suspended (D2).
  - **A receipt confirming a suspended scheduled payment:**
    - Result: `ask`, `R9.ask`, with an `another_payment_email` card naming K (D6).
  - **A reschedule notice:**
    - It reverses the suspended allocation and allocates on the new cycle.
    - The old allocation becomes R+S (D3).
  - **A confirming receipt when all allocations are R+S:**
    - It takes the places branch (`owner.ts:395`).
    - Result: `auto` with `allocate` (D7).
- **Shape b:** `displace` proposes again for the attempts still live on K, and the first carries the marker (G1).
- **Shape c:**
  - **Next `displace`:** skipped.
  - **A second receipt:** `ignore`, `R9.kept_as_evidence` (D5b).
  - **Visibility:** the failed payment shows on no cycle, because S hides the row, and the add-back is lost (I3).
- **Shapes d, e and g:**
  - **Next `displace`:** skipped.
  - **Allocations left on K:** they sit on an unlisted key. For e, the failed row and add-back are on K only (`rem 8000` against `14000`).
  - **Merged allocation (d with M):**
    - The plan emits no `reallocate` for it (I4b).
    - The effect on S's linked row is derived from `combine.ts:317-320`, not run.
  - **`occurrenceOfAttempt`:** returns the live allocation's key when one exists, else the last array element.
- **Shape h:** never displaced again.
- **`replay` of a stored decision, any shape:**
  - It reads the stored snapshot `ctx.state` (`replay.ts:59`), taken before the decision's own changes.
  - It gave the same outcome and rule in D3 and D4.
  - Later lineage moves or displacement do not alter it.

Reach: observed (one minimal fixture per cell), derived (replay independence). What deployed devices hold: unresolved.

## Cross-mission discoveries

1. `displace` is exported and tested but unwired: there is no caller and no application layer.
2. `displacedAt` is write-only outside `displace`.
3. A suspended allocation is hidden on its own key and listed only for accepted payments elsewhere. Suspended scheduled, failed or withdrawn payments appear nowhere.
4. `lastHeld` and `occurrenceOfAttempt` define "last held" differently: instant rank with S ignored, versus array order.
5. `decide` reverses suspended allocations and resolves decisions, effects and cards to keys the host does not list.
6. `move_cycle_state` is not idempotent and merges two sources field by field.
7. The `moves` array mixes real moves with marker-only entries (`from === to`, branch E).

## Partial or cold missions

None is cold. Unresolved parts and what would settle each:
- **Stored data (M03, M06):** whether any deployed store holds cycle-less allocations or marked keys with live allocations. This needs data outside the repository.
- **Commit order (M05):** how an app layer orders a displacement commit against decisions. This needs S6 code or an owner statement.
- **Merged allocation row (M04 I4b, M06 shapes d and f):** a `combineFacts` run on S for that state would observe it.

## FOLLOWUP (neutral missions outside this group)

1. Establish every site that reads or writes `CycleState.displacedAt` across `src`, including any code added after this revision, and what behavior each gives a marked key.
2. Establish which `state.host` the application layer passes to `applyChanges`, as opposed to the `watchRead` passed to `displace`, wherever that layer exists, and what happens when the two lists differ.
3. Establish which components may write `Allocation.mergedAt`, and for what input.

## RESULT

verdict: complete

All six missions are answered against their contracts. Unresolved items are limited to data and code outside the repository, as listed above.

Files written: none.
