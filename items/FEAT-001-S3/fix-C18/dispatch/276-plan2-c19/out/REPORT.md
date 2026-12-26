# REPORT: how a bill cycle's status and amount owed are derived, read and changed (dispatch 276-plan2-c19)

Revision read: `9a63d7dda8f396226254044be333b8acb185de43` at `/home/claude/ep-c12`. Run: `npm ci --ignore-scripts` and `npx jest` on a copy under `/tmp/c19-probe` (35 suites, 1432 tests passed), then probe test files in that copy that call `decide`, `applyChanges`, `combineFacts` and `displace`. Nothing outside the copy and this `out/` was written.

## How to read this

**Specified / built / available.** *S* = written in `context/specs/`. *B* = built and exercised in `src/`. **Available: nothing.** `context/CONTRACTS.md:1-7` says the foundation is built and nothing is available to a user until the owner's Phase 2; no app layer, SQLite store, `src/index.ts` or host adapter exists. Every finding below is therefore "not available"; only S and B are marked. Host behavior is specified or recorded only (the host repository is not mounted).

**Files** (under `src/`): CO `engine/combine.ts`, DE `engine/decide.ts`, OW `engine/owner.ts`, RE `engine/relate.ts`, RU `engine/rules.ts`, ST `engine/state.ts`, DI `engine/displace.ts`, CA `engine/canonical.ts`, RP `engine/replay.ts`, TY `engine/types.ts`, FA `engine/facts.ts`, RC `records/records.ts`, SC `records/schema.ts`, AT `app/types.ts`, HO `ports/host.ts`, KE `store/kernel.ts`, EF `store/effects.ts`. Tests are in `engine/__tests__/`: `combined`, `decideCombined`, `decideOutcomes`, `decideStatements`, `decideCorrections`, `decideOwners`, `displace`, `matching`, `rcN` = `reviewCycleN`. Specs: `00`..`07` are `context/specs/BillTap-Email-Payment-Detection/0N-*.md`.

**Probe base P0** (unless a line says otherwise): bill-A, monthly, fixed; cycles `bill-A@2026-10-04` ("Oct") and `@2026-11-04` ("Nov"), each owed 10000; host `reconciled:false`; binding `bnd-A1` verified signer, `autoLevel:auto`, `statementSeen:true`, not on probation; amounts from a locator. "paid" state = accepted email payment 10000 dated 09-28, confirmation C1, allocated to Oct. `rem` = `remainingCents`. Money is cents; dates are 2026. Fixture builders: `fixturesA.ts:40-268`.

**Reach words.** observed = literal run; enumerated = every site found by the stated search; derived = read from code, not run; excluded = searched, none; unresolved = stated.

---

## M01 (B, J). How status and amount are derived

### Contract (B)
- `combineFacts(host, facts): CombinedCycle` (CO:96-182) is pure. `cycleFacts(key, state): EmailCycleFacts` (CO:281-386) builds the facts from stored records. `combinedOf(key,state)` (CO:388-393) = both, `undefined` if the host read lists no such occurrence. `combineCycle(host, EmailDerived<EmailCycleView>)` (CO:268-271) is the exported reader; it has **no caller in `src/`**.
- `EmailCycleView` (AT:66-103) is declarations only; `EmailCycleFacts` (CO:15-42) is it minus `card`, `link`, `undoUntil`, `decisionRef`, `pendingUserPayment`. Nothing in `src/` constructs an `EmailCycleView`.

Order of precedence (first that applies gives `basis`):
1. `facts.closed` present → `owed 0, rem 0, settled true, notYetScheduled 0`; flags and balance ignored (CO:141-146). `closedRedacted` wins over `closedBy` (CO:364-365).
2. `balanceAsOf` → `rem = max(0, balance + addBack − Σ counted with paidOn > asOf)` (CO:150-161). addBack = host entries failed with `paidOn ≤ asOf < failedOn`, plus **unlinked** failed/cancelled email payments with `paidOn ≤ asOf < endedOn` (CO:153-158).
3. `expected` (stored `settledAmount` first, else `expected`, CO:353-360) → `rem = max(0, expected − Σ all counted)`, whatever their dates (CO:162-165).
4. else `billtap` → BillTap's side minus counted email payments BillTap does not hold (CO:166-169). Side (CO:236-266): `reconciled` → `min(owed, host.remaining + reductions)`; else 0 if any entry with intent `settled` still settles (CO:251-263), else `owed − Σ counted entries`.

`settled = rem == 0 && flagged.length == 0` (CO:175). `host.state` is not read by the arithmetic; it is read once, to add `needsPlacing` on `open` rows (CO:370).

### CombinedCycle fields (TY:307-322; all required)

| Field | Meaning / values | zero, absent, flagged, exceeded |
|---|---|---|
| `owedCents` | `facts.expected ?? host.owedCents` (CO:173); 0 when closed | **Not derived from the balance**: under `balance` basis rem can exceed owed (observed: `owed 0, rem 10000`) |
| `remainingCents` | floored at 0 | excess payment is not shown (two 6000 on 10000 → 0) |
| `settled` | boolean | flagged entry with rem 0 → `false`; closed → `true` even with a flagged entry |
| `countedPayments` | `{side:'billtap'|'email', id, amountCents, paidOn}` (CO:132-135) | listed in full when paid beyond owed, and when closed |
| `flaggedPayments` | entry IDs in `toCheck` (CO:136) | they count for nothing |
| `notYetScheduledCents` | `max(0, rem − scheduled)` | 0 when closed |
| `totalsCents` | Σ counted | 0 when `details_removed` (CO:144) |
| `basis` | `closed|balance|expected|billtap` | |

`EmailCycleFacts` optional members: `expected, balanceAsOf, closed, scheduled, needsPlacing, manualPayments, withdrawnPayments`; each is omitted rather than empty (CO:353-384). `emailPayments, overlays, toCheck, revision` are always present.

### Inputs by origin

| Origin | Read | Held by callers |
|---|---|---|
| This cycle's `CycleState` | settledAmount, expected, balanceAssertion, closedRedacted, closedBy, openRedacted, cycleRevision (CO:345-365) | engine state |
| This cycle's records | allocations on the key not suspended, attempts, overlays on the host row's payment IDs, `pending` recorded (CO:298-344, 381-384) | engine state |
| Other cycles | all of an attempt's allocations pick its one failed/cancelled/withdrawn row (CO:290-309); suspended allocations of the same bill → `needsPlacing` (CO:370-380) | engine state |
| Other bills | none (needsPlacing filters by bill) | |
| Host read | owedCents, remainingCents, reconciled, payments, state | supplied by caller |
| Clock | none | |

Row rules: `source:'scheduled'` attempts never become payment rows (CO:316); a live scheduled allocation feeds `scheduled` (CO:311-315); accepted rows exclude reversed and unlinked merged (CO:320).

### Payment vs a balance date (observed, `combineFacts`, owed 10000, balance 5000 @10-10)
paid 10-07 / 10-09 / **10-10** → rem 5000 (in the balance); 10-11 / 10-13 → 0. A payment that *ends*: paid 10-08, ended 10-09 or 10-10 → rem 5000; ended 10-11 → 10000; paid 10-10 ended 10-12 → 10000; paid 10-11 ended 10-12 → 5000; `endedOn null` → 5000. A failed entry under balance 0 without `failedOn` → 0, settled (no add-back).

