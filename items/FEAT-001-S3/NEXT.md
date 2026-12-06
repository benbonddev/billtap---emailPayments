# FEAT-001-S3: next

## Where work stopped

**Parked for the owner: decision card DC-2.** D-004's ceiling (ten review cycles for this keystone slice) is reached
without a passing cycle; D-004 says exhaustion at the ceiling parks for the owner.

- **Scenarios gate:** passed (`684c21c`; 68 scenarios, blind-reviewed and compared; Dispute 1 re-settled S-31).
- **Built:** the pure engine in `src/engine/` (11 files), `CycleState.statementDate`/`closedAsOf` and
  `PaymentAttempt.noticeSentAt`. The design is `build/S3-DESIGN-NOTES.md`, sections 0 to 10 plus amendments A1 to A24.
- **Code review (`code-review-S3`, pending):** ten blind `review-with-risk` cycles, all folded (`build/S3-REVIEW.md`,
  verbatim with dispositions; "Where the review stands" summarizes them). Cycles 6 to 10 were folded by the successor
  session: A20 (a statement's date), A21 (the relation rules re-grounded on one set of known payments), A22 (that set
  completed; notices ordered by sent time), A23 (a changed schedule is the same attempt; windows by the watch period;
  the entry as the user corrected it), A24 (the correction read from any overlay; an older statement contradicts
  nothing). A24 is not reviewed. One regression file per cycle (`reviewCycle1.test.ts` to `reviewCycle10.test.ts`);
  698 tests green at the fold.
- **Ready for the close:** `build/S3-CLOSE-DRAFT.md` (ruling D-008 and the CONTRACTS.md C4 section, current to A24)
  and `build/S3-REPORT.md`.
- **Not pushed:** this session could not get push access to the repository (the session's permission check refused
  it), so every commit since `f143c7b` on `main` and `6d7bb00` on this branch exists only in that session's workspace
  and in the git bundle it sent the owner. Push them before anything else.

## Next action

1. Push the local commits (see "Not pushed"), then act on the owner's answer to DC-2.
2. If the ceiling is raised: run the next cycle with the same minimal handoff on the A24 fold; the gate passes when a
   cycle finds nothing above P3 (record its P3s as residuals in CONTRACTS.md). Then verification on a clean checkout
   (`build/VERIFICATION.md`), the close from the drafts, the final merge, and end the slice.
3. Meanwhile, the work that does not depend on S3 goes on: FEAT-001-S5 and FEAT-001-S8 depend only on S2.

## In flight

Nothing.

## Decision cards

### DC-2: S3's code review has used the ten cycles D-004 allows without a passing cycle

**What is asked:** whether S3 may have more review cycles, and how many; or a different way to close its review.

**Where it stands:** ten blind Opus `review-with-risk` cycles. Findings above P3 per cycle: 9, 5, 6, 4, 6, 4, 4, 3, 4,
3. Since cycle 4 they all fall in one area: how corrections, notices and receipts relate to payments BillTap already
knows (the user's entries included), to statement dates, and to the order emails are read in. Every finding was
confirmed and fixed with a regression test asserting 03's requirement; the area was re-grounded four times rather than
patched. Cycle 10's three findings are fixed (A24) but not yet reviewed. 698 tests pass.

**Options:**

- **A. Raise S3's ceiling by four cycles (to 14), gate unchanged** (nothing above P3). *Recommended.* The engine is the
  keystone every later slice decides through, and these findings are the "false paid" kind 03 ranks worst; the find
  rate is falling (from 9 to 3). If cycle 14 still finds P1s, the next card proposes re-cutting the relation layer.
- **B. Close on "no P0 or P1":** run cycles until one finds no P0 or P1, record its P2s as queued BUG items with S4/S6
  obligations, and land S3. Faster; accepts known P2-level edge cases into later slices.
- **C. Land S3 now with the A24 fold unreviewed,** relying on the stage terminal review. Not recommended: it skips the
  slice gate that S4 and S6 build on.

**Meanwhile:** nothing waits on this card but S3 and S4 (which depends on it); S5 and S8 depend only on S2 and can be
built.
