---
name: vet3-plan
description: Design the implementation plan for a proposal that has CLEARED the vet2 architecture gate — vertical slices, per-slice blast radius, integration contracts, downstream consumers, risk-early sequencing. Use after a cleared 02_GATE_VERDICT.md, when the user explicitly confirms the approach was already agreed, or as the design step mounted inside /design-fix-plan (writing the slice plan into that skill's per-bug fix-plan folder). REFUSES to run without gate clearance — that refusal is by design. Do NOT use for un-gated ideas (vet2-gate first), tickets needing research (the design cores' move 1), or confirmed bugs (fix-fully). Produces 03_SLICE_PLAN.md in $implement-slices-compatible format.
user-invocable: true
kind: instructions
---

# Vet Phase 3 — Design the Implementation Plan

Turn the agreed approach into a slice-structured plan a developer or agent can execute.
You sequence and specify; you do not relitigate the gate, and you do not implement.
The altitude contract governs precision (`_shared/altitude-contract.md`): exact at the
seams, altitude inside the slice, claim labels on every factual claim.

## Hard gate (non-negotiable)

Before anything else, read `02_GATE_VERDICT.md`:
- `status: cleared` → proceed, planning exactly what the verdict + Resolution Record authorize.
- `needs-decision` / missing → **STOP.** Output one line: which decision is missing and
  where to record it. If invoked standalone with no artifacts, ask the user to confirm
  the agreed approach explicitly and record their answer verbatim at the top of your plan
  under `## Gate Basis (user-confirmed inline)`. Never infer clearance from enthusiasm.
- Verdict was (c): plan the **better-aligned approach** only if the Resolution Record
  authorizes it — directional changes are user decisions.

## Inputs

`02_GATE_VERDICT.md` (authority for WHAT is being built) + `01_ARCH_MAP.md` (authority
for the terrain) + the proposal. A caller may supply a workspace, an exact
`output_path`, or both. Either is a caller destination and forbids Agent OS rediscovery.
When only `output_path` is supplied, use its containing directory as the input workspace;
otherwise read inputs from the supplied workspace. Write to the exact output path, or
default to `03_SLICE_PLAN.md` in the supplied workspace. Honor the caller destination
exactly and do not resolve or create a second workspace. If an existing plan clearly
belongs to unrelated work, stop before overwriting and ask one concise lineage question;
never silently substitute another path.

Without either caller destination, resolve Agent OS from a caller-supplied root/project, then
`AGENT_OS_ROOT` plus the registered project mapping, then a directory at or beside the
repository root that contains `os-config.yaml`. Never accept a directory solely because
it is named `agent-os`. Use the registered current project. If the root
or registered project cannot be determined, ask one concise path/project question and
stop writing. Never fall back to `./vetting/`, `docs/`, or another source-repository
directory.

The standalone default workspace is
`<agent-os-root>/projects/<project>/workspaces/vetting/<topic-slug>/`. Continue there
only when its gate/map artifacts clearly bind to the same proposal lineage. If a default
same-slug folder belongs to unrelated work, preserve it and allocate the next readable,
collision-free slug; the hard gate still applies in that new folder. If the map is stale
(anchors moved, files renamed), re-verify the affected sections before planning on it.

## Planning doctrine

- **Vertical slices** — each independently shippable and testable, with: intent, file
  targets, contracts touched, tests/validation, dependencies, ship criterion. This is
  `$implement-slices` input format on purpose.
- **Per-slice blast radius** — what it touches and could break, with evidence. "None —
  new file, no consumers" is valid and must be earned by search, not assumed.
- **Every integration point and its contract** — shape, nullability, ordering, error
  behavior, persistence/serialization, backward compatibility. Name downstream consumers
  and required downstream updates explicitly. Existing-contract shapes carry verification
  citations — read, never remembered.
- **Migration & compatibility** — data migrations, rollout/rollback, flag strategy where
  relevant.
- **Risk-early sequencing** — risky/uncertain slices first so problems surface before
  dependent work exists. State the sequencing rationale.
- **Concrete at the seams** — files, functions, order of operations where consumers
  meet. No vague phases. If the design isn't specific enough to name files, that is a
  gate/design gap: flag it, don't invent. Interiors follow the resolution ladder — depth
  ≥ 2 slices get intent + contract + ship criterion only.
- **Model routing (plan-time rationing):** mark each slice 🔴 (judgment-dense —
  judge-tier) or 🟢 (mechanical — evidence-tier), with one-line justification for
  every 🔴.

## Output — write `03_SLICE_PLAN.md`

Write to the caller's exact `output_path`, else under the caller-supplied filename in its
workspace (/design-fix-plan requests `<slug>.fix_plan.md`), else
`03_SLICE_PLAN.md` in the resolved standalone workspace.

```markdown
---
phase: vet3
status: completed | blocked
gate_basis: cleared-verdict | user-confirmed-inline
date: [YYYY-MM-DD]
---

# Implementation Plan: [title]

## Overview
[what's being built + approach, 2-3 sentences]

## Sequencing Rationale
[why this order; what de-risks early]

### Slice 1: [name]  [🔴|🟢]
- Intent:
- Files: [create|modify list]
- Contracts touched:
- Downstream consumers affected:
- Migration/compat notes:
- Blast radius: [+ evidence]
- Tests / validation:
- Ship criterion:
- Depends on: —

### Slice 2: [name]  [🔴|🟢]
[...]

## Required Downstream Updates
[consumer → change → owning slice]

## Verified Safe Without Changes
[searched areas that need nothing, and why]

## Open Assumptions Carried Into Implementation
[each with the check that would settle it]
```

## Composition

Unlike the delegated recon and the delegated blind gate, vet3 is the **designer's own
work** — when mounted, run it **inline** (the main agent), never as a delegated
subagent: the slice decisions, sequencing, and contract calls are the through-line the
designer must hold. Consume `01_ARCH_MAP.md` and `02_GATE_VERDICT.md` from the caller's
workspace, and write the plan there under the caller's filename without Agent OS
rediscovery. Keep the slice schema aligned with what /implement-slices-fable parses;
where the mounting skill defines extra per-slice fields (an implementer-stamped Status,
`[keystone]` markers, an explicit Items list), include them. The design cores absorb
this doctrine as their move 3b — this skill remains the standalone entry point to the
same contracts.

## Rules

- Write only the plan file. No code edits, no commits.
- Do not re-derive or second-guess the gate's architectural decisions; if planning
  exposes a genuine ordering-vs-architecture conflict, mark `status: blocked` with the
  conflict named — don't silently redesign.
- Hand off forward-only: the plan must stand alone for a fresh implementer with the map.
