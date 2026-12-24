# Blind review, reviewer B: S-80 and S-81

Worked by hand from `rules/` and `rB/in/` only. Python was used for date arithmetic only. No engine code was opened or run.

**How to read it.** `W` = ordinary end. `C` = correction end. Money is `remaining / counted`, in cents. "Settled" = remaining 0 with nothing flagged. "L alert" = `R6.open.alert` with no payment tied, on L, which changes no payment. "Kept" = `R9.kept_as_evidence`. "Agree" compares final money per cycle; differences in rule are stated apart. Unless a row says otherwise, L is untouched: `S` state 8000 / 0 (statement expected 8000), no stored cycle 10000 / 0. A failed payment is `ended` on the correction's own date.

Points marked **[NS-n]** are not settled by the rules or inputs; they are listed under "Not settled" before the defects.

## 0. Shared working

Windows: K opens Sep 24 (Oct 15 - 21; no previous occurrence supplied). L opens on its stored statement date; with none, on the later of Oct 25 (Nov 15 - 21) and the day after K's latest counted payment. J (S-81 part 14) opens Aug 25, and K then opens Sep 24.

| Mark, cycle, state | m+14 | m+35 | next opens | W | provisional opening / end | C |
| --- | --- | --- | --- | --- | --- | --- |
| Oct 10 on K, statement Oct 20 | Oct 24 | Nov 14 | Oct 20 | **Oct 24** | Oct 25 / Oct 25 | **Oct 25** |
| Oct 10 on K, no statement, no Nov 1 payment counted | Oct 24 | Nov 14 | Oct 25 | Oct 25 | Oct 25 / Oct 25 | **Oct 25** |
| Oct 10 on K, no statement, Nov 1 $50 counted | Oct 24 | Nov 14 | Nov 2 | Nov 2 | Oct 25 / Oct 25 | **Nov 2** |
| Oct 11 on K (either statement state) | Oct 25 | Nov 15 | Oct 20 or 25 | Oct 25 | Oct 25 / Oct 25 | **Oct 25** |
| Oct 12 on K, statement Oct 20 | Oct 26 | Nov 16 | Oct 20 | Oct 26 | Oct 25 / Oct 26 | **Oct 26** |
| Oct 9 on K, statement Oct 20 | Oct 23 | Nov 13 | Oct 20 | Oct 23 | Oct 25 / Oct 25 | **Oct 25** |
| Nov 1 on K (the $50) | Nov 15 | Dec 6 | Oct 20 or Nov 2 | Nov 15 | Oct 25 / Nov 15 | Nov 15 |
| Oct 1 on K, statement Oct 12 | Oct 15 | Nov 5 | Oct 12 | Oct 15 | Oct 25 / Oct 25 | **Oct 25** |
| Oct 10 on K, next due Dec 15, statement Oct 20 | Oct 24 | Nov 14 | Oct 20 | Oct 24 | Nov 24 / Nov 14 | **Nov 14** |
| Oct 10 on K, no next occurrence | | Nov 14 | none | Nov 14 | none | Nov 14 |
| Sep 20 on K, statement Oct 20 | Oct 4 | Oct 25 | Oct 20 | Oct 20 | Oct 25 / Oct 25 | **Oct 25** |
| Sep 19 on K, statement Oct 12 | Oct 3 | Oct 24 | Oct 12 | Oct 12 | Oct 25 / Oct 24 | **Oct 24** |
| Sep 24 on K, statement Oct 12 | Oct 8 | Oct 29 | Oct 12 | Oct 12 | Oct 25 / Oct 25 | **Oct 25** |
| Sep 19 on J | Oct 3 | Oct 24 | Sep 24 | Oct 3 | Sep 24 / Oct 3 | Oct 3 |
| Sep 20 on J | Oct 4 | Oct 25 | Sep 24 | Oct 4 | Sep 24 / Oct 4 | Oct 4 |
| Sep 24 on J | Oct 8 | Oct 29 | Sep 24 | Oct 8 | Sep 24 / Oct 8 | Oct 8 |

**Input immutability and replay** (every row): expected to hold; they are properties to test and cannot be shown by hand.

---

# S-80

## A1. Receipt stored (e100, 10000, Oct 10, on K)

Only e100 has the amount 10000, so P never ties. Ends are for e100.

- `S`, every P: W Oct 24, C Oct 25. **@10-25 ties; @10-26 does not.**
- `N`, P = entry or email (counted, so L opens Nov 2): W = C = Nov 2. **@10-25, @10-26, @11-02 tie; @11-03 does not.**
- `N`, P = ended, absent, sched, withdrawn (not counted, so L opens Oct 25): W = C = Oct 25. **@10-25 ties; @10-26, @11-02, @11-03 do not.**

Untied: home cycle is L (open by that date in every case), so **R6.open.alert on L**, no payment changed, K as before the email.

