---
name: exit-gate
description: The queue-protection gate — a COLD, preferably cross-model review of the PR-shaped diff that every piece of work must survive before it reaches the user's queue or a pull request, plus the escape-ledger reconciliation after external reviews (GitHub Copilot etc.) that turns every escaped finding into a system improvement. Use as the final phase of every pipeline (conductor and orchestrate both), and after any external review returns findings ("reconcile the Copilot review"). Do NOT use for mid-pipeline reviews (review-unified) or architecture verdicts (vet2-gate).
user-invocable: true
---

# Exit Gate — nothing reaches your queue without surviving this

## Conducted-stage mode (binding override)

With `review-request-v1` or an `aos-stage-context-v1`, the released sibling `CONDUCTED-STAGE.json`
is the complete access/tool contract. Treat frozen `implementation/CHANGES.json` as the adopted change set and the
complete comparison target; author work reports are not review inputs. The exact brokered source manifest supplies
additional current source context. Read no other dossier bytes,
use no shell, and dispatch no fresh reviewer: this admitted session is already the
fresh COLD reviewer. Write only the reserved exit-review artifact beneath attempt
`out/`; any missing evidence is a refusal finding in that artifact.

Replicates locally the exact conditions that let GitHub Copilot catch what internal
reviews miss: a **different model** (different blind spots) reviewing the **actual
PR-shaped diff** with **zero session contamination**. Two mountings: the pre-PR gate,
and the post-PR escape reconciliation.

## Mounting A — the gate (pre-PR)

1. **Produce the PR-shaped diff** — what a reviewer will actually see:
   `git diff $(git merge-base main HEAD)...HEAD` (adjust base branch per repo), saved
   as `<TICKET>.exit-diff.patch` in the case. Not your working-session view; the merge
   view.
2. **Dispatch COLD.** In an author-adjacent session, dispatch a fresh
   `review-unified` reviewer with only its skill path, the exact comparison target
   and result destination, per `_shared/reviewer-handoff.md`. Prefer another model
   when available; record runtime and independence in caller metadata.
   An engine-launched fresh session is already this independent lane and reviews
   directly. Missing required independence is a blocker, never an inline substitute.
3. The selected reviewer owns its method and returns its native findings. The
   gate applies its acceptance bar afterward, without prescribing the reviewer's rubric.

4. **Verdict — machine-checkable acceptance bar:**
   - `pass` — zero P0/P1, zero "must rethink / wrong approach" verdicts. P2/P3 and
     nitpicks are allowed and travel with the work as a punch list.
   - `changes-requested` — any P0/P1 or must-rethink → back to the author skill with
     the findings file (which then runs feedback-triage, not blind acceptance).
   Two consecutive `changes-requested` → park `needs-decision` for the human (thrash
   at the gate is an upstream design problem, not a third attempt).
5. Output: `<TICKET>.exit.NN.<engine>-cold.md` (status header includes `verdict`,
   `engine`, `independence`, `open_high`, `open_med`).

## Mounting B — escape reconciliation (post-PR)

When an external review (Copilot, human reviewer, CI finding) returns anything on work
that passed the gate:
1. Triage each finding via feedback-triage discipline: accept / reject **with evidence
   and reason** — an author-adjacent model saying "ignore that reviewer" without
   evidence is exactly the pattern this system forbids (D15); every dismissal is
   logged, none silently trusted.
2. For each ACCEPTED finding, answer: **which local lens should have caught this?**
   (gate cold pass · review cycle N lens · triage · a pack gotcha · a checklist item)
3. Append to the board's `state/escape-ledger.md`: finding · severity · accepted or
   rejected + reason · owning lens · patch action taken (pack gotcha added / checklist
   item / DISPOSITIONS pair / trap case via foundry).
4. Update the scoreboard line: escapes-per-PR, trending. This ledger is the system's
   free, continuously-running eval harness — the flywheel that makes revision N+1
   catch what revision N leaked.

## Rules
- The gate reviewer NEVER sees the self-review log, the design rationale, or triage
  history — cold means cold. Triage of its false positives happens after, against the
  manifest, by the author skill.
- Never soften the bar to ship: `pass` is computed from the findings file, not
  negotiated.
- This review skill never performs Git integration itself. After it passes, the
  interactive lead may use a direct Git grant to commit, push, or open/update the
  draft PR; absent that grant, the work remains uncommitted at the human gate.

## Entry traps
- No clean base to diff against (dirty tree, no branch) → produce the snapshot diff
  per review-unified's dirt-safe rule; never skip the gate for git-hygiene reasons.
- Cross-model CLI unavailable → proceed with fresh same-vendor and mark
  `independence: fresh-model-unavailable` — labeled honesty over silent downgrade.

<!-- version: 0.1 · target: personal · model-stamp: fable-5 · last_verified: 2026-07-21 -->


## Conducted automatic-exit artifact

The evidenced workflow supplies `implementation/CHANGES.json` as a frozen input.
Review every changed path, including tests, docs, additions, deletions, and mode
changes. Use its text patches and before/after digests; the worker summary is not
an inventory. The declared scope covers Git-tracked and nonignored untracked
files, with the recorded repository exclusions. Reachable `.gitignore` files are
always included, even if their rules ignore themselves. Assess their changes;
report incomplete coverage if intended implementation is hidden by those rules.
External Git exclude files and case-matching settings are bound to the baseline.
Ignored material is outside the candidate set. Content-changing binary rows contain only digests, not reviewable
bytes: report incomplete coverage, even if the current checkout is readable. Trusted
code refuses automatic approval of these rows. A binary mode-only change remains
eligible when both before/after content digests match. Other missing content or
insufficient context also requires incomplete coverage. Do not invent baseline evidence.

Write a JSON object followed by the compatibility terminator below. No prose
outside the JSON, no self-reported counts, and no additional fields:

```json
{
  "schema": "aos-exit-findings-v1",
  "change_digest": "sha256:<CHANGES.json record_digest>",
  "coverage": "complete",
  "approach": "sound",
  "findings": [
    {"severity": "P2", "title": "Brief finding", "evidence": "path:line and concrete impact"}
  ]
}
```

The last line is `VERDICT: pass` or `VERDICT: fail`. Trusted code derives the
verdict independently: pass requires complete coverage, sound approach, and no
P0/P1 findings. Other coverage is `incomplete`; other approach values are
`must-rethink` and `wrong-approach`. P2/P3 findings remain visible follow-up work.
A contradictory terminator or malformed findings refuses automatic closure.
The compatibility terminator preserves retained readers; it is not authority.

A report-only case cannot be automatically certified. Use a null `change_digest`
when the change record is missing; return incomplete coverage
with a missing-evidence finding and route the operator to
`autonomy/runbooks/IMPLEMENTATION-EXIT-REVIEW.md`. Do not claim a verified pass.
