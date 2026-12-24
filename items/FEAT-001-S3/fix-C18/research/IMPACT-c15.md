# Research report: past-due notices, dated balances and the amount a cycle owes

## 0. How to read this

**Revision read.** `/home/claude/ep-c12` at `9a63d7dda8f396226254044be333b8acb185de43`; status clean, HEAD the same at the end.

**Path abbreviations.** Unless a longer path is given: `decide.ts`, `rules.ts`, `facts.ts`, `combine.ts`, `state.ts`, `relate.ts`, `owner.ts`, `canonical.ts`, `displace.ts`, `replay.ts`, `types.ts`, `allocation.ts`, `index.ts` are under `src/engine/`; `records.ts`, `codec.ts`, `schema.ts` under `src/records/`; `kernel.ts`, `effects.ts`, `memory.ts`, `port.ts` under `src/store/`; `app/types.ts` = `src/app/types.ts`; `host.ts` = `src/ports/host.ts`. Tests are under `src/engine/__tests__/`. "02/03/04/05/07 NNN" is a line of that spec in `context/specs/BillTap-Email-Payment-Detection/`. HANDOFF, 04_DECISIONS, S3-NOTES, D-016 are files in `/home/claude/ep-ref/`.

**Reach words.** *observed* = run on a disposable copy (`/tmp/c15r233`, jest); *enumerated* = every site found by search and read; *derived* = follows from code or text read, not run; *excluded* = searched and absent; *unresolved*.

