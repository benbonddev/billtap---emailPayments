# Research report: how a payment correction finds its payment, and how reading order affects the result

Missions M01 to M12, MISSIONS-v18, all three groups.

## 0. Basis

**Revision read.** `/home/claude/ep-cur` at `f982b898c2077fac6a09f3163da507efb5014435` (clean, detached). Comparisons: `f91b06bc…` (`/home/claude/ep-f91`, `src/` only) and `baa5d7c9…` (`/home/claude/ep-src`). Governing references: the fixed copies in `/home/claude/ep-ref`. No web access was used.

**Paths.** Unless stated, source paths are relative to `/home/claude/ep-cur/src`. Test files are under `engine/__tests__/`. Evidence files are under this dispatch's `out/evidence/` (`scripts/`, `raw/`).

**Disclosure.** Before reading `CONTEXT.md` I listed the names of the files and folders in `items/FEAT-001-S3/fix-C18/` and its `dispatch/` folder. I opened none of them outside this dispatch. `D-014.md` cites an `items/…/SCOPE.md`; I did not open it. No forbidden source was read.

**Reach words.** *Observed*: run in a disposable copy under `/tmp` (copies' non-test `src/` verified identical to the registered roots). *Enumerated*: every member found by a stated search. *Derived*: read from code, not run. *Excluded* / *unresolved* as named.

**Reproduction harness** (`scripts/harness.ts`). It calls only `decide`, `applyChanges`, `cycleFacts`, `combineFacts` from `engine/index.ts`. There is no application layer in `src/` (only declarations in `app/types.ts`), so the harness stands in for it, and every observed result depends on these choices:
- It applies each email's changes and renames provisional IDs.
- It builds `EngineState.reportedFailures` itself by the written rule at `engine/types.ts:61-78`. That rule's producer ("S6") does not exist in `src/`.
- It does not simulate any user tap, `reevaluate`, or displacement.
- World: one monthly bill (cycle 30 days); October occurrence due Oct 15 owing 10000, November due Nov 15 owing 10000; a stored November `statementDate` of Oct 12 ("**nov world**"). "**1cyc world**" has only October. Last paid Sep 8; one current, active, non-probation binding with auto level "auto"; fresh stamp; no calendar closures; zone America/New_York.
- Verified emails are signed by the sender's domain. Receipts and corrections are payment-dated; notices are scheduled-dated and sent 3 days before their date. Emails are read on Oct 26.
- "Owed" is `combineFacts(...).remainingCents`.
- The read date stays Oct 26 even in sweeps where a claim is dated later than that. Correction matching reads no clock (`engine/owner.ts:659-744`), but such histories could not arise from real mail on that date.
- The harness does not apply the contract's 35-day retention limit to `reportedFailures`. The observed M07, M08, M09 and M11 histories that rely on the set use corrections dated at most 35 days before the read date.

**Vocabulary.** *Attempt*: a stored email payment (`PaymentAttempt`), lifecycle `scheduled | accepted | failed | cancelled | withdrawn`. *Entry*: the user's own payment in the host bill. *Overlay*: a stored mark on an entry. *Allocation*: the part of an attempt counted on a cycle. *Link*: what a correction resolved to, `one | several | same_email | none`. Claim kinds that report a failure are `failed`, `returned`, `cancelled`; there is no "reversed" claim kind. `past_due` is a statement-borne fourth "correction role" (`engine/facts.ts:171-173`) that never goes through payment matching.

---

## Group 1

### M01. Path of one correction claim

**Entry.** Claims arrive already parsed, as `DecideInput.events[].interpretations[].claims`; no mail parser is in `src/`. The exported entry is `decide` (`engine/index.ts:20`).

**Ordered path** (derived, and each exit observed unless noted):
1. `engine/decide.ts:168` `decide`: `refuseMalformed`, then `canonicalInput` (`engine/canonical.ts:124`), so the order claims are supplied in does not matter.
2. Each event's owner is resolved against the email's starting state (`resolveEvent`, `engine/owner.ts:164-174`) to build "units". Units are sorted by `compareUnits` (`decide.ts:101-111`; kind rank in `engine/claimOrder.ts:5`: statement, past_due, failed/returned, cancelled, received, scheduled, credit).
3. Per unit, the owner is resolved again against the state earlier units left (cached per event), then `decideUnit` (`decide.ts:589`) runs and `applyChanges` (`engine/state.ts:50`) folds its changes into the working state.
4. `resolveEvent` → `candidatesOf` (`owner.ts:106-134`): one candidate per active or broken binding interpretation; a biller account suffix can rule a bill out (`relate.ts:44`); an interpretation of an older or non-current binding revision is marked `earlier`. Then `resolveCandidateFor` (`owner.ts:200-209`) sends failed, returned, cancelled to `resolveCorrection` (`owner.ts:659-744`).
5. More than one candidate with a result gives owner `several`; none gives owner `none` (`owner.ts:171-173`).
6. `factsOf` (`decide.ts:259`) → `correctionFacts` (`decide.ts:502-525`): link; cycle open or closed (`isClosed`, `decide.ts:496-500`); coverage (a trial application of the changes, `:512-513`); target `scheduled_or_assumed` or `accepted` (`:511`); `dateKnown` (`:517-518`); `ended` (`:520-521`). With no single owner, `neutralFacts` (`decide.ts:309-332`) gives link none, cycle open, ended false.
7. First matching row of the outcome table (`rules.ts:216-219`).
8. `buildProposal` (`decide.ts:694-747`) produces changes, effects and cards. `decide` returns the proposals. Nothing in `src/` writes a proposal to the store; the last consumer of the effects and cards is the unbuilt application layer (`app/types.ts`).

**How the candidate set is built** (`resolveCorrection`), in stages:

| Stage | Line | What it does |
|---|---|---|
| Pool | `owner.ts:660` | the bill's attempts except `withdrawn` |
| Earlier sender | `:661-663` | keep attempts of that binding revision whose ordinary watch end covers the claim date |
| Identifier | `:664-666` | equal confirmation number **or** equal schedule ID; no amount, date or state test |
| Live over ended | `:668-669` | if any identified attempt is live, drop the ended ones |
| Amount and date, attempts | `:670-691` | **only if the identifier matched nothing**: equal amount, no conflicting confirmation number, date window by kind (M02) |
| Cancellation preference | `:694-695` | a cancellation that fits any `scheduled` attempt keeps only scheduled ones |
| Entries | `:698-708` | only in the no-identifier branch, not for an earlier sender, not when a scheduled attempt fits a cancellation; skips entries paired with an email attempt |
| Count | `:710-730` | exactly one → `one`; more → `several` |
| Same email | `:731-740` | only if nothing was found: a scheduled or received claim of this email that the correction names → `same_email` |
| Otherwise | `:741-743` | `none`, on the "home" cycle (`owner.ts:286-291`) |

**Later steps do not see every candidate earlier stages found.** Each filter discards: an identifier hit means amount/date candidates and entries are never collected; live-over-ended drops ended ones; the cancellation preference drops went-out attempts and all entries. Downstream sees only `link`, `attemptIds` and `paymentIds`; the single-payment path reads only `attemptIds[0]` (`decide.ts:430`).

**With an identifier vs without.** With a matching identifier: stages Pool, Earlier, Identifier, Live, Count. With none, or a non-matching one: amount/date and entries. A non-matching confirmation number still excludes attempts carrying a different number (`relate.ts:155-158`), not entries. A non-matching schedule ID excludes nothing.

**Exits** (all verified-and-trusted unless said; line numbers in `rules.ts`):

| Situation | Rule | Changes | Bill effect | Shown |
|---|---|---|---|---|
| Owner none: no bound binding; earlier sender with no match (`owner.ts:731`); the one match has no allocation (`:713`); no occurrence (`:742`) | `R6.no_owner` :81 | none | none | nothing |
| Unverified or probation, owner not none | `R5.review` :76-79 | none | none | card `failure_unverified` {didnt_go_through, did_pay}; `payment_needs_review/medium` |
| Several payments, or several bills | `R6.several` :82-89 | none | none | card `which_payment_failed` {didnt_go_through, reject}; review event |
| `same_email` | `R6.same_email` :90-93 | none | none | nothing |
| One, already failed/cancelled | `R6.already_ended` :94-97 | `attach_evidence` (attempt only; nothing for an entry; `decide.ts:706-711`) | none | nothing |
| One, date cannot be placed | `R6.date_unknown` :98-104 | none | none | `which_payment_failed` card; review event |
| One, cycle closed, uncovered | `R6.failed.reopen` :104-107; `R6.cancelled.reopen` :126-130 (target scheduled/assumed); `R6.cancelled.accepted` :131-134 | status failed/cancelled with `endedOn`; reverse allocations; failed overlay if paired or an entry; `unclose` (`decide.ts:754`); end hold | owed again | event `payment_reopened/high`; no card |
| One, cycle closed, still covered | `R6.failed.correct` :108-111; `R6.cancelled.correct` :135-138 | same, no unclose | stays paid | `payment_corrected/medium`; no card |
| One, cycle open | `R6.open.alert` :139-145 | status, reverse, overlay, end hold | the payment stops counting | `payment_failed/high`; no card |
| None, cycle open | `R6.open.alert` | end hold only if one is set | none | `payment_failed/high`; names no payment |
| None, cycle closed, failed/returned | `R6.failed.reconcile` :112-115 | none | none | `which_payment_failed` listing the cycle's accepted payments and entries |
| None, cycle closed, cancelled (and one/closed cases no row above takes) | `R6.not_contradicted` :146 | none | none | nothing |

Writers: `correctionChanges` `decide.ts:397-417`; entry form `:420-425`; `correctionOutcome` `:1126`; `endHold` `:560`.

**Tests that pin each exit** (enumerated by searching rule IDs in tests): several `outcomeTable.test.ts:241`, `reviewCycle18.test.ts:2482,2691,3824,4011,4173,4242`; same_email `reviewCycle18:1759,1777,2564,2579,3242,3282,3398,3748,4216`; already_ended `reviewCycle18:1158,2549,3242,3841,3934-5`; date_unknown `reviewCycle17:69`; failed.reopen `decideCorrections:44,148,264,311,392`, `decideCombined:61-62`, `reviewCycle18:964`; failed.correct `decideCorrections:356`, `decideCombined:64-72`, `reviewCycle18:2994-2998,3241,3465`; failed.reconcile `decideCorrections:237`, `reviewCycle18:964,3146,3166,3180,3803,3882,3900`; open.alert `decideCorrections:70` and many in `reviewCycle18`; no_owner `reviewCycle18:4006-4008`; cancelled.reopen `decideCorrections:203-226` (seeded `assumed` payment); cancelled.accepted `reviewCycle18:3241,3461,3873`; cancelled.correct `reviewCycle18:3242,3465`; not_contradicted `decideStatements:248`, `outcomeTable:239`; R5.review `decideCorrections:119`.

**Surprise.** `R6.cancelled.reopen` needs an `assumed` (or closed-cycle scheduled) target. No engine change creates a source `assumed` attempt: the `autopay_assumed` case returns with no changes (`decide.ts:742`, enumeration of every `create_attempt`: `decide.ts:883, 989`).

**Coverage.** `engine/{decide,owner,relate,rules,facts,state,canonical,claimOrder,allocation,combine,replay,index}.ts`, `app/types.ts`, test search by rule ID. Parser and application layer: absent from `src/`.

### M02. When a recorded payment is a candidate, with no identifier

**Conditions** (all must hold):

| Condition | Attempts | Entries | Source |
|---|---|---|---|
| Bill | the candidate binding's bill; any cycle | same | `owner.ts:660, 700` |
| Account | only through the binding and the biller-account suffix (whole bill in or out). Funding identifiers of the payment are not compared | same | `owner.ts:122`, `relate.ts:44` |
| Amount | exact cents equal to the claim's usable amount; no usable amount → identifier only | amount as corrected by overlays | `owner.ts:671, 686`, `:699-706` |
| Number | no conflicting confirmation number | not tested (entries carry none) | `relate.ts:155-158` |
| State | not `withdrawn`; `scheduled`, `accepted`, `failed`, `cancelled` all eligible | standing or failed both eligible | `owner.ts:660, 683-684` |
| Origin | `failed/cancelled` with source `scheduled` is treated as never gone out; any other source as gone out | not paired with an email attempt | `:683-684, 698-705` |
| Verification | does not change the candidate set; it changes the outcome (R5) | | `rules.ts:76-79` |
| Sender | earlier revision: same revision and claim date ≤ ordinary watch end; no entries | excluded | `:661-663, 698` |

**Which claim date is compared.** Only `claim.effectiveDate`, a required field (`records/records.ts:108`). `dateMeaning` (`payment | scheduled | statement | due | sent`) never changes which date is read; it selects the window's end (`relate.ts:149-152`) and can make `dateKnown` false (`decide.ts:517-518`). No received time is compared. The specification says a parser uses a payment date, else the email's Date header marked "sent" (`02-Detection-and-trust.md:229`); that parser is not in `src/`.

**Window ends** (`P` = payment date, `C` = claim date, `S` = scheduled date):
- Ordinary end `watchEndsFor` (`relate.ts:114-131`): `min(max(next cycle's window opening, P+14), P+35)`; `P+35` if there is no later occurrence.
- Window opening (`relate.ts:80-96`): that cycle's stored `statementDate`; else a provisional date (due − 21 days monthly, or 0.7 × cycle days), pushed to the day after the previous cycle's last counted payment if that cycle is settled and that is later.
- Correction end `correctionWatchEnd` (`relate.ts:136-142`): the later of the ordinary end and the same formula using the provisional opening. It is used only for `failed`/`returned` with `dateMeaning: 'payment'` from the current sender (`relate.ts:149-152`).

**Table.** Every bound is inclusive.

| Candidate | Claim kind | First claim date | Last claim date | Lines |
|---|---|---|---|---|
| Went-out attempt | failed, returned (payment-dated, current sender) | P | correction end | `owner.ts:678-679, 687` |
| Went-out attempt | cancelled; or failed/returned not payment-dated | P | ordinary end | same; `relate.ts:149-152` |
| User's entry | as the two rows above | entry date | same two ends | `:696-708` |
| Scheduled attempt | failed, cancelled | S − 35 | S + 35 | `:666, 689-690` |
| Scheduled attempt | returned | **S** | S + 35 | `:689-690` |
| Ended, had gone out (source not `scheduled`) | as went-out | P | same formula, recomputed now | `:683, 687` |
| Ended, never gone out (source `scheduled`) | as scheduled | as scheduled | as scheduled | `:684, 690` |
| Ended entry | as entry | same | same, recomputed now | `:699-708` (no ended filter) |
| `assumed` accepted attempt (no writer) | as went-out | (derived) | (derived) | `:683` |
| `withdrawn` (no writer) | none | never | never | `:660` |

**Worked, payment of Oct 8** (observed by scanning every claim date from −60 to +60 days, `raw/m02.txt`):

| World | Went-out or entry: failed/returned payment-dated | cancelled, or sent-dated failed/returned |
|---|---|---|
| November statement Oct 12 stored | Oct 8 … **Oct 25** | Oct 8 … **Oct 22** |
| No November statement | Oct 8 … Oct 25 | Oct 8 … Oct 25 |
| No later occurrence | Oct 8 … Nov 12 | Oct 8 … Nov 12 |

With the statement: ordinary end = max(Oct 12, Oct 22) = Oct 22; provisional opening of the Nov 15 cycle = Oct 25, so correction end = Oct 25.
Scheduled for Oct 8 (all worlds, live or ended): failed/cancelled Sep 3 … Nov 12; returned Oct 8 … Nov 12.

**Do bounds, eligibility or count depend on other payments? Yes.**
- Bounds: with no November statement and a second October payment of $50 dated Nov 1, the live Oct 8 payment is a candidate through **Nov 2**, but once it is ended it is a candidate only through **Oct 25** (observed). The reason is that the next cycle's opening is read from whether October is settled and from its last counted payment (`relate.ts:80-96`). The ended payment is therefore not matched "as it was before it ended" in that world (compare the A22 text, M04).
- Eligibility and priority: a live identified attempt removes ended ones; a fitting scheduled attempt removes others for a cancellation; pairing removes an entry.
- Count across bills: several bindings with a result give owner `several`.

**How a later stored statement changes a bound.** It sets the next cycle's opening, which moves the ordinary end anywhere in [P+14, P+35]. It can shorten the cancelled or sent-dated window (Oct 25 → Oct 22 here). For payment-dated failed/returned it can only lengthen it, never below the provisional result. Scheduled bounds do not depend on statements.

**Coverage.** `owner.ts:659-744`, `relate.ts:44-182`, `records/records.ts` claim schema; scan over 4 worlds × 6 candidate kinds × 5 claim forms (`scripts/m02.test.ts`).

### M03. Every site that decides "same payment"

Enumerated by searching `engine/` for amount equality, identifier equality and date distance.

| # | Site | Test | Stored first → read second |
|---|---|---|---|
| 1 | `resolveCorrection` attempts `owner.ts:664-695` | number or schedule ID; else amount + window (M02) | attempt → correction |
| 2 | `resolveCorrection` entries `:698-708` | amount, entry date ≤ C ≤ end | entry → correction |
| 3 | `namesScheduled` `owner.ts:310-318` | schedule IDs if both; else numbers if both; else amount **and same date** | same-email notice ↔ correction (`:732-735`); stored unmatched correction → notice (`decide.ts:353-366`) |
| 4 | `namesReceived` `owner.ts:326-334` | numbers if both; else amount, receipt ≤ C ≤ watch end | same-email receipt ↔ correction |
| 5 | Receipt by number `owner.ts:473-485` | equal number; live wins over ended; no date test | attempt → receipt |
| 6 | `samePaymentAsAttempt` `relate.ts:161-174` | amount, no conflicting number; scheduled/assumed: receipt in [S−2, S+5 banking days]; accepted: within 5 days | attempt → receipt |
| 7 | Receipt vs ended attempt `owner.ts:487-489` | amount, no conflict, within 5 days | ended attempt → receipt |
| 8 | Receipt vs reported failure `owner.ts:509-520` (`watchedAt` `:361-364`) | equal number; or amount, not both numbered, and (receipt ≤ failure ≤ end for the receipt, or receipt 1 to 5 days after the failure) | unmatched correction → receipt, and same-email |
| 9 | Receipt vs entry `owner.ts:521-555` | amount, within 5 days | entry → receipt |
| 10 | `resolveScheduled` `owner.ts:599-641` | named by schedule ID or number (ended named → that payment); else scheduled: amount + same date; accepted: amount + 5 days; else entry amount + 5 days. A changed named schedule (not sent earlier) reschedules | attempt or entry → notice |
| 11 | Entry ↔ email attempt pairing `combine.ts:203-234` | link, else amount within 5 days | either |
| 12 | `pairOf` `decide.ts:391-395` | stored link, else pairing 11 | used when a correction writes |
| 13 | Email copy (`R1.copy`, `rules.ts:53-55`) | `copyOf` supplied from outside | n/a |
| 14 | Credit matching (`resolveCredit`) | refunds, not corrections | n/a |

No site compares a new correction with an earlier stored correction. A second notice of one failure is caught only through the payment's ended state (`R6.already_ended`). Two failures with nothing stored produce two separate alerts (observed).

**Equal amounts, no identifier.** *k* = date of the second minus date of the first. "Same" means related to that payment or claim. Observed rows are from `raw/m05.txt` (`dist` lines), nov world unless said; rows marked D are derived.

| First → second | k=0 | +1 | −1 | +2 | −2 | +30 | −30 |
|---|---|---|---|---|---|---|---|
| receipt → failed (site 1) | same | same | no | same | no | no (1cyc: same) | no |
| entry → failed (2) | same | same | no | same | no | no (1cyc: same) | no |
| scheduled → failed (1) | same | same | same | same | same | same | same |
| scheduled → returned (1) | same | same | no | same | no | same | no |
| scheduled → receipt (6) | same | same | same | same | same | no | no |
| receipt → notice (10) | same | same | same | same | same | no | no |
| entry → notice (10) | same | same | same | same | same | no | no |
| notice → notice (10, D) | same | no | no | no | no | no | no |
| receipt → receipt (6, D) | same | same | same | same | same | no | no |
| failed (unmatched) → receipt (8) | same (kept) | same (asks) | same (kept) | same (asks) | same (kept) | no | same (kept) |
| failed (unmatched) → notice (3) | same | no | no | no | no | no | no |
| same email, failed + notice (3); k = notice vs failure date | same | no | no | no | no | no | no |
| same email, failed + receipt (4); **k = failure − receipt** | same | same | no | same | no | no (1cyc: same) | no |
| entry ↔ email pairing (11, D) | same | same | same | same | same | no | no |

**Pairs of sites that disagree on one accepted input:**
1. *Receipt/notice pair.* Sites 6 and 10 use different windows. A payment dated 3 to 5 days before notice date S: receipt read first then notice → one payment (site 10, ±5); notice first then receipt → two (site 6 allows only S−2 onward). Also receipt 6 to 8 days after S (S = Oct 8, five banking days reach Oct 16): notice first → one; receipt first → notice not merged.
2. *Notice Oct 23, failed Oct 25.* Notice first: site 1 ties them (±35). Failure first: site 3 requires the same date, so the notice is recorded as a live scheduled payment.
3. *Failed Oct 7, receipt Oct 8.* Failure first: site 8 relates them (asks "after return"). Receipt first: site 1 does not tie (claim precedes payment) and the correction goes to reconcile or alert.
4. *Same email vs separate emails.* A receipt and a failure in one email 1 day apart the "wrong" way are unrelated for site 4, while site 8 relates the same pair within the same decision (observed: `R6.open.alert` + `R9.ask`).

**Coverage.** `engine/owner.ts`, `relate.ts`, `combine.ts`, `decide.ts`; signed distances −36…+36 probed in both worlds (`scripts/m05.test.ts`).

### M04. What the governing texts state

`03` = `context/specs/BillTap-Email-Payment-Detection/03-Decisions-and-scheduling.md` (same folder for 00, 01, 02, 05, 07). Notes = `/home/claude/ep-ref/S3-DESIGN-NOTES.md`.

**Relating a failure or return to a payment**

| Where | Statement (condensed) | Payments named |
|---|---|---|
| 03:15 | An attempt is one transfer that several claims describe; a hand-marked payment is an attempt; failed and cancelled are final and keep their date | attempt (any), user-marked |
| 03:16 | On failure or cancellation, allocations are reversed, not deleted | allocations |
| 03:28 | "Same payment": same confirmation number; receipt/receipt within 5 days; receipt vs scheduled from 2 days before to 5 banking days after | accepted, scheduled, assumed |
| 03:31-32 | Failed, returned, past-due, cancellation claims are always evaluated on their own; a weak link never suppresses one | |
| 03:122 | A return, failure or cancellation that identifies a payment reaches existing attempts in any cycle, including earlier binding revisions | attempts |
| 03:133 | An earlier sender is read for corrections to its own payments until their watch ends; never creates one | its payments |
| 03:155 | Watch lasts to the later of next window opening and 14 days after the mark, never over 35 | Auto, assumed, recorded, manual |
| 03:157 | Matched by confirmation number, or by amount and date "when exactly one accepted payment fits"; failed is final; a later tied receipt on or before the failure is kept as evidence, after it asks; an untied receipt is a new payment | **accepted** |
| 03:159 | Same effective date for a return and a receipt of one attempt: the return wins, whichever arrived last | attempt |
| 03:160-161 | A statement never marks a payment failed; only a verified return tied to a payment, or the user, does. A return dated after a statement adds back; sent-dated after it, cannot be told | |
| 05:278 (CYC-33) | A $75 return against a closed cycle whose only payment was $89.99: reconcile, with "None of these" | |
| 05:283, 342, 343 | A return naming the confirmation number reopens; a late failure of A does not reopen a cycle B covers (also MN-04, 05:441) | |
| 05:376, 380, 381 | Late receipt never restores a returned attempt | |
| 05:440, 504 | Corrections are never skipped as duplicates (MN-03); a failed or cancelled payment is never counted paid again (MN-67) | |
| Notes §4, ~297-303 | Candidates: the bill's attempts; linked by number (or schedule ID for a cancellation), else "accepted (or, for a cancellation or failure of a scheduled payment, scheduled)" attempts of equal amount dated on or before the claim within 35 days | accepted, **scheduled** |
| Notes A19(1) | A failure or cancellation also matches a scheduled payment of equal amount within 35 days **either side** | scheduled |
| Notes A21 | Accepted (email or user) within its watch period; scheduled within ±35; an entry paired with an attempt counts once; receipts tie to reported failures 35 before to 5 after (superseded by A23(3)) | accepted, user, scheduled |
| Notes A22(1) | An ended payment is matched as before it ended: gone-out by its watch period, never-out within ±35 | ended |
| Notes A23(2),(3) | A return ties only to a payment whose date has come; receipt/failure ties use the stored-payment watch rule "so the order the two are read in decides nothing" | scheduled |
| Notes A31(1) | A cancellation of an accepted payment is that payment's failure for the date test | accepted |

**More than one payment, and asking**

| Where | Statement |
|---|---|
| 03:29 | Possible match: ask when it could belong to more than one payment |
| 03:47-49 | One accepted payment → Reopen or Correct; more than one, or none on a closed cycle → Reconcile |
| 03:52 | Any correction on an open cycle → Alert (listed after the Reconcile line; the first matching rule decides, 03:39) |
| 03:69 | Reconcile asks which payment, with "None of these"; nothing changes until answered |
| 03:158 | An ambiguous failure reconciles |
| 03:162-163 | Unverified or probation → Review; "It didn't go through" reopens as the user's decision; "I did pay" resolves that claim only |
| 01:52-53, 113 | A verified failure marks that payment failed; when unclear which, ask which, showing candidates |
| 00:70, 72; 03 principles | The user is the fallback, never guess; asking beats being wrong |
| 07:271 | "Which payment failed": a payment, or none of these |

**Order of arrival**
- 03:21: "Arrival order never decides what happened to the money."
- 03:39: order among claims **of one email**: statement, past-due, failed or returned, cancellation, received, scheduled, credit.
- 03:159 (same day, return wins); 00:68 (same email, rules and stored verdict give the same result; a verdict is never recomputed).
- 05:99 requires generated orderings in testing.
- 08_HANDOFF:418-426 (DD-26): only open decisions (asked, held, noticed, reviewed) with changed inputs are re-decided; never applied, rejected, resolved or ignored ones.
- `D-014.md` (coordinator proposed rule): a dated $0.00 statement closes a cycle only if the cycle owes nothing as of that date, so that statement-first and failure-first orders agree.
- Same-email claims: notes A17(1) (`same_email`, kept as evidence), A18(2) (names a scheduled claim by ID/number, or amount and same date), 05:381.

**Does a scheduled payment count as a possible match?** 03:47-48 and 03:157 speak only of an accepted payment; 03:49 and 03:158 say "payment" without qualification; 03:122 says existing attempts (which 03:15 includes scheduled ones in); 03:51 names cancellation of scheduled or assumed; 05 ROLE-09 (05:231) has a cancelled scheduled payment alerting. Only the design notes (§4, A19, A22, A23) state that a failure or return can match a scheduled payment. No text says whether a scheduled payment and an accepted one that both fit make the claim ambiguous, except through the general "more than one payment" wording.

**Statements that differ for the same situation** (reported, not resolved):
1. Match set: 03:157 "exactly one accepted payment" vs notes §4/A19/A21, which add scheduled payments.
2. Date direction for scheduled: notes §4 "on or before the claim, within 35 days" vs A19(1) "within 35 days either side" vs A23(2), which limits returns to dates that have come.
3. 03:157 ties a later receipt "by amount and a date within 5 days of the payment"; notes A21(2) used a −35/+5 window for reported failures and A23(3) replaced that with the watch rule.
4. 03:21 says arrival order never decides; DD-26 says an applied or ignored decision is never re-decided. No text states how a correction already decided with no payment applies to a payment recorded afterwards, apart from A21/A23 (receipts and notices read later).
5. A22(1) "matched as it was before it ended" vs the code's recomputed window (M02). This is a text/code difference.

`context/CONTRACTS.md` has no statement on matching corrections (searched `fail|return|correct|revers`; the hits at lines 84, 97, 114, 139 are unrelated).

**Coverage.** Specs 00, 01, 02, 03, 05, 07; CONTRACTS.md; 08_HANDOFF; 04_DECISIONS (DD-26); notes §4 and §11 (A1 to A31); D-014. Specs 04 and 06 were not searched line by line.

---

## Group 2

### M05. Every writer of a scheduled payment's state

Enumerated from every `Change` constructor in `engine/` (`grep "kind: '<change>'"` over `decide.ts`, `displace.ts`); applied in `state.ts`.

| Operation | Entry and precondition | Before → after | Records |
|---|---|---|---|
| Create | notice, `decide.ts:988-997`: verified, single owner, amount, scheduled date, "current" (no same-email or reported correction names it, `:353-366`) | → `scheduled`/source `scheduled` | attempt; allocation; hold if `R8.pending` (`set_hold` is a no-op in `applyChanges`, `state.ts:172-174`) |
| Keep as evidence | same notice again (`R8.same_payment`), `decide.ts:706-711` | unchanged | `evidenceIds` |
| Confirm | receipt, `R9.same_payment` with `confirms_scheduled`, `decide.ts:846-865` | source → `reported`, lifecycle → `accepted` (`state.ts:106-114`) | attempt; allocation if none live |
| Change date/amount | later-sent notice naming it, `decide.ts:970-985` (`owner.ts:619-622`) | amount, date, `noticeSentAt` overwritten; old allocation reversed; re-allocated only if single and current | attempt; allocations; hold |
| End | failed/returned/cancelled with link one, `decide.ts:397-417` | → `failed` or `cancelled`, `endedOn` | attempt; allocation reversed; overlay if paired |
| Move / suspend allocation | `displace`, `displace.ts:40-117` (host replaced an occurrence; caller unbuilt) | attempt unchanged | reallocate or suspend; cycle state; possible `displaced_payment` card |
| Statements | `statementChanges` | cycle closures and holds only | no attempt change |
| Time | none | | |
| Rules or templates change | `reevaluate`: specified (DD-26), declared `app/types.ts:185`, not built | | |
| Replay | `replay.ts:26-70` | pure; writes nothing | |
| User actions (undo, remove, pick, reject …) | declared only (`app/types.ts`), no implementation | | |
| Expire, remove, withdraw | no writer (`withdrawn` is read, never written) | | |

**Age with no further email or action** (observed, `raw/m05.txt`; scheduled for Oct 8). At 1, 7, 35 and 90 days it is still `scheduled`/`scheduled`. `cycleFacts`/`combineFacts` take no "today": the live allocation stays in the combined view's `scheduled` amount (`combine.ts:311-315`), the cycle stays open owing 10000, and no payment row appears.

| Reader | 1 day | 7 days | 35 days | 90 days |
|---|---|---|---|---|
| failed or cancelled | ties (ends it) | ties | ties | no (36+ does not): alert on Nov, stays scheduled |
| returned | ties | ties | ties | no |
| receipt, nov world | confirms (≤8 days) | confirms | asks `two_cycles` (from 9 days) | asks |
| receipt, 1cyc world | confirms | confirms | records a **second** payment, scheduled one stays (from 9 days) | same |
| same notice again | evidence | evidence | evidence | evidence |

A claim dated before S: failed/cancelled tie from S−35; returned never ties without an identifier. With an identifier, dates are ignored (a cancellation dated Dec 30 ties by schedule ID; a return dated before S ties).

**Other observed transitions.** Reschedule where two cycles could own the new date leaves the attempt `scheduled` with only a reversed allocation (in no view). An older-sent change is ignored; an unverified change is a Notice that changes nothing. Ended then the same notice without an ID → a **new** live scheduled payment; with the same schedule ID → kept as that ended payment. Two notices, same amount and date: merged, even with different schedule IDs; different confirmation numbers → two payments.

**Can anything leave `failed`/`cancelled`?** No engine path does (derived): no resolver yields `confirms_scheduled` for an ended attempt, a second correction stops at `R6.already_ended`, and a notice naming it is kept as evidence. `applyChanges` itself has no guard: `attach_evidence` with `upgrade` (`state.ts:106-114`) or `set_attempt_status` (`:116-123`) would overwrite an ended attempt if a caller supplied them.

**Surprise.** A scheduled payment never expires, including in the view.

**Coverage.** `engine/{decide,state,displace,combine,owner,replay}.ts`, `app/types.ts`; `scripts/m05.test.ts`.

### M06. Stored shapes

**`PaymentAttempt`** (`records/records.ts:112-118`). No state history; each field holds the latest value.

| Field | Optional | Meaning | Producer | Readers |
|---|---|---|---|---|
| id | no | identity | `create_attempt` | everywhere |
| billId, bindingRevision | no | owner bill, sender revision | create | pools, earlier-sender filter |
| revision | no | store version | store (`store/effects.ts:36-45`) | staleness |
| amountCents, effectiveDate | no | amount, payment or scheduled date | create, reschedule | all matching, combined view |
| source | no | `scheduled,reported,recorded,assumed,manual` | create (`scheduled`,`reported`), upgrade | `owner.ts:683-684`, `combine.ts:316`, `decide.ts:511` |
| lifecycle | no | `scheduled,accepted,failed,cancelled,withdrawn` | create, upgrade, set_status | matching, view |
| withdrawnBy | yes | undo/remove | none in engine | `combine.ts:41, 310` |
| linkedPaymentId | yes | paired entry | set_status when paired | `combine.ts:320-327`, `owner.ts:699`, `decide.ts:393, 406, 630` |
| endedOn | yes | the correction's effective date | `decide.ts:404` → `state.ts:119` | `combine.ts:102,158,321,326`; `owner.ts:372,482,516` |
| confirmationNumber, scheduleId | yes | identifiers | create; attach adds a number if none | matching |
| firstShownAt | yes | shown time | none in engine (`markShown` unbuilt) | store bookkeeping only |
| evidenceIds | no | observations, append order, untagged | create, attach, reschedule, set_status | no decision logic reads it |
| noticeSentAt | yes | sent time of the governing notice | create, reschedule | `owner.ts:620` |

**`Overlay`** (`:119-122`): id, billId, paymentId, evidenceIds, amountCents?, effectiveDate?, status? (`confirmed|failed`), failedOn?, decisionId (nullable; the engine always writes null, `state.ts:204-206`, and nothing in `src/` sets it). A new overlay copies an older one's corrected amount and date (`state.ts:207-214`).
**`Allocation`** (`:123-126`): id, billId, attemptId, occurrence, amountCents, reversedAt?, suspendedAt?, mergedAt?.
**`Decision`** (`:134-152`): id, billId?, occurrence?, subject, revision, ruleId, rulesVersion, templateDigest?, current, owner? (`existing_attempt{attemptId} | owner{binding,occurrence,early} | candidates{options} | none`, `:64-75`), candidates, acceptedSigner?, ownerLocator?, outcome, result, reasons, inputs (JSON: facts and pre-state), contentDigest, supersedes?, userAssertion?, decidedAt. **No code in `src/` turns a proposal into a stored Decision**; the store is a generic transaction layer.
**`Card`** (`:153-158`): id, kind, decisionId, decisionRevision, billIds, occurrences, cycleRevisions, hostFingerprints, attemptRevision?, bindingRevision?, actions, state, wording. **No payment or attempt list.**
**`MonitoringEvent`**: effectId, seq, kind, priority, billId, occurrence?, decisionId, createdAt. No payment reference.

**What is written per exit**

| Exit | Payment records | Also in the proposal |
|---|---|---|
| one, attempt | lifecycle, endedOn, evidenceIds, linkedPaymentId?; allocations reversedAt; overlay if paired; cycle closure cleared on reopen | effect |
| one, entry | failed overlay with failedOn, evidenceIds | effect |
| already ended | evidenceIds (verified, attempt only) | none |
| several / reconcile / review | nothing | card, effect |
| none + alert | nothing (hold end only) | effect |
| same_email, not_contradicted, no_owner | nothing | none |

**From stored fields alone**

| Question | Answer |
|---|---|
| Ended while scheduled vs after it went out? | Yes by `source` (`scheduled` vs `reported`) with an ended lifecycle. **No** if a receipt had confirmed it first: the upgrade rewrote `source` to `reported`. Entries: overlay only |
| Date ended vs date the change was made? | `endedOn` is the claim's effective date, whatever its meaning (the meaning is not on the attempt). The change time is only `Allocation.reversedAt` (device clock) and `Decision.decidedAt`; a scheduled attempt with no live allocation, and an Overlay, carry none |
| Which claim ended it? | Not from the payment: `evidenceIds` mixes all evidence with no tag. A persisted Decision (ruleId, owner, inputs) could, but its writer is unbuilt |
| Tied correction vs tied to none? | Not from payment records for none/several/same_email (nothing is written). From a Decision: `inputs.facts.link`. `owner.kind: 'owner'` covers an entry tie, none and same_email alike |
| Which payments a question offered? | Only in the engine `CardSpec.attempts/payments` (`engine/types.ts:228-244`); neither stored nor public Card has them (recoverable only by recomputing from stored inputs) |

**Lost on a later write.** Reschedule overwrites amount, date, `noticeSentAt`; upgrade overwrites `source` and `lifecycle` (losing "began as scheduled"); set_status overwrites lifecycle and `endedOn`.

**Coverage.** `records/records.ts`, `store/{effects,kernel}.ts`, `engine/{state,types,decide}.ts`, `app/types.ts`; field-name searches for readers, non-test files.

### M07. Receipt for a payment already ended

**Date comparisons on this path, all inclusive:** receipt ≤ `endedOn` → `failed_on_or_before`, else `failed_after` (`owner.ts:452-453`; every date must be defined and satisfy it); near = |receipt − payment date| ≤ 5 (`:487-489`); reported-failure test (`:509-520`). Number match ignores dates (`:473-485`).

**Rules** (`rules.ts:180-183, 169-201`): `R9.kept_as_evidence` (relation `failed_on_or_before`): outcome ignore, **no change, no card, and no evidence attached**. `R9.ask` with `failed_after`: card `receipt_after_return` {record, reject}, no change (`decide.ts:931-932`). Untied: `R9.auto` or `R9.ask`.

**Grid run** (observed, 1326 runs, `raw/m07-grid.txt`): payment dated (or scheduled) Oct 8; correction C ∈ {Oct 9, 12, 20}; receipt at C−1, C, C+1, Oct 13, 14, 25; failed/returned/cancelled; nov and 1cyc; identifiers: none, number on payment+receipt, on all three, different number on the receipt.

Correction exit first:

| Ended payment | failed/returned | cancelled | State after |
|---|---|---|---|
| gone out (receipt) | `R6.failed.reopen` | `R6.cancelled.accepted` | failed/cancelled `reported`, owed 10000 |
| user's entry | same | same | failed overlay, owed 10000 |
| scheduled then confirmed | same | same | failed/cancelled `reported`, owed 10000 |
| scheduled, never gone out | `R6.open.alert` | `R6.open.alert` | failed/cancelled `scheduled`, owed 10000 |

Then the receipt (identical for the three claim kinds, 0 of 442 cells differ; the ended payment never changes):

| Identifiers | Receipt date | Rule | Records | Owed (Oct) | User |
|---|---|---|---|---|---|
| none | within 5 days of Oct 8, ≤ C | `R9.kept_as_evidence` | none | 10000 | neither |
| none | within 5 days, > C | `R9.ask` | card | 10000 | asked `receipt_after_return`, naming the payment |
| none | more than 5 days from Oct 8, nov world | `R9.ask` | card | 10000 | asked `two_cycles` |
| none | more than 5 days, 1cyc | `R9.auto` | **new accepted payment**, allocation | 0 | told (`payment_row` undo/remove). This includes a receipt dated **before** C |
| number matches | any, ≤ C | `R9.kept_as_evidence` | none | 10000 | neither |
| number matches | any, > C | `R9.ask` | card | 10000 | `receipt_after_return` |
| different number, nov | before Oct 12 (Nov window not yet open) | `R9.auto` | new payment | 0 | told |
| different number, nov | Oct 12 on | `R9.ask` | card | 10000 | `two_cycles` |
| different number, 1cyc | any | `R9.auto` | new payment | 0 | told |

The scheduled-never-out and gone-out cases give the same receipt results.

**Tests** (enumerated by searching `kept_as_evidence|failed_after|receipt_after_return|failed_on_or_before`): `decideOutcomes.test.ts:672-690` (S-33: same date kept), `:693-730` (S-34: before kept; numbered after asks; card asserted near `:728`); `reviewCycle17:93-103` (failed entry, within 5 days, kept); `reviewCycle18:1643-1710`, `:3748-3987`, `:4013-4314`; `reviewCycle1:105`.
**No test found** for: a cancelled never-gone-out scheduled payment then a receipt; scheduled-then-confirmed, ended, then a receipt; a receipt more than 5 days from the payment but on or before the failure date (the auto-record row). This is from searching names and assertions, not from coverage instrumentation.

**Coverage.** `owner.ts:420-575`, `rules.ts:169-201`, `decide.ts` receipt cards; `scripts/m07.test.ts`.

### M08. Notices and receipts read after stored corrections

**The set.** `EngineState.reportedFailures` (`engine/types.ts:61-78`) is an input. **Nothing in `src/` builds it**; `decide.ts:74` only passes it into the stored context, `canonical.ts:120` sorts it, `replay.ts:72` shape-checks it. The membership rule is the type's comment.

| Condition (all of), `types.ts:61-69` |
|---|
| failure, return or cancellation within 35 days of its effective date, for the candidate bill |
| its decision had one owner; that sender was and still is current |
| signature accepted; sender not on probation |
| no payment on record that it tied to |
| inbox or spam; includes ones decided `R6.same_email`; trash, copies, set-aside excluded |

**By exit** (from that rule; the last two columns of reasoning are mine):

| Exit when read | In the set? | Why |
|---|---|---|
| `R6.open.alert`, link none | yes | tied to nothing |
| `R6.failed.reconcile` | yes | link none |
| `R6.not_contradicted` (link none) | yes | |
| `R6.same_email` | yes | named in the rule |
| `R6.open.alert` link one, `failed.*`, `cancelled.*`, `already_ended` | no | tied |
| `R6.date_unknown` | no | tied (link one), although nothing was changed |
| `R6.several` | no | owner is `candidates`, read here as not "one owner" (interpretation) |
| `R5.review` | no | unverified or probation |
| `R6.no_owner` | no | no owner |

**Consumers and tests applied.**
- Notice: `scheduledFacts` (`decide.ts:353-366`) checks same-email corrections and every member with `namesScheduled`. Pass → `current: false` → `R8.notice`, **nothing recorded**. Fail → recorded as usual. (A notice that matches a known payment is that payment first, `owner.ts:594-631`.)
- Receipt: `reportedFailuresOf` (`owner.ts:342-347`) joins same-email corrections and members; test at `:509-520` (M03 site 8). It is reached only after no number match and no live or withdrawn same-payment attempt. Pass → relation from the dates: kept as evidence (receipt ≤ failure) or `receipt_after_return` ask naming no payment. Fail → entry matching, then new payment.
- Corrections and credits do not read the set.

**Observed** (`raw/m08.txt`): after an alert with link none, a same-date notice is not recorded and, in 1cyc, a different-date one is recorded live; receipts up to the failure date are kept, later within 5 days ask. After a reconcile (correction Oct 7, payment Oct 8) later receipts auto/ask/merge with the stored payment. After `R6.several`, a review, or probation the set is empty and later notices and receipts are handled as if no correction existed. After a tied reopen, a later 1cyc notice is recorded as a new scheduled payment; a receipt near the ended payment is kept; other receipts are recorded as new (1cyc) or asked (two cycles).

**Reconsidering a stored correction's tie: none found** (excluded within `src/`). Searches: the only writer of an ended status from a claim is `decide.ts:403` (`grep set_attempt_status`); `reportedFailures` has only the users above; `DecideInput`/`EngineState` carry no Decision records, so no engine step can read an earlier correction's decision; `grep decide\(` finds only `decide.ts` itself and `replay.ts:59`. The specification's `reevaluate` would re-decide only open decisions (reconcile, review) and is not built.

**Coverage.** `engine/{decide,owner,types,canonical,replay}.ts`; `scripts/m08.test.ts`.

---

## Group 3

### M09. Histories by order and revision

**Script** `scripts/m09.test.ts` (with `harness.ts`); 244 runs per revision, all executed, none source-traced. Raw output `raw/m09-{cur,f91,baa}.json`. **One row per run** with exits, rule codes, payment states, October and November owed, and every alert or card with the payments it names: `raw/M09-runs.tsv`. **The appendix below lists every order grouped by identical final state.**

Labels: `R8` receipt Oct 8; `U8` the same as a user's entry; `N10-23` notice for Oct 23 (sent 3 days earlier); `F…` failed, `T…` returned, by date; `R23` receipt Oct 23. H1-id and H3-id put a shared schedule ID (`sched`) or confirmation number (`conf`) on the notice and correction only. With the harness's inputs, H2 and H3 are the same history, run once per kind. In the H1-id and H3-id variants the order payment, notice, correction differs from the table below: the identifier ties the correction to the notice's scheduled payment (`R6.open.alert`), the payment stays standing and Oct owes 0.

**Exit and output by order, at f982b89** (H1-H3 pattern, either kind):

| Order | Correction exit | Final | Shown |
|---|---|---|---|
| payment, notice, correction | `R6.several` | notice stays `scheduled` (Nov); payment stands; Oct owed **0** | card `which_payment_failed[payment, notice]` on Oct+Nov; review event; (receipt form also a `payment_row` card) |
| payment, correction, notice; or notice, payment, correction | `R6.failed.reopen` | payment failed Oct 25; notice not recorded; Oct **10000** | `payment_reopened/high@Oct` |
| correction before payment | `R6.open.alert` | receipt form: receipt kept as evidence, **no payment stored**, Oct 10000. Entry form: entry stands, Oct **0** | `payment_failed/high@Nov`, names none |

**Is the final state the same in every order, and where does it first diverge?** "First diverges" = the two-email subsets whose two orders already differ (`raw/m09pairs-*.json`).

| History | f982b89: states (receipt / entry); first diverging pairs | f91b06b: states; pairs |
|---|---|---|
| H1, H2, H3 (failed and returned) | 3 / 3; payment↔notice, payment↔correction | H1: 3/3; H2, H3: 2/2; payment↔notice only (receipt form: correction order changes output only) |
| H4 (notice Sep 22) | 5 / 4; all three pairs | 4/4; payment↔notice, notice↔correction |
| H5 (failed Sep 25, returned Oct 25) | 7 / 6 (24 orders); payment↔notice, payment↔returned, notice↔failed, notice↔returned | 5/5; payment↔notice, notice↔failed, notice↔returned |
| H6 (H1 + receipt Oct 23) | 5 / 5; payment↔notice, payment↔returned, payment↔R23 (returned↔R23 changes output only) | 7/7; payment↔notice, payment↔R23 |
| H7 (no notice) | 2 / 2; payment↔correction | **1 / 1: order-independent** |
| H1-id, H3-id (sched and conf alike) | 3 / 3; payment↔notice, payment↔correction | 2/2; payment↔notice |

No history except H7 at f91b06b gives one state in every order.

**H4 detail** (f982b89, either kind): notice → correction → receipt ends the **never-confirmed Sep 22 scheduled payment** (also for `returned`), records the receipt, Oct 0.
**H6 detail:** October and November both owe 0 in 5 receipt-form and 6 entry-form orders. In each, the return ended nothing: either `R6.several` (a `which_payment_failed` card stays open beside a paid bill) or, in one entry-form order (T>U8>N>R23), an alert tied to nothing followed by R23 confirming the scheduled payment.

**f91b06b vs f982b89.** 170 of 244 runs differ (164 in state). At f91 the correction window for attempts and entries is the ordinary end only (`ep-f91/src/engine/owner.ts:636-637, 723`), Oct 22 for the Oct 8 payment, so corrections dated Oct 23 or 25 never tie it: after payment first they give `R6.open.alert`, never a reopen. At f91, H1-H4, H7 and the ID variants owe (Oct 0, Nov 10000) in **every** order; only which scheduled or ended rows exist varies. H6 at f91 owes (0,0) or (0,10000).
**baa5d7c** (extra, not requested): 56 runs differ from f982b89, all receipt form with the correction read before the receipt: baa records the receipt as paid (`R9.auto`, Oct 0) where f982b89 keeps it as evidence (Oct 10000).

**Coverage.** Every order of every listed history, both forms, two or three revisions.

### M10. Scheduled payment, other payment, correction of equal amount

Observed by sweeping the scheduled date S from C−38 to C+38 around correction date C = Oct 25 (`raw/m10-ranges.txt`, `m10b-ranges.txt`). The other payment is Oct 8 (window for failed/returned Oct 8…25; cancelled 8…22). Offsets are S−C.

**Candidate bounds relative to S:** failed/cancelled S ∈ [C−35, C+35]; returned S ∈ [C−35, C].

**Only the scheduled payment** (failed; cancelled alike):

| S (nov world) | Result |
|---|---|
| ≤ Sep 19 (−36 and earlier) | `R6.open.alert`, tied to nothing; stays scheduled |
| Sep 20 … Oct 11 (−35…−14) | ties: ended, allocation reversed (`R6.open.alert`) |
| ≥ Oct 12 (−13 on) | **the notice is never recorded** in nov world (two open cycles, ambiguous: `R8.notice`); correction alerts, tied to nothing |

In 1cyc world: failed/cancelled tie for −35…+35, not at ±36; returned ties −35…0 and leaves the payment scheduled for +1 on.

**Only the other payment:** M02.

**Both, nov world, receipt form, failed claim:**

| Notice read first | Result | Receipt read first | Result |
|---|---|---|---|
| −38…−36 | reopen the payment; S stays scheduled | −38…−36 | same |
| −35…−25 | **`R6.several`** [S, payment], Oct 0 | −35…−23 | `R6.several` |
| −24…−15 (Oct 1-10) | receipt **merges into S** (`R9.same_payment`), which is then reopened (cancelled: alert tied to nothing) | −22…−12 (Oct 3-13) | notice merges into the payment; reopen |
| −14 (Oct 11) | `R6.several` | | |
| −13…+38 | notice not recorded; reopen the payment | −11…+35 | `R6.several` (scheduled stored on Nov) |
| | | +36…+38 | reopen the payment; S stays scheduled |

Entry form: notice-first several for −35…−14 (no merge), otherwise reopen the entry; other-first as the receipt column. Returned: the same ranges but several ends at offset 0; +1 on reopens the payment and S stays scheduled.
**Cancelled, both:** when S fits, it wins (`R6.cancelled.correct` if October stays closed by the payment, else `R6.open.alert` on a November S); the went-out payment is never offered.
**C = Oct 26** (one day past the payment's window): only the scheduled payment can fit.
**1cyc world:** a notice after a settling payment is not stored (`R8.no_owner`), so "both" arises only notice-first: failed several for −35…−25 and −14…+35, merge −24…−15; returned several −14…0.

**Two scheduled payments** (1cyc; S1 = C−2, S2 swept): both fit → `R6.several` [S1, S2], card lists the scheduled payments, Oct already owes 10000; same date as S1 → merged (`R8.same_payment`), ties one; S2 out of range → ties S1. Nov world with the payment read first (both notices are then stored on November): `R6.several` naming every one that fits, up to all three. Nov world with the notices read first: S1 (Oct 23) is not stored, so the ranges equal those for one scheduled payment.

**Scheduled payment already ended** (nov world unless said; E = a failed claim dated S, ending the scheduled payment; X = the second claim, dated C; failed shown):

| S offset | Without the payment | Payment read before E | Payment read after E |
|---|---|---|---|
| −38…−36 | X alerts, tied to nothing | E corrects the payment (`failed.correct`), X reopens it | X reopens the payment |
| −35…−25 | X `already_ended` | **X `R6.several`, naming the ended S and the payment** | −35…−23: **X `R6.several`, naming the ended S and the payment** |
| −24…−15 | `already_ended` | receipt merged into S; E reopens it; X `already_ended` | −22…−18: receipt asks, X `already_ended` |
| −14 | `already_ended` | E `R6.several`, X `R6.several` | −17…−14: receipt kept, X `already_ended` |
| −13…0 | S not stored: alerts | E reopens the payment; X `already_ended` | receipt kept (**never stored**); X alerts, tied to nothing; owed 10000 |
| +1…+38 | S not stored: alerts | E only alerts; X reopens the payment | X reopens the payment |

In 1cyc world without the payment, X is `already_ended` for −35…+35 (returned: −35…0) and outside that alerts.

**What stored facts distinguish.**
- Correction of a scheduled payment: attempt `lifecycle` ended **and `source: 'scheduled'`**, `endedOn`.
- Of a went-out payment: `source: 'reported'`, ended. Of an entry: an Overlay with `status: 'failed'`; no attempt change unless paired.
- In every range where a receipt had merged into S (−24…−15 and similar), `source` is `reported`, and the stored fields **cannot** distinguish it from a went-out payment.

**Combinations that cannot coexist, and the rule:**
| Combination | Prevented by |
|---|---|
| notice and a separate payment within 5 days, payment read first | `owner.ts:623-641` (same payment) |
| notice and a separate receipt in [S−2, S+5 banking days] after it | `relate.ts:161-174` |
| two scheduled, same amount and date, no conflicting numbers | `owner.ts:623-625` |
| scheduled dated ≥ Nov statement date while October unpaid (nov world) | ambiguous cycle: not stored |
| notice after a settling payment with no other cycle | `R8.no_owner` |

**Unresolved:** the sweep used one scheduled and one other date, two claim forms; it did not vary C across the whole range for every S, nor earlier-sender bindings.

**Coverage.** `scripts/m10.test.ts`, `m10b.test.ts`; rules cited in M02.

### M11. Which results depend on reading order

**Method** (`scripts/m11.test.ts`): every order of every subset of {receipt or entry (Oct 8), notice (Sep 22, Oct 8, 23, 25, Nov 5), correction (failed/returned/cancelled at Oct 7, 9, 23, 25, 26; at 25 also unverified, spam, sent-dated, shared schedule ID, with a same-email notice; at 9 with a same-email receipt), a second correction, a later receipt (Oct 23, 25, 27)}, in four worlds: nov, 1cyc, October with a $0 balance assertion dated Oct 20, October closed with no readable closure date. 5844 item sets per revision.

**Result at f982b89:** 5411 sets are order-dependent in state or output. **770 are minimal** (no order-dependent subset). All minimal sets, every order with exits, payments, owed and output, and revision status: `raw/M11-minimal-sets.tsv`.

| Minimal set type | Count |
|---|---|
| notice + correction | 272 |
| payment + correction | 210 |
| correction + later receipt (no earlier payment) | 198 |
| payment + notice + correction | 66 |
| notice + correction + later receipt | 16 |
| payment + correction + later receipt | 6 |
| notice + two corrections | 2 |

**Exit coverage.** Correction exits seen inside order-dependent sets: `R5.review`, `R6.already_ended`, `cancelled.accepted`, `cancelled.correct`, `date_unknown`, `failed.correct`, `failed.reconcile`, `failed.reopen`, `not_contradicted`, `open.alert`, `same_email`, `several`. `several` and `already_ended` appear only in larger sets whose pairs already differ (for example H1's payment + notice + correction reaches `several` in one order only). Not reached by the sweep:
- `R6.cancelled.reopen` (needs an `assumed` payment no writer creates). Probed by seeding one (`raw/m11c-*.txt`; also a seeded scheduled payment on a statement-closed cycle, `m11b-*.txt`): order-dependent (entry standing with 0 owed one way, entry failed with 10000 the other; receipt-then-cancel gives `cancelled.accepted`, cancel-then-receipt `cancelled.reopen`). Same at all three revisions. With the seeded scheduled payment every cancellation gives `cancelled.correct`; only a notice read after it records a new November payment.
- `R6.no_owner`: arises from an earlier sender with no recorded payment; earlier-sender receipts are ignored (`rules.ts:64-69`), so no order pair exists (derived).
- `R6.past_due.*`: statement claims, outside this set.

**Order-dependent families** (cause lines at f982b89; "D" = differs in: S state, O owed, V visible):

| # | Family | What differs between orders | D | Cause | f91b06b | baa5d7c |
|---|---|---|---|---|---|---|
| 1 | payment + correction dated on/after it | payment first: ended (reopen / cancelled.accepted / correct), owed 10000. Correction first: alert, then receipt kept as evidence (nothing stored) or entry left standing with owed 0 | SOV | `owner.ts:741-743`; `rules.ts:139-145`; later receipt `owner.ts:509-520`; no path applies a stored correction to an entry | same, except Oct 23/25 dates, which were order-independent (in the 44 below) | same, except receipt + failed/returned Oct 23/25 (below) |
| 2 | payment + correction dated before it (Oct 7) | payment first: `failed.reconcile` / `not_contradicted`; first: alert, receipt asks `receipt_after_return` | V or SOV | `owner.ts:687` lower bound vs `:509-520` (+5 days) | same | same |
| 3 | correction + later receipt | receipt first: recorded then corrected or asked; correction first: kept, asked, or recorded | V to SOV | same as 1 | same | same |
| 4 | notice + correction | notice first: recorded then ended. Correction first: the notice is suppressed only if same date or ID, else a **live scheduled payment** is recorded | S, SV | `owner.ts:685-691` vs `decide.ts:353-366`, `owner.ts:310-318` | same | same |
| 5 | unverified correction | the review card names a payment only if it was already stored | V | `decide.ts:736-741` | 8 entry cases order-independent | same |
| 6 | dated vs undated closure (`date_unknown`) | reconcile card vs alert | V | `decide.ts:517-518` | 8+2 order-independent | same |
| 7 | correction with a same-email notice or receipt, plus payment | `same_email`/alert vs reopen/correct | SV, SOV | `owner.ts:731-740` (same-email checked only when nothing stored fits) | 4 differ, 2 order-independent | 2 differ (receipt, Oct 25 + notice) |
| 8 | two corrections + notice | notice read after both stays scheduled | S | as 4 | same | same |

**Revision comparison of the 770:** f91b06b: 722 identical, 44 not order-dependent there, 4 differently order-dependent. baa5d7c: 760 identical, 10 differently. Over all sets: no set is order-dependent at f91b06b and not at f982b89; 68 are dependent at f982b89 only. baa5d7c's dependent sets are the same sets as f982b89's.
- The **44** are payment + correction dated Oct 23/25 (beyond f91's Oct 22 end).
- f91's **4**: payment + failed/returned Oct 25 with a same-email Oct 23 notice.
- baa's **10**: receipt + failed/returned Oct 23/25 (plain, ID, spam, same-email notice). Correction first: f982b89 keeps the receipt (owed 10000), baa records it (owed 0), because baa's reported-failure window uses the ordinary end (`ep-src/src/engine/owner.ts:329-331, 474-479`) and f982b89 the correction end (`owner.ts:361-364, 509-515`).

**Does anything order, delay or replay emails before deciding?**
- Within one email only: `canonicalInput` and `compareUnits` (`decide.ts:101-111, 168-208`). The comment at `decide.ts:179` ("supply order never decides") is about that.
- Across emails: nothing in `src/`. The store queue only serializes writes (`store/kernel.ts:110-111`); there is no application layer.
- Specified and unbuilt: `reevaluate`/`resume`/`runDeadlines` re-decide only open claims whose input digest changed (08_HANDOFF:418-426); an Ask for `key_unavailable` waits up to 72 hours (03 outcome table). Neither orders emails.
- Replay reproduces one stored decision; it reorders nothing.

**Tests pinning an order-dependent result** (`reviewCycle18.test.ts` unless said):
- `:2307-2317` sent-date return "retains the pinned order dependence" (statement first → accepted and reconcile; return first → failed and a balance assertion).
- `:3452-3468` `[C18-10w] w1`: without a November statement "the reading order decides" (which of a $100 and a $50 payment reopens or alerts).
- `:3469-3486` `w2`: return before November's statement → reopen; after → alert.
- `:3897-3906` `[C18-10z]`: a return five days before the receipt keeps a result "which readings do not share".
- `:4027-4033`, `:4058`, `:4085`, `:4101` (`S-81`, `X43`, "present behavior": a return keeps the later receipt as evidence).
- Related order tests: `:2535, :2558, :3426-3450, :3494, :3594-3660`; `reviewCycle7:48,121`, `reviewCycle8:74-95`, `reviewCycle9:67-126`, `reviewCycle17:137-149`, `reviewCycle14:42`, within-email `reviewCycle18:503,541,596`.

**Reach.** Observed for the listed dates, amounts and worlds; other dates and amounts are unresolved. **Coverage.** As under Method.

### M12. What the user sees and can do after each correction exit

**Boundary.** The visible surface is outside this repository. In `src/` the engine emits effects and `CardSpec`s; `app/types.ts` declares the public `Card`, `CardAction`, `ActResult`, event and view types; **`act`, notifications and screens are not implemented**. What an answer changes is therefore **contract only** (specs 01, 03, 07).

| Code (`rules.ts`) | Authority to change | Shown | Payments named (engine card) | Answers |
|---|---|---|---|---|
| `R5.review` :76 | none | `failure_unverified` card; review event | those tied or offered (`decide.ts:736-741`); none if nothing stored | didnt_go_through, did_pay |
| `R6.no_owner` :81 | none | silent | | |
| `R6.several` :82 | none | `which_payment_failed`; review event | all candidates: attempts, including scheduled and **already-ended** ones, and entries; several bills: bill/cycle options only, no payments | didnt_go_through (a payment), reject |
| `R6.same_email` :90 | none | silent | | |
| `R6.already_ended` :94 | evidence only | silent | | |
| `R6.date_unknown` :98 | none | `which_payment_failed`; review event | the tied payment | as several |
| `R6.failed.reopen` :104 | ends payment, reopens cycle | `payment_reopened/high`; **no card** | none | none offered by this decision |
| `R6.failed.correct` :108 | ends payment | `payment_corrected/medium` | none | none |
| `R6.failed.reconcile` :112 | none | `which_payment_failed`; review event | the cycle's accepted payments and entries | didnt_go_through, reject |
| `R6.past_due.date_unknown` :116 | none | same card and event | same | same |
| `R6.past_due.reopen` :122 | balance assertion, clears closure | `past_due_after_payments` (high); `payment_reopened` | none | didnt_go_through, will_pay |
| `R6.cancelled.reopen` :126 | ends, reopens | `payment_reopened/high` | none | none |
| `R6.cancelled.accepted` :131 | ends, reopens | same | none | none |
| `R6.cancelled.correct` :135 | ends | `payment_corrected/medium` | none | none |
| `R6.open.alert` :139 | ends the payment only if tied (past-due: balance assertion) | `payment_failed/high` (also for a cancellation); **no card** | none | none |
| `R6.not_contradicted` :146 | none | silent | | |

- **Silent codes.** `buildProposal`'s ignore case (`decide.ts:706-711`) emits no effect or card. The proposal's `outcome: ignore` / result `ignored` (`rules.ts:233-246`) is the only trace; 03:71 says ignored emails are logged with a reason; the read log is declared (`app/types.ts`, `readLog`) and unbuilt.
- **A correction tied to nothing** gives an alert on an open cycle (no question, no record on any payment), or a question on a closed one. After the alert, it survives only if the unbuilt layer keeps it in `reportedFailures`.
- **Events and public cards carry no payment.** `MonitoringEvent` has bill and cycle only; public `Card` (`app/types.ts:44-56`) has bills, occurrences, amount and date, no candidate list, though 01:113 words the question "with the candidate payments". The list exists only on the engine's `CardSpec`.
- **What rows exist.** The view builds a failed row for an ended payment whose source is not `scheduled` (`combine.ts:316-330`). An ended never-gone-out scheduled payment appears in no row; the alert event is its only visible trace.

**What each answer changes (contract at the boundary, not code):**

| Answer | Contract | On an already-ended payment |
|---|---|---|
| didnt_go_through, on a review | reopens the cycle as the user's decision (03:162) | not stated |
| didnt_go_through with a payment | marks that payment (07:271; 03:160 "or the user") | 03:15, 03:157: failed is final; nothing says what choosing an ended one does |
| reject ("None of these") | nothing changes (03:69) | no change |
| did_pay | resolves that claim only, kept with it (03:162); clears "check this payment" (07:559) | restores nothing |
| will_pay | pays later (07:272) | no change |
| stale card | changes nothing (03:231) | no change |

The action order the handoff specifies for any card (`08_HANDOFF.md:325-349`, DD-13): a repeat of an answered action → `already_applied`; a superseded decision → `stale`; changed stamps → re-decide and answer `stale` with the new card; otherwise decide and commit. For `which_payment_failed`, `failure_unverified` and `past_due_after_payments` the stamps are decision revision, cycle revisions, host fingerprints and binding revision; the payment's own `revision` is not among them.

No implementation enforces the "final" rule for user answers; `applyChanges` would accept a status or upgrade change on an ended attempt (`state.ts:106-123`).

**Coverage.** `rules.ts:76-146`, `decide.ts` card and effect builders (`:618-660, :694-747, :792-845, :1105-1135`), `engine/types.ts`, `app/types.ts`, `combine.ts`; specs 01, 03, 07; `08_HANDOFF.md` action order.

---

## Cross-mission discoveries

1. A receipt more than 5 days from an ended payment, dated **before** the failure, is recorded as a new paid payment where only one cycle exists (M07).
2. The ended payment's window can be shorter than the one it had while live, because it depends on whether its cycle stays settled (M02).
3. A stored question can name an already-ended payment (M10, M12).
4. A scheduled payment that a receipt confirmed cannot later be told from one that was only ever received (M06, M10).
5. In the nov world a notice dated on or after the next statement date, with the current cycle unpaid, is not recorded at all, so later corrections cannot find it (M10).
6. `reportedFailures`, on which several order results depend, has a written contract and no producer in `src/`; every observed result involving it rests on this harness's reading of the contract (M08).
7. `assumed` payments have rules and matching branches but no writer (M01, M05).

## Partial or cold

None cold. Limits that a further observation would settle:
- Everything involving the application layer (`reportedFailures` production, `act`, `reevaluate`, persisted decisions) is contract-only or harness-simulated: M06, M08, M11, M12. Running the built application layer would settle it.
- M10 and M11 are sweeps over chosen dates and one amount, one bill, one sender; multi-bill, earlier-sender and unequal-amount cases were not swept.
- "No test found" statements (M07) rest on text searches.

## Surprises

- For f91b06b, H7 is order-independent because the correction never ties at all.
- The same failure and receipt dates are related by one same-email test and not by the other (M03, pair 4).
- `set_hold` does nothing in `applyChanges`.

---

## Appendix: M09, every order grouped by identical final state

Each line: October and November owed, final payments (`lifecycle/source`, ended date, allocation cycle, `(rev)` reversed), number of orders, and the orders. Produced by `scripts/grouped.py` from the raw runs. `cur` = f982b89, `f91` = f91b06b. "decided by relative order of" lists the smallest set of pairs that determines the final state.

```
##### cur

H1 returned receipt: 6 orders, 3 final state(s); decided by relative order of: N10-23/R8, N10-23/T10-25, R8/T10-25
  Oct 0 Nov 10000 | N10-23:scheduled/scheduled Nov; R8:accepted/reported Oct || 1: R8>N10-23>T10-25
  Oct 10000 Nov 10000 | R8:failed/reported ended 10-25 Oct(rev) || 2: R8>T10-25>N10-23 ; N10-23>R8>T10-25
  Oct 10000 Nov 10000 | (none) || 3: N10-23>T10-25>R8 ; T10-25>R8>N10-23 ; T10-25>N10-23>R8

H1 returned entry: 6 orders, 3 final state(s); decided by relative order of: N10-23/T10-25, N10-23/U8, T10-25/U8
  Oct 0 Nov 10000 | N10-23:scheduled/scheduled Nov; U8:entry standing Oct || 2: U8>N10-23>T10-25 ; T10-25>U8>N10-23
  Oct 10000 Nov 10000 | U8:entry failed 10-25 Oct || 2: U8>T10-25>N10-23 ; N10-23>U8>T10-25
  Oct 0 Nov 10000 | U8:entry standing Oct || 2: N10-23>T10-25>U8 ; T10-25>N10-23>U8

H2 returned receipt: 6 orders, 3 final state(s); decided by relative order of: N10-25/R8, N10-25/T10-25, R8/T10-25
  Oct 0 Nov 10000 | N10-25:scheduled/scheduled Nov; R8:accepted/reported Oct || 1: R8>N10-25>T10-25
  Oct 10000 Nov 10000 | R8:failed/reported ended 10-25 Oct(rev) || 2: R8>T10-25>N10-25 ; N10-25>R8>T10-25
  Oct 10000 Nov 10000 | (none) || 3: N10-25>T10-25>R8 ; T10-25>R8>N10-25 ; T10-25>N10-25>R8

H2 returned entry: 6 orders, 3 final state(s); decided by relative order of: N10-25/T10-25, N10-25/U8, T10-25/U8
  Oct 0 Nov 10000 | N10-25:scheduled/scheduled Nov; U8:entry standing Oct || 1: U8>N10-25>T10-25
  Oct 10000 Nov 10000 | U8:entry failed 10-25 Oct || 2: U8>T10-25>N10-25 ; N10-25>U8>T10-25
  Oct 0 Nov 10000 | U8:entry standing Oct || 3: N10-25>T10-25>U8 ; T10-25>U8>N10-25 ; T10-25>N10-25>U8

H3 returned receipt: 6 orders, 3 final state(s); decided by relative order of: N10-25/R8, N10-25/T10-25, R8/T10-25
  Oct 0 Nov 10000 | N10-25:scheduled/scheduled Nov; R8:accepted/reported Oct || 1: R8>N10-25>T10-25
  Oct 10000 Nov 10000 | R8:failed/reported ended 10-25 Oct(rev) || 2: R8>T10-25>N10-25 ; N10-25>R8>T10-25
  Oct 10000 Nov 10000 | (none) || 3: N10-25>T10-25>R8 ; T10-25>R8>N10-25 ; T10-25>N10-25>R8

H3 returned entry: 6 orders, 3 final state(s); decided by relative order of: N10-25/T10-25, N10-25/U8, T10-25/U8
  Oct 0 Nov 10000 | N10-25:scheduled/scheduled Nov; U8:entry standing Oct || 1: U8>N10-25>T10-25
  Oct 10000 Nov 10000 | U8:entry failed 10-25 Oct || 2: U8>T10-25>N10-25 ; N10-25>U8>T10-25
  Oct 0 Nov 10000 | U8:entry standing Oct || 3: N10-25>T10-25>U8 ; T10-25>U8>N10-25 ; T10-25>N10-25>U8

H4 returned receipt: 6 orders, 5 final state(s); decided by relative order of: N09-22/R8, N09-22/T10-25, R8/T10-25
  Oct 0 Nov 10000 | N09-22:scheduled/scheduled Nov; R8:accepted/reported Oct || 1: R8>N09-22>T10-25
  Oct 10000 Nov 10000 | N09-22:scheduled/scheduled Oct; R8:failed/reported ended 10-25 Oct(rev) || 1: R8>T10-25>N09-22
  Oct 0 Nov 10000 | N09-22:scheduled/scheduled Oct; R8:accepted/reported Oct || 1: N09-22>R8>T10-25
  Oct 0 Nov 10000 | N09-22:failed/scheduled ended 10-25 Oct(rev); R8:accepted/reported Oct || 1: N09-22>T10-25>R8
  Oct 10000 Nov 10000 | N09-22:scheduled/scheduled Oct || 2: T10-25>R8>N09-22 ; T10-25>N09-22>R8

H4 returned entry: 6 orders, 4 final state(s); decided by relative order of: N09-22/T10-25, N09-22/U8, T10-25/U8
  Oct 0 Nov 10000 | N09-22:scheduled/scheduled Nov; U8:entry standing Oct || 2: U8>N09-22>T10-25 ; T10-25>U8>N09-22
  Oct 10000 Nov 10000 | N09-22:scheduled/scheduled Oct; U8:entry failed 10-25 Oct || 1: U8>T10-25>N09-22
  Oct 0 Nov 10000 | N09-22:scheduled/scheduled Oct; U8:entry standing Oct || 2: N09-22>U8>T10-25 ; T10-25>N09-22>U8
  Oct 0 Nov 10000 | N09-22:failed/scheduled ended 10-25 Oct(rev); U8:entry standing Oct || 1: N09-22>T10-25>U8

H1 failed receipt: 6 orders, 3 final state(s); decided by relative order of: F10-25/N10-23, F10-25/R8, N10-23/R8
  Oct 0 Nov 10000 | N10-23:scheduled/scheduled Nov; R8:accepted/reported Oct || 1: R8>N10-23>F10-25
  Oct 10000 Nov 10000 | R8:failed/reported ended 10-25 Oct(rev) || 2: R8>F10-25>N10-23 ; N10-23>R8>F10-25
  Oct 10000 Nov 10000 | (none) || 3: N10-23>F10-25>R8 ; F10-25>R8>N10-23 ; F10-25>N10-23>R8

H1 failed entry: 6 orders, 3 final state(s); decided by relative order of: F10-25/N10-23, F10-25/U8, N10-23/U8
  Oct 0 Nov 10000 | N10-23:scheduled/scheduled Nov; U8:entry standing Oct || 2: U8>N10-23>F10-25 ; F10-25>U8>N10-23
  Oct 10000 Nov 10000 | U8:entry failed 10-25 Oct || 2: U8>F10-25>N10-23 ; N10-23>U8>F10-25
  Oct 0 Nov 10000 | U8:entry standing Oct || 2: N10-23>F10-25>U8 ; F10-25>N10-23>U8

H2 failed receipt: 6 orders, 3 final state(s); decided by relative order of: F10-25/N10-25, F10-25/R8, N10-25/R8
  Oct 0 Nov 10000 | N10-25:scheduled/scheduled Nov; R8:accepted/reported Oct || 1: R8>N10-25>F10-25
  Oct 10000 Nov 10000 | R8:failed/reported ended 10-25 Oct(rev) || 2: R8>F10-25>N10-25 ; N10-25>R8>F10-25
  Oct 10000 Nov 10000 | (none) || 3: N10-25>F10-25>R8 ; F10-25>R8>N10-25 ; F10-25>N10-25>R8

H2 failed entry: 6 orders, 3 final state(s); decided by relative order of: F10-25/N10-25, F10-25/U8, N10-25/U8
  Oct 0 Nov 10000 | N10-25:scheduled/scheduled Nov; U8:entry standing Oct || 1: U8>N10-25>F10-25
  Oct 10000 Nov 10000 | U8:entry failed 10-25 Oct || 2: U8>F10-25>N10-25 ; N10-25>U8>F10-25
  Oct 0 Nov 10000 | U8:entry standing Oct || 3: N10-25>F10-25>U8 ; F10-25>U8>N10-25 ; F10-25>N10-25>U8

H3 failed receipt: 6 orders, 3 final state(s); decided by relative order of: F10-25/N10-25, F10-25/R8, N10-25/R8
  Oct 0 Nov 10000 | N10-25:scheduled/scheduled Nov; R8:accepted/reported Oct || 1: R8>N10-25>F10-25
  Oct 10000 Nov 10000 | R8:failed/reported ended 10-25 Oct(rev) || 2: R8>F10-25>N10-25 ; N10-25>R8>F10-25
  Oct 10000 Nov 10000 | (none) || 3: N10-25>F10-25>R8 ; F10-25>R8>N10-25 ; F10-25>N10-25>R8

H3 failed entry: 6 orders, 3 final state(s); decided by relative order of: F10-25/N10-25, F10-25/U8, N10-25/U8
  Oct 0 Nov 10000 | N10-25:scheduled/scheduled Nov; U8:entry standing Oct || 1: U8>N10-25>F10-25
  Oct 10000 Nov 10000 | U8:entry failed 10-25 Oct || 2: U8>F10-25>N10-25 ; N10-25>U8>F10-25
  Oct 0 Nov 10000 | U8:entry standing Oct || 3: N10-25>F10-25>U8 ; F10-25>U8>N10-25 ; F10-25>N10-25>U8

H4 failed receipt: 6 orders, 5 final state(s); decided by relative order of: F10-25/N09-22, F10-25/R8, N09-22/R8
  Oct 0 Nov 10000 | N09-22:scheduled/scheduled Nov; R8:accepted/reported Oct || 1: R8>N09-22>F10-25
  Oct 10000 Nov 10000 | N09-22:scheduled/scheduled Oct; R8:failed/reported ended 10-25 Oct(rev) || 1: R8>F10-25>N09-22
  Oct 0 Nov 10000 | N09-22:scheduled/scheduled Oct; R8:accepted/reported Oct || 1: N09-22>R8>F10-25
  Oct 0 Nov 10000 | N09-22:failed/scheduled ended 10-25 Oct(rev); R8:accepted/reported Oct || 1: N09-22>F10-25>R8
  Oct 10000 Nov 10000 | N09-22:scheduled/scheduled Oct || 2: F10-25>R8>N09-22 ; F10-25>N09-22>R8

H4 failed entry: 6 orders, 4 final state(s); decided by relative order of: F10-25/N09-22, F10-25/U8, N09-22/U8
  Oct 0 Nov 10000 | N09-22:scheduled/scheduled Nov; U8:entry standing Oct || 2: U8>N09-22>F10-25 ; F10-25>U8>N09-22
  Oct 10000 Nov 10000 | N09-22:scheduled/scheduled Oct; U8:entry failed 10-25 Oct || 1: U8>F10-25>N09-22
  Oct 0 Nov 10000 | N09-22:scheduled/scheduled Oct; U8:entry standing Oct || 2: N09-22>U8>F10-25 ; F10-25>N09-22>U8
  Oct 0 Nov 10000 | N09-22:failed/scheduled ended 10-25 Oct(rev); U8:entry standing Oct || 1: N09-22>F10-25>U8

H5 failed+returned receipt: 24 orders, 7 final state(s); decided by relative order of: F09-25/N09-25, F09-25/T10-25, N09-25/R8, N09-25/T10-25, R8/T10-25
  Oct 0 Nov 10000 | N09-25:failed/scheduled ended 09-25 Nov(rev); R8:accepted/reported Oct || 2: R8>N09-25>F09-25>T10-25 ; R8>N09-25>T10-25>F09-25
  Oct 10000 Nov 10000 | R8:failed/reported ended 10-25 Oct(rev) || 6: R8>F09-25>N09-25>T10-25 ; R8>F09-25>T10-25>N09-25 ; R8>T10-25>F09-25>N09-25 ; F09-25>R8>N09-25>T10-25 ; F09-25>R8>T10-25>N09-25 ; F09-25>N09-25>R8>T10-25
  Oct 10000 Nov 10000 | N09-25:failed/scheduled ended 09-25 Oct(rev); R8:failed/reported ended 10-25 Oct(rev) || 1: R8>T10-25>N09-25>F09-25
  Oct 0 Nov 10000 | N09-25:failed/scheduled ended 09-25 Oct(rev); R8:accepted/reported Oct || 4: N09-25>R8>F09-25>T10-25 ; N09-25>R8>T10-25>F09-25 ; N09-25>F09-25>R8>T10-25 ; N09-25>F09-25>T10-25>R8
  Oct 0 Nov 10000 | N09-25:failed/scheduled ended 10-25 Oct(rev); R8:accepted/reported Oct || 2: N09-25>T10-25>R8>F09-25 ; N09-25>T10-25>F09-25>R8
  Oct 10000 Nov 10000 | (none) || 6: F09-25>N09-25>T10-25>R8 ; F09-25>T10-25>R8>N09-25 ; F09-25>T10-25>N09-25>R8 ; T10-25>R8>F09-25>N09-25 ; T10-25>F09-25>R8>N09-25 ; T10-25>F09-25>N09-25>R8
  Oct 10000 Nov 10000 | N09-25:failed/scheduled ended 09-25 Oct(rev) || 3: T10-25>R8>N09-25>F09-25 ; T10-25>N09-25>R8>F09-25 ; T10-25>N09-25>F09-25>R8

H5 failed+returned entry: 24 orders, 6 final state(s); decided by relative order of: F09-25/N09-25, F09-25/T10-25, N09-25/T10-25, N09-25/U8, T10-25/U8
  Oct 0 Nov 10000 | N09-25:failed/scheduled ended 09-25 Nov(rev); U8:entry standing Oct || 3: U8>N09-25>F09-25>T10-25 ; U8>N09-25>T10-25>F09-25 ; T10-25>U8>N09-25>F09-25
  Oct 10000 Nov 10000 | U8:entry failed 10-25 Oct || 6: U8>F09-25>N09-25>T10-25 ; U8>F09-25>T10-25>N09-25 ; U8>T10-25>F09-25>N09-25 ; F09-25>U8>N09-25>T10-25 ; F09-25>U8>T10-25>N09-25 ; F09-25>N09-25>U8>T10-25
  Oct 10000 Nov 10000 | N09-25:failed/scheduled ended 09-25 Oct(rev); U8:entry failed 10-25 Oct || 1: U8>T10-25>N09-25>F09-25
  Oct 0 Nov 10000 | N09-25:failed/scheduled ended 09-25 Oct(rev); U8:entry standing Oct || 6: N09-25>U8>F09-25>T10-25 ; N09-25>U8>T10-25>F09-25 ; N09-25>F09-25>U8>T10-25 ; N09-25>F09-25>T10-25>U8 ; T10-25>N09-25>U8>F09-25 ; T10-25>N09-25>F09-25>U8
  Oct 0 Nov 10000 | N09-25:failed/scheduled ended 10-25 Oct(rev); U8:entry standing Oct || 2: N09-25>T10-25>U8>F09-25 ; N09-25>T10-25>F09-25>U8
  Oct 0 Nov 10000 | U8:entry standing Oct || 6: F09-25>N09-25>T10-25>U8 ; F09-25>T10-25>U8>N09-25 ; F09-25>T10-25>N09-25>U8 ; T10-25>U8>F09-25>N09-25 ; T10-25>F09-25>U8>N09-25 ; T10-25>F09-25>N09-25>U8

H6 returned receipt: 24 orders, 5 final state(s); decided by relative order of: N10-23/R23, N10-23/R8, N10-23/T10-25, R23/R8, R23/T10-25, R8/T10-25
  Oct 0 Nov 0 | N10-23:accepted/reported Nov; R8:accepted/reported Oct || 2: R8>N10-23>T10-25>R23 ; R8>N10-23>R23>T10-25
  Oct 10000 Nov 10000 | R8:failed/reported ended 10-25 Oct(rev) || 6: R8>T10-25>N10-23>R23 ; R8>T10-25>R23>N10-23 ; N10-23>R8>T10-25>R23 ; N10-23>R23>R8>T10-25 ; R23>R8>T10-25>N10-23 ; R23>N10-23>R8>T10-25
  Oct 0 Nov 0 | R23:accepted/reported Nov; R8:accepted/reported Oct || 3: R8>R23>N10-23>T10-25 ; R8>R23>T10-25>N10-23 ; N10-23>R8>R23>T10-25
  Oct 10000 Nov 10000 | (none) || 12: N10-23>T10-25>R8>R23 ; N10-23>T10-25>R23>R8 ; N10-23>R23>T10-25>R8 ; T10-25>R8>N10-23>R23 ; T10-25>R8>R23>N10-23 ; T10-25>N10-23>R8>R23 ; T10-25>N10-23>R23>R8 ; T10-25>R23>R8>N10-23 ; T10-25>R23>N10-23>R8 ; R23>N10-23>T10-25>R8 ; R23>T10-25>R8>N10-23 ; R23>T10-25>N10-23>R8
  Oct 0 Nov 10000 | N10-23:scheduled/scheduled Nov; R8:accepted/reported Oct || 1: R23>R8>N10-23>T10-25

H6 returned entry: 24 orders, 5 final state(s); decided by relative order of: N10-23/R23, N10-23/T10-25, N10-23/U8, R23/T10-25, R23/U8, T10-25/U8
  Oct 0 Nov 0 | N10-23:accepted/reported Nov; U8:entry standing Oct || 3: U8>N10-23>T10-25>R23 ; U8>N10-23>R23>T10-25 ; T10-25>U8>N10-23>R23
  Oct 10000 Nov 10000 | U8:entry failed 10-25 Oct || 6: U8>T10-25>N10-23>R23 ; U8>T10-25>R23>N10-23 ; N10-23>U8>T10-25>R23 ; N10-23>R23>U8>T10-25 ; R23>U8>T10-25>N10-23 ; R23>N10-23>U8>T10-25
  Oct 0 Nov 0 | R23:accepted/reported Nov; U8:entry standing Oct || 3: U8>R23>N10-23>T10-25 ; U8>R23>T10-25>N10-23 ; N10-23>U8>R23>T10-25
  Oct 0 Nov 10000 | U8:entry standing Oct || 8: N10-23>T10-25>U8>R23 ; N10-23>T10-25>R23>U8 ; N10-23>R23>T10-25>U8 ; T10-25>N10-23>U8>R23 ; T10-25>N10-23>R23>U8 ; T10-25>R23>N10-23>U8 ; R23>N10-23>T10-25>U8 ; R23>T10-25>N10-23>U8
  Oct 0 Nov 10000 | N10-23:scheduled/scheduled Nov; U8:entry standing Oct || 4: T10-25>U8>R23>N10-23 ; T10-25>R23>U8>N10-23 ; R23>U8>N10-23>T10-25 ; R23>T10-25>U8>N10-23

H7 failed receipt: 2 orders, 2 final state(s); decided by relative order of: F10-25/R8
  Oct 10000 Nov 10000 | R8:failed/reported ended 10-25 Oct(rev) || 1: R8>F10-25
  Oct 10000 Nov 10000 | (none) || 1: F10-25>R8

H7 failed entry: 2 orders, 2 final state(s); decided by relative order of: F10-25/U8
  Oct 10000 Nov 10000 | U8:entry failed 10-25 Oct || 1: U8>F10-25
  Oct 0 Nov 10000 | U8:entry standing Oct || 1: F10-25>U8

H1-id returned,sched receipt: 6 orders, 3 final state(s); decided by relative order of: N10-23/R8, N10-23/T10-25, R8/T10-25
  Oct 0 Nov 10000 | N10-23:failed/scheduled ended 10-25 Nov(rev); R8:accepted/reported Oct || 1: R8>N10-23>T10-25
  Oct 10000 Nov 10000 | R8:failed/reported ended 10-25 Oct(rev) || 2: R8>T10-25>N10-23 ; N10-23>R8>T10-25
  Oct 10000 Nov 10000 | (none) || 3: N10-23>T10-25>R8 ; T10-25>R8>N10-23 ; T10-25>N10-23>R8

H1-id returned,sched entry: 6 orders, 3 final state(s); decided by relative order of: N10-23/T10-25, N10-23/U8, T10-25/U8
  Oct 0 Nov 10000 | N10-23:failed/scheduled ended 10-25 Nov(rev); U8:entry standing Oct || 1: U8>N10-23>T10-25
  Oct 10000 Nov 10000 | U8:entry failed 10-25 Oct || 2: U8>T10-25>N10-23 ; N10-23>U8>T10-25
  Oct 0 Nov 10000 | U8:entry standing Oct || 3: N10-23>T10-25>U8 ; T10-25>U8>N10-23 ; T10-25>N10-23>U8

H3-id failed,sched receipt: 6 orders, 3 final state(s); decided by relative order of: F10-25/N10-25, F10-25/R8, N10-25/R8
  Oct 0 Nov 10000 | N10-25:failed/scheduled ended 10-25 Nov(rev); R8:accepted/reported Oct || 1: R8>N10-25>F10-25
  Oct 10000 Nov 10000 | R8:failed/reported ended 10-25 Oct(rev) || 2: R8>F10-25>N10-25 ; N10-25>R8>F10-25
  Oct 10000 Nov 10000 | (none) || 3: N10-25>F10-25>R8 ; F10-25>R8>N10-25 ; F10-25>N10-25>R8

H3-id failed,sched entry: 6 orders, 3 final state(s); decided by relative order of: F10-25/N10-25, F10-25/U8, N10-25/U8
  Oct 0 Nov 10000 | N10-25:failed/scheduled ended 10-25 Nov(rev); U8:entry standing Oct || 1: U8>N10-25>F10-25
  Oct 10000 Nov 10000 | U8:entry failed 10-25 Oct || 2: U8>F10-25>N10-25 ; N10-25>U8>F10-25
  Oct 0 Nov 10000 | U8:entry standing Oct || 3: N10-25>F10-25>U8 ; F10-25>U8>N10-25 ; F10-25>N10-25>U8

H1-id returned,conf receipt: 6 orders, 3 final state(s); decided by relative order of: N10-23/R8, N10-23/T10-25, R8/T10-25
  Oct 0 Nov 10000 | N10-23:failed/scheduled ended 10-25 Nov(rev); R8:accepted/reported Oct || 1: R8>N10-23>T10-25
  Oct 10000 Nov 10000 | R8:failed/reported ended 10-25 Oct(rev) || 2: R8>T10-25>N10-23 ; N10-23>R8>T10-25
  Oct 10000 Nov 10000 | (none) || 3: N10-23>T10-25>R8 ; T10-25>R8>N10-23 ; T10-25>N10-23>R8

H1-id returned,conf entry: 6 orders, 3 final state(s); decided by relative order of: N10-23/T10-25, N10-23/U8, T10-25/U8
  Oct 0 Nov 10000 | N10-23:failed/scheduled ended 10-25 Nov(rev); U8:entry standing Oct || 1: U8>N10-23>T10-25
  Oct 10000 Nov 10000 | U8:entry failed 10-25 Oct || 2: U8>T10-25>N10-23 ; N10-23>U8>T10-25
  Oct 0 Nov 10000 | U8:entry standing Oct || 3: N10-23>T10-25>U8 ; T10-25>U8>N10-23 ; T10-25>N10-23>U8

H3-id failed,conf receipt: 6 orders, 3 final state(s); decided by relative order of: F10-25/N10-25, F10-25/R8, N10-25/R8
  Oct 0 Nov 10000 | N10-25:failed/scheduled ended 10-25 Nov(rev); R8:accepted/reported Oct || 1: R8>N10-25>F10-25
  Oct 10000 Nov 10000 | R8:failed/reported ended 10-25 Oct(rev) || 2: R8>F10-25>N10-25 ; N10-25>R8>F10-25
  Oct 10000 Nov 10000 | (none) || 3: N10-25>F10-25>R8 ; F10-25>R8>N10-25 ; F10-25>N10-25>R8

H3-id failed,conf entry: 6 orders, 3 final state(s); decided by relative order of: F10-25/N10-25, F10-25/U8, N10-25/U8
  Oct 0 Nov 10000 | N10-25:failed/scheduled ended 10-25 Nov(rev); U8:entry standing Oct || 1: U8>N10-25>F10-25
  Oct 10000 Nov 10000 | U8:entry failed 10-25 Oct || 2: U8>F10-25>N10-25 ; N10-25>U8>F10-25
  Oct 0 Nov 10000 | U8:entry standing Oct || 3: N10-25>F10-25>U8 ; F10-25>U8>N10-25 ; F10-25>N10-25>U8
##### f91

H1 returned receipt: 6 orders, 3 final state(s); decided by relative order of: N10-23/R8, N10-23/T10-25
  Oct 0 Nov 10000 | N10-23:failed/scheduled ended 10-25 Nov(rev); R8:accepted/reported Oct || 1: R8>N10-23>T10-25
  Oct 0 Nov 10000 | N10-23:scheduled/scheduled Nov; R8:accepted/reported Oct || 2: R8>T10-25>N10-23 ; T10-25>R8>N10-23
  Oct 0 Nov 10000 | R8:accepted/reported Oct || 3: N10-23>R8>T10-25 ; N10-23>T10-25>R8 ; T10-25>N10-23>R8

H1 returned entry: 6 orders, 3 final state(s); decided by relative order of: N10-23/T10-25, N10-23/U8
  Oct 0 Nov 10000 | N10-23:failed/scheduled ended 10-25 Nov(rev); U8:entry standing Oct || 1: U8>N10-23>T10-25
  Oct 0 Nov 10000 | N10-23:scheduled/scheduled Nov; U8:entry standing Oct || 2: U8>T10-25>N10-23 ; T10-25>U8>N10-23
  Oct 0 Nov 10000 | U8:entry standing Oct || 3: N10-23>U8>T10-25 ; N10-23>T10-25>U8 ; T10-25>N10-23>U8

H2 returned receipt: 6 orders, 2 final state(s); decided by relative order of: N10-25/R8, N10-25/T10-25
  Oct 0 Nov 10000 | N10-25:failed/scheduled ended 10-25 Nov(rev); R8:accepted/reported Oct || 1: R8>N10-25>T10-25
  Oct 0 Nov 10000 | R8:accepted/reported Oct || 5: R8>T10-25>N10-25 ; N10-25>R8>T10-25 ; N10-25>T10-25>R8 ; T10-25>R8>N10-25 ; T10-25>N10-25>R8

H2 returned entry: 6 orders, 2 final state(s); decided by relative order of: N10-25/T10-25, N10-25/U8
  Oct 0 Nov 10000 | N10-25:failed/scheduled ended 10-25 Nov(rev); U8:entry standing Oct || 1: U8>N10-25>T10-25
  Oct 0 Nov 10000 | U8:entry standing Oct || 5: U8>T10-25>N10-25 ; N10-25>U8>T10-25 ; N10-25>T10-25>U8 ; T10-25>U8>N10-25 ; T10-25>N10-25>U8

H3 returned receipt: 6 orders, 2 final state(s); decided by relative order of: N10-25/R8, N10-25/T10-25
  Oct 0 Nov 10000 | N10-25:failed/scheduled ended 10-25 Nov(rev); R8:accepted/reported Oct || 1: R8>N10-25>T10-25
  Oct 0 Nov 10000 | R8:accepted/reported Oct || 5: R8>T10-25>N10-25 ; N10-25>R8>T10-25 ; N10-25>T10-25>R8 ; T10-25>R8>N10-25 ; T10-25>N10-25>R8

H3 returned entry: 6 orders, 2 final state(s); decided by relative order of: N10-25/T10-25, N10-25/U8
  Oct 0 Nov 10000 | N10-25:failed/scheduled ended 10-25 Nov(rev); U8:entry standing Oct || 1: U8>N10-25>T10-25
  Oct 0 Nov 10000 | U8:entry standing Oct || 5: U8>T10-25>N10-25 ; N10-25>U8>T10-25 ; N10-25>T10-25>U8 ; T10-25>U8>N10-25 ; T10-25>N10-25>U8

H4 returned receipt: 6 orders, 4 final state(s); decided by relative order of: N09-22/R8, N09-22/T10-25
  Oct 0 Nov 10000 | N09-22:failed/scheduled ended 10-25 Nov(rev); R8:accepted/reported Oct || 1: R8>N09-22>T10-25
  Oct 0 Nov 10000 | N09-22:scheduled/scheduled Nov; R8:accepted/reported Oct || 2: R8>T10-25>N09-22 ; T10-25>R8>N09-22
  Oct 0 Nov 10000 | N09-22:failed/scheduled ended 10-25 Oct(rev); R8:accepted/reported Oct || 2: N09-22>R8>T10-25 ; N09-22>T10-25>R8
  Oct 0 Nov 10000 | N09-22:scheduled/scheduled Oct; R8:accepted/reported Oct || 1: T10-25>N09-22>R8

H4 returned entry: 6 orders, 4 final state(s); decided by relative order of: N09-22/T10-25, N09-22/U8
  Oct 0 Nov 10000 | N09-22:failed/scheduled ended 10-25 Nov(rev); U8:entry standing Oct || 1: U8>N09-22>T10-25
  Oct 0 Nov 10000 | N09-22:scheduled/scheduled Nov; U8:entry standing Oct || 2: U8>T10-25>N09-22 ; T10-25>U8>N09-22
  Oct 0 Nov 10000 | N09-22:failed/scheduled ended 10-25 Oct(rev); U8:entry standing Oct || 2: N09-22>U8>T10-25 ; N09-22>T10-25>U8
  Oct 0 Nov 10000 | N09-22:scheduled/scheduled Oct; U8:entry standing Oct || 1: T10-25>N09-22>U8

H1 failed receipt: 6 orders, 3 final state(s); decided by relative order of: F10-25/N10-23, N10-23/R8
  Oct 0 Nov 10000 | N10-23:failed/scheduled ended 10-25 Nov(rev); R8:accepted/reported Oct || 1: R8>N10-23>F10-25
  Oct 0 Nov 10000 | N10-23:scheduled/scheduled Nov; R8:accepted/reported Oct || 2: R8>F10-25>N10-23 ; F10-25>R8>N10-23
  Oct 0 Nov 10000 | R8:accepted/reported Oct || 3: N10-23>R8>F10-25 ; N10-23>F10-25>R8 ; F10-25>N10-23>R8

H1 failed entry: 6 orders, 3 final state(s); decided by relative order of: F10-25/N10-23, N10-23/U8
  Oct 0 Nov 10000 | N10-23:failed/scheduled ended 10-25 Nov(rev); U8:entry standing Oct || 1: U8>N10-23>F10-25
  Oct 0 Nov 10000 | N10-23:scheduled/scheduled Nov; U8:entry standing Oct || 2: U8>F10-25>N10-23 ; F10-25>U8>N10-23
  Oct 0 Nov 10000 | U8:entry standing Oct || 3: N10-23>U8>F10-25 ; N10-23>F10-25>U8 ; F10-25>N10-23>U8

H2 failed receipt: 6 orders, 2 final state(s); decided by relative order of: F10-25/N10-25, N10-25/R8
  Oct 0 Nov 10000 | N10-25:failed/scheduled ended 10-25 Nov(rev); R8:accepted/reported Oct || 1: R8>N10-25>F10-25
  Oct 0 Nov 10000 | R8:accepted/reported Oct || 5: R8>F10-25>N10-25 ; N10-25>R8>F10-25 ; N10-25>F10-25>R8 ; F10-25>R8>N10-25 ; F10-25>N10-25>R8

H2 failed entry: 6 orders, 2 final state(s); decided by relative order of: F10-25/N10-25, N10-25/U8
  Oct 0 Nov 10000 | N10-25:failed/scheduled ended 10-25 Nov(rev); U8:entry standing Oct || 1: U8>N10-25>F10-25
  Oct 0 Nov 10000 | U8:entry standing Oct || 5: U8>F10-25>N10-25 ; N10-25>U8>F10-25 ; N10-25>F10-25>U8 ; F10-25>U8>N10-25 ; F10-25>N10-25>U8

H3 failed receipt: 6 orders, 2 final state(s); decided by relative order of: F10-25/N10-25, N10-25/R8
  Oct 0 Nov 10000 | N10-25:failed/scheduled ended 10-25 Nov(rev); R8:accepted/reported Oct || 1: R8>N10-25>F10-25
  Oct 0 Nov 10000 | R8:accepted/reported Oct || 5: R8>F10-25>N10-25 ; N10-25>R8>F10-25 ; N10-25>F10-25>R8 ; F10-25>R8>N10-25 ; F10-25>N10-25>R8

H3 failed entry: 6 orders, 2 final state(s); decided by relative order of: F10-25/N10-25, N10-25/U8
  Oct 0 Nov 10000 | N10-25:failed/scheduled ended 10-25 Nov(rev); U8:entry standing Oct || 1: U8>N10-25>F10-25
  Oct 0 Nov 10000 | U8:entry standing Oct || 5: U8>F10-25>N10-25 ; N10-25>U8>F10-25 ; N10-25>F10-25>U8 ; F10-25>U8>N10-25 ; F10-25>N10-25>U8

H4 failed receipt: 6 orders, 4 final state(s); decided by relative order of: F10-25/N09-22, N09-22/R8
  Oct 0 Nov 10000 | N09-22:failed/scheduled ended 10-25 Nov(rev); R8:accepted/reported Oct || 1: R8>N09-22>F10-25
  Oct 0 Nov 10000 | N09-22:scheduled/scheduled Nov; R8:accepted/reported Oct || 2: R8>F10-25>N09-22 ; F10-25>R8>N09-22
  Oct 0 Nov 10000 | N09-22:failed/scheduled ended 10-25 Oct(rev); R8:accepted/reported Oct || 2: N09-22>R8>F10-25 ; N09-22>F10-25>R8
  Oct 0 Nov 10000 | N09-22:scheduled/scheduled Oct; R8:accepted/reported Oct || 1: F10-25>N09-22>R8

H4 failed entry: 6 orders, 4 final state(s); decided by relative order of: F10-25/N09-22, N09-22/U8
  Oct 0 Nov 10000 | N09-22:failed/scheduled ended 10-25 Nov(rev); U8:entry standing Oct || 1: U8>N09-22>F10-25
  Oct 0 Nov 10000 | N09-22:scheduled/scheduled Nov; U8:entry standing Oct || 2: U8>F10-25>N09-22 ; F10-25>U8>N09-22
  Oct 0 Nov 10000 | N09-22:failed/scheduled ended 10-25 Oct(rev); U8:entry standing Oct || 2: N09-22>U8>F10-25 ; N09-22>F10-25>U8
  Oct 0 Nov 10000 | N09-22:scheduled/scheduled Oct; U8:entry standing Oct || 1: F10-25>N09-22>U8

H5 failed+returned receipt: 24 orders, 5 final state(s); decided by relative order of: F09-25/N09-25, F09-25/T10-25, N09-25/R8, N09-25/T10-25
  Oct 0 Nov 10000 | N09-25:failed/scheduled ended 09-25 Nov(rev); R8:accepted/reported Oct || 3: R8>N09-25>F09-25>T10-25 ; R8>T10-25>N09-25>F09-25 ; T10-25>R8>N09-25>F09-25
  Oct 0 Nov 10000 | N09-25:failed/scheduled ended 10-25 Nov(rev); R8:accepted/reported Oct || 1: R8>N09-25>T10-25>F09-25
  Oct 0 Nov 10000 | R8:accepted/reported Oct || 12: R8>F09-25>N09-25>T10-25 ; R8>F09-25>T10-25>N09-25 ; R8>T10-25>F09-25>N09-25 ; F09-25>R8>N09-25>T10-25 ; F09-25>R8>T10-25>N09-25 ; F09-25>N09-25>R8>T10-25 ; F09-25>N09-25>T10-25>R8 ; F09-25>T10-25>R8>N09-25 ; F09-25>T10-25>N09-25>R8 ; T10-25>R8>F09-25>N09-25 ; T10-25>F09-25>R8>N09-25 ; T10-25>F09-25>N09-25>R8
  Oct 0 Nov 10000 | N09-25:failed/scheduled ended 09-25 Oct(rev); R8:accepted/reported Oct || 5: N09-25>R8>F09-25>T10-25 ; N09-25>F09-25>R8>T10-25 ; N09-25>F09-25>T10-25>R8 ; T10-25>N09-25>R8>F09-25 ; T10-25>N09-25>F09-25>R8
  Oct 0 Nov 10000 | N09-25:failed/scheduled ended 10-25 Oct(rev); R8:accepted/reported Oct || 3: N09-25>R8>T10-25>F09-25 ; N09-25>T10-25>R8>F09-25 ; N09-25>T10-25>F09-25>R8

H5 failed+returned entry: 24 orders, 5 final state(s); decided by relative order of: F09-25/N09-25, F09-25/T10-25, N09-25/T10-25, N09-25/U8
  Oct 0 Nov 10000 | N09-25:failed/scheduled ended 09-25 Nov(rev); U8:entry standing Oct || 3: U8>N09-25>F09-25>T10-25 ; U8>T10-25>N09-25>F09-25 ; T10-25>U8>N09-25>F09-25
  Oct 0 Nov 10000 | N09-25:failed/scheduled ended 10-25 Nov(rev); U8:entry standing Oct || 1: U8>N09-25>T10-25>F09-25
  Oct 0 Nov 10000 | U8:entry standing Oct || 12: U8>F09-25>N09-25>T10-25 ; U8>F09-25>T10-25>N09-25 ; U8>T10-25>F09-25>N09-25 ; F09-25>U8>N09-25>T10-25 ; F09-25>U8>T10-25>N09-25 ; F09-25>N09-25>U8>T10-25 ; F09-25>N09-25>T10-25>U8 ; F09-25>T10-25>U8>N09-25 ; F09-25>T10-25>N09-25>U8 ; T10-25>U8>F09-25>N09-25 ; T10-25>F09-25>U8>N09-25 ; T10-25>F09-25>N09-25>U8
  Oct 0 Nov 10000 | N09-25:failed/scheduled ended 09-25 Oct(rev); U8:entry standing Oct || 5: N09-25>U8>F09-25>T10-25 ; N09-25>F09-25>U8>T10-25 ; N09-25>F09-25>T10-25>U8 ; T10-25>N09-25>U8>F09-25 ; T10-25>N09-25>F09-25>U8
  Oct 0 Nov 10000 | N09-25:failed/scheduled ended 10-25 Oct(rev); U8:entry standing Oct || 3: N09-25>U8>T10-25>F09-25 ; N09-25>T10-25>U8>F09-25 ; N09-25>T10-25>F09-25>U8

H6 returned receipt: 24 orders, 7 final state(s); decided by relative order of: N10-23/R23, N10-23/R8, N10-23/T10-25, R23/R8, R23/T10-25
  Oct 0 Nov 10000 | N10-23:failed/scheduled ended 10-25 Nov(rev); R8:accepted/reported Oct || 2: R8>N10-23>T10-25>R23 ; R23>R8>N10-23>T10-25
  Oct 0 Nov 10000 | N10-23:failed/reported ended 10-25 Nov(rev); R8:accepted/reported Oct || 1: R8>N10-23>R23>T10-25
  Oct 0 Nov 0 | N10-23:accepted/reported Nov; R8:accepted/reported Oct || 2: R8>T10-25>N10-23>R23 ; T10-25>R8>N10-23>R23
  Oct 0 Nov 10000 | N10-23:scheduled/scheduled Nov; R8:accepted/reported Oct || 5: R8>T10-25>R23>N10-23 ; T10-25>R8>R23>N10-23 ; T10-25>R23>R8>N10-23 ; R23>R8>T10-25>N10-23 ; R23>T10-25>R8>N10-23
  Oct 0 Nov 10000 | R23:failed/reported ended 10-25 Nov(rev); R8:accepted/reported Oct || 2: R8>R23>N10-23>T10-25 ; N10-23>R8>R23>T10-25
  Oct 0 Nov 10000 | N10-23:scheduled/scheduled Nov; R23:failed/reported ended 10-25 Nov(rev); R8:accepted/reported Oct || 1: R8>R23>T10-25>N10-23
  Oct 0 Nov 10000 | R8:accepted/reported Oct || 11: N10-23>R8>T10-25>R23 ; N10-23>T10-25>R8>R23 ; N10-23>T10-25>R23>R8 ; N10-23>R23>R8>T10-25 ; N10-23>R23>T10-25>R8 ; T10-25>N10-23>R8>R23 ; T10-25>N10-23>R23>R8 ; T10-25>R23>N10-23>R8 ; R23>N10-23>R8>T10-25 ; R23>N10-23>T10-25>R8 ; R23>T10-25>N10-23>R8

H6 returned entry: 24 orders, 7 final state(s); decided by relative order of: N10-23/R23, N10-23/T10-25, N10-23/U8, R23/T10-25, R23/U8
  Oct 0 Nov 10000 | N10-23:failed/scheduled ended 10-25 Nov(rev); U8:entry standing Oct || 2: U8>N10-23>T10-25>R23 ; R23>U8>N10-23>T10-25
  Oct 0 Nov 10000 | N10-23:failed/reported ended 10-25 Nov(rev); U8:entry standing Oct || 1: U8>N10-23>R23>T10-25
  Oct 0 Nov 0 | N10-23:accepted/reported Nov; U8:entry standing Oct || 2: U8>T10-25>N10-23>R23 ; T10-25>U8>N10-23>R23
  Oct 0 Nov 10000 | N10-23:scheduled/scheduled Nov; U8:entry standing Oct || 5: U8>T10-25>R23>N10-23 ; T10-25>U8>R23>N10-23 ; T10-25>R23>U8>N10-23 ; R23>U8>T10-25>N10-23 ; R23>T10-25>U8>N10-23
  Oct 0 Nov 10000 | R23:failed/reported ended 10-25 Nov(rev); U8:entry standing Oct || 2: U8>R23>N10-23>T10-25 ; N10-23>U8>R23>T10-25
  Oct 0 Nov 10000 | N10-23:scheduled/scheduled Nov; R23:failed/reported ended 10-25 Nov(rev); U8:entry standing Oct || 1: U8>R23>T10-25>N10-23
  Oct 0 Nov 10000 | U8:entry standing Oct || 11: N10-23>U8>T10-25>R23 ; N10-23>T10-25>U8>R23 ; N10-23>T10-25>R23>U8 ; N10-23>R23>U8>T10-25 ; N10-23>R23>T10-25>U8 ; T10-25>N10-23>U8>R23 ; T10-25>N10-23>R23>U8 ; T10-25>R23>N10-23>U8 ; R23>N10-23>U8>T10-25 ; R23>N10-23>T10-25>U8 ; R23>T10-25>N10-23>U8

H7 failed receipt: 2 orders, 1 final state(s); decided by relative order of: nothing (order-independent)
  Oct 0 Nov 10000 | R8:accepted/reported Oct || 2: R8>F10-25 ; F10-25>R8

H7 failed entry: 2 orders, 1 final state(s); decided by relative order of: nothing (order-independent)
  Oct 0 Nov 10000 | U8:entry standing Oct || 2: U8>F10-25 ; F10-25>U8

H1-id returned,sched receipt: 6 orders, 2 final state(s); decided by relative order of: N10-23/R8, N10-23/T10-25
  Oct 0 Nov 10000 | N10-23:failed/scheduled ended 10-25 Nov(rev); R8:accepted/reported Oct || 1: R8>N10-23>T10-25
  Oct 0 Nov 10000 | R8:accepted/reported Oct || 5: R8>T10-25>N10-23 ; N10-23>R8>T10-25 ; N10-23>T10-25>R8 ; T10-25>R8>N10-23 ; T10-25>N10-23>R8

H1-id returned,sched entry: 6 orders, 2 final state(s); decided by relative order of: N10-23/T10-25, N10-23/U8
  Oct 0 Nov 10000 | N10-23:failed/scheduled ended 10-25 Nov(rev); U8:entry standing Oct || 1: U8>N10-23>T10-25
  Oct 0 Nov 10000 | U8:entry standing Oct || 5: U8>T10-25>N10-23 ; N10-23>U8>T10-25 ; N10-23>T10-25>U8 ; T10-25>U8>N10-23 ; T10-25>N10-23>U8

H3-id failed,sched receipt: 6 orders, 2 final state(s); decided by relative order of: F10-25/N10-25, N10-25/R8
  Oct 0 Nov 10000 | N10-25:failed/scheduled ended 10-25 Nov(rev); R8:accepted/reported Oct || 1: R8>N10-25>F10-25
  Oct 0 Nov 10000 | R8:accepted/reported Oct || 5: R8>F10-25>N10-25 ; N10-25>R8>F10-25 ; N10-25>F10-25>R8 ; F10-25>R8>N10-25 ; F10-25>N10-25>R8

H3-id failed,sched entry: 6 orders, 2 final state(s); decided by relative order of: F10-25/N10-25, N10-25/U8
  Oct 0 Nov 10000 | N10-25:failed/scheduled ended 10-25 Nov(rev); U8:entry standing Oct || 1: U8>N10-25>F10-25
  Oct 0 Nov 10000 | U8:entry standing Oct || 5: U8>F10-25>N10-25 ; N10-25>U8>F10-25 ; N10-25>F10-25>U8 ; F10-25>U8>N10-25 ; F10-25>N10-25>U8

H1-id returned,conf receipt: 6 orders, 2 final state(s); decided by relative order of: N10-23/R8, N10-23/T10-25
  Oct 0 Nov 10000 | N10-23:failed/scheduled ended 10-25 Nov(rev); R8:accepted/reported Oct || 1: R8>N10-23>T10-25
  Oct 0 Nov 10000 | R8:accepted/reported Oct || 5: R8>T10-25>N10-23 ; N10-23>R8>T10-25 ; N10-23>T10-25>R8 ; T10-25>R8>N10-23 ; T10-25>N10-23>R8

H1-id returned,conf entry: 6 orders, 2 final state(s); decided by relative order of: N10-23/T10-25, N10-23/U8
  Oct 0 Nov 10000 | N10-23:failed/scheduled ended 10-25 Nov(rev); U8:entry standing Oct || 1: U8>N10-23>T10-25
  Oct 0 Nov 10000 | U8:entry standing Oct || 5: U8>T10-25>N10-23 ; N10-23>U8>T10-25 ; N10-23>T10-25>U8 ; T10-25>U8>N10-23 ; T10-25>N10-23>U8

H3-id failed,conf receipt: 6 orders, 2 final state(s); decided by relative order of: F10-25/N10-25, N10-25/R8
  Oct 0 Nov 10000 | N10-25:failed/scheduled ended 10-25 Nov(rev); R8:accepted/reported Oct || 1: R8>N10-25>F10-25
  Oct 0 Nov 10000 | R8:accepted/reported Oct || 5: R8>F10-25>N10-25 ; N10-25>R8>F10-25 ; N10-25>F10-25>R8 ; F10-25>R8>N10-25 ; F10-25>N10-25>R8

H3-id failed,conf entry: 6 orders, 2 final state(s); decided by relative order of: F10-25/N10-25, N10-25/U8
  Oct 0 Nov 10000 | N10-25:failed/scheduled ended 10-25 Nov(rev); U8:entry standing Oct || 1: U8>N10-25>F10-25
  Oct 0 Nov 10000 | U8:entry standing Oct || 5: U8>F10-25>N10-25 ; N10-25>U8>F10-25 ; N10-25>F10-25>U8 ; F10-25>U8>N10-25 ; F10-25>N10-25>U8
```
