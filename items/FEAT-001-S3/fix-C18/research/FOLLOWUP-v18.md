# Follow-up missions

Each sits outside MISSIONS-v18. Source `/home/claude/ep-cur` at `f982b898c2077fac6a09f3163da507efb5014435` unless stated.

1. **Past-due statements and reading order (I).** For a statement claim carrying a past-due amount, together with a receipt or user's entry, a scheduled-payment notice and a failure or return, establish which results (payment state, amount owed, questions) depend on reading order. M11 did not include statement claims; `R6.past_due.reopen` and `R6.past_due.date_unknown` were read but not run.
2. **Corrections across sender revisions (A).** For payments and unmatched failures recorded under an earlier or non-current binding revision, establish which corrections and receipts relate to them in each reading order (`engine/owner.ts:661-663`, `:731`; `engine/rules.ts:64-69`). No sweep here used a second revision.
3. **Several bills (A).** For one sender bound to two bills, establish which corrections resolve to owner `several`, what the card offers, and how a later receipt or notice treats that correction. All runs here used one bill.
4. **Unequal amounts (I).** For corrections whose amount differs from every recorded payment, or with no usable amount, beside a payment of another amount, establish the exit and the reading-order dependence. All sweeps here used equal amounts.
5. **Refund credits and ended or scheduled payments (J).** Establish which payments a credit claim can match, including failed, cancelled and scheduled ones, and what it changes. `resolveCredit` was not traced.
