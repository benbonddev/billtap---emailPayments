# Blind review A: S-79, S-77-C18, S-71-C18

Worked by hand from `rules/` and `rA/in/` only. Python was used for date arithmetic only. No engine code was run or read, and no writer's answer was opened.

Notation. `rem / total` = remaining and counted total in cents; settled = yes only where stated (remaining 0, nothing flagged). `W` = ordinary end, `CE` = correction end. An end is inclusive. "Tied" = by amount and date unless "by number" is said. Every return is verified, from the current sender, with no probation, unless stated.

Rule IDs used: tied on an open cycle, `R6.open.alert` (alert); tied, closed, uncovered, `R6.failed.reopen` (reopen); tied, closed, covered, `R6.failed.correct` (correct); untied, the home cycle decides: open gives `R6.open.alert` (alert) and ends nothing. No untied return in this set has a closed home cycle, so `R6.failed.reconcile` never fires.

---

# Part 1. S-79

## 1.1 Every end used

Lead is 21 days. `P` = next due date less 21.

| Payment (cycle, mark) | +14 | +35 | next opening | W | P | provisional end | CE |
|---|---|---|---|---|---|---|---|
| U, V: P100 (K, Oct10) | Oct24 | Nov14 | Oct20 (statement) | Oct24 | Oct25 | Oct25 | **Oct25** |
| U, V: P50 (K, Nov1) | Nov15 | Dec6 | Oct20 | Nov15 | Oct25 | Nov15 | **Nov15** |
| u-pair: P100's host half (Oct12) | Oct26 | Nov16 | Oct20 | Oct26 | Oct25 | Oct26 | **Oct26** |
| v-far: P100 (Oct10), next due Dec15 | Oct24 | Nov14 | Oct20 | Oct24 | Nov24 | Nov14 | **Nov14** |
| W1, W2 no statement: P100, P50 counted | Oct24 | Nov14 | Nov2 (day after Nov1) | Nov2 | Oct25 | Oct25 | **Nov2** |
| W1: P100, P50 already ended | Oct24 | Nov14 | Oct25 (later of Oct11, Oct25) | Oct25 | Oct25 | Oct25 | **Oct25** |
| W1: P50 (P100 counted or not) | Nov15 | Dec6 | Nov2 | Nov15 | Oct25 | Nov15 | **Nov15** |
| W2 after statement Oct20: P100 | Oct24 | Nov14 | Oct20 | Oct24 | Oct25 | Oct25 | **Oct25** |
| X: Q100 (K, Oct10) | Oct24 | Nov14 | Nov8 (statement) | Nov8 | Nov15 | Nov14 | **Nov14** |
| X: Q50 (Nov1) | Nov15 | Dec6 | Nov8 | Nov15 | Nov15 | Nov15 | **Nov15** |
| X: Q30 (Nov20) | Dec4 | Dec25 | Nov8 | Dec4 | Nov15 | Dec4 | **Dec4** |
| aa1-A: 4000 (A, Oct10) | Oct24 | Nov14 | Oct20 | Oct24 | Oct25 | Oct25 | **Oct25** |
| aa1-A: 7000 (B, Nov1) | Nov15 | Dec6 | Nov20 | Nov20 | Nov24 | Nov24 | **Nov24** |
| aa1-A: 9000 (C, Nov25), no next | Dec9 | Dec30 | none | Dec30 | none | none | **Dec30** |
| aa1-B: 10000 (A, Oct10) | Oct24 | Nov14 | Oct20 | Oct24 | Oct25 | Oct25 | **Oct25** |
| aa1-B: 3000 (B, Nov18) | Dec2 | Dec23 | Nov20 | Dec2 | Nov24 | Dec2 | **Dec2** |
| aa2-A: 6000 (Oct8) | Oct22 | Nov12 | Oct20 | Oct22 | Oct25 | Oct25 | **Oct25** |
| aa2-A: 7000 (Oct13) | Oct27 | Nov17 | Oct20 | Oct27 | Oct25 | Oct27 | **Oct27** |
| aa2-B: 5000 (Oct2) | Oct16 | Nov6 | Oct20 | Oct20 | Oct25 | Oct25 | **Oct25** |
| aa2-B: 8000 (Oct9) | Oct23 | Nov13 | Oct20 | Oct23 | Oct25 | Oct25 | **Oct25** |
| aa3-A: 10000 (Oct10) | Oct24 | Nov14 | Oct25 | Oct25 | Oct25 | Oct25 | **Oct25** |
| aa3-B: 10000 (Oct10) | Oct24 | Nov14 | Nov2 | Nov2 | Oct25 | Oct25 | **Nov2** |
| aa3-B: 5000 (Nov1) | Nov15 | Dec6 | Nov2 | Nov15 | Oct25 | Nov15 | **Nov15** |

