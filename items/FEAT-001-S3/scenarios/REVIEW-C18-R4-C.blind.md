# Blind scenario review: S-82, S-80-C18, S-81-C18

Worked by hand from `rules/` and `in/` only. No engine code was run or read. Python was used for date arithmetic only.

Source short names: 03, 02, 05, 07 = specs; R4R = `REPAIR-4-RULES.md`; NOTES = `S3-DESIGN-NOTES.md`; IN = the inputs file's own restatement.

## 0. Shared working

### 0.1 Notation
- `K 10000/0/yes/10000` = owed / remaining / settled / counted total.
- **L line.** Unless a row says otherwise, L ends 8000/8000/no/0 (statement-backed), or 10000/10000/no/0 where it has no stored cycle.
- **"L alert"** = `R6.open.alert` on L: link none, home cycle L, L open; no payment is marked or ended.
- **"Kept"** for a receipt = `R9.kept_as_evidence`; for a correction = `R6.same_email` unless another rule is named.
- "Ended: none" is the default. Ended payments are named where there are any.

### 0.2 Order inside one email
Corrections are decided before receipts, and receipts before scheduled notices, whatever the index order (03:39). So only the relative order of claims of the same kind can matter. IN itself says no order is stated between two claims of one kind. "Agree" below covers all listed index orders; where they differ I say what differs.

### 0.3 Windows
K opens 09-24 (due - 21; no earlier occurrence supplied). J opens 08-25. L opens at its stored statement date; with none, at the later of 10-25 and the day after K's latest counted payment when K is settled, which is 10-25 in every row here.

### 0.4 Ends (W = ordinary end, CE = correction end; both inclusive)

| Mark on K | L statement 10-12 | 10-19 | 10-20 | L not stored (opens 10-25) |
| --- | --- | --- | --- | --- |
| 09-19 | W 10-12, CE 10-24 (35-day cap) | | | |
| 09-24 | W 10-12, CE 10-25 | | | |
| 10-01 | W 10-15, CE 10-25 | W 10-19, CE 10-25 | | |
| 10-03 | W 10-17, CE 10-25 | W 10-19, CE 10-25 | W 10-20, CE 10-25 | |
| 10-06 | W 10-20, CE 10-25 | | | |
| 10-08 | W 10-22, CE 10-25 | | | W 10-25, CE 10-25 |
| 10-10 | W 10-24, CE 10-25 | | W 10-24, CE 10-25 | W 10-25, CE 10-25 |
| 10-12 | | | W 10-26, CE 10-26 | |

Example, 10-10 with statement 10-20: W = min(11-14, max(10-20, 10-24)) = 10-24. CE = max(10-24, min(11-14, max(10-24, 10-25))) = 10-25.

### 0.5 Which end
One email that is not a lone pair uses W on both sides. A lone pair, both acted on, uses CE. A stored payment and a reported failure read earlier use CE.

---

# Part I. S-82

## Parts 1 to 3 (two receipts, so W)

X ties to no stored payment in any row. L's home applies because L opened 10-12.

| Row | X | R(10-01) or R(10-03) | R(10-08) | K | Orders |
| --- | --- | --- | --- | --- | --- |
| 01@10-20 | kept: R(10-08), 10-20 <= 10-22 | 10-15 < 10-20, so new; below: `R9.ask` `partial` | kept | 20000/20000/no/0 | agree |
| 01@10-23, 01@10-25 | L alert (past 10-15 and 10-22) | `R9.ask` `partial` | `R9.ask` `partial` | 20000/20000/no/0 | agree |
| 02@10-20 | kept: R(10-08) | new, equal: `R9.auto` | kept (its cycle is K, open or paid within D+5) | 10000/0/yes/10000 | agree; the payment is 10-01 |
| 02@10-23, 02@10-25 | L alert | the receipt decided first: `R9.auto` | the receipt decided second: 7 days apart so not the same payment, K holds a payment: `R9.ask` `another_payment_email` | 10000/0/yes/10000 | figures agree; **which receipt is recorded (10-01 or 10-08) and which asks swaps with the order** |
| 03a@10-20 | kept: R(10-08) | 10-17 < 10-20: `R9.ask` `partial` | kept | 20000/20000/no/0 | agree |
| 03a@10-25 | L alert | `R9.ask` `partial` | `R9.ask` `partial` | 20000/20000/no/0 | agree |
| 03b@10-18, @10-20, @10-22 | kept: R(10-08) (10-22 is inclusive); R(10-03) ended 10-17 | `R9.auto` | R(10-03) decided first: exactly 5 days apart, relation step 2 precedes step 3: `R9.same_payment`. R(10-08) decided first: kept | 10000/0/yes/10000 | figures and payment (10-03) agree; **R(10-08)'s rule differs by order** |
| 03b@10-25 | L alert | first decided: `R9.auto` | second decided: `R9.same_payment` | 10000/0/yes/10000 | figures agree; **recorded date is 10-03 or 10-08 by order** |

