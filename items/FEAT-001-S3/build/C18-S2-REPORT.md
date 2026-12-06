# FEAT-001-S3 fix-C18, Slice 2: work report

## Work report

**Overview:** Slice 2 of `fix-C18/08_HANDOFF.md` (digest `cc93c498`) is built: the C3 and C8 changes for F2's class
and F5, with their regression tests.

- **One canonical order.** `decide`, `replay` (including its rebuilt events) and `displace` sort their input into a
  canonical order before any reader runs, and `applyChanges` returns canonical state.
- **Total unit order.** Units are decided in an order that never depends on supply order.
- **Amounts.** `amountOf` treats its meanings as a preference order, and `claimAmount` is the one rule for a claim's
  own amount.
- **Refusal.** `malformedEvidence` finds a repeated claim kind or a repeated event index, and `decide` and `replay`
  refuse such input.

The Basis B7 pilot ran first and passed.

Changed and created paths:

- `src/engine/canonical.ts` (new): the canonical keys per collection; `canonicalInput`, `canonicalState`,
  `canonicalContext`, `canonicalDisplaceInput`, plus helpers.
- `src/engine/decide.ts`:
  - `decide` canonicalizes its input and refuses malformed evidence;
  - total `unitsOf` and `compareUnits`;
  - `malformedEvidence` and `MalformedEvidence`; `refuseMalformed`;
  - `amountFields` and `withSigner` use `claimAmount`; `statementAmount` moved out to `relate.ts`.
- `src/engine/relate.ts`: `amountOf` takes a preference order; `anyAmount` reads the canonical order; `statementAmount`
  (moved here); new `claimAmount`.
- `src/engine/owner.ts`: `namesScheduled`, `namesReceived`, the reported-failure test and `resolveCorrection` use
  `claimAmount`. `namesScheduled` takes the bill.
- `src/engine/replay.ts`: refuses malformed evidence; canonical context, verdict and rebuilt events.
- `src/engine/displace.ts`: canonical input.
- `src/engine/state.ts`: `applyChanges` returns `canonicalState`.
- `src/engine/index.ts`: exports `malformedEvidence` and `MalformedEvidence`.
- `src/engine/__tests__/permute.ts` (new; tests are the purpose): the deterministic permutation helper for C18-3a.
- `src/engine/__tests__/fixturesA.ts`: its afterEach runs the C18-3a check on every `run()` input.
- `src/engine/__tests__/reviewCycle18.test.ts`: Slice 2 cases C18-3a to C18-3m and C18-8a to C18-8c.

## Change set (complete inventory, relative to the slice snapshot)

Snapshot baseline: `/tmp/c18-s2-snapshot/src/engine/{decide,replay,displace,state,relate,owner,index,types}.ts` and
`/tmp/c18-s2-snapshot/src/engine/__tests__/{reviewCycle18.test.ts,fixturesA.ts}`.

- All but `fixturesA.ts` were copied before any edit, and each is byte-identical to HEAD `8dd04d1` (checked with `cmp`).
- `fixturesA.ts` was added to the snapshot from `git show HEAD:` (read-only) when the slice reached it. It had not been
  edited before then.
- Before the slice, `src` had no uncommitted change.

| Path | Change |
|---|---|
| `src/engine/canonical.ts` | added (134 lines) |
| `src/engine/__tests__/permute.ts` | added (110 lines) |
| `src/engine/decide.ts` | modified |
| `src/engine/relate.ts` | modified |
| `src/engine/owner.ts` | modified |
| `src/engine/replay.ts` | modified |
| `src/engine/displace.ts` | modified |
| `src/engine/state.ts` | modified |
| `src/engine/index.ts` | modified |
| `src/engine/__tests__/fixturesA.ts` | modified (3 lines: import, afterEach hook) |
| `src/engine/__tests__/reviewCycle18.test.ts` | modified (Slice 2 block and two imports appended; Slice 1 tests untouched) |

`types.ts` is in the snapshot but was not changed. No deletions or renames. Disposable copies, not part of the change:
`/tmp/c18-s2-snapshot`, `/tmp/c18s2-old`, `/tmp/c18s2-probe` and the test logs.

## B7 pilot (premise P11): passed

C3's canonical order alone was wired in: `canonical.ts` plus the entry points `decide`, `replay` (with its rebuilt
events), `displace` and `applyChanges`. I then ran the whole existing suite, before any other Slice 2 change.

- Result: 35 suites, 770 tests, all passed. Every existing outcome is unchanged.
- The stop condition ("an existing test changes outcome: back to design") did not fire, so the slice continued.

## Deviation log

