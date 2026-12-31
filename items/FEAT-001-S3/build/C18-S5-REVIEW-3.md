# Third independent code review: Slice 5's last repairs, Slice 6, and the release gate

## Verdicts

- **Part one, Slice 5's repairs: not cleared.** One thing must be fixed: **T1**, a change of a line or two in `months.ts`. The repair of R1 no longer crashes, but its work doubles with each month of a bill that the user has answered for. After about ten such months one email takes many seconds, and soon it never ends in practice. All else in part one is right.
- **Part two, Slice 6: cleared.** Nothing to fix.
- **The gate: BUG-007 may close, and so may BUG-008.** One very unusual way to write an entry is left (**T2**). It may be a ticket.

The design need not be reopened. When T1 is in, a check of that change and its test is enough. No fourth full review is needed.

| | Severity | In one line | Must it be fixed now? |
| --- | --- | --- | --- |
| **T1** | P1 | An answer in many months of one bill makes the engine take twice as long with each | **Yes.** Regression of this work (R1's repair) |
| **T2** | P3 | The gate misses a second entry whose name is not a plain word on its own line | Ticket, or one line now |
| **T3** | P3 | One Slice 6 card leaves out an entry of the user's that the receipt also fits | No. It asks, and no figure changes |

M, K, N, Z are the bills due Sep 15, Oct 15, Nov 15, Dec 15. $100 a month.

## The seven answers

**1. R1 to R5.**
- **R1: the crash is gone; T1 is new.** Each step now goes to an earlier day, or to an older month of the same day. I read every path to the end, and it always ends. I ran two answers of one day, an answer before and after a bill of its day, returns and payments of that day, answers in up to four months, and skips taken back. In about 85,000 steps of random histories the engine never threw. The code before threw in over 100 of those histories.
- **R2: repaired.** The history asks on both kinds of bill, in every order, with $150, and with two payments that both come back.
- **R3: repaired.** M is $100 in every order. It also holds with a reminder that has no date, with a dated bill in place of the notice, and when the user skips again and the same email is read again.
- **R4: repaired.** It holds paid in two, with the return on the answer's day, with the payment on the answer's day, and with the skip after the payment.
- **R5: repaired** in each form that review 2 gave. T2 is a further one.

**2. Did the repairs loosen anything? No.** I compared the code of review 2 with this one after each step of the same random histories. No question was lost, and no figure was lower. Each difference that I saw was a question that is asked now and was not before, or a question with a higher upper figure. In the histories that I ran in every order, no figure depended on the order.
- *C4 is gone.* `openBefore` is no longer read there, the comment is back, and the old question ($0 or $100 for October) is back in its two rows. If C4 is put back, 10 rows fail.

**3. The five amendments together: they hold.**
- *A1:* the table, the skip before the return, and its three further forms ask. A later $0.00 ends the doubt.
- *A2:* holds in both orders. *A5:* holds.
- *A3:* the searches pass, and `shortHistories.allowed.txt` is unchanged. I did not take its rules out one at a time again; review 2 did.
- *A4:* `viewAndEngine.test.ts` passes. In my random histories the view and the engine never differed.

**4. The gate.** X73 is repaired in every form that the ticket and both reviews name. I held the gate against a YAML reader on about 400,000 drawn records. On valid YAML with no key given twice, its only wrong passes were T2's forms. **BUG-007 may close:** T2 needs a gate name written in a way that nobody has a reason to use.

**5. Is Slice 6 what the design says, and nothing beside it? Yes.** Only `resolveReceived` changed. The reported failures are worked out earlier, by the same test. A number that only a reported failure carries skips the amount stage. A scheduled or assumed payment gives way to the question where a failed one fits. The entries are found by one function, read in both places. There is no new rule, relation, card or stored shape. **I found no departure.**

**6. Is it right? Yes.** I ran 31 cases and 12 reading orders, on this code and on the code before.
- *A returned payment that still reads as paid:* none that this slice should catch. The code before read $0 in 14 of these runs where this one asks, or keeps the receipt as evidence.
  - It asks with a stored failure, a reported one with or without a number, a failed entry with no date, an entry linked to the failed payment, an assumed payment, a scheduled payment that sits on no month or on November, a sender on probation, and a receipt and return in one email.
  - Where the return's email gave no amount, the receipt still confirms the retry. That is the built test for a return, which the design keeps.
- *A receipt that no longer confirms what it plainly confirms:* none in an ordinary month. An autopay with its receipt is confirmed. So it is after a return from last month, beside a return with another number, and beside a failed payment of another amount. The questions that are new are those that C13 names as its cost.
- *Two bills:* as before. If the receipt fits both bills, BillTap asks which. If it names one, a failure on the other changes nothing.
- *The notice, the receipt, then the return:* BillTap asks which payment failed, as built. October reads $0 while it asks, which is the known defect X71.

**7. Do its tests bite? Yes, and their figures are those of S-84.** I made nine wrong repairs, one at a time, and each made at least one test fail. I checked the tests against S-84's table case by case, and they agree. Order N, R, X is rightly left open.

## Findings

### T1 (P1). Each answered month doubles the engine's work
*Regression of this work. `src/engine/months.ts:296`, `answeredBefore`.*

**History, day by day.** A weekly bill of $100. Every week:

| Day | What happens | BillTap |
| --- | --- | --- |
| 1 | The bill: $100 | $100 |
| 2 | $100 paid | $0 |
| 4 | A dated bill again: $100 (the payment had not posted) | $0 or $100: it asks |
| 5 | The user answers "Nothing due" | $0 |
| 6 | The next email about this bill | see below |

How long that one email takes on this computer, in seconds, beside my other runs:

| Weeks answered | 6 | 8 | 9 | 10 | 11 | 16 |
| --- | ---: | ---: | ---: | ---: | ---: | ---: |
| Now | 0.6 | 1.6 | 3.9 | 7.4 | **21.8** (470 MB of memory) | not reached |
| Code of review 2 | | | | | | 0.5 |
| With the repair below | | | | | | 1.6 |

- A monthly bill does the same. With the same four events a month, the month's events together took 1.3 s at 10 months, 5.7 s at 12, 32 s at 14 and 74 s at 15. The code of review 2 took 0.2 s at 14.
- It counts every month of the bill with an answer below what BillTap had it owing. They need not follow each other. I found no limit on how many months a bill hands over.
- The figures are right. They only come too late, or not at all once the app is stopped for time or memory. **Every later email of that bill is then lost to the user, as in R1.**
- *Why.* `answeredBefore` keeps its work inside the bill it was called on, and that bill may itself be one made for a later answer. So the work for one day is done again for every chain of later answers: 2 to the power of the number of answers.
- *What is right.* Ruling 3 on R1: "No later email of the bill may fail for a stored answer".

**Smallest repair, tried.** The result depends on the day alone, so keep it once, on the whole bill:

```ts
export interface Bill { /* … */ readonly whole?: Bill }

const answeredBefore = (bill: Bill, day: number): Bill => {
  const whole = bill.whole ?? bill;
  return remembered(whole, `answered|${day}`, () => ({ months: bill.months, memo: new Map(), answersBefore: day, whole }));
};
```

With it, every figure in about 42,000 steps of random histories was the same as now, the type check is clean, and `reviewCycle18c12`, `c12b`, `c12c` and `viewAndEngine` pass.

**Its test:** a bill of 16 months, each with an answer, played through within the usual time limit. Nothing now has more than four months, so nothing could show this.

### T2 (P3). A gate's name that is not a plain word on its line
*Correctness defect of the gate, criterion 2 of BUG-007. Not new. `scripts/release-gate.mjs:67`.*

After a passed entry for `g`, a second entry for `g` with `result: pending` is not seen, and the script exits 0, if its name is written:
- as `- gate: >-` or `- gate: # note`, with `g` on the next line;
- with a tag, an anchor or an escape: `!!str g`, `&a g`, `"\x67"`.

*Right:* an error, exit 2. *Repair, tried:* in the line that finds `other`, also stop where the name starts with `>`, `|`, `!`, `&`, `*` or `#`, is empty, or is in double quotes with a `\`. The gate's tests pass, but for the one that needs `items/`. No wrong pass on valid YAML was left in 90,000 further records.

**A ticket is enough.** If the gate is touched for anything else, take the line along.

### T3 (P3). The card names the failed entry and not the one that stands
*Usability. `src/engine/owner.ts:559`.*

- *History:* the user enters $100 of Oct 2 and marks it failed, then enters $100 of Oct 3. A payment of $100 is scheduled for Oct 4. A receipt of Oct 5 has no number.
- *The code:* `receipt_after_return`, naming the scheduled payment and the failed entry. The entry of Oct 3 fits as well and is not named. Before, the card was `another_payment_email`, and it named only the scheduled payment.
- October is $0 before and after, and BillTap asks either way. The design's words are followed. **Nothing to do now.** It could join the feature on fewer and better questions.

## What I ran
All on my own copy, `/tmp/rv8-work`.
- The type check: clean. `check.mjs`: ok.
- `reviewCycle18` (725 tests), `c12`, `c12b`, `c12c` (1,682), `viewAndEngine` (514), `shortHistories` (43 runs, 6 minutes): all pass. The tests of `scripts`: all pass, but for the one that needs `items/`, and one that my own extra file tripped.
- R1 to R4 and the amendments' histories, with variations, on a fixed and a varying bill, on this code and review 2's.
- Random histories of four months: about 42,000 steps held against the biller's account, and 43,500 with every kind of event, entries, undone payments and skips taken back. (A first 74,000 steps came from a weak generator that repeats itself. They showed nothing else, and I don't count them.)
- The deep search in full for four kinds, among them the new one, to six steps: every history that reads too low has a stated limit.
- 13 wrong repairs: nine of Slice 6, and R1, R3, R4 and C4 undone. Each fails.
- The gate against a YAML reader, and the timings above.

In my random histories nine read too low with no limit that the search could name. In each, review 2's code gave the same figures. Each has a skip or a refund in it. I took one apart: $200 paid on the very day of a past-due notice, returned, and the month then skipped. That is the known X68, form (g). The other eight I only read through. I raise none of them as a finding.

## What I did not check
- The rest of `--deep`, and the owner's large simulations.
- Whether the time limits of a real phone are tighter than this computer's. They probably are, which makes T1 worse.
- A3's proof runs, with a rule taken out each time.
- REPORT-3, which was not in the packet. The card's own wording, F10 and R7.
- X39, X42 and the other known defects, but for whether this work makes them worse. I saw no sign of it.
