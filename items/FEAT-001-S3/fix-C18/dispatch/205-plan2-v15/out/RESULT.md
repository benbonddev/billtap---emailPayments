verdict: complete

All twelve missions (M01-M12) are answered against their contracts at f982b89, with the limits below. M05 also compares baa5d7c.

Checks on a disposable copy: 35 suites / 1313 tests passed; typecheck passed; probes passed. Registered roots were not modified.

Main facts:
- A return or failure that matches no stored payment but matches a receipt claim in the same email gives `R6.same_email`: no change, card or effect. In the shared setup that receipt is kept, also with nothing shown.
- With two receipts carrying the same number, 12 of 110 executed M11 groups differ by event-index order (whether a $100 `another_payment_email` question appears). Recorded payments are the same in both orders.
- For R1 dated Oct 10, the same-email window ends Oct 25 for an acted-on return or failure dated by payment, and Oct 24 otherwise. At baa5d7c it ends Oct 24.
- No claim extractor and no card-answer handler exist in the tree; those behaviors are specified only.

Limits (none blocks a mission):
- M01: which receipt shapes real extraction produces is unresolved. No claim-level test of a receipt with no amount was found.
- M06: the single `:owner` case is derived, not run.
- M10: answer behavior, including whether an answer consults known failures, is unresolved. The spec files were searched, not each read in full for this.
- M12: individual assertions of parameterized rows are summarized by block.

Further work requests:
- Optional probe in FOLLOWUP.md, item 1.
