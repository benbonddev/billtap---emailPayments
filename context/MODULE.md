# emailPayments: the module page

What a session needs to know about this module before it works on it. The page points to the
module's own documents rather than repeating them, and each of those wins over it. Setup wrote it
from what was supplied, and the coordinator keeps it current. `render` rewrites the sections that
say they are generated, from `WORKSPACE.yaml`. A thing not known yet says so, with what will
settle it. A section still holding a `fill:` note has not been written yet, and `inspect` names
it.

## What it is for

Email Payment Detection lets BillTap recognize a biller's payment emails on the user's
phone and use verified evidence to update bill status and reminders. Decisions are
deterministic and explainable; uncertain matches ask the user. Mail and derived data stay
on the device, and the detection pipeline uses no AI. The product goals and seven governing
principles are in [the v2.13 Overview](specs/BillTap-Email-Payment-Detection/00-Overview.md).

This repository builds its own implementation from those specifications. It currently
contains a foundation in progress, not an accepted module integrated into BillTap.

## Read first

1. [Agent instructions](../AGENTS.md), [authority](../AUTHORITY.md) and
   [standing choices](../STANDING.md): startup, mandate, boundaries and preserved methods/models.
2. [Scope](SCOPE.md) and [rulings in force](../decisions/IN-FORCE.md): the foundation/final-stage
   split, acceptance boundary and owner decisions. The full [decision log](../decisions/DECISIONS.md)
   is authoritative over its generated view.
3. [Product Overview](specs/BillTap-Email-Payment-Detection/00-Overview.md): links to each
   detailed specification and the behavior it owns. Read the detailed documents relevant
   to the work; do not treat the Overview as a replacement for them.
4. [Host reference](HOST-REFERENCE.md) and [workspace manifest](../WORKSPACE.yaml): pinned
   read-only reference, allowed uses and forbidden prior implementation paths.
5. [Contracts as built](CONTRACTS.md): the source-backed foundation contracts and obligations
   on later slices. The approved [FEAT-001 design](https://github.com/benbonddev/billtap---emailPayments/blob/item/FEAT-001/items/FEAT-001/design/08_HANDOFF.md)
   lives on its parent branch while the parent is open.
6. [Board](../views/BOARD.md) and `CONTROL.yaml` on `main`: current active/open items and queue.
7. [S3 NEXT.md](https://github.com/benbonddev/billtap---emailPayments/blob/item/FEAT-001-S3/items/FEAT-001-S3/NEXT.md)
   and the recovery inventory it names, read on `item/FEAT-001-S3`: exact restart point,
   current source, unavailable dispatch artifacts and the next permitted action.

## Where it sits in the app

The module was created here from the supplied v2.13 design; it was not extracted from the
BillTap implementation. The original upload supplied specifications, not source or a test
harness. S1/S2 subsequently built package tooling, core types, records and the memory-store
contract with tests. Source and test code are under `src/`; validation tooling also lives
under `scripts/` and the root package/compiler configuration.

BillTap is the future host. Its permitted contracts and shared tooling may be inspected at
the revision in [HOST-REFERENCE.md](HOST-REFERENCE.md), subject to D-003 and the forbidden
paths in `WORKSPACE.yaml`. The existing email-payments implementation and its related tests
are not research inputs. No source from those paths is reused. The target folder in BillTap
has not been selected: the owner chooses it in the later integration phase, and it cannot
be the occupied `src/services/email-payments/` path.

The final host adapter, reminder integration, device behavior and live Gmail/DNS
qualification are future obligations listed in [SCOPE.md](SCOPE.md). Contract fakes prove
module behavior only. The owner confirmed that this new repository has saved no payment-decision records outside tests (DF-01, 2026-12-07). That fact makes no assertion about the earlier BillTap implementation, its users or saved states.

## Foundation and remaining work

Under D-001, FEAT-001 designs the whole module's architecture and contracts with
`design-plan-next` and builds nine foundation slices. S1/S2 are merged, S3 is open on its
item branch, and S4-S9 are queued. FEAT-001 ends with its stage terminal review and the
module portions of exercises 20, 21 and 22. Under D-002, FEAT-002 designs the remaining
functionality slice by slice with `design-module-evolution` against that foundation.
The final stage owns acceptance as a complete module ready for host integration.

The 2026-12-07 recovery checkpoint leaves S3 at fix-C18 re-entry 1 (`e1`), following the
previous model going offline. `7fede55` is the active research source; `f91b06b` remains
historical review/design evidence. The prior fix approval is superseded. Read S3's branch
records for current readiness rather than treating saved implementation as gate clearance.

## Findings and future protections

The pinned [scope-triage contract](../methods/agent-os/kit/skills/_shared/scope-triage.md)
governs the next reconciliation and S3 close: `fix-now`, `ticket`, `other-layer`,
`unreachable`, `settled` or `owner`, with evidence and a named owner. Existing findings,
chips and obligations keep their current state during this upgrade. A future S6, parser or
host protection does not protect today's implementation; planned work cannot close a
current obligation. Unknown deployment facts cannot justify an `unreachable` disposition.

## The source

Generated from `WORKSPACE.yaml` by `render`.

`src`.

## How it is checked

Generated from `WORKSPACE.yaml` by `render`.

The module's checks: the coordinator runs them before any review, and verification runs them on
the candidate entering `main`.

- `npm ci`
- `npm run typecheck`
- `npm test`
- `npm run check`

How work goes back to the app: subtree: the whole src/ tree copied as-is to a BillTap folder the
owner chooses in Phase 2 (never src/services/email-payments/), with a manifest listing every
file and its SHA-256 in a runtime section and a test-only section (src/testing/), the source
commit, and the compiler and Jest settings verified under (DD-04; the manifest is built by
FEAT-001-S9).

## Inputs still to come

Generated from `WORKSPACE.yaml` by `render`.

None: everything this workspace was set up for has arrived.
