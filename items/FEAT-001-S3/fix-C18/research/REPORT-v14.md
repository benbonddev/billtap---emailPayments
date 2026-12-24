# Returns, receipts and payment identity when several claims are decided together — research report (MISSIONS v14)

## 0. How to read this

**Revision read:** `/home/claude/ep-cur` at `f982b898c2077fac6a09f3163da507efb5014435` (detached, clean, never modified). Base comparison: `/home/claude/ep-src` at `baa5d7c`, used in M14 only.
**Skill:** the dispatch names `plan2-research-fix/SKILL.md`, which does not exist. I followed `plan2-research-questions-fix/SKILL.md`.
**Paths** are relative to `src/engine/` unless stated.

**Built and available.** The behavior below is *built* (engine code). None of it is *available*: nothing outside `src/engine` imports the engine (searched `app`, `core`, `ports`, `records`, `store`, `testing`), and `context/CONTRACTS.md:3-7` says the same. There is no tap/`act`, undo, reprocessing, ingest or re-evaluation code.

**Two things in the runs are my models, not engine code.** They are marked *(model)*.
- *reportedFailures*: between separate emails I appended to `state.reportedFailures` by the rule written at `types.ts:61-69`. The future caller must supply this list.
- *confirm*: "the user confirms" = one accepted payment of the card's amount on the card's first cycle.

All figures from runs are **observed**, never expected. A copy of the current tree passed `npm run typecheck` and `npx jest` (35 suites, 1313 tests) once my harness files were removed.

**Run fixture** (`evidence/lib.ts`): one bill, monthly, fixed. Binding `bnd-A1`: `statementSeen`, `autoLevel` `auto` or `ask`. Last payment 10000 on Sep 4. Oct due 10-15, Nov due 11-15. Oct statement dated 09-12, Nov statement dated 10-12. Verified, accepted signer, inbox. "Now" is 2026-10-26. Dates below are 2026. 10000 = $100.
**Notation:** `a`, `b` = receipts; `r` = return; `f` = another failure. "One email" = one `decide` call, each claim its own event unless "folded" (failure and receipt in one interpretation). "Separate" = one call per claim, state carried forward. "Silent" = no change, no card, no effect.

**Vocabulary for "End":**
| Name here | Code | 
|---|---|
| ordinary end | `watchEndsFor` / `watchEnds` (`relate.ts:109-118`) |
| correction end | `correctionWatchEnd` (`relate.ts:136-142`) |
| which of the two | `correctionEndFor(claim, later)` (`relate.ts:149-152`) |
| ±5 tests | `samePaymentAsAttempt`, `near`, `withinDays` |

---

## 1. Findings that cross missions (read first)

Each is observed unless marked. Details and citations are in the mission sections.

1. **A receipt and a return of one email can leave nothing shown.** One email, receipt Sep 24 + return Oct 25: the return is `R6.same_email`, the receipt `R9.kept_as_evidence`. No change, card or effect; Oct still owes 10000.
2. **The bill can read paid while the same email reports the return.** One email, receipts Sep 19 and Sep 24 + return Oct 25, automatic: Sep 19 is recorded, the return is silent because of the Sep 24 receipt. Oct owes 0, no alert. In separate emails the same three claims end as Oct 0 + an alert on **November**, or Oct 10000, depending on arrival order.
3. **Position in the email changes outcomes**, because units of one rank are ordered by `eventIndex` before date. Seen for: failure vs return (M15), two receipts recording automatically (M11), attach vs keep (M14, Sep 19), and ask vs silent keep (M12, sent-dated return).
4. **The relation is computed against different states inside one call.** M15: the return is silenced because of receipt `a` on one cycle assignment; `a` is then decided on another assignment and does not relate to the return, so it asks.
5. **A return already tied to a stored payment still silences another receipt** (M18). `reportedFailuresOf` offers every failure claim of the email to receipts, tied or not (`owner.ts:342-347`).
6. **A return the engine does not act on (unaccepted signer) also silences a receipt** of the same email (M18 extra). Only the *end* used depends on acted-on status.
7. **A receipt with a failed or unaccepted signature is kept silently once a return is known.** `R9.kept_as_evidence` has no trust condition (`rules.ts:181`). Compare `05-Testing-and-scenarios.md:482` (MN-45): "A signature mismatch on a receipt is never silent." This is a disagreement to rule on; no host surface exists that could add visibility.
8. **A later receipt can record a returned payment again.** Separate emails, receipt, return, then a receipt 6 or more days after the first (or with another number), automatic level: the second records automatically and Oct owes 0 (M16).

---

## Group 1: Decision order and visibility

### M01 (H) — How one `decide` call executes

**Rank table** (`claimOrder.ts`, `KIND_RANK`): statement 0, past_due 1, failed 2, returned 2, cancelled 3, received 4, scheduled 5, credit 6.

**Phases** (`decide.ts:168-206`):
1. *Once per email:* `refuseMalformed` (`:129-165`; two claims of one kind in one interpretation, or a repeated `eventIndex`, throws and nothing is decided); `canonicalInput`; `envOf`; `stateOf`.
2. *Once per event, against the starting state:* provisional `resolveEvent` + `unitsOf`; all units sorted by `compareUnits`.
3. *Loop in that order.* On first reaching an event, it is resolved again against the **current** state and cached (`selectionState`). Then the event's undecided units of that kind are evaluated (all of them if none has the kind).
4. *Per unit* (`decideUnit`, `:589`): `refineUnit` (`:573-587`) re-resolves a non-primary, non-past_due claim against the current state using the cached candidate (so its `acted` set is from selection time) → facts → first matching rule → proposal → `applyChanges`.
5. Units that appeared only on actual resolution run last, sorted.

**Units** (`:82-95`): single owner → one unit per claim (key `eventIndex:kind`); several open cycles or several/no owner → one `eventIndex:owner` unit, kind chosen by `SEVERAL_PRECEDENCE` (failed, returned, cancelled, past_due, received, scheduled, statement, credit).

**Tie-break** (`:101-111`): rank → `eventIndex` → `effectiveDate` → kind → canonical JSON. So across events, position beats date. Within one event, the earlier date is first.

**When a later claim sees an effect**

| Effect | Visible to later claims |
|---|---|
| payment recorded, ended, rescheduled; cycle settled or reopened; statement or balance; overlay; evidence attached; number added | at the next unit, via `applyChanges` |
| failure "noted" (`reportedFailures`) | **never within the call**; `decide` does not write it. Same-email failures are seen through the claim lists (M02) |
| question / card / alert raised | **never**; cards and effects are not in `EngineState` |

**Revision:** none. A pushed proposal is not revisited.

**Tests pinning order:** `__tests__/reviewCycle18.test.ts:541` (date order within an interpretation), `:585` (event 9 before 10), `:596` (rank then index), `:998` (receipt events: index before date), `:2307` ("a sent-date return retains the pinned order dependence"), `:3452`/`:3469` (C18-10w, reading order decides with no Nov statement); `reviewCycle1.test.ts:172`, `reviewCycle4.test.ts:81`, `reviewCycle17.test.ts:93,122-145`.

