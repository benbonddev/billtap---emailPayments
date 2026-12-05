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
