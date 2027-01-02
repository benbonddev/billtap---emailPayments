# The bounce's number kept on a mark, and the search put right

Group 1 is repaired, the test's answer is corrected, and groups 3 to 7 have names. The whole suite passes: 46 suites, 4,715 tests. **The deep runs go on.** I claim no result for them here.

## 1. The repair

Three short edits, as tried, no new field:

| File | Change |
| --- | --- |
| `engine/decide.ts` | A bounce that ends a mark leaves its number on it (A32) |
| `engine/month.ts` | `entryNumbers` leaves that number out, so it finds the same number and conflicts with none |
| `engine/state.ts` | A confirmation after the bounce doesn't take the number over |

- **Rows 91-01 to 91-03** give your figures on F and V: through `decide`, stored, read back and replayed, and in the view test (`rowsS91.ts`, `reviewCycle21.test.ts`, `viewAndEngine.test.ts`).
- **91-02:** the receipt of Oct 20 is recorded in silence, as a new payment after a return is.
- **The control** is a test beside the rows: a bounce #R7, then the late receipt #Q1. It stays evidence, and October owes $100.

| Wrong repair | Caught by |
| --- | --- |
| The number not kept | 91-01, 91-02 |
| Read as a conflict | No row; the control |
| Taken over by a confirmation | No row; a test beside them |

No settled test was changed.

## 2. The test's answer

The user now answers only what the card offers. "The same payment" needs a card that names their mark. Otherwise they record the payment, or leave the card where their mark of it still stands.

**This shows one more effect of a card you have sent to S6.** The user marks a payment on Sep 12, and its receipt #Q1 comes dated Sep 21. BillTap asks "Record this early payment?" and doesn't name the mark (CYC-44). The user leaves it, so #Q1 is on no record. A bounce of #Q1 on Sep 27 then finds nothing, for the mark is 15 days old, and the month reads paid. It is rare (3 of 4,000 monthly histories), and the search puts it under X69. If the card named the mark, the user could say "the same payment", and the number would be kept.

## 3. The names in the search

| Group | Name in the search | What the history must show |
| --- | --- | --- |
| 3 | A receipt taken for an equal payment that had come back, and then its own bounce (X42, X69) | The other payment came back first; the receipt is within five days of it, dated no later than that bounce, and no number speaks against it |
| 4 | A receipt read after the bounce that ended its mark, with no number in common (X42) | The mark is more than five days from the payment; the receipt came after the bounce; they share no number |
| 5 | A bounce that fits several payments (X71) | Three more forms: the month was covered when the receipt came; an unanswered bounce of before the bill; a later mark within five days of the payment that had come back |
| 6 | A bounce whose number no record carries, of a numbered receipt (X69, X71) | Such a bounce lies between this payment and its own |
| 7 | Two payments, each marked on another month than its own (A35) | Both marks are on wrong months, one within five days of the other payment |

- **Each needs the amount to fit,** as the others do.
- **They don't hide the older defects.** I ran the new search on the older engines:

| Engine | Unexplained of 2,000 weekly and 1,200 monthly | The history of group 1 |
| --- | --- | --- |
| Before this repair | 0 and 0 | found |
| Before A43 | 102 and 34 | found |
| Before A41 | 83 and 30 | found |
| Now | 0 and 0, and 0 of 8,000 in a wider run | explained |

Group 1 is rare: one history of 60,000. So `npm test` holds it by the rows, not by the draw.

## 4. X79 counted again

On the same 8,000 histories (4,000 monthly and 4,000 weekly): **14 now, 13 with the old answer.** So the wrong answer did not make it look larger. The deep run gives the count over 60,000; before, it was 90.

## 5. Commands

| Command | Result |
| --- | --- |
| `npm run typecheck` | clean |
| `npm run check` | ok, 387 source files |
| `npx jest` | 46 suites, 4,715 tests pass, 21 min 33 s on a machine with a load of about four. `mailHistories.test.ts` took 117 s of it |

## 6. The deep runs

```
sh /home/claude/s3/.work/c24/scratch/deep.sh
```

- It runs the older short histories in seven pieces, then the drawn histories, one jest at a time. About an hour.
- `sh /home/claude/s3/.work/c24/scratch/deep.sh names` checks the pieces: each of the 51 tests is in exactly one, "three payments and a $0.00" on F and V among them.
- Logs: `/home/claude/s3/.work/c24/deep-1.txt` to `deep-7.txt` and `deepmail.txt`. `deep.done` appears when all are through.
- They started by themselves after the full run.

## 7. After the review: the name of group 3 made true

- **The change, in the test only.** "A receipt taken for an equal payment that had come back" now also needs `R9.kept_as_evidence` at that very receipt. The harness notes it as it plays (`kept`), as it does for the cards the user leaves.
- **The four diagnosed histories keep the name:** 10044, 16408, 16482 and 33924. In 4,000 weekly histories it now stands for 9, not 50. The other 41 have other names, which were there already: mostly X71 and X69.
- **All 60,000 histories of the deep draw, played once on this rule: four had no name.** None is due to the change. They come from the corrected answers, where the user leaves a card that doesn't name their mark:

| History | What happens |
| --- | --- |
| Week 12827; month 14309, 20333, 25547 | The biller tells a payment twice. The user leaves the card about the first email. The second, with a new number, is recorded by Auto for the next month |

- This is **form (m) of X71** (`BUG-005`): the engine isn't given the open question. They now have that name. It needs both facts: the user left the first card, and `R9.auto` recorded the second email.
- `mailHistories.test.ts` passes (21 tests, 97 s). `npm run typecheck` and `npm run check` are clean. I did not run the whole suite again, since only `mailHistories.ts` changed.
- **The deep pieces go on.** I paused them for about 20 minutes while I played the 60,000. The drawn histories had not started when I changed the test, so they run on it.
