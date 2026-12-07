---
name: <verb-noun, short>
description: <what it does>. Use when <pushy trigger phrases and contexts>. Do NOT use for <neighboring cases → name the right skill>.
user-invocable: true
---

# <Title — one line of intent>

<2-3 sentences: the job, the stance, what this skill refuses to become.>

## Inputs (manifest contract)
- <required artifacts / arguments>
- Forbidden payloads: <caller opinions, confidence, how-to-review coaching, ...>
- Standalone fallback: <defined degraded behavior, labeled>

## Workflow
### Phase 1 — <name>  [gate? 🔴/🟢]
<mandatory artifact it produces>
### Phase 2 — <name>
<...>

## Budgets & stop conditions
- Max cycles: N · convergence signal: <what must shrink> · thrash rule: <when to go upstream>
- Exhaustion: `STATUS: NOT READY — human decision`
- Git: default deny; only the interactive lead may integrate after gates under a direct
  grant from `kit/guardrails/INTERACTIVE-GIT-GRANTS.md`; stricter roles remain no-Git
- Never: deploy / mutate beyond <bounds>

## Output contract
```markdown
---
status: completed|blocked|needs-decision
<verdict/cycle/independence as relevant>
---
## <sections>
```

## Entry traps
- <caller-side gotchas, refusal conditions, override sentences>

<!-- footer -->
version: 0.1 · target: personal|company · model-stamp: <model built/tested on> · last_verified: YYYY-MM-DD
changelog: 0.1 initial

## Standing rules (v4 — every skill)
- Consult-before-derive: pack gotchas → board lessons → case trail BEFORE re-deriving.
- Surprises claimed at close: `Surprises: none | → routed to <path>`.