Ended: none. L line applies.

## Parts 4 to 7

**04-plain** (W 10-20, 10-22). X(10-25) ties to neither: L alert. Both receipts new and below: `R9.ask` `partial` twice. K 20000/20000/no/0. Agree.

**04-numbered.** X[C1] names R(10-06)[C1] by number, which reads no end: X kept. R(10-06): kept (`failed_on_or_before` by number). R(10-08)[C2] conflicts with C1: new, `R9.ask` `partial`. K 20000/20000/no/0. Agree. No L alert.

**05@10-25** (two corrections, W 10-24).
- F(10-07): the receipt is dated after it, so it names no receipt. Home cycle K (L opens 10-20), open: `R6.open.alert` on K, untied.
- X(10-25): past 10-24. L alert.
- R(10-10): 3 days after F, X out of reach: `failed_after`, `R9.ask` `receipt_after_return`.
- K 10000/10000/no/0. Agree.

**05@10-24.**
- F(10-07): alert on K as above. X(10-24): 10-24 <= 10-24, kept. No L alert.
- R(10-10): **not settled.** It fits two failures of the email at once: F (receipt 3 days after, `failed_after`, asks) and X (receipt before it and inside W, `failed_on_or_before`, kept). Neither IN step 3, NOTES section 4 nor A21 (2) says which wins. Missing: a precedence when a receipt fits several failures. Either `R9.ask` `receipt_after_return` or `R9.kept_as_evidence`. (X's alert was dropped because it is this receipt's return, which favours kept, but no rule says so.)
- The figures are settled either way while unanswered: K 10000/10000/no/0. All orders give the same facts.

**06** (statement 10-19; W 10-19 for both receipts).
- F(10-02): R(10-01) is on or before it and inside W: kept. X(10-22): past 10-19 for both; L alert.
- R(10-01): kept by F. R(10-03): one day after F: `R9.ask` `receipt_after_return`.
- K 10000/10000/no/0. All 24 orders agree.

**07.** The receipt read by `b77/0` still counts, so two receipts, W. X(10-25): L alert. R(10-01): `R9.ask` `partial`. R(10-08) by `b77/0`: `R4.earlier_sender`. K 20000/20000/no/0. Agree.

## Part 8 (K opens 09-12; W is 10-12 for both receipts)

X(10-25): L alert in all three rows.

| Row | Receipts | K | Orders |
| --- | --- | --- | --- |
| 08 | first decided `R9.auto`; second exactly 5 days away: `R9.same_payment` | 10000/0/yes/10000 | figures agree; **recorded date 09-19 or 09-24 by order** |
| 08-higher | both below: `R9.ask` `partial` | 20000/20000/no/0 | agree |
| 08-demoted | both equal but demoted: `R9.ask` `ask` | 10000/10000/no/0 | agree |

## Part 9 (one receipt, two corrections: W; R(10-01) W = 10-15 on J and on K)

At the start J is settled by `e0`. K opens 09-24.

**Both rows.** F(10-05)[S0] ties to `e0` by number, whatever the amount. J closed and uncovered: `R6.failed.reopen` on J. **Ended: `e0`**, `endedOn` 10-05, allocation reversed. J 7000/7000/no/0. X(10-25): `e0` is 7000, R(10-01) ended 10-15: L alert.

