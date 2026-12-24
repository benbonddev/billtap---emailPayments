# Adjudication: C18 S4 review 2, findings F1, F2, F3 and F6

| Finding | Verdict | What happens |
|---|---|---|
| F1 | **The design holds** | Ticket: X39, widened. Unchanged by this slice. |
| F2 | **The design is wrong**, narrowly | C10d lacks one condition for a single email. Reopen C10d for that condition only. The forms spread over several emails stay with X42, widened. |
| F3 | **The design holds** | Ticket: X43, new form. One layout did get worse, which the finding missed. It goes into F2's amendment. |
| F6 | **The design holds** | No fix in this slice. Low ticket (P3). |
| F4 | Matches X42 | (a) and pinned row C18-10w. |
| F5 | Matches X43 | Amount route in full. X43 does not name the equal-confirmation-number route: add it. I read that route and did not run it. |

F2 is the only close call; see "The case against this verdict".

**How it was run.** Four copies under `/tmp/adj3/`: `pre` (before C10a), `base` (HEAD~1), `cand` (HEAD) and `fix` (HEAD plus the trial rule below). One probe file ran on all four. Known failures were supplied as B3 says. Each history ran twice: with receipt questions unanswered, and with every receipt question answered "Record" as it arrived. "Which payment" questions were left unanswered. The unchanged candidate passes 1313 of 1313. `/home/claude/rv` was only read.

**Setup unless said.** Monthly bill, October due Oct 15, November due Nov 15, all amounts $100, no confirmation numbers.

---

## F1. An older open cycle: the receipt uses the wrong cycle's end

**1. Reproduced.** September, October and November open. Receipt Oct 1 or Oct 10.
- Receipt read first and recorded on October, return through Oct 25: the return reopens October, $100 owed.
- Return read first, or one email: high alert, then a `two_cycles` question. Recorded on October, October reads $0 and settled. For the Oct 1 receipt this starts at a return of Oct 16; for Oct 10, at Oct 25.
- The same with and without November's statement.

**2. New or worse?** Unchanged. All 260 readings are identical on base and candidate. Against `pre`, only receipt-first changed, and it improved.

**3. Governing text and severity.** 03:21 (arrival order) and principle 7. The handoff keeps this on purpose: C10d says an unstored receipt's cycle "is still the one its date is assigned to", and that a receipt several open cycles could own asks (X39). The result is a returned payment shown as paid, after one tap. By X42's own standard that is P1, not the review's P2. It is not silent: the return raises a high alert first.

**4. Ticket.** X39 holds it: "picking a cycle would record a payment already returned". B3 already requires the answer to be decided with the failures then known. Add to both:
- at the answer, the failure's end is measured on **the cycle the user picked**, not the oldest open one;
- cases: receipt Oct 1, returns Oct 16, 20 and 25; receipt Oct 10, return Oct 25; return first and one email; October owes $100 in each;
- severity P1, before release, with X42 (f), which is the same cause.

**5. Repair.** None needed here. Testing every candidate cycle, as the review proposes, would change C10d's stated rule.

---

## F2. One return discards every receipt of the same amount

**1. Reproduced.** October owes $200, November's statement is Oct 12, receipts Oct 1 and Oct 8. One payment stood, so the true figure is **$100**. Cells show what October owes with receipt questions recorded, then alerts and questions raised.

| Layout, every order | Return | `pre` and base | Candidate |
|---|---|---|---|
| One email (6 orders) | Oct 15 | $200, 0 alerts, 0 questions | same |
| One email | Oct 18, 20, 22 | **$100**, 0 alerts, 1 question | **$200, nothing at all** |
| One email | Oct 23, 24, 25 | $0 settled, 1 alert, 2 questions | **$200, nothing at all** |
| One email | Oct 26 | $0 settled, 1 alert, 2 questions | same |
| Separate, return first (2 orders) | Oct 18 to 22 | $100, 1 alert, 1 question | $200, 1 alert, 0 questions |
| Separate, return first | Oct 23 to 25 | $0 settled, 1 alert, 2 questions | $200, 1 alert, 0 questions |
| Separate, return second or last | Oct 18 to 25 | see note | same as base |
| Return and one receipt together, other receipt in a later email | Oct 18 to 22 | $100, 0 or 1 alert, 1 question | **$200, nothing at all** |
| Same | Oct 23 to 25 | $0 settled, 1 alert, 2 questions | **$200, nothing at all** |
| Both receipts together, read after the return | Oct 18 to 25 | as "separate, return first" | as "separate, return first" |

