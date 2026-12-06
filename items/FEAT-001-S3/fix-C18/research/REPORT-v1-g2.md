verdict: complete. Missions M05 and M06 are answered. `out/REPORT.md` is NOT on disk: the harness refused the Write ("Subagents should return findings as text"), so the full report is below. `out/RESULT.md` and `out/FOLLOWUP.md` were written (RESULT.md notes the missing REPORT.md).

Revision read: `/home/claude/billtap---emailpayments-src` at `f91b06bc17197723cd85dcfa5470a7666c38262e`. The source roots and Git state were left untouched (`git status` clean). Paths are relative to `.../billtap---emailpayments-src/src` unless prefixed `design:` (`/home/claude/billtap---emailpayments-design`) or `context:` (`.../billtap---emailpayments-src/context`).

Reproductions ran in a disposable copy at `/tmp/ep-m05` (`npm ci --ignore-scripts`; probe file `src/engine/__tests__/probeM05.test.ts`, which exists only in the copy). They compare the engine against itself under a changed input order or id spelling. No expected figure was taken from engine output.

Types: `EngineState`, `Change`, `RecordRef`, `ReportedFailure`, `CombinedCycle` and `DecisionContext` are in `engine/types.ts` (lines 53, 108, 104, 71, 303, 260). `Instant` is in `core/types.ts:11` (a `string`). Record shapes are in `records/records.ts:112-126`. `effects.ts` is `store/effects.ts`, not in `engine/`, and reads no engine state. All mission start lines held their named symbols at `f91b06b`.

---

## M05 · H · `applyChanges` and the state handed between steps

### Answer

**Signature and return.** `applyChanges(state, changes, proposal): EngineState` (state.ts:49). It returns `{ ...state, attempts, allocations, overlays, cycles, bindings }` (state.ts:224). `host`, `pending` and `reportedFailures` pass through the spread untouched. It is exported at `engine/index.ts:22`.

**Copy-on-write.** The input state is never modified.
- Five arrays are `.slice()`d up front (state.ts:50-54).
- `updateAttempt` and `updateAllocation` use `.map` and return a copy for the matching id and the same object for the rest (56-71).
- `updateCycle` copies the cycle, replaces it at its index or pushes it, then re-slices the array (72-80).
- Unchanged records are shared by reference with the input state.

**Placement per collection:**

| Collection | Change | Placement |
|---|---|---|
| attempts | `create_attempt` (84-95) | appended (93) |
| attempts | `reschedule_attempt`, `attach_evidence`, `set_attempt_status` (96-121) | replaced in place; an unknown id is a silent no-op |
| allocations | `allocate` (122-127) | appended (123) |
| allocations | `reverse_allocation`, `suspend_allocation`, `reallocate` (128-136) | replaced in place; an unknown id is a silent no-op |
| overlays | `put_overlay` (200-218) | every existing overlay for the same `paymentId` with the same failed-ness is removed by `.filter` (215), then the new one is appended (217). An overlay of the other status keeps its position |
| cycles | `set_settled_amount`, `apply_statement`, `set_balance_assertion`, `set_closure`, `clear_closure`, `end_hold`, `set_displaced`, `move_cycle_state` (137-199) | in place if a `CycleState` is stored; otherwise built by `cycleStateOrNew` and appended. `cycleStateOrNew` throws `no occurrence <key> in the host read` if the host read lacks the key (33-46) |
| bindings | `update_binding` (219-221) | replaced in place |
| `set_hold` | (170-172) | no state change |
| `end_hold` | (173-180) | changes a cycle only if it holds `holdEndsAt` or `backupReminderAt` |

**Sorting inside `applyChanges`:** none. After a call the order is input order, plus appended records, plus (overlays only) the removed same-status overlay. Within `changes`, the order is as emitted; `for … of state.allocations` loops at decide.ts:324-326 and 840-842 emit `reverse_allocation` in state order.

