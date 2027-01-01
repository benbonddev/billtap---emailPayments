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

**A32. A mark keeps the number of the receipt that confirmed it.** The overlay gains one optional field, the confirmation number. It stays when a later overlay takes its place.
- A receipt or a correction with that number is about that entry, before any test by amount or date, as for an email payment: a receipt of the same amount is kept as evidence; of another amount it asks; after the entry has failed it is read as a receipt after a failure. A correction fails the entry, also where it names no amount.
- An entry with another number than the claim's is not the same payment by amount and date (03: "with no conflicting one").

**A33. A scheduled or assumed payment and the user's mark may be one transfer.** The same month and amount, dates within five days, the mark not recorded as another payment.
- *Its receipt confirms it in silence.* The mark is then no "other payment", and the month counts one.
- *It fails or is returned.* The mark may be that payment, or one made instead: BillTap can't know. So rule 10 of C12 holds for it: where the mark is dated within five days of the scheduled date and **not after the day it failed,** the higher figure leaves the mark out. October $0 or $100, in both reading orders. A mark dated after that day is a payment of its own.
- *It is canceled:* as built. The mark is the payment made instead.
- A failure that names no number and fits both counts them as one.

**A34. The biller's months go by the biller's due dates.** A deferral moves a month in BillTap, and the biller knows nothing of it. `HostOccurrence` gains `originalDueDate`, the due date before a deferral, given whenever `deferred` is set. BillTap keeps it and never changes it (`../../FEAT-001/design/research/M-2.md`, "Deferral"; M-5), so it is one more field of the read for Phase 2, and no change to BillTap's data. Which month a statement opens, which month a past-due amount or a $0.00 is about, and which month is older than which, go by it. Reminders, windows, the watch and "a receipt on a deferred month asks" stay with the date in force. Where the field is absent the date in force counts, as today.

**A35. One payment counted on two months.** An accepted email payment on one month, and on another month of the bill a standing entry of the user's with its amount, dated within five days, that no email of its own month pairs with and that the user has not recorded as another payment: they may be one transfer. One to one, by date. The **later** of the two months is then read with its one and without it: BillTap asks there, until a newer figure settles it.

**A36. An ended payment gives way to a standing one.** A failure or return tied by amount and date, where exactly one standing payment (or entry) fits: a payment that had gone out and ended more than five days before the claim's date is not counted among those it could be about. One ended within the five days still is, for the claim may be a second notice of that end. One that never went out (scheduled) still is (S-82 (22)).

## Order of work

1. Expected results: `S-87.inputs.md`, worked by the coordinator and, apart and blind, by one other. 2. The developer builds. 3. Outer cycle 20, a fresh blind reviewer.
