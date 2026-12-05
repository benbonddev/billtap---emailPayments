# emailPayments: module workspace

This repository is where work on **emailPayments** is done: reviewing it, fixing it and
building on it. Each piece of work is an item, run by a coordinator session from start to
landing. The provisional source root is `src`; implementation begins after the feature design and its required reviews.

Set up for feature work on 2026-12-04.

## What was supplied

BillTap-Email-Payment-Detection-v2.13.zip; SHA-256 455b5b041586096b97bfb72eb9ec3af982ef154171879c916da12a53cfaaa5b3; all 11 extracted files preserved in context/specs/BillTap-Email-Payment-Detection

## Where things are

| What | Where |
| --- | --- |
| Module source and tests | `src` |
| Specs and design inputs, read-only | `context/specs/` |
| What is known about the module | `context/` |
| The board: what is active, queued, waiting on you and done | `views/BOARD.md` |
| Work items | `items/` |
| Rulings | `decisions/` |
| Your standing mandate, and any pause | `AUTHORITY.md` |
| Rules every agent follows | `AGENTS.md` |
| Paths, validation, handback, Git policy | `WORKSPACE.yaml` |

## How to start

Open a session in this repository and say: "Run `module-coordinator-feature` on FEAT-001." The
session reads `AGENTS.md`, the board and the item, and carries the work through under the
mandate in `AUTHORITY.md`. It resolves design gaps through research, design and recorded decisions, and continues within the owner's scope. BillTap may be inspected; changes to BillTap are deferred to the owner's Phase 2.

To check the workspace, run
`python3 "$AGENT_OS_ROOT/tools/module_workspace/cli.py" inspect --workspace .`

## Scope to read first

- [Authority](AUTHORITY.md): the owner's mandate and original clarification.
- [Scope](context/SCOPE.md): module completion, host integration deferral, and the two meanings of Phase 2.
- [BillTap reference](context/HOST-REFERENCE.md): the exact read-only source branch and commit for research.

The first item is ready for feature design. There is no module source or test harness yet. Validation commands and the handback format remain explicit design work; the feature coordinator resolves them before the relevant build and landing gates.
