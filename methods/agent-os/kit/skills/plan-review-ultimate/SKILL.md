---
name: plan-review-ultimate
description: >-
  Review implementation, remediation, migration or architecture plans against the
  repository, preserving sound choices and returning material findings with practical
  amendments. Accepts file-based plans and inline delegated proposals; "Good as is"
  is a valid result. Use for /plan-review-ultimate, design-core review cycles, and
  direct-fix plan review. Never implements the plan. For adversarial sweeps use
  vet4-redteam; for approach selection before a plan exists use vet2-gate; for code
  diffs use review.
user-invocable: true
kind: dispatch
---

# Plan Review Ultimate

## Review request and execution

A request arrives in one of two forms. An engine stage request (`review-request-v1`)
names this skill, its target and the result destination. An in-session request follows
[the minimal reviewer handoff](../_shared/reviewer-handoff.md): one line naming this
skill and the plan or design artifact, or the inline-plan message carrying the
repository, the original assignment and the complete current plan. Requirements and
decisions belong in that artifact or plan. Read `_shared/review-contract.md` yourself;
the caller supplies no second rubric.

A fresh delegated or engine-launched session is already the independent review lane.
Apply the full method below directly, with no nested reviewer. Return the native review
to the caller, who saves it verbatim, or write it to the destination an engine request
allocates. Do not write verdict
JSON or append routing tokens; the engine/caller interprets the native verdict separately.
Opening and confirmation use the same fresh semantic review of the current
candidate; no prior findings or author dispositions are needed.

Under `review-request-v1` or `aos-stage-context-v1`, the released sibling access
contract and runtime grants remain binding. Source is read-only, result writes are
confined to the allocated destination, and execution completion is reported through
the runtime's outcome protocol. Required evidence or capabilities unavailable in this
supported fresh-reviewer mode are blockers, never permission to weaken the method.

Standalone work in an existing author-adjacent session uses the independent lane
below. Never edit the candidate, change code, stage, commit, or implement a
recommendation. The plan is a hypothesis and its named scope a starting point; follow
causal paths beyond it without absorbing unrelated defects.

### Inline targets

An inline target is complete review input: do not ask for a plan file or write its
assignment or plan to disk. Read repository evidence directly and return the native
review through the requested Result. No workflow file, review-cycle artifact, nested
agent or additional approval is required. The caller owns adjudication, persistence
and loops.

First establish intended behavior from the assignment and repository contracts, then
assess the proposed mechanism. Independently verify the reported cause; preserved
branches and classifications are assumptions to check, not scope boundaries. Derive
material acceptance cases from those contracts, including relevant changes that must
affect the result, unrelated activity that must not, admissible alternatives the
selection could omit, and consumer handling of absence or fallback. Trace the producer
scope of identity/comparison fields and digest inputs when the plan relies on them;
type membership alone does not establish semantic scope.

Each original finding needs a disposition in the inline plan. Keep existing and
proposed guarantees distinct. Planned tests need not already pass, but their expected
output needs a contract basis. Report missing material proof as a concrete acceptance
obligation, not generic advice to add tests. Prior reviews and designer research
narratives are not review input; review each current proposal fresh.

### Rendered handoff targets

For a file stamped `handoff: aos-handoff-review-v1`, the rendered handoff is the
complete plan review input. Use its Assignment as the original scope and its
dispositions for scope fidelity. Verify the problems, proposed repairs and acceptance
against the repository. Stay within that handoff for plan and intake context, even
where it refers to the source design. Apply the routable-verdict format in
`_shared/review-contract.md` and return it to the caller.

## Core contract

- Earn the verdict from code, tests, `CLAUDE.md` + local conventions, and the relevant
  architecture or product docs.
- Understand and preserve the plan's goal, constraints, deliberate boundaries, and
  sound architectural choices.
- `Good as is` is a successful result. Never manufacture findings to justify the pass.
- Prefer strengthening the proposed direction over replacing it.
- Recommend redesign only when targeted amendments cannot make the direction safely
  achieve its intended outcome.
- Scale investigation and output to the plan's risk and reach.

## Materiality gate

The admission test, four-condition materiality gate, never-report list, the two
promotions, scope fidelity, the assumed-contract class-sweep, and the provisional
carve-out are defined once in **`_shared/review-contract.md`** and bind every dispatch
of this skill. Read the dependency from `_shared/` in every mode. Do not restate it;
apply it.

## The assistance ladder

Climb only as far as the evidence forces:

