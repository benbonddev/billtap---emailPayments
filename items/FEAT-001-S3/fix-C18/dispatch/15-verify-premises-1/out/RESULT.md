verdict: incomplete

Checked out at `f91b06bc17197723cd85dcfa5470a7666c38262e`. Ten of the eleven premises are answered from source, with
reproductions in a disposable copy at `/tmp/vp15/repo`. The engine suite passes 417 of 417 tests at baseline and under
three permutations of every supplied collection.

Partial:
- P05: `applyChanges` keeps a payment's overlays in agreement when they start in agreement. Records are another
  matter: the mapping from `put_overlay` to persisted records (S6) is not built, and the `Change` names neither the
  overlay it replaces nor the copied amount or date.

Answered, with findings to note:
- P07: which reported failure is chosen depends on supply order, and the choice changes the outcome (observed).
- P10: two claims of one kind get the same `eventKey`, which gives two proposals with an identical subject. Replay
  rebuilds the first claim, so the second proposal does not replay to its recorded rule (observed). The C6 refusal is
  specified but not built.
- P09: for corrections and receipts tied to payments on several cycles, cards carry only the first occurrence and
  `proposal.candidates` is empty.

Unasked questions (detailed in VERIFICATION.md, "Questions the set did not ask"):
- Unasked: `occurrenceOfAttempt` (supply order, last element) and `cycleFacts` (latest reversal) can place an ended payment on different cycles; which governs watch periods and correction occurrences?
- Unasked: rows whose last-holding allocation stays on a lineage-replaced key are read by no combined reader; what happens to their add-back after the balance assertion moves?
- Unasked: a suspended last-holding allocation hides the row on every key even when reversed, and `needsPlacing` ignores `reversedAt`/`mergedAt`; when can both flags be set?
- Unasked: `move_cycle_state` onto a successor that already has state, or several cycles naming one successor.
- Unasked: must S6 mirror `applyChanges`' overlay copy and removal for `put_overlay`?
- Unasked: do same-subject proposals derive one decision ID and throw at `kernel.ts:201` when C6 is absent?
- Unasked: the reported-failure test takes the failure's `effectiveDate` as its end date, while the entry path may return `failed_after` for an undefined end.
- Unasked: a winning attempt with no allocation falls through (credit, correction, scheduled) instead of trying the next match.
- Unasked: duplicate CycleState, attempt-id or occurrence-key records in supplied state are resolved by first-wins versus last-wins, inconsistently.
- Unasked: for the `left` pass of `decide`, does replay rebuild the same unit set?

Files written:
- /home/claude/billtap---emailpayments/items/FEAT-001-S3/fix-C18/dispatch/15-verify-premises-1/out/VERIFICATION.md
- /home/claude/billtap---emailpayments/items/FEAT-001-S3/fix-C18/dispatch/15-verify-premises-1/out/RESULT.md
