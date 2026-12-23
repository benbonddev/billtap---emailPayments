# Fix research report, dispatch 175-plan2-v12f

## How to read this

**Revision read:** `/home/claude/ep-src` at `baa5d7c9a2d40520cb320217923307745d285579`, detached and clean before and after.
**Not read:** the BillTap repository (not mounted), anything under `items/` other than this dispatch, Git history of `src/` (no mission asks about earlier versions).

**Path abbreviations**
- `src/…` is under `/home/claude/ep-src/`.
- `S01`…`S07` are `context/specs/BillTap-Email-Payment-Detection/0N-*.md`.
- `H` = `/home/claude/ep-ref/08_HANDOFF.md`, `N` = `ep-ref/S3-DESIGN-NOTES.md`, `D` = `ep-ref/04_DECISIONS.md`.

**Three claims kept apart:** *specified* (spec or design says it), *built* (code at this revision does it), *available* (a consumer can reach it). Nothing about card answers or record supply is available: there is no application layer.

**Terms.** A *claim* is what one email says (kind, amounts, one date). A *payment attempt* is one transfer the email side tracks. An *allocation* puts an attempt's money on a *cycle* (BillTap occurrence). `CycleState` is the stored record of one cycle. An *overlay* is email or user evidence about a payment BillTap holds (a "user entry"). A *card* is a question shown to the user. `decide` is the engine call that turns an email plus stored state into proposals (record changes, cards, effects).

**Probes.** A disposable copy `/tmp/ep-repro-j9GcUT` (`npm ci --ignore-scripts`), one added file `src/zz/__tests__/probe.test.ts`, run with `npx jest src/zz`. All probes passed as written. They call the engine and memory store on the repository's test fixtures. The project's own suite and typecheck were not run.

## 0. What exists (used by several missions)

- Built: the engine (`src/engine/`: `decide`, `displace`, `replay`, combined view), record schemas (`src/records/`), ports (`src/ports/`), a store kernel and memory store (`src/store/`).
- `src/app/` contains only `types.ts`. There is no `act`, `ingestEvidence`, `decideCycles` or `runDeadlines`.
- Searched all non-test `src/` for `listOccurrences`, `guardedCommit`, `recordUserPayment`: only the port declarations (`src/ports/host.ts:85,87,91`). No callers.
- No producer of `Observation`, `Claim`, `Decision`, `Overlay`, `Allocation`, `PaymentAttempt` or `PendingManualPayment` records exists outside tests and the store test suite (`src/testing/storeSuite.ts`). The engine emits `Change` objects; nothing in `src/` turns them into stored records.
- Slices named as later work: S4 "Engine II: time" (`H:952-966`) and S6 "Application layer" (`H:986-1010`).

---

## G1.1 (B, contract): `Claim.effectiveDate` and `Claim.dateMeaning`. PARTIAL

### Fields
| Field | Optionality | Values | Validator |
|---|---|---|---|
| `effectiveDate` | required | one civil date per claim | record schema, `src/records/records.ts:100-111` |
| `dateMeaning` | required | `payment`, `scheduled`, `statement`, `due`, `sent` | same; `S04:103` lists the same five |

The engine reads them through `ClaimView` (`src/engine/types.ts:39-42`). It does not check that a meaning suits a claim kind.

### What each meaning denotes (specified)
- `payment`: a date next to "payment date", "paid on" or "processed on" (`S02:229`).
- `sent`: the email's `Date` header, used when no payment date is labelled (`S02:229`). `S02:237` lets it stand in for a payment date only once the event is known to be a completed payment.
- `scheduled`, `due`: a date next to "scheduled for", "next payment" or "due"; never a payment date (`S02:229`).
- `statement`: a statement's date (`S02:237`).
- Each amount and date keeps the meaning of the label it came from (`S02:237`; extraction step `S02:119`).

### By claim kind
- **received:** `payment`, or `sent` as the fallback (`S02:229`).
- **failed, returned, cancelled:** no value of the enum names "the date the failure took effect". Yet the design requires that date: a tied payment is marked failed "with the date the failure took effect" (`S03:157`), overlays keep `failedOn` as that date (`S04:121`), and a return email that gives only its sent date is handled by that date (`S03:161`). The engine takes `claim.effectiveDate` as that date: `endedOn`/`failedOn` at `src/engine/decide.ts:394,403,412`.
- **An email stating both a payment date and a failure date:** **no document read says what a producer writes.** A claim holds one date. `S03:21` names three times per claim (took effect, sent, observed); sent and observed live on the observation (`records.ts:98`), so only one "took effect" date fits on the claim.

