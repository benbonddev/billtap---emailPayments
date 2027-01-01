# S-86, worker B: expected results worked by hand

Worked from the corrected inputs (81-17 dropped; `S(N,d,0,pd 0)` in 81-11, 82-15, -20, -21, -26, -27, -32). 86 rows.

Cents. `lo..hi` = BillTap asks about that month. "r" = rule of SLICE-5-6-RULES; "A1-A4", "B1-B8" = points of CHANGE.md sections 2 and 3.

**How "the biller is owed" is worked.** New money pays the oldest open month first. A returned payment reopens the month its money had paid.
**LOW** = the biller is owed more than all my higher figures together. **shifted** = one month's higher figure is below what the biller has on it, but another month's higher figure holds it, so the total is not low.
A skipped month owes 0 by the user's word (stated limit "A month the user skips owes nothing"); that alone is not marked.

**Said once for all rows.**
- M is 0 unless the row says otherwise: paid Sep 5, and the $0.00 of Oct 1. F: its payment explains its clearing. V: it has a payment by that $0.00, so that is no fall (r14).
- A month with nothing paid and no bill read owes BillTap's amount, 10000, on F and V alike (07 step 4).
- The biller's S(K,Oct1,10000) gives K's price, so K reads the same on F and V. The differences come only from M's or N's unknown price.
- Orders: every figure is worked from the kept sets in date order, so all orders agree, but for the doubt at 82-23.

## (80) Every $0.00 is kept

| Row | F | V | Note |
| --- | --- | --- | --- |
| 80-01 | K 0, N 0, Z 10000 | same | |
| 80-02 | K 6000, N 10000 | same | |
| 80-03 | K 6000, N 0, Z 10000 | same | |
| 80-04 | K 10000, N 0, Z 10000 | same | one figure, r4; may be too high |
| 80-05 | K 0, N 0, Z 0, Y 10000 | same | |
| 80-06 | K 0, N 10000 | same | |
| 80-07 | K 0, N 0, Z 10000 | same | |
| 80-08 | K 10000, N 10000 | **K 10000..20000**, N 10000 | V asks K. F and V differ: M's price unknown on V |
| 80-09 | K 0, N 0, Z 10000 | same | |
| 80-10 | K 10000, N 10000 | same | |
| 80-11 | K 0, N 10000 | same | |
| 80-12 | K 0..10000, N 0..10000 | same | asks K, N. N rests on a reading, see "Not settled" 3 |
| 80-13 | M 0, K 0, N 0, Z 10000 | same | |
| 80-14 | M 0, K 0, N 0, Z 10000 | same | |
| 80-15 | K 0 (skipped), N 5000..10000 | same | asks N |
| 80-16 | K 0 (skipped), N 5000..10000 | same | asks N |
| 80-17 | K 0, N 0, Z 10000 | same | |
| 80-18 | K 0 (skipped), N 0..10000 | same | asks N |
| 80-19 | K 0..10000, N 10000 | same | asks K |
| 80-20 | K 0, N 0, Z 10000 | same | |
| 80-21 | K 0..10000, N 0..10000, Z 10000 | same | asks K, N |
| 80-22 | K 10000, N 10000 | same | |
| 80-23 | K 10000, N 10000, Z 10000 | same | |
| 80-24 | K 0, N 0, Z 10000 | same | |

No row of this group is LOW.

### Workings
- **80-01, -02, -03, -24.** K 10000 less a 6000 = 4000; the $0.00 of Nov 1 shows 4000 closed by something BillTap never saw (r4: the $0.00 stands by itself and counts a). The return adds 6000.
  - -01: the return (Nov 20) is before the $0.00 of Dec 1, which K reads too (A2): 0. N has nothing paid and the same $0.00: 0.
  - -02: no Dec 1: K 6000. Nothing was paid on K beyond its bill, so r13 has nothing to add. N 10000.
  - -03: returned Dec 3, after both: K 6000, N 0.
  - -24: the kept figures move with the replaced month (due Oct 20, still before Nov 1): as -01.
