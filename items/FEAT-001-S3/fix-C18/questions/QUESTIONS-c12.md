# Coverage map for the designer (c12: C10a-2 and C10d only)

Two research groups: Group 1 (M01-M05) centers on C10a-2, Group 2 (M06-M11) on C10d. Earlier entries, including C10a and withdrawn C10c, have no missions of their own here. Nothing below was checked against the repository.

## Entry × direction → missions

| Entry | Relies on | Depends on it | Competes with | Through time | Newly possible |
|---|---|---|---|---|---|
| C10a-2 | M01, M04 | M02, M03, M09, M10 | M04, M05 | M04, M11 | M03, M05 |
| C10d | M01, M06, M07, M08 | M02, M06, M09, M10 | M05, M10 | M08, M11 | M07, M09, M10 |

No direction is empty for either entry.

Two sub-questions have no mission:
- Shared-resource holders (type E), both entries: neither entry says it acquires a lock, connection or other exclusive resource.
- Migration of stored records: both entries describe computed values, and C10d says nothing new is stored. The claim is still tested, through reconstruction and replay in M11 and existing entry shapes in M08.

## Claims under test

| Entry | Claim in `CHANGE.md` | Missions |
|---|---|---|
| C10a-2 | The second opening is currently raised to the day after the latest counted paid date | M01 |
| C10a-2 | `watchEnds`, `watchEndsFor`, `windowOpens` and the claims using the correction end are unaffected | M01, M02 |
| C10a-2 | With no bill, key or next cycle the end is 35 days after the mark | M01 |
| C10a-2 | The only new refusal is an amount tie reached because of a later payment on the same cycle | M03, M04, M05 |
| C10a-2 | A statement read first never shortens the end below the due-derived one | M04 |
| C10d | Three comparisons exist, with `watchedAt` applying `watchEndsFor` to every claim | M02, M09 |
| C10d | `watchedAt` is read only by `namesReceived` and the reported-failure branch of `resolveReceived` | M02, M06, M09 |
| C10d | `emailClaims` has one other reader, `scheduledFacts`, and carries no binding revision | M06 |
| C10d | A candidate's `earlier` rule can be applied to a sibling interpretation | M06, M07 |
| C10d | Binding id and revision are present on every event's interpretation | M07 |
| C10d | `reportedFailures` carries kind, date and `dateMeaning` | M08 |
| C10d | `reportedFailures` never holds an earlier sender's correction that tied to none of its payments | M07, M08 |
| C10d | Number matching reads neither end nor sender | M03, M07, M09 |
| C10d | Cancellations, sent-dated claims and other meanings, the receipt's cycle and the 5-day allowance are unaffected | M02, M09 |
| C10d | Nothing new is stored and no decision context gains a field | M11 |

## Must stay true

| Requirement | Missions |
|---|---|
| "Arrival order never decides what happened to the money." (D-014) | M04, M09, M10 |
| Watch until the later of the next window opening and 14 days after the mark, at most 35 days | M01, M02 |
| One watch rule whichever is read first (NOTES A23 (3)) | M02, M09 |
| An earlier sender corrects only its own payments (03:133) | M03, M07, M09 |
| A verified failure that cannot be tied still alerts | M03, M08 |

## Where the text leaves the guarantee open

1. **"Reads no other payment."** C10a-2 removes the paid-date raise from the second opening only, and keeps the later of that and the ordinary end. If the ordinary end itself reads paid dates (M01), the title can mean either that the second opening reads no payment, or that the final end never varies with one. The second is stronger.
2. **"Never shortens below the due-derived one."** This can mean for a fixed next due date, or also when the statement creates the next cycle or changes its due date. In the second case the 35-day no-cycle value and the due-derived value both matter (M04).
3. **Missing next cycle.** C10a, as carried, says a missing bill, key or next occurrence uses W. C10a-2 says the end "stays" 35 days after the mark. M01 shows whether these are the same value.
4. **"Counts as the current sender's."** For a `reportedFailures` entry this can mean the sender was current when it was recorded, or is current when the receipt is read. They differ if the binding is revised in between (M08).
5. **An earlier sender's own payment.** C10d applies the ordinary end when an earlier sender gave either message. M09 separates the case where both came from the same earlier revision from the mixed cases.
6. **"One watch rule whichever is read first."** This can mean the same end date is applied, or that the final payment state and what the user sees are the same. M09 collects both.

## Product questions for the human

None from these entries as written. If M10 finds that a retry payment and a late receipt for the failed payment cannot be told apart between the two ends, whether to ask or relate automatically may become one; check the existing rulings first.
