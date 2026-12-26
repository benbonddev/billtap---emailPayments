# What still reads "paid" with money owed, by cause (C12)

For the owner, 2026-12-26, with the design as it goes to the final review. You asked for it with DC-15, DC-16 and DC-17 (`OWNER-2026-12-25b.md`, `OWNER-2026-12-26.md`, `OWNER-2026-12-26b.md`). The final reviewer checks it too (`REVIEW-QUESTIONS-C32.md`).

**Read the counts with care.** They come from 318,243 histories drawn to break the rule: half the payments bounce, half the bills are restated, and equal amounts are common. They show what can go wrong, not how often it would. In 60,000 ordinary months the rule reads none too low; today's code reads 1,187.

| | Today's code | Design at check 29 | After check 36 | Now |
| --- | ---: | ---: | ---: | ---: |
| Reads paid with money owed | 8,524 | 499 | 117 | **52** |
| States too much as a fact | 5,780 | 220 | 119 | **92** |
| Asks | 0 | 8,807 | 19,655 | 20,829 |
| Ordinary months that ask, of 60,000 | 0 | 1,241 | 1,246 | 1,246 |

## What changed since check 36, and why

Your third and sixth points made me look at the 117 from the other side: not what was wrong in each history, but what BillTap held against "paid".

In 76 of them the biller had billed the same amount again after the payment. BillTap took that for a reminder. A $100 bill comes on Oct 1, you pay on Oct 2, and a new bill dated Oct 8 still says $100. The evidence was in hand, so by your standard of December 25 it is no limit to accept.

- *A reminder* names the amount and the due date. It still changes nothing.
- *A bill that prints a date of its own* is the biller's word of that day. Now BillTap asks.

**What it costs.** Almost nothing where reminders print no bill date: 1,409 of 60,000 ordinary months ask, with reminders in 40 of 100. If a biller puts a new bill date on its reminders and ignores payments, BillTap asks each time: 8,864 of 60,000 where half of the reminders do.

## The 20 that were not among the 499

You asked whether they were new failures or other test histories. **They were new failures.** The test draws the same histories every time.

Check 29's version asked about them or read them right. The reminder rule, added after it, read them as paid. Today's code does too. 19 of the 20 ask now. One is left: a payment made on one day and entered for the next, when the bill of that day already counted it.

| | Runs | From the 499 | Not among them |
| --- | ---: | ---: | ---: |
| Check 29 | 499 | 499 | |
| After check 36 | 117 | 97 | 20 |
| Now | 52 | 51 | 1 |

## The 499 of check 29, by your six causes

