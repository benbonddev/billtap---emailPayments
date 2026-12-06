# Research report: group 4, proposals and cards built from several candidates (M13, M14, M15)

Revision read: `/home/claude/billtap---emailpayments-src` at `f91b06bc17197723cd85dcfa5470a7666c38262e` (`src/` and `context/`).

Abbreviations: `decide.ts` = `src/engine/decide.ts`; `owner.ts` = `src/engine/owner.ts`; `rules.ts` = `src/engine/rules.ts`; `types.ts` = `src/engine/types.ts`; `records.ts` = `src/records/records.ts`; `app/types.ts` = `src/app/types.ts`; `relate.ts` and `combine.ts` are under `src/engine/`.

Claims are tagged specified, built or available. Reach words: observed, enumerated, derived, unresolved. Every figure below was read from the code's own output. The reproductions assert nothing about what ought to happen.

## Headline facts

1. **Available: nothing.**
   - No file outside `src/engine/` imports the engine (grep for `from '../engine`, `from '../../engine` and `engine'`).
   - `EmailPaymentsCore.act` is only declared (`app/types.ts:188`). Nothing implements it.
   - Proposals and `CardSpec`s are reachable only from tests.
2. **No code turns a `CardSpec` into a stored `Card` record, and no code answers a card.**
   - The stored `Card` (`records.ts:153-158`) has no field for `options`, `attempts`, `payments`, `amountCents`, `paidOn`, `verified` or `priority`. `CardSpec` carries all of them (`types.ts:225-241`).
   - The only code touching a `Card` record is the kernel finalizer guard (`kernel.ts:311-331`), the write-effect table (`effects.ts:140-142`) and test fixtures.
3. **A single-owner correction with several matching payments (`res.link === 'several'`) builds an inconsistent proposal.**
   - `owner` is `candidates` over every occurrence.
   - `candidates` is `[]` (`decide.ts:524`).
   - `occurrence` and the card's `occurrences` hold only the first one (`decide.ts:609`, `:618`).
   - The card's `attempts` and `payments` name every matching payment, including ones on occurrences the card does not list.
   - Reproduced in V1, V1e, V3 and W7.
4. **A several-bills event drops that structure further.** When one bill's own result is `link: 'several'` inside a several-bills list, `several()` keeps only that bill's first occurrence and drops all attempt and entry identities (`decide.ts:672`; reproduced in W2).
5. **No test pins any correction several-candidate card shape through `decide()`.**

---

## M13 · A · path trace: from a several-candidate result to proposal and card

### M13.1 Owner-resolution results that carry more than one candidate (enumerated)

I read all of `owner.ts` and every consumer of these fields in `decide.ts`, `rules.ts`, `facts.ts` and `replay.ts`.

| # | Result shape | Produced at | Carries | Claim kinds |
|---|---|---|---|---|
| R-A | `EventOwner {kind:'several', list}` | `owner.ts:138-139` | one `CandidateResolution` per candidate binding (per bill), each with its own `occurrence` or `cycles` | any; one unit per event, see M13.4 |
| R-B | `res.cycles` on a single owner | `owner.ts:399` (confirming a scheduled payment counted on no cycle), `:525` (new receipt), `:608` (new scheduled notice), via `assignReceipt` :545 and `newPaymentCycle` :267 | list of occurrence keys; `owner` is the first | received, scheduled |
| R-C | `res.link === 'several'` | `owner.ts:679-688` | `owner = {kind:'candidates', options: distinct occurrences}`; `occurrence` = first; `attemptIds` = all linked attempts; optional `paymentIds` = all matching entries | failed, returned, cancelled |
| R-D | `res.paymentIds`, `owner` of kind `owner` on the first entry's occurrence | `owner.ts:498-503` (a receipt tied to more than one entry), `:730-733` (a credit that could refund several entries) | all tied entry IDs, possibly on different occurrences | received, credit |
| R-E | `res.attemptIds` with more than one id, `owner` of kind `owner` | `owner.ts:454-456` (several attempts pass the same-payment test, possibly on different occurrences); `:373-379` with `:348-360` (`confirmChecks` and `heldPayment`, same cycle) | all attempt ids | received |

R-F is exactly one attempt or entry. It is not multi-candidate and is listed only to mark the boundary.

Reach: enumerated for the owner-side shapes. Every construction of `cycles`, `paymentIds`, `attemptIds` and `list` in `owner.ts` was read.

### M13.2 How the proposal's `owner` and `candidates` are filled (derived, then reproduced)

`decideUnit` (`decide.ts:506-532`) works as follows.

