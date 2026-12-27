# Plan 2 research report, round c16

Revision read: `9a63d7dda8f396226254044be333b8acb185de43` (`/home/claude/ep-c12`, clean). No comparison revision was needed.

## 0. How to read this

- Paths: `E/` = `src/engine/`, `S/` = `src/store/`, `R/` = `src/records/`, `SPEC/` = `context/specs/BillTap-Email-Payment-Detection/`, `REF/` = `/home/claude/ep-ref/`.
- Reach marks: **O** observed (probe run), **D** derived from code, **E** enumerated, **U** unresolved.
- **What is built ends at the engine and store.** `decide`, `displace`, `applyChanges`, `combineFacts`, `cycleFacts` have no non-test caller outside `E/` (grep). There is no app layer: `act`, `cycleViews`, `billStatus`, `reminderPlans`, `monitoringEvents`, `resume`, the finalizer and `openEmailStore` are only declarations or design (`src/app/types.ts:183-196`; `S/port.ts` `Finalizer`). Every trace to a person, subscriber or host ends at a `DecisionProposal` (`changes`, `cards`, `effects`; `E/types.ts`), a `CombinedCycle`, or those interfaces. Nothing is **available** to a user.
- Probe set-up unless said otherwise. Cycles: P `…09-15` (settled by host payment `pay-0` $100 on 09-10), A `…10-15` (owes $100), B `…11-15`. Fixed bill, `statementSeen`, template binding with fresh stamp, verified inbox mail. Amounts in dollars, dates 2026 MM-DD. `D0` = date of the closure or balance. `{…} rem=` = stored fields, then `combineFacts` result. Events are applied with `applyChanges` between separate `decide` calls (no store, no host change, no `reportedFailures` unless said).
- Baseline tests in a clean disposable copy: `src` 1364/1364 and `scripts` 68/68 pass.

## Group 1

### M01 Shape of closure, balance, hold (B, I) — E, D, O

