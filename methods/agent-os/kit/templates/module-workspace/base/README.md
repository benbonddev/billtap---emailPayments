# {module_name}: module workspace

This repository is where work on **{module_name}** is done: reviewing it, fixing it and
building on it. Each piece of work is an item, run by a coordinator session from start to
landing. The source lives at `{source_path}`.

Set up for {purpose} work on {set_on}.

## What was supplied

{supplied}

## Where things are

| What | Where |
| --- | --- |
| Module source and tests | `{source_path}` |
| Specs and design inputs, read-only | `context/specs/` |
| What is known about the module | `context/` |
| The board: what is active, queued, waiting on you and done | `views/BOARD.md` |
| Work items | `items/` |
| Rulings | `decisions/` |
| Your standing mandate, and any pause | `AUTHORITY.md` |
| Rules every agent follows, and where to start | `AGENTS.md` |
| The methods each step runs, and where they are | `AGENTS.md`, "Where skills come from" |
| Paths, validation, handback, Git policy | `WORKSPACE.yaml` |

## How to start

Open a session in this repository and say: "Run `{first_runbook}` on {first_item}." The
session starts as `AGENTS.md` "Start here" says, and carries the work through under the
mandate in `AUTHORITY.md`. It stops only for a decision card, which the board lists.

The methods it runs, and the command that checks the workspace, are in `AGENTS.md` "Where
skills come from".
