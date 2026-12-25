# Research report, round c17: receipts, payments and dated amounts

Revision read: `9a63d7dda8f396226254044be333b8acb185de43` (`/home/claude/ep-c12`, clean before and after). `baa5d7c` and `f91b06b` were not compared; no mission asked.

**Paths.** `owner.ts`, `decide.ts`, `relate.ts`, `combine.ts`, `state.ts`, `rules.ts`, `facts.ts`, `types.ts`, `replay.ts`, `displace.ts`, `canonical.ts`, `allocation.ts` are under `src/engine/`. `records.ts` is `src/records/`, `host.ts` is `src/ports/`, `app.ts` means `src/app/types.ts`, `kernel.ts`/`effects.ts` are `src/store/`. `RC<n>` is `src/engine/__tests__/reviewCycle<n>.test.ts`. `03:` is the spec `03-Decisions-and-scheduling.md`.

**Evidence marks.** **R** = run on a disposable copy (`/tmp/r250`) with throwaway jest probes (since removed). **S** = read from source. **T** = a test is pinned (matched by title unless stated). The whole suite passed on the copy: 35 suites, 1432 tests.

**Probe world** unless stated: monthly fixed bill, $100.00 owed; `PREV` due 09-15 settled by user entry `pay-0` $100.00 paid 09-10; `O1` due 10-15; one current auto-level binding, verified inbox mail, amounts from the binding's locator. Dates are 2026 MM-DD.

## Read this first: what is not built
| Thing | State at this revision |
|---|---|
| Card answers (`act`), card records, card staleness/expiry | Declarations only (`app.ts:20-41,182-196`). No implementation, so **no answer has a money effect in code** (S) |
| `reportedFailures` supplier, cycle views, linking (DD-27), ingest | Host/S6 obligations (`types.ts:61-69`; `combine.ts:281`) |
| `MonitoringEvent` writer | Record kind only (`records.ts:203-206`). The engine returns `Effect`s; nothing in `src` stores or delivers them (S) |
| Re-ask, missing-after-due, reminders, hold instants | Not produced. `set_hold` writes nothing (`state.ts:172-174`). `RA.*` rules exist with no caller (`rules.ts:204-209`) |
| Attempt `source` `recorded`/`assumed`/`manual`, lifecycle `withdrawn`, `mergedAt`, overlay amount/date, `closedBy:'skipped'`, `settledAmount.basis:'user'`, `closedRedacted`, `openRedacted` | Read by the engine; no producer in `src` (S) |

`context/CONTRACTS.md` has sections for toolchain, guard, C1, C2 and C3 only; it documents no engine behaviour.

## Differences between documents and code (all missions)
1. **D-016 is not in the code** (`combine.ts:150-161` never takes the minimum with the expected amount). Balance $0.00@10-07 + expected $100.00, one of two $100.00 payments returned 10-10 with the other standing: owes $100.00 (R). D-014 is in the code (`decide.ts:1014-1030`).
2. **03:21 "arrival order never decides"** does not hold for several inputs: M03, M08, M10 tables. Tests pin some as present behaviour (`RC18:2307`, `RC18:3450-3485` "X42", `:4029-4110` "X43").
3. **03:157** ("receipt tied... by amount and a date within 5 days of the payment"): a stored failed attempt is tied by the 5-day test (`owner.ts:524-526`); a reported failure by the watch period, up to 35 days (`:550-551`). Code disagrees with itself (S).

---

## M01. Order of the receipt tests

### Path (S)
1. `decide` canonicalizes, resolves each event once against the state at its first unit (`decide.ts:168-204`).
2. `candidatesOf` (`owner.ts:144-169`): binding `active|broken` (`:88,153`); biller-account suffix rules out (`:155`; `relate.ts:38-46`); bill in host read; candidates sorted.
3. `resolveCandidate` judges the **primary** claim by kind rank statement<past_due<failed/returned<cancelled<received (`:175-178,223-232`; `claimOrder.ts:4`). A receipt that is not primary is re-resolved alone later (`decide.ts:579-593`).
4. One candidate → single; several → `several` (no relation); none → none (`owner.ts:199-209`).
5. `resolveReceived` (`owner.ts:457-607`), amount = usable USD `paid` amount only (`:459`; `relate.ts:177-190`). Attempts of this bill, all cycles, sorted `(effectiveDate,id)` (`:452-455`).

| # | Test (first that returns ends it) | Reads | Exact test | Result |
|---|---|---|---|---|
| a | Number on **live** (scheduled/accepted) attempts `:510-517` | stored attempts | equal confirmation number; amount, date, currency not tested to find | 1: amount equal → `confirms_scheduled` (scheduled or `source assumed`) else `same_payment` (`:493-494`); unequal → `other_accepted`. ≥2: `other_accepted`, all named |
| b | Number on **non-live** only `:518-521` | stored attempts | same | any withdrawn → `other_accepted`; else failed relation; all numbered named |
| c | Amount tie, live `:527-536` | stored attempts | `samePaymentAsAttempt` (`relate.ts:162-175`): equal cents, no conflicting number; scheduled/assumed: date in [eff−2, eff+5 banking days]; accepted: ±5 days | exactly 1 live → `knownRelation`; a `same_payment` one can be redirected to a later open cycle → `other_accepted` (`laterCycle`, `:311-318`) |
| c' | Amount tie, withdrawn or several `:528,537-539` | attempts | withdrawn: `near` = equal cents, no conflicting number, ±5 days of `effectiveDate` | `other_accepted`; if only withdrawn fit, near ended ones join |
| d | Failures: stored ended + reported `:524-526,546-557` | ended attempts; this email's failed/returned/cancelled claims (none if signature `mismatch`); `reportedFailures` of the bill | ended attempt: `near` (date = attempt `effectiveDate`, not `endedOn`). Reported: same number (**any amount/date**), or equal `claimAmount` and not both numbered and (`watchedAt(receipt date)` or receipt 1-5 days after failure) | relation `failed_on_or_before` iff every failure date ≥ receipt date else `failed_after` (`:489-490`). Stored failed present → names **only those attempts** |
| e | User entries `:565-593` | host payments on every occurrence, as overlay-corrected (`entryNow :390-393`) | equal cents, ±5 days; no currency/number on entries | ≥2 (standing or failed) → `other_accepted` + `paymentIds`; 1 failed (`entryEnded :405-410`) → failed relation; 1 standing → later-cycle redirect else `user_payment_same` |
| f | Place and check `:597-606` | cycle state | `assignReceipt` (`:616-629`): oldest open opened cycle (several → `cycles`); else paid cycle holding the date to D+5; else oldest open, early; else latest opened | `new`; if cycle holds a non-matching entry → `user_payment_differs`; an accepted email payment → `other_accepted` (`heldPayment :419-431`) |

