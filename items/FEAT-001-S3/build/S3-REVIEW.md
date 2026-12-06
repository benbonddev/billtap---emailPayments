

## Cycle 15: candidate `6151699` (reviewer read a detached checkout of it)

Verdict: P0 0, P1 3, P2 2. Overall residual risk HIGH. Reviewer: a fresh blind Opus subagent (effort high),
`review-with-risk`, the same minimal handoff. Returned verbatim below; dispositions after it.

````text
# Risk Review: FEAT-001-S3 engine I (`src/engine/*`, `src/records/records.ts`), review cycle 15

**Change Intent**: This adds the pure decision engine. It turns an email's claims into facts, picks the first matching outcome rule, and builds proposals: changes, cards and effects. It also adds owner resolution, the combined cycle view, applying state, displacement and replay. `CycleState` gains `statementDate` and `closedAsOf`.
**Files Reviewed**: types.ts, facts.ts, rules.ts, owner.ts, relate.ts, decide.ts, combine.ts, state.ts, displace.ts, replay.ts, index.ts (all under `src/engine/`), and `src/records/records.ts`. Checked out at `6151699` (detached HEAD), compared with the S2 base `c257dc5`.
**Findings**: P1: 3 · P2: 2 · P3: 0

**Baseline**: `tsc --noEmit` is clean and `jest` passes 716 of 716. Every finding below was reproduced with a throwaway Jest probe in `/tmp` that uses the repo's `fixturesA` builders. The probes are deleted and the repo is unchanged (`git status` is clean).

---

### [P1] A confirmed scheduled payment on a variable bill closes the cycle as "assumed from the usual range" with the setting off, or with an out-of-range amount

**Impact**: This produces a false "paid". Take a variable bill with no statement, last paid $100, with the usual-range setting off. A verified notice for $40 creates a scheduled attempt (`R8.notice`, money `below`). When its receipt arrives, the rule is `R9.same_payment`, the outcome is `auto`, and the change is `set_settled_amount {4000, basis: 'assumed_from_range', replacedCents: 10000}`. The cycle then reads `settled: true, remainingCents: 0`, so the reminder for the roughly $60 still owed is suppressed. The same happens for `in_range_off` and `no_basis`, and for a $200 payment against a $100 last-paid amount (`out_of_range`).

The spec gives that basis only "with the user's setting on". See 03 line 18 (Settled amount) and line 110 ("It stays off unless the user turns it on … With it on, Auto … closes the cycle"). See also line 87: a partial scheduled amount counts toward the balance, so it should not settle the bill.

**Evidence**:
- `src/engine/rules.ts:49`: `confirmMatch` only rejects `below` and `above`, so `in_range_off`, `out_of_range` and `no_basis` all reach `R9.same_payment` (`:170-173`).
- `src/engine/decide.ts:674-681`: `variableSettlement` checks only `amount.kind === 'varies'` and that no expected, settled or asserted amount exists. It never reads `binding.rangeIsWholeBill` or the match.
- `decide.ts:702` applies it on every upgrade.
- `R9.auto` is safe only because its rule requires `in_range_on` for this case. The cycle 14 extension to confirmations did not carry that condition over.
- The only test is `reviewCycle14.test.ts:84-96`, which uses `rangeIsWholeBill: true`.

**Fix direction**: Settle a confirmation on a variable bill only under the same conditions R9.auto needs (setting on and `in_range_on`). Otherwise count the payment without writing a settled amount, or ask.
**Confidence**: high

---

### [P1] A past-due claim that comes with a statement claim in the same event is ignored when no occurrence is due on or after the statement date

**Impact**: Cycle 14 made a past due on the last cycle in the read reopen the cycle. That works only when the past-due claim is alone in its event. In a normal statement email that carries both a statement claim and a past-due claim, the statement claim (rank 0) is the primary claim. `resolveStatement` returns null for it, so the event has no owner and the unit is decided as `0:owner`, `R6.no_owner`, `ignore`.

Reproduced with a settled one-time bill due Nov 15, paid Nov 10, and a $100 past due dated Nov 24:
- Past-due claim alone: `R6.past_due.reopen`, with `set_balance_assertion` and a `past_due_after_payments` card.
- Statement and past-due claims together: `R6.no_owner`, `ignore`.

The false "paid" stands, which breaks principle 7.

