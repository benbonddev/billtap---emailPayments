# X55 and X68: the change to the design

**Final form.** Checked twice (`REVIEW-289.md`, `REVIEW-290.md`; dispatches 289 and 290). The second check found nothing serious; its three amendments and four clarifications are in. This is what gets built. Approved as a plan by the owner (DC-23, D-023; `../X55-X68-PLAN.md`). Base: the approved handoff `../fix-C18/08_HANDOFF.md` (digest `sha256:56d6d66c…`, left as it is) with `../build/C18-S5-RULING-1.md` to `-4.md`, and the engine at 6c930c3. This page changes contracts C10b and C12 where it says so and nowhere else. Every example is $100 a month, worked by hand.

## 1. The two rules

**A. Every $0.00 is kept with its day (X55).** When a statement says that nothing is past due, that clears every older month. Today BillTap keeps one such day for a month, the first. From now on it keeps each of them, and works the month out from all of them in date order, as it already does for the month's own figures. The reading order then no longer matters.

**B. Money recorded on a later month that comes back may be owed for an older one (X68).** A payment recorded on a later month, made by the day that something showed the older month owing less than its own payments explain, may have paid the older month. If that payment comes back, the older month may owe it again: BillTap asks. "Something" is a bill, a past-due notice, a $0.00 or the user's answer.

## 2. Rule A in full

1. *What is kept.* A statement's $0.00 past due, with a day (its statement date, or the day it was sent where it prints no date at all; a bill that prints only its due date clears no older month, rule 9), on a bill that is not a card tracked by its statement balance. It is kept once, as `note_owed` of $0.00 with the marks every figure carries (`sent`, `undated`), on the **newest month that it clears**: older than the statement's own month, due before that day, not canceled, its details not removed. It is kept there also where that month is already settled, closed or skipped.
2. *Who reads it.* That month, and every older month due before that day. So nothing is copied from month to month. One that follows another kept $0.00 says nothing more, and may be left out of the work, where nothing between them could have left the month owing again: no return or refund on the bill, and no payment, figure or answer of the month's own (a payment of the next five days counted). Once a past-due figure newer than a kept $0.00 is read, no notice older than that $0.00 speaks for the month any more, as today (rule 11 is for the others).
3. *What it replaces.* Rule 9's "the older month rests on the newest bill of the later month before it that showed nothing past due" and the field that carried it (`zeroAgainOf`) go. A $0.00 that only bills with no date gave, each of which may repeat an earlier bill of that amount that had shown nothing past due (a bill with no past-due line had), is read with it and without it. The others stand.
4. *What stays as built.* When a month closes, its closing day, what reopens it, and the conditions of C10b. "The newest $0.00" in those conditions now means the newest kept one. A skipped month's fall at such a $0.00 leaves out what had already left it with the skip (rule 14, as for the skip itself).

| History | Today | With A |
| --- | --- | --- |
| October: $60 paid Oct 5. Nov 1 and Dec 1: nothing past due. The $60 returned Nov 20 | $0, or $60 if the return is read last | $0 in every order |
| *Control:* the same without the bill of Dec 1 | $60 | $60 |
| October: a notice of $50 past due on Nov 2, and the user skips it. Nov 6: $100, nothing past due. $50 paid for November on Nov 8 | November $50 or $100 | November $50: October was clear before that payment |

## 3. Rule B in full

It replaces rule 14's "If such a payment then comes back", and the last sentence on X68 in "Into this month".

1. *What shows it,* the month's figures read with and without an amount that an email only gave again (rule 9). (a) A fall of the older month, as rule 14 defines it: its own statement, a past-due notice, a $0.00, also before its due date. (b) The user's answer, below the most that BillTap had the month owing. (c) The month's first bill, where nothing says what the month costs: it may have been lowered already, by a payment dated by its day. Where nothing says what the month costs, only its first $0.00 is a fall "of any amount" (rule 14): a later one is counted from that $0.00, and shows no fall unless something was charged between.
2. *Which payments.* Recorded on any later month, standing on that day, returned since, and dated by that day. One dated in the five days after it may have been recorded late (rule 14): it counts too, but not for (c), and only as far as BillTap had the month owing for certain just before that day.
3. *How much.* The payment, and no more than the fall. Each payment came back once, so each dollar of it is put on one month, on **the first figure that shows it**: in date order the figures from the payment's own day on; then, in date order too, those of the five days before it; then (c). Of two months that one day shows, the newer. What a figure leaves of the payment goes to the next. What is put on a month that the user skipped is not used up: the skip settles that month only.
4. *Where the later month speaks for itself, it is believed:*
   - Its own dated statement, from that day to the day of the return (both included), says it already, whatever its amount. Once a figure of that month dated after the return settles it (the first one, a statement or a notice), only what that figure leaves out may be the older month's.
   - The user has said since the return what the later month owes.
   - It was shown clear on that same day: only what was paid on it beyond its bill. What of that still stands pays the older month first.
   - An answer about the older month, while the later month's bill was out: only as far as BillTap had the older one owing for certain.
   - The first two don't hold for a later month that the user skipped.
