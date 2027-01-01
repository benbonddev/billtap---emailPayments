# X55 and X68: every $0.00 kept, and money recorded ahead that comes back

Both rules are built as `CHANGE.md` has them. All 86 rows of S-86 give the figures of the ruling, on both kinds of bill, in every order. Nothing is disputed in S-86. **The engine in `src` has not changed since the code review began;** after your message I changed only tests and one script.

## First, what you should know

1. **14 histories that were right now read too low** (you accepted them). October is closed by its own $0.00, November's bill of Nov 1 shows nothing past due, and the payment comes back dated Nov 1: October $0, and $100 is owed. Before, $100. It follows from rule A: the newest $0.00 is now November's, and a return dated on a bill's day is in that bill (03:161). They are in the allowed list under "a return dated on a bill's day".
2. **One history of rule B stays silent, and the text leaves it open.** A payment recorded ahead comes back on the very day of the user's answer about the older month:
   - Oct 1 $100 billed; $100 paid Oct 3 for November; October's own $0.00 of Oct 10; the reminder of Oct 25; "Nothing due" for October on Nov 3; the payment returned Nov 3.
   - BillTap: October $0, November $100. October owes $100.
   - C12 reads what it learns later of the answer's own day both ways, and does so for a payment of that month (the control asks, $0 or $100). But the answer keeps only the names of its own month's payments, so the engine can't tell a return read before the answer from one read after it. Asking in both cases would reopen a question the user settled that day.
   - The same happened before this work. The new short histories leave it out, with a comment. It needs a ruling.
3. **Section 6 says that in an account whose payments all stand a question may only go away. That doesn't hold for bills that print no statement date** (you accepted this by the letter of 2.3). Examples are under "Old against new".

## What changed

| File | Change |
| --- | --- |
| `app/types.ts`, `engine/month.ts`, `combine.ts`, `months.ts` | `zeroAgainOf` is gone |
| `decide.ts` | `noteClear`: a bill's $0.00 past due is kept once, as `note_owed` of 0, on the newest month it clears. `balanceAsOf` counts the newest kept one |
| `months.ts`, rule A | `keptZeros`, `zerosFor`: each older month reads the $0.00s, and which of them may only repeat a bill. `newestClear`. `withoutIdleZeros` leaves out a $0.00 that says nothing new (2.2). A skipped month's fall leaves out what had left with the skip (2.4) |
| `months.ts`, rule B | `showsLess` (3.1), `mayBeIn` (3.4) and `cameBackAhead` (3.2, 3.3), worked once for a bill and remembered; they replace `owedAgain`. `leftOver` takes the larger of two sums (3.7). `openBefore` leaves out what was back by the figure's day (3.8) |
| `month.ts` | `noticesOf`: an old notice is silent once a newer one has come after a $0.00. `runsOf`: money from other months is read four ways (3.5). `variantsOf`: each repeated $0.00 with and without |
| `combine.ts` | A month closed by a $0.00 that may only repeat a bill is read as open |
| `package.json` | `test:short-histories` also runs the S-86 rows, so `--deep` reaches them |

## Rows and tests

| What | Where |
| --- | --- |
| All 86 rows, F and V, each decision stored, read back and replayed | `rowsS86.ts`, `reviewCycle18x55.test.ts` |
| 82-23 in the other orders: only the higher figure, $60 | the same |
| The table of kept $0.00s (80-01, 80-06, 80-13, 80-15, 80-19, 80-22), with marks; 80-23: none, and no balance question; one figure for a bill with many older months | the same |
| Time, and the choice of orders | the same |
| The view and the engine agree, after every step of each S-86 row's listed order | `viewAndEngine.test.ts` |
| `x55` marks and their support out | `rowsS85.ts`, `reviewCycle18c12b.test.ts` |
| Supplement: S-76; S-14 CYC-29; 24-07 to 24-10; the hand-over | `reviewCycle18`, `decideStatements`, `reviewCycle18c12c`, `viewAndEngine`, `fixturesB.ts` |

**Orders.** `npm test` runs every order of a row with at most 120, and else 120 spread evenly, the first and the last among them. `--deep` runs all.

| | Orders on each kind of bill | Rows run in every order | Time of this test file |
| --- | --- | --- | --- |
| `npm test` | 8,598 | 29 of 86 | 4 min 1 s by itself, 5 min 44 s within the whole run |
| `--deep` | 4,739,598 (80-12 alone has 907,200) | 86 | 20 min 27 s |

**These are not the quiet-machine times you asked for.** The review's programs held both processors throughout, so each is an upper bound.

## Short histories

