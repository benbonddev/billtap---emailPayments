# C17-1

### 1. High (blocking) · area: Slice 4, C10d lone-pair count and row 10z4 · verdict-class: `minor-local`

**The count leaves out two kinds of receipt that can defeat a "lone" pair.**

**What the plan says (handoff C10d).**
- A pair is lone when the email gives the bill one correction and one receipt "of that correction's amount or of its confirmation number".
- "A receipt of another amount, with another number or none, does not count."
- The justification is that such a receipt "can only settle a cycle", and that the paired receipt "is then kept as evidence".

Both counterexamples below use this setup:
- October is due Oct 15, and November's statement of Oct 20 is stored.
- One email from the current sender holds everything. All claims are verified and acted on.
- It includes a $100 return dated Oct 25 (payment date, no number) and R1, a $100 receipt of Oct 10.
- R1's ordinary end is Oct 24 and its correction end is Oct 25.

**(a) The other receipt has no paid amount.** October owes $100. R2 is a second receipt of the same payment that carries only an amount due ($100), or no amount at all.
- *Verified:* this is a supported input. C18-3l and C18-3q require such a receipt to ask and to show the due amount.
- *Verified:* R2 has no `paid` amount, so it is not a receipt "of that correction's amount" and the pair counts as lone.
- *Verified by trace of the plan's rule over the current code:*
  1. The return is decided first. `namesReceived` ties it to R1 by the correction end, so it is `R6.same_email`: Ignore, with no alert.
  2. R1 is kept as evidence.
  3. R2 cannot use the amount routes (`owner.ts:490`, `:511`). It reaches placement as `new` (`:560-569`), with `match: no_basis`.
  4. `R9.ask` then shows a card offering `record` and `whole_bill` with $100 on it (`decide.ts`, `askCard`, `no_basis`; `displayAmount`, `relate.ts:233`).
- **Result:** the user is asked to record a payment BillTap knows was returned, and is never told about the return. With the ordinary end, as before this repair, the return alerts.

**(b) The other receipt shares R1's own number.** October owes $50. R2 is $50 numbered C1, at a lower event index than R1. R1 is $100, also numbered C1.
- *Verified:* the return carries no number, so R2 has neither its amount nor its number and is not counted.
- *Verified by trace:*
  1. When the return is decided, no attempt carries C1. R1 therefore reads as `unrecorded`, both claims are acted on, and the return is `R6.same_email`.
  2. R2 is recorded by Auto as an attempt carrying C1 (`autoChanges`).
  3. R1 now meets one live numbered attempt with another amount. `owner.ts:473-478` returns `other_accepted` before the reported-failure stage is reached.
  4. R1 therefore asks (`another_payment_email`, with `separate_payment` offered) instead of being kept.
- With the event indexes swapped, R1 is kept. The result depends on index order, which row 10z4 forbids.
- The same happens if R2 confirms a stored $50 scheduled payment and that payment learns the number C1 (`attach_evidence.confirmationNumber`).

**Impact.**
- *Verified:* a real return's alert is dropped beside an open question. The plan's own Acceptance names this as a wrong repair ("an alert dropped beside a question").
- *Inferred:* answering `record` or `separate_payment` can leave October showing $0 owed. B3 asks S6 to check that answer against known failures, but S6 is unbuilt. In (a) the claim has no paid amount for that check to match. The plan does not rely on B3 for the equivalent rows 10z4 (1) and (3); there it requires the alert.
- Two receipts and a return in one email is uncommon, but it is the same class of input the lone-pair rule and row 10z4 already cover.

**Smallest amendment (proposed).** Keep the mechanism and change only which other receipts count. Beside the pair, any other receipt event for the bill makes the pair not lone, unless both hold:
- it states a usable paid amount different from the correction's; and
- it shares a confirmation number with neither the correction nor the paired receipt.

Row 10z3 (13) / 10z4 (14), the $50 receipt beside a $100 pair with no numbers, stays lone.

- Correct the "Why so narrow" sentence that says a receipt of another amount "can only settle a cycle".
- Add two rows to 10z4, in every index order: (a) with an amount due only and with no amount, and (b) as above. Each expects `R6.open.alert` for the Oct 25 return.
- Add an Oct 24 control to each row, pinned as present behavior inside the ordinary end (X43/X42).
- The reported-failure branch needs no change for this. That failure's own decision was already made, so no alert is lost.
