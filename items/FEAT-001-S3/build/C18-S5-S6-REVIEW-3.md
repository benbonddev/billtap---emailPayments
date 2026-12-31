# Third independent code review: Slice 5's last repairs, Slice 6, and the release gate

## Verdicts

*This part judges the code as first given. T1 and T2 have since been repaired, and Slice 5 is **cleared**: see "After the repairs" at the end.*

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

# After the repairs

I read `t1.diff` and `REPORT-3.md`, and ran the code in `new2/` on my own copy.

## Verdict

- **Slice 5: cleared.** T1 and T2 are repaired. Nothing in the difference has to be changed first.
- **Slice 6: cleared,** as before. Its code did not change.
- **BUG-007 may close, and BUG-008 may close.**
- Three tickets, none of which holds the slice: **T4** (time on a bill that asks in nearly every cycle), **T5** (one test predicate) and **T6** (the last history of REPORT-3).

## The six answers

**1. T1: repaired.**
- *Once for each day? Yes.* Every bill made for an answer shares one list with the whole bill, and a day that is there is not made again.
- *Is the comment true? Yes.* A bill for a day holds the same months, and counts only the answers before that day. `fallsOf` asks for an answer's day only where that day is before the asking bill's own. So "before both days" is always "before the earlier one", and the asking bill leaves no other trace.
- *Figures:* the same as before the change. No difference in 48,630 steps held against the biller's account, 43,670 steps with every kind of event, and 6,841 steps of seven cycles with 2,060 answers.
- *Time:*

| | Before T1's repair | Now | Code of review 2 |
| --- | ---: | ---: | ---: |
| Monthly, four events of the month, 14 months answered | 32 s | under 1 s | 0.2 s |
| The same, 22 months | not reached | 1.1 s | not run |
| Weekly, one email, 11 weeks answered | 21.8 s | under 1 s | under 0.6 s |
| The same, 16 weeks | not reached | 2.7 s | 0.8 s |
| The same, 24 weeks | not reached | 10 s | 3.6 s |

- The doubling is gone. What is left grows much more slowly, but it does grow: see T4. I should have said so in the review above, where I stopped at 16 weeks.

**2. R1's form: I agree with it, and it is better than the one review 2 tried.** I took his R1 and T1 alone, with R2 to R4 undone, and held them against review 2's code. Wherever that code did not throw, all figures were the same, in 37,589 and 48,525 steps. That code threw in 108 of those histories; his never does.

**3. The predicates: narrow enough, but one that he did not change could excuse R2.**
- *X68, form (g):* right. It covers only what the later month is short of beyond the payments that stand on it. For R2's own history that is $0.
- *"A payment that BillTap never saw":* leaving it as it was is right. His history shows two separate effects of one payment, and the predicate stays bound to that payment's amount.
- *X75, measured from all that was charged:* right where an older month is skipped. It applies only after a bill sent again late with only its due date.
- ***"A payment recorded on a month whose bill is not out yet (X68)"* does excuse R2.** It counts every payment made ahead, whether or not it came back. I put C4 back and played 384 histories around R2's. In 60 of them that engine reads too low and the present one does not, and this predicate alone excused all 60. It does no harm today: no search draws such a history, the ordinary run needs a listed line as well, and R2's rows fail with C4 back. See T5.
- I ran six kinds of the deep search whole, and two more in part. Every history that reads too low has a stated limit.

**4. T2: the gate's line is right.** On 200,000 drawn records it gave no wrong pass on valid YAML with no key given twice. It still accepts `- gate: name`, the same with a comment, in double or single quotes, indented, with two spaces, with Windows line ends, and beside entries with other names. Its tests pass, but for the one that needs `items/`. For the same reason I could not run it on this repository's own records.

**5. Anything new that I would not clear? No.** The production change is the one map and the one line of the gate. The new test bites on the number of bills made, and does not hang on the machine's speed. It has no payments and no second bill, so it does not show T4.

**6. The last history: a defect of its own form, with X68's cause.** P2, and older than this work: review 2's code gives the same.
- *The answer is not the cause.* Without it, the notice does the same. The shortest form that I found:

| Day | What happens | Biller, October / November | BillTap |
| --- | --- | --- | --- |
| Oct 1, Nov 1 | $100 billed, not paid; then $100, and $100 past due | $100 / $100 | $100 / $100 |
| Nov 3 | $100 paid, recorded on November | $0 / $100 | |
| Nov 8 | November's bill: $100, $0.00 past due | $0 / $100 | $0 / $100 |
| Nov 10 | The $100 comes back | $100 / $100 | $0 / $100 or $200 |
| Nov 17 | A past-due notice of November: $100 | $100 / $100 | $0 / **$100**, no question |