- `owner` comes from `ownerResolutionOf` (`:554-565`).
  - Unit owner `several` (R-A) gives `{kind:'candidates', options: list.flatMap(optionsOf)}` (`:557`).
    - `optionsOf` (`owner.ts:126-129`) yields `res.cycles ?? [res.occurrence]` for each candidate.
    - A candidate's own `owner` field is not read, so R-C's wider list is lost here.
  - Past-due unit gives `owner` on `pastDueCycle(...)`, or `none` (`:558-562`).
  - Single owner with `res.cycles` (R-B) gives `candidates` over `optionsOf(res)` (`:563`).
  - Otherwise it is `res.owner` as `owner.ts` built it (`:564`).
    - For R-C that is `candidates` over every occurrence (`owner.ts:684`).
    - For R-D it is `owner` on the first entry's occurrence (`owner.ts:500`).
    - For R-E it is `owner` on the first attempt's occurrence (`owner.ts:456`).
- `candidates` (`:524`) is `list.flatMap(optionsOf)` for a several-owner unit. It is `optionsOf(single)` only when `single.cycles !== undefined` (R-B). Otherwise it is `[]`. So R-C, R-D and R-E give `candidates = []`.
- `billId` and `occurrence` (`:517-518`): `occurrence` is `null` only when `owner.kind === 'none'` or the unit owner is `several`. For R-B and R-C it is the first occurrence, alongside an owner of kind `candidates`.

Reproduced (observed):

| Case | Rule | `owner` | `candidates` | billId / occurrence |
|---|---|---|---|---|
| V1 | `R6.several` | `candidates` [Oct, Nov] | `[]` | bill-A / Oct |
| W1 (two bills) | `R6.several` | `candidates` [A Oct, B Oct] | the same two | null / null |
| W5 (one bill, two open cycles) | `R9.ask` | `candidates` [Sep, Oct] | the same two | bill-A / Sep |
| W6 (receipt, entries on Oct and Nov) | `R9.ask` | `owner` Oct | `[]` | bill-A / Oct |

### M13.3 How each card kind is filled (derived, with reproductions)

`buildProposal` (`decide.ts:573-628`) calls `several()` when the unit owner is not `single` and the outcome is ask, reconcile, review or notice (`:576-579`).

**(a) Reconcile card, single owner** (`decide.ts:607-615`). Rules: `R6.several` with `link several`, `R6.failed.reconcile`, `R6.date_unknown`, `R6.past_due.date_unknown`.
- `kind` is `which_payment_failed`.
- `billIds` is `[billId]`.
- `occurrences` is `[occ ?? res.occurrence]` (`:609`), so exactly one element.
  - `occ` comes from `occurrenceForUnit` (`:221-224`).
  - For R-C it is the first distinct occurrence in this order: linked attempts first (sorted by effective date, then id, `owner.ts:381-384`), then entries in cycle order, deduplicated (`owner.ts:680-681`).
  - Observed (V1e): with the attempt on Nov and the entry on Oct, the card's occurrence is Nov.
- `options` is not set.
- `attempts` is `res.attemptIds` when that list is non-empty or `res.paymentIds` is defined. Otherwise it is `acceptedOn(state, occ)`, the accepted email payments of that one occurrence (`:611`, `:648-650`).
- `payments` is `res.paymentIds` when defined. Otherwise, when `attemptIds` is empty, it is `entriesOn(bill, occ)`, the entries on that one occurrence (`:612`, `:653-656`). Otherwise it is absent.
- `actions` is `didnt_go_through`, `reject`.
- The effect is `payment_needs_review` with `occ` (`:614`).

**(b) Review card, single owner** (`:616-624`, rule `R5.review`, `rules.ts:76-79`).
- `kind` is `failure_unverified`.
- `occurrences` is `occ === null ? [] : [occ]`.
- `attempts` is `res.attemptIds`.
- `payments` is `[res.paymentId]` or `res.paymentIds`.
- `actions` is `didnt_go_through`, `did_pay`.
- `verified` is false.
- The effect is `payment_needs_review` with `occ`.

**(c) Several-bills `several()`** (`:664-692`).
- `options` is `list.flatMap(r => (r.cycles ?? [r.occurrence]).map(o => ({billId, occurrence: o})))` (`:672`).
- `billIds` is the distinct bills of the options (`:673`). `occurrences` is the options' occurrences (`:674`).
- Ask gives `two_bills` with `pick` and `reject` (`:679-685`).
- Reconcile gives `which_payment_failed` (`:686-691`). Review gives `failure_unverified`.
  - Both carry `options` and have no `attempts` and no `payments`.
  - Their effects are `payment_needs_review` per bill with `occurrence: null`.
