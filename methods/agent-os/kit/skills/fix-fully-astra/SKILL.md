---
name: fix-fully-astra
description: >-
  Resolve review findings end to end with Astra: vetted fix design, grounded
  slice implementation, and independent Codex reviews. Use for "fix fully
  astra" or a request to fully remediate findings with Astra orchestration,
  Luna/max evidence gathering, and Sol review. Wraps design-fix-plan-next and
  the Codex implement-slices-astra executor. For planning only use
  design-fix-plan-next; for review only use review; for an implementation-only
  slice plan use implement-slices-astra.
user-invocable: true
kind: instructions
---

# Fix Fully — Astra

Compose two stages: investigate and design a fix, then implement and review its
slices. Astra owns synthesis, decisions, implementation, and final integration;
Luna/max gathers evidence and Sol/high supplies independent reviews and risky
investigations. This wrapper owns the handoff and remediation loop; the two stage
skills own their methods.

## Composition

Read `../_shared/astra-runtime.md` at preflight for native Codex dispatch,
Codex-first review selection, and Agent OS (AOS) project routing. Load each stage
with the references it requires:

1. [design-fix-plan-next](../design-fix-plan-next/SKILL.md): confirm findings,
   ground territories and consumers, synthesize, gate, design slices, verify the
   plan, and render a current handoff. Map its evidence/judge dispatches through
   the shared Astra runtime; preserve its design method and artifacts.
2. [implement-slices-astra](../implement-slices-astra/SKILL.md): reconcile and
   execute the plan, ground or confirm every slice before editing, maintain actual
   contracts and deviations, and perform per-slice and integrated reviews using
   the selected Codex review skill. The kit review-with-risk is a fallback only
   when a Codex review skill is unavailable.

The fix core's Ground and Confirm moves are the initial investigation. Do not
prepend a duplicate investigation pipeline. Design keeps its required artifacts;
execution reuses that handoff and keeps its own compact state in the session or
existing caller checkpoint. All source-stage and runtime authority remains in
force; an end-to-end request is not a new formal case approval.

Design retains the fix core's ten substantive cycles per lineage and verdict-based
escalation, with the foundation-gate allowance below. Execution uses the executor's
separate counters: at most 8 reviews per slice and 3 terminal reviews, with lower
caller/runtime budgets taking precedence. These are ceilings; stop when cleared.
Do not add an outer review loop or reset execution counts during redesign.

## 1. Intake and authority

Accept pasted findings, a findings file, a prior review reference, or a remediation
case/manifest. Preserve each claim, cited location, expected behavior, and whether
it alleges a defect, residual risk, or a test/documentation gap. A supplied plan is
evidence to reconcile, not permission to skip confirming its source findings.
If the source is missing or ambiguous, ask one concise question.

Resolve repository, AOS project/workspace, scope, applicable instructions, and
roles before beginning. Follow the fix core's workspace-resolution ladder;
a caller-supplied mount wins. A design-only mount cannot become an implementation
session. Honor its read/write and delegation bounds.

An end-to-end remediation request authorizes ordinary in-scope implementation;
do not add a redundant approval pause at the stage handoff. Review clearance is
distinct from recorded human approval: do not promote `review-cleared` to
`approved` without acceptance. A formal implementation gate, unresolved product
fork, or narrower user instruction blocks dependent edits. Finish the concrete
decision package and continue independent authorized work while awaiting a needed
decision.

Leave work uncommitted by default. Git integration requires an applicable direct
interactive grant under [Interactive Git Grants](../../guardrails/INTERACTIVE-GIT-GRANTS.md)
after required review gates; no grant passes to a subagent.

## 2. Confirm and design

Run `design-fix-plan-next` in the main agent. Luna supplies evidence; Astra reads
the load-bearing code and actual consumers firsthand, renders verdicts, and owns
synthesis and the plan. Sol supplies independent gates and design reviews. Wait
for required results before advancing the dependent phase.

Allow **at most 8 foundation/approach gate rounds per unchanged approach** (initial
review plus seven re-gates), replacing the source's one-re-gate limit. Stop once
cleared; unresolved round 8 stops dependent design as incomplete or needs-decision.
The parent owns this counter; reviewer messages remain minimal. Further attempts
require actual upstream investigation/re-entry with the cause and all attempts
recorded; renaming an approach or resuming the session does not renew its allowance.

