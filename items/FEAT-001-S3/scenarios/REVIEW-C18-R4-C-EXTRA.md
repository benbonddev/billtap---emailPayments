# Ten extra rows: blind working

Worked by hand from `rules/`, with the base records of `r/in/S-82.inputs.md` (and `b78` from `r/in/S-81.inputs.md`). No source code was read and nothing was run. K = October, L = November; money in cents. R4R = `REPAIR-4-RULES.md`; NOTES = `S3-DESIGN-NOTES.md`.

**Every row's money, rules and card kinds are settled.** The few points a test must not assert are listed at the end.

## Ends used
W = ordinary end, CE = correction end, both inclusive. The provisional opening of L is 11-15 - 21 = 10-25.

| Receipt mark on K | L statement | W | CE |
| --- | --- | --- | --- |
| 10-10 (rows 1 to 7) | 10-20 | min(11-14, max(10-20, 10-24)) = **10-24** | max(10-24, min(11-14, max(10-24, 10-25))) = **10-25** |
| 10-01 (rows 8, 9) | 10-12 | min(11-05, max(10-12, 10-15)) = **10-15** | **10-25** |
| 10-08 (rows 8, 9) | 10-12 | min(11-12, max(10-12, 10-22)) = **10-22** | **10-25** |

The return is 10-25 in rows 1 to 9: inside every CE and past every W. So the lone-pair question decides each of those rows.

---

## Rows 1 to 7

**Lone pair: no.** Two readings of one event count once only when they agree in every compared field (R4R, C10d). Each row differs in one of them, so the email gives one receipt and **two** corrections:

| Row | The `b77/0` reading differs in | Compared field |
| --- | --- | --- |
| 1 | failed, not returned | `kind` |
| 2 | sent, not payment | `dateMeaning` |
| 3 | 5000, not 10000 | the amount's cents |
| 4 | scheduled, not paid | the amount's meaning |
| 5 | `unsupported`, not `usd` | the amount's currency |
| 6 | one more identifier | each identifier's meaning and value |
| 7 | S1, not absent | `scheduleId` |

**Working, the same in all seven rows**
1. **Owner of the return's event.** `b77/0` has no payment recorded under it, so it has no owner. The one owner is `b77`/1, and there is one decision for the event, a `returned` one. In row 6 the extra identifier is `funding`, which never rules a binding out; the one `biller_account` value, 7715, matches both revisions.
2. **The return (10-25).** No payment is on record. The receipt's W is 10-24, so it is not `same_email`. Home cycle L (opened 10-20), open: `R6.open.alert`, outcome alert, nothing tied, no card. In row 7, S1 names nothing: the email has no notice and none is stored.
3. **The receipt R(10-10).** Every reading of the return is offered to it, and both are dated 10-25, past W 10-24. Neither ties, whatever its kind, amount or ID. The receipt is new, from the binding's label, and equal to the 10000 K owes: `R9.auto`.
4. **Card:** `payment_row`, actions undo and remove, low priority, for the new payment.
5. **Recorded:** one email payment of 10000 dated 10-10, source reported, one live allocation of 10000 to K. **Ended:** none.

| Rows | K owed | K remaining | K settled | K counted | L remaining |
| --- | --- | --- | --- | --- | --- |
| 1, 2, 3, 4, 5, 6, 7 | 10000 | **0** | yes | 10000 | 8000 |

Both index orders agree: the return is always decided before the receipt.

**What each row proves.** If the two readings were wrongly counted once, the pair would use 10-25: the return `R6.same_email`, the receipt `R9.kept_as_evidence`, and K owing 10000. So each row tells the two apart by money.

---

## Rows 8 and 9

**Lone pair: no.** Two receipts and one return.
- **Row 8 (`b78` paused).** R4R counts "every reading any of its bindings gives", and says a second receipt "from a sender the engine ignores, counts". A paused binding is still one of the bill's bindings; its claim is only ignored.
- **Row 9 (`b78` ruled out by its account number).** R4R says so directly: a receipt read by a binding whose account number rules this bill out counts too, and its only effect is the ordinary end.

