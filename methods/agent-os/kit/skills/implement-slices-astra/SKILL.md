---
name: implement-slices-astra
description: >-
  Implement a vertical-slice plan end to end in Codex with Astra owning the
  implementation, Luna/max gathering evidence, and Sol providing independent
  reviews. Use for "implement slices astra", "implement this slice plan", or
  execution handed off by fix-fully-astra. Ground or confirm every slice just
  before building it, maintain actual contracts and deviations, and review the
  integrated result. For findings needing investigation and design first use
  fix-fully-astra; for planning only use the appropriate design skill.
user-invocable: true
kind: instructions
---

# Implement Slices — Astra

## Conducted-stage mode (binding override)

When the runtime supplies an `aos-stage-context-v1`, the sibling `STAGE-CONTRACT.json` is
binding and overrides every standalone instruction that would exceed it. Your workspace is
the linked worktree the context names: make every application change there, with your file
tools, and nowhere else; the engine seals what you changed as the patch. Never commit, stage,
stash, reset, or run any Git command. When the context lists `shell` among your tools, run
the per-slice proving commands and tests yourself, as often as the work needs; without it,
record them in the work report as commands the owner runs on the patch, with the expected
result. Dispatch no subagent: when the context grants the consult door, the blind per-slice
review and the terminal review of this skill go through it; otherwise they are the
playbook's exit review, not yours. Do the scouting and the finding triage inline. The `default` preset implements the design the context names in full. The design is `design/DESIGN.md`, or `SOURCE_TICKET.md` when the case implements an approved design: there the ticket's body is the design Ben approved, byte for byte. The
`remediate` preset repairs exactly what sent the case back: the proof's failed checks
(`proof/PROOF.md`, when the engine's proving stage failed the patch) or the exit review's
findings (`reviews/exit/exit-review-current.md`, when the review returned findings), or the
conformance audit's gaps (`reviews/conformance/conformance-current.md`, when the audit found a
goal unmet or a departure undeclared: restore each goal it names in whatever way is best, and
repair a silent deviation by declaring it in `implementation/DEVIATIONS.md` or by reverting
it; a silent change to a locked decision is reverted, or put to Ben by ending `blocked`). The context's `entered_from` names which sent the case to you, `prove`, `exit-review` or
`conformance`; repair that one, and treat the other files, if present, as already dealt with. `answers/ANSWERS.md`,
when present, holds the answers to anything the case parked on: a plain `Answer:` is Ben's and
outranks the design; one marked not Ben's words informs you and changes no goal or locked decision.
When `implementation/PATCH-FILES.md` is among your inputs on the `default` preset, an earlier
attempt left those changes in the worktree: read their diffs first, keep what holds, and rebuild
your ledgers and `implementation/DEVIATIONS.md` from them rather than starting over.
Record each disposition in the work report. Write `implementation/WORK-REPORT.md` under
`out/`, and beside it `implementation/CHANGE-SET.md`: a factual inventory for the
owner, covering additions, modifications, deletions, renames, tests and docs.
This stays with the implementer; it is not a review dispatch payload. The exit
reviewer receives the engine's complete patch target and read-only worktree.
On `remediate`, update your records to cover the whole current change.
Beside them write `implementation/DEVIATIONS.md`: your deviation log, in the form this
skill already keeps it, as a file. One entry per place the build departs from the design:
`design said / built / why / goals it touches / class` (structural, contract,
locked-decision, directional), recorded when the choice is made. Below them, one line per
open choice the design left to you and how you settled it; those are authorship, not
deviations. When nothing deviated, the file says `none`: an empty log is a statement, not
an omission. On the `remediate` preset, rewrite the file to cover the whole change as it
now stands, carrying forward every earlier entry that still holds. Ben, and any later stage
that audits the patch against the design, read this file: a departure recorded here and
leaving the design's goals intact is never a finding; one missing from here always is.
What binds you: Ben's requirements, meaning the ticket, his plain `Answer:` entries, and
product decisions he made. A technical decision an agent wrote into the design (a rule,
contract or invariant, even one marked locked) may be changed when the evidence shows it is
wrong: record it here with the evidence, class `locked-decision`, and continue. A
directional change, one that changes Ben's requirements, is not yours to take unless a plain
`Answer:` from Ben settles it: end `blocked` with `needs: decision` and the one question, as
you would pause and ask when run by hand. Record in the work report, under "Not performed",
every step of this skill the runtime could not perform; never report a skipped step as done. Nothing
else outside the worktree.

