---
name: fix-fully-fable
description: >-
  Resolve review findings end to end with the session's Claude model (Fable or Opus)
  as the main agent: design-fix-plan-next confirms the findings and produces a
  review-cleared slice plan; implement-slices-fable executes it slice by slice with
  a fix-shaped reconfirm before every slice, blind Opus review per slice and a blind
  Opus deep review over the whole. The Claude Code counterpart of fix-fully-astra.
  Use for "fix fully fable", "fix fully", "fix these findings", "address this
  review", or any request to take review findings, a bug ticket, or a findings file
  through investigation, design, implementation and review. For a direct fix with
  no plan use fix-fully-direct-fable; for design only use design-fix-plan-next; for
  an already-cleared slice plan use implement-slices-fable; for review only use
  review-with-risk. Never commits.
user-invocable: true
kind: instructions
---

# Fix Fully — Fable

Compose two stages: confirm and design the fix, then implement and review its slices.
The main agent owns verdicts, synthesis, the plan, every slice's implementation, all
adjudication and the final integration. Cheaper pinned models supply evidence and
independence. This wrapper owns the intake, the stage handoff, the per-slice
reconfirm, the follow-up loop, the execution record, the ticket close-out and the
result contract; the two stage skills own their methods.

1. [design-fix-plan-next](../design-fix-plan-next/SKILL.md): orient, partition,
   ground, confirm, synthesize, gate, plan, preflight, cycles, freeze, render. Its
   Ground and Confirm moves **are** the investigation — never prepend a separate
   investigation pass, and never re-confirm inside the executor what the core has
   confirmed unless the reconfirm below finds the tree moved.
2. [implement-slices-fable](../implement-slices-fable/SKILL.md): ground and reconcile
   the handoff, execute every slice in dependency order, hold the contract ledger and
   deviation log, gate each slice with a blind Opus `/review-with-risk`, sign off only
   after a blind Opus `/review-deep-inline` over the integrated whole.

Everything in the two stage skills that this file does not amend applies unchanged.
Amendments are marked **[fix-fully]** so a diff against either stage shows exactly
what the composition adds. Where the stage skills disagree with each other, the
executor governs execution and the core governs design; where this file speaks, it
governs the seam between them.

## Roles and pins

The main agent is the session's Claude model. State which. Every subagent dispatch
carries an explicit model pin; an unpinned dispatch under a Fable session bills as
Fable, and no subagent in this workflow ever runs on the main model.

| Stage | Role | Agent | Model |
|---|---|---|---|
| design | ground (`ground-territory`) and confirm (`investigate`) evidence dispatches | `general-purpose` with the `Skill` tool | Sonnet, `model: "sonnet"` |
| design | mechanical inventories (call sites, writers/readers from seam identifiers, existence checks) | `fable-scout` | Haiku |
| design | judges: `vet2-gate`, `vet4-redteam`, `plan-review-ultimate` | `general-purpose` with the `Skill` tool | Opus, `model: "opus"` |
| execute | per-slice `/review-with-risk`, terminal `/review-deep-inline` | `general-purpose` with the `Skill` tool | Opus, `model: "opus"` |
| execute | single-finding trace when a finding is risky or inconclusive | `fable-investigator` | Sonnet |
| execute | recon fan-out during grounding and reconfirm | `fable-scout` | Haiku |
| either | architect / product consult on a genuine question not yours to settle | `architect` / `product-owner` | Opus, pinned |

