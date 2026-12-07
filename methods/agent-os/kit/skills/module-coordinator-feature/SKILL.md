---
name: module-coordinator-feature
description: Run a feature in a module workspace. A feature stage item (FEAT-NNN) is designed and cut into slice items (FEAT-NNN-S<k>); each slice is built, reviewed, verified and landed as its own item; the stage completes after a terminal review across every file it changed. New modules and large features run in phases - architecture, slice plan, foundation design, build, then each next slice designed on what is built - on the deep feature core. Use when the active or next item is a feature or a slice.
user-invocable: true
---

# Module coordinator: feature

A feature is built as a stage cut into slices, each slice its own item with its own branch
and its own merges, so slice N+1 starts from a `main` that already holds slice N. This
session is the coordinator. It follows `_shared/module-coordinator.md`,
`_shared/module-workspace-contract.md`, `_shared/checkpoint-policy.md`, and
`_shared/module-build.md` for building each slice.

## The items

| Item | Type | Holds | Completes when |
| --- | --- | --- | --- |
| `FEAT-NNN` | `feature` | the request, the design documents, the stage's design and slice list (in the phased mode: the architecture, the slice plan and the foundation design), the terminal review, the handback | every slice is complete and the stage terminal review passes |
| `FEAT-NNN-S<k>` | `slice` (`parent: FEAT-NNN`) | the slice's goal, its cases, its build and its reviews | its own gates pass: scenarios, code review, verification |

While a slice is the module's active item, its parent is `parked` with the next action
"waiting for its slices"; the board shows how many have landed. The parent is picked again
as step 4 of "Starting a session" in `_shared/module-coordinator.md` says.

## Choosing the design method

The lock's `feature` profile lists the methods; record the choice in the parent's
`ITEM.yaml` `started_on.method`, and the same method in each slice's.

| Method | How the stage is designed |
| --- | --- |
| `design-plan-next` | Once, for the whole stage: a review-cleared `DESIGN.md` structured as slices, and `08_HANDOFF.md`. Each slice item builds its slice of that handoff. |
| A per-slice method, such as `design-module-evolution` | The stage is cut into slices first; then each slice item runs the method's own design loop (missions, blind research, draft, premise checks, architect advice, rulings, revision, readiness, review) before it is built. |
| `design-plan-next-deep`: the phased mode | For a new module or a large feature: architecture, reviewed and frozen; a slice plan, reviewed and frozen; the foundation group designed in full and built; then each later slice designed on what is built. *The phased mode*, below. |

The method is the coordinator's choice, recorded with its reason: the phased mode for a new
module or a feature large enough to need its own architecture, one `design-plan-next` design for a
small stage. Sections 1 to 4 below are the two lighter modes; the phased mode has its own section
and shares sections 3 (the build part) and 4.

## 1. Design the stage

Start work on `FEAT-NNN` as the coordinator rules say. The method's workspace is
`items/FEAT-NNN/design/`, and its ticket is the parent's `REQUEST.md`. Its source is the
source worktree of `_shared/module-coordinator.md` ("Checkouts"): the application root
`../<repo>-src/<source path>` and `../<repo>-src/context/specs` as a second, read-only root,
so checkpoint commits do not disturb the method's source checks. Register only roots that
exist at that commit. For a new module whose source path does not exist yet, the design's
root is the folder that holds the design documents `REQUEST.md` names; its slices create the
source. Its other inputs are the rest
of `context/` and the rulings in force.

- **With `design-plan-next`:** this session runs it and is its designer, as with deep in the
  fix runbook: the method is the main designer and dispatches its own research and reviews,
  which a subagent cannot. Keep its terrain notes in its own workspace, and its counters and
  cycle debt in its own `00_ORIENT.md`, never the module's `WORKSPACE.yaml`; the agent-os
  checkout is read-only. Save between its moves at the checkpoint events in
  `_shared/checkpoint-policy.md`, staging its whole workspace except `in/` folders. Run it to
  freeze; the parent's `design` gate passes on its `APPROVAL.yaml` and `08_HANDOFF.md`.
- **With a per-slice method:** a fresh `designer` subagent proposes the slice list: each
  slice's goal, what it depends on, the spec ranges it reads and its cases owed. Rule on it in
  `decisions/DECISIONS.md`. The parent's `design` gate passes on that ruling.

A question only the owner can settle is a decision card. The standing mandate authorizes the
build once the design gate passes (`_shared/module-build.md`, Gates).

