RESULT
verdict: complete
Files: the harness refused my Write of out/REPORT.md, FOLLOWUP.md and RESULT.md ("return findings as text"). They do NOT exist on disk. The full contents are below; the caller should save them or relay them. Only the probe sources and raw outputs exist on disk, under .../fix-C18/dispatch/76-plan2-p2-g1/out/probes/ (*.ts) and out/probes/results/ (*.json).
Summary: M01 to M05 were answered by running probes in a disposable copy (/tmp/w/copy). The roots and their Git state were not touched. Every argument was deep-frozen, and none was mutated. All figures are what the entry points returned. Some cases are labelled substitutes because they cannot be built literally; each is marked below. There is no recommended fix.
Follow-up requests: F1 to F5 (below).

(Coordinator note under D-010: FOLLOWUP is transcribed to `research/FOLLOWUP-p2-g1.md`, RESULT to
`dispatch/76-plan2-p2-g1/out/RESULT.md`; the report follows verbatim.)

======== REPORT.md ========
# Group 1 (M01 to M05): schedule-change moves and allocation placement
Commit hash of the source root: not recorded in my notes. Probes ran in /tmp/w/copy. Probe files in src/ briefly broke scripts/__tests__/check.test.ts ("repository passes its own check"). It passed again with the probe files removed. `npm run typecheck` was clean without them.
Missions not covered by a probe: none. `items/` (scenarios) is outside the granted roots and was not read.

Conventions
- Fixtures were the existing builders in fixturesA.ts and fixturesB.ts. Bill `bill-A`, binding `bnd-A1` rev 1, signer acmepower.example, verified verdicts, home zone America/New_York, now = email date T15:00Z.
- Each email was its own `decide` call. Proposals were applied with `applyChanges(state, p.changes, n)`, as decide.ts:121-127 and displace.test.ts:59-64 do. Provisional ids were renamed per step (att-s1.0.0 is attempt @0:0 of step 1).
- A displace plan was applied proposals first, then moves, after setting `state.host` to the new read (applyChanges needs the successor key in the read: state.ts:33-47).
- No src caller applies a displace plan. Only tests do.

## M01 · identifiers and shapes (observed and derived by grep)
| Identifier | Status |
|---|---|
| `displace` | displace.ts:49. Input `{cycles, allocations, attempts, watchRead, window{from,through}, today, now}`. Returns `{proposals: Omit<DecisionProposal,'inputs'>[], moves: {billId,from,to,changes}[]}`. HANDOFF.md:464 gives a different signature: no attempts, window or now; returns DecisionProposal[]. |
| `reallocate`, `move_cycle_state`, `suspend_allocation` | Change kinds only (types.ts:162-163, 199). Applied at state.ts:131-135 and 184-199. Producers: displace.ts:66, 67 and 79. |
| `cycleFacts` / `combineFacts` / `combineCycle` | combine.ts:280 / 95 / 267. Exported by index.ts. |
| `combinedOf` | combine.ts:385. Returns undefined when the key is not in the host read (386-388). Not exported by index.ts. |
| `occurrenceOfAttempt` | relate.ts:94-98. Not exported by index.ts. |
| `lastHeldAllocation` | Absent. The nearest is the local `lastHeld` Map at combine.ts:293-298. |
| `needsPlacing`, `withdrawnPayments` | Fields, not functions (combine.ts:37, 39; app/types.ts:100, 102). |
| `MOVED_FIELDS` | state.ts:27-30. Not exported. Holds 11 fields: statementDate, expected, minimumDue, settledAmount, closedBy, closedAsOf, balanceAssertion, closedRedacted, openRedacted, holdEndsAt, backupReminderAt. |
| `balanceAssertion` | CycleState field (records.ts:199) and Change kind `set_balance_assertion`. Read at combine.ts:358-360 (becomes `balanceAsOf`). |
| `replaces` | HostOccurrence.replaces? (host.ts:31), on the successor occurrence. No producer in src. Sole reader: displace.ts:59 (`find`, first match in read order). |
| `mergedAt` | records.ts:123-126. No Change kind and no engine code writes it. Only storeSuite.ts:1277 writes it. DD-27 and HANDOFF.md:483 assign it to S6. |

Allocation (records.ts:123-126) has id, billId, attemptId, occurrence, amountCents, and optional reversedAt, suspendedAt, mergedAt.

