# FEAT-001: next

## Where work stopped

Stage design, move 4b, **parked `NOT READY — needs decision`**. Lineage L1 used all 10 cycles; total 12 of
15. Cycle 10 left two verified Highs on the host contract (BillTap's settlement law; an incomplete
`recordUserPayment` outcome table) and one Medium (`monitoringEvents` by time). The same proposition has
recurred since cycle 8, so the method changed to a class sweep: M-17 (Sonnet, read-only) re-derives every
C5 field and every payment-path outcome from BillTap's code; output `design/research/M-17.md`.

## Next action

The owner's answer to the decision card below. Meanwhile M-17 runs; its result is needed on every branch.

## In flight

- M-17 host contract class sweep (`design/02_MISSIONS.md`), output `design/research/M-17.md`.

## Decision cards

**DC-1: how to finish the FEAT-001 design after the review ceiling.**
- (A, recommended) Record a G5 re-cut on the premise "07's host contract is BillTap's behavior", replace
  it with the M-17 field-by-field mapping, fold, and confirm in lineage L2 with at most the 3 cycles left
  of the 15 in total. If L2 does not converge, park again; nothing else changes.
- (B) Fold M-17 into revision 12 and freeze without another review; the fold is recorded as unconfirmed
  residual risk carried into the build's reviews.
- (C) Stop at revision 11 for an owner read before anything else.