- Notice gives no card. Effects are `payment_scheduled` per list entry with `r.occurrence` only, not `r.cycles` (`:667-670`).
- `attemptIds`, `paymentIds`, `link`, `relation`, `places` and `owner` of the candidate resolutions are not read.

**(d) Several cycles, one bill** (`askCard`, `:773-781`). R-B gives `two_cycles` with `occurrences = res.cycles`, `options` from `res.cycles`, and actions `pick` and `reject`. `attempts` is set only when `res.places === true` (`:778`). `payments` is not set on this path.

**(e) Several attempts or entries, single owner** (`askCard`, `:782-798`; credits at `:769-772`).
- Kinds: `another_payment_email`, `receipt_differs`, `receipt_after_return`, `refund_matches`.
- Through `card()` (`:766-768`): `occurrences: [res.occurrence]`, `payments` from `res.paymentId` or `res.paymentIds` (`:765`), and `attempts` where the branch sets it.
- `paymentIds` and `attemptIds` may sit on occurrences other than `res.occurrence`.

**(f) `displace()` pickers** (`displace.ts:73-95`). This is a separate producer.
- `occurrences` and `options` are every `open` occurrence of the bill in the watch read.
- There is one card per payment with live allocations on the displaced occurrence.
- `attempts` is `[{id}]`.

### M13.4 Surprises in unit formation (derived, partly observed)

- A single owner with `res.cycles` decides only the first claim by `KIND_RANK`. Other claims of the event are not decided (`decide.ts:78-83`). This is derived from the code and not reproduced.
- A several-owner event is decided as one unit of the most cautious kind present, with `claim: null` (`owner.ts:73-75`, `decide.ts:85-88`). Observed in W11: an event with `returned` and `received` claims on two bills gives one proposal `0:owner` under `R6.several`, and the `received` claim gets no decision.
- The several-owner path ignores the past-due shift. Observed in W10b, a past-due claim dated before the Oct due date:
  - the single-bill path owns Sep (`pastDueCycle`, `owner.ts:203-207`), with card `past_due_after_payments` on Sep;
  - the several-bills path lists Oct for each bill, with card `which_payment_failed`.
  - Code basis: `decide.ts:557` against `:558-562`.
- `facts.owner` for R-C is `'one'` (`decide.ts:185`; `'several'` only when `res.cycles` is defined). The reconcile comes from `rules.ts:87`, which reads `f.link`.

### M13.5 Reproductions (observed)

Fixture: bill-A, monthly, fixed $100. Sep is settled. Oct (due 10-07) and Nov (due 11-07) are open. Binding `bnd-A1`. Stored cycle records for Oct and Nov, no statements.

**V1, the requested case.** Email payment `att-1` ($100, effective 10-03, reported, accepted, allocated to Oct). The user's entry `p-1` ($100, paid 10-12) sits on the Nov host occurrence. A `returned` claim of $100 is dated 10-15.
- I moved the claim date to 10-15 after a first run. `att-1`'s watch period ends 10-17 (`watchEndsFor`, `relate.ts:106-117`). A claim dated 11-02 ties to the entry only and gives Reopen with `put_overlay`.

| | verified (returned, failed or cancelled alike) | unsigned (returned) |
|---|---|---|
| rule / outcome | `R6.several` / reconcile | `R5.review` / review |
| `owner` | `candidates` [`bnd-A1`:Oct, `bnd-A1`:Nov] | same |
| `candidates` | `[]` | `[]` |
| billId, occurrence | bill-A, Oct | bill-A, Oct |
| card kind | `which_payment_failed` | `failure_unverified` |
| card `billIds` / `occurrences` | `[bill-A]` / `[Oct]` | same |
| card `options` | absent | absent |
| card `attempts` / `payments` | `[{id:att-1}]` / `[p-1]` | same |
| card `actions` | `didnt_go_through`, `reject` | `didnt_go_through`, `did_pay` |
| changes / effects | none / `payment_needs_review` on Oct | same |

The card lists Oct only, yet names `p-1`, which lives on Nov. `cancelled` gives the same card under `R6.several` (`rules.ts:87` precedes `R6.cancelled.*`).

**V1e, roles reversed.** Entry on Oct (paid 10-03), `att-2` on Nov (10-12). Result: `R6.several`, `owner` candidates [Nov, Oct], card `occurrences [Nov]`, `attempts [att-2]`, `payments [p-1]`. The entry's occurrence (Oct) is absent from the card.