**Record ids.**
- Inside one `decide` call a new record's id is `@${proposal}:${local}` (`provisionalId`, state.ts:10-12).
- `proposal` is the 0-based index of the proposal in the call (decide.ts:123, 132: `proposals.length - 1` after the push).
- `local` is 0 or 1 in every producer found: decide.ts:329, 348-349, 728, 739, 745-750, 847, 852-859.
- `refTo` parses ids back with `/^@(\d+):(\d+)$/` (state.ts:15-18); `refId` rebuilds them (20-22).
- Nothing in `src/` renames them. The comment at state.ts:9 and design:`FEAT-001-S3-DESIGN-NOTES.md` item 16 (lines 377-380) say S6 gives them `${decisionId}:${n}`.
- No S6 code exists at this revision. A grep of all `src` for imports of the engine found none outside `src/engine/`.
- Stored ids come from `newId` = `${installationId}:${kind}:${counter}` (store/kernel.ts:360-363; store/port.ts:49), with an integer counter.
- Test fixtures use ids like `att-1` and `al-1` (fixturesA.ts:213, 232).

**How ids are compared.** Always as text, never numerically:
- `billAttempts`: `cmp(a.effectiveDate, b.effectiveDate) || cmp(a.id, b.id)` (owner.ts:381-384; `cmp` at 107-109).
- `byDateThenId` (combine.ts:91-92, used at 219, 221, 329).
- `lastHeld` tie-break `a.id > held.id` (combine.ts:297).
- displace.ts:52 (occurrence key) and 60-61 (allocation id).
- Comparator-less `.sort()` on payment ids: owner.ts:501, 732; decide.ts:654.
- Elsewhere only `===`.
- Consequence: `'@10:0' < '@2:0'`, and `inst:PaymentAttempt:10 < inst:PaymentAttempt:9`. No test at this revision builds a two-digit proposal index (grep `@1[0-9]:` over `engine/__tests__` found none).

**Every sort of state records today** (all of `src`, production files; none mutates state, each sorts a derived copy):

| Site | Collection | Key |
|---|---|---|
| owner.ts:381-384 `billAttempts` | `state.attempts` filtered by bill | `effectiveDate`, then `id` (text) |
| combine.ts:216-221 `heldByBilltap` | accepted unlinked email payments; BillTap payment candidates | `(paidOn, ref)`; `(paidOn, paymentId)` |
| combine.ts:329 `cycleFacts` | the `emailPayments` rows it built | `(paidOn, ref)` |
| relate.ts:49-50 `occurrencesInOrder` | host occurrences | `dueDate`, then `key` |
| relate.ts:58-59 `entriesInOrder` | host payments | host `paidOn` (not the overlay-corrected date), then `paymentId` |
| owner.ts:103 | candidates | `(billId, bindingId, revision)` |
| owner.ts:113, decide.ts:81 | claim lists | `KIND_RANK`, stable |
| owner.ts:501, 732; decide.ts:654 | payment id lists | default text order |
| decide.ts:107, 119, 127 `compareUnits` | units | `[KIND_RANK, eventIndex, 0]` (decide.ts:91-97; reads no state) |
| displace.ts:52, 60-61 | cycles copy; live allocations | occurrence key; allocation id |
| records/schema.ts:113, 189 | object keys | key name (canonical JSON) |
| store/kernel.ts:264, store/memory.ts:21 | store rows | row key text (outside the engine) |

No sort touches `state.attempts`, `allocations`, `overlays`, `cycles`, `bindings`, `pending` or `reportedFailures` themselves. `Array.prototype.sort` is stable on the declared runtime (Node 22+).

**Callers of `applyChanges`** (all of `src`):
1. decide.ts:123, the main loop. `decideUnit(unit, state, env, proposals.length)`, push, then `state = applyChanges(...)`. The returned state is read by the next unit and by `resolveEvent` for the next event (113-117).
2. decide.ts:132, the same for units gained on re-resolution (127-133).
3. decide.ts:429, in `correctionFacts`, is a throwaway.
   - It is `applyChanges(state, [...linkedCorrectionChanges(...), ...statementClosureAsBalance(...)], -1)`.
   - Only `combinedOf(res.occurrence, after)?.settled` is read (430) and the state is dropped.
   - The index is `-1`, so a record made there would be `@-1:<local>`.
   - The `statementClosureAsBalance` changes (`clear_closure`, `set_balance_assertion`, via `unclose`, decide.ts:398-401, 635-645) are the only statement-related changes passed to `applyChanges`.
4. Statement handling (`statementChanges`, decide.ts:867-931) does not call `applyChanges`; it only builds changes.
   - `replay.ts:59` calls `decideUnit(unit, ctx.state, env, 0)` and never applies changes.
   - `displace` returns changes without applying them.
