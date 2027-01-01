# The repair of outer cycle 20 (A37 to A40)

## The count A38 asks for

Ordinary accounts where nothing is wrong: $100 a month or a week for eight months or weeks, every payment marked by hand on its month, 120 accounts a line. "A38 asks": receipts that brought A38's question. "Any question": receipts that brought any question, most of them older ones ("which month?").

| Bill | Pays | Receipts | Months or weeks | Receipts read | **A38 asks** | Any question |
| --- | --- | --- | --- | --- | --- | --- |
| monthly | on time | every | 960 | 960 | **0** | 0 |
| monthly | on time | 3 of 4 | 960 | 743 | **0** | 0 |
| monthly | 1 to 10 days late | every | 960 | 960 | **0** | 80 |
| monthly | 1 to 10 days late | 3 of 4 | 960 | 721 | **0** | 53 |
| monthly | 11 to 25 days late | every | 960 | 960 | **0** | 702 |
| monthly | 11 to 25 days late | 3 of 4 | 960 | 732 | **0** | 526 |
| monthly | always a month behind | every | 960 | 960 | **0** | 832 |
| monthly | always a month behind | 3 of 4 | 960 | 715 | **0** | 622 |
| monthly | a month behind, catches up | every | 960 | 960 | **0** | 144 |
| monthly | a month behind, catches up | 3 of 4 | 960 | 725 | **4** | 131 |
| weekly | on time | every | 960 | 960 | **0** | 239 |
| weekly | on time | 3 of 4 | 960 | 734 | **0** | 196 |
| weekly | 1 to 3 days late | every | 960 | 960 | **0** | 674 |
| weekly | 1 to 3 days late | 3 of 4 | 960 | 721 | **0** | 506 |
| weekly | 4 to 8 days late | every | 960 | 960 | **0** | 701 |
| weekly | 4 to 8 days late | 3 of 4 | 960 | 702 | **0** | 501 |
| weekly | a week behind, catches up | every | 960 | 960 | **0** | 381 |
| weekly | a week behind, catches up | 3 of 4 | 960 | 745 | **0** | 327 |

**A38 asked 4 times in 17,280 months and weeks.** Each time the user caught up with two payments 7 to 9 days apart and the first one's receipt never came. That is the case the rule is for, though here the payments were two. This was a count, not a permanent test.

**Beside it:** the older questions come often to late payers and on weekly bills. That is not new and not part of this repair, but nobody had counted it.

## What you should know

All four rules are built, and every row of S-88 gives the ruling's figures on both kinds of bill. The whole suite passes: 45 suites, 4,604 tests. No settled test was changed.

1. **A38 is not applied to an early receipt, because a settled test stands against it.** S-23, CYC-44: September was paid and entered on Sep 28, and a receipt of Oct 6 comes for the bill of Oct 30, whose window is not open. The settled card is "Record this early payment?". By the letter of A38 it would be "the same payment, or a second one?": a mark on an older month, eight days before. I kept the settled card. It asks and records nothing, but its one tap would let one payment pay two months, which is what the ruling wants to avoid. It needs your ruling.
2. **One autopay can still pay two months, by a door that A38 leaves open.** It needs a user who is a month behind:
   - Two months are open. A notice says $100 on Oct 10, ID S1. BillTap can't place it and keeps nothing (X42).
   - The user marks October paid. The biller moves S1 to Oct 12. Now only September is open, so the notice puts S1 there.
   - The receipt confirms S1 on September in silence. Both months read paid, and $100 is owed.
   - A38 speaks of a receipt "not tied to any payment", and this one is tied. **Proposal:** let A38 look at a receipt that confirms a scheduled payment too. Not built. The search holds it as a named limit.
3. **88-30 asks at its first receipt.** The mark is on September, October's window is open, and the receipt is of Oct 6: A29 (4) asks which it is, as in 87-32. So the row runs with the answer "the same payment" between the two receipts. The second receipt is then recorded in silence, as the row says.
4. **88-63 on a bill that varies** asks before it records the first receipt, since the month has no amount. That row runs with the answer "record". On a fixed bill it runs as listed.
5. **A line for `CONTRACTS.md` is yours to write:** the host always gives `cardTarget` for a card. I put it in the comment of `ports/host.ts` only.

## What changed

| File | Change |
| --- | --- |
| `records/records.ts` | `PaymentAttempt.firstNoticeAt`: when the first notice was sent, where that is not the notice the schedule rests on. `CycleState.ownStated[].meaning`: `minimum_due` or `due`; none means the statement balance, or a bill that is no card. Both optional, both in the codec |
| `engine/owner.ts` | `staysOn` (A37): a changed payment keeps its month up to five days after the due date in force. `marksElsewhere` (A38). A mark that a notice named by its ID stays that payment when the biller moves it |
| `engine/state.ts` | `noticed`: keeps the first notice, in any reading order. Figures keep their meaning |
| `engine/canonical.ts` | `trackedFigures` (A39): the one rule for which of a month's own figures count. `expectedOf`: the month's amount by that rule |
| `engine/decide.ts` | A notice kept as evidence gives its day. A statement's figure says nothing where it is left out: no amount, no $0.00, no window, no end of the user's own word. It is kept |
| `engine/relate.ts` | On a card tracked by its minimum, a $0.00 of another meaning is taken before a figure above it, where the email gives no minimum |
| `engine/month.ts` | The span of A33 from the first notice. `figuresOf` adds back what a reading leaves out (A40). The amount by `expectedOf` |
| `engine/months.ts` | Two bills are the same only if their figures mean the same |
| `engine/types.ts`, `ports/host.ts` | The fields of the changes; a comment |

## Where I went beyond the text

