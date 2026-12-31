# Slice 5 of FEAT-001-S3 (C12): build report

State: built whole. `npm run typecheck` clean; `npx jest` 41 suites, 3619 tests, all pass (7 min 38 s on two cores that another process shared; baseline 36 suites, 1466 tests, 95 s); `npm run check` ok. After that run only a comment changed (`viewAndEngine.test.ts`, rerun: 514 pass). `npm run test:short-histories -- --deep` is **red** on two history classes that need a ruling (part 6, A and B).

## 1. What changed
| File | What |
| --- | --- |
| `src/engine/balance.ts` (new) | `first`, `next`, `reminded`, `zero`, `unknownBill`, `fromAnswer`, `afterTheLook`, `noticed`, `mayBeGone`, `mayHaveMoved`, `leaves`, `near`. Pure arithmetic; imports a type from `core` only |
| `src/engine/combine.ts` | `combineFacts` gives `atLeastCents`; `refundsOf`, `lessThanOnce`, `wordsOnOthers`, `fallsOf`, `movedFor`, `openBefore`, `carriedInto`, `leftOver`, `owedAgain`, `givenAgain`, `zeroAgain`, `variantsOf`, `otherMonths`, `otherMonthsOwe`, `countedNames`, `anyEndedSince`, `pastDueToldAgain`, `statementsMayCount`, `linkOf` (X61); compile-time `HoldsEveryFact` / `VIEW_HOLDS_EVERY_FACT` |
| `src/engine/decide.ts` | `givesFigure`, `noteOwed`, `noteStated`, `noteCredit`, `belowShown`, `noteRaises`, `dayMatters`, `withClosureLifted`, `closuresThatFall`, `balanceQuestion`, `balanceAnswer`, `withBalanceCheck`, changed `zeroStatementChanges`, `correctionFacts`, `correctionOutcome`, `pastDueFacts`, `pastDueChanges`, `statementChanges` |
| `canonical.ts`, `state.ts`, `displace.ts`, `replay.ts`, `index.ts`, `types.ts` (engine) | the kept sets, the four change kinds, `sentOn`, `atLeastCents`, exports |
| `src/app/types.ts`, `src/records/records.ts` | view fields, `balance_is`, `balance_check`, `shownOwed`, `ownStated`, `credits`, `answered`, the figures' dates |
| `src/testing/textFile.ts` (new) | reads the allowed list; `npm run check` lets only `src/testing/` import Node modules |
| `package.json` | the one script `test:short-histories` |

## 2. Scenario to test
| Scenario | Test |
| --- | --- |
| S-83, rows (1) to (57) | `rowsS83.ts`, run by `reviewCycle18c12.test.ts`; 41-04 left out (X78); one row of mine beside it (rule 7, assumed amount) |
| S-85a to d, rows (58) to (73), (34) | `rowsS85.ts`, run by `reviewCycle18c12b.test.ts`; five "worked by the coordinator"; one of mine (rule 14, one payment for two months) |
| Decisions, events, cards, kept figures, `otherMonthsOwe`, duplicate delivery | `reviewCycle18c12c.test.ts` (92 tests) |
| Supplement (i) to (vii), ruling A-5.2 | `decideOutcomes`, `decideStatements`, `reviewCycle18` at the rows named |
| New record fields | `src/records/__tests__/codec.test.ts` |
| View and engine | `viewAndEngine.test.ts` with `viewAgrees.ts`; `HandOver` is the parameter S6 passes |

Every row is read in each order it names; every decision is stored, decoded and decided again. S-84 is Slice 6: not touched.

**Marks of B3.** Needed by (68) to (73): `amountKind`, `figuresShown` with `own`, `sent`, `undated`, `again`; `answered`; `refunds` with `moved`, `older`, `shown`, `endedOn`; `laterWords`; `zeroAgainOf`, its `null` too. Needed by a history given beside them: `refunds.number` (58-13), `refunds.either` (61-17), `laterWords.exact` (65-07), `manualPayments`, `withdrawnPayments`, `needsPlacing`. Needed by none for the arithmetic: `answered.least`, `answered.most`, `closed.asOf` (`cycleFacts` has used them by then). The type refuses a view without any of the 26 marks tried.

