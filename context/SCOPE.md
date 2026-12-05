# Scope and acceptance boundary

## Owner's current work boundary

Build the Email Payment Detection module in this repository from the supplied v2.13 product design. This includes module-owned Phase 1 behavior, real production logic, explicit public and host contracts, repository-owned adapters, and the reusable test kit. The feature design determines the final source layout, toolchain, package boundary, validation commands and slice sequence.

Designers and developers may inspect BillTap as needed. All BillTap source is a read-only reference in this work. Modifying BillTap, integrating its readers, stores, screens, background tasks or reminder engine, and completing the real-app integration gate belong to the owner's later Phase 2. Do not apply patches or commit changes to BillTap in this session.

An absent host capability becomes a documented future host obligation and a tested contract seam. It does not halt module behavior that can be designed and verified independently. Preserve what the inspected host actually does separately from what the future host must provide.

## Two different meanings of phase

| Label | Meaning |
| --- | --- |
| Owner's current module-development phase | Build and verify the emailPayments module in this repository; BillTap inspection is allowed. |
| Owner's Phase 2 | Modify and integrate the BillTap app; deferred from this session. |
| Product design Phase 1 | Gmail launch behavior, built behind switches and tested with fakes; 1a, 1b and 1c are rollout gates. |
| Product design Phase 2 and Phase 3 | Later coverage and discovery defined in the original Overview; not newly activated by the owner's integration-phase terminology. |

Keep original scenario phase/status fields unchanged. Record the integration deferral separately. The supplied design files remain read-only; use scope records and rulings for implementation boundaries.

## Completion for FEAT-001

The acceptance claim is **module accepted for host integration**. It requires the approved module slice plan, module implementation, public contracts, reusable test kit, verification evidence and terminal review. Real parsing, verification, decision, state and repository-owned production components are built; fakes stand in for the external services and host seams under test.

The feature design must account for every applicable Phase 1 requirement and preserve the supplied scenario IDs, expected behavior and product phase/status. An executable scenario catalog should connect applicable cases to tests. A module test result must say whether it ran production logic, a fake adapter, a real adapter or a real device.

Document future host obligations with the expected contract, source evidence where available, and acceptance tests or recipes for the later real adapter. Do not mark the full BillTap 1a gate, real-device behavior, live-mail qualification or production readiness complete from fake-host results.

## First design work

1. Read the supplied documents and the pinned host reference; settle the module/host ownership boundary with evidence.
2. Choose the module source layout, toolchain, validation commands and handback format. `src` is the provisional source root; no source was supplied. `validation: []` and `handback: null` are unresolved setup facts, to be resolved through design before implementation/final landing requires them.
3. Turn the product design into reviewed slices with explicit requirements, dependencies, cases and integration handback obligations.
4. Prove the module portions of integration exercises 20, 21 and 22 early: a past-due statement after two payments; restart after "Yes, I paid"; Undo against a stale reminder plan. Preserve the later real-host/device exercises.

The integration document's build order describes BillTap integration. The feature designer must also account for the module's connector, verifier, parser, directory, bindings and decision engine; that integration order alone is not a complete module implementation plan.

## Verification deferred to integration or external qualification

- The host contract suite against the real BillTap adapter and SQLite payment lifecycle, including occurrence locks and concurrency.
- Real app readers, debt replay, Monitoring, caches, forecasts, derived-store integration and the differential residency canary.
- Actual reminder reconciliation and device delivery, native background behavior, locked-device access, reboot and backup exclusion.
- Live Gmail/DNS contracts, signed real-email corpus coverage, template qualification, external sign-in approval and release checks where their required environment is unavailable.
- The complete single-device 1a acceptance result; the design's second-device/cloud-sync deferrals continue to apply.

These are explicit pending verification obligations. They do not prevent independent module design and implementation from proceeding. Where a module-level real-service check becomes possible without modifying BillTap, it may be run and its actual evidence recorded.

## Sources

- Owner clarification, verbatim in `AUTHORITY.md` and `items/FEAT-001.md`.
- `specs/BillTap-Email-Payment-Detection/00-Overview.md`: Design principles; Phasing and rollout.
- `specs/BillTap-Email-Payment-Detection/05-Testing-and-scenarios.md`: test layers, catalog, invariants and qualification gates.
- `specs/BillTap-Email-Payment-Detection/06-Contracts-and-ownership.md`: ownership and component contracts.
- `specs/BillTap-Email-Payment-Detection/07-BillTap-App-Integration.md`: API, reusable test kit, acceptance exercises and Build order.
