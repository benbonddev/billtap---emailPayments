# The owner's six points, for closing review C32

The owner asked for these answers by name (DC-17, `../OWNER-2026-12-26b.md`). Below is the designer's evidence. **None of it is a finding.** Check each claim against the design, the sources and, where you can, a run of your own, and give your own answer to each point.

The rule is C12 (Slice 5). The programs, the histories and the trial build are in `../evidence/v12/c12/` and `../evidence/v12/candidate-c12.patch` (against 9a63d7d). The trial is a measuring device: where it and the text differ, the text is the design.

## What changed after check 36

Nothing here has been read by another reviewer.

1. *Folds of check 36* (DIAGNOSIS 113): the user's answer and a skip are figures of their month (rule 14); a payment marked as settling the bill says what the bill was and no more (limit, DD-45); an older month's bill was out all along (rule 13).
2. *Folds of the independent assessment, triage 25* (DIAGNOSIS 114): how far a skip reaches (rule 14); a payment and "That was the whole bill" on one day (rule 13); two limits' wording.
3. *Impact round c19* (DIAGNOSIS 115): the question is worked out for every month of the bill; the reach of the read that S6 supplies (B3).
4. *From points 4 and 6* (DIAGNOSIS 115): the same amount again is a reminder only where its email prints no statement date (rule 2, `sent`); a balance kept from before a newer statement with only a due date says nothing beside it (rule 9, in words; the trial had it wrong). Rows: C18-12 (67), and (36), (54) and (57) as changed.

## 1. Every finding of checks 33 to 36 and the assessment

| Finding | Was | Where the design answers it | Row |
| --- | --- | --- | --- |
| 33-1 A receipt that prints no payment date counted as proof that the payment came after the next bill | read paid | Rule 13: a payment dated up to five days after the word may have been made by it, receipt or entry alike | (62), (63) |
| 33-2 An older month skipped, or answered "Nothing due", was no word | read paid | Rule 13: a word is anything read or said about another month | (63), (64) |
| 33-3 A payment for the later month counted only where BillTap took it for the whole | read paid | Rule 13, the same sentence | (63) |
| 33-4 Money carried into this month, recorded a day or two late | too high | Rule 14, "Into this month": the same five days | (63) |
| 34-1 A first statement of BillTap's own amount, more than five days after the payment | read paid | Rule 1: that amount settles only that no payment *near* it is in it | (64) |
| 34-2 The card let another month's debt be entered twice | wrong amount | The question: `otherMonthsOwe` names every other month that owes, and any amount above $0.00 is asked about | (64), B3 |
| 34-3 A limit narrower than its cause (money that paid an older month) | words | Limit "this month's bill first", stated in full | (64) |
| 35-1 Extra money paid after the next bill but before the return, taken as cover | read paid | Rule 13: a bill once out stays out; each standing payment made since is looked at on its day | (65) |
| 35-2 The card did not name a next month that is billed but unread | wrong amount | `otherMonthsOwe` names it once this month's due date has passed (`unread`) | (65), B3 |
| 35-3 A payment for the later month shows its bill was out before it | read paid | Rule 13: "the bill may have been out once this month's own due date had passed" | (65) |
| 35-4 A part refund, then the same amount again | read paid | Limit "A refund alone"; since then rule 2 asks where the repeat prints its date | (65), (67) |
| 36-1 Rule 14 left out the user's answer and a skip | read paid | Rule 14's list of a month's figures | (66) |
| 36-2 The DD-45 limit took back rules 10, 12 and 13 | words | The limit's last sentences | (66) |
| Triage 25, H1: a skip counted only once the month had been "paid as much" | read paid | Rule 14: any payment's day | (66) |
| Triage 25, H2: a payment and "the whole bill" on one day | words | Rule 13, first bullet | (66) |

Questions: is each answered in full, for its cause and not for its example? Does any correction ask, or state a figure, where it should not? The notes of each check are in DIAGNOSIS 110 to 113, with what was done.

## 2. DC-15, DC-16 and D-018

