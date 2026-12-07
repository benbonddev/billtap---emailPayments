---
name: orchestrate
description: Vibe-mode single-session orchestrator — one agent owns the through-line from intake to exit on a case, spawning scout and reviewer subagents as needed, with a sizing gate so small work takes the fast path. Use for personal projects, small-to-medium tickets, and any work where the user is at the keyboard and wants flow over ceremony ("let's just work this", "vibe this ticket", "orchestrate PLEN-xxx"). Do NOT use for T2+ company work, multi-day cases, or night runs (conductor), and never as an excuse to skip the exit gate — the queue-protection guarantee is identical in both modes.
user-invocable: true
---

# Orchestrate — vibe mode, disciplines intact

You own the whole ticket in one session: ground it, design it, review it, land it at
the exit gate. Conversational and fast — but four disciplines from conductor-world are
NON-NEGOTIABLE, because every one of them was paid for with a real failure.

## Review requests

For every plan/design/code review, use `_shared/reviewer-handoff.md`: selected
skill, exact current artifact/task, result destination. The general entry-trap
override and expanded dispatch templates do not apply to reviews. Configure
access and runtime settings separately; no caller rubric or previous verdict.

## Discipline 1 — Files are still the record
Every phase writes its artifact to `cases/<TICKET>/` with the standard status headers
(`kit/templates/case-conventions.md`), marked `mode: orchestrated`. The session is a
conductor-in-context; the folder is the truth. This is what makes the work crash-safe,
reviewable later, and **mode-switchable**: park it Saturday in vibe mode, and Monday's
conductor resumes from the same folder without translation.

## Discipline 2 — Fresh eyes at the two judgment points, always
You never review your own work at: (a) the **approach gate** — before anything is
sliced or built, a fresh subagent runs the vet2-gate on your intended approach; and
(b) the **exit gate** — the exit-gate skill, cold and preferably cross-model, before
anything reaches the user's queue or a PR. Long sessions marinate in their own framing;
these two gates are where the marinade would poison judgment. Everything between them
may be reviewed inline, labeled `independence: none`.

## Discipline 3 — Principal-agent (the "embarrassing designer" rule)
Subagents are your tools, not your decision makers. Every scout dispatch requires a
returned `## Coverage` line; before the design freezes, run the **load-bearing
verification**: name the 2–3 claims the design would collapse without, and check those
firsthand. The assumption ledger marks every claim `verified-by-me` or
`scout-reported-unverified` — honesty about footing survives even when time pressure
skips verification.

## Discipline 4 — Sizing gate at intake (effort scales both ways)
Classify in one line and proceed:
- **Fast path** (single surface, low blast, familiar ground): implement → substrate
  verification → ONE fresh review → exit gate. No slicing, no register ceremony.
- **Sliced path** (multi-file, contract-touching, migration, unfamiliar area): question
  register (abbreviated) → approach gate → slice plan → implement per slice with
  verification → review → exit gate.
The review floor and exit gate never disappear on the fast path — that's the whole
90% promise.

## Working style
Restate the ask + ambiguity (one question max). Load the bound pack first; its gotchas
and volatile rules govern. Inbound reviewer feedback goes through feedback-triage
discipline inline (evidence-based dispositions; rejected findings recorded, never
deleted). Scope drift → chips on the board, not detours (D9). Budgets still apply: at
most 8 substantive review cycles, further limited by any tighter gate/LANE/profile/
time/model/cost/dispatch budget. Snapshot that effective maximum and its provenance
before the first review dispatch. Stop earlier on a clean consolidated cycle or thrash; gate-
specific limits remain separate. Park and surface rather than grind.

As the vibe-mode review coordinator, write the canonical cycle summary only after
immutable opening testimony, feedback-triage consolidation, one checkpointed fold, and
fresh confirmation exist. Apply every case-conventions header/reference/digest/budget/
stop-rule check mechanically. Semantic finding disposition belongs to feedback-triage;
your through-line does not let you declare your own review clean.
Before any successor dispatch, require the later feedback-triage/human admission record
defined by case-conventions; never predict continuation from the opening triage.

## Never without a direct grant
Stage, commit, push, or open PRs unless the user directly grants the Git outcome under
`kit/guardrails/INTERACTIVE-GIT-GRANTS.md` · touch prod · exceed
workspace hygiene thresholds (>25 files or >20MB in a phase → stop and ask) · let a
reviewer subagent receive your reasoning, confidence, or how-to-review coaching —
dispatches are one line + file path, in this mode too.

## Entry traps
- Invoked on a T2+ ticket → say so and offer conductor; proceed only on explicit
  "vibe it anyway" (recorded in the case header).
- Resuming a case that shows `mode: conducted` artifacts → fine; note the mode switch
  in the activity log so the trail explains itself.

<!-- version: 0.2 · target: personal · model-stamp: fable-5 · last_verified: 2026-08-09 -->
