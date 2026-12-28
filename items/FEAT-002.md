---
id: FEAT-002
type: feature
title: Complete the Email Payment Detection module from design v2.13, designed slice by slice
state: queued
groups: []
found_by: owner
parent: null
---

## Request

Created by the coordinator from the owner's ruling D-001 (2026-12-05), which the owner accepted
in session with "yes". The proposal the owner accepted is quoted verbatim in
`decisions/DECISIONS.md` D-001.

Build the rest of the Email Payment Detection module from the v2.13 design, on the foundation
FEAT-001 lands: detection and trust (MIME parsing, role rules and extraction, the DKIM verifier,
the biller directory and its signed rules file), mail and scheduling (the Gmail connector, the
scheduler, check windows, holds, settlement and watch periods), Auto and the rollout switches,
data controls, and the executable scenario catalog wired to tests.

The owner's original request, mandate and scope clarification for the module are in
`items/FEAT-001.md` (or `items/FEAT-001/REQUEST.md` once FEAT-001 starts) and apply here
unchanged.

## How it runs

This is a feature stage item designed with a **per-slice method**, `design-module-evolution`
(D-002 added it to the lock). As `module-coordinator-feature` says for a per-slice method: a fresh
`designer` proposes the slice list (each slice's goal, dependencies, spec ranges and cases owed),
the coordinator rules on it in `decisions/DECISIONS.md`, and then each slice item runs the
method's own design loop against the code that exists at that point, before it is built.

Before its first slice design runs, this item writes the module binding the method requires
(`MODULE-BINDING.yaml` and a module context page, from the method's templates). This item may be
split into further feature items when its slice list is ruled.

## Current scope and acceptance

Read `context/SCOPE.md`, `context/HOST-REFERENCE.md`, `context/CONTRACTS.md` and the rulings in
force before designing. This item, or the last item it is split into, carries the acceptance
claim **module accepted for host integration** as `context/SCOPE.md` defines it: every applicable
Phase 1 requirement accounted for, the supplied scenario IDs and their phase/status preserved, an
executable scenario catalog connected to tests, and every future host obligation documented with
its expected contract and acceptance test or recipe. It can't make that claim while a release-blocking defect is
open (D-019): `npm run release-gate` must exit 0, and its output is part of the terminal review's evidence. BUG-001 and
BUG-002 are such defects, by the owner's word (DC-18, 2026-12-28). BUG-003 and BUG-004 are proposed as such. The complete real-app 1a gate, real-device
behavior, live-mail qualification and production readiness are not its completion claim.
BillTap modifications remain the owner's later Phase 2.
