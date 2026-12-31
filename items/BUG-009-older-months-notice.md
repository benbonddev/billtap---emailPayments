---
id: BUG-009-older-months-notice
type: bug
title: A past-due notice about an older month is given to the newest month that has come due, and can lower what that month owes
state: queued
severity: P1
confidence: high
groups: []
group: null
found_by: FEAT-001-S3
parent: null
investigation: pending
disposition: owner
exposure: null
release_blocking: true
resolves: X75
decided: "Proposed as release-blocking by the coordinator, 2026-12-30, by the standard the owner set for X66 and X67 (DC-18). The owner's yes by name is due with the final design approval."
---

Known as **X75** in `items/FEAT-001-S3/fix-C18/CHIPS.md`. Found on 2026-12-30 by closing review C41 (its F3). The design of the repair is not begun: what is expected below is what the owner's principles and the specs require, not a chosen rule.

## Reproduction

A monthly bill of $100, due on the 15th. Every email is from the bound sender and verified. The same on a fixed bill and on one that varies.

| Day | Email or payment | The biller's account | BillTap today, and with C12 |
| --- | --- | ---: | --- |
| Oct 1 | Bill: $100.00 | $100 | October $100 |
| Oct 10 | $60 paid | $40 | October $40 |
| Nov 1 | Bill: $100.00, and $40.00 past due | $140 | October $40, November $100 |
| Nov 16 | A past-due notice with that date: $40.00 past due. It means October | $140 | October $40, **November $40** |
| Nov 18 | $40 paid on each | $60 | **October $0, November $0** |

False "paid" from Nov 18 until the next bill or notice. From Nov 16 the total is $60 short. The same for a notice with no date that gives an amount for the first time.

**Not this defect:** the same notice sent once more with no date, where an email had given October that amount before. C12's rule 9 reads that both ways and asks (row (73)).

## A second form: the bill itself, sent again after its due date

Found on 2026-12-31 by the deep short-history search of Slice 5 (`items/FEAT-001-S3/build/C18-S5-REPORT-2.md`, D1). The same bill of $100:

| Day | Email or payment | The biller's account | BillTap before the slice, and with it |
| --- | --- | ---: | --- |
| Sep 1, Sep 5 | September's bill: $100.00; $60 paid | $40 | September $40 |
| Oct 1 | October's bill: $100.00, and $40.00 past due | $140 | September $40, October $100 |
| Oct 20 | October's bill once more. It prints only its due date, Oct 15: $100.00, and $40.00 past due | $140 | September $40, **October $40** |

The email says which month it is for, and that its past due is something else than that month's $100. So here nothing needs asking: the past due belongs to the month before the one whose due date is printed. The developer tried that reading outside the slice; the report gives what it moved.

## Why it happens

A notice belongs to the latest month that came due before its date (`pastDueCycle`; NOTES A28 (4)). It then becomes that month's balance, lower or higher (03:161). A biller that counts a month as late only some days after its due date still means the older one.

## Expected behavior

- A notice about an older month never lowers a newer one.
- Where BillTap can't tell which month it means, and that changes what is owed, it asks, and the reminder stays on.
- A notice that does mean the newer month still works as today.

## Components

`src/engine/owner.ts` or `src/engine/decide.ts` (which month a past-due claim is given to), `combine.ts` (what it does to the balance). To be designed with X64, which must settle what one past-due amount says of several open months.

## Acceptance

- The table above, and the same on a bill that varies, in every reading order: never less than $140 on Nov 16, nor less than $60 on Nov 18; asking is allowed.
- The second form, in every reading order: October $100.
- With November in part paid, with nothing left on October, and with an amount that fits both months.
- The program `every-kind-of-email` draws a second open month beside the paid one.

## Does it undermine C12?

No (closing review C41). With the notice given to October, both figures are right.
