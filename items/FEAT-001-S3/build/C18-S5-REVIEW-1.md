# Independent code review: Slice 5 of FEAT-001-S3, and the release gate

## Verdict: **not cleared**

Fix before it is cleared: **F1, F3, F4 and F12** (each ends with a month shown as paid, in silence, while verified emails that BillTap read say otherwise) and **G1** (the gate passes on a value that says more on its next line). F2, F5, F6 and F7 sit in the same few functions and should go with them.

- The repairs are one to five lines each. I tried those of F1 to F7 and F12 together on my own copy: the type check is clean, and all 33 test files of `src/engine` and `src/records` pass (3,329 tests), the short histories and `viewAndEngine` among them, with `shortHistories.allowed.txt` unchanged.
- None of F1 to F7, nor F12, is a regression. The code before the slice gives the same figure, or a lower one, in each history.
- The design does not need to be reopened. **Three findings are defects of the approved design's words, not of the coding: F1 (rule 14), F2 (rule 9's list), F3 (the bracket of amendment A1).** They need a ruling as well as a line of code. F4 and F12 depart from the design.
- Otherwise the slice is strong: 1,505 rows agree, and the weak spots lie close together: rule 14, rule 9's list, and one place where rules 12 and 13 meet.

Notation: M, K, N, Z are the bills due Sep 15, Oct 15, Nov 15, Dec 15. $100 a month. Everything is on record on its own day and every email is dated and verified, unless said.

## The eight answers

1. **Is it what the design says?** Yes, but for two departures that matter (F4, F12) and the small ones listed under "Departures". The two figures, `atLeastCents`, the question and its three answers, `answer_balance`, `closuresThatFall`, the four change kinds, the kept sets, `sentOn` in the stored context, the app-layer types and the compile-time check are as written.
2. **The five amendments together.** A1's sentence holds in all its forms, in both orders of skip and bounce. **Its bracket does not (F3):** it takes a returned payment off a second time even when a newer bill has already counted the return. A2 holds in both orders. A3's proof runs fail for their own reason. A4 is there: the hand-over is a parameter, and the three marks are among those left out in turn. A5 holds for a skip; the same repeated line still lowers an *open* month (F2).
3. **Correct within what is supported?** Not in F1, F3, F4, F7 and F12 (silent "paid"), nor in F2, F5 and F6 (a figure too low). Among 18,000 random histories of refunds, undated repeats and answers on the code as given, what failed was F2, F12 or a stated limit. Late entries: only the slice's own searches, which I ran.
4. **Do the app layer and the engine agree?** Yes. `viewAndEngine.test.ts` passes (514). `settled` is false wherever two figures stand, and every built reader takes the higher one, so no *known* doubt switches a reminder off. F1, F3, F4, F7 and F12 are doubts that the engine drops or cuts short, so there the reminder does go off.
5. **Deterministic and replayable?** Yes. Of 1,600 random histories read in every order, 26 ended with different figures and none of the ends was below what is owed. 5,000 histories were read with every email twice and then all again, every decision stored and replayed: the only changes were one X55 and F9.
6. **Can the tests excuse a failure?** Only slightly: one predicate is wider than its limit (F8). The list itself is sound. The searches could not draw F1 to F7 or F12 (amounts, or length). Expected figures are not taken from the code: every row that has an entry in the scenario files agrees with it.
7. **Simple enough to keep?** `balance.ts` yes. `combine.ts` is heavy: rule 14 alone is some 500 lines, and F1, F3, F4 and F7 are all in it. The engine is fast: 24 months with 6 payments each, a third of them returned, 0.14 s; eleven bills and ten payments in one month, 0.25 s. Small points under F11.
8. **The release gate.** X74 is repaired in every form its ticket gives. X73 is repaired but for its criterion 5: a value that goes on to the next line is read as its first line (G1). **BUG-007 should stay open until G1 is fixed. BUG-008 can close.** Otherwise it fails closed: missing or broken list, CRLF, tabs, wrong case, `null` gate.

## Findings

