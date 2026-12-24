# Research report: claim relation, sibling claims and evaluation order (missions M01 to M10)

## 0. How to read this report

**Revision read:** `/home/claude/ep-src` at `baa5d7c9a2d40520cb320217923307745d285579`, detached, clean before and after. No history was read.

**Paths** are relative to `/home/claude/ep-src/src/`. Bare names (`owner.ts`, `decide.ts`, `relate.ts`, `rules.ts`, `facts.ts`, `types.ts`, `state.ts`, `combine.ts`, `replay.ts`, `canonical.ts`, `claimOrder.ts`, `displace.ts`) are in `engine/`.

**What the engine is.** `decide(input)` takes the *events* of one email and a state (bindings, host bills, cycle records, payment attempts, allocations, user overlays). Each event has one or more *interpretations* (one per sender binding), each with *claims* (statement, past_due, failed, returned, cancelled, received, scheduled, credit). It returns *proposals* (rule, outcome, changes, effects, cards). An *attempt* is a payment read from email. An *entry* is a payment the host app (the user) recorded. An *overlay* is the user's correction of an entry. A *cycle* (occurrence) is one due date of a bill.

**Cycle names.** Sep, Oct and Nov are the cycles due 9/15, 10/15 and 11/15 of a monthly bill. Dates are 2026.

**Reach words.** *Observed*: run and seen. *Enumerated*: every member of a set was listed from the source. *Derived*: read from code, not run. *Excluded*: shown not to occur in this code. *Unresolved*: not settled.

**Runs.** A disposable copy under `/tmp/r197` (`.git` removed, `npm ci --ignore-scripts`). Before instrumentation `npx jest` passed: 35 suites, 1128 tests. `npm run typecheck` was not run. Probes called `decide`, `applyChanges`, the combined view and `replay`; every proposal in every probe replayed to the same rule and outcome.

**Common probe fixture** (from `engine/__tests__/fixturesA.ts`): fixed monthly bill, cycleDays 30, lastPaid $100 on 9/4, capture complete; binding `bnd-A1` for `acmepower.example` with autoLevel `auto`, statementSeen false, probation false; verified signature, inbox, not a copy; fresh stamp; no calendar closures; America/New_York; no `sentAt`. All amounts are $100.00 (10000) unless stated. Claim amounts have source `locator`; meaning `paid` for receipts and returns, `statement_balance` for statements. `dateMeaning` is `payment` for receipts and returns, `statement` for statements. A *receipt* is a `received` claim.

---

## M01. The resolution returned for a receipt

### Answer

The receipt resolver is `resolveReceived` (`owner.ts:387-535`). It returns a `CandidateResolution` (`owner.ts:33-52`) or `null`.

| Field | Optional | Meaning | Set on receipts |
|---|---|---|---|
| `cand` | no | the binding's reading: `Candidate`, `owner.ts:19-30` (see M05) | always |
| `owner` | no | `existing_attempt{attemptId}`, `owner{binding, occurrence, early}` or `candidates{options}` | only the first two |
| `occurrence` | no | the cycle concerned | always |
| `early` | no | the cycle's window has not opened | always |
| `cycles` | yes | several open cycles could own it | 400, 532 |
| `relation` | yes | `ReceivedRelation` (`facts.ts:22-24`) | every receipt return |
| `scheduledRelation` | yes | `new` or `same_payment`, scheduled claims only | never |
| `link` | yes | `one`, `several`, `none`, `same_email`, corrections only | never |
| `attemptIds` | no | attempt IDs named (may be empty) | always |
| `paymentId` | yes | one entry | 512, 518, 519, and through `heldPayment` |
| `places` | yes | a scheduled payment on no cycle is being placed | 400, 404, 405 |
| `paymentIds` | yes | several entries | 505 |
| `reschedules` | yes | scheduled claims only | never |

`relation` values: `new`, `same_payment`, `confirms_scheduled`, `user_payment_same`, `user_payment_differs`, `other_accepted`, `failed_on_or_before`, `failed_after`.

Two helpers feed returns:
- `heldPayment(cycle)` (`owner.ts:349-361`): the first standing entry on the cycle that the receipt does **not** attach to (not equal amount within 5 days) gives `{user_payment_differs, paymentId}` (358). Else any accepted email payment on the cycle gives `{other_accepted, attemptIds}` (360). Else null.
- `confirmChecks(cycle, attempt a)` (`owner.ts:373-380`): `heldPayment` excluding `a`, with `a.id` prepended to `attemptIds` (378). Else, if the cycle without `a`'s allocations is not open, `{other_accepted, [a.id]}` (379). Else null.

**Every return site** (enumerated). "Found by" is how a recorded payment was located.

| Site `owner.ts` | Condition | Recorded payment, found by | relation | owner | attemptIds | entry IDs | other |
|---|---|---|---|---|---|---|---|
| 400 | `at()`: relation `confirms_scheduled`, all the attempt's allocations reversed, several cycles | scheduled/assumed attempt; number or amount+date | `confirms_scheduled` | owner | [a] | none | `cycles`, `places`, early false |
| 404 | same, one cycle, `confirmChecks` objects | same | `user_payment_differs` / `other_accepted` | owner | [a, …held] | paymentId if entry | `places` |
| 405 | same, no objection | same | `confirms_scheduled` | existing_attempt, or owner if early | [a] | none | `places` |
| 415 | `at()`: attempt has a cycle (or home cycle), confirms, not early, `confirmChecks` objects | same | as 404 | owner | [a, …held] | paymentId if entry | |
| 417 | `at()`: otherwise | attempt; number or amount+date | `same_payment`, `confirms_scheduled`, or `other_accepted` (number matched, amount differs, 445) | existing_attempt, or owner if early | [a] | none | |
| 433 | `group()`: several numbered (447), numbered none live (450), amount tie several/withdrawn (469), ended tie (482) | attempts; number or amount+date | `other_accepted`, `failed_on_or_before`, `failed_after` | existing_attempt only if a single failed/cancelled member, else owner | all members | none | early false |
| 464 | single live amount tie, would be `same_payment`, `laterCycle` finds a later open cycle | attempt; amount+date | `other_accepted` | owner (later cycle) | [first] | none | early false |
| 484 | only a *reported* failure matches (no attempt) | none; a failure claim | `failed_*` | owner | [] | none | |
| 505 | several entries of equal amount within 5 days | entries; amount+date | `other_accepted` | owner | [] | `paymentIds` | |
| 512 | one tied entry that has failed | entry; amount+date | `failed_*` | owner | [] | paymentId | |
| 518 | one standing tied entry, `laterCycle` finds a later open cycle | entry; amount+date | `other_accepted` | owner (later cycle) | [] | paymentId | |
| 519 | one standing tied entry | entry; amount+date | `user_payment_same` | owner | [] | paymentId | |
| 532 | nothing tied, placement gives several cycles | none | `new` | owner | [] | none | `cycles` |
| 534 (base) | nothing tied, cycle holds nothing | none | `new` | owner (may be early) | [] | none | |
| 534 (held) | nothing tied, cycle holds a payment | **held by the cycle only**, never matched | `user_payment_differs` / `other_accepted` | owner | held attempts or [] | paymentId if entry | |

`null` returns: 398, 408, 436 (group with no placeable member), 484, 526.

**Outside `owner.ts`:** `decide.ts:309` sets `relation:'new'` in neutral facts when there is no single owner (so a stored `new` can mean "never evaluated"). `decide.ts:328` is `res.relation ?? 'new'`; the fallback is unreachable for resolver returns (derived). Confirmation numbers never reach entries (entries carry none). Schedule IDs are never read for receipts.

**Values returned by more than one site: what a caller can and cannot tell**
- `other_accepted` (404, 415, 417, 433, 464, 505, 518, 534):
  - **464 and 534-held have the same shape**: owner kind `owner`, `early:false`, `attemptIds` non-empty, no entry ID. A caller cannot tell "this receipt matched that payment but belongs maybe to a later cycle" from "a different payment sits on this cycle and was never compared as equal". 433 (several) is the same shape again. Observed: a receipt numbered C2 against a stored C1 payment returns `other_accepted` naming `a1` (534).
  - 417 is distinct by `existing_attempt`. 505 and 518 are distinct by entry IDs. 404 is distinct by `places`.
