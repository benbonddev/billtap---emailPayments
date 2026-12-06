verdict: complete (M18 to M21 answered; no mission partial or trail cold)

NOTE ON FILES: the skill asks for out/REPORT.md, out/FOLLOWUP.md and out/RESULT.md in /home/claude/billtap---emailpayments/items/FEAT-001-S3/fix-C18/dispatch/79-plan2-p2-g4/out/. The Write tool refused ("Subagents should return findings as text, not write report files"), so I wrote nothing there and did not work around the refusal. The full report is below; the caller needs to save it if it must exist on disk. Full raw probe output for every call (all proposal fields, `facts`, combined views before and after) is in /tmp/m18-probe/out/<label>.json (47 files); probe sources are /tmp/m18-probe/src/engine/__tests__/probe18{a,b,c,d,e,f}.test.ts and probe18.helpers.ts.

(Coordinator note under D-010: the FOLLOWUP text is transcribed to `research/FOLLOWUP-p2-g4.md` and the RESULT line to
`dispatch/79-plan2-p2-g4/out/RESULT.md`; the report follows verbatim.)

# REPORT: group 4, cards and proposals across cycles (M18 to M21)

**Revision read.** /home/claude/billtap---emailpayments-src at f91b06bc17197723cd85dcfa5470a7666c38262e (confirmed with `git rev-parse HEAD`; `git status` clean before and after). Paths below are relative to that root's `src/`.
**Where code was run.** A disposable copy at /tmp/m18-probe (made with `git archive` of that revision, then `npm ci`, `npx jest`). The roots were not changed. (/tmp/ep is an older copy that was already on disk and was not used.)
**Method.** Probes use the existing helpers in `src/engine/__tests__/fixturesA.ts` and `fixturesB.ts` (`bill`, `occ`, `binding`, `claim`, `loc`, `attempt`, `alloc`, `cycle`, `input`, `verified`, `unsigned`; `hostBill`, `occurrence`, `allocation`, `cycleState`). Each probe JSON-stringifies its `DecideInput` or `DisplaceInput` before and after the call. No argument changed in any call (`argumentChanged false` everywhere, including `displace`), and no call threw. Each call's changes were applied with `applyChanges` (`state.ts:49`) to get "after" views.
**Defaults chosen where a case leaves them open.** `bill-A` fixed, monthly; binding `bnd-A1` rev 1, `autoLevel 'auto'`; locator-sourced amounts (`loc(cents,'paid'|'credit'|'scheduled')`); `plainTextAgrees true`; no confirmation numbers or schedule IDs; verdict `verified(now)` unless "unsigned"; now = device = anchored. OCT is `bill-A@2026-10-15`, NOV is `bill-A@2026-11-15`. Attempts are reported/accepted, binding revision 1. Entries are host payments (`intent settled`) on a host occurrence. Combined views are `combinedOf(key,state)` (`combine.ts:385`), shown as remaining / settled / basis / rows.

**Standard branch** (each case adds its own): `decide` `engine/decide.ts:100` -> `resolveEvent` `owner.ts:131` -> `candidatesOf` `owner.ts:80` -> `resolveCandidate` `owner.ts:155` -> `resolveCandidateFor` `owner.ts:167` -> `resolveReceived` `owner.ts:386` / `resolveCorrection` `owner.ts:618` / `resolveCredit` `owner.ts:704` -> `unitsOf` `decide.ts:75` -> `decideUnit` `decide.ts:506` -> `refineUnit` `:490` -> `factsOf` `:177` (`receivedFacts` `:244`, `correctionFacts` `:419`, credit facts `:216`) -> `firstMatch` `rules.ts` -> `buildProposal` `:573` -> (`several` `:664` / `askCard` `:760` / reconcile `:607` / review `:616`) -> `withSigner` `:534` -> returned. State is carried between units by `applyChanges` inside `decide` (`decide.ts:121`, `:127`).

---

## M18 · J and B · every place that fills a card's cycles and choices

### Shapes (type B)

**CardSpec** (`engine/types.ts:225-242`), one per `DecisionProposal.cards[]`:
- `kind`, `billIds[]`, `occurrences[]`, `actions[]`, `verified`, `priority` and `wording {reasonCode, params}` are always present.
- `amountCents?` and `paidOn?` are optional.
- `attempts?: RecordRef[]` is "the payment the card concerns".
- `payments?: PaymentId[]` is "the user's BillTap entry the card concerns".
- `options?: {billId, occurrence}[]` is "the bill and cycle pairs a picker offers".
- A `RecordRef` is `{id}` or `{local, proposal?}` (`types.ts:123-125`; `refTo` `state.ts:19`).

**DecisionProposal.candidates** (`types.ts:283`): `{binding:{bindingId,revision}, occurrence}[]`. It is stored on the Decision record as `candidates: arr(json)` (`records/records.ts:148`).

**OwnerResolution** (`records.ts:61-75`): `existing_attempt{attemptId}` | `owner{binding,occurrence,early}` | `candidates{options:{binding,occurrence}[]}` | `none`.
- An owner carrying several options is `kind 'candidates'` with `options` only. There is no `cycles` field on `OwnerResolution`.
- `cycles` exists only on the engine-internal `CandidateResolution` (`owner.ts:37-38`). `optionsOf` (`owner.ts:126-129`) and `ownerResolutionOf` (`decide.ts:563`) turn it into `owner.options`.
- So the mission's "owner's `options` and `cycles`" maps to `owner.options` in stored form and `CandidateResolution.cycles` internally (observed).

**Stored Card record** (`records.ts:153-157`): `id, kind, decisionId, decisionRevision, billIds[], occurrences[], cycleRevisions{occurrence->int}, hostFingerprints{occurrence->str}, attemptRevision?, bindingRevision?, actions[], state open|answered|stale, wording`. It has no `options`, `attempts` or `payments` field.

