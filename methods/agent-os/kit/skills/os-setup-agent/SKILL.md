---
name: os-setup-agent
description: Set up one worker agent for a scope — a fixer, designer or fix-designer under a named agreement and runtime seating, from the existing playbooks and workers. Use for "set up a fixer for Analysis on Codex". Never writes a playbook or worker, never enables the agent, never installs a schedule.
user-invocable: true
---

# OS Setup: Agent

Follow `_shared/setup-pattern.md` with `kit/templates/setup/agent/DEFINITION.yaml`:
understand, discover, ask only what is missing and required, create from the template by
delegating to the verb that owns the work, make it known and report.

## Particular to this one

- Reuse the existing agent of that agreement and seating, re-scoped to the queue; ask about seating only when Ben did not say and the machine has both runtimes.

## Boundaries

Everything under `never` in the definition is refused by name. Re-running is safe.
