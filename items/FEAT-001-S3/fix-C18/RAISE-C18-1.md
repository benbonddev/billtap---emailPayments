# C18-1

### 1. High (blocking): C10d's "exactly one receipt" condition on reported failures brings back the reading-order false "paid"

- **Area:** Slice 4, C10d, the `EngineState.reportedFailures` route into `resolveReceived`
- **Verdict-class:** minor-local

**The problem.** Verified in the plan text:
- C10d says a supplied failure meets a receipt by the correction end "only when the email gives the bill exactly one receipt". Receipts of another amount, with no amount, or from an ignored sender all count.
- C10d's "What this guarantees" says that for a return and a receipt the engine acts on, "read in separate emails or as a lone pair in one", all three readers compute the same end. The condition above makes that false when the receipt's email also holds an unrelated receipt.

**Failing case.** I traced this by hand against the source and did not run it.

Setup:
- October is due Oct 15 and owes $100. November is due Nov 15, with a stored statement of Oct 20.
- Email A holds a $100 receipt of Oct 10 and an unrelated $40 receipt of Oct 12, both for this bill.
- Email B holds the $100 return, payment-dated Oct 25, with no number.
- The sender is current and accepted, and the $100 receipt meets the Auto conditions.

For the Oct 10 mark, the ordinary end is Oct 24 and the correction end is Oct 25 (`correctionWatchEnd`, `/home/claude/ep-cur/src/engine/relate.ts:136-142`).

| Order | What happens | October owes |
|---|---|---|
| A, then B | The $100 is recorded. The return ties to the stored payment by the correction end (`owner.ts:677-687`) and reopens October. | $100 |
| B, then A | The return alerts and is supplied under B3. Email A has two receipts, so the ordinary end applies and Oct 25 misses it. The $100 receipt is recorded by Auto. | **$0, settled** |

**Why it matters.**
- P-9 and X35 set out to remove exactly this: one receipt and its return leaving 10000 or 0 by reading order.
- It breaks NOTES A23 (3), 03's "Arrival order never decides", and principle 7.
- The source at `f982b89` does not have this failure. `reportedFailuresOf` marks supplied failures as acted on (`owner.ts:342-347`), so the receipt is kept and $100 stays owed. Adding the planned condition would introduce the wrong result there. Before the repair, both orders gave $0.

**The plan does not disclose it.**
- The residual "An email that is not a lone pair keeps the older gap" describes only the receipt and its return sharing one email. The owner's list (B2) points to that description.
- C18-10u2 delivers receipts in separate emails. C18-10z3 (10) has one receipt per email. C18-10z4 (11) has two receipts of the same amount. The planned checks would pass with this defect present.

**The plan's reason does not reach this route.** The lone-pair rule exists because a same-email return can lose its alert and hide a second payment. A supplied failure has already been decided. The remaining risk is one failure explaining two receipts. That errs toward owing, which the plan already accepts for separate emails in 10z4 (17).

**Smallest amendment (proposed, for the designer to adjudicate).**
- Leave the same-email lone-pair rule unchanged.
- On the reported route only, replace "exactly one receipt in the email" with "this failure would explain exactly one of the email's receipts", counted over the number route and the amount route at the correction end. If it would explain more than one, use the ordinary end.
- By my trace this keeps 10z4 (11) as written: both $100 receipts are reachable, so the ordinary end applies, the Oct 8 receipt is kept and the Oct 1 receipt asks. It also gives $100 owed in both orders above.
- Add a case for the example above: both email orders and both index orders in email A, with the second receipt (a) of another amount, (b) with no paid amount, and (c) from an earlier sender. Require $100 owed in every one.
- If the designer keeps the current condition instead, the guarantee must be narrowed, the separate-email false "paid" stated in Residual Risks and B2, and the case pinned. That would be accepting a known false "paid", so it is a decision for the owner, not a wording fix.

**Related reading to settle in the same edit (inferred).** The count takes "what any binding of this bill reads". For two bills on one biller account, a receipt whose account suffix rules this bill out could still count against it. 03 says a ruled-out bill "sees nothing of the claim". State whether such a receipt counts. The proposed reported-route condition makes this moot there unless the amounts match, but it still affects the same-email lone pair.