### What the code does with the meaning (built)
- `dateMeaning === 'payment'` on a failed or returned claim selects a different watch end (`correctionWatchEnd`) from other meanings (`src/engine/owner.ts:642`).
- A correction dated `sent` and later than the cycle's balance date is treated as date unknown (`decide.ts:507`).
- `namesScheduled` (`owner.ts:278-288`), with no schedule ID or confirmation number on both sides, requires `correction.effectiveDate === scheduled.effectiveDate`. So here a failure or cancellation claim's date is compared as if it were the payment's scheduled date.
- `namesReceived` (`owner.ts:293`) instead treats the correction date as following the receipt date.
- `statement`/`sent` supply the statement date (`src/engine/relate.ts:191`); `scheduled` marks a notice that states a schedule (`owner.ts:584`).
- Test fixtures default failed, returned and cancelled claims to `'payment'` (`src/engine/__tests__/fixturesA.ts`, `DEFAULT_DATE_MEANING`).

**Reach:** meanings by label: enumerated from `S02`. Code readers: enumerated by grep in `src/engine`. Producer rule for two dates and the meaning of a failure date: **unresolved**. No producer exists in `src/` (excluded by the searches in section 0).
**Contradiction/disconfirming:** the two name tests above read the same field as two different events (payment's date vs failure's date). `N` A31 text also speaks of a return "dated only by the date it was sent".
**Coverage:** `records.ts`, `types.ts`, `owner.ts`, `decide.ts`, `relate.ts`; `S01`, `S02` (parts), `S03` (large parts), `S04` (data model), grep of `S05`; `H`, `N` (parts).
**Surprise:** the five meanings include no correction date, although several rules depend on it.
**Would settle:** a ruling or parser contract that states, per correction kind, which date goes in `effectiveDate` and which `dateMeaning` it carries, including the two-date email.

---

## G1.2 (B, contract): what a `decide` call's host read must contain. PARTIAL

### The port
`listOccurrences({billIds, from, through}): Promise<HostBill[]>` (`src/ports/host.ts:85`). The declaration carries no statement of which occurrences come back. A host occurrence has state `open | settled | canceled` and an optional `replaces` lineage.

### Specified
- Host side: facts for those bills' cycles in the window, "closed ones and the next one included", each with a revision; last paid amount at any age and card target (`S06:48`). Missing `from` support in BillTap's reader is noted at `S07:333`.
- Watch read (`H:413-417`): from the earlier of (oldest payment still under watch) and (today − 35 days), through today + `cycleDays`.
- Watch read (`S07:340`): "from the oldest payment still under watch, at most 35 days back, through the bill's next cycle"; includes closed cycles and payments recorded under an earlier sender.
- Catch-up read (`S07:341`): back to BillTap's oldest open occurrence; every open cycle and every paid cycle inside the 90-day search.

**Contradiction:** `H:415-416` ("earlier of … and today − 35") always reaches **at least** 35 days back. `S07:340` reaches **at most** 35 days back. Specs win on behavior under the worker policy.

**Not stated anywhere read:** whether `canceled` occurrences must be in the answer; which date `from`/`through` filter on. Due date is implied: displacement is defined by absence "from a watch read that covers its due date" (`D` DD-09) and `displace.ts:57` compares the cycle's `dueDate` with the window.

