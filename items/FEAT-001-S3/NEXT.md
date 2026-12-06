# FEAT-001-S3: next

## Where work stopped

- **Scenarios gate:** passed (`684c21c`; 68 scenarios in two groups, blind-reviewed and compared; Dispute 1 re-settled
  S-31). Scenario tests by delegated writers (figures from the settled scenarios only).
- **Built:** the pure engine in `src/engine/` (11 files) and `CycleState.statementDate`/`closedAsOf`. The design is
  `build/S3-DESIGN-NOTES.md`, sections 0 to 10 plus amendments A1 to A20.
- **Code review (`code-review-S3`):** six blind `review-with-risk` cycles have run; all six are folded
  (`build/S3-REVIEW.md`, verbatim with dispositions). Cycle 6 (P1 2, P2 2) was folded by the successor session
  (A20: one rule for a statement's date; a notice states a change only with a usable amount and scheduled date; a
  cycle closed without a payment never takes a receipt; the picker card reads the decided claim), with eight
  regression tests in `reviewCycle6.test.ts`. 672 tests green. D-004 allows ten cycles; six are used.
- **Close drafts:** ruling D-008 and the CONTRACTS.md "C4" section are drafted in `build/S3-CLOSE-DRAFT.md`; bring them
  up to date with A19, A20 and any later amendments before writing them.

## Next action

1. Run cycle 7 with the same minimal handoff (render with `_shared/render_reviewer_message.py`). The gate passes when
   a cycle finds nothing above P3; record its P3s as residuals with obligations in CONTRACTS.md, without changing code.
2. If cycle 7 finds the recurring class again (how corrections, notices and receipts relate to known payments and
   dates), re-ground it: one pass over `owner.ts`'s relation rules against 03 "How emails relate", "Who owns a claim",
   "Watch period" and "Statements", then review again. Do not patch it again.
3. Then verification on a clean checkout (`build/VERIFICATION.md`), the close (CONTRACTS.md section and ruling D-008
   from the drafts), the final merge, and end the slice as complete. Next queued: FEAT-001-S4.

## In flight

Nothing. Cycle 7 returned (P1 2, P2 2; `build/S3-REVIEW.md`), all four in the recurring class: the
re-grounding of `owner.ts`'s relation rules is under way, then cycle 8.

## Decision cards

None open.
