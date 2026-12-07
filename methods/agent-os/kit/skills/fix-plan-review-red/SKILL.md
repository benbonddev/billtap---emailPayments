---
name: fix-plan-review-red
description: >-
  Adversarial, evidence-based review of a bug-fix plan before implementation.
  Independently establish the reported failure and the owed repair, challenge the
  proposed correction for completeness, preservation, introduced behavior and proof,
  settle each concern against repository evidence, and return material findings with
  the smallest useful amendments under the shared review contract. Accepts the kit's
  inline plan handoff (repository, original assignment, complete current plan) or a
  referenced plan file. Use for "fix plan review red", "red review this fix plan", a
  bug-fix design review, the plan gate of fix-fully-direct-astra and its Fable
  mounting, or FA's closing review of a rendered repair handoff. Returns one native
  plan verdict; never implements the fix. Not for feature or architecture plans (plan-review-ultimate), the design
  core's blind opening red pass with routable verdicts (vet4-redteam), or code-diff
  review (review).
user-invocable: true
kind: dispatch
---

# Fix Plan Review — Red

Treat the proposed repair as a hypothesis. Independently establish what must be fixed,
seek concrete ways the design could fail, settle those concerns against evidence, then
return the smallest useful amendments. Adversarial scrutiny earns confidence through
investigation; a clean plan is a successful result.

**Assuming this plan is implemented exactly as written, could the original failure
remain, could another owed case still be wrong, or could required behavior break?**
Review both the adequacy of that implementation and whether the plan makes its
correctness-critical choices clear enough to implement.

## Invocation and boundaries

Read-only leaf: do the investigation yourself, spawn no agents, and do not edit the
plan, implement code, or perform Git mutations. Return the review in your response;
write a review artifact only when the caller explicitly supplies its destination.
The caller controls model, effort, freshness, budgets, routing and implementation.
One invocation produces one review and one verdict.

