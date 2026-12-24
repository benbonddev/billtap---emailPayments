# Result: dispatch 235, scoped re-gate of C12

**Verdict: (d) incomplete. Status: needs-decision.** Full verdict: `05_GATE.md`.

The approach is sound and close. My own build of it fixed the double-payment case, made the statement amount independent of reading order, replayed every decision, and added no false "paid" where the biller had shown the charge. Two statements in the rule are untrue.

1. **An ignored notice can raise what an owing cycle owes (new with this delta).** In the design's own $50 + $50 and $20 example, with one $50 also returned, the May 1 notice read last moves the bill from $50 to $70. It is logged as Ignore with no card or alert: 1,920 of 10,080 orders, against 0 as built. 03's Ignore row says "No bill change", and 03:52 says Alert on an open cycle. Missing: the outcome for this case.
2. **A figure newer than the $0.00 is capped by it (older, but the delta says otherwise).** $0.00 on May 2, $30 past due on May 8, $30 paid May 10 and returned May 14: $0 owed instead of $30 in 120 of 360 orders, and the user is told the bill stays paid. The same as built and before the repair. Missing: how a later figure is read, or a stated limit and owner for it. D-016's formula has the same cap.

Four smaller notes, none blocking, are in the verdict: two limits to state more fully, the data controls for `shownOwed`, and what X55 and X56 are.

Checks run in a disposable copy at `/tmp/g235`: 1,432 tests pass at 9a63d7d; with the delta, only S-28's expected value and the hand-built facts change, as the design says. No registered root was changed. The designer's patch and evidence were not read, being withheld.
