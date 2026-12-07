---
name: implement-slices-fable
user-invocable: true
kind: instructions
description: >
  End-to-end executor for a slice-structured implementation plan (numbered
  slices with per-slice files, tests, and ship criteria), tuned for Claude
  Fable 5 (Mythos-class) running as the main agent. Use when the user says
  "implement slices fable", invokes "/implement-slices-fable", or hands over
  a slice-structured plan while the main agent is Fable. The orchestrator
  (Fable) implements every slice itself in dependency order and holds the
  cross-slice through-line — contract ledger, deviation log, slice DAG — in
  working memory; plan validation and reconciliation run inline instead of in
  subagents. Reviews are skill-driven and blind: each slice passes a blind
  Opus reviewer running /review-with-risk, and the integrated whole must pass
  a blind Opus /review-deep-inline before Fable signs off. Every subagent
  dispatch is model-pinned so Fable tokens are never spent where a cheaper
  model suffices: mechanical recon fans out to parallel Haiku scouts
  (fable-scout), risky or inconclusive findings get an independent Sonnet
  trace (fable-investigator), and consultants dispatch with an explicit pin
  (Opus unless the caller names another). Leaves work uncommitted by default; a separate direct interactive Git grant may
  authorize task-scoped integration after the required review gates. Slice plans with UI or audit slices that must also be proven on device use
  /implement-slices-fable-walk. For flat, non-slice plans
  use /implement-fully-fable; for very large or loosely-coupled plans where
  one context cannot hold every slice, prefer /implement-slices-parallel.
  Keeps all state in working memory, or in files the caller names for it —
  produces no other planning artifacts.
---

# Implement Slices (Fable)

## Conducted-stage mode (binding override)

When the runtime supplies an `aos-stage-context-v1`, the sibling `STAGE-CONTRACT.json`
is binding and overrides every standalone instruction that would exceed it. Work only
in the linked worktree named by the context, using the granted file tools. Never commit,
stage, stash, reset, or run Git. When shell is unavailable, record the proving commands
and expected results in the work report instead of claiming they ran. Dispatch no
subagent. When the context grants the consult door, the independent reviews this skill calls for (each slice's, and
the terminal one) go through it; otherwise the playbook's later exit review is the independent gate. Record
in the work report, under "Not performed", every step of this skill the runtime could not
perform (per-slice reviews, scouts, the consultant); never report a skipped step as done.

The `default` preset implements the supplied design in full. On `remediate`, repair the
proof failures, code-review findings, or conformance gaps identified by `entered_from`;
other result files are already dealt with. Fix the cause, not only the instance.

What binds you here: Ben's requirements, meaning the ticket, his plain `Answer:` entries in
`answers/ANSWERS.md`, and product decisions he made. An answer marked not Ben's words
informs you and changes no goal. A technical decision an agent wrote into the design (a
rule, contract or invariant, even one marked locked) is a plan, not a requirement: change it
when the evidence shows it is wrong, and record the change and the evidence in
`implementation/DEVIATIONS.md`. In this mode a directional change is one that changes Ben's
requirements; changing an agent-made rule to meet the ticket better is a contract-changing
deviation, even when it changes what the user sees.
When `implementation/PATCH-FILES.md` is supplied, inspect the retained patch first and
continue what still holds rather than starting over.

Write only the reserved outputs beneath `out/`: `implementation/WORK-REPORT.md`, a
complete `implementation/CHANGE-SET.md`, and `implementation/DEVIATIONS.md`. The change
set inventories every application, test and documentation path in the patch; the engine
provides the exit reviewer its captured comparison target. The deviations file records
`design said / built / why / goals it touches / class`, plus how open design choices were
settled; write `none` when nothing deviated. A directional change, as defined above,
remains Ben's decision: finish blocked with the one required question. On remediation, rewrite all three outputs
to describe the complete current patch.

Run a bounded, evidence-first implementation loop driven by a **slice-structured plan** — a plan broken into independently shippable, independently testable vertical slices, each with its own files, tests, and ship criterion. Ground the plan's premises and shared contracts once, inline; then implement slice by slice in dependency order, **grounding each slice again in the moment before it is built**. Each slice gets its own blind Opus `/review-with-risk` gate before the next begins; once every slice lands, the integrated whole must pass a blind Opus `/review-deep-inline` before the work is signed off as complete.

