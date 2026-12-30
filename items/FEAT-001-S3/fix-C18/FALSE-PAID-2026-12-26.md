# What still reads "paid" with money owed, by cause (C12)

For the owner, first written 2026-12-26, with the design as it goes to your final approval. You asked for it with DC-15, DC-16 and DC-17 (`OWNER-2026-12-25b.md`, `OWNER-2026-12-26.md`, `OWNER-2026-12-26b.md`). Your decisions of December 28, 29 and 30 (DC-18, DC-20, DC-21) are in it. The final reviewers checked it too, up to C42. The lines changed since then, by C42's corrections and by the verification of them, have been checked by me alone.

**Read the counts with care.** They come from 318,243 histories drawn to break the rule: half the payments bounce, half the bills are restated, and equal amounts are common. They show what can go wrong, not how often it would. In 60,000 ordinary months the rule reads none too low; today's code reads 1,187. The big test was run once more in full on the final form: four of the 36 runs that read "paid" are gone, and none is new.

**What these counts can't show.** They test what BillTap makes of the emails that reach the rule. Lines 11 and 13 to 18 below are about emails, or parts of them, that BillTap drops before that. The tests behind these counts never drew such an email, so no count here speaks for them. For those a program made a list of its own: see "Is this list whole?" after line 18.

| | Today's code | Design at check 29 | After check 36 | Now |
| --- | ---: | ---: | ---: | ---: |
| Reads paid with money owed | 8,524 | 499 | 117 | **32** |
| States too much as a fact | 5,780 | 220 | 119 | **88** |
| Asks | 0 | 8,807 | 19,655 | 21,042 |
| Ordinary months that ask, of 60,000 | 0 | 1,241 | 1,246 | 1,380 |

## What changed since check 36, and why

Your third and sixth points made me look at the 117 from the other side: not what was wrong in each history, but what BillTap held against "paid". Eleven final reviews (C32 to C42, December 27 to 30) then looked for more of the same. Each found some, and so did I. What was wrong in the rule is fixed, but for one small gap (line 19). What BillTap drops, or gives to the wrong month, before the rule are the known defects, lines 13 to 18 and 20 to 22 below.

