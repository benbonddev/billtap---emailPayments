# Research report: group 3, consumers of the results (M11, M12)

Revision read: `/home/claude/ep-src` at `baa5d7c9a2d40520cb320217923307745d285579` (HEAD confirmed, `git status --porcelain` empty). Design references read from `/home/claude/ep-ref`.

Path shorthand: `E/` = `src/engine/`, `T/` = `src/engine/__tests__/`, `S/` = `context/specs/BillTap-Email-Payment-Detection/`. All paths are under `/home/claude/ep-src` unless they start with `/`.

## 0. Terms and how facts were obtained

- **Engine**: pure functions in `E/`. `decide()` turns an email's claims plus stored state into **proposals**. A proposal holds a rule ID, outcome, result, **changes** (state operations), **effects** (monitoring events), **cards** (questions for the user) and `inputs` (what it was decided from). `applyChanges` applies changes. A **combined view** derives what each cycle still owes.
- **Attempt**: an email-derived payment record (`scheduled`, `accepted`, `failed`, `cancelled`, `withdrawn`). **Entry**: a payment the user marked by hand. **Cycle / occurrence**: one due instance of a bill. **Mark**: the date a payment was made.
- **Correction**: a `failed`, `returned`, `cancelled` or `past_due` claim (`E/facts.ts:168-173`).
- **Not built**: there is no application layer. Nothing outside `E/` imports the engine, `src/app` holds only types, and there is no `src/index.ts`. So every "user-visible result" below is what the proposal says (card, effect), or a stated contract marked as such.

Reproduction: a disposable copy under `/tmp`, `npm ci --ignore-scripts`, `npx jest src/engine` = 27 suites, 801 tests pass. Probe tests called `decide()` and printed proposals. To move bounds by a day, offsets were added to `E/relate.ts`, `E/owner.ts`, `E/combine.ts` in the copy; with offsets at zero the same 801 tests pass. The registered roots were not touched.

Probe world, unless stated: one monthly $100 bill; cycles due 10-15, 11-15, 12-15 (year 2026; "Oct", "Nov", "Dec"); window openings Oct 09-24, Nov 10-25, Dec 11-24; a verified sender binding; one accepted $100 email payment `pa-1`, dated 10-01, confirmation `C-1`, allocated to Oct.

---

# M11. A verified correction that relates to no payment, to several, or only outside every bound

## M11.1 How a non-match arises

`resolveCorrection` (`E/owner.ts:624-709`) tries, in order:

1. **Confirmation number or schedule ID** over all non-withdrawn attempts (`:629-634`). For the current sender revision there is **no date bound** on this route.
2. Else **amount plus date** (`:636-675`): accepted payments and the user's entries need `mark <= claim date <= watch end` (`:644-645`); never-sent scheduled payments need date within 35 days (`:654-656`).
3. Exactly one hit → `link 'one'` (`:676-686`). More than one → `link 'several'` (`:687-696`). Zero → earlier sender revision returns nothing (`:697`); else a payment reported in the same email → `'same_email'` (`:699-705`); else `link 'none'` on the **home cycle**, meaning the latest cycle whose window had opened by the claim date, else the first cycle (`:706-708`, `:254-259`).

So "only outside every bound" is handled the same as "no payment". The exception: an identifier match ignores dates. A `C-1` return dated before the payment (09-01) or months after it (2027-05-01) reopens Oct (observed).

For an **earlier** sender revision, step 1 also requires `claim date <= watch end` (`:626-628`), and a miss gives no owner.

`past_due` is never matched to a payment; it goes to a cycle by date (`E/owner.ts:183-208`). On a closed cycle it reopens if its amount exceeds the payments dated after the statement date (`E/decide.ts:537-540`, `E/rules.ts:121-125`); on an open one it alerts (`:139-145`). (derived from code)

## M11.2 Cases: rule, proposal, changes, visible result

Rules are first-match (`E/rules.ts`). "Verified" means trusted and not on probation.

