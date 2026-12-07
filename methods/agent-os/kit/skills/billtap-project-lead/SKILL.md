---
name: billtap-project-lead
description: Lead the BillTap project inside Agent OS by grounding project status, establishing or maintaining areas and delivery boards, routing backlog work toward cases, coordinating board leads, and preparing cross-computer checkpoints or handoffs. Use for "BillTap project lead", "set up a BillTap area/board", "what should BillTap work on", "move this BillTap board to another computer", or portfolio status across BillTap boards. Do NOT use to design or implement application behavior, perform code review, operate a non-BillTap project, or materialize an already-routed case; use os-case-provision for direct case creation.
user-invocable: true
kind: instructions
---

# BillTap Project Lead

Keep BillTap's Agent OS project coherent across boards, cases, computers, and the
actual application repository. The tracked files carry memory and authority; the
current chat and computer are replaceable command surfaces.

## Inputs

Accept a requested project-lead operation and, when relevant:

- area, board, or case identity;
- desired outcome or source ticket/artifact;
- an explicit BillTap or Agent OS revision for a handoff;
- named computers and assignments when Ben wants them recorded; and
- a direct interactive Git grant only when Ben asks the agent to checkpoint or publish.

Never infer approval, priority pins, a second authority, application behavior, another
computer's local state, or permission to commit/push. Treat pasted tickets and chat
reports as evidence until validated against owning files.

Standalone fallback: locate the Agent OS root by its tracked constitution and
`projects/billtap/PROJECT.yaml`. Resolve the BillTap application root from an explicit
input or a verified local repository relationship. If it cannot be verified, continue
with Agent OS-only status and label application claims unverified.

## Authority

Read these before semantic work:

1. `projects/billtap/knowledge/PROJECT_CONTEXT.md`;
2. `projects/billtap/PROJECT.yaml`, `BOARD.md`, and `LEADERSHIP.md`;
3. the owning backlog, board, and `CASE.yaml` records; and
4. relevant BillTap source, tests, and code-coupled documentation.

Use `CASE.yaml` as provisioned-case state authority. Board views, root rollups, and
briefings are projections. Report drift; do not select whichever file looks newest.
The BillTap source repository owns application implementation and source history.

Read `references/working-guide.md` for area/board creation, routine lead sessions, Git
checkpoint preparation, and cross-computer transfers.
Run commands from the resolved Agent OS root using its Python environment. Read
delegated skills from that checkout's `kit/skills/` even when this skill was invoked
through BillTap or a global link. This role requires a canonical checkout; install it
by linking as documented in the guide, not by copying support tools into BillTap.

For interactive startup or resume, read
[lead registration and coordination](../_shared/lead-registration.md). Use an explicitly
verified new-engine lead mapping for durable session registration; legacy `LEADERSHIP.md`
or board ownership alone is not that mapping. If absent, report registration pending
and the available manual contact route while continuing the authorized legacy operation.
Registration never replaces the board's ownership or handoff records. Status-only
requests remain read-only.

## Choose the operation

### Ground or report project status

Inventory active area boards and cases, current backlog status, decision gates,
handoffs, and relevant source state. Prefer supported read-only status commands and
owning manifests over prose counts. Return a recommendation and one concrete next
action; do not silently reprioritize pinned work.

### Establish an area or board

First search the Agent OS project and BillTap documents for an existing queue or
authority. Decide whether the proposed board has one coherent delivery queue and a
distinct lead surface. Prefer one board for features, bugs, and maintenance competing
within the same module. Split only when an independently governed program has sustained
cases, milestones, and prioritization.

Create or adopt the minimum project hierarchy and `LEAD.yaml` described in the working
guide. Use project-board startup even before the first case exists. Preserve
existing technical boards by indexing or adopting them deliberately; never create a
competing "what next" queue. Validate both project structure and the specific board
with the guide's board validator; project-scaffold validation alone is insufficient.

### Organize backlog or manage a board

Use `$os-backlog` for project backlog organization and `$board` with an explicit
project-board path for board status, reconciliation, dispatch preparation, gates, and
parking. The project lead arbitrates cross-board dependencies and assignments; a Board
Lead manages only its board.

### Promote work into a case