**Surprise:** an event is resolved as of its *lowest-rank* claim's turn, so a receipt that shares an event with a return takes its `acted` set from the return's turn.
**Reach:** derived (source), rank table enumerated. **Coverage:** `claimOrder.ts`, `decide.ts:69-212,573-617`, `state.ts`, the tests listed.

### M02 (B) — What one claim can see of the email's other claims

| Structure | Built by | Includes | State it was computed against | Read by |
|---|---|---|---|---|
| `env.events` (all events) | `envOf` | everything, raw claims | none (input) | passed as `email` to `resolveEvent`; `contextOf` (stored for replay) |
| `Candidate.claims` | `candidatesOf` `owner.ts:106-134` | this interpretation's claims, own claim included | none | all below |
| `Candidate.emailClaims` | `:122-126` | claims of **other events** whose interpretation's binding has the same `billId`: any standing, any revision, decided or not, several-owner events included | none | all below |
| `Candidate.acted` (set of claim objects) | `actedOn` `:90-103`, filtered by bill at `:129` | claims of the whole email about this bill that pass the test in M03 | the state passed to that `resolveEvent` call: start state (ordering pass), state at first reach (selection) | `reportedFailuresOf`, `resolveCorrection` |
| `state.reportedFailures` (earlier emails) | caller | failures only, per bill | caller's list | `decide.ts:358`, `owner.ts:345` |

**Left out:** other bills' claims (by `billId`); the *same event's other interpretations* (`eventIndex` filter, `:123`); any other claim's outcome, card or resolution.

**What each claim kind reads about siblings**

