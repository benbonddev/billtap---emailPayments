---
name: design-fix-plan-claude
description: >-
  Run design-fix-plan-next on Claude Code with its tier binding: every evidence and
  judge dispatch goes to an agent pinned to a model and a reasoning effort (Haiku
  scouts, Sonnet grounding and confirmation, Opus judges), while the session's Claude
  model (Fable or Opus) stays the main designer. Use for "design fix plan claude",
  "design the fix with pinned models", or whenever findings, a confirmed bug, or a
  scoped change need a review-cleared fix plan on a Claude session. Planning only: to
  also implement use fix-fully-fable; on Codex use design-fix-plan-next-luna; for a
  feature use design-plan-next; to review a plan use plan-review-ultimate. Never
  writes production code, never commits.
user-invocable: true
kind: instructions
---

# Design Fix Plan — Claude

Mount [design-fix-plan-next](../design-fix-plan-next/SKILL.md) on Claude Code. The core
names only tiers — `evidence` and `judge` — and leaves the concrete model to the
installation (`tier_binding: per-installation` in its contract). This file is that
binding for Claude Code, with a reasoning effort on every pin. Read the core and the
shared references it loads first; everything in it applies unchanged: moves, gears,
verdict routing, budgets, payloads, contracts, artifacts, degraded modes and the
renderer. Amendments are marked **[claude binding]**. Where this file speaks, it
governs only who runs each dispatch, on which model, at which effort.

## Main agent

The main agent is the session's Claude model at the session's effort; state both in
the state header of `00_ORIENT.md`. It runs every move the core keeps in main:
orient, partition, synthesize, plan, preflight, cycle adjudication and gear routing,
freeze, render. It reads the load-bearing files and actual consumers firsthand and
renders every verdict itself — dispatched agents inform and check; they never decide.

No dispatched agent runs on the main model. An unpinned dispatch inherits the session
model, so under a Fable session it would run and bill as Fable; every dispatch in this
mounting therefore goes to a bound agent type.

## Tier binding [claude binding]

| Core move | Dispatch | Tier | Agent type | Model | Effort |
|---|---|---|---|---|---|
| 1b partition · 1d "one more scout" · 4a preflight inventories | mechanical inventories: finding → file → module, call sites, writers/readers from seam identifiers, existence checks | evidence | `fable-scout` | Haiku | none — Haiku has no effort control |
| 1c ground · G4 scoped re-ground | `ground-territory`, one per territory | evidence | `design-fix-ground` | Sonnet | high |
| 1d confirm · G3 investigate · G3 gate on closing without a correction (message = `_shared/investigator-handoff.md`, assignment verbatim) · G4 scoped re-confirm | `investigate`, one per finding or unresolved proposition | evidence | `design-fix-confirm` | Sonnet | xhigh |
| 2b gate and its one re-gate | `vet2-gate` | judge | `design-fix-judge` | Opus | xhigh |
| 4b opening cycle of each lineage | `vet4-redteam` | judge | `design-fix-judge` | Opus | xhigh |
| 4b every other cycle and the closing confirmation | `plan-review-ultimate` | judge | `design-fix-judge` | Opus | xhigh |
| a product or architecture question not yours to settle | consult | — | `product-owner` / `architect` | Opus, `model: "opus"` | the definition's own |

Each bound agent's definition is the single source of its model and effort:
[design-fix-ground](../../agents/design-fix-ground.md),
[design-fix-confirm](../../agents/design-fix-confirm.md) and
[design-fix-judge](../../agents/design-fix-judge.md), installed into Claude Code as
symlinks under `.claude/agents/`; the scouts use the installation's read-only
`fable-scout`. Changing a pin means editing that definition's `model:` or `effort:`
line and this table's row together; the table is what the designer reads, the
definition is what the runtime applies. An effort the model does not support falls
back to the highest level it does support at or below the one set.

## Dispatch rules [claude binding]

1. **Dispatch by agent type, never by model.** Call the Agent tool with
   `subagent_type` set to the bound agent and **no `model` parameter**: a call-level
   `model` overrides the definition's model. The Agent tool has no effort parameter —
   the effort exists only in the definition, and a dispatch whose definition sets none
   runs at the session's effort. The consult row is the one exception: those
   definitions carry no model, so the call pins `opus`.
