# Integrated review 1/15 of the C18 repair

Transcribed verbatim by the coordinator (D-010) from the reviewer. The export `/home/claude/rvi`: base f91b06b, candidate 9a63d7d.

# Deep Review (Inline): decision engine, code review cycle 18 (canonical order, dated zero balances, receipt and correction ties, replay v2)

**Change Intent**: Make every engine decision independent of the order its inputs arrive in, and replayable from a v2 snapshot. The change also gives allocations one state rule, moves all of a cycle's allocations on displacement, dates $0.00 statements so later returns add back, and tightens which amounts and failures tie to a receipt.
**Files Reviewed**: `decide.ts`, `owner.ts`, `relate.ts`, `combine.ts`, `allocation.ts`, `canonical.ts`, `claimOrder.ts`, `displace.ts`, `replay.ts`, `rules.ts`, `state.ts`, `types.ts`, `index.ts` (all in `/home/claude/rvi/src/engine/`). As context I read `facts.ts`, records, the host port, spec 03 in full, parts of specs 02, 04, 05, 06 and 07, and parts of the changed tests.
**Comparison used**: `HEAD~1` ("base") to `HEAD` ("candidate") in `/home/claude/rvi`; the working tree is clean.
**Candidates Triaged**: 14 | **Investigated**: 10
**Findings**: 4 (P0: 0, P1: 2, P2: 1, P3: 1) | **Dismissed**: 6

"03", "05" and so on are the specs in `context/specs/BillTap-Email-Payment-Detection/`. Probe results come from running `decide` and `applyChanges` in memory on both commits.

## Findings

### [P1] A $0.00 statement makes a cycle that another payment covers go unpaid when one payment is returned

**Verdict**: Confirmed | **Origin**: Introduced (the own-cycle statement-then-return order is pre-existing) | **Confidence**: 90
**Location**: `src/engine/decide.ts:1092-1100` (earlier cycles), `src/engine/decide.ts:1016-1030` with `1075-1077` (own cycle); arithmetic at `src/engine/combine.ts:150-161`

**What's wrong**: A statement with $0.00 past due now writes a $0 balance assertion on each earlier cycle that payments already settled. From then on the cycle is computed as "$0 + returned payments − payments after the statement". A second payment made before the statement is no longer seen. If two payments covered the cycle and one is returned after the statement date, the engine adds the full returned amount back, although the other payment still covers the bill.

**Impact**: A paid bill becomes unpaid. There are two forms:
- **Statement read first, then the return:** the result is Reopen with a high-priority `payment_reopened`. Base gave Correct.
- **Return read first, then the statement:** the statement itself turns the settled cycle open, with no card and no effect.

**Evidence**: Bill $100 due 05-01. Payments A ($100, 04-28) and B ($100, 05-06). Statement dated 05-10 with $0.00 past due. A returned 05-20.

| Order | Base | Candidate |
| --- | --- | --- |
| Statement, then return | `R6.failed.correct`, remaining 0, settled | `R6.failed.reopen`, remaining 10000, open |
| Return, then statement | remaining 0, settled | statement emits `set_balance_assertion` 0; remaining 10000, open; `cards []`, `effects []` |
| Same, with B as the user's own entry | settled in both orders | open, 10000, in both orders |
| Own cycle: return, then that cycle's own $0.00 statement (dated between B and the return) | `set_closure`, settled | `set_balance_assertion`, remaining 10000, open |

- 05 MN-04: "A late failure notice for one payment never reopens a bill that another payment covers." 03 rule 6 sends this case to Correct.
- The settled branch checks closure flags, counted payments and dates. It never checks whether the cycle stays settled under the new assertion. Its comment (line 1093) says it retains the zero "without closing it, ending a hold or creating a card", and does not mention that it can open the cycle.
- S-25 (`decideCorrections.test.ts:342`) covers SEQ-02/MN-04 with no statement. The S-76 settled-cycle tests use one payment, so no test I found combines a covering second payment with a $0.00 statement.

**Assumption check**: "03 'Balance as of the statement' requires this add-back" — incorrect for this case. That rule says a return dated after the statement adds its amount back, and read alone it gives this result. But a $0.00 past-due figure cannot show an overpayment, so adding the whole amount back contradicts MN-04 and the Correct row.
**Scope**: Every earlier non-canceled cycle in the host read that is settled by payments, on each new qualifying $0.00 statement (except bills with `cardTarget` `statement_balance`), plus the own-cycle zero path.
**Downstream risk**: S-14 and S-76 pin the retained assertion and the single-payment add-back.

