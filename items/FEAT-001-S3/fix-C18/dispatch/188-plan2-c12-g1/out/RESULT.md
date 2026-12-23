verdict: complete

All five missions (M01-M05) are answered against their contracts from source `baa5d7c9a2d40520cb320217923307745d285579`, with reproductions in a disposable copy. Bounded gaps are listed at the end of `REPORT.md`.

- Two end dates exist. Only a payment-dated failed or returned claim from a current sender, matched by amount, uses the later `correctionWatchEnd`. The other period tests use the ordinary end.
- A verified past-due claim from an earlier binding revision reopened a cycle with no period test (reproduced).
- For the same emails, reading order can change whether a cycle stays marked paid (reproduced).
- The reconcile card for a claim tied to no payment is built from the latest opened cycle and can offer a payment that the date test excluded (reproduced).
- The engine's `decide` has no production caller in this revision, so nothing observed is shown to be reachable by a user.

Further work requested:
- FU-1: trace past-due claims and earlier-sender limits (see `FOLLOWUP.md`).
- FU-2: trace holds ended by claims tied to no payment.
- FU-3: run the reading orders not covered in M04.