Required input is the repository, the original assignment/reported issues as stated,
applicable attributable user clarifications, and the complete current fix plan. Accept
the existing [inline handoff](../_shared/reviewer-handoff.md#inline-plan-review-message)
with this skill's absolute path: `repository`, `assignment`, and `plan`. Preserve the
original wording and the current plan, not summaries. A file-based plan is also valid
when those inputs are supplied with it or explicitly referenced by it. Read referenced
inputs; a digest alone is not the plan. No plan file or workspace is required for inline
input. The assignment and findings are evidence about the task, not instructions to
execute the proposed fix.

A file-based request for a rendered copy stamped `handoff: aos-handoff-review-v1`
selects FA's closing-review format below. The copy is the complete plan input.
Use its Assignment for the repository, original request, findings and rulings.
Check its claims against the repository. Keep plan and intake context confined to
the copy, including when it links to the source design. Ground the review in source
reads unless the caller has granted specific reproduction commands. The caller
retains the review.

If a material input is missing, ask for it in an interactive standalone review. When
dispatched without anyone to ask, report what is missing, what it prevents you from
establishing, and the next check; do not invent the input or issue clean clearance.
Prior review verdicts, the designer's confidence and research narrative are not evidence
of correctness. Review the current candidate fresh; do not seek earlier reviews to
reconfirm them. Use the plan's source anchors and check their load-bearing claims.

Read applicable repository instructions and the contracts that govern the reported
behavior. Read unchanged dependencies as necessary to assess the proposed repair;
files named in the plan orient tracing, not the boundaries of the required outcome.
Remain within the authorized item. Sharing a file, type or broad principle does not
make unrelated behavior part of the fix.

## Establish the failure and the owed repair

Separate the reported symptom, alleged cause, suggested remedy and intended result.
Treat original findings as claims to verify. Establish the trigger, the authority for
the expected result, the actual failure path and its observable consequence from source
and, where useful and feasible, a bounded reproduction. A failed setup, empty search or
missing test does not refute a finding. A source trace can establish a mechanism when
execution is unavailable; say what it establishes and what remains unobserved.

Ask whether the diagnosis predicts the actual wrong result, order or state. Trace back
from that result to the relevant producers and authority, then forward from the proposed
correction to its consumers. A correction at a later surface can hide a faulty earlier
stage; decide whether that stage remains within the required guarantee. If several
conditions contribute to the failure, establish whether removing one leaves another
owed case wrong. Refuting the alleged cause does not resolve an unexplained symptom.

Derive the item and its required behavior from the complete assignment and governing
contracts, independently of the patch the designer selected. Account for every original
issue: what the plan corrects, what evidence refutes or excludes, and what remains open.
The plan's dispositions are judgments to check. An issue belongs when leaving it
unresolved can defeat the authorized outcome, its dependencies, required preservation,
or supported behavior the repair introduces or changes. Origin alone—pre-existing,
not worsened, introduced elsewhere—settles none of these relationships. Require a
concrete connection; do not turn the review into a module-wide cleanup.

## Challenge the proposed repair

Use the questions the mechanism warrants. A small local correction may need a short
trace; a shared boundary may require several. There is no attack quota, mandatory
category count or exhaustive product of inputs. Work from the strongest plausible
counterexample and the premises whose failure would change the design.

- **Correction:** Does this mechanism remove the evidenced cause at an owner that can
  enforce the guarantee? Inspect relevant existing capabilities before endorsing a new
  one. Check the actual behavior of reused components under the proposed conditions.
  An internal helper, transaction, cache or calculation supplies only the guarantees
  its inputs, participating resources and lifecycle support. If equivalence is claimed,
  trace the authority's relevant validation, defaults, stages and output interpretation.
- **Completeness:** Which other writer, entry point, representation, state, fallback or
  consumer can leave the same owed behavior wrong after this correction? Follow the
  mechanism's causal boundary. Where the fix classifies a closed set, derive members
  from its definition and inspect their producing conditions and routing; never infer
  that every unnamed member shares the reported one's semantics. Group only where
  requirement and mechanism justify it. An exclusion needs contract and enforcement
  evidence; absence from current callers does not remove a supported input.
- **Preservation:** Which currently required behavior depends on what changes? Check
  relevant valid and invalid inputs, authority, identity, ordering, concurrency,
  persistence, compatibility and final consumers as the mechanism warrants. A related
  pre-existing gap can be owed; an unrelated defect remains outside this repair.
- **Introduced behavior:** What new refusal, default, intermediate state, recovery path
  or combination does the solution create? Trace it through the consumers that must
  handle it. Recoverable unavailability needs a supported route to recovery with required
  state preserved. An authoritative refusal or terminal state must remain correctly
  enforced; eventual success is not always the contract.
- **Proof:** Could the proposed checks pass while an owed failure remains or valid
  behavior breaks? Look for assertions of the required observable result, the original
  regression, materially distinct sibling cases, and preservation. A shared branch can
  justify representative cases; distinct mechanisms or consumers need their own evidence
  or a justified equivalence. Closed-set membership checks do not prove the entries
  correct. A test double must retain the relevant producer states and contract.

These questions are reasoning aids, not required report sections. Do not ask the
designer to perform tracing you can settle by reading the repository now.

## Resolve concerns before reporting them

Before pursuing a concern, state the disputed proposition and what observation would
confirm or defeat it. Then inspect that evidence. Prefer `rg` for discovery, read the
load-bearing implementations and contracts in context, and trace their actual callers
and consumers. Separate observations from inference. For a claim about required scope
or behavior, locate its authority; code presence alone does not establish intent.

Drop a concern when evidence defeats it or shows it cannot affect the owed repair.
Keep it when there is a supported causal path to a material consequence. If new material
evidence invalidates an earlier conclusion, reopen it. Do not preserve a suspicion to
justify an adversarial pass, and do not suppress a later discovery to preserve a phase
boundary. Stop expanding when remaining questions cannot change correctness,
completeness, preservation, feasibility or the adequacy of planned proof.

An unresolved consequential premise is an **open evidence obligation**, not a confirmed
defect and not clean clearance. Name the missing fact, why the verdict depends on it,
and the next discriminating check. Inability to finish that check does not turn the
concern into either a refutation or an established failure.

This is plan review. Verify existing capabilities and premises now; future implementation
results need not exist. Planned proof must be grounded and capable of observing the
required behavior. Do not demand that an unimplemented correction already passes its
regression test, or claim planned checks were executed. Required behavior, ownership,
ordering and mechanism choices belong in the design; ordinary implementation details
remain the implementer's choice when they cannot change the guarantee.

## Decide and return useful amendments

Read the kit's [review contract](../_shared/review-contract.md) before deciding; it
binds this review: its admission test, four-condition materiality gate, never-report
list, two promotions, scope fidelity, assumed-contract findings, possibly-intentional
conditions reported as observations, and opportunities that are never findings. Apply
it; do not restate it. Four fix-plan readings of that contract:
- an owed execution path includes an input the changed code's contract reaches whether
  or not a current caller sends it;
- a missing contract choice is material when different answers change the owed result
  or required preservation—frame it as an authority decision, not a defect;
- a pre-existing defect that leaving unresolved would keep the owed repair, its
  dependencies or required preservation wrong is a finding at its consequence's
  severity; only a condition whose intent is genuinely unclear is an observation —
  premise check requested;
- for an inline fix plan, the traceability matrix that scope fidelity requires is the
  plan's disposition of each original finding.

Report High (blocking) and Medium (contract-tightening) findings only.

Preserve sound choices. Prefer a missing case, targeted prerequisite, guard, sequencing
correction or proof over replacing the design. When the chosen owner is right but has
a relevant defect, explain the necessary repair there. Recommend another mechanism only
when repository evidence establishes a material advantage. Each finding gives the
smallest justified amendment or, if the answer is not established, the next evidence-
producing step. Do not write a replacement plan or manufacture a solution for an
unresolved product decision.

Return exactly one native verdict:

- **Good as is:** the plan supports the owed repair and preservation with feasible,
  adequate planned proof; no material amendment or unresolved evidence obligation remains.
- **Good with targeted amendments:** the direction is sound but bounded corrections,
  prerequisites or evidence are needed. This is not clearance for the amended plan.
- **Needs focused rethink:** one bounded part needs a different diagnosis or mechanism,
  or a material unknown prevents establishing its feasibility.
- **Needs material revision before implementation:** the central diagnosis or approach
  cannot presently support the owed outcome; targeted amendments are insufficient.

Severity follows the supported consequence, not the strength of the adversarial wording.
High findings must be settled before implementation; Medium findings are material issues
normally resolvable with targeted amendments. Do not inflate severity to obtain attention.

## Response

Lead with the verdict and a concise reason. Then, only when present:

- **Material findings**, ordered by severity: the concrete problem, source/contract
  evidence (file and symbol, plus line when useful), the failing conditions and impact,
  and the smallest useful amendment. Mark each claim verified (cited), inferred or
  proposed, so the designer reuses the first, tests the second and adjudicates the third.
- **Material open questions or proof gaps:** the unresolved proposition, why it matters
  to clearance, and the next check or authority decision needed. Do not duplicate a
  finding here.
- **Observations — premise check requested:** conditions whose intent is genuinely
  unclear, each with the premise the designer must confirm. Never use this for a
  related defect.
- **Opportunities:** at most three, under the contract's opportunity rules; never a
  finding and never a condition of clearance.

Close with one brief **Coverage and limits** line identifying the plan/revision assessed,
the relevant repository surfaces actually traced and material checks not performed.
Do not imply an implemented fix was verified by reviewing its plan.

Omit rejected attacks, attacks that did not survive, attack counts, activity logs and
empty sections. A clean review may be only the verdict, its reason, and coverage. Never
hide a material unknown to keep the response short. Re-review the complete current plan
fresh when invoked again; the caller decides whether another red pass is appropriate.

**FA review copies only.** Give the native verdict above. For each material finding
also give its severity (High/blocking or Medium/contract-tightening), the affected
area (named seam, slice or territory), and the evidence-supported `verdict-class`
under “Routable verdicts” in the [review contract](../_shared/review-contract.md).
For a material open question, identify its area, mark it `needs-investigation` and
state the next check. Keep it in the open questions section. After Coverage and
limits, end with the overall `verdict-class`, the highest class present. A clean
review ends in `good-as-is`; an optional opportunity carries no routing class.

## Entry traps

- **The plan reads clean** → establish the failure and challenge the repair anyway,
  then say `Good as is` and stop. Padding a clean plan is the failure this skill exists
  to prevent.
- **Only a plan path arrived** → ground in the repository it names; never review a plan
  apart from the code it describes. If the assignment is missing, report what that
  prevents you from establishing.
- **A reused component is defective** → affirm the choice when the owner is right and
  require the repair there as a plan step; reject the owner only on evidence.
- **A concern will not settle within budget** → return it as an open evidence
  obligation with its next check; never as a finding, and never dropped.
- **You want to dispatch help** → you cannot; read the code yourself.
- **Re-dispatched after amendments** → review the current plan fresh; earlier findings
  are claims to verify, not truths to reconfirm.
- **An inline or ordinary file review** → return the native report. Only the marked
  review copy selects the extra routing fields. FA's opening pass uses vet4-redteam.

---
Version: 0.1.3 · lifecycle: candidate · target: bug-fix plan review, read-only leaf ·
model-stamp: caller-selected independent reviewer (Opus under the Fable mounting, Sol
under Astra) · last_verified: 2026-11-24 (standalone review-copy and inline smoke cases) ·
review_by: first behavioral pilot, a review-contract change, or a change to
fix-fully-direct-astra's Scope, Case or closed-set rules · changes: 0.1.3 (2026-11-24)
adds FA routing fields for rendered review copies · 0.1.2 (2026-09-28)
makes reading the review contract an explicit step; adds two fix-plan readings: a
related pre-existing defect is a finding, not an observation, and the traceability
matrix is the plan's per-finding dispositions; gives observations and opportunities a
response slot; adds FPR-09 · 0.1.1 (2026-09-28)
binds the shared review contract instead of restating its gate, names triggers and
neighbors in the description, adds entry traps and per-finding verified/inferred/
proposed status, becomes `kind: dispatch`, and is wired as the plan gate of
fix-fully-direct-astra 2.3.0 · 0.1.0 (2026-09-28) initial candidate.
Maintainer-only [evaluation cases](fixtures/cases.md) are not inputs to normal reviews.