PaymentAttempt (records.ts:112-118):
- lifecycle values: scheduled, accepted, failed, cancelled, withdrawn.
- source values: scheduled, reported, recorded, assumed, manual.
- No engine code produces `withdrawn`, `withdrawnBy`, or the sources recorded, assumed or manual.

Mapping of the mission's attempt-state words:
- "live" is an allocation property, not an attempt state.
- "confirmed" is `Overlay.status`, or the scheduled to accepted upgrade via `attach_evidence.upgrade` (types.ts:141, state.ts:104-113).
- "returned" is a Claim kind. A verified return sets lifecycle `failed` (decide.ts:318-320).
- "ended" means failed or cancelled plus `endedOn`.
- "undone" means `withdrawn` with `withdrawnBy:'undo'`.

User's entry: `HostOccurrence.payments[]` is `{paymentId, amountCents, paidOn, intent: settled|partial}` (host.ts:22-27). `intent` is read only at combine.ts:114 and 250.

"Live" has five readings:
- none of the three marks: displace.ts:37, relate.ts:96.
- not reversed and not merged: combine.ts:303.
- not reversed and not merged, so a suspended allocation ranks live: combine.ts:296.
- not reversed only: decide.ts:325 and 841, owner.ts:395.

## M02 · replaced key with ended payments, moved to a successor (observed)
Probes: probe_m02a/b; results m02_1a.json and m02_1b.json.

### C18-1a
Values:
- Replaced key O1 = bill-A@2026-11-12. Successor S1 = bill-A@2026-11-13 (owed 10000, remaining 10000, replaces [O1]).
- Displace: today 2026-11-03, window 2026-10-01 to 2026-12-31. A cycle due before `today` is skipped (displace.ts:56), so O1's due date had to be on or after today.
- Emails: receipt $100 on 10-26; statement amount 0 (meaning statement_balance) on 10-28; return $100 on 11-02.

| Call | Rule / outcome | Changes |
|---|---|---|
| 1 receipt | R9.auto, auto, applied, owner `owner` at O1 | create_attempt (10000, 10-26, reported, accepted); allocate (O1, 10000). Effect payment_confirmed. |
| 2 statement | R7.statement, applied | apply_statement (statementDate 10-28, expected {0,'statement'}); update_binding (statementSeen true); set_closure (nothing_due, asOf 10-28) |
| 3 return | R6.failed.reopen, applied, owner existing_attempt | set_attempt_status (failed, endedOn 11-02); reverse_allocation (at 2026-11-02T15:00Z); clear_closure; set_balance_assertion (0, 10-28). Effect payment_reopened. |

Combined view of O1:

| State | owed | remaining | settled | basis | rows |
|---|---|---|---|---|---|
| initial | 10000 | 10000 | no | billtap | none |
| after receipt | 10000 | 0 | yes | billtap | att 10000 accepted |
| after statement | 0 | 0 | yes | closed | same |
| after return | 0 | 10000 | no | balance | att 10000 failed, endedOn 11-02 |

Displace plan:
- `proposals []`, and one move O1 to S1 with changes `[move_cycle_state]` only.
- No `reallocate`. The cycle has no live allocation (displace.ts:60 keeps live ones), and the reversed allocation is not in the plan.
- The reversed allocation stays on O1 (reversedAt unchanged) and the attempt stays failed.
- O1's cycle gains `displacedAt` and loses statementDate, expected and balanceAssertion. S1's cycle is created (revisions 0) and receives them.
- Successor S1 after the move: owed 0, **remaining 0, settled true**, basis balance, no email rows, expected {0}, balanceAsOf {0, 10-28}.
- `combinedOf(O1)` is undefined. `cycleFacts(O1)` still lists the failed row.
- Substitute view (combine with the old host occurrence): remaining 10000, basis billtap.

How S1's figures arise (combine.ts):
- The failed row stays keyed to O1, because rows are built from allocations naming the key (combine.ts:299-304).
- On S1 the balance branch runs (148-159). addBack counts failed rows on the cycle with `paidOn <= asOf < endedOn` (155-156); the list is empty, so addBack is 0 and remaining is 0.
- settled is `remaining === 0 && flagged === 0` (173). owed is `expected?.amountCents ?? host.owedCents` (171) = 0.
- On O1 before the move, the failed row (paid 10-26 <= asOf 10-28 < ended 11-02) added back 10000.

