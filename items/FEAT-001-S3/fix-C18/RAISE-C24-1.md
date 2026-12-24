# C24-1

### F1. High / blocking. The scheduled-payment clause picks one of two fitting payments instead of asking, and October stays falsely paid
- **Area:** Slice 4, C10d first paragraph (stored-payment reader, `resolveCorrection`) and acceptance row C18-10z4 (22)
- **verdict-class:** minor-local

**Problem.** The clause applies when a never-sent payment of equal amount is dated anywhere in the 35 days up to the claim. Went-out payments and the user's entries then fall back to the ordinary end. A payment that fits only by the correction end drops out, and the scheduled one wins alone.

**Failing case.** This is the plan's own row (22), "or Oct23":
- October owes 10000 and is settled by $100 of Oct 8. November's statement of Oct 12 is stored.
- A $100 autopay of Oct 23 is still `scheduled`. A verified, payment-dated `returned` claim of Oct 25 arrives with no number.
- The Oct 8 payment's ordinary end is Oct 22 and its correction end is Oct 25, so both payments fit.

Row (22) requires `R6.open.alert`, the autopay ended, and October left as it is. If the return was for the Oct 8 payment:
- October shows $0 owed when $100 is owed.
- The autopay that did go through is marked failed, which is final.
- Its own receipt of Oct 23 is then `failed_on_or_before` and kept as evidence with no question (`owner.ts:487-517`, `rules.ts:181-183`).

**Verified:**
- 03 "Watch period and corrections" ties a failure by amount and date only "when exactly one accepted payment fits". Its "An ambiguous failure" rule sends a claim that could belong to more than one payment to Reconcile. Overview principles 5 and 7 say the same.
- The plan contradicts itself. C10a says ordinary and extra-window matches share one pool and "One match cannot win before another is considered"; C18-10r requires Reconcile naming both.
- Without the clause, the source at `f982b89` already asks. `owner.ts:685-691` puts both attempts in `linked`, and `:721` returns `several`.
- The analogous same-email test is much narrower. `namesScheduled` (`owner.ts:310-318`) and NOTES A18 (2) need a shared ID, or the same amount on the **same date**.
- In the engine, a scheduled attempt changes state only by a confirming receipt or a correction. An unconfirmed autopay from weeks earlier, such as Sep 22, therefore triggers the clause too.

**Not new, but still owed.** At `f91b06b` the ordinary end gave the same wrong tie. The clause gives up the question C10a had gained, in the false "paid" direction. Residual Risks does not disclose it: "Two questions where an alert or silence stood" covers only the opposite trade.

**Smallest amendment (proposed):**
- Limit the clause to a scheduled payment dated on the claim's own date, matching `namesScheduled`'s amount route. Keep the condition that it is still scheduled or was ended on that date.
- Let every other never-sent match share the pool with went-out payments at the correction end, giving `R6.several`.
- Change row (22)'s Oct 23 form to `R6.several`, naming both payments. Add an older unconfirmed schedule (Sep 22), and the user's-entry form of each.
- Keep the Oct 25 form as written.
- Cost: a question where an autopay's failure is dated after its scheduled date. The plan already accepts that kind of cost.
