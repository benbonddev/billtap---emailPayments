# Ruling on the expected results of Slices 5 and 6

By the coordinator, 2026-12-30. The writers' files hold the results; `REVIEW-C18-S5-A.md` and `-B.md` govern where they differ; this file governs over both. No figure here comes from code.

**Where the approved text speaks twice, this holds.** None of it changes the approved behavior. The frozen text stays as it is, and these are its readings (DC-22, point 8: a clarification that changes nothing material).

| | Ruling |
| --- | --- |
| **B-A.** Money left over that came back (rule 14, last bullet) | The rule and the acceptance rows (71), (72) hold: what else may have been left over is not set against it, so BillTap asks. The three sub-examples under it, "paid three times", "paid four times" and "$60 and $100 more", were left from an earlier form and are void. 71-08, 71-10a, 71-13, 71-14 as in Review B |
| **B-B.** Row (64), three payments and an answer | The next month asks, 0 or 10000, on both kinds of bill, as rule 14's example says |
| **B-C, A-5.5(1).** Rule 2, "the others fall away" | It speaks of a later statement of *another* amount. The same amount stated again leaves an open question as it was, and says nothing of a payment made before the earlier of the two |
| **A-5.5(2).** Rule 2, "leaves that amount" | The amount before the payments made since are taken off |
| **A-5.5(3), B-J.** A notice that later payments had answered | "Answered" means that they cover the whole notice. Read then, it writes no balance, can raise the higher figure, and never lowers the lower one |
| **A-5.5(4).** "No readable date" in rows (21), (24) | No readable date **and** no sent day. With the sent day known, rule 9 holds. Test both forms: 21-24b and 24-10b as in Review A |
| **B-D.** With a month between | A month that was shown clear before the word that the skipped month is owed stays clear. Only the months after it, not shown clear, ask |
| **B-E, F, G.** Rows (73), (67), (59), (60), (65), (34) | As in Review B |
| **B-H.** 71-11 and 73-35 on the bill that varies | 0, as both workers have it. If the built engine asks there, report it; don't change the test |
| **B-I.** Money carried in that is less than the fall | It is already in the figure that shows the fall |
| **A-5.2.** S-75 B, C, D | They join the supplement with Review A's figures. Today's pinned `remainingCents` stay |
| **A-5.3.** S-75 G | Assert `remainingCents` and "no new card". The lower figure is not asserted |
| **A-5.4.** S-78-T K-competitor | As pinned: a returned payment whose live link names its own entry is not that other entry (rule 10) |
| **A-5.1.** 41-04, the card | The figure is wrong by the biller's account. It is as built and older: defect X78, `items/BUG-012`, to be fixed before the release. **No test pins 0..2500 as right.** Leave 41-04 out, or name X78 in its title |

**LOW rows:** each fits a stated limit, the user's own answer or a known defect (Review A and B, part 6), but 41-04, which is X78 now.

**The gate `scenarios-C18-S5` passes** with this ruling: 365 + 25 cases and 494 variants, and the supplement.
