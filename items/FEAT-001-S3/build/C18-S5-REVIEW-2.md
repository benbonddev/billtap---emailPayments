# Second independent code review: the repairs of Slice 5, and the release gate

## Verdict: **not cleared**

**Fix now, all in the engine:**

| | Severity | In one line | New with the repairs? |
| --- | --- | --- | --- |
| **R1** | P1 | The engine stops with an error when the user answers a month's question on the day another month's bill or notice is dated, or answers two months on one day. After that, the later emails I tried for that bill fail too | No. It was there at review 1 and was missed |
| **R2** | P1 | C4's repair makes a month read paid, in silence, where BillTap asked before | **Yes** |
| **R3** | P2 | F9's repair makes BillTap pass over a dated bill or notice when a reminder came the same day | **Yes** |
| **R4** | P2 | F3 is repaired for past-due figures only. After the user's own answer, the same skip still ends in a silent "paid" | No: a part of F3 that is left |

- Each repair is one to three lines. I tried the four together on my own copy: the type check of `src` is clean, and the six test files of rows and short histories pass (2,895 tests), with `shortHistories.allowed.txt` unchanged. In 1,500 ordinary histories no question is added.
- **Before BUG-007 closes:** R5, three lines in the gate.
- **May be tickets:** R6 (tests) and R7 (C3 after two reminders). For R1, a test with an answer on an email's day belongs to its repair.
- The design need not be reopened. All else that was asked for is repaired and holds under variation.

M, K, N, Z are the bills due Sep 15, Oct 15, Nov 15, Dec 15. $100 a month. Every email is verified and dated, unless said.

## The seven answers

**1. Is each finding repaired? Yes, but for F3 (R4), and G1 leaves one form (R5).** I played each history in every order its emails can be read, on a fixed bill and on one that varies. I then varied the amounts and the days, put a month between, and moved the skip before the return.
- F1, F2, F4 to F9, F11, F12, C1 and C2 hold in every form I tried.
- F3 holds for a bill, a notice, an undated bill, a bill with only a due date, and a return on the bill's own day. It does not hold after an answer.
- C3 holds for one reminder. After two, the old single figure comes back where the dated bill is more than five days after the last payment (R7; too high, so safe).
- C4 gives $0 in its own history. Its condition is too wide (R2).

**2. Did a repair break or loosen anything? Yes: R2 and R3.** Beyond these I found no new silent "paid". The figures that are now lower were either right, or left the bill's total right with the money on the other month.
- *Needless questions:* none in ordinary months. In 1,500 drawn histories of three months, paid once each, with reminders and now and then a $0.00, the old and the new code asked in the same 143 and gave the same figures.
- *Together:* F9 and rule 9's kept reminders meet badly (R3). The other repairs hold together.

**3. Were the files moved without a change of behavior? Yes.** I compared `combine.ts` of review 1 with the three files, function by function. Every difference is a named repair, a comment, an import, or `Variant` and `NO_MOVES` taken out.
- `owedAgain` also passes over a mere reminder now. The report names it (deep search, point 1), and it is right.

**4. The three sentences of ruling 2 belong in a localized correction.** Each depended on the exact words of an approved rule, but none changes what the owner approved. In what I ran, F1's and F3's only raise the higher figure, and F2's only adds the lower one or raises the higher. None makes a month read paid.
- *F3's sentence is too narrow.* "The newest past-due figure" should read "the newest figure that says what the month owes, the user's answer among them". The code's own comment already says so (R4).
- *C4 is the one to watch, though it is not one of the three.* It is the only repair that takes a question away. The owner was told that A1 costs some needless questions. As built, C4 also takes away one that is needed. With R2's condition it is a localized correction. Without it, it changes an approved behavior toward "paid", and should be left out, as ruling 2 allows.

**5. The five amendments together.**
- *A1:* its table and its three other forms ask, in every order. Its bracket is right but for R4. C4 cuts into it in R2.
- *A2:* holds, in both orders of the skip and the email.
- *A3:* with a rule taken out, the search fails each time: returned payment as a word, 152 histories; a repeat that lifts a skip, 24; a repeated $0.00 that shows a month clear, 4.
- *A4:* `viewAndEngine.test.ts` passes.
- *A5:* holds, and F2 now carries it to a month that was not skipped. The figures it keeps cause R3.