5. Tests only:
   - `reviewCycle{1,2,3,4,6,7,8,9,10,11,12,13,14,15,16,17}.test.ts` (e.g. reviewCycle17.test.ts:15).
   - `decideCombined.test.ts` (112, 120, 170, 187, 205) and `matching.test.ts:97`, which use index 0.
   - `displace.test.ts:61-62`, which applies proposals with index `n` and moves with `plan.proposals.length + n`.

**Other throwaway or snapshot states built without `applyChanges`:**
- `withoutPayment` (owner.ts:363-365) filters `allocations`, order kept.
- `updateCycle`'s `{ ...state, cycles }` (state.ts:73).
- `contextOf` (decide.ts:993-1002) stores the state a decision saw, each collection `.filter`ed to the candidate bills, order kept, provisional ids included. Replay reads that stored order (replay.ts:59). `decodeDecisionInputs` only checks the parts are arrays (replay.ts:77-79). JSON writing keeps array order (CONTRACTS.md:67).

**Initial order of state collections.** `DecideInput extends EngineState` (types.ts:92) and `stateOf` copies the arrays by reference (decide.ts:66-72). No production code builds one.
- Specified: the store's `list` returns "in key order" (store/port.ts:35-36; context:`CONTRACTS.md:125`).
- Built in the store: both backends sort by key text (store/memory.ts:21; store/kernel.ts:264).
- So a store-built state would have attempts and allocations in text order of their ids, not creation order.
- Available to the engine: no, because there is no caller yet.

### Reach
- Placement, return, copy-on-write, callers and sorts: enumerated (every `applyChanges` reference and every `.sort(`, `toSorted`, `localeCompare`, `.reverse(` in `src`).
- Id format and producers: enumerated for the engine (`provisionalId` is the only producer) and the store (`newId`). Ids persisted or deployed outside the repository: unresolved.
- Text-versus-numeric effect: derived, reproduced as P2 and P5 below.

### Disconfirming cases checked
- No sort or canonicalisation inside `applyChanges`.
- No engine caller outside `decide.ts`.
- No S6 mapping code.
- No numeric id comparison (`Number(...)` appears only in `refTo`).

### Coverage line (M05)
- Read in full: `engine/state.ts`, `types.ts`, `decide.ts`, `owner.ts`, `relate.ts`, `combine.ts`, `displace.ts`, `replay.ts`.
- Read in part: `store/kernel.ts` (250-270, 340-380), `store/memory.ts`, `store/port.ts`, `records/records.ts`, `records/schema.ts`, `records/codec.ts`, `core/time.ts`, `ports/host.ts`.
- Searches over `src`: `applyChanges`; `provisionalId|refTo|refId`; `.sort(|toSorted|localeCompare|.reverse(`; `billAttempts`; imports of the engine; `@1[0-9]:` in tests.
- Texts: design notes lines 256, 372-395, 560-572, 745-758; HANDOFF C4 (about 360-410); CONTRACTS.md 67, 125; 03 line 21.

### Surprises (M05)
- `put_overlay` is the only change that removes a record, and the only one whose result depends on scanning the rest of its collection (state.ts:210-215).
- A missing attempt or allocation id is a silent no-op in `applyChanges`, but an unknown occurrence throws in `cycleStateOrNew`.
- `local` is only ever 0 or 1, so an id's width grows with the proposal count, not with `local`.

---

## M06 · J · readers whose result depends on collection order

"State order" means the order of an `EngineState` array as handed to `decide` or produced by `applyChanges` (M05): input order with appended records. Where a reader sorts first, state order cannot matter; only the sort key's own behaviour (text ids, ties, omitted fields) can.

### A. Readers that depend on state order (no sort in front)

