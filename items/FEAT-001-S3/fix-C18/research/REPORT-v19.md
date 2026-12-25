# REPORT: what a billing cycle owes after a $0.00 statement, as its payments change (M01–M16)

## 0. Scope, revision, method, notation

**Read at** application revision `9a63d7dda8f396226254044be333b8acb185de43` (`/home/claude/ep-c12`, `git status --porcelain` empty at the start and end). Paths are relative to `src/` there unless they start with `/`.
**Comparisons:** `baa5d7c9…` (`/home/claude/ep-src`) and `f91b06bc…` (`/home/claude/ep-f91`).
**Runs:** on disposable copies under my own `/tmp` folder (`npm ci --ignore-scripts`). Registered roots were not written. Baseline on the unmodified copy: `npx jest` **35 suites, 1432/1432 passed**; `npm run typecheck` passed. No web access used. No Git history of the application was read.

**Built / declared.** *Built* = code at the pinned revision performs it. *Declared* = only a type, comment or document.

**The most important limit on every "built" below.** The built code is a pure engine plus a generic store. `decide()` returns a list of `Change`s; `applyChanges` (`engine/state.ts:50`) applies them to an in-memory `EngineState` and is called only by `decide` itself (`engine/decide.ts:185, 517, 1023`). **No production code turns a `Change` into a store write**, and there is no application layer: `app/` holds only `types.ts`, `ports/host.ts` is an interface with no implementation, and `testing/` holds only `storeSuite.ts` (no fake host). So "stored" below means "in the engine state after `applyChanges`".

**Reach words:** observed (ran it), enumerated (searched a closed set), derived (read from code), excluded, unresolved.

**Names.** Closure = `CycleState.closedBy` (+ `closedAsOf`). Balance = `CycleState.balanceAssertion {amountCents, statementDate, decisionId}`. Amounts are cents. `rem` = `remainingCents`; `bal=0@D` = balance assertion of 0 dated D.

**Run fixtures (used by M04, M07–M11, M13–M15).** One bill `bill-A`, monthly (cycleDays 30), fixed unless stated, lastPaid 10000 on 2027-03-04, owed 10000 per cycle. Cycle **K** = `bill-A@2027-05-05`, **N** = `bill-A@2027-06-05`. Binding `bnd-A1`: autoLevel `auto`, locator, `autoBasis {templateId t1, digest D1}`, statementSeen true, probation false. Verified inbox mail; freshness `{sequence 1, fresh true}`; now = the claim's date at 15:00Z; homeZone America/New_York. Own statement = claim `statement`, `loc(0,'statement_balance')`, dated 2027-04-28. Next statement = `loc(10000,'statement_balance')` + template `past_due` 0 (digest D1), dated 2027-05-11. Builders are those of `engine/__tests__/fixturesA.ts`.

---

## Group 1: payments that stop counting

### M01 · What can change a cycle's owed figure and settled state

The figure is computed, never stored: `combineFacts(host occurrence, cycleFacts(key, state))` (`engine/combine.ts:97-182, 282-386`). So anything that changes the host row, an attempt, an allocation, an overlay, a `CycleState` or a pending manual payment can change it.

| # | Operation | Entry point | Writes | Engine decision? | Cycle record read / rewritten in the same operation | Built / declared |
|---|---|---|---|---|---|---|
|1|Verified **return / failure** of an email payment|`decide` → `correctionOutcome` `decide.ts:1137`; `correctionChanges` `:402-422`|attempt `lifecycle failed`, `endedOn` = claim date, `linkedPaymentId` if paired; `reverse_allocation`; failed overlay on the paired entry|yes|read (closure, balance) for the outcome `:501-529`; rewritten only on `reopen` (`unclose` `:761-772`); `end_hold` `:1141`|built|
|2|Verified **cancellation**|same|`lifecycle cancelled`, else as row 1|yes|same|built|
|3|Correction tied to the **user's entry**|`entryCorrectionChanges` `:425-430`|failed overlay (`failedOn`)|yes|same|built|
|4|**Past-due** notice contradicting a cycle|`pastDueChanges` `:1117-1135`|balance := past-due amount; `clear_closure` on reopen; `end_hold`. No payment record changes|yes|both rewritten|built|
|5|Own / next **statement**|`statementChanges` `:1032-1115`, `zeroStatementChanges` `:1016-1030`|expected, minimumDue, statementDate (`apply_statement` also **deletes `settledAmount`** when expected is set, `state.ts:147-150`), closure, balance, `end_hold`|yes|yes (M06)|built|
|6|**Receipt** (auto)|`autoChanges` `:854-902`|attempt + allocation; or confirming overlay; `set_settled_amount` for variable bills `:842-851`; `end_hold`|yes|settled amount and hold written; closure/balance not rewritten|built|
|7|**Scheduled notice / reschedule**|`scheduledChanges` `:974-1012`|attempt `scheduled`; reverse + re-allocate; `set_hold` (a **no-op** in `applyChanges`, `state.ts:172-174`); `end_hold`|yes|closure/balance not touched. A `scheduled` attempt is not counted (`combine.ts:311-316`)|built|
|8|Credit / refund claim|`askCard` `:913-915`|none (card)|yes|none|built (card only)|
|9|Unverified or ambiguous correction|`reconcile` / `review` `:735-750`|none (cards, `payment_needs_review`)|yes|none|built|
|10|**Undo**|none|would set `lifecycle withdrawn`, `withdrawnBy undo` (`records.ts:115`)|no|—|**declared** (spec 03 lines 165-169; `app/types.ts:188` `act`)|
|11|**Remove**|none|`withdrawnBy remove`|no|—|**declared**|
|12|**Withdrawal** as a lifecycle|no producer in `src`|read by `combine.ts:308-310`, `owner.ts:519,528,697`|—|—|declared; readers built|
|13|**Displacement** (occurrence key disappears)|`displace` `engine/displace.ts:51-117`|with a successor (`replaces`): reallocate every allocation + `move_cycle_state` (moves closure, balance, amounts, holds: `state.ts:28-31,186-200`). Without: `suspend_allocation`, `end_hold`, `set_displaced`, picker card, `effects: []`|no claim decision|hold ended; closure/balance stay on the old key|built (pure function; no caller)|
|14|**Reallocation** by user pick|`reallocate` change kind `state.ts:136-138`|allocation.occurrence|no|—|change built; picker action declared|
|15|**Amount reduction** of an email allocation|no operation found|—|—|—|neither (I hand-edited the record in H9)|
|16|**Link** BillTap payment ↔ email payment (DD-27)|only as a by-product of rows 1–2 (`decide.ts:411`)|`linkedPaymentId`|—|—|read built (`combine.ts:212-215, 320-328`); the standalone link step (`mergedAt`, `/home/claude/ep-ref/08_HANDOFF.md:480-485`) is **declared**|
|17|**Redaction** (Delete email data / Disconnect)|no producer|`closedRedacted`, `openRedacted.paymentsToCheck` (`records.ts:200`)|—|—|declared; readers built (`combine.ts:350, 364`)|
|18|BillTap **entry edited / cancelled / deleted**, bill edited|host side (M03)|host row only|no|none|host port declared|
|19|User's correction of an entry ("update entry")|overlay `amountCents`/`effectiveDate`: **no producer** (`put_overlay` only copies them, `state.ts:212-216`)|—|—|—|declared; readers built (`combine.ts:49-59`)|
|20|`settledAmount` basis `user`, closure `skipped`, `PendingManualPayment` / `manual` attempt|no producer|—|—|—|declared|
|21|Clock-driven (settlement end, autopay assumed, backup ask)|rules exist; `decide` has only `trigger: 'claim'` (`decide.ts:274-289`); `autopay_assumed` builds nothing (`:751-752`)|—|—|—|declared|
|22|Raw store write|`store/kernel.ts` `transact`|any record|no|none|built (generic)|

