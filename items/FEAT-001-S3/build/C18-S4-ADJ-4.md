Transcribed by the coordinator from the adjudicator's own file (/home/claude/adj4/out/ADJ.md), unchanged below this line.

# Adjudication: C18 S4 review 3, findings F1 and F2

| Finding | Verdict | What happens |
|---|---|---|
| F1 | **The design holds** | No code change in this slice. Ticket: X43, ninth form (P1, required before release), widened as section F1.4 says. |
| F2 | **The design holds** | No code change in this slice. Ticket: X42, row "One email that is not a lone pair" (P1, required before release), widened as section F2.4 says. One of the finding's three examples is not a defect. |

Both findings describe the behavior correctly. Neither shows the design to be wrong, for three reasons:
- the results are the same as before this fix;
- the frozen handoff states them and pins them;
- the tickets that hold them block release.

The strongest argument the other way is in "The case against these verdicts". It is a real one, and it belongs in the design of X42 and X43.

**How it was run.** Copies under `/tmp/adj4/`:

| Name here | Source |
|---|---|
| before the fix | `ep-f91/src` |
| `baa5d7c` | `/home/claude/ep-src`, added because the handoff compares with it |
| HEAD~1 | `rv3` HEAD~1 |
| candidate | `rv3` HEAD |
| prototypes | HEAD plus a switch |

- One probe ran on all of them, with known failures supplied as B3 says. Every decision was replayed and none differed.
- The unchanged candidate passes 1104 of 1104 engine tests. `/home/claude/rv3` is unchanged.
- I also ran a sweep of 52,080 single emails on every tree: receipts of Oct 1 to 14, a return or failure of Oct 15 to Nov 14, November's statement of Oct 12, of Oct 20 or none. Its counts describe my grid, not how often such mail occurs.

**Setup unless said.** October owes $100 and is due Oct 15. November is due Nov 15. All amounts are $100.

---

## F1. A return beside a scheduled payment of its date and amount

Receipt Oct 8, return or failure Oct 25, notice Oct 25, November's statement Oct 12.

### 1. Reproduced

| Packaging | Before the fix | HEAD~1 | Candidate |
|---|---|---|---|
| One email, 6 orders, or one interpretation; `returned` or `failed`; with or without a shared ID | **$0, nothing shown** | $100, nothing shown | **$0, nothing shown** |
| Receipt, then return and notice together | $0, nothing shown | $100, alert | $100, alert |
| Return and notice together, then receipt | $0, nothing shown | $100, nothing shown | $100, nothing shown |
| Receipt and return together; notice before or after | $0, alert | $100, nothing shown | $100, nothing shown |
| Three emails, or receipt and notice together: receipt, then notice, then return | $0, alert | no ID: $0 and a question; ID: $0, alert | same as HEAD~1 |
| Three emails, the other five orders; or the return, then receipt and notice together | $0, alert | $100, alert | $100, alert |

`returned` and `failed` give the same result in every cell.

The finding's table is right. Three things it does not show:
- **HEAD~1 is not right either past Oct 25.** With both claims dated Oct 26 or Oct 28, every tree gives $0 with nothing shown.
- **Dated Oct 20 or Oct 22, inside the ordinary end, every tree gives the opposite:** the receipt is kept in silence and $100 is owed.
- **With no November statement stored**, the ordinary end is itself Oct 25. Every tree keeps the receipt and leaves $100 for an Oct 25 return.

### 2. New, worse or unchanged

- **Against the engine before the fix: unchanged.** All 10,416 emails of this shape in the sweep give identical results. `baa5d7c` agrees.
- **Against HEAD~1: changed.** HEAD~1 kept the receipt for claims of Oct 23 to 25.

**The comparison with the engine before the fix governs.**
- The handoff states its promise that way: "The same as before this repair".
- HEAD~1 was never released, and nobody holds a result from it (DF-01, 2026-12-07).
- HEAD~1's result here was itself a defect this repair had made: closing review C22 showed it silently hiding a genuine receipt when a scheduled payment fails. Giving it up is the correction, not a loss.

