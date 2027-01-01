# S-87: expected results, worked by hand, and a check of rules A32 to A36

Worked from the texts in `rules/` only. No engine was run and no code was read. Amounts are cents.

- Each cell gives what M, K and N owe. `0..10000` means two figures: `atLeastCents` 0, `remainingCents` 10000, not settled, reminder on.
- "as F" means the same three figures for V. On V, N's 10000 without a bill is BillTap's estimate.
- "Balance card" is C12's question (`balance_check`): what does the biller show for that month? Nothing due, enter the balance, or check later.
- **LOW** means the higher figure is under what is owed although an email or the user said so.

| Row | F (M / K / N) | V (M / K / N) | Asks | Note |
| --- | --- | --- | --- | --- |
| **A33** | | | | |
| 87-01 | 0 / 0..10000 / 10000 | as F | Yes: balance card, K | Autopay ended, the mark stands. K counts one (the mark) in the lower figure, none in the higher. Last email: reopens; event `payment_failed`, high |
| 87-02 | 0 / 0..10000 / 10000 | as F | Yes: balance card, K, raised by the mark | Same figures as 87-01. The failure, the last email, alerted on an open K at 10000. The mark raises the card and no event |
| 87-03 | 0 / 0..10000 / 10000 | as F | Yes: balance card, K | Marked on the day it failed, which is "not after". As 87-01 |
| 87-04 | 0 / 0 / 10000 | as F | No | Marked the day after the failure: a payment of its own. K counts one. The failure had alerted |
| 87-05 | 0 / 0 / 10000 | as F | No | Autopay cancelled, the mark counts. Last email: Correct, `payment_corrected`, medium ("the bill stays paid"). **LOW if the mark was the autopay itself**; see part two, A33 |
| 87-06 | 0 / 0 / 10000 | as F | No: K's card is withdrawn | N's $0.00 past due settles K as of Nov 1. Last email: recorded as N's bill |
| 87-07 | 0 / 10000 / 10000 | as F | No: K's card is withdrawn | K is settled at its higher figure. The mark stays in history, already in that balance. Last email: N's bill, and an alert for K without a new event |
| 87-08 | 0 / 0 / 10000 | as F | No | The receipt confirms the autopay. Autopay and mark count as one. Silent `payment_confirmed` |
| 87-09 | 0 / 10000 / 10000 | as F | No | The one payment came back, and the mark with it. K counts none. Last email: reopens, high. A33's wording leaves room for 0..10000; see workings |
| 87-10 | 0 / 0..10000 / 10000 | as F | Yes: balance card, K. Not "which payment?" | The failure fits both, and they count as one. Then as 87-01 |
| **A32** | | | | |
| 87-11 | 0 / 0 / 10000 | as F | No | The second receipt is about the same mark: kept as evidence. K counts one, N none |
| 87-12 | 0 / 20000 / 10000 | as F | Yes: "Paid $100 of $200?" (`partial`) | #Q1 ended the mark without an amount. The #Q2 receipt is new and below what is owed, so it waits for the user. K counts none yet; 10000 once recorded |
| 87-13 | 0 / 10000 / 10000 | as F | No | The number ends the mark, though the mark is dated a day after the return. Last email: reopens, high. K counts none |
| 87-14 | 0 / 10000 / 10000 | as F | No | #Q2 ends the second mark only. K counts one (Oct 5). Last email: reopens, high |
| 87-15 | 0 / 10000 / 10000 | as F | Yes: the same payment, or a second one? | #Q2 is not the payment of #Q1. K counts one until the answer; 0 if it is a second one. Card kind not settled |
| 87-16 | 0 / 10000 / 10000 | as F | Yes: is this a new payment? (`receipt_after_return`) | #Q1 dated after its failure. K counts none until the answer |
| **A34** | | | | |
| 87-21 | 0 / 10000 / 10000 | as F | No | The bill is N's, the past-due amount K's. Last email: N's bill, and an alert for K. No payments |
| 87-22 | 0 / 0 / 10000 | as F | No | The $0.00 is K's and agrees with K's own payment. K counts one |
| 87-23 | – | 0 / 10000 / 0 | No | The bill of 3000 is N's and the mark pays it. K keeps its 10000. N counts one. The sum is right, the split is not; see workings |
| 87-24 | – | 0 / 10000 / 0 | No | N closes as nothing due. K owes 10000 as of Nov 1, with an alert |
| 87-25 | 0 / 10000 / 10000 | as F | No | The notice is about K, not M. Alert. M stays paid |
| 87-26 | 0 / 10000 / 10000 | as F | Yes: which month, K or N? (`two_cycles`) | Both windows are open on Nov 2, and a receipt on a deferred month asks anyway. Nothing recorded yet |
| 87-27 | 0 / 10000 / 10000 | as F | No | As 87-21. The deferral moves no figure |
| **A35** | | | | |
| 87-31 | 0 / 0..10000 / 10000 | as F | Yes: balance card, K | The receipt is recorded on K, the mark stands on M. Each month counts one. K already asks after the receipt (rule 14), so the mark adds no second card |
| 87-32 | 0 / 10000 / 10000 | as F | Yes: the same payment, or a second one? (`another_payment_email`) | The receipt fits M's mark and K's open window. M counts one, K none until the answer |
| 87-33 | 0 / 0 / 10000 | as F | No: K's card is withdrawn | N's $0.00 past due settles K. M and K count one each |
| 87-34 | 0 / 10000 / 10000 | as F | No: K's card is withdrawn | K is settled at its higher figure: it was one payment, and it paid M |
| 87-35 | 0 / 0 / 10000 | as F | No | 13 days apart: two payments. M and K count one each. The receipt is recorded |
| 87-36 | 0 / 10000 / 10000 | as F | Yes: the same payment, or a second one? | The fifth day still counts, and Oct 3 is in K's window. M counts one, K none. If "second": K 0, with no further question |
| 87-37 | 0 / 0..10000 / 10000 | as F | Yes: balance card, K, raised by the mark | The receipt stands on M, the mark on K. The later month is the one in doubt |
| **A36** | | | | |
| 87-41 | 0 / 10000 / 10000 | as F | No | The payment that ended Oct 8 is out. The return ends the one of Oct 14. Last email: reopens, high. K counts none |
| 87-42 | 0 / 0 / 10000 | as F | No | The payment of Oct 14 is later than the claim. The email repeats the first return: kept as evidence. K counts one |
| 87-43 | 0 / 10000 / 10000 | as F | Yes, from the receipt of Oct 10: is this a new payment? | That receipt is never recorded by itself. The last return then fits only the ended payment: kept as evidence, **in silence, which it should not be**; see workings |
| 87-44 | 0 / 10000 / 10000 | as F | No | As 87-41 with marks. Both end. Last email: reopens, high |