| Case | Rule → outcome / result | Changes | Card and effect | Reach |
|---|---|---|---|---|
| **None**, home cycle closed, failed or returned | `R6.failed.reconcile` (`rules.ts:112-115`) → reconcile / asked | none | `which_payment_failed` [didnt_go_through, reject]; `payment_needs_review` medium (`decide.ts:718-725`) | observed |
| None, home closed, cancelled | `R6.not_contradicted` (`:146`) → ignore / ignored | none | **nothing** | observed |
| None, home open, failed/returned/cancelled | `R6.open.alert` (`:139-145`) → alert / applied | none, except `end_hold` if the cycle stores hold instants | **no card**; `payment_failed` high (`decide.ts:1116-1124`) | observed |
| None, unverified or probation | `R5.review` (`:76-79`) → review / reviewed | none | `failure_unverified` [didnt_go_through, did_pay], no payments listed; `payment_needs_review` medium (`decide.ts:726-733`) | observed |
| **Several** payments, one bill (two attempts, or attempt + entry) | `R6.several` (`:82-89`) → reconcile / asked, open or closed cycle | none (so no `end_hold`, even on an open cycle with a hold) | card **lists the matching attempts and entries**; `payment_needs_review` medium | observed |
| Several + probation | `R5.review` | none | review card listing both | observed |
| Several **bills/interpretations** (two bindings fit) | `R6.several` → reconcile; proposal bill and occurrence are null | none | card has bill/cycle **options only, no payments** (`decide.ts:782-818`); one `payment_needs_review` per bill, occurrence null | observed |
| Earlier sender, no own payment matches (or number match after watch) | `R6.no_owner` (`:81`) → ignore | none | nothing | observed |
| Paused binding | `R4.unbound` (`:64`) → ignore | none | nothing | observed |
| Matched attempt has no allocation; or bill has no cycles | no owner → `R6.no_owner` | none | nothing | derived (`owner.ts:680, 690, 703, 707`) |

