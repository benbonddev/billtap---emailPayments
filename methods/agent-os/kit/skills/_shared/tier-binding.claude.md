# Tier Binding — Claude runtime (home installation)

The installation-side half of `tier_binding: per-installation`. Design-skill cores and
their contracts name **tiers only** (evidence / judge / mechanical, per the
runtime-neutrality law); this note maps those tiers to concrete models for the Claude
Code runtime on this (home) installation. A work installation carries its own
`tier-binding.<runtime>.md` with the employer-approved roster; skill bodies never
change.

## The one law

**Every dispatch names its model explicitly. No dispatch ever inherits the parent.**
An unpinned subagent inherits the main agent's model — when the main agent is
Fable-class, that silently spends Mythos-tier tokens on recon a Haiku can do, and
worse, it destroys judge independence (the plan being judged and the judge sharing one
model). A dispatch whose request omits the pin is malformed; fix the dispatch, don't
run it.

## Evidence tier → Haiku (mechanical) / Sonnet (comprehension)

Evidence agents inform; they never decide (`_shared/research-contract.md` travels in
every prompt). Two sub-bindings by the nature of the work, chosen per dispatch:

| Work | Model pin | Preferred agent type |
|---|---|---|
| Mechanical recon — finding→file→module mapping, usage/call-site inventories, config fingerprints, VCS state | `haiku` | `fable-scout` |
| Comprehension — `ground-territory` runs, per-finding confirm investigations, consumer-census tracing, premise verification | `sonnet` | `fable-investigator` (single finding) or `general-purpose` + explicit `model: sonnet` (ground docs) |

The boundary test: if the answer is a list of locations, it's Haiku; if the answer
requires understanding behavior (tracing a data flow, judging whether code fixes a
finding), it's Sonnet. When in doubt, Sonnet — a wrong cheap answer costs a re-dispatch.
Never escalate evidence work to Opus; thin or conflicting evidence gets **one more
Sonnet scout**, not a bigger model (the skill text governs).

## Judge tier → Opus, blind, leaf

Every judge dispatch — `vet2-gate`, `vet4-redteam`, `plan-review-ultimate`, and any
formal-round reviewer — pins **`opus`** in runtime metadata. The selected review
skill loads its own `_shared/review-contract.md` dependency. Rationale is independence, not capability ranking: the judge must not share the
main designer's model, so its blind spots differ. Judges are **mounted leaves** — zero
nested dispatches — and stay blind per the mounting skill's payload rules (the plan
and declared inputs only; never ground docs, synthesis, or designer reasoning).

Dispatch shape: `general-purpose` agent + explicit `model: opus` + the judge skill
named in the minimal handoff (`_shared/reviewer-handoff.md`). Where a dedicated Opus-pinned agent
exists (`fable-reviewer` for code-diff review), prefer it — but it does not replace
the plan-review judge skills.

## Deep fix roles (design-fix-plan-next-deep, -deep-team)

The deep cores name roles in `_shared/fix-deep-orchestration.md`. On this
installation:

| Role | Pin | Why |
|---|---|---|
| Mission writer (`plan1-turn-into-questions-fix`) | `opus` | Question design, not evidence work. Every later finding is bounded by what its missions ask, so it gets the strongest dispatched model. |
| Researcher (`plan2-research-questions-fix`) | `sonnet` | comprehension: tracing behavior |
| Premise verifier (`verify-premises-fix`) | `sonnet` | as premise verification above |
| Closure investigator (`investigate`) | `sonnet` | as per-finding investigations above |
| Designer, deep-team (`plan3-design-fix`) | `fable` | the Fable-class design seat the cores assume |
| Designer, deep | the main session's model | it is the main session |
| Gate, red-team, closer | `opus` | judges, blind leaves, as above |
| Architect, scope triage (`project-architect` or the project's entry point, preset `triage`) | `opus`, at `xhigh` effort where the runtime takes one | It weighs the design's scope against the product, so it needs the strongest available reasoning and priors that differ from the designer's. |

When the designer itself runs on Opus, pin the judges and the architect to `fable` so
they do not share its model. When no separate model is available, keep `opus` and record
`judge-independence: same-model` in the state header and the terminal report. Haiku
has no default deep role.

## Mechanical tier → no model

`render` phases run tooling (`python3 tools/render_handoff.py`), not a model. No pin.

## Main agent

The cores are stamped `model-stamp: fable` and assume a Fable-class main agent holding
all adjudication inline. Running a core with a weaker main model is out of this note's
scope — that calls for a coached variant, not a binding change.

## Degraded mode

No dispatch runtime available → the skills' own degraded-mode rules govern (sequential
inline, `independence: none` declared per artifact). This note adds only: never
substitute "inline on Fable" for a judge dispatch silently when dispatch IS available —
a missing pin or a missing runtime must surface in the terminal package, not be
absorbed.

---
version: 0.3.0 (draft — pending Ben's recorded acceptance) · runtime: claude-code ·
installation: home · model-stamp: fable-main · last_verified: 2026-12-04 ·
consumers: design-plan-next, design-fix-plan-next, design-fix-plan-next-deep and
-deep-team (via `tier_binding: per-installation` in their CORE-CONTRACT.yaml), and any
core naming evidence/judge tiers · changelog: initial binding — evidence→haiku/sonnet
split by work nature, judge→opus blind leaf, never-inherit law · 0.2.0 (2026-11-30):
deep fix roles — mission writer→opus, research/verify/investigate→sonnet, deep-team
designer→fable, judges→opus (fable when the designer is on Opus) · 0.3.0 (2026-12-04):
deep scope triage — architect→opus at xhigh (fable when the designer is on Opus)
