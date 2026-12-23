# Fix research, group 1: end dates after a mark, and what they decide

## Revision, method and conventions

- Source read: `/home/claude/ep-src`, `baa5d7c9a2d40520cb320217923307745d285579`, unchanged and clean at the end. Paths are under `src/` unless they start with `context/`. "D:" marks a design reference under `/home/claude/ep-ref/`.
- **[source]** means read in the code. **[run]** means reproduced in a disposable copy (`/tmp/g1r188/app`) with synthetic fixtures built on `engine/__tests__/fixturesA.ts`. A [run] value is what the code did. It is not an expected value.
- `npx jest src/engine` in that copy passed: 28 suites, 805 tests (one extra probe file present).
- Claim levels: **observed** (read or run), **enumerated** (all members listed by search), **derived** (reasoned from observed code), **excluded** (searched and not found), **unresolved**.
- **Built vs available.** `decide` and `displace` have no production caller in this repository. `app/types.ts` only declares the application layer, including card answers (`act`, line 188). So "final observation" here means what `decide` returns: a proposal with rule, facts, changes, effects and cards. Nothing below is shown to be reachable by a user.

### Terms

- **Mark date (M):** the paid date of the payment being looked at.
- **K:** the bill cycle the payment sits on. **N:** the next cycle after K.
- **S:** the statement date stored on N. **P:** N's due date minus the lead (21 days if monthly, else `round(0.7 × cycleDays)`).
- **L:** the latest paid date among K's counted payments.
- **Ordinary end:** what `watchEndsFor` returns. **Correction end:** what `correctionWatchEnd` returns.
- **Attempt:** a payment recorded from email. **Entry:** a payment the user recorded in the host app.

---

## M01. Contract of the end-date calculations

### Answer

All in `engine/relate.ts`.

**`windowOpens(state, bill, occurrence)`** (80-96)
1. If the cycle record for `occurrence` has `statementDate`, return it. No other bound applies (81-82).
2. Otherwise start at `dueDate − lead` (`provisionalOpening`, 67-70).
3. Take `previous`, the occurrence just before this one in (dueDate, key) order (84-86).
4. If `previous` is settled and has at least one counted payment, use the later of that start and `latest paidOn + 1` (87-93).

**`watchEndsFor(state, bill, key, mark)`** (114-118)
1. `next` is the occurrence after `key` (`nextWatchOccurrence`, 120-125).
2. If there is no `next` or no `bill`, return `mark + 35`.
3. Else return `min(max(windowOpens(next), mark + 14), mark + 35)` (`boundedWatchEnd`, 127-131).

**`watchEnds(state, attempt)`** (109-111) is `watchEndsFor` with the attempt's bill, the cycle of its last-holding allocation, and its `effectiveDate`.

**`correctionWatchEnd(state, bill, key, mark)`** (135-146)
1. If `bill`, `key` or `next` is missing, return `mark + 35` (137).
2. `ordinary` = `min(max(windowOpens(next), mark+14), mark+35)` (138).
3. `opening` = `next.dueDate − lead` (139). Raise it to `paidOn + 1` for each counted payment on `key`, whether or not `key` is settled (140-143).
4. Return the later of `ordinary` and `min(max(opening, mark+14), mark+35)` (144-145).

So (derived):
- Ordinary end = `clamp(S)` when S exists. Otherwise `clamp(P)`, raised to `clamp(L+1)` only if K is settled with counted payments. `clamp` means bounded to [M+14, M+35].
- Correction end = `clamp(max(S if present, P, L+1))`. It is never earlier than the ordinary end.
- A payment's own date never moves its own end, since M+1 is below M+14. Only another counted payment on K, dated M+14 or later, can do so through L.

### Field read list

| Function | Read directly | Reached through helpers |
|---|---|---|
| `windowOpens` | `cycles[].occurrence`, `.statementDate` (of the given occurrence); `occurrence.key`, `.dueDate` | `bill.recurrence.frequency`, `.cycleDays` (non-monthly only); `bill.occurrences[].dueDate`, `.key`; the combined view of `previous` (below) |
| `watchEndsFor` | `bill` presence | `bill.occurrences[].key`, `.dueDate`; everything `windowOpens(next)` reads |
| `watchEnds` | `attempt.billId`, `.effectiveDate`, `.id`; `host[].billId` | `allocations[].attemptId`, `.occurrence`, `.reversedAt`, `.mergedAt`, `.suspendedAt`, `.id` (`engine/allocation.ts:14-61`); everything `watchEndsFor` reads. It does not read the attempt's lifecycle or amount |
| `correctionWatchEnd` | `combinedOf(key).countedPayments[].paidOn`; `next.dueDate` | `bill.recurrence`; `windowOpens(next)`; the combined view of `key` |

**Combined view** (`engine/combine.ts`, `combinedOf` 389-393, `cycleFacts` 282-386, `combineFacts` 97-182). It finds the occurrence by key across all host bills (274-279). It returns `undefined` if the key is absent.