### Which selectors take "previous/next/first/last" from the list (built, `src/engine/`)
| Selector | Location | Skips `canceled`? |
|---|---|---|
| `resolveStatement` (first due ≥ date; else latest before, past-due only) | `owner.ts:183-190` | no |
| `previousOccurrence`, `pastDueCycle` | `owner.ts:193-207` | no |
| `homeCycle` (latest opened, else earliest) | `owner.ts:254-259` | no |
| `windowOpens` (previous cycle's paid mark) | `relate.ts:80-97` | no |
| `nextWatchOccurrence` (next; none → mark + 35) | `relate.ts:114-126` | no |
| `receiptCycle` | `owner.ts:216-222` | yes |
| latest-cycle fallback in `assignReceipt` | `owner.ts:555` | yes |
| `isOpen`, hence `newPaymentCycle` | `relate.ts:73-78`, `owner.ts:262` | yes |
| statement's earlier-cycle loop | `decide.ts:1067` | yes |

`occurrencesInOrder` itself (`relate.ts:49-52`) filters nothing.

### Effect of a missing occurrence (observed)
- **P3:** a stored accepted payment on the October cycle, then a return naming it. With October in the read: `R6.failed.reopen` (cycle reopened). With only November in the read, October's `CycleState` still stored: `R6.open.alert`, cycle treated as open, no reopen; the attempt-status and allocation changes are the same.
- **P8:** a past-due statement. Previous occurrence in the read: `R6.open.alert` with a balance assertion. Without it: `R6.no_owner`, ignored, nothing written.

Neither case raises an error: the engine does not detect a short read.

**Reach:** selectors: enumerated (reads of the occurrence list in `owner.ts`, `relate.ts`, `decide.ts`, `combine.ts`, `displace.ts`). Effects: observed for two cases only. Canceled-inclusion rule and BillTap's actual behavior: **unresolved** (no caller, no adapter; reference not mounted).
**Coverage:** `ports/host.ts`, the engine files above, `S06`, `S07` (integration sections), `H` C4/C5 parts, `D` DD-09 and DD-31, `N` parts.
**Surprise:** the selectors disagree about canceled occurrences.
**Would settle:** a host contract sentence on canceled occurrences and the filter date, plus BillTap's reconstruction behavior.

---

## G1.3 (B, contract): `EngineState.reportedFailures`. PARTIAL (supplier named; source records not)

### Shape
`reportedFailures?: readonly {billId, claim: ClaimView, observationId}[]` (`src/engine/types.ts:67,70-75`). Optional; absent means none.

### Stated
The comment (`types.ts:61-66`): failures, returns and cancellations already read for the candidate bills, **verified**, that tied to no known payment; "earlier decisions' claims"; S6 supplies them while within 35 days of their effective date. `N:629-630` (A21) repeats "S6 supplies them".

### Built
- Producers: none in `src/`. Only tests construct it (`reviewCycle7`, `reviewCycle9`, `reviewCycle18`, `permute.ts`).
- Readers: see F1.
- **The 35-day limit is applied nowhere.** Neither reader filters by age (`owner.ts:308-314`, `decide.ts:348`).
- **P1 (observed):** a $100 receipt dated 2026-10-10 with number C1. With no reported failure: `R9.auto` (recorded). With a reported return C1 dated 2025-10-14, about 361 days earlier: `R9.ask`, relation "failed after", no changes. A scheduled notice with a reported cancellation dated 2025-10-01 for the same schedule: not current, `R8.notice`, no changes and no card. So whatever supplies the list decides the age limit entirely.

### Not stated
- Which stored records it is built from, and how "tied to no known payment" is read off them.
- What "today" or other reference the 35 days are counted to.
- `reportedFailures` has 0 hits in `H`, `D` and `context/`, 1 in `N`. S6's intent in `H:986-1010` does not list it.

**Candidate source records (derived, not stated):** `Claim` rows of kind failed/returned/cancelled (`records.ts:100-111`), with observation verdict verified. Two frictions: a `Claim` has no `billId` (only `interpretation.bindingId`, and optional `attemptId` that nothing writes); and `Decision.inputs.facts.link === 'none'` does not mean "no payment": `neutralFacts` also sets `'none'` when the owner is several or none (`decide.ts:299-320`).

**Reach:** supplier slice: stated. Producers in `src`: excluded by grep. Source records and reference date: **unresolved**.
**Coverage:** grep of `reportedFailures` over `src/`, `context/`, the four references; `types.ts`, `owner.ts`, `decide.ts`, `canonical.ts`, `replay.ts`, `records.ts`.
**Would settle:** a design passage naming the source record, the "tied to no payment" test and the age reference.

---

## G1.4 (A, path trace): a card answer, including `didnt_go_through`. PARTIAL (trail stops: `act` not implemented)

### Path
1. **Action type.** `CardAction` (`src/app/types.ts:20-40`); `didnt_go_through {payment?: PaymentId | EmailPaymentRef}` at `:37`. Both are string aliases, so the type does not tell which kind of payment was named. Entry point `act(card, action)` is declared in `EmailPaymentsCore` (`app/types.ts:188`).
2. **Card construction (built).** `decide.ts:718-733` (single owner), `:782-815` (several owners), `:1105-1110` (past due). Shapes in G3.2.
3. **`act` (specified only).** Order at `H:325-336`: (1) same action already answered → `already_applied`; (2) decision superseded → `stale`; (3) card stamps differ → re-decide, answer `stale`; (4) decide and commit. `N:24-27` assigns "what a card's answer does" to S6.
4. **Intended changes (specified).**
   - "It didn't go through" reopens the bill (`S01:55`), "as the user's decision" (`S03:162`).
   - "I did pay" resolves that claim only and is kept with it (`S03:162`; `Decision.userAssertion`, `S04:145`; result `resolved_by_user`, `S04:141`).
   - Which-payment card: nothing changes until answered (`S03:69`).
   - For a linked pair, a failure marks the email payment failed and writes a failed overlay on the user entry with the same date (`H:486`, stated for verified emails, not for answers).
5. **Commit (built).** The store kernel would check identities and raise revisions (`src/store/kernel.ts:204-207,419-425,492-500`). Nothing calls it with an answer.

### State changes
| Trigger | Before → after | Who observes |
|---|---|---|
| Card created by `decide` | none → card proposal | tests only |
| Answer through `act` | **not defined in code** | none |

### Which date tests would read what an answer writes (built readers)
An answer that marks something failed must give a date (`failedOn` or `endedOn`). **No document read says which date a user answer writes.** The readers of that date are: add-back against the statement balance, `failedOn/endedOn > asOf` (`combine.ts:153-158`); settled-intent test (`combine.ts:251-262`); `entryEnded` (`owner.ts:335`) into `failedRelation`, "receipt on or before the failure" vs "after" (`owner.ts:419-420`); balance date checks (`decide.ts:501-507`). A missing `endedOn` is read as "failed after" (`owner.ts:420`).

**Tests pinning it:** card shapes only (`decideCorrections.test.ts:124,244`; `decideStatements.test.ts:270,321`; `reviewCycle18.test.ts:2618,2654`). No test of an answer.
**Reach:** action type and cards: enumerated. Answer → stored changes: **unresolved** beyond the design lines above.
**Coverage:** `app/types.ts`, `decide.ts`, `state.ts`, `combine.ts`, `owner.ts`, `records.ts`; `S01`, `S03`, `S04`, `S07:232,270-272`; `H` C4/C7; `N`.
**Would settle:** a transition table for `act` per card shape, with the date each answer writes.

---

## G1.5 (B, contract): intended producers

| Item | Intended producer (specified) | Built writer in `src` |
|---|---|---|
| `Overlay.amountCents`, `.effectiveDate` | the email or the user's update (`S04:116-125`): the "Update" answer (`update_entry`, `S01:125`) and receipt confirmation | none. `put_overlay` only carries over values already on an overlay (`state.ts:202`) |
| `Allocation.mergedAt` | the DD-27 link commit in `reevaluate` (`H:480-485`; S6 per `N:24-27`) | none |
| attempt source `recorded` | the user's Record tap (`S03:167`) | none |
| attempt source `assumed` | assumed autopay, rule `RA.assumed`, slice S4 (`H:952-960`) | none: `decide.ts:734` `case 'autopay_assumed'` writes nothing |
| attempt source `manual` | `act(i_paid)` when BillTap shows $0 remaining but the combined view still owes (DD-46, `H:735-744`) | none |
| `CycleState.openRedacted`, `closedRedacted` | the "Delete email data" control only (`S04:32,196-197,220`), a FEAT-002 data control | none. Only moves and initial `false` (`state.ts:29-41,197`) |

**Reach:** enumerated from `S01`, `S03`, `S04`, `H`, `N`; built writers excluded by the searches in G2.1.
**Surprise:** the engine reads an overlay's `effectiveDate` as the entry's paid date (`paidOn`, `combine.ts:341`).

---

## G2.1: what each missing writer must record, and which date inputs it changes

Searches over non-test `src/`: `withdrawn|withdrawnBy|mergedAt|closedRedacted|openRedacted|'skipped'|PendingManualPayment|'manual'|'recorded'|didnt_go_through|did_pay|recordUserPayment|.put(`. Result: schemas, readers and the store kernel; no writer of these values. No current BillTap behavior was consulted (not mounted).

**Date inputs** referred to below:
- **W** window opening: a settled previous cycle with counted payments moves it to latest `paidOn` + 1 (`relate.ts:80-97`).
- **E** watch end of a paid mark: depends on the next cycle's W (`relate.ts:114-135`).
- **A** add-back against the statement date (`combine.ts:153-158`).
- **T** settled-intent test by date order (`combine.ts:251-262`).
- **O** open or not (`relate.ts:73-78`), which steers new-payment placement.

| Writer | Obliged to record (specified) | Date inputs changed (derived) |
|---|---|---|
| Undo / remove (`withdrawn`, `withdrawnBy`) | final lifecycle; counts for nothing, never added back, left out of `emailPayments`, read log keeps it (`H:196`); removes a confirming overlay (`H:486`, DD-30); decision recorded `rejected`, evidence kept, copies inherit (`S03:169`); Undo may demote the sender (`S03:167-168`) | W, E, O (payment leaves counted set); T reads `withdrawnPayments` dates (`combine.ts:308-310`); receipt matching tests `near(withdrawn)` (`owner.ts:458`) |
| DD-27 link (`mergedAt`) | `linkedPaymentId`, allocation `mergedAt`, a confirming overlay with the email's evidence; differing amount or date raises a card instead (`H:480-485`) | the pair counts once through the user's entry (`combine.ts:212-216`), so its date is the entry's: W, E, A |
| `skip` answer (`closedBy: 'skipped'`) | cycle "closed as skipped by the user" (`S03:150`); a `CycleState` with due date must be written (`context/CONTRACTS.md:153-155`) | O; a skipped cycle holds no payment, so takes no receipt through `receiptCycle` (`owner.ts:209-222`) |
| Delete email data (`closedRedacted`, `openRedacted.paymentsToCheck`) | closed cycles kept with details removed; reopened cycles keep only the user's payments to check, no email amount or date (`S04:196-197,220`) | closed with `details_removed`, totals 0 (`combine.ts:141-144,364`); O |
| Overlay amount/date (`update_entry`, confirmation) | the user's or email's amount and date, on this phone only; BillTap's payment unchanged (`S04:116-125`) | W, E, A, T (corrected date is the one counted) |
| `PendingManualPayment` (`i_paid`) | saved with `operationId` in the decision commit, then `recordUserPayment` outside it, resumed until done (`S07:254,359`); `amountSource`, `countedEmailPayments`, `settlementIntent`, `expectedFingerprint`, `paidOn` = today in home zone (`H:719-734`); never folded into earlier email payments (`H:745-752`) | a new BillTap entry dated `paidOn`: W, E, T |
| `manual` attempt | DD-46: amount at most combined remaining, no BillTap write, never linked; Disconnect keeps, Delete email data removes (`H:735-744`). Schema also requires `bindingRevision` and an allocation is needed to count | W, E, O |
| Card answers | see G1.4 and G3.2 | A, T and the "before/after failure" test, via the failure date, **which no document states** |
| `recordUserPayment` adapter | BillTap adapter procedure DD-39 (`H:594` onward), a later host obligation; idempotent on `operationId` (`S07` host table) | as `i_paid` |

**Reach:** writer obligations enumerated from specs and design; date effects derived from readers, not executed.
**Surprise:** an `Overlay` change raises its bill only, not its occurrence; the store says S6 must add it (`src/store/effects.ts:119-122`).

---

## G2.2: who writes persisted decision data, and who reads it

### Assigned writer
- The application layer, S6: it applies proposals through `guardedCommit` (`H:986-992`); IDs, content digests and identities are S6's (`N:24-27`); `ingestEvidence` is the evidence seam (`H:628` onward).
- The engine (S3, built) produces `DecisionInputs` on each proposal (`decide.ts:601`; `types.ts:254`).
- `Decision.rulesVersion` is required by the schema (`records.ts:147`; `H:200`; `S04:134`). **No passage read says who supplies it or what value.** `rulesVersion` appears in `ep-ref` only at `H:200` and `H:202`.
- Calendar version and every computed deadline must be stored with each decision (`context/CONTRACTS.md:81-82`; `H:216-222`).

### Built against specified
`H:216-222` lists the inputs to store. The built `{version: 2, facts, context}` holds calendar closure lists but **no calendar version string, no deadlines** (time rules are S4), and no completed-check ID, coverage gaps, switches or stamp age in days (freshness is `{sequence, fresh}`).
**Contradiction:** `N:435` and `N:483` say version 1; the code writes and accepts only 2 (`types.ts:254`, `replay.ts:33,79`).

### Readers of a stored decision
Built: identity/digest check (`kernel.ts:204-207`); commit identity check (`kernel.ts:419-425`); money-changing results raise the occurrence (`effects.ts:132-137`); guard against removing a `CycleState` a money decision names (`kernel.ts:429-438`); `decodeDecisionInputs`/`replay` (`replay.ts:26,78`; exported at `engine/index.ts:27`; no non-test caller).
Specified: `act` steps 1-2 (`H:325-330`); re-decision eligibility compares the stored input digest (`H:418-425`); read log `decisionOutcome` (`H:709`); replay checks; `reportedFailures` is described as earlier decisions' claims.

**Reach:** writer assignment stated; `rulesVersion` supplier **absent** from the documents (grep). Readers enumerated.

---

## G2.3: supply of `reportedFailures`. PARTIAL

1. **Source records:** not stated (see G1.3). The difficulty the mission names is real: a verified correction that ties to no one payment writes no payment or cycle change.
   - **P5 (enumerated over `OUTCOME_RULES`**, verified, inbox, bound, current revision; kinds failed/returned/cancelled): link none with one or early owner: open cycle → `R6.open.alert`; closed → `R6.failed.reconcile` (failed/returned) or `R6.not_contradicted` (cancelled). Link or owner several → `R6.several`. Probation → `R5.review`. No owner → `R6.no_owner`. Of these, only the alert proposes record changes (ending a hold if the cycle has one); `linkedCorrectionChanges` returns nothing unless the link is `one` (`decide.ts:418` onward).
   - So the traces left are the `Claim`, the `Observation`, the `Decision` and any card.
2. **The 35 days:** the comment measures from the claim's **effective date** (`types.ts:63-64`). The other end (today? the receipt's date?) is not stated, and no code applies it.
3. **Lifetime of the candidates:** observations, claims and decisions are deleted by both Disconnect and Delete email data (`S04:216`).

