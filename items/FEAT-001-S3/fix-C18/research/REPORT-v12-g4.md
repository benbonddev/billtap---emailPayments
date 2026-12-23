# Research report: group 4, "Stated requirements and tests" (M13, M14)

Source revision read: `baa5d7c9a2d40520cb320217923307745d285579` at `/home/claude/ep-src` (detached, clean before and after). Governing references: the fixed copies under `/home/claude/ep-ref/` (from `f91b06bc`), plus `D-014.md`. Nothing from any `items/` folder other than this dispatch's `in/` and `out/` was read. No web access, no other repository.

## Abbreviations

| Short | File | What the document says it is |
|---|---|---|
| S00..S07 | `context/specs/BillTap-Email-Payment-Detection/0N-*.md` (S03 = `03-Decisions-and-scheduling.md`) | **SPEC**: "Draft v2.13 for founder review" (S00:3); product authority (`04_DECISIONS.md:3-5`) |
| S05 rows | catalog rows in `05-Testing-and-scenarios.md` | **SCENARIO**: each row is a required test (S05:105) |
| DEC | `ep-ref/04_DECISIONS.md` | **RULING** (locked decisions; rank below the specs, `DEC:3-5`) |
| D-014 | `ep-ref/D-014.md` | **RULING**, disposition "adopt", but titled and described as a "proposed rule" listed for the owner |
| HANDOFF | `ep-ref/08_HANDOFF.md` rev 17 | **PROPOSAL**: "review-cleared — awaiting approval" (HANDOFF:6) |
| NOTES | `ep-ref/S3-DESIGN-NOTES.md` | **IMPLEMENTER SETTLEMENT**: choices inside the slice; "addition"/"exception" items are ruled on at slice close (NOTES:1-8) |

---

## M13 · C assumption: what the governing texts state

**Answer: the texts exist and state rules on all five topics, but not completely.** Order-independence, same-payment matching of corrections, the watch period, window opening/closing and asking on doubt are stated. Several points are silent or stated only by the implementer's notes, and there are a few inconsistencies (listed below).

### 13.1 Order of processing and its permitted effect

| Where | Paraphrase; scope and qualifiers | Status |
|---|---|---|
| S03:21 | Each claim keeps effective time, email-sent time and observed time; "Arrival order never decides what happened to the money." Unqualified. | SPEC |
| S03:39 | Owner resolved first; within one email claims are decided: statement, past-due, failed or returned, cancellation, received, scheduled, credit, each against the state earlier ones leave. A correction lands before a new payment; a statement opens its window before its scheduled claim. All commit with the processed mark. | SPEC |
| S03:159 | Same effective date, one attempt, return/failure vs receipt: return/failure wins "whichever arrived last". A new transfer needs the same-payment test to fail. | SPEC |
| S03:161 | Processing the same statement again changes nothing; a newer statement replaces the assertion. | SPEC |
| S03:130 | Which binding's search found an email never changes the answer. | SPEC |
| S00:68; S02:25; S05:37 | Same email/inputs, rules and stored verdict give the same result (replay determinism; says nothing about different orders of different emails). | SPEC |
| S04:206-208 | Stored decisions reproduce; repeat delivery of a committed change has no further effect; new evidence creates a superseding decision, old ones are never rewritten. | SPEC |
| S06:36-38, 06:58 | Extraction and owner resolution are deterministic/pure; `decide` decides an email's claims in S03's order; pure calculations may rerun after a revision conflict. | SPEC (contract) |
| S05:99 | "The worst bugs are orderings": the harness is to generate orderings of emails, buttons, edits, deadlines and crashes. | SPEC (test requirement) |
| S05 SEQ-02 (:343), SEQ-35 (:376), SEQ-39 (:380), SEQ-40 (:381), CYC-41 (:286) | Late failure after a retry leaves the bill paid; late receipt never restores a returned attempt; one email with a return and a new receipt decides the return first; same statement twice gives the same owed. | SCENARIO |
| HANDOFF:400-402 | `decide` evaluates one email's claims in S03's order, one proposal per claim. | PROPOSAL |
| NOTES:648-658 (A22) | A notice sent before the one a schedule rests on never changes it back. **Qualifier:** with either sent time unknown, a notice stating a change still changes it. | NOTES |
| NOTES:659-678 (A23(3)) | A failure and a receipt are tied by the same watch rule whichever is read first. | NOTES |
| NOTES:692-703 (A27) | A statement-borne claim older than what the cycle's balance rests on, or undatable when the cycle rests on a date, changes nothing about that balance. | NOTES |
| NOTES:745-758 (A31) | The host's order of a cycle's entries never decides which payment a claim is about. | NOTES |
| D-014:11-18 | A dated $0.00 statement closes a cycle only if it owes nothing as of that date, so statement-first and failure-first orders agree. | RULING ("proposed rule") |

### 13.2 Which payment and cycle a failure, return or cancellation belongs to

