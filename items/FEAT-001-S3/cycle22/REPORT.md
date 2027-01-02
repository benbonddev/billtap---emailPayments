# A43: a receipt that would pay another month asks first

## The count

The same accounts as for A38: $100 a month or a week, eight of them, every payment marked by hand, 120 accounts a line, nothing wrong. "New" are the receipts that bring a question now and brought none before. Each is "the same payment, or a second one?".

| Bill | Pays | Receipts | Receipts read | Asked before | Ask now | **New** |
| --- | --- | --- | --- | --- | --- | --- |
| monthly | on time | every | 960 | 0 | 0 | **0** |
| monthly | on time | 3 of 4 | 743 | 0 | 0 | **0** |
| monthly | 1 to 10 days late | every | 960 | 80 | 80 | **0** |
| monthly | 1 to 10 days late | 3 of 4 | 721 | 53 | 53 | **0** |
| monthly | 11 to 25 days late | every | 960 | 731 | 731 | **0** |
| monthly | 11 to 25 days late | 3 of 4 | 732 | 565 | 565 | **0** |
| monthly | always a month behind | every | 960 | 840 | 840 | **0** |
| monthly | always a month behind | 3 of 4 | 715 | 631 | 631 | **0** |
| monthly | a month behind, catches up | every | 960 | 122 | 158 | **36** |
| monthly | a month behind, catches up | 3 of 4 | 725 | 113 | 129 | **16** |
| weekly | on time | every | 960 | 90 | 217 | **127** |
| weekly | on time | 3 of 4 | 734 | 126 | 203 | **77** |
| weekly | 1 to 3 days late | every | 960 | 908 | 908 | **0** |
| weekly | 1 to 3 days late | 3 of 4 | 721 | 678 | 678 | **0** |
| weekly | 4 to 8 days late | every | 960 | 890 | 896 | **6** |
| weekly | 4 to 8 days late | 3 of 4 | 702 | 656 | 659 | **3** |
| weekly | a week behind, catches up | every | 960 | 381 | 473 | **92** |
| weekly | a week behind, catches up | 3 of 4 | 745 | 341 | 392 | **51** |

- **Monthly bills:** new questions come only to a user who catches up with two payments within five days.
- **Weekly bills paid on time:** about one receipt in eight. These users pay on any day from four days before the due date to the day itself, so two payments often lie within five days.
- No receipt that asked before is silent now. On weekly bills 369 questions changed from "which week?" to this one.
- I counted again after the day of the confirming email was built in: the same figures.

The "asked before" figures differ a little from the count of cycle 20, since A41 and A42 came in between.

## What you should know

A43 is built, with the day of the confirming email. Every row of S-90 gives the figures of the table as you ruled it. The whole suite passes: 46 suites, 4,701 tests.

1. **90-06 and 90-09** stand as you ruled: 90-06 asks (A29 (4)), and 90-09 runs with the answer "October" in between.
2. **The day of the email that confirmed a mark is built** (`Overlay.confirmedOn`), and A43 counts from either day. 90-11 is right as listed: its first receipt confirms the mark in silence, with no question of its own.
3. **S6 must write that day too.** When the user answers "the same payment" about a mark, the overlay needs the receipt's day beside its number. Without it the silent "paid" is back for marks answered by hand. The test harness does it; the engine does it only where the receipt confirms the mark by itself.
4. **What is left.** I drew 12,000 accounts where the biller tells each payment twice and nothing goes wrong:

| | Weekly | Monthly |
| --- | --- | --- |
| Read a cycle paid that was owed, before (first 500 of each) | 149 of 500 | 98 of 500 |
| Now | at most 24 of 6,000 | at most 17 of 6,000 |

   Each has a named limit:
   - *The mark is on another month than the payment* (8 and 13): the limit you stated.
   - *The mark was taken by an email of another equal payment within five days* (14 and 4). It then keeps the first payment's number and day (A32), so its own second email is near nothing. It is X79's remaining form.
   - *The first email was taken for an equal payment that had no number* (2 and 0). The payment keeps its own day, not that of the later email. It is the same gap as the one you closed, but on an email payment, and no field says it. Not built.
5. **The same gap may be there for an autopay,** by reading the code, not by a run: its receipt may come up to five banking days after the scheduled day, and the payment keeps the scheduled day. A second email could then be more than five days from it. The search has no autopays in these accounts.

## What changed

| File | Change |
| --- | --- |
| `engine/owner.ts` | `otherCycle` takes the place of `laterCycle`: the one place that says which other month a receipt would pay. A receipt that attaches by itself looks at later months, as built; any other looks at every month, older or newer. `standingNear`: the payments of the receipt's amount within five days, by email or by mark, whatever their numbers. `resolveReceived` asks with them before "which month?" and before it records |

No new question. An early payment keeps its own question (CYC-44, as you ruled). A38 stays for marks six to ten days old.

**The day of the confirming email.** `records/records.ts`: `Overlay.confirmedOn`, optional and in the codec. `engine/types.ts`, `state.ts`: the first day is kept, like the first number, through later overlays. `engine/decide.ts`: a receipt that confirms a mark gives its day.

## Tests

| What | Where |
| --- | --- |
| The rows of S-90, and 89-12 as changed: through `decide`, stored, read back, replayed | `rowsS90.ts`, `rowsS89.ts`, `reviewCycle21.test.ts` |
| Beside the rows: not asked again after "a second one"; a payment that came back; the two emails read the other way round on two months; a mark counted from its own day and from its receipt's | `reviewCycle21.test.ts` |
| The view and the engine agree after every step | `viewAndEngine.test.ts` |
| One drawn account in six tells each payment twice, the second time with a new number one to four days later; nothing comes back there | `mailHistories.ts` |

No settled test was changed but 89-12, as you ruled.

## Wrong repairs

| Wrong repair | Caught by |
| --- | --- |
| Not built | 89-12, 90-01 to 90-05, 90-08 to 90-11 |
| Only older months | 90-10 |
| Only earlier payments | No row: in 90-07 the payment is on the same week, which asks anyway. A test beside the rows |
| Only where the numbers agree | 89-12, 90-01 to 90-05, 90-09, 90-10 |
| A returned payment counted as standing | No row; a test beside them |
| Asking again after "a second one" | No row; a test beside them |
| Only email payments, not marks | 90-08, 90-11 |
| Only where one month is open | 89-12 |
| Seven days, not five | 90-02, 90-03 |
| The day of the confirming email not kept | 90-11 |
| Kept but not read | 90-11 |
| Lost at the next overlay | No row; a test beside them |
| Read in place of the mark's own day | No row; a test beside them |

## Commands

| Command | Result |
| --- | --- |
| `npm run typecheck` | clean |
| `npm run check` | ok, 386 source files |
| `npx jest` | 46 suites, 4,701 tests pass, 16 min 0 s on a shared machine. `mailHistories.test.ts` took 99 s of it |

## The deep runs

They ran on the final code after I handed back.

- **The older short histories:** all six pieces pass, 49 of 51 tests, 37 min 18 s together. The two tests "three payments and a $0.00" ran in no piece: my patterns missed them.
- **The drawn histories:** 11 of 21 lots fail, 26 min 26 s. 15 of 60,000 histories read too low with no named limit. They are explained in `/home/claude/build13/REPORT.md`.
