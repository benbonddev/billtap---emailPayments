# FOLLOWUP

Neutral missions found outside the group, or not completable from `src` alone:

1. For the record writes that apply a `DecisionProposal` (`changes`, `cards`, `effects`, stored `inputs`): find the code outside `src/engine` (the S6 application layer, if it is in a repository) that maps each `Change` kind to stored writes, and trace what it writes for `set_attempt_status` (`endedOn`), `attach_evidence` and `put_overlay`, and what it supplies as `EngineState.reportedFailures` (which claims, which window, whether the current email's own claims can be included). Sufficient evidence: its source with `path:line`; if absent from every repository, say so.
2. For the `Card` fields `attempts`, `payments`, `occurrences` and `options` of kinds `another_payment_email`, `receipt_differs`, `receipt_after_return`, `two_cycles` and `refund_matches`: trace how the card store and `act` consume them for each action (`same_payment`, `separate_payment`, `update_entry`, `record`, `reject`, `still_paid`, `not_paid`), including a card whose `occurrences` has one cycle while `payments` or `attempts` span several.
3. Establish every writer of `PaymentAttempt.lifecycle` and `endedOn` outside `src/engine` (undo, remove, store patches), and whether a failed or cancelled attempt can be stored without `endedOn`.
4. Establish whether any code outside `src` calls the re-exported `watchEnds` (`src/engine/index.ts:16`).
