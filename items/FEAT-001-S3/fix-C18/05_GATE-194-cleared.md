---
phase: vet2
status: cleared
verdict: fits-as-is
gate_round: 2
map_source: inline-unreviewed
date: 2026-12-24
---

# Gate Verdict: C12-1, re-entry 3 (the "Delta for this gate" section)

`gate_round` allows only 1 or 2. The dispatch numbers this scoped re-gate 10 of 12.

## Proposal (verbatim summary)

C10a drops its payment floor, so a correction's end is the later of the ordinary end and an end worked from the
payment's mark and the next due date. C10d gives the three readers that tie a failure to a payment by amount (a stored
payment, a receipt in the same email, a receipt read later) that one end, for payment-dated failures and returns of the
current sender. In one email the longer end applies only to claims the engine would act on: a receipt explains a
correction only when both are acted on, and a correction explains a receipt when the correction is. A stored decision
keeps related events whole so that replay can repeat the test, and `reportedFailures` gets an exact S6 obligation.

## Inline Map

Inline, unreviewed. Source `/home/claude/ep-src` at baa5d7c.

- `relate.ts`: `boundedWatchEnd` holds 03:155's arithmetic. `watchEndsFor` is the ordinary end and `correctionWatchEnd`
  the C10a end. `windowOpens` returns a stored statement date outright, otherwise the due-derived opening raised by the
  previous settled cycle's latest counted payment.
- `owner.ts`: `resolveEvent` builds candidates and resolves each. Readers that tie a failure to a payment by amount:
  `resolveCorrection` (:642-645, the only user of the C10a end), `namesReceived` (:293) and the reported-failure branch
  of `resolveReceived` (:474), the last two through `watchedAt` (:329, ordinary end only). `resolveCredit` and the
  earlier-sender filter (:627) use the ordinary end and are not in scope.
- `candidatesOf` (:93-97) flattens other events into `emailClaims` and drops their binding, signer and folder.
- `decide.ts`: trust, folder and probation enter only in `factsOf`, after owner resolution. `resolveEvent` is called
  twice in `decide` and once in `replay.ts`. `contextOf` (:1145) stores only focal-bill readings of other events.
- `reportedFailures` has two readers: `owner.ts:312` and `decide.ts:348-350`. S6, its supplier, is unbuilt.

## Method

I built the delta from its text in a disposable copy and compared three builds: before C10a (engine source of
2c14f48^, which also lacks the rest of repair 4), as built (baa5d7c), and the delta. A small simulator delivered emails
in every order, answered receipt questions "Record" at once unless stated, supplied `reportedFailures` by the
obligation's wording, and replayed every decision from its JSON form. My runs are observations, not acceptance proof.

## Assumption Ledger

| # | Assumption | Status | Evidence |
|---|---|---|---|
| 1 | The payment floor is the last step of `correctionWatchEnd` | verified | `relate.ts:140-143` |
| 2 | Built C10a leaves $200 owed in 2 orders and $100 in 22 for the four-email example; before it, $100 in 24 | verified | Reproduced: 2/22 as built, 24 before |
| 3 | With the delta that example leaves $100 in all 24 orders | verified | 24 of 24 |
| 4 | X35: one receipt and its return differ by order as built, and agreed before | verified | 9,144 receipt/return/statement/amount combinations, both orders and one email: 0 disagreements before, 228 as built, 0 with the delta |
| 5 | Only three readers tie a failure to a payment by amount and watch | verified | Search of every `watchEnds`, `watchEndsFor` and `correctionWatchEnd` use; `owner.ts:293, 329, 474, 627, 642, 717, 733` |
| 6 | With a stored next statement date, the end depends only on mark, cadence, next due date and that date | verified | `relate.ts` `windowOpens` returns the statement date before reading any payment; the due-derived end reads none |
| 7 | With no stored statement date, the correction end equals the ordinary end and results equal those before the repair | verified | `windowOpens` starts from the same opening and only raises it. 1,500 random sets of 2 to 4 emails, every order: 0 differ from the build before C10a |
| 8 | D-014's named case needs the statement side of C10a | verified | Oct 10 + 14 = Oct 24; Nov 15 - 21 = Oct 25. Receipt first: $100 owed; before the repair, $0 |
| 9 | D-014's case with the receipt unread leaves $100 in 2 orders and $0 in 4; before, $0 in 6 | verified | Reproduced exactly |
| 10 | The November example is $80 in five orders and $0 in one, on all three builds | verified, with a condition | Holds when receipt questions are answered after delivery. Answered at once, all six leave $80. See note 2 |
| 11 | `emailClaims` drops where a claim came from | verified | `owner.ts:93-97` |
| 12 | Trust, folder and probation are judged for a stored match before anything is written | verified | `rules.ts` R2.spam, R4.earlier_sender, R5.review precede every R6 change |
| 13 | A signer is accepted per binding, so one email's receipt and return can differ in standing | verified | `relate.ts` `acceptSigner`; reproduced with two bindings of one bill |
| 14 | The acted-on rule moves one email's money only to that of a separate reading | verified in my range | 110,000 emails generated, fewer compared because the first 60,000 skipped those with claims of one kind only (earlier revisions, two bindings, two bills, suffixes, probation, spam, unsigned, stored payments, statements, two claims in an event): 1,902 moved, 0 landed elsewhere |
| 15 | No alert is given up where no separate reading ties the return to a receipt | verified in my range | 0 found in the 50,000-email mixed run. The first run used a cruder check, so I do not count it |
| 16 | Supply order changes nothing, and every decision replays | verified in my range | 0 supply-order differences; 0 replay failures in about 710,000 decisions |
| 17 | Related events must be kept whole for replay | verified | With `contextOf` as built, 2 of 143,419 decisions failed to replay; whole, none |
| 18 | The context's shape, version 2 and decoder do not change | verified | `EngineEvent[]` already types `otherEvents`; `decodeDecisionInputs` checks only that it is an array |
| 19 | Exactly five S-71 modes, three floor rows and the same-email row change | verified | Full engine suite on the delta: 9 failures, exactly those; 792 pass. Typecheck clean |
| 20 | `reportedFailures` has two readers | verified | `owner.ts:312`, `decide.ts:348-350` |
| 21 | X43's example: $50 in one email, $0 receipt first, exposed by C10a as built | verified | Reproduced on both later builds; $0 before |
| 22 | A late return on a cycle a later payment settled ties only if November's statement is unstored, as before | verified | 2 of 24 orders on both the earlier build and the delta |
| 23 | DC-8 is the owner's decision and its terms are as quoted | unverified, not load-bearing for fit | The record is under a withheld `items/` path. Rows 2, 3 and 7 support removing the floor without it. The release condition rests on the record |
| 24 | X38 to X43 say what the approach says they say | unverified, not load-bearing for fit | Tickets withheld |
| 25 | The designer's counts (360 decisions, 100,000 emails) | unverified, not load-bearing | Evidence withheld; my own runs point the same way |

