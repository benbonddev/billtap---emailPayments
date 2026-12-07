# Console setup templates

What `os-setup-console` creates for one project so the Claude Code console (`./aos console`)
shows a described Home, computed release readiness, and a seat that can relay questions from
the phone. The console needs none of these to render a board; they make a project's Home worth
opening. The work project `projects/platform-engineering/` follows this shape.

- `CONSOLE.yaml` → `views/project/CONSOLE.yaml`: Home's sections. Kinds: releases, readiness,
  boards, records, runs, text. A section whose folder is missing becomes a note on Home.
- `RELEASE.yaml` → `releases/<version>/RELEASE.yaml`: a checklist whose evidence is files on
  disk. Readiness is computed, never typed.
- `front-desk.agent.yaml` → `agents/front-desk-<project>.yaml`: the relay seat `./aos console ask`
  attributes a question to. Disabled and manual; it runs nothing.
