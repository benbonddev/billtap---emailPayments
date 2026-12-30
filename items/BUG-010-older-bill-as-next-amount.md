---
id: BUG-010-older-bill-as-next-amount
type: bug
title: An older bill sent again with no date is taken for the next month's bill before that bill is out, and gives that month its amount
state: queued
severity: P2
confidence: high
groups: []
group: null
found_by: FEAT-001-S3
parent: null
investigation: pending
disposition: owner
exposure: null
release_blocking: true
resolves: X76
decided: "DC-21, 2026-12-30: unrelated discoveries are recorded as separate release-blocking defects. The owner's yes by name is due with the final design approval."
---

Known as **X76** in `items/FEAT-001-S3/fix-C18/CHIPS.md`. Found on 2026-12-30 while C42's fourth correction was tested: the check "the same history without its repeated emails never gives a higher figure for any month". The design of the repair is not begun: what is expected below is what the owner's principles and the specs require, not a chosen rule.

## Reproduction

A monthly bill of $100, due on the 15th. Every email is from the bound sender and verified.

| Day | Email or payment | The biller's account | BillTap today | With C12 |
| --- | --- | ---: | --- | --- |
| Oct 1 | Bill: $100.00 | $100 | October $100 | October $100 |
| Oct 3 | $50 paid | $50 | October $50 | October $50 |
| Oct 12 | Bill: $50.00 | $50 | October $0 | October $50 |
| Oct 18 | That bill once more, with no date at all | $50 | October $0, **November $50** | October $0 or $50, **November $50** |

November's bill is not out yet and will be for $100. On a bill of one price BillTap had $100 for November before the email. If the user then pays $50 for November ahead of its bill, today's code reads November paid. With C12 it asks on a bill of one price, $0 or $50, and reads paid on a bill that varies.

It ends when November's own bill is read. Nothing for November is owed before that bill is out, so no debt is hidden on that day. The harm is a wrong amount for the month ahead, and a "paid" that has to be taken back if November's bill is never read.

## Why it happens

An email with no date at all goes to the month after the last due date (as built). C12's rule 9 reads what such an email gives again both with it and without it, but for one thing, which it says: an amount of the month's own where that month has no other one. The email is then the month's only bill, and an own amount goes before BillTap's.

## Expected behavior

- An email that may be an older month's bill once more gives the next month no amount as a fact. BillTap keeps its own amount where it has one, or shows both, or says that the bill isn't out yet.
- A real first bill with no date and an amount equal to the month before still works. It is the common case of a biller that prints no dates and has one price.

## Components

`src/engine/combine.ts` (`ownOfOlder`, `without`), and what a bill of an unknown price shows before its bill.

## Acceptance

- The table above on both kinds of bill, in every reading order.
- The permanent short-history search without its exception for X76 (Slice 5).
- No new question in an ordinary month of a biller that prints no dates and keeps one price.

## Does it undermine C12?

No. C12 leaves it as built and says so in rule 9. Every history that shows it ends with November's own bill.