- Host occurrence: `payments[].paymentId/amountCents/paidOn/intent`, `owedCents`, `remainingCents`, `reconciled`, `state` (370).
- Cycle record: `statementDate` (of `next`, above), `balanceAssertion.amountCents/statementDate`, `expected`, `settledAmount`, `closedBy`, `closedRedacted`, `openRedacted.paymentsToCheck`, `cycleRevision` (347-365).
- Attempt: `id`, `lifecycle`, `source`, `effectiveDate`, `endedOn`, `linkedPaymentId`, `withdrawnBy`.
- Allocation: `id`, `billId`, `attemptId`, `occurrence`, `amountCents`, `reversedAt`, `suspendedAt`, `mergedAt`.
- Overlay (the user's or engine's change to an entry): `paymentId`, `status`, `amountCents`, `effectiveDate`, `failedOn`.
- Pending: `occurrence`, `state`, `result.paymentId`, `countedEmailPayments` (381-384).
- `settled` = remaining is 0 and no payment is flagged (`combine.ts:175`), or the cycle is closed (141-146). The remaining arithmetic is at 150-170 and `billtapSide` 237-266.

**Which payments count** (`combine.ts:125-135`)
- An entry counts unless it has a failed overlay, its linked email payment is no longer accepted (100-103, 117), or it is flagged in `paymentsToCheck`. Its date is the overlay's corrected date if there is one (115).
- An email payment counts when it is `accepted` and not held by an entry. "Held" means linked, or paired with an unchanged, counting entry of equal amount within 5 days (203-234). Manual email payments never pair.
- It stops counting when it is failed, cancelled, withdrawn or only scheduled; its attempt `source` is `scheduled` (316); its allocation on that cycle is reversed, suspended, or merged without a link (303, 320).
- A closed cycle still lists its counted payments (141-146). So it still raises `L`.

### How the next cycle is selected

`bill.occurrences` sorted by (dueDate, key), then index + 1 (49-52, 120-125). There is no filter on state.

| Case | Result |
|---|---|
| Next is canceled | Still selected. [run] same result as an open one |
| Next is closed or redacted | Still selected [source] |
| Next has no due date | [run] throws `not a civil date (YYYY-MM-DD): undefined` |
| Same due date as K, key sorting after K | It is "next". [run] both ends 10-24 (opening = max(P, L+1) or P, below M+14) |
| Same due date, key sorting before K | Not "next". [run] 11-14 (M+35) |
| No next, no bill, no key, unknown key | M+35 [run] |

### Cadences

[run] M = 10-10, K due 10-15 and settled by an entry dated 10-10, N due 11-30. "Opens" is N's window with no statement. S = 10-20 in the last two columns.

| frequency (cycleDays) | Opens | Correction, no S | Ordinary, S | Correction, S |
|---|---|---|---|---|
| weekly (7) | 11-25 | 11-14 | 10-24 | 11-14 |
| biweekly (14) | 11-20 | 11-14 | 10-24 | 11-14 |
| monthly (30) | 11-09 | 11-09 | 10-24 | 11-09 |
| quarterly (91) | 10-11 | 10-24 | 10-24 | 10-24 |
| semiannual (182) | 10-11 | 10-24 | 10-24 | 10-24 |
| annual (365) | 10-11 | 10-24 | 10-24 | 10-24 |
| once (0) | 11-30 | 11-14 | 10-24 | 11-14 |
| other (45) | 10-30 | 10-30 | 10-24 | 10-30 |
| other (5) | 11-26 | 11-14 | 10-24 | 11-14 |
| non-monthly, `cycleDays` undefined | throws | throws | 10-24 | throws |

The throw is `day count must be a safe integer: NaN`. The type declares `cycleDays: number` as required (`ports/host.ts:43-46`), so the last row needs input that breaks the type.

### Table: end dates by position of L against P

[run] M = 10-10, K due 10-15, N due 11-30 (monthly), so P = 11-09. M+14 = 10-24, M+35 = 11-14. Each cell is `N opens / ordinary / correction`. Monthly and `other` with cycleDays 40 (N due 12-07, same P) gave identical cells in every row.

| L on K | K settled? | No S | S = 10-20 | S = 11-12 |
|---|---|---|---|---|
| absent | open | 11-09 / 11-09 / 11-09 | 10-20 / 10-24 / 11-09 | 11-12 / 11-12 / 11-12 |
| 10-20 or 11-01 (before P) | either | 11-09 / 11-09 / 11-09 | 10-20 / 10-24 / 11-09 | 11-12 / 11-12 / 11-12 |
| 11-09 (on P) | settled | 11-10 / 11-10 / 11-10 | 10-20 / 10-24 / 11-10 | 11-12 / 11-12 / 11-12 |
| 11-09 (on P) | open | 11-09 / 11-09 / 11-10 | 10-20 / 10-24 / 11-10 | 11-12 / 11-12 / 11-12 |
| 11-12 (after P) | settled | 11-13 / 11-13 / 11-13 | 10-20 / 10-24 / 11-13 | 11-12 / 11-12 / 11-13 |
| 11-12 (after P) | open | 11-09 / 11-09 / 11-13 | 10-20 / 10-24 / 11-13 | 11-12 / 11-12 / 11-13 |
| 11-20 (past M+35) | settled | 11-21 / 11-14 / 11-14 | 10-20 / 10-24 / 11-14 | 11-12 / 11-12 / 11-14 |
| 11-20 (past M+35) | open | 11-09 / 11-09 / 11-14 | 10-20 / 10-24 / 11-14 | 11-12 / 11-12 / 11-14 |

