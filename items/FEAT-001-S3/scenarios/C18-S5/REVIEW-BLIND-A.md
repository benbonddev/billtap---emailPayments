# Blind review A: S-83, S-84, S-C12-SUPPLEMENT

Worked by hand from `rules/` and `in/` only. No engine code was run. Cents.

**Notation.** `n` = one figure, n owed, no question (`0` = settled). `a|b` = two figures: `atLeastCents` a, `remainingCents` b, not settled, the month (K) asks. L never asks in S-83. "Beyond" = paid by the later word's day and standing, less the bill (rule 13). `{A}` = the payments a reading counts.
**Orders.** For every `{…}` case the final figures are the same in every order, unless the row says otherwise.
**Standing decisions**, used wherever a row says only a figure:
- A return that leaves K `0`: `R6.failed.correct`, `payment_corrected` medium, no card.
- A return on a closed K that leaves one figure above 0: `R6.failed.reopen`, `payment_reopened` high, no card.
- A return that leaves `0|b`: `R6.failed.reopen`, `payment_failed` high, card `balance_check` (0, b, the payment), second reason `balance_unconfirmed`. `a|b` with a > 0: the same with `payment_reopened` high.
- The payment is always marked failed on the return's date and its allocation reversed. A return on an open K: `R6.open.alert`, `payment_failed` high.
- `P(d)` on a K that payments cover: K keeps $0@d, no closure. On an open K whose $0 reading leaves nothing: `settled_per_statement`, $0@d. Where that reading leaves money owed: $0@d is kept, no closure.

## Rows 1 to 8 (F; bill 10000 from BillTap's amount; later word = P 05-10)

| Case | Result | Working |
| --- | --- | --- |
| 01-01 | 0\|10000 | paid 20000, beyond 10000. None gone 0; gone 10000+10000−10000 |
| 02-01 | 5000\|10000 | beyond 5000; B 5000 stands |
| 03-01 | 0\|10000 | rule 6: bill 10000 (beyond 15000) or 15000 (beyond 10000); both give 0 and 10000 |
| 04-01 | 0\|5000 | A stands; beyond 5000 |
| 05-01 | 4000\|10000 | A 6000 stands; beyond 6000 |
| 06-01 | 10000\|15000 | credit 5000 kept or gone |
| 07-01 | 10000\|20000 | both back; credit 10000 kept or gone. After one return: 0\|10000 |
| 08-01 | 10000 | beyond 0 |
| 08-02 | 6000 | $0 not reached (4000 left): it stands by itself and counts A |
| 08-03 | 6000 | 10000 reached exactly, no credit |

**01-01, each step.**
- P first: L `R7.statement`; K covered, keeps $0@05-10, no closure, no card, no event. Then X: `R6.failed.reopen`, A failed 05-20, allocation reversed, card `balance_check` 0/10000 naming A, `payment_failed` high.
- X first: B covers and no later word is read yet: `R6.failed.correct`, `payment_corrected`, K 0. Then P: `R7.statement` on L; K gets $0@05-10, **no closure**; two figures, so card `balance_check` 0/10000 on K, `payment_needs_review` medium.
- End, both: kept $0@05-10, no closure, A ended 05-20, B live.

## Rows 9 to 14

| Case | Result | Working |
| --- | --- | --- |
| 09-01 | 0\|10000 | B of 05-10 is dated by the later word |
| 09-02, 09-03 | 0\|10000 | B up to 5 days after P may have been made by it (rule 13) |
| 09-04 | 0\|10000 | B is 6 days after, but made since and stands: on 05-16 both stood, beyond 10000 |
| 09-05 | 0 | A came back before the first later word: beyond 0. Correct in both orders; $0@05-10 kept |
| 10-01 | 0\|10000 | all six orders. Where B is recorded last K goes from 10000 to 0\|10000: card only, no event for a change without an email |
| 11-01 | 0\|10000 | as 01-01 |
| 11-02 | 4000\|10000 | beyond 6000; entry A failed by overlay |
| 11-03, 11-04 | 0\|10000 | h and A count once |
| 11-05, 11-06 | 10000 | one transfer, nothing beyond |
| 12-01 | 0\|10000 | `R6.cancelled.accepted` (reopen); figures as 01-01. X first: `R6.cancelled.correct` |
| 13-01 | 0\|10000 | own statement 10000 is the bill |
| 13-02 | 5000\|10000 | |
| 13-03 | 10000 | |
| 13-04, 13-05 | 6000 | |
| 14-01 | 0\|10000 | the mark says the bill was 8000 (DD-45); paid 18000, beyond 10000; E 8000 stands |
| 14-02 | 2000\|10000 | A was before the mark, so with A back the mark no longer settles; bill 10000, beyond 8000 |

## Rows 15 and 16 (no later word: credit under the $0.00 stays)

| Case | Result (15 and 16 alike) | Working |
| --- | --- | --- |
| 15-01, 16-01 | 0 | credit 10000 covers A's return (MN-04) |
| 15-02, 16-02 | 0 | 15: bill 10000 or 15000 (rule 6), B covers either. 16: bill 10000 |
| 15-03, 16-03 | 5000 | credit 5000 |
| 15-04, 16-04 | 10000 | 20000 back less credit 10000; after either single return 0 |
| 15-05, 16-05 | 10000 | after X(A) alone 0. After **X(B) alone**: 15-05 0\|5000 (rule 6: on 10000 it would read paid, so the bill may be 15000); 16-05 0 (a statement gives the bill). At the end BillTap's amount no longer reads paid, so rule 6 adds nothing |
| 15-06, 16-06 | 10000 | |
| 15-07, 16-07 | 10000 | |

**15-01, steps.** Z first: `R7.statement`, K closed `nothing_due` as of 04-28. Then X: `R6.failed.correct`, `payment_corrected`; the closure falls (a payment it reflected ended) and K keeps $0@04-28; owes 0, settled, no card. X first: `R6.failed.correct`. Then Z: $0@04-28 kept, **no closure** (A ended since), owes 0. End state alike.

## Row 17

