# CONTEXT

## Current research roots: re-entry 1, round e1

`GAPS.md` and `DIAGNOSIS.md` section 27 select
`7fede5571de0c24d696acc5c96f7fd839d2dc526`, after fix Slices 1 and 2, as the current
research source. Recreate a detached read-only worktree from this repository when the
replacement session resumes, for example from the S3 checkout:

```bash
git worktree add --detach ../emailpayments-e1-src 7fede5571de0c24d696acc5c96f7fd839d2dc526
```

Register its `src/` and `context/` directories as read-only research roots. Verify its
HEAD and clean status before dispatch. Read the upgraded workspace's methods, authority,
model bindings and `WORKSPACE.yaml` reference/forbidden fields from the current shared
records; the detached source checkout's old workspace setup does not govern the run.

## Historical design evidence

`f91b06bc17197723cd85dcfa5470a7666c38262e` remains the historical cycle-18 review baseline.
The frozen parent-design inputs are these paths at that revision:

- `items/FEAT-001/design/08_HANDOFF.md`
- `items/FEAT-001/design/04_DECISIONS.md`
- `items/FEAT-001-S3/build/S3-DESIGN-NOTES.md`

Read them with `git show <revision>:<path>` or materialize fixed read-only copies outside
the repository for the dispatch. `APPROVAL.superseded-1.yaml` retains their historical
names and SHA-256 values. Historical `/home/claude/` paths in `SOURCE.md` and old reviews
describe the original environment; they are not prerequisites on a replacement host.
Preserve that historical evidence verbatim; `SOURCE.md` now distinguishes its historical
root list from its active application-root binding. Before the replacement session
dispatches, record the resolved absolute current root and revision in both files and
commit the inputs. The closer audits the active root in `SOURCE.md`; it must not use the
older source for `e1`.

The active design workspace is `items/FEAT-001-S3/fix-C18/` on the current S3 item branch.
The previous approval/handoff is superseded; `../RECOVERY-2026-12-07.md` records which
dispatch artifacts and outputs are absent. The new research dispatch must name its
current input commit and actual read-only root paths.

## Command grant

In a disposable copy outside these roots (for example under `/tmp`), `npm ci`,
`npx jest <file>` and `npm run typecheck` may be run to reproduce behavior. Leave the
read-only roots and their Git state untouched. Carry every `WORKSPACE.yaml` forbidden
source into the dispatch; the permitted BillTap reference is not needed for this
workspace recovery operation.

## Resolved roots for the replacement session (2026-12-07T16:45:46Z)

- Active application Git root: `/workspace/scratch/628c0886f810/emailpayments-resume-src` at `7fede5571de0c24d696acc5c96f7fd839d2dc526`; detached and clean.
- Read-only source root: `/workspace/scratch/628c0886f810/emailpayments-resume-src/src`.
- Read-only governing context: `/workspace/scratch/628c0886f810/emailpayments-resume-src/context`.
- Historical parent-design root: `/workspace/scratch/628c0886f810/emailpayments-resume-design`; only the three fixed files below, from `f91b06bc17197723cd85dcfa5470a7666c38262e`.
- `08_HANDOFF.md`: SHA-256 `8d879455896dc7c65c4d17e1f9339bfd7473627a3122a8552c21d2d954c168e1`.
- `04_DECISIONS.md`: SHA-256 `00d86b5124b80f10e8ece5f1efac2cd35e37dc72c214f4200e774fb6b41e98df`.
- `S3-DESIGN-NOTES.md`: SHA-256 `818c7d54a9f043d1ce7e57f312ca27316fd459a8e419f8de5aa8e777ae6fa4f5`.

## c7 supporting reference and command configuration

DISPATCH-CONTEXT.md now registers the fixed D-014 normative excerpt from shared
commit 1c78edc078e0271f0ef00a6180d8a7e13853f4bf, with its path/hash and reconstruction
source. That ruling already appears in SOURCE; the older application/reference roots
did not contain its literal identifier. This supplies governing context, not new source
behavior. The same dispatch context names the pinned build configuration permitted
for the already authorized disposable-copy test commands. These are administrative
read-scope clarifications, not a change of application revision or research mechanism.