Note: with the return read last, base and candidate both ask which payment failed, and October reads $0 until that is answered. `pre` tied the return to the Oct 8 payment through Oct 22 ($100), and only alerted from Oct 23 ($0). With the return second, base and candidate leave $100. That is with each question answered as it arrives. If the first receipt's question is still open when the return is read, the candidate also drops the question about the other receipt, as in the return-first rows.

**The sharper case.** October owes **$100**, same receipts, one email, so the true figure is $0. Base records one receipt by Auto and October reads $0. It also alerts for returns of Oct 23 to 25. The candidate records neither, says nothing, and October owes $100.

**Receipts within 5 days** (Oct 3 and 8, Oct 6 and 10, both Oct 10). The output changes in the same layouts, but here the candidate is right. By 03 "Same payment" these are two receipts of one payment, and it was returned, so the whole amount is owed. The base recorded a returned payment.

**2. New or worse?** Worse, for receipts more than 5 days apart, when November has a stored statement. The return must be dated after the **earlier** receipt's ordinary end and no later than Oct 25:
- statement Oct 12, receipts Oct 1 and 8: returns Oct 16 to 25;
- statement Oct 20, receipts Oct 1 and 8, or Oct 3 and 10: returns Oct 21 to 25.

I ran Oct 18, 20, 22, 23, 24 and 25; Oct 16, 17, 19 and 21 follow from the end dates.

The review's table starts at Oct 23 and misses the earlier dates, where the base's figure was right. With no statement stored nothing changes. When the return carries one receipt's number and both receipts are numbered, the one-email result is right and unchanged.

**3. Governing text and severity.**
- 03 "An ambiguous failure": when a claim could belong to more than one payment, ask which one. Principles 5 and 7 say the same.
- C10d gives the harm its conditions exist to prevent: a real receipt stopped or a real alert ended, "with nothing told to the user". This is that harm, made by C10d's own longer end.
- Money errs toward owing, never a false "paid". The user hears nothing and may pay twice. **P2.**

**4. Ticket.** Partly held.
- X42's row "Two equal payments, one return" holds the separate-email form, including $200 in 2 orders. I reproduced it.
- No ticket holds the silent forms. X48 and X43's fifth form need a payment already on record.
- The handoff's Residual Risks place "two equal payments with one return" in X42, but say it stays "as before it". That is not so for the inputs above.

**5. Repair.** One email can be repaired inside the engine. It adds a condition to C10d's definition, so it **changes the handoff**; it is not a builder's fix. The smallest rule:

> Within one email, the later end applies only where the pair is unambiguous. Otherwise the ordinary end applies, as today.
> (i) *Both readers:* a correction that fits, by that end, two acted-on receipts of the email that are not one payment (dated more than 5 days apart, or with different confirmation numbers) uses the ordinary end.
> (ii) *`namesReceived` only:* the later end does not end a return's alert when another failure of that amount in the email is dated up to 5 days before the receipt, because that receipt will ask (F3).

I built this in `/tmp/adj3/fix/src/engine/owner.ts` (about 20 lines, one file). Results:
- typecheck clean, and all 1313 existing tests pass, so no built acceptance row breaks;
- for receipts more than 5 days apart, every one-email reading returns to the base result;
- the 5-day case and C18-10z's one-receipt rows keep the candidate's result.

It reads only claims and the acted-on set, which replay already rebuilds. I did not run replay on the new cases.

Rows to add, with figures derived independently: receipts Oct 1 and 8 with returns Oct 20, 23 and 25, October owing $200 and $100; the 5-day control; F3's row below.

**What the rule does not reach.** It restores the base; it does not reach the true figure. After Oct 22 the base still reads $0 if both receipts are recorded. The forms over several emails also stay worse. When the second receipt arrives, the engine cannot see that the return already explained the first, because a receipt kept as evidence leaves no record. That needs new state, so it belongs to X42. Add to X42's acceptance:
- `{receipt, return}` in one email, then the other receipt: today silent, $200 owed (or $100 where $0 is true);
- the $100 cycle in each layout;
- acceptance is the true figure, and the user is told or asked.