The amounts in every group are distinct, so a return ties to at most one payment.

## 1.2 Group U

Start: K 5000 / 15000, open. L 8000 / 0, open, window open from Oct20. L stays 8000 / 0 in every row. The forms count alike (a pair counts once), so one working covers them. When a pair fails, both halves end: the attempt is failed and the host entry gets a failed overlay, with the claim's date.

| Row (forms) | Return of 10000 | Return of 5000 | Final K | Ended | Two orders |
|---|---|---|---|---|---|
| u1 (H, E, PL, PI) | Oct25 <= Oct25: tied; K open: `R6.open.alert` | Nov3 <= Nov15: tied; `R6.open.alert` | 20000 / 0 | P100 (Oct25), P50 (Nov3) | agree |
| u2 (H, E, PL, PI) | Nov2 > Oct25: untied; home L, open: `R6.open.alert` | tied; `R6.open.alert` | 10000 / 10000 | P50 (Nov3) | agree |
| u3 (E, PL, PI) | by number CN-100, reads no end; K open: `R6.open.alert` | tied; `R6.open.alert` | 20000 / 0 | P100 (Nov2), P50 (Nov3) | agree |
| u-pair-25 (PL, PI) | Oct25 is inside both halves' ends (Oct25, Oct26): tied; `R6.open.alert` | tied; `R6.open.alert` | 20000 / 0 | P100 pair (Oct25), P50 pair (Nov3) | agree |
| u-pair-26 (PL, PI) | **not settled**, below | tied; `R6.open.alert` | not settled | P50 pair (Nov3); P100 pair not settled | agree under either reading |

Intermediate K. u1, u3, u-pair-25: 10000 first gives 15000 / 5000; 5000 first gives 10000 / 10000. u2: 10000 first leaves 5000 / 15000; 5000 first gives 10000 / 10000. No cycle settles.

**u-pair-26, not settled.** Oct26 is after the attempt's end (mark Oct10, CE Oct25) and on the host entry's end (mark Oct12, CE Oct26). The rules say the pair is one payment, that an entry which is one transfer with an attempt "counts once, as that attempt" (A21 (1)), and that matches from both halves go in one pool and are then counted once (C10a). None says whether the host half's own date can tie the pair when the attempt's date does not.
- If either half may match: tied, `R6.open.alert` on K, pair ended Oct26, final K 20000 / 0.
- If only the attempt's mark counts: untied, `R6.open.alert` on L, final K 10000 / 10000.
Missing: the mark (or marks) of a pair whose halves carry different dates, and whether PL and PI are the same in this.

## 1.3 Group U2

K owes 20000, opens Sep24. L is open at 8000 / 0 from Oct20 and does not change.

Per email:
- **R100 (Oct10)**: only K's window is open by then. If tied to an earlier F100: `R9.kept_as_evidence` (ignore), nothing stored. Else `R9.ask` (below the remaining amount, or another payment already on K), then recorded on K.
- **R50 (Nov1)**: K and L are both open and both windows have opened. If tied to an earlier F50: `R9.kept_as_evidence`. Else `R9.ask` with several cycles, then recorded on K.
- **F100 on Oct25**: after a recorded R100, tied (CE Oct25): `R6.open.alert` on K, P100 ended. Before R100: untied, home L, `R6.open.alert`, then supplied in `reportedFailures`; R100 then ties to it (same end, Oct25) and is evidence.
- **F100 on Nov2**: never ties (Nov2 > Oct25) in either position: `R6.open.alert` on L, ends nothing; R100 always asks and is recorded.
- **F50 on Nov3**: after a recorded R50, tied (CE Nov15): `R6.open.alert` on K, P50 ended. Before R50: `R6.open.alert` on L, then R50 is evidence. The unstored receipt could take K (end Nov15) or L (end Dec6); Nov3 is inside both, so this point does not matter here.

