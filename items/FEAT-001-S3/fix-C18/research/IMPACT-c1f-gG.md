# plan2-research-questions-fix report: dispatch 32-plan2-c1f-gG (three missions)

verdict: complete (all three missions answered against their contracts; no mission partial or trail cold)

**Delivery note.** The skill asks for `out/REPORT.md`, `out/FOLLOWUP.md` and `out/RESULT.md`. My environment rules forbid writing report files and require findings in the final message. The Write call for REPORT.md was refused for that reason, so the three files' content is below. Files written under the dispatch folder: only `out/probes/` (probe test files and their JSON outputs, for reproduction). Nothing under the repository roots was touched; the working tree was clean before and after.

**Revision read:** `/home/claude/billtap---emailpayments-src/src` at `f91b06bc17197723cd85dcfa5470a7666c38262e` (detached HEAD). The design copies in `/home/claude/billtap---emailpayments-design` were read as context only, never as proof of behavior.

**Method (command grant used).** A disposable copy of the package files and `src/` under `/tmp/rs/work`, then `npm ci` and `npx jest <file>`.
- Probe tests are `out/probes/zzprobe.test.ts`, `zzprobe2` to `zzprobe5` and `probe*.json`. They build `DecideInput` with the existing `src/engine/__tests__/fixturesA.ts` builders.
- Each scenario runs `decide` with one array in order A and in order B (reversed), and compares per proposal `outcome`, `ruleId`, `owner`, `occurrence`, `changes`, `cards`, `effects`.
- Each order-A proposal's `inputs` is replayed as stored, then replayed again with the same array inside `inputs.context` reversed (after a JSON round trip).
- `replay` returns only `outcome`, `ruleId` and `facts` (`replay.ts:21-24`). Owner, changes and cards for the other order therefore come from `decide`.
- The copy was also instrumented with a call tracer at the entry of `occurrenceOfAttempt`, `correctionFor`, `overlayFor`, `primaryClaim`, `amountOf` and `anyAmount`. The tracer is not in the saved probes.

Reach words: observed, enumerated, derived, excluded, unresolved.

---

## Mission 1: does the order of `allocations`, `overlays`, `reportedFailures` or an interpretation's `claims` change a decision?

### Answer

- **Allocations, overlays, reportedFailures:** yes, in `decide` and in `replay` of a stored context whose array order is changed.
- **Claims (`[failed, returned]`):** the order changes `decide` when both claims tie to one payment. `replay` of a stored context was unaffected by claim order in every scenario run.
- **Stored order:** in all 20 scenarios, `replay` of the context in the order it was stored reproduced the stored `outcome` and `ruleId`.
- **Other order:** reversing the array in the stored context changed outcome and ruleId in 7 of 20 scenarios (A1, O1, O2, O3, O6, R1, and the facts-only cases excluded). In another 6 only `facts` changed.

Reach: **observed** for 20 scenarios and two-element arrays only (a reversal is the only permutation tried). **Derived** for the call structure (static read of all call sites, cross-checked with the tracer). Not tried: arrays of three or more elements, and mixed-kind states.

### Mechanism, per function

| Function | Order rule | `path:line` |
|---|---|---|
| `occurrenceOfAttempt` | filters `state.allocations` by attempt. It returns the first live allocation in array order. With none live, it returns the last allocation in array order, not the latest `reversedAt`. | `relate.ts:94-98` |
| `correctionFor` | loops overlays in array order. Each overlay's `amountCents` and `paidOn` overwrite the previous, so the last overlay carrying a field wins, failed or not. | `combine.ts:47-57` |
| `overlayFor` | returns the first failed overlay in array order, else the last overlay. | `combine.ts:60-70` |
| `primaryClaim` | `claims.slice().sort(by KIND_RANK)[0]`. `failed` and `returned` share rank 2, so the stable sort keeps input order and the first of the two is primary. | `owner.ts:112-114`, `KIND_RANK` at `owner.ts:68-70` |
| `unitsOf` | the same stable sort of `cand.claims`. Units come out in claim order, and `compareUnits` ties on rank and event index. | `decide.ts:75-92`, `94-99`, `104-130` |
| `refineUnit` | a unit whose claim is not `primaryClaim` is re-resolved at the state it is decided in. The primary keeps the event's start-state resolution. | `decide.ts:490-503`, identity test at `:498` |
| `reportedFailuresOf(...).find` | step 3b takes the first matching failure in array order and uses its `effectiveDate` for `failedRelation`. | `owner.ts:307-312`, `468-477` |
| `amountOf` | first usable amount of the meaning in `claim.amounts`. | `relate.ts:141-143` |