## Verdict & Reasoning

**(a) fits-as-is.** No architectural adjustment is needed.

1. **It narrows C10a and adds no new concept.** Removing the floor makes the correction end a function of dates alone.
   That is what makes the four-email example agree in all 24 orders. The alternative that reads ended payments cannot do
   this, because a payment kept as evidence is not there to read.
2. **One end for three readers follows A23 (3).** The built code gives a stored payment one end and a receipt another.
   The delta removes that split and leaves the ordinary end for credits, earlier senders, cancellations, other date
   meanings and windows.
3. **The acted-on test respects the existing boundary.** Resolution still does not decide trust. The caller supplies the
   verdict and folder through one optional input, and the test reuses `resolveEvent` instead of copying its rules. The
   asymmetry is sound: dropping an alert needs both claims, while keeping a receipt as evidence silences nothing.
4. **Replay stays a reconstruction.** Whole related events are inputs, not a stored conclusion, and row 17 shows they
   are needed. No version change is needed because no decision is stored outside tests (DF-01).
5. **The S6 obligation is exact enough to be a contract.** It names sender, signature, probation, folder, the tie
   condition, the `R6.same_email` inclusion and the exclusions. S6 is unbuilt, so no consumer breaks.
6. **The remaining differences are bounded and tied to release.** The approach does not claim an exception to 03:21.

I looked for a reason to return (c) or (d) and found one candidate, note 1. It does not change the verdict. It is the
older class of one return counted against two payments, which behaves the same way today when no statement is stored. It
errs toward owing or asks a question. X43 already holds that class before release, and the approach limits its guarantee
to the date.

### Notes to carry (not conditions of this gate)

1. **Two equal payments and one return belong in the release acceptance list.** October owes $200, November's statement
   dated Oct 20 is stored, $100 paid Oct 3 and $100 paid Oct 10, one $100 return of Oct 24:

   | Build | $0 with a "which payment" question | $100 | $200 |
   |---|---|---|---|
   | Before C10a | 0 orders | 6 | 0 |
   | As built | 2 | 4 | 0 |
   | With the delta | 2 | 2 | 2 |

   With no statement stored, all three builds already give 2/2/2. So the delta extends an older difference to the days
   between the two ends; it does not create a new kind. In 1,500 random sets with a stored statement, 27 became order
   dependent that were not before C10a, and all 27 had two receipts of equal amount. The "Limits" list does not show this
   case, and X42 "is accepted on these results". Deciding a return again when a payment is recorded would not reach the
   $200 orders, because neither receipt is recorded there. Add it to X43's acceptance, or X42's, so that it is not
   released by omission.
2. **The November limit's cause is worded loosely.** Its one $0 order is receipt, receipt, return with the second
   receipt's question still unanswered when the return is read. State that condition with the figures. The same condition
   moves the main example: with questions answered only after delivery, it leaves $50 in 12 orders and $100 in 12, on all
   three builds. "$100 owed in every order" therefore assumes that questions are answered as they arrive.
3. **`resolveOwner` can differ from `decide`.** Without the new field it keeps the ordinary end, as the blast summary
   says. S6 should pass the field, or not compare that answer with a stored decision's owner.

## Resolution Record

[EMPTY: the mounting core records its routing here.]