**Reach: enumerated.** **How closed:** every `case` of `buildProposal` (`decide.ts:701-754`) and of `applyChanges`; grep of non-test `.ts` for `set_closure|clear_closure|set_balance_assertion|end_hold`, `'withdrawn'|mergedAt|'skipped'|closedRedacted|openRedacted|paymentsToCheck|put_overlay|linkedPaymentId`, and `applyChanges|displace(|replay(`.
**Surprise:** `set_hold` is a no-op and no code writes `holdEndsAt` or `backupReminderAt` except by moving them.

### M02 · What is recorded when a payment ends

Schemas (`records/records.ts`): `PaymentAttempt` `:112-118`, `Overlay` `:119-122`, `Allocation` `:123-126`. The schema refuses unknown fields (`records/schema.ts:129-130`); no cross-field validation was seen in `records/codec.ts:10-36`.

| Field | Optional | Producer | Readers |
|---|---|---|---|
|`PaymentAttempt.effectiveDate` (civil)|required|claim's date: `decide.ts:891,1001`; `reschedule_attempt` overwrites it `state.ts:99-101`|`combine.ts:310,321,326`; `relate.ts:169-174`; `owner.ts:525,662,724`|
|`lifecycle`|required|`decide.ts:891,1001,408`|`combine.ts:308-329`|
|`endedOn` (civil)|optional|`decide.ts:409` = the claim's `effectiveDate` (the event's date, not read time)|`combine.ts:157-158` (missing → **not added back**); `owner.ts:409` (undefined), `:489-490` (any missing date → `failed_after`)|
|`withdrawnBy`|optional|**none**|`combine.ts:310` (missing → `'undo'`)|
|withdrawal date/instant|**no field exists**|—|—|
|`linkedPaymentId`|optional|`decide.ts:411`|`combine.ts:322-328`|
|`Allocation.reversedAt` (instant)|optional|`decide.ts:413,988` = `env.now.device` (read time)|`allocation.ts:14-18,41`|
|`suspendedAt` / `mergedAt` (instant)|optional|`displace.ts:90` / **none**|`allocation.ts:16-17`|
|`Overlay.failedOn` (civil)|optional|`decide.ts:418,427` = claim date|`combine.ts:118,155` (null → not added back)|
|`Overlay.status`|optional (missing read as `confirmed`, `combine.ts:338`)|`decide.ts:417,427,882`|`combine.ts:62-72,108`|
|`Overlay.amountCents`, `.effectiveDate`|optional|none originates them|`combine.ts:49-59,107,115`|
|Host payment|`paymentId, amountCents, paidOn, intent` only (`ports/host.ts:22-27`): **no status, ended or deleted field**|host|`combine.ts:104-124`|

Can a later reader tell (a) it once counted, (b) effective date, (c) when it ended, (d) by which route?

| Route | (a) | (b) | (c) | (d) |
|---|---|---|---|---|
|email failed/returned|by lifecycle + a reversed allocation; no flag says it ever counted (a `scheduled` payment that failed looks alike except `source`)|yes|`endedOn` (event date) and `reversedAt` (read time)|`failed`; **failed vs returned not distinguished** on the attempt (`decide.ts:408`)|
|cancelled|as above|yes|same|`cancelled`|
|entry failed by overlay|host row still present|host `paidOn` / overlay|`failedOn`|`failed`|
|withdrawn (undo/remove)|attempt and allocation kept|yes|only `reversedAt`, and only if whoever withdraws reverses (no producer)|`withdrawnBy`|
|displaced|allocation kept|yes|`suspendedAt`|`suspendedAt`|
|reallocated|on the new key only; old key is not recorded on the allocation|yes|none|not recorded|
|entry deleted in BillTap|**no** from the host read; module records may still name the `paymentId` (M03)|**no** (unless an overlay carried a date)|none|none|
|entry amount edited|current value only|current|none|none|

**Reach: enumerated** (fields, producers by grep); (a)–(d) **derived**.

### M03 · A BillTap entry that is deleted, cancelled or edited

**Path.** `BillTapEmailHost.listOccurrences` (`ports/host.ts:84-85`, interface only) → `HostBill.occurrences[].payments[]` → `EngineState.host` → `combineFacts` builds one row per host payment (`combine.ts:104-124`). No fake host exists (`createFakeHost` is declared at `/home/claude/ep-ref/08_HANDOFF.md` around line 802).

**Before → after.** Deletion or cancellation: the row is **absent**; `remainingCents`/`state` as the host now reports. Edit: changed `amountCents`/`paidOn`. No decision, module write or notification follows (no built code reacts to a host change). Overlays naming the id stay in the store but are filtered out of the facts (`combine.ts:333-335`). `linkedPaymentId`, `Overlay.paymentId` and `PendingManualPayment.result.paymentId` can still refer to it.

**Observed** (A = 10000 on 04-20; entry pE on 04-21 for linked/paired, 04-28 for "8 days"; forms none / closure `nothing_due@04-28` / balance `0@04-28`):

| Relation, form | entry present | after deletion | then: return of A read with entry **present**, then delete | return of A read **after** deletion | new receipt after deletion |
|---|---|---|---|---|---|
|linked, none|rem 0 (billtap)|**rem 10000** (A stays excluded)|reopen → rem 10000; delete → 10000|alert → 10000|ask `another_payment_email`|
|paired, none|0|0 (A counts again)|reopen → 10000; delete → 10000|reopen → 10000|same|
|8 days, none|0|0|correct → 0; delete → 10000|reopen → 10000|same|
|linked, closure|0|0|reopen → `bal=0@04-28` rem 10000; **delete → rem 0**|correct, closure kept, rem 0|same|
|paired, closure|0|0|reopen → 10000; **delete → rem 0**|reopen → 10000|same|
|8 days, closure|0|0|reopen → 10000; delete → 10000|reopen → 10000|same|
|linked, balance|0|0|reopen → 10000; **delete → rem 0**|correct → rem 0|same|
|paired, balance|0|0|reopen → 10000; **delete → rem 0**|reopen → 10000|same|
|8 days, balance|0|0|reopen → 10000; delete → 10000|reopen → 10000|same|

