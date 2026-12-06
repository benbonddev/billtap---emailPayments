verdict: complete

Revision read: f91b06bc17197723cd85dcfa5470a7666c38262e (src and context); design copies as named in in/CONTEXT.md. Isolation: procedural (not enforced). No commands were run beyond read-only grep/sed/git log.

- F1: answered. No sentence in the specs, design copies or context/ orders record timestamps (reversedAt, suspendedAt, mergedAt, displacedAt, Decision timestamps) across calls or says what happens when the device clock goes backward after a write. Nearest hits are classified in REPORT.md (source of timestamps, skew against Google time, a test-only "virtual clock only moves forward", "reversed last" in N A29(3)/A30(3)). Absence reach: enumerated by keyword search plus targeted reads.
- F2: answered. DD-27 link commit: linkedPaymentId on the email PaymentAttempt, mergedAt on the email Allocation, a confirming Overlay on the user's payment; "on one cycle" is the only occurrence condition stated; no Change kind carries the link or the merge (only put_overlay matches the overlay part); the instant for mergedAt is unspecified (C4a row says time "none"). src/ has no writer of mergedAt and no reevaluate/link code (only declarations and test fixtures).

Requests for further work: see FOLLOWUP.md (4 neutral missions).

out/REPORT.md was NOT written: the write was refused by the harness (subagents return reports as text). The full report is in the SubagentHandback message.

Files written:
- /home/claude/billtap---emailpayments/items/FEAT-001-S3/fix-C18/dispatch/27-plan2-c1f-gA/out/FOLLOWUP.md
- /home/claude/billtap---emailpayments/items/FEAT-001-S3/fix-C18/dispatch/27-plan2-c1f-gA/out/RESULT.md