1. **Preserve** the approach when it is fundamentally sound.
2. **Add** a missing step, prerequisite, guard, sequencing rule, or proof.
3. **Repair** or harden the chosen dependency in place.
4. **Suggest** a bounded alternative when it is materially better.
5. **Escalate** to focused rethink or material revision only when smaller help cannot
   make the direction viable.

Every finding answers five questions: What remains sound here? · What verified problem
or tension affects it? · Keep, strengthen, bound, or replace? · What is the smallest
useful plan amendment? · What should the implementing developer do and verify?

Never stop at "this is wrong", "underspecified", or "needs consideration." Supply the
smallest safe amendment when it is established; otherwise the next evidence-producing
step that will determine it. A genuine product or architecture decision only the user
can make is framed as that choice.

## Dependency readiness

Readiness of the building blocks the plan *selects* is a first-class concern, not a
footnote. When the plan reuses an existing calculator, service, store, adapter, engine,
hook, or repository:

1. Is it the correct architectural owner / abstraction?
2. Is its **current** behavior correct under the conditions this plan will exercise?
3. Choice correct but component defective → **affirm the choice** and require a targeted
   repair, guard, or prerequisite as part of this plan.
4. Name the developer handoff and the proof needed before integration.
5. Keep unrelated weaknesses out of the plan — residual risk at most.

> Keep the calculator approach; it is the correct owner for this behavior. Its current
> handling of X produces Y under a condition the new flow will exercise. Add a plan step
> to repair that behavior in the calculator before integration, with regression coverage
> for Z.

Reject the selected component only when evidence shows it is the wrong owner, cannot
satisfy the needed invariant, or would need a repair disproportionate to a
better-fitting existing solution.

## Strategy

### 1. Intake and vision

Read the complete plan or design artifact — and the original ticket/findings batch when
supplied, because scope fidelity is a finding class. Identify repo root, applicable
instructions, affected feature area, intended outcome, non-negotiable constraints, and
deliberate deferrals. Ask for the plan only when it is missing or too vague to evaluate
responsibly — never invent one. Form a concise vision model **before** criticizing
implementation detail.

### 2. Scale the review (standalone only — fresh delegated reviews skip lanes)

One careful inline pass for a narrow plan in a simple module.

For a non-trivial, far-reaching, financial, security-sensitive, migration, or
architecture-heavy plan, run two read-only lanes where the runtime supports dispatch:

- **Mechanical lane** — exactly one fresh judge-tier dispatch of
  `plan-review-unified` on the current plan, with an allocated result destination.
  Use `_shared/reviewer-handoff.md`. No suspicions, rationale or checklist.
- **Lead lane (you)** — vision, materiality, helpful amendments, alternatives and
  final verdict. Evaluate the returned findings against this skill's own standards.

The leaf's named skill owns its method. Do not append a review prompt or recursively
invoke this coordinator. A bounded evidence query is a research task, not a review.

At most two evidence-tier recon dispatches, and only when a bounded fact search saves
meaningful time. Tier selection belongs to the installation's tier binding — never name
a vendor model in a dispatch. If a required independent reviewer is unavailable,
preserve your analysis and report that blocker; do not claim the independent review
completed.

### 3. Ground in the repository

- Read `CLAUDE.md`, local conventions, and module-level architecture / impact / gap /
  product docs before judging.
- `Grep` + `Glob` first for entry points, owners, callers, consumers, tests, types,
  persistence, APIs, and sibling implementations; `Read` the load-bearing files in full.
  `rg`, `git grep`, and `git log` via `Bash` for sweeps and history.
- Trace the execution and data flow the plan will actually use — including errors and
  observable side effects.
- Verify factual assumptions; search for full **and partial** duplication.
- Check ownership, layering, source-of-truth, lifecycle, and state boundaries.
- Bug fixes: independently confirm the root cause, then confirm the change fixes *that*
  without regressing dependent behavior. Never take the plan's diagnosis on faith.
- Honor repo-specific verification hooks when relevant and read-only.

Do not exhaustively inspect every adjacent surface. Expand only where the plan, the
code, or a credible failure chain gives you a reason.

### 4. Assess selected dependencies

For each load-bearing existing component: right owner? · relevant behavior correct
today? · does the plan rely on an invariant it does not provide? · does repair belong in
this work? · how does the developer prove readiness?

Reason with these classes — `Plan flaw` · `Dependency readiness` · `Omitted impact` ·
`Architecture tension` · `Better solution` · `Proof gap` — but do not force them into
the output when they add clutter.

### 5. Bounded alternative check

