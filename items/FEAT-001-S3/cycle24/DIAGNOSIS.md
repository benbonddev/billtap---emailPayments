# What the last deep search found

**15 of 60,000 drawn histories read too low without a named limit. One shows a defect I would repair now, in three short edits. Two are mistakes of my test. Twelve belong to known defects or a stated limit.** `src` is unchanged; I tried the repair in a copy.

**Old or new.** All 15 read too low in the code before A43 as well. Before A41, 13 did with no named limit; the other two (8778, 15186) had one there. None comes from A43.

| Group | Histories | Belongs to | Repair? |
| --- | --- | --- | --- |
| 1. The bounce's number is lost on a mark | 18936 | A32, not fully built | **Now** |
| 2. My test gave an answer that the card doesn't offer | 5980, 5281 | the test | The test only |
| 3. A receipt taken for an earlier bounced payment, then its own bounce too | 10044, 16482, 16408, 33924 | X42; X69 (c) | No |
| 4. An early mark, a bounce, then the receipt, no number in common | 19660 | X42 | No |
| 5. "Which payment failed?" is open | 8778, 33266, 36058, 37490, 9616 | X71 | No |
| 6. A bounce with its own number ends the wrong mark | 18464 | X69, X71 | No |
| 7. Two marks, each on the wrong month | 15186 | A35's limit | No |

## 1. The bounce's number is lost on a mark: repair

`S1; U(K,Oct4,10000); Rt(Oct13,10000,#Q1); Rc(Oct12,10000,#Q1)`

1. The user marks the payment eight days early.
2. #Q1 comes back. That ends the mark: $100, right.
3. The receipt of #Q1 is read last. **Auto records it: October $0, in silence.**

- **Wrong step:** 3. 03 says that claims with one number are one transfer, and a late receipt never brings a returned one back.
- **Cause:** `entryCorrectionChanges` (`decide.ts`) ends the mark without keeping the bounce's number. A32 says that the first number an email gives for an entry is kept.
- **Dropped in silence:** the number, not an email.
- **Repair, tried:** the failed overlay keeps the number (`decide.ts`). It is read only to find the same number, never as a conflict, since a bounce may bear a reference of its own (`month.ts`). A later confirmation doesn't take it over (`state.ts`). No new field.
- **Result:** the receipt is kept as evidence and October stays at $100. The control, a bounce #R7 and then the late receipt #Q1, stays right. The engine suites and the drawn histories pass on the copy (2,304 tests). Not run there: the short histories, the orders of S-85 and S-86, and the view test.

## 2. My test's answer

BillTap asked "Record this payment?" and my harness answered "the same payment as the mark", which that card doesn't offer. With "record", both histories are right. Earlier X79 counts may hold some of the same.

## 3. A receipt taken for a bounced payment

Weekly, $100: a receipt of Sep 18 with no number, returned Sep 22 (#R3). Paid again the same day: receipt Sep 22, **#Q4**. The next bill shows $0.00 past due. **#Q4 returned Sep 24: the week reads $0, and $100 is owed.**

- **Two emails are dropped in silence:** the receipt (`R9.kept_as_evidence`) and its bounce (`R6.already_ended`). In 33924 the bounce asks.
- **By the text:** within five days, with no conflicting number, it is the same payment, and on one day the return wins (03 "Same payment", "Same day"). The handoff leaves the cause to X42: a receipt kept as evidence stores nothing. The dropped bounce is X69's form (c) in `BUG-003`.
- **No small repair:** asking at the receipt goes against 03's own test.

## 4. No number in common

As group 1, but the bounce has its own number and the receipt none. I tried asking wherever a receipt is dated between a mark and its failure. It breaks the settled C18-10z3 (7), where such a receipt is a new payment. The result depends on arrival order, which is X42.

## 5. "Which payment failed?" is open

BillTap asks and drops nothing. The bill reads paid until the answer.

- **33266, 36058, 37490:** the month was already at $0, so BillTap put the receipt on the next one, and the user marked the right one. An unnumbered return fits both: X71, as ruled in cycle 19.
- **8778:** two unnumbered returns, unanswered when the next bill comes.
- **9616:** the same, and a later mark then pairs with the payment that had come back.

## 6. The wrong mark ended

Payment #Q7 comes back under #R7. Its receipt's number rules #Q7 out, so the only fit is the mark of #Q8, which is ended. Later #Q8 really comes back and is dropped as already ended. A32 accepts this.

## 7. Two wrong marks

Two payments in a row are each marked one week too early. One mark pairs with the other's payment. No email is dropped.

## What I would do

1. Repair group 1, with a row for it, the control, and wrong repairs: the number not kept; read as a conflict; taken over by a confirmation.
2. Correct the test's answer, name groups 3 to 7 in the search, and count X79 again.
3. Run the deep search again.

**My fault:** none of my patterns matched "three payments and a $0.00", so those two tests never ran.