| # | Site | Collection | Order-sensitive operation | Input shape that makes it matter | Verified |
|---|---|---|---|---|---|
| A1 | relate.ts:94-98 `occurrenceOfAttempt` | `state.allocations` filtered to one attempt | (a) `.find` first live allocation; (b) with none live, `allocations[length-1]` | (b) all allocations of an attempt reversed, suspended or merged and on different occurrences (e.g. rescheduled across cycles, then failed). (a) two live allocations of one attempt; the engine's own allocate sites (decide.ts:728, 750, 847, 859) do not produce this, a store-built state could | **Reproduced (P1)**: `[al-1 on OCT reversed 10-01, al-2 on NOV reversed 10-02]` gives NOV; the same two in the other array order give OCT |
| A2 | combine.ts:47-57 `correctionFor` | overlays of one payment (from `state.overlays`, combine.ts:331-341) | the last overlay carrying `amountCents` or `paidOn` wins | two overlays for one payment with different amounts or dates (the engine keeps at most one confirmed and one failed per payment, state.ts:215) | Read. Also feeds `entryNow` (owner.ts:319-322) and `combineFacts` (combine.ts:104-105, 192) |
| A3 | combine.ts:60-70 `overlayFor` | same | a failed overlay wins anywhere; otherwise the last wins | two or more non-failed overlays for one payment; only a state built elsewhere has this | Read. Failed-first/last pinned by reviewCycle5.test.ts:57-65 |
| A4 | state.ts:210-214 (`put_overlay`) | `overlays` | copies `amountCents` and `effectiveDate` from each earlier overlay of the payment in turn; the last in array order overrides | an existing failed and an existing confirmed overlay for one payment with different amounts or dates, then a `put_overlay` for it | **Reproduced (P4)**: `[confirmed 5000, failed 6000]` gives a new overlay with 6000; `[failed 6000, confirmed 5000]` gives 5000 |
| A5 | combine.ts:98-101 `pairEnded` | `f.emailPayments` | `pairEnded.set(linkedTo, endedOn)`; the last wins | two ended email payments linked to one user payment with different `endedOn` | Read. Rows are sorted at combine.ts:329 before this on the engine's own path |
| A6 | combine.ts:205-212 | `f.emailPayments` | `heldBy.set(ref, linkedTo)`; duplicate refs overwrite | two rows with one `ref` (an attempt with two live allocations on one occurrence) | Read; no result change found (a duplicate ref is excluded as a whole, 127) |
| A7 | combine.ts:377-380, 206 | `state.pending` | `notLinkable` Map: the last record with the same `paymentId` wins | two recorded pending records with the same `result.paymentId` and different `countedEmailPayments` | Read; not shown reachable |
| A8 | owner.ts:468-477 (`resolveReceived` step 3b) | `reportedFailuresOf`: this email's failure claims (`cand.claims`, then `cand.emailClaims`), then `state.reportedFailures` of the bill (owner.ts:307-313) | `.find` first match by confirmation number, or by amount with the watch or 5-day test; its `effectiveDate` sets `failedRelation` (477, 418-419) | two reported failures of one bill that both match the receipt, one dated on or after the receipt date and within its watch, one dated 1-5 days before it | **Reproduced (P3)**: receipt $100.00 on 2026-10-10, failures $100.00 dated 10-12 and 10-07. Order `[10-12, 10-07]` gives `ignore` / `R9.kept_as_evidence` (`failed_on_or_before`); `[10-07, 10-12]` gives `ask` / `R9.ask` (`failed_after`) |
| A9 | decide.ts:269-271; owner.ts:311 | `reportedFailures` | `.some` and `.filter` only | none | Read: order-insensitive |
| A10 | state.ts:33-46; relate.ts:62-64; combine.ts:273-276, 282-283; owner.ts:88-93; decide.ts:307, 427, 436, 717 | `cycles`, `host`, `bindings`, `attempts` | first-match `.find`, or Map last-wins, by key | only a duplicate key. Records are keyed by occurrence key or id (records.ts), so the store excludes this; the engine does not check it | Read. Unresolved whether any writer can break uniqueness |
| A11 | combine.ts:130-134 | `countedPayments`, `flaggedPayments` (returned by `combineFacts`) | output order follows `host.payments`, then `emailPayments` | a surface reading these by index; engine consumers only sum or take a max (relate.ts:85, decide.ts:464) | Read: output order, not a decision input |
| A12 | decide.ts:324-326, 840-842 | `state.allocations` | one `reverse_allocation` per live allocation, in state order | an attempt with several live allocations | Read: only the order of `Proposal.changes` differs; the applied result does not |
| A13 | decide.ts:611-612; owner.ts:358-359 | `cycleFacts(...).emailPayments` | refs mapped in row order into card `attempts` and `attemptIds` | a cycle with several accepted email payments | Read: card order follows `(paidOn, ref)` text order |

### B. Readers that sort first (state order is irrelevant; the sort key matters)

