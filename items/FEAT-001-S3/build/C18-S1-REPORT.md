# FEAT-001-S3 fix-C18, Slice 1: work report

## Work report

**Overview:** Slice 1 of `fix-C18/08_HANDOFF.md` (digest `cc93c498`) is built. There is now one rule for an
allocation's state and one rule for the allocation that last held a payment (C2, F6). Every listed reader goes through
those two rules. The lineage move now re-keys every allocation of a replaced key, and a key whose only email state is
an ended payment's allocation now moves too (C1, F1). The slice comes with its regression tests.

- `src/engine/allocation.ts` (new): `allocationState`, `lastHeldOf`, `lastHeldAllocation`. These hold the one
  allocation-state rule and the one last-held rule (NOTES A29 (3), A30 (3)).
- `src/engine/relate.ts`: re-exports `allocationState` and `lastHeldAllocation`. `occurrenceOfAttempt` now reads the
  last-held allocation.
- `src/engine/combine.ts`: `cycleFacts` now uses the shared rules for its last-held rank, its rows and `needsPlacing`.
- `src/engine/displace.ts`: `live` uses `allocationState`. When a successor exists, the lineage gate also admits a key
  that holds any allocation, and the move re-keys every allocation of the key.
- `src/engine/owner.ts`: the receipt's "counted on no cycle" test (`:395`) now goes through `allocationState`.
- `src/engine/__tests__/reviewCycle18.test.ts` (new; tests are the purpose): C18-1a to C18-1e and C18-2a to C18-2e.

## Change set (complete inventory, relative to the slice snapshot)

Snapshot baseline: `/tmp/c18-s1-snapshot/src/engine/{relate,combine,displace,owner}.ts`. These are copies taken before
any edit. They are byte-identical to `f91b06b`: HEAD `a1460c4` has no `src` diff against `f91b06b`, and `src` had no
uncommitted change before the slice started.

| Path | Change |
|---|---|
| `src/engine/allocation.ts` | added (61 lines) |
| `src/engine/relate.ts` | modified: import, re-export, `occurrenceOfAttempt` body |
| `src/engine/combine.ts` | modified: imports; `cycleFacts` last-held map, loop state test, accepted-row test, `needsPlacing` filter |
| `src/engine/displace.ts` | modified: import; `live`; gate and lineage branch (`every`, `here`) |
| `src/engine/owner.ts` | modified: import; places test at `resolveReceived`'s `at` |
| `src/engine/__tests__/reviewCycle18.test.ts` | added (377 lines, 23 tests) |

No deletions or renames. No other path was written apart from this report. Files under `/tmp` are disposable and are
not part of the change: `/tmp/c18-s1-snapshot`, `/tmp/c18s1-old` and the test logs.

## Deviation log

Every entry is in the format: design said / built / why / goals it touches / class.

- **DV-1.** *Design said:* `allocationState` and `lastHeldAllocation` live "in `src/engine/relate.ts`, beside
  `occurrenceOfAttempt`". *Built:* they are defined in a new leaf module, `src/engine/allocation.ts`, and re-exported
  from `relate.ts` next to `occurrenceOfAttempt`. Any caller can still import them from `relate`. *Why:* `combine.ts`
  must call them, but `relate.ts` already imports `combine.ts` at runtime. Defining them in `relate.ts` would create the
  engine's first runtime import cycle (today there is none). *Goals:* none changed. *Class:* refinement (module
  placement).
- **DV-2.** *Design said:* the readers routed through the rule are `cycleFacts`' last-held rank, its ended and
  withdrawn rows, and `needsPlacing`. *Built:* the scheduled-row and accepted-row tests in the same loop also read
  `allocationState`. The handoff's cited range `combine.ts:293-328` covers the whole loop. *Why:* one rule for
  allocation state, so the loop has no second definition of "live". The result is the same for every reachable state.
  The one difference is an allocation that carries both `mergedAt` and `suspendedAt` under a linked payment: before, it
  was skipped as suspended; now it counts as merged into the entry. That state is unreachable, because `mergedAt` has
  no writer (Basis B6). *Goals:* none. *Class:* refinement.

Open choices settled (authorship, not deviation):
- `lastHeldOf(allocations)` is exported from `allocation.ts` as the per-attempt form of the rule. `cycleFacts` groups
  allocations by attempt and calls it, which avoids one filter per attempt.
- In `displace`, `every` is the key's allocations sorted by `id`. `here` (live only) is derived from it, so the
  picker branch's allocation order is unchanged.

## Grounding (Slice 1)

- Every reader of `reversedAt`, `suspendedAt` and `mergedAt` in `src/engine` is either in Seams or is a "holds"
  consumer: `displace.ts:37`, `relate.ts:96`, `combine.ts:296-317, 368`, `owner.ts:395`, and the reversal loops
  `decide.ts:325, 841`. The reversal loops are listed as holds: they reverse every non-reversed allocation. No reader
  outside Seams turned up, so the stop condition did not fire.
- `state.ts` `reallocate` changes only `occurrence` and keeps the marks (`state.ts:134-136`). `move_cycle_state`
  creates the target `CycleState` from the host read.
- Baseline before editing: 26 engine suites, 417 tests; whole repository 34 suites, 744 tests; all green.
- To build the fixtures, I read the parts of `research/REPORT-p2-g1.md` (M02 to M05) that the handoff cites for C18-1a
  to C18-2e. I took fixture shapes only from it. No expected figure was taken from it.

## Slice 1: what was built

