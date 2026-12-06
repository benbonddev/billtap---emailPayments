# Group 5 report: statement figures, balance assertions and closures (M22 to M26)

Revision read and run: `f91b06bc17197723cd85dcfa5470a7666c38262e` (confirmed with `git rev-parse HEAD` in
`/home/claude/billtap---emailpayments-src`). All `path:line` citations are relative to
`/home/claude/billtap---emailpayments-src/` and refer to that revision.

The three claims (CLAUDE.md) are kept apart. Everything in this report is **built**: code at the commit read, run in a
disposable copy. **Specified** (the specs under `context/specs/`) was not read for this dispatch; where a source comment
cites the spec ("03 ...", "A30" and so on) that is only a quotation of the comment. **Available** (whether a consumer can
reach any of this) is not established: the mapping from engine output to stored records is not in `src/engine` (see
FOLLOWUP.md).

## 0. How the cases were run

- Disposable copy: `/tmp/probe` (a `tar` copy of the source tree; `rsync` was not installed). `npm ci` was run there.
  Probe files live only under `/tmp/probe/src/engine/__tests__/zp/` (`harness.ts`, `scen.ts`, `m23.test.ts`,
  `m23b.test.ts`, `m23c.test.ts`, `m24.test.ts`, `m24b.test.ts`, `m25.test.ts`, `m26.test.ts`). Their full text is in
  Appendix C. Raw output is `/tmp/probe-out/M23.txt` to `M26.txt`; Appendix B is the same output, compacted.
- Entry points called: `decide` (`src/engine/decide.ts`), `applyChanges` (`src/engine/state.ts:49`), `combinedOf`
  (`src/engine/combine.ts:385`). `replay` and `displace` were not needed. Each email is its own `decide` call; each call's
  changes are applied with `applyChanges` before the next call (harness `step`, Appendix C).
- Fixtures: the existing helpers in `src/engine/__tests__/fixturesA.ts` (`bill`, `binding`, `claim`, `cycle`, `ev`,
  `interp`, `loc`, `tpl`, `occ`, `openOcc`, `verified`, `at`). Values chosen, common to all cases unless a case says otherwise:
  - Bill `bill-A`, "Acme Power", fixed amount, monthly, `cycleDays 30`, `captureComplete true`, `lastPaid` $100.00 on
    2026-09-04 (`fixturesA.ts:79-95`); no `cardTarget` unless a case says so.
  - Occurrences keyed `bill-A@<due>`, owed $100.00 (10000), `state open` (`openOcc`, `fixturesA.ts:59`). "NOV" is
    `bill-A@2026-11-15`, "OCT" is `bill-A@2026-10-15`.
  - Binding `bnd-A1` revision 1, sender and signing domain `acmepower.example`, `amountLocator 'Payment amount'`,
    `autoLevel 'auto'`, `statementSeen false` (`fixturesA.ts:99-119`). One binding, so every proposal's `candidates` is
    `[]`; the accepted signer is `acmepower.example`.
  - Verdict `verified(at(readDate))` (signer `acmepower.example`, selector `s1`) and `now = at(readDate)` (15:00:00.000Z).
    "Read date" is in each step title. Template freshness is fresh unless a variant says otherwise.
  - Amount claims use `loc(cents, meaning)` (label source) except where "template" is stated, which uses
    `tpl(cents, meaning, 'D1', locator)` with binding `autoBasis {templateId 't-acme', digest 'D1'}`.
  - Claim date meaning defaults: received and returned `payment`, statement and past due `statement`
    (`fixturesA.ts:169-173`). A "sent-dated" return has `dateMeaning 'sent'`. An "undated" statement is a statement whose
    effective date is the due date (Nov 15) with `dateMeaning 'due'`, so `statementDateOf` gives no date
    (`src/engine/relate.ts:151-153`).
  - Where a case says "paid" with no source I built two bases and report both: **E** (an email attempt: a decided receipt, or a
    stored accepted `PaymentAttempt` plus `Allocation`, called "E2" or "stored") and **B** (a BillTap entry: the occurrence in
    the host read has `state settled` and one payment `p-*`, built with `occ(..., {payments})`). Where results are
    identical I say so.
- Checks recorded on every `decide` call (179 calls over all probes): the `decide` argument (deep-frozen) did not change
  (compared by JSON before and after) and `applyChanges` did not mutate its input state. Both are `false` on all 179
  calls. No call threw. *observed*
- Provisional record ids: `decide` names new records `@proposal:local`; the harness renames them to
  `dec<step>.<proposal>:<local>` after each step (a stand-in for the store, not engine behaviour). Where a variant says
  "hold present", a `holdEndsAt` of 2026-11-20T00:00:00.000Z is injected on every stored cycle record before each step
  (`set_hold` is a no-op in state, `src/engine/state.ts:170-172`, so the engine cannot write one).

Existing tests run in `/tmp/probe`: the four files named in M22 (133 tests) pass. The full suite has one failure,
`scripts/__tests__/check.test.ts:318`, caused only by the probe file `zp/harness.ts` importing `fs` (repository check
rule R1). It is a property of the probe copy, not of the source. `npm run typecheck` passes on the clean copy.

Reach words: *observed* (a probe or test run showed it), *enumerated* (a search or full read shows the whole set),
*derived* (follows from code read, not itself run), *excluded*, *unresolved*.

---

## M22 · identifiers, writing sites, reading sites, tests

### M22.1 Identifier table

| Identifier | Exists | Where and shape |
|---|---|---|
| statement claim | yes | `ClaimView.kind` `'statement'` (and `'past_due'`), with `amounts[]`, `effectiveDate`, `dateMeaning` `'statement'/'due'/'sent'/'payment'/'scheduled'` (`src/engine/facts.ts`, `src/engine/types.ts`; builders `fixturesA.ts:176-186`) |
| statement date | yes | `statementDateOf(claim)`: `claim.effectiveDate` only when `dateMeaning` is `'statement'` or `'sent'`, else `undefined` (`src/engine/relate.ts:151-153`) |
| amount due | yes | amount with meaning `'due'` / `'statement_balance'`, chosen by `statementAmount(claim, bill)` (`decide.ts:873`); `facts.amount` is `'qualifying'`, `'qualifying_zero'`, `'generic'` or another value |
| `minimumDue` | yes | claim amount meaning `'minimum_due'` (`decide.ts:874`); stored `CycleState.minimumDue {amountCents, decisionId}` (`src/records/records.ts:188`); change field `apply_statement.minimumDueCents` (`state.ts:149`) |
| past due | yes | claim kind `'past_due'`, amount meaning `'past_due'` (`decide.ts:935`); rules `R6.past_due.*` (`rules.ts:117-125`) |
| template statement | yes | `Amount.source 'template'` with `templateDigest`, `locatorId` (`fixturesA.ts:153`); `StatementFacts.templateBinding`, `stampFresh` (`decide.ts:870`) |
| "eligible" past due | yes, a local `const` | `eligible` at `decide.ts:907-910`: explicit $0.00 `past_due` amount, source `template`, locator present, `autoBasis.digest` equal to the amount's `templateDigest`, stamp fresh, not uncertain, agrees. No exported identifier |
| `expected` | yes | `CycleState.expected {amountCents, basis 'statement'/'minimum_due'/'whole_bill'/'assumed_from_range', decisionId}` (`records.ts:187-189`) |
| `statementDate` | yes | `CycleState.statementDate` (`records.ts:186`); `apply_statement.statementDate` |
| `balanceAssertion` | yes | `CycleState.balanceAssertion {amountCents, statementDate, decisionId}` (`records.ts:199`); the engine writes `decisionId: null` (`state.ts:154`) |
| `set_balance_assertion` | yes | change kind (`types.ts:180`); applied `state.ts:152-156` |
| `closedBy` | yes | `'nothing_due' / 'settled_per_statement' / 'skipped'` in the record (`records.ts:195`); the engine's change type admits only the first two (`types.ts:188`) |
| `closedAsOf` | yes | `CycleState.closedAsOf` (`records.ts:198`) |
| `set_closure` / `clear_closure` | yes | change kinds (`types.ts:186-194`); applied `state.ts:157-169` |
| closure kinds | yes | `nothing_due`, `settled_per_statement` (statement closures, `decide.ts:357-359`); `skipped` appears in the record schema and `combine.ts:34` only, with no engine write (enumerated, M22.2 D) |
| `end_hold` | yes | change kind; emitted by `endHold` (`decide.ts:477-480`) only when `holdEndsAt` or `backupReminderAt` is stored; applied `state.ts:173-180` |
| `noticeSentAt` | yes | `PaymentAttempt.noticeSentAt`, set at `state.ts:120` when given. A payment-attempt field, not a cycle figure, not read by the statement path |
| a return's sent-time date | yes | `dateMeaning 'sent'` on the return claim; read by `correctionFacts` (`decide.ts:435-437`) |
| flagged payment | yes | `CycleState.openRedacted.paymentsToCheck: string[]` (`records.ts:200`); read at `combine.ts:347` as `toCheck`, surfaced as `flaggedPayments` |

*enumerated* (full read of `decide.ts`, `state.ts`, `combine.ts`, `relate.ts`, `owner.ts`, `records.ts`; greps below).

### M22.2 Every site that writes, replaces or removes a figure or closure, or decides a $0.00 closure

Searches run: `grep -rn "balanceAssertion\|closedBy\|closedAsOf\|closedRedacted\|paymentsToCheck" src --include=*.ts` outside
`__tests__`, and `grep -n "set_balance_assertion\|set_closure\|clear_closure\|unclose\|end_hold\|apply_statement"` in
`src/engine`. Results (*enumerated*):

**A. Writers of the stored fields. The only code that changes them is `applyChanges` in `src/engine/state.ts`.**

| Site | Effect |
|---|---|
| `state.ts:142-151` `apply_statement` | sets `statementDate` if given; sets `expected` if given and then **deletes `settledAmount`** (line 147); sets `minimumDue` if given. Never touches `balanceAssertion` or the closure |
| `state.ts:152-156` `set_balance_assertion` | **replaces** the assertion unconditionally with `{amountCents, statementDate, decisionId: null}`. No date comparison here |
| `state.ts:157-163` `set_closure` | sets `closedBy`; sets `closedAsOf` if `asOf` is given, **else deletes `closedAsOf`** (160-161) |
| `state.ts:164-169` `clear_closure` | deletes `closedBy` and `closedAsOf`. Leaves `expected`, `statementDate`, `balanceAssertion` |
| `state.ts:173-180` `end_hold` | deletes `holdEndsAt` and `backupReminderAt`, only if one is present |
| `state.ts:170-172` `set_hold` | no-op on cycle state ("S4's") |
| `state.ts:184-199` `move_cycle_state` (fields `state.ts:27-30`) | copies `statementDate`, `expected`, `minimumDue`, `settledAmount`, `closedBy`, `closedAsOf`, `balanceAssertion`, `closedRedacted`, `openRedacted`, `holdEndsAt`, `backupReminderAt` to the successor and deletes them on the source. Emitted by `displace` at `displace.ts:67`; whether a cycle holds state to move is `holdsEmailState` (`displace.ts:43-46`) |
| `state.ts:40` | a fresh cycle record made from the host read gets `closedRedacted: false` and none of the figure fields |

**B. Producers of those changes (the decide side).** Every `set_balance_assertion`, `set_closure`, `clear_closure` and
`end_hold` the engine can emit is built at one of these lines (*enumerated*, from the grep):

| Site | Change emitted and condition |
|---|---|
| `decide.ts:897-899` | `clear_closure` when this statement sets `expected` with amount > 0 and the stored closure kind is `nothing_due` (not `settled_per_statement`; not when `expected` is not set; `closedAsOf` is not consulted) |
| `decide.ts:901-905` | when `sets` (amount `qualifying` or `qualifying_zero`, `agrees`, not `uncertain`, and a template binding needs a fresh stamp; `decide.ts:869-871`) and `facts.amount === 'qualifying_zero'` and not `staleBalance`: `set_closure nothing_due` with `asOf` = the statement date if it has one (none if undated), then `endHold` |
| `decide.ts:878-886` | `expected` and `minimumDueCents` go on the `apply_statement` only if `sets` and an amount was chosen and not `staleBalance`; the `apply_statement` itself is emitted unless `olderStatement` |
| `decide.ts:906-929` | "eligible" template zero past due: for every earlier occurrence of the bill that is open, due before the statement date (or before the statement's own due date if undated), and not `olderThanBalance`: if `cardTarget === 'statement_balance'` or no statement date, an `earlier_open` card (`decide.ts:917-924`); otherwise `set_closure settled_per_statement` with `asOf` = statement date, then `endHold` (`decide.ts:925-927`) |
| `decide.ts:933-951` `pastDueChanges` | `set_balance_assertion {the past_due amount (0 if none), statementDate}` whenever the claim has a statement date (`decide.ts:939`); `clear_closure` when the outcome is `reopen` and the cycle has any closure (`decide.ts:940`); `endHold` (`decide.ts:941`) |
| `decide.ts:953-961` `correctionOutcome` | for a correction (return, failure, cancellation): when the outcome is `reopen`, `unclose(state, occurrence)` (`decide.ts:956`); then `endHold` (`decide.ts:957`) |
| `decide.ts:635-645` `unclose` | always `clear_closure`; plus `set_balance_assertion {0, closedAsOf}` if and only if the closure is `nothing_due` or `settled_per_statement`, has a `closedAsOf`, and the cycle has no assertion or an assertion dated **earlier** than `closedAsOf` (`decide.ts:640-642`; an equal date does not rewrite) |
| `decide.ts:398-401` `statementClosureAsBalance` | calls `unclose` on a scratch state to compute `coverage` (`decide.ts:431`); its changes are not emitted |
| `decide.ts:699-709` `variableSettlement` | writes `set_settled_amount`; reads `balanceAssertion` only to decline (`decide.ts:702`). Not a figure writer for this group |

**C. Where a $0.00 statement decides to close (`nothing_due`)** is the single site `decide.ts:901-905`, gated as above;
the rule row routing a statement to `statementChanges` is `R7.statement` (`rules.ts:148-151`). Earlier cycles are closed
only at `decide.ts:926`.

**D. Writers outside the engine** (*enumerated*): none in `src/store` or `src/app` production code.
`src/store/kernel.ts:481` only reads `closedBy` (`cycle.closedBy === undefined`, to collect open cycles);
`src/store/effects.ts:35, 43, 124-125` only classifies which cycle fields count as a change (`MANAGED_FIELDS`,
`BOOKKEEPING`); `src/testing/storeSuite.ts:116, 1316` set `closedBy 'skipped'` and `'settled_per_statement'` in test
fixtures. The only definition of `closedBy: 'skipped'` is `records.ts:195`; no engine or app code writes it
(*enumerated* for `src`; whether anything outside `src` writes it: *unresolved*).

**E. The staleness tests**:
- `balanceAsOf` (`decide.ts:365-372`): the later of the assertion's date and, when the closure is a statement closure,
  `closedAsOf`.
- `balanceRestsOn` (`decide.ts:384-390`): the later of the cycle's own `statementDate` and `balanceAsOf`.
- `olderThanBalance(date)` (`decide.ts:393-396`): true when something is stored and (`date` is undefined or `date <
  restsOn`). **An equal date is not older; an undated statement is older.**
- `olderStatement` (`decide.ts:879-880`): the claim's date is undefined, or earlier than the stored `statementDate`.

### M22.3 Every site the combined view reads the figures and closure from

*Enumerated* by the grep above. Reads in production code:

| Site | Read |
|---|---|
| `src/engine/combine.ts:280-382` `cycleFacts` | `expected` (`settledAmount` first, `combine.ts:350-357`); `balanceAssertion` into `facts.balanceAsOf {amountCents, asOf}` (358-360); `closedRedacted` / `closedBy` into `facts.closed {reason}` (361-362); `openRedacted.paymentsToCheck` into `toCheck` (347). `closedAsOf` is **not** read by the combined view |
| `src/engine/combine.ts:95-180` `combineFacts` | precedence (all *observed* in Appendix B): (1) `closed` set: remaining 0, `settled true`, `basis 'closed'`, `totalsCents` the counted payments (0 if `details_removed`), flags ignored (`combine.ts:139-146`); (2) else `balanceAsOf`: `remaining = floor0(assertion + addBack - sum(counted payments dated after asOf))`, `basis 'balance'` (`147-158`), where `addBack` is BillTap entries with `paidOn <= asOf` and `failedOn > asOf`, plus email payments not accepted, unlinked, `paidOn <= asOf` and `endedOn > asOf`; (3) else `expected`: `floor0(expected - sum(all counted))`, no date logic (`159-162`); (4) else the BillTap side (`163-166`). `settled = remaining === 0 && flaggedPayments.length === 0` (`173`). `owedCents = expected.amountCents ?? host.owedCents` (`171`), so an assertion does not change `owed` |
| `src/engine/combine.ts:385-389` `combinedOf` | wraps both for an engine state |
| `src/engine/decide.ts:365-396` | `balanceAsOf`, `balanceRestsOn`, `olderThanBalance` read assertion, closure, `closedAsOf` and `statementDate` |
| `decide.ts:413-417` `isClosed` | closed if `closedBy` is set, else `combinedOf(...).settled`; feeds the `cycle` fact (`decide.ts:420`) |
| `decide.ts:429-437` `correctionFacts` | `coverage` from `combinedOf` on a scratch state (`decide.ts:431`); `dateKnown` from `balanceAsOf` and `undatedStatementClosure` (`decide.ts:408-411`) |
| `decide.ts:640, 897` | the assertion's date and the closure kind, read before writing |
| `src/engine/relate.ts:67-71, 74-91, 106-116, 172` | `isOpen` (via combined `settled`); `windowOpens` (stored `statementDate`, else due date less 21 days, pushed to the day after the previous settled cycle's last counted payment); `watchEndsFor` (uses the next cycle's `windowOpens`); `matchAmount` (`relate.ts:172`: any of `expected`, `settledAmount`, `balanceAssertion` present) |
| `src/engine/displace.ts:43-46` | `holdsEmailState` reads every figure field and `closedBy` |
| `src/store/kernel.ts:481` | `closedBy === undefined` for the open-cycle set |

### M22.4 Owner resolution of a statement and of a past due (relevant to 9g and 9h)

`resolveStatement` (`src/engine/owner.ts:182-189`) picks the **first occurrence whose `dueDate >= claim.effectiveDate`**
(for a past due with none, the last one before it). `pastDueCycle` (`owner.ts:203-207`) keeps that occurrence for a past
due only if its due date is **before** the claim date, otherwise steps to the **previous** occurrence. Consequence
(*derived*, and *observed* in the owner fields of 9g and 9h): a statement and a past due of the same date D resolve to
different cycles whenever an occurrence is due on or after D: the statement to the first due on or after D, the past due
to the one before it.

### M22.5 Tests located (all pass; run with `npx jest` in `/tmp/probe`)

| Test | Location | What it sets up and asserts |
|---|---|---|
| S-12 A | `src/engine/__tests__/decideStatements.test.ts:23-36` | $100 fixed bill, a label-bound binding, a verified statement dated 2026-09-20 whose `due` amount is an explicit $0.00 (`make(labelBinding, loc(0, 'due'), true)`). Asserts rule `R7.statement`, owner one at OCT, change kinds `apply_statement`, `set_closure`, `update_binding`; `apply_statement` with `expected {0, 'statement'}`; `set_closure nothing_due` at OCT; no effects, no cards. Passes |
| S-14 | `decideStatements.test.ts:86-100` | October 1 template statement with `tpl(10000,'due')` and `tpl(0,'past_due')` (digest D1). Asserts `set_closure` on SEP with `closedBy 'settled_per_statement'`, `apply_statement` on OCT15 with `expected {10000,'statement'}`. Passes |
| S-42 E and F | `src/engine/__tests__/combined.test.ts:165-169` (E) and `171-177` (F), inside the `describe` at `134`; helpers `st`, `A`, `run` at `135-138` | A stored `balanceAssertion` on one occurrence (owed 10000) plus two accepted email attempts of $50 each (`A()`). E: a $10 attempt dated 2026-11-03 and assertion `{1500, 2026-11-10}` give remaining 1500, basis balance, totals 11000. F: adds a $10 attempt on 2026-11-11 and gives remaining 500, totals 12000. Both pass. They set the assertion directly in a stored `CycleState` and do not call `decide` |
| `reviewCycle13.test.ts:62-75` | `src/engine/__tests__/reviewCycle13.test.ts:62-75` (setup `19-25`, helper `readInOrder` `38-57`) | OCT, NOV, DEC $100 open occurrences, template binding with `autoBasis D1`. A $50.00 past due dated Nov 25 (read Nov 25) and a template statement dated Oct 20 with `tpl(0,'due')` (read Nov 26), read in both orders. Asserts that the cycle holding the Nov 25 assertion has `{settled false, remainingCents 5000}` in both orders and no `closedBy`. Passes |
| `reviewCycle16.test.ts:69-72` | `src/engine/__tests__/reviewCycle16.test.ts:69-72` (setup `paidThenClosed`, `32-50`) | $100 fixed bill due Nov 15; receipt Oct 26 decided and applied; statement Oct 28 with `loc(0,'due')` closes NOV as nothing due; then `correction(s,'returned','2026-11-02','sent').outcome` is asserted to be `'reconcile'`. Passes |

Coverage, M22: read in full `decide.ts`, `state.ts`, `combine.ts`, `relate.ts`, `owner.ts`, `rules.ts`, `facts.ts`,
`types.ts`, `displace.ts`, `replay.ts`, `index.ts`, `records.ts` (CycleState, Claim, PaymentAttempt), `ports/host.ts`,
`app/types.ts:89-96`; grep only in `store/kernel.ts`, `store/effects.ts`, `testing/storeSuite.ts`. Searches: the two greps
above and `grep -rn "closedBy" src`. Tests run: the four files, 133 passed. Not read: `context/specs`, the design documents.

---

## Reading the case tables

"Stored" columns give the cycle fields (`statementDate`, `expected`, `minimumDue`, `balanceAssertion {amount, date}`,
closure). "Combined" columns give `rem` (`remainingCents`), `settled`, `basis`, `owed` and the counted rows. `rule` is the
rule id from `src/engine/rules.ts`. Every proposal below has `owner = {kind owner, binding bnd-A1 rev 1, occurrence <key>,
early false}` unless it says `existing_attempt`; `candidates []`; no thrown error; no argument change (section 0). Full
per-step `changes`, `cards`, `effects`, `facts` and views are in Appendix B; the tables quote what each conclusion rests on.

Common branch for a decided email: `decide` (`decide.ts`) to owner resolution (`owner.ts:182-189` for statements and past
dues, `owner.ts:618-701` `resolveCorrection` for returns, `owner.ts:386-529` `resolveReceived` for receipts), to facts
(`correctionFacts` `decide.ts:419-442`, `pastDueFacts` `decide.ts:444-469`, statement facts `decide.ts:867-874`), to the
first matching row of `rules.ts` (R6.* `81-146`, R7 `148-151`), to the change builder (`statementChanges` `867-931`,
`pastDueChanges` `933-951`, `correctionOutcome` `953-961`), to `applyChanges` (`state.ts:49-225`).

---

## M23 · a newer statement after a $0.00 statement and returns

### C18-9a (paid $100 Oct 26; $0.00 statement Oct 28; returned Nov 2; statement Nov 6 with $135 due)

Built three ways on NOV only (`novOnly`): **E** decided receipt (Appendix B "9a E"), **E2** stored accepted attempt `att-1` $100
dated 2026-10-26 with an allocation (no receipt step; "9a E2") and **B** BillTap entry `p-1` ("9a B"). The three are
identical in every column except row ids.

| Step | rule / outcome | changes | Stored NOV after | Combined NOV after |
|---|---|---|---|---|
| start | | | `{}` | rem 10000, basis billtap (E: after the receipt rem 0, settled) |
| $0.00 stmt Oct 28 | R7.statement / statement | `apply_statement(stmtDate Oct 28, expected {0,'statement'})`, `update_binding(statementSeen)`, `set_closure(nothing_due, asOf Oct 28)` | expected {0}, stmtDate Oct 28, `closedBy nothing_due`, `closedAsOf Oct 28` | rem 0, settled true, basis **closed**, owed 0, totals 10000 |
| return $100 Nov 2 | R6.failed.reopen / reopen | fail the attempt (B: `put_overlay failed`) + `reverse_allocation`, `clear_closure`, `set_balance_assertion(0, Oct 28)` | adds `balanceAssertion {0, Oct 28}`; closure removed | rem **10000**, settled false, basis **balance**, owed 0, totals 0 |
| stmt Nov 6, $135 due | R7.statement / statement | `apply_statement(stmtDate Nov 6, expected {13500,'statement'})` only | stmtDate **Nov 6**, expected {13500}, assertion **still {0, Oct 28}** | rem **10000**, settled false, basis **balance**, owed **13500**, totals 0 |

Branches (`path:line`). Return: `rules.ts:107-110` R6.failed.reopen (facts observed: `cycle closed`, `coverage
uncovered`, `dateKnown true`), then `decide.ts:956` `unclose` (`635-645`): `clear_closure` and, since there is no assertion,
`set_balance_assertion {0, closedAsOf}` (`640-642`). Nov 6 statement: `staleBalance` false (`olderThanBalance`: `restsOn`
is Oct 28, Nov 6 is later); `sets` true, so `expected` is set (`decide.ts:881-884`); `decide.ts:897` does not fire (the
closure is already cleared). No statement path writes `set_balance_assertion` (its only producers are `decide.ts:642` and
`decide.ts:939`). In the combined view `combine.ts:147-158` (`balanceAsOf` present) comes before `expected`, so the $135
never enters `remaining` and shows only as `owedCents` (`combine.ts:171`). *observed*; that no other statement site writes
the assertion is *enumerated*.

### C18-9b (paid $60 Oct 20 and $40 Oct 26; $0.00 statement Oct 28; the $40 returned Nov 2; statement Nov 6 with $40 due; then the $60 returned Nov 10)

Built **E** (stored accepted attempts `att-60` and `att-40` with allocations `al-60`, `al-40`), **B** (BillTap entries `p-60`, `p-40`,
payment `intent 'partial'`) and **B2** (`intent 'settled'`). B and B2 gave identical results; E identical except ids.

| Step | rule | changes | Stored NOV | Combined NOV |
|---|---|---|---|---|
| start | | | `{}` | rem 0, settled, basis billtap, totals 10000 |
| $0.00 stmt Oct 28 | R7.statement | `apply_statement`, `update_binding`, `set_closure(nothing_due, Oct 28)` | expected {0}, stmtDate Oct 28, closed nothing_due asOf Oct 28 | rem 0, settled, closed, totals 10000 |
| $40 returned Nov 2 | R6.failed.reopen | fail `att-40` + reverse (B: `put_overlay p-40 failed Nov 2`), `clear_closure`, `set_balance_assertion(0, Oct 28)` | assertion {0, Oct 28}, no closure | rem **4000**, not settled, basis balance, owed 0, totals 6000, row `att-60=6000@Oct 20` |
| stmt Nov 6, $40 due | R7.statement | `apply_statement(stmtDate Nov 6, expected {4000})` | stmtDate Nov 6, expected {4000}, assertion still {0, Oct 28} | rem **4000**, basis balance, owed 4000, totals 6000 |
| $60 returned Nov 10 | R6.open.alert / alert | fail `att-60` + reverse (B: `put_overlay p-60 failed Nov 10`); no closure or assertion change | unchanged | rem **10000**, not settled, basis balance, owed 4000, totals 0, no rows |

Branches: the $40 return as 9a. The $60 return lands on an open cycle (the combined view is not settled; `isClosed`
`decide.ts:413-417`), so rule `R6.open.alert`, and `correctionOutcome` with outcome `alert` skips `unclose`
(`decide.ts:956`). Combined view: the $40 (`paidOn Oct 26 <= asOf Oct 28`, `failedOn Nov 2 > asOf`) is added back
(`combine.ts:149-152`); after the second return the $60 (`paidOn Oct 20`, `failedOn Nov 10`) is added back too:
0 + 4000 + 6000 = 10000. *observed*.

### C18-9c (as 9a, then paid $100 Nov 4; statement Nov 6 with $150 due)

Built **E** (receipt Oct 26 decided, $0.00 stmt, return Nov 2, receipt $100 Nov 4 decided, statement Nov 6 $150) and **B**
(BillTap entry `p-1` Oct 26; after the return the host read is changed to carry `p-2` $100 Nov 4 with the occurrence
`settled`; this models the user marking a payment, and is a harness step, "host read changes").

| Step | rule | changes | Stored NOV | Combined NOV |
|---|---|---|---|---|
| through the return Nov 2 | as 9a | as 9a | assertion {0, Oct 28}, expected {0}, stmtDate Oct 28 | rem 10000, balance, totals 0 |
| receipt $100 Nov 4 (E) | R9.auto / auto | `create_attempt`, `allocate` to NOV | unchanged | rem **0**, settled true, basis balance, owed 0, totals 10000, row `email:dec4.0:0=10000@Nov 4` (counted: after asOf Oct 28) |
| host read gains `p-2` $100 Nov 4 (B) | | | unchanged | rem 0, settled true, basis balance, row `billtap:p-2=10000@Nov 4` |
| stmt Nov 6, $150 due | R7.statement | `apply_statement(stmtDate Nov 6, expected {15000})` | stmtDate Nov 6, expected {15000}, assertion still {0, Oct 28} | rem **0**, settled **true**, basis balance, owed **15000**, totals 10000 |

*observed*: with the assertion left at {0, Oct 28}, `remaining = 0 + 0 - 10000` is floored to 0 (`floor0`, `combine.ts:136`)
and the $150 figure shows only as `owed`. With no assertion the `expected` arm (`combine.ts:159-162`) would give
15000 - 10000 = 5000 (*derived*; 9d-2 shows that arm running).

### C18-9d (a stored statement figure; a payment taking effect on or before that statement's date that fails after it)

The case leaves the sequence open, so these were built. **9d-1 (primary): the figure is an assertion written by a past due.**
OCT and NOV occurrences (`octNov`). A $100 payment on OCT; a past due of $35.00 dated Oct 28 (read Oct 28, or Oct 29 for the
stored builds) writes `balanceAssertion {3500, Oct 28}` on OCT; then the return of the payment, claim dated Nov 2.

| Payment build | Past due step | Return step (Nov 2) | Combined OCT after the return |
|---|---|---|---|
| E decided: receipt $100 read Oct 20 | R6.past_due.reopen: `set_balance_assertion(3500, Oct 28)` (no closure to clear), card `past_due_after_payments`; combined rem 3500, basis balance, totals 10000 | R6.open.alert, owner `existing_attempt dec1.0:0`: fail + `reverse_allocation` | rem **13500**, balance, totals 0 |
| E stored: accepted attempt dated Oct 10 | same | R6.open.alert, but the owner is **`bill-A@2026-11-15` with `link none` and `changes: []`**; the attempt stays accepted | rem **3500**, row `email:att-1=10000@Oct 10` still counted |
| E stored: attempt dated Oct 20 | same | R6.open.alert, owner `existing_attempt att-1`, fail + reverse | rem **13500** |
| E stored: attempt dated Oct 28 (the statement date) | same | as Oct 20 | rem **13500** |
| E stored: attempt dated Oct 29 (after the past due) | **R6.not_contradicted / ignore**, `changes []` (`contradicts false`); no assertion stored | R6.failed.reopen (cycle closed), fail + reverse | rem 10000, basis billtap, no assertion |
| B: BillTap entry `p-1` $100 Oct 20 | R6.past_due.reopen, assertion {3500, Oct 28} | R6.open.alert, `put_overlay p-1 failed Nov 2` | rem **13500**, balance, totals 0 |

Why the Oct 10 return is not tied to the payment (*derived*, consistent with the observed owner and `link`): the watch period
for a mark ends at the later of the next cycle's window opening and mark + 14 days, capped at mark + 35
(`relate.ts:106-116`); the next cycle's window opens at its stored `statementDate`, else 21 days before due, pushed to the day
after the previous settled cycle's last counted payment (`relate.ts:74-91`). For a mark of Oct 10 that is Oct 25, so a return
claim dated Nov 2 falls outside; for Oct 20 it is Nov 3 and for Oct 28 it is Nov 11. When the return is linked, the add-back
(`combine.ts:149-152`) gives 3500 + 10000: the payment's `paidOn <= asOf` (Oct 20 and Oct 28 both qualify, the comparison is
`<=`) and its `endedOn` Nov 2 is after asOf. A payment dated after asOf (Oct 29) is outside the assertion, and the past due
is ignored as not contradicting.

**9d-2, no assertion; the figure is `expected`** (NOV only): receipt $100 dated Oct 26, Oct 28 or Oct 29 (read the same day);
statement dated Oct 28 with $135 due; return Nov 2. After the statement: `expected {13500}`, `statementDate Oct 28`, no assertion;
rem **3500**, basis expected, totals 10000. After the return: rem **13500**, basis expected, totals 0, **identical for all three
payment dates** (`combine.ts:159-162` takes `expected` less all counted payments and has no date logic). *observed*.

Coverage, M23: read `decide.ts`, `state.ts`, `combine.ts`, `relate.ts`, `owner.ts`, `rules.ts` as above; searched the writers of
`balanceAssertion`; ran probes `m23.test.ts`, `m23b.test.ts`, `m23c.test.ts` (9a x 3 builds, 9b x 3, 9c x 2, 9d-1 x 6, 9d-2 x 3),
raw output `/tmp/probe-out/M23.txt` (851 lines).

---

## M24 · a statement read again, a closure lifted, older or amount-less statements

### C18-9e (the same statement read again after a return reopened the cycle)

Built E ("9e E"), B ("9e B") and a $135 variant ("9e S").

| Step | rule | changes | Stored NOV | Combined NOV |
|---|---|---|---|---|
| receipt Oct 26 (E) | R9.auto | create attempt, allocate | `{}` | rem 0, billtap |
| $0.00 stmt Oct 28 | R7.statement | `apply_statement`, `update_binding`, `set_closure(nothing_due, Oct 28)` | closed nothing_due asOf Oct 28, expected {0} | rem 0, closed |
| return Nov 2 | R6.failed.reopen | fail + reverse, `clear_closure`, `set_balance_assertion(0, Oct 28)` | assertion {0, Oct 28}, no closure | rem 10000, balance |
| the same $0.00 stmt read again (Nov 3) | R7.statement | `apply_statement(stmtDate Oct 28, expected {0})`, **`set_closure(nothing_due, Oct 28)`** (no `update_binding`: the binding has seen a statement) | **closure nothing_due asOf Oct 28 and assertion {0, Oct 28} both stored** | rem **0**, settled **true**, basis **closed**, owed 0, totals **0** (the returned payment is not counted) |
| read a third time (Nov 4) | R7.statement | same changes | same | same |

*observed*, E and B identical. Branch: `staleBalance` is false for an equal date (`decide.ts:393-396`: `date < restsOn` is false
at equality; `restsOn` is Oct 28 from both `statementDate` and the assertion), `sets` is true and the amount is
`qualifying_zero`, so `set_closure` is emitted again (`decide.ts:901-903`). Nothing in this path removes the assertion, so after
the re-read the cycle holds both; the combined view reads `closed` first (`combine.ts:139-146`).

Variant 9e S ($135 statement of Oct 28 read first, accepted $100 of Oct 26, return Nov 2, same statement read again): no closure
is involved. Statement: expected {13500}, rem 3500 (basis expected); return: R6.open.alert, rem 13500; re-read: `apply_statement`
only, rem 13500. *observed*.

### C18-9f (a stored $0.00 "nothing due" closure of date D, then a verified statement of date D stating $50 due)

Stored: `closedBy nothing_due`, `closedAsOf` D = Oct 28, `expected {0,'statement'}`, `statementDate Oct 28` (the state a $0.00
statement leaves). Statement dated Oct 28 stating $50.00 due, read Oct 29 (Appendix B "9f-1" to "9f-7").

| Variant | Statement step changes | Stored NOV after | Combined NOV after |
|---|---|---|---|
| 9f-1: no payments | `apply_statement(stmtDate Oct 28, expected {5000,'statement'})`, **`clear_closure`**, `update_binding` | expected {5000}, stmtDate Oct 28, **no closure, no assertion** | rem **5000**, basis expected, owed 5000 |
| 9f-2: accepted $100 dated Oct 26 | same | same | rem **0**, settled **true**, basis expected, owed 5000, totals 10000 |
| 9f-3: accepted $30 dated Oct 29 (read Oct 30) | same | same | rem **2000**, basis expected, totals 3000 |
| 9f-4: closure is `settled_per_statement` (asOf Oct 28) | `apply_statement(... expected {5000})`, `update_binding`; **no `clear_closure`** | expected {5000} **and the closure still stored** | rem **0**, settled, basis **closed**, owed 0 |
| 9f-5: `nothing_due` closure with no `closedAsOf` | as 9f-1 | as 9f-1 | rem 5000, basis expected |
| 9f-6: decided: $0.00 stmt Oct 28, then $50 stmt Oct 28 | second step: `apply_statement`, `clear_closure` | as 9f-1 | rem 5000 |
| 9f-7 (B): closure plus BillTap entry $100 Oct 26 | as 9f-1 | as 9f-1 | rem 0, settled, basis expected, totals 10000 |

Branch: not older (`olderThanBalance` false at equal date), `sets` true, so `expected = {5000}` (`decide.ts:881-884`); then
`decide.ts:897-899` fires because `expected.amountCents > 0` and `closedBy === 'nothing_due'` (kind only; `closedAsOf` is
irrelevant: 9f-5). No `set_balance_assertion` is emitted, so none is stored; the combined view falls to the `expected` arm
(`combine.ts:159-162`), which counts every payment regardless of date. For `settled_per_statement` the test at `decide.ts:897` is
false: `expected` is set and the closure stays (9f-4). *observed*; that `decide.ts:898` is the only `clear_closure` producer in
`statementChanges` is *enumerated*.

### C18-9g

**(i) an older statement, as in `reviewCycle13.test.ts:62-75`** ("9g-i notice first" and "9g-i statement first", built as the
test builds it: OCT, NOV, DEC occurrences, template binding D1, past due $50.00 dated Nov 25, template statement dated Oct 20 with
`tpl(0,'due')`).

| Order | Step | rule / outcome | changes | Stored NOV after | Combined NOV after |
|---|---|---|---|---|---|
| notice first | past due Nov 25 (read Nov 25) | R6.open.alert / alert, owner NOV | `set_balance_assertion(5000, Nov 25)` | assertion {5000, Nov 25} | rem **5000**, balance, owed 10000 |
| | template stmt Oct 20, $0.00 (read Nov 26) | R7.statement | `apply_statement(stmtDate Oct 20)` **only** (no `expected`, no closure), `update_binding` | stmtDate Oct 20, assertion {5000, Nov 25}, no closure | rem **5000**, balance |
| statement first | stmt Oct 20, $0.00 (read Nov 26) | R7.statement | `apply_statement(Oct 20, expected {0})`, `update_binding`, `set_closure(nothing_due, Oct 20)` | expected {0}, closed nothing_due asOf Oct 20 | rem 0, closed |
| | past due Nov 25 (read Nov 25) | R6.past_due.reopen / reopen, card `past_due_after_payments` | `set_balance_assertion(5000, Nov 25)`, `clear_closure` | stmtDate Oct 20, expected {0}, assertion {5000, Nov 25}, no closure | rem **5000**, settled false, balance, owed 0 |

Both orders end at rem 5000, not settled, no closure, on NOV; only `owed` differs (10000 against 0, because `expected {0}` is
stored in the statement-first order). OCT and DEC are untouched (rem 10000, basis billtap). The test's own assertion is the same
remaining. *observed*. Branch: the past due owner: `owner.ts:182-189` gives DEC (first due on or after Nov 25), then `pastDueCycle`
(`owner.ts:203-207`) steps to NOV (*derived*, *observed* in the owner field). The statement's owner is NOV (first due on or after
Oct 20). Older statement: `olderThanBalance(Oct 20)` is true because `restsOn = Nov 25` (`decide.ts:384-396`), so no `expected` and
no closure; `olderStatement` is false (no stored `statementDate`), so `apply_statement` is emitted with the date only
(`decide.ts:879-886`).

**(ii) a newer statement that sets no amount** (statement dated Nov 6, no amount claim, read Nov 6):

| Build | State before | Result of the statement | After |
|---|---|---|---|
| (a) receipt Oct 26, $0.00 stmt Oct 28 closes | closed nothing_due asOf Oct 28, rem 0 | `apply_statement(stmtDate Nov 6)` only | stmtDate Nov 6, **closure unchanged (nothing_due asOf Oct 28)**, expected {0}; combined **closed, rem 0**, totals 10000 |
| (a) extra: then return $100 Nov 8 | | R6.failed.reopen: `clear_closure`, `set_balance_assertion(0, Oct 28)` | stmtDate Nov 6; rem 10000, balance |
| (a2) the statement carries a due label with no readable cents | as (a) | same as (a) | same as (a) |
| (a3) the statement carries only a generic-source $75 due (`facts.amount 'generic'`) | as (a) | `apply_statement(stmtDate Nov 6)` only | same as (a) |
| (b) stored assertion {3500, Oct 28} on NOV, accepted $100 Oct 20 | rem 3500, balance | `apply_statement(stmtDate Nov 6)`, `update_binding` | stmtDate Nov 6, assertion **unchanged**; rem 3500 |
| (c) stored `expected {13500}` (stmt Oct 28), accepted $100 Oct 26 | rem 3500, expected | same | stmtDate Nov 6, expected unchanged, rem 3500 |
| (d) control: fresh cycle | rem 10000 | same | stmtDate Nov 6 only, rem 10000 |

*observed*. Branch: `facts.amount` is not `qualifying` or `qualifying_zero`, so `sets` is false (`decide.ts:869-871`), no `expected`, no
closure change; `olderStatement` is false (Nov 6 is later), so the date is written (`decide.ts:879-886`). A newer amount-less
statement moves `statementDate` forward and nothing else.

**(iii) S-42 E and F.** Located at `combined.test.ts:165-169` and `171-177`; both pass (M22.5 table). They set the stored
`balanceAssertion` directly, so they exercise `combineFacts` (`combine.ts:147-158`) and no writer of the assertion. *observed* (run),
*derived* (what they do not exercise).

### C18-9h (card bill: verified past due dated D stating $80.00, then a statement dated D stating $80.00 due with a $25.00 minimum)

D = Oct 28. Bill with OCT and NOV (`octNov`), `cardTarget` `statement_balance`, `minimum_due` and unset (three builds, "9h
decided ..."), plus a single-occurrence bill (NOV only).

| Step (cardTarget) | rule / outcome, owner | changes | Stored after | Combined after |
|---|---|---|---|---|
| past due $80 dated Oct 28 (all three) | R6.open.alert / alert, **owner OCT** | `set_balance_assertion(8000, Oct 28)` | OCT: assertion {8000, Oct 28}; NOV `{}` | OCT rem 8000, balance, owed 10000; NOV rem 10000 |
| stmt Oct 28, $80 due, $25 min (`statement_balance`) | R7.statement, **owner NOV** | `apply_statement(stmtDate Oct 28, expected {8000,'statement'}, minimumDueCents 2500)`, `update_binding` | NOV: stmtDate Oct 28, expected {8000, statement}, minimumDue {2500} | NOV rem 8000, basis expected, owed 8000; OCT unchanged |
| same (`minimum_due`) | same | `expected {2500,'minimum_due'}`, `minimumDueCents 2500` | NOV expected {2500, minimum_due}, minimumDue {2500} | NOV rem **2500**, basis expected, owed 2500 |
| same (unset) | same | as `statement_balance` | as `statement_balance` | NOV rem 8000 |
| single-occurrence bill: past due | **R6.no_owner / ignore, occurrence null, no changes** | | NOV `{}` | rem 10000 |
| single-occurrence bill: statement | R7.statement | as `statement_balance` | | NOV rem 8000 |

The past due and the statement of the same date land on **different cycles** (M22.4), so with these inputs no build carries the
assertion and the statement on the same cycle. **Substitute (labelled):** a stored `balanceAssertion {8000, Oct 28}` placed
directly on NOV, then the statement (Appendix B "9h SUBSTITUTE stored"):

| cardTarget | Statement step changes | Stored NOV after | Combined NOV after |
|---|---|---|---|
| `statement_balance` | `apply_statement(... expected {8000,'statement'}, minimumDueCents 2500)` | stmtDate Oct 28, expected {8000}, minimumDue {2500}, **assertion {8000, Oct 28} kept** | rem 8000, **basis balance**, owed 8000 |
| `minimum_due` | `expected {2500,'minimum_due'}`, `minimumDueCents 2500` | expected {2500}, minimumDue {2500}, assertion kept | rem **8000**, basis balance, **owed 2500** |
| unset | as `statement_balance` | as above | rem 8000, basis balance, owed 8000 |

Differences from the case: the assertion is stored directly (a past due does not produce one on NOV under the owner rules) and
has `decisionId 'd-1'` rather than `null`. Branch: an equal date is not stale (`olderThanBalance` is false at equality);
`expected` is set (`decide.ts:881-884`) and the basis is `minimum_due` only when `cardTarget === 'minimum_due'` and the chosen amount
has meaning `minimum_due` (`decide.ts:880`; observed as `expected {2500,'minimum_due'}`). The combined view prefers the
assertion over `expected` (`combine.ts:147-158`), so with an assertion present the minimum-due target does not reduce `remaining`
(8000). *observed* (substitute), *derived* (generalisation).

Coverage, M24: read as above; ran `m24.test.ts`, `m24b.test.ts`, raw `/tmp/probe-out/M24.txt` (799 lines): 9e x 3 builds, 9f x 7, 9g-i x 2
and 9g-ii x 7, 9h x 3 cardTargets (decided and substitute) plus the single-occurrence build; ran the `reviewCycle13` and `combined` test files.

---

## M25 · a $0.00 statement and a return, in both reading orders

### C18-10a (receipt Oct 26 $100; $0.00 statement Oct 28; return Nov 2)

NOV only. **E** (decided receipt in the sequence), **E2** (stored accepted attempt and allocation, no receipt step), **B** (BillTap entry
`p-1`). "S then R": statement (read Oct 28), then return (read Nov 2). "R then S": return (read Nov 2), then the same statement
read after it (read Nov 3).

| Order | Step | rule / outcome | changes | Stored NOV after | Combined NOV after |
|---|---|---|---|---|---|
| S then R | stmt | R7.statement | `apply_statement`, `update_binding`, `set_closure(nothing_due, Oct 28)` | closed, asOf Oct 28, expected {0} | rem 0, **closed**, totals 10000 |
| | return | R6.failed.reopen / reopen | fail + reverse (B: overlay), `clear_closure`, `set_balance_assertion(0, Oct 28)` | assertion {0, Oct 28}, no closure | rem **10000**, settled false, balance |
| R then S | return (cycle settled by the payment, no closure) | R6.failed.reopen / reopen | fail + reverse (B: overlay) only | `{}` | rem 10000, billtap |
| | stmt | R7.statement | `apply_statement(Oct 28, expected {0})`, `update_binding`, `set_closure(nothing_due, Oct 28)` | closed nothing_due asOf Oct 28, expected {0}, **no assertion** | rem **0**, settled **true**, basis **closed**, totals **0** |

*observed* in E, E2 and B (identical). **Reading order changes the result: 10000 owed after statement-then-return, 0 after
return-then-statement.** Branch of the second order's statement: `staleBalance` is false (no stored `statementDate`, assertion or
closure, so `olderThanBalance` is false), `sets` is true and the amount `qualifying_zero`, so `decide.ts:901-903` fires. The statement
facts carry no payment data (`decide.ts:867-874`) and no code on this path compares the statement date with an ended payment, so a
cycle whose only payment has just failed is closed (*derived* from the code read; *observed* in the output). Variant "hold present
before every step" (E2, both orders): `end_hold(NOV)` is emitted on both steps in both orders (the closing statement and the reopening return);
results otherwise equal.

### C18-10b (a bill due Oct 15 and Nov 15; $100 paid Oct 10 on the Oct cycle; a template statement for Nov dated Oct 20 with an eligible $0.00 past due; a return of the Oct 10 payment dated Oct 25, read before the statement)

Built **E** (stored accepted attempt `att-1` $100 dated Oct 10 allocated to OCT) and **B** (the OCT occurrence in the host read
carries `p-1` $100 Oct 10 and is `settled`), on `octNov`. The statement is a template statement (binding with `autoBasis D1`,
`tpl(10000,'due')` and `tpl(0,'past_due')`) dated Oct 20, read Oct 26; the return is dated Oct 25 and read Oct 25. Fresh stamp.
Also built: statement then return, a hold variant and a stale-stamp variant.

As specified (return, then statement):

| Step | rule / outcome | changes | Stored OCT / NOV after | Combined OCT / NOV after |
|---|---|---|---|---|
| return $100 dated Oct 25 | R6.failed.reopen / reopen, owner OCT (linked to `att-1`) | fail `att-1` endedOn Oct 25 + `reverse_allocation` (B: `put_overlay p-1 failed Oct 25`); no closure or assertion changes | OCT `{}`; NOV `{}` | OCT rem **10000**, billtap; NOV rem 10000 |
| template stmt Oct 20 (read Oct 26) | R7.statement, owner NOV | `apply_statement(NOV, stmtDate Oct 20, expected {10000,'statement'})`, `update_binding`, **`set_closure(OCT, settled_per_statement, asOf Oct 20)`** | OCT `{closedBy settled_per_statement, closedAsOf Oct 20}` (no figure, no assertion); NOV stmtDate Oct 20, expected {10000} | OCT rem **0**, settled true, basis **closed**, owed 0, totals 0; NOV rem 10000, basis expected |

E and B identical. Hold variant (`holdEndsAt` injected on both stored cycles before each step): `end_hold(OCT)` is emitted on the return
step and on the statement step; the NOV hold is never ended (no step closes or reopens NOV), so `holdEndsAt` stays on NOV. Stale
stamp (`fresh false`): the statement is `apply_statement(stmtDate Oct 20)` only (no `expected`, no closure); OCT stays rem 10000
(Appendix B "stamp NOT fresh").

Branch: OCT is open (its combined view is not settled after the return, `relate.ts:67-71`), due before the statement date
(`decide.ts:916`), not `olderThanBalance` (it has no stored figure), and `eligible` is true (`decide.ts:907-910`); the bill has no
`cardTarget`, so `decide.ts:926` writes `set_closure settled_per_statement`. The OCT cycle is closed with remaining 0 although its
only payment was returned on Oct 25, and no figure is stored on it. *observed*.

Extra order (statement then return): the statement (read Oct 20) leaves OCT untouched (settled by the Oct 10 payment, so not
open) and gives NOV `statementDate Oct 20` and `expected {10000}`. The return (read Oct 25) then resolves to **NOV**, not to the
Oct 10 payment: R6.open.alert with `changes []`; OCT stays rem 0, basis billtap, payment still counted; NOV rem 10000. The reason
is *derived* from `windowOpens` and `watchEndsFor` (`relate.ts:74-91, 106-116`): the stored NOV `statementDate` opens the NOV
window on Oct 20, so the Oct 10 payment's watch period ends Oct 24 (mark + 14 days) and a return dated Oct 25 is outside it; read
first, the NOV window would open Oct 25. **The reading order changes whether the return is tied to the OCT payment.** *observed*
(E and B).

### C18-10g (a cycle closed `nothing_due` as of Oct 10 (stored); a $100 payment of Oct 20 on it; its return dated Oct 28; a $0.00 statement of the cycle dated Oct 25)

Stored NOV: `statementDate Oct 10`, `expected {0,'statement', decisionId 'd-0'}`, `closedBy nothing_due`, `closedAsOf Oct 10`; payment `att-1`
$100 dated Oct 20 allocated to NOV (E) or entry `p-1` (B). Return $100 dated Oct 28 (read Oct 28); statement $0.00 dated Oct 25
(read Oct 25 when first, Oct 29 when second).

| Order | Step | rule / outcome | changes | Stored NOV after | Combined NOV after |
|---|---|---|---|---|---|
| start | | | | closed nothing_due asOf Oct 10 | rem 0, closed, totals 10000 |
| R then S | return Oct 28 | R6.failed.correct / correct (`coverage covered`) | fail + reverse (B: overlay); **no `unclose`** | unchanged (closed asOf Oct 10) | rem 0, closed, totals **0** |
| | stmt Oct 25, $0.00 | R7.statement | `apply_statement(stmtDate Oct 25, expected {0})`, `update_binding`, **`set_closure(nothing_due, Oct 25)`** | stmtDate Oct 25, closed nothing_due asOf **Oct 25**, no assertion | rem **0**, closed, totals 0 |
| S then R | stmt Oct 25, $0.00 | R7.statement | `apply_statement(Oct 25, expected {0})`, `update_binding`, `set_closure(nothing_due, Oct 25)` | stmtDate Oct 25, closed nothing_due asOf Oct 25 | rem 0, closed, totals 10000 |
| | return Oct 28 | R6.failed.reopen / reopen | fail + reverse, `clear_closure`, **`set_balance_assertion(0, Oct 25)`** | stmtDate Oct 25, expected {0}, assertion {0, Oct 25}, no closure | rem **10000**, settled false, basis balance, owed 0, totals 0 |

E and B identical. **Reading order changes the result: 10000 owed after statement-then-return, 0 (closed) after return-then-statement.**
Branch of R then S: `correctionFacts` computes `coverage` on a scratch state that applies the failure and
`statementClosureAsBalance` (`unclose` of the stored closure, `decide.ts:398-401, 431`); that gives an assertion {0, Oct 10} and the
combined view reads the balance branch with the Oct 20 payment after asOf no longer counted, so remaining is 0 and the cycle is
settled: `coverage covered`, which selects `R6.failed.correct` (`rules.ts:111-114`). Outcome `correct` does not call `unclose`
(`decide.ts:956` is for `reopen` only), so the closure stays. The later statement is not stale (`restsOn` is Oct 10, Oct 25 is later), so
it sets a new closure with `closedAsOf` Oct 25. Hold variants: `end_hold(NOV)` is emitted on both steps in both orders (each of
`correctionOutcome` and the closing statement ends a stored hold). *observed*; the coverage computation is *derived* from the code
read.

Coverage, M25: ran `m25.test.ts` (10a x 3 builds x 2 orders plus 2 hold variants, 10b x 4 plus hold and stale-stamp variants, 10g x 2
builds x 2 orders plus 2 hold variants), raw `/tmp/probe-out/M25.txt` (732 lines).

---

## M26 · $0.00 statements without a return, undated, or against a sent-time return

### C18-10c (a $0.00 statement on a cycle with no ended payment)

| Build | Statement step (read Oct 28 unless stated) | Stored NOV after | Combined NOV after |
|---|---|---|---|
| 1: NOV open, no payment | R7.statement; `apply_statement(Oct 28, expected {0})`, `update_binding`, `set_closure(nothing_due, Oct 28)`; `facts.amount 'qualifying_zero'` | closed nothing_due asOf Oct 28 | rem 0, settled, closed, totals 0 |
| 1h: hold present before the step | as 1 plus `end_hold(NOV)` | as 1 | as 1 |
| 2: accepted $100 Oct 26, never ended | same as 1 | same | rem 0, closed, totals 10000 |
| 3: BillTap entry $100 Oct 26, never failed | same | same | rem 0, closed, totals 10000 |
| 4: accepted $100 dated Oct 30 (after the statement date), statement read Oct 31 | same | same | rem 0, closed, totals 10000 |

*observed*. Branch `decide.ts:901-905`: the closure does not read any payment (none is required, none is excluded). S-12 A and S-14:
M22.5; both pass.

### C18-10d (a $0.00 statement on a cycle whose only payment is flagged)

Flag: `openRedacted {paymentsToCheck ['p-1']}` with BillTap entry `p-1` $100 Oct 10 (Appendix B "10d-1" to "10d-4").

| Build | Combined view before | After the $0.00 statement Oct 28 (R7.statement; the same three changes) |
|---|---|---|
| 10d-1: no stored figures | rem 10000, billtap, flagged [p-1] | closed nothing_due asOf Oct 28; **rem 0, settled TRUE**, basis closed, flagged `[p-1]` |
| 10d-2: stored `expected {0}`, stmtDate Oct 20 | **rem 0, settled FALSE**, basis expected, flagged [p-1] (the case's "remaining zero, not settled") | closed; rem 0, **settled true**, flagged `[p-1]` |
| 10d-3: stored `balanceAssertion {0, Oct 20}` | rem 0, settled false, basis balance, owed 10000, flagged [p-1] | closed (assertion kept); rem 0, settled true, flagged [p-1] |
| 10d-4: as 10d-2, then a return of $100 dated Nov 2 | | after the statement as 10d-2; the return: R6.failed.reopen, `put_overlay p-1 failed Nov 2`, `clear_closure`, `set_balance_assertion(0, Oct 28)`; combined rem 10000, balance, flagged [p-1] |

*observed*. The `closed` arm sets `settled true` without looking at flags (`combine.ts:139-146`); the other arms require
`flaggedPayments.length === 0` (`combine.ts:173`). The closure decision (`decide.ts:901-905`) does not read `openRedacted`.
`flaggedPayments` stays populated after the closure: the view lists the flagged payment and `settled` is true.

### C18-10e (an undated $0.00 statement read after a return)

"Undated": dateMeaning `due` with effective date Nov 15, so `statementDateOf` is `undefined` (`relate.ts:151-153`) (Appendix B "10e").

| Build | Step | rule / changes | Stored NOV after | Combined NOV after |
|---|---|---|---|---|
| E: receipt Oct 26; return Nov 2 (R6.failed.reopen, cycle closed by being settled; fail + reverse only); then the undated $0 stmt (read Nov 3) | statement | R7.statement: `apply_statement(NOV, expected {0})` (**no statementDate**), `update_binding`, **`set_closure(nothing_due)` with no `asOf`** | expected {0}, closed nothing_due, **no `closedAsOf`**, no `statementDate` | rem 0, settled, closed, totals 0 |
| B (same with a BillTap entry and an overlay) | same | same | same | same |
| 10e-2: dated $100 stmt Oct 20 first, receipt Oct 26, return Nov 2, then the undated $0 | statement | R7.statement with **`changes: []`** | stmtDate Oct 20, expected {10000} unchanged | rem 10000, basis expected |
| 10e-3: $0.00 stmt Oct 28 closes, return Nov 2 reopens (assertion {0, Oct 28}), then the undated $0 | statement | R7.statement, **`changes: []`** | unchanged | rem 10000, balance |
| 10e-4 (reverse): receipt Oct 26, the undated $0 stmt, **then** the return Nov 2 | stmt: as the first row (read Oct 27). Return: **R6.date_unknown / reconcile, result `asked`**, `changes: []`, card `which_payment_failed` (amount 10000, `paidOn Nov 2`, `attempts [{id dec1.0:0}]`, actions `didnt_go_through`, `reject`, priority medium, reason `date_unknown`) | expected {0}, closure with no asOf | rem **0**, settled, closed, totals 10000 |

Branches: the undated closure (`decide.ts:903`, the `asOf` spread is omitted when `statementDate` is undefined) leaves `closedAsOf` absent
(`state.ts:160-161` deletes it). `undatedStatementClosure` (`decide.ts:408-411`) is then true, so a later return that links to a payment has
`dateKnown false` (`decide.ts:435-437`) and `R6.date_unknown` (`rules.ts:101-103`) fires (10e-4). In 10e-2 and 10e-3 the undated statement
counts as older (`olderThanBalance` with `date undefined` and something stored, `decide.ts:393-396`), so `sets && !staleBalance` is false
and nothing is written; `olderStatement` is true because a `statementDate` is stored, so there is no `apply_statement` either. In E and B
(return first, nothing stored) the undated $0.00 statement is not stale and closes the cycle after the payment was already returned. *observed*.

### C18-10f (a return dated only by its sent time, read before a dated $0.00 statement; and the reverse order)

Return claim `dateMeaning 'sent'`, effective date Nov 2 (`sentAt` 2026-11-02T14:00:00Z), $100; statement $0.00 dated Oct 28. NOV only. E (stored
accepted attempt $100 Oct 26) and B (entry `p-1`).

| Order | Step | rule / outcome | changes / cards | Combined NOV after |
|---|---|---|---|---|
| return then statement | return (read Nov 2; nothing stored) | R6.failed.reopen / reopen (`dateKnown true`: no balance date to compare) | fail + reverse (B: overlay) | rem 10000, billtap |
| | stmt $0.00 Oct 28 (read Nov 3) | R7.statement | `apply_statement`, `update_binding`, `set_closure(nothing_due, Oct 28)` | rem 0, closed, totals 0 |
| statement then return | stmt (read Oct 28) | R7.statement | `set_closure(nothing_due, Oct 28)` | rem 0, closed, totals 10000 |
| | return (sent Nov 2) | **R6.date_unknown / reconcile, result `asked`**, owner NOV, facts `dateKnown false`, `cycle closed` | `changes []`; card `which_payment_failed`: `occurrences [NOV]`, `attempts [{id att-1}]` (B: `attempts []`, `payments ['p-1']`), amount 10000, `paidOn 2026-11-02`, actions `didnt_go_through`, `reject`, priority medium, reason `date_unknown` | rem 0, settled, closed, totals 10000 (unchanged) |
| statement then return sent Oct 27 (before the statement date) | return | R6.failed.correct / correct (`dateKnown true`) | fail `att-1` endedOn Oct 27 + reverse | rem 0, closed, totals 0 |
| statement then return sent Oct 28 (the statement date) | return | R6.failed.correct / correct | same | rem 0, closed, totals 0 |

*observed*, E and B. Branch: `dateKnown = !(claim.dateMeaning === 'sent' && asOf !== undefined && claim.effectiveDate > asOf) && !(link === 'one' &&
undatedStatementClosure(...))` (`decide.ts:435-437`); `asOf` is `balanceAsOf`, Oct 28 from the closure's `closedAsOf`. A sent date after it gives `dateKnown
false` and `R6.date_unknown` (`rules.ts:98-103`). When the return is read first nothing is stored, so `dateKnown` is true.

`reviewCycle16.test.ts:69-72` asserts that `correction(s, 'returned', '2026-11-02', 'sent').outcome` is `'reconcile'` on the state `paidThenClosed()`
(receipt Oct 26, $0.00 statement Oct 28 closing NOV as nothing due). It passes in this run (1 test). It matches the "statement then return" row above.

Coverage, M26: ran `m26.test.ts` (10c x 5, 10d x 4, 10e x 5, 10f x 6 builds), raw `/tmp/probe-out/M26.txt` (619 lines); ran the `decideStatements` and
`reviewCycle16` test files.

---

## Findings across missions (all *observed* unless marked)

1. **The statement path never writes or replaces a balance assertion.** Its writers are `decide.ts:642` (via `unclose`) and `decide.ts:939` (a past due), neither in `statementChanges` (*enumerated*). A newer statement with an amount writes `expected`, but an existing assertion keeps priority in the combined view (`combine.ts:147` before `159`): in 9a, 9b and 9c the remaining ignores the newer statement figure and `owedCents` shows it.
2. **A closure and an assertion can be stored together.** 9e (a re-read after a return) re-sets `nothing_due` while the reopening assertion is still stored; the view reads `closed` first (remaining 0, totals not counting the returned payment). No code removes the assertion on re-closure.
3. **A statement figure lifts only a `nothing_due` closure** (9f-4: `settled_per_statement` stays). The closure kind is tested, not its date.
4. **Reading order changes the result** in 10a (10000 against 0) and 10g (10000 against 0), and whether a return is tied to the payment in 10b (extra order). 9g (i) gives the same remaining in both orders.
5. **A statement can close a cycle whose payment has already ended** when read after the return (10a return-then-statement, 10e, 10f return-first), because the closure path does not consult payments (10c: closed with a payment, a flagged payment or none).
6. **A closure ignores flagged payments** (`settled true` with `flaggedPayments [p-1]`, 10d); the same figure under `expected` or `balance` gives `settled false` (`combine.ts:139-146` against `173`).
7. **An older or undated statement writes nothing about the balance**, and, when a statement date is already stored, not even `apply_statement` (10e-2, 10e-3). A newer statement with no amount writes only `statementDate` (9g-ii).
8. **A statement and a past due of the same date resolve to different cycles** (9h), so equal-date interactions are reachable only with the stored-assertion substitute.
9. **Hold fields are only deleted**, by `end_hold`, which is emitted only if a hold is stored; the closing statement, the reopening correction, a past due and the settled-per-statement path all call `endHold`.
10. **An undated closure carries no `closedAsOf`**: a later return linked to a payment goes to Reconcile (10e-4), and a later reopen cannot write an assertion (`unclose` requires `closedAsOf`, `decide.ts:641`).

## Not established (unresolved)

- How S6 turns `Change` values into stored records is not in `src/engine`; nothing in `src/store` or `src/app` writes these fields (M22.2 D).
- Any writer of `closedBy: 'skipped'` or of `openRedacted.paymentsToCheck` was not found in `src`.
- The specification text (`context/specs`) was not consulted; the report makes no claim about intended behaviour.

---

## Appendix A. Test results

`npx jest src/engine/__tests__/decideStatements.test.ts src/engine/__tests__/combined.test.ts src/engine/__tests__/reviewCycle13.test.ts src/engine/__tests__/reviewCycle16.test.ts --verbose`
in `/tmp/probe`: 4 suites, 133 tests, all pass (this includes S-12 A, B and C; S-14; S-42 A to F; and the `reviewCycle13` and `reviewCycle16` tests named in M22.5).


## Appendix B. Step logs (compacted harness output)

Format: `### case`, then `[initial]` and `[after step N]` snapshots (stored cycle fields and combined view per reported cycle, then attempts, allocations and overlays), and for each `decide` call its proposal: `eventKey`, `outcome`, `rule`, `result`, `billId`, `occurrence`, `owner`, `changes`, `effects` (event/priority), `cards`, `facts`. `rem` is `remainingCents`; `owed` is `owedCents`; `totals` is `totalsCents`; `flagged` is `flaggedPayments`. Lines `argument differs after decide: false` and `applyChanges mutated its input state: false` are omitted from this listing for brevity; the raw files hold them (179 pairs, all `false`; section 0). `candidates=[]` on every proposal.

### Appendix B.M23

```text
### C18-9d-1 E-decided (OCT/NOV bill; receipt $100 Oct 20 decided; past due $35 dated Oct 28; return Nov 2)
  [initial]
    cycle bill-A@2026-10-15: {}
    combined bill-A@2026-10-15: rem=10000 settled=false basis=billtap owed=10000 totals=0 flagged=[] rows=[]
    cycle bill-A@2026-11-15: {}
    combined bill-A@2026-11-15: rem=10000 settled=false basis=billtap owed=10000 totals=0 flagged=[] rows=[]
--- step 1: receipt $100 Oct 20 (read 2026-10-20)
  proposal 0: eventKey=0:received outcome=auto rule=R9.auto result=applied billId=bill-A occurrence=bill-A@2026-10-15
    owner={"kind":"owner","binding":{"bindingId":"bnd-A1","revision":1},"occurrence":"bill-A@2026-10-15","early":false}
    changes: create_attempt(local=0, billId=bill-A, bindingRevision=1, amountCents=10000, effectiveDate=2026-10-20, source=reported, lifecycle=accepted, evidenceIds=["obs-1"]); allocate(local=1, billId=bill-A, attempt={"local":0}, occurrence=bill-A@2026-10-15, amountCents=10000)
    effects: payment_confirmed/silent
    cards: [{"kind":"payment_row","billIds":["bill-A"],"occurrences":["bill-A@2026-10-15"],"actions":["undo","remove"],"amountCents":10000,"paidOn":"2026-10-20","verified":true,"priority":"low","wording":{"reasonCode":"auto","params":{}},"attempts":[{"local":0}]}]
    facts: {"trust":"verified_accepted","owner":"one","uncertain":false,"role":"received","relation":"new","match":"equal"}
  [after step 1]
    cycle bill-A@2026-10-15: {}
    combined bill-A@2026-10-15: rem=0 settled=true basis=billtap owed=10000 totals=10000 flagged=[] rows=[email:dec1.0:0=10000@2026-10-20]
    cycle bill-A@2026-11-15: {}
    combined bill-A@2026-11-15: rem=10000 settled=false basis=billtap owed=10000 totals=0 flagged=[] rows=[]
    attempts: dec1.0:0:10000@2026-10-20:reported/accepted
    allocations: dec1.0:1:dec1.0:0->bill-A@2026-10-15:10000
--- step 2: past due $35.00 dated Oct 28 (read 2026-10-28)
  proposal 0: eventKey=0:past_due outcome=reopen rule=R6.past_due.reopen result=applied billId=bill-A occurrence=bill-A@2026-10-15
    owner={"kind":"owner","binding":{"bindingId":"bnd-A1","revision":1},"occurrence":"bill-A@2026-10-15","early":false}
    changes: set_balance_assertion(occurrence=bill-A@2026-10-15, amountCents=3500, statementDate=2026-10-28)
    effects: payment_reopened/high
    cards: [{"kind":"past_due_after_payments","billIds":["bill-A"],"occurrences":["bill-A@2026-10-15"],"actions":["didnt_go_through","will_pay"],"amountCents":3500,"paidOn":"2026-10-28","verified":true,"priority":"high","wording":{"reasonCode":"past_due_after_payments","params":{}}}]
    facts: {"trust":"verified_accepted","owner":"one","uncertain":false,"role":"past_due","cycle":"closed","contradicts":true,"dateKnown":true,"paymentsHeld":true}
  [after step 2]
    cycle bill-A@2026-10-15: {"balanceAssertion":{"amountCents":3500,"statementDate":"2026-10-28","decisionId":null}}
    combined bill-A@2026-10-15: rem=3500 settled=false basis=balance owed=10000 totals=10000 flagged=[] rows=[email:dec1.0:0=10000@2026-10-20]
    cycle bill-A@2026-11-15: {}
    combined bill-A@2026-11-15: rem=10000 settled=false basis=billtap owed=10000 totals=0 flagged=[] rows=[]
    attempts: dec1.0:0:10000@2026-10-20:reported/accepted
    allocations: dec1.0:1:dec1.0:0->bill-A@2026-10-15:10000
--- step 3: returned $100 Nov 2 (read 2026-11-02)
  proposal 0: eventKey=0:returned outcome=alert rule=R6.open.alert result=applied billId=bill-A occurrence=bill-A@2026-10-15
    owner={"kind":"existing_attempt","attemptId":"dec1.0:0"}
    changes: set_attempt_status(attempt={"id":"dec1.0:0"}, lifecycle=failed, endedOn=2026-11-02, observationId=obs-3); reverse_allocation(allocationId=dec1.0:1, at=2026-11-02T15:00:00.000Z)
    effects: payment_failed/high
    facts: {"trust":"verified_accepted","owner":"one","uncertain":false,"role":"returned","link":"one","cycle":"open","coverage":"uncovered","target":"accepted","dateKnown":true,"ended":false}
  [after step 3]
    cycle bill-A@2026-10-15: {"balanceAssertion":{"amountCents":3500,"statementDate":"2026-10-28","decisionId":null}}
    combined bill-A@2026-10-15: rem=13500 settled=false basis=balance owed=10000 totals=0 flagged=[] rows=[]
    cycle bill-A@2026-11-15: {}
    combined bill-A@2026-11-15: rem=10000 settled=false basis=billtap owed=10000 totals=0 flagged=[] rows=[]
    attempts: dec1.0:0:10000@2026-10-20:reported/failed/ended 2026-11-02
    allocations: dec1.0:1:dec1.0:0->bill-A@2026-10-15:10000 rev 2026-11-02T15:00:00.000Z

### C18-9d-1 E-stored (OCT/NOV bill; stored accepted attempt $100 2026-10-10 allocated to OCT; past due $35 dated Oct 28; return Nov 2)
  [initial]
    cycle bill-A@2026-10-15: {}
    combined bill-A@2026-10-15: rem=0 settled=true basis=billtap owed=10000 totals=10000 flagged=[] rows=[email:att-1=10000@2026-10-10]
    cycle bill-A@2026-11-15: {}
    combined bill-A@2026-11-15: rem=10000 settled=false basis=billtap owed=10000 totals=0 flagged=[] rows=[]
    attempts: att-1:10000@2026-10-10:reported/accepted
    allocations: al-1:att-1->bill-A@2026-10-15:10000
--- step 1: past due $35.00 dated Oct 28 (read 2026-10-29)
  proposal 0: eventKey=0:past_due outcome=reopen rule=R6.past_due.reopen result=applied billId=bill-A occurrence=bill-A@2026-10-15
    owner={"kind":"owner","binding":{"bindingId":"bnd-A1","revision":1},"occurrence":"bill-A@2026-10-15","early":false}
    changes: set_balance_assertion(occurrence=bill-A@2026-10-15, amountCents=3500, statementDate=2026-10-28)
    effects: payment_reopened/high
    cards: [{"kind":"past_due_after_payments","billIds":["bill-A"],"occurrences":["bill-A@2026-10-15"],"actions":["didnt_go_through","will_pay"],"amountCents":3500,"paidOn":"2026-10-28","verified":true,"priority":"high","wording":{"reasonCode":"past_due_after_payments","params":{}}}]
    facts: {"trust":"verified_accepted","owner":"one","uncertain":false,"role":"past_due","cycle":"closed","contradicts":true,"dateKnown":true,"paymentsHeld":true}
  [after step 1]
    cycle bill-A@2026-10-15: {"balanceAssertion":{"amountCents":3500,"statementDate":"2026-10-28","decisionId":null}}
    combined bill-A@2026-10-15: rem=3500 settled=false basis=balance owed=10000 totals=10000 flagged=[] rows=[email:att-1=10000@2026-10-10]
    cycle bill-A@2026-11-15: {}
    combined bill-A@2026-11-15: rem=10000 settled=false basis=billtap owed=10000 totals=0 flagged=[] rows=[]
    attempts: att-1:10000@2026-10-10:reported/accepted
    allocations: al-1:att-1->bill-A@2026-10-15:10000
--- step 2: returned $100 Nov 2 (read 2026-11-02)
  proposal 0: eventKey=0:returned outcome=alert rule=R6.open.alert result=applied billId=bill-A occurrence=bill-A@2026-11-15
    owner={"kind":"owner","binding":{"bindingId":"bnd-A1","revision":1},"occurrence":"bill-A@2026-11-15","early":false}
    changes: 
    effects: payment_failed/high
    facts: {"trust":"verified_accepted","owner":"one","uncertain":false,"role":"returned","link":"none","cycle":"open","coverage":"uncovered","target":"accepted","dateKnown":true,"ended":false}
  [after step 2]
    cycle bill-A@2026-10-15: {"balanceAssertion":{"amountCents":3500,"statementDate":"2026-10-28","decisionId":null}}
    combined bill-A@2026-10-15: rem=3500 settled=false basis=balance owed=10000 totals=10000 flagged=[] rows=[email:att-1=10000@2026-10-10]
    cycle bill-A@2026-11-15: {}
    combined bill-A@2026-11-15: rem=10000 settled=false basis=billtap owed=10000 totals=0 flagged=[] rows=[]
    attempts: att-1:10000@2026-10-10:reported/accepted
    allocations: al-1:att-1->bill-A@2026-10-15:10000

### C18-9d-1 E-stored (OCT/NOV bill; stored accepted attempt $100 2026-10-20 allocated to OCT; past due $35 dated Oct 28; return Nov 2)
  [initial]
    cycle bill-A@2026-10-15: {}
    combined bill-A@2026-10-15: rem=0 settled=true basis=billtap owed=10000 totals=10000 flagged=[] rows=[email:att-1=10000@2026-10-20]
    cycle bill-A@2026-11-15: {}
    combined bill-A@2026-11-15: rem=10000 settled=false basis=billtap owed=10000 totals=0 flagged=[] rows=[]
    attempts: att-1:10000@2026-10-20:reported/accepted
    allocations: al-1:att-1->bill-A@2026-10-15:10000
--- step 1: past due $35.00 dated Oct 28 (read 2026-10-29)
  proposal 0: eventKey=0:past_due outcome=reopen rule=R6.past_due.reopen result=applied billId=bill-A occurrence=bill-A@2026-10-15
    owner={"kind":"owner","binding":{"bindingId":"bnd-A1","revision":1},"occurrence":"bill-A@2026-10-15","early":false}
    changes: set_balance_assertion(occurrence=bill-A@2026-10-15, amountCents=3500, statementDate=2026-10-28)
    effects: payment_reopened/high
    cards: [{"kind":"past_due_after_payments","billIds":["bill-A"],"occurrences":["bill-A@2026-10-15"],"actions":["didnt_go_through","will_pay"],"amountCents":3500,"paidOn":"2026-10-28","verified":true,"priority":"high","wording":{"reasonCode":"past_due_after_payments","params":{}}}]
    facts: {"trust":"verified_accepted","owner":"one","uncertain":false,"role":"past_due","cycle":"closed","contradicts":true,"dateKnown":true,"paymentsHeld":true}
  [after step 1]
    cycle bill-A@2026-10-15: {"balanceAssertion":{"amountCents":3500,"statementDate":"2026-10-28","decisionId":null}}
    combined bill-A@2026-10-15: rem=3500 settled=false basis=balance owed=10000 totals=10000 flagged=[] rows=[email:att-1=10000@2026-10-20]
    cycle bill-A@2026-11-15: {}
    combined bill-A@2026-11-15: rem=10000 settled=false basis=billtap owed=10000 totals=0 flagged=[] rows=[]
    attempts: att-1:10000@2026-10-20:reported/accepted
    allocations: al-1:att-1->bill-A@2026-10-15:10000
--- step 2: returned $100 Nov 2 (read 2026-11-02)
  proposal 0: eventKey=0:returned outcome=alert rule=R6.open.alert result=applied billId=bill-A occurrence=bill-A@2026-10-15
    owner={"kind":"existing_attempt","attemptId":"att-1"}
    changes: set_attempt_status(attempt={"id":"att-1"}, lifecycle=failed, endedOn=2026-11-02, observationId=obs-2); reverse_allocation(allocationId=al-1, at=2026-11-02T15:00:00.000Z)
    effects: payment_failed/high
    facts: {"trust":"verified_accepted","owner":"one","uncertain":false,"role":"returned","link":"one","cycle":"open","coverage":"uncovered","target":"accepted","dateKnown":true,"ended":false}
  [after step 2]
    cycle bill-A@2026-10-15: {"balanceAssertion":{"amountCents":3500,"statementDate":"2026-10-28","decisionId":null}}
    combined bill-A@2026-10-15: rem=13500 settled=false basis=balance owed=10000 totals=0 flagged=[] rows=[]
    cycle bill-A@2026-11-15: {}
    combined bill-A@2026-11-15: rem=10000 settled=false basis=billtap owed=10000 totals=0 flagged=[] rows=[]
    attempts: att-1:10000@2026-10-20:reported/failed/ended 2026-11-02
    allocations: al-1:att-1->bill-A@2026-10-15:10000 rev 2026-11-02T15:00:00.000Z

### C18-9d-1 E-stored (OCT/NOV bill; stored accepted attempt $100 2026-10-28 allocated to OCT; past due $35 dated Oct 28; return Nov 2)
  [initial]
    cycle bill-A@2026-10-15: {}
    combined bill-A@2026-10-15: rem=0 settled=true basis=billtap owed=10000 totals=10000 flagged=[] rows=[email:att-1=10000@2026-10-28]
    cycle bill-A@2026-11-15: {}
    combined bill-A@2026-11-15: rem=10000 settled=false basis=billtap owed=10000 totals=0 flagged=[] rows=[]
    attempts: att-1:10000@2026-10-28:reported/accepted
    allocations: al-1:att-1->bill-A@2026-10-15:10000
--- step 1: past due $35.00 dated Oct 28 (read 2026-10-29)
  proposal 0: eventKey=0:past_due outcome=reopen rule=R6.past_due.reopen result=applied billId=bill-A occurrence=bill-A@2026-10-15
    owner={"kind":"owner","binding":{"bindingId":"bnd-A1","revision":1},"occurrence":"bill-A@2026-10-15","early":false}
    changes: set_balance_assertion(occurrence=bill-A@2026-10-15, amountCents=3500, statementDate=2026-10-28)
    effects: payment_reopened/high
    cards: [{"kind":"past_due_after_payments","billIds":["bill-A"],"occurrences":["bill-A@2026-10-15"],"actions":["didnt_go_through","will_pay"],"amountCents":3500,"paidOn":"2026-10-28","verified":true,"priority":"high","wording":{"reasonCode":"past_due_after_payments","params":{}}}]
    facts: {"trust":"verified_accepted","owner":"one","uncertain":false,"role":"past_due","cycle":"closed","contradicts":true,"dateKnown":true,"paymentsHeld":true}
  [after step 1]
    cycle bill-A@2026-10-15: {"balanceAssertion":{"amountCents":3500,"statementDate":"2026-10-28","decisionId":null}}
    combined bill-A@2026-10-15: rem=3500 settled=false basis=balance owed=10000 totals=10000 flagged=[] rows=[email:att-1=10000@2026-10-28]
    cycle bill-A@2026-11-15: {}
    combined bill-A@2026-11-15: rem=10000 settled=false basis=billtap owed=10000 totals=0 flagged=[] rows=[]
    attempts: att-1:10000@2026-10-28:reported/accepted
    allocations: al-1:att-1->bill-A@2026-10-15:10000
--- step 2: returned $100 Nov 2 (read 2026-11-02)
  proposal 0: eventKey=0:returned outcome=alert rule=R6.open.alert result=applied billId=bill-A occurrence=bill-A@2026-10-15
    owner={"kind":"existing_attempt","attemptId":"att-1"}
    changes: set_attempt_status(attempt={"id":"att-1"}, lifecycle=failed, endedOn=2026-11-02, observationId=obs-2); reverse_allocation(allocationId=al-1, at=2026-11-02T15:00:00.000Z)
    effects: payment_failed/high
    facts: {"trust":"verified_accepted","owner":"one","uncertain":false,"role":"returned","link":"one","cycle":"open","coverage":"uncovered","target":"accepted","dateKnown":true,"ended":false}
  [after step 2]
    cycle bill-A@2026-10-15: {"balanceAssertion":{"amountCents":3500,"statementDate":"2026-10-28","decisionId":null}}
    combined bill-A@2026-10-15: rem=13500 settled=false basis=balance owed=10000 totals=0 flagged=[] rows=[]
    cycle bill-A@2026-11-15: {}
    combined bill-A@2026-11-15: rem=10000 settled=false basis=billtap owed=10000 totals=0 flagged=[] rows=[]
    attempts: att-1:10000@2026-10-28:reported/failed/ended 2026-11-02
    allocations: al-1:att-1->bill-A@2026-10-15:10000 rev 2026-11-02T15:00:00.000Z

### C18-9d-1 E-stored (OCT/NOV bill; stored accepted attempt $100 2026-10-29 allocated to OCT; past due $35 dated Oct 28; return Nov 2)
  [initial]
    cycle bill-A@2026-10-15: {}
    combined bill-A@2026-10-15: rem=0 settled=true basis=billtap owed=10000 totals=10000 flagged=[] rows=[email:att-1=10000@2026-10-29]
    cycle bill-A@2026-11-15: {}
    combined bill-A@2026-11-15: rem=10000 settled=false basis=billtap owed=10000 totals=0 flagged=[] rows=[]
    attempts: att-1:10000@2026-10-29:reported/accepted
    allocations: al-1:att-1->bill-A@2026-10-15:10000
--- step 1: past due $35.00 dated Oct 28 (read 2026-10-29)
  proposal 0: eventKey=0:past_due outcome=ignore rule=R6.not_contradicted result=ignored billId=bill-A occurrence=bill-A@2026-10-15
    owner={"kind":"owner","binding":{"bindingId":"bnd-A1","revision":1},"occurrence":"bill-A@2026-10-15","early":false}
    changes: 
    facts: {"trust":"verified_accepted","owner":"one","uncertain":false,"role":"past_due","cycle":"closed","contradicts":false,"dateKnown":true,"paymentsHeld":true}
  [after step 1]
    cycle bill-A@2026-10-15: {}
    combined bill-A@2026-10-15: rem=0 settled=true basis=billtap owed=10000 totals=10000 flagged=[] rows=[email:att-1=10000@2026-10-29]
    cycle bill-A@2026-11-15: {}
    combined bill-A@2026-11-15: rem=10000 settled=false basis=billtap owed=10000 totals=0 flagged=[] rows=[]
    attempts: att-1:10000@2026-10-29:reported/accepted
    allocations: al-1:att-1->bill-A@2026-10-15:10000
--- step 2: returned $100 Nov 2 (read 2026-11-02)
  proposal 0: eventKey=0:returned outcome=reopen rule=R6.failed.reopen result=applied billId=bill-A occurrence=bill-A@2026-10-15
    owner={"kind":"existing_attempt","attemptId":"att-1"}
    changes: set_attempt_status(attempt={"id":"att-1"}, lifecycle=failed, endedOn=2026-11-02, observationId=obs-2); reverse_allocation(allocationId=al-1, at=2026-11-02T15:00:00.000Z)
    effects: payment_reopened/high
    facts: {"trust":"verified_accepted","owner":"one","uncertain":false,"role":"returned","link":"one","cycle":"closed","coverage":"uncovered","target":"accepted","dateKnown":true,"ended":false}
  [after step 2]
    cycle bill-A@2026-10-15: {}
    combined bill-A@2026-10-15: rem=10000 settled=false basis=billtap owed=10000 totals=0 flagged=[] rows=[]
    cycle bill-A@2026-11-15: {}
    combined bill-A@2026-11-15: rem=10000 settled=false basis=billtap owed=10000 totals=0 flagged=[] rows=[]
    attempts: att-1:10000@2026-10-29:reported/failed/ended 2026-11-02
    allocations: al-1:att-1->bill-A@2026-10-15:10000 rev 2026-11-02T15:00:00.000Z

### C18-9d-1 B (OCT has BillTap entry p-1 $100 Oct 20; past due $35 Oct 28; return Nov 2)
  [initial]
    cycle bill-A@2026-10-15: {}
    combined bill-A@2026-10-15: rem=0 settled=true basis=billtap owed=10000 totals=10000 flagged=[] rows=[billtap:p-1=10000@2026-10-20]
    cycle bill-A@2026-11-15: {}
    combined bill-A@2026-11-15: rem=10000 settled=false basis=billtap owed=10000 totals=0 flagged=[] rows=[]
--- step 1: past due $35.00 dated Oct 28 (read 2026-10-28)
  proposal 0: eventKey=0:past_due outcome=reopen rule=R6.past_due.reopen result=applied billId=bill-A occurrence=bill-A@2026-10-15
    owner={"kind":"owner","binding":{"bindingId":"bnd-A1","revision":1},"occurrence":"bill-A@2026-10-15","early":false}
    changes: set_balance_assertion(occurrence=bill-A@2026-10-15, amountCents=3500, statementDate=2026-10-28)
    effects: payment_reopened/high
    cards: [{"kind":"past_due_after_payments","billIds":["bill-A"],"occurrences":["bill-A@2026-10-15"],"actions":["didnt_go_through","will_pay"],"amountCents":3500,"paidOn":"2026-10-28","verified":true,"priority":"high","wording":{"reasonCode":"past_due_after_payments","params":{}}}]
    facts: {"trust":"verified_accepted","owner":"one","uncertain":false,"role":"past_due","cycle":"closed","contradicts":true,"dateKnown":true,"paymentsHeld":true}
  [after step 1]
    cycle bill-A@2026-10-15: {"balanceAssertion":{"amountCents":3500,"statementDate":"2026-10-28","decisionId":null}}
    combined bill-A@2026-10-15: rem=3500 settled=false basis=balance owed=10000 totals=10000 flagged=[] rows=[billtap:p-1=10000@2026-10-20]
    cycle bill-A@2026-11-15: {}
    combined bill-A@2026-11-15: rem=10000 settled=false basis=billtap owed=10000 totals=0 flagged=[] rows=[]
--- step 2: returned $100 Nov 2 (read 2026-11-02)
  proposal 0: eventKey=0:returned outcome=alert rule=R6.open.alert result=applied billId=bill-A occurrence=bill-A@2026-10-15
    owner={"kind":"owner","binding":{"bindingId":"bnd-A1","revision":1},"occurrence":"bill-A@2026-10-15","early":false}
    changes: put_overlay(local=0, billId=bill-A, paymentId=p-1, status=failed, failedOn=2026-11-02, evidenceIds=["obs-2"])
    effects: payment_failed/high
    facts: {"trust":"verified_accepted","owner":"one","uncertain":false,"role":"returned","link":"one","cycle":"open","coverage":"uncovered","target":"accepted","dateKnown":true,"ended":false}
  [after step 2]
    cycle bill-A@2026-10-15: {"balanceAssertion":{"amountCents":3500,"statementDate":"2026-10-28","decisionId":null}}
    combined bill-A@2026-10-15: rem=13500 settled=false basis=balance owed=10000 totals=0 flagged=[] rows=[]
    cycle bill-A@2026-11-15: {}
    combined bill-A@2026-11-15: rem=10000 settled=false basis=billtap owed=10000 totals=0 flagged=[] rows=[]
    overlays: dec2.0:0:p-1:failed failedOn 2026-11-02

### C18-9d-2 E (NOV only; receipt $100 2026-10-26; statement Oct 28 $135 due; return Nov 2)
  [initial]
    cycle bill-A@2026-11-15: {}
    combined bill-A@2026-11-15: rem=10000 settled=false basis=billtap owed=10000 totals=0 flagged=[] rows=[]
--- step 1: receipt $100 2026-10-26 (read 2026-10-26)
  proposal 0: eventKey=0:received outcome=auto rule=R9.auto result=applied billId=bill-A occurrence=bill-A@2026-11-15
    owner={"kind":"owner","binding":{"bindingId":"bnd-A1","revision":1},"occurrence":"bill-A@2026-11-15","early":false}
    changes: create_attempt(local=0, billId=bill-A, bindingRevision=1, amountCents=10000, effectiveDate=2026-10-26, source=reported, lifecycle=accepted, evidenceIds=["obs-1"]); allocate(local=1, billId=bill-A, attempt={"local":0}, occurrence=bill-A@2026-11-15, amountCents=10000)
    effects: payment_confirmed/silent
    cards: [{"kind":"payment_row","billIds":["bill-A"],"occurrences":["bill-A@2026-11-15"],"actions":["undo","remove"],"amountCents":10000,"paidOn":"2026-10-26","verified":true,"priority":"low","wording":{"reasonCode":"auto","params":{}},"attempts":[{"local":0}]}]
    facts: {"trust":"verified_accepted","owner":"one","uncertain":false,"role":"received","relation":"new","match":"equal"}
  [after step 1]
    cycle bill-A@2026-11-15: {}
    combined bill-A@2026-11-15: rem=0 settled=true basis=billtap owed=10000 totals=10000 flagged=[] rows=[email:dec1.0:0=10000@2026-10-26]
    attempts: dec1.0:0:10000@2026-10-26:reported/accepted
    allocations: dec1.0:1:dec1.0:0->bill-A@2026-11-15:10000
--- step 2: statement Oct 28 $135 due (read 2026-10-28)
  proposal 0: eventKey=0:statement outcome=statement rule=R7.statement result=applied billId=bill-A occurrence=bill-A@2026-11-15
    owner={"kind":"owner","binding":{"bindingId":"bnd-A1","revision":1},"occurrence":"bill-A@2026-11-15","early":false}
    changes: apply_statement(occurrence=bill-A@2026-11-15, statementDate=2026-10-28, expected={"amountCents":13500,"basis":"statement"}); update_binding(bindingId=bnd-A1, set={"statementSeen":true})
    facts: {"trust":"verified_accepted","owner":"one","uncertain":false,"role":"statement","templateBinding":false,"stampFresh":true,"amount":"qualifying"}
  [after step 2]
    cycle bill-A@2026-11-15: {"statementDate":"2026-10-28","expected":{"amountCents":13500,"basis":"statement","decisionId":null}}
    combined bill-A@2026-11-15: rem=3500 settled=false basis=expected owed=13500 totals=10000 flagged=[] rows=[email:dec1.0:0=10000@2026-10-26]
    attempts: dec1.0:0:10000@2026-10-26:reported/accepted
    allocations: dec1.0:1:dec1.0:0->bill-A@2026-11-15:10000
--- step 3: returned $100 Nov 2 (read 2026-11-02)
  proposal 0: eventKey=0:returned outcome=alert rule=R6.open.alert result=applied billId=bill-A occurrence=bill-A@2026-11-15
    owner={"kind":"existing_attempt","attemptId":"dec1.0:0"}
    changes: set_attempt_status(attempt={"id":"dec1.0:0"}, lifecycle=failed, endedOn=2026-11-02, observationId=obs-3); reverse_allocation(allocationId=dec1.0:1, at=2026-11-02T15:00:00.000Z)
    effects: payment_failed/high
    facts: {"trust":"verified_accepted","owner":"one","uncertain":false,"role":"returned","link":"one","cycle":"open","coverage":"uncovered","target":"accepted","dateKnown":true,"ended":false}
  [after step 3]
    cycle bill-A@2026-11-15: {"statementDate":"2026-10-28","expected":{"amountCents":13500,"basis":"statement","decisionId":null}}
    combined bill-A@2026-11-15: rem=13500 settled=false basis=expected owed=13500 totals=0 flagged=[] rows=[]
    attempts: dec1.0:0:10000@2026-10-26:reported/failed/ended 2026-11-02
    allocations: dec1.0:1:dec1.0:0->bill-A@2026-11-15:10000 rev 2026-11-02T15:00:00.000Z

### C18-9d-2 E (NOV only; receipt $100 2026-10-28; statement Oct 28 $135 due; return Nov 2)
  [initial]
    cycle bill-A@2026-11-15: {}
    combined bill-A@2026-11-15: rem=10000 settled=false basis=billtap owed=10000 totals=0 flagged=[] rows=[]
--- step 1: receipt $100 2026-10-28 (read 2026-10-28)
  proposal 0: eventKey=0:received outcome=auto rule=R9.auto result=applied billId=bill-A occurrence=bill-A@2026-11-15
    owner={"kind":"owner","binding":{"bindingId":"bnd-A1","revision":1},"occurrence":"bill-A@2026-11-15","early":false}
    changes: create_attempt(local=0, billId=bill-A, bindingRevision=1, amountCents=10000, effectiveDate=2026-10-28, source=reported, lifecycle=accepted, evidenceIds=["obs-1"]); allocate(local=1, billId=bill-A, attempt={"local":0}, occurrence=bill-A@2026-11-15, amountCents=10000)
    effects: payment_confirmed/silent
    cards: [{"kind":"payment_row","billIds":["bill-A"],"occurrences":["bill-A@2026-11-15"],"actions":["undo","remove"],"amountCents":10000,"paidOn":"2026-10-28","verified":true,"priority":"low","wording":{"reasonCode":"auto","params":{}},"attempts":[{"local":0}]}]
    facts: {"trust":"verified_accepted","owner":"one","uncertain":false,"role":"received","relation":"new","match":"equal"}
  [after step 1]
    cycle bill-A@2026-11-15: {}
    combined bill-A@2026-11-15: rem=0 settled=true basis=billtap owed=10000 totals=10000 flagged=[] rows=[email:dec1.0:0=10000@2026-10-28]
    attempts: dec1.0:0:10000@2026-10-28:reported/accepted
    allocations: dec1.0:1:dec1.0:0->bill-A@2026-11-15:10000
--- step 2: statement Oct 28 $135 due (read 2026-10-28)
  proposal 0: eventKey=0:statement outcome=statement rule=R7.statement result=applied billId=bill-A occurrence=bill-A@2026-11-15
    owner={"kind":"owner","binding":{"bindingId":"bnd-A1","revision":1},"occurrence":"bill-A@2026-11-15","early":false}
    changes: apply_statement(occurrence=bill-A@2026-11-15, statementDate=2026-10-28, expected={"amountCents":13500,"basis":"statement"}); update_binding(bindingId=bnd-A1, set={"statementSeen":true})
    facts: {"trust":"verified_accepted","owner":"one","uncertain":false,"role":"statement","templateBinding":false,"stampFresh":true,"amount":"qualifying"}
  [after step 2]
    cycle bill-A@2026-11-15: {"statementDate":"2026-10-28","expected":{"amountCents":13500,"basis":"statement","decisionId":null}}
    combined bill-A@2026-11-15: rem=3500 settled=false basis=expected owed=13500 totals=10000 flagged=[] rows=[email:dec1.0:0=10000@2026-10-28]
    attempts: dec1.0:0:10000@2026-10-28:reported/accepted
    allocations: dec1.0:1:dec1.0:0->bill-A@2026-11-15:10000
--- step 3: returned $100 Nov 2 (read 2026-11-02)
  proposal 0: eventKey=0:returned outcome=alert rule=R6.open.alert result=applied billId=bill-A occurrence=bill-A@2026-11-15
    owner={"kind":"existing_attempt","attemptId":"dec1.0:0"}
    changes: set_attempt_status(attempt={"id":"dec1.0:0"}, lifecycle=failed, endedOn=2026-11-02, observationId=obs-3); reverse_allocation(allocationId=dec1.0:1, at=2026-11-02T15:00:00.000Z)
    effects: payment_failed/high
    facts: {"trust":"verified_accepted","owner":"one","uncertain":false,"role":"returned","link":"one","cycle":"open","coverage":"uncovered","target":"accepted","dateKnown":true,"ended":false}
  [after step 3]
    cycle bill-A@2026-11-15: {"statementDate":"2026-10-28","expected":{"amountCents":13500,"basis":"statement","decisionId":null}}
    combined bill-A@2026-11-15: rem=13500 settled=false basis=expected owed=13500 totals=0 flagged=[] rows=[]
    attempts: dec1.0:0:10000@2026-10-28:reported/failed/ended 2026-11-02
    allocations: dec1.0:1:dec1.0:0->bill-A@2026-11-15:10000 rev 2026-11-02T15:00:00.000Z

### C18-9d-2 E (NOV only; receipt $100 2026-10-29; statement Oct 28 $135 due; return Nov 2)
  [initial]
    cycle bill-A@2026-11-15: {}
    combined bill-A@2026-11-15: rem=10000 settled=false basis=billtap owed=10000 totals=0 flagged=[] rows=[]
--- step 1: receipt $100 2026-10-29 (read 2026-10-29)
  proposal 0: eventKey=0:received outcome=auto rule=R9.auto result=applied billId=bill-A occurrence=bill-A@2026-11-15
    owner={"kind":"owner","binding":{"bindingId":"bnd-A1","revision":1},"occurrence":"bill-A@2026-11-15","early":false}
    changes: create_attempt(local=0, billId=bill-A, bindingRevision=1, amountCents=10000, effectiveDate=2026-10-29, source=reported, lifecycle=accepted, evidenceIds=["obs-1"]); allocate(local=1, billId=bill-A, attempt={"local":0}, occurrence=bill-A@2026-11-15, amountCents=10000)
    effects: payment_confirmed/silent
    cards: [{"kind":"payment_row","billIds":["bill-A"],"occurrences":["bill-A@2026-11-15"],"actions":["undo","remove"],"amountCents":10000,"paidOn":"2026-10-29","verified":true,"priority":"low","wording":{"reasonCode":"auto","params":{}},"attempts":[{"local":0}]}]
    facts: {"trust":"verified_accepted","owner":"one","uncertain":false,"role":"received","relation":"new","match":"equal"}
  [after step 1]
    cycle bill-A@2026-11-15: {}
    combined bill-A@2026-11-15: rem=0 settled=true basis=billtap owed=10000 totals=10000 flagged=[] rows=[email:dec1.0:0=10000@2026-10-29]
    attempts: dec1.0:0:10000@2026-10-29:reported/accepted
    allocations: dec1.0:1:dec1.0:0->bill-A@2026-11-15:10000
--- step 2: statement Oct 28 $135 due (read 2026-10-29)
  proposal 0: eventKey=0:statement outcome=statement rule=R7.statement result=applied billId=bill-A occurrence=bill-A@2026-11-15
    owner={"kind":"owner","binding":{"bindingId":"bnd-A1","revision":1},"occurrence":"bill-A@2026-11-15","early":false}
    changes: apply_statement(occurrence=bill-A@2026-11-15, statementDate=2026-10-28, expected={"amountCents":13500,"basis":"statement"}); update_binding(bindingId=bnd-A1, set={"statementSeen":true})
    facts: {"trust":"verified_accepted","owner":"one","uncertain":false,"role":"statement","templateBinding":false,"stampFresh":true,"amount":"qualifying"}
  [after step 2]
    cycle bill-A@2026-11-15: {"statementDate":"2026-10-28","expected":{"amountCents":13500,"basis":"statement","decisionId":null}}
    combined bill-A@2026-11-15: rem=3500 settled=false basis=expected owed=13500 totals=10000 flagged=[] rows=[email:dec1.0:0=10000@2026-10-29]
    attempts: dec1.0:0:10000@2026-10-29:reported/accepted
    allocations: dec1.0:1:dec1.0:0->bill-A@2026-11-15:10000
--- step 3: returned $100 Nov 2 (read 2026-11-02)
  proposal 0: eventKey=0:returned outcome=alert rule=R6.open.alert result=applied billId=bill-A occurrence=bill-A@2026-11-15
    owner={"kind":"existing_attempt","attemptId":"dec1.0:0"}
    changes: set_attempt_status(attempt={"id":"dec1.0:0"}, lifecycle=failed, endedOn=2026-11-02, observationId=obs-3); reverse_allocation(allocationId=dec1.0:1, at=2026-11-02T15:00:00.000Z)
    effects: payment_failed/high
    facts: {"trust":"verified_accepted","owner":"one","uncertain":false,"role":"returned","link":"one","cycle":"open","coverage":"uncovered","target":"accepted","dateKnown":true,"ended":false}
  [after step 3]
    cycle bill-A@2026-11-15: {"statementDate":"2026-10-28","expected":{"amountCents":13500,"basis":"statement","decisionId":null}}
    combined bill-A@2026-11-15: rem=13500 settled=false basis=expected owed=13500 totals=0 flagged=[] rows=[]
    attempts: dec1.0:0:10000@2026-10-29:reported/failed/ended 2026-11-02
    allocations: dec1.0:1:dec1.0:0->bill-A@2026-11-15:10000 rev 2026-11-02T15:00:00.000Z

### C18-9b E (stored accepted attempts att-60, att-40)
  [initial]
    cycle bill-A@2026-11-15: {}
    combined bill-A@2026-11-15: rem=0 settled=true basis=billtap owed=10000 totals=10000 flagged=[] rows=[email:att-60=6000@2026-10-20,email:att-40=4000@2026-10-26]
    attempts: att-60:6000@2026-10-20:reported/accepted | att-40:4000@2026-10-26:reported/accepted
    allocations: al-60:att-60->bill-A@2026-11-15:6000 | al-40:att-40->bill-A@2026-11-15:4000
--- step 1: $0.00 statement Oct 28 (read 2026-10-28)
  proposal 0: eventKey=0:statement outcome=statement rule=R7.statement result=applied billId=bill-A occurrence=bill-A@2026-11-15
    owner={"kind":"owner","binding":{"bindingId":"bnd-A1","revision":1},"occurrence":"bill-A@2026-11-15","early":false}
    changes: apply_statement(occurrence=bill-A@2026-11-15, statementDate=2026-10-28, expected={"amountCents":0,"basis":"statement"}); update_binding(bindingId=bnd-A1, set={"statementSeen":true}); set_closure(occurrence=bill-A@2026-11-15, closedBy=nothing_due, asOf=2026-10-28)
    facts: {"trust":"verified_accepted","owner":"one","uncertain":false,"role":"statement","templateBinding":false,"stampFresh":true,"amount":"qualifying_zero"}
  [after step 1]
    cycle bill-A@2026-11-15: {"statementDate":"2026-10-28","expected":{"amountCents":0,"basis":"statement","decisionId":null},"closedBy":"nothing_due","closedAsOf":"2026-10-28"}
    combined bill-A@2026-11-15: rem=0 settled=true basis=closed owed=0 totals=10000 flagged=[] rows=[email:att-60=6000@2026-10-20,email:att-40=4000@2026-10-26]
    attempts: att-60:6000@2026-10-20:reported/accepted | att-40:4000@2026-10-26:reported/accepted
    allocations: al-60:att-60->bill-A@2026-11-15:6000 | al-40:att-40->bill-A@2026-11-15:4000
--- step 2: returned $40 Nov 2 (read 2026-11-02)
  proposal 0: eventKey=0:returned outcome=reopen rule=R6.failed.reopen result=applied billId=bill-A occurrence=bill-A@2026-11-15
    owner={"kind":"existing_attempt","attemptId":"att-40"}
    changes: set_attempt_status(attempt={"id":"att-40"}, lifecycle=failed, endedOn=2026-11-02, observationId=obs-2); reverse_allocation(allocationId=al-40, at=2026-11-02T15:00:00.000Z); clear_closure(occurrence=bill-A@2026-11-15); set_balance_assertion(occurrence=bill-A@2026-11-15, amountCents=0, statementDate=2026-10-28)
    effects: payment_reopened/high
    facts: {"trust":"verified_accepted","owner":"one","uncertain":false,"role":"returned","link":"one","cycle":"closed","coverage":"uncovered","target":"accepted","dateKnown":true,"ended":false}
  [after step 2]
    cycle bill-A@2026-11-15: {"statementDate":"2026-10-28","expected":{"amountCents":0,"basis":"statement","decisionId":null},"balanceAssertion":{"amountCents":0,"statementDate":"2026-10-28","decisionId":null}}
    combined bill-A@2026-11-15: rem=4000 settled=false basis=balance owed=0 totals=6000 flagged=[] rows=[email:att-60=6000@2026-10-20]
    attempts: att-60:6000@2026-10-20:reported/accepted | att-40:4000@2026-10-26:reported/failed/ended 2026-11-02
    allocations: al-60:att-60->bill-A@2026-11-15:6000 | al-40:att-40->bill-A@2026-11-15:4000 rev 2026-11-02T15:00:00.000Z
--- step 3: statement Nov 6, $40 due (read 2026-11-06)
  proposal 0: eventKey=0:statement outcome=statement rule=R7.statement result=applied billId=bill-A occurrence=bill-A@2026-11-15
    owner={"kind":"owner","binding":{"bindingId":"bnd-A1","revision":1},"occurrence":"bill-A@2026-11-15","early":false}
    changes: apply_statement(occurrence=bill-A@2026-11-15, statementDate=2026-11-06, expected={"amountCents":4000,"basis":"statement"})
    facts: {"trust":"verified_accepted","owner":"one","uncertain":false,"role":"statement","templateBinding":false,"stampFresh":true,"amount":"qualifying"}
  [after step 3]
    cycle bill-A@2026-11-15: {"statementDate":"2026-11-06","expected":{"amountCents":4000,"basis":"statement","decisionId":null},"balanceAssertion":{"amountCents":0,"statementDate":"2026-10-28","decisionId":null}}
    combined bill-A@2026-11-15: rem=4000 settled=false basis=balance owed=4000 totals=6000 flagged=[] rows=[email:att-60=6000@2026-10-20]
    attempts: att-60:6000@2026-10-20:reported/accepted | att-40:4000@2026-10-26:reported/failed/ended 2026-11-02
    allocations: al-60:att-60->bill-A@2026-11-15:6000 | al-40:att-40->bill-A@2026-11-15:4000 rev 2026-11-02T15:00:00.000Z
--- step 4: returned $60 Nov 10 (read 2026-11-10)
  proposal 0: eventKey=0:returned outcome=alert rule=R6.open.alert result=applied billId=bill-A occurrence=bill-A@2026-11-15
    owner={"kind":"existing_attempt","attemptId":"att-60"}
    changes: set_attempt_status(attempt={"id":"att-60"}, lifecycle=failed, endedOn=2026-11-10, observationId=obs-4); reverse_allocation(allocationId=al-60, at=2026-11-10T15:00:00.000Z)
    effects: payment_failed/high
    facts: {"trust":"verified_accepted","owner":"one","uncertain":false,"role":"returned","link":"one","cycle":"open","coverage":"uncovered","target":"accepted","dateKnown":true,"ended":false}
  [after step 4]
    cycle bill-A@2026-11-15: {"statementDate":"2026-11-06","expected":{"amountCents":4000,"basis":"statement","decisionId":null},"balanceAssertion":{"amountCents":0,"statementDate":"2026-10-28","decisionId":null}}
    combined bill-A@2026-11-15: rem=10000 settled=false basis=balance owed=4000 totals=0 flagged=[] rows=[]
    attempts: att-60:6000@2026-10-20:reported/failed/ended 2026-11-10 | att-40:4000@2026-10-26:reported/failed/ended 2026-11-02
    allocations: al-60:att-60->bill-A@2026-11-15:6000 rev 2026-11-10T15:00:00.000Z | al-40:att-40->bill-A@2026-11-15:4000 rev 2026-11-02T15:00:00.000Z

### C18-9b B (BillTap entries p-60, p-40, intent partial)
  [initial]
    cycle bill-A@2026-11-15: {}
    combined bill-A@2026-11-15: rem=0 settled=true basis=billtap owed=10000 totals=10000 flagged=[] rows=[billtap:p-60=6000@2026-10-20,billtap:p-40=4000@2026-10-26]
--- step 1: $0.00 statement Oct 28 (read 2026-10-28)
  proposal 0: eventKey=0:statement outcome=statement rule=R7.statement result=applied billId=bill-A occurrence=bill-A@2026-11-15
    owner={"kind":"owner","binding":{"bindingId":"bnd-A1","revision":1},"occurrence":"bill-A@2026-11-15","early":false}
    changes: apply_statement(occurrence=bill-A@2026-11-15, statementDate=2026-10-28, expected={"amountCents":0,"basis":"statement"}); update_binding(bindingId=bnd-A1, set={"statementSeen":true}); set_closure(occurrence=bill-A@2026-11-15, closedBy=nothing_due, asOf=2026-10-28)
    facts: {"trust":"verified_accepted","owner":"one","uncertain":false,"role":"statement","templateBinding":false,"stampFresh":true,"amount":"qualifying_zero"}
  [after step 1]
    cycle bill-A@2026-11-15: {"statementDate":"2026-10-28","expected":{"amountCents":0,"basis":"statement","decisionId":null},"closedBy":"nothing_due","closedAsOf":"2026-10-28"}
    combined bill-A@2026-11-15: rem=0 settled=true basis=closed owed=0 totals=10000 flagged=[] rows=[billtap:p-60=6000@2026-10-20,billtap:p-40=4000@2026-10-26]
--- step 2: returned $40 Nov 2 (read 2026-11-02)
  proposal 0: eventKey=0:returned outcome=reopen rule=R6.failed.reopen result=applied billId=bill-A occurrence=bill-A@2026-11-15
    owner={"kind":"owner","binding":{"bindingId":"bnd-A1","revision":1},"occurrence":"bill-A@2026-11-15","early":false}
    changes: put_overlay(local=0, billId=bill-A, paymentId=p-40, status=failed, failedOn=2026-11-02, evidenceIds=["obs-2"]); clear_closure(occurrence=bill-A@2026-11-15); set_balance_assertion(occurrence=bill-A@2026-11-15, amountCents=0, statementDate=2026-10-28)
    effects: payment_reopened/high
    facts: {"trust":"verified_accepted","owner":"one","uncertain":false,"role":"returned","link":"one","cycle":"closed","coverage":"uncovered","target":"accepted","dateKnown":true,"ended":false}
  [after step 2]
    cycle bill-A@2026-11-15: {"statementDate":"2026-10-28","expected":{"amountCents":0,"basis":"statement","decisionId":null},"balanceAssertion":{"amountCents":0,"statementDate":"2026-10-28","decisionId":null}}
    combined bill-A@2026-11-15: rem=4000 settled=false basis=balance owed=0 totals=6000 flagged=[] rows=[billtap:p-60=6000@2026-10-20]
    overlays: dec2.0:0:p-40:failed failedOn 2026-11-02
--- step 3: statement Nov 6, $40 due (read 2026-11-06)
  proposal 0: eventKey=0:statement outcome=statement rule=R7.statement result=applied billId=bill-A occurrence=bill-A@2026-11-15
    owner={"kind":"owner","binding":{"bindingId":"bnd-A1","revision":1},"occurrence":"bill-A@2026-11-15","early":false}
    changes: apply_statement(occurrence=bill-A@2026-11-15, statementDate=2026-11-06, expected={"amountCents":4000,"basis":"statement"})
    facts: {"trust":"verified_accepted","owner":"one","uncertain":false,"role":"statement","templateBinding":false,"stampFresh":true,"amount":"qualifying"}
  [after step 3]
    cycle bill-A@2026-11-15: {"statementDate":"2026-11-06","expected":{"amountCents":4000,"basis":"statement","decisionId":null},"balanceAssertion":{"amountCents":0,"statementDate":"2026-10-28","decisionId":null}}
    combined bill-A@2026-11-15: rem=4000 settled=false basis=balance owed=4000 totals=6000 flagged=[] rows=[billtap:p-60=6000@2026-10-20]
    overlays: dec2.0:0:p-40:failed failedOn 2026-11-02
--- step 4: returned $60 Nov 10 (read 2026-11-10)
  proposal 0: eventKey=0:returned outcome=alert rule=R6.open.alert result=applied billId=bill-A occurrence=bill-A@2026-11-15
    owner={"kind":"owner","binding":{"bindingId":"bnd-A1","revision":1},"occurrence":"bill-A@2026-11-15","early":false}
    changes: put_overlay(local=0, billId=bill-A, paymentId=p-60, status=failed, failedOn=2026-11-10, evidenceIds=["obs-4"])
    effects: payment_failed/high
    facts: {"trust":"verified_accepted","owner":"one","uncertain":false,"role":"returned","link":"one","cycle":"open","coverage":"uncovered","target":"accepted","dateKnown":true,"ended":false}
  [after step 4]
    cycle bill-A@2026-11-15: {"statementDate":"2026-11-06","expected":{"amountCents":4000,"basis":"statement","decisionId":null},"balanceAssertion":{"amountCents":0,"statementDate":"2026-10-28","decisionId":null}}
    combined bill-A@2026-11-15: rem=10000 settled=false basis=balance owed=4000 totals=0 flagged=[] rows=[]
    overlays: dec2.0:0:p-40:failed failedOn 2026-11-02 | dec4.0:0:p-60:failed failedOn 2026-11-10

### C18-9b B2 (BillTap entries p-60, p-40, intent settled)
  [initial]
    cycle bill-A@2026-11-15: {}
    combined bill-A@2026-11-15: rem=0 settled=true basis=billtap owed=10000 totals=10000 flagged=[] rows=[billtap:p-60=6000@2026-10-20,billtap:p-40=4000@2026-10-26]
--- step 1: $0.00 statement Oct 28 (read 2026-10-28)
  proposal 0: eventKey=0:statement outcome=statement rule=R7.statement result=applied billId=bill-A occurrence=bill-A@2026-11-15
    owner={"kind":"owner","binding":{"bindingId":"bnd-A1","revision":1},"occurrence":"bill-A@2026-11-15","early":false}
    changes: apply_statement(occurrence=bill-A@2026-11-15, statementDate=2026-10-28, expected={"amountCents":0,"basis":"statement"}); update_binding(bindingId=bnd-A1, set={"statementSeen":true}); set_closure(occurrence=bill-A@2026-11-15, closedBy=nothing_due, asOf=2026-10-28)
    facts: {"trust":"verified_accepted","owner":"one","uncertain":false,"role":"statement","templateBinding":false,"stampFresh":true,"amount":"qualifying_zero"}
  [after step 1]
    cycle bill-A@2026-11-15: {"statementDate":"2026-10-28","expected":{"amountCents":0,"basis":"statement","decisionId":null},"closedBy":"nothing_due","closedAsOf":"2026-10-28"}
    combined bill-A@2026-11-15: rem=0 settled=true basis=closed owed=0 totals=10000 flagged=[] rows=[billtap:p-60=6000@2026-10-20,billtap:p-40=4000@2026-10-26]
--- step 2: returned $40 Nov 2 (read 2026-11-02)
  proposal 0: eventKey=0:returned outcome=reopen rule=R6.failed.reopen result=applied billId=bill-A occurrence=bill-A@2026-11-15
    owner={"kind":"owner","binding":{"bindingId":"bnd-A1","revision":1},"occurrence":"bill-A@2026-11-15","early":false}
    changes: put_overlay(local=0, billId=bill-A, paymentId=p-40, status=failed, failedOn=2026-11-02, evidenceIds=["obs-2"]); clear_closure(occurrence=bill-A@2026-11-15); set_balance_assertion(occurrence=bill-A@2026-11-15, amountCents=0, statementDate=2026-10-28)
    effects: payment_reopened/high
    facts: {"trust":"verified_accepted","owner":"one","uncertain":false,"role":"returned","link":"one","cycle":"closed","coverage":"uncovered","target":"accepted","dateKnown":true,"ended":false}
  [after step 2]
    cycle bill-A@2026-11-15: {"statementDate":"2026-10-28","expected":{"amountCents":0,"basis":"statement","decisionId":null},"balanceAssertion":{"amountCents":0,"statementDate":"2026-10-28","decisionId":null}}
    combined bill-A@2026-11-15: rem=4000 settled=false basis=balance owed=0 totals=6000 flagged=[] rows=[billtap:p-60=6000@2026-10-20]
    overlays: dec2.0:0:p-40:failed failedOn 2026-11-02
--- step 3: statement Nov 6, $40 due (read 2026-11-06)
  proposal 0: eventKey=0:statement outcome=statement rule=R7.statement result=applied billId=bill-A occurrence=bill-A@2026-11-15
    owner={"kind":"owner","binding":{"bindingId":"bnd-A1","revision":1},"occurrence":"bill-A@2026-11-15","early":false}
    changes: apply_statement(occurrence=bill-A@2026-11-15, statementDate=2026-11-06, expected={"amountCents":4000,"basis":"statement"})
    facts: {"trust":"verified_accepted","owner":"one","uncertain":false,"role":"statement","templateBinding":false,"stampFresh":true,"amount":"qualifying"}
  [after step 3]
    cycle bill-A@2026-11-15: {"statementDate":"2026-11-06","expected":{"amountCents":4000,"basis":"statement","decisionId":null},"balanceAssertion":{"amountCents":0,"statementDate":"2026-10-28","decisionId":null}}
    combined bill-A@2026-11-15: rem=4000 settled=false basis=balance owed=4000 totals=6000 flagged=[] rows=[billtap:p-60=6000@2026-10-20]
    overlays: dec2.0:0:p-40:failed failedOn 2026-11-02
--- step 4: returned $60 Nov 10 (read 2026-11-10)
  proposal 0: eventKey=0:returned outcome=alert rule=R6.open.alert result=applied billId=bill-A occurrence=bill-A@2026-11-15
    owner={"kind":"owner","binding":{"bindingId":"bnd-A1","revision":1},"occurrence":"bill-A@2026-11-15","early":false}
    changes: put_overlay(local=0, billId=bill-A, paymentId=p-60, status=failed, failedOn=2026-11-10, evidenceIds=["obs-4"])
    effects: payment_failed/high
    facts: {"trust":"verified_accepted","owner":"one","uncertain":false,"role":"returned","link":"one","cycle":"open","coverage":"uncovered","target":"accepted","dateKnown":true,"ended":false}
  [after step 4]
    cycle bill-A@2026-11-15: {"statementDate":"2026-11-06","expected":{"amountCents":4000,"basis":"statement","decisionId":null},"balanceAssertion":{"amountCents":0,"statementDate":"2026-10-28","decisionId":null}}
    combined bill-A@2026-11-15: rem=10000 settled=false basis=balance owed=4000 totals=0 flagged=[] rows=[]
    overlays: dec2.0:0:p-40:failed failedOn 2026-11-02 | dec4.0:0:p-60:failed failedOn 2026-11-10

### C18-9c E (receipts decided)
  [initial]
    cycle bill-A@2026-11-15: {}
    combined bill-A@2026-11-15: rem=10000 settled=false basis=billtap owed=10000 totals=0 flagged=[] rows=[]
--- step 1: receipt $100 Oct 26 (read 2026-10-26)
  proposal 0: eventKey=0:received outcome=auto rule=R9.auto result=applied billId=bill-A occurrence=bill-A@2026-11-15
    owner={"kind":"owner","binding":{"bindingId":"bnd-A1","revision":1},"occurrence":"bill-A@2026-11-15","early":false}
    changes: create_attempt(local=0, billId=bill-A, bindingRevision=1, amountCents=10000, effectiveDate=2026-10-26, source=reported, lifecycle=accepted, evidenceIds=["obs-1"]); allocate(local=1, billId=bill-A, attempt={"local":0}, occurrence=bill-A@2026-11-15, amountCents=10000)
    effects: payment_confirmed/silent
    cards: [{"kind":"payment_row","billIds":["bill-A"],"occurrences":["bill-A@2026-11-15"],"actions":["undo","remove"],"amountCents":10000,"paidOn":"2026-10-26","verified":true,"priority":"low","wording":{"reasonCode":"auto","params":{}},"attempts":[{"local":0}]}]
    facts: {"trust":"verified_accepted","owner":"one","uncertain":false,"role":"received","relation":"new","match":"equal"}
  [after step 1]
    cycle bill-A@2026-11-15: {}
    combined bill-A@2026-11-15: rem=0 settled=true basis=billtap owed=10000 totals=10000 flagged=[] rows=[email:dec1.0:0=10000@2026-10-26]
    attempts: dec1.0:0:10000@2026-10-26:reported/accepted
    allocations: dec1.0:1:dec1.0:0->bill-A@2026-11-15:10000
--- step 2: $0.00 statement Oct 28 (read 2026-10-28)
  proposal 0: eventKey=0:statement outcome=statement rule=R7.statement result=applied billId=bill-A occurrence=bill-A@2026-11-15
    owner={"kind":"owner","binding":{"bindingId":"bnd-A1","revision":1},"occurrence":"bill-A@2026-11-15","early":false}
    changes: apply_statement(occurrence=bill-A@2026-11-15, statementDate=2026-10-28, expected={"amountCents":0,"basis":"statement"}); update_binding(bindingId=bnd-A1, set={"statementSeen":true}); set_closure(occurrence=bill-A@2026-11-15, closedBy=nothing_due, asOf=2026-10-28)
    facts: {"trust":"verified_accepted","owner":"one","uncertain":false,"role":"statement","templateBinding":false,"stampFresh":true,"amount":"qualifying_zero"}
  [after step 2]
    cycle bill-A@2026-11-15: {"statementDate":"2026-10-28","expected":{"amountCents":0,"basis":"statement","decisionId":null},"closedBy":"nothing_due","closedAsOf":"2026-10-28"}
    combined bill-A@2026-11-15: rem=0 settled=true basis=closed owed=0 totals=10000 flagged=[] rows=[email:dec1.0:0=10000@2026-10-26]
    attempts: dec1.0:0:10000@2026-10-26:reported/accepted
    allocations: dec1.0:1:dec1.0:0->bill-A@2026-11-15:10000
--- step 3: returned $100 Nov 2 (read 2026-11-02)
  proposal 0: eventKey=0:returned outcome=reopen rule=R6.failed.reopen result=applied billId=bill-A occurrence=bill-A@2026-11-15
    owner={"kind":"existing_attempt","attemptId":"dec1.0:0"}
    changes: set_attempt_status(attempt={"id":"dec1.0:0"}, lifecycle=failed, endedOn=2026-11-02, observationId=obs-3); reverse_allocation(allocationId=dec1.0:1, at=2026-11-02T15:00:00.000Z); clear_closure(occurrence=bill-A@2026-11-15); set_balance_assertion(occurrence=bill-A@2026-11-15, amountCents=0, statementDate=2026-10-28)
    effects: payment_reopened/high
    facts: {"trust":"verified_accepted","owner":"one","uncertain":false,"role":"returned","link":"one","cycle":"closed","coverage":"uncovered","target":"accepted","dateKnown":true,"ended":false}
  [after step 3]
    cycle bill-A@2026-11-15: {"statementDate":"2026-10-28","expected":{"amountCents":0,"basis":"statement","decisionId":null},"balanceAssertion":{"amountCents":0,"statementDate":"2026-10-28","decisionId":null}}
    combined bill-A@2026-11-15: rem=10000 settled=false basis=balance owed=0 totals=0 flagged=[] rows=[]
    attempts: dec1.0:0:10000@2026-10-26:reported/failed/ended 2026-11-02
    allocations: dec1.0:1:dec1.0:0->bill-A@2026-11-15:10000 rev 2026-11-02T15:00:00.000Z
--- step 4: receipt $100 Nov 4 (read 2026-11-04)
  proposal 0: eventKey=0:received outcome=auto rule=R9.auto result=applied billId=bill-A occurrence=bill-A@2026-11-15
    owner={"kind":"owner","binding":{"bindingId":"bnd-A1","revision":1},"occurrence":"bill-A@2026-11-15","early":false}
    changes: create_attempt(local=0, billId=bill-A, bindingRevision=1, amountCents=10000, effectiveDate=2026-11-04, source=reported, lifecycle=accepted, evidenceIds=["obs-4"]); allocate(local=1, billId=bill-A, attempt={"local":0}, occurrence=bill-A@2026-11-15, amountCents=10000)
    effects: payment_confirmed/silent
    cards: [{"kind":"payment_row","billIds":["bill-A"],"occurrences":["bill-A@2026-11-15"],"actions":["undo","remove"],"amountCents":10000,"paidOn":"2026-11-04","verified":true,"priority":"low","wording":{"reasonCode":"auto","params":{}},"attempts":[{"local":0}]}]
    facts: {"trust":"verified_accepted","owner":"one","uncertain":false,"role":"received","relation":"new","match":"equal"}
  [after step 4]
    cycle bill-A@2026-11-15: {"statementDate":"2026-10-28","expected":{"amountCents":0,"basis":"statement","decisionId":null},"balanceAssertion":{"amountCents":0,"statementDate":"2026-10-28","decisionId":null}}
    combined bill-A@2026-11-15: rem=0 settled=true basis=balance owed=0 totals=10000 flagged=[] rows=[email:dec4.0:0=10000@2026-11-04]
    attempts: dec1.0:0:10000@2026-10-26:reported/failed/ended 2026-11-02 | dec4.0:0:10000@2026-11-04:reported/accepted
    allocations: dec1.0:1:dec1.0:0->bill-A@2026-11-15:10000 rev 2026-11-02T15:00:00.000Z | dec4.0:1:dec4.0:0->bill-A@2026-11-15:10000
--- step 5: statement Nov 6, $150 due (read 2026-11-06)
  proposal 0: eventKey=0:statement outcome=statement rule=R7.statement result=applied billId=bill-A occurrence=bill-A@2026-11-15
    owner={"kind":"owner","binding":{"bindingId":"bnd-A1","revision":1},"occurrence":"bill-A@2026-11-15","early":false}
    changes: apply_statement(occurrence=bill-A@2026-11-15, statementDate=2026-11-06, expected={"amountCents":15000,"basis":"statement"})
    facts: {"trust":"verified_accepted","owner":"one","uncertain":false,"role":"statement","templateBinding":false,"stampFresh":true,"amount":"qualifying"}
  [after step 5]
    cycle bill-A@2026-11-15: {"statementDate":"2026-11-06","expected":{"amountCents":15000,"basis":"statement","decisionId":null},"balanceAssertion":{"amountCents":0,"statementDate":"2026-10-28","decisionId":null}}
    combined bill-A@2026-11-15: rem=0 settled=true basis=balance owed=15000 totals=10000 flagged=[] rows=[email:dec4.0:0=10000@2026-11-04]
    attempts: dec1.0:0:10000@2026-10-26:reported/failed/ended 2026-11-02 | dec4.0:0:10000@2026-11-04:reported/accepted
    allocations: dec1.0:1:dec1.0:0->bill-A@2026-11-15:10000 rev 2026-11-02T15:00:00.000Z | dec4.0:1:dec4.0:0->bill-A@2026-11-15:10000

### C18-9c B (BillTap entry p-1 Oct 26; p-2 Nov 4 appears in host read at Nov 4)
  [initial]
    cycle bill-A@2026-11-15: {}
    combined bill-A@2026-11-15: rem=0 settled=true basis=billtap owed=10000 totals=10000 flagged=[] rows=[billtap:p-1=10000@2026-10-26]
--- step 1: $0.00 statement Oct 28 (read 2026-10-28)
  proposal 0: eventKey=0:statement outcome=statement rule=R7.statement result=applied billId=bill-A occurrence=bill-A@2026-11-15
    owner={"kind":"owner","binding":{"bindingId":"bnd-A1","revision":1},"occurrence":"bill-A@2026-11-15","early":false}
    changes: apply_statement(occurrence=bill-A@2026-11-15, statementDate=2026-10-28, expected={"amountCents":0,"basis":"statement"}); update_binding(bindingId=bnd-A1, set={"statementSeen":true}); set_closure(occurrence=bill-A@2026-11-15, closedBy=nothing_due, asOf=2026-10-28)
    facts: {"trust":"verified_accepted","owner":"one","uncertain":false,"role":"statement","templateBinding":false,"stampFresh":true,"amount":"qualifying_zero"}
  [after step 1]
    cycle bill-A@2026-11-15: {"statementDate":"2026-10-28","expected":{"amountCents":0,"basis":"statement","decisionId":null},"closedBy":"nothing_due","closedAsOf":"2026-10-28"}
    combined bill-A@2026-11-15: rem=0 settled=true basis=closed owed=0 totals=10000 flagged=[] rows=[billtap:p-1=10000@2026-10-26]
--- step 2: returned $100 Nov 2 (read 2026-11-02)
  proposal 0: eventKey=0:returned outcome=reopen rule=R6.failed.reopen result=applied billId=bill-A occurrence=bill-A@2026-11-15
    owner={"kind":"owner","binding":{"bindingId":"bnd-A1","revision":1},"occurrence":"bill-A@2026-11-15","early":false}
    changes: put_overlay(local=0, billId=bill-A, paymentId=p-1, status=failed, failedOn=2026-11-02, evidenceIds=["obs-2"]); clear_closure(occurrence=bill-A@2026-11-15); set_balance_assertion(occurrence=bill-A@2026-11-15, amountCents=0, statementDate=2026-10-28)
    effects: payment_reopened/high
    facts: {"trust":"verified_accepted","owner":"one","uncertain":false,"role":"returned","link":"one","cycle":"closed","coverage":"uncovered","target":"accepted","dateKnown":true,"ended":false}
  [after step 2]
    cycle bill-A@2026-11-15: {"statementDate":"2026-10-28","expected":{"amountCents":0,"basis":"statement","decisionId":null},"balanceAssertion":{"amountCents":0,"statementDate":"2026-10-28","decisionId":null}}
    combined bill-A@2026-11-15: rem=10000 settled=false basis=balance owed=0 totals=0 flagged=[] rows=[]
    overlays: dec2.0:0:p-1:failed failedOn 2026-11-02
--- host read changes: user marks $100 paid Nov 4 (p-2)
  [before host change]
    cycle bill-A@2026-11-15: {"statementDate":"2026-10-28","expected":{"amountCents":0,"basis":"statement","decisionId":null},"balanceAssertion":{"amountCents":0,"statementDate":"2026-10-28","decisionId":null}}
    combined bill-A@2026-11-15: rem=10000 settled=false basis=balance owed=0 totals=0 flagged=[] rows=[]
    overlays: dec2.0:0:p-1:failed failedOn 2026-11-02
  [after host change]
    cycle bill-A@2026-11-15: {"statementDate":"2026-10-28","expected":{"amountCents":0,"basis":"statement","decisionId":null},"balanceAssertion":{"amountCents":0,"statementDate":"2026-10-28","decisionId":null}}
    combined bill-A@2026-11-15: rem=0 settled=true basis=balance owed=0 totals=10000 flagged=[] rows=[billtap:p-2=10000@2026-11-04]
    overlays: dec2.0:0:p-1:failed failedOn 2026-11-02
--- step 3: statement Nov 6, $150 due (read 2026-11-06)
  proposal 0: eventKey=0:statement outcome=statement rule=R7.statement result=applied billId=bill-A occurrence=bill-A@2026-11-15
    owner={"kind":"owner","binding":{"bindingId":"bnd-A1","revision":1},"occurrence":"bill-A@2026-11-15","early":false}
    changes: apply_statement(occurrence=bill-A@2026-11-15, statementDate=2026-11-06, expected={"amountCents":15000,"basis":"statement"})
    facts: {"trust":"verified_accepted","owner":"one","uncertain":false,"role":"statement","templateBinding":false,"stampFresh":true,"amount":"qualifying"}
  [after step 3]
    cycle bill-A@2026-11-15: {"statementDate":"2026-11-06","expected":{"amountCents":15000,"basis":"statement","decisionId":null},"balanceAssertion":{"amountCents":0,"statementDate":"2026-10-28","decisionId":null}}
    combined bill-A@2026-11-15: rem=0 settled=true basis=balance owed=15000 totals=10000 flagged=[] rows=[billtap:p-2=10000@2026-11-04]
    overlays: dec2.0:0:p-1:failed failedOn 2026-11-02

### C18-9a E (receipt decided)
  [initial]
    cycle bill-A@2026-11-15: {}
    combined bill-A@2026-11-15: rem=10000 settled=false basis=billtap owed=10000 totals=0 flagged=[] rows=[]
--- step 1: receipt $100 Oct 26 (read 2026-10-26)
  proposal 0: eventKey=0:received outcome=auto rule=R9.auto result=applied billId=bill-A occurrence=bill-A@2026-11-15
    owner={"kind":"owner","binding":{"bindingId":"bnd-A1","revision":1},"occurrence":"bill-A@2026-11-15","early":false}
    changes: create_attempt(local=0, billId=bill-A, bindingRevision=1, amountCents=10000, effectiveDate=2026-10-26, source=reported, lifecycle=accepted, evidenceIds=["obs-1"]); allocate(local=1, billId=bill-A, attempt={"local":0}, occurrence=bill-A@2026-11-15, amountCents=10000)
    effects: payment_confirmed/silent
    cards: [{"kind":"payment_row","billIds":["bill-A"],"occurrences":["bill-A@2026-11-15"],"actions":["undo","remove"],"amountCents":10000,"paidOn":"2026-10-26","verified":true,"priority":"low","wording":{"reasonCode":"auto","params":{}},"attempts":[{"local":0}]}]
    facts: {"trust":"verified_accepted","owner":"one","uncertain":false,"role":"received","relation":"new","match":"equal"}
  [after step 1]
    cycle bill-A@2026-11-15: {}
    combined bill-A@2026-11-15: rem=0 settled=true basis=billtap owed=10000 totals=10000 flagged=[] rows=[email:dec1.0:0=10000@2026-10-26]
    attempts: dec1.0:0:10000@2026-10-26:reported/accepted
    allocations: dec1.0:1:dec1.0:0->bill-A@2026-11-15:10000
--- step 2: $0.00 statement Oct 28 (read 2026-10-28)
  proposal 0: eventKey=0:statement outcome=statement rule=R7.statement result=applied billId=bill-A occurrence=bill-A@2026-11-15
    owner={"kind":"owner","binding":{"bindingId":"bnd-A1","revision":1},"occurrence":"bill-A@2026-11-15","early":false}
    changes: apply_statement(occurrence=bill-A@2026-11-15, statementDate=2026-10-28, expected={"amountCents":0,"basis":"statement"}); update_binding(bindingId=bnd-A1, set={"statementSeen":true}); set_closure(occurrence=bill-A@2026-11-15, closedBy=nothing_due, asOf=2026-10-28)
    facts: {"trust":"verified_accepted","owner":"one","uncertain":false,"role":"statement","templateBinding":false,"stampFresh":true,"amount":"qualifying_zero"}
  [after step 2]
    cycle bill-A@2026-11-15: {"statementDate":"2026-10-28","expected":{"amountCents":0,"basis":"statement","decisionId":null},"closedBy":"nothing_due","closedAsOf":"2026-10-28"}
    combined bill-A@2026-11-15: rem=0 settled=true basis=closed owed=0 totals=10000 flagged=[] rows=[email:dec1.0:0=10000@2026-10-26]
    attempts: dec1.0:0:10000@2026-10-26:reported/accepted
    allocations: dec1.0:1:dec1.0:0->bill-A@2026-11-15:10000
--- step 3: returned $100 Nov 2 (read 2026-11-02)
  proposal 0: eventKey=0:returned outcome=reopen rule=R6.failed.reopen result=applied billId=bill-A occurrence=bill-A@2026-11-15
    owner={"kind":"existing_attempt","attemptId":"dec1.0:0"}
    changes: set_attempt_status(attempt={"id":"dec1.0:0"}, lifecycle=failed, endedOn=2026-11-02, observationId=obs-3); reverse_allocation(allocationId=dec1.0:1, at=2026-11-02T15:00:00.000Z); clear_closure(occurrence=bill-A@2026-11-15); set_balance_assertion(occurrence=bill-A@2026-11-15, amountCents=0, statementDate=2026-10-28)
    effects: payment_reopened/high
    facts: {"trust":"verified_accepted","owner":"one","uncertain":false,"role":"returned","link":"one","cycle":"closed","coverage":"uncovered","target":"accepted","dateKnown":true,"ended":false}
  [after step 3]
    cycle bill-A@2026-11-15: {"statementDate":"2026-10-28","expected":{"amountCents":0,"basis":"statement","decisionId":null},"balanceAssertion":{"amountCents":0,"statementDate":"2026-10-28","decisionId":null}}
    combined bill-A@2026-11-15: rem=10000 settled=false basis=balance owed=0 totals=0 flagged=[] rows=[]
    attempts: dec1.0:0:10000@2026-10-26:reported/failed/ended 2026-11-02
    allocations: dec1.0:1:dec1.0:0->bill-A@2026-11-15:10000 rev 2026-11-02T15:00:00.000Z
--- step 4: statement Nov 6, $135 due (read 2026-11-06)
  proposal 0: eventKey=0:statement outcome=statement rule=R7.statement result=applied billId=bill-A occurrence=bill-A@2026-11-15
    owner={"kind":"owner","binding":{"bindingId":"bnd-A1","revision":1},"occurrence":"bill-A@2026-11-15","early":false}
    changes: apply_statement(occurrence=bill-A@2026-11-15, statementDate=2026-11-06, expected={"amountCents":13500,"basis":"statement"})
    facts: {"trust":"verified_accepted","owner":"one","uncertain":false,"role":"statement","templateBinding":false,"stampFresh":true,"amount":"qualifying"}
  [after step 4]
    cycle bill-A@2026-11-15: {"statementDate":"2026-11-06","expected":{"amountCents":13500,"basis":"statement","decisionId":null},"balanceAssertion":{"amountCents":0,"statementDate":"2026-10-28","decisionId":null}}
    combined bill-A@2026-11-15: rem=10000 settled=false basis=balance owed=13500 totals=0 flagged=[] rows=[]
    attempts: dec1.0:0:10000@2026-10-26:reported/failed/ended 2026-11-02
    allocations: dec1.0:1:dec1.0:0->bill-A@2026-11-15:10000 rev 2026-11-02T15:00:00.000Z

### C18-9a E2 (stored accepted attempt+allocation)
  [initial]
    cycle bill-A@2026-11-15: {}
    combined bill-A@2026-11-15: rem=0 settled=true basis=billtap owed=10000 totals=10000 flagged=[] rows=[email:att-1=10000@2026-10-26]
    attempts: att-1:10000@2026-10-26:reported/accepted
    allocations: al-1:att-1->bill-A@2026-11-15:10000
--- step 1: $0.00 statement Oct 28 (read 2026-10-28)
  proposal 0: eventKey=0:statement outcome=statement rule=R7.statement result=applied billId=bill-A occurrence=bill-A@2026-11-15
    owner={"kind":"owner","binding":{"bindingId":"bnd-A1","revision":1},"occurrence":"bill-A@2026-11-15","early":false}
    changes: apply_statement(occurrence=bill-A@2026-11-15, statementDate=2026-10-28, expected={"amountCents":0,"basis":"statement"}); update_binding(bindingId=bnd-A1, set={"statementSeen":true}); set_closure(occurrence=bill-A@2026-11-15, closedBy=nothing_due, asOf=2026-10-28)
    facts: {"trust":"verified_accepted","owner":"one","uncertain":false,"role":"statement","templateBinding":false,"stampFresh":true,"amount":"qualifying_zero"}
  [after step 1]
    cycle bill-A@2026-11-15: {"statementDate":"2026-10-28","expected":{"amountCents":0,"basis":"statement","decisionId":null},"closedBy":"nothing_due","closedAsOf":"2026-10-28"}
    combined bill-A@2026-11-15: rem=0 settled=true basis=closed owed=0 totals=10000 flagged=[] rows=[email:att-1=10000@2026-10-26]
    attempts: att-1:10000@2026-10-26:reported/accepted
    allocations: al-1:att-1->bill-A@2026-11-15:10000
--- step 2: returned $100 Nov 2 (read 2026-11-02)
  proposal 0: eventKey=0:returned outcome=reopen rule=R6.failed.reopen result=applied billId=bill-A occurrence=bill-A@2026-11-15
    owner={"kind":"existing_attempt","attemptId":"att-1"}
    changes: set_attempt_status(attempt={"id":"att-1"}, lifecycle=failed, endedOn=2026-11-02, observationId=obs-2); reverse_allocation(allocationId=al-1, at=2026-11-02T15:00:00.000Z); clear_closure(occurrence=bill-A@2026-11-15); set_balance_assertion(occurrence=bill-A@2026-11-15, amountCents=0, statementDate=2026-10-28)
    effects: payment_reopened/high
    facts: {"trust":"verified_accepted","owner":"one","uncertain":false,"role":"returned","link":"one","cycle":"closed","coverage":"uncovered","target":"accepted","dateKnown":true,"ended":false}
  [after step 2]
    cycle bill-A@2026-11-15: {"statementDate":"2026-10-28","expected":{"amountCents":0,"basis":"statement","decisionId":null},"balanceAssertion":{"amountCents":0,"statementDate":"2026-10-28","decisionId":null}}
    combined bill-A@2026-11-15: rem=10000 settled=false basis=balance owed=0 totals=0 flagged=[] rows=[]
    attempts: att-1:10000@2026-10-26:reported/failed/ended 2026-11-02
    allocations: al-1:att-1->bill-A@2026-11-15:10000 rev 2026-11-02T15:00:00.000Z
--- step 3: statement Nov 6, $135 due (read 2026-11-06)
  proposal 0: eventKey=0:statement outcome=statement rule=R7.statement result=applied billId=bill-A occurrence=bill-A@2026-11-15
    owner={"kind":"owner","binding":{"bindingId":"bnd-A1","revision":1},"occurrence":"bill-A@2026-11-15","early":false}
    changes: apply_statement(occurrence=bill-A@2026-11-15, statementDate=2026-11-06, expected={"amountCents":13500,"basis":"statement"})
    facts: {"trust":"verified_accepted","owner":"one","uncertain":false,"role":"statement","templateBinding":false,"stampFresh":true,"amount":"qualifying"}
  [after step 3]
    cycle bill-A@2026-11-15: {"statementDate":"2026-11-06","expected":{"amountCents":13500,"basis":"statement","decisionId":null},"balanceAssertion":{"amountCents":0,"statementDate":"2026-10-28","decisionId":null}}
    combined bill-A@2026-11-15: rem=10000 settled=false basis=balance owed=13500 totals=0 flagged=[] rows=[]
    attempts: att-1:10000@2026-10-26:reported/failed/ended 2026-11-02
    allocations: al-1:att-1->bill-A@2026-11-15:10000 rev 2026-11-02T15:00:00.000Z

### C18-9a B (BillTap entry p-1)
  [initial]
    cycle bill-A@2026-11-15: {}
    combined bill-A@2026-11-15: rem=0 settled=true basis=billtap owed=10000 totals=10000 flagged=[] rows=[billtap:p-1=10000@2026-10-26]
--- step 1: $0.00 statement Oct 28 (read 2026-10-28)
  proposal 0: eventKey=0:statement outcome=statement rule=R7.statement result=applied billId=bill-A occurrence=bill-A@2026-11-15
    owner={"kind":"owner","binding":{"bindingId":"bnd-A1","revision":1},"occurrence":"bill-A@2026-11-15","early":false}
    changes: apply_statement(occurrence=bill-A@2026-11-15, statementDate=2026-10-28, expected={"amountCents":0,"basis":"statement"}); update_binding(bindingId=bnd-A1, set={"statementSeen":true}); set_closure(occurrence=bill-A@2026-11-15, closedBy=nothing_due, asOf=2026-10-28)
    facts: {"trust":"verified_accepted","owner":"one","uncertain":false,"role":"statement","templateBinding":false,"stampFresh":true,"amount":"qualifying_zero"}
  [after step 1]
    cycle bill-A@2026-11-15: {"statementDate":"2026-10-28","expected":{"amountCents":0,"basis":"statement","decisionId":null},"closedBy":"nothing_due","closedAsOf":"2026-10-28"}
    combined bill-A@2026-11-15: rem=0 settled=true basis=closed owed=0 totals=10000 flagged=[] rows=[billtap:p-1=10000@2026-10-26]
--- step 2: returned $100 Nov 2 (read 2026-11-02)
  proposal 0: eventKey=0:returned outcome=reopen rule=R6.failed.reopen result=applied billId=bill-A occurrence=bill-A@2026-11-15
    owner={"kind":"owner","binding":{"bindingId":"bnd-A1","revision":1},"occurrence":"bill-A@2026-11-15","early":false}
    changes: put_overlay(local=0, billId=bill-A, paymentId=p-1, status=failed, failedOn=2026-11-02, evidenceIds=["obs-2"]); clear_closure(occurrence=bill-A@2026-11-15); set_balance_assertion(occurrence=bill-A@2026-11-15, amountCents=0, statementDate=2026-10-28)
    effects: payment_reopened/high
    facts: {"trust":"verified_accepted","owner":"one","uncertain":false,"role":"returned","link":"one","cycle":"closed","coverage":"uncovered","target":"accepted","dateKnown":true,"ended":false}
  [after step 2]
    cycle bill-A@2026-11-15: {"statementDate":"2026-10-28","expected":{"amountCents":0,"basis":"statement","decisionId":null},"balanceAssertion":{"amountCents":0,"statementDate":"2026-10-28","decisionId":null}}
    combined bill-A@2026-11-15: rem=10000 settled=false basis=balance owed=0 totals=0 flagged=[] rows=[]
    overlays: dec2.0:0:p-1:failed failedOn 2026-11-02
--- step 3: statement Nov 6, $135 due (read 2026-11-06)
  proposal 0: eventKey=0:statement outcome=statement rule=R7.statement result=applied billId=bill-A occurrence=bill-A@2026-11-15
    owner={"kind":"owner","binding":{"bindingId":"bnd-A1","revision":1},"occurrence":"bill-A@2026-11-15","early":false}
    changes: apply_statement(occurrence=bill-A@2026-11-15, statementDate=2026-11-06, expected={"amountCents":13500,"basis":"statement"})
    facts: {"trust":"verified_accepted","owner":"one","uncertain":false,"role":"statement","templateBinding":false,"stampFresh":true,"amount":"qualifying"}
  [after step 3]
    cycle bill-A@2026-11-15: {"statementDate":"2026-11-06","expected":{"amountCents":13500,"basis":"statement","decisionId":null},"balanceAssertion":{"amountCents":0,"statementDate":"2026-10-28","decisionId":null}}
    combined bill-A@2026-11-15: rem=10000 settled=false basis=balance owed=13500 totals=0 flagged=[] rows=[]
    overlays: dec2.0:0:p-1:failed failedOn 2026-11-02

```

### Appendix B.M24

```text
### C18-9e E (receipt decided)
  [initial]
    cycle bill-A@2026-11-15: {}
    combined bill-A@2026-11-15: rem=10000 settled=false basis=billtap owed=10000 totals=0 flagged=[] rows=[]
--- step 1: receipt $100 Oct 26 (read 2026-10-26)
  proposal 0: eventKey=0:received outcome=auto rule=R9.auto result=applied billId=bill-A occurrence=bill-A@2026-11-15
    owner={"kind":"owner","binding":{"bindingId":"bnd-A1","revision":1},"occurrence":"bill-A@2026-11-15","early":false}
    changes: create_attempt(local=0, billId=bill-A, bindingRevision=1, amountCents=10000, effectiveDate=2026-10-26, source=reported, lifecycle=accepted, evidenceIds=["obs-1"]); allocate(local=1, billId=bill-A, attempt={"local":0}, occurrence=bill-A@2026-11-15, amountCents=10000)
    effects: payment_confirmed/silent
    cards: [{"kind":"payment_row","billIds":["bill-A"],"occurrences":["bill-A@2026-11-15"],"actions":["undo","remove"],"amountCents":10000,"paidOn":"2026-10-26","verified":true,"priority":"low","wording":{"reasonCode":"auto","params":{}},"attempts":[{"local":0}]}]
    facts: {"trust":"verified_accepted","owner":"one","uncertain":false,"role":"received","relation":"new","match":"equal"}
  [after step 1]
    cycle bill-A@2026-11-15: {}
    combined bill-A@2026-11-15: rem=0 settled=true basis=billtap owed=10000 totals=10000 flagged=[] rows=[email:dec1.0:0=10000@2026-10-26]
    attempts: dec1.0:0:10000@2026-10-26:reported/accepted
    allocations: dec1.0:1:dec1.0:0->bill-A@2026-11-15:10000
--- step 2: $0.00 statement Oct 28 (read 2026-10-28)
  proposal 0: eventKey=0:statement outcome=statement rule=R7.statement result=applied billId=bill-A occurrence=bill-A@2026-11-15
    owner={"kind":"owner","binding":{"bindingId":"bnd-A1","revision":1},"occurrence":"bill-A@2026-11-15","early":false}
    changes: apply_statement(occurrence=bill-A@2026-11-15, statementDate=2026-10-28, expected={"amountCents":0,"basis":"statement"}); update_binding(bindingId=bnd-A1, set={"statementSeen":true}); set_closure(occurrence=bill-A@2026-11-15, closedBy=nothing_due, asOf=2026-10-28)
    facts: {"trust":"verified_accepted","owner":"one","uncertain":false,"role":"statement","templateBinding":false,"stampFresh":true,"amount":"qualifying_zero"}
  [after step 2]
    cycle bill-A@2026-11-15: {"statementDate":"2026-10-28","expected":{"amountCents":0,"basis":"statement","decisionId":null},"closedBy":"nothing_due","closedAsOf":"2026-10-28"}
    combined bill-A@2026-11-15: rem=0 settled=true basis=closed owed=0 totals=10000 flagged=[] rows=[email:dec1.0:0=10000@2026-10-26]
    attempts: dec1.0:0:10000@2026-10-26:reported/accepted
    allocations: dec1.0:1:dec1.0:0->bill-A@2026-11-15:10000
--- step 3: returned $100 Nov 2 (reopens) (read 2026-11-02)
  proposal 0: eventKey=0:returned outcome=reopen rule=R6.failed.reopen result=applied billId=bill-A occurrence=bill-A@2026-11-15
    owner={"kind":"existing_attempt","attemptId":"dec1.0:0"}
    changes: set_attempt_status(attempt={"id":"dec1.0:0"}, lifecycle=failed, endedOn=2026-11-02, observationId=obs-3); reverse_allocation(allocationId=dec1.0:1, at=2026-11-02T15:00:00.000Z); clear_closure(occurrence=bill-A@2026-11-15); set_balance_assertion(occurrence=bill-A@2026-11-15, amountCents=0, statementDate=2026-10-28)
    effects: payment_reopened/high
    facts: {"trust":"verified_accepted","owner":"one","uncertain":false,"role":"returned","link":"one","cycle":"closed","coverage":"uncovered","target":"accepted","dateKnown":true,"ended":false}
  [after step 3]
    cycle bill-A@2026-11-15: {"statementDate":"2026-10-28","expected":{"amountCents":0,"basis":"statement","decisionId":null},"balanceAssertion":{"amountCents":0,"statementDate":"2026-10-28","decisionId":null}}
    combined bill-A@2026-11-15: rem=10000 settled=false basis=balance owed=0 totals=0 flagged=[] rows=[]
    attempts: dec1.0:0:10000@2026-10-26:reported/failed/ended 2026-11-02
    allocations: dec1.0:1:dec1.0:0->bill-A@2026-11-15:10000 rev 2026-11-02T15:00:00.000Z
--- step 4: SAME $0.00 statement Oct 28 read again (read 2026-11-03; new observation, same date and amount)
  proposal 0: eventKey=0:statement outcome=statement rule=R7.statement result=applied billId=bill-A occurrence=bill-A@2026-11-15
    owner={"kind":"owner","binding":{"bindingId":"bnd-A1","revision":1},"occurrence":"bill-A@2026-11-15","early":false}
    changes: apply_statement(occurrence=bill-A@2026-11-15, statementDate=2026-10-28, expected={"amountCents":0,"basis":"statement"}); set_closure(occurrence=bill-A@2026-11-15, closedBy=nothing_due, asOf=2026-10-28)
    facts: {"trust":"verified_accepted","owner":"one","uncertain":false,"role":"statement","templateBinding":false,"stampFresh":true,"amount":"qualifying_zero"}
  [after step 4]
    cycle bill-A@2026-11-15: {"statementDate":"2026-10-28","expected":{"amountCents":0,"basis":"statement","decisionId":null},"closedBy":"nothing_due","closedAsOf":"2026-10-28","balanceAssertion":{"amountCents":0,"statementDate":"2026-10-28","decisionId":null}}
    combined bill-A@2026-11-15: rem=0 settled=true basis=closed owed=0 totals=0 flagged=[] rows=[]
    attempts: dec1.0:0:10000@2026-10-26:reported/failed/ended 2026-11-02
    allocations: dec1.0:1:dec1.0:0->bill-A@2026-11-15:10000 rev 2026-11-02T15:00:00.000Z
--- step 5: SAME $0.00 statement Oct 28 read a third time (read 2026-11-04)
  proposal 0: eventKey=0:statement outcome=statement rule=R7.statement result=applied billId=bill-A occurrence=bill-A@2026-11-15
    owner={"kind":"owner","binding":{"bindingId":"bnd-A1","revision":1},"occurrence":"bill-A@2026-11-15","early":false}
    changes: apply_statement(occurrence=bill-A@2026-11-15, statementDate=2026-10-28, expected={"amountCents":0,"basis":"statement"}); set_closure(occurrence=bill-A@2026-11-15, closedBy=nothing_due, asOf=2026-10-28)
    facts: {"trust":"verified_accepted","owner":"one","uncertain":false,"role":"statement","templateBinding":false,"stampFresh":true,"amount":"qualifying_zero"}
  [after step 5]
    cycle bill-A@2026-11-15: {"statementDate":"2026-10-28","expected":{"amountCents":0,"basis":"statement","decisionId":null},"closedBy":"nothing_due","closedAsOf":"2026-10-28","balanceAssertion":{"amountCents":0,"statementDate":"2026-10-28","decisionId":null}}
    combined bill-A@2026-11-15: rem=0 settled=true basis=closed owed=0 totals=0 flagged=[] rows=[]
    attempts: dec1.0:0:10000@2026-10-26:reported/failed/ended 2026-11-02
    allocations: dec1.0:1:dec1.0:0->bill-A@2026-11-15:10000 rev 2026-11-02T15:00:00.000Z

### C18-9e B (BillTap entry p-1 $100 Oct 26)
  [initial]
    cycle bill-A@2026-11-15: {}
    combined bill-A@2026-11-15: rem=0 settled=true basis=billtap owed=10000 totals=10000 flagged=[] rows=[billtap:p-1=10000@2026-10-26]
--- step 1: $0.00 statement Oct 28 (read 2026-10-28)
  proposal 0: eventKey=0:statement outcome=statement rule=R7.statement result=applied billId=bill-A occurrence=bill-A@2026-11-15
    owner={"kind":"owner","binding":{"bindingId":"bnd-A1","revision":1},"occurrence":"bill-A@2026-11-15","early":false}
    changes: apply_statement(occurrence=bill-A@2026-11-15, statementDate=2026-10-28, expected={"amountCents":0,"basis":"statement"}); update_binding(bindingId=bnd-A1, set={"statementSeen":true}); set_closure(occurrence=bill-A@2026-11-15, closedBy=nothing_due, asOf=2026-10-28)
    facts: {"trust":"verified_accepted","owner":"one","uncertain":false,"role":"statement","templateBinding":false,"stampFresh":true,"amount":"qualifying_zero"}
  [after step 1]
    cycle bill-A@2026-11-15: {"statementDate":"2026-10-28","expected":{"amountCents":0,"basis":"statement","decisionId":null},"closedBy":"nothing_due","closedAsOf":"2026-10-28"}
    combined bill-A@2026-11-15: rem=0 settled=true basis=closed owed=0 totals=10000 flagged=[] rows=[billtap:p-1=10000@2026-10-26]
--- step 2: returned $100 Nov 2 (reopens) (read 2026-11-02)
  proposal 0: eventKey=0:returned outcome=reopen rule=R6.failed.reopen result=applied billId=bill-A occurrence=bill-A@2026-11-15
    owner={"kind":"owner","binding":{"bindingId":"bnd-A1","revision":1},"occurrence":"bill-A@2026-11-15","early":false}
    changes: put_overlay(local=0, billId=bill-A, paymentId=p-1, status=failed, failedOn=2026-11-02, evidenceIds=["obs-2"]); clear_closure(occurrence=bill-A@2026-11-15); set_balance_assertion(occurrence=bill-A@2026-11-15, amountCents=0, statementDate=2026-10-28)
    effects: payment_reopened/high
    facts: {"trust":"verified_accepted","owner":"one","uncertain":false,"role":"returned","link":"one","cycle":"closed","coverage":"uncovered","target":"accepted","dateKnown":true,"ended":false}
  [after step 2]
    cycle bill-A@2026-11-15: {"statementDate":"2026-10-28","expected":{"amountCents":0,"basis":"statement","decisionId":null},"balanceAssertion":{"amountCents":0,"statementDate":"2026-10-28","decisionId":null}}
    combined bill-A@2026-11-15: rem=10000 settled=false basis=balance owed=0 totals=0 flagged=[] rows=[]
    overlays: dec2.0:0:p-1:failed failedOn 2026-11-02
--- step 3: SAME $0.00 statement Oct 28 read again (read 2026-11-03)
  proposal 0: eventKey=0:statement outcome=statement rule=R7.statement result=applied billId=bill-A occurrence=bill-A@2026-11-15
    owner={"kind":"owner","binding":{"bindingId":"bnd-A1","revision":1},"occurrence":"bill-A@2026-11-15","early":false}
    changes: apply_statement(occurrence=bill-A@2026-11-15, statementDate=2026-10-28, expected={"amountCents":0,"basis":"statement"}); set_closure(occurrence=bill-A@2026-11-15, closedBy=nothing_due, asOf=2026-10-28)
    facts: {"trust":"verified_accepted","owner":"one","uncertain":false,"role":"statement","templateBinding":false,"stampFresh":true,"amount":"qualifying_zero"}
  [after step 3]
    cycle bill-A@2026-11-15: {"statementDate":"2026-10-28","expected":{"amountCents":0,"basis":"statement","decisionId":null},"closedBy":"nothing_due","closedAsOf":"2026-10-28","balanceAssertion":{"amountCents":0,"statementDate":"2026-10-28","decisionId":null}}
    combined bill-A@2026-11-15: rem=0 settled=true basis=closed owed=0 totals=0 flagged=[] rows=[]
    overlays: dec2.0:0:p-1:failed failedOn 2026-11-02

### C18-9e S (variant: $135 statement Oct 28; same statement re-read after the return)
  [initial]
    cycle bill-A@2026-11-15: {}
    combined bill-A@2026-11-15: rem=0 settled=true basis=billtap owed=10000 totals=10000 flagged=[] rows=[email:att-1=10000@2026-10-26]
    attempts: att-1:10000@2026-10-26:reported/accepted
    allocations: al-1:att-1->bill-A@2026-11-15:10000
--- step 1: statement Oct 28 $135 due (read 2026-10-28)
  proposal 0: eventKey=0:statement outcome=statement rule=R7.statement result=applied billId=bill-A occurrence=bill-A@2026-11-15
    owner={"kind":"owner","binding":{"bindingId":"bnd-A1","revision":1},"occurrence":"bill-A@2026-11-15","early":false}
    changes: apply_statement(occurrence=bill-A@2026-11-15, statementDate=2026-10-28, expected={"amountCents":13500,"basis":"statement"}); update_binding(bindingId=bnd-A1, set={"statementSeen":true})
    facts: {"trust":"verified_accepted","owner":"one","uncertain":false,"role":"statement","templateBinding":false,"stampFresh":true,"amount":"qualifying"}
  [after step 1]
    cycle bill-A@2026-11-15: {"statementDate":"2026-10-28","expected":{"amountCents":13500,"basis":"statement","decisionId":null}}
    combined bill-A@2026-11-15: rem=3500 settled=false basis=expected owed=13500 totals=10000 flagged=[] rows=[email:att-1=10000@2026-10-26]
    attempts: att-1:10000@2026-10-26:reported/accepted
    allocations: al-1:att-1->bill-A@2026-11-15:10000
--- step 2: returned $100 Nov 2 (read 2026-11-02)
  proposal 0: eventKey=0:returned outcome=alert rule=R6.open.alert result=applied billId=bill-A occurrence=bill-A@2026-11-15
    owner={"kind":"existing_attempt","attemptId":"att-1"}
    changes: set_attempt_status(attempt={"id":"att-1"}, lifecycle=failed, endedOn=2026-11-02, observationId=obs-2); reverse_allocation(allocationId=al-1, at=2026-11-02T15:00:00.000Z)
    effects: payment_failed/high
    facts: {"trust":"verified_accepted","owner":"one","uncertain":false,"role":"returned","link":"one","cycle":"open","coverage":"uncovered","target":"accepted","dateKnown":true,"ended":false}
  [after step 2]
    cycle bill-A@2026-11-15: {"statementDate":"2026-10-28","expected":{"amountCents":13500,"basis":"statement","decisionId":null}}
    combined bill-A@2026-11-15: rem=13500 settled=false basis=expected owed=13500 totals=0 flagged=[] rows=[]
    attempts: att-1:10000@2026-10-26:reported/failed/ended 2026-11-02
    allocations: al-1:att-1->bill-A@2026-11-15:10000 rev 2026-11-02T15:00:00.000Z
--- step 3: SAME statement Oct 28 $135 read again (read 2026-11-03)
  proposal 0: eventKey=0:statement outcome=statement rule=R7.statement result=applied billId=bill-A occurrence=bill-A@2026-11-15
    owner={"kind":"owner","binding":{"bindingId":"bnd-A1","revision":1},"occurrence":"bill-A@2026-11-15","early":false}
    changes: apply_statement(occurrence=bill-A@2026-11-15, statementDate=2026-10-28, expected={"amountCents":13500,"basis":"statement"})
    facts: {"trust":"verified_accepted","owner":"one","uncertain":false,"role":"statement","templateBinding":false,"stampFresh":true,"amount":"qualifying"}
  [after step 3]
    cycle bill-A@2026-11-15: {"statementDate":"2026-10-28","expected":{"amountCents":13500,"basis":"statement","decisionId":null}}
    combined bill-A@2026-11-15: rem=13500 settled=false basis=expected owed=13500 totals=0 flagged=[] rows=[]
    attempts: att-1:10000@2026-10-26:reported/failed/ended 2026-11-02
    allocations: al-1:att-1->bill-A@2026-11-15:10000 rev 2026-11-02T15:00:00.000Z

### C18-9f-1 (stored nothing_due closure D=Oct 28, no payments)
  [initial]
    cycle bill-A@2026-11-15: {"statementDate":"2026-10-28","expected":{"amountCents":0,"basis":"statement","decisionId":"d-0"},"closedBy":"nothing_due","closedAsOf":"2026-10-28"}
    combined bill-A@2026-11-15: rem=0 settled=true basis=closed owed=0 totals=0 flagged=[] rows=[]
--- step 1: statement dated Oct 28 stating $50 due (read 2026-10-29)
  proposal 0: eventKey=0:statement outcome=statement rule=R7.statement result=applied billId=bill-A occurrence=bill-A@2026-11-15
    owner={"kind":"owner","binding":{"bindingId":"bnd-A1","revision":1},"occurrence":"bill-A@2026-11-15","early":false}
    changes: apply_statement(occurrence=bill-A@2026-11-15, statementDate=2026-10-28, expected={"amountCents":5000,"basis":"statement"}); clear_closure(occurrence=bill-A@2026-11-15); update_binding(bindingId=bnd-A1, set={"statementSeen":true})
    facts: {"trust":"verified_accepted","owner":"one","uncertain":false,"role":"statement","templateBinding":false,"stampFresh":true,"amount":"qualifying"}
  [after step 1]
    cycle bill-A@2026-11-15: {"statementDate":"2026-10-28","expected":{"amountCents":5000,"basis":"statement","decisionId":null}}
    combined bill-A@2026-11-15: rem=5000 settled=false basis=expected owed=5000 totals=0 flagged=[] rows=[]

### C18-9f-2 (stored nothing_due closure D=Oct 28; accepted $100 Oct 26)
  [initial]
    cycle bill-A@2026-11-15: {"statementDate":"2026-10-28","expected":{"amountCents":0,"basis":"statement","decisionId":"d-0"},"closedBy":"nothing_due","closedAsOf":"2026-10-28"}
    combined bill-A@2026-11-15: rem=0 settled=true basis=closed owed=0 totals=10000 flagged=[] rows=[email:att-1=10000@2026-10-26]
    attempts: att-1:10000@2026-10-26:reported/accepted
    allocations: al-1:att-1->bill-A@2026-11-15:10000
--- step 1: statement dated Oct 28 stating $50 due (read 2026-10-29)
  proposal 0: eventKey=0:statement outcome=statement rule=R7.statement result=applied billId=bill-A occurrence=bill-A@2026-11-15
    owner={"kind":"owner","binding":{"bindingId":"bnd-A1","revision":1},"occurrence":"bill-A@2026-11-15","early":false}
    changes: apply_statement(occurrence=bill-A@2026-11-15, statementDate=2026-10-28, expected={"amountCents":5000,"basis":"statement"}); clear_closure(occurrence=bill-A@2026-11-15); update_binding(bindingId=bnd-A1, set={"statementSeen":true})
    facts: {"trust":"verified_accepted","owner":"one","uncertain":false,"role":"statement","templateBinding":false,"stampFresh":true,"amount":"qualifying"}
  [after step 1]
    cycle bill-A@2026-11-15: {"statementDate":"2026-10-28","expected":{"amountCents":5000,"basis":"statement","decisionId":null}}
    combined bill-A@2026-11-15: rem=0 settled=true basis=expected owed=5000 totals=10000 flagged=[] rows=[email:att-1=10000@2026-10-26]
    attempts: att-1:10000@2026-10-26:reported/accepted
    allocations: al-1:att-1->bill-A@2026-11-15:10000

### C18-9f-3 (stored nothing_due closure D=Oct 28; accepted $30 Oct 29)
  [initial]
    cycle bill-A@2026-11-15: {"statementDate":"2026-10-28","expected":{"amountCents":0,"basis":"statement","decisionId":"d-0"},"closedBy":"nothing_due","closedAsOf":"2026-10-28"}
    combined bill-A@2026-11-15: rem=0 settled=true basis=closed owed=0 totals=3000 flagged=[] rows=[email:att-1=3000@2026-10-29]
    attempts: att-1:3000@2026-10-29:reported/accepted
    allocations: al-1:att-1->bill-A@2026-11-15:3000
--- step 1: statement dated Oct 28 stating $50 due (read 2026-10-30)
  proposal 0: eventKey=0:statement outcome=statement rule=R7.statement result=applied billId=bill-A occurrence=bill-A@2026-11-15
    owner={"kind":"owner","binding":{"bindingId":"bnd-A1","revision":1},"occurrence":"bill-A@2026-11-15","early":false}
    changes: apply_statement(occurrence=bill-A@2026-11-15, statementDate=2026-10-28, expected={"amountCents":5000,"basis":"statement"}); clear_closure(occurrence=bill-A@2026-11-15); update_binding(bindingId=bnd-A1, set={"statementSeen":true})
    facts: {"trust":"verified_accepted","owner":"one","uncertain":false,"role":"statement","templateBinding":false,"stampFresh":true,"amount":"qualifying"}
  [after step 1]
    cycle bill-A@2026-11-15: {"statementDate":"2026-10-28","expected":{"amountCents":5000,"basis":"statement","decisionId":null}}
    combined bill-A@2026-11-15: rem=2000 settled=false basis=expected owed=5000 totals=3000 flagged=[] rows=[email:att-1=3000@2026-10-29]
    attempts: att-1:3000@2026-10-29:reported/accepted
    allocations: al-1:att-1->bill-A@2026-11-15:3000

### C18-9f-4 (variant: stored settled_per_statement closure D=Oct 28)
  [initial]
    cycle bill-A@2026-11-15: {"statementDate":"2026-10-28","expected":{"amountCents":0,"basis":"statement","decisionId":"d-0"},"closedBy":"settled_per_statement","closedAsOf":"2026-10-28"}
    combined bill-A@2026-11-15: rem=0 settled=true basis=closed owed=0 totals=0 flagged=[] rows=[]
--- step 1: statement dated Oct 28 stating $50 due (read 2026-10-29)
  proposal 0: eventKey=0:statement outcome=statement rule=R7.statement result=applied billId=bill-A occurrence=bill-A@2026-11-15
    owner={"kind":"owner","binding":{"bindingId":"bnd-A1","revision":1},"occurrence":"bill-A@2026-11-15","early":false}
    changes: apply_statement(occurrence=bill-A@2026-11-15, statementDate=2026-10-28, expected={"amountCents":5000,"basis":"statement"}); update_binding(bindingId=bnd-A1, set={"statementSeen":true})
    facts: {"trust":"verified_accepted","owner":"one","uncertain":false,"role":"statement","templateBinding":false,"stampFresh":true,"amount":"qualifying"}
  [after step 1]
    cycle bill-A@2026-11-15: {"statementDate":"2026-10-28","expected":{"amountCents":5000,"basis":"statement","decisionId":null},"closedBy":"settled_per_statement","closedAsOf":"2026-10-28"}
    combined bill-A@2026-11-15: rem=0 settled=true basis=closed owed=0 totals=0 flagged=[] rows=[]

### C18-9f-5 (variant: stored nothing_due closure with no closedAsOf, statementDate Oct 28)
  [initial]
    cycle bill-A@2026-11-15: {"statementDate":"2026-10-28","expected":{"amountCents":0,"basis":"statement","decisionId":"d-0"},"closedBy":"nothing_due"}
    combined bill-A@2026-11-15: rem=0 settled=true basis=closed owed=0 totals=0 flagged=[] rows=[]
--- step 1: statement dated Oct 28 stating $50 due (read 2026-10-29)
  proposal 0: eventKey=0:statement outcome=statement rule=R7.statement result=applied billId=bill-A occurrence=bill-A@2026-11-15
    owner={"kind":"owner","binding":{"bindingId":"bnd-A1","revision":1},"occurrence":"bill-A@2026-11-15","early":false}
    changes: apply_statement(occurrence=bill-A@2026-11-15, statementDate=2026-10-28, expected={"amountCents":5000,"basis":"statement"}); clear_closure(occurrence=bill-A@2026-11-15); update_binding(bindingId=bnd-A1, set={"statementSeen":true})
    facts: {"trust":"verified_accepted","owner":"one","uncertain":false,"role":"statement","templateBinding":false,"stampFresh":true,"amount":"qualifying"}
  [after step 1]
    cycle bill-A@2026-11-15: {"statementDate":"2026-10-28","expected":{"amountCents":5000,"basis":"statement","decisionId":null}}
    combined bill-A@2026-11-15: rem=5000 settled=false basis=expected owed=5000 totals=0 flagged=[] rows=[]

### C18-9f-6 (decided: $0.00 statement D=Oct 28, then $50 statement D)
  [initial]
    cycle bill-A@2026-11-15: {}
    combined bill-A@2026-11-15: rem=10000 settled=false basis=billtap owed=10000 totals=0 flagged=[] rows=[]
--- step 1: $0.00 statement Oct 28 (read 2026-10-28)
  proposal 0: eventKey=0:statement outcome=statement rule=R7.statement result=applied billId=bill-A occurrence=bill-A@2026-11-15
    owner={"kind":"owner","binding":{"bindingId":"bnd-A1","revision":1},"occurrence":"bill-A@2026-11-15","early":false}
    changes: apply_statement(occurrence=bill-A@2026-11-15, statementDate=2026-10-28, expected={"amountCents":0,"basis":"statement"}); update_binding(bindingId=bnd-A1, set={"statementSeen":true}); set_closure(occurrence=bill-A@2026-11-15, closedBy=nothing_due, asOf=2026-10-28)
    facts: {"trust":"verified_accepted","owner":"one","uncertain":false,"role":"statement","templateBinding":false,"stampFresh":true,"amount":"qualifying_zero"}
  [after step 1]
    cycle bill-A@2026-11-15: {"statementDate":"2026-10-28","expected":{"amountCents":0,"basis":"statement","decisionId":null},"closedBy":"nothing_due","closedAsOf":"2026-10-28"}
    combined bill-A@2026-11-15: rem=0 settled=true basis=closed owed=0 totals=0 flagged=[] rows=[]
--- step 2: statement dated Oct 28 stating $50 due (read 2026-10-29)
  proposal 0: eventKey=0:statement outcome=statement rule=R7.statement result=applied billId=bill-A occurrence=bill-A@2026-11-15
    owner={"kind":"owner","binding":{"bindingId":"bnd-A1","revision":1},"occurrence":"bill-A@2026-11-15","early":false}
    changes: apply_statement(occurrence=bill-A@2026-11-15, statementDate=2026-10-28, expected={"amountCents":5000,"basis":"statement"}); clear_closure(occurrence=bill-A@2026-11-15)
    facts: {"trust":"verified_accepted","owner":"one","uncertain":false,"role":"statement","templateBinding":false,"stampFresh":true,"amount":"qualifying"}
  [after step 2]
    cycle bill-A@2026-11-15: {"statementDate":"2026-10-28","expected":{"amountCents":5000,"basis":"statement","decisionId":null}}
    combined bill-A@2026-11-15: rem=5000 settled=false basis=expected owed=5000 totals=0 flagged=[] rows=[]

### C18-9f-7 (B: stored nothing_due closure D; BillTap entry $100 Oct 26)
  [initial]
    cycle bill-A@2026-11-15: {"statementDate":"2026-10-28","expected":{"amountCents":0,"basis":"statement","decisionId":"d-0"},"closedBy":"nothing_due","closedAsOf":"2026-10-28"}
    combined bill-A@2026-11-15: rem=0 settled=true basis=closed owed=0 totals=10000 flagged=[] rows=[billtap:p-1=10000@2026-10-26]
--- step 1: statement dated Oct 28 stating $50 due (read 2026-10-29)
  proposal 0: eventKey=0:statement outcome=statement rule=R7.statement result=applied billId=bill-A occurrence=bill-A@2026-11-15
    owner={"kind":"owner","binding":{"bindingId":"bnd-A1","revision":1},"occurrence":"bill-A@2026-11-15","early":false}
    changes: apply_statement(occurrence=bill-A@2026-11-15, statementDate=2026-10-28, expected={"amountCents":5000,"basis":"statement"}); clear_closure(occurrence=bill-A@2026-11-15); update_binding(bindingId=bnd-A1, set={"statementSeen":true})
    facts: {"trust":"verified_accepted","owner":"one","uncertain":false,"role":"statement","templateBinding":false,"stampFresh":true,"amount":"qualifying"}
  [after step 1]
    cycle bill-A@2026-11-15: {"statementDate":"2026-10-28","expected":{"amountCents":5000,"basis":"statement","decisionId":null}}
    combined bill-A@2026-11-15: rem=0 settled=true basis=expected owed=5000 totals=10000 flagged=[] rows=[billtap:p-1=10000@2026-10-26]

### C18-9g-i notice first (reviewCycle13.test.ts:62-75 setup: OCT/NOV/DEC $100 open, template binding D1)
  [initial]
    cycle bill-A@2026-10-15: {}
    combined bill-A@2026-10-15: rem=10000 settled=false basis=billtap owed=10000 totals=0 flagged=[] rows=[]
    cycle bill-A@2026-11-15: {}
    combined bill-A@2026-11-15: rem=10000 settled=false basis=billtap owed=10000 totals=0 flagged=[] rows=[]
    cycle bill-A@2026-12-15: {}
    combined bill-A@2026-12-15: rem=10000 settled=false basis=billtap owed=10000 totals=0 flagged=[] rows=[]
--- step 1: past due $50.00 dated Nov 25 (read 2026-11-25)
  proposal 0: eventKey=0:past_due outcome=alert rule=R6.open.alert result=applied billId=bill-A occurrence=bill-A@2026-11-15
    owner={"kind":"owner","binding":{"bindingId":"bnd-A1","revision":1},"occurrence":"bill-A@2026-11-15","early":false}
    changes: set_balance_assertion(occurrence=bill-A@2026-11-15, amountCents=5000, statementDate=2026-11-25)
    effects: payment_failed/high
    facts: {"trust":"verified_accepted","owner":"one","uncertain":false,"role":"past_due","cycle":"open","contradicts":true,"dateKnown":true,"paymentsHeld":false}
  [after step 1]
    cycle bill-A@2026-10-15: {}
    combined bill-A@2026-10-15: rem=10000 settled=false basis=billtap owed=10000 totals=0 flagged=[] rows=[]
    cycle bill-A@2026-11-15: {"balanceAssertion":{"amountCents":5000,"statementDate":"2026-11-25","decisionId":null}}
    combined bill-A@2026-11-15: rem=5000 settled=false basis=balance owed=10000 totals=0 flagged=[] rows=[]
    cycle bill-A@2026-12-15: {}
    combined bill-A@2026-12-15: rem=10000 settled=false basis=billtap owed=10000 totals=0 flagged=[] rows=[]
--- step 2: template statement dated Oct 20, $0.00 due (read 2026-11-26)
  proposal 0: eventKey=0:statement outcome=statement rule=R7.statement result=applied billId=bill-A occurrence=bill-A@2026-11-15
    owner={"kind":"owner","binding":{"bindingId":"bnd-A1","revision":1},"occurrence":"bill-A@2026-11-15","early":false}
    changes: apply_statement(occurrence=bill-A@2026-11-15, statementDate=2026-10-20); update_binding(bindingId=bnd-A1, set={"statementSeen":true})
    facts: {"trust":"verified_accepted","owner":"one","uncertain":false,"role":"statement","templateBinding":true,"stampFresh":true,"amount":"qualifying_zero"}
  [after step 2]
    cycle bill-A@2026-10-15: {}
    combined bill-A@2026-10-15: rem=10000 settled=false basis=billtap owed=10000 totals=0 flagged=[] rows=[]
    cycle bill-A@2026-11-15: {"statementDate":"2026-10-20","balanceAssertion":{"amountCents":5000,"statementDate":"2026-11-25","decisionId":null}}
    combined bill-A@2026-11-15: rem=5000 settled=false basis=balance owed=10000 totals=0 flagged=[] rows=[]
    cycle bill-A@2026-12-15: {}
    combined bill-A@2026-12-15: rem=10000 settled=false basis=billtap owed=10000 totals=0 flagged=[] rows=[]

### C18-9g-i statement first (same setup)
  [initial]
    cycle bill-A@2026-10-15: {}
    combined bill-A@2026-10-15: rem=10000 settled=false basis=billtap owed=10000 totals=0 flagged=[] rows=[]
    cycle bill-A@2026-11-15: {}
    combined bill-A@2026-11-15: rem=10000 settled=false basis=billtap owed=10000 totals=0 flagged=[] rows=[]
    cycle bill-A@2026-12-15: {}
    combined bill-A@2026-12-15: rem=10000 settled=false basis=billtap owed=10000 totals=0 flagged=[] rows=[]
--- step 1: template statement dated Oct 20, $0.00 due (read 2026-11-26)
  proposal 0: eventKey=0:statement outcome=statement rule=R7.statement result=applied billId=bill-A occurrence=bill-A@2026-11-15
    owner={"kind":"owner","binding":{"bindingId":"bnd-A1","revision":1},"occurrence":"bill-A@2026-11-15","early":false}
    changes: apply_statement(occurrence=bill-A@2026-11-15, statementDate=2026-10-20, expected={"amountCents":0,"basis":"statement"}); update_binding(bindingId=bnd-A1, set={"statementSeen":true}); set_closure(occurrence=bill-A@2026-11-15, closedBy=nothing_due, asOf=2026-10-20)
    facts: {"trust":"verified_accepted","owner":"one","uncertain":false,"role":"statement","templateBinding":true,"stampFresh":true,"amount":"qualifying_zero"}
  [after step 1]
    cycle bill-A@2026-10-15: {}
    combined bill-A@2026-10-15: rem=10000 settled=false basis=billtap owed=10000 totals=0 flagged=[] rows=[]
    cycle bill-A@2026-11-15: {"statementDate":"2026-10-20","expected":{"amountCents":0,"basis":"statement","decisionId":null},"closedBy":"nothing_due","closedAsOf":"2026-10-20"}
    combined bill-A@2026-11-15: rem=0 settled=true basis=closed owed=0 totals=0 flagged=[] rows=[]
    cycle bill-A@2026-12-15: {}
    combined bill-A@2026-12-15: rem=10000 settled=false basis=billtap owed=10000 totals=0 flagged=[] rows=[]
--- step 2: past due $50.00 dated Nov 25 (read 2026-11-25)
  proposal 0: eventKey=0:past_due outcome=reopen rule=R6.past_due.reopen result=applied billId=bill-A occurrence=bill-A@2026-11-15
    owner={"kind":"owner","binding":{"bindingId":"bnd-A1","revision":1},"occurrence":"bill-A@2026-11-15","early":false}
    changes: set_balance_assertion(occurrence=bill-A@2026-11-15, amountCents=5000, statementDate=2026-11-25); clear_closure(occurrence=bill-A@2026-11-15)
    effects: payment_reopened/high
    cards: [{"kind":"past_due_after_payments","billIds":["bill-A"],"occurrences":["bill-A@2026-11-15"],"actions":["didnt_go_through","will_pay"],"amountCents":5000,"paidOn":"2026-11-25","verified":true,"priority":"high","wording":{"reasonCode":"past_due_after_payments","params":{}}}]
    facts: {"trust":"verified_accepted","owner":"one","uncertain":false,"role":"past_due","cycle":"closed","contradicts":true,"dateKnown":true,"paymentsHeld":false}
  [after step 2]
    cycle bill-A@2026-10-15: {}
    combined bill-A@2026-10-15: rem=10000 settled=false basis=billtap owed=10000 totals=0 flagged=[] rows=[]
    cycle bill-A@2026-11-15: {"statementDate":"2026-10-20","expected":{"amountCents":0,"basis":"statement","decisionId":null},"balanceAssertion":{"amountCents":5000,"statementDate":"2026-11-25","decisionId":null}}
    combined bill-A@2026-11-15: rem=5000 settled=false basis=balance owed=0 totals=0 flagged=[] rows=[]
    cycle bill-A@2026-12-15: {}
    combined bill-A@2026-12-15: rem=10000 settled=false basis=billtap owed=10000 totals=0 flagged=[] rows=[]

### C18-9g-ii-a (receipt Oct 26; $0.00 statement Oct 28 closes; newer statement Nov 6 with NO amount; extra: return Nov 8)
  [initial]
    cycle bill-A@2026-11-15: {}
    combined bill-A@2026-11-15: rem=10000 settled=false basis=billtap owed=10000 totals=0 flagged=[] rows=[]
--- step 1: receipt $100 Oct 26 (read 2026-10-26)
  proposal 0: eventKey=0:received outcome=auto rule=R9.auto result=applied billId=bill-A occurrence=bill-A@2026-11-15
    owner={"kind":"owner","binding":{"bindingId":"bnd-A1","revision":1},"occurrence":"bill-A@2026-11-15","early":false}
    changes: create_attempt(local=0, billId=bill-A, bindingRevision=1, amountCents=10000, effectiveDate=2026-10-26, source=reported, lifecycle=accepted, evidenceIds=["obs-1"]); allocate(local=1, billId=bill-A, attempt={"local":0}, occurrence=bill-A@2026-11-15, amountCents=10000)
    effects: payment_confirmed/silent
    cards: [{"kind":"payment_row","billIds":["bill-A"],"occurrences":["bill-A@2026-11-15"],"actions":["undo","remove"],"amountCents":10000,"paidOn":"2026-10-26","verified":true,"priority":"low","wording":{"reasonCode":"auto","params":{}},"attempts":[{"local":0}]}]
    facts: {"trust":"verified_accepted","owner":"one","uncertain":false,"role":"received","relation":"new","match":"equal"}
  [after step 1]
    cycle bill-A@2026-11-15: {}
    combined bill-A@2026-11-15: rem=0 settled=true basis=billtap owed=10000 totals=10000 flagged=[] rows=[email:dec1.0:0=10000@2026-10-26]
    attempts: dec1.0:0:10000@2026-10-26:reported/accepted
    allocations: dec1.0:1:dec1.0:0->bill-A@2026-11-15:10000
--- step 2: $0.00 statement Oct 28 (read 2026-10-28)
  proposal 0: eventKey=0:statement outcome=statement rule=R7.statement result=applied billId=bill-A occurrence=bill-A@2026-11-15
    owner={"kind":"owner","binding":{"bindingId":"bnd-A1","revision":1},"occurrence":"bill-A@2026-11-15","early":false}
    changes: apply_statement(occurrence=bill-A@2026-11-15, statementDate=2026-10-28, expected={"amountCents":0,"basis":"statement"}); update_binding(bindingId=bnd-A1, set={"statementSeen":true}); set_closure(occurrence=bill-A@2026-11-15, closedBy=nothing_due, asOf=2026-10-28)
    facts: {"trust":"verified_accepted","owner":"one","uncertain":false,"role":"statement","templateBinding":false,"stampFresh":true,"amount":"qualifying_zero"}
  [after step 2]
    cycle bill-A@2026-11-15: {"statementDate":"2026-10-28","expected":{"amountCents":0,"basis":"statement","decisionId":null},"closedBy":"nothing_due","closedAsOf":"2026-10-28"}
    combined bill-A@2026-11-15: rem=0 settled=true basis=closed owed=0 totals=10000 flagged=[] rows=[email:dec1.0:0=10000@2026-10-26]
    attempts: dec1.0:0:10000@2026-10-26:reported/accepted
    allocations: dec1.0:1:dec1.0:0->bill-A@2026-11-15:10000
--- step 3: statement Nov 6, no amount (read 2026-11-06)
  proposal 0: eventKey=0:statement outcome=statement rule=R7.statement result=applied billId=bill-A occurrence=bill-A@2026-11-15
    owner={"kind":"owner","binding":{"bindingId":"bnd-A1","revision":1},"occurrence":"bill-A@2026-11-15","early":false}
    changes: apply_statement(occurrence=bill-A@2026-11-15, statementDate=2026-11-06)
    facts: {"trust":"verified_accepted","owner":"one","uncertain":false,"role":"statement","templateBinding":false,"stampFresh":true,"amount":"none"}
  [after step 3]
    cycle bill-A@2026-11-15: {"statementDate":"2026-11-06","expected":{"amountCents":0,"basis":"statement","decisionId":null},"closedBy":"nothing_due","closedAsOf":"2026-10-28"}
    combined bill-A@2026-11-15: rem=0 settled=true basis=closed owed=0 totals=10000 flagged=[] rows=[email:dec1.0:0=10000@2026-10-26]
    attempts: dec1.0:0:10000@2026-10-26:reported/accepted
    allocations: dec1.0:1:dec1.0:0->bill-A@2026-11-15:10000
--- step 4: (extra) returned $100 Nov 8 (read 2026-11-08)
  proposal 0: eventKey=0:returned outcome=reopen rule=R6.failed.reopen result=applied billId=bill-A occurrence=bill-A@2026-11-15
    owner={"kind":"existing_attempt","attemptId":"dec1.0:0"}
    changes: set_attempt_status(attempt={"id":"dec1.0:0"}, lifecycle=failed, endedOn=2026-11-08, observationId=obs-4); reverse_allocation(allocationId=dec1.0:1, at=2026-11-08T15:00:00.000Z); clear_closure(occurrence=bill-A@2026-11-15); set_balance_assertion(occurrence=bill-A@2026-11-15, amountCents=0, statementDate=2026-10-28)
    effects: payment_reopened/high
    facts: {"trust":"verified_accepted","owner":"one","uncertain":false,"role":"returned","link":"one","cycle":"closed","coverage":"uncovered","target":"accepted","dateKnown":true,"ended":false}
  [after step 4]
    cycle bill-A@2026-11-15: {"statementDate":"2026-11-06","expected":{"amountCents":0,"basis":"statement","decisionId":null},"balanceAssertion":{"amountCents":0,"statementDate":"2026-10-28","decisionId":null}}
    combined bill-A@2026-11-15: rem=10000 settled=false basis=balance owed=0 totals=0 flagged=[] rows=[]
    attempts: dec1.0:0:10000@2026-10-26:reported/failed/ended 2026-11-08
    allocations: dec1.0:1:dec1.0:0->bill-A@2026-11-15:10000 rev 2026-11-08T15:00:00.000Z

### C18-9g-ii-a2 (as a, statement Nov 6 carries a due label with no readable cents)
  [initial]
    cycle bill-A@2026-11-15: {}
    combined bill-A@2026-11-15: rem=10000 settled=false basis=billtap owed=10000 totals=0 flagged=[] rows=[]
--- step 1: receipt $100 Oct 26 (read 2026-10-26)
  proposal 0: eventKey=0:received outcome=auto rule=R9.auto result=applied billId=bill-A occurrence=bill-A@2026-11-15
    owner={"kind":"owner","binding":{"bindingId":"bnd-A1","revision":1},"occurrence":"bill-A@2026-11-15","early":false}
    changes: create_attempt(local=0, billId=bill-A, bindingRevision=1, amountCents=10000, effectiveDate=2026-10-26, source=reported, lifecycle=accepted, evidenceIds=["obs-1"]); allocate(local=1, billId=bill-A, attempt={"local":0}, occurrence=bill-A@2026-11-15, amountCents=10000)
    effects: payment_confirmed/silent
    cards: [{"kind":"payment_row","billIds":["bill-A"],"occurrences":["bill-A@2026-11-15"],"actions":["undo","remove"],"amountCents":10000,"paidOn":"2026-10-26","verified":true,"priority":"low","wording":{"reasonCode":"auto","params":{}},"attempts":[{"local":0}]}]
    facts: {"trust":"verified_accepted","owner":"one","uncertain":false,"role":"received","relation":"new","match":"equal"}
  [after step 1]
    cycle bill-A@2026-11-15: {}
    combined bill-A@2026-11-15: rem=0 settled=true basis=billtap owed=10000 totals=10000 flagged=[] rows=[email:dec1.0:0=10000@2026-10-26]
    attempts: dec1.0:0:10000@2026-10-26:reported/accepted
    allocations: dec1.0:1:dec1.0:0->bill-A@2026-11-15:10000
--- step 2: $0.00 statement Oct 28 (read 2026-10-28)
  proposal 0: eventKey=0:statement outcome=statement rule=R7.statement result=applied billId=bill-A occurrence=bill-A@2026-11-15
    owner={"kind":"owner","binding":{"bindingId":"bnd-A1","revision":1},"occurrence":"bill-A@2026-11-15","early":false}
    changes: apply_statement(occurrence=bill-A@2026-11-15, statementDate=2026-10-28, expected={"amountCents":0,"basis":"statement"}); update_binding(bindingId=bnd-A1, set={"statementSeen":true}); set_closure(occurrence=bill-A@2026-11-15, closedBy=nothing_due, asOf=2026-10-28)
    facts: {"trust":"verified_accepted","owner":"one","uncertain":false,"role":"statement","templateBinding":false,"stampFresh":true,"amount":"qualifying_zero"}
  [after step 2]
    cycle bill-A@2026-11-15: {"statementDate":"2026-10-28","expected":{"amountCents":0,"basis":"statement","decisionId":null},"closedBy":"nothing_due","closedAsOf":"2026-10-28"}
    combined bill-A@2026-11-15: rem=0 settled=true basis=closed owed=0 totals=10000 flagged=[] rows=[email:dec1.0:0=10000@2026-10-26]
    attempts: dec1.0:0:10000@2026-10-26:reported/accepted
    allocations: dec1.0:1:dec1.0:0->bill-A@2026-11-15:10000
--- step 3: statement Nov 6, due label without cents (read 2026-11-06)
  proposal 0: eventKey=0:statement outcome=statement rule=R7.statement result=applied billId=bill-A occurrence=bill-A@2026-11-15
    owner={"kind":"owner","binding":{"bindingId":"bnd-A1","revision":1},"occurrence":"bill-A@2026-11-15","early":false}
    changes: apply_statement(occurrence=bill-A@2026-11-15, statementDate=2026-11-06)
    facts: {"trust":"verified_accepted","owner":"one","uncertain":false,"role":"statement","templateBinding":false,"stampFresh":true,"amount":"none"}
  [after step 3]
    cycle bill-A@2026-11-15: {"statementDate":"2026-11-06","expected":{"amountCents":0,"basis":"statement","decisionId":null},"closedBy":"nothing_due","closedAsOf":"2026-10-28"}
    combined bill-A@2026-11-15: rem=0 settled=true basis=closed owed=0 totals=10000 flagged=[] rows=[email:dec1.0:0=10000@2026-10-26]
    attempts: dec1.0:0:10000@2026-10-26:reported/accepted
    allocations: dec1.0:1:dec1.0:0->bill-A@2026-11-15:10000

### C18-9g-ii-a3 (as a, statement Nov 6 carries only a generic-source $75 due)
  [initial]
    cycle bill-A@2026-11-15: {}
    combined bill-A@2026-11-15: rem=10000 settled=false basis=billtap owed=10000 totals=0 flagged=[] rows=[]
--- step 1: receipt $100 Oct 26 (read 2026-10-26)
  proposal 0: eventKey=0:received outcome=auto rule=R9.auto result=applied billId=bill-A occurrence=bill-A@2026-11-15
    owner={"kind":"owner","binding":{"bindingId":"bnd-A1","revision":1},"occurrence":"bill-A@2026-11-15","early":false}
    changes: create_attempt(local=0, billId=bill-A, bindingRevision=1, amountCents=10000, effectiveDate=2026-10-26, source=reported, lifecycle=accepted, evidenceIds=["obs-1"]); allocate(local=1, billId=bill-A, attempt={"local":0}, occurrence=bill-A@2026-11-15, amountCents=10000)
    effects: payment_confirmed/silent
    cards: [{"kind":"payment_row","billIds":["bill-A"],"occurrences":["bill-A@2026-11-15"],"actions":["undo","remove"],"amountCents":10000,"paidOn":"2026-10-26","verified":true,"priority":"low","wording":{"reasonCode":"auto","params":{}},"attempts":[{"local":0}]}]
    facts: {"trust":"verified_accepted","owner":"one","uncertain":false,"role":"received","relation":"new","match":"equal"}
  [after step 1]
    cycle bill-A@2026-11-15: {}
    combined bill-A@2026-11-15: rem=0 settled=true basis=billtap owed=10000 totals=10000 flagged=[] rows=[email:dec1.0:0=10000@2026-10-26]
    attempts: dec1.0:0:10000@2026-10-26:reported/accepted
    allocations: dec1.0:1:dec1.0:0->bill-A@2026-11-15:10000
--- step 2: $0.00 statement Oct 28 (read 2026-10-28)
  proposal 0: eventKey=0:statement outcome=statement rule=R7.statement result=applied billId=bill-A occurrence=bill-A@2026-11-15
    owner={"kind":"owner","binding":{"bindingId":"bnd-A1","revision":1},"occurrence":"bill-A@2026-11-15","early":false}
    changes: apply_statement(occurrence=bill-A@2026-11-15, statementDate=2026-10-28, expected={"amountCents":0,"basis":"statement"}); update_binding(bindingId=bnd-A1, set={"statementSeen":true}); set_closure(occurrence=bill-A@2026-11-15, closedBy=nothing_due, asOf=2026-10-28)
    facts: {"trust":"verified_accepted","owner":"one","uncertain":false,"role":"statement","templateBinding":false,"stampFresh":true,"amount":"qualifying_zero"}
  [after step 2]
    cycle bill-A@2026-11-15: {"statementDate":"2026-10-28","expected":{"amountCents":0,"basis":"statement","decisionId":null},"closedBy":"nothing_due","closedAsOf":"2026-10-28"}
    combined bill-A@2026-11-15: rem=0 settled=true basis=closed owed=0 totals=10000 flagged=[] rows=[email:dec1.0:0=10000@2026-10-26]
    attempts: dec1.0:0:10000@2026-10-26:reported/accepted
    allocations: dec1.0:1:dec1.0:0->bill-A@2026-11-15:10000
--- step 3: statement Nov 6, generic $75 due (read 2026-11-06)
  proposal 0: eventKey=0:statement outcome=statement rule=R7.statement result=applied billId=bill-A occurrence=bill-A@2026-11-15
    owner={"kind":"owner","binding":{"bindingId":"bnd-A1","revision":1},"occurrence":"bill-A@2026-11-15","early":false}
    changes: apply_statement(occurrence=bill-A@2026-11-15, statementDate=2026-11-06)
    facts: {"trust":"verified_accepted","owner":"one","uncertain":false,"role":"statement","templateBinding":false,"stampFresh":true,"amount":"generic"}
  [after step 3]
    cycle bill-A@2026-11-15: {"statementDate":"2026-11-06","expected":{"amountCents":0,"basis":"statement","decisionId":null},"closedBy":"nothing_due","closedAsOf":"2026-10-28"}
    combined bill-A@2026-11-15: rem=0 settled=true basis=closed owed=0 totals=10000 flagged=[] rows=[email:dec1.0:0=10000@2026-10-26]
    attempts: dec1.0:0:10000@2026-10-26:reported/accepted
    allocations: dec1.0:1:dec1.0:0->bill-A@2026-11-15:10000

### C18-9g-ii-b (stored balanceAssertion $35.00 as of Oct 28 on NOV, accepted $100 Oct 20; newer statement Nov 6 with NO amount)
  [initial]
    cycle bill-A@2026-11-15: {"balanceAssertion":{"amountCents":3500,"statementDate":"2026-10-28","decisionId":"d-1"}}
    combined bill-A@2026-11-15: rem=3500 settled=false basis=balance owed=10000 totals=10000 flagged=[] rows=[email:att-1=10000@2026-10-20]
    attempts: att-1:10000@2026-10-20:reported/accepted
    allocations: al-1:att-1->bill-A@2026-11-15:10000
--- step 1: statement Nov 6, no amount (read 2026-11-06)
  proposal 0: eventKey=0:statement outcome=statement rule=R7.statement result=applied billId=bill-A occurrence=bill-A@2026-11-15
    owner={"kind":"owner","binding":{"bindingId":"bnd-A1","revision":1},"occurrence":"bill-A@2026-11-15","early":false}
    changes: apply_statement(occurrence=bill-A@2026-11-15, statementDate=2026-11-06); update_binding(bindingId=bnd-A1, set={"statementSeen":true})
    facts: {"trust":"verified_accepted","owner":"one","uncertain":false,"role":"statement","templateBinding":false,"stampFresh":true,"amount":"none"}
  [after step 1]
    cycle bill-A@2026-11-15: {"statementDate":"2026-11-06","balanceAssertion":{"amountCents":3500,"statementDate":"2026-10-28","decisionId":"d-1"}}
    combined bill-A@2026-11-15: rem=3500 settled=false basis=balance owed=10000 totals=10000 flagged=[] rows=[email:att-1=10000@2026-10-20]
    attempts: att-1:10000@2026-10-20:reported/accepted
    allocations: al-1:att-1->bill-A@2026-11-15:10000

### C18-9g-ii-c (stored expected $135 from statement Oct 28 on NOV, accepted $100 Oct 26; newer statement Nov 6 with NO amount)
  [initial]
    cycle bill-A@2026-11-15: {"statementDate":"2026-10-28","expected":{"amountCents":13500,"basis":"statement","decisionId":"d-1"}}
    combined bill-A@2026-11-15: rem=3500 settled=false basis=expected owed=13500 totals=10000 flagged=[] rows=[email:att-1=10000@2026-10-26]
    attempts: att-1:10000@2026-10-26:reported/accepted
    allocations: al-1:att-1->bill-A@2026-11-15:10000
--- step 1: statement Nov 6, no amount (read 2026-11-06)
  proposal 0: eventKey=0:statement outcome=statement rule=R7.statement result=applied billId=bill-A occurrence=bill-A@2026-11-15
    owner={"kind":"owner","binding":{"bindingId":"bnd-A1","revision":1},"occurrence":"bill-A@2026-11-15","early":false}
    changes: apply_statement(occurrence=bill-A@2026-11-15, statementDate=2026-11-06); update_binding(bindingId=bnd-A1, set={"statementSeen":true})
    facts: {"trust":"verified_accepted","owner":"one","uncertain":false,"role":"statement","templateBinding":false,"stampFresh":true,"amount":"none"}
  [after step 1]
    cycle bill-A@2026-11-15: {"statementDate":"2026-11-06","expected":{"amountCents":13500,"basis":"statement","decisionId":"d-1"}}
    combined bill-A@2026-11-15: rem=3500 settled=false basis=expected owed=13500 totals=10000 flagged=[] rows=[email:att-1=10000@2026-10-26]
    attempts: att-1:10000@2026-10-26:reported/accepted
    allocations: al-1:att-1->bill-A@2026-11-15:10000

### C18-9g-ii-d (control: fresh cycle, no stored figures; statement Nov 6 with NO amount)
  [initial]
    cycle bill-A@2026-11-15: {}
    combined bill-A@2026-11-15: rem=10000 settled=false basis=billtap owed=10000 totals=0 flagged=[] rows=[]
--- step 1: statement Nov 6, no amount (read 2026-11-06)
  proposal 0: eventKey=0:statement outcome=statement rule=R7.statement result=applied billId=bill-A occurrence=bill-A@2026-11-15
    owner={"kind":"owner","binding":{"bindingId":"bnd-A1","revision":1},"occurrence":"bill-A@2026-11-15","early":false}
    changes: apply_statement(occurrence=bill-A@2026-11-15, statementDate=2026-11-06); update_binding(bindingId=bnd-A1, set={"statementSeen":true})
    facts: {"trust":"verified_accepted","owner":"one","uncertain":false,"role":"statement","templateBinding":false,"stampFresh":true,"amount":"none"}
  [after step 1]
    cycle bill-A@2026-11-15: {"statementDate":"2026-11-06"}
    combined bill-A@2026-11-15: rem=10000 settled=false basis=billtap owed=10000 totals=0 flagged=[] rows=[]

### C18-9h decided (card bill OCT/NOV, cardTarget=statement_balance; past due $80 dated Oct 28 then statement dated Oct 28 $80 due, $25 min)
  [initial]
    cycle bill-A@2026-10-15: {}
    combined bill-A@2026-10-15: rem=10000 settled=false basis=billtap owed=10000 totals=0 flagged=[] rows=[]
    cycle bill-A@2026-11-15: {}
    combined bill-A@2026-11-15: rem=10000 settled=false basis=billtap owed=10000 totals=0 flagged=[] rows=[]
--- step 1: past due $80.00 dated Oct 28 (read 2026-10-28)
  proposal 0: eventKey=0:past_due outcome=alert rule=R6.open.alert result=applied billId=bill-A occurrence=bill-A@2026-10-15
    owner={"kind":"owner","binding":{"bindingId":"bnd-A1","revision":1},"occurrence":"bill-A@2026-10-15","early":false}
    changes: set_balance_assertion(occurrence=bill-A@2026-10-15, amountCents=8000, statementDate=2026-10-28)
    effects: payment_failed/high
    facts: {"trust":"verified_accepted","owner":"one","uncertain":false,"role":"past_due","cycle":"open","contradicts":true,"dateKnown":true,"paymentsHeld":false}
  [after step 1]
    cycle bill-A@2026-10-15: {"balanceAssertion":{"amountCents":8000,"statementDate":"2026-10-28","decisionId":null}}
    combined bill-A@2026-10-15: rem=8000 settled=false basis=balance owed=10000 totals=0 flagged=[] rows=[]
    cycle bill-A@2026-11-15: {}
    combined bill-A@2026-11-15: rem=10000 settled=false basis=billtap owed=10000 totals=0 flagged=[] rows=[]
--- step 2: statement dated Oct 28: $80 due, $25 minimum (read 2026-10-28)
  proposal 0: eventKey=0:statement outcome=statement rule=R7.statement result=applied billId=bill-A occurrence=bill-A@2026-11-15
    owner={"kind":"owner","binding":{"bindingId":"bnd-A1","revision":1},"occurrence":"bill-A@2026-11-15","early":false}
    changes: apply_statement(occurrence=bill-A@2026-11-15, statementDate=2026-10-28, expected={"amountCents":8000,"basis":"statement"}, minimumDueCents=2500); update_binding(bindingId=bnd-A1, set={"statementSeen":true})
    facts: {"trust":"verified_accepted","owner":"one","uncertain":false,"role":"statement","templateBinding":false,"stampFresh":true,"amount":"qualifying"}
  [after step 2]
    cycle bill-A@2026-10-15: {"balanceAssertion":{"amountCents":8000,"statementDate":"2026-10-28","decisionId":null}}
    combined bill-A@2026-10-15: rem=8000 settled=false basis=balance owed=10000 totals=0 flagged=[] rows=[]
    cycle bill-A@2026-11-15: {"statementDate":"2026-10-28","expected":{"amountCents":8000,"basis":"statement","decisionId":null},"minimumDue":{"amountCents":2500,"decisionId":null}}
    combined bill-A@2026-11-15: rem=8000 settled=false basis=expected owed=8000 totals=0 flagged=[] rows=[]

### C18-9h SUBSTITUTE stored (card bill OCT/NOV, cardTarget=statement_balance; stored balanceAssertion {8000, Oct 28} on NOV; then statement Oct 28 $80 due $25 min)
  [initial]
    cycle bill-A@2026-10-15: {}
    combined bill-A@2026-10-15: rem=10000 settled=false basis=billtap owed=10000 totals=0 flagged=[] rows=[]
    cycle bill-A@2026-11-15: {"balanceAssertion":{"amountCents":8000,"statementDate":"2026-10-28","decisionId":"d-1"}}
    combined bill-A@2026-11-15: rem=8000 settled=false basis=balance owed=10000 totals=0 flagged=[] rows=[]
--- step 1: statement dated Oct 28: $80 due, $25 minimum (read 2026-10-28)
  proposal 0: eventKey=0:statement outcome=statement rule=R7.statement result=applied billId=bill-A occurrence=bill-A@2026-11-15
    owner={"kind":"owner","binding":{"bindingId":"bnd-A1","revision":1},"occurrence":"bill-A@2026-11-15","early":false}
    changes: apply_statement(occurrence=bill-A@2026-11-15, statementDate=2026-10-28, expected={"amountCents":8000,"basis":"statement"}, minimumDueCents=2500); update_binding(bindingId=bnd-A1, set={"statementSeen":true})
    facts: {"trust":"verified_accepted","owner":"one","uncertain":false,"role":"statement","templateBinding":false,"stampFresh":true,"amount":"qualifying"}
  [after step 1]
    cycle bill-A@2026-10-15: {}
    combined bill-A@2026-10-15: rem=10000 settled=false basis=billtap owed=10000 totals=0 flagged=[] rows=[]
    cycle bill-A@2026-11-15: {"statementDate":"2026-10-28","expected":{"amountCents":8000,"basis":"statement","decisionId":null},"minimumDue":{"amountCents":2500,"decisionId":null},"balanceAssertion":{"amountCents":8000,"statementDate":"2026-10-28","decisionId":"d-1"}}
    combined bill-A@2026-11-15: rem=8000 settled=false basis=balance owed=8000 totals=0 flagged=[] rows=[]

### C18-9h decided (card bill OCT/NOV, cardTarget=minimum_due; past due $80 dated Oct 28 then statement dated Oct 28 $80 due, $25 min)
  [initial]
    cycle bill-A@2026-10-15: {}
    combined bill-A@2026-10-15: rem=10000 settled=false basis=billtap owed=10000 totals=0 flagged=[] rows=[]
    cycle bill-A@2026-11-15: {}
    combined bill-A@2026-11-15: rem=10000 settled=false basis=billtap owed=10000 totals=0 flagged=[] rows=[]
--- step 1: past due $80.00 dated Oct 28 (read 2026-10-28)
  proposal 0: eventKey=0:past_due outcome=alert rule=R6.open.alert result=applied billId=bill-A occurrence=bill-A@2026-10-15
    owner={"kind":"owner","binding":{"bindingId":"bnd-A1","revision":1},"occurrence":"bill-A@2026-10-15","early":false}
    changes: set_balance_assertion(occurrence=bill-A@2026-10-15, amountCents=8000, statementDate=2026-10-28)
    effects: payment_failed/high
    facts: {"trust":"verified_accepted","owner":"one","uncertain":false,"role":"past_due","cycle":"open","contradicts":true,"dateKnown":true,"paymentsHeld":false}
  [after step 1]
    cycle bill-A@2026-10-15: {"balanceAssertion":{"amountCents":8000,"statementDate":"2026-10-28","decisionId":null}}
    combined bill-A@2026-10-15: rem=8000 settled=false basis=balance owed=10000 totals=0 flagged=[] rows=[]
    cycle bill-A@2026-11-15: {}
    combined bill-A@2026-11-15: rem=10000 settled=false basis=billtap owed=10000 totals=0 flagged=[] rows=[]
--- step 2: statement dated Oct 28: $80 due, $25 minimum (read 2026-10-28)
  proposal 0: eventKey=0:statement outcome=statement rule=R7.statement result=applied billId=bill-A occurrence=bill-A@2026-11-15
    owner={"kind":"owner","binding":{"bindingId":"bnd-A1","revision":1},"occurrence":"bill-A@2026-11-15","early":false}
    changes: apply_statement(occurrence=bill-A@2026-11-15, statementDate=2026-10-28, expected={"amountCents":2500,"basis":"minimum_due"}, minimumDueCents=2500); update_binding(bindingId=bnd-A1, set={"statementSeen":true})
    facts: {"trust":"verified_accepted","owner":"one","uncertain":false,"role":"statement","templateBinding":false,"stampFresh":true,"amount":"qualifying"}
  [after step 2]
    cycle bill-A@2026-10-15: {"balanceAssertion":{"amountCents":8000,"statementDate":"2026-10-28","decisionId":null}}
    combined bill-A@2026-10-15: rem=8000 settled=false basis=balance owed=10000 totals=0 flagged=[] rows=[]
    cycle bill-A@2026-11-15: {"statementDate":"2026-10-28","expected":{"amountCents":2500,"basis":"minimum_due","decisionId":null},"minimumDue":{"amountCents":2500,"decisionId":null}}
    combined bill-A@2026-11-15: rem=2500 settled=false basis=expected owed=2500 totals=0 flagged=[] rows=[]

### C18-9h SUBSTITUTE stored (card bill OCT/NOV, cardTarget=minimum_due; stored balanceAssertion {8000, Oct 28} on NOV; then statement Oct 28 $80 due $25 min)
  [initial]
    cycle bill-A@2026-10-15: {}
    combined bill-A@2026-10-15: rem=10000 settled=false basis=billtap owed=10000 totals=0 flagged=[] rows=[]
    cycle bill-A@2026-11-15: {"balanceAssertion":{"amountCents":8000,"statementDate":"2026-10-28","decisionId":"d-1"}}
    combined bill-A@2026-11-15: rem=8000 settled=false basis=balance owed=10000 totals=0 flagged=[] rows=[]
--- step 1: statement dated Oct 28: $80 due, $25 minimum (read 2026-10-28)
  proposal 0: eventKey=0:statement outcome=statement rule=R7.statement result=applied billId=bill-A occurrence=bill-A@2026-11-15
    owner={"kind":"owner","binding":{"bindingId":"bnd-A1","revision":1},"occurrence":"bill-A@2026-11-15","early":false}
    changes: apply_statement(occurrence=bill-A@2026-11-15, statementDate=2026-10-28, expected={"amountCents":2500,"basis":"minimum_due"}, minimumDueCents=2500); update_binding(bindingId=bnd-A1, set={"statementSeen":true})
    facts: {"trust":"verified_accepted","owner":"one","uncertain":false,"role":"statement","templateBinding":false,"stampFresh":true,"amount":"qualifying"}
  [after step 1]
    cycle bill-A@2026-10-15: {}
    combined bill-A@2026-10-15: rem=10000 settled=false basis=billtap owed=10000 totals=0 flagged=[] rows=[]
    cycle bill-A@2026-11-15: {"statementDate":"2026-10-28","expected":{"amountCents":2500,"basis":"minimum_due","decisionId":null},"minimumDue":{"amountCents":2500,"decisionId":null},"balanceAssertion":{"amountCents":8000,"statementDate":"2026-10-28","decisionId":"d-1"}}
    combined bill-A@2026-11-15: rem=8000 settled=false basis=balance owed=2500 totals=0 flagged=[] rows=[]

### C18-9h decided (card bill OCT/NOV, cardTarget=undefined; past due $80 dated Oct 28 then statement dated Oct 28 $80 due, $25 min)
  [initial]
    cycle bill-A@2026-10-15: {}
    combined bill-A@2026-10-15: rem=10000 settled=false basis=billtap owed=10000 totals=0 flagged=[] rows=[]
    cycle bill-A@2026-11-15: {}
    combined bill-A@2026-11-15: rem=10000 settled=false basis=billtap owed=10000 totals=0 flagged=[] rows=[]
--- step 1: past due $80.00 dated Oct 28 (read 2026-10-28)
  proposal 0: eventKey=0:past_due outcome=alert rule=R6.open.alert result=applied billId=bill-A occurrence=bill-A@2026-10-15
    owner={"kind":"owner","binding":{"bindingId":"bnd-A1","revision":1},"occurrence":"bill-A@2026-10-15","early":false}
    changes: set_balance_assertion(occurrence=bill-A@2026-10-15, amountCents=8000, statementDate=2026-10-28)
    effects: payment_failed/high
    facts: {"trust":"verified_accepted","owner":"one","uncertain":false,"role":"past_due","cycle":"open","contradicts":true,"dateKnown":true,"paymentsHeld":false}
  [after step 1]
    cycle bill-A@2026-10-15: {"balanceAssertion":{"amountCents":8000,"statementDate":"2026-10-28","decisionId":null}}
    combined bill-A@2026-10-15: rem=8000 settled=false basis=balance owed=10000 totals=0 flagged=[] rows=[]
    cycle bill-A@2026-11-15: {}
    combined bill-A@2026-11-15: rem=10000 settled=false basis=billtap owed=10000 totals=0 flagged=[] rows=[]
--- step 2: statement dated Oct 28: $80 due, $25 minimum (read 2026-10-28)
  proposal 0: eventKey=0:statement outcome=statement rule=R7.statement result=applied billId=bill-A occurrence=bill-A@2026-11-15
    owner={"kind":"owner","binding":{"bindingId":"bnd-A1","revision":1},"occurrence":"bill-A@2026-11-15","early":false}
    changes: apply_statement(occurrence=bill-A@2026-11-15, statementDate=2026-10-28, expected={"amountCents":8000,"basis":"statement"}, minimumDueCents=2500); update_binding(bindingId=bnd-A1, set={"statementSeen":true})
    facts: {"trust":"verified_accepted","owner":"one","uncertain":false,"role":"statement","templateBinding":false,"stampFresh":true,"amount":"qualifying"}
  [after step 2]
    cycle bill-A@2026-10-15: {"balanceAssertion":{"amountCents":8000,"statementDate":"2026-10-28","decisionId":null}}
    combined bill-A@2026-10-15: rem=8000 settled=false basis=balance owed=10000 totals=0 flagged=[] rows=[]
    cycle bill-A@2026-11-15: {"statementDate":"2026-10-28","expected":{"amountCents":8000,"basis":"statement","decisionId":null},"minimumDue":{"amountCents":2500,"decisionId":null}}
    combined bill-A@2026-11-15: rem=8000 settled=false basis=expected owed=8000 totals=0 flagged=[] rows=[]

### C18-9h SUBSTITUTE stored (card bill OCT/NOV, cardTarget=undefined; stored balanceAssertion {8000, Oct 28} on NOV; then statement Oct 28 $80 due $25 min)
  [initial]
    cycle bill-A@2026-10-15: {}
    combined bill-A@2026-10-15: rem=10000 settled=false basis=billtap owed=10000 totals=0 flagged=[] rows=[]
    cycle bill-A@2026-11-15: {"balanceAssertion":{"amountCents":8000,"statementDate":"2026-10-28","decisionId":"d-1"}}
    combined bill-A@2026-11-15: rem=8000 settled=false basis=balance owed=10000 totals=0 flagged=[] rows=[]
--- step 1: statement dated Oct 28: $80 due, $25 minimum (read 2026-10-28)
  proposal 0: eventKey=0:statement outcome=statement rule=R7.statement result=applied billId=bill-A occurrence=bill-A@2026-11-15
    owner={"kind":"owner","binding":{"bindingId":"bnd-A1","revision":1},"occurrence":"bill-A@2026-11-15","early":false}
    changes: apply_statement(occurrence=bill-A@2026-11-15, statementDate=2026-10-28, expected={"amountCents":8000,"basis":"statement"}, minimumDueCents=2500); update_binding(bindingId=bnd-A1, set={"statementSeen":true})
    facts: {"trust":"verified_accepted","owner":"one","uncertain":false,"role":"statement","templateBinding":false,"stampFresh":true,"amount":"qualifying"}
  [after step 1]
    cycle bill-A@2026-10-15: {}
    combined bill-A@2026-10-15: rem=10000 settled=false basis=billtap owed=10000 totals=0 flagged=[] rows=[]
    cycle bill-A@2026-11-15: {"statementDate":"2026-10-28","expected":{"amountCents":8000,"basis":"statement","decisionId":null},"minimumDue":{"amountCents":2500,"decisionId":null},"balanceAssertion":{"amountCents":8000,"statementDate":"2026-10-28","decisionId":"d-1"}}
    combined bill-A@2026-11-15: rem=8000 settled=false basis=balance owed=8000 totals=0 flagged=[] rows=[]

### C18-9h one-occurrence card bill (NOV only; past due $80 dated Oct 28, then statement Oct 28)
  [initial]
    cycle bill-A@2026-11-15: {}
    combined bill-A@2026-11-15: rem=10000 settled=false basis=billtap owed=10000 totals=0 flagged=[] rows=[]
--- step 1: past due $80.00 dated Oct 28 (read 2026-10-28)
  proposal 0: eventKey=0:past_due outcome=ignore rule=R6.no_owner result=ignored billId=bill-A occurrence=null
    owner={"kind":"none"}
    changes: 
    facts: {"trust":"verified_accepted","owner":"none","uncertain":false,"role":"past_due","cycle":"open","contradicts":false,"dateKnown":true,"paymentsHeld":false}
  [after step 1]
    cycle bill-A@2026-11-15: {}
    combined bill-A@2026-11-15: rem=10000 settled=false basis=billtap owed=10000 totals=0 flagged=[] rows=[]
--- step 2: statement dated Oct 28: $80 due, $25 minimum (read 2026-10-28)
  proposal 0: eventKey=0:statement outcome=statement rule=R7.statement result=applied billId=bill-A occurrence=bill-A@2026-11-15
    owner={"kind":"owner","binding":{"bindingId":"bnd-A1","revision":1},"occurrence":"bill-A@2026-11-15","early":false}
    changes: apply_statement(occurrence=bill-A@2026-11-15, statementDate=2026-10-28, expected={"amountCents":8000,"basis":"statement"}, minimumDueCents=2500); update_binding(bindingId=bnd-A1, set={"statementSeen":true})
    facts: {"trust":"verified_accepted","owner":"one","uncertain":false,"role":"statement","templateBinding":false,"stampFresh":true,"amount":"qualifying"}
  [after step 2]
    cycle bill-A@2026-11-15: {"statementDate":"2026-10-28","expected":{"amountCents":8000,"basis":"statement","decisionId":null},"minimumDue":{"amountCents":2500,"decisionId":null}}
    combined bill-A@2026-11-15: rem=8000 settled=false basis=expected owed=8000 totals=0 flagged=[] rows=[]

```

### Appendix B.M25

```text
### C18-10a E order statement then return
  [initial]
    cycle bill-A@2026-11-15: {}
    combined bill-A@2026-11-15: rem=10000 settled=false basis=billtap owed=10000 totals=0 flagged=[] rows=[]
--- step 1: receipt $100 Oct 26 (read 2026-10-26)
  proposal 0: eventKey=0:received outcome=auto rule=R9.auto result=applied billId=bill-A occurrence=bill-A@2026-11-15
    owner={"kind":"owner","binding":{"bindingId":"bnd-A1","revision":1},"occurrence":"bill-A@2026-11-15","early":false}
    changes: create_attempt(local=0, billId=bill-A, bindingRevision=1, amountCents=10000, effectiveDate=2026-10-26, source=reported, lifecycle=accepted, evidenceIds=["obs-1"]); allocate(local=1, billId=bill-A, attempt={"local":0}, occurrence=bill-A@2026-11-15, amountCents=10000)
    effects: payment_confirmed/silent
    cards: [{"kind":"payment_row","billIds":["bill-A"],"occurrences":["bill-A@2026-11-15"],"actions":["undo","remove"],"amountCents":10000,"paidOn":"2026-10-26","verified":true,"priority":"low","wording":{"reasonCode":"auto","params":{}},"attempts":[{"local":0}]}]
    facts: {"trust":"verified_accepted","owner":"one","uncertain":false,"role":"received","relation":"new","match":"equal"}
  [after step 1]
    cycle bill-A@2026-11-15: {}
    combined bill-A@2026-11-15: rem=0 settled=true basis=billtap owed=10000 totals=10000 flagged=[] rows=[email:dec1.0:0=10000@2026-10-26]
    attempts: dec1.0:0:10000@2026-10-26:reported/accepted
    allocations: dec1.0:1:dec1.0:0->bill-A@2026-11-15:10000
--- step 2: $0.00 statement Oct 28 (read 2026-10-28)
  proposal 0: eventKey=0:statement outcome=statement rule=R7.statement result=applied billId=bill-A occurrence=bill-A@2026-11-15
    owner={"kind":"owner","binding":{"bindingId":"bnd-A1","revision":1},"occurrence":"bill-A@2026-11-15","early":false}
    changes: apply_statement(occurrence=bill-A@2026-11-15, statementDate=2026-10-28, expected={"amountCents":0,"basis":"statement"}); update_binding(bindingId=bnd-A1, set={"statementSeen":true}); set_closure(occurrence=bill-A@2026-11-15, closedBy=nothing_due, asOf=2026-10-28)
    facts: {"trust":"verified_accepted","owner":"one","uncertain":false,"role":"statement","templateBinding":false,"stampFresh":true,"amount":"qualifying_zero"}
  [after step 2]
    cycle bill-A@2026-11-15: {"statementDate":"2026-10-28","expected":{"amountCents":0,"basis":"statement","decisionId":null},"closedBy":"nothing_due","closedAsOf":"2026-10-28"}
    combined bill-A@2026-11-15: rem=0 settled=true basis=closed owed=0 totals=10000 flagged=[] rows=[email:dec1.0:0=10000@2026-10-26]
    attempts: dec1.0:0:10000@2026-10-26:reported/accepted
    allocations: dec1.0:1:dec1.0:0->bill-A@2026-11-15:10000
--- step 3: returned $100 Nov 2 (read 2026-11-02)
  proposal 0: eventKey=0:returned outcome=reopen rule=R6.failed.reopen result=applied billId=bill-A occurrence=bill-A@2026-11-15
    owner={"kind":"existing_attempt","attemptId":"dec1.0:0"}
    changes: set_attempt_status(attempt={"id":"dec1.0:0"}, lifecycle=failed, endedOn=2026-11-02, observationId=obs-3); reverse_allocation(allocationId=dec1.0:1, at=2026-11-02T15:00:00.000Z); clear_closure(occurrence=bill-A@2026-11-15); set_balance_assertion(occurrence=bill-A@2026-11-15, amountCents=0, statementDate=2026-10-28)
    effects: payment_reopened/high
    facts: {"trust":"verified_accepted","owner":"one","uncertain":false,"role":"returned","link":"one","cycle":"closed","coverage":"uncovered","target":"accepted","dateKnown":true,"ended":false}
  [after step 3]
    cycle bill-A@2026-11-15: {"statementDate":"2026-10-28","expected":{"amountCents":0,"basis":"statement","decisionId":null},"balanceAssertion":{"amountCents":0,"statementDate":"2026-10-28","decisionId":null}}
    combined bill-A@2026-11-15: rem=10000 settled=false basis=balance owed=0 totals=0 flagged=[] rows=[]
    attempts: dec1.0:0:10000@2026-10-26:reported/failed/ended 2026-11-02
    allocations: dec1.0:1:dec1.0:0->bill-A@2026-11-15:10000 rev 2026-11-02T15:00:00.000Z

### C18-10a E order return then statement
  [initial]
    cycle bill-A@2026-11-15: {}
    combined bill-A@2026-11-15: rem=10000 settled=false basis=billtap owed=10000 totals=0 flagged=[] rows=[]
--- step 1: receipt $100 Oct 26 (read 2026-10-26)
  proposal 0: eventKey=0:received outcome=auto rule=R9.auto result=applied billId=bill-A occurrence=bill-A@2026-11-15
    owner={"kind":"owner","binding":{"bindingId":"bnd-A1","revision":1},"occurrence":"bill-A@2026-11-15","early":false}
    changes: create_attempt(local=0, billId=bill-A, bindingRevision=1, amountCents=10000, effectiveDate=2026-10-26, source=reported, lifecycle=accepted, evidenceIds=["obs-1"]); allocate(local=1, billId=bill-A, attempt={"local":0}, occurrence=bill-A@2026-11-15, amountCents=10000)
    effects: payment_confirmed/silent
    cards: [{"kind":"payment_row","billIds":["bill-A"],"occurrences":["bill-A@2026-11-15"],"actions":["undo","remove"],"amountCents":10000,"paidOn":"2026-10-26","verified":true,"priority":"low","wording":{"reasonCode":"auto","params":{}},"attempts":[{"local":0}]}]
    facts: {"trust":"verified_accepted","owner":"one","uncertain":false,"role":"received","relation":"new","match":"equal"}
  [after step 1]
    cycle bill-A@2026-11-15: {}
    combined bill-A@2026-11-15: rem=0 settled=true basis=billtap owed=10000 totals=10000 flagged=[] rows=[email:dec1.0:0=10000@2026-10-26]
    attempts: dec1.0:0:10000@2026-10-26:reported/accepted
    allocations: dec1.0:1:dec1.0:0->bill-A@2026-11-15:10000
--- step 2: returned $100 Nov 2 (read 2026-11-02)
  proposal 0: eventKey=0:returned outcome=reopen rule=R6.failed.reopen result=applied billId=bill-A occurrence=bill-A@2026-11-15
    owner={"kind":"existing_attempt","attemptId":"dec1.0:0"}
    changes: set_attempt_status(attempt={"id":"dec1.0:0"}, lifecycle=failed, endedOn=2026-11-02, observationId=obs-2); reverse_allocation(allocationId=dec1.0:1, at=2026-11-02T15:00:00.000Z)
    effects: payment_reopened/high
    facts: {"trust":"verified_accepted","owner":"one","uncertain":false,"role":"returned","link":"one","cycle":"closed","coverage":"uncovered","target":"accepted","dateKnown":true,"ended":false}
  [after step 2]
    cycle bill-A@2026-11-15: {}
    combined bill-A@2026-11-15: rem=10000 settled=false basis=billtap owed=10000 totals=0 flagged=[] rows=[]
    attempts: dec1.0:0:10000@2026-10-26:reported/failed/ended 2026-11-02
    allocations: dec1.0:1:dec1.0:0->bill-A@2026-11-15:10000 rev 2026-11-02T15:00:00.000Z
--- step 3: $0.00 statement Oct 28 (read after the return) (read 2026-11-03)
  proposal 0: eventKey=0:statement outcome=statement rule=R7.statement result=applied billId=bill-A occurrence=bill-A@2026-11-15
    owner={"kind":"owner","binding":{"bindingId":"bnd-A1","revision":1},"occurrence":"bill-A@2026-11-15","early":false}
    changes: apply_statement(occurrence=bill-A@2026-11-15, statementDate=2026-10-28, expected={"amountCents":0,"basis":"statement"}); update_binding(bindingId=bnd-A1, set={"statementSeen":true}); set_closure(occurrence=bill-A@2026-11-15, closedBy=nothing_due, asOf=2026-10-28)
    facts: {"trust":"verified_accepted","owner":"one","uncertain":false,"role":"statement","templateBinding":false,"stampFresh":true,"amount":"qualifying_zero"}
  [after step 3]
    cycle bill-A@2026-11-15: {"statementDate":"2026-10-28","expected":{"amountCents":0,"basis":"statement","decisionId":null},"closedBy":"nothing_due","closedAsOf":"2026-10-28"}
    combined bill-A@2026-11-15: rem=0 settled=true basis=closed owed=0 totals=0 flagged=[] rows=[]
    attempts: dec1.0:0:10000@2026-10-26:reported/failed/ended 2026-11-02
    allocations: dec1.0:1:dec1.0:0->bill-A@2026-11-15:10000 rev 2026-11-02T15:00:00.000Z

### C18-10a E2 order statement then return
  [initial]
    cycle bill-A@2026-11-15: {}
    combined bill-A@2026-11-15: rem=0 settled=true basis=billtap owed=10000 totals=10000 flagged=[] rows=[email:att-1=10000@2026-10-26]
    attempts: att-1:10000@2026-10-26:reported/accepted
    allocations: al-1:att-1->bill-A@2026-11-15:10000
--- step 1: $0.00 statement Oct 28 (read 2026-10-28)
  proposal 0: eventKey=0:statement outcome=statement rule=R7.statement result=applied billId=bill-A occurrence=bill-A@2026-11-15
    owner={"kind":"owner","binding":{"bindingId":"bnd-A1","revision":1},"occurrence":"bill-A@2026-11-15","early":false}
    changes: apply_statement(occurrence=bill-A@2026-11-15, statementDate=2026-10-28, expected={"amountCents":0,"basis":"statement"}); update_binding(bindingId=bnd-A1, set={"statementSeen":true}); set_closure(occurrence=bill-A@2026-11-15, closedBy=nothing_due, asOf=2026-10-28)
    facts: {"trust":"verified_accepted","owner":"one","uncertain":false,"role":"statement","templateBinding":false,"stampFresh":true,"amount":"qualifying_zero"}
  [after step 1]
    cycle bill-A@2026-11-15: {"statementDate":"2026-10-28","expected":{"amountCents":0,"basis":"statement","decisionId":null},"closedBy":"nothing_due","closedAsOf":"2026-10-28"}
    combined bill-A@2026-11-15: rem=0 settled=true basis=closed owed=0 totals=10000 flagged=[] rows=[email:att-1=10000@2026-10-26]
    attempts: att-1:10000@2026-10-26:reported/accepted
    allocations: al-1:att-1->bill-A@2026-11-15:10000
--- step 2: returned $100 Nov 2 (read 2026-11-02)
  proposal 0: eventKey=0:returned outcome=reopen rule=R6.failed.reopen result=applied billId=bill-A occurrence=bill-A@2026-11-15
    owner={"kind":"existing_attempt","attemptId":"att-1"}
    changes: set_attempt_status(attempt={"id":"att-1"}, lifecycle=failed, endedOn=2026-11-02, observationId=obs-2); reverse_allocation(allocationId=al-1, at=2026-11-02T15:00:00.000Z); clear_closure(occurrence=bill-A@2026-11-15); set_balance_assertion(occurrence=bill-A@2026-11-15, amountCents=0, statementDate=2026-10-28)
    effects: payment_reopened/high
    facts: {"trust":"verified_accepted","owner":"one","uncertain":false,"role":"returned","link":"one","cycle":"closed","coverage":"uncovered","target":"accepted","dateKnown":true,"ended":false}
  [after step 2]
    cycle bill-A@2026-11-15: {"statementDate":"2026-10-28","expected":{"amountCents":0,"basis":"statement","decisionId":null},"balanceAssertion":{"amountCents":0,"statementDate":"2026-10-28","decisionId":null}}
    combined bill-A@2026-11-15: rem=10000 settled=false basis=balance owed=0 totals=0 flagged=[] rows=[]
    attempts: att-1:10000@2026-10-26:reported/failed/ended 2026-11-02
    allocations: al-1:att-1->bill-A@2026-11-15:10000 rev 2026-11-02T15:00:00.000Z

### C18-10a E2 order return then statement
  [initial]
    cycle bill-A@2026-11-15: {}
    combined bill-A@2026-11-15: rem=0 settled=true basis=billtap owed=10000 totals=10000 flagged=[] rows=[email:att-1=10000@2026-10-26]
    attempts: att-1:10000@2026-10-26:reported/accepted
    allocations: al-1:att-1->bill-A@2026-11-15:10000
--- step 1: returned $100 Nov 2 (read 2026-11-02)
  proposal 0: eventKey=0:returned outcome=reopen rule=R6.failed.reopen result=applied billId=bill-A occurrence=bill-A@2026-11-15
    owner={"kind":"existing_attempt","attemptId":"att-1"}
    changes: set_attempt_status(attempt={"id":"att-1"}, lifecycle=failed, endedOn=2026-11-02, observationId=obs-1); reverse_allocation(allocationId=al-1, at=2026-11-02T15:00:00.000Z)
    effects: payment_reopened/high
    facts: {"trust":"verified_accepted","owner":"one","uncertain":false,"role":"returned","link":"one","cycle":"closed","coverage":"uncovered","target":"accepted","dateKnown":true,"ended":false}
  [after step 1]
    cycle bill-A@2026-11-15: {}
    combined bill-A@2026-11-15: rem=10000 settled=false basis=billtap owed=10000 totals=0 flagged=[] rows=[]
    attempts: att-1:10000@2026-10-26:reported/failed/ended 2026-11-02
    allocations: al-1:att-1->bill-A@2026-11-15:10000 rev 2026-11-02T15:00:00.000Z
--- step 2: $0.00 statement Oct 28 (read after the return) (read 2026-11-03)
  proposal 0: eventKey=0:statement outcome=statement rule=R7.statement result=applied billId=bill-A occurrence=bill-A@2026-11-15
    owner={"kind":"owner","binding":{"bindingId":"bnd-A1","revision":1},"occurrence":"bill-A@2026-11-15","early":false}
    changes: apply_statement(occurrence=bill-A@2026-11-15, statementDate=2026-10-28, expected={"amountCents":0,"basis":"statement"}); update_binding(bindingId=bnd-A1, set={"statementSeen":true}); set_closure(occurrence=bill-A@2026-11-15, closedBy=nothing_due, asOf=2026-10-28)
    facts: {"trust":"verified_accepted","owner":"one","uncertain":false,"role":"statement","templateBinding":false,"stampFresh":true,"amount":"qualifying_zero"}
  [after step 2]
    cycle bill-A@2026-11-15: {"statementDate":"2026-10-28","expected":{"amountCents":0,"basis":"statement","decisionId":null},"closedBy":"nothing_due","closedAsOf":"2026-10-28"}
    combined bill-A@2026-11-15: rem=0 settled=true basis=closed owed=0 totals=0 flagged=[] rows=[]
    attempts: att-1:10000@2026-10-26:reported/failed/ended 2026-11-02
    allocations: al-1:att-1->bill-A@2026-11-15:10000 rev 2026-11-02T15:00:00.000Z

### C18-10a B order statement then return
  [initial]
    cycle bill-A@2026-11-15: {}
    combined bill-A@2026-11-15: rem=0 settled=true basis=billtap owed=10000 totals=10000 flagged=[] rows=[billtap:p-1=10000@2026-10-26]
--- step 1: $0.00 statement Oct 28 (read 2026-10-28)
  proposal 0: eventKey=0:statement outcome=statement rule=R7.statement result=applied billId=bill-A occurrence=bill-A@2026-11-15
    owner={"kind":"owner","binding":{"bindingId":"bnd-A1","revision":1},"occurrence":"bill-A@2026-11-15","early":false}
    changes: apply_statement(occurrence=bill-A@2026-11-15, statementDate=2026-10-28, expected={"amountCents":0,"basis":"statement"}); update_binding(bindingId=bnd-A1, set={"statementSeen":true}); set_closure(occurrence=bill-A@2026-11-15, closedBy=nothing_due, asOf=2026-10-28)
    facts: {"trust":"verified_accepted","owner":"one","uncertain":false,"role":"statement","templateBinding":false,"stampFresh":true,"amount":"qualifying_zero"}
  [after step 1]
    cycle bill-A@2026-11-15: {"statementDate":"2026-10-28","expected":{"amountCents":0,"basis":"statement","decisionId":null},"closedBy":"nothing_due","closedAsOf":"2026-10-28"}
    combined bill-A@2026-11-15: rem=0 settled=true basis=closed owed=0 totals=10000 flagged=[] rows=[billtap:p-1=10000@2026-10-26]
--- step 2: returned $100 Nov 2 (read 2026-11-02)
  proposal 0: eventKey=0:returned outcome=reopen rule=R6.failed.reopen result=applied billId=bill-A occurrence=bill-A@2026-11-15
    owner={"kind":"owner","binding":{"bindingId":"bnd-A1","revision":1},"occurrence":"bill-A@2026-11-15","early":false}
    changes: put_overlay(local=0, billId=bill-A, paymentId=p-1, status=failed, failedOn=2026-11-02, evidenceIds=["obs-2"]); clear_closure(occurrence=bill-A@2026-11-15); set_balance_assertion(occurrence=bill-A@2026-11-15, amountCents=0, statementDate=2026-10-28)
    effects: payment_reopened/high
    facts: {"trust":"verified_accepted","owner":"one","uncertain":false,"role":"returned","link":"one","cycle":"closed","coverage":"uncovered","target":"accepted","dateKnown":true,"ended":false}
  [after step 2]
    cycle bill-A@2026-11-15: {"statementDate":"2026-10-28","expected":{"amountCents":0,"basis":"statement","decisionId":null},"balanceAssertion":{"amountCents":0,"statementDate":"2026-10-28","decisionId":null}}
    combined bill-A@2026-11-15: rem=10000 settled=false basis=balance owed=0 totals=0 flagged=[] rows=[]
    overlays: dec2.0:0:p-1:failed failedOn 2026-11-02

### C18-10a B order return then statement
  [initial]
    cycle bill-A@2026-11-15: {}
    combined bill-A@2026-11-15: rem=0 settled=true basis=billtap owed=10000 totals=10000 flagged=[] rows=[billtap:p-1=10000@2026-10-26]
--- step 1: returned $100 Nov 2 (read 2026-11-02)
  proposal 0: eventKey=0:returned outcome=reopen rule=R6.failed.reopen result=applied billId=bill-A occurrence=bill-A@2026-11-15
    owner={"kind":"owner","binding":{"bindingId":"bnd-A1","revision":1},"occurrence":"bill-A@2026-11-15","early":false}
    changes: put_overlay(local=0, billId=bill-A, paymentId=p-1, status=failed, failedOn=2026-11-02, evidenceIds=["obs-1"])
    effects: payment_reopened/high
    facts: {"trust":"verified_accepted","owner":"one","uncertain":false,"role":"returned","link":"one","cycle":"closed","coverage":"uncovered","target":"accepted","dateKnown":true,"ended":false}
  [after step 1]
    cycle bill-A@2026-11-15: {}
    combined bill-A@2026-11-15: rem=10000 settled=false basis=billtap owed=10000 totals=0 flagged=[] rows=[]
    overlays: dec1.0:0:p-1:failed failedOn 2026-11-02
--- step 2: $0.00 statement Oct 28 (read after the return) (read 2026-11-03)
  proposal 0: eventKey=0:statement outcome=statement rule=R7.statement result=applied billId=bill-A occurrence=bill-A@2026-11-15
    owner={"kind":"owner","binding":{"bindingId":"bnd-A1","revision":1},"occurrence":"bill-A@2026-11-15","early":false}
    changes: apply_statement(occurrence=bill-A@2026-11-15, statementDate=2026-10-28, expected={"amountCents":0,"basis":"statement"}); update_binding(bindingId=bnd-A1, set={"statementSeen":true}); set_closure(occurrence=bill-A@2026-11-15, closedBy=nothing_due, asOf=2026-10-28)
    facts: {"trust":"verified_accepted","owner":"one","uncertain":false,"role":"statement","templateBinding":false,"stampFresh":true,"amount":"qualifying_zero"}
  [after step 2]
    cycle bill-A@2026-11-15: {"statementDate":"2026-10-28","expected":{"amountCents":0,"basis":"statement","decisionId":null},"closedBy":"nothing_due","closedAsOf":"2026-10-28"}
    combined bill-A@2026-11-15: rem=0 settled=true basis=closed owed=0 totals=0 flagged=[] rows=[]
    overlays: dec1.0:0:p-1:failed failedOn 2026-11-02

### C18-10a E2 order statement then return [hold present before every step]
  [initial]
    cycle bill-A@2026-11-15: {}
    combined bill-A@2026-11-15: rem=0 settled=true basis=billtap owed=10000 totals=10000 flagged=[] rows=[email:att-1=10000@2026-10-26]
    attempts: att-1:10000@2026-10-26:reported/accepted
    allocations: al-1:att-1->bill-A@2026-11-15:10000
--- step 1: $0.00 statement Oct 28 (read 2026-10-28)
  proposal 0: eventKey=0:statement outcome=statement rule=R7.statement result=applied billId=bill-A occurrence=bill-A@2026-11-15
    owner={"kind":"owner","binding":{"bindingId":"bnd-A1","revision":1},"occurrence":"bill-A@2026-11-15","early":false}
    changes: apply_statement(occurrence=bill-A@2026-11-15, statementDate=2026-10-28, expected={"amountCents":0,"basis":"statement"}); update_binding(bindingId=bnd-A1, set={"statementSeen":true}); set_closure(occurrence=bill-A@2026-11-15, closedBy=nothing_due, asOf=2026-10-28); end_hold(occurrence=bill-A@2026-11-15)
    facts: {"trust":"verified_accepted","owner":"one","uncertain":false,"role":"statement","templateBinding":false,"stampFresh":true,"amount":"qualifying_zero"}
  [after step 1]
    cycle bill-A@2026-11-15: {"statementDate":"2026-10-28","expected":{"amountCents":0,"basis":"statement","decisionId":null},"closedBy":"nothing_due","closedAsOf":"2026-10-28"}
    combined bill-A@2026-11-15: rem=0 settled=true basis=closed owed=0 totals=10000 flagged=[] rows=[email:att-1=10000@2026-10-26]
    attempts: att-1:10000@2026-10-26:reported/accepted
    allocations: al-1:att-1->bill-A@2026-11-15:10000
--- step 2: returned $100 Nov 2 (read 2026-11-02)
  proposal 0: eventKey=0:returned outcome=reopen rule=R6.failed.reopen result=applied billId=bill-A occurrence=bill-A@2026-11-15
    owner={"kind":"existing_attempt","attemptId":"att-1"}
    changes: set_attempt_status(attempt={"id":"att-1"}, lifecycle=failed, endedOn=2026-11-02, observationId=obs-2); reverse_allocation(allocationId=al-1, at=2026-11-02T15:00:00.000Z); clear_closure(occurrence=bill-A@2026-11-15); set_balance_assertion(occurrence=bill-A@2026-11-15, amountCents=0, statementDate=2026-10-28); end_hold(occurrence=bill-A@2026-11-15)
    effects: payment_reopened/high
    facts: {"trust":"verified_accepted","owner":"one","uncertain":false,"role":"returned","link":"one","cycle":"closed","coverage":"uncovered","target":"accepted","dateKnown":true,"ended":false}
  [after step 2]
    cycle bill-A@2026-11-15: {"statementDate":"2026-10-28","expected":{"amountCents":0,"basis":"statement","decisionId":null},"balanceAssertion":{"amountCents":0,"statementDate":"2026-10-28","decisionId":null}}
    combined bill-A@2026-11-15: rem=10000 settled=false basis=balance owed=0 totals=0 flagged=[] rows=[]
    attempts: att-1:10000@2026-10-26:reported/failed/ended 2026-11-02
    allocations: al-1:att-1->bill-A@2026-11-15:10000 rev 2026-11-02T15:00:00.000Z

### C18-10a E2 order return then statement [hold present before every step]
  [initial]
    cycle bill-A@2026-11-15: {}
    combined bill-A@2026-11-15: rem=0 settled=true basis=billtap owed=10000 totals=10000 flagged=[] rows=[email:att-1=10000@2026-10-26]
    attempts: att-1:10000@2026-10-26:reported/accepted
    allocations: al-1:att-1->bill-A@2026-11-15:10000
--- step 1: returned $100 Nov 2 (read 2026-11-02)
  proposal 0: eventKey=0:returned outcome=reopen rule=R6.failed.reopen result=applied billId=bill-A occurrence=bill-A@2026-11-15
    owner={"kind":"existing_attempt","attemptId":"att-1"}
    changes: set_attempt_status(attempt={"id":"att-1"}, lifecycle=failed, endedOn=2026-11-02, observationId=obs-1); reverse_allocation(allocationId=al-1, at=2026-11-02T15:00:00.000Z); end_hold(occurrence=bill-A@2026-11-15)
    effects: payment_reopened/high
    facts: {"trust":"verified_accepted","owner":"one","uncertain":false,"role":"returned","link":"one","cycle":"closed","coverage":"uncovered","target":"accepted","dateKnown":true,"ended":false}
  [after step 1]
    cycle bill-A@2026-11-15: {}
    combined bill-A@2026-11-15: rem=10000 settled=false basis=billtap owed=10000 totals=0 flagged=[] rows=[]
    attempts: att-1:10000@2026-10-26:reported/failed/ended 2026-11-02
    allocations: al-1:att-1->bill-A@2026-11-15:10000 rev 2026-11-02T15:00:00.000Z
--- step 2: $0.00 statement Oct 28 (read after the return) (read 2026-11-03)
  proposal 0: eventKey=0:statement outcome=statement rule=R7.statement result=applied billId=bill-A occurrence=bill-A@2026-11-15
    owner={"kind":"owner","binding":{"bindingId":"bnd-A1","revision":1},"occurrence":"bill-A@2026-11-15","early":false}
    changes: apply_statement(occurrence=bill-A@2026-11-15, statementDate=2026-10-28, expected={"amountCents":0,"basis":"statement"}); update_binding(bindingId=bnd-A1, set={"statementSeen":true}); set_closure(occurrence=bill-A@2026-11-15, closedBy=nothing_due, asOf=2026-10-28); end_hold(occurrence=bill-A@2026-11-15)
    facts: {"trust":"verified_accepted","owner":"one","uncertain":false,"role":"statement","templateBinding":false,"stampFresh":true,"amount":"qualifying_zero"}
  [after step 2]
    cycle bill-A@2026-11-15: {"statementDate":"2026-10-28","expected":{"amountCents":0,"basis":"statement","decisionId":null},"closedBy":"nothing_due","closedAsOf":"2026-10-28"}
    combined bill-A@2026-11-15: rem=0 settled=true basis=closed owed=0 totals=0 flagged=[] rows=[]
    attempts: att-1:10000@2026-10-26:reported/failed/ended 2026-11-02
    allocations: al-1:att-1->bill-A@2026-11-15:10000 rev 2026-11-02T15:00:00.000Z

### C18-10b E order return then statement (as specified)
  [initial]
    cycle bill-A@2026-10-15: {}
    combined bill-A@2026-10-15: rem=0 settled=true basis=billtap owed=10000 totals=10000 flagged=[] rows=[email:att-1=10000@2026-10-10]
    cycle bill-A@2026-11-15: {}
    combined bill-A@2026-11-15: rem=10000 settled=false basis=billtap owed=10000 totals=0 flagged=[] rows=[]
    attempts: att-1:10000@2026-10-10:reported/accepted
    allocations: al-1:att-1->bill-A@2026-10-15:10000
--- step 1: returned $100 dated Oct 25 (read 2026-10-25)
  proposal 0: eventKey=0:returned outcome=reopen rule=R6.failed.reopen result=applied billId=bill-A occurrence=bill-A@2026-10-15
    owner={"kind":"existing_attempt","attemptId":"att-1"}
    changes: set_attempt_status(attempt={"id":"att-1"}, lifecycle=failed, endedOn=2026-10-25, observationId=obs-1); reverse_allocation(allocationId=al-1, at=2026-10-25T15:00:00.000Z)
    effects: payment_reopened/high
    facts: {"trust":"verified_accepted","owner":"one","uncertain":false,"role":"returned","link":"one","cycle":"closed","coverage":"uncovered","target":"accepted","dateKnown":true,"ended":false}
  [after step 1]
    cycle bill-A@2026-10-15: {}
    combined bill-A@2026-10-15: rem=10000 settled=false basis=billtap owed=10000 totals=0 flagged=[] rows=[]
    cycle bill-A@2026-11-15: {}
    combined bill-A@2026-11-15: rem=10000 settled=false basis=billtap owed=10000 totals=0 flagged=[] rows=[]
    attempts: att-1:10000@2026-10-10:reported/failed/ended 2026-10-25
    allocations: al-1:att-1->bill-A@2026-10-15:10000 rev 2026-10-25T15:00:00.000Z
--- step 2: template statement for Nov dated Oct 20: $100 due, eligible $0.00 past due (read 2026-10-26)
  proposal 0: eventKey=0:statement outcome=statement rule=R7.statement result=applied billId=bill-A occurrence=bill-A@2026-11-15
    owner={"kind":"owner","binding":{"bindingId":"bnd-A1","revision":1},"occurrence":"bill-A@2026-11-15","early":false}
    changes: apply_statement(occurrence=bill-A@2026-11-15, statementDate=2026-10-20, expected={"amountCents":10000,"basis":"statement"}); update_binding(bindingId=bnd-A1, set={"statementSeen":true}); set_closure(occurrence=bill-A@2026-10-15, closedBy=settled_per_statement, asOf=2026-10-20)
    facts: {"trust":"verified_accepted","owner":"one","uncertain":false,"role":"statement","templateBinding":true,"stampFresh":true,"amount":"qualifying"}
  [after step 2]
    cycle bill-A@2026-10-15: {"closedBy":"settled_per_statement","closedAsOf":"2026-10-20"}
    combined bill-A@2026-10-15: rem=0 settled=true basis=closed owed=0 totals=0 flagged=[] rows=[]
    cycle bill-A@2026-11-15: {"statementDate":"2026-10-20","expected":{"amountCents":10000,"basis":"statement","decisionId":null}}
    combined bill-A@2026-11-15: rem=10000 settled=false basis=expected owed=10000 totals=0 flagged=[] rows=[]
    attempts: att-1:10000@2026-10-10:reported/failed/ended 2026-10-25
    allocations: al-1:att-1->bill-A@2026-10-15:10000 rev 2026-10-25T15:00:00.000Z

### C18-10b E order statement then return (extra)
  [initial]
    cycle bill-A@2026-10-15: {}
    combined bill-A@2026-10-15: rem=0 settled=true basis=billtap owed=10000 totals=10000 flagged=[] rows=[email:att-1=10000@2026-10-10]
    cycle bill-A@2026-11-15: {}
    combined bill-A@2026-11-15: rem=10000 settled=false basis=billtap owed=10000 totals=0 flagged=[] rows=[]
    attempts: att-1:10000@2026-10-10:reported/accepted
    allocations: al-1:att-1->bill-A@2026-10-15:10000
--- step 1: template statement for Nov dated Oct 20: $100 due, eligible $0.00 past due (read 2026-10-20)
  proposal 0: eventKey=0:statement outcome=statement rule=R7.statement result=applied billId=bill-A occurrence=bill-A@2026-11-15
    owner={"kind":"owner","binding":{"bindingId":"bnd-A1","revision":1},"occurrence":"bill-A@2026-11-15","early":false}
    changes: apply_statement(occurrence=bill-A@2026-11-15, statementDate=2026-10-20, expected={"amountCents":10000,"basis":"statement"}); update_binding(bindingId=bnd-A1, set={"statementSeen":true})
    facts: {"trust":"verified_accepted","owner":"one","uncertain":false,"role":"statement","templateBinding":true,"stampFresh":true,"amount":"qualifying"}
  [after step 1]
    cycle bill-A@2026-10-15: {}
    combined bill-A@2026-10-15: rem=0 settled=true basis=billtap owed=10000 totals=10000 flagged=[] rows=[email:att-1=10000@2026-10-10]
    cycle bill-A@2026-11-15: {"statementDate":"2026-10-20","expected":{"amountCents":10000,"basis":"statement","decisionId":null}}
    combined bill-A@2026-11-15: rem=10000 settled=false basis=expected owed=10000 totals=0 flagged=[] rows=[]
    attempts: att-1:10000@2026-10-10:reported/accepted
    allocations: al-1:att-1->bill-A@2026-10-15:10000
--- step 2: returned $100 dated Oct 25 (read 2026-10-25)
  proposal 0: eventKey=0:returned outcome=alert rule=R6.open.alert result=applied billId=bill-A occurrence=bill-A@2026-11-15
    owner={"kind":"owner","binding":{"bindingId":"bnd-A1","revision":1},"occurrence":"bill-A@2026-11-15","early":false}
    changes: 
    effects: payment_failed/high
    facts: {"trust":"verified_accepted","owner":"one","uncertain":false,"role":"returned","link":"none","cycle":"open","coverage":"uncovered","target":"accepted","dateKnown":true,"ended":false}
  [after step 2]
    cycle bill-A@2026-10-15: {}
    combined bill-A@2026-10-15: rem=0 settled=true basis=billtap owed=10000 totals=10000 flagged=[] rows=[email:att-1=10000@2026-10-10]
    cycle bill-A@2026-11-15: {"statementDate":"2026-10-20","expected":{"amountCents":10000,"basis":"statement","decisionId":null}}
    combined bill-A@2026-11-15: rem=10000 settled=false basis=expected owed=10000 totals=0 flagged=[] rows=[]
    attempts: att-1:10000@2026-10-10:reported/accepted
    allocations: al-1:att-1->bill-A@2026-10-15:10000

### C18-10b B order return then statement (as specified)
  [initial]
    cycle bill-A@2026-10-15: {}
    combined bill-A@2026-10-15: rem=0 settled=true basis=billtap owed=10000 totals=10000 flagged=[] rows=[billtap:p-1=10000@2026-10-10]
    cycle bill-A@2026-11-15: {}
    combined bill-A@2026-11-15: rem=10000 settled=false basis=billtap owed=10000 totals=0 flagged=[] rows=[]
--- step 1: returned $100 dated Oct 25 (read 2026-10-25)
  proposal 0: eventKey=0:returned outcome=reopen rule=R6.failed.reopen result=applied billId=bill-A occurrence=bill-A@2026-10-15
    owner={"kind":"owner","binding":{"bindingId":"bnd-A1","revision":1},"occurrence":"bill-A@2026-10-15","early":false}
    changes: put_overlay(local=0, billId=bill-A, paymentId=p-1, status=failed, failedOn=2026-10-25, evidenceIds=["obs-1"])
    effects: payment_reopened/high
    facts: {"trust":"verified_accepted","owner":"one","uncertain":false,"role":"returned","link":"one","cycle":"closed","coverage":"uncovered","target":"accepted","dateKnown":true,"ended":false}
  [after step 1]
    cycle bill-A@2026-10-15: {}
    combined bill-A@2026-10-15: rem=10000 settled=false basis=billtap owed=10000 totals=0 flagged=[] rows=[]
    cycle bill-A@2026-11-15: {}
    combined bill-A@2026-11-15: rem=10000 settled=false basis=billtap owed=10000 totals=0 flagged=[] rows=[]
    overlays: dec1.0:0:p-1:failed failedOn 2026-10-25
--- step 2: template statement for Nov dated Oct 20: $100 due, eligible $0.00 past due (read 2026-10-26)
  proposal 0: eventKey=0:statement outcome=statement rule=R7.statement result=applied billId=bill-A occurrence=bill-A@2026-11-15
    owner={"kind":"owner","binding":{"bindingId":"bnd-A1","revision":1},"occurrence":"bill-A@2026-11-15","early":false}
    changes: apply_statement(occurrence=bill-A@2026-11-15, statementDate=2026-10-20, expected={"amountCents":10000,"basis":"statement"}); update_binding(bindingId=bnd-A1, set={"statementSeen":true}); set_closure(occurrence=bill-A@2026-10-15, closedBy=settled_per_statement, asOf=2026-10-20)
    facts: {"trust":"verified_accepted","owner":"one","uncertain":false,"role":"statement","templateBinding":true,"stampFresh":true,"amount":"qualifying"}
  [after step 2]
    cycle bill-A@2026-10-15: {"closedBy":"settled_per_statement","closedAsOf":"2026-10-20"}
    combined bill-A@2026-10-15: rem=0 settled=true basis=closed owed=0 totals=0 flagged=[] rows=[]
    cycle bill-A@2026-11-15: {"statementDate":"2026-10-20","expected":{"amountCents":10000,"basis":"statement","decisionId":null}}
    combined bill-A@2026-11-15: rem=10000 settled=false basis=expected owed=10000 totals=0 flagged=[] rows=[]
    overlays: dec1.0:0:p-1:failed failedOn 2026-10-25

### C18-10b B order statement then return (extra)
  [initial]
    cycle bill-A@2026-10-15: {}
    combined bill-A@2026-10-15: rem=0 settled=true basis=billtap owed=10000 totals=10000 flagged=[] rows=[billtap:p-1=10000@2026-10-10]
    cycle bill-A@2026-11-15: {}
    combined bill-A@2026-11-15: rem=10000 settled=false basis=billtap owed=10000 totals=0 flagged=[] rows=[]
--- step 1: template statement for Nov dated Oct 20: $100 due, eligible $0.00 past due (read 2026-10-20)
  proposal 0: eventKey=0:statement outcome=statement rule=R7.statement result=applied billId=bill-A occurrence=bill-A@2026-11-15
    owner={"kind":"owner","binding":{"bindingId":"bnd-A1","revision":1},"occurrence":"bill-A@2026-11-15","early":false}
    changes: apply_statement(occurrence=bill-A@2026-11-15, statementDate=2026-10-20, expected={"amountCents":10000,"basis":"statement"}); update_binding(bindingId=bnd-A1, set={"statementSeen":true})
    facts: {"trust":"verified_accepted","owner":"one","uncertain":false,"role":"statement","templateBinding":true,"stampFresh":true,"amount":"qualifying"}
  [after step 1]
    cycle bill-A@2026-10-15: {}
    combined bill-A@2026-10-15: rem=0 settled=true basis=billtap owed=10000 totals=10000 flagged=[] rows=[billtap:p-1=10000@2026-10-10]
    cycle bill-A@2026-11-15: {"statementDate":"2026-10-20","expected":{"amountCents":10000,"basis":"statement","decisionId":null}}
    combined bill-A@2026-11-15: rem=10000 settled=false basis=expected owed=10000 totals=0 flagged=[] rows=[]
--- step 2: returned $100 dated Oct 25 (read 2026-10-25)
  proposal 0: eventKey=0:returned outcome=alert rule=R6.open.alert result=applied billId=bill-A occurrence=bill-A@2026-11-15
    owner={"kind":"owner","binding":{"bindingId":"bnd-A1","revision":1},"occurrence":"bill-A@2026-11-15","early":false}
    changes: 
    effects: payment_failed/high
    facts: {"trust":"verified_accepted","owner":"one","uncertain":false,"role":"returned","link":"none","cycle":"open","coverage":"uncovered","target":"accepted","dateKnown":true,"ended":false}
  [after step 2]
    cycle bill-A@2026-10-15: {}
    combined bill-A@2026-10-15: rem=0 settled=true basis=billtap owed=10000 totals=10000 flagged=[] rows=[billtap:p-1=10000@2026-10-10]
    cycle bill-A@2026-11-15: {"statementDate":"2026-10-20","expected":{"amountCents":10000,"basis":"statement","decisionId":null}}
    combined bill-A@2026-11-15: rem=10000 settled=false basis=expected owed=10000 totals=0 flagged=[] rows=[]

### C18-10b E order return then statement (as specified) [hold present before every step]
  [initial]
    cycle bill-A@2026-10-15: {}
    combined bill-A@2026-10-15: rem=0 settled=true basis=billtap owed=10000 totals=10000 flagged=[] rows=[email:att-1=10000@2026-10-10]
    cycle bill-A@2026-11-15: {}
    combined bill-A@2026-11-15: rem=10000 settled=false basis=billtap owed=10000 totals=0 flagged=[] rows=[]
    attempts: att-1:10000@2026-10-10:reported/accepted
    allocations: al-1:att-1->bill-A@2026-10-15:10000
--- step 1: returned $100 dated Oct 25 (read 2026-10-25)
  proposal 0: eventKey=0:returned outcome=reopen rule=R6.failed.reopen result=applied billId=bill-A occurrence=bill-A@2026-10-15
    owner={"kind":"existing_attempt","attemptId":"att-1"}
    changes: set_attempt_status(attempt={"id":"att-1"}, lifecycle=failed, endedOn=2026-10-25, observationId=obs-1); reverse_allocation(allocationId=al-1, at=2026-10-25T15:00:00.000Z); end_hold(occurrence=bill-A@2026-10-15)
    effects: payment_reopened/high
    facts: {"trust":"verified_accepted","owner":"one","uncertain":false,"role":"returned","link":"one","cycle":"closed","coverage":"uncovered","target":"accepted","dateKnown":true,"ended":false}
  [after step 1]
    cycle bill-A@2026-10-15: {}
    combined bill-A@2026-10-15: rem=10000 settled=false basis=billtap owed=10000 totals=0 flagged=[] rows=[]
    cycle bill-A@2026-11-15: {"holdEndsAt":"2026-11-20T00:00:00.000Z"}
    combined bill-A@2026-11-15: rem=10000 settled=false basis=billtap owed=10000 totals=0 flagged=[] rows=[]
    attempts: att-1:10000@2026-10-10:reported/failed/ended 2026-10-25
    allocations: al-1:att-1->bill-A@2026-10-15:10000 rev 2026-10-25T15:00:00.000Z
--- step 2: template statement for Nov dated Oct 20: $100 due, eligible $0.00 past due (read 2026-10-26)
  proposal 0: eventKey=0:statement outcome=statement rule=R7.statement result=applied billId=bill-A occurrence=bill-A@2026-11-15
    owner={"kind":"owner","binding":{"bindingId":"bnd-A1","revision":1},"occurrence":"bill-A@2026-11-15","early":false}
    changes: apply_statement(occurrence=bill-A@2026-11-15, statementDate=2026-10-20, expected={"amountCents":10000,"basis":"statement"}); update_binding(bindingId=bnd-A1, set={"statementSeen":true}); set_closure(occurrence=bill-A@2026-10-15, closedBy=settled_per_statement, asOf=2026-10-20); end_hold(occurrence=bill-A@2026-10-15)
    facts: {"trust":"verified_accepted","owner":"one","uncertain":false,"role":"statement","templateBinding":true,"stampFresh":true,"amount":"qualifying"}
  [after step 2]
    cycle bill-A@2026-10-15: {"closedBy":"settled_per_statement","closedAsOf":"2026-10-20"}
    combined bill-A@2026-10-15: rem=0 settled=true basis=closed owed=0 totals=0 flagged=[] rows=[]
    cycle bill-A@2026-11-15: {"statementDate":"2026-10-20","expected":{"amountCents":10000,"basis":"statement","decisionId":null},"holdEndsAt":"2026-11-20T00:00:00.000Z"}
    combined bill-A@2026-11-15: rem=10000 settled=false basis=expected owed=10000 totals=0 flagged=[] rows=[]
    attempts: att-1:10000@2026-10-10:reported/failed/ended 2026-10-25
    allocations: al-1:att-1->bill-A@2026-10-15:10000 rev 2026-10-25T15:00:00.000Z

### C18-10b E order return then statement (as specified) [stamp NOT fresh]
  [initial]
    cycle bill-A@2026-10-15: {}
    combined bill-A@2026-10-15: rem=0 settled=true basis=billtap owed=10000 totals=10000 flagged=[] rows=[email:att-1=10000@2026-10-10]
    cycle bill-A@2026-11-15: {}
    combined bill-A@2026-11-15: rem=10000 settled=false basis=billtap owed=10000 totals=0 flagged=[] rows=[]
    attempts: att-1:10000@2026-10-10:reported/accepted
    allocations: al-1:att-1->bill-A@2026-10-15:10000
--- step 1: returned $100 dated Oct 25 (read 2026-10-25)
  proposal 0: eventKey=0:returned outcome=reopen rule=R6.failed.reopen result=applied billId=bill-A occurrence=bill-A@2026-10-15
    owner={"kind":"existing_attempt","attemptId":"att-1"}
    changes: set_attempt_status(attempt={"id":"att-1"}, lifecycle=failed, endedOn=2026-10-25, observationId=obs-1); reverse_allocation(allocationId=al-1, at=2026-10-25T15:00:00.000Z)
    effects: payment_reopened/high
    facts: {"trust":"verified_accepted","owner":"one","uncertain":false,"role":"returned","link":"one","cycle":"closed","coverage":"uncovered","target":"accepted","dateKnown":true,"ended":false}
  [after step 1]
    cycle bill-A@2026-10-15: {}
    combined bill-A@2026-10-15: rem=10000 settled=false basis=billtap owed=10000 totals=0 flagged=[] rows=[]
    cycle bill-A@2026-11-15: {}
    combined bill-A@2026-11-15: rem=10000 settled=false basis=billtap owed=10000 totals=0 flagged=[] rows=[]
    attempts: att-1:10000@2026-10-10:reported/failed/ended 2026-10-25
    allocations: al-1:att-1->bill-A@2026-10-15:10000 rev 2026-10-25T15:00:00.000Z
--- step 2: template statement for Nov dated Oct 20: $100 due, eligible $0.00 past due (read 2026-10-26)
  proposal 0: eventKey=0:statement outcome=statement rule=R7.statement result=applied billId=bill-A occurrence=bill-A@2026-11-15
    owner={"kind":"owner","binding":{"bindingId":"bnd-A1","revision":1},"occurrence":"bill-A@2026-11-15","early":false}
    changes: apply_statement(occurrence=bill-A@2026-11-15, statementDate=2026-10-20); update_binding(bindingId=bnd-A1, set={"statementSeen":true})
    facts: {"trust":"verified_accepted","owner":"one","uncertain":false,"role":"statement","templateBinding":true,"stampFresh":false,"amount":"qualifying"}
  [after step 2]
    cycle bill-A@2026-10-15: {}
    combined bill-A@2026-10-15: rem=10000 settled=false basis=billtap owed=10000 totals=0 flagged=[] rows=[]
    cycle bill-A@2026-11-15: {"statementDate":"2026-10-20"}
    combined bill-A@2026-11-15: rem=10000 settled=false basis=billtap owed=10000 totals=0 flagged=[] rows=[]
    attempts: att-1:10000@2026-10-10:reported/failed/ended 2026-10-25
    allocations: al-1:att-1->bill-A@2026-10-15:10000 rev 2026-10-25T15:00:00.000Z

### C18-10g E order return then statement
  [initial]
    cycle bill-A@2026-11-15: {"statementDate":"2026-10-10","expected":{"amountCents":0,"basis":"statement","decisionId":"d-0"},"closedBy":"nothing_due","closedAsOf":"2026-10-10"}
    combined bill-A@2026-11-15: rem=0 settled=true basis=closed owed=0 totals=10000 flagged=[] rows=[email:att-1=10000@2026-10-20]
    attempts: att-1:10000@2026-10-20:reported/accepted
    allocations: al-1:att-1->bill-A@2026-11-15:10000
--- step 1: returned $100 dated Oct 28 (read 2026-10-28)
  proposal 0: eventKey=0:returned outcome=correct rule=R6.failed.correct result=applied billId=bill-A occurrence=bill-A@2026-11-15
    owner={"kind":"existing_attempt","attemptId":"att-1"}
    changes: set_attempt_status(attempt={"id":"att-1"}, lifecycle=failed, endedOn=2026-10-28, observationId=obs-1); reverse_allocation(allocationId=al-1, at=2026-10-28T15:00:00.000Z)
    effects: payment_corrected/medium
    facts: {"trust":"verified_accepted","owner":"one","uncertain":false,"role":"returned","link":"one","cycle":"closed","coverage":"covered","target":"accepted","dateKnown":true,"ended":false}
  [after step 1]
    cycle bill-A@2026-11-15: {"statementDate":"2026-10-10","expected":{"amountCents":0,"basis":"statement","decisionId":"d-0"},"closedBy":"nothing_due","closedAsOf":"2026-10-10"}
    combined bill-A@2026-11-15: rem=0 settled=true basis=closed owed=0 totals=0 flagged=[] rows=[]
    attempts: att-1:10000@2026-10-20:reported/failed/ended 2026-10-28
    allocations: al-1:att-1->bill-A@2026-11-15:10000 rev 2026-10-28T15:00:00.000Z
--- step 2: $0.00 statement dated Oct 25 (read after the return) (read 2026-10-29)
  proposal 0: eventKey=0:statement outcome=statement rule=R7.statement result=applied billId=bill-A occurrence=bill-A@2026-11-15
    owner={"kind":"owner","binding":{"bindingId":"bnd-A1","revision":1},"occurrence":"bill-A@2026-11-15","early":false}
    changes: apply_statement(occurrence=bill-A@2026-11-15, statementDate=2026-10-25, expected={"amountCents":0,"basis":"statement"}); update_binding(bindingId=bnd-A1, set={"statementSeen":true}); set_closure(occurrence=bill-A@2026-11-15, closedBy=nothing_due, asOf=2026-10-25)
    facts: {"trust":"verified_accepted","owner":"one","uncertain":false,"role":"statement","templateBinding":false,"stampFresh":true,"amount":"qualifying_zero"}
  [after step 2]
    cycle bill-A@2026-11-15: {"statementDate":"2026-10-25","expected":{"amountCents":0,"basis":"statement","decisionId":null},"closedBy":"nothing_due","closedAsOf":"2026-10-25"}
    combined bill-A@2026-11-15: rem=0 settled=true basis=closed owed=0 totals=0 flagged=[] rows=[]
    attempts: att-1:10000@2026-10-20:reported/failed/ended 2026-10-28
    allocations: al-1:att-1->bill-A@2026-11-15:10000 rev 2026-10-28T15:00:00.000Z

### C18-10g E order statement then return
  [initial]
    cycle bill-A@2026-11-15: {"statementDate":"2026-10-10","expected":{"amountCents":0,"basis":"statement","decisionId":"d-0"},"closedBy":"nothing_due","closedAsOf":"2026-10-10"}
    combined bill-A@2026-11-15: rem=0 settled=true basis=closed owed=0 totals=10000 flagged=[] rows=[email:att-1=10000@2026-10-20]
    attempts: att-1:10000@2026-10-20:reported/accepted
    allocations: al-1:att-1->bill-A@2026-11-15:10000
--- step 1: $0.00 statement dated Oct 25 (read 2026-10-25)
  proposal 0: eventKey=0:statement outcome=statement rule=R7.statement result=applied billId=bill-A occurrence=bill-A@2026-11-15
    owner={"kind":"owner","binding":{"bindingId":"bnd-A1","revision":1},"occurrence":"bill-A@2026-11-15","early":false}
    changes: apply_statement(occurrence=bill-A@2026-11-15, statementDate=2026-10-25, expected={"amountCents":0,"basis":"statement"}); update_binding(bindingId=bnd-A1, set={"statementSeen":true}); set_closure(occurrence=bill-A@2026-11-15, closedBy=nothing_due, asOf=2026-10-25)
    facts: {"trust":"verified_accepted","owner":"one","uncertain":false,"role":"statement","templateBinding":false,"stampFresh":true,"amount":"qualifying_zero"}
  [after step 1]
    cycle bill-A@2026-11-15: {"statementDate":"2026-10-25","expected":{"amountCents":0,"basis":"statement","decisionId":null},"closedBy":"nothing_due","closedAsOf":"2026-10-25"}
    combined bill-A@2026-11-15: rem=0 settled=true basis=closed owed=0 totals=10000 flagged=[] rows=[email:att-1=10000@2026-10-20]
    attempts: att-1:10000@2026-10-20:reported/accepted
    allocations: al-1:att-1->bill-A@2026-11-15:10000
--- step 2: returned $100 dated Oct 28 (read 2026-10-28)
  proposal 0: eventKey=0:returned outcome=reopen rule=R6.failed.reopen result=applied billId=bill-A occurrence=bill-A@2026-11-15
    owner={"kind":"existing_attempt","attemptId":"att-1"}
    changes: set_attempt_status(attempt={"id":"att-1"}, lifecycle=failed, endedOn=2026-10-28, observationId=obs-2); reverse_allocation(allocationId=al-1, at=2026-10-28T15:00:00.000Z); clear_closure(occurrence=bill-A@2026-11-15); set_balance_assertion(occurrence=bill-A@2026-11-15, amountCents=0, statementDate=2026-10-25)
    effects: payment_reopened/high
    facts: {"trust":"verified_accepted","owner":"one","uncertain":false,"role":"returned","link":"one","cycle":"closed","coverage":"uncovered","target":"accepted","dateKnown":true,"ended":false}
  [after step 2]
    cycle bill-A@2026-11-15: {"statementDate":"2026-10-25","expected":{"amountCents":0,"basis":"statement","decisionId":null},"balanceAssertion":{"amountCents":0,"statementDate":"2026-10-25","decisionId":null}}
    combined bill-A@2026-11-15: rem=10000 settled=false basis=balance owed=0 totals=0 flagged=[] rows=[]
    attempts: att-1:10000@2026-10-20:reported/failed/ended 2026-10-28
    allocations: al-1:att-1->bill-A@2026-11-15:10000 rev 2026-10-28T15:00:00.000Z

### C18-10g B order return then statement
  [initial]
    cycle bill-A@2026-11-15: {"statementDate":"2026-10-10","expected":{"amountCents":0,"basis":"statement","decisionId":"d-0"},"closedBy":"nothing_due","closedAsOf":"2026-10-10"}
    combined bill-A@2026-11-15: rem=0 settled=true basis=closed owed=0 totals=10000 flagged=[] rows=[billtap:p-1=10000@2026-10-20]
--- step 1: returned $100 dated Oct 28 (read 2026-10-28)
  proposal 0: eventKey=0:returned outcome=correct rule=R6.failed.correct result=applied billId=bill-A occurrence=bill-A@2026-11-15
    owner={"kind":"owner","binding":{"bindingId":"bnd-A1","revision":1},"occurrence":"bill-A@2026-11-15","early":false}
    changes: put_overlay(local=0, billId=bill-A, paymentId=p-1, status=failed, failedOn=2026-10-28, evidenceIds=["obs-1"])
    effects: payment_corrected/medium
    facts: {"trust":"verified_accepted","owner":"one","uncertain":false,"role":"returned","link":"one","cycle":"closed","coverage":"covered","target":"accepted","dateKnown":true,"ended":false}
  [after step 1]
    cycle bill-A@2026-11-15: {"statementDate":"2026-10-10","expected":{"amountCents":0,"basis":"statement","decisionId":"d-0"},"closedBy":"nothing_due","closedAsOf":"2026-10-10"}
    combined bill-A@2026-11-15: rem=0 settled=true basis=closed owed=0 totals=0 flagged=[] rows=[]
    overlays: dec1.0:0:p-1:failed failedOn 2026-10-28
--- step 2: $0.00 statement dated Oct 25 (read after the return) (read 2026-10-29)
  proposal 0: eventKey=0:statement outcome=statement rule=R7.statement result=applied billId=bill-A occurrence=bill-A@2026-11-15
    owner={"kind":"owner","binding":{"bindingId":"bnd-A1","revision":1},"occurrence":"bill-A@2026-11-15","early":false}
    changes: apply_statement(occurrence=bill-A@2026-11-15, statementDate=2026-10-25, expected={"amountCents":0,"basis":"statement"}); update_binding(bindingId=bnd-A1, set={"statementSeen":true}); set_closure(occurrence=bill-A@2026-11-15, closedBy=nothing_due, asOf=2026-10-25)
    facts: {"trust":"verified_accepted","owner":"one","uncertain":false,"role":"statement","templateBinding":false,"stampFresh":true,"amount":"qualifying_zero"}
  [after step 2]
    cycle bill-A@2026-11-15: {"statementDate":"2026-10-25","expected":{"amountCents":0,"basis":"statement","decisionId":null},"closedBy":"nothing_due","closedAsOf":"2026-10-25"}
    combined bill-A@2026-11-15: rem=0 settled=true basis=closed owed=0 totals=0 flagged=[] rows=[]
    overlays: dec1.0:0:p-1:failed failedOn 2026-10-28

### C18-10g B order statement then return
  [initial]
    cycle bill-A@2026-11-15: {"statementDate":"2026-10-10","expected":{"amountCents":0,"basis":"statement","decisionId":"d-0"},"closedBy":"nothing_due","closedAsOf":"2026-10-10"}
    combined bill-A@2026-11-15: rem=0 settled=true basis=closed owed=0 totals=10000 flagged=[] rows=[billtap:p-1=10000@2026-10-20]
--- step 1: $0.00 statement dated Oct 25 (read 2026-10-25)
  proposal 0: eventKey=0:statement outcome=statement rule=R7.statement result=applied billId=bill-A occurrence=bill-A@2026-11-15
    owner={"kind":"owner","binding":{"bindingId":"bnd-A1","revision":1},"occurrence":"bill-A@2026-11-15","early":false}
    changes: apply_statement(occurrence=bill-A@2026-11-15, statementDate=2026-10-25, expected={"amountCents":0,"basis":"statement"}); update_binding(bindingId=bnd-A1, set={"statementSeen":true}); set_closure(occurrence=bill-A@2026-11-15, closedBy=nothing_due, asOf=2026-10-25)
    facts: {"trust":"verified_accepted","owner":"one","uncertain":false,"role":"statement","templateBinding":false,"stampFresh":true,"amount":"qualifying_zero"}
  [after step 1]
    cycle bill-A@2026-11-15: {"statementDate":"2026-10-25","expected":{"amountCents":0,"basis":"statement","decisionId":null},"closedBy":"nothing_due","closedAsOf":"2026-10-25"}
    combined bill-A@2026-11-15: rem=0 settled=true basis=closed owed=0 totals=10000 flagged=[] rows=[billtap:p-1=10000@2026-10-20]
--- step 2: returned $100 dated Oct 28 (read 2026-10-28)
  proposal 0: eventKey=0:returned outcome=reopen rule=R6.failed.reopen result=applied billId=bill-A occurrence=bill-A@2026-11-15
    owner={"kind":"owner","binding":{"bindingId":"bnd-A1","revision":1},"occurrence":"bill-A@2026-11-15","early":false}
    changes: put_overlay(local=0, billId=bill-A, paymentId=p-1, status=failed, failedOn=2026-10-28, evidenceIds=["obs-2"]); clear_closure(occurrence=bill-A@2026-11-15); set_balance_assertion(occurrence=bill-A@2026-11-15, amountCents=0, statementDate=2026-10-25)
    effects: payment_reopened/high
    facts: {"trust":"verified_accepted","owner":"one","uncertain":false,"role":"returned","link":"one","cycle":"closed","coverage":"uncovered","target":"accepted","dateKnown":true,"ended":false}
  [after step 2]
    cycle bill-A@2026-11-15: {"statementDate":"2026-10-25","expected":{"amountCents":0,"basis":"statement","decisionId":null},"balanceAssertion":{"amountCents":0,"statementDate":"2026-10-25","decisionId":null}}
    combined bill-A@2026-11-15: rem=10000 settled=false basis=balance owed=0 totals=0 flagged=[] rows=[]
    overlays: dec2.0:0:p-1:failed failedOn 2026-10-28

### C18-10g E order return then statement [hold present before every step]
  [initial]
    cycle bill-A@2026-11-15: {"statementDate":"2026-10-10","expected":{"amountCents":0,"basis":"statement","decisionId":"d-0"},"closedBy":"nothing_due","closedAsOf":"2026-10-10"}
    combined bill-A@2026-11-15: rem=0 settled=true basis=closed owed=0 totals=10000 flagged=[] rows=[email:att-1=10000@2026-10-20]
    attempts: att-1:10000@2026-10-20:reported/accepted
    allocations: al-1:att-1->bill-A@2026-11-15:10000
--- step 1: returned $100 dated Oct 28 (read 2026-10-28)
  proposal 0: eventKey=0:returned outcome=correct rule=R6.failed.correct result=applied billId=bill-A occurrence=bill-A@2026-11-15
    owner={"kind":"existing_attempt","attemptId":"att-1"}
    changes: set_attempt_status(attempt={"id":"att-1"}, lifecycle=failed, endedOn=2026-10-28, observationId=obs-1); reverse_allocation(allocationId=al-1, at=2026-10-28T15:00:00.000Z); end_hold(occurrence=bill-A@2026-11-15)
    effects: payment_corrected/medium
    facts: {"trust":"verified_accepted","owner":"one","uncertain":false,"role":"returned","link":"one","cycle":"closed","coverage":"covered","target":"accepted","dateKnown":true,"ended":false}
  [after step 1]
    cycle bill-A@2026-11-15: {"statementDate":"2026-10-10","expected":{"amountCents":0,"basis":"statement","decisionId":"d-0"},"closedBy":"nothing_due","closedAsOf":"2026-10-10"}
    combined bill-A@2026-11-15: rem=0 settled=true basis=closed owed=0 totals=0 flagged=[] rows=[]
    attempts: att-1:10000@2026-10-20:reported/failed/ended 2026-10-28
    allocations: al-1:att-1->bill-A@2026-11-15:10000 rev 2026-10-28T15:00:00.000Z
--- step 2: $0.00 statement dated Oct 25 (read after the return) (read 2026-10-29)
  proposal 0: eventKey=0:statement outcome=statement rule=R7.statement result=applied billId=bill-A occurrence=bill-A@2026-11-15
    owner={"kind":"owner","binding":{"bindingId":"bnd-A1","revision":1},"occurrence":"bill-A@2026-11-15","early":false}
    changes: apply_statement(occurrence=bill-A@2026-11-15, statementDate=2026-10-25, expected={"amountCents":0,"basis":"statement"}); update_binding(bindingId=bnd-A1, set={"statementSeen":true}); set_closure(occurrence=bill-A@2026-11-15, closedBy=nothing_due, asOf=2026-10-25); end_hold(occurrence=bill-A@2026-11-15)
    facts: {"trust":"verified_accepted","owner":"one","uncertain":false,"role":"statement","templateBinding":false,"stampFresh":true,"amount":"qualifying_zero"}
  [after step 2]
    cycle bill-A@2026-11-15: {"statementDate":"2026-10-25","expected":{"amountCents":0,"basis":"statement","decisionId":null},"closedBy":"nothing_due","closedAsOf":"2026-10-25"}
    combined bill-A@2026-11-15: rem=0 settled=true basis=closed owed=0 totals=0 flagged=[] rows=[]
    attempts: att-1:10000@2026-10-20:reported/failed/ended 2026-10-28
    allocations: al-1:att-1->bill-A@2026-11-15:10000 rev 2026-10-28T15:00:00.000Z

### C18-10g E order statement then return [hold present before every step]
  [initial]
    cycle bill-A@2026-11-15: {"statementDate":"2026-10-10","expected":{"amountCents":0,"basis":"statement","decisionId":"d-0"},"closedBy":"nothing_due","closedAsOf":"2026-10-10"}
    combined bill-A@2026-11-15: rem=0 settled=true basis=closed owed=0 totals=10000 flagged=[] rows=[email:att-1=10000@2026-10-20]
    attempts: att-1:10000@2026-10-20:reported/accepted
    allocations: al-1:att-1->bill-A@2026-11-15:10000
--- step 1: $0.00 statement dated Oct 25 (read 2026-10-25)
  proposal 0: eventKey=0:statement outcome=statement rule=R7.statement result=applied billId=bill-A occurrence=bill-A@2026-11-15
    owner={"kind":"owner","binding":{"bindingId":"bnd-A1","revision":1},"occurrence":"bill-A@2026-11-15","early":false}
    changes: apply_statement(occurrence=bill-A@2026-11-15, statementDate=2026-10-25, expected={"amountCents":0,"basis":"statement"}); update_binding(bindingId=bnd-A1, set={"statementSeen":true}); set_closure(occurrence=bill-A@2026-11-15, closedBy=nothing_due, asOf=2026-10-25); end_hold(occurrence=bill-A@2026-11-15)
    facts: {"trust":"verified_accepted","owner":"one","uncertain":false,"role":"statement","templateBinding":false,"stampFresh":true,"amount":"qualifying_zero"}
  [after step 1]
    cycle bill-A@2026-11-15: {"statementDate":"2026-10-25","expected":{"amountCents":0,"basis":"statement","decisionId":null},"closedBy":"nothing_due","closedAsOf":"2026-10-25"}
    combined bill-A@2026-11-15: rem=0 settled=true basis=closed owed=0 totals=10000 flagged=[] rows=[email:att-1=10000@2026-10-20]
    attempts: att-1:10000@2026-10-20:reported/accepted
    allocations: al-1:att-1->bill-A@2026-11-15:10000
--- step 2: returned $100 dated Oct 28 (read 2026-10-28)
  proposal 0: eventKey=0:returned outcome=reopen rule=R6.failed.reopen result=applied billId=bill-A occurrence=bill-A@2026-11-15
    owner={"kind":"existing_attempt","attemptId":"att-1"}
    changes: set_attempt_status(attempt={"id":"att-1"}, lifecycle=failed, endedOn=2026-10-28, observationId=obs-2); reverse_allocation(allocationId=al-1, at=2026-10-28T15:00:00.000Z); clear_closure(occurrence=bill-A@2026-11-15); set_balance_assertion(occurrence=bill-A@2026-11-15, amountCents=0, statementDate=2026-10-25); end_hold(occurrence=bill-A@2026-11-15)
    effects: payment_reopened/high
    facts: {"trust":"verified_accepted","owner":"one","uncertain":false,"role":"returned","link":"one","cycle":"closed","coverage":"uncovered","target":"accepted","dateKnown":true,"ended":false}
  [after step 2]
    cycle bill-A@2026-11-15: {"statementDate":"2026-10-25","expected":{"amountCents":0,"basis":"statement","decisionId":null},"balanceAssertion":{"amountCents":0,"statementDate":"2026-10-25","decisionId":null}}
    combined bill-A@2026-11-15: rem=10000 settled=false basis=balance owed=0 totals=0 flagged=[] rows=[]
    attempts: att-1:10000@2026-10-20:reported/failed/ended 2026-10-28
    allocations: al-1:att-1->bill-A@2026-11-15:10000 rev 2026-10-28T15:00:00.000Z

```

### Appendix B.M26

```text
### C18-10c-1 (NOV open $100, no payment, no stored figure; $0.00 statement Oct 28)
  [initial]
    cycle bill-A@2026-11-15: {}
    combined bill-A@2026-11-15: rem=10000 settled=false basis=billtap owed=10000 totals=0 flagged=[] rows=[]
--- step 1: $0.00 statement Oct 28 (read 2026-10-28)
  proposal 0: eventKey=0:statement outcome=statement rule=R7.statement result=applied billId=bill-A occurrence=bill-A@2026-11-15
    owner={"kind":"owner","binding":{"bindingId":"bnd-A1","revision":1},"occurrence":"bill-A@2026-11-15","early":false}
    changes: apply_statement(occurrence=bill-A@2026-11-15, statementDate=2026-10-28, expected={"amountCents":0,"basis":"statement"}); update_binding(bindingId=bnd-A1, set={"statementSeen":true}); set_closure(occurrence=bill-A@2026-11-15, closedBy=nothing_due, asOf=2026-10-28)
    facts: {"trust":"verified_accepted","owner":"one","uncertain":false,"role":"statement","templateBinding":false,"stampFresh":true,"amount":"qualifying_zero"}
  [after step 1]
    cycle bill-A@2026-11-15: {"statementDate":"2026-10-28","expected":{"amountCents":0,"basis":"statement","decisionId":null},"closedBy":"nothing_due","closedAsOf":"2026-10-28"}
    combined bill-A@2026-11-15: rem=0 settled=true basis=closed owed=0 totals=0 flagged=[] rows=[]

### C18-10c-1h (same, hold present before the step)
  [initial]
    cycle bill-A@2026-11-15: {}
    combined bill-A@2026-11-15: rem=10000 settled=false basis=billtap owed=10000 totals=0 flagged=[] rows=[]
--- step 1: $0.00 statement Oct 28 (read 2026-10-28)
  proposal 0: eventKey=0:statement outcome=statement rule=R7.statement result=applied billId=bill-A occurrence=bill-A@2026-11-15
    owner={"kind":"owner","binding":{"bindingId":"bnd-A1","revision":1},"occurrence":"bill-A@2026-11-15","early":false}
    changes: apply_statement(occurrence=bill-A@2026-11-15, statementDate=2026-10-28, expected={"amountCents":0,"basis":"statement"}); update_binding(bindingId=bnd-A1, set={"statementSeen":true}); set_closure(occurrence=bill-A@2026-11-15, closedBy=nothing_due, asOf=2026-10-28); end_hold(occurrence=bill-A@2026-11-15)
    facts: {"trust":"verified_accepted","owner":"one","uncertain":false,"role":"statement","templateBinding":false,"stampFresh":true,"amount":"qualifying_zero"}
  [after step 1]
    cycle bill-A@2026-11-15: {"statementDate":"2026-10-28","expected":{"amountCents":0,"basis":"statement","decisionId":null},"closedBy":"nothing_due","closedAsOf":"2026-10-28"}
    combined bill-A@2026-11-15: rem=0 settled=true basis=closed owed=0 totals=0 flagged=[] rows=[]

### C18-10c-2 (accepted $100 Oct 26, never ended; $0.00 statement Oct 28)
  [initial]
    cycle bill-A@2026-11-15: {}
    combined bill-A@2026-11-15: rem=0 settled=true basis=billtap owed=10000 totals=10000 flagged=[] rows=[email:att-1=10000@2026-10-26]
    attempts: att-1:10000@2026-10-26:reported/accepted
    allocations: al-1:att-1->bill-A@2026-11-15:10000
--- step 1: $0.00 statement Oct 28 (read 2026-10-28)
  proposal 0: eventKey=0:statement outcome=statement rule=R7.statement result=applied billId=bill-A occurrence=bill-A@2026-11-15
    owner={"kind":"owner","binding":{"bindingId":"bnd-A1","revision":1},"occurrence":"bill-A@2026-11-15","early":false}
    changes: apply_statement(occurrence=bill-A@2026-11-15, statementDate=2026-10-28, expected={"amountCents":0,"basis":"statement"}); update_binding(bindingId=bnd-A1, set={"statementSeen":true}); set_closure(occurrence=bill-A@2026-11-15, closedBy=nothing_due, asOf=2026-10-28)
    facts: {"trust":"verified_accepted","owner":"one","uncertain":false,"role":"statement","templateBinding":false,"stampFresh":true,"amount":"qualifying_zero"}
  [after step 1]
    cycle bill-A@2026-11-15: {"statementDate":"2026-10-28","expected":{"amountCents":0,"basis":"statement","decisionId":null},"closedBy":"nothing_due","closedAsOf":"2026-10-28"}
    combined bill-A@2026-11-15: rem=0 settled=true basis=closed owed=0 totals=10000 flagged=[] rows=[email:att-1=10000@2026-10-26]
    attempts: att-1:10000@2026-10-26:reported/accepted
    allocations: al-1:att-1->bill-A@2026-11-15:10000

### C18-10c-3 (BillTap entry $100 Oct 26, never failed; $0.00 statement Oct 28)
  [initial]
    cycle bill-A@2026-11-15: {}
    combined bill-A@2026-11-15: rem=0 settled=true basis=billtap owed=10000 totals=10000 flagged=[] rows=[billtap:p-1=10000@2026-10-26]
--- step 1: $0.00 statement Oct 28 (read 2026-10-28)
  proposal 0: eventKey=0:statement outcome=statement rule=R7.statement result=applied billId=bill-A occurrence=bill-A@2026-11-15
    owner={"kind":"owner","binding":{"bindingId":"bnd-A1","revision":1},"occurrence":"bill-A@2026-11-15","early":false}
    changes: apply_statement(occurrence=bill-A@2026-11-15, statementDate=2026-10-28, expected={"amountCents":0,"basis":"statement"}); update_binding(bindingId=bnd-A1, set={"statementSeen":true}); set_closure(occurrence=bill-A@2026-11-15, closedBy=nothing_due, asOf=2026-10-28)
    facts: {"trust":"verified_accepted","owner":"one","uncertain":false,"role":"statement","templateBinding":false,"stampFresh":true,"amount":"qualifying_zero"}
  [after step 1]
    cycle bill-A@2026-11-15: {"statementDate":"2026-10-28","expected":{"amountCents":0,"basis":"statement","decisionId":null},"closedBy":"nothing_due","closedAsOf":"2026-10-28"}
    combined bill-A@2026-11-15: rem=0 settled=true basis=closed owed=0 totals=10000 flagged=[] rows=[billtap:p-1=10000@2026-10-26]

### C18-10c-4 (accepted $100 Oct 30 (after statement date), never ended; $0.00 statement Oct 28 read Oct 31)
  [initial]
    cycle bill-A@2026-11-15: {}
    combined bill-A@2026-11-15: rem=0 settled=true basis=billtap owed=10000 totals=10000 flagged=[] rows=[email:att-1=10000@2026-10-30]
    attempts: att-1:10000@2026-10-30:reported/accepted
    allocations: al-1:att-1->bill-A@2026-11-15:10000
--- step 1: $0.00 statement Oct 28 (read 2026-10-31)
  proposal 0: eventKey=0:statement outcome=statement rule=R7.statement result=applied billId=bill-A occurrence=bill-A@2026-11-15
    owner={"kind":"owner","binding":{"bindingId":"bnd-A1","revision":1},"occurrence":"bill-A@2026-11-15","early":false}
    changes: apply_statement(occurrence=bill-A@2026-11-15, statementDate=2026-10-28, expected={"amountCents":0,"basis":"statement"}); update_binding(bindingId=bnd-A1, set={"statementSeen":true}); set_closure(occurrence=bill-A@2026-11-15, closedBy=nothing_due, asOf=2026-10-28)
    facts: {"trust":"verified_accepted","owner":"one","uncertain":false,"role":"statement","templateBinding":false,"stampFresh":true,"amount":"qualifying_zero"}
  [after step 1]
    cycle bill-A@2026-11-15: {"statementDate":"2026-10-28","expected":{"amountCents":0,"basis":"statement","decisionId":null},"closedBy":"nothing_due","closedAsOf":"2026-10-28"}
    combined bill-A@2026-11-15: rem=0 settled=true basis=closed owed=0 totals=10000 flagged=[] rows=[email:att-1=10000@2026-10-30]
    attempts: att-1:10000@2026-10-30:reported/accepted
    allocations: al-1:att-1->bill-A@2026-11-15:10000

### C18-10d-1 (BillTap entry p-1 $100 Oct 10 flagged via openRedacted.paymentsToCheck; no stored figures)
  [initial]
    cycle bill-A@2026-11-15: {"openRedacted":{"paymentsToCheck":["p-1"]}}
    combined bill-A@2026-11-15: rem=10000 settled=false basis=billtap owed=10000 totals=0 flagged=[p-1] rows=[]
--- step 1: $0.00 statement Oct 28 (read 2026-10-28)
  proposal 0: eventKey=0:statement outcome=statement rule=R7.statement result=applied billId=bill-A occurrence=bill-A@2026-11-15
    owner={"kind":"owner","binding":{"bindingId":"bnd-A1","revision":1},"occurrence":"bill-A@2026-11-15","early":false}
    changes: apply_statement(occurrence=bill-A@2026-11-15, statementDate=2026-10-28, expected={"amountCents":0,"basis":"statement"}); update_binding(bindingId=bnd-A1, set={"statementSeen":true}); set_closure(occurrence=bill-A@2026-11-15, closedBy=nothing_due, asOf=2026-10-28)
    facts: {"trust":"verified_accepted","owner":"one","uncertain":false,"role":"statement","templateBinding":false,"stampFresh":true,"amount":"qualifying_zero"}
  [after step 1]
    cycle bill-A@2026-11-15: {"statementDate":"2026-10-28","expected":{"amountCents":0,"basis":"statement","decisionId":null},"closedBy":"nothing_due","closedAsOf":"2026-10-28","openRedacted":{"paymentsToCheck":["p-1"]}}
    combined bill-A@2026-11-15: rem=0 settled=true basis=closed owed=0 totals=0 flagged=[p-1] rows=[]

### C18-10d-2 (p-1 flagged; stored expected {0, statement} + statementDate Oct 20 => remaining 0, not settled)
  [initial]
    cycle bill-A@2026-11-15: {"statementDate":"2026-10-20","expected":{"amountCents":0,"basis":"statement","decisionId":"d-0"},"openRedacted":{"paymentsToCheck":["p-1"]}}
    combined bill-A@2026-11-15: rem=0 settled=false basis=expected owed=0 totals=0 flagged=[p-1] rows=[]
--- step 1: $0.00 statement Oct 28 (read 2026-10-28)
  proposal 0: eventKey=0:statement outcome=statement rule=R7.statement result=applied billId=bill-A occurrence=bill-A@2026-11-15
    owner={"kind":"owner","binding":{"bindingId":"bnd-A1","revision":1},"occurrence":"bill-A@2026-11-15","early":false}
    changes: apply_statement(occurrence=bill-A@2026-11-15, statementDate=2026-10-28, expected={"amountCents":0,"basis":"statement"}); update_binding(bindingId=bnd-A1, set={"statementSeen":true}); set_closure(occurrence=bill-A@2026-11-15, closedBy=nothing_due, asOf=2026-10-28)
    facts: {"trust":"verified_accepted","owner":"one","uncertain":false,"role":"statement","templateBinding":false,"stampFresh":true,"amount":"qualifying_zero"}
  [after step 1]
    cycle bill-A@2026-11-15: {"statementDate":"2026-10-28","expected":{"amountCents":0,"basis":"statement","decisionId":null},"closedBy":"nothing_due","closedAsOf":"2026-10-28","openRedacted":{"paymentsToCheck":["p-1"]}}
    combined bill-A@2026-11-15: rem=0 settled=true basis=closed owed=0 totals=0 flagged=[p-1] rows=[]

### C18-10d-3 (p-1 flagged; stored balanceAssertion {0, Oct 20} => remaining 0, not settled)
  [initial]
    cycle bill-A@2026-11-15: {"balanceAssertion":{"amountCents":0,"statementDate":"2026-10-20","decisionId":"d-0"},"openRedacted":{"paymentsToCheck":["p-1"]}}
    combined bill-A@2026-11-15: rem=0 settled=false basis=balance owed=10000 totals=0 flagged=[p-1] rows=[]
--- step 1: $0.00 statement Oct 28 (read 2026-10-28)
  proposal 0: eventKey=0:statement outcome=statement rule=R7.statement result=applied billId=bill-A occurrence=bill-A@2026-11-15
    owner={"kind":"owner","binding":{"bindingId":"bnd-A1","revision":1},"occurrence":"bill-A@2026-11-15","early":false}
    changes: apply_statement(occurrence=bill-A@2026-11-15, statementDate=2026-10-28, expected={"amountCents":0,"basis":"statement"}); update_binding(bindingId=bnd-A1, set={"statementSeen":true}); set_closure(occurrence=bill-A@2026-11-15, closedBy=nothing_due, asOf=2026-10-28)
    facts: {"trust":"verified_accepted","owner":"one","uncertain":false,"role":"statement","templateBinding":false,"stampFresh":true,"amount":"qualifying_zero"}
  [after step 1]
    cycle bill-A@2026-11-15: {"statementDate":"2026-10-28","expected":{"amountCents":0,"basis":"statement","decisionId":null},"closedBy":"nothing_due","closedAsOf":"2026-10-28","balanceAssertion":{"amountCents":0,"statementDate":"2026-10-20","decisionId":"d-0"},"openRedacted":{"paymentsToCheck":["p-1"]}}
    combined bill-A@2026-11-15: rem=0 settled=true basis=closed owed=0 totals=0 flagged=[p-1] rows=[]

### C18-10d-4 (as d-2, then a $100 return dated Nov 2 after the statement)
  [initial]
    cycle bill-A@2026-11-15: {"statementDate":"2026-10-20","expected":{"amountCents":0,"basis":"statement","decisionId":"d-0"},"openRedacted":{"paymentsToCheck":["p-1"]}}
    combined bill-A@2026-11-15: rem=0 settled=false basis=expected owed=0 totals=0 flagged=[p-1] rows=[]
--- step 1: $0.00 statement Oct 28 (read 2026-10-28)
  proposal 0: eventKey=0:statement outcome=statement rule=R7.statement result=applied billId=bill-A occurrence=bill-A@2026-11-15
    owner={"kind":"owner","binding":{"bindingId":"bnd-A1","revision":1},"occurrence":"bill-A@2026-11-15","early":false}
    changes: apply_statement(occurrence=bill-A@2026-11-15, statementDate=2026-10-28, expected={"amountCents":0,"basis":"statement"}); update_binding(bindingId=bnd-A1, set={"statementSeen":true}); set_closure(occurrence=bill-A@2026-11-15, closedBy=nothing_due, asOf=2026-10-28)
    facts: {"trust":"verified_accepted","owner":"one","uncertain":false,"role":"statement","templateBinding":false,"stampFresh":true,"amount":"qualifying_zero"}
  [after step 1]
    cycle bill-A@2026-11-15: {"statementDate":"2026-10-28","expected":{"amountCents":0,"basis":"statement","decisionId":null},"closedBy":"nothing_due","closedAsOf":"2026-10-28","openRedacted":{"paymentsToCheck":["p-1"]}}
    combined bill-A@2026-11-15: rem=0 settled=true basis=closed owed=0 totals=0 flagged=[p-1] rows=[]
--- step 2: returned $100 Nov 2 (read 2026-11-02)
  proposal 0: eventKey=0:returned outcome=reopen rule=R6.failed.reopen result=applied billId=bill-A occurrence=bill-A@2026-11-15
    owner={"kind":"owner","binding":{"bindingId":"bnd-A1","revision":1},"occurrence":"bill-A@2026-11-15","early":false}
    changes: put_overlay(local=0, billId=bill-A, paymentId=p-1, status=failed, failedOn=2026-11-02, evidenceIds=["obs-2"]); clear_closure(occurrence=bill-A@2026-11-15); set_balance_assertion(occurrence=bill-A@2026-11-15, amountCents=0, statementDate=2026-10-28)
    effects: payment_reopened/high
    facts: {"trust":"verified_accepted","owner":"one","uncertain":false,"role":"returned","link":"one","cycle":"closed","coverage":"uncovered","target":"accepted","dateKnown":true,"ended":false}
  [after step 2]
    cycle bill-A@2026-11-15: {"statementDate":"2026-10-28","expected":{"amountCents":0,"basis":"statement","decisionId":null},"balanceAssertion":{"amountCents":0,"statementDate":"2026-10-28","decisionId":null},"openRedacted":{"paymentsToCheck":["p-1"]}}
    combined bill-A@2026-11-15: rem=10000 settled=false basis=balance owed=0 totals=0 flagged=[p-1] rows=[]
    overlays: dec2.0:0:p-1:failed failedOn 2026-11-02

### C18-10e E (undated $0.00 statement: dateMeaning 'due', effectiveDate = due date Nov 15, read after a return)
  [initial]
    cycle bill-A@2026-11-15: {}
    combined bill-A@2026-11-15: rem=10000 settled=false basis=billtap owed=10000 totals=0 flagged=[] rows=[]
--- step 1: receipt $100 Oct 26 (read 2026-10-26)
  proposal 0: eventKey=0:received outcome=auto rule=R9.auto result=applied billId=bill-A occurrence=bill-A@2026-11-15
    owner={"kind":"owner","binding":{"bindingId":"bnd-A1","revision":1},"occurrence":"bill-A@2026-11-15","early":false}
    changes: create_attempt(local=0, billId=bill-A, bindingRevision=1, amountCents=10000, effectiveDate=2026-10-26, source=reported, lifecycle=accepted, evidenceIds=["obs-1"]); allocate(local=1, billId=bill-A, attempt={"local":0}, occurrence=bill-A@2026-11-15, amountCents=10000)
    effects: payment_confirmed/silent
    cards: [{"kind":"payment_row","billIds":["bill-A"],"occurrences":["bill-A@2026-11-15"],"actions":["undo","remove"],"amountCents":10000,"paidOn":"2026-10-26","verified":true,"priority":"low","wording":{"reasonCode":"auto","params":{}},"attempts":[{"local":0}]}]
    facts: {"trust":"verified_accepted","owner":"one","uncertain":false,"role":"received","relation":"new","match":"equal"}
  [after step 1]
    cycle bill-A@2026-11-15: {}
    combined bill-A@2026-11-15: rem=0 settled=true basis=billtap owed=10000 totals=10000 flagged=[] rows=[email:dec1.0:0=10000@2026-10-26]
    attempts: dec1.0:0:10000@2026-10-26:reported/accepted
    allocations: dec1.0:1:dec1.0:0->bill-A@2026-11-15:10000
--- step 2: returned $100 Nov 2 (read 2026-11-02)
  proposal 0: eventKey=0:returned outcome=reopen rule=R6.failed.reopen result=applied billId=bill-A occurrence=bill-A@2026-11-15
    owner={"kind":"existing_attempt","attemptId":"dec1.0:0"}
    changes: set_attempt_status(attempt={"id":"dec1.0:0"}, lifecycle=failed, endedOn=2026-11-02, observationId=obs-2); reverse_allocation(allocationId=dec1.0:1, at=2026-11-02T15:00:00.000Z)
    effects: payment_reopened/high
    facts: {"trust":"verified_accepted","owner":"one","uncertain":false,"role":"returned","link":"one","cycle":"closed","coverage":"uncovered","target":"accepted","dateKnown":true,"ended":false}
  [after step 2]
    cycle bill-A@2026-11-15: {}
    combined bill-A@2026-11-15: rem=10000 settled=false basis=billtap owed=10000 totals=0 flagged=[] rows=[]
    attempts: dec1.0:0:10000@2026-10-26:reported/failed/ended 2026-11-02
    allocations: dec1.0:1:dec1.0:0->bill-A@2026-11-15:10000 rev 2026-11-02T15:00:00.000Z
--- step 3: undated $0.00 statement (due-dated Nov 15) (read 2026-11-03)
  proposal 0: eventKey=0:statement outcome=statement rule=R7.statement result=applied billId=bill-A occurrence=bill-A@2026-11-15
    owner={"kind":"owner","binding":{"bindingId":"bnd-A1","revision":1},"occurrence":"bill-A@2026-11-15","early":false}
    changes: apply_statement(occurrence=bill-A@2026-11-15, expected={"amountCents":0,"basis":"statement"}); update_binding(bindingId=bnd-A1, set={"statementSeen":true}); set_closure(occurrence=bill-A@2026-11-15, closedBy=nothing_due)
    facts: {"trust":"verified_accepted","owner":"one","uncertain":false,"role":"statement","templateBinding":false,"stampFresh":true,"amount":"qualifying_zero"}
  [after step 3]
    cycle bill-A@2026-11-15: {"expected":{"amountCents":0,"basis":"statement","decisionId":null},"closedBy":"nothing_due"}
    combined bill-A@2026-11-15: rem=0 settled=true basis=closed owed=0 totals=0 flagged=[] rows=[]
    attempts: dec1.0:0:10000@2026-10-26:reported/failed/ended 2026-11-02
    allocations: dec1.0:1:dec1.0:0->bill-A@2026-11-15:10000 rev 2026-11-02T15:00:00.000Z

### C18-10e B (undated $0.00 statement: dateMeaning 'due', effectiveDate = due date Nov 15, read after a return)
  [initial]
    cycle bill-A@2026-11-15: {}
    combined bill-A@2026-11-15: rem=0 settled=true basis=billtap owed=10000 totals=10000 flagged=[] rows=[billtap:p-1=10000@2026-10-26]
--- step 1: returned $100 Nov 2 (read 2026-11-02)
  proposal 0: eventKey=0:returned outcome=reopen rule=R6.failed.reopen result=applied billId=bill-A occurrence=bill-A@2026-11-15
    owner={"kind":"owner","binding":{"bindingId":"bnd-A1","revision":1},"occurrence":"bill-A@2026-11-15","early":false}
    changes: put_overlay(local=0, billId=bill-A, paymentId=p-1, status=failed, failedOn=2026-11-02, evidenceIds=["obs-1"])
    effects: payment_reopened/high
    facts: {"trust":"verified_accepted","owner":"one","uncertain":false,"role":"returned","link":"one","cycle":"closed","coverage":"uncovered","target":"accepted","dateKnown":true,"ended":false}
  [after step 1]
    cycle bill-A@2026-11-15: {}
    combined bill-A@2026-11-15: rem=10000 settled=false basis=billtap owed=10000 totals=0 flagged=[] rows=[]
    overlays: dec1.0:0:p-1:failed failedOn 2026-11-02
--- step 2: undated $0.00 statement (due-dated Nov 15) (read 2026-11-03)
  proposal 0: eventKey=0:statement outcome=statement rule=R7.statement result=applied billId=bill-A occurrence=bill-A@2026-11-15
    owner={"kind":"owner","binding":{"bindingId":"bnd-A1","revision":1},"occurrence":"bill-A@2026-11-15","early":false}
    changes: apply_statement(occurrence=bill-A@2026-11-15, expected={"amountCents":0,"basis":"statement"}); update_binding(bindingId=bnd-A1, set={"statementSeen":true}); set_closure(occurrence=bill-A@2026-11-15, closedBy=nothing_due)
    facts: {"trust":"verified_accepted","owner":"one","uncertain":false,"role":"statement","templateBinding":false,"stampFresh":true,"amount":"qualifying_zero"}
  [after step 2]
    cycle bill-A@2026-11-15: {"expected":{"amountCents":0,"basis":"statement","decisionId":null},"closedBy":"nothing_due"}
    combined bill-A@2026-11-15: rem=0 settled=true basis=closed owed=0 totals=0 flagged=[] rows=[]
    overlays: dec1.0:0:p-1:failed failedOn 2026-11-02

### C18-10e-2 E (a dated $100 statement Oct 20 stored first; receipt Oct 26; return Nov 2; undated $0.00 statement)
  [initial]
    cycle bill-A@2026-11-15: {}
    combined bill-A@2026-11-15: rem=10000 settled=false basis=billtap owed=10000 totals=0 flagged=[] rows=[]
--- step 1: statement Oct 20 $100 due (read 2026-10-20)
  proposal 0: eventKey=0:statement outcome=statement rule=R7.statement result=applied billId=bill-A occurrence=bill-A@2026-11-15
    owner={"kind":"owner","binding":{"bindingId":"bnd-A1","revision":1},"occurrence":"bill-A@2026-11-15","early":false}
    changes: apply_statement(occurrence=bill-A@2026-11-15, statementDate=2026-10-20, expected={"amountCents":10000,"basis":"statement"}); update_binding(bindingId=bnd-A1, set={"statementSeen":true})
    facts: {"trust":"verified_accepted","owner":"one","uncertain":false,"role":"statement","templateBinding":false,"stampFresh":true,"amount":"qualifying"}
  [after step 1]
    cycle bill-A@2026-11-15: {"statementDate":"2026-10-20","expected":{"amountCents":10000,"basis":"statement","decisionId":null}}
    combined bill-A@2026-11-15: rem=10000 settled=false basis=expected owed=10000 totals=0 flagged=[] rows=[]
--- step 2: receipt $100 Oct 26 (read 2026-10-26)
  proposal 0: eventKey=0:received outcome=auto rule=R9.auto result=applied billId=bill-A occurrence=bill-A@2026-11-15
    owner={"kind":"owner","binding":{"bindingId":"bnd-A1","revision":1},"occurrence":"bill-A@2026-11-15","early":false}
    changes: create_attempt(local=0, billId=bill-A, bindingRevision=1, amountCents=10000, effectiveDate=2026-10-26, source=reported, lifecycle=accepted, evidenceIds=["obs-2"]); allocate(local=1, billId=bill-A, attempt={"local":0}, occurrence=bill-A@2026-11-15, amountCents=10000)
    effects: payment_confirmed/silent
    cards: [{"kind":"payment_row","billIds":["bill-A"],"occurrences":["bill-A@2026-11-15"],"actions":["undo","remove"],"amountCents":10000,"paidOn":"2026-10-26","verified":true,"priority":"low","wording":{"reasonCode":"auto","params":{}},"attempts":[{"local":0}]}]
    facts: {"trust":"verified_accepted","owner":"one","uncertain":false,"role":"received","relation":"new","match":"equal"}
  [after step 2]
    cycle bill-A@2026-11-15: {"statementDate":"2026-10-20","expected":{"amountCents":10000,"basis":"statement","decisionId":null}}
    combined bill-A@2026-11-15: rem=0 settled=true basis=expected owed=10000 totals=10000 flagged=[] rows=[email:dec2.0:0=10000@2026-10-26]
    attempts: dec2.0:0:10000@2026-10-26:reported/accepted
    allocations: dec2.0:1:dec2.0:0->bill-A@2026-11-15:10000
--- step 3: returned $100 Nov 2 (read 2026-11-02)
  proposal 0: eventKey=0:returned outcome=reopen rule=R6.failed.reopen result=applied billId=bill-A occurrence=bill-A@2026-11-15
    owner={"kind":"existing_attempt","attemptId":"dec2.0:0"}
    changes: set_attempt_status(attempt={"id":"dec2.0:0"}, lifecycle=failed, endedOn=2026-11-02, observationId=obs-3); reverse_allocation(allocationId=dec2.0:1, at=2026-11-02T15:00:00.000Z)
    effects: payment_reopened/high
    facts: {"trust":"verified_accepted","owner":"one","uncertain":false,"role":"returned","link":"one","cycle":"closed","coverage":"uncovered","target":"accepted","dateKnown":true,"ended":false}
  [after step 3]
    cycle bill-A@2026-11-15: {"statementDate":"2026-10-20","expected":{"amountCents":10000,"basis":"statement","decisionId":null}}
    combined bill-A@2026-11-15: rem=10000 settled=false basis=expected owed=10000 totals=0 flagged=[] rows=[]
    attempts: dec2.0:0:10000@2026-10-26:reported/failed/ended 2026-11-02
    allocations: dec2.0:1:dec2.0:0->bill-A@2026-11-15:10000 rev 2026-11-02T15:00:00.000Z
--- step 4: undated $0.00 statement (due-dated Nov 15) (read 2026-11-03)
  proposal 0: eventKey=0:statement outcome=statement rule=R7.statement result=applied billId=bill-A occurrence=bill-A@2026-11-15
    owner={"kind":"owner","binding":{"bindingId":"bnd-A1","revision":1},"occurrence":"bill-A@2026-11-15","early":false}
    changes: 
    facts: {"trust":"verified_accepted","owner":"one","uncertain":false,"role":"statement","templateBinding":false,"stampFresh":true,"amount":"qualifying_zero"}
  [after step 4]
    cycle bill-A@2026-11-15: {"statementDate":"2026-10-20","expected":{"amountCents":10000,"basis":"statement","decisionId":null}}
    combined bill-A@2026-11-15: rem=10000 settled=false basis=expected owed=10000 totals=0 flagged=[] rows=[]
    attempts: dec2.0:0:10000@2026-10-26:reported/failed/ended 2026-11-02
    allocations: dec2.0:1:dec2.0:0->bill-A@2026-11-15:10000 rev 2026-11-02T15:00:00.000Z

### C18-10e-3 E (receipt Oct 26; dated $0.00 statement Oct 28 closes; return Nov 2 reopens; undated $0.00 statement)
  [initial]
    cycle bill-A@2026-11-15: {}
    combined bill-A@2026-11-15: rem=10000 settled=false basis=billtap owed=10000 totals=0 flagged=[] rows=[]
--- step 1: receipt $100 Oct 26 (read 2026-10-26)
  proposal 0: eventKey=0:received outcome=auto rule=R9.auto result=applied billId=bill-A occurrence=bill-A@2026-11-15
    owner={"kind":"owner","binding":{"bindingId":"bnd-A1","revision":1},"occurrence":"bill-A@2026-11-15","early":false}
    changes: create_attempt(local=0, billId=bill-A, bindingRevision=1, amountCents=10000, effectiveDate=2026-10-26, source=reported, lifecycle=accepted, evidenceIds=["obs-1"]); allocate(local=1, billId=bill-A, attempt={"local":0}, occurrence=bill-A@2026-11-15, amountCents=10000)
    effects: payment_confirmed/silent
    cards: [{"kind":"payment_row","billIds":["bill-A"],"occurrences":["bill-A@2026-11-15"],"actions":["undo","remove"],"amountCents":10000,"paidOn":"2026-10-26","verified":true,"priority":"low","wording":{"reasonCode":"auto","params":{}},"attempts":[{"local":0}]}]
    facts: {"trust":"verified_accepted","owner":"one","uncertain":false,"role":"received","relation":"new","match":"equal"}
  [after step 1]
    cycle bill-A@2026-11-15: {}
    combined bill-A@2026-11-15: rem=0 settled=true basis=billtap owed=10000 totals=10000 flagged=[] rows=[email:dec1.0:0=10000@2026-10-26]
    attempts: dec1.0:0:10000@2026-10-26:reported/accepted
    allocations: dec1.0:1:dec1.0:0->bill-A@2026-11-15:10000
--- step 2: $0.00 statement Oct 28 (read 2026-10-28)
  proposal 0: eventKey=0:statement outcome=statement rule=R7.statement result=applied billId=bill-A occurrence=bill-A@2026-11-15
    owner={"kind":"owner","binding":{"bindingId":"bnd-A1","revision":1},"occurrence":"bill-A@2026-11-15","early":false}
    changes: apply_statement(occurrence=bill-A@2026-11-15, statementDate=2026-10-28, expected={"amountCents":0,"basis":"statement"}); update_binding(bindingId=bnd-A1, set={"statementSeen":true}); set_closure(occurrence=bill-A@2026-11-15, closedBy=nothing_due, asOf=2026-10-28)
    facts: {"trust":"verified_accepted","owner":"one","uncertain":false,"role":"statement","templateBinding":false,"stampFresh":true,"amount":"qualifying_zero"}
  [after step 2]
    cycle bill-A@2026-11-15: {"statementDate":"2026-10-28","expected":{"amountCents":0,"basis":"statement","decisionId":null},"closedBy":"nothing_due","closedAsOf":"2026-10-28"}
    combined bill-A@2026-11-15: rem=0 settled=true basis=closed owed=0 totals=10000 flagged=[] rows=[email:dec1.0:0=10000@2026-10-26]
    attempts: dec1.0:0:10000@2026-10-26:reported/accepted
    allocations: dec1.0:1:dec1.0:0->bill-A@2026-11-15:10000
--- step 3: returned $100 Nov 2 (read 2026-11-02)
  proposal 0: eventKey=0:returned outcome=reopen rule=R6.failed.reopen result=applied billId=bill-A occurrence=bill-A@2026-11-15
    owner={"kind":"existing_attempt","attemptId":"dec1.0:0"}
    changes: set_attempt_status(attempt={"id":"dec1.0:0"}, lifecycle=failed, endedOn=2026-11-02, observationId=obs-3); reverse_allocation(allocationId=dec1.0:1, at=2026-11-02T15:00:00.000Z); clear_closure(occurrence=bill-A@2026-11-15); set_balance_assertion(occurrence=bill-A@2026-11-15, amountCents=0, statementDate=2026-10-28)
    effects: payment_reopened/high
    facts: {"trust":"verified_accepted","owner":"one","uncertain":false,"role":"returned","link":"one","cycle":"closed","coverage":"uncovered","target":"accepted","dateKnown":true,"ended":false}
  [after step 3]
    cycle bill-A@2026-11-15: {"statementDate":"2026-10-28","expected":{"amountCents":0,"basis":"statement","decisionId":null},"balanceAssertion":{"amountCents":0,"statementDate":"2026-10-28","decisionId":null}}
    combined bill-A@2026-11-15: rem=10000 settled=false basis=balance owed=0 totals=0 flagged=[] rows=[]
    attempts: dec1.0:0:10000@2026-10-26:reported/failed/ended 2026-11-02
    allocations: dec1.0:1:dec1.0:0->bill-A@2026-11-15:10000 rev 2026-11-02T15:00:00.000Z
--- step 4: undated $0.00 statement (due-dated Nov 15) (read 2026-11-03)
  proposal 0: eventKey=0:statement outcome=statement rule=R7.statement result=applied billId=bill-A occurrence=bill-A@2026-11-15
    owner={"kind":"owner","binding":{"bindingId":"bnd-A1","revision":1},"occurrence":"bill-A@2026-11-15","early":false}
    changes: 
    facts: {"trust":"verified_accepted","owner":"one","uncertain":false,"role":"statement","templateBinding":false,"stampFresh":true,"amount":"qualifying_zero"}
  [after step 4]
    cycle bill-A@2026-11-15: {"statementDate":"2026-10-28","expected":{"amountCents":0,"basis":"statement","decisionId":null},"balanceAssertion":{"amountCents":0,"statementDate":"2026-10-28","decisionId":null}}
    combined bill-A@2026-11-15: rem=10000 settled=false basis=balance owed=0 totals=0 flagged=[] rows=[]
    attempts: dec1.0:0:10000@2026-10-26:reported/failed/ended 2026-11-02
    allocations: dec1.0:1:dec1.0:0->bill-A@2026-11-15:10000 rev 2026-11-02T15:00:00.000Z

### C18-10e-4 E (reverse: receipt Oct 26; undated $0.00 statement; return Nov 2 read after)
  [initial]
    cycle bill-A@2026-11-15: {}
    combined bill-A@2026-11-15: rem=10000 settled=false basis=billtap owed=10000 totals=0 flagged=[] rows=[]
--- step 1: receipt $100 Oct 26 (read 2026-10-26)
  proposal 0: eventKey=0:received outcome=auto rule=R9.auto result=applied billId=bill-A occurrence=bill-A@2026-11-15
    owner={"kind":"owner","binding":{"bindingId":"bnd-A1","revision":1},"occurrence":"bill-A@2026-11-15","early":false}
    changes: create_attempt(local=0, billId=bill-A, bindingRevision=1, amountCents=10000, effectiveDate=2026-10-26, source=reported, lifecycle=accepted, evidenceIds=["obs-1"]); allocate(local=1, billId=bill-A, attempt={"local":0}, occurrence=bill-A@2026-11-15, amountCents=10000)
    effects: payment_confirmed/silent
    cards: [{"kind":"payment_row","billIds":["bill-A"],"occurrences":["bill-A@2026-11-15"],"actions":["undo","remove"],"amountCents":10000,"paidOn":"2026-10-26","verified":true,"priority":"low","wording":{"reasonCode":"auto","params":{}},"attempts":[{"local":0}]}]
    facts: {"trust":"verified_accepted","owner":"one","uncertain":false,"role":"received","relation":"new","match":"equal"}
  [after step 1]
    cycle bill-A@2026-11-15: {}
    combined bill-A@2026-11-15: rem=0 settled=true basis=billtap owed=10000 totals=10000 flagged=[] rows=[email:dec1.0:0=10000@2026-10-26]
    attempts: dec1.0:0:10000@2026-10-26:reported/accepted
    allocations: dec1.0:1:dec1.0:0->bill-A@2026-11-15:10000
--- step 2: undated $0.00 statement (due-dated Nov 15) (read 2026-10-27)
  proposal 0: eventKey=0:statement outcome=statement rule=R7.statement result=applied billId=bill-A occurrence=bill-A@2026-11-15
    owner={"kind":"owner","binding":{"bindingId":"bnd-A1","revision":1},"occurrence":"bill-A@2026-11-15","early":false}
    changes: apply_statement(occurrence=bill-A@2026-11-15, expected={"amountCents":0,"basis":"statement"}); update_binding(bindingId=bnd-A1, set={"statementSeen":true}); set_closure(occurrence=bill-A@2026-11-15, closedBy=nothing_due)
    facts: {"trust":"verified_accepted","owner":"one","uncertain":false,"role":"statement","templateBinding":false,"stampFresh":true,"amount":"qualifying_zero"}
  [after step 2]
    cycle bill-A@2026-11-15: {"expected":{"amountCents":0,"basis":"statement","decisionId":null},"closedBy":"nothing_due"}
    combined bill-A@2026-11-15: rem=0 settled=true basis=closed owed=0 totals=10000 flagged=[] rows=[email:dec1.0:0=10000@2026-10-26]
    attempts: dec1.0:0:10000@2026-10-26:reported/accepted
    allocations: dec1.0:1:dec1.0:0->bill-A@2026-11-15:10000
--- step 3: returned $100 Nov 2 (read 2026-11-02)
  proposal 0: eventKey=0:returned outcome=reconcile rule=R6.date_unknown result=asked billId=bill-A occurrence=bill-A@2026-11-15
    owner={"kind":"existing_attempt","attemptId":"dec1.0:0"}
    changes: 
    effects: payment_needs_review/medium
    cards: [{"kind":"which_payment_failed","billIds":["bill-A"],"occurrences":["bill-A@2026-11-15"],"actions":["didnt_go_through","reject"],"amountCents":10000,"paidOn":"2026-11-02","verified":true,"priority":"medium","wording":{"reasonCode":"date_unknown","params":{}},"attempts":[{"id":"dec1.0:0"}]}]
    facts: {"trust":"verified_accepted","owner":"one","uncertain":false,"role":"returned","link":"one","cycle":"closed","coverage":"covered","target":"accepted","dateKnown":false,"ended":false}
  [after step 3]
    cycle bill-A@2026-11-15: {"expected":{"amountCents":0,"basis":"statement","decisionId":null},"closedBy":"nothing_due"}
    combined bill-A@2026-11-15: rem=0 settled=true basis=closed owed=0 totals=10000 flagged=[] rows=[email:dec1.0:0=10000@2026-10-26]
    attempts: dec1.0:0:10000@2026-10-26:reported/accepted
    allocations: dec1.0:1:dec1.0:0->bill-A@2026-11-15:10000

### C18-10f E order sent-dated return then dated $0.00 statement; return sent 2026-11-02
  [initial]
    cycle bill-A@2026-11-15: {}
    combined bill-A@2026-11-15: rem=0 settled=true basis=billtap owed=10000 totals=10000 flagged=[] rows=[email:att-1=10000@2026-10-26]
    attempts: att-1:10000@2026-10-26:reported/accepted
    allocations: al-1:att-1->bill-A@2026-11-15:10000
--- step 1: returned $100, dated only by sent time 2026-11-02 (read 2026-11-02, sentAt 2026-11-02T14:00:00.000Z)
  proposal 0: eventKey=0:returned outcome=reopen rule=R6.failed.reopen result=applied billId=bill-A occurrence=bill-A@2026-11-15
    owner={"kind":"existing_attempt","attemptId":"att-1"}
    changes: set_attempt_status(attempt={"id":"att-1"}, lifecycle=failed, endedOn=2026-11-02, observationId=obs-1); reverse_allocation(allocationId=al-1, at=2026-11-02T15:00:00.000Z)
    effects: payment_reopened/high
    facts: {"trust":"verified_accepted","owner":"one","uncertain":false,"role":"returned","link":"one","cycle":"closed","coverage":"uncovered","target":"accepted","dateKnown":true,"ended":false}
  [after step 1]
    cycle bill-A@2026-11-15: {}
    combined bill-A@2026-11-15: rem=10000 settled=false basis=billtap owed=10000 totals=0 flagged=[] rows=[]
    attempts: att-1:10000@2026-10-26:reported/failed/ended 2026-11-02
    allocations: al-1:att-1->bill-A@2026-11-15:10000 rev 2026-11-02T15:00:00.000Z
--- step 2: $0.00 statement Oct 28 (read 2026-11-03)
  proposal 0: eventKey=0:statement outcome=statement rule=R7.statement result=applied billId=bill-A occurrence=bill-A@2026-11-15
    owner={"kind":"owner","binding":{"bindingId":"bnd-A1","revision":1},"occurrence":"bill-A@2026-11-15","early":false}
    changes: apply_statement(occurrence=bill-A@2026-11-15, statementDate=2026-10-28, expected={"amountCents":0,"basis":"statement"}); update_binding(bindingId=bnd-A1, set={"statementSeen":true}); set_closure(occurrence=bill-A@2026-11-15, closedBy=nothing_due, asOf=2026-10-28)
    facts: {"trust":"verified_accepted","owner":"one","uncertain":false,"role":"statement","templateBinding":false,"stampFresh":true,"amount":"qualifying_zero"}
  [after step 2]
    cycle bill-A@2026-11-15: {"statementDate":"2026-10-28","expected":{"amountCents":0,"basis":"statement","decisionId":null},"closedBy":"nothing_due","closedAsOf":"2026-10-28"}
    combined bill-A@2026-11-15: rem=0 settled=true basis=closed owed=0 totals=0 flagged=[] rows=[]
    attempts: att-1:10000@2026-10-26:reported/failed/ended 2026-11-02
    allocations: al-1:att-1->bill-A@2026-11-15:10000 rev 2026-11-02T15:00:00.000Z

### C18-10f E order dated $0.00 statement then sent-dated return; return sent 2026-11-02
  [initial]
    cycle bill-A@2026-11-15: {}
    combined bill-A@2026-11-15: rem=0 settled=true basis=billtap owed=10000 totals=10000 flagged=[] rows=[email:att-1=10000@2026-10-26]
    attempts: att-1:10000@2026-10-26:reported/accepted
    allocations: al-1:att-1->bill-A@2026-11-15:10000
--- step 1: $0.00 statement Oct 28 (read 2026-10-28)
  proposal 0: eventKey=0:statement outcome=statement rule=R7.statement result=applied billId=bill-A occurrence=bill-A@2026-11-15
    owner={"kind":"owner","binding":{"bindingId":"bnd-A1","revision":1},"occurrence":"bill-A@2026-11-15","early":false}
    changes: apply_statement(occurrence=bill-A@2026-11-15, statementDate=2026-10-28, expected={"amountCents":0,"basis":"statement"}); update_binding(bindingId=bnd-A1, set={"statementSeen":true}); set_closure(occurrence=bill-A@2026-11-15, closedBy=nothing_due, asOf=2026-10-28)
    facts: {"trust":"verified_accepted","owner":"one","uncertain":false,"role":"statement","templateBinding":false,"stampFresh":true,"amount":"qualifying_zero"}
  [after step 1]
    cycle bill-A@2026-11-15: {"statementDate":"2026-10-28","expected":{"amountCents":0,"basis":"statement","decisionId":null},"closedBy":"nothing_due","closedAsOf":"2026-10-28"}
    combined bill-A@2026-11-15: rem=0 settled=true basis=closed owed=0 totals=10000 flagged=[] rows=[email:att-1=10000@2026-10-26]
    attempts: att-1:10000@2026-10-26:reported/accepted
    allocations: al-1:att-1->bill-A@2026-11-15:10000
--- step 2: returned $100, dated only by sent time 2026-11-02 (read 2026-11-02, sentAt 2026-11-02T14:00:00.000Z)
  proposal 0: eventKey=0:returned outcome=reconcile rule=R6.date_unknown result=asked billId=bill-A occurrence=bill-A@2026-11-15
    owner={"kind":"existing_attempt","attemptId":"att-1"}
    changes: 
    effects: payment_needs_review/medium
    cards: [{"kind":"which_payment_failed","billIds":["bill-A"],"occurrences":["bill-A@2026-11-15"],"actions":["didnt_go_through","reject"],"amountCents":10000,"paidOn":"2026-11-02","verified":true,"priority":"medium","wording":{"reasonCode":"date_unknown","params":{}},"attempts":[{"id":"att-1"}]}]
    facts: {"trust":"verified_accepted","owner":"one","uncertain":false,"role":"returned","link":"one","cycle":"closed","coverage":"uncovered","target":"accepted","dateKnown":false,"ended":false}
  [after step 2]
    cycle bill-A@2026-11-15: {"statementDate":"2026-10-28","expected":{"amountCents":0,"basis":"statement","decisionId":null},"closedBy":"nothing_due","closedAsOf":"2026-10-28"}
    combined bill-A@2026-11-15: rem=0 settled=true basis=closed owed=0 totals=10000 flagged=[] rows=[email:att-1=10000@2026-10-26]
    attempts: att-1:10000@2026-10-26:reported/accepted
    allocations: al-1:att-1->bill-A@2026-11-15:10000

### C18-10f B order sent-dated return then dated $0.00 statement; return sent 2026-11-02
  [initial]
    cycle bill-A@2026-11-15: {}
    combined bill-A@2026-11-15: rem=0 settled=true basis=billtap owed=10000 totals=10000 flagged=[] rows=[billtap:p-1=10000@2026-10-26]
--- step 1: returned $100, dated only by sent time 2026-11-02 (read 2026-11-02, sentAt 2026-11-02T14:00:00.000Z)
  proposal 0: eventKey=0:returned outcome=reopen rule=R6.failed.reopen result=applied billId=bill-A occurrence=bill-A@2026-11-15
    owner={"kind":"owner","binding":{"bindingId":"bnd-A1","revision":1},"occurrence":"bill-A@2026-11-15","early":false}
    changes: put_overlay(local=0, billId=bill-A, paymentId=p-1, status=failed, failedOn=2026-11-02, evidenceIds=["obs-1"])
    effects: payment_reopened/high
    facts: {"trust":"verified_accepted","owner":"one","uncertain":false,"role":"returned","link":"one","cycle":"closed","coverage":"uncovered","target":"accepted","dateKnown":true,"ended":false}
  [after step 1]
    cycle bill-A@2026-11-15: {}
    combined bill-A@2026-11-15: rem=10000 settled=false basis=billtap owed=10000 totals=0 flagged=[] rows=[]
    overlays: dec1.0:0:p-1:failed failedOn 2026-11-02
--- step 2: $0.00 statement Oct 28 (read 2026-11-03)
  proposal 0: eventKey=0:statement outcome=statement rule=R7.statement result=applied billId=bill-A occurrence=bill-A@2026-11-15
    owner={"kind":"owner","binding":{"bindingId":"bnd-A1","revision":1},"occurrence":"bill-A@2026-11-15","early":false}
    changes: apply_statement(occurrence=bill-A@2026-11-15, statementDate=2026-10-28, expected={"amountCents":0,"basis":"statement"}); update_binding(bindingId=bnd-A1, set={"statementSeen":true}); set_closure(occurrence=bill-A@2026-11-15, closedBy=nothing_due, asOf=2026-10-28)
    facts: {"trust":"verified_accepted","owner":"one","uncertain":false,"role":"statement","templateBinding":false,"stampFresh":true,"amount":"qualifying_zero"}
  [after step 2]
    cycle bill-A@2026-11-15: {"statementDate":"2026-10-28","expected":{"amountCents":0,"basis":"statement","decisionId":null},"closedBy":"nothing_due","closedAsOf":"2026-10-28"}
    combined bill-A@2026-11-15: rem=0 settled=true basis=closed owed=0 totals=0 flagged=[] rows=[]
    overlays: dec1.0:0:p-1:failed failedOn 2026-11-02

### C18-10f B order dated $0.00 statement then sent-dated return; return sent 2026-11-02
  [initial]
    cycle bill-A@2026-11-15: {}
    combined bill-A@2026-11-15: rem=0 settled=true basis=billtap owed=10000 totals=10000 flagged=[] rows=[billtap:p-1=10000@2026-10-26]
--- step 1: $0.00 statement Oct 28 (read 2026-10-28)
  proposal 0: eventKey=0:statement outcome=statement rule=R7.statement result=applied billId=bill-A occurrence=bill-A@2026-11-15
    owner={"kind":"owner","binding":{"bindingId":"bnd-A1","revision":1},"occurrence":"bill-A@2026-11-15","early":false}
    changes: apply_statement(occurrence=bill-A@2026-11-15, statementDate=2026-10-28, expected={"amountCents":0,"basis":"statement"}); update_binding(bindingId=bnd-A1, set={"statementSeen":true}); set_closure(occurrence=bill-A@2026-11-15, closedBy=nothing_due, asOf=2026-10-28)
    facts: {"trust":"verified_accepted","owner":"one","uncertain":false,"role":"statement","templateBinding":false,"stampFresh":true,"amount":"qualifying_zero"}
  [after step 1]
    cycle bill-A@2026-11-15: {"statementDate":"2026-10-28","expected":{"amountCents":0,"basis":"statement","decisionId":null},"closedBy":"nothing_due","closedAsOf":"2026-10-28"}
    combined bill-A@2026-11-15: rem=0 settled=true basis=closed owed=0 totals=10000 flagged=[] rows=[billtap:p-1=10000@2026-10-26]
--- step 2: returned $100, dated only by sent time 2026-11-02 (read 2026-11-02, sentAt 2026-11-02T14:00:00.000Z)
  proposal 0: eventKey=0:returned outcome=reconcile rule=R6.date_unknown result=asked billId=bill-A occurrence=bill-A@2026-11-15
    owner={"kind":"owner","binding":{"bindingId":"bnd-A1","revision":1},"occurrence":"bill-A@2026-11-15","early":false}
    changes: 
    effects: payment_needs_review/medium
    cards: [{"kind":"which_payment_failed","billIds":["bill-A"],"occurrences":["bill-A@2026-11-15"],"actions":["didnt_go_through","reject"],"amountCents":10000,"paidOn":"2026-11-02","verified":true,"priority":"medium","wording":{"reasonCode":"date_unknown","params":{}},"attempts":[],"payments":["p-1"]}]
    facts: {"trust":"verified_accepted","owner":"one","uncertain":false,"role":"returned","link":"one","cycle":"closed","coverage":"uncovered","target":"accepted","dateKnown":false,"ended":false}
  [after step 2]
    cycle bill-A@2026-11-15: {"statementDate":"2026-10-28","expected":{"amountCents":0,"basis":"statement","decisionId":null},"closedBy":"nothing_due","closedAsOf":"2026-10-28"}
    combined bill-A@2026-11-15: rem=0 settled=true basis=closed owed=0 totals=10000 flagged=[] rows=[billtap:p-1=10000@2026-10-26]

### C18-10f E order dated $0.00 statement then sent-dated return; return sent 2026-10-27
  [initial]
    cycle bill-A@2026-11-15: {}
    combined bill-A@2026-11-15: rem=0 settled=true basis=billtap owed=10000 totals=10000 flagged=[] rows=[email:att-1=10000@2026-10-26]
    attempts: att-1:10000@2026-10-26:reported/accepted
    allocations: al-1:att-1->bill-A@2026-11-15:10000
--- step 1: $0.00 statement Oct 28 (read 2026-10-28)
  proposal 0: eventKey=0:statement outcome=statement rule=R7.statement result=applied billId=bill-A occurrence=bill-A@2026-11-15
    owner={"kind":"owner","binding":{"bindingId":"bnd-A1","revision":1},"occurrence":"bill-A@2026-11-15","early":false}
    changes: apply_statement(occurrence=bill-A@2026-11-15, statementDate=2026-10-28, expected={"amountCents":0,"basis":"statement"}); update_binding(bindingId=bnd-A1, set={"statementSeen":true}); set_closure(occurrence=bill-A@2026-11-15, closedBy=nothing_due, asOf=2026-10-28)
    facts: {"trust":"verified_accepted","owner":"one","uncertain":false,"role":"statement","templateBinding":false,"stampFresh":true,"amount":"qualifying_zero"}
  [after step 1]
    cycle bill-A@2026-11-15: {"statementDate":"2026-10-28","expected":{"amountCents":0,"basis":"statement","decisionId":null},"closedBy":"nothing_due","closedAsOf":"2026-10-28"}
    combined bill-A@2026-11-15: rem=0 settled=true basis=closed owed=0 totals=10000 flagged=[] rows=[email:att-1=10000@2026-10-26]
    attempts: att-1:10000@2026-10-26:reported/accepted
    allocations: al-1:att-1->bill-A@2026-11-15:10000
--- step 2: returned $100, dated only by sent time 2026-10-27 (read 2026-10-27, sentAt 2026-10-27T14:00:00.000Z)
  proposal 0: eventKey=0:returned outcome=correct rule=R6.failed.correct result=applied billId=bill-A occurrence=bill-A@2026-11-15
    owner={"kind":"existing_attempt","attemptId":"att-1"}
    changes: set_attempt_status(attempt={"id":"att-1"}, lifecycle=failed, endedOn=2026-10-27, observationId=obs-2); reverse_allocation(allocationId=al-1, at=2026-10-27T15:00:00.000Z)
    effects: payment_corrected/medium
    facts: {"trust":"verified_accepted","owner":"one","uncertain":false,"role":"returned","link":"one","cycle":"closed","coverage":"covered","target":"accepted","dateKnown":true,"ended":false}
  [after step 2]
    cycle bill-A@2026-11-15: {"statementDate":"2026-10-28","expected":{"amountCents":0,"basis":"statement","decisionId":null},"closedBy":"nothing_due","closedAsOf":"2026-10-28"}
    combined bill-A@2026-11-15: rem=0 settled=true basis=closed owed=0 totals=0 flagged=[] rows=[]
    attempts: att-1:10000@2026-10-26:reported/failed/ended 2026-10-27
    allocations: al-1:att-1->bill-A@2026-11-15:10000 rev 2026-10-27T15:00:00.000Z

### C18-10f E order dated $0.00 statement then sent-dated return; return sent 2026-10-28
  [initial]
    cycle bill-A@2026-11-15: {}
    combined bill-A@2026-11-15: rem=0 settled=true basis=billtap owed=10000 totals=10000 flagged=[] rows=[email:att-1=10000@2026-10-26]
    attempts: att-1:10000@2026-10-26:reported/accepted
    allocations: al-1:att-1->bill-A@2026-11-15:10000
--- step 1: $0.00 statement Oct 28 (read 2026-10-28)
  proposal 0: eventKey=0:statement outcome=statement rule=R7.statement result=applied billId=bill-A occurrence=bill-A@2026-11-15
    owner={"kind":"owner","binding":{"bindingId":"bnd-A1","revision":1},"occurrence":"bill-A@2026-11-15","early":false}
    changes: apply_statement(occurrence=bill-A@2026-11-15, statementDate=2026-10-28, expected={"amountCents":0,"basis":"statement"}); update_binding(bindingId=bnd-A1, set={"statementSeen":true}); set_closure(occurrence=bill-A@2026-11-15, closedBy=nothing_due, asOf=2026-10-28)
    facts: {"trust":"verified_accepted","owner":"one","uncertain":false,"role":"statement","templateBinding":false,"stampFresh":true,"amount":"qualifying_zero"}
  [after step 1]
    cycle bill-A@2026-11-15: {"statementDate":"2026-10-28","expected":{"amountCents":0,"basis":"statement","decisionId":null},"closedBy":"nothing_due","closedAsOf":"2026-10-28"}
    combined bill-A@2026-11-15: rem=0 settled=true basis=closed owed=0 totals=10000 flagged=[] rows=[email:att-1=10000@2026-10-26]
    attempts: att-1:10000@2026-10-26:reported/accepted
    allocations: al-1:att-1->bill-A@2026-11-15:10000
--- step 2: returned $100, dated only by sent time 2026-10-28 (read 2026-10-28, sentAt 2026-10-28T14:00:00.000Z)
  proposal 0: eventKey=0:returned outcome=correct rule=R6.failed.correct result=applied billId=bill-A occurrence=bill-A@2026-11-15
    owner={"kind":"existing_attempt","attemptId":"att-1"}
    changes: set_attempt_status(attempt={"id":"att-1"}, lifecycle=failed, endedOn=2026-10-28, observationId=obs-2); reverse_allocation(allocationId=al-1, at=2026-10-28T15:00:00.000Z)
    effects: payment_corrected/medium
    facts: {"trust":"verified_accepted","owner":"one","uncertain":false,"role":"returned","link":"one","cycle":"closed","coverage":"covered","target":"accepted","dateKnown":true,"ended":false}
  [after step 2]
    cycle bill-A@2026-11-15: {"statementDate":"2026-10-28","expected":{"amountCents":0,"basis":"statement","decisionId":null},"closedBy":"nothing_due","closedAsOf":"2026-10-28"}
    combined bill-A@2026-11-15: rem=0 settled=true basis=closed owed=0 totals=0 flagged=[] rows=[]
    attempts: att-1:10000@2026-10-26:reported/failed/ended 2026-10-28
    allocations: al-1:att-1->bill-A@2026-11-15:10000 rev 2026-10-28T15:00:00.000Z

```

## Appendix C. Probe sources (disposable copy, `/tmp/probe/src/engine/__tests__/zp/`)

### harness.ts

```ts
// Probe harness (disposable copy only). Not part of the source under study.
import * as fs from 'fs';
import { applyChanges } from '../../state';
import { combinedOf } from '../../combine';
import { decide } from '../../decide';
import type { CycleState } from '../../../records/records';
import type { DecideInput, DecisionProposal, EngineEvent, EngineState } from '../../types';
import type { HostBill } from '../../../ports/host';
import { at, verified, unsigned } from '../fixturesA';

export { at, verified, unsigned };

export function deepFreeze<T>(o: T): T {
  if (o !== null && typeof o === 'object' && !Object.isFrozen(o)) {
    Object.freeze(o);
    for (const v of Object.values(o as Record<string, unknown>)) deepFreeze(v);
  }
  return o;
}

export interface Sim {
  name: string;
  state: EngineState;
  keys: string[];                 // cycles whose combined view is reported
  out: string[];
  step: number;
  tpl: boolean;                   // freshness fresh
  holdEveryStep: string | null;   // inject holdEndsAt before every step
}

const J = (x: unknown): string => JSON.stringify(x);

export function cyc(state: EngineState, key: string): Record<string, unknown> {
  const cs = state.cycles.find((c) => c.occurrence === key) as CycleState | undefined;
  if (cs === undefined) return { cycleState: 'absent' };
  const o: Record<string, unknown> = {};
  for (const f of ['statementDate', 'expected', 'minimumDue', 'settledAmount', 'closedBy', 'closedAsOf', 'balanceAssertion', 'holdEndsAt', 'backupReminderAt', 'displacedAt', 'openRedacted'] as const) {
    if (cs[f] !== undefined) o[f] = cs[f];
  }
  return o;
}

export function cv(state: EngineState, key: string): string {
  const c = combinedOf(key, state);
  if (c === undefined) return `${key}: no occurrence`;
  const rows = c.countedPayments.map((p) => `${p.side}:${p.id}=${p.amountCents}@${p.paidOn}`).join(',');
  return `rem=${c.remainingCents} settled=${c.settled} basis=${c.basis} owed=${c.owedCents} totals=${c.totalsCents} flagged=[${c.flaggedPayments.join(',')}] rows=[${rows}]`;
}

function attemptsLine(state: EngineState): string {
  return state.attempts.map((a) => `${a.id}:${a.amountCents}@${a.effectiveDate}:${a.source}/${a.lifecycle}${a.endedOn ? '/ended ' + a.endedOn : ''}`).join(' | ');
}
function allocLine(state: EngineState): string {
  return state.allocations.map((a) => `${a.id}:${a.attemptId}->${a.occurrence}:${a.amountCents}${a.reversedAt ? ' rev ' + a.reversedAt : ''}`).join(' | ');
}
function overlayLine(state: EngineState): string {
  return state.overlays.map((o) => `${o.id}:${o.paymentId}:${o.status}${o.failedOn ? ' failedOn ' + o.failedOn : ''}`).join(' | ');
}

export function snapshot(sim: Sim, label: string): void {
  sim.out.push(`  [${label}]`);
  for (const k of sim.keys) {
    sim.out.push(`    cycle ${k}: ${J(cyc(sim.state, k))}`);
    sim.out.push(`    combined ${k}: ${cv(sim.state, k)}`);
  }
  if (sim.state.attempts.length > 0) sim.out.push(`    attempts: ${attemptsLine(sim.state)}`);
  if (sim.state.allocations.length > 0) sim.out.push(`    allocations: ${allocLine(sim.state)}`);
  if (sim.state.overlays.length > 0) sim.out.push(`    overlays: ${overlayLine(sim.state)}`);
}

export function mkSim(name: string, state: EngineState, keys: string[], opts: { tpl?: boolean; holdEveryStep?: string } = {}): Sim {
  const sim: Sim = { name, state, keys, out: [`### ${name}`], step: 0, tpl: opts.tpl ?? true, holdEveryStep: opts.holdEveryStep ?? null };
  snapshot(sim, 'initial');
  return sim;
}

export interface StepOpts { sentAt?: string; verdictOn?: string; note?: string; unverified?: boolean; fresh?: boolean }

/** One decide call on the sim's state, then applyChanges for each proposal, as reviewCycle16's `after`. */
export function step(sim: Sim, label: string, on: string, events: EngineEvent[], o: StepOpts = {}): DecisionProposal[] {
  sim.step += 1;
  if (sim.holdEveryStep !== null) {
    // inject a hold on every cycle that exists (the hold's instants are S4's; this is stored state the engine reads)
    sim.state = { ...sim.state, cycles: sim.state.cycles.map((c) => ({ ...c, holdEndsAt: sim.holdEveryStep as string })) };
  }
  const input: DecideInput = {
    observation: { id: `obs-${sim.step}`, location: 'inbox', verdict: o.unverified ? unsigned(at(on)) : verified(at(on)), ...(o.sentAt !== undefined ? { sentAt: o.sentAt } : {}) },
    events,
    copyOf: null,
    freshness: { sequence: 7, fresh: o.fresh ?? sim.tpl },
    calendar: { closuresAdded: [], closuresRemoved: [] },
    homeZone: 'America/New_York',
    now: { device: at(on), anchored: { at: at(on), source: 'google_date', skewMs: 0 } },
    ...sim.state,
  };
  deepFreeze(input);
  const before = J(input);
  sim.out.push(`--- step ${sim.step}: ${label} (read ${on}${o.sentAt ? ', sentAt ' + o.sentAt : ''}${o.note ? '; ' + o.note : ''})`);
  let proposals: DecisionProposal[] = [];
  try {
    proposals = decide(input);
  } catch (e) {
    sim.out.push(`  THROWN ${(e as Error).name}: ${(e as Error).message}`);
    return [];
  }
  const afterDecide = J(input);
  sim.out.push(`  argument differs after decide: ${before !== afterDecide}`);
  proposals.forEach((p, n) => {
    sim.out.push(`  proposal ${n}: eventKey=${p.subject.kind === 'claim' ? p.subject.eventKey : '-'} outcome=${p.outcome} rule=${p.ruleId} result=${p.result} billId=${p.billId} occurrence=${p.occurrence}`);
    sim.out.push(`    owner=${J(p.owner)} candidates=${J(p.candidates)} signer=${p.acceptedSigner ?? '-'} locator=${p.ownerLocator ?? '-'} tplDigest=${p.templateDigest ?? '-'}`);
    sim.out.push(`    changes=${J(p.changes)}`);
    sim.out.push(`    effects=${J(p.effects)}`);
    sim.out.push(`    cards=${J(p.cards)}`);
    sim.out.push(`    facts=${J(p.inputs.facts)}`);
  });
  if (proposals.length === 0) sim.out.push('  (no proposals)');
  let s: EngineState = sim.state;
  const beforeState = J(s);
  proposals.forEach((p, n) => { s = applyChanges(s, p.changes, n); });
  sim.out.push(`  applyChanges mutated its input state: ${beforeState !== J(sim.state)}`);
  // S6 renames a decision's provisional IDs `${decisionId}:${local}` (state.ts:9-12); without it a second call's
  // create_attempt reuses '@0:0'. Rename here so records of different calls keep distinct IDs.
  const rn = (id: string): string => id.replace(/^@(\d+):(\d+)$/, (_m, pp: string, l: string) => `dec${sim.step}.${pp}:${l}`);
  s = { ...s, attempts: s.attempts.map((a) => ({ ...a, id: rn(a.id) })),
    allocations: s.allocations.map((a) => ({ ...a, id: rn(a.id), attemptId: rn(a.attemptId) })),
    overlays: s.overlays.map((o) => ({ ...o, id: rn(o.id) })) };
  sim.state = s;
  snapshot(sim, `after step ${sim.step}`);
  return proposals;
}

export function flush(sim: Sim, file: string): void {
  fs.appendFileSync(`/tmp/probe-out/${file}`, sim.out.join('\n') + '\n\n');
}

export function hostOf(h: HostBill): HostBill { return h; }

export function setHost(sim: Sim, label: string, host: HostBill[]): void {
  sim.out.push(`--- host read changes: ${label}`);
  snapshot(sim, 'before host change');
  sim.state = { ...sim.state, host };
  snapshot(sim, 'after host change');
}

export function setCycle(sim: Sim, label: string, f: (c: CycleState[]) => CycleState[]): void {
  sim.out.push(`--- stored cycle edited: ${label}`);
  sim.state = { ...sim.state, cycles: f(sim.state.cycles.slice()) };
  snapshot(sim, 'after edit');
}
```

### scen.ts

```ts
import type { Allocation, CycleState, Overlay, PaymentAttempt } from '../../../records/records';
import type { BindingRevisionView, EngineEvent, EngineState } from '../../types';
import type { HostBill, HostOccurrence } from '../../../ports/host';
import { attempt, alloc, bill, binding, claim, cycle, ev, interp, loc, occ, openOcc, settledOcc, tpl } from '../fixturesA';

export { attempt, alloc, bill, binding, claim, cycle, ev, interp, loc, occ, openOcc, settledOcc, tpl };

export const OCT = 'bill-A@2026-10-15';
export const NOV = 'bill-A@2026-11-15';

export function mkState(o: {
  bills: HostBill[]; bindings?: BindingRevisionView[]; cycles?: CycleState[]; attempts?: PaymentAttempt[]; allocations?: Allocation[]; overlays?: Overlay[];
}): EngineState {
  return {
    bindings: o.bindings ?? [binding()], host: o.bills, cycles: o.cycles ?? [], attempts: o.attempts ?? [], allocations: o.allocations ?? [],
    overlays: o.overlays ?? [], pending: [],
  };
}

export const receipt = (date: string, cents: number, o: { conf?: string } = {}): EngineEvent =>
  ev(0, interp('bnd-A1', [claim('received', [loc(cents, 'paid')], date, o)]));
/** A statement dated `date` stating `cents` due (label source). `cents` undefined: no amount. */
export const stmt = (date: string, cents: number | undefined, o: { dm?: 'statement' | 'due' | 'sent'; meaning?: 'due' | 'statement_balance' } = {}): EngineEvent =>
  ev(0, interp('bnd-A1', [claim('statement', cents === undefined ? [] : [loc(cents, o.meaning ?? 'due')], date, o.dm === undefined ? {} : { dateMeaning: o.dm })]));
export const ret = (date: string, cents: number, dm?: 'sent' | 'payment'): EngineEvent =>
  ev(0, interp('bnd-A1', [claim('returned', [loc(cents, 'paid')], date, dm === undefined ? {} : { dateMeaning: dm })]));
export const pastDue = (date: string, cents: number): EngineEvent =>
  ev(0, interp('bnd-A1', [claim('past_due', [loc(cents, 'past_due')], date)]));

/** One open Nov 15 occurrence of a $100.00 fixed bill. */
export const novOnly = (): HostBill => bill({ occurrences: [openOcc('bill-A', '2026-11-15', 10000)] });
/** A Nov 15 occurrence carrying BillTap entries; `settled` as the host would report it after those payments. */
export const novWithEntries = (entries: { paymentId: string; amountCents: number; paidOn: string; intent?: 'settled' | 'partial' }[]): HostBill =>
  bill({ occurrences: [occ('bill-A', '2026-11-15', { state: 'settled', owed: 10000, payments: entries })] });
export const octNov = (octOcc?: HostOccurrence): HostBill =>
  bill({ occurrences: [octOcc ?? openOcc('bill-A', '2026-10-15', 10000), openOcc('bill-A', '2026-11-15', 10000)] });
```

### m23.test.ts

```ts
import { flush, mkSim, step } from './harness';
import { NOV, alloc, attempt, bill, binding, cycle, mkState, novOnly, novWithEntries, receipt, ret, stmt } from './scen';

const F = 'M23.txt';

describe('M23', () => {
  it('C18-9a (E: receipt via decide)', () => {
    const sim = mkSim('C18-9a E (receipt decided)', mkState({ bills: [novOnly()], cycles: [cycle(NOV)] }), [NOV]);
    step(sim, 'receipt $100 Oct 26', '2026-10-26', [receipt('2026-10-26', 10000)]);
    step(sim, '$0.00 statement Oct 28', '2026-10-28', [stmt('2026-10-28', 0)]);
    step(sim, 'returned $100 Nov 2', '2026-11-02', [ret('2026-11-02', 10000)]);
    step(sim, 'statement Nov 6, $135 due', '2026-11-06', [stmt('2026-11-06', 13500)]);
    flush(sim, F);
  });
  it('C18-9a (E2: stored attempt)', () => {
    const sim = mkSim('C18-9a E2 (stored accepted attempt+allocation)', mkState({
      bills: [novOnly()], cycles: [cycle(NOV)],
      attempts: [attempt({ id: 'att-1', amountCents: 10000, effectiveDate: '2026-10-26' })], allocations: [alloc('al-1', 'att-1', NOV, 10000)],
    }), [NOV]);
    step(sim, '$0.00 statement Oct 28', '2026-10-28', [stmt('2026-10-28', 0)]);
    step(sim, 'returned $100 Nov 2', '2026-11-02', [ret('2026-11-02', 10000)]);
    step(sim, 'statement Nov 6, $135 due', '2026-11-06', [stmt('2026-11-06', 13500)]);
    flush(sim, F);
  });
  it('C18-9a (B: BillTap entry)', () => {
    const sim = mkSim('C18-9a B (BillTap entry p-1)', mkState({
      bills: [novWithEntries([{ paymentId: 'p-1', amountCents: 10000, paidOn: '2026-10-26' }])], cycles: [cycle(NOV)],
    }), [NOV]);
    step(sim, '$0.00 statement Oct 28', '2026-10-28', [stmt('2026-10-28', 0)]);
    step(sim, 'returned $100 Nov 2', '2026-11-02', [ret('2026-11-02', 10000)]);
    step(sim, 'statement Nov 6, $135 due', '2026-11-06', [stmt('2026-11-06', 13500)]);
    flush(sim, F);
  });
});
```

### m23b.test.ts

```ts
import { flush, mkSim, setHost, step } from './harness';
import { NOV, OCT, alloc, attempt, bill, claim, cycle, ev, interp, loc, mkState, novOnly, novWithEntries, occ, octNov, openOcc, pastDue, receipt, ret, settledOcc, stmt } from './scen';

const F = 'M23.txt';
const two = (a: string, b: string, ca: number, cb: number, da: string, db: string) =>
  bill({ occurrences: [occ('bill-A', '2026-11-15', { state: 'settled', owed: 10000, payments: [
    { paymentId: a, amountCents: ca, paidOn: da, intent: 'partial' }, { paymentId: b, amountCents: cb, paidOn: db, intent: 'partial' }] })] });

describe('M23 b', () => {
  it('C18-9b E (stored attempts)', () => {
    const sim = mkSim('C18-9b E (stored accepted attempts att-60, att-40)', mkState({
      bills: [novOnly()], cycles: [cycle(NOV)],
      attempts: [attempt({ id: 'att-60', amountCents: 6000, effectiveDate: '2026-10-20' }), attempt({ id: 'att-40', amountCents: 4000, effectiveDate: '2026-10-26' })],
      allocations: [alloc('al-60', 'att-60', NOV, 6000), alloc('al-40', 'att-40', NOV, 4000)],
    }), [NOV]);
    step(sim, '$0.00 statement Oct 28', '2026-10-28', [stmt('2026-10-28', 0)]);
    step(sim, 'returned $40 Nov 2', '2026-11-02', [ret('2026-11-02', 4000)]);
    step(sim, 'statement Nov 6, $40 due', '2026-11-06', [stmt('2026-11-06', 4000)]);
    step(sim, 'returned $60 Nov 10', '2026-11-10', [ret('2026-11-10', 6000)]);
    flush(sim, F);
  });
  it('C18-9b B (BillTap entries)', () => {
    const sim = mkSim('C18-9b B (BillTap entries p-60, p-40, intent partial)', mkState({
      bills: [two('p-60', 'p-40', 6000, 4000, '2026-10-20', '2026-10-26')], cycles: [cycle(NOV)],
    }), [NOV]);
    step(sim, '$0.00 statement Oct 28', '2026-10-28', [stmt('2026-10-28', 0)]);
    step(sim, 'returned $40 Nov 2', '2026-11-02', [ret('2026-11-02', 4000)]);
    step(sim, 'statement Nov 6, $40 due', '2026-11-06', [stmt('2026-11-06', 4000)]);
    step(sim, 'returned $60 Nov 10', '2026-11-10', [ret('2026-11-10', 6000)]);
    flush(sim, F);
  });
  it('C18-9b B2 (BillTap entries intent settled)', () => {
    const b = bill({ occurrences: [occ('bill-A', '2026-11-15', { state: 'settled', owed: 10000, payments: [
      { paymentId: 'p-60', amountCents: 6000, paidOn: '2026-10-20' }, { paymentId: 'p-40', amountCents: 4000, paidOn: '2026-10-26' }] })] });
    const sim = mkSim('C18-9b B2 (BillTap entries p-60, p-40, intent settled)', mkState({ bills: [b], cycles: [cycle(NOV)] }), [NOV]);
    step(sim, '$0.00 statement Oct 28', '2026-10-28', [stmt('2026-10-28', 0)]);
    step(sim, 'returned $40 Nov 2', '2026-11-02', [ret('2026-11-02', 4000)]);
    step(sim, 'statement Nov 6, $40 due', '2026-11-06', [stmt('2026-11-06', 4000)]);
    step(sim, 'returned $60 Nov 10', '2026-11-10', [ret('2026-11-10', 6000)]);
    flush(sim, F);
  });
  it('C18-9c E (decided receipts)', () => {
    const sim = mkSim('C18-9c E (receipts decided)', mkState({ bills: [novOnly()], cycles: [cycle(NOV)] }), [NOV]);
    step(sim, 'receipt $100 Oct 26', '2026-10-26', [receipt('2026-10-26', 10000)]);
    step(sim, '$0.00 statement Oct 28', '2026-10-28', [stmt('2026-10-28', 0)]);
    step(sim, 'returned $100 Nov 2', '2026-11-02', [ret('2026-11-02', 10000)]);
    step(sim, 'receipt $100 Nov 4', '2026-11-04', [receipt('2026-11-04', 10000)]);
    step(sim, 'statement Nov 6, $150 due', '2026-11-06', [stmt('2026-11-06', 15000)]);
    flush(sim, F);
  });
  it('C18-9c B (BillTap entries)', () => {
    const sim = mkSim('C18-9c B (BillTap entry p-1 Oct 26; p-2 Nov 4 appears in host read at Nov 4)', mkState({
      bills: [novWithEntries([{ paymentId: 'p-1', amountCents: 10000, paidOn: '2026-10-26' }])], cycles: [cycle(NOV)],
    }), [NOV]);
    step(sim, '$0.00 statement Oct 28', '2026-10-28', [stmt('2026-10-28', 0)]);
    step(sim, 'returned $100 Nov 2', '2026-11-02', [ret('2026-11-02', 10000)]);
    setHost(sim, 'user marks $100 paid Nov 4 (p-2)', [novWithEntries([{ paymentId: 'p-1', amountCents: 10000, paidOn: '2026-10-26' }, { paymentId: 'p-2', amountCents: 10000, paidOn: '2026-11-04' }])]);
    step(sim, 'statement Nov 6, $150 due', '2026-11-06', [stmt('2026-11-06', 15000)]);
    flush(sim, F);
  });
});
```

### m23c.test.ts

```ts
import { flush, mkSim, step } from './harness';
import { NOV, OCT, alloc, attempt, bill, binding, cycle, mkState, novOnly, octNov, occ, openOcc, pastDue, receipt, ret, settledOcc, stmt } from './scen';

const F = 'M23.txt';

describe('M23 9d', () => {
  // 9d-1: balance assertion written by a past-due notice; payment on/before its date fails after.
  it('C18-9d-1 E decided receipt Oct 20', () => {
    const sim = mkSim('C18-9d-1 E-decided (OCT/NOV bill; receipt $100 Oct 20 decided; past due $35 dated Oct 28; return Nov 2)',
      mkState({ bills: [octNov()], cycles: [cycle(OCT), cycle(NOV)] }), [OCT, NOV]);
    step(sim, 'receipt $100 Oct 20', '2026-10-20', [receipt('2026-10-20', 10000)]);
    step(sim, 'past due $35.00 dated Oct 28', '2026-10-28', [pastDue('2026-10-28', 3500)]);
    step(sim, 'returned $100 Nov 2', '2026-11-02', [ret('2026-11-02', 10000)]);
    flush(sim, F);
  });
  for (const payDate of ['2026-10-10', '2026-10-20', '2026-10-28', '2026-10-29']) {
    it(`C18-9d-1 E-stored payment ${payDate}`, () => {
      const sim = mkSim(`C18-9d-1 E-stored (OCT/NOV bill; stored accepted attempt $100 ${payDate} allocated to OCT; past due $35 dated Oct 28; return Nov 2)`,
        mkState({ bills: [octNov()], cycles: [cycle(OCT), cycle(NOV)], attempts: [attempt({ id: 'att-1', amountCents: 10000, effectiveDate: payDate })], allocations: [alloc('al-1', 'att-1', OCT, 10000)] }), [OCT, NOV]);
      step(sim, 'past due $35.00 dated Oct 28', '2026-10-29', [pastDue('2026-10-28', 3500)]);
      step(sim, 'returned $100 Nov 2', '2026-11-02', [ret('2026-11-02', 10000)]);
      flush(sim, F);
    });
  }
  it('C18-9d-1 B payment 2026-10-20 (BillTap entry)', () => {
    const sim = mkSim('C18-9d-1 B (OCT has BillTap entry p-1 $100 Oct 20; past due $35 Oct 28; return Nov 2)',
      mkState({ bills: [octNov(settledOcc('bill-A', '2026-10-15', 10000, 'p-1', '2026-10-20'))], cycles: [cycle(OCT), cycle(NOV)] }), [OCT, NOV]);
    step(sim, 'past due $35.00 dated Oct 28', '2026-10-28', [pastDue('2026-10-28', 3500)]);
    step(sim, 'returned $100 Nov 2', '2026-11-02', [ret('2026-11-02', 10000)]);
    flush(sim, F);
  });
  // 9d-2: expected figure written by a statement (no balance assertion).
  for (const payDate of ['2026-10-26', '2026-10-28', '2026-10-29']) {
    it(`C18-9d-2 E payment ${payDate}`, () => {
      const sim = mkSim(`C18-9d-2 E (NOV only; receipt $100 ${payDate}; statement Oct 28 $135 due; return Nov 2)`,
        mkState({ bills: [novOnly()], cycles: [cycle(NOV)] }), [NOV]);
      step(sim, `receipt $100 ${payDate}`, payDate, [receipt(payDate, 10000)]);
      step(sim, 'statement Oct 28 $135 due', '2026-10-28' > payDate ? '2026-10-28' : payDate, [stmt('2026-10-28', 13500)]);
      step(sim, 'returned $100 Nov 2', '2026-11-02', [ret('2026-11-02', 10000)]);
      flush(sim, F);
    });
  }
});
```

### m24.test.ts

```ts
import { flush, mkSim, setCycle, step } from './harness';
import { NOV, OCT, alloc, attempt, bill, binding, claim, cycle, ev, interp, loc, mkState, novOnly, novWithEntries, octNov, occ, openOcc, pastDue, receipt, ret, settledOcc, stmt, tpl } from './scen';
import type { CycleState } from '../../../records/records';

const F = 'M24.txt';
const DEC = 'bill-A@2026-12-15';

describe('M24', () => {
  // ---- 9e
  it('9e E', () => {
    const sim = mkSim('C18-9e E (receipt decided)', mkState({ bills: [novOnly()], cycles: [cycle(NOV)] }), [NOV]);
    step(sim, 'receipt $100 Oct 26', '2026-10-26', [receipt('2026-10-26', 10000)]);
    step(sim, '$0.00 statement Oct 28', '2026-10-28', [stmt('2026-10-28', 0)]);
    step(sim, 'returned $100 Nov 2 (reopens)', '2026-11-02', [ret('2026-11-02', 10000)]);
    step(sim, 'SAME $0.00 statement Oct 28 read again', '2026-11-03', [stmt('2026-10-28', 0)], { note: 'new observation, same date and amount' });
    step(sim, 'SAME $0.00 statement Oct 28 read a third time', '2026-11-04', [stmt('2026-10-28', 0)]);
    flush(sim, F);
  });
  it('9e B', () => {
    const sim = mkSim('C18-9e B (BillTap entry p-1 $100 Oct 26)', mkState({
      bills: [novWithEntries([{ paymentId: 'p-1', amountCents: 10000, paidOn: '2026-10-26' }])], cycles: [cycle(NOV)] }), [NOV]);
    step(sim, '$0.00 statement Oct 28', '2026-10-28', [stmt('2026-10-28', 0)]);
    step(sim, 'returned $100 Nov 2 (reopens)', '2026-11-02', [ret('2026-11-02', 10000)]);
    step(sim, 'SAME $0.00 statement Oct 28 read again', '2026-11-03', [stmt('2026-10-28', 0)]);
    flush(sim, F);
  });
  it('9e S: same non-zero statement re-read after return', () => {
    // a non-zero variant: statement Oct 28 $135 due, payment Oct 26 $100, return Nov 2, same statement again
    const sim = mkSim('C18-9e S (variant: $135 statement Oct 28; same statement re-read after the return)', mkState({
      bills: [novOnly()], cycles: [cycle(NOV)], attempts: [attempt({ id: 'att-1', amountCents: 10000, effectiveDate: '2026-10-26' })], allocations: [alloc('al-1', 'att-1', NOV, 10000)] }), [NOV]);
    step(sim, 'statement Oct 28 $135 due', '2026-10-28', [stmt('2026-10-28', 13500)]);
    step(sim, 'returned $100 Nov 2', '2026-11-02', [ret('2026-11-02', 10000)]);
    step(sim, 'SAME statement Oct 28 $135 read again', '2026-11-03', [stmt('2026-10-28', 13500)]);
    flush(sim, F);
  });

  // ---- 9f
  const closedD = (extra: Partial<CycleState> = {}): CycleState => cycle(NOV, {
    statementDate: '2026-10-28', expected: { amountCents: 0, basis: 'statement', decisionId: 'd-0' }, closedBy: 'nothing_due', closedAsOf: '2026-10-28', ...extra,
  });
  it('9f no payment', () => {
    const sim = mkSim('C18-9f-1 (stored nothing_due closure D=Oct 28, no payments)', mkState({ bills: [novOnly()], cycles: [closedD()] }), [NOV]);
    step(sim, 'statement dated Oct 28 stating $50 due', '2026-10-29', [stmt('2026-10-28', 5000)]);
    flush(sim, F);
  });
  it('9f payment before D', () => {
    const sim = mkSim('C18-9f-2 (stored nothing_due closure D=Oct 28; accepted $100 Oct 26)', mkState({
      bills: [novOnly()], cycles: [closedD()], attempts: [attempt({ id: 'att-1', amountCents: 10000, effectiveDate: '2026-10-26' })], allocations: [alloc('al-1', 'att-1', NOV, 10000)] }), [NOV]);
    step(sim, 'statement dated Oct 28 stating $50 due', '2026-10-29', [stmt('2026-10-28', 5000)]);
    flush(sim, F);
  });
  it('9f payment after D', () => {
    const sim = mkSim('C18-9f-3 (stored nothing_due closure D=Oct 28; accepted $30 Oct 29)', mkState({
      bills: [novOnly()], cycles: [closedD()], attempts: [attempt({ id: 'att-1', amountCents: 3000, effectiveDate: '2026-10-29' })], allocations: [alloc('al-1', 'att-1', NOV, 3000)] }), [NOV]);
    step(sim, 'statement dated Oct 28 stating $50 due', '2026-10-30', [stmt('2026-10-28', 5000)]);
    flush(sim, F);
  });
  it('9f closure kind settled_per_statement', () => {
    const sim = mkSim('C18-9f-4 (variant: stored settled_per_statement closure D=Oct 28)', mkState({
      bills: [novOnly()], cycles: [closedD({ closedBy: 'settled_per_statement' })] }), [NOV]);
    step(sim, 'statement dated Oct 28 stating $50 due', '2026-10-29', [stmt('2026-10-28', 5000)]);
    flush(sim, F);
  });
  it('9f closure without closedAsOf', () => {
    const c = closedD(); delete (c as { closedAsOf?: string }).closedAsOf;
    const sim = mkSim('C18-9f-5 (variant: stored nothing_due closure with no closedAsOf, statementDate Oct 28)', mkState({ bills: [novOnly()], cycles: [c] }), [NOV]);
    step(sim, 'statement dated Oct 28 stating $50 due', '2026-10-29', [stmt('2026-10-28', 5000)]);
    flush(sim, F);
  });
  it('9f decided $0 then $50 same date', () => {
    const sim = mkSim('C18-9f-6 (decided: $0.00 statement D=Oct 28, then $50 statement D)', mkState({ bills: [novOnly()], cycles: [cycle(NOV)] }), [NOV]);
    step(sim, '$0.00 statement Oct 28', '2026-10-28', [stmt('2026-10-28', 0)]);
    step(sim, 'statement dated Oct 28 stating $50 due', '2026-10-29', [stmt('2026-10-28', 5000)]);
    flush(sim, F);
  });
  it('9f BillTap entry payment', () => {
    const sim = mkSim('C18-9f-7 (B: stored nothing_due closure D; BillTap entry $100 Oct 26)', mkState({
      bills: [novWithEntries([{ paymentId: 'p-1', amountCents: 10000, paidOn: '2026-10-26' }])], cycles: [closedD()] }), [NOV]);
    step(sim, 'statement dated Oct 28 stating $50 due', '2026-10-29', [stmt('2026-10-28', 5000)]);
    flush(sim, F);
  });
});
```

### m24b.test.ts

```ts
import { flush, mkSim, step } from './harness';
import { NOV, OCT, alloc, attempt, bill, binding, claim, cycle, ev, interp, loc, mkState, novOnly, octNov, occ, openOcc, pastDue, receipt, ret, stmt, tpl } from './scen';
import { gen } from '../fixturesA';

const F = 'M24.txt';
const DEC = 'bill-A@2026-12-15';

describe('M24 9g/9h', () => {
  // ---- 9g (i): reviewCycle13.test.ts:62-75, both orders
  const tplBinding = () => binding({ directoryEntryId: 'dir-acme', autoBasis: { templateId: 't-acme', digest: 'D1' } }, ['amountLocator']);
  const three = () => bill({ occurrences: [openOcc('bill-A', '2026-10-15', 10000), openOcc('bill-A', '2026-11-15', 10000), openOcc('bill-A', '2026-12-15', 10000)] });
  const notice = ev(0, interp('bnd-A1', [claim('past_due', [loc(5000, 'past_due')], '2026-11-25')]));
  const oldStmt = ev(0, interp('bnd-A1', [claim('statement', [tpl(0, 'due', 'D1', 'loc-due')], '2026-10-20')]));
  it('9g-i notice first', () => {
    const sim = mkSim('C18-9g-i notice first (reviewCycle13.test.ts:62-75 setup: OCT/NOV/DEC $100 open, template binding D1)',
      mkState({ bills: [three()], bindings: [tplBinding()], cycles: [cycle(OCT), cycle(NOV), cycle(DEC)] }), [OCT, NOV, DEC]);
    step(sim, 'past due $50.00 dated Nov 25', '2026-11-25', [notice]);
    step(sim, 'template statement dated Oct 20, $0.00 due', '2026-11-26', [oldStmt]);
    flush(sim, F);
  });
  it('9g-i statement first', () => {
    const sim = mkSim('C18-9g-i statement first (same setup)',
      mkState({ bills: [three()], bindings: [tplBinding()], cycles: [cycle(OCT), cycle(NOV), cycle(DEC)] }), [OCT, NOV, DEC]);
    step(sim, 'template statement dated Oct 20, $0.00 due', '2026-11-26', [oldStmt]);
    step(sim, 'past due $50.00 dated Nov 25', '2026-11-25', [notice]);
    flush(sim, F);
  });

  // ---- 9g (ii): newer statement that sets no amount
  const noAmount = (date: string) => stmt(date, undefined);
  it('9g-ii-a after decided $0 closure', () => {
    const sim = mkSim('C18-9g-ii-a (receipt Oct 26; $0.00 statement Oct 28 closes; newer statement Nov 6 with NO amount; extra: return Nov 8)', mkState({ bills: [novOnly()], cycles: [cycle(NOV)] }), [NOV]);
    step(sim, 'receipt $100 Oct 26', '2026-10-26', [receipt('2026-10-26', 10000)]);
    step(sim, '$0.00 statement Oct 28', '2026-10-28', [stmt('2026-10-28', 0)]);
    step(sim, 'statement Nov 6, no amount', '2026-11-06', [noAmount('2026-11-06')]);
    step(sim, '(extra) returned $100 Nov 8', '2026-11-08', [ret('2026-11-08', 10000)]);
    flush(sim, F);
  });
  it('9g-ii-a2 amount present but no cents', () => {
    const sim = mkSim('C18-9g-ii-a2 (as a, statement Nov 6 carries a due label with no readable cents)', mkState({ bills: [novOnly()], cycles: [cycle(NOV)] }), [NOV]);
    step(sim, 'receipt $100 Oct 26', '2026-10-26', [receipt('2026-10-26', 10000)]);
    step(sim, '$0.00 statement Oct 28', '2026-10-28', [stmt('2026-10-28', 0)]);
    step(sim, 'statement Nov 6, due label without cents', '2026-11-06', [ev(0, interp('bnd-A1', [claim('statement', [loc(undefined, 'due')], '2026-11-06')]))]);
    flush(sim, F);
  });
  it('9g-ii-a3 generic amount', () => {
    const sim = mkSim('C18-9g-ii-a3 (as a, statement Nov 6 carries only a generic-source $75 due)', mkState({ bills: [novOnly()], cycles: [cycle(NOV)] }), [NOV]);
    step(sim, 'receipt $100 Oct 26', '2026-10-26', [receipt('2026-10-26', 10000)]);
    step(sim, '$0.00 statement Oct 28', '2026-10-28', [stmt('2026-10-28', 0)]);
    step(sim, 'statement Nov 6, generic $75 due', '2026-11-06', [ev(0, interp('bnd-A1', [claim('statement', [gen(7500, 'due')], '2026-11-06')]))]);
    flush(sim, F);
  });
  it('9g-ii-b stored assertion', () => {
    const sim = mkSim('C18-9g-ii-b (stored balanceAssertion $35.00 as of Oct 28 on NOV, accepted $100 Oct 20; newer statement Nov 6 with NO amount)', mkState({
      bills: [novOnly()], cycles: [cycle(NOV, { balanceAssertion: { amountCents: 3500, statementDate: '2026-10-28', decisionId: 'd-1' } })],
      attempts: [attempt({ id: 'att-1', amountCents: 10000, effectiveDate: '2026-10-20' })], allocations: [alloc('al-1', 'att-1', NOV, 10000)] }), [NOV]);
    step(sim, 'statement Nov 6, no amount', '2026-11-06', [noAmount('2026-11-06')]);
    flush(sim, F);
  });
  it('9g-ii-c stored expected', () => {
    const sim = mkSim('C18-9g-ii-c (stored expected $135 from statement Oct 28 on NOV, accepted $100 Oct 26; newer statement Nov 6 with NO amount)', mkState({
      bills: [novOnly()], cycles: [cycle(NOV, { statementDate: '2026-10-28', expected: { amountCents: 13500, basis: 'statement', decisionId: 'd-1' } })],
      attempts: [attempt({ id: 'att-1', amountCents: 10000, effectiveDate: '2026-10-26' })], allocations: [alloc('al-1', 'att-1', NOV, 10000)] }), [NOV]);
    step(sim, 'statement Nov 6, no amount', '2026-11-06', [noAmount('2026-11-06')]);
    flush(sim, F);
  });
  it('9g-ii-d no stored statement', () => {
    const sim = mkSim('C18-9g-ii-d (control: fresh cycle, no stored figures; statement Nov 6 with NO amount)', mkState({ bills: [novOnly()], cycles: [cycle(NOV)] }), [NOV]);
    step(sim, 'statement Nov 6, no amount', '2026-11-06', [noAmount('2026-11-06')]);
    flush(sim, F);
  });

  // ---- 9h: card bill
  const card = (target: 'statement_balance' | 'minimum_due' | undefined) => bill({
    ...(target !== undefined ? { cardTarget: target } : {}), occurrences: [openOcc('bill-A', '2026-10-15', 10000), openOcc('bill-A', '2026-11-15', 10000)],
  });
  const cardStmt = (date: string) => ev(0, interp('bnd-A1', [claim('statement', [loc(8000, 'due'), loc(2500, 'minimum_due')], date)]));
  for (const target of ['statement_balance', 'minimum_due', undefined] as const) {
    it(`9h decided target=${target}`, () => {
      const sim = mkSim(`C18-9h decided (card bill OCT/NOV, cardTarget=${target}; past due $80 dated Oct 28 then statement dated Oct 28 $80 due, $25 min)`,
        mkState({ bills: [card(target)], cycles: [cycle(OCT), cycle(NOV)] }), [OCT, NOV]);
      step(sim, 'past due $80.00 dated Oct 28', '2026-10-28', [pastDue('2026-10-28', 8000)]);
      step(sim, 'statement dated Oct 28: $80 due, $25 minimum', '2026-10-28', [cardStmt('2026-10-28')]);
      flush(sim, F);
    });
    it(`9h stored target=${target}`, () => {
      const sim = mkSim(`C18-9h SUBSTITUTE stored (card bill OCT/NOV, cardTarget=${target}; stored balanceAssertion {8000, Oct 28} on NOV; then statement Oct 28 $80 due $25 min)`,
        mkState({ bills: [card(target)], cycles: [cycle(OCT), cycle(NOV, { balanceAssertion: { amountCents: 8000, statementDate: '2026-10-28', decisionId: 'd-1' } })] }), [OCT, NOV]);
      step(sim, 'statement dated Oct 28: $80 due, $25 minimum', '2026-10-28', [cardStmt('2026-10-28')]);
      flush(sim, F);
    });
  }
  it('9h one-cycle bill: past due has no cycle', () => {
    const b = bill({ cardTarget: 'statement_balance', occurrences: [openOcc('bill-A', '2026-11-15', 10000)] });
    const sim = mkSim('C18-9h one-occurrence card bill (NOV only; past due $80 dated Oct 28, then statement Oct 28)', mkState({ bills: [b], cycles: [cycle(NOV)] }), [NOV]);
    step(sim, 'past due $80.00 dated Oct 28', '2026-10-28', [pastDue('2026-10-28', 8000)]);
    step(sim, 'statement dated Oct 28: $80 due, $25 minimum', '2026-10-28', [cardStmt('2026-10-28')]);
    flush(sim, F);
  });
});
```

### m25.test.ts

```ts
import { flush, mkSim, setCycle, step } from './harness';
import { NOV, OCT, alloc, attempt, bill, binding, claim, cycle, ev, interp, loc, mkState, novOnly, novWithEntries, octNov, occ, openOcc, pastDue, receipt, ret, settledOcc, stmt, tpl } from './scen';
import type { CycleState } from '../../../records/records';

const F = 'M25.txt';
const HOLD = '2026-11-20T00:00:00.000Z';

describe('M25', () => {
  // ---------- 10a
  const a = (variant: 'E' | 'E2' | 'B', order: 'SR' | 'RS', hold: boolean) => {
    const name = `C18-10a ${variant} order ${order === 'SR' ? 'statement then return' : 'return then statement'}${hold ? ' [hold present before every step]' : ''}`;
    const st = variant === 'B'
      ? mkState({ bills: [novWithEntries([{ paymentId: 'p-1', amountCents: 10000, paidOn: '2026-10-26' }])], cycles: [cycle(NOV)] })
      : variant === 'E2'
        ? mkState({ bills: [novOnly()], cycles: [cycle(NOV)], attempts: [attempt({ id: 'att-1', amountCents: 10000, effectiveDate: '2026-10-26' })], allocations: [alloc('al-1', 'att-1', NOV, 10000)] })
        : mkState({ bills: [novOnly()], cycles: [cycle(NOV)] });
    const sim = mkSim(name, st, [NOV], hold ? { holdEveryStep: HOLD } : {});
    if (variant === 'E') step(sim, 'receipt $100 Oct 26', '2026-10-26', [receipt('2026-10-26', 10000)]);
    if (order === 'SR') {
      step(sim, '$0.00 statement Oct 28', '2026-10-28', [stmt('2026-10-28', 0)]);
      step(sim, 'returned $100 Nov 2', '2026-11-02', [ret('2026-11-02', 10000)]);
    } else {
      step(sim, 'returned $100 Nov 2', '2026-11-02', [ret('2026-11-02', 10000)]);
      step(sim, '$0.00 statement Oct 28 (read after the return)', '2026-11-03', [stmt('2026-10-28', 0)]);
    }
    flush(sim, F);
  };
  for (const v of ['E', 'E2', 'B'] as const) for (const o of ['SR', 'RS'] as const) it(`10a ${v} ${o}`, () => a(v, o, false));
  for (const o of ['SR', 'RS'] as const) it(`10a E2 ${o} hold`, () => a('E2', o, true));

  // ---------- 10b
  const tplB = () => binding({ directoryEntryId: 'dir-acme', autoBasis: { templateId: 't-acme', digest: 'D1' } }, ['amountLocator']);
  const tplStmt = ev(0, interp('bnd-A1', [claim('statement', [tpl(10000, 'due', 'D1', 'loc-due'), tpl(0, 'past_due', 'D1', 'loc-pastdue')], '2026-10-20')]));
  const retOct25 = ret('2026-10-25', 10000);
  const b = (variant: 'E' | 'B', order: 'RS' | 'SR', fresh = true, hold = false) => {
    const st = variant === 'E'
      ? mkState({ bills: [octNov()], bindings: [tplB()], cycles: [cycle(OCT), cycle(NOV)], attempts: [attempt({ id: 'att-1', amountCents: 10000, effectiveDate: '2026-10-10' })], allocations: [alloc('al-1', 'att-1', OCT, 10000)] })
      : mkState({ bills: [octNov(settledOcc('bill-A', '2026-10-15', 10000, 'p-1', '2026-10-10'))], bindings: [tplB()], cycles: [cycle(OCT), cycle(NOV)] });
    const sim = mkSim(`C18-10b ${variant} order ${order === 'RS' ? 'return then statement (as specified)' : 'statement then return (extra)'}${fresh ? '' : ' [stamp NOT fresh]'}${hold ? ' [hold present before every step]' : ''}`, st, [OCT, NOV], { tpl: fresh, ...(hold ? { holdEveryStep: HOLD } : {}) });
    if (order === 'RS') {
      step(sim, 'returned $100 dated Oct 25', '2026-10-25', [retOct25]);
      step(sim, 'template statement for Nov dated Oct 20: $100 due, eligible $0.00 past due', '2026-10-26', [tplStmt]);
    } else {
      step(sim, 'template statement for Nov dated Oct 20: $100 due, eligible $0.00 past due', '2026-10-20', [tplStmt]);
      step(sim, 'returned $100 dated Oct 25', '2026-10-25', [retOct25]);
    }
    flush(sim, F);
  };
  for (const v of ['E', 'B'] as const) for (const o of ['RS', 'SR'] as const) it(`10b ${v} ${o}`, () => b(v, o));
  it('10b E RS hold', () => b('E', 'RS', true, true));
  it('10b E RS stale stamp', () => b('E', 'RS', false));

  // ---------- 10g
  const closedOct10 = (): CycleState => cycle(NOV, { statementDate: '2026-10-10', expected: { amountCents: 0, basis: 'statement', decisionId: 'd-0' }, closedBy: 'nothing_due', closedAsOf: '2026-10-10' });
  const g = (variant: 'E' | 'B', order: 'RS' | 'SR', hold = false) => {
    const st = variant === 'E'
      ? mkState({ bills: [novOnly()], cycles: [closedOct10()], attempts: [attempt({ id: 'att-1', amountCents: 10000, effectiveDate: '2026-10-20' })], allocations: [alloc('al-1', 'att-1', NOV, 10000)] })
      : mkState({ bills: [novWithEntries([{ paymentId: 'p-1', amountCents: 10000, paidOn: '2026-10-20' }])], cycles: [closedOct10()] });
    const sim = mkSim(`C18-10g ${variant} order ${order === 'RS' ? 'return then statement' : 'statement then return'}${hold ? ' [hold present before every step]' : ''}`, st, [NOV], hold ? { holdEveryStep: HOLD } : {});
    if (order === 'SR') {
      step(sim, '$0.00 statement dated Oct 25', '2026-10-25', [stmt('2026-10-25', 0)]);
      step(sim, 'returned $100 dated Oct 28', '2026-10-28', [ret('2026-10-28', 10000)]);
    } else {
      step(sim, 'returned $100 dated Oct 28', '2026-10-28', [ret('2026-10-28', 10000)]);
      step(sim, '$0.00 statement dated Oct 25 (read after the return)', '2026-10-29', [stmt('2026-10-25', 0)]);
    }
    flush(sim, F);
  };
  for (const v of ['E', 'B'] as const) for (const o of ['RS', 'SR'] as const) it(`10g ${v} ${o}`, () => g(v, o));
  for (const o of ['RS', 'SR'] as const) it(`10g E ${o} hold`, () => g('E', o, true));
});
```

### m26.test.ts

```ts
import { flush, mkSim, setCycle, step } from './harness';
import { NOV, OCT, alloc, attempt, bill, binding, claim, cycle, ev, interp, loc, mkState, novOnly, novWithEntries, octNov, occ, openOcc, pastDue, receipt, ret, settledOcc, stmt, tpl } from './scen';
import type { CycleState } from '../../../records/records';

const F = 'M26.txt';
const HOLD = '2026-11-20T00:00:00.000Z';

describe('M26', () => {
  // ---------- 10c
  it('10c no payment', () => {
    const sim = mkSim('C18-10c-1 (NOV open $100, no payment, no stored figure; $0.00 statement Oct 28)', mkState({ bills: [novOnly()], cycles: [cycle(NOV)] }), [NOV]);
    step(sim, '$0.00 statement Oct 28', '2026-10-28', [stmt('2026-10-28', 0)]);
    flush(sim, F);
  });
  it('10c no payment hold', () => {
    const sim = mkSim('C18-10c-1h (same, hold present before the step)', mkState({ bills: [novOnly()], cycles: [cycle(NOV)] }), [NOV], { holdEveryStep: HOLD });
    step(sim, '$0.00 statement Oct 28', '2026-10-28', [stmt('2026-10-28', 0)]);
    flush(sim, F);
  });
  it('10c accepted payment never ended', () => {
    const sim = mkSim('C18-10c-2 (accepted $100 Oct 26, never ended; $0.00 statement Oct 28)', mkState({
      bills: [novOnly()], cycles: [cycle(NOV)], attempts: [attempt({ id: 'att-1', amountCents: 10000, effectiveDate: '2026-10-26' })], allocations: [alloc('al-1', 'att-1', NOV, 10000)] }), [NOV]);
    step(sim, '$0.00 statement Oct 28', '2026-10-28', [stmt('2026-10-28', 0)]);
    flush(sim, F);
  });
  it('10c B payment never ended', () => {
    const sim = mkSim('C18-10c-3 (BillTap entry $100 Oct 26, never failed; $0.00 statement Oct 28)', mkState({
      bills: [novWithEntries([{ paymentId: 'p-1', amountCents: 10000, paidOn: '2026-10-26' }])], cycles: [cycle(NOV)] }), [NOV]);
    step(sim, '$0.00 statement Oct 28', '2026-10-28', [stmt('2026-10-28', 0)]);
    flush(sim, F);
  });
  it('10c payment after statement date, never ended', () => {
    const sim = mkSim('C18-10c-4 (accepted $100 Oct 30 (after statement date), never ended; $0.00 statement Oct 28 read Oct 31)', mkState({
      bills: [novOnly()], cycles: [cycle(NOV)], attempts: [attempt({ id: 'att-1', amountCents: 10000, effectiveDate: '2026-10-30' })], allocations: [alloc('al-1', 'att-1', NOV, 10000)] }), [NOV]);
    step(sim, '$0.00 statement Oct 28', '2026-10-31', [stmt('2026-10-28', 0)]);
    flush(sim, F);
  });

  // ---------- 10d
  const flagged = (extra: Partial<CycleState>): CycleState => cycle(NOV, { openRedacted: { paymentsToCheck: ['p-1'] }, ...extra });
  const hostFlag = () => bill({ occurrences: [occ('bill-A', '2026-11-15', { state: 'open', owed: 10000, remaining: 10000, payments: [{ paymentId: 'p-1', amountCents: 10000, paidOn: '2026-10-10' }] })] });
  it('10d flagged only (remaining 10000)', () => {
    const sim = mkSim('C18-10d-1 (BillTap entry p-1 $100 Oct 10 flagged via openRedacted.paymentsToCheck; no stored figures)', mkState({ bills: [hostFlag()], cycles: [flagged({})] }), [NOV]);
    step(sim, '$0.00 statement Oct 28', '2026-10-28', [stmt('2026-10-28', 0)]);
    flush(sim, F);
  });
  it('10d flagged with expected 0', () => {
    const sim = mkSim('C18-10d-2 (p-1 flagged; stored expected {0, statement} + statementDate Oct 20 => remaining 0, not settled)', mkState({
      bills: [hostFlag()], cycles: [flagged({ statementDate: '2026-10-20', expected: { amountCents: 0, basis: 'statement', decisionId: 'd-0' } })] }), [NOV]);
    step(sim, '$0.00 statement Oct 28', '2026-10-28', [stmt('2026-10-28', 0)]);
    flush(sim, F);
  });
  it('10d flagged with balanceAssertion 0', () => {
    const sim = mkSim('C18-10d-3 (p-1 flagged; stored balanceAssertion {0, Oct 20} => remaining 0, not settled)', mkState({
      bills: [hostFlag()], cycles: [flagged({ balanceAssertion: { amountCents: 0, statementDate: '2026-10-20', decisionId: 'd-0' } })] }), [NOV]);
    step(sim, '$0.00 statement Oct 28', '2026-10-28', [stmt('2026-10-28', 0)]);
    flush(sim, F);
  });
  it('10d flagged with expected 0 then later return of another', () => {
    const sim = mkSim('C18-10d-4 (as d-2, then a $100 return dated Nov 2 after the statement)', mkState({
      bills: [hostFlag()], cycles: [flagged({ statementDate: '2026-10-20', expected: { amountCents: 0, basis: 'statement', decisionId: 'd-0' } })] }), [NOV]);
    step(sim, '$0.00 statement Oct 28', '2026-10-28', [stmt('2026-10-28', 0)]);
    step(sim, 'returned $100 Nov 2', '2026-11-02', [ret('2026-11-02', 10000)]);
    flush(sim, F);
  });

  // ---------- 10e
  const base = (variant: 'E' | 'B', prior: boolean) => {
    const st = variant === 'B'
      ? mkState({ bills: [novWithEntries([{ paymentId: 'p-1', amountCents: 10000, paidOn: '2026-10-26' }])], cycles: [cycle(NOV)] })
      : mkState({ bills: [novOnly()], cycles: [cycle(NOV)] });
    return st;
  };
  for (const v of ['E', 'B'] as const) {
    it(`10e ${v}`, () => {
      const sim = mkSim(`C18-10e ${v} (undated $0.00 statement: dateMeaning 'due', effectiveDate = due date Nov 15, read after a return)`, base(v, false), [NOV]);
      if (v === 'E') step(sim, 'receipt $100 Oct 26', '2026-10-26', [receipt('2026-10-26', 10000)]);
      step(sim, 'returned $100 Nov 2', '2026-11-02', [ret('2026-11-02', 10000)]);
      step(sim, 'undated $0.00 statement (due-dated Nov 15)', '2026-11-03', [stmt('2026-11-15', 0, { dm: 'due' })]);
      flush(sim, F);
    });
  }
  it('10e E with a prior dated statement', () => {
    const sim = mkSim('C18-10e-2 E (a dated $100 statement Oct 20 stored first; receipt Oct 26; return Nov 2; undated $0.00 statement)', base('E', true), [NOV]);
    step(sim, 'statement Oct 20 $100 due', '2026-10-20', [stmt('2026-10-20', 10000)]);
    step(sim, 'receipt $100 Oct 26', '2026-10-26', [receipt('2026-10-26', 10000)]);
    step(sim, 'returned $100 Nov 2', '2026-11-02', [ret('2026-11-02', 10000)]);
    step(sim, 'undated $0.00 statement (due-dated Nov 15)', '2026-11-03', [stmt('2026-11-15', 0, { dm: 'due' })]);
    flush(sim, F);
  });
  it('10e E closed first then undated', () => {
    const sim = mkSim('C18-10e-3 E (receipt Oct 26; dated $0.00 statement Oct 28 closes; return Nov 2 reopens; undated $0.00 statement)', base('E', false), [NOV]);
    step(sim, 'receipt $100 Oct 26', '2026-10-26', [receipt('2026-10-26', 10000)]);
    step(sim, '$0.00 statement Oct 28', '2026-10-28', [stmt('2026-10-28', 0)]);
    step(sim, 'returned $100 Nov 2', '2026-11-02', [ret('2026-11-02', 10000)]);
    step(sim, 'undated $0.00 statement (due-dated Nov 15)', '2026-11-03', [stmt('2026-11-15', 0, { dm: 'due' })]);
    flush(sim, F);
  });
  it('10e E undated first then return', () => {
    const sim = mkSim('C18-10e-4 E (reverse: receipt Oct 26; undated $0.00 statement; return Nov 2 read after)', base('E', false), [NOV]);
    step(sim, 'receipt $100 Oct 26', '2026-10-26', [receipt('2026-10-26', 10000)]);
    step(sim, 'undated $0.00 statement (due-dated Nov 15)', '2026-10-27', [stmt('2026-11-15', 0, { dm: 'due' })]);
    step(sim, 'returned $100 Nov 2', '2026-11-02', [ret('2026-11-02', 10000)]);
    flush(sim, F);
  });

  // ---------- 10f
  const f = (order: 'RS' | 'SR', sentDate: string, variant: 'E' | 'B') => {
    const st = variant === 'B'
      ? mkState({ bills: [novWithEntries([{ paymentId: 'p-1', amountCents: 10000, paidOn: '2026-10-26' }])], cycles: [cycle(NOV)] })
      : mkState({ bills: [novOnly()], cycles: [cycle(NOV)], attempts: [attempt({ id: 'att-1', amountCents: 10000, effectiveDate: '2026-10-26' })], allocations: [alloc('al-1', 'att-1', NOV, 10000)] });
    const sim = mkSim(`C18-10f ${variant} order ${order === 'RS' ? 'sent-dated return then dated $0.00 statement' : 'dated $0.00 statement then sent-dated return'}; return sent ${sentDate}`, st, [NOV]);
    const retEv = ret(sentDate, 10000, 'sent');
    if (order === 'RS') {
      step(sim, `returned $100, dated only by sent time ${sentDate}`, sentDate, [retEv], { sentAt: `${sentDate}T14:00:00.000Z` });
      step(sim, '$0.00 statement Oct 28', '2026-11-03', [stmt('2026-10-28', 0)]);
    } else {
      step(sim, '$0.00 statement Oct 28', '2026-10-28', [stmt('2026-10-28', 0)]);
      step(sim, `returned $100, dated only by sent time ${sentDate}`, sentDate, [retEv], { sentAt: `${sentDate}T14:00:00.000Z` });
    }
    flush(sim, F);
  };
  for (const v of ['E', 'B'] as const) for (const o of ['RS', 'SR'] as const) it(`10f ${v} ${o} sent Nov 2`, () => f(o, '2026-11-02', v));
  it('10f E SR sent Oct 27 (control: sent date before the statement date)', () => f('SR', '2026-10-27', 'E'));
  it('10f E SR sent Oct 28 (control: sent date = statement date)', () => f('SR', '2026-10-28', 'E'));
});
```