| Record on `CycleState` (`R/records.ts:185-202`) | Fields | Producer | Check | Remover |
|---|---|---|---|---|
| `closedBy?` | `'nothing_due' \| 'settled_per_statement' \| 'skipped'` | `set_closure` `E/state.ts:159-165` (only the first two: `E/types.ts:189-196`); `skipped` has **no producer** in `src/` (card action only) | `E/combine.ts:365`, `E/decide.ts:445-447` (`statementClosure`), `:502-505`, `E/displace.ts:48`, `S/kernel.ts:481` | `clear_closure` `E/state.ts:166-171`; `move_cycle_state` |
| `closedAsOf?` | civil date; the closing statement's date | `set_closure.asOf`; **deleted** when `set_closure` has no `asOf` | `decide.ts:453-461, 488-500, 766, 1028, 1064` | `clear_closure`, `set_closure` without `asOf`, move |
| `closedRedacted` | required bool | only defaulted `false` (`state.ts:41`); no producer of `true` | `combine.ts:364` (wins over `closedBy`), `decide.ts:1096` | move sets `false` on source (and, see M17, on target) |
| `balanceAssertion?` | `{amountCents, statementDate (required), decisionId: null}` | `set_balance_assertion` `state.ts:154-158` | `combine.ts:361-363`, `decide.ts:453-461, 766, 1064-1066`, `relate.ts:249` | **no change kind removes it**; only move |
| `openRedacted?` | `{paymentsToCheck}` | no producer in `src/` | `combine.ts:350`, `decide.ts:1096` | move |
| hold | `holdEndsAt?`, `backupReminderAt?` instants | **no producer**: `set_hold` applies nothing (`state.ts:172-174`; instants are a later slice's) | `decide.ts:565-568`, `state.ts:175-182`, `displace.ts:48` | `end_hold`, move |

Derived types: `EmailCycleFacts` / `EmailCycleView` carry `balanceAsOf?{amountCents, asOf}` and `closed?{reason}` with `details_removed` added (`combine.ts:36,364-365`; `app/types.ts:95-96`); **`closedAsOf` and holds are not carried**. `DecisionContext.state.cycles` carries the whole record.

How origins are told apart: by `closedBy` value only; `closedRedacted` overrides. A balance does not record who gave it (statement, past due, zero statement, unclose); `decisionId` is always `null`.

Date on each origin: `nothing_due` — dated when the statement has a statement or sent date, undated when dated only by due date (`decide.ts:1019-1020`, `relate.ts:198-200`; O). `settled_per_statement` — the engine always dates it: it closes only when `statementDate` is defined (`decide.ts:1105-1112`; undated → `earlier_open` card); the undated shape is accepted by the codec but not produced here. `skipped`, redacted — no date written. A balance's date is never absent.

Coexistence:

| Combination | Possible | Path / guard |
|---|---|---|
| dated closure + balance $0 | yes | $0 stmt on a cycle with balance (`bal(0), close`) `decide.ts:1025` (`replaceAssertion`) O |
| dated closure + balance > $0 | yes | past due $30 then next statement's $0 past due, same date → `{closed=settled_per_statement@10-20 bal=30@10-20}` rem 0. O |
| undated closure + balance | yes | $0 stmt after an ended payment on an undated closure → `{closed=nothing_due@- bal=0@10-05}` rem 0. O |
| `skipped` + balance | yes | same path on `skipped` O |
| closure + hold | D: `zeroStatementChanges` and the reopen/correct paths emit `end_hold`; `set_closure` itself does not remove hold fields; a hold writer does not exist here | — |
| balance + hold | yes by shape; only closing/reopening/payment paths emit `end_hold` (`decide.ts:878,898,996,1024,1025,1125,1141`); a positive-statement balance write does not | — |

While closed, every balance is ignored by `combineFacts` (`combine.ts:141-147`).
Tests: decideStatements, reviewCycle10/12/16/18 (closure), displace (hold, move). Coverage: all `E/*.ts`, `R/*.ts`, `S/*.ts`, `app/types.ts`; grep for each field name over non-test `src/`.

### M02 Everything that changes closed / settled / owing (D) — E, D

Reading rule: closed → 0; else balance; else expected; else BillTap side (M07).

| Operation (entry `decide` unless said) | Writes for the cycle | Reads first | Cite |
|---|---|---|---|
| Own statement | `apply_statement` (expected, minimum, date; drops `settledAmount`), `clear_closure`, balance, `set_closure`, `end_hold`, binding `statementSeen` | stored `statementDate`, rests-on date, closure | `decide.ts:1032-1077`; `state.ts:144-153` |
| Another cycle's statement with $0 past due | on earlier cycles: balance $0, or `set_closure settled_per_statement`, `clear_closure`; or `earlier_open` card | combined, rests-on | `decide.ts:1079-1113` |
| Past-due notice (claim or split from statement) | balance (amount as given), `clear_closure` on reopen, `end_hold` | facts M14 | `decide.ts:1117-1135` |
| Receipt, Auto | attempt, allocation, `settledAmount` (variable bill), `end_hold`; or `attach_evidence` with upgrade; or overlay `confirmed` | match, open cycle | `decide.ts:842-902` |
| Scheduled notice | attempt `scheduled` + allocation; reschedule reverses and reallocates; `end_hold`/`set_hold` | current schedule | `decide.ts:974-1012` |
| Failed / returned / cancelled | attempt status, reverse **all** its allocations, overlay `failed`, `unclose` (reopen only), `end_hold` | M04 | `decide.ts:402-443, 1137-1145` |
| Displacement (`displace`) | suspend allocations, `set_displaced`, `end_hold`; or `reallocate` + `move_cycle_state` | host watch read | `displace.ts:51-117` |
| Move / join | M17 | — | `state.ts:186-201` |
| Host changes (payment added/removed/edited, owed, remaining, reconciled, occurrence state) | no email record; read at combine time | — | `combine.ts:97-177, 237-265` |
| User answers and corrections (`act`), redaction, data removal, Undo/Remove (`withdrawn`), merge (`mergedAt`), flag (`openRedacted`) | **no writer in `src/`**; readers exist | — | `app/types.ts:52-78`; `combine.ts:308-311, 350, 364` |

Order dependence on one cycle (observed pairs):

| Pair | Order changes final result? | Decider |
|---|---|---|
| stmt × stmt, different dates | only when the older one is $0 or a closure/balance results (M11) | `decide.ts:1048-1077` |
| stmt × stmt, same date, different amounts | yes: last read wins (positive/positive); $0 vs positive differs | `decide.ts:1048` (`<`), `:1064` |
| positive stmt × later-dated or $0 stmt | `bal=50` vs no balance (M11) | `:1066-1071` (balance written only on lift or replace) |
| past due × next stmt's $0 past due, same date | yes: rem 0 closed vs rem 30 (M14) | `olderThanBalance` uses `<`, `decide.ts:480-483` |
| stmt $100 × receipt × return | yes: receipt read after the return (with no reported failure) leaves it accepted and rem 0 (M19) | `E/owner.ts:541-555` |
| return × return, two payments | amounts same; which one gets the Reopen vs Alert rule follows order (M10) | `decide.ts:507-529` |
| decide-internal order | fixed: kind rank, event index, date, kind, JSON | `decide.ts:101-112`, `E/claimOrder.ts:4-6` |

Coverage: `E/{decide,combine,state,displace,relate,owner}.ts`.

### M03 Readers of closed / settled / basis / balance / hold (J, A) — E, D (rows marked O probed)

Cycles: (a) closed; (b) settled on $0 balance; (c) settled by payments, no balance; (d) not closed, $0 balance, amount owed; (e) balance > 0.

| # | Site and test | a | b | c | d | e |
|---|---|---|---|---|---|---|
| 1 | `combine.ts:141` `closed!==undefined` | rem 0, basis closed, totals = counted | balance | expected/billtap | balance | balance |
| 2 | `combine.ts:175` `settled = rem==0 && no flag` | true (flags ignored) | true if no flag | true | false | false |
| 3 | `relate.ts:73-77 isOpen` = not canceled and not settled | closed | not open | not open | open | open |
| 4 | `relate.ts:80-96 windowOpens`: own `statementDate`, else previous `settled` && counted>0 | previous pushes next window only if it holds counted payments (same for b, c) | idem | idem | no push | no push |
| 5 | `relate.ts:249-251 matchAmount`: `statementBacked` = expected, settledAmount or balance | closed + no record on a varying bill → usual-range path; rem 0 → `above` otherwise | `above` | **differs on a varying bill**: range path (not statement-backed) | rem>0 equal/below/above | idem |
| 6 | `decide.ts:501-505 isClosed` = `closedBy!==undefined` or settled | closed | closed | closed | open | open. A redacted cycle counts via `settled` |
| 7 | `decide.ts:445-447 statementClosure` = closedBy sps or nothing_due | yes (not skipped/redacted) | no | no | no | no |
| 8 | `decide.ts:453-461 balanceAsOf` = max(balance date, statement-closure date) | closure date / balance date | balance date | none | balance date | balance date |
| 9 | `decide.ts:468-483 balanceRestsOn` = max(own statementDate, 8) | | | only statementDate | | |
| 10 | `decide.ts:522-523 dateKnown`: sent-dated after 8; or link one and undated statement closure | | | | | |
| 11 | `decide.ts:565-568 endHold`: hold fields only | same for all | | | | |
| 12 | `decide.ts:761-771 unclose`: only if `closedBy` | clears; writes bal $0 if dated statement closure and no newer balance | nothing | nothing | nothing | nothing |
| 13 | `decide.ts:842-850 variableSettlement`: no expected, settledAmount, balance | may fire on a closed cycle with none | blocked | may fire | blocked | blocked |
| 14 | `decide.ts:1068 lift` = `closedBy==='nothing_due'` | only nothing_due lifted by a newer positive stmt; sps and skipped are not | | | | |
| 15 | `decide.ts:1092-1101` earlier cycle `combined.settled` | closed: nothing | new bal $0 only if newer, counted>0, not statement_balance card | bal $0 written (O) | zero path | zero path |
| 16 | `decide.ts:339-348` receipt on not-open cycle → `uncertain` → ask | ask | ask | ask | — | — |
| 17 | `owner.ts:312-318 laterCycle`, `:332, :620 isOpen` (candidates) | excluded | excluded | excluded | candidate | candidate |
| 18 | `owner.ts:283-289 receiptCycle`: holds a payment (ignores closure and balance) | included if it holds a payment | idem | idem | idem | idem |
| 19 | `owner.ts:436-450 confirmChecks` isOpen without the payment | asks | asks | open without it | | |
| 20 | `displace.ts:46-48 holdsEmailState` any of the fields, **not** `closedRedacted`/`openRedacted` | yes if `closedBy` | yes | only via live allocation | yes | yes |
| 21 | `kernel.ts:481` `closedBy===undefined` = "open" for binding raises | excluded | included although settled | included | included | included |
| 22 | `combine.ts:369` `needsPlacing` shown when **host** `state==='open'` | ignores email closure/balance | | | | |
| 23 | views, reminders, host projections | unbuilt; exposed via `CombinedCycle.basis/settled` and `EmailCycleView` | | | | |

Same cycle, different answers: rows 2/6 vs 21 (settled but "open" for raises); 3 vs 22; 5 (b vs c on varying bills); 7/12 treat a `skipped` closure unlike statement closures although row 1 treats all alike. O: the same own-statement $50 dated D0 reopens (a) to rem 50 but leaves (b) at rem 0 (M06).
Coverage: grep of `closedBy|closedAsOf|balanceAssertion|statementDate|expected|minimumDue|settledAmount|settled|basis|remainingCents` over non-test `src/`.

### M04 Payment correction (A) — E, D, O

Order in `E/rules.ts` (first match): R1-R4 (mail, sender) → `R5.review` (`:77`, untrusted or probation) → `R6.no_owner` (`:81`) → `R6.several` (`:83`, reconcile) → `R6.same_email` (`:91`, ignore) → `R6.already_ended` (`:95`, ignore; attaches evidence if verified, `decide.ts:715`) → `R6.date_unknown` (`:101`) → `R6.failed.reopen` (`:105`: closed & uncovered) → `.correct` (`:109`: closed & covered) → `.reconcile` (`:113`: link none & closed) → past-due rules → `R6.cancelled.reopen` (`:127`) / `.accepted` (`:132`) / `.correct` (`:136`) → `R6.open.alert` (`:140`) → `R6.not_contradicted` (`:146`).

States each condition reads (`decide.ts:507-529`): `cycle` = `isClosed` on the state **before** the payment ends. `coverage` = `combined.settled` on a **temporary** state: the correction changes, plus `unclose` if the cycle has a dated statement closure (`:517-518`, `:486-489`). `dateKnown`, `ended`, `target` on the state before.

| Outcome | Changes in order | Card | Effect |
|---|---|---|---|
| reopen | `set_attempt_status`, `reverse_allocation`×n, [`put_overlay failed`], [`clear_closure`, `bal(0@closedAsOf)`], [`end_hold`] | none | `payment_reopened` high |
| correct | same without unclose | none | `payment_corrected` medium |
| alert | same without unclose | none | `payment_failed` high |
| reconcile | none | `which_payment_failed` medium | `payment_needs_review` medium |
| review | none | `failure_unverified` medium | idem |

Probe: one $100 payment effective 10-03, return $100 dated 10-04 / 10-05 / 10-07, record dated 10-05. "cov" = a second standing $100 payment (10-02).

| Origin, balance | f ≤ 10-05 | f = 10-07 | cov=yes |
|---|---|---|---|
| none, none | reopen rem 100 | idem | correct |
| none, bal 0 | correct rem 0 | reopen rem 100 | same as cov=no (the other payment predates the balance) |
| none, bal 30 | alert rem 30 | alert rem **130** | same |
| nothing_due or sps @10-05, none | correct, stays closed | reopen, `clear, bal(0@10-05)`, rem 100 | same |
| dated closure + bal 0 | correct | reopen, `clear`, rem 100 | same |
| dated closure + bal 30 | **reopen** rem 30 | reopen rem 130 | same |
| nothing_due / sps undated (any balance) | `R6.date_unknown` reconcile, nothing changes | idem | same |
| skipped (any balance) | correct, stays closed rem 0 | idem | same |
| redacted (any balance) | correct, rem 0 | idem | same |

Payment dated 10-05 / 10-07, return 10-09:

| Record | paid = D0 (10-05) | paid after D0 |
|---|---|---|
| none | reopen 100 | reopen 100 |
| dated closure | reopen → `bal(0)`, rem 100 | **correct**, stays closed |
| bal 0 | reopen 100 | correct 0 |
| bal 30 | alert 130 | reopen 30 |

Related: with `link none` on a closed cycle, fail/return → `R6.failed.reconcile`; a cancellation → `not_contradicted` (O). With `cancel` in place of return on the accepted payment the table's O cells matched (`R6.cancelled.accepted/correct`).
Tests: decideCorrections, decideCombined, reviewCycle15/16/18. Coverage: `rules.ts`, `decide.ts:396-530, 757-771, 1137-1145`, `owner.ts:690-782`.

### M05 $0.00 statement (A) — E, D, O

Gates in order: `R7.unverified/ambiguous/no_owner` (`rules.ts:148-150`) → `sets` = qualifying amount && agrees && !uncertain && fresh if template (`decide.ts:1034-1035`) → older than stored `statementDate` → no `apply_statement` (`:1048,1058`) → older than rests-on → no amount (`:1052,1059`) → `sameFigure` (`:1064`) → `amount===0` → `zeroStatementChanges(state, ownKey, statementDate, 'nothing_due', replace)` (`:1075-1076`).

Calls of `zeroStatementChanges` (`:1016-1030`): (1) `:1076` as above; (2) `:1111` for each earlier non-settled cycle due before `statementDate`, not canceled, not older-than-balance, card target not `statement_balance`: `(state, o.key, statementDate, 'settled_per_statement')`. Both pass the **decision's pre-change state** (not the state after this statement's `apply_statement`).