**Why the "delete → 0" cells (derived):** the return writes `linkedPaymentId` and a failed overlay. Under a balance, add-back takes failed email payments only when **unlinked** (`combine.ts:157`) and takes the entry from the host rows (`:155`). With the row gone, neither path adds the amount.
**Contradiction with a declaration:** `/home/claude/ep-ref/08_HANDOFF.md:489-491` says that when the entry disappears the merge ends and the email payment counts again. No code does this: a set `linkedPaymentId` keeps holding the email payment whether or not the host row exists (`combine.ts:212-215`).
**Edit:** an edit that changes the amount or moves the date over 5 days ends an unlinked pair (`combine.ts:225-226`), so the email payment counts beside the entry; a linked one stays held (derived; host amount edit observed in H9).
**Reach:** observed for deletion; edit derived; "cancelled" is indistinguishable from deleted in this port (excluded by `ports/host.ts:22-27`).

### M04 · Which payments count, and for how much

| Site | Test | Callers |
|---|---|---|
|entry counts: `combine.ts:125`|not failed (overlay failed, or linked email payment not accepted, `:100-118`) and not flagged|`combineFacts`|
|email row exists: `combine.ts:301-330`|allocation not suspended; accepted: not reversed, and not merged unless linked; ended: one row on the last-held allocation; `scheduled` lifecycle → scheduled figure only; accepted attempt with `source 'scheduled'` → no row (`:316`); `withdrawn` → separate list|`cycleFacts`|
|held (not counted): `combine.ts:203-234`|accepted + linked: always. Else accepted, unlinked, `source ≠ manual`, with an entry that has no overlay changing it, counts, equal amount, ≤5 calendar days, not in `notLinkableTo`; greedy by date then id. No method or reference condition|`combineFacts`; `emailHeldByBilltap` (`:189-201`, used at `owner.ts:738`)|
|`billtapSide` `:237-266`|DD-45 settle table (reconciled host, or "an entry still settles")|`combineFacts` when no closure/balance/expected|
|same payment (receipt vs email): `relate.ts:162-175`|equal amount, confirmation numbers not conflicting; accepted: ≤5 days; scheduled/assumed: −2 days to +5 banking days; other lifecycles false|`owner.ts:528`|
|confirmation-number route `owner.ts:510-521`|equal number, any distance|`resolveReceived`|
|withdrawn/ended near `owner.ts:524-556`|equal amount, ≤5 days|same|
|receipt vs entry `owner.ts:419-431`|equal to the entry as corrected, ≤5 days; else `user_payment_differs`|received paths|
|scheduled notice `owner.ts:660-679`|named by id, or equal amount and (scheduled: **same date**; else ≤5); entry: ≤5|`resolveScheduled`|
|corrections `owner.ts:696-735`|confirmation/schedule id, else amount + watch period (not 5 days); pool excludes `withdrawn` (`:697`); entries already paired/linked excluded (`:736-741`)|`resolveCorrection`|
|copies `decide.ts:219`, `rules.ts:54`|`copyOf ≠ null` → mail `copy` → ignore|every claim|

**Observed** (gap in days; A and pE/B each 10000):

| Case | 1 | 5 | 6 | 8 |
|---|---|---|---|---|
|email + email (stored)|both count, total 20000|same|same|same|
|email A + entry (either order)|one, total 10000|one|both, 20000|both|
|receipt vs stored email|auto `R9.same_payment`|auto|ask `another_payment_email`|ask|
|receipt vs entry|auto `R9.user_payment`|auto|ask `receipt_differs`|ask|
|notice vs stored email|ignore `R8.same_payment`|ignore|notice: new attempt|notice|
|notice vs entry|ignore|ignore|notice: new attempt|notice|

Variants at gap 1: overlay `confirmed` with no amount → still paired; overlay carrying the **same** amount → both count; overlay failed → only the email payment; flagged entry → email counts, cycle `owing` with rem 0; email `source manual` → both; linked, linked+merged, or merged without link → entry only; linked and failed → nothing counts, rem 10000.
**Do the sites agree?** No, in scope: (i) combine pairs only `accepted`, unlinked, non-manual rows against overlay-free entries, while `heldPayment` matches against the entry **as corrected**; (ii) combine has no confirmation-number or banking-day condition; (iii) a schedule notice requires the exact date for a scheduled attempt while the receipt test allows −2/+5; (iv) two stored email payments are never merged by the arithmetic.
**Reach:** observed for the table; site list **enumerated** over `combine.ts`, `relate.ts`, `owner.ts`, `rules.ts`, `decide.ts` (I did not exercise every lifecycle × source × link combination: that part is derived).

---

## Group 2: closures and dated balances

### M05 · Shape of the closure and the balance

`records/records.ts:185-202`: `closedBy?` ∈ `nothing_due | settled_per_statement | skipped`; `closedAsOf?` civil date; `balanceAssertion? {amountCents, statementDate, decisionId|null}`; `closedRedacted` bool (required); `openRedacted? {paymentsToCheck}`.

| Change kind | Effect (`engine/state.ts`) |
|---|---|
|`set_closure`|sets `closedBy`; sets `closedAsOf` to `asOf` or **deletes** it (`:159-165`)|
|`clear_closure`|deletes `closedBy`, `closedAsOf` only (`:166-171`)|
|`set_balance_assertion`|replaces the whole assertion (`:154-158`)|
|(no clear-balance kind)|a balance is only replaced, or moved by `move_cycle_state`|

- `statementClosure(cs)` = `closedBy` is `settled_per_statement` or `nothing_due` (`decide.ts:445-447`).
- `statementClosureAsBalance` = `unclose` when a statement closure has a date (`:486-489`).
- `unclose` = `clear_closure`, plus `set_balance_assertion 0 @closedAsOf` only if a statement closure, dated, and no assertion or an assertion dated before `closedAsOf` (`:761-772`).

| Reason | Producer | Date | Expressible as dated balance |
|---|---|---|---|
|`nothing_due`|own statement $0 (`decide.ts:1076`)|`closedAsOf` if the statement has a statement/sent date|yes if dated; undated no|
|`settled_per_statement`|later statement $0 past due (`:1111`)|same (this path requires a date, `:1104`)|yes|
|`skipped`|user (declared, no producer)|none (nothing writes one)|no (`statementClosure` false)|
|`details_removed`|not a `closedBy` value: derived from `closedRedacted` (`combine.ts:364`), no producer|none|no|