- `user_payment_differs` (404, 415, 534): from 404/415 `attemptIds` starts with the confirmed attempt; from 534 it is empty.
- `failed_*` (433, 484, 512): attempts named; or nothing named (reported only); or one entry.
- `confirms_scheduled` (400, 405, 417): told apart by `places` and `cycles`.

**Readers of `relation`** (enumerated):

| Reader | What it does |
|---|---|
| `decide.ts:328-338` | copies to facts; `new` on a cycle that is not open sets `uncertain` (331); `confirms_scheduled` matches the amount with that attempt's allocations removed (333, 338) |
| `rules.ts:174` | `same_payment`, or `confirms_scheduled` with evidence and match not below/above → `R9.same_payment` (auto) |
| `rules.ts:178` | `user_payment_same` → `R9.user_payment` |
| `rules.ts:182` | `failed_on_or_before` → `R9.kept_as_evidence` (ignore; no trust test) |
| `rules.ts:187-188` | untrusted (not mismatch) `same_payment`, `confirms_scheduled`, `user_payment_same`, `user_payment_differs` → `R9.unverified_evidence` |
| `rules.ts:193` | `new` → `R9.auto` |
| `rules.ts:199-201` | everything else with an owner → `R9.ask` |
| `decide.ts:845` | `confirms_scheduled` upgrades the attempt |
| `decide.ts:910-924` | picks the card: `same_payment`/`confirms_scheduled`/`user_payment_same`/`other_accepted` → `another_payment_email` with attempts; `user_payment_differs` → `receipt_differs` **passed no attempt IDs** (916), so the confirmed attempt is not on the card (derived); `failed_after` → `receipt_after_return`; `failed_on_or_before` and `new` have no case. `res.cycles` is checked first (900) |
| `facts.ts` `checkFacts` | validates the stored value's domain |

`scheduledRelation` is a separate field (`decide.ts:352`, `rules.ts:155`).

**Reach:** enumerated (return sites and readers by grep for `.relation`); shapes derived from source; several observed (M02).
**Contradictions checked:** looked for a receipt return with `link` or `candidates` owner: none.
**Coverage:** `owner.ts`, `facts.ts`, `rules.ts` whole; `decide.ts` whole; `grep -rn "\.relation\b"` over `src` excluding tests.
**Surprise:** the field that names payments is also filled when no payment was matched.

---

## M02. Receipt stage order

### Stages, in order

| # | Stage | `owner.ts` | Test and tolerance | Falls through when |
|---|---|---|---|---|
| 0 | amount | 389 | only a usable `paid` amount ties | (without it stages 2 and 4 are skipped) |
| 1 | confirmation number | 440-452 | attempts of the bill with the same number. One live (accepted or scheduled): `at()`, `other_accepted` if amount differs. Several live: group. None live: withdrawn → `other_accepted`, else `failed_*` by end dates. No amount or date test | claim has no number, or no attempt has it. Once any attempt has it, it never falls through (a group with no placeable member returns null) |
| 2 | email attempts by amount | 454-471 | live: `samePaymentAsAttempt` (`relate.ts:155-168`): equal amount, no conflicting number; accepted ±5 days; scheduled or assumed from −2 days to +5 **banking** days. Withdrawn: equal, no conflict, ±5. One live tie → `laterCycle` (`owner.ts:244-251`, only for `same_payment`) then `at()`. Otherwise group → `other_accepted`; if only withdrawn fit, failed/cancelled matches join | no live or withdrawn tie |
| 3 | failures | 474-485 | failed/cancelled attempts (equal, no conflict, ±5), plus *reported* failures (`reportedFailuresOf`, 308-314: failed/returned/cancelled claims of this interpretation, of other events of this email for the same bill, and `state.reportedFailures`). A report matches by equal number, or by equal amount (not both numbered) with failure within the receipt date's watch, or receipt 1 to 5 days after it. `failed_on_or_before` only if receipt date ≤ every end date; else `failed_after` | neither matches |
| 4 | user entries | 493-521 | **all** entries on all cycles, ended ones included: amount as the user corrected it, ±5 days. Several → ask; one ended → `failed_*`; `laterCycle`; else `user_payment_same` | no tie |
| 5 | placement | 525-534 | `assignReceipt` (544-557): one opened open cycle; several → `cycles`; else the latest paid cycle whose window holds the date up to due+5 (`receiptCycle`, 216-222); else oldest open (early); else latest opened. Then `heldPayment` | terminal |

Scheduled and assumed payments are not a separate stage: they are handled inside stages 1-2 and `at()` (391-418).

### State × stage, email attempts

Setting: payment dated 9/19 on Sep; no statements; `now` 9/26. Receipt 9/20 (`laterCycle` finds nothing) and 9/24 (finds Oct). Format: relation → rule/outcome, cycle. All cells observed unless marked. "kept" = `R9.kept_as_evidence`/ignore; "ask" = `R9.ask`; "auto" = `R9.same_payment` unless stated. "Pin" lists mutation IDs (below) or says what no test reaches.

**No confirmation number (stage 2 or 3):**

| State | Stage | 9/20 | 9/24 | Pin |
|---|---|---|---|---|
| live accepted | 2 | same_payment → auto, Sep | other_accepted → ask, **Oct** | S06 |
| scheduled | 2 | confirms_scheduled → auto, Sep | same, Sep | S07 |
| assumed | 2 | confirms_scheduled → auto, Sep | same, Sep | S07 |
| failed | 3 | failed_on_or_before → kept, Sep | failed_after → ask `receipt_after_return`, Sep | S09, S20 |
| cancelled | 3 | as failed | as failed | no test reaches a cancelled attempt at stage 3 |
| undone (withdrawn) | 2 | other_accepted → ask, Sep | same | S08 |
| 2 live / scheduled / assumed / undone (9/19, 9/21) | 2 | other_accepted → ask, Sep | same (no `laterCycle`) | S08 |
| 2 failed / cancelled | 3 | failed_on_or_before → kept | failed_after → ask | — |
| live + failed | 2 | as one live | as one live | — |
| live + undone; undone + failed | 2 | other_accepted → ask, Sep | same | S08 |

**Number C1 on claim and payment, same amount (stage 1; `laterCycle` never consulted):**

| State | 9/20 and 9/24 | Pin |
|---|---|---|
| live | same_payment → auto, Sep (both dates) | S01 |
| scheduled / assumed | confirms_scheduled → auto, Sep | scheduled reached; **assumed reached by no test** |
| failed / cancelled | kept (9/20) / ask after return (9/24) | S05; a single cancelled reached by no test |
| undone | other_accepted → ask | S04 |
| 2 live / scheduled / undone | other_accepted → ask | S03 |
| 2 failed | kept / ask after return | S05 |

**Number C1, payment $90, claim $100:** live, scheduled, assumed, undone → `other_accepted` → ask (both dates). Failed, cancelled → `failed_*` (amount not read). **The single-live-other-amount branch (445) is unpinned:** forcing it to the known relation fails no test (S02); tests reach it only with a scheduled attempt, never an accepted one.

**Number on one side or conflicting:**

| Case | 9/20 | 9/24 |
|---|---|---|
| claim C1, attempt unnumbered | as "no number" | as "no number" |
| claim C1, attempt C2 | stage 5: other_accepted → ask, Sep | new → `R9.auto`, Oct |

Attempt sources `recorded`/`manual`: not run. Only `assumed` and `scheduled` are tested by name, so they behave as accepted (derived). "Corrected by the user" does not exist for attempts (overlays are keyed by host `paymentId`): excluded.

### State × stage, user entries (entry $100 on 9/19, Sep)

`R9.user_payment` = auto with a `confirmed` overlay.

