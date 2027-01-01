# Code review 10: the repair after review 9

**Verdict: cleared.** F1 and F2 are repaired. F4 is repaired but for one old form, which may be a ticket (R1). I found no new silent "paid", and no figure lower than `new/` gives that is below what is owed, but for one form that a stated limit covers (R2). X55 and X68 may close; two sentences should be added to `CHANGE.md`.

## 1. Are F1, F2 and F4 repaired?
Run on both kinds of bill, in every order, a user step in its place.

- **F1: yes.** The undated email before or after the skip; October closed by November's bill; the payment returned before or after the skip; after October's own $0.00; November's own bill as the word. A dated $0.00 after the notice still clears October.
- **F2: yes,** for an answer of the whole and of a part.
- **F4: yes,** where the repeat is read after the skip. Not where it was read before it: R1.

## 2. The three further changes
- **`openBefore` (3.8): right.** A payment back by this month's figure lowers nothing in it, so it can't be added back as "gone". Row 84-05 holds it. Mostly it takes needless questions away.
- **A second $0.00 on a month of unknown price: right in substance, but not written down.** A fall is counted from the figure before, and that was $0.00. Rule 14 says "of any amount" with no exception for a second one: add it to 3.1. R2 is what it costs. I found no row that holds it.
- **A balance or closure of a day that an email only gave again: right** by rule 9. F1 needs it where the email came before the skip; an added test has that form.

## 3. Did it loosen anything?
- Old beside new, 13,535 states of 1,492 histories: 9 differ. Each still covers what is owed.
- Against the biller's account, 43,196 more states: none too low where `new/` was right or nearer.
- 2,383 histories with a skip or an answer, then two or three emails in every order: 123 depended on the order in `new/`, 9 do now. None depends on it that did not, and none gives $0 that did not.
- Those I read, from another run, are one form and the same in `new/`. They err to asking.

## 4. The limits, and closing
- F3 and F5 are stated rightly.
- **"After a skip" is incomplete.** It is the **next** month that reads too low: November $40, where $100 is owed. Add: "the next month can read too low, until its next bill or notice".
- **X55 and X68 may close,** once the developer's long run is green.

## Findings
**R1. P3, ticket. F4, with the repeat read before the skip.** *Correctness defect, older; the same in `before/` and `new/`.*
- October not paid. November's bill of Nov 1, with $100 past due. An undated repeat of Nov 13. The user skips October. Then the biller's notice of Nov 10 is read, $100. October $0; by ruling 5 it is $100.
- `balanceAsOf` leaves out a $0.00 only given again, but keeps a balance above $0.00 of such a day (`decide.ts`, its last line).
- The user had already seen that amount when skipping.

**R2. P3, no repair. The second $0.00 takes a question away.** *Limit.*
- On a bill that varies: October's own $0.00 of Oct 1, $100 paid Oct 10 for November, October's own $0.00 of Oct 12, the payment returned Oct 20.
- `new/` asked, $0 or $100. Now $0. Money is owed only if a charge came in between that no email named, which is a stated limit. A fixed bill said $0 already.

## Ran, and not
- **Ran:** rows 84-01 to 84-06, all orders: right. 84-04 and 84-06 each catch the wrong change they are for. The type check. Five older suites: 921 pass.
- **Not run on `new2/`:** the whole S-86 test file, rows S-83 and S-85, the view tests, the short histories, `--deep`, and time. The developer's run must show the tests.