## 2. Cut into slice items

On the parent's branch, write one queued slice file per slice, `items/FEAT-NNN-S<k>.md`, with
`type: slice`, `parent: FEAT-NNN`, and as its request: the slice's goal, the design it
builds (the handoff and the slice's number, or the ruled slice list) and what it depends on.
Then merge the parent's records to `main` (`--design-merge`), queuing the slices directly
after the parent, each with `depends_on` naming the slices before it, and park the parent
("waiting for its slices").

With `design-plan-next`, this session wrote the design, so it then hands the slices to a
fresh session (the planned handoff in `_shared/module-coordinator.md`), started on the model
the roles file pins for `developer`, since it is the implementer: the successor finds the
first slice through the queue. When none is available, this session carries on and a
finding that challenges the design goes to a fresh adjudicator (`_shared/module-build.md`,
Adjudication).

## 3. Each slice

Start work on the slice as the coordinator rules say, from a `main` that holds every slice
before it.

1. **Design, with a per-slice method only.** The method's loop runs in
   `items/FEAT-NNN-S<k>/design/` to its own clearance, within the method's limits; then the
   design merge. With `design-plan-next` the slice is already designed: its design is the
   parent's, and the slice's gates start at `scenarios`.
2. **Build** as `_shared/module-build.md` says, for this one slice: its scenarios, the
   implement skill building it with its own reviews, and verification.
3. **Close.** Write what later slices rely on: contracts as built, into
   `context/CONTRACTS.md`, and any deviation from the design, with its reason, as a ruling.
   Then the final merge, and end the slice as complete.

**When the stage design is found wrong** during a slice:

1. Park the slice, and resume the parent on its branch, with `main` merged in.
2. Withdraw the frozen pair as deep's external review step 2 does (rename `08_HANDOFF.md` and
   `APPROVAL.yaml` as superseded), and give the designer the finding as a raise to fold.
   The source worktree is recreated at current `main`, so the design sees what is built.
3. Run the method to a clean review and freeze again; the parent's `design` gate is `pending`
   until then. Design-merge the parent's records.
4. Slices not yet built follow the amended design. A built slice whose behavior the amendment
   changes gets a new corrective slice item, cut as in step 2 except for its dependencies: it
   depends only on the completed slices it corrects, never on the parked slice. Add the
   corrective slice to the parked slice's `depends_on` and queue it ahead of it. Park the parent
   again. The corrective slice lands first; the parked slice then resumes against the updated
   source and handoff.

A later finding against the amendment goes to a fresh adjudicator, since this session wrote
it.

## 4. The stage terminal review

When every slice is complete, resume the parent: switch to its branch and merge `main` into
it, so its records sit beside the built stage. A fresh `terminal-reviewer` runs the terminal
review of `_shared/module-build.md` step 3 over every file the stage changed, from the commit
before the first slice to `main` now.

