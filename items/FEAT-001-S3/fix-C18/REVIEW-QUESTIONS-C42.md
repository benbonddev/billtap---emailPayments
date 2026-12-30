# The owner's six points, for closing review C42

The owner asked for these answers by name (DC-17, `../OWNER-2026-12-26b.md`). Below is the designer's evidence. **None of it is a finding.** Check each claim against the design, the sources and, where you can, a run of your own, and give your own answer to each point.

The rule is C12 (Slice 5). The programs, the histories and the trial build are in `../evidence/v12/c12/` and `../evidence/v12/candidate-c12.patch` (against 9a63d7d). It is a trial of C12 on the repair as built; C13 is not in it. The trial is a measuring device: where it and the text differ, the text is the design.

## What changed after check 36

Closing review C32 read items 1 to 4, C33 items 1 to 6, C34 items 1 to 7, C35 items 1 to 8, C36 items 1 to 10, C37 items 1 to 11, C38 items 1 to 12, C39 items 1 to 13, C40 items 1 to 14, and C41 items 1 to 15; each asked for corrections. Item 16 is read by nobody yet: please try it hardest, and items 9 to 15 again. Their reports are not in this folder, so that you judge for yourself.

1. *Folds of check 36* (DIAGNOSIS 113): the user's answer and a skip are figures of their month (rule 14); a payment marked as settling the bill says what the bill was and no more (limit, DD-45); an older month's bill was out all along (rule 13).
2. *Folds of the independent assessment, triage 25* (DIAGNOSIS 114): how far a skip reaches (rule 14); a payment and "That was the whole bill" on one day (rule 13); two limits' wording.
3. *Impact round c19* (DIAGNOSIS 115): the question is worked out for every month of the bill; the reach of the read that S6 supplies (B3).
4. *From points 4 and 6* (DIAGNOSIS 115): the same amount again is a reminder only where its email prints no statement date (rule 2, `sent`); a balance kept from before a newer statement with only a due date says nothing beside it (rule 9, in words; the trial had it wrong). Rows: C18-12 (67), and (36), (54) and (57) as changed.
5. *The five corrections after C32* (DIAGNOSIS 116):
   - Rule 2: a payment dated before a dated statement that what accounts for the statement leaves out may be in it or not, whatever the amounts. Before, only the same amount again asked. $100, $40 paid Oct 1, $60 paid Oct 8, $60 stated Oct 9: $0 or $60.
   - Rule 2: an email with no statement date that gives an amount not shown before counts as such a statement. One that gives an amount shown before the last (an earlier statement's, the user's answer, BillTap's own on a bill of one price) asks.
   - B3: the read reaches back also to the oldest month that was skipped and has no later month shown clear.
   - Limit 2 is stated in full, on any bill and for more than one payment.
   - Rows of C18-12 that older rules had left behind: (9), (41), (43), (50), (54), (60), (62), and those that the new text of rule 2 moves, (36), (44), (66) and (67).
6. *A payment after a past-due notice* (DIAGNOSIS 117; step 5's bullets under "What stays from the earlier form"). The text broke the spec's own example (07:383; 05 CYC-41). Now such a payment comes off the notice, and may be in it only where something was owed before it, and it explains the notice or is more than it asks for. Rows (18) and (37); one more sentence in the limit on a payment recorded late.
7. *The corrections after C33* (DIAGNOSIS 118):
   - Rule 2: a reminder settles nothing. Every real reading stays as it was, and for rules 12 and 14 the email is no figure of the biller's.
   - Rule 3: that a return was already in a figure is said of that figure alone.
   - Rule 1: where a payment entered a week late completes the sum, the ordinary readings stay beside it.
   - Rule 14, out of this month: the first statement holds all the payments before it together with the money that may have gone, whatever the two amounts are; the reading stays under a later $0.00; and *new,* an older month's own notice or statement can show that this month's payment went there, after this month's last statement. If that payment comes back, the older month may owe it again.
   - Rule 14, into this month: it ends when the biller shows an older month owing again.
   - The card: of another month with two figures only the lower comes off what the user enters (`otherMonthsOwe` gives `atLeastCents`; "It is about this month"; B3).
   - Rows (18), with the other reading order, and (68). Limits: a payment that never arrived; what went into a later month and out again; X55 in date order.
8. *The corrections after C34* (DIAGNOSIS 119):
   - B3: a read lists every month of the bill that the email store holds anything about, every one open or closed with no day kept, all between, and the month before, through the bill's next cycle from today. Before, a month that a statement had cleared was left out, and the question about a later month went with it.
   - Rule 14, out of this month: the first statement holds the payments dated *by* it, its own day included; the fall of an older month counts under this month's $0.00 as well; rule 3: a payment of a later statement's own day and exactly its amount is read both ways where money may have left this month by then, and rule 2 says the same of an amount given again; a reading that holds money that left holds payments of as much.
   - Rule 14, what a fall is: a payment that the figure before takes as made for it explains the fall; one that may have gone to an older month explains nothing of this one; a payment that came back counts in full, and an older month owes again what a later month's payment had brought it; of a month skipped while it had two figures the higher was still owed. The rule's opening is in parts now. This takes away a question every month for a user who pays just before the bill or on its day (`ordinary-accounts`), and keeps the one after a month nobody paid.
   - Rule 13: a skip reaches only until a month after it is shown clear, as in rule 14.
   - Rule 2: a refund told before a reminder, or money that may have left this month, stands beside the other readings where it accounts for the reminder's amount to the cent.
   - Row (69). Limits: a payment on the first statement's own day; a month the user skipped; how long limit 3 lasts; one month behind is told a month too much (X64); the costs. The overview, Residual Risks, Slice 5's "Preserve" and the two sentences on credits say what the rules say.
9. *The corrections after C35* (DIAGNOSIS 120), all on what the user says:
   - The question: it asks for everything the biller shows but the months it names, and always says "Count anything else it shows, for any month" (B3).
   - Rule 14, into this month: what was left over on another month ends here on the day it came back, once the user has said since what that month owes, as far as nothing else was left over. So an answer about October can bring a question about November.
   - Rule 14, by an older month's own figure: an answer below the least that BillTap had the month owing counts as such a fall (`least`, kept with the answer). So does a skip of a month that a dated past-due figure had shown as owing.
   - B3: an answer is followed by `closuresThatFall`.
   - Rows (70), new, and (63) and (64). Limits: the user's word; limit 3, narrower; what went into a later month and out again.
10. *Four more ways to lose an open question,* found by the designer's own accounts after that (DIAGNOSIS 120), all in rule 14:
   - What a fall is: *a figure of the biller's shows at least as large a fall as the month had open* (its own figures, payments, returns and refunds; the higher of two). A question that the next bill settles goes on to the month whose payment may have settled it. Before, a refund with a bounce was not in the sum.
   - What a fall is: what another month had left over for this one, and lost again, counts as come back. So after an answer about October, and then November's own question, December's bill can bring a question about December.
   - Into this month, *What was left over came back:* a skip of the month it was recorded on does what "Nothing due" does, on any day.
   - Into this month: what was paid on a month after a $0.00 that is its own last word is all left over.
   - Rule 13: the day of an answer below the higher figure that BillTap had is a day on which the older month may have taken what was paid beyond this one's bill (`most`, kept with the answer). The text said "closed or answered" before; the trial had not done it.
   - The question: where BillTap has read no bill of the month it asks about, the card adds "If October's bill isn't out yet, choose Check later." The limit on the user's word says what an answer before the bill can do.
   - Row (70), its second half (`a-question-settled-later`, 72 checks). Limit: the user's word, more exact.
11. *After C36, and the owner's DC-18* (DIAGNOSIS 121). **No rule changed.** C36 found three ways to read paid that the text did not name. The owner decided that they are defects with an owed repair, not limits (`OWNER-2026-12-28.md`). Then the designer went through everything the engine drops and found two more.
   - C12 has a new part, "Known defects, not limits": X66 to X70, each with an example. The gate for the release, `context/release-blockers.json` with `scripts/release-gate.mjs`, is outside the engine; copies are in `in/`.
   - The limit "Money recorded on this month is taken for this month's bill first" says now that BillTap may have dropped the biller's word about a month it does not list.
   - Rule 14, "Into this month": where money may have come from more than one month, or came and went, all of it is read together, with all and with none. The text had said more than the trial does.
   - B3 says what happens where BillTap lists no month before.
12. *After C37* (DIAGNOSIS 122). **No rule changed.** C37 agreed that the rules held, and found that the list of item 11 was not whole: two more defects (X71, X72), and forms of X67 to X70 that no text named.
   - The list is now made by a program, `every-kind-of-email`: each kind of claim, with each amount the record allows, against a paid month, and before the payment. It names the defect for each case that leaves the month paid, and it fails if a case has no place.
   - C12, "Known defects, not limits", gives the whole table, by what the email says and what BillTap does with it, with one example each. X71: while BillTap asks about a bounce, the bill reads paid (`BUG-005`). X72: a bill's amount that BillTap read but may not use is not kept (`BUG-006`). X67 to X70 are wider.
   - Words that followed: "A return tied to one payment is itself never in doubt"; the limits "A refund alone", "BillTap's amount alone" and "A payment on record that never reached the biller" point to the defects beside them.
   - The release gate: the IDs that must be on the list are written down and pinned by a test; a `blocks` that names nothing is an error; X68 has a gate of its own.
   - *Please check four judgments of the designer's:* (a) that none of X65 to X72 undermines C12 or would mean significant rework of it later (DC-18, condition 4; `dropped-before-the-rule`, 90 checks); (b) that the program's dimensions and its four reasons for "none" are right, so that the table is whole; (c) that each defect is stated truly and widely enough, in C12, in its own file (`BUG-001` to `BUG-006`, and `X55.md` for X68) and on the owner's page; (d) that each file's acceptance would fail with one of its forms open. That they are not repaired here is no finding, by the owner's decision.
13. *After C38* (DIAGNOSIS 123). **Two sentences of C12 changed what it gives:**
   - *A mere reminder leaves no notice out* ("The figures are kept"). C38's High finding: $100 stated, a payment that never arrived, a notice for $100, then the biller's usual reminder: C12 gave $0, where today's code gives $100. `combineCycle` leaves a notice out now, and not `figuresShown`.
   - *What else was left over is taken at its least* (rule 14, "What was left over came back"). C38: money that had paid two months counted as left over for each. The designer's own accounts then found three more ways in the same sentence, and it is now said once: what stood on that month, less the larger of its first statement and BillTap's amount, less what an older month's fall may have taken.
   - Row C18-12 (71) (`rows-of-C38`, 102 checks worked by hand first; the form that C38 read fails 26).
   - X71 and X72 are wider (`BUG-005`, forms (f) to (h); `BUG-006`, form (g)), and the table in C12 has a fourth way in which an email speaks against "paid". `every-kind-of-email` draws the user's own entries, assumed payments and cards, and names its reasons for "no defect", which C12 and the page give too.
   - The limit on a skipped month names the month that then reads paid. X68 has a fifth form.
   - *A new test,* `accounts-all-in`: everything at once, after every day. On the form that C39 read, 17,800 accounts (its counts on this form are under item 14); please draw your own beside it, and look for what it does not draw.
   - *Beside today's code* (the same program with `AGAINST=1`; nobody answers). C38's High finding was a history that today's code has right. So every account is read by both, after every day, for any day on which today's code has at least what is owed and this rule has less. On the form that C38 read: 106 of 900 accounts. On this form: none of 3,200 accounts, 47,792 days. On 1,428 of those days today's code reads paid with money owed and this rule does not.
   - The release gate is closed on three more sides (18 tests).
14. *After C39* (DIAGNOSIS 124). **Rule 2 and rule 14 changed what they give:**
   - *Rule 2, "A payment made on its day or after it may only seem to be in it".* C39's High finding: $100 stated Oct 1, paid Oct 3, $50 stated Oct 7 for a new charge, $50 paid Oct 8, $0.00 of Oct 12, the $50 returned: C12 gave $0, where today's code gives $50. A sum that fits by chance settles nothing now where another payment near the statement is left out.
   - *Rule 2, refunds.* What an account with a refund in it leaves out is read both ways, and a refund told after the statement is never surely in it.
   - *Rules 2 and 3, a payment of a later statement's very day* may be in it or not. Before, only where money may have left the month. For the *first* statement read nothing changes (limit 2 of point 6).
   - *One day:* a mere reminder never stands in place of another statement of its day.
   - *Rule 14, "What was left over came back":* what else may have been left over is not set against it. The clause "at its least" is gone. A payment that came back is taken from one fall of the month only.
   - The limit on the user's word names one more case; X71 has two more forms (`BUG-005` (i), (j)), and `every-kind-of-email` draws every payment that the user marked; the release gate refuses an entry with both an item and a gate, and one item for two defects (19 tests).
   - Rows: C18-12 (72), new (`rows-of-C39`, 66 checks worked by hand first; the form that C39 read fails 29). (55), (69), (70) and (71) move where it now asks.
   - *A new kind of test,* `every-small-history` (one month) and `every-small-history-2` (two): not drawn at random, but every order of up to six emails and payments after the first bill, with amounts that repeat, and the biller's account beside it. 73,508 histories of one month and 54,444 of two. With one email a day and nothing hidden, none reads paid or too low but by a stated limit: a payment recorded after a statement that had counted it, a charge that a $0.00 hides, a skipped month's own payments, an answer for one month alone, or a price that BillTap does not know. With several emails on one day, only a return dated on a statement's day (03:161; the limit on it says where today's code does better). Please try what these can't hold: three months, more than six steps, and amounts that fit by chance across two months.
   - *Every account test draws more now:* `accounts-all-in` has new charges told by a second bill, and amounts that repeat (`CHG`, `EQ`). Beside today's code: 3,726 accounts, 60,847 days, with second bills, equal amounts, refunds, skips, notices, reminders and bills that print only a due date. One day on which today's code has at least what is owed and this rule less: a reminder prints a new amount and leaves out what is past due (today $200, the rule $100, owed $160). On 2,237 days today's code reads paid with money owed and this rule does not. On the form that C39 read, 3 of 1,000 such accounts read paid where today's code is right, before accounts with a charge under a $0.00 were left out; on this form, of 1,326 without them, none.
15. *After C40, on the owner's DC-20* (DIAGNOSIS 126; `../OWNER-2026-12-29.md`; D-020). **Rules 2 and 9 changed what they give:**
   - *Rule 9, "What an email without a statement date gives again is read both ways".* C40's first finding: October paid, November's bill with $0.00 past due, the payment returned, and that bill again with no date at all: C12 gave $0, and so does today's code. The owner's rule: only evidence of a duplicate makes a duplicate, and matching amounts are none. So each figure that such an email gives a second time is taken and left, and two amounts are a question. It covers a $0.00 of the month's own (also with a due date), a past-due amount, an own amount with no date at all, and the $0.00 past due that a repeated bill gives an older month.
   - *Rule 9, "may also be an older month's bill once more".* A third form, found by the designer's own accounts after C40: October's bill, sent again after its due date with no date at all, goes to November (as built), and its "$0.00 past due" cleared October, which nobody had paid. So such an email is compared with the bills of older months too, by amount and past due. The question then names November as a month whose bill BillTap has not read. Its cost: 17,959 of 60,000 ordinary months ask at some time where 40 in 100 bring a reminder with no date at all. Is the comparison too narrow (a bill that BillTap never read, a changed total), or too wide?
   - *What stays:* a figure given for the first time is the biller's word of the day its email was sent (five built tests of S-76 pin it, 03:161). An own amount again with only its due date is rule 2's reminder: limit 1 of point 6, which the owner has not accepted. DC-20 read strictly would ask there too. The page tells him so. Is that told fairly?
   - *Rule 2:* the bracket "Only possible where the one left out is itself dated on its day or after it" is gone, for later statements. For the first statement read, rule 1 speaks of a payment dated after it, and the limit there stands.
   - *Limits:* a payment recorded late, for any amount beside a new charge. *The page:* lines 4, 5 and 9.
   - *Kept in the record:* `undated` beside `sent`; `zeroAgainOf` and the day of `closed` in the view (B3). Which figure was given again is worked out from the stored sets, so no reading order decides it. `rows-of-C40` runs every reading order of every row: 11,410 runs, of which 430 give a definite $100 for "$0 or $100". The control row, a dated bill of a new amount in place of the repeat, does the same: X55, on the safe side.
   - Rows: C18-12 (73), new (`rows-of-C40`, 132 checks then, 164 now worked by hand first).
   - *The searches are permanent tests now* (Slice 5, `shortHistories.test.ts`; DC-20): six kinds, the biller's account as the truth, and a named predicate for each limit, worked from the history and never from the engine's answer. Can a failure slip through a predicate?
   - *The searches on this form:* 74,790 histories of one month, 64,660 of two, and 245,036 of two with emails sent again, or all sent, with no date. A program sorted every one that reads too low by the history alone: a return dated on a bill's day (768); a payment on record after a bill that counts it, or a charge under a $0.00 (401); a skipped month's own payments; an answer for one month alone. No other. `accounts-all-in` sends bills again on any day (`RESEND`), or prints no date on any (`UND`), over four months with answers, refunds, returns and skips: of 1,719 such accounts 29 read paid at some time, 27 by a payment on or just before the day of its month's first bill (limit 2 of point 6) and two by a skipped month, one of them with X68 beside it. Beside today's code, 400 accounts and 6,907 days: none worse, and on 477 days today's code reads paid with money owed and this rule does not. Please try what these can't hold.
   - *The release gate* had two defects of its own (C40): a result written under a sub-heading, or two results for one gate, could pass as "cleared". Both are recorded as BUG-007 and BUG-008 and corrected (33 tests, 10 of them fail on the old script). They stay open, so the gate still fails, until an independent review of the code has passed them. It is outside C12; you may read it.
16. *After C41* (DIAGNOSIS 127):
   - *Rule 9, one kind of email wider.* October has $40 left, a notice of Oct 22 says so, and November's bill is $100. That notice again on Nov 16 with no date goes to November (as built), and November read $40. Now a past-due amount is read both ways also where any email, a notice or a bill, gave an older month that amount before.
   - *Rule 9, "showed nothing past due".* Without the email in doubt, an older month rests on the newest bill of the later month that showed nothing past due at all. Before, the text said "had not shown it past due", and a bill that showed October past due could stand for a $0.00 of September.
   - *X75 is new:* a dated notice about an older month, or a first one, lowers the newer month. Older than this repair; on the release list; proposed to the owner. Is it stated widely enough?
   - *Slice 5:* the histories that a predicate excuses are a reviewed list, and the search must be seen to fail on the forms that C39 and C40 refused.
   - *The searches send notices again now* (`RN`), past the next month's due date (`UPTO`): 51,238 histories. Each that reads too low is by X68, whose text has a sixth form. `accounts-all-in` sends notices again too (`RESENDN`): of 1,037 accounts 18 read paid at some time, 16 by limit 2 of point 6 and two by a skipped month (one with X68 beside it). Beside today's code, 300 accounts and 5,462 days: none worse, and on 248 days only today's code reads paid with money owed.
   - *What was run again after this change:* every search and account in which an email prints no date, the built suite, and every row. The other counts are of the form that C41 read. The change touches only what an email with no date gives; no other test draws one.

## 1. Every finding of checks 33 to 36 and the assessment

| Finding | Was | Where the design answers it | Row |
| --- | --- | --- | --- |
| 33-1 A receipt that prints no payment date counted as proof that the payment came after the next bill | read paid | Rule 13: a payment dated up to five days after the word may have been made by it, receipt or entry alike | (62), (63) |
| 33-2 An older month skipped, or answered "Nothing due", was no word | read paid | Rule 13: a word is anything read or said about another month | (63), (64) |
| 33-3 A payment for the later month counted only where BillTap took it for the whole | read paid | Rule 13, the same sentence | (63) |
| 33-4 Money carried into this month, recorded a day or two late | too high | Rule 14, "Into this month": the same five days | (63) |
| 34-1 A first statement of BillTap's own amount, more than five days after the payment | read paid | Rule 1: that amount settles only that no payment *near* it is in it | (64) |
| 34-2 The card let another month's debt be entered twice | wrong amount | The question: `otherMonthsOwe` names every other month that owes, and any amount above $0.00 is asked about | (64), B3 |
| 34-3 A limit narrower than its cause (money that paid an older month) | words | Limit "this month's bill first", stated in full | (64) |
| 35-1 Extra money paid after the next bill but before the return, taken as cover | read paid | Rule 13: a bill once out stays out; each standing payment made since is looked at on its day | (65) |
| 35-2 The card did not name a next month that is billed but unread | wrong amount | `otherMonthsOwe` names it once this month's due date has passed (`unread`) | (65), B3 |
| 35-3 A payment for the later month shows its bill was out before it | read paid | Rule 13: "the bill may have been out once this month's own due date had passed" | (65) |
| 35-4 A part refund, then the same amount again | read paid | Rule 2 asks where the repeat prints its date; where it prints none, limit "A refund alone" | (65), (67) |
| 36-1 Rule 14 left out the user's answer and a skip | read paid | Rule 14's list of a month's figures | (66) |
| 36-2 The DD-45 limit took back rules 10, 12 and 13 | words | The limit's last sentences | (66) |
| Triage 25, H1: a skip counted only once the month had been "paid as much" | read paid | Rule 14: any payment's day | (66) |
| Triage 25, H2: a payment and "the whole bill" on one day | words | Rule 13, first bullet | (66) |
| C32: a payment left out by a dated statement taken as cover | read paid | Rule 2, "A payment that it leaves out" | (67), (54), (60) |
| C32: a reminder of an amount before the last owed as a fact | too high | Rule 2, "Where no real reading leaves that amount" | (67) |
| C32: a skipped month outside the read | read paid | B3, the read | (66) |
| C32: rows left behind by later rules; limit 2 too narrow | words | C18-12; the limit | as listed above |
| C33: a reminder closed an open question | read paid | Rule 2, "It settles nothing" | (68) |
| C33: an older month took this month's payment: hidden by a late fee, or by a later $0.00 | read paid | Rule 14, the two bullets "Out of this month" | (68) |
| C33: a payment lost because the figure before may have held its return | read paid in the trial | Rule 3, "said of this figure alone" | (68) |
| C33: row (18) in one order only; limits short of the truth | words | (18); the limits | (18) |
| C34: the question vanished once the older month was cleared | read paid | B3, the read | (69) |
| C34: a payment on the day of the first statement passed over | read paid | Rule 14, "Out of this month, in its own statement"; rule 3 | (69) |
| C34: a refund, then a reminder: three answers in the text | words | Rule 2, "But BillTap may have been told what accounts for it" | (69) |
| C34: one month behind is told a month too much | too high, as built | A limit and a ticket, X64; to the owner by name | none: not repaired here |
| C35: a true "Nothing due" about one month made the next month's debt vanish | read paid | The question; rule 14, "What was left over came back"; B3 | (70) |
| C35: limit 3 said that BillTap holds nothing against "paid" | read paid, and words | Rule 14, "The user's own word on an older month"; the limit | (70) |
| The designer, after C35: an open question dropped by the next bill, or by a skip; an answer's effect one month further | read paid | Rule 14, "A fall"; "What was left over came back"; "Into this month" | (70), second half |
| C36: a past-due amount for a month before the first one is dropped | read paid, as built | A known defect, X66: `BUG-001`; blocks the release (DC-18) | none: not repaired here |
| C36: a past-due email with no amount is dropped | read paid, as built | A known defect, X67: `BUG-002`; blocks the release (DC-18) | none: not repaired here |
| C36: a payment recorded a month ahead paid an older month and comes back | read paid | A known defect, X68, part of X55's repair, before S3 closes (DC-18); the text says what the trial does | none: not repaired here |
| The designer, after C36: a bounce of a payment not on record; a balance printed on a receipt or a bounce email | read paid, as built | Known defects, X69 and X70: `BUG-003`, `BUG-004`; proposed as blocking the release | none: not repaired here |
| C37: while BillTap asks about a bounce, the bill reads paid | read paid, as built | A known defect, X71: `BUG-005`; proposed as blocking the release | none: not repaired here |
| C37: forms of X67 to X70 that no text named | read paid, as built (X68: rule 14) | C12's table; `BUG-002` to `BUG-004`; `X55.md`; a program in place of a list by hand | none: not repaired here |
| C37: a bill's amount that BillTap read but may not use | read paid, as built | A known defect, X72: `BUG-006`; proposed as blocking the release | none: not repaired here; (21) says what is built |
| C38: a mere reminder took a past-due notice's place | read paid, new with C12 | "The figures are kept"; rule 2 | (71) |
| C38: money that had paid two months counted as left over for each | read paid | Rule 14, "What was left over came back" | (71) |
| C38: a receipt for less than BillTap counts; a card's bill with only a minimum due | read paid, as built | Known defects, X71 and X72: `BUG-005`, `BUG-006` | none: not repaired here |
| C39: a payment made after a second bill taken as in it, the true reading dropped | read paid, new with C12 | Rule 2, "A payment made on its day or after it may only seem to be in it" | (72) |
| C39: money left over that had been spent still counted | read paid | Rule 14, "What was left over came back" | (72), (70), (71) |
| C39: a payment still to come that the user had marked as made | read paid, as built | A known defect, X71: `BUG-005` (i) | none: not repaired here |
| The designer, after C39: a refund beside a payment left out, or told after the bill; a reminder on a bill's own day; a payment on a later bill's very day | read paid | Rule 2; the order over one day; rule 3 | (72), (55), (69) |
| C40: a bill sent again with no date at all cleared an older month after a return | read paid; as built too | Rule 9, "What an email without a statement date gives again" | (73) |
| The designer, after C40: a month's own $0.00, or a past-due amount, sent again with no date | read paid, or too low | Rule 9 | (73) |
| C40: a payment left out of a later statement, looked for only where dated after it | read paid | Rule 2: the bracket is gone | (73) |
| C41: an older month's notice sent again with no date after the next month's due date lowered the newer month | read paid; as built too | Rule 9: "where any email, a notice or a bill, gave an older month that same past-due amount" | (73) |
| The designer, after C41: two bills sent again after the next month's due date | read paid; as built too | Rule 9: "showed nothing past due" | (73) |
| C41: a dated notice about an older month lowers the newer | read paid, as built | A known defect, X75: `BUG-009` | none: not repaired here |
| C41: a predicate of the permanent tests would excuse C40's own history | a test too weak | Slice 5: a reviewed list, and a proof on the refused forms | none |
| C40: the limit on a late entry named one amount only; two lines of the owner's page | words | The limits; the page, lines 4, 5 and 9 | (73) for the limit |
| The designer, after C40: an older month's bill sent again with no date after its due date | read paid, or an unpaid month cleared; as built too | Rule 9, "It may also be an older month's bill once more" | (73) |
| C34: the owner's page; sentences left from older forms | words | The page; the overview, Residual Risks, Slice 5, the credit contract | none |

Questions: is each answered in full, for its cause and not for its example? Does any correction ask, or state a figure, where it should not? The notes of each check are in DIAGNOSIS 110 to 113, with what was done.

## 2. DC-15, DC-16 and D-018

| The owner's words | Where |
| --- | --- |
| DC-15: a refund that may have taken the overpayment asks; a refund alone changes nothing (MN-13) | Rule 12; limit "A refund alone" |
| DC-15: "zero preventable financial misrepresentations from evidence BillTap already possesses" | The limits: each must be something BillTap cannot know, or a cost the owner accepts by name (point 6) |
| DC-16, 1: no five-day exception as a ground for "paid" | Rule 13. The trial with the exception is `five-day-exception.diff.txt` |
| DC-16, 2: replacement payments | Rule 13, "Paid again" |
| DC-16, 3: refunds stay under DC-15 | Rule 12 |
| DC-16, 4: the question tells the months apart; the reminder stays on | "The question", *It is about this month*; B3 |
| DC-16, 5 and 6: bounded; new counts with and without the exception | Rule 13 replaced the rule before it; APPROACH, "Checks so far" |
| D-018: never paid solely from the absence of contradictory evidence | Rule 13; rule 1's first bullet; rule 2's payment left out |

Question: is there a place where the design still states "paid" because nothing speaks against it? The designer knows of the three limits of point 6 and of those listed after them.

## 3. The false "paid" that are left

The big test (`ledger-adversarial`) draws 318,243 runs with a fixed seed. The histories are the same each time, so any difference between two counts is the rule's.

| | Runs | From the 499 of check 29 | Not among them |
| --- | ---: | ---: | ---: |
| Check 29 | 499 | 499 | |
| After check 36 | 117 | 97 | 20 |
| Read by C32 | 52 | 51 | 1 |
| Read by C33 | 38 | 38 | 0 |
| Read by C34 | 36 | 36 | 0 |
| Read by C35 | 36 | 36 | 0 |
| Read by C36 to C39 | 36 | 36 | 0 |
| Read by C40 and C41 | 32 | 32 | 0 |
| Now | 32 | 32 | 0 |

- *How these were counted.* Every count here was taken on the final form, the one in `candidate-c12.patch`, after item 15's changes; the older forms' figures are given beside them. Four runs that read paid went with C39 (a second dated statement of the very day for which a payment was entered late); none came then or with item 15, and the big test asks in 17 runs more. The 32 are all among the 36. (Three are of an earlier form: the middle column of `paid-twice`, and the second setting of `answer-histories` and of `answer-day`.) More months ask than before, all by rule 2 on a second statement: 1,380 of 60,000 ordinary months at some time (1,246), 1,564 with reminders (1,410).
- *What the counts can't show:* emails that the engine drops before the rule. No test of the designer's drew a past-due amount for a month that is not listed, a past-due email without an amount, a bounce of a payment not on record, a balance on a receipt, or a bill read by the general rules. No count speaks for X65 to X72.
- *The 20 were new failures, not other histories.* They are runs that check 29's form read right or asked about, and that the form of check 36 read as paid. Five histories: one gave 1 of the runs and the others 4, 6, 6 and 3. All came with one clause, added after check 29: the same amount again is a reminder. In each the biller stated again, on a dated statement, an amount that BillTap took for paid. Today's code reads all 20 as paid too. None is left.
- *The 499:* 467 are resolved. The 32 that are left are all from them, and all were among the 36.
- *The 32, by cause* (each history run again with one thing put right): 23 BillTap's own amount for the bill is wrong; 6 a charge that no email named; 3 a payment on record under a later day than it was made. None depends on the reading order.
- *What BillTap holds against "paid" in them:* in 6, the same amount again with only a due date (limit 1 of point 6). In the other 26, nothing.
- In the other tests: two months of one account 0, three months 0, everything together 0, payments the biller never got 0 of 11,400 (137 at check 36), ordinary months 0 of 60,000. Of 20,000 histories with a returned payment (`paid-twice`): 411 as built, 67 with the five-day exception (counted on the form C32 read), 1 without it (2 before item 14). In `last-word`, 40,465 drawn months whose last dated statement asks for money: none reads paid, unless what was paid since covers it.
- *Where nothing is hidden* (`accounts-in-full`): two months of one account, October's first bill read; one to four payments, some for the other month, some on a statement's own day; returns, refunds, a late fee, notices, reminders, statements with and without a printed date, each told by an email of its day; the user's answers read off the biller's page, less what the card names. 50,000 accounts, 10,000 of them each read in a random order; the user answers in 11,005, and 657 have a refund. In the 33,454 where November's bill was read, and any fee billed by then, 11 read paid with money owed: in eight a payment has the very day of November's first statement, which already counts it, and in three a fee was on no email (limits). In 47 the figures are too low and still owed, by the limits. In the other 16,546, 173 read paid: a bill or a fee nobody told of, or a payment for October recorded on November.
- *Six months at a time* (`accounts-of-six-months`): 8,000 accounts of statements, payments, returns and skips, in which nearly one month in five is not paid. The sum over the months against the biller's. Five read paid with money owed, each by a payment on the very day of a first statement (limit), and four more where the user had skipped a month. 5,462 say too much is owed: these draws miss far more payments than people do, and in a further 677 of that kind 663 have the one cause, older months that a later bill's past-due amount never lowers (limit; X64).
- *When the user answers, skips, or does nothing* (`answers-by-month`): four months, 5,000 accounts for each of seven settings. *Nobody answers,* with refunds: 5,000 accounts, none reads paid. *The user answers what the card asks,* everything the page shows: none reads paid, nor with refunds and more answers, nor with refunds, notices and reminders; with prices that change 2, each by a payment just before the first bill, of exactly what that bill says (limit 2). *The user answers for that one month alone:* 3, two by the limit on the user's word and one by a payment just before the first bill, and 26 are too low. *With skips:* 6: in four the user skipped a month that was paid, and the payment came back (a skipped month owes nothing, 07 step 3); in two the skipped month was owed, with no word that it was past due (limit 3).
- *Read back* (`read-six-months`): 5,000 accounts, 25,000 months, each worked out from the months that B3 has S6 list. None differs from working with all of them. By the list as C34 read it 150 do, and 75 of those read paid.
- *Ordinary payers* (`ordinary-accounts`): five months of one bill, each paid in full, on the bill's day, after it, or up to five days before it. 4,800 accounts: none asks, and none is told that it owes. On the form C34 read, each of those that pay just before the bill asked every month where the biller prints $0.00 past due. Two groups still ask each month: who pays more than five days before a bill that states the whole all the same (rule 1), and who pays just before it and then gets a reminder (rule 2). Where the first month has no payment on record, those who pay on the bill's day or just before it are asked until they answer once.

## 4. The balances stated too high

119 after check 36, 92, 95, 88 and 88 on the forms C32 to C35 read, **88 now**, in the same runs. They come from a test of single months.

| Cause | After check 36 | Now | In hand and passed over? |
| --- | ---: | ---: | --- |
| BillTap's own amount is wrong, or it has none, and an overpayment hides under a $0.00 | 85 | 80 | No email gives the right amount. BillTap at $120 for a $100 bill, $100 and $60 paid, $0.00, the $60 returned: it says $20, and nothing is owed. To ask would mean not trusting BillTap's amount on a fixed bill. DC-14 accepted that it can be too low; this is its other side |
| A statement with only a due date gave the lower, true amount, and the trial build kept the older $0.00 beside it | 29 | 0 | Yes. It was the trial's mistake against rule 9; the rule says it in so many words now. Two of the runs behind it have the cause above as well |
| A payment posted late, so that the sums meet by chance | 5 | 8 | No. $20 paid three days after a statement of $120: another payment, if posted late, makes $120 to the cent, so the $20 is read as counted already (limit "An account to the cent can be a coincidence"). Three runs of one history are new: before C32's first correction it asked |

A balance that is too high keeps the reminder on. It never closes a bill. In the wider tests: 295 of 50,300 runs too high where money paid beyond November was put on October by the biller (limit), and 518 of 27,052 where September's own payment comes back while October was paid too much (limit).

**One more kind, over several months, which that test can't show** (found by C34): a user who is one month behind is told a month too much, and a month more with each statement. The evidence is in hand. It is as built, outside what this repair changes, a stated limit with a ticket of its own (X64), and it goes to the owner by name. In `accounts-of-six-months` it is by far the most common way to be wrong.

*Too low, but still owed:* 54 more runs, by the same three causes (212, 56, 56 and 56 on the forms C32 to C35 read). In 19 of the 21,042 questions the true amount is outside the two figures.

## 5. What the question does to everything else

| Reader | While a month has two figures | After the answer or a later email | Evidence |
| --- | --- | --- | --- |
| Reminder | Stays on; its wording asks to check (B3). A scheduled payment moves it to its backup time only when it covers the higher figure | "Nothing due" ends it as a $0.00 does; an amount keeps it for that amount | Engine: `remainingCents` is the higher figure and `settled` is false. The reminder itself is S6's and is not built (research c19, M03) |
| Which month a payment goes to | The month counts as open and owing the higher figure. A receipt that could be for it or the next month is asked about | Once it is settled, the next receipt goes to the next month by itself | `after-the-question` (`r120`): the same outcomes as today's code in each case where today's code has the month owing |
| Settlement | Not settled, not closed. The next statement's $0.00 past due settles it, as today | The answer is a balance of its day; a later statement is read against it | `r120`; rows (49), (50), (53) |
| Replay | A decision keeps the whole state it was taken on, other months included, and gives the same outcome, changes and card again | The same | `histories`: 999, 49,108 orders, 233,480 replays, none differing. |
| Sums | Every reader that adds up what is owed takes the higher figure, so a total can be too high until the answer, never too low. It is said not to be confirmed (B3) | Exact as the answer | No such reader is built (research c19, M04) |
| Another month | One email can bring the question on an earlier month; one decision can carry a card for each | The card names the other month's bill, so that it is not entered twice | "The question"; `answers-from-the-page` |

Questions: does any built reader take the lower figure, or the absence of `atLeastCents`, as proof? Does B3 name every place where S6 must know that the figure is not confirmed?

## 6. The three limits that need the owner's yes

Each reads paid with money owed. The owner has accepted none of them.

| | 1. A repeat with no statement date is a reminder | 2. A payment just before the first bill read | 3. An older month never paid |
| --- | --- | --- | --- |
| Rule | 2 | 1 | 13, 14 |
| Example | $100 billed Oct 1, paid Oct 2. An email of Oct 8 says "$100.00 due Oct 15" and prints no statement date. The payment never arrived | $100 paid Oct 5; the first bill BillTap reads, Oct 10, says $100. The payment never arrived. Or a bill that varies: $50 of $100 paid Oct 1, and the first bill read, Oct 3, says $50, which is what is left. Or $60 paid on the very day of the first bill read, which says that $40 is left after it | The user skips September, which was not paid, and pays October's $100. The biller uses it for September, and no dated email had said that September was past due. The same where October's own bill shows September clear and gives no amount BillTap can read |
| Says / owed | $0 / $100 | $0 / $100; $0 / $50; $0 / $40 | $0 / $100 for October |
| What BillTap holds | An email that asks for money after the payment. Paid customers of the same biller get the same email | One payment and one bill that fit each other | A payment of the whole bill for October. For September its bill at most, and the user's word that it is to be left |
| How long it lasts | Until a statement with a date, a past-due notice, or the next month's statement. Where a refund was told of too, it asks | Until a second statement with a date, a notice, or the next month's statement | Until October's own statement dated after the payment, or the next one shows it past due; a reminder of the same amount makes it ask too |
| Runs in the big test | 6 of 32 | 0 by itself. `accounts-in-full`: 9 of 33,433, `accounts-of-six-months`: 5 of 8,000, each by a payment on the bill's day | Not drawn there. `month-by-month`: 6 of 33,880 accounts, each with November's bill never read |
| Cost of asking instead | 5,602 of 15,000 months ask, where 40 in 100 have such a reminder; 1,564 of 60,000 as it stands | Every month of everyone whose autopay runs just before the bill comes | Every later month after a skip, until the user answers once or a month is shown clear. Cheaper, and outside the engine: ask once at the skip whether the month was paid some other way (S6; a ticket) |

**On 1.** The form of check 36 took every repeat for a reminder. Measured for this point, 76 of the 117 held such a repeat, 70 of them on a dated statement. The designer judged that DC-15 does not allow that as a limit, and C32 found the same for a payment that a dated statement leaves out. C33 found that a true reminder could still settle an open question; now it settles nothing. A biller that prints a new statement date on its reminders and ignores payments is asked about each time: 9,651 of 60,000 months where half of the reminders do so.

**Left out of the three, for the reviewer to weigh:** the other limits in APPROACH and C12 are called unknowable (money that moved with no email, a charge no email showed, a payment entered under a later day, the user's own amount or mark), decided already (a refund alone; a return dated before a $0.00), or a repair put off with a number (X55, the first $0.00 kept). Seven more go to the owner for his yes by name, each a defect put off to a ticket that blocks the release: X69 to X72 (items 11 and 12), X75 (item 16), and the fee named only in the return's own email, which BillTap reads and drops (X65, as C33 advised), and the sum that is a month too high for a user one month behind (X64, C34). Is any of them in the wrong group?
