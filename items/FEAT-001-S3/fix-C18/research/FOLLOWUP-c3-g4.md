# FOLLOWUP: neutral missions not completed, or outside this group

Each mission needs a source that is not in the two roots this dispatch named (`src` and `context` at revision `f91b06bc17197723cd85dcfa5470a7666c38262e`).

### F1 · A · path trace (the application layer S6, wherever it lives)
**Directive.** Locate the implementation of the store finalizer (`Finalizer` in `src/store/port.ts`, supplied through `KernelOptions.finalize` in `src/store/kernel.ts`), of `act(card, action)` (declared at `src/app/types.ts:188`), and of the code that maps `DecisionProposal.cards` (`CardSpec`) and `DecisionProposal.changes` to stored `Card`, `Decision`, `CycleState` and other records. For each stored `Card` field, record which function writes it, from which inputs (including which host read supplies `hostFingerprints`), and for which occurrences. Record where a card's staleness is checked, which stamps are compared per card kind, and what happens when a card lists an occurrence that (a) has a `CycleState` but is absent from the host read, (b) has no `CycleState`, (c) was removed and recreated. Then trace each card kind's user answer (`CardAction`) from `act` to its final outcome, recording what it reads from the card's `occurrences`, `options`, `payments`, `attempts` and from the decision's `owner`, `candidates` and `inputs`, including with several options, with a correction whose link is `several`, and with an occurrence absent from the host read.
**Sufficient evidence.** Writers, checkers and answer paths with `path:line`; tests on staleness and on each card kind's answer; or, if the code is not in any repository available, a statement saying so with the searches tried.
**Why.** Group 4's stamping, staleness and answer consumers are not in `src` at this revision.

### F2 · C · assumption (the host's `listOccurrences`)
**Directive.** Establish whether, in the BillTap host read that implements `listOccurrences` (pinned reference commit `e7a512b0aaf8094ba3b731859a12f80146a06fd5`, `context/HOST-REFERENCE.md`), one user payment can be returned under more than one `HostOccurrence.payments` list of the same bill in one read (for example a payment covering more than one occurrence, or a re-keyed occurrence read next to its predecessor), whether the same `paymentId` can appear twice in one occurrence's list, and what `paymentId` identifies in that read.
**Sufficient evidence.** The host reader code at that commit with `path:line`, or the contract suite case; stated reach.
**Why.** The engine's owner resolution, card `payments` lists and combined view treat each occurrence's payment list on its own, with no cross-occurrence uniqueness (REPORT M23).

### F3 · B · contract (the evidence seam's interpretations)
**Directive.** Document the exact shape of `EngineEvent.interpretations` as the evidence seam (C6, `ingestEvidence` and its callers) produces it: whether one event can carry two interpretations naming different bindings of one bill, or the same binding and revision twice, whether it de-duplicates them, and where the `events` passed to `decide` are built.
**Sufficient evidence.** Producer and validators with `path:line`; any test.
**Why.** `decide` does not de-duplicate candidates, so such an event would repeat the same occurrence in card `occurrences`, card `options` and `owner.options` (REPORT M19 section 3).

### F4 · J · other deciders (readers of a displaced cycle's kept state)
**Directive.** Find every reader, in any layer, of `CycleState.displacedAt`, and every reader of a displaced `CycleState`'s `expected`, `settledAmount`, `balanceAssertion`, `closedBy`, `statementDate` and `minimumDue` when the key is listed again by the host read, recording for each whether it counts, ignores or displays them.
**Sufficient evidence.** Each reader with `path:line` and its condition; tests.
**Why.** In `src`, `displacedAt` is read only by `displace` (REPORT M21), while the design text says a displaced key's ledger counts nowhere.