`watchEnds(attempt)` equals the ordinary column with M = the attempt's date (derived from 109-111).

### Tests that assert these dates

| Test | Inputs | Asserts |
|---|---|---|
| `engine/__tests__/reviewCycle18.test.ts:2388-2402` | M = 10-10, K due 10-15, N due 11-15 monthly, S = 10-20, unless stated | ordinary/correction: base 10-24/10-25; S = 11-05 → 11-05/11-05; N due 11-01, S = 10-15 → 10-24/10-24; N due 12-15 → 10-24/11-14; `other` 19 or 18, N due 11-10 → 10-24/10-28; canceled next due 11-01 → 10-24/10-24; no next → 11-14/11-14 |
| same, 2403-2410 | K or bill missing | both 11-14 |
| same, 2411-2430 | the endpoints above, through `decide` and replay; also base form at 10-25 and 10-26 | inside the end ties, the day after does not |
| same, 2444-2453 | second counted payment on K dated 11-01 | cutoff becomes 11-02 (11-03 does not tie) |
| same, 2478-2485 | earlier binding revision, 10-24 and 10-25 | ordinary end 10-24 kept |
| `engine/__tests__/decideStatements.test.ts:145-146` | statement applied | `windowOpens` = 2026-08-17 (September) and the statement date (October) |

### Reach and limits
- Observed: the four functions and every helper they call. Enumerated: cadence values from the type.
- Unresolved: a redacted or closed **next** cycle was read in source, not run. A due date that is present but malformed was not tried.

### What surprised me
- A canceled next cycle still sets the end.
- A statement on N never shortens the correction end, but can pull the ordinary end earlier than it was with no statement (11-09 to 10-24 above).
- For long cadences, `P` is before the mark, so both ends collapse to M+14.

**Coverage:** complete for the source paths; the two unresolved items above are not run.

---

## M02. Every use of a period after a mark

### Method
Searched all non-test, non-`testing/` source for `addDays`, `dayNumber`, `withinDays`, `addBankingDays`, the constants 35 and 14, and the four M01 names. Enumerated.

### Sites that bound a claim against a mark

All require a bound binding (`engine/owner.ts:74, 87`). "Current"/"earlier" is the sender's binding revision (`owner.ts:92`).

| # | Site | Claims / `dateMeaning` | End, inclusivity | Sender | Feeds |
|---|---|---|---|---|---|
| E1 | `owner.ts:626-628` | failed, returned, cancelled / any | `claim ≤ watchEnds` (ordinary). No lower bound | earlier only, same revision | the whole candidate pool, including the number route |
| E2 | `owner.ts:642-645, 653` | same, attempts that went out / see below | `mark ≤ claim ≤ end`, both inclusive. End = correction if current **and** failed or returned **and** `dateMeaning = payment`; else ordinary | both | amount-route pool |
| E3 | `owner.ts:664-672` | same, user entries | same predicate as E2 | current only | amount-route pool |
| E4 | `owner.ts:638, 655-656` | same, attempts never sent out (scheduled) | `date ≥ claim − 35` and `date ≤ claim` (returned) or `claim + 35` (failed, cancelled). Inclusive | both, after E1 | amount-route pool |
| E5 | `owner.ts:329-332` (`watchedAt`) | a `received` claim as mark against a failure's date / any | `paid ≤ at ≤` **ordinary** end, computed on `assignReceipt(paid)` or `homeCycle(paid)`, not on an allocation | see E5a, E5b | |
| E5a | `owner.ts:293-301`, called at 700 | failure or cancellation against a receipt in the same or another supplied email | E5 | current (697 returns first) | link `same_email` |
| E5b | `owner.ts:474-479` | receipt against reported failures or cancellations | E5, **or** `f < receipt ≤ f + 5`. A number match skips both | receipts only | failed relation for the receipt |
| E6 | `owner.ts:715-717` | credit / any | numbered: no date test. Else `date ≤ claim ≤ watchEnds` | earlier credits are ignored by rule (`rules.ts:66-69`) | refund question |
| E7 | `owner.ts:729-735` | credit, user entries | `paidOn ≤ claim ≤` ordinary end | same | refund question |

Related sites that bound a date near a mark but not by the watch functions:
- Same-transfer tests: `relate.ts:162-167` (scheduled or assumed: −2 days to +5 banking days; accepted: ±5), `owner.ts:356, 455, 499, 564`, `combine.ts:226` (±5, inclusive).
- Window tests that include `mark + 1` through `windowOpens`: `owner.ts:219` (opens ≤ date ≤ due+5), 257, 266, 412, 549, 555.
- Statement date against paid dates, with no length: `decide.ts:537` (`paidOn > statementDate`), `combine.ts:155-159`.

### The `dateMeaning` values
The schema allows `payment | scheduled | statement | due | sent` (`records/records.ts:108`). Only `payment` on failed or returned claims from a current sender selects the correction end (`owner.ts:642-643`). `sent` also feeds `dateKnown` (`decide.ts:507`).

### Where two sites answer differently

