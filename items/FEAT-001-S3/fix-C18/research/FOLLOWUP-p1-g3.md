Neutral missions found outside the group:
1. Find every site that reads or selects among `EngineEvent.interpretations[].claims`, `DecideInput.events` and `EngineState.reportedFailures` by list position (`.find`, `[0]`), and state which are order-independent and which are not.
2. Establish what `build/S3-REVIEW.md` and the S3 design notes record under A21, A30, A31 and "cycle 9, P1", and whether they define an order, uniqueness or id scheme for `reportedFailures`. The note files must be added to the repository roots.
3. Trace `resolveScheduled` (`owner.ts:553-609`) and `resolveCredit` (`:704-739`) to the rule outcome and card, recording how each handles zero, one and several matches among attempts and entries. M10 covered only `received`.