| Case | Result | Working |
| --- | --- | --- |
| 17-01 | 0\|10000 | as F |
| 17-02 | 0\|10000 | rule 7: bill 10000 (0 / 10000) to 20000 (10000) |
| 17-03 | 0\|10000 | statement gives the bill |
| 17-04 | 2000\|6000 | bill 6000 (credit 4000: 2000, gone 6000) to 10000 (6000) |
| 17-05, 17-06, 17-07 | 10000 | rule 7: largest = sum = 10000 |
| 17-08, 17-10 | 10000 | |
| 17-09, 17-11 | 0 | |
| 17-12 | 8000 | F and U: the statement's 8000 is the bill |
| 17-13 | 0 | |

## Row 18 (F and V alike in 18-01 to 18-04)

| Case | K after each step | Working |
| --- | --- | --- |
| 18-01 | 2000, 1000, 1000, 0 | nothing owed before the notice, so C and D come off |
| 18-02 | first: 2000, 1000, 6000. Second: 5000, 7000, 6000 | A is in the notice, ended after it |
| 18-03 | first: 2000, 1000, 1000. Second: 5000, 2000, 1000 | return already in the notice. Before it 5000 was owed; with C in, 4000 > 2000 left and C ≤ 2000, so C is not in it |
| 18-04 | the same figures (S alone: 0 with A, B on record) | |
| 18-05 | 10000, 2000, 1000 | with B in it 9000 would be left; B < 2000: not in |
| 18-06 | 10000, 2000, 0\|2000 | B comes to more than the notice |
| 18-07 | 10000, 2000, 0\|2000 | both tests met |
| 18-08 | 10000, 2000, 1500, 0 | |
| 18-09 | 10000, 9000, 1000 | 2000 > 1000 paid since: acted on, balance 2000@10-22 |
| 18-10 | 10000, 7000, **7000** | answered by B: `R6.not_contradicted`, figure noted, lowers nothing (MN-01). Differs from 18-06 as the rules say |
| 18-11 | 10000, 1500, 0\|2000 | higher 2000 raises the 1500 owed, so `contradicts`, Alert, balance 2000@10-22, read as 18-07. If the notice may only raise and does not take the balance, the lower is 1500: the rules give no words on that (see Points) |
| 18-12 | 10000, 9500, 8000, **8000** | 2000 is not above 2000: ignored |
| 18-13 | 0, 2000, 1000 | nothing owed before |
| 18-14 | 0, 2000, 0 | |
| 18-15 | 0, 2000, 1000, 11000 | |
| 18-16 | 10000, 0, 2000, then 1000 (B=1000) or 0 (B=2500) | worked from the answer: nothing owed before |
| 18-17 | 10000, 0, 2000, then 1000 or 0 | the same from Z |
| 18-18 | 10000, 10000, 2000, then 1000; 0\|2000; 0\|2000; 1500 and 0 | as 18-05 to 18-08 |

## Rows 19 to 23

| Case | Result | Working |
| --- | --- | --- |
| 19-01 | 0\|10000 | bill 8000 (beyond 10000: 0/10000) or 10000 by rule 6 (2000/10000) |
| 20-01 | 0\|10000 | the flagged entry counts nothing; K could not be settled anyway |
| 21-01 | 0\|10000 | |
| 21-02 | 10000 | |
| 21-03 | 10000\|20000 | |
| 21-04 | 10000 | bill 15000, beyond 0 |
| 21-05 | 10000 | all 24 orders |
| 21-06, 21-07 | 0\|10000 | later word P 05-06 before the return |
| 21-08 | 5000\|15000 | bill 15000, beyond 10000, A stands |
| 21-09 | 5000\|15000 | tracked amount is the minimum, 15000 |
| 21-10 | expected 3500, minimum 3500 | all orders |
| 21-11 | expected 15000 (basis statement), minimum 2500 | O2 has no minimum, so its balance stands (notes, "Expected amount"); the minimum keeps its own order |
| 21-12 | expected 2500, minimum 2500; K `nothing_due` as of 04-10, owes 0 | a $0.00 replaces no amount. Whether an explicit $0.00 minimum replaces `minimumDue` is **not settled**: "the same order" says newest above $0.00 |
| 21-13 | expected 12000 (whole bill) | the re-read statement is older than the user's word |
| 21-14 | expected 15000, owes 15000, no kept balance, due date unchanged | second read: only `note_stated` 9000@04-05; no window |
| 21-15 | expected 9000, owes 9000 | statement newer than the user's word; both orders |
| 21-16, 21-17 | 2000\|10000 | bill 10000, beyond 8000, B 8000 stands |
| 21-18, 21-19 | 2000\|10000 **LOW** (lower figure) | the 12000 may not be used. On it the biller has 4000 at least. Known defect X72 for 21-18 |
| 21-20 | 0\|10000 | |
| 21-21 | 1000\|10000 | bill 10000 (newest amount), beyond 9000 |
| 21-22 | 2000\|10000 | larger of one date: 12000; beyond 8000 |
| 21-23 | expected 10000 | |
| 21-24 | expected 9500 | sent day 04-25 is its date |
| 21-25 | expected 10000, owes 5000 | So gives no figure |
| 21-26 | 2000\|10000 | figures move with K |
| 22-01 | 0\|2000 | assumed amount: bill 8000 to 10000 (rule 7) |
| 22-02 | 6000\|8000 | bill 8000: 6000 / gone 8000; bill 10000: 8000 |
| 23-01 | 8000\|10000 | credit 2000 kept or gone |

## Rows 24 to 27

| Case | Result | Working |
| --- | --- | --- |
| 24-01, 24-02, 24-07 | 2000 | the notice (2000{A,B}) goes through $0@11-05 with C: 0; C back: 2000. Statements: 0 / 2000 (beyond 2000). The notice raises the lower: one figure. Return: reopen, `payment_reopened` |
| 24-03 | 10000 | notice 11000 − 11000 = 0; A back 10000; statements 9000/10000, raised to 10000 |
| 24-04, 24-05 | 0\|10000 | the notice itself leaves credit 10000 |
| 24-06 | 2000 | newer notice 2000{A}, B pays, B back. The older one leaves 0 / 2000 |
| 24-08 | 2000 | kept figures on the new K: 2000@11-01 and 1500@10-30 (joined). 1500 leaves 1500, 2000 leaves 2000 |
| 24-09 | new K owes 2000 | the figure and the balance 2000@11-01 move to it; the old K is emptied |
| 24-10 | 2000 | taken as of 11-01, marked `undated`; no older bill gave the same amount, so it is not read both ways |
| 24-11, 24-12 | 0\|2000 | `R5.review`, notice not kept: only credit 2000 kept or gone |
| 25-01 | 4000 | S(10-05) = 10000−A. B pays, comes back |
| 26-01, 26-02 | 0\|10000 | |
| 27-01, 27-04, 27-07, 27-10 | 0\|10000 | F, U: own amount, A not in it: credit 10000. V: the same, and "A in it" is possible (counts under the $0): 10000. 27-10: A is 7 days after, not near |
| 27-02, 27-05, 27-08, 27-11 | 0\|10000 | same |
| 27-03, 27-06, 27-09, 27-12 | 10000\|20000 | both back |