How order reaches `replay`:
- `cycleFacts` keeps `state.overlays` order (`combine.ts:331`).
- `applyChanges` appends records (`state.ts`).
- `contextOf` stores the arrays through `filter` only (`decide.ts:~991-1002`), so the stored arrays keep the order `decide` saw.
- `decodeDecisionInputs` checks only that the parts are arrays (`replay.ts:68-80`).

### Scenarios (observed)

A is the order first written, B its reversal. Frame: `bill-A`, monthly, occurrences O1 `bill-A@2026-10-15` and O2 `bill-A@2026-11-15`, binding `bnd-A1`, verified verdict.

| ID | State and claim | A vs B in `decide` | Replay, other order |
|---|---|---|---|
| A1 | one accepted attempt, two **live** allocations (O1, O2). `failed` claim naming it by confirmation number. | outcome reopen / alert; ruleId `R6.failed.reopen` / `R6.open.alert`; occurrence O1 / O2; changes (order of the two `reverse_allocation`); effects `payment_reopened` / `payment_failed` | outcome and rule change; `facts.cycle` closed / open |
| A2 | failed attempt, two **reversed** allocations (O1 reversed 10-11, O2 reversed 10-12). `received` claim naming it. | occurrence O2 / O1; card `receipt_after_return` has `occurrences` O2 / O1 | same outcome and rule; `facts.match` below / equal |
| A2b | cancelled scheduled attempt, two reversed allocations. `scheduled` notice naming it. | occurrence only (`R8.same_payment`) | same; `facts.money` below / equal |
| A3 | scheduled attempt, two live allocations, hold on both cycles. `scheduled` notice that changes amount and date. | changes: `end_hold` names O1 / O2, and the two `reverse_allocation` swap | identical (replay exposes no `changes`) |
| A4 | accepted attempt, two live allocations. `received` of the same amount within 5 days. | occurrence O1 / O2; `effects[0].occurrence` | same outcome; `facts.match` above / equal |
| A5 | ended attempt, two reversed allocations. A second `failed` notice naming it. O1 settled by the user. | occurrence O2 / O1 (`R6.already_ended`, both) | same; `facts.cycle` open / closed, `facts.coverage` uncovered / covered |
| O1 | entry `pay-1` (10000). Two non-failed overlays, amounts 9000 and 8000. `received` 9000. | outcome ask / auto; `R9.ask` / `R9.user_payment`; changes none / `put_overlay`; card `receipt_differs` / none | outcome and rule change; `facts.relation` user_payment_differs / user_payment_same |
| O2 | one confirmed overlay (9000), one failed overlay (8000). `received` 9000. | ask / ignore; `R9.ask` / `R9.kept_as_evidence`; card `partial` / none | outcome and rule change |
| O3 | two **failed** overlays, `failedOn` 10-11 and 10-14. `received` 10000 on 10-12. | ask / ignore; `R9.ask` / `R9.kept_as_evidence`; card `receipt_after_return` / none | outcome and rule change |
| O4 | two overlays, 9000 and 8000. `failed` claim of 9000. | changes: none / `put_overlay` (failed); outcome and rule the same (`R6.open.alert`) | same; `facts.link` none / one |
| O5 | two overlays, 10000 and 4000. `received` 6000. | none | same outcome and rule; `facts.match` equal / above |
| O6 | two overlays, 10000 and 4000. `scheduled` notice of 6000. | outcome pending / notice; `R8.pending` / `R8.notice`; owner (O1, not early / O2, early); occurrence, changes, effects | outcome and rule change |
| R1 | two reported failures, both matching: `failed` 10-10 and `returned` 10-13, amount 10000. `received` 10000 on 10-12. | ask / ignore; `R9.ask` / `R9.kept_as_evidence`; card `receipt_after_return` / none | outcome and rule change; `facts.relation` failed_after / failed_on_or_before |
| R2 | two reported failures, same date, kinds `failed` and `cancelled` | none | identical |
| R3 | two reported failures. A `scheduled` notice they name. | none | identical |
| C1 | claims `[failed 10-12, returned 10-14]`, both 10000, one accepted payment of that amount | per event key, `0:failed` is reopen in A and ignore (`R6.already_ended`) in B, and the reverse for `0:returned`. `set_attempt_status.endedOn` is 10-12 in A, 10-14 in B. | identical |
| C3 | same claims, one scheduled payment | same pattern as C1 (`R6.open.alert`, then `R6.already_ended`) | identical |
| C2 | same claims, no known payment | per event key identical; proposal order swaps | identical |
| C4 | claims of different amounts, two accepted payments | per event key identical; proposal order swaps | identical |
| C5 | `[failed, returned, scheduled]`, the failed claim names the scheduled payment | per event key identical; proposal order swaps | identical |

