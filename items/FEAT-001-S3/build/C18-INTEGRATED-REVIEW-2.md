# Integrated review 2/15 of the C18 repair

2026-12-31. A reviewer with no part in the work, `review-deep-inline`, the rendered minimal handoff. The export `/home/claude/rvi2`: base f91b06b, candidate 120338d (49 files). His report came as a message and is abridged here by the coordinator: the findings with their evidence, what he dismissed and what he did not check are kept; the review's own form is not.

**Findings: 5. P0: 0, P1: 0, P2: 3, P3: 2.** 13 candidates, 10 investigated, 5 dismissed. Each finding was reproduced by running the code.

## Findings

**IR-1 (P2, introduced, confidence 95). A copy, spam or set-aside refund email is still recorded as a refund.** `src/engine/decide.ts:802`. The `ignore` branch with one owner writes `note_credit` for every verified credit, whichever rule ignored it: `R1.copy`, `R1.set_aside` and `R2.spam` too. A copy has a new observation ID and is kept as a second refund.
- $200 bill, $120 (a) and $120 (b) paid, $40 refunded, b returned. The refund read once: $80 to $120. The same email also read as a copy: $80 to $160.
- $100 bill paid twice, one payment returned. No refund: $0. The only refund email a copy, set aside or spam: $0 to $100, and it asks.
- 03:27: a copy "Reuses the earlier result; its effects never apply twice". 03:41-42 and the Ignore row: no bill change. The branch for several owners is guarded by the rule's ID, this one is not.
- It errs to owing. No case was seen where it lowers a figure. "A credit is kept whatever its rule decides" is the design's wording; for rules 1 and 2 the specs outrank it.

**IR-2 (P2, the wrong amount is older, the incomplete join is new; confidence 85). Moving a replaced month drops the newer statement that the replacement already holds.** `src/engine/state.ts:71-75, 264-276`. `joinSets` joins the stored `ownStated`, but a month with one dated statement does not store it: `expected` and `statementDate` say it. The move writes the old month's over those two.

| Old month | Replacement | Before the move | After |
| --- | --- | --- | --- |
| $100, Oct 1 | $150, Oct 5 | $150 | **$100** |
| $90 Sep 28, $100 Oct 1 | $150, Oct 5 | $150 | **$100** |
| $100, Oct 1 | $150 Oct 5, $200 Oct 7 | $200 | $200, but the figure of Oct 1 is gone and `expected` is $100 |

The base gives the same in the first case. How often S6 will hand a replacement that holds email state can't be known; the code and its test provide for it. T-X2 is the older ticket about a target that holds state.

**IR-3 (P2, introduced, confidence 80). A figure dated only by when its email was sent loses its `sent` mark when it becomes the month's amount.** `src/engine/decide.ts:1199-1200`, read at `state.ts:202`. `marksOf` can give `sent` without `undated`: the statement claim is dated by its sending, and another claim of the email prints a date. `statementChanges` then sets no mark, while `noteStated` does.
- $100 stated, $80 stated, $80 paid, then such an email of $100: $100 owed with no question. Marked rightly: $0 to $100.
- $100 stated, $100 paid, then the same: it asks. Marked rightly it stays paid.
- The cases run err to owing.

**IR-4 (P3, partly right, confidence 70). One email can raise a balance question, and a review event, about a month that its next claim settles.** `src/engine/decide.ts:1403-1429`. States are compared claim by claim. 1 in about 37,000 drawn emails. S6 withdraws a card once the two figures are one; nothing withdraws the event.

**IR-5 (P3, introduced, confidence 85). The release gate takes `release_blocking` only when it is written exactly `true`.** `"true"`, `True` and `yes` pass as not blocking. No item is written so today.

**Minor, not run:** `noteCredit` (`decide.ts:1105`) looks for an existing note only on the month it resolves to now, while `creditsFor` gathers from the whole bill. A header with CRLF line ends is not read by the gate's `recordOf`. Version 1 decision inputs are refused, not migrated.

## Investigated and dismissed

- *The sums can say "paid" with money owed.* About 178,000 drawn states against the repository's biller's account: every one too low has a limit that the tests name, none too high beyond what they allow. It rests on that account and that list.
- *The reading order changes figures.* 41 of 8,800 histories, three shuffles each. Those traced were X55 and an older notice read last (D-016). None fell below what was owed where the first order was right.
- *The user's entries read differently from email payments.* 8,800 histories, the same figures in each.
- *Cost over many months.* 24 months at most about 300 ms.
- *A failing gate test in the export:* it has no `items/`.

## Not checked

`--deep`; the part of `owner.ts` between the end of the diff read and `newPaymentCycle`, closely; the changed tests line by line. S6, the store writer and the parser are not built, so how often IR-2, IR-3 and IR-4 are reached is not known. He read parts of the handoff, so the review was not wholly blind to the design.

## Disposition, by the coordinator (D-022)

| | Class | Ruling |
| --- | --- | --- |
| IR-1 | Correctness defect; introduced | **Repair now.** A copy, a set-aside email and spam note nothing. A refund that rules 1 and 2 let through is kept as before |
| IR-2 | Correctness defect: a figure can fall in silence | **Repair now, the join only:** both months' own figures are joined as `ownStated()` reads them, and the newest dated one is the month's amount. The rest of T-X2 stays a ticket |
| IR-3 | Correctness defect; introduced | **Repair now:** the mark goes with the figure wherever it is stored |
| IR-4 | Usability; for S6 with F10 | Not now. S6: one card for one month and one email, and the review event only for a month that still asks at the email's end |
| IR-5 and CRLF | The gate | **Repair now:** any value but `true` or `false` stops the gate, and a header is read with either line end |
| Minor: the existing note | To be looked at with IR-1 | Repair if a history shows it |

One reviewer then checks these repairs. The integrated review has no open P0 or P1, so it is not run again for them.