Triage its findings into `items/FEAT-NNN/build/TERMINAL-FINDINGS.md` as
`_shared/module-build.md` says: confirmed or refuted with evidence, then ruled under
`_shared/scope-triage.md` on the architect's advice, so a concern a slice already ruled
`other-layer` or `unreachable` stays ruled unless the terminal reviewer brings new evidence.
Findings ruled `fix-now` at P0 to P2, and `other-layer` findings whose protection at a named
layer in this module is not yet built, become one more slice item, `FEAT-NNN-S<k+1>` ("Terminal
review fixes"), cut as in step 2 (written on the parent's branch, design-merged and queued) with
the parent parked again, and built like any slice; then a fresh terminal reviewer runs again.
An `other-layer` finding whose layer is outside the module is a decision card, since nothing
here can build it. Findings ruled `ticket` become bug files, placed by the queue pass in the
merge that brings them. The gate passes when one finds no P0 or P1 open (ruled `fix-now` and not
yet fixed, ruled `other-layer` with its protection not yet built, or waiting on the owner),
recorded as `items/FEAT-NNN/build/TERMINAL-REVIEW.md`. After two rounds without that, raise a
decision card.

Then write the parent's `HANDBACK.md`, merge its records to `main`, and end it as complete.

## The phased mode

The deep feature core (`design-plan-next-deep`, which runs `_shared/feature-deep-orchestration.md`)
runs each design phase with a preset. The coordinator runs the core as its main: it dispatches
every role and rules, and a fresh `designer` drafts. The coordinator never wrote the design, so it
may carry each slice into its build: itself when it runs on the `developer` model, otherwise
through the build subagent fallback of `_shared/module-build.md`.

### The gates and the binding

| Phase | Item | Gate |
| --- | --- | --- |
| 1 Architecture | `FEAT-NNN` | `architecture`: the package cleared and frozen |
| 2 Slice plan | `FEAT-NNN` | `slice-plan`: the plan reviewed and frozen; the slice items written |
| 3 Foundation design | `FEAT-NNN` | `foundation-design`: one cleared design for every slice in the foundation group |
| 4 Build | each `FEAT-NNN-S<k>` | `scenarios`, `code-review-S<k>`, `verification`, as today; a foundation slice's `design` gate passes on the parent's `foundation-design` and cites it |
| 5 Evolution | each later slice | `design`, then the build gates |

These three parent gates replace its single `design` gate. `foundation-design` carries
`authorized_by: AUTHORITY.md` for the foundation slices, as a `design` gate does today, and each
later slice's own `design` gate authorizes its build. A group is a `group:` field on slice items,
not an item type; the board groups slices by it.

**The binding.** When the feature item starts, copy `context/MODULE-BINDING.yaml` from the
agent-os workspace template `kit/templates/module-workspace/feature/MODULE-BINDING.yaml`, which has
these paths filled in, and fill it in phase by phase: a key with
nothing behind it yet is `not yet: <the phase that produces it>`, one that will never apply is
`none: <reason>` (`_shared/feature-deep/binding.md`). Its paths are the workspace's:
- `paths.design` `items/{stage}/design/{unit}/DESIGN.md`, `paths.work`
  `items/{stage}/design/{unit}/work/` and `paths.reviews` `items/{stage}/design/{unit}/reviews/`,
  where `{stage}` is the item and `{unit}` the run's unit: `architecture`, `foundation` or
  `slice`, and `architecture-a<n>` for the n-th amendment, so an amendment never writes over the
  run it amends;
- `paths.decisions` `decisions/DECISIONS.md`; `paths.state` `context/DESIGN-STATE.md`;
  `paths.status` `context/STATUS.md`; `context.page` `context/MODULE.md`;
  `context.architecture` `context/architecture/`; `context.contracts` `context/CONTRACTS.md`;
  `context.authority` and `context.checks` `AGENTS.md`; `mandate.source` `AUTHORITY.md`;
  `paths.owner_questions` `items/{stage}/NEXT.md`, under `## Decision cards`; `paths.progress`
  `items/{stage}/design/{unit}/PROGRESS.md`;
- `paths.need` `items/{stage}/design/{unit}/NEED.md`: each run's own need, which the coordinator
  writes before the run's first dispatch, verbatim, as the fix runbook writes deep's `SOURCE.md`:

  | Run | Its `NEED.md` holds |
  | --- | --- |
  | `architecture` | The feature's `REQUEST.md` |
  | `foundation` | The foundation group's rows of `context/SLICES.md` |
  | `slice` | The slice's `REQUEST.md` |
  | `architecture-a<n>` | The finding or findings verbatim, and the architecture sections they touch. Never the `module-architect`'s triage: the mission writer gets no advice |

  So the binding never changes when a slice starts or an amendment runs, and no branch has to
  rewrite it.

**Which step fills which key.** Every input key that starts `not yet` is filled by a named step,
in the same commit as the record it names:

| Step | Keys it fills |
| --- | --- |
| The feature's start | `context.page`: add to `context/MODULE.md`, after "Where it sits in the app" and above the generated sections ("The source" onwards, which stay last), the sections of `_shared/feature-deep/templates/MODULE-CONTEXT.md` (where each kind of knowledge lives, where the deployment facts are, the sibling modules and host references), so the architect has them from phase 1, where the reliability strategy is set |
| Phase 1, the freeze | `context.architecture` (`context/architecture/`); `context.vision` (`context/architecture/VISION.md`, or the specs that carry the vision) |
| Phase 2, the freeze | `paths.status` (`context/STATUS.md`); `context.page` gains the groups and slices |
| The first slice to land | `module_root` (`WORKSPACE.yaml`'s source path); `availability.registry` (its path, or `none: <reason>`); `context.contracts` (`context/CONTRACTS.md`) |

`paths.decisions` and `paths.state` are paths from the start. Before any `slice` run, every key is
a path or `none`; `inspect` flags a key still `not yet` once its record exists.

Each run's dispatch also carries the `depends_on` read-only roots and the forbidden list
(`_shared/module-coordinator.md`).

**Saving.** The core never commits; the coordinator does, between its moves, at the checkpoint
events in `_shared/checkpoint-policy.md`: after each research round, each ruling round, each fold
and the approval. Stage the whole of the run's folder, `items/{stage}/design/{unit}/`: the design
file, the work folder, `PROGRESS.md` and every review. Unlike deep's earlier rounds, the core's
reviews are all kept, as the checkpoint policy says, because its main checks each accepted earlier
finding against them. A fold's commit message names the review it folded: its cycle, reviewer and
verdict.

`inspect` checks the binding on `main` and on each open item's branch: every input path it names
exists, no input key is empty, and no key is still `not yet` once its file exists. A phase that
forgets to fill a key is caught before the next dispatch.

### Phase 1: architecture

Run the core with the preset `architecture` on `FEAT-NNN`. A rough request is enough: phase 1
starts from `REQUEST.md` alone, and design documents the owner supplied are read from
`context/specs/`. On a module that already exists, the core reads its code, contracts and status
too; it decides nothing about them that the specs or rulings already decide.

When it clears, **freeze it**:
1. Split the approved design file into `context/architecture/`, each section verbatim under a
   line naming the design file and the review it cleared: `## Architecture` into
   `ARCHITECTURE.md`, `## API` into `API.md`, `## Planned contracts` into `CONTRACTS-PLANNED.md`,
   and `## Vision` into `VISION.md` when the request supplied none. An amendment replaces only the
   sections it changed. `context/specs/` stays what the owner supplied.
2. Record the freeze as a ruling in `decisions/DECISIONS.md` (reach `module`), naming the package
   and its review.
3. Pass the `architecture` gate on the review the package cleared, and design-merge the records.
   The board links the frozen package.

An item mandate that holds the architecture ("hold FEAT-NNN's architecture for me") makes the
freeze wait as a decision card. Otherwise it freezes under the standing mandate; a comment from
the owner afterwards is a ruling, and goes through the amendment path.

### Phase 2: the slice plan

**What it may change.** It cuts each group the architecture named into slices, and orders slices
within and across groups as the architecture's dependencies allow. Moving work across a group's
boundary, or changing the order of groups, changes the architecture: that is an amendment.

1. A fresh `designer` proposes the plan against the frozen architecture, briefed by
   `references/slice-planner-brief.md`: each slice's goal, its owed lines, the spec ranges it
   reads, its cases owed, its dependencies and its group. The foundation group comes first and
   owns the shared contracts, the API skeleton and the folder structure, and no more than the
   smallest base that runs. Its output path is `items/FEAT-NNN/design/slice-plan/SLICES.md`.
2. A fresh `design-reviewer` judges the plan with `plan-review-ultimate`, its review saved in
   `items/FEAT-NNN/design/slice-plan/reviews/`.
3. The `module-architect` triages its findings: slices sized to land, nothing hypothetical,
   nothing split that belongs together.
4. Rule on each finding in the words of `_shared/scope-triage.md`. A fresh `designer`, briefed by
   the same brief in its revise mode, applies the rulings to `SLICES.md`; the coordinator never
   drafts. Then a fresh `design-reviewer` reviews it again. The loop ends at "Good as is", under the
   core's review limits, with the architect's triage at the third unapproved cycle.
5. Record the rulings in `decisions/DECISIONS.md`, and freeze the plan:
   - `context/SLICES.md`, the plan;
   - one queued slice file per slice, `items/FEAT-NNN-S<k>.md`, with `type: slice`,
     `parent: FEAT-NNN`, `group: <its group>`, and its goal, owed lines, spec ranges, cases owed
     and dependencies as its request;
   - `context/STATUS.md`, every slice "specified" and nothing "built" or "available";
   - `context/DESIGN-STATE.md`, brought up to date with the plan's rulings (the architecture run
     started it);
   - `context/MODULE.md`, the module context page, updated with the groups and slices;
   - the phase-2 keys of the binding, from these records.
6. Pass the `slice-plan` gate and design-merge. The slice files land on `main` but are not
   queued yet: no slice can be picked before the foundation design clears. A plan that changes
   product scope is a decision card first.

### Phase 3: foundation design

Run the core with the preset `foundation` on `FEAT-NNN`, its `NEED.md` the foundation group's rows
of `context/SLICES.md`.
Its reviews judge the detail against the frozen architecture and do not reopen it. When it clears,
pass `foundation-design` with `authorized_by: AUTHORITY.md`, and design-merge, queuing every slice in
that merge, in the plan's order, each with `depends_on` from the plan's Depends on column, so a slice
parked on a card holds only the slices that need it. Then park the
parent ("waiting for its slices"). If the foundation design stops instead (a limit, a card), the
slices stay unqueued, so the next session returns to the parent, not to a slice with no handoff.
The helper holds to the same rule: it never picks a slice whose parent has a `foundation-design`
gate that has not passed.

### Phase 4: build

Each foundation slice is built as section 3 says, its `design` gate passed on the parent's
`foundation-design`. Closing any slice also updates the frozen record, in the slice's final merge:
- the contracts as built into `context/CONTRACTS.md` (already the rule); a difference from
  `context/architecture/CONTRACTS-PLANNED.md` is a deviation ruling;
- the slice's row in `context/STATUS.md` from "specified" to "built", and to "available" when a
  caller can reach it;
- `context/DESIGN-STATE.md`, for any ruling the slice made.

### Phase 5: evolution

Each later slice is designed on its own item with the core's preset `slice` (or
`design-module-evolution`, the same run), its `NEED.md` the slice's `REQUEST.md`, written when its
design run starts. Starting a slice moves its request but changes nothing in the binding; no binding
key may name a file a start moves. `inspect` checks the binding on each open item's branch as well
as on `main`. Then the design merge, the build, the record update and the next slice.

