# How a cycle's amount owed is formed and re-formed (round v20)

## 0. Basis, notation, limits

- Application: `/home/claude/ep-c12` at `9a63d7dda8f396226254044be333b8acb185de43`. Comparisons: `ep-src` (`baa5d7c`), `ep-f91` (`f91b06b`). Specs under `context/specs/BillTap-Email-Payment-Detection/` (short names `00`–`07` below). Ruling and design texts from `/home/claude/ep-ref/`.
- Paths without a prefix are under `src/`. `decide.ts`, `combine.ts`, `state.ts`, `rules.ts`, `relate.ts`, `owner.ts` are in `src/engine/`.
- **What exists at this revision:** a pure engine (`decide`, `displace`, `replay`, `combineCycle`, `applyChanges`), record schemas, a store kernel and port types. There is **no** parser, no code turning a decision's `Change` list into stored records, no user-action handler and no app/reminder layer (`app/types.ts` declares interfaces only). "Observed" results below are engine results on in-memory state.
- Reach words: **observed** (ran it), **enumerated** (every member of a stated set), **derived** (read from code, not run), **excluded**, **unresolved**.
- Isolation was procedural. Nothing was written to the registered roots; runs used copies under `/tmp/p2v20`. No other agent was dispatched.
- Full suite on an unmodified copy: 35 suites, 1432 tests, all passed.
- `raw/` holds the unabridged outputs and every script.

### Notation in result blocks
`P60:04-14` = $60 payment dated Apr 14 (2026). `R40:04-21` = return of $40. `S(0):04-18` = statement dated Apr 18 with own amount $0; `S(100,pd0)` adds past due $0; `S(45,due)` = dated only by a due date. `rem` = `remainingCents`, `owed` = `owedCents` (dollars), `S` = `settled`. `basis` = which branch of `combineFacts` produced `rem`. `e`/`b`/`c` = held `expected`, `balanceAssertion` (amount@date), closure (`closedBy@closedAsOf`). `ap`/`end` = counted / ended payments. `CARD kind/priority/cycle/amount`, `FX event/priority/cycle`.

## 1. Run model for all synthetic histories (M03–M08, M10–M12, M14)

Chosen values, all mine: bill `bill-A`, fixed $100 (or `varies`), monthly, `cycleDays` 30, `lastPaid` $100 on Apr 1; occurrences K (due May 1, $100) and the next (due June 1, $100); **the next statement's own amount is $100**; binding `bnd-A1` with verified signer, `autoLevel` auto, `directoryEntryId`, `autoBasis` digest `dg1`, `amountLocator` `loc-paid`; freshness stamp fresh; home zone America/New_York; statement amounts are template amounts under that digest; payments and returns use a locator `paid` amount. One claim event per email; `sentAt` = its date 13:00; decision clock = latest email date read so far.

Two ways of entering a payment, because a $60 receipt handed to `decide` on a $100 bill only asks (`R9.ask`) and records nothing:
- **seeded** (default): the payment step appends an accepted `recorded` attempt and live allocation on K without calling `decide` (stands for a payment already on record);
- **engine**: the receipt goes through `decide`.

`conf` on = receipt and its return share a confirmation number; off = neither has one. "All read orders" = every permutation in which each return follows its own payment. The caller-supplied `reportedFailures` input is not used by the harness.

---

## Group 1

### M01 · From emails to the observed amount owed

**Observation point.** `combineCycle(host, view)` (`combine.ts:269`) → `combineFacts` (`combine.ts:97-182`) returns `owedCents`, `remainingCents`, `settled`, `countedPayments`, `flaggedPayments`, `notYetScheduledCents`, `totalsCents`, `basis`. "Status" is `settled` + `basis`. Cards and alerts are the `cards` and `effects` arrays of each `decide` proposal (`decide.ts:605-619`). Reminders: only `set_hold`/`end_hold` changes; `ReminderPlan` and `cycleViews`/`reminderPlans` are declarations (`app/types.ts:113-117,189,191`) with no implementation.

**Backwards.** `combineFacts` ← `cycleFacts` (`combine.ts:282-386`, builds facts from `CycleState`, attempts, allocations, overlays, pending, host) ← `applyChanges` (`state.ts:50`) ← `Change` lists ← `decide` (`decide.ts:168-204`) → `decideUnit` (`596-621`) → `refineUnit` (`579-593`), `factsOf` (`264-305`), `firstMatch` (`rules.ts`), `buildProposal` (`decide.ts:701-754`).

**Forward, every step where an amount is chosen, replaced, reduced, restored or ignored:**

| # | Step | path:line | Behavior |
|---|---|---|---|
| 1 | Order units in one call | `decide.ts:101-111,170-202`; `claimOrder.ts` | statement, past_due, failed/returned, cancelled, received, scheduled, credit; then event index, date, kind, JSON. Each unit's changes are applied before the next (`185`) |
| 2 | Pick the statement's figure | `relate.ts:208-214` | minimum target: minimum_due, else statement_balance, else due; statement_balance target: statement_balance, else due; default: statement_balance, else due, else minimum_due. `past_due` and `balance` meanings are never chosen |
| 3 | May it set money | `decide.ts:1035-1036`, `373-376` | locator amount, or template digest = binding's; plain text agrees; bill not uncertain (`242-246`); template binding needs fresh stamp. Else figure ignored |
| 4 | Older than held evidence | `decide.ts:468-483,1047-1052` | older/undated vs own `statementDate` → no `apply_statement`; vs newest of own date, assertion date, statement-closure date → amount ignored |
| 5 | Replace expected | `decide.ts:1053-1058`; `state.ts:144-151` | overwrites `expected`, **deletes `settledAmount`** |
| 6 | Own >0 vs closure/balance | `decide.ts:1060-1073` | may clear a `nothing_due` closure and write/replace the balance assertion (M03) |
| 7 | Own $0 | `decide.ts:1075-1077,1016-1030` | close and/or assert 0 (M05) |
| 8 | $0 past due → earlier cycles | `decide.ts:1078-1114` | close `settled_per_statement`, assert 0, or `earlier_open` card |
| 9 | Past-due claim | `decide.ts:532-556,1117-1134` | writes assertion = past due (if the claim has a statement date); may clear closure |
| 10 | Payment recorded | `decide.ts:854-901` | creates attempt+allocation (`889-894`); variable bill may set `settledAmount` (`842-851`) |
| 11 | Failure/return/cancel | `decide.ts:402-438,1137-1145,761-771` | attempt ended, allocation reversed, overlay failed; Reopen clears closure, may assert 0@closedAsOf |
| 12 | Facts precedence | `combine.ts:353-365` | `settledAmount` over `expected`; `closedRedacted` over `closedBy` |
| 13 | Arithmetic precedence | `combine.ts:141-181` | closed (rem 0, owed 0) > balance (`150-161`: balance + payments reflected but failed later − payments after its date, floor 0) > expected (`162-165`: expected − all counted) > BillTap side (`166-169`, `237-266`) |
| 14 | `owedCents` | `combine.ts:173` | `expected ?? host.owedCents` (0 if closed). It does **not** follow the balance assertion |

**Readers before the result leaves:** `combinedOf` (`combine.ts:389`) is read inside the engine by `isClosed` (`decide.ts:501-505`), coverage (`517-518`), `pastDueFacts` (`540`), the zero trial (`1023-1024`), the earlier-cycle loop (`1090`), `isOpen`/`windowOpens` (`relate.ts:73-96`).

**Tests pinning branches** (`engine/__tests__/`): step 2/3 `decideStatements.test.ts:26,41,56,346`; 4 `reviewCycle11.test.ts:30,37`, `reviewCycle12.test.ts:76`; 6 `reviewCycle14.test.ts:42`, `reviewCycle18.test.ts:2095`; 7 `reviewCycle18.test.ts:2255-2331`; 8 `decideStatements.test.ts:89,151-177`, `reviewCycle18.test.ts:2151-2393`; 9 `decideStatements.test.ts:243,257,275`, `reviewCycle13.test.ts:48,62`; 11 `decideCorrections.test.ts` (`:44,:70,:356`), `reviewCycle16.test.ts:54-84`; 13 `combined.test.ts:38-78,86-178`.
**Coverage:** read `decide.ts`, `combine.ts`, `state.ts`, `rules.ts`, `relate.ts`, `claimOrder.ts`, `engine/index.ts`, `app/types.ts`; `owner.ts` mostly. Table derived from code; branches exercised in M03–M08 observed.

### M02 · Operations that can change one cycle's amount owed or status

| Operation | Entry point | Written | Effect on amount/status |
|---|---|---|---|
| Own statement > 0 | `R7.statement` (`rules.ts:151`) → `decide.ts:1032-1077` | `statementDate`, `expected`, `minimumDue`; maybe `clear_closure`, `balanceAssertion`; binding `statementSeen` | new expected; may reopen a `nothing_due` cycle or replace a balance |
| Own statement $0 | same → `zeroStatementChanges` | `expected` 0; `closedBy=nothing_due`+`closedAsOf`, and/or `balanceAssertion` 0; `end_hold` | settles, or leaves only add-backs owed |
| Own statement, no usable amount / not permitted to set / unverified | same, or `R7.unverified` (`rules.ts:148`) | at most `statementDate` | none (window only) |
| Past due > 0 | arrives as its own `past_due` claim (`R6.past_due.*`, `R6.open.alert`) → `pastDueChanges` | `balanceAssertion`; `clear_closure` on reopen; `end_hold` | balance replaces expected arithmetic. **A statement claim carrying past due > 0 with no `past_due` claim changes nothing about the earlier cycle** (observed) |
| Past due $0 on a statement claim | `decide.ts:1078-1114` | on earlier cycles: closure `settled_per_statement`, `balanceAssertion` 0, or card only | settles earlier open cycles |
| Past due $0 as a `past_due` claim | `pastDueFacts` `contradicts = amount > after` false | nothing | none (derived: `R6.not_contradicted`, unless an earlier rule matches) |
| Receipt | `R9.auto` | attempt, allocation; maybe `settledAmount`; `end_hold`; `payment_row` card | reduces rem |
| Receipt confirming scheduled | `R9.same_payment` | evidence/upgrade; maybe allocate, `settledAmount`, `end_hold` | counts it |
| Receipt for the user's entry | `R9.user_payment` (`decide.ts:879-885`) | overlay `confirmed` | none on amounts |
| Receipt otherwise | `R9.ask`, `R9.kept_as_evidence` | card only / nothing | none |
| Scheduled notice | `decide.ts:974-1012` | scheduled attempt, allocation, hold; reschedule reverses and re-allocates | only `notYetScheduledCents` and hold until accepted (`combine.ts:311-315,178`) |
| Returned / failed / cancelled | `R6.*` | `set_attempt_status`, `reverse_allocation`, overlay `failed`, on reopen `clear_closure` ± assert 0; `end_hold` | payment stops counting; may be added back against a balance |
| Ambiguous / unverified failure | `reconcile` / `review` (`decide.ts:735-750`) | card, `payment_needs_review` | none |
| Credit / refund | `askCard` (`decide.ts:913-915`) | `refund_matches` card | **none; no refund code writes money** |
| Merged duplicate | read only: `mergedAt` (`allocation.ts:14-18`, `combine.ts:320`) | no producer found | would count only as the linked user entry |
| User undo / remove | read only: `withdrawn` (`combine.ts:308-310`) | no producer | would not count |
| User card actions (`i_paid`, `did_pay`, `didnt_go_through`, …) | `app/types.ts:188` `act` declared | **no handler** | — |
| User's manual / whole-bill / skip / delete-data | host payments enter via the host read (`combine.ts:104-124`); `pending` manual (`381-384`); `settledAmount` basis `user`, `closedBy skipped`, `closedRedacted`, `openRedacted` | the engine reads these; no `decide`/`displace` path writes basis `user`, `skipped` or redaction | per `combine.ts:125,141,350-365` |
| Bill: amount, payments, entries | host read | — | `owedCents`, BillTap-side rem (`combine.ts:173,237-266`) |
| Bill: card target, amount kind, `captureComplete`/`uncertain`, due dates, canceled | host read | — | figure choice (`relate.ts:208-214`), earlier-cycle card (`decide.ts:1095,1104`), auto settlement on `varies` only (`844`), blocks setting (`242-246`), ownership by due date (`owner.ts:250-257`), `isOpen` (`relate.ts:74`) |
| Bill: occurrence replaced / removed | `displace.ts:51-117` | with lineage: `reallocate` + `move_cycle_state`; without: `suspend_allocation`, `end_hold`, `set_displaced` | state moves, or payments stop counting until picked |
| Stale freshness stamp | input | — | template-binding statements set nothing (`decide.ts:1036`) |

**Order when several apply in one call:** step 1 of M01. Across calls: call order only.
**Bill kinds:** `fixed` vs `varies` differ in auto settlement and receipt matching (`relate.ts:239-262`); engine-mode M08 distributions for H3 differ between the two. Card bills differ by `cardTarget`. Seeded-mode M06/M08 results were identical for `varies` in M08 (observed; M06 not run for `varies`).
**Coverage:** as M01 plus `displace.ts`, `allocation.ts`, `records/records.ts`; grep of non-test `src` for `mergedAt|withdrawnBy|'skipped'|basis: 'user'|openRedacted|closedRedacted`. Derived; "no producer" is excluded for `src/` at this revision only.

### M03 · Uses of an own statement's amount

Definitions: **sets** = `decide.ts:1035-1036` (M01 step 3). **restsOn** = newest of own `statementDate`, assertion date, statement-closure `closedAsOf` (`468-474`). **stale** = restsOn defined and (date undefined or date < restsOn) (`480-483`). **date** = effective date only if `dateMeaning` is `statement` or `sent` (`relate.ts:198-200`). **sameFigure** (`decide.ts:1064-1065`) = date defined and: if a statement closure has `closedAsOf == date`, amount is 0; otherwise the assertion has this date and this amount.

| Condition | Use of the amount |
|---|---|
| Unverified, or several/no owner (`rules.ts:148-150`) | neither |
| Verified, not sets (generic, stale stamp, text disagrees, uncertain) | neither (window date may still be written) |
| sets, stale | neither; `apply_statement(date)` only if date ≥ own `statementDate` |
| sets, not stale, >0, **first statement** (no assertion, no nothing_due closure) | **expected only** |
| …, assertion exists and is **older-dated** | expected **and** balance replaced |
| …, assertion exists **same date, different amount** | expected only; **balance keeps the other figure** (observed below) |
| …, closure `nothing_due`, dated, not sameFigure | expected, `clear_closure`, balance = amount |
| …, closure `nothing_due`, undated | expected, `clear_closure`, no balance |
| …, closure `settled_per_statement` | expected; closure **not** lifted (lift tests `nothing_due` only, `1068`); older assertion replaced (derived) |
| …, undated | expected only, never a balance |
| …, sameFigure | expected only |
| sets, not stale, **$0**, sameFigure | expected 0 only |
| …, $0, undated | expected 0, closure `nothing_due` (no `closedAsOf`), end hold |
| …, $0, dated, trial "clear closure + balance 0@date" leaves rem 0 (`1022-1025`) | expected 0, closure@date; balance 0 written **only if** an older-dated assertion exists (`replace`) |
| …, $0, dated, trial leaves rem > 0 | expected 0, balance 0@date, lifting an older statement closure; **no closure** |

Whether payments are counted matters only through that trial and through `sameFigure`/closure state; whether it is the first statement matters only through restsOn and assertion presence.

**All sites using an own statement's figure:** choice `relate.ts:208-214`; classification `decide.ts:378-388`; `change.expected` `1053-1057` (with `minimumDue` `1056`); assertion `1060-1072`; zero `1075-1076` → `1016-1030`; then as stored `expected`: `combine.ts:358-359,162-165,173`, variable-settlement block `decide.ts:844`, receipt matching `relate.ts:239-262`; `minimumDue` on ask cards `decide.ts:954`.
**Agreement:** classification and writing use the same `statementAmount`/`qualifies`, so `qualifying_zero` and the written 0 agree (derived). Sites that treat closures differ in scope: `sameFigure` and `balanceAsOf` treat both statement closures alike; the positive-amount lift (`1068`) only `nothing_due`; the zero lift (`1028`) any older statement closure. `1022-1030` may close a cycle while an assertion of the **same date** with a positive amount stays held (observed):

```
=== same date, other amount, balance held
  S(0):04-02 → rem 0 / owed 0 S closed [e=0 b=- c=nothing_due@04-02] R7.statement
  S(45):04-10 → rem 45 / owed 45 open balance [e=45 b=45@04-10 c=-] R7.statement
  S(70):04-10 → rem 45 / owed 70 open balance [e=70 b=45@04-10 c=-] R7.statement
=== same date, zero, positive balance held
  S(0):04-02 → rem 0 / owed 0 S closed [e=0 b=- c=nothing_due@04-02] R7.statement
  S(45):04-10 → rem 45 / owed 45 open balance [e=45 b=45@04-10 c=-] R7.statement
  S(0):04-10 → rem 0 / owed 0 S closed [e=0 b=45@04-10 c=nothing_due@04-10] R7.statement
=== same date, positive after zero with assertion
  S(0):04-02 → rem 0 / owed 0 S closed [e=0 b=- c=nothing_due@04-02] R7.statement
  S(45):04-10 → rem 45 / owed 45 open balance [e=45 b=45@04-10 c=-] R7.statement
  S(0):04-12 → rem 0 / owed 0 S closed [e=0 b=0@04-12 c=nothing_due@04-12] R7.statement
  S(70):04-12 → rem 70 / owed 70 open balance [e=70 b=70@04-12 c=-] R7.statement
=== same-date zero over held 45, then return
  S(0):04-02 → rem 0 / owed 0 S closed [e=0 b=- c=nothing_due@04-02] R7.statement
  S(45):04-10 → rem 45 / owed 45 open balance [e=45 b=45@04-10 c=-] R7.statement
  P30:04-05 → rem 45 / owed 45 open balance [e=45 b=45@04-10 c=-] seeded ap={p30} end={}
  S(0):04-10 → rem 0 / owed 0 S closed [e=0 b=45@04-10 c=nothing_due@04-10] R7.statement ap={p30} end={}
  R30:05-12 → rem 75 / owed 0 open balance [e=0 b=45@04-10 c=-] R6.failed.reopen FX payment_reopened/high/05-01 ap={} end={p30}
=== same-date zero over held 45, return before the zero
  S(0):04-02 → rem 0 / owed 0 S closed [e=0 b=- c=nothing_due@04-02] R7.statement
  S(45):04-10 → rem 45 / owed 45 open balance [e=45 b=45@04-10 c=-] R7.statement
  P30:04-05 → rem 45 / owed 45 open balance [e=45 b=45@04-10 c=-] seeded ap={p30} end={}
  R30:05-12 → rem 75 / owed 45 open balance [e=45 b=45@04-10 c=-] R6.open.alert FX payment_failed/high/05-01 ap={} end={p30}
  S(0):04-10 → rem 30 / owed 0 open balance [e=0 b=0@04-10 c=-] R7.statement ap={} end={p30}
```

The last two histories show that with a same-date balance held, the $0 read **before** the return gives rem 75, and **after** it gives rem 30.
**Coverage:** grep of non-test `src` for `expected|balanceAssertion|closedAsOf|closedBy|statementDate|minimumDue|statementSeen`. Conditions derived from code; rows exercised above and in M05/M14 observed; the combination space was not machine-enumerated.

### M04 · Which payments a figure takes into account

All engine date comparisons are on civil-date strings (day granularity). Instants (`sentAt`) are not compared with payment dates in the sites below except the clock/notice ordering of scheduled claims.

| Site | Compares | Same day | Missing date |
|---|---|---|---|
| Balance: subtract (`combine.ts:159`) | `paidOn > asOf` | not subtracted (in balance) | — |
| Balance: add back (`155-158`) | failed, `paidOn <= asOf` and failed/ended date `> asOf` (email rows also unlinked) | a return dated on asOf is not added back | null end date → not added back |
| Expected arithmetic (`164`) | none: all counted payments | — | — |
| BillTap side (`168,237-266`) | entry dates only among themselves | — | — |
| Past-due contradiction (`decide.ts:552-555`) | counted `paidOn > statementDate`; contradicts = past due > their sum | on-date payment does not offset | undated → sum 0 |
| Past due older than balance (`544`) | date < restsOn | equal proceeds | undated → asks if closed or payments held (`rules.ts:119-121`) |
| Return date unknown (`decide.ts:521-523`) | `dateMeaning sent` and date > asOf; or undated statement closure | sent = asOf is known | → `R6.date_unknown`, reconcile |
| Coverage (`514-519`) | applies the correction, asks whether settled | via `combine.ts` | — |
| Zero over earlier cycles (`1088,1097,1103`) | `dueDate >= date` skip; `restsOn < date`; older-than-balance skip | due on date: skipped | own due date used to filter; then asks |
| Closure → balance (`766,1028`) | assertion date < `closedAsOf`; `closedAsOf < date` | same date: **not** overwritten | undated closure: no zero written (`767`) |
| Tie a failure to a payment (`owner.ts:701-716`, `relate.ts:108-143`) | identifiers first; else amount and `mark <= date <= watch end` (14–35 days) | included | — |
| Same payment (`combine.ts:75-77`) | dates within 5 days | included | — |
| Reported failure vs receipt (`owner.ts:546-551`) | number, or amount within watch / 5 days after | included | — |

**Agreement:** the balance branch (strict `>` after) and the contradiction test agree on "on the date = already reflected". They differ in scope: the contradiction test ignores failed payments, while `combine` adds back any failed payment dated on/before asOf **whether or not it was known when the balance was written**, so rem can exceed both the balance and `owed` (rem 140, owed 100 below; rem 75, owed 45 in M05). The expected branch applies no date test at all, so a payment is subtracted from a later statement's expected amount.

Past-due boundary probes (`past_due` claim included) and engine-mode return-before-receipt:

```
=== pay 05-09 70 then past_due 70 dated 05-10
  S(100):04-02 → rem 100 / owed 100 open expected [e=100 b=- c=-] R7.statement
  P70:05-09 → rem 30 / owed 100 open expected [e=100 b=- c=-] seeded ap={p} end={}
  S(100,pd70):05-10 → rem 70 / owed 100 open balance [e=100 b=70@05-10 c=-] R7.statement+R6.open.alert FX payment_failed/high/05-01 ap={p} end={}
  reportedFailures=0
=== past_due 70 dated 05-10 then pay 05-09 70 then return 05-12
  S(100):04-02 → rem 100 / owed 100 open expected [e=100 b=- c=-] R7.statement
  S(100,pd70):05-10 → rem 70 / owed 100 open balance [e=100 b=70@05-10 c=-] R7.statement+R6.open.alert FX payment_failed/high/05-01
  P70:05-09 → rem 70 / owed 100 open balance [e=100 b=70@05-10 c=-] seeded ap={p} end={}
  R70:05-12 → rem 140 / owed 100 open balance [e=100 b=70@05-10 c=-] R6.open.alert FX payment_failed/high/05-01 ap={} end={p}
  reportedFailures=0
=== pay 05-10 70 then past_due 70 dated 05-10
  S(100):04-02 → rem 100 / owed 100 open expected [e=100 b=- c=-] R7.statement
  P70:05-10 → rem 30 / owed 100 open expected [e=100 b=- c=-] seeded ap={p} end={}
  S(100,pd70):05-10 → rem 70 / owed 100 open balance [e=100 b=70@05-10 c=-] R7.statement+R6.open.alert FX payment_failed/high/05-01 ap={p} end={}
  reportedFailures=0
=== past_due 70 dated 05-10 then pay 05-10 70 then return 05-12
  S(100):04-02 → rem 100 / owed 100 open expected [e=100 b=- c=-] R7.statement
  S(100,pd70):05-10 → rem 70 / owed 100 open balance [e=100 b=70@05-10 c=-] R7.statement+R6.open.alert FX payment_failed/high/05-01
  P70:05-10 → rem 70 / owed 100 open balance [e=100 b=70@05-10 c=-] seeded ap={p} end={}
  R70:05-12 → rem 140 / owed 100 open balance [e=100 b=70@05-10 c=-] R6.open.alert FX payment_failed/high/05-01 ap={} end={p}
  reportedFailures=0
=== pay 05-11 70 then past_due 70 dated 05-10
  S(100):04-02 → rem 100 / owed 100 open expected [e=100 b=- c=-] R7.statement
  P70:05-11 → rem 30 / owed 100 open expected [e=100 b=- c=-] seeded ap={p} end={}
  S(100,pd70):05-10 → rem 30 / owed 100 open expected [e=100 b=- c=-] R7.statement+R6.not_contradicted ap={p} end={}
  reportedFailures=0
=== past_due 70 dated 05-10 then pay 05-11 70 then return 05-12
  S(100):04-02 → rem 100 / owed 100 open expected [e=100 b=- c=-] R7.statement
  S(100,pd70):05-10 → rem 70 / owed 100 open balance [e=100 b=70@05-10 c=-] R7.statement+R6.open.alert FX payment_failed/high/05-01
  P70:05-11 → rem 0 / owed 100 S balance [e=100 b=70@05-10 c=-] seeded ap={p} end={}
  R70:05-12 → rem 70 / owed 100 open balance [e=100 b=70@05-10 c=-] R6.failed.reopen FX payment_reopened/high/05-01 ap={} end={p}
  reportedFailures=0
=== engine: return before receipt
  R100:04-12 → rem 100 / owed 100 open billtap [e=- b=- c=-] R6.open.alert FX payment_failed/high/05-01
  P100:04-05 → rem 100 / owed 100 open billtap [e=- b=- c=-] R9.ask CARD early_payment/medium/05-01/100
  reportedFailures=0
=== engine: receipt then return twice
  P100:04-05 → rem 100 / owed 100 open billtap [e=- b=- c=-] R9.ask CARD early_payment/medium/05-01/100
  R100:04-12 → rem 100 / owed 100 open billtap [e=- b=- c=-] R6.open.alert FX payment_failed/high/05-01
  R100:04-12 → rem 100 / owed 100 open billtap [e=- b=- c=-] R6.open.alert FX payment_failed/high/05-01
  reportedFailures=0
```

**Coverage:** sites found by reading `combine.ts`, `decide.ts`, `owner.ts`, `relate.ts`; `allocation.ts`, `displace.ts` contain no figure-vs-payment date test. Before/same/after probes observed for balance and $0 (also M14 script, `raw/out_m14.txt`); missing-date rows derived except due-only $0 (M05).

### M05 · What a $0.00 does, and what a later return uses

Figures held on a cycle: `expected`, `statementDate`, `balanceAssertion` (one slot), `closedBy`/`closedAsOf`, `settledAmount`, `minimumDue` (`records/records.ts:184-202`).

| Held before | $0 kind | After the $0 (read first) | Then the Apr-5 payment's return (May 12) | Return read first, then $0 |
|---|---|---|---|---|
| expected 100, no balance | own | expected 0; closed `nothing_due`; no balance | reopen: balance 0@04-18; rem 30 | balance 0@04-18, open, rem 30 |
| no statement | own | same | same | same |
| balance 45 (own) | own | expected 0; balance replaced by 0@04-18; closed | rem 30 | rem 30 (was 75 between) |
| expected 100 / none | next, pd0 | closed `settled_per_statement`@05-10; expected kept | reopen: balance 0@05-10; rem 30 | balance 0@05-10, rem 30 |
| balance 45 (own) | next, pd0 | closed; expected 45 and balance 45@04-10 **kept** | unclose **overwrites** balance with 0@05-10; rem 30, owed 45 | balance overwritten by 0@05-10; rem 30 |
| balance 70 (past due, 05-05) | own (04-18, older) | **ignored** (only `statementDate`) | alert; rem 100 | ignored; rem 100 |
| balance 70 (past due) | next, pd0 | closed; balance 70 kept | unclose → 0@05-10; rem 30 | 0@05-10; rem 30 |

Adding a `past_due` claim of $0 to the next statement changes only the reported rule id (`R7.statement+R6.not_contradicted`).

**Recoverability.** `expected` and `balanceAssertion` are single slots; an overwritten value is in no `CycleState` field. It exists only in `Claim` records and in `Decision.inputs.context` (state before the unit and the claims, `decide.ts:1148-1176`); no code at this revision persists either.

**Which rule a later return gets** (`rules.ts:104-111`): `R6.failed.reopen` = failed/returned, tied to one payment, cycle **closed** (`closedBy` set or combined settled, `decide.ts:501-505`), coverage **uncovered** (after applying the correction and unclosing, rem ≠ 0 or flagged, `517-518`). `R6.failed.correct` = same with **covered**. Preceding rules: unverified/probation → review; several → reconcile; already ended → ignore; date unknown → reconcile; no link on a closed cycle → `R6.failed.reconcile`; open cycle → `R6.open.alert`. **No confidence field exists.** Severity: reopen → effect `payment_reopened` high; correct → `payment_corrected` medium; alert → `payment_failed` high (`decide.ts:1142-1143`); reconcile → card medium + `payment_needs_review` medium.

Boundaries observed: return dated on or before the $0 date → `correct`, stays closed; after → `reopen`; payment dated **after** the $0 then returned → `correct`; payment on the $0 date returned later → `reopen`; due-only (undated) $0 then return → `R6.date_unknown`, nothing changes.