So "regression" is accurate only against the unreleased form.

### 3. Governing text and severity

- NOTES A18 (2) says a failure, return or cancellation names a scheduled claim of its email by ID, or by the same amount on the same date, "for failed, returned and cancelled alike". The code follows it.
- NOTES A23 (2), "money that never went out cannot come back", does not contradict the no-ID case. It lets a return tie to a payment whose date has come, and Oct 25 has come. It does count against a retry dated **after** the return, which only a shared ID can tie.
- 03:21 and principle 7 say the result is still wrong if the return is of the Oct 8 payment. The email alone does not say which payment came back.
- **Severity P1** as X43 ranks it: a returned payment can count as paid, $100 short, and nothing is shown.

### 4. Ticket

X43's ninth form holds it: a receipt, its return and a retry sharing the ID, or the amount and date; "$0 owed, no alert, no question"; "the same at f91b06b"; P1; "asking is enough". The owner made X43 a condition of release on 2026-12-24 (DC-10). Row 10z4 (21) and Residual Risks state the same result. So the ticket is exact in its form, but it gives no dates. Add:

- **Dates.** The silent $0 starts the day after the receipt's ordinary end and has no last day. Cases: receipt Oct 8, both claims Oct 23, 25, 26 and 28.
- **Kinds and shapes.** `returned` and `failed`, with and without IDs, three events and one interpretation, and with a $40 cancellation beside them.
- **A new form, not filed: the notice is of the receipt's own payment.** Notice Oct 8 with S1, receipt Oct 8, return Oct 25 with S1, in one email: $0 and nothing shown. The same before the fix. In separate emails all six orders give $100 on the candidate. Here the reason for the exception ("it is about that payment", so not the receipt's) does not hold, because the receipt reports that very payment. Acceptance: $100 owed.
- **A return dated before the notice it shares an ID with** (Oct 25 against Oct 28) cannot be about that later transfer (A23 (2)). Acceptance: $100, or a question.
- **The opposite error, P2.** The same email dated Oct 20 to 22, where the autopay really failed: the receipt is kept in silence and $100 is owed against $0. Older than this fix. X42 (h) names it only for separate emails.
- **The question must mention the return.** The return stays silent here, so a plain "Record?" would let one tap record a returned payment without the user ever hearing of it.

### 5. The proposed fixes, prototyped

| Form | Result | Existing tests that fail |
|---|---|---|
| Exception for `returned` only with a shared ID or number | $100, receipt kept, nothing shown, for the no-ID return of Oct 23 to 25 | 1: `21-returned-noid` |
| The same, plus a question for a no-ID `failed` | also asks, $100 until answered | 2: the no-ID rows of (21) |
| A question for every (21) form | asks in all of them | 4: all but the control of (21) |

I confirm the reviewer's 1103 of 1104.

- **Better:** the no-ID return no longer reads as paid between Oct 23 and Oct 25.
- **Worse:** for a `returned` claim that really is about the Oct 25 transfer, a genuine Oct 8 receipt is hidden with nothing shown. That is $100 owed against $0, C22's harm, and this input was right before the fix. It swaps an old silent error for a new one.
- **Aimed at the weaker half.** It leaves the shared-ID forms at $0 in silence, including the retry of Oct 28 and the receipt's own notice, where the evidence that the return is **not** the scheduled payment is strongest.
- **Small reach.** In the sweep, the no-ID return reads as paid in silence 863 times. The fix changes 95. The other 768 lie past the correction end.
- **It changes the handoff.** C10d names `namesScheduled` with no split by kind, and row (21) says "the same with `returned`". A builder may not do this under the present approval. Only the question forms are safe in both readings of the email.

---

## F2. A third claim ends the lone pair, and the receipt is recorded

