---
name: module-coordinator-fix
description: Run a bug-fix item (BUG-NNN) in a module workspace, from its bug file to landing. Design the fix with design-fix-plan-next-deep (or deep-team), merge the cleared design, hand the build to a fresh session, then build it slice by slice with scenarios, code reviews, a terminal review, verification and handback. Use when the active or next item is a bug.
user-invocable: true
---

# Module coordinator: fix

A bug-fix item turns a bug into a landed, verified fix. This session is the coordinator. It
follows `_shared/module-coordinator.md` for claiming, saving, merging and ending the item,
`_shared/module-workspace-contract.md` for the records, `_shared/checkpoint-policy.md` for
what is committed, and `_shared/module-build.md` for everything after the design clears.
This file adds the design stage and what is particular to a fix.

## The bug

The bug's file is the source of the work: its findings verbatim and, when a review filed it,
the investigations and reconciliations below them. When work starts it becomes
`items/<ID>/BUG.md`. A bug titled `Decide: …` asks a question first: put it to the owner as a
decision card before designing, and record the answer as a ruling.

## Choosing the design method

The lock's `bug-fix` profile lists the methods; record the choice in `ITEM.yaml`
`started_on.method`.

| Method | When | Who designs |
| --- | --- | --- |
| `design-fix-plan-next-deep` (default) | Every fix, attended or not, unless the next row applies. Its length is no reason to switch: a compaction loses nothing on disk (`_shared/module-coordinator.md`, *Your context is not the record*) | This session, which loads deep and is its designer |
| `design-fix-plan-next-deep-team` | A fix whose research splits into areas that each need their own investigation (several modules, or layers that do not share code), so a fresh designer for each move keeps them apart | A fresh designer subagent for each move; this session coordinates |

## 1. Design

**The application root is a fixed copy of the source.** Deep records the application root's
revision and changed paths at each closer and compares them at freeze. The workspace itself
moves with every checkpoint commit and lists deep's own files as changed, so give deep the
source worktree of `_shared/module-coordinator.md` ("Checkouts") instead, at the item's
`started_on.source_commit`: the application root is `../<repo>-src/<source path>`, and
`../<repo>-src/context/specs` a second, read-only root when the workspace has that folder.
Register only roots that exist at that commit: deep captures every root's revision before
each closer, and a fix workspace need not have specs. Neither shows deep's workspace,
`items/` or `decisions/` to blind workers.

**Mount deep's workspace at `items/<ID>/design/`.** Deep's orientation uses the caller's
mount first. Write its `SOURCE.md` from `BUG.md` verbatim (the request, every finding under
its ID, every acceptance case, and the investigations and reconciliations), the rulings in
force that bear on it with their speaker, the deployment facts from `AUTHORITY.md` verbatim with
their ids and dates (or `deployment facts: none recorded`), and the two roots above. Record in
`00_ORIENT.md` the mode `autonomous-park`, so deep parks on a decision instead of waiting; the
models from `roles/<runtime>.yaml`, with the judges on a model other than the designer's where the
roles file allows it, and the architect as `_shared/scope-triage.md` (*Independence*) says; and, at
each closer dispatch, the state deep captures for freeze. Deep checks its tooling at orientation (`python3` with `yaml` and `jsonschema`); a
missing piece is a decision card before design starts.

**Deep's flow is its own.** Run it as its skill says: its research rounds, gate, reviews,
folds and freeze, its counters and its stops. This runbook adds only the coordinator's
duties around it:

- **Saving.** Deep never commits or stages; the coordinator does, between deep's moves, at
  the checkpoint events in `_shared/checkpoint-policy.md`: after each research round, each
  review as it returns (its response in `07_CYCLES/`, before the fold), each fold, the gate
  and freeze. Stage the whole design workspace except:
  - `dispatch/`, apart from the files deep leaves only there: each `out/RESULT.md`, and
    deep-team's designer's `out/GAPS.md`, `out/DISCUSSION.md` and `out/CHIPS.md`. Every
    other `out/` file is copied to its place in the workspace, and `in/` is rebuilt
    (`checkpoint-check` refuses it).

  A fold's commit message names the review it folded: its cycle, reviewer, verdict, and the
  design digest and source revision it read.
