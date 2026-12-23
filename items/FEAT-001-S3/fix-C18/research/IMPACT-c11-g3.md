# Research report: group 3 (M09–M12)

Source read: `/home/claude/ep-src` at `baa5d7c9a2d40520cb320217923307745d285579` (clean, untouched). Paths below are relative to it. No web access used.

## How to read this

- **observed (probe)**: a print-only jest script called `decide` / `combinedOf` on a state I supplied, in a disposable copy (`/tmp/r179/src/probe/{m09,m10,m11,m12}.test.ts`). It shows what the engine does with that state. It does not show that the state can arise.
- **derived**: read from source. **enumerated**: a finite set examined in full. **unresolved**: open.
- Probe defaults: one monthly fixed bill; cycles SEP (due 2026-09-15) and OCT (due 2026-10-15); amount 10000 cents; verified sender. `a1`, `a2` are email payment attempts; `p1`, `p2` are the user's own host entries.

## Boundary that applies to every mission

The engine is the last built consumer. `decide` returns proposals (`changes`, `effects`, `cards`); `combineCycle` / `combinedOf` return the money figures. Nothing under `src/` outside `engine/` imports the engine. `EmailPaymentsCore` (`act`, `cycleViews`, …) is a type declaration only (`src/app/types.ts:183-196`). There is no code that renders a card, raises a notification, answers a card action, maps `Change`s to store records, or calls the host port. "Shown" below means the returned `CardSpec`, monitoring `Effect` or `CombinedCycle`.

## State shapes: which the built code can produce

| Shape | Producible by the engine? | How / why not |
|---|---|---|
| S1 | yes | auto receipt creates attempt and allocation (`src/engine/decide.ts:873-877`) |
| S2, S3 | yes | a correction sets the status and `endedOn`, and reverses every unreversed allocation (`decide.ts:387-399`) |
| S4 | only if two reversals carry the same instant | `reversedAt` is `env.now.device` (`decide.ts:398`, `967`). Example route: two reschedules in one call, the second unable to place, then a later failure. Derived, not reproduced |
| S5 | yes | reschedule reverses and allocates anew (`decide.ts:960-976`); a later failure reverses at another instant. Derived |
| S6 with `suspendedAt` | yes, by engine functions (no caller in `src/`) | `displace` suspends (`src/engine/displace.ts:90`); a correction reverses any allocation lacking `reversedAt`, suspended ones included |
| S6 with `mergedAt` | no | no writer of `mergedAt` in `src/` |
| S7 | no | every `create_attempt` comes with an `allocate` (`decide.ts:873-877`, `979-985`); a correction reverses all. What a persistence layer could store is unresolved |
| S8 live | yes | with a live allocation (`decide.ts:979-985`); with all reversed (reschedule that cannot place, `960-976`); suspended (`displace`) |
| S8 failed/cancelled | yes | by correction; `source` stays `scheduled` (`src/engine/state.ts:116-122`) |
| S9 | no | no writer of lifecycle `withdrawn` in `src/` |
| S10 | yes | receipt confirming a user entry (`decide.ts:865`) |
| S11 | yes | entry or pair correction writes overlay `failed` with `failedOn` (`decide.ts:400-415`) |
| S12, no link | yes | host entries plus email attempts |
| S12, explicit link | only "both ended" | `linkedPaymentId` is written only by a correction (`decide.ts:396`), in the same proposal as the failed overlay (`400-405`). A link on a live attempt, or with one half ended, has no built writer |
| S13 | yes | |

---

## M09. Every return variant of `resolveCorrection` to its consumers

**Reach:** return statements enumerated (`src/engine/owner.ts:624-709`); outcomes derived from the rule table and observed by probe. **Partial** only because no consumer exists beyond `CardSpec` / `Effect` / `CombinedCycle`.

### Candidate pool and matching
1. Pool: the bill's attempts except `withdrawn` (`owner.ts:625`). For an earlier binding revision, only that revision's attempts and only if the notice date ≤ `watchEnds` (`626-628`).
2. Identifier match (confirmation number **or** schedule ID) has no amount or date test; live matches displace ended ones (`629-634`). Any identifier match excludes user entries altogether (`636`).
3. Otherwise amount route: attempts (`637-658`), then, for a cancellation, live scheduled matches alone win (`660-661`), then user entries that are not paired or linked (`664-675`). Entry ended-state is not filtered.

