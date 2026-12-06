(Per-slice blind review of fix-C18 slice 1, required by `implement-slices-fable` step 2d and dispatched by the coordinator because the implementer had no subagent tool (`_shared/module-build.md`, the fallback). Reviewer: a fresh general-purpose subagent on opus, effort high, running `review-with-risk` with the minimal code-review handoff (`_shared/reviewer-handoff.md`). Target: commit 37088fa in a detached checkout `/home/claude/billtap---emailpayments-c18s1`. Returned verbatim below.)

# Risk review: FEAT-001-S3 fix-C18 slice 1 (commit 37088fa)

**What the change does:** It adds one rule for an allocation's state and one rule for which allocation last held a payment (`src/engine/allocation.ts`). `occurrenceOfAttempt`, `cycleFacts` (its last-held map, row tests and `needsPlacing`), `displace`'s `live` and the receipt test in `owner.ts:395` now all go through those two rules. When a replaced key has a successor, the lineage move now re-keys every allocation on the key. A key whose only email state is allocations now moves too.

**Files reviewed:** `src/engine/allocation.ts`, `relate.ts`, `combine.ts`, `displace.ts`, `owner.ts` and `__tests__/reviewCycle18.test.ts`, plus the readers and writers they depend on (`state.ts` `applyChanges`/`MOVED_FIELDS`, the `decide.ts` reversal loops at :324 and :840, every `occurrenceOfAttempt` caller in `owner.ts`). I checked them against `fix-C18/08_HANDOFF.md` (Contracts, Seams, Cases, Slice 1).

**Findings:** P0 0, P1 0, P2 0, P3 1.

---

### [P3] A newly moved key can wipe a redacted closure from the successor

**Impact:** A successor cycle that should read closed can read open and owing. Two cases:
- **Two keys merge into one successor.** A successor replaces two keys (`replaces: [K1, K2]`). K1 has a redacted closure (`closedRedacted: true`). K2 holds only allocations. K1 moves first and its closure reaches the successor; K2's move then overwrites it with `false`.
- **The successor already had a redacted closure.** A key holding only allocations moves onto it, and the same overwrite clears the closure.

The error is in the cautious direction: it causes a reminder that shouldn't be there, not a false "paid".

**Evidence:**
- `state.ts:28` lists `closedRedacted` in `MOVED_FIELDS`. Every `CycleState` always carries it as `true` or `false`, so it is never `undefined`.
- `move_cycle_state` (`state.ts:188-191`) copies every field that isn't `undefined`. So every move writes the source key's `closedRedacted: false` onto the successor.
- Before this change, a key with no email-state fields never moved, so it never wrote that `false`. The widened gate (`displace.ts:66-67`) now moves such keys.
- I reproduced it in a disposable copy, with S replacing [K1, K2]. K1 had `closedRedacted: true` and a hold. K2 had only a returned $50 payment's reversed allocation.
  - Old engine (f91b06b): one move; S reads `{settled: true, remaining: 0, basis: 'closed'}`.
  - New engine: two moves; S reads `{settled: false, remaining: 10000, basis: 'billtap'}`.
- Which closure survives also depends on the key order, because `displace.ts:53` sorts the cycles by key.
- The same overwrite already happened before this change for any K2 that held real email state. The slice makes it reachable from keys that hold only allocations.

**Fix direction:** Moving a cycle should only carry a redacted closure forward. A key whose `closedRedacted` is `false` should not overwrite the successor's.

**Confidence:** high that the mechanism is real (probe output above); medium that it can actually happen. It needs a host `replaces` that lists two keys, or a successor that already holds state, plus a redacted closure on a cycle that is still upcoming. Redaction is S6's job, and S6 isn't built yet.

---

## Test gaps

- **The new gate has no negative test for a key with a successor.** C18-1d covers only the case with no successor. Untested: a replaced key whose only allocations belong to payments that now sit on another cycle. Example: a scheduled payment that was rescheduled away, leaving a reversed allocation on K. I probed this: it now moves (reallocate plus `move_cycle_state`), and nothing changes on the successor or on the payment's current cycle. The owner's mandate asks for negative tests whenever a rule is extended, so this needs one.
- **Nothing tests a successor that replaces several keys.** That is where the P3 above shows up.

## Residual risk

**Overall: LOW.**
- **Tests:** in a disposable copy of 37088fa, all 767 tests in 35 suites pass and `npm run typecheck` is clean. The worktree itself has no `node_modules`.
- **Behaviour without a successor is unchanged.** The gate reduces to today's `!holdsEmailState`, and the picker's allocation order is the same.
- **`owner.ts:395` is equivalent** to the old `reversedAt` test, including when the payment has no allocations at all.
- **Open assumptions:**
  - The tie-breaks depend on S6 writing canonical instants, and on each decision's instant being later than every stored one (handoff B3).
  - Two reschedules of one payment in the same email can end two allocations at the same instant. The rule then picks the cycle by id rather than by time. The handoff accepts this (B5).
  - For a payment split across several live allocations, `occurrenceOfAttempt` now names the allocation with the smallest id instead of the first one supplied. It is deterministic and matches the Seams spec, but by id text rather than by any time order.
- **Specified, built and available:** the behaviour is specified by Seams C1/C2 and cases C18-1a to C18-2e. It is built at 37088fa. It is available only to tests: nothing outside `src/engine` calls the engine, `displace` has no production caller, and S6 isn't built (handoff B6).

## Dismissed

- **Runtime import cycle:** `allocation.ts` imports only types, and `relate.ts` re-exports from it. DV-1 is sound.
- **DV-2 (an allocation both merged and suspended now counts as merged):** unreachable, because nothing writes `mergedAt` (handoff B6).
- **A failed payment that was suspended and then reversed now shows a row on its displaced cycle:** that cycle isn't in the host read, so no open cycle's figure changes. This is intended (build report, "Behavior note").
- **The last-held rule is a strict total order over distinct ids**, so supply order can't change the result. Probes C18-2a, 2b and 2c cover the permutations.
- **The per-attempt grouping in `cycleFacts`** costs O(k²) per payment in its number of allocations, which is small. Overall it is still linear in all allocations per call, as before.

Files: the commit under review is in `/home/claude/billtap---emailpayments-c18s1`. My disposable copies and probes (not part of the change) are `/tmp/rv-c18s1`, `/tmp/rv-old` and `/tmp/rv-probes/probe.test.ts`, `/tmp/rv-probes/probe2.test.ts`. I changed nothing in the workspace.