**6. The tests.**
- *Speed:* no coverage lost. The same step on the same records is played once; every order and every stored decision is still checked. Every earlier run is still there, and seven kinds were added. It is still far above four minutes: 19 minutes here, with my own runs beside it.
- *The list:* 472 histories, the same as before. I found 27 lines renamed (the report says 26) and none new. Each new name is right by the biller's account and by its limit.
- *The two classes of ruling 1:* each applies only where it should in the normal run, where no line needs them. In `--deep` they are a little wide (R6).
- *A third class,* X75, is not in ruling 1. It excuses nothing in the normal runs I checked, to four steps. Someone should rule on it.
- *Expected figures:* the new rows are worked by hand, and I agree with those I worked again.
- *The gap:* no history has an answer on the day of an email. That is why R1 was not found.

**7. The release gate.**
- *X73:* repaired in every form that the ticket and G1 name, **criterion 5 included.** One form of criterion 2 is left (R5).
- *X74:* still repaired. **BUG-008 may close.**
- **BUG-007 may close once R5 is in.**
- *Does it fail closed?* Yes, but for R5. I compared it with a YAML reader on 2,500 drawn records. The other wrong passes were files that are not valid YAML, keys given twice that the gate does not read, two documents in one file, or keys written with an anchor or an escape. I would not repair those.

## Findings

### R1 (P1). An answer on the day of another email stops the engine
*Correctness defect within supported functionality. Not a regression of the repairs: the code at review 1 does the same.* `months.ts:310` calls `leftAlready`, and through `fallsByBiller` (406) and `openBefore` (270) it comes back to the same answer without end.

The biller's own account agrees with every line here, the answer included:

| Day | What happens | BillTap |
| --- | --- | --- |
| Oct 1, Oct 10 | $100 for K; $200 paid, recorded on K | K 0 |
| Nov 1 | N's bill: $0.00 | N 0 |
| Nov 5 | $100 paid for N, and the $200 comes back | K asks |
| Nov 10 | The user answers for K: $100 | K 100 |
| Nov 10 | N's bill: $100, and $0.00 past due | **`decide` throws "Maximum call stack size exceeded"** |

More forms, all run:
- *The bill first, then the answer.* K paid twice, N's bill $0.00, one payment returned, N's bill of Nov 12 for $100, "Nothing due" for K that same day. A user who opens the app because the bill came does just this.
- *Two answers in one sitting,* on both kinds of bill: K paid Oct 6 and billed again Oct 12, N paid Nov 3 and billed again Nov 9, "Nothing due" for both on Nov 12.
- *A notice* of N on the day of the answer.

It needs an answer below what BillTap had the month owing, and another figure or answer of that same day. A day earlier or later nothing happens. It is commonest on a fixed bill. **Once the answer is stored, each later email I tried for that bill fails too** (a receipt, a refund, a notice), so nothing more is worked out for it.

*Repair, tried:* give `fallsOf` a last parameter, the day before which answers count (by default `before`). `openBefore` passes its own `day`; `fallsByBiller`, which uses no answers, passes `-Infinity`. Each step then goes to an earlier day, so it ends. Add answers to a search that has two steps on one day: from a start with one $200 payment, the present code fails within four steps.

### R2 (P1). A month paid ahead reads paid when the older month's overpayment comes back
*Regression of this work (C4).* `months.ts:484`.

| Day | What happens | Biller | BillTap |
| --- | --- | --- | --- |
| Sep 1, Sep 3 | $100 for M; $200 paid, recorded on M | $100 credit | M 0 |
| Sep 25 | $100 paid for K, before its bill | $200 credit | |
| Oct 1 | K's bill: $0.00, and $0.00 past due | $100 credit | K 0 |
| Oct 5 | The $200 comes back. $200 was billed and $100 stands | M 0, **K 100** | M 100, K 0 |
| | The user skips M | **K 100** | **M 0, K 0, no question.** At review 1: K 0 or 100 |

- On both kinds of bill, in every order, with $150 or $180 in place of $200, with two payments of $100 that both come back, and one month later.
- *Why.* C4 rests on "October was paid while nothing of September was owed". Here nothing of M was owed only because M had been paid twice over. That extra paid K, and the payment of Sep 25 was still a credit when the $200 came back. The biller then set it against M, the oldest.
- *Rule.* Rule 14 (the oldest is paid first; a returned payment of the skipped month is a word that it is owed), and deviation 3 as ruled. It is X68's form (g), which ruling 2 set out not to widen.
- *Repair, tried:* ask also where M had something left over that day: `(openBefore(bill, x, p.on, false) > 0 || leftOver(bill, x, p.on) > 0)`. C4's own history stays $0. Or leave C4 out.

### R3 (P2). A reminder hides a dated bill or notice of the same day
*Regression of this work (F9).* `decide.ts:601`, `kept`.

