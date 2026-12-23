# Follow-up missions

None of these can be settled from `src/` at `baa5d7c9`; each needs a contract document, a ruling or a later stage's code.

- **B contract.** For `Claim.effectiveDate` and `Claim.dateMeaning`, document what each meaning denotes for failed, returned, cancelled and received claims, and what a producer writes when an email states both a payment date and the date a failure took effect.
- **B contract.** Document which occurrences (range of due dates, canceled and settled ones) a `decide` call's host read must contain (`ports/host.ts` `listOccurrences`), since next, previous, first and last occurrence are taken from that list.
- **B contract.** Document who supplies `EngineState.reportedFailures`, which records it is built from, and where the age limit its comment states (`engine/types.ts:61-66`) is applied.
- **A path trace.** Trace how a user's card answer, including `didnt_go_through` with a named payment (`app/types.ts:37`), is meant to become stored changes, and which date tests apply to it.
- **B contract.** List the intended producers of `Overlay.amountCents` and `effectiveDate`, `Allocation.mergedAt`, attempt sources `recorded`, `assumed` and `manual`, and `CycleState.openRedacted` and `closedRedacted`.