- *Not a stated limit.* The limit on answers is about one that leaves another month out. This answer had all of it in.
- *Not X64 or X75.* The notice is about November and is given to November.
- *X68's cause:* a payment recorded on one month had paid an older one, and comes back. It is close to the known form "where the next bill's $0.00 past due had cleared it". But X68's words ask for a month whose bill is not out yet, and here it is out. So the ticket has to name this form, or its repair will miss it.
- *How bad.* October's $100 is late and reads paid, and the total is $100 too low. In every form that I ran the bill as a whole still owes or asks: with $100 paid after the notice, BillTap has $100 left after an answer, and asks $0 or $100 without one. The next bill's past-due line puts the total right. If the notice gives all that is past due, $200, BillTap has $200 at once.
- *What to do:* add it to X68, which is due before S3 closes. It need not hold Slice 5.

## The tickets

**T4 (P2). A bill that asks in nearly every cycle is slow after half a year of weeks.** *Limit of scale. `src/engine/months.ts`.*
- A weekly bill with two bills, a payment, a question and an answer each week: one email takes 2.7 s at 16 weeks and 10 s at 24, with up to 1 GB of memory in my test run, some of it the test's own.
- The code of review 2 grows in the same way, and takes about a third of the time.
- A bill without questions is not touched: 52 weeks, each billed once and paid once, take under 0.2 s for an email, and 36 months 0.1 s. A monthly bill with a question every month takes about 1 s for a month's four events at 22 months.
- *Right:* a time that a phone can bear. *Smallest step:* when S6 is built, measure it on a phone and decide how many past cycles a bill hands to the engine. To be settled before the release, not before Slice 5 closes.

**T5 (P3). The predicate for payments made ahead is too wide.** *Test only. `shortHistories.ts`, `step.pay`.* It should count such a payment only once it has come back. I have not tried that change: some excused histories may need another name. R2's rows guard the engine until then.

**T6 (P2). Question 6's history,** as a further form of X68.

## What I ran, and what I did not
- Type check of source and tests: clean. `check.mjs`: ok. `reviewCycle18c12c` (95 tests) passes with the new timing test, and `release-gate` passes but for the one test named above.
- The deep search, whole: late entries, across months, a skip of a month that asks, a bill after a return, answers and emails of one day, one payment for two months. In part: undated emails, and a part of an older month.
- I did not run the whole `npx jest` or the whole of `--deep` again, nor anything on a phone. REPORT-3's own counts for those are the developer's.

# The integrated review's repairs

I read `ir.diff`, `C18-INTEGRATED-REVIEW-2.md` and `REPORT-4.md`, and ran `new3/` on my own copy. "Old" is the engine of `new2/`.

## Verdict: **cleared**

IR-1, IR-2, IR-3, IR-5 and the two smaller points are repaired. Nothing in the difference has to be changed first. Slice 5, Slice 6, BUG-007 and BUG-008 stay as I judged them above. Two small tickets, **T7** and **T8**. Both concern rare or unusual input, and neither holds the work.

## The six answers

**1. IR-1 and the minor point: right.**
- *Copy, spam, trash, set aside:* none notes a refund. Across random histories every figure was the same as in the same history without those emails.
- *Every other refund* is noted as before. The two other places that note one are reached only by mail that rules 1 and 2 let through.
- *Once on a bill:* an email read again gave the same figures as when it was read once, in every step.
- *Can a real second refund be lost? No.* An email is known by its own ID and the place of the refund in it. Two emails of one day with one amount are two refunds, and so are two refunds in one email.
- *One of another bill? No.* The search for an existing note looks at one bill only. An email that two bills could own is noted on each.
- *Spam, then moved to the inbox:* noted then, for nothing was kept before.
- *A refund in spam whose copy is in the inbox* is noted nowhere. Spec 03:27 says so ("Reuses the earlier result"), and a receipt fares the same.
- T7 is one rare case in which a refund is no longer read.