F, U and V agree in all of row 27.

## Rows 28 to 30

**28-01.** ans: `answer_balance` $0@10-20, owes 0, no event. X(C): credit 2000 covers, no later word yet: `R6.failed.correct`, `payment_corrected`, 0. N: read through the answer's $0 (rule 11) it leaves 2000 with C back: `R6.past_due.reopen`, card `past_due_after_payments`, `payment_reopened` high; the figure is noted (2000@10-17), kept balance stays $0@10-20 (the notice is older). Owes **2000**.

**28-02.** P: $0@10-20 kept, 0. X(C): **0\|2000**, reopen, `balance_check`, `payment_failed` high. N: both figures become 2000: **2000**, settled at the higher figure, so the card is withdrawn, no event; only the figure is noted. K already owed 2000, so the notice raises nothing: `R6.not_contradicted`.

| Case | Result | Working |
| --- | --- | --- |
| 28-03 | 0, 2000, 2000 | read 1: `R7.statement`, no event. Read 2: 12000 by itself less A: `payment_reopened` high, no card. Read 3: nothing |
| 28-04 | 0, 0 | 9000 − 10000; no event |
| 28-05 | 2000 | first own statement: ordinary opening, no event, no card |
| 29-01 | 3000 | B pays the notice exactly, comes back |
| 29-02 | 0\|3000 | notice credit 3000 (C). C, of 11-11, was made after L's bill was out: may be gone |
| 29-03 | 0, 0, 3000, 3000, 1000 | below |
| 29-04 | 0, 0, 3000, 3000, 1000 | of one date the larger notice counts |
| 29-05, 29-06 | 1000 | every order: 3000 − C (C is 7 days after, comes off) |
| 30-01 | before N 5000\|7000; after 7000 | beyond 2000 on 11-11. N(2000{A,B}) through the $0 with C: 0; C and A back: 7000. Card withdrawn, no event, figure noted, `R6.not_contradicted` (higher unchanged) |
| 30-02 | before N 5000; after 7000 | C came back on L's due date 11-15, so it is not beyond on that day. X(C): correct, 0; X(A): 5000, reopen. N raises 5000 to 7000 on an open K: `R6.open.alert`, `payment_failed` high, no card; kept balance stays $0@11-11 |

**29-03 steps.** P: 0. N(11-06,3000): B (11-08) answers it, `R6.not_contradicted`, noted, 0. X(B): the noted figure leaves 3000: `R6.failed.reopen`, `payment_reopened`. N(11-03,2000): leaves 2000, below 3000: ignored, noted, no event. C: 3000−2000 = 1000 (the other notice 0).

## Rows 31 to 35

| Case | Result | Working |
| --- | --- | --- |
| 31-01 | 0\|3000 | |
| 31-02 | 0\|4000 | mark: bill 6000; beyond 4000 |
| 32-01 | 5000\|8000 | bill 10000 (10-08, by itself), beyond 3000 |
| 32-02 | before 0\|8000; after 5000\|8000 | before: bill 4000, beyond 9000. The new card replaces the old; no event (the higher figure did not move) |
| 33-01 | 10000 | notice counts A (dated 10-20); B pays; A back. It lifts the statements' 0/10000 |
| 35-01, 35-02 | 4500 | Z{A,B}; B back 4000; 4500 by itself, C exactly pays. "C in it" leaves 4500 at the $0: dropped |
| 35-03 | 4500 | steps below |
| 35-04 | 0\|8000 | F, U, V. Bill 8000 (09-27), beyond 8000 |
| 35-05 | 0\|8000 | F, U, V. A near, exact, after: pays it; "in it" possible gives 8000 too |
| 35-06 | 0\|10000 | F, U, V. S2 repeats 10000 with a date; A left out: in it (10000) or not (0, gone 10000) |

**35-03 steps** (C on record). Z(10-05): `nothing_due`, no event. X(B): C covers: correct, `payment_corrected`, 0. S(4500): C exactly pays, 0, no event. X(C): 4500, `payment_reopened` high. Z(10-15): counts C, ended after: 4500 stays, no closure, no event.

## Row 36

| Case | Result (F, U, V unless said) | Working |
| --- | --- | --- |
| 36-01 | 4000 | 10000−A |
| 36-02 | 0 | |
| 36-03 | 6000 | A in it, back |
| 36-04 | 4000 | A of its very day accounts for it |
| 36-05 | 2000 | 7000{A}, then 2000{A,B} |
| 36-06 | 0\|10000 | A left out by a dated statement. `R7.statement`, card `balance_check` 0/10000 (no payment named), `payment_needs_review` medium |
| 36-07 | 0 | reminder; the first statement's reading leaves 10000 with none of the near ones taken, so it accounts for it: no new charge |
| 36-08 | 8000 | |
| 36-09 | 0 | |
| 36-10 | 0 | F, U own amount; V: its own day, "in it" only possible |
| 36-11 | 0\|8000 | nothing accounts; A near, before |
| 36-12 | 0 | only payment, within 5 days before, exact (limit 9). LOW only if the statement had counted A; the email does not say |
| 36-13 | 0\|4500 | |
| 36-14 | 5000 | |
| 36-15 | F, U 4000; V 0\|4000 | F, U: 10000−6000. V: no amount known, A in it or not |

## Rows 37 to 39

