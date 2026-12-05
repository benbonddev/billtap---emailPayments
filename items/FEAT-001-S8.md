---
id: FEAT-001-S8
type: slice
title: "FEAT-001 slice S8: Fake mailbox, the connector contract suite and FEAT-002 contracts"
state: queued
groups: []
found_by: owner
parent: FEAT-001
---

## Request

Build slice **S8** of the FEAT-001 stage design: the mailbox contract is executable and the fake meets it; FEAT-002's port types exist.

- **Design it builds:** `items/FEAT-001/design/08_HANDOFF.md`, section "Slices", slice S8, rendered
  from `DESIGN.md` revision 17 (`sha256:773f5c87d12b9e0818c52d288a41260fcc36c45b8ee6b4286e9eb9a0f0b98c07`),
  with `items/FEAT-001/design/APPROVAL.yaml` (review-cleared) as the state authority. Its files, tests
  and ship criterion are the slice's own, as the handoff lists them.
- **Depends on:** FEAT-001-S2.
- **Authority:** the design gate of FEAT-001 passed under the standing mandate
  (`authorized_by: AUTHORITY.md`); this is not the owner's review of the design. Rulings in force,
  D-003 especially: BillTap's earlier email-payments code is never opened or copied.
- **Gates:** `scenarios`, `code-review-S8`, `verification` (`_shared/module-build.md`).
