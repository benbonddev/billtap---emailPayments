# Outer cycle 21: dispositions, rules and expected results (the coordinator, 2027-01-02)

**Corrected by `../cycle22/DISPOSITIONS.md` (A43):** two different numbers don't attach by themselves; they don't prove two payments. Row 89-12 changes with it.

Review: `REVIEW-21.md`. Not clear: two P2, three P3. Cycle 19 had three P1, cycle 20 four P2. Each finding was read against the code and the specs, and is as the review says.

| # | By the owner's table (DC-22) | Disposition |
| --- | --- | --- |
| F1. A payment's number is not read where the user's mark holds that payment | Correctness defect: a bounce can be dropped, and the bill reads paid | Repair now: A41. It also takes away X79's first form |
| F2. With two later months open, a second receipt is taken for the first payment, in silence | Correctness defect; errs to owing, but a payment is lost without a word | Repair now: A42 |
| F3. "Minimum $40, amount due $0.00" in one email asks | A39's own words not fully built | Repair now, one line: A39 |
| F4. On a weekly bill, this week's mark asks because of last week's receipt | Usability, about once in 30 weeks | `FEAT-006` |
| F5. A reminder undoes "That was the whole bill", with a high alert | Usability. Safe as it is | Ticket X80 |

## The rules

**A41. One rule for "may this be the same transfer?": two different confirmation numbers never are** (03, "Same payment": "no conflicting confirmation number"). It holds for the user's mark as for an email payment.
- A mark's numbers are the one kept from the emails that confirmed it (A32) and that of the email payment it is linked to or paired with.
- A receipt with another number doesn't attach to that mark. It is treated as it would be beside the email payment alone.
- An email payment whose number conflicts with the mark's is not paired with it in the month's figures.
- Where the user has said "the same payment", the two are one, whatever their numbers: some billers give a payment a new number when it posts.
- As A32 has it, a *bounce* with a number no record carries still rules no entry out.

**A42. A later month that could own the receipt counts also where there are several.** The question "the same payment, or a second one?" (A29 (4)) is then asked as it is with one.

**A39, made whole.** On a card tracked by its minimum, a $0.00 of any of the three meanings settles, also in an email that prints the minimum beside it.

No new record field, and no new kind of question.

## Expected results (S-89)

Worked by the coordinator by hand, and held against the "Right" column of the review, which its reviewer worked from the specs without them. They agree. Notation and base as `../cycle19/S-87.inputs.md`; S1 first, M paid, 10000 a month, F and V; `->` what is owed after the step.

| Row | Events after S1 | M | K | N | Asks |
| --- | --- | --- | --- | --- | --- |
| 89-01 | Rc(Oct5,10000,#Q1), U(K,Oct5,10000), Rc(Oct9,10000,#Q2) | 0 | 0 | 10000 | the same payment, or a second one? Nothing recorded |
| 89-02 | 89-01, "a second one", Rt(Oct10,#Q1), Rt(Oct16,#Q2) | 0 | 0, then 0, then **10000** | 10000 | none; the last one reopens with its alert |
| 89-03 | 89-01 not answered, Rt(Oct10,#Q1), U(K,Oct9,10000), Rt(Oct16,10000,#Q2) | 0 | 10000, then 0, then **10000** | 10000 | none after the returns; both alert |
| 89-04 | Rc(Oct7,10000,#Q1), U(K,Oct7,10000), Rt(Oct12,#Q1), Rc(Oct12,10000,#Q2) | 0 | 0 | 10000 | none: recorded, as with no mark there |
| 89-05 | U(K,Oct5,5000), Rc(Oct5,5000,#Q1), Rc(Oct8,5000,#Q2) recorded, U(K,Oct8,5000), Rt(Oct13,5000,#Q2), Rt(Oct14,5000,#Q1) | 0 | 0 after the marks, then 5000, then **10000** | 10000 | none after the returns; both alert |
| 89-06 | Rc(Oct5,5000,#Q1) recorded, U(K,Oct7,5000), Rc(Oct7,5000,#Q2) | 0 | 5000 | 10000 | the same payment, or a second one? |
| 89-07 | 89-06, "a second one" | 0 | 0 | 10000 | none |
| 89-08 | 89-06, "the same payment", Rt(Oct12,5000,#Q2) | 0 | 5000, then 10000 | 10000 | none: the one payment came back |
| 89-09 | 89-06 with the mark entered last | 0 | 0 | 10000 | none after the mark: it is one of the two |
| 89-10 | M not paid: S(K,Oct1,10000,pd 10000) in place of S1. Rc(Oct22,10000), "September", Rc(Oct27,10000) | 0 | 10000 | 10000 | the same payment, or a second one? |
| 89-11 | 89-10 with U(M,Oct22,10000) in place of the first receipt | 0 | 10000 | 10000 | the same |
| 89-12 | 89-10 with numbers #Q1 and #Q2 | 0 | 10000 | 10000 | which month? The numbers say it is a second payment |
| 89-13 | A card tracked by its minimum: C, Rc(Oct5,4000), Rem(Oct12, minimum 4000 and due 0) | 0 | 0 | – | none |

In 89-05, where the built flow asks before the second half is recorded, the answer "a second one" stands in between. The "Asks" of a V bill with no amount may have its own question first, as in 88-63.

## Order of work

The developer builds. Then outer cycle 22: the reviewer of cycle 21 checks the repair and what it touches, by its own histories. If it clears, the closing review of S3 is done.
