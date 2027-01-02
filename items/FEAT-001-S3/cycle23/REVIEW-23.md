# Outer cycle 23: A43, the repair of G1

**Verdict: clear. I found nothing above P3 in this change or in what it touches.** G1 is closed, no drawn account reads lower than with the code of cycle 22, and no real second payment is lost: it asks, and the month stays owing until the answer. Four P3s follow; I would repair none now.

## What the change does to my accounts

At a biller that renumbers, nothing else going wrong: accounts that at some time read a cycle paid that was owed.

| Accounts | Cycle 22 | Now |
| --- | --- | --- |
| Weekly, paid on time | 193 of 201 | 0 |
| Weekly with a bill each week, no marks | 40 of 40 | 0 |
| Every two weeks | 59 of 88 | 0 |
| Monthly, one payment in five late | 37 of 160 | 0 |
| Monthly by autopay, one in five late | 21 of 91 | 0 |

**Did anything become wrong?** Over about 7,400 accounts with returns, halves, marks and autopay, none reads too low by more than it did. Of 709 accounts at such a biller *with* returns, 199 read low before and 23 now. Twenty of the 23 had come to the question "which payment didn't go through?" (X71). One is H1, two are the kinds of X69 and X79.

**Needless questions.** None new on monthly bills paid on time. On weekly bills about one more in six to eight weeks, as accepted.

**The rest of what you asked**
- *S-90:* the rows agree with 03:34, "Possible match" and SEQ-19.
- *The other reading order:* right, but for H1.
- *"The same payment":* nothing is counted; the next cycle's own receipt pays it.
- *"A second one":* counted once; it reopens alone when it comes back.
- *A payment that came back* is no longer a standing one, so a retry is not held against it.
- *Two bills on one sender* (1,182 accounts): three low, all with unnumbered returns, as last time (X71).
- 1,200 random histories: no throw, no replay, order or view difference. 21 suites pass on the new code (1,437 tests). Not run: other suites, the deep search.

## P3

**H1. The posted email read first, then the mark, then the first email.** *Class: unsupported, rare.* September is paid Sep 30. `S(M,Sep1,10000,pd 0); S(K,Oct1,10000,pd 0); Rc(Oct1,10000,#R1)` pays October, and BillTap rightly asks: October $0 or $100. `t=U(M,Sep30,10000)`: the same. `Rc(Sep30,10000,#Q1)` then confirms the mark, and October reads $0, though one payment was made. A35 takes a confirmed mark for a payment of its own; here only the number says so. One account in 709: it needs the emails in reverse order and a mark between them. If A35 is opened again, its exclusion should follow A43.

**H2. A posted email before the next window opens gets the wrong question.** *Class: usability.* `m=P(M,Sep5,10000); S(K,Oct1,10000,pd 0); Rc(Oct21,10000,#Q1); Rc(Oct24,10000,#R1)`: "Record this early payment?" for November. A43 says "wherever the receipt would be placed" it is the question of A29 (4), but `otherCycle` leaves out an early placement. Nothing is recorded by itself, but one tap on "Record" makes November read paid. It comes for payments six to ten days late: 18 times in 120 accounts of four months at such a biller. As before. One condition in `otherCycle`, or S6 with G2.

**H3. "A second one" gives no choice of month where several are open.** *Class: usability.* `m=P(M,Sep5,10000); S(K,Oct1,10000,pd 0); Q1=P(K,Oct28,5000); S(N,Nov1,10000,pd 5000); Rc(Nov1,5000,#Q2)`. The second half of October's bill is asked about with November as its month. Until now it was "Which month?". The sum is right either way. S6: after "a second one", ask which month where more than one could own it, the half-paid one among them.

**H4. A posted email can confirm the next autopay.** *Class: unsupported, safe.* Weekly autopays of Oct 3 and Oct 10, the first one's posted email dated Oct 8: it ties to the scheduled payment (two days before its day, 03's own test) before A43 is asked. That week reads paid two days early. If the autopay fails, the notice reopens the week (run). It needs a posting five days after the payment.

## Known, and not counted

- The second number of a payment that the user called the same is kept nowhere, so a bounce that names it alerts on the next cycle, and the first stays paid: X69's form with a number of its own. S6 could keep it with the answer.
- X71 form (m), and the mark on another month: as in KNOWN.md.

**Residual risk: low.** What is left needs emails out of order, several equal payments within days, or an unanswered question.