**V2, both candidates on one occurrence.** `att-1` (10-10) and `p-1` (paid 10-01, so no pairing) both on Oct.
- Verified: `R6.several`, `owner` `candidates` with one option (Oct), `candidates []`, card `occurrences [Oct]`, `attempts [att-1]`, `payments [p-1]`.
- Unsigned: `R5.review`, same shape.

**V3, three occurrences.** `att-0` on Sep (09-20), `att-1` on Oct (10-01), entry `p-1` on Nov (paid 10-02), return dated 10-03.
- Verified: `R6.several`. `owner` is [Sep, Oct, Nov], `candidates` is `[]`, `occurrence` is Sep. Card `occurrences [Sep]`, `attempts [att-0, att-1]`, `payments [p-1]`.
- Unsigned: `R5.review`, same lists with `failure_unverified`.

**W7, link several by confirmation number.** Two attempts share `C-9` (Oct and Nov), no entries. Result: `R6.several`, `owner` [Oct, Nov], `candidates []`, card `occurrences [Oct]`, `attempts [att-1, att-2]`, `payments` absent.

**Several bills.**
- W1: two bills each with one accepted $100 payment, same verified return for both bindings.
  - Unit key `0:owner`, rule `R6.several`, `billId` and `occurrence` null.
  - `owner` and `candidates` are both [A Oct, B Oct].
  - Card `which_payment_failed` has `billIds [A,B]`, `occurrences` and `options` the same two pairs, no `attempts` and no `payments`.
  - Effects are `payment_needs_review` per bill with `occurrence null`.
  - Unsigned gives `R5.review` and `failure_unverified` with the same lists.
- W2: as W1, but bill A also has an entry on Nov, so A alone is R-C. The output is identical to W1. A's Nov occurrence, `att-A` and `p-1` appear nowhere.
- W3: two bills, no payments (link none). Same shape as W1.
- W4, receipts: `R9.ask`, `two_bills`.
  - Both bills with two open cycles: four option pairs.
  - A with two cycles and B with one: three pairs.
- W4, scheduled notice: `R8.notice`, no card. Effects `payment_scheduled` name A Sep and B Oct; A's Oct is not named.

**Several cycles, one bill (R-B).**
- W5, two open cycles: `R9.ask`, `owner` and `candidates` [Sep, Oct], `occurrence` Sep, card `two_cycles` with `occurrences` and `options` [Sep, Oct]. No `attempts` and no `payments`. Three open cycles gives the same with three.
- W5, scheduled notice with two cycles: `R8.notice`, no card, effect `payment_scheduled` with `occurrence null`.
- W9, a scheduled attempt with its allocation reversed plus a receipt: `two_cycles` card with `attempts [att-s]` (`decide.ts:778`).

**Several entries or attempts, single owner (R-D, R-E).**
- W6, receipt with entries `p-1` (Oct) and `p-2` (Nov): `R9.ask`, owner `owner` on Oct, `candidates []`, card `another_payment_email`, `occurrences [Oct]`, `payments [p-1, p-2]`, `attempts []`.
- W6, credit with the same entries: `R4.credit.ask`, `refund_matches`, `occurrences [Oct]`, `payments [p-1, p-2]`.
- W6, receipt equal to attempts on Oct and Nov: `another_payment_email`, `occurrences [Oct]`, `attempts [att-1, att-2]`.
- W8, closed Oct holding `p-1`, link none: `R6.failed.reconcile`, `which_payment_failed`, `occurrences [Oct]`, `attempts []`, `payments [p-1]`.

Reach of the reproductions: observed, about twenty histories on a one- and two-bill fixture family. The class statements in M13.2 and M13.3 are derived from reading every construction and consumer.

### M13.6 Tests pinning each shape (enumerated over `src/engine/__tests__`)

| Shape | Pinned by |
|---|---|
| R-A receipt (`two_bills`, `candidates`, `options`) | `decideOwners.test.ts:38-57`, `:206-238` |
| R-A notice | `decideOwners.test.ts:59-66` |
| R-B `two_cycles` | `decideOutcomes.test.ts:225-256` |
| R-D entries | `reviewCycle16.test.ts:92-102` (two entries on two cycles; asserts `payments` only, not `occurrences`); `reviewCycle17.test.ts:79-91` (one cycle) |
| R-D credit | `reviewCycle17.test.ts:148-158` |
| R-E attempts | `decideOutcomes.test.ts:570-583`, `:600-629`; `reviewCycle2.test.ts:20-48` |
| single reconcile | `decideCorrections.test.ts:224-248` |
| single review | `decideCorrections.test.ts:119-124` |
| **R-C `link several` through `decide()`** | **none found.** `R6.several` appears only at facts level in `outcomeTable.test.ts:41-42`, `:65`, `:241` and in `oracle.ts:155`, `:377` |
| **correction with several bills through `decide()`** | **none found.** `decideOwners.test.ts` has no returned, failed, cancelled or past_due claim |
| replay of card contents | none. `replay()` returns only outcome, ruleId and facts (`replay.ts:14-18`, `:60`). `expectReplays` compares only outcome and rule (`fixturesA.ts:307-318`) |