If a `fable-*` agent type is not installed, fall back to `general-purpose` with the
per-invocation `model` parameter; the pin survives the fallback. Judges and reviewers
receive the minimal handoff their stage skill specifies (`_shared/reviewer-handoff.md`
for design judges; the executor's Review Dispatch Contract for code reviewers).
Nothing else travels: no prior verdicts, no plan rationale, no focus areas.

Dispatches through the Agent tool block in the foreground. A dispatch that returns
without evidence is retried once with a narrowed payload; a second failure falls back
inline with `independence: none` declared in the artifact and the result block.
Self-review never satisfies a gate.

## 1. Intake and authority

Accept pasted findings, a findings file, a prior review already in context, a backlog
ticket path, or a case mount. Preserve each claim, its cited locations, the expected
behavior, and whether it alleges a defect, a residual risk, or a test/doc gap. A
supplied plan is evidence to reconcile, not permission to skip confirming its source
findings. If the source is missing or ambiguous, ask one concise question.

Resolve the Agent OS root and project per the fix core's ladder; the design workspace
is `<aos-root>/projects/<project>/workspaces/designs/<slug>_fix/` unless a caller
mount wins. Never write design artifacts into the source tree.

An end-to-end request authorizes ordinary in-scope implementation; do not add an
approval pause at the stage handoff. Review-cleared is not approved: never promote
`APPROVAL.yaml` state without the human's recorded acceptance. A formal case gate, an
unresolved product fork, or a narrower user instruction blocks dependent edits;
finish the decision package and continue independent authorized work meanwhile.

**Git deny by default** for the whole run: no commit, add, stash, reset, destructive
checkout, and no `git status` or whole-tree scan. The tree carries unrelated live
work. A reviewer is handed only the list of files this workflow created or modified,
one line each — never a diff, a diff base, or a git instruction. Integration requires
a direct interactive grant under [Interactive Git Grants](../../guardrails/INTERACTIVE-GIT-GRANTS.md) after the
review gates; no grant passes to a subagent.

## 2. Confirm and design

Run `design-fix-plan-next` in the main agent, with the pins above. Read the
load-bearing files and the actual consumers firsthand; render every verdict yourself;
record every finding's disposition under `_shared/finding-disposition-covenant.md`.
Refuted, intentional-by-design, already-remediated and inconclusive claims never
become speculative fixes. If nothing actionable survives Confirm, report the
evidenced no-change outcome and stop; do not manufacture slices.

Design keeps the core's budgets and routing in full: ten substantive cycles per
lineage, verdict-selected gears, the gate's own re-gate allowance, non-resettable
debt in `WORKSPACE.yaml`. This wrapper adds no outer design loop and does not reset
counts during a re-cut.

**Express lane [fix-fully].** A strictly test-only ask with settled behavior skips the
core: define one test slice in memory (files, the test to add, ship criterion = that
test green and typecheck clean) and enter the executor with its normal grounding and
review gates. If writing the test exposes behavior or contract ambiguity, stop the
shortcut and run the core before any non-test edit.

**Executable handoff [fix-fully].** Execution begins only when all three hold:
`DESIGN.md` is review-cleared; `APPROVAL.yaml` carries a digest that matches the
current `DESIGN.md` bytes; `08_HANDOFF.md` is rendered. A `NOT READY — needs
decision` park, a stale digest, a provisional dependency or an unmet case gate is not
an executable handoff. A materially changed design is re-cleared, never re-stamped.
If the core split disjoint territories into separate plans, execute each on its own
scope and track every original finding through whichever plan owns it.

The executor's plan input is `08_HANDOFF.md`, with `DESIGN.md` read alongside for the
traceability matrix, the contracts and the consumer census. The handoff's claim
labels map straight through the executor's Phase 1 rule: prescribed rows are
decisions, assumed rows are the `unverified — ground at 2a` bucket, open rows are
yours to settle.

## 3. Execute

Run `implement-slices-fable` on the handoff with the repository, project, authorized
scope, and this wrapper's counters. The main agent implements every slice.

### Per-slice reconfirm, fix edition [fix-fully]

The executor's 2a already forbids opening a slice on the plan's word alone. A fix plan
carries evidence a feature plan does not, and the tree moves between freeze and the
slice, so 2a for a fix slice means the following, run inline in the moment before the
slice's first edit. Scouts may run the inventories; you read the load-bearing
sites and render the calls.

1. **The defect is still present.** Run the discriminating check the problem model
   recorded for each problem this slice owns: the failing test, the reproduce
   command, or the traced condition. It must fail before you edit. If it already
   passes, check VCS state for the target paths: a fix that landed since GROUND
   moves the finding to `already remediated` in the matrix, the slice is stamped
   `Mooted`, and nothing is built for it.
2. **Its premises still hold.** Re-verify every premise row (P-n) the slice's
   decisions cite. A flipped premise is never patched locally: it is the core's G5
   trigger, so return to the core, re-cut, re-clear, and re-enter with a new
   handoff.
3. **Its seams are still closed.** For every shared or persisted surface the slice
   moves, re-run the consumer census from the seam identifiers tree-wide, including
   structural consumers (`toEqual` literals, mock factories, config mirrors). A
   consumer the census did not know is a G4 event: re-ground and redesign scoped to
   that territory before the slice edits.
4. **Upstream deviations are folded in.** The executor's own freshen: reconcile the
   slice against the contract ledger and deviation log as built so far.
5. **The approval still binds.** The `APPROVAL.yaml` digest still matches `DESIGN.md`.
   If the design changed under the run, re-clear before further dependent edits.

Record the outcome of each check in the execution record (below) as one line per
check. Only a slice whose five checks are green, or whose failures were routed back
through the core and returned with a fresh handoff, proceeds to
implementation.

### Budgets [fix-fully]

- **Per slice: a ceiling of ten review cycles**, replacing the executor's one-or-two.
  A ceiling, never a quota: exit the moment a cycle returns no material defect and no
  residual risk worth action. A slice that keeps surfacing real defects is chased to
  ground rather than forced through dirty. Test-only residual risk never consumes a
  cycle; add the tests and move on. A slice that exhausts ten cycles with an
  unresolved P0/P1 is `Blocked`: fail-stop its dependency chain, leave the work in
  the tree, report.
- **Terminal: the executor's three `/review-deep-inline` cycles**, unchanged. An
  unresolved P0/P1 after cycle three reports INCOMPLETE, never complete.
- Counts are never reset by a re-cut, a resume, or a rename. Lower caller or runtime
  budgets take precedence.

### Follow-up re-entry [fix-fully]

A confirmed non-test finding from a slice or terminal review re-enters the relevant
core moves before any edit: a local defect gets confirmed evidence and a scoped plan
adjustment; a changed shared seam or consumer set gets scoped grounding and redesign
(G4); an invalidated premise gets the re-cut test and a re-cut (G5); the same root
cause twice gets a method diagnosis, and a re-cut only if that diagnosis finds the
basis invalid. Unaffected territories stay stable. Then return the current handoff to
the executor, re-run the reconfirm on the affected slice, implement, verify and review
within the remaining execution budget. A test-only gap uses the express lane.

Every finding and residual risk ends with a recorded disposition: `fix`, `harden`,
`tests`, `documentation`, `already covered`, `unsupported`, or `defer`, plus evidence.
Before taking no action on a compatibility, persistence, reporting or error-surface
risk, read its actual consumers. Never defer a valid issue solely because it
pre-existed; decide whether it is required for the touched path, worsened, exposed,
or warrants a minimal safe mitigation now.

### Backlog [fix-fully]

Both stages route out-of-scope work to the **Agent OS project's backlog**:
`<aos-root>/projects/<project>/backlog/inbox/` (BillTap: `projects/billtap/backlog/inbox/`),
following that backlog's own layout and instructions. This overrides the executor's
`docs/00_backlog_agent/` convention. Supervised runs write directly; unattended runs
emit typed proposal items. Never route a refuted or already-covered claim, or an
unfinished in-scope fix, into the backlog. Check for an existing ticket before
writing a new one.

## 4. Execution record [fix-fully]

The executor keeps its state in working memory; a remediation must survive the
session. Write **one** file in the design workspace, `09_EXECUTION.md`, and touch
nothing else there after freeze: `DESIGN.md` and `APPROVAL.yaml` are digest-bound and
never edited by execution. The record holds, per slice: the reconfirm outcome (five
lines), `Landed` / `Landed with deviation` / `Blocked` / `Mooted` with the date and
the review verdict, cycles used, deviations (`plan said X / built Y / why / disturbs`),
and residual-risk dispositions; plus the final contract ledger, backlog paths and the
result block. Update it at each slice close, not at the end. A later session resumes
from `09_EXECUTION.md` and `04_SYNTHESIS.md` without reconstructing this one.

## 5. Ticket close-out [fix-fully]

When the source was a ticket **file on disk** and the work is genuinely done (terminal
review clean with confirmed findings remediated, or every finding resolved to an
evidenced no-action), close it as the final step:

1. **Stamp.** Near the top add `**Status**: Resolved` and a one- or two-sentence
   `**Resolution**:` note: what changed, the key files, that gates and independent
   review passed, the date, and the workspace path. Say so if a finding was refuted.
2. **Rename with a `done_` prefix**, preserving the rest of the filename
   (`3.md` → `done_3.md`; `2026-05-10-foo.md` → `done_2026-05-10-foo.md`). Use
   `git mv` when tracked, plain `mv` when untracked.
3. **Repoint any index** (a sibling `00_INDEX.md` or the backlog's own listing) to
   the `done_` name and flip its status.
4. Leave the rename uncommitted like everything else.

An Agent OS backlog ticket follows that backlog's own resolution convention where one
exists; otherwise the same `done_` protocol. Pasted findings have nothing to rename.
Several tickets: close each resolved one individually; never close a ticket whose
findings remain open.

## Result and stop conditions

Complete only when every in-scope slice met its ship criterion, the terminal review
returned, and no actionable in-scope finding remains. Report INCOMPLETE when a budget
or blocker leaves remediation unfinished, whatever the severity. Never drop a finding,
reset a count, or claim a clean review for edits made after it.

Close with a YAML status block:

```yaml
status: complete | incomplete | needs-decision
main_model: fable | opus
independence: independent | mixed | none
workspace: <aos-root>/projects/<project>/workspaces/designs/<slug>_fix/
design: {cycles: n/10, lineage: n, gate_rounds: n}
slices: [{id, outcome, review_cycles: n/10, reconfirm: 5/5 | routed}]
terminal: {cycles: n/3, open_p0_p1: n}
backlog: [<paths>]
closed_tickets: [<done_ paths>]
```

Then: dispositions per original finding (the matrix's final column), slices with what
was built and why, deviations, residual risks with dispositions, and changed files
with one line each. Report actual models used and any role fallback.

Stop and return to the user when: the normal finish above holds · the core parks
`NOT READY — needs decision` · a directional deviation needs the user and no
independent slice remains buildable · a slice is `Blocked` · the terminal budget is
exhausted · a blocker prevents safe continuation.

## Entry traps

- **Plan-only or review-only input** belongs to the neighboring skill
  (`design-fix-plan-next`, `review-with-risk`).
- **An already-cleared slice plan** goes straight to `implement-slices-fable`; do not
  invent a design stage for it. Its reconfirm still applies if the plan is a fix plan.
- **Feature-shaped input** ("design X for us") routes to the design-plan core.
- **"The findings are obviously right, skip confirm"** → never; refuted-with-evidence
  and already-remediated are the cheapest outcomes this workflow produces.
- **Prior investigation** is reusable evidence after a freshness check, never an
  automatic verdict.
- **A slice reconfirm that fails** is not a deviation to log and build through; it is
  a return to the core.
- **A pending case gate** stays pending despite end-to-end wording.
- **A missing stage skill**: locate its exact installed equivalent or report the
  dependency; never substitute another method silently.
- **Never commit.**

Maintainer cases: [fixtures/traps.md](fixtures/traps.md), read when changing the
wrapper.

---
version: 0.1.2 · target: personal · model-stamp: Claude session main (Fable or Opus),
Haiku scouts, Sonnet evidence and investigator, Opus judges and reviewers ·
last_verified: 2026-09-28 (structural only; no pilot) · review_by: first real pilot or
a change to either stage skill · changes: 0.1.2 kept the minimal handoff for every code review (the executor's
three-field target was not adopted; Ben, 2026-10-06) · 0.1.1 (2026-09-21) code reviewers received
the skill and the file list only — no snapshot path or diff base, tracking the
executor's cut · 0.1.0 initial Claude Code composition of
design-fix-plan-next 0.3.2 + implement-slices-fable; supersedes the repo-local
`.claude/commands/fix-fully.md` (design-fix-plan v1 + unpinned reviewers), which
stays frozen as legacy
