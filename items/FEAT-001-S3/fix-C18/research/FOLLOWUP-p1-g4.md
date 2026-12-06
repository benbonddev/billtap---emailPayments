1. Document where the design (outside `context/` and `src/`) defines the stored `Card` record's fields and the meaning of the per-occurrence keys of `cycleRevisions` and `hostFingerprints`, including whether `occurrences` and the stamp keys must be equal sets.
2. Document the specified behavior of the `displaced_payment` card's `pick` and `reject` (DD-09): which allocations and cycle state each writes.
3. Document the specified effect of `didnt_go_through` with a payment, and of `reject`, on a `which_payment_failed` card: which attempt, overlay and cycle records change.