**Both at once:** yes. Readers prefer the closure for the combined view (`combine.ts:141`). `balanceAsOf` for decisions takes the **later** of assertion date and statement-closure date (`decide.ts:453-460`).
**What is retained of the basis:** closure stores reason and date only: no payments, cycle amount or remaining. Balance stores figure and statement date only (`decisionId` is null in engine output). `expected` is a separate field. Which payments were reflected is re-derived from dates.
**Reach: enumerated.**

### M06 · When a closure is written, kept, lifted or converted

| Site (`decide.ts` unless noted) | Trigger and exact condition | Inputs read | Before → after; accompanying |
|---|---|---|---|
|`:1016-1020` zero, undated|$0 statement with no statement date|none|→ closure with no `closedAsOf`; `end_hold`|
|`:1021-1025` zero, covered|`combined(clear_closure + bal 0@date).remainingCents === 0`|host, attempts, overlays, allocations, date|→ closure @date (+ balance 0@date first when `replaceAssertion`, i.e. an older assertion exists); `end_hold`. **Flagged entries do not block** (rem, not settled, is tested)|
|`:1027-1029` zero, uncovered|otherwise|same + `closedAsOf`|→ balance 0@date; lifts a statement closure only if `closedAsOf < date`; no `end_hold`|
|`:1067-1073`|statement amount > 0 and not the same figure|closure reason, assertion date|lifts `nothing_due` (not `settled_per_statement`, not `skipped`); writes balance = amount if lifted or newer|
|`:1075-1076`|amount 0 and not `sameFigure` (`:1064-1065`)|closure date, assertion|calls zero (`nothing_due`)|
|`:1053`, `:1047-1052`|statement older than what the balance rests on (`olderThanBalance :480-483`)|`statementDate`, assertion, closure date|amount ignored: closure stands|
|`:1087-1113`|eligible $0 past due: template locator, digest = autoBasis, fresh stamp, owner certain; each earlier non-canceled occurrence with due < statement date|`combined.settled`, `cardTarget`, date|**settled** → no closure; possibly balance 0 (conditions `:1095-1097`: dated, not statement-balance card, no closure/redaction, counted payments > 0, rests on older). **Unsettled** → card `earlier_open` (statement-balance target or undated) else zero (`settled_per_statement`)|
|`:1124` past due|outcome `reopen` and `closedBy` set|claim|`clear_closure` (no conversion; balance already := past-due amount if dated); `end_hold`|
|`:1140` `correctionOutcome`|outcome `reopen` (only)|M08|`unclose`; `end_hold` for every correction outcome|
|`state.ts:186-200`|`move_cycle_state` (successor occurrence)|—|closure moved unchanged; old key cleared, `closedRedacted false`, `displacedAt`|
|`displace.ts:88-113`|key vanished, no successor|—|closure **kept**; `end_hold`, `set_displaced`|
|`store/kernel.ts:479-481`|revision raising|`closedBy === undefined`|reads only|

**Operations that leave an existing closure unexamined:** receipts (auto and ask), scheduled notices and reschedules, credits, `correct` / `alert` / `reconcile` / `review` outcomes (the decision **reads** it; `correct` leaves it), withdrawal (declared), allocation suspension/reallocation, any overlay write outside `reopen`, any host change, redaction (no code).
**Reach: enumerated** (every producer of the three closure/balance change kinds in non-test source).

### M07 · Reading a $0.00 statement

**Own cycle:** claim → owner `resolveStatement`: first occurrence with due ≥ claim date (`owner.ts:250-257`) → facts `statementFacts` (`decide.ts:378`) → `R7.statement` (`rules.ts:151`) → `statementChanges` (`:1032`): `apply_statement` (expected 0 when qualifying and not stale) → `amount === 0 && !sameFigure` → `zeroStatementChanges` → hypothetical `combineFacts` (`:1023-1024`) → closure or balance. No card, no effect.
**Next statement:** same, on cycle N, then the earlier-cycle loop (`:1079-1114`).
**Remaining** under the hypothetical = `max(0, 0 + addBack − counted payments with paidOn > date)` (`combine.ts:150-161`).

**Observed, fixed amount** (identical for `varies`):

| Stored before | Own statement → K | Next statement's $0 past due → K |
|---|---|---|
|nothing recorded|closure `nothing_due`|closure `settled_per_statement`|
|A covers / A partial 40|closure|**covers:** balance 0 only (cycle already settled); **partial:** closure|
|A failed **after** the date (B stands or not)|**balance 0** (rem 10000)|balance 0 (rem 10000)|
|A failed on / before the date, or no `endedOn`|closure|closure|
|only payment dated after, or on, the date|closure|balance 0|
|stored expected 10000 or user settledAmount, A covers|closure (settled amount removed)|balance 0 (they remain stored)|
|older closure (04-01)|new closure|**no change**|
|older closure and A failed after|`clear_closure` + balance 0|no change|
|newer closure (06-01) / newer balance (06-01)|`apply_statement` only|no change|
|older balance 5000 (04-01)|balance 0 **and** closure|closure; old balance 5000 retained|
|`skipped`|closure `nothing_due` replaces it|no change|
|`skipped`, A failed after|`skipped` kept **and** balance 0|no change|
|details removed (`closedRedacted`)|closure written|no change|
|flagged entry only|closure|closure|
|hold, nothing / hold, A covers|closure + `end_hold`|nothing: closure + `end_hold`; A covers: balance 0, **hold kept**|
|undated closure (tested for `unset`)|replaced by dated closure|no change|

**Estimated** (`settledAmount`) shown above. **Missing amount** (`unset`, owed 0): own statement gives the same forms; next statement usually writes nothing (K is already "settled" at 0 owed, and with no counted payment `:1097` blocks the balance); A covering/partial/on date/after → balance 0; A failed after with B standing → balance 0 (rem 10000); A failed alone → nothing; flagged only → closure.
**Reach: observed** (24 starting states per bill kind and statement), path **derived**.

### M08 · Reading a return, failure or cancellation

**Selection.** Facts `correctionFacts` (`decide.ts:507-529`): `cycle` = closed if `closedBy` set **or** combined `settled` (`:501-505`); `coverage` = `combined.settled` on a hypothetical state = the correction's own changes **plus** closure-turned-balance (`:517-518`); `dateKnown` false if (dated only by send time and after `balanceAsOf`) or an undated statement closure with a linked payment (`:521-523`); `target` = scheduled/assumed or accepted. First matching rule (`rules.ts`, in order): `already_ended` `:95` → ignore; `date_unknown` `:101` → reconcile; `failed.reopen` `:105` (closed, uncovered); `failed.correct` `:109` (closed, covered); `failed.reconcile` `:113` (link none, closed); `cancelled.reopen/accepted/correct` `:127-138`; `open.alert` `:140`.

