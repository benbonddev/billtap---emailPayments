# REPORT: Group D (cards, proposals and the occurrences they list)

Revision read: `/home/claude/billtap---emailpayments-src` at `f91b06bc17197723cd85dcfa5470a7666c38262e`. The design copies are in `/home/claude/billtap---emailpayments-design`. Paths are relative to the src repository unless prefixed `design/`. `design/HANDOFF` is `FEAT-001-design-08_HANDOFF.md`, `design/DECISIONS` is `FEAT-001-design-04_DECISIONS.md`, and `design/S3` is `FEAT-001-S3-DESIGN-NOTES.md`.

Reproduction, under the command grant: the disposable copy is `/tmp/dq/work`, with `npm ci --ignore-scripts`. `npx jest src/engine src/store` gave 30 suites and 496 tests, all passing. That count includes three scratch probe files I added only in the copy (`probe.test.ts`, `probe2.test.ts`, `probe3.test.ts`) and a temporary logging edit to the copy's `src/engine/combine.ts`. I did not run `npm run typecheck`. The roots and their Git state were untouched. "Probe X" below means `decide` or `displace` run on literal inputs. These are reproductions, not expected values.

The three claims are kept apart: specified (a spec, ruling or approved design defines it), built (code at this revision contains and exercises it), and available (a consumer can reach it).

Global bound on every mission: `src/app/` is declarations only (`src/app/types.ts`). A grep of `openEmailStore`, `finalize`, `.cards`, `.occurrences`, `.options` and `.candidates` outside tests hits only `src/engine/decide.ts`, `src/engine/displace.ts`, `src/store/kernel.ts`, `src/store/effects.ts` and type files. S6 owns the rest (`design/HANDOFF:986-1060`; `design/S3` item 3).

## D-M01 (B contract): card kinds, proposal, candidates, owner kinds, link values

Reach: enumerated for the types and producers in `src/`; derived for the stored shape.

