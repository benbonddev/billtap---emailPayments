NOTE ON FILES: the Write tool refused `out/REPORT.md`, `out/FOLLOWUP.md` and `out/RESULT.md` (this session rejects subagent report files). The full report is below in place of those three files. Only two supporting files were written, in `/home/claude/billtap---emailpayments/items/FEAT-001-S3/fix-C18/dispatch/42-plan2-c3-g5/out/`: `REPRO-OUTPUT.txt` (printed output of every repro scenario, headed A1..H5) and `REPRO-HARNESS-last.ts.txt` (last harness version only; earlier probes were overwritten, so scenario inputs are described below).

=== RESULT ===
verdict: partial
Partial parts (all are boundaries of the repositories, not cold trails):
- M26: writers of `closedBy:'skipped'`, `closedRedacted`/`openRedacted`, hold instants, and the S6 mapping of `Change`s to records are outside `src`.
- M28: the reminder/notification consumer is outside `src`. Documentation location is given.
- M29 H1: whether the ingest layer can present the same statement to `decide` twice is not visible in `src`.
M24, M25, M27, M29 (engine level) are answered against their contracts.

=== FOLLOWUP (neutral missions) ===
1. (type A, outside `src` if available) From each place that stores a decision's `Change`s, trace how `set_closure`, `clear_closure`, `apply_statement`, `set_balance_assertion`, `set_hold`, `end_hold` and `move_cycle_state` become writes of `CycleState` fields. Include what writes `closedBy:'skipped'`, `closedRedacted`, `openRedacted`, `holdEndsAt` and `backupReminderAt`, and what a card action `skip` or `i_paid` writes.
2. (type H, outside `src` if available) Establish how an observation is recorded as processed and when `decide` can be called again for the same message or for an equal message (`ProcessedMessage`, `EmailFingerprint`, `copyOf`, `reevaluate`, `resume`).
3. (type J) Find every site that decides "this cycle is closed / open / settled". Known so far: `decide.ts:413-417`, `relate.ts:67-71`, `combine.ts:139/173`, `store/kernel.ts:481`, `facts` field `cycle`. Say whether they agree for a cycle with a $0.00 `balanceAssertion` and no `closedBy`.

=== REPORT: Group 5, statements, cycle balance and closures (M24-M29) ===
Revision: `/home/claude/billtap---emailpayments-src` at `f91b06bc17197723cd85dcfa5470a7666c38262e` (HEAD confirmed, tree clean). Paths are relative to `src/` unless prefixed `context/` or `design/`.
Reach words: observed / enumerated / derived / excluded / unresolved. "Repro" = granted reproduction in the disposable copy `/tmp/ep` (`npm ci`, `npx jest`); the roots were not touched. Scenario labels (A1, B2, H3A...) are headings in `out/REPRO-OUTPUT.txt`.
Claims kept apart: built (code), specified (03 spec, context only), available (consumer reachable).
Repro setup: `engine/__tests__/fixturesA.ts` helpers. Bill `bill-A` fixed $100, monthly. SEP `bill-A@2026-09-07` and OCT `bill-A@2026-10-15` both open. Directory-template binding (digest `D1`), fresh stamp, so `sets` is true. `run()` queues every proposal for the fixture's replay check (`fixturesA.ts:302-321`), so every repro decision also passed `replay` on outcome and rule ID.

SHARED STRUCTURE
- `decide` (`engine/decide.ts:100-135`) orders units by `KIND_RANK` (`engine/owner.ts:68-70`: statement 0, past_due 1, failed/returned 2, ...). It decides each unit against the state the earlier units left, applying `applyChanges` between units (`:123`, `:132`). `contextOf` stores the state before the claim (`:964-1004`).
- Nothing in `src` outside tests calls `decide`. S6 (change-to-record mapping, `cycleViews`), S4 (hold instants) and the host reminder engine are outside `src`.
  - `app/types.ts:189-192` only declares `cycleViews`, `reminderPlans`, `attention`.
  - `design/FEAT-001-S3-DESIGN-NOTES.md:14-19` and `:452-458` assign these to S4/S6.
