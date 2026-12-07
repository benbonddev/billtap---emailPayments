---
name: qa-go
description: The release-test runbook — one command runs the full suite, analyzes results through the triage ladder (knowledge files → archive → flake rerun → recent PRs), and reports. Fires on "go", "run the release tests", new-release provisioning.
user-invocable: true
runbook: true
---
# QA Go — runbook (exemplar; adapt paths per project CLAUDE.md)

## Preconditions
- [ ] Release workspace + fresh clone present (go-release.sh provisioned) · env reachable (probe)
- [ ] Knowledge files + release archive located (project CLAUDE.md names them)

## Steps
1. Run the API suite · verify: run completes, results artifact exists · fail → step 3.
2. Preserve artifacts append-only: this run = testN (the runbook owns numbering).
3. Analyze failures — **triage ladder, in order, before asking anyone**:
   a. Known? → knowledge files (flag states, config gotchas) — cite the entry.
   b. First occurrence? → walk prior releases' archives; record when it first appeared.
   c. Flake? → targeted rerun of the failing subset (that's a new testN).
   d. External change? → recent PRs touching the area (corpus/git log) — cite.
4. Verdict per failure: known-issue | new-defect (+evidence) | flake | env-config.

## Stop conditions
Env down after 2 probes → HALT (env). New-defect on a release-blocking path → question
register, flag urgent.

## Outputs
Results summary + per-failure verdicts with citations → case folder + board briefing
line. Knowledge write-back for anything new. `Surprises: <claimed>`