**Disconfirming check:** `resolveReceived` applies its own date bounds only on the amount route; the confirmation-number route has none (`owner.ts:474-480`). `decide.ts:348` has none on any route.
**Related design change:** `N:665-668` (A23) replaced a flat 35 days with the watch-period rule for failures matched to receipts in the same email. The amount route for reported failures uses the watch period or 5 days after (`owner.ts:474-480`), not the 35 days in `N:639-641`.
**Would settle:** as G1.3.

---

## G2.4 (C, assumption): can a history hold an allocation on a cycle with no cycle record?

**In the engine alone: yes. Committed through the store kernel: no.**
- The `allocate` change pushes an allocation without creating a `CycleState` (`state.ts:124`); a record is created only when a cycle field is updated (`state.ts:34,75`).
- **P4 (observed):** a receipt decided with `cycles: []` leaves one allocation and no cycle record; `displace` on that state returns no proposals and no moves, because it iterates cycles only (`displace.ts:56`).
- **P4 (observed):** `MemoryEmailStore.transact` writing an allocation without a `CycleState` throws "a write raises occurrence …, which has no CycleState (S2 choice 9)" (`kernel.ts:492-500`; allocation raises its occurrence at `effects.ts:115-117`).
- A `CycleState` cannot be removed while an allocation names it (`kernel.ts:429-438`).
- The duty to write the cycle record with or before what belongs to it is placed on S3 and S6 (`context/CONTRACTS.md:153-155`). No application code exists to do it.

