# Independent C18 S4 review 2

Dispatched by the coordinator on 2c2174b, src exported as 172a3a4 against base baa5d7c. Reviewer: fresh Claude Opus 5.6, high, the kit's `review` skill, the rendered minimal handoff alone. Judge independence same-model. Transcribed by the coordinator (D-010). The return follows verbatim.

---

# Review: one correction end (`172a3a4` candidate against `2f2250d` base, `/home/claude/rv`)

**Verdict:** no P0 or P1. The change does what it says in the ordinary cases: one open cycle, one receipt and one return. Six P2 findings remain. F1 and F2 bear directly on this change, so settle them before calling the slice complete. F4 and F5 are already pinned by the candidate's own tests as "present behavior" (X42, X43). They are listed so nobody reads the slice as closing them.

**Checks run**
- Typecheck printed no errors. Jest: 35 suites, 1313 tests, all pass.
- I ran F1, F2, F3, F4 and F6 as probe tests on both the candidate and the base engine, in a scratch copy that is now deleted. `/home/claude/rv` is unchanged.
- F5 rests on the candidate's own passing tests and on reading the code.

## Remediation workstreams

6 findings -> 3 recommended fix plans.

| Workstream | Findings | Why this batch | Fix-plan lane | Implementation lane | Wait condition |
|---|---|---|---|---|---|
| A: receipt and reported-failure tie rules | F1, F2, F3, F6 | All sit in `watchedAt`, `reportedFailuresOf`, `resolveReceived` and `actedOn` in `owner.ts`, and share fixtures | Plan now, parallel with B and C | Wave 1 | None |
| B: end with no statement (X42) | F4 | Changes what "window opens" means for corrections; needs a design ruling | Plan now | Wave 2 | After A lands and the X42 rule is decided |
| C: claims the engine does not act on (X43) | F5 | Changes the ordinary-end tie, which affects alerts and receipts | Plan now | Wave 2 | After A lands (same predicates) |

- **Planning:** all three plans can be designed in parallel, one fix plan each.
- **Implementation:** must be sequential, A first. All three touch the same predicates and `reviewCycle18.test.ts`. B and C should not land together, because both change pinned expectations.

## Detailed findings

### Workstream A: receipt and reported-failure tie rules

**[F1][P2][incomplete fix] With an older cycle still open, an unrecorded receipt uses the wrong cycle's end**

- **Impact:** a payment already returned can be recorded as paid. The user does get a failure alert first. The Ask card then lets one tap record the returned payment, and nothing ends it afterwards.
- **Reproduced:** $100 cycles due Sep 15, Oct 15 and Nov 15, all open. Receipt Oct 1, return Oct 16, 20 or 25.
  - Receipt read first and recorded on October: the return gives `R6.failed.reopen`, and October owes $100.
  - Return read first, or both in one email: `R6.open.alert` plus `R9.ask` (`two_cycles`). Once recorded on October, the cycle shows $0 owed and settled.
  - Same result with and without a November statement. A receipt of Oct 10 returned Oct 25 also fails.
- **Classification:** `incomplete fix`. The base gives the same results. The change sets out to use one end for stored payments, same-email receipts and reported failures. The comment at `owner.ts:507-508` says asking must not let a tap record a returned payment.
- **Evidence:**
  - `src/engine/owner.ts:363` takes `assignReceipt(...).occurrence`. When several cycles fit, that is only the oldest one (`owner.ts:586`), so the end is measured to October's window instead of November's.
  - A stored payment uses its real cycle (`owner.ts:687`).
  - I found no test with two open cycles that could both own the receipt. The three-cycle cases I read tie the receipt to a recorded payment.
- **Fix:** when `assignReceipt` returns `cycles`, test the correction against each candidate cycle's end and tie if any allows it. Add this case in all five readings.
- **Confidence:** high

**[F2][P2][worsened pre-existing] One return silently discards every receipt of the same amount**

- **Impact:** two real payments and one return leave both receipts ignored with no question. In one email the return is ignored too, so the user hears nothing at all. The bill shows unpaid by a payment that stood, which invites a double payment.
- **Reproduced:** October owes $200, November statement Oct 12. Receipts Oct 1 (`A1`) and Oct 8 (`A2`), $100 each. One unnumbered $100 return.

| Return dated | Base | Candidate |
|---|---|---|
| Oct 15 | both receipts `R9.kept_as_evidence` | same |
| Oct 23 or 25, separate emails, return first | alert, then both receipts ask | alert, then both receipts kept, no card |
| Oct 23 or 25, one email | alert, both receipts ask | `R6.same_email`, both kept, no alert or card |
| Any of these, both payments stored | `R6.several`, asks which one | same |

- **Classification:** `worsened pre-existing`. The base already did this inside the ordinary end. The longer end now applies it to dates where the base alerted and asked.
- **Evidence:** `owner.ts:509-519` ties each receipt to a failure independently. `owner.ts:733-735` uses `.some(...)`. Neither checks whether another receipt also fits. The stored path does (`owner.ts:721-729`). Spec 03, "An ambiguous failure", says Reconcile asks which one.
- **Fix:** when distinct receipts fit one unnumbered failure, ask or reconcile instead of keeping all of them.
  - Preserve the pinned duplicate-receipt case, "10-second" (two emails of one payment within 5 days).
  - Across separate emails, the engine does not know a reported failure was already used. That may need a state or S6 contract addition.
- **Confidence:** high on behavior, medium on the fix shape.