No paid amount: a, b and the number half of d still run; c, e are skipped. A `confirms_scheduled` result from a or c then passes `confirmChecks` (`:443-450,461-488`): the target cycle holding another payment, or not open without this attempt, turns it into `user_payment_differs`/`other_accepted`; a scheduled attempt with only reversed allocations is placed like a new payment (`:466-475`).

### Table, receipt $100.00 on 10-05 (R, all rows)
Live: `sched` 10-05, `assumed` 10-05, `accepted` 10-04, `several`=accepted+scheduled, `entry`=standing user entry 10-04. Failures: stored failed / cancelled / withdrawn attempt 10-02 (ended 10-03), reported return 10-03, failed entry 10-02.

| live \ failure | none | failed att | cancelled att | withdrawn att | reported | failed entry | several (att+reported+entry) |
|---|---|---|---|---|---|---|---|
| none | new, O1 (Auto) | failed_after, existing att | failed_after, att | other_accepted, owner O1, att-w | failed_after, owner O1, no ids | failed_after, pay-f | failed_after, att-f only |
| sched / assumed | confirms_scheduled | same | same | other_accepted [att-w, live] | confirms | confirms | confirms |
| accepted | same_payment | same | same | other_accepted [att-w, att-a] | same_payment | same_payment | same_payment |
| several live | other_accepted [a,s] | same | same | other_accepted [w,a,s] | [a,s] | [a,s] | [a,s] |
| entry | user_payment_same, pay-1 | failed_after att (entry ignored) | failed_after att | other_accepted att-w | failed_after, **no ids** (entry ignored) | other_accepted [pay-1,pay-f] | failed_after att-f |

### Numbered receipt `N1` (R)
| Holder | Result |
|---|---|
| live accepted, other amount, far date | other_accepted, that attempt |
| live same amount (far) + unnumbered scheduled fitting by amount | same_payment, numbered one |
| live scheduled, other amount | other_accepted |
| two live | other_accepted, both |
| failed, other amount, far | failed_after |
| failed (N1) + live accepted **without** a number that fits | failed_after, the N1 attempt; the amount fit is not looked at |
| failed (N1) + live accepted with N1 | same_payment, the live one |
| withdrawn | other_accepted |
| reported failure only (N1); live accepted fits | **same_payment, the live attempt** (c beats d) |
| reported failure only (N1); standing user entry fits | failed_after (d beats e) |
| reported failure only (N1), other amount and date | failed_after |
| failed attempt and reported failure both N1 | failed_after, the attempt |
| number on no record: live unnumbered fits / live numbered N2 fits | same_payment / other_accepted (`conflictingNumber`, `relate.ts:156-159`) |
| number on no record: reported without number / reported N2 | failed_after / **new (Auto)** |
| number on a host entry | impossible: host payments have no number field (`host.ts:21-26`) |

Other cases (R): accepted attempt 8 days off → `other_accepted` via f. Fitting attempts on two cycles → `other_accepted`, both, anchored on the first member with a cycle (`owner.ts:497-507`). Fitting attempt + fitting entry → the attempt wins. Fitting scheduled attempt + fitting settled entry → `other_accepted` (`confirmChecks`). Two bills' bindings → `several`, no relation, `two_bills` card (`decide.ts:798-827`).

Pins (T): `RC7:36,48`; `RC9:93`; `RC12:28,38`; `RC16:91,105,119`; `RC17:93,137-145`; `RC18:1750,1850,1874,1909`.

**Reach:** the cross product is observed for one cycle, one set of dates and verified trust; other dates and cycles are sampled. The order is derived from source.
**Coverage:** `owner.ts`, `relate.ts`, `claimOrder.ts`, `decide.ts:82-204,579-593`, `combine.ts:282-386`, probes. Git history not read.
**Surprises:** a number on a reported failure loses to an unnumbered live amount tie; a failed user entry is ignored whenever a stored failed attempt also fits.

## M02. The records a receipt is compared with

| Population | Fields (? optional) | Date meaning | Producers in `src` |
|---|---|---|---|
| `PaymentAttempt` (`records.ts:112-118`) | id, billId, revision, bindingRevision, amountCents, effectiveDate, source, lifecycle, evidenceIds; `withdrawnBy? linkedPaymentId? endedOn? confirmationNumber? scheduleId? firstShownAt? noticeSentAt?` | `effectiveDate`: scheduled date, or the receipt's date for an Auto create. A receipt upgrade does **not** change it (`state.ts:106-113`). `endedOn`: the failure claim's date; whether it was a payment or sent date is not stored | scheduled (`decide.ts:998-1005`), reported/accepted (`:889-893`), upgrade (`:863-867`), failed/cancelled (`:407-411`), reschedule (`:983-986`) |
| Cycle link: `Allocation` (`records.ts:123-126`) | attemptId, occurrence, amount; `reversedAt? suspendedAt? mergedAt?` | | state rank `allocation.ts:14-46` |
| `ReportedFailure` (`types.ts:73-78`) | billId, claim (kind, amounts, effectiveDate, dateMeaning, identifiers, `confirmationNumber?`, `scheduleId?`), observationId | claim's | none. Contract (`types.ts:61-68`): within 35 days; one owner; current sender then and now; accepted signature; no probation; tied to no payment; inbox or spam; `R6.same_email` included; trash, copy, set-aside excluded. The engine checks none of it |
| Host payment (`host.ts:21-26`) | paymentId, amountCents, paidOn, intent `settled|partial`. **No number, currency, status or link** | paidOn | host only |
| `Overlay` (`records.ts:119-122`) | paymentId; `status? amountCents? effectiveDate? failedOn?` | | `put_overlay` confirmed (`decide.ts:881-883`) or failed (`:415-431`) |

Entry "status" is derived: failed if a failed overlay (wins over any other, `combine.ts:62-72`) or a non-accepted attempt linked to it (`owner.ts:405-410`); flagged if in `openRedacted.paymentsToCheck` (`combine.ts:119`).

