verdict: complete (M14, M15, M16, M17 all answered against their contracts)

NOTE ON FILES: the Write tool refused my report files ("Subagents should return findings as text"), so `out/REPORT.md`, `out/FOLLOWUP.md` and `out/RESULT.md` were NOT written. Their full content is below (REPORT, then FOLLOWUP, then RESULT) for you to persist. What does exist:
- `/home/claude/billtap---emailpayments/items/FEAT-001-S3/fix-C18/dispatch/78-plan2-p2-g3/out/probe/g3probe.test.ts`: the probe that built all 106 cases (uses the tree's `fixturesA.ts` builders; ran only in a disposable copy).
- `/tmp/p2g3-m14/CASE-DETAIL.md` (153 KB): every case's full standard fields per call (input state as built, every proposal field, start-state resolution, throw/mutation checks, combined view before/after). Raw per-case JSON: `/tmp/p2g3-m14/out/*.json`; line coverage per case: `/tmp/p2g3-m14/cov/<case>/coverage-final.json`.

(Coordinator note under D-010: FOLLOWUP is transcribed to `research/FOLLOWUP-p2-g3.md`, RESULT to
`dispatch/78-plan2-p2-g3/out/RESULT.md`; the report follows verbatim.)

======================================================================
# REPORT: Group 3 (M14-M17): matching receipts, failures and credits to payments
======================================================================

Revision read: `f91b06bc17197723cd85dcfa5470a7666c38262e` (`git rev-parse HEAD` in `/home/claude/billtap---emailpayments-src`; `git status --short` there is empty before and after). Design copies were read for context only.

## How the evidence was produced
- Disposable copy `/tmp/p2g3-m14` (tree without `.git`, `items`, `history`, `views`; `npm ci` there). `diff -rq` of its `src` against the root's `src` shows one difference: the added probe file. No source edited.
- 106 cases built, run with `npx jest`. Every case: `decide` on the input as built; then each returned proposal's `changes` applied with `applyChanges(state, changes, index)` in order (as `decide` does, `decide.ts:123`); `combinedOf` (`combine.ts:385`) read for every occurrence before the call and after the apply.
- Checks in all 106 calls (*observed*): the `DecideInput` was deep-frozen and JSON-compared before/after: unchanged; the `EngineState` given to `applyChanges` unchanged; no call threw.
- Branch lines: each case re-run alone under istanbul line coverage; the deepest step reached in `resolveReceived` (`owner.ts:386-529`) or `resolveCredit` (`:704-739`) is the decisive step (each step returns or falls through); cross-checked against the returned `relation` and `attemptIds` in every case. 5e (several calls) traced by hand.
- Constants unless stated: `bill-A` (fixed, monthly, cycleDays 30, lastPaid {10000, 2026-09-04}); binding `bnd-A1` rev 1 (active, autoLevel auto, statementSeen false, signing domain acmepower.example); verdict verified by acmepower.example; inbox; copyOf null; freshness {7, fresh}; no cycle records, overlays, pending; `now` = the email's date 15:00Z; no `sentAt`. Receipts: labelled `paid` 10000 ($100.00); credits: `credit` 10000. One occurrence due 2026-11-20 owed 10000 (window opens 10-30 by the 21-day rule, `relate.ts:80`), except 5c/5d/5e (due 2026-10-20) and where stated. Claims have no number/schedule id unless named.
- Common to every returned proposal: `subject {kind claim, eventKey '0:<kind>' ('1:received' in 5e S2, '1:returned' in 5e S3), observationId 'obs-1'}`; `billId bill-A`; `candidates []`; `acceptedSigner 'acmepower.example'`; `ownerLocator 'loc-paid'` (receipts) / `'loc-credit'` (credits); no `templateDigest`; reasons `[{code: rule reason, params {}}]`; cards have `verified true`, `priority medium`, `billIds [bill-A]`, `amountCents 10000`, `paidOn` = claim date. Tables give rule, outcome, owner, occurrence, relation, card (kind, attempts/payments), change kinds; CASE-DETAIL.md has every field.
- Words: observed = built and run; derived = follows from cited code for a class; enumerated = finite list read in full.

---
## M14: identifiers, resolvers, windows

### Identifier table (observed: source read and `grep` over `src/`)
| Identifier | Exists? | Where / shape |
|---|---|---|
| `resolveReceived` | yes, **module-private** (not exported, not in `engine/index.ts`) | `owner.ts:386` `(cand: Candidate, claim: ClaimView, state: EngineState, calendar: BankingCalendar): CandidateResolution \| null`. Reached via exported `resolveCandidateFor` (`owner.ts:167`, `case 'received'` `:170`) <- `resolveCandidate` (`:155`) <- exported `resolveEvent` (`:131`) <- `decide` (`decide.ts:105,115`), `resolveOwner` (`:117`), `replay`. |
| `resolveCorrection` | yes, private | `owner.ts:618` (no `calendar`); `case failed/returned/cancelled` `:172`. |
| `resolveCredit` | yes, private | `owner.ts:704`; `case 'credit'` `:173`. |
| `reportedFailures` | yes, **optional field of `EngineState`** | `types.ts:67` `reportedFailures?: readonly ReportedFailure[]` (comment `:60-66`: failures/returns/cancellations read earlier that tied to no payment; "S6 supplies them"); `DecideInput extends EngineState` `types.ts:92`; copied `decide.ts:70`; filtered to candidate bills for stored context `decide.ts:1001`; optional in `replay.ts:79`. `ReportedFailure = {billId, claim: ClaimView, observationId: string}` `types.ts:71-75`. *Enumerated*: `grep -rn reportedFailures src` hits only engine/decide, replay, types, owner and two engine tests (reviewCycle7, reviewCycle9). Nothing outside `src/engine` builds it at this revision. |
| `reportedFailuresOf` | yes, private | `owner.ts:307` `(cand, state): ClaimView[]`: failed/returned/cancelled claims of this event (`cand.claims`) then of the email's other events (`cand.emailClaims`), then `state.reportedFailures` of the bill **in supplied order** (`:309-312`). Never sorted (`decide.ts:1001`, `replay` keep order). |
| `billAttempts` | yes, private | `owner.ts:381`: `state.attempts` of the bill sorted by `effectiveDate` then `id` (plain string compare, `cmp` `:107`); array order never matters among attempts. |
| `EngineState` | yes | `types.ts:53-68`: bindings, host, cycles, attempts, allocations, overlays, pending, optional reportedFailures. |
| attempt states | yes, **different names** | `PaymentAttempt.lifecycle` = `scheduled \| accepted \| failed \| cancelled \| withdrawn` (`records.ts:115`); `withdrawnBy?: undo \| remove` (`:115`); `endedOn?` (`:116`); `source` = `scheduled \| reported \| recorded \| assumed \| manual` (`:114`). **No value/field named `live`, `undone` or `ended`.** By usage: live = scheduled or accepted (`owner.ts:565`; `:627` "not failed, not cancelled"); undone/withdrawn = `withdrawn` (undo vs remove); failed/cancelled = those values with `endedOn`; ended = failed or cancelled (`owner.ts:440`, `facts.ts:63-64`). Nothing outside `src/engine`+`records` writes `withdrawn`. |
| confirmation number | yes | `confirmationNumber?: string` on `PaymentAttempt` (`records.ts:116`), `Claim` (`:110`), `ClaimView` (`types.ts:41`); `scheduleId?` beside it; `conflictingNumber` `relate.ts:119` (both set and different). `attach_evidence` sets a number only if the attempt has none (`types.ts:142`, `state.ts:104-112`). |
| user entries | yes, as the host's payments | `HostOccurrence.payments {paymentId, amountCents, paidOn, intent}[]` (`ports/host.ts:22-27`); engine reads via `entriesInOrder` (`relate.ts:57`: paidOn then paymentId), `entryNow` (`owner.ts:319`: after overlay corrections), `liveEntries` (`owner.ts:232`). No number on entries. |
| relation values | yes | `ReceivedRelation` `facts.ts:22-24`: new, same_payment, confirms_scheduled, user_payment_same, user_payment_differs, other_accepted, failed_on_or_before, failed_after. `failedRelation` (`owner.ts:418-419`): `failed_on_or_before` iff `claim.date <= endedOn`, else `failed_after` (also when `endedOn` undefined). |
| card kinds | yes both | `CARD_KINDS` `records.ts:25-31`. `askCard`: `receipt_after_return` for `failed_after` (`decide.ts:795-796`); `another_payment_email` for same_payment/confirms_scheduled/user_payment_same (`:783-786`) and other_accepted (`:792-793`); `receipt_differs` (`:789-790`); `refund_matches` for credits (`:769-770`). |
| owner kinds | yes both | `OwnerResolution` `records.ts:64-75`: `existing_attempt{attemptId}`, `owner{binding{bindingId,revision}, occurrence, early}`, `candidates{options}`, `none`; built by `ownerOf` (`owner.ts:147`), `existing` (`:151`). |

### Shared helpers
- Amount: receipts use only the `paid` usd amount (`owner.ts:388`, `relate.ts:141`); credits the `credit` amount else any (`:705`). **Every amount test is exact cents equality; no amount tolerance exists in any resolver.**
- `withinDays` `combine.ts:73` (abs diff <= N, inclusive); owner.ts inlines `Math.abs(dayNumber(a)-dayNumber(b)) <= 5`.
- `samePaymentAsAttempt` `relate.ts:125-138`: equal amount, no conflicting number; `scheduled` or `source assumed`: receipt date in [eff - 2 days, eff + 5 banking days (input calendar)]; `accepted`: within 5 days either side; other lifecycles never.
- Watch period `watchEnds/watchEndsFor` `relate.ts:101-116`: later of next occurrence's window opening and mark + 14 days, never past mark + 35 (no next occurrence: mark + 35). Occurrence = `occurrenceOfAttempt` (`relate.ts:94-98`): live allocation's occurrence, else the **last allocation in array order even if reversed**, else undefined (cap applies).
- `windowOpens` `relate.ts:74-92`; `assignReceipt` `owner.ts:538-551`; `receiptCycle` `:215-221` (window opened, date <= due + 5).

### `resolveReceived` steps (`owner.ts:386-529`); `attempts` = `billAttempts` minus withdrawn (`:389`)
| Step | Lines | Records considered | Match test | Several matches |
|---|---|---|---|---|
| S0 | 424-433 | `withdrawn` attempts | number equal **or** (amount equal AND no conflicting number AND abs(eff - receipt date) <= 5). One clause suffices. | `.find` first in (effectiveDate,id); relation `other_accepted`, `attemptIds [id]`, owner kind `owner`; occurrence from its last allocation else `homeCycle`; falls through only if no occurrence. Runs before S1. |
| S1 | 435-443 | `attempts` with the receipt's number (only if receipt has one) | number equality only; no date, no amount to select | `named` = first non-failed/non-cancelled else `numbered[0]` (`:438`) in (effectiveDate,id) order. Ended -> `failedRelation(endedOn)`; else amount equal -> `knownRelation`, else `other_accepted`. Returns whenever a numbered attempt exists. |
| S2 | 445-457 | accepted/scheduled attempts | `samePaymentAsAttempt` | one -> `knownRelation` (accepted may become `other_accepted` via `laterCycle`, `:450-451`); several -> `other_accepted`, owner forced to kind `owner`, `attemptIds` all (`:454-457`). |
| S3 | 459-462 | failed/cancelled attempts | amount equal, no conflicting number, abs(eff - receipt date) <= 5 | `.find` first in (effectiveDate,id); `failedRelation(its endedOn)`. |
| S3b | 468-479 | `reportedFailuresOf` | number equal; **or** amount equal, not (both have numbers), and (`watchedAt`: receipt <= failure date <= watch end of the receipt's cycle (`owner.ts:328-331`); **or** receipt > failure date and <= failure date + 5) | `.find` **first in that list**; `failedRelation(failure.effectiveDate)`; `attemptIds []`, owner kind `owner`. |
| S4 | 487-514 | user entries, all occurrences | `entryNow` amount equal and abs(paidOn - receipt) <= 5 | one: ended -> `failedRelation`; else `laterCycle` may give `other_accepted`; else `user_payment_same` (`paymentId`). Several: `other_accepted`, `paymentIds` sorted, owner kind `owner` on the first (`:498-503`). |
| S5 | 519-528 | occurrences | `assignReceipt`; then `heldPayment` (`:348-360`): a live entry not tying -> `user_payment_differs`; else accepted email payments on the cycle (all) -> `other_accepted`; else `new` | n/a |

### `resolveCorrection` (`owner.ts:618-701`)
1. Pool = non-withdrawn attempts; for an earlier binding revision only attempts of that revision with `watchEnds >= claim.date` (`:619-622`). 2. By identifier: same `confirmationNumber` or `scheduleId` (no window, no amount); live ones win over ended; several stay several (`:623-628`). 3. If none, by amount (`anyAmount` of the claim), no conflicting number: "went out" attempts (accepted, or ended with source != scheduled) must be watched (`eff <= claim.date <= watchEndsFor`); "never out" (scheduled, or ended scheduled-source) must have eff in [claim.date - 35, claim.date + 35] (returned: not after claim.date) (`:630-649`). 4. A cancellation fitting a scheduled attempt keeps only scheduled (`:652-653`). 5. User entries (amount equal, watched, not already paired) when no scheduled fit and sender not earlier (`:656-666`). 6. linked+entries == 1 -> `link one`; > 1 -> `link several`, owner kind `candidates`, all ids; 0 -> `same_email` (a payment this email schedules/reports, `:691-697`) or `link none` on `homeCycle`; earlier sender returns null (`:668-700`).

### `resolveCredit` (`owner.ts:704-739`)
1. `.find` over `billAttempts` order: first attempt with `lifecycle 'accepted'` and (credit number equals attempt number **or** (amount equal and `eff <= credit.date <= watchEnds`)); OR'd per attempt, no preference for the number across attempts, no amount test on the number clause (`:706-710`). Only the first match is read.
2. Match and `occurrenceOfAttempt` defined -> `existing_attempt(match)` (`:711-714`). A match with **no allocation** falls through; later accepted attempts are not looked at.
3. Entries with amount equal and `paidOn <= credit.date <= watchEndsFor`: one -> owner kind `owner` + `paymentId`; several -> `paymentIds` sorted (`:717-735`).
4. Else `homeCycle`, owner kind `owner` (`:736-738`). Then `matchesPayment = owner.kind === existing_attempt || paymentId || paymentIds` (`decide.ts:216`): `R4.credit.ask` (needs verified_accepted, matchesPayment, owner count one; `rules.ts:70-73`) else `R4.credit.ignore` (`:74`).

Coverage (M14): read all of `engine/*.ts` named above, `records/records.ts`, `ports/host.ts`; greps over `src` incl. tests for every directive identifier, `withdrawn`, `reportedFailures`, resolver names (only `owner.ts`). Surprises: S0 runs before the number step and never checks whether the receipt's number names another live payment; the design notes' "Relations" list (section 4) has no S0 or S3b (an amendment, notes line 587, mentions undone/removed payments); tie-breaking differs by step.

---
## M15: receipt with undone, live and entered payments
Path (all receipt cases, observed): `decide.ts:100` -> provisional `resolveEvent` (`:105-106`) -> `owner.ts:131,80,155,167,170` -> `resolveReceived:386`; re-resolved at the event's first unit (`decide.ts:113-117`) -> `decideUnit:506` -> `refineUnit` returns unit unchanged for the primary claim (`:498`) -> `factsOf:177` -> `receivedFacts:244` -> `firstMatch` (`rules.ts:216`) -> `buildProposal:573`: ask -> `askCard:594,760`; auto -> `autoChanges:591,711`; ignore -> `:586-589` -> `applyChanges` (`decide.ts:123`, `state.ts:49`). S0-S5/S3b = steps of the table above.

### C18-4a
Built: `att-w` withdrawn(undo), reported, 10000, eff 11-01, no number, allocation reversed at 11-02 (variant: none); `att-l` accepted, 10000, eff 11-04, number `C123`, live allocation; receipt 10000 with `C123`, date open: built 11-04, 11-06, 11-07, 11-09 (array both orders at 11-04 and 11-07).
| cases | outcome/rule | owner | relation | card | changes | decisive | combined before = after |
|---|---|---|---|---|---|---|---|
| D11-04 (4 variants), D11-06 (2) | ask / R9.ask | owner{bnd-A1@1, 11-20, early false}; occ 11-20 | other_accepted | another_payment_email, attempts [att-w], actions same_payment, separate_payment | none | S0 `owner.ts:424-431` | 11-20 rem 0, settled, billtap, row email:att-l 10000 11-04 |
| D11-07 (4), D11-09 (2) | auto / R9.same_payment | existing_attempt{att-l}; occ 11-20 | same_payment | none | attach_evidence{att-l, obs-1}; effect payment_confirmed/silent | S1 `owner.ts:435-441` | same |
*Observed*: with the receipt 3 or 5 days from `att-w`'s date, S0 matches `att-w` (equal amount, no conflict because it has no number, <= 5 days inclusive) and returns before the number step: the card names the **undone** payment although the receipt's number names `att-l`. From 6 days (11-07) S0 finds nothing and S1 finds `att-l` by number. `att-w`'s allocation (reversed/absent) and array order change nothing. The only state change is `obs-1` added to `att-l`'s evidence in the 11-07/11-09 rows; the withdrawn payment is not counted in any combined view.

### C18-4b
Built: `att-w` withdrawn(undo, reversed allocation), `att-l` live with live allocation, receipt 10000 no number dated 11-10 in all. Dates (step windows are abs diff <= 5 from 11-10; scheduled window [eff-2d, eff+5 banking days]):
| id | undone | live | outcome/rule | relation | owner | card attempts | decisive | combined |
|---|---|---|---|---|---|---|---|---|
| v1 | 11-08 | accepted 11-06 | ask/R9.ask | other_accepted | owner(11-20) | att-w | S0 | rem 0 settled [email:att-l 11-06], unchanged |
| v1_idswap (undone id att-z, live att-a) | 11-08 | accepted 11-06 | ask/R9.ask | other_accepted | owner | att-z | S0 | same |
| v3 | 11-08 | accepted 11-12 | ask/R9.ask | other_accepted | owner | att-w | S0 | unchanged |
| v4 | 11-08 | scheduled 11-09 | ask/R9.ask | other_accepted | owner | att-w | S0 | rem 10000 open [-] unchanged |
| v6 | 11-10 | accepted 11-10 | ask/R9.ask | other_accepted | owner | att-w | S0 | unchanged |
| v7 | 11-05 | accepted 11-15 (both exactly 5d) | ask/R9.ask | other_accepted | owner | att-w | S0 | unchanged |
| v2 | 11-04 (6d, out) | accepted 11-06 | auto/R9.same_payment | same_payment | existing_attempt(att-l) | none; attach_evidence | S2 `:446-452` | unchanged |
| v5 | 11-03 (7d, out) | scheduled 11-09 | auto/R9.same_payment | confirms_scheduled | existing_attempt(att-l) | attach_evidence{upgrade {source reported, lifecycle accepted}} | S2 | rem 10000 open [-] -> rem 0 settled [email:att-l 10000 11-09] |
| v8 | 11-04 (6d out) | accepted 11-16 (6d out) | ask/R9.ask | other_accepted | owner(11-20) | att-l | S5 `:519-528` (heldPayment) | unchanged |
*Observed*: when the undone payment is within 5 days, S0 decides before S2 whatever the live payment's kind or closeness (v1,v3,v4,v6,v7); the card names the undone one. When it is out of window and the live one in, S2 decides. When both are out, S5 puts the receipt on the cycle and `heldPayment` names the live accepted `att-l`. Ids irrelevant.

### C18-4c
Built: (i) one live payment, no undone: accepted 11-04 / scheduled 11-06 / accepted 11-04 with `C123`; receipt 10000 dated 11-06 (number `C123` in the third). (ii) `att-w` withdrawn (undo, and remove), 10000, eff 11-01, number `C123`, reversed allocation; nothing else; receipt number `C123`; dates 11-01 and 11-25; amounts 10000 and 5000; plus a no-allocation variant (11-04).
| case | outcome/rule | owner | relation | card | changes | decisive | combined |
|---|---|---|---|---|---|---|---|
| i accepted | auto/R9.same_payment | existing_attempt(att-l) 11-20 | same_payment | none | attach_evidence | S2 | rem 0 settled, unchanged |
| i accepted + number | auto/R9.same_payment | existing_attempt(att-l) | same_payment | none | attach_evidence | S1 | unchanged |
| i scheduled | auto/R9.same_payment | existing_attempt(att-l) | confirms_scheduled | none | attach_evidence | S2 | rem 10000 open -> rem 0 settled [email:att-l 11-06] |
| ii (all 7 variants: undo/remove x {11-01 $100, 11-25 $100, 11-01 $50}, + no-allocation) | ask/R9.ask | owner{bnd-A1@1, 11-20, early false} | other_accepted | another_payment_email, attempts [att-w] | none | S0 (by number alone) | rem 10000 open [-], unchanged |
*Observed*: S0 matches by number with no date or amount test (25 days away, $50 both match); undo and remove behave the same; the owner is never `existing_attempt`.

### C18-4d
Built: occurrence 11-20 `settled` with entry `pay-1` (10000, settled); `att-w` withdrawn(undo, reversed allocation); receipt 10000 dated 11-10, no number. Dates (undone, entry): v1 (11-08, 11-09); v2 (11-03, 11-09); v3 (11-08, 11-03); v4 (11-03, 11-03); v5 = v1 with `att-w` numbered X9.
| case | outcome/rule | owner | relation | card | changes | decisive | combined |
|---|---|---|---|---|---|---|---|
| v1, v3, v5 | ask/R9.ask | owner(11-20) | other_accepted | another_payment_email, attempts [att-w] | none | S0 | rem 0 settled [billtap:pay-1 11-09 (v1,v5) / 11-03 (v3)], unchanged |
| v2 | auto/R9.user_payment (`rules.ts:177`) | owner(11-20, early false), paymentId pay-1 | user_payment_same | none | put_overlay{pay-1, confirmed, evidence obs-1} (`decide.ts:736-742`); effect payment_confirmed | S4 `:504-513` | unchanged; overlay `@0:0` created |
| v4 | ask/R9.ask | owner(11-20) | user_payment_differs | receipt_differs, payments [pay-1], actions update_entry, separate_payment, reject | none | S5 | unchanged |
*Observed*: a withdrawn payment within 5 days shadows the entry (v1,v3,v5; the entry is never considered, even when its own window does not hold in v3).

Coverage (M15): 36 cases (4a 12, 4b 9, 4c 10, 4d 5), each run once for results and once under coverage. Surprised: a receipt carrying the live payment's number is answered about the undone payment when it is within 5 days of it.

---
## M16: receipt where failures are on record
Relation is computed by `failedRelation` (`owner.ts:418-419`) from the date of the record the matching step used (attempt `endedOn`, or the reported failure's date) against the receipt's date.

### C18-5a
Built: due 11-20, no attempts; `reportedFailures` = failed 11-12 (10000, no number) and returned 11-08 (10000, no number); receipt 10000 on 11-10, no number. Amounts open: 10000 (main), 5000 (sensitivity). Both orders; controls: each alone; none.
| case | outcome/rule | owner | relation | card | changes | decisive | combined |
|---|---|---|---|---|---|---|---|
| order [failed 11-12, returned 11-08] (and failed 11-12 alone) | ignore/R9.kept_as_evidence | owner{bnd-A1@1, 11-20}, attemptIds [] | failed_on_or_before | none | none | S3b `:468-477` | rem 10000 open [-], unchanged |
| order [returned 11-08, failed 11-12] (and returned 11-08 alone) | ask/R9.ask | owner(11-20) | failed_after | receipt_after_return, attempts [], actions record, reject | none | S3b | unchanged |
| failures at $50 (either order) and no failures | auto/R9.auto | owner(11-20) | new | payment_row, attempts [local 0] | create_attempt{accepted, reported, 10000, eff 11-10}, allocate | S5 | rem 10000 open -> rem 0 settled [email:@0:0 10000 11-10] |
*Observed*: both failures fit (11-12 by `watchedAt`: 11-10 <= 11-12 <= 11-10+35; 11-08 by the "receipt within 5 days after" clause). `.find` stops at the first in supplied order, so **supply order decides**: first = Nov 12 -> used date Nov 12 -> `failed_on_or_before`; first = Nov 8 -> used date Nov 8 -> `failed_after`. The other failure is not read. No attempt was on record. Order is not changed anywhere (`owner.ts:309-312`).

### C18-5b
Built (receipt 10000, 11-10, no number): r1 reported failed 11-10 + returned 11-12 (both orders); r2 failed 11-12 + cancelled 11-15 (both orders); r3 failed 11-12 (fits) + returned 11-08 at $50 (amount differs) + failed 12-30 (not watched, not within 5 days after), both orders; r4 stored failed attempt (eff 11-08, ended 11-12, reversed allocation) + reported returned 11-08; r5 the failed attempt alone ended 11-10.
Results: r1, r2, r3 in both orders: ignore/R9.kept_as_evidence, owner{bnd-A1@1, 11-20} `attemptIds []`, `failed_on_or_before`, S3b, no card, no change, combined rem 10000 open unchanged. r4, r5: ignore/R9.kept_as_evidence, owner existing_attempt(att-f), `failed_on_or_before`, S3 (`:459-462`; reported return never read), unchanged.
*Observed*; order-independence is *derived* for the class "receipt date <= every fitting failure's date" (`owner.ts:418-419,468-477`): any fitting failure the `.find` meets gives `failed_on_or_before`; non-fitting ones are never selected.

### C18-5c
Built: due 10-20; two reported, 10000 attempts both with number `C555`: failed (ended 10-02) and cancelled (ended 10-09), reversed allocations (variant: none); receipt 10000, 10-05, number `C555`. Effective dates open: same (both 09-30); failEarlier (failed 09-28, cancelled 09-30); cancEarlier (failed 09-30, cancelled 09-28). Array orders FC/CF; ids fail1 (failed att-1, cancelled att-2) / fail2 (failed att-2, cancelled att-1).
| dates | ids | array order | attempt used (S1 `numbered[0]`) | outcome/rule | owner | relation | card |
|---|---|---|---|---|---|---|---|
| same | fail1 | FC and CF | failed att-1 (ended 10-02) | ask/R9.ask | existing_attempt(att-1), occ 10-20 | failed_after | receipt_after_return, attempts [att-1] |
| same | fail2 | FC and CF | cancelled att-1 (ended 10-09) | ignore/R9.kept_as_evidence | existing_attempt(att-1) | failed_on_or_before | none |
| failEarlier | fail1 | both | failed att-1 | ask/R9.ask | existing_attempt(att-1) | failed_after | receipt_after_return, att-1 |
| failEarlier | fail2 | both | failed att-2 | ask/R9.ask | existing_attempt(att-2) | failed_after | receipt_after_return, att-2 |
| cancEarlier | fail1 | both | cancelled att-2 | ignore/R9.kept_as_evidence | existing_attempt(att-2) | failed_on_or_before | none |
| cancEarlier | fail2 | both | cancelled att-1 | ignore/R9.kept_as_evidence | existing_attempt(att-1) | failed_on_or_before | none |
Decisive: S1 (`owner.ts:437-440`) in all 13 cases; changes none; combined rem 10000 open [-] unchanged. *Observed*: supply order never matters (`billAttempts` sorts); the earlier effective date, and with equal dates the smaller id, picks the attempt, and the date used is that attempt's `endedOn`. The other attempt is neither named nor used. No-allocation variant: identical.

### C18-5d
Built: due 10-20; `att-f` failed, reported, 10000, eff 10-01, ended 10-10 (main) / 10-03 (control), reversed allocation; `reportedFailures [returned 10-03, 10000]`; receipt 10000 on 10-05, no number. Extras: without the return; attempt eff 09-20.
| case | outcome/rule | owner | relation | card | decisive |
|---|---|---|---|---|---|
| main (with and without return) | ignore/R9.kept_as_evidence | existing_attempt(att-f), occ 10-20 | failed_on_or_before | none | S3 |
| control ended 10-03 (with and without return) | ask/R9.ask | existing_attempt(att-f) | failed_after | receipt_after_return, attempts [att-f] | S3 |
| attempt eff 09-20 (main and control) | ask/R9.ask | owner(10-20), attemptIds [] | failed_after | receipt_after_return, attempts [] | S3b (the return's date 10-03 used) |
*Observed*: S3 matches `att-f` (amount equal, 4 days) and returns; the reported return is never reached; the date used is `att-f.endedOn`. Results identical with the return absent. Combined rem 10000 open unchanged; no changes.

### C18-5e
Built: due 10-20; `a1` accepted, reported, 10000, eff 10-08, no number, live allocation (cycle: rem 0, settled, row email:a1 10000 10-08). Email: return (10000, dated 10-10, no number) and receipt (10000, dated 10-12, no number); `now` 10-12. Shapes: S1 one event/one interpretation claims [returned, received]; S1b [received, returned]; S2 two events [0 returned, 1 received]; S3 [0 received, 1 returned]. Substitutes (separate emails, not the case): X1 return then receipt; X2 receipt then return.
| call | outcome/rule | owner | relation | card | changes | combined |
|---|---|---|---|---|---|---|
| return (P0 in S1, S1b, S2, S3; X1 email 1; X2 email 2) | reopen/R6.failed.reopen | existing_attempt(a1), occ 10-20 | link one | none | set_attempt_status{a1, failed, endedOn 10-10, obs-1}, reverse_allocation{al-1, at now.device}; effect payment_reopened/high | rem 0 settled [email:a1 10-08] -> rem 10000 open [-] |
| receipt (P1 in S1, S1b, S2, S3; X1 email 2) | ask/R9.ask | existing_attempt(a1), occ 10-20 | failed_after | receipt_after_return, attempts [a1], actions record, reject | none | stays rem 10000 open |
| receipt alone first (X2 email 1) | auto/R9.same_payment | existing_attempt(a1) | same_payment | none | attach_evidence{a1} | rem 0 settled, unchanged |
Branch: units sort by kind rank (`decide.ts:107`, `KIND_RANK` `owner.ts:68`: returned 2, received 4), so the return is always decided first (also S1b, S3). Return: `resolveCorrection:618` -> no number (`:623-628`) -> amount path (`:630-649`): a1 accepted, watched (10-08 <= 10-10 <= cap) -> `linked [a1]`, no entries -> `link one` (`:668-673`) -> `correctionFacts` (`decide.ts:419`): cycle closed, coverage uncovered -> `R6.failed.reopen` (`rules.ts:105`) -> `correctionOutcome` (`decide.ts:953-961`) -> `correctionChanges` (`:314`). Then `applyChanges` (`decide.ts:123`): a1 failed, endedOn 10-10, allocation reversed. Receipt re-resolved against that state (one event: `refineUnit` `decide.ts:498-503`; two events: `decide.ts:113-117`): S0 none, S1 no number, S2 none (a1 failed), **S3 matches a1** (amount equal, 4 days) -> `failedRelation(endedOn 10-10)`: 10-12 > 10-10 -> `failed_after`. Date used = `a1.endedOn`, just set by the return of the same email. The provisional start-state resolution of the receipt (ordering only) is `same_payment` against the still-accepted a1 (CASE-DETAIL "start-state resolution"), which is also what a receipt read alone gets (X2). So the same two claims decide differently by whether the return was applied first; within one email it always is.

Coverage (M16): 39 cases (5a 6, 5b 8, 5c 13, 5d 6, 5e 6). Surprised: `reportedFailures` order decides 5a; in 5c only effective date/id picks between two ended attempts with the same number; in 5d a reported return dated earlier is ignored.

---
## M17: credit matching accepted payments
Path: `decide.ts:100` -> `resolveEvent` -> `owner.ts:173` -> `resolveCredit:704` -> `factsOf` `decide.ts:216` -> `R4.credit.ask` (`rules.ts:70-73`) / `R4.credit.ignore` (`:74`) -> `buildProposal` ask -> `askCard` credit branch (`decide.ts:769-770`: card `refund_matches`, actions still_paid, not_paid). No credit call makes any change or effect; combined view unchanged in all 31 cases.

### C18-6a
Built: credit 10000 dated 11-08, no number; two accepted 10000 payments each with a live allocation to the same occurrence (owed 20000, rem 0 settled, two email rows). Open: dates (differ: 11-01 and 11-03; same: both 11-03), ids, array order (AB/BA); plus `twoCycles` (att-1 on 10-20 cycle, att-2 on 11-20 cycle, with a 12-20 occurrence) and `twoCycles_dueDec` (both on 11-20, next 12-20).
| case | outcome/rule | owner | occurrence | card | combined |
|---|---|---|---|---|---|
| differ, earlier-dated = att-1 (both array orders) | ask/R4.credit.ask | existing_attempt(att-1) | 11-20 | refund_matches, attempts [att-1], occ [11-20] | rem 0 settled [att-1 11-01, att-2 11-03] |
| differ, earlier-dated = att-2 (ids swapped; both orders) | ask/R4.credit.ask | existing_attempt(att-2) | 11-20 | refund_matches, attempts [att-2] | rem 0 settled |
| same date 11-03 (all 4 id/array combos) | ask/R4.credit.ask | existing_attempt(att-1) | 11-20 | refund_matches, attempts [att-1] | rem 0 settled |
| twoCycles | ask/R4.credit.ask | existing_attempt(att-1) | 10-20 | attempts [att-1], occ [10-20] | 10-20 rem 0 settled; 11-20 rem 0 settled; 12-20 rem 10000 open |
| twoCycles_dueDec | ask/R4.credit.ask | existing_attempt(att-1) | 11-20 | attempts [att-1] | 11-20 rem 0 settled; 12-20 rem 10000 open |
Decisive: accepted-attempt `.find` (`owner.ts:706-713`). *Observed*: first in (effectiveDate, id) order that is within its window; array order irrelevant; the other equal payment is neither named nor considered.

### C18-6b
Built: att-1 (10000, 11-01) with **no allocation**, att-2 (10000, 11-03) allocated live; credit 10000 on 11-08. Variants: earlier with only a reversed allocation; control (earlier allocated, later not); ids swapped; user entry `pay-1` (10000, 11-05) on the cycle.
| case | outcome/rule | owner | card | decisive |
|---|---|---|---|---|
| earlier unallocated (also ids swapped) | ignore/R4.credit.ignore, matchesPayment false | owner{bnd-A1@1, 11-20, early false}, attemptIds [] | none | find matches att-1 (`:706-710`) but `occurrenceOfAttempt` undefined so `:713` does not return -> entries none -> home fallback `:736-738` |
| earlier with only a reversed allocation | ask/R4.credit.ask | existing_attempt(att-1) | refund_matches, attempts [att-1] | find `:706-713` |
| control (later unallocated) | ask/R4.credit.ask | existing_attempt(att-1) | attempts [att-1] | find |
| earlier unallocated + entry pay-1 | ask/R4.credit.ask, matchesPayment true | owner(11-20), paymentId pay-1 | refund_matches, attempts [], payments [pay-1] | entries `:717-733` |
*Observed*: the allocated later payment, which fits, is not looked at once the earlier unallocated one is selected.

### C18-6c
Built: credit 10000, 11-08; att-1 (10000, 11-01, X1), att-2 (10000, 11-03, X2), both allocated.
| case | outcome | owner | note |
|---|---|---|---|
| credit names X2 | ask/R4.credit.ask | existing_attempt(att-1) | att-1 chosen although the credit names att-2's number |
| credit names X1 | ask | existing_attempt(att-1) | |
| credit X2, att-1 has no number | ask | existing_attempt(att-1) | |
| credit X2, att-1 eff 09-20 (watch ended 10-25) | ask | existing_attempt(att-2) | earlier outside window |
| credit X2 but $50 | ask | existing_attempt(att-2) | selected by number alone; att-1 amount unequal |
| att-1 (11-03, X2), att-2 (11-01, X1), array reversed, credit X2 | ask | existing_attempt(att-2) | earlier-dated payment with X1 wins |
| att-1/att-2 at $70 (numbers X1,X2), credit $100 X2 | ask | existing_attempt(att-2) | by number alone; combined rem 6000 open |
Card `refund_matches` with `attempts [<chosen>]` in all; decisive `owner.ts:706-713`. *Observed*: the number and amount clauses are OR'd per attempt in one `.find`, so an earlier equal-amount payment in its window beats a later payment the credit names.

### C18-6d
(i) att-1 accepted 10000 11-03 allocated, credit 10000 11-08: ask/R4.credit.ask, existing_attempt(att-1), refund_matches, attempts [att-1], decisive find; combined rem 0 settled.
(ii) none: each of these gives ignore/R4.credit.ignore, matchesPayment false, owner{bnd-A1@1, 11-20, early false}, `attemptIds []`, no card, decisive home fallback `:736-738`: no attempts/entries; only scheduled; only accepted $70; accepted 10000 dated 11-10 (after the credit); accepted 10000 dated 09-20 (watch end 10-25); only failed; only withdrawn. With only a user entry pay-1 (10000, 11-05): ask/R4.credit.ask, owner kind `owner`, paymentId pay-1, card refund_matches, attempts [], payments [pay-1] (entries `:717-733`). Combined unchanged (e.g. rem 10000 open for none; rem 3000 open for $70; rem 0 settled for 11-10 and 09-20 rows).

Coverage (M17): 31 cases (6a 10, 6b 5, 6c 7, 6d 9). Surprised: a credit's number does not outrank an earlier equal-amount payment; an unallocated earlier match shadows an allocated later one.

## Cross-mission discoveries
- Tie-breaks: attempts by (effectiveDate, id) only (`owner.ts:381-384`); `reportedFailures` by supplied order (`:307-313`); several tied entries ask (`:498-503`); several accepted/scheduled same-payment matches ask (`:454-457`); S0, S1 (all numbered ended), S3, S3b and the credit `find` take the first match and never read the rest.
- S0 can claim a receipt that carries another payment's number (4a) and a withdrawn payment's number regardless of date or amount (4c ii).
- `occurrenceOfAttempt` returning a reversed allocation's occurrence (or undefined with no allocation) decides whether a matched attempt is used (6b).
- 5e: within one email the receipt is judged against the state the return leaves.
- No code outside `src/engine` supplies `reportedFailures` or writes `withdrawn`.

## Partial / trail-cold missions
None. Reach: results are *observed* for the built inputs (single-occurrence bills except 6a's two builds); windows for other occurrence layouts (watch end, window opening) are *derived* from `relate.ts:74-116`, not run. Failures from the email's own other events entering S3b (`cand.emailClaims`) were exercised only through 5e, where S3 returned first.

Nothing new to save to memory from this task.
