# INDEX-A: group A, the engine's decisions (S-01 to S-39)

| ID | What it pins |
| --- | --- |
| S-01 | CYC-01 statement-backed receipt Auto; MN-18 generic amount, MN-19 no recorded payment / unqualified template, MN-27 due amount, MN-54 |
| S-02 | CYC-02 variable bill, usual range on/off, out of range; MN-61, MN-54 |
| S-03 | CYC-03 partial payment; card payment at the minimum (`partial`, `card_below_balance`) |
| S-04 | CYC-05 late payment, oldest open cycle, two open cycles Ask; MN-15 |
| S-05 | CYC-06 duplicate "posted" email attaches; MN-16, MN-57 |
| S-06 | CYC-07 two bindings, one sender, no suffix: picker Ask, Notice; MN-17, MN-50 |
| S-07 | CYC-13 verified bounce in spam after Auto close: Reopen |
| S-08 | CYC-14 verified bounce in spam while Pending: Alert, hold ends; MN-01 |
| S-09 | CYC-15 unverified bounce in spam, trash; MN-02, MN-07 |
| S-10 | CYC-16 return 12 days after close: Reopen, no demotion |
| S-11 | CYC-17 Undo then re-imported receipt: copy inherits rejection |
| S-12 | CYC-18 $0.00 due closes as nothing due; MN-01, MN-40 (generic, stale template) |
| S-13 | CYC-26 statement history, no statement this cycle: Ask pre-filled |
| S-14 | CYC-29 explicit $0.00 past due settles an earlier open cycle |
| S-15 | CYC-30 September stays open (dated before, no past-due locator, card bill asks) |
| S-16 | CYC-31 cancellation after assumed close: Reopen |
| S-17 | CYC-33 return of $75.00 on a closed cycle paid $89.99: Reconcile |
| S-18 | CYC-34 suffix 1111/2222: Pending on 2222 only; MN-58, MN-50; receipt upgrades assumed payment |
| S-19 | CYC-35 same notice, no suffix: one Notice; MN-50 |
| S-20 | CYC-37 variable $75 bill, $70 receipt, setting off/on, statement control, CYC-26 control; MN-61, MN-54 |
| S-21 | CYC-38 return names October's confirmation after November opens; MN-57; MN-51 earlier sender |
| S-22 | CYC-39 receipt upgrades October's assumed payment; MN-57 |
| S-23 | CYC-44 early receipt Ask, early scheduled Notice; MN-68, MN-27 |
| S-24 | SEQ-01 return shares the receipt's confirmation number; MN-03, MN-57 |
| S-25 | SEQ-02 A's late failure, B covers: Correct; MN-04 |
| S-26 | SEQ-03 $10 scheduled on $100: Notice; MN-05, MN-02 |
| S-27 | SEQ-10 manual mark then receipt attaches (overlay); unverified receipt evidence only; MN-02 |
| S-28 | SEQ-13 Monday past-due statement after Tuesday payment: not contradicted (DD-28 two claims) |
| S-29 | SEQ-14 two $50 payments: Ask same or second; extra email attaches; MN-33 |
| S-30 | SEQ-19 REF-1 vs REF-9: Ask; MN-33 |
| S-31 | SEQ-21 receipt differs from the hand-marked entry: `receipt_differs` |
| S-32 | SEQ-22 / exercise 20: statement claim on the open cycle, past-due claim reopens the paid cycle for $20 (DD-28); MN-34 |
| S-33 | SEQ-35 same-date receipt after return: kept as evidence; MN-67 |
| S-34 | SEQ-39 three late receipts after a return; MN-67 |
| S-35 | SEQ-40 return and new payment in one email, ordering |
| S-36 | Card statement with balance and minimum: `expected` per card target, `minimumDue` kept (exercise 39) |
| S-37 | One email, two candidate interpretations, both discovery orders; MN-59 |
| S-38 | DD-47: received by A's binding, scheduled by B's: one `eventIndex:owner` Ask, no payment, no hold |
| S-39 | MN-13 credits never change a bill (extra scenario; `refund_matches`) |

## Open points (flagged inside the scenarios; not asserted)

- O-1 Whether an evidence-only attach (S-05, S-27, S-29) raises `payment_confirmed`: NOTES section 6 item 17 says "that changes a payment".
- O-2 Which open cycle a statement owns when several are open (S-14, S-15): the claim has no period field; NOTES section 4 does not define it.
- O-3 How a trashed message reaches `decide`: C2's `Observation.location` is `inbox|spam`, NOTES section 2 has a `trash` mail value (S-09 B).
- O-4 Whether `apply_statement` also records `expected` $0.00 with a `nothing_due` closure (S-12).
- O-5 Owner representation for a correction tied to an existing payment: `existing_attempt` or `owner` on its cycle (S-07, S-08, S-10, S-16, S-21, S-24, S-25).
- O-6 Contents of the Reconcile card's options, and what "None of these" maps to (S-17).
- O-7 Whether an early Notice (owner `early`) records a scheduled attempt and allocation (S-23 B).
- O-8 Where the `earlier_open` card lives, in the statement proposal or a separate cycle proposal (S-15 C).
- O-9 Amount meaning of a returned or failed claim: C2 says "paid, scheduled, failed or credit", 04's meaning list has no `failed`; scenarios use `paid` and rely on NOTES "whatever its meaning".
- O-10 Reason codes beyond `copy`, `inherits_rejection`, `whole_bill_prefilled`, `not_contradicted`, `card_below_balance` are unspecified.
- O-11 Whether Alert marks a merely scheduled attempt failed and reverses its allocation (S-08); `end_hold` is settled, the rest is a reading of 03 "A failure tied to a payment" and NOTES section 4.
- O-12 Whether the parser makes "returned C-1" and "received C-2" in one email one event or two (S-35); order across events by role is taken from 03.
- O-13 05 SEQ-14 gives no dates or numbers for the two $50 receipts; S-29 chose dates 8 days apart so the 5-day test fails. Two $50 receipts within 5 days with no numbers would be `same_payment` under NOTES.
- O-14 Whether `attach_evidence` onto a failed attempt is emitted for "kept as evidence" (S-33, S-34); and whether the overlay in S-27 carries amount or date.