Execute an existing plan in dependency order, with Astra implementing every slice
and retaining the cross-slice context. This is a standalone Codex executor. Its
workflow is defined here; it does not load another implementation skill.

Read `../_shared/astra-runtime.md` at preflight for model routing, Codex-first
review selection, native subagent payloads, availability handling, and AOS backlog
routing. Read `../_shared/altitude-contract.md` for the design-to-implementation
claim labels and `../_shared/finding-disposition-covenant.md` for adjudication.

## 1. Intake, authority, and execution map

Read the supplied plan in full. Accept a path, pasted plan, or caller handoff.
Parse the slices and the items within each: purpose, observable ship criterion,
working surfaces, shared contracts, verification, dependencies, and explicit
deferrals. A later slice's module-level working set is valid; resolve its exact
files when it opens. A numbered horizontal sequence is not automatically a set
of independently testable vertical slices. If the input needs material redesign,
return that need to the caller or use the applicable design workflow; do not
invent new outcomes or silently weaken the plan to make it executable.

Respect applicable repository instructions, mounted scope, and existing user
authorization. An implementation request permits ordinary in-scope edits without
another approval pause. If an AOS design/handoff carries an approval record,
verify its digest, state, and unresolved questions. A formal implementation gate
or provisional dependency still blocks dependent edits. A standalone plan does
not need invented AOS approval artifacts merely to use this executor.

Reconcile plan-wide premises, dependency order, and shared contracts firsthand.
Read load-bearing files and relevant existing terrain/docs, verify their anchors,
and ground the first ready slice. Use Luna/max for bounded call-site, test, and
symbol inventories. Do not pre-derive every late slice's internal file details.

Maintain the following in the session or an existing caller checkpoint:

- **Slice DAG and execution map:** ordered sequence, exact or provisional working
  sets, ship criteria, verification, completed/blocked/untouched states.
- **Grounding ledger:** evidence anchors, assumptions, open interior choices,
  baseline commands, and `pending`, `grounded`, or `needs-refresh` per slice.
- **Contract ledger:** actual signatures, field/absence semantics, invariants,
  side effects, owners, and downstream consumers as built.
- **Deviation log:** `plan said / built / why / affected slices / proof`, recorded
  when the choice changes, not reconstructed at the end.
- **Change provenance and review counters:** original baselines, task edit
  patches, frozen candidates, attributed paths, and counts by slice and terminal.

The plan owns required outcomes and constraints; the ledger records built reality.
If they conflict, reconcile them rather than treating the ledger as authority to
rewrite the goal. Reuse the caller's artifacts and counters when embedded; do not
create a second design or restart accounting on handoff or resume.

Leave work uncommitted by default. Only an applicable direct interactive grant
under [Interactive Git Grants](../../guardrails/INTERACTIVE-GIT-GRANTS.md) permits
task-scoped integration after the required gates. Preserve unrelated work. Derive
scope from the plan and attributed edits, not from a whole-tree dirty-file list.

## 2. Mandatory gate before every slice: ground or confirm

**No slice opens on the plan's word alone.** Apply this immediately before the
first slice, every later slice, reopened remediation, and resumed work. The gate
also checks upstream changes made since this slice was last examined.

1. **Exact working set, already grounded:** confirm the cited code, upstream
   contracts, callers, and tests against the current tree, ledger, and deviation
   log. If they still hold, use a fast confirmation rather than a full re-trace.
2. **Module-level, assumed, or unverified working set:** ground it now. Luna/max
   can check existence/signatures and enumerate callers and tests; Astra reads
   load-bearing implementations and consumers firsthand, resolving files and
   symbols before editing.