### [P1] A late receipt for a returned payment confirms the scheduled retry and closes the bill as paid

**Verdict**: Confirmed | **Origin**: Pre-existing (same result on base; the change rewrote this block and kept the precedence) | **Confidence**: 85
**Location**: `src/engine/owner.ts:523-541`, ahead of the failure ties at `546-557`

**What's wrong**: `resolveReceived` computes the failed payments a receipt fits (`failed`), but uses them only when no live payment fits. A scheduled payment fits a receipt dated from 2 days before its date. So when a payment is returned and a retry for the same amount is scheduled soon after, a late receipt for the returned payment is taken as proof of the retry. The rule is `R9.same_payment`, outcome Auto.

**Impact**: The retry is marked reported and accepted before its scheduled date, the cycle closes, and any hold ends. The user sees a paid bill that has not been paid. It needs a receipt that does not carry the failed payment's known confirmation number, and the Auto row's evidence conditions met.

**Evidence**:
- Payment A $100 dated 05-02, returned 05-03. Retry $100 scheduled 05-04. Verified receipt dated 05-02, no number. Result: `R9.same_payment` / `auto`; retry `reported, accepted`; remaining 0, settled.
- With no retry scheduled, the same kind of receipt gives `R9.kept_as_evidence`, remaining 10000.
- With A's confirmation number on both, it is also kept as evidence.
- The same false Auto occurs when the return is only in `reportedFailures`, because the `tied` branch returns before `reported` is read.
- 03 "Watch period": a receipt matching a failed payment by amount within 5 days and dated on or before the failure "is kept as evidence". 03 "Possible match": "Ask when it could belong to more than one payment". Neither happens.
- I found no test pairing an amount-tied failed payment with a scheduled one.

**Assumption check**: "A live payment should win over an ended one" — correct for a shared confirmation number (the documented cycle 9 rule), not established for a bare amount tie.
**Scope**: Scheduled and assumed payments. A receipt that ties to an accepted payment only attaches evidence and moves no money.
**Downstream risk**: The S-72 and S-73 tests pin group membership and precedence in this block.

### [P2] A cycle a statement closed keeps its first closing date, so reading order decides whether a return reopens it

**Verdict**: Confirmed | **Origin**: Pre-existing (the change adds newer-zero handling for payment-settled cycles but excludes these) | **Confidence**: 80
**Location**: `src/engine/decide.ts:1092-1101` (the `earlier?.closedBy === undefined` condition, then `continue`)

**What's wrong**: When a later statement again shows $0.00 past due, a cycle already closed as `settled_per_statement` keeps its old `closedAsOf`. A return dated between the two statements then looks newer than the balance and is added back, although the newer $0.00 already includes it.
**Impact**: A bill the biller says has nothing past due reopens for the returned amount, but only if the return notice is read after the newer statement.
**Evidence**: $100 cycle due 05-01 with a $60 payment. $0.00 past-due statements dated 05-10 and 06-10. Return dated 05-20. Return read first: remaining 0, closed. June statement read first: `R6.failed.reopen`, remaining 6000. Both commits behave this way. 03 says a return dated on or before the statement "is already in the balance", that a newer statement replaces the assertion, and that arrival order never decides. The candidate gets this right for a payment-settled cycle ($100 paid, same dates: `R6.failed.correct`, remaining 0).
**Assumption check**: "Leaving statement-closed cycles untouched is intended" — the S-76 `statement-closed` tests pin that no change is written, but none follows with a return dated between the two statements.

### [P3] Displacement does not move a cycle whose only email state is "details removed"

**Verdict**: Confirmed | **Origin**: Pre-existing (the gate was edited here; the omission remains) | **Confidence**: 75
**Location**: `src/engine/displace.ts:45-49`, `70`; compare `MOVED_FIELDS` at `src/engine/state.ts:28-31`