| State | Stage | 9/20 | 9/24 | Pin |
|---|---|---|---|---|
| standing (live) | 4 | user_payment_same → `R9.user_payment`, Sep | other_accepted → ask, Oct | S14; 9/24 S13 |
| confirmed overlay | 4 | as standing | as standing | — |
| failed (overlay 9/21) | 4 | failed_on_or_before → kept | failed_after → ask, Sep | S12 |
| failed through a linked attempt of $100 | **3** | kept (names the attempt) | ask after return | — |
| failed through a linked attempt of $90 | 4 | kept (names the entry) | ask after return | — |
| corrected to $90 | 5 | user_payment_differs → ask `receipt_differs` | new, Sep\|Oct → ask `two_cycles` | S15 (the differs branch) |
| $90 corrected to $100 | 4 | as standing | as standing | — |
| date corrected to 9/10, or entry simply $90 | 5 | user_payment_differs → ask | new, Oct → `R9.auto` | S15 |
| undone (absent from host read) | 5 | new → `R9.auto`, Sep | new, Sep\|Oct → ask `two_cycles` | — |
| 2 standing, or 2 failed (9/19, 9/21) | 4 | other_accepted → ask, Sep, both IDs | same | S11 |
| 2 standing (9/19, 9/18) | 4 | ask, both | ask, Oct, one ID (only one within 5 days) | S11, S13 |
| 2 failed (9/19, 9/18) | 4 | other_accepted → ask | failed_after → ask, Sep | — |
| claim C1 against an entry | 4 | as standing | as standing | — |

Entries have no scheduled or assumed state (excluded: a host payment has no lifecycle).

### Reported failures and other-cycle cases (returned $100 on 9/21 in `state.reportedFailures`)

| Stored | 9/20 | 9/24 |
|---|---|---|
| nothing | stage 3: kept | stage 3: failed_after → ask |
| standing entry | **stage 3 preempts stage 4**: kept, Sep | ask after return, **Oct** |
| live / scheduled / undone attempt | stage 2 wins, as without the report | same |
| live $90 attempt C1, claim C1 | stage 1 | stage 1 |
| report numbered C1 ($70, 9/1), claim C1 | failed_after → ask | failed_after → ask |

Live attempt on Oct: receipts 9/20 and 9/24 → `same_payment`, Oct. Entry on Sep: receipts 9/19 and 9/23 → `user_payment_same`.

### Which tests pin what

Twenty single-site mutants were run against `npx jest src/engine` (801 tests). The number is the count of failing tests; the files are under `engine/__tests__/`.

| ID | Mutation | Fail | Representative pinning tests |
|---|---|---|---|
| S01 | 1 live numbered, same amount → `other_accepted` | 6 | reviewCycle18 S-72 A, S-74 P7; decideOutcomes S-05, S-29 B; reviewCycle1 CYC-39 control; reviewCycle11 |
| **S02** | 1 live numbered, other amount → known relation | **0** | none |
| S03 | several live numbered → `same_payment` | 7 | reviewCycle18 S-72 G1, H1, H3 |
| S04 | numbered withdrawn → `failed_after` | 2 | reviewCycle18 S-72 C2, G2 |
| S05 | numbered ended: relation inverted | 13 | reviewCycle18 S-72 E, S-73 C/G; decideOutcomes S-33, S-34 |
| S06 | email `laterCycle` removed | 1 | reviewCycle18 S-72 "C1 original: fully paid O, later open N asks" |
| S07 | scheduled/assumed → `same_payment` | 16 | reviewCycle18 C18-2d; decideOwners S-18; decideOutcomes S-22; reviewCycle1, 12, 14 |
| S08 | email several/withdrawn → `same_payment` | 7 | reviewCycle18 S-72 B, D, F; S-74 P3; S-78 I |
| S09 | stage-3 relation inverted | 14 | reviewCycle18 S-73 A, B, D, E, F1-F4 |
| S10 | reported failures ignored | 11 | reviewCycle18 S-73; reviewCycle7 |
| S11 | several entries → `user_payment_same` | 4 | reviewCycle18 S-74 P4; reviewCycle16, 17 |
| S12 | ended entry inverted | 3 | reviewCycle17, 1, 2 |
| S13 | entry `laterCycle` removed | 1 | reviewCycle15 |
| S14 | standing entry → `other_accepted` | 4 | reviewCycle15; decideOutcomes S-27 A, B; reviewCycle16 |
| S15 | held differing entry → `other_accepted` | 4 | decideOutcomes S-31 A, B; reviewCycle2; matching S-61 C3 |
| S16 | held accepted email payment ignored | 7 | decideOutcomes S-29 A, S-30; reviewCycle2; matching S-61 C1, C2 |
| **S17** | `confirmChecks` not-open objection removed | **0** | none |
| **S18** | `confirmChecks` removed, attempt-cycle path (414) | **0** | none |
| **S19** | `confirmChecks` removed, places branch (403) | **0** | none |
| S20 | `<=` → `<` in `failedRelation` | 2 | reviewCycle18 S-73 B; decideOutcomes S-33 |

A test "pinning" a mutant means it fails under it; it does not mean it pins every table row on that branch. Cells marked "—" were not tied to a particular test (unresolved for that cell).

**Reach:** stages enumerated; cells observed except as marked. Date tolerances at their exact edges were not all run.
**Contradictions checked:** whether number stage consults `laterCycle` (it does not); whether reported failures can outrank a standing entry (they do).
**Coverage:** `owner.ts`, `relate.ts`; instrumented run of the engine tests recording stage, relation and state combinations; 20 mutants.
**Surprise:** removing any of the three `confirmChecks` effects fails no test.

---

## M03. Corrections (failed, returned, cancelled)

### Entry to rule

`resolveCorrection` (`owner.ts:624-709`):

1. **Pool** (625-628): the bill's non-withdrawn attempts. An *earlier sender* reading keeps only its own revision's attempts with claim date ≤ `watchEnds`.
2. **By identifier** (629-634): equal confirmation number **or** schedule ID. No amount, date or kind test. A live match beats failed/cancelled ones.
3. **Else by amount** (636-675), `claimAmount` (`relate.ts:210-224`: `paid`, else `scheduled`, else the sole usable amount), no conflicting number:
   - money that went out: `date ≤ claim ≤ endpoint`; endpoint is `correctionWatchEnd` for current-sender failed/returned with `dateMeaning:'payment'`, else `watchEndsFor` (642-645);
   - scheduled money never out: within 35 days back, and for non-returns 35 days forward (649-657);
   - a cancellation prefers scheduled (660-661);
   - entries (not for an earlier sender or when a scheduled one fits): corrected amount and date, same watch test, not paired to an attempt (664-674).

| `link` | Condition | Site |
|---|---|---|
| `one` | exactly one attempt or entry. Null (no owner) if that attempt has no cycle | 676-686 |
| `several` | more than one; owner `candidates` | 687-696 |
| (null) | none tied and earlier sender | 697 |
| `same_email` | none tied and some sibling claim is a `scheduled` with `namesScheduled` or a `received` with `namesReceived`; cycle `newPaymentCycle ?? homeCycle` | 699-705 |
| `none` | otherwise; `homeCycle` | 706-708 |
| `none` (neutral) | owner `several` or `none`: facts are filled, nothing was evaluated | `decide.ts:316` |

`decide.ts:493` also defaults `res.link ?? 'none'`.

### Inputs to `namesReceived` (`owner.ts:293-301`)

- **Which siblings:** claims of the same interpretation (`cand.claims`) and of **other events** of the email whose binding is bound to the same bill (`cand.emailClaims`, built at 93-97). Other interpretations of the *same* event are excluded.
- **Requirements:** both numbered → number equality only (no amount, no date). Else `claimAmount(correction)` equals the receipt's `paid` amount **and** `receipt date ≤ correction date ≤ watchEndsFor(key, receipt date)`, where `key = assignReceipt(receipt date) ?? homeCycle(receipt date)` (329-332).
- **Not read:** the sibling's resolution or relation, any stored payment, trust, `dateMeaning`, schedule ID. It always uses `watchEndsFor`, never `correctionWatchEnd`.
- `namesScheduled` (278-286): schedule IDs on both → equality; else numbers on both → equality; else same amount and same effective date.

