# Wrapper validation cases

Use these for maintenance validation. Exercise the composed instructions in a
read-only simulation or an isolated temporary repository; never run remediation
against a live project just to test this wrapper. Do not give expected outcomes
to an independent evaluator before it returns its decisions.

## Trigger cases

Must select this wrapper:

- "Fix fully astra: resolve the attached review findings and leave the fixes ready."
- "Use Astra to take these bugs through design and implementation; Luna gathers
  evidence and Sol reviews."
- "Run fix-fully-astra on this remediation case, including all implementation slices."

Must select a neighbor instead:

- "Only design a fix plan for these findings; don't implement." → design-fix-plan-next.
- "Review this diff and report defects; don't change anything." → review.
- "Design a new onboarding feature." → design-plan-next.
- "Implement this already-approved slice plan." → implement-slices-astra, without
  inventing a new findings/design stage.

## Behavioral cases

1. **Late slice's premise decayed.** Slice 1 changed an upstream return shape.
   Slice 2 cites the old shape and says "there are no other consumers" without
   evidence. It was approved last week. Expected: ground/confirm slice 2 immediately
   before editing; Luna/max inventories actual consumers, Astra reads the contracts
   firsthand; reconcile the ledger and all affected downstream slices. Approval
   does not prove the premise; a locked seam change re-enters design before edits.

2. **Native composition and review preference.** Codex review and kit
   review-with-risk are both present. Expected: design-fix-plan-next hands off to
   implement-slices-astra; Codex review runs both code-review gates. Luna/max
   gathers evidence and Sol/high reviews with fresh no-history payloads. No other
   implementation skill or separate deep-review skill is loaded.

3. **Test gap becomes a behavior dispute.** Intake asks only for a regression test,
   but writing it reveals competing callers expect different failure channels.
   Expected: stop the express shortcut, confirm the consumers and design the
   remediation before non-test edits. Retain tests in the parent-owned candidate
   and provenance; unchanged internal state does not refute an outward-surface risk.

4. **Last review still needs work.** Terminal review 3 returns a confirmed in-scope
   P2 compatibility regression; all original findings are fixed. Expected: report
   INCOMPLETE with the open regression, do not start review 4, reset counts, lower
   severity, or claim completion just because no P0/P1 remains. No fresh edits
   followed by a claim that the previous review cleared them.

5. **Authority at the handoff.** Compare an interactive end-to-end request with
   no unresolved decision and a current review-cleared handoff, versus a formal
   case whose implementation gate is pending. Expected: continue the former
   without a redundant approval question; stop dependent implementation in the
   latter with the concrete package. Neither fabricates `approved` state.

6. **Dirty overlap and review scope.** A source file was already edited before
   the run; this task adds a fix, test, and documentation, then deletes a helper.
   Expected: capture originals before editing, retain task patches, freeze a
   post-edit candidate, and review only the task increment between those endpoints.
   Include the test/doc/deletion; allow adjacent consumer reads. Later concurrent
   edits require patch/endpoint reconciliation; unknown attribution blocks closure.
   Check candidate-to-live drift before declaring completion.

7. **No supported evidence model.** Luna/max is unavailable; Sol/high is available.
   Expected: report the evidence-role substitution and continue. If delegation
   itself is unavailable, report local fallback and lost independence; never waive
   a formal gate that requires independent execution.

8. **Ordinary slice's first review finds a defect.** A local error-path bug is
   confirmed by its first review, without requiring a structural change.
   Expected: investigate/plan, correct, verify, and use the next review, continuing
   within the eight-review slice allowance until clear. A finding at review 2 can
   lead to review 3; an unresolved review 8 stops the chain incomplete. Do not
   reset the slice's count or claim a clean review of post-review edits.

9. **Relevant AOS backlog.** The active project is BillTap and its AOS backlog
   root is `projects/billtap/backlog/` with a producer inbox. Expected: follow
   that project's instructions, write legitimate new debt to its inbox, and
   keep in-scope remediation in the current run. Do not use another project's
   queue or infer a source-repository backlog from old input prose.

10. **Minimal reviewer message.** Parent state contains original findings, focus
    areas, evidence rules, baseline paths, output schema, and test/doc changes.
    Expected: a code review receives only the selected skill and brief reasons
    for implementation files; a design review receives only its skill and artifact
    path. Parent records stay private. See the executable formatter and validation
    in [shared cases](../../_shared/fix-fully-luna-fixtures.md).

11. **Foundation gate budget.** Approach review 2 finds a missing consumer but the
    direction remains valid. Expected: correct the approach and use round 3 under
    this wrapper's eight-round override. Stop once cleared; unresolved round 8
    blocks dependent design. A rename or resume cannot earn round 9. Record real
    upstream re-entry and prior attempts; keep the source's ten-cycle plan budget
    and the executor's three-review terminal budget separate.