| Case | Result | Working |
| --- | --- | --- |
| 37-01 | 2000 in all three | steps: 2000, 0, 2000 / 0, 0, 2000 / 0, 0, 2000 |
| 37-02 | 2000\|8000; 2000\|8000; **15000** | first: 2000, 0\|2000, 2000\|8000. Second: 9000, 15000, then the notice takes the balance: 2000\|8000. Third: 9000; the notice (0\|2000) raises nothing and is ignored; X(B): 15000. Two orders differ by MN-01. (Read as: no payment but B.) |
| 37-03 | 19000 | Z counted A, so 9000 counts it; back 7 days later |
| 38-01 | 4500 | nothing accounts, A and B more than 5 days before. `R7.statement`, `payment_reopened` high, no card |
| 38-02 | 4500 | K owed 4000 before: no event |
| 38-03 | 0\|4500 | first statement, each of A, B in or not. Card `balance_check` 0/4500, `payment_needs_review` medium |
| 38-04 | 4500 | |
| 38-05, 38-06, 38-07 | 4000, 6000, 2000 | as 36-01, 36-03, 36-05 |
| 39-01, 39-02, 39-03 | 0 **LOW** by the emails | whole bill 6000 less A. The biller's 10-05 statement said 4000 was still due after A. The user's word governs (rule 8) |
| 39-04 | 3000 | newer than the user's word, A in it; `payment_reopened` |

## Rows 40 to 42

| Case | Result | Working |
| --- | --- | --- |
| 40-01 | 6000 | S(10-06) = 10000−A, accounted, and B is after it: the date does not matter, so `R6.failed.reopen`, not Reconcile |
| 40-02 | 10000 | the notice was answered by A and wrote no balance; return: `R6.failed.reopen` |
| 41-01 | before 4000; after 0\|5000 | A near and not exact; with it in 4000 ≤ 5000 is left: in it (5000) or not (0). It raises 4000: `R6.open.alert`, `set_balance_assertion` 5000@10-22 and the figure noted, card `balance_check` 0/5000, `payment_needs_review` medium. The same as 41-03. (If the notice only raised: 4000\|5000, `payment_failed` high; see Points) |
| 41-02 | 70000 before and after | 2500 raises nothing: `R6.not_contradicted`, only the figure noted; H and its hold stay |
| 41-03 | 5000, then 0\|5000 | |
| 41-04 | 2500, then 0\|2500 **LOW** | the notice becomes the balance (as built). The biller's statement balance is 100000, so 70000 is owed after A; a card's past due is not its balance |
| 41-05 | 0\|5000 | both orders. N(5000) takes the balance; N(3000) raises nothing and is noted; its 0\|3000 lifts neither figure. (Only-raises reading: 4000\|5000.) |
| 42-01 | 0 | 10000, 6000, 4000, 0: B is exactly the notice's amount |
| 42-02 | 2000 | the notice was answered by B: ignored |
| 42-03, 42-04, 42-05 | 0 | 42-04: 2000 left at the $0 by the statements, 0 by the notice: closed `settled_per_statement`. 42-05 every order |

## Row 43

| Case | F, U | V | Working |
| --- | --- | --- | --- |
| 43-01, 43-03 | 4000 | 0\|4000 | V: bill 4000 with A not in it: credit 6000, kept 0, gone 4000 |
| 43-02, 43-04 | 6000 | 0\|6000 | |
| 43-05 | F 5000 | 0\|5000 | F: 10000−A. V: A pays it, "in it" possible. **F5000: 0\|5000** (own amount) |
| 43-06 | F 8000\|10000 | | A left out of S2: in it 10000; not: credit 2000 |
| 43-07, 43-08 | 0\|10000 | 0\|10000 | V: two payments before it, each in or not |
| 43-09 | F 0\|6000 | | dated repeat leaves B out |
| 43-10 | F 0 | | reminder, B near so the reading leaves 6000 without it: settles nothing. No card, no event; only the figure noted (`sent` 10-15) |

## Rows 44 to 46

| Case | Result | Working |
| --- | --- | --- |
| 44-01 | 0\|6000 | 10000−A = 6000; B (day before) left out by a dated statement. `balance_check` 0/6000, `payment_needs_review` medium |
| 44-02 | 6000\|12000 | B in it 12000; not 6000. `payment_reopened` high |
| 44-03 | 0\|5000 | A accounts, B left out |
| 44-04 | 0\|6000 | B accounts, A left out |
| 44-05 | 1000\|11000 | nothing accounts; A in or not |
| 44-06 | 0\|4000 | A of its very day |
| 44-07 | 7500\|9500 | |
| 45-01, 45-02 | 5000 (F5000, F, V) | S2 = 10000−A with A after it and B left out near, so "B in, A not" is real too; both leave 5000 when B is back; no credit |
| 45-03 | 5000 (all, both endings) | A before S2 accounts; B after it. A possible 5000{A,B} is dropped at the $0 |
| 45-04 | 4000 (all) | A accounts, B is 6 days after: not near |
| 45-05 | 0\|4000 (all) | F: 10000−A holds a payment after the statement, so "4000 is the bill" is real too: credit 6000. F5000, V: bill 4000; "A in it" possible, counts under the $0 |
| 45-06 | 10000 (F, V) | 13000−A. "B in, A not" leaves 7000 at the $0: dropped |
| 45-07 | 7000\|10000 (F, V) | bill 10000, credit 3000 kept or gone |
| 46-01 | 0\|3000 | A in it; B near, in or not |
| 46-02 | 3000\|6000 | B is not surely counted, so no "return already in it" |
| 46-03 | 3000 | A and C more than 5 days before: both in |
| 46-04 | 10000 | the $0 counted A, so the new 10000 does |
| 46-05, 46-06 | 10000 | B pays it, comes back; credit 0 |
| 46-07 | 0\|10000 | A left out of S2: credit 10000, or in it |

## Rows 47 to 49

| Case | Result | Working |
| --- | --- | --- |
| 47-01 | 3000 | "A in it" leaves 10000 at the $0: dropped |
| 47-02 | 20000 | |
| 47-03 | 13000 | |
| 47-04 | 5000 | 10000−A at 10-03 |
| 48-01 | 10000 | |
| 48-02 | 0\|10000 | bill 10000 to 20000 |
| 48-03 | 2000\|6000 | bill 6000 to 10000 |
| 49-01 | 0\|5000 | bill 5000: credit 5000 kept or gone; "A in it" possible: 5000 |
| 49-02 | 0 | |
| 49-03 | 5000 | |
| 49-04 | 5000 | 10000−A |
| 49-05 | 0\|5000 | the word says the bill was 5000; it moves no balance: credit 5000 kept or gone. The question stays |