| P, K owed (S and N alike) | K before (= untied result) | Tied: rule, outcome | K after tie |
| --- | --- | --- | --- |
| entry 15000 | 0 / 15000, settled | R6.failed.reopen, reopen | 10000 / 5000 |
| entry 20000 | 5000 / 15000, open | R6.open.alert, alert, on K | 15000 / 5000 |
| email 15000 | 0 / 15000, settled | R6.failed.reopen | 10000 / 5000 |
| email 20000 | 5000 / 15000, open | R6.open.alert on K | 15000 / 5000 |
| ended 10000 | 0 / 10000, settled | R6.failed.reopen | 10000 / 0 |
| ended 15000 | 5000 / 10000, open | R6.open.alert on K | 15000 / 0 |
| absent 10000 | 0 / 10000, settled | R6.failed.reopen | 10000 / 0 |
| absent 15000 | 5000 / 10000, open | R6.open.alert on K | 15000 / 0 |
| sched 10000 | 0 / 10000, settled | R6.failed.reopen | 10000 / 0 (5000 still scheduled) |
| sched 15000 | 5000 / 10000, open | R6.open.alert on K | 15000 / 0 (5000 still scheduled) |
| withdrawn 10000 | 0 / 10000, settled | R6.failed.reopen | 10000 / 0 |
| withdrawn 15000 | 5000 / 10000, open | R6.open.alert on K | 15000 / 0 |

Payments ended by a tie: e100, on date d. None ended otherwise. After any tie K is not settled. L: 8000 / 0 (S) or 10000 / 0 (N), open.

## A2. Receipt not stored: XF and OE (both index orders)

The receipt's cycle is K in every row: K is open with its window open, or (owed 5000, P counted) K is paid and still holds Oct 10 (Sep 24 to Oct 20). So the mark is Oct 10 on K, with the same ends as A1, and the same dates tie. No stored payment has the amount 10000.

**The return's decision**

| Rows, date | XF | OE (either index order) |
| --- | --- | --- |
| S, 10-25 | L alert | R6.same_email (both claims acted on; C Oct 25) |
| S, 10-26 | L alert | L alert |
| N, P entry/email, 10-25 and 10-26 (L not open until Nov 2, so home is K) | owed 5000: K settled, **R6.failed.reconcile on K**; owed 15000: K open, **R6.open.alert on K**, nothing tied | R6.same_email |
| N, P entry/email, 11-02 | L alert | R6.same_email |
| N, P entry/email, 11-03 | L alert | L alert |
| N, other P, 10-25 | L alert | R6.same_email |
| N, other P, 10-26, 11-02, 11-03 | L alert | L alert |

In XF every one of these returns enters `reportedFailures`.

**The receipt's decision and K** (same in XF and in OE)

| P, K owed | On a tying date | On a non-tying date |
| --- | --- | --- |
| entry 5000 | kept; 0 / 5000, settled | R9.ask (`user_payment_differs`); 0 / 5000 unanswered |
| entry 15000 | kept; 10000 / 5000 | R9.ask (`user_payment_differs`); 10000 / 5000 |
| email 5000 | kept; 0 / 5000, settled | R9.ask (`other_accepted`); 0 / 5000 |
| email 15000 | kept; 10000 / 5000 | R9.ask (`other_accepted`); 10000 / 5000 |
| ended 10000 | kept; 10000 / 0 | **R9.auto**; 0 / 10000, settled |
| ended 15000 | kept; 15000 / 0 | R9.ask (below 15000); 15000 / 0 |
| absent 10000 | kept; 10000 / 0 | **R9.auto**; 0 / 10000 |
| absent 15000 | kept; 15000 / 0 | R9.ask (below); 15000 / 0 |
| sched 10000 | kept; 10000 / 0 | **R9.auto** (a scheduled payment is not an accepted one); 0 / 10000 |
| sched 15000 | kept; 15000 / 0 | R9.ask (below); 15000 / 0 |
| withdrawn 10000 | kept; 10000 / 0 | **R9.auto** [NS-1]; 0 / 10000 |
| withdrawn 15000 | kept; 15000 / 0 | R9.ask (below) [NS-1: the reason only]; 15000 / 0 |

No payment is ended in A2. **Money agrees between XF and both OE orders in every row.** The return's rule differs on tying dates (alert or reconcile when read alone, `same_email` in the pair).

Against A1: on tying dates K ends with the same remaining for the same P and owed amount (15000 rows for all P; 10000 rows for ended, absent, sched, withdrawn).

## A3. Two stored payments (K owed 20000, 0 / 20000 settled before)

| Row | Ends (C) | 10-25 | 10-26 |
| --- | --- | --- | --- |
| y-rival-email-S | e100 Oct 25, e101 Oct 25 | both tie: R6.several, reconcile; K 0 / 20000 | none ties: L alert; K 0 / 20000 |
| y-rival-email-N | the same (L opens Oct 25; W = C = Oct 25) | R6.several; 0 / 20000 | L alert; 0 / 20000 |
| y-rival-entry-S | h100 Oct 25, h101 Oct 25 | R6.several; 0 / 20000 | L alert; 0 / 20000 |
| y-rival-12-S | e100 Oct 25, e102 Oct 26 | R6.several; 0 / 20000 | only e102: **R6.failed.reopen**, e102 ended Oct 26; K 10000 / 10000 |

W in S: e100 Oct 24, e101 Oct 25, e102 Oct 26. The ordinary end alone would have tied only the later payment on 10-25.