### F1 (P1). A part payment after a notice is counted twice: once off the older month, once to explain why it fell
*Defect of the approved design (rule 14, "One recorded late": "or a part that fits a higher figure"), and a correctness defect within supported functionality.* `combine.ts:1059` (`recordedAfter`), used at 1259 and 1280.

| Day | What happens | Biller, oldest first | BillTap |
| --- | --- | --- | --- |
| Sep 1, Oct 1 | $100 for M, unpaid; $100 for K, $100 past due | M 100, K 100 | M 100, K 100 |
| Oct 6 | $50 paid, recorded on K | M 50, K 100 | M 100, K 50 |
| Oct 9 | Notice of M: $50 | | M 50, K 50 or 100, asks |
| Oct 11 | $40 paid on M | M 10, K 100 | M 10, **K 50 or 60** |
| Oct 20 | $10 on M, and $60 on K, the most BillTap says is owed | M 0, **K 40** | **M 0, K 0, no question** |

- Right: K $50 or $100 after Oct 11, and $0 or $40 at the end. With the $40 paid on Oct 15 instead, the code says exactly that.
- *Why.* The $40 comes off the notice as money paid after it. The same $40 is also taken as the reason that M fell before the notice. "Money can't clear two months" (rule 14).
- *Repair.* A later part explains the fall only where it is the whole of it, for then the notice's own sums count it too: `return late.some((p) => p.cents !== figure && p.cents === fall) ? fall : 0;`. All 1,505 rows agree.

### F3 (P1). After a bounce that a newer bill already counts, a skip asks nothing about the next month
*Defect of the approved design (rule 14, the bracket of A1: "is not counted a second time"), and a correctness defect within supported functionality.* `combine.ts:1099` (`leftAlready`), used by the skip in `fallsOf`.

| Day | What happens | Biller | BillTap |
| --- | --- | --- | --- |
| Oct 1, Oct 10 | $100 for K; $200 paid (or $100 twice) | $100 credit | K 0 |
| Nov 1 | N's bill: $0.00 | N 0 | N 0 |
| Nov 5 | The $200 comes back | K 100, N 100 | K 100 or 200 |
| Nov 10 | N's bill: $100, and $100 past due | K 100, N 100 | K 100, N 100 |
| | The user skips K | | K 0, N 100 |
| Nov 17 | $100 paid for N; the biller puts it on K | **N 100** | **K 0, N 0, no question** |

- On both kinds of bill, in every order I read it. Without the overpayment and its return, the same end asks $0 or $100, which is rule 14's own example.
- *Why.* The money that came back on Nov 5 is taken off what K had open on Nov 10. But the bill of Nov 10 already says that K owes $100 after that return.
- *Repair.* Take off only what came back after the newest past-due figure of the skipped month (three lines, in my trial). Row (70), which the bracket is for, still gives $0.

### F4 (P1). A month that asks when it is skipped counts with its lower figure
*Correctness defect within supported functionality; the code departs from rule 14: "Where the month had two figures when it was skipped, the higher was still owed."* `combine.ts:1275`, `if (me.skipped) return [];` in `owedAgain`.

- *History.* M $100 of Sep 1, unpaid. K's bill of Oct 1: $100, and $100 past due. $50 paid Oct 4 and recorded on K. Notice of M of Oct 7: $50. That payment returned Oct 14: M $50 or $100, asks. The user skips M. $100 paid for K on Oct 23.
- *BillTap:* K **$0 or $50**. Then $50 paid on Oct 30: **K $0, no question**.
- *Right:* K $0 or $100, then $0 or $50. The biller has $50 open for K: M took the $100.
- *Repair.* Delete that line. A skipped month owes $0 by its closure anyway. All rows agree.

### F12 (P2). A refund told after another month took the extra is not added to it
*Correctness defect within supported functionality; the code departs from rule 12: "a refund that no figure holds adds its amount to the higher figure, whether it is dated before the return or after it".* `balance.ts`, `leaves`: `g.gone + Math.min(back, g.refunded)` counts only refunds dated by the other month's day.

