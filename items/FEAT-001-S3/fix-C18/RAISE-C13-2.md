# C13-2

### 2. Medium / contract-tightening: claims in one interpretation can disqualify each other
- **Area:** Slice 4, C10d, `Candidate.acted` (lines 853 and 856); C18-10z.
- **verdict-class:** minor-local

**Problem (verified in the plan and source).**
- The test reads each *event* alone, not each *claim*. When a return and its receipt share one interpretation, the inner reading still sees both through `cand.claims` (`owner.ts:311`, `:699`).
- If the ordinary end covers them at that moment, the return resolves `same_email` and the receipt `failed_on_or_before`. Neither is on the accepted list, so neither is acted on, although neither is about a payment on record.
- `acted` is then cached with the candidate from the selection state (`decide.ts:189-196`). Secondary claims are resolved later, against the evaluation state (`:563-576`).

**Failing case (traced, not run).** 10z's figures, with November's statement not yet stored:
- One interpretation holds the November statement (Oct20), the return (Oct25) and the receipt (Oct10).
- At selection the ordinary end is Oct25, so `acted` is empty.
- The statement is decided first and moves the ordinary end to Oct24.
- The return then alerts. The receipt resolves as `new` and is recorded if the Auto conditions hold, so October reads $0 owed.
- 10z requires $10000 cents owed "in any reading", and the same claims in separate events give that.

**Limits.** Today's engine gives the same wrong result, so this is an incomplete repair, not a regression. It needs a statement in the same interpretation, dated before the return.

**Smallest amendment (proposed).**
- After the event's single owner is established, test each claim with its siblings set aside, for example a candidate whose `claims` is only that claim.
- Add this case to C18-10z, with a replay check.
- Inside the ordinary end nothing should change, because the correction end is never earlier than the ordinary one.
