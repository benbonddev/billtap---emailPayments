# C19-1

### 1. High (blocking): a return and its receipt can be judged by two different "acted on" sets, so the alert is dropped and the receipt is still recorded
- **Area:** Slice 4, C10d, `Candidate.acted` in `candidatesOf`, used by `resolveCorrection` and `resolveReceived`
- **verdict-class:** minor-local

**Verified in source (`/home/claude/ep-cur`, f982b89):**
- C10d says `acted` is "worked in `candidatesOf` against the state the event is resolved in". An event is resolved once, at its first unit, and cached (`decide.ts:190-201`).
- A later claim of that event is re-resolved against the newer state, but with the cached candidate and its old `acted` set (`refineUnit`, `decide.ts:573-586`; `owner.ts:127-130`).
- So take event 0 = {statement, receipt} and event 1 = {return}:
  - The receipt uses the `acted` set from before the statement.
  - The return uses the set from after it.
- If the statement changes whether the return fits a recorded payment, the two sides disagree. The return takes the later end and gives up its alert (`owner.ts:733-739`). The receipt takes the ordinary end and is not tied (`owner.ts:509-514`).
- The plan's reason ("in a lone pair nothing is left between the two: a statement and a past due are decided before the return") covers the state, not this cached set. The lone-pair count does not help, because this email is a lone pair.

**Counterexample (inferred: worked by hand from source and 03's window rules, not executed).** Monthly bill due on the 15th.
- **Stored:**
  - September owes $150 and is settled by $100 paid Sep 15 and $50 paid Oct 15.
  - October owes $100 and has no stored statement.
  - November's statement is dated Oct 12.
- **One email, current accepted sender, no numbers:**
  - Event 0 holds October's statement (dated Sep 20, $100) and a $100 receipt of Oct 1.
  - Event 1 holds a $100 payment-dated return of Oct 16.

| Step | What happens |
|---|---|
| Before the statement | October opens Oct 16, the day after the $50. The Sep 15 payment is watched through Oct 16, so the return fits it and is **not** acted on. This is the set cached for event 0. |
| After the statement | October opens Sep 20. The Sep 15 payment's end is Sep 29, so the return fits nothing and **is** acted on. The receipt is also acted on. |
| Return decided | Correction end for Oct 1 is Oct 25, so the result is `R6.same_email`: no alert. |
| Receipt decided | The cached set lacks the return. The ordinary end is Oct 15, so it is not tied. It is placed on October and recorded (`R9.auto` where the Auto evidence holds, otherwise it asks). |
| Result | October reads $0 owed, with no alert and no question. |

- Before this repair the same email raised `R6.open.alert`. With the statement-and-receipt event in one email and the return in a later one, the return ties to the receipt and October owes $100. So the repair makes this layout silent.
- The layout is contrived: October's statement is read after November's is stored. It uses only supported inputs, and the plan already guarantees results in any reading order.

**Proof gap (verified):** the built 10z rows put the three claims in one interpretation, or in three separate events (`reviewCycle18.test.ts:3920-3929`). None puts the statement with the receipt and the return in another event. No 10z3 or 10z4 row specifies that layout either.

**Smallest amendment (proposed):**
- Work `acted` against the state each claim is decided in. `refineUnit` would rebuild it before calling `resolveCandidateFor`. The return in a lone pair writes nothing, so both sides then read the same set.
- `replayProposal` goes through `decideUnit`, so replay follows, provided `acts` and the email's events reach `refineUnit` there too.
- Add the example above to 10z4 in both index orders, with replay. Required result: both sides tie and October owes $100 (`R6.same_email`, `R9.kept_as_evidence`), or neither ties and the return alerts. Never a dropped alert beside a recorded or asking receipt.
