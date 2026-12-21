# S-76 supplement — independent expected results

Hand calculation for the synthetic supplement at the dispatched baseline `540ae65`. All amounts are USD cents. Each row starts again from its supplied snapshot. These are behavior expectations, with no implementation or availability claim.

## Earlier K, explicit statement date Oct20

K is due Oct15 and L is the statement's own occurrence. The qualified past-due zero refers to K. An unflagged h100 counts 10000 once. On the dated zero test there is no ended transfer, and h100, when present, was paid Oct10. Thus the trial remaining is `max(0, 0 + 0 − 0) = 0`. This calculation tests a closure only for an otherwise eligible open cycle. There is no initial hold to release in these examples.

| Input | Expected action on K | Reason or resulting figure |
| --- | --- | --- |
| E-paid | Retain balanceAsOf 0@Oct20 only. No closure, hold end or question. | The host settled-intent payment already settles K, despite its 10000 being smaller than 15000. It qualifies for evidence only. Remaining 0, settled, counted 10000. |
| E-open | Close as settled_per_statement dated Oct20 under the old-open rule. | Before the statement, 15000 − 10000 = 5000. Trial remaining 0 permits closure. The existing transfer still counts 10000. |
| E-open-redacted | Apply the old-open rule and close as settled_per_statement dated Oct20. | h100 is flagged, counts 0 and leaves K combined-open despite the host's settled mark. Trial remaining 0 is enough for closure under D-014. The flag bars evidence-only admission. A closure is distinct from the combined settled predicate, which requires no flagged payment. |
| E-canceled | Preserve canceled state. No new K evidence, closure or question. | An open-looking host remainder of 5000 does not undo cancellation. |
| E-skipped | Keep the existing skip and its decision. No K action. | The skip already disposes of K. |
| E-closed-redacted | Keep closedRedacted. No K action. | The earlier cycle is already closed. |
| E-statement-closed | Keep settled_per_statement, its original decision and Oct18 close date/basis. | No replacement with Oct20 evidence. |
| E-nothing-due-closed | Keep nothing_due, its original decision and Oct18 close date/basis. | No replacement with a different reason or date. |
| E-no-counted | No K action. | Already zero and settled, no flag, no counted transfer. Neither path admits it. |
| E-card-open | Ask earlier_open about K, no assertion or closure. | The card target is statement_balance. The existing partial payment leaves 5000. |
| E-card-open-redacted | Ask earlier_open about K, no assertion or closure. | Flagged h100 counts 0. Combined-open K qualifies for the existing card question while the paid-only route excludes it. |
| E-card-paid | No K action, including no earlier_open question. | K was payment-settled. The card target excludes the new evidence route. |

A statement creates no transfer, reverses none and supplies no user answer to an earlier_open question. No payment is added to spending. Flagged h100 remains worth zero to spending while flagged. A trial zero is not itself authority to create another closure or silently confirm a flagged transfer.

## Earlier K, all nine date/state pairs

The column dates are the admitted statement as-of dates. A sent date explicitly admitted as the effective date supplies Oct20. An envelope timestamp on a due-only claim supplies no as-of date.

| K input | T-statement (Oct20) | T-sent (Oct20) | T-due-only (unreadable) |
| --- | --- | --- | --- |
| E-paid | Evidence only, 0@Oct20. | Evidence only, 0@Oct20. | No evidence, closure or question. K remains paid/settled with 10000 counted. |
| E-open | Old-open trial 0, close settled_per_statement @Oct20. | Same trial 0 and closure @Oct20. | Ask earlier_open, reason earlier_open_date_unknown. No dated assertion, closure or hold end. Remaining 5000. |
| E-open-redacted | Flagged transfer counts 0, old-open trial 0, close settled_per_statement @Oct20. | Same trial 0 and closure @Oct20. | Combined-open. Ask earlier_open, reason earlier_open_date_unknown. No assertion, closure or hold end. The flagged transfer counts 0. |

| Additional control | Expected effect on K |
| --- | --- |
| T-sent-newer-basis | With 3000@Oct21 and counted h100 on Oct22, starting remaining is max(0,3000−10000)=0. Oct23 is newer. Replace with 0@Oct23, remaining 0, counted 10000, no closure or question. |
| T-sent-older-basis | The admitted Oct20 date precedes Oct21 despite Oct23 observation. Keep 3000@Oct21. Remaining max(0,3000−10000)=0. No closure or question. |
| T-due-existing-basis | Keep 3000@Oct19. The Oct10 payment is already included in that balance. Remaining 3000. Under A27's per-cycle check the unreadable claim does not qualify even to ask the old-open zero question on this existing dated basis. No closure. |
| T-sent-card-open | Readable Oct20, old-open card asks earlier_open. Remaining 5000. No assertion, closure or hold end. |
| T-due-card-open | Ask earlier_open, reason earlier_open_date_unknown. Remaining 5000. No assertion, closure, hold end or second card question. |

## Own occurrence L in both earlier-cycle sections