### Pairing an email payment with a host entry (CO:184-234)
Linked accepted payments are held by their entry even if the read does not list it (**observed: linked to an unlisted entry → the email payment counts nothing, rem 10000**). Unlinked, accepted, non-`manual` ones pair with a counting entry without a changing overlay, equal amount, within 5 days, greedy by date then ID, never a `notLinkableTo` pair. 5 days → one payment; 6 → both counted. **Ended email payments never pair**: an ENDED email 10000 plus a host entry 10000 same date → the entry counts and settles; the same *linked* → the entry is failed with it (CO:98-103) and rem 10000; linked-failed to an unlisted entry under balance 0 → settled.

### Every other site deciding open / settled / closed / covered / paid / owes (enumerated: grep of `combinedOf|cycleFacts|emailHeldByBilltap|isOpen|isClosed|closedBy|state ===` over non-test `src/`)

| Site | Literal test | Agrees with `settled`? |
|---|---|---|
| `isOpen` RE:72-77 | host not `canceled` AND combined defined AND `!settled` | canceled → not open even with rem > 0 |
| `isClosed` DE:501-505 | `closedBy !== undefined` OR `settled` | **differs from isOpen for a canceled unpaid cycle (neither open nor closed → treated as open by corrections)** |
| `windowOpens` RE:88 | previous `settled && countedPayments>0` | yes |
| correction coverage DE:517-518 | `settled` after hypothetical changes | yes |
| `zeroStatementChanges` DE:1024 | hypothetical `remainingCents === 0` | ignores flags (D-014: a flagged payment alone does not stop a closure) |
| earlier-cycle loop DE:1092 | `combined.settled` | yes |
| past-due `contradicts` DE:540-555 | `past_due amount > Σ counted with paidOn > statementDate` | **independent arithmetic**: no balance, no add-back, no earlier payments |
| `stillSettles` CO:251-262 | entry intent `settled`, nothing earlier failed/withdrawn/displaced | billtap basis only |
| `statementClosure` DE:445-448, `balanceAsOf` DE:453-460 | closedBy `nothing_due|settled_per_statement` | `skipped` is closed but carries no date |
| `matchAmount` RE:239-261 | `combined.remainingCents ?? 0` | yes |
| `receiptCycle` OW:283-294 | not canceled, `holdsPayment`, window ≤ date ≤ due+5 | "paid" = holds a payment, not settled |
| displacement offer DI:83 | host `state === 'open'` | **host's word, not the combined view** |
| revision raise KE:481 | `cycle.closedBy === undefined` = "open" | **a payment-settled cycle counts as open** |

Specs vs code: 07:377 says owed is `owedCents − adjustmentCents`; the port has no `adjustmentCents` and uses `reconciled`/`intent` instead (HO:6-32), a ruled departure (`04_DECISIONS.md` DD-38). 07:368 requires one combined answer for every surface (S); only the engine calls it (B).

**Tests.** `combined.test.ts`: S-40 (:37-85, 2000 → 1000 → 1000 → 0), S-41 (:86-133), S-42 (:134-179, payment on the statement date is in the balance), S-44/45 (:223-278, flagged → $50/$100 due), S-46 (:279-309), S-47 (:310, $60 `settled` intent → 0), S-48 (:324, not-yet-scheduled), S-49 (:349, reconciled), S-50 (:388-414 A: `{owed 10000, rem 10000, settled false, basis billtap}`), S-51 (:415-454: A rem 4000, B 0, C 3000, D 0 floored, E closed 0), S-52..S-57 (:455-699, settle table), S-58 (:700-780, 5-day pair, 6-day no pair), S-59 (:781-820), S-65 (:823-905), S-66 (:906-1016, items 3-4 and 11). `rc18` S-76 (:2278-2288) pins closure with a flagged entry `[rem 0, totals 0, settled true]`. **No test found** that asserts `rem > owed`, or the canceled-cycle difference between `isOpen` and `isClosed` (grep `owedCents).toBe(0)`, `remainingCents: [1-9]` beside `owedCents: 0`: none).

Reach: contract and table enumerated; date and pairing figures observed. Unresolved: host figures (not built).
Coverage: read CO whole, AT, TY, HO, RE:60-300, DE:209-600, 740-1185, ST, DI, EF, KE:415-540; greps above; `combined.test.ts` titles and S-50/51 bodies.

---

## M02 (A, J). Readers inside the engine and app

No app reader is built. Readers were enumerated by grepping every caller of `combinedOf, cycleFacts, emailHeldByBilltap, isOpen, isClosed, cycleOf, balanceAsOf, windowOpens, homeCycle, newPaymentCycle, assignReceipt, receiptCycle, pastDueCycle, entryEnded` in OW, DE, RE, DI.

### Readers and their rules (B)
- **Receipt placement** OW:457-607: known confirmation number (OW:510-522) → same-payment tie (OW:527-540) → reported failure (OW:546-557) → host entry of equal amount within 5 days (OW:565-592) → `assignReceipt` OW:616-629: open cycles with window opened (1 → it; several → ask `two_cycles`), else `receiptCycle`, else oldest open as **early**, else latest non-canceled opened window.
- **Scheduled** OW:631-687: ended/known attempt or equal entry → `same_payment`; else `newPaymentCycle` (OW:329-338: open only; **returns null when no cycle is open**).
- **Correction** OW:696-781: all non-withdrawn attempts by number, else amount within watch; else entries; else a payment in the same email; else `homeCycle` (OW:320-326, no canceled or closed filter).
- **Statement / past due** OW:250-257: first occurrence due ≥ claim date, no state filter; past due falls back to the latest earlier one; past due then concerns the latest occurrence due **before** its date (OW:271-275).
- **Windows** RE:80-95: stored `statementDate`, else provisional (D−21 / 70%), pushed past the previous cycle's last payment when that is settled.
- **Picker offers/order**: `two_cycles` sorted keys (DE:917-925); `two_bills` options per bill then keys (DE:808-827); `several` correction options (DE:654-656); displaced picker: host `open` keys sorted (DI:83-84).
- **Partial wording** DE:952-971: `below` → `card_below_balance` if card bill with `minimumDue ≤ paid`, else `partial`; `in_range_off|no_basis` → `ask/whole_bill_prefilled`; `out_of_range`; default `ask`/`ask_unverified`.
- **Earlier cycles** DE:1078-1113 (only for a template $0.00 past due, fresh stamp): skip canceled and due ≥ statement date; settled → maybe store dated $0 assertion (not for `statement_balance` target, closed, redacted, no counted payment); older than balance → nothing; `statement_balance` or undated → `earlier_open` card `[i_paid, not_yet, skip]`; else `zeroStatementChanges` with `settled_per_statement`.
- **Past due** DE:532-556 facts; rules RU:118-146; changes DE:1117-1135.
- **Correction outcome** DE:507-530 facts, RU:92-145, changes DE:1137-1145.
- **Coverage by another payment** DE:514-519 (recompute without the failed one).
- **Displacement** DI:45-49 `holdsEmailState`, DI:51-116.

**State seen.** Each claim is decided against the state left by earlier claims of the same email (DE:173-197, `applyChanges` after each). Within one claim all facts are read *before* its own changes, except the two hypotheticals (DE:517, DE:1023).

### Reader × cycle state (observed, P0, decided 10-16; claim on Oct)
Claims: rcp = receipt 10000 10-03 new number; sch = notice 10000 10-03; pd = past due 10000 statement 10-10; fc = failed 10000 10-03 citing C1 (or no known payment); cr = credit 10000 10-03; s0/s1 = statement $0 / $100 dated 10-02.

