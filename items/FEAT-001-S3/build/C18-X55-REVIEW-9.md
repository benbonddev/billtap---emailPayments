# Code review 9: X55 and X68

**Verdict: not cleared.** One finding must be fixed first: **F1**, a regression in which BillTap ignores a dated past-due notice about a skipped month and says $0. The repair is two small edits, and I tried it. F2 is a small regression in the same code and should go with it. The design need not be reopened. **X68 also needs a ruling on F3** (words, not code) before it closes.

Everything else I checked holds. In about 298,000 random states read in date order, the new engine was never lower than what is owed where the old one was right or nearer.

## The six questions

**1. Is it what `CHANGE.md` says, and nothing beside it?** Yes, with these departures:
- F1: a $0.00 that an email only gave again acts as a newer word in `decide.ts`. That goes against rule 9 and 2.3.
- F2: `balanceAnswer` does not know a $0.00 kept on a newer month.
- The allowed list gains 14 lines that section 5 does not name (see question 5).
- `zeroAgainOf` is gone without a trace from `src`, `scripts` and `context`.
- Leaving out idle $0.00s (2.2) changed nothing in 31,149 states compared with and without it.

**2. Is it right?** But for F1 to F3 and F5, yes, in what I ran.
- All 86 rows pass on both kinds of bill, in every order (first version of the test).
- 771 random dated histories read in every order gave one result each, but for one. That one is the known MN-01/X56 and differs in `before/` too.
- My own hand-worked forms give the right figure or ask: paid again ahead, two payments ahead, a part ahead, two months ahead, K replaced, an email read twice, a corrected statement, a next bill without a date.
- I found no money counted twice beyond the double question that the ruling keeps (82-15).
- New questions where each payment is on its own month came in two forms. In one, an undated bill repeats an old one. In the other, a month was paid twice after the older month's payment came back. Both follow the text. Section 6's sentence "a question may go away" is not true for bills without a date. The developer says so too.

**3. Did it loosen anything older?** Only through F1: what lifts a skip (rule 9, and "a word that a skipped month is owed"). Closures, rule 12 and rule 13 showed no loosening. The older suites pass.

**4. Can it throw, not end, or get slow?** No throw that `before/` does not have, and no endless run. Slowest email, on a busy machine:

| Account | Before | New |
| --- | --- | --- |
| 26 weeks, a return every nine | 143 ms | 160 ms |
| 26 weeks, every payment returned and made again | 48 ms | 254 ms |
| 24 months, the same | 42 ms | 186 ms |
| 26 weeks, all ahead, a return every three | 614 ms | 1,328 ms |
| 26 weeks, all ahead, all returned, none paid again | 1,867 ms | over 4,300 ms (I stopped it) |

The ordinary account is within section 6's three times. Two extreme ones are about five times, at a quarter of a second. The last was slow before and is unlikely.

**5. Do the tests bite, and are the figures those of S-86 and its ruling?** Mostly yes.
- The figures are those of the scenario and the ruling.
- I made 16 one-line changes to the new rules and ran the S-86 rows (mostly the fixed bill; the 15 longest in one order). Ten fail a row. Six fail none: see F6.
- No named limit in the search looked wider than its text. Two new names need a skipped month (the payments crossed; a charge that hides it). They follow from "a month the user skips owes nothing", but section 4 should name them.
- The 14 new allowed lines: October closed by its own $0.00, November's bill of Nov 1 with nothing past due, the payment returned that same day. October was $100 and is now $0, and $100 is owed. This is a stated limit of the handoff ("A return dated on or before a statement is in it", which names this very form), so it is no defect. Section 5 should name it.
- I found no other expectation changed that section 5 or the supplement does not name.

**6. May X55 and X68 close?**
- **X55:** after F1 is repaired and looked at.
- **X68:** its ten histories and their controls give what is asked. Its acceptance says that none reads paid outside the stated limits. F3 and F5 do, so each needs a stated limit or a ticket first.

## Findings

### F1. P2, must be fixed. A repeated $0.00 makes BillTap ignore a newer word about a skipped month
*Class:* regression of this work. *Where:* `decide.ts:581` (`belowShown`) and `months.ts:138` (`newestClear`, used at `decide.ts:460`).