Every entry is in the format: design said / built / why / goals it touches / class.

- **DV-3.**
  - *Design said:* `claimAmount` is in `relate.ts`. For a statement it calls `statementAmount`
    (`decide.ts:280-286`).
  - *Built:* `statementAmount` moved, unchanged, from `decide.ts` to `relate.ts`, and is exported. `decide.ts`
    imports it.
  - *Why:* `relate.ts` cannot import `decide.ts`, because `decide.ts` imports `relate.ts`.
  - *Goals:* none.
  - *Class:* refinement.
- **DV-4.**
  - *Design said:* the signature `claimAmount(claim, bill: HostBill)`, read by `namesScheduled` and by
    `amountFields`.
  - *Built:* `namesScheduled(correction, scheduled, bill)` and `amountFields(claim, bill)` each gained a `bill`
    parameter, and their engine callers pass the candidate's bill. In `several()`, the shown claim now carries its
    candidate's bill.
  - *Why:* without the bill, `claimAmount` cannot be called as specified. No caller outside the engine exists.
  - *Goals:* none.
  - *Class:* refinement (an internal signature).
- **DV-5.**
  - *Design said:* C18-3a is "a deterministic permutation helper over the existing fixtures' `run()` inputs".
  - *Built:* the helper is `__tests__/permute.ts`. It runs from `fixturesA`'s `afterEach`, beside the existing replay
    check, on every `run()` input of every suite. In this run that was 255 inputs and 956 reordered variants. The case
    also has a titled `[C18-3a]` test in `reviewCycle18`.
    - Each variant must give equal proposals (deep equality) and equal replays.
    - Each proposal's stored context, with its collections reversed and then rotated, must replay as recorded.
  - *Why:* Jest isolates modules per test file, so a single test cannot see other suites' inputs. A failure surfaces
    on the existing test that made the input, labeled `C18-3a`.
  - *Goals:* none. No existing expected figure changed.
  - *Class:* refinement (test placement).
- **DV-6 (how "each supplied array" was read in C18-3a).**
  - *Permuted:* the collections the canonical order keys (Seams, "Canonical order"): bindings, host bills,
    occurrences, payments, cycles, attempts, allocations, overlays, pending, reported failures, verified signers,
    events, interpretations, claims, amounts and identifiers.
  - *Not permuted:* arrays of plain strings that no reader picks from by position (`evidenceIds`, `signingDomains`,
    calendar closures, `replaces`, `paymentsToCheck`). Some of these are copied into recorded records verbatim, so
    permuting them would change the records without changing any decision.
  - *Class:* refinement of the test's scope. Flagged for the reviewer.

Open choices settled (authorship, not deviation):

- **`sortByKey`.** The comparison is element by element: numbers as numbers, text as text. A tie is broken by
  `stableStringify` of the record, which is computed lazily, only for ties.
- **The order of `malformedEvidence`'s problems.** By event index, then problem kind (text order puts
  `repeated_event_index` before `repeated_key`), then binding id, revision and kind rank. A problem found twice is
  listed once.
- **`refuseMalformed`.** Exported from `decide.ts`, not from `index.ts`. `decide` and `replay` call it first. Its
  error message names each problem; for a `repeated_key` it includes `malformed_evidence`.
- **`compareUnits`.** Kind rank, then event index, then the claim's date, then its kind, then `stableStringify` of the
  claim. A unit with no claim sorts with an empty date. `unitsOf` sorts its claims by (kind rank, date, kind) through
  `sortByKey`.
- **`canonicalState` keeps every other property of its argument.** For example, `applyChanges` of a spread
  `DecideInput` keeps `events`. C18-3k asserts this.

## Grounding (Slice 2)

- **Allocation-mark readers.** Every reader of an allocation mark is still the set Slice 1 established. The
  amount-reader callers are exactly the ones the handoff lists (grep of `amountOf` and `anyAmount`): the six
  `claimAmount` readers were changed, and every reader that names a meaning was kept.
- **Import graph.** `canonical.ts` imports `KIND_RANK` from `owner.ts`. `owner.ts`, `relate.ts`, `combine.ts`,
  `allocation.ts` and `facts.ts` import neither `state.ts` nor `canonical.ts`, so the engine still has no runtime
  import cycle.
- **Non-plain values at a tie** (the stop condition in Basis B1): none occurred. Nothing threw anywhere in the suite or
  across the 956 variants.

## Contract ledger after Slice 2 (built)

