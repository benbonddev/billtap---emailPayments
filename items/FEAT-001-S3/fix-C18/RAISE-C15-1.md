# C15-1

### 1. High (blocking): a return's alert is given up for a receipt while the same payment is still recorded
**Area:** Slice 4, C10d conditions (i) and (ii), alert side (`namesReceived`, link `same_email`). **verdict-class:** minor-local

**Problem.** Both conditions look only at *fitted* receipts, those the return reaches. Neither checks that every receipt of that payment will be kept as evidence. The return is decided first (rank 2, receipts rank 4, `claimOrder.ts`), so its alert is gone before the receipts are decided.

**Route A: a second receipt of the same payment is just out of reach.** One email, all claims $100, no numbers, one current accepted sender, all acted on:
- October is due Oct 15 and owes 10000. November is due Nov 15, with a stored statement dated Oct 12.
- Receipts are dated Sep 19 and Sep 24. The payment-dated return is Oct 25.

Trace (verified: `relate.ts:114-142`, `owner.ts:362-365, 509-519, 560-569, 733-739`, `decide.ts:167-207`):

| Receipt | Ordinary end | Correction end | Return Oct 25 |
|---|---|---|---|
| Sep 19 | Oct 12 | Oct 24 (35-day cap) | not reached |
| Sep 24 | Oct 12 | Oct 25 | reached |

- The only fitted receipt is Sep 24, so (i) holds trivially. There is no other failure, so (ii) holds.
- The return becomes `R6.same_email`, which is an Ignore with no card or alert (`rules.ts:91-93`).
- The Sep 19 receipt is tied to nothing, so it goes to placement:
  - With October's window open (for example its own statement of Sep 12 stored) and the Auto conditions met, it is recorded by Auto.
  - Otherwise it asks, and a tap records it.
- The Sep 24 receipt attaches to that payment, or is kept if read first.
- **Result:** October shows $0 owed, the payment was returned, and nobody is told.

Comparison:
- **At baa5d7c**, the Sep 24 receipt's end is Oct 12, so the return alerts.
- **In separate emails**, the stored Sep 19 payment ends Oct 24, so the return alerts.

Row 10z3 (8) pins these same dates, but only with the Sep 19 payment already stored. No row has both receipts in the email.

**Route B: another correction in the email changes the receipt's cycle after the alert is given up.** Same November statement:
- September is due Sep 15 and settled by a stored payment of a different amount.
- Event 0 is the $100 return of Oct 25. Event 1 is a failure that ends the September payment, by its number. Event 2 is a $100 receipt of Oct 1.

Trace (verified):
- When the return is decided, the receipt belongs to October. Its end is Oct 25, so the return is `same_email`.
- Event 1 then reopens September. `assignReceipt` now gives September first, with cycles [Sep, Oct] (`owner.ts:583-586`).
- The receipt's end falls to Oct 15, so it is no longer tied and it asks.
- With events 0 and 1 swapped, the return alerts. So index order decides whether the user is told.
- (ii) misses this because the other failure is not tied to the receipt.

**Amendment (proposed).** State the invariant: *the alert is given up up to the later end only if every receipt of the email that reports that payment will itself be kept as evidence*. Otherwise the ordinary end applies. Concretely:
- (a) Extend (i): any receipt of the email about this bill that reports the same payment as a fitted receipt must itself be fitted. If one is not, use the ordinary end on both sides.
- (b) Extend (ii): no other correction of the email about this bill ends a payment on record.
- (c) Add both routes to 10z4, in every index order. For route A, include the Auto form and the asking form.