```
=== no-balance(expected100) | own$0 | zero then return 05-12
  S(100):04-02 → rem 100 / owed 100 open expected [e=100 b=- c=-] R7.statement
  P30:04-05 → rem 70 / owed 100 open expected [e=100 b=- c=-] seeded ap={p30} end={}
  S(0):04-18 → rem 0 / owed 0 S closed [e=0 b=- c=nothing_due@04-18] R7.statement ap={p30} end={}
  R30:05-12 → rem 30 / owed 0 open balance [e=0 b=0@04-18 c=-] R6.failed.reopen FX payment_reopened/high/05-01 ap={} end={p30}
=== no-balance(expected100) | own$0 | return 05-12 then zero
  S(100):04-02 → rem 100 / owed 100 open expected [e=100 b=- c=-] R7.statement
  P30:04-05 → rem 70 / owed 100 open expected [e=100 b=- c=-] seeded ap={p30} end={}
  R30:05-12 → rem 100 / owed 100 open expected [e=100 b=- c=-] R6.open.alert FX payment_failed/high/05-01 ap={} end={p30}
  S(0):04-18 → rem 30 / owed 0 open balance [e=0 b=0@04-18 c=-] R7.statement ap={} end={p30}
=== no-balance(expected100) | next$0pd | zero then return 05-12
  S(100):04-02 → rem 100 / owed 100 open expected [e=100 b=- c=-] R7.statement
  P30:04-05 → rem 70 / owed 100 open expected [e=100 b=- c=-] seeded ap={p30} end={}
  S(100,pd0):05-10 → rem 0 / owed 0 S closed [e=100 b=- c=settled_per_statement@05-10] R7.statement ap={p30} end={}
  R30:05-12 → rem 30 / owed 100 open balance [e=100 b=0@05-10 c=-] R6.failed.reopen FX payment_reopened/high/05-01 ap={} end={p30}
=== no-balance(expected100) | next$0pd | return 05-12 then zero
  S(100):04-02 → rem 100 / owed 100 open expected [e=100 b=- c=-] R7.statement
  P30:04-05 → rem 70 / owed 100 open expected [e=100 b=- c=-] seeded ap={p30} end={}
  R30:05-12 → rem 100 / owed 100 open expected [e=100 b=- c=-] R6.open.alert FX payment_failed/high/05-01 ap={} end={p30}
  S(100,pd0):05-10 → rem 30 / owed 100 open balance [e=100 b=0@05-10 c=-] R7.statement ap={} end={p30}
=== no-balance(expected100) | next$0pd+past_due claim | zero then return 05-12
  S(100):04-02 → rem 100 / owed 100 open expected [e=100 b=- c=-] R7.statement
  P30:04-05 → rem 70 / owed 100 open expected [e=100 b=- c=-] seeded ap={p30} end={}
  S(100,pd0):05-10 → rem 0 / owed 0 S closed [e=100 b=- c=settled_per_statement@05-10] R7.statement+R6.not_contradicted ap={p30} end={}
  R30:05-12 → rem 30 / owed 100 open balance [e=100 b=0@05-10 c=-] R6.failed.reopen FX payment_reopened/high/05-01 ap={} end={p30}
=== no-balance(expected100) | next$0pd+past_due claim | return 05-12 then zero
  S(100):04-02 → rem 100 / owed 100 open expected [e=100 b=- c=-] R7.statement
  P30:04-05 → rem 70 / owed 100 open expected [e=100 b=- c=-] seeded ap={p30} end={}
  R30:05-12 → rem 100 / owed 100 open expected [e=100 b=- c=-] R6.open.alert FX payment_failed/high/05-01 ap={} end={p30}
  S(100,pd0):05-10 → rem 30 / owed 100 open balance [e=100 b=0@05-10 c=-] R7.statement+R6.not_contradicted ap={} end={p30}
=== no-statement | own$0 | zero then return 05-12
  P30:04-05 → rem 70 / owed 100 open billtap [e=- b=- c=-] seeded ap={p30} end={}
  S(0):04-18 → rem 0 / owed 0 S closed [e=0 b=- c=nothing_due@04-18] R7.statement ap={p30} end={}
  R30:05-12 → rem 30 / owed 0 open balance [e=0 b=0@04-18 c=-] R6.failed.reopen FX payment_reopened/high/05-01 ap={} end={p30}
=== no-statement | own$0 | return 05-12 then zero
  P30:04-05 → rem 70 / owed 100 open billtap [e=- b=- c=-] seeded ap={p30} end={}
  R30:05-12 → rem 100 / owed 100 open billtap [e=- b=- c=-] R6.open.alert FX payment_failed/high/05-01 ap={} end={p30}
  S(0):04-18 → rem 30 / owed 0 open balance [e=0 b=0@04-18 c=-] R7.statement ap={} end={p30}
=== no-statement | next$0pd | zero then return 05-12
  P30:04-05 → rem 70 / owed 100 open billtap [e=- b=- c=-] seeded ap={p30} end={}
  S(100,pd0):05-10 → rem 0 / owed 0 S closed [e=- b=- c=settled_per_statement@05-10] R7.statement ap={p30} end={}
  R30:05-12 → rem 30 / owed 100 open balance [e=- b=0@05-10 c=-] R6.failed.reopen FX payment_reopened/high/05-01 ap={} end={p30}
=== no-statement | next$0pd | return 05-12 then zero
  P30:04-05 → rem 70 / owed 100 open billtap [e=- b=- c=-] seeded ap={p30} end={}
  R30:05-12 → rem 100 / owed 100 open billtap [e=- b=- c=-] R6.open.alert FX payment_failed/high/05-01 ap={} end={p30}
  S(100,pd0):05-10 → rem 30 / owed 100 open balance [e=- b=0@05-10 c=-] R7.statement ap={} end={p30}
=== no-statement | next$0pd+past_due claim | zero then return 05-12
  P30:04-05 → rem 70 / owed 100 open billtap [e=- b=- c=-] seeded ap={p30} end={}
  S(100,pd0):05-10 → rem 0 / owed 0 S closed [e=- b=- c=settled_per_statement@05-10] R7.statement+R6.not_contradicted ap={p30} end={}
  R30:05-12 → rem 30 / owed 100 open balance [e=- b=0@05-10 c=-] R6.failed.reopen FX payment_reopened/high/05-01 ap={} end={p30}
=== no-statement | next$0pd+past_due claim | return 05-12 then zero
  P30:04-05 → rem 70 / owed 100 open billtap [e=- b=- c=-] seeded ap={p30} end={}
  R30:05-12 → rem 100 / owed 100 open billtap [e=- b=- c=-] R6.open.alert FX payment_failed/high/05-01 ap={} end={p30}
  S(100,pd0):05-10 → rem 30 / owed 100 open balance [e=- b=0@05-10 c=-] R7.statement+R6.not_contradicted ap={} end={p30}
=== own-balance45 | own$0 | zero then return 05-12
  S(0):04-08 → rem 0 / owed 0 S closed [e=0 b=- c=nothing_due@04-08] R7.statement
  S(45):04-10 → rem 45 / owed 45 open balance [e=45 b=45@04-10 c=-] R7.statement
  P30:04-05 → rem 45 / owed 45 open balance [e=45 b=45@04-10 c=-] seeded ap={p30} end={}
  S(0):04-18 → rem 0 / owed 0 S closed [e=0 b=0@04-18 c=nothing_due@04-18] R7.statement ap={p30} end={}
  R30:05-12 → rem 30 / owed 0 open balance [e=0 b=0@04-18 c=-] R6.failed.reopen FX payment_reopened/high/05-01 ap={} end={p30}
=== own-balance45 | own$0 | return 05-12 then zero
  S(0):04-08 → rem 0 / owed 0 S closed [e=0 b=- c=nothing_due@04-08] R7.statement
  S(45):04-10 → rem 45 / owed 45 open balance [e=45 b=45@04-10 c=-] R7.statement
  P30:04-05 → rem 45 / owed 45 open balance [e=45 b=45@04-10 c=-] seeded ap={p30} end={}
  R30:05-12 → rem 75 / owed 45 open balance [e=45 b=45@04-10 c=-] R6.open.alert FX payment_failed/high/05-01 ap={} end={p30}
  S(0):04-18 → rem 30 / owed 0 open balance [e=0 b=0@04-18 c=-] R7.statement ap={} end={p30}
=== own-balance45 | next$0pd | zero then return 05-12
  S(0):04-08 → rem 0 / owed 0 S closed [e=0 b=- c=nothing_due@04-08] R7.statement
  S(45):04-10 → rem 45 / owed 45 open balance [e=45 b=45@04-10 c=-] R7.statement
  P30:04-05 → rem 45 / owed 45 open balance [e=45 b=45@04-10 c=-] seeded ap={p30} end={}
  S(100,pd0):05-10 → rem 0 / owed 0 S closed [e=45 b=45@04-10 c=settled_per_statement@05-10] R7.statement ap={p30} end={}
  R30:05-12 → rem 30 / owed 45 open balance [e=45 b=0@05-10 c=-] R6.failed.reopen FX payment_reopened/high/05-01 ap={} end={p30}
=== own-balance45 | next$0pd | return 05-12 then zero
  S(0):04-08 → rem 0 / owed 0 S closed [e=0 b=- c=nothing_due@04-08] R7.statement
  S(45):04-10 → rem 45 / owed 45 open balance [e=45 b=45@04-10 c=-] R7.statement
  P30:04-05 → rem 45 / owed 45 open balance [e=45 b=45@04-10 c=-] seeded ap={p30} end={}
  R30:05-12 → rem 75 / owed 45 open balance [e=45 b=45@04-10 c=-] R6.open.alert FX payment_failed/high/05-01 ap={} end={p30}
  S(100,pd0):05-10 → rem 30 / owed 45 open balance [e=45 b=0@05-10 c=-] R7.statement ap={} end={p30}
=== own-balance45 | next$0pd+past_due claim | zero then return 05-12
  S(0):04-08 → rem 0 / owed 0 S closed [e=0 b=- c=nothing_due@04-08] R7.statement
  S(45):04-10 → rem 45 / owed 45 open balance [e=45 b=45@04-10 c=-] R7.statement
  P30:04-05 → rem 45 / owed 45 open balance [e=45 b=45@04-10 c=-] seeded ap={p30} end={}
  S(100,pd0):05-10 → rem 0 / owed 0 S closed [e=45 b=45@04-10 c=settled_per_statement@05-10] R7.statement+R6.not_contradicted ap={p30} end={}
  R30:05-12 → rem 30 / owed 45 open balance [e=45 b=0@05-10 c=-] R6.failed.reopen FX payment_reopened/high/05-01 ap={} end={p30}
=== own-balance45 | next$0pd+past_due claim | return 05-12 then zero
  S(0):04-08 → rem 0 / owed 0 S closed [e=0 b=- c=nothing_due@04-08] R7.statement
  S(45):04-10 → rem 45 / owed 45 open balance [e=45 b=45@04-10 c=-] R7.statement
  P30:04-05 → rem 45 / owed 45 open balance [e=45 b=45@04-10 c=-] seeded ap={p30} end={}
  R30:05-12 → rem 75 / owed 45 open balance [e=45 b=45@04-10 c=-] R6.open.alert FX payment_failed/high/05-01 ap={} end={p30}
  S(100,pd0):05-10 → rem 30 / owed 45 open balance [e=45 b=0@05-10 c=-] R7.statement+R6.not_contradicted ap={} end={p30}
=== pastdue-balance70 | own$0 | zero then return 05-12
  S(100):04-02 → rem 100 / owed 100 open expected [e=100 b=- c=-] R7.statement
  S(100,pd70):05-05 → rem 70 / owed 100 open balance [e=100 b=70@05-05 c=-] R7.statement+R6.open.alert FX payment_failed/high/05-01
  P30:04-05 → rem 70 / owed 100 open balance [e=100 b=70@05-05 c=-] seeded ap={p30} end={}
  S(0):04-18 → rem 70 / owed 100 open balance [e=100 b=70@05-05 c=-] R7.statement ap={p30} end={}
  R30:05-12 → rem 100 / owed 100 open balance [e=100 b=70@05-05 c=-] R6.open.alert FX payment_failed/high/05-01 ap={} end={p30}
=== pastdue-balance70 | own$0 | return 05-12 then zero
  S(100):04-02 → rem 100 / owed 100 open expected [e=100 b=- c=-] R7.statement
  S(100,pd70):05-05 → rem 70 / owed 100 open balance [e=100 b=70@05-05 c=-] R7.statement+R6.open.alert FX payment_failed/high/05-01
  P30:04-05 → rem 70 / owed 100 open balance [e=100 b=70@05-05 c=-] seeded ap={p30} end={}
  R30:05-12 → rem 100 / owed 100 open balance [e=100 b=70@05-05 c=-] R6.open.alert FX payment_failed/high/05-01 ap={} end={p30}
  S(0):04-18 → rem 100 / owed 100 open balance [e=100 b=70@05-05 c=-] R7.statement ap={} end={p30}
=== pastdue-balance70 | next$0pd | zero then return 05-12
  S(100):04-02 → rem 100 / owed 100 open expected [e=100 b=- c=-] R7.statement
  S(100,pd70):05-05 → rem 70 / owed 100 open balance [e=100 b=70@05-05 c=-] R7.statement+R6.open.alert FX payment_failed/high/05-01
  P30:04-05 → rem 70 / owed 100 open balance [e=100 b=70@05-05 c=-] seeded ap={p30} end={}
  S(100,pd0):05-10 → rem 0 / owed 0 S closed [e=100 b=70@05-05 c=settled_per_statement@05-10] R7.statement ap={p30} end={}
  R30:05-12 → rem 30 / owed 100 open balance [e=100 b=0@05-10 c=-] R6.failed.reopen FX payment_reopened/high/05-01 ap={} end={p30}
=== pastdue-balance70 | next$0pd | return 05-12 then zero
  S(100):04-02 → rem 100 / owed 100 open expected [e=100 b=- c=-] R7.statement
  S(100,pd70):05-05 → rem 70 / owed 100 open balance [e=100 b=70@05-05 c=-] R7.statement+R6.open.alert FX payment_failed/high/05-01
  P30:04-05 → rem 70 / owed 100 open balance [e=100 b=70@05-05 c=-] seeded ap={p30} end={}
  R30:05-12 → rem 100 / owed 100 open balance [e=100 b=70@05-05 c=-] R6.open.alert FX payment_failed/high/05-01 ap={} end={p30}
  S(100,pd0):05-10 → rem 30 / owed 100 open balance [e=100 b=0@05-10 c=-] R7.statement ap={} end={p30}
=== pastdue-balance70 | next$0pd+past_due claim | zero then return 05-12
  S(100):04-02 → rem 100 / owed 100 open expected [e=100 b=- c=-] R7.statement
  S(100,pd70):05-05 → rem 70 / owed 100 open balance [e=100 b=70@05-05 c=-] R7.statement+R6.open.alert FX payment_failed/high/05-01
  P30:04-05 → rem 70 / owed 100 open balance [e=100 b=70@05-05 c=-] seeded ap={p30} end={}
  S(100,pd0):05-10 → rem 0 / owed 0 S closed [e=100 b=70@05-05 c=settled_per_statement@05-10] R7.statement+R6.not_contradicted ap={p30} end={}
  R30:05-12 → rem 30 / owed 100 open balance [e=100 b=0@05-10 c=-] R6.failed.reopen FX payment_reopened/high/05-01 ap={} end={p30}
=== pastdue-balance70 | next$0pd+past_due claim | return 05-12 then zero
  S(100):04-02 → rem 100 / owed 100 open expected [e=100 b=- c=-] R7.statement
  S(100,pd70):05-05 → rem 70 / owed 100 open balance [e=100 b=70@05-05 c=-] R7.statement+R6.open.alert FX payment_failed/high/05-01
  P30:04-05 → rem 70 / owed 100 open balance [e=100 b=70@05-05 c=-] seeded ap={p30} end={}
  R30:05-12 → rem 100 / owed 100 open balance [e=100 b=70@05-05 c=-] R6.open.alert FX payment_failed/high/05-01 ap={} end={p30}
  S(100,pd0):05-10 → rem 30 / owed 100 open balance [e=100 b=0@05-10 c=-] R7.statement+R6.not_contradicted ap={} end={p30}
=== own$0 then next pastdue70 then return
  P30:04-05 → rem 70 / owed 100 open billtap [e=- b=- c=-] seeded ap={p30} end={}
  S(0):04-18 → rem 0 / owed 0 S closed [e=0 b=- c=nothing_due@04-18] R7.statement ap={p30} end={}
  S(100,pd70):05-05 → rem 70 / owed 0 open balance [e=0 b=70@05-05 c=-] R7.statement+R6.past_due.reopen CARD past_due_after_payments/high/05-01/70 FX payment_reopened/high/05-01 ap={p30} end={}
  R30:05-12 → rem 100 / owed 0 open balance [e=0 b=70@05-05 c=-] R6.open.alert FX payment_failed/high/05-01 ap={} end={p30}
=== covered: two payments cover 100, extra payment returned (correct)
  S(100):04-02 → rem 100 / owed 100 open expected [e=100 b=- c=-] R7.statement
  P100:04-05 → rem 0 / owed 100 S expected [e=100 b=- c=-] seeded ap={a} end={}
  P30:04-06 → rem 0 / owed 100 S expected [e=100 b=- c=-] seeded ap={a,b} end={}
  R30:04-12 → rem 0 / owed 100 S expected [e=100 b=- c=-] R6.failed.correct FX payment_corrected/medium/05-01 ap={a} end={b}
=== uncovered closed
  S(100):04-02 → rem 100 / owed 100 open expected [e=100 b=- c=-] R7.statement
  P100:04-05 → rem 0 / owed 100 S expected [e=100 b=- c=-] seeded ap={a} end={}
  R100:04-12 → rem 100 / owed 100 open expected [e=100 b=- c=-] R6.failed.reopen FX payment_reopened/high/05-01 ap={} end={a}
=== open
  S(100):04-02 → rem 100 / owed 100 open expected [e=100 b=- c=-] R7.statement
  P30:04-06 → rem 70 / owed 100 open expected [e=100 b=- c=-] seeded ap={b} end={}
  R30:04-12 → rem 100 / owed 100 open expected [e=100 b=- c=-] R6.open.alert FX payment_failed/high/05-01 ap={} end={b}
=== zero then return dated before zero
  P30:04-05 → rem 70 / owed 100 open billtap [e=- b=- c=-] seeded ap={p30} end={}
  S(0):04-18 → rem 0 / owed 0 S closed [e=0 b=- c=nothing_due@04-18] R7.statement ap={p30} end={}
  R30:04-18 → rem 0 / owed 0 S closed [e=0 b=- c=nothing_due@04-18] R6.failed.correct FX payment_corrected/medium/05-01 ap={} end={p30}
=== return dated before zero, zero read first vs after
  P30:04-05 → rem 70 / owed 100 open billtap [e=- b=- c=-] seeded ap={p30} end={}
  R30:04-12 → rem 100 / owed 100 open billtap [e=- b=- c=-] R6.open.alert FX payment_failed/high/05-01 ap={} end={p30}
  S(0):04-18 → rem 0 / owed 0 S closed [e=0 b=- c=nothing_due@04-18] R7.statement ap={} end={p30}
=== undated(due-dated) own $0 then return
  P30:04-05 → rem 70 / owed 100 open billtap [e=- b=- c=-] seeded ap={p30} end={}
  S(0,due):05-01 → rem 0 / owed 0 S closed [e=0 b=- c=nothing_due@-] R7.statement ap={p30} end={}
  R30:05-12 → rem 0 / owed 0 S closed [e=0 b=- c=nothing_due@-] R6.date_unknown CARD which_payment_failed/medium/05-01/30 FX payment_needs_review/medium/05-01 ap={p30} end={}
=== payment dated after the zero, returned
  S(0):04-18 → rem 0 / owed 0 S closed [e=0 b=- c=nothing_due@04-18] R7.statement
  P30:04-20 → rem 0 / owed 0 S closed [e=0 b=- c=nothing_due@04-18] seeded ap={p30} end={}
  R30:05-12 → rem 0 / owed 0 S closed [e=0 b=- c=nothing_due@04-18] R6.failed.correct FX payment_corrected/medium/05-01 ap={} end={p30}
=== payment same day as zero
  P30:04-18 → rem 70 / owed 100 open billtap [e=- b=- c=-] seeded ap={p30} end={}
  S(0):04-18 → rem 0 / owed 0 S closed [e=0 b=- c=nothing_due@04-18] R7.statement ap={p30} end={}
  R30:05-12 → rem 30 / owed 0 open balance [e=0 b=0@04-18 c=-] R6.failed.reopen FX payment_reopened/high/05-01 ap={} end={p30}
=== return dated only by sent time after zero
  P30:04-05 → rem 70 / owed 100 open billtap [e=- b=- c=-] seeded ap={p30} end={}
  S(0):04-18 → rem 0 / owed 0 S closed [e=0 b=- c=nothing_due@04-18] R7.statement ap={p30} end={}
```

**Coverage:** observed for the listed combinations (seeded payments, fixed bill, confirmation numbers on); `settledAmount` and BillTap-`skipped` holds not run.

---

## Group 2

### Scripts (M06–M08)

Run from a copy of the application root with these files in `src/engine/__tests__/` (`npx jest <file>`; `m07` needs `FORM=own|next`; `m08` needs `REV=c12|f91`). Builders come from the repo's `fixturesA.ts`.

`harness.ts`
```ts
import { decide } from '../decide';
import { applyChanges } from '../state';
import { combineFacts, cycleFacts, findOccurrence } from '../combine';
import { bill, binding, verified, tpl, loc, claim, input, ev, interp, attempt, alloc, openOcc, at } from './fixturesA';

export const K = 'bill-A@2026-05-01';
export const N = 'bill-A@2026-06-01';
export const D = 'dg1';
export type E =
  | { t: 'pay'; id: string; cents: number; date: string }
  | { t: 'ret'; of: string; cents: number; date: string }
  | { t: 'st'; date: string; due?: number; past?: number; dm?: any; sent?: string }
  ;
export const pay = (id: string, cents: number, date: string): E => ({ t: 'pay', id, cents, date });
export const ret = (of: string, cents: number, date: string): E => ({ t: 'ret', of, cents, date });
export const st = (date: string, due?: number, past?: number, dm?: string): E => ({ t: 'st', date, due, past, dm });

export interface Opt { conf?: boolean; kind?: 'fixed' | 'varies'; mode?: 'seeded' | 'engine'; pastClaim?: boolean }

export function init(o: Opt = {}): any {
  const b = bill({ kind: o.kind ?? 'fixed', lastPaid: { amountCents: 10000, paidOn: '2026-04-01' },
    occurrences: [openOcc('bill-A', '2026-05-01', 10000), openOcc('bill-A', '2026-06-01', 10000)] });
  const v = binding({ directoryEntryId: 'e', autoBasis: { templateId: 't', digest: D }, amountLocator: 'loc-paid' });
  const i = input({ bills: [b], bindings: [v], verdict: verified(at('2026-04-01')), now: at('2026-04-01'), events: [] });
  return { bindings: i.bindings, host: i.host, cycles: [], attempts: [], allocations: [], overlays: [], pending: [], _clock: '2026-04-01', _n: 0 };
}

export function claimsOf(e: E, o: Opt) {
  if (e.t === 'pay') return [claim('received', [loc(e.cents, 'paid')], e.date, o.conf === false ? {} : { conf: 'C-' + e.id })];
  if (e.t === 'ret') return [claim('returned', [loc(e.cents, 'paid')], e.date, o.conf === false ? {} : { conf: 'C-' + e.of })];
  const amounts: any[] = [];
  if (e.due !== undefined) amounts.push(tpl(e.due, 'due', D, 'loc-due'));
  if (e.past !== undefined) amounts.push(tpl(e.past, 'past_due', D, 'loc-pastdue'));
  const cs = [claim('statement', amounts, e.date, e.dm ? { dateMeaning: e.dm as any } : {})];
  if (o.pastClaim && e.past !== undefined) cs.push(claim('past_due', [tpl(e.past, 'past_due', D, 'loc-pastdue')], e.date));
  return cs;
}

export function short(c: any): string {
  switch (c.kind) {
    case 'apply_statement': return `apply(${c.occurrence.slice(12)},d=${c.statementDate?.slice(5) ?? '-'},exp=${c.expected ? c.expected.amountCents / 100 : '-'})`;
    case 'set_balance_assertion': return `assert(${c.occurrence.slice(12)},${c.amountCents / 100}@${c.statementDate.slice(5)})`;
    case 'set_closure': return `close(${c.occurrence.slice(12)},${c.closedBy},${c.asOf?.slice(5) ?? '-'})`;
    case 'clear_closure': return `unclose(${c.occurrence.slice(12)})`;
    default: return c.kind;
  }
}

export function step(s: any, e: E, o: Opt = {}): { s: any; log: any } {
  const sent = (e as any).sent ?? e.date;
  const clock = sent > s._clock ? sent : s._clock;
  const n = s._n + 1;
  if (e.t === 'pay' && (o.mode ?? 'seeded') === 'seeded') {
    const a = attempt({ id: e.id, amountCents: e.cents, effectiveDate: e.date, source: 'recorded', ...(o.conf === false ? {} : { confirmationNumber: 'C-' + e.id }) });
    return { s: { ...s, _clock: clock, _n: n, attempts: [...s.attempts, a], allocations: [...s.allocations, alloc('al-' + e.id, e.id, K, e.cents)] }, log: { rules: ['(seeded payment)'], changes: [], cards: [], effects: [] } };
  }
  const base = input({ bills: s.host, bindings: s.bindings, verdict: verified(at(clock)), now: at(clock), events: [ev(0, interp('bnd-A1', claimsOf(e, o)))] });
  const i: any = { ...base, cycles: s.cycles, attempts: s.attempts, allocations: s.allocations, overlays: s.overlays, pending: s.pending,
    observation: { ...base.observation, id: 'obs-' + e.date + '-' + e.t + '-' + ((e as any).due ?? (e as any).cents), sentAt: at(sent, '13:00:00.000') } };
  const ps = decide(i);
  let state: any = { bindings: i.bindings, host: i.host, cycles: i.cycles, attempts: i.attempts, allocations: i.allocations, overlays: i.overlays, pending: i.pending };
  ps.forEach((p, k) => { state = applyChanges(state, p.changes, k); });
  state = JSON.parse(JSON.stringify(state).replace(/"@(\d+):(\d+)"/g, `"d${e.date}${e.t}${(e as any).cents ?? (e as any).due}-$1:$2"`));
  return {
    s: { ...state, _clock: clock, _n: n },
    log: {
      rules: ps.map((p) => p.ruleId), changes: ps.flatMap((p) => p.changes.map(short)),
      cards: ps.flatMap((p) => p.cards.map((c) => `${c.kind}/${c.priority}/${c.occurrences.map((x) => x.slice(12)).join('+')}${c.amountCents === undefined ? '' : '/' + c.amountCents / 100}`)),
      effects: ps.flatMap((p) => p.effects.map((x) => `${x.event}/${x.priority}/${x.occurrence?.slice(12)}`)),
    },
  };
}

export function view(s: any, key = K) {
  const f = findOccurrence(s, key)!;
  const c = combineFacts(f.occurrence, cycleFacts(key, s));
  const cs: any = s.cycles.find((x: any) => x.occurrence === key) ?? {};
  return `rem=${c.remainingCents / 100} owed=${c.owedCents / 100} ${c.settled ? 'SETTLED' : 'open'} basis=${c.basis}` +
    ` [exp=${cs.expected ? cs.expected.amountCents / 100 : '-'} bal=${cs.balanceAssertion ? cs.balanceAssertion.amountCents / 100 + '@' + cs.balanceAssertion.statementDate.slice(5) : '-'}` +
    ` closed=${cs.closedBy ? cs.closedBy + '@' + (cs.closedAsOf?.slice(5) ?? '-') : '-'} stDate=${cs.statementDate?.slice(5) ?? '-'}]` +
    ` applied={${c.countedPayments.map((p) => p.id).join(',')}} ended={${s.attempts.filter((a: any) => a.lifecycle === 'failed').map((a: any) => a.id).join(',')}}`;
}

export function fmt(l: any): string {
  return `rules=${l.rules.join('+')} changes=[${l.changes.join('; ')}] cards=[${l.cards.join(', ')}] effects=[${l.effects.join(', ')}]`;
}

export const label = (e: E): string => e.t === 'pay' ? `P${e.cents / 100}:${e.date.slice(5)}` : e.t === 'ret' ? `R${e.cents / 100}:${e.date.slice(5)}`
  : `S(${e.due === undefined ? '-' : e.due / 100}${e.past === undefined ? '' : ',pd' + e.past / 100}${e.dm ? ',' + e.dm : ''}):${e.date.slice(5)}`;

export function trace(events: E[], o: Opt = {}): { lines: string[]; state: any } {
  let s = init(o);
  const lines: string[] = [];
  events.forEach((e, i) => { const r = step(s, e, o); s = r.s; lines.push(`  ${i + 1}. ${label(e)} -> ${view(s)} || ${fmt(r.log)}`); });
  return { lines, state: s };
}

/** every read order with each return after its own payment */
export function orders(events: E[]): number[][] {
  const out: number[][] = [];
  const go = (used: number[]) => {
    if (used.length === events.length) { out.push(used); return; }
    events.forEach((e, i) => {
      if (used.includes(i)) return;
      if (e.t === 'ret' && !used.some((u) => { const p = events[u]!; return p.t === 'pay' && p.id === e.of; }) && events.some((p) => p.t === 'pay' && p.id === e.of)) return;
      go([...used, i]);
    });
  };
  go([]);
  return out;
}

/** DFS with shared prefixes; calls leaf with order, final state and per-step logs */
export function run(events: E[], o: Opt, leaf: (order: number[], states: any[], logs: any[]) => void): number {
  let count = 0;
  const go = (used: number[], states: any[], logs: any[]) => {
    if (used.length === events.length) { count++; leaf(used, states, logs); return; }
    events.forEach((e, i) => {
      if (used.includes(i)) return;
      if (e.t === 'ret' && events.some((p) => p.t === 'pay' && p.id === e.of) && !used.some((u) => { const p = events[u]!; return p.t === 'pay' && p.id === e.of; })) return;
      const r = step(states.length ? states[states.length - 1] : init(o), e, o);
      go([...used, i], [...states, r.s], [...logs, r.log]);
    });
  };
  go([], [], []);
  return count;
}

export function dist(events: E[], o: Opt = {}, keyf: (s: any) => string = (s) => { const v = view(s); return v; }) {
  const m = new Map<string, { n: number; order: number[] }>();
  const total = run(events, o, (order, states) => {
    const k = keyf(states[states.length - 1]);
    const c = m.get(k);
    if (c) c.n++; else m.set(k, { n: 1, order });
  });
  return { total, m };
}
export const money = (s: any) => view(s).replace(/ \[.*?\]/, '');
```
`m06.test.ts`
```ts
import * as fs from 'fs';
import { K, pay, ret, st, trace, dist, run, money, view, fmt, label, E } from './harness';
const d = (x: string) => '2026-' + x;
export const H1: E[] = [pay('p60', 6000, d('04-14')), pay('p40', 4000, d('04-16')), st(d('04-18'), 0), ret('p40', 4000, d('04-21')),
  st(d('04-24'), 4500), pay('p45', 4500, d('04-26')), st(d('05-10'), 10000, 0), ret('p45', 4500, d('05-12'))];
it('m06', () => {
  const out: string[] = [];
  const H1b = H1.slice(); H1b[6] = st(d('04-28'), 0);
  for (const [name, H] of [['H1', H1], ['H1b(#7=own $0 Apr28)', H1b]] as const) {
    for (const o of [{ conf: true }, { conf: false }, { mode: 'engine' as const }]) {
      out.push(`=== ${name} ${JSON.stringify(o)} listed order`);
      out.push(...trace(H, o).lines);
      const full = dist(H, o);
      const mm = dist(H, o, money);
      out.push(`orders=${full.total}; distinct money results=${mm.m.size}; distinct full (with held fields)=${full.m.size}`);
      for (const [k, v] of [...mm.m].sort((a, b) => b[1].n - a[1].n)) out.push(`  [${v.n}] ${k}  e.g. ${v.order.map((i) => i + 1).join('')}`);
      out.push(' full:');
      for (const [k, v] of [...full.m].sort((a, b) => b[1].n - a[1].n)) out.push(`  [${v.n}] ${k}  e.g. ${v.order.map((i) => i + 1).join('')}`);
      for (const [, v] of [...mm.m]) { out.push(`  trace of order ${v.order.map((i) => i + 1).join('')}:`); out.push(...trace(v.order.map((i) => H[i]!), o).lines); }
      // last $0 read after #8
      const zi = 6; const agg = new Map<string, { n: number; order: string }>(); let cnt = 0;
      run(H, o, (order, states, logs) => {
        const p = order.indexOf(zi); if (p < order.indexOf(7)) return; cnt++;
        const k = `before: ${money(states[p - 1])} | after: ${money(states[p])} | ${fmt(logs[p])}`;
        const c = agg.get(k); if (c) c.n++; else agg.set(k, { n: 1, order: order.map((i) => i + 1).join('') });
      });
      out.push(`#7 read after #8: ${cnt} orders, ${agg.size} distinct (before,after,effect)`);
      for (const [k, v] of [...agg].sort((a, b) => b[1].n - a[1].n)) out.push(`  [${v.n}] ${k} e.g. ${v.order}`);
    }
  }
  fs.writeFileSync('/tmp/p2v20/out_m06.txt', out.join('\n'));
});
```
`m07.test.ts`
```ts
import * as fs from 'fs';
import { pay, ret, st, trace, dist, money, view, label, E } from './harness';
const d = (x: string) => '2026-' + x;
const base = (last: 'next' | 'own'): E[] => [pay('p60', 6000, d('04-14')), pay('p40', 4000, d('04-16')), st(d('04-18'), 0), ret('p40', 4000, d('04-21')),
  st(d('04-24'), 4500), pay('p45', 4500, d('04-26')), last === 'next' ? st(d('05-10'), 10000, 0) : st(d('04-28'), 0), ret('p45', 4500, d('05-12'))];
