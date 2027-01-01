# The repair of outer cycle 19: which payment or month an email is about (A32 to A36)

All five rules are built. All 43 rows of S-87 give the ruling's figures on both kinds of bill, through `decide`, each decision stored, read back and replayed. No settled test had to change. The whole suite passes: 44 suites, 4,484 tests.

## First, what you should know

1. **87-32 asks a question, and your table says none.** October is billed; the user marks September paid on Oct 1; a receipt of Oct 1 comes that names no month. The figures are yours (September $0, October $100), and nothing is recorded. But the engine asks whether this is another payment, as the settled A29 (4) has it. I did not weaken that rule. My test asserts the figures and that nothing is recorded, not silence. It needs your word if silence is wanted.
2. **The weekly count: the A35 question is rare.** In 1,512 drawn weekly accounts of ten weeks where nothing is wrong, 2 weeks of 15,120 asked because of A35. Both are in accounts that pay at irregular times and forget some marks. Details below.
3. **One reading of A35 that its text leaves open.** When the payment comes back, the entry's month is read without the entry. 87-38 also needs the returned payment put in the entry's place, because September's $0.00 may have counted it. Done always, that broke the settled row 61-31: October's $0.00 of Nov 1, a mark on October of Nov 2, a payment on November of Nov 5 that came back; October must stay $0. I use the distinction that 61-30 and 61-32 already make: a payment recorded on another month is in no figure from before its own day. Both rows now hold.
4. **Histories that still read too low, which the rules do not reach.** I repaired none of them:
   - *A bounce with a number of its own, where the receipt gave another number and there is no mark.* It is not tied to the payment (03's "no conflicting one"); the user gets an alert or a question, and the month reads paid meanwhile (X69, X71).
   - *A return with no number, where the payment has a twin mark on another month (A35).* Both fit, so BillTap asks which payment it was, and the month reads paid until the answer (X71). A33 says that such a pair counts as one; A35 does not. Counting them as one there too would be a small addition, if you want it.
   - *A notice of an autopay that came while two months were open* is not recorded, so its failure leaves a later mark counted (X42, X69).
   - *An autopay that the biller canceled, already marked as paid* (the limit in A33).

## What changed

| File | Change |
| --- | --- |
| `records/records.ts` | `PaymentAttempt.endedSentOn`; `Overlay.confirmationNumber` and `Overlay.scheduleId`. All optional, all named in the codec |
| `ports/host.ts` | `HostOccurrence.originalDueDate`, optional |
| `engine/types.ts`, `state.ts` | The changes carry these fields. The first number and the first ID stay when a later overlay takes the place, and a mere notice does not undo a confirmation |
| `engine/month.ts` | `billerDue`: the one answer to "the biller's due date of this month". `autopaySpan`: the days on which a mark may be an autopay. `recordedFacts`: the marks that may be an autopay that failed. `enteredAgain` and `figuresOf` read those, and the twins of A35, with and without |
| `engine/months.ts` | Months in order of the biller's dates. `zerosFor`: a $0.00 from before the deferred day counts as one given again, for that month only. `onTwoMonths`: A35 |
| `engine/owner.ts` | `namedEntries`: a receipt or a correction finds an entry by its number or ID first. `markOf`: the mark of a live autopay. `withoutPayment` sets that mark aside when the receipt is checked. `resolveCorrection`: the mark is no second candidate, a bounce's own number rules no entry out, and A36. `resolveStatement`, `pastDueCycle`, `laterCycle` by the biller's date |
| `engine/decide.ts` | Gives the entry its number and ID; keeps the day the failure's email was sent; `refineUnit`, `statementChanges`, `noteClear` by the biller's date |
| `engine/relate.ts`, `combine.ts`, `app/types.ts` | The order of the months; the hand-over of two view fields |
| `package.json` | `test:short-histories` also runs the new search, so `--deep` reaches it |

**Readers that keep the date in force**, and why:
- *The check window's opening, the watch, the reminders* (`provisionalOpening`, `displace.ts`, `CycleState.dueDate`): A34 says so.
- *A window's close, five days after the due date* (`receiptCycle`, `resolveScheduled`): the same window; so "a receipt on a deferred month asks" stays.
- *The sort in `canonical.ts`*: only an order for storing, nothing rests on it.

## Rows and tests

| What | Where |
| --- | --- |
| The 43 rows, F and V, listed order | `rowsS87.ts`, `reviewCycle19.test.ts` |
| 87-41 to 87-43 in every order where a payment comes before its own return. None is lower than the biller's account | `reviewCycle19.test.ts` |
| The deferral rows again with October moved past November's due date: the same figures | the same |
| 188 older histories (S-85, S-86) read first and then deferred: no figure changes. Left out are histories with a later $0.00 past due, which A34 reads both ways | the same |
| The gaps the wrong repairs showed: a return within five days, one twin for one payment, a card bill's $0.00 | the same |
| The view and the engine agree after every step of each S-87 row; each new field left out in turn; the type refuses a view without them | `viewAndEngine.test.ts` |
| The drawn histories | `mailHistories.ts`, `mailHistories.test.ts` |

87-41 to 87-43 are the only rows without an act of the user. In those orders the September payment and October's bill stay first, so that the engine knows the month.

## The random search

Each history has four months. Payments are by hand or by autopay, whole or in two parts, with numbers or without. The draws cover late payers, marks before or after the receipt, a few marks on the wrong month, deferrals, failures, cancellations, returns with and without a number, second and third tries. Everything goes through `decide`. After every step the higher figures together are held against a biller's account that pays the oldest month first.

- `npm test` draws 4,000 histories (97 s within the whole run); `--deep` draws 40,000 (12 min 53 s, none unexplained).
- **None reads too low without a named limit worked from the history.** Counted in the 4,000, where a history can count under more than one:

| Limit | Histories |
| --- | --- |
| A bounce that fits several payments (X71) | 238 |
| An autopay marked as paid whose failure has not been told yet: nobody could know | 174 |
| A bounce whose number no record carries, of a numbered receipt (X69, X71) | 109 |
| An autopay that the biller canceled, marked as paid (A33) | 105 |
| A bounce of a payment BillTap has no record of (X69) | 59 |
| The failure of an autopay whose notice fitted several open months (X42, X69) | 55 |
| A receipt taken for an autopay whose failure had not been told yet (X42) | 4 |

- **Against the engine as it was before**, on the first 3,000 seeds: 246 histories unexplained, and 483 more where the run stopped because a bill went to the wrong month. Now none.
- It compares the total over the months, not each month.
- It found two defects in my own work, both repaired: a bounce with a conflicting number beside a marked email payment, and a failed autopay's mark that took the pair of a later payment.

## The weekly count

A weekly bill of $100, ten weeks, each payment marked by hand, nothing wrong. Payments on the due day, up to 6 days before it or up to 6 after it; marks before the receipt, the same day, or 1 to 3 days later; dated by the payment, by the day of marking or by the due date; with bills and without; every receipt, three of four, or every receipt with one mark in five forgotten.

| Run | Accounts | Weeks | Weeks that asked because of A35 |
| --- | --- | --- | --- |
| First (no forgotten marks) | 252 | 2,520 | 2 |
| Second | 1,512 | 15,120 | 2 |

All four are in accounts that pay at irregular times, 0 to 6 days before the due date or up to 6 days either side of it, so that two payments may fall a few days apart; both of the second run are in accounts that forget one mark in five. Where payments come on a steady day, or within 3 days of the due date, none asks. This was a count, not a permanent test.

## Wrong repairs

One at a time in a scratch copy, each against `reviewCycle19.test.ts` (61-31 is in `reviewCycle18c12b.test.ts`). All are caught.

| Wrong repair | Caught by |
| --- | --- |
| The number not kept | 87-11 to 87-16, 87-18 |
| Kept, lost at the next overlay | No row; the two tests "what an entry keeps of its emails" |
| A bounce's own number rules the entry out | 87-17 |
| The same for the email payment the entry is one with | No row; a test beside the rows, and the search in all ten lots |
| The autopay's receipt asks because of its mark | 87-08, 87-09 |
| The span cut to five days | 87-51 |
| The failure's own day left out | 87-03 |
| The day the failure's email was sent left out | 87-52 |
| A cancellation treated as a failure | No row: in 87-05 the mark is dated after the cancellation. A test with the mark before it |
| The past-due line by the date in force, everywhere | 87-21 to 87-25, 87-28, 87-29 |
| The same in one reader at a time (seven) | `resolveStatement`: 87-21 to 87-24, 87-28, 87-29. `noteClear`: 87-28. The other five by no row, each by a test beside them |
| A $0.00 before the new date counted as certain | 87-28 |
| The twin on the earlier month | 87-31 |
| Two twins for one payment, either way round | No row; a test beside the rows |
| The older month not read again after the return | 87-38 |
| The returned payment always put in the entry's place | 61-31 of S-85 |
| A payment ended within five days left out | No row; a test beside the rows |
| A payment ended long ago kept | 87-41, 87-44 |

## Where I went beyond the text

- **Two fields in the facts and the view** that the dispatch does not name: `maybeOne` (payments to read with and without) and `markedFrom` (an early notice's day). Without them BillTap's own reader could not give the engine's figures.
- **Pairing one to one** needed an order: an entry of the payment's own month goes first, and the mark of a failed autopay goes last. A payment split over two months counts as its whole amount.
- **A notice that names a marked payment** leaves an overlay with an ID and no status: it confirms nothing.
- **An assumed autopay that fails no longer ends the mark that pairs with it.** It is read both ways, as A33 has it.
- **The notice's day comes from a UTC time.** Before noon UTC the day before counts too, since it may have been evening where the user is.
- **87-43**: I assert $100 and that the receipt asks, as the ruling says. 87-15: that it asks and records nothing, not which card.

## Commands

| Command | Result |
| --- | --- |
| `npx jest`, before the work | 42 suites, 4,273 tests pass, 22 min 52 s with other programs on the machine |
| `npm run typecheck` | clean |
| `npm run check` | ok, 380 source files |
| `npx jest` | **44 suites, 4,484 tests pass**, 18 min 37 s. Your measurements shared the machine, so this is an upper bound |
| The new search with `DEEP=--deep` | 40,000 histories pass, 12 min 53 s |

## Not performed

- `--deep` of the older short histories and of S-86; only the new search ran deep.
- No change to BillTap: `originalDueDate` is a field for Phase 2. Until the host gives it, a deferred month goes by the date in force, as today.
- X39, X42, X43, X66, X67, X69 to X72 and X75 to X78 are untouched.