Variants:
- V2 (statement meaning `due`), V3 (confirmation number CONF-1 on receipt and return), V4 (kind unset): same result.
- V5 (varies, rangeIsWholeBill true): the receipt also writes `set_settled_amount`; `apply_statement` deletes it again (state.ts:142-151). Otherwise the same.
- V6 (varies, rangeIsWholeBill false) cannot meet "processed and applied".
  - The receipt gets R9.ask (in_range_off) with no changes.
  - The statement applies.
  - The return gets R6.failed.reconcile (link none) with no changes.
  - Views before and after the plan are closed, 0, settled. It is a labelled substitute.

Branch trace:
- Receipt: decide.ts:100 → owner.ts resolveReceived:386 → rules R9.auto:191 → autoChanges decide.ts:744-758.
- Statement: resolveStatement owner.ts:182 → R7.statement rules.ts:151 → statementChanges decide.ts:867-931.
- Return: resolveCorrection owner.ts:618 → R6.failed.reopen rules.ts:105 → correctionChanges decide.ts:314-335 → unclose 635-646.
- Displace: displace.ts:49 → 53-58 (holdsEmailState true via statementDate/balanceAssertion, 43-47) → successor 59 → here [] 60-61 → move 62-71.

Not tested: a successor that already has a stored CycleState.

### C18-1b
Values: O1 = bill-A@2026-11-05, successor bill-A@2026-11-06 (owed 10000, one entry pay-1 $40 on 10-20 intent settled, replaces [O1]). Receipt 10-17, return 10-19. today 2026-10-21. The host read then lists the entry on O1 (remaining 6000).
- Calls: receipt R9.auto, return R6.failed.reopen with `set_attempt_status` and `reverse_allocation` only. There is no unclose addition because closedBy is unset (decide.ts:636). The return is still "closed" because the receipt settled the cycle (decide.ts:416).
- O1 view before the move: remaining 6000, not settled, basis billtap, counted pay-1 4000. The failed row vetoes `stillSettles` (combine.ts:256).

| Variant (stored cycle of O1) | Plan | Successor remaining / settled |
|---|---|---|
| A literal (no email state) | empty (holdsEmailState false, displace.ts:43-47) | 0 / settled |
| B no CycleState record | empty | 0 / settled |
| E hold only (receipt already ended it) | empty | 0 / settled |
| C statementDate only | one move, move_cycle_state only | 0 / settled |
| D minimumDue only | same as C | 0 / settled |
| C with remaining 10000, not reconciled | as C | 0 / settled |
| C with reconciled true, remaining 6000 | as C | 6000 / not settled |
| C with reconciled true, remaining 10000 | as C | 10000 / not settled |

- In every variant there is no reallocate and no proposal. The reversed allocation stays on O1 and the attempt stays failed.
- Successor with reconciled false: owed 10000, counted pay-1.
  - The email row list is empty, so the loop at combine.ts:256 finds nothing and `stillSettles` is true (250-260). `billtapSide` returns 0 (261).
- With reconciled true, billtapSide is `min(owed, remaining + extra)` (241-247).
- Substitute view of O1 after: 6000, not settled.

Reach: observed (14 variants across 1a and 1b). Surprise: the successor view is settled although the return stands, even when the plan is empty.

## M03 · displace across allocation mixes (observed)
Probes: probe_m03 and probe_m03b; results m03_1c/1d/1e/order. Window 2026-09-15 to 2026-11-19, today 2026-10-22. Displaced key O1 = bill-A@2026-11-10. Its cycle holds expected {10000,'statement'}, holdEndsAt and backupReminderAt.

### C18-1c
Allocations on O1: al-L live (att-L), al-R reversed, al-S suspended (att-S accepted, 1500), al-M merged (linked to pay-9). Successor bill-A@2026-11-13 replaces O1.
- Plan: no proposals, one move with `reallocate al-L` to the successor, then `move_cycle_state`.
- al-R, al-S and al-M are not re-keyed. They stay on O1 with marks unchanged. No mark is written by the plan.
- O1's cycle gets displacedAt and its MOVED fields are deleted. The successor cycle gets expected and the hold fields.
- Successor view: remaining 6000, basis expected, counted pay-9 and att-L, and `needsPlacing [att-S 1500]`. The suspended allocation still names O1, which is not the successor key (combine.ts:368).
- V2 (cycle already has displacedAt): empty plan (displace.ts:58).
- V3 (all on one attempt) and V4 (merged with no linkedPaymentId): same plan and marks.

