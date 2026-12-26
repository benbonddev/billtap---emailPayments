# What still reads "paid" with money owed, by cause (C12)

For the owner, 2026-12-26, with the final design. You asked for it with DC-15 and DC-16 (`OWNER-2026-12-25b.md`, `OWNER-2026-12-26.md`). It replaces the breakdown of 2026-12-25.

**Read the counts with care.** They come from 318,243 histories drawn to break the rule: half the payments bounce, half the bills are restated, and equal amounts are common. They show what can go wrong, not how often it would. In 60,000 ordinary months the rule reads none too low; today's code reads 1,187.

| | Today's code | Design at check 29 | Now |
| --- | ---: | ---: | ---: |
| Reads paid with money owed | 8,524 | 499 | **117** |
| States too much as a fact | 5,780 | 220 | 119 |
| Asks | 0 | 8,807 | 19,655 |
| Ordinary months that ask, of 60,000 | 0 | 1,241 | 1,246 |

The questions more than doubled since check 29. They come from your decision on the next bill (DC-16), from refunds (DC-15), and from one point of check 34: a bill stated in full more than five days after a payment may mean that the biller never got it. Ordinary months do not ask more.

## With and without the five-day exception

20,000 histories of a $100 bill where a payment bounces, many of them paid twice.

| | Today's code | With the exception | Without it (your choice) |
| --- | ---: | ---: | ---: |
| Reads paid with money owed | 411 | 74 | **3** |
| Asks | 0 | 3,361 | 3,654 |

The exception would save 293 questions and cost 71 false "paid". The 3 that are left are lines 7 and 3 of the list below.

## The 499 of check 29, by your six causes

| Cause | Of the 499 | What they read now |
| --- | ---: | --- |
| Ambiguous evidence read as paid | 314 | all ask |
| Payment or statement order | 62 | 39 right, 20 ask, 3 too high (BillTap's amount is wrong there) |
| Evidence in hand, passed over | 26 | 4 right, 22 ask |
| Arithmetic or double counting | 0 | |
| BillTap's amount for the bill is wrong | 56 | still paid |
| BillTap can't know | 41 | still paid |

Sixteen have moved up since the last breakdown. I had put them under "can't know" and "wrong amount"; check 34 showed that a bill stated in full well after a payment is evidence.

## The 117 that are left

None depends on the reading order and none is arithmetic. In each, the emails BillTap read are the same as those of a bill that is paid.

| Cause | Runs | Histories | Example | What it leads to |
| --- | ---: | ---: | --- | --- |
| BillTap's amount is wrong | 65 | 18 | BillTap has a $100 bill at $50. You pay $50 twice, the biller shows $0.00, one bounces. BillTap counts the other $50 as the whole bill. $50 is owed. | Reads paid until a statement or notice gives an amount. |
| A charge no email named | 28 | 8 | A $20 fee that no email mentions, and a $20 payment. The sums meet without the fee. $20 is owed. | Short by the fee until the next notice names it. |
| A payment on record under a later day | 24 | 7 | You pay $50 on Oct 9, and BillTap has it as Oct 10. The statement of Oct 10 already counts it and shows $50. BillTap takes the payment as made for that $50. | Reads paid until a later statement or notice shows another amount. |

## Every way it can still read "paid" with money owed

An independent assessment sorted these by your own words of December 25 and 26. The bill is $100 unless said.

**BillTap can't know**

1. *Money that moved with no email BillTap can use.* You pay October twice. The extra is refunded, or a paper bill for November uses it, and BillTap reads nothing of it. Then one payment bounces. $100 is owed.
2. *A charge no email shows.* A $10 fee is added in silence, and the rest is covered. $10 is owed.
3. *A payment entered under a later day than it was made.* You pay $60 on the 4th and enter it for the 6th. The bill of the 5th asks for $60 and already counts it. $60 is owed.
4. *Your own amount or mark.* BillTap has $50 for a $100 bill (you accepted this, DC-14), or you mark $60 as paying the $100 bill.

**Already decided, by you or by the specs**

5. *A refund by itself* (your decision, MN-13). You pay $100, $40 is refunded: BillTap keeps saying paid. New: it also does when the same $100 bill comes again as a reminder.
6. *A payment that bounces the day before a $0.00 bill.* The specs count it as already in that bill.

**These need your yes by name.** BillTap holds a sign that speaks against "paid", and your words, read strictly, say to ask. The assessment and I advise yes to all three.

7. *The same bill again.* $100 billed, $100 paid the next day, $100 billed again six days later. BillTap takes it for a reminder. If the payment never arrived, $100 is owed. In a draw of payments the biller never got, 137 of 11,400 runs read paid, all by this. Asking would ask in 9,795 of 60,000 ordinary months with reminders, against 1,409 now.
8. *A payment just before the first bill BillTap reads, of exactly its amount,* on a bill that varies. $50 paid on the 1st, $50 billed on the 3rd. If the biller had already counted it, $50 is owed. Asking would ask everyone whose autopay runs just before the bill, every month. A second bill of the same amount does ask.
9. *An older month that was never paid.* You skip September and pay October's $100, and the biller uses it for September. October reads paid, unless its own bill, dated after the payment, still asks for the whole amount: then BillTap asks. The same where October's bill shows September clear and gives no amount BillTap can read.

**Not limits: repairs put off**

10. *A fee named in the bounce's own email.* "Your payment was returned, and a $29 fee has been charged." BillTap reads that email and drops the $29. It belongs to the part that reads emails, and gets its own ticket.
11. *Emails read out of order.* Two bills for one month, the newer one read first, can still read paid with $10 owed (X55). It is the next repair in this slice.

*For information:* where two months are open, BillTap can show the wrong one of the two as owing. The total is right and a reminder is on.

## What it costs

- *After a bounce on a bill paid beyond its amount,* once the next bill may be out, BillTap asks, also when the bill turns out to be covered.
- *Paid again within five days after the next bill:* it asks, even with the biller's receipt, since some receipts don't print the day of the payment.
- *Ordinary months:* 1,246 of 60,000 ask, each one with a second statement for another amount. With reminders in 40 of 100 months, 1,409.

## How it was worked out

Each remaining history was run again with one thing put right: BillTap's amount, then the day of the payments. Where that alone gave the true figure or a question, it is the cause. The rest have a charge no email showed. The programs are in `../evidence/v12/c12/` (`ledger-causes`, `causes.py`, `paid-twice`, `lost-payments`, `month-by-month`). They run on a trial build of the design, not on the product.