### How records.ts stamps a Card with the revisions of the cycles it names (enumerated)
It does not. `records/records.ts` holds only the schema (`:153-157`); no code in it computes stamps. A search of `src` for `cycleRevisions|hostFingerprints|decisionRevision|'Card'` finds only these non-test sites:
- the schema (`records.ts:154-155`);
- the store kernel's finalize mode (`store/kernel.ts:317-334`): a finalizer may write a Card only if the card was written in the same commit, and may change only `cycleRevisions, hostFingerprints, attemptRevision, bindingRevision, decisionRevision, state`; any other card may only go open -> stale; it may not create a card (`:322`);
- `store/effects.ts:140-142` (a Card write raises only the bills in `billIds`, not occurrences);
- the `Finalizer` type (`store/port.ts:56-75`).

The only finalizers present are `noopFinalizer` and `recordingFinalizer` (`testing/storeSuite.ts:62-76`), which stamp nothing. No code at this revision maps a CardSpec to a Card record or computes the stamp values.

The rule exists only as design text:
- DD-23 (design copy `FEAT-001-design-04_DECISIONS.md`): stamped "post-commit `cycleRevision` of each occurrence they show".
- Handoff `FEAT-001-design-08_HANDOFF.md:316-322` and `:342-346`: the picker is stamped by "the attempt's `revision`; `hostFingerprints` of the offered occurrences".
- The design text does not say whether "occurrences they show" is read from the card's `occurrences` or `options`.

### Sites (enumerated by grep over all of `src/**/*.ts` outside `__tests__`; card-producing files are `decide.ts` and `displace.ts` only)
Key to the last column: S = sorted, D = duplicates removed, none = neither.

**Resolution sites, which feed `candidates` and cards through `res`:**

- **O1 `owner.ts:80-105` `candidatesOf`.** Reads `event.interpretations`, one Candidate per bound, not-ruled-out interpretation whose bill is in the host read. **S** by (billId, bindingId, revision) at `:103`. **No dedupe**: the same binding named twice gives two candidates (7b-ii).
- **O2 `owner.ts:126-129` `optionsOf`.** Reads `r.cycles ?? [r.occurrence]` and the view's binding. none.
- **O3 `owner.ts:261-271` `newPaymentCycle` and `owner.ts:538-550` `assignReceipt`.** `cycles = opened.map(key)` when more than one open cycle's window has opened by the date. **S** by (dueDate, key) through `occurrencesInOrder` (`relate.ts:48-51`).
- **O4 `owner.ts:399` and `:608`.** `cycles: placed.cycles` copied onto the resolution.
- **O5 `owner.ts:679-687` `resolveCorrection`, link `several`.** Sets `owner = {candidates, options}`, `attemptIds`, `paymentIds`. It reads `linked` (email attempts by confirmation/schedule id, else by amount and watch period, `:623-650`) and `entries` (user entries by amount and watch period, not paired, `:655-666`).
  - `occurrences` at `:680` is **D** (`new Set`) but not S: attempts' cycles come first (in `billAttempts` order, effectiveDate then id, `:381-384`, each through `occurrenceOfAttempt`), then entries' cycles in occurrence order.
  - `attemptIds = linked.map(id)`.
  - `paymentIds = entries.map(e => e.paymentId)` at `:686` is neither S nor D (7d-D1: `["pay-1","pay-1"]`).
  - `res.occurrence = occurrences[0]`.
- **O6 `owner.ts:454-457`, receipt step 2 with several same-payment matches.** `attemptIds = same.map(id)`; the unit's cycle is that of `same[0]`. **S** by (effectiveDate, id) from `billAttempts`. No D.
- **O7 `owner.ts:487-504`, receipt step 4 with several tied entries.** `paymentIds = tied.map(...).sort()` at `:501`; the unit's cycle is the first tied entry's (occurrence order). **S**, no D.
- **O8 `owner.ts:451`, `:512` (with `laterCycle` `:243-251`).** The unit's cycle is the later cycle; `attemptIds [a.id]` or `paymentId` names a payment on the earlier cycle.
- **O9 `owner.ts:348-360` `heldPayment`, `:372-379` `confirmChecks`, `:391-416`.** `attemptIds` are the accepted email payments of one cycle (from `cycleFacts`, **S** by (paidOn, ref), `combine.ts:329`), with the confirmed attempt id prepended (`[a.id, ...held.attemptIds]`).
- **O10 `owner.ts:431`.** `attemptIds [withdrawn.id]`.
- **O11 other `attemptIds`/`paymentId` sites** at `:477, :523, :528, :569, :588, :597, :673, :677, :696, :700, :713, :738`; `owner.ts:731-732` (credit, several entries) uses `paymentIds = refunded.map(...).sort()` (**S**, no D), and the first refunded entry in occurrence order supplies the cycle.

**Proposal and card sites:**

- **P1 `decide.ts:524`.** `proposal.candidates` is `unit.owner.list.flatMap(optionsOf)` for a `several` unit; `optionsOf(single)` when a single owner has `cycles`; **otherwise `[]`**. none. A single owner whose `owner.kind` is `candidates` because of correction link `several` (O5) has no `cycles`, so `candidates` is `[]` (7a, 7d).
- **P2 `decide.ts:554-566` `ownerResolutionOf`.** `proposal.owner.options` is the same list for `several` or `cycles`, else the resolution's own `owner` (so O5's options).
- **P3 `decide.ts:664-694` `several()`.** `options` at `:672` is `list.flatMap(r => (r.cycles ?? [r.occurrence]).map(o => ({billId, occurrence: o})))`; `billIds` at `:673` is `[...new Set(...)]`; `occurrences` at `:674` is `options.map(occurrence)`. Cards: `two_bills` (`:680-684`), `failure_unverified` or `which_payment_failed` (`:686-690`); no `attempts`, no `payments`. `billIds` is D; `occurrences` and `options` are neither S nor D, so they repeat any shared (billId, occurrence) pair (7b).
- **P4 `decide.ts:607-615`, reconcile card `which_payment_failed` for a single owner.**
  - `occurrences [occ ?? res.occurrence]`.
  - `attempts` is `res.attemptIds` when non-empty or when `res.paymentIds` is defined, otherwise `acceptedOn(state, cycle)` (`:648-651`: accepted email payments of that cycle, **S** by (paidOn, ref) via `cycleFacts`).
  - `payments` is `res.paymentIds` as is when defined, otherwise (only when `res.attemptIds` is empty) `entriesOn(bill, cycle)` (`:653-656`: every host entry of that one occurrence, ids `.sort()`, **no D**).
