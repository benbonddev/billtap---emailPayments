# Follow-up missions (neutral; outside or beyond group 3)

1. **A (path trace).** From each proposal `decide` returns (`changes`, `effects`, `cards`), trace how the records are written, cards shown and answered, and events delivered, to what a person sees. No such code is under `src/` at `baa5d7c9a2d40520cb320217923307745d285579`.
2. **B (contract).** Document what supplies `EngineState.reportedFailures` (`src/engine/types.ts:62-67`), `DecideInput.pending`, and the host read's date span (`BillTapEmailHost.listOccurrences`, `src/ports/host.ts`): which records and which date range each holds.
3. **B (contract).** Document what sets `ClaimView.dateMeaning` for `failed`, `returned` and `cancelled` claims, and which values each producer can emit. It is read at `src/engine/owner.ts:642` and `src/engine/decide.ts:507`.
4. **C (assumption).** Establish what the host does to `payments`, `remainingCents` and `reconciled` when a user edits, moves or removes a payment entry that a module record names by `paymentId`.
