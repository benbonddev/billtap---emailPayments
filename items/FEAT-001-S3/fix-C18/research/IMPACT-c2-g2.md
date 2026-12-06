# REPORT: Group 2, "Reading what a cycle owes" (M05, M06, M07)

Revision read: `/home/claude/billtap---emailpayments-src` at `f91b06bc17197723cd85dcfa5470a7666c38262e` (working tree clean before and after).
Paths are relative to `src/` of that root unless they start with `context/` or `design/` (`design/` = `/home/claude/billtap---emailpayments-design`).

Method notes
- Code is the evidence; every statement is `path:line`. Test figures are quoted as the tests state them. I computed no expected figure.
- Command grant used once, in a disposable copy `/tmp/m5copy` (made with `git archive`, roots untouched): `npm ci --ignore-scripts`, then `npx jest src/engine`: 26 suites, 417 tests passed (observed). In that copy I ran two scratch tests (`zz_probe.test.ts`, `zz_probe2.test.ts`, not in any root) that apply `decide` and print the resulting `CycleState` and `combineFacts` output. Their output is labelled [probe]. It shows what the code does, not what it should do.
- Reach words: observed / enumerated / derived / excluded / unresolved.

Vocabulary. A = `CycleState.balanceAssertion` (`{amountCents, statementDate, decisionId}`, `records/records.ts:199`). E = what `cycleFacts` hands to `combineFacts` as `expected` (settledAmount if present, else `CycleState.expected`). S = `CycleState.statementDate` (`records/records.ts:187`). C = a closure (`closedBy`, `closedAsOf`, `closedRedacted`; `records/records.ts:195-200`). asOf = `A.statementDate`.

=====================================================================
## M05 (A, path trace): the balance branch of `combineFacts`

### Answer

Step 1. Stored field to `combineFacts` input (`cycleFacts`, `engine/combine.ts:280-382`)

| `CycleState` field | Becomes | Evidence |
|---|---|---|
| `settledAmount` (if defined) | `facts.expected = {amountCents, basis: 'whole_bill' if 'user' else 'assumed_from_range'}`; `expected` is then not read | `combine.ts:350-354` |
| `expected` (only when `settledAmount` absent) | `facts.expected` | `combine.ts:355-357` |
| `balanceAssertion` | `facts.balanceAsOf = {amountCents, asOf: balanceAssertion.statementDate}` | `combine.ts:358-360` |
| `closedRedacted === true` | `facts.closed = {reason:'details_removed'}`; `closedBy` then not read | `combine.ts:361` |
| `closedBy` (when not redacted) | `facts.closed = {reason: closedBy}` (`nothing_due`, `settled_per_statement`, `skipped`) | `combine.ts:362` |
| `openRedacted.paymentsToCheck` | `facts.toCheck` (flagged user payments) | `combine.ts:347` |
| `statementDate` (S), `closedAsOf`, `minimumDue`, `holdEndsAt`, `backupReminderAt`, `displacedAt` | not read by `cycleFacts` or `combineFacts` | whole-file read of `combine.ts` |

Other inputs: host occurrence (`host.payments`, `owedCents`, `remainingCents`, `reconciled`; `ports/host.ts:5-31`), overlays, pending manual payments, allocations, attempts (`combine.ts:299-341, 377-380`).

Step 2. Which computation is selected (`combineFacts`, `combine.ts:95-180`), in this order
1. `facts.closed` defined: closed. `remaining 0`, `settled true`, `owedCents 0`, `notYetScheduled 0`, `totals` 0 if `details_removed` else the sum of counted payments, `basis 'closed'` (`combine.ts:139-144`). Every closure kind, including `skipped` and `details_removed`. A and E are not consulted. `settled` is true even with flagged payments (compare `combine.ts:173`).
2. else `facts.balanceAsOf` defined: balance (`combine.ts:148-159`), `basis 'balance'`. E is not consulted for `remaining`.
3. else `facts.expected` defined: expected (`combine.ts:160-163`).
4. else billtap (`combine.ts:164-167`).
`owedCents` is `facts.expected?.amountCents ?? host.owedCents` for branches 2-4 (`combine.ts:171`), so with A and E both stored `owedCents` is E's amount while `remainingCents` comes from A ([probe] below). `settled = remaining === 0 && no flagged payment` (`combine.ts:173`). `notYetScheduledCents = max(0, remaining - scheduled.amountCents)` (`combine.ts:169, 176`).

Step 3. Exact rule of each computation

Counted payments (`combine.ts:123-133`):
- User (BillTap) row (`combine.ts:102-122`): amount = latest overlay amount else host amount (`correctionFor`, `combine.ts:47-57`, `:105`); `paidOn` = latest overlay `paidOn` else host `paidOn` (`:113`); `failed` = a failed overlay (`overlayFor` returns a failed overlay whatever its position, `:60-69`) or a linked email payment with status failed/cancelled (`:98-101, 115`); `failedOn` = the failed overlay's `failedOn ?? null`, else the linked email payment's `endedOn ?? null` (`:116`); `flagged` = id in `toCheck` (`:117`). A row counts iff `!failed && !flagged` (`:123`).
- Email row counts iff `status === 'accepted'` and not held by BillTap. Held = linked via `linkedTo`, or paired by the same-payment test (equal amount, dates within 5 days, user row has no overlay, greedy by date then id, not a `manualPayments.notLinkableTo` pair, `source !== 'manual'`) (`combine.ts:126-128, 201-232`).

