# X55 and X68: the change to the design

**For one independent check (dispatch 289).** Approved as a plan by the owner (DC-23, D-023; `../X55-X68-PLAN.md`). Base: the approved handoff `../fix-C18/08_HANDOFF.md` (digest `sha256:56d6d66c…`, left as it is) with `../build/C18-S5-RULING-1.md` to `-4.md`, and the engine at 6c930c3. This page changes contracts C10b and C12 where it says so and nowhere else. Every example is $100 a month, worked by hand.

## 1. The two rules

**A. Every $0.00 is kept with its day (X55).** When a statement says that nothing is past due, that clears every older month. Today BillTap keeps one such day for a month, the first. From now on it keeps each of them, and works the month out from all of them in date order, as it already does for the month's own figures. The reading order then no longer matters.

**B. Money recorded on a later month that comes back may be owed for an older one (X68).** A payment recorded on a later month, made by the day that something showed the older month owing less than its own payments explain, may have paid the older month. If that payment comes back, the older month may owe it again: BillTap asks. "Something" is a bill, a past-due notice, a $0.00 or the user's answer.

## 2. Rule A in full

1. *What is kept.* A statement's $0.00 past due, with a day (its statement date, or the day it was sent where it prints none), on a bill that is not a card tracked by its statement balance. It is kept once, as `note_owed` of $0.00 with the marks every figure carries (`sent`, `undated`), on the **newest month that it clears**: due before that day, not the statement's own month, not canceled, its details not removed. It is kept there also where that month is already settled, closed or skipped.
2. *Who reads it.* That month, and every older month due before that day. So nothing is copied from month to month. One that follows another kept $0.00 says nothing more, and may be left out of the work, where nothing between them could have left the month owing again: no return or refund on the bill, and no payment, figure or answer of the month's own (a payment of the next five days counted).
3. *What it replaces.* Rule 9's "the older month rests on the newest bill of the later month before it that showed nothing past due" and the field that carried it (`zeroAgainOf`) go. A $0.00 that only bills with no date gave, each of which may repeat an earlier bill of that amount that had shown nothing past due, is read with it and without it. The others stand.
4. *What stays as built.* When a month closes, its closing day, what reopens it, and the conditions of C10b. "The newest $0.00" in those conditions now means the newest kept one. A skipped month's fall at such a $0.00 leaves out what had already left it with the skip (rule 14, as for the skip itself).

| History | Today | With A |
| --- | --- | --- |
| October: $60 paid Oct 5. Nov 1 and Dec 1: nothing past due. The $60 returned Nov 20 | $0, or $60 if the return is read last | $0 in every order |
| *Control:* the same without the bill of Dec 1 | $60 | $60 |
| October: a notice of $50 past due on Nov 2, and the user skips it. Nov 6: $100, nothing past due. $50 paid for November on Nov 8 | November $50 or $100 | November $50: October was clear before that payment |

## 3. Rule B in full

It replaces rule 14's "If such a payment then comes back", and the last sentence on X68 in "Into this month".

1. *What shows it.* (a) A fall of the older month, as rule 14 defines it: its own statement, a past-due notice, a $0.00, each dated at any time, also before its due date. (b) The user's answer, below the most that BillTap had the month owing. (c) The month's first bill, where nothing says what the month costs: it may have been lowered already.
2. *Which payments.* Recorded on any later month, dated by that day, standing then, returned since.
3. *How much.* The payment, and no more than the fall. Each payment came back once, so it is counted once: on the newest month that shows it, and there on the first figure that does. (c) counts only what (a) and (b) leave.
4. *Where the later month speaks for itself, it is believed:*
   - Its own dated statement, read between that day and the return, leaves it open: its own figures say it already. Once a newer figure of it settles them, only what that figure leaves out may be the older month's.
   - The user has said since the return what the later month owes.
   - It was shown clear on that same day: only what was paid on it beyond its bill, less what of that still stands.
   - An answer about the older month, while the later month's bill was out: only as far as BillTap had the older one owing for certain.
   - None of these holds for a later month that the user skipped. A skip says nothing about the older month.
