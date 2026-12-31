# Slice 5: rulings on code review 1, and the coordinator's own comparison

2026-12-31, under DC-22 (points 3, 5 and 8) and D-022. `C18-S5-REVIEW-1.md`: **not cleared.** The reviewer had no part in the design. It holds that the design need not be reopened, and gives each repair. No finding is a regression.

**Three findings are of the approved text's words (F1, F2, F3).** Each is one sentence, each makes BillTap ask where it said "paid" or too little, and the reviewer, who did not write the design, tried each: all 1,505 rows agree. By DC-22 point 8 they are localized corrections and go through the build. `fix-C18/08_HANDOFF.md` stays as frozen; **these sentences govern over it:**

| | Reads now |
| --- | --- |
| **F1.** Rule 14, "One recorded late" | The other month's own payment recorded in the five days after its figure explains the fall only where it is *the whole of the fall*. A part of it does not: it comes off that month's newer figure, and money can't clear two months |
| **F2.** Rule 9, what is read both ways | Also a past-due amount in an email that prints only its due date, where this same month had that amount before |
| **F3.** Rule 14, what came back of a skipped month is not counted a second time | Only what came back *after* the newest past-due figure of that month. A bill dated after the return has counted it already |

**All findings are to be repaired in this slice,** class "correctness defect within supported functionality" but where noted: F1, F2, F3, F4, F5, F6, F7, F12 (rule 12 as written: a refund that no figure holds adds its amount, dated before the return or after it); F8 (the test's predicate); F9 (a dated bill read once more lifts no skip); G1 (the gate; X73 stays open until it is reviewed again). F11: `Variant` out, and the rules about other months in a file of their own, if that costs no behavior. F10 is S6's: one card for one month and one email (recorded for B3).

**From the coordinator's comparison** of the built engine with the approved trial on the same histories (about 1,100,000 looks at a month; the two agree in all but a few in a thousand, and most of those err to asking):

| | History ($100 a month, September paid) | Built | By the text |
| --- | --- | --- | --- |
| **C1** | $100 and then $40 stated (Oct 1, Oct 5); the user enters $40 on Oct 6; $60 on record for Oct 14 | $0, settled | **$0 or $40.** The text's own example: "$100 and then $40 stated, $40 entered, $60 recorded eight days later: $0 or $40" |
| **C2** | A fixed $100. $70 paid Oct 4, an email of Oct 5 that $70 was refunded, the first bill read is of Oct 8: $70 | $0 | **$0 or $70.** Limit 9 holds "provided no additional contradictory financial evidence exists"; the refund's email is that evidence |
| **C3** | $100 of Oct 1, paid Oct 2; a mere reminder of $100 sent Oct 6; a dated bill of Oct 8 for $100 | $100, one figure | **$0 or $100,** as without the reminder: it settles nothing |
| **C4** | September and October paid on their days; November's bill of Nov 1: $100, $0.00 past due; September's payment returned Nov 3; September skipped; nothing paid since | October $0 or $100 | **October $0.** A question that can't be needed: October was paid while nothing of September was owed. Deviation 3's rule asks only of a month with a payment made on or after the day of an *earlier* word that the skipped month was owed |

**Settled from the developer's report:** 67-09's event is `payment_failed`, high, by `R6.open.alert` (the review agrees with the developer). B stays with X68, form (g), now named as "recorded on the older month".

**C4, amended the same day.** The developer found that C4's wording turns ten short histories from asking into X68's silent "paid". Instead: the month asks only where the skipped month was open on the day of the payment. If that can't be had simply, C4 is left out, and the needless question stays.