| Cause | Of the 499 | What they read now |
| --- | ---: | --- |
| Ambiguous evidence read as paid | 360 | all ask |
| Payment or statement order | 62 | 39 right, 20 ask, 3 too high (BillTap's amount is wrong there) |
| Evidence in hand, passed over | 26 | 4 right, 22 ask |
| Arithmetic or double counting | 0 | |
| BillTap's amount for the bill is wrong | 29 | still paid |
| BillTap can't know | 22 | still paid |

Forty-six have moved up since the last version of this page. I had put them under "can't know" and "wrong amount".

## The 52 that are left

None depends on the reading order and none is arithmetic. In 42 of them no email speaks against "paid". In 6 there is a reminder without a bill date (line 7 below). In 4 a second bill has the very date for which a payment was entered late.

| Cause | Runs | Example | What it leads to |
| --- | ---: | --- | --- |
| BillTap's amount is wrong | 29 | BillTap has a $100 bill at $50. You pay $50 twice, the biller shows $0.00, one bounces. BillTap counts the other $50 as the whole bill. $50 is owed. | Reads paid until a statement or notice gives an amount. |
| A charge no email named | 15 | A $20 fee that no email mentions, and a $20 payment. The sums meet without the fee. $20 is owed. | Short by the fee until the next notice names it. |
| A payment on record under a later day | 8 | You pay $50 on Oct 9, and BillTap has it as Oct 10. The statement of Oct 10 already counts it and shows $50. BillTap takes the payment as made for that $50. | Reads paid until a later statement or notice. |

## The 92 that say too much is owed

A balance that is too high keeps the reminder on. It never says "paid".

| Cause | Runs | Could BillTap have known? |
| --- | ---: | --- |
| BillTap's amount is wrong or missing, and an overpayment hides under a $0.00 | 87 | No email gives the right amount. BillTap at $120 for a $100 bill, $100 and $60 paid, $0.00, the $60 bounces: it says $20, and nothing is owed. |
| A payment posted late, so that the sums meet by chance | 5 | No. |

There were 119. In 29 of those BillTap did hold the lower amount, in an email with a due date and no bill date, and the trial build passed over it. That was a mistake in my trial, against the written rule. It is fixed.

## With and without the five-day exception

20,000 histories of a $100 bill where a payment bounces, many of them paid twice.

| | Today's code | With the exception | Without it (your choice) |
| --- | ---: | ---: | ---: |
| Reads paid with money owed | 411 | 67 | **2** |
| Asks | 0 | 3,372 | 3,659 |

The exception would save 287 questions and cost 65 false "paid". The 2 that are left are line 3 of the list below.

## Every way it can still read "paid" with money owed

An independent assessment sorted these by your own words of December 25 and 26. The bill is $100 unless said.

**BillTap can't know**

1. *Money that moved with no email BillTap can use.* You pay October twice. The extra is refunded, or a paper bill for November uses it, and BillTap reads nothing of it. Then one payment bounces. $100 is owed.
2. *A charge no email shows.* A $10 fee is added in silence, and the rest is covered. $10 is owed.
3. *A payment entered under a later day than it was made.* You pay $60 on the 4th and enter it for the 6th. The bill of the 5th asks for $60 and already counts it. $60 is owed.
4. *Your own amount or mark.* BillTap has $50 for a $100 bill (you accepted this, DC-14), or you mark $60 as paying the $100 bill.

**Already decided, by you or by the specs**

5. *A refund by itself* (your decision, MN-13). You pay $100, $40 is refunded: BillTap keeps saying paid. Also when a reminder with no bill date comes after it.
6. *A payment that bounces the day before a $0.00 bill.* The specs count it as already in that bill.

**These need your yes by name.** BillTap holds a sign that speaks against "paid", and your words, read strictly, say to ask.

7. *A reminder with no bill date.* $100 billed Oct 1, $100 paid Oct 2, "$100 due Oct 15" on Oct 8. If the payment never arrived, $100 is owed.
   - *How long:* until the next bill or notice.
   - *To ask instead:* more than one month in three asks, for customers whose biller sends such reminders (5,602 of 15,000 test months), against 2 in 100.
8. *A payment just before the first bill BillTap reads, of exactly its amount,* on a bill that varies. $50 paid on the 1st, $50 billed on the 3rd. If the biller had already counted it, $50 is owed.
   - *How long:* until a second bill of the same amount, a notice, or the next bill. It did not come up once in the big test.
   - *To ask instead:* everyone whose autopay runs just before a bill that varies is asked every month.
9. *An older month that was never paid.* You skip September and pay October's $100, and the biller uses it for September. October reads paid. If October's own bill, dated after the payment, still asks for the whole amount, BillTap asks.
   - *How long:* until such a bill, or November's shows October past due. In 33,880 drawn accounts of three months it came up 15 times, each time where November's bill was never read.
   - *To ask instead:* every month after a skip asks, until one is shown clear. A cheaper way, for the app later: ask once, at the skip, whether that month was paid some other way.

**Not limits: repairs put off**

10. *A fee named in the bounce's own email.* "Your payment was returned, and a $29 fee has been charged." BillTap reads that email and drops the $29. It belongs to the part that reads emails, and gets its own ticket.
11. *Emails read out of order.* Two bills for one month, the newer one read first, can still read paid with $10 owed (X55). It is the next repair in this slice.

*For information:* where two months are open, BillTap can show the wrong one of the two as owing. The total is right and a reminder is on.

## What it costs

- *After a bounce on a bill paid beyond its amount,* once the next bill may be out, BillTap asks, also when the bill turns out to be covered.
- *Paid again within five days after the next bill:* it asks, even with the biller's receipt, since some receipts don't print the day of the payment.
- *A second bill with its own date and the same amount, after a payment:* it asks, also where the biller was only slow to post the payment.
- *Ordinary months:* 1,246 of 60,000 ask, each one with a second statement for another amount. With reminders in 40 of 100 months, 1,409.

## How it was worked out

Each remaining history was run again with one thing put right: BillTap's amount, then the day of the payments. Where that alone gave the true figure or a question, it is the cause. The rest have a charge no email showed. The programs are in `../evidence/v12/c12/` (`ledger-causes`, `causes.py`, `paid-twice`, `lost-payments`, `month-by-month`, `false-paid-again`, `date-or-due-date`). They run on a trial build of the design, not on the product.
