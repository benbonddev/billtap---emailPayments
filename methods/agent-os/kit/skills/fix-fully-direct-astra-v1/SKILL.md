---
name: fix-fully-direct-astra
description: >-
  Resolve review findings in five stages: investigate, design an inline fix plan,
  review it with plan-review-ultimate (up to eight cycles), implement, then review
  code and remediate. Astra owns the repair; fresh Sol agents review the plan and
  code. No file-based planning workspace or fixed file-count or severity ceiling.
  Use for "fix fully direct astra" and direct findings remediation.
  For the design-and-slice workflow use fix-fully-astra; for
  review only use review; for design only use design-fix-plan-next; for an
  existing slice plan use implement-slices-astra.
user-invocable: true
kind: instructions
---

# Fix Fully Direct Astra

Resolve the actual defects and preserve dependent behavior. These requirements are
a minimum standard, not a ceiling on investigation; choose the depth and tools the
evidence warrants. "Direct" reduces process overhead, never the standard of proof.

Move through **1. investigate / research → 2. design fix plan → 3. plan-review-ultimate
→ 4. implement → 5. code review and remediation**. Every behavior-changing repair
needs Stage 3 clearance before implementation, including a one-line local fix.
Research, source snapshots and failing reproduction tests may precede clearance;
production behavior changes may not. A disproven premise sends work back to the
appropriate earlier stage; returning never resets either review budget. Stage 3
allows up to **8 plan-review cycles**; Stage 5 retains **17 code-review cycles**.

**Organize the repair around the contracts that govern it.** Let the reported failure
locate the investigation, but let the evidenced mechanism determine its boundaries. A
correction touches guarantees in three directions, and each is established from code
you have read, never presumed:

- **The guarantee it restores** — what makes the affected behavior correct, the
  invariant and the owner that supplies it, and whether the correction establishes it
  on every path that can violate it, not only the one the report exercised. State
  the observable guarantee before choosing a mechanism and carry it through the
  plan, implementation and completion. Revise it only for an evidenced correction
  of the requirement or a user scope change, with dependent clearance reconsidered
  through Stages 1–3; never narrow it to fit the chosen patch or dismiss a finding.
- **The guarantees it relies on** — what the correction needs the rest of the system
  to supply, and where each is actually supplied.
- **The guarantees others rely on** — what callers, consumers, stored data and
  governing checks depend on from the surface it changes, and whether each still
  receives it.

Locality requires evidence in all three directions; neither a small diff nor a
narrow finding establishes it.

This is a standalone, inline workflow. Keep the current stage, original assignment,
finding dispositions, current plan revision, reviewed revision, open obligations,
verification, and separate review counts in compact conversation state. Plans and
raw review responses travel in messages. No design workspace, plan file, review-cycle
file, approval record or mandatory slice is required. Source baselines and executable
tests remain ordinary files; an existing caller checkpoint may be used when required.
On resume or compaction, preserve this current state and revalidate any clearance
whose proposal or supporting facts changed. Honor actual mounted gates and scope.

**Keep the repair basis current in conversation state.** Record each material result
with the diagnosis, assumptions, closed conclusions, proposed repair and verification
it affects. Investigate uncertainty that could change those decisions using the
smallest complete source read, reproduction, experiment or bounded delegation. Name
the question before delegating. Do not manufacture alternative explanations once the
mechanism is established. Update the basis before dependent work continues;
confidence and a passing local test never establish a contract.

## Intake and ownership

Accept findings or a scoped bug report with the repository and caller constraints.
Resolve context from the session and checkout; ask only when ambiguity blocks progress.
An end-to-end fix request authorizes ordinary in-scope implementation.

Astra (`gpt-6-astra`, at the session reasoning setting) owns investigation, design,
implementation and adjudication. Validate inline by default; use optional Luna
(`gpt-5.6-luna` / `max`) for bounded evidence work when useful. Read load-bearing code
and consumers firsthand even when a scout helped. A fresh Sol (`gpt-5.6-sol` / `high`)
may investigate difficult or disputed claims separately from the reviewer. State any
different main model honestly; this skill does not switch the host's active model.