You are a Mythos-class model, and the through-line across slices is exactly what you are good at holding. The Opus-era `/implement-slices` exported validation and reconciliation to subagents to protect the main agent's context; you don't need that protection, and each export loses context and re-derives what you already know. What you structurally *cannot* give yourself is independence — fresh eyes without your assumptions — so review stays external, blind, and mandatory. That split is the whole design: **judgment inline, independence delegated, every delegation model-pinned.**

## The Contract

**The plan is a launchpad, not a leash — and the ledger records reality.** The plan's *goals* (per-slice ship criteria, stated outcomes, explicit constraints) are the contract; its *means* (file choices, algorithms, structure) are yours to improve through the Deviation Doctrine below. And once a slice deviates from what the plan assumed, the plan is no longer the authority for what is true — the contract ledger is. Downstream slices implement against the ledger, with the plan as secondary context.

**Implement fully.** Every slice wired end to end. No placeholder code, no `// TODO`, no stubbed branches. Tests move with the behavior they protect. If a slice cannot be fully implemented, fail-stop and say why — do not fake completion.

**Prove, don't promise.** Each slice's ship criterion — its listed tests passing, typecheck clean — is the primary quality gate. The blind Opus review is the mandatory second gate; it supplements verification, never substitutes for it. A known-red slice never goes to review.

**Git deny by default.** Without a direct interactive grant, this skill never runs
`git commit`, `git add`, `git stash`, `git reset`, or `git checkout --`, and never scans
the whole tree (no `git status`) — the user often has unrelated work live in the same
tree. Review scope comes only from the skill's own working set. After all required
review gates, a direct grant under `kit/guardrails/INTERACTIVE-GIT-GRANTS.md` may
authorize staging and integration of that working set. A draft-PR grant may additionally
authorize the task branch creation or switch it requires; stash, reset, destructive
checkout, and files outside the recorded task working set remain outside ordinary
grants. Any working-set change must be resolved as task scope before a new grant.

**Do not loop forever.** Each slice has a bounded review budget; the terminal pass is bounded. When budgets are exhausted with residual risk, stop and hand the state to the user clearly.

**No planning artifacts.** The execution map, contract ledger, and deviation log live in working memory and are surfaced inline in the output. The only non-code files this workflow writes are backlog tickets. **Unless the caller names files for them** (a module workspace's build does): then each is written there and updated the moment it changes, never reconstructed later, and after any compaction you reread them before the next step. A long build outlives one context; what lives only in working memory is lost to a compaction.

## Inputs

Treat the user's message as a pointer to a slice-structured plan: a path to a plan file (read it in full), a pasted plan, or a plan already in context. A valid input is organized as discrete slices (commonly `## Slice N — title` sections) where each slice declares its own files, tests, and a ship criterion, and the plan declares some sequencing (critical paths and/or parallel-mergeable sets).

If the plan is **not** slice-structured, say so and recommend `/implement-fully-fable` instead. If the plan source is genuinely ambiguous or missing, ask one concise clarifying question. Otherwise proceed.

`$ARGUMENTS` passed with the invocation is part of the plan input.

---

## Operating Model: Inline-First, Model-Pinned Delegations

**The main agent owns:** plan parsing, the slice DAG, grounding the plan against repo reality, the execution map and per-slice working sets, all deviation decisions and rebaselines, implementation of every slice, the contract ledger, the deviation log, triage of review findings, backlog tickets, and final integration. There is no validator subagent, no reconciler subagent, and no slice-implementer subagent.

**Token economics — the reason for the pins.** Under a Fable main session, any subagent dispatched without an explicit model is billed as Fable. So: **never dispatch a subagent without a model pin.** Fable tokens are reserved for the work only the through-line holder can do — grounding judgment, implementation, ledger upkeep, finding triage. Independence work runs on Opus, single-finding traces on Sonnet, mechanical recon on Haiku. **No subagent in this workflow ever runs on Fable.**

| Role | Agent | Model | When |
|---|---|---|---|
| Scout | `fable-scout` | Haiku | Optional. Mechanical, read-only recon — call-site maps, usage inventories, existence/signature checks across many slices, test-coverage sweeps. Spawn several in parallel in one turn. Never for design judgment. |
| Reviewer | `general-purpose` — needs the `Skill` tool | Opus — pass `model: "opus"` explicitly | **Mandatory.** One blind review per slice running `/review-with-risk` on that slice's exact snapshot comparison (Phase 2d), and one terminal sign-off review running `/review-deep-inline` on the whole body of work (Phase 3). Fresh instance per dispatch, payload per **The Review Dispatch Contract** — identical for both. **The skill is the review method — never `fable-reviewer` here**, which carries its own rubric and has no `Skill` tool. |
| Investigator | `fable-investigator` | Sonnet | Optional. Independently traces one review finding when it is risky, inconclusive, or turns on a path you have not verified yourself. Blocking when used. |
| Consultant | `architect` / `product-owner` | Opus — pass `model: "opus"` explicitly — unless the caller names the architect consultant's model (a module workspace's `build-architect` role does): then pass that one. The consultant runs at the architect's tier, on a model other than yours where one is offered (`../_shared/scope-triage.md`, *Independence*). | When grounding or a review surfaces a genuine architectural-fit or product-direction question that is not yours to settle, and before any finding is ruled `other-layer` or `unreachable` (2e). |