Balance branch (`combine.ts:148-159`):
`remaining = max(0, A.amountCents + addBack - sum(amountCents of counted payments with paidOn > asOf))`
- `addBack` is the sum of:
  (i) user rows with `failed && paidOn <= asOf && failedOn !== null && failedOn > asOf`, at the row's corrected amount (`:153-154`);
  (ii) email rows with `status !== 'accepted'` (failed and cancelled alike), `linkedTo === undefined`, `paidOn <= asOf`, `endedOn !== null && endedOn > asOf` (`:155-156`). A linked failed email payment adds nothing itself; its loss reaches `addBack` through the user row's pair failure (`:99-101`).
- Boundaries: a payment dated on asOf is not subtracted (`>` at `:157`); a failure dated on asOf adds nothing (`>` at `:153, 156`); add-back needs the payment's own date on or before asOf. A failed row with no readable end date never adds back.
- Date fields used: `paidOn` (user rows: corrected; email rows: `attempt.effectiveDate`, `:318, 323`), overlay `failedOn`, attempt `endedOn`. Not used for dates: `reversedAt`, `mergedAt`, `suspendedAt` (they only select rows in `cycleFacts`), `originalOn` (billtap branch only).
- Flagged rows count nothing and add back nothing unless also failed.
- Not read: `host.remainingCents`, `host.reconciled`, `intent`, `scheduled`, `withdrawnPayments`, `needsPlacing`.

Expected branch (`:160-163`): `remaining = max(0, E.amountCents - sum(all counted amountCents))`; no date test, no add-back.

Billtap branch (`:164-167, 234-264`): `remaining = max(0, billtapSide - sum(counted email payments BillTap does not hold))`.
- `host.reconciled`: `billtapSide = min(host.owedCents, host.remainingCents + extra)`; `extra` = for each user row, `originalCents` if it does not count, else `originalCents - amountCents` when an overlay lowered it (`:241-248`).
- Not reconciled: 0 if some user row "still settles", else `max(0, host.owedCents - sum(counted user rows))` (`:261-263`). A row p still settles iff `intent === 'settled'`, it counts, its amount was not overlay-changed, every other user row with `originalOn <= p.originalOn` counts and was not lowered, no email row dated `<= p.originalOn` has a non-accepted status, no `withdrawnPayments` row has `effectiveDate <= p.originalOn`, and no `needsPlacing` row has `paidOn <= p.originalOn` (`:249-260`).

Step 4. Attempt lifecycle by allocation state (`cycleFacts`, `combine.ts:288-328`). Rows come from allocations on this occurrence that are not suspended (`:300`). A suspended allocation gives no row on its own cycle, only a `needsPlacing` entry (accepted attempts) on every other occurrence of the bill whose host `state === 'open'` (`:366-376`).

| Attempt lifecycle (source) | Allocation state on this cycle | Result | Evidence |
|---|---|---|---|
| accepted (source != scheduled) | live (no `reversedAt`, no `mergedAt`) | one accepted row per live allocation (a ref can repeat); counted unless held | `:313-320` |
| accepted | `reversedAt` set (with or without `mergedAt`) | no row | `:317` |
| accepted | `mergedAt` set, no `linkedPaymentId` | no row | `:317` |
| accepted | `mergedAt` set, `linkedPaymentId` set | accepted row with `linkedTo`: held, not counted as email; the user row counts instead | `:317-320, 126-128` |
| failed / cancelled (source != scheduled) | live, reversed or merged, only the allocation that last held the attempt across all cycles (live ranks above any reversed/merged; else latest `reversedAt ?? mergedAt`; ties by larger id) | one row with status and `endedOn = attempt.endedOn ?? null`; not counted; feeds addBack (ii) | `:293-297, 321-326` |
| failed / cancelled | not the last-held allocation, or last-held is on another cycle | no row here | `:322` |
| failed / cancelled | last-held allocation is suspended (ranks like live, `:296`) | no row on any cycle (skipped at `:300`) | `:296, 300, 322` |
| scheduled | live | not a row; adds to `scheduled.amountCents` (affects only `notYetScheduledCents`) | `:308-312` |
| withdrawn | last-held allocation | not counted; goes to `withdrawnPayments` (read only by the billtap branch) | `:305-307` |
| any other lifecycle with source `scheduled` | any | no row | `:313` (the `else if` guard) |
| user payment, overlay confirmed with amount/date | n/a | counted at the overlay amount/date | `:103-113` |
| user payment, failed overlay or failed linked pair | n/a | not counted; adds back iff paid on/before asOf and failed after it | `:115-116, 153-154` |
| user payment in `toCheck` | n/a | not counted; no add-back unless also failed | `:117, 123` |

Step 5. Requested state combinations. `combineFacts` never reads S or `closedAsOf`, so the three S versus `A.statementDate` orderings select the same computation.