| Cycle state | rcp | sch | pd | fc | cr | s0 | s1 |
|---|---|---|---|---|---|---|---|
| open | R9.auto | R8.pending: create, allocate, set_hold | R6.open.alert: assert 10000; `payment_failed` high | alert (no payment to change) | ignore | close nothing_due | sets expected |
| paid by payment | ask `another_payment_email` (same number → R9.same_payment) | R8.notice on Nov | R6.past_due.reopen: card, high → rem 10000 | reopen → rem 10000 | ask `refund_matches` | close nothing_due | expected; stays settled |
| partly (4000) | ask another_payment | notice on Oct | alert → rem 10000 | alert → rem 10000 | ignore | close (owed 0, payment kept) | rem 6000 |
| beyond (15000) | ask | R8.notice on Nov | reopen → rem 10000 | reopen | ignore (10000 credit) | close | expected; stays settled |
| settled by balance 0 @10-01 | early ask on **Nov** | notice on Nov | reopen → rem 10000 | **R6.failed.reconcile** card (unknown number) | ignore | re-assert 0 @10-02 + close | assert 10000 → rem 10000 |
| closed nothing_due @10-01 (paid) | ask | R8.same_payment (evidence attached) | reopen, **owed 0 rem 10000** | reopen, owed 0 rem 10000 | ask | closure re-dated 10-02 | clear + assert → rem 10000 |
| closed settled_per_statement @10-06 | ask | R8.same_payment | reopen rem 10000 | `correct` medium, stays closed | ask | statement date only | statement date only |
| closed skipped | early ask on Nov | notice on Nov | **reopens** (clear_closure) rem 10000 | failed: R6.failed.reconcile; cancelled: not_contradicted | ignore | **closure overwritten `nothing_due`** | stores expected; stays skipped |
| closed details_removed | early ask on Nov | notice on Nov | **reopen card + `payment_reopened` high, view stays settled/details_removed** | failed: reconcile; cancelled ignored | ignore | writes nothing_due | stores expected; stays redacted |
| host canceled, unpaid | early ask on Nov | notice on Nov | **alert on the canceled cycle, asserts balance** | **alert high on canceled cycle** | ignore | **closes canceled cycle** | applies to it |
| flagged entry (openRedacted) | R9.user_payment: overlay confirmed, **stays flagged**, rem 10000 | R8.same_payment ignore | alert (assert 10000) | overlay failed, alert | ask | **closes nothing_due, settled, still flagged** | expected |
| no amount (varies, owed 0, no payment) | ask `[record,reject]` | **R8.no_owner ignore** (no open cycle) | **reopen** high → owed 0 rem 10000 | R6.failed.reconcile | ignore | close nothing_due | expected → rem 10000 |

Other observed: deferred/uncertain cycle receipt → ask (DE:343-347); past due dated only by a due date on a balance-settled or paid cycle → `R6.past_due.date_unknown` reconcile, on a flagged cycle → alert; receipt without amount → ask `[record, whole_bill, record_partial, reject]`.

S vs B: 03:145-151 (old open cycles) and 03:104-114 match the listed rules; 03:142 "early payment never reaches Auto" matches. Tests: `decideStatements` S-12 (:26-60), S-14 (:88-148), S-15 (:151-200, card actions `i_paid,not_yet,skip`), S-28 (:243-274), S-32 (:275); `decideOutcomes` S-03 (:159-244 partial/minimum), S-04 (:245 two cycles); `matching` S-60/S-61; `rc1`:156-170 (past due reopens a skipped cycle, rem 10000); `rc3`:68 (no receipt on a canceled cycle), :92 (cancel keeps skip); `rc14`:119, `rc15`:52 (past due reopens settled one-time cycle); `displace` S-62..S-64. **No test found** for a past due, failure or statement landing on a canceled or `closedRedacted` cycle (grep `canceled.*(alert|past_due|failed)`, `details_removed.*reopen`: none; `rc18`:2211 and :2371 cover canceled/redacted only as *excluded earlier* cycles).

Reach: reader list enumerated; table cells observed.

---

## M03 (A, B, E). Reminders, holds, backup times

**Nothing that schedules, shows, moves or releases a reminder is built.** Search: `settlement|backup|noon|holdEndsAt|backupReminderAt|set_hold|end_hold|reminder` over non-test `src/` finds only types, the rules table, `applyChanges`, `displace`, records and one store-suite fixture. `reminderPlans`, `ReminderPlan`, `AttentionItem` are declarations (AT:112-123, 191).

### What the engine hands over (B) and its consumer

| Value | Produced | Consumer |
|---|---|---|
| `set_hold{occurrence, attempt, scheduledOn}` | DE:995, DE:1008 when outcome `pending` (R8.pending RU:158-161) | **`applyChanges` discards it** (ST:172-174). No writer of `holdEndsAt`/`backupReminderAt` exists anywhere |
| `end_hold{occurrence}` | DE:565-568 (only if the cycle already has a hold instant); DE:874, 896, 992, 1020, 1025, 1125, 1141; DI:92, 112 | ST:175-182 deletes both instants. Since nothing writes them, engine-created state never yields `end_hold` |
| `scheduled{amountCents,on}` | CO:311-315, 366 | `notYetScheduledCents` only (CO:178) |
| Decision `result:'held'` | RU:239 | none |
| effects `payment_failed/reopened/…`, cards with `priority` | DE | none |
| `holdEndsAt` change raises bill and cycle revision | EF:124-128; `testing/storeSuite.ts:1303-1305` | card staleness (not built) |

### Lifecycle (S; component and build status)

| Trigger | Before → after | Component (S) | Spec | Code |
|---|---|---|---|---|
| verified scheduled passes hold rule | normal → held; notification moves to noon after hold end | engine decides; app/reminder engine replaces | 03:77-85, 212; 07:423-430 | decision built; instants and notification **not built** |
| settlement / one-time hold end (3rd / 1st banking day after S) | held → released | run scheduler (S4) | 03:84, 99, 175 | not built (`bankingCalendar` exists in `core/`, used for same-payment window RE:171) |
| backup time, no evidence | backup Ask "Did your autopay clear?" | S4 | 03:100-101 | rules `RA.assumed`, `RA.backup_ask` RU:204-209 exist; **no code constructs a `settlement_end` trigger** (DE:274, 281, 289 are all `'claim'`), so unreachable |
| cycle closes (any route) | hold ends; receipt at original time | engine + app | 03:73, 213; 05 MN-25 | only where `endHold` is proposed |
| reopen / alert | hold ends; reminder returns | engine + app | 03:66-67, 214 | `end_hold` built (DE:1125, 1141) |
| undo | reminder back | app `act` | 03:167-169 | not built |
| past reminder, status later changes | delivery applies newest saved revision | app | 03:229 | not built |

### Existing hold when the cycle settles, unsettles or changes amount (observed/derived)
- Statement raising the amount to 20000 while held → **no `end_hold`** (statement changes push none unless amount 0 or zero past due, DE:1075-1113).
- A user-entry confirmation (`R9.user_payment`) that settles the cycle during a hold → **no `end_hold`** (DE:879-885); `holdEndsAt` stays on the settled cycle. S says closing by any route ends holds (03:73, MN-25 05:462).
- A payment entered in BillTap, a skip, or time passing: no engine path runs at all.
- `rc18`:2290-2295 pins "existing hold ends exactly when remaining is zero" for a $0 statement; `rc5`:23-37 (cancellation ends hold), `decideCorrections` S-08 :57-74, `rc12`:71.