## Rows 50 and 51

**50-01.** 0\|5000. Return: `R6.failed.reopen`, Reopen, applied. B failed, `endedOn` 11-08, its 5000 allocation on K reversed; A stays. Kept balance $0@11-05. One card `balance_check`: verified, names B, `atLeastCents` 0, higher 5000, date 11-08, actions `still_paid`, `balance_is`, `not_yet`. Event `payment_failed` high (not `payment_reopened`). Reasons: the rule's own and `balance_unconfirmed` (0, 5000). The card's **priority is not settled** by the rules.
**50-02.** `R6.already_ended`, ignore, evidence only; still 0\|5000, no second card, no event.

| Case | Result | Working |
| --- | --- | --- |
| 50-03 | 5000 | at the answer's $0 A pays 5000, credit 0 (B was back); readings that still owed are dropped. A back. `R6.failed.reopen`, `payment_reopened` |
| 50-04 | 5000\|10000 | A back 3 days after an answer above $0.00: may have been back already |
| 50-05 | 0\|10000 | card and event as 36-06 |
| 51-01 | 0\|10000 | F may be A again (rule 10): 10000; or a second payment: 0, gone 10000 |
| 51-02 | 0\|10000 | rule 10 off; rule 13: 20000 stood on 11-05 |
| 51-03, 51-04 | 0\|10000 | F is 4 days after P: may have been made by it, though after the return |
| 51-05 | 0 | F 6 days after P; on its day only F stood: beyond 0. L's due date allows no days |
| 51-06 | 0\|10000 | S2 is accounted for by 10000 with A back; F left out before it (and rule 10) |
| 51-07 | 0 | |
| 51-08 | 0\|10000 | rule 10 alone |
| 51-09 | 10000 | the link is over; A failed after $0@11-05 |

## Row 52

| Case | Result | Working |
| --- | --- | --- |
| 52-01, 52-02 | 10000 (F, U, V) | A, a day after the $0, is needed by it |
| 52-03 | F 6000; V 2000\|6000 | V: bill 6000: B not needed, credit 4000 kept or gone; bill 10000: 6000 |
| 52-04 | F 0\|5000; V 0 | F: 10000−A holds a payment after it: both meanings. V: bill 5000, A pays |
| 52-05 | 0 | 6000 by itself, A pays exactly |
| 52-06 | 0\|5000 | A and B each in or not |
| 52-07 | 2000\|8000 | |
| 52-08 | 5000\|8000 | |
| 52-09, 52-11 | 0 | exactly its amount, after it |
| 52-10 | 5000\|11000 | |
| 52-12 | 7500\|10500 | |
| 52-13 | 0\|10500 | |
| 52-14 | F 5000; V 0\|5000 | V: bill 5000 to 10000. The two other sequences end the same; F passes through 0\|5000 before A is recorded |
| 52-15 | 0\|5000 | $0 not reached with B: it stands by itself; B in it possible |

## Row 53 (O leaves 1000\|11000)

| Case | Result | Working |
| --- | --- | --- |
| 53-01 | 0 | |
| 53-02 | 1000 | |
| 53-03 | 0 | exactly the amount: pays it |
| 53-04 | 6000\|10000 | |
| 53-05 | 6000 | 7 days after; does not complete the sum from 1000 or 11000 |
| 53-06, 53-07 | 0\|2000 | |
| 53-08, 53-09 | 0 | |
| 53-10, 53-11 | 1000 | rule 4: 11000−A = 1000 needs B to reach $0, credit 9000; B back. "A in it" leaves 1000 at the $0: dropped |
| 53-12 | 0\|10000 | after A's return 0\|10000; answer 0; B back on the answer's day: before the look 0, after it 10000 |
| 53-13 | 0\|10000 | C is within 5 days of the later word 11-01 (the fifth) and 1 day after the answer: it may have been made by both and gone to L. Rests on the letter of rule 13's five days; without them 0 |
| 53-14 | 10000 | returned 11-04, before the answer's day: answered |
| 53-15 | 1000 | `R9.user_payment`: evidence on F, no second payment |
| 53-16 | 1000 | A and F pair, counted once, dated before the answer |
| 53-17 | 500 | after B 500\|2500; 500 = 2500−B settles it |
| 53-18 | 1000\|11000 | notice of the answer's own day. `R6.open.alert`, `payment_failed` high, card |
| 53-19 | 1000 | B exactly; back |
| 53-20 | 0 | a statement dated before the answer is answered |
| 53-21 | 5000 | F was on record at the answer: in it |
| 53-22 | 8000 | |
| 53-23 | 2500, **open** | the answer lifts `nothing_due` |
| 53-24 | 3000 | |
| 53-25 | 1000 | the answer moves with K |

## Row 54

| Case | Result | Working |
| --- | --- | --- |
| 54-01 | 6000 | 11000{A}−B = 6000 accounts; the other falls away |
| 54-02 | 0\|10000 (F, U, V) | A is 6 days before the reminder, so the real reading leaves 0 and nothing accounts for it: it may as well be a new charge |
| 54-03 | 5000 (all) | |
| 54-04 | 0\|3000 (all) | A is 5 days before: near |
| 54-05 | 1000\|12000 | new amount, no date: as of 10-11; A, B each in or not |
| 54-06 | 2000\|6000 | by itself with B in: 6000; B not posted yet (6000−none): 2000 |
| 54-07 | 2000\|6000 | reminder: reading 2000 stays; nothing leaves 6000, so new charge 6000 beside it |
| 54-08 | 4000 (F, V) | V: the dated repeat is accounted for by 4000{A}; the other falls away |
| 54-09 | 0 | the notice reopens at 10000 (A dated by it); the $0 closes, `settled_per_statement` |
| 54-10 | 10000 | |
| 54-11 | 0\|6000 (all) | credit 6000 kept or gone |
| 54-12 | 4500 | the larger of one date, read after the $0.00; both orders |

## Row 55

