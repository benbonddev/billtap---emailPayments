---
id: FEAT-001
type: feature
title: Email Payment Detection foundation stage from design v2.13
state: queued
groups: []
found_by: owner
parent: null
---

## Request

Owner request:

> For this setup, the purpose is new feature development for email payments detection; https://github.com/benbonddev/billtap---emailPayments . design attached in zip.

Owner mandate and scope clarification:

> yes, but it does not need to stop, the design gives a good idea of what the product should deliver, if there is any gaps, this is where design will come in that process. note on depedency, if any contract by designer  adn developers need to inspect BillTap, its here, https://github.com/benbonddev/BillTap , claude_system branch. modification of billtap is phase 2, out of scope for this session, but billtap can be inspected as needed.

## Design documents

These are in `context/specs/`, read-only:

- `context/specs/BillTap-Email-Payment-Detection/00-Overview.md`
- `context/specs/BillTap-Email-Payment-Detection/01-Experience.md`
- `context/specs/BillTap-Email-Payment-Detection/02-Detection-and-trust.md`
- `context/specs/BillTap-Email-Payment-Detection/03-Decisions-and-scheduling.md`
- `context/specs/BillTap-Email-Payment-Detection/04-Data-privacy-and-compliance.md`
- `context/specs/BillTap-Email-Payment-Detection/05-Testing-and-scenarios.md`
- `context/specs/BillTap-Email-Payment-Detection/06-Contracts-and-ownership.md`
- `context/specs/BillTap-Email-Payment-Detection/07-BillTap-App-Integration.md`
- `context/specs/BillTap-Email-Payment-Detection/README.md`

## How it runs

This is a feature stage item. `module-coordinator-feature` cuts it into slices, each its own
item with this one as its parent, and this item completes when every slice has and the stage
terminal review passes.

## Current scope and acceptance

Read `context/SCOPE.md` before designing the stage and `context/HOST-REFERENCE.md` before relying on BillTap behavior. Resolve design gaps through the feature process and record decisions under `AUTHORITY.md`.

This item delivers the module accepted for host integration (superseded by D-001: see "Scope ruling" below). BillTap may be inspected at the pinned `claud_system` reference; modifying BillTap is deferred to the owner's Phase 2. The complete real-app 1a gate and production qualification are not this item's completion claim. Build real module behavior and the reusable test kit, while preserving future host and device obligations explicitly.

Choose executable validation commands and the handback format during stage design. The absent source folder is normal for this new module: the initial design reads `context/specs/BillTap-Email-Payment-Detection/`, and implementation slices create the source.

## Scope ruling (D-001, 2026-12-05)

The owner re-scoped this item in session; `decisions/DECISIONS.md` D-001 is the record. This item
is now the **foundation stage**, designed once with `design-plan-next`:

- **Designed and reviewed for the whole module:** the architecture of the whole v2.13 module and
  every contract between its components, so the later per-slice designs build against reviewed
  seams.
- **Built here:** the record model and evidence ledger, the pure decision engine, the email-store
  commit, and the fake host, fake mailbox and testbed, proving the module portions of integration
  exercises 20, 21 and 22 (`context/SCOPE.md`, "First design work", item 4).
- **Completes when** its slices land and its stage terminal review passes. It no longer carries
  the acceptance claim "module accepted for host integration"; that moves to the last stage of the
  module work (FEAT-002, or the last item FEAT-002 is split into).

Everything else above stands: the v2.13 product behavior, BillTap as a read-only reference, and
BillTap modifications as the owner's later Phase 2. Choosing the toolchain, source layout,
validation commands and handback format remains this item's design work.
