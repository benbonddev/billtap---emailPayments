---
id: BUG-006-statement-amount-not-used
type: bug
title: A bill's amount that BillTap read but may not use is not kept, and the bill reads paid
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
resolves: X72
decided: "Proposed as release-blocking by the coordinator, 2026-12-28, by the standard the owner set for X66 and X67 (DC-18). The owner's yes by name is due with the final design approval."
---

Known as **X72** in `items/FEAT-001-S3/fix-C18/CHIPS.md`. Found by closing review C37 (`items/FEAT-001-S3/fix-C18/07_CYCLES/C37.closer.md`, finding 3), run again by the coordinator, who added forms (c) to (f). The design of the repair is not begun: what is expected below is what the owner's principles require, not a chosen rule.

## Reproduction

$100 a month, due on the 15th, September paid. October's bill of Oct 1: $100.00, and $0.00 past due. Every email is a verified bill from the bound sender. The same on a fixed bill and on one that varies.

**(a) BillTap found the amount by its general rules,** not by a template or a label that the user confirmed.
- $100 paid Oct 2, which never arrived. A bill of Oct 12 again says $100.00: **October $0, settled,** and $100 is owed. By a template: $0 or $100, and BillTap asks.
- A bill of Oct 7 says $140.00. $100 paid Oct 10: **October $0, settled,** and $40 is owed. By a template it is not settled.

**The same result when**
- (b) the template's freshness stamp is more than 14 days old;
- (c) the template has been replaced since;
- (d) the amount stands only under "Balance";
- (e) the email's two parts, plain and formatted, disagree, or the amount is in another currency, or BillTap isn't sure of its own read of the bill;
- (f) the sender serves two bills and the email doesn't say which;
- (g) the bill is a card that BillTap tracks by its statement balance, and the email prints only a minimum due. $100.00 stated, $100 paid Oct 3, which never arrives, a bill of Oct 12 with "Minimum payment due: $25.00". Found by closing review C38. (A card tracked by its minimum asks.)

No card in any of them. It lasts until the next bill or notice that BillTap can use. (a) bears on every biller with no template and no confirmed label.

## Why it happens

- The specs rightly keep such an amount from *setting* what the bill is, and from *closing* a month (05 EXT-18, MN-40; 03 on the stamp and on a bill that two bills could own). `statementChanges` then drops it altogether (`src/engine/decide.ts`, `sets`).
- Nothing in the specs says that a bill may be shown as paid against it.

## Expected behavior

From D-018 and 00 principles 5 and 7.

1. Such an amount still never sets the expected amount and never closes a month (MN-40 stands).
2. Where a verified bill dated after the payments shows more than BillTap has as owed, BillTap doesn't show the month as paid. It asks, with both figures.
3. Where the amount agrees with what BillTap has, nothing is asked.

**For the design to settle:** how sure a general read must be before it raises a question, since a wrong one asks for nothing; whether to ask the user to confirm the label at the same time, which would end (a) for that biller; the count of ordinary months that would ask.

## Affected components

| Component | What changes |
| --- | --- |
| `src/engine/decide.ts` (`statementFacts`, `statementChanges`), `rules.ts` (`R7.ambiguous`) | The amount is kept as something shown, not as the bill |
| `src/engine/combine.ts`, `balance.ts` | C12's rules 1 to 3 read a figure that may be wrong |
| `src/engine/types.ts`, `state.ts`, `src/records/records.ts` | The kept figure says how it was read |
| FEAT-002, the parser and its templates | How often it happens; scenarios with real wording |
| S6, cards | The question's words; confirming the label |

## Acceptance criteria

Each through scenarios written and worked blind from the biller's ledger, on a fixed bill and on one that varies, in every order in which the emails can be read. Never with a figure taken from the code.

1. (a), both histories, and (b) to (g): October is not shown as paid while the amount may be owed. In (g) the minimum is never taken for the whole bill.
2. A bill read by the general rules that shows $0.00: closes nothing (MN-40).
3. One that shows what BillTap has, before any payment: no question, and the bill's amount is not set from it.
4. A wrong read, such as the amount of another line: BillTap asks and never states it.
5. Ordinary months with a biller that has no template: the count that asks is measured and shown to the owner.
6. An unverified bill changes nothing.
7. The same email again changes nothing. Replay gives the same decision.
8. `every-kind-of-email` lists no statement row with an amount for the month in which the month reads paid.
9. The rows of C18-12, (21) among them, and every built test stand, or change through a reviewed supplement.

## Effect on C12, checked on 2026-12-28 (DC-18, condition 4)

**It does not undermine C12, and it adds to it.** With the same figure from a fresh template C12 asks: $0 or $100, and $40 or $140. Row (21) of C18-12 treats such a bill as one with no amount; that says what is built, and the repair changes it.