**Reads beyond the dispatch's list.** `CONTEXT.md` names `src/`, `context/` and the build configuration. I also searched and read excerpts of the application root's `AUTHORITY.md` (the DF-01 line), `decisions/DECISIONS.md` and `decisions/IN-FORCE.md` (D-011 to D-016), and searched `scripts/`. Statements above that rest on those files (notably: D-016 is absent from the app's decision log) come from outside that list. Nothing under any `items/` folder other than this dispatch was opened, and no forbidden source.

**Probe setup.** Bill A, fixed $100.00, cycle K = `bill-A@2026-10-07`, cycle N = `bill-A@2026-11-07`; verified verdict, accepted signer, template binding, fresh stamp, inbox. PD$x@d = past-due claim for $x, statement-dated d. Each `decide` result is applied with `applyChanges`. Payments are seeded as accepted attempts with an allocation on K and confirmation number `CN-<id>`. Probe scripts: `/tmp/c15r233/src/engine/__tests__/zz*`; outputs `/tmp/c15r233/m01.txt`, `m02.txt`, `m07.txt`, `m09.txt`. All probe suites passed. The repo's own test suite and typecheck were **not** run; tests named below were located by search and reading, not executed.

---

## M01. Every route a past-due claim can take

### Path, in order
1. `decide` refuses malformed evidence by throwing: two claims of one kind in one interpretation, or a repeated event index (`decide.ts:130-165,169`). Exit with no proposal.
2. Input is put in canonical order (`decide.ts:171`; `canonical.ts:56-63` sorts a claim's amounts by meaning).
3. Owners are resolved and events cut into units (`decide.ts:82-94,175-197`). With one owner there is a unit per claim; with several, or none, one unit per event, of the kind chosen by a precedence list (`decide.ts:90-93`, `owner.ts:85`).
4. Ownership: a past due resolves like a statement to the first occurrence due on or after its date, else the latest one due before it (`owner.ts:237,250-257`). Then the cycle it concerns is `pastDueCycle`: that occurrence if it is due before the claim date, else the one before it; `null` at the first (`owner.ts:271-275`, `decide.ts:308-311`). `null` means owner "none" (`decide.ts:271-275,686-689`).
5. Facts: `trust`, `mail`, `bound`, `revision`, `owner`, `uncertain`, `agrees` (`decide.ts:264-295`); for one owner, `cycle`, `contradicts`, `dateKnown`, `paymentsHeld`, `probation` (`decide.ts:532-557`). Several/none owners get fixed neutral facts (`decide.ts:294,314-334`).
6. First matching rule wins, in table order (`rules.ts:51-210,217`); `resultOf` maps outcome to result (`rules.ts:234`); `buildProposal` makes changes, cards, effects (`decide.ts:701-753`).

`cycle: closed` = stored `closedBy` set **or** the combined view says settled (`decide.ts:501-505`). `closedRedacted` and a settling payment therefore count as closed; host state `canceled` does not.
`contradicts`: false if the claim is dated and older than what the balance rests on; else `amount > sum(counted payments dated after the statement date)` (that sum is 0 if undated) (`decide.ts:544-555`). "Rests on" = the later of the cycle's own `statementDate`, the assertion's date, and a statement closure's `closedAsOf` (`decide.ts:453-483`). Absent amount reads as 0 (`decide.ts:534`).

### Exit table, in test order
No rule below creates, sets or keeps a hold; holds are only ended (by the reopen/alert arm).

| # | Condition | Rule (`rules.ts`) | Outcome / result | Changes; card; effect |
|---|---|---|---|---|
|0|malformed|— (`decide.ts:158`)|throws|none|
|1|trash / a copy / set aside|R1.trash, R1.copy, R1.set_aside (53-55)|ignore/ignored|none. A copy that was rejected adds reason param (`decide.ts:677`)|
|2|spam and not verified+accepted|R2.spam (57-60)|ignore|none|
|3|duplicated header|R3.duplicated_header (62)|ignore|none|
|4|not bound|R4.unbound (64)|ignore|none|
|—|earlier sender|R4.earlier_sender excludes corrections (66-69)|**does not exit**|a verified past due from an earlier sender proceeds|
|5|owner not none, and (untrusted or probation)|R5.review (76-79)|review/reviewed|single owner: no changes; `failure_unverified` card; `payment_needs_review` (`decide.ts:743-750`). Several owners: card with picker, one effect per bill (`decide.ts:826-834`)|
|6|owner none (no cycle before the date, or no owner)|R6.no_owner (81)|ignore|none|
|7|several bills (or several open cycles)|R6.several (82-89)|reconcile/asked|no changes; `which_payment_failed` card with options; `payment_needs_review` per bill (`decide.ts:799-835`)|
|8|undated (`dateMeaning` due/payment/scheduled), contradicts, and (closed or counted payments held)|R6.past_due.date_unknown (117-121)|reconcile/asked|no changes; `which_payment_failed` card; `payment_needs_review` (`decide.ts:735-742`)|
|9|closed and contradicts|**R6.past_due.reopen** (122-125)|reopen/applied|`set_balance_assertion{amount,date}` if dated; `clear_closure` only if `closedBy` set; `end_hold` if stored instants; card `past_due_after_payments` (actions didnt_go_through, will_pay; high); `payment_reopened` high (`decide.ts:1117-1131`)|
|10|open and contradicts|**R6.open.alert** (139-144)|alert/applied|`set_balance_assertion` if dated; `end_hold` if any; no card; `payment_failed` high (`decide.ts:1133`)|
|11|otherwise|**R6.not_contradicted** (146)|ignore/ignored|none|

The link-correction rules between rows 7 and 10 (`rules.ts:90-138`) cannot match a past due (`linkCorrection`, `rules.ts:30`, covers failed/returned/cancelled only).

**Already true when each named rule is reached** (derived from the order): verified and signer accepted; mail is inbox or spam; bound; not on probation; owner one (or early) with a non-null past-due cycle. Reopen additionally: closed, contradicts, and (from row 8) dated — a closed cycle that contradicts and is undated leaves at row 8. Alert: open, contradicts; it can be undated only when no counted payment is held. Not_contradicted: `contradicts` false.

**Not tested by any past-due rule:** `uncertain` (BillTap unsure), `agrees` (plain-text/HTML agreement), amount source (template/label/generic), stamp freshness, `demoted`, host state `canceled` (`rules.ts:117-146`, `decide.ts:532-557`).

### Observed variations (seed state × amount {absent, $0, $50} × {statement-dated, due-dated}, notice Oct 20; `m01.txt`)
- Amount absent or $0: always R6.not_contradicted, in every seed state.
- $50 dated: no record / no balance / older balance / equal-date balance / `openRedacted` / host canceled → open.alert with assertion, remaining $50. Balance or own `statementDate` newer (Oct 25) → not_contradicted.
- $50 dated on closed `nothing_due` (dated or not), `settled_per_statement` Oct 10, `skipped` → reopen (assertion + `clear_closure`). `settled_per_statement` Nov 1 → not_contradicted.
- `closedRedacted`: rule reopen, card and `payment_reopened` emitted, assertion written, **but remaining stays 0, basis closed** (no `clear_closure`; `combine.ts:364`).
- Settled by a payment dated Oct 15 → reopen; dated Oct 25 (after notice) → not_contradicted.
- $50 due-dated: open cycle without payments → **alert with an empty change list** (also with a newer balance or statement date present); closed or payments held → date_unknown reconcile.

**Tests:** `decideStatements.test.ts:214-318` (not_contradicted, reopen); `decideCorrections.test.ts:70` (open.alert, failed claim); `reviewCycle6.test.ts:39,65` (due-dated); `reviewCycle13.test.ts:48,62` (older/newer); `reviewCycle15.test.ts:52` (past due with no following occurrence); `decideOwners.test.ts:53,209,234` (several bills, receipts). A test pinning a past due on a `closedRedacted` cycle: `reviewCycle18.test.ts:2213,2340` use that guard in capture cases; I did not confirm they assert this outcome.

**Reach:** rules enumerated; matrix observed; spam/probation/trust variations derived. **Coverage:** `decide.ts`, `rules.ts`, `facts.ts`, `owner.ts`, `relate.ts` named functions; grep of tests for `past_due`, `R6.past_due`, `R6.open.alert`, `R6.not_contradicted`.

**Surprised:** an absent amount becomes $0 silently; a due-dated notice can produce an alert that changes nothing; a redacted cycle gets a "reopened" card while still owing $0.

---

## M02. Date and amount of a notice or statement

### Functions
| Function | Input → output | Fallback | Callers |
|---|---|---|---|
|`statementDateOf` (`relate.ts:198-200`)|claim → `effectiveDate` if `dateMeaning` is `statement` or `sent`, else undefined|none|`pastDueFacts` (`decide.ts:535`), `statementChanges` (1043), `pastDueChanges` (1122)|
|`amountOf` (`relate.ts:184-190`)|claim, preference list → first usable amount of the first meaning|undefined|all selectors|
|`usable` (`relate.ts:177`)|currency `usd` and `amountCents` defined; **zero and negative pass**|—|`amountOf`, `anyAmount`|
|`statementAmount` (`relate.ts:208-214`)|minimum_due target: minimum_due, else statement_balance/due; statement_balance target: statement_balance, else due; otherwise statement_balance, due, minimum_due|undefined|statement facts/changes|
|`claimAmount` past_due (`relate.ts:222`)|`past_due` meaning only|undefined|`displayAmount`|
|`olderThanBalance` (`decide.ts:480-483`)|restsOn exists and (date undefined or date < restsOn)|false if nothing rests|`decide.ts:544,1052,1103`|

`effectiveDate` itself is always present (`records.ts:108`, a civil date). An email with no date in its text is represented as `dateMeaning:'sent'` (02 229) and counts as a statement date. Parsing is not in this repository, so which of several dates in an email is chosen is not decided here (excluded). Ownership and cycle selection use `effectiveDate` **whatever its meaning** (`owner.ts:253-254,273`), and so do payment card dates and `watch`-type comparisons; only the balance/statement-date sites filter by meaning.

### Comparison table (claim date D vs "rests on" R)
| | R absent | D<R | D=R | D>R | claim undated |
|---|---|---|---|---|---|
|past-due facts|compare amounts|contradicts false|compare|compare|with R present: older test **skipped** (`decide.ts:544` needs a date); amount compared against all payments as if none are after|
|statement expected (`staleBalance`, 1052-1053)|may set|no|may set|may set|stale if R exists|
|statement date/expected write (`olderStatement`, 1047-1058, against own `statementDate` only)|writes|no change pushed|writes|writes|older if a stored date exists, else writes|
|assertion replace by positive statement (1066)|—|no|no (strict `<`)|yes|no|
|zero past due, earlier cycles (1088,1103)|—|skipped|proceeds|proceeds|uses own due date; cards only|

So the sites do not all use the same R: `olderStatement` reads the own statement date; `olderThanBalance` reads the maximum of three.

### Several amounts and odd values (observed, `m02.txt`)
- Two `past_due` amounts in one claim: the one used is decided by **JSON text order** after sorting by meaning (`canonical.ts:40-60`, tie by stable JSON): {5000, 60000}→5000; {9000, 10000}→10000; {5000, 40000}→40000; {5000, 30000}→30000 in both supply orders. Claim schema allows this (`records.ts:103-107`). No test found.
- Negative, non-USD, or only other meanings (`balance`, `due`): not_contradicted, no changes (negative: `0 - after` is not `> after`).
- `dateMeaning` statement/sent → assertion written; due/payment/scheduled → alert with no changes (open cycle, no payments).
- A statement claim holding `past_due` 0 and 5000 together still counts as a $0 past due (`decide.ts:1079` uses `find` for a zero) and closed K `settled_per_statement`.
- Amounts of other meanings beside `past_due` are ignored by the past-due path.

**Tests:** `reviewCycle5.test.ts:48`, `reviewCycle6.test.ts:39,65` (due-dated); `reviewCycle13.test.ts:48,62` (ordering). Negative / several past-due amounts: none found.
**Reach:** enumerated; value cases observed. **Coverage:** `relate.ts`, `decide.ts`, `owner.ts`, `canonical.ts`, `records.ts`; grep for `statementDateOf`, `olderThanBalance`, `amountOf`; 02 lines 119, 229, 237.

---

## M03. Which occurrence, account and period

**Rules in order.** (1) Candidates come from the event's interpretations' bound bindings whose bill is in the host read (`owner.ts:144-169`). Account rule: the `biller_account` identifiers of **all** the event's claims are pooled; if they hold exactly one distinct value, a binding with a different `accountSuffix` is ruled out, while a binding with no suffix stays; with none or two different values nothing is filtered; `funding` and `unknown` identifiers are ignored (`relate.ts:38-46`, `owner.ts:146-155`). The period is not an input. (2) Per candidate, the event's occurrence is that of the primary claim; a statement with no following occurrence falls back to the past due (`owner.ts:223-231`). (3) On a single-owner event the past-due claim takes `pastDueCycle` of that resolution (`decide.ts:587,603,711`); the statement claim of the same event is owner "none" if its occurrence is due before its date (`decide.ts:583-585`). (4) Several candidates → one `:owner` decision, no writes. The amount is never split.

| Input (observed unless said) | Cycles | Written |
|---|---|---|
|PD$250@Sep 30 or Oct 7 (on/before first due)|none|nothing (R6.no_owner)|
|PD$250@Oct 8 … Nov 7|K|K assertion $250 — the whole figure on one cycle although the bill is $100|
|PD$250@Nov 8 or Mar 1 2027|N (latest due before)|N assertion $250|
|PD$50@Oct 20 then PD$50@Nov 20 (same debt)|K then N|both K and N hold $50 (no link between them; nothing clears K)|
|PD$50 + statement $150 in one email @Nov 1|past due K, statement N|K assertion $50; N expected $150 (both stand; N's $150 is not reduced by K's $50)|
|Later $0 past-due statement|own cycle N; earlier open cycles closed or zero-asserted (`decide.ts:1078-1113`)|see M08|
|Two bills of one sender both reading it|several|no writes; card options are `bill-A@Nov 7` and `bill-B@Nov 7` — **the statement-resolution occurrences, not the previous (past-due) cycles** (`decide.ts:812` uses `r.cycles ?? [r.occurrence]`)|
|Later statement carrying a positive past due from an earlier cycle|previous cycle of the new date only|that cycle's assertion; older cycles untouched (derived)|

Claims carry one account suffix and confirmation number per email claim (02 119); nothing in the engine attributes a past-due figure to a "period" beyond the date rule.

**Tests:** `reviewCycle14.test.ts:125`, `reviewCycle15.test.ts:52`, `decideStatements.test.ts:214-318`, `decideOwners.test.ts:35-110` (suffix rule, receipts) and `:209,234` (several). Amount spanning several cycles, and several-bill past due: none found.
**Reach:** observed for rows marked; account-suffix rule derived from code, not probed with a past due. **Coverage:** `owner.ts:93-275`, `relate.ts:38-46`, `decide.ts:82-94,579-593,799-835`; probe m03.
**Surprised:** the several-bill picker offers the next cycle.

---

## M04. Order of work inside one email and across emails

**Phases.**
1. Canonicalise (`decide.ts:171`). 2. Provisional units from owners resolved against the **starting** state (175). 3. Sort by `compareUnits`: kind rank, event index, effective date, kind, claim JSON (`decide.ts:101-111`). 4. Walk them; the first time an event is met, its owner is resolved again against the **current** state and cached with that state as `selectionState` (188-192). 5. Its units of the current kind (or all, if the re-resolution has none of that kind) are evaluated (193-196). 6. Each proposal's changes are applied before the next unit (`decide.ts:185`), so later units see earlier ones. 7. Units that appeared only on re-resolution run last (198-202). Within a unit, non-past-due secondary claims are re-resolved against the current state; a past due is not (`decide.ts:587`).

Kind rank: statement, past-due, failed/returned, cancelled, received, scheduled, credit (03 39; `claimKey` `decide.ts:79`). Kind rank outranks event index, so **every** event's statement is decided before any event's past due.

**Worked emails (observed, `m01.txt`; K open unless "paid" = $100 payment Oct 15).** Within one email, supply order made no difference in any case.

| Email | Proposals in order | Final |
|---|---|---|
|PD$50 + statement due $0 (Nov 1)|statement: N closed `nothing_due`; past due: alert on K|K $50, N $0|
|PD$50 + statement $150|statement N expected $150; alert K|K $50, N $150|
|PD$50 + statement with $0 past due|statement **closes K** `settled_per_statement` @Nov 1; then past due (same date, not older) → reopen, `clear_closure`, card|K $50; N unchanged|
|PD$50@Oct 10 (event 0), PD$30@Oct 20 (event 1)|alert, alert|$30|
|PD$30@Oct 20 (event 0), PD$50@Oct 10 (event 1)|alert, ignore (older)|$30|
|Same date, $50 idx0 / $30 idx1|alert, alert|**$30**|
|Same date, $30 idx0 / $50 idx1|alert, alert|**$50**|
|PD$50 + receipt $50 (empty cycles)|past due first; receipt then asks `two_cycles`|K $50|
|PD$50@Oct 20 + return (or failure) of the paid $100 dated Oct 22|past due reopens (assertion $50); then return: open.alert, reverses payment|**K $150 on a $100 bill** (= $50 + $100 add-back, 03 161 read literally)|

Across separate `decide` calls, state is what the caller supplies; there is no pass across emails.

**Tests:** `reviewCycle18.test.ts:541,596,1090` (order, caching), `:757-800` (malformed). Two past dues in one call: none found.
**Reach:** phases enumerated; examples observed. **Coverage:** `decide.ts:35-204,579-593`; probe m04.
**Surprised:** which of two same-date figures wins depends on event position.

---

## M05. From cycle state and payments to the amount remaining

### `cycleFacts` (`combine.ts:282-386`)
- Email rows: one per allocation on this cycle that is not suspended, for non-scheduled, non-withdrawn attempts; accepted: live (or merged with a link) allocations (318-323); failed/cancelled: only on the cycle whose allocation last held the attempt (325-328). Scheduled live allocations sum into `scheduled` (311-315). Withdrawn → `withdrawnPayments` (308-310).
- `overlays` of this cycle's host payments (333-344); `toCheck` = `openRedacted.paymentsToCheck` (350).
- `expected` = `settledAmount` (basis user shown as `whole_bill`), else `cs.expected` (353-360).
- `balanceAsOf` = the stored assertion only (361-363). A statement closure's `closedAsOf` is not exported.
- `closed` = `details_removed` if `closedRedacted`, else `closedBy` (364-365). `needsPlacing` only for host-state `open` (370-380); `manualPayments` from recorded pendings (381-384).

### `combineFacts` (`combine.ts:97-182`)
Common: BillTap rows take overlay amount/date; fail on failed overlay or ended linked pair (100-124). Counted = BillTap not failed and not flagged, plus accepted email not held by BillTap (125-135).

| Arm (order) | Condition | remaining | basis |
|---|---|---|---|
|closed (141-146)|`closed` set|0; owed 0; settled true; totals 0 if details removed|closed|
|balance (150-161)|`balanceAsOf`|max(0, balance + addBack − counted dated > asOf)|balance|
|expected (162-165)|`expected`|max(0, expected − all counted)|expected|
|BillTap (166-170, 237-266)|else|max(0, side − counted email); side: reconciled → min(owed, host.remaining + amounts of dead/reduced rows); else 0 if a `settled`-intent payment still settles; else max(0, owed − counted BillTap)|billtap|

`owedCents` = `expected.amountCents ?? host.owedCents` — never the balance (173). `settled` = remaining 0 **and** nothing flagged (175). `notYetScheduled` = max(0, remaining − scheduled). No cap: remaining can exceed owed and expected. `host.amount.kind` (varies/fixed) and `host.state` are not read by `combineFacts`.

**Dependence on the dated figure.** Only the balance arm uses the figure and its date (`balanceCents`, `asOf`, add-back test `paidOn ≤ asOf < endedOn`, subtraction test `paidOn > asOf`). It needs no other cycle state; `expected` and `statementDate` are ignored there except that `expected` still sets `owedCents`. Counted payments, flags, totals and pairing do not depend on it.

### One case per arm (email payment $40 dated Oct 15, K owed $100)
Spec arithmetic first; observed matched in every row.
| Case | Derivation | Observed |
|---|---|---|
|no payment|07 377: 100 − 0 = 100|100|
|payment|100 − 40 = 60|60|
|statement expected $120|07 377: 120 − 40 = 80|80 (owed 120)|
|user settled $30|03 108: 30 − 40, floored (07 379) = 0|0|
|balance $50@Oct 10|07 378: 50 + 0 − 40 = 10|10 (owed 100)|
|balance $0@Oct 20|0 + 0 − 0 (Oct 15 is before) = 0|0|
|closed (skipped)|07 376: 0|0, totals 40|
|redacted|0, out of totals (07 381)|0, totals 0|
|unreconciled host entry $40 intent settled (no email)|07 has no settle-by-date; HANDOFF/04_DECISIONS DD-38, DD-45 let BillTap's settle stand: 0|0, settled|
|reconciled, host remaining $25|DD-38: host remaining authoritative: 25|25; with the $40 email payment 25 − 40 → 0|
|varies bill, nothing else|07 377: 100|100|

**Tests:** `combined.test.ts:38-175` (balance), `:311-690` (expected/BillTap arms, S-47…S-57), `:781+` (settled amount), `:937-1010` (redacted). Balance below a later-dated host entry: covered by S-42/S-45 families.
**Reach:** enumerated; observed. **Coverage:** `combine.ts` in full; 07 374-383.
**Surprised:** `owedCents` and `remaining` can refer to different figures.

---

## M06. Which payments count against a figure dated D (balance arm)

| Payment | paid vs D | later state | Contribution to remaining |
|---|---|---|---|
|counted (host or accepted unheld email)|≤ D|stands|0 (already in balance)|
|counted|> D|stands|−amount|
|failed/cancelled|≤ D|ended > D|+amount (`combine.ts:154-158`)|
|failed/cancelled|≤ D|ended ≤ D|0|
|failed/cancelled|> D|any|0 (was subtracted; now not counted)|
|failed with no `failedOn`/`endedOn`|any|—|no add-back (`failedOn !== null` test)|
|return dated only as sent, sent after D|—|—|engine does not apply it: `dateKnown` false → R6.date_unknown reconcile (`decide.ts:521-523`, `rules.ts:101-103`)|
|scheduled|—|—|not counted; only lowers `notYetScheduled`|
|withdrawn (undo/remove)|≤ D or > D|—|never counted and never added back (`addBack` reads only host rows and `emailPayments`; derived)|
|host entry + email of same amount within 5 days, no changing overlay, or linked|—|—|once, as the host row (`combine.ts:189-234`)|
|linked email whose pair ended|—|—|host row fails with it (101-103); email row excluded from add-back (`linkedTo === undefined`)|
|manual-source email|—|—|counted, never paired|
|flagged (`toCheck`)|—|—|not counted, not subtracted; added back only if also failed after D; `settled` false|
|suspended allocation|—|—|not a row (`combine.ts:303`); listed in `needsPlacing`|

**Observed boundaries** (balance $20@Oct 20, payment $30): paid Oct 19 returned Oct 20 → stays $20; returned Oct 21 → $50; paid Oct 20 (= D) returned Oct 21 → $50; paid Oct 21 returned Oct 22 → $0 before, $20 after. These match 03 161 ("on or before" is in the balance).

**Split allocation (observed).** One $100 payment dated Oct 15 allocated $60 on K and $40 on N, both cycles holding balance $20@Oct 20, returned Oct 22: **K stays $20, N becomes $60**. K's $60 is added back nowhere, because an ended attempt has a row only on the last-held allocation's cycle (`combine.ts:299-309,325`; "last" = greatest id among equals, `allocation.ts`). The engine's own producers allocate one cycle per attempt (`decide.ts:871,894,994,1006`), so a split state is accepted by the types but I found no engine producer of it (user/S6 paths not built). 03 161 does not say how an add-back divides.

**Date of an upgraded scheduled payment (observed).** Scheduled Oct 19, receipt dated Oct 22: `attach_evidence` upgrades it but keeps date Oct 19 (`state.ts:106-114`), so against balance $50@Oct 20 it is treated as already included: remaining $50.

**Later state changes:** accepted → failed moves a row between "subtracted"/"ignored" and "ignored"/"added back" by the table above; a confirm overlay changing amount/date changes the figure used and can move it across D (host rows use the overlay date, 115); a flag removes it; a link merges it.

**Tests:** `combined.test.ts:38-175,224-300,539-575`. Split add-back: none found (grep of `split`, `add.?back` not exhaustive).
**Reach:** predicates enumerated; boundaries and split observed. **Coverage:** `combine.ts`, `allocation.ts`, `state.ts:98-138`.

---

## M07. Expected amount, minimum due, statement date

### Fields and writers
| Field | Own date? | Writers |
|---|---|---|
|`statementDate` (`records.ts:187`)|is a date|`apply_statement` (`state.ts:146`), move|
|`expected{amountCents,basis,decisionId}` (188-190)|**none**|`apply_statement` (147-150), move. Engine basis `statement`/`minimum_due` only (`types.ts:179`); `whole_bill`, `assumed_from_range` accepted by schema, no engine producer|
|`minimumDue` (191)|none|`apply_statement` (151), move|
|`settledAmount{amountCents,basis user|assumed_from_range,decisionId,replacedCents}` (192-194)|none|`set_settled_amount` (139-142), produced by `variableSettlement` only (`decide.ts:842-852`, basis assumed). Basis `user`: no engine producer (S6)|
|`balanceAssertion{amountCents,statementDate,decisionId}` (199)|yes|`set_balance_assertion`, move|
|host `owedCents` (`host.ts:13`)|none|host|

Readers: `cycleFacts` (353-363), `statementHolds` in `matchAmount` (`relate.ts:249-250`), `variableSettlement` (844-845), `windowOpens` (`relate.ts:81-82`), `balanceRestsOn` (468-474), `displace.holdsEmailState` (45-49), `statementChanges` (1047,1059-1066).

`statement`/`minimum_due` basis tells which statement meaning was used; settled vs expected are distinguishable in the record, but in facts both become `expected` and user vs statement is visible only through `basis` (`whole_bill` for user).

### Replacement
| Incoming | statementDate | expected | minimumDue | settledAmount |
|---|---|---|---|---|
|newer statement with qualifying amount|replaced|replaced|replaced only if it has one|deleted (`state.ts:149`)|
|newer statement without qualifying amount (or uncertain, disagreeing, stale stamp)|**replaced**|**old value stays**|old stays|stays|
|same date, different amount|same|replaced (last read wins)|if present|deleted|
|older statement|no change|no change|no change|no change|
|due-dated (undated) statement, no stored date|not set|set|set|deleted|
|due-dated, stored date exists|no change|no change|no change|no change|
|assumed settlement|—|—|—|set only if expected, settled, assertion all absent|

A newer **past due** (assertion date later than the statement) also blocks an older statement's expected (`staleBalance`) but not its date write (observed: PD$50@Oct 20 then statement $120@Sep 20 leaves `{statementDate: Sep 20, balanceAssertion $50@Oct 20}`, no expected).

**Observed records (K).**
```
statement $120 + min $25 @Sep 20 → {statementDate:09-20, expected:{12000,statement}, minimumDue:{2500}}
then statement with no amount @Sep 25 → {statementDate:09-25, expected:{12000}, minimumDue:{2500}}
then (from first) $90 @Sep 25       → {statementDate:09-25, expected:{9000},  minimumDue:{2500}}
then (from first) $90 @Sep 20       → {statementDate:09-20, expected:{9000},  minimumDue:{2500}}
then (from first) $90 @Sep 10       → unchanged
due-dated $90 on empty cycle        → {expected:{9000}}
```
So `statementDate` does **not** reliably date `expected` or `minimumDue`.

**Coexistence.** expected+assertion and settled+assertion coexist (M09 H5). expected+settled: `apply_statement` deletes settled, but `set_settled_amount` does not delete expected, so user-settle after a statement holds both (settled wins in facts; derived). closed+assertion coexist (M09). After a move with a destination record, any source field overwrites, any destination-only field survives, so mixtures of two histories are possible (M11).

**Tests:** `decideStatements.test.ts:16-90`; `combined.test.ts:433,781+`; `displace.test.ts:190,233`. Date moving without the amount: none found.
**Reach:** enumerated; records observed. **Coverage:** grep over `src` for each field name; `decide.ts:1032-1077`, `state.ts:139-158`. Probe m07.
**Surprised:** the date-without-amount case.

---

## M08. Everything that changes whether and how much a cycle owes

| Operation (entry) | Writes | Guards |
|---|---|---|
|Statement (`statementChanges`, `decide.ts:1032-1115`)|statementDate/expected/minimum; `clear_closure` of `nothing_due` and newer `set_balance_assertion` when amount > 0 (1067-1072); zero path (1075-1077); earlier cycles on $0 past due|single owner, verified, unambiguous (R7)|
|Past due (`pastDueChanges`)|assertion, `clear_closure`, `end_hold`|M01|
|Receipt auto (`autoChanges` 854-902)|attempt, allocation, maybe assumed settlement, `end_hold`; or upgrade; or overlay on user entry|R9|
|Scheduled (`scheduledChanges` 974-1012)|scheduled attempt, allocation, `set_hold`, reschedule|no effect on remaining, only scheduled|
|Failed/returned/cancelled (`correctionOutcome` 1137-1145)|status, reverse allocations, failed overlay; on reopen `unclose` (761-771)|R6|
|Ignored duplicates of scheduled/ended (715-717)|`attach_evidence` only|verified|
|Credit|none (ask card only, `rules.ts:70-74`)||
|Displacement (`displace.ts:51-117`)|reallocate + `move_cycle_state`; or suspend + `set_displaced`|lineage, open window|
|Host changes|input only: owed, remaining, payments, state; no engine writes||
|User answers / edits, redaction, Disconnect, Delete email data|**no engine or app code here** (`app/types.ts` declares only); spec 04 31-32, 07|—|
|Sender change|no change to stored cycle facts found|—|

### Closures by kind
| Kind | Maker | Dated | Exits |
|---|---|---|---|
|`nothing_due`|own-cycle $0 statement amount (`decide.ts:1076`)|`closedAsOf` = statement date if known|positive statement (1069); past-due reopen (1124); correction reopen (`unclose`); move|
|`settled_per_statement`|$0 past due on earlier cycles (1111)|same|past-due reopen; correction reopen; move. Not lifted by a positive statement (only `nothing_due`, 1068)|
|`skipped`|no engine producer (schema `records.ts:195`; `Change` cannot express it, `types.ts:191`)|no|past-due reopen, correction reopen, move|
|`closedRedacted`|no producer here (spec 04: Delete email data)|no|only `move_cycle_state` (sets source false, copies the flag)|

**`zeroStatementChanges`** (`decide.ts:1016-1030`): undated → `set_closure` + `end_hold`. Dated → build a hypothetical with closure cleared and a $0@date assertion; if remaining is 0, set the closure (plus the zero assertion only when `replaceAssertion`); otherwise do not close: lift an older-dated statement closure and write the $0 assertion (D-014, `decisions/DECISIONS.md:286`).
- Own cycle: called when the statement's chosen amount is 0 and not a same-figure repeat (1064-1065,1075).
- Earlier cycles (1078-1113): needs template past-due locator, matching digest, fresh stamp, not uncertain, agreeing; occurrence due before the statement date, not canceled. Already settled: maybe record a $0 assertion (not for statement_balance cards, not closed/redacted, counted payments, older R) and stop. Older than R: skip. statement_balance card or undated: `earlier_open` card, no writes. Else zero path.

**Notice read after a closure.** Dated **before** it: for a dated statement closure, `olderThanBalance` → not_contradicted (observed, closure@Nov 1 vs notice Oct 20). Dated **on or after**: reopen (observed). `skipped` and undated closures have no date, so any dated positive notice reopens. An own-statement `statementDate` also counts toward R.

**Tests:** `decideStatements.test.ts:16-318` (S-12, S-14, S-15, S-28, S-32); `reviewCycle18.test.ts` S-75…S-79 (from :2052; zero-path); `displace.test.ts:82-260`.
**Reach:** enumerated for engine operations; S6 operations specified only. **Coverage:** all `kind:'set_closure'|'clear_closure'|'set_balance_assertion'|'set_settled_amount'` sites in `decide.ts`; `state.ts`, `displace.ts`; grep `closedBy|closedRedacted|balanceAssertion|closedAsOf` across `src` excluding tests.

---

## M09. Same facts in different orders

All on the probe setup. "F" = verified return, confirmation-number tied unless said; a return is only ordered after its payment (a failure read before its payment depends on `reportedFailures`, an S6-supplied input, `types.ts:61-70`, not exercised). Payments are seeded, not decided. Full per-order proposals: `/tmp/c15r233/m09.txt`.

**Spec basis used.** 03 161 and 07 378: the newest statement figure is the balance on its date; add back earlier payments that ended after it; subtract later counted ones; a newer statement replaces. D-014: the $0.00 statement is a $0 balance as of its date. Where the proposed D-016 (governing ref, **not** recorded in the app's decisions) would change the figure it is shown.

| History (inputs) | Orders | Code final remaining | Spec derivation | Orders agree? |
|---|---|---|---|---|
|H1a email pay $100 Oct 15; PD$50 Oct 20; Z($0 past due) Nov 1; F Nov 5|12|100|0 + 100 − 0 = 100|yes|
|H1b host entry $100 Oct 15; PD$50 Oct 18; Z Oct 21; F Oct 22|6|100|0 + 100 = 100|yes|
|H1c email pay $100 Oct 25 (after notice); PD$50 Oct 20; Z Nov 1; F Nov 5|12|100|100|yes|
|H1d host entry $100 Oct 25; PD$50 Oct 20; Z Nov 1; F without number Nov 5|6|100|100|yes|
|H2 H1a + standing $30 Oct 25|60|100|03 161 literal: 0+100−0 = 100 ($30 is before Nov 1). D-016: min(100, 100−30) = **70**|yes (code ≠ D-016)|
|H2b H1a + standing $50 Oct 25|60|100|literal 100; D-016: min(100, 50) = **50**|yes (code ≠ D-016)|
|H3 PD$50 Oct 10, PD$30 Oct 20, Z Nov 1|6|0, closed|newest is $0: 0|remaining yes; **stored assertion differs**: $30@Oct 20 (3 orders), $50@Oct 10 (1), none (2)|
|H3b H3 + pay $40 Oct 15|24|0|0|same split (12/4/8)|
|H4a two PD$50 Oct 20, Z|6|0|0|remaining yes; assertion present (4) / absent (2)|
|H4b PD$50 and PD$30, both Oct 20, no Z|2|**30 or 50 (last read wins)**|**not stated** by 03/07|**no**|
|H4c H4b + Z|6|0|0|remaining yes; assertion $30 / $50 / none|
|H5a statement $120 Sep 20; PD$50 Oct 20; Z Nov 1|6|0|0|remaining yes; stored expected $120 only when the statement is read first|
|H5b user settled $120 (seeded); PD$50; Z|2|0|0|yes; assertion present/absent|
|H5c statement $120; pay $120 Oct 15 returned Nov 5; PD$50; Z|60|120|0 + 120 = 120|remaining yes; expected stored (20) / absent (40)|
|H5d user $120; pay $120 returned; PD; Z|12|120|120|yes|
|H6 Z Nov 1, then older PD$50 Oct 20 (and reverse)|2|0|0|yes; assertion absent vs $50@Oct 20|
|H6b statement $0 **due** Oct 5 on K, PD$50 Oct 20 (both orders)|2|50|newer replaces: 50|yes; expected $0 stored only if the $0 statement is first|
|H7 07 383: two $50; PD$20 Nov 1; $10 Nov 3; return of one $50 **Nov 4**|20|60|20 + 50 − 10 = 60|yes|
|H7 same, returned **Oct 28**|20|10|20 − 10 = 10|yes|
|H7c same notice twice|30|10|10|yes|
|H7d $0 past-due statement Oct 10, then PD$89.99 Oct 20|2|89.99|89.99 (05 230)|yes|
|H8 PD$20 Oct 20; pay $30 Oct 25; return of it Nov 5|3|**20** (PD>pay>F, pay>F>PD) or **100** (pay>PD>F)|20 − 30 → 0 while it stands; the payment is after the statement, so its return leaves 20|**no**|

**H8 mechanism:** read after the $30 payment, the notice is not_contradicted ($20 ≤ $30, `decide.ts:552-555`) and nothing is stored; after the return the cycle falls back to the $100 bill. H4b mechanism: equal date is not older (`decide.ts:482`), assertion overwritten (`state.ts:154-157`).
**H1–H2 orders F before Z or PD:** intermediate states reach $150 (e.g. PD then F before Z) and are replaced by Z's $0 balance plus add-back.
**D-016 note.** Its closing clause (the $0.00 never leaves less than a biller figure "worked as a balance of its own date") can be read to give, for PD$50 Oct 20: H1a 50+100 = 150; H2 50+100−30 = 120; H2b 50+100−50 = 100 — above the cap in its first clause. Both readings are reported; the code implements neither a cap nor such a floor (`combine.ts:150-161`).

**Tests:** permutation harness `permute.ts`; `reviewCycle18.test.ts:475-640,2307` (one pinned order dependence on a sent-dated return). H4b and H8 orders: none found.
**Reach:** observed for listed histories only; no closure of the class. **Coverage:** probe `zz9.test.ts`; 03 161, 07 374-383, 05 230.

---

## M19. What the governing texts say

| Topic | Text (faithfully restated) | Conditions / exceptions |
|---|---|---|
|Past due as balance|03 161: a verified statement's past-due amount is the remaining balance on the statement date; the cycle then owes it less payments effective after; earlier ones never subtracted again; re-processing changes nothing. 03 19 defines "balance assertion" likewise. 07 205 (`balanceAsOf`)|verified; 03 160: counts only against payments before the date; unreadable dates → Ask; a statement never marks a payment failed|
|Return after statement|03 161 and 07 378: return dated after adds back; on/before is already in|sent-date-only: on/before if sent then; if sent later → Reconcile. 05 329 (SYNC-35), 05 286 (CYC-41)|
|07 step 5|07 378: balance + earlier payments that failed after − counted payments after; without a balance, step 4 (07 377: expected, else owed − adjustment) less counted|closed state first (07 376); floor 0 (07 379)|
|Worked example|07 383: two $50 and Nov 1 $20 → 20; $10 Nov 3 → 10; repeat → 10; $50 returned Nov 4 → 60; Oct 28 → 10|07 545, 558 (exercises 20, 33)|
|Late failure notices|05 441 (MN-04): a late failure for one payment never reopens a bill that another payment covers|D-016 applies it over 03 161 read literally, for a $0.00 balance|
|Arrival order|03 21: each claim keeps three times; arrival order never decides what happened to the money||
|Processing again|03 161, 07 383; 02 114 (a processed message is skipped; a copy reuses the result and applies no effects); 07 362 (repeated decision ID → already applied); 04 replay promises (~205-209)||
|Weaker evidence|00 69 (principle 4): may warn or ask, never changes the bill on its own; 03 31-32: a weak link can only make a receipt more cautious, never suppresses a failure or past due; 03 45: unverified or probation → Review; 02 142: from spam only verified corrections||
|$0.00|03 149: $0 past due closes an earlier cycle settled per statement, a later past-due reopens it; statement_balance cards ask. 02 196: a $0.00 masks a past-due phrase. 02 201: past due above $0 counts for the previous cycle. 05 438 (MN-01)|D-014 (app `decisions/DECISIONS.md:286`); D-016 (ep-ref only)|
|Old figure after a new one|03 161 "newer replaces the assertion" (no statement about retaining the old one). D-012/D-013 (`decisions/DECISIONS.md:250,270`): newer statement amount becomes the balance as of its date when the cycle already rests on an earlier figure; same date and figure changes nothing; other same-date conflicts are left to a ticket (T-X15). 03 108: a settled amount replaces other bases; later changes are "new recorded decisions". 04 209: old decisions are never rewritten|Retaining the replaced figure **on the cycle**: not stated|
|User amount vs biller figure|03 108: a user's "whole bill" settled amount replaces all expected bases; only a later verified statement or a user correction changes it. 07 377-378: a past-due balance, when set, takes the place of step 4, which includes that amount — so in the arithmetic the balance outranks it. D-016: for a $0.00 balance, the user's amount is "the cycle's own amount" that caps. 04_DECISIONS DD-25 (:100): "Yes, I paid" never takes its amount from the email|No sentence ranks a user amount given **after** a balance against that balance: not stated|

**Disagreements found:** 03 161 literal vs MN-04 (D-016's reason); D-016 present in ep-ref but absent from the app's `DECISIONS.md`/`IN-FORCE.md` and `src` (grep: 0 hits); D-016's two clauses (M09 note); 04 194 lists `closedBy` as `settled_per_statement` only, while code also has `nothing_due`, `skipped` (`records.ts:195`).
**Reach:** located text enumerated by grep; absence claims cover the searched terms only. **Coverage:** specs 00-05, 07 (grep for past due, balance, newer/older, reopen, $0.00, user/settled; cited passages read); `/home/claude/ep-ref/` 04_DECISIONS, D-014, D-016, HANDOFF, S3-NOTES by grep and excerpts (not read in full); `context/`, `decisions/DECISIONS.md`.

---

## M10. Change kinds

19 kinds (`types.ts:111-214`). "Cycle" = touches `CycleState`.

| Kind | Fields (beyond kind) | Producer (`decide.ts` unless noted) | `applyChanges` (`state.ts`) |
|---|---|---|---|
|create_attempt|local, billId, bindingRevision, amount, date, source, lifecycle, confirmation?, scheduleId?, evidenceIds, noticeSentAt?|890, 1000|87-97|
|reschedule_attempt|attempt, amount, date, observationId, noticeSentAt?|984|98-105|
|attach_evidence|attempt, observationId, upgrade?, confirmation?|716, 864|106-115|
|set_attempt_status|attempt, lifecycle, endedOn, observationId, linkedPaymentId?|408-411|116-123|
|allocate|local, billId, attempt, occurrence, amount|871, 894, 994, 1006|124-129|
|reverse_allocation|allocationId, at|413, 988|130-132|
|suspend_allocation|allocationId, at|`displace.ts:90`|133-135|
|reallocate|allocationId, occurrence|`displace.ts:76`|136-138|
|**set_settled_amount** (cycle)|occurrence, amount, basis, replacedCents|851|139-143: decisionId null|
|**apply_statement** (cycle)|occurrence, statementDate?, expected?, minimumDueCents?|1039-1058|144-153: deletes settled if expected|
|**set_balance_assertion** (cycle)|occurrence, amount, statementDate|1021, 1071, 1098, 1123, 768|154-158: overwrites|
|**set_closure** (cycle)|occurrence, closedBy (2 values), asOf?|1019|159-165: deletes `closedAsOf` if no asOf|
|**clear_closure** (cycle)|occurrence|764, 1022, 1069, 1124|166-171: deletes closedBy, closedAsOf|
|set_hold (cycle)|occurrence, attempt, scheduledOn|995, 1008|172-174: **writes nothing**|
|**end_hold** (cycle)|occurrence|`endHold` 565-568; `displace.ts:92,112`|175-182: only if instants exist|
|**set_displaced** (cycle)|occurrence, at|`displace.ts:92,112`|183-185|
|**move_cycle_state** (cycle)|from, to, at|`displace.ts:77`|186-201|
|put_overlay|local, billId, paymentId, status, failedOn?, evidenceIds|417, 427, 882|202-220: inherits amount/date; replaces same-class overlay|
|update_binding|bindingId, set|1074|221-223|

**Validation / ordering in `applyChanges`.** Applied sequentially in list order (`state.ts:84`); input and output canonicalised (51, 227). Cycle writes to a missing record create one from the host read; a key absent from the host **throws** (34-47, 75). `end_hold` and `move_cycle_state` with no source record do nothing (176, 188). Unknown attempt/allocation ids are silently no-ops (`map`). No value validation. An **unnamed kind** falls through the `switch` with no `default` and no `never` check: silently ignored (85-224).

**Other sites (enumerated).**
| Site | Behaviour, incl. unnamed kind |
|---|---|
|`types.ts:214`, `index.ts:5`|`ChangeKind` type exported; no lists|
|`decide.ts:185,517,1023`|apply lists (hypotheticals use index −1); unnamed ignored via `applyChanges`|
|`decide.ts:714-753`|switches on **outcome**, not change kind|
|Stores / codec (`records.ts`, `kernel.ts`, `effects.ts`)|no `Change` type; `Decision` has no `changes` field (`records.ts:134-151`); nothing to filter or serialize|
|`replay.ts`|returns a whole proposal; does not apply changes|
|`app/types.ts`|no reference|
|tests: `fixturesA.ts:378-413` (`kinds`, `changesOf`, `theChange`, `expectNoChangeOfKind`, `namesOf`)|generic filters; `namesOf` branches on specific fields (read at function level only); `expectChangeKinds` (383) compares the whole list, so an extra kind fails those tests|
|`scripts/`|grep for kind names: none|
|Docs: HANDOFF ~404-407 and S3-NOTES:376-385|list the kinds; both omit `clear_closure`, `set_displaced`, `move_cycle_state`, `reschedule_attempt`, and name some kinds the engine never produces (HANDOFF: `create_pending_manual_payment`, `supersede_decision`, `put_card`, …)|

No compile-time exhaustiveness over `Change` exists. **Tests:** `expectChangeKinds` uses in `decideStatements`, `decideOutcomes`, `decideOwners`, `decideCorrections`. A test for an unnamed kind: none found.
**Reach:** enumerated. **Coverage:** grep for `ChangeKind`, `c.kind`, `changes` over `src/**` and `scripts/`.
**Surprised:** `set_hold` is carried but applies to nothing.

---

## M11. The `CycleState` record

**Shape** (`records.ts:184-201`; unknown and missing fields are codec errors, `schema.ts:135,141`): required `occurrence` (key), `billId`, `dueDate`, `closedRedacted` bool, `cycleRevision`, `planRevision`, `planDigest`; optional `statementDate`, `expected`, `minimumDue`, `settledAmount`, `closedBy`, `closedAsOf`, `balanceAssertion`, `openRedacted{paymentsToCheck[]}`, `holdEndsAt`, `backupReminderAt`, `displacedAt`. Cents are safe integers (negatives allowed, `schema.ts:51`); instants are canonicalised on decode (68).

| Site | What it does with unnamed/optional fields |
|---|---|
|create: `cycleStateOrNew` (`state.ts:34-47`)|minimal record, revisions 0|
|copy: `updateCycle` (74-82)|spread; preserves all|
|apply arms (139-201)|touch named fields only|
|move: `MOVED_FIELDS` (28-31,186-200)|list: statementDate, expected, minimumDue, settledAmount, closedBy, closedAsOf, balanceAssertion, closedRedacted, openRedacted, holdEndsAt, backupReminderAt. **Not** displacedAt. A field not listed stays on the source. `satisfies` checks names, not completeness|
|canonical: `canonicalCycles` (`canonical.ts:22-27`, used at 110-122)|spread; sorts cycles by occurrence; sorts `paymentsToCheck` as text, **duplicates kept**; absent `openRedacted` stays absent (an empty list stays empty and present)|
|displace (`canonical.ts:144-152`, `displace.ts:56`)|sorts copy by occurrence; `holdsEmailState` (45-49) ignores `closedRedacted`, `openRedacted`, `displacedAt`|
|`cycleFacts` (`combine.ts:350-365`)|rebuilds facts field by field; drops statementDate, minimumDue, closedAsOf, holds, displacedAt|
|codec (`codec.ts:15-24`)|strict; `JSON.stringify` of checked value|
|change detection (`effects.ts:35,43,50-60,124-128`)|per top-level field by `JSON.stringify` (key-order sensitive); revisions are managed, `dueDate` bookkeeping|
|kernel (`kernel.ts:459-504`)|removal leaves revision floors; raises `cycleRevision` by 1|
|context snapshot (`decide.ts:1148-1175`)|whole canonical state copied into decision inputs|
|compare (`decide.ts:1151`)|`stableStringify`|

**Move, without destination record** (observed; source has assertion $50@Oct 20, `holdEndsAt`): destination is a new record with `cycleRevision` 0, `closedRedacted` false, the assertion and hold; source keeps identity, revisions, `closedRedacted:false`, `displacedAt`.
**Move, with destination** (destination had `closedBy nothing_due`@Oct 5, `expected 0`, `statementDate` Oct 5, `closedRedacted true`, revision 4): result = destination revisions + `closedBy`, `closedAsOf`, `expected`, `statementDate` (destination) + assertion and hold (source) + **`closedRedacted:false` (source's false overwrites destination's true)**. Its view: closed, remaining $0 — the moved $50 balance is masked. Field-level merge, no conflict test.

**Does anything retain a replaced dated figure?** On the cycle: no — assertion, expected, minimum and statementDate are single slots, overwritten. Reachable elsewhere: (a) each proposal's `inputs.context.state` holds the pre-unit cycle, and `interpretations` holds the incoming claim (`decide.ts:1148-1175`), so a later decision's inputs include the earlier figure — only if a caller persists `inputs` (no built writer); (b) the specified `Decision` records keep claims/inputs and are never rewritten (04 209); (c) `Claim` records (schema `records.ts:100-110`). `decisionId` on the cycle's figures is always written `null` by the engine (`state.ts:141,148,151,156`).

**Tests:** `displace.test.ts:190,233`; `reviewCycle18.test.ts:111-440,613`; `src/records/__tests__/codec.test.ts`; `src/testing/storeSuite.ts` (CycleState raises). Move onto a destination with conflicting fields: none found.
**Reach:** enumerated; moves observed. **Coverage:** grep `cycles`, `CycleState`, `...cs` in `src` non-test.

---

## M12. Repeating and withdrawing

**Keys built here.** Claim/decision unit: `eventIndex:kind` or `eventIndex:owner` within one call (`decide.ts:88,93`); uniqueness enforced (130-165). Copy: `copyOf` input → R1.copy (`decide.ts:219`, `rules.ts:54`); who detects a copy is outside this repo (02 114). Store: a commit whose decision IDs all exist with the same content digest returns `already_applied`; same ID other digest → `email_changed` (`kernel.ts:~196-209`). `ProcessedMessage` is keyed (account, message, location) — specified, record kind exists; no pipeline here. `decide` itself has **no** memory of having seen a message.

**Repeats (observed, PD$50@Oct 20 applied first).**
| Repeat | Result |
|---|---|
|same notice, cycle open|alert again: same assertion rewritten, `payment_failed` again|
|after the cycle was marked `skipped`|reopen again, card again|
|corrected to $30, same date|alert, assertion $30|
|corrected to $0 same date, or re-dated earlier|ignored; $50 stays|
|later date, $10|alert, $10|
|after a later $50 payment: repeat, or corrected $30|ignored; assertion $50 stays, remaining 0|
So a corrected reading can raise or lower only while it still "contradicts"; it can never remove an assertion. After an interruption before commit, a re-run is a fresh call on the unchanged state (derived).

A repeated **statement**: same date and figure changes nothing financial (`sameFigure`, `decide.ts:1064-1065`); `apply_statement` is re-pushed with identical values.

**Withdrawal.** No engine change kind or code removes `balanceAssertion`, `expected`, `minimumDue`, `statementDate` or `settledAmount` for deletion, redaction, set-aside, "wrong", unbind, replacement or probation (only move, and `apply_statement` overwriting settled; closures via `clear_closure`). Set-aside/trash/copy only stop **new** decisions (`rules.ts:53-55`). Earlier sender: non-correction claims ignored, corrections still act (`rules.ts:66-69`). Probation: corrections go to Review. Specified only (not built): Disconnect keeps cycle state (04 ~221), Delete email data removes email payments and overlays and marks closed cycles redacted, open reopened cycles keep only payments to check (04 32, ~222); HANDOFF DD-26 never re-decides applied/ignored decisions.

**Provenance.** No cycle field names an email. Each dated/financial field has a `decisionId` slot but the engine writes `null` (S6 expected to fill; not built); `closedBy`, `statementDate`, `closedAsOf` have no slot at all (`records.ts:184-201`).

**Tests:** `combined.test.ts:59,158` (same statement again); `reviewCycle18.test.ts` R6.same families. Repeat past-due through `decide`: partly (S-40 pins arithmetic only). Withdrawal of a figure: none found.
**Reach:** built behaviour observed/enumerated; withdrawal = specified only; rule/template change re-reading = **unresolved** (no parser here; replay reproduces stored claims only, `replay.ts:31-59`). **Coverage:** grep `copyOf`, `already_applied`, `delete cs.`; 02 114-116; 04 29-32, 205-231.

---

## M13. Stored cycles and stored decisions

| Container | Schema | Writer / reader here | Version rule |
|---|---|---|---|
|`CycleState` table|`records.ts:184-201`|`StoreKernel` (`kernel.ts`) over `MemoryStorage` maps (`memory.ts:10-55`); only tests write cycles|`SCHEMA_VERSION = 1` (`records.ts:11`); no migration code found|
|`Decision.inputs`|`json` (`records.ts:151`)|no production writer|envelope `{version:2,facts,context}`|
|`DecisionProposal` in memory|`types.ts:287`|`decide`; `replay`||
|Decision context|`types.ts:256-285`|`contextOf`; `decodeDecisionInputs` (`replay.ts:77-87`)|exact keys; inner cycle records **not** validated (arrays only, 68-72)|
|`Card`|`records.ts:153-158`|tests only||
|`StoreMeta.cycleFloors`|StoreMeta schema|kernel|keeps revisions of removed cycles|
|Fixtures|`fixturesA/B.ts`, `syntheticS71.json`|tests||

**Lifecycle.** Absent → `cycleStateOrNew` in memory (store: a raise of an occurrence without a record throws, `kernel.ts:494-499`); created/updated through `transact`; older shape or unreadable → `decodeStored` throws `SchemaError` (`codec.ts:19-23`): a missing required field or any unknown field rejects; missing optional fields are fine; removed → floors kept; recreated starts above them. No reset/migration function found. Replay: version ≠ 2 throws (`replay.ts:33`); the version does not encode the cycle's shape, and added optional cycle fields would pass `stateShape` unchecked.

**Persistence to a device.** No SQLite or other durable store exists (`memory.ts` only; kernel comment names `SqliteEmailStore`, not present). **Produced shapes:** all are *producible* in memory/tests; none *observed* in real use. History: `statementDate` and `closedAsOf` were added after the S2 base (commits d5667a3, 7f8cd93); inputs version 2 arrived in 1e2e58c. **Records in use:** `AUTHORITY.md:48` and `context/MODULE.md:58` record DF-01 (2026-12-07): this repository has saved no payment-decision records outside tests, and says nothing about the earlier BillTap implementation or its users.
**S6 writer:** does not exist here (`src/app` has only `types.ts`). Contract given: apply each proposal's changes with the same list and `applyChanges` semantics, rename provisional ids, commit decision, payments, cycle state, events, pending payment and processed mark in one guarded transaction (07 351-360; S3-NOTES:376-385, :459; HANDOFF ~404, S6 at :986).
**Size / pruning:** no limit on per-cycle data; no pruning code (`effects.ts`, `kernel.ts`); spec 04 231 prunes read log, processed messages, delivered effects after 120 days, not cycles. Decision inputs carry whole canonical state (size unbounded by code).

**Tests:** `codec.test.ts`, `store/__tests__/kernel.test.ts`, `storeSuite.ts`; `reviewCycle18.test.ts:476-640` (replay).
**Reach:** enumerated; history from `git log` on `src/` only. **Coverage:** `src/store`, `src/records`, `replay.ts`, AUTHORITY (by grep), context/MODULE (by grep).

---

## M14. Proposals by outcome to the final consumer

**Built consumers of a proposal:** (1) `decide` applies `changes` to its working state (`decide.ts:185`); (2) tests; (3) `replayProposal` rebuilds one (`replay.ts:31-59`). Nothing else reads `outcome`, `cards`, `effects`, `candidates` or `result`. `effects.ts:133-137` reads a stored `Decision`'s `result`: money results (`applied`, `held`, `resolved_by_user`, 47) raise the occurrence's `cycleRevision`; **no built code creates a Decision from a proposal**.

| Outcome (result) | Empty changes produced | Non-empty produced | Built consumer keys on |
|---|---|---|---|
|ignore (ignored)|most rules|**yes**: `attach_evidence` for R8.same_payment and R6.already_ended when verified with an attempt (`decide.ts:715-716`)|changes list only|
|auto (applied)|possible (R9 branches returning early, 859, 880, 888)|yes|changes|
|ask (asked)|yes|no|—|
|pending (held) / notice (asked)|notice can be empty (unverified)|yes|changes|
|statement (applied)|yes (older statement, 1058)|yes|changes|
|reopen (applied)|past due: dated always has assertion; (undated reopen cannot occur for past due, M01)|yes|changes|
|correct (applied)|not observed|yes|changes|
|alert (applied)|**yes**: undated past due on open cycle without payments|yes|changes|
|reconcile (asked)|always|no|—|
|review (reviewed)|always|no|—|
|autopay_assumed (applied)|always (`decide.ts:751-752`); no rule in the claim table produces it|no|—|

Types allow every outcome with any list; `applyChanges` treats all alike. An empty-change `alert` still has result `applied`, so **if** stored as a Decision with an occurrence it raises the cycle revision though nothing on the cycle changed.

**Specified, not built:** history/audit (Decision records, read log), cards (`CardSpec` → `Card`), notifications/monitoring (effects; 07 354-360, 03 monitoring events), counters (misses), retention (04 231), S6 applying changes (S3-NOTES:459).
**Constraining tests:** `expectChangeKinds`/`expectNoChangeOfKind`/`expectDecision`; `decideOutcomes.test.ts:306,438,600` (attach only). An invariant "ignore ⇒ empty" is not asserted anywhere (none found).
**Reach:** enumerated for `src`. **Coverage:** grep `.changes`, `.outcome`, `result` in `src` non-test.

---

## M15. `EmailCycleFacts` and `EmailCycleView`

| Field | Facts (`combine.ts:15-44`) | View (`app/types.ts:67-103`) extra |
|---|---|---|
|emailPayments[] (required): ref, amountCents, paidOn, source, status, endedOn, linkedTo?|✓|card, undoUntil, link (required); ref typed `EmailPaymentRef`|
|overlays[] (req): paymentId, status, amountCents?, paidOn?, failedOn?|✓|link|
|toCheck (req)|✓||
|expected? {amountCents, basis}|✓|decisionRef, link|
|balanceAsOf? {amountCents, asOf}|✓|decisionRef, link|
|closed? {reason}|✓|link|
|scheduled? {amountCents, on}|✓||
|pendingUserPayment?|—|view only|
|revision (req)|✓||
|needsPlacing?[]|ref, amountCents, paidOn, source|+card|
|manualPayments?[], withdrawnPayments?[]|✓|✓|

**Producers:** facts — `cycleFacts` (`combine.ts:282-386`), test literals (`displace.test.ts:197`, `fixturesB.ts`). View — **no production producer**; only `toView` (`fixturesB.ts:135-151`). **Readers:** `combineFacts`, `emailHeldByBilltap`, `decide.ts` (526, 775, 392), `owner.entryEnded` (`owner.ts:405`); view — `combineCycle` (`combine.ts:269-271`), which unboxes and passes the view as facts.
**Kept in step** by that one call: TypeScript requires the view to be structurally assignable to facts (so a facts field the view lacks, if required, fails compile; a new **optional** facts field missing from the view would not; a view-only field is ignored). No other check or shared type declaration. Because facts fields like `balanceAsOf` are optional, a constructor may omit them and silently change the arm taken. `index.ts:21-22` exports the facts type and functions; the view type is declared in `app/types.ts` and returned by `EmailPaymentsCore.cycleViews` (189).
**Last built hop:** `CombinedCycle` returned boxed by `combineCycle`; no screen, reminder, total or host interface consumes it here. Beyond: 07 ~190-224 (view), 07 374-383 (arithmetic), HANDOFF:370-371, ~665-678, 716-731 (S6 reads, reminder plans, BillTap's reader).
**Tests:** `fixturesB.ts:132-170` routes combined tests through the view; `reviewCycle*` and `combined.test.ts`.
**Reach:** enumerated; no `src/index.ts` barrel exists. **Coverage:** grep `EmailCycleView|EmailCycleFacts` in `src`.

---

## M16. Consumers of `remaining` and settled

| Dependent | Test on the value | $0 | partial | full (= amount) | above expected | 0 → >0 |
|---|---|---|---|---|---|---|
|`isOpen` (`relate.ts:73-77`)|not canceled and not settled|not open|open|open|open|reopens as candidate|
|`windowOpens` (`relate.ts:86-93`)|previous settled with counted payments|next window moves to day after last payment|no|no|no|window returns to provisional date|
|owner: `newPaymentCycle` (`owner.ts:329-336`), `receiptCycle` (283)|open cycles via `isOpen`|skipped|candidate|candidate|candidate|back in selection (may give `two_cycles`)|
|`matchAmount` (`relate.ts:249-254`), statement-backed/fixed/unset|`remaining>0 && amt==remaining` equal; `< remaining` below; else above|any positive receipt "above"|below → ask partial|equal → auto|matches the remaining (which may exceed the bill)||
|`holdMoney` (`relate.ts:273-290`)|same mapping|above|below|equal|||
|`isClosed` (`decide.ts:501-505`)|closedBy or settled|closed → reopen path for corrections/past due|open → alert|open|open|later claims switch path|
|coverage (`decide.ts:517-518`)|settled after hypothetical|covered → correct|uncovered → reopen||||
|zero statement (`decide.ts:1024`)|remaining===0|close|keep $0 assertion|keep|keep||
|earlier cycles (`decide.ts:1090-1101`)|settled|maybe record zero, no card|settle or ask||||
|`variableSettlement`|uses `matchAmount` in range, not remaining||||||
|`variable`/card selection (`acceptedOn`, `paymentCard`)|no amount test||||||
|pastDue `contradicts`|**does not read remaining** (amount vs later payments)|a notice still contradicts|||||
|`notYetScheduledCents`, `totalsCents` (`combine.ts:178-179`)|arithmetic|0|remaining − scheduled|||returned, not consumed here|
|`settled` flag|also requires no flags|false if flagged even at $0|||||

Reminders, holds lifecycle, bill status, card wording, totals: **no built consumer** (`app/types.ts` declarations only; HANDOFF ~678 reminder plans from `combineCycle`; S3-NOTES). `owedCents` has no built reader besides tests. `CycleState.planDigest` is set by a finalizer that exists only as a test no-op.
**Tests:** `matching.test.ts`, `decideOutcomes.test.ts`, `combined.test.ts:311-350`.
**Reach:** enumerated (grep `combinedOf`, `.settled`, `remainingCents`, `combineCycle`). Transitions in the last column derived from the tests on the value, not each run.

---

## M17. Other deciders

| Site | Test | Inputs |
|---|---|---|
|`combineFacts.settled` (`combine.ts:175`)|remaining 0 and no flags; closed always|facts + host|
|`isOpen` (`relate.ts:73-77`)|not host `canceled` and not settled|host state + combined|
|`isClosed` (`decide.ts:501-505`)|`closedBy` or settled|cycle + combined|
|effects "open cycles" (`kernel.ts:478-482`)|`closedBy === undefined`|cycle only|
|`holdsEmailState` (`displace.ts:45-49`)|any of listed fields; not redacted flags|cycle + allocations|
|displace skip (`displace.ts:59-62`)|bill status, due date vs today, `displacedAt`|bill + cycle|
|past-due `contradicts` (`decide.ts:544-555`)|amount vs later counted payments, or older|claim + cycle + payments|
|`statementClosure`/`balanceAsOf` (445-460)|closedBy in two statement kinds|cycle|
|zero-statement (1024, 1092, 1096)|remaining 0; settled; closed/redacted flags|combined + cycle|
|`matchAmount` statement-backed (249-254)|remaining|combined|
|host `state` `'settled'`, `remainingCents`|read only via `billtapSide` (reconciled) — `state==='settled'` itself is never tested for owing|host|
|`needsPlacing` gate (`combine.ts:370`)|host `state === 'open'`|host|

**Disagreements (literal states).**
1. `{closedRedacted:true}`, no `closedBy`: combined/`isOpen`/`isClosed` = closed; kernel "open cycles" = open; `holdsEmailState` = holds nothing.
2. Cycle settled by payments, no `closedBy`: `isOpen` false, `isClosed` true; kernel: open.
3. `{closedBy:'skipped'}` with a flagged host payment: `combineFacts` returns settled true (closed arm ignores flags) while the open arms would return false.
4. Host `state:'canceled'`, K unpaid: `isOpen` false, `isClosed` false (so "open" for past due: observed alert).
5. Host `state:'settled'`, unreconciled, no payments, owed 100: combined says owes 100, open.
6. `{balanceAssertion:{5000, Oct 20}}` with a $50 payment Oct 25: settled (remaining 0), yet a repeat/new $60 notice dated Oct 20 contradicts because 60 > 50, although nothing about "remaining" is consulted.
7. `openRedacted` with `paymentsToCheck` and remaining 0: settled false; `holdsEmailState` false.

**Tests:** `combined.test.ts:937-1010`. Cross-site agreement tests: none found.
**Reach:** enumerated by grep over `src` non-test for `closedBy|closedRedacted|balanceAssertion|.settled|remainingCents|host state`; disagreements derived (item 4 observed). No "past due" status other than the claim and the assertion exists.

---

## M18. Cards, stamps and re-decisions when a cycle changes

**Built here:**
- Card record stamps: `decisionRevision`, `cycleRevisions{}`, `hostFingerprints{}`, `attemptRevision?`, `bindingRevision?`, `state open|answered|stale` (`records.ts:153-158`).
- Revision raising at commit (`effects.ts:74-160`, `kernel.ts:476-512`): any content change to a `CycleState` field (except `dueDate`, managed revisions) raises that cycle and bill; a stored Decision with a money result raises its occurrence; binding changes raise cycles with `closedBy` undefined; Overlay raises the bill only (`effects.ts:119-123`). Identical writes are dropped, so an alert rewriting the same assertion raises nothing by itself (its Decision would).
- A `finalize` hook called with raised revisions (`kernel.ts:46,522`); **only test finalizers exist** (`storeSuite.ts:67`), so nothing marks cards stale.
- `decide` never reads cards.

**Specified (HANDOFF):** finalizer stamps cards written in the transaction and marks `stale` every open card whose stamps moved; never re-creates one (~316-325). Question cards (including `past_due_after_payments`, `which_payment_failed`, `failure_unverified`) are stamped with decision revision, cycle revisions, host fingerprints, binding revision (:344); `passive_receipt`/`payment_row` with the attempt revision only (:345). `act` on a stale card returns stale with `decision_changed|cycle_changed|sender_changed` (`app/types.ts:63`; 07; HANDOFF ~326-340). Re-decision (DD-26, ~418-426): only open decisions (asked, held, noticed, reviewed) whose input digest changed; never applied, resolved, rejected or ignored; 03 231: an action on a superseded decision changes nothing.

| Cycle change arrives with | Per the specified contract (not built) |
|---|---|
|a card (past-due reopen)|cycle revision rises → other open question cards on the cycle go stale; new card stamped post-commit|
|an alert (no card)|same staling; nothing reissued until `reevaluate`/`resume` re-decides an eligible open claim|
|neither (statement, ignored)|statement: stales if fields changed; ignored: no write|

A past-due decision itself has result `applied`/`ignored`, so is never re-decided; a `reconcile` one (asked) can be.
**User answers given before the change:** no `act` code; specified refusal as above; a `will_pay`/`didnt_go_through` answer on a stale card changes nothing (derived from contract).
**Tests:** `storeSuite.ts` (raises, finalizer calls), `kernel.test.ts`. Card staleness end to end: none (not built).
**Reach:** built = revisions and hook (enumerated); card outcomes = specified only. **Coverage:** `effects.ts`, `kernel.ts:440-540`, `records.ts`, `app/types.ts`; HANDOFF excerpts.

---

## Cross-mission discoveries
1. **Order dependence in the owed figure:** same-date notices (H4b, M04) and notice vs later payment that is then returned (H8: $20 vs $100).
2. **A replaced or ignored figure leaves no trace on the cycle** (H3, H8, M11): an "ignored" notice stores nothing.
3. `statementDate` can move without `expected`/`minimumDue` (M07), and feeds "rests on", which decides whether later-read notices are ignored.
4. A $50 past-due plus the return of a $100 payment gives $150 on a $100 bill (M04, M09 intermediate states).
5. Split allocation add-back reaches one cycle only (M06).
6. Redacted cycle: past due yields a reopen card while remaining stays $0 (M01); move merge can clear `closedRedacted` or keep a destination closure over a moved balance (M11).
7. Several-bill past due offers the next cycle, not the past-due cycle (M03).
8. Past-due amount choice among several is by JSON text order (M02).
9. D-016 is in the governing refs but not in the app's decision log or code (M09, M19).

## Partial or unresolved
No mission trail went cold. Limits that stay open:
- M03: the suffix rule was read, not run with a past-due claim.
- M12: re-reading under changed rules has no built parser; only supplied claims could be varied.
- M09/M06: a failure read before its payment (via `reportedFailures`) was not exercised; adding it to the order permutations would settle it.
- M14, M16, M18: consumers beyond the engine and store are contracts only.
- M19: ep-ref files were searched and excerpted, not read in full.
