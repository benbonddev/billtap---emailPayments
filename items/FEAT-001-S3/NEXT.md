# FEAT-001-S3: next

## Where work stopped

Planned handoff mid-slice (the build session's context grew long; every step below is committed and pushed).

- **Scenarios gate:** passed (`684c21c`; 68 scenarios in two groups, blind-reviewed and compared; Dispute 1 re-settled
  S-31). Scenario tests by delegated writers (figures from the settled scenarios only).
- **Built:** the pure engine in `src/engine/` (11 files) and `CycleState.statementDate`/`closedAsOf`. The design is
  `build/S3-DESIGN-NOTES.md`, sections 0 to 10 plus amendments A1 to A19 (A16 and A18 re-grounded the receipt's
  cycle and "a claim about a known payment"). 664 tests green at `e69c995` (`npm run typecheck`, `npm test`,
  `npm run check`).
- **Code review (`code-review-S3`):** six blind `review-with-risk` cycles have run (`build/S3-REVIEW.md`, verbatim
  with dispositions). Cycles 1 to 5 are folded (A15 to A19), each finding with a regression test in
  `src/engine/__tests__/reviewCycle<N>.test.ts`. **Cycle 6 returned P1 2, P2 2 on `e69c995` and is not folded.**
  D-004 allows ten cycles for this keystone slice; six are used.
- **Close drafts:** ruling D-008 and the CONTRACTS.md "C4" section are drafted in `build/S3-CLOSE-DRAFT.md`; bring them
  up to date with A19 and the cycle 6 fold before writing them.

## Next action

1. Fold cycle 6 (`build/S3-REVIEW.md`, "Cycle 6"): check each finding against the earlier dispositions first (the
   reviewer did not read them), fix at the root, add a regression test per finding asserting the spec's requirement,
   record the dispositions under the cycle, add a design-notes amendment (A20), clear the `unfinished` entry.
   The two P1s are a due date standing in for a statement date (past-due balance and the $0.00 closure's `asOf`; A19
   (3) covered only the window and a closed cycle) and a notice with no usable amount read as a changed schedule
   (A19 (2)).
2. A recurring class to watch: every cycle so far found new edge cases in how corrections, notices and receipts
   relate to known payments and dates. If cycle 7 finds the same class again, re-ground it (one pass over
   `owner.ts`'s relation rules against 03 "How emails relate", "Who owns a claim", "Watch period" and "Statements")
   rather than patching it.
3. Run cycle 7 with the same minimal handoff (render with `_shared/render_reviewer_message.py`; the twelve file
   lines are in each earlier dispatch). The gate passes when a cycle finds nothing above P3; record its P3s as
   residuals with obligations in CONTRACTS.md, without changing code.
4. Then verification on a clean checkout (`build/VERIFICATION.md`), the close (CONTRACTS.md section and ruling D-008
   from the drafts), the final merge, and end the slice as complete. Next queued: FEAT-001-S4.

## In flight

Nothing.

## Decision cards

None open.