5. *How it is read.* As a payment of the figure's day that ended on the day of the return. Money carried in from several months is read three ways: all of it, only what came back, none. (Today: all or none.)
6. *Never* for a month that no email, payment or answer has named (limit 10), and never as certain: the lower figure stays.

| History | Today | With B |
| --- | --- | --- |
| October $100 of Oct 1. $100 paid Oct 3 for November. October's own $0.00 of Oct 6. Returned Oct 9 | $0 | October $0 or $100 |
| October not paid. Nov 1: $100, and $100 past due. $100 paid Nov 3 for November. Nov 8: $100, nothing past due. $100 paid Nov 9 for December. "Nothing due" for November on Nov 10. The payment of Nov 9 returned Nov 20 | $0 | November $0 or $100 |
| October not paid. $100 paid Nov 3 for November. Nov 8: $100, nothing past due. Returned Nov 10. A notice of Nov 17 for November: $100 | October $0, November $100 | October $0 or $100, November $100 |
| September not paid. Oct 1: $100, and $100 past due. October paid three times. Nov 1: $0.00, nothing past due. One payment returned Nov 10. The user skips October | November $0 or $100 | The same. September is not asked about: the other extra payment covers it |
| *Control:* the first, the payment recorded for October | $100 | $100 |
| *Control:* every payment on its own month, one returned | as built | the same |

## 4. Limits, stated

- **A charge that no email named hides a part (X68, form (f)).** October's $100, $50 paid for November, a notice of $100 past due for October after a $50 charge nobody told BillTap of, the $50 returned: October $100, and $150 is owed. The figure did not fall, so nothing shows that the payment was October's. It is never "paid" by that alone, but the rest can be paid: October's $100, $100 paid for November, October's own bill of $40 after a $40 fee, the payment returned, $100 paid for October: $0 against $40. It lasts until the next bill. BillTap can't know.
- **A month the user skips owes nothing,** whatever comes back of it, as built (C12).
- **An account where BillTap knows no price,** and the month had its own payment by its first $0.00: what was paid too much on an *older* month and came back is not seen, as built (rule 14, "Where nothing says the month's amount"). Rule B covers the same from a *later* month.
- Limits 8, 9 and 10 stand unchanged.

## 5. Expected results that move

1. S-76's controls, "the change list" alone: one more `note_owed` of $0.00. No figure moves. A supplement, derived and reviewed first. The same for S-14 CYC-29's list.
2. C18-12 rows 73-01, 73-02, 73-04, 73-05, 73-08 and 73-16b: their mark `x55` goes; they give their hand-worked figure in every order.
3. C18-12 24-07 to 24-10: the month also keeps the $0.00 of Nov 5.
4. The list of fields a month hands over: `zeroAgainOf` is gone.
5. In the designers' own rows, "a month with no charge": October skipped, a notice, a $0.00, then a payment: November $0 in place of $0 or $50 (the kind of the third history of section 2).

Every other expected result of Slices 1 to 6 stays as written.

## 6. Acceptance

- The histories of `../fix-C18/CHIPS.md`, X55 and X68 (a) to (e) and (g) to (j), and both tables above, on both kinds of bill where the figures allow, in every reading order, each with its control. Form (f) gives what section 4 says.
- Every expected result of Slices 1 to 6, but for section 5.
- The permanent short-history search **without its exclusion for X68**, with three kinds added: a payment recorded ahead beside an own bill of the older month; every $0.00 again on a later bill; the user's answer on the day of a reminder. Form (f) stays as a named limit, worked from the history alone.
- No new question for people who record each payment on its own month.
- Storage: one figure for a bill, whatever the number of older months. Time: on a weekly bill of 26 cycles, with a return every nine weeks, no email takes more than about three times what it takes today, and a monthly bill of two years shows no difference a user could notice. (The note on bills that ask nearly every cycle stands; it is settled with S6.)

## 7. What the change does not touch

The other release blockers; the cards and their words (the question is C12's); what a payment or a return does to its own month; host integration. It adds no kind of change, no field and no migration: `note_owed` takes $0.00, and a record written before has none of them, which reads as today.