| Outcome | Changes | Closure | Balance | Hold | Effect |
|---|---|---|---|---|---|
|correct|status, reverse, overlay if paired|kept|kept|`end_hold`|`payment_corrected` medium|
|reopen|same + `unclose`|cleared|0@closedAsOf if conversion applies|`end_hold`|`payment_reopened` high|
|alert|as correct|(none present)|kept|`end_hold`|`payment_failed` high|
|reconcile / review|**none** (card)|kept|kept|kept|`payment_needs_review` medium|

(`decide.ts:1137-1145, 735-750`.) Read order: the payment changes are built first, applied hypothetically with the closure converted, then the other payments are read through `combineFacts`.

**Observed** (A returned or cancelled; D = 04-28; "C after D" = another payment dated after D standing):

| Form | others | before D | on D | after D | sent-dated after D |
|---|---|---|---|---|---|
|closure or balance|none / B stands|correct, rem 0|correct, rem 0|**reopen → bal 0@D, rem 10000** (even with B standing)|reconcile, unchanged|
|closure or balance|C after D|correct|correct|**correct, form kept, rem 0**|reconcile|
|closure + older balance 5000|none / B|correct|correct|reopen → `clear_closure` + bal 0@D|reconcile|
|balance + hold|any|as balance, plus `end_hold` on correct/reopen; reconcile leaves the hold|
|undated closure|any|reconcile at every date|
|`skipped`|any|correct, `skipped` kept (skip is never converted), rem 0 at every date|
|details removed (`closedRedacted`)|any|correct, rem 0 at every date|
|no closure, settled by payments|alone, or C after D alone|reopen|reopen|reopen|reopen|
|no closure, settled|B stands|correct|correct|correct|correct|

For a cycle with no closure the date of the return does not matter. A return with no date cannot occur: the claim's `effectiveDate` is required (`records.ts:108`).
**Reach: observed**; the hold, `skipped`, details-removed and undated rows are condensed from the same run.

### M09 · Payment dates compared with a statement or balance date

All are civil-date string comparisons; no time-zone conversion happens at these sites.

| Site | Comparison | Missing date |
|---|---|---|
|add-back `combine.ts:155-158`|`paid <= asOf` (inclusive) and `ended > asOf` (strict)|ended missing → not added|
|later payments `combine.ts:159`|`paidOn > asOf`|—|
|`billtapSide` `combine.ts:252-261`|`x <= entry date` (orders entries, not statement)|—|
|zero lift `decide.ts:1028`|`closedAsOf < date`|no lift|
|replace `:1066`; `sameFigure` `:1064-1065`|`assertion.statementDate < statementDate`; `===`|false|
|`olderThanBalance` `:482`|`date < restsOn`|undated counts as older|
|unclose `:767`|`assertion.statementDate < closedAsOf`|`?? ''`|
|past due `:552`|`paidOn > statementDate`|undated → 0 subtracted|
|`dateKnown` `:522`|`sent` and `effectiveDate > asOf`|—|
|earlier cycles `:1088`|`dueDate >= statementDate ?? ownDue` → skip|own due date|
|earlier balance `:1097`|`restsOn < statementDate`|writes if none|

**Observed matrix** (balance 0@D; all 12 effective × ended cells): email failed and entry failed-by-overlay give identical results: rem 10000 only for (effective before **or equal**, ended **after**); every other cell rem 0, including ended missing. Withdrawn: rem 0 in all cells (no add-back, `:157` takes only the ended list; withdrawn rows are not in it). Routes that store no date (deleted entry, reallocation) never add back. Suspended allocations are excluded altogether (`:303`).
**Reach: observed** for the matrix, **enumerated** for sites in `combine.ts` and `decide.ts`.

---

## Group 3: from stored form to consumer

### M10 · How each stored form is read

**Order in `combineFacts`:** (1) entry rows with overlays/flags `:100-125`; (2) held/counted email `:128-135`; (3) **closure** `:141-146`; (4) **balance** `:150-161`; (5) expected (`settledAmount` wins, `:353-360`) `:162-165`; (6) BillTap side `:166-170`; then scheduled, owed, settled `:171-181`.

| Field | Closure (covered or not) | Balance 0, covered | Balance 0, uncovered | Details removed |
|---|---|---|---|---|
|`owedCents`|0|expected ?? host owed|same|0|
|`remainingCents`|0|0|sum of add-backs less later payments|0|
|`settled`|true, even with flagged entries|true unless flagged|false|true|
|`basis`|`closed`|`balance`|`balance`|`closed`|
|`countedPayments`|listed|listed|listed|listed|
|`totalsCents`|sum counted|sum counted|sum counted|0|
|`notYetScheduledCents`|0|0|rem − scheduled|0|

The reason is carried only in `EmailCycleView.closed.reason` (`app/types.ts:96`), not in `CombinedCycle`.

**Built consumers of the combined result:** `isClosed` (`decide.ts:501`), correction coverage `:518`, past-due counted payments `:540`, zero test `:1024`, earlier-cycle loop `:1090`; `isOpen` `relate.ts:73-77`, `windowOpens` `:88-90`, `matchAmount` `:247`, and through them cycle assignment in `owner.ts:286,317,324,333,449,482,620-627` and `decide.ts:346`.
**Other readers of a closure / balance:** `decide.ts:446,456,503,763,1068,1096,1124`; `relate.ts:249-250` (balance makes a cycle "statement-backed"); `decide.ts:844-845` (a balance stops variable settlement); `displace.ts:45-49`; `store/kernel.ts:481`; `state.ts:28-31`.
**Declared only, trace stops:** `cycleViews`, `billStatus`, `reminderPlans`, `attention`, `monitoringEvents`, `readLog`, `onChange` (`app/types.ts:188-195`), card delivery, notifications, history. `combineCycle` (`combine.ts:269-271`) is exported with no caller.
**Reach: enumerated** for built readers.

### M11 · Later events: closed (`settled_per_statement@05-11`) vs balance `0@05-11`

States: **covers** = A stands; **none** = nothing recorded; **failed** = A failed after 05-11 (closure shows rem 0; balance rem 10000).

