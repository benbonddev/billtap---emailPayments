---
id: BUG-008-one-gate-for-two-defects
type: bug
title: One gate, or one item that only names a defect, can resolve a defect that was put off
state: complete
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
resolves: X74
decided: "Owner, 2026-12-29 (DC-20): mandatory defect, corrected before the release gate is relied on for any acceptance."
---

Known as **X74**. Found by closing review C40 (`items/FEAT-001-S3/fix-C18/07_CYCLES/C40.closer.md`, "The release gate"), outside the design it read.

## What goes wrong

Two entries of `context/release-blockers.json` could name the same gate, so one pass resolved both. And an item counted as a defect's own as soon as it named the defect anywhere, also in a sentence that says it was put off.

## Acceptance criteria

1. One gate for two defects is an error (exit 2), and so is one item for two.
2. A gate counts for a defect only if its own entry names that defect.
3. An item counts for a defect only if it says so in a field of its own, `resolves: <ID>`. Naming it in its text is not enough.
4. With any one of the blockers on this repository's list open, the gate for the release exits 1, whichever it is and whatever the others say.

## Where it stands

Corrected in `scripts/release-gate.mjs` on 2026-12-29, with tests in `scripts/__tests__/release-gate.test.ts` that fail on the script before it.

## Closed, 2026-12-31

Three independent code reviews read it with Slice 5 of FEAT-001-S3, and each held it repaired in every form given here (120338d). Record: `items/FEAT-001-S3/build/C18-S5-S6-REVIEW-3.md`. Its line stays on the release list, as resolved; no line leaves the list without the owner.
