---
name: os-setup-case
description: Set up one case for a piece of work on the new engine — from a Jira ticket, an existing backlog ticket, a pasted description, or "fix the failing tests in X". Finds the project, area, repository, agreement and tier, asks only for what is missing, writes a proper ticket when the source is not one, and provisions the case through the engine. Use for "set up a case for …", "open a case", "make this a case". Never starts the work unless asked, never writes a case manifest, never fetches Jira over the network.
user-invocable: true
---

# OS Setup: Case

Follow `_shared/setup-pattern.md` with `kit/templates/setup/case/DEFINITION.yaml`:
understand, discover, ask only what is missing and required, create from the template by
delegating to the verb that owns the work, make it known and report.

## Particular to this one

- A source that is not yet a ticket becomes one: a Jira capture is normalized under `os-jira-provision`'s rules; "fix the broken tests" names the suites, the command that shows them failing, and the ship criterion "these suites pass".
- The agreement is recorded on the case. Ask for it only when the board has no default or Ben's words imply another ("just design it").
- Report the case id, its agreement, its first stage, and the command to run or drive it.

## Boundaries

Everything under `never` in the definition is refused by name. Re-running is safe.
