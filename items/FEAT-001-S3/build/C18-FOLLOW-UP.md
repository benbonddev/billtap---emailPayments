# Follow-up index for the S3 close

This index points to existing dispositions. A ticket in the repair dossier is a draft. The module queue pass is due at the merge that creates the bug items. This index assigns no issue numbers, changes no severity and clears no gates. All references below are relative to fix-C18/ unless qualified. In re-entry 2, use 08_HANDOFF.superseded-2.md only for the historical C8 references below. There is no active implementation handoff until the new review clears.

## Work in this repair

| Concern | Controlling record |
| --- | --- |
| X1, newer statement replacing a balance | CHIPS.md, scope triage 2 and C9. The historical T-X1 text now belongs to the repair. |
| X12, canonical ordering, and X31, exact decision replay | CHIPS.md, approach triage 3 and SCOPE.md, Triage 10. C3 and C11 are in repair 2. |
| X27 and X32, correction matching and zero retention | SCOPE.md, Triages 4, 10 and 11. C10 is in repair 4. The earlier recovery note predates the ruling. |

## Ticket texts and acceptance additions

| Source in SCOPE.md | What to carry forward |
| --- | --- |
| Triage 1, Tickets | T-X2 covers lineage fields, T-X3 several scheduled candidates, T-X4 several bills, T-X6 stored identifiers and T-X7 repeated amounts with the same meaning. |
| Triage 3, Tickets | T-X10 undone payments, T-X11 displaced keys, T-X13 multiple open cycles, T-X14 displayed amount, T-X15 same-date statements, T-X16 missing dates, T-X17 version routing, T-X18 credit ties, T-X19 statement minimum and T-X20 failure dates. Triage 4 assigns X17 to S6. |
| Triage 4, Direction | Use its follow-up cells for the four drafts T-X8 (email and host linkage), T-X9 (net figure versus restatement), T-X25 (multi-transfer extraction) and T-X28 (reported failure priority). Carry the X9 false-settled example into close review. For X25 retain the distinction the triage draws between SEQ-35 and SEQ-40. |
| Triage 4, Direction and CHIPS.md X21–X26 | Join X21 and R-C1-7 to T-X2, X22 and X23 to T-X11, X26 to T-X16. Include X24 in the queue accounting as the S6 overlay revision obligation. X25 has its own draft. The earlier "not triaged" headings are historical. |
| Triage 10, Direction and CHIPS.md X29–X30 | Two separate P2 drafts. T-X29 concerns a positive dated figure covered when received. T-X30 concerns an earlier binding revision's past-due authority. Each has S6 obligations. Reassess any subsequently demonstrated higher impact at its actual severity. |

For T-X2(b) include both a many-to-one replacement and an already populated successor, with changed key order. See ../build/C18-S1-ADJ-1.md. For T-X11 also use CHIPS.md, Filed from the approach gate, about lineage after suspension. T-X15 and T-X16 remain explicit risks in 08_HANDOFF.md, Residual Risks Accepted.

## Later contracts

Carry the clock and canonical input requirements of X5, the overlay and card revision boundary of X24 and the S6 obligations of T-X6, T-X10, T-X11, T-X13(i), T-X14, T-X17 and T-X20 to the S6 contract. T-X13(ii) stays with S3. Consult ../NEXT.md, Existing closing obligations for the proposed rules, host questions and producer guarantees, plus ../build/S3-CLOSE-DRAFT.md for the original closing draft.

See ../build/C18-S3-DISPOSITION-1.md for the S6 answer test on a payment split across two cycles. Test both exact-number and amount-based questions. Change just the other cycle before each answer and verify authority, stale checks, money and reminders. Reopen projection before implementing any answer that can change a cycle outside the listed coverage. Neither this index nor an engine test establishes that another layer has shipped its protection.

## Re-entry 2 holds on the draft

- Do not carry the original S3-CLOSE-DRAFT description of DecisionInputs forward unchanged. See C18-S2-DISPOSITION-2 and CONTRACT-LEDGER in ../build/. The v2 unit joins selection and evaluation state with the exact event key and nullable kind. When these states differ, capture both complete normalized input populations supplied by the caller. The event filter is separate. The engine and generic codec tests do not prove application version routing or host-side acquisition.
- C10-1 challenges the old coverage statement for a different reason from the refund example. A whole-payment correction reverses multiple allocations. A primary key alone can leave a second occurrence outside the question's revision checks. Keep the refund follow-up and test failure Review and Reconcile separately. Determine what the displayed question, its options, the stamps, the next decision and the actual answer each consume. C7a is pending independent evidence and approval.
- Keep the original S-14 inputs. The C9-1 correction preserves reported amounts, keeps the earlier open closure and distinguishes the earlier paid cycle's dated evidence from any new financial activity. C18-10t still needs an approved design, independent working and a new execution before closing repair 4.
- S3 ships no Gmail integration or answer handler. Retain the original S4 and S6 handoff tasks, including issuance, permission, changed revisions, stale answers and all temporal assumptions. No test here establishes those behaviors in the host.

C11 update. The independent design review and working for C18-10t are recorded. The targeted run passed. Check the full suite and repair 4 before closing. C7a and C7b widen the question scope to unreversed splits and paired entries, including off-allocation host rows. X24 and B3 continue to require an S6 issue, recover and answer test for each secondary-only change, plus an unchanged control. The S3 proposal alone cannot demonstrate action safety.