- Statement ownership: the first occurrence due on or after the statement's date (`engine/owner.ts:181-190`). `refineUnit` (`decide.ts:494-497`) gives no owner when the owner's due date is before the statement's `effectiveDate`.
  - Caveat in the repro output: probe scenarios A5, A6, B5, C1, C2, C5 used an `effectiveDate` after every due date, so they show `R7.no_owner`/ignore. That is an artefact of my first undated attempt. The undated cases that matter are U1-U9, run with `effectiveDate` equal to the cycle's due date and `dateMeaning 'due'`.
- `statementDateOf` (`engine/relate.ts:151-153`) returns `effectiveDate` only when `dateMeaning` is `'statement'` or `'sent'`. Otherwise it is undefined.
- Date helpers in `decide.ts` (string comparisons):
  - `statementClosure` `:357-359` (`closedBy` is `settled_per_statement` or `nothing_due`).
  - `balanceAsOf` `:365-372` (later of assertion date and closure `closedAsOf`).
  - `balanceRestsOn` `:380-386` (later of own `statementDate` and `balanceAsOf`).
  - `olderThanBalance` `:392-395` = `restsOn !== undefined && (date === undefined || date < restsOn)`.
  - Consequence: same date is NOT older; an unreadable date is "older" whenever anything is rested on; with nothing rested on nothing is older.

M24 A PATH TRACE: `statementChanges` (reach: observed for the repro scenarios; enumerated for the branches inside the one function)
Entry: `buildProposal` case `'statement'` (`decide.ts:600-602`), only when the first matching rule is `R7.statement` (`rules.ts:151`, after `R7.unverified`, `R7.ambiguous`, `R7.no_owner` at `:148-150`).
Inputs: `StatementFacts` from `statementFacts` (`:293-303`), the claim, `res`, the pre-claim state, `env`.
- `statementAmount` `:280-286` picks the amount by card target.
- `qualifies` `:288-291`: a locator amount, or a template amount whose digest equals `autoBasis.digest`.
- `amount` is `qualifying_zero`, `qualifying`, `generic` or `none`.

Ordered path (`decide.ts`):
1. `sets` `:870-871` = qualifying amount AND `agrees` AND not `uncertain` AND (not a template binding OR stamp fresh).
2. A bare `apply_statement` change is created `:874-876`.
3. `statementDate = statementDateOf(claim)` `:878-879`.
4. `olderStatement` `:882-883`: a stored own `statementDate` exists and (new date undefined or earlier). It compares only the cycle's own `statementDate`.
5. `staleBalance = olderThanBalance(...)` `:887`: compares against own date, assertion date and closure `closedAsOf`.
6. If `sets && amount defined && !staleBalance` `:888-892`: `expected {amount, basis}` is written. Basis is `minimum_due` only for a minimum_due card target with a minimum-meaning amount, else `statement`. `minimumDueCents` is written only if a qualifying minimum_due amount exists.
7. `apply_statement` is pushed unless `olderStatement` `:893`. An older statement emits no `apply_statement`. A statement newer by own date but stale against an assertion or closure still emits one, carrying only `statementDate` (U5, M28i).
8. `clear_closure` `:897-899` when `expected > 0` and `closedBy === 'nothing_due'`. Only `nothing_due` is cleared; `settled_per_statement` and `skipped` are not.
9. `update_binding {statementSeen}` `:900`. It is emitted even for stale or older statements (A3, B3).
10. `set_closure nothing_due` with `asOf: statementDate` (when defined) `:901-905`, when `sets && qualifying_zero && !staleBalance`. It is followed by `endHold` (`:477-480`: emits `end_hold` only if the cycle record has `holdEndsAt` or `backupReminderAt`).
11. Earlier cycles `:906-930`. `zeroPastDue` = an explicit $0 past_due, USD, template locator with matching digest, fresh stamp, `!uncertain`, `agrees`. For each other occurrence in due order (`relate.ts:48-51`) due before `statementDate ?? ownDue` and `isOpen` (`relate.ts:67-71`):
    - Skip if `olderThanBalance(o, statementDate)` `:918`.
    - If `cardTarget === 'statement_balance'` or the statement is undated: emit an `earlier_open` card (actions `i_paid`/`not_yet`/`skip`; reason `earlier_open_date_unknown` if undated, else `earlier_open_minimum_only`) `:919-924`.
    - Otherwise: `set_closure settled_per_statement asOf statementDate` plus `endHold` `:925-927`.

`statementChanges` never emits `set_balance_assertion`, `set_settled_amount` or `set_hold`. It emits no effects, and its only card is `earlier_open`.

