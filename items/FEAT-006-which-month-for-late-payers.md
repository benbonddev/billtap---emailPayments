---
id: FEAT-006-which-month-for-late-payers
type: feature
title: Ask "which month?" less often of users who pay late or weekly
state: queued
groups: []
found_by: FEAT-001-S3
parent: null
---

## What was seen

When a receipt comes and two months of a bill are open, BillTap asks which one it pays. The specs say so (03, "Oldest open cycle first"; 05, CYC-05), and it is always safe. Nobody had counted how often. On made-up ordinary accounts, each payment marked by hand and a receipt for each (FEAT-001-S3, `cycle20/REPORT.md`, 2027-01-02):

| Account | Receipts that bring some question, of 960 |
| --- | ---: |
| Monthly, paid on time | 0 |
| Monthly, 1 to 10 days late | 80 |
| Monthly, 11 to 25 days late | 702 |
| Monthly, always a month behind | 832 |
| Weekly, paid on time | 239 |
| Weekly, 1 to 3 days late | 674 |

These are made-up accounts, and each marks every payment by hand as well. How many real users pay like this is not known.

## To evaluate

The biller itself usually puts a payment on the oldest month. Whether BillTap may do the same in silence, where the payment equals one month's amount, would change an approved behavior: the owner's decision, not a repair. It touches X64 and X75.

**Also** (outer cycle 21, F4): on a weekly bill, the user marks this week, and last week's receipt is at most five days older. This week then shows $0 or $100 until its own receipt comes, about once in 30 weeks for a user who marks some weeks by hand. A35 uses five days whatever the cycle's length.

**And** (outer cycle 22, A43): on a weekly bill, two real payments within five days of each other bring "the same payment, or a second one?", about one receipt in eight for a user who pays on irregular days (`FEAT-001-S3`, `cycle22/REPORT.md`). At a biller that gives a payment a new number when it posts, each payment of a weekly bill asks once. To evaluate: whether BillTap may learn from the user's answers that a biller does this.
