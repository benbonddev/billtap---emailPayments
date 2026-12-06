# RAISE-C3-1

- Source: closer (`fix-plan-review-red`), review cycle C3, on `07_CYCLES/C3.handoff.md` (response verbatim in
  `07_CYCLES/C3.closer.md`)
- Section: Material finding
- Position: item 1 of the review

Verbatim:

**M1. Medium (contract-tightening) · area: Slice 1, case C18-2b (combine's last-held rank) · `verdict-class: minor-local`**

- **Problem (verified):** Today `cycleFacts` gives a suspended, non-reversed allocation the same rank as a live one: `rank()` returns `'￿'` whenever `reversedAt` and `mergedAt` are unset (`combine.ts:296`). It then breaks the tie by the greater `id` (`:297`). The row loop skips every suspended allocation (`:300`).
  - So for an attempt with a live allocation L and a suspended allocation S where `S.id > L.id`, today's code picks S as last-held. The one-row check (`oneRow`) fails on L and S is skipped, so a withdrawn payment's row appears on no cycle.
  - `occurrenceOfAttempt` already prefers live in any array order (`relate.ts:96`).
- **Why C18-2b cannot catch it (inferred):** The case is written with an unspecified lifecycle and only "both orders".
  - With an accepted attempt, rows come per live allocation (`combine.ts:315-320`) and never read `lastHeld`, so the case passes on unchanged code.
  - Even with a withdrawn attempt, array order does not reach combine's tie, which is decided by `id`.
  - So a wrong repair that leaves combine treating suspended as live would pass all of Slice 1's acceptance. The consequence: a missing withdrawn row drops `withdrawnPayments`, which `billtapSide.stillSettles` reads (`combine.ts:257`), so a user's settled entry could still settle the cycle. That breaks the R6 guarantee "live if any". Reaching this needs a split payment that is partly displaced and then undone (X22/X23 territory), so it is uncommon but possible.
- **Smallest amendment (proposed):** Make C18-2b a withdrawn attempt, run it in both id orders as C18-2c already does (including `S.id > L.id`), and assert the withdrawn row appears on L's cycle. Add it to Slice 1's "Wrong repairs these catch" list as "a last-held rank that ties live and suspended (C18-2b)".