| # | Stored state | Branch (`basis`) | `owedCents` | Test figures (cited) |
|---|---|---|---|---|
| 1 | none of A, E, C (S may be set) | billtap | `host.owedCents` | `engine/__tests__/combined.test.ts:38-43` (two $50 payments: owed 10000, rem 0, basis billtap) |
| 2 | A only | balance: `A + addBack - sum(counted, paidOn > asOf)` | `host.owedCents` | `combined.test.ts:45-49` (A 2000 @ 2026-11-01, two $50 before: owed 10000, rem 2000); `:52-57` (+$10 on 11-03: rem 1000); `:71-76` (+$10: rem 0, settled); `:108-132` S-41 table (return on 10-28: rem 1000; on 11-04: 6000; on 11-01: 1000; no date: 1000, base X; base Y: 0/5000/0/0); `:140-177` S-42 A-F (2000, 2000, 1000, 2000, 1500, 500); `:180-221` S-43 (rem 7000); `:952-958` S-66 #6 (rem 2000); `reviewCycle10.test.ts:40-46` (A 0 @ 11-12, corrected $95.00 entry failed 11-14: rem 9500); `reviewCycle15.test.ts:80` (A 10000 @ 11-20, $100.00 returned 11-25: rem 20000); `reviewCycle16.test.ts:149` (rem 10000); `reviewCycle10.test.ts:71` (rem 2500) |
| 3 | E only (`expected`) | expected: `E - sum(all counted)` | `E.amountCents` | `combined.test.ts:421-425` (E 10000, $60 paid, host `settled`: rem 4000); `:427-431` (E 6000: rem 0); `:440-444` (E 5000 minimum_due, $60 paid: rem 0); `:925-929` S-66 #2 (E 8000: rem 8000); `displace.test.ts:196-210` (E 10000, 6000+2000 paid: rem 2000); `combined.test.ts:781-815` S-59 (E 10000, $90 paid: rem 1000) |
| 3b | E from `settledAmount` (with or without `expected`) | expected | `settledAmount.amountCents` | `combined.test.ts:433-438` (9000 user + E 10000: owed 9000, rem 3000); `:916-923` S-66 #1; `:999-1005` S-66 #10; `:781-815` S-59 (settled 9000: rem 0) |
| 4 | A and E, `A.statementDate` < S | balance (E ignored for remaining) | `E.amountCents` | no test |
| 5 | A and E, `A.statementDate` = S | balance | `E.amountCents` | no test |
| 6 | A and E, `A.statementDate` > S | balance | `E.amountCents` | indirect: `reviewCycle13.test.ts:64-75` reaches this state through `decide` (statement read first) and asserts `{settled:false, remainingCents:5000}`; it does not assert `owedCents` or `basis`. [probe] of that test's statement-first path: `CycleState = {statementDate 2026-10-20, expected {0,'statement'}, balanceAssertion {5000 @ 2026-11-25}}` gives `basis=balance owed=0 rem=5000 settled=false` |
| 7 | A and E with equal amounts and equal dates | balance (E not used for remaining) | `E.amountCents` | no test. The two branches give different `remaining` whenever a counted payment is dated on/before asOf or an add-back applies (balance: `A + addBack - sum after`; expected: `E - sum all`); `combine.ts` never compares E with A |
| 8 | any of the above with closure `nothing_due` | closed | `0` | `combined.test.ts:446-452` S-51 E (host settled, no payments: owed 0, rem 0, basis closed); `:931-935` S-66 #3; `reviewCycle17.test.ts:118` (`nothing_due` + S 10-28: settled true) |
| 9 | closure `settled_per_statement` (with `closedAsOf`, with or without A) | closed | `0` | `reviewCycle2.test.ts:129` (remaining 0 before the return); `reviewCycle3.test.ts:54-65` (with A 5000 @ 09-10, closedAsOf 10-01: rem 0, nothing changed); `reviewCycle10.test.ts:60-64` (closedAsOf 10-20: rem 0) |
| 10 | closure `skipped` | closed | `0` | `combined.test.ts:1007-1013` S-66 #11 (skipped + closedRedacted: details_removed, owed 0, rem 0). No combine-level figure for skipped alone (`reviewCycle1.test.ts:169` asserts only after a reopen: 10000) |
| 11 | `closedRedacted` | closed, `totals 0` | `0` | `combined.test.ts:937-941` S-66 #4 |
| 12 | closure and E | closed | `0` | no combine-level test. `decideStatements.test.ts:30-32` asserts the two writes (`apply_statement expected {0}`, `set_closure nothing_due`) but no figure |
| 13 | closure and A | closed | `0` | `reviewCycle3.test.ts:54-65`, `reviewCycle7.test.ts:77-80` (state; figures after reopen below) |

