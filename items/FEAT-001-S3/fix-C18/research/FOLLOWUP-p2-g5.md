# Follow-up missions (Group 5, M22 to M26)

Neutral missions for a later dispatch. Each asks what the code at revision
`f91b06bc17197723cd85dcfa5470a7666c38262e` (or a named other root) contains or returns; none asks for a recommendation.

## F1 · where a decision's changes reach stored records
**Directive.** Locate every site, in `/home/claude/billtap---emailpayments-src` outside `src/engine` and in any other root
named in the dispatch, that receives the `changes` of a `DecisionProposal` and turns them into stored `CycleState`,
`PaymentAttempt`, `Allocation` or `Overlay` records. For each change kind `apply_statement`, `set_balance_assertion`,
`set_closure`, `clear_closure`, `end_hold` and `move_cycle_state`, state whether the site applies it with
`applyChanges` (`src/engine/state.ts`) or by its own code, in what order within a proposal and across proposals, and under
which conditions it drops, merges or rewrites a change. Report what `src/store` (`kernel.ts`, `effects.ts`) does with a
`CycleState` whose `balanceAssertion` and `closedBy` are both present.
**Sufficient evidence.** The site list with `path:line`, the order and conditions, and a result of running one stored
sequence (for example C18-9e's re-read) through that site if it is callable in the copy.

## F2 · writers and readers of `closedBy: 'skipped'` and `openRedacted.paymentsToCheck`
**Directive.** Search every root named in the dispatch for code that writes or removes `closedBy` with the value
`'skipped'`, `closedRedacted`, and `openRedacted` (including `paymentsToCheck`), and for code that reads them other than
`src/engine/combine.ts:347, 361-362`. State what each site sets and under what conditions. If no writer exists in a root, say so for
that root.
**Sufficient evidence.** The site list with `path:line` per root, or the statement that none exists per root.

## F3 · replay of the same sequences
**Directive.** For C18-10a (statement then return, and return then statement) and C18-10g (both orders), build the stored
observations and verdicts that `replay` (`src/engine/replay.ts`) takes, call `replay` with each order, and report its whole
result: the proposals, `changes`, the resulting stored cycle fields and the combined view of the cycle, and whether each equals the
live-read result recorded in Appendix B of `out/REPORT.md` (10a: remaining 10000 and 0; 10g: remaining 10000 and 0).
**Sufficient evidence.** The standard fields for every `replay` call, the input as built, any thrown error and whether any
argument changed.
