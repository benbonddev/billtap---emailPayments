---
name: <area>-<verb>              # e.g. qa-go, veracode-onboard-repo, project-standup
description: <The encoded procedure for <recurring operation> — one command runs your best version of it, every time. Fires on "<verb phrases>".>
user-invocable: true
runbook: true
---
# <Area> <Verb> — runbook

## Preconditions (verify, don't assume; downgrade-don't-fail)
- [ ] <access/env/config checks — cite the probe command>

## Steps (each: action → VERIFICATION → on-failure branch)
1. <action>  · verify: <command/observable>  · fail → <triage or stop>
2. Provision-on-go if this runbook stands up work: folder → clone → case + case.yaml
   → spawn crew → sessions.yaml → deck folder (last, generated).
3. <…>
Artifacts are append-only: numbered runs (test1, test2…) — the runbook owns numbering.

## Triage ladder (before asking the human)
new-or-known? → knowledge files/digest → first occurrence? → archive walk →
flake? → targeted rerun → external change? → recent PRs in the area (corpus-first)
→ still open → question register (batched) or HALT if charter-class.

## Stop conditions
<the lines that end the run: HALT triggers, budget caps, human-gate parks>

## Outputs
<files produced, where; briefing lines; deck/status updates>
`Surprises: none | → routed to <path>`   (claimed — never skipped)
