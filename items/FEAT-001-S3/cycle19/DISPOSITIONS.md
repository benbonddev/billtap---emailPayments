# Outer cycle 19: dispositions and the rules of the repair (the coordinator, 2027-01-01)

Review: `REVIEW-19.md`. Not clear: three P1, three P2, one P3. The balance rules held. The findings are about **which payment or month an email is about**, mostly where the user's own mark stands beside emails. Each was read against the code and the specs; each is as the review says.

| # | Finding | By the owner's table (DC-22) | Disposition |
| --- | --- | --- | --- |
| 1 | An autopay that the user also marked as paid counts as two | Correctness defect | Repair now: A33 |
| 2 | The number of a receipt that confirms the user's mark is lost | Correctness defect | Repair now: A32 |
| 3 | A month the user deferred takes the next month's bill | Correctness defect | Repair now: A34 |
| 4 | One payment counts on two months | Correctness defect | Repair now: A35 |
| 5 | A second bounce asks which, and offers the dead payment | Correctness defect, small | Repair now: A36 |
| 6 | Two bills at one sender: a number that names a payment is not heard | A needless question, and X71's effect while it waits | With X71 (`BUG-005`), its first row. The review agrees. It changes a settled expected result (S-71 I) |
| 7 | Time on long accounts | – | S6, with the note on bills that ask nearly every cycle |

No question to the owner: none changes an approved financial behavior, and nothing here is a product choice. BillTap asks where the evidence can't decide.

## The rules (amendments A32 to A36 of `build/S3-DESIGN-NOTES.md`)

Second form, after a blind worker had worked the rows and read the rules (`REVIEW-BLIND-S-87.md`, part two): he found a gap in four of the five, each closed here by a sentence.

**A32. A mark keeps the identifiers of the emails that confirmed it.** The overlay gains two optional fields, the confirmation number and the schedule ID. The first of each that an email gives for that entry is kept, also where an earlier email gave none, and it stays when a later overlay takes its place.
- A receipt or a correction with that number or ID is about that entry, before any test by amount or date, as for an email payment: a receipt of the same amount is kept as evidence; of another amount it asks; after the entry has failed it is read as a receipt after a failure. A correction fails the entry, also where it names no amount.
- A *receipt* with another number than the entry's is not the same payment by amount and date (03: "with no conflicting one"). A *failure or return* whose number no record carries rules no entry out: the bounce email may bear a reference of its own.

**A33. A scheduled or assumed payment and the user's mark may be one transfer:** the same month and amount, the mark not recorded as another payment, and dated from the day the notice was sent, or five days before the scheduled day if that is earlier, to five days after the scheduled day.
- *Its receipt confirms it in silence.* The mark is then no "other payment", and the month counts one. From then on they are the pair that A4 knows: a return ends both.
- *It fails or is returned before any receipt.* The mark may be that payment, or one made instead: BillTap can't know. Rule 10 of C12 holds for it: where the mark is dated in that span and not after the day it failed, nor after the day the failure's email was sent if that is later, the higher figure leaves the mark out. $0 or $100, in both reading orders. A mark dated later is a payment of its own. The day that email was sent is kept on the payment (one optional field, beside `endedOn`).
- *It is canceled:* as built; the mark is the payment made instead. **Limit:** a user who marked an autopay that the biller then canceled reads paid until the next bill.
- A failure that names no number and fits both counts them as one.

**A34. The biller's months go by the biller's due dates.** A deferral moves a month in BillTap, and the biller knows nothing of it. `HostOccurrence` gains `originalDueDate`, the due date before a deferral, given whenever `deferred` is set. BillTap keeps it and never changes it (`../../FEAT-001/design/research/M-2.md`, "Deferral"; M-5), so it is one more field of the read for Phase 2, and no change to BillTap's data.
- Which month a statement opens, which a past-due amount or a $0.00 is about, which month is older than which, and "its due date" in rules 13 and 14 go by it. With it, rule 13's exception for "a due date the user moved" falls away.
- Reminders, the watch, and "a receipt on a deferred month asks" stay with the date in force. A window's "previous month" is the one before by the biller's dates.
- *A $0.00 past due dated before the day the user deferred the month to* may only say that the biller agreed to wait. That month is read with it and without it. Paid, it is $0 all the same; not paid, BillTap asks. From the new date on, a $0.00 is the biller's word as ever.
- Where the field is absent the date in force counts, as today.

**A35. One payment counted on two months.** An accepted email payment on one month, and on another month of the bill a standing entry of the user's with its amount, dated within five days, that no email of its own month pairs with or has confirmed, and that the user has not recorded as another payment: they may be one transfer. One to one, by date. The **later** of the two months is then read with its one and without it: BillTap asks there, until a newer figure settles it.
- *If that email payment comes back,* the entry may be it: the entry's month is read with the entry and without it (rule 10, across two months).

**A36. An ended payment gives way to a standing one.** A failure or return tied by amount and date, where exactly one standing payment (or entry) fits: a payment that had gone out and ended more than five days before the claim's date is not counted among those it could be about. One ended within the five days still is, for the claim may be a second notice of that end. One that never went out (scheduled) still is (S-82 (22)). This is the one exception to C10d's "live or ended". **Limit:** a second letter about the first bounce, without a date of its own and sent after a new payment, ends the new one: too high, never paid.

## Order of work

1. Expected results: `S-87.inputs.md`, worked by the coordinator (`S-87.md`) and, apart and blind, by one other; `RULING-S-87.md` governs. 2. The developer builds. 3. Outer cycle 20, a fresh blind reviewer.