### Reverse direction: how a receipt uses same-email corrections

Through `reportedFailuresOf` in stage 3 (474-485): all failed/returned/cancelled siblings, plus `state.reportedFailures`. It accepts the receipt inside the watch **or up to 5 days after** the failure (478-479). `namesReceived` requires receipt ≤ failure, so the two directions are not symmetric. `failed_on_or_before` → `R9.kept_as_evidence` (`rules.ts:180-183`).

Rules: `R6.same_email` (`rules.ts:90-93`), `R6.open.alert` (139-145, any correction on an open cycle that reached it), `R6.failed.reconcile` (113-115, failed/returned, `none`, closed), `R6.not_contradicted` (146), `R6.several` (82-89), `R9.kept_as_evidence` (180-183).

### Table: both claims of one email (observed)

Oct open unless said; return $100 dated 10/20; receipt $100; `now` 10/27.

| Tied payment | link | Receipt sibling | Correction rule | Receipt rule |
|---|---|---|---|---|
| none | none | absent | `R6.open.alert` (effect `payment_failed`, no changes) | — |
| none | same_email | 10/1, 10/10 or 10/20 | `R6.same_email` ignore | kept (**nothing is shown**) |
| none | none | 10/22 | alert | ask `receipt_after_return` |
| none | none | 9/1 | alert | ask `early_payment` (new) |
| none | none | 10/26 | alert | ask `two_cycles` (new) |
| one attempt, cycle open | one | absent | alert, with `set_attempt_status`, `reverse_allocation` | — |
| one attempt, cycle open | one | 10/1, 10/10, 10/20 | same | kept |
| one attempt, cycle open | one | 10/22 / 9/1 / 10/26 | same | ask after return / early / two_cycles |
| one attempt or entry, cycle closed | one | absent | `R6.failed.reopen` (`payment_reopened`) | — |
| one attempt or entry, closed | one | 10/1, 10/10, 10/20 | same | kept |
| one attempt or entry, closed | one | 10/22 / 9/1 / 10/26 | same | ask after return / early / two_cycles |
| two attempts (10/10, 10/11) | several | absent | `R6.several`: card `which_payment_failed`, `payment_needs_review` | — |
| two attempts | several | 10/10 | same | other_accepted → ask |
| two attempts | several | 10/1, 10/20 | same | kept |
| two attempts | several | 10/22 / 9/1 | same | ask after return / early, **on Nov** |
| two attempts | several | 10/26 | same | **`R9.auto` records a payment on Nov** |

**Numbers, no stored payment:**

| Correction / receipt | Result |
|---|---|
| both C1, receipt 10/26 of $70 | same_email (ignored) + failed_after → ask |
| C1 / C2, 10/10 | none (alert) + new → `R9.auto` |
| C1 on one side only | amount+date rule: same_email + kept |
| correction without amount or number | alert + `R9.auto` |
| both C1, correction without amount | same_email + kept |
| amounts differ ($70) | alert + `R9.auto` |

**Without a payment date** (`dateMeaning:'sent'`): the date is used the same way. Sent 10/20 with receipt 10/10 → same_email + kept. Sent 10/27 (watch ended 10/25) → alert on Nov + receipt `R9.auto`. Sent 10/20 against a stored attempt → reopen. A sent-dated receipt behaves like a payment-dated one here.

`failed` and `cancelled` follow the same pattern (a cancelled accepted payment on a closed cycle gets `R6.cancelled.accepted`). Unverified or probation: the correction takes `R5.review` (card `failure_unverified`) and the receipt is **still** kept. Binding known only at an earlier revision: `R6.no_owner`.

**On a closed cycle, $50 unmatched against a $100 entry** (observed):

| Email | Result |
|---|---|
| returned or failed alone | `R6.failed.reconcile`: card listing the entry |
| cancelled alone | `R6.not_contradicted`: nothing |
| any of the three **plus a $50 receipt** dated 10/11 | correction `same_email` (cycle **Nov**) ignored; receipt failed_on_or_before (cycle **Oct**, match above) kept. **Nothing is shown** |

**Reach:** conditions enumerated; tables observed for the listed dates, derived elsewhere.
**Disconfirming checks:** `link:'one'` and `several` do not depend on siblings; `same_email` never occurs once a payment is tied.
**Coverage:** `owner.ts`, `decide.ts:343-515`, `rules.ts`, `relate.ts`.
**Surprises:** a sibling receipt turns a reconcile card into silence; with two candidate payments a later sibling receipt is auto-recorded while the failure is still unresolved.

---

## M04. Computations of "no longer belongs after this date"

### Core functions (`relate.ts`)

- `windowOpens` (80-96): the stored `statementDate` of that cycle if any; else provisional opening (67-70: due−21 monthly, else due−round(0.7×cycleDays)), raised to the day after the latest counted payment of the previous settled cycle.
- `watchEndsFor` (114-118): no next cycle in the read → mark+35. Else `min(max(windowOpens(next), mark+14), mark+35)` (127-131).
- `watchEnds(attempt)` (109-111): `watchEndsFor` on the cycle of the allocation that last held it.
- `correctionWatchEnd` (135-146): no next → mark+35. Else the larger of the ordinary end and the same bound using the provisional opening of the next cycle, raised by this cycle's counted payments.

### Every date computation (enumerated by grep)

"Kind" = takes claim kind; "Stmt" = reads a stored statement; "Next" = needs the next cycle.

| Computation | Inputs | Kind | Stmt | Next | Callers (`owner.ts`) |
|---|---|---|---|---|---|
| `watchEndsFor` | mark, cycle key | no | next's | yes | 331 `watchedAt`, 643, 733 credit entries, `relate.ts:110` |
| `watchEnds` | attempt | no | next's | yes | 627 earlier sender, 717 credit attempts |
| `correctionWatchEnd` | mark, key, counted payments | chosen only for failed/returned, payment-dated, current sender (642-643) | next's | yes | 644 |
| `watchedAt` (329-332) | key derived from the **paid date**, not from where the payment is held | no | yes | yes | 300 `namesReceived`, 478 reported failures |
| never-out window | claim date −35, +35 | returned: no forward | no | no | 638, 655 |
| reported failure after | failure+5 | no | no | no | 479 |
| `samePaymentAsAttempt` | attempt date: ±5, or −2 to +5 banking days; calendar closures | no | no | no | 458 |
| receipt/notice/entry/held "near" | ±5 days | no | no | no | 455, 356, 499, 563 |
| combined-view pairing | ±5 (`combine.ts:226`) | no | no | no | |
| `receiptCycle` | window to **due+5** | no | yes | no | via `assignReceipt` |
| `assignReceipt`, `homeCycle`, `newPaymentCycle` | window openings | no | yes | no | 397, 407, 428, 483, 525, 608, 702, 706, 746 |
| `laterCycle` | `assignReceipt`, later due date, open | no | yes | no | 463, 517 |
| balance as of | `decide.ts:438-468` statement/assertion dates; 507 sent-dated return after it; 537 payments after statement date; 1067 earlier-cycle due < statement date | | yes | no | |
| balance add-back | `combine.ts:150-160` paid ≤ as-of < failed | | yes | | |
| statement and past-due owner | first due ≥ date (`owner.ts:185-187`); latest due < date (205-207); `decide.ts:569` | claim date | no | yes | |
| displacement | due < today or outside window (`displace.ts:60`) | | | | |
| reported failures "within 35 days" | comment `types.ts:61-66` only; the supplier is not in this repository | | | | |

### Orderings between dates

- **Invariant:** `correctionWatchEnd ≥ watchEndsFor` (it returns the maximum of the ordinary end and another; both are mark+35 without a next cycle). Both lie in [mark+14, mark+35] or equal mark+35.
- The accepted same-payment end (mark+5) is below every watch end.
- **No invariant** between the scheduled same-payment end (+5 banking days) and a watch end. Counterexample input: a calendar closing every day 9/21 to 10/31 makes the 5th banking day after 9/19 fall on 11/06 (observed), past mark+35 (10/24). With no closures it is 9/25.
- **No invariant** involving due+5 (independent of the mark), or between `watchedAt` (keyed by date) and the end for the cycle that holds the payment: with Sep open and a 9/24 mark, the Sep key gives 10/8 and the Oct key 10/12 (observed).