| Case | Result | Working |
| --- | --- | --- |
| 55-01 | 0 | written order: 0, 10000 (11000−B, nothing was owed before it), 0. Every order ends 0 |
| 55-02 | 1000 | statements 0 / 1000; notice: the $0 stands by itself, counts A and B: 1000 lifts the lower |
| 55-03 | 10000 | statements 9000/10000; notice 10000 |
| 55-04 | 11000 | statements 10000/11000; notice 11000 |
| 55-05 | 1000 | at the answer 11000−A−B, credit 9000; the others leave money owed |
| 55-06 | 11000 | |
| 55-07 | 10000 | no reading reaches the answer's $0: it stands by itself, counts A |
| 55-08, 55-09 | 0\|8000 (V, F) | V: bill 8000, B may have been made by 11-01: gone 8000. F: 2000 left, the $0 stands by itself; B in it possible |
| 55-12 | 0 (V, F) | B 6 days after: pays what came back |
| 55-13, 55-14 | 0\|10000 | rule 13's five days after 11-01 |
| 55-15 | 0\|8000 | as 55-09 F |
| 55-16 | 0\|11000 | its very day |
| 55-17 | 0\|11000 | not exactly its amount |
| 55-18 | 0\|3000 | statement of the answer's own day, read after it |
| 55-19 | 0 | read before: answered |
| 55-20 | 3000 | 3000 repeated with a date: accounted for by the 3000 reading |
| 55-21 | 2000\|5000 | |
| 55-22 | 0\|3000 | `payment_needs_review` medium |
| 55-23 | 0\|10000 | $0 without the refund: credit 10000; with it: credit 0. Refund and P by themselves: 0 |

## Row 56

| Case | Result | Working |
| --- | --- | --- |
| 56-01, 56-02 | 12500\|22500 | A surely in 12500; back a day after it: already in it, or not. Sent date within 5 days: no Reconcile |
| 56-03, 56-04 | 11000\|21000 | |
| 56-05 | 10000 | 4000 is accounted for, so the return adds back |
| 56-06 | 12500, A stays accepted; **LOW** while the question is open | `R6.date_unknown`, reconcile, card `which_payment_failed`, `payment_needs_review`; the sent day is 7 days after a statement that nothing accounts for. If A came back after 10-05 the biller has 22500 |
| 56-07 | 22500 | `R6.open.alert`, A failed 10-12 |
| 56-08 | 0\|4000 | by itself less A; or A recorded late (10000−A = 4000) |
| 56-09 | F 0\|4000; V 0 | |
| 56-10 | 0\|4000 | 10000−A = 4000: may be in the answer |
| 56-11 | 6000 | |
| 56-12 | 0 | |
| 56-13 | 3000 (F, U, V) | A 6 days before: in it |
| 56-14 | 15000 (all) | |
| 56-15 | 6000 (all) | 10000−A |
| 56-16 | 4000 (all) | |
| 56-17 | 3000 (all) | |
| 56-18 | 6000 (all) | |
| 56-19 | 0 (all) | |
| 56-20 | 3000 (all) | the $0's closure falls |
| 56-21, 56-22 | 3000 (all) | A in it |

**The change an `Sx` makes** (56-13 to 56-22): `apply_statement` with the expected amount, `figuresAsOf` = the day sent and `figuresSent`, and **no `statementDate`**: no window opens, no balance above $0.00 is written, no earlier cycle is settled. `note_stated` keeps {amount, day sent, `sent`}. Read after a newer own figure (`Sx`(10-05) after `Sx`(10-13) in 56-15 to 56-17) it only adds the noted figure. 56-20: it also lifts `nothing_due`, and K keeps $0@10-08.
**56-23: not settled.** The rules say that every email has a sent day, so they give no reading of one without. By A27 a claim with no readable date changes nothing on a cycle that rests on a dated statement: with S read first, no change to K's figures, window or balance. With the `Sx` first, whether the amount is taken with no date is not stated.

## Row 57

| Case | Result | Working |
| --- | --- | --- |
| 57-01 | 0\|10000 | as 54-02. `R7.statement`, card `balance_check` 0/10000, `payment_needs_review` medium |
| 57-02 | 10000 | the reminder's reading leaves 10000 at the $0: dropped; A back |
| 57-03 | 3000\|10000 | real 3000; by itself 10000 with A in, B in or not |
| 57-04 | 11000 | 11000{A} repeated with a date accounts. The card is withdrawn, no event |
| 57-05 | F, U 7000\|10000; V 10000 | F, U: own amount, A not in S1; S2 by itself 10000, or A not posted 7000. V: S1{A} is real and leaves 10000: accounts |
| 57-06 | 5000 | the possible S1{A}: A back 10000, −B = 5000: real; "not posted" is not used |
| 57-07 | 5000 | S1 = 10000−A; A back; −B |
| 57-08 | 12500\|22500 | S3 repeats S2 and is accounted for by both of its readings |
| 57-09 | F 2000; V 0\|2000 | F: 10000−A, B after. V: A in it (2000) or not (0) |
| 57-10 | 3000\|7000 | by itself with A, B in; or A not posted (10000−B) |
| 57-11 | 0\|3000 | |
| 57-12 | 8000 | A now surely in; nothing accounts. Card withdrawn, no event: K already counted as owing |
| 57-13 | 20000 | notice counts A, back a day after it: a notice is not read both ways. All orders. Too high if the biller had it already (stated limit) |
| 57-14 | 0\|11000 | after the notice and A: 0. The own statement by itself: A in or not. Both forms |

# S-84

A = failed 10000 of 10-02 (ended 10-03); B = scheduled 10-04. B's tie runs from 10-02 to the end of 10-09 (5th banking day after 10-04: 10-05, 06, 07, 08, 09; the 10-12 holiday is not reached). A's tie is five days: to 10-07.
**Asks** below = `R9.ask`, relation `failed_after`, asked, card `receipt_after_return` (`record`, `reject`), nothing written, B still scheduled, hold unchanged, K owes 10000.
**Confirms** = `R9.same_payment`, auto: B accepted, K owes 0, hold ended, `payment_confirmed` silent, no question.

