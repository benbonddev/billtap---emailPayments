# Dispatch context

## Pinned roots and permitted reads

- Application Git root: `/workspace/scratch/628c0886f810/emailpayments-resume-src`; revision `7fede5571de0c24d696acc5c96f7fd839d2dc526`; detached and clean. Read only `src/` and `context/` beneath this root when the role permits repository reads.
- Historical governing design references: `/workspace/scratch/628c0886f810/emailpayments-resume-design`, fixed copies from `f91b06bc17197723cd85dcfa5470a7666c38262e`: `08_HANDOFF.md`, `04_DECISIONS.md`, `S3-DESIGN-NOTES.md`.
- Methods: `/workspace/scratch/628c0886f810/emailpayments-resume/methods/agent-os` at agent-os `22071a56b62fb8c48743b47790c2671233ac71be`. Read the dispatched skill and its declared dependencies.
- Worker policy: `/workspace/scratch/628c0886f810/emailpayments-resume/AGENTS.md`, Workers section. The mission-writer role does not investigate repositories.
- Current workspace and other dispatch folders are withheld except this dispatch's `in/` and its declared `out/`. No prior research, reviews, diagnosis, candidate fix design or dispositions.

## Read-only reference

- `benbonddev/BillTap`, branch `claud_system`, revision `e7a512b0aaf8094ba3b731859a12f80146a06fd5`; use: reference. Permission: Read contracts and current behavior only, subject to forbidden below; no BillTap modifications. Host integration is the owner's later Phase 2 (AUTHORITY.md; D-001; D-003). This external root is registered by revision, not mounted locally; this round's registered local source roots are complete.

## Forbidden sources (every role)

- `benbonddev/BillTap: src/services/email-payments/**` (D-003; no inspection, reuse or copying).
- `benbonddev/BillTap: __tests__/services/email-payments/**` (D-003; no inspection, reuse or copying).
- `benbonddev/BillTap: __tests__/services/email-payment-detection/**` (D-003; no inspection, reuse or copying).

## Command grant and writes

Research may run `npm ci`, `npx jest <file>` and `npm run typecheck` only in a disposable copy outside these roots to reproduce behavior. Leave every registered source root and its Git state untouched. The mission writer does no investigation. Write only this dispatch's `out/` files; never stage, commit or push. Isolation is procedural.

## Administrative read-scope clarification, 2026-12-20

The literal D-014 identifier is absent from the historical application revision and
three original fixed design exports. Where a mission names that governing ruling,
its normative text is registered as an additional fixed read-only reference:
`/workspace/scratch/628c0886f810/emailpayments-resume-design/D-014-governing-excerpt.md`,
from decisions/DECISIONS.md D-014 at shared commit 1c78edc078e0271f0ef00a6180d8a7e13853f4bf.
SHA-256: 61c1b071f033fd213b3e8662e3557a1607c6575f50f7c6c0234ff5f5f51959b9. It supplies authority text only; it is not
a candidate repair, diagnosis, research conclusion or expected test result. Code
behavior must still be established independently at the pinned application source.

To exercise the existing disposable-copy command grant, reading/copying the following
tracked build configuration at 7fede55 is permitted in addition to src/context:
package.json, package-lock.json, jest.config.js, babel.config.js, tsconfig.json,
tsconfig.test.json and scripts/. Copy these with src/context into a disposable
directory outside the registered roots for the already-granted npm ci, npx jest and
npm run typecheck commands. This does not grant reading items/, other workspaces or
withheld candidate/research records. Source roots remain read-only.
