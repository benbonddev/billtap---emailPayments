---
name: module-coordinator-review
description: Run a review item (RV-NNN) in a module workspace. Review the module, or part of it, in groups by fresh reviewers, organize every finding into bugs, investigate and reconcile each bug one at a time, then have an architect place every bug in the queue or the backlog, ending with a board of investigated bugs. Use when the active or next item is a review.
user-invocable: true
---

# Module coordinator: review

A review item examines a module, or part of one, and turns what it finds into a prioritized
board of bugs. This session is the coordinator. It follows `_shared/module-coordinator.md`
for claiming, saving, merging and ending the item, `_shared/module-workspace-contract.md`
for the records, and `_shared/checkpoint-policy.md` for what is committed. This file adds
only what is particular to a review.

## What a review uses

| Need | From |
| --- | --- |
| The review contract | `context/REVIEW.md` when the module has one; otherwise agent-os `review` |
| Group reviewers | the `group-reviewer` role in `roles/<runtime>.yaml`, briefed by `references/group-reviewer-brief.md` |
| Investigators | the `investigator` role, running agent-os `investigate`, briefed by `references/investigator-brief.md` |
| The architect | the `architect` role, running agent-os `project-architect` with the preset `queue`, for the queue pass of `_shared/scope-triage.md` |
| The source commit | the commit of `main` the item branch was created from; every worker reads it |

A review changes no source. It writes only `items/RV-NNN/` and the bug files it files, and
its records reach `main` through record-only merges (`checkpoint-check --design-merge`).
Its `ITEM.yaml` records `started_on.method: review`.

## The review record: `items/RV-NNN/REVIEW.md`

The one file that says what was reviewed and what became of every finding.

```markdown
# RV-001: Review of <module>

## Scope
Source commit: <sha>. In scope: <paths>. Request: see REQUEST.md.

## Groups
| Group | Files | Why together | Status | Findings |
| --- | --- | --- | --- | --- |
| G1 | src/x/a.ts, src/x/b.ts | a builds what b settles | complete | 3 |

## Left out
- `src/x/generated.ts`: generated from the schema; reviewed through its source.

## Coverage
### G1
Each reviewer's coverage line, open assumptions and residual risks, verbatim.

## Dispositions
| Finding | Disposition |
| --- | --- |
| G1-F1 | BUG-012-refund-rounding |
| G1-F2 | duplicate of G1-F1 |
| G2-F1 | rejected: the spec allows it (section 4.2) |

## Rejected and duplicate findings
Each verbatim, as its reviewer wrote it.

## Changes after investigation
- G1-F2 moved from BUG-013 to BUG-019 (2026-12-04): the investigation found a second cause.

## Queue pass
2026-12-06 · <architect's model> · QUEUE-PASS.md
| Bug | Disposition | Placement |
| --- | --- | --- |
| BUG-012-refund-rounding | fix-now | queued |
| BUG-014-old-snapshot | unreachable · none held (DF-01, 2026-12-01) | backlog |
```

A group's status is `pending`, `complete` (with its finding count, zero included),
`failed` or `incomplete` (with the files it did not cover).

## Bugs

**One bug per cause.** Findings with the same cause share a bug, even across groups; findings
with different causes are different bugs, and a queue reason can name a related bug. A bug
is a queued item file, `items/BUG-NNN-<short-name>.md`, numbered after the highest `BUG-`
number on `main` and the branch. Its header: `type: bug`, `found_by: RV-NNN`, the groups its
findings came from, `severity` its most severe finding's, `confidence` its least confident
finding's, and `investigation: pending`. Its body: each finding verbatim, with its ID,
severity, basis, evidence, fix direction and confidence.

**A bug that is a question.** When a finding's basis is an open behavior question, its bug
is titled `Decide: <the question>`, and its queue reason names the decision needed. It is
decided when the bug is fixed, not during the review.

**The investigation outcome** in the header is one of: `pending`, `as described`, `broader`,
`narrower`, `not reproduced (false)`, `not reproduced (insufficient evidence)` or
`not reproduced (environment unavailable)`. It says whether the bug is true. Whether it is
owed now is the queue pass's question (step 7): a bug can be true and still `unreachable`,
when nobody holds the state and no supported operation produces it.

**The disposition** in the header is set by the queue pass: `fix-now`, `other-layer`,
`ticket`, `unreachable` or `owner`, with an `exposure` line when it rests on a deployment
fact. Until then it is absent.

## Steps

Every save also replaces `NEXT.md` with where work stopped and the next action. "Merge" means
the record-only merge to `main` in `_shared/module-coordinator.md`, with the shared records
that merge brings.

### 1. Orient

Read `REQUEST.md`, the overview documents in `context/` and the module's file tree at the
source commit. Read code only as far as the plan needs. Record the source commit in
`REVIEW.md` `## Scope`.

### 2. Plan

Group the files to be reviewed together by how they relate: what calls what, what shares a
contract or a record, what one change would touch together. Each group is small enough that
one reviewer reads every file in it in full. Every file in scope is in exactly one group or
under `## Left out` with its reason.

Saved: `REVIEW.md` with scope, groups (all `pending`) and what is left out. Commit, push.

### 3. Review

Send one fresh group reviewer per group, in parallel, each with
`references/group-reviewer-brief.md`, its group's files, the review contract and the source
commit. Its output path is `.work/RV-NNN/G<n>.md`, which is not kept.

As each returns, record its status and finding count, and copy its coverage line, open
assumptions and residual risks into `## Coverage`. A reviewer that fails or stops short runs
once more, with a same-tier substitute if the role's model was the problem; a second failure
leaves the group `failed` or `incomplete`. Raise a decision card: rerun, narrow the scope,
or accept the gap. If the owner accepts it, the uncovered files move to `## Left out`, citing
the ruling, and the group is `complete`.