- The exclusion for X68 is out, and with it its 4 lines. The list is now 482 lines: 472, less 4, plus the 14 above.
- Three kinds are new, on both kinds of bill: "a payment recorded ahead" (3,196 and 3,222 histories), "each $0.00 again on a later bill" (3,262 each) and "an answer on the day of a reminder" (2,796 and 2,755). None reads too low. With rule B taken out, 49 of the first and 58 of the third, on each bill, read too low with no limit to name.
- **Named limits**, worked from the history alone:
  - *A charge that no email named hides a part* (form (f)).
  - *Two payments ahead*: counts only once one has come back.
  - **Two that `--deep` needed, which you should look at.** Both were excused as X68's form (g) before, and both need the user to skip the month:
    - Two payments each paid the other's month, and the one recorded on the skipped month comes back. $60 recorded for November and $100 for October, November's bill of $40, the $100 returned, October skipped: November $40, and $100 is owed. BillTap had the $100 as October's, which the skip settles.
    - The mirror of form (f): the payment on the skipped month had paid November, and a new November charge hides it.
  - *A month's price that BillTap doesn't know* now also covers a skipped month, on a bill that varies only, as you ruled.
- **Two changes to the biller's side of the search:** a month's own $0.00 lifts a skip, as built (T-X15), and a dated notice ends the way an answer had divided the account.

## Old against new

I played the old and the new engine on the same histories: 99,358 short ones, and 12,741 steps of drawn four-month accounts in which each payment is recorded on its own month. Nothing reads lower than what is owed but the 14 above.

| | Short histories | Drawn |
| --- | --- | --- |
| *Payments all stand:* a question goes away | 16 | 10 |
| a question stays or is new | 278 | 37 |
| a question's higher figure comes down, still not below what is owed | 4 | 0 |
| *A payment came back:* figures differ | 398 | 339 |

- **The 278 and the 37 all have a bill that prints no statement date.** Two forms:
  - November's bill of Nov 1 with $100 past due; October's old bill again on Nov 3 with no date; November's again on Nov 8 with no date. October: $100 before, $0 or $100 now.
  - October paid. November's bill of Nov 1 with no date and nothing past due, a reminder of October on Nov 3, and October's old bill again on Nov 8 with no date: $0 before, $0 or $100 now.
- **Where a payment came back,** a changed figure is mostly a new question or a higher figure in one that was asked. 46 of the drawn steps that were wrong before now hold. In some the higher figure is above the month's bill: September paid and returned, an undated $0.00 two days later, and October's payment returned: September $0 or $200. The old engine does the same where that payment is recorded on September itself.

## Wrong repairs

One at a time in a scratch copy. Each fails in the order the row lists, which `npm test` always runs; 80-01, 80-05 and 80-09 fail in another order, and 80-01's is among those that `npm test` runs.

| Wrong repair | Caught by |
| --- | --- |
| Only the first $0.00 kept | 80-01, 80-05, 80-09, 80-19, 80-21, 73-01 |
| A $0.00 kept on every older month | no figure moves; the table of kept $0.00s (80-01, 80-06, 80-13, 80-15, 80-19) and "one figure for a bill" |
| A repeated bill's $0.00 counted as certain | 80-19, 73-01 and 11 more rows of (73) |
| The newest month taken before the first figure | 82-15, 82-16, 82-20, 82-21 |
| No five days | 82-19, 82-22, 82-23, 82-32, 82-34 |
| A payment counted twice | 81-05, 81-08, 82-10, 82-14 to 82-16 |
| The later month's own statement ignored | 81-06, 81-15, 82-01, 70-27 |
| A skipped month that uses the payment up | 82-26 |
| The answer counted to the most though the later bill was out | 70-47 to 70-50 |
| The past-due figure left out of 3.7 | 81-14 |
| An old notice that speaks after a newer one | 82-29, 82-30 |
| All the money or none (3.5) | 82-15, 82-19 |

## Time

The slowest email of each account, in milliseconds, with other work on the machine in both runs:

| Account | Before | After |
| --- | --- | --- |
| 26 weeks, a return every nine | 40 | 69 to 121 |
| the same, not paid again | 76 | 130 to 180 |
| 26 weeks, bills with no date | 24 | 41 to 67 |
| Two years of months, a return every nine | 32 | 43 to 77 |
| the same, no dates, not paid again | 29 | 109 to 122 |
| 26 weeks, every payment recorded ahead | 739 | 905 to 1,363 |
| 24 months, recorded ahead, a return every five, not paid again | 757 | 1,180 to 1,308 |

