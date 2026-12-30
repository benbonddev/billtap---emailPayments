---
id: BUG-007-gate-reads-a-nested-result
type: bug
title: "The release gate takes a nested or earlier 'result: passed' for the gate's own result"
state: queued
severity: P1
confidence: high
groups: []
group: null
found_by: FEAT-001-S3
parent: null
investigation: complete
disposition: owner
exposure: null
release_blocking: true
resolves: X73
decided: "Owner, 2026-12-29 (DC-20): mandatory defect, corrected before the release gate is relied on for any acceptance."
---

Known as **X73**. Found by closing review C40 (`items/FEAT-001-S3/fix-C18/07_CYCLES/C40.closer.md`, "The release gate"), outside the design it read.

## What goes wrong

`gateResult` took the first line `result:` that stood deeper than the gate's `- gate:` line. With an earlier round's `result: passed` inside the entry, or those words in a note, and the gate's own `result: pending` after them, the script exited 0: a deferred defect counted as resolved.

## Acceptance criteria

1. Only a `result:` among the entry's own keys, in the item's own `gates:` list, is the gate's result. One deeper, before it or after it, changes nothing.
2. Two own results, two entries of one name, or two `gates:` lists are an error (exit 2), never a pass.
3. An entry of that name in a note or another list is not the gate. Anything but the plain word `passed` is open.
4. The same for an item's `state:` given twice.
5. The whole value of `state:` and `resolves:` counts, up to a comment. "complete pending code review" is open. (Found by closing review C42, 2026-12-30: only the first word was read.)

## Where it stands

Corrected in `scripts/release-gate.mjs` on 2026-12-29, and point 5 on 2026-12-30, with tests in `scripts/__tests__/release-gate.test.ts` that fail on the script before it. **It stays open** until a code review by someone other than its author has cleared the correction. Until then it is on `context/release-blockers.json` itself, so the gate can't pass on its own word.
