# Research report: how a cycle's balance is worked (FEAT-001-S3, missions M01–M23)

**Revision read:** `9a63d7dda8f396226254044be333b8acb185de43` (`/home/claude/ep-c12`, `src/` and `context/`).
Governing copies in `/home/claude/ep-ref` were read as authority, never as evidence of behaviour.

## How to read this

- Paths without a prefix are under `/home/claude/ep-c12/`. `E/` = `src/engine/`, `T/` = `src/engine/__tests__/`, `S/` = `context/specs/BillTap-Email-Payment-Detection/`.
- **[read]** = established from source. **[run]** = also reproduced on a disposable copy (`/tmp/r260`). **[test]** = an existing test pins it.
- **Specified** (a spec or design says it), **built** (the code at this revision does it), **available** (a consumer can reach it) are kept apart. Nothing in the engine is available to an app: there is no `src/index.ts`, no non-test file imports `E/`, and the app interface `EmailPaymentsCore` is declarations only (`src/app/types.ts`).
- Baseline on the copy: `npx jest` 35 suites / 1432 tests passed; `npm run typecheck` passed; `npm run check` "ok (78 source files)".
- A **cycle** is one bill's occurrence, keyed by `OccurrenceKey`. Money is integer cents; dates are `YYYY-MM-DD` strings compared as text.

### Objects a reader needs

| Object | What it is | Where |
| --- | --- | --- |
| `HostOccurrence` / `HostBill` | BillTap's read of a bill's cycle and its bill (supplied to the engine) | `src/ports/host.ts:6-56` |
| `CycleState` | Stored email-side state of one cycle: statement date, expected amount, minimum due, settled amount, closure, balance assertion, redactions, hold times, revisions | `src/records/records.ts:184-202` |
| `PaymentAttempt`, `Allocation` | An email-read payment and its placement on a cycle | `records.ts:112-126` |
| `Overlay` | The email side's confirmation or failure of a user's BillTap payment | `records.ts:119-122` |
| `EngineState` | What a decision is taken on: bindings, host read, cycles, attempts, allocations, overlays, pending, reported failures | `E/types.ts:50-70` |
| `Change` | The engine's write instructions; `applyChanges` applies them to an `EngineState` | `E/types.ts:111-212`, `E/state.ts:50-228` |
| `CombinedCycle` | The computed "what is paid and owed" for one cycle. Never stored | `E/types.ts:308-322` |

---

# Group 1

## M01 — Derivation of `CombinedCycle` (contract, assumption). Reach: **enumerated**

**Where and on what.** `combineFacts(hostOccurrence, cycleFacts)` at `E/combine.ts:97-182`. `cycleFacts(key, state)` (`combine.ts:282-386`) builds the second argument from stored records; `combinedOf(key, state)` (`combine.ts:389-393`) is the engine's wrapper and returns `undefined` when the host read lacks the key. It is computed fresh on each call: no cache, no stored copy. [read]

**Fields** (`types.ts:308-322`; all required, none optional):

| Field | Meaning as built | Built at |
| --- | --- | --- |
| `owedCents` | expected amount if any, else host `owedCents`; `0` if closed. **Not** the balance assertion | `combine.ts:173`, `143` |
| `remainingCents` | by basis, below; floored at 0; no upper cap | `combine.ts:148-170` |
| `settled` | `remainingCents === 0 && flaggedPayments.length === 0`; `true` whenever closed | `combine.ts:143`, `175` |
| `countedPayments[]` `{side, id, amountCents, paidOn}` | BillTap rows not failed and not flagged, then accepted email rows not held by BillTap | `combine.ts:125-135` |
| `flaggedPayments[]` | BillTap payment IDs listed in `openRedacted.paymentsToCheck` | `combine.ts:136` |
| `notYetScheduledCents` | `max(0, remaining − scheduled)`; `0` if closed | `combine.ts:143`, `178` |
| `totalsCents` | sum of counted payments; `0` if closed with `details_removed` | `combine.ts:144`, `179` |
| `basis` | `'closed' \| 'balance' \| 'expected' \| 'billtap'` | `combine.ts:141-170` |

**Ordered branches for the starting amount** [read; each run]:

1. `closed` present → owed 0, remaining 0, settled true (flagged payments are still listed) (`combine.ts:141-146`). `closed` is `details_removed` if `closedRedacted`, else `closedBy` (`combine.ts:364-365`). `closedAsOf` is not passed in.
2. else `balanceAssertion` present → `max(0, assertion + addBack − after)` (`combine.ts:150-161`).
   - `after` = counted payments (both sides) with `paidOn > asOf`.
   - `addBack` = amounts of (a) failed BillTap payments with `paidOn <= asOf < failedOn`, plus (b) non-accepted **unlinked** email payments with `paidOn <= asOf < endedOn`. A null failure date adds nothing.
3. else an expected amount (`settledAmount` takes precedence over `expected`, `combine.ts:353-360`) → `max(0, expected − sum(all counted))`, **no date filter** (`combine.ts:162-165`).
4. else `max(0, billtapSide − sum(counted email))` (`combine.ts:167-170`). `billtapSide` (`combine.ts:237-266`):
   - host `reconciled` → `min(owedCents, remainingCents + amounts of BillTap rows that no longer count or were reduced)` (243-249). This is the **only** place `host.remainingCents` is read.
   - else `0` if some counting, unchanged, `intent: 'settled'` payment has nothing dated on or before it failed, reduced, withdrawn or waiting to be placed (251-263);
   - else `max(0, owedCents − counted BillTap)` (264-265).

**No double count of an email payment BillTap already holds** (`combine.ts:203-234`): an accepted email payment with `linkedTo` is held whether or not that entry is listed (211-216); an unlinked, non-manual one is held when an unchanged, counting BillTap payment of **equal amount within 5 days** exists (not excluded by `notLinkableTo`), greedily by date then ID. Held email rows are dropped from `countedPayments`.

**Overpayment:** floored at 0; no credit carries to another cycle; `totalsCents` keeps the full sum. [run: expected 3000, paid 5000 → remaining 0, totals 5000]

**Results by state** [run; host `owedCents` 10000 unless said]:

| State of the cycle | owed | remaining | settled | basis |
| --- | --- | --- | --- | --- |
| No amount known (host owed 0, unset bill) | 0 | 0 | **true** | billtap |
| Nothing on record | 10000 | 10000 | false | billtap |
| Balance assertion 0 | 10000 | 0 | true | balance |
| Balance assertion 2000 | **10000** | 2000 | false | balance |
| Expected 7000 and balance 2000 | 7000 | 2000 | false | balance |
| `closedBy` any value | 0 | 0 | true | closed |
| Closed and a flagged payment | 0 | 0 | true (flag listed) | closed |
| Flagged `settled` payment (owed 500, host remaining 0) | 500 | 500 | false | billtap |
| `closedRedacted: true` | 0 | 0 | true, totals 0 | closed |
| `openRedacted` with empty list | — no effect | | | |
| Only `statementDate` and `minimumDue` | — no effect | | | |
| Host `state: 'canceled'` (even host remaining 0) | 10000 | 10000 | false | billtap |
| Host `state: 'settled'`, remaining 10000, not reconciled | 10000 | 10000 | false | billtap |

**Never read by the computation:** `cs.minimumDue`, `cs.statementDate`, `cs.closedAsOf`, `host.state`, `bill.amount.kind`, `bill.status`.

**Contradictions / checks.** Spec 07 combined-view step 4 words the no-expected case as `owedCents − adjustmentCents` (`S/07-BillTap-App-Integration.md:366-385`); the code has no `adjustmentCents` and follows DD-38/DD-45 (`/home/claude/ep-ref/04_DECISIONS.md:150,174`).

**Coverage:** `combine.ts` whole; `types.ts`; grep `combinedOf|combineFacts|combineCycle|CombinedCycle` over `src/`; tests `T/combined.test.ts` (S-40–S-59, S-65, S-66), `T/decideCombined.test.ts`.

**Surprises:** `remainingCents` can exceed `owedCents`; `owedCents` ignores the balance assertion; a cycle with host amount 0 is "settled"; a canceled occurrence still computes as owing.

## M02 — Which payments count, and date comparisons (contract, assumption). Reach: **enumerated**

### Counted / flagged / left out

| Payment state | Counted? | Note | Where |
| --- | --- | --- | --- |
| BillTap payment, no overlay | yes | | `combine.ts:104-130` |
| BillTap, overlay `confirmed` | yes, at overlay's corrected amount/date if any | | `combine.ts:49-59,105-116` |
| BillTap, any overlay `failed` (failed wins over later ones) | no | add-back candidate | `combine.ts:62-72,117` |
| BillTap, linked email pair `failed`/`cancelled` | no | fails with its pair | `combine.ts:100-103,117` |
| BillTap ID in `openRedacted.paymentsToCheck` | no; listed in `flaggedPayments`; cycle cannot be settled unless closed | | `combine.ts:119,125,136,175` |
| Email, `lifecycle accepted`, live allocation | yes, unless held by BillTap | amount = the allocation's | `combine.ts:301-331,129` |
| Email, `accepted`, **merged** allocation | counted only if the attempt has `linkedPaymentId` (then held, so dropped) | | `combine.ts:319-320` |
| Email, `accepted`, **reversed** allocation | left out | | `combine.ts:320` |
| Email, **suspended** allocation | left out of its own cycle; shown as `needsPlacing` on other host-`open` cycles of the bill | | `combine.ts:303,370-380` |
| Email `failed`/`cancelled` | one row on the cycle whose allocation last held it (never counted; add-back candidate) | | `combine.ts:297-331`, `allocation.ts:23-45` |
| Email `withdrawn` | only in `withdrawnPayments` | | `combine.ts:308-310` |
| Email `scheduled` | not a payment; live allocations add to `scheduled` | | `combine.ts:311-315` |
| `source: 'scheduled'` with non-scheduled lifecycle | no row | | `combine.ts:316` |
| Source / trust (`reported`, `recorded`, `assumed`, `manual`) | **no effect on counting**; `manual` is only excluded from pairing | | `combine.ts:219` |

Trust is applied before a record exists, in the rules, not in the arithmetic.

### Every payment-date versus statement/notice/balance/closure-date comparison in `E/`