| Found by | What BillTap got wrong | Now |
| --- | --- | --- |
| Your points, and C32 | You pay $40 and then $60. A bill dated two days later still says $60. BillTap took the $60 for a payment that crossed in the mail, and said "paid". | A bill with its own date, or a new amount, is the biller's word of that day. If it leaves out a payment made before it, BillTap asks. |
| C33 | You pay $100, a new $10 charge is billed, the $100 bounces. BillTap asks: $10 or $110? A reminder says "$10 due", and BillTap took that for the answer. | A reminder settles nothing. The question stays open. |
| C33 | October's $100 was never paid and has a $10 fee. You pay $100 for November. The biller uses it for October. BillTap showed November as paid. | It asks about November. |
| C34 | You miss September, and pay October and November on time. The biller puts each payment on the oldest month, so November is still owed. BillTap asked, and then forgot the question once September was clear. | It keeps reading every month it knows anything about, so the question stays. |
| C34 | The same, with the payment made on the very day of the bill. BillTap did not look at it. | It asks. |
| C34 | You pay $100, an email says $100 was refunded, then a reminder says "$100 due". The written rules gave three different answers. | It asks: $0 or $100? |
| My own check after C34 | Too many questions: if your autopay runs just before the bill, BillTap could ask you *every month*. | It does not ask. |
| C35 | You pay October twice, and November's $0.00 bill uses the extra. One payment bounces: $100 is owed, for November. BillTap asks about October, and you truthfully say "Nothing due". It then showed both months as paid. | The question asks for everything your biller shows, for any month. And after that answer it asks about November. |
| C35 | October's bill says that September is $100 past due. You skip September in BillTap and pay October. BillTap said October was paid, though the biller will use the money for September. | It asks. |
| My own accounts, after C35 | You pay October twice. An email says $100 was refunded, and the other payment bounces. BillTap asks about October, and you don't answer. You pay November just before its bill, and the biller uses that for October. BillTap dropped the question and said "paid". | It asks about November. |
| My own accounts, after C35 | You pay October twice, November's $0.00 bill uses the extra, and one payment bounces. BillTap asks about October, and you skip October instead of answering. It then showed November as paid, and $100 is owed. | A skip counts like "Nothing due" here: it asks about November. |
| C36 | A new bill, and you are already a month behind; a past-due email with no amount; a payment recorded a month ahead that bounces. | *Not fixed yet.* Your decision (DC-18): lines 17, 18 and 19. |
| My own check after C36, of every email that BillTap drops | A bounce of a payment BillTap never saw; an amount still owed that a receipt or a bounce email prints. | *Not fixed yet.* Lines 13 and 14. |
| C37 | A bounce that BillTap has to ask about; a bill's amount that BillTap read but may not use. And my list of what BillTap drops was not whole. | *Not fixed yet.* Lines 15 and 16. The list is now made by a program. |
| C38 | A past-due notice says that you owe $100. Three days later the usual reminder comes, "$100 due Oct 15". My rule let the reminder take the notice's place, and said "paid". Today's code has this right. | A mere reminder takes nothing's place. It says $100. |
| C38 | You pay September three times, and the extra pays October and November. One payment bounces, and you skip September. The same $100 counted for both months, and all three read paid. | It asks about November. |
| My own test, after C38 | Three more ways to count such money twice, each after a skip or an answer for one month alone. | It asks about the later month. |
| C38 | Two more kinds of lines 15 and 16: a receipt for less than you marked, and a card's email that prints only a minimum. | *Not fixed yet.* Lines 15 and 16. |
| C39 | You pay October's $100. A second bill shows a new $50 charge, you pay $50 the next day, and the balance is $0.00. The $50 bounces: $50 is owed. BillTap took your $50 for a part of the $100, because the sums happened to fit, and said "paid". Today's code has this right. | It asks: $0 or $50? |
| My new test, after C39 | You pay $50 too much, an email says $50 was refunded, and a bill shows a new $50 charge. BillTap said "paid". | It asks. |
| My new test, after C39 | A bill for a new $50 charge and the usual "$100 due" reminder come on one day. BillTap kept only the larger amount, the reminder's, and said "paid". | The reminder takes nothing's place. It asks. |
| My new test, after C39 | You pay on the very day of a second bill, and exactly its amount. BillTap took it as made after the bill. The bill may have counted it already. | It asks, until the next bill. |
| C39 | The extra money on September had been refunded, or had paid a new charge. After "Nothing due" for September alone, BillTap still set it against October, and said "paid". | It asks about October. |
| C39 | One more kind of line 15: you mark October as paid, and the biller writes that the payment is still to come. | *Not fixed yet.* Line 15. |
| C40 | You pay October, November's bill says that nothing is past due, and October's payment bounces: $100 is owed. Then the November bill comes once more, in an email that prints no date at all. BillTap took its "$0.00 past due" for news, and said October is paid. | It asks: $0 or $100? The same amount again shows nothing by itself (your DC-20). |
| My new test, after C40 | The same with October's own "$0.00", or with the same past-due amount, sent again with no date. | It asks. |
| My own accounts, after C40 | October's $100 bill, which says that nothing is past due, comes again after October's due date, with no date. BillTap took it for November's bill, and said that October is clear. Nobody had paid it. | It asks: $0 or $100? |
| C40 | You pay $100 and enter it a day late, a bill for $50 comes between, you pay the $50 too, and it bounces. BillTap set the $50 against the wrong payment, and said "paid". | It asks: $0 or $50? |
| C41 | October has $40 left, and a past-due email of October 22 says so. November's $100 is unpaid. The same past-due email comes again on November 16, with no date. BillTap took it for November, and said that November has only $40 left. | It asks: $40 or $100? |
| C41 | The same, but with a dated past-due email. | *Not fixed yet.* Line 20. |
| C42 | October is past due, and you skip it. October's old bill comes again with no date, and you pay November's $100. BillTap took that email for a sign that October was settled, and said that November is paid. The biller uses the money for October. | It asks about November: $0 or $100? |
| My test, after C42 | The same with October's past-due email, sent again with no date after you skipped October. It opened October again, and November read paid. | October stays skipped, and it asks about November. |
| C42 | October's payment bounces, and you skip October. You pay $100 for November, and the biller uses it for October. Both read paid. | It asks about November. |
| The verification of C42's corrections | The same with a month between. September and October are paid, and November's bill says that nothing is past due. Then September's payment bounces, you skip September, and you pay November. All three read paid, because November's bill, which is older than the bounce, ended the doubt. | Only a bill or an answer that is newer than the bounce ends it. It asks about November. |