### M13 contradictions and disconfirming cases checked

- Could `candidates` be filled for R-C by another path? Only `decide.ts:524` fills it. `replay.ts:42-59` rebuilds the same unit. It stays empty in V1, V3 and W7.
- Could R-C reach `several()`? Only when the unit owner is `several`. A bill that is R-C inside a several list never reaches `:607` (W2).

### M13 coverage line

- Read in full: `owner.ts`, `decide.ts`, `rules.ts`, `types.ts`, `state.ts`, `displace.ts`, `replay.ts`, `index.ts`.
- Read in part: `relate.ts` (`occurrencesInOrder`, `entriesInOrder`, `windowOpens`, `watchEndsFor`, `occurrenceOfAttempt`); `combine.ts` (`emailHeldByBilltap`).
- Searches: `cycleRevisions|hostFingerprints|answered|'stale'|CardRecord|CardSpec|\.cards`; engine importers outside `src/engine`; `R6.several|which_payment_failed|failure_unverified|two_bills|two_cycles|link.*several` and `reconcile` over `src/**/__tests__`.
- Ran `npx jest` on three scratch files in `/tmp/m13` only.
- Not read: `facts.ts` beyond `link` and `OwnerCount`; `src/core/*`; git history.

---

## M14 · B · contract: the Card record, its revision stamps, and staleness

### M14.1 Stored `Card` record (built), `records.ts:153-158`

| Field | Type | Optional | Meaning | Enforcement found |
|---|---|---|---|---|
| `id` | string | no | store key (`records.ts:272`) | `newId('Card')` gives `${installationId}:Card:${n}` (`kernel.ts:360-364`) |
| `kind` | one of 24 `CARD_KINDS` (`records.ts:25-31`) | no | card kind | codec |
| `decisionId` | string | no | the decision the card belongs to | type only |
| `decisionRevision` | int | no | revision shown | finalizer may stamp it on a card written in the commit (`kernel.ts:323-324`) |
| `billIds` | string[] | no | bills concerned | a card change raises each bill's `emailRevision` (`effects.ts:140-142`) |
| `occurrences` | string[] | no | occurrences concerned | none; no cross-check against `cycleRevisions` keys |
| `cycleRevisions` | dict string→int | no | per-occurrence revision stamp | finalizer may stamp (same rule) |
| `hostFingerprints` | dict string→string | no | per-occurrence host fingerprint stamp | same |
| `attemptRevision` | int | yes | one attempt's revision | same |
| `bindingRevision` | int | yes | binding revision shown | same |
| `actions` | array of 21 `CARD_ACTION_KINDS` (`records.ts:34-38`) | no | actions on offer | codec |
| `state` | `open` \| `answered` \| `stale` | no | lifecycle | the finalizer may change `state` only from `open` to `stale` (`kernel.ts:326-328`); other writers are unconstrained |
| `wording` | `{reasonCode, params}` | no | copy key and parameters | the finalizer cannot change it (`kernel.test.ts:405-422`) |

Missing from the record but carried by `CardSpec` (`types.ts:225-241`): `amountCents`, `paidOn`, `verified`, `priority`, `attempts`, `payments`, `options`. The public `Card` (`app/types.ts:44-56`) has `token`, `link`, `amountCents`, `paidOn`, `verified` and `priority`. It has no `decisionId`, no stamps, no `attempts`, no `payments` and no `options`.

**How answers and options are represented (built).**
- No field holds an answer or a chosen option. `state: 'answered'` is the only trace an answer can leave.
- Options and candidate payments have no stored form.
- The caller carries the answer in the action:
  - `pick` has `occurrence` (`app/types.ts:28`).
  - `didnt_go_through` has optional `payment` (`:37`).
  - `i_paid` has `amountCents`, `paidOn` and `paidInFull` (`:33`).

**Per-occurrence stamps.** `cycleRevisions` and `hostFingerprints` are free-keyed dicts. The schema does not say the key is an occurrence key. Only the test helper builds `occurrences = Object.keys(cycleRevisions).sort()` (`kernel.test.ts:24-27`). `StoreMeta.cycleFloors` (`records.ts:285-290`) exists so a re-created cycle starts above its removed predecessor ("no ABA on card stamps", `kernel.ts` around :458).

