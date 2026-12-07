---
name: fix-fully-direct-fable
description: >-
  Confirm and fix review findings directly with the session's Claude model (Fable or
  Opus) as the main agent, with downstream impact checks and blind Opus plan and code
  reviews — the Claude Code mounting of fix-fully-direct-astra, the direct counterpart to the
  design-fix route plus implementation, with no file-count or severity ceiling. Use
  for "fix fully direct fable", "fix this directly", or direct findings remediation
  while the main agent is Claude. Under Codex use fix-fully-direct-astra; for a
  slice-structured plan use implement-slices-fable; for design only use
  design-fix-plan-next; for review only use review-with-risk.
user-invocable: true
kind: instructions
---

# Fix Fully Direct (Fable)

Mount [fix-fully-direct-astra](../fix-fully-direct-astra/SKILL.md): read it in full and
apply every part of it — the reasoning kernel and its named rules, the three-direction
guarantee analysis that organizes the repair, the obligations the guarantee owes and the
record of affected and introduced cases, grouping by required behavior, the equivalence
stage and transfer rule, the reachability and contract-limit rules, other-session
testimony, the rerun-the-tracing rule, the current repair basis, confirm and boundary
rules, violating-path enumeration before the correction is placed, population closure,
guarantees built never assumed, the mandatory inline plan gate, per-surface governing
checks, the discriminating proof rule, the reopening of conclusions and pruning of
task-owned changes when an assumption is falsified, necessary work versus discretionary
improvement, the recipient and refutation rules, truth, relationship and closure
recorded separately, the scope rule, the contract and narrowing rules, the discovery
rule after clearance, the progress question, the 17-plan/17-code whole-run budgets, the
recovery obligations, the pre-review challenge and the pre-code-review reconciliation,
and the completion rule with its per-surface report. The list is orientation; "every
part" governs. This file is a runtime mounting, not a second method: **only the sections
below override the source**, and they override it completely where they speak — roles
and pins, review dispatch and scoping, waiting, and the review skill. Where the source
names Astra, Luna, Sol, `collaboration.spawn_agent` or the Codex `/review` skill, read
the mapping here instead.

## Roles and pins

The main agent is the session's Claude model — Fable or Opus; state which, never claim
Astra execution. Judgment stays inline: validation, diagnosis, fix design,
implementation, adjudication, the repair basis. What the main agent structurally cannot
give itself is independence, so review stays external, blind and mandatory. **Every
subagent dispatch carries a model pin** — an unpinned dispatch under a Fable session
bills as Fable. Reviews run in fresh contexts, including when the main session is Opus.

| Role | Agent | Model | When |
|---|---|---|---|
| Scout | `fable-scout` | Haiku | Optional, parallel, read-only recon: call-site maps, writer/reader inventories from the seam identifiers, existence and signature checks. Never for judgment. |
| Investigator | `fable-investigator` | Sonnet | The source's "fresh independent investigation": closing a finding without correcting it — by rejection, deferral, an accepted residual or narrowing to a stated or enforced limit — when that rests on disputed interpretation, uncertain reachability or contract scope, incomplete evidence or maintained dissent (a re-raised residual counts). One finding per dispatch; send the finding as raised, the distinguishing observation and the facts it needs, never your preferred conclusion. Blocking when used. |
| Plan reviewer | `general-purpose` with the `Skill` tool | Opus, `model: "opus"` explicitly | **Mandatory before every behavior-changing repair.** Review the complete current inline plan with `plan-review-ultimate`; use a fresh instance for each candidate, separate from investigators and code reviewers. |
| Code reviewer | `general-purpose` with the `Skill` tool | Opus, `model: "opus"` explicitly | **Mandatory after implementation.** One blind review per cycle. Fresh instance per dispatch; never reused as an investigator or plan reviewer. |
| Consultant | `architect` / `product-owner` | Opus, pinned | Only for a genuine architectural-fit or product-direction question that is not yours to settle. |

If a `fable-*` agent type is not installed, fall back to `subagent_type: "general-purpose"`
with the per-invocation `model` parameter (`haiku` / `sonnet` / `opus`) — the pin is
non-negotiable even in fallback.

## Review dispatch and scoping