3. Verify every assumed premise, including unlabeled assertions, negative claims
   such as "no callers", and decaying facts such as flags or landed prerequisites.
   Check what tests assert, not merely their names. Inspect structural consumers
   such as mocks, serialized shapes, and assertions when a shared surface moves.
4. Honor claim labels: verified → confirm; assumed → verify; proposed-new or
   prescribed → build the decision; provisional-on → wait for the named answer.
   Resolve intentionally open interior choices within the plan's constraints.
   An unresolved shared seam is not an interior choice.
5. Correct false assumptions before building. Resolving uncertainty is not itself
   a deviation; changing a locked decision, seam, outcome, or constraint is. Apply
   the deviation rules below and update every affected downstream expectation.
6. Run applicable plan-provided reproduce/verification commands. If paths are
   already dirty or baseline failures are known, establish the targeted pre-edit
   result so new failures are attributable. Record `holds`, `adjusted`, or
   `blocked`, with key evidence, before taking the slice baseline and editing.
7. Before a consequential slice edits anything, reconcile its required outcome and
   cleared obligations to current evidence in a few lines backed by source or
   executable evidence, never paraphrased from the plan: what the slice must
   establish — for remediation, the failure it addresses; for new capability, the
   authorized outcome, with no defect narrative invented · the contracts it must
   satisfy and preserve · the current owners and affected consumers · the observation
   that would disprove the selected implementation. Keep a design obligation ("the repair
   will preserve both updates across a partial failure") distinct from observed
   proof ("the candidate was exercised through partial failure and restart and both
   updates stayed consistent"); a cleared plan establishes neither the proof nor the
   test result.

Ground the current slice and its actual consumer boundary, not all remaining
slices. A required prerequisite that does not hold blocks its dependent chain;
continue independent authorized work when feasible.

## 3. Implement, prove, and review each slice

Capture each working-set file before the task first edits it, preserving relative
paths and explicit absence for new files. The run baseline keeps that original
state; each slice baseline captures the state immediately before that slice.
Extend both working sets before editing a newly discovered path, and never
overwrite a run baseline with a later task-modified version.

Implement the slice end to end to its observable ship criterion. Use current
repository patterns and existing utilities. Keep behavior and regression tests
together; no placeholders, weakened requirements, or unrelated refactors. Check
claims such as atomicity, idempotency, ordering, or canonical ownership at the
actual enforcement boundary and prove them with meaningful verification.

Proof is discriminating and three outcomes stay distinct, before the first review,
during corrections and at completion: a **defect regression** exposes the incorrect
behavior on an identified defect-bearing version and establishes the required behavior
on the corrected candidate — for an original defect that version is the task baseline;
for a defect introduced during implementation it is the retained faulty candidate or
slice state that actually contains it (the task baseline is preserved, never overwritten
to manufacture a before/after, and the original defect's regression stays in force
after the introduced one is corrected); setup failures do not count. A **preservation
check** may pass both versions. An **execution limitation** names why a comparison
could not run and the alternative observable evidence, and never converts an
unexecuted test into proof. Expected results come from the contract, never from the
implementation.

Run relevant tests, type/build/lint checks, and any required runtime check. Record
commands and outcomes without hiding failures. Distinguish proven unrelated
baseline failures from failures introduced by this work. A slice whose required
criteria are failing does not enter review.

Retain the actual task edit patches and maintain the created/modified/deleted/
renamed path manifest, including tests, docs, and generator/formatter side effects.
Before each review, capture an immutable candidate in temporary storage using
only the working-set files. Retain comparison provenance privately and make the
named repository target reviewable; do not send comparison instructions to the
reviewer or claim it performed a comparison absent from its result. Unexplained
concurrent overlap blocks attribution and closure; reconcile it against recorded
patches and endpoints instead of assigning another actor's edits to this task.

Dispatch a fresh Sol/high reviewer using the **selected Codex review skill**, or
the declared kit fallback. Wait for its result. Astra adjudicates each finding
firsthand; review recommendations are inputs, not work orders. Use Luna for
bounded missing facts and a fresh Sol investigator for risky, disputed,
inconclusive, P0/P1, or untraced cross-boundary claims. Do not reuse the reviewer.

Confirmed in-scope defects receive a scoped fix plan, correction, verification,
and another review, under the general proof rule above. A changed shared contract, new
consumer class, invalidated premise, or repeated root cause requires re-grounding
and the appropriate plan revision before edits — and **when evidence invalidates a
premise or repair assumption, stop extending that approach and reassess every
task-owned change that depends on it, including tests, supporting code and
previously completed slices**: keep what still follows from the corrected
understanding, remove or redesign what does not, protect pre-existing and unrelated
work, and never use a blanket reset instead of identifying this task's changes;
"unaffected" means a slice's supporting obligations remain valid, never that it was
completed earlier. A newly discovered writer, consumer or lifecycle path is first
assessed for its effect on the invariant, mechanism and preservation proof —
preserve when support holds, extend verification or make the bounded correction
when sufficient, redesign only when the evidence requires it; "already compatible"
is established, never presumed. When called by `fix-fully-astra`, return these non-test
findings to its fix-design stage for the required scoped re-entry. Standalone,
resolve ordinary internal changes inline and use the applicable design workflow
for material decision changes. Keep explicit findings and dispositions through
that handoff; do not restart unaffected slices or review counters.

Allow **at most 8 reviews per slice**: stop as soon as clear and any required
heavy/keystone confirmation is satisfied. Use remaining rounds for corrective
work or required confirmation. Any edit after review requires verification and
the next review of the current candidate, including test-only edits. If review 8
still requires edits or leaves an actionable in-scope issue, stop the chain as
incomplete. Lower caller/runtime budgets win.
Close only when the ship criterion holds, findings are dispositioned, no
actionable in-scope defect remains, and the current candidate has been reviewed.
Update the actual contract ledger before opening the next slice.

## Deviations, residual risk, and AOS backlog

A refinement inside an authorized slice can proceed. A structural improvement
must preserve every goal, criterion, and constraint, fit current patterns, and
be fully implemented and verified. Do not call weakened tests or less-complete
behavior an improvement. Record structural or contract-affecting deviations.

If a change affects one downstream slice, reconcile that slice before it opens.
If it changes a load-bearing contract or several slices, rebaseline the remaining
DAG and shared expectations. A locked design decision must be re-cleared through
its owning design workflow. Changes to the user's intended behavior, public API
semantics, scope, or explicit constraints require authority beyond an internal
refinement; surface the concrete decision if that authority is not already given.

Every residual risk gets `fix`, `harden`, `tests`, `documentation`, `already
covered`, `unsupported`, or `defer`, with evidence. Before choosing no action on
compatibility, persistence, reporting, or shifted error/output surfaces, read the
actual consumers. Refuted or already-fixed findings do not receive speculative
edits. An in-scope unresolved defect is unfinished work, not a backlog shortcut.

**Two scope answers, on the architect's recommendation.** A valid finding may be
ruled `other-layer` (already met where the design reaches: an existing boundary
rejects the bad state, or a cheaper named layer gives the protection) or
`unreachable` (nobody holds the state and no supported operation produces it) only
when a project-architect consultation recommends it. `../_shared/scope-triage.md`
defines both and where `unreachable` stops: a supported operation that produces the
bad state is never `unreachable`, and a planned boundary protects nothing until it
is built. The consultation runs on the model the caller names for the build's
architect consultant (a module workspace's `build-architect` role), otherwise on the
profile `astra-runtime.md` gives project-architect consultations. Record the answer
in the covenant's terms, with the consultant's row: `other-layer` as closure
`addressed`, naming the boundary and how it is observed; `unreachable` as
relationship `unrelated`, its boundary evidence the dated deployment fact
(`exposure: none held (DF-01, 2026-12-01)`) and the producer check, closure
`inapplicable`, with the severity it would have. Without the recommendation the
finding is dispositioned as any other. A finding so ruled is not an actionable
in-scope finding.

When the caller names a destination for valid out-of-scope debt (a module
workspace's bug files do), write it there. Otherwise use the shared runtime's **AOS
project backlog** rules: `<aos-root>/projects/<project>/backlog/`, normally its
`inbox/` for new tickets. For BillTap, use `projects/billtap/backlog/` beneath the resolved AOS
root. Resolve the actual project and existing layout; do not infer a different
destination from old plan prose. Preserve source tickets and intentional deferrals. Backlog production
does not authorize reorganizing the backlog or starting another ticket.

## 4. Integrated review and completion

After every executable slice closes, dispatch a fresh Sol/high reviewer using
the **same selected review skill** against the entire run baseline and frozen
final candidate. Include all accumulated task changes, including earlier slices,
follow-up fixes, tests, and documentation in the retained candidate. Send only
the selected skill and one brief why-changed line per implementation file under
[the minimal reviewer handoff](../_shared/reviewer-handoff.md); the parent saves the
returned review. The reviewer owns
its method and native response; do not append a rubric or output schema.

Allow **at most 3 terminal reviews**. Terminal follow-ups re-ground affected
slices and revise plans as required, but use the remaining terminal counter for
confirmation; do not reopen or replenish per-slice review allowances. Every
post-review edit requires relevant verification and a fresh terminal review.
If the last review still requires edits or leaves actionable in-scope findings,
report INCOMPLETE regardless of severity. Repeated defects trigger upstream
diagnosis, not another unexamined patch. Resume, handoff, or a new design lineage
never resets execution review counts.

Before completion, verify retained task edits match the reviewed candidate and
assess live drift. Expect exact equality when no unrelated same-path edits exist.
For explained unrelated edits, verify the task patch remains intact and run
relevant checks on the combined live result; unrelated edits remain context.
If their interaction changes task behavior or contracts, re-ground and re-review
within the remaining budget with that live context. Never claim reviewed status
for task bytes changed after the review.

Complete only when all in-scope slices meet their criteria, the integrated review
has returned, and no actionable in-scope findings remain. Stop an affected chain
for unresolved authority, missing prerequisites, uncertain change attribution,
failed required gates, or exhausted review budget. Finish independent authorized
slices where possible and clearly distinguish completed from blocked work.

## Result and entry traps

Return a concise YAML status block with `status: complete | incomplete |
needs-decision`, `independence: independent | mixed | none`, selected review path,
and per-slice/terminal counts. Summarize implemented slices, grounding adjustments,
verification, actual contracts, deviations, finding/risk dispositions, backlog
paths, and files changed with one line each explaining what and why. State any
model substitution, local fallback, and actual timeout wait. Report Git effects
only when directly authorized and performed.

- A cleared or old plan still requires confirmation immediately before each slice.
- Missing Codex review → try the kit's Codex copy, then kit review-with-risk.
- A new review counter is not earned by renaming or reopening a slice.
- A material shared-seam choice cannot be hidden as an interior refinement.
- AOS project uncertainty blocks only the dependent backlog write or mounted gate.

Maintainer cases: [fixtures/traps.md](fixtures/traps.md), read when changing this skill.

---
version: 0.1.4 · model-stamp: gpt-6-astra (main), gpt-5.6-luna/max (evidence),
gpt-5.6-sol/high (review/investigation) · last_verified: 2026-09-07 ·
review_by: next runtime, review-routing, or slice-contract change ·
changes: 0.1.4 (2026-12-05) `other-layer` and `unreachable` on the architect
consultant's recommendation (`_shared/scope-triage.md`); the consultant's model from
the caller when named · 0.1.3 (2026-09-11) pre-edit reconciliation as evidence, obligation vs
observed proof, discriminating proof outcomes, pruning of task-owned changes on an
invalidated premise, assess-before-redesign for discovered dependencies · 0.1.2 raise
per-slice reviews from two to eight; retain three terminal reviews