34 rows. LOW: 87-05, under the condition stated. 87-43 turns LOW if the user then taps Record.

## Workings

**Common to all rows.** S1 is K's own statement of Oct 1, so K's window opens Oct 1. N's window opens Oct 25, or later if K was paid later. M's payment of Sep 5 can be matched to a return only until Oct 1, when the next window opens. So no return in these rows fits it, and an amount alone never points at M.

### A33
- **87-01, 87-02, 87-03, 87-10.** Oct 12 is the scheduled day and not after Oct 13. With the mark 10000 − 10000 = 0. Without it 10000. *Biller:* 10000 if the mark was the autopay, 0 if it was another payment. Both are covered.
- **87-04.** Oct 14 is after Oct 13, so 10000 − 10000 = 0. The user had been alerted before marking.
- **87-05.** "As built": a cancelled payment never went out and the mark covers K. *Biller:* 0 if the user paid by hand on Oct 12. 10000 if the user marked the autopay on its own day without knowing that it had been cancelled. BillTap states 0 as certain.
- **87-06.** The failure of Oct 13 is before Nov 1, so it is in the $0.00 (03:161). K 0. Nothing is recorded on N, so nothing can have left it: N 10000.
- **87-07.** K's balance is 10000 as of Nov 1. The mark is older and is not taken off again. For the event I followed the handoff, which ranks above 03: a question settled at its higher figure raises none.
- **87-08.** Schedule ID and transaction number never conflict (03). The autopay becomes an accepted payment and pairs with the mark: one.
- **87-09.** After 87-08 the month counts one payment, and the return names it. The notes' A4 ends the paired entry with it. A32 gives the same for a plain receipt and mark. A33 also says "fails *or is returned* ... $0 or $100". I read that as an autopay that no receipt has confirmed. The higher figure is 10000 either way.

### A32
- **87-11.** Without the number, the receipt of Oct 26 is six days from the mark and inside N's window, and N would read paid.
- **87-12.** 20000 − 10000, then + 10000 on the return. The #Q2 receipt has another number, and is seven days from the mark. *Biller:* 10000 after the Oct 12 payment. BillTap shows 20000 while it asks.
- **87-13.** *Biller:* 10000 if the mark was the Oct 5 payment recorded late. 0 if the user paid again on Oct 8. See part two.
- **87-14.** 20000 − 10000 = 10000.
- **87-15.** *Biller:* 10000 if #Q2 is a "posted" notice, 0 if it is a second payment. *Not settled:* the card. The notes give `receipt_differs` for a month that holds the user's entry, but "Update your $100 entry?" makes no sense for an equal amount. 03's question fits: the same payment, or a second one?
- **87-16.** Oct 9 is after the failure of Oct 7.