- **An email whose figure is left out opens no check window,** once another has. Without this 88-42 asks: the reminder of Oct 8 would make the receipt of Oct 5 an early one.
- **`CycleState.expected` still follows the newest statement, whatever it means,** because the settled test C18-12 21-10 to 21-12 says so. The readers leave it out through `expectedOf`.
- **A figure that stands in never becomes the kept balance,** or it would stay after the tracked figure is read.
- **A40 and BillTap's own adjustments.** The host gives no field for them. What is added back goes up to what the other payments leave open of the amount owed. Where a credit in BillTap and the mark together pass the bill, the higher figure can be too high by the credit, never too low.

## Tests

| What | Where |
| --- | --- |
| The rows of S-88, F and V (cards: V), listed order, each decision stored, read back and replayed | `rowsS88.ts`, `reviewCycle20.test.ts` |
| Beside the rows: a deferred month, a mark named by ID, the first notice in all six orders, several marks named, ten and eleven days, a stand-in that is paid, a change of what the card tracks, the user's own word, two marks on a reconciled month | `reviewCycle20.test.ts` |
| The view and the engine agree after every step of each S-88 row | `viewAndEngine.test.ts` |
| The drawn histories, with the gaps closed, and the card's histories | `mailHistories.ts`, `mailHistories.test.ts` |

**The random search** now also draws moved autopays, marks made on the day of the notice, payments marked 6 to 10 days before the biller has them, and equal halves. A user a month behind was drawn already, and now meets these marks. `npm test` draws 3,000 of them and 1,500 cards, in 87 s within the whole run (163 s in a later run, while other programs held the machine); `--deep` draws 40,000 and 20,000.

- **Nothing reads too low without a named limit.** The deep run of 40,000 found two histories that no limit named. Both were gaps in the test's own explanations, not in the engine: a failed autopay marked on another month than its own, and a payment made on the day of a later bill. I named them and ran those two lots again; they pass. The other eight lots passed before that change, which only adds explanations. The 20,000 cards pass.
- **Against the engine as it was before this repair:** 24 of the 3,000 and 123 of the 1,500 cards read too low with no explanation. Now none.
- New names for limits, each worked from the history:

| Limit | Histories of 3,000 |
| --- | --- |
| A payment marked before the biller has it | 606 |
| A bounce that fits several payments (X71) | 225 |
| A bounce whose number no record carries, of a numbered receipt (X69, X71) | 92 |
| An autopay marked as paid whose failure has not been told yet | 85 |
| An autopay that the biller canceled, marked as paid (A33) | 78 |
| A bounce of a payment BillTap has no record of (X69) | 31 |
| The failure of an autopay whose notice fitted several open months (X42, X69) | 22 |
| **An autopay moved after such a notice, marked as paid (X42; point 2 above)** | 11 |
| A bounce more than 14 days after a mark that was made when the payment was ordered (X69) | 7 |
| A failed autopay marked on another month than its own (A33 looks at its own month) | 4 |
| Only in the deep run: a receipt taken for an autopay that had failed (X42); a receipt that fits the mark of a payment that came back (X71); one mark for two equal payments (X79); an autopay announced after its month was marked as paid (X42) | 22, 4, 6 and 1 of 40,000 |

- "Marked before the biller has it" is no defect: the user marks a payment when they order it, and until its day the biller has nothing. I count it so that it hides nothing else.
- **X79 can also read too low**, rarely: 6 of 40,000 drawn histories. Two equal payments stand within days of each other, one mark fits both, and the second one's bounce is taken for the first's. Its ticket says that it errs to owing.
- The search compares the total over the months, not each month. Changed amounts (A37's limit) are not drawn.

## Wrong repairs

One at a time in a scratch copy, against `reviewCycle20.test.ts`. All are caught.

| Wrong repair | Caught by |
| --- | --- |
| The moved payment placed as today | 88-01, 88-04, 88-05 |
| On its month however late the new day | 88-06 |
| By the biller's due date, not the one in force | No row; a test beside them |
| The span from the newest notice | 88-01 to 88-05 |
| The first day lost when the older notice is read second | 88-03 |
| A mark named by its ID not kept when the payment moves | No row; a test beside them |
| A38 asking about a confirmed mark | 88-24, 88-30 |
| Not asking for a mark on the older month | 88-27 |
| Asking on a weekly bill for it | 88-29 |
| Asking at 11 days; not asking at 10 | 88-31; a test beside them |
| The other meaning winning by its later day | 88-41, 88-42, 88-45 to 88-47 |
| Winning because it was read first | 88-42, 88-47 |
| "Amount due $0.00" closing a card tracked by its balance | 88-48, 88-49 |
| The same only while no balance is known | 88-49 |
| A $0.00 balance not closing one tracked by its minimum | 88-44, 88-50 |
| The remaining amount not added back | 88-61, 88-63 on V |
| Added back up to the whole bill | No row; a test beside them |
| The minimum standing in for the balance | No row; a test beside them |
| A left-out reminder opening the window | 88-42 |
| The kept amount read whatever it means; a left-out figure ending the user's word; a stand-in becoming the balance | No row; a test beside them for each |

## Commands

| Command | Result |
| --- | --- |
| `npm run typecheck` | clean |
| `npm run check` | ok, 382 source files |
| `npx jest` | 45 suites, 4,604 tests pass, 16 min 33 s on the shared machine. After it I changed only the explanations in `mailHistories.ts`, and ran that file again: it passes |
| The new search with `DEEP=--deep` | as above, 15 min 43 s |

## Not performed

- `--deep` of the older short histories and of S-86.
- Cards: one month only, no past-due amounts (X78), no bill of the next month.
- No change to BillTap, and no Git.
