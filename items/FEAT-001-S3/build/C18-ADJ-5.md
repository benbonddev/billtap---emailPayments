Transcribed by the coordinator from the adjudicator's own file (/home/claude/adj5/out/ADJ.md), unchanged below this line.

# Adjudication: the four findings of the C18 repair's integrated review

| Finding | Verdict | New or old | What follows |
|---|---|---|---|
| F1, $0.00 statement on a covered cycle | **The design is wrong** | New harm from this repair, and wider than reported | Reopen C10 and C10b (Slice 4) and amend D-014 before the repair clears |
| F2, late receipt confirms the retry | **The design holds** for this repair; the defect is real, P1 | Unchanged | Widen ticket X28 to P1 and fix it inside S3, before cycle 19 closes |
| F3, closing date kept from the first statement | **The design holds**; the defect is real, P2 | Unchanged | New ticket, fixed inside S3 (cycle 19) |
| F4, "details removed" cycle does not move | **The design holds**; real, P3 | Unchanged | Ticket T-X2 (b) already holds it. Nothing to do now |

**How it was run.**
- Copies under `/tmp/adj5/`: "base" is HEAD~1, "candidate" is HEAD, plus prototypes.
- Emails were decided one at a time with `decide` and `applyChanges`, and every decision was replayed. None differed.
- The candidate's engine suite passes 1105 of 1105. The inputs were not changed.
- True figures come from my own ledger, never from the engine: the bill, less payments that stand, less any unseen payment the $0.00 implies.

---

## F1. A $0.00 statement on a cycle that payments cover

Setup unless said: the bill is $100, due 05-01. A is paid 04-28 and B 05-06. The next month's statement of 05-10 shows $0.00 past due. The return is dated 05-20.

### 1. Reproduced, and wider than the review says

"S first" means the statement is read first; "R first" means the return is read first. **Bold** is wrong.

| Case | True | Base, S first / R first | Candidate, both orders |
|---|---|---|---|
| A $100, B $100 (full), A returned | $0 | $0 / $0 | **$100** |
| A $100, B $50 (part), A returned | $50 | $50 / **$0** | **$100** |
| A $100, B $150 (beyond), A returned | $0 | $0 / $0 | **$100** |
| A $100, B $50, B returned | $0 | $0 / $0 | **$50** |
| A $60, B $100, B returned | $40 | $40 / **$0** | **$100** |
| One $150 payment, returned | $100 | $100 / **$0** | **$150** |
| A and B both $100, both returned (6 orders) | $100 | $100 in 4, **$0** in 2 | **$200 in all 6** |
| B dated on the statement's date | $0 | $0 / $0 | **$100** |
| B is the user's entry, A an email payment | $0 | $0 / $0 | **$100** |
| Both the user's entries, $100 and $60, $100 returned 05-12 | $40 | $40 / **$0** | **$100** |
| B recorded late, as email or entry (6 orders) | $0 | $0 in all 6 | **$100 in all 6** |
| A is one transfer recorded twice, by email and by the user (linked, or paired by date); B $100 | $0 | $0 / $0 | **$100** |
| A cancelled instead of returned, S first | $0 | $0 | **$100** |
| B paid after the statement (05-12) | $0 | $0 / $0 | $0 |
| Return dated before the statement (05-09) | $0 | $0 / $0 | $0 |
| Controls: A alone $100; A $60 with B $40 | $100; $60 | right / **$0** | right |

On the statement's own cycle (A 04-20, B 04-24, its own $0.00 statement 04-28, A returned 05-03):

| Case | True | Base, S first / R first | Candidate, both orders |
|---|---|---|---|
| B $100 or $150 | $0 | **$100** / $0 | **$100** |
| B $50 | $50 | **$100** / **$0** | **$100** |
| Both returned | $100 | **$200**, or **$0** when both returns are read first | **$200** |

### 2. New, worse or unchanged

- **Earlier cycle: new.** Every row above where base is right and the candidate is wrong.
- **Own cycle: partly new.** Statement first is unchanged. Return first got worse where B covers the bill.
- **The repair still did good.** Base ends in a false "paid" in many orders, and the candidate never does. Taking C10b out is not an option.

Random histories, 1 to 3 payments and 1 or 2 returns, every order, with the bill's amount known:

