# Slice 5, repairs of code review 1

Every finding of the review and both rulings are repaired, but for F10, which is S6's. I worked each history by hand before I ran it. I hold none of the findings or rulings to be wrong. On C4 I took the amended wording. The deep search then found three more things: two are repaired here, the third is a second form of X75 and is not.

## Findings

Every test named is a row of the group `doubts` in `rowsS85.ts` unless another file is given. Each is read in every order its emails can be read, on a fixed bill and on one that varies, with every decision stored, read back and decided again.

| | Change | Test (figures by hand) | A wrong repair fails | The search finds it by itself |
| --- | --- | --- | --- | --- |
| **F1** | `recordedAfter` (`months.ts`): payments recorded in the five days after an older month's figure explain its fall only as the whole of it | "late part" ×3: September $10, October $50 or $100; at the end October $0 or $40. "late whole", in one payment or two: $40 and $40 | 4 | yes, 23 histories |
| **F2** | `givenAgain`: a past-due amount in an email with only its due date is read both ways, where this same month had it before | "past due again, due date only": September $40 or $100. "the same amount past due for an older month": $40, no question | 2, and 2 for the "same month" part | yes, 246 |
| **F3** | `leftAlready`: only what came back after the month's newest figure | "skip after a bill that counts the return", and paid in two: November $0 or $100 | 4 | yes, 2 |
| **F4** | `owedAgain` no longer passes over a skipped month | "skip of a month that asks": October $0 or $100; with $50 more, $0 or $50 | 4 | yes, 6 |
| **F5** | `refunded` (`balance.ts`): the money that left is capped in sum by what was paid | "no more than was paid": November $160 or $200 | 2 | yes, 38 |
| **F6** | `mayHaveMoved`: only payments that stand explain money that left | "a returned payment explains nothing": October $0 or $150 | 2 | yes, 34 |
| **F7** | `carriedInto`: the newest return is taken first | "two returns after a $0.00": November $0 or $100 | 1 (fixed bill only) | yes, 18 |
| **F9** | `repeatsForSkipped` (`decide.ts`): a past-due amount already kept for that day lifts no skip | "the same bill once more after a skip": October $0 | 2 | no: the search reads no dated email twice |
| **F12** | `refundedLater`, used in `leaves` (`balance.ts`): below | four rows, below | 4 | yes, 114 |
| **C1** | `recordedLate`: also where the reading already counts a payment dated more than five days after | "recorded late after an answer": $0 or $40 | 2 | no |
| **C2** | `first`: a refund told by the bill's day ends "its payment" | "a refund before the first bill": $0 or $70 | 1 (fixed bill only) | no |
| **C3** | What only a reminder leaves possible is not read against the next dated bill | "a reminder before a dated bill": $0 or $100 | 2 | no |
| **C4** | Your amended wording, below | "paid before the word on a skipped month", and skipped before the return: October $0. Two rows where October was open: November $0 or $100 | 4 each way | the silent "paid" yes, 10; the needless question no, since it is not a wrong figure |
| **F8** | "A charge under a $0.00" is noted only for a month billed before | 26 lines of the list took their own names: 22 a return on the bill's day, 4 a payment recorded late, as the review says | none run: the list names each line's limit, so the old predicate would change 26 lines and fail | |
| **G1** | `release-gate.mjs` reads a whole value, a whole gate name, and quoted, nested and empty second keys; anything it can't read in full stops the release | 21 new cases in `release-gate.test.ts` | the script as it was fails 16; the other 5 are controls | |
| **F11** | `Variant` is out. `month.ts` has one month, `months.ts` the rules about other months, `combine.ts` the rest. I compared the moved lines with the old file: nothing else differed | all rows | | |

67-09 now asserts `R6.open.alert` and `payment_failed`, high (`reviewCycle18c12c.test.ts`).

**F12, the bounds.** $100 billed, $200 paid, November's bill $0.00, $100 paid and refunded, one $100 returned.
- November used $100 and the refund took $100, so all $200 beyond the bill is gone. The return leaves at most $100, and at least $0: **$0 or $100**, whether the refund is told before the return or after it.
- The part: $50, $50 and $40 paid on $100, November's bill $60, then $10 paid and refunded and one $50 returned: **October $0 or $50**, November $60.
- With no return, the refund by itself asks nothing: **$0**.

The refund counts for no more than had been paid beyond the bill by its own day, less what November or an earlier refund took.

**C4.** The skipped month must have been open on the payment's day. C4's own history gives October $0 with no question, no row changed, and the ten short histories ask again.

## What the deep search found

The new amounts let it see further. Its first whole run was red on three things.

**1. A repeated bill could hide what October's returned payment had paid of September. Repaired** (`owedAgain`, `months.ts`). $100 a month:

