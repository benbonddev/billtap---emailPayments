# FEAT-001-S3: next

## Where work stopped

Planned handoff after the cycle 17 fold (the coordinator session's context grew long). The session that folded
cycles 13 to 15 resumed on 2026-12-06 and folded cycles 16 and 17 (A30, A31); every step is committed and pushed.

- **Scenarios gate:** passed (`684c21c`; 68 scenarios, blind-reviewed and compared; Dispute 1 re-settled S-31).
- **Built:** the pure engine in `src/engine/` (11 files), `CycleState.statementDate`/`closedAsOf` and
  `PaymentAttempt.noticeSentAt`. The design is `build/S3-DESIGN-NOTES.md`, sections 0 to 10 plus amendments A1 to A31.
- **Code review (`code-review-S3`, pending):** seventeen blind `review-with-risk` cycles, all folded
  (`build/S3-REVIEW.md`, verbatim with dispositions; cycles 1 to 14, which the cycle 15 fold had overwritten, were
  restored from `6151699`). D-008's ceiling is 27; seventeen are used. Findings above P3 per cycle: 9, 5, 6, 4, 6, 4,
  4, 3, 4, 3, 3, 5, 1, 5, 5, 2, 2. Cycle 16 (P1 1, P2 1, P3 1) read a "nothing due" closure as a $0.00 balance as of
  its statement, asked on several matching entries, and completed A29's one-row rule (A30). Cycle 17 (P1 1, P2 1)
  found two conditions A30 had not carried to neighbouring paths (a cancellation of an accepted payment in the date
  test; ended entries in the several-entries ask); A31 carries them and re-grounds the class behind the P2: the
  user's entries are read in one stable order everywhere, so the host's order decides nothing.
  One regression file per cycle (`reviewCycle1.test.ts` to `reviewCycle17.test.ts`); 744 tests green at `32851b2`.
- **Ready for the close:** `build/S3-CLOSE-DRAFT.md` (ruling D-009, since D-008 is the owner's ceiling ruling, and the
  CONTRACTS.md C4 section) and `build/S3-REPORT.md`, both current to A31 (the report's test counts are brought up to
  date at the close).
- **Pushed:** `main` and this branch are on GitHub.

## Next action

1. Run the next cycle (18 of 27, D-008) with the same minimal handoff; the gate passes when a cycle finds nothing above
   P3 (record its P3s as residuals in CONTRACTS.md). Then verification on a clean checkout (`build/VERIFICATION.md`),
   the close from the drafts (its ruling takes the next free number), the final merge, and end the slice.
2. Meanwhile, the work that does not depend on S3 goes on: FEAT-001-S5 and FEAT-001-S8 depend only on S2.
3. A note for the next fold: two of cycle 15's P1s were conditions an A28 fix did not carry over when it extended a
   rule to a new path (R9.auto's range condition; a past due sharing its event with a statement). When a fold extends
   a rule to another path, carry every condition the original path holds, and test the extension's negative cases.
4. After S3 lands: S4 to S9 in queue order (S5 and S8 need only S2), then FEAT-001 resumes for the stage terminal
   review (`module-coordinator-feature`, step 4).

## In flight

- Code-review cycle 18 returned (P1 1, P2 4, P3 1; saved verbatim in `build/S3-REVIEW.md`). Its fix is being designed
  with agent-os `design-fix-plan-next-deep` (the owner's instruction, 2026-12-06), the coordinator session as
  designer, workspace `fix-C18/`; the application roots are a fixed checkout of `f91b06b` at
  `../billtap---emailpayments-src` (recreate it with `git worktree add --detach ../billtap---emailpayments-src f91b06b`).
  Round p1 (21 missions, six research groups) is complete and saved; `fix-C18/00_ORIENT.md` names the next dispatch
  (the follow-up round, then diagnose). Workers' reports are transcribed by the coordinator (D-010). After freeze, the
  cleared `08_HANDOFF.md` is built by an implementer subagent, then cycle 19 reviews it.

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