| | Runs | Base wrong (false "paid") | Candidate wrong (false "paid") | Right on base, wrong now | Wrong on base, right now |
|---|---|---|---|---|---|
| Earlier cycle | 4826 | 1738 (821) | 1358 (0) | 958 | 1338 |
| Own cycle | 4826 | 2078 (986) | 1720 (0) | 169 | 527 |

These counts describe my grid, which favors several payments. They do not say how often it happens. The candidate's errors all show too much owed.

### 3. Governing text, true figure and severity

**Two texts pull apart.**
- 03:161 and 07:378, read literally, add the whole returned amount back to the balance. D-014 repeats this.
- 03:48 and the Correct row (03:68) say that when other payments still cover the cycle, the bill stays paid. 05 MN-04 says a late failure notice "never" reopens it.

**MN-04 and the Correct row govern**, for three reasons:
1. **They address this exact case.** 03:161 states how a balance moves and says nothing of a second payment that covers the bill.
2. **03:161 is about a past-due amount, and 07:378 about a balance "a past-due statement set".** D-012 itself records that the specs describe it that way. Writing $0.00 onto a cycle already paid is this repair's own extension. No spec asks for it: 03:149 speaks only of an earlier *open* cycle. An extension yields to a "never" rule.
3. **The two agree once $0.00 is read for what it is.** A past-due figure cannot go below zero. With $200 paid on a $100 bill the biller's balance is minus $100, printed as $0.00. Add the returned $100 and nothing is owed. The text is not wrong; the repair feeds it a figure that has been cut off at zero.

**Severity: P1.**
- **Money:** a paid bill shows its full amount owed, up to twice the bill after two returns. The user may pay again.
- **Silence:** with the return read first, the *statement* opens a settled cycle with no card and no effect. The user was told minutes earlier that the bill is still paid. With the statement first there is a high-priority "reopened" alert, which is false.
- **The case for P2:** it errs toward owing, and this repair has ranked such errors P2. I hold P1 because it is a regression, it breaks a "must never happen" row, and one order is silent. P2 would also block S3's gate, so the choice changes nothing.

### 4. Ticket or residual