5. *How it is read.* As a payment of the figure's day that ended on the day of the return. Money carried in from several months is read four ways: all of it, only what came back, only what still stands, none. (Today: all or none.)
6. *Never* for a month that has no statement, notice, payment or answer of its own (limit 10; a later bill's "nothing past due" doesn't name it), and never as certain: the lower figure stays.
7. *The other way round (form (g)).* A past-due figure may show that money recorded on a month had gone to another. So what was left over on a month on a day ("Into this month") is the larger of two sums, and never more than was paid on it: what was paid on it by then and stands, a payment of the next five days among it, less its bill; and, where a notice or a later bill shows it past due on that very day, what was paid on it by that day and stands, **plus the past-due figure**, less its bill. A payment made after that figure may have answered it, so it is not in the second sum.
8. *What may have gone to an older month* ("Which payments explain it"): a payment that had come back by the figure's day has gone nowhere, and is not in it.

| History | Today | With B |
| --- | --- | --- |
| October $100 of Oct 1. $100 paid Oct 3 for November. October's own $0.00 of Oct 6. Returned Oct 9 | $0 | October $0 or $100 |
| October not paid. Nov 1: $100, and $100 past due. $100 paid Nov 3 for November. Nov 8: $100, nothing past due. $100 paid Nov 9 for December. "Nothing due" for November on Nov 10. The payment of Nov 9 returned Nov 20 | $0 | November $0 or $100 |
| October not paid. $100 paid Nov 3 for November. Nov 8: $100, nothing past due. Returned Nov 10. A notice of Nov 17 for November: $100 | October $0, November $100 | October $0 or $100, November $100 |
| September not paid. Oct 1: $100, and $100 past due. October paid three times. Nov 1: $0.00, nothing past due. One payment returned Nov 10. The user skips October | November $0 or $100 | The same. September is not asked about: the other extra payment covers it |
| October $60 paid. Nov 1: $100, and $40 past due. $40 paid Nov 4 for December. Nov 6: $100, nothing past due. $100 paid Nov 8 for November, its own $0.00 of Nov 10. The $40 returned Nov 12 | October $0 or $40 | The same. The $40 is October's: Nov 6 showed it first |
| October not paid. Nov 1: $100, and $100 past due. A notice of Nov 9 for October: $40. $60 recorded for November on Nov 10, returned Nov 12 | October $40 or $100 | The same |
| Form (g): October paid Oct 5. Nov 1: $100, nothing past due. $100 recorded for October on Nov 3. October's own payment returned Nov 8. Nov 13: $0.00, and $100 past due. The second returned Nov 18. The user skips October | November $0 | November $0 or $100 |
| *Control:* the first, the payment recorded for October | $100 | $100 |

## 4. Limits, stated

- **A charge that no email named hides a part (X68, form (f)).** October's $100, $50 paid for November, a notice of $100 past due for October after a $50 charge nobody told BillTap of, the $50 returned: October $100, and $150 is owed. The figure did not fall, so nothing shows that the payment was October's. It is never "paid" by that alone, but the rest can be paid: October's $100, $100 paid for November, October's own bill of $40 after a $40 fee, the payment returned, $100 paid for October: $0 against $40. It lasts until the next bill. BillTap can't know.
- **A month the user skips owes nothing,** whatever comes back of it, as built (C12).
- **An account where BillTap knows no price,** and the month had its own payment by its first $0.00: what was paid too much on an *older* month and came back is not seen, as built (rule 14, "Where nothing says the month's amount"). Rule B covers the same from a *later* month.
- **Two payments ahead, or more, one of which had paid an older month.** October's $100, $100 paid Oct 6 for November, October's own $0.00 of Oct 12, $100 paid Oct 25 for December, November's $0.00 of Nov 1, $60 paid Nov 3 for November, the payment of Oct 25 returned: November $0, and $40 is owed, where BillTap knows the price. The payment that went to October still counts for November ("Money recorded on this month is taken for this month's bill first"). As today. Until the next bill.
- **A payment ahead that bounces within days of a bill.** October not on record, November's bill of Nov 1 with nothing past due, $100 paid Nov 4 for December and returned: October $0 or $100, where $0 may be true. BillTap asks, for the payment may be late on record. With October on record it doesn't ask.
- **The payment comes back on the very day of the user's answer about the older month.** $100 paid Oct 3 for November, October's own $0.00 of Oct 10, a reminder of Oct 25, "Nothing due" for October on Nov 3, the payment returned that day: October $0, and $100 is owed. To ask would reopen what the user has just settled. As before, until the next bill.
- **Money recorded on an older month that had paid the newer one,** where no figure of the older shows it. September's $100 paid and returned; $40 paid for October, $100 paid for September, the $40 returned, a notice of $60 for October: September $0, where the biller has $40. As before. Rule B covers the other direction.
- **After a skip:** two payments each had paid the other's month and the one on the skipped month comes back, or a new charge on the next month hides what the skipped month's payment had paid of it: no question. The skipped month owes nothing, but the **next** month can read too low by it, until its next bill or notice.
- Limits 8, 9 and 10 stand unchanged.

