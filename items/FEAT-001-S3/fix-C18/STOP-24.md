# C18 resource stop after closing review C38

**NOT READY.** Re-entry 3. The stop is **resource exhausted**: deep review cycles, 38 of 38 (DC-18). The owner asked that any material correction get another independent review (DC-17), and none is left. Repair 4 is built and cleared at 9a63d7d. C12 (D-016 to D-018; Slice 5) is designed and tried on a throwaway build. C13 (Slice 6) is designed.

## Since STOP-23

- DC-18's five conditions are done (DIAGNOSIS 121).
- C37 (dispatch 282): good with targeted amendments, three Medium, no rule changed. Folded (DIAGNOSIS 122).
- C38 (dispatch 283, `07_CYCLES/C38.closer.md`): good with targeted amendments. One High, three Medium.

## C38's four findings, each run again by the coordinator and confirmed

| | What happens | Where it sits | Today's code |
| --- | --- | --- | --- |
| 1, High | A past-due notice says that $100 is owed. Three days later the biller sends its usual reminder, with no bill date. BillTap drops the notice and says paid | C12: a sentence on which notices count, against rule 2 | **Right.** The new rule makes it worse |
| 2 | The user marks $100 as paid; the biller's receipt says $60. BillTap asks, and says paid meanwhile | Not in C12. A form of X71 | The same |
| 3 | Money paid beyond one month's bill had paid the next two months. One payment bounces, and the user skips the first month. All read paid | C12, rule 14: the money counts for both | Worse or the same |
| 4 | A card's bill that prints only a minimum due is dropped, and the month reads paid | Not in C12. A form of X72 | The same |

## Counters

| Counter | Used and limit |
| --- | --- |
| Deep review cycles | **38/38, exhausted** |
| Assignments | 283/285 |
| Review returns | 38/40 |
| Impact rounds | 19/20 |
| Scoped re-gates | 36/36 (closed) |
| Repair 4 code review | 3/14, cleared |
| Integrated review | 1/15 |
| Outer S3 review | 18/31 |

## Lifted

The owner raised the cycles to 40 on 2026-12-28 (DC-19, `../OWNER-2026-12-28b.md`).
