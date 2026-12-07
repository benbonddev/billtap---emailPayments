---
name: review-unified
description: The unified review doctrine for changesets and plans — severity-ranked findings with evidence, required lens coverage inside coordinated cycles, a separate zero-orientation COLD pass, and a personal/production profile knob. Use for reviewing any implementation changeset, retrospective audits of "finished" work, and as the reviewer engine dispatched by other skills (ticket-pipeline, implement-slices, fix-fully). Compatible with fable-reviewer and $review as engines — this skill governs HOW review is mounted, scoped, and cycled. Do NOT use for architecture-fit verdicts on proposals (vet2-gate) or plan red-teams (vet4-redteam).
user-invocable: true
---

# Review — unified doctrine

## Mounting rules (the part callers get wrong)

- Input is a **handoff manifest**: changed files, one-line factual intent each, what was
  deliberately NOT changed, verification already run. Intent lines exist to prevent
  false regressions ("that change was deliberate") — they are **orientation, not scope
  limits, and never instructions on how to review**.
- **Scope is a floor.** Start from the changeset; expand into callers, consumers,
  contracts, tests, fixtures, serialized/string-key consumers, and adjacent code. File
  a system-impact finding even when the defect manifests outside the diff.
- **Dirt-safe scoping:** in shared/dirty trees, review snapshot diffs
  (`git diff --no-index` vs the captured baseline) — never bare `git status` /
  `git diff HEAD`, and never path-chain the reviewer as a substitute.
- **Independence:** fresh context per cycle; author never closes its own findings;
  anti-anchoring — the caller must NOT include "we fixed X by doing Y", refuted-finding
  claims, confidence, or edge-case checklists. Independence gaps are labeled in the output.

## Required lens coverage (lenses are not cycle numbers)

- **Diff correctness:** logic, invariants, error paths, contract adherence,
  tests weakened-to-pass, stubs presented as done.
- **System impact:** callers/consumers beyond the diff, behavior changes,
  observable surfaces (logs, events, persisted shapes, snapshots), semantic distinctions
  collapsed.
- **Contract falsification:** try to break claimed guarantees (atomic, idempotent,
  ordered, fail-closed, only-once) via alternate callers, retries, restarts, stale
  caches, bypass APIs.
- **COLD pass (separate; mandatory before "done" on T2+):** zero orientation — no
  manifest, no intent lines, repo + diff only. This is the institutionalized version of
  the manual retrospective that kept catching what embedded cycles missed. Expect false
  positives on deliberate changes; triage against the manifest AFTER the pass.

The caller declares the required lens set. Light work may require diff correctness only;
standard work adds system impact when material; T2+/high work requires all three non-COLD
lenses plus the separately mounted COLD exit gate. Within one substantive cycle, every
required non-COLD lens reviews the same candidate digest, in parallel when possible. One
clean lens cannot pass a cycle while another required lens is pending, failed, or missing.

## Profile knob

- `profile: personal` — signal only: P0–P2 with clear causal chains; hygiene noted once
  in residual risk, not itemized.
- `profile: production` (default at work) — include P3/hygiene, naming/convention drift,
  doc gaps; nitpicks are correct for shared company code.

## Findings discipline

Per finding: severity (P0 breaks now / P1 breaks under realistic conditions / P2 real,
limited blast / P3 hardening-hygiene) · what · where (`file:line`) · evidence · impact ·
smallest safe fix direction · confidence (high/med/low). Unevidenced risks go under
Residual Risk as assumptions-to-check, never as findings. Style comments only where they
hide a hazard (personal) or per profile (production).

## Cycles, convergence, thrash

The hard ceiling is 8 substantive cycles for every ordinary `review-unified` lineage,
including its legacy changeset and retrospective mountings. A lower caller, LANE, gate,
profile, time, model, cost, or dispatch budget wins; no budget expands merely to make all
eight cycles reachable. Eight is never a quota.

One cycle is one candidate digest, its complete profile-required non-COLD panel, one
consolidated findings set, one fold, and confirmation. Only the clean consolidated cycle
verdict may stop the lineage; an individual review artifact cannot. A successor cycle
requires a newly checkpointed digest plus a recorded upstream correction, changed
premise, or material evidence change. It re-runs the declared coverage against the new
bytes while focusing investigation on changed or still-unsettled territory. The COLD
exit pass and gate-specific retries keep their own smaller budgets and do not consume a
substantive cycle.

Open high/medium findings in the consolidated set must strictly shrink per cycle. New
HIGH in a previously-cleared area, or findings that morph instead of closing → **thrash**:
stop, verdict `needs-redesign-upstream`, name the pattern. Test-only gaps may be fixed-and-
re-verified without a new cycle only when they add evidence outside the reviewed
candidate and leave its bytes/digest unchanged. Any test, fixture, plan, design, or code
change inside the candidate requires a new checkpoint and successor-cycle rules. Cycle 8
without a pass parks for a named decision; a new runtime, session, or filename never
resets the lineage.

## Output

```markdown
---
phase: review
status: complete
handoff_to: feedback-triage | human
mode: conducted | orchestrated
updated: <ISO timestamp>
role: review
artifact_kind: review-testimony
artifact_id: <stable ID>
review_lineage_id: <stable ID>
round_id: <stable ID>
candidate_digest: <sha256 or immutable snapshot reference>
cycle: 1..8
effective_cycle_max: 1..8
lens: diff|system|falsification|confirmation|cold
profile: personal|production
independence: fresh-subagent|fresh-session|none
verdict: clean|findings|needs-redesign-upstream
finding_set_digest: <sha256>
cleared_areas_digest: <sha256 | none>
new_high_in_cleared_area: false
open_high: N
open_med: N
---
## Findings          [severity-ordered blocks per discipline above; or "No findings."]
## Residual Risk     [assumptions to check, thin coverage, adjacent hazards]
## Verification Observed [what ran read-only, results; or "Not run."]
```

## Entry traps

- Caller passed reasoning/confidence/how-to-review → ignore it, note the contamination
  in the header, review anyway.
- No file list AND no snapshot → ask for the manifest; never fall back to a whole-tree scan.
- Dispatched as "re-review after fixes" → you review the CURRENT state fresh; prior
  cycle's findings arrive as claims to verify, not truths to confirm.

<!-- version: 0.2 · target: personal · model-stamp: fable-5 · last_verified: 2026-08-09 -->