### M14.2 Producers and readers (enumerated over `src/`)

- `decide.ts:608`, `:617`, `:680`, `:686`, `:753`, `:775`, `:920`, `:943` and `displace.ts:85` produce `CardSpec`. That is an in-memory proposal field, not a `Card` record.
- `kernel.ts:311-331` is the finalizer-phase `put('Card')`.
  - It refuses creation.
  - It allows stamp fields, and `state` (open to stale only), on a card written in the same commit (`changedCards`, `kernel.ts:455`).
  - It allows only `open` to `stale` on any other card.
- `kernel.ts:285-346`, non-finalizer modes: ordinary `put` of any `Card` value, no card-specific validation.
- `effects.ts:140-142`: a Card change raises each bill's `emailRevision`. It raises no `CycleState.cycleRevision`.
- `store/port.ts:56-75`: `RaisedRevisions` is handed to the finalizer.
- `app/types.ts:44-56`, `:63`, `:109`, `:120-123`, `:188-192`: declarations only.
- Tests and fixtures: `kernel.test.ts:24-27`, `:122-137`, `:405-422`; `storeSuite.ts:1540`; `codec.test.ts:142`.

**Nothing found computes the stamps, marks a card stale, converts a `CardSpec` to a `Card`, or reads a `Card` to answer it.** The only finalizers in the tree are `noopFinalizer` and `recordingFinalizer` (`storeSuite.ts:61-71`). Reach: enumerated over `src/`. `memory.ts` and `storeSuite.ts` were grepped, not read in full.

### M14.3 What `context/` specifies (specified)

**The supplied `context/` does not define the Card record's fields.** `CONTRACTS.md:104` names the `CardRecord` alias. `CONTRACTS.md:140-141` says the finalizer "may only stamp cards written in the commit, mark open cards stale, and set a cycle's plan fields". The field list is C2's, which lives outside the named roots. `04-Data-privacy-and-compliance.md`'s record list has no Card. Status: unresolved for the field list.

Quoted requirements (all under `context/specs/BillTap-Email-Payment-Detection/`):
- `03-Decisions-and-scheduling.md:231`: "Every card, notification action and batch row carries the decision ID, its revision and the binding revision it showed; an action on a superseded decision or an earlier binding revision changes nothing and shows the bill as it is now".
- `07-BillTap-App-Integration.md:72`: `CardToken` is "opaque: what the card or row showed, with its decision, revisions and fingerprint".
- `07:252`: "A tap on an outdated card returns `stale` with the current card, records no money and teaches no sender."
- `07:242`: `stale` with reason `decision_changed`, `cycle_changed` or `sender_changed`.
- `06-Contracts-and-ownership.md:40`: `resolveReview(claim, decisionId, decisionRevision, cycleRevision, bindingRevision, action)`. A stale action "changes nothing". The signature has one `cycleRevision`.
- Commit-time guarding is stated for applying a decision, not a card answer: `07:351` "fingerprints of the owner and every other candidate"; `07:291-296` `guardedCommit(expected: {occurrence, fingerprint}[])`; `07:335`.
- **Which occurrences a card must name: no sentence found in `context/`.** Related text:
  - `01-Experience.md:40`: lists the candidate bills, offers "Neither".
  - `01:113`: "Which payment failed ... with the candidate payments".
  - `03:69`: Reconcile asks "which payment didn't go through, with 'None of these'; nothing changes until answered".
- Options: `07:225-226` `pick` has `occurrence` "bill or cycle picker", `reject` is "Not this, Neither, None of these". The button table at `07:259-278` maps "A cycle or a bill; Neither" to `pick`/`reject` and "A payment; none of these" to `didnt_go_through` with that payment, or `reject`.
- Sender-change expiry: `03:272` and `02-Detection-and-trust.md:55`.
- S6/S7 obligations specific to cards in `CONTRACTS.md`: none found. The general S6 obligations listed there are:
  - records name their bill;
  - the finalizer calls no `newId`, `nextEventSeq` or `raiseStoreEpoch`;
  - new Decisions are listed in `identities`;
  - an Overlay raises its payment's occurrence "once S6 gives overlays that link".
- `state.ts:3-4`: "S6 maps the same changes to record writes".

### M14.4 Specified / built / available

