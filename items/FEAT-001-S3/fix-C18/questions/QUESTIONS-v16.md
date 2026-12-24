# Questions and coverage map for the designer: RAISE-C18-1, round v16

Missions cover this raise only. `in/SOURCE.md` was not supplied, so the original assignment, findings and acceptance cases were not checked. Everything below comes from `in/RAISE-C18-1.md` and `in/CONTEXT.md`. No repository, plan or design reference was read.

## The raise, sorted

**Reported as observed.** Nothing was run. The reviewer says the plan text was verified and the failing case was traced by hand against `f982b89`. Every outcome in it is therefore a claim:
- A then B: October owes $100.
- B then A, with the planned condition added: October owes $0 and is settled.
- `f982b89` as built keeps the receipt and leaves $100 owed.
- Before the repair, both orders gave $0.

**Requirement and its cited authority.** These are cited by the raise; M15 establishes their wording and reach.
- 03: arrival order never decides.
- NOTES A23 (3).
- Principle 7: asking beats being wrong; a false "paid" can cost a late fee.
- P-9 and X35: one receipt and its return must not leave 10000 or 0 by reading order. The raise presents these as aims of the plan; their authority is not shown in the inputs.

**Suspected explanation (claim under test).** C10d lets a supplied failure meet a receipt by the correction end only when the email gives the bill exactly one receipt. An unrelated receipt therefore selects the ordinary end, the return misses, and Auto records the receipt.

**Proposed remedy (claim under test).** Keep the same-email lone-pair rule. On the reported route only, replace the condition with "this failure would explain exactly one of the email's receipts", counted over the number and amount routes at the correction end; otherwise use the ordinary end.

**What must stay true, according to the raise.**
- The same-email lone-pair rule is unchanged.
- 10z4 (11) keeps its result: the Oct 8 receipt is kept and the Oct 1 receipt asks.
- One failure that could explain two receipts errs toward owing, as already accepted in 10z4 (17).

## Coverage: requirements and acceptance cases

| Requirement or case | Missions |
|---|---|
| Reading order does not decide the outcome | M01, M02, M15 |
| Base example, A then B and B then A | M01 |
| Both index orders within email A | M02, M12 |
| Second receipt (a) of another amount | M01, M02, M13 |
| Second receipt (b) with no paid amount | M02, M13 |
| Second receipt (c) from an earlier sender | M02, M13 |
| $100 owed in every variant (the raise's required figure) | M02 reports the outputs; the figure is withheld from the researcher |
| 10z4 (11): two receipts of the same amount in one email | M08, M02 |
| 10z4 (17): one failure and two receipts in separate emails | M08 |
| Same-email lone pair unchanged | M02, M05, M08 |
| A ruled-out bill "sees nothing of the claim" | M14, M15 |

## Coverage: code claims

| Claim in the raise | Missions |
|---|---|
| `correctionWatchEnd` (`relate.ts:136-142`) gives Oct 25, and the ordinary end is Oct 24 | M06 |
| A return read second ties to the stored payment by the correction end and reopens October (`owner.ts:677-687`) | M07, M01 |
| A return read first alerts and is supplied to the next read | M09, M10, M11 |
| `reportedFailuresOf` marks supplied failures as acted on (`owner.ts:342-347`), so the receipt is kept | M09, M10 |
| The $100 receipt is recorded by Auto when no failure reaches it | M01, M04 |
| Both orders gave $0 before the repair | M03. The inputs do not say which revision "before the repair" means; M03 uses `baa5d7c`, the comparison copy in `CONTEXT.md` |
| Three readers compute the end | M05, M06 |
| A same-email return can lose its alert and hide a second payment | M08, M02 |
| Number route and amount route; how many receipts one failure can reach | M05, M08 |
| The email's other receipts are knowable when a receipt is resolved (implied by both the condition and the remedy) | M12 |
| Receipts of another amount, with no amount or from an ignored sender count | M13 (as built; the planned count itself is a plan statement) |
| A receipt ruled out by account suffix could still count | M13, M14 |
| Existing coverage of these compositions | M16 |

## No code question

- **The guarantee contradicts C10d's condition.** This is a judgment on the plan's wording. The code facts under it are in M01, M06 and M10.
- **The residual and the owner's list (B2) describe only a shared email.** This concerns disclosure in the plan and rests on no code fact.
- **C18-10u2, C18-10z3 (10) and C18-10z4 (11) would pass with the defect present.** This is a judgment on planned checks. M16 covers only tests that already exist.
- **Severity and "minor-local".** These are review verdicts.

## Strength of guarantee left open

1. **What "order never decides" covers.** It could mean the amount owed and settled status only, or also recorded payments, alerts, questions and kept receipts.
2. **Which orders it covers.** It could mean separate emails only, or also index order within one email and a return sharing the email with several receipts.
3. **Which receipts it covers.** It could mean only a return and a receipt "the engine acts on", or any pair whatever else the email holds.
4. **What "explains exactly one" means.** A number match and an amount match may point to different receipts, and a receipt with no amount may count as unreachable or as unknown. The raise does not say. M05 and M08 supply the facts.
5. **What happens when a failure could explain more than one receipt.** The proposal falls back to the ordinary end. The raise checks this against 10z4 (11) only, not against dates where the ordinary end reaches neither receipt. M08 varies the return's date across each limit, which will show what the fallback leaves in that case.

## Product questions for the human

Both depend on the design. Neither needs asking now.

1. **Only if the current condition is kept:** is a known false "paid" acceptable when a receipt's email also holds an unrelated receipt and the return was read first? The raise reserves this for the owner.
2. **Only if M08 shows a fallback that can still record a returned payment:** when one failure could explain several receipts and none can be singled out, should all of them ask, or may any be recorded automatically? Check M15 first, since principle 7 or 03 may already settle it.

Whether a receipt ruled out by account suffix counts is not listed as a human question. The raise quotes 03 on it, so M15 should be read first.
