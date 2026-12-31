# Slice 5: rulings on code review 2

2026-12-31, under DC-22 and D-022. `C18-S5-REVIEW-2.md`: **not cleared.** All that review 1 asked for is repaired but for a part of F3 and one form of G1. Two repairs that only saved a question or a tap (C4, F9) had each opened a hole. The design need not be reopened.

| | Class (D-022) | Ruling |
| --- | --- | --- |
| **R1.** An answer on the day of another month's email stops the engine | Correctness defect within supported functionality | **Repair now.** An answer is worked out only from answers given before it, so each step goes to an earlier day. Two answers of one day end too. No later email of the bill may fail for a stored answer |
| **R2.** C4 makes October read paid | Regression of this work | **C4 is taken out,** not mended. It saved one question after a skip, and its rule needs a second condition to be safe: a growing exception for a convenience. The question of deviation 3 stays as review 1 saw it. C4's history joins FEAT-003 (fewer questions) as one to do well later |
| **R3.** A same-day reminder hides a dated notice | Regression of this work | **Repair now,** as tried: a kept reminder counts only for another reminder. F9 stays: the same email read twice must change nothing |
| **R4.** F3 after the user's own answer | Correctness defect within supported functionality | **Repair now.** Ruling 2's sentence for F3 reads: only what came back after *the newest figure that says what that month owes, the user's own answer among them* |
| **R5.** A gate entry written another way | Correctness defect of the gate | **Repair now:** an entry of the `gates:` list that doesn't start with `- gate: ` stops the gate |
| **R6.** Tests | | Answers on the day of an email, and two on one day, join the short histories. R2's history is a row. Both `--deep` predicates are narrowed if a line each does it |
| **R7.** Two reminders, then a dated bill: $100 as certain | Usability; errs to owing | Not now. Noted in CHIPS |

**X75 as a class of the deep search** is agreed: a known defect of its own ticket (BUG-009, second form), older than the slice.

**BUG-008 can close** (both reviews). BUG-007 closes when R5 has been reviewed.

The next review reads these repairs and Slice 6 together.
