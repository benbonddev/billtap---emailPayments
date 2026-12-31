---
id: FEAT-003-undated-reminder-questions
type: feature
title: Ask less often about reminders that print no date, without losing financial correctness
state: queued
groups: []
found_by: owner
parent: null
evaluate_before: release
---

## Request

The owner, 2026-12-30 (DC-21, D-021): "Record the elevated question frequency associated with undated reminders as a product usability
concern to evaluate before release. Preserve financial correctness while exploring opportunities to reduce unnecessary questions."

It is a usability concern, not a defect: every such question is a correct outcome of D-018 and D-020. So it is not on
`context/release-blockers.json`. It has to be *evaluated* before "module accepted for host integration" is claimed (`context/SCOPE.md`).

## What was measured

On made-up months of ordinary customers, with a reminder in 40 of 100 (`ordinary-months`, FEAT-001-S3, `fix-C18/APPROACH.md`):

| What the reminders print | Months that ask at some time, of 60,000 |
| --- | ---: |
| A due date only (limit 8 of the owner's page) | 1,564 |
| A new statement date on half of them | 9,651 |
| No date at all | 17,959, of which 996 still ask at the end |

How many real billers send reminders with no date at all is not known. No real mail has been counted.

## What must stay

- D-018: no preventable financial misrepresentation. D-020: the same amount again shows nothing by itself.
- A quieter form may change when, where and how BillTap asks, or bring more evidence. It may not say "paid" on evidence that leaves two amounts.
- The reminder stays on, and the bill stays unsettled, while two amounts are possible.

## Ideas to look at (none is designed or decided)

1. Say less loudly: a mark on the bill in place of a card, while nothing else changes and the next bill is near. Most of these questions are settled by the next bill.
2. Read more of the email: an invoice number, a period, "this is a copy of", or the mail's own reply and message headers. That is evidence of a duplicate, as D-020 asks.
3. Learn from an answer: after the user says once that this biller's undated email was a mere reminder, how much may that carry over? It can't stand for evidence about money by itself.
4. Ask once for several questions on one bill.
5. Don't ask about October after September is skipped, where October was paid while nothing of September was owed. Built once in FEAT-001-S3 and taken out again: it also silenced a question that was needed, where September had been paid twice over (`items/FEAT-001-S3/build/C18-S5-RULING-3.md`, R2).
6. Count real mail, with the users' consent and on the device, before choosing.

## Acceptance

- A written evaluation with counts for each idea tried, on the same made-up months, and none more "paid" with money owed than before.
- The owner's decision on it, before the release.
