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

## Completion by stage (D-001 and D-002)

FEAT-001 is the foundation stage. Its `design-plan-next` design defines the architecture of
the whole module and its inter-component contracts, and its nine slices build the record
model, evidence ledger, pure engine, email-store commit, fake host, fake mailbox and testbed.
It proves the module portions of integration exercises 20, 21 and 22 and ends with its own
stage terminal review. S1 and S2 are merged; the current slice and gates are on the board
and each open item's branch.

FEAT-002 supplies the remaining v2.13 module functionality, designing each slice with
`design-module-evolution` against the foundation as built. It may be split into further
feature items by a recorded ruling. D-001 moved **module accepted for host integration**
to the last stage (FEAT-002 or its final successor), not FEAT-001. That final acceptance
requires the complete applicable module implementation, public contracts, reusable test
kit, verification evidence and terminal review. Real parsing, verification, decision,
state and repository-owned production components must be built; fakes stand in for the
external services and host seams under test.

**Release-blocking defects (D-019; owner, DC-18, 2026-12-28).** That acceptance can't be given or claimed while a
defect on [`release-blockers.json`](release-blockers.json) is unresolved, whatever else is complete. `npm run release-gate`
is the check. It must exit 0, and its output goes into the terminal review's evidence. It reads the state of each defect's own item, so a
note or a plan resolves nothing. An item that has a blocker of its own can't close while `npm run release-gate -- <ITEM-ID>`
fails. A defect leaves the list only by the owner's word. The gate's own two defects (X73, X74; D-020) are on the list as well:
no acceptance rests on it before both are closed.

**To evaluate before that acceptance (D-021; owner, DC-21, 2026-12-30).** How often BillTap asks about reminders that print no date is a product
usability concern, `items/FEAT-003-undated-reminder-questions.md`. It is no defect and not on the list above. It needs a written evaluation and the
owner's decision before "module accepted for host integration" is claimed.
The same for limit 9, a payment just before the first bill (`items/FEAT-005-payment-just-before-the-first-bill.md`; D-022).

The feature design must account for every applicable Phase 1 requirement and preserve the supplied scenario IDs, expected behavior and product phase/status. An executable scenario catalog should connect applicable cases to tests. A module test result must say whether it ran production logic, a fake adapter, a real adapter or a real device.

Document future host obligations with the expected contract, source evidence where available, and acceptance tests or recipes for the later real adapter. Do not mark the full BillTap 1a gate, real-device behavior, live-mail qualification or production readiness complete from fake-host results.

## Recorded design and build decisions

The source root is `src`. S1 implemented the package and toolchain; `WORKSPACE.yaml`
records `npm ci`, `npm run typecheck`, `npm test` and `npm run check`. The handback is the
whole `src/` subtree with the S9 manifest, copied to a BillTap folder the owner chooses in
Phase 2, never the occupied `src/services/email-payments/` path (DD-04).

The reviewed foundation design and its nine-slice plan live on the FEAT-001 parent branch.
Continue that design and the existing slice records; the workspace upgrade does not start
a new design lineage. `context/CONTRACTS.md` records built contracts separately from the
design's requirements. The foundation still owes exercises 20, 21 and 22: a past-due
statement after two payments, restart after "Yes, I paid", and Undo against a stale
reminder plan. The real-host/device exercises remain deferred.

D-003 excludes inspection or reuse of BillTap's prior email-payments implementation and
its related tests. Only the permitted host and shared-tooling reference remains available,
under the structured permissions and forbidden paths in `WORKSPACE.yaml`.

The integration document's build order describes BillTap integration. The feature designer must also account for the module's connector, verifier, parser, directory, bindings and decision engine; that integration order alone is not a complete module implementation plan.

## Verification deferred to integration or external qualification

- The host contract suite against the real BillTap adapter and SQLite payment lifecycle, including occurrence locks and concurrency.
- Real app readers, debt replay, Monitoring, caches, forecasts, derived-store integration and the differential residency canary.
- Actual reminder reconciliation and device delivery, native background behavior, locked-device access, reboot and backup exclusion.
- Live Gmail/DNS contracts, signed real-email corpus coverage, template qualification, external sign-in approval and release checks where their required environment is unavailable.
- The complete single-device 1a acceptance result; the design's second-device/cloud-sync deferrals continue to apply.

These are explicit pending verification obligations. They do not prevent independent module design and implementation from proceeding. Where a module-level real-service check becomes possible without modifying BillTap, it may be run and its actual evidence recorded.

## Sources

- Owner clarification, verbatim in `AUTHORITY.md` and the FEAT-001 request on its parent branch.
- `decisions/DECISIONS.md`: D-001 (stage split and final acceptance), D-002 (feature methods), D-003 (excluded prior implementation).
- `specs/BillTap-Email-Payment-Detection/00-Overview.md`: Design principles; Phasing and rollout.
- `specs/BillTap-Email-Payment-Detection/05-Testing-and-scenarios.md`: test layers, catalog, invariants and qualification gates.
- `specs/BillTap-Email-Payment-Detection/06-Contracts-and-ownership.md`: ownership and component contracts.
- `specs/BillTap-Email-Payment-Detection/07-BillTap-App-Integration.md`: API, reusable test kit, acceptance exercises and Build order.
