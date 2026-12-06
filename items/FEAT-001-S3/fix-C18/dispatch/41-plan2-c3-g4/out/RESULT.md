verdict: partial

Group 4 (M19 to M23) researched against revision f91b06bc17197723cd85dcfa5470a7666c38262e of `src` and `context`, with the three design copies as documentation. Nothing in the roots was modified; probes ran only in a disposable copy at `/tmp/emailpay-exp`.

Answered against their contracts: M19 (card kinds, proposal fields, owner `candidates`, `paymentIds`, ordering and duplicates, with probes), M21 (CycleState lifecycle for the in-`src` mechanisms), M23 (every site in `src`; duplicate-id behavior observed).

Partial:
- M20: no writer or checker of `cycleRevisions` or `hostFingerprints` exists in `src` (enumerated); the finalizer gate and DD-23 (quoted with location) are documented; card staleness for an occurrence with a CycleState absent from the host read, or with no CycleState, is unresolved because the consumers are outside `src` (FOLLOWUP F1).
- M22: no answer path exists in `src` (excluded); the answer semantics for several options, a `link several` correction with `candidates`, and an occurrence absent from the host read are not in the documents read (FOLLOWUP F1).
- M21: persisted transitions beyond create, raise, remove and recreate are S6's (FOLLOWUP F1); whether readers should ignore a returned displaced key's kept state is flagged (FOLLOWUP F4).
- M23: whether a real host read can list one payment under several occurrences is outside the roots (FOLLOWUP F2).

Findings the designer will want to check first (REPORT, cross-mission): a `link several` correction card lists one occurrence while its `owner.options` lists all and `proposal.candidates` is empty; one `paymentId` under two occurrences changes outcomes and repeats in card `payments`; list orders and duplicates are not uniform; `displacedAt` has a single reader.

Files written: out/REPORT.md, out/FOLLOWUP.md, out/RESULT.md