| The owner's words | Where |
| --- | --- |
| DC-15: a refund that may have taken the overpayment asks; a refund alone changes nothing (MN-13) | Rule 12; limit "A refund alone" |
| DC-15: "zero preventable financial misrepresentations from evidence BillTap already possesses" | The limits: each must be something BillTap cannot know, or a cost the owner accepts by name (point 6) |
| DC-16, 1: no five-day exception as a ground for "paid" | Rule 13. The trial with the exception is `five-day-exception.diff.txt` |
| DC-16, 2: replacement payments | Rule 13, "Paid again" |
| DC-16, 3: refunds stay under DC-15 | Rule 12 |
| DC-16, 4: the question tells the months apart; the reminder stays on | "The question", *It is about this month*; B3 |
| DC-16, 5 and 6: bounded; new counts with and without the exception | Rule 13 replaced the rule before it; APPROACH, "Checks so far" |
| D-018: never paid solely from the absence of contradictory evidence | Rule 13; rule 1's first bullet; rule 2's dated repeat |

Question: is there a place where the design still states "paid" because nothing speaks against it? The designer knows of the limits listed under point 6 and of the two named there as unknowable.

## 3. The false "paid" that are left

The big test (`ledger-adversarial`) draws 318,243 runs with a fixed seed. The histories are the same each time, so any difference between two counts is the rule's.

| | Runs | From the 499 of check 29 | Not among them |
| --- | ---: | ---: | ---: |
| Check 29 | 499 | 499 | |
| Before round c19 | 117 | 97 | 20 |
| Now | 52 | 51 | 1 |

- *The 20 were new failures, not other histories.* They are runs that check 29's form read right or asked about, and that the form of check 36 read as paid. Five histories: one gave 1 of the runs and the others 4, 6, 6 and 3. All came with one clause, added after check 29: the same amount again is a reminder. In each the biller stated again, on a dated statement, an amount that BillTap took for paid. Today's code reads all 20 as paid too.
- *What the clause does now.* It holds only for a repeat that prints no statement date. 76 of the 117 had a repeat after the payment; 65 of the 117 now ask or read right. One of the 20 is left: a payment made on the 27th and entered for the 28th, the day of a statement that already counts it.
- *The 499:* 448 are resolved. The 51 left are among the 52 below.
- *The 52, by cause* (each history run again with one thing put right): 29 BillTap's own amount for the bill is wrong; 15 a charge that no email named; 8 a payment on record under a later day than it was made. None depends on the reading order.
- *What BillTap holds against "paid" in them:* in 6, the same amount again with only a due date (limit 1 of point 6). In 4, a second dated statement on the very day for which a payment was entered late. In the other 42, nothing.
- In the other tests: two months of one account 0, three months 0, everything together 0, payments the biller never got 0 of 11,400 (137 before), ordinary months 0 of 60,000. Of 20,000 histories with a returned payment (`paid-twice`): 411 as built, 67 with the five-day exception, 2 without it.

## 4. The balances stated too high

119 before round c19, **92 now**, in the same runs.

| Cause | Before | Now | In hand and passed over? |
| --- | ---: | ---: | --- |
| BillTap's own amount is wrong, or it has none, and an overpayment hides under a $0.00 | 85 | 87 | No email gives the right amount. BillTap at $120 for a $100 bill, $100 and $60 paid, $0.00, the $60 returned: it says $20, and nothing is owed. To ask would mean not trusting BillTap's amount on a fixed bill (DC-14) |
| A statement with only a due date gave the lower, true amount, and the trial build kept the older $0.00 beside it | 29 | 0 | Yes. It was the trial's mistake against rule 9; the rule says it in so many words now. Two of the runs behind it have the cause above as well |
| A payment posted late, so that the sums meet by chance | 5 | 5 | No. $20 paid three days after a statement of $120: another payment, if posted late, makes $120 to the cent, so the $20 is read as counted already (limit "An account to the cent can be a coincidence") |

A balance that is too high keeps the reminder on. It never closes a bill. In the wider tests: 295 of 50,300 runs too high where money paid beyond November was put on October by the biller (limit), and 518 of 27,052 where September's own payment comes back while October was paid too much (limit).

