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
apply every part of it — the reasoning kernel, the finding-response kernel and their
named rules, the three-direction guarantee analysis that organizes the repair, the
obligations the guarantee owes and the record of affected and introduced cases,
grouping by required behavior, the equivalence
stage and transfer rule, the reachability and contract-limit rules, other-session
testimony, the rerun-the-tracing rule, the current repair basis, confirm and boundary
rules, violating-path enumeration before the correction is placed, population closure,
guarantees built never assumed, the mandatory inline plan gate, per-surface governing
checks, the discriminating proof rule, the reopening of conclusions and pruning of
task-owned changes when an assumption is falsified, necessary work versus discretionary
improvement, the recipient and refutation rules, truth, relationship and closure
recorded separately, the scope rule, the contract and narrowing rules, the discovery
rule after clearance, the progress question, the 17-plan/17-code whole-run budgets, the
recovery obligations, the finding register and Investigation gate, scope by the item's
required behavior, closed sets in the Case rule, the closure review, recoverable
baseline copies,
the pre-review challenge and the pre-code-review reconciliation, and the completion rule
with its per-surface report, `scope` and no-fix table. The list is orientation; "every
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
| Investigator | `fable-investigator` (pinned `effort: xhigh`) | Sonnet | Required whenever the source's Investigation gate applies: before closing a gated reviewer-raised finding without correcting it (source §5). One raise per dispatch, fresh for every raise; send the kit `_shared/investigator-handoff.md` message unchanged, with finding and assignment copied from the register and, for a plan-review finding, the complete current plan with its revision. It reads the kit `investigate` skill by absolute path (never `/investigate`, which in Claude Code is a different command). A helper: the main agent decides, and records the deciding evidence when it disagrees. Blocking when used. |
| Plan reviewer | `general-purpose` | Opus, `model: "opus"` explicitly | **Mandatory before every behavior-changing repair.** Reviews the complete current inline plan with the kit `fix-plan-review-red` skill, read by the absolute path in the handoff line (the `Skill` tool also resolves `fix-plan-review-red`; no Claude command shares that name). One reviewer skill on every cycle. Fresh instance for each candidate, separate from investigators and code reviewers. |
| Code reviewer | `general-purpose` | Opus, `model: "opus"` explicitly | **Mandatory after implementation.** Reads the kit `review` skill by absolute path. One blind review per cycle. Fresh instance per dispatch; never reused as an investigator or plan reviewer. |
| Consultant | `architect` / `product-owner` | Opus, pinned | Only for a genuine architectural-fit or product-direction question that is not yours to settle. |

If a `fable-*` agent type is not installed, fall back to `subagent_type: "general-purpose"`
with the per-invocation `model` parameter (`haiku` / `sonnet` / `opus`) — the pin is
non-negotiable even in fallback.

## Review dispatch and scoping