| Site | Compares | Operator | Tolerance | Missing date |
| --- | --- | --- | --- | --- |
| `combine.ts:155` | failed BillTap `paidOn`, `failedOn` vs `asOf` | `paidOn <= asOf && failedOn > asOf` | none | `failedOn` null → no add-back |
| `combine.ts:157-158` | ended unlinked email `paidOn`, `endedOn` vs `asOf` | same | none | null → no add-back |
| `combine.ts:159` | counted `paidOn` vs `asOf` | `>` (same day is inside the balance) | none | — |
| `combine.ts:258-260` | ended/withdrawn/needs-placing dates vs a `settled` payment's original date | `<=` | none | — |
| `decide.ts:522` | correction's date vs balance date, only when the date is a send date | `dateMeaning === 'sent' && effectiveDate > asOf` → date unknown | none | no `asOf` → known |
| `decide.ts:523` | linked correction on a statement closure with no `closedAsOf` | — | — | date unknown |
| `decide.ts:552` | counted `paidOn` vs past-due statement date | `>` | none | undated → `after = 0` |
| `decide.ts:482` | claim date vs `balanceRestsOn` | `<` (equal is **not** older) | none | undated claim is older when something is rested on |
| `decide.ts:1048` | statement date vs stored `statementDate` | `<` | none | undated is older if one is stored |
| `decide.ts:1064-1066` | equal date (and figure) / assertion older | `===`, `<` | none | undated: never "same", never "replace" |
| `decide.ts:766` | assertion date vs `closedAsOf` | `<` | none | `closedAsOf ?? ''` |
| `decide.ts:1028` | `closedAsOf` vs new zero's date | `<` | none | no `closedAsOf` → not lifted |
| `decide.ts:1088` | earlier cycle `dueDate` vs statement date (else own due date) | `>=` skips | none | falls back to own due |
| `decide.ts:1097` | `restsOn` vs statement date | `<` | none | — |
| `relate.ts:90` | window opening = day after latest counted payment of the previous settled cycle | max | +1 day | — |
| `owner.ts:253-254,273` | occurrence due date vs claim date (statement owner, past-due cycle) | `>=`, `<` | none | — |
| `owner.ts:286` | `windowOpens <= date <= due + 5` | inclusive | +5 days | — |
| `owner.ts:426` | receipt vs user entry: equal amount and `|Δ| <= 5` days | inclusive | 5 days | — |

Other date tests in `E/` concern scheduling, notices, corrections' relations and displacement (`owner.ts:352,401,482,490,551,659,662,699,716,727,789,805`; `relate.ts:82,172,174`; `decide.ts:585`; `displace.ts:60`), not balance arithmetic.

`statementDateOf(claim)` (`relate.ts:198-200`): returns `effectiveDate` iff `dateMeaning` is `'statement'` or `'sent'`; `undefined` for any other meaning (`due` included). Callers: `decide.ts:535` (past-due facts), `1043` (statement), `1122` (past-due changes).

**A payment that took effect, then failed/returned/canceled** [run; balance 2000 as of D, a $50.00 email payment]: paid on/before D and ended **after** D → added back (7000); ended **on** D → not added (2000); ended before D → not added. Paid after D → it is simply no longer subtracted. With no assertion, a failed payment just stops counting. A **linked** ended email payment is not added back from the email side; the BillTap side carries it (`combine.ts:157`, `100-103`).

**Bounds.** No limit on payments, allocations or statements per cycle, no cost test or budget, was found (`E/`, `scripts/check.mjs`, `context/CONTRACTS.md`, `src/testing`). `cycleFacts` scans all attempts and allocations per call; `combinedOf` is called repeatedly and nothing is memoised. **Unresolved:** whether a bound is required anywhere outside what was read.

**Tests.** `T/combined.test.ts:37-84` (CYC-41), `134-178` (dated before/on/after), `223-277` (failed and flagged), `388-413`; `T/reviewCycle18.test.ts:2087` (reopened zero keeps add-back). No test was found for `failedOn` null.

**Coverage:** grep of date operators over `E/*.ts`; `allocation.ts`, `combine.ts`, `decide.ts`, `relate.ts`, `owner.ts`, `displace.ts`.

## M03 — Every reader of `CombinedCycle` and derived values (path trace, joint consistency). Reach: **enumerated**

Search: `grep -rnE "combinedOf|combineFacts|combineCycle|CombinedCycle" src` — **no production reader outside `E/`**. Re-exports: `E/index.ts:5` (type), `:22` (`combineCycle, combineFacts, cycleFacts, …`). `combineCycle` (`combine.ts:269-271`) has no non-test caller. No `src/app` contract mentions `CombinedCycle`.