## A4. Repeated notice (both X(10-25))

| Row | End of the tied payment | First | Second | K at the end |
| --- | --- | --- | --- | --- |
| y-repeat-S | Oct 25 | R6.failed.reopen, e100 ended Oct 25 | R6.already_ended | 10000 / 0 |
| y-repeat-N | Oct 25 | R6.failed.reopen | R6.already_ended (e100 no longer counts; L still opens Oct 25) | 10000 / 0 |
| y-repeat-entry-S | Oct 25 | R6.failed.reopen, h100 failed by overlay | R6.already_ended | 10000 / 0 |
| y-repeat-50-S | Oct 25 | R6.failed.reopen (0 / 15000 before) | R6.already_ended | 10000 / 5000 |
| y-repeat-50-N | Nov 2 | R6.failed.reopen | R6.already_ended (e50 still counts, so still Nov 2) | 10000 / 5000 |

The second notice changes nothing.

## A5. User-corrected entry (combined view before: h1 counts 10000, K 0 / 10000 settled)

| Row | Mark, W, C | Result | K |
| --- | --- | --- | --- |
| y-corr-a | Oct 12, Oct 26, Oct 26 | ties: R6.failed.reopen, h1 failed Oct 26, still at 10000 / Oct 12 in history | 10000 / 0 |
| y-corr-b | Oct 12, Oct 26, Oct 26 | Oct 27 is past it: L alert | 0 / 10000 |
| y-corr-c | corrected amount is 10000, claim is 9000 | no tie: L alert | 0 / 10000 |
| y-corr-d | Oct 9, Oct 23, Oct 25 | ties: R6.failed.reopen, h1 failed Oct 25 | 10000 / 0 |
| y-corr-e | Oct 9, Oct 23, Oct 25 | Oct 26 is past it: L alert | 0 / 10000 |

## Part B

R alone on the base: K open, one owner, 10000 = remaining, label, history: **R9.auto**, K 0 / 10000.

