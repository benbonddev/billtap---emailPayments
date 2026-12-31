# Repairs of integrated review 2: IR-1, IR-2, IR-3, IR-5

All four are repaired, and so is the minor point beside IR-1. I worked each history by hand first. No new stored field was needed. IR-4 is left for S6.

Rows are in the group `doubts` of `rowsS85.ts`: on a fixed bill and on one that varies, in every order, each decision stored, read back and decided again.

| | Change | Tests | Wrong repairs, and what they fail |
| --- | --- | --- | --- |
| **IR-1** | `buildProposal` (`decide.ts`): a refund's email that is a copy, in spam or set aside notes nothing. One ignored for any other reason is noted as before | "a refund and its copy", "in spam once more", "set aside once more": $80 to $120. "no refund but a copy of one", "in spam", "set aside": $0 | Every ignored refund noted: 12 rows. Only a copy left out: 8. No ignored refund noted: 75 |
| **The same email noted twice** | `noteCredit`: an email's refund is looked for on every month of the bill | "a refund read twice", below: $40 to $80 | Looked for on one month alone: 2 rows |
| **IR-2** | `joinCycles`, `joinStated` (`state.ts`): below | 13 pairs of emails on both kinds of bill, in `reviewCycle18c12c.test.ts` | The code as it was: 25 tests. Seven others: 2 to 24 each |
| **IR-3** | `statementChanges` (`decide.ts`): the mark `sent` goes with the figure whenever it is dated by its sending | "a reminder dated by its sending": $0 to $100. "the same, of a paid bill": $0, no question | The code as it was: 4 rows. Taken for an email with no date at all: 2 |
| **IR-5** | `release-gate.mjs`: any `release_blocking` but `true` or `false` stops the gate, also an empty one, and one in quotes. Every file is read with either line end | 13 values, each in a header and in an ITEM.yaml; one test of Windows line ends in a header and in an ITEM.yaml | The script as it was fails 10 of these 14 |

**The email noted twice.** $200 billed Oct 1; $120 paid Oct 12 and again Oct 13. An email of Oct 25 says $40 was refunded. No payment of $40 is on record, so it is noted on November. The user then records $40 paid on Oct 14, and the same email is read again: now it fits that payment, and was noted on October too. One $120 comes back. BillTap said $40 to $120; right is $40 to $80.

**IR-2.** A move now joins the two months as if the emails of both had been read for one:
- every figure of both, with its marks, as `ownStated()` reads them;
- the newest statement date;
- the amount: above $0.00 before $0.00, then the newest, then the larger of one day;
- the newest minimum.

*The test of equality:* each pair is read directly on the new month, in both orders, and through a move, with either month holding either part. All four leave the same date, amount, minimum and sets. The pairs hold the three rows of the review's table, a lower amount last, two of one day, the same statement on both, a later $0.00, emails with only a due date or no date, a reminder dated by its sending, and minimums.

**Left with T-X2.** The balance, the closure, the user's whole-bill amount and the user's answer are still the replaced month's where it has them, even where the new month's are newer.

## Checks

- `npx jest`: 41 suites, 3,856 tests, all pass, in 16 min 16 s with the machine shared. The output is in `/home/claude/s3/.work/s5/full-r4.txt`.
- `npm run typecheck`: clean. `npm run check`: ok, 374 files. The gate still refuses this repository, as it must: 17 of 19 open.
- The short histories give the same counts and need the same list as before, so I did not run `--deep`.
- The scratch tests are out of `src/`. I ran no Git command.