| Row | Final K | L | Ended payments | Orders |
|---|---|---|---|---|
| u2-a (24) | 20000 / 0 | 8000 / 0 | P100 only when R100 precedes F100; P50 only when R50 precedes F50 | rem, settled, total agree in all 24 |
| u2-b (24) | 10000 / 10000 (P100) | 8000 / 0 | P50 only when R50 precedes F50; never P100 | agree in all 24 |
| u2-c (6) | 5000 / 15000 (both) | 8000 / 0 | none | agree in all 6 |
| u2-d (6) | 15000 / 5000 (P50) | 8000 / 0 | P100 only when R100 precedes F100 | agree in all 6 |
| u2-a-shared (6 x 2) | 20000 / 0 | 8000 / 0 | P100 only when R100 precedes F100; P50 never stored | agree in all 12 |
| u2-b-shared (6 x 2) | 10000 / 10000 (P100) | 8000 / 0 | none | agree in all 12 |

In every row the money agrees. The stored records and some rules do not: in failure-first orders the receipt was never recorded, so there is no payment to be marked ended.

**Shared email, either index.** The correction is decided first (03's order), so the index changes nothing.
- F50: `R6.same_email`, ignore, kept as evidence. No alert.
- R50: F50 is acted on and R50 is dated on or before it, so `R9.kept_as_evidence`, ignore.
- Point to check: R50 read alone could belong to K or L, so by A13 (2) it has no single owner and is not *acted on*. The correction end is then not available for "a receipt explains a correction". The source says the **ordinary** end applies instead; Nov3 is inside it (K: Nov15; L: Dec6), so F50 is still explained. The inputs' restatement drops this fallback (defect 1).

## 1.4 Group V (start as group U; L 8000 / 0 throughout)

| Row | 10000 | 5000 | Final K | Ended | Orders |
|---|---|---|---|---|---|
| v-100-d26 | Oct26 > Oct25: untied, `R6.open.alert` on L | tied, `R6.open.alert` on K | 10000 / 10000 | P50 | agree |
| v-50-d15 | tied, `R6.open.alert` on K | Nov15 <= Nov15: tied, `R6.open.alert` on K | 20000 / 0 | P100, P50 | agree |
| v-50-d16 | tied, `R6.open.alert` on K | Nov16 > Nov15: untied, `R6.open.alert` on L | 15000 / 5000 | P100 | agree |
| v-far-d14 | Nov14 <= Nov14: tied, `R6.open.alert` on K | none | 15000 / 5000 | P100 (Nov14) | one return, no second order |
| v-far-d15 | Nov15 > Nov14: untied, `R6.open.alert` on L (Dec15) | none | 5000 / 15000 | none | one return, no second order |

All four forms give the same figures.

## 1.5 Group W

### W1 (K owes 10000; start 0 / 15000, settled; L 10000 / 0)

P100's end is Nov2 while P50 counts, and Oct25 once P50 has ended. That is the only source of the difference. L's figures do not change.

| Row | P100's email first | P50's email first | Agree? |
|---|---|---|---|
| w1-paid | P100 tied (Nov2 <= Nov2), K closed, 5000 left of 10000: `R6.failed.reopen`, K 5000 / 5000. P50 tied, K open: `R6.open.alert`. **Final K 10000 / 0**; both ended | P50 tied, P100 still covers: `R6.failed.correct`, K 0 / 10000. P100's Nov2 > Oct25: untied, home L (opens Oct25, open): `R6.open.alert` on L. **Final K 0 / 10000, settled**; P50 ended only | **no** |
| w1-sent | W is used and equals CE here. No balance or statement on K, so the date is known. As w1-paid | as w1-paid | **no** |
| w1-cancel | `R6.cancelled.accepted` (reopen), then `R6.open.alert`. Final K 10000 / 0; both cancelled | `R6.cancelled.correct`, then untied, `R6.open.alert` on L. Final K 0 / 10000, settled; P50 cancelled only | **no** |
| w1-old | earlier revision, ordinary watch, both payments are revision 1: `R6.failed.reopen`, then `R6.open.alert`. Final K 10000 / 0; both ended | P50: `R6.failed.correct`. P100's return is outside its watch: ends nothing. Final K 0 / 10000, settled; P50 ended only. **Rule of this last decision: not settled** | **no** |

w1-old, last decision. 03 says an earlier sender is read "until their watch periods end" and can only correct payments recorded under it, which points to no owner (`R6.no_owner`, ignore). Notes section 4 gives any untied correction to the home cycle, which gives `R6.open.alert` on L. Missing: what an earlier sender's correction that fits none of its payments is owned by. The money is the same either way.

### W2 (K owes 15000; start 0 / 15000, settled; L 15000 / 0)

| Order | Decisions | Final K | Final L | Ended |
|---|---|---|---|---|
| return, then statement | No statement yet, P100's end is Nov2: tied; K closed, 5000 left of 15000: `R6.failed.reopen`. Then `R7.statement` on L: opens Oct20, expected 8000 | **10000 / 5000** | 8000 / 0 | P100 (Nov2) |
| statement, then return | `R7.statement` on L. P100's end is now Oct25: Nov2 is untied; home L, open: `R6.open.alert` | **0 / 15000, settled** | 8000 / 0 | none |

The two orders **disagree** on K and on what is ended. L agrees.

## 1.6 Group X (start total 18000; M 8000 / 0 throughout; forms H and E alike)

K starts 2000 / 18000 open without an expected amount, and 0 / 18000 settled with expected 18000. M's statement date is stored, so no end depends on a payment or on order.

| Row | Q100 | Q50 | Q30 | Final K | Ended |
|---|---|---|---|---|---|
| x1 | Nov2 <= Nov14 tied | Nov14 <= Nov15 tied | Nov21 <= Dec4 tied | 20000 / 0 | all three |
| x1-exp | tied | tied | tied | 18000 / 0 | all three |
| x2 | tied | Nov18 > Nov15: untied, home M (opened Nov8) | tied | 15000 / 5000 | Q100, Q30 |
| x2-exp | tied | untied, home M | tied | 13000 / 5000 | Q100, Q30 |
| x3-swap | Nov14 <= Nov14 tied | Nov2 tied | tied | 20000 / 0 | all three |
| x3-swap-exp | Nov14 tied | Nov2 tied | tied | 18000 / 0 | all three |

Decisions:
- Without an expected amount K is always open: every tied return is `R6.open.alert`.
- With expected 18000 all three payments are needed. The first **tied** return read is `R6.failed.reopen`; each later tied one is `R6.open.alert`.
- Q50's return in x2 and x2-exp is `R6.open.alert` on M in every position, whether K is open or closed.

All six separate-email orders, and all six index orders of one email, agree on remaining, settled, total and ended payments. In the `-exp` rows the return that carries the reopen changes with the order. For one email, which of three same-kind corrections is decided first is **not settled**: the rules order claims by kind only. If it is by event index, index 0 reopens in x1-exp and x3-swap-exp, and the lowest-indexed of Q100 and Q30 in x2-exp.

Intermediate remaining is the owed amount (20000 or 18000) less what is still counted, for example x1-exp after Q100 alone: 10000 / 8000.

## 1.7 Group AA

### Property 1: yes, by argument from the rules

- With a statement date on every later cycle, each end depends only on the mark, the cadence, the next due date and that date (last cycle: mark + 35). No return moves an end.
- Distinct amounts mean at most one payment fits, so whether a return ties is the same in every order, and so is the set of ended payments.
- Remaining, settled and total are functions of that set. The dated balance adds back by the stored payment and return dates, not by reading order.
- A closure is lifted only by a return that leaves the cycle uncovered. Removing payments only lowers coverage, so if any order lifts it, every order has lifted it by the end. This last step relies on source rules (A15 (8), A16 (3), A30) the inputs do not restate.
- The property covers these four figures only. Rules and outcomes do vary by order (reopen or alert, correct or reopen).
- This is reasoning about the rules, not evidence about generated states.

### Property 2: yes for money, with conditions the inputs omit

With a stored statement date on the next cycle, two distinct amounts, and receipt dates that fall in K only, the stored receipt and the receipt read after its failure use the same mark on the same cycle, so remaining, settled and total agree. "Ended payments" does **not** agree: a return read first leaves no payment stored. As written the property is not settled, because it does not say:
- that the next cycle has a stored statement date (without one, a recorded receipt can move the other's end, as in W1);
- that the two amounts differ (equal amounts within 5 days are one payment);
- which cycle's end an unstored receipt uses when several open cycles could own it.

### Property 3: they are equal, always

With no statement date, the next opening is the later of `due - lead` and the day after K's last counted payment, so it is never before `P`. Then W >= provisional end, and CE = max(W, provisional end) = W. With no next cycle, CE = W by definition. aa3 agrees. W itself still moves with K's counted payments.

### aa1-A

| Cycle | Start | Return | Rule | Final |
|---|---|---|---|---|
| A | 6000 / 4000 open | 4000 on Oct25 <= Oct25: tied | `R6.open.alert` | 10000 / 0 |
| B (expected 7000) | 0 / 7000 settled | 7000 on Nov22 <= Nov24: tied (W, Nov20, alone would miss it) | `R6.failed.reopen` | 7000 / 0 |
| C (no expected stated, owes 10000) | 1000 / 9000 open | 9000 on Dec20 <= Dec30: tied | `R6.open.alert` | 10000 / 0 |

All three ended (C's as a pair). The cycles do not affect each other, so all six orders agree, on rules too.

### aa1-B

Start: A 0 / 10000 settled; B, by balance, 8000 - 3000 = 5000 / 3000; C 10000 / 0.
- 10000 on Oct27 > Oct25: untied; home is B (opened Oct20; C opens Nov20), open: `R6.open.alert` on B. Ends nothing.
- 3000 on Nov22 <= Dec2: tied; B open: `R6.open.alert`. The payment is dated after the balance date, so there is no add-back.
- Final: **A 0 / 10000 settled; B 8000 / 0; C 10000 / 0**. Ended: the 3000 only. Both orders agree.

### aa2-A and aa2-B (24 orders each; L 8000 / 0 throughout)

All receipt dates are before Oct20, so only K can own them. Each unexplained receipt is `R9.ask`, then recorded on K.

| Row | First pair | Second pair | Final K | Ended |
|---|---|---|---|---|
| aa2-A | 6000: Oct24 <= Oct25, tied | 7000: Oct29 > Oct27, untied | 13000 / 7000 | 6000, only when its receipt precedes its return |
| aa2-B | 5000: Oct25 <= Oct25, tied | 8000: Oct26 > Oct25, untied | 12000 / 8000 | 5000, only when its receipt precedes its return |

Tied pair: receipt first gives `R6.open.alert` on K; return first gives `R6.open.alert` on L and the receipt `R9.kept_as_evidence`. Untied return: always `R6.open.alert` on L. Remaining, settled and total agree in all 24 orders of each.

### aa3-A (start K 5000 / 10000; L 15000 / 0, opens Oct25). W = CE = Oct25

| Run | Result | Final K | Ended |
|---|---|---|---|
| Oct25 | tied, `R6.open.alert` on K | 15000 / 0 | the 10000 |
| Oct26 | untied, home L: `R6.open.alert` on L | 5000 / 10000 | none |

### aa3-B (start K 5000 / 15000; L 20000 / 0, opens Nov2). 10000: W = CE = Nov2. 5000: W = CE = Nov15

| Run | Result | Final K | Ended |
|---|---|---|---|
| 10000 on Nov2 | tied, `R6.open.alert` on K | 15000 / 5000 | the 10000 |
| 10000 on Nov3 | untied, `R6.open.alert` on L | 5000 / 15000 | none |
| 5000 on Nov15 | tied, `R6.open.alert` on K | 10000 / 10000 | the 5000 |
| 5000 on Nov16 | untied, `R6.open.alert` on L | 5000 / 15000 | none |

---

# Part 2. S-77-C18

L's window opens Oct20 (statement). Mark Oct10 on K: W Oct24, `P` Oct25, CE **Oct25**. Mark Nov1 on K: W Nov15, CE **Nov15**.

## 2.1 same-email-hypothetical: shape (a), and shape (b) at index 0 and 1

1. Return read alone: one owner on bill77, current sender, inbox, accepted signature, no probation, fits no recorded payment. Acted on.
2. Receipt read alone: Oct10 is in K's window (opens Sep24) and not yet in L's, K holds no payment, so it is new on K. One owner. Acted on.
3. Both are acted on, so the correction end applies: Oct25 <= Oct25. They are one transfer. Under the ordinary end (Oct24) they would not be.

| Claim | Rule | Outcome |
|---|---|---|
| return (decided first) | `R6.same_email` | ignore, kept as evidence, no alert |
| receipt | `R9.kept_as_evidence` (dated on or before the failure) | ignore, no payment recorded |

K 15000 / 0 open. L 8000 / 0 open. Nothing ended. Both shapes and both index positions agree, and replay from the same inputs gives the same rules. Not settled: which occurrence the `R6.same_email` proposal itself names (the receipt's cycle K, or the home cycle L). No figure depends on it.

## 2.2 floor rows

h1 is 10000 on Oct10 (CE Oct25); h2 is 5000 on Nov1 and never fits the amount. L stays 8000 / 0.

| Row | Start K | d = Nov02 (> Oct25) | d = Oct25 (<= Oct25, tied to h1) |
|---|---|---|---|
| floor-open | 5000 / 15000 open | untied; home L, open: `R6.open.alert`, alert. K stays 5000 / 15000. Nothing ended | K open: `R6.open.alert`, alert. h1 failed Oct25. K 15000 / 5000 |
| floor-settled | 0 / 15000 settled (h2's intent) | untied; home L, open: `R6.open.alert`, alert. K stays 0 / 15000 settled. Nothing ended | K closed. h2 settles only while h1 (dated before it) counts in full; without h1, 20000 - 5000 = 15000 is owed, so uncovered: `R6.failed.reopen`, reopen. h1 failed Oct25. K 15000 / 5000 |
| floor-pair | 5000 / 15000 open (h2 and e2 count once) | as floor-open: alert on L, K 5000 / 15000, nothing ended | `R6.open.alert`, alert. h1 failed Oct25. K 15000 / 5000; the h2 and e2 pair stands |

Replay gives the same rule and outcome in all six runs.

---

# Part 3. S-71-C18

Bills reached come from every view of the focal bindings, in both states. A kept event is kept whole. **Bold** marks interpretations the replaced sentence would have dropped. Claims are listed in canonical order (rank, then date).

| Case | Focal event | Bills | Kept | Dropped |
|---|---|---|---|---|
| A, A-label, A-partial | 0 | B | 1: B[R] (10000; 9000 in A-partial) | none |
| | 1 | B | 0: B[T] | none |
| B | 0 | B | 1: **A[S]**, B[S] | none |
| | 1 | A, B | 0: B[R] | none |
| C | 0 | B | 1: **A[S]**, B[S, C] | 2: A[R] |
| | 1 | A, B | 0: B[F]; 2: A[R] | none |
| | 2 | A | 1: A[S], **B[S, C]** | 0: B[F] |
| D, all variants | 0 | A | 2: C[R]; 4: A[S], **U[S]** | 3: U[R] |
| G | each n | Qn | none: `otherEvents` is `[]` | the other eleven |
| I identity | 0 | A | 1: C(rev2)[S] | none |
| | 1 | A | 0: A(rev1)[F, C], B(rev1)[F, C] | none |
| I pastdue | 0 | A, B | 1: B[T] | none |
| | 1 | B | 0: **A[T, PD]**, B[S] | none |
| I statement | 0 | B | 1: **A[T, R 3000]**, B[S]; 2: B[R 5000] | none |
| | 1 | A, B | 0: B[R 10000]; 2: B[R 5000] | none |
| | 2 | B | 0: B[R 10000]; 1: **A[T, R 3000]**, B[S] | none |
| I primary | 0 | B | 1: **A[Rt Oct2, F Oct3]**, B[S]; 2: B[F] | none |
| | 1 | A, B | 0: B[T 0]; 2: B[F] | none |
| | 2 | B | 0: B[T 0]; 1: **A[Rt Oct2, F Oct3]**, B[S] | none |
| E, F, J | 0 | n/a | none: one event | none |

Working for the less obvious ones:
- **D.** A's views, two rows and historical revision 2, all reach bill-A. C reaches bill-A, so event 2 stays. In D-billmove, C is on bill-B in D0 and bill-A in D1; one state is enough, so event 2 still stays. U reaches only bill-U, so event 3 goes. Event 4 stays because of A, and U's half comes with it. A missing host bill for U does not matter: the rule reads views only. No variant changes the answer.
- **I identity.** The interpretations name A and B revision 1 while only revision 2 has a view. The rule goes by binding ID over every revision, so they still reach bill-A.
- **A and I.** No decision changes a view's bill, so both states give the same bills. Supply order does not matter after canonical ordering.

---

# Part 4. Defects in the inputs files

**S-79**
1. **Restatement differs from its source (C10d).** "A receipt explains a correction only when both claims are acted on" is wrong as written. The source limits the *correction end* to that case; otherwise the ordinary end still applies. It matters in u2-a-shared and u2-b-shared: R50 could belong to K or L, so it has no single owner. Read literally, the inputs would give F50 `R6.open.alert` on L; the source gives `R6.same_email`. I used the source.
2. **u-pair-26 is not decidable** from the rules supplied: no text gives the mark of a pair whose halves have different dates (1.2).
3. **w1-old, second order:** the rule for an earlier sender's return that fits none of its payments is not settled (1.5).
4. **X, one email of three events:** the order among same-kind corrections in different events is not stated, so which return reopens in the `-exp` rows is not settled.
5. **Property 2** omits three conditions: a stored statement date on the next cycle, distinct amounts, and the cycle an unstored receipt takes when several are open. It also asks about "ended payments", which by construction differs between receipt-first and return-first orders.
6. **Property 1** includes closures, but the inputs restate no closure rule, although the file says it stands alone.
7. **aa1-B** says C "has no expected amount" as if aa1-A gave it one; aa1-A states none. If C was meant to have an expected amount in aa1-A, C's figures there change.
8. **Settled** is restated as "remaining 0". The source also requires that no payment is flagged. No effect here.
9. **Correction matching** omits "no conflicting confirmation number". No effect here.
10. **Form E** does not state the attempt's `revision` or `bindingRevision`, except in w1-old. The correction end depends on the current revision; I read 1.
11. **Shared and three-event emails** have no stated sent date, because the general rule "sent d" gives several. No effect here.
12. **V** asks for both orders of two returns, but the v-far rows have one return.

**S-77-C18**
13. The same restatement fault as defect 1. No effect here: both claims are acted on.
14. `S-77.inputs.md` and `S-77.md` were not supplied, though the file cites them by line and the dispatch says the earlier inputs are included. I could not check "What it replaces".
15. `lastPaid {10000, Oct10}` contradicts same-email-hypothetical, which has no stored payment. If it were read as the previous cycle's paid mark, K would open Oct11, after the receipt's date. I used the rule as written: K has no previous occurrence, so it opens Sep24.
16. The floor rows set K owed to 20000 while the bill's fixed amount stays 15000. No effect: the occurrence's owed amount is what is read.
17. The occurrence that an `R6.same_email` decision names is not stated by the rules.

**S-71-C18**
18. Case H is not mentioned. It has no event set of its own, but its v2 inputs are built from case A and the embedded cases, so its valid `otherEvents` follow the new rule too.
19. No mismatch found between the listed views and events and `ref-S-71.inputs.md`.