1. **Meaning of the date.** Same claim date in (ordinary end, correction end], amount only, current sender: `payment` ties to the payment; `sent`, `due`, `scheduled`, `statement` do not. A cancellation does not either. [run] with ends 10-24 / 11-10: at 10-25, 11-01, 11-10 the other meanings gave an unrelated alert on N.
2. **Failure vs credit.** For a date in that range, a payment-dated return ties while a credit of the same amount fails E6/E7 (derived; `reviewCycle18.test.ts:2486` has a credit case at 10-25 that changes nothing).
3. **Stored payment vs not-yet-stored receipt.** E2 uses the correction end; E5 uses the ordinary end. [run] ends 10-24 / 10-25, return dated 10-25, receipt dated 10-10: receipt read first → the return reopens K. Return read first → unrelated alert on N, then the receipt is auto-recorded on K as paid.
4. **Which cycle E5 uses.** E5 takes the cycle a new receipt would be assigned to, E1-E3 the allocated cycle. [run] with an older unpaid cycle (due 09-15) before K and a statement 11-05 on N: E5's end became 10-24 while the stored payment's end stayed 11-05. A same-email return dated 11-01 then gave an alert plus a two-cycle question instead of `same_email`.
5. **Number vs amount.** Current sender: a matching number or schedule ID has no date limit at all (629-634), even before the mark. Amount-only needs `mark ≤ claim ≤ end`. [run] numbered return dated 10-09 (mark 10-10) reopened; amount-only did not.
6. **Earlier sender.** A matching number is limited to the ordinary end (E1). [run] reopen at 10-24, nothing at 10-25; the current sender reopens at 11-11.
7. **Past due.** No site applies any period to a `past_due` claim (`owner.ts:183-190`, `decide.ts:517-542`), from either sender. [run] a verified past-due from the **earlier** revision reopened a closed cycle paid 10-10 at claim dates from 10-20 to 2027-02-20, with that payment's ordinary end at 11-14.

### Governing text

| Location | Text (brief) |
|---|---|
| `context/specs/BillTap-Email-Payment-Detection/03-Decisions-and-scheduling.md:155` | watch lasts to the later of the next window opening and 14 days, "never more than 35 days" |
| same, 133 | the earlier sender is read for corrections to its payments "until their watch periods end" |
| same, 157 | match by confirmation number, "or by amount and date when exactly one accepted payment fits" |
| same, 44 and 114 | a credit needs an accepted payment "still in its watch period" or its number |
| same, 140 | window opens at the statement date, else later of mark+1 and D−21 / 70% of cycle |
| `.../05-Testing-and-scenarios.md:132, 134` | BND-18 and BND-20: corrections by old sender and by processor inside the watch period |
| `.../05-Testing-and-scenarios.md:257, 264` | CYC-12 at least 14 days; CYC-19 stops 35 days after the mark |
| `.../07-BillTap-App-Integration.md:340` | the watch read reaches back at most 35 days |
| D: `S3-DESIGN-NOTES.md:29-31` | end = `min(M + 35, max(nextWindowOpen, M + 14))`; S3 owns whether a claim's date is inside |
| D: same, 298 | earlier revision limited to attempts whose watch covers the claim |
| D: same, 492 | no next occurrence → 35 days |
| D: same, 602 | scheduled payments: 35 days either side |
| D: same, 633-634, 665-667 | amount matching by watch period; receipt-to-failure ties use the same rule |
| D: same, 641 | older "35 days before it to 5 after" rule, replaced at 665-667 |
| D: `08_HANDOFF.md:413-417, 453`; `04_DECISIONS.md:128` (DD-31) | window opening and watch read |

**Contradictions seen.**
- The spec and design notes give one end formula. The code has a second, later end for one class of claim (`relate.ts:133-134` states this in a comment). Searching the permitted design references and `context/` for "provisional", "correction range", "went out" and "correctionWatch" found no description of it. Excluded for those files only.
- `03:133` limits an earlier sender to its payments' watch periods. Item 7 above shows a past-due claim from that sender with no such limit.

### Reach and limits
Observed and enumerated for date arithmetic in non-test source. Unresolved: whether any host-side code applies another period (out of reach). Items 2 (credit) is derived.

**Coverage:** complete for `src/`.

---

## M03. Payment-dated failure or return, from claim to observation

### Path

This module has no code that produces interpretations. The trace starts at `events[].interpretations[].claims[]`.

1. `decide` (`engine/decide.ts:168-207`) refuses malformed input, canonicalizes, builds units, orders them by kind (statement, past-due, failed/returned, cancelled, received, scheduled, credit; `claimOrder.ts:3-6`), and applies each unit's changes before the next.
2. `candidatesOf` (`owner.ts:77-102`): the exact binding revision, else the current view (85-86); must be `active` or `broken`; biller-suffix rule (89); bill must be in the host read (91); `earlier` flag (92).
3. `resolveEvent` (132-142) resolves each candidate by its primary claim (156-165). A second claim in the same email is re-resolved against current state (`decide.ts:563-576`).
4. `resolveCorrection` (`owner.ts:624-709`), in priority order:
   1. Pool = the bill's attempts except withdrawn, sorted (date, id) (625, 382-385).
   2. Earlier sender: same revision and within ordinary end (626-628).
   3. **Number route**: confirmation number or schedule ID equal. Live ones preferred over ended (629-634). No date test.
   4. **Amount routes**, only if step 3 found nothing (636): amount = the claim's `paid` or `scheduled` amount, else its only usable amount (`relate.ts:217-221`). Attempts by E2/E4 (651-657), excluding a conflicting number. Entries by E3 (664-674), excluding any entry paired with an attempt.
   5. Exactly one (attempts + entries) → link `one` (676-686). If that attempt has no allocation → no owner (680).
   6. More than one → link `several` (687-696).
   7. Earlier sender → no owner (697).
   8. A receipt or scheduled payment in this or another supplied email is the one → `same_email` (699-705).
   9. Else → link `none` on the "home" cycle (706-708): the latest cycle whose window had opened by the claim date, else the first (254-259).