Receipt Oct 10, return Oct 25, November's statement Oct 20.

### 1. Reproduced

| One email, every order | Before the fix | HEAD~1 | Candidate |
|---|---|---|---|
| No extra claim | $0, alert | $100, nothing shown | $100, nothing shown |
| $40 cancellation | **$0**, two alerts | $100, alert for the $40 only | **$0**, two alerts |
| Second receipt, only an amount due | **$0**, alert, question | $100, return silent, question | **$0**, alert, question |
| Second receipt, no amount | **$0**, alert, question | $100, return silent, question | **$0**, alert, question |
| Receipts Oct 1 and Oct 8, statement Oct 12 | $0, alert, question | $100, nothing shown | $0, alert, question |

- The alert for the return lands on November, as the finding says.
- For the first three extra claims in separate emails, or with the receipt or return in an email of its own, the candidate leaves $100 in every order. Before the fix it was $0 in all of them.
- Dated Oct 23 or Oct 24, inside the ordinary end, each of those three keeps the receipt and leaves $100.

**The two-receipt example is not a defect.** Receipts of Oct 1 and Oct 8 are 7 days apart, so by 03 "Same payment" they are two payments. One came back and one stood, so $0 is the true figure when October owes $100. The user is alerted and asked. S-82 `02@10-25` pins it, with no X42 label. HEAD~1's $100, in silence, was the wrong one. If both receipts carry one number they are one payment and $100 is true: that is row (10), already in X42.

### 2. New, worse or unchanged

- **Against the engine before the fix: unchanged.** Of the 31,248 sweep emails with an extra cancellation or second receipt, none differs. Of the 5,208 with no extra claim, 380 differ, and in each the return now reaches the receipt. The rest of the sweep adds an earlier failure; there the candidate asks where the old engine kept, from earlier slices.
- **Against HEAD~1: changed**, and in the first two rows for the worse.

The comparison with the engine before the fix governs, for the reasons in F1. HEAD~1's form also hid two different payments behind one return in silence, which adjudication 3 ruled wrong.

One fair point for the reviewer: the separate-email results are now right and the one-email results are not, so this repair did make the two packagings differ. Triage 17 says only the owner can **accept** such a difference. Nobody has accepted it. Residual Risks lists it for the owner, and X42 must remove it before release.

### 3. Governing text and severity

- 03:21, NOTES A23 (3) and principle 7 require $100 for the cancellation and due-only forms.
- C10d says outright that an email that is not a lone pair gets the result from before this repair.
- **Severity P1**, as X42 ranks a returned payment counted as paid. The alert is a real mitigation, because the user is told a payment failed, but October still shows paid. The review's P2 is defensible, and the choice changes nothing that follows.

The test label "X42, present behavior" means before this repair, not HEAD~1. That is how the reviewer came to think it was false.

### 4. Ticket

X42 holds the cancellation form exactly: "One email that is not a lone pair", $0 owed, "$100 is true". The owner made X42 a condition of release (DC-8). The second-receipt forms are pinned as X42's in row 10z4 (14), but `CHIPS.md` does not list them. Add to that X42 row:

- a second receipt with only an amount due, or with no amount: $0 today, $100 is true;
- the receipts of Sep 19 and Sep 24 with a return of Oct 25 (row (8)): one payment, so $100 is true, and $0 shows today with an alert. Triage 19 already gives that figure to X42;
- the $50 and $100 pairs of row (14), but work their true figure first. Without a shared number, $0 looks right: the $50 stands and the $100 came back;
- the control: receipts of Oct 1 and Oct 8 without a number, October owing $100, return Oct 25. $0 is right and must stay, so a cure that keeps every receipt fails;
- acceptance: the same figure in one email as in separate ones, and no Auto for a receipt that a return in the same email can reach.

### 5. The proposed fixes, prototyped

The lone pair decides only whether the alert is dropped. The receipt's side acts whenever the return is one the engine acts on.

