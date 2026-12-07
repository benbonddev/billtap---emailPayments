# Shared Fix Fully Luna workflow

The two public wrappers use this identical workflow. Their `PROFILE.yaml` files
differ only in implementation model and effort. Load the invoking profile and
[luna-fix-runtime.md](luna-fix-runtime.md) before dispatch. Do not load
`fix-fully-astra` as another orchestration loop.

## Intake and authority

Accept pasted findings, a findings file, a prior review reference, or a remediation
case/manifest. Preserve each original claim, location, proposed cause/fix, and
expected behavior. A supplied plan is evidence to reconcile with its source
findings. Resolve repository, AOS project/workspace, caller scope, applicable
instructions, and authority before beginning; the caller's explicit mount wins.

An end-to-end fix request authorizes ordinary in-scope implementation without a
redundant handoff approval pause. A design-only mount, pending formal case gate,
or unresolved product decision still blocks dependent edits. Review clearance
does not manufacture human approval. Continue independent authorized work while
preparing the concrete package for any genuinely needed decision.

This implementation authorization remains subject to the selected workflow's
required design and code reviews. A missing required reviewer does not permit
the coordinator to waive clearance or invent a fallback implementation lane.

Leave work uncommitted by default. Only the outer interactive lead may integrate
under a direct [Interactive Git Grant](../../guardrails/INTERACTIVE-GIT-GRANTS.md)
after required gates; no grant passes to a stage agent. Preserve unrelated work.

## Stage 1: Luna design with Astra checks

Dispatch the profile's Luna/max design owner with
[design-fix-plan-next-luna](../design-fix-plan-next-luna/SKILL.md), the original
findings, repository, resolved workspace/project, authorized artifact write roots,
existing lineage/counters, and caller constraints. Identify it as the design
stage owner; it returns requests for the runtime's evidence/judge roles to the
outer coordinator, which launches them as direct children. Pass resolved absolute
method/runtime paths and the `needs-dispatch` protocol in its initial mission.

The design stage owns its method and artifacts. Do not prepend another
investigation, independently redesign its output, or repeat its reviews in the
outer coordinator. Service `stage_status: needs-dispatch` receipts and resume the
same Luna owner with actual leaf results until it returns a final design receipt.
Do not turn a child's missing spawn tool into missing Astra clearance: the parent
performs that dispatch. The final design receipt identifies one of:

- `no-action`: Astra checked the proposed dismissals and no actionable findings
  remain. Report the evidenced dispositions; do not manufacture a plan or code.
- `express-test-only`: the source core's strictly test-only, settled-behavior
  exception applies. Pass its explicit in-memory test slice to implementation.
  Behavior/contract ambiguity invalidates this exception and returns to design.
- `review-cleared`: a current `DESIGN.md`, digest-matching `APPROVAL.yaml`, and
  `08_HANDOFF.md`, plus final Astra review artifact/path and reviewed digest.
- `incomplete` or `needs-decision`: preserve outstanding work; no dependent
  implementation. Complete independent authorized territories when feasible.

Verify handoff state, digest, actual final Astra role, finding coverage, and formal
authority without rerunning design — the first three mechanically:
`python3 tools/check_design_clearance.py <workspace> --final-role-model gpt-6-astra`
must exit 0 before the implementation owner is dispatched; a non-zero exit is a
blocked gate, never a fallback. A Luna-only clearance, stale final review,
provisional dependency, or exhausted unresolved review loop is not executable.
Keep separate plans for disjoint territories when the design stage chooses them.

## Stage 2: selected implementer, identical execution method

Dispatch one fresh implementation owner at `implementation.model` and
`implementation.effort` from the profile. Pass the profile, this workflow and
runtime, repository, project/workspace, current plan/handoff and final clearance
references, authorized working scope, finding dispositions, existing execution
counters, and any checkpoint/provenance needed to resume safely.
The implementation owner uses the same `needs-dispatch` protocol for evidence,
Sol reviews, and permitted investigations; the coordinator runs those leaves and
resumes that owner. A stronger-model investigation (Sol/high per the runtime table)
is a declared request, not a feeling: the trigger is observable — a material reviewer
claim still credibly disputed after the implementer's firsthand check · new evidence
contradicting the selected mechanism or assumed owner · successive corrections
addressing symptoms while the same uncertainty stays unresolved · a preservation
obligation the implementation depends on that cannot be established. The request
names the proposition, existing evidence, the contradiction or gap, and the decision
that depends on it; the investigator returns an established answer, counterevidence, a
bounded alternative, or the next decisive check, and the implementation owner
integrates it. A worker who helped settle a disputed mechanism is never the final
judge of the candidate it shaped. Neither executor profile requires nested agent tools. Reviewer
messages use only [the minimal handoff](reviewer-handoff.md); stage receipts,
contracts, checkpoints, provenance, and review instructions stay with the parent.

Use [implement-slices-astra](../implement-slices-astra/SKILL.md) as the shared
execution **method** with this explicit mounting:

- Its "main Astra"/"Astra implements" responsibilities belong to the selected
  implementation owner, including Luna/max in `fix-fully-luna`.
