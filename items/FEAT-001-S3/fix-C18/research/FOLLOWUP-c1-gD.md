Neutral missions:
1. For each card kind, which occurrences does a stamp (`cycleRevisions`, `hostFingerprints`) cover when the card's `occurrences` omit occurrences named by `attempts`, `payments` or owner `options`? Source: S6 design text and any S6 code once it exists.
2. For an occurrence key that is absent from the current host read but whose `CycleState` is stored, what fingerprint is stamped on, or compared for, a card that names it?
3. Can BillTap's host reader at `e7a512b0aaf8094ba3b731859a12f80146a06fd5` list one payment ID under more than one occurrence? Which payment kinds (cumulative or partial, deferred, re-keyed) could do so?
4. Where, if anywhere, is a stored `displaced_payment` picker's option list recomputed after a displaced key returns to the host read?
5. Does any producer of evidence (FEAT-002, DD-24) emit one event with two interpretations of the same bill? That is the precondition for duplicate `two_bills` options.
