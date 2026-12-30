# The design of the decision engine's repair, for your final approval

2026-12-30. For the owner. The design is `DESIGN.md`, digest `sha256:56d6d66cdd51f8229001d4220d007dda4c40f8464155003b25958dead64d7bb5`, and a copy as one text is `07_CYCLES/FINAL.handoff.md`. DC-21 asked for this after the targeted verification. That verification did not come back clean: see "What was checked last".

**The decision.** Approve this design as written, so that it can be built and tested. That includes three limits and nine postponed defects by name, below. It does not approve a release: 18 defects still block that.

## What the design does

BillTap works out what a month still owes from the biller's own figures, your payments, and what came back. Where the emails allow only one answer, it states it. Where they allow two, it shows both, keeps the reminder on, and asks. Apart from the limits and defects below, it does not say "paid" while an email speaks against it.

- You pay October's $100 twice, November's bill uses the extra, and one payment bounces. Today: October and November are paid. New: "October: $0 or $100?"
- You skip October, which is past due, and pay November's $100. The biller uses the money for October. Today: November is paid. New: "November: $0 or $100?"

Slices 1 to 4 are built and cleared. **Slice 5** (this rule and its question) and **Slice 6** (a late receipt of a bounced payment no longer confirms the retry) are left to build.

## What was checked last

The independent verifier's verdict (dispatch 288): **verified with amendments.** It found neither the four corrections nor the design invalid. It found one serious gap, in the third correction, and four smaller points.

**The gap.** September and October are paid, and November's bill says nothing is past due. September's payment bounces, you skip September, and you pay November's $100. The biller uses that for September. All three months read paid, and $100 was owed for November. BillTap let November's "nothing past due" end the doubt, though it is older than the bounce.

**The repair,** one sentence of the verifier's: only a bill or an answer *newer* than the bounce ends the doubt. All five of its amendments are in the design now.

**What you should know before you approve.** The verifier tried its sentence on its own copy, and no earlier result changed. I then tested all five together, as listed below. No independent reviewer has read them together, because the 288 assignments are used. The independent code review will be the first to do so.

| Your point in DC-21 | Result |
| --- | --- |
| 1. The four corrections, their interactions and scenarios, and the past-due notice sent again after a skipped month | Three hold as written, the past-due notice in every variation tried. The third is completed by the sentence above |
| 2. The app layer and the engine agree | The same amount, the same lower figure and the same "settled" in all 130,904 looks at a month. Each month with two figures raised its question |
| 3. Permanent tests can't excuse these failures | The excuses are narrow now. The verifier made three points stricter: each correction has a proof of its own, the search starts from three months too, and "the next month" became "any later month" |
| 4. Unrelated discoveries are defects of their own | X76 and X77, each with its own ticket that blocks the release |
| 5. The release-blocking defects stay tracked | 18 now, `context/release-blockers.json`. The two of the release gate itself (X73, X74) are corrected, and stay open until an independent code review |
| 6. Too many questions after reminders with no date | `items/FEAT-003-undated-reminder-questions.md`, to be judged before the release |

## Measurements

All on a trial build of the design. The product's own tests come with the build. The first table and the cost of reminders were counted before the last corrections, which touch only skipped months and old emails sent again. Six months, three months, skipped months and the comparison with today's code were counted again on the final form.

| | Today's code | The design |
| --- | ---: | ---: |
| Says "paid" with money owed, in 318,243 histories made to break the rule | 8,524 | **32** |
| States too much as a fact, in the same | 5,780 | 88 |
| Ordinary months that ask, of 60,000 | 0 | 1,380 |
| Ordinary months too low, of 60,000 | 1,187 | 0 |

- *Every short history of one and two months,* and of three with a skipped month, 620,586 in all, with emails that come again: each one that is too low is by a limit or a defect named on your page.
- *The cost of undated reminders:* where 40 months in 100 bring a reminder that prints no date at all, 17,959 of 60,000 months ask at some time, and 996 still do at the end. That is your DC-20, and FEAT-003 looks at it.
- *Six months at a time,* 8,000 accounts with one month in five not paid: 7 say "paid" with money owed, five by limit 9 and two by limit 10.
- *The amended form:* every row worked by hand agrees, 138 of them for these corrections alone, and the product's own tests change only in the 56 that the design names, of 1,432.
- *Beside today's code,* 79,929 days of made-up accounts: two days worse, both explained on your page. On 2,881 days today's code says "paid" with money owed and the new rule does not.

## Limits that need your yes by name

In each BillTap can say "paid" with $100 owed until the next bill or notice. Numbers as on your page (`FALSE-PAID-2026-12-26.md`).

| | What happens | What it would cost to ask |
| --- | --- | --- |
| **8** | $100 billed, $100 paid, then "$100 due Oct 15" with no bill date. BillTap takes it for a mere reminder. Read strictly, your DC-20 would ask | More than one month in three asks for billers that send such reminders (5,602 of 15,000) |
| **9** | A payment in the five days before the first bill that BillTap reads, or on its day. BillTap takes it as made for that bill | Everyone whose autopay runs just before the bill is asked every month |
| **10** | An older month was never paid, and no email said so. The biller uses this month's payment for it | Every month after a skip asks |

The other limits (1 to 7 on the page) are what no email shows, or what you or the specs decided before.

## Defects to postpone, by name

None is accepted as a limit. Each blocks the release and has its own ticket. All are older than this repair. X64 and X77 say too much, and never "paid". The others can say "paid" with money owed.

| | The defect |
| --- | --- |
| **X64** | One month behind is told a month too much: $300 in place of $200 |
| **X65** | The fee named in a bounce's own email is not counted |
| **X69** | A bounce of a payment that BillTap never saw is forgotten |
| **X70** | "Remaining balance: $40" on a receipt is not read |
| **X71** | While BillTap asks which payment failed, the bill still says paid |
| **X72** | A bill's amount in a layout that BillTap doesn't know is dropped |
| **X75** | A past-due notice about an older month goes to the newer one |
| **X76** | An old bill of another amount, sent again with no date, sets the next month's amount |
| **X77** | The same kind of old bill overrides the next month's own $0.00, and says $100 is owed |

Already decided by you: X66, X67 (blocking the release), X55 with X68 (before this part of the module closes), X39, X42 and X43 (required for the release).

## What would be built, and by whom

Each line is a separate worker with fresh eyes, and nobody checks their own work.

| Step | Who | Assignments |
| --- | --- | ---: |
| 1. Expected results worked by hand from the rules, before any code; then worked again blind and compared | Two writers, two checkers | 4, and 2 to compare |
| 2. Slice 5, with every short history as a permanent test and the test that the app layer and the engine agree | One developer, who sees neither my trial nor its results | 1 |
| 3. Independent code review of Slice 5 **and of the release gate** (X73, X74) | One reviewer | 1 |
| 4. Slice 6, and its code review | The developer, a reviewer | 2 |
| 5. Corrections and second reviews, as far as needed | | up to 6 |
| 6. Integrated review of the whole repair | One reviewer | 1 |
| 7. X55 with X68: design, build, review | | asked for when I bring you its plan |
| 8. The closing code review of this part of the module, and its verification | Two reviewers | 2 |

**No limit has to be raised for steps 1 to 6 and 8.** The build has its own limits: 3 of 14 code reviews of a repair are used, 1 of 15 integrated reviews, and 18 of 31 closing reviews. The 288 design assignments are used up, and so are the 42 design reviews. Step 7 needs a small number of its own.

I would come back to you only if a review finds that the design itself is wrong, or with the plan for step 7.
