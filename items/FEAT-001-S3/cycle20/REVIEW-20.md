# Risk review: the decision engine, FEAT-001-S3 (outer cycle 20)

## Verdict

**Not cleared. Four P2 findings are left, no P0 or P1, and two P3.** I would repair findings 1, 2 and 3 now. All three are small, and I tried 1 and 3 on a scratch copy. Findings 4 to 6 can wait.

**Change intent:** decide what each email means for a bill, and say what each month owes.
**Files reviewed:** `src/engine/*.ts`, except that I read `balance.ts` only through its callers, and what it adds to `src/records/` and `src/ports/host.ts`.
**Findings:** P2: 4, P3: 2.

Notation is that of `balanceRows.ts`. September is M, October K, November N, $100 a month unless said. Each history was run on the real `decide` and `applyChanges`, and read with `combinedOf`.

---

### 1. [P2, defect] An autopay that the user marked and the biller then moved: October reads paid after it fails

| Day | What happens | October | November |
| --- | --- | --- | --- |
| Oct 1 | Bill, $100, nothing past due | $100 | $100 |
| Oct 5 | Notice: $100 on Oct 12, ID S1 | $100 | $100 |
| Oct 6 | The user marks October paid | $0 | $100 |
| Oct 8 | Notice: S1 is now on Oct 14 | $0 | $100 |
| Oct 14 | S1 failed | **$0** | $100, "payment failed" |

- **Right:** October $0 or $100, and a question (A33). The engine gives that without the second notice.
- **Cause, in two parts.**
  - `owner.ts:759` places the changed notice as a new payment. The mark has settled October, so the autopay moves to November as an early payment. A33 looks only on the autopay's own month.
  - `state.ts:175` overwrites the day of the first notice. The span in A33 then starts on Oct 8, and a mark of Oct 6 falls outside it. This alone gives a silent $0 where the mark comes after both notices.
- **Also:** if the autopay goes through, its receipt asks. "Same payment" then counts it on November while the mark counts on October: $0 and $0 for one transfer. If that payment is then returned, October still reads $0.
- **How likely:** uncommon. It needs an autopay whose date or amount changes after the user has marked it. Both functions are supported (A23, A33). The wrong "paid" lasts until the next bill that shows an amount past due.
- **Smallest repair:** place the changed notice in the state without that payment (`withoutPayment(state, changed.id)`), and keep the day of the first notice in one optional field for the span. The order test of A22 keeps the newest.
- **Tried:** over 3,000 drawn histories with moved autopays and early marks, those that read too low without a known reason fell from 22 to 2. Those two are other cases (finding 3, and X71). None of 1,372 listed-order row readings moved.
- **Confidence:** high.

### 2. [P2, defect] On a card, a later email's other figure takes the place of the one the user tracks

**(a) Tracked by the minimum: a paid card is reopened.**

| Day | What happens | October |
| --- | --- | --- |
| Oct 1 | Balance $1,000, minimum $40 | $40 |
| Oct 5 | $40 paid, recorded by Auto | $0 |
| Oct 8 | Reminder: "statement balance $1,000, due Oct 15" | **$960 or $1,000**, "payment reopened", high |

If the reminder is read before the statement, the result is the same.

**(b) Tracked by the statement balance: it can read paid.** Balance $1,000 and minimum $40 on Oct 1. A reminder of Oct 8 gives "amount due $40" (meaning `due`): October falls to $40. $40 paid on Oct 9: **$0, and $960 of what the user tracks is open.** The same happens with a figure marked `minimum_due` where the host gives no `cardTarget`.

