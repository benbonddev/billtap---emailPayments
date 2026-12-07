---
board: <name>
case: <TICKET>
step: <which step this dispatches>
status: pending-approval
---
# Dispatch — <skill> for <TICKET>

> For a review, use only the review block below. The general work block is for other tasks.

## Review dispatch

```text
Skill: "<absolute review SKILL.md path>"
Target: ["<absolute artifact or complete code-comparison artifact path>"]
Result: "<absolute result path, or return for a read-only skill>"
```

Requirements and decisions belong in the target. No entry-trap overrides, author
analysis, review instructions or prior verdicts. Configure actual access separately.

## General work dispatch

> Paste block below into a fresh session. Entry traps checked: [list checked traps].

```
<skill invocation + entry file path>
<entry-trap override sentence if required>

SCOPE (this session only): <what to do; what NOT to touch>
GROUNDING: <file:line anchors, acceptance criteria, resolved decisions>
COORDINATION: <surfaces shared with other in-flight work>
GUARDRAILS: This queued dispatch grants no Git authority; default deny applies. Only a
direct user message in the active interactive session can grant a Git outcome. Risk
tier <T#> ceremony applies. <version/QA rules if any>
```