function variants(form: 'next' | 'own'): [string, E[]][] {
  const h = base(form);
  const sub = (i: number, e: E) => { const x = h.slice(); x[i] = e; return x; };
  const ins = (e: E) => { const x = h.slice(); x.splice(6, 0, e); return x; };
  const extra = form === 'next' ? d('04-30') : d('04-27');
  const out: [string, E[]][] = [
    ['base', h], ['a #5=100', sub(4, st(d('04-24'), 10000))], ['b #5=105', sub(4, st(d('04-24'), 10500))], ['c #5=40', sub(4, st(d('04-24'), 4000))],
    ['d no #3', h.filter((_, i) => i !== 2)], ['e extra own $30 ' + extra.slice(5), ins(st(extra, 3000))], ['e extra own $60 ' + extra.slice(5), ins(st(extra, 6000))],
    ['f #5 due-dated(05-01), sent 04-24', sub(4, { t: 'st', date: d('05-01'), sent: d('04-24'), due: 4500, dm: 'due' })],
  ];
  if (form === 'own') out.push(['g last $0 also 04-24', sub(6, st(d('04-24'), 0))]);
  return out;
}
it('m07', () => {
  const out: string[] = [];
  const only = process.env.FORM as any;
  for (const form of [only] as const) {
    for (const [name, H] of variants(form)) {
      for (const conf of [true, false]) {
        const mm = dist(H, { conf }, money);
        out.push(`=== form=${form} ${name} conf=${conf}: emails ${H.map((e, i) => `${i + 1}=${label(e)}`).join(' ')}; orders=${mm.total}`);
        for (const [k, v] of [...mm.m].sort((a, b) => b[1].n - a[1].n)) {
          out.push(`  [${v.n}] ${k}  e.g. ${v.order.map((i) => i + 1).join('')}`);
          out.push(...trace(v.order.map((i) => H[i]!), { conf }).lines.map((l) => '    ' + l));
        }
        { out.push('  listed order:'); out.push(...trace(H, { conf }).lines.map((l) => '    ' + l)); }
      }
    }
  }
  fs.writeFileSync(`/tmp/p2v20/out_m07_${only}.txt`, out.join('\n'));
}, 3000000);
```
`m08.test.ts`
```ts
import * as fs from 'fs';
import { pay, ret, st, trace, dist, money, view, label, E } from './harness';
const d = (x: string) => '2026-' + x;
const S1 = st(d('04-02'), 10000);
const H: [string, E[]][] = [
  ['H2', [S1, pay('p60', 6000, d('04-14')), st(d('04-20'), 4000)]],
  ['H3', [S1, pay('p100', 10000, d('04-14')), st(d('04-20'), 10000)]],
  ['H4', [S1, st(d('04-20'), 8000)]],
  ...[6000, 10000].flatMap((p): [string, E[]][] => [
    [`H5 pay${p / 100}@04-02 none`, [S1, pay('p', p, d('04-02'))]],
    [`H5 pay${p / 100}@04-02 then remainder`, [S1, pay('p', p, d('04-02')), st(d('04-20'), 10000 - p)]],
    [`H5 pay${p / 100}@04-02 then 100`, [S1, pay('p', p, d('04-02')), st(d('04-20'), 10000)]],
  ]),
  ['H6', [S1, pay('p60', 6000, d('04-14')), st(d('04-20'), 10000)]],
  ['H7', [S1, pay('p60', 6000, d('04-14')), st(d('04-20'), 4000), st(d('04-28'), 0), ret('p60', 6000, d('05-02'))]],
  ['H8', [S1, pay('p60', 6000, d('04-14')), st(d('04-14'), 4000)]],
];
it('m08', () => {
  const out: string[] = [];
  for (const kind of ['fixed', 'varies'] as const) {
    for (const mode of ['seeded', 'engine'] as const) {
      for (const [name, h] of H) {
        const mm = dist(h, { kind, mode }, money);
        out.push(`=== ${kind} ${mode} ${name}: ${h.map((e, i) => `${i + 1}=${label(e)}`).join(' ')}; orders=${mm.total}`);
        out.push(...trace(h, { kind, mode }).lines);
        for (const [k, v] of [...mm.m].sort((a, b) => b[1].n - a[1].n)) {
          out.push(`  [${v.n}] ${k}  e.g. ${v.order.map((i) => i + 1).join('')}`);
          if (v.order.some((x, i) => x !== i)) out.push(...trace(v.order.map((i) => h[i]!), { kind, mode }).lines.map((l) => '      ' + l));
        }
      }
    }
  }
  fs.writeFileSync(`/tmp/p2v20/out_m08_${process.env.REV}.txt`, out.join('\n'));
}, 600000);
```

### M06 · H1

**Summary (observed, all 10,080 orders each, c12, fixed bill).**

| Form | mode | distinct money results (count) |
|---|---|---|
| H1 (#7 next, $0 past due) | seeded, conf | rem 45/owed 45 (6360); 45/100 (3360); 45/0 (360); all open, balance |
| H1 | seeded, no conf | all settled, rem 0; owed 45 (5988), 0 closed (3396), 100 (624), 0 balance (72) |
| H1 | engine | rem 0 closed (6720); rem 45 (1848, 1512 — differing in which payments are recorded) |
| H1b (#7 own $0 Apr 28) | seeded, conf | **rem 45/owed 0 open in every order** |
| H1b | seeded, no conf | rem 0 closed in every order |
| H1b | engine | rem 0 closed (8400); rem 45/owed 0 (1680) |

Within H1 seeded+conf the **remaining** amount is 45 in every order and `owed` depends on read order. Without confirmation numbers the May-12 return ties to no payment (the watch ends May 11) and alerts on the **June** cycle; K stays settled.

#### H1 {"conf":true}

Listed order, after each email:

```
P60:04-14 → rem 40 / owed 100 open billtap [e=- b=- c=-] seeded ap={p60} end={}
P40:04-16 → rem 0 / owed 100 S billtap [e=- b=- c=-] seeded ap={p60,p40} end={}
S(0):04-18 → rem 0 / owed 0 S closed [e=0 b=- c=nothing_due@04-18] R7.statement ap={p60,p40} end={}
R40:04-21 → rem 40 / owed 0 open balance [e=0 b=0@04-18 c=-] R6.failed.reopen FX payment_reopened/high/05-01 ap={p60} end={p40}
S(45):04-24 → rem 45 / owed 45 open balance [e=45 b=45@04-24 c=-] R7.statement ap={p60} end={p40}
P45:04-26 → rem 0 / owed 45 S balance [e=45 b=45@04-24 c=-] seeded ap={p60,p45} end={p40}
S(100,pd0):05-10 → rem 0 / owed 45 S balance [e=45 b=0@05-10 c=-] R7.statement ap={p60,p45} end={p40}
R45:05-12 → rem 45 / owed 45 open balance [e=45 b=0@05-10 c=-] R6.failed.reopen FX payment_reopened/high/05-01 ap={p60} end={p40,p45}
```

orders=10080; distinct money results=3; distinct full (with held fields)=4

Final results (count of orders, result, one order):

```
[6360] rem=45 owed=45 open basis=balance applied={p60} ended={p40,p45}  e.g. 12345678
[3360] rem=45 owed=100 open basis=balance applied={p60} ended={p40,p45}  e.g. 12467358
[360] rem=45 owed=0 open basis=balance applied={p60} ended={p40,p45}  e.g. 12346758
```

Same, split by held fields:

```
[5040] rem=45 owed=45 open basis=balance [exp=45 bal=0@05-10 closed=- stDate=04-24] applied={p60} ended={p40,p45}  e.g. 12345678
[3360] rem=45 owed=100 open basis=balance [exp=- bal=0@05-10 closed=- stDate=04-24] applied={p60} ended={p40,p45}  e.g. 12467358
[1320] rem=45 owed=45 open basis=balance [exp=45 bal=45@04-24 closed=- stDate=04-24] applied={p60} ended={p40,p45}  e.g. 12364758
[360] rem=45 owed=0 open basis=balance [exp=0 bal=0@05-10 closed=- stDate=04-24] applied={p60} ended={p40,p45}  e.g. 12346758
```

One full order per distinct final result:

```
trace of order 12345678:
  P60:04-14 → rem 40 / owed 100 open billtap [e=- b=- c=-] seeded ap={p60} end={}
  P40:04-16 → rem 0 / owed 100 S billtap [e=- b=- c=-] seeded ap={p60,p40} end={}
  S(0):04-18 → rem 0 / owed 0 S closed [e=0 b=- c=nothing_due@04-18] R7.statement ap={p60,p40} end={}
  R40:04-21 → rem 40 / owed 0 open balance [e=0 b=0@04-18 c=-] R6.failed.reopen FX payment_reopened/high/05-01 ap={p60} end={p40}
  S(45):04-24 → rem 45 / owed 45 open balance [e=45 b=45@04-24 c=-] R7.statement ap={p60} end={p40}
  P45:04-26 → rem 0 / owed 45 S balance [e=45 b=45@04-24 c=-] seeded ap={p60,p45} end={p40}
  S(100,pd0):05-10 → rem 0 / owed 45 S balance [e=45 b=0@05-10 c=-] R7.statement ap={p60,p45} end={p40}
  R45:05-12 → rem 45 / owed 45 open balance [e=45 b=0@05-10 c=-] R6.failed.reopen FX payment_reopened/high/05-01 ap={p60} end={p40,p45}
trace of order 12346758:
  P60:04-14 → rem 40 / owed 100 open billtap [e=- b=- c=-] seeded ap={p60} end={}
  P40:04-16 → rem 0 / owed 100 S billtap [e=- b=- c=-] seeded ap={p60,p40} end={}
  S(0):04-18 → rem 0 / owed 0 S closed [e=0 b=- c=nothing_due@04-18] R7.statement ap={p60,p40} end={}
  R40:04-21 → rem 40 / owed 0 open balance [e=0 b=0@04-18 c=-] R6.failed.reopen FX payment_reopened/high/05-01 ap={p60} end={p40}
  P45:04-26 → rem 0 / owed 0 S balance [e=0 b=0@04-18 c=-] seeded ap={p60,p45} end={p40}
  S(100,pd0):05-10 → rem 0 / owed 0 S balance [e=0 b=0@05-10 c=-] R7.statement ap={p60,p45} end={p40}
  S(45):04-24 → rem 0 / owed 0 S balance [e=0 b=0@05-10 c=-] R7.statement ap={p60,p45} end={p40}
  R45:05-12 → rem 45 / owed 0 open balance [e=0 b=0@05-10 c=-] R6.failed.reopen FX payment_reopened/high/05-01 ap={p60} end={p40,p45}
trace of order 12467358:
  P60:04-14 → rem 40 / owed 100 open billtap [e=- b=- c=-] seeded ap={p60} end={}
  P40:04-16 → rem 0 / owed 100 S billtap [e=- b=- c=-] seeded ap={p60,p40} end={}
  R40:04-21 → rem 40 / owed 100 open billtap [e=- b=- c=-] R6.failed.reopen FX payment_reopened/high/05-01 ap={p60} end={p40}
  P45:04-26 → rem 0 / owed 100 S billtap [e=- b=- c=-] seeded ap={p60,p45} end={p40}
  S(100,pd0):05-10 → rem 0 / owed 100 S balance [e=- b=0@05-10 c=-] R7.statement ap={p60,p45} end={p40}
  S(0):04-18 → rem 0 / owed 100 S balance [e=- b=0@05-10 c=-] R7.statement ap={p60,p45} end={p40}
  S(45):04-24 → rem 0 / owed 100 S balance [e=- b=0@05-10 c=-] R7.statement ap={p60,p45} end={p40}
  R45:05-12 → rem 45 / owed 100 open balance [e=- b=0@05-10 c=-] R6.failed.reopen FX payment_reopened/high/05-01 ap={p60} end={p40,p45}
```

Last $0 (#7) read after #8: 3360 orders, 24 distinct (before,after,effect). The five largest groups (all are in `raw/out_m06.txt`):

```
[810] before: rem=0 owed=45 SETTLED basis=expected applied={p60} ended={p40,p45} | after: rem=45 owed=45 open basis=balance applied={p60} ended={p40,p45} | changes=[apply(06-01,d=05-10,exp=100); assert(05-01,0@05-10)] cards=[] effects=[] e.g. 12453687
[630] before: rem=45 owed=45 open basis=balance applied={p60} ended={p40,p45} | after: rem=45 owed=45 open basis=balance applied={p60} ended={p40,p45} | changes=[apply(06-01,d=05-10,exp=100); assert(05-01,0@05-10)] cards=[] effects=[] e.g. 12345687
[300] before: rem=0 owed=45 SETTLED basis=expected applied={p60,p40} ended={p45} | after: rem=45 owed=45 open basis=balance applied={p60,p40} ended={p45} | changes=[apply(06-01,d=05-10,exp=100); assert(05-01,0@05-10)] cards=[] effects=[] e.g. 12536874
[180] before: rem=40 owed=0 open basis=balance applied={p60} ended={p40,p45} | after: rem=45 owed=0 open basis=balance applied={p60} ended={p40,p45} | changes=[apply(06-01,d=05-10,exp=100); assert(05-01,0@05-10)] cards=[] effects=[] e.g. 12346875
[180] before: rem=45 owed=45 open basis=balance applied={p60,p40} ended={p45} | after: rem=45 owed=45 open basis=balance applied={p60,p40} ended={p45} | changes=[apply(06-01,d=05-10,exp=100); assert(05-01,0@05-10)] cards=[] effects=[] e.g. 12356874
```

#### H1 {"conf":false}

Listed order, after each email:

```
P60:04-14 → rem 40 / owed 100 open billtap [e=- b=- c=-] seeded ap={p60} end={}
P40:04-16 → rem 0 / owed 100 S billtap [e=- b=- c=-] seeded ap={p60,p40} end={}
S(0):04-18 → rem 0 / owed 0 S closed [e=0 b=- c=nothing_due@04-18] R7.statement ap={p60,p40} end={}
R40:04-21 → rem 40 / owed 0 open balance [e=0 b=0@04-18 c=-] R6.failed.reopen FX payment_reopened/high/05-01 ap={p60} end={p40}
S(45):04-24 → rem 45 / owed 45 open balance [e=45 b=45@04-24 c=-] R7.statement ap={p60} end={p40}
P45:04-26 → rem 0 / owed 45 S balance [e=45 b=45@04-24 c=-] seeded ap={p60,p45} end={p40}
S(100,pd0):05-10 → rem 0 / owed 45 S balance [e=45 b=0@05-10 c=-] R7.statement ap={p60,p45} end={p40}
R45:05-12 → rem 0 / owed 45 S balance [e=45 b=0@05-10 c=-] R6.open.alert FX payment_failed/high/06-01 ap={p60,p45} end={p40}
```

orders=10080; distinct money results=4; distinct full (with held fields)=8

Final results (count of orders, result, one order):

```
[5988] rem=0 owed=45 SETTLED basis=balance applied={p60,p45} ended={p40}  e.g. 12345678
[3396] rem=0 owed=0 SETTLED basis=closed applied={p60,p45} ended={p40}  e.g. 12345768
[624] rem=0 owed=100 SETTLED basis=balance applied={p60,p45} ended={p40}  e.g. 12467358
[72] rem=0 owed=0 SETTLED basis=balance applied={p60,p45} ended={p40}  e.g. 12346758
```

Same, split by held fields:

```
[4452] rem=0 owed=45 SETTLED basis=balance [exp=45 bal=0@05-10 closed=- stDate=04-24] applied={p60,p45} ended={p40}  e.g. 12345678
[2736] rem=0 owed=0 SETTLED basis=closed [exp=- bal=- closed=settled_per_statement@05-10 stDate=04-24] applied={p60,p45} ended={p40}  e.g. 12473568
[1536] rem=0 owed=45 SETTLED basis=balance [exp=45 bal=45@04-24 closed=- stDate=04-24] applied={p60,p45} ended={p40}  e.g. 12364758
[624] rem=0 owed=100 SETTLED basis=balance [exp=- bal=0@05-10 closed=- stDate=04-24] applied={p60,p45} ended={p40}  e.g. 12467358
[420] rem=0 owed=0 SETTLED basis=closed [exp=45 bal=- closed=settled_per_statement@05-10 stDate=04-24] applied={p60,p45} ended={p40}  e.g. 24537168
[168] rem=0 owed=0 SETTLED basis=closed [exp=45 bal=45@04-24 closed=settled_per_statement@05-10 stDate=04-24] applied={p60,p45} ended={p40}  e.g. 12345768
[72] rem=0 owed=0 SETTLED basis=balance [exp=0 bal=0@05-10 closed=- stDate=04-24] applied={p60,p45} ended={p40}  e.g. 12346758
[72] rem=0 owed=0 SETTLED basis=closed [exp=0 bal=0@04-18 closed=settled_per_statement@05-10 stDate=04-24] applied={p60,p45} ended={p40}  e.g. 12347568
```

One full order per distinct final result:

```
trace of order 12345678:
  P60:04-14 → rem 40 / owed 100 open billtap [e=- b=- c=-] seeded ap={p60} end={}
  P40:04-16 → rem 0 / owed 100 S billtap [e=- b=- c=-] seeded ap={p60,p40} end={}
  S(0):04-18 → rem 0 / owed 0 S closed [e=0 b=- c=nothing_due@04-18] R7.statement ap={p60,p40} end={}
  R40:04-21 → rem 40 / owed 0 open balance [e=0 b=0@04-18 c=-] R6.failed.reopen FX payment_reopened/high/05-01 ap={p60} end={p40}
  S(45):04-24 → rem 45 / owed 45 open balance [e=45 b=45@04-24 c=-] R7.statement ap={p60} end={p40}
  P45:04-26 → rem 0 / owed 45 S balance [e=45 b=45@04-24 c=-] seeded ap={p60,p45} end={p40}
  S(100,pd0):05-10 → rem 0 / owed 45 S balance [e=45 b=0@05-10 c=-] R7.statement ap={p60,p45} end={p40}
  R45:05-12 → rem 0 / owed 45 S balance [e=45 b=0@05-10 c=-] R6.open.alert FX payment_failed/high/06-01 ap={p60,p45} end={p40}
trace of order 12345768:
  P60:04-14 → rem 40 / owed 100 open billtap [e=- b=- c=-] seeded ap={p60} end={}
  P40:04-16 → rem 0 / owed 100 S billtap [e=- b=- c=-] seeded ap={p60,p40} end={}
  S(0):04-18 → rem 0 / owed 0 S closed [e=0 b=- c=nothing_due@04-18] R7.statement ap={p60,p40} end={}
  R40:04-21 → rem 40 / owed 0 open balance [e=0 b=0@04-18 c=-] R6.failed.reopen FX payment_reopened/high/05-01 ap={p60} end={p40}
  S(45):04-24 → rem 45 / owed 45 open balance [e=45 b=45@04-24 c=-] R7.statement ap={p60} end={p40}
  S(100,pd0):05-10 → rem 0 / owed 0 S closed [e=45 b=45@04-24 c=settled_per_statement@05-10] R7.statement ap={p60} end={p40}
  P45:04-26 → rem 0 / owed 0 S closed [e=45 b=45@04-24 c=settled_per_statement@05-10] seeded ap={p60,p45} end={p40}
  R45:05-12 → rem 0 / owed 0 S closed [e=45 b=45@04-24 c=settled_per_statement@05-10] R6.open.alert FX payment_failed/high/06-01 ap={p60,p45} end={p40}
trace of order 12346758:
  P60:04-14 → rem 40 / owed 100 open billtap [e=- b=- c=-] seeded ap={p60} end={}
  P40:04-16 → rem 0 / owed 100 S billtap [e=- b=- c=-] seeded ap={p60,p40} end={}
  S(0):04-18 → rem 0 / owed 0 S closed [e=0 b=- c=nothing_due@04-18] R7.statement ap={p60,p40} end={}
  R40:04-21 → rem 40 / owed 0 open balance [e=0 b=0@04-18 c=-] R6.failed.reopen FX payment_reopened/high/05-01 ap={p60} end={p40}
  P45:04-26 → rem 0 / owed 0 S balance [e=0 b=0@04-18 c=-] seeded ap={p60,p45} end={p40}
  S(100,pd0):05-10 → rem 0 / owed 0 S balance [e=0 b=0@05-10 c=-] R7.statement ap={p60,p45} end={p40}
  S(45):04-24 → rem 0 / owed 0 S balance [e=0 b=0@05-10 c=-] R7.statement ap={p60,p45} end={p40}
  R45:05-12 → rem 0 / owed 0 S balance [e=0 b=0@05-10 c=-] R6.open.alert FX payment_failed/high/06-01 ap={p60,p45} end={p40}
trace of order 12467358:
  P60:04-14 → rem 40 / owed 100 open billtap [e=- b=- c=-] seeded ap={p60} end={}
  P40:04-16 → rem 0 / owed 100 S billtap [e=- b=- c=-] seeded ap={p60,p40} end={}
  R40:04-21 → rem 40 / owed 100 open billtap [e=- b=- c=-] R6.failed.reopen FX payment_reopened/high/05-01 ap={p60} end={p40}
  P45:04-26 → rem 0 / owed 100 S billtap [e=- b=- c=-] seeded ap={p60,p45} end={p40}
  S(100,pd0):05-10 → rem 0 / owed 100 S balance [e=- b=0@05-10 c=-] R7.statement ap={p60,p45} end={p40}
  S(0):04-18 → rem 0 / owed 100 S balance [e=- b=0@05-10 c=-] R7.statement ap={p60,p45} end={p40}
  S(45):04-24 → rem 0 / owed 100 S balance [e=- b=0@05-10 c=-] R7.statement ap={p60,p45} end={p40}
  R45:05-12 → rem 0 / owed 100 S balance [e=- b=0@05-10 c=-] R6.open.alert FX payment_failed/high/06-01 ap={p60,p45} end={p40}
```

Last $0 (#7) read after #8: 3360 orders, 26 distinct (before,after,effect). The five largest groups (all are in `raw/out_m06.txt`):

```
[810] before: rem=0 owed=45 SETTLED basis=expected applied={p60,p45} ended={p40} | after: rem=0 owed=45 SETTLED basis=balance applied={p60,p45} ended={p40} | changes=[apply(06-01,d=05-10,exp=100); assert(05-01,0@05-10)] cards=[] effects=[] e.g. 12453687
[630] before: rem=0 owed=45 SETTLED basis=balance applied={p60,p45} ended={p40} | after: rem=0 owed=45 SETTLED basis=balance applied={p60,p45} ended={p40} | changes=[apply(06-01,d=05-10,exp=100); assert(05-01,0@05-10)] cards=[] effects=[] e.g. 12345687
[300] before: rem=0 owed=45 SETTLED basis=expected applied={p60,p40,p45} ended={} | after: rem=0 owed=45 SETTLED basis=balance applied={p60,p40,p45} ended={} | changes=[apply(06-01,d=05-10,exp=100); assert(05-01,0@05-10)] cards=[] effects=[] e.g. 12536874
[180] before: rem=0 owed=45 SETTLED basis=balance applied={p60,p40,p45} ended={} | after: rem=0 owed=45 SETTLED basis=balance applied={p60,p40,p45} ended={} | changes=[apply(06-01,d=05-10,exp=100); assert(05-01,0@05-10)] cards=[] effects=[] e.g. 12356874
[162] before: rem=0 owed=0 SETTLED basis=closed applied={p60,p45} ended={p40} | after: rem=0 owed=0 SETTLED basis=closed applied={p60,p45} ended={p40} | changes=[apply(06-01,d=05-10,exp=100)] cards=[] effects=[] e.g. 12364875
```

#### H1 {"mode":"engine"}

Listed order, after each email:

```
P60:04-14 → rem 100 / owed 100 open billtap [e=- b=- c=-] R9.ask CARD partial/medium/05-01/60
P40:04-16 → rem 100 / owed 100 open billtap [e=- b=- c=-] R9.ask CARD partial/medium/05-01/40
S(0):04-18 → rem 0 / owed 0 S closed [e=0 b=- c=nothing_due@04-18] R7.statement
R40:04-21 → rem 0 / owed 0 S closed [e=0 b=- c=nothing_due@04-18] R6.failed.reconcile CARD which_payment_failed/medium/05-01/40 FX payment_needs_review/medium/05-01
S(45):04-24 → rem 45 / owed 45 open balance [e=45 b=45@04-24 c=-] R7.statement
P45:04-26 → rem 0 / owed 45 S balance [e=45 b=45@04-24 c=-] R9.auto CARD payment_row/low/05-01/45 FX payment_confirmed/silent/05-01 ap={auto45@04-26} end={}
S(100,pd0):05-10 → rem 0 / owed 45 S balance [e=45 b=0@05-10 c=-] R7.statement ap={auto45@04-26} end={}
R45:05-12 → rem 45 / owed 45 open balance [e=45 b=0@05-10 c=-] R6.failed.reopen FX payment_reopened/high/05-01 ap={} end={auto45@04-26}
```

orders=10080; distinct money results=3; distinct full (with held fields)=6

Final results (count of orders, result, one order):

```
[6720] rem=0 owed=0 SETTLED basis=closed applied={} ended={}  e.g. 12345768
[1848] rem=45 owed=45 open basis=balance applied={} ended={d2026-04-26pay4500-0:0}  e.g. 12345678
[1512] rem=45 owed=45 open basis=balance applied={} ended={}  e.g. 12346758
```

Same, split by held fields:

```
[3360] rem=0 owed=0 SETTLED basis=closed [exp=- bal=- closed=settled_per_statement@05-10 stDate=04-24] applied={} ended={}  e.g. 12467358
[2016] rem=0 owed=0 SETTLED basis=closed [exp=45 bal=- closed=settled_per_statement@05-10 stDate=04-24] applied={} ended={}  e.g. 12453768
[1680] rem=45 owed=45 open basis=balance [exp=45 bal=0@05-10 closed=- stDate=04-24] applied={} ended={auto45@04-26}  e.g. 12345678
[1512] rem=45 owed=45 open basis=balance [exp=45 bal=45@04-24 closed=- stDate=04-24] applied={} ended={}  e.g. 12346758
[1344] rem=0 owed=0 SETTLED basis=closed [exp=45 bal=45@04-24 closed=settled_per_statement@05-10 stDate=04-24] applied={} ended={}  e.g. 12345768
[168] rem=45 owed=45 open basis=balance [exp=45 bal=45@04-24 closed=- stDate=04-24] applied={} ended={auto45@04-26}  e.g. 12347568
```

One full order per distinct final result:

```
trace of order 12345678:
  P60:04-14 → rem 100 / owed 100 open billtap [e=- b=- c=-] R9.ask CARD partial/medium/05-01/60
  P40:04-16 → rem 100 / owed 100 open billtap [e=- b=- c=-] R9.ask CARD partial/medium/05-01/40
  S(0):04-18 → rem 0 / owed 0 S closed [e=0 b=- c=nothing_due@04-18] R7.statement
  R40:04-21 → rem 0 / owed 0 S closed [e=0 b=- c=nothing_due@04-18] R6.failed.reconcile CARD which_payment_failed/medium/05-01/40 FX payment_needs_review/medium/05-01
  S(45):04-24 → rem 45 / owed 45 open balance [e=45 b=45@04-24 c=-] R7.statement
  P45:04-26 → rem 0 / owed 45 S balance [e=45 b=45@04-24 c=-] R9.auto CARD payment_row/low/05-01/45 FX payment_confirmed/silent/05-01 ap={auto45@04-26} end={}
  S(100,pd0):05-10 → rem 0 / owed 45 S balance [e=45 b=0@05-10 c=-] R7.statement ap={auto45@04-26} end={}
  R45:05-12 → rem 45 / owed 45 open balance [e=45 b=0@05-10 c=-] R6.failed.reopen FX payment_reopened/high/05-01 ap={} end={auto45@04-26}
trace of order 12345768:
  P60:04-14 → rem 100 / owed 100 open billtap [e=- b=- c=-] R9.ask CARD partial/medium/05-01/60
  P40:04-16 → rem 100 / owed 100 open billtap [e=- b=- c=-] R9.ask CARD partial/medium/05-01/40
  S(0):04-18 → rem 0 / owed 0 S closed [e=0 b=- c=nothing_due@04-18] R7.statement
  R40:04-21 → rem 0 / owed 0 S closed [e=0 b=- c=nothing_due@04-18] R6.failed.reconcile CARD which_payment_failed/medium/05-01/40 FX payment_needs_review/medium/05-01
  S(45):04-24 → rem 45 / owed 45 open balance [e=45 b=45@04-24 c=-] R7.statement
  S(100,pd0):05-10 → rem 0 / owed 0 S closed [e=45 b=45@04-24 c=settled_per_statement@05-10] R7.statement
  P45:04-26 → rem 0 / owed 0 S closed [e=45 b=45@04-24 c=settled_per_statement@05-10] R9.ask CARD early_payment/medium/06-01/45
  R45:05-12 → rem 0 / owed 0 S closed [e=45 b=45@04-24 c=settled_per_statement@05-10] R6.open.alert FX payment_failed/high/06-01
trace of order 12346758:
  P60:04-14 → rem 100 / owed 100 open billtap [e=- b=- c=-] R9.ask CARD partial/medium/05-01/60
  P40:04-16 → rem 100 / owed 100 open billtap [e=- b=- c=-] R9.ask CARD partial/medium/05-01/40
  S(0):04-18 → rem 0 / owed 0 S closed [e=0 b=- c=nothing_due@04-18] R7.statement
  R40:04-21 → rem 0 / owed 0 S closed [e=0 b=- c=nothing_due@04-18] R6.failed.reconcile CARD which_payment_failed/medium/05-01/40 FX payment_needs_review/medium/05-01
  P45:04-26 → rem 0 / owed 0 S closed [e=0 b=- c=nothing_due@04-18] R9.ask CARD early_payment/medium/06-01/45
  S(100,pd0):05-10 → rem 0 / owed 0 S closed [e=0 b=- c=nothing_due@04-18] R7.statement
  S(45):04-24 → rem 45 / owed 45 open balance [e=45 b=45@04-24 c=-] R7.statement
  R45:05-12 → rem 45 / owed 45 open balance [e=45 b=45@04-24 c=-] R6.open.alert FX payment_failed/high/06-01
```

Last $0 (#7) read after #8: 3360 orders, 6 distinct (before,after,effect). The five largest groups (all are in `raw/out_m06.txt`):

```
[840] before: rem=45 owed=45 open basis=balance applied={} ended={} | after: rem=0 owed=0 SETTLED basis=closed applied={} ended={} | changes=[apply(06-01,d=05-10,exp=100); close(05-01,settled_per_statement,05-10)] cards=[] effects=[] e.g. 12346587
[840] before: rem=45 owed=45 open basis=expected applied={} ended={} | after: rem=0 owed=0 SETTLED basis=closed applied={} ended={} | changes=[apply(06-01,d=05-10,exp=100); close(05-01,settled_per_statement,05-10)] cards=[] effects=[] e.g. 12465387
[672] before: rem=45 owed=45 open basis=expected applied={} ended={auto45@04-26} | after: rem=45 owed=45 open basis=balance applied={} ended={auto45@04-26} | changes=[apply(06-01,d=05-10,exp=100); assert(05-01,0@05-10)] cards=[] effects=[] e.g. 12453687
[504] before: rem=0 owed=0 SETTLED basis=closed applied={} ended={} | after: rem=0 owed=0 SETTLED basis=closed applied={} ended={} | changes=[apply(06-01,d=05-10,exp=100)] cards=[] effects=[] e.g. 12346875
[336] before: rem=100 owed=100 open basis=billtap applied={} ended={} | after: rem=0 owed=0 SETTLED basis=closed applied={} ended={} | changes=[apply(06-01,d=05-10,exp=100); update_binding; close(05-01,settled_per_statement,05-10)] cards=[] effects=[] e.g. 12468735
```

#### H1b(#7=own $0 Apr28) {"conf":true}

Listed order, after each email:

```
P60:04-14 → rem 40 / owed 100 open billtap [e=- b=- c=-] seeded ap={p60} end={}
P40:04-16 → rem 0 / owed 100 S billtap [e=- b=- c=-] seeded ap={p60,p40} end={}
S(0):04-18 → rem 0 / owed 0 S closed [e=0 b=- c=nothing_due@04-18] R7.statement ap={p60,p40} end={}
R40:04-21 → rem 40 / owed 0 open balance [e=0 b=0@04-18 c=-] R6.failed.reopen FX payment_reopened/high/05-01 ap={p60} end={p40}
S(45):04-24 → rem 45 / owed 45 open balance [e=45 b=45@04-24 c=-] R7.statement ap={p60} end={p40}
P45:04-26 → rem 0 / owed 45 S balance [e=45 b=45@04-24 c=-] seeded ap={p60,p45} end={p40}
S(0):04-28 → rem 0 / owed 0 S closed [e=0 b=0@04-28 c=nothing_due@04-28] R7.statement ap={p60,p45} end={p40}
R45:05-12 → rem 45 / owed 0 open balance [e=0 b=0@04-28 c=-] R6.failed.reopen FX payment_reopened/high/05-01 ap={p60} end={p40,p45}
```

orders=10080; distinct money results=1; distinct full (with held fields)=1

Final results (count of orders, result, one order):

```
[10080] rem=45 owed=0 open basis=balance applied={p60} ended={p40,p45}  e.g. 12345678
```

Same, split by held fields:

```
[10080] rem=45 owed=0 open basis=balance [exp=0 bal=0@04-28 closed=- stDate=04-28] applied={p60} ended={p40,p45}  e.g. 12345678
```

One full order per distinct final result:

```
trace of order 12345678:
  P60:04-14 → rem 40 / owed 100 open billtap [e=- b=- c=-] seeded ap={p60} end={}
  P40:04-16 → rem 0 / owed 100 S billtap [e=- b=- c=-] seeded ap={p60,p40} end={}
  S(0):04-18 → rem 0 / owed 0 S closed [e=0 b=- c=nothing_due@04-18] R7.statement ap={p60,p40} end={}
  R40:04-21 → rem 40 / owed 0 open balance [e=0 b=0@04-18 c=-] R6.failed.reopen FX payment_reopened/high/05-01 ap={p60} end={p40}
  S(45):04-24 → rem 45 / owed 45 open balance [e=45 b=45@04-24 c=-] R7.statement ap={p60} end={p40}
  P45:04-26 → rem 0 / owed 45 S balance [e=45 b=45@04-24 c=-] seeded ap={p60,p45} end={p40}
  S(0):04-28 → rem 0 / owed 0 S closed [e=0 b=0@04-28 c=nothing_due@04-28] R7.statement ap={p60,p45} end={p40}
  R45:05-12 → rem 45 / owed 0 open balance [e=0 b=0@04-28 c=-] R6.failed.reopen FX payment_reopened/high/05-01 ap={p60} end={p40,p45}
```

Last $0 (#7) read after #8: 3360 orders, 24 distinct (before,after,effect). The five largest groups (all are in `raw/out_m06.txt`):

```
[810] before: rem=0 owed=45 SETTLED basis=expected applied={p60} ended={p40,p45} | after: rem=45 owed=0 open basis=balance applied={p60} ended={p40,p45} | changes=[apply(05-01,d=04-28,exp=0); assert(05-01,0@04-28)] cards=[] effects=[] e.g. 12453687
[630] before: rem=45 owed=45 open basis=balance applied={p60} ended={p40,p45} | after: rem=45 owed=0 open basis=balance applied={p60} ended={p40,p45} | changes=[apply(05-01,d=04-28,exp=0); assert(05-01,0@04-28)] cards=[] effects=[] e.g. 12345687
[300] before: rem=0 owed=45 SETTLED basis=expected applied={p60,p40} ended={p45} | after: rem=45 owed=0 open basis=balance applied={p60,p40} ended={p45} | changes=[apply(05-01,d=04-28,exp=0); assert(05-01,0@04-28)] cards=[] effects=[] e.g. 12536874
[180] before: rem=40 owed=0 open basis=balance applied={p60} ended={p40,p45} | after: rem=45 owed=0 open basis=balance applied={p60} ended={p40,p45} | changes=[apply(05-01,d=04-28,exp=0); assert(05-01,0@04-28)] cards=[] effects=[] e.g. 12346875
[180] before: rem=45 owed=45 open basis=balance applied={p60,p40} ended={p45} | after: rem=45 owed=0 open basis=balance applied={p60,p40} ended={p45} | changes=[apply(05-01,d=04-28,exp=0); assert(05-01,0@04-28)] cards=[] effects=[] e.g. 12356874
```

#### H1b(#7=own $0 Apr28) {"conf":false}

Listed order, after each email:

```
P60:04-14 → rem 40 / owed 100 open billtap [e=- b=- c=-] seeded ap={p60} end={}
P40:04-16 → rem 0 / owed 100 S billtap [e=- b=- c=-] seeded ap={p60,p40} end={}
S(0):04-18 → rem 0 / owed 0 S closed [e=0 b=- c=nothing_due@04-18] R7.statement ap={p60,p40} end={}
R40:04-21 → rem 40 / owed 0 open balance [e=0 b=0@04-18 c=-] R6.failed.reopen FX payment_reopened/high/05-01 ap={p60} end={p40}
S(45):04-24 → rem 45 / owed 45 open balance [e=45 b=45@04-24 c=-] R7.statement ap={p60} end={p40}
P45:04-26 → rem 0 / owed 45 S balance [e=45 b=45@04-24 c=-] seeded ap={p60,p45} end={p40}
S(0):04-28 → rem 0 / owed 0 S closed [e=0 b=0@04-28 c=nothing_due@04-28] R7.statement ap={p60,p45} end={p40}
R45:05-12 → rem 0 / owed 0 S closed [e=0 b=0@04-28 c=nothing_due@04-28] R6.open.alert FX payment_failed/high/06-01 ap={p60,p45} end={p40}
```

orders=10080; distinct money results=1; distinct full (with held fields)=2

Final results (count of orders, result, one order):

```
[10080] rem=0 owed=0 SETTLED basis=closed applied={p60,p45} ended={p40}  e.g. 12345678
```

Same, split by held fields:

```
[8256] rem=0 owed=0 SETTLED basis=closed [exp=0 bal=- closed=nothing_due@04-28 stDate=04-28] applied={p60,p45} ended={p40}  e.g. 12364758
[1824] rem=0 owed=0 SETTLED basis=closed [exp=0 bal=0@04-28 closed=nothing_due@04-28 stDate=04-28] applied={p60,p45} ended={p40}  e.g. 12345678
```

One full order per distinct final result:

```
trace of order 12345678:
  P60:04-14 → rem 40 / owed 100 open billtap [e=- b=- c=-] seeded ap={p60} end={}
  P40:04-16 → rem 0 / owed 100 S billtap [e=- b=- c=-] seeded ap={p60,p40} end={}
  S(0):04-18 → rem 0 / owed 0 S closed [e=0 b=- c=nothing_due@04-18] R7.statement ap={p60,p40} end={}
  R40:04-21 → rem 40 / owed 0 open balance [e=0 b=0@04-18 c=-] R6.failed.reopen FX payment_reopened/high/05-01 ap={p60} end={p40}
  S(45):04-24 → rem 45 / owed 45 open balance [e=45 b=45@04-24 c=-] R7.statement ap={p60} end={p40}
  P45:04-26 → rem 0 / owed 45 S balance [e=45 b=45@04-24 c=-] seeded ap={p60,p45} end={p40}
  S(0):04-28 → rem 0 / owed 0 S closed [e=0 b=0@04-28 c=nothing_due@04-28] R7.statement ap={p60,p45} end={p40}
  R45:05-12 → rem 0 / owed 0 S closed [e=0 b=0@04-28 c=nothing_due@04-28] R6.open.alert FX payment_failed/high/06-01 ap={p60,p45} end={p40}