**Reach:** observed for the engine and memory store; derived for any future store that uses this kernel. A writer that bypasses the kernel is outside this.
**Surprise:** `displace` also skips cycles due before today or outside the read window (`displace.ts:57`).

---

## G3.1: failures "tied to no known payment", per the design

| Question | Answer |
|---|---|
| Which proposal outcomes count | **Not stated.** `N:629-630` says only "failures read earlier that tied to no payment". The code comment adds "verified" (`types.ts:62`), which would leave out unverified Review claims; `N` A21 does not say "verified". |
| What is stored for each | **Not stated.** No dedicated record. Claim and Decision records exist in the model (`H:195,200`). |
| For how long | Only the code comment: within 35 days of the effective date (`types.ts:63-64`). No passage in `H`, `D`, `N` or `context/` states it. Deletion by data controls: `S04:216`. |
| Which later operations must read it | `N:623-647` (A21): receipts tie to a reported failure as to a failed payment; "still current" for notices also reads them. A22 (`N:648-658`) and A23 (`N:659` onward) change matching but add no other reader. |

Outcomes the engine can give such a claim are listed under G2.3 (P5).

**Reach:** enumerated by grep and reading of `H`, `D`, `N`, `D-014.md`, `context/`. Stated absence.

---

## G3.2: what `act` must change, per card shape