### When the architecture is wrong

A finding in any later phase, or a core run that stops as `needs-amendment`, may show the frozen
architecture is wrong. An amendment is designed, not only ruled:
1. **The `module-architect` triages the finding first.** Most are met inside the slice and amend
   nothing.
2. **One that changes the architecture reruns the core with the preset `architecture`** on the
   affected sections only, on the parent, reviewed as any `architecture` run and frozen again.
   While it runs, set the parent's `architecture` gate back to `pending`, naming the amendment:
   the helper then picks no slice of the feature, so no slice is built on an architecture being
   changed, even while the amendment waits on a card. The freeze passes the gate again.
   Its need is its
   `NEED.md` (*The gates and the binding*). **Its source is the module as built:** before its first
   dispatch, merge `main` into the parent's branch, set the parent's `started_on.source_commit` to
   that `main` commit, and recreate the source worktree from it
   (`_shared/module-coordinator.md`, *Checkouts*). The first run's source commit stays in its own
   progress record and its freeze ruling; a resumed amendment recreates the worktree from the field. Each amendment is its own unit,
   `architecture-a<n>`: its own design file, work folder
   and `BUDGET.md`, with the core's limits fresh, so an architecture that used most of its review
   cycles does not leave its amendment none. It always reads the module as built: the callers, tests and state paths of the slices
   that have landed. A product or scope change is a decision card.
