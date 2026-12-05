# FEAT-001-S3 scenarios (expected outcomes, written without reading code)

Two scenario writers worked in parallel from the specs, the handoff and `build/S3-DESIGN-NOTES.md` at `389977d`,
never opening `src/`:

- **Group A, S-01 to S-39:** the engine's decisions (owner resolution, outcomes, the changes, cards and monitoring
  events a decision proposes). Index and open points: `INDEX-A.md`; shared literals: `FIXTURES-A.md`.
- **Group B, S-40 to S-68:** money and the combined view, the settle table, DD-30 pairs, matching bounds,
  displacement and cycle facts. Index and open points: `INDEX-B.md`; shared literals: `FIXTURES-B.md`.

Each scenario has `S-nn.inputs.md` (no outcomes) and `S-nn.md` (working, expected outcomes, invariants).