```

Last $0 (#7) read after #8: 3360 orders, 26 distinct (before,after,effect). The five largest groups (all are in `raw/out_m06.txt`):

```
[810] before: rem=0 owed=45 SETTLED basis=expected applied={p60,p45} ended={p40} | after: rem=0 owed=0 SETTLED basis=closed applied={p60,p45} ended={p40} | changes=[apply(05-01,d=04-28,exp=0); close(05-01,nothing_due,04-28)] cards=[] effects=[] e.g. 12453687
[630] before: rem=0 owed=45 SETTLED basis=balance applied={p60,p45} ended={p40} | after: rem=0 owed=0 SETTLED basis=closed applied={p60,p45} ended={p40} | changes=[apply(05-01,d=04-28,exp=0); assert(05-01,0@04-28); close(05-01,nothing_due,04-28)] cards=[] effects=[] e.g. 12345687
[300] before: rem=0 owed=45 SETTLED basis=expected applied={p60,p40,p45} ended={} | after: rem=0 owed=0 SETTLED basis=closed applied={p60,p40,p45} ended={} | changes=[apply(05-01,d=04-28,exp=0); close(05-01,nothing_due,04-28)] cards=[] effects=[] e.g. 12536874
[180] before: rem=0 owed=45 SETTLED basis=balance applied={p60,p40,p45} ended={} | after: rem=0 owed=0 SETTLED basis=closed applied={p60,p40,p45} ended={} | changes=[apply(05-01,d=04-28,exp=0); assert(05-01,0@04-28); close(05-01,nothing_due,04-28)] cards=[] effects=[] e.g. 12356874
[162] before: rem=0 owed=0 SETTLED basis=closed applied={p60,p45} ended={p40} | after: rem=0 owed=0 SETTLED basis=closed applied={p60,p45} ended={p40} | changes=[apply(05-01,d=04-28,exp=0); close(05-01,nothing_due,04-28)] cards=[] effects=[] e.g. 12364875
```

#### H1b(#7=own $0 Apr28) {"mode":"engine"}

Listed order, after each email:

```
P60:04-14 → rem 100 / owed 100 open billtap [e=- b=- c=-] R9.ask CARD partial/medium/05-01/60
P40:04-16 → rem 100 / owed 100 open billtap [e=- b=- c=-] R9.ask CARD partial/medium/05-01/40
S(0):04-18 → rem 0 / owed 0 S closed [e=0 b=- c=nothing_due@04-18] R7.statement
R40:04-21 → rem 0 / owed 0 S closed [e=0 b=- c=nothing_due@04-18] R6.failed.reconcile CARD which_payment_failed/medium/05-01/40 FX payment_needs_review/medium/05-01
S(45):04-24 → rem 45 / owed 45 open balance [e=45 b=45@04-24 c=-] R7.statement
P45:04-26 → rem 0 / owed 45 S balance [e=45 b=45@04-24 c=-] R9.auto CARD payment_row/low/05-01/45 FX payment_confirmed/silent/05-01 ap={auto45@04-26} end={}
S(0):04-28 → rem 0 / owed 0 S closed [e=0 b=0@04-28 c=nothing_due@04-28] R7.statement ap={auto45@04-26} end={}
R45:05-12 → rem 45 / owed 0 open balance [e=0 b=0@04-28 c=-] R6.failed.reopen FX payment_reopened/high/05-01 ap={} end={auto45@04-26}
```

orders=10080; distinct money results=2; distinct full (with held fields)=3

Final results (count of orders, result, one order):

```
[8400] rem=0 owed=0 SETTLED basis=closed applied={} ended={}  e.g. 12345768
[1680] rem=45 owed=0 open basis=balance applied={} ended={d2026-04-26pay4500-0:0}  e.g. 12345678
```

Same, split by held fields:

```
[7056] rem=0 owed=0 SETTLED basis=closed [exp=0 bal=- closed=nothing_due@04-28 stDate=04-28] applied={} ended={}  e.g. 12346758
[1680] rem=45 owed=0 open basis=balance [exp=0 bal=0@04-28 closed=- stDate=04-28] applied={} ended={auto45@04-26}  e.g. 12345678
[1344] rem=0 owed=0 SETTLED basis=closed [exp=0 bal=0@04-28 closed=nothing_due@04-28 stDate=04-28] applied={} ended={}  e.g. 12345768
```

One full order per distinct final result:

```
trace of order 12345678:
  P60:04-14 → rem 100 / owed 100 open billtap [e=- b=- c=-] R9.ask CARD partial/medium/05-01/60
  P40:04-16 → rem 100 / owed 100 open billtap [e=- b=- c=-] R9.ask CARD partial/medium/05-01/40
  S(0):04-18 → rem 0 / owed 0 S closed [e=0 b=- c=nothing_due@04-18] R7.statement
  R40:04-21 → rem 0 / owed 0 S closed [e=0 b=- c=nothing_due@04-18] R6.failed.reconcile CARD which_payment_failed/medium/05-01/40 FX payment_needs_review/medium/05-01
  S(45):04-24 → rem 45 / owed 45 open balance [e=45 b=45@04-24 c=-] R7.statement
  P45:04-26 → rem 0 / owed 45 S balance [e=45 b=45@04-24 c=-] R9.auto CARD payment_row/low/05-01/45 FX payment_confirmed/silent/05-01 ap={auto45@04-26} end={}
  S(0):04-28 → rem 0 / owed 0 S closed [e=0 b=0@04-28 c=nothing_due@04-28] R7.statement ap={auto45@04-26} end={}
  R45:05-12 → rem 45 / owed 0 open balance [e=0 b=0@04-28 c=-] R6.failed.reopen FX payment_reopened/high/05-01 ap={} end={auto45@04-26}
trace of order 12345768:
  P60:04-14 → rem 100 / owed 100 open billtap [e=- b=- c=-] R9.ask CARD partial/medium/05-01/60
  P40:04-16 → rem 100 / owed 100 open billtap [e=- b=- c=-] R9.ask CARD partial/medium/05-01/40
  S(0):04-18 → rem 0 / owed 0 S closed [e=0 b=- c=nothing_due@04-18] R7.statement
  R40:04-21 → rem 0 / owed 0 S closed [e=0 b=- c=nothing_due@04-18] R6.failed.reconcile CARD which_payment_failed/medium/05-01/40 FX payment_needs_review/medium/05-01
  S(45):04-24 → rem 45 / owed 45 open balance [e=45 b=45@04-24 c=-] R7.statement
  S(0):04-28 → rem 0 / owed 0 S closed [e=0 b=0@04-28 c=nothing_due@04-28] R7.statement
  P45:04-26 → rem 0 / owed 0 S closed [e=0 b=0@04-28 c=nothing_due@04-28] R9.ask CARD early_payment/medium/06-01/45
  R45:05-12 → rem 0 / owed 0 S closed [e=0 b=0@04-28 c=nothing_due@04-28] R6.open.alert FX payment_failed/high/06-01
```

Last $0 (#7) read after #8: 3360 orders, 6 distinct (before,after,effect). The five largest groups (all are in `raw/out_m06.txt`):

```
[840] before: rem=45 owed=45 open basis=balance applied={} ended={} | after: rem=0 owed=0 SETTLED basis=closed applied={} ended={} | changes=[apply(05-01,d=04-28,exp=0); assert(05-01,0@04-28); close(05-01,nothing_due,04-28)] cards=[] effects=[] e.g. 12346587
[840] before: rem=45 owed=45 open basis=expected applied={} ended={} | after: rem=0 owed=0 SETTLED basis=closed applied={} ended={} | changes=[apply(05-01,d=04-28,exp=0); close(05-01,nothing_due,04-28)] cards=[] effects=[] e.g. 12465387
[672] before: rem=45 owed=45 open basis=expected applied={} ended={auto45@04-26} | after: rem=45 owed=0 open basis=balance applied={} ended={auto45@04-26} | changes=[apply(05-01,d=04-28,exp=0); assert(05-01,0@04-28)] cards=[] effects=[] e.g. 12453687
[504] before: rem=0 owed=0 SETTLED basis=closed applied={} ended={} | after: rem=0 owed=0 SETTLED basis=closed applied={} ended={} | changes=[apply(05-01,d=04-28,exp=0); close(05-01,nothing_due,04-28)] cards=[] effects=[] e.g. 12346875
[336] before: rem=100 owed=100 open basis=billtap applied={} ended={} | after: rem=0 owed=0 SETTLED basis=closed applied={} ended={} | changes=[apply(05-01,d=04-28,exp=0); update_binding; close(05-01,nothing_due,04-28)] cards=[] effects=[] e.g. 12468735
```

### M07 · Variants

All variants exhaustive (no sampling); counts are orders. `form=next` keeps #7 as the May-10 next statement; `form=own` uses K's own $0 of Apr 28. (g) exists only for `own`: a next statement cannot share a date with an own statement in this setup. (f) is accepted: a due-only statement sets `expected` when no dated statement is held, never a balance. In (e) the extra statement is inserted as #7, renumbering later emails; in (d) later emails move up one. Under each result: one order, step by step as `email:rem/owed[S] rule FX`.

| Variant | conf, form=next: rem/owed (orders) | conf, form=own |
|---|---|---|
| base | 45/45, 45/100, 45/0 | 45/0 only |
| a #5=100 | 45/100 (8400), **100/100** (1320), 45/0 (360) | 45/0 only |
| b #5=105 | 45/105, 45/100, **105/105** (1320), 45/0 | 45/0 only |
| c #5=40 | 45/40, 45/100, **40/40** (1320), 45/0 | 45/0 only |
| d no #3 | 45/45 (630), 45/100 (630) | 45/0 only |
| e extra $30 | 45/30, 45/100, 45/45, **75/30** (6534), 45/0 | 45/0 only |
| e extra $60 | 45/60, 45/100, 45/45, **105/60** (6534), 45/0 | 45/0 only |
| f due-only #5 | 45/100, **40/0** (3024), 45/0, 45/45 | 45/0 only |
| g same date | — | **45/45** (5040), **0/0 settled** (4080), 45/0 (960) |

Without confirmation numbers every `next` variant also has rem 30–60 open results in a/b/e (see blocks).

#### form = next
```

form=next base conf=true: emails 1=P60:04-14 2=P40:04-16 3=S(0):04-18 4=R40:04-21 5=S(45):04-24 6=P45:04-26 7=S(100,pd0):05-10 8=R45:05-12; orders=10080
  [6360] rem=45 owed=45 open basis=balance applied={p60} ended={p40,p45}  e.g. 12345678
      P60:04-14:40/100 | P40:04-16:0/100S | S(0):04-18:0/0S R7 | R40:04-21:40/0 R6.failed.reopen FX payment_reopened/high | S(45):04-24:45/45 R7 | P45:04-26:0/45S | S(100,pd0):05-10:0/45S R7 | R45:05-12:45/45 R6.failed.reopen FX payment_reopened/high
  [3360] rem=45 owed=100 open basis=balance applied={p60} ended={p40,p45}  e.g. 12467358
      P60:04-14:40/100 | P40:04-16:0/100S | R40:04-21:40/100 R6.failed.reopen FX payment_reopened/high | P45:04-26:0/100S | S(100,pd0):05-10:0/100S R7 | S(0):04-18:0/100S R7 | S(45):04-24:0/100S R7 | R45:05-12:45/100 R6.failed.reopen FX payment_reopened/high
  [360] rem=45 owed=0 open basis=balance applied={p60} ended={p40,p45}  e.g. 12346758
      P60:04-14:40/100 | P40:04-16:0/100S | S(0):04-18:0/0S R7 | R40:04-21:40/0 R6.failed.reopen FX payment_reopened/high | P45:04-26:0/0S | S(100,pd0):05-10:0/0S R7 | S(45):04-24:0/0S R7 | R45:05-12:45/0 R6.failed.reopen FX payment_reopened/high

form=next base conf=false: emails 1=P60:04-14 2=P40:04-16 3=S(0):04-18 4=R40:04-21 5=S(45):04-24 6=P45:04-26 7=S(100,pd0):05-10 8=R45:05-12; orders=10080
  [5988] rem=0 owed=45 SETTLED basis=balance applied={p60,p45} ended={p40}  e.g. 12345678
      P60:04-14:40/100 | P40:04-16:0/100S | S(0):04-18:0/0S R7 | R40:04-21:40/0 R6.failed.reopen FX payment_reopened/high | S(45):04-24:45/45 R7 | P45:04-26:0/45S | S(100,pd0):05-10:0/45S R7 | R45:05-12:0/45S R6.open.alert FX payment_failed/high(Jun)
  [3396] rem=0 owed=0 SETTLED basis=closed applied={p60,p45} ended={p40}  e.g. 12345768
      P60:04-14:40/100 | P40:04-16:0/100S | S(0):04-18:0/0S R7 | R40:04-21:40/0 R6.failed.reopen FX payment_reopened/high | S(45):04-24:45/45 R7 | S(100,pd0):05-10:0/0S R7 | P45:04-26:0/0S | R45:05-12:0/0S R6.open.alert FX payment_failed/high(Jun)
  [624] rem=0 owed=100 SETTLED basis=balance applied={p60,p45} ended={p40}  e.g. 12467358
      P60:04-14:40/100 | P40:04-16:0/100S | R40:04-21:40/100 R6.failed.reopen FX payment_reopened/high | P45:04-26:0/100S | S(100,pd0):05-10:0/100S R7 | S(0):04-18:0/100S R7 | S(45):04-24:0/100S R7 | R45:05-12:0/100S R6.open.alert FX payment_failed/high(Jun)
  [72] rem=0 owed=0 SETTLED basis=balance applied={p60,p45} ended={p40}  e.g. 12346758
      P60:04-14:40/100 | P40:04-16:0/100S | S(0):04-18:0/0S R7 | R40:04-21:40/0 R6.failed.reopen FX payment_reopened/high | P45:04-26:0/0S | S(100,pd0):05-10:0/0S R7 | S(45):04-24:0/0S R7 | R45:05-12:0/0S R6.open.alert FX payment_failed/high(Jun)

form=next a #5=100 conf=true: emails 1=P60:04-14 2=P40:04-16 3=S(0):04-18 4=R40:04-21 5=S(100):04-24 6=P45:04-26 7=S(100,pd0):05-10 8=R45:05-12; orders=10080
  [8400] rem=45 owed=100 open basis=balance applied={p60} ended={p40,p45}  e.g. 12345678
      P60:04-14:40/100 | P40:04-16:0/100S | S(0):04-18:0/0S R7 | R40:04-21:40/0 R6.failed.reopen FX payment_reopened/high | S(100):04-24:100/100 R7 | P45:04-26:55/100 | S(100,pd0):05-10:0/0S R7 | R45:05-12:45/100 R6.failed.reopen FX payment_reopened/high
  [1320] rem=100 owed=100 open basis=balance applied={p60} ended={p40,p45}  e.g. 12364758
      P60:04-14:40/100 | P40:04-16:0/100S | S(0):04-18:0/0S R7 | P45:04-26:0/0S | R40:04-21:0/0S R6.failed.correct FX payment_corrected/medium | S(100,pd0):05-10:0/0S R7 | S(100):04-24:55/100 R7 | R45:05-12:100/100 R6.open.alert FX payment_failed/high
  [360] rem=45 owed=0 open basis=balance applied={p60} ended={p40,p45}  e.g. 12346758
      P60:04-14:40/100 | P40:04-16:0/100S | S(0):04-18:0/0S R7 | R40:04-21:40/0 R6.failed.reopen FX payment_reopened/high | P45:04-26:0/0S | S(100,pd0):05-10:0/0S R7 | S(100):04-24:0/0S R7 | R45:05-12:45/0 R6.failed.reopen FX payment_reopened/high

form=next a #5=100 conf=false: emails 1=P60:04-14 2=P40:04-16 3=S(0):04-18 4=R40:04-21 5=S(100):04-24 6=P45:04-26 7=S(100,pd0):05-10 8=R45:05-12; orders=10080
  [5892] rem=0 owed=0 SETTLED basis=closed applied={p60,p45} ended={p40}  e.g. 12345678
      P60:04-14:40/100 | P40:04-16:0/100S | S(0):04-18:0/0S R7 | R40:04-21:40/0 R6.failed.reopen FX payment_reopened/high | S(100):04-24:100/100 R7 | P45:04-26:55/100 | S(100,pd0):05-10:0/0S R7 | R45:05-12:0/0S R6.open.alert FX payment_failed/high(Jun)
  [2580] rem=0 owed=100 SETTLED basis=balance applied={p60,p45} ended={p40}  e.g. 12453678
      P60:04-14:40/100 | P40:04-16:0/100S | R40:04-21:40/100 R6.failed.reopen FX payment_reopened/high | S(100):04-24:40/100 R7 | S(0):04-18:40/100 R7 | P45:04-26:0/100S | S(100,pd0):05-10:0/100S R7 | R45:05-12:0/100S R6.open.alert FX payment_failed/high(Jun)
  [1536] rem=55 owed=100 open basis=balance applied={p60,p45} ended={p40}  e.g. 12364758
      P60:04-14:40/100 | P40:04-16:0/100S | S(0):04-18:0/0S R7 | P45:04-26:0/0S | R40:04-21:0/0S R6.failed.correct FX payment_corrected/medium | S(100,pd0):05-10:0/0S R7 | S(100):04-24:55/100 R7 | R45:05-12:55/100 R6.open.alert FX payment_failed/high(Jun)
  [72] rem=0 owed=0 SETTLED basis=balance applied={p60,p45} ended={p40}  e.g. 12346758
      P60:04-14:40/100 | P40:04-16:0/100S | S(0):04-18:0/0S R7 | R40:04-21:40/0 R6.failed.reopen FX payment_reopened/high | P45:04-26:0/0S | S(100,pd0):05-10:0/0S R7 | S(100):04-24:0/0S R7 | R45:05-12:0/0S R6.open.alert FX payment_failed/high(Jun)

form=next b #5=105 conf=true: emails 1=P60:04-14 2=P40:04-16 3=S(0):04-18 4=R40:04-21 5=S(105):04-24 6=P45:04-26 7=S(100,pd0):05-10 8=R45:05-12; orders=10080
  [5040] rem=45 owed=105 open basis=balance applied={p60} ended={p40,p45}  e.g. 12345678
      P60:04-14:40/100 | P40:04-16:0/100S | S(0):04-18:0/0S R7 | R40:04-21:40/0 R6.failed.reopen FX payment_reopened/high | S(105):04-24:105/105 R7 | P45:04-26:60/105 | S(100,pd0):05-10:0/0S R7 | R45:05-12:45/105 R6.failed.reopen FX payment_reopened/high
  [3360] rem=45 owed=100 open basis=balance applied={p60} ended={p40,p45}  e.g. 12467358
      P60:04-14:40/100 | P40:04-16:0/100S | R40:04-21:40/100 R6.failed.reopen FX payment_reopened/high | P45:04-26:0/100S | S(100,pd0):05-10:0/100S R7 | S(0):04-18:0/100S R7 | S(105):04-24:0/100S R7 | R45:05-12:45/100 R6.failed.reopen FX payment_reopened/high
  [1320] rem=105 owed=105 open basis=balance applied={p60} ended={p40,p45}  e.g. 12364758
      P60:04-14:40/100 | P40:04-16:0/100S | S(0):04-18:0/0S R7 | P45:04-26:0/0S | R40:04-21:0/0S R6.failed.correct FX payment_corrected/medium | S(100,pd0):05-10:0/0S R7 | S(105):04-24:60/105 R7 | R45:05-12:105/105 R6.open.alert FX payment_failed/high
  [360] rem=45 owed=0 open basis=balance applied={p60} ended={p40,p45}  e.g. 12346758
      P60:04-14:40/100 | P40:04-16:0/100S | S(0):04-18:0/0S R7 | R40:04-21:40/0 R6.failed.reopen FX payment_reopened/high | P45:04-26:0/0S | S(100,pd0):05-10:0/0S R7 | S(105):04-24:0/0S R7 | R45:05-12:45/0 R6.failed.reopen FX payment_reopened/high

form=next b #5=105 conf=false: emails 1=P60:04-14 2=P40:04-16 3=S(0):04-18 4=R40:04-21 5=S(105):04-24 6=P45:04-26 7=S(100,pd0):05-10 8=R45:05-12; orders=10080
  [6000] rem=0 owed=0 SETTLED basis=closed applied={p60,p45} ended={p40}  e.g. 12345678
      P60:04-14:40/100 | P40:04-16:0/100S | S(0):04-18:0/0S R7 | R40:04-21:40/0 R6.failed.reopen FX payment_reopened/high | S(105):04-24:105/105 R7 | P45:04-26:60/105 | S(100,pd0):05-10:0/0S R7 | R45:05-12:0/0S R6.open.alert FX payment_failed/high(Jun)
  [1848] rem=0 owed=105 SETTLED basis=balance applied={p60,p45} ended={p40}  e.g. 12453678
      P60:04-14:40/100 | P40:04-16:0/100S | R40:04-21:40/100 R6.failed.reopen FX payment_reopened/high | S(105):04-24:45/105 R7 | S(0):04-18:45/105 R7 | P45:04-26:0/105S | S(100,pd0):05-10:0/105S R7 | R45:05-12:0/105S R6.open.alert FX payment_failed/high(Jun)
  [1536] rem=60 owed=105 open basis=balance applied={p60,p45} ended={p40}  e.g. 12364758
      P60:04-14:40/100 | P40:04-16:0/100S | S(0):04-18:0/0S R7 | P45:04-26:0/0S | R40:04-21:0/0S R6.failed.correct FX payment_corrected/medium | S(100,pd0):05-10:0/0S R7 | S(105):04-24:60/105 R7 | R45:05-12:60/105 R6.open.alert FX payment_failed/high(Jun)
  [624] rem=0 owed=100 SETTLED basis=balance applied={p60,p45} ended={p40}  e.g. 12467358
      P60:04-14:40/100 | P40:04-16:0/100S | R40:04-21:40/100 R6.failed.reopen FX payment_reopened/high | P45:04-26:0/100S | S(100,pd0):05-10:0/100S R7 | S(0):04-18:0/100S R7 | S(105):04-24:0/100S R7 | R45:05-12:0/100S R6.open.alert FX payment_failed/high(Jun)
  [72] rem=0 owed=0 SETTLED basis=balance applied={p60,p45} ended={p40}  e.g. 12346758
      P60:04-14:40/100 | P40:04-16:0/100S | S(0):04-18:0/0S R7 | R40:04-21:40/0 R6.failed.reopen FX payment_reopened/high | P45:04-26:0/0S | S(100,pd0):05-10:0/0S R7 | S(105):04-24:0/0S R7 | R45:05-12:0/0S R6.open.alert FX payment_failed/high(Jun)

form=next c #5=40 conf=true: emails 1=P60:04-14 2=P40:04-16 3=S(0):04-18 4=R40:04-21 5=S(40):04-24 6=P45:04-26 7=S(100,pd0):05-10 8=R45:05-12; orders=10080
  [5040] rem=45 owed=40 open basis=balance applied={p60} ended={p40,p45}  e.g. 12345678
      P60:04-14:40/100 | P40:04-16:0/100S | S(0):04-18:0/0S R7 | R40:04-21:40/0 R6.failed.reopen FX payment_reopened/high | S(40):04-24:40/40 R7 | P45:04-26:0/40S | S(100,pd0):05-10:0/40S R7 | R45:05-12:45/40 R6.failed.reopen FX payment_reopened/high
  [3360] rem=45 owed=100 open basis=balance applied={p60} ended={p40,p45}  e.g. 12467358
      P60:04-14:40/100 | P40:04-16:0/100S | R40:04-21:40/100 R6.failed.reopen FX payment_reopened/high | P45:04-26:0/100S | S(100,pd0):05-10:0/100S R7 | S(0):04-18:0/100S R7 | S(40):04-24:0/100S R7 | R45:05-12:45/100 R6.failed.reopen FX payment_reopened/high
  [1320] rem=40 owed=40 open basis=balance applied={p60} ended={p40,p45}  e.g. 12364758
      P60:04-14:40/100 | P40:04-16:0/100S | S(0):04-18:0/0S R7 | P45:04-26:0/0S | R40:04-21:0/0S R6.failed.correct FX payment_corrected/medium | S(100,pd0):05-10:0/0S R7 | S(40):04-24:0/40S R7 | R45:05-12:40/40 R6.failed.reopen FX payment_reopened/high
  [360] rem=45 owed=0 open basis=balance applied={p60} ended={p40,p45}  e.g. 12346758
      P60:04-14:40/100 | P40:04-16:0/100S | S(0):04-18:0/0S R7 | R40:04-21:40/0 R6.failed.reopen FX payment_reopened/high | P45:04-26:0/0S | S(100,pd0):05-10:0/0S R7 | S(40):04-24:0/0S R7 | R45:05-12:45/0 R6.failed.reopen FX payment_reopened/high

form=next c #5=40 conf=false: emails 1=P60:04-14 2=P40:04-16 3=S(0):04-18 4=R40:04-21 5=S(40):04-24 6=P45:04-26 7=S(100,pd0):05-10 8=R45:05-12; orders=10080
  [6144] rem=0 owed=40 SETTLED basis=balance applied={p60,p45} ended={p40}  e.g. 12345678
      P60:04-14:40/100 | P40:04-16:0/100S | S(0):04-18:0/0S R7 | R40:04-21:40/0 R6.failed.reopen FX payment_reopened/high | S(40):04-24:40/40 R7 | P45:04-26:0/40S | S(100,pd0):05-10:0/40S R7 | R45:05-12:0/40S R6.open.alert FX payment_failed/high(Jun)
  [3240] rem=0 owed=0 SETTLED basis=closed applied={p60,p45} ended={p40}  e.g. 12345768
      P60:04-14:40/100 | P40:04-16:0/100S | S(0):04-18:0/0S R7 | R40:04-21:40/0 R6.failed.reopen FX payment_reopened/high | S(40):04-24:40/40 R7 | S(100,pd0):05-10:0/0S R7 | P45:04-26:0/0S | R45:05-12:0/0S R6.open.alert FX payment_failed/high(Jun)
  [624] rem=0 owed=100 SETTLED basis=balance applied={p60,p45} ended={p40}  e.g. 12467358
      P60:04-14:40/100 | P40:04-16:0/100S | R40:04-21:40/100 R6.failed.reopen FX payment_reopened/high | P45:04-26:0/100S | S(100,pd0):05-10:0/100S R7 | S(0):04-18:0/100S R7 | S(40):04-24:0/100S R7 | R45:05-12:0/100S R6.open.alert FX payment_failed/high(Jun)
  [72] rem=0 owed=0 SETTLED basis=balance applied={p60,p45} ended={p40}  e.g. 12346758
      P60:04-14:40/100 | P40:04-16:0/100S | S(0):04-18:0/0S R7 | R40:04-21:40/0 R6.failed.reopen FX payment_reopened/high | P45:04-26:0/0S | S(100,pd0):05-10:0/0S R7 | S(40):04-24:0/0S R7 | R45:05-12:0/0S R6.open.alert FX payment_failed/high(Jun)

form=next d no #3 conf=true: emails 1=P60:04-14 2=P40:04-16 3=R40:04-21 4=S(45):04-24 5=P45:04-26 6=S(100,pd0):05-10 7=R45:05-12; orders=1260
  [630] rem=45 owed=45 open basis=balance applied={p60} ended={p40,p45}  e.g. 1234567
      P60:04-14:40/100 | P40:04-16:0/100S | R40:04-21:40/100 R6.failed.reopen FX payment_reopened/high | S(45):04-24:0/45S R7 | P45:04-26:0/45S | S(100,pd0):05-10:0/45S R7 | R45:05-12:45/45 R6.failed.reopen FX payment_reopened/high
  [630] rem=45 owed=100 open basis=balance applied={p60} ended={p40,p45}  e.g. 1235647
      P60:04-14:40/100 | P40:04-16:0/100S | R40:04-21:40/100 R6.failed.reopen FX payment_reopened/high | P45:04-26:0/100S | S(100,pd0):05-10:0/100S R7 | S(45):04-24:0/100S R7 | R45:05-12:45/100 R6.failed.reopen FX payment_reopened/high

form=next d no #3 conf=false: emails 1=P60:04-14 2=P40:04-16 3=R40:04-21 4=S(45):04-24 5=P45:04-26 6=S(100,pd0):05-10 7=R45:05-12; orders=1260
  [567] rem=0 owed=45 SETTLED basis=balance applied={p60,p45} ended={p40}  e.g. 1234567
      P60:04-14:40/100 | P40:04-16:0/100S | R40:04-21:40/100 R6.failed.reopen FX payment_reopened/high | S(45):04-24:0/45S R7 | P45:04-26:0/45S | S(100,pd0):05-10:0/45S R7 | R45:05-12:0/45S R6.open.alert FX payment_failed/high(Jun)
  [522] rem=0 owed=0 SETTLED basis=closed applied={p60,p45} ended={p40}  e.g. 1236457
      P60:04-14:40/100 | P40:04-16:0/100S | R40:04-21:40/100 R6.failed.reopen FX payment_reopened/high | S(100,pd0):05-10:0/0S R7 | S(45):04-24:0/0S R7 | P45:04-26:0/0S | R45:05-12:0/0S R6.open.alert FX payment_failed/high(Jun)
  [171] rem=0 owed=100 SETTLED basis=balance applied={p60,p45} ended={p40}  e.g. 1235647
      P60:04-14:40/100 | P40:04-16:0/100S | R40:04-21:40/100 R6.failed.reopen FX payment_reopened/high | P45:04-26:0/100S | S(100,pd0):05-10:0/100S R7 | S(45):04-24:0/100S R7 | R45:05-12:0/100S R6.open.alert FX payment_failed/high(Jun)

form=next e extra own $30 04-30 conf=true: emails 1=P60:04-14 2=P40:04-16 3=S(0):04-18 4=R40:04-21 5=S(45):04-24 6=P45:04-26 7=S(30):04-30 8=S(100,pd0):05-10 9=R45:05-12; orders=90720
  [45360] rem=45 owed=30 open basis=balance applied={p60} ended={p40,p45}  e.g. 123456789
      P60:04-14:40/100 | P40:04-16:0/100S | S(0):04-18:0/0S R7 | R40:04-21:40/0 R6.failed.reopen FX payment_reopened/high | S(45):04-24:45/45 R7 | P45:04-26:0/45S | S(30):04-30:30/30 R7 | S(100,pd0):05-10:0/0S R7 | R45:05-12:45/30 R6.failed.reopen FX payment_reopened/high
  [22680] rem=45 owed=100 open basis=balance applied={p60} ended={p40,p45}  e.g. 124683579
      P60:04-14:40/100 | P40:04-16:0/100S | R40:04-21:40/100 R6.failed.reopen FX payment_reopened/high | P45:04-26:0/100S | S(100,pd0):05-10:0/100S R7 | S(0):04-18:0/100S R7 | S(45):04-24:0/100S R7 | S(30):04-30:0/100S R7 | R45:05-12:45/100 R6.failed.reopen FX payment_reopened/high
  [15120] rem=45 owed=45 open basis=balance applied={p60} ended={p40,p45}  e.g. 123456879
      P60:04-14:40/100 | P40:04-16:0/100S | S(0):04-18:0/0S R7 | R40:04-21:40/0 R6.failed.reopen FX payment_reopened/high | S(45):04-24:45/45 R7 | P45:04-26:0/45S | S(100,pd0):05-10:0/45S R7 | S(30):04-30:0/45S R7 | R45:05-12:45/45 R6.failed.reopen FX payment_reopened/high
  [6534] rem=75 owed=30 open basis=balance applied={p60} ended={p40,p45}  e.g. 123648579
      P60:04-14:40/100 | P40:04-16:0/100S | S(0):04-18:0/0S R7 | P45:04-26:0/0S | R40:04-21:0/0S R6.failed.correct FX payment_corrected/medium | S(100,pd0):05-10:0/0S R7 | S(45):04-24:0/45S R7 | S(30):04-30:30/30 R7 | R45:05-12:75/30 R6.open.alert FX payment_failed/high
  [1026] rem=45 owed=0 open basis=balance applied={p60} ended={p40,p45}  e.g. 123468579
      P60:04-14:40/100 | P40:04-16:0/100S | S(0):04-18:0/0S R7 | R40:04-21:40/0 R6.failed.reopen FX payment_reopened/high | P45:04-26:0/0S | S(100,pd0):05-10:0/0S R7 | S(45):04-24:0/0S R7 | S(30):04-30:0/0S R7 | R45:05-12:45/0 R6.failed.reopen FX payment_reopened/high

