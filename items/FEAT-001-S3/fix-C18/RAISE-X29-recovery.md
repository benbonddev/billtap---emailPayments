# X29: new recovery research excerpt

Source: researcher 123, REPORT-recovery-r1-g1.md; exact section below. This is fresh evidence, not an original lost report.

### Paired history 4: positive balance and correction order

A positive past_due B@T writes a balance only if selected outcome is reopen or alert; a closed cycle not contradicted by that amount ignores it and retains no balance (`src/engine/decide.ts:524`, `src/engine/decide.ts:995`). Thus a source-derived pair of orders must distinguish **retained assertion** from merely received statement:

| State/order | Result and branch |
|---|---|
| Both orders actually retain the same B@T | For unchanged payment amount/date/link/holder, final nonclosed money is the formula matrix above, independent of whether endedOn or balance was written first. Correction-first may emit reopen/alert while statement-first emits correct/reopen based on intermediate coverage (`src/engine/combine.ts:150`, `src/engine/decide.ts:479`). |
| Payment D>T fully covers B, statement first | PastDue contradicts=false, ignores and retains no B. Correction then removes that payment; fallback expected/host owed can govern (`src/engine/decide.ts:524`, `src/engine/rules.ts:146`). |
| Same correction first, then statement | No counted payment remains after T, contradicts B>0. K is open and alert stores B@T; final remaining B plus any applicable pre-T add-back (`src/engine/rules.ts:140`, `src/engine/decide.ts:1001`). |
| Repeated B@T already retained with later counted payments | If not contradicted now, no new assertion write, existing B remains and arithmetic still subtracts later payments. Exact repeat can therefore be a money no-op without a special repeat detector (`src/engine/decide.ts:524`, `src/engine/combine.ts:159`). |
| Different B at same T | Comparison is amount > counted after T, no same-date conflict test. If it alerts/reopens it overwrites stored amount; if ignored, old amount stands (`src/engine/decide.ts:524`, `src/engine/state.ts:153`). |
| Older B | No contradiction/write against newer R (`src/engine/decide.ts:516`). Newer B is still subject to contradiction gate, not unconditional replacement (`src/engine/decide.ts:524`). |

The spec's worked $20 balance, $10 later payment, $50 return example requires retaining that dated balance (`context/specs/BillTap-Email-Payment-Detection/07-BillTap-App-Integration.md:383`). Existing tests pin a $20 assertion after two earlier $50 payments (`src/engine/__tests__/decideStatements.test.ts:227`), statement before/after paid-date contradiction (`:196`, `:210`), and duplicate-ended-allocation single add-back (`src/engine/__tests__/reviewCycle15.test.ts:69`). These do not establish unconditional retention for ignored/noncontradicted statements.
