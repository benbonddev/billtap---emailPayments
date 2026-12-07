---
name: os-setup-project
description: Set up one project on the new engine — its tree from the existing template, its repositories, its project-level config, a data policy that denies every egress. Use for "set up a project for …"; on the job, a technology such as Veracode is set up this way, pointing its knowledge at its pack. Never grants an egress, enables anything, or clones a repository.
user-invocable: true
---

# OS Setup: Project

Follow `_shared/setup-pattern.md` with `kit/templates/setup/project/DEFINITION.yaml`:
understand, discover, ask only what is missing and required, create from the template by
delegating to the verb that owns the work, make it known and report.

## Particular to this one

- A repository is registered only on a path Ben confirms.
- With no areas, the project is one scope and gets a project-level `AREA.yaml`.

## Boundaries

Everything under `never` in the definition is refused by name. Re-running is safe.
