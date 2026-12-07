---
name: os-setup-console
description: Describe one project for the Claude Code console (`./aos console`) — its Home sections, a release checklist whose readiness is computed from evidence, and the disabled Front Desk relay seat that lets the phone ask its leads. Use for "set up the console for X", "give X a Home", "add a release to X". Never enables the seat, creates boards or leads, or publishes to Spaces.
user-invocable: true
---

# OS Setup: Console

Follow `_shared/setup-pattern.md` with `kit/templates/setup/console/DEFINITION.yaml`:
understand, discover, ask only what is missing and required, create from the template,
make it known and report.

## Particular to this one

- The console reads records as they are. A project with a board renders before this skill
  runs; this skill adds what cannot be inferred: Home's sections, release readiness, and
  the relay seat. Run `./aos console doctor --project <id>` first and again at the end;
  its `note` lines are the discovery, and the second run is the verification.
- Boards and leads come from `os-setup-board` (local-only) and `os-setup-delivery-lead`.
  When the request needs one that does not exist, delegate; never create it here.
- `CONSOLE.yaml` names only sections whose folders exist. Discover them: `releases/`,
  boards with a VIEW.yaml, `backlog/inbox`, each `backlog/<area>/queue`, `aos/`. A
  Spaces project VIEW may coexist; the console prefers CONSOLE.yaml and Spaces keeps its
  own. Never rewrite an existing CONSOLE.yaml; add a missing section and report it.
- A release is written only when Ben names a version or a target. Evidence paths point at
  files that will exist, under `releases/<version>/evidence/`; never create placeholder
  evidence to make readiness count. Readiness is computed by the console from disk.
- The relay seat is attribution for `./aos console ask`. Point its selector at the
  project's primary board lead `requests/` folder (the board whose lead answers phone
  questions by default); with several boards, the one Ben names, else the first by name.
  It stays `enabled: false`. The ask command refuses a sender that is not a registered
  seat, so without this file cards still render and `ask` reports what to register.
- Install nothing. The always-on entry is `./aos console install` plus two commands Ben
  runs; say so in the report when the project is the first on this computer. When this
  is a new computer, `kit/runbooks/console-transfer.md` is the whole sequence, with this
  skill as its step 4.

## Report

Home route, the cards command, each created file with its doctor line, what was
defaulted, and the state reached: `configured` when the relay seat points at a lead
requests folder that does not exist yet, else `ready to invoke`. The relay seat is reported as disabled;
`enabled for background work` is never reached by this skill.

## Boundaries

Everything under `never` in the definition is refused by name. Re-running is safe.
