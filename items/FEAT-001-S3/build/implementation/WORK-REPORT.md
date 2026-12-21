# C18 Slice 2 amendment

The pure decision engine now uses semantic amounts, canonical nested memberships and reproducible cached-unit selection.

src/engine/canonical.ts — Normalize nested memberships and both recorded states before their consumers.
src/engine/claimOrder.ts — Share the unchanged kind ranks without an import cycle.
src/engine/decide.ts — Capture the original unit and its selection state and separate financial evidence from displayed amounts.
src/engine/owner.ts — Normalize direct ownership inputs and require semantic scheduled and credit operands.
src/engine/relate.ts — Select financial and displayed amounts under their distinct contracts.
src/engine/replay.ts — Decode v2 and replay the uniquely identified original unit.
src/engine/state.ts — Normalize supplied state before ordered updates read existing records.
src/engine/types.ts — Describe the exact event key and two-state replay envelope.

## C18 repair Slice 3

Receipt and credit ownership now uses the full qualifying payment group. Failure receipt decisions compare every matching failure date. Receipt, credit and correction questions list every payment occurrence they cover, while bill/cycle and displacement pickers list their distinct offered choices. The synthetic regression suite exercises retained and keyless allocations, number/amount precedence, all six credit attempt orders, host identity duplication, replay and original-displacement timing. See C18-S3-REPORT.md for entry-baseline differences and validation.

Final regression comparison on 80584e8 and the candidate: 41 entry failures and 32 entry passes, then all 73 pass. The final typecheck, guard and 615-test instrumented engine run passed. The census checked 7632 proposal returns and 3781 cards; provisional current-local references were distinguished from captured payment identities. No unresolved scenario or code finding remains for developer action before review.

### Not performed

The coordinator records the package-wide official repeat and dispatches fresh code review. The conditional build remains open pending that review and its disposition.

### Repair 3 reviewer handoff

Match receipt and credit groups before placement and carry full card coverage.

src/engine/decide.ts — Project every named payment's affected cycles onto questions and deduplicate selectable options.
src/engine/displace.ts — Offer each open occurrence once on a displaced payment picker.
src/engine/owner.ts — Select the full receipt or credit match group before determining placement and compare every linked failure date.