### Return variants

| Variant | Where | Returned owner / occurrence |
|---|---|---|
| one attempt | `676-681` | `existing_attempt`; occurrence of the allocation that last held it |
| one attempt, no allocation | `680` | `null` |
| one entry | `682-685` | `owner`; the entry's cycle |
| several | `687-695` | `candidates`, one option per **distinct** occurrence; `occurrence` = the first |
| several, none with an occurrence | `690` | `null` |
| zero, earlier sender | `697` | `null` |
| zero, same email schedules or receives it | `699-704` | `link same_email`; `newPaymentCycle(notice date)` else `homeCycle` |
| zero otherwise | `706-708` | `link none`; `homeCycle(notice date)`; `null` only if the bill has no occurrence |

Wrapper: if two or more candidates (bindings or bills) return non-null, the owner is `several` (`owner.ts:132-141`). A `link none` candidate counts.

### Rule choice
Order (`src/engine/rules.ts:53-146`): mail/duplicate-header ignores (spam continues only for a verified correction) → `R5.review` (unverified or binding on probation) → `R6.no_owner` → `R6.several` → `R6.same_email` → `R6.already_ended` → `R6.date_unknown` → `failed.reopen` / `failed.correct` / `failed.reconcile` → cancelled rules → `R6.open.alert` → `R6.not_contradicted`.
Facts (`decide.ts:492-515`): `cycle` = closure or combined `settled`; `coverage` = whether the cycle is still settled after the changes; `dateKnown` is false for a `sent`-dated notice after the balance's as-of date, or a single match on an undated statement closure.

### Return variant × target state → stored changes → visible result

"Correction changes" = `set_attempt_status` (failed, or cancelled) + `reverse_allocation` for every unreversed allocation on any cycle; if the attempt is linked, or paired on the resolved cycle, also `linkedPaymentId` + overlay `failed` (`decide.ts:381-407`). For an entry: overlay `failed` only (`410-415`). `end_hold` is emitted only if the cycle has hold instants, which no engine change writes (`state.ts:172-182`).

| Variant and target | Changes | Money on the cycle | Shown / asked |
|---|---|---|---|
| one, accepted attempt or live entry; cycle closed; uncovered → `reopen` | correction changes; statement closure also `clear_closure` + $0 balance assertion (`decide.ts:744-754`) | remaining returns (observed 0 → 10000) | `payment_reopened` high. **No card** |
| same; still covered → `correct` | correction changes | remaining stays 0; the payment leaves `countedPayments` | `payment_corrected` medium. No card |
| same; cycle open → `alert` | correction changes | recomputed | `payment_failed` high. No card |
| one, **scheduled** live attempt | correction changes (no overlay: scheduled attempts are never inferred-paired) | counted money unchanged; the `scheduled` figure goes | usually `alert`; if another payment closed the cycle, `correct` (observed for cancellation) |
| one, already failed or cancelled attempt → `R6.already_ended` | `attach_evidence` | none | nothing |
| one, entry already failed (overlay, or ended linked attempt) | none | none | nothing |
| one, `dateKnown` false → `reconcile` | none | none | `which_payment_failed` card, actions `didnt_go_through`, `reject`; `payment_needs_review`. For an entry match the card lists **all** entries on the cycle plus its accepted email payments (`decide.ts:718-724`) |
| withdrawn match only | none (excluded from pool) | none | as zero matches. Its `linkedPaymentId` still hides that entry (`665`): observed, `reconcile` card listing the hidden `p1` through the cycle list |
| several (one candidate) → `R6.several` | none | none | `which_payment_failed` with matched attempts, matched entries, and `options` = distinct cycles; two matches on one cycle give one option |
| several candidates (two bills or bindings) | none | none | one card from `several()` (`decide.ts:782-820`): options use only `r.cycles ?? [r.occurrence]`, so a `link several` candidate offers **only its first cycle**; no `attempts` or `payments`; event occurrence `null`. Observed: `a2` on bill A's OCT was not offered |
| `same_email` → ignore | none | none | nothing from the correction |
| none, cycle open → `alert` | none (at most `end_hold`) | **unchanged** | `payment_failed` **high**, no card |
| none, cycle closed, failed/returned → `reconcile` | none | unchanged | card listing all entries and accepted attempts of the cycle |
| none, cycle closed, cancelled → `R6.not_contradicted` | none | none | nothing |
| `null` → `R6.no_owner` | none | none | nothing |
| any non-null, unverified or probation → `review` | none | none | `failure_unverified` card, actions `didnt_go_through`, `did_pay`; `payment_needs_review`. Precedes `already_ended` and `same_email` |