**09-f100, R(10-01).** The email's own failure F is 10000, the receipt is before it and inside W: `failed_on_or_before`, kept. K 10000/10000/no/0. Agree. This follows A21 (2) and IN step 3, which put no "tied to a recorded payment" exception on the email's **own** failures. See defect 3: read in separate emails F would not be a reported failure, and the receipt would ask.

**09-f70, R(10-01).** F is 7000, so no tie. New; J (reopened) and K are both open with windows opened: `R9.ask` `two_cycles` (J, K). K 10000/10000/no/0. Agree.

## Parts 10 to 12 and 20 (statement 10-12)

- **10.** Two receipts, W. X(10-25): L alert. First receipt decided `R9.auto`; second `R9.same_payment` by C1. K 10000/0/yes/10000. Figures agree; **recorded date 10-01 or 10-08 by order**.
- **11.** An earlier reported failure meets every receipt by CE (10-25): 10-20 is inside for both. Both kept. K 20000/20000/no/0. Agree. X's own alert is not part of this call.
- **12.** Two corrections, W 10-24. X(10-20): kept. X(10-25): L alert. R(10-10): kept by X(10-20). K 10000/10000/no/0. All orders agree.
- **20.** X(10-20) alone: L alert; it becomes a reported failure. Then both receipts CE 10-25: both kept, in both orders. K 20000/20000/no/0. Agree. Contrast 01@10-20 (one email): there R(10-01) asks. K is the same.

## Part 13 (R(10-10): W 10-24, CE 10-25)

| Row | Correction | Receipt | K |
| --- | --- | --- | --- |
| 13-rep@10-20, @10-25 | supplied | both dates inside CE; `failed_on_or_before` + `mismatch`: `R9.ask` `receipt_after_return` (record, reject; `verified: false`; reason `receipt_of_returned_payment`); names no payment | 10000/10000/no/0 |
| 13-rep-200@both | supplied | the same card, not `partial` | 20000/20000/no/0 |
| 13-stored@both | stored | `e100` equal, same date, receipt before `endedOn`: same card, names `e100` | 10000/10000/no/0 |
| 13-stored-200@both | stored | the same, names `e100` | 20000/20000/no/0 |
| 13-one@both | `R5.review`, card `failure_unverified` | own corrections left out; new, equal, not verified: `R9.ask` `ask` (`verified: false`) | 10000/10000/no/0 |
| 13-one-paid@both | `R5.review`; `e1` unchanged | `e1` is 9 days away, K holds it: `R9.ask` `another_payment_email` (`verified: false`) | 20000/10000/no/10000 |
| 13-one-twocycles@both | `R5.review` | J and K both open: `R9.ask` `two_cycles` (`verified: false`) | K and J each 10000/10000/no/0 |
| 13u-rep@both | supplied | unsigned is not `mismatch`: kept | 10000/10000/no/0 |
| 13u-stored@both | stored | kept | 10000/10000/no/0 |
| 13u-one@10-20 | `R5.review` | correction not acted on, so W; 10-20 <= 10-24: kept | 10000/10000/no/0 |
| 13u-one@10-25 | `R5.review` | past W 10-24: new, `R9.ask` `ask` (`verified: false`) | 10000/10000/no/0 |

Nothing is ended by any of these calls (`e100` in the stored rows was already ended). Index orders agree.

## Part 14 (statement 10-20; two receipts, so W 10-24)

At 10-25 X is past W: L alert. At 10-24 X is kept by R1. R2 never ties: it has no paid amount (`14-due`, `14-none`) or another amount.