| # | Site | Order at the point of use | Operation | Input shape |
|---|---|---|---|---|
| B1 | owner.ts:424 | `billAttempts` (`effectiveDate`, id text) | `.find` first withdrawn attempt matching by number or by amount within 5 days | two withdrawn attempts both matching, on different cycles: earlier date, then smaller id text, fixes `occ` and `attemptIds` |
| B2 | owner.ts:437-441 | same | `numbered.find(live) ?? numbered[0]` | two live or two ended attempts with one confirmation number |
| B3 | owner.ts:446-456 | same | with more than one same-payment attempt, `same[0]` fixes the occurrence and `owner` (455-456); `attemptIds` lists all | two or more same-payment attempts on different cycles. **Reproduced (P5)**: two $100.00 accepted attempts with the same `effectiveDate`, on OCT and NOV. Ids `@2:0` on OCT and `@10:0` on NOV give NOV; ids `@10:0` on OCT and `@2:0` on NOV give OCT. Reversing `state.attempts` changed nothing in either case |
| B4 | owner.ts:459-462 | same | first failed or cancelled attempt matching amount within 5 days; its `endedOn` and cycle set `failedRelation` | two ended attempts with different `endedOn` or cycles |
| B5 | owner.ts:564-565, 572, 580-584 | same | `ended`, `changed`, `known` first matches; `known` fixes `occurrence` (586-588); `changed` fixes `reschedules` (606) | two attempts matching one notice |
| B6 | owner.ts:593 | `occurrencesInOrder` then `entriesInOrder` | first entry of equal amount within 5 days | two qualifying entries |
| B7 | owner.ts:489-503 | same | `tied[0]` fixes `occurrence` and `owner` for several entries; `paymentIds` re-sorted as text | several entries on different cycles |
| B8 | owner.ts:623-625, 643-649, 668-688 `resolveCorrection` | `pool` in `billAttempts` order; entries in host order | `linked[0]` / `entries[0]` when exactly one. For several, `occurrences[0]` (a Set, linked first then entries, 680-682) becomes `occurrence`; `options` and `attemptIds` keep that order. `paymentIds` (686) is not re-sorted, unlike 501 and 732 | several attempts or entries tied to one failure |
| B9 | owner.ts:706-710 | `billAttempts` | `resolveCredit` first accepted attempt matching | two refundable accepted attempts |
| B10 | owner.ts:719-734 | double order | `first` of `refunded` fixes `occurrence`; `paymentIds` sorted | several refundable entries |
| B11 | owner.ts:541-550, 253-258, 215-221, 264-270 | `occurrencesInOrder` | `opened[0]`, `open[0]`, `.pop()`, last-qualifying-wins | equal `dueDate` falls back to key text |
| B12 | owner.ts:353-357 `heldPayment` | `entriesInOrder` | first entry the receipt does not attach to gives the `user_payment_differs` payment | two live entries, neither attached |
| B13 | owner.ts:182-188 `resolveStatement` | `occurrencesInOrder` | `.find` / `.pop()` | none beyond B11 |
| B14 | relate.ts:79-90, 106-116 | `occurrencesInOrder` | previous or next by index | as B11 |
| B15 | combine.ts:216-231 `heldByBilltap` | email payments `(paidOn, ref)`; BillTap candidates `(paidOn, paymentId)` | greedy pairing, each takes the first eligible unpaired candidate | several equal-amount payments within 5 days: pairing follows id text order |
| B16 | combine.ts:293-298 `lastHeld` | built in array order but chosen by a total order: `rank(a) > rank(held) \|\| (rank equal && a.id > held.id)`. Live is `'￿'`, otherwise the `reversedAt` or `mergedAt` text | later reversal wins, ties go to the larger id text | An attempt with two allocations sharing a rank. All reversals in one `decide` call share `env.now.device` (decide.ts:325, 841), so the id tie-break is the normal case. Ranks compare as text, but `core/time.ts:9-10` accepts non-canonical instants and core/time.ts:3-5 says only canonical ones compare lexically. **Reproduced (P2)**: a failed attempt with two allocations, equal `reversedAt`, ids `@2:1` on OCT and `@10:1` on NOV: the failed row is on OCT; with ids swapped between cycles it is on NOV. Array order did not matter |
| B17 | decide.ts:672-676 | `owner.list` in candidate order (owner.ts:103) | `.find` first claim of the unit's kind for the card | candidates with different claims of one kind (not an engine-state collection) |
| B18 | decide.ts:75-89, 118-133; owner.ts:111-113 | claims sorted by `KIND_RANK`, stable | `failed` and `returned` share rank 2; with several cycles only the first claim is kept (82); `primaryClaim` is `[0]`; `decided` is keyed `eventIndex:kind`, so a second claim of one kind in one event is not a separate unit | event input order, not engine state (decideOwners.test.ts:163-205 pins interpretation order independence) |

