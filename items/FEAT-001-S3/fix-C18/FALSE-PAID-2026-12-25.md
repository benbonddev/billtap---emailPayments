# The false "paid" that are left, by cause (C12)

For the owner, 2026-12-25. Asked for with DC-15 (`OWNER-2026-12-25b.md`), before the design is put up for final approval.

**Read the counts with care.** They come from 318,243 histories drawn to break the rule: half the payments bounce, half the bills are restated, and equal amounts are common. They show what can go wrong, not how often it would. In 60,000 ordinary months the rule reads none too low; today's code reads 1,187.

| | Today's code | Design at check 29 | Now |
| --- | ---: | ---: | ---: |
| Reads paid with money owed | 8,524 | 499 | **133** |
| States too much as a fact | 5,780 | 220 | 130 |
| Asks | 0 | 8,807 | 18,663 |
| Ordinary months that ask, of 60,000 | 0 | 1,241 | 1,247 |

About 5,500 of the questions come from one choice made at check 30. On a bill that varies you pay $100 twice, the next bill says $80, and then one payment bounces. BillTap can't tell whether $80 is the next bill, or what was left of it after the biller used your extra $100. It used to say paid. It now asks.

## The 499, by your six causes

| Cause | Of the 499 | What they read now |
| --- | ---: | --- |
| Ambiguous evidence read as paid | 300 | all ask |
| Payment or statement order | 62 | 42 right, 17 ask, 3 too high (BillTap's amount is wrong there) |
| Evidence in hand, passed over | 24 | 4 right, 20 ask |
| Arithmetic or double counting | 0 | |
| BillTap's amount for the bill is wrong | 65 | still paid |
| BillTap can't know | 48 | still paid |

The first group was the largest, and I had listed it as an accepted limit because today's code does the same. By your standard it was not one: a statement dated after a payment said that money was due.

- *Ambiguous.* On a bill that varies you pay $60 on Oct 1. The first statement BillTap reads, Oct 5, says $40. That is what is left, or it is the whole bill. It read paid. It now asks.
- *Order.* A $0.00 statement that prints no date, and a payment recorded a day after a past-due notice, gave one answer or another by which email was read first.
- *Passed over.* A notice for $40 came after $60 was paid on $100. The sums agree, and BillTap still took the $60 off again.

One case in the first group still reads paid on purpose. You make one payment, a statement comes within five days, and it shows exactly that amount. Nearly always that is autopay running just before the statement. To ask would ask those customers every month. A second statement that still shows the amount does ask.

## The 133 that are left

20 of them are new: earlier versions asked or read right there. None depends on the order and none is arithmetic. In each, the emails BillTap read are the same as those of a bill that is paid.

| Cause | Runs | Histories | Example | What it leads to |
| --- | ---: | ---: | --- | --- |
| BillTap's amount is wrong | 74 | 23 | BillTap has a $100 bill at $50. You pay $50 twice, the biller shows $0.00, one bounces. BillTap counts the other $50 as the whole bill. $50 is owed. | Reads paid until a statement or notice gives an amount. |
| A charge no email named | 35 | 11 | A $20 fee that no email mentions, and a $20 payment. The sums meet without the fee. $20 is owed. | Short by the fee until the next notice names it. |
| A payment on record under a later day | 24 | 7 | You pay $50 on Oct 9, and BillTap has it as Oct 10. The statement of Oct 10 already counts it and shows $50. BillTap takes the payment as made for that $50. | Reads paid until a later statement or notice shows another amount. |

**BillTap's amount.** You accepted this in DC-14, on a bill not marked as varying. Two things now limit it. Any statement that shows another amount replaces it. And a payment larger than BillTap's amount puts it in doubt, so a bounce there asks. What is left has nothing in any email against the amount.

**Not in these histories,** and also limits: a payment that failed when no email said so, followed by the same amount stated again, reads as a reminder; a refund no email told of. In each, nothing BillTap has read says it. Three more follow a text, or your word, and not a gap in the evidence:

- *A refund by itself.* You asked that it change nothing (MN-13). You pay $100, $40 is refunded, and nothing more comes: BillTap keeps saying paid, and $40 is owed. The next statement shows it, and then BillTap follows the statement.
- *A refund that could belong to two of your bills.* The spec lets a refund act only when it has one owner (03, rule 4). BillTap knows money went back, not on which bill. This is a choice, so you see it here.
- *A payment that bounced the day before a $0.00 statement,* which the spec counts as already in that statement (03, "Balance as of the statement").

## How it was worked out

Each remaining history was run again with one thing put right: BillTap's amount, then the day of the payments. Where that alone gave the true figure or a question, it is the cause. The rest have a charge no email showed. The programs are in `../evidence/v12/c12/` (`ledger-causes`, `causes.py`).
