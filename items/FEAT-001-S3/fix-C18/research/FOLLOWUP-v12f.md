# Follow-up missions (neutral; not completed here)

1. **B, contract.** State, for failed, returned and cancelled claims, which date goes in `Claim.effectiveDate` and which `dateMeaning` it carries, including an email that states both a payment date and a failure date. (No document read states it.)
2. **B, contract.** State whether a `listOccurrences` answer contains canceled occurrences and which date `from`/`through` filter on, and establish what BillTap's occurrence reconstruction does at `e7a512b0` (reference not mounted).
3. **A, rule.** Establish how far back the watch read must reach: `H:415-416` and `S07:340` differ.
4. **B, contract.** Name the stored records `reportedFailures` is built from, the test for "tied to no known payment", whether "verified" is required, and the date the 35-day limit is counted to.
5. **A, transition.** State the `act` transition for each card shape, and the date each answer writes as `failedOn`/`endedOn`.
6. **B, contract.** Name the supplier and value of `Decision.rulesVersion`.
7. **A, path.** Establish which sent time a scheduled attempt should hold after a later notice restates it (`state.ts:106-115`; probes P6, P6b).
8. **C, assumption.** Establish whether text order of overlay IDs (`canonical.ts`) is the order `correctionFor` (`combine.ts:49-59`) may treat as "latest" (probe P7).