Evidence/trust per step (S=B for the decision): hold needs verified, accepted signer, one owner, not uncertain, plain-text agreement, amount equal/in range, current, label or fresh template (RU:158-161; RE:272-290). Tests: `decideOwners`:88-100, `decideCombined` S-68 :158-167, `rc3`:33-45, `rc7`:118-130.

Reach: enumerated. Unresolved: everything after the engine (not built).

---

## M04 (A, B). Consumers outside the engine

Search: `combineCycle|EmailCycleView|CombinedCycle|combineFacts|cycleFacts|combinedOf` over non-test `src/`: only `engine/{combine,relate,decide,owner,index,types}.ts` and `app/types.ts` (the declaration of `cycleViews`, AT:189). **No consumer of either view is built outside the engine.** `engine/index.ts` exports `combineCycle, combineFacts, cycleFacts, emailHeldByBilltap, withinDays` (index.ts:21-22) and types. `totalsCents` and `notYetScheduledCents` are read by nothing in `src/`.

| Consumer | Field(s) it takes per spec | Current vs stored; refresh | Sums; zero/partial/flagged/over | Status |
|---|---|---|---|---|
| bill list/sheet/history (`readCombinedBills`) | whole view over mapped bills | recomputed on read, applied last (07:370); `onChange` → `BILL_EMAIL_STATE_CHANGED` (07:412); screens read on mount (07:415) | flagged "Check this payment"; failed stay in history (07:374-376) | specified |
| payment history/calendar | accepted payments with provenance | combined view (03:239) | closed with no payment adds nothing (07:381) | specified |
| paycheck view, month budget | remaining, scheduled stays planned | 07:385; 03:240 | scheduled counts only when this cycle alone owns it (07:380) | specified |
| goals, Insights, Analysis, forecasts, Monitoring | paid history with provenance | saved results go to derived store (07:389, 408) | totals use counted only (07:381) | specified |
| debt balances/payoff | bill's email payments replayed into debt | pure replay, nothing written (07:395); counted only if after debt `balanceAsOf` (07:397; 03:111) | | specified; `HostBill.debt` declared (HO:47-54), read by no code |
| reminder capture and `reminderPlans` | settled state; plan per cycle | 07:385, 417-443 | | declarations only |
| notifications for cards | card amount/date/priority | 07:429 | | not built |
| activity/monitoring events | event kind, priority, bill, occurrence (no amount) (AT:131-139) | outbox | | effects built in proposals; no delivery |
| BillTap writers | **must never read it** (07:387), canary 07:406 | | | specified; `EmailDerived` brand built (`core/emailDerived.ts`) |

Two consumers showing one cycle: 07:366-381 requires one computation (DD-06); built as one function, consumers not built. Stored copies vs current: 07:389, 408 only.
Tests: S-40 "combineCycle is pure" (`combined`:78). None exercises a consumer.
Reach: consumers in `src/` excluded (none); spec list enumerated from 07:366-443 and 03:235-243.

---

## M05 (D, G). Everything that can change status or amount

### Writers of engine state (B, enumerated from `applyChanges` ST:50-227; emitters in DE, DI)
Closure: set by `zeroStatementChanges` DE:1016-1030 from (a) own statement $0 → `nothing_due` (DE:1075-1077), (b) template $0 past due → `settled_per_statement` on earlier cycles (DE:1110-1112); stored with `closedAsOf` (absent if the statement has no readable date). Lifted by: positive statement only if `nothing_due` and not same figure (DE:1067-1069); a zero statement that does not cover (older statement closure only, DE:1027-1029); past-due reopen, **any** closedBy including `skipped` (DE:1124); correction reopen `unclose` (DE:761-771, 1140); coverage hypothetical (never stored). `closedBy:'skipped'`, `closedRedacted`, `openRedacted`, `mergedAt`, lifecycle `withdrawn`, `pending` rows, `holdEndsAt`: **no writer built** (grep).
Balance assertion: own statement (lift or replace, DE:1066-1072), zero (DE:1021-1029), earlier paid cycle (DE:1095-1098), past due (DE:1123), `unclose` (DE:767-768). Never cleared, only overwritten.
Expected/minimum/statementDate: `apply_statement` (DE:1039-1058; deletes settledAmount ST:149). settledAmount: `variableSettlement` DE:842-852. Payments: create/reschedule/attach/set status/allocate/reverse (DE:854-1010, 402-422). Overlay: DE:881, 416-419, 426-429. Re-keying: DI.

### Date tests of a claim against the balance date
`balanceRestsOn` = latest of statementDate, assertion date, statement-closure date (DE:468-474). Statement: stale if `date < restsOn` or undated (DE:480-483); older window not applied if `date < stored statementDate` (DE:1047-1058). Past due: older → contradicts nothing (DE:544). Return: `dateKnown=false` if date is a *sent* date later than `asOf`, or the closure is undated (DE:521-523); then reconcile (RU:98-102). Add-back strict `>` (CO:155, 158).

### Operation × starting cycle (observed)
Start states: (1) paid, no statement; (2) paid + closed by own $0 @10-01; (3) paid + closed `settled_per_statement` @10-06; (4) paid 15000; (5) partly paid 4000; (6) host entry 10000 09-28 only. Cells are remaining before → after, for Oct.

| Operation | (1) | (2) | (3) | (4) | (5) | (6) |
|---|---|---|---|---|---|---|
| own statement $100 10-02 | 0→0 (expected stored) | 0→10000 (lifted) | 0→0 | 0→0 | 6000→6000 | 0→0 |
| own statement $0 10-02 | 0→0 closed | re-dated | date only | closed | 6000→0 closed | 0→0 closed |
| past due $100 10-10 | 0→10000 | 0→10000 (owed 0) | 0→10000 | 0→10000 | 6000→10000 | reopen |
| return/cancel 10-03 of the payment | 0→10000 | 0→10000 | stays 0 (`correct`) | 0→10000 | →10000 | entry overlay failed, →10000 |
| receipt | ask | ask | ask | ask | ask | same amount → overlay confirmed |
| notice | placed on Nov | ignore, evidence attached | ignore, evidence attached | placed on Nov | allocated on Oct, rem 6000 | ignore |
| credit 10000 | ask, no write | ask | ask | ignore | ignore | ask |

Another bill / no owner: see M08. Later cycle's statement (dated after Oct's due date) is owned by Nov and writes Oct only through the zero-past-due loop (observed P0 with template: `apply_statement` on Nov, assert 0 on a settled 09-04, `set_closure settled_per_statement` on Oct).

### App and host operations (app actions not built; figures from `combineFacts`, derived/observed)
- Add/edit/delete host entry: changes the figure at once under `billtap` and `expected`; under `balance`, only entries dated **after** asOf change it; under a closure nothing changes it (observed with entry dated 09-28 / 10-05 against none, expected100, balance100@10-01, nothing_due, settled_per_statement, skipped, redacted: deleting the only payment of any closed cycle leaves `owed 0, settled`).
- An overlay whose payment ID the read no longer lists is ignored (CO:333-335).
- Undo/remove (`withdrawn` rows are read, CO:308-310; no writer). Mark unpaid / skip / restore / answer / dismiss: no built code; `restore` of a skip has no Change except `clear_closure`.
- Defer: `deferred:true` makes receipts ask (DE:343-347) and moves `dueDate`. Replace: M10. Redaction: no writer; reading only.
- Source email removed: no engine path (07:472 specifies Delete email data).
- **Time alone changes no status** (no time-driven writer; only `displace` takes `today`, DI:60). It changes placement through windows and watch ends.

