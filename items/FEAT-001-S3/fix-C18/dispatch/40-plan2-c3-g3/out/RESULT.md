verdict: complete

All six missions (M13 to M18) are answered against their type contracts, with `path:line` evidence, reach words and a coverage line, at revision f91b06bc17197723cd85dcfa5470a7666c38262e. Consumers outside `src` (the S6 application layer that writes records and cards, the writer of `reportedFailures`, the writer of the `withdrawn` lifecycle, external callers of `watchEnds`) are recorded as outside the repository and labelled documentation-only; they are listed as follow-up missions.

Follow-up requests:
- FOLLOWUP 1: S6 mapping of `Change` kinds to record writes and the source of `reportedFailures`.
- FOLLOWUP 2: consumption of the card fields `attempts`, `payments`, `occurrences`, `options` by the card store and `act`.
- FOLLOWUP 3: writers of `PaymentAttempt.lifecycle` and `endedOn` outside `src/engine`.
- FOLLOWUP 4: external callers of `watchEnds`.