Two patterns recur:
- **TIE.** RF: R9.auto, then R6.failed.reopen (payment ended on the return's date). XF: L alert, then kept. OE and OI: R6.same_email, then kept. K **10000 / 0** in all four. Agree.
- **NO TIE.** RF: R9.auto, then L alert. XF, OE, OI: L alert, then R9.auto. K **0 / 10000** in all four. Agree.

| Row | End that applies | Pattern | Notes |
| --- | --- | --- | --- |
| z-24 | C Oct 25 (W Oct 24) | TIE | |
| z-25 | C Oct 25 | TIE | the later end decides |
| z-26 | C Oct 25 | NO TIE | |
| z-failed-25 / z-failed-26 | C Oct 25 | TIE / NO TIE | |
| z-sent-24 | W Oct 24 (sent date) | TIE | K holds no balance assertion, so the date is known; ended Oct 24 |
| z-sent-25 | W Oct 24 | NO TIE | |
| z-cancel-24 | W Oct 24 | TIE | RF's second rule is **R6.cancelled.accepted** (reopen); the payment is marked cancelled Oct 24 |
| z-cancel-25 | W Oct 24 | NO TIE | |
| z-before-05 | see below | neither | **RF differs** |
| z-nostmt-25 | W = C = Oct 25 | TIE | L opens Oct 25, 10000 / 0 |
| z-nostmt-26 | W = C = Oct 25 | NO TIE | L 10000 / 0 |
| z-oct1 | C Oct 25 (W Oct 15) | TIE | L opened Oct 12 |
| z-num-1120 | none (number) | TIE | RF, OE, OI settled. XF: [NS-2] |
| z-dec-14 | C Nov 14 (W Oct 24) | TIE | home cycle and alert are on the December occurrence |
| z-dec-15 | C Nov 14 | NO TIE | as above |
| z-nonext-14 | W Nov 14 | TIE | home is K: XF's alert is on K (open), nothing tied |
| z-nonext-15 | W Nov 14 | money as NO TIE, K 0 / 10000 in all four | home is K. RF: K already settled, so **R6.failed.reconcile**. XF, OE, OI: K still open, so R6.open.alert on K, then R9.auto. Money agrees; RF leaves a Reconcile question |

**z-before-05.** The return (Oct 5) precedes the mark (Oct 10), so it cannot tie to the payment; its home cycle is K (L opens Oct 20).
- RF: R9.auto; then nothing tied and K closed: **R6.failed.reconcile**. K 0 / 10000, question open.
- XF: R6.open.alert on K, nothing tied; then the receipt is dated 5 days after the failure (inside the allowance), relation `failed_after`: **R9.ask** (`receipt_after_return`). Unanswered K 10000 / 0; recorded K 0 / 10000.
- OE, OI: the same as XF.
- Orders disagree while unanswered (0 against 10000); they agree once recorded. This is the only Ask in Part B (apart from NS-2's alternative, which is Auto).

### B2. Statement as a third email

T: R7.statement on L (first occurrence due on or after Oct 20): opens L Oct 20, expected 8000, `statementSeen` true. For mark Oct 10: before T, W = C = Oct 25; after T, W Oct 24 and C Oct 25. So the end is Oct 25 in every order.

| Order | z-six-25 | z-six-26 |
| --- | --- | --- |
| R X T | auto; reopen; statement | auto; L alert; statement |
| R T X | auto; statement; reopen (by C) | auto; statement; L alert |
| T R X | statement; auto; reopen (by C) | statement; auto; L alert |
| X R T | L alert; kept; statement | L alert; auto; statement |
| X T R | L alert; statement; kept (by C) | L alert; statement; auto |
| T X R | statement; L alert; kept (by C) | statement; L alert; auto |
| **End, all six** | **K 10000 / 0; L 8000 / 0** | **K 0 / 10000; L 8000 / 0** |

All six agree in each row. In z-six-25 the payment exists and is ended Oct 25 only in the three orders where R is read before X.

### B3. Three claims in one email

z-3claims-25 and z-3events-25 (both index orders): R7.statement on L; then R6.same_email (both acted on, C Oct 25; W is Oct 24 once the statement is applied); then kept. **K 10000 / 0; L 8000 / 0.** Same as z-six-25.

### B4. Two returns, one receipt

| Reading | z-two-25 (F1 Oct 20, F2 Oct 25) | z-two-26 (F2 Oct 26) |
| --- | --- | --- |
| R, F1, F2 | auto; reopen, ended Oct 20; F2 already_ended | auto; reopen, ended Oct 20; F2 past Oct 25: L alert |
| R, F2, F1 | auto; reopen, ended **Oct 25**; F1 already_ended | auto; F2 L alert; F1 reopen, ended Oct 20 |
| F1, F2, R | L alert; L alert; kept | L alert; L alert; kept (by F1) |
| one email, both index orders | same_email; same_email; kept | F1 same_email; F2 L alert; kept |
| **K** | **10000 / 0, all agree** | **10000 / 0, all agree** |

In z-two-25 the stored `endedOn` depends on reading order (Oct 20 or Oct 25). Money does not.

## Part C (K owed 10000, statement Oct 20; $100 end C Oct 25)

`ret` first step: X(5000, Nov 3) ties to the $50 (end Nov 15); K is open (5000), so **R6.open.alert**; the $50 is ended Nov 3; K 10000 / 0. An ended payment is not an accepted one, so the $100 is then `new`.

| Rows (entry and email alike) | RF | XF | OE | Agree |
| --- | --- | --- | --- | --- |
| c-ret-*-10-25 | auto (0 / 10000); reopen: K 10000 / 0 | L alert; kept: 10000 / 0 | same_email; kept: 10000 / 0 | yes |
| c-ret-*-11-02 | auto; L alert: K 0 / 10000 | L alert; auto: 0 / 10000 | L alert; auto: 0 / 10000 | yes |
| c-stays-*-10-25 | R9.ask, 5000 / 5000 unanswered; recorded 0 / 15000; then **R6.failed.reopen** (the $50 does not cover): K 5000 / 5000, $100 ended Oct 25 | L alert; kept: 5000 / 5000 | same_email; kept: 5000 / 5000 | yes |
| c-stays-*-11-02 | R9.ask, 5000 / 5000; recorded 0 / 15000; L alert: K 0 / 15000 | L alert; R9.ask, 5000 / 5000; recorded 0 / 15000 | as XF | yes, unanswered and answered |

Ask relation: `user_payment_differs` for entry, `other_accepted` for email. In c-stays-*-10-25 OE, a receipt held by a different payment on its cycle still counts as acted on, so C applies.

### C2. Variable bill (K owed 11000)

Range 8500 to 11500; 10000 is `in_range_on`. An Auto here also writes K's settled amount 10000 (`assumed_from_range`, replacing 11000; notes A3, 03 "Variable bills"). A later failure does not undo a settled amount (03: only a later statement or the user's correction changes it).

| Row | RF | XF | OE | Agree |
| --- | --- | --- | --- | --- |
| v-alone | auto, 0 / 10000, owed 10000; reopen: K **10000** / 0 | L alert; kept: K **11000** / 0 | same_email; kept: **11000** / 0 | **no: 10000 against 11000** |
| v-alone-nostmt | as above (W = C = Oct 25): **10000** / 0 | **11000** / 0 | **11000** / 0 | **no** |
| v-ret-entry, v-ret-email | after the $50's return, 11000 / 0; auto, 0 / 10000; reopen: **10000** / 0 | **11000** / 0 | **11000** / 0 | **no** |
| v-stays-entry, v-stays-email | R9.ask, 6000 / 5000; recorded 0 / 15000 (no settled amount); reopen: 6000 / 5000 | L alert; kept: 6000 / 5000 | same_email; kept: 6000 / 5000 | yes |

The 1000 difference is the limit REPAIR-4 names as X38 ("a variable bill's amount is not fixed by it"). It is not an end-date difference.

---

# S-81

Base ends for R(Oct 10) on K: W Oct 24, C Oct 25. L opened Oct 20, so an untied return on Oct 24, 25 or 26 has home L.

## 1. Sender variants on the return

In one email, the return is never acted on, so it explains the receipt only up to W (Oct 24). In separate emails it never enters `reportedFailures`.

The return's decision:

| Row | OE01, OE10 | RF | XF |
| --- | --- | --- | --- |
| 01-earlier | R6.no_owner, ignore | same | same |
| 01-paused | R4.unbound, ignore | same | same |
| 01-suffix | b78 ruled out (7715 against 1111): R6.no_owner, ignore | same | same |
| 01-probation | R5.review (rule 11 precedes same_email) | R5.review | R5.review |
| 01-unaccepted | R5.review | R5.review | R5.review |
| 01-twobills | two owners: R6.several, reconcile | R6.several | R6.several |

The receipt and K, all six rows:

| d | OE01, OE10 | RF | XF | Agree |
| --- | --- | --- | --- | --- |
| 10-24 | kept; K **10000 / 0** | auto; K **0 / 10000** | auto; K **0 / 10000** | **no** |
| 10-25 | R9.auto; K 0 / 10000 | same | same | yes |
| 10-26 | R9.auto; K 0 / 10000 | same | same | yes |

No payment is ended. The 10-24 disagreement is the "as today" ordinary end that REPAIR-4 keeps deliberately. For 01-paused and 01-suffix at 10-24 see [NS-3]. In 01-twobills bill88 is unchanged (M and N each 10000 / 0).

## 2. Sender and folder variants on the receipt

The return is read by `b77`/1 and is acted on (its own claim alone fits nothing). The receipt is not acted on, so the *return* gives up its alert only up to W.

The return, OE: **10-24 R6.same_email; 10-25 and 10-26 L alert.** XF: L alert on all three. RF: L alert on all three, except 02-unaccepted when the Ask was answered first.

| Row | Receipt, every reading | K, every reading and date |
| --- | --- | --- |
| 02-earlier | R4.earlier_sender, ignore | 10000 / 0 |
| 02-paused | R4.unbound, ignore | 10000 / 0 |
| 02-suffix | ruled out: R9.no_owner, ignore | 10000 / 0 |
| 02-twobills | two owners: R9.ask, bill picker (`two_bills`), not answered | 10000 / 0; M 10000 / 0 |
| 02-otheracct | the event's one biller account is 1111: b77 ruled out; owner bill88, cycle M: **R9.auto on M** | K 10000 / 0; **M 0 / 10000** |
| 02-spam | R2.spam, ignore (the verified return in spam still counts) | 10000 / 0 |

02-twobills at 10-24 and 10-25: bill77's own reading is `failed_on_or_before`, but bill88 could still own the receipt, so the event has several owners and asks (notes section 4: several owners, rule 36; 03 "Several candidates").

Money agrees in all six; the return's rule at 10-24 differs between OE and the separate readings. For 02-paused, 02-suffix and 02-otheracct at 10-24 see [NS-3].

**02-unaccepted** (receipt trust `verified_unaccepted`, bill77):

| d | OE01, OE10 | XF | RF, answered before the return | RF, unanswered, then answered |
| --- | --- | --- | --- | --- |
| 10-24 | same_email; kept; K 10000 / 0 | L alert; kept; 10000 / 0 | R9.ask 10000 / 0; recorded 0 / 10000; R6.failed.reopen, ended Oct 24: **10000 / 0** | R9.ask; L alert; 10000 / 0; then recorded: **0 / 10000** |
| 10-25 | L alert; kept (C: the correction is acted on); 10000 / 0 | L alert; kept; 10000 / 0 | as above, ended Oct 25: 10000 / 0 | as above: **0 / 10000** |
| 10-26 | L alert; R9.ask; 10000 / 0; recorded 0 / 10000 | same | R9.ask; recorded; L alert: 0 / 10000 | 10000 / 0; recorded 0 / 10000 |

Agree at 10-26 once answered. At 10-24 and 10-25 all agree except the last column: recording after the return was read stores a payment already returned. See [NS-4].

## 3. 03-unsigned

The return is R5.review everywhere and changes nothing. It is never acted on and never in `reportedFailures`.

| d | OE01, OE10 | XF | RF (answered before, or after) |
| --- | --- | --- | --- |
| 10-24 | **kept** (W Oct 24); K 10000 / 0; no question | R9.ask; 10000 / 0; recorded 0 / 10000 | R9.ask; 10000 / 0; recorded 0 / 10000 either way (the return stays R5.review) |
| 10-25, 10-26 | R9.ask; 10000 / 0; recorded 0 / 10000 | same | same |

At 10-24 unanswered money agrees, but only the separate readings offer the question. At 10-25 and 10-26 all agree.

## 4. Current senders on both

All four rows behave alike.

| d | OE01, OE10 | RF | XF | K |
| --- | --- | --- | --- | --- |
| 10-25 | same_email; kept | auto; R6.failed.reopen, ended Oct 25 | L alert; kept | 10000 / 0, all agree |
| 10-26 | L alert; auto | auto; L alert | L alert; auto | 0 / 10000, all agree |

- 04-two: both bindings are current on bill77; a current return may tie to a payment recorded under the other binding.
- 04-probation: probation does not disqualify a *receipt*, and is not an Auto condition; `autoLevel auto` supplies the history.
- 04-second: `b77/0` has no payment recorded under revision 0, so no owner; one candidate (`b77`/1) remains, so the return is acted on.

## 5. Replay

05-replay-all: outcome, rule and facts must equal the original for every decision of parts 1 to 4, provided related events are kept whole (C11).

If other events kept only the focal event's bills' readings:
- **01-twobills**, focal receipt (bill77): the return would lose its `b88` reading, look like one owner, and be acted on, so C would apply. At **10-25** replay gives kept instead of R9.auto. 10-24 (kept) and 10-26 (auto) do not change. The return's own decision does not change.
- **02-twobills**, focal return (bill77): the receipt would lose `b88` and look like one owner, so both claims are acted on. At **10-25** replay gives R6.same_email instead of the L alert. 10-24 and 10-26 do not change. The receipt's own decision does not change.
- **02-otheracct**, focal return (bill77): the receipt's event would lose the `b88` reading and with it the only biller account (1111). Nothing would rule `b77` out, so it would look like a new bill77 receipt. At **10-25** replay gives R6.same_email instead of the L alert. 10-24 and 10-26 do not change. The receipt's own decision does not change.

Only OE01 and OE10 are affected; separate emails have no other event.

## 6. `resolveOwner` without `acts`

- **06-pair-24** (W Oct 24): return: owner bill77, link `same_email`. Receipt: owner bill77 on K, relation `failed_on_or_before`. The occurrence named for a `same_email` return is [NS-5].
- **06-pair-25**: W does not reach Oct 25. Return: link `none`, home L. Receipt: K, relation `new`. (`decide`, which passes `acts`, gives same_email and kept.)
- **06-stored-25**: link `one`, existing payment e100, on K. A stored payment keeps C (Oct 25) without `acts` (REPAIR-4, C10d: "correction end unless the candidate is earlier"). The inputs' last bullet, read alone, would give no tie; the source wins. See defect 81-1.

## 7. Stored Sep 20 payment on K (C Oct 25; before: K 0 / 10000)

07-email and 07-entry give the same figures. A return on Oct 24 or 25 ties to the stored payment (e0 or h0); on Oct 26 to nothing. R alone, while the stored payment stands: more than 5 days away, K is the paid cycle that holds Oct 10, so R9.ask (`other_accepted` for email, `user_payment_differs` for entry).

| d | OE01, OE10 | XF | RF, answered first | RF, unanswered, then answered |
| --- | --- | --- | --- | --- |
| 10-24 | R6.failed.reopen, stored payment ended; the return fits a recorded payment so is not acted on, but W Oct 24 still reaches: receipt **kept**; K **10000 / 0** | reopen (tied, so not a reported failure); **R9.auto**; K **0 / 10000** | R9.ask 0 / 10000; recorded 0 / 20000; both payments fit: **R6.several**; K 0 / 20000, none ended | reopen: 10000 / 0; recorded: 0 / 10000 |
| 10-25 | reopen, stored payment ended; past W: **R9.auto**; K 0 / 10000 | reopen; auto; 0 / 10000 | as above: R6.several; 0 / 20000 | 10000 / 0; recorded 0 / 10000 |
| 10-26 | L alert; R9.ask; 0 / 10000; recorded 0 / 20000 | same | R9.ask; recorded; L alert; 0 / 20000 | L alert; 0 / 10000; recorded 0 / 20000 |

- 10-24: **OE disagrees with XF** (10000 against 0). This is the ordinary end applying to a return that ended another payment.
- 10-25: OE and XF agree; RF answered first leaves a Reconcile question with 20000 counted.
- 10-26: all agree.

## 8. Stored Sep 19 payment on K, receipt Sep 24 (statement Oct 12)

Stored payment: C Oct 24, so Oct 25 and 26 do not tie. The receipt is within 5 days of it, and Sep 24 is before L opens (Oct 12), so read alone it is that payment. It fits a recorded payment, so it is not acted on; W for Sep 24 is Oct 12, so no `same_email`. The return is an **L alert** in every reading.

| Row, d | OE01, OE10 | XF | RF |
| --- | --- | --- | --- |
| 08-email, 10-25 and 10-26 | R9.same_payment | R9.same_payment | R9.same_payment |
| 08-entry, 10-25 | **kept** | **kept** | R9.user_payment |
| 08-entry, 10-26 | R9.user_payment | R9.user_payment | R9.user_payment |

08-entry at 10-25: the user's entries are step 4, and the reported failure is step 3. The return is acted on, and C for Sep 24 is Oct 25, so step 3 matches first. 08-email matches at step 2, before step 3.
**K 0 / 10000 in every reading; none ended; money agrees.** Only 08-entry at 10-25 differs in rule.

## 9. Verified return in spam

| Row | RF | XF | K |
| --- | --- | --- | --- |
| 09-spam-20 | auto; R6.failed.reopen, ended Oct 20 | L alert (L opened Oct 20); kept | 10000 / 0, agree |
| 09-spam-25 | auto; reopen by C, ended Oct 25 | L alert; kept by C | 10000 / 0, agree |

## 10. The pair and a second notice (Oct 11: W = C = Oct 25)

| Row | (P, Q) | (Q, P), both index orders | K |
| --- | --- | --- | --- |
| 10-second-20 | same_email; kept; Q kept (the return is still a reported failure) | Q auto, 0 / 10000; return ties to Q's payment: reopen, ended Oct 20; receipt within 5 days of a payment failed after it: kept | 10000 / 0, agree |
| 10-second-25 | the same, by C | the same, ended Oct 25 | 10000 / 0, agree |

## 11. Unsigned receipt, verified return Oct 25

- **11-return-first**: L alert; then **kept** (a reported failure counts as acted on whatever the receipt's signature; C Oct 25). K 10000 / 0; no question.
- **11-receipt-first**: R9.ask, K 10000 / 0.
  - Answered first: 0 / 10000; then R6.failed.reopen, ended Oct 25: K 10000 / 0. Agrees.
  - Unanswered: L alert, K 10000 / 0. Agrees. Recorded afterwards: 0 / 10000, which does not agree [NS-4].

## 12. Scheduled notice and cancellation, separate emails (K 10000 / 0 throughout)

| Row | QS | SQ | Scheduled at the end |
| --- | --- | --- | --- |
| 12-current | Q: home K, open: R6.open.alert, nothing tied; enters reported failures. S: not current: **R8.notice** | S: **R8.pending**, hold set, 10000 scheduled. Q ties by schedule ID: R6.open.alert; the scheduled payment is cancelled Oct 9, allocation reversed, hold ended | 0 in SQ. QS: 0 if nothing is recorded [NS-6]; then agree |
| 12-probation | Q: R5.review, not a reported failure. S: R8.pending | S: R8.pending. Q: R5.review, no change | 10000 in both, hold stands; agree |
| 12-twobills | Q: two owners: R6.several, not a reported failure. S: R8.pending | S: R8.pending. Q: R6.several, no change | 10000 in both, hold stands; agree |

## 13. Two receipts and one return (K owed 5000)

| d | One email, every shape | (X, R50, R) | (X, R, R50) |
| --- | --- | --- | --- |
| 13-25 | X: R6.same_email (with the 10000 receipt); R50: R9.auto; R: kept | L alert; auto; kept | L alert; kept; auto |
| 13-26 | X: L alert; R50: R9.auto; R: R9.ask, unanswered | L alert; auto; R9.ask (`other_accepted`) | L alert; R9.ask (above what is owed); auto |

**K 0 / 5000 settled in every shape and order; agree.** None ended. The return never ties to the 5000 receipt (different amount). In one email the reason for R's Ask depends on which receipt is decided first [NS-7].

One email with S and Q (cancellation decided before the notice, whatever the index order). K 10000 / 0, **nothing scheduled** in all three:

| Row | Q | S |
| --- | --- | --- |
| 13-sched-current | R6.same_email | R8.notice, not current |
| 13-sched-probation | R5.review | R8.notice, not current |
| 13-sched-twobills | R6.several | R8.notice, not current |

Against part 12: current agrees; **probation and twobills differ** (separate emails hold 10000 as Pending; one email schedules nothing). "Still current" has no acted-on condition inside one email, while the reported-failure set does.

## 14. A receipt beside stored payments (statement Oct 12; K 10000 / 0 unless stated)

The return: no stored payment reaches Oct 25 or 26 (J ends: Oct 3 and Oct 4; s100's 35 days end Oct 23). The receipt read alone fits a recorded payment, so it is not acted on, and W (Oct 12 on K, Oct 8 on J) does not reach. **L alert in every row and reading.** No payment is ended.

| Row | Receipt at 10-25 | Receipt at 10-26 | J | K |
| --- | --- | --- | --- | --- |
| 14-email | R9.ask: 5 days from e0, but Sep 24 is already in K's window (step 2) | same | 0 / 10000 | 10000 / 0 |
| 14-entry | OE and XF: **kept** (step 3, C Oct 25 on K, before step 4). RF: R9.ask (step 4, later cycle) | R9.ask, all | 0 / 10000 | 10000 / 0 |
| 14-twoemail | R9.ask: two payments fit (step 2) | same | 0 / 20000 | 10000 / 0 |
| 14-twoentry | OE and XF: **kept** (step 3). RF: R9.ask, naming both | R9.ask, all | 0 / 20000 | 10000 / 0 |
| 14-undone | R9.ask (about the undone payment). Its cycle is J (open; K is skipped); C on J is Oct 8 | same | 10000 / 0 | 0 / 0, closed (skipped) |
| 14-number | R9.ask: number matches, amount differs (step 1) | same | 0 / 9000 | 10000 / 0 |
| 14-scheduled | R9.ask: confirms s100 (Sep 24 is the 4th banking day after Fri Sep 18; the 5th is Sep 25), but J holds e50 | same | 10000 / 5000, 10000 scheduled | 10000 / 0 |

Money agrees in every row and reading, with every question unanswered. The rule differs only for 14-entry and 14-twoentry at 10-25; see defect 81-2.

---

# Not settled

- **NS-1 (S-80 A2, `withdrawn`).** "A different receipt about a payment the user undid asks" does not say what makes a receipt *about* it. I read: by number, or equal amount within 5 days (as the acted-on list's "fits a recorded payment ... an undone payment" implies). A $100 receipt of Oct 10 is then not about a $50 payment of Nov 1. If it meant any undone payment on the receipt's cycle, untied y-un-*-withdrawn-10000 rows would be R9.ask with K 10000 / 0, not R9.auto with 0 / 10000, and on tying dates in S (10-25) the OE return would be an L alert, not same_email. Missing: the test for "about".
- **NS-2 (S-80 z-num-1120, XF).** `reportedFailures` holds failures "within 35 days of its effective date", without saying what is measured. Measured to when the failure is supplied (read Nov 20): included, the number matches, receipt kept, K 10000 / 0, agrees with the other readings. Measured to the receipt's date (Oct 10, 41 days): excluded, R9.auto, K 0 / 10000, disagrees. Missing: the two dates compared.
- **NS-3 (S-81, 10-24 only: 01-paused, 01-suffix, 02-paused, 02-suffix, 02-otheracct).** I read "every claim the email gives for the candidate's bill" as including a claim read by a paused or ruled-out binding of the same bill, so the ordinary end applies to it. If such claims are not gathered, 01-paused and 01-suffix OE at 10-24 become R9.auto with K 0 / 10000 (agreeing with RF and XF), and the 02 rows' return becomes an L alert. 03 says a bill ruled out "sees nothing of the claim", which pulls that way for the suffix rows. Missing: whether paused and ruled-out readings are among the email's claims for a bill.
- **NS-4 (S-81 02-unaccepted and 11-receipt-first, recorded after the return was read).** The inputs define "record" as a bare stored payment, giving K 0 / 10000. No rule supplied says whether recording then re-reads the known return. C10d calls recording a payment already returned a harm to avoid.
- **NS-5 (S-81 06-pair-24, and every R6.same_email decision).** The occurrence it names: home cycle (L) or the explained receipt's cycle (K). The text order ("None: home cycle. Only after that ... same_email") suggests L.
- **NS-6 (S-81 12-current, QS).** A17 and the inputs say a notice cancelled by the *same email* records nothing scheduled. Neither says it for a cancellation read earlier. If the notice records a scheduled payment, QS ends with 10000 scheduled against SQ's 0.
- **NS-7 (S-81 part 13).** The order of two received claims in one email is not stated (event index and claim order assumed). For one event with one interpretation, both claims would also share the decision key `0:received`. Money does not depend on it.

# Defects in the inputs files

**S-80**
1. **80-1. z-before-05, OE and OI.** `sentAt` is the return's date (Oct 5), so the email is sent and read before its own receipt's payment date (Oct 10). S-81 uses the later of the two dates. No outcome changes.
2. **80-2. C2 omits a rule it needs.** The restated rules never say that Auto on a variable bill writes a settled amount equal to the paid amount (03 "Variable bills"; notes A3), nor that a failure leaves it. The RF figures of v-alone, v-alone-nostmt and v-ret-* depend on both.
3. **80-3. C2 state is inconsistent.** L stores a verified statement's date and expected amount while the binding has `statementSeen false`. The file says it is "supplied as stored", but this pair cannot arise from the statement rule.
4. **80-4. z-dec rows.** The replacement stored cycle gives only `statementDate`; its `dueDate` (2026-12-15) and whether `expected 8000` carries over are not stated. L's figures depend on it (assumed 8000).
5. **80-5. "B3" names two things**: the reported-failures rule and the section "The same three claims in one email". "Derived per B3" is ambiguous on first reading.
6. **80-6. z-num-1120** turns on the unsettled 35-day wording (NS-2). The restated step 3 also names only equal amount for a reported failure; A21 (2) ties by confirmation number too.

**S-81**
1. **81-1. The last "Acted on" bullet** says `resolveOwner` without `acts` "keeps the ordinary end", unqualified. The source limits this to claims meeting in one email; a stored payment keeps the correction end. 06-stored-25 gives the opposite answer under the restatement alone.
2. **81-2. Relations step 2** puts the later-cycle Ask for "a payment counted on one cycle" at step 2 for all payments. Notes A31 (2) place it at step 4 for a user's entry, after the reported failure of step 3. I used the source. Under the restatement alone, 14-entry and 14-twoentry at 10-25 (OE, XF) would be R9.ask, not kept. (Same text in S-80; no row there depends on it.)
3. **81-3. 14-undone** describes `closedBy` as "skipped by the user" without the stored value or the cycle's other fields.
4. **81-4. Part 13** puts two received claims in one interpretation without saying how they are keyed or ordered (NS-7).
5. **81-5. Part 14 is printed before part 13.** Cosmetic.

**Both**
1. **C-1. Combined view.** "Host side = `owedCents` less its counted entries" is narrower than notes item 13: an entry with intent `settled` that still settles makes the host side $0, `adjustmentCents` and `reconciled` matter, and an equal entry and email payment within 5 days count once. No listed row changes.
2. **C-2. Outcome rules omitted** though the list says "first match, in this order": R3, R4 other and credit, R6.date_unknown, the past-due rules, R7's Ignore rows and R9.unverified_evidence. No listed row reaches them.
