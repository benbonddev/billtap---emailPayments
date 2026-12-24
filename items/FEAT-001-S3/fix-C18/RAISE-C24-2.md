# C24-2

### F2. Medium / contract-tightening. A second form is worse than before this repair, and the plan says there is one
- **Area:** Slice 4, C10d/B2, the Interleaving table, Residual Risks and C18-10z4 (22)
- **verdict-class:** minor-local

**Problem.** Row (22) covers a scheduled payment only when its notice was read **before** the failure. When the failure is read first, or the notice is never read, C10a's later end ties the failure to an older paid payment.

**Failing case.** Same October and November as F1, no IDs, a $100 autopay notice for Oct 25 and its `failed` claim of Oct 25:

| Order | Before this repair | Under this plan |
|---|---|---|
| Notice, then failure | October $0 owed (correct) | October $0 owed (correct) |
| Failure, then notice | Failure alerts and ties to nothing; October $0 owed (correct) | Failure ties to the Oct 8 payment; `R6.failed.reopen`; October **$100 owed** |

**Verified by source trace, not run:**
- With no scheduled attempt on record, only the Oct 8 payment is in the pool, and `relate.ts:136-142` gives Oct 25 as its end.
- Because the failure tied to a payment on record, B3 leaves it out of `reportedFailures`. The later notice therefore cannot see it (`decide.ts:358-360`).
- Failed is final, so nothing undoes the tie.

**Why it matters.** Residual Risks says "**One form is worse than before this repair**" and describes a different one, with two receipts and one return. The owner's list (B2) rests on that statement. This form breaks "Arrival order never decides" (03:21). It errs toward owing and the user is told, so it is not High.

**A related order gap in row (22), older than this repair:**
- The Sep 25 scheduled payment that failed on Sep 25, with a return of Oct 25, gives `R6.several` only when the Oct 8 receipt was read first.
- Return first, the only match is the ended Sep 25 payment. The result is `R6.already_ended`, with no alert, and B3 excludes the return.
- The Oct 8 receipt is then recorded, and October shows $0 owed in silence. That is the silence the plan says it avoids by not counting an ended payment.

**Smallest amendment (proposed):**
- Add both reading orders of these two histories to 10z4 (22). Pin the differing results as X42's, as the plan does for its other order differences.
- Add the failure-before-notice pair to the Interleaving table.
- Correct the "One form is worse" statement and add this form to the owner's list in B2.
- No new mechanism is needed here; deciding a correction again belongs to X42.
