---
name: os-development-review
description: >
  Review Agent OS plans, code changes, and work in progress for concrete defects
  and development direction. Use for Agent OS runtime, kit, skills, provisioning,
  workflow, recovery, and tooling changes, especially concerns about overengineering,
  rigidity, excessive gates, or fixes expanding into platform redesigns.
kind: instructions
user-invocable: true
---

# Agent OS Development Review

Help Agent OS remain dependable, adaptable, and understandable enough to operate.
Find real defects and challenge complexity that makes useful work harder. Preserve
necessary safety and integrity guarantees. Neither conformance to a large design
nor fewer lines of code is sufficient evidence of a good change.

## Boundary and inputs

Accept a plan, diff, commit range, files, reported issue, or a progress question.
State which is being assessed. For work in progress, inspect the implementation as
well as its governing plan; distinguish proposed, implemented, integrated, and
verified behavior. Do not report an unfinished integration as a shipped regression.

This is a review, not implementation or operational authority. Do not edit source,
plans, live cases, approvals, schedules, or installed runtimes. Return the review in
conversation unless the caller requests an output file. Do not launch work, repair
records, install skills, or change a playbook as a verification step.

Work inline by default. This skill does not require subagents, another skill,
review cycles, a new design document, or a new release gate. If explicitly delegated,
stay within the assigned scope and return findings to the caller without nesting
another review workflow. Recommendations do not grant or revoke execution permission.

## Ground the purpose before judging the mechanism

1. Recover the original user need or confirmed defect, the current acceptance
   criteria, and any later scope corrections. Treat the plan as a proposal to
   evaluate, not a checklist whose completion is the objective.
2. Identify the user-visible outcome and the few guarantees that must survive.
   Separate those guarantees from the implementation choices used to enforce them.
3. Inspect applicable repository instructions, the relevant diff and untracked
   files, surrounding code, callers, records, and tests. In a shared dirty tree,
   distinguish related work from unrelated edits; do not attribute the whole diff
   to this change or reset anything.
4. Trace the affected public entry point through its actual readers and writers.
   Check runtime, source/frozen runner, reporting, and recovery consumers only where
   the change touches them. Repository evidence takes priority over stale doc claims.
5. State material unknowns. Continue the bounded review where possible; ask only
   when the missing answer would change the recommendation or a real contract.

## Check correctness and operational consequences

Use the relevant checks, not an exhaustive ritual for every change:

- State ownership, legal transitions, complete required reviews, lead/role selection,
  input/output identity, and separation of observation from execution authority.
- Atomicity, retry/idempotency, concurrent writers, stale state, lease/death evidence,
  and interrupted publication. Reuse established owners and transaction primitives
  when they fit; check that raw APIs cannot bypass required admission.
- Active cases, same-ID live playbooks, old records, and reader/writer cutover order.
  A version label is not isolation if a reader still loads a shared mutable file.
  Determine the actual retained population before demanding general migration.
- Paths, subprocess permissions, source boundaries, and untrusted artifact content.
  Establish the actual threat model; do not invent a stronger one to justify a fix.
- Useful diagnostics during failure, actionable refusal reasons, and a supported
  restore/retry/abandon/replacement procedure. Trace the command and its effects:
  “make a new case” is not recovery if deduplication returns the broken old case.
- Finite resource limits and their consequences. Path reservations are not byte or
  file-count budgets. Distinguish measured publication size, process output, census
  limits, and physical disk space before claiming recovery capacity is guaranteed.
- Tests of public behavior and meaningful failure paths. Fixture-constructed
  records, mocked authorities, and passing codec tests do not establish a working
  create → dispatch → review → complete/recover flow.

Use focused, isolated verification proportional to risk. Never damage active cases
to test recovery. Do not invent tests for formatting or implementation trivia.
Record what was run, what passed, and what remains an inference.

## Check whether the fix is making the system rigid

For each significant new mechanism, and for your own recommended fix, ask:

- What demonstrated failure or accepted requirement needs this? What breaks if it
  is omitted or simplified? Cite the code, scenario, or requirement.
- Does a routine action depend on unrelated cases, retired evidence, every historical
  transition, current reporting health, or a repository-wide census? Is that dependency
  necessary for this action's guarantee, or could audit/cutover own it separately?