3. **It names the built slices and frozen slice designs it invalidates.** Those get corrective
   slices, cut as in section 3's amendment, or a redesign before they go on.
4. **It reconciles the plan in the same pass.** The amendment's design file carries a
   `## Plan changes` section: every entry of `context/SLICES.md`, queued slice request and
   `depends_on` that depends on the changed sections, as it will read after the amendment. Only
   those entries reopen. Because the section is in the design file, the amendment's reviews judge
   it with the rest. At the freeze, the coordinator applies it to `context/SLICES.md`, the queued
   slice files, `QUEUE.yaml` and `context/STATUS.md`. Dependent work resumes once the amended
   architecture and the remaining plan agree.

The amendment is recorded as a ruling that supersedes the freeze it changes, and the parent's
`architecture` gate names the new freeze.

## Questions for the owner

Ask only what is the owner's: a product or scope choice the specs leave open, a slice that
cannot meet its goal, or a limit reached. A question about what the code does goes to blind
research, never to the owner.

## Resuming

| Interrupted | Resume |
| --- | --- |
| During the stage design | Recreate the source worktree; the method's own records name the next step; a fold interrupted partway is redone |
| After the cut | The first slice in the queue whose dependencies are complete |
| During a slice's design | As the method says |
| During a slice's build | As `_shared/module-build.md` says |
| During the terminal review | Run it again on `main` as it stands |
| During a phased run's design phase | Recreate the source worktree; the core's `BUDGET.md` and progress record name the next step |
| Between phases | The parent's next gate: `architecture`, `slice-plan` or `foundation-design` |
| During an amendment | Continue it from the core's records; dependent slices stay waiting until it reconciles the plan |
