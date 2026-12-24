# Dispatch context

## Pinned roots and permitted reads

- Application Git root: `/home/claude/ep-src`, revision `baa5d7c9a2d40520cb320217923307745d285579`, detached and clean. Read `src/` and `context/`, and the build configuration beside them.
- Governing design references, fixed read-only copies: `/home/claude/ep-ref/08_HANDOFF.md`, `04_DECISIONS.md` and `S3-DESIGN-NOTES.md` (from `f91b06bc17197723cd85dcfa5470a7666c38262e`), and `D-014.md` (the ruling's text). They supply authority, not evidence of code behavior.
- Methods: `/home/claude/s3/methods/agent-os/kit/skills`. Read the dispatched skill and its declared dependencies.
- Worker policy: the Workers section of `/home/claude/s3/AGENTS.md`.
- Everything under any `items/` folder is withheld, except this dispatch's own `in/` and `out/`. Do not read prior research, reviews, designs, diagnoses or Git history of `items/`.

## Read-only reference

- `benbonddev/BillTap`, branch `claud_system`, revision `e7a512b0aaf8094ba3b731859a12f80146a06fd5`, use: reference. Contracts and current behavior only. Not mounted, and not needed for this round.

## Forbidden sources

- `benbonddev/BillTap: src/services/email-payments/**`, `__tests__/services/email-payments/**` and `__tests__/services/email-payment-detection/**` (D-003: no inspection, reuse or copying).

## Command grant and writes

A disposable copy at a path of your own under `/tmp` may be made of the application root to reproduce behavior with `npm ci --ignore-scripts`, `npx jest <file>`, `npm run typecheck`, or a small script calling the engine. Leave the registered roots and their Git state untouched. The application root's `.git` is a pointer file: remove it from any copy before running Git there, or the copy changes the root's index. The mission writer investigates nothing. Write only this dispatch's `out/` files. Never stage, commit or push. Do not dispatch other agents. Isolation is procedural.
