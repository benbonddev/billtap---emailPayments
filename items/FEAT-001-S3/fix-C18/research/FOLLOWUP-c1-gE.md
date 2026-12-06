Neutral missions found outside my group or not completed:

1. **(B, A)** For `StoreWriter.put` of kind `Claim` (`src/store/kernel.ts:285-360`), establish what happens when two `put` calls in one `transact` carry the same `id`, and when the second differs in content. I read the working-copy logic (`working.has(s)` bypasses the "read first" check) but did not reproduce it.
2. **(A, G)** From `apply_statement` (`src/engine/types.ts`, `state.ts`) trace every consumer of `statementDate` and `closedAsOf` on `CycleState`, and what each does with a value that is not a civil date (observed written by `decide`: `statementDate: '0000-00-00'`).
3. **(C)** Locate any text in `context/` or the design copies that states how the C6 shape (`interpretations[].bindings[]`, `claims[].eventIndex`) maps to the engine's `EngineEvent[]` (one `binding` per interpretation, grouped by `eventIndex`).
4. **(J)** Find every site that decides "which event a claim belongs to" or compares `eventIndex`, in `src/` and the design copies, under any name. Seen so far: `decide.ts:113`, `decide.ts:985`, `owner.ts:97`, `replay.ts:40,53`.
