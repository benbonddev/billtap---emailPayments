# STOP-26: C42 still asks for corrections (42 of 42 cycles, 287 of 287 assignments)

2026-12-30. Closing review C42 (dispatch 287, digest 30735cbd): good with targeted amendments, minor-local. One High, three Medium. DC-20: "If C42 still requires corrections, stop and bring me a recommendation that distinguishes fundamental design problems, implementation-level corrections and independently repairable defects." So nothing more is dispatched, and **the design text is unchanged since C42 read it.** What follows was tried on a copy of the trial only.

## The findings, by the owner's three words

**Fundamental design problems: none.** C39, C40, C41 and C42 each say so.

**Implementation-level corrections: three.**

| | What is wrong | The correction, word for word |
| --- | --- | --- |
| F1, High | October is skipped and past due, so BillTap doubts whether November's payment paid November. October's old bill, sent again with no date, ends that doubt. November reads $0, and $100 is owed. As built too | Rule 9: "Such a figure shows no month clear and ends no doubt about another month (rules 13 and 14), and it lifts no skip." With C42's three histories, each with its control, and its two smaller ones, in row (73) |
| F2, Medium | The list of what the app layer must be given (B3), and Slice 5's list for `src/app/types.ts`, leave out rule 9's marks. A screen filled by that list shows "paid" while the engine asks | B3 and Slice 5: `cycleViews` gives every field that `cycleFacts` works out, never left out where it finds one: `zeroAgainOf`, `again`, `undated` and the day of `closed` among them. A test that the view and `cycleFacts` give the same two figures for each history of row (73) |
| F4, Medium | The permanent tests could excuse F1 and F3, and never skip a month that owes | Slice 5: kind 6 skips a month that owes and one that doesn't, before and after an email shows that it is owed. The skip's predicate excuses only where no email held shows the month owing. One more check: the same history without its repeated emails never gives a higher figure for any month |

**Independently repairable defect: one.**

| | What is wrong | The repair |
| --- | --- | --- |
| F3, Medium | October's payment bounces, by a verified email, and the user skips October. $100 is paid for November, and the biller uses it for October. Both months read $0, and $100 is owed. BillTap asks after a past-due notice in the same place, and not after the bounce. As built too. Limit 3 and the page (lines 5 and 10) state it wrongly | Rule 14: a payment of the skipped month that came back counts as the biller's word that the month is owed, as a past-due figure does. Both orders of skip and bounce |

## What was tried, on a copy of the trial

- 11 histories worked by hand first, each on a fixed bill and one that varies (`rows-of-C42`, not yet in the evidence): the form that C42 read gives $0 in each of F1 and F3. With F1's sentence and F3's repair each asks, $0 or $100, and the controls stay: 32 of 32 checks.
- Nothing else moves: C40 164 of 164, C39 66, C38 102, C35 33, C34 67, C33 42, 206 examples of the text, 448 rows of the older lists, 16,676 reading orders.
- 5,000 accounts of four months with a skip in one month of eight (`answers-by-month`): 6 read paid before, 1 with the repair of F3. 84 questions more, on 1,734.
- Not tried: "lifts no skip" for a past-due notice sent again after the skip. The total is right there, on the wrong month.

## Recommendation

1. Fold these four corrections and nothing else, in the words above. F3 with them: it only ever adds a question, it is tried, and it takes most of a limit off the owner's page. Left out, it is a defect of its own on the release list.
2. **No further review of the whole design.** In place of it one narrow, independent check: do the four corrections say this and nothing more, does any sentence of C12 contradict them, and do the histories come out as worked by hand? It may not reopen the design. Whatever else it meets goes on the release list as its own defect.
3. Then the design goes to the owner for his final approval, with the limits he must accept by name.
4. From there the search for rare histories is the permanent test's work, in the build, and the code reviews'. Four reviews in a row found one or two rare histories each, narrower every time, and no fault in the rule. A fifth reading would likely do the same.

What this can't promise: that no rare history is left. The release stays blocked by the 16 defects on the list in any case.

**Asked of the owner:** his yes to 1 and 2, which needs one more assignment (288) for the narrow check. Cycles stay at 42 of 42. The build's assignments are asked with the final approval.

**Counters.** Review returns follow the cycles (42 of 42): DC-20 names cycles and assignments, and the returns count the same closing reviews.

## Outside the design

C42 found one more way for the release gate to pass: `state: complete pending code review` counted as complete. Corrected the same day in `scripts/release-gate.mjs`, with a test, under BUG-007, which stays open until an independent code review.

**Lifted 2026-12-30 by DC-21** (`../OWNER-2026-12-30.md`): the four corrections as above, then one targeted verification (288). No further review of the whole design.
