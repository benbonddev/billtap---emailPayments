# FOLLOWUP

Neutral missions found outside this group or not completable from the named roots.

1. **C · assumption.** Establish whether anything outside `src/engine/` (in this repository or the host-side design set) builds `EngineState`, `DecideInput` or `DisplaceInput`, and if so in
   what order it fills `allocations`, `overlays`, `attempts`, `cycles`, `bindings`, `reportedFailures` and `host`. Start: `src/store/port.ts:34-35` (`list` "in key order"), `src/app/types.ts`;
   settled by the S6 layer or by `items/FEAT-001/design/08_HANDOFF.md` if present.
2. **B · contract.** Document the exact shape and producers of `Claim` as emitted by the parser: how many claims of one kind one interpretation can carry, how many amounts of one meaning one
   claim can carry, and the order of `verdict.verifiedSigners`. Start: `src/ports/feat002.ts`, `src/records/records.ts:100-111`, `context/specs/BillTap-Email-Payment-Detection/02-Detection-and-trust.md:239`.
3. **I · joint consistency.** For one user payment, which records can name it as `linkedPaymentId` / `linkedTo` at once (ended email payments, overlays), and whether two ended email payments
   linking one payment can coexist. Start: `src/engine/combine.ts:98-101`, `src/engine/owner.ts:337`, `src/engine/decide.ts:306-332`.
4. **I · joint consistency.** For one attempt, which combinations of live, reversed, suspended and merged allocations can exist across occurrences, and which writers create each. Start:
   `src/engine/relate.ts:94-98`, `src/engine/combine.ts:293-328`, `src/engine/decide.ts:834-849`, `src/engine/displace.ts:60-95`.
5. **A · path trace.** Trace what a provisional id `@N:M` becomes after the engine (the rename `${decisionId}:${local}` named at `src/engine/state.ts:9`) and what `decisionId` derives from, to find
   whether decision order or `eventKey` reaches stored record ids. Start: `src/engine/state.ts:9-22`, `src/engine/decide.ts:83,121-123`.