Disconfirming cases: R2, R3, O5 (outcome), A3, C2, C4 and C5 (per event key) show no difference in the fields named. In A2, A2b, A4, A5, O4 and O5 only the stored `Decision.inputs.facts` differs between orders.

Why claim order does not reach replay:
- `replay` picks the unit by `ctx.claimKind` (`replay.ts:44`).
- The primary and the refined resolution call the same resolver at the stored state (`owner.ts:155-181`, `decide.ts:490-503`).
- The order dependence of `decide` comes from the first unit's changes being applied before the second is decided (`decide.ts:117-126`). That state is already in the second decision's stored context.

### Reachability of the states as the code stands

- **Two reversed allocations on different cycles** (A2, A2b, A5): produced by `decide` itself. Observed in `probe2` with `decide` plus `applyChanges`: a scheduled notice (allocate O1), a reschedule into the next cycle (`reverse_allocation`, allocate O2), then a failure (`reverse_allocation`). The final state has two reversed allocations, O1 reversed 2026-10-13 and O2 reversed 2026-11-06. See `decide.ts:827-856` and `314-336`.
- **Two live allocations of one attempt on different cycles** (A1, A3, A4): the producers of `allocate` are enumerated (`decide.ts:722-756`, `827-869`). Each creates a new attempt, reverses the attempt's live allocations first, or (the `places` branch, `owner.ts:394-398`) fires only when no allocation has `reversedAt === undefined`. `displace.ts` emits `reallocate`, not `allocate`. No engine path creates a second live allocation for an attempt that has one. The types do not forbid it. Writers outside this commit are unobserved.
- **Overlays:**
  - `put_overlay` removes the same-failed-ness overlay of that payment and copies amount and date from all existing overlays of the payment (`state.ts`, `put_overlay` case). Engine-only histories therefore carry equal amounts.
  - No `Change` kind sets an overlay's `amountCents` or `effectiveDate` (`types.ts:201-208`).
  - Overlays with different amounts, or two of the same failed-ness, are reachable only from a writer outside the engine.
- **reportedFailures:** not a record kind (absent from `SCHEMAS`, `records.ts`). No code in `src/` builds it. Its only statement is the type comment (`types.ts:63-69`).
- **Claims within an interpretation:** nothing in `src/` sorts or constrains them. What the evidence seam emits is unresolved.

### Callers reaching the five functions

Static call sites are derived; "reached" is observed with the tracer.

