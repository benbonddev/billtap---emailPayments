# C18 resource stop after gate 185

**Lifted 2026-12-23** by OWNER-2026-12-23.md: Drop; re-gates 8, assignments 196.

**NOT READY.** Re-entry 3. No approved design. No source has changed since baa5d7c. The stop is **resource exhausted**: scoped re-gates 6 of 6. It carries one owner decision, DC-8.

## What was settled in this session

- C12-1 is reproduced and explained: the correction end's payment floor reads other payments, so what happened to them moves it.
- X35 was found: repair 4 gave the later end to a stored payment but not to a receipt read after its return or beside it. One receipt and its return leave $100 or $0 owed by reading order. The fix, one function for three readers (C10d), stands under every review since.
- Three gates (182, 183, 185) returned incomplete. Triage 16 narrowed the repair; gate 185 showed that no way of reading the floor makes it free of order, because a payment not recorded cannot be read.
- X42, an older P1 in the ordinary watch end, is separated and ticketed.
- 185-2 is owed: a failure from an earlier sender in the same email must keep that sender's limits.

## Counters

| Counter | Used and limit |
| --- | --- |
| Scoped re-gates | **6/6, exhausted** |
| Assignments | 186/191, the stop assessment included |
| Impact rounds | 11/14 |
| Problem research, question set v12 | 1/7 |
| Deep review cycles and returns | 12/22 and 12/40. No closer has run in this re-entry |
| Repair 4 code review | 1/14 |
| Outer S3 review | 18/31 |

## Ready to run after DC-8

1. Apply the answer. Drop: remove C10a's third step and C10c, keep C10d with 185-2, rework C18-10u to 10aa, declare the three S-77 rows. Keep: C10c as in DESIGN.md, C10d with 185-2, state the limit and its proof cases.
2. Gate, closer C13, freeze.
3. The scenario supplement for S-77 and the new cases, by an independent writer and reviewer.
4. Build in repair 4, full validation, code review 2/14. Then the integrated review, outer cycle 19 and verification.

`../evidence/v12/candidate-floor-as-paid.patch` is a throwaway build of the "keep" form, for evidence only. `../evidence/v12/arrival-orders.cjs` prints the counts DC-8 quotes for the built engine.

## Settled without the owner

None in this session's triages (14 to 17).

## Assessment 186

Verbatim in SCOPE.md, Triage 17.

## DC-8: The payment floor in a return's matching window, and the gate limit

When a return notice has no confirmation number, BillTap ties it to a payment by amount, inside a window after that payment. Repair 4 made two changes to that window. A statement can no longer shorten it, which D-014 needs. It was also stretched to the day after the latest payment on the same bill cycle: the payment floor.

Example: October owes $200. $100 paid Oct 10, $50 paid Nov 1. The $100 is returned Nov 2, the $50 on Nov 3. Truly owed: $200.

- **Drop the floor (recommended).** October shows $100 owed in all 24 reading orders, with a payment-failed alert, as before this repair. Always the same answer, and wrong for a return this late. A return by Oct 25 is handled correctly in every order. One order difference that repair 4 had closed comes back, as it was before: when the $50 payment settles October (owed $150) and only the $100 is returned Nov 2, October shows $100 owed if the return is read before November's statement and $0 if after. The late cases move to X42.
- **Keep the floor.** $200 in 10 orders and $100 in 14. Right more often and never worse than dropping it, but the answer depends on which email is read first. The owner would be accepting an exception to "Arrival order never decides what happened to the money" (03:21) that this repair introduces.

Either way the re-gate limit has to rise to finish: from 6 to 8, and total assignments from 191 to 196. 186 are used. The remaining design work is one gate and one closing review; the rest is margin. No other limit changes.

X42 is a separate P1, older than this repair: other late corrections can also leave a returned payment counted, by reading order. It is ticketed for the queue. Its design will need the owner's answer to whether an alert already raised may be decided again when a payment arrives later. It blocks nothing here.
