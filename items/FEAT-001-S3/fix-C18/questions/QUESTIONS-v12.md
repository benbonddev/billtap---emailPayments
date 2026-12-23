# Questions for the designer: round v12, RAISE-C12-1

For the designer only; researchers do not receive this file. Missions cover `in/RAISE-C12-1.md` alone. `SOURCE.md` was context, so findings F1 to F6 have no missions here. Nothing below was checked against the code.

## The outcome and its identity

- **Outcome a consumer observes:** what a cycle still owes (and so whether it reads as settled), and which payments are recorded as failed.
- **Identity:** one payment, on one cycle occurrence, and one verified correction about it. It is not an endpoint, a row or a file.

## Sorted source and coverage

### Observed (testimony, at commit `5dd6878`)

| Source statement | Missions |
|---|---|
| $100 return effective Nov 2, then $50 return effective Nov 3: both payments marked failed, final remaining $200 | M06 |
| $50 return effective Nov 3, then $100 return effective Nov 2: only the $50 payment marked failed, the later proposal has no financial changes, final remaining $100 | M06, M11 |
| Host read, schedule, statement date, amounts and effective dates were the same in both runs; only observation order changed | M06, M09 |

### Requirement and authority

| Requirement | Authority cited by the raise | Missions |
|---|---|---|
| Arrival order must not decide what happened to the money | spec `03-Decisions-and-scheduling.md:21` | M13 (text and scope), M06, M07, M09 (behavior) |
| The same rule as the handoff's R2 | `08_HANDOFF.md:214` | M13, subject to the reference problem below |

### Code claims

| Claim | Missions |
|---|---|
| `src/engine/relate.ts:135` raises the provisional opening using the latest counted payment in the combined result | M02, M04 |
| `src/engine/owner.ts:640` selects that endpoint for current-revision, payment-dated failed/returned amount matches | M01, M02, M05 |
| `src/engine/combine.ts:125` excludes failed host payments from counting | M03 |
| Applying the $50 return removes its Nov 1 date from the endpoint calculation | M03, M06, M07 |
| Ordinary window for the Oct 10 payment ends Oct 24; provisional opening is Nov 15 − 21 days = Oct 25; the day-after floor gives Nov 2 while the Nov 1 payment counts | M02, M04, M06 |
| After that payment fails, the endpoint is Oct 25 | M02, M06 |
| No governing ruling authorizes the exception | M13 |

### What must stay true

The raise lists no separate invariants. The behavior around it is covered so a repair can preserve it: other consumers of the same bounds (M12), adjacent cycles and ambiguous matches (M04, M12), replay (M10), pinned tests (M14), and statement/failure order under D-014 (M06, M07).

### Acceptance cases

| Case | Missions |
|---|---|
| Both delivery orders of the raise's two returns | M06 |
| The wider class: other correction kinds, payment kinds, operations and longer sequences | M05, M06, M07, M12 |

### No code question

- **"The design is wrong", not "incomplete implementation":** a classification of the plan. The code facts beneath it are in M01 to M04.
- **C10a's disclaimer (`08_HANDOFF.md:813`) does not justify the result, and C10a is a technical proposal (`:815`):** a judgment about the design text.
- **The design must reopen before Slice 4:** a process consequence, not a code fact.

## Claims under test

- **Suspected explanation:** the correction endpoint depends on which payments currently count, so applying one correction changes the endpoint used for the next. M02, M03 and M07 test the dependency. M01, M05 and M09 cover paths the explanation does not name.
- **Proposed remedy:** revise C10a's endpoint contract. The raise gives no replacement formula. M08 establishes which facts survive a status change, and M12 and M10 what else reads the bound.

## Strengths of guarantee left open

"Arrival order must not decide what happened to the money" could mean, from narrowest to broadest:

1. The same two verified corrections give the same final payment statuses and remaining amount in either order.
2. That holds for any number of corrections of any kind on one cycle.
3. That holds for any mix of events, including receipts, statements, schedule changes and host reads.
4. Cards, evidence and recorded decisions match as well as the money.
5. Results may differ at first but converge once all events are read, which would need something to reconsider earlier decisions (M09).

A separate reading is that an order may produce a question instead of an automatic change, but never a silent non-match. M11 and M13 bear on whether the texts allow that.

## Product questions only the human can answer

Hold both until M13 reports; the governing texts may already settle them.

1. How late may a return or failure take effect and still be applied automatically to a payment from the earlier cycle, once the next cycle may have opened?
2. If a correction fits a payment by amount and payment date but takes effect after that limit, should the user be asked, or should it only be kept as evidence?

## Notes on the inputs

- **Handoff reference.** The raise cites C10a and R2 at `08_HANDOFF.md:793`, `:813`, `:815` and `:214`. `CONTEXT.md` mounts an `08_HANDOFF.md` fixed at `f91b06b`. I did not check whether that is the document the raise cites; if C10a belongs to this fix's own handoff, it is withheld from researchers. The missions therefore do not mention C10a, and M13 can confirm R2 only if the mounted copy contains it.
- **Revision.** The raise was confirmed at `5dd6878`; research runs at `baa5d7c`. I did not compare them. M06 reproduces the history at the current revision, and the raise's line numbers may not match.
- **Inferred setup.** M06 states two values the raise does not give outright: a $200 cycle amount, inferred from both final remainders, and Nov 15 as the date behind the following cycle's provisional opening, inferred from the "minus 21 days" arithmetic. It also assumes both payments are host payments and that the corrections carry no confirmation number, inferred from the raise's evidence. The cycle's own due date is not given. M06 asks for the literal setup used.