Branch table (repro, observed; "view" = `combinedOf`):
- A1 assertion $50@10-01 (statementDate 10-01), statement $100@10-01 (same day): `apply_statement` writes expected $100 (same day is not stale); assertion untouched. View: remaining $50, basis `balance`, owed $100. The assertion outranks `expected`.
- A2 same state, $0.00@10-01: `apply_statement` expected 0 plus `set_closure nothing_due asOf 10-01`. View: settled, basis `closed`; the assertion stays stored but is ignored.
- A3 same state, $100@09-30: only `update_binding`. Unchanged.
- A4 same state, $100@10-02: `apply_statement` (new date, expected $100); assertion untouched. View: remaining $50, basis `balance`.
- B1 `nothing_due` closure `closedAsOf` 10-01, statement $100@10-01: `apply_statement` plus `clear_closure`. View: open, basis `expected`, $100. No assertion is written.
- B2 same closure, $0.00@10-01 again: re-writes the same expected 0 and closure.
- B3 same closure, $100@09-30: only `update_binding`; stays settled.
- B4 same closure, $100@10-02: `clear_closure`; open at $100.
- B6/B7 `settled_per_statement` closure (`closedAsOf` 10-01) on the statement's own cycle, $100@10-01 or @10-02: `apply_statement` expected $100, no `clear_closure`. Still settled, basis `closed`.
- B8/B9 `nothing_due` with no `closedAsOf` and no `statementDate`, dated or undated $100: `clear_closure`; open at $100.
- Undated (U1-U9, nothing rested on):
  - U1 ($100): `apply_statement` with expected $100 and no `statementDate`.
  - U2 and U8 ($0.00): expected 0 plus `set_closure nothing_due` with no `asOf`; settled.
  - U3/U4 (+ $0 past due): `earlier_open_date_unknown` card for SEP, for any card target; no `set_closure` on SEP.
- Undated with something rested on: U5/U6 (assertion@10-01, no stored statementDate) give an empty `apply_statement` (no date, expected or closure). U7 (stored statementDate) gives no `apply_statement`, only `update_binding`.
- U9: `dateMeaning 'sent'` counts as dated.
- $0.00:
  - C3 (own cycle): expected 0 plus closure `nothing_due` with `asOf`.
  - C6 ($0 due + $0 past due): additionally `settled_per_statement` on SEP.
  - C9 (generic $0): date only.
  - M28i (stale balance): only `apply_statement {statementDate}`.
- C7: `statement_balance` card target with $0 past due gives an `earlier_open` card.
- C8: `minimum_due` card target gives expected = minimum $25 (basis `minimum_due`) plus `minimumDueCents`, and `settled_per_statement` on SEP.
- C10: an earlier cycle holding a newer assertion@10-05 is skipped (no closure, no card).

Tests per branch (`engine/__tests__/`):
- `decideStatements.test.ts`: `:23` S-12A, `:38` B, `:53` C (stale stamp), `:86` S-14, `:104` S-15A, `:117` B, `:130` C (card), `:196`, `:210`, `:228`.
- `reviewCycle11.test.ts:30,37`; `reviewCycle12.test.ts:76`; `reviewCycle13.test.ts` (two `it`s); `reviewCycle14.test.ts:42`; `reviewCycle6.test.ts` (undated `earlier_open`, assertion ends near `:80`); `reviewCycle5.test.ts:40`; `reviewCycle16.test.ts:46`; `reviewCycle17.test.ts:48`.
- No test found by grep (`same date|same day|closedAsOf|twice|again`) for: a statement dated the same day as a stored assertion (A1/A2) or closure (B1/B2/B6); `settled_per_statement` surviving a later positive statement (B6/B7).

Surprises:
- A stale `minimumDue` survives a newer statement that carries no minimum (`state.ts:149`; `decide.ts:891`).
- A newer positive statement does not displace an older assertion (A4).

Coverage: `engine/decide.ts` (36-160, 280-520, 573-1007), `relate.ts` 40-219, `owner.ts` 60-80 and 150-222, `rules.ts` 53-151 and 225-246, `state.ts`, `combine.ts` in full; tests named above; repro A1-A6, B1-B9, C1-C10, U1-U9.