**Three card shapes exist, and they differ.**
1. `CardSpec`, the engine output (`src/engine/types.ts:225-241`), is one per element of `DecisionProposal.cards` (`types.ts:298`). Its fields are:
   - `kind`, `billIds`, `occurrences`, `actions`
   - `amountCents?`, `paidOn?`, `verified`, `priority`, `wording`
   - `attempts?` (the payment the card is about)
   - `payments?` (the user's BillTap entries it is about)
   - `options?: {billId, occurrence}[]` (the picker's "bill and cycle pairs", `types.ts:239-240`)
   - Fields are `readonly` and not validated at runtime.
2. The stored `Card` record (`src/records/records.ts:153-158`) has `id`, `kind`, `decisionId`, `decisionRevision`, `billIds`, `occurrences`, `cycleRevisions: dict(int)`, `hostFingerprints: dict(str)`, `attemptRevision?`, `bindingRevision?`, `actions`, `state` (open, answered or stale) and `wording`. It has **no** `options`, `attempts`, `payments`, `amountCents`, `paidOn`, `verified`, `priority` or link field. Unknown fields are refused (`schema.ts:129-148`). Nothing in `src/` maps `CardSpec` to `Card`. That mapping is S6's (`design/S3:377-387`, item 16).
3. The public `Card` (`src/app/types.ts:44-56`) has `token`, `kind`, `billIds`, `occurrences`, `actions`, `amountCents?`, `paidOn?`, `verified`, `link`, `priority` and `wording`. It has no `options`, `cycleRevisions` or `hostFingerprints`. The `pick` `CardAction` carries one `occurrence` (`types.ts:28`). `ActResult.stale` carries `reason` and `current` (`types.ts:63`).

`CARD_KINDS` has 24 kinds (`records.ts:25-31`). `CARD_ACTION_KINDS` has 21 (`records.ts:34-39`).

**Producers in `src/`** (grep of each kind string):

| Kind | Producer | `occurrences` | `options` | `attempts` / `payments` |
|---|---|---|---|---|
| `payment_row` | `decide.ts:753-756` | `[res.occurrence]` | none | `attempts [{local:0}]` |
| `ask`, `partial`, `card_below_balance`, `early_payment`, `receipt_after_return`, `receipt_differs`, `another_payment_email` | `askCard` `decide.ts:760-825`, helper `card()` `:766-768` | `[res.occurrence]` | none | `payments` from `entry` (`:765`); `attempts` only for `another_payment_email` and `receipt_after_return` |
| `refund_matches` | `decide.ts:769-772` | `[res.occurrence]` | none | `attempts: res.attemptIds`; `payments` from `entry` |
| `two_cycles` | `decide.ts:773-781` | `res.cycles` | `res.cycles.map(...)` | `attempts` only when `res.places` |
| `two_bills` | `several()` `decide.ts:664-692` | `options.map(o=>o.occurrence)` (`:674`) | `list.flatMap(r => (r.cycles ?? [r.occurrence]).map(...))` (`:672`) | none |
| `which_payment_failed`, one owner | `decide.ts:607-615` | `[occ ?? res.occurrence]` | none | `attempts: res.attemptIds`, else accepted payments (`acceptedOn`, `:648-650`); `payments: res.paymentIds`, else `entriesOn` (`:653-656`) |
| `which_payment_failed`, no single owner | `several()` `:686-690` | as `two_bills` | as `two_bills` | none |
| `failure_unverified` | one owner `decide.ts:616-624`; no single owner `several()` | one owner: `occ === null ? [] : [occ]` | none, or as `two_bills` | `attempts: res.attemptIds`; `payments` from `res.paymentId` or `res.paymentIds` |
| `past_due_after_payments` | `decide.ts:943-946` | `[occ]` | none | none |
| `earlier_open` | `decide.ts:920-924` (one card per earlier open cycle) | `[o.key]` | none | none |
| `displaced_payment` | `displace.ts:85-89` | the options' occurrences | the bill's host occurrences with `state === 'open'` (`:73`) | `attempts [{id: attemptId}]` |

Kinds with no producer in `src/`: `re_ask`, `autopay_unconfirmed`, `reopened_after_delete`, `offer_assume_autopay`, `offer_usual_range`, `catch_up_row`, `passive_receipt` and `payment_refused`. `autopay_unconfirmed` is the reason of rule `RA.backup_ask` (`rules.ts:208`), which `decide` never evaluates.

**Proposal** (`DecisionProposal`, `types.ts:282-300`). Its fields are `subject`, `billId|null`, `occurrence|null`, `outcome`, `ruleId`, `result`, `reasons`, `owner: OwnerResolution`, `candidates: {binding:{bindingId,revision}, occurrence}[]`, optional `acceptedSigner`, `ownerLocator` and `templateDigest`, then `changes`, `effects`, `cards` and `inputs`. `displace` returns the same type without `inputs` and always `candidates: []` (`displace.ts:30`, `:94`).

**`candidates` producers** (`decide.ts:524`):
- With no single owner (`several`), it is `unit.owner.list.flatMap(optionsOf)`.
- With a single owner whose resolution has `cycles`, it is `optionsOf(res)`.
- Every other case gives `[]`.

`optionsOf` (`owner.ts:126-129`) pairs `(r.cycles ?? [r.occurrence])` with the candidate's `{bindingId, revision}`. The stored form is `Decision.candidates: arr(json)` (`records.ts:148`). Only the array shape is checked.

**Owner kinds** (`OwnerResolution`, `records.ts:64-75`; `union` schema `schema.ts:151-172`):
- `existing_attempt {attemptId}`, produced at `owner.ts:151-153`.
- `owner {binding, occurrence, early}`, produced at `owner.ts:147-149`.
- `candidates {options}`, produced by `ownerResolutionOf` (`decide.ts:557` and `:563`), by `resolveCorrection` for link `several` (`owner.ts:679-688`), and by the exported `resolveOwner` (`owner.ts:121`).
- `none`, produced at `decide.ts:556` and `owner.ts:123`.

**Link values** (`owner.ts:41`, `facts.ts:58`): `'one' | 'several' | 'none' | 'same_email'`.
- `several` is set only at `owner.ts:685`.
- `none` is the default (`decide.ts:420`).
- `same_email` is set at `owner.ts:696`.
- `one` is set at `:673` and `:677`.
- Rule `R6.several` (`rules.ts:82-88`) fires on owner `several`, or on link `several` for a non-past-due role. `R5.review` (`rules.ts:75-79`) precedes it for an untrusted or probationary correction.

**Serialization.** `SCHEMA_VERSION = 1` (`records.ts:11`). Records are encoded as sorted-key JSON. Unknown fields and `__proto__` keys are refused (`schema.ts:106-148`). `DecisionInputs` is stored as plain JSON (`records.ts:151`; checked by `decodeDecisionInputs`, `replay.ts:67-81`). `DecisionContext.unitOwner` keeps only `{kind:'single', bindingId, revision}` or `{kind:'several'|'none'}` (`types.ts:268-270`). `design/HANDOFF:305-306` puts `owner` and `changes` in the decision's `contentDigest` and leaves `cards` and `candidates` out. No digest code for this is in `src/`.

**Where this differs from what a reader would expect:**
1. The stored `Card` cannot carry the picker's `options`, `attempts` or `payments`.
2. For link `several` the owner is `candidates`, but `proposal.candidates` is `[]` and the card's `occurrences` lists only the first occurrence (probes A, B, C; `decide.ts:524`, `:609`).
3. `two_bills` lists every open cycle of every candidate bill, not only one per bill (probe I: 2 bills, 3 options).
4. Host fingerprints on a card are not produced by the engine (see D-M04).

Tests: `fixturesA.ts:356-368` (order not asserted), `decideOwners.test.ts:46-61` and `:206-234`, `decideOutcomes.test.ts:244-256`, `displace.test.ts:91-100`, `decideCorrections.test.ts:240-247`, `codec.test.ts:143-146`, `storeSuite.ts:1540-1543`.

Coverage: all of `src/engine/*.ts`; `src/records/{records,schema,codec}.ts`; `src/app/types.ts`; `src/ports/host.ts`; `src/store/{kernel,effects,port,memory}.ts`; greps for all 24 kind strings; `design/S3` items 15-20; `design/HANDOFF` 196-203, 316-347, 464-477.

## D-M02 (A path trace): how occurrences, options and candidates are computed

Reach: enumerated for the `src/engine` producers; observed on probe inputs where marked.

**Path.** `decide` (`decide.ts:100-135`) orders units, re-resolves each event's owner against the state earlier claims left, and calls `decideUnit` (`:506-532`). `decideUnit` builds facts, picks a rule, calls `buildProposal` (`:573-628`), sets `owner` (`:554-565`), `billId` and `occurrence` (`:512-518`), and `candidates` (`:524`). `buildProposal` goes to `several()` (`:577`) when there is no single owner and the outcome is ask, reconcile, review or notice. Otherwise it picks by outcome. Card construction mutates no state. The only state change on the path is `applyChanges` on a proposal's `changes` between units (`decide.ts:123`, `:132`; `state.ts:49-225`), which touches no card.

**How an owner of kind `candidates` arises:**
- (a) No single owner. `resolveEvent` (`owner.ts:131-141`) collects one resolution per candidate, and two or more give `several`. Candidates are sorted by `(billId, bindingId, revision)` (`owner.ts:103`). The unit key is `eventIndex:owner` (`decide.ts:85-88`), and only the most cautious claim kind is decided (`SEVERAL_PRECEDENCE`, `owner.ts:73-75`).
- (b) One bill with several open cycles that could own a new payment. `newPaymentCycle` (`owner.ts:261-270`) and `assignReceipt` (`:538-551`) return `cycles` when more than one open cycle's window has opened by the claim's date. "Open" means the host state is not `canceled` and the combined view is not settled (`relate.ts:67-71`). Windows are at `relate.ts:74-91`. It applies to a received claim of relation `new` (`owner.ts:525`), to a receipt that places a scheduled payment (`:399`), and to a scheduled claim (`:608`).
- (c) A correction tied to several payments (`resolveCorrection`, `owner.ts:679-688`).

**Link `several`** (`owner.ts:618-701`): the linked attempts plus the user's equal-amount entries total two or more. `occurrences` is the distinct set (a `Set`, `:680`). The resolution's `occurrence` is the first one (`:681-682`). `attemptIds` are all linked attempts. `paymentIds` are in occurrence order and **not sorted** (`:686`).

**Observed results:**
- Probe A: link several in one cycle gives owner `candidates` with 1 option, `proposal.candidates = []`, and a `which_payment_failed` card with `occurrences [OCT]`.
- Probe B: attempts on two cycles give owner options `[SEP, OCT]`, `proposal.candidates = []`, card `occurrences [SEP]` only, `attempts [att-1, att-2]`.
- Probe C: two user entries on two cycles give card `payments ['p-sep','p-oct']` (unsorted) and `occurrences [SEP]`.
- With an unverified email, `R5.review` fires first and the card is built at `decide.ts:616-624`. This is derived from code, not run.
- Probe H: three open cycles of one bill give `two_cycles` with `occurrences` = `options` = 3, `proposal.candidates` = 3, `proposal.occurrence` = the first (oldest), and `billId` set.
- Probe I: two bills, one with two cycles, give `two_bills` with 3 options and `proposal.billId` and `.occurrence` null.
- Probe F: a receipt tied to two accepted attempts on two cycles gives a single owner on the first attempt's cycle, card `another_payment_email`, `occurrences [SEP]`, `attempts [att-1, att-2]`.
- Probe G: a credit matching two entries gives `refund_matches`, `occurrences [SEP]`, `payments ['p-oct','p-sep']` (sorted at `owner.ts:501` and `:732`).

**Ordering.**
- Owner candidates sort by `(billId, bindingId, revision)` (`owner.ts:103`).
- Cycles within a bill sort by due date then key (`relate.ts:48-51`).
- Link `several` occurrences are linked attempts first (sorted by effective date then id, `owner.ts:381-384`), then entries in `occurrencesInOrder` order, de-duplicated by first appearance.
- `displaced_payment` options follow host list order with no sort (`displace.ts:73`). Probe N printed `[2026-11-12, 2026-10-07]` for a host that listed them that way.
- Tests assert sets only (`fixturesA.ts:356-368`). `displace.test.ts:98` says order is not asserted.

**Duplicates.**
- `several()` does not de-duplicate `options` or `occurrences` (`decide.ts:672-674`). Only `billIds` goes through a `Set`.
- Probe D: two bindings (`bnd-A1`, `bnd-A2`) of one bill on one event give `occurrences [OCT, OCT]`, `options` with two identical pairs, and `candidates` of 2 differing only by binding.
- Probe E: one binding with revisions 1 and 2 as two interpretations gives the same result.
- `candidatesOf` can produce this (`owner.ts:87-101`: one candidate per interpretation). I found no test with it: `reviewCycle4.test.ts:93-104` has two bindings of one bill on different events. Whether the evidence seam produces such an event is not in `src/` (FEAT-002; `design/DECISIONS:99`, DD-24).
- A user payment listed under two occurrences appears twice in `payments` (probe P, see D-M04).
- Link `several` occurrences are de-duplicated (`owner.ts:680`).

**Other producers compared:**

| Producer | Source | Filter | Order | Dedupe |
|---|---|---|---|---|
| `two_cycles` (`decide.ts:773-781`) | `newPaymentCycle` / `assignReceipt` | combined-view open (`relate.ts:67-71`) and window opened by the claim date | due date | n/a |
| `two_bills` (`several()`) | each candidate's `cycles ?? [occurrence]` | as above | candidate, then due date | no |
| one-owner cards (`which_payment_failed`, `failure_unverified`, `another_payment_email`, `receipt_differs`, `refund_matches`) | `res.occurrence` | none | n/a | n/a. `attempts` and `payments` may sit on other occurrences (probes B, C, F, G) |
| `earlier_open` (`decide.ts:915-929`) | `occurrencesInOrder(bill)` | due before the statement date, `isOpen`, not older-than-balance | due date | n/a |
| `displaced_payment` placing picker (`displace.ts:72-96`) | `bill.occurrences` of the host read | host `state === 'open'` only (no window test, no combined view); the displaced key is excluded because the read does not list it | host list order | no |
| `needsPlacing` (`combine.ts:366-376`), a view not a card | the bill's suspended allocations | shown on every host-open occurrence other than the allocation's own key | allocation order | no |
| `acceptedOn` / `entriesOn` (`decide.ts:648-656`) | the cycle's accepted email payments and user entries | status accepted | cycle facts order / sorted ids | n/a |

The placing picker therefore uses a different "open" test (host `state` only) from the cycle picker (combined view plus window).

Tests that pin construction: `decideOwners.test.ts:46-61` and `:206-234`, `decideOutcomes.test.ts:244-256`, `decideCorrections.test.ts:240-247`, `displace.test.ts:91-100`, `reviewCycle16.test.ts:91-102`, `reviewCycle17.test.ts:90` and `:152`. No test asserts `occurrences` or `proposal.candidates` for link `several`, for a receipt tied to entries on two cycles, or for a same-bill duplicate.

Coverage: `src/engine/{decide,owner,relate,combine,displace,state,rules,facts,types}.ts`; probes A-I, N, P; the tests listed; `design/S3` items 18-19 and amendments A9, A13 (`design/S3:541-542`) and A20 (`design/S3:621`).

## D-M03 (A path trace): readers of occurrences, options, candidates; stamps. PARTIAL

Reach: enumerated for `src/`; design obligations quoted; per-case behavior for readers that do not exist is unresolved.

**Readers in `src/`: none.**
- `decide.ts:527` copies `built.cards` into the proposal. `displace.ts:94` writes `candidates: []`.
- `kernel.ts:317-331` allows a finalizer to change only `cycleRevisions`, `hostFingerprints`, `attemptRevision`, `bindingRevision`, `decisionRevision` and `state` on a Card written in the same commit. Any other open card may only change `state` from open to stale.
- `effects.ts:140-142`: a Card change raises only the bills in `billIds`, naming no occurrence.
- Test-only readers: `fixturesA.ts:415-428` (`namesOf`), `displace.test.ts:99`, `decideOwners.test.ts:48-49`.
- Nothing reads `Card.occurrences`, `Card.cycleRevisions`, `Card.hostFingerprints`, the proposal's `candidates`, or a stored decision's `owner.options`. `replay` (`replay.ts:24-61`) reads none of them.
- The store cannot look up a card by one occurrence. `list(kind, field, value)` matches by strict equality (`port.ts:25-30`, `memory.ts:24-26`, `kernel.ts:67-74`), and `occurrences` is an array.
- No finalizer is implemented. `KernelOptions.finalize` (`kernel.ts:46`) is injected. The only finalizers are test doubles (`storeSuite.ts:62-75`, `kernel.test.ts:299-324` and `:405-424`).

**Where stamps are stamped and compared: not in `src/`. The obligation is S6's.** Design text:
- `design/DECISIONS:98` (DD-23): cards store "the decision ID and revision, the post-commit `cycleRevision` of each occurrence they show (stamped by the wrapper after revisions are computed), and the binding revision; a card is stale exactly when one of those moved". The finalizer "stamps new cards with post-commit revisions, and supersedes any open card made stale whose question still stands with a fresh one".
- `design/DECISIONS:127` (DD-26 clarified): "The store finalizer only marks cards whose stamps moved `stale`; it never creates or re-stamps a card".
- `design/HANDOFF:201`: `cycleRevisions` are "post-commit values, DD-23"; `hostFingerprints` are "from the same host read that supplied the card's amount".
- `design/HANDOFF:316-324` (finalizer) and `:325-341` (`act` order). Step 3 compares "the stamps of the card's kind". A `stale` reason `cycle_changed` applies "if a cycle revision or host fingerprint moved".
- `design/HANDOFF:342-347` (table): questions compare decision revision, `cycleRevisions`, `hostFingerprints` and binding revision. `payment_row` and `passive_receipt` compare the attempt's revision. `displaced_payment` compares "the attempt's `revision`; `hostFingerprints` of the offered occurrences".
- `design/HANDOFF:1008` and `:1037-1038` (S6 tests): an unrelated commit on another cycle of the same bill leaves an open Ask actionable; a card goes `stale` after a BillTap edit to its occurrence.
- Spec 07 (`context/specs/BillTap-Email-Payment-Detection/07-BillTap-App-Integration.md`) `:252` (a tap on an outdated card returns `stale`) and `:351` (the commit `guardedCommit`s "the fingerprints of the owner and every other candidate"). `context/CONTRACTS.md:127-141` and `:156-158` hold the kernel guarantees and S6 obligations.

None of these says which occurrences a card's stamps cover when its `occurrences`, `options`, `attempts` or `payments` differ. "Each occurrence they show" is the only rule.

**Per-case behavior:**
1. `occurrences` has several entries.
   - Specified: stale when any stamp of any of them moved.
   - Built: nothing compares.
   - Derived: stamps keyed by `card.occurrences` would not cover occurrences that appear only in owner `options`, `attempts` or `payments` (probes B, C, F, G). `act({kind:'pick', occurrence})` (`app/types.ts:28`) can name any occurrence, and nothing in `src/` validates it against `occurrences` or `options`.
2. `occurrences` includes a key absent from the host read whose `CycleState` is stored.
   - Specified: silent. DD-09 covers displacement. DD-42 (`DECISIONS:155`) says a bill with `captureComplete: false` gets "no card from its stamps".
   - Built: a `cycleRevision` stamp can still be read from the stored `CycleState`. The kernel raises it for any stored `CycleState` of the bill, listed or not (`kernel.ts:478-483`). A `hostFingerprint` for that key could come only from a host read that does not list it (`HostOccurrence.fingerprint`, `host.ts:9`; `guardedCommit` expects `{occurrence, fingerprint}`, `host.ts:87-90`).
   - Unresolved: what stamp the design intends for such a key. A card can name one through an attempt allocated to it (`occurrenceOfAttempt`, `relate.ts:94-98`). Probes J and K decided `alert` and `R9.same_payment` with `occurrence` = the absent key, and `combinedOf` for it was undefined.
3. `options` covers several occurrences (`two_cycles`, `two_bills`, `displaced_payment`).
   - Specified: `displaced_payment` compares `hostFingerprints` of "the offered occurrences" plus the attempt's revision.
   - Built: neither the stored nor the public `Card` has an `options` field. For the three producers that set `options` (`decide.ts:776`, `:674`; `displace.ts:86`), `occurrences` equals the options' occurrence list, except for duplicates (D-M02).
   - The `displaced_payment` options are computed once, when `displace` runs. A key that later returns to the host read is not added to a stored picker (`displace.test.ts:285-293`, probe L). DD-09 (6) says "the picker lists the returned key among its choices" (`DECISIONS:84`). No code in `src/` recomputes the picker.

**Answer application.** `act` is declared (`app/types.ts:183-189`) but not built. The order is at `design/HANDOFF:325-341`. The engine side of a placing-picker answer is only the change kinds `reallocate` and `suspend_allocation` (`state.ts:131-136`; `displace.ts:62-71`, `:79`). No code applies a `pick`.

Coverage: grep for the six identifiers over `src/`; `src/store/{kernel,effects,port,memory}.ts`; `src/testing/storeSuite.ts`; `src/app/types.ts`; `design/DECISIONS` DD-09, 13, 23, 26, 42; `design/HANDOFF` 196-203, 316-347, 986-1060; spec 07 lines 225-262 and 330-355.

Trail cold for "stamping and comparison sites in `src/`". Three searches (identifier grep; grep for `finalize`, `openEmailStore` and `act(`; a listing of `src/app`) found none. They do not exist at this revision. I did not read S6's own item file, which is outside this dispatch's roots.

## D-M04 (C assumption): host-read shape, one payment under several occurrences, host fingerprint. PARTIAL

**Shape: exists as stated.** `BillTapEmailHost.listOccurrences({billIds, from, through}) → HostBill[]` (`src/ports/host.ts:85`).
- `HostBill` (`:34-56`) has `billId`, `billName`, `status`, `captureComplete`, `amount {kind, rangeCents?}`, `cardTarget?`, `lastPaid | null`, `recurrence`, `debt | null` and `occurrences`.
- `HostOccurrence` (`:6-32`) has `key`, `fingerprint`, `dueDate`, `owedCents`, `remainingCents`, `reconciled`, `uncertain`, `state 'open'|'settled'|'canceled'`, `deferred`, `cancelling`, `payments[] {paymentId, amountCents, paidOn, intent}`, `blockedBy`, `userPaymentCeilingCents` and `replaces?` (required of the host per H-03, absent in BillTap today, `host.ts:30`).
- The occurrence key is opaque (`core/types.ts:17`). No runtime validator for `HostBill` exists. The design re-derivation is `design/HANDOFF:536-575`.

**Can one user payment be listed under more than one occurrence? Nothing excludes it; reach: derived, plus a test-wide logging probe.**
- Contracts: `design/HANDOFF:566-567` says only that `payments` are "BillTap's payments (`paymentId` = the request ID)" and that a paid tuple written outside the payment lifecycle is one payment with an adapter-made stable ID. `:548` notes `lastPaid` "may be cumulative for that occurrence". A grep of `context/` and the design copies for any statement that a payment belongs to exactly one occurrence found none.
- Code: `cycleFacts` and `combineFacts` read `host.payments` per occurrence. `resolveReceived`, `resolveCorrection`, `resolveCredit` and `resolveScheduled` loop over every occurrence's entries without de-duplicating by `paymentId` (`owner.ts:488-495`, `:658-665`, `:719-727`, `:592-593`).
- Probe P (payment `p-1` listed under SEP and OCT): `combinedOf` counts it on both occurrences. A same-amount receipt asks `another_payment_email` with `payments ['p-1','p-1']`. A return of that amount gives `R6.several` with owner `candidates` over both and card `payments ['p-1','p-1']`.
- Tests: I added logging to `findOccurrence` in the copy and ran all 496 engine and store tests. Only my own probes listed a `paymentId` under two occurrences. Direct `combineFacts` tests with a single `HostOccurrence` cannot show it. No existing test lists a payment twice or states the exclusion.
- The real host (BillTap at `e7a512b`, `context/HOST-REFERENCE.md`) is outside the roots. Unresolved: whether its reader can list one payment under two occurrences.

**Host fingerprint.** `HostOccurrence.fingerprint` is "The full occurrence fingerprint (H-02)" (`host.ts:8-9`). It is per occurrence and produced only by the host adapter.
- Spec 07 `:334` says it covers the occurrence, its reconciliation facts and debt evidence (what `readBillPaymentObligation` hashes, `billCurrentObligations.ts:156-185`), plus whether a payment attempt is active.
- `design/HANDOFF:1119` (H-02) adds BillTap's `sourceFingerprint`, the reconciliation facts naming the target, the linked debt's evidence and `balanceRevision`, and the active attempt's ID, status and revision.
- In `src/` it is an input only. The engine never reads `.fingerprint`. It is copied with the host read into `DecisionInputs.context.state.host` (`decide.ts:995`). It is the value `expectedFingerprint` carries on `RecordUserPaymentRequest` and `PendingManualPayment` (`host.ts:71`, `records.ts:130`), the expected value in `guardedCommit(expected[{occurrence, fingerprint}])` (`host.ts:87-90`), and the stamp `Card.hostFingerprints` (`records.ts:155`). Fixtures fill it with inert values (`fixturesA.ts:44`: `fp:<key>`; `fixturesB.ts:39`).
- Which occurrences' fingerprints go on a card or into `guardedCommit` is specified as "the owner and every other candidate" for a commit (spec 07 `:351`; `design/HANDOFF:1121`, H-04) and as "each occurrence they show" or "the offered occurrences" for a card.

Coverage: `src/ports/host.ts`, `src/core/types.ts`, `src/engine/{combine,owner,relate}.ts`, `src/records/records.ts`; greps for `fingerprint`; `context/HOST-REFERENCE.md`; spec 07 lines 280-360; `design/HANDOFF:536-575` and `:1118-1121`; `design/DECISIONS:84`, `:96` and `:138`; the logging-probe test run.

## D-M05 (F container lifecycle): one CycleState key

The container is a `CycleState` record keyed by `occurrence` (`records.ts:184-202`, `keyOf` `:257-258`). Reach: enumerated for `src/`. The writers that remove one (S6 and FEAT-002 data controls) are specified or absent.

1. **Absent.**
   - No record exists under the key. The engine builds one in memory on demand: `cycleStateOrNew` (`state.ts:33-46`) copies `dueDate` and `billId` from the host read and sets revisions to 0.
   - It throws `no occurrence <key> in the host read` when the key is in neither the stored cycles nor the host read (probe M).
2. **Created, in the engine.**
   - These changes create the in-memory record through `updateCycle`: `set_settled_amount`, `apply_statement`, `set_balance_assertion`, `set_closure`, `clear_closure`, `set_displaced`, and the target of `move_cycle_state` (`state.ts:72-80`, `:137-199`).
   - `end_hold` does not create one (`state.ts:173-180`).
   - `allocate`, `create_attempt` and `put_overlay` do not create one (`state.ts:84-127`, `:200-218`).
   - `context/CONTRACTS.md:153-155` says a cycle's `CycleState` is written "before or with anything that belongs to it". The kernel enforces this only by throwing when a write raises an occurrence with no `CycleState` (`kernel.ts:491-504`; `kernel.test.ts:113`).
3. **Created, in the store.**
   - `put` takes `cycleRevision`, `planRevision` and `planDigest` from the committed record, else `0/0/''`, else from a floor (`kernel.ts:297-309`, `:344-346`).
   - The commit then raises `cycleRevision` by 1 for every raised occurrence (`kernel.ts:491-504`; `effects.ts:124-128`).
4. **Listed.** The host returns the key in `HostBill.occurrences` (`host.ts:55`). Each reader's view:
   - `combinedOf` (`combine.ts:385-389`) is `combineFacts(host occurrence, cycleFacts)`.
   - `cycleFacts` reads `settledAmount`, `expected`, `balanceAssertion`, `closedRedacted`, `closedBy`, `openRedacted.paymentsToCheck` and `cycleRevision` (`combine.ts:342-363`), plus allocations by key (`:299-328`).
   - The open test is `isOpen` (`relate.ts:67-71`). The window uses `statementDate` (`relate.ts:74-91`).
   - Allocations resolve through `occurrenceOfAttempt` (`relate.ts:94-98`).
   - The picker is `displace` (`displace.ts:49-106`).
   - Cards: no reader (D-M03).
5. **No longer listed, not displaced.**
   - `displace` skips when the due date is before `today` or outside the read window, when the bill is missing, deleted or canceled, when `displacedAt` is already set, or when no email state is held (`displace.ts:55-58`; tests `displace.test.ts:248-266`).
   - The record stays and nothing in `src/` changes it.
6. **Displaced.** Conditions: the key is absent, due on or after today, inside the window, holds email state (`displace.ts:43-47`), the bill is present and not deleted or canceled, and `displacedAt` is unset. Then one of three things happens:
   - A move, if a listed occurrence's `replaces` names it (`displace.ts:59-71`): `reallocate` each live allocation, then `move_cycle_state` copies `MOVED_FIELDS` to the successor, strips them from the old record and sets its `displacedAt` (`state.ts:27-30`, `:184-199`).
   - Otherwise one picker proposal per attempt with live allocations (`suspend_allocation` each; for the first, also `end_hold` and `set_displaced`; `displace.ts:75-96`).
   - Otherwise, with email state but no live allocation, a self-move `{end_hold, set_displaced}` (`displace.ts:97-103`).
7. **What readers see while unlisted, displaced or not.**
   - `combinedOf(key)` is undefined (`combine.ts:385-389`, probe J).
   - `isOpen(key)` is false (`relate.ts:67-71`).
   - `cycleFacts(key)` still reads allocations and the `CycleState`.
   - A live allocation on an unlisted, non-displaced key counts on no listed occurrence's combined view and is not in `needsPlacing`, which lists only suspended allocations (`combine.ts:366-376`).
   - Decisions can still resolve to the absent key through `occurrenceOfAttempt` (probes J, K).
   - A suspended allocation shows on every other host-open occurrence of the bill as `needsPlacing` (`displace.test.ts:133-142`).
   - Cards: none read.
8. **Returns to the host read.**
   - `displace` ignores it (`displace.ts:57`). Suspension is not undone (`displace.test.ts:285-293`).
   - `displacedAt` is read only by `displace` (`displace.ts:58`; no other reader by grep). `cycleFacts` therefore counts the stored `expected`, `settledAmount`, `balanceAssertion` and `closedBy` of a returned key again. Probe L showed `basis: 'expected'` and `remainingCents` 4000 with `displacedAt` set, and `closed` when `closedBy` is set.
   - DD-09 (6) says the return "does not un-suspend anything" and that the picker "lists the returned key" (`design/DECISIONS:84`). Code matches the first. No code recomputes the picker.
9. **Retained or removed.**
   - No code in `src/` removes a `CycleState` (grep `remove(`: `kernel.ts` and tests only).
   - The specified remover is FEAT-002 data controls: "data controls that remove cycles remove everything that names them first" (`context/CONTRACTS.md:174-175`).
   - The kernel refuses a removal while an `Allocation`, a `PendingManualPayment` or a money-changing `Decision` (`result` applied, held or resolved_by_user) still names the key (`kernel.ts:427-438`, `effects.ts:47`; `kernel.test.ts:246-259`). It does not check `Card`s, `Overlay`s or asking-only `Decision`s.
   - A removal records a floor `{cycleRevision, planRevision}` in `StoreMeta.cycleFloors` (the max of the removed and any earlier floor, `kernel.ts:457-474`; `records.ts:289-295`). A removal raises the occurrence only if its `CycleState` remains (`effects.ts:85`, `kernel.ts:492-499`).
10. **Recreated.**
    - A later `put` under the same key starts from the floor (`kernel.ts:301-309`). The commit's raise then gives floor + 1 (`kernel.test.ts:299-324`: 3 to 4; `storeSuite.ts:1592-1603`).
    - A Card stamped against the old key's revisions cannot match the new record by number. No code compares them.

**Does anything remove a CycleState whose key is no longer listed? No, not in `src/`.** DD-09 (3) specifies "the displaced key's settled amount, balance assertion, closure and holds stay in the kept ledger attached to that key, counted nowhere" (`design/HANDOFF:464-477`). Built behavior agrees while the key is unlisted (`combine.ts:385-389` counts nothing). It diverges on return (item 8). No document or test says `displacedAt` should gate counting.

**Other kernel behavior reaching unlisted keys.** `raisesOf` puts every stored `CycleState` of a bill with `closedBy === undefined` among the occurrences to raise when a binding's sender, status or settings change (`effects.ts:93-106`, `kernel.ts:478-483`). The list comes from stored cycles, not from the host read, so an unlisted key's `cycleRevision` rises too. This is derived from code. Kernel tests cover the raise for listed keys (`kernel.test.ts:360-379`, `:440-462`).

Coverage: `src/engine/{state,displace,combine,relate}.ts`; `src/store/{kernel,effects}.ts`; `src/records/records.ts`; `src/testing/storeSuite.ts` (1318, 1519-1640); `kernel.test.ts` (246-324, 360-462); `displace.test.ts`; grep `remove(` and `displacedAt`; `context/CONTRACTS.md`; `design/DECISIONS:84`; `design/HANDOFF:464-477`.

## Cross-mission discoveries
1. **`resolveOwner` and `decide` disagree for one bill with several open cycles.** The exported `resolveOwner` (`owner.ts:117-124`) returns `{kind:'owner', occurrence: <oldest cycle>}` (probe3), while `decide`'s proposal owner for the same input is `candidates` (`decide.ts:563`; probe H). `resolveOwner` has no caller and no test in `src/`. C4's declared contract is in `design/HANDOFF:365-380`.
2. The stored `Card` cannot hold what the picker offers (D-M01). A card can tie a user payment on another cycle to its question without that cycle appearing in `occurrences` (D-M02), so a stamp keyed by `Card.occurrences` would not cover it (D-M03).
3. The "open" test differs between the two pickers (D-M02 table).
4. `displacedAt` is written and read only inside displacement (D-M05).
5. `Decision.candidates` is stored unvalidated, while `Decision.owner` is validated (D-M01).
6. `paymentIds` order differs by producer. Corrections give occurrence order (`owner.ts:686`). Receipts and credits give sorted order (`owner.ts:501`, `:732`).

## Partial or trail-cold items
- **D-M03 (partial).** The per-case reader behavior cannot be reported from code because no reader exists at this revision. The observation that would settle it is the S6 `act` and finalizer implementation, or S6's own design text naming which occurrences a card's stamps and fingerprints cover. Searches tried: grep of the six identifiers; grep of `finalize`, `openEmailStore` and `act(`; a listing of `src/app`.
- **D-M04 (partial).** Whether BillTap's real reader can list one payment under two occurrences. The observation that would settle it is a read of BillTap at `e7a512b0aaf8094ba3b731859a12f80146a06fd5` (`billCurrentObligations.ts` and the payment-lifecycle code), or a contract statement of the invariant. Searches tried: `context/` and design-copy greps for the invariant, a test-wide logging probe, and a read of the port types.
- **Not reached by any mission:** FEAT-002 data controls, the only specified remover of a `CycleState`. No code for them is in `src/`.

## Surprises
- `proposal.candidates` is empty for link `several` although its owner is `candidates`.
- `two_bills` duplicates identical pairs when one bill is reached through two candidate interpretations.
- The stored `Card` has no `options`.
- A live allocation on an unlisted, non-displaced key is invisible to every listed occurrence's combined view.
- `resolveOwner` returns `owner` where `decide` returns `candidates` for one bill with several cycles.
