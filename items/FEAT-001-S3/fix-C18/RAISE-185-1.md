# RAISE-185-1

05_GATE-7.md, Missing Element 1, verbatim there. Runs added by the coordinator at the same source, `evidence/v12/arrival-orders.cjs`. Synthetic. October owes $200 (the last row $100), the next statement is dated Oct 20. $100 paid Oct 10, $50 paid Nov 1. A receipt that asks is recorded, as if the user tapped Record. Counts are delivery orders by what October still owes.

| History | Owed if every return is believed | Before C10a (2c14f48~1) | Built (baa5d7c) | Floor read as paid (C10c, C10d) | No payment floor (C10d kept) |
| --- | ---: | --- | --- | --- | --- |
| both receipts, both returned (Nov 2, Nov 3) | $200 | $100 in 24 | $200 in 2, $100 in 22 | $200 in 10, $100 in 14 | $100 in 24 |
| both receipts, the $100 returned Nov 2 | $150 | $50 in 6 | $150 in 2, $50 in 4 | $150 in 4, $50 in 2 | $50 in 6 |
| both receipts, the $100 returned Oct 25 | $150 | $50 in 6 | $150 in 3, $50 in 3 | $150 in 6 | $150 in 6 |
| one receipt, returned Oct 25 | $100 | $0 in 2 | $100 in 1, $0 in 1 | $100 in 2 | $100 in 2 |

With no payment floor, three more accepted S-77 rows change (`floor-open`, `floor-settled`, `floor-pair`), and with payments already stored and no next statement, two payment-dated returns still differ by order through the ordinary end (216 of 12000 generated cases; 0 with the floor read as paid; 271 as built), which is X42's defect.