2. **The payload is the core's.** Each dispatch carries exactly what the core
   specifies for that move — the aos-request-v1 shape, the research contract for
   evidence agents, the review contract for judges, the allocated output path — plus
   the stage skill to load by name. The bound agent loads that skill with its `Skill`
   tool and runs it in mounted mode as a leaf. The binding adds nothing to the
   payload: no model notes, no prior verdicts, no reasoning, no focus areas.
3. **Parallel where the core is parallel.** One ground per territory and one confirm
   per finding go out as parallel Agent calls in a single message. Run a dispatch in
   the foreground (`run_in_background: false`) whenever the next move needs its
   result, which is every dispatch in this core.
4. **Fallback keeps the model, declares the lost effort.** If a bound agent type is
   not installed in the session, dispatch `general-purpose` with the row's `model`
   parameter instead (`"haiku"`, `"sonnet"` or `"opus"`). The model pin survives the
   fallback; the effort does not — `general-purpose` runs at the session's effort.
   Declare it in the header of every artifact that
   dispatch produced (`dispatch: fallback general-purpose/<model>, effort unpinned —
   <agent> not installed`), in the binding line of `00_ORIENT.md`, and in the result.
   Never fall back to an unpinned dispatch or to the main model. After that, the
   core's degraded modes apply unchanged: a dispatch that returns without evidence is
   retried once with a narrowed payload, then runs inline with `independence: none`
   declared. An inline judge never produces independent clearance.
5. **Record the binding in force.** The state header of `00_ORIENT.md` carries one
   binding line per agent type — `design-fix-judge: opus/xhigh` — with any fallback,
   updated when a fallback happens mid-run. This is the run's record of who checked
   the plan; it adds no artifact the core does not already require.

## Result [claude binding]

Close with the core's terminal package, then this block. Report what actually ran,
not the table: a tier that never dispatched shows `count: 0`.

```yaml
binding: design-fix-plan-claude
main: {model: fable | opus, effort: <session effort>}
dispatches:
  scout:   {agent: fable-scout,        model: haiku,  effort: none,  count: n}
  ground:  {agent: design-fix-ground,  model: sonnet, effort: high,  count: n}
  confirm: {agent: design-fix-confirm, model: sonnet, effort: xhigh, count: n}
  judge:   {agent: design-fix-judge,   model: opus,   effort: xhigh, count: n}
  consult: {agents: [<used>], model: opus, count: n}
fallbacks: none | [{agent, used: general-purpose/<model>, effort: unpinned, reason}]
independence: independent | mixed | none
```

## Entry traps

- **Implementation wanted too** → fix-fully-fable, which runs this core as its design
  stage under its own pins.
- **A Codex session** → design-fix-plan-next-luna.
- **Feature-shaped input** → the core's own trap routes it to design-plan-next.
- **Review of an existing plan only** → plan-review-ultimate.
- **"`general-purpose` with `model: "sonnet"` is the same thing"** → it keeps the
  model and loses the effort; it is the declared fallback, never the default.
- **"Pass `model: "opus"` on the judge call to be safe"** → a call-level model
  overrides the definition; with a bound agent type, pass no model.
- **An evidence or judge dispatch left on the main model** → never; that is exactly
  what this binding exists to prevent.
- **A pin changed in one place** → the definition and the table row change together.
- **Never commit.**

Maintainer cases: [fixtures/traps.md](fixtures/traps.md), read when changing this
binding or the agent definitions.

---
version: 0.1.1 · target: personal · model-stamp: Claude session main (Fable or Opus);
Haiku scouts, Sonnet/high ground, Sonnet/xhigh confirm, Opus/xhigh judges ·
last_verified: 2026-09-29 (structural only; no pilot) · review_by: first real pilot or
a change to design-fix-plan-next's dispatch sites · changes: 0.1.1 (2026-10-08) names the
G3 closure gate on the confirm row and its investigator-handoff message, for core 0.4.0 ·
0.1.0 initial Claude Code
tier binding of design-fix-plan-next 0.3.2, one pinned agent definition per stage