**Working**
1. **The return (10-25).** Past 10-15 and past 10-22, and no payment is on record. Home cycle L (opened 10-12), open: `R6.open.alert`, nothing tied, no card.
2. **R(10-01) by `b77`/1.** The return is past its W of 10-15. New, on K, 10000 against 20000 owed: below. `R9.ask`, outcome ask.
   - **Card:** `partial`, actions `record_partial` and `whole_bill`, medium priority, `verified: true`, for bill77 on K, amount 10000, date 10-01. It names no payment.
3. **R(10-08) by `b78`.**
   - Row 8: a paused binding is not bound: `R4.unbound`, ignore. No card.
   - Row 9: the claims' one `biller_account` value, 7715, differs from 1111, so `b78` is ruled out and no candidate is left: `R9.no_owner`, ignore. No card.
4. **Recorded:** nothing. **Ended:** none.

| Rows | K owed | K remaining | K settled | K counted | L remaining |
| --- | --- | --- | --- | --- | --- |
| 8, 9 | 20000 | **20000** | no | 0 | 8000 |

All six index orders agree: only one of the two receipts can ask or be recorded.

**What these rows prove.** Money does not tell the two readings apart: as a lone pair K would still owe 20000. The rules do. As a lone pair the return would be `R6.same_email` with no alert, and R(10-01) `R9.kept_as_evidence` with no card. A test must therefore assert the alert and the ask, not only the money.

---

## Row 10

**Lone pair: the question does not arise.** The email holds a receipt and no correction, and no reported failure is supplied. No watch end is read either: `h0` has already failed, so its failure date is what counts.

**Working**
1. **K before the email.** The failed overlay makes `h0` count nothing (07, "What counts"), so K owes 10000 and is open, though the host shows it settled.
2. **Relation.** An entry that failed by its overlay is a failed payment for a receipt (NOTES A15 (3), A31 (2)). Equal amount, same date (10-10), and the receipt is on or before the failure (10-10 <= 10-20): `failed_on_or_before`.
3. **Trust.** The signature failed, so trust is `mismatch`, and `R9.kept_as_evidence` does not apply (R4R, C10e). The receipt falls to `R9.ask`, outcome ask.
4. **Card:** `receipt_after_return`, actions `record` and `reject`, medium priority, `verified: false`, no link, reason `receipt_of_returned_payment`. It names the user's entry `h0` (in the card's `payments`) and no email payment. It comes before any amount-based card.
5. **Recorded:** nothing. **Ended by this email:** none; `h0` was already failed on 10-20, and its overlay is unchanged.

| Row | K owed | K remaining | K settled | K counted | L remaining |
| --- | --- | --- | --- | --- | --- |
| 10 | 10000 | **10000** | no | 0 | 8000 |

There is one event, so one order.

---

## What a test must not assert
- **Rows 1 to 7:** the wording reason of the `payment_row` card. The rules I have do not name it.
- **Rows 8 and 9:** the wording reason of the `partial` card, for the same cause.
- **Every row:** a card for the alert. How an alert is presented belongs to a later slice (NOTES A11 (3)).

As in S-82, assert that every decision replays to the same outcome and rule, and that the inputs are not mutated.

## Points in the inputs to fix
1. **`b78` is not in S-82's base records.** Use the record in `S-81.inputs.md`: revision 1 on `bill77`, every field as `b77`/1, `probation false`, `autoLevel auto`. Row 8 changes only `status` to `paused`; row 9 changes only `accountSuffix` to 1111.
2. **Row 10, the overlay's date.** 10-20 must be stored as the date the entry **failed**, not as a corrected paid date. Read as a paid date it would put `h0` ten days from the receipt, and the two would not tie.
3. **Row 10, the host.** With `h0` settled on it, host K has remaining 0 and state settled. The overlay does not change the host.
4. **Row 5.** Keep the amount's cents at 10000 and change only the currency, so the row tests one field.
5. **Row 2.** Keep the event date at 10-25 and change only `dateMeaning`, for the same reason.
