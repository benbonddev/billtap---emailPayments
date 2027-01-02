# The last deep search, and one more repair (the coordinator, 2027-01-03)

After cycle 23 cleared the code, the deep search ran to its end for the first time since A41: 60,000 drawn histories. **15 read too low with no named limit.** None comes from A43; all read so before it. The developer's diagnosis is `DIAGNOSIS.md`, history by history. I hold with it:

| Group | Histories | Ruling |
| --- | ---: | --- |
| 1. The number of a *bounce* isn't kept on the mark it ended, so the late receipt of the same payment is recorded as a new one, in silence | 1 | **Correctness defect, repair now.** It is A32 as written ("the first number an email gives for the entry is kept"), not a new rule |
| 2. The test answered a card with something the card doesn't offer | 2 | Correct the test |
| 3, 4. A receipt and a bounce with no number in common, read as one payment that had already ended | 5 | X42, and form (c) of X69 (`BUG-003`). Asking would go against 03's own test for the same payment |
| 5. "Which payment failed?" is open | 5 | X71 |
| 6. A bounce with a number of its own ends the wrong mark | 1 | X69, X71 |
| 7. Two payments in a row, each marked one week too early | 1 | A35's limit |

Groups 3 to 6 belong to release blockers that are open, and their histories go to those items, so that each repair is held against them.

## Expected results (S-91)

Worked by hand. Base as S-87: M paid, S1, 10000 a month, F and V.

| Row | Events after S1 | K | Asks |
| --- | --- | --- | --- |
| 91-01 | U(K,Oct4,10000), Rt(Oct13,10000,#Q1), Rc(Oct12,10000,#Q1) | 10000 | none at the receipt: it is evidence of the payment that came back (03: claims with one number are one transfer; a returned one is never restored) |
| 91-02 | 91-01, then Rc(Oct20,10000,#Q2) | 0 | none beyond what a new payment after a return brings as built |
| 91-03 | U(K,Oct4,10000), Rt(Oct13,10000,#R7), then a second email of that return, Rt(Oct14,10000,#R7) | 10000 | none: one return, told twice |

The kept number is read only to find the same number. It is never a conflict, since a bounce may bear a reference of its own (A32).

## Order of work

The developer builds it, corrects the test, names the limits, and runs everything with `--deep`, the two tests that no pattern had named among them (the coordinator has run those two on the code before: they pass). The reviewer of cycle 23 then reads the three edits (cycle 24).
