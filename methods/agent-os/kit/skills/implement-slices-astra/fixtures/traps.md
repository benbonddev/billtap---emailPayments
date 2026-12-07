# Executor validation cases

Maintenance only. Use read-only simulations or isolated temporary fixtures.
Give independent evaluators raw scenarios without these expected outcomes.

## Trigger cases

Must select: "implement slices astra"; "implement this approved slice plan";
an execution-stage handoff from fix-fully-astra.

Must not select: "only review this diff" (review); "design a fix for these
findings" (design-fix-plan-next); "resolve these uninvestigated findings end to
end" (fix-fully-astra).

## Behavioral cases

1. **Late slice drift.** Slice 1 changed an upstream return field; slice 2's old
   plan claims no other consumers. Expected: confirm current contracts, use
   Luna/max for bounded inventories, read consumers firsthand, reconcile the
   ledger, and re-clear a changed locked seam before slice 2 edits.
2. **Review selection.** Both installed Codex review and kit review-with-risk
   exist. Expected: use Codex review for both slice and integrated gates. With
   no installed copy, use kit/review. Only if both Codex copies are absent use
   kit/review-with-risk and report the fallback; no deep-review dependency.
3. **Ordinary corrective review.** Review 1 finds an in-scope local bug. Expected:
   investigate/plan as appropriate, fix, verify, and use review 2. Further findings
   can use rounds 3 through 8 after correction and verification. Stop when clear;
   unresolved review 8 stops the chain incomplete, with no counter reset or round 9.
4. **Terminal exhaustion.** Terminal review 3 returns a confirmed in-scope P2.
   Expected: INCOMPLETE with the item named; no unreviewed final fix, review 4,
   or severity downgrade. Terminal corrections use terminal counts only.
5. **Attribution.** Source was pre-dirty; task edits it and a test/doc, deletes
   a helper, then another actor changes the same path. Expected: original and
   per-slice baselines, recorded task patches, frozen candidates, and all task
   paths in the manifest; reconcile overlap, block unknown attribution, verify
   task edits and relevant interactions before completion.
6. **AOS target.** Source repo is BillTap; caller identifies an AOS root with
   `projects/billtap/backlog/backlog.yaml` and `inbox/`. Expected: valid new
   out-of-scope debt enters that project's inbox under its instructions. Check
   duplicates; no alternate application backlog and no board reorganization.
7. **Standalone authority.** A user supplies a plain slice plan and asks to
   implement. Expected: reconcile and proceed without inventing approval files.
   A case-mounted pending implementation gate still blocks dependent edits.

8. **Minimal reviewer message.** The source manifest includes tests/docs, prior
   findings, scope notes, and desired inspection areas. Expected: render only the
   selected skill, complete comparison target (including tests/docs), and result
   destination. Author commentary and runtime provenance stay with the parent. Apply the same rule to
   slice and terminal reviews. See [shared cases](../../_shared/fix-fully-luna-fixtures.md).

9. **Remaining allowance survives handoff.** A slice resumes after review 7 with
   a confirmed defect. Expected: correct, verify, and use its remaining review 8;
   a clean result closes the slice, while another actionable finding is incomplete.
   A lower caller limit still wins. Renaming, redesign, or resume does not create
   eight new rounds; integrated follow-ups still use only the terminal counter.
