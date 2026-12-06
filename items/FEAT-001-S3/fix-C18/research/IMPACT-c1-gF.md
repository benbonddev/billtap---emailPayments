# Research report, Group F: statements and the balance a cycle owes

**Revision read:** `/home/claude/billtap---emailpayments-src/src` and `/context` at `f91b06bc17197723cd85dcfa5470a7666c38262e`. `git status` was clean before and after. Design copies and spec 03 were used as context only.

**Reproduction.** I made a disposable copy in `/tmp` from `git archive HEAD`, ran `npm ci`, and added three scratch test files. They call `decide` (`src/engine/decide.ts:106`), feed the proposals through `applyChanges` (`src/engine/state.ts:59`), then read `combinedOf` (`src/engine/combine.ts:385`). The existing suite in the copy passed: 29 suites, 420 tests. Outputs marked "repro" come from those runs. The copy has been deleted.

**Notation.**
- Case labels (A1, D0, F1, G1, H1 and so on) are the scratch-test case IDs. They are not repository files.
- `cs` means the cycle's stored `CycleState` record (`src/records/records.ts:184-203`).
- NOV and OCT mean the occurrences due 2026-11-15 and 2026-10-15.
- Dates are `YYYY-MM-DD` strings.

**Scope fact that bounds every writer and consumer list.**
- `src/app/` holds only `types.ts` (type declarations). There is no card-action, "I paid", skip, redaction or host-write code in `src/`.
- `src/store/` is a generic record store. It has no field rules for `expected`, `balanceAssertion` or closures (`src/store/kernel.ts:292-345`).
- So the only code deciding cycle-balance fields at this revision is `src/engine/`.

---

## F-M01 · `statementChanges` path trace (type A)

### Gating before `statementChanges`
- `decide` (`decide.ts:106-135`) resolves each event's owner. It orders units by `KIND_RANK` (`owner.ts:69`: statement 0, past_due 1, ... received 4). Each unit is decided, then `applyChanges` runs (`decide.ts:125-126`, `:132-133`), so later claims of the same email see the earlier state. A statement is decided before a past_due claim of the same email.
- The statement's cycle comes from `resolveStatement` (`owner.ts:182-190`): the first occurrence with `dueDate >= claim.effectiveDate`. If there is none, there is no owner (for a past_due claim it falls back to the latest occurrence due before the date).
- `factsOf` (`decide.ts:176-215`) calls `statementFacts` (`:293-304`).
  - `statementAmount` (`:280-286`) picks the amount by the bill's `cardTarget`. For `minimum_due` it takes the minimum, else statement_balance or due. For `statement_balance` it takes statement_balance, else due. Otherwise it takes statement_balance, else due, else minimum_due.
  - `qualifies` (`:288-291`) requires a locator source, or a template source whose digest equals the binding's `autoBasis.digest`.
  - The `amount` fact is `qualifying_zero`, `qualifying`, `generic` or `none` (`:296-302`).
- Rule `R7.statement` (`rules.ts:151`) fires only after these rules in `rules.ts:130-151` have not matched:
  - R1: trash, copy, set_aside.
  - R2: spam.
  - R3: duplicated header.
  - R4: unbound, earlier_sender.
  - R7.unverified: trust is not `verified_accepted`.
  - R7.ambiguous: several owners.
  - R7.no_owner.
- Outcome `statement` calls `statementChanges` (`decide.ts:600-602`). The result is recorded as `applied` (`rules.ts:235`).

### `statementChanges` (`decide.ts:867-931`), in order
- **`sets`** (`:870-871`) is true when all of these hold:
  - the amount fact is `qualifying` or `qualifying_zero`;
  - the claim's `plainTextAgrees` is true;
  - the cycle is not `uncertain`, meaning the bill's `captureComplete` is false or the occurrence's `uncertain` is true (`:162-165`);
  - the binding is not a template binding, or the stamp is fresh.