### Writes outside the claim's own cycle (enumerated)
earlier-cycle loop (DE:1087-1112); `reschedule` reverses allocations on the old cycle and ends its hold (DE:982-996); correction reverses every live allocation of the attempt wherever it is (DE:412-414); `reallocate` + `move_cycle_state` (DI:75-78); `suspend_allocation` (DI:90); past due writes the previous cycle (DE:307-311); `update_binding.statementSeen` (changes how other cycles match, RE:256).

### Order dependence (both orders observed; start: paid)
- own $0 @10-01 then return dated 10-05: reopen, assert 0 → rem 10000. Reverse order: rem 10000. Agree (D-014). Return dated 09-30: both closed rem 0.
- **own $0 (10-01) then return *sent* 10-05: reconcile, stays closed, rem 0. Return first then $0: rem 10000.** Pinned `rc18`:2307-2314.
- own $40 vs sent return: both rem 4000.
- undated(due) $0 vs return 10-05: statement first → reconcile, rem 0 (payment kept); return first → reopen, then closes `nothing_due`, rem 0 (payment reversed).
- **Two statements dated the same day, $100 and $40: the last read wins** (rem 4000 or 10000). **$100 then $0 → closed nothing_due; $0 then $100 → owes 10000.** **Two due-only statements $0 vs $40: last read wins.** $100@09-25 vs $40@10-01, due-only vs dated: same result both orders. S says arrival order never decides what happened to the money (03:21). No test found delivering two same-date, different-amount own statements in both orders (`rc18`:2176 `B-equal-conflict` covers an earlier cycle's stored basis only).
- One email with receipt 10-03 + past due 10-10: past due decided first (KIND order), receipt then counted but dated before the balance → rem 10000.
- Credit vs return: M08. Pinned order dependences also at `rc18`:3452-3495 ("present behavior … the reading order decides").

Tests for pins: `rc14`:42-59 (newer amount lifts nothing-due either order, `{settled:false, remainingCents:5000}`), `rc16`:54-90, `rc17`:48-58, `rc18`:2264-2305, `decideCorrections` S-07/S-10/S-17/S-21/S-25.
Reach: writers enumerated; cells observed. Unresolved: app actions (not built).

---

## M06 (A, D, G). What follows a status change

**Built:** a proposal carries `changes`, `effects`, `cards` (TY:287-305). **Not built:** storing a card from a `CardSpec`, tokens, stale marking, answering, notifications, delivery. The `Card` record has `state open|answered|stale`, `decisionRevision`, `cycleRevisions`, `hostFingerprints` (RC:153-158) and **no amount, date, priority, verified, payments, attempts or options fields**; `CardSpec` has those (TY:228-244). The store runs a caller-supplied `finalize` (KE:519-523); only a no-op is used in tests.

**Card identity and staleness (S):** one current decision per claim, superseded cards change nothing (03:231); one `CardToken`, repeat → `already_applied`, outdated → `stale` with current card (07:252; AT:60-64); 05:531. DD-23 (`04_DECISIONS.md`): stale exactly when a stamped `cycleRevision` or binding revision moved; finalizer marks only, replacement needs a new decision (DD-26 clarification). "Same question" identity in code: **none**. Observed: a receipt with Sep and Oct both open raises a `two_cycles` card each time it is decided; a repeated credit raises `refund_matches` again. Cards per decision: at most one, except a statement (one `earlier_open` per earlier cycle).

**Card actions** (RC:33-38; AT:20-41; meanings 07:257-281). No action has a built handler, validator or write; `CardAction` values (`amountCents`, `paidOn`, `paidInFull`, `occurrence`, `payment`) have **no validation**. `still_paid` / `not_paid` are offered only by `refund_matches` (DE:913-916); `not_yet` only by `earlier_open` (DE:1105-1109). Spec effect: still_paid keeps, not_paid reopens "as the user's decision" (01:138, 05:236, 07:235-236). `i_paid` is the only action that writes to BillTap (07:254); `i_paid.paidInFull` is in AT:33 and not in 07:229. Later statement/notice behavior after an answer: unspecified in code (no stored answer is read by the engine; `userAssertion`/`resolved_by_user` are record fields with no reader, RC:151).

**Kinds produced** (16 of 24): ask, early_payment, receipt_after_return, two_cycles, two_bills, partial, card_below_balance, receipt_differs, another_payment_email, earlier_open, failure_unverified, which_payment_failed, past_due_after_payments, refund_matches, displaced_payment, payment_row. **Never produced:** autopay_unconfirmed, re_ask, reopened_after_delete, offer_assume_autopay, offer_usual_range, catch_up_row, passive_receipt, payment_refused.

### Outcome → events (DE; priorities per 03:247-258)

| Transition / rule | Event | Priority | Card |
|---|---|---|---|
| R9.auto (DE:897-901) | payment_confirmed | silent | payment_row `[undo,remove]` low |
| R9.same_payment, R9.user_payment (DE:876, 884) | payment_confirmed | silent | none |
| pending / notice (DE:1011; several DE:804) | payment_scheduled | silent | none |
| alert, past due (DE:1133) / correction (1142-1144) | payment_failed | high | none |
| reopen, past due (DE:1131) | payment_reopened | high | past_due_after_payments high |
| reopen, correction (DE:1142-1144) | payment_reopened | high | none |
| correct | payment_corrected | medium | none |
| reconcile (DE:736-741, 834) | payment_needs_review | medium | which_payment_failed medium |
| review (DE:744-749) | payment_needs_review | medium | failure_unverified `[didnt_go_through,did_pay]`, unverified |
| ask (askCard DE:904-972) | none | — | medium |
| statement (closes or reopens) | **none** | — | earlier_open only when asking |
| displacement (DI) | **none** | — | displaced_payment medium |
| ignore | none | — | none |

Rules select by claim kind: past-due vs correction branch `unit.kind` (DE:732). Not raised anywhere: payment_missing_after_due, amount_changed, binding_broken, payment_assumed (MONITORING_KINDS RC:42-45). No suppression or de-duplication in code: a second past-due past the same cycle is re-judged; a repeated failure of an ended payment is `R6.already_ended` ignore (`rc1`:143-154, `rc8`:31, `rc10`:26).
**Note:** a statement that closes or lifts a closure, or a $0/positive statement that changes status, raises no event and no card.

**Re-looking at earlier placements:** nothing placed under an earlier status is revisited, except (a) within one email, later claims see earlier changes (DE:185) and (b) `reschedule_attempt` re-places a notice. DD-26 `reevaluate` is not built. Observed: after a past due reopens a cycle, a notice placed on Nov stays on Nov. **App-originated changes** (entry, skip, mark): responsible component is the app's `reevaluate` on `BILL_PAYMENT_STATUS_CHANGED` (07:414, S); not built.
Tests: `decideOutcomes` S-39 :751-757 (ask, no changes/effects), `decideCorrections` (events), `decideStatements` S-15 :177-200.
Reach: emissions enumerated (all `monitoring(` and `cards.push` in DE, DI).

---

## M07 (H, I). Applying, storing and replaying changes beyond the claim's cycle

### Change kinds (TY:111-212; writer ST)

| Kind | Identity named | Can target another cycle/bill/no host row | ST |
|---|---|---|---|
| create_attempt | local, billId | — | 86-97 |
| reschedule/attach_evidence/set_attempt_status | attempt ref | any cycle's payment; unknown ID = silent no-op (58-65) | 98-123 |
| allocate | local, billId, attempt, occurrence | any key | 124-129 |
| reverse/suspend/reallocate | allocationId | other cycles; unknown = no-op | 130-138 |
| set_settled_amount, apply_statement, set_balance_assertion, set_closure, clear_closure | occurrence | earlier cycles; **throws `no occurrence … in the host read` if neither stored state nor host row** (34-47) | 139-171 |
| set_hold | occurrence, attempt | no-op | 172-174 |
| end_hold | occurrence | only if instants exist | 175-182 |
| set_displaced | occurrence | stored-only key | 183-185 |
| move_cycle_state | from, to | two cycles; no `from` state → no-op | 186-201 |
| put_overlay | local, billId, paymentId | entry on any cycle | 202-220 |
| update_binding | bindingId | affects all cycles of the bill | 221-223 |

Every `applyChanges` output is canonically sorted (ST:51, 227). It does not validate amounts or dates.

### Ordered phases of `decide` (DE:168-204)
refuse malformed (two claims of one kind in one interpretation; repeated event index, DE:130-165) → canonical order → resolve all owners once to order units (kind rank, event index, date, kind, JSON; DE:101-111) → for each, resolve the event's owner against the state at its first turn (cached as `selectionState`) → `decideUnit` against current state → `applyChanges` → units gained late run last. Later units see earlier changes; legal order is this one only.

### Store (B) vs proposals
**No code maps a `DecisionProposal` to store records** (the only `transact` is KE:182; no non-test caller). So a decision changing two cycles can be traced through `applyChanges` and replay, not through the store. S: one transaction holding decision, payment/overlay, allocations, cycle state, events, pending, processed mark (07:345-362; 03:226-229). Store guarantees built: identities first — same ID with another digest → `email_changed ['identity']`, all present → `already_applied`, partial → throws (KE:199-210); then bill `emailRevision`, account generation, stamp, directory (KE:212-235); removal of a named cycle refused (KE:427-438); identical writes dropped; bill, occurrence, attempt revisions raised once each (KE:476-512; table EF:74-160). One queue (KE:110-187). Consistency needed but **not checked by the store**: allocation↔occurrence, card stamps, decision owner↔changes. `Overlay` raises its bill but not its occurrence (EF:119-123; CONTRACTS.md notes S6 adds it). Interruption: `fn` throwing commits nothing (`storeSuite` S-12 :765); concurrent writer → `email_changed` (S-14 :903); rerun limit 12 (07:358, not built). Repeated processing: decision identity (S-09 :602, S-10 :642) and `copyOf` → `R1.copy` (RU:54; caller decides what is a copy). `contentDigest` is computed by no engine code.

### Traced two-cycle decision (observed)
Template statement dated 10-15, $100, past due $0 (digest d1), Sep 04 settled by payment, Oct 04 open: changes `apply_statement(Nov)`, `set_balance_assertion(Sep,0)`, `set_closure(Oct, settled_per_statement, asOf 10-15)`. `replayProposal` returned identical changes and cards. Applying the changes twice gave identical state. The same statement decided again on the result → only `apply_statement`.

### What is kept and compared
`contextOf` (DE:1148-1177): eventIndex, eventKey, kind, focal interpretations, claimKind, observation {id, location, setAside (boolean), sentAt}, other events sharing a binding of the focal bills, copyOf, freshness, calendar, homeZone, now, **the whole supplied `EngineState`** (all bills; host rows keep every property, CA:74-96) and `selectionState` if different. Verdict is stored separately; `setAsideReason` text and `reportedFailures` provenance beyond the state are not otherwise kept. So replay sees the same other cycles.
`decodeDecisionInputs` (RP:74-87): exact keys of envelope and context; facts checked against domains (FA:179-197); state checked only for arrays. `replay` returns **only** `{outcome, ruleId, facts}` (RP:25-28): changes, cards, effects, occurrence are not compared. `replayProposal` throws on version ≠ 2 or if exactly one unit cannot be rebuilt (RP:33, 57).
Displaced/superseded/redacted source events: **no built code revisits changes already applied to another cycle** (excluded: no reader of `evidenceIds` or decision supersession in engine). S: corrections only through new claims; undo (03:167-169); delete (07:472).
Tests: `rc18` C18-3h :570, C18-3j :604, C18-11f :1366-1397, C18-8 :737-776; S-01 (`codec`:199-290). S says replay gives outcome and rule ID (05:87) — matches.
Reach: enumerated; store trace **unresolved** (writer not built).

---

## M08 (A, D, J). Credits, refunds, unowned claims

**Route** (B): `resolveCredit` OW:784-821 → accepted attempts with the same confirmation number (no amount, date or watch test), else equal amount with `effectiveDate ≤ claim ≤ watchEnds`; else host entries (amount as corrected, `paidOn ≤ claim ≤ watchEndsFor`); several entries named together; else `homeCycle` with nothing matched. `matchesPayment` = any attempt or entry (DE:303). `R4.credit.ask` = credit ∧ verified accepted signer ∧ matchesPayment ∧ owner `one` (RU:70-73); else `R4.credit.ignore` (RU:74). The ask writes **no changes, no effects**; card `refund_matches [still_paid, not_paid]` medium (DE:913-916).

**Where the credit's amount, date and number live afterwards:** only in the decision `inputs` (and specified `Claim` records, RC:100-111). No cycle, attempt or overlay field takes them; no later statement, notice, return, receipt or derived amount reads them (excluded: grep `credit` in DE, OW, CO, RE finds only the resolve, facts, claim-amount and card code). No answer handler exists.

| Claim | No bill/occurrence | Two bills same sender (observed) | Stored traces |
|---|---|---|---|
| statement | R7.no_owner ignore (RU:150) | R7.ambiguous ignore (RU:149) | decision only; billId null |
| past due | R6.no_owner ignore | R6.several reconcile across bills + `payment_needs_review` ×2, occurrence null | card (not stored) |
| failed/returned/cancelled | R6.no_owner | same as past due | same |
| received | R9.no_owner (RU:203) | ask `two_bills [pick,reject]` | card |
| scheduled | R8.no_owner (RU:167) | R8.notice, `payment_scheduled` per bill, **no card, no change** | effects |
| credit | ignore, nothing | ignore, billId null | decision only |

Only one past-due occurrence 09-04 in the read, claims dated 10-03: statements no_owner; past due/failed → alert on 09-04; received → R9.auto on 09-04; scheduled → R8.pending on 09-04; credit ignore. An unbound event → `R4.unbound` (RU:64). Which cycles show an unowned claim: none (occurrence null). What an answer writes: nothing built.

**Credit conditions observed:** no amount, 9000, unsigned, dated before the payment, or 60 days later (assigned to Nov) → ignore; dated by sent date → ask; ask is raised even when the cycle is closed by a statement; a refund of a payment already returned → ignore.
**Both orders:** credit then return → ask card, then reopen; return then credit → ignore (card never raised). $100/$0 statement with credit in either order → cycle figures unchanged, ask still raised. Same figures both orders; the card differs.

**Governing text (S):** "Credits never change bill status." (02:197); MN-13 "A credit or refund never changes a bill by itself." (05:450); 03:114 "they never prove or undo a payment by themselves" and an equal refund "asks whether the cycle is still paid"; 03:64; 05 ROLE-07 :229, ROLE-12 :234, ROLE-14 :236; 01:56.
S vs B: 03:114 says "accepted payment still in its watch period, **or** that names its confirmation number"; code matches (number match skips the watch test).
Tests: `decideOutcomes` S-39 :733-772 (ask: `changes []`, `effects []`; ignore for 2500, unsigned, date 10-20), `rc5`:67, `rc7`:136-144, `rc17`:145-160, `rc18` C18-3e :530, :935 credit meanings, :1856.
Reach: routes enumerated; both orders observed.

---

## M09 (B, J). Dates and clocks

| Date | Type / producer | Validated by | Stored | Read by |
|---|---|---|---|---|
| claim `effectiveDate` | civil date; seam input | records schema (SC:62); **engine does not** | Claim; decision context; attempt `effectiveDate`; `endedOn`; `failedOn`; card `paidOn` | owner, windows, watch, balance tests |
| claim `dateMeaning` | `payment|scheduled|statement|due|sent` (RC:108) | schema | Claim | RE:151, 198-200; DE:522; OW:656 |
| observation `sentAt` | instant; optional for engine (TY:97), required in record (RC:98) | schema | `noticeSentAt`, context | only ordering of notices (OW:657) |
| `observedAt` | instant | schema | Observation | nothing in engine |
| `statementDate`, `closedAsOf`, `balanceAssertion.statementDate` | civil, from `statementDateOf` | | CycleState | RE:81; DE:453-483; CO:362 |
| `paidOn` (entry) | civil, host | | host read | CO, OW |
| overlay `effectiveDate` | civil | schema | Overlay | CO:341 |
| `now.device` | instant | caller | `reversedAt` (DE:413, 989) | nothing else |
| `now.anchored` | | caller | context | **no engine reader** |
| `homeZone` | IANA | caller | context, decision | **passed through only** (DE:64, 1172; RP:48); engine never turns an instant into a date |
| `freshness.fresh` | | caller | context | DE:249 |
| `displace` `today`, `window`, `now` | | caller | `displacedAt`, `suspendedAt` | DI:60, 90-92 |
| `verdict.verifiedAt` | instant | schema | Observation | no engine reader |
| calendar closures | dates | caller | context | banking days |

`statementDateOf` = effectiveDate only for meaning `statement` or `sent` (RE:198-200). Fallbacks: no statement date → provisional window (RE:83-94); a due-only statement writes `expected` but no date, is stale against any dated balance (DE:480-483) and closes with no `asOf`; past due falls back to amount against *every* payment (DE:550-552). `payment` meaning on a statement behaves as due (observed: expected only). S: 02:229 (payment date else Date header marked sent); 03:145 (sent time → date in home zone: **conversion is the caller's, not built**); 06:57-59 (injected, anchored clock).

**Undated cases (observed, P0 open cycle):** statement due-only $100 → `apply_statement{expected 10000}`; due-only $0 → `set_closure{nothing_due}` with no asOf; later dated claims: dated $40 wins over due-only $100 both orders; due-only $0 vs due-only $40 → last read wins; due-only $0 vs dated $40 → 4000 both orders. A return on an undated closure → `R6.date_unknown` (`rc16`:81, `rc17`:48). Return dated only by sent time: before the statement's date → ordinary; after it → reconcile (`rc16`:69, `rc17`:54). Past due dated only by due date → never reopens by itself (`rc5`:40, `rc6`:39-70).
**Absent/malformed/future:** receipt dated 2027 → `two_cycles` ask; 2020 → early ask; $0 statement 2027 → no_owner; **`effectiveDate` `'2026-13-40'`, `''`, `'yesterday'` do not throw in `decide` → R9.ask**; the codec would refuse them (SC:62). No future-date guard anywhere (excluded: grep `now.` finds only the two reversal stamps).
**Recoverable from stored form:** all claim dates, `sentAt`, homeZone, now, calendar are in `inputs.context`; replay re-converts nothing. `closedAsOf` absent means the date was unreadable.
Tests: `rc18`:2360, :2376-2388, :906, :2429; `decideStatements` S-28.
Reach: enumerated by field and clock grep; undated results observed.

---

## M10 (B, F, I). Skipped, canceled, replaced, deferred, redacted, closed, deleted, not generated, stored-only

**Host read (HO):** `listOccurrences({billIds, from, through})` (HO:84-85); occurrence fields `state open|settled|canceled`, `deferred`, `cancelling`, `uncertain`, `replaces?` (HO:6-32); bill `status active|paused|canceled|deleted`. S: watch read (from oldest watched payment, ≤35 days back, through next cycle) and catch-up read (07:338-341; 06:48); the caller chooses the range; adapter **not built**. 07:323 shows `state: open|paid|deferred|cancelling` and `adjustmentCents`; the port differs (DD-38).

| Situation | Host form / stored form | How reached / left | Readers |
|---|---|---|---|
| skipped | host any / `closedBy:'skipped'` | card `skip` (no writer built) / only `clear_closure` (past due) or zero statement overwrite | settled; not open; past due reopens; statement expected stored but stays 0 |
| canceled | `state:'canceled'` | host | not open (RE:74); excluded from receiptCycle and latest-window and earlier loop; **included** by statement/past-due ownership, `homeCycle`, `previousOccurrence`, entry searches, corrections; arithmetic unchanged |
| deferred / cancelling | flags | host | receipt asks (DE:343-347); dueDate already moved |
| host `settled` | `state:'settled'` | host | **not read** by arithmetic or `isOpen`; excluded from displaced picker |
| replaced | new row `replaces:[old]` | `displace` moves | below |
| displaced (absent, no lineage) | stored state, `displacedAt`, suspended allocations | DI:51-116; never un-set | invisible to `combinedOf(old)`; `needsPlacing` rows on open cycles |
| redacted closed | `closedRedacted:true` | no writer | `details_removed`, totals 0; **not** in `holdsEmailState` |
| redacted open | `openRedacted.paymentsToCheck` | no writer | flagged: entries count nothing; not in `holdsEmailState` |
| closed by statement | `closedBy`+`closedAsOf` | M05 | settled |
| deleted bill | bill `status:'deleted'` or absent | host | `displace` skips (DI:59); a binding whose bill is absent yields no candidate (OW:156-157) |
| not yet generated | no row, no state | | statement → R7.no_owner; past due → previous cycle |
| stored-only (row absent) | state/allocations only | read range too narrow | see below |

Searches: `previousOccurrence`, next watch occurrence (RE:120-125), `homeCycle`, `newPaymentCycle`, `receiptCycle`, `assignReceipt` all walk **only the host rows**, so assume the read holds every relevant neighbor; a missing next row gives a 35-day watch (RE:116).
**Stored-only cycle (observed):** allocation on Oct, Oct not in the read: return → `R6.open.alert` (not reopen; payment reversed; no view) even though it was paid; with a stored `nothing_due` closure → reopen; same-number receipt → R9.same_payment. With no payment there the engine cannot write a cycle with neither row nor state (ST:46 throws).
`displace` gates: bill present and active/paused, due ≥ today and inside window, key absent, not already displaced (DI:58-62). Only redaction flags → nothing (observed); `closedBy skipped` → `end_hold` + `set_displaced`. **`displacedAt` is never cleared**; a returned key is never displaced again (observed after move back; S: DD-09 says a returned key's return does not un-suspend).

### move_cycle_state (ST:186-201; MOVED_FIELDS ST:28-31)

| Field | Behavior |
|---|---|
| statementDate, expected, minimumDue, settledAmount, closedBy, closedAsOf, balanceAssertion, closedRedacted, openRedacted, holdEndsAt, backupReminderAt | source value **overwrites** target when defined; otherwise target keeps its own (a per-field join, not newest-wins); source loses all |
| closedRedacted | always defined, so source `false` **un-redacts** a redacted target (observed) |
| displacedAt | set on source; not moved |
| occurrence, billId, dueDate, cycleRevision, planRevision, planDigest | stay |
| allocations | re-keyed by `reallocate`, all states, marks unchanged (DI:69-77) |
| overlays (by payment ID), stored cards, decisions naming old key | not rewritten |

Observed join: source {statementDate 09-20, settledAmount 9000, nothing_due} + target {expected 7000, statementDate 09-25, balance 7000@09-25, openRedacted} → target takes the **older** statementDate, keeps expected and balance, gains settledAmount and closure. Reverse move returns values but the first key keeps `displacedAt`.
S: 04_DECISIONS DD-09: open email state moves "decided again under the new cycle's facts" — **no re-decision is built**.
Tests: `displace` S-62 :82-145, S-63 :165-240, S-64 :267-299; `rc18` C18-1a..e :111-290; `rc13`:78. No test found for a target with its own values being overwritten by a `false` `closedRedacted`.
Reach: state table enumerated; moves and stored-only observed. Unresolved: host adapter.

---

## M11 (B, F, G). Stored shapes and vocabularies

### Shapes (RC:52-214; codec SC)
`obj` is exact: unknown key → `unknown_field`; missing required → `missing_field`; `opt` = absent (undefined treated absent), `null` → `wrong_type`; `lit` unknown → `bad_value`; `nullable` only for `decisionId`, Decision `billId/occurrence`; arrays keep order, reject holes, allow duplicates and empty; `json` (Decision `inputs`, `candidates`) accepts any plain JSON, drops undefined, rejects `__proto__`. Instants are canonicalized.

| Shape | Notes |
|---|---|
| CycleState RC:184-202 | required occurrence, billId, dueDate, closedRedacted, cycleRevision, planRevision, planDigest; rest optional |
| Decision RC:134-152 | subject union (claim; cycle re_ask/earlier_open/missing_after_due; displaced_payment+attemptId); `inputs` untyped to codec |
| Card RC:153-158 | actions may be `[]`; no amount/priority |
| Attempt, Allocation, Overlay, Claim, Observation, Pending, MonitoringEvent | RC:95-133, 203-206 |
| Change TY:111-212; DecideInput TY:95-104 | in memory only; no schema |

Literal decode results (observed): CycleState with extra key → `unknown_field`; `closedBy:null` → `wrong_type`; `closedBy:undefined` → absent; `'paid'` → `bad_value`; no `closedRedacted` → `missing_field`; `closedAsOf` without `closedBy`, negative balance, duplicate/unsorted `paymentsToCheck`, `skipped`+balance+hold → **accepted** (no combination rules); assertion without `decisionId` → `missing_field`; Card with `amountCents` or `priority` → `unknown_field`; unknown action → `bad_value`. Decision inputs: version 1 → `null`; extra or missing context key → `null`; junk cycle inside state → accepted.
**List order:** canonical sorting on read (CA:74-123) makes order immaterial to decisions; `paymentsToCheck` sorted, not de-duplicated (`rc18`:1189-1247, 1435).

### Vocabularies (every enumerating site; unknown value)

| Vocabulary | Sites | Unknown |
|---|---|---|
| OUTCOMES (12) | RC:16-18, 149; `resultOf` RU:234-246; `buildProposal` switch DE:713-753; `several` DE:801 | codec refuses; switches have no default → undefined / nothing built |
| DECISION_RESULTS (8) | RC:21, 149; MONEY_RESULTS EF:47; produced 5 (never rejected, resolved_by_user, shadow) | codec refuses |
| CARD_KINDS (24) | RC:25-30, 154; producers in M06 | codec refuses; no wording table exists |
| CARD_ACTION_KINDS (21) | RC:34-38, 156; `CardAction` AT:20-41 with compile check AT:127-129; `accept/decline_offer` never offered | codec/type refuses |
| MONITORING (10) | RC:42-45, 204; AT:125; **duplicated** by hand in TY:216-218 (no compile check found) | codec refuses |
| claim kinds (8) | RC:102; KIND_RANK claimOrder.ts:4-6; SEVERAL_PRECEDENCE OW:84-86; switches DE:297-304, 316-335, OW:236-242, RE:218-230; RP:85 | RP returns null; switches no default |
| roles/facts domains | FA:110-197; `outcomeTable.test.ts`:133-140 enumerates them | `checkFacts` → null |
| rule IDs/reasons | RU:50-210; `reasons.code` free string in record | `ruleById` → undefined |
| Change kinds (19) | TY:111-214; ST:84-224 (no default: unknown ignored) | silently ignored |
| lifecycle (5), source (5) | RC:115; CO:308-330; OW:491-494, 720-721 | codec refuses |
| closedBy (3) | RC:195; DE:445-448; CO:365; ST:159-165 | codec refuses; `set_closure` can write only two |
| expected basis (4), settled basis (2) | RC:189, 193; CO:354-359 | |

### Field-by-field copies and comparisons
canonical (CA:74-152); `applyChanges` copies (ST); MOVED_FIELDS 11 of 18 cycle fields; `holdsEmailState` checks statementDate, minimumDue, expected, settledAmount, balanceAssertion, closedBy, holdEndsAt, backupReminderAt and live allocations — **not closedRedacted or openRedacted** (DI:45-49, comment says "every field a move carries"); no-op detection = identical JSON text (KE:440-453); revision effects `changedFields` JSON per field (EF:49-60); redaction, export, deletion: **not built**.

### Older revisions
`records/` and `store/` are identical across `baa5d7c` (ep-src), `f91b06b` (ep-f91) and `9a63d7d`; `facts.ts` identical too. So their records decode unchanged, except Decision `inputs`: f91b06b wrote `version: 1` (ep-f91 `engine/types.ts:254`), which `decodeDecisionInputs` returns `null` for and `replayProposal` throws on (RP:33, 78); baa5d7c already wrote version 2. **Observed stores: none** — `context/MODULE.md:58` records DF-01: no saved payment-decision records outside tests; no writer is built.
Tests: `codec.test.ts` S-01 :199-290, S-02 :291-330 (`unknown_field`), per-kind round trips :331-358; `rc18`:1366-1397; `storeSuite` S-25 :1287.
Reach: enumerated by grep of the constant names and switches.

---

## Across missions
1. `owedCents` and `remainingCents` come from different sources, so a reopened cycle can read `owed 0, rem 10000` (M01, M02).
2. "Open" has at least three definitions: `isOpen`, `isClosed`, host/`closedBy` (M01).
3. Canceled and redacted cycles are excluded by placement readers and reached by statement, past-due and correction readers (M02, M10).
4. Status can change with no event and no card (statements, displacement) (M06).
5. Hold instants have no writer, so every "hold ends" behavior is exercised only on hand-built state (M03).
6. Observed order dependences against 03:21: sent-date return vs own $0; same-date different statements; due-only pair (M05, M09).

## Surprises
A past due on a `details_removed` cycle raises a high-priority "reopened" event while the view stays settled. A $0 statement overwrites a user's skip. A zero-owed cycle counts as settled, so a notice finds no owner and a past due "reopens" it.

## Partial or trail cold
None trail cold. Every cell of the M02 and M05 tables was run. Parts that could not be observed because the component is not built: M03 (everything after `set_hold`/`end_hold`), M04 (any consumer), M06 (card storage, staleness, answers, delivery), M07 (trace through the store), M10 (host adapter). Each would be settled by the S6/S4 code or the host adapter.

## Not read
`D-016.md` (withheld); anything under `items/` but this dispatch; Git history of `items/`; BillTap's email-payment paths (D-003).