5. Facts (`decide.ts:492-515`): cycle open or closed; `coverage` = whether the cycle stays settled after the change; `dateKnown`; `ended`.
6. First matching rule (`engine/rules.ts`): R1 trash/copy/set aside (53-55), R2 spam (58-60), R3 duplicated header (62), R4 unbound (64), R5 review if not trusted or on probation (77-79), R6 no owner (81), several (83-89), same email (91-93), already ended (95-97), date unknown (101-103), reopen (105-107), correct (109-111), reconcile (113-115), open alert (140-145).
7. Outputs (`decide.ts`): reopen/correct/alert → changes, `end_hold`, and effect `payment_reopened` (high) / `payment_corrected` (medium) / `payment_failed` (high) (1116-1124). Reconcile → card `which_payment_failed` with actions `didnt_go_through`, `reject`, effect `payment_needs_review` (medium) (718-725). Review → card `failure_unverified` with `didnt_go_through`, `did_pay`, same effect (726-733). Changes for an attempt: `set_attempt_status` failed, `reverse_allocation`, and a failed overlay if paired (387-407). For an entry: a failed overlay (410-415).

### Final observations [run]

One payment, mark 10-10, on K (due 10-15). N due 12-01 with statement 10-20. Ordinary end 10-24, correction end 11-10. `failed` and `returned` gave identical results in every cell.

"reopen" = `R6.failed.reopen`. "reconcile K" = `R6.failed.reconcile` card. "review" = `R5.review` card. "alert" = `R6.open.alert`. "nothing" = `R6.no_owner`, ignored.

**Email payment, K closed (paid in full)**

| Claim | 10-09 (before mark) | 10-10, 10-17, 10-24 | 10-25, 11-01, 11-10 | 11-11 |
|---|---|---|---|---|
| number, verified, current | reopen | reopen | reopen | reopen |
| number, verified, earlier | reopen | reopen | nothing | nothing |
| number, unsigned, current | review, e1 | review, e1 | review, e1 | review, e1 |
| number, unsigned, earlier | review, e1 | review, e1 | nothing | nothing |
| amount, verified, current | reconcile K, offers e1 | reopen | reopen | alert on N, not tied |
| amount, verified, earlier | nothing | reopen | nothing | nothing |
| amount, unsigned, current | review on K, names no payment | review, e1 | review, e1 | review on N, names none |
| amount, unsigned, earlier | nothing | review, e1 | nothing | nothing |

**Email payment, K still open (partly paid, owes 250, paid 100).** Same shape, with "alert" wherever the table above says reopen or reconcile. A tied alert carries the status change and allocation reversal. The untied alert at 10-09 is on K with no card.

**User entry (no email payment), amount only**

| Claim | 10-09 | 10-10 to 11-10 | 11-11 |
|---|---|---|---|
| verified, current, K closed | reconcile K, offers the entry | reopen (failed overlay) | alert on N |
| verified, current, K open | alert on K | alert with failed overlay | alert on N |
| unsigned, current | review, names no payment | review, names the entry | review on N, names none |
| earlier, any | nothing | nothing | nothing |

Entries have no numbers, so there is no number row. An earlier sender never reaches entries (`owner.ts:664`).

Not run, from source: if other payments still cover K, the rule is `R6.failed.correct` (effect `payment_corrected`). If the payment already ended: `R6.already_ended`, only `attach_evidence` when verified (run in M04; `decide.ts:697-700`). If K's statement closure has no date: `R6.date_unknown`, a reconcile card (`decide.ts:508`, `rules.ts:101-103`).

### A claim that relates to no payment

- **Later steps.** `same_email` check, else link `none` on the home cycle. Closed home cycle → reconcile. The card offers every accepted email payment and entry on that home cycle (`decide.ts:722-723`). Open home cycle → alert: effect `payment_failed` high, no card, no change to payments. It also ends any hold on that home cycle (1120).
- **[run] The reconcile card can offer the payment just excluded.** With no next cycle, or a next due date late enough, an amount-only return dated one day past the end lands on K and offers e1.
- **[run] An alert can land on a cycle that has no payment** (N, or the one after).
- **What is stored.** The decision record with rule, reasons and inputs, including the interpretations (`records/records.ts:134-152`; `decide.ts:1127-1156`), plus cards and the changes above. No `Change` writes the claim into `reportedFailures`. That list is an input (`types.ts:59-67`, `decide.ts:74`) with no producer in `src/`. If supplied, it is read by receipts (`owner.ts:308-314`) and scheduled notices (`decide.ts:348`). `types.ts` says entries are supplied while within 35 days; the engine does not enforce that.
- **What the user is told.** Only the card or effect above. Wording is a reason code; the module has no text.
- **When nothing is shown** [source, some run]: trash, copy, set aside; spam that is not a trusted correction; duplicated header; unbound or paused binding [run]; suffix ruled out [run]; no host bill or no occurrences [run]; earlier sender with nothing tied [run]; sole matching attempt has no allocation [run]; `same_email`; already ended.