| Event | covers / none | failed: closure | failed: balance | Differ by |
|---|---|---|---|---|
|new receipt 05-02|same (ask `another_payment_email` / `early_payment`)|ask `early_payment`|**auto**: create + allocate, rem stays 10000 (paid before 05-11)|open vs closed|
|new receipt 05-14|same ask|ask `early_payment`|**auto**, rem 0|open|
|same-confirmation receipt|same|ignore `kept_as_evidence`|same decision|figure only|
|scheduled 05-20|same: pending + `set_hold`|pending + `set_hold`|**notice**, no changes|open|
|past due $100 dated 05-01 (older)|same: ignore|ignore|ignore|figure only|
|past due $100 dated 05-20|both reopen → bal 10000@05-20 (closure also gets `clear_closure`)|reopen, high `payment_reopened`|**alert**, high `payment_failed`, no card|open vs closed|
|past due dated only by due date|same: reconcile|reconcile|**alert**|`paymentsHeld`/open|
|own statement 0 or 100 (older or newer)|same: `apply_statement`|same|same|figure only|
|next $0 past due, same date 05-11|same|`apply_statement`|also rewrites balance 0|`sameFigure`|
|next $0 past due 05-20|covers: closure unchanged; balance → **balance 0@05-20**|unchanged|**set_closure settled_per_statement@05-20**, balance 0@05-11 retained|K settled vs not (`:1092-1111`)|
|credit $100|same (covers: ask `refund_matches`; none: ignore)|ignore|ignore|figure only|
|return of A (05-13)|covers: both reopen → rem 10000 (closure also cleared and converted); none: reconcile|ignore `already_ended`|same|figure only|
|return with unknown number|same: reconcile|reconcile|**alert**|open|
|cycle replaced (displacement)|both moved or left identically (`state.ts:28-31`, `displace.ts:45-49`)| | |none|
|user actions; clock operations|no built entry point| | |—|

Card/effect for each row follow M12; rules at `rules.ts:95-200`. **Reach: observed**; `failed` closure/balance pairs are constructed states.

### M12 · How outcome, card, effects and holds are derived

- **Outcome:** from claim facts by the first matching rule (`decide.ts:598-611`), before any change is built. It is **not** derived from the change list and not from a before/after comparison of the cycle. Exception in kind: correction `coverage` uses a hypothetical after-state (`:517-518`), and `cycle` uses the before-state.
- **Card:** per outcome branch in `buildProposal` (`:713-753`); `statement` emits a card only for `earlier_open` (`:1105-1109`).
- **Effects:** pushed per branch: corrections `:1142-1144`; past due `:1131,1133`; reconcile/review `:741,749`; auto `:876,884,901`; scheduled `:1011`; multi-owner `:804,834`. **A statement pushes none**, even when it lifts a closure or writes a balance that changes the settled state.
- **Holds:** `endHold` (`:565-568`) emits only if instants are stored; called at `:874,896,992,1020,1025,1125,1141`, plus `displace.ts:92,112`.
- **Reactions to change kinds** `set_closure`, `clear_closure`, `set_balance_assertion`, `end_hold`: only `applyChanges` (`state.ts:154-182`). Enumerated by grep; nothing else in non-test source.
- **Operations with no decision** (host edit/delete, allocation move, undo): no built signal. `displace` returns a picker card with `effects: []` (`displace.ts:101-106`). The store raises revisions from record differences (`store/effects.ts:74`) but emits no event; `onChange` is declared (`app/types.ts:195`).
- **Declared:** D-016 (`/home/claude/ep-ref/D-016.md`) says a statement that takes a cycle from paid to owing raises `payment_reopened`, and caps a $0 balance at the known amount less standing payments. Neither is in code at this revision: the balance branch has no `min` with expected (`combine.ts:150-161`) and `statementChanges` pushes no effect.

**Reach: derived + enumerated.**

### M13 · Stored combinations

**Persistence:** `SCHEMA_VERSION = 1` (`records/records.ts:11`); a newer store is refused (`store/kernel.ts:129-130`); encode/decode per kind (`records/codec.ts:10-23`), no cross-field validation. `records.ts`, `codec.ts`, `store/effects.ts` are identical at f91, baa5 and the pinned revision: **same record shapes**. baa5 differs from pinned only in `decide, relate, owner, rules, replay, types` (`combine`, `state` identical); f91 differs in nearly all engine files.

| Combination | Producing sequence | Status |
|---|---|---|
|closure only|$0 statement, covered|producible|
|balance only|$0 statement after A's later-dated failure; past due|producible|
|closure + older balance|older balance, then uncovering next $0 past due (M07)|producible|
|closure@05-20 + balance@05-11|M11 newer $0 past due on an owing balance|producible|
|closure + balance, same date|`replaceAssertion` path `decide.ts:1025`|producible|
|`skipped` + balance 0|skip then own $0 with a later failure|`skipped` has no producer|
|undated closure|undated $0 statement|producible|
|closure + standing payment dated after the date|payment then statement, or later receipt|producible|
|closure + ended payment (ended after the date)|statement then a `correct` outcome with a later payment covering (M08)|producible|
|balance 0 + hold|uncovering zero writes no `end_hold`; a hold would have to exist already|no code writes hold instants|
|closure + hold|closure paths emit `end_hold`; `move_cycle_state` can carry|same|
|balance 0 + standing + ended|H5|producible|
|balance 0 + withdrawn|H1|needs an undo (no producer)|

**Excluded:** a closure with `closedAsOf` but no `closedBy` (both set and deleted together, `state.ts:159-171`); two balances on a cycle (single field). **Not excluded by any invariant:** every other pairing; the schema allows them.
**Same stored state from different histories:** balance 0@D from "failed then statement", "statement then reopen" and "older balance replaced"; `closed=nothing_due@D` with `{A accepted, B withdrawn}` from all 12 H6/H1 orders; a `skipped` overwritten by `nothing_due` leaves no trace.
**Next read / decision per shape:** M10 and M11.
**Observed in a readable store:** none. No code writes engine changes into a store, so **every shape is "only producible"**.
**Reach:** derived from the observed runs; the list of combinations is not proven exhaustive (**unresolved** for exhaustiveness).

---

## Group 4: observed results and tests

### M14 · Histories in every order

**Representation.** Statements, returns, failures, cancellations: real `decide()` + `applyChanges`. Payments A, B, C: **written directly** as an accepted `reported` attempt (confirmation `C<id>`) plus a live allocation on K, i.e. the rows `autoChanges` writes; this stands for a recorded payment, because `decide` at that position would often ask instead (noted per step: A auto 1197 / ask 1816 / ignore `no_owner` 3; B ask 1329 / auto 925; C auto 798 / ask 822). Undo/Remove (**declared**): `lifecycle withdrawn` + `withdrawnBy`, live allocations get `reversedAt`. User's entry = host payment `pE` on K (intent `settled`, host remaining 0, state settled); deletion = row removed. Displaced = `suspend_allocation` on B; reallocated = `reallocate` to N; reduced = hand edit of B's allocation to 4000. Entry endings: failed overlay (05-04), overlay amount 4000, host amount 4000, id in `openRedacted.paymentsToCheck`.
**Orders:** all permutations in which an item's ending follows the item (ret after rec; undo/remove after rec; remove after retB; delete after add; endings of B/pE after it).
**Dates:** A 04-20, B 04-25, C 04-30 (H1) / 05-12 (H2); A returned 05-03 / 05-13; B return/fail/cancel 05-04 / 05-14; C returned 05-06 / 05-15.
**Owed figure:** `owedCents` follows `combine.ts:143,173`: 0 when closed; 0 for own-statement balance states (expected 0 stored); 10000 for next-statement balance states (derived). The tables give `rem`.