**2. IR-2: yes, the month holds what the same emails leave when read directly.**
- About 12,400 random pairs of months, split at random between the old month and the new one. They had up to four figures each: with a statement date, with only a due date, with no date, dated by sending, $0.00, equal days, and cards with minimums.
- In every one the date, the amount, the minimum, the figures and the marks were those of a direct reading. In about 50, two of one day (such as two minimums) made even the direct reading depend on its order, and the move gave one of its answers. The old code agreed in fewer than half.
- *Is anything lost? No.* Every own figure that either month held is there after the move.
- *A figure lower than before?* In 151 of the 8,852 pairs with payments, skips and answers. In none was it below the figure of a direct reading. In these the old month's older, higher amount used to win over a newer, lower one.
- *T-X2: not made worse.* I put payments, returns, skips, answers and whole-bill amounts on the old month, and then on the new one. No figure fell below both the old code's and the direct reading's. The figures that still differ from a direct reading, by the old rule for closure, balance and answer, are fewer: 325 against 844 in 5,918 pairs, and 31 against 275 in 2,934.

**3. IR-3: yes.**
- The mark goes with the figure when it is the month's amount, when it is only kept, when it is a past-due amount, and through a move. A minimum and a balance have no mark, and none is read of them.
- *Does an ordinary email carry it wrongly? I found none.* A bill that prints its statement date gets none. One that prints only a due date has the mark that it had. Only a bill dated by its sending, in an email that prints another date, is new.
- Such a bill now gives the same figures as one that prints only a due date, in all of 3,577 steps. That is rule 9 as approved.
- Some figures are lower for it, and some questions are gone: a reminder of an amount given before no longer reopens a paid month. That is what IR-3 asks for.

**4. IR-5 and the line ends: right, and closed on failure for the value.**
- `true` on an item that is not listed stops the gate, also in quotes, with a comment, or with the key in quotes. `True`, `yes`, `null`, nothing, a tag, a value on the next line, and the key given twice stop it too. Only `false` passes. It is the same in a header and in an ITEM.yaml.
- Windows line ends: a list, a header, an ITEM.yaml and a gate's result are read, and a pending gate stays open.
- Not closed where the header itself can't be read: T8, which is older.

**5. The random histories: every difference is explained.**
- 14,549 steps with everything mixed. Old and new differed after 338 of them.
- I then took out of each history the copies, spam and set-aside emails and the refunds read a second time, and turned each bill dated by its sending into one with only a due date. The old code on that history gave the new code's figures **in every step**.
- In 11,609 further steps without such emails, old and new were the same. Nothing threw.

**6. Anything else that I would not clear? No.** The changes are those three functions, the mark, the gate, a comment and the tests. The view and the engine agree in the test that compares them.

## The tickets

**T7 (P3). A refund kept on a month that BillTap has taken away is no longer found when its email is read again.** *`decide.ts:1114`; correctness, rare.*
- *History:* $40 refunded, noted on October. BillTap removes October, and nothing replaces it. The same email is read again.
- *Old:* it is noted on November too. *Now:* it is taken as noted already, but `creditsFor` reads only the months that BillTap still has, so nothing reads it.
- It needs a month removed with nothing in its place, and a processed email read once more, which 02 rules out unless the email moved out of spam. Without the second reading the old code didn't read the refund either.
- *Smallest repair, not tried:* look for the note only on months that the bill still has. It fits with T-X2.

**T8 (P3). The gate passes over an item whose header it can't read.** *`release-gate.mjs`, `recordOf`; not new.* If an item's `.md` file starts with a byte-order mark, an empty line, or `---` with a space after it, or its header is never closed or is closed with `...`, then `release_blocking: true` in it is not seen, and the gate exits 0 for that item. *Smallest repair, not tried:* stop where such a file has a line `release_blocking:` and no header that can be read. An item that is on the list is safe: there an unreadable header stops the gate.

## What I ran, and what I did not
- Type check of source and tests: clean. `check.mjs`: ok. `reviewCycle18c12c`, `reviewCycle18c12b`, `viewAndEngine` and the tests of `scripts`: all pass, but for the one that needs `items/`.
- The random runs named above, and a table of values and headers for the gate.
- Not run: the whole `npx jest`, `shortHistories`, `--deep`. The counts in REPORT-4 are the developer's. I did not try two old months replaced by one new one (T-X11).
- IR-4 is left for S6, and I did not look at it.

# The repair of M1

I read `m1.diff`, `C18-S5-RULING-4.md` and `REPORT-5.md`, and ran `new4/` on my own copy. "Before" is `new3/`. K is due Oct 15, N Nov 15.

## Verdict: **cleared**

M1 is repaired as rules 9 and 13 say. Nothing has to be changed first. All my reviews missed this defect: my random histories drew bills with no date, but I never held them against the same bill with a date. I have done that now. One small ticket, **T9**.

## The five answers