[probe] Reopen of a closure that coexists with A (`unclose`, `decide.ts:635-645`). Cycle `settled_per_statement`, `closedAsOf 2026-10-01`, A = 5000, a $30 payment dated 09-05 returned 10-05 (fixture of `reviewCycle3.test.ts:53-60`, A's date varied):
- A @ 2026-09-10 (older than closedAsOf): after the reopen the assertion is replaced by `0 @ 2026-10-01`; `basis=balance rem=3000`.
- A @ 2026-10-01 (equal): assertion kept (`5000 @ 2026-10-01`); `rem=8000`.
- A @ 2026-10-03 (later): kept; `rem=8000`.
Before each reopen: `basis=closed rem=0`. The older-A case is what `reviewCycle2.test.ts:123-132` and `reviewCycle3.test.ts:48-66` exercise. The equal and later variants have no test.

### Reach
- Branch selection and every term: enumerated (all of `combineFacts`, `cycleFacts`, `heldByBilltap`, `billtapSide` read; the four branches are exhaustive, `combine.ts:139-168`).
- Rows 4, 5, 7: derived from code (S is never read in `combine.ts`); no test and no probe of `combineFacts` itself.
- Row 6: observed (probe plus indirect test).
- Reachability of rows 4-6 by event order alone: derived, partly unresolved. `decide` writes A only for the cycle `pastDueCycle` names, whose host `dueDate` is before the claim's date (`decide.ts:933-941`; `engine/owner.ts:203-207`). It writes S only for a statement the cycle owns, dated on or before the cycle's `dueDate` (`owner.ts:182-188`; `decide.ts:494-496`). With a stable due date, `S <= dueDate < A.statementDate` (row 6). Rows 4-5 need the host's effective due date to move (`ports/host.ts:10-11`, "deferral applied") or `move_cycle_state` to combine two cycles' fields (`state.ts:184-198`). Whether a deployed store holds either is a deployment fact outside the repositories.
- A newer statement's E never clears an existing A: `apply_statement` writes `expected` and deletes only `settledAmount` (`state.ts:142-150`). Nothing in `src` deletes `balanceAssertion` (writes only `state.ts:154`, `decide.ts:642, 939`).

### Contradictions / disconfirming checks
- `design/FEAT-001-S3-DESIGN-NOTES.md:353` ("`balanceAsOf` the assertion") and `context/specs/BillTap-Email-Payment-Detection/07-BillTap-App-Integration.md:377-385` (step 4 expected; step 5 statement balance; "Without one, ... step 4") agree with the branch order in code. Neither says what a stored E means beside an A.
- The spec's worked example (07 near line 387) matches `combined.test.ts:45-57, 108-132`.
- `closedAsOf` is read only at `decide.ts:368, 400, 410, 640-642`, never in `combine.ts`.

Coverage line: `engine/combine.ts` (entire), `engine/types.ts:303-317`, `records/records.ts:184-201`, `engine/state.ts`, tests `engine/__tests__/{combined,reviewCycle2,3,7,10,13,15,16,17,displace,decideStatements}.test.ts` plus `fixturesA.ts`/`fixturesB.ts`; searches `balanceAssertion|balanceAsOf|statementDate|closedAsOf|closedBy|closedRedacted|expected|settledAmount` over `src/**`; probe in `/tmp/m5copy`.

Surprised: `owedCents` follows E while `remainingCents` follows A when both are stored (probe: owed 0, rem 5000). `cycleFacts` ignores `statementDate`. An equal-dated `closedAsOf` and A at reopen keeps A and drops the $0.00 the closure stood for.

=====================================================================
## M06 (A, path trace): every reader of the balance fields, to the final consumer

### Scope facts
- Final consumers present in `src`: the `DecisionProposal[]` that `decide` returns (`engine/decide.ts:100-135`; fields `changes`, `effects`, `cards`, `owner`, `candidates`, `inputs`, `engine/types.ts:282-300`); the boxed `combineCycle` result (`combine.ts:267-269`, exported `engine/index.ts:21`); `displace`'s `DisplacementPlan` (`engine/displace.ts:49-105`); `replay` (`engine/replay.ts:24-61`); the store's revision raising (`store/kernel.ts:478-504`, `store/effects.ts:124-127`).
- Declared but not implemented in `src`: the seam. `app/types.ts:1-4` says "Declarations only: the application layer ... is S6's". `EmailCycleView.expected/balanceAsOf/closed` (`app/types.ts:67-100`) and `EmailPaymentsCore.cycleViews/act/billStatus/reminderPlans/attention/monitoringEvents` (`app/types.ts:182-196`) have no implementation. `grep cycleViews|EmailCycleView` over non-test `src` finds only `app/types.ts:67,189` and `combine.ts:10,13,267,279`. No `src/index.ts` exists (referenced in the docstring at `core/emailDerived.ts:11`). A `MonitoringEvent` schema exists (`records/records.ts:203`) but nothing in `src` writes one. So no view, status text or notification is produced in `src`.
- The BillTap-side reader (`readCombinedBills`) is host code, outside `src` (07 line 370).

### Readers (field read, hop chain, handling). Labels: K1 A only; K2 E only; K3 A and E; K4 a closure (any kind) alone or with A/E.

R1. `cycleFacts` mapping, `combine.ts:350-362`. Reads `settledAmount`, `expected`, `balanceAssertion`, `closedRedacted`, `closedBy`; not `statementDate` or `closedAsOf`. Chain: `EmailCycleFacts` to `combineFacts` (R2). Also read directly by `acceptedOn` (`decide.ts:648-650`), `pairOf` (`:306-312`), owner tests (`owner.ts:225, 233, 358, 490, 494, 659`), `entryEnded` (`decide.ts:438`); those use email rows and overlays, not these fields. K1 forwards `balanceAsOf`; K2 forwards `expected` (`settledAmount` first); K3 forwards both with no precedence applied here; K4 forwards `closed` plus the others.

R2. `combineFacts`, `combine.ts:139-179`. Chain: `combinedOf` (`:385-389`) to `isOpen`/`isClosed`/coverage/`pastDueFacts`/`matchAmount`/`windowOpens`; and `combineCycle` (`:267`) to the exported boxed value (final consumer outside `src`). Handling: M05 table.

R3. `windowOpens` reads S, `relate.ts:74-91` (line 75). Chain: `owner.ts` `receiptCycle` (`:215-221`, line 218), `homeCycle` (`:253-258`), `newPaymentCycle` (`:261-270`), `assignReceipt` (`:538-551`), `resolveReceived` early test (`:411`), `resolveScheduled` via `newPaymentCycle` (`:602`); and `watchEndsFor` (`relate.ts:113`) to `watchEnds` (`owner.ts:621, 710`) and `watchEndsFor` (`owner.ts:330, 637, 723`). These give a `CandidateResolution` (occurrence, early, cycles, link), which feeds `decide` `factsOf` owner count (`decide.ts:185`), `allocate` changes, card `occurrences`/`options` (`askCard`, `decide.ts:773-780`; `several`, `:672-691`), and `DecisionProposal.owner/occurrence/candidates` (`decide.ts:511-531`). Handling: if S is defined the window opens at S whatever A, E or C hold (`relate.ts:75-76`). If S is undefined: `dueDate - lead`, pushed to the day after the latest counted payment of the previous cycle when that cycle is settled with counted payments (`:77-89`), so the previous cycle's K1-K4 matter through `combined.settled`. The cycle's own A, E and closure are not read.

R4. `matchAmount`, `relate.ts:161-183`. Reads presence of `expected`, `settledAmount`, `balanceAssertion` (`:171-172`) and `combined.remainingCents` (`:174`). Chain: `receivedFacts` (`decide.ts:259`, `match`), `holdMoney` (`relate.ts:195-212`) from `scheduledFacts` (`decide.ts:275`, `money`), `variableSettlement` (`decide.ts:706`), then `rules.ts` (`confirmMatch` `:49`; R9.same_payment `:174`; R9.auto `:195`; R8.pending `:160`) to outcome and `ruleId` and changes; and `askCard` (`decide.ts:805-824`) choosing `partial`, `card_below_balance`, or `ask` with `out_of_range`/`whole_bill_prefilled`. Handling: K1/K2/K3 count as "statement-backed" and compare the amount with `combined.remainingCents` (`amount == remaining > 0` is equal, `amount < remaining` is below, else above). K4: the statement-backed test ignores closure, but `remainingCents` is 0 under a closure, so a positive amount reads `above`. A closure with none of A/E/settledAmount on a `varies` bill takes the usual-range path (`:178-182`). K3 uses the balance-branch remaining.

R5. Statement-date helpers, `decide.ts`: `statementClosure` (`:357-359`, only `nothing_due` and `settled_per_statement`), `balanceAsOf` (`:365-372`, max of `A.statementDate` and, for a statement closure, `closedAsOf`), `balanceRestsOn` (`:380-386`, max of S and `balanceAsOf`), `olderThanBalance` (`:392-395`: undefined date counts as older when anything is stored, else `date < restsOn`, strict so equal is not older), `statementClosureAsBalance` (`:398-401`), `undatedStatementClosure` (`:408-411`). Chains:
- `olderThanBalance` to `pastDueFacts` (`:456`), `PastDueFacts.contradicts`, `rules.ts:116-146`, `pastDueChanges` (`:933-951`), then `set_balance_assertion`/`clear_closure`/`end_hold`, card `past_due_after_payments`, effect `payment_reopened`/`payment_failed`.
- `olderThanBalance` to `statementChanges` (`:887, 901, 918`), then `apply_statement.expected/minimumDueCents`, `set_closure`, earlier-cycle `set_closure settled_per_statement` or card `earlier_open`.
- `balanceAsOf`/`undatedStatementClosure`/`statementClosureAsBalance` to `correctionFacts` (`:419-442`; `dateKnown`, `coverage`), `rules.ts:98-137` (R6.date_unknown reconcile card `which_payment_failed`; R6.failed.reopen/correct; R6.cancelled.*), `correctionOutcome` (`:953-961`), then `set_attempt_status`, `reverse_allocation`, `put_overlay`, `unclose` (R8), effects `payment_failed|payment_reopened|payment_corrected`.
Handling: K1 asOf = `A.statementDate`. K2: E not read; restsOn is S only. K3: restsOn = max(S, `A.statementDate`) (A<S gives S; A=S that date; A>S gives A). K4: `skipped` is not a statement closure and contributes no date; `nothing_due`/`settled_per_statement` with `closedAsOf` contributes that date, and the later of it and `A.statementDate` is used; a statement closure with no `closedAsOf` contributes nothing and makes a linked correction "undated" (`:435`).

R6. `isClosed`, `decide.ts:413-417` (reads `closedBy`, then `combinedOf(...).settled`). Chain: `correctionFacts.cycle` (`:421`) and `pastDueFacts.cycle` (`:458, 466`), then `rules.ts:104-146` (`closed` rows reopen/correct; `open` row R6.open.alert). K4 any kind including `skipped` is closed; `closedRedacted` without `closedBy` is closed via `combined.settled`; K1-K3 closed only when remaining is 0 and nothing flagged.

R7. `correctionFacts.coverage`, `decide.ts:426-431`: applies `linkedCorrectionChanges` plus `statementClosureAsBalance` to a state copy via `applyChanges`, then reads `combinedOf(...).settled`, then `rules.ts:106-137` to `reopen` vs `correct`. K4 statement closure is evaluated as K1 with A = 0 @ `closedAsOf` (older or absent A) or with the stored A (equal or later A). A `skipped` closure gets no `unclose` here, so the closed branch persists in the coverage read (`combine.ts:139`).

R8. `unclose`, `decide.ts:635-645` (reads `closedBy`, `balanceAssertion.statementDate`, `closedAsOf`). Chain: `correctionOutcome` (`:956`, outcome reopen) to `clear_closure` plus `set_balance_assertion 0 @ closedAsOf` when `statementClosure && closedAsOf !== undefined && (A absent || A.statementDate < closedAsOf)`, then `applyChanges` (`state.ts:152-168`) and the same `Change[]` in `DecisionProposal.changes`. `clear_closure` is emitted for every `closedBy` including `skipped` (`:637-638`); the assertion substitution only for statement closures. [probe] equal-dated A is kept (M05).

R9. `pastDueFacts`, `decide.ts:444-469` (reads `combinedOf(...).countedPayments`, `olderThanBalance`, `isClosed`). With a stored A/closure/S newer than the claim's date, `contradicts` is false; else `contradicts = claim amount > sum(counted payments with paidOn > claim date)` (`:464-467`).

R10. `variableSettlement`, `decide.ts:699-709` (reads presence of `expected`, `settledAmount`, `balanceAssertion`; not closure). Chain: `autoChanges` (`:730, 751`) to `set_settled_amount` to `state.ts:137-140` to `settledAmount` to R1 to E. K1/K2/K3 any present: nothing written. K4 not consulted.

R11. `statementChanges`, `decide.ts:867-931` (reads S `:882`, `closedBy === 'nothing_due'` `:897`, R5 helpers). Writes `apply_statement`, `clear_closure`, `set_closure` (both kinds, with `asOf: statementDate` when known), `update_binding`; cards `earlier_open`. `olderStatement` compares only to S; `staleBalance` compares to restsOn. A newer statement with an amount owed lifts only a `nothing_due` closure (`:897-899`), not `settled_per_statement` or `skipped`. It writes E and S and never clears A (the K3 states).

R12. `pastDueChanges`, `decide.ts:933-951` (reads `closedBy` `:940`). Writes A only with a readable `statementDate`; `clear_closure` for every closure kind on reopen.

R13. `askCard`, `decide.ts:807` reads `minimumDue` only (not in the mission field list; noted because it sits beside E). Chooses `card_below_balance` vs `partial`.

R14. `isOpen`, `relate.ts:67-71` (host `state === 'canceled'`, then `combinedOf(...).settled`). Chain: `receivedFacts.notOpen` (`decide.ts:252`, folded into `uncertain`, so R9.auto `!f.uncertain` at `rules.ts:193`); `statementChanges` earlier-cycle loop (`:916`); `owner.ts` `laterCycle` (`:249`), `newPaymentCycle` (`:264`), `confirmChecks` (`:378`), `assignReceipt` (`:542`); then `CandidateResolution` to cards `two_cycles`/`early_payment`/`ask` or auto allocation. K4 not open; K1-K3 open iff remaining > 0 or something flagged.

R15. `contextOf` (spread/serialization), `decide.ts:964-1003`. Line 996 `cycles: inBills(state.cycles)` copies every `CycleState` field of the candidate bills, as the state after the earlier decisions of the same email (`decide.ts:121-123`; `decideUnit` receives the running state), into `DecisionInputs.context.state.cycles` (`engine/types.ts:253-280`), then the stored `Decision.inputs` JSON (`records/records.ts:151`), `decodeDecisionInputs` (`replay.ts:67-81`, checks only that `cycles` is an array), `replay` (`replay.ts:24-61`) to `decideUnit(unit, ctx.state, ...)`. K1-K4 fields travel unchanged and are re-read through R1-R14.

R16. `applyChanges` writers and copies, `state.ts`: spread per update (`:72-80`); `set_settled_amount`, `apply_statement` (writes `statementDate`, `expected`, deletes `settledAmount` when `expected` is written, writes `minimumDue`), `set_balance_assertion`, `set_closure` (writes `closedAsOf` only when given, else deletes it), `clear_closure` (deletes `closedBy` and `closedAsOf`) at `:137-168`; `move_cycle_state` at `:184-198` with `MOVED_FIELDS` (`:27-30`: `statementDate, expected, minimumDue, settledAmount, closedBy, closedAsOf, balanceAssertion, closedRedacted, openRedacted, holdEndsAt, backupReminderAt`). For each field `from` holds a defined value for, `to` gets it; fields `from` lacks stay as `to` had them; `from` is cleared of all of them, `closedRedacted` reset to false, `displacedAt` set (`:187-197`). `closedRedacted` is always a defined boolean, so a move overwrites `to.closedRedacted` with `from`'s value, including false over true (`:190`). Chain: `displace` `moves` (`displace.ts:62-70`) to `CycleMove.changes`, final consumer outside `src`. K1-K4 are copied; a `to` that already holds fields `from` lacks keeps them, so mixed K3/K4 can arise (derived).

R17. `holdsEmailState`, `displace.ts:43-47` (presence of `statementDate`, `minimumDue`, `expected`, `settledAmount`, `balanceAssertion`, `closedBy`, `holdEndsAt`, `backupReminderAt`, or a live allocation; not `closedRedacted`, `openRedacted`, `closedAsOf`). Chain: `displace` (`:58`) to moves/proposals/"marked displaced" (`:62-103`). Any of K1-K4 with `closedBy` makes the cycle displaceable; a cycle holding only `closedRedacted` or `openRedacted` is not, although both are in `MOVED_FIELDS`.

R18. Store: `kernel.ts:478-483` reads `closedBy === undefined` to pick the "open" cycles whose `cycleRevision` is raised when a binding changes; `effects.ts:41-55, 124-127` compares every top-level `CycleState` field by `JSON.stringify` and raises the bill's `emailRevision` and the occurrence's `cycleRevision` for any change other than `dueDate`/managed fields (`kernel.ts:488-504`). Raised revisions are what cards are stamped against (`Card.cycleRevisions`, `records/records.ts:155`; the staleness decision is S6's, outside `src`). Writes to A/E/S/closure all raise; `closedRedacted` without `closedBy` counts as open here.

R19. `emailHeldByBilltap`, `pairOf`, `entryEnded`, and owner tests do not read the balance fields (checked).

### Reach
Enumerated for non-test `src/**`. Derived for chains beyond a `DecisionProposal` or `CombinedCycle`. The seam's answer and any view, status or notification could not be traced because the application layer is absent: excluded from this revision, not shown absent elsewhere.

### Disconfirming checks
- No reader of `balanceAssertion` exists outside `engine/` and `store/` (`core/`, `ports/`, `app/`, `records/`, `testing/` searched: only schema and store-suite fixtures, `testing/storeSuite.ts:780-1316`).
- `HostBill.debt.balanceAsOf` (`ports/host.ts:53`) is a different, host-side field; nothing in non-test `src` reads it.

Coverage line: `src/engine/{combine,decide,relate,owner,state,displace,replay,rules,facts,types,index}.ts`, `src/store/{kernel,effects,port,memory}.ts`, `src/records/*.ts`, `src/app/types.ts`, `src/ports/*.ts`, `src/core/emailDerived.ts`, `src/testing/storeSuite.ts` (fixtures only). Searches: `balanceAssertion`, `statementDate`, `settledAmount`, `closedBy`, `closedRedacted`, `closedAsOf`, `\.expected\b`, `expected:`, `asOf`, `balanceAsOf`, `minimumDue`, `CycleState`, `\.cycles\b`, `cycleOf`, `combinedOf|combineFacts|cycleFacts|combineCycle|isOpen|isClosed`, `cycleViews|EmailCycleView`, `MonitoringEvent`, `cycleRevisions`, spreads of cycles (`state.ts:74`, `decide.ts:996`).

Surprised: `statementDate` is read by `windowOpens` and the staleness helpers but not by the arithmetic. `clear_closure` on reopen covers `skipped` too (`decide.ts:637-638, 940`) while the assertion substitution is for statement closures only. `move_cycle_state` can overwrite `to.closedRedacted` with false.

=====================================================================
## M07 (J, other deciders)

### Sites, with fields read

What a cycle owes
- D1 `combineFacts`, `combine.ts:139-179` (M05).
- D2 `billtapSide`, `combine.ts:235-264` (billtap branch only; `host.reconciled/owedCents/remainingCents`, user rows' `originalCents/originalOn/intent`, email/withdrawn/needsPlacing dates).
- D3 `matchAmount`, `relate.ts:161-183`: remaining for matching is `combined.remainingCents` when E/`settledAmount`/A is stored or the bill is `fixed`/`unset`; else `usualRange` (`relate.ts:186-192`, range or +-15% of `bill.lastPaid`); `binding.statementSeen` gives `no_basis`.
- D4 `pastDueFacts.contradicts`, `decide.ts:464-467`: `claim amount > sum(counted payments dated after the claim's statement date)`. This has no add-back term and no floor, unlike `combine.ts:153-158`.
- D5 `variableSettlement`, `decide.ts:699-709`.
- D6 host `remainingCents`/`state` (`ports/host.ts:13-19`): read only in D2 (`combine.ts:241-247`) and the `state` tests in D10.

Paid / settled / closed / open
- D7 `combined.settled`, `combine.ts:173` (and `:141`).
- D8 `isOpen`, `relate.ts:67-71`: host `state !== 'canceled'` and `!combined.settled`.
- D9 `isClosed`, `decide.ts:413-417`: `closedBy !== undefined` or `combined.settled`; does not test host `canceled`.
- D10 host `state === 'open'` in `cycleFacts` (`combine.ts:366`, `needsPlacing`) and the displacement picker (`displace.ts:73`); `state !== 'canceled'` in `receiptCycle` (`owner.ts:218`) and `assignReceipt` (`owner.ts:549`). Host `state === 'settled'` is never read for a decision (grep `\.state (===|!==)`).
- D11 `holdsPayment`/`liveEntries`, `owner.ts:224-235`: "paid" = a non-ended user entry or any accepted email row, regardless of amount; used by `receiptCycle` (`owner.ts:215-221`, with `windowOpens <= date <= dueDate + 5 days`).
- D12 `windowOpens` previous-cycle test, `relate.ts:82-88`: previous `combined.settled && countedPayments.length > 0`.
- D13 `correctionFacts.coverage`, `decide.ts:429-430`: `combinedOf(after).settled`.
- D14 `kernel.ts:478-483`: open = `closedBy === undefined`, no combined view.
- D15 `entryEnded`, `owner.ts:334-339`, vs `failed`/`failedOn` in `combine.ts:98-116`: same fact implemented twice. `emailHeldByBilltap.counts` (`combine.ts:194-195`) vs `billtapCounts` (`:123`) likewise.
- D16 `settlement_end` rules, `rules.ts:204-208`, reference `checkCovers`; no producer of `SettlementEndFacts` exists in `src` (grep `checkCovers|settlement_end`: `facts.ts`, `rules.ts` only). Excluded from this revision.

Past due
- D17 `pastDueCycle` (`owner.ts:203-207`), `resolveStatement` (`owner.ts:182-189`), `refineUnit` (`decide.ts:494-496`), earlier-open loop (`decide.ts:914-918`): due-date versus statement-date comparisons.
- D18 D+5 window, `owner.ts:218`.
- No site compares today's date to a due date to decide "past due" (`addDays` and `today` over `engine/**`: `displace.ts:56` uses `today` only for displacement).

Newer / older statement or balance
- D19 `olderThanBalance`/`balanceRestsOn`/`balanceAsOf`, `decide.ts:365-395` (strict `<`; undated counts as older).
- D20 `statementChanges.olderStatement`, `decide.ts:882-883` (compares only to S).
- D21 `unclose`'s `older`, `decide.ts:640` (`A.statementDate < (closedAsOf ?? '')`).
- D22 `correctionFacts.dateKnown`, `decide.ts:433-435`.
- D23 combine's asOf partition, `combine.ts:153-157`.

### Pairwise agreement and disagreement
1. D1 vs D8/D9/D10 (open/closed). `isOpen` ignores host `state === 'settled'`, while `needsPlacing` and the displacement picker use only the host state. Input: `combined.test.ts:415-425` S-51 A (host `settled`, one $60 payment, E 10000): the test states `rem 4000`, `settled false` (so `isOpen` is true), while `combine.ts:366` and `displace.ts:73` treat that occurrence as not open. Disagree (observed from the test input). `isOpen` and `isClosed` are also not complements: a host `canceled` occurrence with no closure and no settlement is `isOpen false` and `isClosed false` (`relate.ts:68` vs `decide.ts:413-417`); `reviewCycle3.test.ts:68-76` has a canceled occurrence but asserts only no allocation. Derived for that side.
2. D9 vs D14 (closed). `closedRedacted: true` with no `closedBy` is closed for D9 (via `combine.ts:361`) and open for D14 (`kernel.ts:481`). `combined.test.ts:937-941` S-66 #4 shows the combined view (settled true); no store test of the stamp. Disagree (derived).
3. D1 vs D19 (which date a balance is as of). `combine.ts` uses only `A.statementDate`. `decide.ts` uses the max of that and a statement closure's `closedAsOf`, and S for "rests on". Input: `nothing_due`, `closedAsOf 2026-10-20`, no A: combine says closed (`rem 0`), `decide.balanceAsOf` says 2026-10-20 (`reviewCycle10.test.ts:60-64`, `reviewCycle2.test.ts:123-132`). They agree after `unclose` for an older or absent A and disagree for an equal or later A (M05 probe: after reopen an equal-dated A keeps its amount and the closure's $0.00 as of that date is dropped). Before a reopen, a later-dated A beside a closure is invisible to `combineFacts` (closed wins) while `decide.balanceAsOf` returns the later date.
4. D1 (balance branch) vs D4 (`contradicts`). D1 adds back payments dated on/before asOf that failed after it and floors at 0; D4 has neither. Input: past-due claim 0 dated 11-12, one accepted payment dated 11-10 that failed 11-20: D4 gives `0 > 0` false; D1 with A 0 @ 11-12 gives `0 + payment`. Formulas compared only; not run; no test of this input found. Disagree on the formula (derived). Whether it changes a visible result depends on other state.
5. D19 vs D20 (newer statement). `olderStatement` (only vs S) and `staleBalance` (vs max of S, A, closure date) can differ. [probe] A past-due 5000 @ 2026-11-25 read first, then a statement dated 2026-10-20: the statement is stale for balance (no `expected`, no closure) but not older for S, so S = 2026-10-20 is stored, giving `S < A.statementDate`. `reviewCycle13.test.ts:64-75` covers the figures after both orders (`{settled false, remaining 5000}`).
6. Equal dates across D19/D20/D21. `olderThanBalance`, `olderStatement` and `unclose`'s `older` use strict `<`, so an equal-dated statement or past due is "not older" and rewrites the stored figure (arrival order picks between two equal-dated figures). `combine.ts` treats a payment on asOf as inside the balance (`>`), consistent with spec 03:161 ("on or before"); `combined.test.ts:146-150` S-42 B covers that. No test of two equal-dated statements or assertions. Derived.
7. D1 vs D3. D3 reads stored E/A/`settledAmount` presence; D1 tests closure first. Input: closure plus A/E gives D1 `rem 0` while D3's statement-backed test is true and compares the amount with 0 (`above`, `relate.ts:171-176`). A closure alone on a `varies` bill: D1 `rem 0`; D3 uses the usual range (`relate.ts:178-182`). `reviewCycle6.test.ts:125-133` (skipped previous cycle, `varies`) asserts only outcome and card occurrences. Disagree in representation; outcome effect not shown by a test.
8. D1 vs D5. D5 ignores closure; D1 closed wins. A closure with none of E/`settledAmount`/A on a `varies` bill still lets D5 write `settledAmount`. Derived; `notOpen` (`decide.ts:252`) turns a receipt on a closed cycle into an Ask, so `auto` does not reach D5 there.
9. D15. `combine.ts:99-101` keeps the last failed linked email row's `endedOn` per user payment; `entryEnded` (`owner.ts:337`) takes the first. Same with one row; they differ with two failed rows linked to the same payment with different `endedOn`. Derived; no test.
10. D11 vs D7. `receiptCycle` calls a cycle "paid" when it holds any non-ended entry or any accepted email row (`owner.ts:224-226`), regardless of amount; D7 needs remaining 0. A cycle with a partial payment is paid for `receiptCycle` and not settled for D7 (`combined.test.ts:324-347` S-48 shape, partial $40 of $100). `assignReceipt` tries `isOpen` first (`owner.ts:542-547`), so this is precedence rather than a conflict; noted as two meanings of "paid".
11. D12 vs D7. `windowOpens` needs the previous cycle `settled && counted > 0`; a previous cycle closed `skipped` has `settled true` but no counted payments, so the day-after-payment rule does not apply. No direct test of `windowOpens` with a closed previous cycle found (`windowOpens` is exercised indirectly through the owner tests).

Agreements checked. D7, D8 and D13 all take `combined.settled` (one function, `combine.ts:173`), so they agree for every stored state. D15's `counts` duplicates agree for the same inputs (`combine.ts:123` vs `:194-195`).

### Reach
Enumerated for the listed sites (non-test `src/**`), observed for the probes, derived where marked. The population "every site that decides ..." is limited to `src`; host and S6 application code are outside this revision.

Coverage line: `src/engine/*.ts`, `src/store/{kernel,effects}.ts`, `src/ports/host.ts`, `src/app/types.ts`; searches `settled|isOpen|isClosed|open\b|closed|past_due|pastDue|dueDate|addDays|statementDate|balanceAsOf|asOf|older|newer|\.state ===|reconciled|remainingCents|owedCents|checkCovers|settlement_end`; tests read for each cited figure (list in M05).

Surprised: three "balance as of" notions (`combine.ts` asOf, `decide.balanceAsOf`, `balanceRestsOn`). Three "open" notions (`isOpen`, host `state === 'open'`, the store's `closedBy === undefined`); host `state === 'settled'` is never consulted for a decision.

=====================================================================
## Cross-mission discoveries
1. With A and E both stored, `combineFacts` returns `owedCents` from E and `remainingCents` from A (probe: owed 0, rem 5000). `reviewCycle13.test.ts:64-75` reaches that state and asserts only `remaining`/`settled`.
2. A newer statement's E is written without clearing A; no `src` code removes `balanceAssertion`.
3. A same-dated statement closure and past-due assertion are resolved differently by `combine` (closed) and by `unclose` (keeps A's amount).
4. The seam and all views and notifications are declarations only at this revision.
5. Probe tests were not added to any root; `/tmp/m5copy` is disposable.

## Partial or trail cold
None of M05-M07 is trail cold. Unresolved points:
- Whether any deployed state holds A and E with `A.statementDate <= S` (needs host due-date movement or `move_cycle_state`; a deployment fact).
- The visible effect of the M07 pair 4 formula difference (needs a run of that exact input; not requested).

Files written: none (see delivery note at the top).

Memory: nothing from memory was used; nothing new to save.
