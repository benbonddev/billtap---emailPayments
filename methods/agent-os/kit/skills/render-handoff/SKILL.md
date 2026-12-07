---
name: render-handoff
description: Deterministic, residue-free handoff projection. Produce 08_HANDOFF.md from DESIGN.md and its digest-bound approval record, or render a marked pre-clearance review copy from DESIGN.md for the fa design core. Use at handoff review or render time, or to regenerate a handoff from a cleared design. The renderer copies the relevant sections verbatim.
user-invocable: true
kind: mechanical
---

# Render Handoff — mechanical projection, no judgment

## Conducted-stage mode (binding override)

With an `aos-stage-context-v1`, the released sibling `CONDUCTED-STAGE.json`
is the complete access/tool contract. Read only the approved design, approval record,
and released instruction bytes named by the context. Render the projection directly
to the reserved path beneath attempt `out/`; do not invoke the shell helper, inspect
application source, or write canonical dossier paths. The trusted runtime promotes the
completed projection.

Run the deterministic core:

```bash
python3 tools/render_handoff.py <workspace-dir> [--design F] [--approval F] [--out F]
```

> **Estate note (2026-08-15):** the helper scripts LIVE AT THE AGENT OS ROOT —
> `<AOS>/tools/render_handoff.py` and `<AOS>/tools/validate_missions.py` — run them
> from the agent-os root (`kit/` has no tools dir; do not look there). Only if a
> script is genuinely absent: perform the projection MANUALLY under the same
> contract — read ONLY the approved design and its approval record, copy (never
> paraphrase) into the handoff structure, and say so in your report. A missing
> helper is a friction note, never a park.

The agent's job is to gather the two inputs and assess the outcome — never to
paraphrase, improve, or summarize the design. Same inputs → identical bytes.

## Pre-clearance review copy (standalone)

```bash
python3 tools/render_handoff.py "$workspace" --review-copy --out "$workspace/07_CYCLES/C1.handoff.md"
```

Use the cycle's output name in `07_CYCLES/`. The script reads only `DESIGN.md` (or
`--design`) and copies the same Markdown body as the final handoff. The frontmatter
identifies the file as `aos-handoff-review-v1`, records the design digest, and marks
approval pending. This file is a review input. The official `08_HANDOFF.md` still
requires the matching approval record.

## The two-input law for the implementation handoff (cycle-4 F2)

1. **`DESIGN.md`** — the only semantic source. The script never opens research, cycles,
   the gate, or the preflight, so process residue cannot leak into the handoff.
2. **The approval record** (`APPROVAL.yaml`, `aos-approval-record-v1`) — the state
   authority, digest-bound to the exact design bytes. Written at freeze
   (`state: review-cleared`); the human's recorded acceptance updates it
   (`state: approved`, `approved_by`, `approved_at`). Case-mounted, the trusted case
   approval artifact plays this role: the case-transition core writes
   `<case>/decisions/APPROVAL.yaml` when the design gate resolves acted-on —
   invoke with `--design <case>/design/DESIGN.md --approval
   <case>/decisions/APPROVAL.yaml`, never with the design workspace's rich
   review-cleared record (frozen worker testimony).

**The record is the authority; the handoff stamp is a projection.** Approval re-renders
the handoff; downstream execution (`implement-slices`, the developer stage) verifies the
record, not the stamp. A review-cleared handoff is a candidate, not a green light.

## Refusals (nothing is written on refusal)

- **Stale approval** — the record's `design_digest` does not match the current
  `DESIGN.md` bytes: stale approval is not approval; re-clear or re-approve the current
  bytes (exit 2).
- Missing/invalid record, missing `approved_by`/`approved_at` on an approved state
  (exit 2).
- Design missing a required section (`## Slices`, `## Contracts`) — not renderable; fix
  the design, don't fake the handoff (exit 1).
- **Unmapped H2 heading** — a section whose heading matches no canonical name and is not
  a registered design-only section (Decisions, Requirements trace, …): refused with the
  heading named, because a silent drop would ship an incomplete handoff that looks
  complete (exit 1). Parenthetical decoration on canonical names is fine
  (`## Contracts (seams — exact)` maps to Contracts).

## What the handoff carries (and what it deliberately doesn't)

Copied **verbatim**, claim labels intact: Overview · Scope · Non-goals · Conventions ·
Contracts/Seams · **Slices** (intent, files, contracts, consumers, blast radius, tests,
ship criterion, depends-on) · Required Downstream Updates · Verified Safe Without
Changes · Critical Path · Risk Checkpoints · Residual Risks/Assumptions (flip costs are
developer-relevant).

Deliberately **not** copied: Decisions rationale, Current/Target state narrative, and
every workspace artifact — the header links the design digest instead. Re-ground,
don't archaeologize.

## Degraded mode (no python available)

Hand-render by the same rules: verify the record's digest against `DESIGN.md`
(`shasum -a 256`), refuse on mismatch, copy exactly the sections above verbatim, stamp
the header from the record. State in the header that it was hand-rendered.

## Entry traps

- **"Just render it, we'll approve later"** with no record at all → refuse; write the
  `review-cleared` record first — the state must exist before its projection.
- **"Touch up the wording while rendering"** → never; this skill has no judgment. A
  wording problem is a design edit → new digest → re-clear.
- **The design was edited after approval** → that is the stale-digest refusal working;
  do not re-stamp old approval onto new bytes.

---
version: 0.1.0 · model-stamp: fable · last_verified: 2026-08-14
