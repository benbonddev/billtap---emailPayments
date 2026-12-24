# C13-1

### 1. High / blocking: `other_accepted` and `user_payment_differs` do not mean "about no payment on record"
- **Area:** Slice 4, C10d, the *Acted on* definition (handoff line 853); proof C18-10z3.
- **verdict-class:** minor-local

**Problem (verified in the plan and at baa5d7c).**
- C10d counts a receipt as acted on when its relation is `new`, `user_payment_differs` or `other_accepted`. The stated reason is that "its cycle holding a different payment does not disqualify it".
- That reason fits only the placement step, `heldPayment` (`owner.ts:349-361`, called at `:533`).
- The resolver returns the same two relations when the receipt **is tied to** a recorded payment:
  - a sole match whose receipt date falls in a later open cycle: attempts `:464`, user entries `:518`
  - several matches, or an undone one: `:447`, `:449-450`, `:469`, `:506`
  - a confirmation number naming a live payment of another amount: `:445`
  - `confirmChecks`, for a scheduled or assumed payment on record: `:378-379`
- An implementer following the list admits all of these. The plan itself says "a late copy of a recorded payment's receipt must not end a return's alert".

**Failing case (traced through source, not run).** Monthly bill, all amounts $100:
- September (due Sep15) is settled by a stored payment of Sep19. October (due Oct15) is open. November's statement of Oct12 is stored.
- One verified email from the current sender holds a receipt dated Sep24 and a payment-dated return of Oct25, with no numbers.

| Step | Result |
|---|---|
| Return read alone | The Sep19 payment's end is Oct3 on September, so `link: 'none'`. The return is acted on. |
| Receipt read alone | It is within 5 days of the Sep19 payment. `laterCycle` (`:244-251`) finds October open from Sep24, so the relation is `other_accepted`. The receipt is acted on. |
| End for the Sep24 mark on October | Ordinary Oct12; correction Oct25. |
| Today | `namesReceived` is false, so the return is `R6.open.alert`. |
| Under C10d | `namesReceived` is true, so the return is `R6.same_email` and ignored. |

- **If the stored payment is an email attempt:** the receipt still asks, but the return's alert is gone.
- **If it is the user's entry:** the reported-failure stage runs before the entries stage (`:474-485` before `:493`), so the receipt becomes `R9.kept_as_evidence`. Both claims are ignored and **the user is told nothing**.
- Either way the payment stays counted.

**Impact.**
- This is the worst form of X43, which the plan rates P1. It is newly reachable for returns between the ordinary end and the correction end.
- It makes line 100 false ("C10d does not widen any form").
- C18-10z3 does not catch it. Row (8) puts the Sep19 payment on October, where the relation is `same_payment`. Row (7) has the return tying to the stored payment.

**Smallest amendment (proposed).**
- Define the receipt side by route, not by relation name. It is acted on only if it reached placement (T5), whether `new` or held against a different payment by `heldPayment`. Any tie to a recorded attempt or entry, live, scheduled, ended or undone, disqualifies it.
- The relation value cannot carry this, and neither can `attemptIds`/`paymentId`, because `heldPayment` fills those too. The resolution needs an explicit in-memory marker, or an equivalent check.
- Add C18-10z3 rows for:
  - the case above, as an email attempt and as a user entry
  - one several-match or undone-payment tie
  - one `confirmChecks` tie
- Expected in the main case: the return is `R6.open.alert`, as when read alone, and the Sep19 payment is unchanged. The attempt form's receipt still asks. The entry form's receipt may stay as evidence, because the correction is acted on.