### Other inputs
- No amount, or two usable amounts neither `paid` nor `scheduled`, with no number: [run] reconcile card on a closed K, offering e1 although not tied.
- Claim owned by two bills: `R6.several` (see M05).
- Probation behaves as unverified (`rules.ts:78`).

### Tests that pin results
- `reviewCycle18.test.ts:2411-2443` (dates, both forms); 2466-2477 (number beats amount and dates); 2478-2485 (earlier revision); 2486-2500 (date meaning, kind, trust); 2501-2510 (corrected entry); 2511-2521 (scheduled ±35); 2522-2529 (already ended); 2530 onward (same-email and reported evidence outside watch).
- `decideCorrections.test.ts`: S-09 (81-135, unverified and set-aside), S-10 (136), S-16 (201), S-17 (223, no match → reconcile), S-21 (251, number, earlier sender), S-24 (299), S-25 (342), S-35 (372).
- `reviewCycle2.test.ts:112`, `reviewCycle9.test.ts:118`.

### Reach and limits
Observed for one-payment cases in the matrix (two cycles with later D where used). Derived for "correct" and "date unknown". Unresolved: how a host presents effects and cards; card answers are unbuilt.

### What surprised me
- A numbered failure dated before the payment still reopens it.
- One day before the mark and one day after the correction end give different outputs for the same unmatched claim (a K question vs an N alert), because the home cycle differs.

**Coverage:** complete for the three routes and the listed variants. No test was found that pins the "reconcile card offers the excluded payment" behavior specifically (not searched exhaustively: unresolved).

---

## M04. How cycle state moves an end between two readings

### Operations and direction

"Ordinary" and "correction" are the two ends for one stored payment on K.

| Operation | Entry point | Field | Ordinary end | Correction end |
|---|---|---|---|---|
| Verified statement on N | `decide.ts` `statementChanges` 1004-1043 → `state.ts` `apply_statement` | N `statementDate` | becomes `clamp(S)`: earlier or later than before | later or same than with no statement |
| Newer statement on N | same; an older or undated one is dropped (1025-1043) | same | later or same | later or same |
| Counted payment added to K (receipt create/allocate, attach-evidence upgrade from scheduled, user entry) | `state.ts` create_attempt/allocate/attach_evidence; host read | K counted payments, `settled` | later or same (only with no S) | later or same |
| Counted payment removed (failure, cancellation, reversal, failed overlay, entry deleted, flagged) | `set_attempt_status`, `reverse_allocation`, `put_overlay`; host read | same | earlier or same | earlier or same |
| K's settled state flips (owed or remaining, `set_settled_amount`, expected, balance assertion, closure set or cleared) | `state.ts`; host read | K `settled` | can move when no S | unchanged (does not read `settled`) |
| N's due date moves (deferral or host change) | host read | N `dueDate` | later due: later or same (no S) | later due: later or same |
| N appears where none existed | host read only | `bill.occurrences` | from M+35 to `clamp(...)`: earlier or same | same |
| N removed, or an occurrence inserted between K and N | host read | selection of `next` | either way | either way |
| Recurrence changes | host read | `frequency`, `cycleDays` | changes P (no S) | changes P |
| Receipt moves a scheduled payment, or a notice reschedules it | `reschedule_attempt`, reverse + allocate | mark and K | moves with both | same |
| Displacement | `engine/displace.ts:51-117` | allocations reallocated with `move_cycle_state` (`state.ts` moves `statementDate` and other cycle fields), or suspended | [run] K gone from the host: M+35 | same |

- Cycle creation or closure as such is a host matter. A statement cannot create a cycle: with no occurrence due on or after its date it has no owner (`owner.ts:186-188`; [run] `R7.no_owner`).
- **Settings.** No setting is read by the M01 functions. `rangeIsWholeBill` reaches `settled` through `set_settled_amount` (source). Autopay assumption settings are not read by these functions (excluded).
- **A payment on N** does not move K's end. It joins the candidate pool (M05).
- **Not built here** (no writer in `src/` outside test stores): user overlays with amount or date, pending manual payments, `withdrawn`, `mergedAt`, redaction fields, `skipped`, card answers.

### Same event, and combinations that cannot coexist

- Claims from one `decide` call are applied by kind rank, so a statement is applied before a failure, and a failure before a receipt, whatever the supply order. [run] one event, two events, and two events reversed all gave: statement then reopen; reopen then receipt kept as evidence.
- A statement belonging to N is dated after K's due date and no later than N's (`owner.ts:186`), under the host's dates at the time it is read.
- A stored statement date does not move earlier through `apply_statement`. Only `move_cycle_state` removes it.
- A failed or cancelled attempt is not restored (`03:157`).
- An allocation has one state at a time: reversed outranks merged, which outranks suspended (`allocation.ts:14-19`).
- Unresolved: I did not prove which host-side changes can happen together.

### Reading orders [run]

Defaults: K due 10-15, N due 11-15, e1 $100 marked 10-10 on K unless said.

**A. Receipt and return; the payment is not yet stored** (statement 10-20 on N; ordinary 10-24, correction 10-25)

