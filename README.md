# emailPayments: module workspace

This repository is where work on **emailPayments** is done: reviewing it, fixing it and
building on it. Each piece of work is an item, run by a coordinator session from start to
landing. Source and tests live in `src`; package and validation tooling are implemented.

Set up for feature work on 2026-12-04.

## What was supplied

BillTap-Email-Payment-Detection-v2.13.zip; SHA-256 455b5b041586096b97bfb72eb9ec3af982ef154171879c916da12a53cfaaa5b3; all 11 extracted files preserved in context/specs/BillTap-Email-Payment-Detection

## Where things are

| What | Where |
| --- | --- |
| Module source and tests | `src` |
| Specs and design inputs, read-only | `context/specs/` |
| What is known about the module | `context/` |
| Module purpose and ordered reading path | [context/MODULE.md](context/MODULE.md) |
| Pinned local methods and supporting tools | `methods/agent-os/` |
| The board: what is active, queued, waiting on you and done | `views/BOARD.md` |
| Work items | `items/` |
| Rulings | `decisions/` |
| Your standing mandate, and any pause | `AUTHORITY.md` |
| Rules every agent follows | `AGENTS.md` |
| Paths, validation, handback, Git policy | `WORKSPACE.yaml` |

## How to start

Open a session in this repository and say: "Resume FEAT-001-S3 with
`module-coordinator-feature`, beginning with its saved recovery handoff." Start with
[AGENTS.md](AGENTS.md), [the module page](context/MODULE.md), and [the board](views/BOARD.md).
The shared records live on `main`; the open item's current records live on
`item/FEAT-001-S3`. Fetch that branch before reading its `NEXT.md`. The methods and helper
are bundled here; a separate agent-os checkout is not required.

From a checkout of `main`, check the workspace with
`python3 methods/agent-os/tools/module_workspace/cli.py inspect --workspace . --runtime chatgpt`
(use `--runtime claude` in that runtime). Then follow the coordinator's claim and recovery
rules. The module remains subject to the owner's mandate and BillTap boundaries.

## Scope to read first

- [Authority](AUTHORITY.md): the owner's mandate and original clarification.
- [Scope](context/SCOPE.md): module completion, host integration deferral, and the two meanings of Phase 2.
- [BillTap reference](context/HOST-REFERENCE.md): the exact read-only source branch and commit for research.

## Saved progress

FEAT-001 is the foundation stage: S1 (package, toolchain and core) and S2 (records and the
memory-store contract) are merged; S3 (engine ownership, outcomes and money) remains open
on its item branch; S4-S9 are queued. FEAT-002 supplies the remaining email-detection
functionality under D-001/D-002. Full-module acceptance belongs to the final stage.

The previous S3 model went offline. Its saved stopping point is cycle-18 fix re-entry 1,
research round `e1`, against source `7fede55`. The old design approval is superseded. The
recorded dispatch 87 has no saved brief or results in the audited checkpoint, so the next
session follows the [current S3 handoff](https://github.com/benbonddev/billtap---emailPayments/blob/item/FEAT-001-S3/items/FEAT-001-S3/NEXT.md)
and its recovery inventory before dispatching again. The board and item records remain the
live progress sources; this paragraph is the workspace-upgrade handoff of 2026-12-07.

Validation and the handback method are recorded in `WORKSPACE.yaml`. BillTap integration,
real-device qualification and the owner's Phase 2 remain future work. Deployment facts
were not supplied; that does not establish that BillTap has no users or saved data.
