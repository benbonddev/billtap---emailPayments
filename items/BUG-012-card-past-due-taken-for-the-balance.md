---
id: BUG-012-card-past-due-taken-for-the-balance
type: bug
title: On a card tracked by its statement balance, a missed minimum is taken for all that is owed, and paying it reads paid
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
resolves: X78
decided: "Classified by the coordinator under D-022 (DC-22): a financial correctness defect within supported functionality, fix before release."
---

Known as **X78**. Found on 2026-12-30 by the independent check of Slice 5's expected results (`items/FEAT-001-S3/scenarios/C18-S5/REVIEW-C18-S5-A.md`, 5.1), and run by the coordinator on today's code (9a63d7d) and on the trial.

## Reproduction

A card that BillTap tracks by its statement balance. Every email is from the bound sender and verified.

| Day | Email or payment | The biller's account | BillTap today, and with C12 |
| --- | --- | ---: | --- |
| Sep 25 | Statement: balance $1,000.00 | $1,000 | $1,000 |
| Oct 22 | "You missed your minimum payment. $25.00 past due" | $1,000 | **$25** |
| Oct 24 | $25.00 paid | $975 | **$0, settled** |

With $300 paid instead: today $0, with C12 $0 or $25; $700 is owed. With the notice read after the payment: $700, which is right. So the reading order changes the result as well.

## Why it happens

A past-due amount becomes the month's balance (03:161). On a bill that is right: it is what is left. On a card it is a missed minimum. 03 "Old open cycles" says already that on such a card a $0.00 past due "proves only the minimum". Nothing says the same of an amount above $0.00.

## Expected behavior

- On a card tracked by its statement balance, a past-due amount never lowers what is owed. It says that the payment is late.
- The reminder stays on until the balance is paid, or a dated statement says what is left.
- A card tracked by its minimum: to settle, since there the past-due minimum may be the obligation that the user tracks.

## Components

`src/engine/decide.ts` (`pastDueFacts`, `pastDueChanges`), `src/engine/combine.ts` (a past-due amount among the month's figures).

## Classification (D-022)

Core: cards are common, and so is a missed minimum. BillTap holds the evidence. It says "paid" in silence. So it is fixed before the release. It is no regression, and it does not touch the approved design: C12 leaves it as built.
