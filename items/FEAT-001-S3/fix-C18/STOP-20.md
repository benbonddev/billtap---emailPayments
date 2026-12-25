# C18 resource stop after scoped re-gate 24

**NOT READY.** Re-entry 3. The stop is **resource exhausted**: scoped re-gates, 24 of 24. Repair 4 is built and cleared at 9a63d7d. C12 (D-016, Slice 5) is designed and tried on a throwaway build, and not cleared in its present form. C13 (X28, Slice 6) was cleared at gate 252 and has not changed since.

## Since STOP-19

- Gate 237 cleared C12. Closing reviews C27, C29 and C30 each found something real; C30's finding brought X60 and X56 (a) into the rule. Gate 252 cleared that form and C13.
- C31 (High): under a $0.00, a first statement that already says what is left had its earlier payment taken off twice.
- Gates 254 to 257 are four checks of that one question: **which payments does a statement's amount already count?** 254: the exception for an early payment was too wide. 255: a statement that crossed a payment. 256: the exception against what other statements show; an undated amount; payments posted out of order. 257: a new charge's own payment that crossed; a payment recorded a day after the statement that counts it.
- All are folded (DIAGNOSIS 91 to 95). No fresh reader has judged the fold of 257.

## Counters

| Counter | Used and limit |
| --- | --- |
| Scoped re-gates | **24/24, exhausted** |
| Assignments | 257/265. 258 is the stop assessment |
| Impact rounds | 17/20 |
| Deep review cycles and returns | 31/33 and 31/40 |
| Repair 4 code review | 3/14, cleared |
| Integrated review | 1/15 |
| Outer S3 review | 18/31 |

## Ready to run next

One scoped re-gate on APPROACH.md's delta, then closing review C32. The trial build is `../evidence/v12/candidate-c12.patch` with `candidate-c13.patch`: 1432 tests with the two lists of changes that change on purpose.
