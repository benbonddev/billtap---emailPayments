verdict: partial

Both missions are answered against their contracts (M17 enumerated table with `path:line` and verbatim governing passages or `silent`; M18 enumerated operations, reachable same-attempt combinations with inputs, and each reader's "latest" rule). Revision read: f91b06bc17197723cd85dcfa5470a7666c38262e. Partial only in these sub-questions, each with its settling observation in REPORT.md:

- M17: where `now.device` and `observation.sentAt` come from in production, and whether a decision's device instant is shared across a run (no caller exists in `src/`); the derivation of `Observation.sentAt` is silent in the specs.
- M18: the production format of allocation ids (the tiebreak at `combine.ts:297` compares them); same-attempt reach through the re-resolution path at `decide.ts:118`.

Requests for further work:
- FOLLOWUP.md item 1 (who supplies the engine's instants)
- FOLLOWUP.md item 2 (derivation of Observation.sentAt)
- FOLLOWUP.md item 3 (writers of Allocation.mergedAt; allocation id format)
- FOLLOWUP.md item 4 (allocations per attempt)
- FOLLOWUP.md item 5 (failure of a payment whose only allocation is suspended: final consumers)