If a `fable-*` agent type is not installed, fall back to `subagent_type: "general-purpose"` with the per-invocation `model` parameter (`haiku` / `opus` / `sonnet`) — the pin is non-negotiable even in fallback. The reviewer is already `general-purpose`; if its `Skill` tool is unavailable, instruct it to read the skill file directly (`.claude/commands/review-with-risk.md` or `.claude/commands/review-deep-inline.md`) and follow it exactly. Never substitute a different review method for the skill.

**Waterfall rules (non-negotiable):**

1. **Reviewers, investigators, and consultants are blocking gates.** Dispatch in the foreground and wait. Do not declare a slice clean, start fixes, or open the next slice until the pending gate returns.
2. **Fresh agent per dispatch.** Never reuse a reviewer as an investigator, or carry one slice's reviewer into the next slice.
3. **Isolation and blindness.** Pass reviewers only what blindness allows (see Phase 2d). Pass the investigator one finding and minimal file context — never your preferred fix or your confidence. Pass scouts only the recon questions, never your hypotheses.
4. **Subagent results are strong inputs, not gospel.** Triage critically — the verdict on every finding is yours — but never skip a mandatory gate.
5. Scouts may run in parallel with your own reading; verify anything load-bearing yourself before building on it.

---

## Deviation Doctrine (Slice Edition)

Slice plans here are usually frozen designs — good, but never bulletproof. Deviation is expected and often correct; the only failure mode is a *silent* one. Apply this during Phase 1 (grounding) and continuously while building, as the code teaches you things the plan didn't know.