| Row | R1 | R2 | K | Orders |
| --- | --- | --- | --- | --- |
| 14-due@10-25, 14-none@10-25 | `R9.auto` | after R1: K holds a payment, `R9.ask` `another_payment_email`. Before R1: `R9.ask` `ask` | 10000/0/yes/10000 | figures agree; **R2's card differs** |
| 14-due@10-24, 14-none@10-24 | kept | `R9.ask` `ask` | 10000/10000/no/0 | agree |
| 14-num@10-25 | before R2: above, `R9.ask` `ask`. After R2: number match with another amount, `R9.ask` `another_payment_email` | `R9.auto` 5000 | 5000/0/yes/5000 | figures agree; **R1's card differs** |
| 14-num@10-24 | before R2: kept. After R2: relation step 1 (C1, other amount) comes before step 3: `R9.ask` `another_payment_email` | `R9.auto` 5000 | 5000/0/yes/5000 | figures agree; **R1's rule differs (kept or ask)** |
| 14-plain@10-25 | before R2: above, `R9.ask` `ask`. After R2: `R9.ask` `another_payment_email` | `R9.auto` 5000 | 5000/0/yes/5000 | figures agree; **R1's card differs** |
| 14-plain@10-24 | kept (step 3 precedes step 5) | `R9.auto` 5000 | 5000/0/yes/5000 | agree |

## Part 15 (statement 10-20)

- **15.** Two corrections, W 10-24. X(10-25): L alert. Q(10-24) of 4000: ties to nothing, home L (opened 10-20): `R6.open.alert` on L. R(10-10): `R9.auto`. K 10000/0/yes/10000. All orders agree.
- **15-nocancel.** Lone pair, both acted on, CE 10-25. X kept, receipt kept. K 10000/10000/no/0. Agree.

## Part 16 (statement 10-20)

Facts used throughout:
- B read after R1 is recorded: X ties by stored CE 10-25; K uncovered: `R6.failed.reopen`, **R1's payment ended 10-25**.
- B read before R1: L alert, and X becomes a reported failure. R1 then is kept by CE 10-25, whatever else its email holds.
- A payment dated 10-12 has CE 10-26, so X(10-25) reaches it if its amount is 10000.

### Unanswered

| Row | AB (both index orders) | BA (both index orders) | A1 A2 B; A1 B A2; A2 A1 B | A2 B A1; B A1 A2; B A2 A1 |
| --- | --- | --- | --- | --- |
| 16-40 | R1 auto; R2 asks; reopen | alert; R1 kept; R2 `partial` | R1 auto; reopen; R2 asks | alert; R1 kept; R2 `partial` |
| 16-due | the same | alert; R1 kept; R2 `ask` | the same | alert; R1 kept; R2 `ask` |
| 16-none | the same | alert; R1 kept; R2 `ask` | the same | alert; R1 kept; R2 `ask` |
| 16-earlier | R1 auto; R2 `R4.earlier_sender`; reopen | alert; R1 kept; R2 ignored | R1 auto; R2 ignored; reopen | alert; R1 kept; R2 ignored |

K is **10000/10000/no/0 in every reading of every row**. All agree. R1's payment is ended 10-25 in the readings where R1 was recorded, otherwise nothing is ended. R2's card, when it asks: `another_payment_email` if R1's payment stands on K at that moment; otherwise `partial` (`16-40`) or `ask` (`16-due`, `16-none`).

### Answered, 16-40

| Sequence | Working | K |
| --- | --- | --- |
| AB, both index orders | R1 auto, 4000 recorded; X ties R1 only; 4000 does not cover | 10000/6000/no/4000 |
| BA, both | R1 kept, 4000 recorded | 10000/6000/no/4000 |
| A1 A2 B; A1 B A2 | as AB | 10000/6000/no/4000 |
| A2 A1 B | 4000 recorded; R1 asks `another_payment_email`, recorded as separate (counted 14000); X ties R1: reopen | 10000/6000/no/4000 |
| A2 B A1; B A1 A2; B A2 A1 | L alert; R1 kept; 4000 recorded | 10000/6000/no/4000 |

All agree at 6000. Ended: R1's payment, 10-25, wherever it was recorded.

### Answered, 16-due (R2 recorded as 10000 dated 10-12, as IN directs)

| Sequence | Working | K |
| --- | --- | --- |
| AB, both; A1 A2 B | R1 auto, R2 recorded: counted 20000. X fits both (10-25 and 10-26): `R6.several`, `which_payment_failed`; nothing changes | 10000/0/yes/20000; none ended |
| BA, both; B A1 A2 | L alert; R1 kept; R2 asks `ask`, recorded | 10000/0/yes/10000; none ended |
| A1 B A2 | R1 auto; reopen; R2 recorded | 10000/0/yes/10000; R1's payment ended 10-25 |
| A2 A1 B | R2 recorded; R1 within 5 days: `R9.same_payment`; X ties the one payment: `R6.failed.reopen` | **10000/10000/no/0**; R2's payment ended 10-25 |
| A2 B A1 | R2 recorded; X ties it: reopen; R1 within 5 days of the failed payment, before its end: kept | **10000/10000/no/0**; R2's payment ended 10-25 |
| B A2 A1 | L alert; R2 recorded; R1 `R9.same_payment` (step 2 before step 3) | 10000/0/yes/10000; none ended |

