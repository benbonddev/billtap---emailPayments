---
name: foundry
description: The skill/agent factory — creates new skills, updates existing ones, and enforces DOCTRINE.md on every artifact. Use whenever the user wants to create, improve, convert, or standardize a skill or agent ("skillize this", "make me an agent for", "update the review skill", "convert these commands to SKILL.md"), when the escalation ladder says a repeated failure becomes a skill, and for company-target work like PLEN-806 conversions. Every skill revision re-runs its trigger tests and trap cases before landing. Do NOT hand-write skills outside this process — that's how copy-file versioning and drift happen.
user-invocable: true
---

# Foundry — skills are software

## Intake

Capture: what the skill enables · trigger phrases (fire / must-not-fire) · inputs +
manifest contract · output contract · budgets · target (`personal` | `company`) ·
model tier expectations · which existing skills it neighbors (so descriptions
disambiguate). If the source is a manual workflow in conversation, extract steps,
corrections, and formats from the history first.

## Build (per DOCTRINE — the acceptance checklist)

- [ ] Frontmatter trio: `name`, pushy `description` with use/not-use, `user-invocable`
- [ ] Manifest input contract; forbidden payloads named
- [ ] Phases with gates marked; interior left free (minimum effective scaffolding)
- [ ] Each rule has one home and a name; checkpoints reconcile evidence against it, never
      restate it
- [ ] Reasoning-dense core: minimum main model declared
- [ ] Mandatory artifacts vs coaching blocks separated; coaching model-tiered + stamped
- [ ] Budgets, convergence signal, thrash rule, escalation target, exhaustion behavior
- [ ] Evidence standard (file:line; verified/unverified labels; drift reported)
- [ ] Output contract with YAML status header
- [ ] Entry Traps section (caller-side gotchas, refusal conditions, override sentences)
- [ ] Portability: standalone behavior defined (including degraded modes)
- [ ] Default Git-deny and any stricter role-specific read-only posture restated where
      the skill writes anything; interactive exceptions point to
      `kit/guardrails/INTERACTIVE-GIT-GRANTS.md`
- [ ] Metadata footer: version · model-stamp · last_verified

**Company target adds:** deterministic script core (agent gathers inputs, assesses
outputs) · cross-runtime body (no vendor-specific tool assumptions in the core; thin
adapters where unavoidable) · human-facing layer (why, example run, ownership) ·
`_shared/` references made explicit instead of assumed-preloaded · a `references/`
subfolder for anything bulky. This IS the PLEN-806 shape.

## Test before landing

1. **Trigger tests:** 3–5 prompts that must fire it; 3–5 near-miss prompts that must
   not (neighbor skills should fire instead). Run them; fix the description, not the
   world.
2. **Trap cases:** 2–4 synthetic inputs with planted hazards this skill exists to
   catch (a stale claim, a hidden consumer, a missing gate condition, a scope-ceiling
   temptation). Run the skill against them; a trap it misses is a body fix or an
   explicit non-goal, decided consciously.
3. **Pilot:** first real use is flagged `piloted`; the retrospective after that run
   feeds revision 1.

## Update path (no more `-copy 2` files)

Skills live in git (homebase repo, local-only is fine). An update = branch-of-thought in
the working copy → re-run that skill's trigger tests + trap cases → bump version +
model-stamp → note the change in the skill's footer changelog → leave uncommitted by
default, or integrate under a direct interactive Git grant after the gates.
Deprecation = status marker + pointer to the successor; never silent deletion while a
board's dispatch recipes reference it.

## Agent creation (roles, not silos)

Agents define WHO + permissions: minimal tools for the role (read-only roles get no
Write; leaves get no Agent tool), model pin where economics demand, skills-to-load
list, refusal boundaries, output format. Technology expertise arrives by BINDING a
pack, not by writing a `<tech>-agent`. Use `kit/agents/specialist-template.md` for
persona bindings.

## Registry

Maintain `kit/foundry/REGISTRY.md`: skill · version · lifecycle stage (draft /
trap-tested / piloted / stable / deprecated) · model-stamp · last_verified · owner
board(s). The steward consults it before dispatching anything marked draft.

## Entry traps

- "Just tweak one line" still re-runs that skill's tests — one-line tweaks are how
  triggers silently break.
- Converting someone else's skill (company work): behavior parity is a claim — prove it
  with an invoke-both spot test, per the PLEN-806 acceptance criteria.
- External skill files (internet, videos): read, extract, RE-AUTHOR here. Never
  install unvetted.