- **P5 `decide.ts:616-624`, review card `failure_unverified` for a single owner.** `occurrences` is `[]` if `occ === null`, else `[occ]`; `attempts = res.attemptIds.map(refTo)`; `payments` is `[res.paymentId]` or `res.paymentIds` as is.
- **P6 `decide.ts:753-755`, R9.auto `payment_row`.** `occurrences [res.occurrence]`, `attempts [{local:0}]`.
- **P7 `decide.ts:760-796` `askCard`, helper `card()` at `:766-768`.**
  - Every card built through `card()` has `occurrences [res.occurrence]`.
  - `payments` comes from `res.paymentId` or `[...res.paymentIds]` (a copy, same order).
  - `attempts` is passed only for `refund_matches` (`:770`), `another_payment_email` (`:784-786`, `:793`) and `receipt_after_return` (`:796`), as `res.attemptIds.map(refTo)`.
  - `receipt_differs`, `early_payment`, `partial`, `card_below_balance` and `ask` carry none.
- **P8 `decide.ts:774-780`, `askCard` `res.cycles` branch.** `two_cycles`: `occurrences = res.cycles`, `options = res.cycles.map(...)`; `attempts` only when `res.places === true`. **S** by (dueDate, key).
- **P9 `decide.ts:920-922`.** `earlier_open`: `occurrences [o.key]`, one card per earlier open occurrence, in `occurrencesInOrder`.
- **P10 `decide.ts:943-945`.** `past_due_after_payments`: `occurrences [occ]`.
- **P11 `displace.ts:73`.** `options = bill.occurrences.filter(o => o.state==='open').map(...)`. It reads the watch read's host `state` only. Neither S nor D (derived; no sort in the file).
- **P12 `displace.ts:85-90`.** `displaced_payment`: `occurrences = options.map(occurrence)`, `options`, `attempts [{id}]`, `amountCents` = sum of that attempt's live allocations on the displaced cycle (`:84`), `paidOn` = the attempt's effectiveDate, `verified = attempt?.source === 'reported'`. `here` = live allocations on the displaced cycle, sorted by allocation id (`:60-61`); grouped per attempt in first-seen order (`:75-77`).
- **P13 `displace.ts:94`.** `candidates: []` always.
- **P14 `displace.ts:62-71`, `:97-102`.** Lineage moves (`reallocate` per live allocation): not cards.

No other site exists. `contextOf` (`decide.ts:964`) copies state; `replay.ts` rebuilds units through `resolveEvent`/`decideUnit`; `src/app/types.ts:44-56` declares a public `Card` (`occurrences`, `billIds`, `link`; no `attempts`/`payments`/`options`) and nothing builds one. Reach: enumerated.

**Coverage line (M18).** Files read in full: `engine/types.ts, owner.ts, decide.ts, displace.ts, state.ts, relate.ts, combine.ts, rules.ts, replay.ts`, `records/records.ts`. Read in part: `store/kernel.ts:300-345,445-470`, `store/effects.ts:125-160`, `store/port.ts:40-110`, `app/types.ts:40-112`, `testing/storeSuite.ts:55-85`, design handoff 270-282 and 316-348, DD-23. Searches: `cycleRevisions|hostFingerprints|decisionRevision|'Card'` (src); `occurrences|options:|attempts:|payments:|candidates` (engine); `cards.push|cards:|CardSpec` (src); `paymentIds|attemptIds|cycles` (owner.ts); `finaliz` (src); `candidates` (src). Probes: 7b-vi, 7f-F1.

---

## M19 · A · a failure or interpretations reaching several cycles

### C18-7a. A failure that fits an email payment allocated on OCT and the user's entry on NOV

**Input as built (A1, label `7a-A1-verified`).**
- Host read: `bill-A` with `occ('bill-A','2026-10-15',{owed:10000})` (open, no payments) and `settledOcc('bill-A','2026-11-15',10000,'pay-1','2026-10-26')` (settled, `payments [{pay-1,10000,2026-10-26,settled}]`).
- Binding `bnd-A1`. Attempt `att-1` (10000, effectiveDate 2026-10-14, reported, accepted, no confirmation number). Allocation `alloc-1`: `att-1` -> OCT, 10000. Cycle records for OCT and NOV (revision 1).
- Observation verified (`acmepower.example`), now 2026-10-27T15:00Z. One event, one interpretation, one claim `claim('failed',[loc(10000,'paid')],'2026-10-27')`.
- Dates were chosen so both fit. The attempt's watch ends 2026-10-28: NOV's window opens 2026-10-25 (`relate.ts:77`, 21-day lead), and `max(Oct 25, mark+14)` is Oct 28 (`relate.ts:106-113`). The entry's watch on the last cycle runs to mark+35.

Other builds:
- A2 `7a-A2-unsigned`: unsigned verdict.
- B1/B2 `7a-B1-verified-mirror`, `7a-B2-unsigned-mirror`: entry `pay-1` on OCT and `att-1` on NOV.
- C1 `7a-C1-cancelled-verified`: A1 with a `cancelled` claim.

**Branch.**
- `resolveCorrection` `owner.ts:618`: `pool` (`:619`) -> `linked` by amount (`:643`), where `wentOut` is true for `att-1` and `watched(Oct14, OCT)` holds -> one attempt.
- `entries` loop (`:655-666`): `pay-1` on NOV passes amount and `watched` and is not in `pairedTo` (`:657-659`) -> one entry.
- `linked.length + entries.length === 2` -> `owner.ts:679-687` returns `owner = candidates[OCT, NOV]`, `occurrence OCT`, `link 'several'`, `attemptIds ['att-1']`, `paymentIds ['pay-1']`.
- `unitsOf` (`decide.ts:75`): `res.cycles` is undefined, so the unit key is `0:failed`.
- `correctionFacts` (`decide.ts:419-441`): `link several`, `cycle closed` (OCT is settled).
- Rule `R6.several` (verified, `rules.ts:83`) or `R5.review` (unsigned, `rules.ts:77`).
- Card from `buildProposal` `decide.ts:607-615` (reconcile) or `:616-624` (review).