Inside: no date → `[set_closure, end_hold?]`. Else temporary state = `applyChanges(state,[clear_closure, bal 0@date])`; if its `remainingCents==0` → `[bal (only if replaceAssertion), set_closure, end_hold?]`; else `[clear_closure if an older dated statement closure, bal 0@date]` — **no closure, hold not ended**.

| Branch | closure | balance | ends hold |
|---|---|---|---|
| undated | yes | no | yes |
| owes nothing as of date | yes | only if replacing an older one | yes |
| owes something | no (may clear an older one) | $0 | no |
| sameFigure / stale / older | no | no | no |
| earlier cycle already settled (`:1092-1101`) | no | $0 if newer, counted>0, no closure/redaction | no |

`end_hold` is emitted only when hold fields exist (none can, in this slice).

Probe ($0 stmt dated 10-05):

| Payments (effective; ended) | Result |
|---|---|
| none; or standing 10-03 / 10-05 / 10-07 | close, rem 0 |
| ended: eff≤D0, end ≤ D0 (10-04, 10-05) | close, rem 0 |
| ended: eff 10-03 or 10-05, end 10-08 | **bal 0 only**, rem 100 |
| ended: eff 10-07 (after), end 10-08 | close, rem 0 |
| two $50 (10-03): both stand, or ended-before | close |
| one stands + one ended 10-08 | bal 0, rem 50 |
| both ended 10-08 | bal 0, rem 100 |

Existing record: dated closure @10-01 → re-closed `nothing_due@10-05`; with ended-after → `clear, bal(0)` rem 100. Undated or `skipped` closure → overwritten by `nothing_due@10-05`; with ended-after → `bal(0)` added, closure kept, rem 0. `bal 30@10-01` → `bal 0, close`. `bal 0@10-10` or `statementDate 10-10` → nothing but (at most) the date. Undated $0 → `close(nothing_due@-)`.
Card and effects: none, except `earlier_open` for earlier cycles. A $0 statement emits no monitoring event, including when it lifts a closure and leaves rem 100 (O).
Tests: decideStatements, reviewCycle16/17/18 (S-75, S-76). Coverage: `decide.ts:1016-1115`.

### M06 Next event on each paid cycle (A, D) — O for the cells below; user actions unbuilt (no `act`)

States: (a) `nothing_due@D0`; (b) `bal 0@D0`; (c) one $100 payment 10-03, no records; "+p" = (a)/(b) holding that payment. Events dated D0−2 / D0 / D0+2. D0 = 10-05 for own statement; D0 = 10-20 for past due and next statement; receipts etc. run at both.

| Event | (a) | (b) | (c) |
|---|---|---|---|
| own $50, before D0 | date stored only | idem | (D0 n/a) `exp=50` |
| own $50, = D0 | `clear, bal 50` rem 50 | `exp=50`, **bal stays 0**, rem 0 | `exp=50` rem 0 |
| own $50, after D0 | `clear, bal 50` rem 50 | `bal 50` rem 50 | idem |
| own $0, before / = D0 | date / `exp=0` | idem | `close` |
| own $0, after D0 | re-`close` at new date | `bal 0, close` | `close` |
| own $150 | — | — | `exp=150`, rem 50, **no effect** (M18) |
| past due $30 or $100, before D0 | `not_contradicted` | idem | (c): paid before notice → `past_due.reopen`, `bal`, card high, `payment_reopened` |
| past due, = or after D0 | `past_due.reopen`: `bal, clear` | `past_due.reopen`: `bal` | idem |
| next stmt with $0 past due, any | nothing (closed) | `bal 0` on the older-dated is skipped; with +p and newer: `bal 0@date` | `bal 0@date` |
| receipt $30 | no payment: `R9.ask` `early_payment` on B; +p: `another_payment_email` | idem | `another_payment_email` |
| receipt $100 | no payment: early ask on B; +p (D0 10-05): `R9.same_payment` attach; D0 10-20, date 10-18/20 → `R9.ask` | +p: `same_payment` | `same_payment` |
| scheduled $30 | `R8.notice` on **B** (attempt+allocation), this cycle unchanged | idem | idem |
| failed / return, no payment on A | `failed.reconcile` card, `needs_review` | idem | — |
| failed / return / cancel of +p, dated ≤ D0 | `*.correct`, stays rem 0 | idem | (c): `*.reopen`/`cancelled.accepted`, `payment_reopened`, rem 100, all dates |
| same, dated > D0 | reopen: `clear, bal 0@D0`, rem 100 | reopen: rem 100 | |
| cancel, no payment | `not_contradicted` | idem | — |
| credit | D: `R4.credit.ask` only with a matching accepted payment/entry, else ignore (`rules.ts:71-74`; not probed) | | |
| user actions | U/unbuilt: kinds in `app/types.ts:52-78` | | |