Read applicable repository instructions and relevant existing context. Preserve
unrelated work and capture enough pre-edit state to distinguish this task's edits
from existing changes. Maintain the full task change inventory, including tests,
docs, new files, deletions, and renames. Leave work uncommitted unless a direct
interactive grant authorizes Git integration under
[Interactive Git Grants](../../guardrails/INTERACTIVE-GIT-GRANTS.md); subagents
remain read-only and receive no Git integration authority.

## Stage 1 — Investigate / research

- **Establish what is actually wrong.** Check each claim against the current code,
  intended behavior, and a concrete execution path or reproduction. Where a
  reproduction is cheap, write it first as a failing test on the unedited tree: it
  is the confirmation evidence, the pre-edit baseline, and the regression test in
  one artifact. Separate the reported symptom, proposed cause, proposed fix, and
  actual impact. Reports are claims, not units of implementation: consolidate findings
  that share an evidenced cause, split a finding that contains independently evidenced
  problems, and keep every original claim's disposition linked to the problems it
  establishes. Refuting a proposed explanation never closes a real, still-unexplained
  symptom — it stays open with its next discriminating check. Every confirmed problem
  carries an explanation that discriminates: what goes wrong under which conditions ·
  the basis for what should happen · why this mechanism explains it · what the repair
  must change and preserve; when two credible explanations would require different
  repairs, the next investigation distinguishes them. Record a
  concise disposition with file:line or command evidence: confirmed as reported;
  confirmed in a different form (narrower, broader, or different cause); refuted;
  intentional; already fixed; or inconclusive. Intentional behavior needs intent
  evidence. Missing tests or an unsuccessful search alone do not refute a claim.
  A disposition that closes a claim without a change — refuted, intentional, already
  fixed — names the premise it rests on, so a discovery that later falsifies that
  premise finds the disposition and reopens it.
  Do not implement a suggested fix merely because the underlying symptom is real.
- **Understand the repair at its boundaries.** Identify the owning invariant and
  read the real consumers of any surface the fix could change. Before choosing where
  the correction lives, enumerate the paths that can violate the invariant — every
  writer, producer or entry point, not only the one the report exercised. A guard at
  a supposed sole owner is justified by reading that it is the sole owner; a
  correction that closes one violating path of several has not established the
  guarantee. When the correction
  adds or moves a reusable piece, establish which layer owns the invariant and the
  audited dependency direction before placing it — sharing an implementation is not
  a placement decision — and run that layer's boundary suite. Trace enough of
  the upstream inputs and downstream behavior to establish the blast radius,
  including indirect or structural consumers when relevant. Check preservation
  of such contracts as absence/error semantics, persisted shapes, ordering, or
  financial meaning when the proposed change touches them. Start the trace from
  the changed surface's identifiers across the whole tree, then read each site; a
  symbol search or a passing local test alone does not establish consumer
  compatibility. When the correction changes a classifier, selector or repair rule over
  persisted identities, enumerate every reachable shape that can affect the claimed
  invariant — root records, derived or materialized instances, forward pointers,
  reverse claimants, malformed-but-reachable and surviving historical shapes — and
  read, reject or exclude each with evidence; a selector may legitimately exclude a
  population, never be narrower than the invariant by accident.
  Challenge the proposed correction, not only the reported defect: what does it
  newly require or assume, and what previously valid behavior could that
  invalidate? Trace plausible consequences through real consumers.
- **Check semantic scope and decision coverage.** Derive the required behavior from
  the assignment and authoritative contracts before accepting the existing branch
  structure. Trace fields used for identity, equality, frontiers or classification to
  their producers and establish their scope (global, account, subject, occurrence).
  A freshness watermark is not semantic identity merely because it shares a type;
  inspect digest inputs too. Select checks where a relevant change must affect the
  result and unrelated activity must not. For selectors and progression, account for
  admissible alternatives, ordering, terminal states, unchanged early returns, and
  downstream fallbacks or competing classifications. A single function owner does
  not prove every return path satisfies its guarantee. Exercise the applicable
  distinctions at the final consumer; do not manufacture irrelevant matrix cases.