### C. Order from the host read

| # | Site | Operation | Shape |
|---|---|---|---|
| C1 | displace.ts:59 | `bill.occurrences.find(o => (o.replaces ?? []).includes(cs.occurrence))`, first successor in host list order, unsorted | two occurrences both replacing one displaced occurrence |
| C2 | displace.ts:73 | picker `options` and `occurrences` in host order | any displaced payment; order of card contents only (displace.test.ts:98: "not asserted") |
| C3 | displace.ts:60-61, 75-83 | `here` sorted by allocation id text; `byAttempt` keeps first-seen order; the first attempt's picker carries `end_hold` and `set_displaced` | live allocations of more than one attempt on one displaced cycle |
| C4 | combine.ts:102-122, 188-197 | `host.payments.map` keeps host order; downstream sums are insensitive; output order via A11 | none |

### D. Checked and order-insensitive
- `state.bindings` (owner.ts:88-99, decide.ts:966-969: key lookups and Set membership).
- `paymentsToCheck` (`.includes`).
- `needsPlacing` and `withdrawnPayments` (only `.some` or loops with an unconditional `return false`, combine.ts:256-258).
- `scheduledCents` sum and `scheduledOn` max (combine.ts:309-312).
- `countedPayments` max and sum (relate.ts:85, decide.ts:464, combine.ts:135).
- `billtapSide` (combine.ts:235-264).
- `OUTCOME_RULES` (fixed data, rules.ts:211-217).
- `contextOf` filters.

### Can two deterministic orderings give different results? Yes.
- **Reading a record's position in a state array:** A1, A4, A8 (all reproduced), and A2 and A3 (read).
- **Reading ids as text:** B3 and B16 (reproduced), B15 and C3 (read). Creation order and store key order (`…:10` before `…:9`) are both deterministic and disagree once an id reaches a second digit.
- **Not affected by `state.attempts` order:** every `billAttempts` reader (reproduced for B3 with the array order swapped).

### Reach (M06)
- Sections A and B: enumerated for `src/engine/*.ts`. `records/` has no reader of engine state; `schema.ts:113, 189` only sort object keys.
- Whether the shapes can occur in a deployed store: unresolved. There is no S6 and the store orders rows by key text. The A1(b) shape is producible by engine changes alone: a reschedule reverses and re-allocates (decide.ts:840-847), and a failure reverses (324-326).
- Specified:
  - 03-Decisions-and-scheduling.md:21: "Arrival order never decides what happened to the money". This concerns email arrival, not array position.
  - Principle 3, and S3 A31 (3) (design:`FEAT-001-S3-DESIGN-NOTES.md` 752-755), which names `billAttempts` and `entriesInOrder` as stable orders.
- Built:
  - Host-order independence for entries, occurrences and attempts, through sorts (section B).
  - No sort for allocations (A1), overlays (A2-A4) or reported failures (A8).
- Available: no consumer reaches the engine at this revision.

### Contradictions
- S3 A31 (3) re-grounds "order decides nothing" for entries, occurrences and email payments. That holds for `state.attempts` and host entries. It does not cover `state.allocations`, `state.overlays` or `state.reportedFailures` (A1, A4, A8). The note does not claim they are covered, so this is a gap between the stated class and the code, not a contradiction of a statement.
- owner.ts:501 and 732 sort `paymentIds`; owner.ts:686 does not (B8). All feed card `payments` (decide.ts:612, 621, 765).
- Two notions of "the allocation that last held an attempt" coexist: array position (relate.ts:97) and reversal instant then id (combine.ts:293-298). They can name different allocations.

