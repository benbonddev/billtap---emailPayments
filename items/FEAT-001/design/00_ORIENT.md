# 00_ORIENT: FEAT-001 stage design

## State header (the workflow-state authority for this design; standalone mounting)

| Field | Value |
| --- | --- |
| Method | `design-plan-next` 0.3.2, agent-os `7956a2931a082567eda67bb1bea927310bc1b834` |
| Mounting | `module-coordinator-feature` step 1; the coordinator session is the main designer |
| Ticket | `items/FEAT-001/REQUEST.md` (includes the "Scope ruling (D-001)" section) |
| Workspace | `items/FEAT-001/design/` |
| Design roots (read-only) | `../billtap---emailpayments-src/context/specs/BillTap-Email-Payment-Detection/` at source commit `5367f5409d2e372d9a73e71f9b2a758678488f0c`; the source path `src` does not exist yet, so the specs folder is the design root (runbook step 1, "a new module") |
| Other inputs | the rest of `context/` and the rulings in force (D-001, D-002) at the source commit |
| Host reference (read-only) | BillTap `benbonddev/BillTap` branch `claud_system` at `e7a512b0aaf8094ba3b731859a12f80146a06fd5`, checked out at `/home/claude/billtap` |
| Rung | **heavy**: shared contracts, persistence, money, privacy and security triggers all apply. Heavy adds the readiness gate (seam tables section 3) and the two-lens middle cycles |
| Interaction mode | `autonomous-park`, under the owner's standing mandate: ordinary gaps are resolved by research and recorded rulings; a genuine product or scope fork becomes a decision card in `NEXT.md` with the affected parts marked `provisional-on` |
| Park state | not parked (DC-1 resolved by D-004) |
| Lineage basis | L1 (initial) |
| Substantive cycles, this lineage | 15 of 18 (ceiling raised by owner ruling D-004) |
| `substantive_cycles_total` | 17 of 23 (D-004) (one unit per substantive review returned; the standalone default) |
| `substantive_cycle_debt` | 0 |
| Material folds | 15 |
| Roles (from `roles/claude.yaml`) | researcher: sonnet/high; gate, red-team, design-reviewer: opus/high; coordinator and designer: this session (Claude Opus 5.5). Judge independence: **same-model** (the coordinator runs on Opus) |

## Item boundary the design must hold

- Product behavior: the v2.13 specs. Scope: D-001's foundation stage, with the whole module's
  architecture and every contract between its components designed and reviewed here.
- BillTap is a read-only reference; its modifications are the owner's later Phase 2. Missing host
  capabilities become documented future obligations and tested contract seams.
- No expected figure comes from code under test.
- Every report separates specified, built and available.

## Degraded modes declared

- **No nested dispatch.** Workers launched by this session cannot launch workers themselves
  (tested 2026-12-05: a subagent reported no Agent tool). Every evidence mission and every judge
  is therefore dispatched directly by this session, one level deep. Design-plan-next needs nothing
  deeper, so nothing in the method is degraded by this.
- **Terrain store.** The method mirrors neutral terrain to the agent-os store; the agent-os
  checkout is read-only here (runbook step 1), so terrain notes stay in this workspace under
  `terrain/`.

## Log

