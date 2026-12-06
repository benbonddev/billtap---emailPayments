verdict: complete

M20 and M21 are answered against their contracts (types J and B) at revision `f91b06bc17197723cd85dcfa5470a7666c38262e`. Parts that depend on a caller the repository does not contain
are marked unresolved inside the report, not cold. Reproductions ran only in `/tmp/m20repro` (disposable copy); the roots and their Git state were not touched.

Note: the harness refused a write of `out/REPORT.md` ("Subagents should return findings as text"), so the full report is in the final message of this run, not on disk. `out/REPORT.md` does not exist.

Files written:
- /home/claude/billtap---emailpayments/items/FEAT-001-S3/fix-C18/dispatch/07-plan2-p1-g6/out/FOLLOWUP.md
- /home/claude/billtap---emailpayments/items/FEAT-001-S3/fix-C18/dispatch/07-plan2-p1-g6/out/RESULT.md

Requests for further work (each a line in FOLLOWUP.md):
- FOLLOWUP 1: who builds the engine's input collections, and in what order
- FOLLOWUP 2: parser output shape (claims per kind, amounts per meaning, verifiedSigners order)
- FOLLOWUP 3: how many records can link to one user payment
- FOLLOWUP 4: allocation combinations per attempt and their writers
- FOLLOWUP 5: what provisional ids become after the engine
