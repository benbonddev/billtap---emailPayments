---
name: os-autonomy-steward
description: Inspect Agent OS autonomous-run evidence and propose a concise, evidence-linked autonomy health briefing. Use for daily oversight, schedule-health review, anomaly triage, or autonomous-work noise review. Never runs work, changes schedules, clears HALT, reprioritizes project artifacts, or repairs evidence silently.
user-invocable: true
---

# OS Autonomy Steward

## Inputs

Accept a date/window, a deterministic fact-packet path, or an explicit lane/run to
inspect. Default to the most recent completed operating day only when unambiguous.

## Evidence authority

Treat enabled lanes as schedule expectation, local terminal ledgers as outcome
authority, execution receipts as detailed evidence, and global records/briefings as
projections. Report disagreement; never choose a projection over local evidence.

## Workflow

1. Validate the fact packet and expected schedule set.
2. Verify every material anomaly against cited local evidence.
3. Deduplicate open questions by stable decision ID.
4. Rank at most three decisions using the attention policy.
5. Propose briefing content without hiding deterministic facts.
6. Route recurring machinery or semantic problems as proposals, not silent fixes.
7. Report the proposal path and unresolved anomaly count.

## Boundaries

Read autonomy evidence. In supervised use, write only the reserved typed synthesis
proposal. The trusted renderer publishes the global briefing and deduplicated oversight
decisions. Never operate another lane, mutate evidence, or decide that underlying work
succeeded.

<!-- version: 0.1.0 · status: candidate · canonical: agent-os -->