**The answered `16-due` orders do not agree**: remaining is 0 or 10000, and counted is 20000, 10000 or 0. AB and BA agree on remaining (0) but not on counted (20000 with an open Reconcile, against 10000).

## Part 17 (T is decided first in every layout)

1. **T (09-20)** belongs to K, the first occurrence due on or after 09-20: `R7.statement`. K statement date 09-20, expected 10000; K's window moves from 10-16 (day after J's 10-15 payment) to 09-20.
2. **X against stored `e0`** (09-15 on J, next K). After T: W = min(10-20, max(09-20, 09-29)) = 09-29 and CE = max(09-29, max(09-29, 09-24)) = 09-29. 10-16 is past it, so no tie. (Before T, W would have been 10-16 and X would have tied. T comes first, so this never applies.) `e50` is 5000.
3. **Acted on, after T.** R(10-01) alone: `e0` is 16 days away; K is the one open cycle whose window has opened: new. X alone: link none. One receipt, one correction: a lone pair, so CE. R(10-01) on K: W 10-15, CE 10-25; 10-16 is inside CE only.
4. X: `R6.same_email`. R(10-01): kept.

K 10000 (statement)/10000/no/0. J 15000/0/yes/15000. L line. Ended: none. The set is worked again at each claim's own state (R4R, C19), so **all five layouts and all index orders agree**.

## Part 18 (statement 10-20)

In every row the two readings of the split event differ in a compared field, so it is not a lone pair: W 10-24. A `b77/0` correction has no payment under revision 0, so `b77/0` has no owner and the return's owner is `b77`/1. X(10-25) is past W: L alert.

| Row | Differs in | Receipt | K |
| --- | --- | --- | --- |
| 18-date | date | every reading is offered to the other side (R4R, C20): X(10-08) by `b77/0`, equal, 2 days before the receipt: `failed_after`, `R9.ask` `receipt_after_return` | 10000/10000/no/0 |
| 18-amount | amount | 5000 does not tie; new, equal: `R9.auto` | 10000/0/yes/10000 |
| 18-number | confirmation number | both readings are 10-25, past W: `R9.auto` | 10000/0/yes/10000 |
| 18-receipt | receipt date | `b77/0` cannot own a new receipt (03:125, 03:133; BND-18), so the owner is `b77`/1 with R(10-10): `R9.auto`, dated 10-10 | 10000/0/yes/10000 |

Orders agree. Two of these rest on the source, not IN: `18-date` on "the resolvers offer every reading to the other side", and `18-receipt` on 03's "every active binding". IN is silent on both (defects 4 and 5).

## Part 19
19-replay: expected by rule that every decision gives the same outcome and rule on replay (NOTES section 8; R4R "Records and replay"). This needs a run, so I have not confirmed it.

## Part 21 (statement 10-12; R(10-08): W 10-22, CE 10-25)

**21-failed-id, -failed-noid, -returned-id, -returned-noid.**
- F or X: no stored payment. It names N by S1, or by same amount and date: `R6.same_email`.
- It belongs to a payment the email schedules, so W applies toward the receipt: 10-25 > 10-22. R(10-08): new, `R9.auto`.
- N(10-25): not current. K is now settled, so L is the one owner: `R8.notice`. Nothing scheduled is recorded, because the same email fails it.
- K 10000/0/yes/10000. L line, nothing scheduled. All orders agree; the one-event form gives the same.

**21-control.** X does not name N(11-15)[S9]. Lone pair, both acted on, CE 10-25: X kept, R kept. N: K and L both open with windows opened: several owners, `R8.notice`, nothing recorded. K 10000/10000/no/0. All orders agree; the one-event form gives the same.

