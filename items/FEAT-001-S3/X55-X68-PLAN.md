# X55 and X68: the plan and the budget

**Approved by the owner, 2026-12-31 (DC-23).** For the owner, 2026-12-30 (DC-22, point 7). Both must be repaired before S3 closes. Nothing starts before he approves the budget. **Slices 5 and 6 are built and cleared (2026-12-31), so the work can begin once he does.**

## What is wrong

**X55. BillTap keeps only the first $0.00 of a month.** You pay $60 of $100. November's bill says nothing is past due. The $60 bounces, and December's bill says again that nothing is past due. That second word settles it: $0 is owed. If BillTap reads the bounce last, it says $60. In other orders the same cause can hide money that is owed.

**X68. A payment recorded for a month ahead.** November is late. You pay $100 and record it for December, whose bill isn't out. The biller uses it for November, and then it bounces. $100 is owed for November. In the plain case BillTap asks. In ten other forms it says that November is paid. Four of them were found while Slice 5 was built and measured. One is common enough to matter: November's own bill says $0.00 before its due date, and then the payment bounces.

## The repair, kept small

1. **Keep every $0.00 with its date,** as Slice 5 already does for a month's own bills. The figure is then worked out from all of them, and the reading order no longer matters. This removes a special case.
2. **When a payment for a month ahead bounces, ask about the older month** that a bill or your answer had cleared after that payment was made. One plain rule in place of ten. It asks a little more often, and it never says "paid" there.

**What it does not do:** it works out no exact split between months, and it touches none of the other release blockers.

**What must hold:** the histories already listed in `fix-C18/CHIPS.md` (X55 and X68, with their controls), every expected result of Slices 5 and 6, the permanent short-history search without its exclusion for X68, and no new question for people who record payments on their own month.

## The work and the budget

| Step | Who | Counts against |
| --- | --- | --- |
| 1. The change to the design, two to three pages | The coordinator | – |
| 2. One independent check of that change, and of what it touches | One reviewer | 1 design assignment, 1 review cycle |
| 3. A second check only if the first finds something serious | One reviewer | 1 design assignment, 1 review cycle |
| 4. Expected results by hand, worked again blind | One writer, one checker | The build's own limits |
| 5. Build, then independent code review | The developer, one reviewer | The build's own limits |

**What this asks:** design assignments from 288 to 290, and design review cycles and returns from 42 to 44. No other limit changes. If the second check is not needed, it is not used.