| Part | Specified | Built | Available |
|---|---|---|---|
| Card carries decision id, decision revision, binding revision | yes (`03:231`) | fields exist; nothing fills them | no |
| Per-occurrence stamps | the token has "revisions and fingerprint" (`07:72`); `resolveReview` has one `cycleRevision`; the record's stamp fields are C2's (outside the roots) | fields and the finalizer's permission to stamp; stamping is not implemented | no |
| Card goes stale on decision, cycle or sender change | yes (`07:242`, `:252`, `06:40`) | the kernel permits `open` to `stale`; nothing decides when | no |
| Which occurrences the card records | not specified | `CardSpec.occurrences` as filled in M13 | no |
| Options and candidate payments | partly (`07:225`, `01:113`) | in memory only, no stored field | no |
| What an answer may change | per kind, see M15 | not built | no |

### M14 surprises and gaps

- The stored record cannot hold the candidate payments or the picker options, so any scope beyond `billIds` and `occurrences` cannot be stored without a schema change.
- Writing a Card raises the bill's `emailRevision` and never an occurrence's `cycleRevision` (`effects.ts:140-142`).
- An Overlay raises its bill only (`effects.ts:119-123`; the comment says S6 will add the occurrence). An answer that wrote an overlay on the Nov entry would not move Nov's `cycleRevision` in this store.
- `eventKey` is `<n>:owner` for both a several-owner event and a single owner with several cycles (`decide.ts:83`, `:88`). `DecisionContext.unitOwner` (`types.ts:268-270`) does not tell the two apart either.

### M14 coverage line

- `src/` read in full: `records.ts`, `app/types.ts`, `effects.ts`, `types.ts`.
- `src/` read in part: `kernel.ts` lines 244-470; `port.ts` lines 55-90; the Card parts of `kernel.test.ts` and `codec.test.ts`.
- `context/` read: `CONTRACTS.md` (C2, C3 and the obligations); spec `03` (lines 49-69, 125-133, 227-236, 272); `06` (34-44, 85-92); `07` (60-80, 160-262, 286-300, 345-362, 520-540); `02` (line 55); `01` (34-55, 90-150); `04` (166-200).
- Grep-only: spec `00` and `05`.
- Not read: `memory.ts`, `storeSuite.ts` beyond Card hits, and the item folders (outside the roots).

---

## M15 · D · outcome writers: what applying a card's answer can change

### M15.1 Status (built vs specified)

**No operation applies a card's answer at this revision (built: none).**
- `act` is only an interface member (`app/types.ts:188`) and an `ActResult` type (`:60-64`). Nothing implements `EmailPaymentsCore`.
- Search terms `EmailPaymentsCore|createEmailPayments|resolveReview|guardedCommit|act(` match only declarations, plus the host port `src/ports/host.ts`.
- `state.ts:3-4` assigns the change applier to S6.
- The only code that applies `Change`s is `applyChanges` (`state.ts:49-225`). It updates an in-memory `EngineState` between claims of one `decide()` call. It is exported (`engine/index.ts:21`) and imported by nothing outside `src/engine`.
- No change kind or function is keyed to a card answer.
- The `CardAction` strings (`pick`, `didnt_go_through`, `did_pay`, `reject`, `still_paid`, `not_paid`, `will_pay` and the rest) appear outside tests only in declarations (`records.ts:34-38`, `app/types.ts:20-41`) and in the `actions` lists of `decide.ts` and `displace.ts`.

Reach: enumerated over `src/**/*.ts`.

### M15.2 What the specs say each answer does, against what the card records (specified; compared)

| Card kind (M13) | Answer | Specified effect | Records it could touch (from spec text) | Occurrences the card records (built) |
|---|---|---|---|---|
| `which_payment_failed` | `didnt_go_through` with a payment; `reject` ("None of these") | `03:69` "nothing changes until answered"; `01:52` a verified failure "marks that payment failed. The bill reopens and its reminder returns only if no other payment covers it". The spec does not state explicitly what answering a Reconcile does. The Reopen/Correct rows (`03:67-68`) are the nearest text, and applying them here is an inference. | the chosen attempt (status, allocations) or the entry's overlay; the cycle of that payment | one occurrence. `attempts` and `payments` can sit elsewhere (V1, V3, W7). |
| `failure_unverified` | `didnt_go_through`; `did_pay` | `03:162`, `01:55`: "'It didn't go through' reopens the cycle as the user's decision. 'I did pay' resolves that claim only and is kept with it". Which payment is marked failed is not specified. | the cycle; the claim's resolution | `[occ]` or `[]` |
| `two_bills`, `two_cycles` | `pick` with `occurrence`; `reject` | `01:40`, `03:142`: ask which cycle or bill, "Neither". What `pick` records is not stated beyond placing the payment. | a new email payment and its allocation on the picked occurrence (derived from `03:142`) | `occurrences` equals the `options` set |
| `displaced_payment` | `pick`; `reject` | not found in `context/specs` (unresolved) | the `Change` kinds `reallocate` and `suspend_allocation` exist (`types.ts:161-163`); nothing applies a pick | every open occurrence of the bill |
| `another_payment_email`, `receipt_differs`, `receipt_after_return`, `refund_matches`, `past_due_after_payments` | `same_payment`, `separate_payment`, `update_entry`, `record`, `still_paid`, `not_paid`, `didnt_go_through`, `will_pay` | labels only (`07:259-278`, `01:125`, `01:127`) | attempts, overlays, cycle state of `res.occurrence` | one occurrence |