### Earlier revision (observed)
Own-revision payment inside `watchEnds`: fails normally. Another revision's payment: `null`. Matching confirmation number but past `watchEnds`: `null`. The current sender's matching number a year later: still reopens (no date bound).

### Money figures by basis (`src/engine/combine.ts:141-181`)
- closed: 0.
- balance: balance + add-back − later counted. Add-back needs `paidOn ≤ asOf < endedOn`, and for email payments `linkedTo` absent.
- expected (includes a variable bill's `settledAmount`): expected − counted. A correction does not clear `settledAmount`. Observed: host owed 15000, settled at 10000, payment failed → remaining **10000**.
- billtap: host side − counted email (`237-266`).

### Returned occurrence versus the one used in a date test
- Identifier route: no date test.
- Attempt amount route and earlier-sender filter: same last-holding cycle in both; the endpoint is computed from the **next** cycle's window.
- Never-out attempts: no cycle used.
- Entries: same cycle.
- `same_email`: the date test runs on the receipt's cycle (`owner.ts:329-332`), the returned cycle comes from the notice date (`702`).
- several: each match is tested on its own cycle, but `cycle`, `coverage`, `dateKnown` and the event's `occurrence` use only the first.
- A rescheduled, unplaced live attempt returns the cycle it left (observed). A displaced attempt returns a key the host read no longer has: observed `alert` naming the vanished `2026-09-15`, attempt failed and allocation reversed.

### Contradictions and disconfirming checks
- A correction that returns `null` removes the whole candidate, including other claims in the same reading, because the candidate is resolved by its primary claim (`owner.ts:156-165`). Observed with a supplied S7 state: a `failed` + `received` event produced only `R6.no_owner`. The earlier-sender `null` route reaches the same code, but that sender's non-corrections are ignored anyway (`R4.earlier_sender`).
- Ended attempts stay in the amount pool: ended `a1` + live `a2` of equal amount gives `reconcile`, not a write (observed).

**Coverage:** `src/engine/{owner,decide,rules,facts,relate,combine,state,allocation,canonical,types,claimOrder}.ts`; search of `src/` for engine importers; probes `m09`, `m11`.

---

## M10. Every operation that changes whether one transfer counts as paid, and where

**Reach:** every `Change` kind (`src/engine/types.ts`, applied in `state.ts:84-224`) and every producer of one (`decide.ts`, `displace.ts`) enumerated; unbuilt writers established by search.

Readers: **W** `watchEnds`, **F** `watchEndsFor`, **C** `correctionWatchEnd`, **P** `emailHeldByBilltap`. Every `combinedOf` / `isOpen` call also reads pairing through the private twin `heldByBilltap` (`combine.ts:128`, `203`); it is marked "combined".

| Operation (entry) | Writes | Reads | Order against a correction |
|---|---|---|---|
| Correction (`decide`) | status, `endedOn`, link, reversals, overlay, unclose, end hold | W (earlier sender), F, C, P | rank 2 (failed/returned), 3 (cancelled) (`claimOrder.ts`) |
| New receipt `R9.auto` (`decide`) | attempt, allocation, maybe `settledAmount`, end hold, card | F (via reported failures, `owner.ts:474-479`), combined | rank 4: after corrections in the same email |
| Receipt confirming a payment `R9.same_payment` | evidence, `scheduled`→`accepted`/`reported`, confirmation number, maybe allocation and `settledAmount` | combined | after. Changes which date test a later correction uses, and adds an identifier with no date bound |
| Receipt confirming a user entry `R9.user_payment` | overlay `confirmed` | combined | after. A confirmed overlay does not remove a failed one (`state.ts:202-219`) |
| Receipt ask, credit (`R4.credit.ask`) | card only | credit: W, F | no effect on counting |
| Scheduled notice (`R8`) | scheduled attempt, allocation, hold; or `reschedule_attempt` + reversal + allocation | combined | rank 5: after. A reschedule changes the amount and date a later correction matches |
| Statement (`R7`) | `statementDate`, expected, minimum, balance assertion, closure / clear, earlier cycles `settled_per_statement` | combined | rank 0: before. Changes F and C through `windowOpens` |
| Past due | balance assertion, clear closure, end hold, card | combined | rank 1: before. Does not end a payment |
| Displacement (`displace`, no caller) | suspend, reallocate, move cycle state, `displacedAt`, picker card | none | separate call; a later correction still matches the attempt |
| Inferred pairing | nothing (computed) | P / combined | re-evaluated on every read |
| Explicit linking | only by a correction | P | |
| User actions (`CardAction`, `act`, `PendingManualPayment`, `recordUserPayment` at `src/ports/host.ts:91`) | **unbuilt**: no writer or caller | `pending` is read as `notLinkableTo` (`combine.ts:381-384`) | none exists |
| Undo / remove (`withdrawn`), merge, `manual`/`recorded`/`assumed` attempts, `skipped`, `openRedacted`, `closedRedacted` | **no writer in `src/`**; readers exist | combined | none exists |
| Host edits (entries added, changed, moved, removed; due date; `canceled`; owed/remaining/reconciled) | host records, outside the module | all read them | change pairing, windows and counting at the next read |
| Deadlines | **none**: `set_hold` is a no-op (`state.ts:172`), no writer of `holdEndsAt`; `RA.*` rules have no producer of `settlement_end` facts | | watch ends are computed on demand |

### Ordering
- Within one email: kind rank, then event index, then date (`decide.ts:101-113`); each decision sees the previous ones' changes (`185-206`). The primary claim's owner is computed once, when the event's first unit is reached; other claims are re-resolved against the current state (`563-576`).
- Across emails: arrival order. The only carry-over of an unmatched correction is `reportedFailures`, an input "S6 supplies" (`types.ts:62-67`); no code supplies it. `sentAt` orders only reschedules.
- Store: a proposal raises the bill's revision for the changed records (`src/store/effects.ts:100-130`); an `Overlay` raises the bill only, not an occurrence.

### Same transfer
- receipt → correction: counted, then reversed.
- matched correction → receipt: dated ≤ `endedOn`: ignored; later: `receipt_after_return` ask. (Within 5 days, `owner.ts:453-487`.)
- unmatched correction → receipt: tied only within F, else recorded as paid (see M11, observed).
- cancelled scheduled payment → the same schedule notice again: with a number or ID it is kept as that payment; **without** one, a new scheduled attempt with a hold is created (`owner.ts:570-594`; observed).
- statement closure → return: `reopen`, closure cleared, $0 balance assertion (observed).

### A different transfer on the same or next cycle
- Correcting `a1` on SEP can shorten the watch on `a0` on SEP: SEP stops being settled, so OCT's window opens earlier (`relate.ts:80-96`). Observed: `a0` watch end 10-01 → 09-24, and the same `sent`-dated notice for `a0` went from `reopen` to `alert` on OCT with no write.
- A second equal-amount notice after a first failure matches both the ended and the live payment → `reconcile`.
- Anything that sets the next cycle's `statementDate` moves F (both directions) for payments on this cycle.

**Coverage:** `decide.ts`, `displace.ts`, `state.ts`, `combine.ts`, `rules.ts`, `facts.ts`, `records/records.ts`, `ports/host.ts`, `app/types.ts`, `store/{effects,kernel,port,memory}.ts`; searches for `withdrawn`, `mergedAt`, `manual`, `recorded`, `assumed`, `skipped`, `openRedacted`, `closedRedacted`, `recordUserPayment`, `guardedCommit`, `settlement_end`, `holdEndsAt`; probe `m10`. Git history not read.

---

## M11. Every site deciding "still watched" or "date in range"

**Reach:** enumerated over `src/engine/` by searching the date helpers and literals, plus a full read of `owner.ts`, `decide.ts`, `combine.ts`, `relate.ts`.

Definitions (`src/engine/relate.ts`):
- `windowOpens` (`80-96`): the cycle's `statementDate`; else due − 21 days (monthly; otherwise 0.7 × cycle), pushed to the day after the previous settled cycle's latest counted payment.
- F (`114-131`): min(max(mark+14, next `windowOpens`), mark+35); **mark+35 when there is no next cycle in the host read**. W (`109`) is F for an attempt.
- C (`135-146`): max(F, the same bound using the provisional opening).

| # | Site | Test | Considers |
|---|---|---|---|
| D1 | `owner.ts:626-627` | date ≤ W, no lower bound | earlier sender; all but withdrawn |
| D2 | `629-634` | none (identifier) | all but withdrawn |
| D3 | `642-653` | mark ≤ date ≤ C (current sender, failed/returned, `dateMeaning payment`) else F | accepted; ended non-scheduled |
| D4 | `654-656` | payment date in [notice−35, notice] (returned) or [notice−35, notice+35] | live or ended scheduled |
| D5 | `666-672` | as D3 | user entries, ended ones too |
| D6 | `278-288` | same ID, else same date and amount (used by `same_email`, and `current` at `decide.ts:343-355`) | notice claims, incl. `reportedFailures` |
| D7 | `293-301` | number, else F | same-email receipt |
| D8 | `441-451` | none (number) | all, incl. ended and withdrawn |
| D9 | `relate.ts:155-168` | scheduled/assumed: [−2 days, +5 banking days]; accepted: ±5 | live attempts, receipt |
| D10 | `owner.ts:454-458` | ±5 | ended and withdrawn, receipt |
| D11 | `474-479` | number (none); else F, or receipt 1–5 days after the failure | reported failures, receipt. Never C |
| D12 | `495-501` | ±5 | entries, receipt |
| D13 | `348-361` | entry ±5; email payments by cycle only | receipt |
| D14 | `564-607` | named: none; scheduled: same date; accepted: ±5; entry: ±5 | schedule notice |
| D15 | `714-717` | number (none); else mark ≤ date ≤ W | **accepted** attempts only, credit |
| D16 | `726-735` | mark ≤ date ≤ F | entries including failed, credit |
| D17 | `216-221` | `windowOpens` ≤ date ≤ due+5 | cycles holding a live payment |
| D18 | `decide.ts:507` | `sent` date after the balance as-of → unknown | correction |
| D19 | `combine.ts:153-158` | paid ≤ as-of < ended | balance add-back |

No stored deadline is consulted. No code chooses the host read span, yet it changes F: observed, the same 10-01 failure is `alert` with OCT in the read and `reopen` of SEP without it.

### Disagreements by shape (observed unless marked)

| Shape | Example | Answers |
|---|---|---|
| S1 | paid 09-01, OCT `statementDate` 09-05, notice/receipt/credit 09-20 | `failed` dated `payment`: reopens (C runs to 09-24). `failed` dated `sent`, or `cancelled`: not watched (F = 09-15), `alert` on OCT, nothing written. Credit: not watched. Receipt: a second payment |
| S2, S3 | ended, date +19 days | correction: still this payment (ignored). Receipt: beyond ±5, records a **new** payment. Credit: never looks at ended attempts. Schedule notice: only by number |
| S4, S5 | | all sites use one allocation (`allocation.ts:25-52`), so they agree. With equal `reversedAt`, the tie goes to the greatest ID compared **as text** (derived) |
| S6 | reversed + suspended on a key not in the read | F falls to mark+35 (derived) |
| S7 | one unallocated match | correction drops it (`null`); receipt places it on the home cycle and asks `receipt_after_return`; credit skips it |
| S8 live | paid date 09-01, events 09-20 | correction: ends it (±35). Receipt: outside +5 banking days, records a second payment. Credit: ignores. Schedule notice: exact date only (derived) |
| S8 returned vs failed | dated 2 days before the scheduled date | `returned`: not matched; `failed`: matched |
| S8 ended | +19 days | correction: already ended; receipt: new payment |
| S9 | 2 days after | correction and credit: never; receipt: asks `another_payment_email`; schedule notice: not matched (derived) |
| S10 | +19 days | correction: fails the entry; credit: asks; receipt: beyond ±5, asks `receipt_differs` only because the cycle already holds it |
| S11 | +19 days | correction: already ended; receipt: new payment; **credit: asks `refund_matches` about the failed entry**, though credit ignores ended attempts |
| S12 | see M12 | |
| S13 | two payments | each site applies its own bound per payment, so one payment can be in range for correction and out for receipt or credit, as above |

### Arrival order (observed)
Paid 09-01, OCT `statementDate` 09-05, failure dated 09-20:
- receipt first, then the failure (`dateMeaning payment`): payment recorded, then reversed (C). Remaining 10000. (Shown as the two halves: S1 state plus the notice.)
- failure first (supplied as `reportedFailures`), then receipt: D11 uses F, so `R9.auto` records it paid. Remaining **0**.
- both in one email: the failure is decided first as `link none` (`alert`), then the receipt is recorded paid.
- control with the failure dated 09-14: `R9.kept_as_evidence`, remaining 10000.

**Coverage:** `src/engine/*.ts`; searches for `watchEnds`, `windowOpens`, `withinDays`, `addDays`, `dayNumber`, `addBankingDays`, `35`, `5`; `ports/host.ts`; `records/records.ts`; probe `m11`.

---

## M12. Every site deciding "host entry and email attempt are one transfer"

**Reach:** enumerated by searching `linkedPaymentId`, `linkedTo`, `emailHeldByBilltap`, `heldByBilltap` and reading each entry-versus-attempt comparison in `owner.ts`, `decide.ts`, `combine.ts`.

| # | Site | Test |
|---|---|---|
| T1 | `combine.ts:203-235` `heldByBilltap` (counting; also via `189-201`) | accepted + explicit link: always. Else inferred: accepted, not `manual`, equal amount, ±5 days, entry counting and without an amount/date/failed overlay, not in `notLinkableTo`; one-to-one, earliest first; **within one cycle** |
| T2 | `combine.ts:100-119` | explicit link to a non-accepted attempt in this cycle's facts fails the entry |
| T3 | `combine.ts:156-158` | linked email payments excluded from the email add-back |
| T4 | `owner.ts:335-340` `entryEnded` | failed overlay, or T2's link |
| T5 | `owner.ts:664-668` | entry hidden from correction matching if any attempt of any lifecycle links it, or T1 pairs it |
| T6 | `decide.ts:381-385` `pairOf` | link, else T1 on the resolved cycle; **writes** link and overlay |
| T7 | `owner.ts:629-636` | identifier match: entries not considered |
| T8 | `owner.ts:348-361` | receipt vs entry: amount and ±5; not one-to-one, ignores links and exclusions |
| T9 | `owner.ts:495-521` | receipt → entry only if no attempt tied; pairing not consulted |
| T10 | `owner.ts:595-603` | schedule notice → entry: amount ±5, after attempts |
| T11 | `owner.ts:722-742` | credit → entries only if no attempt member |
| T12 | `decide.ts:608-637` | partner widens a card's `occurrences` only |
| T13 | `combine.ts:251-262` | any ended email payment dated ≤ an entry blocks its "settled" premise, linked or not |
| T14 | `owner.ts:233-236` | live entry (T4) or accepted attempt makes a cycle "holding a payment" |

### Variants (observed; SEP unless said)

| Variant | Counted | Correction, no number | Correction by number | Receipt | Credit / schedule notice |
|---|---|---|---|---|---|
| V1 no link, both live, ≤5 d | once (entry) | fails both | fails both | evidence on attempt | attempt / attempt |
| V2 no link, both live, 6 d | **twice** | **two choices** | fails attempt only; `p1` still paid | attempt | attempt / attempt |
| V3 entry SEP, attempt OCT, 1 d | **twice, on two cycles** | **two choices** (SEP, OCT) | fails attempt only | attempt | attempt / attempt |
| V4 entry + scheduled attempt | entry | **two choices**; a cancellation takes the attempt only (M09) | (no number) | asks `another_payment_email` | entry / entry |
| V5 attempt ended, entry live | entry | **two choices** | ignored as already ended; `p1` stays paid | `kept_as_evidence` | entry / entry |
| V6 entry failed, attempt live | once (email) | **two choices** | fails attempt | attempt | attempt / attempt |
| V7 linked, both live, entry 9000 vs 10000 | once, at 9000 | fails both | fails both | attempt | attempt / attempt |
| V8 linked, both ended | neither | ignored | ignored | `kept_as_evidence` | **credit asks about failed entry** / entry |
| V9a linked, attempt ended, no overlay, same cycle | neither | ignored | | `kept_as_evidence` | entry / entry |
| V9b same, attempt on OCT | **entry still counted** | ignored as already ended | | | |
| V10a `p1`~`a1` paired + second attempt `a2` | entry + `a2` | choices `a1`, `a2` (`p1` hidden) | | asks | lists `a1`, `a2` / attempt |
| V10b `p1`~`a1` + second entry `p2` | `p1` + `p2` | choices `a1`, `p2` | | `a1` | `a1` / attempt |

Also observed: a `confirmed` overlay without amount still pairs; an overlay that sets the amount (even to the matching one) or a `notLinkableTo` entry stops pairing, so both count and a correction offers two.

Derived, not run: in V7 a notice for 9000 matches neither (entry hidden by the link, attempt amount differs).

### Disagreements and effects
- **Counted twice:** V2, V3, overlay-amount and excluded variants (T1 bounds), while T9 and T11 resolve a receipt or credit to the attempt alone.
- **Offered as two choices:** V4, V5, V6 although counting shows one payment (T1 never pairs scheduled or ended rows, or failed entries; T5 hides only paired ones).
- **Order of precedence differs:** for V5 a receipt is read as the failed attempt while a schedule notice and credit are read as the live entry.
- **Cycle scope differs:** T1/T2/T6 are per cycle; T5 takes links from the whole bill.
- **Omitted:** derived plus observed, a host removing a linked, ended entry under a balance assertion removes the add-back (T3): remaining 10000 with the entry, **0** without it. A linked **live** attempt whose entry is gone would count nowhere (T1), but no built code writes such a link.

**Coverage:** `owner.ts`, `decide.ts`, `combine.ts`, `allocation.ts`, `state.ts`, `records/records.ts`, `app/types.ts`; searches named above; probes `m10`, `m12`. Host behavior on editing or removing entries is outside this repository (unresolved).

---

## Cross-mission discoveries
1. The same facts give paid or unpaid depending on which of receipt and failure arrives first (M11, D3 vs D11).
2. A `payment_failed` high-priority event can be raised with no record changed and no card (`link none`, open cycle).
3. `reopen`, `correct` and `alert` from a correction never create a card; only `reconcile` and `review` ask.
4. A failure leaves a variable bill's `settledAmount` as the figure owed.
5. An unnumbered schedule notice re-read after its cancellation creates a new scheduled payment with a hold.
6. With two candidate bills, the card drops a candidate's second matching cycle and names no payment.

## What surprised me
- Ended payments remain equal competitors in amount matching, though live ones are preferred on identifier matching.
- The date range for one payment depends on its cycle's other payments (through the next window) and on how far the host read extends.
- `dateMeaning` alone can switch a correction between writing a reversal and writing nothing.

## Partial / trail cold
- **M09, partial:** the visible layer past `CardSpec`, `Effect` and `CombinedCycle` does not exist here. Searched: engine importers in `src/`; `EmailPaymentsCore` implementations; card and action handlers. It would be settled by reading the application and host layers once they exist.
- No mission is trail cold.

Not read: `/home/claude/ep-ref/*` and `context/specs/` (authority, not evidence of behavior), Git history, anything under `items/` except this dispatch.