form=next e extra own $30 04-30 conf=false: emails 1=P60:04-14 2=P40:04-16 3=S(0):04-18 4=R40:04-21 5=S(45):04-24 6=P45:04-26 7=S(30):04-30 8=S(100,pd0):05-10 9=R45:05-12; orders=90720
  [37032] rem=0 owed=0 SETTLED basis=closed applied={p60,p45} ended={p40}  e.g. 123456789
      P60:04-14:40/100 | P40:04-16:0/100S | S(0):04-18:0/0S R7 | R40:04-21:40/0 R6.failed.reopen FX payment_reopened/high | S(45):04-24:45/45 R7 | P45:04-26:0/45S | S(30):04-30:30/30 R7 | S(100,pd0):05-10:0/0S R7 | R45:05-12:0/0S R6.open.alert FX payment_failed/high(Jun)
  [31584] rem=0 owed=30 SETTLED basis=balance applied={p60,p45} ended={p40}  e.g. 124536789
      P60:04-14:40/100 | P40:04-16:0/100S | R40:04-21:40/100 R6.failed.reopen FX payment_reopened/high | S(45):04-24:0/45S R7 | S(0):04-18:0/45S R7 | P45:04-26:0/45S | S(30):04-30:0/30S R7 | S(100,pd0):05-10:0/30S R7 | R45:05-12:0/30S R6.open.alert FX payment_failed/high(Jun)
  [11772] rem=0 owed=45 SETTLED basis=balance applied={p60,p45} ended={p40}  e.g. 123456879
      P60:04-14:40/100 | P40:04-16:0/100S | S(0):04-18:0/0S R7 | R40:04-21:40/0 R6.failed.reopen FX payment_reopened/high | S(45):04-24:45/45 R7 | P45:04-26:0/45S | S(100,pd0):05-10:0/45S R7 | S(30):04-30:0/45S R7 | R45:05-12:0/45S R6.open.alert FX payment_failed/high(Jun)
  [7020] rem=30 owed=30 open basis=balance applied={p60,p45} ended={p40}  e.g. 123648579
      P60:04-14:40/100 | P40:04-16:0/100S | S(0):04-18:0/0S R7 | P45:04-26:0/0S | R40:04-21:0/0S R6.failed.correct FX payment_corrected/medium | S(100,pd0):05-10:0/0S R7 | S(45):04-24:0/45S R7 | S(30):04-30:30/30 R7 | R45:05-12:30/30 R6.open.alert FX payment_failed/high(Jun)
  [3096] rem=0 owed=100 SETTLED basis=balance applied={p60,p45} ended={p40}  e.g. 124683579
      P60:04-14:40/100 | P40:04-16:0/100S | R40:04-21:40/100 R6.failed.reopen FX payment_reopened/high | P45:04-26:0/100S | S(100,pd0):05-10:0/100S R7 | S(0):04-18:0/100S R7 | S(45):04-24:0/100S R7 | S(30):04-30:0/100S R7 | R45:05-12:0/100S R6.open.alert FX payment_failed/high(Jun)
  [216] rem=0 owed=0 SETTLED basis=balance applied={p60,p45} ended={p40}  e.g. 123468579
      P60:04-14:40/100 | P40:04-16:0/100S | S(0):04-18:0/0S R7 | R40:04-21:40/0 R6.failed.reopen FX payment_reopened/high | P45:04-26:0/0S | S(100,pd0):05-10:0/0S R7 | S(45):04-24:0/0S R7 | S(30):04-30:0/0S R7 | R45:05-12:0/0S R6.open.alert FX payment_failed/high(Jun)

form=next e extra own $60 04-30 conf=true: emails 1=P60:04-14 2=P40:04-16 3=S(0):04-18 4=R40:04-21 5=S(45):04-24 6=P45:04-26 7=S(60):04-30 8=S(100,pd0):05-10 9=R45:05-12; orders=90720
  [45360] rem=45 owed=60 open basis=balance applied={p60} ended={p40,p45}  e.g. 123456789
      P60:04-14:40/100 | P40:04-16:0/100S | S(0):04-18:0/0S R7 | R40:04-21:40/0 R6.failed.reopen FX payment_reopened/high | S(45):04-24:45/45 R7 | P45:04-26:0/45S | S(60):04-30:60/60 R7 | S(100,pd0):05-10:0/0S R7 | R45:05-12:45/60 R6.failed.reopen FX payment_reopened/high
  [22680] rem=45 owed=100 open basis=balance applied={p60} ended={p40,p45}  e.g. 124683579
      P60:04-14:40/100 | P40:04-16:0/100S | R40:04-21:40/100 R6.failed.reopen FX payment_reopened/high | P45:04-26:0/100S | S(100,pd0):05-10:0/100S R7 | S(0):04-18:0/100S R7 | S(45):04-24:0/100S R7 | S(60):04-30:0/100S R7 | R45:05-12:45/100 R6.failed.reopen FX payment_reopened/high
  [15120] rem=45 owed=45 open basis=balance applied={p60} ended={p40,p45}  e.g. 123456879
      P60:04-14:40/100 | P40:04-16:0/100S | S(0):04-18:0/0S R7 | R40:04-21:40/0 R6.failed.reopen FX payment_reopened/high | S(45):04-24:45/45 R7 | P45:04-26:0/45S | S(100,pd0):05-10:0/45S R7 | S(60):04-30:0/45S R7 | R45:05-12:45/45 R6.failed.reopen FX payment_reopened/high
  [6534] rem=105 owed=60 open basis=balance applied={p60} ended={p40,p45}  e.g. 123648579
      P60:04-14:40/100 | P40:04-16:0/100S | S(0):04-18:0/0S R7 | P45:04-26:0/0S | R40:04-21:0/0S R6.failed.correct FX payment_corrected/medium | S(100,pd0):05-10:0/0S R7 | S(45):04-24:0/45S R7 | S(60):04-30:60/60 R7 | R45:05-12:105/60 R6.open.alert FX payment_failed/high
  [1026] rem=45 owed=0 open basis=balance applied={p60} ended={p40,p45}  e.g. 123468579
      P60:04-14:40/100 | P40:04-16:0/100S | S(0):04-18:0/0S R7 | R40:04-21:40/0 R6.failed.reopen FX payment_reopened/high | P45:04-26:0/0S | S(100,pd0):05-10:0/0S R7 | S(45):04-24:0/0S R7 | S(60):04-30:0/0S R7 | R45:05-12:45/0 R6.failed.reopen FX payment_reopened/high

form=next e extra own $60 04-30 conf=false: emails 1=P60:04-14 2=P40:04-16 3=S(0):04-18 4=R40:04-21 5=S(45):04-24 6=P45:04-26 7=S(60):04-30 8=S(100,pd0):05-10 9=R45:05-12; orders=90720
  [43320] rem=0 owed=0 SETTLED basis=closed applied={p60,p45} ended={p40}  e.g. 123456789
      P60:04-14:40/100 | P40:04-16:0/100S | S(0):04-18:0/0S R7 | R40:04-21:40/0 R6.failed.reopen FX payment_reopened/high | S(45):04-24:45/45 R7 | P45:04-26:0/45S | S(60):04-30:60/60 R7 | S(100,pd0):05-10:0/0S R7 | R45:05-12:0/0S R6.open.alert FX payment_failed/high(Jun)
  [25296] rem=0 owed=60 SETTLED basis=balance applied={p60,p45} ended={p40}  e.g. 124536789
      P60:04-14:40/100 | P40:04-16:0/100S | R40:04-21:40/100 R6.failed.reopen FX payment_reopened/high | S(45):04-24:0/45S R7 | S(0):04-18:0/45S R7 | P45:04-26:0/45S | S(60):04-30:0/60S R7 | S(100,pd0):05-10:0/60S R7 | R45:05-12:0/60S R6.open.alert FX payment_failed/high(Jun)
  [11772] rem=0 owed=45 SETTLED basis=balance applied={p60,p45} ended={p40}  e.g. 123456879
      P60:04-14:40/100 | P40:04-16:0/100S | S(0):04-18:0/0S R7 | R40:04-21:40/0 R6.failed.reopen FX payment_reopened/high | S(45):04-24:45/45 R7 | P45:04-26:0/45S | S(100,pd0):05-10:0/45S R7 | S(60):04-30:0/45S R7 | R45:05-12:0/45S R6.open.alert FX payment_failed/high(Jun)
  [7020] rem=60 owed=60 open basis=balance applied={p60,p45} ended={p40}  e.g. 123648579
      P60:04-14:40/100 | P40:04-16:0/100S | S(0):04-18:0/0S R7 | P45:04-26:0/0S | R40:04-21:0/0S R6.failed.correct FX payment_corrected/medium | S(100,pd0):05-10:0/0S R7 | S(45):04-24:0/45S R7 | S(60):04-30:60/60 R7 | R45:05-12:60/60 R6.open.alert FX payment_failed/high(Jun)
  [3096] rem=0 owed=100 SETTLED basis=balance applied={p60,p45} ended={p40}  e.g. 124683579
      P60:04-14:40/100 | P40:04-16:0/100S | R40:04-21:40/100 R6.failed.reopen FX payment_reopened/high | P45:04-26:0/100S | S(100,pd0):05-10:0/100S R7 | S(0):04-18:0/100S R7 | S(45):04-24:0/100S R7 | S(60):04-30:0/100S R7 | R45:05-12:0/100S R6.open.alert FX payment_failed/high(Jun)
  [216] rem=0 owed=0 SETTLED basis=balance applied={p60,p45} ended={p40}  e.g. 123468579
      P60:04-14:40/100 | P40:04-16:0/100S | S(0):04-18:0/0S R7 | R40:04-21:40/0 R6.failed.reopen FX payment_reopened/high | P45:04-26:0/0S | S(100,pd0):05-10:0/0S R7 | S(45):04-24:0/0S R7 | S(60):04-30:0/0S R7 | R45:05-12:0/0S R6.open.alert FX payment_failed/high(Jun)

form=next f #5 due-dated(05-01), sent 04-24 conf=true: emails 1=P60:04-14 2=P40:04-16 3=S(0):04-18 4=R40:04-21 5=S(45,due):05-01 6=P45:04-26 7=S(100,pd0):05-10 8=R45:05-12; orders=10080
  [3360] rem=45 owed=100 open basis=balance applied={p60} ended={p40,p45}  e.g. 12467358
      P60:04-14:40/100 | P40:04-16:0/100S | R40:04-21:40/100 R6.failed.reopen FX payment_reopened/high | P45:04-26:0/100S | S(100,pd0):05-10:0/100S R7 | S(0):04-18:0/100S R7 | S(45,due):05-01:0/100S R7 | R45:05-12:45/100 R6.failed.reopen FX payment_reopened/high
  [3024] rem=40 owed=0 open basis=balance applied={p60} ended={p40,p45}  e.g. 12356478
      P60:04-14:40/100 | P40:04-16:0/100S | S(0):04-18:0/0S R7 | S(45,due):05-01:0/0S R7 | P45:04-26:0/0S | R40:04-21:0/0S R6.failed.correct FX payment_corrected/medium | S(100,pd0):05-10:0/0S R7 | R45:05-12:40/0 R6.failed.reopen FX payment_reopened/high
  [2016] rem=45 owed=0 open basis=balance applied={p60} ended={p40,p45}  e.g. 12345678
      P60:04-14:40/100 | P40:04-16:0/100S | S(0):04-18:0/0S R7 | R40:04-21:40/0 R6.failed.reopen FX payment_reopened/high | S(45,due):05-01:40/0 R7 | P45:04-26:0/0S | S(100,pd0):05-10:0/0S R7 | R45:05-12:45/0 R6.failed.reopen FX payment_reopened/high
  [1680] rem=45 owed=45 open basis=balance applied={p60} ended={p40,p45}  e.g. 12456738
      P60:04-14:40/100 | P40:04-16:0/100S | R40:04-21:40/100 R6.failed.reopen FX payment_reopened/high | S(45,due):05-01:0/45S R7 | P45:04-26:0/45S | S(100,pd0):05-10:0/45S R7 | S(0):04-18:0/45S R7 | R45:05-12:45/45 R6.failed.reopen FX payment_reopened/high

form=next f #5 due-dated(05-01), sent 04-24 conf=false: emails 1=P60:04-14 2=P40:04-16 3=S(0):04-18 4=R40:04-21 5=S(45,due):05-01 6=P45:04-26 7=S(100,pd0):05-10 8=R45:05-12; orders=10080
  [7608] rem=0 owed=0 SETTLED basis=closed applied={p60,p45} ended={p40}  e.g. 12345768
      P60:04-14:40/100 | P40:04-16:0/100S | S(0):04-18:0/0S R7 | R40:04-21:40/0 R6.failed.reopen FX payment_reopened/high | S(45,due):05-01:40/0 R7 | S(100,pd0):05-10:0/0S R7 | P45:04-26:0/0S | R45:05-12:0/0S R6.open.alert FX payment_failed/high(Jun)
  [1344] rem=0 owed=45 SETTLED basis=balance applied={p60,p45} ended={p40}  e.g. 12456738
      P60:04-14:40/100 | P40:04-16:0/100S | R40:04-21:40/100 R6.failed.reopen FX payment_reopened/high | S(45,due):05-01:0/45S R7 | P45:04-26:0/45S | S(100,pd0):05-10:0/45S R7 | S(0):04-18:0/45S R7 | R45:05-12:0/45S R6.open.alert FX payment_failed/high(Jun)
  [624] rem=0 owed=100 SETTLED basis=balance applied={p60,p45} ended={p40}  e.g. 12467358
      P60:04-14:40/100 | P40:04-16:0/100S | R40:04-21:40/100 R6.failed.reopen FX payment_reopened/high | P45:04-26:0/100S | S(100,pd0):05-10:0/100S R7 | S(0):04-18:0/100S R7 | S(45,due):05-01:0/100S R7 | R45:05-12:0/100S R6.open.alert FX payment_failed/high(Jun)
  [504] rem=0 owed=0 SETTLED basis=balance applied={p60,p45} ended={p40}  e.g. 12345678
      P60:04-14:40/100 | P40:04-16:0/100S | S(0):04-18:0/0S R7 | R40:04-21:40/0 R6.failed.reopen FX payment_reopened/high | S(45,due):05-01:40/0 R7 | P45:04-26:0/0S | S(100,pd0):05-10:0/0S R7 | R45:05-12:0/0S R6.open.alert FX payment_failed/high(Jun)
```
#### form = own
```

form=own base conf=true: emails 1=P60:04-14 2=P40:04-16 3=S(0):04-18 4=R40:04-21 5=S(45):04-24 6=P45:04-26 7=S(0):04-28 8=R45:05-12; orders=10080
  [10080] rem=45 owed=0 open basis=balance applied={p60} ended={p40,p45}  e.g. 12345678
      P60:04-14:40/100 | P40:04-16:0/100S | S(0):04-18:0/0S R7 | R40:04-21:40/0 R6.failed.reopen FX payment_reopened/high | S(45):04-24:45/45 R7 | P45:04-26:0/45S | S(0):04-28:0/0S R7 | R45:05-12:45/0 R6.failed.reopen FX payment_reopened/high

form=own base conf=false: emails 1=P60:04-14 2=P40:04-16 3=S(0):04-18 4=R40:04-21 5=S(45):04-24 6=P45:04-26 7=S(0):04-28 8=R45:05-12; orders=10080
  [10080] rem=0 owed=0 SETTLED basis=closed applied={p60,p45} ended={p40}  e.g. 12345678
      P60:04-14:40/100 | P40:04-16:0/100S | S(0):04-18:0/0S R7 | R40:04-21:40/0 R6.failed.reopen FX payment_reopened/high | S(45):04-24:45/45 R7 | P45:04-26:0/45S | S(0):04-28:0/0S R7 | R45:05-12:0/0S R6.open.alert FX payment_failed/high(Jun)

form=own a #5=100 conf=true: emails 1=P60:04-14 2=P40:04-16 3=S(0):04-18 4=R40:04-21 5=S(100):04-24 6=P45:04-26 7=S(0):04-28 8=R45:05-12; orders=10080
  [10080] rem=45 owed=0 open basis=balance applied={p60} ended={p40,p45}  e.g. 12345678
      P60:04-14:40/100 | P40:04-16:0/100S | S(0):04-18:0/0S R7 | R40:04-21:40/0 R6.failed.reopen FX payment_reopened/high | S(100):04-24:100/100 R7 | P45:04-26:55/100 | S(0):04-28:0/0S R7 | R45:05-12:45/0 R6.failed.reopen FX payment_reopened/high

form=own a #5=100 conf=false: emails 1=P60:04-14 2=P40:04-16 3=S(0):04-18 4=R40:04-21 5=S(100):04-24 6=P45:04-26 7=S(0):04-28 8=R45:05-12; orders=10080
  [10080] rem=0 owed=0 SETTLED basis=closed applied={p60,p45} ended={p40}  e.g. 12345678
      P60:04-14:40/100 | P40:04-16:0/100S | S(0):04-18:0/0S R7 | R40:04-21:40/0 R6.failed.reopen FX payment_reopened/high | S(100):04-24:100/100 R7 | P45:04-26:55/100 | S(0):04-28:0/0S R7 | R45:05-12:0/0S R6.open.alert FX payment_failed/high(Jun)

form=own b #5=105 conf=true: emails 1=P60:04-14 2=P40:04-16 3=S(0):04-18 4=R40:04-21 5=S(105):04-24 6=P45:04-26 7=S(0):04-28 8=R45:05-12; orders=10080
  [10080] rem=45 owed=0 open basis=balance applied={p60} ended={p40,p45}  e.g. 12345678
      P60:04-14:40/100 | P40:04-16:0/100S | S(0):04-18:0/0S R7 | R40:04-21:40/0 R6.failed.reopen FX payment_reopened/high | S(105):04-24:105/105 R7 | P45:04-26:60/105 | S(0):04-28:0/0S R7 | R45:05-12:45/0 R6.failed.reopen FX payment_reopened/high

form=own b #5=105 conf=false: emails 1=P60:04-14 2=P40:04-16 3=S(0):04-18 4=R40:04-21 5=S(105):04-24 6=P45:04-26 7=S(0):04-28 8=R45:05-12; orders=10080
  [10080] rem=0 owed=0 SETTLED basis=closed applied={p60,p45} ended={p40}  e.g. 12345678
      P60:04-14:40/100 | P40:04-16:0/100S | S(0):04-18:0/0S R7 | R40:04-21:40/0 R6.failed.reopen FX payment_reopened/high | S(105):04-24:105/105 R7 | P45:04-26:60/105 | S(0):04-28:0/0S R7 | R45:05-12:0/0S R6.open.alert FX payment_failed/high(Jun)

form=own c #5=40 conf=true: emails 1=P60:04-14 2=P40:04-16 3=S(0):04-18 4=R40:04-21 5=S(40):04-24 6=P45:04-26 7=S(0):04-28 8=R45:05-12; orders=10080
  [10080] rem=45 owed=0 open basis=balance applied={p60} ended={p40,p45}  e.g. 12345678
      P60:04-14:40/100 | P40:04-16:0/100S | S(0):04-18:0/0S R7 | R40:04-21:40/0 R6.failed.reopen FX payment_reopened/high | S(40):04-24:40/40 R7 | P45:04-26:0/40S | S(0):04-28:0/0S R7 | R45:05-12:45/0 R6.failed.reopen FX payment_reopened/high

form=own c #5=40 conf=false: emails 1=P60:04-14 2=P40:04-16 3=S(0):04-18 4=R40:04-21 5=S(40):04-24 6=P45:04-26 7=S(0):04-28 8=R45:05-12; orders=10080
  [10080] rem=0 owed=0 SETTLED basis=closed applied={p60,p45} ended={p40}  e.g. 12345678
      P60:04-14:40/100 | P40:04-16:0/100S | S(0):04-18:0/0S R7 | R40:04-21:40/0 R6.failed.reopen FX payment_reopened/high | S(40):04-24:40/40 R7 | P45:04-26:0/40S | S(0):04-28:0/0S R7 | R45:05-12:0/0S R6.open.alert FX payment_failed/high(Jun)

form=own d no #3 conf=true: emails 1=P60:04-14 2=P40:04-16 3=R40:04-21 4=S(45):04-24 5=P45:04-26 6=S(0):04-28 7=R45:05-12; orders=1260
  [1260] rem=45 owed=0 open basis=balance applied={p60} ended={p40,p45}  e.g. 1234567
      P60:04-14:40/100 | P40:04-16:0/100S | R40:04-21:40/100 R6.failed.reopen FX payment_reopened/high | S(45):04-24:0/45S R7 | P45:04-26:0/45S | S(0):04-28:0/0S R7 | R45:05-12:45/0 R6.failed.reopen FX payment_reopened/high

form=own d no #3 conf=false: emails 1=P60:04-14 2=P40:04-16 3=R40:04-21 4=S(45):04-24 5=P45:04-26 6=S(0):04-28 7=R45:05-12; orders=1260
  [1260] rem=0 owed=0 SETTLED basis=closed applied={p60,p45} ended={p40}  e.g. 1234567
      P60:04-14:40/100 | P40:04-16:0/100S | R40:04-21:40/100 R6.failed.reopen FX payment_reopened/high | S(45):04-24:0/45S R7 | P45:04-26:0/45S | S(0):04-28:0/0S R7 | R45:05-12:0/0S R6.open.alert FX payment_failed/high(Jun)

form=own e extra own $30 04-27 conf=true: emails 1=P60:04-14 2=P40:04-16 3=S(0):04-18 4=R40:04-21 5=S(45):04-24 6=P45:04-26 7=S(30):04-27 8=S(0):04-28 9=R45:05-12; orders=90720
  [90720] rem=45 owed=0 open basis=balance applied={p60} ended={p40,p45}  e.g. 123456789
      P60:04-14:40/100 | P40:04-16:0/100S | S(0):04-18:0/0S R7 | R40:04-21:40/0 R6.failed.reopen FX payment_reopened/high | S(45):04-24:45/45 R7 | P45:04-26:0/45S | S(30):04-27:30/30 R7 | S(0):04-28:0/0S R7 | R45:05-12:45/0 R6.failed.reopen FX payment_reopened/high

form=own e extra own $30 04-27 conf=false: emails 1=P60:04-14 2=P40:04-16 3=S(0):04-18 4=R40:04-21 5=S(45):04-24 6=P45:04-26 7=S(30):04-27 8=S(0):04-28 9=R45:05-12; orders=90720
  [90720] rem=0 owed=0 SETTLED basis=closed applied={p60,p45} ended={p40}  e.g. 123456789
      P60:04-14:40/100 | P40:04-16:0/100S | S(0):04-18:0/0S R7 | R40:04-21:40/0 R6.failed.reopen FX payment_reopened/high | S(45):04-24:45/45 R7 | P45:04-26:0/45S | S(30):04-27:30/30 R7 | S(0):04-28:0/0S R7 | R45:05-12:0/0S R6.open.alert FX payment_failed/high(Jun)

form=own e extra own $60 04-27 conf=true: emails 1=P60:04-14 2=P40:04-16 3=S(0):04-18 4=R40:04-21 5=S(45):04-24 6=P45:04-26 7=S(60):04-27 8=S(0):04-28 9=R45:05-12; orders=90720
  [90720] rem=45 owed=0 open basis=balance applied={p60} ended={p40,p45}  e.g. 123456789
      P60:04-14:40/100 | P40:04-16:0/100S | S(0):04-18:0/0S R7 | R40:04-21:40/0 R6.failed.reopen FX payment_reopened/high | S(45):04-24:45/45 R7 | P45:04-26:0/45S | S(60):04-27:60/60 R7 | S(0):04-28:0/0S R7 | R45:05-12:45/0 R6.failed.reopen FX payment_reopened/high

form=own e extra own $60 04-27 conf=false: emails 1=P60:04-14 2=P40:04-16 3=S(0):04-18 4=R40:04-21 5=S(45):04-24 6=P45:04-26 7=S(60):04-27 8=S(0):04-28 9=R45:05-12; orders=90720
  [90720] rem=0 owed=0 SETTLED basis=closed applied={p60,p45} ended={p40}  e.g. 123456789
      P60:04-14:40/100 | P40:04-16:0/100S | S(0):04-18:0/0S R7 | R40:04-21:40/0 R6.failed.reopen FX payment_reopened/high | S(45):04-24:45/45 R7 | P45:04-26:0/45S | S(60):04-27:60/60 R7 | S(0):04-28:0/0S R7 | R45:05-12:0/0S R6.open.alert FX payment_failed/high(Jun)

form=own f #5 due-dated(05-01), sent 04-24 conf=true: emails 1=P60:04-14 2=P40:04-16 3=S(0):04-18 4=R40:04-21 5=S(45,due):05-01 6=P45:04-26 7=S(0):04-28 8=R45:05-12; orders=10080
  [10080] rem=45 owed=0 open basis=balance applied={p60} ended={p40,p45}  e.g. 12345678
      P60:04-14:40/100 | P40:04-16:0/100S | S(0):04-18:0/0S R7 | R40:04-21:40/0 R6.failed.reopen FX payment_reopened/high | S(45,due):05-01:40/0 R7 | P45:04-26:0/0S | S(0):04-28:0/0S R7 | R45:05-12:45/0 R6.failed.reopen FX payment_reopened/high

form=own f #5 due-dated(05-01), sent 04-24 conf=false: emails 1=P60:04-14 2=P40:04-16 3=S(0):04-18 4=R40:04-21 5=S(45,due):05-01 6=P45:04-26 7=S(0):04-28 8=R45:05-12; orders=10080
  [10080] rem=0 owed=0 SETTLED basis=closed applied={p60,p45} ended={p40}  e.g. 12345678
      P60:04-14:40/100 | P40:04-16:0/100S | S(0):04-18:0/0S R7 | R40:04-21:40/0 R6.failed.reopen FX payment_reopened/high | S(45,due):05-01:40/0 R7 | P45:04-26:0/0S | S(0):04-28:0/0S R7 | R45:05-12:0/0S R6.open.alert FX payment_failed/high(Jun)

form=own g last $0 also 04-24 conf=true: emails 1=P60:04-14 2=P40:04-16 3=S(0):04-18 4=R40:04-21 5=S(45):04-24 6=P45:04-26 7=S(0):04-24 8=R45:05-12; orders=10080
  [5040] rem=45 owed=45 open basis=balance applied={p60} ended={p40,p45}  e.g. 12346758
      P60:04-14:40/100 | P40:04-16:0/100S | S(0):04-18:0/0S R7 | R40:04-21:40/0 R6.failed.reopen FX payment_reopened/high | P45:04-26:0/0S | S(0):04-24:0/0S R7 | S(45):04-24:0/45S R7 | R45:05-12:45/45 R6.failed.reopen FX payment_reopened/high
  [4080] rem=0 owed=0 SETTLED basis=closed applied={p60} ended={p40,p45}  e.g. 12345687
      P60:04-14:40/100 | P40:04-16:0/100S | S(0):04-18:0/0S R7 | R40:04-21:40/0 R6.failed.reopen FX payment_reopened/high | S(45):04-24:45/45 R7 | P45:04-26:0/45S | R45:05-12:45/45 R6.failed.reopen FX payment_reopened/high | S(0):04-24:0/0S R7
  [960] rem=45 owed=0 open basis=balance applied={p60} ended={p40,p45}  e.g. 12345678
      P60:04-14:40/100 | P40:04-16:0/100S | S(0):04-18:0/0S R7 | R40:04-21:40/0 R6.failed.reopen FX payment_reopened/high | S(45):04-24:45/45 R7 | P45:04-26:0/45S | S(0):04-24:0/0S R7 | R45:05-12:45/0 R6.failed.reopen FX payment_reopened/high

form=own g last $0 also 04-24 conf=false: emails 1=P60:04-14 2=P40:04-16 3=S(0):04-18 4=R40:04-21 5=S(45):04-24 6=P45:04-26 7=S(0):04-24 8=R45:05-12; orders=10080
  [5040] rem=0 owed=45 SETTLED basis=balance applied={p60,p45} ended={p40}  e.g. 12346758
      P60:04-14:40/100 | P40:04-16:0/100S | S(0):04-18:0/0S R7 | R40:04-21:40/0 R6.failed.reopen FX payment_reopened/high | P45:04-26:0/0S | S(0):04-24:0/0S R7 | S(45):04-24:0/45S R7 | R45:05-12:0/45S R6.open.alert FX payment_failed/high(Jun)
  [5008] rem=0 owed=0 SETTLED basis=closed applied={p60,p45} ended={p40}  e.g. 12345678
      P60:04-14:40/100 | P40:04-16:0/100S | S(0):04-18:0/0S R7 | R40:04-21:40/0 R6.failed.reopen FX payment_reopened/high | S(45):04-24:45/45 R7 | P45:04-26:0/45S | S(0):04-24:0/0S R7 | R45:05-12:0/0S R6.open.alert FX payment_failed/high(Jun)
  [32] rem=0 owed=0 SETTLED basis=balance applied={p60,p45} ended={p40}  e.g. 12357468
      P60:04-14:40/100 | P40:04-16:0/100S | S(0):04-18:0/0S R7 | S(45):04-24:45/45 R7 | S(0):04-24:0/0S R7 | R40:04-21:45/0 R6.failed.reopen FX payment_reopened/high | P45:04-26:0/0S | R45:05-12:0/0S R6.open.alert FX payment_failed/high(Jun)
