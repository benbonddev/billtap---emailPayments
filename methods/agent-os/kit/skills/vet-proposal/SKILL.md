---
name: vet-proposal
description: End-to-end vetting of a proposal against an existing architecture in one session — ground, gate, plan, red-team — with fresh independent subagents at the two judgment points. Use whenever the user has an idea, proposal, RFC, "what if we", or suggested change targeting an existing codebase and wants it validated and planned; use even when the idea sounds obviously good, because the gate exists precisely for confident ideas. Do NOT use for confirmed bugs (fix-fully), tickets needing from-scratch research (plan1–4), reviewing code diffs ($review), or already-approved plans (implement-slices). For maximum context quarantine or overnight sweeps, use the vet1–vet4 skills as separate sessions instead.
user-invocable: true
---

# Vet Proposal — Integrated Run

Run the four-phase vet workflow in one session. You own the through-line: grounding,
artifact relay, dispatching fresh subagents at judgment points, and adjudicating their
outputs. The hard rule this skill exists to enforce: **Phases 1–2 decide whether and how
the idea fits before Phase 3 designs anything.** You may not preview, sketch, or hint at
a plan before the gate clears — not even as "just thinking ahead."

## Inputs

The proposal (pasted or path) + target area. Optional: workspace path
(default `./vetting/<topic-slug>/`), risk notes, prior artifacts to resume from.
Resume rule: if numbered artifacts already exist in the workspace, INIT from them —
verify their anchors still hold, then continue at the first missing/uncleared phase.
Never re-bootstrap completed phases.

## Subagent policy

Fresh subagents are **blocking gates** at Phase 2 and Phase 4 — never reuse one agent
for both, never let a required review run "in the background" while you proceed.

- **Phase 1 scouts (🟢, optional):** read-only recon (e.g. `fable-scout`) for call sites,
  usages, coverage. You still read load-bearing files firsthand.
- **Phase 2 gate reviewer (🔴, required):** fresh subagent running `vet2-gate`. Receives
  the current proposal artifact per the minimal reviewer handoff; you save its returned
  review as `02_GATE_VERDICT.md`. The artifact contains the proposal and repository location.
- **Phase 4 red team (🔴, required):** fresh subagent running `vet4-redteam`. Receives
  `03_SLICE_PLAN.md` per the minimal reviewer handoff; you save its returned review as `04_REDTEAM.md`.
  The map, previous gate verdict and author analysis stay with you.

If required independent dispatch is unavailable, preserve the work and report the
capability blocker. Self-review cannot clear an independent gate.

## Workflow

### Phase 0 — Intake & ceremony sizing
Restate the proposal in your own words + what's ambiguous (one clarifying question max).
Size the ceremony: **light** (small, additive, low blast radius → compressed grounding,
single red-team pass) or **standard** or **heavy** (shared contracts / persistence /
security / money / prod-adjacent → full grounding, specialist panel in Phase 4).
State the no-edit, no-commit guarantee: this workflow ends at a reviewed plan.

### Phase 1 — Ground (per `vet1-ground`)
Map components, patterns, boundaries, constraints, uncertainties → `01_ARCH_MAP.md`.
Form no opinion of the proposal while mapping. If load-bearing uncertainties surface,
bring them to the user before gating — a gate on a guessed map is theater.

### Phase 2 — Gate (fresh subagent, per `vet2-gate`)
Dispatch; wait; read `02_GATE_VERDICT.md`.
- **(a) fits-as-is** → proceed to Phase 3.
- **(b)/(d)** → bring the minimal change / missing elements to the user as a decision.
  Record their answer in the Resolution Record; ONE re-gate maximum, then proceed or stop.
- **(c) wrong-direction** → STOP and present the conflict + better-aligned approach.
  Planning the alternative requires the user's explicit go — directional changes are
  user decisions. Do not auto-pivot.
Adjudicate the gate like any review: verify its evidence before acting on it; if you
reject a gate finding, say why with evidence — never silently override.

### Phase 3 — Plan (you, per `vet3-plan`)
Only with `status: cleared`. Vertical slices in `$implement-slices` format, per-slice
blast radius with earned evidence, integration contracts, downstream updates, risk-early
sequencing, 🔴/🟢 model routing per slice → `03_SLICE_PLAN.md`.

### Phase 4 — Red team (fresh subagent, per `vet4-redteam`)
Before dispatch, snapshot the effective maximum as the minimum of 8 and every lower
gate/LANE/profile/time/model/cost/dispatch budget, with source/digest in the cycle
summary. For each substantive cycle:

1. checkpoint the current `03_SLICE_PLAN.md` digest and allocate monotonic lineage/
   round/cycle IDs;
2. dispatch every profile-required opening vet4/specialist pass against that exact
   digest and retain immutable testimony files;
3. run feedback-triage once over the complete panel, producing one consolidated finding
   set and delta;
4. make one coherent fold into the same `03_SLICE_PLAN.md`, append its running changelog,
   and checkpoint the fold digest;
5. dispatch one fresh confirmation against the fold digest; and
6. mechanically validate and write the immutable cycle summary per case-conventions.

A clean confirmation ends immediately. A blocking confirmation never triggers another
fold inside that cycle. After a blocking result, apply the upstream correction/reframe/
material evidence or Ben decision, checkpoint the proposed successor digest, then invoke
feedback-triage's successor-admission mounting. Cycle N+1 may dispatch only when that
immutable admission record proves complete dispositions plus mechanical strict shrink,
a triage-backed falsifiable corrected premise, or an authenticated Ben decision, with no
thrash/HALT/human/tighter-budget stop. Otherwise park with the decision owner. Runtime/
session/file changes never reset the lineage; cycle 9 is refused. The design/plan remains
one evolving file—only review testimony, summaries, and admission records are sequential.

### Phase 5 — Deliver
Compact final state to the user: verdict trail (gate verdict → red-team verdict),
artifact paths, open decisions, residual risks accepted, and the recommended next
dispatch (usually `$implement-slices` on `03_SLICE_PLAN.md` — a separate session).

## Output contract (chat summary headings)

```markdown
## Intake & Ceremony
## Grounding Summary        [+ questions raised]
## Gate                      [verdict, rounds, resolution]
## Plan                      [slices, 🔴/🟢 split]
## Red Team                  [verdict, cycles, open items]
## Final State               [artifacts, decisions needed, recommended next dispatch]
```

## Stop conditions

Stop and hand back when: gate is `needs-decision` and the user hasn't decided ·
verdict (c) awaits a directional call · red team hits its cycle budget or thrash rule ·
grounding is blocked from the code it needs · any phase's artifact cannot honestly
reach its status. Never soften a verdict to finish the run.

<!-- version: 0.3 · target: personal · model-stamp: fable-5 · last_verified: 2026-08-09 -->
