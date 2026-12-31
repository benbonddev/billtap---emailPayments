# M1: a next month's bill that prints no date

Repaired. I worked both histories by hand from rules 9 and 13 and read the text as ruling 4 does.

**By hand**
- *First history.* $100 billed for October, $200 paid. November's bill of Nov 1 gives what October's gave, so it is read both ways. As November's bill it says that this bill is out. By Nov 2 $100 had been paid beyond October's bill and may have gone there. The payment of Sep 22 comes back: **October $0 or $100.**
- *Second history.* $150 billed for October, $200 paid, $50 beyond it by Nov 2. The first $100 comes back: **October $50 or $100.**

## The change

`src/engine/months.ts` alone. A month now also keeps the days of its emails that may only have given something again (`mayBeOut`), and `wordsOnOthers` looks at them as days on which its bill is out. As an older bill's repeat the email says nothing, so it takes no other day's place: neither the due date, nor the day after the older month came due. The question still names such a bill as one that BillTap has not read.

## Tests

| | Figures by hand |
| --- | --- |
| Both histories; the first with November's second undated bill | October $0 or $100, $50 or $100, $0 or $100 |
| Every payment stands, two undated bills | $0, no question |
| Then October skipped, and $100 paid for November | November $0 or $100 |
| Then October answered: $100, or nothing due | $100, $0 |
| The later payment comes back: made the day after the bill; a week after, back before November is due; standing when November came due | $0 or $100; $0; $0 or $100 |
| October's own bill again on Oct 22 with no date: a payment back after it; before it | $0 or $100; $0 |

- They are rows of `doubts` in `rowsS85.ts`: both kinds of bill, every order of the emails, each decision stored and decided again. No other row changed, those of (73) and the example of Oct 22 among them.
- **New kind of short history,** "a next bill that prints no date": 183 histories on each kind of bill to five steps, 213 to six. On the code as it was 6 fail on the fixed bill, with $100 said and $200 owed. Now none does. On a bill that varies the old code did not fail it; there the rows catch it.

## Wrong repairs

| | Fails |
| --- | --- |
| The code as it was | 6 rows, and the new kind |
| The undated bill taken as the only day that November's bill is known by | 73-76, on both kinds of bill |
| It takes the due date's place | "a payment that stood when November came due", on both |
| It counts as a bill read | both of these |

## Questions in ordinary months

None is new. I drew 3,000 histories of three ordinary months, each billed and paid once, half of the bills with no date and with reminders between, and played them on the code before and after. **No figure differs at any step.** 637 ask at some time and 355 at the end, before and after alike. Those questions are rule 9's own, for an amount given again with no date.

The one new question outside M1's histories needs an overpaid month and a returned payment: October's own bill again with no date, after its due date, and then one of two payments comes back. By the text it asks, since the email may be November's bill.

## Checks

- `npx jest`: 41 suites, 3,882 tests, all pass, in 8 min 29 s.
- `npm run typecheck`: clean. `npm run check`: ok, 374 files.
- `--deep` for every kind with undated emails, and the new one: 12 runs, all green, in 17 min. The allowed list is unchanged.
- The scratch tests are out of `src/`. I ran no Git command.