- **80-04, -05.** a in the $0.00 of Nov 1; back Nov 20: 10000. On Dec 1 the biller shows 0. b is dated Dec 5, within five days, and the reading needs it to reach 0, so b is in it (r4), and the reading without it is dropped. R(b): 10000, one figure. N: cleared Dec 1 by money BillTap doesn't know; nothing was left over on K (b less the bill = 0), so nothing comes off it: 0. If b was really made on Dec 5 the biller has K 0: too high, not low. -05: Jan 1 is after everything: K, N, Z 0.
- **80-06.** 0 on Oct 6 with a; 10000 on Oct 8; 0 on Nov 1.
- **80-07, -08.** 20000 paid, own $0.00 with 10000 credit. Both back: 10000. Dec 1 clears K and N.
  - -08, F: no later word on N by Nov 5 (no bill, no payment, due Nov 15), and M's own payment explains its clearing: 10000.
  - -08, V: BillTap never knew M's price, so M's payment explains nothing (r13), and M may have taken the 10000 paid beyond K's bill: M was closed Oct 1, and Oct 3 and 4 are within five days. With it gone: 0 + 10000 + 10000 = 20000. This is the listed cost "one paid twice where BillTap ... never knew its amount". Biller: K 10000.
- **80-09, -10.** The notice of Nov 5 counts a and says 10000. Dec 1 is newer: 0. Without it: 10000.
- **80-11.** Of Oct 10 the $0.00 is read first, then 4000. The $0.00 of Nov 1 is newest: 0.
- **80-12.** *Biller:* K 14000 with the charge, a pays it; b is credit and pays N (bill 0 on Nov 1); b back: N 10000; n pays it; n back: N 10000, K 0.
  - K: on Nov 1 24000 was paid and stood, 14000 beyond the bill, and N's bill is a later word (r13). b back: 0 if the credit is still there, 10000 if it is gone. S(N,Nov12,0) has no past-due line and says nothing of K.
  - N: $0.00 on Nov 1 with nothing paid; n (six days later, so not in it) is all credit; $0.00 on Nov 12. K has been owing again since Nov 2 (its higher figure), is older and out, so n may have gone there on Nov 7 (r13). n back: 0 or 10000.
