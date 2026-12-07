---
status: reviewed
scope: workspace and recovery records
---

# Workspace upgrade and S3 handoff

## Authority and purpose

The owner supplied the previously agreed plan and asked this session to complete it:
prepare one workspace PR, independently review it, merge it, synchronize both open item
branches, and verify the replacement session's startup from a fresh clone. S3 remains at
its existing research step. The owner identified the pause cause as the previous model
going offline.

The upgrade pins agent-os to `22071a56b62fb8c48743b47790c2671233ac71be` (merged PR #26),
from `7956a2931a082567eda67bb1bea927310bc1b834`. The helper's supported `--vendor
--move-open` path moves both open items at their saved checkpoints. The exact target kit
and supporting tools are copied unchanged under `methods/agent-os/`; its 518 source files
and `MANIFEST.txt` are checked against the lock. No agent-os source is modified.

## Starting checkpoints

| Branch | Saved pre-upgrade revision | State |
| --- | --- | --- |
| `main` | `0677e29316e9db3e8fa8fbcfe56c166db5569cd9` | Reviewed S1/S2 baseline and shared records. |
| `item/FEAT-001` | `06940e8be696ad50f635a67be92001d520f33aa9` | Foundation parent parked while its slices run. |
| `item/FEAT-001-S3` | `d0bbdd864110040a42894d4ab51ec893c7a67848` | Active slice, fix-C18 re-entry 1, needs e1 research. |

## Changes prepared

- Bundle the pinned methods, their manifest and required helper files; generate local
  method links and startup instructions.
- Fill `context/MODULE.md`, correct the README's obsolete no-source claim and align
  `context/SCOPE.md` with D-001/D-002's stage split.
- Express BillTap's existing permission as `use: reference` and preserve D-003's three
  excluded paths in `forbidden`. Deployment facts remain unknown.
- Keep every existing model/effort entry; add missing roles and independence records.
  `STANDING.md` records the owner's preservation constraint where the new template
  recommends a different architect model.
- Preserve FEAT-001/S3's recorded `design-plan-next` method and the existing deep repair
  lineage. Each open item's `started_on.moved_from` retains its prior pin and move reason.
- Reconcile S3 `NEXT.md`, `CONTEXT.md` and orientation, and add its recovery inventory on
  the S3 branch. The active research source is `7fede55`; `f91b06b` remains historical.
  Dispatch 87 is recorded as consumed but its package/results are absent; no result is
  fabricated and no research is dispatched by this upgrade.
- Release the stale holder while keeping S3 active and FEAT-001 parked. There is no new
  owner pause or product decision blocking the replacement session's claim.

## Publication and synchronization plan

1. Prepare on local `main` in an isolated clone because the helper requires that branch;
   publish the reviewed candidate as `chore/workspace-upgrade`, targeting remote `main`.
   Keep the copied methods separate from module-specific changes in the commit history.
2. Review the shared candidate and both prepared item-branch migrations. Recheck all
   live heads against the starting checkpoints before publication/merge; incorporate
   newer work if any appeared. Never force-push.
3. Merge the workspace PR, publish the prepared item migration/recovery commits, and
   merge the reviewed `main` into both open branches. A local rehearsal may merge the
   candidate first; the final synchronization also includes the actual merged PR commit.
4. Render shared views from the updated item branches on `main`, publish them, and
   synchronize any final shared handoff records into both branches.
5. In a fresh clone, use only the bundled helper to inspect both open items and both
   runtimes. Follow the startup path to S3's saved e1 handoff and verify source preservation.

S3's unfinished implementation is never merged into `main` by this operation. The parked
parent may receive the already reviewed S1/S2 source when `main` is merged into it; no
new product source is authored by the upgrade.

## Validation record

Validation is completed on the prepared candidate and again after publication. The
checks are: bundled manifest integrity; workspace inspect for both open items/runtimes;
checkpoint checks; stable generated views; source/test/configuration preservation;
unchanged owner authority, queue, decisions, old model pins and gate results; readable
S3 recovery from the correct source; independent review; and fresh-clone startup.

The copied kit contains pre-existing whitespace in a few upstream templates/diffs.
Those bytes are preserved to match the pinned manifest. Module-authored changes must
pass `git diff --check` separately. Product test results recorded by earlier sessions
remain historical evidence and are not presented as newly rerun checks.

### Prepared-candidate results

- Bundled helper inspections passed for both open items and both `chatgpt`/`claude`
  runtimes. Normal startup selects S3; the explicit parent inspections validate its
  configuration without changing its parked state. The holder is released.
- `render` is stable. Every prepared commit and branch merge passed `checkpoint-check`.
  Module-authored whitespace checks pass; copied upstream bytes remain unchanged.
- Exact Git comparisons preserved all 37 main product/test/configuration files and all
  81 S3 product/test/configuration files. The parent receives exactly main's reviewed
  source baseline. S3's `src` tree is still the source tree at `7fede55`.
- Authority, queue, decision log, specifications and all 19 pre-existing model/effort
  pairs per runtime remain unchanged. Item state, gates, method and original source
  anchor remain unchanged; only the recorded kit migration is added to `ITEM.yaml`.
- Historical review, design, findings and budget artifacts remain intact. `SOURCE.md`
  preserves its original body, with its former root heading identified as historical
  and an appended active binding. The original `STANDING.md` remains a verbatim prefix.
- Independent Sol 6.2 xhigh review was saved verbatim before its fold in
  [review 1](WORKSPACE-UPGRADE-REVIEW-1.md). Its three findings were corrected: source
  binding for the later closer, runtime-placeholder instructions, and standing setup
  provenance. [Review 2](WORKSPACE-UPGRADE-REVIEW-2.md) confirms all three resolved with
  no new material regression and records executable startup checks.

### Remaining publication checks

Terminal Git writes have no authenticated credential in this environment, so publication
uses the connected GitHub API. Every published commit tree must equal its prepared Git
tree; transport commit IDs may differ because GitHub assigns author/time metadata.
The merged PR, branch synchronization and fresh-GitHub-clone verification remain to be
recorded before the upgrade is reported complete.