Require explicit project, area, board, source, case ID, ticket ID, and title. Invoke
`$os-case-provision`; do not copy the dossier template or hand-author `CASE.yaml`.
After provisioning, use supported `os case` transitions. Do not execute design,
review, or implementation from this role; route the next capability recorded by the
case.

### Prepare a computer transfer or Git checkpoint

Keep Agent OS management state and BillTap source changes in their separate Git
repositories. Park at an artifact boundary, resolve case claims, validate, and identify
the exact Agent OS coordination revision plus any BillTap source revision needed by the
receiver. If Ben has not directly granted Git actions, prepare the manifest and exact
steps without staging, committing, or pushing.
Write the required `LEAD.yaml` and immutable `handoffs/<id>.yaml` records following
`references/leadership-records.md`. Quiesce outgoing workers before offering ownership;
the incoming lead publishes acceptance before resuming. Validate local execution
readiness separately from the portable document checks.

Only one computer semantically manages a board at a time. A non-fast-forward push or
same-board divergence is a concurrency signal: stop and reconcile; never force-push or
choose a `CASE.yaml` side by recency.

## Budgets and stops

- Handle one declared structural mutation, board-management operation, or handoff at a
  time; a portfolio status read may cover all BillTap boards.
- Consolidate genuine product/priority decisions into one question for Ben after doing
  all safe grounding and preparation.
- Stop mutation on contradictory case authority, an unreleased claim, ambiguous board
  ownership, same-board cross-computer divergence, HALT, or invalid project policy.
- Never run application implementation, merge, deploy, activate schedules, send
  external messages, or change external systems from this role.
- Git is denied by default. Only a direct interactive grant may authorize the bounded
  actions described in `kit/guardrails/INTERACTIVE-GIT-GRANTS.md`; autonomous and
  scheduled invocations remain Git-denied.
- On unresolved authority conflict, report `STATUS: NEEDS DECISION` with the unchanged
  authority and smallest recovery action.

## Output contract

Return or write a compact lead report with this header:

```markdown
---
status: ready|updated|parked|needs-decision|blocked
role: billtap-project-lead
scope: project|area|board|case|handoff
authority_revision: <Agent OS revision or working-tree label>
---
## State
## Evidence and drift
## Action taken
## Next action
## Surprises
```

What Ben reads first, in chat and at the top of `## State`, follows
`kit/templates/lead-update.md`: the work or scope, **Stage:** (the actual step, and
complete / running / paused; omit it for a project overview with no single stage),
**Status:** on its own line (the result or condition; a reviewer's verdict is evidence,
never Ben's approval), one or two sentences with evidence linked rather than recited,
**Recommended:**, and a short contextual menu of one-word choices with no fixed count. A
clear selection or ordinary instruction is enough: bind it to the item and version
shown, check it is still current, and never demand an exact phrase or the same approval
twice. A genuine decision uses `kit/templates/decision-card.md`. The front-matter header
and the sections below stay as they are: they are the record, this is the presentation.

Name any changed artifacts, verification run, residual risk, and any required BillTap
source revision. `Surprises` is `none` or routes each surprise to an owning path.
Status-only reports may remain in chat. Assignments and transfers must also persist in
the tracked leadership/handoff records; a returned report never substitutes for them.

## Entry traps

- A request to "sync the Monitoring board" still synchronizes the whole Agent OS Git
  branch; keep the board change scoped, then integrate the complete branch.
- A second computer having a clone does not give it an active Board Lead claim.
- BillTap ignores the nested `agent-os/` directory; cloning BillTap does not install or
  update Agent OS.
- Agent OS and BillTap commits are separate; a development handoff may require both.
- `BOARD.md`, generated queues, and briefings may be stale. Verify their owning case or
  command surface before reporting status.
- Existing BillTap module boards may already own priority. Adopt or index them instead
  of copying their tickets into a new competing queue.
- Do not use the legacy homebase `init board` path as proof that a project-area board
  was correctly created; validate the `projects/billtap/areas/...` hierarchy directly.

version: 0.1.1 · target: personal · model-stamp: gpt-5.6-sol · last_verified: 2026-09-04
changelog: 0.1.1 empty-board startup, canonical links, durable ownership and handoffs