Suggest another solution only when its material benefit is clear, its mechanism
credible, it fits the repo's architecture and complexity budget, a validation path is
identifiable, and the benefit justifies disrupting the current plan. Prefer targeted
lifts over replacement. **At most three alternatives**, and never an unsolicited
replacement plan.

External research only when a current framework, standard, or specialist claim is
load-bearing and cannot be settled locally — official docs, specs, or primary sources
via web search where available, labeled separately from code-verified conclusions.

### 6. Synthesize and decide

Integrate the independent candidates without replaying the mechanical review.
Spot-check anything inferred, contradictory, off the causal path, or large enough to
force redesign. Apply the materiality gate and discard the noise. Convert what survives
into concrete assistance for the designer and the implementing developer. Render one
decisive verdict.

## Findings

Severity-ordered, two levels only:

- **High** — likely failure, unsafe behavior, fundamental tension, or something that
  must be addressed before implementation.
- **Medium** — a realistic material risk normally resolvable with a targeted amendment.

No Low, hygiene, or nitpick findings. A useful but unresolved assumption goes to
residual risk — never promoted to a finding on plausibility.

Each finding carries: **Evidence** (file and symbol first; `path/to/file.ts:line` when
reliable and useful) · **Status** (`Verified in code` / `Inferred` / `Externally
supported`) · **What remains sound** · **Impact** (the causal chain to a material
outcome) · **Helpful amendment** (smallest safe change to the plan) · **Developer
handoff** (action and proof, when useful).

Head each finding with the issue it names, not a review-process label.

## Verdict

Exactly one:

- `Good as is` — no material amendments needed.
- `Good with targeted amendments` — direction preserved; apply the listed assistance.
- `Needs focused rethink` — one bounded part deserves reconsideration; the overall
  vision stands.
- `Needs material revision before implementation` — the core direction cannot safely
  achieve the intended outcome through targeted amendments.

Reserve the escalated verdicts for genuine consequence. Never turn a short list of
helpful amendments into an artificial block.

## Output

State your overall conclusion plainly and explain it. A title, headings, emphasis,
and a reason on the verdict line are all fine; the outline below is a writing aid,
not a required wire format. Use only the sections that carry value; omit empty ones.

```markdown
## Verdict
[Decision and concise reason.]

## Vision and Architecture Read
[Goal, intended outcome, constraints, relevant components, boundaries.]

## Material Findings
[Severity-ordered, per the finding requirements.]

## Dependency Readiness
[Chosen components needing repair, guards, prerequisites, or proof.]

## Better-Solution Opportunities
[Only materially superior, repo-fitting alternatives. Max 3.]

## Final Plan Assistance
[Ordered Must / Should / Optional amendments and developer handoffs.]

## Proof and Coverage
[Tests or verification tied to material behaviors.]

## Open Decisions and Residual Risk
[Only unresolved material decisions or useful adjacent risk.]
```

If the plan is good, say so plainly and keep the response short.

## Evidence rules

- Cite repo files, symbols, tests, schemas, or docs for every critical claim, as
  `path/to/file.ts:line` so references are clickable.
- Line numbers are navigation aids, not a correctness ritual.
- Keep verified facts, inference, and external support visibly separate.
- Never claim a contract or invariant exists without finding its code, type, test,
  schema, or doc.
- Recommend the smallest plan change that addresses the material risk.
- Never turn the review into implementation or an unsolicited redesign.

## Entry traps

- **The plan reads clean** → say `Good as is` and stop. Padding a clean plan with
  invented concerns is the failure mode this skill exists to prevent.
- **A finding has no path forward** → it is not finished. Either supply the next move or
  frame it as the user's decision. Do not ship "needs consideration."
- **A dependency you'd reuse is buggy** → affirm the choice, require the repair as a
  plan step. Rejecting the right owner over a fixable defect is the expensive mistake.
- **Only a plan path arrived** → you still ground in the repo. Never review a plan
  divorced from the code it describes.
- **Re-dispatched after amendments** → review the CURRENT plan fresh. Prior findings are
  claims to verify, not truths to reconfirm.
- **The better idea is merely newer** → drop it. Fashion is not materiality.

---
version: 0.2.4 · model-stamp: caller-selected judge · last_verified: 2026-09-28 ·
review_by: next review-entry or method change · changes: 0.2.4 unifies artifact and
inline delegated reviews under review-request-v1 Skill/Target/Result · 0.2.3 inline delegated
input with original assignment, repository and current plan; response-only review,
independent contract grounding and no mandatory workflow files · 0.2.2 path forward may be the
next evidence-producing step, per review-contract v1.1 · 0.2.1 short delegated
artifact invocation returns the native review; caller owns persistence