Specified about scope at answer time:
- The commit that applies a decision takes fingerprints of "the owner and every other candidate" (`07:351`).
- A card carries one decision id, revision and binding revision (`03:231`).
- `resolveReview` takes one `cycleRevision` (`06:40`).
- No `context/` text relates a card's `occurrences` to what its answer may change.

### M15.3 Comparison per card kind (derived from M13 output; no applier exists)

With no applier, the set an answer can reach is the set the card names (`billIds`, `occurrences`, `options`, `attempts`, `payments`) plus the answer's own parameter.

- `which_payment_failed`, single owner, R-C:
  - The card names records on occurrences beyond `occurrences` in V1 (entry on Nov, card lists Oct), V1e, V3 and W7.
  - It matches only in V2, where everything is on one occurrence.
- Several bills (`which_payment_failed`, `failure_unverified`): `options` give one occurrence per bill. A candidate bill's other matching occurrences and payments are not represented (W2).
- `two_cycles` and `two_bills`: `occurrences` equals the `options` set (W4, W5, W9).
- `another_payment_email`, `refund_matches`: one occurrence, with `attempts` and `payments` possibly elsewhere (W6).
- `past_due_after_payments`, `payment_row`, `earlier_open`: one occurrence each (`decide.ts:943`, `:753`, `:920`).
- `displaced_payment`: all open occurrences as options, `attempts [{id}]` (`displace.ts:85-89`).

### M15.4 Ordering relative to other writers

Not determinable, because no writer exists. Specified statements: every route that changes money passes through one store operation that "recognizes a repeat even after a restart" (`03:227`); "two Record taps racing a background Auto record one payment" (`07:362`).

### M15 coverage line

- Searched `src/**/*.ts` for `act(`, `ActResult`, `EmailPaymentsCore`, `createEmailPayments`, `resolveReview`, `guardedCommit`, `applyChanges`, the `CardAction` kind strings, `answered` and `stale`.
- Read `state.ts`, `displace.ts` and `app/types.ts` in full; `ports/host.ts` by grep.
- Read the spec sections cited above.
- Not read: spec `00` and `05` in full; `ports/feat002.ts`; the item folders.

---

## Cross-mission discoveries

1. A single-owner card's recorded `occurrences` is always one element. The `attempts` and `payments` on the same card can sit on other occurrences when the resolution matched payments on several occurrences (V1, V1e, V3, W6, W7). The proposal's own `owner` carries the wider list while `candidates` is `[]` (`decide.ts:524`).
2. The record that would persist a card has no field for `options`, `attempts` or `payments`, and no code computes the stamps. Both are S6 work not present at this revision.
3. The single-owner path and the several-bills path disagree for the same kind of claim:
   - the single path names attempts and entries and the several path names neither (W6/W7 against W1/W2);
   - the single path shifts a past-due claim to the previous cycle and the several path does not (W10b).
4. `replay()` and the shared test check cover only outcome, rule id and facts. Owner, candidates and cards are outside replay.

## Partial missions and what would settle each

- **M14, field list specification.** The supplied `context/` does not define the Card record's fields. Searches tried: `Card` and `cycleRevision|hostFingerprint|stamp` in `CONTRACTS.md` and all spec files, and `Card` in the `04` record list. Settled by the C2 design definition of `Card` (outside the named roots).
- **M15, per-kind answer effects.**
  - The spec does not state what answering a Reconcile card or a `pick` writes.
  - It has no text for `displaced_payment`.
  - Searches tried: `which payment|didn't go through|Reconcile|picker|displac|Neither` over all spec files.
  - Settled by the design text for DD-09 and the card-answer table, or by an S6 implementation.
- **M13 reach.** The reproductions are observed on one- and two-bill fixtures. The class statements rest on code reading.
