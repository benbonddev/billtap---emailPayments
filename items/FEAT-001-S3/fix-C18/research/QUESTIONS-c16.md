# Questions map for the designer: round c16, C12d and C12e

For the designer only. Researchers do not receive this file. Missions cover C12d and C12e only; C12 to C12c and all earlier entries are history.

## Limits of this round

- **C12 to C12c are unbuilt at `9a63d7d`.** No mission can show how C12d or C12e behaves on top of them. The missions establish the built base. Anything resting on `shownOwed`, `figuresAsOf`, `givesFigure`, the $0.00 rule of C12 or the C12b amount order stays a design claim until built.
- **Names left out of the missions.** `ownStated`, `note_stated`, `shownOwed` and `belowShown` come from the candidate, and naming them would disclose it. `pastDueFacts` and `pastDueChanges` are left out too, because the entry does not say whether they are built. M14 reaches those jobs by rule name.
- **No repository was read** in writing these missions, as the skill requires. Every symbol comes from `CHANGE.md` and is unverified.
- **Sources not supplied.** The texts of closing reviews C29 and C30, and of X60 and X56 (a), are not in `in/`. Whether C12e answers X60 and X56 (a) was not examined.

## C12d: a closure and the payments it reflected

| Direction | What the entry puts in question | Missions |
|---|---|---|
| Relies on | A closure has a date and a known origin; a payment has reliable effective and end dates; the add-back list admits the right payments; the three changes apply together | M01, M08, M09, M16, M15 |
| Depends on it | Readers that treat closed and settled-on-a-balance differently; cards, effects and views after Correct and after a $0.00 statement | M03, M04, M05, M06, M18 |
| Competes with | Other writers of the closure, balance and hold; other claims and cycles in the same email; user actions | M02, M10, M20 |
| Through time | The payment changes again; the email is repeated; the order differs; an existing closure is replayed or moved | M10, M17, M19 |
| Newly possible | Settled, unclosed, basis `balance`; hold ended without a closure; Correct carrying closure and balance changes; open cards on that cycle | M03, M05, M06, M16, M21 |

No direction is empty.

## C12e: the newest shown figure is the balance

| Direction | What the entry puts in question | Missions |
|---|---|---|
| Relies on | Statement dates and their order; the amount's giver; a second own statement's meaning; the first own statement read by step 4; canonical sorting | M07, M11, M12, M13, M15, M17 |
| Depends on it | Every reader of the balance, expected amount, basis and remaining amount; the rule chosen for a failure or notice; consumers of a new change kind and of the alert | M03, M04, M07, M13, M14, M16, M18 |
| Competes with | Other writers of the same figures; notices and own statements on one date; user amounts; moves and joins | M02, M12, M14, M17, M20 |
| Through time | Repeated and reordered statements; stored states without the new field; replay; writers that must mirror `applyChanges` | M11, M17, M19 |
| Newly possible | An older statement that writes; a change alone in its list; basis `balance` with no kept balance; an own statement that announces a reopening; a closed cycle left owing; a cycle change that leaves its facts the same | M06, M11, M16, M18, M19, M21 |

No direction is empty.

## Reliance and preservation claims under test

| Claim in the entry | Missions |
|---|---|
| C12d: outcome, card and effects of both paths remain | M04, M05, M18 |
| C12d: closures with no such payment remain | M01, M04, M05, M09 |
| C12e: a $0.00 that wins keeps C12's rule | M07 (built base only) |
| C12e: C12b's amount order remains | M11, M12 (built base only) |
| C12e: step 4 still reads the first own statement | M13, M15 |
| C12e: single-statement change lists and records remain | M11, M16, M17 |
| C12e: replay remains | M19 |
| C12e: `R6.failed.reopen` or `R6.open.alert` in place of `R6.failed.correct` | M04 |

## Points the entries leave open

These are readings to settle in the design, not findings about the code.

1. **Overlap with C12c.** C12c's amended "After" already says a dated statement closure becomes its $0.00 balance once a payment it reflected has ended, at Correct and when a $0.00 statement is read. C12d's "Before" says neither happens. State which text governs and what C12d adds.
2. **Which closures C12d covers.** "Before" says a dated *statement* closure; "After" says *the closure*. It does not say what happens to a user's closure or an undated one.
3. **"Already ended".** For the $0.00 statement, the entry does not say whether the payment must have ended after the statement's date, or only before the statement is read.
4. **Which cycles.** `zeroStatementChanges` may serve cycles other than the statement's own. The entry does not say whether C12d applies to those.
5. **A payment that ends and is later restored.** The entry does not say whether the $0.00 balance stays or a closure returns.
6. **Missing dates in C12e.** The order is by date and then larger amount. The place of a kept balance with no readable date is not given.
7. **Same date in C12e.** Larger amount wins, so an amount above $0.00 beats a $0.00 of the same date. Check this against D-013's same-figure rules, which C9 applies.
8. **The user's amount.** The entry does not say whether a later own statement's figure outranks an expected amount the user gave.
9. **A repeated first amount.** A later statement equal to an amount on the earliest date is not a shown figure. The entry does not say what is owed when a payment stood between the two.
10. **Minimum due.** C12e keeps own amounts only. It does not say whether a minimum due on the same statement is left to C12b.

## Strengths of guarantee the entries could mean

- **C12d title, "stands only while":** either no such closure ever exists after any operation, or only the two named paths convert it. M02 and M10 show the other operations that could matter.
- **C12e, "the newest figure is the balance":** either for every reader of a balance, or only inside `combineFacts` and the named past-due readers. M03 and M13 list the readers.

## Questions only the human can answer

None now. One may arise from M15: if the governing text does not say whether a second own statement's amount is a new total or what remains after payments, that is a product choice for the owner.
