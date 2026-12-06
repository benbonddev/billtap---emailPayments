No output path was named in the dispatch, so I did not write a file. The verdict below is for you to save as it stands. I read the source repository at `/home/claude/billtap---emailpayments-src` (f91b06b, clean tree), the frozen design copies, and the rulings on `main` (0677e29). I did not run the test suite because the source checkout has no `node_modules`.

---
phase: vet2
status: cleared
verdict: fits-as-is
gate_round: 1
map_source: inline-unreviewed
date: 2026-12-06
---

# Gate Verdict: FEAT-001-S3 code-review cycle 18 (F1 to F6), APPROACH.md

## Proposal (verbatim summary)
The proposal has ten change entries (C1 to C10), all inside `src/engine`:
- **C1:** the lineage move takes every allocation of a replaced key with it.
- **C2:** one rule for an allocation's state and one rule for which allocation last held a payment.
- **C3:** every state and input is put in one canonical order, readers that choose state what they prefer, and one rule picks the amount a claim is about.
- **C4 to C6:** receipts and credits that could belong to several payments name all of them and ask.
- **C7:** cards list every cycle they name.
- **C8:** inputs that repeat a claim kind in one interpretation, or repeat an event index, are refused.
- **C9 and C10:** the statement rules under rulings D-012, D-013 and D-014.

The combined view's arithmetic, the `Change` vocabulary and the store stay unchanged. Each requirement the slice cannot meet itself is recorded as an S6 obligation or a ticket.

## Inline Map (inline, unreviewed)
- The engine is pure, and nothing outside `src/engine` calls it. `src/app/` holds only `types.ts`, and no code outside the engine writes a `Decision`. Checked by grep.
- `decide` (decide.ts:100-135) sorts units by kind rank, then event index. It calls `applyChanges` (state.ts:49-225) between proposals.
- `displace` (displace.ts:49-106) handles lineage moves and pickers.
- The combined view is `combineFacts` with `cycleFacts` (combine.ts:95-180, 280-382). It is the one reader of money.
- Owner resolution is in owner.ts. It already follows a "sort before reading" pattern: `candidatesOf`:103, `occurrencesInOrder`, and `entriesInOrder` from cycle 17. C3 extends that pattern to every collection.
- Throwing on malformed input already happens elsewhere: replay.ts:283 and the closure list.
- The established way to test a hypothetical is to apply changes to a throwaway state (decide.ts:429).

## Assumption Ledger
| # | Assumption | Status | Evidence |
|---|---|---|---|
| 1 | Lineage re-keys only live allocations; `holdsEmailState` counts only live allocations | verified | displace.ts:37, 43-47, 60-67 |
| 2 | An ended payment's row sits on its last-held allocation's cycle, and the add-back reads that row | verified | combine.ts:293-304, 322-325, 151-156 |
| 3 | `move_cycle_state` carries the balance assertion | verified | state.ts:27-30, 184-198 |
| 4 | `occurrenceOfAttempt` picks by array position | verified | relate.ts:200-204 |
| 5 | The last-held rules disagree across sites | verified | combine.ts:296-297; relate.ts:202; combine.ts:367-368; displace.ts:37; owner.ts:395 |
| 6 | The undone-payment test runs before the number test | verified | owner.ts:423-443 |
| 7 | The first failure in supply order sets the receipt's relation | verified | owner.ts:459-479 |
| 8 | A credit takes the first match, with no fallback when that match has no occurrence | verified | owner.ts:706-714 |
| 9 | Cards list one occurrence; a link-several correction has `candidates` `[]`; `several()` repeats options | verified | decide.ts:609, 618, 767, 524, 672 |
| 10 | A repeated kind gets one key; both units are decided; replay rebuilds the first | verified | decide.ts:83, 118-123; replay.ts:268 |
| 11 | A repeated event index drops an event without any signal | verified | decide.ts:113-118 |
| 12 | `apply_statement` never touches the assertion, and the combined view reads the assertion first | verified | state.ts:142-156; combine.ts:148-163 |
| 13 | A $0.00 statement closes the cycle; `unclose` turns the closure into a $0.00 assertion; read after a return, the statement settles the cycle | verified (mechanism) | decide.ts:901-905, 635-645, 887 |
| 14 | `applyChanges` appends new records | verified | state.ts:78, 93, 123-126, 216 |
| 15 | The card amount uses the first usable amount; the recorded locator falls back to it | verified | relate.ts:247-264; decide.ts:540-544, 658-661 |
| 16 | `reallocate` sets only `occurrence` | verified | state.ts:134-136 |
| 17 | Every occurrence an allocation names has a stored cycle, enforced by the store's commit guard | verified | effects.ts:112-115; kernel.ts:493-500 |
| 18 | One decision writes all its end marks with one instant | verified | decide.ts:325, 841 |
| 19 | Stored instants are canonical, so text order is time order | verified | CONTRACTS.md:53-57 |
| 20 | Each committed decision's instant is later than every stored instant | unverified: an S6 obligation | This reliance already exists (combine.ts:296) and is tracked as ticket X5. The approach states it openly. |
| 21 | Engine-built state gives an attempt at most one unreversed allocation | verified | decide.ts:728 (with owner.ts:395), 750, 841 then 847, 859 |
| 22 | The engine's own writes keep a payment's overlays to at most one non-failed and one failed, agreeing on amount and date | verified | state.ts:200-217 |
| 23 | The throwaway state is copy-on-write | verified | state.ts:48-80 |
| 24 | No stored context predates C3 | verified | No `Decision` writer exists outside tests or testing |
| 25 | The seam answers `malformed_evidence` when an interpretation repeats a key; an event index is a position | verified | HANDOFF:641-642, 195 |
| 26 | DD-09 lineage rule; DD-23 card-stale rule; card stamps are dictionaries | verified | 04_DECISIONS:84, 98; records.ts:155 |
| 27 | Spec citations 03:21, 03:29, 03:63, 03:161; 07:378; 05 MN-62; NOTES A29, A30 | verified | as cited |
| 28 | Rulings D-012, D-013 and D-014 are adopted under the owner's mandate | verified | On `main`, decisions/DECISIONS.md:250-302 (0677e29). The item branch's copy does not hold them, which follows the rule that shared records live on `main`. |
| 29 | "Holds end only when a cycle closes (03:73)" | wrong as worded; the disposition still holds | 03:73 says closing ends holds, not that only closing does. The engine also ends holds on reopen, correct, alert, past due and auto (decide.ts:604-605, 941, 957, 752). C10 emitting no `end_hold` still gives the same result in both orders, because the return's correction ends the hold either way (decide.ts:957). |
| 30 | "417 tests pass under three permutations"; "241 decision inputs show no difference" | unverified | Suite not run (no `node_modules`). These claims do not bear on fit. |