**Returned (A1).**
- `outcome reconcile`, `ruleId R6.several`, `result asked`, subject `{claim,'0:failed','obs-1'}`, `billId bill-A`, `occurrence bill-A@2026-10-15`, reasons `[{which_payment}]`, `acceptedSigner acmepower.example`.
- `owner = {kind:'candidates', options:[{bnd-A1/1, OCT},{bnd-A1/1, NOV}]}`. There is no `cycles` field on an owner, and `res.cycles` is undefined here.
- **proposal `candidates = []`** (`decide.ts:524`).
- `changes []`. `effects [payment_needs_review, medium, bill-A, OCT]`.
- One card, `which_payment_failed`:
  - `billIds ['bill-A']`
  - **`occurrences ['bill-A@2026-10-15']`** (OCT only)
  - no `options`
  - `attempts [{id:'att-1'}]`, `payments ['pay-1']`
  - `amountCents 10000`, `paidOn 2026-10-27`
  - `verified true`, `priority medium`
  - `actions [didnt_go_through, reject]`
  - wording `which_payment`
- So `attempts` (att-1, on OCT) and `payments` (pay-1, on NOV) span two cycles while `occurrences` lists one.
- `facts`: `owner 'one'`, `role failed`, `link several`, `cycle closed`, `coverage uncovered`, `target accepted`, `dateKnown true`, `ended false`, `trust verified_accepted`.
- Views before = after: OCT `0 / settled / billtap / [email:att-1:10000:2026-10-14]`; NOV `0 / settled / billtap / [billtap:pay-1:10000:2026-10-26]`.

**Other builds.**
- A2 unsigned: `review`, `R5.review`, `result reviewed`; same owner and `candidates []`; card `failure_unverified`, `occurrences [OCT]`, `attempts [att-1]`, `payments ['pay-1']`, `verified false`, `actions [didnt_go_through, did_pay]`.
- Mirror (entry on OCT, attempt on NOV): `proposal.occurrence` and `card.occurrences` become `[NOV]` and `owner.options` order is `[NOV, OCT]`. The first-listed cycle is always the email attempt's, because attempts are placed before entries (`owner.ts:680`).
- C1 `cancelled`: same as A1 with `R6.several`.

Reach: observed for these five builds; derived for the class "link several with at least one attempt and one entry".

### C18-7b. Two interpretations that reach one cycle, through `several()`
Three builds are given because the case can be read three ways. Common input: `bill-A` fixed $75.00, host `[settledOcc('bill-A','2026-09-05',7500,'p-asep','2026-09-03'), openOcc('bill-A','2026-10-05',7500)]`, now 2026-10-03T15:00Z, verified. One event with two interpretations carrying the same claim. Labels `7b-*`.

**(i) Twin bindings of ONE bill** (`bnd-A1` and `bnd-A2`, both `billId bill-A`).
- Branch: `candidatesOf` gives two candidates -> `assignReceipt` `owner.ts:538` gives the single open cycle `bill-A@2026-10-05` for each -> `list.length > 1` -> `{kind:'several'}` (`owner.ts:131-141`) -> `unitsOf` `decide.ts:84-90` gives one unit `0:owner` -> `neutralFacts` `decide.ts:227` with `owner 'several'` -> `several()` `decide.ts:664`.
- All rows: `billId null`, `occurrence null`, `changes []`, `owner` and `candidates` both `[{bnd-A1/1}@10-05, {bnd-A2/1}@10-05]`; views unchanged (`bill-A@2026-10-05`: `7500 / open / billtap / []`).

| label | claim | outcome / rule | cards and effects |
|---|---|---|---|
| `7b-i-received` | received 7500 on 10-03 | ask / `R9.ask` | `two_bills`; `billIds ['bill-A']` (deduped); **`occurrences [bill-A@2026-10-05, bill-A@2026-10-05]`**; **`options [{bill-A,..10-05},{bill-A,..10-05}]`**; `amountCents 7500`; `paidOn 2026-10-03`; `verified true`; actions `[pick, reject]`; no `attempts`/`payments` |
| `7b-i-scheduled` | scheduled 7500 on 10-05 | notice / `R8.notice` (`result asked`) | no card; two silent `payment_scheduled` effects, both for `bill-A`, `bill-A@2026-10-05` (`decide.ts:668-671`) |
| `7b-i-failed-verified` | failed 7500 on 10-03 | reconcile / `R6.several` | `which_payment_failed` with the same duplicated lists; `verified true`; one `payment_needs_review` effect, occurrence null |
| `7b-i-failed-unsigned` | failed, unsigned | review / `R5.review` | `failure_unverified`, same duplicated lists, `verified false`, actions `[didnt_go_through, did_pay]` |
| `7b-i-past_due` | past_due 7500 on 10-06 | reconcile / `R6.several` | `which_payment_failed`, same duplicated lists, `paidOn 2026-10-06` |
| `7b-i-received-reversed` | received; interpretation order A2, A1 | identical to `7b-i-received` (sorted at `owner.ts:103`) | |

**(ii) The same binding named by two interpretations** (`bnd-A1` twice). Labels `7b-ii-{received,scheduled,failed-verified,failed-unsigned,past_due}`: same outcomes, rules and cards as (i). `owner.options` and `candidates` list `{bnd-A1/1}@10-05` twice, and card `occurrences` and `options` repeat `bill-A@2026-10-05` twice. No dedupe anywhere.

**(iii) SUBSTITUTE: two bills whose occurrences share the key `shared@2026-10-05`** (the helper `occ()` was overridden to set `key`; the code never asserts that keys are unique across bills, and whether a host can produce this is unestablished). Labels `7b-iii-shared-key-received`, `7b-iii-shared-key-failed`.
- Owner and `candidates`: `[{bnd-A1/1}@shared, {bnd-B1/1}@shared]`.
- Cards: `two_bills` / `which_payment_failed` with `billIds ['bill-A','bill-B']`, `occurrences ['shared@2026-10-05','shared@2026-10-05']`, `options [{bill-A,shared},{bill-B,shared}]`.
- Difference from a normal build: `combinedOf('shared@...')` finds the first bill's occurrence (`combine.ts:272-277`), so the view shown (`7500 / open`) is bill-A's.