**Evidence**:
- `src/engine/owner.ts:178-185`: the "latest occurrence due before it" fallback applies only when `claim.kind === 'past_due'`.
- Ownership is judged by `primaryClaim` (`owner.ts:113-115`, `resolveCandidate` at `:156-160`).
- `decide.ts:75-89` and `refineUnit` at `decide.ts:473` deliberately keep the past-due claim on the event's resolution (C15-4), so it never gets its own fallback.
- The only test is `reviewCycle14.test.ts:116-131`, which covers the lone claim.

**Fix direction**: When the statement claim resolves to no occurrence but its event also carries a past-due claim, resolve the past-due claim by the A28 fallback rather than dropping the whole event.
**Confidence**: high

---

### [P1] The combined view lists a failed email payment once per allocation it ever had, which double-counts the add-back against a statement balance

**Impact**: `cycleFacts` pushes one failed or cancelled row for every allocation of the attempt on the cycle, including allocations that were reversed before the failure.

The ordinary flow produces two allocations on one cycle: a notice moves the date within the cycle, which reverses the first allocation and creates a new one (`decide.ts:811-819`). Reproduced end to end on a $100 bill:
1. The notice moves the payment from Nov 10 to Nov 12 (`R8.pending`, reverse then allocate on the same cycle).
2. The receipt confirms it (`R9.same_payment`).
3. A past due as of Nov 20 reopens the cycle with a balance of 10000.
4. A return dated Nov 25 arrives.

`cycleFacts(NOV).emailPayments` then holds two identical `att-s` failed rows, and `combineFacts` gives `remainingCents: 30000`. By the add-back formula (balance 10000 + payment 10000) it should be 20000, so the user is told they owe an extra full payment. Surfaces that read the same rows also show the duplicate.

**Evidence**:
- `src/engine/combine.ts:300-312`: the accepted branch skips reversed allocations (`:304`), but the failed or cancelled branch (`:308-311`) has no such filter and nothing removes duplicates by `ref`.
- The add-back sums every row: `combine.ts:155-156`.

**Fix direction**: Emit at most one row per attempt per cycle for ended attempts, for example from its last allocation.
**Confidence**: high

---

### [P2] A receipt or notice for the next cycle is matched to a payment in an earlier cycle within 5 days (weekly bills)

**Impact**: Take a weekly bill: the user marked $50 paid on Nov 3 for the cycle due Nov 4, and the next cycle is due Nov 11.
- A verified $50 receipt dated Nov 8 gives `R9.user_payment`, `auto`, and puts a `confirmed` overlay on the Nov 3 entry. The new payment is never recorded.
- A verified $50 notice scheduled for Nov 8 gives `R8.same_payment` and is ignored, so no scheduled attempt and no hold are recorded.

03 line 33 and line 28 require "the same cycle and amount". The cost is a missed detection: the reminder fires, and the wrong payment carries the evidence.

