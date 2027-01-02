# The repair of outer cycle 21 (A41, A42, a line of A39)

Both rules and the line are built. Every row of S-89 gives the expected figures and question on both kinds of bill, each decision stored, read back and replayed. The whole suite passes: 46 suites, 4,668 tests. No settled test was changed.

## What you should know

1. **"The same payment" must link the two payments, and that is the app's work (S6).** In 89-08 the mark is paired with the payment of #Q1, and the user says that the receipt of #Q2 is the same payment. If BillTap then only writes #Q2 on the mark, the numbers part the pair and October counts $100. So the answer must also set `linkedPaymentId` on the email payment that the mark is paired with. The field is there already. The test harness does it; no engine code does. Please put it with the cards in S6.
2. **X79 has one form left, and it can read too low.** The mark comes first and has no number. The receipt of *another* equal payment within five days confirms it in silence, as 03 says. When the mark's own receipt comes, the user says "the same payment", but the mark keeps its first number (A32). If that second payment bounces, its number is on no record. The search names this limit: 17 of 8,000 drawn histories. Its first form, the one in the review, is gone.
3. **A new question in one place.** An autopay's receipt with #Q1, beside a mark that #Q0 has confirmed, now asks "the same payment, or a second one?". Before, it confirmed the autopay in silence and the mark counted as that payment. It follows from A41's second point.

## What changed

| File | Change |
| --- | --- |
| `engine/month.ts` | `numbersConflict`: the one answer. `entryNumbers`: the numbers a mark goes by, kept from its emails or of a payment linked to it. `recordedFacts` puts an email payment of another number among those the mark is not linkable to |
| `engine/owner.ts` | `otherNumber` also reads the number of the email payment the mark is paired with, and every place below asks it. `heldPayment`: a mark that only the number tells apart asks as an email payment does. `laterCycle` looks among several open months (A42) |
| `engine/relate.ts` | On a card tracked by its minimum, a $0.00 of any of the three comes first (A39) |
| `engine/decide.ts`, `combine.ts` | The receipt's number is handed on; two exports |

No new record field and no new kind of question.

## Every place that ties a mark to an email or an email payment

| Place | Reads the one answer |
| --- | --- |
| A receipt within five days of a mark (`entriesThatFit`) | yes |
| A receipt beside the payments of its month (`heldPayment`) | yes |
| A receipt that confirms an autopay, and its mark (`markOf`, A33) | yes |
| A receipt and a mark on another month (`marksElsewhere`, A38) | yes |
| A notice and a mark (`resolveScheduled`) | yes |
| The pairing in the month's figures (`heldByBilltap`) | yes, through the list of payments the mark is not linkable to |
| A payment that came back and was entered again (`enteredAgain`, rule 10) | yes, the same list |
| The mark of a failed autopay (`recordedFacts`, A33) | yes, the same list |
| One payment on two months (`onTwoMonths`, A35) | yes, the same list |
| A receipt or correction that names a mark by its number (`namedEntries`, A32) | it looks for the same number, so there is nothing to ask |
| A failure or return by amount and date (`resolveCorrection`) | no, on purpose: a bounce may bear a number of its own (A32) |
| A refund by amount and date (`resolveCredit`) | no, as before: a refund has a reference of its own, and it only asks |

Between two email payments the older `conflictingNumber` still answers. It says the same thing for one number on each side.

## Tests

| What | Where |
| --- | --- |
| The rows of S-89, with the steps between, the questions and the alerts | `rowsS89.ts`, `reviewCycle21.test.ts` |
| Beside the rows: the autopay's receipt, A38 and a notice, each with another number than the mark | `reviewCycle21.test.ts` |
| The view and the engine agree after every step of each row | `viewAndEngine.test.ts` |
| Drawn histories: two payments within five days that may both come back, and bills of every week | `mailHistories.ts`, `mailHistories.test.ts` |

`mailRows.ts` holds what `reviewCycle20.test.ts` and `reviewCycle21.test.ts` share; the expectations of cycle 20 did not change.

**The random search.** `npm test` draws 2,000 histories of months, 1,500 of weeks and 1,500 cards: 97 s by itself and 195 s within the whole run, both with other programs on the machine. I have no time from a free machine.

- Nothing reads too low without a named limit. A wider search of 4,000 monthly and 4,000 weekly histories found none either. The `--deep` run moves to the next task, A43.
- On the engine as it was before, 3 of 3,000 weekly histories have no explanation: each is a second payment's bounce that was dropped (F1). None of 3,000 monthly ones, so the weekly bills are what finds it.
- I added one more named limit: a bounce that gives only a number, without an amount, read before its receipt (X69).

## Wrong repairs

| Wrong repair | Caught by |
| --- | --- |
| The number read from the overlay only | 89-01 to 89-04, 89-06, 89-08 |
| Without that of a payment that ended with the mark | 89-04 |
| Without that of the paired payment | 89-01 to 89-03, 89-06, 89-08 |
| The pairing blind to numbers | 89-05 |
| "The same payment" undone by the numbers | 89-08 |
| A bounce's own number ruling an entry out | No row of S-89; 87-17 |
| The later months looked at only when there is one | 89-10, 89-11 |
| A $0.00 beside the minimum not read | 89-13 |
| The autopay's receipt, A38, or a notice blind to the number (three) | No row; a test beside them for each |
| Asked about as an entry that differs | 89-01, 89-06 |

## Commands

| Command | Result |
| --- | --- |
| `npm run typecheck` | clean |
| `npm run check` | ok, 385 source files |
| `npx jest` | 46 suites, 4,668 tests pass, 27 min 10 s on a machine with a load of five on two processors |
| The older short histories and the drawn histories with `--deep` | **Not run.** I started the first piece and stopped it, as the next dispatch asks. They move to A43 |

## Not performed

- `--deep` of the older short histories, of the drawn histories and of S-86's orders. The first two move to A43 (`/home/claude/build12/REPORT.md`).
- F4 and F5 of the review (`FEAT-006`, X80) are untouched.
- No Git.
