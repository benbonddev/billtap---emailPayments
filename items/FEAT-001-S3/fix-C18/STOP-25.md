# STOP-25: the review limit is reached (40 of 40 cycles, 285 of 285 assignments)

2026-12-29. Closing review C40 (dispatch 285, digest 640fbc95): good with targeted amendments, minor-local. Two High, two Medium. The text is not cleared, and DC-17 asks for an independent review of every material correction. No cycle and no assignment is left, so nothing further is dispatched without the owner's word.

**What C40 found**
1. High: a reminder that prints no date at all, with "$0.00 past due", clears an older month whose payment had bounced. As built too.
2. High: a second bill, the payment left out marked a day after it: $0 with $50 owed. One bracket in rule 2 (item 14) is the cause.
3. Medium, words: the limit on a payment recorded late is narrower than its cause.
4. Medium, words: the owner's page misses "What went into a later month and out again".
Outside the design: the release gate can pass in two more ways.

**What was checked since, on the trial only; the design text is unchanged**
- Both High findings confirmed by run. With the two corrections 28 of 28 checks worked by hand agree (`rows-of-C40`), and `rows-of-C39` still 66 of 66.
- A search over every short history with emails that print no date shows two more of the family of finding 1: a repeated $0.00 clears its own month after a bounce, and a repeated past-due amount is taken as newer than the bounce. No earlier program drew such an email.
- Direction for the design, not yet designed: an email that prints no date and gives again what the last bill gave is that bill, sent again, and is read as of that bill's day (03:161, "processing the same statement again changes nothing").

**Asked of the owner:** two more cycles (42) and two more assignments (287). No other limit moves. The build needs more assignments later; that is asked with the final approval.

**Lifted 2026-12-29 by DC-20** (`../OWNER-2026-12-29.md`): 42 cycles, 287 assignments; C42 only for amendments, and after it no further raise as a matter of course.