### A34
- **87-21, 87-27.** By the biller's dates (K Oct 15, N Nov 15) a bill of Nov 1 is N's, and what is past due is K's. *Biller:* 20000 in all.
- **87-22.** K's own payment explains its $0.00.
- **87-23.** N: 3000 − 3000 = 0. K: nothing speaks of it, 10000. *Biller:* oldest first gives K 7000 and N 3000. The sum, 10000, is the same, and K's reminder is on. This is the handoff's stated limit "Which of two months owes it", so I have not marked it LOW.
- **87-24.** N's own $0.00 closes N. No month was overpaid, so nothing can have been carried in.
- **87-25.** The latest month due before Nov 1 by the biller's dates is K. By the date in force it would have been M, which is paid.
- **87-26.** *Biller:* K is paid. BillTap shows both months as owing until the one tap.

### A35
S1 says $0.00 past due, so M is closed as settled per statement before the first event of these rows. Only 87-36 and 87-37 have something read before S1.
- **87-31.** Receipt: K is the only open month whose window has opened, so it is recorded there. M's 10000 fell to 0 with no payment of its own, and the receipt has the statement's very day: rule 14 gives K 0 or 10000. The mark on M would then explain M's fall and make K a certain 0. A35 keeps the question.
- **87-32.** Equal amount, same day as M's mark, but the date is already in K's window: it asks (notes A29 (4)).
- **87-33, 87-34.** Nov 1 is the newer figure. Nothing is recorded on N.
- **87-35.** The receipt of Oct 3 is after K's statement and equals it, so it pays it.
- **87-36.** Sep 28 to Oct 3 is five days. The first receipt confirms the mark: K's window would open only on Sep 29 then.
- **87-37.** M's fall is explained by its own receipt, so only A35 raises K's question.

### A36
- **87-41, 87-44.** Oct 8 is ten days before Oct 18. One standing payment is left.
- **87-42.** A return never fits a payment dated after it.
- **87-43.** Oct 10 is five days from Oct 5 and after the failure of Oct 8, so the receipt asks. Until the answer BillTap holds one payment, which ended Oct 8, and the return of Oct 12 is tied to it. *Biller:* 10000, and K says 10000.
  - *If the user then taps Record,* K reads 0 and 10000 is owed: **LOW**. The return of Oct 12 was tied to a payment, so it is not among the reported failures that the answer is checked against. *Not settled:* nothing I was given says that Record looks at it.
  - *If Record comes before the last return,* both payments fit, since Oct 8 is four days before Oct 12. BillTap asks which payment failed, and K reads 0 until the answer: **LOW** meanwhile. That is the known defect X71.

### Not settled
1. 87-15: which card.
2. 87-43: what Record does with the return already read.
3. 87-09: A33's words allow a second reading. I give 10000.

## Part two: are the rules right?

**In short.** A36 is good. A32 is good, with one sentence to add. A33, A34 and A35 each have the right idea and leave one gap through which a month can read paid while money is owed. Each gap closes with one sentence. None of the five contradicts an owner's ruling.

### A32. Good; add one sentence
- **Gap, a false "paid" while it asks.** Mark of Oct 5, receipt #Q1. The bounce email carries a reference of its own: "returned, $100, #R7". Today it fits the mark by amount and date, and K reopens at 10000. Under A32 the numbers conflict, so it fits nothing: BillTap asks which payment, and K reads 0 until the answer (X71). That is worse than today. *Add:* for a failure or return, a number that no record carries does not rule the entry out.
- **Too high, as certain.** In 87-13 the user may have paid again on Oct 8 after the bounce of Oct 7. K says 10000 and 0 is owed. Read the return before the receipt, and K reads 0 with a question instead. It needs emails read late, and it errs the safe way. Better: a mark dated after the return asks, 0 or 10000.
- **A question some accounts get monthly.** Where a biller sends "received" and "posted" with two references, a user who marks by hand is now asked each month. 03 wants that question (SEQ-19), so there is no contradiction.
- **Clear enough?** Nearly. Say what happens when the first receipt had no number and a later one has.