### C18-1d (S-64 case e)
- Literal (bare cycle, only a reversed allocation, no successor): `proposals []`, `moves []`. This matches test S-64 e at displace.test.ts:259-261. A listed successor gives the same.
- Substitute D3 (cycle also holds expected): one move with `from === to` carrying `end_hold` and `set_displaced` (displace.ts:97-103).
- Existing displace.test.ts: all passed. I did not record the exact count in my notes.

### C18-1e (S-62 shape)
att-1 6000 on al-1 and att-2 2000 on al-2, both live on O1. The read has OA = bill-A@2026-10-15 and OB = bill-A@2026-11-12.
- Result: two proposals (one per attempt, ordered by allocation id). Rule DD-09.displaced, outcome ask, result asked, reason cycle_changed.
- Each proposal has one `suspend_allocation`. The first (att-1) also carries `end_hold` and `set_displaced` (displace.ts:80-83).
- Each proposal has one displaced_payment card, actions pick and reject. The card's `occurrences` and `options` are the open occurrences in the read.
- Variants:
  - One attempt with two live allocations gives one picker, two suspends, amount 8000.
  - An absent attempt record gives verified false and no paidOn.
  - A scheduled-lifecycle attempt is also suspended, with verified false.
  - A settled occurrence in the read is excluded from options.
- Order: allocation array order changes nothing. The order of the read's occurrences sets the order of the card's `occurrences` and `options` (displace.ts:73, no sort).

## M04 · which cycle an attempt with several allocations is placed on (observed)
Probes: probe_m04 and probe_m04b. Cycles A = bill-A@2026-10-15 and B = bill-A@2026-11-12, both open. Attempt att-1: 10000, effectiveDate 10-28, confirmation number C1.
Events: E1 returned with C1 (11-04); E2 received with C1 (11-04); E3 returned with no number (11-04); E4 returned with no number (11-20).

Sites that pick an allocation:
1. relate.ts:94-98 `occurrenceOfAttempt`: first allocation with none of the three marks, array order. Else the last in the array.
2. combine.ts:293-298 `lastHeld`: rank is '￿' if not reversed and not merged (suspended counts as live). Otherwise `reversedAt ?? mergedAt`. The greater id wins ties.
3. combine.ts:299-328: ended and withdrawn payments give one row, on `lastHeld`, only if it is on the key and not suspended.
4. combine.ts:365-376: one needsPlacing row per suspended allocation.
5. decide.ts:324-326 and 839-842: reverse every non-reversed allocation. No pick.
6. displace.ts:60-61 and 75-81: all live allocations sorted by id, grouped by attempt.
7. owner.ts:395: placement test uses `reversedAt` only.
8. owner.ts:363-365 `withoutPayment`.
9. state.ts:63-70: lookup by id.
store/effects.ts:112 and kernel.ts:431 enumerate allocations and pick none.

### C18-2a: ended attempt, two reversed allocations
att-1 failed, endedOn 11-03. Allocation on A reversed 10-30; allocation on B reversed 11-03 (later).

| Array order | occurrenceOfAttempt | Failed row shows on | E1 / E2 / E3 | E4 |
|---|---|---|---|---|
| [A-alloc, B-alloc] | B | B | occurrence B (R6.already_ended; E2 is R9.ask receipt_after_return) | R6.already_ended at B |
| [B-alloc, A-alloc] | A | B | occurrence A | R6.open.alert at B, unlinked |

The E4 difference arises because the watch window computed from A ends 11-11, while from B it runs to 12-02 (owner.ts:645, relate.ts:106-116). Allocation id order made no difference.

### C18-2b: withdrawn attempt, L live on A (6000), S suspended on B (4000)
The records were written by hand. No Change creates a split payment or a `withdrawn` lifecycle. A split attempt partly displaced through the real `displace`, then withdrawn by hand, gave identical results.
- `occurrenceOfAttempt` is always A. The receipts W1 (with number) and W2 (without) get R9.ask and `another_payment_email` at A in all four combinations.
- If S's id is above L's, `lastHeld` is S (both rank '￿'; the greater id wins), S is skipped as suspended, and the withdrawn row appears on **no cycle**.
- If S's id is below L's, a withdrawn row of 6000 appears on A.
- Array order has no effect.

### C18-2c: a return reverses a live and a suspended allocation
- Before the return, A lists att-1 4000 as needsPlacing.
- The return is R6.open.alert at A. It carries `reverse_allocation` for both allocations. Both get the same reversedAt (11-03T15:00Z). S keeps suspendedAt.

