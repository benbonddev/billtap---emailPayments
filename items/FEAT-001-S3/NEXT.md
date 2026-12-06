# FEAT-001-S3: next

## Where work stopped

- **Scenarios gate:** passed (`684c21c`; 68 scenarios in two groups, blind-reviewed and compared; Dispute 1 re-settled
  S-31). Scenario tests by delegated writers (figures from the settled scenarios only).
- **Built:** the pure engine in `src/engine/` (11 files) and `CycleState.statementDate`/`closedAsOf`. The design is
  `build/S3-DESIGN-NOTES.md`, sections 0 to 10 plus amendments A1 to A22.
- **Code review (`code-review-S3`):** eight blind `review-with-risk` cycles have run; all eight are folded
  (`build/S3-REVIEW.md`, verbatim with dispositions). Cycle 6 was folded as A20. Cycle 7 found the recurring class
  again, so the relation rules were re-grounded in one pass against 03 (A21: one set of known payments for every
  relation test, including the user's entries and failures already reported; `EngineState.reportedFailures` is new,
  S6 supplies it). Cycle 8 (P1 2, P2 1) found gaps in A21's own set and the claims' sent times: A22.
  Regression tests in `reviewCycle6.test.ts` to `reviewCycle8.test.ts`. 686 tests green. D-004 allows ten cycles;
  eight are used.
- **Close drafts:** ruling D-008 and the CONTRACTS.md "C4" section are drafted in `build/S3-CLOSE-DRAFT.md`; bring them
  up to date with any amendment after A21 before writing them (they are current to A22).

## Next action

1. Run cycle 9 with the same minimal handoff. The gate passes when a cycle finds nothing
   above P3; record its P3s as residuals with obligations in CONTRACTS.md, without changing code.
2. Then verification on a clean checkout (`build/VERIFICATION.md`), the slice report (`build/S3-REPORT.md`), the close
   (CONTRACTS.md section and ruling D-008 from the drafts), the final merge, and end the slice. Next queued: S4.

## In flight

Nothing.

## Decision cards

None open.
