
# REPORT: Group 1, cycle succession and the combined occurrence view (M01 to M06)

Revision read: `/home/claude/billtap---emailpayments-src/src` and `.../context` at `f91b06bc17197723cd85dcfa5470a7666c38262e` (roots untouched). Reproductions ran only in a disposable copy at `/tmp/m01/repo` (`npm ci`, `npx jest`; copy excludes items/, decisions/, views/, history/). The copy's existing `displace.test.ts`, `reviewCycle13.test.ts`, `combined.test.ts` pass there (138 tests). Every decide() history in my repros also passed the fixtures' replay check.

Claims are kept apart: specified (context/), built (code at this revision), available (reachable from outside src/engine). "orig" = the displaced occurrence; "succ" = the occurrence whose `replaces` names it. Paths are `src/engine/...` unless stated.

## Gaps first
1. DD-09, S-62 to S-64, C4a "Displacement", "S3 notes section 7 / A6" and H-03 are NOT in context/. `grep -rniE "DD-09|S-64|displac|replaces|re-key|successor|lineage|needsPlacing|suspend"` over context/ finds no definition. The only schedule-change text in the permitted roots is 03-Decisions-and-scheduling.md "Bill edits" and 07-BillTap-App-Integration.md:57 (quoted in M05). context/CONTRACTS.md says the design contracts are in `items/FEAT-001/design/08_HANDOFF.md` (outside my roots) and records nothing on displacement. The tests cite `items/FEAT-001-S3/scenarios/S-62.md..S-64.md` (displace.test.ts:2) as the source of expected values; I did not read them. What I say DD-09/S-64 "requires" is limited to test names and code comments.
2. `mergedAt`, `lifecycle:'withdrawn'`, `withdrawnBy`, `closedRedacted:true`, `openRedacted`, `PendingManualPayment` rows and the picker's answer have no writer in src/. They exist as stored shapes read by the engine and injected by tests.

## M01 · A · path trace (reach: path observed+enumerated; table observed over 50 combinations x 2 paths; 9 histories reproduced)

