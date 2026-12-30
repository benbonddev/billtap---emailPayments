# Targeted verification of C42's four corrections (dispatch 288)

The owner approved four corrections, "followed by one independent, targeted verification of those corrections" (DC-21, `OWNER-2026-12-30.md`; D-021). This is it. It is **no review of the whole design**, and none follows it.

## The four corrections, and where they are in the text

`CORRECTIONS.diff` is every change to `DESIGN.md` since closing review C42 read it. Nothing else changed.

| | The approved words (`STOP-26.md`) | Where |
| --- | --- | --- |
| F1 | Rule 9: "Such a figure shows no month clear and ends no doubt about another month (rules 13 and 14), and it lifts no skip." | Rule 9, with three histories; Slice 5's list for `combine.ts` and `decide.ts`; C18-12 (73), "A skipped month" |
| F2 | `cycleViews` gives every field that `cycleFacts` works out, never left out where it finds one | B3; Slice 5, `src/app/types.ts`, with a check at compile time; Slice 5, `viewAndEngine.test.ts` |
| F3 | Rule 14: a payment of the skipped month that came back counts as the biller's word that the month is owed, in both orders | Rule 14, "The user's own word on an older month"; the limits "A month the user skipped", "Money recorded on this month is taken for this month's bill first" and "What went into a later month and out again"; C18-12 (73) |
| F4 | Kind 6 skips a month that owes and one that doesn't; the skip's excuse is narrow; the same history without its repeated emails never gives a higher figure | Slice 5, "Every short history, as permanent regression tests" |

The owner's page changed in the same places: lines 5, 10 and 19, and the table "What changed since check 36".

## The questions

1. **Do the four corrections say what was approved, and nothing more?** Read the diff line by line.
2. **Do they hold?** Work the histories of row (73), "A skipped month", by hand from the biller's account, and draw your own around them. *The one that nobody had tried before:* a past-due notice sent again with no date after the user skipped the month. Vary it: before and after the next month's due date, before and after the next month's payment, told first by a notice or only by a bill, twice, with a bounce of the skipped month, with only a due date, on a bill that varies.
3. **Do they agree with the rules beside them?** Rules 5, 9, 12, 13 and 14, the two limits they changed, row (70) (a dated bill or notice opens a skipped month), and X68. Is there a sentence of C12 that now says something else?
4. **Do the app layer and the engine agree,** in the amount, in the lower figure and in `settled`? B3 against `cycleFacts`, field by field, and by run. Does a change of the user's (a skip, an answer) also lead to the same figures and to a question where there are two?
5. **Can the permanent tests excuse these failures?** Read Slice 5's predicates and the list of excused histories as a developer would who wants a green run. Would F1, F3 and the repeated notice each fail the test on the form that C42 read? Is any excuse still wide enough to hide one of them, or a near relative?
6. **The numbers below.** Reproduce at least one of each kind.

## Two places where the coordinator's own tests moved the trial, after the first folding

Judge these as part of the corrections. No other rule was touched.
- *Rule 13's reader of F1:* an old bill with no date, taken for the next month's, also dated the day that month's bill came out, and so ended a doubt. The approved words name rule 13; the trial did not follow them there.
- *A new bill that prints only its due date* says which month it is for. It opens a skipped month that it shows past due, also where an older month once had the same amount past due. Rule 9, last example of the skip; C18-12 (73).

## The evidence

- *Rows worked by hand first* (`rows-of-C42`): 88 checks, on a fixed bill and one that varies, all agree. On the form that C42 read the corrected histories give $0 for the next month, or open the skipped one.
- *Every earlier row:* run again on this form: C40 164, C39 66, C38 102, the one on later questions 73, C35 33, C34 67, C33 42, C32 121 + 116 + 97 + 114, the examples in the text 206 + 108 + 30: all agree. `rows-of-C40` in every reading order: 430 of 11,410 runs differ (X55), as before. `rows-of-C42` in every order, skips and entries moved too: 3,140 of 9,360 differ, by whether the skip comes before or after the bill that shows the month past due; in none does the sum fall.
- *Every short history with a skipped month that owes* (`every-small-history-2`, `SKO=1`; the biller's account kept by month): 150,302 histories in six runs. None where an email shows October owing and November is too low. Six are low by X68. With the check "without its repeated emails never a higher figure" (`META=1`): 6,101, 6,941 and 30,449 histories: none left on the corrected form but X76's, and three in a further 54,683, on a bill that varies, where a bill that prints only its due date comes again: there the figure with the repeats is the true one, and without them it is too high. The 30,449 were run on the very last form: 178 by X76, three by X68.
- *The proof that the search can fail:* on the form that C42 read the same search finds 4 of 4,436 histories by F3 and 9 of 3,767 by F1 and F3, and 32 and 23 that the check on repeated emails refuses, the notice after a skip among them.
- *The view and the engine* (`VIEW=1` in `drv.ts`, after every email of the rows of C33 to C42 and of random accounts): 92,572 looks at a month over the rows, 76,530 over accounts with skips: none differs in amount, lower figure or `settled`. No month with two figures was settled, and every email that brought two figures raised its card.
- *A mark left out:* the compile-time check refuses each of seven fields taken out of the view's type one at a time. At run time a view without `again`, `zeroAgainOf`, `undated`, `sent`, `own`, `refunds`, `moved`, `shown`, `unsure`, `endedOn`, `older` or `laterWords` differs from the engine in at least one row or account; for the day of `closed` no row or account drawn so far shows a difference, so only the compile-time check holds it.
- *Accounts with a skipped month:* four months, one skipped in eight, answers given: 1 of 5,000 accounts reads paid with money owed (6 before): the skipped month was owed and nothing had said so. Six months: 8 of 8,000 (9 before). Beside today's code, 1,200 accounts, 19,082 days, day by day: 644 better, one worse (two payments on one month bounce, one of which had paid an older month; a stated limit).
- *The built suite with the trial:* 56 expected failures of 1,432, the same as before.
- *Not run again:* the counts in which no month is skipped and no email comes without a date. The change touches only what a skip or such an email leaves.

## What is outside

What you meet outside the four corrections goes into a list of its own, "Outside these corrections": each with its history, for a release-blocking defect of its own. It does not count against the corrections. If something **invalidates a correction, or the design itself**, say so first and plainly: it goes to the owner before anything else is done.