- **`occurrenceOfAttempt`**
  - Sites: `relate.ts:102` (`watchEnds`, called at `owner.ts:621` and `:710`); `decide.ts:844` (`scheduledChanges`, the cycle whose hold ends on a reschedule); `owner.ts:406` (`resolveReceived` inner `at`), `:429`, `:450` (argument to `laterCycle`), `:567` and `:586` (`resolveScheduled`), `:645` and `:671` and `:680` (`resolveCorrection`).
  - Reached: A1 `:671`; A2 `:406`; A2b `:567`; A3 `decide.ts:844`; A4 `:406` and `:450`; A5 `:671`; C1, C3, C4 `:645` and `:671`.
- **`correctionFor`**
  - Sites: `combine.ts:104` (`combineFacts`), `:190` (`emailHeldByBilltap`), `owner.ts:320` (`entryNow`).
  - `entryNow` is called at `owner.ts:354` (`heldPayment`), `:492` (`resolveReceived` step 4), `:593` (`resolveScheduled`), `:661` (`resolveCorrection`) and `:722` (`resolveCredit`).
  - `combineFacts` is reached through `combinedOf` (`combine.ts:388`), called from `relate.ts:69` (`isOpen`), `:83` (`windowOpens`), `:169` (`matchAmount`) and `decide.ts:416`, `:430`, `:452`.
  - `emailHeldByBilltap` is called at `decide.ts:311` and `owner.ts:659`.
  - Reached: O1, O2, O3, O5 via `entryNow` in `resolveReceived`; O4 via `resolveCorrection`; O6 via `resolveScheduled` and via `isOpen` in `newPaymentCycle` (`owner.ts:259-269`).
- **`overlayFor`**
  - Sites: `combine.ts:103`, `:189`, and `owner.ts:335` (`entryEnded`). `entryEnded` is called at `owner.ts:234` (`liveEntries`), `:494` and `decide.ts:438`.
  - Reached: O1 to O6.
- **`primaryClaim`**
  - Sites: `owner.ts:156` (`resolveCandidate`) and `decide.ts:498` (`refineUnit`). `unitsOf` (`decide.ts:81`) repeats the same ordering without calling it.
  - Reached: every scenario.
- **`amountOf`**
  - Sites: `owner.ts:283` (`namesScheduled`), `:297` (`namesReceived`), `:388`, `:557`, `:705`; `decide.ts:245`, `:265`, `:281-285`, `:446`, `:541`, `:713`, `:808`, `:829`, `:873`, `:936`.
  - For C1 to C4 it is not reached; corrections use `anyAmount` (`owner.ts:631`, `decide.ts:659`).
  - For C5 it is reached through `namesScheduled` (`owner.ts:283`), from `resolveCorrection` and `scheduledFacts`.
  - For the allocation, overlay and reportedFailures scenarios it is reached through `resolveReceived`, `resolveScheduled`, `receivedFacts`, `scheduledFacts` and `withSigner`.

Not order-dependent:
- `billAttempts` sorts by `effectiveDate` then `id` (`owner.ts:381-384`).
- `cycleFacts` sorts `emailPayments` by date then ref (`combine.ts:329`).
- `cycleFacts` picks one row per ended attempt by `reversedAt` or `mergedAt` rank with an ID tie-break (`combine.ts:288-297`).
- Contradiction: for the same two reversed allocations `occurrenceOfAttempt` returns O2 or O1 by array order, while `cycleFacts` puts the single row on O2 in both orders (observed, `probe5`).

Tests: engine tests pin one order.
- Multi-allocation fixtures are at `reviewCycle12.test.ts:66`, `reviewCycle15.test.ts:76` and `reviewCycle16.test.ts:144`, with the later-reversed allocation last.
- No test reorders allocations, overlays, reportedFailures or claims.
- The A31 tests (`reviewCycle17.test.ts:93, 122-148`) cover the host's order of entries, which `entriesInOrder` sorts (`relate.ts:58-60`).

Coverage line: read `engine/{relate,combine,owner,decide,replay,state,types,displace,index}.ts` and `records/records.ts`. Grepped every call site of the five functions plus `entryNow`, `entryEnded`, `watchEnds`, `combinedOf`, `emailHeldByBilltap`, `liveEntries`, `heldPayment` and `isOpen`. Ran 20 scenarios through `decide` and `replay`, and the tracer on each order A. Grepped engine test fixtures.

