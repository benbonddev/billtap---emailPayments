# INDEX-B: group B scenarios (money and the combined view), S-40 to S-69

Each scenario has `S-nn.inputs.md` and `S-nn.md`. Shared literals and assumptions: `FIXTURES-B.md`. S-69 is unused.

| ID | What it pins |
| --- | --- |
| S-40 | `combineCycle` on 07's worked example and CYC-41's five steps: owed 0, 2000, 1000, 1000, 0 |
| S-41 | CYC-41 variants: one $50 payment returned Oct 28, Nov 4, on the statement date, and with no readable date (arithmetic before any Reconcile answer), on two base states |
| S-42 | MN-62: a statement's balance never reduced again by payments it reflects; same statement twice; newer statement replaces |
| S-43 | Exercise 33 at the cycle-fact layer: $70 due before and after Disconnect, failed payment keeps Nov 4 |
| S-44 | Exercise 34 before Delete email data: failed overlay on the user's entry, $50 due |
| S-45 | Exercise 34 after Delete email data: flagged payments ($50 due; variant both flagged, $100 due; "I did pay"; "It didn't go through") |
| S-46 | Exercise 37: $10.00 due after Update; table row "overlay changes P's amount" |
| S-47 | A settled-short BillTap payment alone leaves $0.00 owed |
| S-48 | A partial BillTap payment; not yet scheduled floors |
| S-49 | A reconciled remaining (DD-45): add-back of failed or reduced payments, cap at owed |
| S-50 | A failed (or flagged) settling payment counts nothing and does not settle |
| S-51 | An expected amount (statement, settled amount, minimum due, closed) outranks BillTap's settle (DD-38) |
| S-52 | C4 table rows "nothing below" and "overlay confirms / link merges": P still settles |
| S-53 | C4 table row "P failed or returned" (overlay, linked pair, flagged) |
| S-54 | C4 table row 5: a $60.00 email payment, $40.00 BillTap default intent, $60.00 returned; same with undone or removed; same-date edge: $60.00 due |
| S-55 | C4 table row 5, other kinds: cancelled, displaced to needsPlacing, reduced by an Update |
| S-56 | C4 table row "a payment dated after P changed": P still settles |
| S-57 | C4's closing rule: a payment dated on or before P that had already stopped counting ends P's settle |
| S-58 | DD-30 in `combineCycle`: a linked pair counts once with and without the link; pair edges, DD-34 exclusion, greedy order |
| S-59 | CYC-21 at the engine layer: settled amount $90.00 vs estimate refresh; verified $100.00 statement with $90.00 partial leaves $10.00 |
| S-60 | Matching bounds: +-15% inclusive in integer cents (113/90/121/80 and the exact edges, odd base 33.33), outcomes on/off (MN-61) |
| S-61 | The user's range over +-15%; fixed amount against combined remaining; card minimum vs balance cards |
| S-62 | DD-09 displacement without `replaces`: suspended allocations, one picker per payment, holds ended, needsPlacing |
| S-63 | DD-09 displacement with `replaces`: the move |
| S-64 | Never displaced: before today, outside window, deleted or cancelled bill, no email state, absent bill, present key; repeat read and returned key |
| S-65 | Cycle facts from records: accepted, failed, cancelled, withdrawn, needsPlacing, linked, scheduled rows |
| S-66 | Cycle facts from records: expected (settled over expected), balanceAsOf, closed, toCheck, manualPayments, DD-46 manual payment |
| S-67 | DD-30 in rule 6's coverage test: pair counted once and removed together, with and without the link recorded |
| S-68 | Not yet scheduled and several-bill notices: a notice several bills could own schedules nothing |
| S-69 | unused |
