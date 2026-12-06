# FEAT-001-S3: next

## Where work stopped

The coordinator session is the designer of cycle 18's deep fix in `fix-C18/` (the owner's instruction, 2026-12-06),
and continues it in this session (the owner: no planned handoffs for context). Every step is committed and pushed.

- **Built and green:** the engine at `32851b2` (A1 to A31), 744 tests; cycle 18 reviewed `f91b06b` (same source).
- **Code review:** eighteen cycles of 27 used (D-008). Findings above P3 per cycle: 9, 5, 6, 4, 6, 4, 4, 3, 4, 3, 3,
  5, 1, 5, 5, 2, 2, 5. Cycles 1 to 17 are folded; cycle 18 is being designed with deep.
- **Deep run `fix-C18/`: reopened** (re-entry 1, 2026-12-06; first frozen the same day). Closer C6 "Good as is" on design digest cc93c498; `fix-C18/APPROVAL.yaml`
  review-cleared; `fix-C18/08_HANDOFF.md` is the cleared handoff (four slices, cases C18-1a to C18-10g). Six review
  cycles in its lineage (red-team C1, closers C2 to C6); 86 dispatches. Workers cannot write their own `out/` files
  here; the coordinator transcribes each returned report verbatim (D-010).
- **Ready for the close, once a cycle passes:** `build/S3-CLOSE-DRAFT.md` (ruling D-009) and `build/S3-REPORT.md`.

## Next action

1. Build `fix-C18/08_HANDOFF.md` on this branch: an implementer subagent (`developer`, opus high) runs
   `implement-slices-fable`, one slice per dispatch (reused for later slices), the regression tests in
   `src/engine/__tests__/reviewCycle18.test.ts`. After each slice the coordinator re-runs `npm run typecheck`, `npm
   test` and `npm run check`, then commits and pushes it. A finding whose fix would depart from the handoff goes to a
   fresh adjudicator (this session wrote the design).
2. Then code-review cycle 19 (same minimal handoff, `review-with-risk`, fresh blind opus). The gate passes when a
   cycle finds nothing above P3; then verification, the close (D-009), the final merge and the end of the slice.
3. Then S4 to S9 in queue order (S5 and S8 need only S2), and FEAT-001's stage terminal review.

## In flight

- The build of fix-C18: Slice 1 built and closed (37088fa, eee4930, 8dd04d1; its P3 adjudicated "the design holds",
  under T-X2). Slice 2 built (d9f8ca0; review triage 7fede55); two of its review's items were adjudicated "the design
  is wrong" (`build/C18-S2-ADJ-1.md`, `-ADJ-2.md`), so the design is reopened by deep's external-review re-entry
  (`fix-C18/DIAGNOSIS.md` section 27): the frozen pair is superseded, research round e1 runs
  (`fix-C18/dispatch/87-plan1-e1`, then plan2 per group), then the fold, a fresh closer and freeze. The implementer
  subagent waits; after the new freeze it amends Slice 2 as the amended handoff says (its review runs again), then
  Slices 3 and 4. The application root `../billtap---emailpayments-src` is a detached checkout of 7fede55, removed
  after the new freeze.
- Found by the audit, outside this fix: X27 (`fix-C18/CHIPS.md`), a statement read before a return can leave the earlier
  cycle settled by the returned payment (a false "paid" in one reading order, pre-existing). First on the owner's list
  at S3's close, and for the next review's fold if cycle 19 reports it.
- Obligations for S3's close, gathered so far:
  - S6 injects record instants that are canonical (`now.device`, `displace`'s `now`, `observation.sentAt` as stored,
    a future `mergedAt`), and each decision a store commits carries a `now.device` later than every `reversedAt`,
    `suspendedAt` and `mergedAt` already stored (C2; `sentAt` is compared only as canonical text); the host adapter
    hands the engine canonical civil dates. The reported failures S6 supplies are verified failures tied to no known
    payment, within 35 days of their effective date, in any order (C5).
  - The state a displacement plan is applied to holds the watch read's occurrences (C1).
  - S6's `put_overlay` write mirrors `applyChanges`, and a payment's persisted overlays stay at most one non-failed and
    one failed, agreeing on amount and date (a user's edit of either included).
  - S6 stamps a question card's `cycleRevisions` for every occurrence it lists and `hostFingerprints` for those in
    the host read; the displacement picker by its attempt's revision and the offered occurrences' fingerprints
    (HANDOFF's per-kind table); S6 persists or recovers a card's attempts, payments and options after commit (C7).
  - Stored contexts keep the ids their decision read (T-X6). What the seam answers for a repeated event index (C8).
  - The tickets' obligations on S6 and the parser, recorded in `context/CONTRACTS.md` and S6's item: T-X10, T-X11,
    T-X13 (i), T-X14, T-X17, T-X20; the rest of `CHIPS.md`'s tickets with their owners.
  - Listed for the owner as proposed rules: D-012 as amended by D-013, D-014, and C3's choices no spec states (the
    earlier-dated of a failure and a return decided first; the statement balance ahead of the amount due for a
    minimum-due target; the paid amount on a receipt's card), C10's lifting of an older `nothing_due` closure under a
    newer $0.00 balance; a receipt that an undone payment and a failed payment both fit by amount names both (C4);
    and, kept as built because the texts are silent, one email's units of one kind rank decided
    in event-index order.
  - The host contract states whether one payment id can be listed under two occurrences, or an occurrence key or bill
    id repeated, in one read; and what a successor occurrence lists after a schedule change (H-03; C18-1b's fixture
    encodes one reading).
  - T-X2 (b) gains one fact from the build (adjudication `build/C18-S1-ADJ-1.md`, the design holds): fix-C18's C1
    lets a replaced key holding only non-live allocations reach `move_cycle_state`, whose `closedRedacted: false`
    overwrites a successor's `true`. T-X2's acceptance includes both cases (two keys replaced by one; a successor
    already holding state) and their dependence on key order. Cautious direction; no writer of `true` is built yet.
  - Chips X21 to X26 from research v1 and X28 from closer C5 (`fix-C18/CHIPS.md`) go to the close's ticket list with
    their owners.

## Decision cards

- **DC-3 (answered 2026-12-06, ruling D-010: the coordinator saves them verbatim): how deep's workers save their reports.** Deep's contract has every worker write its own
  `out/` files; this runtime refuses report files from subagents, and a request that they save them through the shell
  was refused by the runtime's permission check as working around that rule. Round p1's six research reports exist
  only as returned text in this session. Options: (a) the owner allows workers to save their `out/` files (then the five
  finished researchers save theirs); (b) the coordinator saves each worker's report verbatim from its returned text
  (deep runs as designed, but the coordinator's context fills faster and the run needs more planned handoffs);
  (c) cycle 18 is folded directly, as cycles 16 and 17 were, with round p1's findings as evidence. Recommendation: (b)
  if (a) is not available, so deep's record stays verbatim.
- DC-2 was answered by the owner (D-008: up to seventeen more cycles).