| Order | Result |
|---|---|
| receipt (10-10), then return 10-25 | recorded, then reopened |
| return 10-25, then receipt | alert on N; receipt then auto-records. K shows paid. Same with or without `reportedFailures` |
| return 10-24, then receipt, no `reportedFailures` | alert, then auto-record. K paid |
| return 10-24, then receipt, with `reportedFailures` | alert, then `R9.kept_as_evidence`. K owes 100 |

**B. Return dated 11-01, statement dated 11-03 on N**

| Order | End at failure reading | Result |
|---|---|---|
| return first | 10-25 | alert on N; statement applies; e1 stays accepted |
| statement first | 11-03 | K reopened |

The same held for a `sent`-dated return.

**C. A receipt on N (10-23) that is not auto-recorded** (early payment question). A 10-24 return reopens K in both orders. Return first → the receipt is then auto-recorded on the reopened K. Receipt first → an early-payment question naming N.

**D. N does not exist at first**
- N absent, return 11-05: reopens (end 11-14).
- N present (P = 10-25), same return: alert on N.
- A statement read first creates no N; the return still reopens.

**E. Two payments on K** (e1 $100 on 10-10, e2 $50 on 11-01; both returned 11-02)
- $100 return first → both fail (e1's end is 11-02 while e2 counts).
- $50 return first → e2 fails; e1's end drops to 10-25; the $100 return is an alert on N and e1 stays accepted.

With only e1, a $50 receipt on 11-01 is asked about (two cycles), not recorded, so L does not change in either order. Derived: `decide` asks rather than auto-adding a second payment to a cycle that holds one (`owner.ts:525-534`). A second counted payment comes from host entries or earlier records.

**F. Other sequences**
- Second failure notice → `R6.already_ended`.
- Cancellation then return → cancelled stands. Return then cancellation → failed stands.
- Credit then return → refund question, then reopen. Return then credit → credit ignored.
- Return 10-21 then receipt 10-23 → the receipt is a new payment. Same-transfer receipt then return → reopen.
- Past-due 10-20 then return 10-21 → past-due reopen with card `past_due_after_payments`, then a tied alert on the now-open K.

**G. All six orders of statement (S), receipt on N (R), amount-only return (F), e1 stored**

| Dates | SRF | SFR | RSF | RFS | FSR | FRS |
|---|---|---|---|---|---|---|
| S 10-20, R 10-22, F 10-23 | R auto on N; F asks (e1 and the new payment); nothing changes | K reopened; R asked (two cycles) | R asked (early); F reopens K | R asked (early); F reopens K | K reopened; statement; R asked | K reopened; R **auto-records on K** |
| S 11-03, R 11-04, F 11-01 | K reopened; N paid | K reopened; R asked (two cycles) | K reopened; N paid | R auto on N; F (end 10-25) asks on N, offering N's new payment; nothing changes | F: alert on N; e1 stays accepted | F: alert on N; e1 stays accepted |

In failure-before-statement orders of the second row, the end in force at the failure reading was 10-25; after the statement it was 11-03.

**H. Older unpaid cycle** before K with a statement on N: the stored payment's result is unchanged; the receipt-side test (E5) differs. See M02 item 4.

**I. Displaced K** (gone from the host, allocation suspended): end = M+35; a return dated 11-14 gives a tied alert on the absent K.

### Reach and limits
Operations: enumerated from the engine's `Change` kinds (`state.ts`) and the host fields in the M01 read list. Orders: observed for the chains above; not all pairs of operations. Unresolved: orders involving displacement together with a statement; host-side timing; the absent application layer, which would decide what is batched into one call.

### What surprised me
- Reading order changes whether a payment stays marked paid (A, B, E, G).
- A return read before the receipt can leave the cycle paid with no question (A).
- A failure can shorten the end of another payment on the same cycle by removing L (E).

**Coverage:** complete for the operations listed; partial across combinations of orders, as stated.

---

## M05. Several payments within reach of one correction

### How the pool is formed
- Attempts: the bill's, except withdrawn, each once, ordered (date, id) (`owner.ts:625, 382-385`). A number match replaces the amount route entirely (636).
- Entries: ordered by cycle (due, key), then (paidOn, id). Excluded if linked by **any** attempt of the bill (including failed ones), or held by pairing on its cycle (665-670). So one transfer counts once, as the attempt.
- A conflicting confirmation number excludes attempts only (652).
- The count decides: 1 → answer; 2+ → question; 0 → same-email or home cycle. Order never picks one.
- The period differs per member, because each has its own mark and cycle.

### Observations [run]

Card `which_payment_failed` offers `didnt_go_through` and `reject` ("none of these"). Card `failure_unverified` offers `didnt_go_through` and `did_pay`. Each also lists the payments and cycles below.

**Two attempts, same cycle** (e1 10-10, e2 10-12, owed 200, N due 11-15; e1 end 10-25, e2 end 10-26)

| Return date | Pool | Observation |
|---|---|---|
| 10-09 | none | reconcile card on K offering e1 and e2 |
| 10-11 | e1 | K reopened for e1, no card |
| 10-13, 10-21 | e1, e2 | reconcile card e1, e2; no change |
| 10-26 | e2 | K reopened for e2, no card. e1 is one day past its end |

**Attempts on adjacent cycles** (e1 10-10 on K, e2 10-22 on N)

| Return date | Observation |
|---|---|
| 10-21 | e1 reopens K |
| 10-22, 10-25 | question: e1, e2; cycles K and N |
| 10-26 to 11-24 | e2 reopens N |
| 11-25 | nothing tied; alert on the following cycle |

**Attempt and entry**

| Case | Observation |
|---|---|
| e1 10-10 paired with entry h1 10-12; return 10-09 | none |
| same; 10-10 to 10-25 | one answer: e1, with a failed overlay on h1 too |
| same; 10-26 | none, although h1's own period would include it |
| paired h1 10-08; return 10-09 | none, although h1's period would include it |
| h1 10-16 (6 days, unpaired); 10-16 | question: e1 and h1 |
| same; 10-26 | only h1: failed overlay, reopen |
| entry linked to e1, 10-20; return 10-26 | none (linked entries always excluded) |
| paired attempt, claim with a different number | attempt excluded by number, entry by pairing: none |

**Two entries** (h1 10-10 on K, h2 10-22 on N): 10-21 → h1; 10-23 → card listing h1 and h2; 10-27 → h2.

**Other**

| Case | Observation |
|---|---|
| unsigned, pool 2 | review card listing e1, e2 |
| unsigned, pool 0 | review card naming no payment |
| verified, pool 0, home cycle open | alert only, no card |
| verified, pool 0, home cycle closed | reconcile card with all accepted payments and entries on that cycle |
| same number on two attempts, claim 12-20 | question (no date limit) |
| one claim, two bills (only one with a payment) | `R6.several`: card with options (bill A, K) and (bill B, its cycle); names no payment; one `payment_needs_review` per bill |
| sole matching attempt without allocation | nothing |

For a `several` link, the card also carries `options`, one per candidate cycle (`decide.ts:637-639`).

### Other operations on the same payment, and ordering

| Operation | Effect | Order with the correction |
|---|---|---|
| Cancellation | on an accepted payment, treated as its failure (`rules.ts:131-138`); on a scheduled one, preferred (`owner.ts:660-661`) | failed/returned rank before cancelled in one call; across calls the first wins, the second is `already_ended` |
| Credit | asks only; changes nothing | ranked last. After a failure, the ended payment is not "accepted", so it is ignored |
| Replacement receipt | same-transfer → kept as evidence; a later one → new payment or question | ranked after failures in one call; across calls see M04 A, C, G |
| Scheduled notice | can reschedule a scheduled payment (mark, amount, cycle) | ranked after failures |
| Upgrade of a scheduled payment to accepted | changes which pool rule applies (`wentOut` vs `neverOut`, 649-650) | before or after, by call order |
| User entry added, changed, deleted | changes pool and L | host read at the time of the claim |
| Displacement | suspends or moves the allocation | suspended keeps the attempt in the pool |
| User's card answer | declared only (`app/types.ts`); not built | unresolved |

Same-day rule in the spec: a return and a receipt for one attempt on one date resolve to the return (`03:159`).

### Tests
`reviewCycle18.test.ts:2454-2465` (rival entries and attempt), 2466-2477 (number precedence), 1631 area (five-day ties), S-73 from 1676 (receipts after reported failures), S-78 from 2636 (pools, cards, pairs).

### Reach and limits
Observed for pools of 0, 1 and 2. Derived: larger pools behave as 2 (only the `> 1` test applies, 687). Unresolved: card answering; three-way mixes were not run.

### What surprised me
- The same pair of payments gives an automatic answer, a question, then an automatic answer for the other one, as the claim date advances by a few days.
- A paired entry can never stand in for its attempt after the attempt's own end.
- A pool of zero can still produce a card that offers both payments (10-09 above).

**Coverage:** complete for the listed pool shapes.

---

## Across missions

1. **Two ends exist.** Only current-sender, payment-dated failed or returned amount matches use the later one. All other period tests use the ordinary end (M01, M02, M03).
2. **Which end applies can depend on whether the payment is stored yet** (M02 item 3, M04 A).
3. **Ends are computed at reading time** from current state (`relate.ts:108-146`). No stored watch end was found: a search of `records/records.ts` and `records/schema.ts` for watch and end-date field names found none.
4. **Past-due claims have no period at all**, including from an earlier sender (M02 item 7). Found outside the failure/return scope.
5. **The reconcile card for an untied claim is built from the home cycle**, not from the pool, so it can offer payments the pool rejected (M03, M05).
6. **A verified alert on a cycle with no tied payment still ends that cycle's hold** (`decide.ts:1120`; source, not run).

## Partial or cold

No mission is cold. Bounded gaps, each with what would settle it:

| Gap | What was tried | What would settle it |
|---|---|---|
| Behavior a user sees; card answers; who supplies `reportedFailures` and batches events | read `app/types.ts`; searched `src/` for writers and callers | the application layer, which is not in this revision |
| All combinations of reading orders (M04) | the chains above | an exhaustive permutation run over a fixed operation set |
| Why the correction end exists, as a written rule | searched the permitted design references and `context/` | a document outside this round's permitted reads, if one exists |
| Closed or redacted next cycle (M01) | source read | a run with such a record |
| `correct` and `date_unknown` variants for dates around the ends (M03) | source read | a run with covering payments and an undated closure |