Actions available: `which_payment_failed` → `didnt_go_through`, `reject`. `failure_unverified` → `didnt_go_through`, `did_pay`. `past_due_after_payments` → `didnt_go_through`, `will_pay`. No card of these kinds offers `pick`, and `pick` carries only an occurrence, not a bill (`app/types.ts:28`).

| Card shape (built) | `didnt_go_through` | `did_pay` | `reject` |
|---|---|---|---|
| which-payment, one owner, lists payments/attempts (`decide.ts:718-724`) | mark "that payment" (`S07:271`); bill reopens (`S01:55`). Date written: not stated | n/a | "None of these" (`S03:69`, `S07:271`). What changes: not stated |
| which-payment, one owner, **lists none** (P2: skipped cycle) | **not stated** | n/a | not stated |
| which-payment, **several owners**: `options` of bill/cycle, no payments (`decide.ts:782-815`; P2) | **not stated** | n/a | not stated |
| unverified, one owner, lists payment(s) (`decide.ts:726-733`) | reopens the cycle as the user's decision (`S03:162`); which payment, when several: not stated | resolve that claim only; keep the assertion with it (`S03:162`, `S04:145`) | n/a |
| unverified, lists none (P2) | **not stated** | as above | n/a |
| unverified, several owners (P2) | **not stated** (no bill or cycle can be chosen by the answer) | stated only for "that claim" | n/a |
| past-due, lists none (`decide.ts:1105-1110`) | "One didn't go through" (`S07:272`); **which payment: not stated** | n/a | n/a |
| payment to check after Delete email data | `S07:270` maps the two buttons | "I did pay" clears the flag; "It didn't go through" marks that payment failed (`S04:32`; `S01:150`) | n/a. The card kind `reopened_after_delete` has no producer in `src` |