| Claim being resolved | Reads | Where |
|---|---|---|
| received | sibling **failed/returned/cancelled** only, each with its `acted` flag, plus earlier ones (flag = true) | `owner.ts:342-347,509-514` |
| failed/returned/cancelled | sibling **scheduled** (`namesScheduled`) and **received** (`namesReceived`, `later` = both acted) | `owner.ts:733-736` |
| scheduled | sibling and earlier failures (still "current"?) | `decide.ts:355-360` |
| statement, past_due, credit | none (past_due can share the statement's resolution) | `owner.ts:188-197` |
| any | `primaryClaim` of its own interpretation | `decide.ts:581`, `owner.ts:141` |

**Readable but not read:** other receipts (no receipt-to-receipt relation exists except through recorded payments); other failures, from a failure's side; whether a sibling failure already tied to a stored payment; decided outcomes.

**Reach:** enumerated (grep for `emailClaims`, `acted`, `env.events`, `reportedFailures` over `src/engine`). **Coverage:** `owner.ts`, `decide.ts`, `replay.ts:35-55`, `types.ts:53-78`.

### M03 (C+H) — When a claim is "acted on"

It **exists as `actedOn`** (`owner.ts:90-103`). Each event is resolved **alone** against the given state (no `email`, no `acts`). A claim is in the set iff all hold:
1. the event has one owner (`kind === 'single'`; two open cycles still count as single);
2. that candidate is not an earlier revision;
3. `acts(view, kind)` (`decide.ts:232-235`): mail is `inbox` (not spam, copy, set aside), trust is `verified_accepted`, and, for non-receipts, not on probation;
4. resolved on its own, apart from sibling claims, `link === 'none'` or `unrecorded === true`.

The result is membership (yes/no). `state.reportedFailures` is visible to the alone resolution; sibling claims are not. In `reportedFailuresOf`, earlier failures are always marked acted (`owner.ts:345`).

**Reasons for "not acted"** (observed, `evidence/m03.txt`, except where noted):

| Reason | Can two claims of one email and bill differ? | By what input |
|---|---|---|
| spam, copy, set aside | no | email-wide |
| unsigned / failed / key unavailable | no | email-wide verdict |
| signer not accepted | **yes** | the binding view |
| probation (non-receipts only) | **yes** | binding view |
| binding paused (unbound) | **yes** | binding view |
| earlier revision | **yes** | interpretation revision |
| event owner none or several | **yes** | per event |
| receipt fits a payment on record | **yes** | amount, number, date |
| receipt tied to a reported failure | **yes** | amount, number, date of receipt; the failure's standing only through which end applies |
| return/failure linked to a stored payment | **yes** | number, amount, date |
| statement, scheduled, credit claims | never acted | kind (derived) |

**Still acted:** demoted, `autoLevel: ask`, broken binding, non-USD, no paid amount, other amount, plain-text part disagrees, `other_accepted` from placement (`unrecorded` true).

**`unrecorded`:** set only at `owner.ts:564` (placement, step 5; survives when `heldPayment` then relabels it). Read only at `owner.ts:100`.

**The set is recomputed** at each resolution against the then-current state, so a claim's status can change within one call.

**One, two or more receipts against one earlier failure:** every one of them ties to it and is kept (M17, M04). Each is then "not acted" (relation `failed_on_or_before`, `unrecorded` false). Nothing is consumed.

**Reach:** reasons observed; the list of conditions derived from the four tests above. **Coverage:** `owner.ts:83-204`, `decide.ts:213-241`.

### M04 (E) — How many receipts or payments one failure can relate to

**Unlimited. Nothing marks a failure as used** (observed `evidence/m04.txt`; derived from code).

| Relating site | Cardinality | Where recorded |
|---|---|---|
| reported failure (same email or earlier) → receipt, `owner.ts:509-520` | unlimited | nowhere; kept receipt writes no change, `reasons` carry no params |
| stored failed/cancelled payment → receipt, `:476-483,488,516` | unlimited (3 receipts all kept) | nowhere |
| failure → receipt of the same email, `:733-741` | any one is enough (`some`) | nowhere |
| failure → stored payment, `:664-732` | exactly one → `link one`; several → asks; a second failure → `R6.already_ended`, evidence attached | the attempt's `lifecycle`, `endedOn`, `evidenceIds` |
| failure → user entry | one | an overlay (replaced each time) |
| failed entry (overlay) → receipt, `:544-549` | unlimited | nowhere |

One failure can serve several roles at once: end a stored payment **and** cause other receipts to be kept (finding 5).

**Same call vs separate calls:** the cardinality is the same. What differs: in one call the failure is visible to every receipt; in separate calls only if the failure came first and the caller lists it, or if it ended a stored payment. A failure that tied to a stored payment is not listed in `reportedFailures` (`types.ts:61-64`), so later receipts see it only through that payment, by the ±5-day test.

**Disconfirming case:** two returns with nothing stored both alert independently; neither sees the other.
**Reach:** enumerated over the sites found by searching `failed`, `returned`, `reportedFailures`, `ended(` in `owner.ts`, `decide.ts`. **Coverage:** those files and `state.ts`.

---

## Group 2: Dates, reach and identity

### M05 (B) — Every date bound

**Building blocks**
- *provisional opening* = due − 21 days (monthly), else due − round(0.7 × cycle days) (`relate.ts:67-70`).
- *window opening* `windowOpens` (`:80-96`) = the stored statement date; else the later of provisional opening and (latest counted `paidOn` of the previous cycle, if settled) + 1.
- *bounded(mark, opens)* = min(max(opens, mark+14), mark+35) (`:127-132`).
- *ordinary end* (`:114-118`) = bounded(mark, window opening of the next occurrence); no next occurrence → mark+35.
- *correction end* (`:136-142`) = max(ordinary, bounded(mark, provisional opening of next)); no next → mark+35.
- *choice* (`:149-152`): correction end iff `later` **and** kind is failed or returned **and** `dateMeaning === 'payment'`. Cancellations and `sent`/`scheduled`/`statement`/`due` dates always use ordinary.

**All bounds are inclusive.**

| Use | Bound | `later` / condition | Caller |
|---|---|---|---|
| receipt ← reported failure (amount route; not both numbered) | paid ≤ f ≤ end(paid) **or** f < paid ≤ f+5 | `later` = failure acted | `owner.ts:509-514` via `watchedAt` `:362-365` |
| receipt ← reported failure (equal numbers) | **none** | — | `:510` |
| failure → receipt of same email (`namesReceived`) | paid ≤ f ≤ end(paid); no date test if both numbered | `later` = failure acted **and** receipt acted | `:326-334,733-736` |
| failure → stored paid payment (amount) | mark ≤ f ≤ end(mark) on its allocated cycle | `later` = sender is current | `:676-688` |
| failure → never-sent scheduled payment | f−35 ≤ date ≤ f (returned) or f+35 | | `:684-690` |
| failure → stored payment by number or schedule ID | none | | `:664-666` |
| earlier sender's failure → payment | also f ≤ `watchEnds` (ordinary) | | `:661-663` |
| failure → user entry | paidOn ≤ f ≤ end(paidOn) | current sender | `:696-707` |
| credit → payment or entry | paid ≤ credit ≤ watch end | | `:747-784` |
| receipt → accepted payment | ±5 days | | `relate.ts:173-174` |
| receipt → scheduled/assumed payment | date−2 … date+5 banking days | | `relate.ts:168-172` |
| receipt → failed/withdrawn payment | ±5 days of the payment | | `owner.ts:487-488` |
| receipt → user entry | ±5 days | | `owner.ts:529-537,382-395` |
| scheduled notice → payment/entry | ±5 (accepted), exact date (scheduled) | | `owner.ts:599,621-636` |
| entry ↔ email payment pairing | ±5 | | `combine.ts:~220-232` |
| paid cycle that still holds a date | window opening ≤ date ≤ due+5 | | `receiptCycle` `:248-255` |
| earlier failure retained | 35 days of its effective date | caller's duty; engine does not filter | `types.ts:61-69` |

For a receipt, "paid's end" is computed on `assignReceipt(paid).occurrence` (the **first** candidate cycle when there are two), else `homeCycle` (`owner.ts:363`).

**The two directions do not give the same answer for the same pair:**
1. `later` is "failure acted" from the receipt's side but "both acted" from the failure's side. A receipt that is not acted on (it fits a stored payment or an earlier failure, or unaccepted signer) is judged by the failure with the ordinary end.
2. Only the receipt's side has the (f, f+5] extension.
3. The receipt's side uses a failure claim whatever it is linked to.

**Worked case** (no payment stored; observed, and matching the formulas by hand).

With Nov statement 10-12 (Oct opens 09-12, Nov 10-12):

| Receipt | ordinary end | correction end | return 10-20 inside (ord / corr) | return 10-25 inside (ord / corr) |
|---|---|---|---|---|
| 09-19 | 10-12 | 10-24 | no / yes | no / no |
| 09-24 | 10-12 | 10-25 | no / yes | no / yes |
| 10-01 | 10-15 | 10-25 | no / yes | no / yes |
| 10-08 | 10-22 | 10-25 | yes / yes | no / yes |

Without Nov statement (Nov opens 10-25; the two ends coincide):

| Receipt | end | 10-20 | 10-25 |
|---|---|---|---|
| 09-19 | 10-24 | in | out |
| 09-24, 10-01, 10-08 | 10-25 | in | in |

Without Oct's statement (Oct opens 09-24) the ends are the same; 09-19 is then an early payment. If Oct is already paid and has no statement, 09-19 is assigned to Nov and its end is mark+35 = 10-24 (same number, different rule).

**Stored records that move a bound:** the next cycle's statement date (ordinary end, so also correction end via the max); the previous cycle's settled state and latest `paidOn` (window opening, hence ordinary end and cycle assignment); settledness of cycles (which cycle the mark is on); a stored payment's allocation; whether a next occurrence exists.

**Tests:** `reviewCycle18.test.ts:2416` (endpoint arithmetic), `:2568` (S-77 end date), `:3452,:3469` (C18-10w), `:3651` (no next statement), `:3884-3897` (C18-10z).
**Reach:** enumerated (`addDays`, `watch`, `<= 5`, `withinDays` in `src/engine`); worked case observed. **Coverage:** `relate.ts`, `owner.ts`, `combine.ts`, `types.ts`. `evidence/m05.txt`.

### M06 (J) — Every "same payment" decider

**Sites**

| # | Site | Number test | Date | Amount | Cycle / sender |
|---|---|---|---|---|---|
| 1 | receipt, numbered step `owner.ts:473-485` | equal → this payment, before every amount test | none | unequal → `other_accepted` (asks) | bill-wide |
| 2 | `samePaymentAsAttempt` `relate.ts:161-175` | conflict → false | ±5, or −2/+5 banking | equal | bill-wide |
| 3 | `near` (failed/withdrawn) `owner.ts:487-488` | conflict → false | ±5 | equal | bill-wide |
| 4 | reported-failure route `:509-514` | equal → yes; both set and differ → no | per M05 | equal (only if not both numbered) | same bill, any sender |
| 5 | user entries `:529-556` | entries carry none | ±5 | equal | any cycle; later open window → asks |
| 6 | `heldPayment` `:382-395` | — | ±5 | equal | on the assigned cycle |
| 7 | `resolveScheduled` `:605-650` | schedule ID or number names it | scheduled: same date; accepted: ±5 | equal | bill-wide |
| 8 | `resolveCorrection` `:664-710` | number or schedule ID; conflict excluded from amount route | per M05 | equal | bill-wide; earlier sender: own revision only |
| 9 | `namesReceived` `:326-334` | both set → equality only | per M05 | equal | same bill (claim lists) |
| 10 | `namesScheduled` `:310-320` | schedule IDs if both, else numbers if both | **same day** | equal | same bill |
| 11 | `resolveCredit` `:747-760` | equal → it | watch | equal | accepted only |
| 12 | entry↔email pairing `combine.ts:~210-232` | — | ±5 | equal | per cycle, greedy one-to-one by date then ID |

Email copy detection is an input (`copyOf`); no code in this tree computes it (`records.ts:97` stores `copyKeys`).

**Agreement table** (observed, `evidence/m06.txt`; second report d days **after** unless noted; first report 09-18). `=` same payment / tied; `×` not.

| Pair | numbers equal (any d to 36) | conflicting | one or both missing: d=0 | 5 | 6 | 7 | 16 | 30 | 36 |
|---|---|---|---|---|---|---|---|---|---|
| receipt vs stored accepted | `=` | ×(asks or new by cycle) | = | = | asks | asks | asks | new | new |
| receipt vs stored scheduled | `=` | × | = | = | = | = | new | new | new |
| receipt vs stored failed | `=` | × | = on/before | = after | × | × | × | × | × |
| receipt **before** a reported return | `=` | × | = | = | = | = | = | = | × |
| receipt **after** a reported return | `=` | × | = | = | × | × | × | × | × |
| return vs stored accepted | `=` | × | = | = | = | = | = | = | × |
| `namesReceived`, both acted | `=` | × | = | = | = | = | = | = | × |
| `namesReceived`, not both acted | `=` | × | = | = | = | = | = | × | × |
| `namesScheduled` | `=` | × | = | × | × | × | × | × | × |
| scheduled notice vs accepted | `=` | × | = | = | × | × | × | × | × |
| scheduled notice vs scheduled | `=` | × | = | × | × | × | × | × | × |
| receipt vs user entry | (no numbers) | — | = | = | differs → asks | asks | asks | new | new |

"One number missing" behaves as "both missing" everywhere (both sides tried). For a receipt dated *before* a stored accepted payment the 7-day cell is "new" rather than "asks", because the earlier date falls in another cycle's assignment.

**Date limit when numbers are equal: none**, at any site that compares numbers (sites 1, 4, 8, 9, 10, 11). Site 2 is only reached when step 1 found nothing.

**Grouping: not pairwise between reports.** A report is compared with the *recorded payment's date*, which attaching never moves. Receipts 10-01, 10-05, 10-10 (1~2, 2~3, 1≁3), automatic, one email or separate (observed):

| Order read | Result |
|---|---|
| 1,2,3 or 1,3,2 | 2 attaches to 1; 3 asks |
| 3,2,1 or 3,1,2 | 2 attaches to 3; 1 asks |
| 2 first (2,1,3 / 2,3,1) | both attach to 2; one payment, no question |

**Reach:** sites enumerated by searching `confirmationNumber`, `scheduleId`, `withinDays`, `dayNumber`, `samePayment` in `src` (tests excluded); table and chain observed. **Coverage:** `engine/{owner,relate,combine,state,displace}.ts`, `records/records.ts`.

### M07 (B, authority)

`S` = `context/specs/BillTap-Email-Payment-Detection/`.

**When two reports are one payment**
- `S 03:28`: "Same confirmation number; a receipt or “posted” email and an accepted receipt for the same cycle and amount, with effective dates within 5 days; or a receipt and a scheduled or assumed payment … from 2 days before … through 5 US banking days after … Either way, no conflicting confirmation number." Three alternatives joined by "; … ; or"; the number alternative states no date or amount limit.
- `S 03:29`: similar but not decisive → evaluated alone; ask if it could belong to more than one.
- `S 03:31-32`: failures are "always evaluated on [their] own"; a weaker link "never suppresses a failed, returned, past-due or cancellation claim".
- `S 03:33-34`: user-marked payment within 5 days attaches; a receipt that does not pass the test against an accepted payment "always goes to Ask".
- `S 03:157`: a later receipt tied "by its confirmation number or … by amount and a date within 5 days of the payment" is kept when dated on or before the failure, else asks.

**When a returned payment must be shown**
- `S 01:52`: "A verified failed or returned payment marks that payment failed. The bill reopens and its reminder returns only if no other payment covers it."
- `S 03:66`: bound, verified, not on probation, cycle open → Alert with immediate notification. `S 03:158`: ambiguous → Reconcile asks. `S 03:162`: unverified → Review "until the user answers". `S 01:111-114`: notification wording.
- I found **no** sentence saying a return may go unshown because a receipt of the same email reports the payment. `S3-DESIGN-NOTES.md` A17 (`:582-585`) defines rule `R6.same_email` (exception E22); that is a design note, not a spec.

**When a report may be kept without asking**
- `S 03:33`: "An unverified receipt is kept as evidence and changes nothing."
- `S 03:157` (tied receipt on/before the failure); `S 03:159`: "the return or failure wins, whichever arrived last" (same effective date); `S 05:376` (SEQ-35).
- `S3-DESIGN-NOTES.md:221` (E2: the Ignore row "does not list them"), `:519` (A9: a kept receipt "writes no change").
- `S 05:482` (MN-45): "A signature mismatch on a receipt is never silent."

**One email vs separate emails**
- `S 03:21`: "Arrival order never decides what happened to the money."
- `S 03:39`: within one email, a fixed kind order, "each against the state the earlier ones leave", committed together.
- **Silent** on whether claims in one email must give the result of separate emails, and on order among claims of the same kind. I searched "one email|same email|several claims|claims in one|separate emails" in the specs, `04_DECISIONS.md`, `D-014.md`, `08_HANDOFF.md`. `S3-DESIGN-NOTES.md` A23(3) says of the watch rule that "the order the two are read in decides nothing".

**Conflicts and gaps to note**
- MN-45 vs `R9.kept_as_evidence` on a mismatched receipt (finding 7).
- `S 03:157` limits the amount tie to 5 days of the payment. For a failure with **no stored payment** the code ties receipts over the whole watch period; the authority for that is the design notes A21/A23 (`:623,:659`), not the spec text.
- `S 03:21` vs the observed arrival-order differences (M14, M16). The differences are reported; whether they breach the sentence is a ruling, not a code fact.
- `context/CONTRACTS.md` reproduces the handoff's `act` order; it adds nothing on identity.

**Reach:** enumerated over the searched documents for the four topics by keyword; not a full reading of every document. **Coverage:** `S 01, 02, 03, 05`, `context/CONTRACTS.md`, the four fixed references.

---

## Group 3: What becomes of a return and of a receipt

### M08 (D) — Outcomes of a failure, return or cancellation

First matching rule in this order (`rules.ts`):

| Rule (line) | Condition | Result / records | User-visible |
|---|---|---|---|
| R1.trash/copy/set_aside (53-55) | mail | ignored | **none** |
| R2.spam (58) | spam and not trusted | ignored | **none** (trusted corrections continue) |
| R3.duplicated_header (62) | | ignored | **none** |
| R4.unbound / R4.other (64-65) | no active/broken binding (paused; ruled out by suffix) | ignored | **none** |
| R5.review (77) | owner ≠ none and (untrusted or probation) | reviewed | card `failure_unverified` [didnt_go_through/did_pay]; `payment_needs_review` |
| R6.no_owner (81) | owner none | ignored | **none** |
| R6.several (83) | several owners or `link several` | asked | card `which_payment_failed`; `payment_needs_review` |
| **R6.same_email (91)** | `link === 'same_email'` (no cycle condition) | ignored, reason `about_same_email` | **none** |
| R6.already_ended (95) | link one, payment already ended | ignored; `attach_evidence` if verified | **none** |
| R6.date_unknown (101) | link one, date can't be placed | asked | card |
| R6.failed.reopen (105) | link one, closed, uncovered | `set_attempt_status` + `reverse_allocation` (or failed overlay), un-close | `payment_reopened` high (no card) |
| R6.failed.correct (109) | link one, closed, covered | same changes | `payment_corrected` medium |
| R6.failed.reconcile (113) | link none, closed | asked | card `which_payment_failed` |
| R6.past_due.* (119-123) | past due | asked or reopen | card, effect |
| R6.cancelled.reopen/accepted/correct (127-136) | link one, closed | changes | effect |
| R6.open.alert (140) | cycle open | changes only if link one | `payment_failed` high (no card) |
| R6.not_contradicted (146) | anything left | ignored | **none** |

**Actions:** `resultOf` (`rules.ts:~230-246`): auto/statement/reopen/correct/alert → `applied`; ask/reconcile → `asked`; review → `reviewed`; ignore → `ignored`. Builders: `decide.ts:694-760` (ignore/reconcile/review), `:1126-1135` (`correctionOutcome`).

**Silent conditions, in one list:** trash, copy, set aside; untrusted in spam; duplicated header; unbound; no owner; same email; already ended; cancellation linked to nothing on a closed cycle (derived; falls to not_contradicted); past due that contradicts nothing.

**Which link a return gets** (`resolveCorrection`, `owner.ts:659-744`): one stored payment or entry → `one`; several → `several`; earlier sender → nothing else; else a scheduled or received claim of this email names it → `same_email`, placed by `newPaymentCycle(return date)`; else `none` on `homeCycle`. **An earlier reported return is never read by a correction.**

**Boundary and consumer:** `decide` returns `DecisionProposal[]` (`decide.ts:168-206,589-617`): `outcome`, `result`, `ruleId`, `reasons`, `changes`, `effects`, `cards`, `inputs`. For `R6.same_email` the consumer can observe only the rule, reason, `result: 'ignored'` and facts; `changes`, `effects`, `cards` are empty (literal proposal in `evidence/m10.txt`). No consumer exists.

**Tests:** `reviewCycle18.test.ts:1759,1777,2568-2579,3242,3282,3398`; `decideCorrections.test.ts`; `outcomeTable.test.ts`.
**Reach:** enumerated over `rules.ts`. **Coverage:** `rules.ts`, `decide.ts` builders, `owner.ts` correction resolution.

### M09 (D) — Outcomes of a receipt

| Rule (line) | Selected when | Records | User sees | Amount owed |
|---|---|---|---|---|
| R1.*, R2.spam, R3, R4.unbound/other | mail, header, binding | none | nothing | unchanged |
| R4.earlier_sender (67) | earlier revision | none | nothing | unchanged |
| R9.same_payment (172) | trusted, one owner, `same_payment`, or `confirms_scheduled` with auto evidence and no below/above | `attach_evidence` (upgrade, number, allocate, settle) | silent `payment_confirmed` | only if a scheduled payment is confirmed |
| R9.user_payment (177) | `user_payment_same`, trusted, one, auto evidence | `put_overlay` confirmed | silent | unchanged |
| **R9.kept_as_evidence (181)** | relation `failed_on_or_before`; **no trust, owner or certainty condition** | none | nothing | unchanged |
| R9.unverified_evidence (185) | known-payment relation, untrusted but not mismatch | none | nothing | unchanged |
| R9.auto (191) | see below | `create_attempt`, `allocate`, settlement, end hold | card `payment_row` [undo/remove], silent effect | reduced |
| R9.ask (199) | owner one, early or several | none | a card | unchanged until answered |
| R9.no_owner (202) | otherwise | none | nothing | unchanged |

**Auto conditions** (all): relation `new`; verified accepted signer; owner `one`; not uncertain (bill capture complete; occurrence not uncertain, deferred, cancelling or not open); parts agree; a paid amount; source label or fresh template; match `equal` or `in_range_on`; `autoLevel auto` or (fresh template and `equal`); not demoted.
**Window and statement:** if the cycle's window has not opened the owner is `early` → card `early_payment`. A stored statement sets the window opening and the amount that `match` compares with.
**Ask cards** (`askCard`, `decide.ts:897-960`): `two_cycles` (two open windows); `another_payment_email` (known or `other_accepted`); `receipt_differs`; `receipt_after_return` (`failed_after`); `early_payment`; `card_below_balance`; `partial`; `ask`. A several-owner event: `two_bills`.
**No failure and no payment:** R9.auto or R9.ask.
**Standing:** unaccepted or unsigned → never auto; asks (card `verified: false`); if the relation is same payment, confirms scheduled or user's entry → kept silently (R9.unverified_evidence); if signature **mismatch** and about a known payment → asks (derived). **Relation to a failure overrides standing**: kept, whatever the signature (observed, M18). Spam, copy, paused and earlier-revision receipts keep their own rules.

**Tests:** `decideOutcomes.test.ts:684,712`; `reviewCycle17.test.ts:93-145`; `reviewCycle18.test.ts:4046-4090`.
**Reach:** enumerated over `rules.ts`. **Coverage:** `rules.ts`, `decide.ts:334-351,694-960`.

### M10 (G+A) — What remains, and what later operations do with it

**Stored shape.** For the first email (receipt 09-24 + return 10-25) the engine emits two proposals with `changes: [], effects: [], cards: []`: `R6.same_email` (facts `link 'same_email', cycle 'open'`) and `R9.kept_as_evidence` (facts `relation 'failed_on_or_before', match 'equal'`). No attempt, allocation, overlay or card (literal JSON in `evidence/m10.txt`). The record schemas that would hold them are `records.ts` `Observation`, `Claim` and `Decision` (outcome `ignore`, result `ignored`, `inputs`); nothing writes them yet. *(model)* the return then appears in `reportedFailures` as `{billId, claim{returned, paid 10000, 10-25, payment}, observationId}`. An asked receipt leaves a decision plus a `Card` record (`decisionRevision`, `cycleRevisions`, `hostFingerprints`, `bindingRevision`, `actions`, `state`).

| Later operation | Built? | Reads the earlier return? | Observed result | Oct owed |
|---|---|---|---|---|
| tap "record" on an asked receipt | no | design order `08_HANDOFF.md:325` checks already-answered, superseded and revision/fingerprint stamps; no check of reported returns is listed | *(model)* records; e.g. M14 "ask" case: return silent, receipt asks, confirm → paid | 0 |
| later receipt 09-24 or 10-01 | yes | yes, via `reportedFailures` | kept, silent | 10000 |
| later receipt 10-27 | yes | yes | asks `receipt_after_return` | 10000 |
| later receipt 11-02 | yes | not tied | asks `two_cycles` | 10000 |
| same receipt after return, list omitted | yes | no | **records automatically** | 0 |
| second return email | yes | **no** (corrections don't read it) | `R6.open.alert` on **Nov**, `payment_failed` high | 10000 |
| same email again, marked copy | yes | no | `R1.copy`, both ignored | 10000 |
| same content, not marked copy | yes | indirectly: the receipt is now tied to the listed return, so not acted → ordinary end → 10-25 outside | return **alerts** on Nov; receipt kept | 10000 |
| second return after a confirmed record *(model)* | yes | no; finds the stored payment | `R6.failed.reopen` | 10000 |
| return after that payment is withdrawn (undo) *(model state)* | undo not built | withdrawn payments are excluded (`owner.ts:660`) | alert on Nov | 10000 |
| replay | yes (`replay.ts`) | rebuilds from stored inputs | same outcome | — |
| re-evaluation | no | design DD-26 (`04_DECISIONS.md:101`) re-decides only open asked/held/noticed/reviewed decisions; never `ignored` | — | — |

**Does any later operation alert for the earlier silent return?** No built or designed operation found. A *new* return email alerts for itself.
**Observed in tests vs only producible:** pairs across emails are tested (`reviewCycle18.test.ts:3884-3897,4211,4263-4305`, using `pair80`/`record80` at `:3707-3740`, which model a tap by adding a payment). A record made after the return is left unpinned (comment at `:4068`). The repeated-email and second-return paths I did not find tested.
**Unresolved:** whether reading a later return with no changes moves any stamp `act` checks (act is not built).
**Reach:** observed (engine paths), unresolved (tap, undo). **Coverage:** `replay.ts`, `records.ts:94-170`, `08_HANDOFF.md:325-344,418`, searched `src` for act/undo/ingest/reevaluate.

---

## Group 4: Ownership changes during one email

### M11 (D) — Operations that change what a not-yet-decided receipt resolves to

| Operation | Starting claim | Changes | Before receipts? | Target found by |
|---|---|---|---|---|
| apply statement (and its closures) | statement | window opening, expected amount, closed state | yes (rank 0) | dates |
| past-due reopen | past_due | balance assertion, closure cleared, hold ended | yes (1) | statement date / cycle |
| end a stored payment or entry | failed, returned, cancelled | `set_attempt_status`, `reverse_allocation` or failed overlay, un-close | yes (2, 3) | number, schedule ID, amount + date |
| record a payment | earlier **receipt** (auto) | `create_attempt`, `allocate`, settled amount: settles a cycle; can move the next window | among receipts, by `eventIndex` | cycle assignment |
| attach evidence / add number / upgrade | earlier receipt | the number route now applies | same | number, ±5 |
| confirm an entry | earlier receipt | overlay (amount unchanged; no assignment change, derived) | same | ±5 |
| unlinked failure | failed/returned | **no state change** | — | — |
| schedule, credit | scheduled, credit | — | **after** receipts (5, 6) | — |

`reportedFailures` never changes within a call.

**Observed** (`evidence/m11.txt`, `x.txt`): a Nov statement dated 10-16 turns a 10-20 receipt into `two_cycles`; a past-due, or a return of a stored Oct payment, reopens Oct and a 10-14 receipt asks `two_cycles`; a cancellation makes the receipt `receipt_after_return`. **Index-dependent:** receipts 10-01 and 10-14, automatic: 10-01 first → both record (Oct 0, Nov 0); 10-14 first → 10-14 asks `two_cycles`, 10-01 records (Nov 10000).
**Reach:** enumerated over change kinds in `state.ts`/`decide.ts`; five cases observed. **Coverage:** `decide.ts` builders, `state.ts`; `displace.ts` changes are not emitted by `decide`.

### M12 (A) — `assignReceipt`

`owner.ts:579-592`; "open" = not canceled and not settled in the combined view (`relate.ts:73-77`). In order:
1. open cycles whose window opened by the date: exactly one → it;
2. more than one → `cycles` (the oldest is `occurrence`);
3. else a paid cycle holding the date (`receiptCycle`: has a payment, opening ≤ date ≤ due+5);
4. else the oldest open cycle, `early`;
5. else the latest non-canceled cycle whose window opened.

| State | Result |
|---|---|
| all earlier cycles settled | rule 3 if the date is in the paid cycle's window, else rule 4 (Oct paid, no Oct statement, date 09-19 → Nov early) |
| earlier cycle partly paid | still open → rules 1/2, oldest first |
| earlier settled, reopened by a failure in this email | before the failure's change: not a candidate; after: candidate again → `two_cycles` |

**Computed or read at:** scheduled confirmation (`owner.ts:437`), `laterCycle` (`:277`), `watchedAt` (`:363`, from both directions), reported-only placement (`:518`), placement step 5 (`:560`). Each runs inside: the ordering pass (start state), `actedOn` (that state), selection (state at first reach), `refineUnit` (current state).

**Can two computations for one receipt differ in one call? Yes** (observed, `evidence/m15-trace.txt`): return 10-25, failure of the September payment, receipt 10-01.
- Return indexed first. It is resolved while Sep is closed: `watchedAt(10-01)` uses Oct → end 10-25 → inside → `same_email` → silent. The failure then reopens Sep. The receipt is resolved: `[Sep, Oct]`, key **Sep**, end 10-15 → 10-25 outside → not tied → asks `two_cycles`.
- Failure indexed first: the return is resolved after Sep reopened → outside → **alert**.

A second shape (observed, `evidence/x.txt`): sent-dated return 10-20, no Oct statement, receipts 09-17 (`a`) and 09-24 (`b`). Order a,b: `a` (Oct early, end 10-12) asks. Order b,a: `b` settles Oct first, `a` is assigned to **Nov**, its end becomes 10-22, the return is inside → `a` kept silently.

**Tests:** `reviewCycle18.test.ts:3452-3469,3884-3897`; assignment via the `decide*` suites (no test file names `assignReceipt` directly).
**Surprise:** recording one receipt can lengthen another's end.
**Reach:** observed + derived. **Coverage:** `owner.ts:240-365,420-592`, `relate.ts:73-96`.

### M13 (I) — Return, receipts and other failures of one bill in one email

**Coupling rules**

| Relation | Effect | Where |
|---|---|---|
| failure ↔ receipt, same payment | receipt kept; failure `same_email` if it links to no stored payment | `owner.ts:509-520,733-741` |
| failure ↔ stored payment | payment ended; independent of receipts | `:664-732` |
| failure ↔ scheduled claim | scheduled not current; failure `same_email` | `:733-735`, `decide.ts:359` |
| receipt ↔ receipt | **no direct rule**; only through a payment the first records | M06 |
| failure ↔ failure | **no direct rule**; only through state (second on one payment → already_ended) | M04 |

**Separate events vs one payment:** one failure may be "the same payment" as any number of receipts, as a stored payment, and both at once. Nothing requires separate events. Two claims of one kind cannot share an interpretation (refused).
**Different bills:** not in `emailClaims` (filtered by `billId`), so no relation; email-wide standing (mail, verdict) is shared; a several-owner event contributes to each of its bills. Observed: adding a bill-B failure left bill A's results unchanged.
**Index-independent:** across ranks (rank order); within one interpretation (date, kind, JSON).
**Index-dependent** (same rank, different events): two receipts (M11, M14, M16 separate orders); failed vs returned (M15); two returns of one stored payment (which reopens, which is `already_ended`).
**Cannot occur in one valid call:** two claims of one kind in one interpretation; two events with one `eventIndex`.
`eventIndex` is designed to be "the event's position in the email as the parser lists events" (`08_HANDOFF.md:195`); no parser is in this tree, so which positions are producible is **unresolved**.

**Reach:** rules enumerated from M02's readers; dependence examples observed; closure of "index-independent" derived from `compareUnits`. **Coverage:** `owner.ts`, `decide.ts`.

---

## Group 5: Observed outcomes

Scripts and raw tables are in `evidence/` (to rerun: copy `lib.ts` and a `*.test.ts` into `src/engine/zz/` of a disposable copy, `npx jest src/engine/zz/<name>`; outputs go to the `/tmp` path inside each script). `m15.test.ts` was traced with the logging-only change in `trace-instrumentation.diff`.
Names: auto = R9.auto; attach = R9.same_payment; kept = R9.kept_as_evidence; ask = R9.ask; alert = R6.open.alert (**on Nov** unless a stored payment links); reopen = R6.failed.reopen; silent-ret = R6.same_email.

### M14 (A) — Sep 19 and Sep 24 receipts, return 10-25

Conditions: **C1** Oct statement, auto; **C2** Oct statement, ask; **C3** no Oct statement, auto; **C4** no Oct statement, ask. "Not met" is covered by C2–C4. Every event order (and each folding of `r` into a receipt) and every arrival order.

**Both receipts**

| | Order | a (09-19) | b (09-24) | return | Oct owed |
|---|---|---|---|---|---|
| C1 one email | a before b | auto | attach | silent-ret | **0** |
| C1 one email | b before a | auto | kept | silent-ret | **0** |
| C1 sep | a>b>r, a>r>b, r>a>b | auto | attach | alert | **0** |
| C1 sep | b>a>r | attach | auto | reopen | 10000 |
| C1 sep | b>r>a | kept | auto | reopen | 10000 |
| C1 sep | r>b>a | auto | kept | alert | **0** |
| C2 one email | all | ask | kept | silent-ret | 10000; confirm a → 0 |
| C2 sep | a>b>r, b>a>r, b>r>a | ask | ask | alert | 10000; confirm either → 0 |
| C2 sep | a>r>b, r>a>b, r>b>a | ask | kept | alert | 10000; confirm a → 0 |
| C3 one email | all | ask `early_payment` | kept | silent-ret | 10000; confirm a → 0 |
| C3 sep | a>b>r | ask early | auto | reopen | 10000; confirm a → 0 |
| C3 sep | a>r>b, r>a>b, r>b>a | ask early | kept | alert | 10000; confirm → 0 |
| C3 sep | b>a>r / b>r>a | attach / kept | auto | reopen | 10000 |
| C4 one email | all | ask early | kept | silent-ret | 10000; confirm → 0 |
| C4 sep | b before r | ask early | ask | alert | 10000; confirm → 0 |
| C4 sep | r before b | ask early | kept | alert | 10000; confirm → 0 |

Folded orders give the same result as the unfolded order with the same receipt order.

**One receipt alone**

| Receipt | Cond. | One email | Sep, receipt then return | Sep, return then receipt |
|---|---|---|---|---|
| 09-19 | C1 | auto + alert, Oct 0 | same | same |
| 09-19 | C2–C4 | ask + alert; confirm → 0 | same | same |
| 09-24 | C1, C3 | **kept + silent-ret, Oct 10000** | auto, then reopen | alert, then kept |
| 09-24 | C2, C4 | **kept + silent-ret** | ask + alert | alert, then kept |

**Sep 19 payment already stored:** return alone → alert on Nov, **Oct stays 0** (in every condition). Why: the ordinary-vs-correction test for a stored payment on 09-19 ends 10-24. Adding receipt 09-19 or 09-24 → attach + alert, Oct 0, all orders.

**First receipt moved 09-17…09-26** (payment-dated returns; every order; full table `evidence/m14-all-orders.txt`)

| Case | Days | One email | Separate |
|---|---|---|---|
| C1, r 10-25, alone | 17–19 | auto + alert (0) | same |
| | 20–26 | kept + silent (10000) | a>r: auto, reopen; r>a: alert, kept |
| C1, r 10-25, with b | 17–18 | auto a, b kept, silent (0) | ranges over: ask(another), kept, auto; Oct 0 except order b>a>r |
| | 19 | attach or kept by order, silent (0) | 0 or 10000 by order |
| | 20–26 | both kept, silent (10000) | reopen or alert by order; 10000 |
| C3, r 10-25, alone | 17–19 | ask early + alert | same |
| | 20–23 | kept + silent | a>r: ask early, alert; r>a: alert, kept |
| | 24–26 | kept + silent | a>r: auto, reopen; r>a: alert, kept |
| C3, r 10-25, with b | 17–19 | a ask early, b kept, silent | asks/auto/kept by order; 10000 |
| | 20–26 | both kept, silent | by order; 10000 |
| r 10-20 (any condition) | 17–26 | every receipt kept, return silent; 10000 (**no date in the range is recorded or asked**) | by order, as above; C1 with b on 17–18 has two orders (a>r>b, b>r>a) ending Oct 0 |
| C2/C4, r 10-25 | to 19 / from 20 | as the two-receipt and alone tables | |

**Other return date kinds.** `sent`, `scheduled`, `statement` and `due` give identical results to each other in all cells, and differ from `payment` (ordinary end only). With them the return was never `same_email` in any condition; it always alerted. C1 records (Oct 0); C2/C4 ask; C3 records or asks by date. In C3 with `b` and return 10-20, the earlier receipt (09-17…18) is asked or **kept silently by order** (M12).

**Base revision `baa5d7c`** (readable; its `src/` run in a second copy; `evidence/m14-base-at-baa5d7c.txt`). In the base case it had only the ordinary end: one email never produced `R6.same_email` (always alert); C1 recorded one receipt and attached the other (Oct 0); C2 asked both; Sep 24 alone, one email: auto + alert (current: kept + silent). Differences between the revisions in `src` are `decide.ts`, `owner.ts`, `relate.ts`, `replay.ts`, `types.ts` and one test file.

**Branch per outcome**

| Outcome | Branch |
|---|---|
| auto | `owner.ts:560-566` placement (`new`) → `rules.ts:191` → `autoChanges` |
| ask / early | same placement → `rules.ts:199` → `askCard` |
| attach | `owner.ts:489-500` (`samePaymentAsAttempt`) → `rules.ts:172` |
| ask another_payment_email | `heldPayment` `owner.ts:382-395` → `other_accepted` |
| kept | `owner.ts:509-520` reported route (or `:476-483`, `:516` ended payment) → `rules.ts:181` |
| silent-ret | `owner.ts:733-741` `namesReceived` → `rules.ts:91` |
| alert | `owner.ts:742-743` (`link none`) or link one on an open cycle → `rules.ts:140` |
| reopen | `owner.ts:710-718` (`link one`) → `rules.ts:105` |

**Reach:** observed for the listed inputs only.

### M15 (A) — September settled by a stored numbered payment (8000, 09-10, #S9)

Claims: return 10000 dated 10-25; failure 8000 dated 09-18 naming #S9; receipt 10000 dated 10-01. C1 and C3 give the same results (conditions "not met" by ask level were not run here).

| Run | Order | receipt | failure | return | Owed Sep / Oct |
|---|---|---|---|---|---|
| one | return before failure (by index) | ask `two_cycles` [Sep, Oct] | reopen Sep | **silent-ret** | 8000 / 10000 |
| one | failure before return | ask `two_cycles` | reopen Sep | **alert** | 8000 / 10000 |
| sep | r>f>a, f>r>a, f>a>r | ask `two_cycles` | reopen | alert | 8000 / 10000 |
| sep | r>a>f | kept | reopen | alert | 8000 / 10000 |
| sep | a>r>f, a>f>r | auto Oct | reopen Sep | reopen Oct | 8000 / 10000 |
| no Sep failure, one | all | kept | — | silent-ret | 0 / 10000 |
| no Sep failure, sep | r>a / a>r | kept / auto | — | alert / reopen | 0 / 10000 |
| failure names a Nov payment, or a bill-B payment, one | all | kept | alert / reopen on its own target | silent-ret (no index dependence) | 0 / 10000 |
| same, sep | | kept or auto | same | alert or reopen | 0 / 10000 |

The failure dated 10-25 instead of 09-18 gives the same pattern. Folded runs follow the same rule (`evidence/m15-compact.txt`).
**Cycle assignment and bounds each time** (`evidence/m15-trace.txt`): before the failure applies, `assignReceipt(10-01)` = Oct, key Oct, end 10-25, inside; after, `[Sep, Oct]`, key Sep, end 10-15, outside.
**Confirm** *(model)*: the `two_cycles` card is a choice. Picking Oct → Oct 0 (although this email reports a return; in the silent rows nothing else mentions it); picking Sep → Sep 0, Oct 10000.

### M16 (A) — Receipts 10-01 and 10-05/06/07/08, unnumbered return 10-25

Numbering: C1/C1, C1/C2, C1/none, none/C1, none/none. Define **tie** = both C1 (any distance), or numbers not conflicting and ≤ 5 days (10-05, 10-06).

| Level | Order | Result | Oct owed |
|---|---|---|---|
| auto, one email | all, every numbering and distance | both **kept**, return **silent-ret**, nothing stored | 10000 |
| auto sep | r first | both kept; alert | 10000 |
| auto sep | a>b>r (or b>a>r) | first auto; second attach if tie, else ask `another_payment_email`; return reopens | 10000; confirm the ask → 0 |
| auto sep | a>r>b (or b>r>a), tie | first auto; reopen; second kept | 10000 |
| auto sep | a>r>b (or b>r>a), **not tie** | first auto; reopen; **second auto** | **0** |
| ask, one email | all | both kept, silent-ret | 10000 |
| ask sep | both receipts before r | both ask; alert (nothing stored) | 10000; confirm → 0 |
| ask sep | one before r | it asks; the other is kept | 10000; confirm → 0 |
| ask sep | r first | both kept | 10000 |

"Not tie" = C1/C2 at any distance, or otherwise 6 or 7 days.

**Identity test applied to each pair**
- receipt↔receipt, one email: **none** (kept receipts record nothing).
- receipt↔return: the reported route (`owner.ts:509-514`), amount + dates; numbered receipts still use it because the return is unnumbered. Return side: `namesReceived`, same.
- receipt↔receipt across emails: equal number (`:473-485`), else `samePaymentAsAttempt` ±5, else `heldPayment` → asks.
- second receipt↔payment already ended by the return: number (`:476-483`), else `near` ±5 (`:487-488`).
- return↔recorded payment: amount within the watch (`:676-688`).

Full table `evidence/m16-compact.txt`.

### M17 (A) — Return 10-20 already processed; Oct owes 20000

Earlier email: alert on Nov; nothing stored; *(model)* one reported failure.

| Run | Receipts (10-01 & 10-05 or 10-08; numbered C1 or not; auto or ask) | acted / `unrecorded` | Oct owed |
|---|---|---|---|
| one email, either index order | both **kept** (`failed_on_or_before`, match `below`) | no / false | 20000 |
| separate, either order | both **kept** | no / false | 20000 |
| no earlier return, one or separate | both **ask** `partial` [record_partial/whole_bill] | yes / true | 20000; confirm one → 10000, both → 0 |

Not run: 4 days apart *and* numbered *and* no earlier return.
**What the second receipt reads about the first** (separate emails): nothing. `attempts` is empty, and `reportedFailures` holds only the return. A kept or asked receipt writes no state.

### M18 (A) — Receipts 10-01 (a), 10-08 (b), return 10-25; Oct owes 20000; b's standing varied

**Standing can differ inside one call** only through the binding view an interpretation names (signer acceptance, probation, status, revision, `autoLevel`, demoted) or the claim's own content (plain-text agreement, amount, currency, fit to a stored record). Mail location, verdict, copy and set-aside are email-wide → separate form only.

**One email** (every index order)

| b's standing | a | b | return | Oct owed |
|---|---|---|---|---|
| baseline; other accepted sender; probation; ask level; demoted; broken; plain-text disagrees | kept | kept | silent-ret | 20000 |
| **signer not accepted** | kept | **kept** | silent-ret | 20000 |
| paused | kept | R4.unbound | silent-ret | 20000 |
| earlier revision | kept | R4.earlier_sender | silent-ret | 20000 |
| amount $50 | kept | ask partial (not tied) | silent-ret | 20000; confirm → 15000 |
| non-USD | kept | ask (card has no amount) | silent-ret | 20000 |
| fits a stored payment dated 10-09 | **ask partial** | **kept** | **alert, link one** (ends the stored payment) | 20000; confirm a → 10000 |

**Only b and the return, one email** (no `a`): baseline group → b kept, silent-ret. **Unaccepted signer → b kept, return alerts** (an unaccepted b gets only the ordinary end). Paused / earlier / $50 / non-USD → b its own outcome, return alerts.

**Separate emails.** The return is always `alert` (`link none`) except with the stored 10-09 payment (link one).

| Arrival | a | b (baseline-like, including other sender variants) |
|---|---|---|
| a>b>r, b>a>r | ask partial | ask partial |
| a>r>b | ask | kept |
| b>r>a | kept | ask |
| r first | kept | kept |

| b's standing (separate only, plus per-view ones) | b before the return | b after the return |
|---|---|---|
| unsigned; unaccepted signer; key unavailable; **verdict failed (bad signature)** | ask, `verified: false` | **kept, silent** |
| spam / duplicated header / copy / set aside | R2.spam / R3 / R1.copy / R1.set_aside | same rule |
| paused / earlier revision | R4.unbound / R4.earlier_sender | same |
| fits stored payment 10-09 | attach | kept (`a` asks `another_payment_email` or `partial`, by order) |

`a` in these runs: asks if before the return, kept if after (except the stored-payment row, where the return links to that payment and is not listed as reported). Confirms *(model)*: each confirmed partial takes 10000 off Oct.

**Extra cases (the return's standing).** Return from an unaccepted signer, dated 10-25: both receipts ask; return `R5.review` (card `failure_unverified`). Return dated **10-20** unaccepted, receipt 10-08, one email: **receipt kept silently on the untrusted return's word**, return `R5.review` (`same_email`). Separate: receipt asks.

Full table `evidence/m18-compact.txt`.

---

## Unresolved, and what would settle it
| Open | Settles it |
|---|---|
| What a tap does after a silent return; whether any stamp blocks it | the `act` implementation |
| Whether the future caller supplies `reportedFailures` as `types.ts:61-69` says | the ingest slice |
| How `eventIndex`, events and interpretations are produced from a real email, so which index orders occur | the parser |
| What a user sees of `ignored` decisions | a consumer |
| Whether arrival/index differences and the MN-45 case are intended | a ruling |

## Surprises, collected
- A recorded receipt can lengthen another receipt's watch end (M12).
- A not-acted receipt is judged with a shorter end by the return than by itself (M05).
- The same content sent twice gives silent the first time and an alert the second (M10).
- An unaccepted-signer receipt is kept in one email with the return, while the return alerts if that receipt is alone (M18).
