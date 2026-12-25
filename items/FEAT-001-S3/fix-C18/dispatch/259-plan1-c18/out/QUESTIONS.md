# Coverage map for the designer, round c18

For the designer only. Do not pass this file to a researcher: it names the change.

**Scope.** Missions cover the entry "C12. What a cycle owes is worked under every reading its own statements allow; two figures ask" and nothing else. C1 to C11 are built, C13 was covered in round c17, and both are context. The older "new this round" labels on C7a, C7b, C10a-2, C10d and C11 were read as history, as the file's third line says.

**Method.** No repository was read: the skill leaves discovery to the researcher. Every statement C12 makes about the present code is therefore a claim under test, including its "Before" and "Unchanged" lines. Identifiers in the missions come from CHANGE.md alone and are unchecked. The missions tell the researcher to report any that do not exist.

**Names kept out of the missions**
- Because they are new, and would show the change: `balance.ts`, `atLeastCents`, `shownOwed`, `ownStated`, `note_owed`, `note_stated`, `figuresAsOf`, `amountKind`, `figuresShown`, `balance_check`, `balance_is`, `balance_unconfirmed`, `balanceQuestion`, `balanceAnswer`, and `statementDate` as a field of `expected` or `minimumDue`.
- Because CHANGE.md does not say whether they exist: `set_balance_assertion`, `clear_closure`, and the effects `payment_failed`, `payment_reopened` and `payment_needs_review`. M07, M09, M15 and M21 ask for the whole class each belongs to, so any that exist will be listed.

## Entry → direction → missions

### (a) What is owed

| Direction | Missions | What is asked |
|---|---|---|
| Relies on | M01, M02, M05, M06, M13 | today's arithmetic; which payments count; `statementDateOf`; `sets`; `owedCents` and `amount.kind`; how complete the host's rows are; links |
| Depends on it | M03, M12, M19, M21 | every reader of the figure and of `settled`, to the final consumer; the application's view; cards; effects |
| Competes with | M04, M15 | other deciders of the amount owed or the paid state; closures that override the arithmetic |
| Through time | M02, M11, M17 | endings after a date; replay; arrival order and repeats |
| Newly possible | M01, M03, M05, M06 | what each reader does for each pair of `remainingCents` and `settled`; cycles with no known amount; varying amounts; a linked entry that is not listed |

### (b) What is kept

| Direction | Missions | What is asked |
|---|---|---|
| Relies on | M07, M08, M09 | the origin of stored amounts; the record's shape; how changes are applied |
| Depends on it | M08, M10, M11, M12 | canonical form; equality tests; `holdsEmailState`; moves; replay; `EmailCycleFacts` and `EmailCycleView` |
| Competes with | M07, M10 | every writer of the same amounts, the user included; the merge of two records |
| Through time | M10, M11, M17 | redaction and removal; shapes already stored; the claim that no such record is stored; what survives each step |
| Newly possible | M08, M09, M13 | absent, empty and unlisted fields; writes from an older statement; the change list and record of a single-statement cycle |

### (c) Closures and notices

| Direction | Missions | What is asked |
|---|---|---|
| Relies on | M13, M14, M15 | `zeroStatementChanges`; the notice rules; the state each closure test is worked on |
| Depends on it | M03, M14, M15, M21 | readers of a closed cycle; readers of `contradicts`; effects by outcome |
| Competes with | M07, M15 | other writers of the balance and the closure |
| Through time | M15, M16, M17 | a payment that ends after the closure; late amounts and notices; order |
| Newly possible | M14, M15, M21 | a notice that moves no balance; a closure replaced by a balance; a statement that takes a paid cycle to owing |

### (d) The question

| Direction | Missions | What is asked |
|---|---|---|
| Relies on | M16, M18, M19, M20 | the states before and after a proposal; what a correction always changes; how cards and answers work |
| Depends on it | M11, M19, M21, M22, M23 | everything that must agree on cards, actions, reasons and effects; replay; public exports |
| Competes with | M18, M19, M20, M21 | other cards and effects of the same decision; an earlier card on the same cycle; answers and emails writing one record |
| Through time | M11, M19, M20 | replay of the added parts; stale cards; an answer given after the cycle changed |
| Newly possible | M03, M07, M20, M22 | "ignore" with a change; two reasons; a balance the user wrote; an unsettled cycle that may owe nothing |

**No direction is empty for any part.** One question is narrower than its direction: "through time" for (d) has no interruption or retry mission of its own, because the entry adds no asynchronous step or store of its own. M11 and M20 cover replay and late answers.

## Reliance claims and what must stay true