Also: a which-payment card lists the user's entries only when no attempt is tied (`decide.ts:722`), and otherwise accepted email payments (`acceptedOn`, `:757`). A past-due claim whose date cannot be placed yields a which-payment card (rule `R6.past_due.date_unknown`).

**Reach:** shapes enumerated from the card builders, three observed (P2). Transitions: enumerated from `S01`, `S03`, `S04`, `S07`, `H`, `N`; blank cells are stated absences.

---

## F1 (C, assumption): who supplies `reportedFailures` and `observation.sentAt`

**Exists differently from a supplier: both are declared and read; neither is supplied by any code.**

### `reportedFailures`
- Producers: **none** outside tests. Search: `grep -rn reportedFailures src/`.
- Readers and carriers: `decide.ts:74` (copied into state), `:348` (scheduled "still current"); `owner.ts:308-314`, used at `:474`; `canonical.ts:98,120` (sorting); `replay.ts:72` (shape check).
- Named supplier: S6 (`types.ts:63`, `N:630`). S6 is not built.

### `observation.sentAt`
- The record requires it: `records.ts:98`. Engine input takes it as optional: `types.ts:94`.
- Producers of observations: **none** (one fixture in `testing/storeSuite.ts:1408`).
- Readers: `decide.ts:175-192,1143`; `replay.ts:42,53-55`; `owner.ts:98,133,585`.
- Carried onto attempts as `noticeSentAt`: `decide.ts:964` (reschedule), `:983` (create); applied at `state.ts:94,102`. `attach_evidence` (`state.ts:106-115`) does not update it.
- Named supplier: S6 "supplies the observation's" (`N:655`), which "owes both times". The value would enter through `ingestEvidence` (`H:628` onward); its production producer is FEAT-002's pipeline (`D` DD-07).

