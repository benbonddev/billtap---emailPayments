# The measurements against the built engine (DC-22, point 5)

2026-12-31, by the coordinator. **Code measured:** 120338d (Slices 5 and 6, cleared) for the long random tests; every exhaustive search was run on the final code, 6c930c3. The final code differs by the integrated review's four small repairs and M1. Eight of the random tests were run again on both, shortened: over 3.1 million looks at a month, no difference.

**Compared with:** the code before the repair, the approved design's figures (`fix-C18/FINAL-APPROVAL.md`, taken on the coordinator's trial), and the trial itself, step by step on the same histories. The biller's account in each test was written for the trial, not from the built engine.

**In short.** The built engine does what the approved design promised, after one repair that these measurements led to (M1, below). In the big test, 38 runs of 318,243 say "paid" with money owed, against 32 on the trial and 8,524 before. The six more are one history, a mix of two limits that the owner accepted (8 and 9). One further difference matters: **the built engine stays silent in the plainest form of X68, where the trial asked.** It is added to X68's repair, which is due before S3 closes. The code before said $0 there too.

## The figures

| Test | Before the repair | Approved design | Built |
| --- | ---: | ---: | ---: |
| **318,243 adversarial runs:** "paid" with money owed | 8,524 | 32 | **38** |
| – too low in all, the "paid" ones among them | 17,144 | 86 | 94 |
| – too high, stated as a fact | 5,780 | 88 | 95 |
| – asks, and the truth is between its figures | – | 21,023 | **20,452** |
| **60,000 ordinary months:** too low | 1,187 | 0 | **0** |
| – too high | 1 | 1 | 1 |
| – ask at some time | – | 1,380 | **1,380** |
| – still ask at the end | – | – | 881 |
| **The same with reminders that print a due date** (40 in 100): too low | 1,258 | 0 | **0** |
| – ask at some time | – | 1,564 | 1,623 |
| **The same with reminders that print no date:** too low | 1,163 | 0 | **0** |
| – ask at some time, and at the end | – | 17,959 and 996 | 17,967 and 996 |
| **20,000 bounced-payment histories:** "paid" with money owed | – | 1 | **1** |
| – ask | – | 3,666 | 3,637 |
| **8,000 accounts of six months:** "paid" with money owed | – | 7 | **5** |
| **25,000 accounts of four months** (answers, changing prices, one month alone, skips, refunds) | – | see below | see below |
| **Made-up accounts with everything at once,** 19,082 days beside the old code: worse on | – | 1 day | **1 day,** the same one |

**Four months, 5,000 accounts each,** "paid" in total with money owed. The draws depend on the questions asked, so the accounts are alike, not the same:

| | Trial | Built | Why |
| --- | ---: | ---: | --- |
| Every question answered with all that is owed | 0 | 0 | |
| The same, the price changes each month | 2 | 1 | limit 9 |
| Answered for one month alone | 3 | 8 | the user's answer leaves a month out: the stated limit, and X68 |
| One month in eight skipped | 6 | 2 | limit 9 |
| Refunds, and nobody answers | 0 | 0 | |

**Every short history, in order.** Too low without a limit or a known defect: **none.**

| Search | Histories | Too low |
| --- | ---: | --- |
| One month, eleven forms (late entries, refunds, charges, reminders, unequal amounts, prices that vary or aren't known, emails on nearby days) | 65,546 | none, but where a bill counts a payment recorded after it: 250, a stated limit (trial 244) |
| One month, several things on one day | 3,820 | 300: a return on the day of a bill, a stated limit. Never lower than the trial |
| Two months, seven forms (true answers, an answer for one month alone, skips, refunds, reminders) | 64,698 | 52, the same ones as on the trial: limits, and X68 |
| Two months, emails that come again, bills that print no date | 234,721 | 166 where a bill counts a payment recorded after it, a stated limit (trial 157); 9 others (trial 8), known before, one of them new: X68 with an undated bill, below. **30 more before the repair of M1, none after** |
| Two and three months with a skipped month | 132,894 | 8, as before the repair; none else. The first build had one (review 1, F5), and the trial one |
| The permanent search in the repository (`npm test`, and `--deep`) | 957,305 deep | each by a named limit or X68, X75 |

**The product's view and the engine:** the same in every one of 120,416 months compared.

## Differences from the trial

**1. Built says less than the trial: one that matters.** $100 for October. $100 paid Oct 3 and recorded for November, whose bill is not out. October's own bill of Oct 6: $0.00. The payment comes back Oct 9. **October $0, and $100 is owed.** The trial asked, $0 or $100. The same with an own bill that the payment had only lowered.
- *Is it new?* No. The code before the slice says $0 too.
- *What the approved text says.* Its list of known defects says that BillTap "mostly asks" in X68 and names six forms where it doesn't; this one isn't among them. Its rule 14 gives the question only for a figure dated after the month's due date. The developer built the rule. No scenario, reviewer or permanent search drew this history.
- *Ruling.* It is X68: a payment recorded a month ahead had paid an older month, and comes back. It becomes form (i), and X68's one plain rule covers it. It is not repaired twice. The permanent search must draw it.
- *How often.* 7 of 1,177 accounts in the test that draws everything at once; none on the trial.

**2. Built says less than the trial: accepted.** BillTap has the price at $50. $50 paid Sep 25; the first bill of Sep 30 says $50; a reminder with only its due date says $50 on Oct 4. Built: paid. Trial: $0 or $50. $50 is owed, because the real price was $100. Limit 9 takes the payment for the bill's, "until a second statement with a date of its own", and limit 8 takes the second email for a mere reminder. So the built engine follows the text. These are the six runs in the big test, and two more of the same kind. To be looked at with limit 9 before the release.

**3. Bills that print no date: a defect, repaired (M1).** October paid twice, and November's bill for the same amount prints no date. One payment comes back: the built engine said October $0; the text and the trial ask, $0 or $100. In some histories a new charge was then lost too, where the code before had the right total. Found by the full exhaustive searches, ruled in `C18-S5-RULING-4.md`, repaired and tested (`C18-S5-REPORT-5.md`); the permanent search has a kind for it now. Run again after the repair: none left.
- One history stays, with X68's cause: $50 of $100 paid, an undated bill of $100 (a new charge), $50 recorded for November, a notice of $50, that payment returned: October $50, and $100 is owed. Added to X68.

**4. Built is higher, or asks more.** After a returned payment, an old overpayment and a skip, mostly. The questions of review 1 to 3 (F1 to F12, R1 to R4) are among them. In the big test the built engine asks 571 times less often than the trial.

**5. Too high.** Seven runs more than the trial's 88. All of them state too much, none too little.

## What still says "paid" with money owed

| Cause | Where |
| --- | --- |
| Limit 9, a payment just before the first bill that BillTap reads | Nearly all in the everything-at-once test (29 of 36), and most of the rest |
| Limit 10, an older month never paid that no email named | Two or three |
| The user's answer that leaves a month out | The one-month-alone tests |
| X68, a payment recorded on another month than it paid | To be repaired before S3 closes |

## Worse than before the repair

**Only where the approved design is too, in the same number.** In 32 of the 318,243 runs the old code gave the right amount and the built engine says $0. In the one-month search with several things on one day it is 30 of 3,820. The kind: a payment comes back on the very day of a bill that says $0.00, or the day before it (limit 7 on the owner's page). The trial has the same 32.

**New failures, against both the old code and the approved design:** M1 alone, and it is repaired. X68's form (i) is new against the design's promise only: the old code said $0 there too.