| Where | Paraphrase; scope and qualifiers | Status |
|---|---|---|
| S03:122 | A correction that identifies a payment is matched against existing attempts and allocations in any cycle, open or closed, including an earlier binding revision's. | SPEC |
| S03:157 | A **verified failed or returned** claim is matched by confirmation number, or by amount and date "when exactly one accepted payment fits". Payment marked failed with the effective date; allocations reversed; cycle reopens only if remaining payments no longer cover. Failed is final. A later receipt tied by number, or (no conflicting number) by amount and a date within 5 days of the payment, is evidence if dated on/before the failure, else asks. An untied receipt is a new payment. | SPEC |
| S03:133 | An earlier sender is read for corrections to payments recorded under it until their watch periods end; it can only correct, never create. | SPEC |
| S03:31-32 | Failed, returned, past-due and cancellation claims are always evaluated on their own; a weak link never suppresses them. | SPEC |
| S03:45-53, 63-70 | Outcome rules: tied to exactly one accepted payment: Reopen (uncovered) or Correct (still covered); more than one, or none on a closed cycle: Reconcile; cancellation of a **scheduled or assumed** payment on a closed cycle: Reopen; any on an open cycle: Alert; else Ignore. | SPEC |
| S06:37 | A claim about an existing payment is matched in any cycle; a new payment only in open cycles. | SPEC (contract) |
| S07:340 | The watch read includes closed cycles and payments recorded under an earlier sender, "because a correction is matched to the payment it names in whatever cycle holds it". | SPEC |
| S05 MN-03 (:440), MN-04 (:441), MN-57 (:494) | A correction is never skipped as a duplicate; a late failure never reopens a bill another payment covers; a claim identifying an existing payment never creates one and never changes another cycle. | SCENARIO |
| S05 CYC-33 (:278), CYC-38 (:283), BND-18 (:132), BND-20 (:134), SEQ-01 (:342) | Amount mismatch on closed cycle: Reconcile; October return leaves November alone; old sender's return still corrects October; processor failure notice tied by number else Reconcile. | SCENARIO |
| DEC:105 (DD-30) | A linked user payment and email payment are one transfer; a return resolved to the email payment applies to the pair. | RULING |
| NOTES:297-303 | Candidates are the bill's attempts (earlier revision: only its own, within watch). Tie by confirmation number (schedule ID for cancellation), else equal amount, dated on/before the claim "within 35 days", no conflicting number; one/several/none; none: owner is the "home" cycle (latest whose window opened by the date). | NOTES (partly superseded by A21) |
| NOTES:511-520 (A9) | A correction tied to one payment is owned by that attempt; the cycle is the payment's. | NOTES |
| NOTES:623-647 (A21) | Tie by number or schedule ID **whatever the kind**; else by amount and date to an accepted payment (email or user's entry) the failure follows **within that payment's watch period**, or a scheduled one within 35 days either side. A cancellation that fits a scheduled payment is that payment. Then a payment the same email reports. | NOTES |
| NOTES:648-658 (A22) | An already failed/cancelled payment still matches (kept as evidence). A claim number that names no email payment does not exclude the user's entries. | NOTES |
| NOTES:659-678 (A23) | A **return** ties only to a payment whose date has come; failure/cancellation still tie within 35 days either side. User entries are matched as the user corrected them (also A24). | NOTES |
| NOTES:229-232 (E5), 745-750 (A31(1)) | A cancellation of an accepted payment is treated as that payment's failure; recorded as an exception to the letter of S03's Reopen/Correct/Reconcile rows. | NOTES (exception) |

The attribution is to a **payment**; the cycle follows from the payment. No text says that a correction's cycle is chosen by a date window when it is tied to a payment.

### 13.3 How late a correction may take effect or arrive

| Where | Paraphrase; scope and qualifiers | Status |
|---|---|---|
| S03:155 | After any paid mark BillTap keeps watching the bound sender until the later of the next cycle's window opening and 14 days after the mark, never more than 35 days. The statement that opens the next window is always checked. | SPEC |
| S03:133, S03:114 | Earlier sender's corrections until watch ends; a refund asks only for a payment "still in its watch period". | SPEC |
| S03:138, S03:141 | Every run reads new mail from all bound senders; windows decide cycles, not which emails are read; emails after D+5 are still assigned. | SPEC |
| S02:142 | Spam is searched only during watch periods and autopay settlement; from spam only verified failure/return/past-due/cancellation counts. | SPEC |
| S02:113 | Sync search reaches at most 90 days back (45 days, the signature age limit, or further to the oldest open window, for mail leaving spam/trash). | SPEC |
| S02:156 | A signature verifies only within 45 days; an older notice is not verified (and S03:45/:70 then give Review, no money change). | SPEC |
| S05 CYC-12 (:257), CYC-16 (:261), CYC-19 (:264) | Watch lasts at least 14 days; a return 12 days after Auto close reopens; checks and spam searches stop 35 days after the mark. | SCENARIO |
| NOTES:28-31 | "Whether a claim's date falls in ... a payment's watch period" is a comparison of civil dates owned by S3: the watch of a payment marked on M (its effective date) ends on `min(M+35, max(nextWindowOpen, M+14))`. S4 owns when checks stop. | NOTES |
| NOTES:601-608 (A19(1)), 623-647 (A21(1)) | Amount-and-date ties: accepted payment within its watch period; scheduled payment within 35 days either side. No date limit is stated for ties by number or schedule ID. | NOTES |
| HANDOFF:453 | C4a: "Watch period ends" is a protection-removing deadline on anchored time; with no anchor the payment is "still watched". About when checks stop. | PROPOSAL |

No SPEC sentence says in terms that a correction **dated** after the watch end cannot be tied by amount and date, or gives a maximum lateness for a number-matched correction. The date-comparison reading is stated by NOTES only.

### 13.4 When a cycle opens and closes

| Where | Paraphrase; scope and qualifiers | Status |
|---|---|---|
| S03:140; DEC:128 (DD-31); HANDOFF:413-417 | Window opens at the statement date if a verified statement arrived; otherwise at the **later** of the day after the previous cycle's paid mark and D−21 (monthly) or D minus 70% of cycle length (DD-31/HANDOFF: round(0.7×cycleDays)). | SPEC / RULING / PROPOSAL |
| S03:141 | Window "closes for extra checks" at D+5; later emails are still assigned. | SPEC |
| S03:142 | New payment: oldest open cycle whose window has opened; Auto only if exactly one; none opened: oldest open cycle as early payment (never Auto/Pending). | SPEC |
| S03:35 | A receipt dated before the oldest open window never pays by Auto; it attaches to an earlier payment or asks. | SPEC |
| S03:150 | An earlier cycle still open past D+5 when a new one opens gets one question (including Skip). | SPEC |
| S03:63 | An explicit $0.00 statement closes its cycle; a $0.00 past due can settle earlier cycles. | SPEC |
| S05 CYC-04 (:249), CYC-44 (:289), SYNC-04 (:298) | Payment on statement day 22 days before due: window opened at statement; early receipt asks; a sent date in the home zone decides which window. | SCENARIO |
| NOTES:266-269 | "Paid mark" = previous cycle's latest counted payment's date; a date is "in" a window when the window opened on or before it. | NOTES |
| NOTES:511-520 (A9), 570-590 (A16) | A statement belongs to the first occurrence due on/after its date; a receipt not tied to a known payment: oldest open opened cycle, else a paid cycle whose window holds the date and is not past D+5, else oldest open as early. | NOTES |
| NOTES:609-615 (A20), 679-703 (A25, A27) | Only a statement or sent date opens a window; an older or undatable statement does not move one a newer statement set. | NOTES |
| NOTES:733-744 (A30); D-014 | A statement's closure is a $0.00 balance as of its date. D-014 restricts when it closes. | NOTES / RULING |

For corrections specifically, the only window-dependent quantity in the texts is the watch end ("next cycle's window opening", S03:155; NOTES:28-31). The texts do not say which opening is meant when a later statement moves it from the D−21 value. The words "provisional opening" occur in code (`relate.ts:67`) but in none of the texts (grep of `context/` and `ep-ref/`).

### 13.5 When attribution is uncertain

| Where | Paraphrase; scope and qualifiers | Status |
|---|---|---|
| S00:70, :72 | When rules cannot decide, BillTap asks; asking beats being wrong. | SPEC |
| S03:49, :69, :158 | Failed/returned that could belong to more than one payment, or to none on a closed cycle: Reconcile ("None of these"); nothing changes until answered. (On an open cycle with none tied: Alert, S03:52, :66.) | SPEC |
| S03:45, :70, :162, :163 | Unverified or probation: Review, no change to payments or totals. | SPEC |
| S03:160, :161 | Unreadable statement dates: Ask. A return dated only by sent time counts as on/before the statement if sent then; sent later: Reconcile. | SPEC |
| S03:29, :131 | Possible match or several candidate bills: Ask / picker; neither Auto nor Pending. | SPEC |
| S05:105 | Non-closing outcomes are one of: ask, ordinary reminder, attach evidence, reopen. | SCENARIO |
| DEC:155, :177, :195 (DD-42) | An `uncertain` occurrence is decided under degraded trust; the corrected form includes **Correct → Reopen**; Alert, Reopen, Reconcile, Review unchanged. | RULING |
| NOTES:226-228 (E4), 733-744 (A30(1)) | A return whose date cannot be told against the statement, including a closure with no readable date: Reconcile. | NOTES |

### Exceptions and limits stated (collected)
35-day cap and 14-day floor on the watch (S03:155); "exactly one accepted payment" (S03:157); 5 days for a later receipt (S03:157); earlier sender until watch ends (S03:133); return-dated-by-sent-time rule (S03:161); spam only in watch/settlement (S02:142); 45-day verification age and 90-day search (S02:113, :156); 35 days either side for scheduled payments and "a return ties only to a payment whose date has come" (NOTES A19, A23); unknown sent time lets a notice change a schedule (NOTES A22); D-014's condition on $0.00 closure; DD-42's Correct → Reopen; E5's cancellation-as-failure.

### Silences
1. Order of two correction claims of the same rank in one email ("failed or returned" is one rank, S03:39): none stated.
2. Order across separate emails, or across events of one email, beyond S03:21's "arrival never decides": no rule for how two corrections of different payments interact.
3. Whether a return read **before** the statement that it post-dates, when dated only by sent time, must end in the same state as the reverse order: S03:161 gives the Reconcile rule only for "sent later than the statement" and does not mention reading order.
4. Maximum lateness of a number-matched correction; whether a correction dated after the watch end can tie by amount (NOTES only, see 13.3).
5. Which window opening bounds the watch when a statement arrives or moves after the paid mark.
6. Whether a correction dated before a cycle's window opens can concern that cycle (other than through the payment it ties to).
7. Cancellation in S03's matching paragraph (S03:157-158) and in the Correct/Reconcile rows: not named (NOTES E5 fills this).

### Statements that conflict
| # | Texts | Nature |
|---|---|---|
| C1 | D-014 vs S03:63 | S03 closes on explicit $0.00 without condition; D-014 adds one and says so itself. |
| C2 | DD-42 corrected (DEC:195) vs S03:68 | For an uncertain occurrence a Correct becomes Reopen. A ruling ranking below the spec; applies only to `uncertain`. |
| C3 | NOTES E5/A31 vs S03:51, :47-49, :67-69 | Accepted-payment cancellation handled as a failure; the spec rows name only failed/returned (Reopen names cancellation only of scheduled/assumed). Recorded as an exception. |
| C4 | NOTES:297-303 vs NOTES:623-647 | Body says "within 35 days"; amendment A21 replaces it by the watch period for accepted payments. Same pattern for credits: A19(5) (NOTES:601-608) "35 days" vs A21(4) watch period. |
| C5 | S03:21 vs S03:161 (possible tension) | The sent-date rule reads a return against the statement; with the statement read second there is nothing yet to compare with. The texts do not reconcile the two. A test asserts that the two orders end differently (M14, `reviewCycle18.test.ts:2289`). |

**Reach and why:** *enumerated* for the listed files (every `context/` file, every spec file and both images, `D-014.md`, `04_DECISIONS.md`, all of `S3-DESIGN-NOTES.md`); **08_HANDOFF.md was read only in part**, so for it the answer is *observed*, and "silent" means silent in the parts read and searched.

**Coverage.** Read in full: `context/{SCOPE, MODULE, CONTRACTS, HOST-REFERENCE, SETUP, WORKSPACE-UPGRADE-2026-12-07, WORKSPACE-UPGRADE-REVIEW-1, -2}.md`; `context/specs/BillTap-Email-Payment-Detection/{README, 00..07}.md` and its two PNGs; `ep-ref/{D-014, 04_DECISIONS, S3-DESIGN-NOTES}.md`. HANDOFF lines 1-232, excerpts of 240-334, 364-520, 628-657, 836-984, 986-1057, 1158-1175, plus keyword greps. Not read: `DESIGN.md` / `AUTHORITY.md` (not provided as references). Git history: not consulted for the texts.

**What surprised me.** The correction-matching window that the code and tests work with is stated almost entirely in the implementer's notes (A19, A21-A23), not in the spec; the notes' own main body is out of date against their amendments.

---

## M14 · C assumption: which tests and written scenarios exercise the date bounds

**Answer: they exist, unevenly.** The watch-end arithmetic for went-out corrections, and the balance-date test, are pinned to the day, almost all by one file (`reviewCycle18.test.ts`, S-75 to S-77). The 35-day scheduled-payment window, the same-payment tolerances, the reported-failure window, the exact day of the credit watch, and several equality boundaries are not held by any engine test. No test runs two separate correction events in both orders.

All test paths below are under `src/engine/__tests__/`; code paths under `src/engine/`.

### 14.0 Method (needed to judge reach)
In a disposable copy under `/tmp`: `npm ci --ignore-scripts`; `npx jest src/engine` gave **27 suites, 801 tests, all pass**. (a) A logging wrapper on `resolveCorrection` (`owner.ts:624`) and `decide` recorded every correction matched in that run: 101 test source sites (appendix). (b) **79 one-line mutants** of date bounds, each run against all 801 tests: 49 made at least one test fail, 30 made none fail. "Not pinned" below means a mutant survived. It does not mean the line is never executed. The mutants are single replacements (mostly ±1 day, or `<`/`<=`), so a failing test shows the value is held on that side only. `typecheck` was not run. Non-engine tests (`src/core`, `src/records`, `src/store`) import nothing from the engine.

### 14.1 Bounds and the tests that hold them

| Bound (code) | Change tried | Tests that fail (literal dates) |
|---|---|---|
| Watch floor mark+14 (`relate.ts:128`) | 13 / 15 | `reviewCycle18.test.ts:2398, 2411, 2478` (15 also `2486, 2501, 2530`): paid Oct 10, ends Oct 24 |
| Watch cap mark+35 (`relate.ts:128`) | 34 / 36 | `:2398, :2411` mode cap35: paid Oct 10, next due Dec 15; Nov 14 in, Nov 15 out |
| No next occurrence, +35 (`relate.ts:116`, `:137`) | 34 / 36 | `:2398, :2403` (and `:2411` for `:137`): Oct 10 → Nov 14 |
| Monthly provisional D−21 (`relate.ts:68`) | 20 / 22 | `:2398, :2411, :2421, :2501` (next due Nov 15 → Oct 25); `decideStatements.test.ts:89` (statement Oct 1, $100 due and $0 past due); 22 also `:2135, :2454, :2522` |
| Other cadence 0.7×cycleDays (`relate.ts:68`) | 0.65 / 0.75 | `:2398, :2411` modes nonmonthly (cycleDays 19 and 18, next due Nov 10; Oct 28 in, Oct 29 out) |
| Recorded statement date replaces provisional opening (`relate.ts:82`) | ignored | 13 fail: `:2398, :2411, :2478, :2486, :2530`, `decideStatements.test.ts:89` |
| Opening raised to day after previous paid mark (`relate.ts:91-92`) | removed; same day | only `reviewCycle18.test.ts:1643` (a **receipt** test: full Nov 4 mark, next opening Nov 5) |
| Correction end = max(ordinary, provisional) (`relate.ts:145`) | ordinary only | 22 fail (`:2135, :2398, :2411, :2421, :2444, :2454, :2522`) |
| same | provisional only | `:2398, :2411` (mode W-later: statement Nov 5) |
| Correction opening raised by this cycle's counted payments (`relate.ts:141-142`) | removed; same day | only `:2444`: payment Nov 1; return Nov 2 in, Nov 3 out |
| Correction on the payment date itself, `mark <= date` (`owner.ts:645`) | `<`; lower bound removed | `:2411` (Oct 10); removed also `:2501, :3021` |
| End inclusive (`owner.ts:645`) | `<` | 24 fail |
| Which kinds get the correction end (`owner.ts:642-643`) | drop returned / drop failed / add cancelled / ignore `dateMeaning` | returned: 18 fail; **failed: only `:2411` mode M**; cancelled: only `:2486`; dateMeaning: only `:2486` |
| Return cannot precede a scheduled payment's date (`owner.ts:655`) | removed | only `reviewCycle9.test.ts:68` (scheduled Nov 3, return Oct 28) |
| Statement belongs to first due date ≥ its date (`owner.ts:186`) | `>` | 10 fail (`reviewCycle5.test.ts:40`, `reviewCycle6.test.ts:58, 65`, `reviewCycle18.test.ts:2182, 2304, 2342, 2358, 2367`) |
| Past-due cycle `dueDate < date` (`owner.ts:206`) | `<=` | `reviewCycle6.test.ts:58` |
| Paid-cycle window end D+5 (`owner.ts:219`) | 6 | `decideOutcomes.test.ts:461` (paid Sep 28 for Sep 30; receipt Oct 6 asks early for Oct 30) |
| Home cycle `opens <= date` (`owner.ts:257`) | `<` | `reviewCycle18.test.ts:1643` only |
| Ended payment near a receipt, ±5 (`owner.ts:455`) | 4 | `reviewCycle18.test.ts:1631` |
| User entry near a receipt, ±5 (`owner.ts:499`) | 4 / 6 | `reviewCycle15.test.ts:87` (entry Nov 3, receipt Nov 8 asks); `reviewCycle16.test.ts:119` (entries Nov 3 and 8, receipt Nov 9 attaches to Nov 8) |
| Receipt on/before failure date (`owner.ts:420`) | `<` | `reviewCycle18.test.ts:1691`; `decideOutcomes.test.ts:673` (both Oct 1) |
| Email credit watch (`owner.ts:717`) | removed | `reviewCycle18.test.ts:1838` (credit Nov 6), `decideOutcomes.test.ts:766` (paid Oct 3, credit Oct 20) |
| User-entry credit watch (`owner.ts:733`) | removed | `decideOutcomes.test.ts:766`, `reviewCycle17.test.ts:155`, `reviewCycle7.test.ts:136` (entry Sep 3, credit Oct 1) |
| Sent-date return after balance date → unknown (`decide.ts:507`) | disabled | `reviewCycle18.test.ts:1123, 2289`; `reviewCycle7.test.ts:87`; `reviewCycle16.test.ts:69`; `reviewCycle17.test.ts:54` |
| Older-than-balance `<` (`decide.ts:467`), older statement `<` (`decide.ts:1027`) | `<=` | `reviewCycle18.test.ts:2077, 2092`; `:2046, :2246` |
| Add-back: entry `paidOn <= asOf` and `failedOn > asOf` (`combine.ts:155`) | `<`; `>=` | `reviewCycle18.test.ts:2170` (zero Oct 20; paid Oct 19/20/21; ended Oct 19/20/21) |
| Add-back: email `paidOn <= asOf` (`combine.ts:157`) | `<` | `reviewCycle18.test.ts:1123` |
| Add-back: email `endedOn > asOf` (`combine.ts:158`) | `>=` | `combined.test.ts:121` C3 (statement Nov 1 $20, $50 returned Nov 1: not added back); `reviewCycle16.test.ts:62` (paid Oct 26, $0 Oct 28, return Oct 28) |
| Payment after balance date `paidOn > asOf` (`combine.ts:159`) | `>=` | `combined.test.ts:146` (payment Nov 1 on a Nov 1 statement not subtracted) |
| Linked-pair window 5 days (`combine.ts:226`) | 4 / 6 | `reviewCycle1.test.ts:81` (Oct 1 and Oct 6), `reviewCycle18.test.ts:3021`; `combined.test.ts:734` (6 days apart) |

### 14.2 Bounds no engine test holds (mutant survived)

| Bound (code) | Mutant(s) that survived |
|---|---|
| Same payment, scheduled/assumed: −2 calendar days, +5 banking days (`relate.ts:163-164`) | −1, −3, +4, +6 |
| Same payment, accepted: 5 days (`relate.ts:167`) | 4, 6 |
| Scheduled payment 35 days either side (`owner.ts:638, 655-656`) | lookback 34, 36, `>`; forward 34, 36. **`reviewCycle18.test.ts:2511` is titled "retains 35 days either side" but uses scheduled Oct 10 and return Oct 25.** |
| Cancellation prefers a fitting scheduled payment (`owner.ts:660-661`) | preference removed |
| Earlier sender's watch pre-filter (`owner.ts:627`) | removed (for amount ties the later test repeats the bound; a number/ID tie or a never-gone-out payment would differ, and no test has one past the bound) |
| Reported failure: 5 days after (`owner.ts:479`) | 4, 6 |
| `watchedAt` both ends (`owner.ts:331`) | `<` at either end |
| New payment / receipt assignment `opens <= date` (`owner.ts:266, 549`) | `<`: no test's result depends on a payment dated on the opening day here |
| Paid-cycle D+5 lower side (`owner.ts:219`) | 4 |
| Ended payment near a receipt, upper side (`owner.ts:455`) | 6 |
| Held-entry ±5 (`owner.ts:356`) | 4, 6 |
| Scheduled notice near ±5 (`owner.ts:564`) | 4, 6 |
| Older-notice comparison (`owner.ts:585`) | `<=` (equal sent times untested) |
| Sent-date return **on** the balance date (`decide.ts:507`) | `>=` |
| Past due contradicts payments after its date (`decide.ts:537`) | `>=` |
| Credit watch and reported-failure watch, exact end day | the floor/cap mutants failed only S-77 tests, so no credit or receipt test holds these exact days |

Two survivors may be unobservable by construction rather than untested: dropping `!cand.earlier` at `owner.ts:642` (the pool is already filtered by the ordinary watch at `:627`), and `>=`→`>` at `decide.ts:1067` (the equal-date row is the statement's own cycle unless two occurrences share a due date).

### 14.3 Main scenario sets (literal values and assertions)

**S-77**, `reviewCycle18.test.ts:2376-2540`. Base (`:2116-2126, :2378-2387`): cycle due Oct 15 owing $150; $100 transfer paid Oct 10 (forms H host entry, E email attempt, P linked pair, I both unlinked); next cycle due Nov 15 with recorded statement date Oct 20, $80 expected.
- Endpoint table `:2388-2397`, asserted directly on `watchEndsFor` / `correctionWatchEnd` (`:2398`) and through `decide` and replay (`:2411`). Columns: ordinary end / correction end / dates that match / that don't. M: Oct 24 / Oct 25 / Oct 10, 23, 24, 25 / Oct 9, 26. W-later (statement Nov 5): Nov 5 / Nov 5 / Oct 26, Nov 5 / Nov 6. minimum14 (next due Nov 1): Oct 24 / Oct 24 / 24 / 25. cap35 (due Dec 15): Oct 24 / Nov 14 / Nov 14 / Nov 15. nonmonthly (19 or 18 days, due Nov 10): Oct 24 / Oct 28 / 28 / 29. canceled-next (a cancelled Nov 1 occurrence is "next"): Oct 24 / Oct 24. no-next: Nov 14 / Nov 14. Assertion: match → overlay `failedOn` = date, cycle owes $150; else unchanged, settled. M runs failed and returned; others returned only.
- `:2421` forms H/E/P/I: Oct 25 ends, Oct 26 does not. `:2444` counted payment Nov 1: Nov 2 ties, Nov 3 doesn't. `:2454` two candidate entries, Oct 25: reconcile, both array orders. `:2466` number match Oct 25/26, conflicting number. `:2478` earlier revision: Oct 24 ties, Oct 25 not. `:2486` cancelled / sent / due / scheduled date meanings, unsigned, probation, number conflict, credit, all Oct 25: nothing changes. `:2501` user-corrected entry ($90, dated Oct 11): returns Oct 10 $90, Oct 25 $100 and Oct 26 $90 don't match; Oct 25 $90 does. `:2511` scheduled Oct 10, return Oct 25. `:2522` same return Oct 25 twice: one reversal. `:2530` same-email or reported evidence only: not tied.

**S-75**, `:2034-2110` (statement figure on a cycle due Nov 15; earlier $0 on Oct 28). `:2046` A-D: a return Nov 2 and a statement of Nov 6 ($135 / $45 / $150 / $85) **in both orders**, asserting money before and after; B and D then apply a second return (Nov 10, Nov 8) and repeat the statement. `:2069` repeat of a reopened zero; `:2077` positive same-date statement; `:2084` older / amountless statement; `:2101` Nov 10 balance with payments Oct 5, Oct 10, Nov 3, Nov 11.

**S-76**, `:2133-2372` (zero statements dated Oct 20 / Oct 28). `:2135` return Oct 23 or 25, forms H/E/P/I, **both orders**; `:2170` cutoffs Oct 19/20/21, **both orders**; `:2182` earlier due Oct 15/20/21; `:2246` own-cycle $0 Oct 28, return Nov 2, **both orders**, same end state; `:2278` closed Oct 10, zero Oct 25, return Oct 28, **both orders**, same end state; `:2289` **return dated only by sent time (Nov 2) and $0 of Oct 28, both orders, asserting different end states**: statement first → return reconciles, payment stays accepted, cycle settled; return first → payment failed, $100 owed; `:2299` sent/statement/due readings before and after a Nov 2 end.

**Other balance-date tests:** `combined.test.ts:38-83` (CYC-41 steps: statement Nov 1 $20; payments Oct 5, Oct 10, Nov 3, Nov 5); `:121` (returns Oct 28, Nov 4, Nov 1, undated); `:140-175`; `reviewCycle2.test.ts:119` (zero Oct 1, $40 returned Oct 5); `reviewCycle3.test.ts:48`; `reviewCycle16.test.ts:54-85` (paid Oct 26, $0 Oct 28; return/cancel Nov 2, Oct 28, sent); `reviewCycle17.test.ts:48-70`; `reviewCycle7.test.ts:87-93`.

### 14.4 One order or several
- **Supplied array order** is permuted automatically for every `run()` in suites built on `fixturesA.ts` (`afterEach` → `expectOrderFree`, `permute.ts:111-122`) and by `decideVariants` in `reviewCycle18.test.ts:836`. It reverses/rotates collections (claims, events, attempts, allocations, overlays, payments...). It does **not** renumber events or reorder separate calls, and the engine canonicalises supply order anyway (`decide.ts:101-111, 170-171`). Suites on `fixturesB.ts` only (`combined`, `decideCombined`, `matching`, `displace`) have no such hook.
- **Separate calls in both orders:** `reviewCycle18.test.ts:2046, 2135, 2170, 2246, 2278, 2289`, each one statement against one return. None is correction against correction.

### 14.5 What the mission asks to be checked off

| Item | Exercised | Not exercised |
|---|---|---|
| Correction kinds | returned, failed, cancelled all tied in some test | see matrix |
| Host entry (`HostBill...payments`; code calls these the user's own entries) | failed (`reviewCycle10.test.ts:26`; `reviewCycle18.test.ts:2411` M), returned (many) | **cancelled tied to a host entry: none** |
| Email attempt `reported` / `recorded` | returned and failed for both; cancelled for `reported` | cancelled `recorded` |
| Email attempt `scheduled` | failed, returned (`:2511`), cancelled | |
| Email attempt `assumed` | cancelled only (`decideCorrections.test.ts:202`) | failed, returned |
| Attempt source `manual` ("user entry" as an email-side record) | only in a combined-view test and `reviewCycle18.test.ts:2836` mode | **no correction test against one** (0 in the log) |
| Confirmation number absent / present | both, widely | |
| Payment date absent | A claim always has a date; "absent" shows as `dateMeaning`: `sent` (returned, failed, cancelled), `due` and `scheduled` (only `:2486`, returned, not tied). Stored payments require a date | failed or cancelled dated `due` |
| Provisional and recorded openings | both (14.1) | provisional opening raised by previous paid mark in a **correction** test (only `:1643`, a receipt) |
| Older schedule: earlier binding revision | `reviewCycle2.test.ts:107, 112`; `reviewCycle5.test.ts:79`; `reviewCycle18.test.ts:1123, 2478` | number tie after the earlier sender's watch |
| Older schedule: earlier notice (`noticeSentAt`) | scheduled claims only (`reviewCycle8.test.ts:86-93`) | with a correction (correction matching does not read it) |
| Older schedule: replaced occurrence key | correction then move (`reviewCycle18.test.ts:111`); move then correction (`:3078-3180`) | **correction on a payment whose key the host read no longer lists and which has not been moved** (0 in the log) |
| Statement figure on the cycle | returned (many), cancelled (`reviewCycle16.test.ts:74`, `17:54`), failed (only `reviewCycle18.test.ts:1123`) | failed against a host entry with a figure |
| Two+ corrections in one event | `reviewCycle18.test.ts:541` (failed Oct 12 + returned Oct 14, one payment, both claim orders); `:1012` O1/O6; `reviewCycle5.test.ts:79` (returned + cancelled Oct 6); `reviewCycle18.test.ts:1123` (S-71: two bills); `:1902` (one failure under two bindings) | **two different payments of one cycle in one event** |
| Two+ corrections, separate events | one order only: `reviewCycle10.test.ts:26` (returned Nov 14 then failed Nov 15, same entry); `reviewCycle18.test.ts:2046` B and D (two payments of one cycle, return Nov 2 then Nov 10 / Nov 8) | **each order: none** |

(Two claims of one kind in one interpretation are refused as malformed, `decide.ts:130-165`.)

### 14.6 Written scenarios
Engine tests carry the catalog ID in their titles for: CYC-05, 13, 14, 16, 18, 31, 33, 38, 41, 44; SEQ-01, 02, 22, 35, 39, 40; BND-18; MN-03, 04, 57, 62, 67, 68; ROLE-09. **No engine test title carries:** CYC-04, 12, 19, 36, 40, 42 (HANDOFF:960-961 assigns these to slice S4), BND-14, BND-20, ROLE-08, SIG-11, SYNC-04. A title search does not show that the behaviour is untested under another name. The handoff's S3 test list is HANDOFF:924-945. Scenario documents under `items/` were withheld and not read.

**Contradictions / disconfirming cases checked.** `combined.test.ts:741` says the exactly-5-days pin was removed, yet the 4-day mutant of the linking window still fails `reviewCycle1.test.ts:81` (5 days apart). The `:2511` title does not match its dates (above). `:2289` asserts order-dependent results, against the general wording of S03:21 (M13 C5).

**Reach and why:** *enumerated* for correction matching in the 27 engine suites (runtime log) and for the 79 mutated bounds. It is *observed*, not exhaustive, for bounds not mutated (for example `displace.ts:60` window filters, hold/settlement times) and for tests that merely pass through a window computation: every `decide` call on a cycle without a statement date computes a provisional opening, so only the pinning tests are listed.

**Coverage.** `src/engine/{relate, owner, decide, combine, allocation, canonical, claimOrder}.ts` (read in the parts cited; every date comparison in non-test engine sources listed by grep), `displace.ts` (grep), `ports/host.ts`, `records/records.ts`; `src/engine/__tests__/` (all suites run; fixtures, `permute.ts` and cited tests read; not every test body read); `syntheticS71.json`; `src/{core,records,store}/__tests__`, `src/testing` (grep only); no `.skip`/`.todo`/`.only` found under `src/`; `jest.config.js`. Git history: one `git log --oneline -3` of the application root, run to confirm the revision; one of those subjects names a C18 review record. Only the subject line was seen; no record was opened and nothing here rests on it.

**What surprised me.** (1) The "35 days either side" rule has a test by name but none by date. (2) None of the three same-payment tolerances is held. (3) One test asserts that reading order changes the money owed. (4) The engine reads `EngineState.reportedFailures` (`owner.ts:312`, `decide.ts:348`) but no engine change writes it.

---

## Cross-mission discoveries
- M13 ↔ M14: the text-level tension C5 (arrival order vs sent-date rule) is pinned as behaviour by `reviewCycle18.test.ts:2289`.
- M13 ↔ M14: the notes' same-day/5-day and 35-day rules (A19, A21) are the statements least held by tests: the scheduled 35-day window and the same-payment tolerances have no pinning test.
- `correctionWatchEnd` (`relate.ts:135-146`) takes the later of two window openings; the texts name only "the next cycle's window opening" (S03:155, NOTES:28-31). Its behaviour is pinned by S-77 tests.

## Partial or `trail cold`
None. Limits of reach are stated per mission: HANDOFF read in part (M13); unmutated bounds (M14). An observation that would settle the first is a full read of HANDOFF and of the design document it renders.

## Appendix: every test site where a correction reached matching
Format: `file:line | claims (R returned, F failed, C cancelled; date MM-DD; non-payment date meaning in brackets; first stated amount; # = carries a number or schedule ID) | tied payment (rep/rec/sch/asm = attempt source and date; host = user's BillTap entry and date) | link | cycle facts (open = recorded statement date, bal = balance date, zero = statement closure date; None = undated)`. Parametrised cases are merged; "(+n)" = more values. The test title at each line states its assertion.

sites 101
- decideCombined.test.ts:84 | R 10-20 $40 # | pay rep 10-11 | link one
- decideCombined.test.ts:99 | R 10-20 $40 # | pay rep 10-11 | link one
- decideCombined.test.ts:110 | R 10-20 $40 # | pay rep 10-11 | link one
- decideCombined.test.ts:117 | R 10-20 $40 # | pay rep 10-11 | link one
- decideCorrections.test.ts:34 | R 10-09 $100 # | pay rep 10-03 | link one
- decideCorrections.test.ts:57 | F 10-06 $100 | pay sch 10-05 | link one
- decideCorrections.test.ts:96 | R 10-09 $100 # | pay rep 10-03 | link one
- decideCorrections.test.ts:117 | R 10-09 $100 # | pay rep 10-03 | link one
- decideCorrections.test.ts:137 | R 10-15 $100 | pay rep 10-03 | link one
- decideCorrections.test.ts:202 | C 10-12 $100 # | pay asm 10-05 | link one
- decideCorrections.test.ts:224 | R 10-10 $75 | pay - | link none
- decideCorrections.test.ts:252 | R 10-15 $100 # | pay rep 10-03 | link one
- decideCorrections.test.ts:303 | R 10-06 $100 # | pay rep 10-03 | link one
- decideCorrections.test.ts:321 | R 10-06 $100 # | pay rep 10-03 | link one
- decideCorrections.test.ts:343 | F 10-06 $100 # | pay rep 10-01 | link one
- decideCorrections.test.ts:373 | R 10-06 $89.99 # | pay rep 10-01 | link one
- reviewCycle1.test.ts:125 | R 10-06 $100 # | pay rep 10-01 | link one
- reviewCycle1.test.ts:143 | R 10-19(sent) $100 # | pay rep 10-01 | link one
- reviewCycle1.test.ts:172 | C 10-06 $100 | pay - | link none
- reviewCycle10.test.ts:26 | F 11-15 $95, R 11-14 $95 | pay host 11-10 | link one
- reviewCycle16.test.ts:54 | R 11-02 $100 | pay rep 10-26 | link one | cycle open 10-28, zero 10-28
- reviewCycle16.test.ts:62 | R 10-28 $100 | pay rep 10-26 | link one | cycle open 10-28, zero 10-28
- reviewCycle16.test.ts:69 | R 11-02(sent) $100 | pay rep 10-26 | link one | cycle open 10-28, zero 10-28
- reviewCycle16.test.ts:74 | C 11-02 $100 | pay rep 10-26 | link one | cycle open 10-28, zero 10-28
- reviewCycle16.test.ts:81 | R 11-02 $100 | pay rep 10-26 | link one | cycle zero None
- reviewCycle17.test.ts:48 | C 11-02 $100 | pay rep 10-26 | link one | cycle zero None
- reviewCycle17.test.ts:54 | C 11-02(sent) $100 | pay rep 10-26 | link one | cycle open 10-28, zero 10-28
- reviewCycle17.test.ts:58 | C 11-05(sent) $100 | pay sch 11-10 | link one | cycle open 10-28, zero None
- reviewCycle17.test.ts:107 | C 11-02 $100 | pay rep 10-26 | link one | cycle open 10-28, zero None
- reviewCycle18.test.ts:300 | R 11-04 $100 # | pay rep 10-28 (already failed 11-03) | link one
- reviewCycle18.test.ts:111 | R 11-02 $100 | pay rep 10-26 | link one | cycle zero 10-28
- reviewCycle18.test.ts:358 | R 11-03 $100 # | pay rep 10-28 | link one
- reviewCycle18.test.ts:503 | F 10-30 $200 | pay rep 10-26 | link one
- reviewCycle18.test.ts:541 | F 10-12 $100, R 10-14 $100 | pay rep 10-08 | link one
- reviewCycle18.test.ts:570 | C 10-25 $100 # | pay - | link same_email
- reviewCycle18.test.ts:952 | C 10-08 $200 #, F 10-08 $0, F 10-08 $100, F 10-08 $200, F 10-08 $200 #, F 10-08 no-amt (+1) | pay rep 10-06, sch 10-06 | link none, one
- reviewCycle18.test.ts:1012 | F 10-12 $100 #, R 10-12 $100 #, R 10-14 $100 # | pay rep 10-06 | link one
- reviewCycle18.test.ts:1100 | F 10-02 $100 # | pay rep 10-01 | link one
- reviewCycle18.test.ts:1123 | F 10-03 $100 #, F 10-03 $50 #, F 10-09(sent) $50, F 10-09(sent) $70, R 10-02 $100 # | pay rep 10-01, sch 10-08 | link no-owner, one | cycle open 10-01, zero 10-01
- reviewCycle18.test.ts:1270 | F 10-04 $40 # | pay rec 10-02 | link one
- reviewCycle18.test.ts:1709 | R 10-10 $100 | pay rec 10-08 | link one
- reviewCycle18.test.ts:1732 | R 10-14 $100 # | pay - | link same_email
- reviewCycle18.test.ts:1746 | R 10-14 $100 # | pay - | link same_email
- reviewCycle18.test.ts:1891 | F 11-03 $100 | pay - | link several
- reviewCycle18.test.ts:1902 | F 10-04 $75 | pay - | link none
- reviewCycle18.test.ts:1931 | F 10-25 $100 | pay - | link several
- reviewCycle18.test.ts:2046 | R 11-02 $100 #, R 11-02 $40 #, R 11-08 $50 #, R 11-10 $60 # | pay rec 10-20, rec 10-26, rec 11-04 | link one | cycle bal 10-28, bal 11-06, open 11-06 (+1)
- reviewCycle18.test.ts:2069 | R 11-02 $100 # | pay rec 10-26 | link one | cycle bal 10-28, zero 10-28
- reviewCycle18.test.ts:2084 | R 11-08 $100 # | pay rec 10-26 | link one | cycle bal 11-06, open 11-06
- reviewCycle18.test.ts:2135 | R 10-23 $100, R 10-25 $100 | pay host 10-10, rec 10-10 | link one | cycle bal 10-20
- reviewCycle18.test.ts:2170 | R 10-19 $100, R 10-20 $100, R 10-21 $100, R 10-25 $100 | pay host 10-10, host 10-19, host 10-20, host 10-21 | link one | cycle bal 10-20
- reviewCycle18.test.ts:2246 | R 11-02 $100 # | pay rec 10-26 | link one | cycle open 10-28, zero 10-28
- reviewCycle18.test.ts:2278 | R 10-28 $100 | pay host 10-20 | link one | cycle open 10-25, zero 10-10, zero 10-25
- reviewCycle18.test.ts:2289 | R 11-02(sent) $100 # | pay rec 10-26 | link one | cycle open 10-28, zero 10-28
- reviewCycle18.test.ts:2411 | F 10-09 $100, F 10-10 $100, F 10-23 $100, F 10-24 $100, F 10-25 $100, F 10-26 $100 (+12) | pay host 10-10 | link none, one | cycle open 10-15, open 10-20, open 11-05
- reviewCycle18.test.ts:2421 | R 10-25 $100, R 10-26 $100 | pay host 10-10, rec 10-10 | link none, one | cycle open 10-20
- reviewCycle18.test.ts:2444 | R 11-02 $100, R 11-03 $100 | pay host 10-10 | link none, one | cycle open 10-20
- reviewCycle18.test.ts:2454 | R 10-25 $100 | pay - | link several
- reviewCycle18.test.ts:2466 | R 10-25 $100 #, R 10-26 $100 #, R 10-26 no-amt # | pay rec 10-10 | link none, one | cycle open 10-20
- reviewCycle18.test.ts:2478 | R 10-24 $100, R 10-25 $100 | pay rec 10-10 | link no-owner, one
- reviewCycle18.test.ts:2486 | C 10-25 $100, R 10-25 $100, R 10-25 $100 #, R 10-25(due) $100, R 10-25(scheduled) $100, R 10-25(sent) $100 | pay rec 10-10 | link none, one | cycle open 10-20
- reviewCycle18.test.ts:2501 | R 10-10 $90, R 10-25 $100, R 10-25 $90, R 10-26 $90 | pay host 10-10 | link none, one | cycle open 10-20
- reviewCycle18.test.ts:2511 | R 10-25 $100 | pay sch 10-10 | link one
- reviewCycle18.test.ts:2522 | R 10-25 $100 | pay rec 10-10 | link one
- reviewCycle18.test.ts:2530 | R 10-25 $100 | pay - | link none | cycle open 10-20
- reviewCycle18.test.ts:2637 | F 10-27 $100, F 10-27 $100 # | pay rec 10-20 | link one, several
- reviewCycle18.test.ts:2678 | F 10-27 $100 # | pay rec 10-20 | link one
- reviewCycle18.test.ts:2705 | F 10-27 $100 # | pay rec 10-20 | link one
- reviewCycle18.test.ts:2776 | F 10-27 $100 | pay - | link none
- reviewCycle18.test.ts:2819 | R 11-03 $100 # | pay rec 10-30 | link one
- reviewCycle18.test.ts:2923 | F 10-27 $100 # | pay rec 10-20 | link one
- reviewCycle18.test.ts:2958 | R 11-03 $100 # | pay rec 10-30 | link one
- reviewCycle18.test.ts:3021 | R 10-12 $40, R 10-12 $40 # | pay rec 10-10 | link none, one
- reviewCycle18.test.ts:3078 | F 10-20 $50 | pay - | link none
- reviewCycle18.test.ts:3116 | F 10-20 $50 | pay - | link none
- reviewCycle18.test.ts:3132 | F 10-20 $30 | pay - | link none
- reviewCycle18.test.ts:3143 | F 10-20 $50 | pay - | link none
- reviewCycle18.test.ts:3153 | F 10-20 $100 #, F 10-20 $50 | pay rec 10-16 | link none, one
- reviewCycle2.test.ts:107 | R 10-06 $100 # | pay rep 10-01 | link one
- reviewCycle2.test.ts:112 | R 10-06 $100 | pay - | link no-owner
- reviewCycle2.test.ts:119 | R 10-05 $40 # | pay rep 09-05 | link one | cycle zero 10-01
- reviewCycle3.test.ts:39 | C 10-03 $100 # | pay - | link same_email
- reviewCycle3.test.ts:42 | C 10-03 $100 # | pay - | link same_email
- reviewCycle3.test.ts:48 | R 09-25 $30 # | pay rep 09-05 | link one | cycle bal 09-10, zero 10-01
- reviewCycle3.test.ts:92 | C 10-04 $100 # | pay sch 10-05 | link one
- reviewCycle4.test.ts:57 | R 10-06 $100 | pay host 10-03 | link one
- reviewCycle4.test.ts:81 | R 10-05 $100 | pay - | link same_email
- reviewCycle4.test.ts:93 | C 10-03 $100 # | pay - | link same_email
- reviewCycle5.test.ts:23 | C 10-15 $100 | pay sch 11-03 | link one
- reviewCycle5.test.ts:79 | C 10-06 $100, R 10-06 $100 | pay rep 10-03 | link one
- reviewCycle7.test.ts:36 | R 10-14 $100 # | pay - | link same_email
- reviewCycle7.test.ts:59 | R 10-27 $100 | pay host 10-20 | link one
- reviewCycle7.test.ts:87 | R 11-02(sent) $50 # | pay rep 10-10 | link one | cycle zero 10-26
- reviewCycle7.test.ts:91 | R 10-23(sent) $50 # | pay rep 10-10 | link one | cycle bal 10-20, zero 10-26
- reviewCycle7.test.ts:109 | F 11-03 no-amt # | pay sch 11-03 | link one
- reviewCycle8.test.ts:31 | R 10-16 $100 | pay rep 10-10 | link one
- reviewCycle8.test.ts:42 | R 10-16 $25 | pay rep 10-10 | link one
- reviewCycle8.test.ts:59 | R 10-27 $100 # | pay host 10-20 | link one
- reviewCycle9.test.ts:60 | C 11-01 no-amt # | pay sch 11-10 | link one
- reviewCycle9.test.ts:68 | R 10-28 $100 | pay - | link none
- reviewCycle9.test.ts:118 | R 11-14 $95 | pay host 11-10 | link one
