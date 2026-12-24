# Research report: what a bill cycle still owes, and who observes it (round c13, all four groups)

Revision read: `9a63d7dda8f396226254044be333b8acb185de43` (`/home/claude/ep-c12`). Source paths are under `src/`; `engine/x.ts:n` means `src/engine/x.ts` line n.

## 0. How to read this

**Status words.** *Built*: the code contains it. *Available*: a consumer can reach it. **None of the decision or combined-figure behaviour below is available to a host**: the application layer that would call it (`src/app/types.ts`, `act`, `cycleViews`, `billStatus`, `reminderPlans`) is declarations only, and reminder timing is not built. `engine/index.ts:1-27` exports the functions.

**Reach words.** *Observed*: run on a disposable copy. *Enumerated*: every site or value of a finite set was listed by search. *Derived*: follows from reading code, not run. *Excluded*: searched and not found. *Unresolved*: not settled.

**Notation.** K = the cycle under study (due 10-20). N = the next cycle (due 11-20). Dates are 2026. Amounts are dollars. `bal X@d` = the retained balance assertion; `closed` = `closedBy`; `rem` = `remainingCents`. E = email payment attempt, B = BillTap-held payment.

**Checks run.** Baseline `npx jest` on the copy: 35 suites, 1432 of 1432 passed. My harness files all passed. One instrumented second copy (for M13) ran the suite with 1431 passing and 1 failing (`scripts/__tests__/check.test.ts:318`), caused by the `require` I injected. Typecheck and `npm run check` were not run. In the registered root I ran `git rev-parse HEAD` and `git status --short` once (status empty); `git status` can rewrite the index's stat cache, and I did not determine whether it did.