| Statement in C12 | Missions |
|---|---|
| Which payments count | M02 |
| `statementDateOf`; `sets` | M02, M13 |
| BillTap's `owedCents` and `amount.kind` | M05 |
| The host read lists every entry of the occurrences it names | M05, M06 |
| No stored record of these kinds yet (DF-01) | M11 |
| S6's writer mirrors `applyChanges` | M09 |
| No built reader of `CombinedCycle` outside `src/engine` | M03 |
| "A late failure notice for one payment never reopens a bill that another payment covers" (05 MN-04) | M16, M17 |
| "Arrival order never decides what happened to the money" (03:21) | M17 |
| "A past-due email never closes a bill" (05 MN-01) | M14, M17 |
| "Processing the same statement again changes nothing" (03:161) | M13, M17 |
| "When rules cannot decide, BillTap asks a one-tap question. It never guesses." (00) | M17, M19 |
| 07's example with $20 past due | M17 |
| Replay gives the same outcome, rule, facts, cards and changes | M11 |
| Every single-statement cycle's change list and stored record | M09, M13 |

## The dispatch's points of attention

| Point | Missions |
|---|---|
| Every reader of what is owed and of settled | M03, M04, M12 |
| Who may write a balance, and what readers assume about its origin | M07, M20 |
| Card kinds and action kinds | M19, M20 |
| Effects and their priorities | M21 |
| One reason per decision | M22 |
| Links to an entry of the user's, and the entry gone | M06, M05 |
| The stored shape of a cycle, and replay | M08, M10, M11 |

## Ambiguities in CHANGE.md

Each can change what is built or what a report has to settle. Those marked **(conflict)** read as inconsistent.

**What is owed**
1. **(conflict)** The pairing of payments and the totals. A link to an unlisted entry is now read as no link, yet `countedPayments`, `flaggedPayments` and `totalsCents` are listed as unchanged. Reading the link as absent could change how an email payment is counted.
2. **"The host read does not list."** It is unclear whether this covers only an entry missing from an occurrence that was supplied, or also one on an occurrence that was not. The reliance claim covers only the occurrences the read names.
3. **The five days.** A matching statement may choose among payments within five days "either way"; a statement standing by itself only among those "in the five days up to it". Is that difference intended, and is the fifth day itself inside?
4. **The first statement.** "The first is the bill" does not say whether payments near it give two readings, as they do for a later one that stands by itself.
5. **Statements of one date.** They are read "in date order", with no order given for equal dates. Part (b) picks the larger amount for storage, but part (a) does not say which is the first.
6. **More than two readings.** Several near payments or several statements can give three or more figures. Only the lowest and highest are kept, so a true middle figure would never be offered.
7. **"Today's figure"** as the upper bound under a $0.00. It presumably means the arithmetic at 9a63d7d, which would then have to stay in the code beside the new one.
8. **"The largest payment the cycle took."** It does not say whether payments that later failed, or the user's own entries, are included.
9. **"Such a notice lowers nothing."** It is unclear whether "such" means only a notice not older than the balance, or every notice in `shownOwed`.

**What is kept**
10. **`ownStated` "present once `expected` alone does not tell it".** The exact condition is not given (a second statement, a $0.00, an amount the user gave, an undated one). The promise about single-statement records depends on it.
11. **`shownOwed`** takes past-due amounts "on a notice one of the three rules decided". A past-due amount on a statement (C10's path) is not mentioned either way.
12. **`EmailCycleFacts`** gains two required fields but is missing from the "Where" list, and the values of `amountKind` are not given.
13. **A move** "joins" the two sets, but the entry does not say which `expected` or `minimumDue`, with its new date, wins when both records have one.

**Closures and notices**
14. **"One that a shown figure ranks above moves no balance."** "Ranks above" is undefined: newer, larger, or one and then the other.
15. **"Raises what is owed"** for `contradicts` does not say which of the two figures has to rise.
16. **"Unchanged: a closed cycle"** in (a), while (c) turns some closures into a $0.00 balance. The likely reading is that the arithmetic of a cycle still closed is unchanged.

**The question**
17. **"Did not have those two before."** If any change in either figure counts, an ordinary payment that lowers both raises the card again each time.
18. **Several cycles in one proposal.** "One card" may be one per cycle or one per proposal.
19. **Effects when the lower figure is above $0.00** are not stated. The likely reading is that they stay as the higher figure gives them.
20. **`payment_needs_review` "in place of or beside"** the effects of a statement or other claim does not say which applies when.
21. **`still_paid` and `not_yet` on the new card.** Only an amount and a date are given to `balanceAnswer`, so what these two actions write is not stated.
22. **`set_balance_assertion`** is named only in `balanceAnswer`. It is not said to exist, and it is not among the "two new change kinds". Nothing is said about how later emails treat a balance the user wrote.
23. **"A second reason"** does not say whether the decision's shape already allows two, or in which order they stand.

## Questions only the owner or designer can answer

- Whether the user should be offered a figure other than the two extremes when more readings exist (6).
- How often the same cycle may ask again (17).
- Whether a balance the user confirms outranks a later or an earlier-dated statement (22).