Record every finding's disposition under
`../_shared/finding-disposition-covenant.md`. Refuted, intentional, already-fixed,
or inconclusive claims do not become speculative fixes. If nothing actionable
survives, report the evidence and stop without manufacturing slices.

A **strictly test-only** request with settled behavior uses the fix core's express
exception: define one test slice in memory and enter the executor with its normal
grounding and review gates. If writing the test exposes behavior or contract
ambiguity, stop the shortcut and run the fix core before further dependent edits.

Otherwise require a current review-cleared/approved `DESIGN.md`, matching
digest-bound `APPROVAL.yaml`, and `08_HANDOFF.md` before execution. A stale digest,
`needs decision`, provisional dependency, or unmet formal case gate is not an
executable handoff. Re-clear materially changed designs rather than re-stamping
old approval onto new bytes. If the core splits disjoint territories into separate
plans, preserve their scopes and track every finding through its execution.

## 3. Execute and handle follow-up

Use `implement-slices-astra` with the current plan/handoff, repository, project,
authorized scope, and any existing counters or checkpoint. Astra implements every
slice. **No slice opens on the plan's word alone:** the executor confirms grounded
details or grounds unverified assumptions immediately before each slice, including
reopened and resumed work. Keep that gate even when design just finished.

The executor owns snapshots and attribution, the actual contract ledger,
deviations, verification, independent slice/integrated review, and code-review
selection. Its reviews include all task changes, including tests and docs.

For a confirmed non-test follow-up, re-enter the relevant fix-core moves before
editing: a local issue gets confirmed evidence and a scoped plan adjustment;
a changed shared seam or consumer set requires scoped grounding and redesign;
an invalidated premise or repeated root cause requires upstream diagnosis and
re-cut. Keep unaffected territories stable. Then return the current handoff to
the executor, re-ground the affected slice, implement, verify, and review within
the remaining execution budget. A test-only gap can use the express exception.

Astra adjudicates every finding and residual risk. Each risk ends with `fix`,
`harden`, `tests`, `documentation`, `already covered`, `unsupported`, or `defer`,
plus evidence. Before taking no action on compatibility, reporting, persistence,
or shifted error/output surfaces, read their actual consumers. Do not defer a
valid issue solely because it pre-existed this work; decide whether it is required,
worsened, exposed, or warrants a minimal safe mitigation now.

Route legitimate backlog work into the **relevant AOS project's backlog**:
`<aos-root>/projects/<project>/backlog/`, for example `projects/billtap/backlog/`.
Use its existing layout and instructions; new producer tickets normally enter
`backlog/inbox/`. The shared runtime governs project resolution, duplicate checks,
ticket evidence, and supervised writes versus unattended proposals. Do not route
refuted/already-covered claims or unfinished in-scope fixes into the backlog.

## Result and stop conditions

Complete only after all in-scope slices meet their criteria, the executor's
integrated review returns, and no actionable in-scope findings remain. Report
INCOMPLETE when a budget or blocker leaves remediation unfinished, regardless of
severity. Do not drop findings, reset counts, or claim clean review for later edits.

Return a concise YAML status block with `status: complete | incomplete |
needs-decision`, `independence: independent | mixed | none`, selected review path,
and design/per-slice/terminal counts. Report dispositions, plan/handoff paths,
slices implemented, grounding adjustments, verification, deviations, residual
risks, backlog paths, and changed files with one line each explaining what and
why. State role/model fallbacks and actual wait times for timeouts.

Entry traps:

- Plan-only or review-only input belongs to its neighboring skill.
- An implementation-only slice plan goes straight to `implement-slices-astra`.
- Prior investigation is reusable evidence after freshness checks, not an automatic verdict.
- A pending formal case gate remains pending despite end-to-end wording.
- Missing stage skill: locate its exact installed equivalent or report the missing
  dependency; do not silently substitute another implementation method.

Maintainer cases: [fixtures/traps.md](fixtures/traps.md), read when changing the wrapper.

---
version: 0.2.2 · model-stamp: gpt-6-astra (main), gpt-5.6-luna/max (evidence),
gpt-5.6-sol/high (review/investigation) · last_verified: 2026-09-07 ·
review_by: next stage-skill or runtime-routing change · changes: raise foundation
gates and per-slice reviews from two to eight
