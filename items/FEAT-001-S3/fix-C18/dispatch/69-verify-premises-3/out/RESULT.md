verdict: incomplete

isolation: procedural (the worker read the dispatch's `in/`, the shared contract, the source and context at f91b06bc, and the design copies named in CONTEXT; nothing was mounted alone).

## Summary

- **Premises:** all 23 have answers from the source at `f91b06bc17197723cd85dcfa5470a7666c38262e`, many with granted reproductions in the disposable copy `/tmp/vp3`. 19 are answered and 4 are partial.
- **Partial (P05, P11, P15, P17).** In each case the engine's behavior is settled. What is open depends on unbuilt layers (S6's state assembly and write mapping, the C6 seam) or on host facts, or the reach is observed only (P11).
- **Not built.** No `decide`, `displace` or `replay` caller exists outside tests, so every finding describes built engine behavior, not available behavior.

## Partial

- **P05.** Engine writes never introduce differing overlay amounts or dates. Whether S6 removes replaced overlay records, and how user corrections are written, is not built.
- **P11.** No suite assertion changes when supply order is reversed, and no suite input feeds equal-rank claims. Only reversal was tested, not the design's specific canonical order. Tests that call the internals directly, and states inside one decide call, were not permuted.
- **P15.** The engine's behavior with duplicate ids, cycles, occurrence keys and event indexes is established. Whether S6, the host or the parser can supply such duplicates is unresolved (trail cold in `context/` for host key uniqueness).
- **P17.** The store codec canonicalizes stored instants. The engine itself neither checks nor canonicalizes `now.device`, and `Decision.inputs` is stored as plain JSON. What S6 passes in is unresolved.

## Questions the set did not ask

1. **Ties in `lastHeld`.** When one attempt's allocations share a `reversedAt` (the same `now.device` in one call), the tie is broken by id text across provisional and stored ids (`combine.ts:296-297`). Which allocation places the row?
2. **A suspended payment that later fails.** Its allocations get reversed too, while `cycleFacts` skips suspended rows but still ranks them (`decide.ts:324-326,840-842`; `combine.ts:293-300,366-376`). On which cycle, if any, does the ended row appear?
3. **A receipt for a scheduled payment whose only allocation is suspended.** It counts as "counted" (`owner.ts:395`), and `occurrenceOfAttempt` then falls back to the last array element. Which cycle does the receipt confirm on?
4. **Allocations matched by occurrence alone.** `combine.ts:300` and `displace.ts:44,60` match allocations by occurrence key without `billId`. Can two bills share an occurrence key?
5. **A successor that already has a CycleState.** `move_cycle_state` copies only the fields defined on the source (`state.ts:187-192`). What does the successor end up holding?
6. **Several occurrences replacing one key.** When several list the key in `replaces`, the first in host read order is the successor (`displace.ts:59`).
7. **No validation in decide or replay.** Neither validates `eventIndex` uniqueness, id uniqueness or the form of `now.device` (`decide.ts:100-135`, `replay.ts:67-82`).
8. **displaced_payment options** come from host `state === 'open'`, in host read order, not from the engine's `isOpen` (`displace.ts:73`).
9. **acceptedSigner** records the first matching signer in `verifiedSigners` order (`relate.ts:22-26`). Is the verdict's signer order canonical?
10. **No rule for several matching withdrawn attempts** in `resolveReceived` step 0 (`owner.ts:424-427`).
11. **The `link: 'several'` reconcile card.** It lists only the first occurrence while its attempts and payments span cycles, and the proposal's `candidates` is empty (`decide.ts:524,607-613`). Which occurrences does stamping cover?

## Requests for further work

- Re-run P11 under the canonical order the design proposes, and log the states inside one decide call (`decide.ts:123,132`).
- Settle P05, P15 and P17 from S6's design or build: how `EngineState` is assembled, how `put_overlay` maps to Overlay writes, and how `now.device` is constructed. Settle the host contract on occurrence-key uniqueness (P15).
- Answer unasked questions 1 to 11 above.

Files written: `out/VERIFICATION.md`, `out/RESULT.md`.