**What's wrong**: `holdsEmailState` says it covers "every field a move carries", but it omits `closedRedacted` and `openRedacted`, which `MOVED_FIELDS` does carry. A cycle holding only one of these does not move to the occurrence that replaces it.
**Impact**: After "Delete email data", a cycle that reads "Paid" with details removed loses that state if its due date changes, and the replacement occurrence appears unpaid. For `openRedacted`, the payments to check lose their flags. It needs a cycle not yet due, a stored cycle record, and a host that supplies `replaces`.
**Evidence**: With a successor listing `replaces: [key]`, `closedRedacted: true` gives no moves and no proposals; so does `openRedacted`. An `expected` amount in the same position gives the move. No displacement test I found uses either field.

## Investigated & Dismissed

- **Allocation order: "last held" could change with supply order** — Refuted (`allocation.ts:36-53`). The comparison ends on distinct IDs, so it is total. `cycleFacts`, `occurrenceOfAttempt` and `paymentCard` all use the one rule. The full suite, which now permutes every shared-fixture input, passes.
- **`actedOn` and `resolveEvent` could recurse without end** — Refuted (`owner.ts:125-141`). The inner call passes no `acts`, and `actedOn` returns an empty set when `acts` is undefined, so it stops at depth one.
- **Replay could rebuild a different unit than was decided** — Refuted (`replay.ts:32-59`, `decide.ts:1148-1176`). The selection state is stored whenever it differs from the evaluation state. Events that read a related bill are kept whole, and malformed duplicates are refused before keys are matched. Replay checks run over the fixture-driven tests and pass.
- **Sorting overlays by ID could restore an older user correction** — Refuted for reachable states (`canonical.ts:118`, `combine.ts:49-59`). The store already lists records in key order. `put_overlay` copies the existing correction into the new overlay, and an ended entry never reaches the confirming rule. No engine path found leaves two overlays with different corrections.
- **Two paid amounts in one claim could let Auto pick one by text order** — Refuted under the parser contract (`canonical.ts:56-62`, `relate.ts:184-190`). 02 says one email yields one payment claim, and that several candidate amounts without a label or template yield no amount. The parser is not built, so this rests on the spec.
- **A receipt with a failed signature might be handled inconsistently** — Refuted (`rules.ts:180-190`, `decide.ts:941-944`). These receipts fall to `R9.ask`, and `askCard` has a matching case with its own reason code. This follows 05 MN-45, and S-82 covers it.

## Minor Observations

- `decide.ts:1149-1174`: each decision now stores the whole supplied state; base kept only the candidate bills. The tests pin this as intended, but a decision for one bill can hold another bill's payments, while 03 "Bill edits" erases a deleted bill's evidence.
- `decide.ts:1095-1099`: undoing a payment on a cycle that holds a retained zero leaves it settled (probe: 0 remaining; base: 10000). This is consistent with a $0.00 past due closing an open cycle, but the user's Undo no longer changes what is owed.
- `decide.ts:1095-1099`: every qualifying statement rewrites the assertion on all earlier payment-settled cycles in the read, which will raise those cycles' revisions once stored.
- `decide.ts:918`: `two_cycles` options are sorted by occurrence key, not due date; these match only if keys sort by date.
- `decide.ts:596`: `_index` is no longer used by `decideUnit`.

## Review Metadata

**Triage passes**: Logic/Correctness, Edge Cases, Contract/Interface, Consistency
**Investigation depth**: Full for the four findings (run on base and candidate); code reading plus existing tests for the dismissals
**Checks run**: both typecheck projects clean; Jest 35 suites, 1432 tests, all passing; `npm run check` ok. No repository files were changed. Jest wrote its cache to `/tmp/jc`.
**REVIEW.md**: Not found | **CLAUDE.md**: None in `/home/claude/rvi`; the emailPayments one supplied with the task was applied
**Not verified**:
- The skill's `investigation-methodology.md` and `severity-and-verdicts.md` are not on disk under `/home/claude/s3`, so I used the definitions in the skill file itself.
- The design notes and rulings the comments cite (S3 notes, A-, C- and DD- numbers, HANDOFF) are not in this repository. If one accepts the first finding's add-back for covered cycles, or live-over-failed precedence for amount ties, it would bear on those findings.
- The store integration (S6), scheduling (S4) and the parser are not built, so effects on reminders, card staleness and erasure are inferred from the specs.
- `reviewCycle18.test.ts` was read in part, not in full.
