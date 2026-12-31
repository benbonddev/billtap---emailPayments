# Slice 5, repairs of code review 2, with T1 and T2 of review 3

R1 to R6 are repaired, as ruling 3 says, but for one predicate of R6 that I left as it was (below). So are T1 and T2. R7 and T3 are left alone. I worked each history by hand first and agree with every finding. No engine change lowers a figure or takes a question away.

The rows are in the group `doubts` of `rowsS85.ts`: each on a fixed bill and on one that varies, in every order of its emails, with every decision stored and decided again. What the user does keeps its place in the order.

## Findings

| | Change | Rows | A wrong repair fails |
| --- | --- | --- | --- |
| **R1** | `fallsOf`, `answeredBefore` (`months.ts`): below | "an answer, then a bill of its day"; "a bill, then an answer of its day, and later emails"; "two answers of one day", and with later emails; "an answer and a notice of one day", and the other way round | 8 rows: the engine throws again |
| **R2** | C4 is out; the condition is what it was before | C4's own history, skipped before or after the return: October $0 or $100. "the overpayment of a skipped month comes back", with $200, with $150, and with two payments: October $0 or $100 | 10 rows with C4 back |
| **R3** | `repeatsForSkipped` (`decide.ts`): a kept reminder counts only for another reminder | "a reminder and a dated notice of one day", the same with a dated bill, and with an undated reminder: September $100. "the reminder read twice": $0 | 6 rows; 2 where a reminder read twice lifts the skip |
| **R4** | `leftAlready` (`months.ts`): the user's answer is among the figures that say what the month owes | "skipped after an answer that counts the return", and with two payments: November $0 or $100 | 4 rows; 9 where the answer counts in working out its own fall |
| **R5** | `release-gate.mjs`: an entry of `gates:` that doesn't start with `- gate: ` stops the gate | 9 new cases, the forms of the review among them | the old script fails 6; the other 3 are controls or were stopped already |
| **T2** | the same line: it also stops where the name is not a plain or a quoted word on its line | 9 new cases: `>-`, `\|`, a comment, nothing, a tag, an anchor, an alias, an escape; and a control | without it, all 8 forms pass the gate |
| **R6** | A new kind of short history, and two narrower predicates: below | | the engine before R1 throws within 18 histories of the new kind |

**R1, a different form from the one tried.** What an answer shows is worked out on the same bill, but there only answers given *before its day* show anything. So each step has fewer answers left, and it must end; there is no guard on depth.
- I also looked for other ways round. A figure rests only on earlier days, or on an older month of the same day. A skip is worked out with no skips counted. So the answers were the only loop.
- *Why not the review's form:* it leaves answers of the same day out of `openBefore` everywhere, also where nothing loops today. That could lower what a month had open, and so drop a question. Mine gives the same figures as before wherever the engine did not throw.

**T1, the work that doubled.** My first form kept the work for a day on whichever bill asked for it, so it doubled with each answered month. It is now kept once for the whole bill (`forAnswers`).
- *Why that is the same, by hand:* the bill for a day counts only the answers before that day. Asked from the bill of a later day, "before the later day and before the earlier" is just "before the earlier". An answer's own day is always before the day it is asked from.
- *Test* (`reviewCycle18c12c.test.ts`): a weekly bill with 8 and with 24 answered months makes at most one bill for each day of an answer, and stays under 30 seconds. The 24 take 0.3 seconds. With the doubling back, the 8 make 256 bills against 9 allowed, and the test fails at once.

**R4** needs no second condition: on that same reduced bill the answer doesn't count for its own fall.

**R6.**
- "Answers and emails of one day": 315 histories on a fixed bill and 318 on one that varies, to five steps. On the fixed bill, 42 have an answer on an email's day and 4 have two answers on one day.
- The allowed list is unchanged: 472 histories.
- **X68, form (g),** now covers only what the later month is short of beyond the payments that stand on it, since rule 14 asks about those. By the figures of R2's history it covers nothing there. My first try, "no payment stands on the later month", was too narrow: a month can be short of both.
- **"A payment that BillTap never saw"** is as it was. I tried ending it when the payment is recorded on a later day, and `--deep` showed one history, on both kinds of bill, where the cause goes on: $150 billed, $100 paid, $50 paid but not on record, a $0.00, the $100 returned, then the $50 recorded two days later. BillTap says $0 and $100 is owed: $50 for each of the two limits.
- **X75:** where an older month is skipped, its amount is now measured from all that was charged for the month, since BillTap would ask up to that. This was needed by four histories, on both kinds of bill, that form (g) had excused.

## Wrong repairs

Besides those in the table, I reran the ones that touch these lines: F3, F4, F9, the reminder of report 2, six of the first list on answers, skips and moved money, and three proof runs of the short histories. All fail as before; the one on money left over for two months fails only when written the second way, as in report 1, and I did not rerun it so.

One more of my own is caught by nothing: an answer worked out from no other answer, not even an earlier one. No row and none of the ordinary short histories shows it. The rule as built counts the earlier ones.

R2's wrong repair is caught by the rows only. The short histories don't draw a payment for a month made before its bill beside an overpaid older month.

## Seen, not repaired

**A true answer for one month, then that month's own notice.** It is older than this round, and I found no stated limit that covers it.

| Day | Email or payment | Biller has open, October / November | BillTap |
| --- | --- | --- | --- |
| Oct 1, Oct 10 | $100 billed; $200 paid | $0 / – | $0 / – |
| Nov 1, Nov 5 | November's bill $0.00; the $200 comes back | $100 / $100 | $100 or $200 / $0 |
| Nov 10 | $100 paid, recorded on November | $0 / $100 | same |
| Nov 12 | November's bill: $100, $0.00 past due | $0 / $100 | $0 / $0 or $100 |
| Nov 14 | The $100 comes back | $100 / $100 | $0 / $100 or $200 |
| Nov 17 | The user answers for November. The card names no other month, so: $200 | $100 / $100 | $0 / $200 |
| Nov 22 | A past-due notice of November: $100 | $100 / $100 | $0 / **$100** |

October's $100 was inside the answer, and the notice puts November's own $100 in its place. The new kind of short history leaves notices out because of this, so `--deep` does not show it. It showed there first, at six steps. The rows cover a notice on an answer's day.

## Checks

- `npx jest`: 41 suites, 3,797 tests, all pass, in 9 min 21 s.
- `npm run typecheck`: clean. `npm run check`: ok, 374 files. The gate still refuses this repository, as it must.
- `--deep`, in two parts:
  - The whole run after R1 to R4: 37 of 43 green. The six red ones were three kinds on both bills, each from a predicate I had narrowed too far, not from the engine.
  - With the predicates as they are now, and after T1's repair: every kind that was red, the three-month kinds, the other late entries and the new kind, 14 runs, all green. I did not run the rest again, as you said: T1's repair changes no figure.
- The wrong repairs of R1 to R4 ran before T1's repair, which changes no figure.
- The scratch tests are out of `src/`. I ran no Git command that reads or changes the repository.