**Contrasts built.**
- `7b-iv-two-bills-received`: two bills, one cycle each. `two_bills`; `occurrences [bill-A@10-05, bill-B@10-05]`; `options` those two pairs; `billIds [bill-A, bill-B]`.
- `7b-v-twin-two-cycles-received`: twin bindings of one bill with two open cycles both reachable (`bill-A@2026-10-05`, `bill-A@2026-11-05`, receipt 2026-10-20). Each candidate resolves with `cycles [10-05, 11-05]`. `owner.options`, `candidates`, card `occurrences` and card `options` each have 4 entries (A1@10-05, A1@11-05, A2@10-05, A2@11-05 / the same cycles twice).
- `7b-vi-single-two-cycles-received`: ONE interpretation reaching two cycles. `proposal.billId bill-A`, `occurrence bill-A@2026-10-05` (first cycle), `owner = candidates[10-05, 11-05]`, **`candidates` = the same two** (`decide.ts:524`), card `two_cycles` (`askCard` `decide.ts:774-780`): `occurrences [10-05, 11-05]`, `options` the two pairs, no `attempts`.

**Path resolver -> card (7b).** `candidatesOf` (`owner.ts:80`) -> `resolveEvent` `several` (`owner.ts:131-141`) -> `unitsOf` (`decide.ts:84-90`) -> `decideUnit` `candidates` (`:524`) and `ownerResolutionOf` (`:557`) -> `buildProposal` -> `several()` (`:573-579`, `:664-694`): `options` at `:672`, `occurrences` at `:674`. Reach: observed for each row; derived for any claim kind and any number of candidates, since no dedupe step exists between `optionsOf` and the card.

**Coverage line (M19).** Read: `owner.ts`, `decide.ts`, `rules.ts`, `relate.ts`, `combine.ts`, `state.ts` in full; `fixturesA.ts`, `fixturesB.ts:1-80`, `decideOwners.test.ts:1-140`, `decideCorrections.test.ts:1-80`. Probes: probe18a (5 calls), probe18b (14), probe18c first test (1); all passed. The unmodified suite `npx jest src/engine` passed: 26 suites, 417 tests.

---

## M20 · A · receipt, credit and correction cards naming payments on several cycles

### C18-7c. Receipt cards (`7c-R*`) and credit cards (`7c-C*`) naming attempts or entries on cycles other than the unit's own
Common: `bill-A` with two open host occurrences OCT (due 2026-10-15) and NOV (due 2026-11-15), each owed 10000; binding `bnd-A1`; verified; receipt claim `claim('received',[loc(10000,'paid')],date)`. Entries are `{paymentId, 10000, paidOn}` on settled host occurrences. Every row: no argument changed, no throw, and `changes []` unless stated, so views after = before.

**Receipt cards.** Every receipt card built through `card()` has `occurrences [res.occurrence]` (`decide.ts:767`); only `two_cycles` carries more (`decide.ts:775-779`).

- **7c-R1a.** Input: `att-1` (10000, 2026-10-20) allocated OCT; `att-2` (10000, 2026-10-22) allocated NOV; receipt on 2026-10-23.
  - Branch: `resolveReceived` step 2 with `same.length > 1` (`owner.ts:454-457`): `at(same[0],'other_accepted')` gives `occurrence = OCT`, then `attemptIds = same.map(id)`.
  - Result: `ask / R9.ask`, `relation other_accepted`, `match above`; `proposal.occurrence OCT`, `owner {owner, bnd-A1, OCT, early false}`, `candidates []`. Card `another_payment_email`: `occurrences [OCT]`, **`attempts [att-1, att-2]`** (att-2 is on NOV), no `payments`, `verified true`, `actions [same_payment, separate_payment]`.
  - Views: OCT `0 / settled / billtap / [email:att-1:10000:2026-10-20]`; NOV `0 / settled / billtap / [email:att-2:10000:2026-10-22]`.
- **7c-R1b.** As R1a, but att-1 is dated 10-22 on OCT and att-2 10-20 on NOV. `occurrences [NOV]`, `attempts [att-2, att-1]` (order is effectiveDate then id, `owner.ts:381-384`).
- **7c-R1c.** `att-1` and `att-2` (both 10-21) on NOV, `att-3` (10-20) on OCT. `occurrences [OCT]`, `attempts [att-3, att-1, att-2]`.
- **7c-R2a.** Entries `pay-1` (10-20) on OCT and `pay-2` (10-22) on NOV, no attempts, receipt 10-23. Branch: step 4 with `tied.length > 1` (`owner.ts:498-504`). Card `another_payment_email`: `occurrences [OCT]`, **`payments ['pay-1','pay-2']`**, `attempts []` (the field is present and empty).
- **7c-R2b.** Ids `pay-9` (OCT) and `pay-2` (NOV). `occurrences [OCT]`, `payments ['pay-2','pay-9']`. They are sorted by id (`owner.ts:501`), while the unit's cycle is that of the first tied entry (`pay-9`, listed second).
- **7c-R2c.** Entry `pay-1` on OCT and `att-2` on NOV both tie. Step 2 finds exactly one attempt before step 4 (`owner.ts:446-453`), so there is no card: `auto / R9.same_payment`, `owner existing_attempt att-2`, `changes [attach_evidence att-2]`. `pay-1` is not named anywhere.
- **7c-R3.** `att-1` (10-14) on OCT; the NOV cycle record has `statementDate 2026-10-16`; receipt 10-18. Branch: single step-2 match, `knownRelation same_payment`, then `laterCycle` (`owner.ts:243-251`) returns NOV (`:451`). Card `another_payment_email`: `occurrences [NOV]`, **`attempts [att-1]`** (on OCT), `owner {owner, NOV}`. Views: OCT `0 / settled`, NOV `10000 / open / billtap / []`.
- **7c-R4.** Entry `pay-1` (10-14) on OCT, same NOV statement date, receipt 10-18. Step 4 with one tied entry, then `laterCycle` (`owner.ts:511-512`). Card `another_payment_email`: `occurrences [NOV]`, **`payments ['pay-1']`** (on OCT), `attempts []`.
- **7c-R5.**
  - Input: `att-1` scheduled (10000, 2026-10-20, `scheduleId SCH-1`) whose only allocation is on NOV and reversed (`reversedAt 2026-10-19T10:00Z`); the NOV statement date 10-16 opens both windows at receipt date 10-20.
  - Branch: `owner.ts:391-399`, `assignReceipt` gives `cycles [OCT, NOV]`.
  - Result: `ask / R9.ask`, `facts.owner several`, `relation confirms_scheduled`. Card `two_cycles`: `occurrences [OCT, NOV]`, `options [{bill-A,OCT},{bill-A,NOV}]`, **`attempts [att-1]`** (`places` true, `decide.ts:778`). `proposal.occurrence OCT`, `owner candidates[OCT, NOV]`, `candidates` the same two.

