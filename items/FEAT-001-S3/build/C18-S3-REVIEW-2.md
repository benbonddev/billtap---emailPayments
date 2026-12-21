# Independent C18 S3 review 2

Reviewed commit f4aef300b0bf35a34f745e987e4ddb710334be52. The fresh reviewer received the rendered handoff. On request the coordinator confirmed that the current three listed files are the target. No baseline or test guidance was supplied. The example is synthetic from the reviewer’s constructed test. The return follows verbatim.

One focused fix plan is recommended.

[F1][P2][incomplete fix] Deduplicate email payment choices as well as host entries

Impact: An unmatched failure can offer the same payment twice on `which_payment_failed`. A split payment can acquire two live allocations on one occurrence when displacement moves both predecessor keys to one successor.

Evidence: [decide.ts:757](/workspace/scratch/23f000ce3682/ep/src/engine/decide.ts:757) returns one ID per allocation-derived email row; [decide.ts:609](/workspace/scratch/23f000ce3682/ep/src/engine/decide.ts:609) preserves those duplicate IDs in the card. Its subsequent `Set` only deduplicates coverage calculation.

Reproduction: Accepted attempt `a1` for $100, live allocations of $60 and $40 on `bill-A@2026-10-20`, and an unmatched verified $50 failure produce `R6.failed.reconcile` with:

```json
"attempts": [{"id":"a1"},{"id":"a1"}]
```

Classification: `incomplete fix` — commit `b8f1d77` explicitly repairs selectable-choice duplication but deduplicates only host entries and bill/cycle choices. The allocation-derived attempt path remains unchanged from `41fcb67`. Relative solely to `HEAD^`, this defect is pre-existing.

Fix: Deduplicate IDs before constructing `displayedAttempts`; preserve allocation amounts and coverage calculations.

Confidence: high.

No additional material defects identified in `owner.ts` or `displace.ts`. The direct reproduction passed. Focused Jest tests remain running in session `58413`; no files were edited.
