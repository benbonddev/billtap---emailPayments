---
id: FEAT-001-S6
type: slice
title: "FEAT-001 slice S6: Application layer, testbed and exercises 20, 21, 22"
state: queued
groups: []
found_by: owner
parent: FEAT-001
---

## Request

Build slice **S6** of the FEAT-001 stage design: the module applies decisions through the host's guarded commit, acts on cards, resumes pending manual payments, exposes the reads, and proves the module portions of the three exercises.

- **Design it builds:** `items/FEAT-001/design/08_HANDOFF.md`, section "Slices", slice S6, rendered
  from `DESIGN.md` revision 17 (`sha256:773f5c87d12b9e0818c52d288a41260fcc36c45b8ee6b4286e9eb9a0f0b98c07`),
  with `items/FEAT-001/design/APPROVAL.yaml` (review-cleared) as the state authority. Its files, tests
  and ship criterion are the slice's own, as the handoff lists them.
- **Depends on:** FEAT-001-S4, FEAT-001-S5.
- **Authority:** the design gate of FEAT-001 passed under the standing mandate
  (`authorized_by: AUTHORITY.md`); this is not the owner's review of the design. Rulings in force,
  D-003 especially: BillTap's earlier email-payments code is never opened or copied.
- **Gates:** `scenarios`, `code-review-S6`, `verification` (`_shared/module-build.md`).

**Built in two parts** (DESIGN.md S6, "Build split", from review cycle 13): S6.1, the application
layer without the manual payment path, proving `[EX-20]` and `[EX-22]`; then S6.2, `i_paid`, pending
payments, `resume` and the DD-39, DD-43 and DD-46 paths, proving `[EX-21]`. Each part has its own
ship criterion and its own blind code-review round; S6.2 starts only after S6.1's round clears. The
gate `code-review-S6` passes when both rounds have.

## Notes from S3 (2027-01-02)

What the decision engine expects of this slice, or leaves to it. Sources in `items/FEAT-001-S3/`.

- **"The same payment"** also links the email payment that the user's mark is paired with (`linkedPaymentId`), besides what it writes on the mark. Otherwise two different numbers part the pair, and the payment counts twice (`cycle21/REPORT.md`, point 1; row 89-08). It writes the receipt's day too (`confirmedOn`), beside the number: without it the biller's second email can pay the next month in silence (`cycle22/REPORT.md`, point 1).
- **The card "Record this early payment?"** names a near mark of the user's on another month, where there is one: one tap could otherwise let one payment pay two months (`cycle20/RULING-REPORT.md`, point 1). And a user who leaves the card, since he has marked the payment already, leaves its number on no record: if it bounces more than two weeks after the mark, the month reads paid (`cycle24/REPORT.md`, 2).
- **Time for one email on long accounts** is measured on a device, and it is settled how many past cycles a bill hands to the engine (`fix-C18/CHIPS.md`, "Time on a bill that asks in nearly every cycle"; `cycle19/REVIEW-19.md`, 7).
- **The question "the same payment, or a second one?"** names the mark nearest to the receipt, where several fit on two months (`cycle22/REVIEW-22.md`, G2).
- **After "a second one"** the user can say which month, where more than one could own the payment (`cycle23/REVIEW-23.md`, H3). The card "Record this early payment?" also names a payment of the same amount on the month before (H2).
