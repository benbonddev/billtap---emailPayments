# RAISE-C4-1

- Source: closer (`fix-plan-review-red`), review cycle C4, on `07_CYCLES/C4.handoff.md` (response verbatim in
  `07_CYCLES/C4.closer.md`)
- Section: Material findings
- Position: item 1 of the review

Verbatim:

**1. Medium, contract-tightening. Area: Slice 3, C4/C5, `resolveReceived` step order. verdict-class: minor-local**

- **Problem:** C4 moves only "a number naming a live payment" ahead of the undone-payment test. So a payment the user undid, tied only by amount and date, still outranks:
  - a failed or cancelled attempt that the receipt names by its confirmation number;
  - failed attempts and reported failures tied by amount and date, which C5 now collects.

  The card then names the undone payment alone. That is F3's mechanism ("the user is asked about the wrong payment") with an ended payment in place of the live one. It is also the "reduced to one" class the Overview says this fix folds.
- **Evidence (verified):** In `owner.ts:424-433`, step 0 runs before step 1 (`:434-443`) and steps 3/3b (`:459-479`). It returns `relation: 'other_accepted'` and `attemptIds: [withdrawn.id]` whenever an undone payment matches on amount within 5 days with no conflicting number. C4's text keeps that for every case except a live number match. C5 says "ended attempts sharing the number, alone when the number names any". With C4's ordering, that set is never reached when an undone payment ties by amount.
- **Failing case (inferred from the trace):**
  - Undone `att-w`: $100, Nov 1, no number.
  - Failed `att-f`: $100, Oct 30, number C9, ended Nov 3.
  - Receipt: Nov 4, $100, naming C9.
  - Both today and under the plan: `another_payment_email` about `att-w` only.
  - Step 1 plus C5 would give `failed_after` / `receipt_after_return` naming `att-f`, because the receipt is after the failure (03 "A failure tied to a payment").
  - The same happens with no number when `att-f` ties only by amount: the card should name both payments (03 "Possible match", R3).
- **Proposed amendment:** State the full step order. Run the number test (live payments first, then ended ones as C5 collects them) before the amount-tied undone test. Say which collection an amount-tied undone payment joins: step 2's, or C5's failures as well. Where an undone payment and a failure are both in the set, which card and relation to use is an authority decision; record it like the other proposed rules in B2. Add cases for "number names an ended attempt plus an amount-tied undone payment" and "amount-tied undone payment plus amount-tied failed attempt".
