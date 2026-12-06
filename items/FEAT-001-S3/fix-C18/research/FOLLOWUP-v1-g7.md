# Follow-up missions (group 7)

1. **J · who supplies the engine's instants.** At revision `f91b06b` nothing in `/home/claude/billtap---emailpayments-src/src` calls `decide`,
   `displace` or `replay` outside tests (`src/app/` holds `types.ts` only). Find, in any app-layer or ingest code that exists in the workspace
   beyond `src/`, and in the design texts, every place that builds `DecideInput.now.device`, `DecideInput.now.anchored`,
   `DecideInput.observation.sentAt` and `DisplaceInput.now`/`today`: the instant's source, whether one value is shared by every
   decision of one run or read per decision, and whether it is passed through `canonicalInstant`.
2. **J · derivation of `Observation.sentAt`.** Establish how `Observation.sentAt` is obtained (mail header, provider timestamp, other), whether the
   chosen source is covered by the signature the verdict rests on, and what is stored when it is absent, unparseable or later than `observedAt`.
   (Specs 02, 03, 04 name the field and say a claim's fallback date is the Date header; none defines the field's derivation.)
3. **D · writers of `Allocation.mergedAt` and of allocation ids.** For `mergedAt`: every writer in the workspace (the design assigns it to the
   `reevaluate` link of a BillTap payment, DD-27) and the instant it stamps. For ids: the format of allocation ids created by a decision (the
   renaming of provisional `@proposal:local` ids, DD-12's "derived from the decision ID and a local index") and whether text order of those
   ids has any relation to creation order.
4. **I · allocations per attempt.** Establish whether any validator, writer or design text limits an attempt to one live allocation, or permits several
   live allocations of one attempt on one or on different occurrences, and which operations (record partial, picker answers, lineage moves) can
   create more than one.
5. **D · outcome of a failure claim for a payment whose only allocation is suspended.** Trace, from the correction path through `cycleFacts`, `needsPlacing`
   and `combineCycle`, every consumer of the state "attempt `failed`, only allocation both `suspendedAt` and `reversedAt` set" to the final surface
   (card, combined view, `cycleViews`), recording what each shows for that payment.
