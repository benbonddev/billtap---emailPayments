verdict: partial

Missions 1, 3 and 4 are answered against their contracts. Mission 2 is answered with two open sub-points (listed below), so the group is partial.

- Mission 2: the outcome and cause for a `'garbage'` statement date was not traced; the `watchEndsFor` leak of a non-civil `statementDate` is derived but not run.

Requests for further work (also in FOLLOWUP.md):
- Trace owner resolution for a statement with a non-civil `effectiveDate` (`owner.ts` window comparisons).
- Trace `watchEndsFor` with a non-civil next-window date and its consumers.
- Establish same-key double-put behavior for kinds other than `Claim`, including a repeated `Decision` id in `put`.
- Find design text on where repeated `eventIndex` or `eventKey` is refused or decided.

Revision read: f91b06bc17197723cd85dcfa5470a7666c38262e (src, context, design copies). Reproductions ran only in a disposable copy at /tmp/r18; no source root or Git state touched. Isolation was procedural, not enforced.

Files written:
- /home/claude/billtap---emailpayments/items/FEAT-001-S3/fix-C18/dispatch/31-plan2-c1f-gE/out/REPORT.md
- /home/claude/billtap---emailpayments/items/FEAT-001-S3/fix-C18/dispatch/31-plan2-c1f-gE/out/FOLLOWUP.md
- /home/claude/billtap---emailpayments/items/FEAT-001-S3/fix-C18/dispatch/31-plan2-c1f-gE/out/RESULT.md