**One transfer or two**
| Pair | Linked by | Notes |
|---|---|---|
| accepted attempt + entry | `linkedPaymentId`, else pairing: unlinked, non-manual, equal cents, ≤5 days, entry without amount/date/failed overlay, not DD-34 excluded, greedy by date (`combine.ts:189-234`) | paired: counted once; 6 days apart: counted twice |
| scheduled/assumed attempt + entry | none for `scheduled` lifecycle (it makes no payment row, `combine.ts:311-315`) | counted once because the scheduled one is not counted. After a receipt confirms it, pairing compares the **scheduled** date with `paidOn` |
| failed/cancelled attempt + entry | `linkedPaymentId`, set when the failure resolves a pair (`decide.ts:406-411`) | entry then fails with it |
| attempt + reported failure | nothing. By contract the failure tied to no payment, but one read before the payment was recorded stays in the list beside it (R, M03) | indistinguishable: same transfer read out of order, or a retry |
| reported failure + entry | nothing | indistinguishable |
| failed attempt + scheduled attempt (retry) | nothing. A notice naming an ended payment by schedule ID/number with no live namesake **is** that payment (`owner.ts:642-649`), so a retry reusing the identifier records nothing; a new or absent identifier with another date makes a second attempt | |
| two attempts, both live, same number | none | allowed by the schema; `other_accepted` |

Must be separate (by code): two attempts with different non-empty confirmation numbers are never tied by amount (`relate.ts:168`). Nothing else is forbidden by schema or kernel.

**Reach:** fields and in-`src` producers enumerated; host and S6 producers unresolved (not in the repository).
**Coverage:** `records.ts`, `types.ts`, `host.ts`, `combine.ts`, `state.ts`, `owner.ts`, `decide.ts`.
**Surprise:** `endedOn` loses the date's meaning, yet `failedRelation` and the add-back compare it as an effect date.

## M03. Every site relating a receipt, a failure and a schedule

| Site | Decides | Test | Date limit | Sender/trust |
|---|---|---|---|---|
| `resolveReceived` d (`owner.ts:546-557`) | receipt ↔ reported failure | number, or amount | `watchedAt` or 1-5 days after | this email's corrections unless `mismatch` |
| same, b and stored d | receipt ↔ ended attempt | number; or `near` | ±5 days of the attempt date | none |
| `namesReceived` (`:361-369`) | failure ↔ receipt of same email | numbers decide if both; else amount | `watchedAt` (receipt ≤ failure ≤ watch end) | later end only if both `acted` |
| `resolveCorrection` (`:696-781`) | failure ↔ attempt/entry/same email | number or schedule ID; else amount (`claimAmount`), number not conflicting | went-out: paid ≤ date ≤ watch end; never-out: −35..+35 (return: not after its date) | earlier sender: own payments, within watch |
| `watchedAt`/`correctionEndFor` (`:399-402`, `relate.ts:150-153`) | watch end | later end only for failed/returned dated by payment | ≤35 days | |
| `actedOn` (`owner.ts:125-141`) | whether the later end applies | exactly one receipt + one correction in the email | | verified inbox; non-receipt not probation (`decide.ts:228-231`) |
| `namesScheduled` (`owner.ts:345-353`) | failure ↔ schedule claim | schedule ID; else number; else amount **and same date** | exact date | |
| `resolveScheduled` (`:631-687`) | notice ↔ known payment | ID/number; or amount with exact date (scheduled) or ±5 (accepted, entry) | | `noticeSentAt` order |
| `scheduledFacts.current` (`decide.ts:361-365`) | notice already cancelled | `namesScheduled` over this email and `reportedFailures` | | any |
| `resolveReceived` a/c + `samePaymentAsAttempt` | receipt completes a schedule | number; or amount in [−2, +5 banking days] | | none; Auto needs `autoEvidence` (`rules.ts:40-49`) |
| `confirmChecks`/`heldPayment` (`owner.ts:419-450`) | receipt beside another payment | entry: amount ±5; any accepted email payment | | |
| `replay.ts:54-58` | no rule of its own | re-runs `ownerInputOf`/`resolveEvent` on the stored state | | stored verdict |
| `emailHeldByBilltap` (`combine.ts:203-233`) | entry ↔ attempt | amount ±5 | | |

Disagreements (S): failed attempt vs reported failure (difference 3 above); `namesScheduled` needs the same date where `samePaymentAsAttempt` allows −2..+5; `namesReceived` lets a number mismatch veto but `reportedFailuresOf` only blocks the amount route when both are numbered.

### Six orders (R)
S = schedule notice $100.00 for 10-05; F = return $100.00 dated 10-03; R = receipt $100.00 dated 10-05. "Stored" = an accepted `att-P` $100.00 10-01 is on O1. "Reported" = F's payment is unknown; after F is decided the probe appended it to `reportedFailures` by the contract above (**simulated supplier**).
Short names: hold=`R8.pending`, ev=`R8.same_payment`, conf=`R9.same_payment` (Auto), RAR=`receipt_after_return` card, which=`R6.failed.reconcile` card, reopen=`R6.failed.reopen`, alert=`R6.open.alert`, new=`R9.auto`.

