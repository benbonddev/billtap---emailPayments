verdict: partial (M21, M22, M23 answered; the real claim producer is outside the repositories I was given, so the array-order rows rest on probes and code, not on a producer's behavior)

FILE NOTE: the Write tool refused to create out/REPORT.md, out/FOLLOWUP.md and out/RESULT.md ("subagents should return findings as text"). Nothing was written under /home/claude/billtap---emailpayments/items/FEAT-001-S3/fix-C18/dispatch/55-plan2-c5-g4/out/. The three files' contents are below, in this message. Please persist them.

======== out/RESULT.md ========
verdict: partial
Answered against contract: M21, M22, M23.
Partial inside them (not cold): the real producer of claims (unresolved, outside the roots); the M22 pair table is observed for 2-amount claims of distinct meanings only; the final consumer stops at the DecisionProposal and the declared types in src/app/types.ts (S6 is not in src/).
Follow-up missions: FU-1, FU-2, FU-3 (see FOLLOWUP).

======== out/FOLLOWUP.md ========
FU-1. Find the production emitter of Claim records (the detection pipeline named `extractClaims` in context/specs/.../06-Contracts-and-ownership.md:36, and the evidence seam `ingestEvidence`, handoff C6) in whatever repository or branch holds it. For each claim kind, state which meanings it emits, how many amounts per claim, and the order of the `amounts` array. Mark each as observed, derived or excluded.
FU-2. In the code that maps `DecisionProposal` to stored records and cards (the item called S6 in the S3 notes), trace every consumer of `DecisionProposal.ownerLocator`, `.templateDigest`, `CardSpec.amountCents`, and `apply_statement.expected.basis`, to a screen, subscriber or report. (At f91b06b, nothing in src/ reads any of these.)
FU-3. Establish whether any test or replay check compares an amount, locator or digest after replay (src/engine/replay.ts:23-65 returns outcome, ruleId and facts only). Cover all test files, not only src/engine/__tests__.

======== out/REPORT.md ========

# REPORT: Group 4, the amount a claim is about (M21, M22, M23)

Revision read: `/home/claude/billtap---emailpayments-src` at `f91b06bc17197723cd85dcfa5470a7666c38262e`. `git status` was clean before and after.
Paths are relative to that root unless prefixed `design:` (`/home/claude/billtap---emailpayments-design`) or `spec:` (`context/specs/BillTap-Email-Payment-Detection/`).
Reach words: observed, enumerated, derived, excluded, unresolved.

## Reproduction used (command grant)

Disposable copy at `/tmp/ep-research/ws`: the repo tree without `.git`, `items`, `history` or `views`, with `npm ci` run there. I wrote two probe files in it, `src/engine/__tests__/probe.test.ts` and `probe2.test.ts`. They call the real `decide()` through the existing `fixturesA.ts` builders. Outputs are in `/tmp/ep-research/probe-rows.json` and `/tmp/ep-research/probe2.txt`. Nothing in the roots changed. The inputs are my own constructed claims, not product examples.

Each meaning got a distinct figure and a distinct locator ID `L-<meaning>`, so the output shows which amount a reader used. The figures were: paid 7001, due 4002, statement_balance 5003, minimum_due 3504, balance 6005, past_due 2006, scheduled 8007, credit 9008.

Probe scope:
- Every single-amount claim (8 meanings) and every ordered two-amount claim with two different meanings (56 orderings), for each of the 8 kinds.
- Statements under each `cardTarget`: absent, `statement_balance`, `minimum_due`.
- The six kinds other than statement and past_due, each run twice: on a cycle with no attempts, and on a cycle with eight accepted attempts (one per figure).

Not probed (derived from the code): two amounts of the same meaning, and three or more amounts.

---

## M21 · Claim amounts and meanings (type B)

### The shape
`src/records/records.ts:100-111` (type alias at `:223`):

| Field | Type and notes |
|---|---|
| `id`, `observationId`, `eventIndex`, `eventKey`, `interpretation {bindingId, revision}` | identity; not in `ClaimView` |
| `kind` | `scheduled, received, failed, returned, cancelled, past_due, credit, statement` (`:102`) |
| `amounts` | array of the element below. The schema has no cardinality or per-kind constraint (`:103-107`) |
| `effectiveDate` | civilDate |
| `dateMeaning` | `payment, scheduled, statement, due, sent` (`:108`) |
| `identifiers` | `{value, meaning: biller_account, funding, processor_customer, unknown}[]` (`:109`). Only `biller_account` is read (`src/engine/relate.ts:36-41`, `ruledOut` `:43-45`) |
| `confirmationNumber?`, `scheduleId?`, `plainTextAgrees`, `attemptId?` | `:110`. `attemptId` is stored only and absent from `ClaimView` |

Amounts element (`records.ts:103-107`):

| Field | Meaning |
|---|---|
| `amountCents?` | Optional. The `cents` schema is a safe integer (`src/records/schema.ts:52-55`), so negatives pass. |
| `currency` | `usd` or `unsupported` |
| `meaning` | The full set is eight values (`:105`): `paid, due, statement_balance, minimum_due, balance, past_due, scheduled, credit`. There is no `failed` meaning. |
| `source` | `locator` (binding's own label), `template` (directory template), `generic` |
| `locatorId?`, `templateDigest?` | Optional strings. No cross-field constraint. |

There is no usability flag on the element.

`ClaimView = Pick<Claim, kind | amounts | effectiveDate | dateMeaning | identifiers | confirmationNumber | scheduleId | plainTextAgrees>` (`src/engine/types.ts:39-42`).

Order is preserved by the codec (`src/records/__tests__/codec.test.ts:230-235`). Every reader below depends on array order. Reach: derived (schema) plus observed (codec test).

### Where "usable" is decided
Four sites, not identical. Reach: enumerated (grep of `amountCents`, `currency`, `.amounts` over `src/` outside tests).
1. `amountOf` (`src/engine/relate.ts:141-143`): `meanings.includes(a.meaning) && currency==='usd' && amountCents!==undefined`, first match in **array order**. The `meanings` argument is a set, not a priority list.
2. `anyAmount` (`relate.ts:156-158`): `currency==='usd' && amountCents!==undefined`, array-first, any meaning.
3. `statementFacts` (`src/engine/decide.ts:299`): any amount with `meaning !== 'past_due'` and `amountCents !== undefined`, **with no currency test**. Its only effect is stored facts `amount: 'generic'` versus `'none'`. No rule reads that field (`src/engine/rules.ts` has no use of `.amount`). Probe: an `unsupported` statement_balance gave facts `generic` and no `expected`.
4. Zero-past-due test (`decide.ts:907-909`): `meaning==='past_due' && amountCents===0 && currency==='usd'`, then `source==='template'`, a `locatorId`, and `templateDigest === autoBasis.digest`.

No usable test checks sign. A statement_balance of -500 became `expected.amountCents=-500` in probe2.

Qualification is a separate test (`decide.ts:288-291`, `qualifies`): `source==='locator'`, or `source==='template'` with a digest equal to the binding's `autoBasis.digest`. `sourceOf` (`:164-175`) maps the same facts to `label | template_fresh | template_stale | other_template | generic`.

### Producers
**Built producers of Claim or ClaimView: none in `src/`.** Reach: excluded for `src/` and `scripts/`.
- The detection pipeline (`extractClaims`, `spec:06-Contracts-and-ownership.md:36`) and the evidence seam `ingestEvidence` (`design:FEAT-001-design-08_HANDOFF.md` C6, planned for `src/app/ingest.ts`) are not in the tree.
- `src/app/` holds only `types.ts` ("Declarations only: the application layer ... is S6's", `:3-4`).
- `src/ports/feat002.ts` declares mailbox and verifier ports only.
- `scripts/` holds `check.mjs` and one test.
- DD-07 (`design:...04_DECISIONS.md`) says FEAT-002's pipeline is the production producer.
- So there are no built-in patterns, rules or parser output to enumerate.

What exists as producers is test fixtures. Builders: `loc`/`tpl`/`gen`/`claim` (`src/engine/__tests__/fixturesA.ts:146-186`), `claimOf` (`fixturesB.ts:226-236`), one literal in `src/testing/storeSuite.ts:1412`, and one in `codec.test.ts:71-79`.

Meanings per kind in fixtures. This is a regex survey of 174 `claim('<kind>', [...])` literals plus helpers. It is observed, not exhaustive: claims built from a variable `amounts` (for example `decideOutcomes.test.ts:21`, `decideStatements.test.ts:80`) are not counted.

| Kind | Meanings found | Amounts per claim |
|---|---|---|
| received | `paid` (66 locator, 1 generic); `due` once (`reviewCycle1.test.ts:48`); one with no `amountCents` (`decideOutcomes.test.ts:80`) | 1 |
| scheduled | `scheduled` | 1 |
| failed | `paid` | 1 |
| returned | `paid` (25) | 1 |
| cancelled | `scheduled` (8), `paid` (3) | 1 |
| credit | `credit` | 1 |
| past_due | `past_due` | 1 |
| statement | `due` (17), `statement_balance`, `minimum_due`, `past_due` (template, 3) | 1 or 2: (statement_balance, past_due) S-15 C; (statement_balance, minimum_due) S-36 and codec R5; (due, past_due) |

No fixture claim other than a statement carries more than one amount. No fixture pairs `paid` with another meaning.

Specified (not built): "a payment claim carries exactly one paid, scheduled, failed or credit amount; a statement may carry several" (`design:...08_HANDOFF.md` line 195). `spec:02-Detection-and-trust.md:237`: a received claim takes its amount only from a paid amount. `design:...S3-DESIGN-NOTES.md` item 8 (line 73) states which amount each kind uses; the code differs in places (M22).

**Combinations one claim can carry in the code:** any array of the eight meanings, any `source`, any count, repeats allowed. Derived from the schema (`records.ts:103-107`). The engine accepted all 56 ordered pairs per kind without error. Whether the future producer emits a given combination is unresolved.

Tests that pin shape: `codec.test.ts:230-235`; `reviewCycle6.test.ts:99-108` (unsupported-currency scheduled amount is no amount); `decideOutcomes.test.ts:79-88` (received with no `amountCents`).

Coverage: `src/records/{records,schema,codec}.ts`, all `src/engine/*.ts` (grep for `amounts`, `amountOf`, `anyAmount`, `meaning`, `currency`), `src/store/*.ts`, `src/app/types.ts`, `src/ports/*.ts`, `src/testing/storeSuite.ts` (grep), `scripts/` (listing and grep), regex survey of `src/**/__tests__/*.ts`.

Surprise: nothing validates meaning-per-kind or amount counts anywhere. Every "which amount" rule lives in the engine readers.

---

## M22 · Every reader of a claim's amount (types J + A)

### Readers
Population found by grepping `amountOf`, `anyAmount`, `statementAmount`, `.amounts`, `amountFields`, `withSigner` over all of `src/` outside tests. Reach: enumerated. `combine.ts`, `state.ts`, `displace.ts`, `replay.ts`, `facts.ts`, `rules.ts` and `store/*` never read a claim's amounts.

"Array-first" means the first element in `amounts` order that passes the usable test.

| # | Reader (`path:line`) | Accepts, in order | Kinds | Output and consumer |
|---|---|---|---|---|
| R1 | `receivedFacts` `decide.ts:245-246` | `paid`; else `anyAmount` | received | `paid` flag = paid found. `source` = `sourceOf(paid ?? any)`. `match` = `matchAmount(..., paid?.amountCents)`. Feeds R9.* rules (`rules.ts:40-41, 172-199`: `autoEvidence` and R9.auto require `f.paid`) |
| R2 | `resolveReceived` `owner.ts:388` | `paid` only | received | Ties a receipt to a withdrawn attempt (`:424-428`), a numbered attempt (`:437`), a same-payment attempt (`:445-451`), a failed attempt (`:455-460`), a reported failure (`:466-474`), user entries (`:480-495`), and `heldPayment`/`confirmChecks` (`:350-368`). With no paid amount every amount test is skipped and the claim is placed as a new receipt (`:518-530`) |
| R3 | reported-failure test `owner.ts:469-470` | receipt side `paid`; failure side `anyAmount(f)` | received vs failed/returned/cancelled claims from this email, other events, and `state.reportedFailures` (`:305-312`) | `relation failed_on_or_before/after` (`:476-482`) |
| R4 | `namesReceived` `owner.ts:292-299` | correction side `anyAmount`; receipt side `paid` | failed/returned/cancelled against a same-email received claim (`:692`) | boolean; decides `link: same_email` |
| R5 | `namesScheduled` `owner.ts:277-285` | correction side `anyAmount`; scheduled side `scheduled`, else `anyAmount` | failed/returned/cancelled against a scheduled claim, from `resolveCorrection` (`:691`) and `scheduledFacts` (`decide.ts:271`). The amount branch is reached only when the two sides lack a shared schedule ID or confirmation number | boolean; sets `current` false on the scheduled claim (`decide.ts:269-272`) and the `same_email` link |
| R6 | `resolveCorrection` `owner.ts:631` | `anyAmount` | failed, returned, cancelled | Matches attempts (`:643-651`) and user entries (`:661-672`) by equal amount; owner and `link` |
| R7 | `resolveScheduled` `owner.ts:557` | `scheduled`, else `anyAmount` | scheduled | `states` (usable amount and `dateMeaning==='scheduled'`, `:578`) decides a reschedule; attempt tie (`:582-584`); user-entry tie (`:593-600`) |
| R8 | `scheduledFacts` `decide.ts:265` | `scheduled`, else `anyAmount` | scheduled | `source`; `money = holdMoney(..., amount)` (`:277`) |
| R9 | `scheduledChanges` `decide.ts:829` | `scheduled`, else `anyAmount` | scheduled | `create_attempt`, `allocate`, `reschedule_attempt` amounts (`:835-859`), then `applyChanges` (`state.ts:49`) |
| R10 | `resolveCredit` `owner.ts:705` | `credit`, else `anyAmount` | credit | Ties to an accepted attempt (`:707-710`) or user entry (`:718-731`) |
| R11 | `autoChanges` `decide.ts:713` | `paid`, else `anyAmount`, else `0` | received, after R9.same_payment / R9.user_payment / R9.auto | `create_attempt`/`allocate` amount, `payment_row` card amount (`:745-754`), `variableSettlement` (`:700-708`). Derived: every rule reaching it requires a paid amount, so the fallbacks are unreachable for a claim without `paid` |
| R12 | `askCard` `decide.ts:808` | `paid` only | received | Chooses `card_below_balance` over `partial` (`:809`) |
| R13 | `amountFields` `decide.ts:658-661` | `anyAmount` (array-first) | received and credit (`askCard` `:763`); failed/returned/cancelled (`reconcile` `:610`, `review` `:619`); several-owner events (`several` `:677`) | `CardSpec.amountCents`, plus `paidOn = claim.effectiveDate` whatever `dateMeaning` says. Public type `Card.amountCents` at `src/app/types.ts:50`; building stored cards is not in `src/` |
| R14 | `pastDueFacts` `decide.ts:446` | `past_due`, else `0` | past_due | `contradicts = amount > paid-after-statement` (`:464`) |
| R15 | `pastDueChanges` `decide.ts:936` | `past_due`, else `0` | past_due | `set_balance_assertion.amountCents` (`:939`); `past_due_after_payments` card amount (`:945`). Derived: reopen/alert need `contradicts`, which needs amount > 0 (`rules.ts:119-142`). Observed: a past_due claim with no past_due amount gave `ignore` and no change |
| R16 | `statementAmount` `decide.ts:280-286`, called at `:295` and `:872` | see M23 | statement | M23 |
| R17 | `minimum` in `statementChanges` `decide.ts:873, 891` | `amountOf(['minimum_due'])` | statement | `apply_statement.minimumDueCents` |
| R18 | `zeroPastDue` `decide.ts:907-909` | first element with meaning `past_due`, cents 0, usd | statement | `set_closure settled_per_statement` or `earlier_open` cards on earlier cycles (`:911-929`) |
| R19 | `statementFacts` fallback `decide.ts:299` | any non-past_due amount with cents, no currency test | statement | stored facts `amount: 'generic'` only |
| R20 | `withSigner` `decide.ts:534-546` | received: `paid`, else any; scheduled: `scheduled`, else any; credit: `credit`, else any; **every other kind: `anyAmount`** | all kinds with a single owner | `DecisionProposal.templateDigest` (picked amount is `template`, `:542`) and `ownerLocator` (`locatorId` for `locator`, the digest for `template`, `:543-544`; nothing for `generic`). Stored on `Decision` (`records.ts:147-148`). Nothing in `src/` writes a Decision from a proposal or reads either field |

Replay (`replay.ts:23-65`) re-decides from stored claims and compares only outcome and rule ID (`fixturesA.ts:302-317`), so no code or test checks that a replayed decision picks the same amount.

### Pair table
Observed in the probe (56 ordered pairs × each kind, plus 8 singles).

| Kind | Match / decide (owner, tie, amount written) | Card figure (R13) | Recorded locator and digest (R20) |
|---|---|---|---|
| received | **`paid` wins** wherever it sits (R1, R2, R11, R12). With no `paid`: no amount for matching (`paid` false, `match: no_basis`, no tie to any attempt) | **Array-first, any meaning.** `[due, paid]` shows the due figure on a `partial` card while match and tie use paid. A single non-paid amount shows on the card (observed `ask:due`, `another_payment_email:statement_balance`) | `paid` if present, else first |
| scheduled | **`scheduled` wins**, else first. Observed: `[paid]`, `[due]`, `[statement_balance]` each create a scheduled attempt and allocation for that figure under R8.notice | no card for these outcomes | `scheduled` if present, else first |
| credit | **`credit` wins**, else first. The matched attempt is the one whose amount equals it | **First** (`[paid, credit]` matches on credit, card shows paid) | `credit` if present, else first |
| failed, returned, cancelled | **First**, always. `[X, Y]` ties only to the attempt with X's amount (56 of 56 per kind) | First | First |
| past_due | `past_due` only, else 0 (R14, R15); other meanings ignored | past_due card uses the past_due amount | **First**: `[paid, past_due]` records `L-paid` |
| statement | see M23: `statement_balance` > `due` > `minimum_due`, with one array-order exception. `balance`, `paid`, `scheduled`, `credit`, `past_due` are never chosen | no card carries a statement amount | **First, not the chosen amount.** In pairs where an `expected` was set, the recorded locator differed from the chosen amount's in 18 pairs (target absent), 13 (`statement_balance`) and 17 (`minimum_due`) |

Pairs where readers of one claim disagree (observed):
- received: every `[X, paid]` with X≠paid (7 pairs): card shows X, tie, match and locator use paid. Also every received claim with no `paid`: the card shows a figure, matching sees none.
- credit: every `[X, credit]` (7 pairs): card shows X, tie and locator use credit.
- statement: every pair where the chosen amount is not first, for example `[paid, statement_balance]`, `[past_due, statement_balance]`, `[due, statement_balance]`, `[minimum_due, statement_balance]` (expected from statement_balance, locator from the first).
- scheduled and the failed family: the match amount and the locator agree with each other for every pair. They differ from each other across kinds: R5 `namesScheduled` reads a correction's first amount but the scheduled claim's `scheduled` amount (derived from `owner.ts:282-283`).

Derived, not run: two amounts of the same meaning use the array-first usable one everywhere; a later one is never read. An unusable first element is skipped by every reader (probe2: `[no-cents statement_balance, due]` used due and its locator).

### Doc versus code
- `design:...S3-DESIGN-NOTES.md` item 8: a failed/returned/cancelled claim uses "its one amount whatever its meaning" (code: first usable, same when there is one). A received claim with no paid amount "uses its first amount for display" (code: display and the recorded locator, R13 and R20).
- `spec:02-Detection-and-trust.md:237`: "A received claim takes its amount only from a paid amount". The engine matches only on paid but still shows and records the first amount.
- Notes line 569 (A15): `ownerLocator` and `templateDigest` "come from the amount decided on". For statements, past due and corrections the code takes `anyAmount` (R20), not the amount a statement decides on.

### Tests
- R1/R2/R12 (paid): `decideOutcomes.test.ts:79-88`; `reviewCycle1.test.ts:47-49` (an amount due never confirms a scheduled payment); `matching.test.ts:225-300`; `reviewCycle14.test.ts:57-98`.
- R6 (corrections): `decideCorrections.test.ts` S-07 to S-35 (single `paid` amounts); `reviewCycle7.test.ts:28-135`; `reviewCycle9.test.ts:67-100`.
- R4/R5: no test names `namesReceived` or `namesScheduled`. Behavior is pinned through `reviewCycle3.test.ts:26-46`, `reviewCycle4.test.ts:56-`, `reviewCycle9.test.ts:85-100`, and S-35 in `decideCorrections.test.ts:372-`. I did not check whether any of these varies meaning order.
- R7-R9 (scheduled): `reviewCycle9.test.ts:32-66`; `reviewCycle6.test.ts:90-110`; `decideOutcomes.test.ts:474` (S-23).
- R10 (credit): `decideOutcomes.test.ts:735-760` (S-39); `reviewCycle1.test.ts:194`; `reviewCycle17.test.ts:146-156`.
- R14/R15: `decideStatements.test.ts:167-278` (S-28, S-32); `reviewCycle14.test.ts:118-140`.
- **No test gives a non-statement claim more than one amount**, so none of the pair rows for received, scheduled, credit, corrections or past_due is pinned by a test. The R20 `ownerLocator` is asserted by no test. `templateDigest` is asserted at `decideStatements.test.ts:59, 90, 307`.

### Final consumers
Reach: enumerated within `src/`.
- Engine output ends in `decide()`'s `DecisionProposal[]`: `changes` (`src/engine/types.ts:108-209`), `cards` (`CardSpec`, `:225-241`), `effects`, `ownerLocator`, `templateDigest`, `inputs`. Within the engine, `applyChanges` (`state.ts:49`) applies the changes to in-memory state between claims of one email.
- S3 notes item 16 says "S6 maps each [Change] to record writes". S6 is not in the tree. `src/store/effects.ts:9` `RecordChange` is record-level, not the engine's `Change`.
- So the card amount (`Card.amountCents`, `src/app/types.ts:50`) and the cycle figures (`EmailCycleView.expected`, `:84-90`) are **specified** (declared types) and **built** only up to the engine's proposal. They are **available** to no consumer in this tree.

Coverage: `src/engine/{owner,decide,relate,combine,state,displace,replay,facts,rules,types,index}.ts`, `src/records/records.ts`, `src/app/types.ts`, `src/store/{effects,kernel}.ts` (grep), `src/engine/__tests__/*.ts` (grep and targeted reads), and the two probes.

Surprises:
- `amountOf`'s meaning list is a set. `['statement_balance','due']` in the minimum-due branch (`decide.ts:281`) is decided by array order.
- The card figure for a received claim is array-first even when `paid` is the amount used to match.
- A scheduled claim with no `scheduled` amount still creates a scheduled attempt for the first amount of any meaning.

---

## M23 · Statement amount and its destinations (type A)

### The chooser: `statementAmount` (`src/engine/decide.ts:280-286`)
```
cardTarget === 'minimum_due'      : amountOf(['minimum_due']) ?? amountOf(['statement_balance','due'])
cardTarget === 'statement_balance': amountOf(['statement_balance']) ?? amountOf(['due'])
cardTarget absent                 : amountOf(['statement_balance']) ?? amountOf(['due']) ?? amountOf(['minimum_due'])
```
- Meanings considered: `statement_balance`, `due`, `minimum_due`.
- Never chosen: `balance`, `past_due`, `paid`, `scheduled`, `credit`. Observed: each alone gives no `expected` under all three targets.
- `past_due` is read separately (R18 and R14/R15).
- Set-style first match: `amountOf(['statement_balance','due'])` is the array-first of the two (minimum-due branch only).

### Tracking setting: representation and reads
- `HostBill.cardTarget?: 'statement_balance' | 'minimum_due'` (`src/ports/host.ts:41`), read from the host at each decision. It is not stored on a cycle or binding. It is copied with the host read into `DecisionContext.state.host` (`decide.ts:998`) for replay.
- `design:...08_HANDOFF.md` line 547 and H-06 (line 1123): BillTap does not hold it today ("absent in BillTap until H-06: the adapter reports kind 'unset', no cardTarget"). So for the host as described, the "absent" branch is the live one. Specified; built is the port field only.
- Readers of the value (grep of `cardTarget` outside tests): `decide.ts:281, 284` (chooser), `:809` (`!== undefined` only), `:889` (basis), `:919` (`=== 'statement_balance'`). Nothing else.

### Gates before the chosen amount is used
- `statementFacts` (`decide.ts:293-303`): `qualifying` / `qualifying_zero` if the chosen amount `qualifies`; `generic` if it does not, or if nothing was chosen but a non-past_due amount has cents; else `none`.
- `statementChanges` (`:872-901`): `sets = amount qualifying(_zero) && agrees && !uncertain && (!templateBinding || stampFresh)` (`:870`), and `!staleBalance` (`olderThanBalance`, `:392-395`).
- Rules first: `R7.unverified`, `R7.ambiguous`, `R7.no_owner` ignore (`rules.ts:148-150`); otherwise `R7.statement` (`:151`).
- A statement older than the stored statement date of the cycle (or undated against one) emits no `apply_statement` at all (`:884-886, 892`).

### Destinations
Each is a `Change`. Its in-memory effect is in `state.ts`. Persistence is not built (see M22 final consumers).

1. **`expected`** (`decide.ts:888-890`): `apply_statement.expected = {amountCents: chosen.amountCents, basis}`. `basis='minimum_due'` only if `cardTarget==='minimum_due' && chosen.meaning==='minimum_due'` (`:889`), else `'statement'`.
   - `applyChanges` (`state.ts:142-150`) writes `cycle.expected = {amountCents, basis, decisionId: null}` and **deletes `settledAmount`**. It also sets `statementDate` from the same change.
   - Readers: `cycleFacts` (`combine.ts:351-356`; `settledAmount` first, else `expected`); `combineFacts` (`:160-162, 171`: `remainingCents = max(0, expected - counted payments)`, `owedCents = expected`, basis `'expected'`; a `balanceAssertion` takes precedence at `:148-159`); `matchAmount` (`relate.ts:166-176`, where `statementBacked` makes receipts compare against `remainingCents`); and through it R1 `match`, `holdMoney`, and `variableSettlement` (`decide.ts:700-708`).
   - `expected.basis` is carried into `EmailCycleFacts.expected` (`combine.ts:32`) and `EmailCycleView.expected.basis` (`src/app/types.ts:90`). **No engine code branches on `basis`** (grep of `.basis` outside tests finds only writes and that pass-through). So `minimum_due` versus `statement` has no effect inside the engine.
   - Zero: a chosen qualifying `0` writes `expected.amountCents=0`. When `amount==='qualifying_zero'` and not stale it also writes `set_closure nothing_due` with `asOf: statementDate` and `end_hold` (`:899-907`). A later positive expected lifts a `nothing_due` closure with `clear_closure` (`:896-898`).
2. **minimum due** (`:891`): `apply_statement.minimumDueCents = minimum.amountCents`, where `minimum = amountOf(['minimum_due'])` (`:873`).
   - Set **only inside the `sets && chosen defined && !stale` branch**, and only if `qualifies(minimum)` (its own source test, independent of the chosen amount's).
   - `state.ts:149` writes `cycle.minimumDue`.
   - Reader: `decide.ts:807-809` (`askCard`, `match: below`): `card_below_balance` if `cardTarget !== undefined`, a minimum exists, and paid ≥ it; else `partial`.
   - Also `displace.ts:45` (counts `minimumDue` as email state) and `state.ts:28` (moved with lineage).
3. **Recorded locator and digest:** `withSigner` (`decide.ts:534-546`) uses `anyAmount(claim)` for a statement. That is the array-first usable amount of any meaning, **not** `statementAmount`'s.
   - Observed in all three targets: `[paid, statement_balance]` sets `expected` from statement_balance but `ownerLocator=L-paid`.
   - probe2: `[template D9 past_due, template D1 statement_balance]` sets `expected` from the D1 amount but records `templateDigest=D9` and `ownerLocator=D9`.
   - `[generic paid, locator statement_balance]` sets `expected` and records no locator or digest.
   - For a template amount `ownerLocator` is the digest, not the locator ID.
4. **Cards:** none. A statement decision builds no amount-bearing card. The only statement cards are `earlier_open` (`decide.ts:919-925`, no amount). `amountFields` is not called for statements.
5. **Facts:** `StatementFacts.amount` (`facts.ts:51`) is stored in `DecisionInputs.facts`. No rule reads it.
6. **R18 zero past due** (`decide.ts:907-929`): independent of the chosen amount. Closes earlier open cycles `settled_per_statement`, or on a `statement_balance` target (or an undated statement) asks with `earlier_open` cards (`:919`).

### Minimum-due target, claim carries both statement balance and amount due (observed)
- `minimum_due` also present: `expected` = the minimum (basis `minimum_due`) and `minimumDueCents` the same figure. Balance and due are ignored. Observed in `[due, minimum_due]` and `[statement_balance, minimum_due]` in both orders.
- `minimum_due` absent, both present: `expected` is **the array-first of the two**, basis `statement`. Observed: `[due, statement_balance]` gave due; `[statement_balance, due]` gave statement_balance. This is the only (target, pair) in the probe where the outcome depends on array order (0 of 28 unordered pairs under the other two settings).
- `minimum_due` absent, only one of the two: that one, basis `statement`.

### Per-setting table (probe; locator-source amounts, fresh stamp)

| Claim carries | target absent | `statement_balance` | `minimum_due` |
|---|---|---|---|
| `statement_balance` alone | expected = it, basis statement | same | same |
| `due` alone | expected = it, statement | same | same |
| `minimum_due` alone | expected = it, **basis `statement`**, minimumDue = it | **no expected, no minimumDue, facts `generic`** | expected = it, basis `minimum_due`, minimumDue = it |
| `statement_balance` + `due` | statement_balance | statement_balance | array-first of the two |
| `statement_balance` + `minimum_due` | statement_balance, minimumDue set | statement_balance, minimumDue set | minimum |
| `due` + `minimum_due` | due, minimumDue set | due, minimumDue set | minimum |
| `balance`, `paid`, `scheduled`, `credit` or `past_due` alone | no expected; facts `generic` (`none` for past_due) | same | same |
| `minimum_due` + a non-chosen meaning (`paid`, `balance`, `past_due`, ...) | expected = minimum, minimumDue set | no expected, no minimumDue | minimum |

Counts of two-amount orderings that set `expected` (of 56): 36 under target absent, 26 under `statement_balance`, 36 under `minimum_due`. `minimumDueCents` was set in 14, 4 and 14 orderings, always when the pair contained `minimum_due` and an `expected` was set.

Not probed: a stale stamp, a template binding with a non-matching digest on the minimum, or a statement older than the stored one. Tests pin those (below).

### Document versus code
- `design:...S3-DESIGN-NOTES.md` "Expected amount" (lines 320-324): target `minimum_due` takes the minimum, "otherwise the statement balance, else the amount due". The code, for target `minimum_due` with no minimum, takes the array-first of `statement_balance`/`due`, not the statement balance first.
- The same text gives no `minimum_due` fallback for a bill with no `cardTarget`. The code adds one (`decide.ts:285`) and records basis `statement`.
- `spec:03-Decisions-and-scheduling.md:63` lists the meanings that set the expected amount as "due, statement balance or minimum due" with no precedence or card-target text. Line 82 ("the amount the user tracks") is the only target text. So the choice among two present meanings under the absent target is **not specified** in these documents. Gap flagged, not resolved.

### Tests per bill setting, and gaps
- **Absent target:** S-12 `decideStatements.test.ts:13-83` (`due`; label, generic, template with stale stamp); S-14/S-15 A,B `:85-128`; S-28 and S-32 (`:167-278`). **No test** has an absent target with `minimum_due` alone, or `minimum_due` beside `statement_balance`.
- **`statement_balance` target:**
  - S-15 C `decideStatements.test.ts:130-157` (statement_balance + template past_due 0: expected 50000, `earlier_open` card).
  - S-36 B (`:299-312`; both amounts: expected 50000, minimumDue 3500).
  - `reviewCycle14.test.ts:99-116` (minimum only: `expected.amountCents` not 3500; paying the minimum never settles).
- **`minimum_due` target:** S-36 A (same file, `:299-312`; both amounts: expected 3500, basis `minimum_due`, minimumDue 3500). **No test** for a minimum target with no minimum on the statement (the array-order case) or with `due` only.
- Stored `expected`/`minimumDue` consumed by receipts: `matching.test.ts:225-300` (S-61 part D, seeded directly into `CycleState`, not produced by a statement); `decideOutcomes.test.ts:204-228` (S-03 B, C).
- Stale and ordering gates: `reviewCycle14.test.ts:40-56`; `reviewCycle13.test.ts`; S-12 C (`:53-83`); `decideStatements.test.ts:38-52` (generic `0` only opens the window).

Coverage: `src/engine/decide.ts`, `state.ts`, `combine.ts`, `relate.ts`, `displace.ts`, `rules.ts`, `src/ports/host.ts`, `src/app/types.ts`, `src/records/records.ts` (`CycleState` `:185-205`), design and spec files (greps), `decideStatements.test.ts` and `reviewCycle14.test.ts` (read), other tests by grep, and the probes.

Surprises: `expected` can be written from one amount while the decision records the locator and digest of a different amount of the same claim; `expected.basis` has no reader.

---

## Cross-mission discoveries
1. One `amounts` array, five different pickers:
   - array-first (`anyAmount`) for correction matching, card figures, and the recorded locator of statement, past_due and correction claims;
   - meaning-first with array-first fallback for scheduled and credit;
   - paid-only for received matching;
   - `statement_balance` > `due` > `minimum_due` for statements, with the one array-order exception;
   - `past_due`-only with a zero default.
2. The stored `Decision.ownerLocator`/`templateDigest`, the card figure, and `expected` can each rest on a different amount of one claim (M22 R13, R20; M23).
3. At this revision there is no producer, no ingest, and no persistence of `Change` or `CardSpec`. Every "final consumer" statement stops at the `DecisionProposal` or the declared types in `src/app/types.ts`.
4. Replay compares outcome and rule ID only (`fixturesA.ts:302-317`). A changed amount, locator or digest would not be noticed by it. Derived from the comparison, not tested.

## Partial missions and reach limits
None is `trail cold`.
- M21 producers: **unresolved** for the real producer. It is outside the repositories given. What it emits per kind and meaning, and in what order, would settle every array-order row above.
- M22 pair table: observed for two-amount claims of distinct meanings. Same-meaning repeats and three or more amounts are derived, not run. No test pins a non-statement multi-amount claim.
- M22/M23 final consumer stops at `DecisionProposal` and the `src/app/types.ts` declarations; S6 is not in `src/`.
- The M21 test survey is a regex over literals; variable-built `amounts` are not counted.

Files I wrote (outside the roots, disposable): `/tmp/ep-research/ws/src/engine/__tests__/probe.test.ts`, `/tmp/ep-research/ws/src/engine/__tests__/probe2.test.ts`, `/tmp/ep-research/probe-rows.json`, `/tmp/ep-research/probe2.txt`.
Files the skill asked for but I could not write: out/REPORT.md, out/FOLLOWUP.md, out/RESULT.md (contents above).

Nothing new about the user came up that is worth saving to memory.
