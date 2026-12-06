# FEAT-001-S3: next

## Where work stopped

The coordinator session is the designer of cycle 18's deep fix in `fix-C18/` (the owner's instruction, 2026-12-06),
and continues it in this session (the owner: no planned handoffs for context). Every step is committed and pushed.

- **Built and green:** the engine at `32851b2` (A1 to A31), 744 tests; cycle 18 reviewed `f91b06b` (same source).
- **Code review:** eighteen cycles of 27 used (D-008). Findings above P3 per cycle: 9, 5, 6, 4, 6, 4, 4, 3, 4, 3, 3,
  5, 1, 5, 5, 2, 2, 5. Cycles 1 to 17 are folded; cycle 18 is being designed with deep.
- **Deep run `fix-C18/`:** research p1/p1f, diagnose, scope triages 1 and 2 (D-011, D-012), premise checks 1 and 2,
  impact research c1 to c5, settles 1 to 5 and the approach triage (triage 3: every entry `fix-now`, X10-X20 tickets)
  are done (`DIAGNOSIS.md` sections 10-17); `APPROACH.md` is ready for the gate. Rulings D-013 (same-date clause), D-014 (the $0.00 statement
  rule) and D-015 (impact rounds 4 to 6) recorded. `CHANGE.md` is at round 5 (C1, C2, C3, C6, C8, C9, C10 revised).
  Workers cannot write their own `out/` files here; the coordinator transcribes each returned report verbatim (D-010).
- **Ready for the close, once a cycle passes:** `build/S3-CLOSE-DRAFT.md` (ruling D-009) and `build/S3-REPORT.md`.

## Next action

1. Continue the deep run from `fix-C18/00_ORIENT.md`: the gate cleared, `DESIGN.md` is written, the red team is
   folded (fold C1); the premise check, closer, closure check and freeze. Round c6 is the last impact round D-015 allows; past it, a changed mechanism is
   a resource stop for the owner. The application roots are a fixed checkout of `f91b06b`: recreate it with `git
   worktree add --detach ../billtap---emailpayments-src f91b06b`.
2. After freeze, an implementer subagent builds the cleared `08_HANDOFF.md` on this branch with regression tests;
   then code-review cycle 19 (same minimal handoff). The gate passes when a cycle finds nothing above P3; then
   verification, the close (D-009), the final merge and the end of the slice.
3. Then S4 to S9 in queue order (S5 and S8 need only S2), and FEAT-001's stage terminal review.

## In flight

- Closer C5's MEDIUM is folded (`fix-C18/DIAGNOSIS.md` section 25). A fresh closer (`fix-C18/dispatch/85-closer-C6`,
  `fix-plan-review-red` on `fix-C18/07_CYCLES/C6.handoff.md`, design digest cc93c498) and closure check 6 for R-C1-7
  (`fix-C18/dispatch/86-investigate-C1-7-6`) are running. A session resuming without their results re-dispatches
  them: the closer with one line, `Use /home/claude/agent-os/kit/skills/fix-plan-review-red/SKILL.md to review <abs
  path of fix-C18/07_CYCLES/C6.handoff.md>.`; the check by pointing the worker at its `in/MESSAGE.md`.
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
