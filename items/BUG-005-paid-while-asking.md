---
id: BUG-005-paid-while-asking
type: bug
title: While BillTap asks about a bounce, a past-due email or a smaller receipt, the bill reads paid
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
resolves: X71
decided: "Proposed as release-blocking by the coordinator, 2026-12-28, by the standard the owner set for X66 and X67 (DC-18). The owner's yes by name is due with the final design approval."
---

Known as **X71** in `items/FEAT-001-S3/fix-C18/CHIPS.md`. Found by closing review C37 (`items/FEAT-001-S3/fix-C18/07_CYCLES/C37.closer.md`, finding 1), run again by the coordinator. The design of the repair is not begun: what is expected below is what the owner's principles require, not a chosen rule.

## Reproduction

$100 a month, due on the 15th, September paid. October's bill of Oct 1: $100.00, and $0.00 past due. Every email is from the bound sender and verified. The same on a fixed bill and on one that varies.

| | History | The biller's account | BillTap today, and with C12 |
| --- | --- | ---: | --- |
| (a) It fits two payments | $50 paid Oct 3 and $50 paid Oct 9. Oct 12: "Your payment of $50.00 was returned", with no number | $50, **whichever came back** | `R6.several`: "Which payment failed?" **October $0, settled** |
| (b) Its day can't be placed | $100 paid Oct 3, October's own $0.00 of Oct 8. The return's email, sent Oct 12, prints no date | $100 | `R6.date_unknown`: the same card. **October $0, settled** |
| (c) It names nothing | $100 paid Oct 3. Oct 6: "Your payment was returned", no amount, no number | $100 | `R6.failed.reconcile`: the same card. **October $0, settled** |
| (d) A new sender | A sender still on probation. $100 paid Oct 5, a bounce with its number Oct 9, or a notice of $100 past due Oct 22 | $100 | `R5.review`: "Check this payment", medium. **October $0, settled** |
| (e) Two bills | One sender for two bills, both paid. A bounce or a past-due notice that names neither | One of them owes | `R6.several`: a card. **Both $0, settled** |
| (f) The biller got less | The user marks October paid with $100 on Oct 5, and had sent $60. Oct 5: "We received your payment of $60.00" | $40 | `R9.ask`, "Update your $100.00 entry?" **October $0, settled** |
| (g) Less than BillTap assumed | An autopay that BillTap assumed paid at $100, then a receipt for $60; or a receipt for $100, then one for $60 with the same number | $40 | `R9.ask`: a card. **October $0, settled** |
| (h) Later than BillTap assumed | An autopay that BillTap assumed paid on Oct 15. Then a notice with the same schedule number: it is now set for Oct 25 | $100 until then | `R8.same_payment`: **nothing at all. October $0, settled** |
| (h2) The same, marked by the user | The user marks October paid on the day of an autopay's notice. The biller then moves the autopay past Oct 20. It fails, or its receipt comes on Oct 25 (outer cycle 20, A37's limit) | $100 | The failure is told on November; the receipt pays November. **October $0, settled** |
| (i) Still to come | The user marks October paid on Oct 10. A verified email of that day: "Your payment of $100.00 is scheduled for Oct 25" | $100 until then | `R8.notice`: **nothing at all. October $0, settled** |
| (j) Less, and later than the mark | The user marks October paid with $100 on Oct 10. Oct 22: "We received your payment of $50.00", no number | $50, if that is the payment the user meant | `R9.ask`: a card. **October $0, settled** |
| (k) Two bills, and the email names the payment | One sender for two bills, both paid. A bounce with the confirmation number of one of the payments (outer cycle 19, finding 6) | That bill owes | It asks which bill, though the number says it. **Both $0, settled.** The repair also hears the number: a settled expected result (S-71 I) changes with it |
| (l) One payment, two months | The email's payment is on one month, and the user's mark of it on another (A35). A bounce with no number fits both | The month that was paid owes | It asks which payment. **That month $0, settled** |
| (m) A receipt waits for "which month?" | $100 paid Oct 28; BillTap asks "October or November?", and the user hasn't answered. The biller sends "posted" on Nov 2 with a new number (outer cycle 22, A43) | November owes $100 | The second email is recorded for November. **November $0, settled.** The engine isn't given the open question |

It lasts until the user answers, or the next bill or a notice that BillTap can use. With the payment's own number in (a), October is $50. (f) to (h) were found by closing review C38, (i) by C39, (j) by the program it corrected; all were run again. In (i) and (j) the email may be about another payment, such as the next month's: that is a reason to ask, not to say "paid".

## Why it happens

It is what the specs say: for Reconcile and Review "nothing changes until answered" (03; 05 CYC-33). The outcome was written for a question about which payment, not for what the bill says meanwhile. DC-15 asks for more: "Keep an appropriate reminder active until the uncertainty is resolved."

## Expected behavior

From DC-15, D-017, D-018 and 00 principles 4, 5 and 7.

1. While BillTap asks about a verified bounce, a past-due email, or a receipt or notice that says a payment was less or later than it counts, no month it may concern is shown as paid, and the reminder stays on.
2. Where every reading leaves the same amount owed, as in (a), that amount is shown. Where they differ, the higher one is kept and BillTap asks, as in D-017.
3. The answer settles it. "None of these" does not by itself make the month paid (X69).
4. No payment is marked failed before the answer.

**For the design to settle:** a sender on probation, (d), which the specs trust less until it has a history; how (e) shows on two bills without telling the user that both owe; the recorded deviation from 03's two rows and CYC-33.

## Affected components

| Component | What changes |
| --- | --- |
| `src/engine/rules.ts`, `decide.ts` (Reconcile and Review outcomes) | What an open question writes on the bill |
| `src/engine/combine.ts`, `balance.ts` | The month worked once for each payment that may have come back; C12's two figures carry it |
| `src/engine/types.ts`, `state.ts`, `src/records/records.ts` | The open question's claim, kept with the month |
| S6, cards and reminders | The reminder while the card is open; both questions in one card |

## Acceptance criteria

Each through scenarios written and worked blind from the biller's ledger, on a fixed bill and on one that varies, in every order in which the emails can be read. Never with a figure taken from the code.

1. (a) to (c): October is not settled from the bounce until the answer, and its reminder is on. (a) shows $50.
2. (a) answered with either payment: $50, as with the number.
3. (d) and (e) as the design settles them, each stated. (f) and (g) show $40, or ask with $40 as the higher figure. (h) and (i): October owes until the new day, or BillTap asks with $100 as the higher figure, and the reminder is on. (j) shows $50, or asks with $50 as the higher figure.
4. A bounce that a dated bill after it already counts: the bill decides, no question left.
5. An unverified bounce: Review, as today.
6. The same email again adds no card. Replay gives the same decision.
7. `every-kind-of-email` lists no Reconcile or Review row, no receipt for less, no moved autopay and no payment still to come in which the month reads paid.
8. CYC-33 changes through a recorded deviation; the rows of C18-12 and every other built test stand, or change through a reviewed supplement.

## Effect on C12, checked on 2026-12-28 (DC-18, condition 4)

**It does not undermine C12, and it adds to it.** With the bounce tied to either payment, C12 gives the right figure each time. Its two figures and its one question are what the repair needs. C37 says the same.