The weekly account stays within about three times. Two years of months with no dates and unpaid returns is about four times, at a tenth of a second. The last two ask nearly every cycle and were slow before. The permanent test allows one second for an email.

`withoutIdleZeros` is what keeps this down. Without it all 99,360 short histories are the same; of 11,014 drawn steps 3 differ, and each is a needless question that goes away.

## Commands

| Command | Result |
| --- | --- |
| `npm run typecheck` | clean |
| `npm run check` | ok, 376 files |
| `npx jest` | 42 suites, 4,245 tests, all pass, in 18 min 43 s beside the review's load. Before this work: 41 suites, 3,882 tests, 8 min 44 s without it |
| `npm run test:short-histories -- --deep` | Run as its two files. The short histories: 51 of 51, in 43 min 50 s. The rows of S-86 in every order: 187 of 187 |

The deep run of the short histories came before the last edit of `shortHistories.ts`, which only added a comment. The new rows add about four minutes to `npm test`, so it stays above the 8 min 44 s of before; a smaller choice than 120 would bring it down.

## Met beside the work, not repaired

- **The row of X55 that `CHIPS.md` says to carry** expects $0: October shown clear on Nov 1, $40 paid Nov 10, clear again Dec 1, the $40 returned. BillTap asks, $0 or $40, before this work and after it, since November may have had the $40 (rule 13). The test holds only that October is never said to owe.
- **A needless $100, as before.** After November's own $0.00, October's old bill comes again with no date: November $100 in one figure.
- **K of $140 paid $200, November's first bill $40, one payment returned, October skipped,** where BillTap doesn't know the price: November $40, no question. You ruled it a stated limit.

## Not performed

- No Git, and no review. X64 to X67 and the other open findings are untouched.
- No time measured on a quiet machine: the code review ran throughout.

## After code review 9

F1, F2 and F4 are repaired. **Two of the new rows needed engine changes you did not list** (84-05, below). Row 84-02 lists December beside the months it names, since its undated email of Dec 1 is December's.

**F1 with F4** (`decide.ts`, `months.ts`)
- `belowShown` looks only at past-due amounts above $0.00 that an email did not merely give again.
- `clearedBy` takes the place of `newestClear`: every $0.00 that a month reads, with its mark. `balanceAsOf` leaves out those only given again.
- It leaves out a balance or a closure of such a day too. Without that, the email of Nov 8 read *before* the skip still hid the notice of Nov 6, before this work as well. Now $0 or $100; a test holds it, and one holds that a dated $0.00 still clears the month.

**F2:** `balanceAnswer` counts every $0.00 that the month reads on that day.

**84-05 failed before the repair** with a needless question, November $0 or $100. The review did not say so. Two causes, both in `months.ts`:
- `openBefore` tested 3.8 on the older month's figure's day, not on the month's own.
- On a bill that varies, `fallsOf` took each later $0.00 on a month of unknown price as a new fall of any size. Once shown clear, a month now owes only what came since.

**Readers of the kept figures, all checked**

| Reader | A $0.00 there |
| --- | --- |
| `belowShown`, `balanceAsOf`, `balanceAnswer` | repaired |
| `noteOwed`, `repeatsForSkipped`, `pastDueToldAgain` | compared with the same amount only |
| `noteClear` | writes it |
| `billsRead` | meant: "nothing past due" |
| `givenAgain` | passed over; the $0.00s have their own mark |
| `monthOf` | kept apart from the notices |
| `combineFacts`, `factsAmong`, `neighbourOf`, `withoutIdleZeros` | meant |
| `canonical.ts`, `state.ts`, `displace.ts` | order, join and move the set; no amount is read |

**Tests.** 84-01 to 84-06 pass on both kinds of bill, in every order. Before the repair 84-01, 84-02, 84-03 and 84-05 failed; 84-04 and 84-06 passed. `npm test` now reads at most 60 orders of a row.

**Before and after this repair,** on 126,368 histories and steps: 107 differ. In 101 a question goes away, in 6 its higher figure comes down. None reads lower than what is owed.

| Command | Result |
| --- | --- |
| `npm run typecheck`, `npm run check` | clean; ok, 376 files |
| `npx jest`, quiet machine | 42 suites, 4,273 tests, all pass, in **13 min 10 s**: `reviewCycle18c12b` 3 min 51 s, short histories 3 min 29 s, S-86 2 min 56 s |
| S-86 rows in every order | 203 of 203, in 26 min 20 s with other runs beside it |
| `--deep`, every kind but "repeated amounts", "same day", "late entries" and "refunds" | 33 of 33, in 46 min 53 s with other runs beside it |

The allowed list is unchanged.
