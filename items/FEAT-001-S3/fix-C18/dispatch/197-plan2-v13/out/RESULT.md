verdict: complete

M01 to M10 are answered against their contracts from `/home/claude/ep-src` at `baa5d7c9a2d40520cb320217923307745d285579`. Details, reach and limits are in `REPORT.md`.

Limits inside answered missions: in M02 not every table cell is tied to a named test; M06's ordering of units gained on actual resolution is derived, not run; M08's setting sensitivity was run on seven selected cases; M09's paths end at `DecisionProposal` because no consumer is in the repository.

Short summary:
- A receipt's `other_accepted` has the same shape whether a payment was matched or only held by the cycle (M01).
- Three effects of `confirmChecks`, and one confirmation-number branch, can be changed with no engine test failing (M02).
- A stored payment and a sibling receipt are tested against a correction with different end dates (M04, M07, M08).
- Some emails holding a correction and a receipt produce no change, alert or card (M03, M09).
- Across separate emails, arrival order decides whether the M08 cycle ends paid.

Requests for further work:
- Trace the producer of `EngineState.reportedFailures` in the governing design (`FOLLOWUP.md` 1).
- Trace the specified consumer of `DecisionProposal` and card answers (`FOLLOWUP.md` 2).
