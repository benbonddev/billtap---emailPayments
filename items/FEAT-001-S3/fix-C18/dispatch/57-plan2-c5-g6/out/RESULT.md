verdict: partial

Missions M28, M29 and M30 are answered against their contracts. Partial because two sub-claims stay unresolved, each stated in REPORT.md under "Partial or trail cold missions":
- M29: whether `rules.ts:218` and `state.ts:45` can be reached from caller-built inputs (no probe triggered them; derivation only).
- M28(b): same-`eventIndex` events were probed for the four tabled kind combinations, not every combination.

Summary:
- Built: `decide` and `replay` have no production caller; `src/app/ingest.ts` and its `{ kind: 'ignored' }` result do not exist at revision f91b06bc (searches and `git log --all` in REPORT.md). The seam is specified only in the design copy (`HANDOFF.md:628-653`), not in `context/`.
- Nothing validates event shape: two same-kind claims in one interpretation give two decisions with equal `subject`; two events with one `eventIndex` give one decision and silently drop the other event.
- Replay picks a claim by kind (first of that kind), so a second same-kind `received` or `scheduled` decision replays to a different outcome without error. The store accepts such decisions.
- No caller catches a `decide` or `replay` throw; the only callers are test helpers.

Requests for further work: see FOLLOWUP.md (F1 to F4).

Files written:
- /home/claude/billtap---emailpayments/items/FEAT-001-S3/fix-C18/dispatch/57-plan2-c5-g6/out/REPORT.md
- /home/claude/billtap---emailpayments/items/FEAT-001-S3/fix-C18/dispatch/57-plan2-c5-g6/out/FOLLOWUP.md
- /home/claude/billtap---emailpayments/items/FEAT-001-S3/fix-C18/dispatch/57-plan2-c5-g6/out/RESULT.md