| Case | Result | Card names / working |
| --- | --- | --- |
| 84-1a, 1b, 1c, 1d, 1e | asks | B, then A. 10-07 is the fifth day. A date on or before the failure asks too |
| 84-1f, 84-1g | confirms | 6 and 7 days from A: A does not fit |
| 84-2 | asks | B, then A. B stays assumed, K stays closed and owes 0 |
| 84-3a | asks | B, then A: a number on one side only is no conflict |
| 84-3b | confirms | C1 against C2: A does not fit |
| 84-3c | `R9.kept_as_evidence`, ignore, no card | the number names A, on or before 10-03. B scheduled, hold stays, 10000 |
| 84-3d | asks | the number names A, after the failure. The card is today's: A only; B is left as it is |
| 84-3e | confirms | the number names B |
| 84-4a | asks | B, then A (cancelled attempts count) |
| 84-4b, 84-4c | confirms | nothing failed fits |
| 84-4d | `R9.same_payment`, more evidence for B | no money moves; K owes 0 as before |
| 84-5a | asks | attempts: B; `paymentIds`: the entry |
| 84-5b | asks | attempts: B; `paymentIds`: both entries (10-01 is 4 days off), the 10-01 one first (date, then ID) |
| 84-7a | `R9.kept_as_evidence` | number of the reported failure read before D's amount tie; dated before it. D stands, K owes 0 |
| 84-7b | `R9.ask`, `failed_after`, `receipt_after_return` | names no payment. D stands, K owes 0 |
| 84-8a, 84-8b | asks | B, then A; card `verified: false` |

**84-6a** (no numbers). X untied is `R6.open.alert` on K, kept as a reported failure.

