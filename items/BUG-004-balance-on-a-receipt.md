---
id: BUG-004-balance-on-a-receipt
type: bug
title: What an email other than a bill or a past-due notice says is still owed is not read, and the bill reads paid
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
resolves: X70
decided: "Proposed as release-blocking by the coordinator, 2026-12-28, by the standard the owner set for X66 and X67 (DC-18). The owner's yes by name is due with the final design approval."
---

Known as **X70** in `items/FEAT-001-S3/fix-C18/CHIPS.md`. Found on 2026-12-28 by the coordinator's own check of every email that the engine drops, after closing review C36. The design of the repair is not begun: what is expected below is what the owner's principles and the specs require, not a chosen rule.

## Reproduction

A monthly bill of $100, due on the 15th, September paid. Every email is from the bound sender and verified. The same on a fixed bill and on one that varies.

**(a) A receipt.** October's bill is $100, and a $40 charge comes that no other email names.

| Day | Email | The biller's account | BillTap today, and with C12 |
| --- | --- | ---: | --- |
| Oct 1 | Bill: $100.00, and $0.00 past due | $100 | October $100 |
| Oct 12 | "Thank you for your payment of $100.00. Remaining balance: $40.00" | $40 | `R9.auto`: the payment is recorded. **October $0, settled.** The $40 is not looked at |

**(b) A bounce.** $100 paid Oct 5. Oct 9: "Your payment of $100.00 was returned. Amount now due: $129.00". BillTap has October at $100. $100 paid Oct 10: **October $0, and $29 is owed.**

**(c) A refund's email.** $100 paid Oct 3. Oct 8: "$40.00 was refunded. Remaining balance: $40.00": `R4.credit.ignore`, no card. **October $0, and $40 is owed.** A refund alone changes nothing (DC-15, MN-13), but here its email says what is left. Found by closing review C37.

**(d) A scheduled payment.** $100 paid Oct 3, and a $40 charge that no other email names. Oct 10: "Your payment of $40.00 is scheduled for Oct 14. Amount due: $40.00": `R8.notice`, placed on November. **October $0, and $40 is owed.** Found by closing review C37.

**(e) A cancellation,** in the same way as (b).

So it is any email but a bill or a past-due notice. False "paid" until the next bill or notice. The same with "Amount due", "Balance" or any other label for what is owed.

## Why it happens

- The reader keeps such an amount with its meaning, "balance" or "due" (02:237), beside the paid amount (05 EXT-14).
- The engine takes a receipt's amount only from the paid amount, which is right (02:237), and reads the other nowhere. No code reads the meaning "balance".

**X65 is its neighbor.** There the email names only the fee, "a $29 fee has been charged", and the record has no field for it. Here the amount is in the record already.

## Expected behavior

From D-018 and 00 principles 5 and 7.

1. An amount above $0.00 that a verified email of any kind says is still owed speaks against "paid" as of that email's day.
2. BillTap then does not show the month as paid without more. It asks, or takes the amount as the biller's figure of that day where it can be told what it covers.
3. Such an amount never becomes a paid amount (05 EXT-13), and never settles a month by itself.
4. A receipt that shows $0.00 left asks nothing.

**For the design to settle:** a balance printed on a receipt may be the whole account's, the next month's bill included, or from before the payment was posted. So the amount can't simply be taken as October's. What each biller means by it is for the template to say.

## Affected components

| Component | What changes |
| --- | --- |
| `src/engine/relate.ts`, `decide.ts` (receipts, corrections) | Reads the second amount of the claim |
| `src/engine/combine.ts`, `balance.ts` | A figure of the biller's that no statement gave |
| `src/engine/types.ts`, `state.ts`, `src/records/records.ts` | Where it is kept |
| FEAT-002, the parser and its templates | What the amount covers; scenarios with real wording |
| S6, cards | The question's words |

## Acceptance criteria

Each through scenarios written and worked blind from the biller's ledger, on a fixed bill and on one that varies, in every order in which the emails can be read. Never with a figure taken from the code.

1. (a) to (e): October is not shown as paid while the amount may be owed, and the reminder stays on.
2. The same receipt with $0.00 left: October paid, no question.
3. A part payment whose receipt shows exactly the rest, $40 of $100 paid and $60 left: $60, no question.
4. A balance that is the next month's bill, or one from before the payment was posted: not stated as October's debt.
5. An email that shows only "Remaining balance": no payment (EXT-13).
6. An unverified email changes nothing.
7. A refund whose email says nothing of what is left: nothing changes (MN-13).
8. `every-kind-of-email` lists no row of a receipt, a bounce, a refund, a scheduled or a cancelled payment with an amount owed in which the month reads paid.
9. The same email again changes nothing. Replay gives the same decision. The rows of C18-12 and every built test stand, or change through a reviewed supplement.

## Effect on C12, checked on 2026-12-28 (DC-18, condition 4)

**It does not undermine C12, and it adds to it.** Run on C12's trial with the receipt's $40 given as a statement of that day: October $0 or $40, and BillTap asks. With $0.00: paid, no question. What is missing comes before C12: the amount is never passed on.
