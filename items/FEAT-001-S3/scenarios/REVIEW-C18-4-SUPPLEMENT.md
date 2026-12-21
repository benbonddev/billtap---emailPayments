# S-76 supplement comparing review

Compared the writer and independent reviewer saved at `c52d48e`, including T-sent-older-basis. All money below is whole USD cents. The supplemental cases establish two corrections to the earlier S-76 comparison and clarify the evidence date on an own-cycle closure. The underlying fixtures are synthetic. This is acceptance evidence from the written contracts. It makes no claim about built or available behavior.

## Earlier-state controls

For K, the normal inputs have one h100 paid Oct10. K is due Oct15, earlier than Oct20, and the period identifies L as the own occurrence. There is no end to add back and no payment after Oct20 to subtract. A permissible trial with zero thus owes zero. A closed view takes spec 07 “The combined view” step 3 before the ordinary settlement rule in step 6.

| Case | Agreed or adjudicated K result |
| --- | --- |
| E-paid | Host's intact settled-intent 10000 already covers the 15000 obligation. Retain only 0@Oct20, remaining 0, settled, counted 10000. |
| E-open | Partial rather than settled intent leaves 15000−10000=5000 before Z. Close settled_per_statement @Oct20 after the zero trial. Remaining 0, settled, counted 10000. |
| E-open-redacted | Initial flagged h100 counts 0, leaving 15000, unsettled. Ordinary open path tries 0@Oct20 and closes settled_per_statement. **Final remaining 0, settled, counted 0.** Correct the blind review's qualification about the final settled predicate. D-014 permits the closure despite the flag and spec 07 step 3 supplies the final result even if the underlying flag is retained. Nothing authorizes accepting the payment. |
| E-canceled | Canceled host stays canceled, including the supplied remaining5000 and partial h100. No statement action on K. |
| E-skipped | Preserve skip and user decision. Closed view remains 0, settled. No new evidence, closure or question. |
| E-closed-redacted | Preserve closedRedacted. Details-removed view is 0, settled, contributing zero to spending. |
| E-statement-closed | Preserve settled_per_statement and its Oct18 date and decision. Closed view is 0, settled. |
| E-nothing-due-closed | Preserve nothing_due and its Oct18 date and decision. Closed view is 0, settled. |
| E-no-counted | Host obligation 0 and no transfer give remaining 0, settled, counted 0. There is neither an open K nor a counted payment for new evidence admission. |
| E-card-open | K is open at 5000, counted 10000. Ask earlier_open, with no zero assertion or closure. |
| E-card-open-redacted | K is open at 15000, counted 0, h100 flagged. Ask earlier_open, with no zero assertion or closure. |
| E-card-paid | K is already settled at 0, counted 10000. No card, assertion or closure. |

The original open-redacted K and E-open-redacted have the same material inputs. The old comparison stopped at the pre-statement view of 15000. C10b's openRedacted exclusion applies **only** to the additional payment-settled admission. Its preservation clause keeps the pre-existing open-cycle treatment. Spec 03 “Old open cycles”, notes §4 and D-014 together require the final closure. On a statement-balance-target card, a qualified zero past due asks about an open cycle directly. The separate generic question for an old cycle still open *past* D+5 does not restrict this question. Oct20 is exactly D+5 here. There is no hold on any K, so no actual end_hold is emitted (A13). Closure grants no new payment, and for a successful trial a dated closure is itself zero evidence (A30). C10b does not specify that a separate newly persisted balance assertion is necessary on every successful old-open closure.

## Earlier-cycle date matrix and evidence precedence

| K state | T-statement, Oct20 | T-sent, Oct20 | T-due-only, unreadable |
| --- | --- | --- | --- |
| E-paid | Retain only 0@Oct20, 0 remaining/10000 counted, settled | Same dated evidence and figures | No K action, 0/10000 settled |
| E-open | Close settled_per_statement @Oct20, 0/10000 settled | Same closure, date and figures | earlier_open_date_unknown question, 5000/10000 open |
| E-open-redacted | Close settled_per_statement @Oct20, 0/0 settled | Same closure, date and figures | earlier_open_date_unknown question, 15000/0 open, h100 flagged |

Due-only questions in the last column are single earlier_open cards. They grant neither an assertion nor a closure. Both workings agree on the actions. The closed step resolves the blind review's final flag qualification on both readable-date rows.

| Additional control | K result and calculation |
| --- | --- |
| T-sent-newer-basis | Initial 3000@Oct21 less 10000 paid Oct22 floors to 0. Sent Oct23 is newer, so replace with 0@Oct23. The payment is now already in that balance. Remaining 0, settled, counted 10000, no closure or card. |
| T-sent-older-basis | Same initial 3000@Oct21 and Oct22 payment. Effective sent date Oct20 is older even though the message arrives Oct23. Keep 3000@Oct21. Remaining max(0,3000−10000)=0, settled, counted 10000, no closure or card. |
| T-due-existing-basis | Keep 3000@Oct19. Oct10 payment is already reflected, so remaining 3000, counted 10000, open. A27 applies the existing dated-basis test even to asking about K. No zero assertion, closure or question. |
| T-sent-card-open | Ask earlier_open. Remaining 5000, counted 10000, open. No assertion or closure. |
| T-due-card-open | Ask earlier_open, reason earlier_open_date_unknown. Remaining 5000, counted 10000, open. No assertion, closure or additional question. |

