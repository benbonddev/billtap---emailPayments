# Questions map for the designer: RAISE-C15-1, C15-2, C15-3 (round v14)

Inputs were the three raises and `CONTEXT.md`. No `SOURCE.md`, plan text or row text was supplied, so C10d, rows 10z and 10z4, P2, X42 and the Residual Risks entry are known here only as the raises quote them. Nothing was checked in the repositories. "Verified" in a raise is the reviewer's word and is still a claim. The missions never mention the plan's conditions, because the pinned code may not contain them.

## 1. Sorted source and coverage

### C15-1: alert side

| Part | Content | Missions |
|---|---|---|
| Observed (reviewer's trace) | Route A: receipts Sep 19 and Sep 24, return Oct 25, one email. October ends at 0 owed and the return is not shown. | M14, M08, M09 |
| Observed (reviewer's trace) | Route A, both forms: the Sep 19 receipt is recorded by Auto, or asks and a tap records it. | M14, M09, M10 |
| Observed (reviewer's trace) | Route B: a failure ending September's payment, decided after the return, changes the receipt's cycle. Swapping events 0 and 1 changes the result. | M15, M11, M12, M13 |
| Requirement | A returned payment must not leave the bill shown as paid with nobody told. One email should match separate emails. Authority: to be cited from the specs. | M07 |
| Code claim | Returns are rank 2 and receipts rank 4; the return is decided before receipts. | M01 |
| Code claim | Ordinary and correction ends as tabulated, with a 35-day cap (`relate.ts:114-142`, `owner.ts:362-365, 509-519, 560-569, 733-739`, `decide.ts:167-207`). | M05, M14 |
| Code claim | `R6.same_email` is an Ignore with no card or alert (`rules.ts:91-93`). | M08 |
| Code claim | A receipt tied to nothing goes to placement. The later receipt attaches, or is kept if read first. | M09, M14 |
| Code claim | A reopened September comes first, with cycles [Sep, Oct] (`owner.ts:583-586`). | M12, M15 |
| Comparison | At `baa5d7c`, and in separate emails, the return alerts. | M14 |
| Acceptance | Both routes, every index order; route A in Auto and asking forms. | M14, M15 |
| Class behind route A | Any receipt of the same payment that the return does not reach. | M02, M05, M06, M14 |
| Class behind route B | Any operation in the call that changes a receipt's cycle, bounds or relation after the return is decided, not only a correction ending a payment. | M11, M12, M13 |

### C15-2: identity

| Part | Content | Missions |
|---|---|---|
| Observed (reviewer's trace) | Receipts Oct 1 and Oct 8, both C1, with an unnumbered return Oct 25: the return alerts and October shows 0 owed. In separate emails October owes 10000. | M16 |
| Requirement | An equal confirmation number is enough by itself; within 5 days is a separate alternative (`03-Decisions-and-scheduling.md:28`). | M07 |
| Code claim | The resolver matches numbers with no date limit (`owner.ts:473-485`). | M06 |
| Acceptance | This case, in one email and in separate emails. | M16 |
| Class | Every place that decides "same payment", including chains of three reports. | M06 |

### C15-3: receipt side

| Part | Content | Missions |
|---|---|---|
| Observed (reviewer's trace) | Case A: October owes 20000, return Oct 20 known from an earlier email, receipts Oct 1 and Oct 8 in one later email. Both are kept silently: 20000 owed against a true 10000. The raise says the Oct 1 receipt asked before this repair. | M17 (the before-repair result is whatever the pinned code shows, if it lacks the repair) |
| Observed (reviewer's trace) | Case B: a second receipt the engine would not act on is kept instead of asking. | M18, M03, M09 |
| Requirement | When rules cannot decide, ask. The authority for keeping a receipt silently is to be cited. | M07 |
| Code claim | `actedOn` resolves each receipt alone against a state that includes `reportedFailures`, always marked acted on (`owner.ts:99-100, 342-347`). | M03 |
| Code claim | Neither receipt gets `unrecorded`; neither is acted on. | M03, M17 |
| Code claim | The other receipt is visible when both are in one `decide` call. | M02, M17 |
| Acceptance | Row (9) in both delivery forms. Row (7) with the second receipt's outcome stated. | M17, M18 |
| Class | One failure related to several receipts or payments. | M04, M13 |

**No code question.** These parts judge the plan's text, so they have no mission: whether row (9) says which delivery it pins, whether row (7) should state the receipt's outcome, whether the "cannot see" reason should be corrected, and which severity applies. The code facts under them are covered above.

## 2. Suspected explanations and remedies, as claims under test

| Raise | Explanation claimed | Remedy claimed | What would test it |
|---|---|---|---|
| C15-1 | Conditions (i) and (ii) look only at fitted receipts, and the return is decided before the receipts. | (a) Every receipt reporting the same payment as a fitted one must be fitted. (b) No other correction in the email about this bill ends a payment on record. | M02 for whether (a) can be evaluated at that point; M11 for whether (b) covers every operation that moves a receipt |
| C15-1 | The stated invariant: the later end applies only if every receipt of the email reporting that payment will be kept as evidence. | Use the ordinary end otherwise, on both sides. | M01, M09, M10 |
| C15-2 | Condition (i) requires the 5-day distance even when numbers agree. | Same number, **or** within 5 days with no conflicting numbers; reuse in C15-1 (a). | M06, M07, M16 |
| C15-3 | The fitted set holds only acted-on receipts, so it can be empty or incomplete on the receipt side. | Count the receipt being decided. For a `reportedFailures` failure, also count receipts barred only by that failure. Keep the alert side acted-on only. | M02, M03, M17, M18 |

Points to settle when reading the reports:
- The remedies for C15-1 and C15-3 use different receipt sets on the two sides. Check that a return and a receipt in one email cannot then use different ends for the same pair (M05).
- C15-1 (b) names corrections that end a payment. M11 may find other operations with the same effect, or show that none exists.
- The C15-2 definition may not be transitive. M06 asks what the code does with three reports.

## 3. Strengths of guarantee the raises leave open

1. **"Kept as evidence".** Either kept when the email is decided, or never recorded later by a tap or another email. Route A's asking form depends on the stronger reading (M10).
2. **"Every receipt that reports that payment".** Either acted-on receipts only, or also those the engine would not act on. C15-1 (a) says "any receipt"; C15-3 keeps the alert side acted-on only.
3. **"One email equals separate emails".** Equal to every arrival order, to one named order, or only equal in the amount owed and whether the user is told. If separate orders differ among themselves (M14 to M17), the first reading is impossible.
4. **"Index order does not matter".** Either the same outcome for every claim, or the same final amount and user-visible result.

## 4. Product questions only the human can answer

The architect's triage sees these first. Each matters only if the reports and existing rulings leave it open.

1. **Case A of C15-3: may both receipts be kept without a question when only one payment was returned?**
   - Ask about the receipt that cannot be explained by the return. Cost: one tap.
   - Keep both silently. Cost: the bill shows more owed than is true, and nobody is asked.
   - Recommendation: ask, following principles 5 and 7, if M02 and M17 show both receipts are visible together. If the harm is accepted, list it for the owner.
2. **The same case with the receipts in separate emails: is the existing acceptance (P2, X42, as the raise cites it) still wanted?**
   - Keep the acceptance, or require the second email to ask.
   - Recommendation: leave it as ruled unless M17 shows the second decision can read the first receipt.
3. **When the email's receipts cannot all be explained by the return, which error is preferred: an alert that may be unnecessary, or no alert?**
   - Recommendation: show the alert. The other error can leave a returned payment shown as paid. M07 may show the specs already settle this.

## 5. Coverage check

Every requirement, code claim and acceptance case above has at least one mission, or a recorded `no code question` reason. M01 to M13 cover the classes; M14 to M18 reproduce the raises' cases with variations, without stating the results the raises report.