- **For validation or admission repairs, establish what each claim must prove.**
  Trace the affected consumer's assertions, including supporting facts, evidence and
  status claims, to their authoritative sources. For each, establish the comparison
  the contract requires: exact value, ordered sequence, deduplicated set, permitted
  subset or derivation. Internal consistency is not agreement with authority; a
  subset cannot attest to a complete population. A status that certifies successful
  evaluation requires its qualifying evaluation evidence, not just a matching model
  or enum. If the boundary lacks the expected facts, supplying or deriving them is
  a design obligation; accessible fields do not define the guarantee's limits.
- **Durable evidence and recovery.** Read [the recovery guidance](references/recovery.md)
  during research when the repair relies on fallible dependencies, changes error
  handling, depends on durable evidence, retries or cleanup protection, introduces a
  readiness guard, blocks/disables an action, or changes what a consumer may do under
  a failed or pending dependency. Include
  lifecycle changes that hide retained evidence. Carry the applicable obligations
  into the plan and proof.

Only actionable, supported defects become fixes. If every claim is refuted,
intentional, or already resolved, report the evidence and finish without edits or
a manufactured plan or code review. An unresolved material claim remains explicit;
inconclusive is neither refuted nor fixed and keeps the result incomplete or in
need of a decision.

## Stage 2 — Design fix plan

Astra designs the correction inline. Keep one current proposal, scaled to the repair,
containing:

- The verified problems, each original finding's disposition, and the intended
  observable behavior, including necessary preservation and scope boundaries.
- The selected mechanism, changed surfaces, owning layers and dependency direction;
  which violating paths it closes and which consumers need adaptation.
- The guarantees it restores, relies on, and must preserve for consumers, with source
  evidence. Distinguish verified existing guarantees from guarantees the repair will
  introduce and material questions still needing investigation.
- Acceptance checks tied to those obligations: concrete triggers and expected
  consumer outputs, including applicable counterexamples from Stage 1, plus the
  governing repository checks. For admission repairs, distinguish valid inputs that
  must survive from invalid claims that must be rejected. Expected behavior comes
  from the contract, not from the proposed algorithm's branches.

Prefer the smallest coherent correction. Include necessary dependency and consumer
repairs; separate unrelated improvements and genuine product choices. A missing
guarantee needs an evidenced owner, a proposed mechanism and a proof; never label it
already supplied. Resolve load-bearing technical uncertainty in Stage 1 before relying
on it. This proposal is the plan, not a separate design document or implementation
handoff to another fixer.

## Stage 3 — Plan-review-ultimate, up to 8 cycles