**[F3][P2][pre-existing] An earlier failure makes a returned retry look recordable**

- **Impact:** failure Oct 7, retry receipt Oct 10, retry returned Oct 20. If the receipt and second return share an email, the return is ignored as `R6.same_email` with no alert for it, and the receipt asks (`receipt_after_return`). One tap leaves October settled at $0 owed for a returned payment. With three separate emails the second return does alert, but the receipt still asks. Without the Oct 7 failure, the receipt is correctly kept as evidence.
- **Classification:** `pre-existing`. Base and candidate give identical output.
- **Evidence:** `failedRelation` (`owner.ts:452-453`) needs every tied failure to be on or after the receipt, and `owner.ts:516` pools them all. `owner.ts:733-735` separately drops the alert.
- **Fix:** let a tied failure dated on or after the receipt decide the relation, even when an older failure also ties. The base test "A: all report dates count" (S-73, `reviewCycle18.test.ts`, about line 1708) covers mixed report dates and appears to pin the present answer. Changing it needs a ruling. At minimum, never pair `R6.same_email` with an Ask for the same receipt.
- **Confidence:** high

**[F6][P2, low end][incomplete fix] A second notice of one return raises another high-priority alert**

- **Impact:** a return of Oct 20 is read first. A later email then carries the Oct 10 receipt and a second return notice dated Oct 25. The second notice gives `R6.open.alert` and a high-priority `payment_failed` on November, although the same email's receipt is kept as evidence. Without the first notice, the same email gives `R6.same_email`. No money changes.
- **Classification:** `incomplete fix`. The base also alerts on Oct 25. The new end is meant to cover this pair but misses it.
- **Evidence:** `actedOn` is documented as accepting a claim that "fits no payment on record" (`owner.ts:87-88`). It tests `unrecorded` (`owner.ts:100`), which is set only at placement (`owner.ts:564`). A receipt tied only to a reported failure returns at `owner.ts:519` without it.
- **Fix:** mark that return `unrecorded` when no stored attempt or entry matched, and add the case.
- **Confidence:** high on behavior; medium that it is unintended.

### Workstream B: end with no statement

**[F4][P2][incomplete fix] With no statement on the next cycle, one payment's return still moves another's window (pinned as X42)**

- **Impact:** the result depends on reading order, and one order leaves a returned payment counted.
- **Reproduced:** October owes $150, paid $100 on Oct 10 and $50 on Nov 1. Returns: $100 on Nov 2, $50 on Nov 3.
  - $100 return first: both payments end, October owes $150.
  - $50 return first: the $100 return only alerts on November, and October still counts $100 and owes $50.
- **Classification:** `incomplete fix`. This is the behavior the `relate.ts` change is described as stopping. The base gives the same result, and the fix covers only cycles with a statement date.
- **Evidence:** `src/engine/relate.ts:139` still takes the ordinary opening from `windowOpens`, which reads the previous cycle's counted payments (`relate.ts:87-94`). Tests `[C18-10w]` at `reviewCycle18.test.ts:3452` and `:3469` pin it. The comment at `relate.ts:133-135` is true only of the provisional part and reads as a wider promise.
- **Fix:** decide X42's rule. Spec 03 itself defines the opening by the previous paid mark, so this is a design choice, not a one-line repair. Until then, narrow the comment.
- **Confidence:** high

### Workstream C: claims the engine does not act on

**[F5][P2][pre-existing] Inside the ordinary end, a claim the engine rejects still cancels its partner in the same email (pinned as X43)**

- **Impact:**
  - A receipt ignored as earlier-sender, unbound or ruled out by account still turns a verified return into a silent `R6.same_email`.
  - An unaccepted, probation or ambiguous return still stops a verified receipt from being recorded. Spec principle 4 says weaker evidence never changes the bill on its own.
- **Classification:** `pre-existing`. The new `acts` test only gates the longer end. Tests label the rest "present behavior".
- **Evidence:** `owner.ts:733-735` and `owner.ts:509-514` pass `acted` only as the choice of end, not as a condition of the tie. Equal confirmation numbers skip it entirely (`owner.ts:327-329`, `owner.ts:510`). Tests at `reviewCycle18.test.ts:4027`, `:4058`, `:4085` and `:4101`.
- **Fix:** require `acted` for the tie itself, keeping the deliberate exception that an acted-on failure holds back any receipt. Update the X43 pins.
- **Confidence:** high for the amount route; medium for the number route (read, not run).

## Checked, no defect found

- **Replay:** `replay.ts` builds the same acted-on test from stored location, copy, set-aside, verdict and selection state. Keeping related events whole is needed, and a test shows a focal-only copy replays to a different rule.
- **`reportedFailures` contract:** consistent with how the engine reads it.

## Open assumptions and residual risk

- I did not open the item records or rulings. If X42, X43 or the S-73 mixed-date answer is ruled acceptable for this slice, F4, F5 and F3 become follow-ups rather than gaps.
- **Contract question for S6 (`types.ts:61-69`):** the text does not say whether a failure leaves the set once the user answers Reconcile and names the payment. As written it stays, and could hold back a later receipt of the same amount.
- **Deliberate trade-off:** with a statement, a later counted payment no longer extends the end. In the changed S-77 test, a Nov 2 return that used to tie now only alerts. That matches spec 03's statement-date opening.
- **Cost:** `actedOn` re-resolves every event for every event. One run of 40 single-claim events took about 100 ms, against 6 ms on the base. This matters only for very large bundled emails.
- No `provenance: indeterminate` findings.
