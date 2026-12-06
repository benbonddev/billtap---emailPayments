verdict: partial

Group 2 (M05, M06, M07, M08) answered against their contracts, with one gap that is cold from this repository: M07's "meanings the parser or evidence model can attach to each claim kind" is only defined as an enum shared by all kinds (`records/records.ts:105`) plus prose; the parser and evidence seam are not in the repository (`FOLLOWUP.md` items 1 and 2).

Partial or cold: M07 (parser-side meaning table: trail cold; engine-side readers fully enumerated).

Revision read: `f91b06bc17197723cd85dcfa5470a7666c38262e`. Reproductions run only in a disposable copy at `/tmp/ep-repro/work` (scratch tests `repro05`, `repro05b`, `repro06`, `repro08`; outputs `/tmp/ep-repro/out*.json`); repository roots and Git state untouched. Isolation was procedural, not enforced.

Requests for further work (detail in `out/FOLLOWUP.md`):
- Follow-up 1: producers of `DecideInput` and consumers of `DecisionProposal` at this revision.
- Follow-up 2: guarantees on the `Claim` shape (amount count, meaning per kind, `eventKey` and `eventIndex` uniqueness, claim order).
- Follow-up 3: order in which stored collections reach the engine.
- Follow-up 4: sort stability on the shipping runtime.
- Follow-up 5: every decider of a user entry's failure date.
- Follow-up 6: every decider of an attempt's latest allocation.