- **Right:** (a) $0 and silence, (b) $960. 02 "Field meaning": "the expected amount is the one the user tracks". A28 (3) says that a minimum never stands for the balance.
- **Cause:** `statementAmount` (`relate.ts:209`) falls back to another meaning, and `givesFigure` (`decide.ts:1172`) then lets the newest figure win without looking at what it means. The kept figures don't record the meaning either.
- **How likely:** (a) is plausible for any card tracked by its minimum whose reminders name only the balance, and then every month. (b) needs a template or label that calls the minimum "due", so it is less likely.
- **Smallest repair:** use the fallback only where the month has no figure of the tracked meaning, in either reading order. That needs one optional mark on a kept figure. For (b), a `due` equal to the month's known minimum is that minimum. A host contract line should say that a card always gives its `cardTarget`.
- **Confidence:** high for (a), medium for (b).
- **Not the known one:** X78 is about a *past-due* amount. This is about ordinary reminders.

### 3. [P2, defect] One month behind: one payment pays two months

| Day | What happens | September | October |
| --- | --- | --- | --- |
| Oct 1 | October's bill: $100, and $100 past due | $100 | $100 |
| Oct 7 | Notice of an autopay: $100 on Oct 14 | $100 | $100 |
| Oct 8 | The user marks October paid | $100 | $0 |
| Oct 14 | Receipt: $100 | **$0, by Auto** | **$0** |

- **Right:** ask. One payment was made, and $100 is owed. 03, "Possible match": ask when it could belong to more than one payment.
- **Two rules for one question:** if September is paid, the same receipt asks ("receipt differs"), because October holds the mark. With September open, `heldPayment` (`owner.ts:680`) looks only at the month the receipt was placed on. It never sees October's mark.
- **How likely:** uncommon: a user who is behind, and a mark six days or more before the receipt's date. It doesn't need the notice. It lasts until the next bill.
- **Already known in part:** the *failure* of such an autopay is under X42 and X69. This is the *receipt*, and it records money without asking.
- **Smallest repair:** before Auto, a new receipt asks where another month of the bill has a standing mark of its amount that no email confirmed, dated 6 to 10 days before it. The 10 days are my choice, not the spec's.
- **Tried:** too low without a known reason fell from 36 to 5 in 3,000 drawn histories, and no row reading moved. The cost is one question for a user who really made both payments.
- **Confidence:** high.

### 4. [P2, defect, errs to owing] Two halves with different confirmation numbers count as one

October is $100. A receipt of Oct 5 for $50 (Q1) is recorded. The user marks $50 on Oct 7. The receipt of Oct 7 for $50 (Q2) confirms that mark in silence. **October still owes $50, and $100 was paid.** If Q2's receipt is recorded before the mark is made, October is $0, so the result depends on the order. It is also $50 after the user answers "It's a separate payment" about the second half, when the first half was the marked one.

- **Right:** $0, or a question. 03: "two $50 payments cover a $100 bill", and a same payment needs "no conflicting confirmation number".
- **Cause:** A32 uses the number for receipts. The combined view's pairing (`month.ts:609`) doesn't look at it, and neither does `markOf` (`owner.ts:438`).
- **Consequence:** a return of one half ends both: $100 owed where $50 is true.
- **How likely:** uncommon: two equal parts within five days, one of them marked by hand.
- **Smallest repair, with a warning:** don't simply stop pairing by number. I tried that. It gives $0 here, but some billers give one payment a new reference when it posts (03), and then one transfer would count twice. Ask instead, where the mark that a receipt would confirm already pairs with a payment of another number. Keep the pair apart after "separate payment".
- **Repair now?** No. It errs the safe way.
- **Confidence:** high.

### 5. [P3, defect] A33 finds nothing where BillTap had reconciled the month

The history of 87-01 without a bill read, on a month with `reconciled: true` and $0 remaining: **$0**, where the same month not reconciled gives $0 or $100. `figuresOf` (`month.ts:560`) leaves the mark out of the entries, but BillTap's own remaining amount (`month.ts:264`) still contains it.

- **How likely:** rare: a reconciled month, no amount read from a bill, and a failed autopay that had been marked.
- **Smallest repair:** one line. Add what is left out back to `remainingCents`, up to `owedCents`. Tried, and it gives $0 or $100.
- **Confidence:** high on the behavior, low on how often a host gives such a month.