- **`canonical.ts`.**
  - `canonicalInput(DecideInput): DecideInput`
  - `canonicalState<S extends EngineState>(S): S`
  - `canonicalContext(DecisionContext): DecisionContext`
  - `canonicalDisplaceInput(DisplaceInput): DisplaceInput`
  - also exported: `sortByKey`, `canonicalClaim`, `canonicalEvents`, `canonicalHost`, `canonicalVerdict`

  The keys are exactly the Seams list. Ties are broken by `stableStringify`. Every function returns new arrays.
- **Entry points.** `decide`, `replay` and `displace` canonicalize their input first, and `applyChanges` returns
  canonical state. The stored `DecisionInputs.context` is therefore canonical.
- **`relate.ts`.**
  - `amountOf(claim, meanings)`: the first meaning with a usable amount wins.
  - `anyAmount(claim)`: the first usable amount in canonical order (amounts sorted by meaning).
  - `statementAmount(claim, bill)`.
  - `claimAmount(claim, bill)`, per Seams.
- **`decide.ts`.** `malformedEvidence(events): MalformedEvidence[]` and the `MalformedEvidence` union, exactly as
  Seams gives them; both also exported from `index.ts`. `decide` and `replay` throw an `Error` on malformed evidence.
- **`owner.ts`.** `namesScheduled(correction, scheduled, bill)`.
- **Slice 3 inherits:** canonical attempts, allocations and failures; `claimAmount`; Slice 1's last-held rule.

## Acceptance (ship criterion)

- `npx jest src/engine/__tests__/reviewCycle18.test.ts`: 43 passed (26 from Slice 1, 17 from Slice 2).
- `npx jest src/engine`: 27 suites, 460 passed. The C18-3a check ran on every `run()` input.
- `npx jest` (whole repository): 35 suites, 787 passed.
- `npm run typecheck`: clean. `npm run check`: ok (92 source files).
- **Against the unchanged engine** (a disposable copy at `/tmp/c18s2-old` with the snapshot's sources and the new
  tests): 21 failed and 22 passed.
  - Every Slice 2 case fails on its own assertions, or (3a) on the order check: C18-3a to 3g, C18-3i's binding-revision
    order, and C18-8a to 8c.
  - The guard and negative cases pass their own assertions on the unchanged engine, as the handoff says they should:
    C18-3m, C18-3l, C18-3j's replay, C18-3k's purity and C18-3h's replay. On the unchanged engine, C18-3h, 3j and 3k
    are reported failed only because the C18-3a order check runs after them.
  - C18-3i fails on its added assertion that binding revisions sort as 9 then 10. The unchanged engine kept supply
    order (10, 9). Its event-index assertion passes there, as the handoff's "Guard" label expects.
- **Preserve list:**
  - every existing test passes;
  - 03's deciding order of kinds holds;
  - `reviewCycle14.test.ts:99-118` (A28 (3)) passes;
  - the fixtures' replay check passes for every proposal;
  - the refusal throws only on the inputs C6 forbids.
- **Risk checkpoint "After Slice 2":** C18-3a's permutation run over every existing `run()` input shows no difference.

## Claims kept apart

- **Specified:** R2 and R5; the Seams for canonical order, unit order, amount readers and `malformedEvidence`; cases
  C18-3a to C18-3m and C18-8a to C18-8c. B2's choices are proposed rules: the earlier-dated of a failure and a return
  in one interpretation is decided first; a minimum-due target prefers the statement balance; a receipt's card shows
  its paid amount; the event-index order across events is kept as built.
- **Built:** everything above, in the uncommitted working tree on `item/FEAT-001-S3` based on `8dd04d1`.
- **Available:** to tests only. S6's seam is unbuilt, so nothing yet calls `malformedEvidence` before `decide` (B6).

## Not performed

- **The per-slice blind Opus `/review-with-risk` gate.** No subagent tool in this runtime; the coordinator runs it.
  - Repository: `/home/claude/billtap---emailpayments`.
  - Baseline: the snapshot listed under "Change set". `canonical.ts` and `permute.ts` were absent from it.
  - Candidate: the 11 paths in the change set.
- **Scouts and the investigator.** None were dispatched; grounding was done inline with `grep`.
- **Git.** No state change. The only Git commands run were read-only: `log`, `status --short -- src`,
  `diff --stat -- src`, `diff` of two files, and `show HEAD:` to snapshot one file.

## Queued bugs

None.

## Review dispositions

The review is `build/C18-S2-REVIEW.md`: blind Opus `review-with-risk` on commit d9f8ca0, run by the coordinator. It
found P0 0, P1 0, P2 1, P3 0, and three test gaps. Triage was done inline; no trace was needed.

### P2: sorting amounts by meaning makes "balance" the preferred fallback

