# Questions and coverage map: RAISE-C17-1, round v15

For the designer only; never for a researcher. The raise is treated as testimony, including the parts it labels *Verified*.
`in/` held `RAISE-C17-1.md` and `CONTEXT.md`, and no `SOURCE.md` or `GAPS.md`. The sorting below therefore rests on the raise alone, and requirements it cites from the plan (C10d, C18-3l, C18-3q, rows 10z3/10z4, B3, X42/X43) were not checked against their text.

## 1. The raise, sorted

### Observed or traced, with conditions
The raise reports traces of the plan's rule over current code. It reports no executed run.

| # | Statement | Missions |
|---|---|---|
| O1 | A receipt with only a due amount, or no amount, is a supported input | M01 |
| O2 | (a) October owes $100: the Oct 25 return is decided first, tied to R1 by `namesReceived`, and is `R6.same_email` with no alert | M02, M04, M05, M11 |
| O3 | (a) R1 is kept as evidence | M06, M11 |
| O4 | (a) R2 cannot use the amount routes and reaches placement as `new`, `match: no_basis` | M07, M11 |
| O5 | (a) `R9.ask` shows `record` and `whole_bill` with $100 | M10, M11 |
| O6 | (b) October owes $50: at the return's decision no attempt carries C1, and R1 reads as `unrecorded` | M02, M06, M11 |
| O7 | (b) Auto records R2 as an attempt carrying C1 (`autoChanges`) | M02, M08, M11 |
| O8 | (b) R1 then meets one live numbered attempt of another amount, and `other_accepted` returns before the reported-failure stage | M07, M08, M11 |
| O9 | (b) R1 asks (`another_payment_email`, `separate_payment` offered) | M08, M10, M11 |
| O10 | (b) With indexes swapped, R1 is kept | M02, M06, M11 |
| O11 | (b) The same occurs when R2 confirms a stored $50 scheduled payment that learns C1 | M08, M11 (5) |
| O12 | R1's ordinary end is Oct 24 and its correction end Oct 25; with the ordinary end the return alerts | M05, M11 |

### Requirements, with the authority the raise cites
| # | Requirement | Authority cited | Missions for the facts beneath it |
|---|---|---|---|
| Q1 | An alert for a real return must not be dropped beside an open question | plan Acceptance | M04, M06, M10, M11 |
| Q2 | The result must not depend on event index order | row 10z4 | M02, M11 |
| Q3 | A receipt with only a due amount, or none, asks and shows the due amount | C18-3l, C18-3q | M01, M07, M10 |

### Suspected explanation (claims under test)
| # | Claim | Missions |
|---|---|---|
| E1 | The lone-pair count omits receipts that have no paid amount | M01, M03, M07 |
| E2 | The count omits receipts that share the paired receipt's number when the return has none | M03, M08 |
| E3 | The plan's reason, that a receipt of another amount "can only settle a cycle", is incomplete | M09, M08 |

M03 also asks whether any such count is built at this revision. The raise says "the plan's rule over the current code", so it may exist only in the plan. If M03 finds none, E1 and E2 are claims about the plan's text, and M01, M07 and M08 supply the facts for judging them.

### Proposed remedy (claims under test, not given to researchers)
| # | Proposal | Missions for the facts it rests on |
|---|---|---|
| P1 | Any other receipt for the bill makes the pair not lone, unless its usable paid amount differs from the correction's and it shares a number with neither claim | M01 (usable amount, equality), M03, M08, M09 |
| P2 | Correct the "Why so narrow" sentence | M09 |
| P3 | The reported-failure branch needs no change, because the failure's decision was already made | M04, M06, M11 (failure runs) |

### Must stay true
| # | Statement | Missions |
|---|---|---|
| K1 | A $50 receipt beside a $100 pair, with no numbers, stays lone (10z3 (13), 10z4 (14)) | M09, M11 (2, R2 paid $50) |
| K2 | Behavior inside the ordinary end stays as at present (X43/X42) | M05, M11 (D = Oct 24), M12 |
| K3 | The existing mechanism is kept | design judgment; no code question |

### Acceptance cases, one by one
| Case | Missions |
|---|---|
| (a) R2 with an amount due only, every index order, Oct 25: `R6.open.alert` | M11 (2), M04 |
| (a) R2 with no amount, every index order, Oct 25: `R6.open.alert` | M11 (2), M04 |
| (b) R2 $50 numbered C1, every index order, Oct 25: `R6.open.alert` | M11 (4), M04, M08 |
| (b) through a stored $50 scheduled payment | M11 (5), M08 |
| Oct 24 control for each row, pinned as present behavior | M11 (D = Oct 24), M05, M12 |
| 10z3 (13) / 10z4 (14) stays lone | M11 (2), M09 |

### Impact statements
| # | Statement | Missions |
|---|---|---|
| I1 | The user is asked to record a payment known to be returned, and is not told of the return | M10, M11 |
| I2 | (*Inferred*) Answering `record` or `separate_payment` can leave October showing $0 owed | M10 |
| I3 | S6 is unbuilt, and in (a) the claim has no paid amount for B3's check to match | M10, M01 |

### No code question
- "The plan does not rely on B3 for rows 10z4 (1) and (3)": a statement about the plan's text.
- "Uncommon, but the same class of input": a severity judgment. M03 and M09 cover the class itself.
- The `minor-local` verdict class and the High severity: review judgments.

## 2. Widened from the examples to their class
- From two kinds of omitted receipt to every receipt shape and every number and amount relation: M01, M03, M09.
- From two writers of C1 to every writer of an attempt's confirmation number: M08.
- From the return to the failure kind: M04, M06, M11.
- M11 includes combinations the raise does not name (R2 paid $100, R2 numbered C2, R2 dated Oct 12, R1 with and without a number in (a)). The raise gives no date for R2 in either case, and no number state for R1 in (a). Oct 10 for R2 is this writer's choice, with Oct 12 as a variation.

No resource-holder or container-lifecycle mission was written: the raise makes no claim about a shared resource or a store's lifecycle. Reprocessing the same email is in M02.

## 3. Strengths of guarantee the raise leaves open
1. **"An alert dropped beside a question."**
   - Narrow: a return alerts whenever a receipt *in the same email* ends in a question about that same payment.
   - Wider: it alerts whenever any receipt for the bill in that email ends in a question.
   - Widest: it alerts whenever any question is open for the bill, including one from an earlier email.
   
   The raise's cases fit the narrow reading. Its proposed rule is a count over receipts, not a test of whether a question resulted.
2. **"Every index order."** Either the return's result alone must be the same in every order, or every claim's result and the final balance must be. The proposed rows assert only the return's alert, while (b) also describes R1's result changing with order.
3. **The Oct 24 control "pinned as present behavior."** This could mean the behavior is correct inside the ordinary end, or only that this repair leaves it alone. If M11 shows a dropped alert beside a question at Oct 24, the two readings differ.

## 4. Product questions only the human can answer
None arises from the raise itself. Items 1 and 3 above are first for the plan's text and existing rulings to settle. They become product questions only if those are silent.
