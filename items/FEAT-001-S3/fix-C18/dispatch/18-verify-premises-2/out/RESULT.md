verdict: incomplete

Checkout `f91b06bc17197723cd85dcfa5470a7666c38262e`. P12, P13 and P14 are answered. P15 and P16 are partial. Seven unasked questions were found. A granted probe in a disposable copy (`/tmp/vp2`) reproduced the key behaviors; the roots and their Git state were not touched. Isolation: procedural.

Partial:
- P15: whether a real supplied `EngineState` can hold duplicate ids or keys depends on the unbuilt S6 assembler and on whether host occurrence keys are unique. The readers' behavior with duplicates is answered.
- P16: whether `decide` can produce the equal-rank allocation tie that makes `cycleFacts`'s `lastHeld` fall back to id text order is not established.

Unasked questions:
- Which claim does a decision record, and which does replay rebuild, when one interpretation carries two claims of one kind? Probe: both proposals have `eventKey "0:failed"`, and the second replays to `R6.already_ended/ignore` instead of `R6.open.alert/alert`.
- In what order will S6 supply each `EngineState` collection, given the position-dependent readers (`occurrenceOfAttempt`, `overlayFor`, `correctionFor`, emitted `reverse_allocation` order)?
- Can one decide call leave two allocations of one attempt with equal `lastHeld` rank (all reversals share `env.now.device`), and which allocation does `cycleFacts` then treat as the payment's one row?
- Should a cycle keep an older `balanceAssertion` beside a newer statement's `expected` after `apply_statement`, with `combineFacts` reading the balance first?
- Do the three past-due amount pickers (first `past_due` vs first zero `past_due`) agree when a claim has several `past_due` amounts?
- Is `update_binding`, which matches on `bindingId` only, meant to set `statementSeen` on every revision?
- Are host occurrence keys unique across bills? (`CycleState` is keyed by occurrence alone.)

Files written:
- /home/claude/billtap---emailpayments/items/FEAT-001-S3/fix-C18/dispatch/18-verify-premises-2/out/VERIFICATION.md
- /home/claude/billtap---emailpayments/items/FEAT-001-S3/fix-C18/dispatch/18-verify-premises-2/out/RESULT.md