| Day | Email or payment | Biller has open, September / October | BillTap before | Now |
| --- | --- | --- | --- | --- |
| Sep 1, Sep 14 | September's bill; $60 paid | $40 / – | $40 / – | same |
| Oct 1 | October's bill, $40 past due | $40 / $100 | $40 / $100 | same |
| Oct 4 | $100 paid, recorded on October | $0 / $40 | $40 / $0 | same |
| Oct 6 | The $60 comes back | $60 / $40 | $100 / $0 | same |
| Oct 9 | Notice: September $60 | $60 / $40 | $60 / $0 or $40 | same |
| Oct 14 | October's bill once more, with only its due date | $60 / $40 | $40 or $60 / $0 or $40 | same |
| Oct 20 | The $100 comes back | $100 / $100 | **$40 or $60** / $100 | **$40 or $100** / $100 |

A mere reminder of the later month was taken for a new word on it. Test: "past due again, after a newer notice", every order, both kinds of bill. A wrong repair fails 2 rows.

**2. A predicate of the search was too eager. Repaired in the test.** A bill's past due is one sum, so where two older months are open it says of neither what is left of it. Four histories now take the stated limit that explains them.

**3. X75, a second form (BUG-009). Not repaired.** The past due of a bill sent again after its own due date goes to that bill's month:

| Day | Email or payment | Biller has open, September / October | BillTap, before the slice and with it |
| --- | --- | --- | --- |
| Sep 1 | September's bill, $100 | $100 / – | $100 / – |
| Sep 14 | $60 paid | $40 / – | $40 / – |
| Oct 1 | October's bill, $100, and $40 past due | $40 / $100 | $40 / $100 |
| Oct 20 | The same bill, printing only its due date, Oct 15 | $40 / $100 | $40 / **$40** |

- **Before the slice** the figures are the same. I ran the engine as it was before the slice on this history, fixed and varying.
- **Why:** `pastDueCycle` takes the latest month due before the day the email was sent, though the email prints which month it bills.
- **The trial,** in a copy outside `src/`: where the same email's bill prints its due date, that date decides instead of the day it was sent (three lines in `decide.ts`). October stays $100. No row moved, 73-27 included, and the 2,500 other engine and unit tests passed. At six steps, the kind of history that found it had none too low on either kind of bill (126,277 each).
- **In the search** it is named "the past due of a bill sent after its own due date (X75)". It needs a bill that prints only its due date, sent after that date, with a past-due amount, and it must cover the missing amount. I left out your condition that an older month is open: with September paid in full, the repeated email's $40 lands on October all the same, and the trial cures those too. No line of the allowed list carries the name.

## The short histories

- **New kinds** (`npm test`): part payments, a skip of a month that asks, a part of an older month, a bill after a return, a refund after the next bill, one payment for two months, three payments and a $0.00.
- **The list** is the same 472 histories as before the repairs: none new, none gone, 26 renamed by F8.
- **Ruling 1's two classes** are named by narrow predicates. "A payment that BillTap never saw" needs a payment on no record when a $0.00 counted it. "A payment recorded on an older month had paid a later one (X68, form g)" needs that month skipped, and ends once a dated bill or notice says what the later month owes. Each must also cover the missing amount.
- **`--deep`**, whole, after the last engine change: green, 41 of 41, 957,305 histories in 40 min 32 s, with other runs beside it. Every history that reads too low has a stated limit that covers its amount, X75 among them. That run printed "X79" for X75, because it began before you corrected the name.

## Wrong repairs

After the last engine change I ran the whole list again. Each one fails at least one test.
- **The 72 of the first report:** 63 fail rows or decisions. The other 9 change nothing when written the first way; written a second way, as in the first report, all 9 fail rows.
- **17 for the findings:** all fail rows, by the counts in the table. For F1 to F7 and F12, I also ran the short histories again on the final engine, and those are the counts in the last column. For C1 to C4 and F9 that column is from before the last one-line change.
- **The 6 proof runs** of the short histories, each with one rule taken out: all fail, with 4 to 2,868 histories.

## Speed

`npx jest` in full: 8 min 13 s with nothing else of mine running. That is above the four minutes first asked for, and just over the six to eight you then allowed.
- `balanceRows.ts` plays the same step on the same records once (`lately`), and compares a replay with its original field by field instead of as text. No row lost an order or a check.
- No row moved to `--deep`. The largest, 72-25, takes about 48 seconds on both kinds of bill.
- jest uses one worker on two cores. `maxWorkers: 2` in `jest.config.js` might shorten it; I have not tried it, since that file is not mine to write.

## For you to know

1. **F10, for S6:** one email can raise two questions about one month, one from each of its two decisions. S6 should show one card for one month and one email.
2. **For S6:** the engine keeps what it worked out for a state object. That holds only while a state is never changed in place.
3. **Seen, not repaired:** the reading order can decide a figure. A September 1 bill for $100 shows $40 past due for August, and $40 is paid for August on September 5. August then owes $0. If the payment is on record before the bill is read, BillTap says $60: it keeps the notice but moves nothing. The figure is too high, never too low. It looks like X55's family, but I have not traced it to X55.

## Checks

- `npx jest`: 41 suites, 3,708 tests, all pass.
- `npm run typecheck`: clean. `npm run check`: ok, 374 files.
- `node scripts/release-gate.mjs` on this repository still refuses the release, as it must while defects are open.

Nothing was committed or pushed. I ran `git status` once, as you asked, and no other Git command. The scratch tests are out of `src/`; copies are in `.work/s5/`.