- **Decisions.** Deep's `needs-decision`, the gate's verdict (c) (wrong direction), a
  contested closure it hands up, its `DISCUSSION.md`, the architect's `owner` cards and a
  resource stop are decision cards in `NEXT.md`. Park the item, record the owner's answer in `SOURCE.md` as deep says and as a
  ruling in `decisions/`, and resume.
- **Settled without the owner.** Deep shows these at acceptance, but here the mandate
  authorizes the build, so record them instead. At freeze, each question deep's scope triage
  returned `settled` becomes a ruling in `decisions/DECISIONS.md`: `Decider: main`,
  `Advice: architect`, `Disposition: already settled`, `Reach: item`, with its cited source.
  They reach `main` with the design merge and show in `IN-FORCE.md`. They block nothing. The
  owner may overrule one at any time before the final merge; an overrule is a ruling and
  reopens the design as *When the design is found wrong* says. A stop report lists them too.
- **Stops.** An evidence-incomplete or resource stop is reported as deep words it, with the
  item parked on a decision card: more budget, narrower scope, or close as not fixed.
- **Chips.** Independent defects the designer files in `CHIPS.md` become bug files with
  `found_by: <this item>`, placed by the queue pass in the merge that brings them
  (`_shared/module-coordinator.md`, *Merging to `main`*): queued, or in the backlog.

The **design gate** passes at deep's freeze: `APPROVAL.yaml` review-cleared and
`08_HANDOFF.md` rendered. Record it in `ITEM.yaml` with the commit it cleared and the clean
closer's response as its record, and add one `code-review-S<k>` gate per slice of the
handoff. The standing mandate authorizes the build (`_shared/module-build.md`, Gates).

**Scenarios may start during design,** once the handoff's required outcomes and acceptance
cases are stable, as `_shared/module-build.md` describes. They are committed as unfinished
until their gate passes.

## 2. Design merge

Read `AUTHORITY.md`, then merge the cleared design to `main` (`--design-merge`: the source
must be unchanged). An experiment that needed a source change stays as a patch or fixture
under `evidence/`. Remove the source worktree (it is also removed if the item parks).

## 3. Hand the build to a fresh session

With deep, the session that wrote the design does not rule on code-review findings that
challenge it. So after the design merge: push everything, write `NEXT.md` (next action: "The
build, from the scenarios gate"). If this session can start a fresh one (a scheduled session),
release the module and start it. The fresh session runs on the
model the roles file pins for `developer`, since it is the implementer
(`_shared/module-build.md`, Build). It claims the module and continues from `NEXT.md` without
asking, and does not load deep.

When it cannot, this session carries on at once, without waiting for the owner, as the
coordinator: the
implementer is a subagent (the fallback in `_shared/module-build.md`), and a finding that
challenges the design goes to a fresh adjudicator. With deep-team the designer was never this
session, so it may be the implementer itself if it runs on the `developer` model.

## 4. Build

Follow `_shared/module-build.md`: the scenarios gate, the slices of `08_HANDOFF.md` in order,
a code review per slice, the terminal review, verification and handback.

**When the design is found wrong** during the build, the build session reopens it, loading
the item's design method, through deep's external-review re-entry: the finding saved
verbatim as `07_CYCLES/C<n>.external.md`, with a line naming the handoff slices already
built; the frozen handoff and approval superseded; then research, fold, a fresh closer and
freeze. The source worktree is recreated at the item branch's current commit, so research
sees what is built, and removed after the new freeze. Then:

- the `design` gate is `pending` until the new freeze;
- the amended handoff's slices replace the item's gates from its first slice not yet built;
  a built slice whose code the amendment changes gets its `code-review-S<k>` run again;
- the `scenarios` gate runs again only if the acceptance cases changed;
- the amended design reaches `main` with the final merge, since the item branch now holds
  source;
- a later finding against the amendment goes to a fresh adjudicator, since this session
  wrote it.

## 5. Land

The final merge to `main`, after reading `AUTHORITY.md`, then end the item as complete.

## Resuming

| Interrupted | Resume |
| --- | --- |
| During design | Recreate the source worktree; deep's `00_ORIENT.md` names the next dispatch or decision; a fold interrupted partway is redone as the checkpoint policy says |
| After the design merge | The fresh session starts the build from `NEXT.md` |
| During the build | As `_shared/module-build.md` says |
| During a re-entry mid-build | Recreate the source worktree at the item branch's commit and continue the re-entry from deep's `00_ORIENT.md`; the build waits until the new freeze |
