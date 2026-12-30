# S-85: result (writer B)

All figures were worked by hand from `rules/`. No source code was read and no engine was run. Nothing was committed.

## Files (in `wB/out/`)
Base records and event notation are defined once, in `S-85a.inputs.md`.

| Inputs | Results | Rows of `ACCEPTANCE.md` | Row lines |
| --- | --- | --- | --- |
| `S-85a.inputs.md` | `S-85a.md` | (58) to (62) | 155: (58) 28, (59) 15, (60) 50, (61) 39, (62) 23 |
| `S-85b.inputs.md` | `S-85b.md` | (63) to (67) | 94: (63) 18, (64) 11, (65) 11, (66) 19, (67) 35 |
| `S-85c.inputs.md` | `S-85c.md` | (68) to (71), (34) | 130: (68) 19, (69) 32, (70) 51, (71) 20, (34) 8 |
| `S-85d.inputs.md` | `S-85d.md` | (72), (73) | 106: (72) 25, (73) 81 |

S-85 total: 485 row lines. A line is one named variant in an inputs table; a few names cover `a/b` variants on one line.

## Differences from `ACCEPTANCE.md` (my figure kept)
1. **(59)** "with $0.00 of Nov1 before the return: asks, 0 or 15000". This holds only if the $0.00 is the next cycle's (59-13b). If it is K's own, the rules give 0..5000 (59-13a). The row should say whose it is.
2. **(60)** "without the second statement: the same". K is the same, but the next cycle then owes 10000, not 0 (60-35). No difference if the row means K only.
3. **(64)** three payments and an answer: the row says "the next 0, and on the bill that varies 0 or 10000". By rule 14 the next is 0..10000 on the fixed bill too (64-07), as in the matching case of (70). If the last clause means K, only "the next 0" differs.
4. **(65)** card on Nov11, "the next, 10000": fixed bill only. On the varying bill the card names it with no amount (65-11).
5. **(67)** "Beside an older balance ... 5000", for every kind: on the varying bill 67-26a is 5000..10000 (rule 7).
6. **(34)** control "B standing: 0 and settled": fixed bill only. The varying bill gives 0..10000 (34-05).
7. **(73)** "returned Oct18 with a notice of Oct22: the same": the next is 0..10000 only if N's Nov1 statement has no past-due line. With "0 past due" it is 0 (73-64b).

The other figures I worked agree. (68), (69), (70) and (72) have none that differ.

## Unsettled, or a judgement call to confirm
- **Skip followed by a repeated figure** (73-54 to 73-57 K column, 73-59, 73-75): K stays 0 as the rows say, but the rules do not say so outright. Rule 9 alone would give 0..10000. Confirm before these are used as tests. The next month's figures do not depend on it.
- **60-37:** the next cycle is 8000; whether 7000 is also a reading is not settled.
- **60-33c:** K 0, but rule 13's two phrases could be read apart for a next-month payment dated before this month's due date.
- **62-18:** in orders with only one payment read before the notice, the rules do not define whether "later payments had answered it" means they cover the whole notice. On that reading K is 0..6000.
- **66-11:** the next month's figure is not stated by the row and I did not work it.
- **71-11:** the row states the fixed bill only. By rule, the varying bill also gives K 0.
- **Reminders (rule 2):** I read a reminder as adding no new-charge reading only when a real reading leaves its amount, or would with later payments left off; otherwise the email by itself is real beside them (note at the end of `S-85b.md`; 67-04, 67-16, 67-20, 67-22, 68-03).
- **Brief rows:** where a row leaves a history open, the choice made is listed at the end of `S-85c.md` and `S-85d.md`. The most consequential: the "older month's bill again" rows of (73) need K's Oct1 bill to print "$0.00 past due", or K stays 10000 (control 73-12x).