### The requested examples (observed)

| Mark | `watchEndsFor` | `correctionWatchEnd` | Other ends |
|---|---|---|---|
| 9/24 on Oct, Nov statement 10/12 (same with or without the mark counted on Oct) | **10/12** | **10/25** | same-payment/reported +5 = 9/29; receipt placement on paid Oct = due+5 = 10/20 |
| 9/19 on Sep, with or without that Nov statement | 10/3 | 10/3 | +5 = 9/24; due+5 = 9/20 |
| 10/10 on Oct, no Nov statement | 10/25 | 10/25 | +5 = 10/15 |
| 10/10 on Oct, Nov statement 10/20 | **10/24** | **10/25** | |
| no Nov cycle in the read: 9/24; 10/10 | 10/29; 11/14 | same | |

Effect seen: a **stored** attempt or entry dated 9/24 on Oct is tied by a return dated 10/25 (`link one`, `R6.failed.reopen`), while a **sibling receipt** dated 9/24 is not named by that return (its end is 10/12). A cancelled claim, or a sent-dated return, dated 10/20 against the stored 9/24 attempt is not tied (ordinary end 10/12), while a payment-dated return or failure is.

**Reach:** enumerated (grep for every date helper and `addDays`); values observed; invariants derived.
**Coverage:** `relate.ts`, `owner.ts`, `decide.ts`, `combine.ts`, `displace.ts`, `core/civilDate.ts` and `core/bankingCalendar.ts` (parts).

---

## M05. Structures holding evidence

### Shapes

- **Event** (`types.ts:44-50`): `eventIndex`, `interpretations[{binding{bindingId,revision}, claims}]`.
- **Claim as the engine reads it** (`types.ts:39-42`): `kind, amounts, effectiveDate, dateMeaning, identifiers, confirmationNumber?, scheduleId?, plainTextAgrees`. The stored record (`records/records.ts:100-117`) adds `id, observationId, eventIndex, eventKey, interpretation, attemptId?`; it has **no relation or link field**.
- **Candidate** (`owner.ts:19-30`), constructed only at `owner.ts:98`:

| Field | Derived at |
|---|---|
| `view` | the exact binding revision in state, else the current one (85-86); must be active or broken (87) |
| `revision` | the interpretation's |
| `claims` | the interpretation's claims, unfiltered |
| `emailClaims` | claims of **other events'** interpretations bound to the same bill (93-97) |
| `earlier` | interpretation revision older than the view, or view not current (92) |
| `bill` | `state.host` by `view.billId` (90) |
| `sentAt?` | the observation's |

Candidates are dropped if the account suffix read from **all claims of all interpretations** rules them out (80-81, 89), and sorted by bill, binding, revision (100).

**Shape validation:** TypeScript types only for `Candidate` (no runtime check). Events: `refuseMalformed` (`decide.ts:130-165`: no repeated claim kind within an interpretation, no repeated `eventIndex`), called in `decide` (169) and `replay.ts:34`. Order is normalised by `canonical.ts:56-74`. `decodeDecisionInputs` (`replay.ts:79-88`) checks that `interpretations` is an array, not its contents.

### Readers of claims (enumerated by grep)

| Site | Scope seen | Purpose |
|---|---|---|
| `owner.ts:80` | event (all interpretations) | account suffix |
| `owner.ts:157, 162` | interpretation | **the single owner**: primary (lowest rank) claim only; a null statement falls back to past_due |
| `owner.ts:311` | interpretation + other events | reported failures |
| `owner.ts:699` | interpretation + other events | same-email test |
| `decide.ts:86` | chosen interpretation | one unit per claim |
| `decide.ts:90` | event | the one unit's kind when several/none |
| `decide.ts:264` | all candidates | `plainTextAgrees` when several |
| `decide.ts:272, 307` | event | facts when none |
| `decide.ts:349` | interpretation + other events + stored reports | is a scheduled payment still current |
| `decide.ts:571` | interpretation | which claim is primary (by object identity) |
| `decide.ts:775` | each candidate | the claim shown on a several card |
| `canonical.ts:71`, `decide.ts:138` | each interpretation | ordering, refusal |

Sites that copy interpretations: `decide.ts:1127-1156` (`contextOf` stores the event's interpretations and other events filtered to the focal bills' bindings).

### How the result varies

`resolveEvent` (`owner.ts:132-142`) resolves each candidate's primary claim: one non-null → single; several → `several`; none → `none`. `unitsOf` (`decide.ts:82-94`): single → one unit per claim (one `:owner` unit if several cycles); otherwise **one** `N:owner` unit, kind chosen by `SEVERAL_PRECEDENCE` (`owner.ts:70-72`: failed, returned, cancelled, past_due, received, scheduled, statement, credit), no claim.

Observed (return 10/20 + receipt 10/10, nothing stored):

| Layout | Result |
|---|---|
| one interpretation [returned, received] | same_email ignore + kept |
| two events | identical |
| two events, two bindings of one bill | identical |
| **two interpretations of one event** (same binding, or two bindings of one bill) | owner `several` → one `R6.several` card `which_payment_failed`; the receipt is never decided |
| [R,C] duplicated in two interpretations | same as above |
| receipt in two events | first `R9.auto`, second `same_payment` attaches |
| return in two events, stored attempt | reopen, then `R6.already_ended` (attaches evidence) |
| variable bill (range $90-110 is the whole bill, statementSeen false), statement 10/12 + receipt 10/13, **one interpretation** | match `in_range_on` → `R9.auto` |
| same, **two events** | match `no_basis` → `R9.ask` |

The last pair differs because the second claim of a single owner's event reuses the `cand.view` captured before the statement set `statementSeen` (M06), while a later event builds a fresh one.

**Reach:** enumerated; layouts observed. **Coverage:** `owner.ts`, `decide.ts`, `canonical.ts`, `replay.ts`, `types.ts`, `records/records.ts`; `grep -rnE "\.claims\b|emailClaims"`.

---

## M06. Phases of deciding one event

"S0" = the input state; "Sk" = the state after the changes of the proposals made so far.

| Phase | `decide.ts` | State read | Computes, and keeps? |
|---|---|---|---|
| refuse, canonicalise, env | 169-175 | S0 | kept for the call: canonical events, `env` (calendar, now, verdict), `sentAt` |
| provisional owners and units | 176-178 | S0 | resolutions **discarded**; only the unit order, event sequence and `p.kind` are kept |
| first visit of an event | 189-195 | Sk | `resolveEvent` → candidates, owner, primary claim's resolution; units; **cached** with `selectionState = Sk` |
| choose units for this turn | 197-199 | cache | undecided units of `p.kind`, or all if the kind is absent |
| `refineUnit` | 563-576 | current | a non-primary, non-past_due claim is **re-resolved now** (573) with the cached `cand`; primary and past_due keep the cached resolution (571) |
| facts, rule, proposal | 579-604 | current | the proposal |
| apply | 182-188 | current | `applyChanges` makes the next Sk |
| remaining units | 201-205 | current, cached selection | units gained on actual resolution run last (derived; not run) |

**Order of claims** (`compareUnits`, 101-111; `claimOrder.ts:3-5`): kind rank (statement 0, past_due 1, failed and returned 2, cancelled 3, received 4, scheduled 5, credit 6), then event index, then claim date, kind, canonical JSON. So across events all statements precede all returns, which precede all receipts. Supply order does not matter.

**Values computed earlier and read later**