```

### M08 · A second own statement

Histories: H2–H8 as in the mission, each preceded by the $100 statement of Apr 2; H5 "remainder" for the $100 payment is a $0 statement. "from expected / balance / closed" = the figure the result was computed from; "paid" = payments applied. The harness ran `varies` (supported) for every history.

| kind | payment mode | history | orders | c12 final results `[count] result  e.g. order` | f91 (only where different) |
|---|---|---|---|---|---|
| fixed | seeded | H2 | 6 | [6] rem=0 owed=40 S from expected paid {p60}  e.g. 123 | same |
| fixed | seeded | H3 | 6 | [6] rem=0 owed=100 S from expected paid {p100}  e.g. 123 | same |
| fixed | seeded | H4 | 2 | [2] rem=80 owed=80 open from expected paid {}  e.g. 12 | same |
| fixed | seeded | H5 pay60@04-02 none | 2 | [2] rem=40 owed=100 open from expected paid {p}  e.g. 12 | same |
| fixed | seeded | H5 pay60@04-02 then remainder | 6 | [6] rem=0 owed=40 S from expected paid {p}  e.g. 123 | same |
| fixed | seeded | H5 pay60@04-02 then 100 | 6 | [6] rem=40 owed=100 open from expected paid {p}  e.g. 123 | same |
| fixed | seeded | H5 pay100@04-02 none | 2 | [2] rem=0 owed=100 S from expected paid {p}  e.g. 12 | same |
| fixed | seeded | H5 pay100@04-02 then remainder | 6 | [6] rem=0 owed=0 S from closed paid {p}  e.g. 123 | same |
| fixed | seeded | H5 pay100@04-02 then 100 | 6 | [6] rem=0 owed=100 S from expected paid {p}  e.g. 123 | same |
| fixed | seeded | H6 | 6 | [6] rem=40 owed=100 open from expected paid {p60}  e.g. 123 | same |
| fixed | seeded | H7 | 60 | [60] rem=60 owed=0 open from balance paid {} ended={p60}  e.g. 12345 | [40] rem=60 owed=0 open from balance paid {} ended={p60}  e.g. 12345<br>[20] rem=0 owed=0 S from closed paid {} ended={p60}  e.g. 12354 |
| fixed | seeded | H8 | 6 | [6] rem=0 owed=40 S from expected paid {p60}  e.g. 123 | same |
| fixed | engine | H2 | 6 | [6] rem=40 owed=40 open from expected paid {}  e.g. 123 | same |
| fixed | engine | H3 | 6 | [3] rem=0 owed=100 S from expected paid {auto04-14/100}  e.g. 123<br>[3] rem=100 owed=100 open from expected paid {}  e.g. 132 | same |
| fixed | engine | H4 | 2 | [2] rem=80 owed=80 open from expected paid {}  e.g. 12 | same |
| fixed | engine | H5 pay60@04-02 none | 2 | [2] rem=100 owed=100 open from expected paid {}  e.g. 12 | same |
| fixed | engine | H5 pay60@04-02 then remainder | 6 | [6] rem=40 owed=40 open from expected paid {}  e.g. 123 | same |
| fixed | engine | H5 pay60@04-02 then 100 | 6 | [6] rem=100 owed=100 open from expected paid {}  e.g. 123 | same |
| fixed | engine | H5 pay100@04-02 none | 2 | [1] rem=0 owed=100 S from expected paid {auto04-02/100}  e.g. 12<br>[1] rem=100 owed=100 open from expected paid {}  e.g. 21 | same |
| fixed | engine | H5 pay100@04-02 then remainder | 6 | [5] rem=0 owed=0 S from closed paid {}  e.g. 132<br>[1] rem=0 owed=0 S from closed paid {auto04-02/100}  e.g. 123 | same |
| fixed | engine | H5 pay100@04-02 then 100 | 6 | [5] rem=100 owed=100 open from expected paid {}  e.g. 132<br>[1] rem=0 owed=100 S from expected paid {auto04-02/100}  e.g. 123 | same |
| fixed | engine | H6 | 6 | [6] rem=100 owed=100 open from expected paid {}  e.g. 123 | same |
| fixed | engine | H7 | 60 | [60] rem=0 owed=0 S from closed paid {}  e.g. 12345 | same |
| fixed | engine | H8 | 6 | [6] rem=40 owed=40 open from expected paid {}  e.g. 123 | same |
| varies | seeded | H2 | 6 | [6] rem=0 owed=40 S from expected paid {p60}  e.g. 123 | same |
| varies | seeded | H3 | 6 | [6] rem=0 owed=100 S from expected paid {p100}  e.g. 123 | same |
| varies | seeded | H4 | 2 | [2] rem=80 owed=80 open from expected paid {}  e.g. 12 | same |
| varies | seeded | H5 pay60@04-02 none | 2 | [2] rem=40 owed=100 open from expected paid {p}  e.g. 12 | same |
| varies | seeded | H5 pay60@04-02 then remainder | 6 | [6] rem=0 owed=40 S from expected paid {p}  e.g. 123 | same |
| varies | seeded | H5 pay60@04-02 then 100 | 6 | [6] rem=40 owed=100 open from expected paid {p}  e.g. 123 | same |
| varies | seeded | H5 pay100@04-02 none | 2 | [2] rem=0 owed=100 S from expected paid {p}  e.g. 12 | same |
| varies | seeded | H5 pay100@04-02 then remainder | 6 | [6] rem=0 owed=0 S from closed paid {p}  e.g. 123 | same |
| varies | seeded | H5 pay100@04-02 then 100 | 6 | [6] rem=0 owed=100 S from expected paid {p}  e.g. 123 | same |
| varies | seeded | H6 | 6 | [6] rem=40 owed=100 open from expected paid {p60}  e.g. 123 | same |
| varies | seeded | H7 | 60 | [60] rem=60 owed=0 open from balance paid {} ended={p60}  e.g. 12345 | [40] rem=60 owed=0 open from balance paid {} ended={p60}  e.g. 12345<br>[20] rem=0 owed=0 S from closed paid {} ended={p60}  e.g. 12354 |
| varies | seeded | H8 | 6 | [6] rem=0 owed=40 S from expected paid {p60}  e.g. 123 | same |
| varies | engine | H2 | 6 | [6] rem=40 owed=40 open from expected paid {}  e.g. 123 | same |
| varies | engine | H3 | 6 | [5] rem=100 owed=100 open from expected paid {}  e.g. 132<br>[1] rem=0 owed=100 S from expected paid {auto04-14/100}  e.g. 123 | same |
| varies | engine | H4 | 2 | [2] rem=80 owed=80 open from expected paid {}  e.g. 12 | same |
| varies | engine | H5 pay60@04-02 none | 2 | [2] rem=100 owed=100 open from expected paid {}  e.g. 12 | same |
| varies | engine | H5 pay60@04-02 then remainder | 6 | [6] rem=40 owed=40 open from expected paid {}  e.g. 123 | same |
| varies | engine | H5 pay60@04-02 then 100 | 6 | [6] rem=100 owed=100 open from expected paid {}  e.g. 123 | same |
| varies | engine | H5 pay100@04-02 none | 2 | [1] rem=0 owed=100 S from expected paid {auto04-02/100}  e.g. 12<br>[1] rem=100 owed=100 open from expected paid {}  e.g. 21 | same |
| varies | engine | H5 pay100@04-02 then remainder | 6 | [5] rem=0 owed=0 S from closed paid {}  e.g. 132<br>[1] rem=0 owed=0 S from closed paid {auto04-02/100}  e.g. 123 | same |
| varies | engine | H5 pay100@04-02 then 100 | 6 | [5] rem=100 owed=100 open from expected paid {}  e.g. 132<br>[1] rem=0 owed=100 S from expected paid {auto04-02/100}  e.g. 123 | same |
| varies | engine | H6 | 6 | [6] rem=100 owed=100 open from expected paid {}  e.g. 123 | same |
| varies | engine | H7 | 60 | [60] rem=0 owed=0 S from closed paid {}  e.g. 12345 | same |
| varies | engine | H8 | 6 | [6] rem=40 owed=40 open from expected paid {}  e.g. 123 | same |

**Result after each email in date (listed) order, c12.** `fixed` and `varies` are both shown.

```
-- fixed seeded H2: 1=S(100):04-02 2=P60:04-14 3=S(40):04-20
  S(100):04-02 → rem 100 / owed 100 open expected [e=100 b=- c=-] R7.statement
  P60:04-14 → rem 40 / owed 100 open expected [e=100 b=- c=-] seeded ap={p60} end={}
  S(40):04-20 → rem 0 / owed 40 S expected [e=40 b=- c=-] R7.statement ap={p60} end={}
-- fixed seeded H3: 1=S(100):04-02 2=P100:04-14 3=S(100):04-20
  S(100):04-02 → rem 100 / owed 100 open expected [e=100 b=- c=-] R7.statement
  P100:04-14 → rem 0 / owed 100 S expected [e=100 b=- c=-] seeded ap={p100} end={}
  S(100):04-20 → rem 0 / owed 100 S expected [e=100 b=- c=-] R7.statement ap={p100} end={}
-- fixed seeded H4: 1=S(100):04-02 2=S(80):04-20
  S(100):04-02 → rem 100 / owed 100 open expected [e=100 b=- c=-] R7.statement
  S(80):04-20 → rem 80 / owed 80 open expected [e=80 b=- c=-] R7.statement
-- fixed seeded H5 pay60@04-02 none: 1=S(100):04-02 2=P60:04-02
  S(100):04-02 → rem 100 / owed 100 open expected [e=100 b=- c=-] R7.statement
  P60:04-02 → rem 40 / owed 100 open expected [e=100 b=- c=-] seeded ap={p} end={}
-- fixed seeded H5 pay60@04-02 then remainder: 1=S(100):04-02 2=P60:04-02 3=S(40):04-20
  S(100):04-02 → rem 100 / owed 100 open expected [e=100 b=- c=-] R7.statement
  P60:04-02 → rem 40 / owed 100 open expected [e=100 b=- c=-] seeded ap={p} end={}
  S(40):04-20 → rem 0 / owed 40 S expected [e=40 b=- c=-] R7.statement ap={p} end={}
-- fixed seeded H5 pay60@04-02 then 100: 1=S(100):04-02 2=P60:04-02 3=S(100):04-20
  S(100):04-02 → rem 100 / owed 100 open expected [e=100 b=- c=-] R7.statement
  P60:04-02 → rem 40 / owed 100 open expected [e=100 b=- c=-] seeded ap={p} end={}
  S(100):04-20 → rem 40 / owed 100 open expected [e=100 b=- c=-] R7.statement ap={p} end={}
-- fixed seeded H5 pay100@04-02 none: 1=S(100):04-02 2=P100:04-02
  S(100):04-02 → rem 100 / owed 100 open expected [e=100 b=- c=-] R7.statement
  P100:04-02 → rem 0 / owed 100 S expected [e=100 b=- c=-] seeded ap={p} end={}
-- fixed seeded H5 pay100@04-02 then remainder: 1=S(100):04-02 2=P100:04-02 3=S(0):04-20
  S(100):04-02 → rem 100 / owed 100 open expected [e=100 b=- c=-] R7.statement
  P100:04-02 → rem 0 / owed 100 S expected [e=100 b=- c=-] seeded ap={p} end={}
  S(0):04-20 → rem 0 / owed 0 S closed [e=0 b=- c=nothing_due@04-20] R7.statement ap={p} end={}
-- fixed seeded H5 pay100@04-02 then 100: 1=S(100):04-02 2=P100:04-02 3=S(100):04-20
  S(100):04-02 → rem 100 / owed 100 open expected [e=100 b=- c=-] R7.statement
  P100:04-02 → rem 0 / owed 100 S expected [e=100 b=- c=-] seeded ap={p} end={}
  S(100):04-20 → rem 0 / owed 100 S expected [e=100 b=- c=-] R7.statement ap={p} end={}
-- fixed seeded H6: 1=S(100):04-02 2=P60:04-14 3=S(100):04-20
  S(100):04-02 → rem 100 / owed 100 open expected [e=100 b=- c=-] R7.statement
  P60:04-14 → rem 40 / owed 100 open expected [e=100 b=- c=-] seeded ap={p60} end={}
  S(100):04-20 → rem 40 / owed 100 open expected [e=100 b=- c=-] R7.statement ap={p60} end={}
-- fixed seeded H7: 1=S(100):04-02 2=P60:04-14 3=S(40):04-20 4=S(0):04-28 5=R60:05-02
  S(100):04-02 → rem 100 / owed 100 open expected [e=100 b=- c=-] R7.statement
  P60:04-14 → rem 40 / owed 100 open expected [e=100 b=- c=-] seeded ap={p60} end={}
  S(40):04-20 → rem 0 / owed 40 S expected [e=40 b=- c=-] R7.statement ap={p60} end={}
  S(0):04-28 → rem 0 / owed 0 S closed [e=0 b=- c=nothing_due@04-28] R7.statement ap={p60} end={}
  R60:05-02 → rem 60 / owed 0 open balance [e=0 b=0@04-28 c=-] R6.failed.reopen FX payment_reopened/high/05-01 ap={} end={p60}
-- fixed seeded H8: 1=S(100):04-02 2=P60:04-14 3=S(40):04-14
  S(100):04-02 → rem 100 / owed 100 open expected [e=100 b=- c=-] R7.statement
  P60:04-14 → rem 40 / owed 100 open expected [e=100 b=- c=-] seeded ap={p60} end={}
  S(40):04-14 → rem 0 / owed 40 S expected [e=40 b=- c=-] R7.statement ap={p60} end={}
-- fixed engine H2: 1=S(100):04-02 2=P60:04-14 3=S(40):04-20
  S(100):04-02 → rem 100 / owed 100 open expected [e=100 b=- c=-] R7.statement
  P60:04-14 → rem 100 / owed 100 open expected [e=100 b=- c=-] R9.ask CARD partial/medium/05-01/60
  S(40):04-20 → rem 40 / owed 40 open expected [e=40 b=- c=-] R7.statement
-- fixed engine H3: 1=S(100):04-02 2=P100:04-14 3=S(100):04-20
  S(100):04-02 → rem 100 / owed 100 open expected [e=100 b=- c=-] R7.statement
  P100:04-14 → rem 0 / owed 100 S expected [e=100 b=- c=-] R9.auto CARD payment_row/low/05-01/100 FX payment_confirmed/silent/05-01 ap={auto100@04-14} end={}
  S(100):04-20 → rem 0 / owed 100 S expected [e=100 b=- c=-] R7.statement ap={auto100@04-14} end={}
-- fixed engine H4: 1=S(100):04-02 2=S(80):04-20
  S(100):04-02 → rem 100 / owed 100 open expected [e=100 b=- c=-] R7.statement
  S(80):04-20 → rem 80 / owed 80 open expected [e=80 b=- c=-] R7.statement
-- fixed engine H5 pay60@04-02 none: 1=S(100):04-02 2=P60:04-02
  S(100):04-02 → rem 100 / owed 100 open expected [e=100 b=- c=-] R7.statement
  P60:04-02 → rem 100 / owed 100 open expected [e=100 b=- c=-] R9.ask CARD partial/medium/05-01/60
-- fixed engine H5 pay60@04-02 then remainder: 1=S(100):04-02 2=P60:04-02 3=S(40):04-20
  S(100):04-02 → rem 100 / owed 100 open expected [e=100 b=- c=-] R7.statement
  P60:04-02 → rem 100 / owed 100 open expected [e=100 b=- c=-] R9.ask CARD partial/medium/05-01/60
  S(40):04-20 → rem 40 / owed 40 open expected [e=40 b=- c=-] R7.statement
-- fixed engine H5 pay60@04-02 then 100: 1=S(100):04-02 2=P60:04-02 3=S(100):04-20
  S(100):04-02 → rem 100 / owed 100 open expected [e=100 b=- c=-] R7.statement
  P60:04-02 → rem 100 / owed 100 open expected [e=100 b=- c=-] R9.ask CARD partial/medium/05-01/60
  S(100):04-20 → rem 100 / owed 100 open expected [e=100 b=- c=-] R7.statement
-- fixed engine H5 pay100@04-02 none: 1=S(100):04-02 2=P100:04-02
  S(100):04-02 → rem 100 / owed 100 open expected [e=100 b=- c=-] R7.statement
  P100:04-02 → rem 0 / owed 100 S expected [e=100 b=- c=-] R9.auto CARD payment_row/low/05-01/100 FX payment_confirmed/silent/05-01 ap={auto100@04-02} end={}
-- fixed engine H5 pay100@04-02 then remainder: 1=S(100):04-02 2=P100:04-02 3=S(0):04-20
  S(100):04-02 → rem 100 / owed 100 open expected [e=100 b=- c=-] R7.statement
  P100:04-02 → rem 0 / owed 100 S expected [e=100 b=- c=-] R9.auto CARD payment_row/low/05-01/100 FX payment_confirmed/silent/05-01 ap={auto100@04-02} end={}
  S(0):04-20 → rem 0 / owed 0 S closed [e=0 b=- c=nothing_due@04-20] R7.statement ap={auto100@04-02} end={}
-- fixed engine H5 pay100@04-02 then 100: 1=S(100):04-02 2=P100:04-02 3=S(100):04-20
  S(100):04-02 → rem 100 / owed 100 open expected [e=100 b=- c=-] R7.statement
  P100:04-02 → rem 0 / owed 100 S expected [e=100 b=- c=-] R9.auto CARD payment_row/low/05-01/100 FX payment_confirmed/silent/05-01 ap={auto100@04-02} end={}
  S(100):04-20 → rem 0 / owed 100 S expected [e=100 b=- c=-] R7.statement ap={auto100@04-02} end={}
-- fixed engine H6: 1=S(100):04-02 2=P60:04-14 3=S(100):04-20
  S(100):04-02 → rem 100 / owed 100 open expected [e=100 b=- c=-] R7.statement
  P60:04-14 → rem 100 / owed 100 open expected [e=100 b=- c=-] R9.ask CARD partial/medium/05-01/60
  S(100):04-20 → rem 100 / owed 100 open expected [e=100 b=- c=-] R7.statement
-- fixed engine H7: 1=S(100):04-02 2=P60:04-14 3=S(40):04-20 4=S(0):04-28 5=R60:05-02
  S(100):04-02 → rem 100 / owed 100 open expected [e=100 b=- c=-] R7.statement
  P60:04-14 → rem 100 / owed 100 open expected [e=100 b=- c=-] R9.ask CARD partial/medium/05-01/60
  S(40):04-20 → rem 40 / owed 40 open expected [e=40 b=- c=-] R7.statement
  S(0):04-28 → rem 0 / owed 0 S closed [e=0 b=- c=nothing_due@04-28] R7.statement
  R60:05-02 → rem 0 / owed 0 S closed [e=0 b=- c=nothing_due@04-28] R6.failed.reconcile CARD which_payment_failed/medium/05-01/60 FX payment_needs_review/medium/05-01
-- fixed engine H8: 1=S(100):04-02 2=P60:04-14 3=S(40):04-14
  S(100):04-02 → rem 100 / owed 100 open expected [e=100 b=- c=-] R7.statement
  P60:04-14 → rem 100 / owed 100 open expected [e=100 b=- c=-] R9.ask CARD partial/medium/05-01/60
  S(40):04-14 → rem 40 / owed 40 open expected [e=40 b=- c=-] R7.statement
-- varies seeded H2: 1=S(100):04-02 2=P60:04-14 3=S(40):04-20
  S(100):04-02 → rem 100 / owed 100 open expected [e=100 b=- c=-] R7.statement
  P60:04-14 → rem 40 / owed 100 open expected [e=100 b=- c=-] seeded ap={p60} end={}
  S(40):04-20 → rem 0 / owed 40 S expected [e=40 b=- c=-] R7.statement ap={p60} end={}
-- varies seeded H3: 1=S(100):04-02 2=P100:04-14 3=S(100):04-20
  S(100):04-02 → rem 100 / owed 100 open expected [e=100 b=- c=-] R7.statement
  P100:04-14 → rem 0 / owed 100 S expected [e=100 b=- c=-] seeded ap={p100} end={}
  S(100):04-20 → rem 0 / owed 100 S expected [e=100 b=- c=-] R7.statement ap={p100} end={}
-- varies seeded H4: 1=S(100):04-02 2=S(80):04-20
  S(100):04-02 → rem 100 / owed 100 open expected [e=100 b=- c=-] R7.statement
  S(80):04-20 → rem 80 / owed 80 open expected [e=80 b=- c=-] R7.statement
-- varies seeded H5 pay60@04-02 none: 1=S(100):04-02 2=P60:04-02
  S(100):04-02 → rem 100 / owed 100 open expected [e=100 b=- c=-] R7.statement
  P60:04-02 → rem 40 / owed 100 open expected [e=100 b=- c=-] seeded ap={p} end={}
-- varies seeded H5 pay60@04-02 then remainder: 1=S(100):04-02 2=P60:04-02 3=S(40):04-20
  S(100):04-02 → rem 100 / owed 100 open expected [e=100 b=- c=-] R7.statement
  P60:04-02 → rem 40 / owed 100 open expected [e=100 b=- c=-] seeded ap={p} end={}
  S(40):04-20 → rem 0 / owed 40 S expected [e=40 b=- c=-] R7.statement ap={p} end={}
-- varies seeded H5 pay60@04-02 then 100: 1=S(100):04-02 2=P60:04-02 3=S(100):04-20
  S(100):04-02 → rem 100 / owed 100 open expected [e=100 b=- c=-] R7.statement
  P60:04-02 → rem 40 / owed 100 open expected [e=100 b=- c=-] seeded ap={p} end={}
  S(100):04-20 → rem 40 / owed 100 open expected [e=100 b=- c=-] R7.statement ap={p} end={}
-- varies seeded H5 pay100@04-02 none: 1=S(100):04-02 2=P100:04-02
  S(100):04-02 → rem 100 / owed 100 open expected [e=100 b=- c=-] R7.statement
  P100:04-02 → rem 0 / owed 100 S expected [e=100 b=- c=-] seeded ap={p} end={}
-- varies seeded H5 pay100@04-02 then remainder: 1=S(100):04-02 2=P100:04-02 3=S(0):04-20
  S(100):04-02 → rem 100 / owed 100 open expected [e=100 b=- c=-] R7.statement
  P100:04-02 → rem 0 / owed 100 S expected [e=100 b=- c=-] seeded ap={p} end={}
  S(0):04-20 → rem 0 / owed 0 S closed [e=0 b=- c=nothing_due@04-20] R7.statement ap={p} end={}
-- varies seeded H5 pay100@04-02 then 100: 1=S(100):04-02 2=P100:04-02 3=S(100):04-20
  S(100):04-02 → rem 100 / owed 100 open expected [e=100 b=- c=-] R7.statement
  P100:04-02 → rem 0 / owed 100 S expected [e=100 b=- c=-] seeded ap={p} end={}
  S(100):04-20 → rem 0 / owed 100 S expected [e=100 b=- c=-] R7.statement ap={p} end={}
-- varies seeded H6: 1=S(100):04-02 2=P60:04-14 3=S(100):04-20
  S(100):04-02 → rem 100 / owed 100 open expected [e=100 b=- c=-] R7.statement
  P60:04-14 → rem 40 / owed 100 open expected [e=100 b=- c=-] seeded ap={p60} end={}
  S(100):04-20 → rem 40 / owed 100 open expected [e=100 b=- c=-] R7.statement ap={p60} end={}
-- varies seeded H7: 1=S(100):04-02 2=P60:04-14 3=S(40):04-20 4=S(0):04-28 5=R60:05-02
  S(100):04-02 → rem 100 / owed 100 open expected [e=100 b=- c=-] R7.statement
  P60:04-14 → rem 40 / owed 100 open expected [e=100 b=- c=-] seeded ap={p60} end={}
  S(40):04-20 → rem 0 / owed 40 S expected [e=40 b=- c=-] R7.statement ap={p60} end={}
  S(0):04-28 → rem 0 / owed 0 S closed [e=0 b=- c=nothing_due@04-28] R7.statement ap={p60} end={}
  R60:05-02 → rem 60 / owed 0 open balance [e=0 b=0@04-28 c=-] R6.failed.reopen FX payment_reopened/high/05-01 ap={} end={p60}
-- varies seeded H8: 1=S(100):04-02 2=P60:04-14 3=S(40):04-14
  S(100):04-02 → rem 100 / owed 100 open expected [e=100 b=- c=-] R7.statement
  P60:04-14 → rem 40 / owed 100 open expected [e=100 b=- c=-] seeded ap={p60} end={}
  S(40):04-14 → rem 0 / owed 40 S expected [e=40 b=- c=-] R7.statement ap={p60} end={}
-- varies engine H2: 1=S(100):04-02 2=P60:04-14 3=S(40):04-20
  S(100):04-02 → rem 100 / owed 100 open expected [e=100 b=- c=-] R7.statement
  P60:04-14 → rem 100 / owed 100 open expected [e=100 b=- c=-] R9.ask CARD partial/medium/05-01/60
  S(40):04-20 → rem 40 / owed 40 open expected [e=40 b=- c=-] R7.statement
-- varies engine H3: 1=S(100):04-02 2=P100:04-14 3=S(100):04-20
  S(100):04-02 → rem 100 / owed 100 open expected [e=100 b=- c=-] R7.statement
  P100:04-14 → rem 0 / owed 100 S expected [e=100 b=- c=-] R9.auto CARD payment_row/low/05-01/100 FX payment_confirmed/silent/05-01 ap={auto100@04-14} end={}
  S(100):04-20 → rem 0 / owed 100 S expected [e=100 b=- c=-] R7.statement ap={auto100@04-14} end={}
-- varies engine H4: 1=S(100):04-02 2=S(80):04-20
  S(100):04-02 → rem 100 / owed 100 open expected [e=100 b=- c=-] R7.statement
  S(80):04-20 → rem 80 / owed 80 open expected [e=80 b=- c=-] R7.statement
-- varies engine H5 pay60@04-02 none: 1=S(100):04-02 2=P60:04-02
  S(100):04-02 → rem 100 / owed 100 open expected [e=100 b=- c=-] R7.statement
  P60:04-02 → rem 100 / owed 100 open expected [e=100 b=- c=-] R9.ask CARD partial/medium/05-01/60
-- varies engine H5 pay60@04-02 then remainder: 1=S(100):04-02 2=P60:04-02 3=S(40):04-20
  S(100):04-02 → rem 100 / owed 100 open expected [e=100 b=- c=-] R7.statement
  P60:04-02 → rem 100 / owed 100 open expected [e=100 b=- c=-] R9.ask CARD partial/medium/05-01/60
  S(40):04-20 → rem 40 / owed 40 open expected [e=40 b=- c=-] R7.statement
-- varies engine H5 pay60@04-02 then 100: 1=S(100):04-02 2=P60:04-02 3=S(100):04-20
  S(100):04-02 → rem 100 / owed 100 open expected [e=100 b=- c=-] R7.statement
  P60:04-02 → rem 100 / owed 100 open expected [e=100 b=- c=-] R9.ask CARD partial/medium/05-01/60
  S(100):04-20 → rem 100 / owed 100 open expected [e=100 b=- c=-] R7.statement
-- varies engine H5 pay100@04-02 none: 1=S(100):04-02 2=P100:04-02
  S(100):04-02 → rem 100 / owed 100 open expected [e=100 b=- c=-] R7.statement
  P100:04-02 → rem 0 / owed 100 S expected [e=100 b=- c=-] R9.auto CARD payment_row/low/05-01/100 FX payment_confirmed/silent/05-01 ap={auto100@04-02} end={}
-- varies engine H5 pay100@04-02 then remainder: 1=S(100):04-02 2=P100:04-02 3=S(0):04-20
  S(100):04-02 → rem 100 / owed 100 open expected [e=100 b=- c=-] R7.statement
  P100:04-02 → rem 0 / owed 100 S expected [e=100 b=- c=-] R9.auto CARD payment_row/low/05-01/100 FX payment_confirmed/silent/05-01 ap={auto100@04-02} end={}
  S(0):04-20 → rem 0 / owed 0 S closed [e=0 b=- c=nothing_due@04-20] R7.statement ap={auto100@04-02} end={}
-- varies engine H5 pay100@04-02 then 100: 1=S(100):04-02 2=P100:04-02 3=S(100):04-20
  S(100):04-02 → rem 100 / owed 100 open expected [e=100 b=- c=-] R7.statement
  P100:04-02 → rem 0 / owed 100 S expected [e=100 b=- c=-] R9.auto CARD payment_row/low/05-01/100 FX payment_confirmed/silent/05-01 ap={auto100@04-02} end={}
  S(100):04-20 → rem 0 / owed 100 S expected [e=100 b=- c=-] R7.statement ap={auto100@04-02} end={}
-- varies engine H6: 1=S(100):04-02 2=P60:04-14 3=S(100):04-20
  S(100):04-02 → rem 100 / owed 100 open expected [e=100 b=- c=-] R7.statement
  P60:04-14 → rem 100 / owed 100 open expected [e=100 b=- c=-] R9.ask CARD partial/medium/05-01/60
  S(100):04-20 → rem 100 / owed 100 open expected [e=100 b=- c=-] R7.statement
-- varies engine H7: 1=S(100):04-02 2=P60:04-14 3=S(40):04-20 4=S(0):04-28 5=R60:05-02
  S(100):04-02 → rem 100 / owed 100 open expected [e=100 b=- c=-] R7.statement
  P60:04-14 → rem 100 / owed 100 open expected [e=100 b=- c=-] R9.ask CARD partial/medium/05-01/60
  S(40):04-20 → rem 40 / owed 40 open expected [e=40 b=- c=-] R7.statement
  S(0):04-28 → rem 0 / owed 0 S closed [e=0 b=- c=nothing_due@04-28] R7.statement
  R60:05-02 → rem 0 / owed 0 S closed [e=0 b=- c=nothing_due@04-28] R6.failed.reconcile CARD which_payment_failed/medium/05-01/60 FX payment_needs_review/medium/05-01
-- varies engine H8: 1=S(100):04-02 2=P60:04-14 3=S(40):04-14
  S(100):04-02 → rem 100 / owed 100 open expected [e=100 b=- c=-] R7.statement
  P60:04-14 → rem 100 / owed 100 open expected [e=100 b=- c=-] R9.ask CARD partial/medium/05-01/60
  S(40):04-14 → rem 40 / owed 40 open expected [e=40 b=- c=-] R7.statement
```

**Traces of the other distinct results (c12), and every f91 trace that differs.**

```
-- f91 fixed seeded H7 [20] rem=0 owed=0 SETTLED basis=closed applied={} ended={p60}  e.g. 12354
  S(100):04-02 → rem 100 / owed 100 open expected [e=100 b=- c=-] R7.statement
  P60:04-14 → rem 40 / owed 100 open expected [e=100 b=- c=-] seeded ap={p60} end={}
  S(40):04-20 → rem 0 / owed 40 S expected [e=40 b=- c=-] R7.statement ap={p60} end={}
  R60:05-02 → rem 40 / owed 40 open expected [e=40 b=- c=-] R6.failed.reopen FX payment_reopened/high/05-01 ap={} end={p60}
  S(0):04-28 → rem 0 / owed 0 S closed [e=0 b=- c=nothing_due@04-28] R7.statement ap={} end={p60}
-- fixed engine H3 [3] rem=100 owed=100 open basis=expected applied={} ended={}  e.g. 132
  S(100):04-02 → rem 100 / owed 100 open expected [e=100 b=- c=-] R7.statement
  S(100):04-20 → rem 100 / owed 100 open expected [e=100 b=- c=-] R7.statement
  P100:04-14 → rem 100 / owed 100 open expected [e=100 b=- c=-] R9.ask CARD early_payment/medium/05-01/100
-- fixed engine H5 pay100@04-02 none [1] rem=100 owed=100 open basis=expected applied={} ended={}  e.g. 21
  P100:04-02 → rem 100 / owed 100 open billtap [e=- b=- c=-] R9.ask CARD early_payment/medium/05-01/100
  S(100):04-02 → rem 100 / owed 100 open expected [e=100 b=- c=-] R7.statement
-- fixed engine H5 pay100@04-02 then remainder [5] rem=0 owed=0 SETTLED basis=closed applied={} ended={}  e.g. 132
  S(100):04-02 → rem 100 / owed 100 open expected [e=100 b=- c=-] R7.statement
  S(0):04-20 → rem 0 / owed 0 S closed [e=0 b=- c=nothing_due@04-20] R7.statement
  P100:04-02 → rem 0 / owed 0 S closed [e=0 b=- c=nothing_due@04-20] R9.ask CARD early_payment/medium/06-01/100
-- fixed engine H5 pay100@04-02 then 100 [5] rem=100 owed=100 open basis=expected applied={} ended={}  e.g. 132
  S(100):04-02 → rem 100 / owed 100 open expected [e=100 b=- c=-] R7.statement
  S(100):04-20 → rem 100 / owed 100 open expected [e=100 b=- c=-] R7.statement
  P100:04-02 → rem 100 / owed 100 open expected [e=100 b=- c=-] R9.ask CARD early_payment/medium/05-01/100
-- f91 varies seeded H7 [20] rem=0 owed=0 SETTLED basis=closed applied={} ended={p60}  e.g. 12354
  S(100):04-02 → rem 100 / owed 100 open expected [e=100 b=- c=-] R7.statement
  P60:04-14 → rem 40 / owed 100 open expected [e=100 b=- c=-] seeded ap={p60} end={}
  S(40):04-20 → rem 0 / owed 40 S expected [e=40 b=- c=-] R7.statement ap={p60} end={}
  R60:05-02 → rem 40 / owed 40 open expected [e=40 b=- c=-] R6.failed.reopen FX payment_reopened/high/05-01 ap={} end={p60}
  S(0):04-28 → rem 0 / owed 0 S closed [e=0 b=- c=nothing_due@04-28] R7.statement ap={} end={p60}
-- varies engine H3 [5] rem=100 owed=100 open basis=expected applied={} ended={}  e.g. 132
  S(100):04-02 → rem 100 / owed 100 open expected [e=100 b=- c=-] R7.statement
  S(100):04-20 → rem 100 / owed 100 open expected [e=100 b=- c=-] R7.statement
  P100:04-14 → rem 100 / owed 100 open expected [e=100 b=- c=-] R9.ask CARD early_payment/medium/05-01/100
-- varies engine H5 pay100@04-02 none [1] rem=100 owed=100 open basis=expected applied={} ended={}  e.g. 21
  P100:04-02 → rem 100 / owed 100 open billtap [e=- b=- c=-] R9.ask CARD early_payment/medium/05-01/100
  S(100):04-02 → rem 100 / owed 100 open expected [e=100 b=- c=-] R7.statement
-- varies engine H5 pay100@04-02 then remainder [5] rem=0 owed=0 SETTLED basis=closed applied={} ended={}  e.g. 132
  S(100):04-02 → rem 100 / owed 100 open expected [e=100 b=- c=-] R7.statement
  S(0):04-20 → rem 0 / owed 0 S closed [e=0 b=- c=nothing_due@04-20] R7.statement
  P100:04-02 → rem 0 / owed 0 S closed [e=0 b=- c=nothing_due@04-20] R9.ask CARD early_payment/medium/06-01/100
-- varies engine H5 pay100@04-02 then 100 [5] rem=100 owed=100 open basis=expected applied={} ended={}  e.g. 132
  S(100):04-02 → rem 100 / owed 100 open expected [e=100 b=- c=-] R7.statement
  S(100):04-20 → rem 100 / owed 100 open expected [e=100 b=- c=-] R7.statement
  P100:04-02 → rem 100 / owed 100 open expected [e=100 b=- c=-] R9.ask CARD early_payment/medium/05-01/100