Also correct "as before it" in Residual Risks, and list this for the owner with C10d. Triage 17's reasoning was that only the owner can accept an exception to 03:21 that this repair itself creates.

**The case against this verdict.** One could rule that the design holds. The handoff names the class, X42 blocks release, nobody holds affected data, the money errs safely, and X43's fifth form was ticketed though C10a exposed it. I rule otherwise because this slice newly turns a right or questioned result into a wrong and silent one, no record says so, and a small rule stops it where the engine has all the facts. If the coordinator reads the Residual Risks line as already covering the one-email form, the verdict becomes "holds, with a ticket". The results above do not change.

---

## F3. An earlier failure makes a returned retry look recordable

**1. Reproduced.** Failure Oct 7, receipt Oct 10, statement Oct 20, October owes $100.
- Failure in an earlier email, then receipt and return (Oct 15 to 24) together: the return is `R6.same_email` with no alert, and the receipt asks. Recorded, October reads $0.
- Same, return Oct 25: the return alerts and the receipt asks.
- Three emails, return before receipt: both alert, the receipt asks. Receipt before return: October correctly owes $100.
- No Oct 7 failure: the receipt is kept as evidence.

**2. New or worse?** Unchanged in the finding's own layouts. **Worse in one it did not run:** all three claims in **one email**, return Oct 25, with a statement stored. I saw this with failures of Oct 5 and 7 and statements of Oct 12 and 20.
- Base: both failures alert, and the receipt asks.
- Candidate: the Oct 25 return is silent, and the receipt still asks. One tap leaves October at $0.

**3. Governing text and severity.** 03 "A failure tied to a payment" says a receipt dated after the failure asks. C18-5a pins this very shape: receipt Nov 10, failures Nov 8 and 12, `failed_after`, ask. So the question is the design's stated result, and the review's fix would break that row. Severity: P2 where the return alerts. Where it is silent and the receipt can still be recorded, it is P1 by X43's standard, though it takes a tap and the earlier failure did alert.

**4. Ticket.** None in this form. X43's sixth form covers only an earlier claim the engine would *not* act on. Add a form to X43: "an earlier failure the engine acts on, up to 5 days before the receipt, makes the receipt ask while the receipt still ends the later return's alert". Cases: returns Oct 15, 20 and 24. Acceptance: a return is never `R6.same_email` beside a question about the same receipt.

**5. Repair.** Part (ii) of F2's rule restores the Oct 25 alert in the one-email layout. I ran it: the F3 readings with an earlier failure all equal the base again. The older dates stay with X43.

---

## F6. A second notice of one return alerts again

**1. Reproduced.** Return of Oct 20 read first, then one email with the Oct 10 receipt and a second notice of Oct 25: a second high alert on November, receipt kept, October owes $100. Without the first notice the same email gives `R6.same_email`.

**2. New or worse?** Unchanged for this input on all three engines. It is not a regression.

**3. Governing text and severity.** The handoff decides it: `unrecorded` is "set only by the two placement returns", and this receipt never reaches placement. The code follows that. The result also equals the separate-email reading, where the second notice alerts too. 03's Alert row and MN-03 (a failure claim is never skipped as a duplicate) support alerting. The money is right. The cost is one extra high alert: **P3**.

So the behavior is real, but it is not an incomplete fix.

**4. Ticket.** None in this form. Add a P3 line beside X40: a return kept only as a report leaves no ended payment, so a second notice of it alerts instead of reading `R6.already_ended`.

**5. Repair.** Nothing got worse. Do not mark this receipt `unrecorded`: it contradicts the handoff's definition and would remove an alert on the word of a receipt that was never placed. I did not run that variant.

---

## The S6 contract question (`reportedFailures` after a Reconcile answer)

The gap is real but does not block this slice, since S6 is unbuilt: add to B3 that a failure leaves the set once the user's answer ties it to a payment (that payment's ended record then carries it, which matches `owner.ts`'s own description of the set as failures "no stored attempt records"), and stays after "None of these"; P2, because leaving it in could hold back a later real receipt.

## Limits

- Engine only: email payments, one bill, one monthly cadence, the listed dates. I did not run host-entry forms, other cadences or random sweeps for these findings.
- "Record" is a payment added by the probe, because no answer handler exists.
- Two receipts and a return in one email depends on the parser (X25: 02:239 says one payment claim per email). C18-10z3 (13) already treats that shape as in scope, so I did too.