**1. Right by rules 9 and 13? Yes.**
- Rule 9 says that such an email is read both ways. As N's bill it says that N's bill is out by that day; as K's bill once more it says nothing. The code adds the day as one more word on N and takes no other word away. That is what "both ways" asks for.
- Both of the ruling's histories ask, on both kinds of bill, in every order of the emails.
- *Varied:* the bill sent on Oct 20, Oct 28, Nov 1 and Nov 3; the later payment six days before it to nine days after; $60, $100, $150 and $200; two undated bills; three months, with one or two undated bills, and the money on either older month; a skip; an answer.
- *Against the same history with a date on the bill, and with the bill left out:* 7,159 random histories with one such bill. K's lower figure was never above the lower of the two, and its higher figure never above the higher of the two. It was below the higher one in 8 histories (1,258 before the repair). I looked at seven of the eight. Each reads the same before and after this repair, and in six of them a payment came back on the very day of a bill, which is a stated limit.

**2. Does it loosen anything? No.**
- 17,295 random histories with undated bills. In 5 a higher figure was lower than before and a question was gone. All 5 are the same case, and it is right: N's second undated bill gives a **new** amount and $0.00 past due, so by rule 9 it clears October. K is then $0, as with dates on the bills, and $0 is owed. BillTap asked there before without need.
- *Order:* I read 117 short histories in every order. 34 end differently by their order, the same number as before, and none that agreed before differs now.
- Held against the biller's account in 17,241 further steps: no question lost, no figure lower. What reads too low is as it was.
- The view and the engine agree wherever I compared them.

**3. Needless questions in ordinary months? None in ordinary ones.** I drew about 12,000 histories of four months, four bills in five with no date, with undated reminders.

| | Histories | A figure differs | Asks at some time, before / now |
| --- | ---: | ---: | --- |
| Each month paid once | 2,057 | 0 | 0 / 0 |
| One month paid late, after a notice | 1,986 | 0 | 0 / 0 |
| One payment bounces after two to four days, and is paid again | 1,974 | 0 | 0 / 0 |
| One month paid twice | 2,073 | 0 | 0 / 0 |
| Paid twice, and one comes back | 2,060 | 268 | 1,258 / 1,415 |
| A payment bounces three to four weeks later, and is paid again at once | 2,124 | 340 | 299 / 632 |

- The last two rows are the cost, and the text asks for it. The last is rule 13's "Paid again": a payment dated up to five days after N's bill may have been made before the return. A biller that prints dates gets the same question.
- So REPORT-5 is not quite exact where it says that the one new question outside M1's histories needs an overpaid month. A late bounce that is paid again at once asks too, though nothing was paid beyond the bill.
- *One thing to know.* With dates, December's bill settles such a question. With no dates and the same amount each month it doesn't, since that bill is read both ways too. The question then stays until the user answers it. That is rule 9 as approved, and older than this repair.

**4. Does the new kind bite? Yes, on a fixed bill.** With `months.ts` as it was, 6 of its 183 histories fail, and none of them has a stated limit. On a bill that varies it doesn't fail; there the rows do, as the report says. The list of limits is the same file as before, and the predicates did not change.

**5. Anything that I would not clear? No.** The change is one list and three lines in `wordsOnOthers`. The question still names such a bill as one that BillTap has not read.

## The ticket

**T9 (P3). The same gap for a past-due notice with no date.** *`months.ts:202`, `mayBeOut`; older than this repair; usability, no money seen at risk.* The new list holds only the bills' amounts, not the notices'.

| Day | What happens | BillTap |
| --- | --- | --- |
| Oct 1, Oct 20 | K's bill of $100; a notice of K, $100 | K $100 |
| Oct 22 | $100 paid | K $0 |
| Nov 16 | A notice of $100 with no date, which goes to N | K $0 |
| Nov 18, Nov 24 | $100 more for K, which comes back | **K $0.** With a date on that notice: $0 or $100 |

- By rules 9 and 13 it asks: a past-due notice of N is a word on N.
- The gap is narrow. Such an email goes to N only once N's due date has passed, and that date is a word already. Only the five days after the notice are missing, for a payment that came back since.
- In this history K owes nothing, for the first $100 stands. I found none where money is owed.
- *Smallest repair, not tried:* take the notices given again into `mayBeOut` as well.

## What I ran, and what I did not
- The type check: clean. `check.mjs`: ok. `reviewCycle18c12`, `c12b`, `c12c`, `viewAndEngine`, and the new kind of short history: all pass.
- The random runs named above.
- Not run: the whole `npx jest`, the other short histories, and `--deep`. The counts in REPORT-5 are the developer's. I did not repeat his wrong repairs, but for the code as it was. M2 (X68, form i) is not in this change, and I did not look at it.