- This runtime supplies role/model dispatch and code-review payloads; do not load
  the source runtime's conflicting model defaults on top of them.
- Keep every pre-slice grounding gate, contract/deviation ledger, task baseline,
  frozen candidate, verification obligation, per-slice review, integrated review,
  finding adjudication, and final live-drift check from the source executor.
- The implementation owner performs all slice implementation and retains the
  cross-slice context. Luna/max may gather bounded evidence; fresh Sol/high
  performs independent code reviews. Do not add a competing implementation team.
- Keep the executor's limits: **at most 8 reviews per slice and 3 terminal code
  reviews**, or a stricter caller/runtime budget. Both variants use the same
  limits. The direct skill's 17-cycle loop does not apply here.

No slice opens on the plan's word alone, even immediately after Astra clears the
design. Re-ground affected consumers and current assumptions before editing.
The selected implementer may resolve ordinary implementation details; changing
a locked decision or shared contract requires design reconciliation.

## Follow-up and convergence

The implementation owner adjudicates each review claim firsthand and routes each
confirmed follow-up by its established effect on the cleared obligations, never by
whether the changed file is a test: the implementation violates a still-valid cleared
obligation and the correction stays within it -> the executor corrects, verifies and
obtains the required fresh code review; new evidence changes the repair's contracts,
ownership, scope, preservation obligations or feasibility -> return to the relevant
moves of `design-fix-plan-next-luna` before dependent edits (a changed seam or
consumer set is assessed first — preserve, bound, or redesign as the evidence
requires; an invalidated premise or repeated root cause -> upstream diagnosis and
re-cut); the effect cannot yet be established -> the bounded investigation above,
never a self-classification as local. Keep territories stable only while their
supporting obligations remain valid. A test-only gap can use the original express
exception; "only tests changed" is never by itself evidence that no design question
exists.

Have the implementation owner return a compact `needs-design` receipt with the
finding, affected contracts/consumers, candidate/provenance references, and current
execution counters. The outer coordinator resumes the existing Luna design owner
with those facts and the current checkpoint. After required Astra re-clearance,
return the current handoff to the same implementation owner. Re-ground before
resuming, keeping three states distinct — the pre-task source (evidence of the
original defect), the last-cleared design (what was authorized and why), and the
current candidate (what the task has already changed) — so a task-created guarantee
is never mistaken for one the original system provided. A re-cut invalidates
task-owned code and tests that depended on the failed premise, previously completed
slices included; the executor prunes them per its method. Neither role handoff nor
redesign resets code-review counts.

Retain source design cycle/lineage accounting, including the counted Astra final
gate specified by the design variant. Never relabel a routine failure as a new
lineage to obtain budget. Exhaustion with actionable in-scope work is incomplete,
regardless of severity. Do not drop findings, weaken tests, or use backlog tickets
as a substitute for completing in-scope remediation.

Adjudicate every residual risk with evidence: fix, harden, tests, documentation,
already covered, unsupported, or defer. Read actual consumers before choosing no
action on changed compatibility, persistence, reporting, or error/output behavior.
Route legitimate out-of-scope debt through the shared runtime's relevant AOS
project backlog rules, including duplicate checks and unattended write limits.

## Result and entry traps

Complete only when all in-scope slices meet their criteria, the integrated Sol
review has returned, no actionable in-scope findings remain, and retained task
edits match the reviewed candidate. A `no-action` result is evaluated against the
run's change provenance: before implementation it permits an evidenced no-edit exit
with no code review; after implementation has begun, the coordinator returns the
disposition to the existing implementation owner, which reconciles every task-owned
change against the corrected basis — preserving justified work, removing invalidated
work, protecting unrelated work — and "already repaired by this run" is never confused
with "no repair was ever needed". The no-code-review exception applies only when no
task-owned source change remains against the retained baseline; any retained
authorized change still gets its normal verification and current-candidate review.
No-action never resets counters or authorizes keeping obsolete edits. Report
incomplete or needs-decision for unresolved work.

Return concise YAML status with `status`, `profile`, `design_result`, actual
`implementation_model`/`implementation_effort` (or not-run), `independence`, selected
code-review path, design cycle debt/lineage, Astra foundation/final counts, and
per-slice/terminal code-review counts. Summarize evidenced dispositions,
plan/handoff/review paths, implemented slices, verification, material deviations,
residual risks/backlog paths, and changed files with one factual what/why line each.
Report actual durations/available usage and any profile deviation honestly.

- Planning-only input goes to `design-fix-plan-next-luna`; review-only goes to
  `review`. Existing implementation-only plans use the selected execution method.
- `fix-fully-luna` retains both Astra design checkpoints and Sol code reviews;
  the name selects the implementer, not an all-Luna review policy.
- Explicit caller profile selection wins over an inferred "simple/complex" label.
- Stage delegation does not widen scope, formal authority, or Git permissions.
- Missing source-stage dependency: locate its exact installed equivalent or
  report the missing dependency. Do not silently replace the method.

Maintainer validation: [fix-fully-luna-fixtures.md](fix-fully-luna-fixtures.md).