M25 B CONTRACT: balance branch of `combineFacts` (reach: derived from the single implementation, `engine/combine.ts:95-180`; observed in repro)
Order of evaluation:
1. Rows `:98-136`. Counted BillTap rows are those not failed and not flagged `:123`. Counted email rows are accepted and not held by a BillTap row `:126-127`. `paidOn` is the overlay-corrected date for BillTap rows and the attempt `effectiveDate` for email rows (`:318`).
2. `if (f.closed !== undefined)` `:139-144` returns first: owed 0, remaining 0, `settled: true` (flagged payments are NOT checked), basis `closed`, `totalsCents` = counted sum, or 0 when `reason === 'details_removed'`.
3. Else balance (`:148-159`) if `balanceAsOf` exists; else expected `:160-163` (`floor0(expected - counted)`); else BillTap's side `:164-168`.

Balance rule, exact: `remaining = floor0(assertion.amount + addBack - sum(counted payments with paidOn > asOf))`, basis `balance`.
- `addBack` (`:153-156`) = failed BillTap rows with `paidOn <= asOf`, `failedOn !== null` and `failedOn > asOf` (corrected amount), plus failed or cancelled unlinked email rows with `paidOn <= asOf`, `endedOn !== null` and `endedOn > asOf`.
- Date by source:
  - Counted payment: `paidOn`.
  - Failed BillTap row: `failedOn` is the failed overlay's `failedOn`, or the linked pair's `endedOn` (`:98-101`, `:116`).
  - Failed or cancelled email row: the attempt's `endedOn` (`:323`).
  - Null failure date: adds nothing.
- Inclusivity at `asOf`:
  - A payment dated on `asOf` is not subtracted (strict `>`).
  - A payment dated on `asOf` and failed after `asOf` is added back.
  - A failure dated on `asOf` adds nothing back.
- `owedCents` = `f.expected?.amountCents ?? host.owedCents` (`:171`). Under the balance basis it reports expected, not the assertion (A1: owed $100, remaining $50).
- `settled = remaining === 0 && flaggedPayments.length === 0` `:173`. `notYetScheduledCents = floor0(remaining - scheduled)` `:176`.
- Facts from records (`cycleFacts` `:280-382`):
  - `expected` is `settledAmount` first (basis `user` read as `whole_bill`), else `cs.expected` (`:350-357`).
  - `balanceAsOf` = `{assertion.amount, assertion.statementDate}` (`:358-360`).
  - `closed` = `details_removed` if `closedRedacted`, else `{reason: closedBy}` (`:361-362`).

Closures: `combineFacts` receives only `reason`, so `nothing_due`, `settled_per_statement` and `skipped` are read identically. `details_removed` differs only in `totals 0` and wins over `closedBy` (test `combined.test.ts:1007`). `closedAsOf` is NOT an input to `combineFacts`. It is read only in `decide.ts` (`:365-372`, `:398-411`, `:640-642`).
Assertion plus closure on one cycle: the closure wins and the assertion is ignored by the view (A2, H1c-3).
Settled marking: `settled` true if closed (any reason) or `remaining 0` with no flagged payments. `decide.ts:413-417` `isClosed` = `closedBy !== undefined` OR combined settled. `relate.ts:67-71` `isOpen` = not canceled and not combined-settled.
03 text (context; `context/specs/BillTap-Email-Payment-Detection/03-Decisions-and-scheduling.md:161`, "Balance as of the statement"): "the cycle owes that amount less payments that took effect after the statement date; earlier payments are already in the balance and are never subtracted again, and processing the same statement again changes nothing. ... a return dated after the statement adds its amount back, and one dated on or before it is already in the balance. ... A newer statement replaces the assertion." Code and text differ on "processing the same statement again changes nothing" (see M29 H1c).
Tests (`combined.test.ts`): S-40 `:37-84` (same statement again `:59`); S-41 `:86-132` (return before / after / on the date / undated); S-42 `:134-178` A-F; S-51E `:446`; S-66 3, 4, 6, 11 (`:931,937,952,1007`).
No test found by grep for: assertion plus closure together in `combineFacts`; `settled_per_statement` or `skipped` read by `combineFacts`; null `failedOn` with `paidOn <= asOf`.
Surprise: the closed branch's `settled:true` ignores `flaggedPayments` (`:141`); the other branches require none flagged (`:173`).
Coverage: `combine.ts` in full; `combined.test.ts` S-40-S-42, S-66; `engine/types.ts:150-225`.