- **Change object.** `{kind:'apply_statement', occurrence}` is created (`:874-876`).
- **`statementDateOf`** (`relate.ts:151-153`) returns `claim.effectiveDate` only when `dateMeaning` is `'statement'` or `'sent'`. For `'due'`, `'payment'` and `'scheduled'` it returns undefined. If defined, it is set on the change (`:878-879`).
- **`olderStatement`** (`:882-883`) is true when the cycle has a stored `statementDate` and the claim date is undefined or `<` the stored date.
- **`staleBalance`** (`:887`) is `olderThanBalance(state, occurrence, statementDate)`.
- **`expected` is written** (`:888-892`) only when `sets`, the chosen amount has `amountCents`, and `!staleBalance`.
  - The value is `{amountCents, basis}`. Basis is `'minimum_due'` only if `cardTarget === 'minimum_due'` and the chosen amount's meaning is `minimum_due`. Otherwise it is `'statement'` (`:889`).
  - `minimumDueCents` is added in the same branch when a qualifying `minimum_due` amount exists (`:891`).
- **The change is emitted unless `olderStatement`** (`:893`). It is emitted even when it carries only `kind` and `occurrence` (see "What surprised me").
- **`clear_closure`** is emitted when `expected > 0` and the cycle's `closedBy === 'nothing_due'` (`:897-899`). It is not emitted for `settled_per_statement` or `skipped`.
- **`update_binding {statementSeen:true}`** is emitted when `statementSeen` is false (`:900`).
- **Zero statement.** When `sets && qualifying_zero && !staleBalance`, it emits `set_closure {nothing_due, asOf: statementDate?}` (`:901-904`) plus `endHold` (`:905`, only if the cycle holds `holdEndsAt` or `backupReminderAt`, `:477-480`). The same $0 amount is also written to `expected`.
- **Old open cycles** (`:906-930`). This applies to an explicit `past_due` of 0 (usd) from a template with a `locatorId` and a matching digest, a fresh stamp, `!uncertain` and `agrees`. For each earlier occurrence that is due before `(statementDate ?? ownDue)`, still open, and not `olderThanBalance`:
  - a card bill whose target is `statement_balance`, or an undated statement, gets an `earlier_open` card;
  - otherwise it gets `set_closure {settled_per_statement, asOf}` plus `endHold`.

### Helpers
- **`olderThanBalance`** (`decide.ts:392-395`) returns `restsOn !== undefined && (date === undefined || date < restsOn)`.
  - `balanceRestsOn` (`:380-388`) is the maximum of the cycle's own `statementDate` and `balanceAsOf` (`:365-373`).
  - `balanceAsOf` is the maximum of the stored `balanceAssertion.statementDate` and `closedAsOf`. `closedAsOf` counts only when `closedBy` is `nothing_due` or `settled_per_statement` (`statementClosure`, `:357-359`).
  - A `skipped` closure contributes no date.
  - With nothing stored, nothing is older. This includes an undated statement.
- **Date format and comparisons.**
  - `CivilDate` is a string (`core/types.ts:6`). `isCivilDate` (`core/civilDate.ts:35-37`) validates strict `^\d{4}-\d{2}-\d{2}$` plus a calendar check. The record schema applies it (`records/schema.ts:61-63`; claim `effectiveDate` at `records.ts:108`, cycle date fields at `records.ts:187,198,199`).
  - The engine does not validate dates itself. All comparisons in this path are JS string `<`/`>`/`>=` (`decide.ts:383-389`, `:392-395`, `:640`, `:883`, `:916`; `owner.ts:184`).
  - Equality is never "older". `olderStatement` and `olderThanBalance` use strict `<`. `unclose` compares against `cs.closedAsOf ?? ''` (`:640`).