| Day | What happens |
| --- | --- |
| Oct 1 | October's bill: $100, nothing past due. Not paid |
| | The user skips October |
| Nov 6 | The biller's dated notice: October, $100 past due |
| Nov 8 | An email with no date: $100, nothing past due (October's old bill once more) |

- **True:** $100 is owed for October.
- **Notice read first:** October $0 or $100. Right.
- **Email of Nov 8 read first:** new **$0, no question**. `before/`: $100.
- The same where October was paid and the payment returned, with November's bill read before the skip. The same where the word is November's own later bill with $100 past due. Fixed and varying bills alike.
- **Rule:** rule 9. A $0.00 that an email only gave again "shows no month clear", and the dated notice opens a skipped month.
- **Cause:** `belowShown` asks whether any kept past-due figure is newer than the notice. Kept $0.00s are now among them. `newestClear` also counts those only given again. The notice is then taken as old and the skip stays.
- **Smallest repair, tried:** in `belowShown` look only at figures above $0.00 (`x.amountCents > 0 && …`). In `newestClear` leave out those marked `again`. Both are needed. Every order then gives $0 or $100. A dated $0.00 newer than the notice still clears October, as it should.
- Add the history above as a row, in both orders.

### F2. P3, should go with F1. An answer does not settle the question where the $0.00 of that day is kept on a newer month
*Class:* regression of this work; usability. It errs to asking. *Where:* `decide.ts:1397` (`balanceAnswer`, `zeros`).

- September paid. October's $100 of Oct 1, paid Oct 5. November's bill of Nov 1, nothing past due. $100 paid for November on Nov 10. An undated bill of Dec 1: $100, nothing past due. October's payment returned Nov 5, that email read last. BillTap asks $0 or $100, and the user enters $100 on Dec 1.
- New: October still $0 or $100, in 3 of 9 orders. `before/`, and right by C12 ("What an answer is"; what was read by then is answered): $100.
- **Cause:** the $0.00 of Dec 1 is kept on November, so October's answer does not record it as read.
- **Repair, tried:** count 0 as read where any $0.00 that the month reads has that day.

### F3. P2, needs a ruling before X68 closes. The return on the very day of the user's answer
*Class:* defect of the approved design (the text leaves it open). The developer reports it, and I ran it again.

- $100 of Oct 1 for October. $100 paid Oct 3 for November. October's own $0.00 of Oct 10. A reminder of Oct 25. "Nothing due" for October on Nov 3. The payment returned that day.
- October $0, November $100, no question. $100 is owed for October too. The same in `before/`.
- I would state it as a limit: it needs the same day, and asking would reopen what the user has just settled.

### F4. P3, ticket. The same as F1 for an amount above $0.00
*Class:* correctness defect, older than this work. *Where:* the same line, `decide.ts:581`.

- October not paid. November's bill of Nov 1: $100, and $100 past due. The user skips October. November's dated bill of Nov 10 says the same. An undated repeat comes on Nov 13. Repeat read first: October $0. Else $100. The same in `before/`.
- It fits the same function, by leaving out figures only given again. I did not try that.

### F5. P3, ticket or a stated limit. Money recorded on the older month had paid the newer
*Class:* limit, not stated. The same in `before/`.

- September's $100 paid and returned Oct 9. $40 paid Oct 15 for October. $100 paid Oct 16 for September. The $40 returned Oct 18. A notice of Oct 22: October, $60.
- BillTap: September $0, October $60. True: September $40, October $60, for the biller had put $40 of the $100 on October. No figure of September's shows it, so section 3.1 doesn't reach it.

### F6. P3, ticket. Parts of the new rules that no S-86 row holds
*Class:* tests only. Each of these one-line changes failed no S-86 row that I ran:
- the user has said since the return what the later month owes (3.4, second point);
- of two months that one day shows, the newer first (3.3);
- a payment back by the figure's day has gone nowhere (3.8);
- a month with no word of its own is never asked about (3.6);
- `newestClear` in `balanceAsOf` (2.4);
- an answer about the older month while the later bill was out (3.4, fourth point): the report says rows 70-47 to 70-50 hold this one.

Other suites may catch some; I ran the changes against the S-86 rows alone.

### F7. P3, note. Time of `npm test`
The S-86 file took about 17 minutes of processor time at first. With the 120-order cap it takes 4, and c12b and the short histories take about 6 minutes each on this busy machine. That is above ruling 1's "about four minutes" for the whole. The cap does not hide F1: no row has that form.

## What must be fixed, and what may wait
- **Before this is cleared:** F1, with its row.
- **In the same pass:** F2, one line.
- **Before X68 closes, in words:** a ruling on F3; F5 and the two skip limits added to the stated limits or ticketed.
- **Tickets:** F4, F6, F7.

## What I ran
- The type check: passes.
- All of `npm test` on the copy I was first given: 4,242 pass and 1 fails. That one (`release-gate.test.ts:220`) fails because my folder has no `items/`. It is no defect.
- The updated S-86 test file: 187 pass.
- My own programs in `/tmp/rv9-work`:
  - random histories against the biller's account, old beside new;
  - random and hand-made histories in every order, 3,456 of them with a skip or an answer first;
  - with and without the idle $0.00s;
  - time; one-line changes.
- The repairs of F1 and F2 together, in a copy: both histories right in every order. The S-83, S-85 and S-86 rows, S-76, the decision tests and the view tests all pass.

## What I did not check
- `--deep`, and the full list of short-history kinds to six steps.
- The repair against the short histories: that run was still going when I wrote this.
- Details removed by the user: read in the code, not run. (A canceled month that holds a $0.00 I ran: right.)
- A skip taken back by the user: the notation has no step for it. I ran only a skip lifted by an email.
- Random orders of undated histories: that run was cut short, with one difference seen, which `before/` has in a worse form.
- Each of the 482 allowed lines by hand. I checked the 14 new ones and the code that names the limits.
- The report's own counts. Its time and command lines still hold placeholders.
