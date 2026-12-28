# C18 resource stop after closing review C36

**NOT READY.** Re-entry 3. The stop is **resource exhausted**: deep review cycles, 36 of 36 (DC-14). DC-17 asks another independent review of any material correction, and none is left. Repair 4 is built and cleared at 9a63d7d. C12 (D-016 to D-018; Slice 5) is designed and tried on a throwaway build. C13 (Slice 6) is designed.

## Since STOP-22

- The owner chose to go on to the final review without a cleared scoped gate, once, for C12 (DC-17).
- Closing reviews C32 to C36 each returned good with targeted amendments. Everything of C32 to C35 is folded, with what the coordinator found himself (DIAGNOSIS 116 to 120).
- C36 (`07_CYCLES/C36.closer.md`): 2 High, 1 Medium. It read the balance rule as sound, its newest parts among it. In about 29,000 accounts of its own every false "paid" had a stated limit, or its finding 3, or a fault of the draw.

## C36's three findings, each run again by the coordinator and confirmed

| | What happens | Where it sits | Today's code |
| --- | --- | --- | --- |
| 1 | The first bill of a new account says that $100 is past due for a month BillTap does not list. The past-due email finds no month and is dropped. This month's payment reads paid, until the next bill | Which month an email belongs to. Not in C12 | The same |
| 2 | A verified "past due" email with no amount is dropped after a payment that never arrived. Paid, until the next bill | What a past-due email with no amount does (03, step 6). Not in C12 | The same |
| 3 | A payment recorded on a month whose bill is not out pays an older month and bounces. The older month reads paid. The money shows as owing on the later month | C12, rule 14: three uncommon forms. In the third the text asks and the trial does not | The same or worse |

Finding 1 rests on one thing not checked: that BillTap lists no month before a new bill's first one. The repository's own records don't say.

## The choice (DC-18)

- **A, recommended.** Words alone. State the three as known gaps on the owner's page and in C12. Findings 1 and 2 become tickets that block the release (X66, X67 proposed). Finding 3 goes into the next repair, X55, which changes the same rule and what is stored for it; it is to be finished before this slice closes. No rule changes, so no count is taken again. The final text then needs a fresh closing review: two more cycles, 36 to 38, so that a remark about words does not stop the work again.
- **B.** Repair all three now, so that BillTap asks. New rules in two other parts, new counts, and at least two more reviews. The two cycles of A are not enough.

## Counters

| Counter | Used and limit |
| --- | --- |
| Deep review cycles | **36/36, exhausted** |
| Assignments | 281/285 |
| Review returns | 36/40 |
| Impact rounds | 19/20 |
| Scoped re-gates | 36/36 (closed) |
| Repair 4 code review | 3/14, cleared |
| Integrated review | 1/15 |
| Outer S3 review | 18/31 |

## Also on the record

- The big test, 318,243 runs, was run in full on the final form of the trial while C36 read. It is the same run for run: 36 read paid with money owed, 88 too high, 20,813 ask. C36 asked for this outcome before the owner relies on the figures.
