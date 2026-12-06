(Per-slice blind review of fix-C18 slice 2, required by `implement-slices-fable` step 2d and dispatched by the coordinator (the implementer has no subagent tool; `_shared/module-build.md`, the fallback). Reviewer: a fresh general-purpose subagent on opus, effort high, running `review-with-risk` with the minimal code-review handoff. Target: commit d9f8ca0 in the detached checkout `/home/claude/billtap---emailpayments-c18s1`. Returned verbatim below.)

# Risk review: FEAT-001-S3 fix-C18 slice 2 (commit d9f8ca0): one canonical order, one amount rule, repeated keys refused

**What the change does:** `decide`, `replay` (including the events it rebuilds) and `displace` now put their input into one canonical order before reading it, and `applyChanges` returns its state in that order, so the order records arrive in no longer changes a result. The amount readers move to `amountOf` taking meanings in preference order plus one `claimAmount` rule. A new `malformedEvidence` check refuses two claims of one kind in one interpretation, and two events with the same index.

**Files reviewed** (all read in full, plus their callers in `owner.ts`, `combine.ts`, `allocation.ts`, `rules.ts`, the `stableStringify` helper in `core/digest.ts`, the tests, and the slice 2 contract in `items/FEAT-001-S3/fix-C18/08_HANDOFF.md`): `canonical.ts`, `decide.ts`, `replay.ts`, `displace.ts`, `state.ts`, `relate.ts`, `owner.ts`, `index.ts`. There is no `context/REVIEW.md` or `.claude/REVIEW.md`.

**Findings:** P0 0 · P1 0 · P2 1 · P3 0

**Verification:** typecheck is clean and 460/460 engine tests pass. I ran them by temporarily linking `node_modules` from `/home/claude/billtap---emailpayments`. I probed one scenario on this commit and on its parent (a temporary worktree). The links, the worktree and the probe test are all removed, and the working tree is clean.

The code matches the slice 2 contract. The sort keys for every collection, the entry points, the unit order (kind rank, event index, then date, kind and canonical JSON within one event), the `amountOf` preference order, the list of `claimAmount` readers, and the shape and order of `malformedEvidence` results all agree with it.

---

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

## Test gaps

- Nothing pins the fallback amount for a claim with no amount of its own meaning, e.g. scheduled `[due, balance]`, credit `[balance, paid]`, or a received card with `[due, balance]` (the P2 above). C18-3l covers only a single `due`.
- `displace` has no permutation check equivalent to C18-3a (watch-read occurrences, two successors listing one key, cycles and attempts order). C18-1c reverses allocations only, and C18-3k only freezes the input. `displace` has no production caller yet, so the risk is low.
- The permutation helper (`__tests__/permute.ts`) does not reorder nested arrays outside the design's key list: calendar closures, `signingDomains`, `replaces`, `evidenceIds`, `countedEmailPayments`, `reasonCodes`. The code that reads them uses sets or `.includes`, so decisions are unaffected. But `proposal.inputs.context` (calendar, binding views) still records them in the order they were supplied (see residual risk).

## Residual risk

**Overall: LOW–MEDIUM.**

- No defect in the canonicalization mechanism itself. Inputs are not changed in place, there is no import cycle (`canonical → owner` is acyclic), and tie-breaks through `stableStringify` only ever see plain data.
- The recorded `Decision.inputs` are not fully canonical: the calendar closures and the binding views' `signingDomains` keep their supplied order. If S6 digests stored inputs to decide whether to raise a revision, reordering those arrays could raise one spuriously. That is the design's argument for canonical output; not verifiable until S6 exists.
- Sorting by id makes the text of new record ids part of the order. In-call `@n:m` ids sort before `att-…`, and S6 later renames them. Readers that break ties by id predate this change (`billAttempts`; `lastHeldOf` in slice 1), so the change adds no new dependence, but whether S6 renames ids inside a stored decision's context is unknown.

## Dismissed

- **Claims compared by object identity in replay** (`c !== claim`, `decide.ts:340`, `owner.ts:692`): refuted. Replay's `env.events` holds new copies, but `candidatesOf` drops the unit's own event from `emailClaims` (`owner.ts:96-100`), and repeated event indexes are refused.
- **`statementAmount`'s minimum-due branch now prefers the statement balance over the due**: an intended change, pinned by C18-3d.
- **`withSigner` records the fallback amount's locator** (e.g. the minimum due on a card tracked by statement balance): behaves as before the change (`anyAmount` before, too). Only the new comment, "the amount the decision read", overstates it.
- **The same binding revision interpreted twice in one event is not refused**: probed. It produces a several-owner ask, not a silent drop, and the design calls a kind repeated across interpretations well formed.
- **Overlay readers that take the last match, now in id order** (`correctionFor`, `overlayFor`): the design covers them (`08_HANDOFF.md:840`). `put_overlay` keeps at most one confirmed and one failed overlay per payment, and they agree on amount and date.
- **Changed signatures of `namesScheduled` and `amountOf`**: no callers outside `decide.ts` and `owner.ts`; `index.ts` does not export them.

Memory was not used for this review.