## 3. Short histories
The biller's account is `billerAccount.ts`. `npm test`: 28 runs, about 70,000 histories, 106 s. Each kind to five steps; every step a kind knows, on days close together, to four (repeated amounts five). `--deep`: about 650,000 histories, 16 min, six steps (three months: five), both sets of days.
- Allowed list: 472 lines. A charge under a $0.00: 206. A return dated on a bill's day: 150. A payment on record for a later day than a bill that counts it: 111. X68: 4. A month's price BillTap doesn't know: 1. Each limit must also explain the *amount* (`limitOf`).
- The rule-9 check (a repeated email never lowers a figure) and the view check run after every step: none fails.

**Proof runs, one rule out at a time** (failures in the `npm test` set):
| Taken out | Failures |
| --- | --- |
| rule 2, a later payment surely in where the sums meet | 4 |
| rules 2 and 9, nothing given again read both ways | 1756 |
| rule 9, such a figure ends no doubt about another month | 78 |
| rule 9, a past-due amount given before lifts no skip | 24 |
| rule 14, a returned payment of the skipped month is a word | 1177 (one of them only a line renamed since) |
| rule 14, only a later $0.00 ends the doubt | 594 |

## 4. Wrong repairs
Each alone, in `.work/s5/wr/`, against the rows of its group. First cases shown.