Surprise: at D0 an own statement of positive amount lifts a `nothing_due` closure but cannot replace a $0 balance of the same date (`replace` needs `<`, `decide.ts:1066`; `lift` needs only a closure, `:1068`).
Coverage: probe matrix plus `owner.ts:240-300, 457-640`.

## Group 2

### M07 Amount owed (A, J) — E, D, O

`combineFacts` (`combine.ts:97-177`):
1. Host rows with overlay amount/date; failed if overlay failed or its `linkedTo` email pair ended (`:100-123`); counted = not failed, not flagged (`:125`).
2. Email: `accepted` and not held by a host row (`:129`; pairing `:203-232`: linked, else equal amount ≤5 days, no overlay, not manual, not excluded).
3. **closed** (`:141`): owed=rem=0, settled=true, totals = counted (0 if details_removed).
4. **balance** (`:150-161`): `floor0(bal + addBack − Σ counted with paidOn > asOf)`. addBack = failed host rows with `paidOn ≤ asOf < failedOn` (`:155-156`) + non-accepted, **unlinked** email rows with `paidOn ≤ asOf < endedOn` (`:157-158`). Null end date adds nothing. Expected and host owed do not enter; no cap.
5. **expected** (`:162-165`): `floor0(expected − Σ counted)`, no date test.
6. **billtap** (`:166-169`): `floor0(billtapSide − Σ counted email)`; `billtapSide` (`:237-265`): reconciled → `min(owed, hostRemaining + uncounted originals + reductions)`; else 0 if a `settled`-intent payment still settles, else `max(0, owed − Σ counted host)`.
Always: `owedCents = expected ?? host.owedCents` (0 if closed); `settled = rem==0 && no flags`; `notYetScheduled = floor0(rem − scheduled)`; `totals = Σ counted`.
`expected` in facts = `settledAmount` (basis user→`whole_bill`, else `assumed_from_range`) over `expected` (`combine.ts:353-360`).

Probe (host owed 100, one counted email payment 40 on 10-07, balance 10-05):

| expected | bal absent | bal 0 | bal 30 |
|---|---|---|---|
| none (fixed or varying) | rem 60, billtap | 0 | 0 |
| 80 assumed / statement / user | rem 40, expected | 0 | 0 |

`owedCents` stays 100 / 80 in every column. Bill kind (fixed/varies) makes no difference in `combineFacts`. Cycle "assumed" expected comes from `settledAmount`.

Other deciders of an amount:

| Site | What | Agrees? |
|---|---|---|
| `decide.ts:551-555` past-due `contradicts` = notice amount > Σ counted after notice date | ignores balance, expected, add-back | No: a second notion of "owes" |
| `decide.ts:1022-1024` zero test | calls `combineFacts` on a temporary state | yes |
| `relate.ts:239-260 matchAmount` | `rem` if statement-backed/fixed/unset, else usual range over `lastPaid` | differs for varying bills |
| `decide.ts:842-850 variableSettlement` | writes `replacedCents = host.owedCents` | n/a |
| `combine.ts:237-265` | host side only | part of arm 6 |

Tests: combined.test.ts, decideCombined. Coverage: `combine.ts`, `relate.ts`.

### M08 Effective and end dates (B, I) — E, D

| Payment kind | Effective | Ended |
|---|---|---|
| Email attempt | `effectiveDate` = claim date of the creating notice, required (`decide.ts:891-895, 1000-1002`), changed only by `reschedule_attempt` | `endedOn?` = correction claim's `effectiveDate` (`decide.ts:407-409`), `dateMeaning` not stored on the attempt |
| Host payment | overlay `effectiveDate` else host `paidOn` (`combine.ts:110-116`) | overlay `failedOn?`; else pair's `endedOn` |
| Paired (linked or heuristic) | counted as the host row's date; the email row's date is used for add-back only if unlinked | correction writes both `endedOn` (+`linkedPaymentId`) and overlay `failedOn`, same date (`decide.ts:402-419`) |
| Split | one `effectiveDate`, one `endedOn` for all allocations | one row only for an ended payment (below) |