### Path in order
1. `displace(input)` (displace.ts:49). Inputs: stored cycles, allocations, attempts, watch read, window, today, now (:9-19). Exported by engine/index.ts:25-26; nothing else in src/ calls it (grep: only tests). Built: yes. Available: only as an exported pure function.
2. Cycles sorted by key (:52). A cycle is skipped if: bill absent/deleted/canceled in the read (:54-55); `dueDate < today` or outside window (:56); its key still in the read (:57); `displacedAt` set or `holdsEmailState` false (:58).
3. `holdsEmailState` (:43-47): true when the cycle has a LIVE allocation (no reversedAt/suspendedAt/mergedAt, :37) or any of statementDate, minimumDue, expected, settledAmount, balanceAssertion, closedBy, holdEndsAt, backupReminderAt. It does NOT test closedAsOf, closedRedacted, openRedacted or any non-live allocation.
4. Successor = first occurrence in the read (read order, not sorted) whose `replaces` includes the key (:59). `here` = live allocations on the key sorted by id (:60-61). The attempt's lifecycle is never consulted.
5. Lineage path (:62-71): one CycleMove with changes `[reallocate for each live a in here, move_cycle_state(from,to,at)]`. No proposal, no card.
6. No successor (:72-103): per attempt with live allocations here, one proposal (ruleId DD-09.displaced, outcome ask, card displaced_payment, options = bill's `open` occurrences) with `suspend_allocation` for that attempt's live allocations and, on the first proposal only, `end_hold` + `set_displaced`. If `here` is empty: a self-"move" from key to itself `[end_hold, set_displaced]` (:97-103).
7. Applier `applyChanges` (state.ts:49): reallocate sets `allocation.occurrence` (:134-136); suspend sets suspendedAt (:131-133); set_displaced sets displacedAt (:181-183); end_hold deletes holdEndsAt/backupReminderAt only if one exists (:173-180); `move_cycle_state` (:184-198): no-op if `from` has no CycleState; else for each MOVED_FIELDS (:27-30) field defined on `from`, writes it onto `to` (created from the host read by cycleStateOrNew, :33-46, if absent), then deletes all MOVED_FIELDS from `from`, sets `from.closedRedacted=false`, `from.displacedAt=at`.
8. Combined view = `combineFacts(host occurrence, cycleFacts(key,state))` (combine.ts:385-389). cycleFacts makes allocation rows from allocations whose `occurrence === key` and not suspended (combine.ts:299-300) and cycle fields from the cycle with that key (:331-364). Allocation rows follow the allocation's occurrence; cycle fields follow the cycle's key. move_cycle_state moves the second kind; reallocate moves only LIVE ones of the first kind.

### State changes (trigger; before→after; observers)
- reallocate: live allocation orig→succ; observed by cycleFacts rows (combine.ts:299), occurrenceOfAttempt (relate.ts:93-98).
- suspend_allocation: suspendedAt set; row dropped (combine.ts:300); `needsPlacing` on other open occurrences, accepted attempts only (:367-374); relate.ts:96.
- move_cycle_state: 11 fields to succ, deleted on orig; orig closedRedacted=false, displacedAt=at; observers cycleFacts (:331-364), windowOpens (relate.ts:74-91), every decide.ts `cycleOf` reader.
- set_displaced: read only by displace.ts:58 (grep displacedAt: no other reader).
- end_hold: decide.ts:479.

### State x state table (reproduced; /tmp/m01/out/table.json)
Setup per cell: attempt att-1 $100 dated Oct 26 on orig bill-A@2026-11-15 with one allocation al-1; orig holds statementDate so it "holds email state"; succ bill-A@2026-11-20 replaces it (lineage) or not (picker). Combined view with a host read listing both. "row" = the attempt's row in cycleFacts.

| Allocation state | Read by displace? | Lineage path emits | Picker path emits | Row before (orig) | Row after (orig / succ), lineage |
|---|---|---|---|---|---|
| live, attempt accepted (reported/assumed/manual/linked) | yes (:60) | reallocate + move_cycle_state | suspend_allocation, end_hold, set_displaced | accepted row | none / accepted row. Picker: none/none, plus `needsPlacing` entry on succ (accepted only) |
| live, attempt scheduled | yes | same | same | `scheduled` sum | none / `scheduled` sum. Picker: nothing anywhere |
| live, attempt failed/cancelled/withdrawn | yes (lifecycle not consulted) | same | same | failed/cancelled row or `withdrawn` row | none / same row. Picker: nothing anywhere. Not producible by the engine (M04) |
| reversed (any attempt) | no | move_cycle_state only | nothing (if no live allocation on the cycle: self-move [end_hold,set_displaced]) | failed/cancelled/withdrawn row. NONE for accepted or scheduled lifecycle (combine.ts:317, :309-312) | row STAYS on orig; succ none |
| suspended | no | move_cycle_state only | nothing | none on orig; `needsPlacing` on succ if attempt accepted | unchanged |
| merged | no | move_cycle_state only | nothing | accepted row only with linkedPaymentId (combine.ts:317); failed/cancelled/withdrawn rows as reversed | stays on orig |
| merged + reversed | no | move_cycle_state only | nothing | as reversed | stays on orig |

Also: a failed/cancelled attempt whose `source` is `scheduled` yields no row on any occurrence (combine.ts:313; observed in m04.json rowsAfterFailure O1:[], O2:[]).

### Reproduced histories (/tmp/m01/out/histories.json)
Bill-A monthly $100 fixed; orig due Nov 15; succ due Nov 20 with replaces:[orig]; today Nov 3 (Oct 30 for H1b). H1-H4 built with decide()+applyChanges via fixturesA helpers; the live $40 payment in H5/H6 is injected as records. "orig before" = combined view under the old host read; "succ after" = succ after moves applied.

| # | History | Rules | Moves | orig before | orig after | succ before | succ after |
|---|---|---|---|---|---|---|---|
| H1 | $100 receipt Oct 26; $0.00 statement Oct 28; return Nov 2; succession | R9.auto, R7.statement, R6.failed.reopen | [move_cycle_state] only, no reallocate | owed 0, remaining 10000, NOT settled, basis balance; failed row (ended Nov 2); balanceAsOf {0, Oct 28}; expected {0, statement} | owed 10000, remaining 10000, basis billtap; failed row still on orig | owed 10000, rem 10000, basis billtap, no rows | owed 0, REMAINING 0, SETTLED true, basis balance; no rows; balanceAsOf {0, Oct 28}; expected {0,statement} |
| H1b | same, displaced before the return | R9.auto, R7.statement | [reallocate, move_cycle_state] | settled, basis closed, counted $100, closed nothing_due | open, owed 10000, no rows | open, owed 10000 | settled, basis closed, counted $100, accepted row |
| H2 | no statement: receipt, return | R9.auto, R6.failed.reopen | NONE (orig holds only a reversed allocation); succ gets no CycleState | owed 10000, rem 10000, basis billtap, failed row | unchanged | owed 10000, rem 10000 | owed 10000, rem 10000, basis billtap, no rows |
| H3a | return dated Oct 27 read first, then $0.00 statement Oct 28 | R9.auto, R6.failed.reopen, R7.statement | [move_cycle_state] | settled, basis closed, rem 0; failed row (ended Oct 27) | open, owed 10000, failed row stays | open, owed 10000 | settled, basis closed, rem 0, closed nothing_due; no rows |
| H3b | statement first, then return dated Oct 27 | R9.auto, R7.statement, R6.failed.correct | [move_cycle_state] | as H3a | as H3a | as H3a | as H3a |
| H4 | failure (kind failed) Nov 2 instead of return | R9.auto, R7.statement, R6.failed.reopen | [move_cycle_state] | as H1 | as H1 | as H1 | as H1: remaining 0, settled true, basis balance |
| H5 | H1 plus live $40 dated Nov 3 on orig | as H1 | [reallocate al-live, move_cycle_state] | remaining 6000, not settled, counted att-2 $40, basis balance | owed/rem 10000 | owed/rem 10000 | remaining 0, SETTLED, counted att-2 $40, totals 4000, basis balance |
| H6 | H1 plus live $40 dated Oct 27 (before statement) | as H1 | [reallocate, move_cycle_state] | remaining 10000, counted att-2 $40 | owed/rem 10000 | same | remaining 0, SETTLED, counted att-2 $40 |
| H1-nosucc | H1, no `replaces` | as H1 | none; one self-move [end_hold,set_displaced]; no proposal | | | | |

Mechanism (derived from combine.ts:148-159, observed): under basis `balance` an ended payment is added back only from an email row with status != accepted, paidOn <= asOf, endedOn > asOf (combine.ts:155-156); that row exists only on the occurrence holding the attempt's reversed allocation (:293-298, :322-326). move_cycle_state carries balanceAssertion/statementDate (state.ts:28) to succ but displace emits no reallocate for a reversed allocation, so succ computes balance + 0 − sum(after), floors at 0 (:158), and is settled.

### Tests that pin the rows (names)
- Live accepted re-keyed, never suspended, lineage: displace.test.ts:172, :196 (combineCycle on succ), :190 (expected moves).
- Live, picker path: displace.test.ts:91, :103, :109, :114, :133 (needsPlacing on both other occurrences), :146.
- Fields moved: displace.test.ts:225, :233 (settled amount + balance assertion); reviewCycle13.test.ts:78 (statement date / minimum due alone).
- Suspended stays suspended: displace.test.ts:281, :285; not placed by a receipt: reviewCycle12.test.ts:27.
- Row rules by allocation state without succession: combined.test.ts:856, :868, :887, :899 (S-65: failed row, withdrawn, suspended needsPlacing, merged-linked); :543, :554, :577, :589, :597 (S-54/S-55); reviewCycle3.test.ts:107 (merged never counts alone).
- NO test pins: a reversed/suspended/merged/merged+reversed allocation together with a successor; a live allocation of a non-accepted attempt; displace followed by decide on the successor; any combined view on a succ holding a balance assertion.

Coverage: read displace.ts, state.ts, combine.ts, relate.ts, owner.ts, decide.ts (all), types.ts, records.ts, ports/host.ts; grep of move_cycle_state|reallocate|replaces|MOVED_FIELDS|set_displaced|displacedAt|mergedAt|suspendedAt|reversedAt over src/; displace.test.ts, combined.test.ts (S-65 + cited lines), reviewCycle3/12/13; 9 histories, 50-cell table.
Surprised: H1 is the exact history the mission names, and succ reads $0 owed/settled where orig read $100 remaining; move_cycle_state is emitted alone for a cycle holding only a reversed allocation plus statement state.

## M02 · D · outcome writers (reach: enumerated for src/: every Change producer decide.ts:320-956 and displace.ts; arithmetic read in full combine.ts:95-180; host-side writers are outside the repo)

Combined view reads. Host: payments (amount, paidOn, intent), owedCents, remainingCents, reconciled (combine.ts:102-122, :235-264). Email facts (cycleFacts, combine.ts:280-382): rows from allocations on the key; overlays for the occurrence's payment ids (:331-341); toCheck = cs.openRedacted.paymentsToCheck (:347); expected from cs.settledAmount (basis user→whole_bill, else assumed_from_range) else cs.expected (:350-357); balanceAsOf from cs.balanceAssertion (:358-360); closed from closedRedacted (details_removed) else closedBy (:361-362); scheduled, withdrawnPayments, needsPlacing, manualPayments (from state.pending with occurrence===key, :377-380).

Writers (operation; entry point; records written; how combine reads):
- allocate: decide.ts:750 (R9.auto), :728 (R9.same_payment that places an unplaced payment), :847, :859 (scheduled/rescheduled); writes Allocation{occurrence, amount} (+ create_attempt :746, :853); read as a counted row or scheduled sum.
- reverse allocation: decide.ts:325 (correctionChanges: failed/returned/cancelled), :841 (reschedule); writes Allocation.reversedAt (state.ts:128-130); with set_attempt_status (decide.ts:320-323) lifecycle/endedOn/linkedPaymentId; read as failed/cancelled row; add-back under balance basis.
- reschedule attempt: decide.ts:837; attempt amount/effectiveDate/noticeSentAt.
- attach evidence/upgrade: decide.ts:588, :721; attempt source/lifecycle scheduled→reported/accepted.
- suspend allocation: displace.ts:79; row dropped (combine.ts:300); needsPlacing elsewhere (:367).
- reallocate: displace.ts:66; row moves occurrence.
- merge allocation: NO producer in src/ (mergedAt test-injected only); counted only with linkedPaymentId (combine.ts:317).
- withdraw (undo/remove): NO producer in src/; withdrawn row (combine.ts:305-307); blocks stillSettles (:257).
- put overlay: decide.ts:329, :339 (failed), :739 (confirmed); user amount/date corrections have no producer in src/.
- apply_statement: decide.ts:875; statementDate, expected, minimumDue; deletes settledAmount when writing expected (state.ts:142-151). statementDate is NOT read by combineFacts (it only moves windows, relate.ts:74-77).
- set_settled_amount: decide.ts:708; shadows cs.expected (combine.ts:350-357).
- set_balance_assertion: decide.ts:939 (past-due statement), :642 (unclose); gives basis balance (combine.ts:148).
- set_closure: decide.ts:903 (own $0.00 statement, nothing_due + closedAsOf), :926 (earlier cycle settled_per_statement); closedAsOf is read only by decide.ts, not combine.
- clear_closure: decide.ts:898, :940, :638 (unclose, called from correctionOutcome :956 and from the hypothetical coverage test :398-429).
- unclose: decide.ts:635; clear_closure + set_balance_assertion{0, closedAsOf} when the closing statement is the newer one.
- move_cycle_state: displace.ts:67.
- closedRedacted/openRedacted: no writer in src/ except the reset by the move (state.ts:195).
- pending manual payments: no writer in src/; affect pairing only (combine.ts:206).
- Not read by combineFacts: noticeSentAt, holdEndsAt, backupReminderAt, minimumDue, closedAsOf, cycleRevision.

Combining arithmetic (combine.ts:138-176), precedence closed > balance > expected > billtap:
1. closed: owed 0, remaining 0, settled, basis closed (:139-144).
2. balanceAsOf: remaining = max(0, balance + addBack − sum(counted payments with paidOn > asOf)), basis balance (:148-159).
3. expected: max(0, expected − sum(all counted)), basis expected (:160-163).
4. else max(0, billtapSide − sum(counted email payments not held by BillTap)), basis billtap (:164-167, billtapSide :235-264).
owedCents = f.expected?.amountCents ?? host.owedCents (:171); settled = remaining===0 && no flagged (:173); notYetScheduled = max(0, remaining − scheduled) (:176).

Per attempt state:
- accepted, live allocation on this key: balance basis: counted unless held by BillTap; subtracted only if paidOn > asOf (:157-158); paidOn = attempt.effectiveDate, amount = the allocation's amount on this key. expected/billtap: counted in the sums.
- failed/cancelled, not linked: balance basis ADDS BACK the allocation amount when paidOn <= asOf < endedOn (:155-156), the row being read from the occurrence of the attempt's last-held allocation (:293-298, :322-326). Other bases: counts nothing; blocks stillSettles for payments dated on/after it (:256).
- failed/cancelled linked to a BillTap payment: BillTap row marked failed via pairEnded (:99-101, :115-116); add-back from that BillTap row (:153-154, failedOn = attempt endedOn).
- withdrawn: no add-back; counts nothing; blocks stillSettles (:257).
- scheduled: only notYetScheduledCents.
- suspended allocation: row dropped on its cycle; needsPlacing on other open occurrences; needsPlacing blocks stillSettles (:258).

Orderings observed by the combined view: no operation timestamps, only dates in records. Precedence above; settledAmount shadows cs.expected (:350-357); apply_statement deletes settledAmount when it writes expected (state.ts:145-148), so their write order decides which survives. A moved balanceAssertion shadows a later apply_statement.expected for `remaining` (observed, m06.json: succ got a Nov 6 $100-due statement; expected 10000, owed 10000, but remaining stayed 0, basis balance).
Coverage: combine.ts, state.ts, decide.ts (all), displace.ts, host.ts, records.ts; grep of every `kind:'...'` producer; H1-H6 and M06 stages.
Surprised: statementDate and closedAsOf never reach combineFacts, yet windowOpens (relate.ts:74-91) uses statementDate to decide which cycle takes a receipt.

## M03 · B · contract (reach: enumerated over src/; move semantics observed, m03.json)
- Relation representation: `HostOccurrence.replaces?: readonly OccurrenceKey[]` (ports/host.ts:30-31; comment "DD-09 lineage; required of the host (H-03), absent in BillTap today"), on the SUCCESSOR, listing predecessors. No stored record names a predecessor/successor (records.ts:112-202); predecessor's `displacedAt` does not name the successor.
- Producers: the host (not built; test fakes set it: displace.test.ts:163, :220, reviewCycle13.test.ts:83). Readers of `replaces`: displace.ts:59 only. Readers of `displacedAt`: displace.ts:58 only.
- Cardinality: predecessor's successor = first occurrence in read order listing it (displace.ts:59). A successor may list several predecessors: observed, both moved, fields merged field by field with the later key in sort order winning.
- Serialization: Change/CycleMove are never serialized in src/ (Decision has no `changes` field, records.ts:134-152); DecisionInputs is plain JSON (records.ts:150), replay checks shape only (replay.ts:67-82).
- move_cycle_state `{kind, from, to, at}` all required. Semantics observed: no-op if `from` has no CycleState; creates `to` from the host read if absent (dueDate from read, cycleRevision 0, planRevision 0, planDigest ''); overwrites `to` for each moved field defined on `from`; leaves `to`'s own value where `from` has none (observed: succ's own holdEndsAt and cycleRevision kept; its own expected replaced).

