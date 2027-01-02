# Outer cycle 22: dispositions, the rule and expected results (the coordinator, 2027-01-02)

Review: `REVIEW-22.md`. The repair of cycle 21 does what it should. **Not clear: one P1 beside it.** G1 was there before, for weekly bills above all; A41 made it reach one case more.

| # | By the owner's table (DC-22) | Disposition |
| --- | --- | --- |
| G1. A biller sends "received" and then "posted" with a new number, and the second email pays the next week or month in silence | Correctness defect in supported use: 03 and SEQ-19 name such billers, and say ask, "never Auto" | Repair now: A43 |
| G2. A38's card names the farther of two marks | Usability, rare; the figures are right | To S6, with the cards |

**The coordinator's own mistake, corrected:** A41's heading said that two different numbers are never one transfer. 03 says less: "A new confirmation number alone doesn't prove a new transfer." A conflict means that the emails don't attach *by themselves*. So BillTap asks. It doesn't conclude that there were two payments.

## The rule

**A43. Before a receipt pays another month by itself, BillTap asks whether it is a payment it already has.** Wherever the receipt would be placed, if another month of the bill holds a standing payment, by email or by the user's mark, of the same amount and dated within five days of the receipt, before or after it, the question is that of A29 (4): the same payment, or a second one? The numbers make no difference to *whether* it asks.
- It is A29 (4) and A42 without the condition on the number, in one place; not a further rule beside them. So where several months are open (89-12) it is this question too, and no longer "which month?".
- A receipt that attaches by itself (the same number, or within five days of a mark with none) attaches as built. One that the user has called a second payment isn't asked about again.
- **Cost, accepted:** on a weekly bill, two real payments within five days of each other ask. The review counted about one question in six weeks for accounts that pay at irregular days, and none for monthly bills paid on time. And at a biller that renumbers, each payment of a weekly bill asks once. Noted in `FEAT-006`.

## Expected results (S-90)

Worked by the coordinator by hand, and held against the review's "Right" column, worked from the specs by another. They agree. W = a weekly bill, $100 a week, due Oct 5 (A), Oct 12 (B), Oct 19 (C), fixed, no bills, nothing owed before. The monthly base is that of S-87.

| Row | Events | Owed | Asks |
| --- | --- | --- | --- |
| 90-01 W | Rc(Oct5,10000,#Q1), Rc(Oct8,10000,#R1) | A 0, B 10000 | the same payment, or a second one? |
| 90-02 W | 90-01, "the same payment", Rc(Oct12,10000,#Q2) | A 0, B 0, C 10000 | none: seven days after the first |
| 90-03 W | 90-02, Rc(Oct15,10000,#R2) | A 0, B 0, C 10000 | the same payment, or a second one? |
| 90-04 W | 90-01, "a second one" | A 0, B 0 | none |
| 90-05 W | Rc(Oct5,10000,#Q1), U(A,Oct5,10000), Rc(Oct8,10000,#R1) | A 0, B 10000 | as 90-01 |
| 90-06 W | U(A,Oct5,10000), Rc(Oct8,10000,#R1) | A 0, B 10000 | the same payment, or a second one? (corrected, `RULING-REPORT.md`) |
| 90-07 W | the two receipts of 90-01 read the other way round, the first one's question, if any, answered "the week of Oct 5" | A 0, B 10000 | as 90-01, at the second |
| 90-08 | S1, U(K,Oct28,10000), Rc(Oct28,10000,#Q1), S(N,Nov1,10000,pd 0), Rc(Nov2,10000,#R1) | K 0, N 10000 | the same payment, or a second one? |
| 90-09 | 90-08 without the mark | K 0, N 10000 | the same |
| 90-10 | M not paid: S(K,Oct1,10000,pd 10000). Rc(Oct6,10000,#Q1), "October", Rc(Oct8,10000,#R1) | M 10000, K 0 | the same |
| 89-12, changed | as it is there | M 0, K 10000 | the same payment, or a second one? |

## Order of work

The developer builds. The same reviewer then checks this one change (cycle 23), with what it may ask needlessly. If it clears, the closing review of S3 is done.