M26 D OUTCOME WRITERS (reach: enumerated for `src` by grep over all non-test files; outside-`src` writers unresolved)
Writers inside `src`, all via `Change`s interpreted in-`src` only by `applyChanges` (`state.ts:49-225`):
- `statementChanges` `decide.ts:867-931`: `apply_statement`, `clear_closure`, `set_closure nothing_due`, `set_closure settled_per_statement` (earlier cycles), `end_hold`. Entry: `decide` -> `decideUnit` -> `buildProposal` `:600`.
- `pastDueChanges` `:933-951`:
  - `set_balance_assertion` only when the claim has a statement date `:939`.
  - `clear_closure` if outcome `reopen` and the cycle has any `closedBy` `:940`.
  - `end_hold` `:941`.
  - Entry: `buildProposal` for unit kind `past_due` with `reopen`/`correct`/`alert` `:603-605`.
- `correctionOutcome` `:953-961`:
  - `set_attempt_status`, `reverse_allocation`, `put_overlay` (via `:314-350`).
  - On `reopen`, `unclose` `:635-645`: `clear_closure` plus `set_balance_assertion 0 @closedAsOf`, the assertion only when a statement closure is newer than the assertion or none exists.
  - `end_hold`.
- `autoChanges` `:711-758` and `variableSettlement` `:699-709`: `set_settled_amount` (`assumed_from_range`, `replacedCents`); `end_hold` at `:731` and `:752`.
- `scheduledChanges` `:827-865`: `set_hold` (`:848`, `:861`); `end_hold` on the cycle a rescheduled payment leaves `:845`.
- `displace` `engine/displace.ts:48-106`: `move_cycle_state` (`:67`), `end_hold` + `set_displaced` (`:81`, `:101`), `suspend_allocation`, `reallocate`. The caller is outside `src`.
- Store kernel `store/kernel.ts:479-483` only reads `closedBy === undefined` to choose which cycle revisions to raise.

Not written by any `src` code:
- `settledAmount.basis 'user'`: in the record domain (`records.ts:193`) and `Change` type (`engine/types.ts:168`), read at `combine.ts:353`.
- `closedBy 'skipped'`: record domain `records.ts:195`, `app/types.ts:96`. `Change.set_closure.closedBy` cannot carry it (`engine/types.ts:188`). Only `testing/storeSuite.ts:116` writes it.
- `closedRedacted` / `openRedacted`.
- `holdEndsAt` / `backupReminderAt`: only test fixtures (`testing/storeSuite.ts:1303`) and `end_hold` deletion. `set_hold` is a no-op (`state.ts:170-172`).
Unresolved, outside `src`: the S6 mapping of changes to records, the S4 hold instants, `act` for `skip`/`i_paid` (`app/types.ts:25-45`), and the Disconnect / Delete-email-data writers.
Documentation: `design/FEAT-001-S3-DESIGN-NOTES.md:376-386`, `:452-458`; spec `03...md:149` ("Skip closes it as skipped by the user").

User closure representation: `closedBy:'skipped'` with no `closedAsOf` and no `decisionId`. `closedBy` is a bare enum (`records.ts:187-199`); only `expected`, `minimumDue`, `settledAmount` and `balanceAssertion` carry `decisionId`. It is distinguishable only by value; `statementClosure` (`decide.ts:357-359`) tests for the two statement values. Engine behavior toward `skipped` (repro, observed):
- Statement with an amount (H4a, H4d): `apply_statement` writes; the closure is kept; the cycle stays settled.
- $0.00 qualifying statement (H4b): `set_closure nothing_due` overwrites `skipped`.
- Contradicting past-due claim (H4c, H4f): `set_balance_assertion` plus `clear_closure`, so the skip is removed. Pinned by `reviewCycle1.test.ts:156`.
- An earlier skipped cycle is not visited by a later zero-past-due statement (H4e): it is not `isOpen`.
- Cancellation of a scheduled payment keeps the skip (`reviewCycle3.test.ts:92`).

How `applyChanges` applies each (`state.ts`). It copies the arrays and every updated record. `updateCycle` starts from the stored `CycleState` or builds one from the host read, and throws if the occurrence is absent (`:33-46`, `:72-80`).
- `apply_statement` `:142-151`:
  - `statementDate` is kept if the change has none.
  - `expected` is overwritten (decisionId null) and `settledAmount` is deleted.
  - `minimumDue` is overwritten only if `minimumDueCents` is present.
  - It does not touch `balanceAssertion`, closure or holds.