Read the kit's [plan-review-ultimate](../plan-review-ultimate/SKILL.md). Dispatch a
fresh Sol/high subagent using its **inline delegated invocation** and the shared
[inline plan handoff](../_shared/reviewer-handoff.md#inline-plan-review-message).
The payload contains the repository, original assignment with applicable user
clarifications, and the complete current plan. Include original findings as claims,
not established facts. No prior reviews, parent confidence, research narrative or
instructions coaching the reviewer toward suspected findings. The review skill owns
independent grounding, method and native verdict; do not replace it with a custom
approval rubric. It returns its review in a message without writing workflow files
or spawning agents. Native dispatch, waiting and the evidence standards for finding
adjudication in Stage 5 apply to both review stages; correction routes remain
stage-specific.

After every review, adjudicate each finding against the code. Investigate unsupported
premises in Stage 1; revise the plan in Stage 2; send the complete revised plan to a
fresh reviewer. Record the raw response and its reviewed revision separately from
your dispositions. A repeat of the same missing guarantee calls for a different
investigation method, not another wording change and review.

**Count at most 8 substantive plan reviews across the entire run**, including reviews
after returning from implementation or code review. Failed dispatches do not count;
resume, regrouping, a redesigned plan or a new stage does not reset the count. Stop
early when the current revision has a `Good as is` verdict and no material finding or
verification obligation remains unresolved at design time. `Good with targeted
amendments` requires adjudication and, when amended, a fresh review before clearance;
`Needs focused rethink` and `Needs material revision before implementation` return to
investigation/design. Optional opportunities never require adoption. A disputed
material refutation follows the independent-investigation rule below; it is not
permission to treat an adverse verdict as clearance.

At the limit, an unclear or subsequently invalidated plan stays incomplete; do not
begin or resume dependent implementation, or spend code-review cycles as replacement
plan reviews. A clean eighth review may clear that exact revision. This gate replaces
the former conditional approach check; do not add it as a sixth stage or skip it for
local changes. Clearance authorizes the next stage within the user's existing scope,
not another request for user approval.

## Stage 4 — Implement

Implement the reviewed plan. Carry its acceptance obligations, including those found
by the plan reviewer, into execution and match each to observed evidence before
completion. Ordinary implementation details within the reviewed mechanism do not
need plan re-review. A changed diagnosis, ownership, dependency guarantee, semantic
policy or material preservation/proof obligation invalidates plan clearance: stop
dependent edits, return through Stages 1–3, and retain both review counts.

Implement the correction end to end, including affected consumers. Add or adjust
regression coverage when it provides meaningful protection; prove the reported
failure and preservation of relevant neighboring behavior. **For every changed
surface, enumerate the checks that govern it** from the repository's own map —
callers' suites, architecture and dependency-boundary suites, inventory and
governance suites, required repository checks — and run them, distinguishing known
baseline failures from new ones. Tests around the behavior you changed never close a
surface by themselves; an unchanged type-error count is no evidence about a
runtime requirement; a passing count is not a coverage claim. Do not weaken tests to
make the fix pass.

Proof is discriminating, and three outcomes stay distinct. A **defect regression**
exposes the incorrect behavior on an identified defect-bearing version and
establishes the intended behavior on the corrected candidate — the saved pre-task
implementation for an original defect, the retained faulty candidate for a defect
introduced during the repair (the pre-task copy is never overwritten to manufacture a
before/after, and the original regression stays in force after the introduced one is
corrected); the behavioral assertion fails before and passes after, and setup
failures do not count. A **preservation check**
establishes behavior that must remain valid and may pass both versions. An
**execution limitation** states why a comparison could not be run and what
alternative observable evidence supports the conclusion; it never converts an
unexecuted test or a passing neighboring suite into proof. Expected results come from
the applicable requirement or contract, never from the proposed implementation; a
changed fixture needs an explanation grounded in intended behavior, not "the new code
does something else". On a dirty tree the baseline is the saved pre-task
implementation including applicable pre-existing changes, not automatically `HEAD`.

Choose realistic counterexamples and focused checks that could falsify the
correction, not only confirm its intended path. For admission repairs, keep the main
result correct while corrupting relevant supporting facts, dropping required evidence
or asserting an unearned status. Follow those inputs through the final admission or
publication boundary; test intermediate rejection where that is also a contract.
Valid-input preservation does not prove invalid-input rejection. Establish both the
repair and preservation obligations at the consumer's output.
**Every material preservation claim states the trigger you exercised and
the final consumer output you observed**; a claim without both is open, whatever the
suite says. "Archived history preserved" needs report-level output; "recovery
preserved" needs a reachable mechanism exercised end to end; "blocking works" and
"form fields retained" answer narrower questions and never close either. A clean
review cannot supply this evidence afterwards — it arrives before completion, or
completion is not claimed. Keep the expected behavior, evidence, and material
limitations in existing session notes; no additional process artifact is required.

**A falsified assumption reopens everything that leaned on it.** When evidence changes
the diagnosis or undermines an assumption, stop extending that approach and identify
what relied on it, wherever it lives and not only in the files the finding named:
recorded dispositions — refutations and "already compatible" determinations first,
because nothing else will reopen them — preservation claims, the decisions that rested
on it (the selected correction, its placement, the checks chosen to close it),
dependent obligations, and **all task-owned changes, including tests and supporting
code**. Re-decide each conclusion against the corrected understanding; preserve changes
whose justification still holds; remove or redesign those whose basis no longer holds.
A symptom that survives its fix, or reappears at another site, is evidence against the
explanation, not a reason to extend the patch. Protect pre-existing and unrelated work;
never use a blanket reset as a substitute for identifying this task's changes.

What the evidence establishes selects the next action:

- **Cause and boundary still valid, one bounded defect** → correct it and verify the
  affected obligations.
- **A new writer, consumer or lifecycle path** → establish its effect on the invariant,
  the selected mechanism and the preservation proof. Preserve the approach when its
  support still holds; extend verification or make the bounded correction when that is
  sufficient; redesign the affected boundary only when the evidence requires it.
  "Already compatible" is established, never presumed.
- **The selected approach rests on a false premise** → replace it and prune its
  task-owned consequences.
- **The claim closes and the candidate stays valid** → record the disposition without
  manufacturing an edit.
- **A material proposition stays unresolved** → perform the discriminating check or
  park the dependent work honestly.

Keep every original and
follow-up finding accounted for. Investigate technical uncertainty directly; when the
correct repair is categorically different from the suggested one, take it and raise
the proof burden — name the strongest counterexample and expect the reviewer to find
the site without being told. Escalate to the fix-fully-astra design route only when
the work needs an authorization, coordination, durable handoff or verification
mechanism a direct run cannot provide — never merely because the repair is large or
intellectually difficult; carry the evidence already gathered. A genuine product or
authority fork needs a concrete decision from the user; continue independent work.

Separate a finding's provenance from its effect on completion. An issue that
pre-existed the task can still defeat the original observable guarantee, a dependency
the repair relies on, or required preservation. Before deferring it, establish with
evidence that none of those obligations depends on resolving it. A bounded independent
investigation of disputed scope must address that relationship, not merely whether
the defect existed before the patch. Report or route genuinely unrelated debt to the
resolved AOS project's existing backlog; unfinished required work cannot be relabeled
as backlog or excluded by narrowing the guarantee. The finding's suggested fix is a
means; the obligation is the defect gone and dependent behavior preserved. When the
correct repair requires improving the substrate — extracting a boundary, adding a
missing guarantee, generalizing an owner — establish necessity against that obligation
with evidence, then feasibility, cost, risk and boundary, and do it within the
authorized scope with its own proof; a necessary tradeoff is stated honestly, never
disguised as free. A discretionary improvement needs a material benefit that justifies
its cost and disruption; an unrelated improvement goes to the backlog. A material
improvement opportunity raised by a reviewer is not a defect and never blocks an
otherwise complete repair; adopting one is a normal code change with normal
verification and a fresh review.

### Recovery proof obligations

For repairs meeting the Stage 1 triggers, complete the applicable
[recovery proof obligations](references/recovery.md) before code review. Unresolved
material recovery paths block completion; a clean review cannot replace their proof.

### Self-verification checkpoint

Before requesting independent code review, answer these questions in the existing
session notes. Each answer needs brief evidence; "checked" alone does not count.

1. **Which guarantees does the repair touch, in each direction?** The guarantee it
   restores, its owner, and how every path that can violate it is closed; each
   guarantee it relies on and where you read it supplied; each consumer of the
   surface it changed and the read or check showing it still receives what it relied
   on. A direction answered "none" states what was searched.
2. **What can my fix bypass or reclassify?** Identify affected downstream checks,
   error precedence, and absence/readiness semantics. What evidence shows their
   required behavior is preserved?
3. **What could disprove my fix?** Name the strongest realistic counterexample
   examined and its observed result.
4. **What surprised me during investigation or testing?** Include failed probes
   and fixtures subsequently changed or discarded. Give each an evidenced
   disposition; changing the fixture does not close the observation. For each
   surprise that falsified an assumption, name the recorded conclusions that leaned
   on it and how each was re-decided.
5. **Can partial failure look like complete success?** Where applicable, trace
   failed or dropped inputs through to the final monetary output and readiness
   claim. For each preservation claim, which trigger did you exercise and which
   consumer output did you observe?
6. **Which existing tests protect neighboring behavior?** Identify and run
   relevant tests beyond those authored for this fix. Explain any material
   coverage limitation.
7. **What remains unresolved?** Account for every original finding and newly
   discovered issue. Distinguish fixed, disproven, explicitly deferred, and
   unresolved items; justify exclusions against the original guarantee, dependencies
   and preservation obligations, separately from when the issue was introduced.

Resolve material evidence gaps before requesting review. Before declaring
completion, revisit these answers against the final candidate and review
results. A clean review does not replace this checkpoint.

## Stage 5 — Code review and remediate findings

Once the candidate is stable, dispatch a **fresh Sol/high subagent** with the
Codex `/review` skill; longer verification may run concurrently. Concurrent
verification grants no completion until its results are resolved: a failed check is
adjudicated against the candidate and its obligations; the review's observations stay
as claims to verify; its *clearance* is invalidated when the candidate changes or a
newly established fact invalidates the review's basis; a proven-unrelated failure does
not require repeating an unchanged review, and an unexplained flaky failure is never
"unrelated". Resolve and read the kit's Codex
[review](../review/SKILL.md) and use that skill's real absolute path in the reviewer
handoff. The kit review skill owns review method and output. Resolve kit-relative
references from this skill's real directory when installed through a symlink.

Use [the minimal reviewer handoff](../_shared/reviewer-handoff.md): one invocation
line for the selected skill, then one physical line per changed implementation
file containing its absolute path and a brief reason it changed. Omit tests/docs
from the supplied list. That is the complete reviewer message: the `Use` line and
the implementation-file lines only. Do not append a diff base, snapshot path, ruling,
finding, decision, test result, focus area, or any other metadata or coaching. Keep
candidate provenance, baselines, rulings, and stability checks with the parent; the
review skill owns its diff discovery and review boundaries.

For both review stages, use native Codex subagents, not user-owned tasks. With
`collaboration.spawn_agent`,
set `model: "gpt-5.6-sol"`, `reasoning_effort: "high"`, and `fork_turns: "none"`;
give only that stage's minimal handoff. Use a fresh code reviewer, separate from
plan reviewers and investigators. The review skill owns its review boundaries.
For optional Luna evidence use `gpt-5.6-luna`, `max`, and the same fresh-context
boundary. Evidence agents receive only their bounded question and needed context.
Children do not delegate further.

Wait for required results: allow up to 10 cumulative minutes per dispatch unless
the runtime/caller supplies another limit, in waits of at most 60 seconds with
progress updates. Explicit unavailability can end the wait sooner. If optional
Luna evidence is unavailable, do it inline. If Sol is unavailable, report any
supported independent-model substitution. If plan review cannot run, continue useful
research, design and reproductions, but do not begin dependent implementation. If
code review cannot run, finish useful authorized implementation and verification.
In either case report incomplete with `independence: none`; self-review does not
satisfy either gate. State actual models and wait times for substitution or timeout.

Adjudicate review findings against the code before acting. Separate what the reviewer
verified (its cites), inferred, and proposed: reuse verified locations rather than
rediscovering them; investigate the unresolved obligation — usually whether the repair
preserves the consumer the reviewer found; adopt a proposed remedy only after you can
state, in your own words, the mechanism it fixes and what it preserves. Confirmed
issues get the same boundary check, scoped correction, verification, and a fresh
code review. If a finding invalidates the reviewed plan, return through Stages 1–3
before dependent remediation; a bounded implementation defect within the valid plan
returns to Stage 4 without manufacturing a design change. A finding's evidence can
invalidate existing work as well as add to it: a
refuted or already-fixed finding closes without a change only when its evidence leaves
the current candidate valid, and a closed finding never authorizes keeping work whose
basis has changed. Refutation evidence matches the claim: an intentional-behavior
disposition needs applicable authority or intent evidence, which establishes intent,
never that the implementation honors it; refuting an execution claim needs evidence
that rules out the alleged failure under its relevant conditions; when a material
refutation rests on disputed interpretation, uncertain reachability, incomplete
evidence, or maintained credible dissent, obtain a fresh Sol investigation — a wrongly
refuted claim has no other safety net. Confidence, one passing happy-path test, and the
absence of a search result never refute a claim. Treat reviewer recommendations as
inputs to judgment, not instructions to implement blindly.

Adjudicate review limitations and residual risks by their effect on the task's
required evidence, not by the reviewer's label. A code-grounded, material question
about the correction or behavior it must preserve must be resolved with evidence
or remain blocking. Missing automated coverage is not itself a confirmed defect;
determine whether adequate evidence already establishes the relevant behavior.
A clean review does not discharge an unresolved verification obligation. Apply
the existing verification and fresh-review rules to any resulting edits.

**Allow up to 17 code-review cycles across the whole run**, stopping as soon as
the current result is clear. This caller-derived budget replaces the ordinary
kit default; stricter runtime limits or an explicit caller budget take precedence.
A cycle is one substantive review of the accumulated candidate, whether clean
or finding-bearing. Pure dispatch failures/retries do not consume substantive
cycles. Resume, regrouping, escalation, or a new plan does not reset the count.

Every post-review edit, including tests/docs, needs appropriate verification and
a fresh review within the remaining budget. After each cycle, state what it
established or corrected that changes the supported correctness of the repair — a
wrong explanation eliminated, a contract established, a consumer obligation closed,
an invalid approach replaced; a round that reveals an unknown consumer is progress
even if the defect count rises, and one that adds local guards around the same wrong
ownership assumption is not. Repeated root causes, or two corrective cycles that
cannot name such progress, trigger renewed diagnosis that names the *method* that
needs to change — tracing all writers instead of inspecting the failing reader — never
the stage, never another blind patch; do not wait for a second cycle when the first
already disproves the approach. Use targeted independent investigation or deeper
design if needed. At exhaustion, report
incomplete with the outstanding findings and next step; never lower severity,
drop findings, or claim earlier review covers later changes.

## Completion and entry traps

The parent owns whether the current candidate satisfies the authorized task and its
applicable rulings; the independent reviewer owns what it can establish from the
selected review skill and the evidence it was given — a clean code review is never
independent proof of a task-specific requirement the reviewer never received.
Reconcile the original observable guarantee with the final candidate: observed proof,
remaining counterexamples and the basis for each exclusion. A passing narrow regression
cannot close a still-false required guarantee. Complete when the implemented plan
retains Stage 3 clearance, its acceptance obligations have observed proof, all findings
have evidenced dispositions, all in-scope defects are resolved, required verification
passes (or failures are proven unrelated), material questions about the correction
and preservation are resolved, and the current accumulated changes have independent
review with no unresolved actionable findings. No-change runs need neither review
gate. Keep reporting compact: a YAML status block (`status: complete | incomplete | needs-decision`,
`independence: independent | none`, `plan_review_cycles: N`, `review_cycles: N`
where `review_cycles` counts code reviews only), followed by dispositions,
verification — per changed surface, how its consumers were enumerated and which were
read, and the governing checks run with their results; `complete` is not claimable
while any changed surface's consumers or checks are unlisted —
material residual uncertainty, and one line per changed file explaining what and
why. Report the review-skill path and any model fallback.

- Review-only, design-only, and existing slice-plan requests belong to their
  neighboring skills; an explicit direct-fix request uses this workflow.
- A pre-approved fix suggestion still needs validation against current consumers.
- Omitting tests/docs from reviewer orientation never excludes them from review.
- A design-only mount or pending formal implementation gate is not bypassed by
  the word "direct". Do not invent such gates for an ordinary interactive fix.
- Direct fixes have no file-count or severity ceiling. Evidence and verification
  establish adequacy; broader reliability must be earned through actual use.

Maintainer validation: [fixtures/traps.md](fixtures/traps.md). Keep these cases
out of normal fix runs; use them when changing or evaluating this skill.

---
version: 0.3.1 · target: personal · model-stamp: gpt-6-astra (main),
gpt-5.6-luna/max (optional evidence), gpt-5.6-sol/high (review/investigation) ·
last_verified: 2026-09-22 · review_by: next dependency-changing remediation ·
changes: [maintainer changelog](references/changelog.md); not required in fix runs.