Correct the original no-explicit-date result to the E-paid/T-sent result. Its lack of a date-locator output is real, but its **admitted effective date** is sent Oct20. Notes A19(3)/A20(1) explicitly admit sent as well as statement dates. C10b requires a dated statement and a qualified *past-due amount* locator. It does not impose a printed-date locator. The stimulus phrase “explicit statement date S” cannot supply that extra gate. The writer's suggestion that the hypothetical extra gate would change only E-paid/T-sent is true within the nine-cell matrix. Across the full supplement it would also incorrectly suppress replacement in T-sent-newer-basis. T-due-only explicitly lacks a readable as-of date despite the envelope timestamps and Nov15 due date.

## Own effects

**L.** Correct the writer's opening generalization about the minimum. L has expected 8000, remaining 8000 and counted 0 throughout the earlier-cycle cases. The minimum is absent for the fixed bill. On **all** card rows (E-card-open, E-card-open-redacted, E-card-paid and the two additional card controls), the own target is statement_balance 8000 and minimumDue is **2000**. No L closure, payment or first-statement balance assertion follows. With no prior L figure, ordinary qualified expected/minimum metadata applies even on due-only rows. Only a readable date sets L's statement/window date. It is Oct20 on ordinary readable rows, Oct23 on T-sent-newer-basis and Oct20 on T-sent-older-basis, irrespective of later observation. There is no window on the due-only rows (A19/A20). K's stored basis is independent of L's.

**Q.** Every row processes just the verified statement. There is one failed 10000 payment effective Oct26 with actual end Nov02 and a reversed whole allocation. Its counted spending is zero in every row. Starting without an earlier balance gives 10000 remaining on the supplied whole-bill basis. When 0@Oct28 is already stored, it *also* gives 10000 remaining, by the later end. The stored end date stays Nov02 throughout.

| Case | Own Q result |
| --- | --- |
| Q-statement-after-end | Nov03 is after the Nov02 end. Trial 0+0−0=0. Close nothing_due with closedAsOf and statement date Nov03, remaining 0, settled. |
| Q-sent-after-end | Same Nov03 date, closure and result. The original S-76 “undated” row is this sent-dated case. Its old final money was correct, but its asserted absence of a dated zero basis was incorrect. |
| Q-due-only-after-end | C18-10e pins existing undated own closure where there is no prior dated basis. Close nothing_due, remaining 0, settled, with no closedAsOf, statement date, window or dated balance assertion. The payment is already failed and there is no new return to reconcile. |
| Q-statement-before-end | Oct26 ≤ Oct28 < Nov02. Trial 0+10000−0=10000. Keep own statement metadata and assertion 0@Oct28. No closure, remaining 10000, unsettled. |
| Q-sent-before-end | Same Oct28 statement date, assertion, add-back and open 10000. The later observation changes none of them. |
| Q-sent-prior-basis | Nov03 supersedes 0@Oct28. The Nov02 end is already reflected, trial 0. Close nothing_due @Nov03, remaining 0, settled. Nov03 is the governing zero (D-012, D-014, A30). |
| Q-due-prior-basis | A27 protects the existing dated figure. No own amount/balance replacement, window or closure. Keep 0@Oct28 plus the 10000 add-back, remaining 10000, unsettled. |

The blind review flagged uncertainty over the undated own-zero case after a failure. C18-10e explicitly pins the closure, and A30 recognizes closures without a readable date. Thus Q-due-only-after-end is the undated preservation control. Its money matches Q-sent-after-end but its stored as-of and window do not. C18-10f independently concerns a **return** whose only date is its later sent time. These runs vary the **statement** date, with an actual end already stored. They neither change the pinned C18-10f reading orders nor resolve wider T-X16.

## Stimulus and replay disposition

Each §1 substitution makes the intended comparison. E-open changes intent and host remainder together. E-open-redacted deliberately leaves the host settled and changes which payments count. The canceled/skipped/closed-redacted/statement-closed controls start from a partial-payment open host, and E-no-counted supplies a zero host obligation directly. None relies on an invented payment, on removing a user/privacy decision or on an ambiguous owner. Dates, period, locator and stamp qualification remain distinct. On §2's Oct23 controls, preserve the original freshness/observation conventions. In §3 the after-end, before-end and prior-basis controls distinguish decisions that a final zero alone would conceal. Actual due-only and sent-dated fixtures must keep their admitted date meanings, irrespective of metadata timestamps.

Replay each stored claim and verdict against the same full snapshot. Financial values, dates, changes and cards reproduce with no duplicated effect. A fresh equal retained zero is idempotent under D-013. No supplemental row calls for a same-date positive/zero tie or a new T-X15 rule. Final state, counted money, stored basis or dated closure, and actual question/hold effects are the acceptance observations. Internal marker cleanup or a duplicate representation of a dated closure is not required by this packet. The written contract resolves every financial outcome in these controls.