- `set_balance_assertion` `:152-156`: overwrites wholesale, with no ordering check (ordering lives in `decide`: `pastDueFacts` `:456`, `unclose` `:640`).
- `set_closure` `:157-163`: overwrites `closedBy` (including `skipped`); sets `closedAsOf` if given, else deletes it.
- `clear_closure` `:164-169`: deletes `closedBy` and `closedAsOf`.
- `end_hold` `:173-180`: deletes both hold instants if either is present.
- `set_settled_amount` `:137-141`: overwrites.
- `move_cycle_state` `:184-199`: copies defined `MOVED_FIELDS` to `to` (overwriting), deletes them on `from`, sets `closedRedacted false` and `displacedAt`.
Tests: `displace.test.ts:103,114,225,233`; `reviewCycle10.test.ts:59,67`; `reviewCycle14.test.ts:42`.
Coverage: grep of all closure/assertion/hold field names and Change kinds over `src`; `decide.ts`, `state.ts`, `displace.ts`, `types.ts`, `records.ts:183-202`, `app/types.ts`, `store/kernel.ts:455-520`, `store/effects.ts`.

M27 C ASSUMPTION: exists as stated (reach: observed; non-mutation derived from the construction of `applyChanges`)
- `correctionFacts` (`decide.ts:419-442`) builds `after = applyChanges(state, [...linkedCorrectionChanges(...), ...statementClosureAsBalance(state, occ)], -1)` when `link === 'one'` (`:426-429`). It then reads `combinedOf(occ, after).settled` as coverage `covered` (`:430`).
- Inputs: the unchanged state; the correction's changes (`:314-350`: `set_attempt_status`, `reverse_allocation`, `put_overlay`); and `unclose` (`:398-401`, `:635-645`) when a statement closure with `closedAsOf` exists. So the engine already applies `clear_closure` plus `set_balance_assertion 0@closedAsOf` to a hypothetical state and reads it via `combineFacts`. Proposal index `-1` affects provisional IDs only (`state.ts:10-12`).
- Non-mutation: `applyChanges` slices the top-level arrays (`state.ts:50-54`) and copies updated records (`:56-80`). Nested objects are replaced, not edited; `delete cs.settledAmount` acts on the copy (`:147`).
- Repro (observed): `decide` on a deep-frozen state (return after a $0.00 closure) ran without error, gave `reopen / R6.failed.reopen`, and the input was byte-identical afterwards.
- Direct application:
  - `[clear_closure, assertion 0@10-14]` with the payment still counted: settled, remaining 0, basis `balance`; the original state stayed `closed`.
  - Adding the failure (`set_attempt_status`, `reverse_allocation`): remaining $100.
  - Clearing the closure without the assertion: basis `expected`, remaining 0, so the assertion is what keeps the date.
- Reach caveat: the frozen-input repro covered one payment and one cycle.
- Tests: `reviewCycle16.test.ts:54-91`, `decideCombined.test.ts:58-90`, `reviewCycle10.test.ts:40`. No test found asserting the input state is unmodified.