For the mandatory plan gate, use the [shared formatter](../_shared/reviewer-handoff.md#inline-plan-review-message)
and its `design-inline` handoff with
the absolute kit [fix-plan-review-red](../fix-plan-review-red/SKILL.md) path, repository,
original assignment and complete current plan. Send its output unchanged to a fresh
Opus plan reviewer, on the opening cycle and every later one alike; no second reviewer
skill and no separate red-team pass. No approach-note file or boundary-crossing
exception applies.
Use the source's clearance rule and seventeen-cycle whole-run plan budget; a changed
material premise or mechanism returns to plan review before dependent production edits.

The code review skill is the kit's [review](../review/SKILL.md), the file the source
uses and byte-identical to the Codex `$review`, for every code cycle, the closing pass
and the source's closure review. The reviewer reads that file by its absolute path and
follows it exactly. It never uses the `Skill` tool, where the name `review` resolves to
a different Claude command (`.claude/commands/review.md`), and never applies a review
method of its own.

**Snapshot before the first edit — for your own proof, never for the reviewer.**
Before this task edits anything, copy every working-set file to a temp directory
preserving relative paths, and snapshot any file that later joins the working set
before it is edited. This snapshot is the source's "saved pre-task implementation" for
the discriminating proof rule; a defect introduced during the repair compares against
the retained faulty candidate, never against this snapshot. Comparison metadata stays
with you, as the source's dirty-tree case requires — the reviewer never receives it.

**The message is the minimal handoff, rendered by the shared formatter and sent
unchanged**: the skill line naming the absolute kit `review` `SKILL.md`, one line per
changed implementation file with a brief why, and nothing else. No `diff_base`,
ruling, finding, decision, focus area, or coaching: the review skill knows what to do
with a file list. Tests and docs stay off the list unless they are the purpose of the
change. The list names what changed; it does not limit what the reviewer reads, which
its review skill decides. The reviewer finds the change the way its skill prescribes
and reads the surrounding code itself.

**Git deny by default** per the source and `kit/guardrails/INTERACTIVE-GIT-GRANTS.md`:
no commit, add, stash, reset, or destructive checkout. The parent uses its pre-task
snapshot to attribute task changes and may run read-only membership, revision and
content checks for freshness; the reviewer chooses its comparison under its review
skill, and comparison metadata stays out of the handoff, which carries only the file
list.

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
case (source case 3) executed with a real Opus reviewer reading the kit `review` skill:
the reviewer receives only the skill and the file list and inspects the candidate
including new and deleted files. A finding that traces to another contributor's
concurrent edit on the same file is attributed to that edit and routed to its owner;
the run never edits that work unilaterally. When that edit leaves the item's required
behavior incorrect, the run repairs it in coordination with its owner or reports
incomplete, as V2-29 does for another party's planned work. Closing such a finding
without correction follows the source's Investigation gate.

---
version: 0.1.13 · target: personal · model-stamp: Claude session main (Fable or Opus),
Haiku scouts, Sonnet investigator (effort xhigh), Opus reviewers and consultants ·
last_verified: 2026-09-30 (structural only; no pilot) · review_by: first real pilot or a
change to the source method · changes: 0.1.13 (2026-09-30) mounts source 2.3.6 —
every finding enters the finding-response kernel with its current disposition; repeated
underlying questions trigger method diagnosis, including through different examples ·
0.1.12 (2026-09-29) mounts source 2.3.4 —
sibling deciders of a redefined fact are owed, a follow-up task discharges nothing, and
relabeled reviewer statements are registered raises · 0.1.11 (2026-09-29) mounts source 2.3.3 —
needs-decision for authority decisions only, test relevance by owed obligations, and
self-found closures in the no-fix table · 0.1.10 (2026-09-29) mounts source 2.3.2 —
failing checks and self-found defects follow the source's Scope rule and Investigation
gate · 0.1.9 (2026-09-28) mounts source 2.3.1 — the
code-review handoff paragraph keeps tests and docs off the list unless they are the
purpose of the change, and no longer claims the reviewer does not read them · 0.1.8
(2026-09-28) mounts source 2.3.0 — the plan gate reads the kit
`fix-plan-review-red` skill on every cycle, replacing plan-review-ultimate; no second
reviewer skill or separate red pass · 0.1.7 (2026-09-28) mounts source 2.2.0 — code
reviews, the closing pass and the closure review read the kit `review` skill (the Codex
`$review`) by absolute path, replacing review-with-risk and review-deep-inline; the
investigator row follows the source's Investigation gate, sends the kit investigator
handoff, reads the kit `investigate` skill by path and records deciding evidence on
disagreement; the parts list names the finding register and gate, scope by the item's
required behavior, closed sets in the Case rule, the closure review, recoverable
baselines and the report's scope and no-fix table; the maintainer check routes a
concurrent edit to its owner and forbids unilateral edits, not coordinated repair ·
0.1.6 (2026-09-26) mounts source 2.1.0 — the parts list names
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
