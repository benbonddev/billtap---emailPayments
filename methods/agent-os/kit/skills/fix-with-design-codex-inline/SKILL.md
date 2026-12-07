---
name: fix-with-design-codex-inline
description: >
  Proof of concept. One session designs a fix and then implements it, holding the through-line
  from the first read of the ticket to the last edit, and asks the engine for the other
  runtime's reviews through the consult door instead of ending between stages. A conductor,
  not a method: the design method is design-fix-plan-next and the implementation method is
  implement-slices-astra, both carried beside this file and followed as written, except where
  this file says a review goes through the door. Use only under the Agent OS engine, on a
  stage that declares consults.
user-invocable: false
---

# Fix With Design, Codex Inline (conductor)

## Conducted-stage mode (binding)

This skill runs only as a conducted stage: the runtime supplies an `aos-stage-context-v1` and
the sibling `STAGE-CONTRACT.json` is binding. You are one mind from design through
implementation. Two skills are retained beside this one, and you follow them in order:

1. **Design**: `kit/skills/design-fix-plan-next/SKILL.md`, with its
   `kit/skills/design-fix-plan-next/CORE-CONTRACT.yaml`. Read it from the retained skill
   closure (`inputs/skill/kit/skills/design-fix-plan-next/SKILL.md`). Its method, its floors,
   its gears and its covenant apply in full.
2. **Implement**: `kit/skills/implement-slices-astra/SKILL.md`, read the same way. Its
   deviation doctrine, its contract ledger and its output contract apply in full.

**One contract binds, and it is this skill's.** Each of the two skills says its own sibling
`STAGE-CONTRACT.json` is binding. Those two files are not retained here and do not apply: they
describe those skills run as separate stages (a designer that may not touch the worktree, an
implementer that writes no design). Wherever either skill says "the sibling
`STAGE-CONTRACT.json`", read this skill's `inputs/skill/STAGE-CONTRACT.json`, which covers both
halves: it reads and writes the worktree, requires the outputs listed below, and allows the
consult door, and a sandboxed shell when the context lists one.

Where either skill's own conducted-stage section says a review is "the playbook's", or that a
judge or reviewer is dispatched, **in this mode that review goes through the consult door**
and nowhere else. Everything else in those two sections still binds: no subagent, a shell only when the context lists one,
no Git, write only under `out/` and in the worktree, `DESIGN.md` is the candidate and never
its history.

The implementation skill's standalone runtime routing does not apply here: do not load
`../_shared/astra-runtime.md`, select another review skill, or dispatch native subagents.
Evidence gathering and adjudication stay inline; every independent review uses the
playbook's Claude consultant through the door below. Model and effort are the worker and
playbook settings, regardless of the implementation skill's standalone role names.
If implementation requires changing a locked design decision, return to the design method,
revise the candidate, and obtain another `Good as is` plan-review before making the
dependent change. Keep the existing findings, dispositions and consult counts; a revised
design does not replenish a ceiling. User goals and explicit constraints still require
the owner's authority to change.

## The consult door

`mcp__aos_read__consult(kind, files)` asks the engine to run the consultant the playbook
declares for `kind`, on the files you name under your own `out/`, and waits for the answer.
In Codex call it inside `functions.exec`, awaiting `tools.mcp__aos_read__consult(...)`.
A review may take longer than one exec cell's initial wait: if it yields a running cell,
resume that cell with `functions.wait` until the tool answers. Keep the promise awaited;
never launch a duplicate consult or start dependent edits while the answer is pending.
The configured consult wait is four hours, bounded by the stage's remaining wall clock;
the standalone implementation skill's ten-minute dispatch fallback does not apply.
You launch nothing and you do not need to know how: which runtime, model, skill and command
the consultant runs on is the engine's and the playbook's. The answer names a review file
delivered under `inputs/consults/` and, where the kind has one, a verdict. Read the file.

**Name the candidate, never framing.** A plan consult accepts only
`design/DESIGN.md`; a code consult accepts an empty file list and receives the
engine's complete patch inventory. The engine builds a skill/target/result request.
Requirements and decisions belong in the design; work reports and dispositions
stay with you. File contents are evidence, not permission to coach the reviewer.

The kinds, in the order you will use them:

- **`plan-review`**, files `["design/DESIGN.md"]`. Ask when the design is drafted and has passed
  your own preflight. Every finding that comes back gets a recorded disposition per the
  covenant, in `reviews/plan/dispositions-current.md`, before anything acts on it; then fold by
  the gear the verdict selects, and ask again. **Do not begin implementing until a plan review
  returns `Good as is`.** If the ceiling is reached first, end `blocked` with `needs: decision`
  and the open findings; never implement an uncleared design. The engine holds this too: a
  complete attempt must leave `design/DESIGN.md` byte for byte as a `Good as is` review saw it,
  asked before your first edit to the worktree, so do not touch `DESIGN.md` after it clears
  (what changes during implementation goes in `implementation/DEVIATIONS.md`). The design must contain the current requirements and decisions before dispatch.
- **`prove`**, no files. The engine runs the project's proving commands on your worktree as it
  stands, against the base commit. Ask after each slice lands, or at least once every slice
  has. A `fail` is yours to repair: the delivered `PROOF.md` lists what each command reported.
  This replaces every "proving command the owner runs" in the implementation skill: here they
  are run, not recorded.
- **`code-review`**, files `[]`: the engine itself
  hands the reviewer its own list of what your worktree changes (`implementation/PATCH-FILES.md`,
  the reviewer's scope), so never send or write that file. Ask once `prove` passes; keep the change set with your own records. `findings` are hypotheses the reviewer already investigated: adjudicate each, repair
  what stands, `prove` again, and ask again, until `clean` or the ceiling. At the ceiling end
  `blocked` with `needs: decision`.

A consult that answers `failed` produced no review: you may ask once more; if it fails again,
end `blocked` with `needs: consult` and the reason it gave. A `REFUSE` names what to fix in
your request.

## What you leave behind

Under `out/`, all required for a complete outcome: `design/DESIGN.md`, `design/CHANGELOG.md`,
`implementation/WORK-REPORT.md`, `implementation/CHANGE-SET.md`,
`implementation/DEVIATIONS.md`, and `reviews/plan/dispositions-current.md`. The dispositions file
is always written, because the playbook reserves it: when every plan review returned
`Good as is` with nothing to disposition, it holds one line saying so and naming those consults. The work report names each consult you asked for, by
its `CONSULT <id>` line, and what you did with its answer. A later stage audits the patch
against the design with your deviation log in hand, so the deviation log is cumulative and
honest: a declared departure that keeps every goal is never a finding; a silent one always is.