Details of the reconcile card for "none": it lists the **accepted payments of the home cycle** (or, with none, that cycle's entries), even when their amount differs (a $75 return lists the $100 `pa-1`) or their date is outside the bound (`decide.ts:722-723`). Payments on other cycles are not listed. With every cycle skipped, the card lists no payment at all (observed).

In the two-bills case, every bill that is a candidate counts, because a current-revision candidate always resolves at least to `link 'none'`. So a confirmation number that matches only bill A still yields the two-option card (observed). Probation does not send this case to Review: the neutral facts set `probation: false` (`decide.ts:315-316`) (observed).

Effect on settled state: in all the non-match cases the combined figures are unchanged. A paid cycle stays settled. In the open-cycle alert, an unmatched scheduled attempt also stays as it was.

A **cancelled occurrence** counts as "open" for corrections: `isClosed` looks only at `closedBy` or `settled` (`decide.ts:486-490`). A failed, returned or cancelled claim homed on a cancelled Nov gives the high alert on it, with no changes (observed). `isOpen` says it is not open (`E/relate.ts:73-77`).

## M11.3 Is the correction retained, and in what form

- **No change kind records an unmatched correction** (`E/types.ts:108-209`). The only retained form inside the engine's output is the proposal itself, whose `inputs.context` carries the claims and the state (`E/decide.ts:1127-1156`). Ignore and alert proposals carry it too.
- **Evidence** is attached only for `R8.same_payment` and `R6.already_ended` with an attempt (`decide.ts:697-701`). No non-match case attaches any.
- **Records**: `Decision` (with `inputs`), `Card`, `ReadLogEntry`, `MonitoringEvent` types exist (`src/records/records.ts`, `Decision` at `:145-160`). No production code writes them. There is no record kind for a reported failure.
- **`reportedFailures`** is an *input*: "failures, returns and cancellations already read for the candidate bills, verified, that tied to no known payment", which the caller ("S6") supplies for 35 days (`E/types.ts:61-75`). Nothing in `src/` produces it. The code does not say which proposal outcomes qualify.
- **Retention contract (not built)**: read-log entries, processed messages with no evidence and delivered effects are pruned after 120 days (`S/04-Data-privacy-and-compliance.md:231`). "Ignore: No bill change; logged with its reason" (`S/03-Decisions-and-scheduling.md:71`).

## M11.4 Every later operation that reads the retained form

| Reader | What it reads | Effect |
|---|---|---|
| Receipt resolution (`E/owner.ts:308-314, 474-485`) | `reportedFailures` + failures in the same email | Ties a later receipt to the failure (see below) |
| Scheduled notice (`E/decide.ts:348-350`) | `reportedFailures` (all three kinds) | `current: false` → a `notice`, no attempt or hold (`R8.notice`) instead of `pending` with attempt and hold (observed) |
| Canonical ordering / shape check (`E/canonical.ts:120`; `E/replay.ts:72`) | the field | ordering and validation only |
| `replay` (`E/replay.ts:33-67`) | recorded `Decision.inputs` | re-derives the **same** decision from the **recorded** state; it cannot attach anything new |
| **Correction resolution** (`E/owner.ts:624-709`) | does **not** read `reportedFailures` | a later correction is unaffected by an earlier unmatched one |

Later receipt with a kept $100 failure dated 10-02 and no payment on record (observed):

| Receipt date | Result |
|---|---|
| 10-01, 10-02 | `R9.kept_as_evidence` ignore. **No change, no card**; the cycle stays unpaid and nothing is attached to either item |
| 10-03 … 10-07 | ask `receipt_after_return` [record, reject]; the card names no attempt |
| 10-08 (more than 5 days after) | `R9.auto`: recorded as a new payment |
| 10-01 with no kept failure | `R9.auto` |
| 10-01, different amount ($90) | ask `partial` |

The route by confirmation number has no date bound (`E/owner.ts:475`): a receipt 12-20 with the same number, or a kept failure dated 2025-01-01, still gives `receipt_after_return`. The 35-day limit on `reportedFailures` is only the caller's stated duty.

Same email (observed):
- receipt + return dated the same day, nothing stored: return → `R6.same_email` ignore **and** receipt → `R9.kept_as_evidence` ignore. **Nothing is recorded at all.**
- receipt dated after the return: alert, plus `receipt_after_return` ask.
- scheduled + cancelled: `R6.same_email` ignore plus `R8.notice`; no attempt.

## M11.5 Ways it can still be attached to a payment

1. **User answer to the card.** Actions `didnt_go_through {payment?}`, `reject`, `did_pay` are declared (`src/app/types.ts:29-48`); the `act` core is a declaration only (`:190-196`). **No engine function applies an answer** (non-test search for `didnt_go_through|did_pay`: only `records.ts:36`, `app/types.ts:36-37`, `decide.ts:720, 728, 814, 1107`). *Not built.* Contract: "A payment; none of these" → `didnt_go_through` with that payment, or `reject` (`S/07-BillTap-App-Integration.md:271`); "nothing changes until answered" (`S/03…:69`). The two-bills card carries no payment to choose.
2. **Same failure decided again after the payment exists.** It then ties: `R6.failed.reopen`, reversing the attempt, or writing a failed overlay on a user entry (observed). Something must call `decide` again. *Not built.* Contract: only **open** decisions (asked, held, noticed, reviewed) are re-decided when their inputs change, never applied or ignored ones (`/home/claude/ep-ref/08_HANDOFF.md:418-425`, DD-26). Under that contract a reconcile or review outcome is eligible; an alert (`applied`) and an ignore are not.
3. **The same notice arriving again as new mail** resolves against current state. With no payment it repeats the same result, including a second `payment_failed` (observed, with `reportedFailures` supplied).
4. **A later receipt** never attaches the failure to a new payment record. It only yields the kept-as-evidence or ask results above, and only if `reportedFailures` is supplied.

## M11.6 Final consumers

| Consumer | State in this repository | Result for a non-match |
|---|---|---|
| Cards | produced; no UI | per M11.2. Contract: an attention item becomes one actionable notification (`S/07…:429`). Question cards are not finalizer inputs (`/home/claude/ep-ref/08_HANDOFF.md:320`) |
| Recorded evidence | change kind exists | none |
| Reported failures | input only | producer not built |
| Activity / audit | `Decision`, `ReadLogEntry`, `MonitoringEvent` types only | no writer. Contract: events exposed by `monitoringEvents()`, log by `readLog()` (`S/07…:457-465`); `payment_needs_review` medium, `payment_failed` high (`S/03…:249, 252`) |
| Reminders | not built | Only `end_hold` on the open-cycle alert. It is emitted only if the cycle stores `holdEndsAt` or `backupReminderAt` (`decide.ts:550-553`), which `set_hold` does not write (`E/state.ts:172-182`). Contract: "Alert… any hold ends and the reminder returns" (`S/03…:66`). Reconcile emits no reminder change |
| Late-fee handling | **none** in `src/` | The only "late fee" contract found is a past-due keyword "late fee charged" (`S/02-Detection-and-trust.md:182`); no parser in the repository |
| Settled state | combined view | unchanged |

## M11.7 Tests that pin it

- `T/decideCorrections.test.ts:224` return tied to no payment on a closed cycle reconciles and changes nothing; `:57` alert ends the hold; `:117` unverified → Review.
- `T/reviewCycle18.test.ts:952` (F1–F10 cardinality, identifier precedence); `:1732` (named receipt and return, all supply orders); `:2530` (same-email or reported evidence alone makes no change); `:2776` (failure question naming no payment).
- Receipt kept as evidence: `T/decideOutcomes.test.ts:673`; `T/reviewCycle9.test.ts:86`; `T/reviewCycle17.test.ts:99`.
- Rule overlaps: `T/outcomeTable.test.ts:239, 241`.
- No test was found (search `state: 'canceled'` in `T/`) that pins a correction homed on a cancelled cycle; `T/reviewCycle3.test.ts:70` covers receipts only. The other hits (`reviewCycle18.test.ts:2197, 2325, 2381`) were not read in full.

## M11.8 Contradictions and disconfirming checks

- Checked whether any non-match writes state: none did, except the conditional `end_hold`.
- Checked whether `resolveCorrection` reads `reportedFailures`: it does not.
- Checked whether the number route is date-bounded (it is not, current revision).
- `S/03…:157` describes matching "by confirmation number, or by amount and date when exactly one accepted payment fits". The code also matches schedule IDs, user entries and scheduled attempts (`owner.ts:624-675`).
- `S/03…:69` words Reconcile for "more than one payment, or to none on a closed cycle". The code agrees for failed and returned. For cancelled with no payment on a closed cycle it ignores (`rules.ts:112-115` covers only failed/returned).

**Reach.** Single-bill, verified correction with `link 'none'`: **derived** from `rules.ts:76-146` (failed/returned: closed → reconcile, open → alert; cancelled: closed → ignore, open → alert). Listed cases: **observed**. What a caller does with a proposal, card answers, `reportedFailures` production: **unresolved** (not built).

**Coverage.** `E/{owner,decide,rules,facts,relate,state,types,replay,canonical}.ts`; `src/{records/records.ts, app/types.ts, store/effects.ts}`; greps over non-test `src/` for `reportedFailures`, `didnt_go_through|did_pay`, late/lateFee, engine imports; `S/` 02, 03, 04, 05, 07 (cited parts), 01; `ep-ref` 08_HANDOFF, S3-DESIGN-NOTES, 04_DECISIONS, D-014 (parts). No Git history read.

**What surprised me.**
- A failure outside the watch usually becomes a high "payment failed" alert on the **next** cycle, with no card, nothing retained by the engine, and the paid cycle still settled (observed: watch ends 10-25; a $100 return dated 10-26 alerts Nov).
- A receipt and return in one email, same day, leave no record.
- A cancelled cycle reads as open.
- An exact confirmation-number match on one of two candidate bills gives a card that lists no payment.

---

# M12. Every date bound, its consumers, and the effect of moving it one day

## M12.1 Bound inventory and consumers

"Kinds" are the claim kinds served. `addDays` is calendar days.

| ID | Bound | Defined | Consumed at | Kinds |
|---|---|---|---|---|
| B1 | Provisional opening: due − 21 (monthly) or − round(0.7 × cycle days) | `E/relate.ts:67-70` | B2 (`:83`); correction watch (`:139`) | via B2, B5 |
| B2 | Window opening: stored `statementDate`, else B1 raised to the day after the latest counted payment of a settled previous cycle | `relate.ts:80-96` | next-cycle end of watch (`:117, :138`); `receiptCycle` `owner.ts:219`; `homeCycle` `:257`; `newPaymentCycle` `:266`; early confirm `:412`; `assignReceipt` `:549, :555` | all but statement |
| B3 | D+5 of a cycle (calendar) | `owner.ts:219` | `receiptCycle` → `assignReceipt` `:552` → receipts, `laterCycle` `:246`, `watchedAt` `:330` | received |
| B4 | Watch end: min(max(next opening, mark+14), mark+35); mark+35 if no next cycle | `relate.ts:109-131` | earlier-revision correction filter `owner.ts:627`; correction window `:643-645`; `watchedAt` `:331` (B11, `namesReceived` `:300`); credit attempts `:717`, entries `:733` | failed, returned, cancelled, credit, received |
| B5 | Correction watch end: later of B4 and the B1-based variant | `relate.ts:135-146` | `owner.ts:642-645`, only current revision, failed/returned, date meaning "payment" | failed, returned |
| B6 | Lower bound `mark <= claim date` | `owner.ts:645, 717, 733, 331` | same as B4 | same |
| B7 | Scheduled same-payment: date −2 … +5 **banking** days | `relate.ts:162-166` | `owner.ts:458` | received |
| B8 | Accepted same-payment ±5 | `relate.ts:167` | `owner.ts:458` | received |
| B9 | Ended/withdrawn attempt ±5 | `owner.ts:454-455` | `:456, :458, :468` | received |
| B10 | User entry ±5 | `owner.ts:499` | `:493-521` | received |
| B11 | Reported failure: in watch, or up to 5 days before the receipt | `owner.ts:478-479` | `:480-485` | received |
| B12 | Entry/held-payment ±5 | `owner.ts:356` | `heldPayment` → `confirmChecks` `:377`, step 5 `:533` | received |
| B13 | Scheduled notice vs accepted attempt or entry ±5 | `owner.ts:564, 590, 599` | `:588-606` | scheduled |
| B14 | Exact date equality (no identifiers) | `owner.ts:285, 590, 587` | `namesScheduled` (correction same-email `:700`; notice current-check `decide.ts:350`); known or changed schedule | scheduled, corrections |
| B15 | Never-sent scheduled: ≥ date−35, and ≤ date (returned) or date+35 | `owner.ts:638, 655-656` | `:651-657` | failed, returned, cancelled |
| B16 | Same-payment pairing of entry and email payment ±5 | `E/combine.ts:226` | `heldByBilltap` → combined figures (`combine.ts:128`), correction duplicate-exclusion `owner.ts:667` | all, through figures |
| B17 | Balance date: payments after it are subtracted; failures after it added back | `combine.ts:150-161` | combined remaining → settled → open/closed everywhere | all |
| B18 | Statement/balance recency and date order: `date < restsOn`; sent-dated return `> asOf`; past due counts `paidOn > statementDate`; `< stored`; `> assertion`; closure lift `closedAsOf < date` | `E/decide.ts:465-468, 507, 537, 1007, 1027, 1045` | facts and statement changes | statement, past_due, returned |
| B19 | Statement's cycle: first due ≥ date (past due falls back to latest before); past-due cycle: due < date else previous | `owner.ts:186-187, 204-208`; `decide.ts:569, 1067` | owner, facts, earlier-cycle closure | statement, past_due |
| B20 | Older notice: `sentAt < noticeSentAt` | `owner.ts:585` | `:586` | scheduled |
| B21 | BillTap-side "still settles" date order | `combine.ts:251-260` | owed figure when host not reconciled and no expected/balance | all, through figures |
| B22 | Displacement: `dueDate >= today` and inside the watch-read window | `E/displace.ts:60` | cycle moves and displacement | none (host read) |
| B23 | Reported failures kept 35 days | `E/types.ts:61-67` | **not enforced**; caller's duty | received, scheduled |

Outward: `E/index.ts:16` exports `samePaymentAsAttempt`, `watchEnds`, `windowOpens` (and `:22` `withinDays`). No production caller outside `E/`. Outside `E/`, the search found only date fields and tests, no bound.

## M12.2 Output on each side of each bound

Each table gives the output with the date inside and outside the bound after a one-day move. All **observed** unless marked.

### B1/B2, window opening (Nov opening 10-25, claim dated 10-25)

**(a) "Has Nov's window opened?"** The result flips when the opening moves one day **later**; moving it earlier changes nothing here.

| Claim and state | Nov opens 10-25 | Nov opens 10-26 |
|---|---|---|
| Scheduled notice, Oct paid | `pending` with attempt and **hold** | `notice`, attempt, **no hold** |
| Receipt, Oct paid | Auto on Nov | ask `early_payment` |
| Receipt, Oct unpaid | ask `two_cycles` | Auto on Oct |
| Scheduled, Oct unpaid | notice, **records nothing** (two cycles) | `pending` on Oct with hold |
| Unmatched return, Oct paid | alert on Nov, no card | reconcile card on Oct |
| Receipt confirming a scheduled Nov payment | confirm | ask `another_payment_email` |
| Receipt, payment dated 10-22 on Oct | ask `another_payment_email` (Oct or Nov) | same payment, attached to Oct |

**(b) "Is Oct's payment still watched?"** Here 10-25 is the last watched day, so the result flips when the opening moves one day **earlier**.

| Claim and state | Nov opens 10-25 (watched) | Nov opens 10-24 (not watched) |
|---|---|---|
| Return by amount, payment-dated (B5) | reopen Oct | alert on Nov |
| Cancellation by amount (B4) | reopen Oct | alert on Nov |
| Return, sent-dated, user entry (B4) | reopen Oct (overlay) | alert on Nov |
| Credit, email payment or entry (B4) | ask `refund_matches` | ignore |
| Return dated 10-25 + receipt 10-01 in one email | both ignored | alert on Nov + receipt recorded |
| Receipt 10-01 after kept failure dated 10-25 (B11) | kept as evidence | Auto |
| Earlier-sender `C-1` return | reopen Oct | ignore, no owner |

With every cycle skipped, receipt on the Oct opening: ask when open; `R9.no_owner` ignore when it opens a day later. A scheduled notice there is `no_owner` on both sides. An unmatched return is reconcile on both sides (home falls back to the first cycle).

**Day-after-payment raise (B2), Oct paid 10-28.** Unmatched return 10-29: Nov open → alert on Nov; Nov one day later → reconcile on Oct. Receipt $75: ask `partial` vs ask `early_payment`. A scheduled notice there is unchanged (it matches `pa-1` first). Only a settled previous cycle **with counted payments** raises the opening (`relate.ts:89`): a return 10-27 reconciles on Oct when Oct was paid 10-28, but alerts Nov when Oct was skipped with no payment.

**Stored statement date replaces B1/B2.** Nov statement dated 10-19, receipt 10-18: ask `another_payment_email` on Oct; dated 10-18 or 10-17: Auto on Nov.

### B3, D+5 (receipt 10-20, Oct paid)

| State | 10-20 within D+5 | D+5 is 10-19 |
|---|---|---|
| Email payment on Oct | ask `another_payment_email` on Oct | ask `early_payment` on Nov |
| User entry on Oct | ask `receipt_differs` | ask `early_payment` |

### B4, B5, watch end

| Bound active | Claim | Inside | Outside |
|---|---|---|---|
| floor mark+14 (mark 10-14, claim 10-28) | return | reopen Oct | alert Nov |
| floor | credit | ask | ignore |
| cap mark+35 (mark 09-18, claim 10-23) | return | reopen | reconcile on Oct (Nov not yet open) |
| cap | credit | ask | ignore |
| cap | receipt 09-18 after kept failure | kept as evidence | ask `early_payment` |
| no next cycle (Dec paid 12-01, claim 01-05) | return | reopen | reconcile |

**Two endpoints for one payment.** Nov statement dated 10-18, `pa-1` dated 10-01: a **payment-dated** return ties through 10-25 (B5); a **sent-dated** return, a cancellation or a credit ties only through 10-18 (B4). On 10-19 the sent-dated return and cancellation alert Nov, and the credit is ignored.

### B7–B14, same-payment and five-day tests

| Bound | Probe | Inside | Outside |
|---|---|---|---|
| B7 start (date−2) | receipt 10-07, scheduled 10-09 | same payment, attached | Auto creates a **second** attempt; the cycle is settled and the scheduled one remains |
| B7 end (+5 banking) | receipt 10-19 | same payment | second attempt, as above |
| B8 | receipt 5 days after accepted | same payment | ask `another_payment_email` |
| B8, later window open | payment 10-22, receipt 10-27 | ask `another_payment_email` | Auto new payment on Nov |
| B9 | receipt 5 days after a failed payment | ask `receipt_after_return` | Auto new record |
| B10 | receipt 5 days after an entry | Auto, confirms the entry | ask (`ask` record/reject) |
| B10, later window open | entry 10-22, receipt 10-27 | ask `another_payment_email` | Auto new on Nov |
| B11 | receipt 5 days after a kept failure | ask `receipt_after_return` | Auto |
| B13 | notice 5 days after entry or accepted payment | ignore as same payment | `notice` **creating a new attempt** on Nov |

B12: its ±5 uses the same comparison as B10; it was not shifted separately (**derived**: inside, the entry counts as this payment; outside, ask `user_payment_differs`). B14 is equality only (**derived**: a one-day difference makes a scheduled notice a different payment, or a changed schedule when an identifier matches).

### B15, ±35 around a scheduled date (scheduled 10-10)

| Claim | Within | Outside |
|---|---|---|
| failed or returned 11-14 | attempt marked failed, allocation reversed, alert on Oct | alert on Nov, no change |
| cancelled 09-05 | attempt cancelled, reversed, alert | alert, no change |

### B16, pairing ($50 entry 10-01, $50 email payment 10-06, $100 cycle)

Paired: remaining $50. A return of the email payment alerts and also writes a failed overlay on the **user's entry**; remaining $100. Unpaired (one day narrower): the cycle reads settled; the same return reopens and leaves the entry; remaining $50.

### B17–B19, statement and balance dates

| Probe | One side | Other side |
|---|---|---|
| Balance $100 as of 10-10; payment paid 10-10 / 10-11 | 10-10: not subtracted, $100 owed | 10-11: settled |
| Balance $0 as of 10-10; sent-dated return 10-10 / 10-11 | 10-10: `correct` | 10-11: `R6.date_unknown` reconcile |
| same, payment-dated return 10-11 | reopen | — |
| Past due $50 dated 10-19 / 10-20 / 10-21; payment (or assertion) dated 10-20 | 10-19: ignored, not contradicted | 10-20 and 10-21: reopen, $50 owed |
| Statement dated 10-15 / 10-16 (Oct due 10-15) | Oct | Nov |
| Past due only, 10-15 / 10-16 | previous cycle (Sep) | Oct |
| $0 past-due statement 10-15 / 10-16 | no earlier closure | Oct closed `settled_per_statement` |

The other B18 comparisons (`decide.ts:569, 1007, 1027, 1045`) and B20, B21 were **read, not shifted** (**derived**):
- `:1027`: a statement dated before the stored one does not apply its statement change; equal or later does.
- `:1045`: a later date replaces the balance assertion; an equal date does not.
- `:1007`: a $0 statement dated after `closedAsOf` lifts the statement closure; equal does not.
- `:569`: a statement whose cycle is due before its date has no owner.
- B20: a notice sent before the stored one cannot change the schedule; equal or later can.
- B21: a failed or withdrawn payment dated on or before a "settled" mark stops that mark from settling the cycle.

### B22, displacement (cycle due 11-15)

`today` 11-14 or 11-15: displaced; 11-16: nothing. Read window ending 11-14: no proposal; 11-15: one. A successor occurrence that replaces the key moves allocations and cycle state, including `statementDate` (the window opening) (`E/state.ts:28-31, 186-199`).

## M12.3 A date related to two payments, two cycles, or none

| Situation | Where | Outcome |
|---|---|---|
| Two open windows contain a receipt | `owner.ts:551` | ask `two_cycles` |
| Same, scheduled notice | `:268` | `notice`, records nothing |
| Window of a later open cycle + within 5 days of an earlier payment | `:244-251, 463-464, 517-518` | ask `another_payment_email` |
| Two cycles' [opening, D+5] both contain a receipt, neither open | `:218-220` | **silently the later one** (derived) |
| Two payments within a correction's bounds | `:687-696` | `R6.several`. Seen with marks 09-18 (ends 10-23) and 10-05 (ends 10-25), claim 10-23: narrowing by one day corrects only the second |
| Two entries within ±5 of a receipt | `:504-508` | ask, naming them |
| Two user entries could be refunded | `:738-744` | one card naming them |
| Two payments within ±5 of a scheduled notice | `:570-606` | **first match** in (date, id) order, no question (derived) |
| Receipt, no open cycle, none opened | `:554-556` | no owner → ignore |
| Scheduled, no open cycle | `:265-270` | no owner → ignore |
| Correction, no payment | `:706-708` | home cycle, `link 'none'` (M11) |
| Statement dated after the last due date | `:186-188` | no owner (past due: latest earlier cycle) |

## M12.4 Do the tests agree; same fact under other names

The tests do **not** agree for every input:

1. **"Still watched" has four computations**: `watchEnds` from the attempt's last-held allocation (`relate.ts:109`; used with no lower bound at `owner.ts:627`, with one at `:717`); `watchEndsFor` for entries (`:645, :733`); `correctionWatchEnd` (`relate.ts:135`); `watchedAt`, which derives the cycle from the **paid date**, not from where the payment is allocated (`owner.ts:329-332`).
2. **Window opening has two forms**: `windowOpens` (statement date wins) and the variant inside `correctionWatchEnd` that ignores any stored statement date.
3. **"Five days"**: D+5 is calendar (`owner.ts:219`); the scheduled same-payment end is banking days (`relate.ts:164`); the rest are ±5 calendar (`relate.ts:167`, `owner.ts:356, 455, 499, 564`, `combine.ts:226`); B11 is one-sided (`owner.ts:479`).
4. **Number conflicts**: B8, B9 and the B13 attempt test exclude a conflicting confirmation number (`relate.ts:161`, `owner.ts:454, 589`); the entry and pairing tests (B10, B12, B16) do not (entries carry no number).
5. **"Open" vs "closed"**: `isOpen` (`relate.ts:73-77`) and `isClosed` (`decide.ts:486-490`) both say no for a cancelled, unsettled cycle. Corrections use `isClosed`, payments use `isOpen`.
6. **Cancelled cycles**: `homeCycle` includes them (`owner.ts:257`); `receiptCycle`, `assignReceipt`'s fallback and `newPaymentCycle` exclude them (`:219, :555, :265`). `assignReceipt`'s and `newPaymentCycle`'s open lists exclude them through `isOpen`.
7. **"Home cycle" of a payment date**: `assignReceipt` and `newPaymentCycle` differ when no open window contains the date (`assignReceipt` tries a paid cycle first, `:552`).

Same fact, other names: the payment date is `attempt.effectiveDate`, entry `paidOn`, combined `paidOn`, and `mark`; the window opening is `statementDate`, "provisional opening" and "next opening"; the balance date is `balanceAssertion.statementDate`, `closedAsOf` and `asOf` (`decide.ts:438-445`).

## M12.5 Bounds in contracts that have no code consumer (not built)

The watch read span (`/home/claude/ep-ref/08_HANDOFF.md:413-417`; `S/07…:340`), background-check scheduling and D+5 re-ask, earlier-cycle card, `payment_missing_after_due` (`S/03…:253`), `binding_broken` window (`:255`), watch-period-end deadline (`08_HANDOFF.md:453`), and `decideCycles` (`:460`). The `failureClaim` fact read by Autopay assumed (`E/facts.ts:95`, `E/rules.ts:206`) has no code that computes it.

## Completeness, reach, coverage

**Searches.** Over non-test `src/`: `windowOpens|watchEnds|watchEndsFor|boundedWatchEnd|correctionWatchEnd|samePaymentAsAttempt|addDays|addBankingDays|dayNumber|withinDays|watchedAt|entryEnded|heldPayment|today|sentAt` and ordering comparisons on `dueDate|statementDate|effectiveDate|paidOn|asOf|date`; then `from '.*engine` for outside importers. Ordering comparisons written under other variable names could escape the pattern; `combine.ts`, `decide.ts`, `owner.ts` and `relate.ts` were also read through.

**Reach.** Comparison sites: **enumerated** by those searches. Shifted bounds: **observed** on the listed probes only; one example does not close a class. Rows marked derived: from code. Caller-side bounds: **unresolved**.

**Disconfirming checks.** With offsets zero the suite still passes (801). Some bounds showed no change on a first probe because an earlier match took precedence (scheduled notice vs the late-mark opening; receipts within 5 days vs closure), and were re-probed.

**Tests pinning bounds** (not exhaustive): `T/reviewCycle18.test.ts:2398` (watch endpoints), `:1915`; `T/decideStatements.test.ts:151, 243, 257`; `T/decideOutcomes.test.ts:258, 570`; `T/reviewCycle2.test.ts:36, 43`; `T/reviewCycle7.test.ts:136`; `T/reviewCycle15.test.ts:87, 100`; `T/reviewCycle16.test.ts:91-137`; `T/combined.test.ts:146, 734`; `T/displace.test.ts`.

**Coverage.** `E/{relate,owner,decide,combine,rules,facts,state,displace,allocation,canonical,replay,types,index}.ts`, `src/core/{time,emailDerived}.ts`, `src/records/records.ts`, `src/store/effects.ts`, `src/ports/host.ts`; `S/` 03, 07; `ep-ref` 08_HANDOFF, S3-DESIGN-NOTES (parts). No Git history read.

**What surprised me.**
- A receipt just outside the scheduled same-payment range is auto-recorded as a second payment while the scheduled one stays.
- One payment has two watch ends depending on how the correction's date was obtained.
- Moving the next cycle's opening by one day flips unrelated-looking outputs: credit cards, earlier-sender returns, scheduled holds.

---

# Across missions

- The window opening (B2) decides both how a receipt is placed and how far a correction can reach back, so it also decides whether a failure lands on the paid cycle (card or reopen) or on the next one (alert only).
- A cancelled cycle's "neither open nor closed" state (M12.4 item 5) is what produces the M11 alert on a cancelled cycle.

No mission is partial or cold.