- No fallback and no flag for sent dates on the stored record: a `sent`-dated correction stores its sent date as `endedOn`. Only the decision's `dateKnown` consults `dateMeaning` (`decide.ts:522`).
- Ended keeps both: the email attempt keeps `effectiveDate` and gets `endedOn`. `endedOn` is schema-optional (`R/records.ts:116`); without it: row `endedOn: null`, never added back (`combine.ts:157-158`); `entryEnded` returns `undefined` (ended, date unknown) vs `null` (standing) (`owner.ts:405-412`).
- Payment state vs allocation state can differ: allocation `live/suspended/merged/reversed` (`E/allocation.ts:14-20`), attempt `scheduled/accepted/failed/cancelled/withdrawn`. `cycleFacts` (`combine.ts:302-335`): skips suspended; accepted row needs live, or merged with `linkedPaymentId`; ended/withdrawn row = the one `lastHeldOf` allocation; status is the attempt's. `relate/owner` mostly use attempt lifecycle + `occurrenceOfAttempt`.
- Orders: effective < = > ended are all accepted; no validation that `endedOn ≥ effectiveDate`. No "recorded" date on the attempt (`noticeSentAt` is the schedule notice's send instant; allocation `reversedAt` is device now).
- Conflicting dates: two interpretations are separate candidates; a second correction of an ended payment is ignored (`R6.already_ended`), the first `endedOn` stays.
Tests: decideCorrections, decideCombined, combined. Coverage: `records.ts`, `state.ts`, `combine.ts:282-345`, `allocation.ts`.

### M09 Who decides a figure already reflects a payment (J) — E, D, O

| Site | Comparison | Admits |
|---|---|---|
| add-back `combine.ts:155-156` | `paidOn ≤ asOf && failedOn > asOf` | failed host rows (overlay or pair), incl. flagged; corrected amount |
| add-back `:157-158` | `paidOn ≤ asOf && endedOn > asOf` | unlinked non-accepted email rows (one allocation per ended attempt) |
| subtraction `:159` | `paidOn > asOf` | counted only |
| expected arm `:164` | none | all counted |
| past due `decide.ts:554` | `paidOn > statementDate` (undated: none) | counted |
| `decide.ts:522` | sent-dated correction `> balanceAsOf` → unknown | the correction |
| `decide.ts:497-500` | undated statement closure + link one → unknown | |
| `decide.ts:486-489, 766-769` | dated closure ≡ $0 at `closedAsOf` | dated nothing_due/sps only |
| `decide.ts:1023` zero test | add-back and subtraction on temporary state | as above |
| `decide.ts:1098` | earlier settled cycle: rests-on `<` date and counted>0 | |
| statements, rests-on `:480-483` | dates of records only; payments not read | |
| `relate.ts:85-95` | latest counted `paidOn` of previous settled cycle | counted |
| `owner.ts:399-402 watchedAt`, `:707-750` | `mark ≤ correction date ≤ watch end`; never compares to balance date | |

Against a balance/closure dated D:

| Payment | add-back | subtracted after D |
|---|---|---|
| eff ≤ D, never ended | no | no |
| eff > D, never ended | no | yes |
| eff ≤ D, end ≤ D | no | no |
| eff ≤ D, end > D | **yes** | no |
| eff > D, ended | no | no |
| end date missing | no | no (not counted) |
| host-only | same rule with `failedOn` (O: end 10-08 → rem 100; end ≤10-05 → 0) | |
| paired | once, on the host side; `linkedTo` excludes the email row (O, same numbers as host-only) | |
| split | counted: each live allocation; **ended: only on the cycle of the one `lastHeldOf` allocation** (O, M10) | |

Past due uses only "after" and ignores end dates (ended payments are not counted). `=` is "already in the figure" everywhere (`≤`, `>`).

### M10 Changes to a payment after a closure or balance (D, H) — E, D, O

| Operation | Entry / change | Reads/writes closure, balance, hold of cycle left / joined |
|---|---|---|
| end (fail/return/cancel) | `set_attempt_status` + reverse all + overlay | reads the **owner cycle only** (`occurrenceOfAttempt` → `lastHeldOf`); unclose and `end_hold` on that one only (`decide.ts:1139-1141`) |
| undo ending | **no operation**; failed/cancelled final (owner.ts:641-650; overlayFor `combine.ts:81-90`) | — |
| end again | `R6.already_ended`: evidence only | none |
| change date/amount | `reschedule_attempt` (scheduled only, `owner.ts:654-663`) then reverse, `end_hold` old, allocate new | old hold ended; closure/balance neither read nor written; new read by match |
| confirm/upgrade | `attach_evidence.upgrade`, `allocate` if unplaced, `end_hold`, `settledAmount` | writes joined |
| pair | `linkedPaymentId` set on ending only (`set_attempt_status`); heuristic pairing at combine time | none |
| move/remove | `suspend_allocation` (`displace`), `reallocate` + `move_cycle_state` | M17; suspend writes `set_displaced`, not closure/balance |
| withdraw / merge | no writer | — |

Two payments ($60 at 10-02, $40 at 10-03), returns in either order, O:

| State | first → second | final |
|---|---|---|
| no record | reopen → **alert** (cycle no longer "closed") | rem 100 |
| bal 0@10-05, both after | reopen → alert | 100 |
| `nothing_due@10-05`, first dated 10-04 then 10-07 | correct (rem 0) → reopen with `bal(0@10-05)` | rem = the second's amount only |
| bal 0, one end after, one before | reopen → alert | rem = the after one's amount |

So the second ending of a cycle gets `payment_failed` not `payment_reopened` once the first made it owe.

One $200 payment split $100+$100 (P+A, or A+B), one return: one decision; both allocations reversed; the decision's cycle is that of `lastHeldOf` = **least allocation id** (`allocation.ts:36-41`). With bal 0 on both A and B: only that cycle gets the add-back (rem 100); the other shows rem 0 with **no payment row**; swapping ids swaps which cycle owes (O). The other cycle's closure is neither read nor unclosed (with P unrecorded and A `nothing_due`: A stays rem 0).
Tests: reviewCycle18 (C18-2, S-78 split). Coverage: `decide.ts`, `allocation.ts`, `displace.ts`, `owner.ts:631-782`.

## Group 3

### M11 Own statements (A) — E, D, O

Usable amount: `statementAmount` by card target (`relate.ts:208-214`); qualifying = locator, or template matching `autoBasis` digest (`decide.ts:373-376`); `sets` `:1034-1035`. Readable date: `dateMeaning` statement or sent (`relate.ts:198-200`). Stored: `statementDate`, `expected{amount,basis,decisionId:null}`, `minimumDue` (only if that statement has a qualifying one; **an older minimum is never removed**, `:1056`, `state.ts:146-151`).

All permutations, nothing else on the cycle (balance/closure in braces):

| Set | Final facts | Order matters? |
|---|---|---|
| 50@01, 80@05 (and 80@01, 50@05) | exp=later amount | no |
| 50 & 80 same date | exp = last read | **yes** |
| 50 & 50 same date | exp 50 | no |
| 50@01, 0@05 | `nothing_due@05` | no |
| 0@01, 50@05 | 0 first → `bal=50 exp=50`; 50 first → `exp=50` only | **records differ**, rem same without payments |
| 0 & 50 same date | 0 then 50 → `bal 50` rem 50; 50 then 0 → closed rem 0 | **yes** |
| 50@01, no-amount@05 | 50 first → exp 50 sd 05; reverse → sd 05 only, rem 100 | **yes** |
| 50@01, 80 due-dated only | exp=50 sd 01 | no (undated is "older" once a date exists) |
| 50@01, 80@05, 30@08 | exp 30 | no |
| 50@01, 0@05, 30@08 | `bal 30` present only if 0 is read before 30 | **records differ** |

With payment: paid $50 @10-03 or $100 @09-30/10-09: same pattern; the record difference becomes an amount difference when the payment predates the balance date, e.g. 0@01,50@05 vs reverse: rem 50 (balance arm, payment before 05) vs rem 0 (expected arm). Same for 50@01,0@05,30@08 (rem 30 vs 0). With paid after (10-09) both rem 0.
Statements that write nothing: one older than stored `statementDate` (`changes: []`, or only `statementSeen`). Card/effects: none for own-cycle writes.
Tests: decideStatements, reviewCycle5/11/13/14/18 (S-75). Coverage: `decide.ts:1032-1077`, `state.ts:144-171`.

### M12 Writers and precedence (D, J) — E, D, O

| Figure | Writers | Precedence test | earlier / later / equal / missing |
|---|---|---|---|
| `expected` | `apply_statement` only (+ move) | stored `statementDate` `<` (`:1048`) and rests-on `<` (`:480-483`) | skip / write / **write (last wins)** / counts older if a date exists, else write |
| `minimumDue` | idem | idem, only when expected written | retained if newer statement lacks it |
| `statementDate` | idem | stored `<` | — / — / same / never cleared |
| `settledAmount` | `set_settled_amount` (receipt Auto); deleted by any `apply_statement` with expected | none vs statement dates | user basis has no writer here |
| balance | statement lift/replace (`:1067-1071`), zero (`:1025,1029,1098`), past due (`:1123`), unclose (`:766-769`), move | statement: written only if closure `nothing_due` lifted, or existing date `<`; `sameFigure` suppresses; past due: written if outcome reopen/alert (not older than rests-on); unclose: only if existing date `<` closedAsOf | a positive statement with **no existing balance and no lifted closure writes none** |

Amount size never decides precedence, except $0 takes the zero path and `sameFigure` (equal date and amount, `:1064-1065`). Giver is not recorded: `basis` says statement/minimum_due only; balance has none.
Different rankings of one pair:
- equal date: positive statement cannot replace a balance (`replace` strict), past due does (O: `bal=50` replaced by 30 or 70 of same date), $0 statement does (`bal 0, close`) unless older.
- `balanceAsOf` takes max of balance and closure date; `unclose` compares them with `<` (balance wins a tie).
- a later past due raises rests-on, so an earlier statement read after it writes only its date (`staleBalance`), while a later `statementDate` alone does the same to a past due.
Unbuilt writers: user input, redaction. Displacement moves or retains (M17).
Coverage: as M11 plus `decide.ts:1117-1135`.

### M13 Readers of a cycle's figures (A, J) — E, D

All read the single stored value = the last written under M12.

| Reader | Takes | Absent / $0 / undated | Same-statement assumption? |
|---|---|---|---|
| `windowOpens` `relate.ts:80-82` (03:140) | `statementDate` | provisional D−21 / 70% | no |
| `combineFacts` | balance > expected/settled > host | $0 balance → arm 4; `expected 0` → rem 0 | no; they can be from different emails (exp 50 with bal 0) |
| `matchAmount` `relate.ts:249-255` (03:108) | presence of expected/settled/balance; `rem` | `rem 0` → `above` | no |
| `askCard` `decide.ts:954-958` (03:112) | `minimumDue` + host card target | absent → `partial` card | yes-like: compares with current rem, though minimum may be from an older statement |
| `balanceAsOf`, `balanceRestsOn` | dates | none → nothing is older | no |
| `variableSettlement` | presence | | |
| `statementChanges` `:1046-1066` | date, assertion date/amount | | `sameFigure` compares the new expected with the **stored balance** amount |
| `pastDueFacts` | rests-on date; not the amounts | | no |
| `displace holdsEmailState` | presence | | |
| `cycleFacts` → views | `expected` or `settledAmount`, balance | **`statementDate`, `minimumDue` are not in the view** (`combine.ts:45-60`) | |

Owner selection for statements uses the **claim's** date and due dates, not stored figures (`owner.ts:250-256`). Matching by amount for corrections/receipts uses payment amounts, never cycle figures. No reader takes "first" or "largest". Card `amountCents` is the claim's (`decide.ts:779-782`). Host views unbuilt.
Coverage: field-name grep (M03).

### M14 Past-due notices (A) — E, D, O

Claim: `past_due`, or split from a statement (REF/08_HANDOFF.md:434-439; the split is the parser's, unbuilt). Cycle = latest occurrence due before the claim date (`owner.ts:271-275`). Facts (`decide.ts:532-557`): `amount` = `past_due` amount or 0; if dated and older than rests-on → `contradicts=false`; else `amount > Σ counted paid after the date`; `cycle` = `isClosed` (before).

Rules in order: R5.review → no_owner → several → `past_due.date_unknown` (`rules.ts:119`: undated, contradicts, closed or holds payments) → `past_due.reopen` (`:123`: closed & contradicts) → `open.alert` (`:140`: open & contradicts) → `not_contradicted` (`:146`).

| Outcome | Changes | Card / effect |
|---|---|---|
| reopen | `bal(amount@date)` [dated], `clear_closure` (any `closedBy`), `end_hold` | `past_due_after_payments` high; `payment_reopened` high |
| alert | `bal`, `end_hold` | none; `payment_failed` high |
| date_unknown | none | `which_payment_failed`; `needs_review` |
| not_contradicted | none | none |

Compared figure is **not** the amount then owed. Results:

| State | notice < D | = D | > D | amount vs owed |
|---|---|---|---|---|
| no record, unpaid | alert | | | $30/50/70 vs owed 100: all alert, **lowering** rem to the notice amount |
| bal 0 | not_contradicted | reopen, bal replaced | reopen | — |
| bal 50 | (older: ignore) | alert, bal replaced | alert | 30 (below), 50, 70 all alert |
| dated closure | not_contradicted | reopen + clear | reopen | 30 and 100 alike |
| skipped | (no date on closure) | reopen + clear | reopen | |
| redacted | | **reopen + high alert, but stays closed rem 0** (`clear_closure` not emitted, `decide.ts:1124`; `combine.ts:364`) | idem | |
| undated (due-dated) on paid | `date_unknown` | | | |

Statement past-due figures: a $0.00 past due is read off the statement claim itself (`decide.ts:1079-1113`); above $0.00 only via the split claim. Zero path: template locator matching `autoBasis`, fresh, certain, agrees.
Past due on A and next statement with $0 past due, same date 10-20, O:

| A | notice first | statement first |
|---|---|---|
| unpaid | alert, then `close(sps)` over it: `{closed, bal=30}` rem **0** | close, then reopen: `bal 30` rem **30** |
| paid | reopen (bal 30), then `close(sps)`: rem **0** | `bal 0`, then reopen `bal 30`: rem **30** |

In one email (split claims), the order statement-then-past-due gives rem 30. Own statement and notice carrying one date: in the probes the statement went to the cycle due on or after it and the notice to the one before (`owner.ts:250-275`), so they wrote different cycles (stmt $100 on B, past due $30 on A, either order of claims inside the email). Separate emails in both orders for one cycle were probed only for the next statement's $0 past due (table).
Tests: decideStatements, reviewCycle1/10/13/14/15. Coverage: `rules.ts`, `decide.ts:532-557, 1117-1135`, `owner.ts:246-276`.

### M15 Governing text (B, C) — E (grep of specs and REF; not a full read of every file)

| Topic | Specified where | Paraphrase; examples | Differences / gaps | Built at this revision |
|---|---|---|---|---|
| Expected amount | SPEC/03:108; SPEC/07:199-204, :377 | verified statement's amount; else fixed amount / range; settled amount replaces all until a later verified statement | — | yes (arm 5) |
| Second statement | SPEC/03:161 "A newer statement replaces the assertion"; SPEC/05:230 (ROLE-08); REF/S3-DESIGN-NOTES A25(1), A28(1) | | two statements of one date / a reminder: not stated in specs; REF/D-016 adds: amount = newest own above $0, of one date the larger; later different amount = what is left (05 MN-62) | D-016's same-date "larger" **not built** (last wins) |
| Total vs remainder | SPEC/03:161, 07:378 say it of a **past-due** amount (balance on date); 05:499 MN-62 "never reduced again by payments it already reflects" | | For an ordinary statement amount: specs treat it as the cycle's expected (07:377, subtract all counted). D-016 treats a later different figure as a remainder | expected arm subtracts all |
| Past due as balance claim | SPEC/03:19, 159-161; 07:378,383; 02:201; 05:286 (CYC-41), 329 (SYNC-35), 363 (SEQ-22), 545/554/558 (ex. 20/29/33) | $100, two $50, Nov 1 $20 past due → 20; +$10 → 10; reprocessed → 10; return 10-28 → 10; 11-04 → 60 | 03:50,67 say Reopen only "a closed cycle"; 03:160 "counts only against payments before the statement's date" | yes |
| $0.00 statement | SPEC/03:63; 05:263 (CYC-18), :438 (MN-01), :274-275 (CYC-29/30); 03:149; REF/D-014, D-016 | closes as nothing due | 03:63 unconditional; D-014 closes only if nothing owed as of date; D-016 further: owed = smaller of the $0 worked forward and max(amount − standing payments, shown figures) | D-014 built (`decide.ts:1016-1030`); **D-016's cap not built** (no min in `combine.ts:150-161`) |
| Closure of a cycle | SPEC/03:63,149; 07:209-211, :376; 03 Statement row | closed owes $0, settled | user reasons (`skipped`) in 07:211, no writer | yes for two reasons |
| Add-back | SPEC/03:161; 07:378; HANDOFF DD-38 (:491-500) | paid ≤ date, failed after | D-016 caps it by the cycle amount where known; 05:441 MN-04 | uncapped |
| Same statement twice | SPEC/03:161; 07:383; 05:286, 554 | changes nothing | | yes for equal date+figure (M19) |
| Arrival order | SPEC/03:21; D-014 | never decides | | not met in the cases of M02/M11/M14/M19 (observation) |
| Reopened alert and priority | SPEC/03:250 (`payment_reopened` High on Reopen outcome), 03:67; 01:111 | | D-016 (last lines): a statement taking paid→owing by $0.00 or an amount read late also raises `payment_reopened`, "which 03 lists for the Reopen outcome only" | statements emit **no** effect (M18) |

## Group 4

### M16 Change contract (B, J) — E, D, tsc probe

Kinds (19, `E/types.ts`): create_attempt, reschedule_attempt, attach_evidence, set_attempt_status, allocate, reverse_/suspend_allocation, reallocate, set_settled_amount, apply_statement, set_balance_assertion, set_closure, clear_closure, set_hold, end_hold, set_displaced, move_cycle_state, put_overlay, update_binding (fields as declared; occurrence-keyed ones need the occurrence in `state.host` or a stored cycle, else `cycleStateOrNew` throws, `state.ts:34-46`).

| Consumer | Behaviour |
|---|---|
| `applyChanges` `state.ts:50-228` | the only switch on `kind`; **no `default`, not compiler-checked** (added a kind in a copy: `tsc -p tsconfig.json` exit 0). Unknown kind ignored; empty list → canonicalized copy; unknown id → no-op; two writes to a record apply in list order; no-op writes allowed |
| `contextOf` / `replay` | store the state, not the changes; replay returns outcome, ruleId, facts only (`replay.ts:18-30`) |
| `decide` | applies each proposal's changes before the next unit (`decide.ts:185`) |
| `correctionFacts`, `zeroStatementChanges` | apply to temporary states |
| store mapping, digest, `act`, serialization | unbuilt (design: REF/08_HANDOFF `contentDigest` over `changes` less timestamps) |
| `checkFacts`/`decodeDecisionInputs` | do not see changes |

No rule binds outcome to change kinds: `ignore` carries `attach_evidence`; displacement `ask` carries changes; `reconcile`/`review` carry none. No validator or orderer.
Order sensitivity inside one list: `set_closure` vs `clear_closure` (last wins); `apply_statement`, `set_balance_assertion`, `end_hold`, attempt status touch different fields → commute; `apply_statement` deletes `settledAmount`, so order vs `set_settled_amount` matters; `zeroStatementChanges` can append `clear_closure` after `apply_statement`, and `statementChanges` can emit `bal(amount)` then nothing else on the same key.
Whole-change-list comparisons: decideOutcomes (26 matches), reviewCycle18 (20), decideCorrections (8), decideOwners (7), reviewCycle6, decideStatements, matching (grep of `changes…toEqual`).

### M17 Life of a cycle's state (B, F, G) — E, D, O

| Step | Effect |
|---|---|
| absent | readers treat as no facts; `revision 0` |
| create | `cycleStateOrNew`: occurrence, billId, dueDate, closedRedacted false, revisions 0, planDigest '' (`state.ts:34-46`); store floors revisions for a re-created key (`kernel.ts` `cycleFloors`) |
| update | per change |
| move | `MOVED_FIELDS` (`state.ts:28-31`): statementDate, expected, minimumDue, settledAmount, closedBy, closedAsOf, balanceAssertion, closedRedacted, openRedacted, holdEndsAt, backupReminderAt. Source: those deleted, `closedRedacted=false`, `displacedAt` set. **Not moved**: displacedAt, revisions, plan fields |
| join | source value overwrites where defined, else target's stays (field by field, so target closure/balance can sit beside source statement). `closedRedacted` is always defined: **source `false` overwrote target `true`** (O). Target `displacedAt` is kept (O) |
| displace | `set_displaced`; fields kept, "count nowhere" by the host no longer listing it; skipped when already displaced (`displace.ts:62`) |
| redact | no writer |
| remove | store only; refused while an allocation, pending payment or money decision names it (`kernel.ts:427-438`) |

Enumerating sites and unlisted fields: `MOVED_FIELDS` (compile check only that listed names exist, `satisfies`; a new field is not moved); `holdsEmailState` `displace.ts:45-49` (omits closedRedacted, openRedacted, closedAsOf, settled—listed; a redacted-only or flag-only cycle is not moved: O `moves=0`); `combine.ts:345-365` (ignores unlisted); codec `obj` rejects unknown fields (`R/schema.ts`); `changedFields` compares all non-managed fields by JSON (`effects.ts`), `dueDate` bookkeeping; canonical form sorts cycles by occurrence and `paymentsToCheck` only, keeps absent vs empty and duplicates (`canonical.ts:22-26`); `stateShape` checks arrays only.
Versions: one, `SCHEMA_VERSION = 1`; no migration code; a newer version refuses to open. Shapes producible by the code only; no deployed store is observable. External writers: FEAT-002 data controls and S6 mapping (CONTRACTS.md obligations).
Tests: reviewCycle18 (C18-1), displace. Coverage: listed files.

### M18 Announcing effects (A, D) — E, D, O

| Event / priority | Producer | Condition (not a before/after comparison unless said) |
|---|---|---|
| reopened high | `decide.ts:1131` | past_due rule reopen (closed before & contradicts) |
| reopened high | `:1142-1144` | correction outcome reopen (closed before & uncovered after: the only before/after test) |
| failed high | `:1133`, `:1144` | alert: cycle open before |
| corrected medium | `:1144` | correct |
| needs_review medium | `:741, :749, :834` | reconcile/review |
| confirmed silent | `:876, :884, :901` | every Auto, including a repeat receipt |
| scheduled silent | `:804, :1011` | notice/pending |
| amount_changed, payment_assumed, missing_after_due, binding_broken | **no producer** | |

Effect = `{kind, event, priority, billId, occurrence}`: no amount, payment, card or evidence id (`E/types.ts`); the design derives `effectId = sha256(decisionId:effectKind)` (unbuilt), so two effects of one kind in one decision would share an id. No dedupe in the engine; `several` emits one per bill. Across emails nothing dedupes (same past due twice: `payment_reopened` then `payment_failed`, O).

Paid → owing paths:

| Path | Effect |
|---|---|
| correction of a counted payment | reopened / failed |
| past due | reopened |
| own statement, larger amount (exp 150 on paid $100: rem 50) | **none** |
| own statement lifting `nothing_due` (rem 50) | **none** |
| own $0 statement leaving an ended payment owed | **none** |
| statement replacing `settledAmount` with a larger one | **none** |
| statement's balance replacing an older one | **none** |
| the second cycle of a split payment (M10) | none for it |
| host changes, displacement | none (displacement raises picker cards) |
| failure whose cycle counted as `skipped`/redacted | `payment_corrected` |

Tests: decideCorrections, decideStatements, reviewCycle3/18. Coverage: all `monitoring(` call sites.

### M19 Repetition, order, replay (H, G) — E, D, O

Identity and stopping: `ProcessedMessage(accountId, providerMessageId, location)` (`records.ts compositeKey`; no writer yet); `copyOf` → `R1.copy`; decision id + `contentDigest` → `already_applied`, different digest → `email_changed` (`kernel.ts runTransaction`). The engine has no memory of an email.

Same event decided on its own result (`copyOf` null):

| Email | second decision |
|---|---|
| stmt $50 | same `apply_statement`, no change |
| stmt $0 (closed or bal) | `apply_statement` only |
| receipt | `same_payment`, evidence, `payment_confirmed` again |
| failure | `already_ended`, evidence |
| past due | **`open.alert`** (was reopen): same `bal`, `payment_failed` high |

Orders (S1 $100@10-01, S2 $40@10-05, R receipt $100@10-03, F return $100@10-07; 24 orders; results identical with and without F supplied as `reportedFailures`):

| Orders (24) | final |
|---|---|
| 12 | exp 40, rem 40, no attempt recorded (receipt asked, `early_payment` card); `payment_failed` |
| 8 (R before F) | exp 40, rem 40, attempt failed; `payment_confirmed`, `payment_reopened` |
| 4 (`S1 F R S2`, `F S1 R S2`, `F R S1 S2`, `F R S2 S1`) | exp 40, rem **0**, attempt **accepted** (receipt read after its return); `payment_failed`, `payment_confirmed` |

With a $0 statement in place of S2: five distinct finals — closed rem 0 (no attempt), closed rem 0 (no attempt, `payment_failed`), `bal 0` rem 100 (failed), closed rem 0 (accepted). The probe's `reportedFailures` carried only returns that no attempt had taken. The supply rule is at `E/types.ts:62-70`; production of that list is unbuilt.

Replay: `DecisionInputs{version 2, facts, context{interpretations, observation, otherEvents, copyOf, freshness, calendar, now, state, selectionState}}`; `decodeDecisionInputs` checks facts domains and that state collections are arrays — extra or missing cycle fields pass (`replay.ts:62-87`); `replay` re-runs `decideUnit` and returns outcome, rule, facts; the caller compares; changes, cards, effects are not compared by it.
Phases: `decide` (pure, all proposals in memory) → mapping+commit (unbuilt) → `transact`: identities → expectations → writer fn → raises → finalizer → single `backend.commit` (atomic, `kernel.ts:532`). Interruption before commit leaves nothing.
Tests: reviewCycle1/4/5/18, kernel.test, storeSuite; `permute.ts` checks supply order (not email order) except S-79 delivery-order tests.

### M20 Several results from one email (A, I) — E, D, O

Order: `unitsOf` + `compareUnits` (kind rank statement 0, past_due 1, failed/returned 2, cancelled 3, received 4, scheduled 5, credit 6; then event index, date, kind, JSON) (`decide.ts:101-112, 175-204`). Owner per event resolved once against the state when its first unit runs (cached `selectionState`); each later claim re-resolved for non-primary kinds (`refineUnit` `:579-591`). Each decision sees all earlier changes (`:185`). Same-kind across events: event index first, not date.
Two decisions can write one cycle: statement's `apply_statement`/closure then past-due `bal`+`clear_closure`; correction after statement; two zero loops (two statements in one email each settle earlier cycles). Later write wins per field. No merge, suppression or de-duplication of cards/effects. `zeroStatementChanges` in one decision ignores that same decision's `apply_statement`.

| Email (A unpaid / A paid $100@10-03) | Result |
|---|---|
| stmt 50 + receipt 50 | unpaid: auto, `exp 50` rem 0; paid: ask |
| stmt 0 + receipt 100 | unpaid: close, then early ask on B; paid: close + attach |
| stmt 100(B) + past due 30(A) | alert/reopen on A rem 30; B exp 100 |
| stmt 0 + past due 30 | B: `close(nothing_due)`; A: rem 30 |
| stmt 0 pd(B) + past due 30 | A: `close(sps)` then reopen/`clear` → rem 30; paid: `bal 0` then `bal 30` |
| stmt 50 + returned 100 (10-07) | unpaid: alert with no changes, `payment_failed`; paid: reopen |
| stmt 0 + returned 100 (10-07) | unpaid: close then `failed.reconcile`; paid: close → reopen `clear, bal 0` rem 100 |
| stmt 0 + returned 100 (10-04) | unpaid: the statement opens A's window, ending `pay-0`'s watch at 10-05, so the return ties to `pay-0` → P reopened; paid: `R6.several` |
| stmt 100 + 0 pd + returned | unpaid: A closed, then reconcile; paid: `bal 0`, then correct |
Tests: decideStatements, reviewCycle18 (S-70, S-71). Coverage: `decide.ts:80-204, 570-600`.

### M21 Staleness of cards (D, B) — E, D; behaviour on answer unbuilt

- Stored stamp fields on `Card`: `decisionRevision, cycleRevisions, hostFingerprints, attemptRevision?, bindingRevision?, state open|answered|stale` (`R/records.ts` Card). `CardSpec` from the engine has none; no finalizer, `act` or reader exists in `src/`. Built comparisons: only `StoreExpectation` (bill emailRevision, account generation, stamp, directory) (`S/kernel.ts runTransaction`).
- Design (REF/08_HANDOFF.md, C3a table and `act` order, ~:270-350): finalizer stamps cards written in a commit, marks open cards `stale` when stamps move; `act`: answered → `already_applied`; superseded → `stale`; stamps differ → re-decide, answer `stale`.
- Built revision raising (`S/effects.ts:93-165`, `kernel.ts:440-505`): identical writes dropped; `cycleRevision` rises for any non-managed `CycleState` change except `dueDate` (`:43,124`) — including a change that leaves owed and paid the same (e.g. `statementDate`, `expected` under a balance); `Allocation`, `PendingManualPayment` → their occurrence; `PaymentAttempt` (incl. added evidence) → occurrences of its allocations; `Decision` with result applied/held/resolved_by_user → its occurrence; **`Overlay` → bill only, no occurrence** (`:119-123`), whereas REF/08_HANDOFF's table says the user payment's occurrence; `Card`, `Observation`, `Claim` → no cycle.
- So: `end_hold` with no hold, `set_hold` (applies nothing) → no raise by themselves; `update_binding statementSeen` → bill only.

| Card about | Change that moves its stamp (design + built raises) |
|---|---|
| cycle | any CycleState field, allocation, attempt on it, money decision |
| a payment (`payment_row`) | attempt `revision` only |
| another cycle listing this one | only if that occurrence is in `occurrences`; `paymentCard` adds cycles holding the named attempts and paired entries (`decide.ts:604-640`). A statement's `earlier_open` lists only the earlier cycle |

What each answer does against a changed cycle: **unresolved** (no `act`). Settles when S6 exists.
Tests: storeSuite (raises, finalizer limits), kernel.test.

## Cross-mission observations
1. `closedAsOf` is engine-only; views cannot tell a dated from an undated closure.
2. A redacted or `skipped` closure is never lifted by a failure; a past due lifts `skipped` but not redaction.
3. A statement's positive amount writes a balance only by lifting `nothing_due` or replacing an older balance.
4. A split payment's ending lands on one cycle chosen by allocation id.
5. Statements change paid→owing without any effect.

## Unresolved and partial
| Item | Searched | Would settle it |
|---|---|---|
| M06/M21 user actions and answering cards | grep `act(`, `CardAction`, all `src/` | the app layer (not written) |
| M03/M13 reminder, view and host projections | `app/types.ts`, `ports/host.ts` | same |
| M06 credit cells; `skipped`/redacted rows of M06 | code only | a probe |
| M15 | grep by topic over specs, D-014, D-016, HANDOFF, S3 notes; not every paragraph read | full read |
| M19 `reportedFailures` supply | `E/types.ts:62-70` | S6 |

Probes were temporary Jest files in `/tmp/r247` (disposable copy; nothing in the registered roots changed). Surprises are marked in bold or "Surprise" in place.
