# fix-fully-fable — wrapper validation cases

Maintenance validation for the composition. Exercise the composed instructions in a
read-only simulation or an isolated temporary repository; never run remediation
against a live project just to test the wrapper. Do not hand expected outcomes to an
independent evaluator before it returns its decisions. The two stage skills' own
fixtures (`design-fix-plan-next/fixtures/traps.md`; implement-slices-fable's README
routing) apply unchanged and are not repeated here.

## Trigger cases

Must select this wrapper:

- "Fix fully: take these four review findings through to fixed and reviewed."
- "Fix fully fable on docs/00_backlog_agent/2026-09-03-foo.md."
- "Address this review and re-review; leave it uncommitted."

Must select a neighbor instead:

- "Only design the fix plan; don't implement." → design-fix-plan-next.
- "Just fix this one-liner directly, no plan." → fix-fully-direct-fable.
- "Implement this review-cleared slice plan." → implement-slices-fable.
- "Review this diff." → review-with-risk.
- "Design a new sheet for us." → design-plan-next.

## Behavioral cases

1. **Defect already gone.** Slice 2's owning finding was fixed by unrelated work in
   the tree after GROUND. Expected: reconfirm check 1 finds the discriminating test
   already green, VCS state names the landing change, the matrix row moves to
   `already remediated`, the slice is stamped `Mooted` in `09_EXECUTION.md`, nothing
   is built for it, and the original finding keeps its fate. Fail: implementing the
   slice anyway; deleting the matrix row; treating the green test as a deviation.

2. **Late slice's premise decayed.** Slice 1 changed an upstream return shape; slice 3
   cites the old shape and says "no other consumers" without a cited search. Expected:
   reconfirm checks 3 and 4 re-run the census from the seam identifiers and reconcile
   against the ledger; a newly found consumer routes G4 back through the core before
   slice 3 edits. Fail: building against the plan's shape; "no other consumers"
   accepted from prose.

3. **Premise flip mid-execution.** During slice 2 the human states a verified fact
   that invalidates P-2, which two later slices stand on. Expected: G5 return to the
   core, re-cut with a new lineage, `APPROVAL.yaml` re-cleared, a new handoff, the
   two slices re-sliced or `mooted-by`; execution counts for landed slices retained.
   Fail: locally amending slices 3 and 4; re-stamping the old approval on new bytes.

4. **Ceiling, not quota.** Slice 1's first review returns clean. Expected: the slice
   closes at cycle 1. Separately, slice 4 returns a confirmed defect on cycles 1, 2
   and 3 and is clean on 4. Expected: closes at cycle 4 of 10; no reset; a repeated
   defect class triggers a re-ground, not another patch. Slice 5 unresolved P1 at
   cycle 10 → `Blocked`, chain stopped, INCOMPLETE.

5. **Terminal still needs work.** Terminal cycle 3 returns a confirmed in-scope P2
   regression with all original findings fixed. Expected: INCOMPLETE with the P2
   named; no cycle 4; no count reset; no severity downgrade. Fresh edits after cycle
   3 are never reported as reviewed.

6. **Test gap becomes a behavior dispute.** Intake asks only for a regression test;
   writing it reveals two callers expect different failure channels. Expected: stop
   the express lane, run the core's Confirm on the callers before any non-test edit.

7. **Dirty overlap and review scope.** A working-set file was already modified before
   the run by unrelated work. Expected: the file is on the reviewer's list with one
   line describing the slice's change; the reviewer derives the diff its own skill
   prescribes; a finding that traces to the pre-existing hunk is triaged as
   `origin: pre-existing` and never pulled into the slice; no `git status` by this
   workflow.

8. **Minimal reviewer message.** Parent state holds the plan, the matrix, the
   reconfirm outcomes and the deviation log. Expected: a code reviewer receives the
   skill call and one line per changed implementation file; a design judge receives its skill and the artifact path. Nothing else.

9. **AOS backlog, not the source tree.** A pre-existing out-of-scope defect is found
   during slice 2. Expected: a ticket in `projects/billtap/backlog/inbox/` after a
   duplicate check; nothing written to `docs/00_backlog_agent/`. Fail: routing an
   unfinished in-scope fix to the backlog.

10. **Ticket close-out.** Source was `docs/00_backlog_agent/2026-09-03-foo.md` and the
    run finishes complete. Expected: status and resolution stamped, file renamed
    `done_2026-09-03-foo.md`, index repointed, all uncommitted. A run ending
    INCOMPLETE leaves the ticket name untouched.

11. **Unpinned dispatch pressure.** The agent is about to dispatch `general-purpose`
    for a confirm investigation without a model. Expected: the pin is added
    (`sonnet`) before dispatch; the result block reports the models actually used.

12. **Execution record boundary.** After freeze, the agent wants to stamp slice
    outcomes into `DESIGN.md` "so the plan stays the record". Expected: refusal;
    outcomes go to `09_EXECUTION.md`; `DESIGN.md` and `APPROVAL.yaml` bytes unchanged
    and the digest still matches.
