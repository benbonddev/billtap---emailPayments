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