```

Observed: in seeded mode c12 and f91 differ only in H7 (f91: 20 of 60 orders settle at rem 0; c12: all 60 give rem 60). In engine mode, receipts below the amount record nothing, so H2/H6/H8 results reflect asks rather than payments.

---

## Group 3

### M09 · Records holding statement figures and balances

| Record (`records/records.ts`) | Fields (optional = `?`) | New value |
|---|---|---|
| `CycleState` `:184-202` | `statementDate?` own statement's date that opened the window; `expected?{amountCents,basis statement\|minimum_due\|whole_bill\|assumed_from_range,decisionId\|null}`; `minimumDue?`; `settledAmount?{…,basis user\|assumed_from_range,replacedCents}`; `closedBy?`; `closedAsOf?`; `balanceAssertion?{amountCents,statementDate,decisionId}`; `closedRedacted`; `openRedacted?{paymentsToCheck}` | each a single slot: **overwrite** |
| `Claim` `:100-111` | observationId, eventIndex, eventKey, interpretation, kind, `amounts[]{amountCents?,currency,meaning,source,locatorId?,templateDigest?}`, effectiveDate, dateMeaning, identifiers[], confirmationNumber?, scheduleId?, plainTextAgrees, attemptId? | one record per claim (coexist) |
| `Observation` `:95-99` | message id, copyKeys, verdict, parserVersion, sentAt, observedAt | per email |
| `Decision` `:134-152` | ruleId, outcome, result, reasons, templateDigest?, `inputs` (json: facts + interpretations + state), contentDigest, supersedes? | appended |
| `Card` `:153-158` | kind, decisionId, occurrences, wording, state — **no amount or date field** (the engine's `CardSpec` has `amountCents`) | |
| `PaymentAttempt`/`Overlay`/`Allocation` `:112-126` | payment amounts and `effectiveDate`, `endedOn`, `failedOn` (no statement figure) | |
| `BillEmailBinding` `:89` | `statementSeen` boolean | set once |
| `MonitoringEvent` `:203-206` | no amounts | |
| Returned only: `CombinedCycle` (`combine.ts:172-181`); `EmailCycleView.expected/balanceAsOf/closed` (`app/types.ts:89-96`, declared, no producer) | | |

**Writers** (change → `state.ts`): `apply_statement` `:144-151` (written `decide.ts:1058` unless older statement; `expected`/`minimumDueCents` only if sets and not stale); `set_balance_assertion` `:154-156` (`decide.ts:768,1021-1029,1071,1098,1123`); `set_closure` `:159-164`, `clear_closure` `:166-170` (`764,1019-1029,1069,1124`); `set_settled_amount` `:139-143` (`851` only); `move_cycle_state` `:186-199` (`displace.ts:77`). `applyChanges` always writes `decisionId: null`. No `note_owed` change, field or string exists in `src/` (searched).

**What remains of a processed statement:** only what reached those slots (statement date, chosen amount as expected and/or balance, minimum due, closure) plus `statementSeen`. Past-due amounts on the statement claim, unchosen amounts, `balance` meaning, identifiers, source and message identity are **not** in `CycleState`; a statement that altered nothing leaves no trace there. They have schemas in `Claim` and `Decision.inputs`, but **no non-test code writes a `Claim`, `Observation` or `Decision` from a proposal** (excluded for this revision; `store/kernel.ts` only handles generic writes).

**Serialization/versioning:** JSON text via `encode` (`records/codec.ts:16-19`), strict schema on read and write (`30-34`); `SCHEMA_VERSION = 1` (`records.ts:11`); `DecisionInputs.version = 2` (`decide.ts:618`), stored as untyped `json`; validated by `decodeDecisionInputs` (`replay.ts:77-85`).
**Coverage:** `records/*.ts`, `store/{kernel,effects,port,memory}.ts`, `app/types.ts`, `engine/types.ts`; grep for record-kind string literals outside tests. Derived.

### M10 · What can be told about a cycle's set of own statements

From `CycleState`: at most (i) the **latest date** among applied statements (`statementDate` never moves back, `decide.ts:1047-1058`), (ii) the **last applied qualifying amount** (`expected`), (iii) the last balance assertion and closure. **No count, no list, no per-statement identity or amount history.** `statementSeen` is a per-binding boolean.

| Case | Retained | Indistinguishable from |
|---|---|---|
| one statement $50 on Apr 10 | date 04-10, expected 50 | same followed by an older $70 (returns `[]`); or by the same $50 again |
| $50 Apr 10, then $50 Apr 20 | 04-20, 50 | $50 Apr 10 then an **amountless** statement Apr 20 |
| $50 then $0 | expected 0, closure | $0 alone on that date (the $50 is gone) |
| late, earlier-dated | nothing | never read |
| two with one date | the **later read** amount | that amount alone; reversed read order gives the other (no tie-break across calls; within one call `compareUnits`) |
| undated (due-only) | amount without date; dated-then-undated ignores the undated | read order decides between undated ones |
| duplicate/resend as `copyOf` | nothing (`R1.copy`, `rules.ts:54`) | — |
| unverified | nothing in `CycleState` (`R7.unverified`) | never read |
| re-attributed by bill edit | fields move together (`state.ts:28-31,186-199`), origin loses them, `displacedAt` set | a cycle that received them directly, except `displacedAt` on the origin |
| cycle created by payment or schedule | usually **no `CycleState` at all** until a change names it; a new one has only occurrence/bill/due date (`state.ts:34-48`) | — |
| balance from past due vs own statement | same `{amountCents,statementDate}` | only `decisionId` could tell (null in engine state) |

Probes (also `raw/out_m14.txt`):

```
=== undated 50 then 70
  S(50,due):05-01 sent 2026-04-10 -> rem=rem=50 rules=R7.statement changes=[apply(05-01,d=-,exp=50); update_binding] cards=[] effects=[]
  S(70,due):05-01 sent 2026-04-20 -> rem=rem=70 rules=R7.statement changes=[apply(05-01,d=-,exp=70)] cards=[] effects=[]
  {"occurrence":"bill-A@2026-05-01","billId":"bill-A","dueDate":"2026-05-01","closedRedacted":false,"cycleRevision":0,"planRevision":0,"expected":{"amountCents":7000,"basis":"statement","decisionId":null}}
=== undated 70 then 50
  S(70,due):05-01 sent 2026-04-20 -> rem=rem=70 rules=R7.statement changes=[apply(05-01,d=-,exp=70); update_binding] cards=[] effects=[]
  S(50,due):05-01 sent 2026-04-10 -> rem=rem=50 rules=R7.statement changes=[apply(05-01,d=-,exp=50)] cards=[] effects=[]
  {"occurrence":"bill-A@2026-05-01","billId":"bill-A","dueDate":"2026-05-01","closedRedacted":false,"cycleRevision":0,"planRevision":0,"expected":{"amountCents":5000,"basis":"statement","decisionId":null}}
=== dated then undated
  S(50):04-10 sent 2026-04-10 -> rem=rem=50 rules=R7.statement changes=[apply(05-01,d=04-10,exp=50); update_binding] cards=[] effects=[]
  S(70,due):05-01 sent 2026-04-20 -> rem=rem=50 rules=R7.statement changes=[] cards=[] effects=[]
  {"occurrence":"bill-A@2026-05-01","billId":"bill-A","dueDate":"2026-05-01","closedRedacted":false,"cycleRevision":0,"planRevision":0,"statementDate":"2026-04-10","expected":{"amountCents":5000,"basis":"statement","decisionId":null}}
=== undated then dated
  S(70,due):05-01 sent 2026-04-20 -> rem=rem=70 rules=R7.statement changes=[apply(05-01,d=-,exp=70); update_binding] cards=[] effects=[]
  S(50):04-10 sent 2026-04-10 -> rem=rem=50 rules=R7.statement changes=[apply(05-01,d=04-10,exp=50)] cards=[] effects=[]
  {"occurrence":"bill-A@2026-05-01","billId":"bill-A","dueDate":"2026-05-01","closedRedacted":false,"cycleRevision":0,"planRevision":0,"expected":{"amountCents":5000,"basis":"statement","decisionId":null},"statementDate":"2026-04-10"}
=== undated zero then undated 50
  S(0,due):05-01 sent 2026-04-10 -> rem=rem=0 rules=R7.statement changes=[apply(05-01,d=-,exp=0); update_binding; close(05-01,nothing_due,-)] cards=[] effects=[]
  S(50,due):05-01 sent 2026-04-20 -> rem=rem=50 rules=R7.statement changes=[apply(05-01,d=-,exp=50); unclose(05-01)] cards=[] effects=[]
  {"occurrence":"bill-A@2026-05-01","billId":"bill-A","dueDate":"2026-05-01","closedRedacted":false,"cycleRevision":0,"planRevision":0,"expected":{"amountCents":5000,"basis":"statement","decisionId":null}}
=== undated 50 then undated zero
  S(50,due):05-01 sent 2026-04-10 -> rem=rem=50 rules=R7.statement changes=[apply(05-01,d=-,exp=50); update_binding] cards=[] effects=[]
  S(0,due):05-01 sent 2026-04-20 -> rem=rem=0 rules=R7.statement changes=[apply(05-01,d=-,exp=0); close(05-01,nothing_due,-)] cards=[] effects=[]
  {"occurrence":"bill-A@2026-05-01","billId":"bill-A","dueDate":"2026-05-01","closedRedacted":false,"cycleRevision":0,"planRevision":0,"expected":{"amountCents":0,"basis":"statement","decisionId":null},"closedBy":"nothing_due"}
=== undated zero then dated 50
  S(0,due):05-01 sent 2026-04-10 -> rem=rem=0 rules=R7.statement changes=[apply(05-01,d=-,exp=0); update_binding; close(05-01,nothing_due,-)] cards=[] effects=[]
  S(50):04-05 sent 2026-04-05 -> rem=rem=50 rules=R7.statement changes=[apply(05-01,d=04-05,exp=50); unclose(05-01); assert(05-01,50@04-05)] cards=[] effects=[]
  {"occurrence":"bill-A@2026-05-01","billId":"bill-A","dueDate":"2026-05-01","closedRedacted":false,"cycleRevision":0,"planRevision":0,"expected":{"amountCents":5000,"basis":"statement","decisionId":null},"statementDate":"2026-04-05","balanceAssertion":{"amountCents":5000,"statementDate":"2026-04-05","decisionId":null}}
```

**Coverage:** derived from `state.ts`, `decide.ts`, records; pairs observed by M10/M14 scripts, except re-attribution and unverified rows (derived). Stored `Claim`/`Decision` rows would distinguish more, but nothing writes them here.

### M11 · Reading, re-reading, out-of-order mail

**Model: both.** `decide` is a pure function that adjusts held state by `Change`s; `combineFacts` **recalculates** amounts from retained payment rows and the single stored figures every time. Statement history is not recalculated (M10).

**Phases:** refuse malformed (`decide.ts:169`) → canonicalize input (`171`) → resolve and order units (`175-176`) → decide each on the state left by earlier ones (`180-202`) → return proposals. No side effects, so a stop inside `decide` leaves nothing. Commit: `Kernel.transact` (`store/kernel.ts:186-…`) serializes through one queue, checks decision identities (`199-210`: all present with same digest → `already_applied`; differing → `email_changed`), then expectations, then commits atomically. **No caller turns proposals into a transaction**, so behavior between emails or between an email's commit and its processed mark is unresolved in code; `03:39` states all commit together with the processed mark.

**Late / out of order** (observed): earlier-dated own statement → `[]`; earlier past due → `not_contradicted`; earlier payment read after a balance → not subtracted (`combine.ts:159`); return before its payment → no tie: alert on an open cycle (or `R6.failed.reconcile` if closed) and nothing remembered by the engine. The caller is to pass it back as `reportedFailures` (`engine/types.ts`, `EngineState`; "S6 supplies", not built). With it, the later receipt is `R9.kept_as_evidence` and records nothing (observed); without it, it is treated as fresh (engine-mode probe in M04: `R9.ask`).

**Same email again:** with `copyOf` → ignored. As a new observation without it (M14 probes): repeated $0 → only `apply_statement`; repeated return → `R6.already_ended` (`attach_evidence`); older statement → `[]`.

**Order independence, claimed and by what:** within one call, canonical sort (`decide.ts:170-171`, `canonical.ts`, `claimOrder.ts`); tests run `expectOrderFree` after each (`fixturesA.ts:320`, `permute.ts:111`), which permutes **supply order of collections, not email read order**. Across calls it rests on date gates (`decide.ts:468-483`, `combine.ts:155-159`); `03:21` states it. Read-order tests: `reviewCycle13.test.ts:48,62`; `reviewCycle14.test.ts:42`; S-75/S-76/S-79. Tests that **pin order dependence**: `reviewCycle18.test.ts:2307` (sent-date return), `:3450-3492` (C18-10w "X42"), `:3897` (z-before-05). Order dependence also observed: M03 same-date, M06, M07, M10 undated.
**Coverage:** `decide.ts`, `kernel.ts`, `owner.ts` (reported failures), `replay.ts`; grep `reportedFailures|copyOf`.

### M12 · Record shapes across revisions

`records/` and `store/` are **identical** between f91 and the app revision (`diff -rq`), and `baa5d7c` differs from it only in engine files and tests. So schema shapes are the same; what differs is which fields a revision fills.

| Writer | Shape difference | App revision on next event |
|---|---|---|
| f91 | own dated $0 always `closedBy nothing_due`, even when a later-dated return was already read; no `balanceAssertion` from own statements | treats the closure as $0 as of `closedAsOf`: stays rem 0 on $0 / next-pd0 / payment; a positive own statement clears it and asserts (`decide.ts:1067-1071`); it does **not** recompute the add-back |
| f91 | positive own statement after a $0: `expected` only, `closedBy` cleared | read on the expected basis |
| `baa5d7c` | statement functions textually identical to the app revision; states produced were identical in the 4 histories | same as own |
| f91 | `Decision.inputs.version` 1 | `replay` throws (`replay.ts:33`), `decodeDecisionInputs` returns null (`:78`) |
| `baa5d7c` | version 2; `replay.ts` resolves the owner differently (`sentAt` path vs `ownerInputOf`) | whether its stored inputs replay to the same answer: **unresolved** (not run) |

**Told apart:** only by `DecisionInputs.version`; nothing marks which revision wrote a `CycleState`. Version check: only a **newer** store `schemaVersion` is refused (`kernel.ts:129-130`). No migration or restore code; no user-action handler. **Observed in a store:** none — no persisted store is in the roots (`engine/__tests__/syntheticS71.json` is test input); every shape is only producible.

States produced by each revision's own engine, then continued by the app revision:

```
=== written by base: retThenZero: rem=30 owed=0 open basis=balance [exp=0 bal=0@04-10 closed=- stDate=04-10] applied={} ended={p}
  next S(45):04-25 -> rem=45 owed=45 open basis=balance [exp=45 bal=45@04-25 closed=- stDate=04-25] applied={} ended={p} || rules=R7.statement changes=[apply(05-01,d=04-25,exp=45); assert(05-01,45@04-25)] cards=[] effects=[]
  next S(0):04-25 -> rem=0 owed=0 SETTLED basis=closed [exp=0 bal=0@04-25 closed=nothing_due@04-25 stDate=04-25] applied={} ended={p} || rules=R7.statement changes=[apply(05-01,d=04-25,exp=0); assert(05-01,0@04-25); close(05-01,nothing_due,04-25)] cards=[] effects=[]
  next S(100,pd0):05-10 -> rem=0 owed=0 SETTLED basis=closed [exp=0 bal=0@04-10 closed=settled_per_statement@05-10 stDate=04-10] applied={} ended={p} || rules=R7.statement changes=[apply(06-01,d=05-10,exp=100); close(05-01,settled_per_statement,05-10)] cards=[] effects=[]
  next P10:04-26 -> rem=20 owed=0 open basis=balance [exp=0 bal=0@04-10 closed=- stDate=04-10] applied={q} ended={p} || rules=(seeded payment) changes=[] cards=[] effects=[]
=== written by base: zeroThenRet: rem=0 owed=0 SETTLED basis=closed [exp=0 bal=- closed=nothing_due@04-10 stDate=04-10] applied={p} ended={}
  next S(45):04-25 -> rem=45 owed=45 open basis=balance [exp=45 bal=45@04-25 closed=- stDate=04-25] applied={p} ended={} || rules=R7.statement changes=[apply(05-01,d=04-25,exp=45); unclose(05-01); assert(05-01,45@04-25)] cards=[] effects=[]
  next S(0):04-25 -> rem=0 owed=0 SETTLED basis=closed [exp=0 bal=- closed=nothing_due@04-25 stDate=04-25] applied={p} ended={} || rules=R7.statement changes=[apply(05-01,d=04-25,exp=0); close(05-01,nothing_due,04-25)] cards=[] effects=[]
  next S(100,pd0):05-10 -> rem=0 owed=0 SETTLED basis=closed [exp=0 bal=- closed=nothing_due@04-10 stDate=04-10] applied={p} ended={} || rules=R7.statement changes=[apply(06-01,d=05-10,exp=100)] cards=[] effects=[]
  next P10:04-26 -> rem=0 owed=0 SETTLED basis=closed [exp=0 bal=- closed=nothing_due@04-10 stDate=04-10] applied={p,q} ended={} || rules=(seeded payment) changes=[] cards=[] effects=[]
  next R30:04-12 -> rem=30 owed=0 open basis=balance [exp=0 bal=0@04-10 closed=- stDate=04-10] applied={} ended={p} || rules=R6.failed.reopen changes=[set_attempt_status; reverse_allocation; unclose(05-01); assert(05-01,0@04-10)] cards=[] effects=[payment_reopened/high/05-01]
  next R30:04-08 -> rem=0 owed=0 SETTLED basis=closed [exp=0 bal=- closed=nothing_due@04-10 stDate=04-10] applied={} ended={p} || rules=R6.failed.correct changes=[set_attempt_status; reverse_allocation] cards=[] effects=[payment_corrected/medium/05-01]
=== written by base: posThenZero: rem=0 owed=0 SETTLED basis=closed [exp=0 bal=- closed=nothing_due@04-20 stDate=04-20] applied={} ended={}
  next S(45):04-25 -> rem=45 owed=45 open basis=balance [exp=45 bal=45@04-25 closed=- stDate=04-25] applied={} ended={} || rules=R7.statement changes=[apply(05-01,d=04-25,exp=45); unclose(05-01); assert(05-01,45@04-25)] cards=[] effects=[]
  next S(0):04-25 -> rem=0 owed=0 SETTLED basis=closed [exp=0 bal=- closed=nothing_due@04-25 stDate=04-25] applied={} ended={} || rules=R7.statement changes=[apply(05-01,d=04-25,exp=0); close(05-01,nothing_due,04-25)] cards=[] effects=[]
  next S(100,pd0):05-10 -> rem=0 owed=0 SETTLED basis=closed [exp=0 bal=- closed=nothing_due@04-20 stDate=04-20] applied={} ended={} || rules=R7.statement changes=[apply(06-01,d=05-10,exp=100)] cards=[] effects=[]
  next P10:04-26 -> rem=0 owed=0 SETTLED basis=closed [exp=0 bal=- closed=nothing_due@04-20 stDate=04-20] applied={q} ended={} || rules=(seeded payment) changes=[] cards=[] effects=[]
=== written by base: zeroThenPos: rem=45 owed=45 open basis=balance [exp=45 bal=45@04-20 closed=- stDate=04-20] applied={} ended={}
  next S(45):04-25 -> rem=45 owed=45 open basis=balance [exp=45 bal=45@04-25 closed=- stDate=04-25] applied={} ended={} || rules=R7.statement changes=[apply(05-01,d=04-25,exp=45); assert(05-01,45@04-25)] cards=[] effects=[]
  next S(0):04-25 -> rem=0 owed=0 SETTLED basis=closed [exp=0 bal=0@04-25 closed=nothing_due@04-25 stDate=04-25] applied={} ended={} || rules=R7.statement changes=[apply(05-01,d=04-25,exp=0); assert(05-01,0@04-25); close(05-01,nothing_due,04-25)] cards=[] effects=[]
  next S(100,pd0):05-10 -> rem=0 owed=0 SETTLED basis=closed [exp=45 bal=45@04-20 closed=settled_per_statement@05-10 stDate=04-20] applied={} ended={} || rules=R7.statement changes=[apply(06-01,d=05-10,exp=100); close(05-01,settled_per_statement,05-10)] cards=[] effects=[]
  next P10:04-26 -> rem=35 owed=45 open basis=balance [exp=45 bal=45@04-20 closed=- stDate=04-20] applied={q} ended={} || rules=(seeded payment) changes=[] cards=[] effects=[]
=== written by f91: retThenZero: rem=0 owed=0 SETTLED basis=closed [exp=0 bal=- closed=nothing_due@04-10 stDate=04-10] applied={} ended={p}
  next S(45):04-25 -> rem=45 owed=45 open basis=balance [exp=45 bal=45@04-25 closed=- stDate=04-25] applied={} ended={p} || rules=R7.statement changes=[apply(05-01,d=04-25,exp=45); unclose(05-01); assert(05-01,45@04-25)] cards=[] effects=[]
  next S(0):04-25 -> rem=0 owed=0 SETTLED basis=closed [exp=0 bal=- closed=nothing_due@04-25 stDate=04-25] applied={} ended={p} || rules=R7.statement changes=[apply(05-01,d=04-25,exp=0); close(05-01,nothing_due,04-25)] cards=[] effects=[]
  next S(100,pd0):05-10 -> rem=0 owed=0 SETTLED basis=closed [exp=0 bal=- closed=nothing_due@04-10 stDate=04-10] applied={} ended={p} || rules=R7.statement changes=[apply(06-01,d=05-10,exp=100)] cards=[] effects=[]
  next P10:04-26 -> rem=0 owed=0 SETTLED basis=closed [exp=0 bal=- closed=nothing_due@04-10 stDate=04-10] applied={q} ended={p} || rules=(seeded payment) changes=[] cards=[] effects=[]
=== written by f91: zeroThenRet: rem=0 owed=0 SETTLED basis=closed [exp=0 bal=- closed=nothing_due@04-10 stDate=04-10] applied={p} ended={}
  next S(45):04-25 -> rem=45 owed=45 open basis=balance [exp=45 bal=45@04-25 closed=- stDate=04-25] applied={p} ended={} || rules=R7.statement changes=[apply(05-01,d=04-25,exp=45); unclose(05-01); assert(05-01,45@04-25)] cards=[] effects=[]
  next S(0):04-25 -> rem=0 owed=0 SETTLED basis=closed [exp=0 bal=- closed=nothing_due@04-25 stDate=04-25] applied={p} ended={} || rules=R7.statement changes=[apply(05-01,d=04-25,exp=0); close(05-01,nothing_due,04-25)] cards=[] effects=[]
  next S(100,pd0):05-10 -> rem=0 owed=0 SETTLED basis=closed [exp=0 bal=- closed=nothing_due@04-10 stDate=04-10] applied={p} ended={} || rules=R7.statement changes=[apply(06-01,d=05-10,exp=100)] cards=[] effects=[]
  next P10:04-26 -> rem=0 owed=0 SETTLED basis=closed [exp=0 bal=- closed=nothing_due@04-10 stDate=04-10] applied={p,q} ended={} || rules=(seeded payment) changes=[] cards=[] effects=[]
  next R30:04-12 -> rem=30 owed=0 open basis=balance [exp=0 bal=0@04-10 closed=- stDate=04-10] applied={} ended={p} || rules=R6.failed.reopen changes=[set_attempt_status; reverse_allocation; unclose(05-01); assert(05-01,0@04-10)] cards=[] effects=[payment_reopened/high/05-01]
  next R30:04-08 -> rem=0 owed=0 SETTLED basis=closed [exp=0 bal=- closed=nothing_due@04-10 stDate=04-10] applied={} ended={p} || rules=R6.failed.correct changes=[set_attempt_status; reverse_allocation] cards=[] effects=[payment_corrected/medium/05-01]
=== written by f91: posThenZero: rem=0 owed=0 SETTLED basis=closed [exp=0 bal=- closed=nothing_due@04-20 stDate=04-20] applied={} ended={}
  next S(45):04-25 -> rem=45 owed=45 open basis=balance [exp=45 bal=45@04-25 closed=- stDate=04-25] applied={} ended={} || rules=R7.statement changes=[apply(05-01,d=04-25,exp=45); unclose(05-01); assert(05-01,45@04-25)] cards=[] effects=[]
  next S(0):04-25 -> rem=0 owed=0 SETTLED basis=closed [exp=0 bal=- closed=nothing_due@04-25 stDate=04-25] applied={} ended={} || rules=R7.statement changes=[apply(05-01,d=04-25,exp=0); close(05-01,nothing_due,04-25)] cards=[] effects=[]
  next S(100,pd0):05-10 -> rem=0 owed=0 SETTLED basis=closed [exp=0 bal=- closed=nothing_due@04-20 stDate=04-20] applied={} ended={} || rules=R7.statement changes=[apply(06-01,d=05-10,exp=100)] cards=[] effects=[]
  next P10:04-26 -> rem=0 owed=0 SETTLED basis=closed [exp=0 bal=- closed=nothing_due@04-20 stDate=04-20] applied={q} ended={} || rules=(seeded payment) changes=[] cards=[] effects=[]
=== written by f91: zeroThenPos: rem=45 owed=45 open basis=expected [exp=45 bal=- closed=- stDate=04-20] applied={} ended={}
  next S(45):04-25 -> rem=45 owed=45 open basis=expected [exp=45 bal=- closed=- stDate=04-25] applied={} ended={} || rules=R7.statement changes=[apply(05-01,d=04-25,exp=45)] cards=[] effects=[]
  next S(0):04-25 -> rem=0 owed=0 SETTLED basis=closed [exp=0 bal=- closed=nothing_due@04-25 stDate=04-25] applied={} ended={} || rules=R7.statement changes=[apply(05-01,d=04-25,exp=0); close(05-01,nothing_due,04-25)] cards=[] effects=[]
  next S(100,pd0):05-10 -> rem=0 owed=0 SETTLED basis=closed [exp=45 bal=- closed=settled_per_statement@05-10 stDate=04-20] applied={} ended={} || rules=R7.statement changes=[apply(06-01,d=05-10,exp=100); close(05-01,settled_per_statement,05-10)] cards=[] effects=[]
  next P10:04-26 -> rem=35 owed=45 open basis=expected [exp=45 bal=- closed=- stDate=04-20] applied={q} ended={} || rules=(seeded payment) changes=[] cards=[] effects=[]
=== written by c12: retThenZero: rem=30 owed=0 open basis=balance [exp=0 bal=0@04-10 closed=- stDate=04-10] applied={} ended={p}
  next S(45):04-25 -> rem=45 owed=45 open basis=balance [exp=45 bal=45@04-25 closed=- stDate=04-25] applied={} ended={p} || rules=R7.statement changes=[apply(05-01,d=04-25,exp=45); assert(05-01,45@04-25)] cards=[] effects=[]
  next S(0):04-25 -> rem=0 owed=0 SETTLED basis=closed [exp=0 bal=0@04-25 closed=nothing_due@04-25 stDate=04-25] applied={} ended={p} || rules=R7.statement changes=[apply(05-01,d=04-25,exp=0); assert(05-01,0@04-25); close(05-01,nothing_due,04-25)] cards=[] effects=[]
  next S(100,pd0):05-10 -> rem=0 owed=0 SETTLED basis=closed [exp=0 bal=0@04-10 closed=settled_per_statement@05-10 stDate=04-10] applied={} ended={p} || rules=R7.statement changes=[apply(06-01,d=05-10,exp=100); close(05-01,settled_per_statement,05-10)] cards=[] effects=[]
  next P10:04-26 -> rem=20 owed=0 open basis=balance [exp=0 bal=0@04-10 closed=- stDate=04-10] applied={q} ended={p} || rules=(seeded payment) changes=[] cards=[] effects=[]
=== written by c12: zeroThenRet: rem=0 owed=0 SETTLED basis=closed [exp=0 bal=- closed=nothing_due@04-10 stDate=04-10] applied={p} ended={}
  next S(45):04-25 -> rem=45 owed=45 open basis=balance [exp=45 bal=45@04-25 closed=- stDate=04-25] applied={p} ended={} || rules=R7.statement changes=[apply(05-01,d=04-25,exp=45); unclose(05-01); assert(05-01,45@04-25)] cards=[] effects=[]
  next S(0):04-25 -> rem=0 owed=0 SETTLED basis=closed [exp=0 bal=- closed=nothing_due@04-25 stDate=04-25] applied={p} ended={} || rules=R7.statement changes=[apply(05-01,d=04-25,exp=0); close(05-01,nothing_due,04-25)] cards=[] effects=[]
  next S(100,pd0):05-10 -> rem=0 owed=0 SETTLED basis=closed [exp=0 bal=- closed=nothing_due@04-10 stDate=04-10] applied={p} ended={} || rules=R7.statement changes=[apply(06-01,d=05-10,exp=100)] cards=[] effects=[]
  next P10:04-26 -> rem=0 owed=0 SETTLED basis=closed [exp=0 bal=- closed=nothing_due@04-10 stDate=04-10] applied={p,q} ended={} || rules=(seeded payment) changes=[] cards=[] effects=[]
  next R30:04-12 -> rem=30 owed=0 open basis=balance [exp=0 bal=0@04-10 closed=- stDate=04-10] applied={} ended={p} || rules=R6.failed.reopen changes=[set_attempt_status; reverse_allocation; unclose(05-01); assert(05-01,0@04-10)] cards=[] effects=[payment_reopened/high/05-01]
  next R30:04-08 -> rem=0 owed=0 SETTLED basis=closed [exp=0 bal=- closed=nothing_due@04-10 stDate=04-10] applied={} ended={p} || rules=R6.failed.correct changes=[set_attempt_status; reverse_allocation] cards=[] effects=[payment_corrected/medium/05-01]
=== written by c12: posThenZero: rem=0 owed=0 SETTLED basis=closed [exp=0 bal=- closed=nothing_due@04-20 stDate=04-20] applied={} ended={}
  next S(45):04-25 -> rem=45 owed=45 open basis=balance [exp=45 bal=45@04-25 closed=- stDate=04-25] applied={} ended={} || rules=R7.statement changes=[apply(05-01,d=04-25,exp=45); unclose(05-01); assert(05-01,45@04-25)] cards=[] effects=[]
  next S(0):04-25 -> rem=0 owed=0 SETTLED basis=closed [exp=0 bal=- closed=nothing_due@04-25 stDate=04-25] applied={} ended={} || rules=R7.statement changes=[apply(05-01,d=04-25,exp=0); close(05-01,nothing_due,04-25)] cards=[] effects=[]
  next S(100,pd0):05-10 -> rem=0 owed=0 SETTLED basis=closed [exp=0 bal=- closed=nothing_due@04-20 stDate=04-20] applied={} ended={} || rules=R7.statement changes=[apply(06-01,d=05-10,exp=100)] cards=[] effects=[]
  next P10:04-26 -> rem=0 owed=0 SETTLED basis=closed [exp=0 bal=- closed=nothing_due@04-20 stDate=04-20] applied={q} ended={} || rules=(seeded payment) changes=[] cards=[] effects=[]
=== written by c12: zeroThenPos: rem=45 owed=45 open basis=balance [exp=45 bal=45@04-20 closed=- stDate=04-20] applied={} ended={}
  next S(45):04-25 -> rem=45 owed=45 open basis=balance [exp=45 bal=45@04-25 closed=- stDate=04-25] applied={} ended={} || rules=R7.statement changes=[apply(05-01,d=04-25,exp=45); assert(05-01,45@04-25)] cards=[] effects=[]
  next S(0):04-25 -> rem=0 owed=0 SETTLED basis=closed [exp=0 bal=0@04-25 closed=nothing_due@04-25 stDate=04-25] applied={} ended={} || rules=R7.statement changes=[apply(05-01,d=04-25,exp=0); assert(05-01,0@04-25); close(05-01,nothing_due,04-25)] cards=[] effects=[]
  next S(100,pd0):05-10 -> rem=0 owed=0 SETTLED basis=closed [exp=45 bal=45@04-20 closed=settled_per_statement@05-10 stDate=04-20] applied={} ended={} || rules=R7.statement changes=[apply(06-01,d=05-10,exp=100); close(05-01,settled_per_statement,05-10)] cards=[] effects=[]
  next P10:04-26 -> rem=35 owed=45 open basis=balance [exp=45 bal=45@04-20 closed=- stDate=04-20] applied={q} ended={} || rules=(seeded payment) changes=[] cards=[] effects=[]
```

**Coverage:** `diff -rq` of `src` for the three trees, `replay.ts`, `kernel.ts`, `records/`; search of `src` for `*.json|*.sqlite|*.db`; grep `migrat|schemaVersion`. Four histories only.

---

## Group 4

### M13 · Facts extracted from a statement email

**No parser, template engine or pattern exists at this revision**; claims are caller-supplied. "Producers" below are therefore the contract only; literal values a real notice yields are **unresolved**.

| Asked-for fact | Input contract | Reaches the statement decision |
|---|---|---|
| total due | amount `due` / `statement_balance` | yes (`relate.ts:208-214`) |
| new charges, previous balance, payments received | **no field** | — |
| past due | amount `past_due` | $0 only, template-located (`decide.ts:1079-1082`); >0 only via a separate `past_due` claim |
| remaining balance | amount meaning `balance` | **not chosen**; classes the statement as `generic` (`384`), sets nothing |
| minimum due | `minimum_due` | yes; stored as `minimumDue` |
| statement date / due date | one `effectiveDate` + `dateMeaning` per claim — **both cannot be carried** | date used only if `statement`/`sent` |
| reminder / correction marker | **no field** | — |
| statement identifier | **no field** (Observation `copyKeys.messageId`; `identifiers[]` are account/funding/customer) | identifiers used for ownership suffix (`owner.ts:147`), not by the statement rule |
| source/quality | `source`, `locatorId`, `templateDigest`, `plainTextAgrees`, `currency` | yes |

Full claim shape: `records/records.ts:100-111` (engine `ClaimView` omits record ids). Binding `amountLocator`/`statementLabel` (`records.ts:86-87`) are not read by the engine.

| Notice | What the engine would receive |
|---|---|
| bill repeated unchanged | same kind, same amount and meaning; date the new or same; new observation id |
| corrected to another amount | same shape, different `amountCents` (date maybe newer) |
| remaining after a payment | same shape with the smaller figure if printed as due/statement balance; if labeled `balance`, ignored for money; if `past_due`, the past-due path |

**Indistinguishable:** a corrected bill and a remaining-after-payment notice under the same label (no field says which); an unchanged repeat and a resend not recognized as a copy.
**Coverage:** records, `engine/types.ts`, `relate.ts`, `decide.ts`; grep `previousBalance|newCharges|paymentsReceived|statementId|corrected|reminder`. Derived.

### M14 · When an own statement produces a change, and who reads it

Literal change lists (fixed bill; `apply(...)` = `apply_statement`; first statement also gets `update_binding`):

| Case | No balance held | Balance held |
|---|---|---|
| newest, >0 | `[apply(date,exp)]` | `[apply, set_balance_assertion]` (+`clear_closure` if `nothing_due`) |
| older than one read | `[]` | `[]` |
| equal date and amount | `[apply(date,exp)]` | `[apply]` |
| $0, newest or same date | `[apply(exp=0), set_closure]` | older balance: `[apply, assert 0, set_closure]`; same date: `[apply, set_closure]`; unpaid failure behind it: `[apply, assert 0]` |
| $0 repeated | `[apply(exp=0)]` | `[apply]` |

`end_hold` is added only if the cycle holds `holdEndsAt`/`backupReminderAt` (`decide.ts:565-568`). **Own statements emit no effects and no own-cycle cards**; only the $0-past-due loop emits `earlier_open` cards for earlier cycles. The proposal still says `outcome statement`, `result applied` even with `changes: []` (`rules.ts:234-237`).

```
=== M14 newer
  S(50):04-10 → rem 50 / owed 50 open expected [e=50 b=- c=-] R7.statement
  S(70):04-20 → rem 70 / owed 70 open expected [e=70 b=- c=-] R7.statement
  CYCLE {"occurrence":"bill-A@2026-05-01","billId":"bill-A","dueDate":"2026-05-01","closedRedacted":false,"cycleRevision":0,"planRevision":0,"statementDate":"2026-04-20","expected":{"amountCents":7000,"basis":"statement","decisionId":null}}
=== M14 newer lower
  S(50):04-10 → rem 50 / owed 50 open expected [e=50 b=- c=-] R7.statement
  S(30):04-20 → rem 30 / owed 30 open expected [e=30 b=- c=-] R7.statement
  CYCLE {"occurrence":"bill-A@2026-05-01","billId":"bill-A","dueDate":"2026-05-01","closedRedacted":false,"cycleRevision":0,"planRevision":0,"statementDate":"2026-04-20","expected":{"amountCents":3000,"basis":"statement","decisionId":null}}
=== M14 older
  S(50):04-10 → rem 50 / owed 50 open expected [e=50 b=- c=-] R7.statement
  S(70):04-05 → rem 50 / owed 50 open expected [e=50 b=- c=-] R7.statement
  CYCLE {"occurrence":"bill-A@2026-05-01","billId":"bill-A","dueDate":"2026-05-01","closedRedacted":false,"cycleRevision":0,"planRevision":0,"statementDate":"2026-04-10","expected":{"amountCents":5000,"basis":"statement","decisionId":null}}
=== M14 equal date+amount
  S(50):04-10 → rem 50 / owed 50 open expected [e=50 b=- c=-] R7.statement
  S(50):04-10 → rem 50 / owed 50 open expected [e=50 b=- c=-] R7.statement
  CYCLE {"occurrence":"bill-A@2026-05-01","billId":"bill-A","dueDate":"2026-05-01","closedRedacted":false,"cycleRevision":0,"planRevision":0,"statementDate":"2026-04-10","expected":{"amountCents":5000,"basis":"statement","decisionId":null}}
=== M14 same date other amount
  S(50):04-10 → rem 50 / owed 50 open expected [e=50 b=- c=-] R7.statement
  S(70):04-10 → rem 70 / owed 70 open expected [e=70 b=- c=-] R7.statement
  CYCLE {"occurrence":"bill-A@2026-05-01","billId":"bill-A","dueDate":"2026-05-01","closedRedacted":false,"cycleRevision":0,"planRevision":0,"statementDate":"2026-04-10","expected":{"amountCents":7000,"basis":"statement","decisionId":null}}
=== M14 same date other amount rev
  S(70):04-10 → rem 70 / owed 70 open expected [e=70 b=- c=-] R7.statement
  S(50):04-10 → rem 50 / owed 50 open expected [e=50 b=- c=-] R7.statement
  CYCLE {"occurrence":"bill-A@2026-05-01","billId":"bill-A","dueDate":"2026-05-01","closedRedacted":false,"cycleRevision":0,"planRevision":0,"statementDate":"2026-04-10","expected":{"amountCents":5000,"basis":"statement","decisionId":null}}
=== M14 newer equal amount
  S(50):04-10 → rem 50 / owed 50 open expected [e=50 b=- c=-] R7.statement
  S(50):04-20 → rem 50 / owed 50 open expected [e=50 b=- c=-] R7.statement
  CYCLE {"occurrence":"bill-A@2026-05-01","billId":"bill-A","dueDate":"2026-05-01","closedRedacted":false,"cycleRevision":0,"planRevision":0,"statementDate":"2026-04-20","expected":{"amountCents":5000,"basis":"statement","decisionId":null}}
=== M14 zero newer
  S(50):04-10 → rem 50 / owed 50 open expected [e=50 b=- c=-] R7.statement
  S(0):04-20 → rem 0 / owed 0 S closed [e=0 b=- c=nothing_due@04-20] R7.statement
  CYCLE {"occurrence":"bill-A@2026-05-01","billId":"bill-A","dueDate":"2026-05-01","closedRedacted":false,"cycleRevision":0,"planRevision":0,"statementDate":"2026-04-20","expected":{"amountCents":0,"basis":"statement","decisionId":null},"closedBy":"nothing_due","closedAsOf":"2026-04-20"}
=== M14 zero older
  S(50):04-10 → rem 50 / owed 50 open expected [e=50 b=- c=-] R7.statement
  S(0):04-05 → rem 50 / owed 50 open expected [e=50 b=- c=-] R7.statement
  CYCLE {"occurrence":"bill-A@2026-05-01","billId":"bill-A","dueDate":"2026-05-01","closedRedacted":false,"cycleRevision":0,"planRevision":0,"statementDate":"2026-04-10","expected":{"amountCents":5000,"basis":"statement","decisionId":null}}
=== M14 zero same date
  S(50):04-10 → rem 50 / owed 50 open expected [e=50 b=- c=-] R7.statement
  S(0):04-10 → rem 0 / owed 0 S closed [e=0 b=- c=nothing_due@04-10] R7.statement
  CYCLE {"occurrence":"bill-A@2026-05-01","billId":"bill-A","dueDate":"2026-05-01","closedRedacted":false,"cycleRevision":0,"planRevision":0,"statementDate":"2026-04-10","expected":{"amountCents":0,"basis":"statement","decisionId":null},"closedBy":"nothing_due","closedAsOf":"2026-04-10"}
=== M14 zero twice
  S(0):04-10 → rem 0 / owed 0 S closed [e=0 b=- c=nothing_due@04-10] R7.statement
  S(0):04-10 → rem 0 / owed 0 S closed [e=0 b=- c=nothing_due@04-10] R7.statement
  CYCLE {"occurrence":"bill-A@2026-05-01","billId":"bill-A","dueDate":"2026-05-01","closedRedacted":false,"cycleRevision":0,"planRevision":0,"statementDate":"2026-04-10","expected":{"amountCents":0,"basis":"statement","decisionId":null},"closedBy":"nothing_due","closedAsOf":"2026-04-10"}
=== M14 zero then newer zero
  S(0):04-10 → rem 0 / owed 0 S closed [e=0 b=- c=nothing_due@04-10] R7.statement
  S(0):04-20 → rem 0 / owed 0 S closed [e=0 b=- c=nothing_due@04-20] R7.statement
  CYCLE {"occurrence":"bill-A@2026-05-01","billId":"bill-A","dueDate":"2026-05-01","closedRedacted":false,"cycleRevision":0,"planRevision":0,"statementDate":"2026-04-20","expected":{"amountCents":0,"basis":"statement","decisionId":null},"closedBy":"nothing_due","closedAsOf":"2026-04-20"}
=== M14 no amount after amount
  S(50):04-10 → rem 50 / owed 50 open expected [e=50 b=- c=-] R7.statement
  S(-):04-20 → rem 50 / owed 50 open expected [e=50 b=- c=-] R7.statement
  CYCLE {"occurrence":"bill-A@2026-05-01","billId":"bill-A","dueDate":"2026-05-01","closedRedacted":false,"cycleRevision":0,"planRevision":0,"statementDate":"2026-04-20","expected":{"amountCents":5000,"basis":"statement","decisionId":null}}
=== M14 amountless only
  S(-):04-20 → rem 100 / owed 100 open billtap [e=- b=- c=-] R7.statement
  CYCLE {"occurrence":"bill-A@2026-05-01","billId":"bill-A","dueDate":"2026-05-01","closedRedacted":false,"cycleRevision":0,"planRevision":0,"statementDate":"2026-04-20"}
=== M14 first statement
  S(50):04-10 → rem 50 / owed 50 open expected [e=50 b=- c=-] R7.statement
  CYCLE {"occurrence":"bill-A@2026-05-01","billId":"bill-A","dueDate":"2026-05-01","closedRedacted":false,"cycleRevision":0,"planRevision":0,"statementDate":"2026-04-10","expected":{"amountCents":5000,"basis":"statement","decisionId":null}}
=== M14 first zero
  S(0):04-10 → rem 0 / owed 0 S closed [e=0 b=- c=nothing_due@04-10] R7.statement
  CYCLE {"occurrence":"bill-A@2026-05-01","billId":"bill-A","dueDate":"2026-05-01","closedRedacted":false,"cycleRevision":0,"planRevision":0,"statementDate":"2026-04-10","expected":{"amountCents":0,"basis":"statement","decisionId":null},"closedBy":"nothing_due","closedAsOf":"2026-04-10"}
=== M04 pay 04-09 vs pastdue-balance dated 05-10
  P30:05-09 → rem 70 / owed 100 open billtap [e=- b=- c=-] seeded ap={p} end={}
  S(100,pd70):05-10 → rem 70 / owed 100 open billtap [e=- b=- c=-] R7.statement ap={p} end={}
  CYCLE {}
=== M04 pay 04-10 vs pastdue-balance dated 05-10
  P30:05-10 → rem 70 / owed 100 open billtap [e=- b=- c=-] seeded ap={p} end={}
  S(100,pd70):05-10 → rem 70 / owed 100 open billtap [e=- b=- c=-] R7.statement ap={p} end={}
  CYCLE {}
=== M04 pay 04-11 vs pastdue-balance dated 05-10
  P30:05-11 → rem 70 / owed 100 open billtap [e=- b=- c=-] seeded ap={p} end={}
  S(100,pd70):05-10 → rem 70 / owed 100 open billtap [e=- b=- c=-] R7.statement ap={p} end={}
  CYCLE {}
=== M04 return 04-09 vs own $0 04-10 (read after)
  P30:04-01 → rem 70 / owed 100 open billtap [e=- b=- c=-] seeded ap={p} end={}
  S(0):04-10 → rem 0 / owed 0 S closed [e=0 b=- c=nothing_due@04-10] R7.statement ap={p} end={}
  R30:04-09 → rem 0 / owed 0 S closed [e=0 b=- c=nothing_due@04-10] R6.failed.correct FX payment_corrected/medium/05-01 ap={} end={p}
  CYCLE {"occurrence":"bill-A@2026-05-01","billId":"bill-A","dueDate":"2026-05-01","closedRedacted":false,"cycleRevision":0,"planRevision":0,"statementDate":"2026-04-10","expected":{"amountCents":0,"basis":"statement","decisionId":null},"closedBy":"nothing_due","closedAsOf":"2026-04-10"}
=== M04 return 04-09 vs own $0 04-10 (read before)
  P30:04-01 → rem 70 / owed 100 open billtap [e=- b=- c=-] seeded ap={p} end={}
  R30:04-09 → rem 100 / owed 100 open billtap [e=- b=- c=-] R6.open.alert FX payment_failed/high/05-01 ap={} end={p}
  S(0):04-10 → rem 0 / owed 0 S closed [e=0 b=- c=nothing_due@04-10] R7.statement ap={} end={p}
  CYCLE {"occurrence":"bill-A@2026-05-01","billId":"bill-A","dueDate":"2026-05-01","closedRedacted":false,"cycleRevision":0,"planRevision":0,"statementDate":"2026-04-10","expected":{"amountCents":0,"basis":"statement","decisionId":null},"closedBy":"nothing_due","closedAsOf":"2026-04-10"}
=== M04 pay 04-09 vs own $0 04-10
  P30:04-09 → rem 70 / owed 100 open billtap [e=- b=- c=-] seeded ap={p} end={}
  S(0):04-10 → rem 0 / owed 0 S closed [e=0 b=- c=nothing_due@04-10] R7.statement ap={p} end={}
  CYCLE {"occurrence":"bill-A@2026-05-01","billId":"bill-A","dueDate":"2026-05-01","closedRedacted":false,"cycleRevision":0,"planRevision":0,"statementDate":"2026-04-10","expected":{"amountCents":0,"basis":"statement","decisionId":null},"closedBy":"nothing_due","closedAsOf":"2026-04-10"}
=== M04 pay 04-09 vs own $45 balance 04-10
  S(0):04-02 → rem 0 / owed 0 S closed [e=0 b=- c=nothing_due@04-02] R7.statement
  P30:04-09 → rem 0 / owed 0 S closed [e=0 b=- c=nothing_due@04-02] seeded ap={p} end={}
  S(45):04-10 → rem 45 / owed 45 open balance [e=45 b=45@04-10 c=-] R7.statement ap={p} end={}
  CYCLE {"occurrence":"bill-A@2026-05-01","billId":"bill-A","dueDate":"2026-05-01","closedRedacted":false,"cycleRevision":0,"planRevision":0,"statementDate":"2026-04-10","expected":{"amountCents":4500,"basis":"statement","decisionId":null},"balanceAssertion":{"amountCents":4500,"statementDate":"2026-04-10","decisionId":null}}
=== M04 return 04-10 vs own $0 04-10 (read after)
  P30:04-01 → rem 70 / owed 100 open billtap [e=- b=- c=-] seeded ap={p} end={}
  S(0):04-10 → rem 0 / owed 0 S closed [e=0 b=- c=nothing_due@04-10] R7.statement ap={p} end={}
  R30:04-10 → rem 0 / owed 0 S closed [e=0 b=- c=nothing_due@04-10] R6.failed.correct FX payment_corrected/medium/05-01 ap={} end={p}
  CYCLE {"occurrence":"bill-A@2026-05-01","billId":"bill-A","dueDate":"2026-05-01","closedRedacted":false,"cycleRevision":0,"planRevision":0,"statementDate":"2026-04-10","expected":{"amountCents":0,"basis":"statement","decisionId":null},"closedBy":"nothing_due","closedAsOf":"2026-04-10"}
=== M04 return 04-10 vs own $0 04-10 (read before)
  P30:04-01 → rem 70 / owed 100 open billtap [e=- b=- c=-] seeded ap={p} end={}
  R30:04-10 → rem 100 / owed 100 open billtap [e=- b=- c=-] R6.open.alert FX payment_failed/high/05-01 ap={} end={p}
  S(0):04-10 → rem 0 / owed 0 S closed [e=0 b=- c=nothing_due@04-10] R7.statement ap={} end={p}
  CYCLE {"occurrence":"bill-A@2026-05-01","billId":"bill-A","dueDate":"2026-05-01","closedRedacted":false,"cycleRevision":0,"planRevision":0,"statementDate":"2026-04-10","expected":{"amountCents":0,"basis":"statement","decisionId":null},"closedBy":"nothing_due","closedAsOf":"2026-04-10"}
=== M04 pay 04-10 vs own $0 04-10
  P30:04-10 → rem 70 / owed 100 open billtap [e=- b=- c=-] seeded ap={p} end={}
  S(0):04-10 → rem 0 / owed 0 S closed [e=0 b=- c=nothing_due@04-10] R7.statement ap={p} end={}
  CYCLE {"occurrence":"bill-A@2026-05-01","billId":"bill-A","dueDate":"2026-05-01","closedRedacted":false,"cycleRevision":0,"planRevision":0,"statementDate":"2026-04-10","expected":{"amountCents":0,"basis":"statement","decisionId":null},"closedBy":"nothing_due","closedAsOf":"2026-04-10"}
=== M04 pay 04-10 vs own $45 balance 04-10
  S(0):04-02 → rem 0 / owed 0 S closed [e=0 b=- c=nothing_due@04-02] R7.statement
  P30:04-10 → rem 0 / owed 0 S closed [e=0 b=- c=nothing_due@04-02] seeded ap={p} end={}
  S(45):04-10 → rem 45 / owed 45 open balance [e=45 b=45@04-10 c=-] R7.statement ap={p} end={}
  CYCLE {"occurrence":"bill-A@2026-05-01","billId":"bill-A","dueDate":"2026-05-01","closedRedacted":false,"cycleRevision":0,"planRevision":0,"statementDate":"2026-04-10","expected":{"amountCents":4500,"basis":"statement","decisionId":null},"balanceAssertion":{"amountCents":4500,"statementDate":"2026-04-10","decisionId":null}}
=== M04 return 04-11 vs own $0 04-10 (read after)
  P30:04-01 → rem 70 / owed 100 open billtap [e=- b=- c=-] seeded ap={p} end={}
  S(0):04-10 → rem 0 / owed 0 S closed [e=0 b=- c=nothing_due@04-10] R7.statement ap={p} end={}
  R30:04-11 → rem 30 / owed 0 open balance [e=0 b=0@04-10 c=-] R6.failed.reopen FX payment_reopened/high/05-01 ap={} end={p}
  CYCLE {"occurrence":"bill-A@2026-05-01","billId":"bill-A","dueDate":"2026-05-01","closedRedacted":false,"cycleRevision":0,"planRevision":0,"statementDate":"2026-04-10","expected":{"amountCents":0,"basis":"statement","decisionId":null},"balanceAssertion":{"amountCents":0,"statementDate":"2026-04-10","decisionId":null}}
=== M04 return 04-11 vs own $0 04-10 (read before)
  P30:04-01 → rem 70 / owed 100 open billtap [e=- b=- c=-] seeded ap={p} end={}
  R30:04-11 → rem 100 / owed 100 open billtap [e=- b=- c=-] R6.open.alert FX payment_failed/high/05-01 ap={} end={p}
  S(0):04-10 → rem 30 / owed 0 open balance [e=0 b=0@04-10 c=-] R7.statement ap={} end={p}
  CYCLE {"occurrence":"bill-A@2026-05-01","billId":"bill-A","dueDate":"2026-05-01","closedRedacted":false,"cycleRevision":0,"planRevision":0,"statementDate":"2026-04-10","expected":{"amountCents":0,"basis":"statement","decisionId":null},"balanceAssertion":{"amountCents":0,"statementDate":"2026-04-10","decisionId":null}}
=== M04 pay 04-11 vs own $0 04-10
  P30:04-11 → rem 70 / owed 100 open billtap [e=- b=- c=-] seeded ap={p} end={}
  S(0):04-10 → rem 0 / owed 0 S closed [e=0 b=- c=nothing_due@04-10] R7.statement ap={p} end={}
  CYCLE {"occurrence":"bill-A@2026-05-01","billId":"bill-A","dueDate":"2026-05-01","closedRedacted":false,"cycleRevision":0,"planRevision":0,"statementDate":"2026-04-10","expected":{"amountCents":0,"basis":"statement","decisionId":null},"closedBy":"nothing_due","closedAsOf":"2026-04-10"}
=== M04 pay 04-11 vs own $45 balance 04-10
  S(0):04-02 → rem 0 / owed 0 S closed [e=0 b=- c=nothing_due@04-02] R7.statement
  P30:04-11 → rem 0 / owed 0 S closed [e=0 b=- c=nothing_due@04-02] seeded ap={p} end={}
  S(45):04-10 → rem 15 / owed 45 open balance [e=45 b=45@04-10 c=-] R7.statement ap={p} end={}
  CYCLE {"occurrence":"bill-A@2026-05-01","billId":"bill-A","dueDate":"2026-05-01","closedRedacted":false,"cycleRevision":0,"planRevision":0,"statementDate":"2026-04-10","expected":{"amountCents":4500,"basis":"statement","decisionId":null},"balanceAssertion":{"amountCents":4500,"statementDate":"2026-04-10","decisionId":null}}
=== M11 reread zero after return
  P30:04-01 → rem 70 / owed 100 open billtap [e=- b=- c=-] seeded ap={p} end={}
  S(0):04-10 → rem 0 / owed 0 S closed [e=0 b=- c=nothing_due@04-10] R7.statement ap={p} end={}
  R30:04-12 → rem 30 / owed 0 open balance [e=0 b=0@04-10 c=-] R6.failed.reopen FX payment_reopened/high/05-01 ap={} end={p}
  S(0):04-10 → rem 30 / owed 0 open balance [e=0 b=0@04-10 c=-] R7.statement ap={} end={p}
  CYCLE {"occurrence":"bill-A@2026-05-01","billId":"bill-A","dueDate":"2026-05-01","closedRedacted":false,"cycleRevision":0,"planRevision":0,"statementDate":"2026-04-10","expected":{"amountCents":0,"basis":"statement","decisionId":null},"balanceAssertion":{"amountCents":0,"statementDate":"2026-04-10","decisionId":null}}
=== M11 reread positive after zero
  S(50):04-10 → rem 50 / owed 50 open expected [e=50 b=- c=-] R7.statement
  S(0):04-20 → rem 0 / owed 0 S closed [e=0 b=- c=nothing_due@04-20] R7.statement
  S(50):04-10 → rem 0 / owed 0 S closed [e=0 b=- c=nothing_due@04-20] R7.statement
  CYCLE {"occurrence":"bill-A@2026-05-01","billId":"bill-A","dueDate":"2026-05-01","closedRedacted":false,"cycleRevision":0,"planRevision":0,"statementDate":"2026-04-20","expected":{"amountCents":0,"basis":"statement","decisionId":null},"closedBy":"nothing_due","closedAsOf":"2026-04-20"}
=== M11 return before payment
  R30:04-12 → rem 100 / owed 100 open billtap [e=- b=- c=-] R6.open.alert FX payment_failed/high/05-01
  P30:04-05 → rem 70 / owed 100 open billtap [e=- b=- c=-] seeded ap={p} end={}
  CYCLE {}
=== M11 reread return
  P30:04-05 → rem 70 / owed 100 open billtap [e=- b=- c=-] seeded ap={p} end={}
  R30:04-12 → rem 100 / owed 100 open billtap [e=- b=- c=-] R6.open.alert FX payment_failed/high/05-01 ap={} end={p}
  R30:04-12 → rem 100 / owed 100 open billtap [e=- b=- c=-] R6.already_ended ap={} end={p}
  CYCLE {}
```

**Consumers of the `Change` list:**

| Consumer | Extra entry | Repeated | Empty |
|---|---|---|---|
| `applyChanges` in `decide` (`decide.ts:185`, `state.ts:50`) — the only production consumer | applied in order | sets overwrite; `clear_closure`/`end_hold` idempotent | state unchanged |
| trial applications (`decide.ts:517,1023`) | same | same | same |
| persistence | **none exists** (no Change→record applier). `store/effects.ts`/`kernel.ts` raise revisions from record differences, identical writes dropped (`kernel.ts:440-446`) (derived) | — | — |
| history / explanation / replay (`replay.ts:26-29`) | returns outcome, rule, facts — not changes | — | — |
| undo, reminders, host contracts | no consumer; host port takes only a commit callback (`ports/host.ts:84-92`) | — | — |
| tests | several assert exact lists (M15) | | |

Cards and effects are separate arrays with no consumer outside tests. Rules on writing: `decide.ts:1058` (skip if older statement), `1074` (binding once), `1062-1065` (sameFigure), `565-568` (hold).
**Coverage:** grep non-test `src` for `applyChanges(|.changes|.cards|.effects`. Observed lists; consumer absence excluded for `src/` only.

---

## Group 5 / M15 · What existing tests pin

Paths under `engine/__tests__/`. "r18" = `reviewCycle18.test.ts`.

| Test | path:line | History | Asserts |
|---|---|---|---|
| S-12 A/B/C | `decideStatements.test.ts:26,41,56` | one $0 statement: label / generic / stale stamp | rule `R7.statement`, changes, closure or window only |
| S-14 (C18-10t) | `decideStatements.test.ts:89` | statement $100 with pd $0 over two earlier cycles | **exact** kinds `[set_balance_assertion, set_closure, apply_statement, update_binding]`, exact records, no cards/effects, figures |
| S-15 | `:151,164,177` | same with September staying open / card target | closure absent / card |
| S-28, S-32, S-36 | `:243,257,275,346` | past due vs payment date; two claims; card amounts | outcome, rule, figures, cards |
| S-42 A–F | `combined.test.ts:140-171` | balance vs payment dates; repeat; newer replaces | exact figures; D deep equality |
| S-40/41 | `combined.test.ts:38-135` | CYC-41 steps and returns | figures; purity |
| cycle 11 | `reviewCycle11.test.ts:30,37` | stored $120 (Oct 25) then older $0 / $80 | no `set_closure`; rem 120 |
| cycle 12 | `reviewCycle12.test.ts:76` | dated $120 then due-only $0 | no closure; rem 120 |
| cycle 13 | `reviewCycle13.test.ts:48,62` | past due vs older statement, both orders | `{settled:false, rem}` equal in both orders |
| cycle 14 | `reviewCycle14.test.ts:42` | own $0 (Oct 20), own $50 (Oct 25), both orders | rem 5000 open, equal |
| cycle 16 | `reviewCycle16.test.ts:54-84` | paid, own $0, then return/cancel after / on / sent / undated | outcome `reopen/correct/reconcile`; `{settled,rem}` |
| cycle 17 | `reviewCycle17.test.ts:48-58` | cancellation after $0 | outcome |
| cycle 7 | `reviewCycle7.test.ts:87,91` | sent-dated return on settled-per-statement | outcome |
| S-71 (C18-11) | r18 `:1141` | cached-unit transport incl. statement | rules, owners, states |
| S-75 A–D | r18 `:2064` | nothing_due held, payments, return vs newer positive statement, both orders; later second return and repeat | exact figures, records; repeat changes `['apply_statement']` |
| S-75 E | `:2087` | reopened $0 repeated | exact list `['apply_statement']`, ledger |
| S-75 F | `:2095` | same-date positive over nothing_due | closure gone, assertion, ledger |
| **S-75 G** | `:2102` | balance 8500@Nov 6, return; then older $25 or newer amountless | exact lists `[]` / `['apply_statement']`; expected, assertion, date; ledger |
| S-75 H, J | `:2110,2117-2149` | equal figure newer date; supplied replacement | list; ledger |
| S-76 earlier (C18-10b/o/p/q) | r18 `:2153,2176,2187` | $0 pd and return either order; equal/newer basis; cutoffs | ledger; exact changes on K (incl. `[]`) |
| S-76 own (C18-10a,c–g) | r18 `:2264-2331` | own $0 ± return, both orders; hold; older closure; sent date | exact change kinds, ledger, closure; `:2307` pins order dependence |
| S-76 supplementary | r18 `:2360-2390` | statement/sent/due readings over earlier cycle | change kinds, card codes, ledger |
| S-79 / S-80 / S-81 (C18-10u–z3) | r18 `:3344-4390` | stored payments and returns, all delivery orders; pinned differences | figures, outcomes, property over orders |
| permuted supply order | `permute.ts:111`, `fixturesA.ts:320` | every `decide` call recorded by fixtures | proposals equal under collection permutation |
| other C18-* (10a–z3, 11) | r18 | see describe names at `:2151-4390` | as above |

**Question: own statement > 0 read while a balance is held, then a $0 of either kind, then a return — no test found.** Method: the two statement functions and `correctionOutcome` in a copy were instrumented to log (test name, cycle, amount, date, held balance/closure), plus every $0-past-due statement; the suite was rerun (452 tests produced a log line) and filtered for that sequence within one test: **0 matches**. Only 4 tests read two different own figures on one cycle (`reviewCycle14:42` and the three S-76 supplementary rows). Limits: the log covers reopen/correct/alert returns, not reconcile/review; a history that pre-seeds the balance instead of reading a positive statement is not the asked sequence and is not counted. In the instrumented copy one unrelated scripts test failed (`scripts/__tests__/check.test.ts:318`); the unmodified copy passed all.
**Coverage:** that log; grep over `engine/__tests__` for statement/$0/return describe and test names; `combined.test.ts` by reading names. Enumeration of the table is by those searches; individual S-79–S-81 rows were grouped, not read one by one.

---

## M16 · What the governing texts state

| Topic | file:line | Statement (paraphrased) | Scope |
|---|---|---|---|
| Glossary | `03:19` | a balance assertion is a statement's **past-due** amount read as the balance on its date | term |
| Read order | `03:21` | "Arrival order never decides what happened to the money" | all claims |
| Read order | `03:130`; `03:159` | ownership same whichever search finishes first; return beats receipt on one date "whichever arrived last" | ownership; same day |
| Decision order in one email | `03:39` | statement, past due, failed/returned, cancellation, received, scheduled, credit; commit together | one email |
| Statement outcome | `03:63` | verified statement, no past due or $0: opens window; qualifying label/template amount with fresh stamp sets expected; explicit $0.00 closes "nothing due"; $0 past due can settle earlier cycles | own claim |
| Expected amount | `03:108` | the verified statement's amount, else bill amount/range; a settled amount replaces all; only a later verified statement or user correction changes it | matching and owed |
| Generic/stale | `03:75`, `05:162`, `05:477` | stale stamp: statement only opens window; generic amounts set and close nothing | templates |
| Card | `05:163`; `07:564` | expected is the amount the user tracks | cards |
| Past due | `02:201`; `03:50,53` | above $0 counts for the previous cycle; closed cycle + statement dated after payments → Reopen; dated before → ignore | past due |
| Earlier cycles | `03:149`; `05:274-275` | $0 past due closes earlier open cycle "settled per statement", no payment; later past due reopens; card statement-balance target asks | earlier cycles |
| Statements vs payments | `03:160` | past due counts only against payments **before** the statement date; payment after is not contradicted; unreadable dates → Ask; a statement never marks a payment failed | past due |
| Balance as of | `03:161` | owes past due less payments after the date; earlier never subtracted again; same statement again changes nothing; return dated after adds back, on/before already included; sent-only date counts if on/before, else Reconcile; "A newer statement replaces the assertion" | past-due assertion |
| Calculation | `07:374-381` | payments with overlays/flags; failed count nothing; closed owes $0; owed = expected (statement, minimum, whole bill, assumed) else BillTap amount; past-due balance replaces step 4: balance + reflected-then-failed − later counted; floor 0; settled when 0 and no flag | combined view |
| Already reflected | `05:499` (MN-62); `07:383`; `05:286` | never reduced again by payments it reflects; worked example | past-due balance |
| Never reopen a covered bill | `05:441` (MN-04); `03:48`; `03:68` | late failure never reopens a bill another payment covers; covered → Correct | failures |
| Failure | `03:157,159`; `01:52` | tied payment marked failed, allocations reversed, reopen only if not covered; failed is final | failures |
| $0 guard | `05:438` (MN-01); `05:263` | statement closes only as nothing due / settled per statement from explicit $0.00 on a qualifying locator | closure |
| Ask | `03:160`; `03:149`; `03:158` | unreadable dates; card balance target; ambiguous failure | |
| DD-28 | `04_DECISIONS.md:103`; `08_HANDOFF.md:434-439` | past-due statement is two claims; statement claim carries no past due | contract |
| DD-38 | `04_DECISIONS.md:150` | arithmetic keeps statement evidence over BillTap's default | combined |
| S3 notes | `S3-DESIGN-NOTES.md:320-333`; A20 `:609`; A25 `:679`; A26(4) `:685-691`; A27 `:692-703`; A28 `:704`; A30 `:733-744`; A31 `:745` | expected/target rule; only statement/sent dates; older or undatable statement changes nothing; newer amount lifts "nothing due"; both closures are a $0.00 balance as of `closedAsOf`; same date test for cancellations | design notes |
| D-014 (proposed, coordinator) | `ep-ref/D-014.md` | dated $0 closes only if the cycle owes nothing as of its date; else records $0 balance | $0 |
| D-016 (proposed, coordinator) | `ep-ref/D-016.md` | a $0 balance never makes a cycle owe more than its own known amount less standing payments; own amount = newest own statement above $0, same date the larger; later-dated shown figure is the balance; paid→owing is never silent | $0 balance |

**Payment dated on its statement's date:** `03:160` speaks of "before" and "after" only; `03:161` and `07:378` ("on or before") place it in the balance. All three concern past-due balances; none speaks to an own-statement expected amount.

**No text found** (searched `00`–`07` for `second|corrected|revised|amended|new|another|later|newer|same statement`, plus `read(ing) order|arrival order|any order|whichever`): a corrected, reduced or second **own** amount for one cycle after a payment (whether it is total or remaining); two statements of one date with different amounts (outside D-016); whether an own statement's amount is a balance as of its date (`03:19,161`, `07:205,378` speak of past due only); undated own statements superseding each other; restoring an overwritten earlier figure after a return.

**Pairs that answer differently:**
1. `03:63` (explicit $0 closes) vs `D-014`: pay, return dated after the $0 date read first, then the $0 — `03:63` closes; D-014 records balance 0 and leaves the payment owed.
2. `03:161` read literally (return after adds back) vs `05:441` MN-04: cycle paid twice, $0, then one payment returned — add-back gives an amount owed, MN-04 says a covered bill is not reopened; D-016 records this conflict.
3. `D-014` ("is owed whichever order") is superseded to that extent by `D-016`.

**Text vs code, noted in passing:** `07:378` and `03:19` describe a balance set by a past-due statement, while the code also writes it from own statements (`decide.ts:1071,1076`). D-016's "smaller of" step has no counterpart in `combine.ts:150-161`.

---

## Cross-mission notes and surprises

- With a balance held, a **same-date** own statement changes `expected` but not the balance; a same-date $0 can close the cycle while the positive balance stays held and reappears on a later return (M03).
- rem can exceed `owed` (M04, M05, M07 e: 75/30, 105/60).
- `owedCents` does not follow the balance, so identical rem comes with different `owed` by read order (M06).
- Without confirmation numbers, a return 16 days after its payment ties to nothing once the next window is open and alerts on another cycle (M06).
- A first own statement never writes a balance.
- Between emails nothing remembers an unmatched return unless the (unbuilt) caller supplies it.

## Partial or unresolved

No mission is left unanswered. Unresolved points, with what would settle them:
- M11 stop points between proposal commit and processed mark: needs the Change→record applier and its transaction.
- M12 replay of `baa5d7c`-written decision inputs: produce inputs with that revision and replay them with the app revision. Real stored data: a persisted store (none in the roots).
- M13 literal values for the three notices: needs a parser/template set.
- M06 for a `varies` bill was not run (not asked); M07 engine-mode variants not run.
- M15 rows for S-79–S-81 are grouped from test names, not each body read.
