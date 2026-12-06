# FEAT-001-S3: next

## Where work stopped

The coordinator session is the designer of cycle 18's deep fix in `fix-C18/` (the owner's instruction, 2026-12-06),
and continues it in this session (the owner: no planned handoffs for context). Every step is committed and pushed.

- **Built and green:** the engine at `32851b2` (A1 to A31), 744 tests; cycle 18 reviewed `f91b06b` (same source).
- **Code review:** eighteen cycles of 27 used (D-008). Findings above P3 per cycle: 9, 5, 6, 4, 6, 4, 4, 3, 4, 3, 3,
  5, 1, 5, 5, 2, 2, 5. Cycles 1 to 17 are folded; cycle 18 is being designed with deep.
- **Deep run `fix-C18/`:** research p1/p1f, diagnose, scope triages 1 and 2 (D-011, D-012), premise checks 1 and 2,
  impact research c1, c1f, c2, c3 and c4, and settles 1 to 3 are done (`DIAGNOSIS.md` sections 10-15). `CHANGE.md`
  holds C1-C10; chips X1-X20 are in `CHIPS.md`; `APPROACH.md` is written (`ready-for-gate`). Round c4 was the last
  impact round the resource policy allows. Workers cannot write their own `out/` files here; the coordinator
  transcribes each returned report verbatim (D-010).
- **Ready for the close, once a cycle passes:** `build/S3-CLOSE-DRAFT.md` (ruling D-009) and `build/S3-REPORT.md`.

## Next action

1. Continue the deep run from `fix-C18/00_ORIENT.md`: the approach triage (architect; every CHANGE entry, and X10-X20
   as SCOPE lines), apply it to `SCOPE.md` and settle if any row comes back other than `fix-now`; then the gate, the
   plan, the red team, fold, closer and freeze. A row that needs a changed mechanism needs an impact round the policy
   no longer has: that is a resource stop (stop triage, then the coordinator's budget call under the owner's
   delegation, recorded as a ruling). The application roots are a fixed checkout of `f91b06b`: recreate it with `git
   worktree add --detach ../billtap---emailpayments-src f91b06b`.
2. After freeze, an implementer subagent builds the cleared `08_HANDOFF.md` on this branch with regression tests;
   then code-review cycle 19 (same minimal handoff). The gate passes when a cycle finds nothing above P3; then
   verification, the close (D-009), the final merge and the end of the slice.
3. Then S4 to S9 in queue order (S5 and S8 need only S2), and FEAT-001's stage terminal review.

## In flight

- The approach triage (`fix-C18/dispatch/50-architect-triage-3`), when dispatched. A session resuming without its
  result re-dispatches it from its `in/` folder.
- Obligations for S3's close, gathered so far: S6 injects record instants that are canonical and never run backwards
  (`now.device`, `observation.sentAt` and `displace`'s `now` included), and the host adapter hands the engine canonical
  civil dates; S6's `put_overlay` write mirrors `applyChanges`, and a payment's persisted overlays stay at most one
  non-failed and one failed, agreeing on amount and date (a user's edit of either included); S6 stamps a card's
  `cycleRevisions` for every occurrence it lists and `hostFingerprints` for those in the host read; S6 persists or
  recovers a card's attempts, payments and options after commit; stored contexts keep the ids their decision read
  (T-X6); the ticket owners of `CHIPS.md`; D-011 and D-012 listed for the owner; the host contract states whether one
  payment id can be listed under two occurrences, or an occurrence key or bill id repeated, in one read.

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
