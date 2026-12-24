verdict: complete

All of M01–M18 are answered at f982b89 (M14's base comparison run at baa5d7c). Parts that depend on code not in the tree (tap/act, undo, ingest, parser, consumer) are recorded as unresolved in REPORT.md.

Deviation: the dispatched skill `plan2-research-fix` does not exist; `plan2-research-questions-fix` was followed.

Key observations (details and citations in REPORT.md, section 1):
- One email with a receipt and a return can produce no change, card or effect; with two receipts the cycle can read paid and nothing alerts.
- Several outcomes depend on the order of events in the email.
- A receipt with a failed signature is kept silently once a return is known, which differs from MN-45.
- Separate emails can record a returned payment a second time when the next receipt is 6 or more days later or numbered differently.

Card confirmations and `reportedFailures` between emails are modelled by the harness, not engine code.
