# RAISE-C1-1

- Source: red-team (vet4), review cycle C1, on `DESIGN.md` (response verbatim in `07_CYCLES/C1.redteam.md`)
- Section: Risk Register
- Position: item 1 of the review

Verbatim:

### M1. Slice 2, "Unit order": the new unit order puts date ahead of event index for every event, not only inside one interpretation (MED, contract-tightening · minor-local · area: Slice 2 / `compareUnits`)
- **Finding.**
  - Verified: Seams changes `compareUnits` from (kind rank, eventIndex) (`decide.ts:91-97`) to (kind rank, effectiveDate, kind, eventIndex). `provisional.sort(compareUnits)` (`decide.ts:106`) orders units across events, so for two same-rank events of one email, the earlier claim date now decides first whatever the event index.
  - This is not canonicalization. `eventIndex` is a deterministic position (HANDOFF:195), not supply order.
  - B2 lists only "of a failure and a return in one interpretation the earlier-dated is decided first". The cross-event rule is a proposed rule that is not listed for the owner.
- **Why it matters.**
  - Inferred: an email carrying several same-kind events (an activity digest listing receipts newest first, or two notices) is decided in a different order. Each unit is decided against the state the earlier ones leave (03:39), so receipt assignment and same-payment relations can change.
  - CLAUDE.md: a proposed rule must not stand as an established contract.
- **Evidence.**
  - Verified: no existing test has same-rank events with different indexes. The only multi-event inputs are `decideCorrections.test.ts:386`, `reviewCycle1.test.ts:180,194`, `reviewCycle3.test.ts:40`, `reviewCycle4.test.ts:100` and `reviewCycle7.test.ts:39`, and all have differing kinds. "Every existing test passes" therefore cannot detect the change, and neither can C18-3a, which only permutes supply order.
  - C18-3i asserts "Event 9's units decide before event 10's of the same rank". Under the Seams key that holds only when the two units' dates and kinds tie.
- **What the evidence requires.** Proposed, pick one:
  - (a) order by (kind rank, eventIndex, effectiveDate, kind). This keeps the within-interpretation failure/return rule and leaves cross-event order as built.
  - (b) keep the key, add the cross-event rule to B2 with its rationale, and add a case: two same-kind events in reverse date order, with the outcome derived from 03.
