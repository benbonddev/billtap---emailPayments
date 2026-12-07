---
name: guided-change
description: Read-only-first copilot for console and cloud changes — the agent inspects live state through verified connections, guides the HUMAN step-by-step against the pack's approved pattern, and a second fresh agent reviews the intended change BEFORE the human hits save/submit. Use for any GCP, Apigee, Akamai, Azure, or console-managed change where the user executes and wants expert guidance plus a pre-submit check ("guide me through this GCP setup", "walk me through the Apigee change", "review before I hit save"). Do NOT use where changes ride code+CI (ticket-pipeline) — this skill is for human-at-the-controls surfaces. The agent NEVER executes mutations.
user-invocable: true
---

# Guided Change — expert beside you, hands off the controls

The newcomer-protection skill: your blind spots in a domain are covered by the pack's
knowledge, the agent's honesty about its own footing, and a second-agent gate before
anything irreversible happens. Default tier: T2.

## Phases
1. **Ground (read-only).** Via the system's verified connection (connections.yaml
   channel; viewer-posture credentials), inspect the CURRENT live state of the target:
   `gcloud describe/list`, console walk (browser-operator rules for Akamai-class),
   config exports. Record the rollback anchor NOW (current revision/version/value)
   before anything else. Everything cited with command/console provenance.
2. **Compare.** Live state vs the pack's approved pattern + Definition of Done. Output
   the delta: what the change must touch, what it must NOT touch, blast-radius
   surfaces per the pack's substrate bindings. Footing labels mandatory: each guidance
   claim marked OBSERVED / VERIFIED / RESEARCHED / ASSUMED — proceeding on ASSUMED is
   flagged to you in bold, never silent.
3. **Guide.** Step-by-step walk, one step at a time, human executes every mutation.
   Each step: exact field/command, expected result, how to verify it took, and the
   abort path. The agent watches (fresh reads between steps where possible) and calls
   out divergence immediately.
4. **Pre-submit gate.** Before the final save/apply/activate: a FRESH second agent
   receives ONLY: the intended change summary, the live-state evidence, the rollback
   anchor, and the pack checklist — and verdicts `proceed | stop | proceed-with-notes`.
   A `stop` is sovereign until resolved. (This is your "another agent reviews before I
   hit submit," made standard.)
5. **Evidence pack.** After: post-state read, before/after delta, rollback anchor,
   DoD checklist ticked, residual risks → `cases/<TICKET>/<TICKET>.guided-change.md`.
   Write-back: anything learned → pack gotchas/[OBSERVED].

## Rules
Agent posture is READ-ONLY throughout — it never types into mutation fields, never
runs mutating commands, even if asked mid-flow ("just do it for me" → decline, cite
this rule, keep guiding). Prod activations additionally require the pack's approver
per §3 (T3). Screenshots redacted before landing in files.

## Entry traps
- No verified read connection for the target system → run `init connections` first;
  guiding blind from memory is exactly the failure this skill exists to prevent.
- Rollback anchor unrecordable → STOP at phase 1; a change with no recorded way back
  is a `needs-decision` for the human, not a step 3.
<!-- version: 0.1 · target: personal · model-stamp: fable-5 · last_verified: 2026-07-21 -->