## 5. Expected results that move

1. S-76's controls, "the change list" alone: one more `note_owed` of $0.00. No figure moves. A supplement, derived and reviewed first. The same for S-14 CYC-29's list.
2. C18-12 rows 73-01, 73-02, 73-04, 73-05, 73-08 and 73-16b: their mark `x55` goes; they give their hand-worked figure in every order.
3. C18-12 24-07 to 24-10: the month also keeps the $0.00 of Nov 5.
4. The list of fields a month hands over: `zeroAgainOf` is gone.
5. In the designers' own rows, "a month with no charge": October skipped, a notice, a $0.00, then a payment: November $0 in place of $0 or $50 (the kind of the third history of section 2).
6. In the permanent search, 14 histories: October's own $0.00, November's bill with nothing past due, and the payment returned on that bill's very day: October $0, where it was $100. The newest $0.00 is now November's, and a return dated on a bill's day is in that bill (03:161; the handoff's limit "A return dated on or before a statement is in it"). It was so already where October had no $0.00 of its own.

Every other expected result of Slices 1 to 6 stays as written.

## 6. Acceptance

- Every history of `REVIEW-289.md` and `REVIEW-290.md`, and those of `../fix-C18/CHIPS.md`, X55 and X68 (a) to (e) and (g) to (j), and both tables above, on both kinds of bill where the figures allow, in every reading order, each with its control. Form (f) gives what section 4 says.
- Every expected result of Slices 1 to 6, but for section 5.
- The permanent short-history search **without its exclusion for X68**, with three kinds added: a payment recorded ahead beside an own bill of the older month; every $0.00 again on a later bill; the user's answer on the day of a reminder. Form (f) and "two payments ahead" stay as named limits, worked from the history alone.
- For people who record each payment on its own month: in an account whose payments all stand, no figure changes except that a question may go away, and the higher figure never falls below what is owed; where bills print no statement date, a bill that may be an old one once more can leave a question (rule 9). Where a payment came back, a changed figure is listed and looked at.
- Storage: one figure for a bill, whatever the number of older months. Time: on a weekly bill of 26 cycles, with a return every nine weeks, no email takes more than about three times what it takes today, and a monthly bill of two years shows no difference a user could notice. (The note on bills that ask nearly every cycle stands; it is settled with S6.)

## 7. What the change does not touch

The other release blockers; the cards and their words (the question is C12's); what a payment or a return does to its own month; host integration. It adds no kind of change, no field and no migration: `note_owed` takes $0.00, and a record written before has none of them, which reads as today.

**Set right while the expected results were worked by hand** (`../scenarios/C18-S5/RULING-S-86.md`): the amount given again and the late payment in 3.1 and 3.2, and which exceptions a skip lifts in 3.4. Two people had worked the rows apart from the text alone, and the text or the trial was wrong in those places.

## 8. How the findings of the first check are answered

| Finding | Answer |
| --- | --- |
| S1, the newest month hides it | 3.3: the first figure that shows it, in date order. Both histories ask about October |
| S2, the five days | 3.2 and 3.3: kept, also for a later bill's $0.00 |
| S3, form (g) has no rule | 3.7, and a payment made after the notice is left out: the needless question is gone |
| A1, a skipped month | 3.3 |
| A2, A3, which bill, which month | 2.1 |
| A4, people who record each payment on its own month | 3.8 takes away the question it found; section 6 says what is claimed |
| A5, "named" | 3.6 |
| A6, missing limits | The first two are repaired; the third is a limit in section 4 |
| N1, N2, N4 | 3.4, 3.3, 2.3 |
| N3, $20 too low once | No longer lower than today after 3.3; three payments ahead, and a limit |
