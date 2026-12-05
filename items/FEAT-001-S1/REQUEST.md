---
id: FEAT-001-S1
type: slice
title: "FEAT-001 slice S1: Package, toolchain and core"
state: queued
groups: []
found_by: owner
parent: FEAT-001
---

## Request

Build slice **S1** of the FEAT-001 stage design: the repository builds, type-checks, tests and guards itself; the core values, digests, banking calendar and zone calendar exist.

- **Design it builds:** `items/FEAT-001/design/08_HANDOFF.md`, section "Slices", slice S1, rendered
  from `DESIGN.md` revision 17 (`sha256:773f5c87d12b9e0818c52d288a41260fcc36c45b8ee6b4286e9eb9a0f0b98c07`),
  with `items/FEAT-001/design/APPROVAL.yaml` (review-cleared) as the state authority. Its files, tests
  and ship criterion are the slice's own, as the handoff lists them.
- **Depends on:** nothing.
- **Authority:** the design gate of FEAT-001 passed under the standing mandate
  (`authorized_by: AUTHORITY.md`); this is not the owner's review of the design. Rulings in force,
  D-003 especially: BillTap's earlier email-payments code is never opened or copied.
- **Gates:** `scenarios`, `code-review-S1`, `verification` (`_shared/module-build.md`).
