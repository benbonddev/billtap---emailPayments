---
id: BUG-011-older-bill-over-a-zero
type: bug
title: An older bill sent again with no date is taken for the next month's after that month's own $0.00, and says that a covered month is owed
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
resolves: X77
decided: "DC-21, 2026-12-30: unrelated discoveries are recorded as separate release-blocking defects. The owner's yes by name is due with the final design approval."
---

Known as **X77** in `items/FEAT-001-S3/fix-C18/CHIPS.md`. Found on 2026-12-30 by the targeted verification (dispatch 288, "Outside these corrections", O1). The design of the repair is not begun: what is expected below is what the owner's principles and the specs require, not a chosen rule.

## Reproduction

A monthly bill of $100, due on the 15th. Every email is from the bound sender and verified.

| Day | Email or payment | The biller's account | BillTap today | With C12 |
| --- | --- | ---: | --- | --- |
| Oct 1 | Bill: $100.00 | $100 | October $100 | October $100 |
| Oct 5 | $100 paid | $0 | October $0 | October $0 |
| Oct 25 | $100 paid once more | $0, $100 to the good | October $0 | October $0 |
| Nov 1 | November's bill: $0.00, since the extra covers it | $0 | November $0 | November $0 |
| Nov 10 | October's bill once more, with no date at all | $0 | **November $100** | **November $100** |

Too high, and it never says paid. Nothing is owed, the reminder comes on, and the user may pay again. It ends with the next dated bill, or after November's due date.

Where a payment for November had come back before that email, C12 asks "$0 or $100?", and the email then settles the question at $100.

## Why it happens

An email with no date at all goes to the month after the last due date (as built). C12's rule 9 reads an own amount from such an email both with it and without it "where the month has another one". The trial takes only another amount above $0.00. The words can be read either way.

## Expected behavior

- An email that may be an older month's bill once more does not say, as a fact, that a month is owed whose own dated bill says $0.00. It asks, or leaves the month as it was.
- A new charge for the month, by a bill with its own date or for an amount not given before, still counts.

## Components

`src/engine/combine.ts` (`ownOfOlder`). To be designed with X76 (`BUG-010`), which has the same cause.

## Acceptance

- The table above on both kinds of bill, in every reading order, and the form with a returned payment.
- No new question in an ordinary month of a biller that prints no dates.

## Does it undermine C12?

No. C12 leaves it as built. No month reads paid by it.