### Coverage line (M06)
- Searched `src/engine/*.ts` (non-test) for: `.find(`, `.findIndex(`, `[0]`, `.at(`, `.pop(`, `.shift(`, `.reduce(`, `.some(`, `.every(`, `.slice(-`, `length - 1`, `Object.keys/entries/values`, `for (const [`, `.entries()/.values()/.keys()`, each `state.<collection>` access, and `.overlays|.emailPayments|.toCheck|.countedPayments|.occurrences|.payments|.claims|.interpretations`.
- Read in full: `state.ts`, `types.ts`, `decide.ts`, `owner.ts`, `relate.ts`, `combine.ts`, `displace.ts`, `replay.ts`.
- `rules.ts` and `facts.ts` hits were checked by grep: `Object.keys` is used on fixed domain tables and a stored-facts shape check (facts.ts:166-192); rules.ts:211-217 is `firstMatch` over a fixed array.
- Tests that pin or permute order: reviewCycle5.test.ts:57-65 (overlay order into `combineFacts`), reviewCycle17.test.ts:93-150 (host entry order into `decide`), decideOwners.test.ts:163-205 (interpretation order). None permutes `state.attempts`, `allocations`, `overlays` or `reportedFailures` into `decide` (grep for `reverse(`, shuffle, permute found none).

### Surprises (M06)
- The sort that makes attempts robust to state order (`billAttempts`) also makes them depend on text id order, while the allocation readers have no sort and rely on array position.
- The `lastHeld` id tie-break is the normal case, not an edge, because one `decide` call gives every reversal the same `env.now.device`.
- `core/time.ts` accepts non-canonical instants, yet `lastHeld` compares allocation instants as text.

---

## Cross-mission discoveries
1. The tie-break sorts (`billAttempts`, `byDateThenId`, `lastHeld`, `displace`) meet two id formats, `@<proposalIndex>:<local>` inside a call and `${installationId}:${kind}:${counter}` in the store. Both order wrongly as text past one digit. The rename between them is described but absent at this revision.
2. `contextOf` stores the state a decision saw in append order (decide.ts:993-1002) and replay reads that stored order (replay.ts:59). Changing how `applyChanges` places records changes what a stored decision replays against only through the M06 section A readers.
3. Within one `decide` call every reversal uses the same `env.now.device`, so reversal-instant ranking cannot separate allocations reversed by the same call.
4. The `-1` proposal index at decide.ts:429 is the only place a negative provisional index would arise, and that state is discarded.

## Partial or cold missions
None. Open items and the observation that would settle each:
- Whether a production writer can hold two live allocations for one attempt (A1a) or two overlays of one status for one payment (A3). Needs S6 or the store's callers; none exist at `f91b06b`.
- Whether `reportedFailures` (A8) is supplied sorted. types.ts:61-67 says S6 supplies them; no supplier exists.

## Files written
- /home/claude/billtap---emailpayments/items/FEAT-001-S3/fix-C18/dispatch/63-plan2-v1-g2/out/RESULT.md (`verdict: complete`)
- /home/claude/billtap---emailpayments/items/FEAT-001-S3/fix-C18/dispatch/63-plan2-v1-g2/out/FOLLOWUP.md

`out/REPORT.md` was not written; the report above stands in for it.

## Follow-up missions (also in `out/FOLLOWUP.md`)
1. Type J/G: from every place in `src` that could build a `DecideInput` or `EngineState` (store reads, host read, `reportedFailures`), establish whether any code constructs one at `f91b06b`. Report the order `attempts`, `allocations`, `overlays`, `cycles` and `reportedFailures` would have from `StoreReader.list` (store/port.ts:36), `StoreBackend.all/find` (store/memory.ts:21, store/kernel.ts:264) and any SQL backend under `src/testing/`, with each collection's key and whether the key is the record's `id`.
2. Type D: for `Allocation.reversedAt` (records/records.ts:124), find every writer, the instant format each writes (canonical or another accepted form, core/time.ts:9-10), and every comparison of it (combine.ts:296-297). Report whether anything in `src` can write a non-canonical value.
3. Type I: for one `PaymentAttempt`, establish which combinations of `Allocation` rows (live, reversed, suspended, merged, across occurrences) can coexist in a valid history, including after `reallocate` (displace.ts:66) and `move_cycle_state` (state.ts:184-199), and which later operations (`occurrenceOfAttempt`, `cycleFacts`) read each combination.

Nothing from memory is relevant here. I have nothing new to propose for saving.