**Credit cards.** Claim `claim('credit',[loc(10000,'credit')],'2026-10-27')`. Rule `R4.credit.ask` needs trusted, `matchesPayment` and `owner 'one'` (`rules.ts:70-74`). The card is `refund_matches` through `askCard` (`decide.ts:769-772`).
- **7c-C1a.** Entries `pay-1` (10-14) on OCT and `pay-2` (10-20) on NOV, no attempts. Branch: `resolveCredit` entries branch (`owner.ts:717-735`; both within `watchEndsFor`). Card: `occurrences [OCT]`, `payments ['pay-1','pay-2']` (sorted, `:732`), `attempts []`. `owner {owner, bnd-A1, OCT}`; `facts.matchesPayment true` (`decide.ts:216`).
- **7c-C1b.** Ids `pay-9` (OCT) and `pay-2` (NOV). `occurrences [OCT]`, `payments ['pay-2','pay-9']`.
- **7c-C2.** `att-1` (10-14) accepted on OCT plus entry `pay-2` on NOV, both fit. The attempt branch wins (`owner.ts:706-714`): `owner existing_attempt att-1`, `occurrences [OCT]`, `attempts [att-1]`, no `payments`. The NOV entry is not named.
- **7c-C3a.** Constructed variant. `att-1` (10000) has two live allocations in array order: `alloc-1` 6000 on OCT, then `alloc-2` 4000 on NOV. `occurrenceOfAttempt` (`relate.ts:94-97`) takes the first live allocation in array order: card `occurrences [OCT]`, `attempts [att-1]`.
- **7c-C3b.** The same two allocations in array order NOV, OCT: `occurrences [NOV]`, `attempts [att-1]`.
- Views are unchanged (`changes []`). C1a: OCT `0 / settled / [billtap:pay-1:10000:2026-10-14]`, NOV `0 / settled / [billtap:pay-2:10000:2026-10-20]`. C3: OCT `[email:att-1:6000]`, NOV `[email:att-1:4000]`.
- C3 is a nearest acceptable input. The engine's own writers allocate one allocation per attempt (`decide.ts:728, 750, 847, 859`), but `cycleFacts` and `displace` accept several (`displace.ts:75-77`).

Reach: observed for the rows built; derived for the class (every receipt card except `two_cycles` has `occurrences [res.occurrence]`; `attempts` and `payments` are copies of `res.attemptIds` / `res.paymentId(s)`).

### C18-7d. A correction naming a payment the host lists under two occurrences
Construction: the same `paymentId` `pay-1` appears in `payments` of both host occurrences OCT and NOV (`ports/host.ts:25-30`; no uniqueness rule is stated or checked, and `cycleFacts` reads each occurrence separately). Now 2026-10-27; correction `failed` (or `returned`) of 10000 effective 2026-10-27; `pay-1` paidOn 2026-10-26 in both listings; both occurrences settled; cycle records for both; no attempts unless stated. Labels `7d-*`.

- **7d-D1-verified** (`pay-1` 10000 on both).
  - Branch: `resolveCorrection`: no `linked`; the `entries` loop (`owner.ts:655-666`) pushes one entry per listing (OCT, then NOV); `1+1 > 1` -> `owner.ts:679-687`.
  - Result: `reconcile / R6.several / asked`; `proposal.occurrence OCT`; `owner = candidates[OCT, NOV]` (the `Set` at `:680` collapses nothing because the occurrences differ); `candidates []`; `changes []`; effect `payment_needs_review`.
  - Card `which_payment_failed`: `occurrences [OCT]`, `attempts []`, **`payments ['pay-1','pay-1']`** (`res.paymentIds` at `decide.ts:612`, unsorted and not deduped), `amountCents 10000`, `paidOn 2026-10-27`, `verified true`. `facts.link several`, `cycle closed`.
  - Views before = after: OCT and NOV each `0 / settled / billtap / [billtap:pay-1:10000:2026-10-26]` (the same payment id counted in both cycles).
- **7d-D2-unsigned.** `review / R5.review`; card `failure_unverified`: `occurrences [OCT]`, `attempts []`, `payments ['pay-1','pay-1']`, `verified false` (`decide.ts:621`).
- **7d-D5-returned.** Same as D1 with a `returned` claim (`eventKey 0:returned`, `role returned`).
- **7d-D3-amounts-differ** (OCT lists 10000, NOV lists 9000; failure 10000).
  - Only the OCT listing matches (`owner.ts:662`), so there is one entry and `link 'one'`.
  - Result: `reopen / R6.failed.reopen / applied`; `owner {owner, bnd-A1, OCT}`; `changes [put_overlay {local 0, bill-A, pay-1, status failed, failedOn 2026-10-27, evidenceIds [obs-1]}]` (`decide.ts:337-343`); effect `payment_reopened/high/OCT`; no card.
  - Views before: OCT `0 / settled / [billtap:pay-1:10000]`, NOV `0 / settled / [billtap:pay-1:9000]`.
  - **Views after: OCT `10000 / open / billtap / []`, NOV `10000 / open / billtap / []`.** An overlay is keyed by `paymentId`, and `cycleFacts` keeps every overlay whose payment is in the occurrence's listing (`combine.ts:331-332`), so the failure applies to the NOV listing as well.