Surprises: (1) replay of the stored order is exact in all 20 scenarios, so the stored array order is part of a decision's identity. (2) `facts` can differ while `ruleId` is unchanged. (3) `occurrenceOfAttempt` and `cycleFacts` pick different cycles for the same state.

---

## Mission 2: store arrays handed to the engine, and their order

### Answer

**No code in `src/` hands arrays from `StoreReader.list` to the engine at this revision.** Reach: **enumerated** (every file under `src/` and `src/testing/`).

- Nothing outside `src/engine/` imports the engine. `src/app/` holds only `types.ts`, declarations (`app/types.ts:1-4`: the behaving layer is S6's). `src/store/` and `src/testing/` do not import it (`testing/storeSuite.ts:7-14`).
- `list` callers in `src/`:
  - `store/kernel.ts:226` and `:231` (stamp and directory maxima).
  - `kernel.ts:394` and `:398` (wrapper).
  - `kernel.ts:431-433` (cascade on a cycle removal).
  - `kernel.ts:477` and `:480` (revision raises).
  - `store/effects.ts:112` and `:145`.
  - `testing/storeSuite.ts:205`, `:207`, `:301`, `:631`, `:1093-1096`, `:1110-1113`, `:1123`, `:1130-1137`, `:1547-1551`, `:1571-1575` (expectations and dumps).
  - None builds an `EngineState` or `DecideInput`.
- Engine inputs: `EngineState.bindings` (`BindingRevisionView`, a different shape from `BillEmailBinding`), `host` (host port, not the store), `cycles`, `attempts`, `allocations`, `overlays`, `pending`, optional `reportedFailures` (`types.ts:56-74`), and `DisplaceInput.cycles/allocations/attempts` (`displace.ts:9-21`). `reportedFailures` has no record kind.
- Engine tests use literal arrays (`fixturesA.ts`, `input()`), not a store.

### Order a `list`-based hand-off would have (observed on `MemoryEmailStore`)

- `list` returns "in key order" (`store/port.ts:34-35`). `MemoryStorage.all` sorts keys with JS `<`, i.e. UTF-16 code units (`store/memory.ts:23-27`). `find` filters that list (`memory.ts:29-31`). The reader does not reorder (`kernel.ts:147-155`). The in-transaction `writer.list` merges and sorts the same way (`kernel.ts:262-274`). Observed: all four list forms gave the same key order (`probe2`).
- The key is `id` for `Allocation`, `Overlay`, `PaymentAttempt`, `Decision`, `Claim`; `occurrence` for `CycleState`; `operationId` for `PendingManualPayment` (`records.ts` `keyOf`).
- Creation order is not stored. `Allocation` has `reversedAt`, `suspendedAt`, `mergedAt` only (`records.ts:123-126`). `Overlay` has no timestamp (`:119-122`). `PaymentAttempt` has optional `firstShownAt` and `noticeSentAt`, neither a creation time (`:112-118`).
- The SQLite backend named in comments (`kernel.ts:99`, `memory.ts:2`) is not in `src/`. `context/CONTRACTS.md:161` says S7 must sort keys in UTF-16 order. Unobserved.

### ID sort once the per-kind counter reaches 10

- **Counter IDs.** `newId(kind)` returns `${installationId}:${kind}:${counter}` with an unpadded integer (`kernel.ts:360-364`). Observed over 12 creations each of `Allocation`, `PaymentAttempt` and `Overlay`: `list` returns `:1, :10, :11, :12, :2, :3 ... :9`. Creation order and key order agree only up to 9. Counters are per kind (`StoreMeta.idCounters`, `records.ts:284`, `:294`).
- **Decision-derived IDs.** The design says records a decision creates take `${decisionId}:${localIndex}` and a decision ID is a SHA-256 digest (design HANDOFF line 224 and "Commit identity"; S3 notes line 384; context only). No code in `src/` builds them.
  - Observed with the repository's `sha256Hex` and `stableStringify`: four decisions created in order 0,1,2,3 listed in key order 0,1,3,2 / 2,0,3,1 / 0,2,1,3 under three salts.
  - Within one decision, `…:1 < …:10 < …:2`.
- **Engine sites comparing IDs as strings** (derived; two effects observed in `probe4`):
  - `combine.ts:297` `lastHeld` tie-break `a.id > held.id`.
  - `combine.ts:219`, `:221`, `:329` order email payments by date then `ref` (the attempt ID). This decides which email payment `heldByBilltap` holds against a BillTap payment (`combine.ts:201-245`). Observed: with attempts `…:PaymentAttempt:2` and `…:10` and one equal BillTap payment, `…:10` is held and `countedPayments` shows `email:…:2`.
  - `owner.ts:381-384` `billAttempts` sorts by date then ID. First-match selections are at `owner.ts:437`, `:446`, `:564`, `:572`, `:582`, `:706`. Observed: the `another_payment_email` card lists attempts `[…:10, …:2]`.
  - `displace.ts:60-61` sorts live allocations by ID, and the `Map` `byAttempt` (`displace.ts:74`) follows. The first picker proposal alone carries `end_hold` and `set_displaced` (`displace.ts:80-83`). Observed: attempt `…:10`'s picker came first and carried them.
  - `Overlay` IDs are never compared by the engine. Their list order only feeds `correctionFor` and `overlayFor`.
- **End to end** (`probe2`, IDs renamed `${decisionId}:${local}` with a fixed salt, my emulation of the stated scheme): the Mission 1 schedule, reschedule and failure history gives two reversed allocations whose creation order and key order are opposite. A later `received` claim naming the payment decides occurrence O2 with allocations in creation order and O1 in key order (card `receipt_after_return` on O2 / O1). Observed only as emulated.

Coverage line: grep of `src/` for `\.list(`, `StoreReader`, `EmailStore` and engine imports. Read `store/{port,memory,kernel,effects}.ts`, `records/{records,schema,codec}.ts`, `app/types.ts`, and the list sites and factory in `testing/storeSuite.ts`. Observed on `MemoryEmailStore` with `seededRandom` and `noopFinalizer` from the store suite.

Surprises: the hand-off does not exist in `src/`; one engine input (`reportedFailures`) has no store kind; creation order is not recoverable from any of the three record kinds.

---

## Mission 3: `CardSpec` fields with no field in the `Card` schema

### Fields (observed)

- **`CardSpec`** (`engine/types.ts:225-240`): `kind`, `billIds`, `occurrences`, `actions`, `amountCents?`, `paidOn?`, `verified`, `priority`, `wording`, `attempts?`, `payments?`, `options?`.
- **`Card` schema** (`records.ts:153-158`): `id`, `kind`, `decisionId`, `decisionRevision`, `billIds`, `occurrences`, `cycleRevisions`, `hostFingerprints`, `attemptRevision?`, `bindingRevision?`, `actions`, `state`, `wording`.
- **`CardSpec` fields with no `Card` field:** `amountCents`, `paidOn`, `verified`, `priority`, `attempts`, `payments`, `options`.
  - `Card.attemptRevision` is a single number, not an attempt reference, so it is not the counterpart of `attempts`.
  - The public `Card` (`app/types.ts:44-56`) also has `link`, which neither `CardSpec` nor the stored `Card` has.

Observed (`probe3`): `schema.obj` refuses unknown fields at any depth (`schema.ts:129-136`). `put('Card', …)` with each of the seven fields added throws `unknown_field at $.<name>`; the same record without them is accepted. The finalizer may change only stamps on a card written in that commit, or mark an open card stale (`kernel.ts:314-329`). `store/effects.ts:140-142` is the only other reader of a `Card`, and it reads `billIds` only. Nothing in `src/` reads the seven fields from a card (grep).

### Where each is set (derived; every producer enumerated)

Producers of `CardSpec`: `decide.ts:606-613` (`which_payment_failed`), `:616-622` (`failure_unverified`), `:664-692` (`several()`: `two_bills`, and the two kinds above with `options`), `:751-756` (`payment_row`), `:758-815` (`askCard`: `refund_matches`, `two_cycles`, `another_payment_email`, `receipt_differs`, `receipt_after_return`, `early_payment`, `partial`, `card_below_balance`, `ask`), `:920-925` (`earlier_open`), `:943-947` (`past_due_after_payments`), `displace.ts:84-89` (`displaced_payment`).

| Field | Value at the producers | Constant per kind? |
|---|---|---|
| `priority` | `'medium'` everywhere except `payment_row` `'low'` (`decide.ts:755`) and `past_due_after_payments` `'high'` (`decide.ts:945`) | yes, across all producer sites |
| `verified` | `facts.trust === 'verified_accepted'` for ask, reconcile and `several()` cards (`decide.ts:584`, `:678`, `:762`); constant `false` for `failure_unverified` (`:619`, `:689`); constant `true` for `payment_row`, `earlier_open`, `past_due_after_payments`; `attempt?.source === 'reported'` for `displaced_payment` (`displace.ts:87`) | no |
| `amountCents`, `paidOn` | `amountFields(claim)` = the claim's first usable amount of any meaning and `claim.effectiveDate` whatever its `dateMeaning` (`decide.ts:658-661`). `payment_row`: `amountOf(paid) ?? anyAmount ?? 0` (`:713`). `past_due_after_payments`: the past-due amount (`:936`). `displaced_payment`: sum of the attempt's live allocations on the cycle and the attempt's `effectiveDate` (`displace.ts:82`, `:87`). Absent for `earlier_open`, and for `several()` cards when no claim of the kind is found (`:676-677`). | no |
| `attempts` | `res.attemptIds` (one or several) for `another_payment_email`, `receipt_after_return`, `refund_matches`, `which_payment_failed`, `failure_unverified`, and `two_cycles` when `res.places`. `acceptedOn(cycle)` when none is tied (`:611`). `[{ local: 0 }]` for `payment_row` (`:755`). `[{ id }]` for `displaced_payment`. | no |
| `payments` | `res.paymentId` or `res.paymentIds` (ask cards through the `entry` spread, `decide.ts:765`, applied to every card made with `card()`; review and reconcile cards at `:612`, `:621`); `entriesOn(bill, cycle)` when no attempt is tied (`:655`) | no |
| `options` | `{ billId, occurrence }` pairs: `several()` (`decide.ts:672`), `two_cycles` (`:774`), `displaced_payment` (open occurrences of the bill, `displace.ts:73`) | no |

### Places a later reader would need them (derived from types; the readers are not in `src/`)

1. The public `Card` (`app/types.ts:44-56`) needs `amountCents?`, `paidOn?`, `verified`, `priority`, `link`. It is returned by `billStatus().cards` (`:106`), `attention()` (`:120-123`, `:192`) and `ActResult.stale.current` (`:63`).
2. `CardAction` payloads (`app/types.ts:27-41`):
   - `pick.occurrence`, chosen among the offered options.
   - `didnt_go_through.payment?`.
   - `i_paid.amountCents` and `paidOn`.
   - Actions about a particular payment: `same_payment`, `separate_payment`, `update_entry`, `still_paid`, `not_paid`.
   - `act(card, action)` takes only a `CardToken` (`app/types.ts:188`), so the payment or options must come from the token's record or its decision.
3. Other views refer to a card by attempt: `EmailCycleView.emailPayments[].card` (`app/types.ts:70`), `needsPlacing[].card` (`:100`), `ReminderPlan` `receipt.card` (`:116`). The stored `Card` holds no attempt ID.
4. Pairing is lost for `options` in the stored shape. For `several()` cards `billIds` is the de-duplicated bill set while `occurrences` lists every option (`decide.ts:672-675`). A bill with two cycles gives arrays of different lengths, so the (bill, occurrence) pairing is not recoverable from `Card.billIds` and `Card.occurrences`.
5. The only other records that hold any of it:
   - `Decision.candidates` (`records.ts:149`, `arr(json)`). `decide` fills it with `{ binding, occurrence }`, no `billId`, for several owners or several cycles (`decide.ts:524`).
   - `Decision.inputs` (`json`), which holds the claims and the state read.
   - A displaced-payment proposal has no `inputs` (`DisplacementProposal = Omit<DecisionProposal,'inputs'>`, `displace.ts:29-30`) and `candidates: []` (`displace.ts:94`). Its `amountCents`, `paidOn`, `verified`, `attempts` and `options` therefore have no other source in the proposal. The comment says "the app records the read it made"; no code does.
6. `RecordRef` values `{ local }` and `{ proposal, local }` (`types.ts:104-107`) become real IDs only when the records are named. A stored `payment_row` `attempts` would need that resolved ID.
7. Per the design table, `payment_row` is stamped by the attempt's `revision` only, and pickers by the attempt's `revision` plus the offered occurrences' fingerprints. The stored `Card` does not name which attempt.

Coverage line: read `records.ts` (`Card`, `Decision`), `schema.ts` `obj`, `codec.ts`, `app/types.ts`, `engine/types.ts` (`CardSpec`, `DecisionProposal`, `RecordRef`). Read every `CardSpec` literal in `decide.ts` and `displace.ts`, `kernel.ts:300-345` and `effects.ts:100-161`. Grepped `src/` for readers of the seven fields. One store probe (`probe3`). Design prose for card tokens and stamps was read as context.

Surprises: the finalizer cannot add card content and `obj` rejects unknown fields; priority is a function of card kind at all producer sites; `verified` is not.

---

## Cross-mission discoveries

- `Change` has `put_overlay` but no overlay-removal kind (`types.ts:201-208`), while `applyChanges` removes the same-failed-ness overlay from its in-memory list (`state.ts`, `put_overlay`). How the replaced record is handled in the store is not in `src/`. If it were left, several overlays per payment would sit in the store and their order would decide `correctionFor` and `overlayFor` (O1 to O3). Unresolved.
- `DisplacementProposal` carries no `inputs`, and `displace` depends on allocation ID string order. Displacement decisions therefore have no replayable context in the proposal.
- `DecisionProposal.changes` carries the order of the arrays (A1, A3: `reverse_allocation` order, `end_hold` occurrence). The design says the commit `contentDigest` hashes `{subject, outcome, ruleId, owner, changes}` (design HANDOFF "Commit identity", context only); that digest is built outside `src/`.

## Partial or `trail cold` missions

None. Open points that only code outside `src/`, or a later build, can settle:
- the order of each array S6 will build, and the source of `reportedFailures`;
- whether any writer creates two live allocations of one attempt, or two same-status overlays of one payment;
- the order of claims within an interpretation as the evidence seam emits it.

## Files written

- `/home/claude/billtap---emailpayments/items/FEAT-001-S3/fix-C18/dispatch/32-plan2-c1f-gG/out/probes/zzprobe.test.ts`
- `/home/claude/billtap---emailpayments/items/FEAT-001-S3/fix-C18/dispatch/32-plan2-c1f-gG/out/probes/zzprobe2.test.ts`
- `/home/claude/billtap---emailpayments/items/FEAT-001-S3/fix-C18/dispatch/32-plan2-c1f-gG/out/probes/zzprobe3.test.ts`
- `/home/claude/billtap---emailpayments/items/FEAT-001-S3/fix-C18/dispatch/32-plan2-c1f-gG/out/probes/zzprobe4.test.ts`
- `/home/claude/billtap---emailpayments/items/FEAT-001-S3/fix-C18/dispatch/32-plan2-c1f-gG/out/probes/zzprobe5.test.ts`
- `/home/claude/billtap---emailpayments/items/FEAT-001-S3/fix-C18/dispatch/32-plan2-c1f-gG/out/probes/probe.json`, `probe2.json`, `probe3.json`, `probe4.json`, `probe5.json`
- Not written (refused by the environment): `out/REPORT.md`, `out/FOLLOWUP.md`, `out/RESULT.md`. Their content is above.