- **C2.** `allocationState(a)` checks the marks in this order: `reversed`, then `merged`, then `suspended`, else
  `live`. `lastHeldAllocation(state, attemptId)` picks, in order:
  - a live allocation (the least `id` if there are several);
  - else a suspended allocation (the least `id`);
  - else the allocation with the latest `reversedAt ?? mergedAt`, compared as text;
  - on a tie at that instant, an allocation never suspended goes before one that was, and then the greatest `id` wins.

  Routed through the rules:
  - `occurrenceOfAttempt`;
  - `cycleFacts`' last-held map and its loop: a reversed allocation is now ended even if it was suspended before, so
    only an allocation whose state is `suspended` is skipped;
  - `needsPlacing`, which now lists only `suspended`-state allocations;
  - `displace`'s `live`;
  - the receipt's places test.
- **C1.** In `displace`, today's gate conditions are kept. With a successor, the key passes when it holds email state
  or any allocation. The move emits `reallocate` for every allocation of the key, sorted by `id`, then
  `move_cycle_state`. Without a successor, the gate and the picker branch are exactly as before.
- **Behavior note (by design, not a deviation).** Take an ended payment whose last-held allocation was suspended before
  it was reversed. Its row now shows on that allocation's cycle; before, it showed on no cycle. A key displaced by a
  picker is not in the host read, so that cycle has no combined view and no figure changes. Through a lineage move, the
  row reaches the successor, which is C1's purpose.

### Contract ledger after Slice 1 (built)

- `allocationState(a: Allocation): 'reversed' | 'merged' | 'suspended' | 'live'`: exported from
  `src/engine/allocation.ts` and re-exported from `src/engine/relate.ts`. Not exported from `index.ts`, and Seams does
  not ask for that.
- `lastHeldAllocation(state: EngineState, attemptId: string): Allocation | undefined`: same exports.
- `lastHeldOf(allocations: readonly Allocation[]): Allocation | undefined`: `allocation.ts` only.
- `occurrenceOfAttempt(state, attemptId)` returns `lastHeldAllocation(...)?.occurrence`. Slice 3's C7 reads it for
  "the last-held occurrence of each attempt it names".
- `displace` lineage move: `reallocate` for every allocation of the replaced key, ordered by `id`, then
  `move_cycle_state`. The `Change` vocabulary is unchanged.
- No output shape changed.

### Acceptance (ship criterion)

- `npx jest src/engine/__tests__/reviewCycle18.test.ts`: 23 passed. The suite covers C18-1a, 1b, 1c (two orders),
  1d, 1e, 2a (four orders plus a same-outcome guard), 2b (four), 2c (four), 2d, and 2e (three).
- `npx jest src/engine`: 27 suites, 440 tests passed (417 existing plus 23 new). No existing test changed.
- `npx jest` (whole repository, engine, store and records suites): 35 suites, 767 passed.
- `npm run typecheck`: clean. `npm run check`: ok (90 source files).
- **Wrong-repair check.** I ran the new tests against the unchanged engine, in a disposable copy at `/tmp/c18s1-old`
  holding the snapshot's four files plus the new leaf module, re-exported. 14 failed and 9 passed:
  - Every C18-1a, 1b and 1c test failed.
  - C18-2a failed in its "B first" orders.
  - C18-2b failed where S's id is above L's.
  - C18-2c failed in 3 of 4 orders.
  - C18-2d failed, because the open cycle still listed the payment as needing placing.
  - C18-2e's two "unplaced payment only" tests failed.
  - The negatives passed, as they should: C18-1d, C18-1e, C18-2e's placed-row test, and the C18-2a orders where the
    old and new rules agree.
- Preserve list:
  - S-62 to S-64 (`displace.test.ts`), `reviewCycle12.test.ts:28-60`, `reviewCycle3.test.ts:107-119`,
    `reviewCycle15.test.ts:68-80`, `reviewCycle16.test.ts:128-148`, and S-55: all pass unchanged.
  - The fixtures' afterEach replay check (`fixturesA.ts:302-318`) passed for every proposal in the new suite.
- Risk checkpoint "After Slice 1": the full engine suite and the store suite pass, and S-62 to S-64 pass unchanged.

### Claims kept apart

- **Specified:** R1 and R6 (DD-09; NOTES A29 (3), A30 (3)); the C2 and C1 seams; cases C18-1a to C18-2e.
- **Built:** everything above, at the workspace's uncommitted tree on `item/FEAT-001-S3`, based on `a1460c4`.
- **Available:** to tests only. Nothing outside `src/engine` calls the engine, and S6 is unbuilt (B6).

## Not performed

- **Per-slice blind Opus `/review-with-risk` gate (skill 2d).** This dispatch's runtime has no subagent tool, so no
  reviewer could be dispatched. In its place I reviewed my own diff against the snapshot and ran the wrong-repair check
  on the unchanged engine. That self-review is not an independent gate, and the coordinator's later review stands as
  the independent one. The review target for it:
  - repository `/home/claude/billtap---emailpayments`;
  - baseline: the snapshot files listed under "Change set", with `allocation.ts` and `reviewCycle18.test.ts` absent;
  - candidate: the six paths in the change set.
- **Haiku scouts and Sonnet investigator.** None were dispatched, for the same reason. The grounding scans (every
  allocation-mark reader, every `allocations` reader) were run inline with `grep`.
- **Terminal `/review-deep-inline` (Phase 3).** Not in scope for this dispatch (Slice 1 only).
- **No Git state change** (no add, commit, stash or reset). The only Git commands run were read-only: `log`,
  `cat-file`, `diff --stat f91b06b HEAD -- src`, and `status --short -- src`.

## Queued bugs

None. Grounding found nothing outside this slice's scope that is not already chipped or ticketed in the handoff's
Non-goals.