M28 A PATH TRACE: holds (reach: enumerated for `src`; consumer unresolved/outside, documented)
- Creators: only `scheduledChanges` emits `set_hold` (`decide.ts:848`, `:861`). It is a no-op in `applyChanges` (`state.ts:170-172`). Nothing in `src` sets `holdEndsAt` / `backupReminderAt`, so a hold is a proposed change that nothing in `src` realizes (instants are S4's: design notes `:14-19`, `:455`).
- `end_hold`: `endHold` (`decide.ts:477-480`) emits it only if the cycle record has a hold instant. Callers are `:731`, `:752`, `:845`, `:904`, `:927`, `:941`, `:957`, plus `displace.ts:81,101`. `applyChanges` deletes both instants. `statementChanges` does not emit it when the statement writes only `expected`, the date, a minimum, or nothing (M28d, e, g-OCT, h, i): the hold survives.
- Readers in `src`: `displace.ts:43-46`, `state.ts:174`, `decide.ts:479`. `combineFacts` does not read holds. `ReminderPlan.hold` is only a type (`app/types.ts:113-118`); `reminderPlans` is declared only (`:191`).
- Final consumer: outside the repositories. Documentation (context): `context/specs/.../07-BillTap-App-Integration.md:417-440` (the email module "schedules nothing itself"; `hold` moves the reminder to `backupAt`; nothing special gives the normal reminder); `03...md:73` ("Closing a cycle by any route ends every hold and backup reminder on it. When no claim qualifies, the normal reminder fires.").

$0.00 assertion and no closure (repro, observed):
- View: settled true, remaining 0, owed = host owed, basis `balance`. `isClosed` is true (`decide.ts:416`) and `isOpen` false (`relate.ts:69`), so a later zero-past-due statement skips it as an earlier cycle (`decide.ts:916`).
- `closed` in `EmailCycleFacts` is undefined (only from `closedBy` / `closedRedacted`, `combine.ts:361-362`). `store/kernel.ts:481` treats `closedBy === undefined` as open for revision raising. These tests disagree for this state.
- Only `unclose` (`decide.ts:642`) writes a $0 assertion, together with `clear_closure`. A $0 past-due claim never asserts: `R6.not_contradicted` (H1d-0; `rules.ts:146`; `contradicts = amount > after`, `decide.ts:464-467`). After a post-statement return, the add-back makes remaining > 0 (H1c-2: $100). A $0 assertion with no closure and remaining 0 comes from a state the engine does not itself produce (derived, not observed).
- With a hold present: a newer $100 statement writes `expected` and no `end_hold`; the view stays settled and the hold remains on a settled cycle (M28a, M28c). A newer $0.00 statement closes and ends the hold (M28b).
- Cards: none. Reminders: unresolved (outside `src`).

Statement left `expected`, minimum due and closure untouched: reached by a generic amount (C9, M28d), `sets` false (stale stamp, plain text disagrees, uncertain host), an older statement (M28h: only `update_binding`), a stale balance (M28i: `apply_statement {statementDate}` only), or undated with something rested on (U5-U7).
- Result: at most a `statementDate` write; no closure, no `end_hold`, no effects, no cards (except `earlier_open`). The view and any stored hold are unchanged.
- The statement date still moves the window-open date (`relate.ts:75-76`).
- M28i writes `statementDate 10-01` under an assertion@10-05, because `olderStatement` compares only the stored `statementDate` (`decide.ts:882-883`).
Tests: `reviewCycle5.test.ts:23,29`; `reviewCycle12.test.ts:61`; `reviewCycle4.test.ts:81`; `decideCorrections.test.ts:74`; `reviewCycle6.test.ts:96`; `displace.test.ts:103,114`. None found for a hold plus $0.00 assertion, or for a statement that leaves a hold in place.
Coverage: grep of `holdEndsAt|backupReminderAt|set_hold|end_hold|ReminderPlan|reminderPlans|attention` over `src`; `decide.ts`, `displace.ts`, `state.ts`, `combine.ts`, `relate.ts`, `store/kernel.ts:455-520`; documents above; repro M28a-i.

M29 H PRODUCER EXECUTION MODEL (reach: observed per history)
Each step is `decide` then `applyChanges` per proposal, against the state the previous step left. S6's real commit path is outside `src`.
- H1 same statement twice:
  - H1a ($0.00@10-01): the second run re-emits `apply_statement` and `set_closure`; state identical.
  - H1b ($100 + $0 past due): the second run emits `apply_statement` only; state identical.
  - H1c, a return between the two runs:
    1. Payment $100 on 10-12; $0.00 statement @10-14 closes the cycle.
    2. Return dated 10-20 gives `reopen / R6.failed.reopen` with `clear_closure` and assertion 0@10-14. View: remaining $100, basis `balance`.
    3. The same $0.00@10-14 statement re-run is not stale (same date). It re-writes expected 0 and `set_closure nothing_due asOf 10-14`. View: settled, remaining 0, basis `closed`. The returned $100 no longer shows as owed; a third run is identical.
    This contradicts 03 `:161` ("processing the same statement again changes nothing").
  - Ingest-side dedupe is outside `src`: records `ProcessedMessage` and `EmailFingerprint` (`records.ts:170,179`); `R1.copy` ignores copies (`rules.ts:54`, `mailOf` `decide.ts:149-153`); `copyOf` is supplied from outside.
  - H1d (past-due claim $50@10-20 over a paid cycle): the first run gives `reopen / R6.past_due.reopen` with a card and `payment_reopened high`. The second run gives `alert / R6.open.alert` (`rules.ts:139-144`) with the same assertion rewritten and a `payment_failed high` effect. State is identical, but each re-read raises a high-priority effect.
- H2 two statements, same date (same cycle): the later arrival wins on every field it writes. $100 then $0.00 gives closed (H2a); $0.00 then $100 gives open $100 with the closure cleared (H2b); $100 then $75 gives $75 (H2c); $75 then $100 gives $100 (H2d). Within one email as two events the result follows event index (H2e closed, H2f open $100; `decide.ts:91-97`).
- H3 $0.00 statement vs a later-dated return (payment $100 on 10-12; statement @10-14; return dated 10-20):
  - Statement first (H3A): closes, then the return reopens. Final: owes $100, basis `balance`, assertion 0@10-14.
  - Return first (H3B): the return gives `reopen` with nothing to clear, then the $0.00 statement @10-14 is not stale, so `nothing_due`. Final: settled, owes $0, basis `closed`.
  - The two orders end in different states, against 03's "a return dated after the statement adds its amount back".
  - Variants: a return dated 10-14 gives the same settled end state in either order (H3C, H3D). A $100 statement over the paid cycle leaves it settled, basis `expected` (H3E).
- H4 statement over a user's closure: see M26 (H4a-H4f).
- H5 replay: `replay` (`engine/replay.ts:24-62`) rebuilds the unit from `inputs.context` only and returns `{outcome, ruleId, facts}`, not changes, cards or effects.
  - For the three H3A decisions (statement, return, statement again), outcome, rule and facts matched the stored ones, directly and after a JSON round trip.
  - `StatementFacts` has no staleness field (`decide.ts:302`: `role`, `templateBinding`, `stampFresh`, `amount` plus common facts), so replay cannot distinguish a stale from a non-stale statement; their stored changes differ.
  - Nothing in `src` re-applies stored changes to a later state.
Coverage: `decide.ts`, `state.ts`, `replay.ts`, `rules.ts`, `fixturesA.ts:302-321`, `records.ts:170,179`; repro H1a-d, H2a-f, H3A-E, H4a-f, H5.

CROSS-MISSION DISCOVERIES
1. `statementChanges` never writes an assertion. Assertions come only from `pastDueChanges` and `unclose`. The assertion outranks `expected` in the view (`combine.ts:148`), so a newer positive statement leaves an older assertion in force (A4).
2. The closure outranks an assertion in the view, but `decide.ts` reads both dates. A same-date statement re-closes a cycle that a return reopened (H1c), while the assertion survives unused.
3. Every "not older" test is non-strict, so a same-date statement is a full writer in every branch (A1, B1, H2).
4. `closedBy` has no provenance (no `decisionId`, no actor). `skipped` is distinguishable only by value, and `set_closure` can overwrite it (H4b).
5. `isClosed`/`isOpen` (combined `settled`) and `store/kernel.ts:481` (`closedBy === undefined`) disagree for a $0.00 assertion with no closure.
6. Holds are never realized in `src`; every in-`src` hold effect is only a request to S4/S6.

PARTIAL MISSIONS
- M26 (outside-`src` writers) and M28 (reminder consumer): the code path ends at `Change` lists and the `app/types.ts` interface. Searches tried: grep of every field and Change kind over `src`; grep of `reminderPlans|ReminderPlan|attention|cycleViews`; reading `app/types.ts`, `store/*`, `ports/*`. Settling observation: the S6 `act`/commit code, the S4 hold scheduler, and the host reminder compiler (`notifications/...`, named only in `07...md:436-440`).
- M29 H1 ingest dedupe: needs the S6 ingest code.

Memory: no memory facts were used. Nothing new to save.

Files written: `/home/claude/billtap---emailpayments/items/FEAT-001-S3/fix-C18/dispatch/42-plan2-c3-g5/out/REPRO-OUTPUT.txt` and `/home/claude/billtap---emailpayments/items/FEAT-001-S3/fix-C18/dispatch/42-plan2-c3-g5/out/REPRO-HARNESS-last.ts.txt`. `REPORT.md`, `FOLLOWUP.md` and `RESULT.md` were not written because the Write tool refused them; their content is above.
