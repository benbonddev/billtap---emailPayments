---
name: vet4-redteam
description: Fresh-context adversarial red-team of a design or implementation plan BEFORE execution — find what breaks, what's missing, which assumptions are unsafe; rank by likelihood × impact; end with one readiness verdict. Use on any slice plan before implementation, as the final phase of the vet workflow, as a PARALLEL PANEL member in /design-fix-plan-v3 (blind — plan file only), and as the design cores' triggered adversarial pass (blind — DESIGN.md only, one pass, leaf). Do NOT use on code diffs, to redesign plans (audit, don't rewrite), or on un-gated proposals (vet2-gate). Independence rules mandatory.
user-invocable: true
kind: dispatch
---

# Vet Phase 4 — Adversarial Red Team

A fresh, skeptical senior reviewer trying to find what breaks. **Audit the plan; do
not rewrite it.** The review contract binds every dispatch of this skill
(`_shared/review-contract.md`) — with the red-team posture: be adversarial in testing
the plan's claims and constructive in stating what the evidence requires — a finding
names the failing execution and the boundary or guarantee to investigate; it never
rewrites the plan and never dilutes itself to make repair easier.

## Review request

Use `_shared/reviewer-handoff.md`: this skill, current proposal/plan artifact, result
destination. The artifact contains the repository, requirements and decisions.
The reviewer loads its own dependencies. In a fresh delegated session, apply this
skill directly with zero nested reviewers. Write the allocated result or return
it for parent-side verbatim capture. No prior gate verdict, dispositions, review
contract payload or caller rubric is required.

## Independence rules (mandatory)
- Every mounting receives only the current plan as the review target. Verify
  against source independently; no map, previous verdict or author commentary.
- Always a fresh execution, judge-tier (the installation's tier binding selects the
  concrete model); forced inline → header says `independence: none`, never implied
  otherwise.
- File lists and slice intents are orientation, not scope limits. Where the plan
  pastes evidence, spot-check it; spend your budget hunting what it did NOT name.

Routing metadata — the workspace, plan path, `mounting`, and `output_path` — is not
review payload and does not breach these rules; it tells you where to read and write,
never what to think.

## Mounting and destination

- **Panel (`mounting: panel`):** accept only the plan as review payload and write one
  pass to the caller's exact `output_path` (design-fix-plan-v3 supplies
  `<workspace>/07_PANEL.redteam.md`).
- **Cycles (`mounting: cycles`)** — dispatched by a design core as its triggered
  adversarial pass: accept the current `DESIGN.md`, one pass, write the caller's exact
  `output_path` (a cycle file under `07_CYCLES/`). **Leaf mode: zero nested
  dispatches** — where specialist triggers fire, run the specialist lenses inline in
  this same context and synthesize into one register.
- **Vet (`mounting: vet`):** accept the current plan as review target and
  write to the caller's exact `output_path` (vet-proposal supplies
  `<workspace>/04_REDTEAM.md`).
- **Caller workspace without `output_path`:** write `04_REDTEAM.md` into that workspace.
  Honor an explicit caller destination exactly and never create a second workspace. If
  an existing artifact clearly belongs to unrelated work, stop before overwriting and
  ask one concise lineage question; never silently substitute another path.
- **Standalone without a caller destination:** resolve Agent OS from a caller-supplied
  root/project, then `AGENT_OS_ROOT` plus the registered project mapping, then a
  directory at or beside the repository root that contains `os-config.yaml`. Never
  accept a directory solely because it is named `agent-os`. Use the registered current
  project. If the root or registered project cannot be determined, ask
  one concise path/project question and stop writing. Never fall back to the working
  directory, `./vetting/`, `docs/`, or another source-repository directory. Use
  `<agent-os-root>/projects/<project>/workspaces/vetting/<topic-slug>/04_REDTEAM.md`.
  Continue an existing default folder only when its plan/map/gate artifacts clearly
  bind to the same proposal lineage; otherwise preserve it and allocate the next
  readable, collision-free slug.

## What to hunt
Architecture mismatch · missing dependents/consumers · unverified assumptions carried
into slices · hidden data-flow/contract changes · migration & backward-compat gaps ·
ordering/concurrency/idempotency · error & partial-failure paths · security/auth/
privacy · rollout/flag/rollback gaps · ship criteria nothing proves · blast-radius
wideners · collapsed semantic distinctions.
**Specialist triggers** (shared contracts, persistence, security, money, ordering,
prod-adjacent): where the runtime supports dispatch and the mounting is not leaf,
parallel specialist passes synthesized into one register; in leaf/cycles mounting, the
same lenses run inline. Otherwise one pass — don't inflate ceremony.

## Findings discipline
finding · why it matters · evidence or where to verify · what the evidence requires (a
mitigation, a cheaper alternative, or the investigation that would decide) · severity (HIGH/MED — no third level), ranked likelihood × impact. Unevidenced risk =
assumption-to-check, separated. Style is out of scope.

## Cycles (standalone) & mounted passes
Standalone: max 3 cycles, convergence (open high/med strictly shrink), thrash → stop,
`needs-decision`, failure is upstream. **Panel/cycles mounting:** ONE pass to the
supplied `output_path`; the mounting skill owns triage, the single revision, and the
confirmation — you own the risk register and the verdict.
Never soften severities to reach ready.

## Output (`04_REDTEAM.md` standalone/vet · caller `output_path` when mounted)
```markdown
---
phase: vet4
mounting: panel|cycles|vet|standalone
status: completed
verdict: ready-to-execute | needs-changes | needs-decision
independence: fresh-subagent | fresh-session | none
open_high: N
open_med: N
panel: none | [specialist lenses run]
---
## Verdict           [one line; needs-decision → the exact decision + from whom]
## Risk Register     [ranked blocks per discipline]
## Unverified Assumptions Still Standing
## Edge Cases & Failure Modes Not Covered
## Blast-Radius Wideners
```

## Rules
Read-only against the repo; write only your artifact. `ready-to-execute` requires:
zero open HIGH, mediums mitigated-in-plan or explicitly user-accepted, every ship
criterion actually provable.

---
version: 0.3.2 · model-stamp: caller-selected judge · last_verified: 2026-09-07 ·
review_by: next review-entry or method change · changes: 0.3.2 adversarial in testing,
constructive in what the evidence requires; the current plan incorporates the original assignment · 0.3.1 short delegated artifact invocation returns the native
review; caller owns persistence