L is uniquely identified by period and the supplied certainty and agreement persist across the date controls. On a fixed bill the qualified own due is 8000, and on the three E-card rows and the two card controls the target statement balance is 8000 and the minimum due is 2000. Neither own target is zero. With no L payments the expected amount is 8000, remaining 8000, counted spending 0. No nothing_due closure or earlier_open question belongs to L. The zero past due is never L's own amount.

On T-statement, T-sent and the default dated rows, preserve the ordinary own statement metadata/window for Oct20. T-sent-newer-basis uses Oct23 for L and T-sent-older-basis uses Oct20. K's existing evidence cannot make L's statement stale. On T-due-only and its derivatives L has no prior dated basis to protect. Apply the ordinary own target/minimum metadata without an as-of date, statement window or dated balance assertion. Nov15 continues to identify the due date. It does not become the statement date.

## Own occurrence Q, no earlier cycle

q100 was paid Oct26, failed Nov02 and has already been wholly reversed. It remains in history, with zero live allocation and zero counted spending. The stored whole-bill amount is 10000 before the statement. Failure alone does not make the original transfer a second debit. The only add-back is the one dictated by the as-of calculation. A qualified zero is the own expected amount. No row supplies a new return, an earlier-open card or a new payment.

| Input | Expected own result | Arithmetic or priority |
| --- | --- | --- |
| Q-statement-after-end | Own statement Nov03, close nothing_due on Nov03, remaining 0, settled. | End Nov02 precedes Nov03. Trial 0+0−0=0. |
| Q-sent-after-end | Same Nov03 own metadata, closure and figure. | Admitted sent date Nov03 is readable. The original name “undated” describes the absent printed date only. |
| Q-due-only-after-end | No window, statement date or dated assertion. With no prior dated basis, the unchanged own explicit-zero outcome is an undated nothing_due closure, remaining 0. | D-014 governs the dated trial. The quoted ordinary own-zero rule still applies to the qualified zero on the uniquely identified Q. There is no newly arriving return for A30 to reconcile. No inference that Nov02 preceded a statement as-of date is possible. |
| Q-statement-before-end | Store own statement metadata and 0@Oct28 as balance evidence, no closure or hold end, remaining 10000, open. | Oct26 ≤ Oct28 < Nov02. Trial 0+10000−0=10000. |
| Q-sent-before-end | Same own metadata, evidence 0@Oct28, no closure, remaining 10000, open. | The effective sent date is Oct28. Observation on Nov03 cannot move the as-of date across the correction. |
| Q-sent-prior-basis | Replace the Oct28 balance basis with the Nov03 zero evidence/closure, remaining 0, settled. | Original 0@Oct28 reads 10000 after the correction. Newer 0@Nov03 has no add-back, so it can close Q. The older basis cannot continue to govern. |
| Q-due-prior-basis | Preserve 0@Oct28 and its add-back, remaining 10000, open. No new assertion, window or closure. | A27 protects the dated basis against an unreadable claim. A period match establishes ownership, not recency. |

A nothing_due closure cancels reminders without re-asking or counting a miss against the binding. The nonclosing dated trials keep the failed amount owed. No current return email is present that could source a new correction or review question.

## Authority, assumptions and replay

* The original pin's word “explicit” conflicts with the shared date definition if it demands a **printed** statement date. C10b requires a dated statement, A19/A20 admit a statement or sent date, and the inputs expressly distinguish an admitted sent date from an incidental timestamp. I applied those passages to both original sent-labeled cases and their supplemental variants. No admitted statement date exists on any due-only row.
* A20 describes a due-only earlier-open question in general. I applied A27's narrower check on an existing dated basis to T-due-existing-basis, including its explicit scope over earlier-open asking. I read A27's reference to an unreadable date as protecting an existing basis. Reading it as an unconditional veto would also suppress the due-only old-open question with no basis, contrary to A20.
* The input does not quote C9's complete own-cycle replacement/storage sequence. I used the Statement outcome and A30's recognition of undated closures to infer the legacy own result on Q-due-only-after-end. D-014 neither supplies an as-of date nor expressly removes this undated outcome. If an additional C9 gate exists for an already failed allocation, the supplied text does not identify it. Likewise the precise persisted shape of a zero already represented by a closure, the handling of a superseded settledAmount record and administrative metadata are not determined here. No duplicate money effect is implied.
* The old-open result for openRedacted uses combined eligibility, the supplied flagged-payment exclusion and D-014's explicit flagged-only closure permission. The packet does not describe post-closure storage of that marker. No row authorizes confirming, unflagging or deleting h100. If the flag persists, the combined settled predicate remains false even at zero. The quoted text does not identify the ordinary dated card question's internal reason string.
* For **every row and pair**, replay from the same full read snapshot with the same stored verdict produces the same ownership, effective date, figures, decision and question identity. Reprocessing does not double-count h100 or q100, append another financial effect, release an additional hold, or queue a duplicate question. A fresh non-copy repeat of the same retained zero on the same date is idempotent for that cycle. Already closed earlier cycles keep their closure. No case compares a conflicting positive and zero at equal dates, and none selects a T-X15 outcome.
