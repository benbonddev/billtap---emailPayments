# Dispatch context

## Pinned roots and permitted reads

- Application Git root: `/workspace/scratch/628c0886f810/emailpayments-resume-src`; revision `7fede5571de0c24d696acc5c96f7fd839d2dc526`; detached and clean. Read only `src/` and `context/` beneath this root when the role permits repository reads.
- Historical application Git root: `/workspace/scratch/628c0886f810/emailpayments-resume-before-fix`; revision `f91b06bc17197723cd85dcfa5470a7666c38262e`; detached and clean. Read only `src/` and `context/` beneath this root, and compare these pinned roots when the role permits repository reads.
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
