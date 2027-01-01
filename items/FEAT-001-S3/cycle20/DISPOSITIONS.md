# Outer cycle 20: dispositions and the rules of the repair (the coordinator, 2027-01-01)

Review: `REVIEW-20.md`. Not cleared: no P0 or P1; four P2, two P3. Cycle 19 had three P1. Each was read against the code and the specs, and is as the review says.

| # | Finding | By the owner's table (DC-22) | Disposition |
| --- | --- | --- | --- |
| 1 | The user marks an autopay, the biller moves it, it fails: the month reads paid | Correctness defect, where A33 meets a moved notice | Repair now: A37 |
| 2 | On a card, a later email's other figure replaces the one the user tracks | Correctness defect | Repair now: A39 |
| 3 | One month behind: one payment pays two months | Correctness defect | Repair now: A38 |
| 5 | On a reconciled month A33 finds nothing | Correctness defect, one line | Repair now: A40 |
| 4 | Two equal halves with different numbers count as one | Uncommon; it says too much is owed and the reminder stays on | Ticket X79. The obvious repair would count one transfer twice, as the review found by trying it |
| 6 | A mark with its own receipt is still taken for the failed autopay | A needless question, uncommon | With X79 |

No question to the owner: no approved financial behavior changes, and nothing here is a product choice.

## The rules (amendments A37 to A40 of `build/S3-DESIGN-NOTES.md`)

**First form.** `RULING-S-88.md` holds what changed after the expected results were worked, and governs.

**A37. A scheduled payment that the biller changes stays what it is.**
- *It stays on its month* while its new day is no later than five days after that month's due date. The user's mark of it (A33) settles the month but doesn't push the payment on to the next one. A later day is placed as today.
- *A33's span counts from the first notice.* The payment keeps the earliest day on which any notice of it was sent, in one optional field, in whatever order the notices are read. Which notice is the newest (A22) goes by the field there is.
- **Limit:** the biller changes the *amount* after the user has marked the old one. The mark is then another amount, and A33 doesn't tie them. The failure is still told.

**A38. A receipt that would pay an older month, while a mark on a later month may be that payment, asks.** A receipt not tied to any payment, about to be recorded on a month by itself; on a *later* month of the bill a standing entry of the user's with its amount, dated up to 14 days before the receipt, that no email has confirmed or pairs with. It may be one transfer (03, "Possible match": "Ask when it could belong to more than one payment"). The question is the one there is for a receipt beside the user's entry. Within five days the entry is found already, as built.
- **Limit:** the mark is on the *older* month and the receipt goes to the later one. A user who catches up does just that with two payments, so BillTap records it in silence.

**A39. A card's amount is the figure the user tracks** (02, "Field meaning"; 05, EXT-19). An email's figure of another meaning stands in for it only while the month has none of the tracked meaning, whatever order the emails are read in, and whatever their days. It is kept with one optional mark that says so, and one reader of a month's own figures leaves it out as soon as a tracked one is there.
- So on a card tracked by its statement balance, "amount due" gives nothing once the balance is known: not an amount, and not a $0.00 either, which may only say that the minimum is paid.
- On a card tracked by its minimum, a *balance* of $0.00 still settles: nothing at all is owed.
- A bill with no `cardTarget` is read as today. The host always gives it for a card (07, "Bill model"): a line for CONTRACTS.
- A *past-due* amount on a card stays X78.

**A40. What A33 and A35 read without an entry, they also add back to BillTap's own remaining amount** on a reconciled month, up to what is owed.

## Order of work

1. Expected results: `S-88.inputs.md`, worked by the coordinator (`S-88.md`) and, apart and blind, by one other; `RULING-S-88.md` governs. 2. The developer builds, and closes the gaps in the random search that the review names. 3. Outer cycle 21, a fresh blind reviewer.