- Can an ordinary workflow, model, reviewer, or policy change use a clear supported
  path? Are stable requirements unnecessarily coupled to concrete implementation
  names? Pinning admitted choices may be appropriate; do not propose arbitrary swaps
  that invalidate existing review evidence or in-flight work.
- Are registries, schemas, versions, locks, or coordinators multiplying to support
  hypothetical combinations? Independent versioning needs independent evolution;
  meaningful compatibility guarantees still need explicit readers and rollout rules.
- Is a local repair becoming a general migration, replay, reservation, or plugin
  platform? Could distinct new workflow IDs, existing transaction records, a small
  adapter, or a documented operator procedure satisfy the actual need?
- Does an added refusal protect a necessary boundary? Can the operator see the cause
  and recover without pretending evidence or approval exists? Diagnose safely even
  when execution must refuse.
- Does the design accumulate history or permanent compatibility obligations without
  a practical operating limit or disposition? Do not automatically answer this by
  demanding archival infrastructure; compare a narrower guarantee or delivery scope.

Do not label a mechanism overengineered because it is long, unfamiliar, or strict.
Show a causal chain: mechanism → ordinary change/failure scenario → unnecessary
cost or blockage → smaller safe alternative. Consider the combined burden of
several individually reasonable controls, not just each control in isolation.

Simplification must preserve the named guarantees or explicitly identify a proposed
contract/trust-boundary change. Current committed-state checks and full historical
audit can serve different purposes; neither is universally correct. Never remove
required review, CAS, process safety, or evidence checks merely to make a refusal
disappear. Replacing checks with unchecked flags is not simplification.

## Make a bounded recommendation

Separate two judgments:

- **Defects:** concrete incorrect behavior or a material missing contract. Give the
  trigger, impact, file/line evidence, severity/confidence, and smallest safe fix.
  Use P0 for critical immediate harm, P1 for serious functional/integrity failures,
  and P2 for other demonstrated defects. Do not inflate a design preference into P1.
- **Direction:** evidence-backed coupling, operational burden, or scope growth.
  State what to keep, simplify, or defer; explain the tradeoff and the invariant the
  recommendation preserves. Label uncertainty and intentional behavior changes.

For ongoing work, preserve useful foundations. Compare the cost of continuing,
containing, simplifying, and replacing the affected part; sunk effort alone decides
none of these. Recommend the smallest next usable checkpoint through public paths.
If a blocker affects one writer/cutover, scope the hold to that boundary rather than
stopping unrelated diagnostics, readers, or already-authorized work.

Do not prescribe a replacement architecture when a local correction suffices. Do
not turn every finding into another registry, proof artifact, approval step, formal
plan, or mandatory review cycle. Defer speculative features with a concrete trigger
for reopening them. Stop when material questions are answered; report limits rather
than expanding the review to every possible future state.

## Response

Lead with the recommendation: continue, continue with specific adjustments, or hold
the affected release boundary. Explain the main reason in ordinary language.
Then present only material defects and direction concerns, with precise evidence and
smallest safe corrections. Keep the two categories distinguishable. Mention useful
foundations worth keeping and finish with the next concrete checkpoint and validation
limits. If no material issue is found, say so without manufacturing scope.

Scale the response to the request: a progress question needs a short directional
assessment; a release review needs evidence for the affected contracts. No required
table, document bundle, numeric complexity score, or finding quota.

## Calibration examples

- **Keep:** atomic CASE publication and consistent lock ordering prevent a demonstrated
  double-write. Extra code alone is not grounds to remove them.
- **Simplify:** an unrelated old output is reread before every current action and can
  block it. Determine whether the action needs that evidence; propose a narrower
  capture or explicitly changed audit boundary, not unchecked execution.
- **Fix:** fresh workflows overwrite YAML still used by active legacy cases. Prefer
  distinct IDs/files when that avoids a generalized migration dependency.
- **Defer:** hypothetical reviewer alternatives or cross-version rebind drive a new
  framework without a real user case. Keep present review coverage and identify what
  actual need would justify reopening the feature.
- **Check the promise:** prelaunch reservation claims rely on directory output paths
  with no aggregate size bound. Choose an enforceable budget or narrower recovery
  promise; do not silently invent capacity guarantees.
- **Proceed:** a small correctly scoped change passes meaningful checks and has no
  material finding. Return that assessment; do not add process to demonstrate rigor.
