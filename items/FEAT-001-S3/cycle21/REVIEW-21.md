# Risk review: FEAT-001-S3, the decision engine (outer cycle 21)

**Verdict: not clear. Two P2 defects are left, no P0 or P1.** Both sit where a receipt is matched to a payment (`owner.ts`, `month.ts`), not in the balance rules. F1 is the false "paid" half of X79, which KNOWN.md describes as erring only to owing or asking. One small repair in three places closes both; I tried it in a copy and no test that I ran moved. Three P3 follow. I would repair F1 and F2 now and nothing else.

**Change intent:** decide from a biller's emails whether a month is paid, returned, owed or a question.
**Files read in full:** every file of `src/engine/*.ts`. Of `src/records/` only the fields the engine added; `src/app/types.ts` only through the view test.
**Findings:** 2 × P2, 3 × P3.

In the histories below: fixed $100 a month, due on the 15th, K = October, each started with `m=P(M,Sep5,10000); S(K,Oct1,10000,pd 0)`. The notation is that of `balanceRows.ts`. All ran on the real `decide` and `applyChanges`; `combinedOf` gave the figures.

---

### [P2] F1. A payment's number is not read where the user's mark holds that payment: a second payment is swallowed, and its bounce is dropped

**Class: defect. Confidence: high.** X79, but worse than it says: it can read paid.

**(a) Reads paid while a verified email names the payment as returned**

| Day | What happens | October shows | Right |
| --- | --- | --- | --- |
| Oct 5 | Receipt #Q1, $100 | $0 | $0 |
| Oct 5 | The user marks it | $0 | $0 |
| Oct 9 | Receipt **#Q2**, $100 (paid again) | $0, silent: `R9.user_payment`, taken for the mark of #Q1 | Ask: same payment, or a second one? |
| Oct 10 | #Q1 returned | $100, alert | $0, or $100 until the question is answered |
| Oct 9 | The user marks the second payment (entered now) | $0 | $0 |
| Oct 16 | **#Q2 returned** | **$0, no alert: `R6.already_ended`** | **$100, alert** |

**(b) A retry's receipt is ignored.** Receipt #Q1 and then a mark, both of Oct 7. #Q1 is returned Oct 12, and the user pays again that day: receipt #Q2. BillTap answers `R9.kept_as_evidence`, in silence, and October stays at $100 although the biller confirmed the payment. With no mark, or with the mark entered *before* receipt #Q1, the same emails record #Q2 and October is $0. So the outcome depends on the reading order.