Field table (CycleState, records.ts:184-202):
- statementDate, expected, minimumDue, settledAmount, closedBy, closedAsOf, balanceAssertion, openRedacted, holdEndsAt, backupReminderAt (all optional): MOVED (copied if defined, deleted on orig).
- closedRedacted (required bool): MOVED but always "defined", so it is copied even when false and OVERWRITES a succ's true with false (observed); orig reset to false (state.ts:195).
- displacedAt (optional): set on orig (:196), not copied.
- occurrence, billId, dueDate: left (identity). cycleRevision, planRevision, planDigest: left; a new succ starts at 0 (state.ts:41).
- Gate `holdsEmailState` omits closedRedacted, openRedacted, closedAsOf (displace.ts:43-47): a cycle holding only those is never moved though they are in MOVED_FIELDS.

Other records on succession: Allocation.occurrence moved for live allocations only; Allocation id/billId/attemptId/amountCents/reversedAt/suspendedAt/mergedAt left. PaymentAttempt left (no occurrence field). Overlay left (keyed by paymentId, read via the host occurrence's payments, combine.ts:330-331). PendingManualPayment.occurrence left (read at combine.ts:377-380, so a manual payment pending/recorded on orig is not seen on succ). Decision.occurrence/subject.occurrence, Card.occurrences, MonitoringEvent.occurrence left; no succession handling in src/.
Readers of moved/unmoved fields: see M02; plus relate.ts:74-91 (statementDate; "previous occurrence" payments come from the CURRENT host read's order), decide.ts cycleOf users (balanceAsOf :384, balanceRestsOn, isClosed :413, statement/past-due decisions :880-956), owner.ts via isOpen/windowOpens.
Unexpected: a predecessor absent from the read is never "previous" in windowOpens (relate.ts:79-81), so its payments no longer open succ's window.
Coverage: grep replaces|move_cycle_state|MOVED_FIELDS|displacedAt|reallocate over src/; host.ts, records.ts, types.ts, state.ts, displace.ts; zzM03Repro.

## M04 · I · joint consistency (reach: enumerated for src/ writers; reachable combinations observed or derived as marked; exclusions rest on writer behaviour ONLY: grep shows store/kernel.ts and records/codec.ts check no allocation coupling; the only allocation check is kernel.ts:431)
Spec coupling text: 03-Decisions-and-scheduling.md "Payments, claims and allocations", Allocation row: "A payment's live allocations never exceed its amount. When the payment fails or is cancelled, its allocations are reversed, not deleted". The engine allocates an attempt's whole amount once per `allocate` (decide.ts:728, :750, :847, :859); it never produces a split (S-65 fixtures do, combined.test.ts:849, so the combined view accepts splits).

- live only: R9.auto (decide.ts:746-750), scheduled notice (:853-859); history H1 step 1. Changed by failure (:325), reschedule (:841), displace.
- reversed only, attempt failed/cancelled: correctionChanges (decide.ts:316-327); H2. Not re-allocated (failed is final). displace leaves it.
- reversed only, attempt still scheduled: notice moving a payment where several cycles could own it: reschedule reverses, no allocate (decide.ts:841-849); m04.json q1alloc (one reversed on O1, outcome notice, owner candidates). A confirming receipt re-places it (owner.ts:395-404, decide.ts:727-729) or asks (observed: asks).
- reversed on O1 + live on O2 (one attempt): reschedule to the only open cycle (decide.ts:841-847); m04.json afterReschedule (O1 made settled in the host read between the notices). Failure then reverses the live one (afterFailure: both reversed). displace of O1 does not touch the reversed one.
- reversed on O1 + reversed on O2, failed: m04.json afterFailure; the ended row follows the allocation reversed LAST (combine.ts:293-298; ties by id); none for source scheduled (:313).
- reversed + live on the SAME occurrence: derived, not reproduced (reschedule away then a receipt places it back, decide.ts:727-729; my attempt asked because two cycles were open).
- suspended only: displace picker (displace.ts:79); displace.test.ts:114. No code in src/ answers the picker (grep pick, displaced_payment: card kind and subject literal only).
- suspended + live (one attempt): derived only (needs split allocations or two cycles holding one attempt's allocations; displace handles each cycle separately).
- merged, merged+reversed: no writer in src/; fixtures only (combined.test.ts:228, :491; reviewCycle3.test.ts:112; storeSuite.ts:1277).
- reversed on an occurrence that later gains a successor: H1/H4 (allocation stays on orig, cycle fields move); orig then has displacedAt so nothing reads or changes it in displace.
- live allocation of a failed/cancelled attempt: excluded in src/ by correctionChanges (decide.ts:324-326) only; no validator excludes it and displace would move it.
Indistinguishable to the combined view: a reversed allocation records only reversedAt, not why (failure vs reschedule); a reversed allocation of an accepted attempt gives no row (combine.ts:317) and of a scheduled one nothing (:309), so "failed then lost" and "rescheduled away" look the same.
Coverage: grep of every allocation/attempt writer, decide.ts, state.ts, combine.ts:280-382, kernel/codec validator greps; zzM04Repro (2 histories).

## M05 · B/C · specified behaviour (reach: specified claims derived from permitted text; DD-09 and S-64 text: trail cold)
Searches tried: grep "DD-09" and "S-6[0-9]" over context/; grep -rniE "displac|replaces|re-key|successor|lineage|schedule change|needsPlacing|suspend" over context/; CONTRACTS.md read in full (defers to items/FEAT-001/design/08_HANDOFF.md). The observation that would settle it: the text of DD-09, S-62..S-64, C4a "Displacement", H-03.
Specified (quoted short):
- Schedule change: 03 "Bill edits": "Change the due date or frequency | Windows are recomputed for open and future cycles; evidence is kept; holds are re-evaluated". 07-BillTap-App-Integration.md:57: "The module sees a manual payment, a due-date edit, a deferral or a deleted bill the next time it reads." No text on a replacing occurrence, what state or payments move, or a displaced-payment picker.
- Failed/returned after a statement: 03 "Balance as of the statement": "the cycle owes that amount less payments that took effect after the statement date; earlier payments are already in the balance and are never subtracted again… a return dated after the statement adds its amount back, and one dated on or before it is already in the balance… The failed payment keeps the return's date." Same in 07 "The combined view" step 5 with the example "returned Nov 4, $60 is due; returned Oct 28… $10 stays due."
- Allocations: 03 Allocation row: on failure/cancellation "its allocations are reversed, not deleted: it stays in that cycle's history and counts for nothing."
- Settled: 07 "The combined view" step 6: "What's still owed never goes below $0. The occurrence is settled when it is $0 and no payment is flagged." Step 3: closed owes $0 and is settled.
- Own fields: 03 "Own fields only": settled amount, closedRedacted, holdEndsAt, backupReminderAt are the feature's own; BillTap edits do not write them.
- Silent on: the successor relation, what moves, how an ended payment on a predecessor reaches a successor.
S-64 case e as built: case e (test name "its only allocation reversed, no other email state") is displace.test.ts:259-262: CycleState with no email fields plus one allocation with reversedAt. Built: holdsEmailState false (displace.ts:43-47, :37) so displace.ts:58 skips it; plan {proposals:[], moves:[]}. Pinned by displace.test.ts:266-269 (loop over cases a-h expecting an empty plan); reproduced as H2 (no move; succ gets no state; owed/remaining 10000). Agreement with the scenario text: only the test name restates it, and the code does what the name says. NOT pinned and not specified in anything I could read: the same cycle holding a reversed allocation AND other email state (statement date, balance assertion): it is displaced and moved without its reversed allocation (H1, H4). Disagreement: in H1 succ's result (remaining $0, settled) contradicts 03 "Balance as of the statement" and 07 step 5 IF the successor is read as the same obligation; whether DD-09 says so is the unresolved part.
Coverage: CONTRACTS.md, SCOPE.md, HOST-REFERENCE.md in full; 03 sections "Payments, claims and allocations", "Matching, cycles and corrections", "Effects on the rest of BillTap"; 07 "Bill edits" and "The combined view"; greps above.

## M06 · F · lifecycle of a succeeded occurrence (reach: observed for the stages below on H1, m06.json; readers enumerated)
Start: H1 then succession (host read lists succ only, replaces:[orig]). After: orig CycleState has only displacedAt and closedRedacted=false; the reversed allocation and failed attempt remain on orig; succ holds statementDate Oct 28, expected {0,statement}, balanceAssertion {0, Oct 28}.
- Gains successor / state moved: combinedOf(orig) is undefined once orig is not in the host read (combine.ts:385-389, findOccurrence :272-277). isOpen, windowOpens, receiptCycle (owner.ts:215-221), assignReceipt (:538-551), newPaymentCycle iterate bill.occurrences of the current read, so never reach orig. succ: remaining 0, settled true, basis balance.
- New receipt $100 dated Nov 5: resolves to succ; succ not open, so R9.ask, card ask[succ], no changes (observed).
- New statement Nov 6 ($100 due): resolves to succ; R7.statement; apply_statement writes expected 10000; remaining stays 0 (balance basis first, combine.ts:148) (observed).
- Second return notice (same payment, dated Nov 2): resolveCorrection (owner.ts:618-701) matches the failed attempt; occurrenceOfAttempt returns the reversed allocation's occurrence = ORIG (relate.ts:93-98); R6.already_ended (ignore, attach_evidence); proposal.occurrence = orig, owner existing_attempt, not in the host read. Same outcome before succession (observed).
- Duplicate original receipt (Oct 26 $100): owner.ts:459-462 step 3 ties it to the failed attempt; R9.kept_as_evidence, occurrence orig (observed). A failure notice dated Nov 4: R6.already_ended, occurrence orig (observed).
- Watch period: watchEndsFor (relate.ts:106-116) with orig not in the read gives i=-1, no next window, cap 35 days (derived).
- Replay: replay.ts:24-61 reads only inputs.context.state (candidate bills' records at decision time, decide.ts contextOf ~969-1006); decisions made before and after succession replay to the same outcome and rule (observed).
- Card building: askCard/correctionOutcome read res.occurrence, orig for a corrected failed payment; no card for `ignore` (derived).
- Does anything read/write orig again? Reads: yes, via occurrenceOfAttempt for every attempt whose last allocation is on orig (relate.ts:93-98; owner.ts:406, :429, :565, :671, :713) and cycleFacts(orig) for pairing/failure facts (decide.ts:308-314, :429). Writes: none after the move; displace skips it (displace.ts:58); a failure of a payment whose allocation is on orig would still reverse that allocation (decide.ts:325).
- Card answers (picker, ask): no code in src/ answers any card (unbuilt).
Coverage: owner.ts, relate.ts, replay.ts, decide.ts, combine.ts; zzM06Repro.

## Cross-mission discoveries
1. Defect shape (H1/H4/H5/H6): move_cycle_state carries balanceAssertion without the reversed allocation, so succ's balance-basis figure is lower than orig's by the ended payment's amount, up to "settled". H5/H6 show it even with a live payment, because the live payment moves and the ended one does not.
2. closedRedacted is a required boolean, so the move overwrites a successor's true with false; MOVED_FIELDS lists openRedacted/closedRedacted though the gate (holdsEmailState) ignores them.
3. The gate, the move and combine name three different field sets; closedAsOf is moved but neither gated nor read by combine.
4. Keys not handled by succession: PendingManualPayment.occurrence, Decision.occurrence, Card.occurrences, MonitoringEvent.occurrence.
5. The old key stays the owner of corrections for its failed payments; the engine proposes decisions on a key absent from the host read.

## Partial / trail cold
- M05 DD-09/S-64 text: trail cold (searches above). Settling observation: the text of DD-09 and S-62..S-64.
- M04 "derived" rows (reversed+live on one occurrence; suspended+live): settled by a decision chain that re-places a receipt on the same cycle, or a split-allocation fixture run through displace.
- merged, withdrawn, picker answers, closedRedacted/openRedacted writers: no producer in src/ at this revision.

Memory-derived facts used: none.

Files written by me: none in the dispatch out/ folder (Write refused). Scratch only: /tmp/m01/ (repo copy, four zz*Repro.test.ts files, JSON outputs listed at top).
