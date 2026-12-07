---
name: ticket-pipeline
description: The spine for executing a real work ticket (Jira/board item) end to end — Ticket Zero setup, validity gate, question register, evidence-first research with precedent gate, design, slice plan, risk-tiered review, and pack write-back. Use whenever a ticket lands or the user says "work this ticket / start PLEN-xxx / new assignment". Technology behavior comes from the bound pack (question sets, substrate bindings, volatile rules) — load it first. Do NOT use for un-ticketed proposals (vet family), pure knowledge building (harvest), or implementation of an approved plan (implement-slices / your dev channel).
user-invocable: true
---

# Ticket Pipeline — intake → evidence → plan → reviewed → written back

Phases are gated by durable artifacts in the case folder (`cases/<TICKET>/`), each with
a status header. Any phase can run in this session, a fresh session, or overnight — the
artifacts are the only channel. Ceremony scales with the risk tier (GUARDRAILS.md);
state the tier at intake.

## Phase 0 — Intake + Ticket Zero  →  `00-ticket.md` (sacred) + `01-ticket-zero.md`
Copy the ticket verbatim (never modified again). **Sizing:** trivial single-surface
work may take orchestrate's fast path instead of this full spine — say so and hand
off; the exit gate applies either way. Restate it in your own words + what's
ambiguous. Then Ticket Zero from the pack's process section:
- **Access check** — what this needs vs what the user has; TODO[ACCESS] with the exact
  request path (SailPoint item, form, owner) for gaps.
- **Worksurface** — WHERE this work happens (repo, console, dashboard, env) — verified,
  never assumed.
- **People** — owner, approver, the person to ask (from the pack; TODO[HUMAN] if unknown).
- **Five-minute briefing** — what this tech is, how WE use it, what the ticket actually
  asks, what done looks like, who to ask. This is the rockstar layer; write it every time.

## Phase 1 — Validity gate (🟢 cheap model, minutes)  →  `02-validity.md`
Is the ticket still true? Referenced systems/files/claims still current? Verdict:
`valid` → continue · `valid-scope-changed` → deep investigation first ·
`invalid-remediated` → stop, report back · `uncertain` → deep investigation
(fresh 🔴 pass, evidence-only) then route on its verdict.

## Phase 2 — Question register  →  `03-questions.md`
Seed from the pack's question set + universal categories (intent/acceptance · ownership
& source of truth · current vs desired state · environment & blast radius · identity &
permissions · secrets/data · failure modes · observability · rollout/rollback · docs).
Classify each answerable-by: repo-evidence · pack/docs · live read-only state · vendor
docs · **human**. Answer everything safely answerable FIRST; deliver ONE consolidated
human list. Blockers marked.

## Phase 3 — Research + precedent gate  →  `04-evidence.md`
Multi-dimensional: codebase/org first (gh org search, the pack's example repos), vendor
docs only where local evidence exposes the need, everything labeled by authority tier
and VERIFIED / SUPPORTED-INFERENCE / UNVERIFIED / CONFLICTING / STALE.
**Precedent gate (hard):** cite 2–3 org examples (repo + path) of this class of change,
or state "no precedent found in org" explicitly. Desired-vs-live disagreements are
reported as DRIFT, never silently resolved. Volatile facts fetched fresh per the pack —
never from cache.

## Phase 4 — Design  →  `05-design.md`
If the ticket carries a proposal → run the **vet2 gate** against the evidence (fresh
reviewer) before designing. Else design directly: assumption ledger (verified/
unverified/wrong + evidence) · approach + rejected alternatives · **premortem** (three
ways this could be wrong) · blast-radius section using the pack's substrate surfaces.
Tier T2+ → an architect-persona review (specialist agent bound to the pack) before planning.
**Split-audience rule:** the design doc carries reviewer-facing sections (problem,
evidence, plan, downstream, deliberate non-changes, design). Your claimed fields apply (case-conventions v4): `Utilities check:` on implementation,
`Smallest-change check:` at pre-flight, `Surprises:` at every close. Self-review log goes
to `<TICKET>.design.selfreview.md` — the verifying reviewer receives it as CLAIMS TO
AUDIT; the cold reviewer never sees it (kit/templates/case-conventions.md).

## Phase 5 — Plan  →  `06-plan.md`
Vertical slices in implement-slices format; per-slice blast radius with earned evidence;
substrate-correct verification (what "test" means for THIS tech) and rollback per slice;
🔴/🟢 routing per slice with one-line 🔴 justifications; risk checkpoints.

## Phase 6 — Review (risk-tiered)  →  `07-review.md`
T0 none · T1 one fresh diff-correctness pass (review skill, production profile at work)
· T2 one frozen-digest cycle containing every required diff/system/falsification lens
plus applicable specialists · T3 the same profile-derived panel plus explicit human
sign-off recorded. The cycle closes only through one consolidated fold, confirmation,
and the canonical cycle summary; one clean lens never substitutes for panel completion.
Convergence, eight-cycle outer ceiling/lower-budget precedence, and thrash rules follow
DOCTRINE §5–6. The plan author never closes findings.

## Phase 7 — Execute (human-gated)
Implementation happens through your dev channel (implement-slices or manual dispatch)
in a worktree, within the tier's ceremony. Git integration is default-denied; after the
required gates, a direct interactive grant may authorize task-scoped commits, pushes,
or draft-PR work under `kit/guardrails/INTERACTIVE-GIT-GRANTS.md`. This skill never
mutates beyond the workspace, and no Git grant authorizes a production change.

## Phase 7.5 — Exit gate (mandatory before any PR)
Run the **exit-gate** skill on the PR-shaped diff: cold, cross-model preferred, no
manifest. `pass` (no P0/P1, no must-rethink) → park the PR moment for the human by
default, or for the interactive lead when a direct grant covers it.
`changes-requested` → feedback-triage, fix, re-gate (two failures = park
needs-decision). After external reviews return: exit-gate Mounting B reconciles every
finding into the escape ledger. A direct draft-PR grant may authorize the interactive
lead to perform that PR moment after the gate passes.

## Phase 7.6 — Second-opinion counsel (when LANE `counsel: on`; T2+ default)
AFTER the exit gate passes, BEFORE the human's approval: one cross-model pass on the
FINALIZED plan/diff with the shaped dispatch — "Assess the approach. Is there a
materially better way? At most your top 3 material concerns. Do NOT produce a
findings sweep." Then the colloquy (case-conventions v4): disposition register → one
reply → hard stop at 2 rounds. Maintained dissents ride into the decision package
VERBATIM. Counsel is judgment, not another gap sweep — same-model fresh spawns
already did that work.

## Phase 8 — Evidence + write-back  →  `08-evidence-pack.md` + pack updates
Close the case: what was done, checks run, before/after, residual risk, follow-ups.
**Curator write-back:** what should the pack have known? New patterns (as `candidate`
with provenance), process facts, entry traps, anti-patterns → into the pack; misses →
the escalation ladder (doc / skill / wrapper / hook). Update the board via the steward
(verify-before-flip applies). A case isn't done until the write-back is.

## Stop conditions
Gate refusals stand · TODO[ACCESS]/[HUMAN] blockers → park with a downhill parking
note · tier ceiling exceeded mid-work → HALT the ticket and surface · never soften a
verdict to keep moving.

<!-- version: 0.3 · target: personal · model-stamp: fable-5 · last_verified: 2026-08-09 -->