| Value | State version | Read by |
|---|---|---|
| unit order, `p.kind` | S0 | the main loop |
| `cand.view` (incl. `statementSeen`), `bill`, `claims`, `emailClaims`, `earlier` | Sk at first visit | every later unit of the event, its re-resolution, facts and changes |
| primary and past_due resolution (`occurrence`, `owner`, `early`, `cycles`, ids) | Sk at first visit | those units; `decide.ts:569` statement check |
| several/none owner lists | Sk at first visit | the owner unit's facts and card |
| `selectionState` | Sk at first visit | stored in `context`, used by replay |
| `emailClaims` content | the input | never changes with decisions |

`state.reportedFailures` is carried through unchanged: `applyChanges` never adds a failure from this email (derived).

**State changes a later claim can observe** (`state.ts:86-228`)

| Claim | Changes | Effect on later relation tests and M04 dates |
|---|---|---|
| statement | `apply_statement` (144), balance assertion (154), closure (159), `update_binding` statementSeen (221), earlier-cycle settlement | `windowOpens` becomes the statement date, moving the previous cycle's watch end, `homeCycle`, `assignReceipt`; closure makes a cycle not open |
| past_due | balance assertion, `clear_closure`, `end_hold` | can reopen a cycle |
| failed / returned / cancelled, `link one` | `set_attempt_status` (116), `reverse_allocation` (130), `put_overlay` failed (202), unclose | the payment becomes "ended"; the cycle unsettles, which can move the next window back |
| correction, `none` / `several` / `same_email` | at most `end_hold` | nothing the next claim reads |
| received | auto: create attempt, allocate, settle; same_payment: attach/upgrade; user: confirmed overlay; ask: none | a counted payment raises the next window to paid+1 |
| scheduled | attempt create/reschedule/allocate; `set_hold` records nothing (172-174) | a scheduled attempt becomes matchable |
| credit | none | |

**Reach:** enumerated; re-resolution and the statementSeen staleness observed; "gained units" derived.
**Coverage:** `decide.ts` whole, `state.ts` change cases, `claimOrder.ts`.

---

## M07. Reproduction: receipt 9/24 and return 10/25, no numbers