### 6. [P3, usability] A mark with its own receipt is still taken for the failed autopay

Notice sent Oct 2 for Oct 12. The user pays by hand and marks it on Oct 3, and its receipt (Q1, Oct 3) confirms the mark. The autopay fails on Oct 12: $0 or $100, a question and a high alert. If the receipt is read before the mark, it is $0 with no question. A35 leaves out a mark that an email confirmed, and A33 doesn't. It errs to asking. I would not repair it alone; it goes with finding 4.

---

## What I would repair now, and what not

- **Now:** 1, 2 and 3. Each can read paid, or reopen a paid bill, in something BillTap supports. Each repair is local.
- **With them, if it stays one line:** 5.
- **Not now:** 4 and 6, as tickets. Both err to owing or asking.

## Test gaps

- `mailHistories.ts` never draws a notice that changes an autopay, or a mark made when the notice comes. It draws parts of $40 and $60, never equal ones. Findings 1, 3 and 4 sit in those gaps.
- I saw no row for a card whose later email gives only the other figure.

## What I ran

- **Shipped tests:** eight suites, 1,153 tests, all pass: `reviewCycle19`, `mailHistories`, `viewAndEngine`, `decideOutcomes`, `decideCombined`, `combined`, `matching`, `displace`. I did not run the whole suite or the `--deep` search.
- **Drawn histories against the biller's account**, with the shipped generator changed:

| Change to the generator | Histories | Too low, not explained by a known limit |
| --- | --- | --- |
| Moved autopays | 3,000 | 0 |
| Equal halves | 800 | 0 |
| Marks made when the notice comes | 3,000 | 36, those I read being finding 3 |
| The same, without notices that came while two months were open | 9,000 | 4, as X71 |

- **Too high:** 1,500 each of three kinds, accounts where nothing came back. All the examples I read were X64.
- **Random emails:** about 73,000 through `decide`. They had two bills on one sender, several events, cards, and skipped, replaced, dropped and deferred months. No replay or codec difference, and no change with the order of the collections handed in.
- **Replaced months:** a replacement put at every place of the S-85 to S-87 rows, 4,826 places for each of two months. No figure moved without reason.
- **By hand:** cards, split and joined payments, one payment on two months, and a second bounce.

My probes are in `/tmp/rv20-work`, the tried repairs in `/tmp/rv20-work/fix`. Nothing in `src` was changed.

## Dismissed

- **`decide` throws on a refund of a payment whose month is not in the read.** Four times in the random run. It needs a payment whose month has no `CycleState`, and the store always writes one (`CONTRACTS.md:154`). With one there, the email asks as it should.
- **Two bills on one sender:** a payment named by its number still asks, and a past-due email is not kept. X71.
- **A returned payment that was split over two months** reopens one of them in silence. X33.
- **One receipt for two marked months, returned.** The bounce asks, and the bill reads paid meanwhile. X71.
- **A late payer's months read too high.** X64.
- **An unnumbered bounce that fits the mark of an autopay not yet due** asks. X71.
- **A deferred month whose receipt the user has not answered,** then a second email of that payment dated six days later: it can be recorded on the next month. It needs an unanswered card and two dates for one payment.

## What I didn't reach

- `balance.ts` line by line. I relied on the searches already made.
- Two bills on one sender held against a biller's account over months. I only ran them at random and read the code.
- Cards held against an account over many months, weekly bills, and time on long accounts.
- The type check of the tried repairs: they were made on compiled code.

## Residual risk

**Medium** until findings 1 to 3 are repaired, **low to medium** after that. The release blockers in `KNOWN.md` stand apart from this. Single bills with ordinary marks, autopays and returns held up well. What was left lay where a newer amendment meets an older function: A33 with a moved notice, and A32 with the pairing.