**21-stored-failed-id, -failed-noid, -returned-id, -returned-noid.** The stored reader comes first and has no scheduled-payment condition. `e100` CE 10-25 is inside: `R6.failed.reopen`. **Ended: `e100`, 10-25.** N(10-25): not current; K (reopened) and L both open: `R8.notice`, several owners, nothing recorded. K 10000/10000/no/0. Agree.

**21-stored-control.** As above for X and `e100` (**ended 10-25**). N(11-15): current, several owners: `R8.notice`, nothing recorded. K 10000/10000/no/0. Agree.

**21-reported.**
- First email: F `R6.same_email` by S1. N not current, K and L open: `R8.notice`, nothing recorded.
- F is a reported failure (also when decided `R6.same_email`, no payment on record tied).
- Second email: R(10-08), CE 10-25: kept. K 10000/10000/no/0.
- **This disagrees with 21-failed-id**, where the same claims in one email leave K paid. R4R names this form as X42's residual.

## Part 22 (K settled by `e100` or `h0`, 10-08)

CE is 10-25 with L's statement at 10-12 and also with no stored L (there W is 10-25 too). So F/X(10-25) always reaches the 10-08 payment, and **both L forms agree in every row**. The email and entry forms agree too; where a payment is ended, the entry form marks `h0` failed by overlay. `s1` fits by amount within 35 days either side: 10-25 is 0 days, 10-23 is 2, 09-25 is 30, 09-22 is 33, 11-15 is 21. A return ties to `s1` only once its date has come.

| Row | F(10-25) | X(10-25) |
| --- | --- | --- |
| 22-live-1025, -1023, -0922 | two fit: `R6.several`; K 10000/0/yes/10000; none ended | the same |
| 22-ended-1025, -1023, -0925 | an ended payment is matched as before it ended: two fit: `R6.several`; K 10000/0/yes/10000 | the same |
| 22-nov-live | two fit: `R6.several`; K 10000/0/yes/10000 | 11-15 has not come: only the October payment: `R6.failed.reopen`; **it ends 10-25**; K 10000/10000/no/0 |
| 22-nov-cancelled, 22-nov-failed | two fit: `R6.several`; K 10000/0/yes/10000 | only the October payment: `R6.failed.reopen`; **it ends 10-25**; K 10000/10000/no/0 |
| 22-nov-cancel-first | Q is `s1`: `R6.open.alert` on L, **`s1` cancelled 10-25**. Then F: `R6.several`; K 10000/0/yes/10000 | Q the same; then X: `R6.failed.reopen`; **both ended**; K 10000/10000/no/0 |
| 22-nov-cancel-second | F: `R6.several`; then Q: `R6.open.alert` on L, **`s1` cancelled**; K 10000/0/yes/10000 | X: `R6.failed.reopen`; then Q as before; **both ended**; K 10000/10000/no/0 |
| 22-id-1025, -1023, -0922 | S5 names `s1`: `R6.open.alert` on L; **`s1` failed 10-25**; K 10000/0/yes/10000 | the same (its date has come) |
| 22-id-nov-failed | S5 names `s1`: `R6.open.alert` on L; **`s1` failed 10-25**; K 10000/0/yes/10000 | not run |

Cancel-first and cancel-second agree. A cancellation that fits a scheduled payment is that payment, so Q never competes with `e100`, even with no stored L where `e100`'s W is 10-25.

**Retry rows** (October payment dated 10-10; CE 10-25 with statement 10-20 and with no stored L).
- X ties only the October payment: nothing scheduled is on record, and S7 names no stored payment. `R6.failed.reopen`; **the payment ends 10-25**.
- The notice: named by X (same amount and date, or S7), so not current. K (reopened) and L both open with windows opened (L at 10-20, or 10-25 when not stored): `R8.notice`, several owners, nothing recorded.
- `-after`: the statement email then gives `R7.statement` on L (10-20, 8000).
- All four rows, both payment forms: K 10000/10000/no/0; L 8000/8000/no/0 at the end, nothing scheduled. Before and after agree.

## Part 23 (statement 10-12; `e100` 10-08, CE 10-25)