The reviews found these by drawing accounts at random in which every bill, bounce, fee and refund was told by email, and comparing BillTap's total with the biller's. A random draw seldom gives two equal amounts. So a new test goes through *every* short history of one month, and of two, in order: 74,790 of one month, 64,660 of two, and since C40 296,274 of two in which emails come again with no date. Since C42 the test also skips a month that is owed: 150,302 more histories of two months, in which no month after the skipped one reads too low once an email has shown the skipped one owing, but for six by line 19. And since the verification it goes through three months, with one of them skipped: 34,560 more, and one is too low, by line 12 (the bill's past-due amount means September, BillTap puts it on October, and you skip October). Each one that reads paid, or too low, is by a line below; a program sorts them, not I by eye. They become permanent tests of the product, as you asked. Another test draws everything at once and compares after every day (`accounts-all-in`). In 16,395 of its accounts each "paid" with money owed is by line 5, 6, 9 or 19 below.

| Drawn accounts | How many | Say "paid" with money owed |
| --- | ---: | --- |
| Two months, everything told by email, November's bill read | 33,454 | 11: eight by line 9 below, three by line 3 |
| Six months, nearly one month in five not paid | 8,000 | 7: five by line 9, two where the user skipped a month and nothing had said that it was owed (line 10) |
| Four months, and nobody answers the questions | 5,000 | None |
| Four months, and you answer what the question asks | 15,000 | None |
| Four months, the same, on a bill whose price changes each month | 5,000 | 2 (line 9) |
| Four months, and you answer for one month alone | 5,000 | 3: two by line 5, one by line 9 |
| Four months, and you skip one month in eight | 5,000 | 1: the skipped month was owed, and nothing had said so (line 5) |
| Five ordinary months, paid in full around the bill's day | 4,800 | None. None asks either |

In the six-month accounts another fault is common: 5,462 of the 8,000 say that too much is owed. That is line 12 below.

**Is anything worse than today?** I look for it directly: the same made-up accounts, read by today's code and by the new rule, after every day. My last version of this page said "no", and C39 found a case that my accounts could not contain, a new charge told by a second bill. They contain it now. In 3,726 accounts and 60,847 days there is one such day: a reminder prints $100 and leaves out $60 that is past due. Today's code says $200, the new rule $100, and $160 is owed. The searches through every short history found two more kinds: at line 7 below, and where a payment entered late hides a charge that a $0.00 had not named (lines 3 and 4). With skipped months and due-date reminders in it, another 1,200 accounts and 19,082 days have one such day too: two payments on July bounce, and one of them had paid what was open of June, which BillTap still shows as clear (line 5, last part). $160 is owed, today's code says $200, and the new rule $100. On 644 of those days today's code says "paid" with money owed, and the new rule does not. C41 found a plainer form of line 3: you pay October's $100 and $50 more, a $40 charge that no email names is hidden under October's own $0.00, and the $50 bounces. $40 is owed. Today's code says $50, because it ignores every overpayment, and the new rule says $0. I had left accounts with such a hidden charge out of this comparison. On 2,237 of those days today's code says "paid" with money owed, and the new rule does not.

**What it costs.** Little where reminders print no bill date: 1,564 of 60,000 ordinary months ask, with reminders in 40 of 100. If a biller puts a new bill date on its reminders and ignores payments, BillTap asks: 9,651 of 60,000 where half of the reminders do. After you have answered such a question, a further dated bill is taken as the biller's newer word: BillTap says that the money is owed, too high if it was only a reminder.

## The 20 that were not among the 499

You asked whether they were new failures or other test histories. **They were new failures.** The test draws the same histories every time.

Check 29's version asked about them or read them right. The reminder rule, added after it, read them as paid. Today's code does too. None of the 20 is left.

| | Runs | From the 499 | Not among them |
| --- | ---: | ---: | ---: |
| Check 29 | 499 | 499 | |
| After check 36 | 117 | 97 | 20 |
| Now | 32 | 32 | 0 |

## The 499 of check 29, by your six causes

| Cause | Of the 499 | What they read now |
| --- | ---: | --- |
| Ambiguous evidence read as paid | 375 | 373 ask, 2 right |
| Payment or statement order | 62 | 39 right, 20 ask, 3 too high (BillTap's amount is wrong there) |
| Evidence in hand, passed over | 26 | 4 right, 22 ask |
| Arithmetic or double counting | 0 | |
| BillTap's amount for the bill is wrong | 23 | still paid |
| BillTap can't know | 13 | 9 still paid, 4 ask |

61 have moved up since the first version of this page. I had put them under "can't know" and "wrong amount".

## The 32 that are left

None depends on the reading order and none is arithmetic. In 26 no email speaks against "paid". In 6 there is a reminder without a bill date (line 8 below). They were 36 until C39: in 4 a second bill had the very date for which a payment was entered late, and BillTap asks there now.

| Cause | Runs | Example | What it leads to |
| --- | ---: | --- | --- |
| BillTap's amount is wrong | 23 | BillTap has a $100 bill at $50. You pay $50 twice, the biller shows $0.00 for that month, one bounces. BillTap counts the other $50 as the whole bill. $50 is owed. | Reads paid until a statement or notice gives an amount. (Where the $0.00 is on the next month's bill, BillTap asks.) |
| A charge no email named | 6 | A $20 fee that no email mentions, and a $20 payment. The sums meet without the fee. $20 is owed. | Short by the fee until the next notice names it. |
| A payment on record under a later day | 3 | You pay $60 of a $100 bill on Oct 4, and enter it for Oct 6. The bill of Oct 5 counts it already, has a new $20 charge, and asks for $60. BillTap takes your $60 as made for that. $60 is owed. | Reads paid until a later statement or notice. |

## The 88 that say too much is owed

A balance that is too high keeps the reminder on. It never says "paid". These come from a test of single months; line 12 below is about several months, and more common.

| Cause | Runs | Could BillTap have known? |
| --- | ---: | --- |
| BillTap's amount is wrong or missing, and an overpayment hides under a $0.00 | 80 | No email gives the right amount. BillTap at $120 for a $100 bill, $100 and $60 paid, $0.00, the $60 bounces: it says $20, and nothing is owed. |
| A payment posted late, so that the sums meet by chance | 8 | No. |

The first line is the other side of DC-14: there you accepted that BillTap's amount can be too low. Here it is too high, and the bill stays open.

There were 119. In 29 of those BillTap did hold the lower amount, in an email with a due date and no bill date, and the trial build passed over it. That was a mistake in my trial, against the written rule. It is fixed. Three others are new, by the second line: there it asked before.

## Too low, but still owed

54 more runs give a figure that is too low while something is still owed, so the reminder stays on. The causes are the same three. And in 19 of the questions the true amount is neither of the two figures and not between them.

## With and without the five-day exception

20,000 histories of a $100 bill where a payment bounces, many of them paid twice.

| | Today's code | With the exception | Without it (your choice) |
| --- | ---: | ---: | ---: |
| Reads paid with money owed | 411 | 67 | **1** |
| Asks | 0 | 3,378 | 3,666 |

The exception would save 288 questions and cost 66 false "paid". The one that is left is of line 4 or 9 of the list below. (The middle column was counted before the last corrections, so it may be out by a few.)

## Every way it can still read "paid" with money owed

An independent assessment sorted these by your own words of December 25 and 26. The bill is $100 unless said.

**BillTap can't know**

1. *A payment that never arrived, and no email says so.* BillTap has your payment on record, and the biller sends nothing after it. Or the biller sends October's receipt once more in November, and it prints no date and no number: BillTap takes it for November's payment. A real receipt of November looks the same.
2. *Money that moved with no email BillTap can use.* You pay October twice. The extra is refunded, or a paper bill for November uses it, and BillTap reads nothing of it. Then one payment bounces. $100 is owed.
3. *A charge no email shows.* A $10 fee is added in silence, and the rest is covered. $10 is owed.
4. *A payment entered under a later day than it was made.* You pay $60 on the 4th and enter it for the 6th. The bill of the 5th asks for $60 and already counts it. $60 is owed. The same with any amount, where that bill holds a new charge: $100 billed, $50 paid on the 6th and entered for the 8th, the bill of the 7th says $100, and you pay $50 on the 10th. $50 is owed.
5. *Your own amount or mark.* BillTap has $50 for a $100 bill (you accepted this, DC-14), you mark $60 as paying the $100 bill, or you skip a month that is owed. A skipped month stays at $0, also when a payment of it bounces (the specs say so), and BillTap tells you of the bounce. Since C42 it then asks about the next month, which the biller may use to pay the skipped one. What is left is an *older* month that the bounced payment had paid: $50 of June is open, your $100 for July pays that first, you skip July, and the $100 bounces. June reads paid, and $50 is owed. Or you answer for one month alone, where the question asks for everything your biller shows. (BillTap then asks about the next month where that month had used the extra money.) Or you answer "Nothing due" before a month's bill is out, and BillTap never reads the email with that bill. Or, on a bill that varies, money goes into a later month and out again: October's $100 is paid twice, with $100 and $60. November's first bill says $40, because the $60 went there, and you pay the $40. Then the $60 bounces. Asked about October, you say "Nothing due". Both read paid, and $60 is owed for November, until its next bill.

**Already decided, by you or by the specs**

6. *A refund by itself* (your decision, MN-13). You pay $100, $40 is refunded: BillTap keeps saying paid. (If the refund's email says what is left, that is line 14.) Also when a reminder with no bill date comes after it.
7. *A payment that bounces the day before a $0.00 bill.* The specs count it as already in that bill. It can also be the next month's: you pay October twice, one payment bounces on Nov 7, and November's bill of Nov 8 says $0.00 because it had used the extra. BillTap says both months are paid, and $100 is owed. Today's code says the same, but for one case: October had its own $0.00 bill before, and the bounce has the very day of November's bill. There today's code says $100, because it ignores every overpayment, also where nothing is owed.

**These three limits need your yes by name.** BillTap holds a sign that speaks against "paid", and your words, read strictly, say to ask.

8. *A reminder with no bill date.* $100 billed Oct 1, $100 paid Oct 2, "$100 due Oct 15" on Oct 8. If the payment never arrived, $100 is owed. (If an email also told of a $100 refund, BillTap asks.)
   - *How long:* until the next bill or notice.
   - *To ask instead:* more than one month in three asks, for customers whose biller sends such reminders (5,602 of 15,000 test months), against 2 in 100.
   - *Your words of December 29 (DC-20):* the same amount alone can't show that nothing has changed. I have followed them for every email that prints no date at all, and for every $0.00 that comes again: there BillTap asks now. This line is the one place where I have not. The email prints the due date of the bill you already paid, and many billers send it whether you have paid or not. Read strictly, your words would ask here too, at the cost above. If you want that, say so, and I will change it.
9. *A payment in the five days before the first bill BillTap reads, or on its very day.* That bill may have counted it already, or it may never have arrived.
   - *On any bill:* $100 paid Oct 5, and the first bill BillTap reads, Oct 10, says $100. BillTap takes the payment as made for it. If the payment never arrived, $100 is owed.
   - *On a bill that varies:* $50 paid on the 1st, $50 billed on the 3rd. If the biller had already counted it, $50 is owed.
   - *On a bill BillTap has at the right amount:* two or more payments of those days together, such as $60 and $40, count the same way.
   - *On the bill's own day, for any amount, on a bill that varies or one whose amount BillTap has wrong:* you pay $60, and the first bill BillTap reads, of the same day, says $40 is left after it. BillTap takes the $60 as made for the $40. $40 is owed.
   - *How long:* until a second bill with its own date, a notice, or the next month's bill. By itself it did not come up in the big test.
   - *To ask instead:* everyone whose autopay runs just before the bill, or who pays a little more than the bill on its day, is asked every month.
10. *An older month that was never paid, and no email has said that it is past due.* The biller uses this month's payment for it, and this month reads paid. It comes in two forms. (Where an email did say so and BillTap dropped it, that is a defect: lines 17 and 18.)
   - You skip September in BillTap. No email had said that it was past due, and no payment of it had bounced. You pay October's $100.
   - October's own bill shows September clear, and gives no amount that BillTap can read.
   - *How long:* until October's own later bill still asks for the money, or November's shows October past due. In 33,880 drawn accounts of three months it came up 6 times.
   - *To ask instead:* every month after a skip asks, until you answer once or a month is shown clear. A better way, for the app later: ask once, at the skip, whether that month was paid some other way. I will file it.
   - *Smaller than before.* Where a dated email had said that September was past due, or a payment of September came back, BillTap now asks, whatever old email comes again.

**These six are defects, and so are lines 20 to 22. I propose to put them off, each to its own ticket that blocks the release.** They need your yes by name too. Lines 13 to 16 were found on December 28, after your decision. By the standard you set for lines 17 and 18 they belong with them, so they are on the release list already.

11. *A fee named in the bounce's own email.* "Your payment was returned, and a $29 fee has been charged." BillTap reads that email and drops the $29, because the part that reads emails has no place for it. By your own words this is evidence passed over.
    - *How long:* until the next bill or notice, which shows the fee.
    - *To do it now instead:* the email reader, its stored records and its tests change as well, which is outside this repair.

12. *One month behind is told a month too much* (X64). It never says "paid", but the total is wrong, and today's product does the same. You miss September's $100 and pay October's on time. November's bill says $100, and $100 past due. You owe $200. BillTap says $300: it puts the past-due $100 on October and leaves September's $100 open as well. If you pay November and stay one month behind, December says $400, and you still owe $200.
    - *How long:* until a bill shows nothing past due. It grows by a month with each bill.
    - *The risk:* you pay a month twice.
    - *To do it now instead:* a rule for what several open months owe together. It is a change to months this repair does not touch, and it needs its own design and review.

13. *A bounce of a payment BillTap never saw* (X69). You paid September's $100 and BillTap read no receipt. October's bill shows September clear. On October 8 an email says that the $100 was returned. BillTap warns you once, on October, and then forgets it. You pay October's $100. BillTap says both months are paid, and $100 is owed. The same with "Your payment was cancelled", and there BillTap doesn't even warn you.
    - *How long:* until the next bill or notice.
    - *To do it now instead:* a place to keep such a bounce, and a rule for which month it belongs to.
    - *Where:* `items/BUG-003-bounce-of-unknown-payment.md`.

14. *An amount still owed, printed on an email that is not a bill* (X70). "Thank you for your payment of $100. Remaining balance: $40." BillTap records the $100 and says October is paid. $40 is owed. The same on a bounce, a refund, or a scheduled payment's email.
    - *How long:* until the next bill or notice.
    - *To do it now instead:* it needs care, since some billers print the balance of the whole account there, or the balance from before the payment.
    - *Where:* `items/BUG-004-balance-on-a-receipt.md`.

15. *While BillTap asks about a payment, the bill says paid* (X71). You pay October in two halves of $50. An email says "Your payment of $50 was returned", and not which one. BillTap asks "Which payment failed?" and meanwhile says October is paid, with no reminder. $50 is owed whichever came back. The same where you mark $100 as paid and the biller's receipt says $60: BillTap asks, and says paid meanwhile. And where the biller writes that a payment is still to come, one that BillTap had assumed or one that you had marked as paid, it says nothing at all.
    - *How long:* until you answer, or the next bill or notice.
    - *Why:* the specs say that nothing changes until you answer. You said on December 25 that the reminder should stay on until the doubt is gone.
    - *To do it now instead:* a change to two of the specs' outcomes, which is outside this repair.
    - *Where:* `items/BUG-005-paid-while-asking.md`.

16. *A bill's amount that BillTap read but may not use* (X72). BillTap trusts an amount only where it knows the biller's layout. You pay $100 on October 2, and it never arrives. The biller's bill of October 12 says $100 again. If BillTap doesn't know the layout, it drops the $100 and says October is paid. If it does, it asks. The same for a card tracked by its full balance, when an email prints only the minimum due.
    - *How long:* until the next bill or notice that it can use.
    - *How common:* it can touch every biller whose layout BillTap doesn't know. I can't count it without real emails.
    - *To do it now instead:* first find out how often such an amount is simply misread, or BillTap would ask for nothing.
    - *Where:* `items/BUG-006-statement-amount-not-used.md`.

**Decided by you on December 28 (DC-18): defects, not limits.** You approved the order of the repairs, not the defects. A check, `npm run release-gate`, fails while any of lines 11 to 22, or X39, X42 or X43, is open.

17. *A new bill, and you are already a month behind* (X66, blocks the release). You add the bill in October. Its first bill says $100, and $100 past due. BillTap has no September to put the past-due $100 on, and drops it. You pay $100, and the biller uses it for September. BillTap says October is paid, and $100 is owed.
    - *How long:* until the next bill, or a past-due notice after October's due date.
    - *I checked the assumption in BillTap:* it lists no month before a bill's first due date.
    - *Where:* `items/BUG-001-past-due-before-first-month.md`.

18. *A past-due email with no amount that BillTap can use* (X67, blocks the release). BillTap has your payment of October 5, and it never arrived. On October 22 a verified email says "Your account is past due". BillTap drops it and says paid. $100 is owed. Found after your decision, in the same defect: the amount stands under another name ("Amount due: $100"); the email gives only the due date, and BillTap asks about September instead; "No payment received for your October bill", which the specs tell BillTap to ignore.
    - *How long:* until the next bill, or a notice that BillTap can use.
    - *Where:* `items/BUG-002-past-due-without-amount.md`.

*Is this list whole?* C37 showed that my first one was not. So a program now tries every kind of verified email, with every amount it can carry, against a month that is paid: by a receipt, by your own mark or by an assumed payment, on a bill and on a card. It names the line for each case in which the month still says paid, or why it is no defect, and it fails if a case has neither. None is left over in 41,400 cases. No defect are: what BillTap may not trust (an unverified email, spam, a sender you replaced), a bill or a notice that is about another month, and a bill's past-due amount, which is read on its own. It can't show an email that BillTap's reader has no field for (line 11), or a month that BillTap doesn't list (line 17).

19. *The next repair, before this part of the module closes* (X55 and X68).
    - *X55:* the first $0.00 of a month is the one kept. Emails read out of order, or money that comes and bounces between two $0.00 bills, can still read paid.
    - *X68:* you record a payment on December before December's bill is out, the biller uses it for November, and it bounces. In the plain case BillTap asks. In six uncommon ones it shows December as owing, and November, which is late, reads paid or too low until the next bill.

**Found on December 30 (line 20 by C41, line 21 by my own check, line 22 by the verification). They belong with lines 13 to 16, and need your yes by name too.**

20. *A past-due email about an older month* (X75). October has $40 left, and November's bill is $100. One day after November's due date a past-due email says $40, and means October. BillTap gives it to November, the newest month that is due, and says that October has $40 left and November $40. You pay both. BillTap says both are paid, and $60 is owed. Today's code does the same.
    - *How long:* until the next bill or notice.
    - *To do it now instead:* a rule for which month a past-due amount means when two are open. That is line 12's question, so the two should be designed together.
    - *Where:* `items/BUG-009-older-months-notice.md`.

21. *An old bill of another amount, taken for the next month's* (X76). October's $100 is paid down to $50, and its second bill, of October 12, says $50. That bill comes once more on October 18 with no date at all, after October's due date. BillTap takes it for November's first bill, so November reads $50 in place of $100. You pay $50 ahead, and BillTap asks or says paid. $50 is owed. Today's code does the same.
    - *How long:* until November's own bill is read.
    - *To do it now instead:* a rule for when an email with no date may set a month's amount. It is outside the four corrections you approved.
    - *Where:* `items/BUG-010-older-bill-as-next-amount.md`.

22. *An old bill, taken over a month's own $0.00* (X77). This one never says paid. It says too much. You pay October twice, and November's bill says $0.00, because the extra covers it. October's $100 bill comes once more on November 10 with no date. BillTap takes it for November's, and says that $100 is owed. Nothing is. Today's code does the same.
    - *How long:* until the next bill with a date.
    - *The risk:* you pay $100 that you don't owe.
    - *To do it now instead:* it has the same cause as line 21, and the two should be repaired together.
    - *Where:* `items/BUG-011-older-bill-over-a-zero.md`.

*None of them upsets the rule itself* (your fourth condition). I gave the rule the missing fact in each of lines 13 to 18, and it was right or asked; C37 and C38 agree. The second half of line 19 is a small gap in the rule, and its repair adds to it. X66 has to be designed together with line 12, or the next bill would say a month too much.

*For information:* where two months are open, BillTap can show the wrong one of the two as owing. The total is right until the next bill (then see line 12), and a reminder is on.

*Outside this page:* three older faults, X39, X42 and X43, can also leave a bounced payment counted. You made each a condition of the release (DC-8, DC-10).

## What it costs

- *After a bounce on a bill paid beyond its amount,* once the next bill may be out, BillTap asks, also when the bill turns out to be covered.
- *Paying more than five days before the bill:* if the biller still states the whole amount, it asks each month, since a biller that had the money would hardly do so.
- *After your answer about one month* it can ask about the next one, where that month's bill had used the extra, also when another extra payment covers it.
- *Paid again within five days after the next bill:* it asks, even with the biller's receipt, since some receipts don't print the day of the payment.
- *A second bill soon after a payment that it does not count:* it asks, also where the biller was only slow to post the payment. The same for a payment on the second bill's very day.
- *A reminder that prints no date at all, on a paid month:* it asks, until the next bill (your DC-20). Where four months in ten bring such a reminder, three in ten ask at some time (17,959 of 60,000 test months), and 996 still do at the end. And where a biller prints no date at all on its bills, and the price stays the same, the next bill no longer clears a month that BillTap has as unpaid. It asks, since that email may be the old bill once more.
- *After an answer, a reminder with no bill date asks once more.* So does a reminder after autopay ran just before the bill.
- *After a month BillTap can't account for,* a customer who pays on the bill's day or just before it is asked, and again the next month, until they answer once. The same after a question nobody answered, when the next bill settles it.
- *After you skip a month that the biller had said is owed, or whose payment bounced,* it asks about each later month that you pay, also one that you had paid before the bounce, until a newer bill shows it clear.
- *Ordinary months:* 1,380 of 60,000 ask, each one with a second statement for another amount. With reminders in 40 of 100 months, 1,564. In accounts of five months, each paid in full on the bill's day, after it or up to five days before it, none asks (`ordinary-accounts`).

## How it was worked out

Each remaining history was run again with one thing put right: BillTap's amount, then the day of the payments. Where that alone gave the true figure or a question, it is the cause. The rest have a charge no email showed. The programs are in `../evidence/v12/c12/` (`ledger-causes`, `causes.py`, `paid-twice`, `lost-payments`, `month-by-month`, `false-paid-again`, `date-or-due-date`, `accounts-in-full`, `accounts-of-six-months`, `answers-by-month`, `ordinary-accounts`, `dropped-before-the-rule`, `every-kind-of-email`, `accounts-all-in`). They run on a trial build of the design, not on the product.
