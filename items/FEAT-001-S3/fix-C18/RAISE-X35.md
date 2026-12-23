# RAISE-X35

From IMPACT-c11-g3.md ("Arrival order", D11) and IMPACT-c11-g4.md (M13.4), confirmed by the designer's run of `evidence/v12/receipt-return-order.cjs`. Synthetic.

One bill, October cycle owing $100, November cycle with a stored statement dated Oct 20. One receipt for $100 dated Oct 10. One return for $100, payment-dated Oct 25, no number. What October still owes at the end, by engine revision:

| Delivery | Before C10a (2c14f48~1) | Built C10a (baa5d7c) |
| --- | --- | --- |
| receipt, then return | 0 | 10000 |
| return, then receipt (the return supplied in `reportedFailures`) | 0 | 0 |
| both in one email | 0 | 0 |

C10a extended the end date in `resolveCorrection` only. `watchedAt`, which ties a receipt to a failure already read or read beside it, kept the ordinary end. NOTES A23 (3) had made the two one rule. The frozen C10a text says not to extend "same-email hypothetical receipts, credit or reported-failure watches", and the accepted S-77 row `same-email-hypothetical` (`reviewCycle18.test.ts:2530`, mode same-email) pins that exclusion. The mode `reported` in the same test has no receipt and is not affected.
