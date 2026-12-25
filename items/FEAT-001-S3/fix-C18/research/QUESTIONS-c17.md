# Question map for the designer, round c17

For the designer only; researchers do not receive this file. Nothing in the repositories was read to write it.

New this round: **C13**, and **C12e** only where its amendment newly reaches. No missions were written for the other entries. The missions run at 9a63d7d, where C12 to C12e are unbuilt, so they ask what the built code does with the values and combinations the change would produce. They do not name the unbuilt symbols (`shownOwed`, `ownStated`, `note_stated`, `belowShown`).

## C13: entry → direction → missions

| Direction | What is asked | Missions |
|---|---|---|
| Relies on | "Today's tests" for number, amount and date; shape and supply of `reportedFailures`; failed host entries; when two records are one transfer | M01, M02 |
| Depends on it | `failed_after` with a scheduled attempt named first, mixed states and `paymentIds`; `R9.*`, `receipt_after_return`, its options and their money effects | M04, M06 |
| Competes with | Other sites joining receipt, failure and schedule; other operations that confirm or end the scheduled payment | M03, M05 |
| Through time | Six reading orders; a question left open; stale, repeated and replayed decisions | M03, M05, M06 |
| Newly possible | A scheduled payment left unconfirmed beside a receipt; owners naming live and failed records; a number that goes straight to the failures | M01, M04, M05 |

## C12e as amended: entry → direction → missions

| Part of the amendment | Relies on | Depends on it | Competes with | Through time | Newly possible |
|---|---|---|---|---|---|
| A figure bounds what is owed from below | M07 | M09, M11 | M11 | M12 | M09 (basis `balance` with no stored balance), M11 |
| Which figures count | M08 | M09, M11 | M08 | M08 (orders), M12 (joins) | M08 (a $0.00 first; equal amounts; user's amount; older notices), M11 |
| The date a send-dated return is tested against | M08, M10 | M10, M11 | M10 | M10 (statement read after the return), M12 | M10 (no stored balance) |

No direction is empty. Left out because c16 covered them and the amendment does not change them: the new change kind's exhaustive handling in general, and the single-statement cycle's stored record. M12 asks about storage only as it affects dated amounts.

## Claims under test

| Claim in `CHANGE.md` | Missions |
|---|---|
| C13: the order is stored-number ties, live and undone amount ties, failed attempts and reported failures, then the user's entries | M01 |
| C13: one live amount tie to a scheduled or assumed payment confirms it whatever failure also fits | M01, M03 |
| C13: a reported failure carrying the receipt's number is read only after the amount ties | M01 |
| C13: the outputs become `R9.ask` with `receipt_after_return`, or `R9.kept_as_evidence`, with no new relation, rule, card or stored shape | M04, M06 |
| C13: an accepted live payment's receipt, stored-number ties, and the C5, C10d and C10e results stay as they are | M01, M03, M04 |
| C12e: step 5 can be worked on any dated figure, not only the stored balance | M07 |
| C12e: the bound only raises, and `basis` can be `balance` where no balance is stored | M07, M09 |
| C12e: an own statement's amount, date and order are known well enough to find the earliest and the newest | M08, M12 |
| C12e: an amount the user gave can be told from a statement's | M07, M08 |
| C12e: `R6.failed.reopen` or `R6.open.alert` follows where a figure is still owed | M11 |
| C12e: an own statement that is not the first emits `payment_reopened` when the cycle goes from paid to owing | M11 |
| C12e: an ignored notice changes nothing that is owed | M08, M11 |
| C12e: single-statement cycles and replay are unchanged | M08, M12 |

## Requirements the entries must keep

| Requirement | Missions |
|---|---|
| "Arrival order never decides what happened to the money." | M03, M08, M10, M12 |
| A payment that stands and covers the bill keeps it from reopening (05 MN-04) | M07, M11 |
| A past-due amount is a claim about the balance on the statement date (03:161) | M07, M08, M10 |
| Processing the same statement again changes nothing | M08 |
| A question's staleness covers every cycle its answer can act on (DD-23) | M04, M06 |

## Points the entries leave open

Each reads more than one way in `CHANGE.md`. The research shows what the code does; the design should state which is meant.

1. **C13, several live ties.** The entry covers one live amount tie. It does not say what happens when several live payments and a failure all fit.
2. **C13, the number route.** "Goes straight to the failures" does not say whether the reported failure must still pass the amount and date tests, or what follows when it does not.
3. **C13, number held on both sides.** The number route excludes a stored attempt's number. It does not mention one carried by a host entry.
4. **C13, one transfer recorded twice.** The scheduled payment and the "failed" record may be the same transfer. The entry does not say whether they then count as two fits.
5. **C13, dates.** `failed_after` is given for every such receipt. C5 allows `failed_on_or_before` when all failure dates are on or after the receipt. The entry does not say which governs.
6. **C12e, equality.** A figure "not older than the balance" includes one of the same date. The entry does not say whether a larger same-date figure is meant to override a balance above $0.00.
7. **C12e, equal amounts.** A later statement that repeats the earliest amount is left out. After a payment, that repeat could also be a true figure for what is left.
8. **C12e, two earliest statements on one date.** The entry excludes amounts "given on that earliest date", but does not say which one the notices' age is measured from if a later join adds an earlier statement.

## Strength of guarantee

- **C13:** "does not confirm by amount alone" could mean only for the failures supplied at that moment, or in every reading order. If the failure is read after the receipt has confirmed the scheduled payment, only the second meaning requires that decision to be revisited (M03).
- **C12e:** "never owes less" could apply to the computed view only, or also to every outcome, card and closure that reads what is owed (M09, M11).

## Product questions for the human

None is needed before research. Points 1 and 7 could become product choices if neither the specs nor an existing ruling settles them.