- 2026-12-05: orientation written. Knowledge inventory over all eight specs (move 1b).
- 2026-12-05: missions drafted by a blind Sonnet drafter, adjudicated to 15, validator exit 0; 15 researchers dispatched.
- 2026-12-05: owner ruling D-003 (earlier email-payments code out of scope). M-8, M-9, M-10, M-15 stopped before writing and withdrawn; 11 missions continue.
- 2026-12-05: M-16 resolved DD-09; research sufficient. Approach written; gate round 1 (blind Opus `vet2-gate`): verdict (d), nine missing elements (M1..M9) and three notes, all dispositioned in `05_GATE-r1.md` "Resolution Record" and folded into `04_DECISIONS.md` (DD-05, DD-08, DD-09, DD-12 revised; DD-15..DD-21 added) and `05_APPROACH.md`. One re-gate dispatched (the method's limit).
- 2026-12-05: re-gate (round 2 of 2, blind Opus): verdict (d), six missing elements; gate budget spent. All dispositioned in `05_GATE.md` "Resolution Record" and folded into `04_DECISIONS.md` (DD-05, DD-09, DD-10, DD-12, DD-15 revised; DD-22 added; P-6 verified in use) and `DESIGN.md` revision 2. Next: preflight (move 4a), then the opening cycle (`vet4-redteam`).
- 2026-12-05: preflight clean (`06_PREFLIGHT.md`). Cycle 1 (opening, lineage L1): `vet4-redteam`, blind Opus, against DESIGN.md sha256 `f766a32f…`, output `07_CYCLES/C1.md`.
- 2026-12-05: cycle 1 returned needs-changes (3 HIGH, 10 MED, 2 notes); every raise dispositioned in `07_CYCLES/REGISTER.md`; one consolidated fold → `DESIGN.md` revision 3 (sha256 `0454c782…`), DD-04/15/17/20/09 revised, DD-23..DD-26 added; focused preflight clean. Cycle 2 (heavy middle cycle): both lenses against revision 3.
- 2026-12-05: cycle 2 (both lenses vs revision 3): red-team needs-changes (4 blocking, 7 tightening), ultimate Good with targeted amendments (2 High, 4 Medium). Grouped by proposition in `07_CYCLES/REGISTER.md`; assessment recorded (time and revision rules recurred → method changed to exhaustive tables C3a and C4a). One consolidated fold → `DESIGN.md` revision 4; DD-05, DD-15, DD-23, DD-25, DD-26 revised, DD-27 added. Next: the closing confirmation (`plan-review-ultimate`).
- 2026-12-05: cycle 3 (both lenses vs revision 4): ultimate Good with targeted amendments (1 blocking, 5 medium, notes), red-team needs-changes (2 HIGH, 5 MED). Grouped in `07_CYCLES/REGISTER.md` with the assessment (plan bookkeeping moved inside the transaction; a projection-lint miss found, rerun over every DD row). One consolidated fold → `DESIGN.md` revision 5; DD-21, DD-23, DD-24 revised, DD-28 added. Both lenses call the architecture sound. Next: the closing confirmation (`plan-review-ultimate`).
- 2026-12-05: cycle 4 (closing confirmation vs revision 5): Good with targeted amendments, not clean (1 High, 3 Medium, 2 notes); architecture confirmed again. Fold → `DESIGN.md` revision 6 (DD-29 reminder plan split; statement amounts list; public read types defined; nullable cycle-state decision refs; withdrawn lifecycle). Next: closing confirmation again.
- 2026-12-05: cycle 5 (closing confirmation vs revision 6): Good with targeted amendments, 3 Medium, nothing blocking. G2 fold → `DESIGN.md` revision 7. Fuel gauge met (two cycles adding nothing architectural, no open blocker), but the approval must bind to reviewed bytes, so one more confirmation on revision 7.
- 2026-12-05: cycle 6 (closing confirmation vs revision 7): Good with targeted amendments (1 High, 2 Medium). Assessment: the host-mapping proposition recurred, so it became an exhaustive table from M-1's lists; `act` staleness became a per-card-kind table; identity salt added. Fold → `DESIGN.md` revision 8 (960 lines; growth since revision 2 is 45%, from tables and seams: length earned; the next fold opens with an accretion audit). Next: closing confirmation.
- 2026-12-05: cycle 7 (closing confirmation vs revision 8): Good with targeted amendments (1 High, 1 Medium). Accretion audit recorded (length earned: tables and seams). Fold → `DESIGN.md` revision 9 (DD-30 linked pair as one transfer; `act` refreshes host-stale cards and allows retry after refusal). Next: closing confirmation.

- 2026-12-05: cycle 8 (closing confirmation, `plan-review-ultimate`, blind) returned Good with targeted amendments: 1 High (finalizer card succession bypassed `act`'s staleness check, introduced by the cycle 3 fold), 2 Medium (HostBill cadence; slice type dependencies), 3 lower risks and the H-05 BillTap facts. All addressed in DESIGN.md revision 10 (sha256 `ebbd303d…`, 988 lines, +13). Disposition in `07_CYCLES/REGISTER.md`. Fuel: lineage 8/10, total 10/15. Next: cycle 9 closing confirmation.
- 2026-12-05: cycle 9 (closing confirmation, blind) returned Good with targeted amendments, minor-local: 0 High, 3 Medium, all on the `i_paid` write into BillTap (fingerprint meaning; amount ceiling, intent and stranded attempts; count-once with earlier email payments), plus a stale-reason precedence note. All addressed in DESIGN.md revision 11 (sha256 `704546d6…`, 1,022 lines). Focused preflight clean; accretion audit recorded (`length earned`). Fuel: lineage 9/10, total 11/15; cycles 8 and 9 added nothing architectural. Next: cycle 10, the last on this lineage. If it returns with no blocker, freeze under the fuel gauge.
- 2026-12-05: cycle 10 (the last on L1) returned 2 High, 1 Medium: BillTap's settlement law contradicts 07's host arithmetic; the `recordUserPayment` mapping is incomplete; `monitoringEvents` by time. Both Highs verified firsthand. Assessment: one proposition recurring since cycle 8 (host-contract fidelity), so the method changes to a class sweep (M-17, dispatched). Parked `NOT READY — needs decision` at the lineage ceiling.
- 2026-12-05: owner ruling D-004 raised every review ceiling by eight (lineage 18, total 23); unparked. M-17 class sweep returned; premise P-9 (07's host contract is BillTap's behavior) flipped; G4 re-entry in C5 and its dependents. Folded with cycle 10 into DESIGN.md revision 12 (sha256 `c3dcc4a8…`, 1,084 lines). Focused preflight clean. Next: cycle 11.
- 2026-12-05: cycle 11 (closing confirmation, blind) returned Good with targeted amendments, minor-local: 0 High, 3 Medium (DD-39 check order; a refused "Yes, I paid" card; a BillTap payment settling on the strength of an email payment) plus two adopted opportunities (randomness port; per-step checks in the testbed). Folded into revision 13 (sha256 `b7e2e8d4…`, 1,103 lines). Cycles 9, 10 and 11 found nothing architectural; the re-derived host contract held. Next: cycle 12.
- 2026-12-05: cycle 12 returned 1 High, 3 Medium. Assessment: cycles 11 and 12 recurred on when BillTap's settle stands in the combined view; method rerun: one principle and an exhaustive table (DD-45), plus DD-46, DD-47 and a narrowed DD-42. Folded into revision 14 (sha256 `909dad3e…`, 1136 lines). Next: cycle 13.
- 2026-12-05: cycle 13 returned Good with targeted amendments, minor-local, 0 High, 3 Medium (manual payment shape and data controls; monitoring sequence durability; event keys across interpretations) plus the S6 split. Folded into revision 15 (sha256 `199b780e…`, 1,174 lines). Fuel gauge: cycles 12 and 13 added nothing architectural; a clean or non-architectural cycle 14 with no open blocker freezes. Next: cycle 14.
- 2026-12-05: cycle 14 returned 1 High (DD-42's cap ran in the unsafe direction; my cycle 12 fold) and 1 Medium (three store construction paths). Folded into revision 16 (sha256 `1bdcc2c0…`, 1195 lines) by adopting 03's own degraded-trust rule and one store composition root. Freeze rule for cycle 15: no High and nothing architectural → fold with a focused preflight and freeze.
- 2026-12-05: cycle 15 returned 0 High, 4 Medium, nothing architectural. Folded into revision 17 (sha256 `773f5c87…`, 1221 lines). **Frozen** under the fuel gauge: `APPROVAL.yaml` review-cleared, `08_HANDOFF.md` rendered.