### The `apply_statement` change type (`types.ts:171-178`)
- **Shape:** `{kind; occurrence; statementDate?: CivilDate; expected?: {amountCents; basis:'statement'|'minimum_due'}; minimumDueCents?}`.
- **Producers:** `decide.ts:874-893` only (enumerated by grep).
- **Application** (`state.ts:142-151`, through `updateCycle` at `:72-81`):
  - If no cycle record exists, `cycleStateOrNew` (`:33-47`) creates one from the host read. It throws if the occurrence is absent from the host read.
  - `statementDate`, when defined, overwrites `cs.statementDate` with no comparison.
  - `expected`, when defined, sets `cs.expected={amount, basis, decisionId:null}` and executes `delete cs.settledAmount` (`:145-148`).
  - `minimumDueCents`, when defined, sets `cs.minimumDue={amount, decisionId:null}`.
  - It does not read or write `balanceAssertion`, `closedBy` or `closedAsOf`. A field absent from the change keeps its earlier value.
  - `decisionId` is always `null` in the engine's in-memory state. No S6 code exists in `src/`.
- **Observers of the written fields:**
  - `cycleFacts` and the combined view (`combine.ts:350-362`);
  - `windowOpens` (`relate.ts:74-76`);
  - `olderThanBalance`;
  - `holdsEmailState` (`displace.ts:44-45`);
  - `move_cycle_state` (`state.ts:27-30`);
  - `matchAmount` (`relate.ts:171-172`);
  - `variableSettlement` (`decide.ts:701-702`).

### Tests that pin it
- `decideStatements.test.ts:23-35` (S-12 A), `:38-50` and `:53-` (window only), `:85-` (S-14), `:103-` (S-15), `:227-278` (S-32), `:280-316` (S-36).
- `reviewCycle11.test.ts:30-43`, `reviewCycle12.test.ts:76-`, `reviewCycle13.test.ts:62-`, `reviewCycle14.test.ts:42-` and its card-target test.
- I found no test asserting the empty-change case or the same-date cases in F-M04.

**Reach:** enumerated for the path (one producer, one applier, grep over all of `src/`). Observed for repro outputs. Derived for the string-comparison claim, which depends on schema validation at the record boundary.

**Coverage:**
- Read `src/engine/{decide,relate,owner,rules,facts,state,types,combine}.ts` at the cited ranges.
- Read `records/{records,schema}.ts` and `core/{civilDate,types}.ts`.
- Grepped `src/**/*.ts` for `apply_statement|statementChanges|olderThanBalance|statementDateOf|expected|owedCents|balanceAssertion`.
- Read tests `decideStatements` and `reviewCycle10-14`.

---

## F-M02 · Writers of `balanceAssertion`, `expected`, `owedCents` (type D)

**`balanceAssertion` shape.** `{amountCents, statementDate: CivilDate (required), decisionId: string|null}`, optional on `CycleState` (`records.ts:199`). The change is `set_balance_assertion {occurrence, amountCents, statementDate}` (`types.ts:179-184`).

### Operations that set, replace or remove it (enumerated by grep, each hit read)

| # | Operation | Where | Entry point | Effect |
|---|---|---|---|---|
| 1 | `set_balance_assertion` applied | `state.ts:152-156` | `applyChanges` (called from `decide` at `:126,133`) | Replaces the whole object unconditionally. The applier does no date comparison. |
| 2 | `pastDueChanges` produces it | `decide.ts:938-939` | A verified past_due claim with outcome reopen, alert or correct (`:603-605`). Rules `R6.past_due.reopen` and `R6.open.alert` (`rules.ts:123,141-144`). | Writes `{past-due amount, statementDate}` only if `statementDateOf(claim)` is defined. |
| 3 | `unclose` produces it | `decide.ts:635-645` (push at `:642`) | `correctionOutcome` (`:956`) for a failed, returned or cancelled claim with outcome reopen. Also `statementClosureAsBalance` (`:398-401`), which is used for a hypothetical state only (`:429`) and is never persisted. | Writes `{0, closedAsOf}` when a statement closure has a `closedAsOf` and no assertion dated on or after it. |
| 4 | `move_cycle_state` | `state.ts:184-199`, `MOVED_FIELDS` at `:27-30` | `displace` with a successor (`displace.ts:60-70`) | Copies the assertion from `from` to `to`, overwriting any assertion on `to`. Deletes it on `from`. |
| 5 | Raw store `put`/`remove` of `CycleState` | `store/kernel.ts:292-345`, `:429-436`, `:460-461` | any `EmailStore.transact` caller | No field rule. Removing the whole record removes the assertion. |