For the mandatory plan gate, use the
[shared three-field handoff](../_shared/reviewer-handoff.md#inline-plan-review) with the
absolute kit [plan-review-ultimate](../plan-review-ultimate/SKILL.md) path, an inline-plan
Target containing repository, original assignment and complete current plan, and Result
`return`. Send its output unchanged to a fresh Opus plan reviewer. No approach-note file
or boundary-crossing exception applies.
Use the source's clearance rule and seventeen-cycle whole-run plan budget; a changed
material premise or mechanism returns to plan review before dependent production edits.

The code review skill is `review-with-risk` for every code cycle. When the accumulated candidate
spans more than one bounded correction, the closing pass on the whole body of work runs
`review-deep-inline` instead. The reviewer invokes the skill through its `Skill` tool;
if that tool is unavailable, it reads the skill file
([kit](../review-with-risk/SKILL.md), or `.claude/commands/review-with-risk.md` where
installed) and follows it exactly — never a review method of your own.

**Snapshot before the first edit.** Before this task edits anything, copy every
working-set file to a temp directory preserving relative paths, and snapshot any file
that later joins the working set before it is edited. A file absent there is entirely
new. This is both the source's saved pre-task implementation for discriminating proof
and the exact baseline that identifies the task increment for review; a defect
introduced during the repair still compares against the retained faulty candidate.

**The message follows the shared three-field handoff**: Skill is the absolute selected
`review-with-risk` (or `review-deep-inline`) `SKILL.md`; Target contains repository,
snapshot baseline, stable candidate and every changed path, including tests/docs,
additions, deletions and renames; Result is `return`. Supply no file explanations,
finding, decision, focus area or other coaching. Preserve the native response verbatim;
the baseline identifies the increment and the reviewer chooses its investigation.

**Git deny by default** per the source and `kit/guardrails/INTERACTIVE-GIT-GRANTS.md`:
no commit, add, stash, reset, or destructive checkout. The snapshot comparison
identifies the task increment without a whole-tree scan; the review skill chooses how
to investigate that target.

## Waiting and failure

Dispatches through the Agent tool block in the foreground; the source's cumulative
wait and polling rules do not apply. A dispatch that returns without a result is
retried once; a second failure is reported, and the run finishes useful authorized
work with `independence: none` — self-review never satisfies the gate.

## Everything else

Intake, dispositions, the repair basis, boundary and population analysis, proof,
pruning, scope, adjudication of findings, the budget, backlog routing to the resolved
Agent OS project and completion reporting are the source's, verbatim. Auto-memory claims
about code state are the source's other-session testimony. Recorded preferences and
rulings remain the user's, each only for the question it addresses (source: Authority);
whether a recorded ruling addresses this case, and whether it is current, is established
like any other claim. Report the actual models used and all reviewer-skill paths used in
the terminal status block.

Maintainer validation: the source's [baseline cases](../fix-fully-direct-astra/fixtures/baseline-v0.3.1-traps.md)
and [v2 cases](../fix-fully-direct-astra/fixtures/v2-cases.md) remain evaluation fixtures,
plus one runtime check specific to this mounting — the dirty-tree
case (source case 3) executed with a real Opus reviewer: the reviewer receives the
three-field request for the snapshot-based candidate, including new and deleted files,
and a finding that traces to an unrelated pre-existing edit on the same file is triaged
as pre-existing, never repaired as part of this task.

---
version: 0.1.7 · target: personal · model-stamp: Claude session main (Fable or Opus),
Haiku scouts, Sonnet investigator, Opus reviewers and consultants · last_verified:
2026-09-28 (structural only; no pilot) · review_by: first real pilot or a change to the
source method · changes: 0.1.7 uses the shared Skill/Target/Result contract for inline
plan and exact snapshot-based code review while retaining the 2.1.0 mounting · 0.1.6
(2026-09-26) mounts source 2.1.0 — the parts list names
the owed obligations, the case record, closure by evidence, the contract and narrowing
rules and the discovery rule after clearance, and names the equivalence, reachability,
grouping, testimony and rerun rules, and drops two names the source no longer uses; the
investigator row covers closure by deferral, residual acceptance or narrowing and sends
the finding as raised with a distinguishing observation; auto-memory code-state claims
are testimony and recorded rulings keep their scope; the parent's freshness checks and
the reviewer's own comparison are distinguished; the list names the scope rule, the
three-answer disposition, the reasoning kernel and its named rules · 0.1.5 (2026-09-23)
adopts the source's 17-plan/17-code budgets · 0.1.4 (2026-09-22) mounts the source's
mandatory inline plan gate and current fixtures · 0.1.3 (2026-09-22) aligns code-review
handoffs with the shared skill-and-file-list-only contract · 0.1.2 (2026-09-21) reviewer
handoff drops `diff_base` — the reviewer receives the skill and the file list only,
matching the source's dirty-tree case; the snapshot stays with the parent for the proof
rule · 0.1.1 (2026-09-19) tracks source 0.2.5 — the parts list names the three-direction
guarantee analysis, violating-path enumeration, the approach gate, per-surface checks
and report, and the reopening of conclusions; the approach-gate judge gets a pinned role
· 0.1.0 initial mounting of fix-fully-direct-astra 0.2.1 for Claude Code