## 5. What the question does to everything else

| Reader | While a month has two figures | After the answer or a later email | Evidence |
| --- | --- | --- | --- |
| Reminder | Stays on; its wording asks to check (B3). A scheduled payment moves it to its backup time only when it covers the higher figure | "Nothing due" ends it as a $0.00 does; an amount keeps it for that amount | Engine: `remainingCents` is the higher figure and `settled` is false. The reminder itself is S6's and is not built (research c19, M03) |
| Which month a payment goes to | The month counts as open and owing the higher figure. A receipt that could be for it or the next month is asked about | Once it is settled, the next receipt goes to the next month by itself | `after-the-question` (`r120`): the same outcomes as today's code in each case where today's code has the month owing |
| Settlement | Not settled, not closed. The next statement's $0.00 past due settles it, as today | The answer is a balance of its day; a later statement is read against it | `r120`; rows (49), (50), (53) |
| Replay | A decision keeps the whole state it was taken on, other months included, and gives the same outcome, changes and card again | The same | `histories`: 999, 49,108 orders, 233,480 replays, none differing. |
| Sums | Every reader that adds up what is owed takes the higher figure, so a total can be too high until the answer, never too low. It is said not to be confirmed (B3) | Exact as the answer | No such reader is built (research c19, M04) |
| Another month | One email can bring the question on an earlier month; one decision can carry a card for each | The card names the other month's bill, so that it is not entered twice | "The question"; `answers-from-the-page` |

Questions: does any built reader take the lower figure, or the absence of `atLeastCents`, as proof? Does B3 name every place where S6 must know that the figure is not confirmed?

## 6. The three limits that need the owner's yes

Each reads paid with money owed. The owner has accepted none of them.

| | 1. A repeat with no statement date is a reminder | 2. A payment just before the first bill read, exactly its amount | 3. An older month never paid |
| --- | --- | --- | --- |
| Rule | 2 | 1 | 13, 14 |
| Example | $100 billed Oct 1, paid Oct 2. An email of Oct 8 says "$100.00 due Oct 15" and prints no statement date. The payment never arrived | A bill that varies. $50 of $100 paid Oct 1; the first bill BillTap reads, Oct 3, says $50, which is what is left | The user skips September, which was not paid, and pays October's $100. The biller uses it for September |
| Says / owed | $0 / $100 | $0 / $50 | $0 / $100 for October |
| What BillTap holds | An email that asks for money after the payment. Paid customers of the same biller get the same email | One payment and one bill that fit each other | A payment of the whole bill, and a month closed without one |
| How long it lasts | Until a statement with a date, a past-due notice, or the next month's statement | Until a second statement (dated or not), a notice, or the next month's statement | Until October's own statement dated after the payment, or the next one shows it past due |
| Runs in the big test | 6 of 52 | 0 of 52 | Not drawn there. `month-by-month`: 15 of 33,880 accounts, each with November's bill never read |
| Cost of asking instead | 5,602 of 15,000 months ask, where 40 in 100 have such a reminder; 1,409 of 60,000 as it stands | Every month of everyone whose autopay runs just before the bill comes, on a bill that varies | Every later month after a skip, until a month is shown clear. Cheaper, and outside the engine: ask once at the skip whether the month was paid some other way (S6) |

**On 1.** The form of check 36 took every repeat for a reminder. Measured for this point, 76 of the 117 held such a repeat, 70 of them on a dated statement. The designer judged that DC-15 does not allow that as a limit, and narrowed it before this review. A biller that prints a new statement date on its reminders and ignores payments is asked about each time: 8,864 of 60,000 months where half of the reminders do so.

**Left out of the three, for the reviewer to weigh:** the other limits in APPROACH and C12 are called unknowable (money that moved with no email, a charge no email showed, a payment entered under a later day, the user's own amount or mark), decided already (a refund alone; a return dated before a $0.00), or repairs put off with a number (a fee named only in the return's own email; X55, the reading order). Is any of them in the wrong group?