**Harness premises (apply to every "observed" engine run).**
- P1. Events go through `decide()`, then `applyChanges` per proposal. Provisional ids are renamed.
- P2. After a verified, accepted failure decided with link none or same-email, the harness appends it to `state.reportedFailures` (the unbuilt layer's job).
- P3. When the engine only asks about a receipt, the harness stands in for the unbuilt "Record" answer: it inserts an accepted attempt (source `recorded`) and an allocation to K. Shown as `+Record`.
- P4. In M05, M07 and M08 matrices, pre-existing payments, and M08's "new payment", are inserted as stored records, not delivered as emails.
- P5. Verified mail, Auto-eligible binding, `statementSeen` true. Unless stated, K has statement date 09-25 and expected $100; host owed $100.

Raw inputs and outputs are in `out/runs/`; harness sources in `out/runs/harness/` (`sim.ts` is the emulation).

## 0.1 Findings that cut across missions

1. **Arrival order changes figures.** (a) A receipt read after its own failure is never stored, so a $0.00 statement dated before the failure leaves rem = the failed amount in one order and closes at rem 0 in the other (M06). (b) K closed by its own $0.00 statement, then a failure and a next statement with $0.00 past due: rem $100 or $0 by order (M08). (c) With past due above $0, whether a new payment on K is present when the next statement is read changes K by $100 or $20 (M08). (d) With BillTap holding both transfers, rem is $100 or $0 by order (M06 H8).
2. **The ruling D-016 is not in the code.** `engine/combine.ts:150-161` has no clamp to "cycle amount less standing payments"; no `.ts` file mentions D-016 or D-014 (searched). `combine.ts` is identical at `baa5d7c` and `9a63d7d`. D-014 is built (`engine/decide.ts:1016-1030`).
3. With a retained balance of $0, a payment failing after its date makes rem = the failed amount even when other standing payments already cover the cycle (M01, M05).
4. A cycle can read rem $200 on a $100 bill: past due $100 plus the add-back of the same $100 failure (M08).
5. A $0.00 own statement overwrites K's expected amount with 0 and deletes a user-settled amount (`engine/state.ts:147-150`).
6. With one BillTap payment on K, two equal receipts a day apart both attach to it; the second transfer is recorded nowhere (M06 H8).

---

# Group 1

## M01. The combined cycle figures (Contract)

`combineFacts(host, f)`, `engine/combine.ts:97-182`.

**Inputs.** `host`: `owedCents`, `remainingCents`, `reconciled`, `payments[{paymentId, amountCents, paidOn, intent: settled|partial}]` (`ports/host.ts:7-37`). `f` (built by `cycleFacts`, `combine.ts:282-386`): `emailPayments[{ref, amountCents, paidOn, source, status accepted|failed|cancelled, endedOn|null, linkedTo?}]`, `overlays[{paymentId, status confirmed|failed, amountCents?, paidOn?, failedOn?}]`, `toCheck`, `revision`, `expected?`, `balanceAsOf?{amountCents, asOf}`, `closed?{reason}`, `scheduled?`, `withdrawnPayments?`, `needsPlacing?`, `manualPayments?`.

**Helpers.** `correctionFor` 49-59 (latest overlay amount and date win, any status). `overlayFor` 62-72 (any failed overlay wins, else the last). `withinDays` 75-77 (absolute, inclusive). `byDateThenId` 93-94. `emailHeldByBilltap` 189-201 and `heldByBilltap` 203-234 (pairing, M03). `billtapSide` 237-266. `combineCycle` 269-271 (unwraps the view).

**Common steps.**
- 100-103 `pairEnded`: a non-accepted email payment with `linkedTo` fails that BillTap payment.
- 104-124 BillTap rows: amount and date from the correction, else the host's; `failed` = failed overlay or pair ended; `failedOn` = overlay's, else pair's `endedOn`, else null (118); `flagged` = in `toCheck`.
- 125 a B row counts when not failed and not flagged. 129 an E row counts when accepted and not held by a B payment.
- 132-135 `countedPayments` = counted B then counted E. Computed once, before the branch.
- 136 `flaggedPayments` = all flagged B ids (including failed ones). 138 `floor0`.

**Branches, in order.**

| Branch | Selected when | `remainingCents` |
|---|---|---|
| closed (141-146) | `f.closed !== undefined` | 0 |
| balance (150-161) | `f.balanceAsOf !== undefined` | floor0(balance + addBack − Σ counted with `paidOn > asOf`) |
| expected (162-165) | `f.expected !== undefined` | floor0(expected − Σ counted) |
| billtap (166-170) | otherwise | floor0(billtapSide − Σ counted email) |

`addBack` (153-158) = Σ B rows with `failed && paidOn <= asOf && failedOn !== null && failedOn > asOf` (flagged not excluded) + Σ E rows with `status != accepted && linkedTo === undefined && paidOn <= asOf && endedOn !== null && endedOn > asOf`.
Date edges: paid on `asOf` is "already in the balance" (not subtracted, eligible for add-back); failed on `asOf` is not added back; a missing `failedOn`/`endedOn` is not added back.

`billtapSide` (237-266): if `reconciled`, `min(owed, host.remaining + extra)` where `extra` = original amounts of non-counting B rows plus reductions (243-249). Else 0 if any B row "still settles" (251-263: intent settled, counts, amount unchanged, and no B payment dated on or before it failed, flagged or reduced, no ended E payment, withdrawn or needs-placing payment dated on or before it). Else `max(0, owed − Σ counted B)` (264-265).

**Other fields.**

| Field | closed | balance / expected / billtap |
|---|---|---|
| `owedCents` | 0 | `f.expected.amountCents ?? host.owedCents` (173) |
| `settled` | true | `rem == 0 && flagged.length == 0` (175) |
| `notYetScheduledCents` | 0 | floor0(rem − scheduled) (178) |
| `totalsCents` | 0 if `details_removed`, else Σ counted | Σ counted |
| `countedPayments`, `flaggedPayments` | as computed | as computed |
| `basis` | `closed` | `balance` / `expected` / `billtap` |

**Table** (observed; `combineFacts` called directly; host owed 100; balance as of 10-10; payments of 100; `*` = settled; other B payments `b` dated 10-05 unless stated). Identical with expected=100 and with no expected, except column "absent" (basis `expected` or `billtap`). Full output: `runs/M01.txt`.

| Payment set | absent | $0.00 | $0.01 | $20 | $150 | −$5 | totals |
|---|---|---|---|---|---|---|---|
| none | 100 | 0* | 0.01 | 20 | 150 | 0* | 0 |
| one stands | 0* | 0* | 0.01 | 20 | 150 | 0* | 100 |
| two stand | 0* | 0* | 0.01 | 20 | 150 | 0* | 200 |
| one stands, one failed 10-05 (before) | 0* | 0* | 0.01 | 20 | 150 | 0* | 100 |
| ... failed 10-10 (same day) | 0* | 0* | 0.01 | 20 | 150 | 0* | 100 |
| ... failed 10-12 (after) | 0* | **100** | **100.01** | **120** | **250** | **95** | 100 |
| ... failed, no date | 0* | 0* | 0.01 | 20 | 150 | 0* | 100 |
| failed payment paid 10-10, failed after | 0* | **100** | **100.01** | **120** | **250** | **95** | 100 |
| failed payment paid after 10-10, failed after | 0* | 0* | 0.01 | 20 | 150 | 0* | 100 |
| two stand, one paid 10-12 (after) | 0* | 0* | 0* | 0* | 50 | 0* | 200 |
| two stand, one paid 10-10 (same day) | 0* | 0* | 0.01 | 20 | 150 | 0* | 200 |

`owedCents` was 100 in every row. **Closed** (any reason): owed 0, rem 0, settled, totals 100, except `details_removed` totals 0 (payments still listed). Balance $0 with a flagged B payment: rem 0, **not** settled. Scheduled 40 on an unpaid 100: `notYetScheduled` 60. Negative expected −5: owed −5, rem 0, settled.

**Types.** `Cents` is an integer type that admits negatives (`records/schema.ts:55`). Claims carry `usd` or `unsupported`; non-USD amounts are filtered before they reach records (`engine/relate.ts` usable-amount filtering; derived).

**Relations.**
- closed: `owed = rem = notYet = 0`, whatever was counted.
- balance: rem is unrelated to `owedCents`. `owed < rem` occurs (owed 0, rem 100 after a $0 statement set expected 0) and `owed > rem` occurs. `rem = owed − counted` does not hold in general.
- expected: `rem = max(0, owed − Σcounted)` always.
- billtap: `rem = max(0, billtapSide − Σcounted email)`; `rem != owed − Σcounted` can occur (still-settles, reconciled).
- all branches: `totals = Σcounted`, except `details_removed`.
- `settled` is true in: closed (always); the other three when rem 0 and nothing flagged.

**Reach:** enumerated for branches; observed for the table. **Surprises:** balance takes priority over expected (150 before 162); `host.state` and, outside `reconciled`, `host.remainingCents` are not read.
**Coverage:** all of `combine.ts:49-282` read; every branch of `combineFacts` cited.

## M02. Expected amount and BillTap's side (Contract, Assumption)

**Expected amount.** Optional `{amountCents, basis}`, integer cents. In facts, `settledAmount` (basis `user` → `whole_bill`, else `assumed_from_range`) overrides stored `expected` (`combine.ts:353-360`).
Producers (enumerated):
- `apply_statement` with `expected` (`decide.ts:1053-1056`; applied `state.ts:144-153`, which also deletes `settledAmount`). Written only when the statement amount is qualifying (or qualifying zero), agrees, is not uncertain, has a fresh stamp for a template binding (`decide.ts:1035-1036`), and is not older than what the balance rests on (1052-1053). May be 0.
- `set_settled_amount` (`decide.ts:842-852`): only a variable bill with no expected, settled amount or balance, amount "in range, whole bill"; records `replacedCents = host.owedCents`. The user-answer producer is unbuilt.
- `move_cycle_state` (`state.ts:186-201`): displacement carries it to another key.
Removal: only by replacement or move. It is never aged out; a stale value persists until a newer qualifying statement. Negative is admitted by the type; no producer of a negative was found.

**`billtapSide`.** A computed value, not stored; used only in the `billtap` branch (`combine.ts:168`). Inputs are the host read plus email events (rule in M01). The host contract has three states, `open | settled | canceled` (`ports/host.ts:19`); "scheduled" and "skipped" host states do not exist. "Marked paid with no amount" can only appear as `settled` with no payment rows.

Observed (`runs/M02.txt`; rem / settled, host owed 100):

| Host occurrence | no expected (billtap) | expected 100 | expected 80 |
|---|---|---|---|
| open, unpaid | 100 | 100 | 80 |
| part paid (partial 40) | 60 | 60 | 40 |
| 40 paid with intent settled, state settled | 0* | 60 | 40 |
| paid in full (100) | 0* | 0* | 0* |
| 100 partial, remaining 0 | 0* | 0* | 0* |
| **state settled, no payment rows** | **100, not settled** | 100 | 80 |
| open, host remaining 30, no rows, not reconciled | **100** | 100 | 80 |
| reconciled, remaining 25, no rows | 25 | 100 | 80 |
| reconciled, settled, no rows | 0* | 100 | 80 |
| canceled | 100 | 100 | 80 |
| uncertain; deferred and cancelling | 100 | 100 | 80 |
| owed 0 | 0* | 100 | 80 |

With expected 0: rem 0 settled in every row. With an expected amount, `rem = max(0, expected − counted)` whatever the host state. No host row at all: `combinedOf` returns undefined (`combine.ts:389-393`).

**Relation to statement amounts.** A statement can carry new charges, statement balance, due, minimum due, past due, credit. `statementAmount` (`relate.ts:208-214`) picks the expected amount: minimum-tracked card → minimum due, else balance/due; balance-tracked card → statement balance, else due; otherwise statement balance, due, minimum due. So expected can differ from:
- past due (a separate claim that sets `balanceAssertion`, never `expected`; e.g. M07 group C: expected 100, balance 20);
- statement balance on a minimum-tracked card (expected = minimum; `combined.test.ts` and `matching.test.ts` S-61 part D);
- minimum due on a balance-tracked card (stored as `minimumDue`, which `cycleFacts` never passes to `combineFacts`);
- a user-settled amount (overrides the statement's until a newer statement);
- an older or non-qualifying statement's amount (left unwritten; e.g. M07 "older-than-bal": stmt 0.00, expected stays 100).
New charges and credit never set expected (`relate.ts:208-214`).
Which branch uses what: balance branch ignores expected for `rem` but still reports it as `owedCents`; expected branch uses it for both.

**Reach:** enumerated (producers, preference), observed (host table).
**Coverage:** all writers of `expected`/`settledAmount` found by search of `engine/`; host states per `ports/host.ts`.

## M03. Which payments count (Contract, Joint consistency)

**Attempt states that exist** (`records/records.ts:115`): `scheduled, accepted, failed, cancelled, withdrawn`. There is no `processing`, `paid` or `returned` state (a return is stored as `failed`). Host payments have no status, only `intent`. Overlays are `confirmed` or `failed`. A failed or cancelled attempt is not restored by any engine change found (derived).

| State (side) | Counted | Flagged | Test |
|---|---|---|---|
| E scheduled | no (adds to `scheduled` if allocation live) | no | `combine.ts:311-315` |
| E accepted, allocation live | yes, at the allocation's amount | no | 318-323, 129 |
| E accepted, allocation reversed | no | no | 320 |
| E accepted, merged without link | no (the B entry stands for it) | no | 320 |
| E suspended allocation | no; listed `needsPlacing` on other host-`open` cycles of the bill | no | 303, 370-379 |
| E failed / cancelled | no; one row on the last-holding cycle, used for add-back and settle test | no | 324-329 |
| E withdrawn | no; listed `withdrawnPayments` | no | 308-310 |
| E with `source: scheduled` but not lifecycle scheduled | no | no | 316 |
| B, no overlay or confirmed | yes | no | 125 |
| B, overlay failed | no | no | 108, 125 |
| B whose linked E is failed/cancelled | no | no | 100-103, 109 |
| B in `toCheck` (`openRedacted.paymentsToCheck`, 350) | no | **yes** | 119, 136 |
| E held by a B payment | no (B counts, at B's amount) | n/a | 129 |

**Pairing, in order** (`heldByBilltap`, `combine.ts:203-234`):
1. Every accepted E with `linkedTo` is held by it, whatever amounts or dates (211-216).
2. Unlinked accepted non-`manual` E rows, sorted by date then id (218-221), each take the first free B candidate (sorted likewise) with **equal** amount, **within 5 days**, not excluded by `manualPayments.notLinkableTo` (224-232).
Candidates have no amount/date/failure overlay and are counting (222-223).

**Disagreements** (observed, `runs/M03.txt`; host owed 100, expected 100, balance-0 as of 10-06; rem given as expected / balance-0 / billtap):

| Case | counted | rem exp / bal0 / billtap |
|---|---|---|
| unlinked, equal, same day or 5 days | B only | 0/0/0 |
| unlinked, 6 days apart, or 1 cent apart, or E manual | B and E (double) | 0/0/0 |
| linked, amounts differ | B only | 0/0/0 |
| linked, E failed or cancelled, B fine | none | 100/100/100 |
| linked, B overlay failed, E accepted | none | 100/100/100 |
| unlinked, B overlay failed, E accepted | E | 0 / **100** / 0 |
| unlinked, E failed, B fine | B | 0 / **100** / 0 |
| B flagged, unlinked E | E; B flagged | 0 / 0 / 0, **not settled** |
| B flagged, linked E | none | 100 / 0 / 100, not settled |
| linked to a payment not on this cycle's host read | **none (dropped)** | 100 / 0 (settled) / 100 |
| B overlay corrects to 80, unlinked E 100 | both (180) | 0/0/0 |
| two equal E, one B | B and the second E | 0/0/0 |
| B overlay failed with no date | none | 100 / 0 / 100 |

Split and repeated allocations (observed, producible by types; I found no engine producer of a split):
- 100 split K 60 / N 40: each counts its share.
- 100 split K 50 / N 50 **linked** to a B payment of 50 on K: K counts B; **N drops the E half** (rem 100).
- Two live 50 allocations of one attempt on K plus an unlinked B 50: counted B 50 only. Pairing is keyed by `ref`, so holding one row removes both (`combine.ts:129`, 209-231).
Different cycles for the two halves of an unlinked pair: pairing is per occurrence, so each cycle counts its own half (derived). A redacted half: no redaction writer is built.

**Can a payment be counted twice or dropped?** Yes to both, per the rows above. **Same counted set in every branch?** Yes (computed at 132-135). The branches use it differently: balance subtracts only those paid after `asOf`; billtap subtracts only the email ones from `billtapSide`; closed subtracts nothing.
**Dates used:** corrected-or-host `paidOn` for B; attempt `effectiveDate` for E; `failedOn`/`endedOn` for add-back.

**Reach:** enumerated states; observed examples.
**Coverage:** `cycleFacts` and pairing read in full; `withdrawn` and `merged` rows derived, not run here (tests S-65 cover them, `combined.test.ts:823`).

## M04. A cycle's retained balance and closure (Container lifecycle, Outcome writers)

**Fields** (`records/records.ts:195-202`): `balanceAssertion {amountCents, statementDate, decisionId}`, `closedBy`, `closedAsOf`, `closedRedacted`, `openRedacted`. No change kind removes a balance assertion; it is only replaced or moved (`state.ts:154-158`, 186-201).

**Writers** (enumerated: every producer of `set_balance_assertion`, `set_closure`, `clear_closure`, `move_cycle_state`):

| # | Writer | What the figure means | Date | Conditions |
|---|---|---|---|---|
| W1 | past due, `decide.ts:1117-1135` | remaining for the account on the statement date | statement date | rule outcome reopen or alert; dated statement; amount may replace older; clears closure on reopen (1124) |
| W2 | own statement, positive amount, 1067-1073 | the statement's chosen amount (whole balance or minimum) | statement date | only when it lifts a `nothing_due` closure or replaces an **older** assertion; not same figure |
| W3 | own statement, zero, 1075-1077 → `zeroStatementChanges` 1016-1030 | $0 | statement date | see below |
| W4 | next statement's $0 past due, earlier **unsettled** cycle, 1102-1111 → same | $0 | statement date | eligibility 1079-1082; not `statement_balance` card; dated |
| W5 | same statement, earlier **settled** cycle, 1092-1100 | $0, "payment-settled" | statement date | not closed, not redacted, something counted, balance rests on older |
| W6 | `unclose`, 761-771 (correction reopen 1140; coverage trial 517) | $0 standing for a lifted statement closure | `closedAsOf` | only if the assertion is absent or older |
| W7 | `move_cycle_state` | carried | carried | displacement |

`zeroStatementChanges`: undated → closure and end hold, no balance (1020). Dated → build trial `[clear_closure, set balance 0@date]`; if trial rem is 0 → closure (plus the zero only when replacing an older assertion) (1024-1025); else write the zero, lifting only an older statement closure (1027-1029).

**Closure writers:** `set_closure` with `nothing_due` or `settled_per_statement` only (from W3/W4). `skipped` has **no engine writer**. **Clearers:** past-due reopen (1124), positive newer statement over `nothing_due` only (1068-1069), zero lift (1029), `unclose` (1140), move (`state.ts:195-199`, which writes `closedRedacted: false`). **Redaction, undo, disconnect, delete data, user answers:** no writer built; `closedRedacted: true` and `openRedacted` are never produced by the engine.

**Lifecycle.**

| From | To | By |
|---|---|---|
| no balance, open | balance X>0 | W1 |
| no balance, open | closed (no balance) | W3/W4 with trial rem 0 |
| no balance, open | balance 0, open | W3/W4 with add-back; W5 |
| balance X | balance Y (newer) | W1, W2; W3/W4 |
| balance X | closed + balance 0 | W3 (`replace`) |
| balance X | closed, X kept | W4 (earlier cycle, no `replace`) |
| closed (statement) | balance 0 open | W6 |
| closed (statement) | balance X open | W1; W2 (`nothing_due` only) |
| closed `settled_per_statement` or `skipped` | unchanged by a positive own statement | 1068 |
| closed (statement) | closed `nothing_due` | newer $0 own statement |

**Routes to a $0.00 figure** (observed, `runs/M04.txt`, `M07.txt`). Each run with other counted E payments totalling 40, 100 and 150 against expected 100; "f" = an extra 100 that failed on 10-28.

| Route | Resulting cycle | rem at 40 / 100 / 150 |
|---|---|---|
| a: own $0 (10-12) after f failed later | bal 0@10-12, open, **expected 0** | 100 / 100 / 100 |
| b: own $0 over older balance 20 | bal 0@10-12, closed `nothing_due`, expected 0 | 0 / 0 / 0 |
| c: own $0 closes, f returns after | bal 0@10-12 (W6), open, expected 0 | 100 / 100 / 100 |
| d: next statement $0 past due, f already failed after | bal 0@10-25, open, expected 100 | 100 / 100 / 100 |
| e: next statement $0 past due, cycle settled by payments | at 40 (not settled) closed `settled_per_statement`; at 100/150 bal 0@10-25 open | 0 / 0 / 0 |
| f: next statement $0 past due over older balance 20 | closed `settled_per_statement`, **stored balance stays 20**, reads 0 | 0 / 0 / 0 |
| g: own $0 closes, no earlier balance | closed, **no balance stored**, expected 0; read as $0 only via `unclose` | 0 / 0 / 0 |

A past-due claim of $0.00 writes nothing to the cycle it is about (it is the trigger for W4/W5 instead).

**Meaning of a stored number.** The same field holds: a past-due remainder (W1), a whole-bill or minimum-due statement amount (W2), "nothing due" (W3-W6). The record does not say which; `decisionId` is null from the engine.

**Reach:** enumerated writers; observed routes.
**Coverage:** searched `engine/` for every change kind above; unbuilt writers excluded.

# Group 2

## M05. A failure or return dated after a statement (Path trace)

**Path.**
1. `decide` (`decide.ts:168-204`) canonicalizes and resolves the owner; a correction is matched to a payment (`owner.ts:696` `resolveCorrection`).
2. `correctionFacts` (`decide.ts:507-530`): `cycle` closed if `closedBy` set or combined settled (501-505); **coverage** on a trial state = correction changes plus `statementClosureAsBalance` → `combined.settled` (517-518); `dateKnown` false when the date is a `sent` date later than the balance's `asOf`, or the closure is undated (496-499, 521-523).
3. Rule, `engine/rules.ts:76-145`: `R5.review` (unverified or probation), `R6.no_owner`, `R6.several`, `same_email`, `R6.already_ended`, `R6.date_unknown`, `R6.failed.reopen` (closed and uncovered), `failed.correct`, `failed.reconcile`, `cancelled.reopen/accepted/correct`, `R6.open.alert`.
4. Changes: `set_attempt_status` (failed/cancelled, `endedOn`), `reverse_allocation`, `put_overlay` failed when paired (`decide.ts:402-438`); `unclose` on reopen (1140); `end_hold` only if hold fields are stored (1141, 565-568).
5. Effects (1142-1144): `payment_failed` high (alert), `payment_reopened` high, `payment_corrected` medium. **No card** on reopen, correct or alert. Cards only from reconcile, date-unknown (`which_payment_failed`, 735-750) and review.
6. State: attempt accepted→failed/cancelled; allocation live→reversed; closure removed and balance 0@`closedAsOf` written on reopen of a closed cycle. An existing balance is never edited by a failure.

**Matrix** (observed, `runs/M05-matrix.txt`: failed payment 100 paid 10-09/10/11, failed on or after that date; statement/balance date 10-10; other payments none, one 100 (10-05), or 60 (10-05) + 30 (10-12)).

| Cycle before | Fail ≤ 10-10, or paid 10-11 | Paid ≤ 10-10 and failed 10-11 |
|---|---|---|
| balance 20 (open) | `R6.open.alert`, rem 20 (if the cycle read settled, e.g. paid 10-11 alone or with 90 others: `failed.reopen`/`correct`) | others none/100: alert, rem **120**; others 90: `failed.reopen`, rem 90 |
| balance 0 | `failed.correct`, rem 0 | `failed.reopen`: others none → 100; others 100 → **100**; others 90 → 70 |
| closed `nothing_due` or `settled_per_statement` | `failed.correct`, stays closed, rem 0 | `failed.reopen`, `clear_closure` + balance 0@10-10: rem 100 / **100** / 70 |
| closed, no `closedAsOf` | `R6.date_unknown`: card `which_payment_failed`, effect needs_review, no change, rem 0 | same |
| `skipped` | `failed.correct`, stays skipped, rem 0 | same |

The nine timing pairs collapse to these two columns: a payment made after the statement date gets no add-back whenever its failure is dated.

Specific rows that differ (with `balance 20`, `others 90`, fail 10-11: rem 90 = 20 + 100 − 30).

**Other claim forms** (observed, `runs/M05-forms.txt`; one other 50, failed 100 paid 10-09, event 10-11):

| Form | balance 20 | balance 0 / statement-closed |
|---|---|---|
| returned, failed, cancelled, no amount (confirmation number given) | alert, rem 120 | reopen (`cancelled.accepted` for cancellation), rem 100 |
| date is a `sent` date ≤ asOf | alert, rem 20 | correct, rem 0 |
| `sent` date > asOf | `date_unknown` card, no change | same |
| no confirmation number, one payment fits | alert, rem 120 | reopen, rem 100 |
| no confirmation, no amount | alert with **no** changes | `failed.reconcile` card, no change |
| cancellation of a scheduled payment | rem unchanged (20) | correct, rem 0 |
| cancellation of an assumed payment | rem 120 | reopen, rem 100 (undated closure and skipped: correct, 0) |
| second notice | `R6.already_ended`, attach evidence only | same (undated closure: `date_unknown`) |

**Open with no balance:** `R6.open.alert` or `failed.reopen`/`correct` by coverage, rem = expected − standing (M10).
**Reminders:** no `set_hold` or hold field arose; `end_hold` is emitted only if stored.

**Tests that pin:** `reviewCycle16.test.ts:32-86` ($0 statement then return dated after: reopen 100; on/before: correct; sent after: reconcile; cancel: reopen; undated: reconcile); `reviewCycle17.test.ts:32-72,106-121`; `decideStatements.test.ts` S-32, S-36; `decideCorrections.test.ts` S-07..S-35; `combined.test.ts:86-133` (S-41); `reviewCycle18.test.ts` S-75 (2052-), S-76 (2151-2332). I found no test of a failure on a `skipped` cycle that asserts figures (several use `skipped` seeds as guards).

**Reach:** observed matrix; rules enumerated; `R5.review` and `R6.several` derived (the latter observed in M06 H8).
**Coverage:** both statement-closure kinds, balance, undated, skipped, open; unverified and probation not run.

## M06. Arrival order and coverage (Joint consistency)

**Inputs.** Receipts: A (conf C1, 10-03), B (C2, 10-04), C (C3, 10-05). Failure: `returned`, C1, 10-08. Statement: K's own, `statement_balance` locator, dated **10-06** or **10-12**. K seeded with statement date 09-25 (and expected 100 unless said). Every permutation run: 14,220 orders, one row each in `runs/M06-ORDERS.tsv` (history, order, rules, cards, alerts, attempts, allocations, holds, balance, closure, expected, all combined fields). H8b is in `runs/M06-H8b.txt`.

Histories: H1 A=100. H2 A=B=100. H3 A=B=50. H4a A=40 fails, B = 99.99 / 100 / 100.01. H4b A=40 fails, B=50, C=49.99 / 50 / 50.01.

### What determines each order's result (H1-H4, any statement amount)
- **A read before the failure:** A is stored, then marked failed and its allocation reversed. Effect `reopened` or `corrected` (by whether the cycle reads covered without it).
- **Failure read before A:** nothing to mark (`R6.open.alert`, effect `failed`; or, when another payment is stored or the cycle is closed, `R6.failed.reconcile` with card `which_payment_failed`, effect `needs_review`). A is later `R9.kept_as_evidence`: **no attempt is ever stored**.
- **A receipt read after the statement** is asked (`R9.ask`; card `early_payment` or `ask`), recorded by P3. Before the statement it is Auto (`payment_row`) or, for a second equal payment, asked (`another_payment_email`).

So attempts, allocations, cards and alerts differ by order in every main history. Figures:

| Statement | Order class | H1 | H2 | H3 | H4a, H4b (all three amounts) |
|---|---|---|---|---|---|
| $0.00 @10-06 | A before failure | bal 0@10-06, open, **rem 100** | rem **100** (counted 100) | rem **50** | rem **40** |
| $0.00 @10-06 | failure before A | closed `nothing_due`, **rem 0** settled | 0 | 0 | 0 |
| $0.00 @10-12 | both | closed `nothing_due`, rem 0 | 0 | 0 | 0 |
| $0.01 either date | both | expected 0.01, rem 0.01 | 0 | 0 | 0 |
| $20.00 either date | both | expected 20, rem 20 | 0 | 0 | 0 |

`owed` = the statement amount; counted and totals are the standing payments in both classes; no retained balance except where shown.

**Ending alike?** Figures: all orders alike except **$0.00 dated 10-06**, where `bal, closed, rem, settled, basis, notYetScheduled` differ. Attempts, allocations, cards, alerts: differ in every history. Explanation: the kept-as-evidence branch (`decide`/`owner` classification of a receipt matching a reported failure) removes the failed row, so the zero trial has no add-back (`combine.ts:157-158`) and `zeroStatementChanges` closes (`decide.ts:1024`).

**Reminder holds:** none in any order; no `set_hold`/`end_hold` change arose.

**6. No expected amount; expected different from the statements' total** (user-settled 80, `replacedCents` 100): identical figure classes to the table above. The $0 statement writes `expected 0` and deletes the settled amount, so 80 has no effect afterwards.

**7a. Failed payment later paid again** (equal amount on 10-09; H1, H2, H3, H4a-10000) and **7b. payment dated after the statement** (10-13): rem 0 settled in every order and every statement amount. With $0@10-06 the stored shape differs: `bal 0@10-06` open (basis balance) when the statement is read before the repeat receipt and A was stored before the failure (3 of 12 receipt-first orders in H1); otherwise closed `nothing_due`.

**8. H2 with BillTap payments** (p1 paid 10-03, p2 10-04):

*Through receipt emails* (`runs/M06-ORDERS.tsv`, `H8 ...`):
- BillTap holds **one** of them (p1 or p2, linked or not): both receipts attach to that entry (`R9.user_payment`); **no email attempt is created**; the failure marks the entry. $0@10-06: rem 100, open. $0@10-12: rem 0, closed. $0.01: rem 0.01. $20: rem 20. All orders alike in figures.
- BillTap holds **both**, $0@10-06, 24 orders:

| Where the failure falls | orders | cycle | counted | rem |
|---|---|---|---|---|
| after A's receipt | 12 | bal 0@10-06 | [B100] | 100 |
| after B's, before A's (linked) | 4 | bal 0@10-06 | [B100] | 100 |
| after B's, before A's (unlinked) | 4 | bal 0@10-06 | [B100, E100] | 100 |
| before both | 8 | closed `nothing_due` (`R6.several`, card `which_payment_failed`, nothing marked) | [B100, B100] | **0** |

 (The linked/unlinked rows are 4 each in their own run.) $0@10-12, $0.01, $20: rem as for H2 but counted and totals differ by order ([B100] or [B100,B100]).

*With stored attempts plus BillTap payments* (only failure and statement events; p1, p2, or both; linked or not): both orders give the same figures in all 36 cases: $0@10-06 rem 100 (counted E100 or B100); $0@10-12 rem 0 closed; $0.01 and $20 rem 0. Rules differ (`failed.correct` when the failure is first; `failed.reopen` or `correct` when the statement is first).

**Expected by hand:** see M12 table. **Reach:** observed. **Surprises:** finding 6 (second transfer absorbed by one entry).
**Coverage:** H1-H7 all permutations, both statement dates, three amounts, three expected variants (H7 with expected 100 only); H8 both ways. Repeat in H7 run only for equal amounts.

## M07. How a statement closes a cycle (Path trace)

**Sites.**

| Site | Effect | Test | State used |
|---|---|---|---|
| own cycle zero, `decide.ts:1075-1077` | close `nothing_due`, or write zero | trial `rem == 0` (1024); flags ignored | trial |
| earlier cycles, 1086-1113 | close `settled_per_statement`, write zero, retain zero, or card `earlier_open` | stored `combined.settled` (1092), then `olderThanBalance`, then trial | stored, then trial |
| own positive, 1067-1073 | lift `nothing_due`; write/replace balance | stored `closedBy`, dates | stored |
| past due, 1117-1135 | write balance, clear closure, card `past_due_after_payments` | `contradicts`: amount > counted paid after the date (532-559) | stored |
| correction, 1140 | `unclose` | coverage trial | trial |

**Gates.** A statement sets an amount only if qualifying, agreeing, not uncertain, fresh if template (1035-1036), not stale (1052-1053). `R7.statement` (`rules.ts:151`) has **no probation condition**; unsigned → `R7.unverified`, no change. Earlier-cycle loop needs a $0 past due from the Auto-eligible template's past-due locator, fresh, certain, agreeing (1079-1082); skips own, `dueDate >= statementDate`, canceled (1088). `statement_balance` card or undated → asks.

**Trial states** (enumerated; every `applyChanges`/filtered state outside the stored one):
1. Zero trial (1021-1023): `closedBy`, `closedAsOf` deleted; `balanceAssertion` replaced by `{0, date}`; all else as stored **before** this statement's own `apply_statement`.
2. Coverage trial (517): attempt `lifecycle`, `endedOn`, maybe `linkedPaymentId`; live allocations reversed; failed overlay; then for a dated statement closure, closure removed and zero written if newer.
3. `withoutPayment` (`owner.ts:434-436`; used 449, `decide.ts:353`, 873): all allocations of one attempt removed, to test open/match.
Also `applyChanges` between the proposals of one input (185).

**Failed or flagged payments.** Failed after the date → trial rem > 0 → records zero, no closure. Failed on or before → closes. Flagged with zero rem → closes anyway (trial tests rem, not settled). In the earlier loop a flagged cycle reading rem 0 is "not settled", goes to the trial, and got `apply_statement` only.

**Observed outcomes** (`runs/M07.txt`).
- Own $0: none / full / part / failed-before / scheduled / accepted-after → closed `nothing_due`. Failed-after → bal 0@10-12, open, rem 100. Flagged+full → closed. Probation → closed. Unsigned → nothing. Due-dated → nothing. Older than retained balance → only `apply_statement`.
- Own positive (20, 150): sets expected only; rem = amount − counted.
- Over a closed cycle: undated-closure or `nothing_due`@10-10 + newer positive → lifted, balance written; older → nothing. `settled_per_statement` or `skipped` + positive → **stays closed**, rem 0 while expected 30. Newer $0 over either → `nothing_due`. Balance 20 + newer $0 → replaced and closed.
- Past due on K (20 or 100): open unpaid → alert, balance; open fully paid → reopen, card; payment after the date ≥ amount → `not_contradicted`; any closed kind → reopen and clear (unless contradicted false).
- Next statement $0 past due → earlier K: unsettled → `settled_per_statement`; `statement_balance` card → `earlier_open` card; fully paid → zero retained, open; failed-after → zero, open, rem 100; flagged → nothing; already closed → untouched; balance 20 → closed, 20 kept; undated statement → nothing.

**What can still change a closed cycle:** a failure/cancellation (reopen via `unclose`), a newer past due (reopen), a newer positive own statement (`nothing_due` only), a newer $0 own statement (re-dates), displacement. `skipped`: past due only. An undated closure: failures go to a card.
**Card answers** (`i_paid`, `not_yet`, `skip`): declared only; no handler.

**Reach:** enumerated sites; observed outcomes.
**Coverage:** all `set_closure`/`clear_closure` producers; `R5` review path not run.

## M08. One debt across two cycles (Joint consistency)

**Rules.** No rule links the two cycles' figures. N's expected = N's statement amount, which in these runs includes the past due (50 + pd). The past-due claim is assigned to the previous cycle K (`owner.ts:271-275`) and writes K's balance = pd (`decide.ts:1123`). A $0 past due drives K's closure or zero (1083-1113). K's add-back (`combine.ts:153-158`) is computed independently of pd.

**Table** (observed, `runs/M08.txt`; K paid 100 on 10-03 which fails 10-08 or 10-28; N statement 10-25 of 50+pd; K starting as F-exp = expected 100, F-closed = closed by own $0@10-06, F-bal = balance 100@10-02; both event orders). "no new payment":

| Fail date | pd | K rem | N rem | The failed $100 is in |
|---|---|---|---|---|
| 10-08 | 0 | 0 (F-closed: **0 if failure read first, 100 if statement read first**) | 50 | neither (or K) |
| 10-08 | 20 | 20 | 70 | the $20 is in both |
| 10-08 | 100 | 100 | 150 | **both** |
| 10-28 | 0 | 100 | 50 | K only |
| 10-28 | 20 | **120** | 70 | K; the $20 also in N |
| 10-28 | 100 | **200** | 150 | twice in K, once in N |

For 10-08/pd 0 the stored shape also differs by order (closed `settled_per_statement` vs bal 0@10-25 for F-exp and F-bal).

**New $100 payment on N:** N = 0, 0, 50 for pd 0, 20, 100; K unchanged, so the F-closed order split remains (rem 0 vs 100).
**New $100 payment on K:** K = previous rem less 100 (floor 0), **except** that when the payment is already on K as the N statement is read, the past due is `not_contradicted` and writes no balance:

| Case (pd > 0) | orders writing the past due first → K rem | orders with the payment present first → K rem |
|---|---|---|
| fail 10-28, pd 100 | 100 | 0 |
| fail 10-28, pd 20 | 20 | 0 |
| fail 10-08 | 0 | 0 |

The same split occurs for all three K starts. (For F-closed the second group further splits into bal 0@10-06 and closed, both rem 0.)

**Later operations that change K after N's statement:** a later failure or cancellation (adds back against K's balance date), a newer past due, a newer $0 past due, displacement, a payment dated after K's balance date. Older statement-borne claims are stale (`decide.ts:468-483`).

**Cause of the F-closed split:** reading the statement first, K is closed, hence settled, and the retain branch excludes closed cycles (1095-1097), so no 10-25 zero is recorded; the later failure then adds back against 10-06.

**Reach:** observed. **Coverage:** past due 0/20/100; failure before and after the N statement date; new payment to K, N, none; `statement_balance` card not run.

# Group 3

## M09. Every reader of the cycle figures (Path trace, Other deciders)

**Direct readers** (enumerated: all uses of `combineFacts`/`combinedOf`/`combineCycle` in non-test `src`):

| Field | Reader | Final consumer |
|---|---|---|
| `settled` | `relate.ts:73-77` `isOpen` | `receivedFacts.notOpen` (`decide.ts:346`) → ask or auto; `owner.ts:317,332,449,620` → which cycle a payment goes to, and `early_payment`/other asks |
| `settled` + `countedPayments` | `relate.ts:88-94` `windowOpens` | home cycle and candidates (`owner.ts:286,324,333,482,621,627`), watch/correction end (`relate.ts:117,140`) → which failure ties, whether an entry is held |
| `settled` | `decide.ts:501-505` `isClosed` | correction and past-due `cycle` facts → rule choice → effects |
| `settled` | `decide.ts:517-518` coverage | reopen vs correct |
| `settled` | `decide.ts:1092` | earlier-cycle handling |
| `remainingCents` | `relate.ts:239-261` `matchAmount` (`equal/below/above`) | receipt outcome and its card |
| `remainingCents` | `decide.ts:1024` | closure vs retained zero (stored) |
| `countedPayments` | `decide.ts:540` `paymentsHeld`, `contradicts`; 1097 | past-due rule and card; retain zero |
| `owedCents`, `totalsCents`, `notYetScheduledCents`, `flaggedPayments`, `basis` | **no reader outside `combine.ts`** | leave only through the exports |

Outside `src/engine`: no reader in non-test `src`. `app/types.ts:88-123` declares `EmailCycleView` (with `balanceAsOf`, `closed`), `EmailBillStatus`, `ReminderPlan`, `AttentionItem` — no implementation. `store/` reads none of the combined fields. The module boundary is `engine/index.ts:22`; what the host shows from them cannot be followed here. Derived results that leave a trace: `Decision.inputs.facts` (M11).

**Per reader, by situation.**
- rem 0 vs > 0: `matchAmount` with statement-backed, fixed or unset amounts returns `above` for any positive amount when rem 0, `equal`/`below` otherwise; the zero trial closes only at 0; a variable bill with no statement evidence ignores rem.
- settled with retained balance: treated exactly as any settled cycle (closed for corrections; not open for payments) although `closedBy` is unset.
- settled with a failed payment on it: `isClosed` → closed, so an untied failure goes to reconcile; `windowOpens` moves the next window only if something is still counted.
- rem ≠ owed − counted: no reader subtracts these itself, so none depends on the relation.
- figure changes with no payment/balance/closure record change: host read changes (owed, payments, reconciled, state), overlays, pair status, `toCheck`, or the code revision; readers recompute each time and nothing is notified (no subscriber; derived). Stored closures and zeros written from an earlier rem stay.
- remaining under each basis: readers never read `basis`.

**Other deciders that do not read the result.**

| Site | Test | Disagrees with `settled` when |
|---|---|---|
| `decide.ts:445-460, 761, 1027, 1068` | `closedBy`/`closedAsOf` | cycle settled by payments has no `closedBy` |
| `store/kernel.ts:478-482` `openCycles` | `closedBy === undefined` | payment-settled or zero-balance cycle counts "open" there, closed for `isClosed` |
| `displace.ts:44-48,83` | stored email state; host state `open` | host `settled` with no rows reads unsettled by combine (M02) |
| `relate.ts:74`, `decide.ts:1088`, `owner.ts:286,627` | host `canceled` | combine ignores canceled (rem 100) |
| `combine.ts:370` | host `open` for `needsPlacing` | |
| `decide.ts:347`, 242-246 | `deferred`/`cancelling`, `uncertain` | combine ignores them |
| `owner.ts:292-303` `holdsPayment`, `liveEntries` | presence of live entries | independent of amounts |
| `reconciled`-off `host.remainingCents` | host's own figure | host 30 vs combine 100 (M02) |

**Reach:** enumerated inside this repository; unresolved beyond the export boundary (host repo not mounted).
**Coverage:** every non-test `src` reference.

## M10. Reminders, holds, alerts and questions of one cycle (Outcome writers)

| Output | Operation | Reads | Before/after comparison |
|---|---|---|---|
| hold set | `scheduledChanges` `decide.ts:974-1012` (995, 1008) | outcome rule | no; **`set_hold` stores nothing** (`state.ts:172-174`) |
| hold ended | `end_hold` from auto (874, 896), zero closure (1020, 1025), past due (1125), correction (1141) | `endHold` 565-568: only if hold fields stored | no |
| failure alert | `R6.open.alert` → `payment_failed` (1142); past-due alert (1133) | `cycle` from `isClosed` | no |
| reopen notice | `payment_reopened` (1131, 1142) | closed and uncovered / contradicted | **coverage is a before (`isClosed`) / after (trial) pair** |
| corrected | 1142 | closed and covered | same |
| question opened | `payment_row`, asks, `early_payment`, `which_payment_failed`, `failure_unverified`, `past_due_after_payments`, `earlier_open` | per rule | no |
| question kept/answered/stale, undo, alert withdrawn | **none built**: no `act`, no card state change, no `withdrawn` producer | | |

Within one unit the order is: changes (status, reverse, overlay, unclose, end hold) then effects. Between units `applyChanges` runs, so a later claim of the same email sees the earlier one (185).

**Four transitions** (observed: 18,720 single failure/cancellation runs over expected, none, balance 0, balance 20, closed; `runs/M10.txt`).

| Settled before → after | What appears |
|---|---|
| yes → no | `failed.reopen`, `cancelled.accepted`, `cancelled.reopen`; effect reopened; overlay if paired; clear closure + zero if closed; **no card** |
| no → no | `R6.open.alert`, effect failed (flagged cycles included) |
| yes → yes | `failed.correct`, `cancelled.correct`; effect corrected (medium) |
| no → yes | **never occurred** |

**While the cycle reads settled throughout:** `payment_corrected`; `which_payment_failed` card with needs-review (date unknown, or untied on a settled/closed cycle); `failure_unverified` card (`didnt_go_through`, `did_pay`) for unverified or probation (`rules.ts:76-79`; derived, not run); `already_ended` attaches evidence only. `R6.open.alert` cannot occur there.
**Undo / user answer after the cycle changed:** not built; unresolved by nature.
**Reach:** observed transitions for failure and cancellation only; other writers enumerated. **Coverage:** all `effects.push`/`cards.push` kinds relevant to failures; scheduled-payment hold paths derived.

## M11. Recomputation, storage and replay (Execution model, Already-issued state)

**Stored.** No combined figure is persisted (enumerated: no record field holds rem, settled, basis, totals). Stored results derived from them:

| Stored | Derived from | Producer |
|---|---|---|
| `closedBy`, `closedAsOf`, zero `balanceAssertion` | trial rem / stored settled | `decide.ts:1016-1100` |
| `set_settled_amount` with `replacedCents` | match against combined | 842-852 |
| `Decision.inputs` = `{version 2, facts, context}`; facts include open/closed, coverage, contradicts, paymentsHeld, match | combined | 618; context 1148- includes the embedded state, not a code revision |
| `Decision.contentDigest`, card `cycleRevisions`/`hostFingerprints` | | `records.ts:151,155`; producers are the unbuilt layer |
| `CycleState.cycleRevision` | raised on CycleState, attempt or allocation change (`store/effects.ts:74-160`, `kernel.ts:491-504`); an **overlay raises the bill revision only** (`effects.ts:119-123`) | store |

Store identity checks compare `(decisionId, contentDigest)` (`kernel.ts:206, 422`), never figures. `planDigest` is host-written through its own commit path.

**Order within one input.** Canonicalize state (171) → for each unit: facts on the state after earlier units (stored + trial states) → changes and effects computed from the pre-unit state → `applyChanges` (185) → next unit. Inside a statement unit, the zero trial and the earlier-cycle loop read the state **before** that unit's own `apply_statement`.

**Replay** (`replay.ts:26-59`): requires `inputs.version === 2` (33; decode 77-87), canonicalizes, **recomputes with the current code**, returns `{outcome, ruleId, facts}`. It compares nothing and reports no difference; no `src` caller compares. Tests compare (`fixturesA.ts:306-320`, `permute.ts`).
- Written by `f91b06b` (version 1, `ep-f91` `decide.ts:528`): rejected, throws "unsupported decision inputs version".
- Written by `baa5d7c` (version 2): accepted and recomputed with `9a63d7d` rules; a different outcome would be returned silently.

**Retry, duplicate, restart, rebuild.** Functions are pure; no in-memory figure cache (searched); restart recomputes from records. Same statement again: `sameFigure` → `apply_statement` only (1064-1076; tests S-75 E, S-76). Repeat failure: `R6.already_ended`. Retried event with identical identity: store returns by identity (unbuilt caller). No rebuild-from-events path exists (excluded).

**Rewritten on next read:** nothing. Reads never write. A closure or zero stays until a new claim acts on that cycle.
**Older-era shapes.** `f91b06b` wrote closures unconditionally on a qualifying zero (`ep-f91 decide.ts:903, 926`), so `{closed@D, attempt failed after D}` is producible by it and reads rem 0 at `9a63d7d` (derived). **Observed in any store:** none. Literal cycle states appear only in tests and fixtures (`reviewCycle18.test.ts` seeds; `syntheticS71.json` has no closure or version strings).

**Reach:** enumerated stored fields; replay derived from code. **Coverage:** `replay.ts`, `store/effects.ts`, relevant parts of `store/kernel.ts`.

# Group 4

## M12. What the governing text says (Contract)

Specs are under `context/specs/BillTap-Email-Payment-Detection/`. Authority: specs, then owner rulings, then coordinator rulings (D-014, D-016 are "proposed rules").

| Location | Scope and statement (conditions preserved) |
|---|---|
| 03:19 | Balance assertion = a statement's past-due amount, read as remaining on the statement date |
| 03:21 | "Arrival order never decides what happened to the money." |
| 03:39-50 | decision order; rule 6: tied to one accepted payment and no longer covered → Reopen; others still covering → Correct; several or none-closed → Reconcile; past due for closed cycle → Reopen |
| 03:45 | unverified or probation → Review |
| 03:66-71 | outcome rows (Alert, Reopen, Correct, Review, Ignore) |
| 03:82, 87, 111-112 | enough money; scheduled; debt balance dating; card minimum |
| 03:149 | later $0.00 past due from an eligible template closes an earlier open cycle; statement-balance card asks |
| 03:157 | failure tied: marked failed, allocations reversed, "reopens only if the remaining payments no longer cover it"; receipt dated on or before the failure kept as evidence |
| 03:158-160 | ambiguous → ask; same day failure wins; past due counts only against earlier payments; dates unreadable → Ask |
| 03:161 | past-due amount: cycle owes it less payments after the statement date; return dated after adds back; on or before already in it; sent-date rules; newer statement replaces |
| 05:101, 230, 248, 263 | outcome table; ROLE-08; CYC-03 partial; CYC-18 verified $0.00 due (credit balance) on open cycle → nothing due |
| 05:266, 274, 275, 286 | CYC-21, 29, 30, 41 |
| 05:354, 363, 380, 381 | SEQ-13, 22, 39, 40 |
| 05:440, 441, 464, 499, 504 | MN-03; **MN-04 "A late failure notice for one payment never reopens a bill that another payment covers."**; MN-27; MN-62 balance never reduced again by reflected payments; MN-67 |
| 01:52, 127, 137 | reopen only if no other payment covers; past-due copy; settled-per-statement copy |
| 02:196-198, 237-239 | $0.00 masks past-due phrase; precedence; field meanings |
| 07:308, 395, 455, 472, 571 | card target; debt view; links; delete email data; prove exercises 20-22 |
| 07:366-381 | combined view steps 1-8: owed = expected else `owedCents − adjustmentCents` (377); past-due balance rule (378); floor 0, settled when 0 and none flagged (379) |
| 08:370-371, 488-518 | `combineCycle` = 07 steps with DD-38/DD-45 for the no-expected branch |
| 04 DD-06, 25, 28, 38, 45 | one function; "Yes, I paid" amount; past due splits into two claims; BillTap side; settle rule |
| NOTES 322-345, 733-752 | explicit $0.00 closes `nothing_due`; old open cycles; balance assertion; A30: a statement closure **is** a $0.00 balance as of its date; A31 |
| `CONTRACTS.md` | lists the built functions; adds no money rule |
| D-014 | a dated $0.00 closes only if nothing is owed as of its date; else records $0 and closes nothing; flags do not block; cites 03:161, 03:21, D-012 |
| D-016 | only where the balance figure is exactly $0.00: owes the smaller of (07 step 5) and (cycle amount less standing payments, step 4); above $0 as before. States its own limit: trusts BillTap's amount |

**Worked examples by hand.**
- 07:383 and CYC-41: 50+50 on 100 → 0. $20 past due Nov 1 → 20 (earlier payments not subtracted). $10 on Nov 3 → 20−10 = 10. Same statement again → 10. Another $10 → 0 (CYC-41: 0, 20, 10, 10, 0). One $50 returned Nov 4: after first $10 step, 20 + 50 − 10 = 60. Returned Oct 28: in balance → 10. No date → Reconcile.
- 07:545 ex20: → $20, ask. 07:548 ex23: card bill paid, debt balance stays 925 (not a cycle figure).
- 07:554 ex29: 10, 10, 0; return Oct 28 → 0 (already in balance); Nov 4 → +50 = 50.
- 07:558 ex33 / SYNC-35: 20 + 50 = **70**.
- 07:559 ex34 / SYNC-36: two entered $50, one return, delete data → 100 − 50 = **50**, returned one flagged; variant after past due → both flagged, **100**.
- 07:564 ex39: card minimum $35 is the expected amount. CYC-21: 90 as whole bill → 0; as partial on a $100 statement → 10.

**M06 histories against text.** S161 = 03:161/07 step 5 read literally; MN = 05:441, 03:48/157, 01:52; S4 = 07 step 4; D14/D16 the rulings. "Owed" below is cycle K.
- **Statement dated 10-12 (after failure), $0:** S161 ("on or before is already in the balance") and D-014: **0** for H1-H4. D-016: 0. Note for H1 this follows the biller's figure although nothing stands.
- **Statement dated 10-06 (before failure), $0:** 03:161 speaks of *past-due* amounts; applying it to a $0 "due" statement comes from NOTES A30 and D-014, not the spec's words.

| History | S161 / step 5 | MN-04 / 157 | step 4 | D-016 |
|---|---|---|---|---|
| H1 | 100 | not covered → reopen | 100 | 100 (same) |
| H2 | **100** | **covered → 0** | 0 | 0 (**differ** from S161) |
| H3 | 50 | reopen | 50 | 50 (same) |
| H4, standing 99.99 | 40 | reopen, amount not stated | 0.01 | **0.01** (differ) |
| H4, standing 100 | 40 | 0 | 0 | 0 (differ) |
| H4, standing 100.01 | 40 | 0 | 0 | 0 (differ) |

- **$0.01 / $20.00 statement balance (no past due):** step 4: H1 0.01 / 20; H2-H4 0. No rule in 03:161 applies (not past due). D-014 cites a D-012 ("a newer statement's figure is the balance as of its date", with add-back) whose text was **not supplied**; if it applies, a 10-06 statement of $20 gives H1 120, a different result. **Gap.**
- **No expected:** step 4 uses BillTap's amount less adjustments (07:377; DD-38 narrows it); same results at amount 100.
- **Expected ≠ statements' total (80 settled):** H1 10-06: S161 100, D-016 min(100, 80) = **80**; H3: S161 50, D-016 min(50, 30) = **30**. Which "cycle's own amount" applies after a $0 statement itself sets expected to 0 is **not stated** (the code then keeps only `host.owedCents` besides).
- **H7:** repeat payment after the statement: 0 + 100 − 100 = 0 by all; 10-12 statement: 0. Consistent.
- **H8:** one transfer counts once (07:374, DD-30), so same as H2: S161 100 vs MN-04/D-016 0.
- **Arrival order:** 03:21 and D-014 require every order of each history to agree. The code does not for $0@10-06 (M06).

**Code against these.** $0@10-06: receipt-first orders give H2 100 (matches S161, not D-016/MN-04), H4 40 (matches S161, not D-016); failure-first orders give 0 (matches D-016 for H2, H4-100, H4-100.01; not for H1, H3 or H4-99.99).

**Reach:** located by search of specs and refs for balance, past due, zero, return/failure, expected, combined, closure, order; hand arithmetic mine. **Coverage:** 03, 05, 07 examples and rows above; 04/06 data and compliance text not read exhaustively.

## M13. Tests and generators (Contract)

All under `src/engine/__tests__/` unless stated. "Source" is as each file states it.

| File / group | History → asserted | Expected figure from |
|---|---|---|
| `combined.test.ts:37-85` S-40 | 07 example → 0, 20, 10, 10, 0 | scenario files under `items/` (header 1-3; **withheld from me**); matches 07:383 |
| `:86-133` S-41 | one of two $50 returned Oct 28 / Nov 4 / Nov 1 / undated, two bases → X 10/60/10/10, Y 0/50/0/0 | same |
| `:134-` S-42 | MN-62 → 20, 20, 10, same, 15, 5 | same |
| `:180-309` S-43..46 | exercises 33, 34, 37 | same |
| `:310-699` S-47..57 | BillTap settle table | same |
| `:700-822` S-58, S-59 | linked pair counted once; CYC-21 | same |
| `:823-` S-65, S-66 | facts from records (rows, expected, balanceAsOf, closed) | same |
| `decideCombined.test.ts:77,157` | coverage with pair; not-yet-scheduled | scenarios |
| `decideCorrections.test.ts`, `decideStatements.test.ts`, `decideOutcomes.test.ts`, `decideOwners.test.ts` | rules, changes, effects; few figures (S-25 MN-04; S-32 $20 past-due reopen) | scenarios |
| `matching.test.ts:79-238` S-60, S-61 | equal/above/below against remaining | scenarios |
| `displace.test.ts:81-242` | closure/balance moves | scenarios |
| `outcomeTable.test.ts:154` + `oracle.ts` | facts → outcome, no money | oracle written from 03's words |
| `permute.ts`, `fixturesA.ts:306-320` | reorder input **collections** and replay; not delivery order | self-consistency |
| `reviewCycle1-17` | targeted regressions; money in 2, 7, 10, 16 (`:32-86`), 17 | hand values in tests |
| `reviewCycle18.test.ts` (header line 2: figures worked from specs) | S-69 (852), S-70 (997), S-71 (1089, 1221; `syntheticS71.json`), S-72..74, S-75 A-J (2052), S-76 (2151, 2255, 2333), S-77 (2394), S-78 (2678-3112), S-79 (3344, 3426, 3450, 3487, 3534), S-80 (3767-3954), S-81 (3998), S-82 (4390) | specs and rulings by comment; order comparisons self-referential |

Order independence pinned as *not* holding: S-76 "sent-date return retains the pinned order dependence" (2255-2331) and S-79 10w (3450: reading order decides without a next statement).
Elsewhere: `scripts/__tests__/check.test.ts` and `src/testing/storeSuite.ts` assert no money figures.

**Generators** (`reviewCycle18.test.ts`; LCG `generator79`, 3527-3532):

| Generator | Can produce | Cannot | Asserts |
|---|---|---|---|
| (1) 3594-3623, 160 cases, seed 79 | 3 cycles (due Oct/Nov/Dec 15); 2-3 distinct payments from {30,41,52,63,74}, forms H/E/PL/PI; states: expected 90, balance **0 or 60**, closed `nothing_due`/`settled_per_statement`, skipped, none; statement dates; owed 100 or 200; returns around window ends | expected equal to a payment sum on purpose; other balances; more than 3 payments; delivered receipts or statements; cancellations; flagged; no-expected vs expected chosen independently of balance | ended payments (against its own window arithmetic) and money **equal across orders**, no literal |
| (2) 3625-3649, 60 cases, seed 1079 | 2 transfers, receipts and returns from nothing; L statement 80, K none | any K balance or statement, $0, closure, BillTap payments | literal `[200−total, total]` for K, `[80,0]` for L |
| (3) 3651-3664, 300 cases, seed 2079 | states without next statement | money | correction end equals ordinary end |

So no generator delivers a statement in a permuted order, and none compares figures with a text-derived value under a $0 balance except through equality.

**Instrumented probe** (every `combineFacts` call in the suite with balance 0 and rem > 0, 600 calls): the only test reaching a state where `rem > max(0, host.owedCents − Σcounted)` (the D-016 bound, taking `host.owedCents` as the cycle's amount) is S-79 generator (1) (e.g. rem 126 with owed 100), which asserts only order equality. Balance-0-with-rem-equal-to-bound states appear in `reviewCycle2, 7, 10, 16, 17, 18`.

**M06 histories → tests.**

| History | Covered by | Not covered |
|---|---|---|
| H1 | `reviewCycle16:32-86`, S-76 own-cycle (stored attempt) | failure read before receipt, with a $0 statement |
| H2 | generator (1) at random | any literal figure |
| H3 | S-75 B (40/60 seed, zero-closed) → 40, then 45-payment case | delivery orders |
| H4 | — | all |
| H5 | S-40, S-41 (seeded $20 past due) | $0.01; statement-balance variants of H1-H4 |
| H6 | S-59 (settled amount, not this history) | expected ≠ total with a $0 statement |
| H7 | S-24/S-25 retry, no $0 statement | with a $0 statement |
| H8 | S-76 forms H/P (one BillTap transfer) | two transfers, BillTap holding one or both, linked or not |

**Reach:** enumerated files and generator domains; the per-test figure list is by group, not every assertion. **Coverage:** every test file listed; bodies of `reviewCycle3-6, 8, 9, 11-15` skimmed by title and search only.

---

# Cross-mission notes
- Findings 1-6 in §0.1.
- A $0.00 own statement changes `owedCents` to 0 while `rem` can be 100 (M01, M04 a/c).
- A positive statement leaves a `settled_per_statement` or `skipped` cycle closed (M07).
- Host `settled` with no rows reads unsettled (M02).
- Unlinked pair halves that disagree give different rem by branch (M03).

# Partial or cold
None cold. **M13 is partial**: its list is complete by file, but asserted figures are tabulated by group, not test by test, and the bodies of `reviewCycle3-6, 8, 9, 11-15` were only searched by title; reading those files and listing each money assertion with its stated source would settle it. Other limits a reader should weigh, with what would settle each:
- **M09:** what the host does with exported fields — needs the unbuilt application layer or a host consumer; neither exists to read here.
- **M10:** undo and user answers on a changed cycle — nothing built to observe.
- **M11:** whether any older-era stored shape exists in a real store — needs a store snapshot; none is readable here.
- **M12:** D-012's text (cited by D-014) was not supplied; it decides the positive-statement case.
- **M13:** expected values attributed to `items/…/scenarios/` could not be checked (withheld); not every assertion in cycles 1-15 was tabulated.
