# RAISE-C1-11

- Source: red-team (vet4), review cycle C1, on `DESIGN.md` (response verbatim in `07_CYCLES/C1.redteam.md`)
- Section: Blast-Radius Wideners
- Position: item 11 of the review

Verbatim:

- C3's `applyChanges` returns canonical state on every call, including the throwaway states in `correctionFacts` and C10. This is correct by the copy-on-write evidence (`state.ts:48-80`). But every later reader in a decide call now sees records ordered by id text (`@10:0` before `@2:0`) instead of append order. C18-3a cannot detect a reader that relied on append order, because both orders are deterministic. Only the existing suite and C18-3j guard it.
