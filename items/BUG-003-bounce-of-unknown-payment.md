---
id: BUG-003-bounce-of-unknown-payment
type: bug
title: A bounce or a cancellation of a payment that BillTap has no record of leaves nothing behind, and the bill reads paid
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
resolves: X69
decided: "Proposed as release-blocking by the coordinator, 2026-12-28, by the standard the owner set for X66 and X67 (DC-18). The owner's yes by name is due with the final design approval."
---

Known as **X69** in `items/FEAT-001-S3/fix-C18/CHIPS.md`. Found on 2026-12-28 by the coordinator's own check of every email that the engine drops, after closing review C36. The design of the repair is not begun: what is expected below is what the owner's principles and the specs require, not a chosen rule.

## Reproduction

A monthly bill of $100, due on the 15th. Every email is from the bound sender and verified. The same on a fixed bill and on one that varies. BillTap has no record of the payment that bounces: it read no receipt of it, and the user did not enter it. The specs treat that as ordinary (05 CYC-29, a month paid by bank bill pay).

**(a) An older month's payment, while this month is open.**

| Day | Email or payment | The biller's account | BillTap today, and with C12 |
| --- | --- | ---: | --- |
| Sep 10 | $100 paid for September. BillTap reads nothing of it | $0 | September $100 |
| Oct 1 | Bill: $100.00, and $0.00 past due | $100 | September $0, October $100 |
| Oct 8 | "Your payment of $100.00 was returned" | $200 | `R6.open.alert`: an alert on October, "payment failed". Nothing is kept. September $0, October $100 |
| Oct 10 | $100.00 paid | $100 | **September $0, October $0** |

False "paid" from Oct 10 until the next bill or notice. The same where September is not listed at all, as on a new bill.

**(b) A part of this month's own bill.** October's $100, $40 of it paid unseen, a bill of Oct 12 for $60. "Your payment of $40.00 was returned" on Oct 14: an alert, and October stays at $60. $60 paid Oct 15: **October $0, and $40 is owed.** With the bounce read after the $60, BillTap asks "Which payment failed?" and the bill stays at $0. The true answer is "None of these", and it leaves $0.

**(c) Taken for an old one.** $100 paid Oct 2 and returned Oct 5, both known. $100 paid again, unseen, and a bill of Oct 8 for $0.00. A second email of a $100 return on Oct 12, with no number: `R6.already_ended`, Ignore, as if it told of the first one again. **October $0, and $100 is owed.** No card.

**(d) A cancellation.** As (b), but the email says "Your payment of $40.00 was cancelled", on Oct 16, after the $60 of Oct 13: `R6.not_contradicted`, Ignore. **October $0, and $40 is owed. No alert and no card.** The same with no amount, "Your payment was cancelled". The specs count the cancellation of a payment that had gone out as that payment's failure (`rules.ts`, E5). Found by closing review C37.

**(e) An earlier sender.** The user has since picked another sender for the bill. A bounce from the earlier one that fits none of its own payments: `R6.no_owner`, Ignore, with no card.

## Why it happens

- A returned payment is tied to a payment on record, by its number or its amount. Where there is none, the claim goes to the month whose window is open (`resolveCorrection`, `src/engine/owner.ts`), and an open month gives an alert (03:52; `src/engine/rules.ts`).
- The alert changes no figure and leaves no trace on the bill. A payment made later then covers the month.
- What it shows is known: a payment that BillTap did not have was in the biller's figures, and has gone out of them.

## Expected behavior

From D-018, 00 principles 5 and 7, and 03:161.

1. A verified bounce or cancellation that fits no payment on record is kept with its amount and its day.
2. While that amount may be owed, no month that it may belong to is shown as paid. BillTap asks, or shows the amount as owed. The reminder stays on.
3. "None of these" on "Which payment failed?" does not close the matter while the amount may be owed.
4. It ends with a dated bill or notice that already counts the bounce, or with the user's answer.
5. A bounce of a payment that never counted for anything adds nothing: a payment declined at once, with no figure of the biller's in between that had it.

**For the design to settle:** which month it belongs to; an earlier sender, which the specs let correct only its own payments (03); how a second notice of one bounce is told from a second bounce; what the alert says.

## Affected components

| Component | What changes |
| --- | --- |
| `src/engine/owner.ts` (`resolveCorrection`) | A bounce with no payment to tie to; one that ties only to a payment that had already ended |
| `src/engine/rules.ts`, `decide.ts` (`correctionFacts`, `correctionOutcome`) | What the alert, and the question, leave behind |
| `src/engine/combine.ts`, `balance.ts` | C12 reads a bounce with no payment of its own |
| `src/engine/types.ts`, `state.ts`, `src/records/records.ts` | A kept amount and day |
| S6 | `reportedFailures` is close to this and is for another use, a receipt read after its own bounce; it lives in the evidence store, which Disconnect erases (04) |

## Acceptance criteria

Each through scenarios written and worked blind from the biller's ledger, on a fixed bill and on one that varies, in every order in which the emails can be read. Never with a figure taken from the code.

1. (a), with September listed and not: the two months never both read paid between Oct 10 and the next bill.
2. (b) in both orders, (c), (d) in both orders, and (e) as the design settles it. A cancelled payment that was only scheduled, and never counted, changes nothing.
3. The payment's own receipt read afterwards, or the user entering it: one payment and one return, never counted twice.
4. A second email about the same bounce changes nothing.
5. "Your payment was declined", and the user pays another way the same day: October paid, no debt made up.
6. After (a), a bill with $0.00 past due dated after the bounce: nothing owed for September. With $100 past due: $100.
7. An unverified bounce: Review, as today.
8. `every-kind-of-email` lists no row of a failed, returned or cancelled payment that fits none on record in which the month reads paid.
9. Replay gives the same decision. The rows of C18-12 and every built test stand, or change through a reviewed supplement.

## Effect on C12, checked on 2026-12-28 (DC-18, condition 4)

**It does not undermine C12, and it adds to it.** Run on C12's trial with the unseen payment put on record: (a) gives September $100 and October $0, (b) gives $40, each right. What is missing comes before C12: the email leaves nothing for it to read.

**Also to be held against the repair** (FEAT-001-S3, 2027-01-03): X79's remaining form, where the receipt of a second equal payment was taken for the user's mark of the first, so that the second one's bounce bears a number on no record; and the histories of `items/FEAT-001-S3/cycle24/DIAGNOSIS.md`, groups 3 and 6.