- *History.* M $100 of Sep 1, not paid. K's bill of Oct 1: $100, and $100 past due. The user skips M. On Oct 12 K's bill comes again with only its due date. A past-due notice of M for $100, dated Oct 12, is read next.
- *BillTap:* M stays **$0**. The code at review 1: M $100. Read the notice first and M is $100, so **the figure now depends on the reading order.** A new dated bill of K of that day does the same, and so does an undated reminder.
- *Right:* M $100. Rule 9: "With its own date the notice opens October."
- *Why.* The reminder's amount is kept with the day it was sent. F9 looks for that amount and day, and takes the notice for "the same email, read again".
- *Repair, tried:* a kept reminder counts only for another reminder: add `&& (x.sent !== true || marks.sent === true)`. F9's own history still holds.

### R4 (P2). F3 again, where the user's answer said what the skipped month owes
*Correctness defect within supported functionality; F3's cause.* `months.ts:329`, `shown`.

| Day | What happens | Biller | BillTap |
| --- | --- | --- | --- |
| Oct 1, Oct 10 | $100 for K; $200 paid | $100 credit | K 0 |
| Nov 1, Nov 5 | N's bill $0.00; the $200 comes back | K 100, N 100 | K 100 or 200 |
| Nov 10 | N's bill: $100, with no past-due line | the same | N 100 |
| Nov 12 | The user answers for K. The card names N, so: $100 | the same | K 100, N 100 |
| | The user skips K | | K 0, N 100 |
| Nov 17 | $100 paid for N; the biller puts it on K | **N 100** | **K 0, N 0, no question** |

- On both kinds of bill, in every order of the emails, and with two payments of $100. **Without the answer BillTap asks $0 or $100,** so a true answer makes it say "paid".
- *No limit covers it.* The limit "one who answers for October alone" is about an answer that leaves something out. This one is what the card asks for.
- *Repair, tried:* count the day of the user's answer among the month's newest figures, where the answer is older than the skip. It must not count in the call at line 310, which works out that answer itself.

### R5 (P3). The gate does not see an entry written another way
*Correctness defect; criterion 2 of BUG-007 ("two entries of one name are an error, never a pass").* `release-gate.mjs:65`. Each of these exits 0, now and before:
- a second entry `- result: pending`, next line `gate: g` (the name not first);
- a second entry `-   gate: g` (more spaces), or `- {gate: g, result: pending}`;
- `- gate: g` with no result, then an entry that opens with `-` alone on its line and has `result: passed`: that result counts for `g`.

*Repair, tried:* stop where an entry of the list does not start with `- gate: `. The gate's tests pass, but for the one that needs `items/`, which I don't have.

### R6 (P3). The tests
- **Answers on the day of an email** are never drawn. See R1; this one goes with its repair.
- *X68 (g) in `--deep`* (`shortHistories.ts:304-322`) would excuse R2, since it fits its words. Once R2 is in, add R2's history as a row.
- *"A payment that BillTap never saw"* (line 180) goes on excusing after the payment has been recorded, if on a later day. Ruling 1 asks for a payment never on record. A ticket.

### R7 (P3). After two reminders the question about a dated bill is gone
*Usability; safe, it errs to owing. As before the repairs.* K $100 of Oct 1, paid Oct 2, reminders of Oct 6 and Oct 9, a dated bill of Oct 13 for $100: **$100**. With one reminder or none: $0 or $100. Rule 2 can be read either way ("until the amount is given once more"). A ticket, or a line among the limits.

## What I ran
On my own copy, `/tmp/rv7-work`.
- The type check (clean) and the full `npx jest` on the packet's `new/`: 3,707 of 3,708 pass. The one that fails needs `items/`. `check.mjs`: ok.
- Every history of F1 to F7, F9, F12 and C1 to C4 in every order, and about 100 variations, on both kinds of bill.
- About 27,000 random histories of up to four months, on the new code and review 1's, held against the repository's biller's account, which I read and hold to be right. A further 3,500 on the new code and my repaired copy.
- My rule-out runs also agree with the report's counts for F1 (23), F3 (2) and F7 (18).
- The gate against a YAML reader: 2,500 records as given, 1,500 with R5's repair.
- The four engine repairs together: `reviewCycle18`, `c12`, `c12b`, `c12c`, `viewAndEngine` and `shortHistories`, all pass.

What else read too low in the random histories was a stated limit, a known defect, or a case that the code at review 1 reads the same way. Most of those were an amount given on the day of a payment, or a refund that my account puts on another month.

## What I did not check
- `--deep`, whole or in part, and the places in the report that were still being filled in.
- The owner's list of large simulations.
- My four repairs in the test files that I did not name, or in every setting of my searches.
- Slice 6, the card itself, and F10.
- Whether X75 as a class was agreed outside the packet.