- **Removal.** Nothing removes the assertion except #4 (the from-side) and removal of the whole record (#5). `apply_statement`, `set_closure`, `clear_closure`, `set_settled_amount`, `end_hold` and `set_displaced` never touch it (`state.ts:137-183`).
- **Producers.** `set_balance_assertion` has exactly two producer sites: `decide.ts:642` and `:939`.
- **Where the "older" test lives.** Producer #2 does no comparison of its own. The test is in `pastDueFacts` (`decide.ts:444-469`).
  - If the date is readable and `olderThanBalance` is true, then `contradicts: false`, rule `R6.not_contradicted` fires, and nothing is written.
  - On an equal date it is not older, so a contradicting past due overwrites the assertion (repro F1, F4).
- **$0 past due.** `contradicts = amount > after` (`:467`), so a $0 past due never writes an assertion. Repro F5: an assertion of $20.00 as of 11-01 stays after a newer $0.00 past due dated 11-10.
- **Comparison inputs of `olderThanBalance`.** It compares dates only, never amounts. The dates are max(own `statementDate`, `balanceAssertion.statementDate`, `closedAsOf` when `closedBy` is `nothing_due` or `settled_per_statement`).
- **Readers of the same helpers.**
  - `olderThanBalance` is read at `statementChanges` (`:887`, `:918`) and `pastDueFacts` (`:456`).
  - `balanceAsOf` alone is read by `correctionFacts` (`:424`) and by `statementClosureAsBalance` and `undatedStatementClosure` (`:398-410`).

### Writers of `expected`
- `apply_statement.expected` sets `cs.expected` (`state.ts:145-148`). The sole engine producer is `decide.ts:890`. The basis is only `'statement'` or `'minimum_due'` (`types.ts:176`). It also deletes `settledAmount`.
- `move_cycle_state` copies `expected` over `to`'s value (`state.ts:188-191`).
- Only `move_cycle_state` (from-side, `:194`) ever clears `cs.expected`. `set_closure` and `clear_closure` do not. Repro G1/G2: `expected 0` stays after a reopen. Repro H4: `expected 5000` is stored alongside a still-closed cycle.
- The combined view reads `settledAmount` first, then `cs.expected` (`combine.ts:350-357`).
- `set_settled_amount` is applied at `state.ts:137-141`.
  - Its producer `variableSettlement` (`decide.ts:698-709`) uses basis `'assumed_from_range'` only.
  - It is produced only when the bill amount `varies`, the cycle holds no expected, settled or assertion, and the amount is `in_range_on`.
  - `settledAmount.basis 'user'` and `expected.basis 'whole_bill'` exist in types (`records.ts:189,193`; `combine.ts:32,353`), but nothing in `src/` writes them (unresolved; no app layer exists).

