verdict: complete

Group 3 (M11, M12) answered against its contracts at revision baa5d7c9a2d40520cb320217923307745d285579. Consumers that are not built are marked as such with their stated contract. Full answers are in REPORT.md.

- M11: an unmatched single-bill verified failed/returned claim gives a reconcile card on a closed cycle and a high alert with no card on an open one; cancelled is ignored on a closed cycle and alerts on an open one. No state change attaches the correction to any payment, and the engine keeps it only inside the returned proposal; `reportedFailures` is an input with no producer.
- M12: date bounds B1-B23 are inventoried with consumers. Most were moved by one day and observed; the rest are marked derived. The five-day, still-watched and open/closed tests do not agree for every input.

Requests for further work:
- FOLLOWUP 1: reported failures, caller side (design question; not answerable from code).
- FOLLOWUP 2: card answers (design question; not answerable from code).