**Final results, pinned revision**

| History | orders | final groups (rem, state, basis) |
|---|---|---|
|H1 / H2|30 / 30|one each: bal 0, **10000**, owing, balance|
|H5 of H1 / H2|12 / 12|one each: 10000 owing balance|
|H6/H1 no return; A never|12; 3|one each: closure `nothing_due`, 0, settled, closed|
|H6/H2 no return|12|**2**: (8) bal 0 rem 0; (4) closure `settled_per_statement` rem 0: `recB>undoB>stmtNext>recA`, `stmtNext>recA>recB>undoB`, `stmtNext>recB>recA>undoB`, `stmtNext>recB>undoB>recA`|
|H6/H2 A never|3|**2**: (2) closure: `recB>undoB>stmtNext`, `stmtNext>recB>undoB`; (1) bal rem 0: `recB>stmtNext>undoB`|
|H7/H1, H7/H2|60 / 60|one each: 10000 owing balance|
|H7/H1, A not returned|20|**2**: (15) bal rem 0; (5) closure: `recA>recB>retB>removeB>stmtOwn`, `recB>recA>retB>removeB>stmtOwn`, `recB>retB>recA>removeB>stmtOwn`, `recB>retB>removeB>recA>stmtOwn`, `recB>retB>removeB>stmtOwn>recA`|
|H7/H2, A not returned|20|**2**: (19) bal rem 0; (1) closure: `recB>retB>removeB>stmtNext>recA`|
|H8 B undone / standing, H1 and H2|630 / 180 each|one each: 10000 owing balance|
|H9 cancelled, failed (H1, H2)|30 each|one each: **20000** owing balance|
|H9 removed, displaced, reallocated, reduced (H1, H2)|30 each|one each: 10000 owing balance|
|H3 (entry 04-12 and 04-28; intent settled and partial; delete at every later position)|30 each|one each: 10000 owing balance|
|H5 of H3 / H4|12 each|one each: 10000|
|H9/H3 entry failed by overlay|30 per date|one: **20000**|
|H9/H3 overlay amount, host amount, flagged|30 each|one each: 10000|
|H4 and all H9/H4 (including entry failed by overlay)|30 each|one each: 10000|

**First divergences** (two orders that have read the same events disagree; finals converge unless listed above):
- Next statement (H2, H4, H5–H9): `rec X > stmtNext` → bal 0; `stmtNext > rec X` → closure `settled_per_statement` (X = A, B, C, or the entry: `addE>stmtNext` vs `stmtNext>addE`).
- H7/H1: `recB>stmtOwn>retB>removeB` → bal 0; `recB>retB>removeB>stmtOwn` → closure.
- H8/H1: `recA>stmtOwn>retA>recC` → bal 0; `recA>stmtOwn>recC>retA` → closure.
- H9/H3 overlay failed: `addE>stmtOwn>userFailedE` → closure, rem 0; `addE>userFailedE>stmtOwn` → bal 0, rem 10000 (the hand overlay triggers no re-evaluation).
- H1, H3 (other than above), H5/H1, H6/H1: none.

**Comparison revisions (same script).** baa5: finals and reachable set identical to pinned. f91: results depend on order much more. H1 **2** groups (20: bal 10000 owing; 10: closure, 0, settled); H5/H1 2 (8/4); H7/H1 2 (44/16); H9/H1 cancelled 2 (24: 20000; 6: closure); H3 04-28 2 (20/10); H2 **3** (16: no closure or balance, 10000 billtap; 7 closure 0; 7 bal 10000); H5/H2 3 (8: none, 0; 3: bal 10000; 1: closure 0); H4 04-28 3 (16/7/7).

**To rerun** (jest file under `src/`, importing `decide`, `applyChanges`, `combinedOf`, and `fixturesA` builders):
```ts
run(s, claim, day, obs) = decide({...s, observation:{id:obs,location:'inbox',verdict:verified(at(day))},
  events:[ev(0, interp('bnd-A1',[claim]))], copyOf:null, freshness:{sequence:1,fresh:true},
  calendar:{closuresAdded:[],closuresRemoved:[]}, homeZone:'America/New_York',
  now:{device:at(day), anchored:{at:at(day),source:'google_date'}}}) then applyChanges(s, p.changes, i);
  rename provisional ids "@i:n" to `${obs}:i:n` in attempts, allocations, overlays.
record(s,id,date) = push attempt({id,amountCents:10000,effectiveDate:date,confirmationNumber:'C'+id}), alloc('al-'+id,id,K,10000)
receipt/return = claim(kind,[loc(10000,'paid')],date,{conf:'C'+id})
ownZero = claim('statement',[loc(0,'statement_balance')],'2027-04-28')
nextZero = claim('statement',[loc(10000,'statement_balance'),tpl(0,'past_due','D1','loc-pastdue')],'2027-05-11')
withdraw(s,id,by) = lifecycle:'withdrawn', withdrawnBy:by; reversedAt on live allocations
addE/delE = set K's payments to [{paymentId:'pE',amountCents:10000,paidOn,intent}] with remainingCents 0,'settled' / [] with 10000,'open'
initial = {bindings:[binding({autoBasis:{templateId:'t1',digest:'D1'},statementSeen:true})],
  host:[bill({kind:'fixed',lastPaid:{amountCents:10000,paidOn:'2027-03-04'},occurrences:[occ('bill-A','2027-05-05',{owed:10000}),occ('bill-A','2027-06-05',{owed:10000})]})],
  cycles:[],attempts:[],allocations:[],overlays:[],pending:[]}
```
The read order is the permutation of the history's steps under the "after" rule above.
**Reach: observed**, under the stated representations.

### M15 · The two forms with the same payments

Constructed K states, identical but for the form; fixed 10000; forms `closure nothing_due@D` and `balance 0@D`, D = 04-28 and 05-11 (the run wrote the 04-28 closure as `nothing_due` and the 05-11 one as `settled_per_statement`; the combined view reads only that `closedBy` is set, `combine.ts:141, 364-365`).

| Payment set | Closure: owed / rem / settled / basis | Balance |
|---|---|---|
|P1 A, B standing|0/0/yes/closed|10000 / 0 / yes / balance|
|P2 A failed after D, B standing|same|10000 / **10000** / no|
|P3 A failed after, B withdrawn|same|10000 / 10000 / no|
|P4 A failed after, B absent|same|10000 / 10000 / no|
|P5a/b A failed on D, B standing → withdrawn|same|10000 / 0 / yes|
|P6a/b C after D standing → returned|same|10000 / 0 / yes|