**Verdict: confirmed.** A scheduled notice stating `[due, balance]` now schedules the balance. The mechanism is the
two seams working together, exactly as built:

- `canonicalClaim` sorts a claim's amounts by `meaning` (Seams: "amounts by `meaning`").
- `anyAmount` is "unchanged in rule, over canonical order" (Seams, "Amount readers").

The readers that fall back to it are `scheduledFacts`, `scheduledChanges`, `resolveScheduled`, `resolveCredit`, and
`claimAmount`'s own last step. Before the change, which amount they read depended on supply order. Now it is fixed,
but the fixed choice is by meaning text: balance, then credit, due, minimum_due, paid, past_due, scheduled,
statement_balance. No spec or ruling states a fallback preference.

**Not fixed, because the fix departs from the handoff.** This challenges the design and goes to the adjudicator.
- Both fix directions the reviewer gives change a rule the handoff fixes: an explicit fallback preference in
  `anyAmount`, or no fallback where money moves (a scheduled notice with no scheduled amount asks).
- Either is a new proposed rule, of the kind B2 lists for the owner.

Options for the adjudicator:
- **(a)** Give `anyAmount` an explicit, reasoned preference order, and record it in B2. One example: paid, scheduled,
  credit, due, statement_balance, past_due, minimum_due, balance. This puts an account balance last, in line with 03's
  Auto row: "never an amount due or a balance".
- **(b)** Readers whose result moves money stop falling back. `scheduledFacts`/`scheduledChanges` and
  `resolveScheduled` would then ask when the notice has no `scheduled` amount (principle 7).
- **(c)** Keep it as built, as a residual risk listed for the owner.

**Pinned meanwhile.** New tests assert only that supply order never decides the fallback: equal proposals in both
orders for a scheduled notice `[due, balance]`, a credit `[balance, paid]`, and a receipt on a card `[due, balance]`.
They do not assert which amount is read, because that is the open question.

### Test gap 1: nothing pins the fallback amount for a claim with no amount of its own meaning

**Verdict: confirmed.** Action: the three order tests above were added. Pinning the figure waits on the adjudication
of the P2.

### Test gap 2: `displace` has no permutation check equivalent to C18-3a

**Verdict: confirmed.** Action: a test was added, "C18-3a for displace". It reorders the input's cycles, attempts,
allocations, watch-read occurrences and payments, reversed and rotated, each alone and all together, and expects an
equal plan. It runs over three inputs:

- pickers with a live and a reversed allocation on the displaced key;
- a successor replacing two keys;
- two successors listing one key. Here only determinism is asserted; which successor wins is T-X11's.

Against the parent engine (`8dd04d1`), the pickers input and the two-successor input fail. There, card option order
and the chosen successor followed the read order. Both pass now.

### Test gap 3: the permutation helper does not reorder arrays outside the key list, and the context records them as supplied

**Verdict: partially confirmed.**
- No decision depends on these arrays: every reader uses a set or `.includes`, which the reviewer confirmed too, and
  this matches DV-6.
- The recorded `Decision.inputs.context` does keep calendar closures and binding `signingDomains` in supply order.
  The Seam-closure row says the context's "arrays now canonical", while the Seams key list names only the keyed
  collections. So the design is not fully consistent with itself on this point.

**Not fixed: adding sort keys beyond the Seams list departs from the handoff, so this goes to the adjudicator as a
question.**
- Recommendation: if S6 digests stored contexts, add calendar closures and `signingDomains` (both sets) to the key
  list.
- Keep `evidenceIds` in its recorded order: it is a recorded history, not a set.

### Dismissed items (no action)

- **A comment overstated what `withSigner` records.** Corrected: `decide.ts` `withSigner` now says the locator is that
  of `claimAmount`'s amount (the claim's own meaning, else the first usable amount in canonical order). This is a
  comment-only change.
- **The residual-risk notes need no action.** Provisional-id text in sort order and S6's renaming fall under T-X6.
  Digest stability of stored contexts falls under test gap 3 above.

### Gates re-run

Since d9f8ca0, the working tree changes only `src/engine/__tests__/reviewCycle18.test.ts` (6 tests added) and one
comment in `src/engine/decide.ts`.

| Gate | Result |
|---|---|
| `reviewCycle18` | 49 passed |
| `npx jest src/engine` | 27 suites, 466 passed |
| Whole repository | 35 suites, 793 passed |
| Typecheck | clean |
| `check` | ok |

**Slice 2 is closed:** the ship criterion is met, and nothing above P2 is open. The one P2 and test gap 3 are open
only as design challenges for the adjudicator. The contract ledger is unchanged from "Contract ledger after Slice 2".
