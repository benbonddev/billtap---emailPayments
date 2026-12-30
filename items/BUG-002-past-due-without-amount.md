---
id: BUG-002-past-due-without-amount
type: bug
title: A verified past-due email whose amount or date BillTap can't use is dropped, and the bill stays paid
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
resolves: X67
decided: "Owner, 2026-12-28 (DC-18): mandatory release-blocking defect. The order of the repair is approved, the defect is not accepted as a limit."
---

Known as **X67** in `items/FEAT-001-S3/fix-C18/CHIPS.md`. Found by closing review C36 (`items/FEAT-001-S3/fix-C18/07_CYCLES/C36.closer.md`, finding 2). The design of the repair is not begun: what is expected below is what the owner's principles and the specs require, not a chosen rule.

## Reproduction

A monthly bill of $100, due on the 15th, September paid. Every email is from the bound sender and verified. The same on a fixed bill and on one that varies.

| Day | Email or payment | The biller's account | BillTap today, and with C12 |
| --- | --- | ---: | --- |
| Oct 1 | Bill: $100.00, and $0.00 past due | $100 | October $100 |
| Oct 5 | BillTap has a payment of $100.00. It never reaches the biller, and no email says so | $100 | October $0, settled |
| Oct 22 | "Your account is past due." No amount | $100, late | `R6.not_contradicted`, Ignore. No card, no event. **October still $0** |

False "paid" until the next bill. **With "$100.00" in the same email** BillTap reopens October at $100.

The same where the email has several amounts and none with a known label: 02:239 then gives no amount.

**More forms of it,** found on 2026-12-28 after the owner's decision, by the coordinator's checks of what the engine drops and by closing review C37. Run in the same way.

- *The amount stands under another label.* "Your account is past due. Amount due: $100.00", or "Balance: $100.00", dated Oct 22: `R6.not_contradicted`, Ignore. **October stays $0.** The record holds the $100, and only the meaning "past due" is read.
- *The amount is in another currency,* so BillTap keeps no number: the same.
- *A past-due email that gives an amount and only a due date.* "Your account is past due. $100.00 was due Oct 15", sent Oct 22, in the same history: BillTap dates it by the due date, asks "Which payment failed?" about **September**, and **October stays $0**. Read before the payment, with $110 past due, it leaves October at $100, and $100 paid Oct 24 closes it with $10 owed. Dated by the day it was sent, BillTap has both right.
- *The same line on a bill that prints only its due date,* for a month the user skipped (found 2026-12-30, by the coordinator's check of the skip rule). October's bill of Oct 1: $100, and $100 past due for September, which is paid on Oct 8. The user skips October. November's first bill prints only "due Nov 15": $100, and $100 past due. Dated by the due date, the past-due line does nothing and **October stays $0**. Dated by the day it was sent, October opens at $100 (C12, rule 9).
- *"No payment received for your October bill."* It has no role at all: the specs put it under Other, which never changes a bill (02:196, 02:202; 05 ROLE-09). So a verified email that says October is not paid is not read.

## Why it happens

- The subject alone can make an email past due (02:118, 02:198), and an email may give no amount (02:239).
- `pastDueFacts` counts a missing amount as 0 (`src/engine/decide.ts:534`, at 9a63d7d). Zero is never more than what was paid since, so the claim "contradicts" nothing, and the last rule ignores it (`src/engine/rules.ts:146`).
- 03 says "Reopen for that amount", and that a claim which contradicts no payment is ignored (03:50, 03:53). It does not say what a past-due email without an amount means.

## Expected behavior

From D-018, 00 principles 5 and 7, and 03:160.

1. A verified past-due email dated after every payment that BillTap counts for the month speaks against "paid", with an amount or without.
2. BillTap then does not show that month as paid or settled. It does not invent an amount: it asks, with $0 and what the bill comes to without the payment in doubt. Where it doesn't know the bill's amount, the user enters it.
3. The reminder comes back and stays until that is answered or a dated bill settles it.
4. A payment dated after the email is not contradicted (03:160).
5. No payment is marked failed by it (03:160).

6. An email that prints only a due date is dated by the day it was sent, and is about the month that was due then.

**For the design to settle:** which of several payments is in doubt, and what the question says; whether 03 step 6, and 02:202 for "No payment received", need a recorded deviation.

## Affected components

| Component | What changes |
| --- | --- |
| `src/engine/decide.ts` (`pastDueFacts`, `pastDueChanges`, `noteOwed`) | A missing amount is not 0 |
| `src/engine/rules.ts` | The outcome: Ask or Reopen, in place of `R6.not_contradicted` |
| `src/engine/combine.ts`, `balance.ts` | A dated word of the biller's that something is owed, with no figure |
| `src/engine/types.ts`, `state.ts`, `src/records/records.ts` | `shownOwed` (new in C12) with an optional amount |
| S6, cards and reminders | The question's words; the reminder |
| FEAT-002, the parser | Which emails give a past-due claim without an amount; scenarios with real wording |

## Acceptance criteria

Each through scenarios written and worked blind from the biller's ledger, on a fixed bill and on one that varies, in every order in which the emails can be read. Never with a figure taken from the code.

1. The reproduction: from Oct 22 October is not settled, BillTap asks, and the reminder is on.
2. The payment dated Oct 25, after the email: October stays paid, nothing asked.
3. October not paid: $100 as today, with today's alert.
4. After 1, a bill of Nov 1 with $0.00 past due: October $0, the question gone. With $100 past due: October $100.
5. After 1, "Nothing due", or an amount: as C12's answer.
6. Two payments of $100, or parts: only what may be missing is in doubt.
7. A bill whose amount BillTap doesn't know: it asks for the amount and states none.
8. An unverified email: Review, as today. A verified one from spam counts (03:42). "You have no past due balance" is not one (ROLE-04).
9. The same email again asks nothing more. Replay gives the same decision.
10. Every further form: from the day the email was sent October is not settled, and no question is about September. An amount under another label is used, or asked about.
11. `every-kind-of-email` lists no past-due row in which the month reads paid.
12. The rows of C18-12 and every built test stand, or change through a reviewed supplement.

## Effect on C12, checked on 2026-12-28 (DC-18, condition 4)

**It does not undermine C12, and it adds to it.** C12 already carries what the repair needs: two figures, one question, the reminder that stays on. The same email with an amount goes through C12 and gives $100, and a dated figure of the same amount after the payment gives $0 or $100 (rule 2). What is missing comes before C12: the email is dropped by the rule table. One field that C12 adds, `shownOwed`, would take an optional amount. That is a small change while nothing has been saved outside tests (DF-01, 2026-12-07).
