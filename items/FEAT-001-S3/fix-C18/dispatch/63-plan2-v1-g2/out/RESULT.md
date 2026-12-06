verdict: complete

M05 and M06 are answered against their type contracts (H producer execution model, J other deciders) at revision `f91b06bc17197723cd85dcfa5470a7666c38262e`. Every mission start line held its named symbol.

- M05: `applyChanges` copies five arrays and appends or replaces in place (overlay `put_overlay` also removes the same-status overlay); no sort is applied to state collections; ids are `@<proposalIndex>:<local>` and are compared as text everywhere; the callers are `decide.ts:123`, `decide.ts:132` and a discarded throwaway at `decide.ts:429`, plus tests; nothing outside `src/engine/` imports the engine.
- M06: order-sensitive readers enumerated in sections A (read state array position: `relate.ts:94-98`, `combine.ts:47-70`, `state.ts:210-214`, `owner.ts:468-477`), B (read after a sort, depends on text id order) and C (host order). Five behaviors reproduced in a disposable copy in `/tmp/ep-m05`; the source roots and Git state were left untouched.

REPORT.md was not written to disk: the harness refused a report file from this subagent, so the full report is in the hand-back message.

Files written:
- /home/claude/billtap---emailpayments/items/FEAT-001-S3/fix-C18/dispatch/63-plan2-v1-g2/out/FOLLOWUP.md
- /home/claude/billtap---emailpayments/items/FEAT-001-S3/fix-C18/dispatch/63-plan2-v1-g2/out/RESULT.md

Further work requested: see FOLLOWUP.md (3 neutral missions).
