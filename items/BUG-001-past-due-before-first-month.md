---
id: BUG-001-past-due-before-first-month
type: bug
title: A past-due amount for a month before the bill's first one is dropped, and this month then reads paid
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
resolves: X66
decided: "Owner, 2026-12-28 (DC-18): mandatory release-blocking defect. The order of the repair is approved, the defect is not accepted as a limit."
---

Known as **X66** in `items/FEAT-001-S3/fix-C18/CHIPS.md`. Found by closing review C36 (`items/FEAT-001-S3/fix-C18/07_CYCLES/C36.closer.md`, finding 1). The design of the repair is not begun: what is expected below is what the owner's principles and the specs require, not a chosen rule.

## Reproduction

A monthly bill of $100, due on the 15th. October is the first month that BillTap lists. The customer is one month behind. Every email is from the bound sender and verified. The same on a fixed bill and on one that varies.

| Day | Email or payment | The biller's account | BillTap today, and with C12 |
| --- | --- | ---: | --- |
| Oct 1 | Bill: $100.00, and $100.00 past due | $200 | October $100. The past-due claim: `R6.no_owner`, Ignore. No card, no event |
| Oct 5 | $100.00 paid | $100: the biller pays September first | **October $0, settled** |
| Oct 9 | Notice: $100.00 past due | $100 | `R6.no_owner`, Ignore. **October still $0** |
| Nov 1 | Bill: $100.00, and $100.00 past due | $200 | October $100, November $100: right from here |

False "paid" from Oct 5 until the next bill, or until a past-due notice dated after October's due date (a notice of Oct 20 with $100 gives October $100). In between the due date passes, so the reminder is missing when a late fee is at stake.

**Controls.** With a month before October in BillTap, the same emails give that month $100 and October $0: the sum is right. With that month skipped after the bill, October is $0 or $100 and BillTap asks (C12, rule 14; C18-12 (70)).

## Why it happens

- A statement's past-due amount is about the month before the statement's own (02:201). `pastDueCycle` takes `previousOccurrence`, and there is none (`src/engine/owner.ts`, at 9a63d7d). The claim then has no owner: `R6.no_owner` (`src/engine/rules.ts:81`).
- Nothing keeps the amount, so no later step can know of it.

## The assumption behind it, checked in BillTap on 2026-12-28

**It holds.** BillTap lists no month before a bill's first due date. Read at the pinned `e7a512b0`; the five files are the same at the branch's tip `e9d0ad93`.

- `listOccurrences` is to be built on `readCurrentBillObligations` (07:333). That read builds a bill's months from its calendar, starting at offset 0 and going forward (`src/domain/bills/currentOccurrenceSlots.ts:71-80`), and a negative offset gives none (`src/domain/bills/sourceCalendar.ts:283-294`). Offset 0 is the due date that the bill was created with.
- BillTap can hold a "history start" before that date. Its months are for history alone: "the obligation projection never sees them" (`sourceCalendar.ts:313-316`).
- **Two exceptions.** The user can create the bill with a first due date in the past: then those months are listed, and the past-due amount has a month. And a past month that the user has recorded as paid is a row of its own, and is listed as paid (`billService.ts:3299-3372`, `currentOccurrenceSlots.ts:82-98`).
- So the case is a new bill, created with its current due date, by a customer who is behind.
- *Not checked:* the real adapter, which does not exist yet. The host contract must say which months it lists. How often it happens is not known.

## Expected behavior

From D-018, 00 principles 5 and 7, 03:161 and 02:201.

1. A verified past-due amount for a month that BillTap does not list is kept with its date, not dropped.
2. While that amount may be owed, BillTap never shows the first month as paid or settled. After the $100 of Oct 5 it shows October as owing, or asks "$0 or $100?". The reminder stays on.
3. The card names the earlier balance apart from this month's bill, so that the user doesn't enter the same money twice (DC-16, condition 4).
4. The months together never come to more than the biller asks for.
5. It ends when a dated bill shows $0.00 past due, or the user answers.

**For the design to settle:** where the amount sits, since BillTap has no month for it; and whether BillTap states October's $100 or asks.

## Affected components

| Component | What changes |
| --- | --- |
| `src/engine/owner.ts` (`pastDueCycle`, `resolveStatement`) | A past-due claim with no month before |
| `src/engine/rules.ts`, `decide.ts` (`pastDueFacts`, `pastDueChanges`, `noteOwed`) | Its outcome, and what it writes |
| `src/engine/combine.ts` (`movedFor`, `wordsOnOthers`, `otherMonthsOwe`) | C12's rules 13 and 14 read an older month that BillTap does not list |
| `src/engine/state.ts`, `types.ts`, `src/records/records.ts` | A kept amount and date that belong to no listed month |
| S5, the host contract (`src/ports/host.ts`, the fake host and the host suite) | Which months `listOccurrences` lists, said and tested |
| S6, cards and reminders | The question's words; the reminder |

## Acceptance criteria

Each through scenarios written and worked blind from the biller's ledger, on a fixed bill and on one that varies, in every order in which the emails can be read. Never with a figure taken from the code.

1. The reproduction: October is not settled at any point from Oct 5 to Nov 1, and its reminder is on.
2. $200 paid by Oct 8: nothing owed from the next bill on. Until then an older month that BillTap lists stays at $100 today when both payments are recorded on October. If the repair keeps that, it says so as a cost, too high and never too low.
3. The $100 paid and returned: $200 owed in all.
4. Nov 1 with $100 past due: $200 in all, never $300. Nov 1 with $0.00 past due: only November's $100.
5. The notice of Oct 9 alone, with no past-due line on the bill: the same as 1.
6. A bill that is not behind, first bill with $0.00 past due or with no past-due line: no change, and no question.
7. A bill created with a first due date in the past, and one with a past month recorded as paid: the amount goes to that month, as today.
8. An unverified email of the same words changes nothing (Review, as today).
9. Replay gives the same decision; the same email again changes nothing.
10. The rows of C18-12 and every built test stand, or change through a reviewed supplement.

## Effect on C12, checked on 2026-12-28 (DC-18, condition 4)

**It does not undermine C12, and it adds to it.** Run on C12's trial, with a month before October for the amount to sit on. Left open, the sum is right after the bill, the payment, the notice of Oct 9, a bounce, and a next bill with $0.00 past due. Skipped, October is $0 or $100 and BillTap asks. C12's rules are as written in all of these. What is missing comes before C12: the email never reaches it. No stored shape of C12 has to change; one is added.

**One thing to plan for: design it together with X64.** With a month for the amount, the bill of Nov 1 with $100 past due gives $300 against $200, by X64's cause (a later bill's past-due amount never lowers the months before). Repaired alone, this defect would trade a false "paid" for a false debt. That is criterion 4.