### Writers of `owedCents`
- It is not a `CycleState` field. It is `HostOccurrence.owedCents` (`ports/host.ts:12-13`, BillTap's target), supplied by the host read. The engine never writes it.
- It appears in `CombinedCycle.owedCents` (`types.ts:304`), computed as `f.expected?.amountCents ?? host.owedCents` (`combine.ts:171`).
  - A stored `settledAmount` or `expected` replaces the host figure.
  - A `balanceAssertion` does not.
- It is also read at `combine.ts:247,263` and `decide.ts:708`.

### Entry points and ordering
- **Entry points:** `decide` (`decide.ts:106`), `displace` (`displace.ts:49`) and `applyChanges` (`state.ts:59`). `replay` (`replay.ts`) re-runs `decideUnit` but applies nothing. No scheduler, UI or card-action code exists in `src/`.
- **Within one email:** statement (rank 0), then past_due (rank 1), then the rest. Changes are applied in sequence, so each field ends with the last writer's value.
- **Across emails:** order is arrival order. The strict-older checks make dated writes order-insensitive only for strictly older dates. Equal dates are order-dependent (F-M04).

**Reach:** enumerated for engine writers. Excluded for app-level writers (none exist). Store writes observed as generic only.

**Coverage:**
- Grepped `balanceAssertion|set_balance_assertion|expected|owedCents|settledAmount|minimumDue|closedBy|closedAsOf|closedRedacted|skipped|move_cycle_state` over `src/**/*.ts`.
- Read `state.ts` whole, `displace.ts:30-106`, `store/kernel.ts:292-345`, `store/effects.ts:100-140`, `records.ts:175-235`, `ports/host.ts:1-40` and `app/types.ts:60-100`.

---

## F-M03 · The combined view (type A)

`combinedOf` (`combine.ts:385-389`) combines `findOccurrence` (the host read), `cycleFacts` (`:280-382`) and `combineFacts` (`:95-182`). `combineCycle` (`:267-269`) is the same function over a boxed `EmailCycleView`. Its only reference in `src/` outside tests is the re-export at `engine/index.ts:21`.

### What `cycleFacts` takes from the cycle
- `settledAmount` becomes `facts.expected`, else `cs.expected` does (`:350-357`).
- `balanceAssertion` becomes `facts.balanceAsOf` (`:358-360`).
- `closedRedacted` becomes `closed=details_removed`, else `closedBy` becomes `closed={reason}` (`:361-362`).
- Payments, overlays, `openRedacted.paymentsToCheck`, the scheduled hold, withdrawn payments and `needsPlacing` also feed in (`:281-348`, `:363-381`).
- `statementDate` and `minimumDue` are not read by the combined view.

### `combineFacts` steps
1. **Step 1** (`:97-136`). Payments are built with overlays and flags. Counted payments are non-failed, non-flagged BillTap payments plus accepted email payments not held by a BillTap payment (`heldByBilltap`, `:211-243`).
2. **Step 3, closed** (`:138-146`). If `facts.closed` is defined, the result is `{owed 0, remaining 0, settled true, notYetScheduled 0, totals = sum(counted) (0 if details_removed), basis 'closed'}`.
   - This branch precedes everything else.
   - It ignores `balanceAsOf` and `expected`.
   - Flagged payments are listed but `settled` is true anyway.
3. **Step 5, balance** (`:148-159`), when `balanceAsOf` is defined: `remaining = floor0(assertion + addBack - sum(counted with paidOn > asOf))`, basis `balance`.
   - `addBack` is failed BillTap payments with `paidOn <= asOf` and `failedOn > asOf`, plus non-accepted unlinked email payments with `paidOn <= asOf` and `endedOn > asOf`.
   - This takes precedence over `expected`.
4. **Step 4, expected** (`:160-163`): `remaining = floor0(expected - sum(all counted))`, basis `expected`.
5. **Fallback** (`:164-167`): `floor0(billtapSide(...) - sum(countedEmail))`, basis `billtap`. `billtapSide` is at `:246-264`.
6. **Return** (`:169-181`):
   - `owedCents = expected?.amount ?? host.owedCents`, never the assertion amount.
   - `settled = remaining===0 && flagged.length===0` (`:173`).
   - It also returns `notYetScheduledCents`, `totalsCents` and `basis`.

| Stored on the cycle | owed | remaining | basis |
|---|---|---|---|
| any closure, or `closedRedacted` | 0 | 0 | closed |
| `balanceAssertion` (no closure) | `expected` or `settledAmount` amount, else host `owedCents` | assertion + returns after the statement date - counted payments after it | balance |
| `expected` or `settledAmount` only | that amount | amount - all counted payments | expected |
| none | host `owedCents` | BillTap side - counted email payments | billtap |

**Observed consequence.** With both `expected` and `balanceAssertion` stored and no closure, owed shows `expected` while remaining comes from the assertion. Repro D0: owed 5000, remaining 2000. Repro D2: owed 1500, remaining 2000.

### Consumers, followed to the final consumer
In `src/` the final consumers are engine decisions: outcomes, cards and changes.
- `isOpen` (`relate.ts:67-71`: not `combined.settled`, host `canceled` excluded):
  - feeds the receipt `notOpen` check (`decide.ts:252`, which makes a new receipt ask);
  - feeds the earlier-cycle loop in `statementChanges` (`decide.ts:916`);
  - feeds `owner.ts:249,264,378,542`.
- `isClosed` (`decide.ts:413-417`) feeds `correctionFacts.cycle` (`:421`) and `pastDueFacts.cycle` (`:458,466`). That drives rules `R6.failed.*`, `R6.past_due.reopen` and `R6.open.alert`.
- Coverage (`decide.ts:424-431`) is `combinedOf(state after the correction and closure-as-balance).settled`. It drives `R6.failed.correct|reopen` and `R6.cancelled.*`.
- `pastDueFacts` reads `countedPayments` (`decide.ts:452,464`) to compute `contradicts`.
- `windowOpens` (`relate.ts:74-96`) uses the previous cycle's `settled` and counted payments. That feeds `receiptCycle`, `assignReceipt`, `laterCycle` and `watchEndsFor` (`owner.ts:218,256,265,330,411,543,549`).
- `matchAmount` (`relate.ts:161-190`) uses `remainingCents` for cycles that are statement-backed or have a fixed or unset bill. It feeds the receipt rules and `holdMoney` for the scheduled hold (`decide.ts:275`).
- `notYetScheduledCents`, `totalsCents` and `basis` have no reader in `src/` outside tests.
- **No surface code exists in `src/`.**
  - `combine.ts:3-4` calls `combineCycle` the shared reader for every surface, but only types exist (`app/types.ts:89-96`).
  - So the user-visible figure is specified but not built at this revision.

### Does a $0.00 statement close a cycle, and where?
Yes, by three routes.
1. **Closure.**
   - `statementChanges` writes `set_closure nothing_due asOf` (`decide.ts:901-904`) when `sets && qualifying_zero && !staleBalance`.
   - `state.ts:157-163` stores it. `cycleFacts` sets `closed` (`combine.ts:362`), and Step 3 returns settled with owed 0.
   - Repro A4, D3, H2.
   - An explicit $0.00 past due from a template closes earlier open cycles as `settled_per_statement` (`decide.ts:926`) through the same Step 3.
2. **Balance after a reopen.** `unclose` converts a statement closure into `balanceAssertion {0, closedAsOf}` (`decide.ts:635-645`). Step 5 then yields remaining 0, unless returns fall after `asOf`.
3. **Expected 0 alone.** `expected=0` with no closure and no assertion gives remaining 0, basis `expected`. A statement never writes this combination, because the closure is written with it. It does persist after `clear_closure` (repro G1/G2), but the assertion then takes precedence.

A $0.00 statement does not close the cycle when:
- it is generic, uses a stale template, is uncertain, or lacks agreement, so `sets` is false (`decideStatements.test.ts:38-83`);
- it is older than what the cycle rests on (`reviewCycle11.test.ts:30`);
- it is a $0.00 past due (these never close the past-due cycle themselves).

A stored `closedBy` wins in the combined view over any later-written assertion or `expected`. Repro D3, H3, H4.

**Reach:** enumerated for the function (every branch read) and for consumers (grep). Excluded for surfaces. Figures observed.

**Coverage:**
- Read `combine.ts` whole, `relate.ts:55-215`, `decide.ts:240-270, 300-470, 600-720, 860-931` and `owner.ts:150-270, 535-560`.
- Grepped `combinedOf|combineCycle|combineFacts|cycleFacts|isOpen|isClosed|windowOpens|matchAmount|holdMoney`.
- Read `combined.test.ts:37-178, 415-455`.

---

## F-M04 · Repeated and out-of-order statements (type A)

**Method.** I ran `decide` from the stated state, then `applyChanges`, then `combinedOf`. Setup: a fixed bill owed $100.00, a locator-sourced `due` amount, and a verified accepted signer. "Stored assertion" means `balanceAssertion {2000, 2026-11-01}`. Past-due cases use a second, earlier occurrence, because a single-occurrence bill gives `R6.no_owner`.

### Same statement processed twice (observed)
- **$50.00 dated 10-20, twice (A1/A2).**
  - Both runs emit identical `apply_statement {statementDate 10-20, expected 5000}`.
  - The cycle and combined view are identical both times: owed 5000, remaining 5000, basis expected.
  - `update_binding` appeared on both runs only because my scratch harness reused the original binding view. It is a harness artifact. Application sets `statementSeen` (`state.ts:219-221`).
- **$0.00, twice (A4 then A7).** The `nothing_due` closure is rewritten identically. The combined view is closed.
- **Due-dated statement, twice (B1/B2).** The change has no `statementDate`. The cycle record is created if absent.
- **Past due $30.00 dated 11-20, twice (E1/E2).**
  - Both runs emit an identical `set_balance_assertion` with outcome `alert`.
  - Remaining is 3000 both times.
- **Why this is idempotent.** The writes are assignments of the claim's values, not accumulations (`state.ts:142-156`).
- **Dedupe sits outside the engine.** The dedupe is `R1.copy` when `copyOf` is non-null (`rules.ts:55`). With `copyOf: null` the engine applies the statement again.
- **Same-date, different amount.** A $70.00 statement dated 10-20 after a $50.00 one of the same date replaces `expected` (A3). The later-processed one wins.

### Dated the same day as a stored assertion (D0, D8)
- A $50.00 statement dated 11-01, as `statement` or `sent`.
- `11-01 < 11-01` is false, so it is not stale. It emits `apply_statement {statementDate 11-01, expected 5000}`.
- The cycle then holds both `expected 5000` and the assertion `2000@11-01`.
- Combined view: owed 5000, remaining 2000, basis balance. The assertion wins, and the statement neither changes remaining nor replaces the assertion.
- Same-day past due $25.00 (F1) or $20.00 (F4): not older, so it contradicts and alerts. `set_balance_assertion` replaces the assertion, giving remaining 2500 or 2000.

### Dated before the stored assertion (D1, D7, F2)
- **Statement $50.00 dated 10-20 (D1).**
  - It is stale, so there is no `expected` and no closure.
  - If the cycle has no stored `statementDate`, `olderStatement` is false. `apply_statement {statementDate 10-20}` is still written.
  - The assertion is untouched. Combined: owed 10000, remaining 2000, basis balance.
  - If the cycle already held a later `statementDate`, no change is emitted at all (`:893`).
- **Undated (due-dated) statement (D7).** It counts as older. An empty `apply_statement {kind, occurrence}` is emitted, with no field changes.
- **Past due dated before (F2).** `R6.not_contradicted`, nothing written.

### Dated after the stored assertion (D2, D3, F3, F5, H5)
- **$15.00 dated 11-10 (D2).** Writes `expected 1500` and `statementDate 11-10`. The assertion is neither removed nor replaced. Combined: owed 1500, remaining 2000 (from the assertion), basis balance. Remaining exceeds owed.
- **$0.00 dated 11-10 (D3).** Writes `expected 0` and `set_closure nothing_due asOf 11-10`. Closed branch: owed 0, remaining 0, settled. The assertion is still stored underneath.
- **Past due $30.00 dated 11-10 (F3).** The assertion becomes `3000@11-10`, remaining 3000.
- **Past due $0.00 dated 11-10 (F5).** Ignored. The older $20.00 assertion stays, remaining 2000.
- **After a `nothing_due` closure as of 10-20, with a $50.00 statement dated 10-25 (H5).** Emits `apply_statement` plus `clear_closure`. Result: expected 5000, remaining 5000.

### Related combinations seen while tracing
- `settled_per_statement` closure as of 10-20 plus a same-date $50.00 statement (H4): `expected 5000` is written. There is no `clear_closure` (only `nothing_due` is cleared), so the cycle stays closed with owed 0.
- `skipped` closure plus a $50.00 statement (H3): `expected 5000` is written and the cycle stays closed.
- `skipped` closure plus a $0.00 statement (H2): `set_closure nothing_due` overwrites `skipped`.
- A past due reopen on a `skipped` cycle (H1): emits `set_balance_assertion` plus `clear_closure` (`decide.ts:940` clears any `closedBy`), so `skipped` is removed.
- A past due reopening a `nothing_due` closure, same day or later (G1/G2): the assertion replaces the closure's meaning. `expected 0` stays stored, so owed is 0 and remaining is 2500.

### Tests
- `combined.test.ts:59-66` and `:158-163` cover "the same statement again". They run over stored records through `combineFacts`, not through `decide`.
- `reviewCycle10-14` cover older and newer statements in either order.
- I found no test that does any of these:
  - feeds the same statement through `decide` twice;
  - uses a statement dated equal to a stored assertion, `statementDate` or `closedAsOf`;
  - uses a newer statement over a cycle holding both `expected` and an assertion.
- Searches: `*.test.ts` for again/twice/same/equal date, and fixtures holding both fields. The only fixture with an assertion on another cycle is `reviewCycle16.test.ts:142`.

**Reach:** observed for the listed cases only. One bill shape, locator-sourced amounts, `plainTextAgrees` true, verified accepted signer. Not covered: template amounts with fresh or stale stamps (same write rules, but `sets` differs), card targets, two statements in one email, and cycles with payments.

**Coverage:**
- Read `decide.ts:106-135, 293-304, 357-470, 600-645, 867-946`, `state.ts` whole and `combine.ts` whole.
- Ran repro cases A1-A7, B1-B2, C1, D0-D8, E1-E2, F1-F5, G1-G3 and H1-H5.
- Ran the full `npx jest src/engine`: 420 pass.

---

## Disagreements with the written design (context only; the code is the evidence)
- **Spec 03, `context/specs/BillTap-Email-Payment-Detection/03-Decisions-and-scheduling.md:161`.**
  - It says "processing the same statement again changes nothing". In the cases I ran, re-processing is idempotent on the cycle fields.
  - It says "A newer statement replaces the assertion". In the code, a newer statement does not remove or replace a stored `balanceAssertion`. The assertion keeps governing `remainingCents` (D2).
- **S3 design notes A28 (1), "The user's closures stand" for a statement.** The statement path never clears `skipped`. But `pastDueChanges` clears any `closedBy` on reopen (H1), and a $0.00 statement overwrites `skipped` (H2).

## Cross-mission discoveries
- Cycle balance writes all go through `applyChanges` (`state.ts`), fed only by `decide` and `displace`. There is no app layer yet. So nothing writes `closedBy: 'skipped'`, `closedRedacted`, `settledAmount.basis 'user'` or `expected.basis 'whole_bill'`.
- `expected` and `balanceAssertion` are independent stores. `combineFacts` resolves them by precedence: closed, then assertion, then expected, then host. No operation reconciles them.
- Two dates drive "older".
  - The cycle's own `statementDate` drives window opening and `olderStatement`.
  - `balanceRestsOn` is the maximum, including the assertion and closure dates.
  - `olderStatement` can be false while `staleBalance` is true. A stale statement can then overwrite `cs.statementDate` with an earlier date (D1).

## What surprised me
- An `apply_statement` with no fields is emitted and creates the `CycleState` record through `cycleStateOrNew` (D7, and the no-cycle B cases).
- A newer statement's `expected` coexists with an older assertion that still drives `remainingCents` (D0, D2, D8).
- `owedCents` in the combined view is never the assertion amount, so owed and remaining can disagree, with remaining larger.
- A $0.00 past due never writes anything (F5).

## Partial or trail-cold missions
None are cold. Two limits:
1. No app or S6 layer exists in `src/`, so writers of user-driven fields are unresolved. Reading S6 once it is built would settle them.
2. F-M04 covers one bill shape. Template/stamp and card-target variants share the write rules, but `sets` differs.

## FOLLOWUP.md
None.

## RESULT.md
verdict: complete

## Files written
None, apart from scratch tests in a deleted `/tmp` copy. Nothing was written under the roots or `out/`.