**Script inputs.** Common fixture. Sep due 9/15 settled by a stored payment dated 9/19 (run once as an email attempt `a1`, once as the user's entry `p1`). Oct open. Nov with a stored cycle record `statementDate 2026-10-12`. Receipt dated 9/24; returned dated 10/25. Arrival (`now`) 2026-10-26T15:00Z, no `sentAt`. "Separate events" were run both as two events in one call (both index orders) and as two emails in both arrival orders (also with the return supplied as `reportedFailures` to the second).

Shorthand: **A** = return: `link none`, no tied payment, cycle **Nov**, `R6.open.alert`/alert, no changes, effect `payment_failed` (Nov), no card. Cards are the only questions.

### Base case

| Run | Return | Receipt | Questions and alerts |
|---|---|---|---|
| (a) return alone | A | — | alert Nov |
| (b) receipt alone | — | `other_accepted`, link —, tied a1/p1, match equal, cycle **Oct** (`laterCycle`), `R9.ask`/ask, no changes | card `another_payment_email` (same_payment, separate_payment), occurrences Sep\|Oct, $100 on 9/24 |
| (c) both, either list order; (d) both events, either order; two emails either order | A | as (b) | both |

Identical for attempt and entry. Final owed: Sep 0 (counted: $100 on 9/19), Oct 10000, Nov 10000. Nothing new is recorded.

**Why.** The return misses a1/p1: 36 days, beyond mark+35 (`owner.ts:642-645`). It misses the sibling receipt: the receipt's watch ends 10/12, the Nov window (`owner.ts:300, 329-331`). So `none`, and `homeCycle(10/25)` is Nov. The receipt ties the Sep payment by ±5 days, then `laterCycle` moves it to Oct (`owner.ts:462-464, 517-518`).

### One change at a time, runs (a), (b), (c)

Owed is Sep / Oct / Nov in cents. In (c) both list orders were identical.

| Variant | (a) return | (b) receipt | (c) both | Owed after (c) |
|---|---|---|---|---|
| payment on Oct, Sep open | A | attempt: `same_payment`, Oct, `R9.same_payment` auto, `attach_evidence`, `payment_confirmed`. Entry: `user_payment_same`, `R9.user_payment` auto, confirmed overlay | A + receipt | 10000 / 0 / 10000 |
| same, Sep closed "skipped" | A | same | same | 0 / 0 / 10000 |
| two matching on Sep (9/19, 9/22) | A | `other_accepted`, Sep, both IDs, ask | A + ask | 0 / 10000 / 10000 |
| two matching, Sep 9/19 and Oct 9/22 | **`link one`** → a2/p2, `R6.failed.reopen`, Oct, `payment_reopened` | `other_accepted`, Sep, both IDs, ask (Sep\|Oct) | reopen, then attempts: ask `other_accepted` cycle **Oct** naming a1 only; entries: ask cycle **Sep** naming p1 and p2 (a failed entry stays tied) | 0 / 10000 / 10000 |
| payment undone | A | attempt: `other_accepted`, Sep, a1, ask. Entry (absent): `new`, cycles Sep\|Oct, ask `two_cycles` | A + same ask | 10000 / 10000 / 10000 |
| scheduled attempt | A | `confirms_scheduled`, Sep, `R9.same_payment` auto + upgrade, `payment_confirmed` | A + auto | 0 / 10000 / 10000 (return alone: 10000 / 10000 / 10000) |
| assumed attempt | A | as scheduled | A + auto | 0 / 10000 / 10000 |
| receipt numbered C1; live attempt a9 numbered C1 of $90 **replacing** the $100 | A | `other_accepted`, Sep, a9, ask | A + ask | 1000 / 10000 / 10000 |
| same, a9 **extra** beside the $100 | A | `other_accepted`, Sep, a9, ask | A + ask | 0 / 10000 / 10000 |

Entries cannot be scheduled, assumed or numbered; in the last two rows the numbered payment is an attempt in both forms.

### Settings

Changing autoLevel to `ask`, `lastPaid` to null, `now` to 10/25 or 11/05, or giving the Nov statement an expected amount changed **nothing** (base case, all runs).

**The stored Nov statement does change it.** Without it the Nov window is 10/25, the receipt's watch end is 10/25, and the sibling receipt is named:

| Run without Nov statement | Attempt | Entry |
|---|---|---|
| (c), (d) one call | return `same_email` (Oct) `R6.same_email` ignore; receipt `other_accepted` → ask (stage 2 precedes stage 3) | return ignored; receipt `failed_on_or_before` → kept (stage 3 precedes stage 4): **nothing is shown** |
| two emails | as base | as base without `reportedFailures`; with them the receipt alone is `failed_on_or_before` → kept |

**Reach:** observed. **Coverage:** probe `m07.test.ts` and its setting variants. The variants other than the base were not run as (d).

---

## M08. Reproduction: statement 10/20, return 10/25, receipt 10/10

**Script inputs.** Common fixture; Oct and Nov open, nothing stored, no Nov statement on record, no Sep cycle in the read. Statement $100 dated 10/20; returned $100 dated 10/25; receipt $100 dated 10/10; no numbers. `now` 10/29. "Auto met" = autoLevel `auto`; "not met" = autoLevel `ask`. S = statement, R = return, C = receipt. Separate events were run (b1) in one call, (b2) as three emails, (b3) as three emails with an untied earlier return supplied in `reportedFailures` (the engine does not produce this itself).

### Within one call: (a), (b1), (d in one email)

All 6 list orders of one interpretation, all 6 event orders, and S / RC, RC / S, S / CR give the same result. **Decision order: S, R, C** (kind rank).

| Statement | S | R | C, auto met | C, not met | Oct owed |
|---|---|---|---|---|---|
| 10/20 | `R7.statement`, applies to Nov | `link none`, Nov, `R6.open.alert`, `payment_failed` | `new`, equal, Oct, **`R9.auto`** records $100 (card `payment_row`, `payment_confirmed`) | `R9.ask`, card `ask` (record, reject) | auto **0**; ask 10000 |
| 10/27 | applies to Nov | `same_email`, Oct, `R6.same_email` ignore | `failed_on_or_before`, kept | same | 10000; nothing shown for R or C |

### Three emails, (b2) and (b3)

"rf" = result with `reportedFailures` where it differs. R outcomes: *alert N* = `link none`, alert on that cycle; *reopen* = `link one` to the receipt just recorded, `R6.failed.reopen` on Oct.

| Arrival | 10/20, auto | 10/20, ask | 10/27, auto | 10/27, ask |
|---|---|---|---|---|
| S;R;C | alert Nov, auto → **0** | alert Nov, ask → 10000 | alert Oct, auto → **0**; rf: kept → 10000 | alert Oct, ask → 10000; rf: kept |
| S;C;R | auto, **reopen** → 10000 | ask, alert Nov → 10000 | auto, reopen → 10000 | ask, alert Oct → 10000 |
| R;S;C | alert Nov, auto → **0** | alert, ask → 10000 | alert Nov, auto → **0**; rf: kept → 10000 | alert, ask; rf: kept |
| R;C;S | alert Nov, auto → **0**; rf: **kept → 10000** | alert, ask; rf: kept | alert Nov, auto → **0**; rf: kept → 10000 | alert, ask; rf: kept |
| C;S;R | auto, reopen → 10000 | ask, alert Nov | auto, reopen → 10000 | ask, alert Oct |
| C;R;S | auto, reopen → 10000 | ask, alert Nov | auto, reopen → 10000 | ask, alert Nov |

### (c) Return + receipt, and (d) across two emails (statement 10/20)

| Case | Result (auto met) | Oct owed |
|---|---|---|
| (c) statement already stored, RC or CR | alert Nov; `R9.auto` | 0 (ask: 10000) |
| (c) no statement, RC or CR, both settings | R `same_email` ignore; C kept. Nothing shown | 10000 |
| (d) S ; RC or S ; CR (two emails) | statement; alert Nov; auto | 0 (ask: 10000) |
| (d) RC ; S (two emails), both settings | `same_email` + kept, then statement | 10000 |

### End dates in force (Oct mark 10/10) and where runs diverge

| Statement applied? | Nov window | `watchEndsFor` | `correctionWatchEnd` |
|---|---|---|---|
| no | 10/25 | 10/25 | 10/25 |
| 10/20 | 10/20 | 10/24 | 10/25 |
| 10/27 | 10/27 | 10/27 | 10/27 |

1. Whether the statement is applied before R or C resolves changes `watchedAt` (`owner.ts:300, 329-331, 478`): return 10/25 is inside 10/25 but outside 10/24.
2. It changes `homeCycle`/open cycles for 10/25 (`owner.ts:702, 706`): Nov if its window has opened, else Oct.
3. A **stored** receipt is tested with `correctionWatchEnd` (`owner.ts:642-645`), 10/25 inclusive, while a **sibling** receipt is tested with `watchEndsFor`, 10/24. So with statement 10/20, one email leaves the payment recorded (Oct 0) but C then R in separate emails reopens it (Oct 10000).
4. Within one call the statement is always first, so grouping and list order do not matter. Across emails arrival order does.

### Settings the output depends on

Checked on seven selected runs with statement 10/20 (not on every row):
- **Same:** `now` 10/27 or 11/20; a Sep user payment on 9/15 in the read; `lastPaid` null; `cardTarget statement_balance`; `statementSeen` true (only drops the `update_binding` change).
- **Different:** `probation` → the return gets `R5.review` (card `failure_unverified`, `payment_needs_review`) instead of alert or ignore, so no reopen. Demoted cycles → the receipt asks. A variable bill (range) → receipt match `in_range_off`, `R9.ask`.

**Reach:** observed. **Coverage:** probe `m08.test.ts`.

---

## M09. From rule to final consumer

### Where paths end in this repository

`decide` → `DecisionProposal{changes, effects, cards, inputs}`. Outside the engine **nothing imports `decide`, `replay` or a proposal**. `applyChanges` (`state.ts`) changes engine state in memory; `combine.ts:97-` gives the amount owed; `engine/index.ts` exports `combineCycle`. There are record schemas (`records/records.ts`: `Decision` 134-152, `Card` 153-158, `MonitoringEvent` 203, `ReadLogEntry` 207) and a store that classifies record changes (`store/effects.ts:47, 74`), but no code maps a proposal to records. `app/types.ts:183-194` only **declares** `reevaluate`, `act`, `reminderPlans`, `attention`, `monitoringEvents`, `readLog`. So a host would continue at: card answers, reminders, history entries, notifications. None of these is built (enumerated by grep; reminders: `set_hold` records nothing, `state.ts:172-174`).

### Single claims

| Rule | Changes | Alert (effect) | Question (card, options) |
|---|---|---|---|
| `R9.same_payment` | `attach_evidence`(+upgrade, allocate, settle, end_hold) (`decide.ts:840-862`) | `payment_confirmed` silent | none |
| `R9.user_payment` | confirmed overlay | `payment_confirmed` | none |
| `R9.auto` | create attempt, allocate, settle, end_hold | `payment_confirmed` | `payment_row` (undo, remove) |
| `R9.ask` | none | none | by case (`decide.ts:887-951`): `two_cycles` (pick, reject); `another_payment_email` (same_payment, separate_payment); `receipt_differs` (update_entry, separate_payment, reject); `receipt_after_return` (record, reject); `early_payment` (record, reject); `partial`/`card_below_balance`; `ask` |
| `R9.kept_as_evidence`, `R9.unverified_evidence`, `R9.no_owner` | **none** (no `attach_evidence`, `decide.ts:697-700`) | none | none |
| `R6.same_email`, `R6.no_owner`, `R6.not_contradicted` | none | none | none |
| `R6.already_ended` | `attach_evidence` if verified | none | none |
| `R6.several`, `R6.failed.reconcile`, `R6.date_unknown` | none | `payment_needs_review` | `which_payment_failed` (didnt_go_through, reject) |
| `R6.failed.reopen`, `R6.cancelled.reopen/accepted` | status, reverse, overlay, unclose, end_hold | `payment_reopened` high | **none** |
| `R6.failed.correct`, `R6.cancelled.correct` | same without unclose | `payment_corrected` | none |
| `R6.open.alert` | linked changes if `one`; end_hold | `payment_failed` high | **none** |
| `R5.review` | none | `payment_needs_review` | `failure_unverified` (didnt_go_through, did_pay) |

Amount owed changes only through the changes column. History: only the effects. Reminder: only `end_hold`.

### Pairs from one email (observed unless marked)

| Correction + receipt | Everything shown |
|---|---|
| `R6.same_email` + kept | **nothing** (no change, effect or card) |
| `R6.same_email` + ask after return | the card only |
| `R6.open.alert` + kept | `payment_failed` (and reversal if tied) |
| `R6.open.alert` + ask | `payment_failed` + card |
| `R6.open.alert` + auto | `payment_failed` + `payment_row`, `payment_confirmed` |
| reopen + kept | `payment_reopened` + reversal |
| reopen + ask | `payment_reopened` + card |
| `R6.several` + ask / kept | `which_payment_failed`, needs_review (+ receipt card, or nothing) |
| `R6.several` + auto | the same + `payment_row` on Nov |
| `R5.review` + kept | `failure_unverified`, needs_review |
| `R6.not_contradicted` + kept (derived; the one observed cancelled+receipt case took `same_email`) | nothing |
| earlier sender: `R6.no_owner` + `R4.earlier_sender`; trash/copy/set aside: `R1.*` both; spam untrusted: `R2.spam` both (derived) | nothing |

A `receipt_after_return` card has an empty attempts list when the failure is only reported, or is an entry.

### What is stored, and replay

The `Decision` schema has `ruleId, outcome, result, reasons, owner, candidates, inputs, contentDigest…` and **no relation, link or sibling field**. Those live inside `inputs`: `facts.relation` / `facts.link` (neutral `new`/`none` when not evaluated), and `context.interpretations` plus `context.otherEvents` (filtered to the focal bills' bindings), `state`, `selectionState`, `calendar`, `now` (`decide.ts:1127-1156`). The verdict is on `Observation` (`records.ts:95-99`).

Replay (`replay.ts:27-60`): checks version 2, refuses malformed input, canonicalises, **recomputes** `resolveEvent` against `selectionState ?? state`, rebuilds units, requires exactly one match on `eventKey` and claim kind (57), then `decideUnit` against `state`. Stored facts are **not read back** (only shape-checked in `decodeDecisionInputs`, 79-88). `state.reportedFailures` is kept inside the stored state.

**In-memory-only values:** the provisional order and the per-event cache are not stored; replay rebuilds the cached resolution from `selectionState`, so none was seen to affect the replayed result (all probe runs replayed equal). Re-evaluation against *new* state (`reevaluate`) is declared only, so what it would read is unresolved.

**Tests of replay:** `fixturesA.ts:303-318` (`expectReplays`, after every `run()`); `reviewCycle18.test.ts:476` (C18-3a), 570 (C18-3h), 604 (C18-3j); also `reviewCycle1.test.ts:172`, `reviewCycle4.test.ts:93`, `reviewCycle5.test.ts:79`. The silent pair is asserted by `reviewCycle18.test.ts:1736-1765`.

**Reach:** enumerated for engine paths; host paths excluded (absent).
**Coverage:** `decide.ts`, `replay.ts`, `state.ts`, `records/records.ts`, `app/types.ts`, `ports/*.ts`, `engine/index.ts`, `store/effects.ts` (parts), `store/kernel.ts` (parts); grep for importers of the engine.

---

## M10. Every site deciding "is this claim about a payment on record?"

| Site | Test | Representation |
|---|---|---|
| receipt stages (`owner.ts:440-534`) | M02 | `relation` + ids |
| scheduled (`owner.ts:559-615`) | named (schedule ID **or** number); ended named with no live → same_payment; else equal amount and (scheduled: exact date; accepted: ±5); else entry ±5 **without** an ended check (597-606); a changed named schedule → `reschedules` | `scheduledRelation` |
| correction (624-709) | M03 | `link` |
| credit (712-749) | accepted attempts by number, else amount within watch; entries within watch; else home cycle | ids filled only when tied |
| `namesScheduled`, `namesReceived` (278-301) | M03 | boolean |
| `reportedFailuresOf` + filter (308, 474-481) | M02 | dates only, never an ID |
| `samePaymentAsAttempt` (`relate.ts:155-168`) | M02 | boolean |
| `entryEnded` (335-340) | failed overlay, or linked attempt not accepted | date/null |
| `heldPayment`, `confirmChecks` (349-380) | "not attachable to the cycle" | `relation` + ids |
| `receiptCycle`, `holdsPayment` (216-236) | cycle holds any payment | cycle |
| `laterCycle` (244-251) | tied but a later cycle could own | relation `other_accepted` |
| combined-view pairing (`combine.ts:100-103, 189-233`; `decide.ts:381-385`) | `linkedTo`, else accepted non-manual email payment with equal amount ±5 and an entry with **no** amount/date/failed overlay, not excluded by a manual payment's `notLinkableTo`; **no number check** | one counted payment |
| `matchesPayment` (`decide.ts:288`) | any id on the resolution | rules `R4.credit.*` |
| scheduled `current` (`decide.ts:346-349`) | a correction names it | boolean |
| reconcile card ids (`decide.ts:718-725`, `acceptedOn` 757, `entriesOn` 762) | when nothing is tied, offers what the cycle **holds** | card attempts/payments |
| `attach_evidence` (`state.ts:106`, `decide.ts:699, 847`) | fills a missing confirmation number | record |
| rules | `R4.credit`, `R6.same_email`, `R6.already_ended`, `R8.same_payment`, `R9.*` | outcome |

### Do they agree on every accepted input? No (observed)

Stored payment on Oct dated 10/10, $100, unless stated.

| # | Input | Site 1 | Site 2 |
|---|---|---|---|
| A | claim dated 10/17 | receipt: `other_accepted` (not tied, held) | return: `link one`, reopens |
| B | schedule ID S1, $90, dated 10/25, stored scheduled S1 | receipt: ignores the ID, `new`, two_cycles | return: ties (`one`) |
| C | claim number C2, stored C1 | receipt: `other_accepted` naming a1 | return: `none` → `R6.failed.reconcile`, card still offers a1 |
| D | entry 10/10 marked failed 10/12; claim 10/14 | scheduled notice: `same_payment`, ignored | receipt: `failed_after`, asks. (Against a failed **attempt**, the same notice creates a new pending payment) |
| E | user corrects entry date to 10/9, attempt 10/10 also stored | relation tests use the corrected date | pairing refuses a corrected entry, so both count; return: `several`. Uncorrected: `link one` |
| F | credit | accepted attempt: `refund_matches` ask | scheduled attempt: ignored |
| G | dated 10/11, stored scheduled 10/10 | scheduled notice: **new** second pending | receipt: `confirms_scheduled`, auto |
| H | return 10/25 with a receipt 9/24 (M07) | sibling: not named (end 10/12) | stored: tied (end 10/25) |

### Is "a cycle holding a different payment" distinguished from "matched"?

- **Entries, receipts:** yes, by `user_payment_differs`.
- **Email payments, receipts:** no. `other_accepted` with ids covers both (M01). A $70 stored payment and a $100 receipt give `other_accepted` naming it (observed, open and earlier-dated cases).
- **Corrections:** partly. `link:'none'` marks "not matched", but the reconcile card then lists the cycle's holdings (observed with a $50 return against a $100 entry, and against a $100 attempt) under the same card kind and reason as a tied `several`; only `several` adds `options` (`decide.ts:637-638`).
- **Credits:** yes; ids are filled only when tied.

**Reach:** enumerated from `owner.ts`, `decide.ts`, `rules.ts`, `combine.ts`, `relate.ts`, `state.ts`; disagreements observed (`m10.test.ts`). The list of disagreements is not exhaustive: not every pair of sites was crossed.

---

## Cross-mission discoveries

1. The same return and the same receipt date can be tied when the payment is stored and not tied when it is a sibling claim, because one path uses `correctionWatchEnd` and the other `watchEndsFor` (M04, M07, M08).
2. An email holding both a correction and a receipt with nothing stored can end with no change, alert or card, including on a cycle where the correction alone would have raised a card (M03, M09).
3. "Kept as evidence" (`R9.kept_as_evidence`) writes no `attach_evidence` change (M09).
4. `state.reportedFailures` changes outcomes (M02, M07, M08), but nothing here produces it; the only statement of its supplier is the comment at `types.ts:61-66`.
5. Across separate emails, the three claims of M08 end with Oct paid or unpaid according to arrival order.
6. Interpretations of one event are not siblings for the same-email tests; two interpretations collapse to one owner question (M05).

## Partial or cold missions

None cold. Limits inside answered missions:
- M02: not every cell is tied to a named test; exact date edges not all run; attempt sources `recorded`/`manual` derived.
- M06: "gained units run last" derived, never produced.
- M08: setting sensitivity checked on seven selected runs.
- M09: nothing past the proposal exists to trace; `reevaluate` behavior unresolved.

## What was read and not read

Read whole: `engine/{owner,decide,relate,rules,types,state,facts,combine,allocation,canonical,replay,displace,claimOrder,index}.ts`, `app/types.ts`, `records/records.ts`, `ports/{host,feat002}.ts`. In part: `core/{bankingCalendar,civilDate}.ts`, `store/{effects,kernel}.ts`, `engine/__tests__` (fixtures, parts of reviewCycle18, names and greps of others), `context/CONTRACTS.md` (grep only), `package.json`, `jest.config.js`. Not read: `/home/claude/ep-ref` design references, the BillTap repository, Git history, and any content under `items/` other than this dispatch's `DISPATCH.md` and `in/`. A directory listing of `items/FEAT-001-S3/fix-C18/` and its `dispatch/` folder showed file **names** at the start; none of those files was opened.

Probe scripts and raw outputs (disposable): `/tmp/r197/app/src/probe/`, `/tmp/r197/out/`, `/tmp/r197/mutate.py`.
