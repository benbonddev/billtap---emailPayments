# Follow-up missions (outside every mission of this group)

### F1 · C assumption
**Directive.** Establish which code supplies `EngineState.reportedFailures` and `observation.sentAt` to the engine, and what exists of each at the revision. Starting points: `src/engine/types.ts:67`, `src/engine/owner.ts:308-314`, `src/engine/decide.ts:348`, `src/engine/owner.ts:585`. `S3-DESIGN-NOTES.md` A21 and A22 (lines 623-658) name a later slice as supplier.
**Sufficient evidence.** Every writer or producer with `path:line`, or the searches showing none, and every reader.

### F2 · C assumption
**Directive.** Establish where a payment attempt with source `manual` and a `PendingManualPayment` record are created, and which engine paths read each. Starting points: `src/records/records.ts:113-117`, `src/app/types.ts:73`, `src/engine/combine.ts:219,381-384`.
**Sufficient evidence.** Creation sites or the searches showing none; readers with `path:line`; which claim-matching paths see each record.
