# C15-3

### 3. Medium (contract-tightening): on the receipt side, (i) does not count all the receipts the later end silences
**Area:** Slice 4, C10d condition (i) receipt side, the "They cover one `decide` call" bullet, row 10z4 (9), and the Residual Risks entry. **verdict-class:** minor-local

**Problem.** The fitted set holds only acted-on receipts, but the receipt side silences a receipt "whatever the receipt's own standing".

**Case A: the return is known from an earlier email, and one later email holds both receipts.** October owes 20000, receipts Oct 1 and Oct 8, return Oct 20:
- `actedOn` resolves each receipt alone against a state that includes `reportedFailures`, always marked acted on (`owner.ts:99-100, 342-347`, verified).
- Each receipt therefore resolves as tied to the failure and never gets `unrecorded`. Neither is acted on, the fitted set is empty, and (i) holds vacuously.
- Both receipts are kept silently: 20000 owed against a true 10000. Before this repair, the Oct 1 receipt asked.

The plan accepts this harm (P2, X42) on the ground that the engine "cannot see" the other receipt. Here it can, because both are in one `decide` call. Row (9) says "in separate emails" and does not say whether the two receipts share one.

**Case B: a second receipt the engine would not act on.** For example, it is read by another current sender of the bill whose signer is not accepted, 7 days from the first:
- It is not fitted, so the later end still applies, and it is kept instead of asking.
- Row (7) pins only the return's result, not this receipt's.

Both cases err toward owing, never toward paid.

**Amendment (proposed).**
- When deciding a receipt, count that receipt itself with the fitted ones.
- For a failure from `reportedFailures`, also count the email's receipts whose only bar to being acted on is that failure.
- Keep the alert side acted-on only.
- If the designer prefers to accept Case A, correct the "cannot see" reason, list it for the owner, and say in row (9) which delivery it pins.
- State the second receipt's outcome in row (7).