**Reported variant**
| order | no numbers | R# = F# |
|---|---|---|
| SFR | hold, alert, conf → paid $0 owing | same |
| SRF | hold, conf, **which** → $0 owing, attempt accepted | hold, conf, **reopen** → $100 owing, failed |
| FSR | alert, hold, conf → $0 owing | same (conf although F has R's number) |
| FRS | alert, **RAR**, hold → scheduled attempt, $100 owing | same |
| RSF | new, ev, **which** → $0 owing | new, ev, **reopen** → $100 |
| RFS | new, **which**, ev → $0 owing | new, **reopen**, hold → failed + new scheduled, $100 |
| one email | alert, RAR, hold → $100 | `R6.same_email`, RAR, hold → $100 |

**Stored variant** (att-P is R's candidate too)
| order | no numbers | R# = F# = att-P's |
|---|---|---|
| SFR | ev, reopen, RAR | same |
| SRF | ev, conf(att-P), reopen | same |
| FSR | reopen, hold, **conf** → new payment paid, $0 | reopen, hold, **RAR** → $100 |
| FRS | reopen, RAR, hold | same |
| RSF | conf(att-P), ev, reopen | same |
| RFS | conf(att-P), reopen, hold | same |
| one email | reopen, RAR, hold | same |

All stored orders except FSR-no-numbers end $100 owing with att-P failed. In SRF/RSF/RFS the receipt was absorbed as evidence of att-P, the payment then returned.
Questions asked: RAR, which, as shown; `payment_reopened`/`payment_failed` events with reopen/alert.

**Reach:** sites enumerated by symbol search over `src/engine`; orders observed for these dates only.
**Coverage:** `owner.ts`, `relate.ts`, `decide.ts`, `rules.ts`, `replay.ts`, `combine.ts`, probes.

## M04. From relation to card to answer

### Rule by relation and trust (R over `firstMatch`; owner one, label source, amount equal, history)
`dup_header` → `R3` ignore for all. U = `verified_unaccepted`, `unverified`, `key_unavailable` (identical).

| relation | accepted | U | mismatch | card when asked (`decide.ts:917-971`) |
|---|---|---|---|---|
| new | R9.auto (create, allocate, payment_row undo/remove) | R9.ask | ask | `ask`/`partial`/`card_below_balance`/`early_payment` |
| same_payment | R9.same_payment: attach evidence | ignore `R9.unverified_evidence` | ask | `another_payment_email` |
| confirms_scheduled | same + upgrade to accepted (allocate if `places`, maybe settle a variable bill, end hold) | ignore | ask | `another_payment_email` |
| user_payment_same | R9.user_payment: overlay confirmed | ignore | ask | `another_payment_email` (names the entry) |
| user_payment_differs | R9.ask | ignore | ask | `receipt_differs` |
| other_accepted | R9.ask | ask | ask | `another_payment_email` |
| failed_on_or_before | ignore `R9.kept_as_evidence` (no changes) | ignore | ask | `receipt_after_return`, reason `receipt_of_returned_payment` |
| failed_after | R9.ask | ask | ask | `receipt_after_return` |

Owner `early` or `several` → ask (failed_on_or_before still ignored). `demoted` or below-amount: `same_payment` still Auto; below: `user_payment_same` still Auto. Probation is not an input to receipt rules (`rules.ts:173-202`); it only feeds `actedOn`. `cycles` set → `two_cycles` replaces the relation card (`decide.ts:917-925`); two bills → `two_bills`. Ask/ignore paths write no changes and no effects.

`receipt_after_return` forms: actions `record|reject`, priority medium, `verified` = trust accepted, amount = paid, paidOn = receipt date; `attempts` = the failed attempts (possibly `[]` for reported or entry), `payments` = one failed entry (`decide.ts:909-911,938-944`). Wording inputs: only the reason code, empty params.

Card assembly `paymentCard` (`decide.ts:625-657`): adds each named attempt's last-held cycle, live-allocation cycles, linked/paired entry, and every cycle holding a named entry; so `occurrences` can include cycles other than the owner's. List is sorted, `attempts` keep the order given.

### Reads of the named ids (S)
| Site | Read | Assumes |
|---|---|---|
| `decide.ts:348,353` | `attemptIds[0]` when `confirms_scheduled` | first is the confirmed one (true: `confirmChecks` puts it first but then changes the relation) |
| `:435-437` | `[0]`, else `paymentId` | only when link `one` |
| `:512-516` | same | same |
| `:715-716` | `[0]` attach | `R8.same_payment`, `R6.already_ended` |
| `:858-874` | `[0]`, attach/upgrade/`withoutPayment` | one live attempt |
| `:880-883` | `paymentId` | one standing entry |
| `:739-748` | all ids/payments; else all accepted on cycle | |
| `:909-946` | all | |
| `:303` | any id/payment (credit) | |
| `owner.ts:497-503` | first member with a cycle anchors the card; one ended member → `existing_attempt` | order `(effectiveDate,id)` |
| `owner.ts:576-578` | first tied entry anchors | order `(dueDate, paidOn, id)` |

So several attempts in mixed states never reach an Auto consumer: groups are `other_accepted` or `failed_*`, which only ask or ignore (derived from `rules.ts:169-202`).

### Money effect of each option
**Not built.** No code implements any `CardAction`. Specified only (`07-BillTap-App-Integration.md:255-280`): `record`/`reject` (ask, early, after-return); `same_payment`/`separate_payment`; `update_entry`/`separate_payment`/`reject`; `pick`/`reject`; `record_partial`/`whole_bill`/`paid_minimum`. The spec table gives no per-named-payment effect when a card names several.

Pins (T): `decideOutcomes.test.ts:728` (after-return card), `RC1:105`, `RC16:91-119`, `RC17:137-145`, `RC18:1909`.
**Reach:** relations and trusts enumerated against the rules; other fact dimensions sampled.
**Coverage:** `rules.ts`, `facts.ts`, `decide.ts`, `app.ts`, spec 07.
**Surprise:** a `mismatch` receipt asks even where a verified one would be silent.

## M05. A scheduled or assumed payment until settled

While unconfirmed: not counted; live scheduled allocations give `scheduled {amount, on=latest date}` and lower only `notYetScheduledCents` (`combine.ts:311-315,171,178`); remaining and settled unchanged. `pending` also emits `set_hold` (no stored effect) and a silent `payment_scheduled`. No follow-up question exists. **Nothing reads the date passing** (`now` is only used for reversal/suspension stamps in decisions; `displace` uses `today` for cycle due dates). An `assumed` attempt has lifecycle accepted, so it **is** counted; nothing produces one.

| Operation (entry `decide` unless said) | Precondition | Writes | After a demoted-binding receipt left a `another_payment_email` question (R; before: $100 owing, scheduled) |
|---|---|---|---|
| receipt | amount in −2..+5bd, Auto evidence | upgrade to accepted, evidence | the same receipt again or a second one (10-06): asks again, no change |
| failed 10-07 | tied | `failed`, reverse allocation, end hold | alert, $100 owing |
| cancelled 10-04 | tied | `cancelled`, reverse | alert, $100 owing |
| new notice, other amount/date, same id | not older | reschedule, reallocate (`decide.ts:981-996`) | not run (S) |
| statement $100 | | expected, statementDate | $100 owing, still scheduled |
| statement $0.00 | qualifying, nothing owed as of date | closure nothing_due | **closed, settled; attempt stays `scheduled`** |
| past due $100@10-18 | | balance $100 | $100 owing, `payment_failed` event, attempt stays scheduled |
| user entry $100 (host) | | none in engine | settled, counted `pay-1`; attempt stays scheduled and unlinked |
| …then receipt | | | asks, nothing counted twice |
| …then failed 10-07 | | | `which_payment_failed` {att-s, pay-1}; nothing changes |
| …then cancelled 10-04 | | | attempt cancelled, `payment_corrected`, still settled by entry |
| answer (same/separate/record/reject) | | **no code** | cannot be established |
| displacement (`displace.ts`) | cycle vanished | suspend or move | not run (S) |

Double count / not at all (S): while unanswered the money is counted zero times unless the user enters it (then once). After confirmation, an entry dated more than 5 days from the **scheduled** date does not pair and both count; a receipt may confirm up to 5 banking days after the scheduled date, which can exceed 5 calendar days. What a `separate_payment` answer would write is unbuilt.

Pins (T): `decideCombined.test.ts:168,203`; `RC9:45-60`; `RC14:57-84`.
**Reach:** engine operations enumerated by `Change` kinds (`types.ts:111-212`); answers, S4/S6 unresolved.
**Coverage:** `decide.ts`, `state.ts`, `combine.ts`, `displace.ts`, probes.

## M06. A receipt's decision and question

| State | Trigger | What happens |
|---|---|---|
| first decided | `decide` | proposal with `inputs` = facts + snapshot of pre-unit state and, if different, the selection state (`decide.ts:1148-1176`) |
| stored | S6 (unbuilt) | `Decision` (`records.ts:135-152`), `Card` with `decisionId, decisionRevision, cycleRevisions, hostFingerprints, attemptRevision?` (**one** number), `bindingRevision?` (`:153-158`) |
| later state change | store commit | revisions raised (`effects.ts:74-160`); an attempt raises its own cycles. The finalizer may mark an open card `stale` (`kernel.ts:317-329`); **no rule decides when** |
| question shown / answered / expired | | no code, no expiry field |
| stale | specified: token stale when decision, cycle or sender moved (`app.ts:63`; 07:252) | |
| same email again | `decide` | engine keeps no memory: same state → same proposal (R). Store: same decision ids and digests → `already_applied`; a different digest → `email_changed` (`kernel.ts:199-209`). `copyOf` → `R1.copy` |
| replayed | `replay` | owner from `selectionState ?? state`, evaluation on `state` (`replay.ts:53-58`); later changes are invisible to it |

"Same question": no identity rule in code; spec 03:231 says one current actionable decision per claim.

Re-deciding one receipt whose question named [att-a, att-s] (R): att-s failed or deleted → **Auto** same_payment on att-a; att-a failed → Auto confirm of att-s; att-a moved to the previous cycle → same question, anchor changes. So a later re-decision can turn a question into an automatic action. Nothing in `src` triggers re-decision.

Order within one event: kind rank, event index, claim date, kind, canonical JSON (`decide.ts:101-111`); several-cycle owners give one `:owner` unit (`:83-89`). `contextOf` keeps both state populations and the email's other related events. `unitsOf` on replay must match `eventKey` and `claimKind` exactly once.
Replay refusals (throws): version ≠ 2, malformed evidence, not exactly one matching unit (`replay.ts:33-57`). It returns outcome, rule, facts and compares nothing; `decodeDecisionInputs` checks facts domains and array shapes only, not record contents (`:68-87`).
Replay equality for the several-attempt case: full proposal equal (R). Pins (T): `fixturesA.ts:303-321` (every `run()` replayed and order-permuted); `RC18:570,604,1222,1251,1874`.
**Reach:** engine and store observed/derived; question lifecycle unresolved (unbuilt).
**Coverage:** `decide.ts`, `replay.ts`, `canonical.ts`, `records.ts`, `effects.ts`, `kernel.ts:180-520`.

## M07. From dated amounts to remaining, basis, settled

### Steps
1. `cycleFacts` (`combine.ts:282-386`): email rows from allocations not suspended; scheduled → `scheduled` only; withdrawn listed apart; rows only for attempts whose `source` ≠ `scheduled` (`:316`), so a failed never-gone-out schedule has **no row and no add-back**. Accepted: live allocations (merged only if linked). Ended: one row, last-held cycle. `expected` = `settledAmount` else `cs.expected` (`:353-360`). `balanceAsOf` = stored assertion only (`:361-363`). `closed` = redacted else `closedBy` (`:364-365`).
2. `combineFacts` (`:97-182`): entries with overlay amount/date; failed if overlay or ended linked pair; flagged from `toCheck`. Counted = non-failed, non-flagged entries + accepted email rows not held by an entry.
3. closed → 0, `settled`, basis `closed`, owed 0; totals 0 only for `details_removed` (`:141-146`).
4. balance → `max(0, balance + addBack − Σ counted with paidOn > asOf)` (`:150-161`). addBack: failed entries (corrected) and unlinked non-accepted email rows with `paidOn ≤ asOf` and `endedOn/failedOn > asOf`. Missing end date → no add-back.
5. else expected → `max(0, expected − Σ all counted)`; dates ignored (`:162-165`).
6. else `billtap` (`:236-266`): reconciled: `min(owed, hostRemaining + uncounted/reduced originals)`; else 0 if a `settled`-intent entry still settles (voided by an earlier-or-same-date failed, reduced, withdrawn or unplaced item, using **original** dates), else `max(0, owed − counted entries)`; minus counted email, floored.
7. `owedCents` = expected ?? host owed, **not** the balance. `settled` = remaining 0 and no flagged. `notYetScheduled` = max(0, remaining − scheduled). No rounding (integer cents).

### Table (R; arithmetic by the code, not spec figures). Owed $100; balance date 10-05
| Case | remaining / basis |
|---|---|
| nothing | 100 billtap |
| expected 80, paid 30 | 50 expected |
| balance 0 (with or without expected 80) | 0 balance, settled |
| balance 50, paid 30 on 10-04 / 10-05 / 10-06 | 50 / 50 / 20 |
| balance 50, paid 90 on 10-06 | 0 |
| balance 50, failed 30 paid 10-04 or 10-05, ended 10-06 | 80 |
| same, ended 10-05, 10-02, or no end date | 50 |
| paid 10-06 then failed | 50 |
| balance 0 + failed 30 (before→after) | 30 |
| closed nothing_due with balance 50 | 0 closed |
| unpaired entry 30 + email 30 (6 days), expected 100 | 40 |
| paired (5 days) | 70 |
| balance 50, paired: entry 10-04 / email 10-06 | 50 (entry's date rules) |
| balance 50, paired: entry 10-06 / email 10-04 | 20 |
| billtap, `settled` entry 30 | 0 |
| billtap, partial entry 30 + email 20 | 50 |
| flagged entry 30, expected 30 | 30, not settled |

Varying bill: arithmetic is identical; `amount.kind` is not read by `combineFacts` (`matchAmount` and settlement read it, `relate.ts:251-261`, `decide.ts:842-851`).
**Spec figures** (05 CYC-41, pinned `combined.test.ts:38-171`): owed after steps $0, $20, $10, $10, $0; a return dated Oct 28 is in the balance; Nov 4 adds $50; no readable date → Reconcile.
**Stored-balance dependence:** steps 4's `addBack` and `after` take only an amount and a date. That it is the stored one matters for `balanceAsOf()`, `balanceRestsOn`, `statementBacked`, `variableSettlement`, `dateKnown` and `unclose` (`decide.ts:449-500,763-769,844`; `relate.ts:249-250`).
Pins (T): `combined.test.ts` S-40…S-68.
**Reach:** branches enumerated; table observed.
**Coverage:** `combine.ts`, `allocation.ts`, `combined.test.ts` titles, spec 05.
**Surprise:** an add-back has no ceiling: balance $100@10-07 (payment 10-05 already before it) + return 10-10 → **$200** owing (R, M11).

## M08. Dated amounts for one cycle

### Writers (engine; `state.ts` applies)
| Value | Writer and precondition |
|---|---|
| `statementDate` | `apply_statement`, claim dated `statement|sent`, unless older than stored (`decide.ts:1042-1058`). Set even when no amount |
| `expected {amount,basis}` (**no date of its own**) | qualifying (locator or auto template), agrees, certain, fresh if template, not older than `balanceRestsOn` (`:1035-1056`); deletes `settledAmount` (`state.ts:147-150`) |
| `minimumDue` | only with expected, qualifying |
| `balanceAssertion` | statement >0: only if lifting `nothing_due` or replacing an **older** assertion (`:1066-1072`); $0: M11/zero path (`:1016-1030`); past due reopen/alert with statement date (`:1123`); `unclose` of a statement closure (`:761-771`); settled earlier cycle retaining a zero (`:1098`) |
| closure | `set_closure` nothing_due / settled_per_statement with `asOf?` (`:1019-1029,1111`) |
| clear closure | positive statement over nothing_due; reopen rules |
| `settledAmount` | Auto on varying bill, `assumed_from_range` (`:842-852`); `user` basis: no producer |
| user's amount of an entry | overlay fields: no producer |

Own vs later statement: by due date only: first occurrence due on/after the claim date (`owner.ts:250-257`). A past due concerns the latest occurrence due **before** its date (`:271-275`). Hence, without a due-date change, a past due for a cycle is always dated after that cycle's own statements; "older than / same date as an own statement" cannot occur (derived).
Meanings read: `statement_balance`, `due`, `minimum_due` (preference by card target, `relate.ts:208-214`), `past_due`. `balance` sets nothing. A revised bill, a repeat and a remaining-only bill all arrive as `due`/`statement_balance`: nothing separates them except equal date **and** amount against a stored assertion/closure (`sameFigure`, `decide.ts:1064`). Past due is separated by claim kind/meaning.
Not kept: amount of an older or non-qualifying statement; a non-contradicting past due (`R6.not_contradicted` writes nothing); any past due with no statement date; dates of the expected and minimum.

### Orders (R). A=09-25, B=10-01, C=10-05; all six permutations for three
| Inputs | Final (owing; stored) | Order matters |
|---|---|---|
| rising 80→100 | 100, exp 100 | no |
| falling 100→80 | 80 | no |
| equal | 100 | no |
| A=0, B=100 | A then B: 100 **balance 100@10-01**, exp 100. B then A: 100 expected, no balance | stored basis yes |
| A=100, B=0 | closed nothing_due@10-01, exp 0 | no |
| A=80, B no amount | A,B: 80 (stmt 10-01). **B,A: 100 billtap, the 80 is lost** | yes |
| A no amount, B=80 | 80 | no |
| same date 80 / 100 | the later read wins | **yes** |
| same date 0 / 100 | 0 then 100: 100 balance; 100 then 0: closed | **yes** |
| undated (due only) 100 + A=80 | 80 | no |
| undated 0 + A=80 | 80; undated-first also leaves balance 80@09-25 | stored yes |
| one read twice | unchanged | no |
| three rising / falling | 100 / 80 | no |
| 80, 0, 100 (by date) | 100; orders with 0 read before 100 store balance 100@10-05 | stored yes |
| 0, 80, 100 | 100; A read before B and C stores a balance | stored yes |
| user settled 70 (simulated change) with 80→100 | user after B: **70**; user before B: 100 (B deletes it) | **yes**, by read order not date |
| past due 30@10-18 + A=80 | 30 balance@10-18 either order; exp 80 kept only if A first (stale after) | stored yes |
| past due 0@10-18 + A=80 | 80; the zero is not stored | no |
| past due 30@10-18 + A=0 | 30 either order | stored yes |
| past due 30@10-18, 50@10-25 | 50@10-25 | no |
| past due 30 and 50, same date | later read wins | **yes** |
| past due dated only by due date + A=80 | 80 | no |
| "own" dated 10-18 (after due) | goes to the next cycle | |

Pins (T): `RC10:59-67`, `RC11:30`, `RC13:48,62`, `RC14:42`, `RC12:76`, `RC18:2064-2153,2264-2307`, `decideStatements.test.ts:26-320`.
**Reach:** writers enumerated; orders observed for one bill shape (`statementSeen`, fixed, no payments). Orders with payments: M10, M11.
**Coverage:** `decide.ts:440-500,1014-1135`, `state.ts`, `owner.ts:246-275`, probes.

## M09. Readers of what a cycle owes

| Reader (`path:line`) | Uses | Behaviour | Ends at |
|---|---|---|---|
| `combineCycle` (`combine.ts:269`) | all | boxes `CombinedCycle` | host contract (no caller in `src`) |
| `isOpen` (`relate.ts:73-77`) | host state, settled | canceled or settled → not open | placement, confirm checks, early |
| `windowOpens` (`:80-96`) | stored statementDate; previous cycle settled **and** has counted payments | opening | placement, watch ends |
| `matchAmount`/`holdMoney` (`:239-290`) | stored `expected||settledAmount||balanceAssertion`, or fixed/unset → `remaining` | remaining>0 and equal → equal; less → below; else above (remaining 0 → above). Varying without record: range, remaining ignored | rule, card kind, hold |
| `receiptCycle/holdsPayment` (`owner.ts:283-294`) | host state, payment rows | closure without payment holds none | placement |
| `isClosed` (`decide.ts:501-505`) | `closedBy` or settled | open/closed | R6 rules |
| coverage (`:517-518`) | settled after changes | covered/uncovered | reopen/correct |
| `balanceAsOf`, `balanceRestsOn`, `olderThanBalance` (`:453-483`) | stored assertion, statement-closure asOf, (own statementDate) | staleness, dateKnown | writes, Reconcile |
| `variableSettlement` (`:842-852`) | records; matched remaining | settle or not | change |
| `zeroStatementChanges` (`:1023-1024`) | `remainingCents === 0` hypothetically | close vs assert zero | changes |
| earlier-cycle loop (`:1087-1113`) | settled, counted, closedBy, redacted flags, rests-on | settle/ask | changes, card |
| `askCard` (`:954`) | stored minimumDue | card_below_balance | card |
| `unclose` (`:761-771`) | closedBy, closedAsOf, assertion date | clear + zero balance | changes |
| `holdsEmailState` (`displace.ts:45-49`) | stored fields | move/displace | moves, cards |
| store kernel (`kernel.ts:478-483`) | **`closedBy === undefined` only** | which cycles get revision bumps | revisions |
| `EmailCycleView` (`app.ts:67-103`) | expected, balanceAsOf, closed | contract | host |

No reader branches on `basis`; no switch over it. `owedCents` and `notYetScheduledCents` have no engine consumer (grep). "Did the biller give a balance" is tested four ways: stored assertion (`matchAmount`, `variableSettlement`, combine); assertion or statement closure (`balanceAsOf()`); that or own statement date (`balanceRestsOn`).
Disagreeing pairs (S): a $0.00-statement closure without assertion is a balance to `balanceAsOf()` but not to `matchAmount`; a payment-settled cycle without `closedBy` is closed to `isClosed` and open to the kernel; a host-canceled cycle is not open to `isOpen` but `isClosed` can say open.
Combinations: remaining above expected − counted happens (balance basis); remaining 0 unsettled happens (flagged); closed with remaining >0 cannot be produced by `combineFacts`, though the `CombinedCycle` type allows it; `closedBy skipped`, `details_removed`, flagged have no producer.
Pins (T): `matching.test.ts:172-281`, `combined.test.ts:931-1007`, `RC18:2290-2296`.
**Reach:** enumerated by grep of the fields over `src` non-test.
**Coverage:** `engine`, `app`, `store`, `core`, `ports`.

## M10. Failures dated by when sent

`dateMeaning` arrives on the input claim (extraction is not in this repository); `effectiveDate` is compared as given, and `observation.sentAt` is never substituted (grep: `sentAt` only orders schedule notices).

| Comparison | sent-dated | payment-dated | equality / absent |
|---|---|---|---|
| with attempt/entry date (tie) | paid ≤ date ≤ **ordinary** watch end (`relate.ts:150-153`) | may use the later correction end | inclusive |
| never-gone-out | −35..+35; return not after its date | same | |
| cycle balance / statement-closure date (`decide.ts:521-522`) | date > asOf → `dateKnown=false` → Reconcile | not compared here | equal = on or before; no asOf → known |
| undated statement closure (`:496-499,523`) | Reconcile | Reconcile | |
| add-back `endedOn > asOf` (`combine.ts:157`) | sent date stored as `endedOn` | same | equal: none |
| own `statementDate` | **not compared** (only moves the window/watch end) | same | |
| `failedRelation` for later receipts (`owner.ts:489`) | receipt ≤ sent date → on_or_before | same | |

### Outcomes (R): one $100.00 payment 10-05 on O1, return 10-10
| Cycle holds | sent | payment (for contrast) |
|---|---|---|
| nothing | reopen, 100 | reopen, 100 |
| balance 0@10-08 | **Reconcile**, 0, unchanged | reopen, 100 |
| balance 40@10-08 | **Reconcile**, 40 | alert, 140 |
| balance 0@10-10 or 10-12 | correct, 0 | correct, 0 |
| balance 40@10-10 or 10-12 | alert, 40 | same |
| own statement only @10-01 or 10-08 (expected 100) | reopen, 100 | same |
| own statement only @10-12 | `R6.several` which-payment {att-a, pay-0}, 0: the later opening extends `pay-0`'s watch to 10-10 | same |
| statement closure asOf 10-08 | **Reconcile**, 0 | reopen, 100 (balance 0@10-08) |
| statement closure asOf 10-12 | correct, 0, stays closed | same |
| undated statement closure | Reconcile | Reconcile |
| skipped | correct, 0 | same |

Balance dated before the payment (e.g. 10-01): sent → Reconcile (derived).

Read order (R, sent return 10-10, nothing stored before):
| Other email | read first | read after |
|---|---|---|
| statement 100@10-01 or 10-08 | reopen, 100 | same |
| statement 0@10-08 | **Reconcile, closed 0** | reopen; then 100 (balance 0@10-08 adds back) |
| statement 0@10-12 | which-payment, closed 0, att-a stays accepted | reopen, then closed 0, att-a failed |
| statement 100@10-12 | which-payment, 0 settled | reopen, 100 |
| past due 40 or 100 @10-18 | past-due reopen then alert: 40 / 100 | reopen then alert: same figures |

What a sent date can establish: code treats it as an upper bound for "on or before" (≤ balance date) and as unknown after. `03:161` says the same: sent on or before the statement counts as before; later → Reconcile. It also becomes `endedOn`, though the spec says `endedOn` keeps "the return's date".
Pins (T): `RC7:74-95`, `RC16:62-86`, `RC17:48-58`, `RC18:2307` (order dependence pinned), `RC18:3453`.
**Reach:** observed for these dates. **Coverage:** `decide.ts:440-530`, `combine.ts`, `owner.ts:389-403,696-781`, `relate.ts:108-153`, spec 03.

## M11. Paid, still owing, or contradicted

Order (`rules.ts:51-171`): R1 mail, R2 spam, R3 dup header, R4, **R5 review** (untrusted or probation), R6: no_owner, several→reconcile, same_email, already_ended, **date_unknown**, failed.reopen (closed∧uncovered), failed.correct (closed∧covered), failed.reconcile (none∧closed), past_due.date_unknown, past_due.reopen (closed∧contradicts), cancelled.*, **open.alert**, not_contradicted; R7 statement; R8; R9.
"closed" reads state **before** (`decide.ts:509`); coverage reads **after** the linked changes and statement-closure-as-balance (`:517-518`). Past due `contradicts` = amount > Σ counted with `paidOn >` statement date, before changes, no add-back; stale → false (`:540-556`).

| Operation | Changes | Card | Event/priority | Hold |
|---|---|---|---|---|
| failed/returned reopen | fail, reverse, overlay if paired, unclose | none | `payment_reopened` high | end |
| correct | fail, reverse | none | `payment_corrected` medium | end |
| alert | fail, reverse (nothing if link `none`) | none | `payment_failed` high | end |
| reconcile | none | which_payment_failed | `payment_needs_review` medium | |
| review | none | failure_unverified | `payment_needs_review` medium | |
| past due reopen (`R6.past_due.reopen`) | balance, clear closure | past_due_after_payments (`didnt_go_through`,`will_pay`) high | `payment_reopened` high | end |
| past due alert (open) | balance | none | `payment_failed` high | end |
| not_contradicted / already_ended | nothing / evidence | none | none | |
| statement | expected, balance, closure | earlier_open only | **none** | end on closure |
| receipt Auto | payment | payment_row | `payment_confirmed` silent | end |
| answers | unbuilt | | | |

Changes of "owing" with **no event and no card** (S, several seen R): a statement raising expected above what was paid (settled→owing); lifting nothing_due; closing by $0.00 (owing→settled); `move_cycle_state`. Reconcile/review change nothing.
`payment_reopened` final consumer: the `Effect`; nothing stores or delivers it. Contract: `EmailMonitoringEvent` (`app.ts:131-139`).

### Failure of one of two payments (R): payment A $100 10-05, return dated by payment 10-10; other B
| Cycle holds | B covers all ($100) | part ($40) | none |
|---|---|---|---|
| nothing / expected 100 | correct, 0 | reopen, 60 | reopen, 100 |
| balance 100@10-01 | correct, 0 | reopen, 60 | reopen, 100 |
| balance 100@10-07 (A before, B 10-06 before) | alert, 100→**200** | same | same |
| balance 0@10-07 (± expected 100) | **reopen, 100** | reopen, 100 | reopen, 100 |

Under a balance dated after both, B does not reduce the add-back (it is already inside the balance). The second-to-last row had B=$100/$40 before the balance date.
Pins (T): `decideCorrections.test.ts:51,155`; `decideStatements.test.ts:257-320`; `decideCombined.test.ts:95`; `RC3:103`; `outcomeTable.test.ts`.
**Reach:** rules enumerated; the two-payment table observed. **Coverage:** `rules.ts`, `decide.ts`, `state.ts`, spec 03.

## M12. Moves, joins and replay

| Step | Trigger | State |
|---|---|---|
| absent | | readers use host only; `cycleRevision` 0 |
| created | any cycle change (`cycleStateOrNew`, `state.ts:34-47`); `end_hold` only if a hold exists | `closedRedacted:false`, revisions 0 |
| updated | M08 writers | |
| moved | `displace` with a successor by `replaces`, cycle due ≥ today and inside the watch window (`displace.ts:57-80`) | reallocate every allocation (marks kept) + `move_cycle_state` |
| displaced, no successor | holds email state or live allocation | pickers per payment, `suspend_allocation`, `end_hold`, `displacedAt`; values stay, count nowhere |
| removed | kernel only when nothing names it (`kernel.ts:427`); revision floor kept (`:457-475`). Data controls unbuilt | |

`holdsEmailState` (`displace.ts:45-49`): live allocation, statementDate, minimumDue, expected, settledAmount, balanceAssertion, closedBy, hold fields. Not: closedAsOf, redaction fields, displacedAt. A key with only ended allocations moves only if there is a successor.

### Join rule (`state.ts:186-200`)
Per field in `MOVED_FIELDS` (`:28-31`): **source wins if defined; else target keeps.** No date comparison, no equal/missing-date ranking. (R):
| Case | Result on target |
|---|---|
| source older (09-25) vs target newer (10-01), all fields | **source's older values replace the newer** (statementDate, expected, minimum, balance, closure) |
| source `skipped` (no asOf), target nothing_due@10-01 | `skipped` with asOf 10-01 |
| source undated settled_per_statement, target nothing_due@10-01 | settled_per_statement **dated 10-01** (date borrowed) |
| source expected, target settledAmount | both kept; settled wins in arithmetic |
| source empty, target `closedRedacted:true` | **false** (source's boolean is always defined); target's openRedacted, displacedAt stay |
Source is left with `closedRedacted:false`, `displacedAt`, and its hold/plan bookkeeping.

So the newest (and earliest) dated amount can change on a move: the newer target one is overwritten.

Canonical (`canonical.ts:22-26,110-121`): cycles by occurrence; `paymentsToCheck` sorted, not de-duplicated; `evidenceIds` order kept; optional fields stay absent (never defaulted). Absent vs empty `openRedacted.paymentsToCheck`: same arithmetic (`combine.ts:350`); `openRedacted` present blocks retaining a zero (`decide.ts:1096`).
Decoder: record codec refuses unknown fields (`records.ts:184-202`); `decodeDecisionInputs` does not check cycle contents.
Direct vs replay: decisions replay from a snapshot (equal, R M06/T). Displacement proposals carry **no inputs** (`displace.ts:32`), so a move is not replayable; replaying an earlier decision uses the pre-move snapshot.
Shapes shown to exist: only test fixtures and `src/testing/storeSuite.ts`; `context/MODULE.md` states no saved records outside tests (DF-01). Everything else is producible only.
Pins (T): `displace.test.ts:82-296`; `RC13:77`; `RC18:111,144,211,216,2747`.
**Reach:** join rule derived over all fields; five cases observed. **Coverage:** `state.ts`, `displace.ts`, `canonical.ts`, `kernel.ts`, `records.ts`, `replay.ts`.

## Cross-mission notes
- Four dated values drive outcomes with different rankers: `statementDate`, assertion date, closure `asOf`, attempt `endedOn`; `expected` has none.
- `pay-0` (the previous cycle's entry) enters corrections when a later own statement date stretches its watch (M10).

## Partial or cold
None trail-cold. Unresolved only because unbuilt: answer effects (M04, M05, M06), card staleness/expiry (M06), `reportedFailures`/linking supply (M02, M03), event delivery (M11). Each settles when the S6 code exists; until then only spec 07 and `types.ts`/`app.ts` contracts apply.