Saved as each returns: its raw report moves to `items/RV-NNN/unfolded/G<n>.md` and is listed
under `unfinished`; commit, push (`_shared/checkpoint-policy.md`). Triage reads it from there.
After a reset, only a group whose report never returned runs again.

### 4. Organize

Dispose of every finding, in `REVIEW.md` `## Dispositions`: into a bug; as a duplicate,
naming the finding it repeats; or rejected, with the reason (the spec, a ruling in force or
the code shows it does not hold). A duplicate is the same defect and adds no input or
evidence; a finding that adds either joins the bug instead. Rejected and duplicate findings
are copied verbatim under `## Rejected and duplicate findings`, so every finding stays
traceable.

Write the queue order: each bug gets a one-line reason, and `depends_on: [RV-NNN]` so no fix
starts before its investigation.

Saved: the bug files and `REVIEW.md`; `unfolded/` is removed (`git rm`) and its entries
taken out of `unfinished`. Commit, push, then merge to `main` with the new queue entries,
render, push.

### 5. Investigate

One bug at a time, in queue order, starting with the first whose `investigation` is
`pending`. Send one fresh investigator with `references/investigator-brief.md`, the bug's
header and findings (without any earlier investigation or reconciliation), and the source
commit. Its output path is `.work/RV-NNN/investigations/<BUG-ID>.md`. Tell it nothing about
other bugs, other investigations or what you suspect.

Append its report to the bug file as
`## Investigation <date> · <investigator's model> · <source commit>`, verbatim except that its
own headings move down one level.

### 6. Reconcile

Before saving the investigation, settle what it means for the bug. A `## Reconciliation
<date>` section below the investigation gives each change and its reason.

- **Outcome:** set `investigation` to the outcome the investigation supports.
- **Scope, severity and confidence:** confirm, or amend in the header. Confidence follows
  the review contract's confidence model, applied to the investigation's evidence.
- **Split:** when the investigation shows findings with different causes, each new bug gets
  its findings verbatim, moved out of this bug, plus this bug's investigation copied
  verbatim, and its own outcome. It is not investigated again. Update `## Dispositions`.
- **Combine:** when it shows this bug shares a cause with another, the surviving bug gets the
  other's findings and investigation verbatim; the other gets `state: rejected` with the
  reason "combined into BUG-NNN" and leaves the queue.
- **Reject:** a bug the investigation shows is false (`not reproduced (false)`) gets
  `state: rejected`, with the reason, and leaves the queue.
- **Queue:** move the bug up or down with a new reason, and keep the queue in step.

Record each split, combination and rejection under `## Changes after investigation`.

Saved: the bug file, any new or changed bug files and `REVIEW.md`. Commit, push, then merge
to `main` with the queue changes, render, push. Then the next bug.

### 7. Queue pass

Once every bug the review filed is investigated and reconciled, send one fresh `architect`
with the preset `queue`, as `_shared/scope-triage.md` (*The queue pass*) says: every open
bug file the review filed, verbatim with its investigations and reconciliations; the
deployment facts in `AUTHORITY.md`; `context/` and `decisions/IN-FORCE.md`. Nothing of your
own view. Its output path is `items/RV-NNN/QUEUE-PASS.md`, which is kept. It is one dispatch
for the whole review, not one per bug.

Then place each bug, recording its disposition, and any `exposure` line, in its header:
- `fix-now`: it stays queued.
- `other-layer`: it stays queued; the named layer goes into a `## Placement` note in its file,
  as where the fix belongs. When that layer is outside this module (the host application,
  another module), nothing here can build it: `state: backlog`, with the layer named in the note
  as the owner of the work.
- `ticket` or `unreachable`: `state: backlog`, and it leaves `QUEUE.yaml`.
- `owner`: it stays queued, titled `Decide: <the question>` if it is not already, with the
  decision it needs as its queue reason; its card is raised when the bug starts.

Order the queue with a reason for each bug. The Direction note may show that bugs share a
cause: combining them is a reconciliation (step 6), done before the order is written. Record
the pass in `REVIEW.md` under `## Queue pass`: its date, the architect's model, and each bug's
placement.

Saved: the bug files, `QUEUE-PASS.md` and `REVIEW.md`. Commit, push, then merge to `main`
with the queue changes, render, push.

### 8. Complete

The review completes when every group is `complete`, every finding is disposed of, every
bug it filed is investigated and reconciled, and the queue pass has placed every bug. Set
`state: complete` and end the item as `_shared/module-coordinator.md` says. Its queued bugs
then wait only on their place in the queue; its backlog bugs wait for a ruling, or for a
change to the fact they cite.

## Questions for the owner

A review stops only for what is the owner's: a group that cannot be covered, or scope the
request leaves open. An open behavior question is not a stop: it becomes a `Decide:` bug.

## Resuming

| Interrupted | Resume |
| --- | --- |
| Before the plan was pushed | Orient and plan again |
| During the review step, nothing saved | Run the review step again |
| During the review step, reports in `unfolded/` | Send only the groups with no saved report; triage all |
| After triage | The first bug whose `investigation` is `pending` |
| During an investigation | Send that investigation again |
| During a reconciliation | Restore the bug files and `REVIEW.md` from the last commit and delete any bug file the reconciliation created. Reconcile again from the report if it is still in `.work/`; otherwise send the investigation again |
| During the queue pass | Restore the bug files and `REVIEW.md` from the last commit; place again from `QUEUE-PASS.md` if it was written, otherwise send the pass again |
