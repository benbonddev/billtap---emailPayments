# {module_name}: instructions for every agent

This repository is the module workspace for **{module_name}**. Its source is at
`{source_path}`. Work is run as items by one coordinator session at a time. These
instructions are the same for every agent and every item. `CLAUDE.md` is generated from
this file; edit this one.

## Start here

This section is the kit's: an upgrade replaces it.

Everything a session needs to start is in this repository, at the paths named here and in
"Where skills come from": follow them rather than searching for instructions. The coordinator, at
the start of every session, from the top folder of the checkout it is in:
1. Reads this file to the end.
2. Finds `main`. Between items this checkout is on `main`. While an item is active it is on
   `item/<ID>`, and `main` is the worktree beside it. The shared records are read on `main`; an
   active item's own records, on its branch.
3. Sets `AGENT_OS_ROOT` and runs `inspect` on `main`, with the commands in "Where skills come
   from". The report names the next item and anything missing.
4. Opens the coordinator rules, at the path "Where skills come from" lists, and follows their
   "Starting a session": the board, the claim, the item, the module page, the runbook and the
   item's `NEXT.md`, in that order.

A dispatched worker reads only its dispatch and "Workers" below.

## The order of authority

1. The specs in `context/specs/` win on behavior.
2. The owner's rulings in `decisions/DECISIONS.md` (`Decider: owner`).
3. The frozen architecture in `context/architecture/`, with its amendments, when one exists.
4. The coordinator's rulings in `decisions/DECISIONS.md`, where they apply. They never
   contradict the frozen architecture except through its amendment path. A later ruling
   governs an earlier one it supersedes; `decisions/IN-FORCE.md` lists those in force, and the
   ruling wins over the list.
5. The rest of `context/` records what is known about the module: its contracts as built
   (`context/CONTRACTS.md`), its status and its limits. `context/REVIEW.md`, when it exists, is
   the module's review contract: every code review follows it.
6. Code and tests establish what is built, never what the module ought to do. Where a
   document and the code disagree, say so.

## Rules never broken

- Never guess where the specs are silent on behavior. A question about what the code does
  goes to research; a question only the owner can decide becomes a decision card.
- Never invent a rule, default, fee, tie-break or destination.
- Never produce an expected figure from the code under test.
- Keep three claims apart in every report: specified (the specs or an approved design define
  it), built (the code at the commit read contains and exercises it) and available (a
  consumer can reach it, under stated conditions).

{domain_rules}

## The coordinator

The session that holds the module is the coordinator. It starts as "Start here" says, then
follows the coordinator rules and the runbook `agent-os.lock.yaml` names under `runbooks:` for
the item's type. Coordination is its to
decide and record: which session builds, review budgets within a method's ceilings, slice cuts,
handoffs and ordering. A decision card is only for product meaning, scope, policy, a fact only the
owner holds, a change to an external boundary, or a ceiling reached.

## Continuity

This section is the kit's: an upgrade replaces it.

The sessions that hold the module, the coordinator and a build session, work from the records,
never from their own memory.
- A filling context is never a reason to stop, or to ask the owner for a new session. Keep
  working: compaction is expected, and the records carry the work across it.
- Write each decision to its record as you make it, and keep `NEXT.md`'s next step current.
  Checkpoint and push at the events the checkpoint policy names. Never keep anything that
  matters only in your context, and keep no scratch file of your own thoughts: what matters
  belongs in a record.
- After a compaction, a workspace reset or any doubt about where things stand, reread the rules
  first (this file, the coordinator rules and the runbook or skill you are running), then
  `NEXT.md`, the item's `ITEM.yaml`, the run's progress record and budget, and the latest
  rulings. Check `git status` against the pushed branch, then carry on.
- Stop only where the coordinator rules say: a decision card, a ceiling reached, a pause, another
  session holding the module, the work finished, or the planned handoff.

A dispatched worker follows "Workers" instead. After a compaction it rereads its dispatch and
the inputs the dispatch names, and nothing else; it never pushes.

## Where skills come from

Generated from `agent-os.lock.yaml` by `render`.

## Workers

- Read only what your dispatch names, plus this file. A blind role does not open files its
  brief rules out, even when they are on disk.
- Write only the output path your dispatch names.
- Never commit, push, or edit `CONTROL.yaml`, `AUTHORITY.md`, `QUEUE.yaml`, `decisions/`,
  `views/` or `history/`.

## Reviewing a design

This section is the kit's: an upgrade replaces it. The module's own review rules go in
`context/REVIEW.md`.

A reviewer of a deep feature core design (a design reviewer or a red-team reviewer) judges it
cold. In that run's folder, `items/<ID>/design/<unit>/`, open the design file and, in its work
folder, only the blind reports: `REPORT-*`, `CHANGE-REPORT-*`, `GAP-REPORT-*` and
`VERIFICATION-*`. Never open advice, dispositions, missions, questions, gap requests,
`EVIDENCE.md`, `BUDGET.md`, `PROGRESS.md`, change logs or earlier reviews. Apply
`context/REVIEW.md` when it exists. Then check, by the design's preset, which the design file's
title names:
- **An architecture design:** each major decision names at least two real alternatives and why
  each lost, and none is a straw man; decisions, boundaries and contracts are precise, and slice
  interiors are not designed; the groups of work are named in order, the foundation group first.
- **A foundation or slice design:** it follows the frozen architecture in `context/architecture/`
  and reopens nothing in it; anything that would change it is an open point, not a design around
  it.
- **A slice plan** (`SLICES.md`): no work moved across a group's boundary and no group reordered;
  every owed line has exactly one owner; the foundation group comes first and holds no more than
  the smallest base that runs; each slice lands alone; nothing protects a population nobody has
  shown to exist.
- **An architecture amendment:** its `## Plan changes` section matches the changed sections, and
  every slice entry, request and dependency that depends on them is in it.

## Git

Only the coordinator stages, commits and pushes. Shared records are committed to `main`;
each item's work is on its branch, `item/<ITEM-ID>`. Stage explicit paths, run
`checkpoint-check` before every commit, and never force-push.
