# RAISE-C7-1

- Source: external review after freeze (re-entry 1): the per-slice blind review of the build's Slice 2, on d9f8ca0
  (response verbatim in `07_CYCLES/C7.external.md`); adjudicated "the design is wrong" (`../build/C18-S2-ADJ-1.md`)
- Section: Findings
- Position: item 1 of the review ([P2])

Verbatim:

### [P2] Sorting amounts by meaning name makes "balance" the preferred fallback, so a scheduled notice holds the account balance

**Impact:** `anyAmount` used to return the first usable amount in the parser's order. It now returns the first by meaning name, because `canonicalClaim` sorts amounts by `meaning` text. The fallback preference is therefore balance, then credit, due, minimum_due, paid, past_due, scheduled, statement_balance. Every reader that falls back to `anyAmount` now prefers an account balance over an amount due, and a minimum due over a statement balance.

Where money moves: a verified scheduled notice that has no `scheduled` amount but states a balance and an amount due now always creates and allocates a scheduled payment for the balance. The money check reads `above`, so the hold is lost and the outcome drops from pending to notice.

**Evidence:**
- `src/engine/canonical.ts:47` sorts amounts by meaning. `src/engine/relate.ts:170-172`: `anyAmount` takes the first usable one.
- Readers that fall back to it:
  - `decide.ts:334` (`scheduledFacts`, which feeds `holdMoney`)
  - `decide.ts:890` (`scheduledChanges`, which creates the payment at `:914`)
  - `owner.ts:557` (`resolveScheduled`) and `owner.ts:705` (`resolveCredit`)
  - `relate.ts:199` (`claimAmount`'s own fallback, used for card amounts and the recorded locator)
- Probe: a $100 bill and a verified scheduled notice carrying `[due 10000, balance 50000]`.
  - This commit, both orders: `R8.notice`, money `above`, `create_attempt` of 50000, no hold.
  - Parent commit, `[due, balance]`: `R8.pending`, money `equal`, `create_attempt` of 10000, one hold. Only `[balance, due]` gave 50000.
  - So the change removes the order dependence by fixing the worst choice for all inputs. A $500 scheduled payment then sits on a $100 cycle, and a later $100 receipt no longer matches it.
- The design anticipated this only for named meanings (its "wrong repair" note: "due" sorting before "paid", case C18-3b, handled by `claimAmount`). For the fallback it says `anyAmount` is "unchanged in rule, over canonical order" (`08_HANDOFF.md:316`). C18-3a's claim of "no difference on existing inputs" does not cover this, because no fixture has a claim without an amount of its own meaning that carries both a balance and a due.
- Per CLAUDE.md, this is a proposed rule, not a specified contract: no spec or ruling sets a fallback preference among meanings. The closest the specs come is 03's "Enough money" ("the amount the reminder is for") and principle 7 ("asking beats being wrong").

**Fix direction:** make the fallback order an explicit, reasoned preference, or stop falling back where money changes. For example, a scheduled notice with no `scheduled` amount could ask instead of creating a payment. Record the choice as a decision for the owner (it is part of the B2 "unstated choices" the handoff already lists), and pin it with a regression case.

**Confidence:** high that the behaviour is as described (demonstrated); medium on severity, since it depends on how often parsers emit a scheduled notice without a `scheduled` amount.

---