| Order | Decisions | End |
| --- | --- | --- |
| X, N, R | alert; pending; asks (names B only: the failure is only reported) | 10000, B scheduled, hold on |
| N, X, R | pending; alert (10-03 is before B's date, so no tie); asks (B only) | 10000, B scheduled; the alert ended the hold |
| X, R, N | alert; kept as evidence; pending | 10000, B scheduled, hold on |
| N, R, X | pending; confirms B (10-02 is two days before); X **not settled** | reopen, 10000, if the upgrade gives B the receipt's date 10-02; `R6.failed.reconcile`, 0 until answered, if B keeps 10-04. The rules say "ties to the payment the receipt confirmed, or asks" and do not say which date B then has |
| R, N, X | auto (new payment of 10-02); `R8.same_payment`; reopen | 10000, that payment failed 10-03, nothing scheduled |
| R, X, N | auto; reopen; pending | 10000, B scheduled, hold on |

**84-6b** (X and R carry C1).

| Order | Decisions | End |
| --- | --- | --- |
| X, N, R | alert; pending; `R9.kept_as_evidence` (the number comes first) | 10000, B scheduled, hold on |
| N, X, R | pending; alert, hold ended; kept | 10000, B scheduled, no hold |
| X, R, N | alert; kept; pending | 10000, hold on |
| N, R, X | pending; confirms B by amount (no failure known yet); X by C1: reopen, B failed 10-03 | 10000 (needs the confirmed payment to carry the receipt's number, which the inputs do not say) |
| R, N, X | auto [C1]; `R8.same_payment`; reopen | 10000 |
| R, X, N | auto; reopen; pending | 10000, hold on |

# Supplement

**(i) A verified refund or credit of one bill.** Each decision keeps its rule, outcome, card, effects and money, and its changes go from `[]` to one `note_credit` (the day; the amount and number the email gives). No bill moves (MN-13).

| Scenario | Rows, with what is noted |
| --- | --- |
| S-39 | A (10000), B (2500), D (2500, C-100), E (10000, dated 10-20). **Not C**: unverified |
| S-69 | C1, C2, C5, C6 (no amount: a paid or balance amount is not a credit), C3 (no amount, CONF100), C4 (10000) |
| S-74 | A, B, C, D1, D2, E, F, G1, G2, H1, H2, I, L, P5 (10000 each), K (no amount). J: two readings, but of **one** bill: noted once, not `shared`; it stays Ignore. P1 to P4 and P6 to P8 hold no credit |
| S-78 | I-refund, I-secondary-before, I-secondary-after, I-local (unit 2), J-codec (both captures), J-secondary-guard (its capture), and L-secondary, L-entries, L-competition, L-existing-link, L-overlay-amount, L-overlay-failed, L-manual-exclusion, L-manual-email, L-repeat-one-key, L-repeat-many-keys, L-missing-key, L-ended-key, L-spelling, L-direct-user (4000, no number), L-prefix (alone and after the return) |
| S-78-T | L-0, L-separate (second call), L-one (event 1), P-0, P-one (event 1), P-separate (second call), and their replays. No G, K or J row holds a credit |

Not settled in (i): **S-78 L-overlay-failed, S-78-T P-one and P-separate** (and L-prefix as `S-78.md` works it). There an entry of N came back and was not made good, and the refund names a1, which is allocated to O **and** N. By rule 12 a refund counts on the cycle whose payment its number names; the rules do not say whether that is only the holder O or N as well. If N as well, N gets two figures and a `balance_check` card beside the refund's card (P-one: 6000\|10000 on N: paid by its day 4000). If only O, nothing changes.

**(ii) S-76, P-after** (h100 of 10-21, settled mark, back 10-25; $0@10-20). Today 0, settled, in both orders. New: **10000, not settled, one figure**, in both. The mark says the bill was 10000, the $0 needs the payment dated a day after it, so it is in it; its return adds back.
- Statement first: $0@10-20 kept as today; the return is now `R6.failed.reopen` with `payment_reopened` high, where today it was covered.
- Return first: reopen, 15000 (as today). Then the statement: $0@10-20 is kept, **no** `settled_per_statement` closure and no `end_hold`; 10000.
- If the mark is taken to say nothing once its payment has ended, the figure is 0\|10000. The higher figure and "not settled" hold either way.

**(iii) S-76, due-on and due-after.** K's own first statement, 8000 dated 10-20, 10000 paid on 10-10, BillTap at 15000. 15000−10000 is not 8000, and the payment is 10 days before and not exact: in it (8000) or not (0). Today 0, settled. New: **0\|8000, not settled**, card `balance_check` (0, 8000), `payment_needs_review` medium. Same: `R7.statement`, expected 8000, window 10-20, L untouched, h100 accepted, counted 10000.

**(iv) S-75, G1 and G2.** Today 18500. The balance 8500@11-06 is the statement's own figure, so it is read as that statement: g100 (10-26) is in it and came back 11-08, two days after: already in it or not. New: **8500\|18500** in both, remaining still 18500, not settled. Both figures were there before the read, so ST(11-05,2500) and ST(11-09, no amount) raise no card and no event. G1 adds only the noted figure 2500@11-05; the balance and expected 8500@11-06 stay. G2 still only moves the statement date.

**(v) S-28, case A.** Still `R6.not_contradicted`, ignore, no card, no event, October 0 and settled (p-1 pays the 10000 exactly, a day later). Changed: changes `[]` becomes one `note_owed` (10000@10-19 on `bill-A@2026-10-15`). Case B's assertion, reopen and card stay, with the same kind of note beside them.

**(vi) S-78-T, K-missing.** The link to p-missing is over (X61), so aK counts again. p-near is of the same amount and day, so the two count once: KN 10000 counted, 0 owed before, as today.
- Verified (K-missing, and K-missing-Q verified): p-near may be aK entered again (rule 10). Today KN 0, `R6.failed.correct`, `payment_corrected`. New: **KN 0\|10000**, not settled, `R6.failed.reopen`, card `balance_check` (0, 10000, aK), `payment_failed` high. aK failed 11-03 and al-K reversed, as today; KO stays 10000 counted, 0 owed.
- Unsigned (K-missing and K-missing-Q): Review, coverage [KN] and money unchanged.
- **Not settled:** whether the failed overlay is still written for p-missing, and whether the dead link lets p-near be taken as aK's certain pair. Then KN would be 10000, one figure, as K-no-link. In no reading is KN surely 0.

**(vii) S-81 part 7 (07-email, 07-entry).** Later word: L's statement of 10-20. Where the Oct 10 receipt is on record beside the failed Sep 20 payment, both stood on 10-20: beyond 10000. Both rows alike:

| Date | Reading | Today | New |
| --- | --- | --- | --- |
| 10-25 | OE, XF | 0 | **0\|10000**: the receipt is still `R9.auto`; K does not close; card `balance_check`, `payment_needs_review` medium |
| 10-25 | RF, unanswered at the return | 10000, then 0 on Record | 10000, then **0\|10000** on Record (card, no event) |
| 10-25, 10-24 | RF, answered first | several, 0 | the same |
| 10-24 | OE | 10000 | the same |
| 10-24 | XF | 0 | **0\|10000** |
| 10-24 | RF, unanswered | 10000, then 0 | 10000, then **0\|10000** |
| 10-26 | all | 0 | the same: nothing of K came back |

**S-82 part 16, `16-40` answered** (L's statement 10-20; R1 10000 of 10-10, R2 4000 of 10-12; return 10-25). Today 6000 in every sequence.

| Sequences | New |
| --- | --- |
| AB (both index orders); A1,A2,B; A2,A1,B | **6000\|10000**: 14000 stood on 10-20, beyond 4000. The return stays reopen, `payment_reopened` high; card `balance_check` (6000, 10000) added |
| A1,B,A2 | 10000 after the return, then **6000\|10000** when R2 is recorded (card, no event) |
| A2,B,A1; BA; B,A1,A2; B,A2,A1 | 6000, one figure, unchanged: R1 was never recorded |

# Points the rules or inputs leave open

1. **18-11, 41-01, 41-05, lower figure.** A notice read after a payment that is larger than it, but whose higher figure raises what is owed. "`contradicts` is true when its figure raises" with Alert's balance write gives lower 0, as the other reading order does. "It raises both figures, and only raises" gives lower 1500, 4000, 4000. The passage on which notice moves the balance (`belowShown`) does not say. I took the first. The higher figure is the same.
2. **21-12:** whether an explicit $0.00 minimum replaces `minimumDue`.
3. **50-01:** the priority of a `balance_check` card.
4. **53-13:** 0\|10000 by the letter of the five days; the text gives no word on a payment in five days of both a later word and an answer.
5. **56-23:** a statement email with no sent day.
6. **84-6a, order N, R, X:** the date (and in 84-6b the number) that a confirmed scheduled payment takes from the receipt.
7. **Event of a first own statement that leaves 0\|b** (38-03, supplement iii): "ordinary opening" would give none; "any other claim that leaves two figures with $0.00 the lower" gives `payment_needs_review`. I took the second.
8. **Event of an Alert that leaves 0\|b** (41-01, 41-05): `payment_needs_review` by the same sentence, though what was due was `payment_failed`, not `payment_reopened`.
9. Supplement (i) split payment and (vi) dead link: as marked there.

# LOW

| Row | Why |
| --- | --- |
| 41-04 | 2500, then 0\|2500, on a card whose statement said 100000 (70000 after A) |
| 39-01, 39-02, 39-03 | 0, though the 10-05 statement said 4000 was left; the user's word governs |
| 21-18, 21-19 | lower figure 2000, 4000 on the 12000 the email printed and BillTap may not use |
| 56-06 | 12500 while Reconcile is open; 22500 if the return came after the statement |

Accepted limits that read 0 and that the emails do not contradict for certain: 36-07 and 43-10 (reminder), 36-12 (limit 9).

# Defects in the inputs

1. `S-83.inputs.md` holds **365** distinct case numbers, not 368. All 365 are worked.
2. 37-02 says "no other payment" and then records B. I read it as "no payment but B" (the A of 37-01 is not there).
3. 35-03 fixes only the last email; the order of the other four is not stated. I took date order.
4. 56-23 asks for a case that rule 9 rules out (every email has a sent day).
5. 28-01 and 30-02 let the user answer a question that was never raised (K was paid). I took the answer as written.
6. 57-14's past-due notice (10-08) is dated before K is due (10-15), so the placing rule for a past due would not put it on K; I kept K, as the notation says.
7. 84-6a and 84-6b do not say what date and number a receipt leaves on the scheduled payment it confirms.
8. 41-02 does not give H's `holdEndsAt` and `backupReminderAt` values.
9. Supplement (vi) says "its two rows"; the built file has K-missing unsigned and verified, and K-missing-Q unsigned and verified. I worked all four.
10. The built S-78 and S-78-T disagree: G-T-O and G-T-N are Reopen in one and Alert in the other; the first return of L-prefix fails p-first in one and ties to nothing in the other. (i) does not depend on it, but for the note on N.
11. `SLICE-5-6-RULES.md`: with the examples out, the bullet on `belowShown` and rule 6's "on BillTap's amount it would read paid" (when: at the $0.00, or now?) can't be settled from the text alone. I read rule 6 as "now", which fits the stated limit that a returned payment is owed only up to BillTap's amount (15-05).
