# The measurements with X55 and X68 repaired (DC-22, point 5; DC-23)

2027-01-01, by the coordinator. **Code measured:** 0ab153d. **Compared with:** 6c930c3, the code of `C18-S5-MEASURES.md`, on the same histories, and the biller's account of each test, written before this work.

**In short.** Nothing got worse. The repairs take away some questions, and the false "paid" that came from a payment recorded a month ahead are gone.

| Test | Before this repair | Now |
| --- | ---: | ---: |
| **318,243 adversarial runs:** "paid" with money owed | 38 | **38,** the same ones (limits 8 and 9) |
| – too low in all | 94 | 94 |
| – too high, stated as a fact | 95 | 90 |
| – asks, and the truth is between its figures | 20,452 | **19,798** |
| **40,000 ordinary months** (fixed and varying): too low; ask at some time | 0; 961 | 0; 961 |
| Ordinary months, with reminders that print a due date, or no date at all: 785,000 looks at a month, step by step | – | no difference |
| **20,000 bounced-payment histories:** "paid" with money owed | 1 | 1 |
| **Four months, 5,000 accounts each,** "paid" with money owed: every question answered | 0 | 0 |
| – the price changes each month | 1 | 1 |
| – answered for one month alone (the user's answer leaves a month out) | 8 | 9 |
| – one month in eight skipped | 2 | 0 |
| – refunds, and nobody answers | 0 | 0 |
| **Six months, 8,000 accounts** | 5 | 5 |
| **Accounts where four to five payments in ten are recorded a month ahead** (3,000 to 4,000, drawn three times): "paid" because such a payment came back | not measured; 7 of 1,177 in the test that draws everything at once | **0,** but where the user had skipped the very month whose payment came back (limit) |
| **Every short history,** 20 searches: about 230,000, a part of them only on the trial of the same rules; and the developer's own 99,358: a figure lower than before that is too low | – | **none,** but the 14 named below |

The accounts of four and six months depend on the questions asked, so they are alike, not the same.

**An independent comparison.** The reviewers of cycles 9 and 10 ran their own random accounts, about 340,000 states, old code beside new: no state where the new figure is too low and the old one was right, but the one that review 9 found (F1), since repaired.

**Time.** A weekly bill of 26 cycles with a return every nine weeks: 69 to 121 ms for its slowest email on a busy machine, 40 before. Two years of months: 43 to 77 ms, 32 before.

**What changed for the worse, by rule:** October's own $0.00, then November's bill with nothing past due, and the payment comes back dated that very day: October $0, where it was $100. A return dated on a bill's day is in that bill (03:161), and the newest $0.00 is now November's.

**Not measured again:** the accounts through `decide` with receipts, autopay notices and marks. Outer cycle 19 found that none of these tests makes them; cycle 19's repair adds a permanent test that does.

## Run again after the repairs of outer cycle 19 (2027-01-02)

**Code measured:** A32 to A36, commit `2a07471`, beside `0ab153d`, step by step on the same histories. Ordinary months (60,000, in three kinds of reminder), the four adversarial tests (the 318,243 runs), four months (two draws), six months, refunds and skips, the ends of months, and the five-day payments: **about 19.6 million looks at a month, and not one differs.** The repairs of cycle 19 are about which payment an email is, and these tests name the month themselves. So "38 of 318,243" and all figures above stand.

## The last short run (2027-01-03)

**Code measured:** A32 to A43, commit `d732126`, beside `0ab153d`. Two of the four adversarial tests, 18,000 ordinary months with undated reminders, four months, refunds and skips, the ends of months, and the five-day payments: **4.9 million looks at a month, and not one differs.** Not measured: the other two adversarial tests and the six months (they did not differ on A32 to A36), and the three edits of cycle 24, which touch only the numbers of a payment; these tests use none.