| Wrong repair | What fails |
| --- | --- |
| "paid" said on one reading | 10 rows: 43-09/F (K 0); 46-01/F (K 0); 46-02/F (K 3000); 52-04/F (K 0); 52-06/F (K 0); 52-07/F (K 2000); 52-08/F (K 5000); 52-10/F (K 5000); 52-12/F (K 7500); 52-13/F (K 0) |
| a payment dated just after a $0.00 taken to pay something else | 9 rows: 52-01/F (K 0..10000); 52-01/U (K 0..10000); 52-01/V (K 0..10000); 52-02/F (K 0..10000); 52-02/U (K 0..10000); 52-02/V (K 0..10000); 52-03/F (K 2000..6000); 52-14a/F (K 0..5000); 52-14b/F (K 0..5000) |
| a settled question asked again (the answer unread) | 21 rows: 53-01/F (K 1000..11000); 53-02/F (K 1000..11000); 53-03/F (K 0..11000); 53-04/F (K 0..11000); 53-05/F (K 0..7000); 53-06/F (K 0..11000); 53-07/F (K 0..11000); 53-08/F (K 0..11000) |
| an answer outvoted by the statement that raised it | 22 rows: 53-01/F (K 0..11000); 53-02/F (K 1000..11000); 53-03/F (K 0..11000); 53-04/F (K 6000..11000); 53-05/F (K 6000..7000); 53-06/F (K 0..11000); 53-07/F (K 0..11000); 53-08/F (K 0..11000) |
| a payment of the answer's own day lost | 3 rows: 53-03/F (K 10000); 53-04/F (K 10000); 53-06/F (K 2000) |
| a paid bill told it is owed because a payment posted late | 1 rows: 54-06/F (K 6000) |
| a credit lost with "nothing due" | 2 rows: 55-05/F (K 10000); 55-06/F (K 20000) |
| a payment made again taken for an older one | 3 rows: 55-08/F (K 2000..8000); 55-09/F (K 2000..8000); 55-15/F (K 2000..8000) |
| a statement of the answer's day dropped | 2 rows: 55-18/F (K 0); 55-21/F (K 2000) |
| a return added to a statement that had it | 4 rows: 56-01/F (K 22500); 56-02/F (K 22500); 56-03/F (K 21000); 56-04/F (K 21000) |
| a payment entered a week late taken off what it had paid | 3 rows: 56-08/F (K 0); 56-09/F (K 0); 56-10/F (K 0) |
| a statement with only a due date left out | 24 rows: 56-13/F (K 0); 56-13/U (K 0); 56-13/V (K 0); 56-14/F (K 0); 56-14/U (K 0); 56-14/V (K 0); 56-15/F (K 2000); 56-15/U (K 2000); 56-15/V (K 2000); 56-16/F (K 0); 56-16/U (K 0); 56-16/V (K 0) |
| or placed by its due date | 6 rows: 56-15/V (K 6000..10000); 56-16/F (K 4000..6000); 56-16/U (K 4000..6000); 56-16/V (K 4000..10000); 56-17/V (K 0..10000); 56-18/V (K 6000..10000) |
| a question on a paid bill whose biller sent a reminder | 2 rows: 57-01/F (K 0..10000); 57-03/F (K 3000..10000) |
| the amount the biller dated anew read as a reminder | 19 rows: 57-05/F (K 7000); 57-05/U (K 7000); 67-01/F (K 0); 67-01/V (K 0); 67-02/F (K 0); 67-02/V (K 0); 67-05/F (K 0); 67-05/V (K 0); 67-09/F (K 10000); 67-09/V (K 10000); 67-11/F (K 0); 67-11/V (K 0) |
| a kept $0.00 set above a newer statement with only a due date | 12 rows: 56-20/F (K 0); 56-20/U (K 0); 56-20/V (K 0); 67-23/F (K 0); 67-23/V (K 0); 67-26b/V (K 5000..10000); 67-27/F (K 10000); 67-27/V (K 10000); 67-29a/F (K 0); 67-29a/V (K 0); 67-29b/F (K 10000) |
| a question settled by a reminder | 6 rows: 68-01b/F (K 1000); 68-01b/V (K 1000); 68-02/F (K 0); 68-02/V (K 0); 68-03/F (K 0); 68-03/V (K 0) |
| a return forgotten because the figure before may have had it | 26 rows: 56-01/F (K 12500); 56-02/F (K 12500); 56-03/F (K 11000); 56-04/F (K 11000); 56-05/F (K 4000); 68-01a/F (K 1000); 68-01a/V (K 1000); 68-01b/F (K 1000); 68-01b/V (K 1000); 68-02/F (K 0); 68-02/V (K 0) |
| an older month's own figure passed over | 6 rows: 68-13/F (K 1000; N 0); 68-13/V (K 1000; N 0); 68-15/F (K 0; N 0); 68-15/V (K 0; N 0); 68-16/F (K 4000; N 4000); 68-16/V (K 4000; N 4000) |
| a month left out of the read once it is cleared | 18 rows: 69-01/F (M 0; K 0; N 0); 69-01/V (M 0; K 0; N 0); 69-13/F (K 0); 69-13/V (K 0); 69-14/F (K 0); 69-14/V (K 0); 69-19a/F (M 0; K 0; N 0); 69-19a/V (M 0; K 0; N 0); 69-19b/F (M 0; K 0; N 0) |
| a payment of a statement's own day passed over | 10 rows: 69-03/F (K 0; N 0); 69-03/V (K 0; N 0); 69-04/F (K 1000; N 0); 69-04/V (K 1000; N 0); 69-06/F (K 0; N 0); 69-06/V (K 0; N 0); 69-19b/F (M 0; K 0; N 0); 69-19b/V (M 0; K 0; N 0); 69-23/F (M 0; K 0 |
| money under a $0.00 passed over | 1 rows: 69-09/F (K 0; N 0) |
| a refund told before a reminder forgotten | 4 rows: 69-10/F (K 0); 69-10/V (K 0); 69-11/F (K 0); 69-11/V (K 0) |
| a question every month for a user who pays just before the bill | 34 rows: 65-09/F (M 0; K 0..10000); 65-09/V (M 0; K 0..10000); 66-10/F (M 0; K 0..10000); 69-16/F (K 0..10000); 69-16/V (K 0..10000); 69-18a/F (M 0; K 0; N 0..10000); 69-18a/V (M 0; K 0; N 0..10000) |
| one payment taken to clear two months | 1 rows: rule 14, one payment for two months/F (N 0) |
| an answer about one month that makes another month's debt vanish | 18 rows: 70-02/F (K 0; N 0); 70-02/V (K 0; N 0); 70-03/F (K 0; N 0); 70-03/V (K 0; N 0); 70-05/F (K 4000; N 0); 70-05/V (K 4000; N 0); 70-08/F (K 0; N 0); 70-09/F (K 0; N 0); 70-09/V (K 0; N 0); 70-12/F (K 0 |
| a skip that hides what the biller had said was past due | 6 rows: 70-14/F (M 0; K 0); 70-14/V (M 0; K 0); 70-15/F (M 0; K 0); 70-15/V (M 0; K 0); 70-16/F (M 0; K 0); 70-16/V (M 0; K 0) |
| an open question dropped when the user skips the month or the next bill settles it | 28 rows: 69-19a/F (M 0; K 0; N 0); 69-19a/V (M 0; K 0; N 0); 69-19b/F (M 0; K 0; N 0); 69-19b/V (M 0; K 0; N 0); 69-21/F (M 0; K 0; N 0); 69-21/V (M 0; K 0; N 0); 69-22/F (M 0; K 0; N 0); 69-22/V (M 0; K 0 |
| a refund that moves a balance by itself | 14 rows: 58-07/F (K 0..10000); 58-07/V (K 0..10000); 58-17/F (K 0..2000); 58-17/V (K 0..2000); 60-06/F (K 0..4000); 60-06/V (K 0..4000); 60-07/F (K 0..14000); 60-07/V (K 0..14000); 60-08/F (K 0..4000) |
| a refund that is forgotten | 26 rows: 58-01a/F (K 0); 58-01a/V (K 0); 58-01b/F (K 0); 58-01b/V (K 0); 58-02a/F (K 0); 58-02b/F (K 0); 58-03a1/F (K 0); 58-03a1/V (K 0); 58-03a2/F (K 0); 58-03a2/V (K 0); 58-03a3/F (K 0); 58-04/F (K 0) |
| a refund that matters only when read before the return | 26 rows: 58-01a/F (K 0); 58-01a/V (K 0); 58-01b/F (K 0); 58-01b/V (K 0); 58-02a/F (K 0); 58-02b/F (K 0); 58-03a1/F (K 0); 58-03a1/V (K 0); 58-03a2/F (K 0); 58-03a2/V (K 0); 58-03a3/F (K 0); 58-04/F (K 0) |
| a refund capped at what was paid beyond the bill | 17 rows: 60-01/F (K 0..10000); 60-01/V (K 0..10000); 60-04/F (K 0..10000); 60-04/V (K 0..10000); 60-09/F (K 0..10000); 60-09/V (K 0..10000); 60-12/F (K 0); 60-12/V (K 0); 60-13/F (K 0); 60-13/V (K 0) |
| a refund that counts only when dated before the return | 10 rows: 60-17/F (K 0); 60-17/V (K 0); 60-18/F (K 10000); 60-18/V (K 10000); 60-19/F (K 0); 60-19/V (K 0); 60-20/F (K 10000); 60-20/V (K 10000); 60-32/F (K 6000); 60-32/V (K 6000) |
| a statement after a refund read as a reminder | 8 rows: 60-01/F (K 0..10000); 60-01/V (K 0..10000); 60-04/F (K 0..10000); 60-04/V (K 0..10000); 60-05b/F (K 0..4000); 60-05b/V (K 0..4000); 60-09/F (K 0..10000); 60-09/V (K 0..10000) |
| a refund with no amount dropped | 2 rows: 60-22/F (K 0); 60-22/V (K 0) |
| a later bill's second statement not read | 6 rows: 66-09/F (M 0; K 0); 69-09/F (K 0; N 0); 72-25/F (K 0; N 0); 72-25/V (K 0; N 0); 65-02 beside (worked by the coordinator)/F (K 0; N 0); 65-02 beside (worked by the coordinator)/V (K 0; N 0) |
| a next bill read as a new price because it is lower by less than the overpayment | 2 rows: 61-35/F (K 0; N 10000); 61-35/V (K 0; N 10000) |
| money that paid another month passed over | 8 rows: 61-28a/F (K 0; N 0); 61-28a/V (K 0; N 0); 61-28b/F (K 0; N 10000); 61-28b/V (K 0; N 10000); 61-29/F (K 4000; N 10000); 61-29/V (K 4000; N 10000); 61-32/F (K 0; N 10000); 61-32/V (K 0; N 10000) |
| a notice that forgets the payments before it | 6 rows: 61-11/F (K 0); 61-11/V (K 0); 61-15/F (K 0); 61-15/V (K 0); 61-16/F (K 4000); 61-16/V (K 4000) |
| a refund of two bills dropped | 2 rows: 61-19a/F (K 0; B:K 10000); 61-19a/V (K 0; B:K 10000) |
| "still paid" said because nothing showed another month taking the money | 51 rows: 62-01/F6000 (K 0; N 9000); 62-03/F (K 0; N 12000); 62-04a/F (K 0; N 10000); 62-04a/V (K 0; N 10000); 62-04b/F (K 0; N 10000); 62-04b/V (K 0; N 10000); 62-06/F (K 0; N 10000); 62-06/V (K 0; N 10000) |
| a word on another month passed over | 17 rows: 62-01/F6000 (K 0; N 9000); 62-03/F (K 0; N 12000); 62-04a/F (K 0; N 10000); 62-04a/V (K 0; N 10000); 62-04b/F (K 0; N 10000); 62-04b/V (K 0; N 10000); 62-06/F (K 0; N 10000); 62-06/V (K 0; N 10000) |
| a bill taken to be out later than it was | 22 rows: 62-12/F (K 0; N 0); 62-12/V (K 0; N 0); 62-13/F (K 0; N 0); 62-13/V (K 0; N 0); 62-14/F (K 0; N 7000); 63-05 Nov3 2000 a/F (K 0; N 8000); 63-05 Nov3 2000 b/F (K 0; N 8000); 63-05 Nov3 3000 a/F (K 0 |
| another month's debt entered in this one's answer | decisions: [C18-12 62-19]; [C18-12 62-20]; [C18-12 62-21]; [C18-12 62-22]; [C18-12 62-23, after]; [C18-12 64-09]; [C18-12 64-10]; [C18-12 65-11 F]; [C18-12 65-11 V]; [C18-12 68-14] |
| a statement that says money is due after a payment, passed over | 3 rows: 59-01/V (K 0); 59-04/F (K 0); 59-04/V (K 0) |
| a notice that says money is due after a payment, passed over | 30 rows: 18-02a/F (K 4000); 18-02a/V (K 4000); 18-02b/F (K 4000); 18-02b/V (K 4000); 18-03a/F (K 4000); 18-03a/V (K 4000); 18-03b/F (K 4000); 18-03b/V (K 4000); 18-04b/F (K 4000); 18-04b/V (K 4000) |
| a cautious figure stated as fact where the emails fit two | 19 rows: 27-01/V (K 10000); 27-02/V (K 10000); 27-03/V (K 20000); 27-04/V (K 10000); 27-05/V (K 10000); 27-06/V (K 20000); 27-07/V (K 10000); 27-08/V (K 10000); 27-09/V (K 20000); 44-01/F (K 6000) |
| a question where the emails settle it | 32 rows: 36-01/F (K 0..4000); 36-01/U (K 0..4000); 36-01/V (K 0..4000); 36-03/F (K 0..6000); 36-03/U (K 0..6000); 36-03/V (K 0..6000); 36-04/F (K 0..4000); 36-04/U (K 0..4000); 36-04/V (K 0..4000) |
| a question on an ordinary paid bill | 3 rows: 36-12/F (K 0..8000); 36-12/U (K 0..8000); 36-12/V (K 0..8000) |
| BillTap's amount taken over a statement's | 11 rows: 45-01/F5000 (K 0); 45-02/F5000 (K 0..5000); 45-03a/F5000 (K 0); 45-03b/F5000 (K 0..5000); 45-04/F5000 (K 0..4000); 45-05/F (K 4000); 45-06/F (K 7000..10000); 47-01/F (K 0..3000) |
| a payment taken twice off a figure that counts it | 45 rows: 43-01/F (K 0); 43-01/U (K 0); 43-01/V (K 0); 43-02/F (K 2000); 43-02/U (K 2000); 43-02/V (K 0..2000); 43-03/F (K 0); 43-03/U (K 0); 43-03/V (K 0); 43-04/F (K 2000); 43-04/U (K 2000) |
| a credit lost | 9 rows: 01-01/F (K 10000); 07-01/F (K 20000); 15-01/F (K 10000); 15-02/F (K 10000); 15-03/F (K 10000); 15-04/F (K 20000); 15-05/F (K 25000); 15-06/F (K 15000); 46-07/F (K 10000) |
| a credit kept that a $0.00 does not support | 136 rows: 35-01/F (K 4500..9000); 35-02/F (K 4500..9000); 35-03/F (K 4500..9000); 43-01/V (K 0..8000); 43-02/V (K 0..10000); 43-03/V (K 0..8000); 43-04/V (K 0..10000); 43-07/V (K 0..20000) |
| a $0.00 of the cycle's own forgotten | 3 rows: 46-04/F (K 0); 46-05/F (K 0..10000); 46-06/F (K 0..10000) |
| the $0.00 kept only when the cycle stays settled | 1 rows: 08-02/F (K 10000) |
| step 4 alone, which forgets the payer BillTap has not seen | 1 rows: 08-02/F (K 10000) |
| the closure kept over a returned payment | 9 rows: 34-01/F (K 0); 34-01/V (K 0); 34-02/F (K 0); 34-02/V (K 0); 34-03/F (K 0); 34-03/V (K 0); 34-05/V (K 0); 34-06/F (K 0) |
| the closure tested on the amount from before the statement | 4 rows: 17-08/V (K 0); 17-10/V (K 0); 17-12/F (K 0); 17-12/U (K 0) // decisions: |
| a late own statement's amount dropped | 0 rows:  // decisions: [C18-12 21-14] an older statement read late adds its figure to the kept ones and moves nothing |
| the last read winning | 0 rows:  // decisions: [C18-12 21-10, 21-11, 21-12] the amount and the minimum each follow the newest statement that gives one |
| an assumed amount taken as known | 1 rows: 22, two payments/V8000 (K 0) |
| a late charge forgotten | 12 rows: 24-01/F (K 0..2000); 24-02/V (K 0..2000); 24-03/F (K 9000..10000); 24-06/F (K 0..2000); 24-07/F (K 0..2000); 24-10/F (K 0..2000); 29-01/F (K 0); 29-03/F (K 0); 29-04/F (K 0); 29-05/F (K 0) |
| a bill closed, lowered or a question settled by an ignored notice | 3 rows: 41-01/F (K 0..5000); 41-02/V100000 (K 0..2500) |
| a paid bill reopened in silence | decisions: [C18-12 28-03]; [C18-12 38-01] |
| the return left undecided because the balance is | 2 rows: 50-03/V (K 0); 50-04/V (K 5000) // decisions: [C18-12 50-01, 50-02] the return: what it ends, the card it leaves and the same return read again |
| the return asked about twice | decisions: [C18-12 01-01, the $0.00]; [C18-12 41-01, the notice]; [C18-12 49-05] a change made in BillTap that leaves the same two figures asks nothing, and one that leaves two asks |
| an answer taken for a receipt | 15 rows: 49-03/V (K 0); 50-04/V (K 5000); 53-02/F (K 0); 53-04/F (K 0); 53-05/F (K 0); 53-06/F (K 0); 53-07/F (K 0); 53-14/V (K 0); 53-15/F (K 0); 53-16/F (K 0); 53-18/F (K 0..11000); 53-21/F (K 0) |
| an entry made again taken as cover | 1 rows: 51-08/F (K 0) |
| C10b taken out | 1 rows: 08-02/F (K 10000) |
| a mere reminder that takes a notice's place | 10 rows: 71-01a/F (K 0); 71-01a/V (K 0); 71-01b/F (K 0); 71-01b/V (K 0); 71-02/F (K 0..10000); 71-02/V (K 0..10000); 71-04/F (K 0); 71-04/V (K 0); 71-05/F (K 0); 71-05/V (K 0) |
| money that counts as left over for two months | 2 rows: 72-25/F, 72-25/V (N 0..20000) |
| a reminder that says nothing where a payment came back | 2 rows: 68-04/F, 68-04/V (K 10000) |

Two were caught by nothing at first ("an assumed amount taken as known", "one payment taken to clear two months"); the two rows of mine close them. These runs came before the last small change (`alone` on a first statement); not repeated after it.

## 5. Deviations
| Design said | Built | Why |
| --- | --- | --- |
| Dispatch: compile-time check in `src/app/types.ts` | in `combine.ts` | the handoff puts it there |
| Rule 14: a skip counts where the biller said so "on a later bill that prints its date" | a past-due amount given for the **first** time by an email with no date counts too | the rule and Slice 5's acceptance ("an email held shows the skipped month owing") disagree; without it November reads paid. It asks more, never less. No scenario row decides. **Needs a ruling** |
| Ruling B-D: a month shown clear before the word stays clear | so, unless no later month can be short and none was shown clear since; then the last clear month asks | `S1; S(N,Nov1,10000,pd 10000); P(N,Nov3,10000); p=P(K,Nov8,10000); S(N,Nov13,0,pd 0); R(p,Nov18); Skip(K)`: read literally N is 0 and 10000 is owed. All rows of (73) hold. **Needs a ruling** |
| Every excused history is in the list | histories that read too **high** are counted, not listed (12% of them); each must stay under a bound worked from the history (`monthByMonth`) | the handoff names limits for the low ones only; the high ones run to thousands |
| The same for `--deep` | a low one there needs a limit that explains its amount, not a line | some 4,900 lines |
| "What a skipped month itself still owes" is a predicate | left out of the comparison on both sides | the same effect, no lines |
| S-75 seeds as written | the seed's $0.00 of Oct 28 also carries `ownStated` | the engine now keeps it there; without it A-5.2's figures can't arise |

## 6. For a ruling or a repair
**A. Rule 4, too low, no stated limit.** $100 paid Oct 3; $50 stated Oct 6 (a new $50 charge); $50 paid Oct 9 and not on record; $0.00 of Oct 14; the $100 returned Oct 28. True: $100. By rule 4 the reading that leaves $50 on Oct 14 is dropped, so $50. It says owed, but too little, and does not ask. In `--deep` only.

**B. Rule 14, reads paid, no stated limit.** Three months; $100 recorded on October Nov 3 paid November at the biller; October's own payment returned Nov 8; November's bill of Nov 13: $0.00, and $100 past due; the Nov 3 payment returned; October skipped. True: November $100. By the rules $0. In `--deep` only.

**C. Coordinator's history 5: I disagree; no test.** Rule 13: "One dated up to five days after a statement, a notice, an answer, a close **or a payment** may have been made by it." On Nov 6, whose payment stands, the one of Nov 10 may have been made, and it stood then: $50 beyond the bill. October $0 or $50, as the engine has it.

**D. Coordinator's histories 1 to 4: agreed and tested.** In 2, the question *was* open before by rule 3 (Sep 26 is within five days of Sep 22), but about a payment made after that statement, so $150 stands. In 4, with $40 paid between the reminders, I get $0 or **$60**: that the $40 is in the second is only possible.

**E. 67-09, disputed event.** The writer has `payment_reopened`. October already asks, and "every built reader takes the higher figure", so it is open: `R6.open.alert`, `payment_failed`. The figures are tested, the event is not.

**F. 73-16b** also gives X55's answer in one order (0..10000 against 0). Review B's list has 73-01, 02, 04, 05, 08. Marked `x55` in the row.

**G. S-78 `L-earlier-competition`** gains a `note_credit` like its neighbours, though Review A's list leaves it out. Rule 12 gives it.

## 7. Met beside the slice, not repaired
- S6 must keep a closing $0.00 as the balance when the user skips a month a statement had closed (73-64b).
- A month's own statement dated after its due date goes to the next month (the rows use `Kept`); a notice before the first due date has no owner (57-14, X66); X75 is pinned in 73-27.
- A notice's sums that meet only with a payment recorded more than five days later do not ask; the limit's wording ("asks where the sums meet") reads wider than the notice rule.
- `npx jest` went from 95 s to about 7 min 38 s; the S-85 rows are the largest part (191 s).

## 8. Not performed
`--deep` was run whole once (16 min), then again after the last fixes for all kinds but undated emails and three months; those two were not repeated after the last change to the test's own bounds and to `alone`. No Git, no review, no scenario file changed. Scratch is in `.work/s5/`.
