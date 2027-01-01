# Ruling 5: code review 9 of X55 and X68 (the coordinator, 2027-01-01)

Review 9 (`C18-X55-REVIEW-9.md`): not cleared, for one finding. It found no new "paid" and no figure too low but that one, in about 298,000 states.

| Finding | Ruling |
| --- | --- |
| **F1.** A repeated $0.00 makes BillTap ignore a newer notice about a skipped month | **Repair now.** A regression. What an email only gave again is no newer word (rule 9), whether $0.00 or more, so **F4**, the older form of the same line, goes with it |
| **F2.** An answer doesn't settle where the $0.00 of its day is kept on a newer month | Repair now: that $0.00 was read |
| **F3.** A payment ahead comes back on the very day of the user's answer about the older month | A stated limit. To ask would reopen what the user settled that day. As before this work |
| **F5.** Money recorded on the older month had paid the newer one, and no figure shows it | A stated limit. As before this work |
| The two limits that `--deep` needed, both after a skip | Stated limits, by "a month the user skips owes nothing" |
| The 14 lines "a return dated on a bill's day" | 03:161 and the handoff's limit. Named in `CHANGE.md` section 5 |
| **F6.** Parts that no row holds | Rows 84-04 to 84-06 hold three of them. The rest: a ticket with the search's next change |
| **F7.** Time of the tests | At most 60 orders of a row in `npm test`; all with `--deep` |

## Rows added to S-86, worked by hand

Notation and base as there; F and V; every order, a user step keeps its place.

| Row | Events | Owed | Why |
| --- | --- | --- | --- |
| 84-01 | H, Skip(K,Nov4), PD(K,Nov6,10000), Snd(Nov8,10000,pd 0) | **K 0..10000**, N 10000 | The dated notice opens K: 10000. The email of Nov 8 may be K's bill once more, so its $0.00 is read with and without |
| 84-02 | H, a=P(K,Oct5,10000), NB, P(N,Nov10,10000), Snd(Dec1,10000,pd 0), R(a,Nov5), Ans(K,Dec1,10000) last | **K 10000**, N 0 | The user's answer, with the $0.00 of that day read before it |
| 84-03 | H, S(N,Nov1,10000,pd 10000), Skip(K,Nov3), S(N,Nov10,10000,pd 10000), Snd(Nov13,10000,pd 10000) | **K 10000**, N 10000 | The dated bill of Nov 10 opens K. What came again on Nov 13 says nothing new, in either order |
| 84-04 | S(M,Sep1,10000), S(K,Oct1,10000,pd 10000), x=P(Z,Oct25,10000), NB, R(x,Nov5) | **M 0, K 0..10000**, N 10000, Z 10000 | Nov 1 shows both clear. One payment came back once: on the newer (3.3) |
| 84-05 | S(K,Oct1,10000,pd 0), a=P(K,Oct3,10000), R(a,Oct6), P(K,Oct9,10000), K's own $0.00 of Oct12, NB, S(N,Nov3,10000,pd 0), P(N,Nov6,10000); M not paid | **0 for each** | a was back before any figure, so it paid no other month (3.8) |
| 84-06 | x=P(Z,Oct25,10000), NB, R(x,Nov5); nothing else of K, M not listed | **K 0**, Z 10000; N 10000 on F, **10000..20000 on V** | K has no word of its own (3.6, limit 10). On V nothing says what N costs, and its first bill may have been lowered by x (3.1 (c)) |