## Verdict & Reasoning
**(a) fits-as-is.**

Every change stays inside the slice's pure engine and reuses existing patterns:
- C3 generalizes the engine's own "sort before anything reads" rule.
- C10 tests its hypothetical on a throwaway state, as `correctionFacts` already does.
- C8 throws on malformed input, as replay and the closure list already do.
- C9 and C10 emit only the existing `set_balance_assertion`, `set_closure` and `clear_closure` changes, so the combined view and the `Change` union are untouched.

C1 matches DD-09's lineage rule: the assertion and the ended rows the add-back reads now move together. The no-lineage branch is left exactly as it is. C2 states openly the instant-order rule that `cycleFacts` already relied on.

The approach does not collapse the distinctions that matter:
- C5's "kept as evidence" ties across several failures change nothing; R9.kept_as_evidence attaches nothing (rules.ts:182; decide.ts:587).
- C9 (c) keeps the "same statement again changes nothing" rule.
- C10's mechanism matches its stated reason: in the statement-first order the cycle already owes the returned payment through `unclose` and the add-back.

Where the proposal goes against the spec's letter (C10 against 03's Statement row; the D-012 balance rule), it rests on rulings the owner's mandate allows, listed for the owner at S3's close. That is not a missing decision. The two remaining reading-order differences are disclosed and ticketed: T-X15 (two same-date statements) and T-X16 (a return dated only by its sent date).

The only load-bearing assumption I could not verify is row 20. It is a declared obligation on S6, which is not built, not a claim about current code, and the current code already depends on it.

**Notes (non-blocking). Fold them without a re-gate:**
1. **The canonical-order claim is wider than what the approach does.** R2's "every entry point puts its input in one canonical order" names only `decide`, `replay` and `displace`. Other exported readers are not covered: `resolveOwner` (HANDOFF:368, a C4 export), `assignReceipt`, `cycleFacts`/`combineCycle`, `watchEnds`, `windowOpens`, `matchAmount` and `holdMoney`.
   - What still depends on supply order through `resolveOwner`: the tie in `primaryClaim`'s stable sort on repeated kinds (malformed input it does not refuse), and ties between amounts inside one claim (T-X7). Ticket X13 already tracks `resolveOwner` disagreeing with `decide`.
   - The fix: either narrow the claim to the entry points it covers, with `applyChanges`'s output included, or canonicalize in `resolveOwner` as well.
2. **One S6 obligation is missing from the "Companion, S6" list.** C8 leaves the seam's answer for a repeated event index to S6, but the list does not record it.
3. **Name the result type exactly.** S6 consumes `malformedEvidence`, so give its result's discriminants and fields by name. S6 could read them from code, but stating them closes the seam.
4. **Correct ledger row 29's wording.** The engine ends holds on more than closure.
5. **Outside this fix: DD-09 (6) is not implemented.** DD-09 (6) says suspension also ends "by lineage", but `displace` skips displaced keys (displace.ts:58), so a suspended allocation never moves. C1's boundary statement describes the code accurately. This gap is pre-existing and close to ticket X11. Check that a ticket covers it.

## Resolution Record
(Empty until the mounting core records its routing.)

---

Key paths:
- Approach: `/home/claude/billtap---emailpayments/items/FEAT-001-S3/fix-C18/APPROACH.md`
- Change details I read to check C1, C2 and C4 to C10: `/home/claude/billtap---emailpayments/items/FEAT-001-S3/fix-C18/CHANGE.md`
- Rulings: `/home/claude/billtap---emailpayments-main/decisions/DECISIONS.md`
- Source: `/home/claude/billtap---emailpayments-src/src/engine/`
