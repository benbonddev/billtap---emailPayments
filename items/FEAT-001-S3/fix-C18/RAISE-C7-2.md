# RAISE-C7-2

- Source: external review after freeze (re-entry 1): the per-slice blind review of the build's Slice 2, on d9f8ca0
  (response verbatim in `07_CYCLES/C7.external.md`); adjudicated "the design is wrong" (`../build/C18-S2-ADJ-2.md`)
- Section: Test gaps (third item), with the Residual risk item it refers to
- Position: test gap 3 of the review, and residual-risk item 2

Verbatim:

- The permutation helper (`__tests__/permute.ts`) does not reorder nested arrays outside the design's key list: calendar closures, `signingDomains`, `replaces`, `evidenceIds`, `countedEmailPayments`, `reasonCodes`. The code that reads them uses sets or `.includes`, so decisions are unaffected. But `proposal.inputs.context` (calendar, binding views) still records them in the order they were supplied (see residual risk).

Residual risk named by the same review, which this test gap refers to:
- The recorded `Decision.inputs` are not fully canonical: the calendar closures and the binding views' `signingDomains` keep their supplied order. If S6 digests stored inputs to decide whether to raise a revision, reordering those arrays could raise one spuriously. That is the design's argument for canonical output; not verifiable until S6 exists.
