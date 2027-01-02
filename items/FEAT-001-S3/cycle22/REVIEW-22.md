# Outer cycle 22: the repair of F1 to F3, and what it touches

**Verdict: not clear. One P1 is left.** The repair itself does what A41, A42 and A39 say: my four histories are right, and the 13 rows of S-89 agree with the specs, but for the reason given in 89-12. What is left is beside it. Where a biller gives a payment a new number when it posts, BillTap can record the "posted" email as the **next** cycle's payment, in silence. That was so before the repair and I missed it last time. A41 made it reach one more kind of account. About ten lines close it.

I would repair G1 now and nothing else.

---

### [P1] G1. One payment, two numbers: the "posted" email pays the next cycle

**Class: defect. Confidence: high.** Already there in cycle 21's code; for one order of mark and receipt it is a regression of A41.

**A weekly bill of $100, paid on its day, each payment told twice:**

| Day | Email | BillTap shows | Right |
| --- | --- | --- | --- |
| Oct 5 | "Received", $100, #Q1 | Week of Oct 5: $0 | the same |
| Oct 8 | "Posted", $100, **#R1** | **Week of Oct 12: $0, paid** (`R9.auto`, silent) | Week of Oct 12: $100. Ask: the same payment, or a second one? |
| Oct 12 | "Received", $100, #Q2 | Asks: the same payment, or a second one? | Week of Oct 12: $0 |
| Oct 15 | "Posted", $100, **#R2** | **Week of Oct 19: $0, paid** | $100, ask |

So every week reads paid before it is paid. If the user then doesn't pay, no reminder comes.

**A monthly bill, paid late:** `m=P(M,Sep5,10000); S(K,Oct1,10000,pd 0); u=U(K,Oct28,10000); Rc(Oct28,10000,#Q1); S(N,Nov1,10000,pd 0); Rc(Nov2,10000,#R1)`. November reads $0, paid. Right: $100, and the question.

**What the repair changed.** With the mark entered *after* receipt #Q1, the old code asked at the posted email. Now it records it on the next cycle too: `Rc(2026-10-05,10000,#Q1); u=U(A,2026-10-05,10000); Rc(2026-10-08,10000,#R1)`.

**Right by:**
- 03:34: "A new confirmation number alone doesn't prove a new transfer", since some billers issue a new one when a payment posts.
- 05 SEQ-19: ask, "never Auto".
- 03 "Possible match": ask when it could belong to more than one payment.

A41's heading ("two different confirmation numbers never are" one transfer) goes further than 03 does. A conflict of numbers means that the receipt doesn't *attach by itself*. It doesn't prove a second payment. Row 89-12 rests on the same reading ("The numbers say it is a second payment"); its result, a question, is right.

**Cause.** Within one cycle `heldPayment` asks. Across cycles, `laterCycle` (A29 (4), A42) asks only for a receipt that passed the same-payment test, and another number fails that test. `marksElsewhere` (A38) leaves out marks that are confirmed, paired or of another number. Then `resolveReceived` places the receipt on the next open cycle as new, and it is recorded.

**How likely.** It needs a biller that sends two emails with two numbers for one payment, the second dated in the next cycle's window. The spec names such billers as real. Among those, in drawn accounts where nothing goes wrong:

| Accounts at such a biller | Read a cycle paid that was owed, at some time |
| --- | --- |
| Weekly, paid on time | 90 of 92 |
| Every two weeks, paid on time | 46 of 69 |
| Monthly, one payment in five made late | 34 of 149 |
| Monthly, paid on time | 0 of 57 |

It is P1 because, for those weekly bills, it is the ordinary course and it is silent. For on-time monthly bills it doesn't arise.

**Smallest repair.** Before a receipt is recorded as new on one cycle, look at the older cycles for a standing payment, by email or the user's, of the same amount and dated up to five days before it, whatever its number. If there is one, ask the question that A29 (4) asks. No new field and no new question.

**As tried** in a copy (`/tmp/rv22-work/patched`, `owner.ts` only):
- The histories above ask, and week two is then paid by its own receipt.
- In the four settings above, 0, 3, 0 and 0 accounts are left. I did not trace the 3.
- 29 engine suites pass (1,343 tests, S-89 and the drawn mail histories among them), so no expected result in them moves. I did not run the short-history search or the store suite on it.
- **Cost:** none for on-time monthly bills. On weekly bills with numbered receipts, about one more question in six weeks, where two real payments lie within five days. If that is too many, it can be limited to what the spec needs, but not to silence.
- It does not change "Which month?", which a posted email still gets where two later cycles are open. There "None of these" is the right tap.

---

### [P3] G2. The question of A38 can name the wrong mark

**Class: usability. Confidence: high.** `S(K,Oct1,10000,pd 10000); u=U(M,Oct6,10000); v=U(K,Oct8,10000); Rc(Oct14,10000)`. The receipt may be either mark's, and October's is the nearer. The card names September's alone. The figures stay right. Rare: both months marked, no receipt for either, and one receipt six to ten days later. Not now.

---

## The repair, point by point

- **One answer to "do the numbers conflict?"** Yes. `numbersConflict` with `entryNumbers` is read in the month's pairing, for a receipt, a notice, an autopay's mark, A35 and A38. Between two email payments the same test stays in `conflictingNumber`. What differs is what follows from a conflict: G1.
- **Needless questions.** None new in ordinary accounts with autopay and its own numbers, or with marks. At a biller that renumbers, a payment that is also marked now asks where the old code was silent, about one more question in four months. That is SEQ-19's own rule.
- **Anything right that became wrong?** Only G1's mark-after-receipt case. Every other account I opened that reads lower than before was waiting for an answer to "which payment didn't go through?" (X71), or was a bounce whose number is on no record (X79, X69). Some are now correct about the payment count and therefore have two payments to choose from, where the old code had lost one.
- **Gains.** With each return naming its payment, the accounts that read too low went from 3 to 0 of 533 (monthly) and from 12 to 2 of 288 (halves). The 2 are X71.
- **F3** is right, and asks less: balance questions on drawn cards tracked by the minimum fell by about a third.
- **S6 must link on "the same payment",** as KNOWN.md says. Without it a mark and its email payment with two numbers would count twice. The test harness does it; the engine can't.

## What I had not reached

| Part | Run | Result |
| --- | --- | --- |
| Two bills on one sender, each against its own account, three months: with suffixes, with none, mixed; same and different amounts | about 1,250 accounts, with the user answering | No wrong bill paid, no replay difference. Two read low, both after unnumbered returns that fit two payments (X71). Without a suffix every receipt asks which bill, as 03 has it |
| Quarterly, half-yearly, annual | about 2,000 accounts | None low where the return names its payment; quarterly ones with unnumbered returns low only by X71. No question at all in ordinary half-yearly and annual ones |
| A38 beyond its rows: both answers, a bounce before the answer, deferral, halves, a late October | 10 histories | Right, but for G2's wording |
| Random emails and acts on the new code | 1,500 histories | No throw, no replay, order or view difference |

The new code's own suites for S-88, S-89 and the drawn histories pass (115 tests).

## Known, and not counted

- A bounce with no number that fits two payments asks, and the bill reads paid meanwhile: X71.
- A second number that the user called "the same payment" is not kept, so a bounce that names it is matched by amount: X69, X79.
- Two real payments of one amount within five days ask more than before. That follows from the rule.

## Residual risk

**Overall: medium until G1 is repaired, low after.** After it I know of no silent "paid" outside the known list. My accounts use equal amounts throughout, which is the hard case. Still untested: bills whose amount changes each cycle at a biller that renumbers. There the amounts differ, so G1 should not arise.
