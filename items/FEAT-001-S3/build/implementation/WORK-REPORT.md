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