**Evidence**:
- `src/engine/owner.ts:451-467` (receipt step 4: "on whatever cycle").
- `owner.ts:543-553` (scheduled claim against the user's entries) and `owner.ts:534-536` (accepted attempts, `near`).
- `relate.ts:128` (`samePaymentAsAttempt` for accepted attempts, with no cycle condition).

**Fix direction**: Tie the ±5-day test to the claim's cycle, or at least exclude a payment on a cycle other than the one whose window holds the claim's date.
**Confidence**: high (reproduced). The impact is smaller on monthly bills.

---

### [P2] A failed user entry counts as a "held" payment, so a retry receipt asks "receipt differs / update entry" instead of being recorded

**Impact**: Take a $100 fixed bill where the user's Nov 1 entry failed (failed overlay dated Nov 4) and the cycle is open. A verified $100 receipt dated Nov 12 gives `R9.ask` with a `receipt_differs` card whose actions include `update_entry`. The user is offered to rewrite a payment that failed. The Auto row's condition is "the cycle has no other accepted payment", and a failed entry is not accepted. The email side of the same check does filter to `status === 'accepted'`.

**Evidence**:
- `src/engine/owner.ts:325-329`: `heldPayment` takes any entry in `o.payments`, with no failed-overlay, failed-pair or flagged filter.
- The email side at `:330` does filter.
- `holdsPayment` (`owner.ts:220-222`), used by `receiptCycle` and `assignReceipt`, also counts failed entries.

**Fix direction**: Skip entries that `entryEnded` reports as ended, and any not counted, in both places.
**Confidence**: high

---

## Test Gaps

- `decide.ts:variableSettlement` / `rules.ts:confirmMatch`: no confirmation test on a variable bill with `rangeIsWholeBill: false` or an out-of-range amount (P1 #1).
- `owner.ts:resolveStatement`: no test for a statement and past-due pair on the last cycle in the read (P1 #2).
- `combine.ts:cycleFacts`: no test for an attempt with more than one allocation on one cycle, whether rescheduled within the cycle or placed again after reversal, that then fails or is cancelled. The test should also check the balance-path add-back (P1 #3).
- `owner.ts` steps 4 and 5 and `resolveScheduled`: no test on a weekly or biweekly bill where a next-cycle claim falls within 5 days of the previous cycle's payment (P2 #4).
- `owner.ts:heldPayment`: no test for a new receipt on a cycle whose only entry failed (P2 #5).

## Residual Risk

**Overall**: HIGH

There are three P1s in money-flow paths: a false settlement, a past due silently dropped, and an overstated remaining amount. Each was reproduced through `decide` and `applyChanges`. Severity assumes S6 maps `set_settled_amount` and the combined view to surfaces unchanged. Two areas were not fully verified. One is replay fidelity when units an event gains on re-resolution are decided in the "left" pass against a stale owner (`decide.ts:126-133`, `replay.ts:43-57`). The other is displacement of cycles that hold only cycle-state fields alongside payments.

## Dismissed

- **`statementChanges` clears a `nothing_due` closure from an older statement only through `sets`**: Refuted as a defect. A generic or unqualified amount must not change the bill (principle 4).
- **`unclose` overwrites a newer balance assertion**: Refuted. `decide.ts:615` keeps the newer one.
- **`put_overlay` loses the user's own correction on failure**: Refuted. `state.ts:210-214` carries the amount and date forward.
- **An early receipt confirming a scheduled payment shows "same payment or a second one?" rather than the early-payment card (`askCard`, `decide.ts:753-775`)**: It still asks and never reaches Auto, so it meets 03 line 142. Wording only, not a risk.

---

**Process note for the coordinator**: Besides the dispatched files and `CLAUDE.md`, I read the review skill and the engine tests and fixtures (for the probes). I also grepped spec files 03 and 05 for the rows quoted above. I opened `items/FEAT-001-S3/NEXT.md` once while finding the base commit. It summarises earlier cycles only by count and theme. I did not open `build/S3-REVIEW.md`, `S3-DESIGN-NOTES.md` or the scenario files. No file in the workspace was written.
````

### Cycle 15 dispositions

Each finding was checked against cycles 1 to 14, the design notes and 03. Two P1s are gaps A28 left (its variable
settlement lacked R9.auto's condition; its past-due rule missed a past due that shares its event with a statement),
and one P1 is older (a failed payment's rows per allocation). All five confirmed and fixed (design notes A29);
`src/engine/__tests__/reviewCycle15.test.ts` holds seven tests: six regression tests, each failing on `6151699`, and
one preservation test (a monthly "posted" receipt inside its own cycle stays that payment's evidence, the reading
cycle 14's reviewer dismissed P2 #4's concern on).

| Finding | Disposition |
| --- | --- |
| P1 a confirmed payment on a variable bill settles with the setting off or out of range | Fixed (A29 (1)): one settlement, written only with the setting on and the amount in the usual range, the amount matched against the cycle apart from the payment confirmed. |
| P1 a statement's past due on the last cycle in the read is ignored | Fixed (A29 (2)): an event whose statement no occurrence follows resolves by its past due (A28 (4)); the statement is decided with no owner. |
| P1 a failed payment is listed once per allocation it had | Fixed (A29 (3)): an ended or withdrawn payment is one row per cycle, from the allocation that last held it. |
| P2 a receipt for the next cycle attaches to the last cycle's payment within 5 days | Fixed (A29 (4)): 03's "for the same cycle" is read on receipts as a possible match: within 5 days of a payment counted on one cycle, a receipt whose date already falls in a later open cycle's window asks ("same payment, or a second one?"), never attaching silently nor recording a second payment; a posted receipt inside the paid cycle's window stays its evidence. A scheduled notice keeps the cycle-blind test: holding the next cycle's reminder on a payment that may be the last cycle's would be the riskier error (principle 4). |
| P2 a failed entry counts as a held payment | Fixed (A29 (5)): one notion of the user's entries that still stand (`liveEntries`), read by the held-payment test and the paid-cycle fallback alike. |
| Test gaps (5) | Covered by the tests above. |
| Residual: replay of units an event gains on re-resolution; displacement of cycles holding only cycle-state fields beside payments | Not findings; carried to the close's residuals. |

Validation after the fold: `npm run typecheck` clean, `npm test` 723/723 (the enumerator and its oracle included),
`npm run check` ok.