- **7d-D4-linked-attempt.**
  - Input: listings equal (10000 both); email attempt `att-1` (10000, 2026-10-26) with `linkedPaymentId 'pay-1'`, allocated on OCT.
  - Branch: `pairedTo` (`owner.ts:657`) contains `pay-1`, so there are no entries; `linked [att-1]` -> `link 'one'`.
  - Result: `owner existing_attempt att-1`, `reopen / R6.failed.reopen`. Changes: `set_attempt_status att-1 failed endedOn 2026-10-27 linkedPaymentId pay-1`, `reverse_allocation alloc-1 at 2026-10-27T15:00:00.000Z`, `put_overlay pay-1 failed` (`decide.ts:314-335`). No card.
  - Views: before, OCT and NOV `0 / settled / [billtap:pay-1:10000:2026-10-26]`; after, both `10000 / open / billtap / []`.
- **7d-D6.** D1 applied, then the same event decided again: D1 made no changes, so the second call equals D1.
- Reach: observed for D1 to D6; derived that the duplicate id comes from `owner.ts:686` with `decide.ts:612`/`:621` and no dedupe. Receipt and credit sort but do not dedupe (`owner.ts:501`, `:732`).
- Not built: a correction tying by confirmation number to an email attempt, which never reads the host listing (`owner.ts:623-626`).

