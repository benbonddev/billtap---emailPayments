# C25-1

### 1. High / blocking. A scheduled payment cancelled on the return's date switches off the later end for the payment that was really returned
- **Area:** Slice 4, C10d, stored-payment reader (`resolveCorrection`), the "on record" condition; row C18-10z4 (22).
- **verdict-class:** minor-local

**The clause.** Went-out payments and the user's entries fall back to the ordinary end when a never-went-out payment fits the claim "by amount, with no conflicting number" and "was ended on that date (`endedOn`)". The stated reason is that this "is a repeat notice, which carries the date of the failure it repeats".

**Verified in the source (`/home/claude/ep-cur` at f982b89):**
- A cancellation also sets `endedOn` to its own effective date. It leaves `lifecycle: 'cancelled'` and `source: 'scheduled'` (`decide.ts:402-405`, `state.ts` `set_attempt_status`).
- `neverOut` covers ended payments of both lifecycles, `failed` and `cancelled` (`owner.ts:684`). So the clause as written also covers a cancelled autopay, which is not a failure that a later notice could repeat.
- The reader has its own date bound for never-went-out payments. For `returned`, the payment must be dated on or before the claim (`owner.ts:689-690`). The clause tests only amount, number and `endedOn`, so a payment this claim cannot tie to can still shorten the end for the others.
- 02 gives "autopay cancelled" and "autopay turned off" as cancellation phrases. With no payment date shown, the claim takes the email's sent date. 02's examples also class "Your payment of $89.99 was returned…" as **Failed**, so the `failed` form below is the usual one.

**Failing case (traced by reading, not run):**
- October owes $100 and is settled by a stored $100 of Oct 8.
- November's statement of Oct 12 is stored, so the ordinary end is Oct 22 and the correction end is Oct 25.
- A $100 autopay for Nov 15 is on record.
- On Oct 25 the biller sends two emails: the autopay is cancelled, and the Oct 8 payment was returned. Neither carries an ID.

| Order and claim kind | Result under the plan's text |
|---|---|
| `returned` read first | Ends the Oct 8 payment, $100 owed. This is 10z4 (22)'s own last case. |
| Cancellation first, then `returned` | The clause applies, so Oct 8 is out of reach. The Nov 15 payment is out of reach too, by its date bound. Link `none`: an alert that names no payment. **October stays at $0.** |
| `failed` read first | `R6.several`, the user is asked (22). |
| Cancellation first, then `failed` | The only match left is the cancelled autopay, so `R6.already_ended`, which is ignored. **October stays at $0, with no alert and no question.** |

**Impact:**
- This is a false "paid" decided by reading order, which is what P-9, R1 and R2 exist to remove. It also breaks 03:158, which asks when a failure could belong to more than one payment.
- Moving the cancellation one day earlier turns the silent case back into a question.
- By my trace, the engine as built at f982b89 does not have this fault. It ends the Oct 8 payment for `returned` and asks for `failed`. The new clause would introduce it.
- Residual Risks does not list it. The "return and a retry" entry covers a different case.

**Smallest amendment (proposed):**
- Limit the second branch to a scheduled payment whose lifecycle is `failed`.
- Require that payment to pass the reader's existing never-went-out date bounds for this claim.
- Every repeat-notice result in row (22) stays, because `failed` and `returned` claims both record `failed` (`decide.ts:403`).
- A cancelled autopay then shares the one pool, like any other scheduled payment. `returned` of Oct 25 ends the Oct 8 payment, and `failed` of Oct 25 asks.

**Proof to add to 10z4 (22):**
- A $100 autopay of Nov 15 cancelled on Oct 25, then a `returned` and a `failed` claim of Oct 25.
- Both delivery orders, with the Oct 8 payment as an email payment and as the user's entry.
- Expected for `returned`: 10000 owed in both orders.
- Expected for `failed`: `R6.several`, never `R6.already_ended`.
- A control with a Nov 15 autopay that *failed* on Oct 25, then a `returned` claim of Oct 25. It must not block the Oct 8 payment, which tests the date-bound half.
- No row in the plan has a cancelled scheduled payment on record beside a went-out one, so the planned tests would pass with this fault present.
