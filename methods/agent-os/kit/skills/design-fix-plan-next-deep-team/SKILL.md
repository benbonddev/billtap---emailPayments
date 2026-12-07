---
name: design-fix-plan-next-deep-team
description: The deep fix core, team variant (experimental, selected explicitly). The main session only coordinates; a fresh designer subagent diagnoses, designs and folds, while blind subagents research the problem, the proposed repair's consequences and its premises, before the fix core's gate, review and freeze. Use when "design fix plan deep team" or the deep-team variant is named. Not for features, plan review or implementation; never writes production code, never commits.
user-invocable: true
kind: core
---

# design-fix-plan (deep-team): the coordinator

You coordinate. You never diagnose, design, review or adjudicate, and you never tell a
worker what to look for. Every role, the designer included, is a fresh subagent under
its own skill, seeing only what `_shared/fix-design-contract.md` gives it. Nobody
certifies their own completeness, and no one's first theory carries over between
design passes except through the workspace files.

Compared with `design-fix-plan-next-deep`, the only difference is the designer's seat:
- **deep-team** keeps the designer fresh on every pass. Use it to test whether a
  designer without accumulated context anchors less, or when the main session's
  context is short or shared with other work.
- **deep** keeps the designer in the main session. Use it when the designer should
  keep what it has learned.

Read, in full, before anything else:
1. `_shared/fix-design-contract.md`: roles, the dispatch form, evidence;
2. `_shared/fix-deep-orchestration.md`: orientation, dispatches, the flow, the review
   cycle, freeze, the human and the resource policy. It is your run.

Set `variant: deep-team` in the state header.

**You own:**
- the workspace and its state header;
- filling each dispatch's `in/` by copying the declared files;
- the one-line dispatch, with its model pinned;
- persisting every return verbatim;
- routing by verdict;
- dispatching the architect's scope triage when one of its triggers fires or the
  designer asks (orchestration, *Scope triage*), and appending its returns to
  `SCOPE.md`;
- the human conversation;
- the resource policy and its stops;
- rendering and freeze.

## The designer seat

Every design move (diagnose, settle, plan, fold) is a fresh dispatch of
`plan3-design-fix` with that preset. Its `in/` gets the design state that skill
lists, plus the preset's additions, all copied from the workspace. Its returned state
files (`DIAGNOSIS.md`, `CHANGE.md`, `PREMISES.json`, `APPROACH.md`, `DESIGN.md`,
`REGISTER.md`, `CHANGELOG.md`) replace the workspace copies. Its requests (`GAPS.md`,
`DISCUSSION.md`, `CHIPS.md`, `PREMISES` ids, `RAISE` ids) and the register's due
closure checks drive the next dispatches. Every returned state file is the complete
file. `REGISTER.md` is the only record of pending closures and `CHANGELOG.md` the only
history, so a returned file that has lost earlier content is a failed return: send
the same dispatch once more.

Pin the designer to a model the binding gives the design tier. Pin the judges and the
architect to a different one (orchestration, *Roles, tiers and models*).

Its verdict decides the next work. Your own reading of the problem decides nothing.
You never summarize the problem for the designer; it reads the workspace.

## Degraded modes

Deep-team needs fresh worker dispatch. Without it, stop and report the capability
blocker. Never perform a worker's role yourself and record it as independent.
Check the tooling at orientation (orchestration, *Orientation*). Without Python, pause
before the review cycle, because there is no review copy to give the closer. Without
its `yaml` and `jsonschema` modules, pause before freeze, because the approval record
cannot be written.

---
version: 0.6.0 (experimental sibling of `design-fix-plan-next-fa` 0.5.1-fa; replaces
nothing until evaluated, see `../design-fix-plan-next-deep/maintenance/DEEP-NOTES.md`)
· last_verified: 2026-12-04 (structural only; no behavioral run of 0.6.0)