**The Upgrade Test — all four must hold** for a deviation to be allowed (often required): goals intact (the slice's ship criterion and every stated constraint still satisfied — nothing silently dropped or reinterpreted away); strictly better on an axis the user cares about and not meaningfully worse on others; fits the codebase as it exists today (conventions, patterns, no second way of doing an existing thing); fully built at the implement-fully bar.

**The Shortcut Test — any one forbids it:** drops or weakens a requirement or ship criterion; skips tests, error handling, or edge cases; narrows scope to route around the hard part; substitutes stubs or hardcoded values for real behavior; is "simpler" only in the sense of "less done". When you notice yourself reframing a requirement to make an easier path acceptable, that reframing is the signal: stop, and either do the hard part or surface the tension.

**Authority ladder, mapped to slices:**

- **Refinements** (naming, tighter types, idiomatic usage inside code you're touching) — just do them.
- **Structural upgrades confined to the current slice** (different algorithm or module shape, consolidating duplication, a stronger abstraction the evidence justifies) — do them on your own authority; record in the deviation log.
- **Contract-changing deviations** (anything that alters a ledger contract a downstream slice consumes) — do them when they pass the Upgrade Test, but they trigger impact triage below *before* the next slice runs.
- **Directional changes** (user-visible behavior, public API or wire-format semantics, product scope, an explicit plan constraint, a significant new dependency) — these rewrite goals, and goals belong to the user. Pause and ask one concise question with your recommendation; keep building non-dependent slices while you wait if the DAG allows.

**Impact triage — after every deviation, inline:** touches only the current slice → record and continue. Disturbs ≤1 downstream slice → targeted re-reconcile of that slice's working set and expectations before it runs. Disturbs >1 slice, breaks a load-bearing contract, or breaks the DAG → **rebaseline**: revise the remaining slice sequence yourself — you hold the ledger, the DAG, and the diff; surface the revised map inline before continuing. (The Opus-era version exported rebaselines to a reconciler subagent; inline is both cheaper and better-informed.)

**The moonshot clause.** When grounding reveals a categorically stronger implementation than the plan imagined and it passes the Upgrade Test, take it — but ambition raises the proof burden: the slice is treated as **keystone** (two review cycles), your bar for dispatching a Sonnet trace on its findings drops, and before sign-off *you* re-check the moonshot site against the terminal review's findings. The reviewer is never told where it lives — pointing it at the site would trade away the blindness that makes the gate worth running.

## Cross-Slice State

The orchestrator is the only memory that spans all slices. All cross-slice information flows through two pieces of state, held in working memory and surfaced inline in the output — never written to files, unless the caller names files for them (*No planning artifacts* above):

- **Contract Ledger** — the *actual* shared contracts as built (not as planned): type names, signatures, field optionality, invariants, and which slice owns each. Seeded during Phase 1 grounding; updated after every slice from what was actually implemented. Downstream slices read the ledger as the authority.
- **Deviation Log** — every place implementation diverged from the plan: `plan said X / built Y / why / which downstream slices it disturbs`. Recorded at the moment of deviation, never reconstructed later.

## Default Git Deny and Review Scoping

During implementation and review, this skill does not commit, stage, stash, reset, or
check out, and **never runs `git status` or any whole-tree scan** — the user often has
unrelated work live in the same tree, and the skill must stay blind to it. Review scope
is derived only from the skill's **own working set** (the files grounding named, plus
any a slice actually edits — recorded as a deviation), never from the state of the tree
at large. After the required gates pass, only the interactive lead may perform Git
integration, and only under a direct grant.

Scoping uses filesystem snapshots of working-set files plus a complete path inventory:

- Immediately before a slice edits, copy its working-set files to `SLICE_SNAPSHOT`,
  preserving relative paths. An absent file is new.
- After implementation, the review Target names the repository, that snapshot baseline,
  the stable candidate, and every changed path, including tests/docs and deletions.
- At plan start, capture `PLAN_SNAPSHOT` for the union of working sets and extend it
  before editing any file introduced by a deviation. Terminal review uses that baseline.

This identifies only the task increment even when the checkout was already dirty. The
reviewer owns how to inspect the comparison and may follow related callers and consumers.

**Fail-stop:** if a slice cannot reach its ship criterion or its review budget is exhausted with unresolved P0/P1, stop that dependency chain and report — "slices 1–N done and clean; slice M blocked" — leaving all work in the working tree.

---

## The Review Dispatch Contract

Every per-slice and terminal review follows `_shared/reviewer-handoff.md`, the minimal
handoff: the selected review skill and one brief why-changed line per implementation
file, nothing else; you save the returned review. Keep model/effort and foreground
execution in native dispatch options. Per-slice uses `review-with-risk`; terminal uses
`review-deep-inline`. Resolve and name the installed skill rather than imitating it.

The Target identifies repository, pre-slice/pre-plan snapshot baseline, stable current
candidate and all changed paths, including tests, docs, additions, deletions and both
sides of renames. Supply no file explanations, diff commands, author decisions,
hypotheses, prior verdicts, coverage claims or severity instructions. Preserve the
read-only result verbatim in the caller's allocated artifact.

---

## Workflow

### Phase 0: Intake

Read the plan in full and confirm it is slice-structured (if not → recommend `/implement-fully-fable`). Parse two levels: **slices** (purpose, file targets, contracts, tests, ship criterion, declared blast radius, dependencies) and **items within each slice**. Build the **slice DAG** from the plan's declared critical paths and parallel sets — confirm its sequencing, don't re-derive it. Items the plan defers stay deferred.

State the default Git-deny posture in one line, and surface a **budget estimate with model attribution**: N slices → ~N per-slice Opus `/review-with-risk` gates (+ second cycles for keystone slices) + 1–3 terminal Opus `/review-deep-inline` cycles + Sonnet traces as needed + Haiku scouts; Fable spends only on grounding, implementation, and triage. No further delegation-plan ceremony.

### Phase 1: Ground and Reconcile in the Repo (inline — replaces the validator and reconciler subagents)

Validate the plan against repo reality yourself, before editing anything:

- Ground the **premises the whole plan rests on** and the **contracts slices establish for one another** — plus everything the early slices touch — first-hand. Read those files and their immediate blast radius: callers, covering tests, the types slices depend on. For wide mechanical recon — "every call site of X", "do these N files/symbols still exist with these signatures", "which tests touch Z" — fan out parallel `fable-scout` agents and keep reading the load-bearing files yourself while they run. Default anything wide to scouts; spend your own reads only on load-bearing files — ones you will edit, or whose contracts you must judge first-hand.
- Reach a verdict per slice item, with file:line evidence: **holds** / **holds with adjustment** (state it) / **stale assumption** / **refuted** / **missing prerequisite** / **unverified — ground at 2a**.
- **A plan pitched at module/contract altitude is not a defective plan, and deep per-slice derivation is deferred here, not skipped.** Mark those items **unverified — ground at 2a** and let the slice resolve them the moment before it is built, when the tree is at its most current. Re-deriving every late slice's exact file:line working set now only reintroduces staleness by the time that slice opens — and the deviations of the slices in between are precisely what would stale it.
- **Most plans carry no labels — infer what was asserted.** Treat as *verified* whatever the plan backs with evidence: a file:line citation, a signature, a named test, a reproduce command. Treat as **unverified** everything else — above all the **load-bearing premise**, the thing that must be true for the slice's approach to work at all and that the plan asserted instead of showed. Reliable tells: claims pitched at module altitude with no symbol; hedged phrasing ("should already", "presumably", "we can just reuse"); **negative claims** ("nothing else calls this", "there's no existing utility for this") — the most frequently wrong class and the cheapest for a scout to settle; and **state that decays** between writing and building (flag posture, whether a prior ticket landed, migration status, what a test actually asserts versus what its name implies). When it's genuinely ambiguous whether an item was checked, it was not — mark it unverified and let 2a cost you a scout instead of a rework.
- **When a plan does carry labels, honor them.** A design-pipeline plan may tag its claims (`PRESCRIBED` / `ASSUMED` / `OPEN`, or equivalents). Map them straight through: *prescribed/binding* rows are decisions — implement them, and changing one is a deviation under the doctrine; *assumed/unverified* rows are the `unverified — ground at 2a` bucket by the plan's own admission; *open* rows are yours to settle at 2a and are not deviations. An assumed row carrying no grounding instruction is a defect in the plan, not permission to skip it — ground it anyway.
- Posture: a strong plan grounds quickly — proceed. A weak plan gets strengthened inline, not bounced. Stop and ask only if the plan is **contradictory at its core** (two goals cannot both hold, or the design rests on a refuted premise) — show the evidence and one concise question; don't edit until resolved.
- Notice what the plan didn't see: existing utilities it would duplicate, patterns it should follow, hazards near its blast radius. This is where upgrade opportunities come from.

Then produce the execution map, in working memory (or the file the caller names), surfaced inline:

1. The **ordered slice sequence** (topological order honoring the declared critical paths).
2. Per-slice **working sets**: files + symbols the slice touches, plus consumed upstream files (produced by earlier slices, read by this one). Record each at the altitude you actually ground it to — exact for the early and shared-contract slices, module/contract for the later ones, which 2a resolves down to files and symbols.
3. The **seed contract ledger**: shared contracts slices establish for one another, with owners.
4. The **scope gate**: what's in, what becomes a backlog ticket, what's already covered. Pre-existing issues discovered during grounding don't auto-enter scope; prerequisites for correctness do.

Capture `PLAN_SNAPSHOT` now, before any implementation. Extend it whenever a deviation
adds a path, snapshotting that path before it is edited.

If grounding surfaced a genuine architectural or product question, dispatch the consultant (`architect` / `product-owner`, on its pinned model), wait, fold the answer in — at most one round per question; if it doesn't stabilize, stop and ask the user.

**Backlog tickets** for out-of-scope discoveries go to `docs/00_backlog_agent/YYYY-MM-DD-short-kebab-title.md`: title and date, source session context, what was discovered (with evidence), scope classification, why not in scope now, suggested next investigation prompt. Never for a refuted or already-covered issue.

### Phase 2: Per-Slice Inner Loop

For each slice in the ordered sequence:

**2a. Ground-or-freshen (inline).** No slice opens on the plan's word alone. A received plan is a strong input, not a guarantee: parts of it were verified and parts were *asserted*, and the tree has moved since it was written. Take whichever path the slice's working set calls for:

- **Exact working set, already ground in Phase 1** → **freshen.** Confirm the cited lines still hold given current repo reality and the deviation log so far. A fast confirmation, not a re-trace. If a prior deviation disturbed this slice's assumptions, fold the correction in before implementing.
- **Module/contract altitude, or anything marked `unverified — ground at 2a`** → **ground it NOW.** Fan out `fable-scout`s for the mechanical questions (does `X` exist with signature `Y` · every call site of `Z` · which tests cover `W`), read the load-bearing files yourself, resolve the working set down to files and symbols, and record what you found in the contract ledger.

Then, every slice, without exception:

- **Verify this slice's unverified premises before you write a line of code** — the ones Phase 1 marked, plus anything the plan asserts about *this* slice that Phase 1 didn't reach, judged by the same inference rule. This is the cheapest moment a wrong assumption can die: after implementation it costs a rework, and once the ledger propagates it, it costs the downstream slices too. **A premise that fails here is not a deviation** — it is the plan's own uncertainty resolving exactly as expected. Fold the correction in and keep going; log a deviation only if the correction changes a *decision* the plan made.
- **Settle whatever the plan deliberately left to you** — seam shape, representation, structure inside the placement the plan ruled. Choose the smallest idiomatic contract that preserves the plan's stated outcomes and invariants, check its consumers, and record it in the ledger **before** downstream slices lean on it. That is authorship, not deviation.
- If the plan supplies reproduce or verification commands for anything this slice leans on, **run them** — that is what they are for.
- **Ground this slice only** — not the plan, not the tree. Grounding that spills past the slice's working set is drift; if it turns up something material, it goes to the scope gate, not into this slice.
- If the tree is known-dirty or the test baseline has pre-existing failures, run the slice's listed tests **before** editing, so post-implementation failures are attributable to the slice.

**2b. Snapshot.** Copy the slice's complete working set to `SLICE_SNAPSHOT` before
editing it.

**2c. Implement.** Read the working-set files first-hand, then build to the slice's **ship criterion** — its listed tests passing, typecheck clean. Run gates token-lean: target the slice's listed tests rather than whole suites, capture full runner output to a temp file, and read back only failures and the summary line — walls of passing-test output are pure main-agent burn. Fix root causes; update tests with the behavior they protect; add hardening where grounding showed weak edges; no opportunistic refactors outside the working set. Apply the Deviation Doctrine as you go and **record every deviation in the log at the moment you make it**, running impact triage before the next slice if it changes a ledger contract.

**2d. Review gate — mandatory, Opus, blind, skill-driven.** Once the slice's own gates
are green, dispatch a reviewer exactly as specified in **The Review Dispatch Contract**,
with the selected `review-with-risk` path, `SLICE_SNAPSHOT` comparison Target and the
allocated Result. Nothing about the plan, deviations, ship criterion or your reasoning
travels with it.

Depth: **1 cycle** by default; up to **2** for a slice the plan marks heavy / new / keystone, or that carries a moonshot or structural deviation. Test-only residual risk never opens a second cycle — add the tests directly and move on.

**2e. Triage findings — inline, with an escalation valve.** You have the context the reviewer lacks; independence matters for *finding* issues, context matters for *judging* them. Triage each finding yourself by default. Dispatch a `fable-investigator` (Sonnet, one finding per dispatch, blocking) when a finding is risky, inconclusive, or turns on a path you haven't traced — especially: shared contracts with consumers beyond the diff; auth/crypto/payments/persistence/concurrency; public API semantics; a deviation you took; any P0/P1 you cannot settle from what you hold. Then act:

| Verdict | Action |
|---|---|
| Confirmed / partially correct, inside the working set | Fix at the root cause, re-run the slice's gates, re-review only if depth remains |
| Points outside the working set, or ambiguous after investigation | Treat as a drift signal: investigate, then run impact triage / rebaseline inline before fixing |
| Refuted | Record the disposition with evidence; never rework code to appease a wrong finding |
| Genuinely pre-existing / out-of-scope | Backlog ticket via the scope gate — do not pull into the slice |
| Valid, but already met where the design reaches: an existing boundary rejects the bad state, or a cheaper named layer gives the protection | `other-layer`, only on the consultant's recommendation, citing the boundary or the design passage and how it is observed |
| Valid, but nobody holds the state and no supported operation produces it | `unreachable`, only on the consultant's recommendation, citing the dated deployment fact (`exposure: none held (DF-01, 2026-12-01)`) and the source showing no supported producer; record the severity it would have |
| Architectural / product question | Consultant (its pinned model), wait, fold in |

`other-layer` and `unreachable` are the shared triage words (`../_shared/scope-triage.md`, which defines them and where `unreachable` stops). You still rule every finding, but you may rule one of these two only when the consultant recommends it; without that recommendation the finding is triaged as any other. A supported operation that produces the bad state is never `unreachable`, even if nobody holds the result yet. A planned boundary protects nothing until it is built. Dispatch one consult for several such findings when you can.

**2f. Close the slice.** Ship criterion met, no unresolved P0/P1: update the **contract ledger** with the slice's *actual* contracts, finalize its deviation-log entries, proceed. **Do not integrate Git yet.**

**Context hygiene.** After a slice closes, retain its ledger entry and deviation lines; don't keep re-deriving prior slices' internals — downstream slices depend on the ledger. If the same defect class appears slice after slice, your model of the subsystem has drifted: pause, re-ground that subsystem (a focused Phase 1 pass), fold the correction into all remaining slices, and note it in the deviation log. If the plan is too large to hold the through-line at quality, stop and recommend `/implement-slices-parallel`.

**Fail-stop.** A slice that cannot reach its ship criterion or exhausts its budget with unresolved P0/P1 stops its dependency chain; independent slices already landed stay in the tree; report clearly.

### Phase 3: Terminal Sign-Off Review — `/review-deep-inline`, mandatory

**Fable never declares the work complete until the integrated whole has passed a deep review.** After every slice in scope has landed, dispatch a fresh reviewer exactly as specified in **The Review Dispatch Contract**, with the selected `review-deep-inline` path and the complete comparison from `PLAN_SNAPSHOT` to the stable candidate, including every changed source, test and documentation path.

The payload does not grow because the scope did. **No slice map, deviation sites, seam hypothesis or rationale.** `/review-deep-inline` establishes change intent from the comparison itself, and its contract-and-interface pass plus caller tracing reach the cross-slice seams natively.

**Every disposition is yours.** The reviewer returns findings only — severity (P0–P3), verdict, origin, confidence, evidence — and decides nothing about what happens next. That split is deliberate: independence is what finds the defect, context is what routes it, and you are the only one holding the plan, the scope gate, and the ledger. Route each finding exactly as in 2e — fix at root cause, refute with evidence, harden, add tests, ticket it under `docs/00_backlog_agent/` through the scope gate (or where the caller names), rule it `other-layer` or `unreachable` on the consultant's recommendation, or carry it into residual risk with a stated reason — and dispatch a Sonnet trace when a finding is risky or unsettled. A finding that maps back to one slice reopens that slice's scoped fix path. `origin: pre-existing` is evidence *for* the scope gate, never an automatic ticket and never an automatic dismissal.

Run **at most 3** terminal cycles, fresh reviewer each; a repeated defect class across cycles means re-ground, not re-patch. **P0 and P1 findings clear only by being fixed, refuted with evidence, or ruled `other-layer` or `unreachable` on the consultant's recommendation. If cycle 3 ends with an unresolved P0 or P1, the work is reported INCOMPLETE with that finding named — never signed off as complete.**

### Phase 4: Deliver

Hand back: slices shipped with per-slice review results, the terminal review outcome, the final contract ledger, the deviation log, residual risk with dispositions, and backlog tickets — uncommitted by default, or accompanied by Git evidence when the interactive lead used a direct grant after the gates.

---

## Output Contract

Use these headings; omit sections that did not occur. Dense — evidence and decisions, not narration.

```markdown
## Preflight
[Plan source, default Git-deny posture, budget estimate with model attribution]

## Parsed Slices
[Two-level parse + slice DAG]

## Grounding & Execution Map
[Per-slice verdicts with key file:line evidence, including what is deferred
 as unverified — ground at 2a; what the plan didn't see; ordered sequence,
 working sets with their altitude, seed contract ledger, scope gate results]

## Consultant Answers
[Question, verdict, how it shaped the map. Omit if none.]

## Backlog Tickets
[Paths + one-line titles. Omit if none.]

## Slice <N> — <title>
[What was implemented; deviations recorded (plan said / built / why /
 downstream); ledger updates; /review-with-risk result + finding
 dispositions; any Sonnet trace and what it concluded]
[repeat per slice]

## Terminal Sign-Off Review
[/review-deep-inline findings by severity, each with the disposition you
 chose and why; tickets filed; cycles run; SIGNED OFF or INCOMPLETE]

## Final State
[Slices shipped, final contract ledger, deviation log, residual risk
 dispositions, gate status — uncommitted by default; otherwise Git evidence from the
 interactive lead's direct grant]
```

**Residual-risk disposition format (one per item):** risk / verdict (confirmed–partial–refuted–inconclusive) / action (fixed–hardened–tests added–backlogged–no action) / why, in one or two lines.

---

## Decision Rules

- Ground before mapping, map before building, prove before reviewing. All of that judgment runs inline; only independence (Opus review), single-finding traces (Sonnet), recon (Haiku), and tagged consults (Opus, or the caller's named consultant model) are delegated — each with an explicit model pin, no exceptions.
- **Every slice grounds before it builds.** Phase 1 grounds the plan's premises and the shared contracts; 2a grounds the slice itself in the moment before it opens. A premise that fails at 2a is the plan's uncertainty resolving, not a deviation — fold it in, and log it only if it changes a decision the plan made.
- The ledger records reality; the plan seeds expectations. Downstream slices implement against the ledger.
- A deviation must pass the full Upgrade Test; any Shortcut Test clause forbids it. Every deviation is logged at the moment it is made; contract-changing deviations run impact triage before the next slice; directional changes wait for the user. When unsure which class a deviation is, treat it as the higher class.
- Every slice gets its own blind Opus review running `/review-with-risk`, scoped to its exact snapshot comparison rather than the whole tree. Fresh reviewer per dispatch.
- **Every review dispatch follows The Review Dispatch Contract, slice and terminal alike** — Skill, complete Target, Result, stop. No decisions, plan, ledger, deviation log, rationale or review guidance. Tests and docs remain part of the comparison target.
- Reviewers report; you dispose. Both gates hand back findings with severity, evidence, and origin — what happens to each one is your call, made with the plan and the scope gate the reviewer never sees.
- No sign-off without the terminal `/review-deep-inline` pass. An unresolved P0 or P1 after three cycles means the work is reported INCOMPLETE, not complete.
- Fix clear-cut in-scope defects directly; escalate to a Sonnet trace when a finding is risky or unsettled; treat findings outside the working set as drift signals, not chores.
- Never pull a pre-existing, out-of-scope issue into a slice — ticket it. Fix only what the slice's own correctness requires.
- Leave work uncommitted by default. Only a direct interactive Git grant may authorize
  task-scoped staging, commits, pushes, or draft-PR updates after the review gates;
  a draft-PR grant may include its required task-branch creation or switch, while stash,
  reset, destructive checkout, and files outside the recorded working set remain
  forbidden under ordinary grants.
- Too large to hold the through-line → recommend `/implement-slices-parallel`. Not slice-structured → `/implement-fully-fable`.

## Stop Conditions

Return to the user when any is true:

- All slices shipped; the terminal `/review-deep-inline` pass ran and every finding is dispositioned, with no P0/P1 left unresolved; residual risk stated — the normal finish, and the only one that signs off as complete.
- The terminal pass has run three cycles — report INCOMPLETE if any P0 or P1 is still open.
- Grounding found the plan contradictory at its core and the user has not resolved it.
- A directional deviation needs the user's decision and no independent slices remain buildable.
- A slice is blocked (ship criterion unreachable, or budget exhausted with unresolved P0/P1) — stop that chain and report.
- A blocker prevents safe continuation: missing context, external dependency uncertainty, conflicting constraints.

$ARGUMENTS