**(c) Two halves that both bounce, mark entered first.** $50 marked and confirmed (#Q1, Oct 5). Receipt #Q2 for $50 of Oct 8 is recorded as a second payment, and marked too. #Q2 is returned, then #Q1: October shows $50, and $100 is owed. A user who pays the $50 shown would then see it as paid.

**Right by:** 03 "Same payment" ("no conflicting confirmation number"); 03 "A failure tied to a payment" (a later receipt is tied by amount and date only "with no conflicting one"); 05 SEQ-19 (a new reference asks, "never Auto"); A32, second bullet; 03:21 (arrival order).

**Cause.** One question, "may this be the same transfer?", is answered by two rules. Between two email payments the number decides (`conflictingNumber`). For the user's entry:
- `otherNumber` (`owner.ts:431`) reads only a number kept on the entry's overlay. Where the receipt was read first and the mark pairs with it afterwards, the number is on the email payment, and nobody looks there.
- `heldByBilltap` (`month.ts:592`) pairs by amount and date and reads no number. In (c) payment #Q2 is paired with the mark that #Q1 had confirmed, so #Q2's return ends the wrong mark, and #Q1's own return then finds an entry "already ended".

**How likely.** (b) needs a mark entered after its receipt was read, a bounce, and a retry within five days of the first payment, dated no later than the bounce. That is uncommon but ordinary. (a) and (c) need two bounces in a short time, as when an account is empty. Weekly bills meet it more often: 8 of about 730 drawn weekly histories with marks and frequent bounces read too low, and the ones I opened were of this kind.

**Smallest repair.** `otherNumber` also reads the number of an email payment linked to the entry or paired with it. `recordedFacts` adds to the existing `notLinkableTo` each email payment whose number conflicts with the entry's. No new field and no new kind of change.

---

### [P2] F2. With two or more later months open, a second receipt is taken for the first payment, in silence

**Class: defect. Confidence: high.**

| Day | What happens | BillTap shows | Right |
| --- | --- | --- | --- |
| Oct 1 | October's bill: $100, and $100 past due for September | M $100, K $100 | the same |
| Oct 22 | Receipt, $100, no number. "Which month?": September | M $0, K $100 | the same |
| Oct 27 | Another receipt, $100, no number (October paid) | K $100, silent: `R9.same_payment` on September | Ask |

The same two receipts dated Oct 20 and Oct 24, when November's window is not open yet, do ask (`another_payment_email`).

**Right by:** A29 (4); 03 "Possible match" ("Ask when it could belong to more than one payment").

**Cause.** `laterCycle` (`owner.ts:312`) finds the later open month that could own the receipt, but returns nothing where `assignReceipt` names several (`placed.cycles !== undefined`, line 315). The more months are open, the less it asks.

**Impact.** A payment that BillTap read is lost without a trace. The month stays owing and its reminder stays on, so a user could pay twice. I found no false "paid" from it.

**How likely.** Someone two months behind who catches up with two payments within five days, at a biller whose receipts print no number. The same path is used for the user's marks.

**Smallest repair.** Look for the later month among `placed.cycles` as well.

---

### The repair, as tried

About 20 lines in a copy (`/tmp/rv21-work/patched`): `otherNumber` and `laterCycle` in `owner.ts`, and the exclusion in `recordedFacts` in `month.ts`.

- Histories (a), (b), (c) and F2 come out right. In (a) the receipt of Oct 9 now asks (`receipt_differs`).
- With the two `owner.ts` changes, 33 engine suites passed (3,281 tests). With all three, 28 passed (1,304 tests, the drawn mail histories among them). Type-check is clean. So no expected result in them moves.
- Not run to the end on the repaired copy: the deep short-history search and the store suite.
- Ordinary accounts get no new question. An account that pays two equal halves five days apart gets about one and a half more in five months. Those are the halves that were swallowed before.

---

### [P3] F3. "Minimum $40.00, amount due $0.00" in one email asks, on a card tracked by its minimum

**Class: usability. Confidence: high.** Statement Oct 1, minimum $40. Receipt $40, Oct 5. Reminder Oct 12: "minimum $40.00, amount due $0.00". October: $0 or $40, with the high-priority balance card. The same reminder without the minimum leaves $0. A39, second form, says that "any $0.00 of the three settles"; `statementAmount` (`relate.ts:212`) reads the $0.00 only where the email gives no minimum. It errs to asking. One line, at the next change of that function; not now.

### [P3] F4. On a weekly bill, this week's mark asks because of last week's receipt

**Class: usability. Confidence: high.** Weekly $100. The receipt of Oct 13 pays week B, and the user marks week C on Oct 18: week C shows $0 or $100. It goes when week C's own receipt comes. A35 uses five days whatever the cycle, while A38 leaves weekly bills out because "last week's mark is always near". About once in 30 weeks for a user who marks some weeks and gets receipts for all. Not now: it belongs with FEAT-006.

### [P3] F5. A mere reminder undoes "That was the whole bill", with a high alert

**Class: usability. Confidence: high on the behavior, medium on whether it is wrong.** $100 stated, $90 paid Oct 5, "That was the whole bill". "$100.00 due Oct 15", sent Oct 12: October shows $10, and `payment_reopened`, high. C12 rule 2 says that such an email "settles nothing"; 03:108 lets "a later verified statement" change a settled amount, and the biller does still ask for $100. Safe as it is. Worth a ruling on the event's priority, no repair now.

---

## What I ran

| Probe | Size | Result |
| --- | --- | --- |
| Ordinary monthly accounts: fixed, varying, cards by balance and by minimum, autopay, marks, late, split, reminders | 21 habits × 60 accounts × 5 months | No false figure, no alert, no balance question. Only the specs' own questions |
| Cards over four months against a card account: partial payers, missed minimums, returns, reminders, marks | 1,200 | Three read low, each a same-day timing effect of my probe. No throw |
| Weekly and two-weekly, ordinary | 18 habits × 300 | All end at $0. F4, and the known "Which month?" |
| Weekly, two-weekly, monthly with returns, against the biller's account | about 300 per setting | Monthly: none low. Weekly: F1 |
| One email read late, all receipts numbered | 2,400 orders | Too low only by F1, or while a "which payment failed" question is open (X71) |
| Longer run in reading order, on the copy with the `owner.ts` repair | 5 settings, up to 100 s each | Two low: F1 (c), and one double bounce with a mark on another month than BillTap's, where a receipt was taken for an older, unconfirmed mark (the emails can't tell) |
| Random emails and acts: deferred, canceled, replaced, reconciled, two bills | 3,000 | No throw. Every decision stored, read back and replayed the same. On a quarter of them each: supply order changes nothing, and view and engine agree |
| One email with several claims, against the same claims apart | 12 pairs | The same, but where 03's deciding order corrects first, as meant |

## Dismissed

- **A return read before its receipt, with the user's mark there,** asks which payment failed and reads paid meanwhile: X71, X42.
- **A receipt dated before a month that a bill closed without a payment** is offered as an early payment of the next month: A20 (3).
- **A weekly autopay notice within five days of last week's mark** is taken for that mark, and its failure then ends it: A18 and A29 (4), too high only.
- **A card that carries a balance shows each month's statement beside the last one's rest:** X64's kind, too high.
- **Two halves with no number, within five days, count once:** 03's own test.
- **A two-weekly bill whose mark is six to ten days older than the receipt** doesn't ask: A38, decided.
- **A40, and A37 within the five days:** I found nothing beyond the rows and stated limits.

## Test gaps

- No row has a mark entered *after* its receipt was read, followed by a second receipt with another number (F1 a, b).
- No row has an unnumbered second receipt while two later months are open (F2).
- The drawn mail histories rarely draw two payments within five days with both bounced. Weekly bills are not drawn.

## Not reached

- Two bills on one sender: only inside the random runs (one in seven), not against an account of their own.
- A38 beyond its rows; quarterly and annual bills; `src/records/` and `src/app/types.ts` as files of their own.
- Time for one email on long accounts.
- `balance.ts` was read line by line and only probed through the whole engine. I found no fault in it.

## Residual risk

**Overall: low to medium.** With F1 and F2 repaired I know of no wrong "paid" outside the known list. What is left gathers around equal payments close together, where the emails often can't tell them apart, and there asking is the right answer.