| Row | Working | K | L |
| --- | --- | --- | --- |
| 23-never | F: `R6.failed.reopen`; **`e100` ended 10-25** | 10000/10000/no/0 | L line |
| 23-later-23, 23-later-25 | F as above. It tied to a payment, so it is not a reported failure and N is current. `e100` has failed, so N is not that payment. K and L open: `R8.notice`, several owners, nothing recorded | 10000/10000/no/0 | L line |
| 23-same (both forms, both orders) | F as above; N(10-23) has another date and no ID, so F does not name it; several owners: `R8.notice`, nothing recorded | 10000/10000/no/0 | L line |
| 23-notice-first | N first: K settled, so L alone owns it; 10000 is above 8000: `R8.notice`, and it **records** a scheduled 10000 (10-25) on L. Then F fits `e100` and that scheduled payment: `R6.several`; nothing changes | **10000/0/yes/10000** | 8000/8000/no/0, scheduled 10000 |
| 23-older | X fits only the ended `s1` (30 days): `R6.already_ended`; no alert, not a reported failure. R(10-08) is 13 days from `s1`: new, `R9.auto` | 10000/0/yes/10000 | L line |

- **23-later-25 and 23-notice-first are the same two emails read in two orders, and they disagree**: K owes 10000 in one; in the other K stays paid with a Reconcile question open.
- In `23-older` the return of 10-25 is absorbed by a payment that failed a month earlier, and the 10-08 payment then shows as paid with nothing told to the user. The rules as written give this. R(10-08) recorded first would have been one of two payments X fits, and X would ask.

---

# Part II. S-80-C18, `z-two-25` in one email

Statement 10-20, one receipt and two returns, so W 10-24 on both sides.
- F1 = X(10-20): inside W, `R6.same_email`.
- F2 = X(10-25): past W, no stored payment. Home L (opened 10-20), open: `R6.open.alert` on L, untied.
- R(10-10): F1 is inside W: `R9.kept_as_evidence`.

| Row | K | L | Ended |
| --- | --- | --- | --- |
| z-two-25/one-RFF | 10000/10000/no/0 | 8000/8000/no/0 | none |
| z-two-25/one-reverse | 10000/10000/no/0 | 8000/8000/no/0 | none |

The two orders agree. Under CE, F2 would have been kept and its alert dropped; that is what the replacement changes. Replay and "inputs not mutated" need a run.

---

# Part III. S-81-C18

## (a) `13-25` (K owes 5000; statement 10-20; W 10-24, CE 10-25)

| Row | X | R50 (5000) | R (10000) | K |
| --- | --- | --- | --- | --- |
| events-A (R50, R, X) | L alert (two receipts, W) | equal: `R9.auto` | K holds R50's payment: `R9.ask` `another_payment_email` | 5000/0/yes/5000 |
| events-B (X, R, R50) | L alert | `R9.auto` | decided first, above 5000: `R9.ask` `ask` | 5000/0/yes/5000 |
| shared-event, {R, X} first | L alert | `R9.auto` | as events-B | 5000/0/yes/5000 |
| shared-event, {R50} first | L alert | `R9.auto` | as events-A | 5000/0/yes/5000 |
| sep-A (X, R50, R) | L alert; reported failure | another amount: `R9.auto` | CE 10-25: kept (step 3 before step 5) | 5000/0/yes/5000 |
| sep-B (X, R, R50) | L alert; reported failure | `R9.auto` | kept | 5000/0/yes/5000 |

Figures agree in every shape. R's treatment does not: it asks in one email (card by order) and is kept in separate emails. Ended: none.

**13-25/one-interpretation:** the refusal is stated only by the inputs file. My rules files do not hold the contract, so the refusal's form (error, code, place) is **not settled**. NOTES section 4 keys a decision `eventIndex:kind`, which two receipts in one event could not both take, so a refusal is consistent.

## (b) `04-locator`, `04-template`, `04-digest`

The two interpretations of the return agree in every compared field and differ only in `source`, `locatorId` or `templateDigest`, which are not compared. They count once: a lone pair. `b77/0` has no payment under revision 0, so it has no owner; the return read alone has one owner, `b77`/1. Both claims are acted on, so CE 10-25 applies. A correction's rule does not read the source of its amount, so **the three rows are identical**.

