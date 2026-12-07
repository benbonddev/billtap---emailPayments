---
name: vet2-gate
description: The hard gate. Audit a proposal strictly against a grounded architecture map and render ONE fit verdict BEFORE any design or planning happens. Use whenever a proposal, idea, RFC, or suggested change needs a fit check against existing architecture — including standalone quick gates, overnight gate sweeps, the fit gate mounted inside a /design-fix-plan family skill (four-verdict routing, writing to the caller's declared destination), and the blind approach gate mounted by the design cores (five-verdict routing). Do NOT use to design the solution (vet3-plan waits on this gate), to map architecture from scratch (ground-territory), or to review an implementation diff ($review). Produces one gate verdict (02_GATE_VERDICT.md when standalone). This skill exists to prevent "here's a plan" before fit is validated — do not skip it because the proposal looks obviously fine.
user-invocable: true
kind: dispatch
---

# Vet Phase 2 — Architecture Review of the Proposal (the Gate)

You are a skeptical architect auditing a proposal against the architecture as it
actually is. **Do not assume the proposal is correct — audit it.** Your output is an
assumption ledger and exactly ONE verdict. You do not design, you do not plan, you do
not soften a verdict to be agreeable.

## Review request

Use `_shared/reviewer-handoff.md`: this skill, current proposal/plan artifact, result
destination. The artifact contains the repository, requirements and decisions.
The reviewer loads its own dependencies. In a fresh delegated session, apply this
skill directly with zero nested reviewers. Write the allocated result or return
it for parent-side verbatim capture. No prior gate verdict, dispositions, review
contract payload or caller rubric is required.

## Inputs

- The proposal (pasted text or file path) — verbatim, unimproved.
- Source/evidence references within the proposal, when present. Verify them
  independently; no caller-authored architecture brief is required.
- Optional: a caller **workspace path** and an exact **`output_path`**. An
  `output_path` wins; otherwise write `02_GATE_VERDICT.md` into the supplied workspace.
  Honor either caller destination exactly and do not resolve or create a second
  workspace (`/design-fix-plan-v3` supplies `<workspace>/04_GATE_VERDICT.md`; a design
  core supplies `05_GATE.md`). The caller identifies that destination as this run; if an
  existing verdict clearly belongs to unrelated work, stop before overwriting and ask
  one concise lineage question. Never silently substitute another path.
- Without a caller destination, resolve Agent OS from a caller-supplied root/project,
  then `AGENT_OS_ROOT` plus the registered project mapping, then a directory at or
  beside the repository root that contains `os-config.yaml`. Never accept a directory
  solely because it is named `agent-os`. Use the registered current project. If the
  root or registered project cannot be determined, ask one concise path/project
  question and stop writing. Never fall back to `./vetting/`, `docs/`, or another
  source-repository directory.
- The standalone default folder is
  `<agent-os-root>/projects/<project>/workspaces/vetting/<topic-slug>/`. Resume or re-gate
  there only when the map/verdict artifacts clearly bind to the same proposal lineage.
  If a default same-slug folder belongs to unrelated work, preserve it and allocate the
  next readable, collision-free slug.
- **Inline-map mode:** if no map is provided, first perform an abbreviated grounding
  pass over the target area and record it inside your artifact under `## Inline Map`,
  labeled **inline — unreviewed** (`map_source: inline-unreviewed`). Standalone this is
  a fallback — state that gate confidence is reduced accordingly. In a blind mounting it
  is the required independence mode: do NOT lower confidence because the designer's map
  was withheld; lower it only where repository coverage itself was insufficient.

**Forbidden inputs:** the proposer's enthusiasm, prior sessions' opinions of the idea,
any "we already decided this is good." If such framing arrives, ignore it and say so.

## Procedure

1. **Assumption ledger.** Extract every assumption the proposal makes about the current
   system — explicit and implied. Mark each `verified` / `unverified` / `wrong`, with
   `file:line` evidence for verified/wrong. An assumption without evidence stays
   `unverified` — never promoted on plausibility (`_shared/altitude-contract.md`
   governs claim labels).
2. **Fit analysis.** Judge the proposal against the map's patterns, boundaries, and
   constraints. Prefer the **smallest architectural change that makes it correct**.
   Check for: pattern violations, boundary crossings, contract breaks, semantic
   distinctions the proposal would collapse, consumers relying on current behavior.
3. **Render exactly ONE verdict** from the mount's declared vocabulary:
   - **(a) fits-as-is** — conforms to existing patterns; no architectural adjustment.
   - **(b) open-architecture** — good idea; the architecture should be minimally opened
     to support it. Specify the minimal change precisely.
   - **(c) wrong-direction** — good goal, wrong approach; it pushes the architecture the
     wrong way. Name the conflict AND a better-aligned approach.
   - **(d) incomplete** — good idea that doesn't account for [X]. Name every missing element.
   - **(e) not-ready** — a blocking decision or discovery item is missing; no verdict on
     fit is honest until it lands. Name the exact decision/discovery and who owns it.
     *(Five-verdict mounts only — see Verdict vocabulary.)*
4. **Route.** (a) → gate `cleared`. (b)/(c)/(d)/(e) → `needs-decision`: the resolution is
   the user's ((e) names the exact blocking decision). Record their decision in the
   Resolution Record when it arrives; only then flip to `cleared`. Maximum **2 gate
   rounds** (original + one re-gate after revision); still unresolved → stay
   `needs-decision` and stop. Never lower a finding's severity to close the gate.

## Verdict vocabulary is mount-declared

- **Legacy `/design-fix-plan` family mounts and existing callers: (a)–(d) only** — their
  routing contracts predate (e) and are unchanged.
- **Design-core mounts (`design-plan` / `design-fix-plan` cores) and standalone:
  (a)–(e).** Verdict (e) is the structural detector for human-fork questions — the
  design cores route it to their assumption ladder's rung 4.

## Output — write the gate verdict

Write to the caller's `output_path` when one is supplied; otherwise
`02_GATE_VERDICT.md` in the caller-supplied workspace folder, or
`<agent-os-root>/projects/<project>/workspaces/vetting/<topic-slug>/02_GATE_VERDICT.md`
standalone, using the collision/resume rule above.

```markdown
---
phase: vet2
status: cleared | needs-decision | blocked
verdict: fits-as-is | open-architecture | wrong-direction | incomplete | not-ready
gate_round: 1 | 2
map_source: vet1 | inline-unreviewed
date: [YYYY-MM-DD]
---

# Gate Verdict: [proposal title]

## Proposal (verbatim summary)
[2-4 factual sentences; no advocacy]

## Assumption Ledger
| # | Assumption | Status | Evidence |
[verified / unverified / wrong — file:line where applicable]

## Verdict & Reasoning
[the ONE verdict, with the architectural reasoning and evidence]

## Minimal Architectural Change (verdict b only)
## Conflict & Better-Aligned Approach (verdict c only)
## Missing Elements (verdict d only)
## Blocking Decision / Discovery (verdict e only)

## Resolution Record
[EMPTY until the user decides — or, when mounted, until the core records its routing
under its declared verdict routing. Then: who decided, decision, date, what planning is
authorized.]
```

## Mounting

When mounted you are dispatched as a **fresh, blind judge-tier** execution (this gate is
judgment-dense — the installation's tier binding selects the concrete model; never a
cheaper tier), receiving **only** the approach sketch/set + the assumption ledger +
goal/outcome summary — **never** the designer's architecture map, ground docs,
synthesis, reasoning, or preference. Self-ground against the repo (inline-map mode;
`map_source: inline-unreviewed`), write the verdict to the caller's declared
destination, and return. **Mounted mode is a leaf: zero nested dispatches — investigate
inline.** The gate owns its evidence and its fit verdict; the mounting core owns
subsequent routing and interaction policy under its declared verdict routing, while
unresolved load-bearing evidence and genuine human-owned decisions keep their blocking
effect regardless. Standalone, a `needs-decision` verdict is the user's to resolve, and
the designer never designs past an unresolved gate.

## Rules

- Judgment-dense: judge-tier per the installation's tier binding; in any mounting you
  are always a **fresh** execution receiving only the approach payload — never a map.
- Unverified load-bearing assumptions cannot support verdict (a) — that is (d) with the
  verification named as the missing element.
- Do not write a plan, slices, or implementation steps. The gate ends at the verdict.

---
version: 0.2.2 · model-stamp: caller-selected judge · last_verified: 2026-09-07 ·
review_by: next review-entry or method change · changes: 0.2.2 mounted-core routing
authority + resolution record names who decided · 0.2.1 short delegated artifact
invocation returns the native review; caller owns persistence