| Form | $40 or due-only | Receipts Oct 1 and Oct 8, return Oct 25 | Existing tests that fail |
|---|---|---|---|
| **Keep** the receipt | $100, alert | October owing $100: both kept, **$100 against a true $0**. Owing $200: both kept and the two questions lost, $200 against $100 | 36 |
| **Ask** | $100, alert, question | $100 or $200 until answered, alert, two questions | 32 |

- **Keep should be refused.** For a return of Oct 20 it brings back the form adjudication 3 ruled wrong: both receipts kept and nothing shown.
- **Ask is the better one.** It never records a returned payment by itself. Its cost is one tap where Auto was right, and one tap can still record a returned payment.
- **Reach.** With the $40 cancellation, 1,726 sweep emails record the receipt; asking changes 190. The rest lie past the correction end, where even a lone pair records.
- **It changes the handoff.** C10d says "both sides use the ordinary end". Asking changes rows 10z4 (1) to (4), (7), (8), (10), (14), (15) and (18). Keeping also changes 10z3 (13).

---

## The case against these verdicts

**One small rule would turn both findings into questions.** I built and ran it, to be sure I was not dismissing something cheap:

> A receipt is never recorded by Auto when a failure or return in the same email, one the engine acts on and that fits no payment on record, has its amount and reaches it by the correction end. It asks.

- It changed 2,100 of the 52,080 emails. In 1,900 Auto became a question. In the other 200 the examined receipt was already kept, and only October's figure moved, because the second receipt is no longer recorded. It added no recorded payment and dropped no alert.
- Tests: 26 of 1104 fail, all in 10z4: the four (21) rows, and rows (2), (3), (8), (10), (14), (15) and (18).
- C10d rejects asking only as a replacement for **keeping** the receipt. I found no record that asking was weighed against **recording** it. Principle 7 favors it.

**Why I still rule that the design holds.**
1. **Nothing is worse than before the fix.** Adjudication 3 reopened C10d because a result had newly become wrong and silent and no record said so. Here neither is true.
2. **The records already say it.** Triages 19 and 20 ticketed both, X42 and X43 carry them, and the owner blocks release on both tickets.
3. **The rule does not finish either ticket.** It stops at the correction end, so in F1 it leaves 768 of 863 silent cases in each family. It also leaves both forms open to one tap.
4. **It is not free.** It needs a new card wording, a new scenario supplement and another closing review. Several earlier versions of the one-email rule each missed a case (C15, C17, C20 to C22).

If the coordinator or the owner prefers to close these forms now, this is the rule to design, not the two the finding proposes. That would be a choice to widen this repair, not the repair of a wrong design.

I needed no repair rule under question 6, because I rule neither design wrong.

---

## What follows

1. The slice is not blocked by F1 or F2, and no source file changes for them.
2. `CHIPS.md`: widen X43's ninth form and X42's row as F1.4 and F2.4 say. Record the "never Auto" rule there as the first candidate for their design, with the figures above.
3. The list for the owner at S3's close (B2): add the one-email retry form. The Residual Risks entry for non-lone-pair emails says it is listed for the owner. The retry entry does not. In plain words: one email with a payment, its return and its retry can show the bill paid, with nothing said, until X43 is built.
4. Optional, inside the handoff: name X43 in the titles of the four `21-` tests, as the other pinned rows do, so the next reviewer does not read them as intended results. For the same reason, say "before this repair" in the X42 and X43 labels.

## Limits

- Engine only, one monthly bill, one sender, verified mail, email payments. No other cadence, several bills, user entries or real mail.
- The sweep ran each email in one index order. The named cases ran in every order.
- The prototypes show what the stated rules give. They are not proposed code, and their card wording was a stand-in.
- No answer to a question was simulated. "One tap can record it" is read from the cards' actions, not run.
- One email holding a payment, its return and a third claim goes beyond "one payment claim" per email (02:239). X25 still holds that text question. I did not use it to lower either severity.