**P6 (observed):** $100 notice sent Oct 1 (recorded); a restating $100 notice sent Oct 3 (kept as evidence; `noticeSentAt` stays Oct 1); then an $80 notice sent Oct 2 → the payment is rescheduled to **$80**. **P6b:** same three, arriving Oct 1, Oct 2 ($80), Oct 3 ($100) → **$100**. The result depends on arrival order.

**Reach:** excluded by search for producers; readers enumerated; the order effect observed.

---

## F2 (C, assumption): where `manual` attempts and `PendingManualPayment` are created

**Neither is created anywhere in `src`.** Both exist as schema (`records.ts:112-118,127-134`) and readers. Searches: `source: 'manual'`, `'manual'`, `PendingManualPayment`, `pending:`, `.put(`, `recordUserPayment`, over non-test `src/`. Designed creators: `act(i_paid)` (`S07:254`; `H:735-744`).

### Readers
| Record | Location | Effect |
|---|---|---|
| `manual` attempt | `combine.ts:218-219` | never paired with a BillTap entry by the same-payment test |
| `manual` attempt (generic attempt reads) | `owner.ts` `resolveReceived` (`:387`), `resolveScheduled`, `resolveCorrection` (`:624-625`), credit matching | seen as a known payment, with or without an allocation |
| `manual` attempt with allocation | `combine.ts` cycle facts, then `holdsPayment`, `acceptedOn`, confirmation checks, combined view | counted |
| `PendingManualPayment` | `combine.ts:381-384` (only `state: 'recorded'` with `result.paymentId`) | gives `manualPayments {paymentId, notLinkableTo}` |
| `PendingManualPayment` | `decide.ts:73`, `canonical.ts:119`, `replay.ts` state shape | passed, sorted, checked |
| `PendingManualPayment` | `store/effects.ts:128-131`, `kernel.ts:429-438` | raises bill and occurrence; blocks cycle removal |

**Claim matching** never reads pending records directly. Their one effect is through `heldByBilltap` (`combine.ts:203-216`), so through pairing, open state, windows and watch ends.
A `saving` payment affects no engine computation. Once BillTap records it, it should arrive as a user entry in the host read (derived).

**Reach:** creation excluded by search; readers enumerated by grep of the field names and attempt-list reads.

---

## Found while tracing (cross-mission)

1. No age limit on reported failures in the engine (P1; G1.3).
2. A short host read changes outcomes silently (P3, P8; G1.2).
3. Notice results depend on arrival order after a restating notice (P6, P6b; F1). `S03:21` says arrival order never decides what happened to the money.
4. **P7 (observed):** `correctionFor` takes the last overlay's amount. State is sorted by overlay ID **as text**, so `…:10` sorts before `…:9`: a failed overlay `…:9` with $9.00 and a confirmed `…:10` with $10.00 gave $9.00 (`combine.ts:49-59`, `canonical.ts`). Nothing states which order "latest" means.
5. `facts.link: 'none'` covers both "no payment" and "several or no owner" (`decide.ts:299-320`).
6. Stored decision inputs lack fields `H:216-222` lists, and the version differs from `N` (G2.2).
7. `H:415-416` and `S07:340` disagree on how far back the watch read reaches (G1.2).
8. The reported-failure comment requires "verified"; the design note does not (G3.1).

## Partial missions

| Mission | Missing | Searches tried | What would settle it |
|---|---|---|---|
| G1.1 | producer rule for failure date and two-date emails | `S01-S05`, `H`, `N` for date meaning, effective date, failure date | ruling or parser contract |
| G1.2 | canceled occurrences; filter date | `S06`, `S07`, `H`, `D`, port | host contract; BillTap behavior |
| G1.3 / G2.3 | source records; age reference | grep of `reportedFailures`, "35 days" over references and `context/` | design passage |
| G1.4 | `act` path and dates written | `src/app`, grep of action names, `S01`, `S03`, `S04`, `S07`, `H` | `act` transition table, or S6 code |