### A33. Right idea, but the dates are too narrow
- **Silent in effect, and likely: marked on the day of the notice.** Notice of Oct 5 for Oct 12, and the user marks K that day. The autopay fails on Oct 13. The mark is seven days from the scheduled day, so it counts as another payment: K 0, "the bill stays paid".
- **Also likely: marked before hearing of the failure.** It failed on Oct 13, the user marks on Oct 14, the email is sent on Oct 15. K 0.
- **Repair for both:** the mark may be the autopay when it is dated from the day the notice was sent (or five days before the scheduled day, if earlier) to the day the failure email was sent. Both days are already kept. 87-04 stays 0 if its failure email was sent on Oct 13. The question comes only after a failed autopay, so it is rare.
- **Cancellation (87-05).** The reason given for a failure, "BillTap can't know", holds here too, most of all for a mark on the scheduled day. When the biller cancels the autopay, K reads paid and nothing was paid. I would ask here as well.
- **Reading order.** If the mark is read before the notice, the notice is kept as evidence and no scheduled payment exists (notes A18). "Autopay #S1 failed" without an amount then fits nothing: BillTap asks which payment, and K reads 0. The mark should keep the schedule ID as it keeps the number in A32.
- **Against rule 10.** Rule 10 says "before its return", A33 "not after the day". For a mark of that very day the two differ. A33's is the safer.
- **Clear enough?** Not for 87-09. Say that once a receipt has confirmed the autopay, a return ends the mark with it.

### A34. Right, with one silent "paid"
- **Gap.** The user defers K because the biller agreed to wait until Nov 3. The bill of Nov 1 says 10000 and $0.00 past due, since K is not late. Under A34 that closes K: 0, in silence, and 10000 is owed. By the date in force K would have stayed open. The user has just said that K is not paid yet. *Add:* a $0.00 past due does not close a deferred month that has no payment; BillTap asks. No row has this history.
- **Otherwise** it repairs real wrong figures (87-21, 87-23, 87-25) and adds no questions.
- **Against the specs:** no conflict, if "due date" in 03 and CYC-29/30 is read as the biller's.
- **Clear enough?** Two points are open. (1) Rules 13 and 14 use "its due date" and "a due date the user moved": which date now? (2) With K deferred past N's due date, which month is "the previous one" when N's window is worked out?

### A35. Right, but it stops at the payment's return
- **Gap, a silent "paid".** 87-31, and then the payment bounces on Oct 6 by its number. K goes to 10000. M keeps its mark and reads 0. If it was one transfer, M is owed again too: 20000 in all, and BillTap says 10000. Rule B (X68) does not catch it, because M's own mark explains M's $0.00. *Add:* when that payment comes back, the older month is read with its mark and without it.
- **Needless questions.** Someone who pays a late month by hand and the next by autopay within five days is asked once, until the next bill. That is fair. On a weekly bill five days reaches the next week's payment, so a user who marks by hand with few receipts could be asked often. Worth counting in the search before release.
- **Against the rulings:** none. It follows D-018.
- **Clear enough?** Say that "no email of its own month pairs with" includes a receipt that confirmed the mark. Such a receipt leaves no email payment of its own, and 87-36 depends on it.

### A36. Good
- It is closer to 03 than today's behavior: 03 asks for exactly one *accepted* payment, and an ended one is not accepted.
- **Its cost, too high and never paid.** Returned Oct 8, paid again Oct 14, and a second letter about the first bounce, with no date of its own, sent Oct 16. A36 ends the good payment: K 10000, and 0 is owed. Failed is final, so the user has to record it again. To ask instead would leave K at 0 meanwhile in the histories where the second bounce is real, so I would keep the rule and state this as a limit.
- **It amends the handoff.** C10d says that an unnumbered return that fits payments "live or ended" asks. Record the exception there.
- **Beside it, not caused by it:** the silent return in 87-43. A return that fits only an ended payment, while a receipt question is open, should be kept for that answer.

## Input defects

1. **87-43** does not reach A36's five-day case as listed, since the second receipt waits for the user. Add "recorded by the user" before the last return, as a second form.
2. **87-36** and **87-32** stop at a receipt question before A35 applies. Add the answer "a second one" to each.
3. **A35's heading** says that M is not paid, but S1's $0.00 past due closes M before the rows begin. Say whether that is meant. I worked it as written.
4. **K's bill of 20000** has no date or past-due line. I took `S(K,Oct1,20000,pd 0)`.
5. **87-02, 87-04, 87-23, 87-27, 87-31, 87-35, 87-37** end with a user's step, so "the last email" is an earlier event. I gave the outcome of the last email, and the question as it stands at the end.
6. **87-27** assumes that K keeps its key when its due date moves. Keys are written as bill and due date (`FIXTURES-A.md`), and the file A34 cites for this (`M-2.md`) is not in the folder.
7. **Not in the folder:** `REVIEW-19.md`, S-82 (22) and S-71 I, which the dispositions cite. No row tests A36's last sentence, on a payment that never went out.
8. **Rows worth adding,** from part two: a mark on the notice's day, then the failure; a mark of Oct 14 with the failure email sent Oct 15; a cancellation dated after the mark; the mark read before the notice; `Df(K,Nov3), S(N,Nov1,10000,pd 0)` with nothing paid; 87-31 and then a numbered return; a return with its own number on a confirmed mark.