Both dates give the same table. **Varies:** same. **Missing** (`unset`, owed 0) and stored `expected` absent/0/10000: only `owedCents` changes (expected ?? host owed; closed is always 0).
**Reached by events?** Balance with P1–P4, P6: the failed/returned shapes are reached in H-runs (P3 = H1; P2 = H5); closure with P1 and with a withdrawn B: H6. Closure with P6b: M08 `correct`. **Closure with A failed after D and no later cover: no decision path found that keeps it** (`reopen` converts it); it was built by hand. It can arise from a host or overlay change, which runs no decision (H9 overlay-failed: closure with `pE` failed 05-04). Withdrawn states need the declared undo.
**Reach: observed.**

### M16 · What the existing tests pin

**Baseline:** 35 suites, 1432/1432. **Method:** (i) grep and read of `engine/__tests__`; (ii) a copy with `decide.ts` instrumented to log, for every `decide` call, the cycle's stored form, the claim kind, the date relation and the rule (1431/1432; the one failure was the repo self-check reacting to my instrumentation). The log gives 98 distinct (kind, form, date-relation, rule) combinations.
**Independence:** fixture kits state "no expected value is computed from the code" (`engine/__tests__/fixturesA.ts:1-6`; `testing/storeSuite.ts` header says the same of its scenarios). `engine/__tests__/oracle.ts:1-8` is an independent oracle of the **outcome table only**, not of figures. `C18-10aa (1)` compares orders against each other (consistency, not a stated figure) and ended payments against generator logic.

| Test | Order | Stored form asserted | Asserts (figure / outcome / card / effects) | Expected values |
|---|---|---|---|---|
|`decideStatements.test.ts:26` S-12|own $0, no payment|`apply_statement`, `set_closure nothing_due`|no cards/effects|literal|
|`:89` S-14|next $0 past due|balance on an earlier paid cycle, `settled_per_statement` closure, exact records|rem, totals, no cards/effects|literal|
|`:243` **S-28 A**|statement 10-19 then past due, one email|none|ignore `not_contradicted`, no changes|literal|
|`:257` **S-28 B**|statement 10-21 then past due|balance 10000@10-21|reopen `past_due.reopen`, `payment_reopened` high, card|literal|
|`testing/storeSuite.ts:1399` **[S-28]**|store write of evidence-side records|—|raises nothing (a different item's S-28)|literal|
|`reviewCycle16.test.ts:54`|receipt, $0, return after|closure → reopen|rem 10000|literal|
|same describe (~`:61-72`)|return on D; sent-dated after|kept; reconcile|rem 0 / outcome|literal|
|`:74`|cancellation after|reopen|rem 10000|literal|
|`reviewCycle18.test.ts:2052-2100` S-75 A–H|return and statement, both orders|`expected`, balance, no closure|money per step|literal table|
|`:2087` S-75 E|zero, return, repeat zero|balance 0@10-28|rem 10000|literal|
|S-76 earlier-cycle (`:2153-2250`)|zero and return, both orders, 4 forms of transfer|balance 0@10-20|reopen; no cards/effects on the zero; money|literal|
|`:2255` S-76 own-cycle|both orders, dated|balance 0, no closure|rem 10000|literal|
|`:2296` older closed date vs newer zero|both orders|`clear_closure` + balance|rem 10000|literal|
|`reviewCycle18.test.ts:3594` C18-10aa(1)|160 generated states, all orders|seeded forms incl. closures, `skipped`|order equality and ended list|derived from orders/generator|
|`decideCombined.test.ts:80-110` S-67|return with/without link|closed before claim|outcome, rule, coverage, effects, figures|literal|
|`reviewCycle7` / `reviewCycle3:48-92`|return on settled-per-statement|closure + balance|not reopen; rem 0; reconcile when sent-dated|literal|
|`combined.test.ts:134-160, 180-275, 550-580` (S-42..S-54)|constructed facts|withdrawn (undo/remove), flagged, returns|arithmetic|literal|

**Closure with a payment returned after its date:** `reviewCycle16.test.ts:54,74` (reopen), `reviewCycle18.test.ts:2296` (with an **older** closure date) and the generated C18-10aa(1) (both `correct` and `reopen`).
**Not covered** (none found): deleted BillTap entry against any form (grep `delet|payments: \[\]` in `engine/__tests__` finds only unrelated uses); withdrawn (undo/remove) applied to a $0-derived closure or balance in either order (no engine entry point; only constructed arithmetic); displacement/reallocation of a payment against a $0 closure or balance in either order (displacement is tested on its own in `displace.test.ts`, not judged here for that pairing); user `skipped` followed by a $0 statement through `decide` outside the generator; entry failed by overlay before versus after a $0 statement.
**Reach:** combos **observed** via instrumentation; the table lists the main tests, not all 98 combinations' tests (**partial enumeration**: I did not read every assertion of every test that the log names). Line ranges marked `~` or given for a describe block are where the block lies, not each assertion.

---

## Cross-mission discoveries

1. Nothing persists engine changes, so no stored state is observable outside the engine (M13).
2. A linked pair plus entry deletion gives opposite results by form: no closure/balance → owes 10000 with A not counted; return then deletion under a balance → owes 0 (M03).
3. Declarations not performed by code at this revision: link ends when the entry disappears (M03); D-016's cap and `payment_reopened` for statements (M12); undo/remove/skip/redaction producers (M01); clock triggers.
4. Under a statement closure or $0 balance, a payment dated after D that stands "covers" an earlier payment's post-D return, so the form is kept and rem is 0; a payment dated on or before D does not (M08).
5. The next statement's $0 past due leaves a balance or a closure for K depending only on whether the payment was read first (M14).
6. A statement never emits an effect, even when it turns a paid cycle into an owing one (M12; H-runs).

## Coverage line

- **Source read:** `engine/{combine,decide,rules,owner,relate,state,displace,allocation,index,types}.ts` (the relevant ranges; not every line of `owner.ts`, `decide.ts`), `records/{records,schema,codec}.ts` (ranges), `store/{effects,kernel}.ts` (ranges and greps), `ports/host.ts` (whole), `app/types.ts` (ranges), `testing/storeSuite.ts` (greps), `engine/__tests__/{fixturesA,oracle}.ts` headers and the test ranges cited.
- **Searches:** non-test `*.ts` under `src/` for the change kinds, lifecycle/redaction/overlay terms, date fields, `combine*`, `applyChanges|displace(|replay(`, `isOpen|windowOpens|isClosed`; `engine/__tests__` for deletion.
- **Context/references:** `context/specs` (03 Undo/settlement lines, by grep), `/home/claude/ep-ref/08_HANDOFF.md` (cited lines), `D-014.md`, `D-016.md`.
- **Not read:** Git history; `04_DECISIONS.md` and `S3-DESIGN-NOTES.md` not relied on; nothing under other `items/`; no forbidden sources. `ls /tmp` once showed other folders' names; none was opened.