| Reading | d = 10-25 | K | d = 10-26 | K |
| --- | --- | --- | --- | --- |
| OE01, OE10 | X `R6.same_email`; R kept | 10000/10000/no/0 | X past CE: L alert; R `R9.auto` | 10000/0/yes/10000 |
| RF | R `R9.auto`; X ties at CE: `R6.failed.reopen`; **the payment ends 10-25** | 10000/10000/no/0 | R `R9.auto`; X past CE: L alert | 10000/0/yes/10000 |
| XF | X: L alert, reported failure; R kept | 10000/10000/no/0 | X: L alert; R past CE: `R9.auto` | 10000/0/yes/10000 |

All four readings agree on the figures at each date. Encode, decode and replay need a run.

---

# Points not settled

1. **05@10-24**, the receipt's rule: which failure governs when a receipt fits one before it and one after it. Figures are settled.
2. **13-25/one-interpretation**: the contract that refuses a repeated kind is not in the rules I was given.
3. **19-replay** and every "replays" or "not mutated" check: these need a run.
4. **Order between two claims of one kind.** No rule states it (IN says so). Affected: the recorded payment in `02@10-23`, `02@10-25`, `03b@10-25`, `08`, `10`; the rule or card in `03b@10-18/-20/-22`, `14-due@10-25`, `14-none@10-25`, `14-num@10-25`, `14-num@10-24`, `14-plain@10-25`, `13-25`. Money agrees in all of them.

# Orders that disagree on money

- `16-due` answered: remaining 0 or 10000; counted 0, 10000 or 20000.
- `23-later-25` against `23-notice-first`: K remaining 10000 or 0.
- `21-reported` against `21-failed-id`: K remaining 10000 or 0.

# Defects in the inputs files

1. **S-82, relation step 3.** It gives no precedence when a receipt fits both an earlier and a later failure (row 05@10-24). The sources do not settle it either, so the row cannot pin the receipt's rule as written.
2. **S-81, row `13-26`, conflicts with S-81-C18.** S-81-C18 says the contract refuses one interpretation holding two receipts, and that `13-26` is unchanged. But S-81 part 13 still runs `13-26` in that same refused shape.
3. **S-82, "Reported failures" and step 3.** The "no payment on record that it tied to" condition is stated only for failures read earlier. Whether the email's own failure that tied to a stored payment still explains a receipt is left to inference. It decides row 09-f100: kept if so (A21 (2), my reading), otherwise `two_cycles`. R4R's sentence "a return that ended an older payment must not also stop a new receipt" pulls the other way, though it is written for the later end only.
4. **S-82 omits "the resolvers offer every reading to the other side"** (R4R, C20). Row 18-date depends on it.
5. **S-82 does not say whether an earlier revision can own a new receipt** in an event read by two revisions. Row 18-receipt depends on it. IN covers only an earlier revision's correction; I used 03:125, 03:133 and BND-18.
6. **S-82, `16-due` answered** records an amount whose meaning is **due** as a 10000 payment. 02 "Field meaning" and MN-27 say a due amount never becomes a paid amount. I worked it as directed, but the row's disagreement between orders rests on that answer.
7. **S-80 and S-81 restate the window rule without "when that cycle is settled"** (R4R, window opening ruled 2026-12-24). S-82 has it. No row in S-80-C18 or S-81-C18 depends on it.
8. **S-80 and S-81 restate `R9.kept_as_evidence` without "trust is not `mismatch`"** (C10e), and the later end without the lone-pair and scheduled-payment conditions. The C18 supplements restore only the lone-pair rule, while pointing to the base files for "all other rules". No C18 row is affected.
9. **S-82, relation step 2, omits A29 (4)**: a receipt whose own date falls in a later open cycle's window asks. S-80 and S-81 have it. No S-82 row reaches it.
10. **S-82, `22-id-nov-failed`** is named "failed", but its setup is a live scheduled payment. I used the setup.
11. **S-82, part 22** says the claim is "read alone", but the `22-nov-cancel-*` rows add a second email. I used the rows.