| S id vs L id | Array order | occurrenceOfAttempt | Failed row on | E1-E3 occ | E4 |
|---|---|---|---|---|---|
| S above | [L,S] | B | neither cycle | B | R6.already_ended at B |
| S above | [S,L] | A | neither cycle | A | R6.open.alert at B |
| S below | [L,S] | B | A (6000) | B | R6.already_ended at B |
| S below | [S,L] | A | A (6000) | A | R6.open.alert at B |

Agreement: sites 1 and 2 disagree whenever array order and id order differ. Site 1 follows array position, and site 2 follows the greater id. Where the greater id is the suspended allocation, the failed payment appears on no cycle.

## M05 · needsPlacing after suspension, rescheduling and confirmation (observed)
Probes: probe_m05 and probe_m05b.

The `needsPlacing` rule (combine.ts:365-376):
- Candidates are allocations with `suspendedAt` set, same bill, `occurrence !== key`.
- The attempt must be accepted.
- One row per allocation, at the allocation's amount.
- `reversedAt` and `mergedAt` are not consulted. Other allocations of the attempt are not consulted.

C18-2d: no sequence named "seq2" exists in src, context or the design copies. Built as described, with one open cycle after the displacement. Cycles PREV = bill-A@2026-09-15 (settled) and CS2 = bill-A@2026-11-10. After the displacement the read has PREV and O3 = bill-A@2026-11-12.

| Step | Result |
|---|---|
| 1 scheduled notice, 11-08, $100 | R8.pending at CS2. create_attempt (scheduled), allocate, set_hold. |
| 2 displace | One DD-09.displaced proposal: suspend_allocation, end_hold, set_displaced. The card offers O3 only, verified false. The allocation gets suspendedAt. needsPlacing is empty (attempt not accepted, combine.ts:371). |
| 3 reschedule to 11-11 | R8.pending at O3. reschedule_attempt, reverse_allocation (old allocation gets reversedAt and keeps suspendedAt), allocate on O3, set_hold. |
| 4 receipt 11-11 | R9.same_payment. attach_evidence upgrade, attempt accepted. O3 remaining 0, settled. **O3 needsPlacing lists att 10000**, from the old reversed-and-suspended allocation, although a live allocation on O3 exists (combine.ts:368 has no reversedAt test). |

Variants:
- Two open cycles after the displacement:
  - Step 3 gives R8.notice with owner candidates. It emits `reschedule_attempt` and `reverse_allocation` only, with no `allocate`.
  - Step 4 gives R9.ask with a two_cycles card.
- Displaced then confirmed with no reschedule: the receipt gets R9.ask and an `another_payment_email` card at CS2. `matchAmount` defaults remaining to 0 because `combinedOf` is undefined (relate.ts:174), giving "above".

C18-2e: an accepted attempt (6000) with a suspended allocation on CS2, not placed.
- Every other open occurrence of bill-A lists the row (6000, paidOn 10-18, reported).
- Not listed: a settled occurrence, a canceled occurrence, CS2 itself, and bill-B.
- Two suspended allocations of one attempt give two rows with the same ref (4000 and 2000).
- Scheduled, failed and withdrawn attempts give no row.
Existing tests S-55 B, S-65 and S-62/S-64 pin this and passed.

## Cross-mission discoveries
1. A key's view is built from allocations that name that key. A lineage move re-keys live allocations only, so failed, linked and suspended rows stay on the replaced key (1a, 1b, 1c).
2. `holdsEmailState` ignores reversed allocations (displace.ts:43-47), so a key whose only email state is an ended payment is not planned (S-64 e).
3. "Live" has five definitions, and sites 1, 2 and 7 disagree on suspended allocations.
4. `needsPlacing` ignores `reversedAt`. One payment can appear as an accepted row and as a needsPlacing row on one occurrence (2d step 4).
5. Displace suspends scheduled-lifecycle allocations, while needsPlacing lists accepted ones only (1e variant).
6. Provisional ids (`@0:0`) repeat on every decide call (state.ts:7-9). Not exercised without renaming.
7. mergedAt, withdrawn and the sources recorded, assumed and manual have no engine producer.

Partial or cold missions: none. Not probed: a successor with an existing stored CycleState; two replaced keys or two successors for one key; provisional-id collision across calls; the scenarios under `items/`.