| Reader | Field(s) | Branches | State it reads | Outcome controlled | Tests |
| --- | --- | --- | --- | --- | --- |
| `relate.ts:73-77` `isOpen` | `settled` | canceled → false; `undefined` or settled → false; else true | caller's | open-cycle choice and every `isOpen` caller below | `T/matching.test.ts`; review cycle tests |
| `relate.ts:87-93` `windowOpens` | `settled`, `countedPayments[].paidOn` | only when the cycle has **no** `statementDate`; previous settled **with** counted payments delays opening. Settled with none (closed, or zero amount) does not | caller's | which cycle a receipt/notice belongs to | owner tests |
| `relate.ts:247,252-254` `matchAmount` | `remainingCents` | statement-backed or fixed/unset bill: `undefined` → 0; `equal` needs `>0`; `<` → below; else above (**remaining 0 → any positive amount is "above"**) | caller's | Auto vs Ask and card kind; hold money | `T/matching.test.ts:172-236` (S-61) |
| `decide.ts:346` | `isOpen` | new receipt placed on a non-open cycle → `uncertain` (Ask) | pre-unit | receipt outcome | `T/decideOutcomes.test.ts` |
| `owner.ts:317,332,449,620` | `isOpen` | later cycle for a near-payment receipt; new payment's "oldest open cycle"; confirm checks; assignment | pre-unit | owner and `early` | `T/decideOwners.test.ts` |
| `decide.ts:501-505` `isClosed` | `settled` | `closedBy` set **or** settled | pre-unit | `cycle: 'closed'\|'open'` for corrections and past due | `T/decideCorrections.test.ts` |
| `decide.ts:517-518` | `settled` | `covered` vs `uncovered` | **hypothetical after-state** (correction applied, statement closure lifted) | reopen vs correct | same |
| `decide.ts:540,547,555` | `countedPayments` | `paymentsHeld`; `after` sum | pre-unit | past-due rules | `T/decideStatements.test.ts` |
| `decide.ts:1023-1024` | `remainingCents === 0` | close vs record zero balance only; `undefined` → not zero | hypothetical | `set_closure` | S-14, S-15, S-32 |
| `decide.ts:1090-1101` | `settled`, `countedPayments.length` | settled earlier cycle: maybe zero assertion; else card or closure; `undefined` → skip | **pre-claim** state (not including this statement's own-cycle changes) | earlier-cycle changes and cards | `T/decideStatements.test.ts:193+`, review cycles |
| `decide.ts:775` `acceptedOn` | `cycleFacts(...).emailPayments` | accepted only | pre-unit | card's offered attempts | corrections tests |
| `decide.ts:390-400` `heldPaymentsOn`/`pairOf` | `emailHeldByBilltap` | partner or none | per caller | which entry a correction also fails | S-44 |
| `decide.ts:526` `entryEnded` | facts overlays/emails | ended or not | pre-unit | `R6.already_ended` | corrections tests |
| `owner.ts:293,302,429` | `cycleFacts` | holds a payment; live entries; other accepted | pre-unit | receipt owner and relation | owner tests |
| `owner.ts:736-739` | `emailHeldByBilltap` over every occurrence | | pre-unit | what a correction can name | corrections tests |

`remainingCents`/`settled` combinations with their own branch: `settled` true; `settled` false with remaining > 0; `settled` false with remaining **0** (flagged payment) is possible and has no branch of its own — `matchAmount` then reads "above", `isOpen` reads open. `undefined` combined: `isOpen` false, `matchAmount` remaining 0, statement loop skips.

**Before or after the current claim's changes:** all read the state the unit is decided in (earlier units' changes included, this unit's not), except `decide.ts:517-518` and `1023-1024`, which read hypothetical after-states.

**Outside the engine** the only related reader is the store, which does **not** use `CombinedCycle`: "open cycle" there is `closedBy === undefined` (`src/store/kernel.ts:478-483`).

## M04 — Other places that decide owed/paid without those fields (second deciders). Reach: **enumerated** for `E/` and `src/store`; test models listed

| Decider | Inputs | Differs from `cycleFacts` → `combineFacts`? Concrete state | Controls |
| --- | --- | --- | --- |
| `decide.ts:544-555` past-due `contradicts` | notice amount, counted payments dated after | **Yes.** Never compares with remaining or balance: $100 owed, nothing paid, past due $1 → contradicts, although $100 is still remaining [run] | alert/reopen |
| `decide.ts:501-505` `isClosed` | `closedBy` or `settled` | Yes: `closedRedacted` without `closedBy` is closed via `settled` only | correction/past-due branch |
| `decide.ts:445-447,453-488` statement closure / balance date | `closedBy`, `closedAsOf`, assertion, `statementDate` | treats a statement closure as a $0.00 balance; the arithmetic treats it as closed (0, no add-back) until it is unclosed | staleness, coverage |
| `owner.ts:292-303` `holdsPayment`, `liveEntries` | host entries, ended overlays/pairs, accepted rows | Yes: a flagged entry, or one intent-`settled`, counts as "holding a payment" though the view may not count it | receipt owner |
| `owner.ts:419-431` `heldPayment` | entries' amounts and dates | own same-payment test (equal amount, ±5 days, per entry, no one-to-one pairing) vs greedy one-to-one pairing in `heldByBilltap` | receipt relation |
| `decide.ts:842-851` `variableSettlement` | `expected`, `settledAmount`, `balanceAssertion`; host `owedCents` | looks only at stored fields: a closed or `closedBy` cycle is not excluded here | writes `settledAmount` |
| `relate.ts:249-251` statement-backed test | stored fields | — | matching mode |
| `relate.ts:264-270` `usualRange` | range or `lastPaid` | not an owed figure | matching |
| `store/kernel.ts:478-483` | `closedBy === undefined` | **Yes:** a cycle settled by payments or a zero balance is "open" to the store; a `closedRedacted` one with no `closedBy` is too | which cycle revisions are raised |
| `displace.ts:45-49` `holdsEmailState` | presence of fields/live allocations | not an amount | move/suspend |
| `relate.ts:74`, `owner.ts:286,627`, `decide.ts:1088`, `displace.ts:83`, `combine.ts:370` | `host.state` | only `canceled`/`open` are read; `settled` is not | eligibility |

**Test-side models** (not production): `T/reviewCycle18.test.ts:3304-3310` sets host `remainingCents = max(0, owed − payments)`; `3519+` an independent oracle for S-79 orderings; `2034-2037` computes figures with `combineFacts(cycleFacts)` itself; `T/fixturesA.ts:40-57` defaults `remainingCents` to 0 when `state: 'settled'` else `owedCents`; `T/oracle.ts` recomputes outcomes from facts only and never cycle figures.

**Coverage:** grep of `owedCents|remainingCents|intent|lastPaid|closedBy|balanceAssertion|expected|minimumDue|state ===` over `E/`, `src/store`, `src/records`.

## M05 — Host rows: amounts, kinds, payments, listed occurrences (contract, assumption). Reach: **enumerated**

**Fields** (`src/ports/host.ts:6-56`, all required unless `?`):

- Occurrence: `key`; `fingerprint`; `dueDate`; `owedCents` ("user's planned amount, else the bill amount"); `remainingCents` ("BillTap's own"); `reconciled`; `uncertain`; `state 'open'|'settled'|'canceled'`; `deferred`; `cancelling`; `payments[] {paymentId, amountCents, paidOn, intent}`; `blockedBy`; `userPaymentCeilingCents|null`; `replaces?`.
- Bill: `billId`, `billName`, `status`, `captureComplete`, `amount {kind 'fixed'|'varies'|'unset', rangeCents?}`, `cardTarget?`, `lastPaid|null`, `recurrence`, `debt|null`, `occurrences[]`.

**A varying bill** is `amount.kind: 'varies'`, optionally with the user's `rangeCents`; each occurrence still carries one `owedCents`.

**Readers of `amount.kind`:** `relate.ts:251` (`fixed`/`unset` → compare with remaining; `varies` without statement-backed state → range logic) and `decide.ts:844` (only `varies` can be settled at the paid amount). Nothing else. `fixed` and `unset` are treated identically.

**Readers of `owedCents`:** `combine.ts:173` (reported owed), `249` (cap), `265` (basis), `decide.ts:851` (`replacedCents`). **None depends on `amount.kind`.**

**Completeness of `payments[]` and `occurrences[]`.**
- Types: nothing says the lists are complete.
- Spec: `remainingCents` is defined from "the payments below" (`S/07:~310-320`, the `HostBill` block); the two read windows are described at `S/07:338-341` (Watch: from the oldest payment under watch, at most 35 days back, through the next cycle; Catch-up: every open cycle back to the oldest, and paid cycles within 90 days). So **not every occurrence of a bill is listed**. Design copy: `/home/claude/ep-ref/08_HANDOFF.md:554-575` (the port shape).
- Code takes the lists as given. Nothing checks `remainingCents` against `payments`. A missing occurrence: `combinedOf` → `undefined` (`isOpen` false); `cycleStateOrNew` **throws** `no occurrence … in the host read` if a change targets it and no `CycleState` exists (`state.ts:34-47`). A missing payment entry: its overlays are filtered away (`combine.ts:333-335`) and it adds nothing.
- A past due dated after no listed earlier occurrence has no owner (`owner.ts:271-275`): [run] dated before the first listed occurrence's due date → `R6.no_owner`.
- What a missing entry *means* (deleted, never existed, outside the window) is not distinguished anywhere.

**Producers.** No production producer: no `BillTapEmailHost` implementation or fake host exists in `src/` (spec `S/07:484` specifies `createFakeHost()`; **not built**). Producers are test builders: `T/fixturesA.ts:40-96`, `T/fixturesB.ts` (`occurrence`, `hostBill`, `world`), `src/records`/`src/testing` store fixtures carry no host rows of this shape that reach the engine.

**Spec vs code:** `S/07` lists `state: 'open'|'paid'|'deferred'|'cancelling'`, `adjustmentCents`, `pendingPayment`; the built port has DD-38's shape.

**Coverage:** `src/ports/host.ts`; grep `amount.kind|owedCents|remainingCents|listOccurrences|replaces` over `src/`, `context/`, `S/07`.

## M06 — Links between email payments and user entries (joint consistency, outcome writers). Reach: **enumerated**

**Writers of `linkedPaymentId`:** only the `set_attempt_status` change (`state.ts:121`), emitted by `correctionChanges` (`decide.ts:402-422`) — that is, **only when a failure/return/cancellation is applied**, with the partner from `pairOf` (stored link, else the derived pairing). **No remover** anywhere. No writer of `Allocation.mergedAt` in the engine.

**Specified, not built:** DD-27's linking transition (same-payment test passes → set link, set `mergedAt`, write confirming overlay; `08_HANDOFF.md:482-485`), removal of the confirming overlay on Undo/remove of the email side, and "when the user's entry disappears from BillTap, the email payment's merge ends and it counts again" (`08_HANDOFF.md:489-490`, test list `:1036-1037`).

**Non-stored pairing rules** (all different):
1. `heldByBilltap` (`combine.ts:203-234`): stored links first; then greedy one-to-one, equal amount, ±5 days, unchanged counting entry, not `manual`, not in `notLinkable` (from recorded pending payments, `combine.ts:381-384`).
2. `heldPayment` (`owner.ts:419-431`): any live entry that the receipt does **not** match blocks it; no one-to-one.
3. `pairOf` (`decide.ts:396-400`): stored link, else rule 1.

**Which wins:** a stored link, unconditionally, while the email payment is `accepted`.

**Results with a stored link** [run; host owed 10000, email payment $50 linked to `pay-1`]:

| Linked entry | Cycle of the email payment | Other |
| --- | --- | --- |
| listed, same occurrence, unchanged | counted once (the entry); remaining 5000 | |
| **listed nowhere** | **nothing counted; remaining 10000** | the payment counts on no cycle |
| listed on another occurrence | remaining 10000 | that cycle counts the entry: 5000 |
| listed, amount now 100 | counts 100 (the email's 5000 ignored) | |
| email payment `failed` | entry counts nothing; remaining 10000 | |

Unlinked: same amount 2 days apart → counted once; 6 days apart → **counted twice**.

**Readers:** totals and matching via `combineFacts`; corrections via `pairOf` and `resolveCorrection` (`owner.ts:696-781`, paired entries include linked IDs and `emailHeldByBilltap` over every occurrence); cards via `paymentCard` (`decide.ts:625-657`: adds the linked entry's ID and every listed occurrence holding it); displacement and moves re-key allocations but never touch links (`displace.ts:72-80`); replay carries the attempt as stored; app contract `EmailCycleView.emailPayments[].linkedTo?` (`src/app/types.ts`, declared only).

**What the engine can tell apart** for a linked entry it does not see: nothing. Deleted, on an unsupplied occurrence, and never existed all look the same (no lookup of the ID other than in the listed occurrences).

**Tests:** S-44 (`T/combined.test.ts:223-248`), `T/reviewCycle18.test.ts` C18 pairing cases, `T/decideCorrections.test.ts`. No test was found for a linked entry that is listed nowhere.

**Coverage:** grep `linkedPaymentId|linkedTo|mergedAt|notLinkable|countedEmailPayments` over `src/`.

---

# Group 2

## M07 — Every write of stored balance, expected amount, minimum due and their dates (outcome writers, joint consistency). Reach: **enumerated** (engine and store)

Stored money/date fields of `CycleState` (`src/records/records.ts:184-202`): `statementDate`, `expected {amountCents, basis, decisionId}`, `minimumDue {amountCents, decisionId}`, `settledAmount {amountCents, basis 'user'|'assumed_from_range', decisionId, replacedCents}`, `balanceAssertion {amountCents, statementDate, decisionId}`, `closedBy`, `closedAsOf`. `decisionId` is written `null` by the engine (`state.ts:141,148,151,156`). No non-engine production code writes these fields (grep over `src/`: only `records.ts` declares them and test support writes fixtures).

### Writers (change kind → producer)

| Write | Producer and precondition | Companions written | Existing value |
| --- | --- | --- | --- |
| `statementDate` | `apply_statement`, from a verified statement whose date is a statement or sent date (`decide.ts:1043-1044`); the change is **omitted** when a stored date is newer (`1047-1048,1058`) | none required | replaced by equal/newer; undated counts as older if one is stored |
| `expected` | `apply_statement` when `sets` (qualifying locator/template amount, plain text agrees, not uncertain, fresh stamp for template bindings) and a chosen amount exists and the statement is not older than anything the balance rests on (`decide.ts:1035-1057`) | basis; **deletes `settledAmount`** (`state.ts:147-150`) | replaced by equal/newer/undated-when-nothing-rested-on; other source (user settled amount, assumed) deleted |
| `minimumDue` | same change, only beside an `expected`, and only a qualifying minimum (`decide.ts:1056`) | — | replaced only when the new statement has one; **never cleared** (`state.ts:151`) |
| `balanceAssertion` | (a) statement, amount > 0, not the same figure, and (lifting a `nothing_due` closure or replacing an **older** assertion) (`decide.ts:1064-1072`); (b) $0 statement via `zeroStatementChanges` (`1016-1030`); (c) $0 past due over earlier cycles (`1098`, `1111`); (d) any dated past due that alerts or reopens (`1123`); (e) reopening a statement-closed cycle: zero as of `closedAsOf` (`761-771`) | `statementDate` of the assertion (required, type `civilDate`) | (a) only older; (d) **replaces whatever is there** that is not newer than the past due, same date included |
| `settledAmount` | `set_settled_amount`, only from Auto on a `varies` bill with no expected/settled/assertion and an in-range amount with the whole-bill setting (`decide.ts:842-851`, `895`, `873`) | `basis: 'assumed_from_range'`, `replacedCents` = host owed | written only when absent. **No engine writer of basis `'user'`** |
| `closedBy`/`closedAsOf` | `set_closure` (statement zero paths) | `asOf` = statement date when dated; deletes `closedAsOf` when not | overwrites any `closedBy`, including `skipped` |
| clear closure | `clear_closure`: statement lifting `nothing_due` (`1068-1069`); newer zero lifting an older statement closure (`1028-1029`); reopen past due (`1124`); `unclose` for reopen corrections (`761-771,1140`) | deletes both | — |
| move | `move_cycle_state` (`state.ts:186-201`), from `displace` with `replaces` | all moved fields | field-wise, see M10 |
| redaction, reset, "skip", user amounts | **not built** (no producer of `openRedacted`, `closedRedacted: true`, `closedBy: 'skipped'`, `settledAmount.basis 'user'`). Specified: `S/07:259-281` (answers), `S/07:472` (Delete email data) | | |

Payments, corrections and receipts do not write balance, expected or minimum (except (e) and `variableSettlement`).

### "Older/newer/same/undated" [run; first statement $100.00 dated Oct 5]

See the table in M13.

### What readers assume about origin

| Reader | Companions read | Behaviour when absent / from another source |
| --- | --- | --- |
| balance basis (`combine.ts:150-161`) | assertion amount + its own date | assumes payments dated on or before that date are inside the amount, whichever writer set it (statement, zero, past due, unclose) |
| expected basis (`combine.ts:162-165`) | amount only | **no date**; all counted payments subtracted |
| closure (`combine.ts:141-146`) | `closedBy`/`closedRedacted` | `closedAsOf` ignored |
| `balanceAsOf`/`balanceRestsOn` (`decide.ts:453-474`) | assertion date, statement closure's `closedAsOf`, `statementDate` | takes the latest of the three |
| `matchAmount` (`relate.ts:249-251`) | presence of expected/settled/assertion | treats any as "statement-backed", including an assumed settled amount or a past-due assertion |
| `askCard` (`decide.ts:954`) | `minimumDue.amountCents` | read **without** any date or the statement that carried it |
| `windowOpens` (`relate.ts:81-82`) | `statementDate` only | falls back to lead time |
| `undatedStatementClosure` (`decide.ts:496-499`) | `closedBy` without `closedAsOf` | correction → reconcile |

**Fields can come from different statements.** `statementDate`, `expected`, `minimumDue` and `balanceAssertion` are set independently: a newer statement with no qualifying amount moves `statementDate` only; a newer statement without a minimum keeps the older `minimumDue` (read at `decide.ts:954`); a same-date different statement replaces `expected` but not the assertion [run: expected 8000, assertion still 2000, remaining 2000]; a past due changes the assertion but not `expected` or `statementDate`.

**Built vs specified.** Spec definition of the assertion: `S/03-Decisions-and-scheduling.md:19,161`. Record list `S/04-Data-privacy-and-compliance.md:185-204` documents `cycleId` and omits `statementDate`, `expected`, `minimumDue`, `closedAsOf`, `displacedAt`, revisions.

## M08 — Shape of `CycleState` and every place that lists its fields (contract). Reach: **enumerated**

**Shape** (`records.ts:184-202`). Required: `occurrence`, `billId`, `dueDate` (civil date), `closedRedacted` (bool), `cycleRevision`, `planRevision` (int), `planDigest` (string, `''` on a new row). Optional (absent = `undefined`; no `null` for any top-level field): `statementDate`, `expected`, `minimumDue`, `settledAmount`, `closedBy` (`nothing_due|settled_per_statement|skipped`), `closedAsOf`, `balanceAssertion`, `openRedacted {paymentsToCheck[]}`, `holdEndsAt`, `backupReminderAt`, `displacedAt`. Only nested `decisionId` is nullable. The schema refuses unknown fields and missing required ones and treats `undefined` as absent (`src/records/schema.ts:130-147`).

**Collections:** only `openRedacted.paymentsToCheck`; the engine sorts it (`canonical.ts:22-26`) and **keeps duplicates** (`textOrder` sorts, no de-duplication, `canonical.ts:16`). It is used as a set (`includes`, `combine.ts:119`).

| Place | Fields it names | A field it does not name |
| --- | --- | --- |
| schema `records.ts:184-202` | all 18 | rejected on encode/decode |
| `state.ts:39-43` new row | occurrence, billId, dueDate, closedRedacted, revisions, digest | absent |
| `state.ts:28-31` `MOVED_FIELDS` | statementDate, expected, minimumDue, settledAmount, closedBy, closedAsOf, balanceAssertion, closedRedacted, openRedacted, holdEndsAt, backupReminderAt | **stays on the old row** (includes `displacedAt`, revisions, billId, dueDate). `satisfies readonly (keyof CycleState)[]` does not force completeness: a new field would be silently not moved |
| `state.ts:58-82,144-200` appliers | per change kind | copied through by spread |
| `displace.ts:45-49` `holdsEmailState` | statementDate, minimumDue, expected, settledAmount, balanceAssertion, closedBy, holdEndsAt, backupReminderAt (+live allocations) | not counted: **`closedRedacted`, `openRedacted`**, `closedAsOf`, `displacedAt`, although its comment says "every field a move carries" (`displace.ts:41-43`) |
| `combine.ts:350-365` `cycleFacts` | openRedacted.paymentsToCheck, cycleRevision, settledAmount, expected, balanceAssertion, closedRedacted, closedBy | **not surfaced**: statementDate, minimumDue, closedAsOf, holds, displacedAt |
| `canonical.ts:22-26` | paymentsToCheck order; sorts rows by occurrence | carried by spread |
| `store/effects.ts:35,43` | `MANAGED_FIELDS` cycleRevision/planRevision/planDigest; `BOOKKEEPING` dueDate | a changed unnamed field counts as a real change (raises revisions) |
| `store/kernel.ts:303-343,459-502` | revision floors, finalizer restrictions, open-cycle test `closedBy` | — |

**Equality / "nothing changed":** store drops an identical write by canonical JSON compare over all fields (`kernel.ts:441-453`); `effects.ts` `changedFields` compares per field with `JSON.stringify`; `decide.ts:1151` compares whole canonical states with `stableStringify` (all fields); `applyChanges` has no "unchanged" test (it rewrites the row even for an identical value).

**Documentation:** `S/04:185-204` (partial and differently named, see M07); design notes section 9 and A16/A30 (authority copy); `context/CONTRACTS.md` names `CycleState` only for keys and obligations (lines ~104-160), with no field table. No test compares code with the document. Codec tests: `src/records/__tests__/codec.test.ts`, `src/store/__tests__/kernel.test.ts`, `src/testing/storeSuite.ts`.

## M09 — `Change` union and its application (contract, other deciders). Reach: **enumerated**

Union at `E/types.ts:111-212`; applied by `applyChanges` (`E/state.ts:50-228`), which canonicalises input and output and never mutates the input. Changes that read or write a cycle:

| Kind | Payload (optional `?`) | Writes | Leaves alone / notes | Producer |
| --- | --- | --- | --- | --- |
| `apply_statement` | occurrence, `statementDate?`, `expected?`, `minimumDueCents?` | each only if present; expected deletes `settledAmount` | everything else; an entirely empty change still creates the row | `decide.ts:1039-1058` |
| `set_balance_assertion` | occurrence, amount, statementDate | replaces assertion | | `768, 1021, 1071, 1098, 1123` |
| `set_closure` | occurrence, closedBy (`nothing_due|settled_per_statement`), `asOf?` | sets; deletes `closedAsOf` if no asOf | | `1019` |
| `clear_closure` | occurrence | deletes `closedBy`, `closedAsOf` | | `764,1022,1069,1124` |
| `set_settled_amount` | occurrence, amount, basis, replacedCents | replaces | | `851` |
| `set_hold` | occurrence, attempt, scheduledOn | **nothing** (`state.ts:172-174`) | hold instants are a later slice's | `decide.ts:1008,995` |
| `end_hold` | occurrence | deletes hold instants only if a row has one | **no row created** | `565-568`, `displace.ts:92,112` |
| `set_displaced` | occurrence, at | `displacedAt` | never cleared | `displace.ts` |
| `move_cycle_state` | from, to, at | see M10; no-op if no `from` row | | `displace.ts:77` |

Other kinds (attempts, allocations, overlay, binding) do not write `CycleState` (`state.ts:86-138,202-222`). `applyChanges` throws `no occurrence … in the host read` if it must create a row for an unlisted key (`state.ts:34-47`).

**No-op changes are emitted:** the same statement processed again emits `apply_statement` again with identical values [run]; `attach_evidence` with an already-present observation changes nothing; `end_hold` is guarded at the producer (`decide.ts:565-568`) and applier. A repeated past due re-emits the same `set_balance_assertion` [run].

**Exhaustiveness:** the `switch` in `state.ts:84-224` has no `default` and no `never` guard. [run] Removing the `end_hold` case, or adding a new union member with no case, **still passes `npm run typecheck`**. Removing `end_hold` fails 3 engine tests (displace S-62, S-76, S-81); a new unhandled kind would fail nothing until a test relies on it. No other switch, map, table or schema enumerates `Change['kind']` (`ChangeKind`, `types.ts:214`, is used by tests' `expectChangeKinds`).

**An outside writer.** `state.ts:1-3` comment: S6 "maps the same changes to record writes"; design notes section 16 the same (authority copy, line 377). **Not built.** What holds the two together today: nothing executable. `context/CONTRACTS.md:~152-158` lists obligations on S3/S6 (row written with its due date before anything that names the cycle; bill and occurrence on money decisions); the store enforces some (`kernel.ts:429-437`, `498-500`).

**Exact result for a fresh cycle and one statement** ($80.00 with minimum $25.00) [run]:
changes `[apply_statement{statementDate, expected{8000,'statement'}, minimumDueCents:2500}, update_binding{statementSeen:true}]`; row `{occurrence, billId, dueDate, closedRedacted:false, cycleRevision:0, planRevision:0, planDigest:'', statementDate, expected{8000,'statement',decisionId:null}, minimumDue{2500,decisionId:null}}`. **No `balanceAssertion`.** Tests comparing whole: `T/decideStatements.test.ts:88-139` (S-14 compares changes strictly and whole stored records at `119-125`).

## M10 — Life of a cycle record (container lifecycle, holders). Reach: **enumerated** (engine, store)

| Transition | Trigger | Fields |
| --- | --- | --- |
| absent | no email state | combined view uses host only; `cycleRevision` reads 0 (`combine.ts:351`) |
| created | first cycle-writing change (`state.ts:74-82`); store obliges it before dependants (CONTRACTS) | `state.ts:39-43` |
| populated | changes above | |
| moved | `displace`: key missing from the watch read, due today or later, inside the window, bill not deleted/canceled, not already displaced, a successor's `replaces` names it, and (email state or any allocation) (`displace.ts:57-80`) | reallocate **every** allocation, then `move_cycle_state` |
| displaced (no successor) | has email state (`displace.ts:70-114`) | live allocations suspended, `end_hold`, `displacedAt`; other fields **kept**, counted nowhere; one picker card per payment (`82-107`), or plain marking if none (`108-113`) |
| joined (target already has state) | move | **source wins per field where defined; target keeps its own where source is undefined** (`state.ts:189-194`); source row emptied, `closedRedacted=false`, `displacedAt=at` (`195-199`) |
| redacted | **not built** (no producer) | |
| removed | store only; refused while records name it (`kernel.ts:429-437`) | revision floors kept (`kernel.ts:459-474`) |
| recreated | store write of an absent row with a floor (`kernel.ts:303-310`) | revisions restored, digest `''`, other fields from the write |

[run] Merge: source `statementDate`, `expected`, `holdEndsAt` overwrite; target keeps its `settledAmount`, `closedBy: 'skipped'`, `minimumDue`, older `displacedAt`; **source `closedRedacted: false` overwrites a target's `true`**; the target's surviving `settledAmount` then overrides the moved `expected` in the combined view (`combine.ts:353-360`). Because order is "field by field", a target assertion newer than the source's is overwritten if the source has one. [run] `from === to` in a `move_cycle_state` empties the row (no producer does this: `displace.ts:110-113` uses `end_hold`/`set_displaced` for same-key).

**`holdsEmailState`** (`displace.ts:45-49`): single caller `displace.ts:70`. Consequence of false: skipped entirely unless a successor exists and there are allocations. A row holding only `openRedacted`/`closedRedacted` with no successor is not marked displaced.

**After evidence, sender binding or connection is removed:** no engine or store path removes email-read figures from a `CycleState`; `expected`, `minimumDue`, `balanceAssertion`, `closedBy` stay until a data control (not built) removes or redacts them. Specified: `S/07:472` (Delete email data keeps only payments to check; closed cycles become `details_removed`); `T/combined.test.ts:180-221` (S-43) asserts equal figures before/after Disconnect on hand-built state.

Tests: `T/displace.test.ts` (S-62, S-63, S-64).

## M11 — Cycle rows inside stored decisions; replay (contract, already-issued state). Reach: **enumerated**; production population **unresolved**

**Kept:** `DecisionInputs {version: 2, facts, context}` (`types.ts:256-285`; `decide.ts:618`, `1148-1176`). `context.state` is the canonical **pre-unit** state including **every supplied cycle row** (not only the placed cycle); `context.selectionState` the owner-selection state if different. Rows are plain `CycleState` objects. The record field is untyped `json` (`records.ts:151`; `schema.ts:175`). `Decision.inputs` has no writer yet (the application layer is not built).

**Decoder** `decodeDecisionInputs` (`replay.ts:77-87`): exact keys for envelope and context; `version === 2`; `facts` domain check; state = the arrays exist (`replay.ts:66-71`). **Cycle rows are not validated.** [run] It accepts rows with an extra field, a mistyped `statementDate`, a missing `closedRedacted`, a string, or `{}` (replay still returns `statement/R7.statement`); a `null` row decodes and replay then throws `Cannot read properties of null (reading 'openRedacted')`. `decodeDecisionInputs` has no non-test caller.

**Versions:** `replayProposal` throws for any `version !== 2` (`replay.ts:32-33`). S3 design notes section 8 says `version: 1` (authority copy); code is 2. Nothing migrates.

**Replay reproduces** `outcome`, `ruleId`, `facts` (`replay.ts:26-29`; `replayProposal` recomputes the whole proposal but is not exported from the index). It recomputes from `context` plus the stored verdict; nothing else is consulted (bank calendar is rebuilt from `context.calendar`; a set-aside reason is replaced by `'replayed'`, `replay.ts:40`). It does **not** compare stored changes, effects or cards. Because the arithmetic runs again on stored rows, a change in how `combineFacts` or a rule reads a row changes what replay returns for old inputs; nothing detects it except a caller comparing.

**Stores holding records:** `context/MODULE.md:58` records the owner's statement that this repository has saved no payment-decision records outside tests (2026-12-07), saying nothing about the earlier BillTap implementation. *Observed:* none. *Producible:* any `CycleState` shape from M07 and M10.

Tests: `T/reviewCycle18.test.ts:829,1384-1386`; `expectReplays` after every fixture run (`T/fixturesA.ts`).

## M12 — App-facing contracts carrying cycle amounts and paid state (contract, assumption). Reach: **enumerated**

`src/app/types.ts` is **declarations only** (header lines 1-3); **no implementation** of `EmailPaymentsCore` (`183-196`) exists. Built consumer of any of them: only `combineCycle` (`combine.ts:269-271`), which takes `EmailDerived<EmailCycleView>` and reads it as `EmailCycleFacts` (ignores `card`, `link`, `undoUntil`, `decisionRef`, `pendingUserPayment`); it has no non-test caller.

- **`EmailCycleView`** (`67-103`): `emailPayments[] {ref, card, amountCents, paidOn, source, status, endedOn|null, undoUntil|null, link|null, linkedTo?}`; `overlays[] {paymentId, status, amountCents?, paidOn?, failedOn?, link}`; `toCheck[]`; `expected? {amountCents, basis, decisionRef, link}`; `balanceAsOf? {amountCents, asOf, decisionRef, link}`; `closed? {reason, link}` (no date); `scheduled? {amountCents, on}`; `pendingUserPayment?`; `revision`; `needsPlacing?[]` (with card); `manualPayments?[]`; `withdrawnPayments?[]`. **No remaining, owed or settled field; no statement date, minimum due.**
  - Producer (built): `cycleFacts` makes the arithmetic subset only; `T/fixturesB.ts:135-150` `toView` is the only constructor of a full view and builds it field by field (spreads `expected`, `balanceAsOf`, `closed`, rows).
- **Engine value behind each field** (`cycleFacts`): `emailPayments` from allocations + attempts (`combine.ts:301-332`); `overlays` from `state.overlays` for listed entries (`333-344`); `toCheck` from `openRedacted` (`350`); `revision` from `cycleRevision` (`351`); `expected` from `settledAmount` else `expected` (`353-360`, a `'user'` basis becomes `whole_bill`); `balanceAsOf` from the assertion (`361-363`); `closed` (`364-365`); `scheduled` (`366`); `withdrawnPayments` (`367`); `needsPlacing` (`370-379`); `manualPayments` from recorded pending payments (`381-384`).
- **Hand constructors of the facts:** `T/displace.test.ts:197`, `T/reviewCycle5.test.ts:62`, `T/reviewCycle10.test.ts:43`, `T/combined.test.ts` (S-40 onwards).
- **`CombinedCycle`** is not part of `app/types`; an app would import it from the engine (`E/index.ts:5`).
- **`Card`** (`44-56`): `amountCents?`, `paidOn?`, `verified`, `wording {reasonCode, params}`; stored `Card` record keeps none of amount/date (`records.ts:153-158`).
- **`ReminderPlan`** (`113-117`): `hold {backupAt, scheduledCents}`. **`EmailBillStatus`** (`105-111`): cards. **`EmailMonitoringEvent`** (`131-139`): no amounts.

**Specs:** `S/07:172-247` interfaces (its view has no `manual` source, `linkedTo`, `needsPlacing`, `manualPayments`, `withdrawnPayments`); `S/07:370-381` `readCombinedBills` computes the combined rules from `cycleViews`; `S/07:446-457` screen → field table (amount owed and paid state read `readCombinedBills`; "Scheduled" lines read `cycleViews().scheduled`).

**Who may add fields:** authority copy `08_HANDOFF.md:680` ("changes are additive") and `:845` (C7 "additive only"); port shapes may be extended "only by ruling" (`:777`, `:843`). The code has no versioning marker on these types.

---

# Group 3

All [run] results use one bill with cycles **O1** (due Oct 15) and **O2** (due Nov 15), host `owedCents` $100.00 per cycle unless said, a verified locator amount, and one `decide` call per email with its changes applied before the next.

## M13 — A statement claim to changes, effects and cards (path trace). Reach: **enumerated** (branches), **derived** (combinations)

**Path.** Own cycle = first listed occurrence with due date ≥ the claim's date (`owner.ts:250-257`; canceled and settled ones included). A statement on an event whose past due owns it, dated after that cycle's due date, gets no owner (`decide.ts:583-586`). Facts: `statementFacts` (`decide.ts:378-388`): amount `qualifying`/`qualifying_zero` (locator, or template matching the binding's digest), `generic`, or `none`. Rules: `R7.unverified`, `R7.ambiguous`, `R7.no_owner`, `R7.statement` (`rules.ts:148-151`). Changes: `statementChanges` (`decide.ts:1032-1115`).

1. Chosen amount (`relate.ts:208-214`): target `minimum_due` → minimum, else statement balance/due; target `statement_balance` → statement balance, else due; no target → statement balance, due, minimum.
2. `sets` (`1035-1036`), then `expected` (+ minimum) only if not older than what the balance rests on (`1052-1057`).
3. `apply_statement` pushed unless its statement date is older than the stored one (`1058`).
4. amount > 0 and not the same figure: lift `nothing_due`; write assertion only if lifting or replacing an **older** assertion (`1066-1072`).
5. `update_binding` if first statement (`1074`).
6. amount = 0: `zeroStatementChanges(…, 'nothing_due')` (`1075-1076`, `1016-1030`): undated → `set_closure` without date; dated → if the cycle would owe nothing with a $0 assertion: `set_closure(asOf)` (+ zero assertion only when replacing an older one); else zero assertion only, lifting an older statement closure.
7. Past due $0.00 from the Auto template's locator, fresh, certain, text agrees (`1079-1082`; **does not require `sets`**): each earlier, non-canceled cycle with due date before the statement date (else own due date) (`1087-1112`).

**Past due on the same statement** is a separate claim and unit. [run: one email, past due $20 and statement $120, same date → statement applied on O2, past-due alert on O1.] A past due above $0 and the statement concern different cycles (`S/02:201`).

**Effects:** none, ever, from a statement. **Cards:** only `earlier_open`, one per qualifying earlier cycle.

### First statement $100.00 dated Oct 5, then a second [run]

| Second statement | Changes to O1 | Result |
| --- | --- | --- |
| newer (Oct 8) $80 | expected 8000, date | expected 8000 |
| older $80 | **no changes** | unchanged |
| same date $80 | expected replaced | 8000 |
| dated only by due date $80 | none | unchanged |
| newer $100 | date moves | |
| older $100 | none | |
| newer $0 | `apply_statement(0)`, `set_closure nothing_due asOf` | closed |
| older $0 | none | |
| same date $0 | closes | |
| undated $0 | none | |
| same email again | `apply_statement` again, identical row | |
| newer, no amount | `statementDate` only | |

**With other state** [run]:

| State | Result |
| --- | --- |
| $30 paid Oct 2, 5 or 7, then statement $100 dated Oct 5 | remaining 7000 in **all three** (expected basis ignores dates) |
| $30 paid earlier, $0 statement | closes |
| $0 dated only by a due date, fresh cycle | closes `nothing_due` with no `closedAsOf` |
| closed `skipped`, $100 | stays closed; expected written |
| closed `skipped`, $0 (dated or due-only) | `closedBy` **overwritten** to `nothing_due` |
| `closedRedacted`, $0 | adds `closedBy`; stays `details_removed` |
| user `settledAmount` 5000, $100 | settled amount **deleted**; remaining 5000 → 10000 |
| closed `skipped` or `settled_per_statement` with an older assertion, newer $100 | assertion replaced by 10000 while **closure stays**; remaining 0 |

**After a past due set an assertion** ($20 on Oct 1, expected $20) [run]: newer $80 → expected 8000 and assertion 8000; same date $80 → expected 8000, assertion stays 2000; newer $0 → zero assertion and closure; newer generic or no amount → date only. After a past due dated Oct 20, a statement dated Oct 10 writes only `statementDate`.

**Varies vs fixed:** no branch in `statementChanges` reads `amount.kind`; `cardTarget` and statement-backed matching differ.

**Tests:** `T/decideStatements.test.ts:16-362` (S-12, S-14, S-15, S-28, S-32, S-36), review cycle tests, `T/reviewCycle18.test.ts:2151-2394` (S-76).

## M14 — Past due to outcome (path trace, joint consistency). Reach: **enumerated**

**Which cycle.** `resolveStatement` picks the first occurrence due ≥ date, else the latest before (`owner.ts:250-257`), then `pastDueCycle`: that one if due **before** the claim date, else the previous one (`owner.ts:271-275`; `decide.ts:686-690`). No previous listed → no owner → `R6.no_owner` [run].

**Facts** (`pastDueFacts`, `decide.ts:532-557`): `amount` (missing → 0); `dateKnown` = statement or sent date; `cycle` = closed if `closedBy` or settled; `paymentsHeld` = any counted payment; `contradicts`:
- false with no cycle;
- false if dated and **older** than `balanceRestsOn` (the latest of the cycle's `statementDate`, assertion date, statement-closure date) (`544-548`);
- else `amount > sum(counted payments dated after the statement date)` (undated: after = 0).

**`contradicts` never compares the notice with owed, remaining, the stored balance, or an earlier notice's amount.**

**Rules in order** (`rules.ts:117-146`), after the general ones (trust, probation, no owner):

| Rule | Condition | Outcome / reason | Changes (`decide.ts:1117-1135`) | Effect | Card |
| --- | --- | --- | --- | --- | --- |
| `R6.past_due.date_unknown` | undated, contradicts, closed or payments held | reconcile / date_unknown | none | `payment_needs_review` medium | `which_payment_failed` (`didnt_go_through`, `reject`) |
| `R6.past_due.reopen` | closed and contradicts | reopen / past_due_after_payments | assertion (if dated); `clear_closure` if `closedBy`; `end_hold` | `payment_reopened` high | `past_due_after_payments` (`didnt_go_through`, `will_pay`), high |
| `R6.open.alert` | open and contradicts | alert / payment_failed_open | assertion (if dated); `end_hold` | `payment_failed` high | none |
| `R6.not_contradicted` | otherwise | ignore / not_contradicted | none | none | none |

A past due that is unverified or on probation is handled by earlier rules (review/ignore).

**What is kept of the notice:** only `balanceAssertion {amount, date}` on alert/reopen when dated; nothing on ignore, reconcile or undated (apart from the stored decision's inputs). Readers: the combined view and `balanceRestsOn`.

**[run]:**

| Situation | Result |
| --- | --- |
| $100 owed, nothing paid, past due $1 | alert; assertion $1; **remaining $1.00** |
| nothing paid, past due $200 | remaining $200.00 (above owed) |
| expected $30, past due $100 | remaining $100.00, owed reported $30.00 |
| assertion $30 dated Oct 18: older (Oct 17), any amount | not_contradicted |
| same date Oct 18, larger or smaller | alert, **replaces** the assertion |
| newer, smaller $10 | remaining $10.00 |
| newer, equal | alert again |
| newer, $0.00 | not_contradicted |
| undated, larger | alert with **no changes**, `payment_failed` high effect still emitted |
| $30 paid after the statement date, past due $30 | not_contradicted |
| past due $30.01 | alert, remaining $0.01 |
| payment dated on the statement date, past due $1 | contradicts |
| closed by payment, later-dated past due | reopen, card, effect |
| closed `nothing_due` Oct 1, later past due | reopen; assertion; closure cleared |
| closed `skipped` | reopen clears the skip |
| `closedRedacted` | outcome reopen with card and effect, **but remaining stays 0, closed** (`closedRedacted` is never cleared: `state.ts:166-171`, `combine.ts:364`) |

**Spec comparison.** `S/03:67` (Reopen: past due above $0 for a closed cycle "on a statement dated after its payments took effect"), `:160` (counts "only against payments that took effect before the statement's date"), `:161` (the assertion), `:64-67`; `S/02:196` ($0.00 masks the phrase), `:201`. The spec text states the condition in terms of payments' dates; the code's test is amount > later payments, which is also true on a cycle with no payments at all.

**Tests:** `T/decideStatements.test.ts` (S-28, S-32, S-36 pin `R6.past_due.reopen` and `R6.not_contradicted`), `T/reviewCycle17.test.ts` (date unknown), `T/outcomeTable.test.ts` + `T/oracle.ts` (table over facts only). No test names `R6.past_due.date_unknown`.

## M15 — Closures and the balance (outcome writers, holders). Reach: **enumerated**

| Closure | Writer | Date | Cleared by |
| --- | --- | --- | --- |
| `nothing_due` | own-cycle $0 statement (`decide.ts:1076`) | `closedAsOf` = statement date, none if undated | newer statement > 0 (`1068-1069`); newer zero that leaves a balance (`1028-1029`); past-due reopen (`1124`); correction reopen (`761-771`) |
| `settled_per_statement` | later statement's $0 past due (`1111`) | same | newer zero that leaves a balance; past-due reopen; correction reopen. **Not** by a newer positive statement |
| `skipped` | **none** (specified: earlier-cycle card answer, `S/07:259-281`) | none | past-due reopen; correction reopen; overwritten by a $0 statement |
| `closedRedacted` | **none** (specified: Delete email data, `S/07:472`) | none | **nothing** |
| (settled by payments or zero balance) | not a closure; `isClosed` treats it as closed (`decide.ts:501-505`) | | |

**Readers:** `combine.ts:141-146,364-365`; `decide.ts:445-447, 453-460, 486-499, 503, 761-771, 1028, 1068, 1096, 1124`; `displace.ts:48`; `kernel.ts:481`.

**What happens to each** [run unless marked]:

| Event | nothing_due (as of Oct 7) | settled_per_statement (Oct 10) | skipped | redacted |
| --- | --- | --- | --- | --- |
| Payment dated Oct 5 returned Oct 9 | reopen: clear closure, $0 assertion as of Oct 7, remaining $100 (added back) | correct (return predates the closure date: already in the balance), stays closed | correct, stays closed | correct, stays closed |
| New receipt | asks `early_payment` on the next cycle | same | same | same |
| Newer statement $100 | **silently reopens**: closure cleared, assertion $100; no card, no effect | stays closed, $0 remaining | stays | stays |
| Older statement ($100 or $0) | only `update_binding` | writes only `statementDate`, stays closed | writes `expected` (no stored date to be older than; a $0 one acts as in the next row) | writes `expected` (same) |
| Newer $0 statement | `nothing_due`, `closedAsOf` moves to its date | becomes `nothing_due` as of its date | → `nothing_due` | adds `closedBy`, stays redacted |
| Past due | reopen, assertion, clear | reopen, assertion, clear | reopen, clear | reopen outcome, stays closed |
| User acts | **no `act` implementation** | | | |

Undated statement closure + a correction tied to one payment → `reconcile/date_unknown`, `which_payment_failed` card, no changes (`decide.ts:496-499, 523`) [run].

**State each closure test worked on:** `isClosed` pre-unit; correction coverage on a hypothetical after-state with the statement closure lifted (`517-518`); zero-statement remaining on a hypothetical with closure cleared (`1023`); earlier-cycle loop on the pre-claim state (`1087-1111`).

**Combinations.** No schema or applier rule forbids any combination of closure, assertion and payments. Producible: closed with accepted payments; closed with a flagged payment; **closed (`skipped` or `settled_per_statement`) with a non-zero assertion** [run, table in M13]; **`skipped` carrying a `closedAsOf`** after a move onto a row closed by a statement [run].

## M16 — Failed, returned or canceled claim naming a recorded payment (path trace). Reach: **enumerated**

**Path.** `resolveCorrection` (`owner.ts:696-781`) finds the payment (confirmation/schedule identifiers, amounts and dates, BillTap entries including paired ones) → `correctionFacts` (`decide.ts:507-530`): `link` none/one/several; `cycle` closed/open from the **pre** state; `coverage` = settled **after** applying the correction and lifting a statement closure; `target`; `dateKnown`; `ended` → rules `R6.*` (`rules.ts:~90-146`) → `correctionOutcome` (`1137-1145`).

| Change | Condition |
| --- | --- |
| `set_attempt_status failed/cancelled, endedOn` (+ `linkedPaymentId` when a partner exists) | linked email attempt (`402-411`) |
| `reverse_allocation` for **every** un-reversed allocation of the attempt, any cycle | same (`412-414`) |
| failed `put_overlay` on the partner / on the user's entry | pair or linked entry (`415-430`) |
| `clear_closure` (+ $0 assertion as of `closedAsOf` for a statement closure with no newer assertion) | outcome reopen (`1140`, `761-771`) |
| `end_hold` | if the cycle stores hold instants (`1141`) |
| Effect `payment_failed` high / `payment_reopened` high / `payment_corrected` medium | alert / reopen / correct (`1142-1144`) |

Reconcile (link none on a closed cycle, several, unknown date) → card and `payment_needs_review`, no changes. Already ended → `ignore/R6.already_ended`, evidence attached if verified.

**[run]** — $100 payment paid Oct 5, return dated Oct 9:

| Cycle state | Outcome | Remaining after |
| --- | --- | --- |
| nothing else | reopen | $100 |
| balance $100 dated Oct 1 | reopen | $100 |
| balance $0 dated Oct 7 | reopen (added back) | $100 |
| balance $30 dated Oct 7 | alert (cycle open) | **$130** (above owed $100) |
| balance $0 dated Oct 10 | correct (covered) | $0 |
| closed `nothing_due` Oct 7 | reopen | $100 |
| closed `settled_per_statement` Oct 10 / `skipped` / redacted | correct | $0 (stays closed) |
| `nothing_due` without date | reconcile | unchanged |
| expected $150 | alert | $150 |
| expected $50, a second $50 payment | correct | $0 |
| two $100 payments, no confirmation match | reconcile `which_payment` | unchanged |
| a user entry also covers | correct | $0 |
| no amount known (owed 0, unset bill) | correct | $0 |

**One payment allocated to two cycles** ($50 + $50, hand-built state; no engine path that leaves two live allocations was found) [run]: one correction unit, placed on O1: `set_attempt_status`, **both** allocations reversed, `payment_failed` once for O1; both cycles then owe $100. With O2 closed `nothing_due` the same changes are made and **O2 stays closed at $0**: `unclose` and `end_hold` apply to the placed cycle only (`decide.ts:1140-1141`).

**Other cycles that can change:** any cycle with a live allocation of the attempt; the cycle listing the partner entry (overlay); indirectly the next cycle's window (`relate.ts:87-93`).

**Tests:** `T/decideCorrections.test.ts` (S-07–S-11, S-16, S-17, S-21, S-24, S-25, S-35), `T/decideCombined.test.ts`, `T/reviewCycle18.test.ts` (S-77, S-79, S-80).

## M17 — Arrival order, repeats, specified examples (producer model, joint consistency). Reach: **derived** (orders run for listed sets; not exhaustive over all claim sets)

**What stays in state per kind:** statement → `statementDate`, `expected`, `minimumDue`, assertion/closure; past due → assertion; receipt → attempt (amount, date) + allocation, or nothing when it asks; failure/return → attempt status `endedOn`, reversed allocations, overlay `failedOn`; ignored or ask claims → nothing in `EngineState`.

**Sets run in every order** (S = statement, P = past due; amounts dollars; `@` day of October):

| Set | Result |
| --- | --- |
| S100@5, S80@8 | same |
| S100@5, **S80@5** | $80 or $100 by order |
| S100@5, S0@8 | same |
| S0@5, S100@8 | S0 first: basis balance with assertion $100; S100 first: basis expected (older S0 ignored). Same figure now, but a later payment dated Oct 2 then leaves **$100 vs $70** |
| S120@5, P20@20 | remaining $20 both; owed $120 vs $100, stored rows differ (`expected` absent when P first) |
| S100, P20 | remaining same, rows differ |
| P20@20, P30@22 | same |
| **P20@20, P30@20** | $30 or $20 by order |
| S100, S80, P20 | three different results |
| receipt $100, S100 | same |
| receipt $30@7, S100 | partial ask; remaining $100 both |
| receipt $30@2, S0 | closed both |
| receipt $100@12, P100@20 | reopened, $100 |
| stored $100 payment; return@9 with S0@10 | closed, $0, both orders |
| stored payment; return@9 with S0@7 | both orders: **remaining $100 with owed reported $0**, unsettled (basis balance) |
| stored payment; return@9 with S30@7, or with P30@20 | same in both orders: remaining $30 |
| receipt@5, return@9, no `reportedFailures` | receipt first: reopened, $100; **return first** (alert with no change) then receipt → auto, **$0, settled** |
| same, caller supplies `reportedFailures` | return first then receipt → `R9.kept_as_evidence`, no payment, $100 |
| return, S0@7, receipt with that list | order R,X,S0: $100; X,R,S0: closed $0 |

`EngineState.reportedFailures` (`types.ts:70`; read `decide.ts:363`, `owner.ts:379-383`) has **no producer** anywhere in the repository; only tests build it (`T/reviewCycle18.test.ts:3252-3260`).

**Reprocessing the same email** [run]: statement → `apply_statement` again, identical row; $0 statement → no second closure; past due → same assertion again **and `payment_failed` effect again**; receipt that was auto → `R9.same_payment` with `attach_evidence` and `payment_confirmed` again (figures unchanged); partial receipt → the ask card again; return → `ignore/R6.already_ended`. Ingest-level de-duplication is specified (C6, authority copy), not built.

**Permutation and generated tests:**

| Test | Population | Oracle |
| --- | --- | --- |
| `T/permute.ts:61-111`, applied after every `run()` in `T/fixturesA.ts` | reorderings of each input collection (not of emails over time) | same proposals |
| `T/reviewCycle18.test.ts:3426-3448` | every delivery order of small receipt/return sets | fixed expectations |
| `:3450-3485` (C18-10w) | **pins order-dependent results** as "present behavior"; X42 is named as replacing them | literal values |
| `:3487-3533` | three payments, six delivery and index orders | calendar arithmetic (`:3519`) |
| `:3594-3650` (C18-10aa 1, 2) | generated stored payments / generated receipts and returns (seeded generator `:3528`) | equality across orders (money and ended payments) |
| `:596` | cross-event deciding order | literal |

None of the generated populations includes two statements of one cycle or two same-date past dues.

**Doc → code → test:**

| Text | Code | Pinned by | Where it does not hold |
| --- | --- | --- | --- |
| `S/03:21` "Arrival order never decides what happened to the money" (quoted) | staleness tests `decide.ts:480-483,1047-1052` | C18-10aa | same-date pairs, S0/S100 then payment, return-before-receipt, C18-10w |
| `S/03:161` reprocessing a statement changes nothing | `sameFigure` `1064-1065`; idempotent rows | S-40 step 4 and S-42 D on hand-built state (`T/combined.test.ts:59-70,158-164`) | state unchanged; changes are re-emitted; past-due effect repeats |
| `S/05:438` MN-01 | only statements close; past due never closes | S-08; statement tests | — |
| `S/05:441` MN-04 | coverage test `517-518` | S-25 | — |
| `S/00:70,72` principles 5, 7 | ask/reconcile outcomes | outcome tests | — |

**Specified worked examples with statement, minimum, past-due or payment figures:** `S/05` CYC-01 (:246), 02 (:247), 03 (:248), 18 (:263), 21 (:266), 27 (:272), 29 (:274), 37 (:282), 41 (:286), ROLE-08 (:230), SYNC-35/36 (:329-330), SEQ-22 (:363); `S/07:383` and exercises 8, 20, 29, 33, 34, 36, 39 (:533-564; document 07's exercises 29 and 33 give "$10, $10, $0" and "$70"); `S/01:127` wording; `S/02:211` table.

---

# Group 4

## M18 — How `decide.ts` assembles proposals (path trace, producer model). Reach: **enumerated**

**`decide(input)`** (`decide.ts:168-204`):
1. refuse malformed evidence, i.e. a repeated claim kind in one interpretation or a repeated event index (`169`, `130-165`);
2. canonicalise the input (`171`);
3. resolve owners for every event against the **starting** state only to order units: kind rank (statement 0, past_due 1, failed/returned 2, cancelled 3, received 4, scheduled 5, credit 6; `claimOrder.ts`), then event index, date, kind, claim JSON (`175-176`, `101-111`);
4. walk that order; at an event's **first** visit resolve its owner again on the current state and cache units and `selectionState` (`187-197`); leftover units run last (`199-202`); a `decided` set means **no unit is evaluated twice**;
5. `evaluate`: `decideUnit` on the current state, then `state = applyChanges(state, proposal.changes)` (`180-186`). So a later unit sees earlier changes.

**Units** (`unitsOf`, `82-94`): a single owner gives one unit per claim (`eventIndex:kind`); several open cycles or no single owner give one `eventIndex:owner` unit, chosen by `failed, returned, cancelled, past_due, received, scheduled, statement, credit` (`owner.ts:84-86`).

**`decideUnit`** (`596-621`): `refineUnit` (re-resolve non-primary claims; statement on a past-due-owned event, `579-593`) → `factsOf` (`264-305`) → `firstMatch(facts)` → `buildProposal` (changes, effects, cards; switch on outcome, `701-754`) → `ownerResolutionOf` (`682-693`) → `occurrence` = placed one, or the previous cycle for past due (`603`, `308-311`) → `reasons` = exactly `[{code: rule.reason, params}]` (`604`) → `result = resultOf(outcome)` (`611`) → `inputs` = `{version:2, facts, context}` from the state the unit was given (`618`) → `withSigner` adds `acceptedSigner`, `templateDigest`, `ownerLocator` (`620`, `659-674`).

**After the outcome is chosen nothing removes or replaces** a change, effect or card; `buildProposal` only adds, and `withSigner` only adds fields.

**Before and after states together:** only in `evaluate` (`183-185`), where nothing compares them. Inside building, hypothetical after-states are made at `517` (correction coverage) and `1023` (zero statement); every other decision works from one state.

**Proposals that change more than one cycle, or a cycle other than the placed one:** statement with a $0.00 past due (earlier cycles); corrections (every allocation of the attempt, and an overlay on an entry that may be listed elsewhere); a past due (its `occurrence` is already the previous cycle); `displace` moves (a separate function).

## M19 — Card kinds and action kinds (contract, other deciders). Reach: **enumerated**

| Card kind | Raised by (engine) | Actions |
| --- | --- | --- |
| `payment_row` | `R9.auto` (`decide.ts:897-900`), low | `undo`, `remove` |
| `ask` | `askCard` default / match bands (`963-970`) | `record`, `reject` (+ `whole_bill`, `record_partial` for `in_range_off`, `no_basis`, `out_of_range`) |
| `partial` | match `below` (`959`) | `record_partial`, `whole_bill` |
| `card_below_balance` | below, card target, stored minimum met (`953-957`) | `paid_minimum`, `record_partial`, `whole_bill` |
| `early_payment` | `res.early` (`948-950`) | `record`, `reject` |
| `two_cycles` | several open cycles (`917-925`) | `pick`, `reject` |
| `two_bills` | `several()` on ask (`822-827`) | `pick`, `reject` |
| `receipt_after_return` | relation failed_after / on_or_before (`938-944`) | `record`, `reject` |
| `receipt_differs` | user payment differs (`932-934`) | `update_entry`, `separate_payment`, `reject` |
| `another_payment_email` | same/confirms/other accepted (`928-937`) | `same_payment`, `separate_payment` |
| `refund_matches` | credit (`913-915`) | `still_paid`, `not_paid` |
| `which_payment_failed` | reconcile (`735-742`, `829-833`) | `didnt_go_through`, `reject` |
| `failure_unverified` | review (`743-750`, `829-833`) | `didnt_go_through`, `did_pay` |
| `past_due_after_payments` | past-due reopen (`1127-1130`), high | `didnt_go_through`, `will_pay` |
| `earlier_open` | statement (`1105-1109`) | `i_paid`, `not_yet`, `skip` |
| `displaced_payment` | `displace.ts:96-100` | `pick`, `reject` |
| `autopay_unconfirmed`, `re_ask`, `reopened_after_delete`, `offer_assume_autopay`, `offer_usual_range`, `catch_up_row`, `passive_receipt`, `payment_refused` | **no producer** | — |

`RA.backup_ask` exists as a rule, but no code produces `settlement_end` facts.

**Shapes.** `CardSpec` (`types.ts:228-244`): kind, billIds, occurrences, actions, `amountCents?`, `paidOn?`, `verified`, priority, `wording {reasonCode, params}`, `attempts?`, `payments?`, `options?`. **Stored `Card`** (`records.ts:153-158`) has no amount, date, verified, priority, options or payments. **Public `Card`** (`app/types.ts:44-56`) has amount, date, verified, priority and `link`, but **no options, attempts or payments**. No card carries owed or remaining.

**Text.** Nothing in `src/` formats money or dates; `wording.params` is always `{}` from the engine. The wording table is in `S/01-Experience.md` (~:90-150); several strings need a remaining figure (e.g. "Partial, $39.99 still due") that the card does not carry.

**Wording codes** (distinct from rule reasons): `ask`, `ask_unverified`, `whole_bill_prefilled`, `out_of_range`, `early_payment`, `partial`, `card_below_balance`, `two_cycles`, `two_bills`, `receipt_after_return`, `receipt_of_returned_payment`, `receipt_differs`, `another_payment_email`, `auto`, `earlier_open_date_unknown`, `earlier_open_minimum_only`, `displaced_payment`, plus rule reasons on refund, reconcile, review and past-due cards.

**Lists that must agree.** `CARD_KINDS` (`records.ts:25-30`) feeds the `CardKind` type (re-exported `app/types.ts:15`) and the stored schema; emitting an unlisted kind fails typecheck, a listed kind never emitted fails nothing. `CARD_ACTION_KINDS` (`records.ts:34-38`) must equal `CardAction['kind']` or `app/types.ts:128-129` fails to compile. No test compares either list with the specs.

**Count, identity, staleness.** At most one card per decision except `earlier_open` (one per earlier cycle). The engine never sees existing cards (`EngineState` has none), so it does not consider an earlier card for the same occurrence. Staleness is specified (`S/07:252`, `S/01:129`) and not built; the store's finalizer may only mark a card stale (`kernel.ts:312-343`).

## M20 — What an answer to a card does (path trace, assumption). Reach: **enumerated**: answering is **not built**

- No `act` implementation; `EmailPaymentsCore.act` is a declaration (`app/types.ts:188`). **No engine function takes a `CardAction`.** For every action, `still_paid` and `not_yet` included, no changes or record writes exist in code. `still_paid` appears only as an offered action (`decide.ts:914`), `not_yet` likewise (`decide.ts:1106`).
- Engine functions an app could call are those in M23 (`decide`, `applyChanges`, `combineCycle`, `displace`, …); none applies an answer.
- Never written by the engine, though answers or data controls are specified to need them: `closedBy: 'skipped'`, `settledAmount.basis 'user'`, `openRedacted`, `closedRedacted: true`, `holdEndsAt`, `backupReminderAt`, `Allocation.mergedAt`, attempt lifecycle `withdrawn`, source `manual`.
- **Specified:** `S/07:256-281` (answer → `CardAction` table), `:252` (one token; an outdated card returns `stale`, records nothing), `:254` (`i_paid` is the only BillTap write, via a pending payment); authority copy `04_DECISIONS.md` DD-25, DD-34, DD-35, DD-46.
- **What a later email does to such records, as the engine would treat them** [read/run]: a statement with an expected amount **deletes** a user `settledAmount` (`state.ts:147-150`); a $0 statement replaces `skipped` with `nothing_due`; a past-due reopen clears `skipped`; `put_overlay` replaces the existing overlay of the same failed/confirmed class, keeping its amount and date but replacing `evidenceIds` and setting `decisionId: null` (`state.ts:202-219`). Answer-written and email-written rows are otherwise indistinguishable except by `basis`/`source`.

## M21 — Effects and priorities (contract, other deciders). Reach: **enumerated**

`Effect {kind: 'monitoring_event', event, priority, billId, occurrence|null}` (`types.ts:220-226`). Priority is hard-coded at each call site, not derived from the event.

| Event | Priority in code | Condition | Spec table (`S/03:245-260`) |
| --- | --- | --- | --- |
| `payment_confirmed` | silent | the three auto paths (`decide.ts:876,884,901`) | "Auto or a recorded Ask", silent. Recorded Ask: not built |
| `payment_scheduled` | silent | pending/notice, one per candidate when several (`804,1011`) | matches |
| `payment_needs_review` | medium | reconcile, review (`741,749,834`; `occurrence` null for several) | matches |
| `payment_failed` | high | alert (`1133,1144`) | matches |
| `payment_reopened` | high | reopen (`1131,1144`) | matches |
| `payment_corrected` | medium | correct (`1144`) | matches |
| `payment_missing_after_due` | **never** | | Medium, D+5 |
| `amount_changed` | **never** | | Medium |
| `binding_broken` | **never** | | Low |
| `payment_assumed` | **never** | | Silent |

One effect per proposal (several-owner notice/review: one per candidate bill). Nothing orders, merges, de-duplicates or removes effects across proposals; a repeated email repeats them. For outcomes that change paid state: **statement** emits none (also when it silently reopens or closes); past due emits failed or reopened; a correction emits failed, reopened or corrected. Stored `MonitoringEvent` keeps the producer's priority (`records.ts:203-206`). Pins: `effectsOf` in `T/fixturesA.ts`; `T/decideStatements.test.ts` expects `[]` for statements; the S-79 effects table (`T/reviewCycle18.test.ts` ~:3238).

## M22 — Reasons, and relations among a decision's parts (contract). Reach: **enumerated**

**Types.** `Reason {code: string, params}` — `DecisionProposal.reasons: Reason[]`; stored `Decision.reasons: arr({code: str, params})` (`records.ts:~150`); `Card.wording {reasonCode: str, params}`. **No enumeration of codes exists** in code, schema or a test.

**Emitted:** always exactly one element (`decide.ts:604`; `displace.ts:104` uses `cycle_changed`). Codes are each rule's `reason` in `rules.ts`: trash, copy, set_aside, spam, duplicated_header, unbound, other, earlier_sender, refund_matches, credit_no_match, failure_unverified, no_owner, which_payment, about_same_email, already_ended, date_unknown, payment_failed, payment_failed_covered, past_due_after_payments, payment_cancelled, payment_cancelled_covered, payment_failed_open, not_contradicted, statement_unverified, ambiguous_owner, statement, already_known, scheduled_hold, scheduled_notice, same_payment, user_payment_confirmed, kept_as_evidence, unverified_evidence, auto, ask, autopay_assumed, autopay_unconfirmed. Params: `inherits_rejection: 1`, `set_aside` (`decide.ts:676-680`).

**Readers:** no production reader; tests use `.find`/`toContain`.

**Parts by outcome** (`decide.ts:701-835`):

| Outcome (result) | Changes | Effects | Cards |
| --- | --- | --- | --- |
| auto (applied) | yes | `payment_confirmed` | `payment_row` only for `R9.auto` |
| pending (held) | usually | `payment_scheduled` | none |
| notice (asked) | only for a verified notice: a single current one, or a reschedule of a known payment (`decide.ts:981-1009`); none for several owners | `payment_scheduled` | none |
| statement (applied) | **may be none** (older statement) | none | `earlier_open` 0..n |
| alert (applied) | **may be none** (undated past due; correction with no tied payment) | `payment_failed` | none |
| reopen (applied) | yes | `payment_reopened` | past due only |
| correct (applied) | yes | `payment_corrected` | none |
| ask (asked) | none | none | one |
| reconcile (asked) | none | `payment_needs_review` | one |
| review (reviewed) | none | `payment_needs_review` | one |
| ignore (ignored) | only `attach_evidence` (`R8.same_payment`, `R6.already_ended`, verified) | none | none |
| autopay_assumed (applied) | **nothing** | none | none (no producer of its facts) |

A non-single owner with an outcome other than ask/reconcile/review/notice builds nothing (`decide.ts:704-706`).

**Who relies on a combination:** the store treats a decision with result `applied`, `held` or `resolved_by_user` as money-changing and raises its occurrence, whether or not it carries changes (`store/effects.ts:46-47,136`; `context/CONTRACTS.md:~143`). `T/outcomeTable.test.ts` checks outcome selection over facts, not proposal parts.

## M23 — Engine surface and module boundaries (contract, other deciders). Reach: **enumerated**

**Exports** (`engine/index.ts:4-27`): types from `types`, `facts`, `rules`, `owner`, `decide`, `combine`, `displace`, `replay`; values `COMMON_DOMAINS, CORRECTION_ROLES, ROLES, ROLE_DOMAINS, SETTLEMENT_END_DOMAINS, checkFacts, isCorrectionRole` (facts); `OUTCOME_RULES, firstMatch, matchingRules, resultOf, ruleById`; `acceptSigner, holdMoney, matchAmount, samePaymentAsAttempt, usualRange, watchEnds, windowOpens`; `assignReceipt, resolveOwner`; `decide, malformedEvidence`; `combineCycle, combineFacts, cycleFacts, emailHeldByBilltap, withinDays`; `applyChanges, provisionalId`; `displace`; `decodeDecisionInputs, replay`.

**Importers.** No non-test source imports the engine. Tests import modules directly (`../combine`, `../state`, `../decide`, …), none imports `index`. No `src/index.ts` exists.

**Restrictions.** `scripts/check.mjs` rules R1–R7 cover non-relative imports, dependencies, AI libraries, ambient time/randomness, test-kit imports, the public API (`src/index.ts` must not export `ingestEvidence`/testing) and the store root. **None restricts imports between engine files or lists engine files or exports**; no test lists exports; `tsconfig`/`jest` have no engine rule. `context/CONTRACTS.md` promises nothing per engine export (no S3 section).

**Import graph:** `combine → allocation`; `relate → allocation, combine`; `owner → combine, canonical, claimOrder, relate`; `decide → combine, allocation, owner, relate, rules, claimOrder, canonical, state`; `state → canonical`; `canonical → claimOrder, displace (type only), types`; `displace → allocation, canonical`; `replay → canonical, decide, facts, claimOrder, owner`; `types → facts (type)`. The one cycle is `canonical ↔ displace`, type-only on one side; no value cycle.

**Purity, determinism, mutation:** C18-3k (`T/reviewCycle18.test.ts:613`) deep-freezes inputs to `decide`, `replay`, `displace`, `applyChanges`; S-40 (`T/combined.test.ts:78`) repeats `combineCycle`; `expectOrderFree` runs after each `run()` (`T/permute.ts:111`); `check.mjs` R4 bans ambient time/randomness. `combineFacts`, `cycleFacts`, `resolveOwner`, `assignReceipt` have no direct mutation test found.

---

# Checks, coverage and surprises by mission (M02–M23)

"Read" means the files named; searches are over `src/` unless said.

| M | Disconfirming case tried | Coverage | Most surprising |
| --- | --- | --- | --- |
| 02 | looked for a date tolerance on balance comparisons: none | date operators in `E/*.ts` | only the balance basis looks at payment dates |
| 03 | searched for a reader outside `E/`: none (comments and `check.test.ts` fixtures only) | greps for the four names and field names; `src/app`, `src/store` | store has its own "open" test |
| 04 | looked for amount comparisons on stored balance in rules: rules read facts only | `E/`, `store`, `records` greps; `rules.ts` | past due never compared with owed |
| 05 | looked for a completeness check or producer: none | `ports/host.ts`, `E/`, `context/`, `S/07`, authority handoff C5 | `remainingCents` used only when `reconciled` |
| 06 | looked for a link remover and a DD-27 linker: none | greps `linkedPaymentId|linkedTo|mergedAt` | an unlisted linked entry erases the payment from every total |
| 07 | looked for writers outside `E/`: only test support | greps of field names; all `set_*`/`clear_*`/`apply_*` producers | first statement writes no assertion |
| 08 | looked for a test tying the record list to a document: none | `records.ts`, `schema.ts`, `E/`, `store/` | `closedRedacted`/`openRedacted` not counted by `holdsEmailState` |
| 09 | removed a `case`, added a union member: typecheck passed both | `state.ts`, `types.ts`; mutation on the copy | no exhaustiveness guard |
| 10 | merge and self-move run | `displace.ts`, `state.ts`, `kernel.ts`, `T/displace.test.ts` | source `closedRedacted:false` overwrites `true` |
| 11 | malformed rows fed to decoder and replay | `replay.ts`, `decide.ts:1148-1176`, `records.ts`, `context/MODULE.md` | rows are not validated at all |
| 12 | looked for any implementation: none | `app/types.ts`, `combine.ts`, fixtures, `S/07` | no view field says what is owed or remaining |
| 13 | each row of the tables run except those marked | `decide.ts:1014-1115`, `relate.ts`, `owner.ts`, `rules.ts` | `$0` overwrites `skipped`; user settled amount deleted |
| 14 | compared with spec wording; ran nothing-paid case | `decide.ts:532-557,1117-1135`, `rules.ts`, `S/02`, `S/03` | $1 past due leaves $1 due on an unpaid $100 cycle |
| 15 | built closed-with-balance states | all closure reads and writes by grep | silent reopen by a newer statement |
| 16 | balance, closure and expected variants run | `owner.ts:696-821`, `decide.ts:396-531,1137-1145` | remaining $130 on a $100 cycle |
| 17 | each pair run in both orders | probes; permutation and generated tests | `reportedFailures` has no producer |
| 18 | looked for a post-processing step: only `withSigner` | `decide.ts` | owners resolved twice, units decided once |
| 19 | looked for producers of each kind | greps of `kind:` in `E/`; `records.ts`, `app/types.ts` | 8 of 24 kinds never raised |
| 20 | looked for any consumer of `CardAction`: none | `src/` greps of action names | nothing applies an answer |
| 21 | looked for merging or de-duplication: none | `monitoring(` call sites; `S/03` | statements emit nothing |
| 22 | looked for a code list or multi-reason producer: none | `rules.ts`, `decide.ts`, `records.ts`, `store/effects.ts` | `applied` with no changes is still money-changing to the store |
| 23 | looked for an import or export check: none | `index.ts`, `scripts/check.mjs`, `tsconfig.json`, `jest.config`, `package.json`, `CONTRACTS.md` | no rule holds the engine's boundaries |

---

# Across missions

1. **Three different "as of" rules.** A balance assertion subtracts only later payments; an expected amount subtracts every counted payment regardless of date; BillTap's own figure follows the settle table (M01, M13).
2. **Three different meanings of "paid/closed":** view `settled`; decision `isClosed` (`closedBy` or settled); store "open" = `closedBy === undefined` (M04).
3. **Past-due contradiction is not a comparison with what is owed** (M14).
4. **A statement closure is stored twice over in meaning:** as a closure (arithmetic reads it as $0 with no add-back) and, for dates and corrections, as a $0 balance as of `closedAsOf` that must first be "unclosed" (M15, M16).
5. **Specified and not built:** linking a user entry (DD-27), card answers, data controls, the application writer of `Change`s, hold instants, `reportedFailures` production, four monitoring events, eight card kinds, any app-facing cycle view.
6. **Type safety gaps:** a missing `Change` case and a new unlisted `CycleState` field in `MOVED_FIELDS` pass typecheck (M08, M09); stored decision cycle rows are unvalidated (M11).

# Partial missions and what would settle them

No mission is `trail cold`. Limits:

| Mission | Limit | What would settle it |
| --- | --- | --- |
| M02 | No bound or cost budget on payments/allocations/statements was found; a requirement outside the files read cannot be excluded | a stated budget, or the owner of the requirement |
| M04, M06 | What BillTap actually puts in `payments[]`/`occurrences[]` when an entry is deleted or out of window is host behaviour; no adapter exists and the reference repository was not mounted | the host adapter or its suite |
| M11 | Production population of stored decisions: only the owner's statement for this repository | an inventory of real stores |
| M17 | Orders were run for the listed sets, not for all claim sets | an exhaustive generator over two statements, past dues, receipts and returns |

**Searches and coverage.** `src/engine` (all modules read), `src/records`, `src/store` (effects, kernel by search and excerpts), `src/app`, `src/ports`, `src/core` (as imported), `src/testing` (by search), `src/engine/__tests__` (by search and excerpts, not every line), `scripts/check.mjs`, `context/*.md` (CONTRACTS, MODULE, HOST-REFERENCE, SCOPE by search/excerpts), specs 00–07 (by search and excerpts), authority copies in `/home/claude/ep-ref` (excerpts). No Git history, no other branches, no `items/` other than this dispatch, `D-016.md` not opened, no web. Revisions `baa5d7c` and `f91b06b` were not compared. Probe scripts are in `/tmp/r260/src/zz/`.