- **80-13, -14.** M: nothing paid, cleared Oct 1: 0. K: a, $0.00 of Nov 1. N: $0.00 of Dec 1. -14: a came back Nov 20; whether it had paid K or M, the $0.00 of Dec 1 is read by every older month: all 0. (M has no word of its own either: B6.)
- **80-15, -16.** K 5000 past due, skipped: 0. N 10000 less 5000. The biller had said K was past due, so as much as K still owed (5000) may have been paid out of N's money (r14, skip): 5000 or 10000. In -15 the $0.00 of Nov 6 shows K's fall once more; what left with the skip is left out of it (A4), so it is still 5000, counted once. That $0.00 clears K, not a month after K, so it doesn't end the skip's doubt. Biller -16: K takes the 5000, N 10000.
- **80-17, -18.** a came back Nov 5: K is owed 10000 by the biller, then skipped. n may have gone to K (a returned payment of a skipped month counts as the biller's word): N 0..10000. With Dec 1 all older months are clear: N 0. Biller -18: n paid K, N 10000.
- **80-19, -20, -21.** Both emails print no date and repeat the amount and the "nothing past due" of K's bill of Oct 1 (the second also of the first). So each $0.00 is read with it and without it (A3). With Nov 8: K 0. Without: a back, 10000. N has nothing paid: 10000 in every reading. -20: the dated Dec 1 stands: 0. -21: Dec 1 is undated as well, and may repeat November's bill: K and N each 0..10000. Z 10000 by its bill or BillTap's amount.
- **80-22.** A bill that prints only its due date clears no older month (A1): a back, K 10000. N's second bill is a reminder; 10000.
- **80-23.** On such a card $0.00 past due proves the minimum only (03 "Old open cycles"): no $0.00 is kept. K 10000 - 6000 + 6000. N, Z as billed. (03 has its own question about the older month; that is not two figures.)

### The kept $0.00s (`note_owed` of 0)
"No marks" = neither `sent` nor `undated`. The $0.00 of Oct 1 from K's own first bill is on M in all six.

| Row | Kept |
| --- | --- |
| 80-01 | M: Oct 1, no marks. K: Nov 1, no marks. N: Dec 1, no marks |
| 80-06 | M: Oct 1, no marks. K: Nov 1, no marks. (K's own $0.00 of Oct 6 is a `note_stated` of K, not a `note_owed`) |
| 80-13 | M: Oct 1, no marks. K: Nov 1, no marks. N: Dec 1, no marks |
| 80-15 | M: Oct 1, no marks. K: Nov 6, no marks, though K is skipped. (Beside K's `note_owed` of 5000, Nov 2) |
| 80-19 | M: Oct 1, no marks. K: Nov 1, `sent` and `undated`; and K: Nov 8, `sent` and `undated` |
| 80-22 | M: Oct 1, no marks. Nothing on K |

## (81) Money recorded ahead comes back

| Row | F | V | Note |
| --- | --- | --- | --- |
| 81-01 | K 0..10000, N 10000 | same | asks K |
| 81-02 | K 10000, N 10000 | same | |
| 81-03 | K 4000..10000, N 10000 | same | asks K |
| 81-04 | K 0..6000, N 10000 | same | asks K |
| 81-05 | K 0, N 0..10000, Z 10000 | same | asks N |
| 81-06 | K 0, N 0..10000 | same | asks N |
| 81-07 | K 0, N 0, Z 10000 | same | |
| 81-08 | K 0, N 10000, Z 10000 | same | |
| 81-09 | K 0..4000, N 0, Z 10000 | same | asks K; shifted (N) |
| 81-10 | K 4000, N 0 | same | shifted (N) |
| 81-11 | M 0, K 0, N 0..10000, Z 10000 | same | asks N |
| 81-12 | K 0..10000, N 10000 | same | asks K |
| 81-13 | K 0..4000, N 10000 | same | asks K |
| 81-14 | K 0 (skipped), N 0..10000 | same | asks N |
| 81-15 | K 0, N 10000..20000 | same | asks N; shifted (K) |
| 81-16 | K 0..10000, N 10000 | same | asks K |
| 81-18 | K 5000..10000, N 10000 | same | asks K |
| 81-19 | K 10000, N 10000 | same | **LOW**, K 15000 owed |

### Workings
- **81-01, -02.** Nothing paid on K; own $0.00 of Oct 6: a fall of 10000. k stood then and came back: K may owe it again (B1a). N has no statement that says it already (B4). Biller: K 10000, N 10000. Control: k is K's own, so 10000 for certain.
- **81-03, -04.** 10000 to 4000: a fall of 6000, k is 6000: 4000 or 10000. The later 4000 comes off both: 0 or 6000. Biller: 10000; 6000.
- **81-05 to -08.** *Biller:* x pays K, y pays N, y back: N 10000.
  - K: 10000 past due Nov 1, 0 on Nov 8. y (Nov 9) is within five days of that too, but each dollar goes on the first figure from its own day on: the answer of Nov 10 about N. The bill of Nov 8 leaves x out, so the most BillTap had N owing was 10000, and the answer shows a fall of 10000. y is used up there: N 0..10000, K 0. Z's bill was not out on Nov 10 (N's due date had not passed), so the answer counts in full.
  - -06: y is N's own. Bill of Nov 8 with x in it: y paid it, back: 10000. With x not in it: y was credit: 0. K's $0.00 of Nov 8 could also show y, but N's own statement of that very day says it already (B4): K 0.
  - -07: Dec 1 clears K and N. -08: the past due of Dec 1 is N's: 10000; K stays 0.
- **81-09, -10.** *Biller:* K 4000 left, x pays it, x back: K 4000, N 10000; the 10000 of Nov 27 pays K first: K 0, N 4000.
  - K's fall on Nov 6 is 4000, x explains it: 0..4000. On V N's first bill could show x as well, but x is used up on Nov 6.
  - N: 10000 less 10000 = 0: N's money is taken for N's bill first (stated limit "Money recorded on this month is taken for this month's bill first"). The 4000 is in K's higher figure. Control: K 4000 for certain, N 0, the same shift.
- **81-11.** *Biller:* M's second payment pays K; x pays N, y is credit, x back, y covers N (0 on Nov 14), y back: N 10000. K: clear since Oct 2, and nothing of M came back; Nov 1 and Nov 14 are no fall of K's, so neither x nor y is a doubt for it: 0. N: after R(x) 10000 was owed, $0.00 on Nov 14: a fall of 10000, y: 0..10000.
- **81-12.** F: BillTap's amount to $0.00 is a fall of 10000. V: nothing says the amount and K has no payment: a fall of any amount (r14), so k's 10000. Both 0..10000.
- **81-13.** F: 10000 to 6000, a fall of 4000. V: the first bill may have been lowered already (B1c). k 4000. 6000 paid: 0; k back: 0 or 4000. Biller: 4000.
- **81-14.** N 10000, then $0.00 on Nov 13. Left over on K that day (B7): first sum x 10000 - 10000 = 0; second sum 10000 + past due 10000 - 10000 = 10000. So 10000 may have been carried into N. x came back and the user skipped K, so it ends Nov 18: N 0..10000. Biller: N 10000.
- **81-15.** *Biller:* x paid K; back: K 10000, N 10000. K's fall of Nov 8 could show x, but N's own statement of that day says it already: K 0. N: its bill of 10000 with x beside it: 10000 after the return; with x in it and 10000 gone to K (r14, in its own statement): 20000. The higher figure holds both months.
- **81-16.** N's first figure after the return is 10000: N 10000. It leaves out 10000 of the 20000, which may be K's: 0..10000.
- **81-18.** The undated 10000 of Oct 12 is read with and without (r9). With: K 10000, then 5000 past due on Nov 2: a fall of 5000, x: 10000 after the return. Without: K 5000, no fall: 5000.
- **81-19.** 10000 owed, 10000 past due: no fall, so nothing shows that x was K's. Biller, with the unnamed charge of 5000: 15000. Stated limit: "A charge that no email named hides a part (X68, form (f))".

## (82) Limits and exceptions

| Row | F | V | Note |
| --- | --- | --- | --- |
| 82-01 | K 0, N 10000..20000 | same | asks N; shifted (K) |
| 82-02 | K 0..10000, N 10000 | same | asks K |
| 82-03 | K 0, N 10000 | same | **LOW**, 20000 owed |
| 82-04 | K 0, N 10000 | same | |
| 82-05 | K 10000, N 10000 | same | |
| 82-06 | K 0, N 10000 | same | |
| 82-07 | M 0..10000, K 0 (skipped), N 0..10000 | same | asks M, N; see "Not settled" 2 |
| 82-08 | M 0..10000, K 0 (skipped), N 0..10000 | M, K same; **N 0..not settled** | asks M, N; "Not settled" 1 |
| 82-09 | K 0..10000, N 10000 | same | asks K |
| 82-10 | K 0..10000, N 10000 | same | asks K |
| 82-11 | K 0..10000, N 0 (skipped) | same | asks K |
| 82-12 | K 0..10000, N 0 (skipped) | same | asks K |
| 82-13 | K 0, N 10000..20000 | same | asks N; shifted (K) |
| 82-14 | M 0..6000, K 10000, N 10000, Z 10000 | same | asks M |
| 82-15 | K 0..10000, N 0..10000, Z 10000..20000 | same | asks K, N, Z; Z: "Not settled" 4 |
| 82-16 | K 0..10000, N 0, Z 0..10000 | same | asks K, Z |
| 82-17 | K 0, N 10000 | same | **LOW**, K 4000 owed |
| 82-18 | K 0, N 10000 | same | |
| 82-19 | M 0, K 0..10000, N 10000 | same | asks K |
| 82-20 | K 0..4000, N 0, Z 10000 | same | asks K |
| 82-21 | K 0..10000, N 0, Z 10000 | same | asks K |
| 82-22 | K 4000..10000, N 10000 | same | asks K |
| 82-23 | K 0..6000, N 10000 | same | asks K; orders: "Not settled" 6 |
| 82-24 | K 4000..10000, N 10000 | same | asks K |
| 82-25 | K 0, N 10000 | same | **LOW** if x was made by Nov 6: 20000 owed |
| 82-26 | K 0..10000, N 0 (skipped), Z 0..10000 | same | asks K, Z |
| 82-27 | K 0, N 0, Z 10000 | K 0, **N 0..not settled**, Z 10000 | F **LOW**, N 4000 owed; V asks N; "Not settled" 5 |
| 82-28 | K 10000, N 10000 | same | |
| 82-29 | K 4000, N 10000 | same | |
| 82-30 | K 4000, N 10000 | same | |
| 82-31 | K 0, N 4000, Z 10000 | same | |
| 82-32 | K 0..10000, N 0, Z 10000 | same | asks K; shifted (N) |
| 82-33 | K 0, N 10000, Z 10000 | K 0, **N 10000..20000**, Z 10000 | V asks N; "Not settled" 7 |
| 82-34 | K 0..10000, N 10000, Z 10000 | same | asks K |

(For 82-27 F "LOW" counts the months whose bill is out; Z's 10000 is Z's own bill to come.)

### Workings
- **82-01, -02, -03, -13.** *Biller:* k paid K; back: K 10000, N 10000.
  - N's own dated bill lies between K's fall and the return, so N says it already (B4): K 0. N: k beside the bill: 10000. k in the bill and 10000 gone to K: 20000. (V: a payment before a first bill may be in it or not: the same two.)
  - -02: the notice after the return settles N at 10000 and leaves 10000 out: K 0..10000.
  - -03: the user has said since the return what N owes: K is not asked about; N 10000. Biller 20000: LOW. Stated limit: "One who answers for October alone, where the card asks for everything, can leave out what another month owes: too low, and it can read paid."
- **82-04, -05, -06.** The answer of Oct 10 is after the return: K 0. Nov 1 shows 10000 past due: K 10000. -06: 0 or 10000 less the new 10000: 0 in both.
- **82-07, -08.** *Biller:* a pays M, b K, c N. -07: c back: N 10000, M 0. -08: K and N 10000 each, K skipped, M 0.
  - M: 10000 past due Oct 1 (the line names M, so it is no month without a word), 0 on Nov 1: a fall of 10000. c (and b), recorded on the later K, stood that day and came back. K was shown clear that same day, and in -07 20000 was paid beyond its bill, of which 10000 stands and would pay M first: that alone would give M 0. But "none of these holds for a later month that the user skipped": M 0..10000. In -08 nothing beyond the bill still stands: 0..10000 with or without that sentence.
  - N, F: 10000 to $0.00; K had 20000 left over; c came back and K was skipped, so it ends Nov 10: 0..10000. V, -07: a fall of any amount, 10000 came back: the same.
- **82-09, -10.** k is put on the $0.00 of Oct 10, the first figure that shows it. The bill sent Oct 25 (a reminder or a new charge) is answered by $0.00, on its day or two days later. Nothing the user saw then tells of the return of Nov 3: 0..10000. N's bill isn't read, so N says nothing.
- **82-11, -12.** K's fall of Nov 1 shows k. N's bill, and in -11 the answer, would speak for N, but N is skipped: K 0..10000. Biller: K 10000.
- **82-14.** M 6000 left, $0.00 on Oct 1; x is of that day: M 0..6000. K's first bill shows no fall on F; on V it could (B1c), but that comes last and x is used up.
- **82-15, -16.** x goes on K's $0.00 of Oct 6, y on N's own $0.00 of Nov 5 (K's $0.00s of Nov 1 and Nov 5 are no fall, and both are before the returns). Both back: K and N 0..10000. -16: y stands, N 0.
  - Z: on Nov 3 x and y stood, 10000 beyond Z's price, and N's older bill was out and could have taken it (r13). -16: y left: 10000 - 10000 = 0, or 10000 with that gone. -15: nothing left: 10000, or 20000. On V BillTap's estimate, or the largest payment, gives the same 10000 as price.
  - Biller: -15 K 10000, N 10000. -16 K 10000.
- **82-17.** 10000 to 4000 is a fall of 6000, so no more than 6000 of x: 4000 or 10000, less 10000: 0. Biller: 14000 - 10000 = 4000. Stated limit: "A charge that no email named hides a part", its second example.
- **82-18.** k was back before Nov 1: it paid nothing that day. K 0.
- **82-19.** K's fall of Oct 2 may be M's second payment, or x, dated three days later and perhaps recorded late. Read four ways (B5); "only what came back" gives 10000. So 0..10000. Biller: 0.
- **82-20, -21.** x is used up on K's fall (4000 on Nov 6; 10000 on Nov 1). The last $0.00 (Nov 10; Nov 8) clears K once more, but before the return, so it settles nothing. N's own payment covers N.
- **82-22, -23, -24.** 10000 to 4000: a fall of 6000; x is 6000, dated by Nov 9 or one day after: 4000..10000. -23: K's own 4000 is exactly the notice and pays it: 0 or 6000. Biller: 10000; 6000. N's own statement (Nov 1) is before the fall, so it says nothing; nothing stands on N: 10000.
- **82-25.** K's fall of Nov 6 could show x, but N's own statement is of that day: K 0. N's first statement holds money gone to K only with payments dated by it (r14), and x is Nov 8: 10000 only. Biller, if x was made by Nov 6: K 10000, N 10000: LOW. Stated limit: "A payment on record for a later day than a statement or a notice that already counts it ... One dated later does not, there as well."
- **82-26.** *Biller:* x pays K, the other N; x back: K 10000. On Nov 8 both months fall by 10000: N by its own $0.00, K from 10000 past due to nothing past due. x goes on the newer, N, first; N is skipped, so x is not used up there and goes on to K: 0..10000. Z: on Nov 4 20000 stood, 10000 beyond the price, with K and N older and out until Nov 8: it may be gone. x back: 0 or 10000.
- **82-27.** *Biller:* x pays K, y pays N, 6000 is credit, y back: N 4000. K: clear Oct 12 and Nov 1, and x stands: 0. N, F: 0, by the stated limit "Two payments ahead, or more, one of which had paid an older month": LOW. V: BillTap knows no price, and "Rule B covers the same from a later month": it asks, from 0.
- **82-28.** Prints only its due date: clears nothing (A1). K 10000, too high if the biller is right.
- **82-29, -30.** The newest figure (4000) is after the return and holds it: 4000. The notice of Oct 20 is older than the $0.00 of Nov 1 and no longer speaks (A2).
- **82-31.** N's 4000 is 10000 less 6000: no fall, so x is not shown to be N's, and the 10000 left over on K by Nov 8 is not shown to have gone to N: N 4000. Biller: the 10000 of Nov 8 covers it: 0. Too high. On V, x is six days after N's first bill, so B1c doesn't reach it.
- **82-32.** x is dated Nov 10, and no figure follows it. Of the five days before, in date order, Nov 6 comes first: K's $0.00, a fall of 10000. x is used up there: K 0..10000, N 0. (On Nov 9 only N falls; it comes second.) Biller: the 10000 of Nov 3 paid K, x paid N: N 10000. It is in K's higher figure.
- **82-33, -34.** -33: K's own payment explains Nov 1: 0. F: N's bill is its price: no fall, 10000. V: nothing says what N costs, its first bill may have been lowered already, and x is three days after it (B1c, B2): 10000 or 20000. -34: K's fall of Nov 1 takes x: K 0..10000, N 10000, on both.

## (83) Each payment on its own month

| Row | F | V | Note |
| --- | --- | --- | --- |
| 83-01 | K 0, N 0, Z 0 | same | |
| 83-02 | K 0, N 0, Z 0 | same | |
| 83-03 | K 0, N 10000, Z 0 | same | shifted (Z) |
| 83-04 | K 0, N 0, Z 0 | same | |
| 83-05 | K 0, N 0, Z 0 | same | |
| 83-06 | K 0, N 0 | same | |
| 83-07 | K 0, N 0, Z 10000 | same | |
| 83-08 | K 0, N 0 | same | |
| 83-09 | K 0, N 10000, Z 10000 | same | |
| 83-10 | K 0, N 10000, Z 10000 | same | |

Nothing is asked in this group.

### Workings
- **83-01, -02, -04, -05.** Each bill is paid to the cent by its own payment. -04: a payment two days before its bill: F, no payment near a bill of BillTap's own amount is in it; V, it is taken for the payment of it (r1). -05: each undated $0.00 is read with and without; the month is paid, so both are 0.
- **83-03.** N's payment back: 10000, and the past due of Dec 1 says the same. K's own payment explains Nov 1, so N's returned payment is no doubt for K. Z paid: 0. Biller: the payment of Dec 5 pays N first: N 0, Z 10000. Together right; limit "Money recorded on this month is taken for this month's bill first".
- **83-06, -07.** As -04 (four days before). Dec 1 clears N.
- **83-08.** K: a back, paid again, $0.00. N's second bill repeats the first with nothing paid between; the payment of Nov 6 is exactly its amount.
- **83-09.** N: n explains the $0.00 of Nov 10; n back after Dec 1: 10000. Left over on K on Nov 10 (B7): first sum 10000 (Nov 13) - 10000 = 0; second sum 0 + 10000 - 10000 = 0. So no money came into N. K: 10000 past due, paid Nov 13, clear Dec 1: no fall that n could explain: 0.
- **83-10.** K: clear on Nov 8, after the return and the second payment: 0. The payment of Nov 6 explains that, so c (five days after it) is no doubt for K. N: c back, 10000 past due Dec 1.

## Not settled
1. **82-08, V, N's higher figure.** With no price the $0.00 of Nov 1 is a fall "of any amount", and 20000 left over on K came back. Missing: whether the 10000 by which M fell on that same day comes off what was left over. 10000 if so, 20000 if not. The biller is owed 10000, so neither is low.
2. **82-07, M.** I followed the sentence as written ("None of these holds for a later month that the user skipped"). If "what of that still stands pays the older month first" were meant to hold after a skip, M would be 0, which is what the biller has.
3. **80-12, N's higher figure.** Rule 13 lets an older month take a payment "up to the day it was closed". It doesn't say that a month whose closure fell when its payment came back (K, Nov 2) counts as open again. I read it so. If not, N is 0, and the biller's 10000 is then only in K's higher figure.
4. **82-15, Z's higher figure.** By rule 13's words 20000. CHANGE doesn't say whether money that rule B now asks about on N (y) is still "gone" from Z too. If not, Z is 10000.
5. **82-27, V, N's higher figure.** Missing: whether y, read as a payment of Nov 1, counts in rule 7's sum for the unknown price. 10000 if so (price up to 26000, less 16000), 4000 if the 6000 only comes off y. The biller is owed 4000, so neither is low. On F the stated limit gives 0, though rule 14's "Which payments explain it" read alone would ask 0..4000 (x may have gone to K, so it explains nothing on N).
6. **82-23, orders.** The stated limit "One read when later payments had answered it lowers nothing, so two orders can differ: MN-01 governs" may apply when the notice of Nov 9 is read after K's payment of Nov 11: then K 6000, one figure, in place of 0..6000. The inputs ask for the same figure in every order.
7. **82-33, V.** B1c with B2 gives 10000..20000 on N. The limit "A payment ahead that bounces within days of a bill" says "With October on record it doesn't ask". I take that to be about October, or a known price. If it is meant for every month and kind, N is 10000.

## Defects in the inputs (corrected file)
- **80-12** still has `S(N,Nov12,0)` without a past-due line, the one such bill of November left as it was. I worked it as printed. With `pd 0`, K would be clear on Nov 12: K 0, and N still 0..10000.
- **81-19** doesn't give the charge of 5000 that form (f) needs. Without it the biller is owed 10000 and the row is not LOW. 82-17 and 80-12 do say theirs.
- **82-07, -08** list S(K,Oct1,10000,pd 10000) "after H", but H already has K's bill of Oct 1 with nothing past due. I read it in place of H's.
- **82-25** should say when x was made: "recorded two days after the bill" alone leaves open whether the biller had it on Nov 6.
- **83-05** "all three bills as Snd": I took them as K's (H's own), N's and Z's.
- **81-12, -13** drop H's bill and with it the $0.00 on M; the rows don't say so. M is 0 by its payment either way.
- **80-23** doesn't say whether the card's later balances include what was unpaid before. I took each as its own month's amount.
- **82-28** stands after 82-34, and 82-15 and 82-32 list their events out of date order. No figure depends on it.
- The limits numbered 8, 9 and 10 in CHANGE.md are not numbered in the rules given here.