| Day | What happens | Biller | BillTap, fixed bill |
| --- | --- | --- | --- |
| Oct 1, 2, 8 | $100 for K, paid twice | $100 credit | K 0 |
| Nov 2 | N's bill: $0.00 (it used the credit) | N 0 | N 0 |
| Nov 12, 16 | $100 more recorded on K; an email says $100 was refunded | 0 | K 0, N 0 |
| Nov 22 | The payment of Nov 12 comes back | **100 owed** | **K 0, N 0, no question** |

- *Right:* K $0 or $100, as the code gives on a bill that varies. With a part return the same cause leaves the higher figure too low by the refund ($0 or $40 where $50 is owed).
- *Repair.* Add the later refund too, up to what had been paid beyond the bill by the refund's own day and was not gone by then (five lines in my trial). It is the least simple of the repairs, so its author should work the bounds again.

### F2 (P2). A past-due amount sent again with only the bill's due date lowers what is owed
*Defect of the approved design (rule 9's list names only an email "with no date printed at all"), and a correctness defect: the higher figure rests on a return that BillTap holds.* `combine.ts:872`.

- *History.* M $100, $60 paid Sep 13. K's bill of Oct 3: $100, and $40 past due. The $60 returned Oct 4: M $100. K's bill again on Oct 6, printing only its due date.
- *BillTap:* M **$40**, one figure. $40 paid on it: M reads paid, with $60 owed on it. (K's own payment then brings a question.)
- *Right:* $40 or $100, as the code gives when the same email prints no date at all. A5 already treats this very line as a repeat for a skipped month. No stated limit names it.
- *Repair.* Mark a `sent` past-due amount as given again where this same month had it before (three lines). All rows and short histories agree.

### F7 (P2, rare). Of two returns after a $0.00, the second asks nothing about the next month
*Correctness defect within supported functionality.* `combine.ts:1156`.

- *History,* fixed bill: K paid $100 on Oct 10, 14 and 20. N's bill of Nov 8: $0.00. One payment returned Nov 10. K skipped (N asks). Z's bill of Dec 2: $100, and $0.00 past due. A second payment returned Dec 5.
- *BillTap:* N $0, no question. *Right:* N owes $100. The code uses the first return for N's $0.00, though Z's bill showed N clear after it. A bill that varies asks.
- *Repair.* Take the newest return first (`cameBack(...).reverse()`). All rows and short histories agree.

### F5 (P3). More money is taken to have left a month than was paid on it
*Correctness defect; a figure too low, never "paid" in what I ran.* `balance.ts:176`: `refunded` caps each amount by the payments, not their sum.

- *History.* K $100, unpaid. N's bill of Nov 1: $100, and $100 past due. $60 paid on N Nov 6, notice of K of Nov 9: $40. N's bill of Nov 13: $200, and $40 past due. K skipped. $40 paid on N Nov 19.
- *BillTap:* N $160, no question. *Right:* $160 or $200; $200 is owed. *Repair:* cap the sum.

### F6 (P3). A payment that came back still explains money that left the month
*Correctness defect; it asks, with the truth above its higher figure.* `balance.ts:517` (`mayHaveMoved`).

- *History.* M paid Sep 9. K's bill of Oct 4: $100, and $0.00 past due. K paid Oct 5. M's payment returned Oct 6. K's bill of Oct 7: $50, and $100 past due. K's payment returned Oct 10. M skipped. $100 paid on K Nov 3.
- *BillTap:* K $0 or $50. *Right:* up to $150, which is owed. *Repair:* count only the payments that stand.

### G1 (P2). The gate reads only the first line of a value
*Correctness defect; criterion 5 of BUG-007 is not met.* `scripts/release-gate.mjs:35` (`field`) and 56 (a gate's result). Each of these exits 0:

- `state: complete`, next line indented: `pending code review`. In YAML the value is "complete pending code review".
- `result: passed`, next line: `with X1 deferred`.
- `- gate: g draft, not the gate`, `result: passed`: only the first word of the name is compared (line 53).
- `state: complete` and a second `state:` whose value is a nested or empty one, or whose key is in quotes (criterion 4).
- `resolves: X1`, next line: `is put off`.

*Repair:* stop where the line after a value is indented deeper and is neither blank nor a comment; compare the whole gate name, up to a comment; count an empty second `state:` as a second one. Add the cases to the test.

### F8 (P3). A predicate of the short histories is wider than its limit
*Test.* `shortHistories.ts:172`. "A charge under a $0.00" is noted for a month's *first* bill too, where the usual amount is no hidden charge. 26 of the 472 lines carry that name for November's first bill of $0.00. In 22 the real cause is a return on the bill's day, in 4 a payment recorded late; both are stated limits, so no line is wrong. *Repair:* note it only where the month had been billed before, and let the lines take their own names.

### F9 (P3). A dated bill read once more after a skip lifts the skip
*Usability; safe, it errs to owing, and as built.* K unpaid, N's bill of Nov 1 with $100 past due, K skipped, that same bill read again: K $100. `repeatsForSkipped` looks only at emails without a date, though rule 2 calls one with the same printed date "that statement, read again". It matters only where the application layer does not already drop the copy. *Repair:* treat a figure that is already kept, with its day, as a repeat too.

### F10 (P3). One email can raise two questions about one month
*Usability; a point for S6.* An undated email with an amount and a past-due line gives two decisions. In a history with three open months the first card said $170 or $220 and the second $30 or $220 for the same month. The acceptance of `viewAndEngine` says one. Harmless if S6 replaces the card as B3 says; B3 should say it for two decisions of one email.

### F11 (P3). Simplicity
- `Variant` (`combine.ts:454`) wraps one field; use `Month`.
- The rules about other months (about line 800 to the end of `wordsOnOthers`) deserve a file of their own.
- The two `WeakMap`s hold results for as long as a state is never changed in place. Only a comment says so. S6 must be told (B3).

## Departures from the design, beside F4 and F12
- A past-due amount given for the *first* time by an undated email counts as word on a skipped month. Asks more.
- A month shown clear before that word asks where no later one can be short. Asks more. (Ruling B-D says otherwise.)
- Histories that read too high are held under a bound, not listed.

## The coordinator's rulings
- Deviations 2 to 5, A, C, D, F, G: I agree.
- **B** (a payment recorded on October had paid November, comes back, October skipped: November reads paid): confirmed. It is the reverse of X68's definition, a payment recorded on the *older* month. Deferring it is acceptable only if X68's ticket names this form and its row.
- **E** (67-09): the month asks already, so it is open. The event is `payment_failed`, high, by `R6.open.alert`, not `payment_reopened`.

## What I ran
On my own copy, `/tmp/rv6-work`.
- `npm run typecheck`'s test half; `viewAndEngine.test.ts` (514 pass); `shortHistories.test.ts` (28 pass, 131 s); the tests of `scripts` (101 of 102: the last needs `items/`, which is not in my packet).
- Every other test file on the slice as given: 38 suites, 3,043 tests, all pass.
- The rows of S-83 and S-85 in the order listed, 1,505 cases: all agree. The amendments' own histories by hand.
- My own random histories, about 170,000 (the first 45,000 or so and the last 18,000 on the code as given, the rest with repairs in, to look for more), of two to four months, against an account I wrote myself (oldest month first): payments of odd amounts, returns, bills, new charges, notices, refunds, undated repeats, skips, answers. What else read too low is a stated limit, X64 or X75, or an uncommon mix of payments on an old month and a skip that I did not follow further.
- Proof runs of my own: the word of a returned payment taken out, 1,024 failures; "only a later $0.00", 350; the $0.00 of a repeated bill, 64; a repeat that lifts a skip, 24.
- The gate on 22 small workspaces.

## What I did not check
- The full `npx jest` in one run. In three runs every test file ran on the slice as given.
- `--deep` (reported red, awaiting the two names), and the owner's list of large simulations.
- The repairs with `--deep` or in every setting of my searches.
- S6's side (B3), which is not built, and Slice 6.
- The `closed.asOf`, `answered.least` and `answered.most` marks beyond reading that `cycleFacts` uses them first.