**Also built (M18 P4's other source), `7f-F1-link-none`.**
- Input: OCT settled by accepted `att-b` (5000, 10-12) and `att-a` (5000, 10-10), plus host entries `pay-9` (10-01) and `pay-2` (10-02); a failed claim of 777 on 10-14 ties to nothing.
- Result: `reconcile / R6.failed.reconcile` (`link none`, cycle closed). Card `which_payment_failed`: `occurrences [OCT]`, `attempts [att-a, att-b]` (sorted by paidOn then ref), `payments ['pay-2','pay-9']` (`entriesOn`, sorted by id), `amountCents 777`; `owner {owner, OCT}`.

**Coverage line (M20).** Read as for M19, plus `ports/host.ts:1-60`. Probes: probe18c (14 calls), probe18d (7 calls), probe18f (1 call); all passed.

---

## M21 · A · the displacement picker's cycles

### C18-7e. The S-62 input

**Input as the S-62 tests build it** (`engine/__tests__/displace.test.ts:25-60`; label `7e-S62`):
- `watchRead [hostBill([occurrence(O1=bill-A@2026-10-15, owed 10000, remaining 10000), occurrence(O3=bill-A@2026-11-12, 10000, 10000)])]`, status active, both host `state open`.
- Cycles: `cycleState(O1)` and `cs2` = `cycleState('bill-A@2026-11-10', {expected {10000,'statement','d-9'}, holdEndsAt 2026-11-11T05:00Z, backupReminderAt 2026-11-11T17:00Z})`.
- Attempts: `att-1` (6000, 2026-10-18, reported, accepted) and `att-2` (2000, 2026-10-19).
- Allocations: `al-1` (att-1 -> CS2 `bill-A@2026-11-10`, 6000) and `al-2` (att-2 -> CS2, 2000), no marks.
- `window {2026-09-15, 2026-11-19}`, `today 2026-10-20`, `now 2026-10-20T16:00:00.000Z`. No successor (`replaces` absent).

**Branch.** `displace` `displace.ts:46` -> cycles sorted by key (`:48`) -> for CS2: bill found and not deleted/canceled (`:50-51`); due date within window and not before today (`:52`); key absent from the read (`:57`); not already displaced and holds email state (`holdsEmailState` `:35-39`, `:58`); no successor (`:59`); `here` = live allocations on CS2 sorted by id (`:60-61`) = `[al-1, al-2]`; `options` (`:73`) = the read's occurrences with host `state open`; `byAttempt` groups `here` by attempt id (`:74-77`); per attempt, `changes` = a `suspend_allocation` per allocation, with `end_hold` and `set_displaced` added for the first attempt only (`:81-84`); `amountCents` is the sum (`:84`); card `:85-90`; proposal `:91-95`.

**Allocations the attempt holds, with marks, at the point the picker's fields are computed.** `att-1` holds `al-1` (CS2, 6000), live: `reversedAt`, `suspendedAt` and `mergedAt` all undefined. `att-2` holds `al-2` (CS2, 2000), likewise. `displace` is pure; the suspend marks exist only in the returned changes, so nothing is marked when the card is built (`:85`).

**Returned, whole plan.**
- `moves []`.
- `proposals[0]` (att-1):
  - `subject {cycle, 'bill-A@2026-11-10', 'displaced_payment', attemptId 'att-1'}`, `billId bill-A`, `occurrence bill-A@2026-11-10`, `outcome ask`, `ruleId DD-09.displaced`, `result asked`, `reasons [{cycle_changed,{}}]`, `owner {existing_attempt, att-1}`, `candidates []`, `effects []`.
  - `changes [suspend_allocation al-1 at now, end_hold CS2, set_displaced CS2 at now]`.
  - Card `displaced_payment`: `billIds ['bill-A']`; **`occurrences ['bill-A@2026-10-15','bill-A@2026-11-12']`**; **`options [{bill-A,O1},{bill-A,O3}]`**; `attempts [{id:'att-1'}]`; `amountCents 6000`; `paidOn 2026-10-18`; `verified true`; `priority medium`; `actions [pick, reject]`; wording `displaced_payment`.
- `proposals[1]` (att-2): same shape; `changes [suspend_allocation al-2]` only; card `attempts [{id:'att-2'}]`, `amountCents 2000`, `paidOn 2026-10-19`, the same `occurrences` and `options`.
- **The displaced key `bill-A@2026-11-10` appears in neither `occurrences` nor `options`** (observed). It cannot appear (derived): a cycle whose key is in the read is skipped (`:57`) and the options come from that same read (`:73`). Both cards list both open occurrences of the read, in the read's listing order (no sort).
- Views (CS2 is not in the read, so `combinedOf` is undefined for it).
  - Before: O1 and O3 each `10000 / open / billtap / []`.
  - After applying both proposals (`al-1` and `al-2` get `suspendedAt = now`; CS2 gets `displacedAt`, hold fields removed, `expected` kept): O1 and O3 are still `10000 / open / billtap / []`, and each lists `needsPlacing [att-1 6000 2026-10-18 reported, att-2 2000 2026-10-19 reported]` (`combine.ts:367-`).

**Variants built.**
- `7e-S62-caseB` (cycle due on today, key `bill-A@2026-10-20`, `att-1` only): one proposal; `changes [suspend_allocation al-1, end_hold, set_displaced]`; card `occurrences [O1,O3]`, `options [O1,O3]`, `attempts [att-1]`, `amountCents 6000`.
- `7e-V1`: `al-1` is 4000 on CS2; `att-1` also holds a live `al-1b` (2000) on O1 and a reversed `al-1c` (1500) on O3; `al-2` is already suspended.
  - One proposal only, because att-2 has no live allocation on CS2 (`:60`).
  - Card `amountCents 4000` (the CS2 allocation only), `occurrences [O1,O3]`, `options [O1,O3]`. So **options include O1 although att-1 already holds a live allocation there**, and O3 where it holds a reversed one.
  - After applying: O1 `8000 / open / [email:att-1:2000:2026-10-18]`, and its `needsPlacing` still lists att-1 (4000) and att-2 (2000).
- `7e-V2`: the read also has a settled and a canceled occurrence (`bill-A@2026-12-01`, `bill-A@2026-12-15`). Card `occurrences` and `options` stay `[O1,O3]`; only host `state 'open'` is offered.

**Where the fields come from.**
- `occurrences` and `options`: the watch read's open occurrences (`displace.ts:73`, `:86`, `:88`). They are independent of the displaced cycle's records, the attempt's other allocations, windows and due dates, and of combined-view settlement.
- `attempts`: the attempt id.
- `amountCents`: live allocations on the displaced cycle (`:84`).
- `paidOn` and `verified`: the attempt.

**S-62 tests located and run.** All in `src/engine/__tests__/displace.test.ts`, with the `describe` at line 81. Run with `npx jest src/engine/__tests__/displace.test.ts --verbose` in the copy: 26 passed, 0 failed (S-62 9, S-63 6, S-64 11). The 9 S-62 results, each passed:
1. line 82: CS2 is displaced, CS1 is not: one proposal per payment, no moves.
2. line 91, att-1: `suspend_allocation al-1` and a `displaced_payment` picker. It asserts `kind`, `billIds`, `amountCents`, `paidOn`, `priority`, the action set and the options set `{O1,O3}`; it does not assert `occurrences` or `attempts`.
3. line 91, att-2: the same for `al-2`.
4. line 103: exactly one proposal carries `end_hold` and `set_displaced`.
5. line 109: no `reverse_allocation` or `set_attempt_status`.
6. line 114: after applying, CS2 keeps `expected`, its hold ended, `displacedAt` set, allocations suspended (not reversed), attempts accepted.
7. line 133 (O3): both payments in `needsPlacing`, counting nowhere, $100.00 due.
8. line 133 (O1): the same.
9. line 146: case B.

Reach: observed for S-62, case B, V1 and V2; derived for the class (the options come only from the read, `displace.ts:73`).

**Coverage line (M21).** Read: `displace.ts` in full; `displace.test.ts:1-299`; `fixturesB.ts:1-80`; `state.ts` (`suspend_allocation`, `set_displaced`, `end_hold`); `combine.ts` `cycleFacts`. Searches: `S-62` over `src`. Probes: probe18e (4 calls). Tests: `displace.test.ts` (26) and `npx jest src/engine` (417).

---

## Cross-mission discoveries
1. The proposal's `candidates` is `[]` for a correction whose owner is `candidates` (link several), though `owner.options` lists the cycles (7a, 7d). `decide.ts:524` fills `candidates` only from `several` lists or a `cycles` resolution, and `owner.ts:684` builds options without `cycles`.
2. A card's `occurrences` is one cycle in 7a, in every 7c card except `two_cycles` and `two_bills`, in 7d and in credit cards, while its `attempts` and `payments` can name items on other cycles (7a; 7c-R1a, R2a, R3, R4, C1a; 7d-D1).
3. Which cycle is "the unit's own" is decided by order: the first attempt's cycle (7a, R1a/b), the first entry in occurrence order (R2, C1), the first live allocation in array order (C3), or the cycle the receipt's date places (R3, R4).
4. Duplicates are carried, not removed, in `occurrences`, `options` and `payments` (7b: repeated pairs; 7d: `['pay-1','pay-1']`). Only `billIds` (`decide.ts:673`) and the owner's occurrence list of link several (`owner.ts:680`) are deduped.
5. `paymentIds` sorting differs by producer: sorted at `owner.ts:501` (receipt), `owner.ts:732` (credit) and `decide.ts:654` (`entriesOn`); unsorted at `owner.ts:686` (correction link several).
6. The stored Card has no field for `attempts`, `payments` or `options`, and no code at this revision turns a CardSpec into a Card record or computes `cycleRevisions` / `hostFingerprints` (M18).
7. A failure overlay is keyed by payment id and applies to every host occurrence listing that id (7d-D3, D4: both cycles reopen).
8. The picker's options are every open host occurrence in the read, including one where the attempt already holds a live allocation (7e-V1). Its amount counts only the displaced cycle's allocations.
9. 7c-R2c: an entry on OCT and an attempt on NOV that both tie to a receipt produce no card; only the attempt is attached.

**What surprised me.**
- The owner's `candidates` kind has no `cycles` anywhere (only the internal resolution does), so the mission's wording "owner's `options` and `cycles`" refers to two different things.
- The card-stamping rule is design text only.
- `OwnerResolution.options` can repeat the same binding and cycle (7b-ii).

## Partial or trail-cold missions
None is cold or partial. Open points and what would settle each:
- Which CardSpec field the future stamping reads ("each occurrence they show", DD-23): no code exists. It would be settled by the finalizer implementation, which is not in this revision, or by a ruling.
- Whether a host can list one `paymentId` under two occurrences, or two bills can share an occurrence key (7d, 7b-iii): `ports/host.ts` states no uniqueness rule. The host reference or a real host read would settle it. These were built as constructed inputs, and 7b-iii is labelled a substitute.
- 7c-C3 (an attempt with two live allocations on different cycles) is a constructed variant; whether such a state arises is unresolved here. The engine's own writers create one allocation per attempt (`decide.ts:728, 750, 847, 859`).

Files written: none in out/ (Write refused). Probe files and outputs are in /tmp/m18-probe (src/engine/__tests__/probe18*.test.ts, out/*.json, show.py).