None holds it. "Three forms are worse than before this repair" has another cause (the correction's end) and other inputs. X40 is the opposite error. X14 is about the "owed" label.

### 5. Candidate rules

| Rule | Where | Earlier cycle wrong, of 4826 | Own cycle wrong, of 4826 | Depends on order | Tests that fail |
|---|---|---|---|---|---|
| Candidate as built | | 1358 | 1720 | no | |
| **R0.** Keep the $0.00 only if the cycle stays settled | `decide.ts` | 1061 | 1720 | **yes** | none |
| **R1.** Write no $0.00 on an earlier cycle whose known payments exceed its amount | `decide.ts` | 623 | 1720 | **yes** | none |
| **R2.** Count the known excess against the add-back | `combine.ts` | **0** | **0** | no | none |

**R2, the smallest rule that works.** When the balance figure is $0.00, take the payments standing on its date (including those that failed later). What they paid beyond the cycle's own amount is a credit. Remaining = max(0, 0 − credit + add-back − payments after). A positive figure is untouched.

- About 14 lines in the balance arm of `combineFacts`. Every fact it needs is already there, so no record or change kind is added.
- All 1432 tests, both type checks and `npm run check` pass. S-14, S-25, S-75 and S-76 stand as written.
- **R0 fails** because it repairs only the silent order. The later return still reopens the bill.
- **R1 fails** in two ways. A payment recorded after the statement was read finds the $0.00 already stored: $100 owed against $0, in 3 of 6 orders. It also cannot repair the own cycle.

**What I tried to break R2 with.** It holds for all cases above, for the linked and paired transfer with and without B, for a $60 payment with an unseen payer ($60 owed, right), and for the card target. It does not hold, or needs a choice, here:
- **BillTap's amount is below the real bill.** Recorded $80, real $100, A $100 and B $80, A returned: R2 says $0 and $20 is true. Base says $0 too; the candidate says $100. With wrong amounts in the sweep, R2 gives 4 false "paid" of 4774 on earlier cycles and 6 on own cycles. The candidate gives none, base 823 and 989.
- **One transfer recorded twice, 8 days apart.** R2 and base say covered, with a medium notice. The candidate happens to be right at $100. MN-04 counts them as two payments.
- **The own $0.00 statement overwrites the cycle's earlier amount.** R2 falls back to BillTap's. BillTap $90, earlier statement $100, one $100 payment returned: $90 against $100. The bill is still open. Taking the largest payment as the amount cures this row but leaves 1098 own-cycle results too high and brings order dependence back.
- **Not tested:** the excess credited onto the next month's statement. Then the account may owe the money on the next cycle, and one cycle's figure cannot show it.

**Is it inside the handoff's words? No, and none of the three rules is.**
- The handoff says "The combined view's arithmetic ... [is] unchanged" (Overview, and Verified Safe). R2 changes it.
- C10b lists its admission conditions in full. R0 and R1 add one.
- D-014 says such a payment "is owed whichever order".

So a builder may not do this under the present approval.

**What to reopen:** C10 and C10b, the two "arithmetic unchanged" statements, and D-014 (add: only to the extent the payments known on that date did not exceed the cycle's amount). List R2 for the owner with D-014 (B2), as a stated reading of 07 step 5. Slices 1 to 3, C9, C10a, C10d and C10e are not touched.

**Rows to add, worked independently, each in every order:** the tables in section 1, on both cycles, with email payments, the user's entries and a linked pair; a payment recorded after the statement; two returns; a cancellation; the wrong-amount row, with its result stated.

---

## F2. A late receipt confirms the scheduled retry

A $100 is paid 05-02 and returned 05-03. A $100 retry is scheduled for 05-04.

### 1. Reproduced

| Receipt, no number unless said | Both commits |
|---|---|
| Dated 05-02, 05-03, 05-04, 05-05 or 05-07 | **`R9.same_payment`, $0, settled, silent** |
| Only the receipt, or only A, carries a number | **same** |
| The return known only as a report | **same** |
| A is the user's own entry, marked failed | **same** |
| The retry is already assumed paid | **same** |
| Both carry A's number | kept as evidence, $100 |
| No retry scheduled, dated 05-02 | kept as evidence, $100 |

Reading order, starting from nothing stored: return, notice, receipt; and notice, return, receipt. Both end at **$0**. Notice, receipt, return asks which payment failed and shows $0 until answered, or gives $100 when the two share a number. The other three orders leave $100.

**Worse than the review says:** those two orders give $0 **even when the receipt and the return share a number**, if the return was read before any payment was stored. The number names the returned payment, and the bare amount tie still wins.

### 2. New, worse or unchanged

Unchanged. Both commits agree on every input.

### 3. Governing text and severity

- 03:29: ask when it could belong to more than one payment.
- 03:157: a receipt tied to a failed payment is evidence if dated on or before the failure, and asks if dated after. Neither happens.
- True figure: $100, unless the retry has really gone through.
- **P1.** A returned payment counts as paid and the hold ends. The only event is a silent "confirmed".

NOTES A23 (1), "the live one wins", is about a shared identifier. It does not cover a bare amount.

### 4. Ticket

Partly. **X28** holds a reported failure that ranks below a live tie, including one the number names. It does not hold a *stored* failed payment or the user's failed entry. It was filed as a ticket because the receipt "is not a false 'paid'" and "does not authorize another payment". **That premise is wrong when the live payment is only scheduled**, because the receipt turns it into a paid one. X41 and X43's ninth form are neighbors, not this.

### 5. Why the design holds, and where the fix goes

The handoff decides this pair in words: "A live tie and a failed tie: the live payment ... as today", and the same for a reported failure (X28). The code follows it and nothing got worse.

The case the other way is fair: R3 says a receipt that could belong to several payments asks. But the repair's R3 findings (F2, F3) concerned several failures and undone payments, and the design named this pair and kept it as it was.

**Where:** in S3, not in this repair, and not left for after S3.
- One `decide` call has every fact it needs, so it does not wait for X42's recheck.
- D-008's gate cannot pass with it open, and only the owner can put a reachable P1 aside.
- Fold it as a known finding before cycle 19's blind reviewer runs.

| Rule, for a live match that is only scheduled or assumed | Result | Tests that fail |
|---|---|---|
| **Ask** whenever a failed payment also fits | asks for 05-02 to 05-07 | none of 1432 |
| Keep as evidence if dated on or before the failure, else ask | silent $100 for 05-02 and 05-03; asks after | none of 1432 |

I prefer the first: the second hides a genuine receipt when the scheduled payment is not a retry. Its design must settle:
- **Cost:** a real retry receipt within 5 days of A now asks instead of closing the bill. So does a genuine receipt after the user cancelled one autopay and scheduled another.
- **The user's failed entry** is not reached by either prototype.
- **A shared number** with a reported return should outrank an amount tie.
- **The question must mention the return.**

---

## F3. A statement-closed cycle keeps its first closing date

### 1. Reproduced

A $100 cycle with a $60 payment. $0.00 past due on 05-10 and again on 06-10.

| Return | True | Both commits |
|---|---|---|
| 05-20, read last, statements in date order | $0 | **$60**, high alert |
| 05-20, the other five orders | $0 | $0 |
| The user's $60 entry, returned 05-12, same one order | $0 | **$60**, high alert |
| 06-15, any order | $60 | candidate $60; base **$0** in three orders |
| Control: $100 paid, returned 05-20 | $0 | candidate $0; base **$100** in two orders |

### 2 and 3. Origin, text and severity

- **Unchanged** for the finding's input. The repair improved its neighbors.
- 03:161: a newer statement replaces the assertion, and a return dated on or before it is already in the balance. NOTES A30 (1) reads a closure as a $0.00 balance of its date. So $0 is true.
- **P2:** too much owed, with an alert, in one order (the late-delivered return).

### 4. Ticket

None. RAISE-X32 observed that closed states "do not refresh their cutoff", but no ticket records the result.

### 5. Why the design holds, and where the fix goes

C10b says already statement-closed cycles "keep their existing treatment", and S-76 pins "existing closure/date stand". The code does that.

**New ticket, in S3 (cycle 19).** It is above P3, so S3 cannot close with it open. F1 reopens the same loop, so the coordinator may take both together. The repair does not need it to clear.

Prototype: test the newer $0.00 as for an open cycle, then move the closing date. It corrects every order above. It fails 4 S-76 tests (two "statement-closed", two "nothing due"), so S-76 needs a reviewed supplement.

**It is not ready.** Cycle closed 05-10 with no payment known, a $40 payment dated 05-20, $0.00 again 06-10, the $40 returned 06-15: $0 is true and right today, and the prototype says $40 owed. The ticket must carry that row.

---

## F4. A cycle whose only email state is "details removed" does not move

- **Reproduced on both commits.** With a successor listed, `closedRedacted` alone and `openRedacted` alone give no move; an expected amount does. A lone `closedAsOf` does the same. Unchanged. There is no amount or reading order to vary.
- **Text:** DD-09 moves a replaced key's open email state, so the finding is right.
- **P3, exposure: none today.** Nothing in `src` outside the tests sets either field; the first writer is FEAT-002's data controls. If reached, a paid cycle would read as owing.
- **Ticket T-X2 (b) holds it in this exact form:** "today a cycle holding only redaction fields or `closedAsOf` is never moved", with the gate and the moved list to become one list. It is due no later than FEAT-002's data controls.
- **Do not fix it alone.** Adding the two fields to the gate passes all 1432 tests, but the move still writes `closedRedacted: false` over a successor's `true` (the rest of T-X2 (b)). With no successor it also newly marks the cycle displaced. The comment "every field a move carries" is wrong today; correct it with T-X2.

---

## Minor observations

1. **Whole state in each decision:** intended (C11, C18-11g). Real for erasure: a decision for one bill can hold another's payments, which 03's bill-deletion rule and "Delete email data" must reach. Record it as an S6 obligation.
2. **Undo on a cycle with a retained $0.00 leaves it settled:** confirmed ($0; base $100), and new. The biller's verified $0.00 still stands, and undoing before the statement gives the same $0 on both commits, so the orders now agree. No defect in the figure. List it for the owner with C10b, and settle the wording with T-X10.
3. **Every qualifying statement rewrites the $0.00 on earlier paid cycles:** by design (a newer date replaces the older; an equal one changes nothing). The cost is one revision per cycle and staler cards. An S6 note.
4. **`two_cycles` options sorted by key:** C18-7f asks for sorted keys. Only the display order is at stake. FEAT-002 can sort by due date. P3 at most.
5. **`_index` unused in `decideUnit`:** true and harmless. Remove it when the file is next edited.

---

## Uncertainty

- **F1 rests on reading $0.00 as a floor.** If the owner prefers that any return after a $0.00 statement reopens the bill, the candidate is right as built and MN-04 needs an exception. No text I read says that.
- **R2 trusts BillTap's amount for the cycle.** Where that is an estimate below the real bill, it can read paid, as base did.
- R2 is a prototype, not a reviewed design. The F2 and F3 prototypes ran on the suite and the cases above only, with no sweep.
- Runs used one monthly fixed bill and one binding. S6 is not built, so what the user sees is inferred from the effects and cards.
