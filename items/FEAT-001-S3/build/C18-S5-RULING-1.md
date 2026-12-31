# Slice 5: the coordinator's rulings on the developer's report

2026-12-31, under D-022. `C18-S5-REPORT.md`, parts 5 and 6. None changes the approved behavior toward "paid"; each either asks where the text leaves room, or names a limit. The independent reviewer judges them too.

| Point | Ruling | Class (D-022) |
| --- | --- | --- |
| Deviation 2. A past-due amount given for the first time by an email with no date counts as the biller's word on a skipped month | **Accepted.** Slice 5's acceptance says "an email held shows the skipped month owing". Only an amount given *again* lifts and counts for nothing (rule 9). It asks more, never less | A reading of the text |
| Deviation 3. A month shown clear before the word asks, where no later month can be short and none was shown clear since | **Accepted.** Ruling B-D stands where a later month can be short. Without this the debt has no month at all, and BillTap reads paid | A reading of the text |
| Deviations 4 and 5. Histories that read too high are held under a bound, not listed; `--deep` takes a limit that explains the amount | **Accepted.** The owner's rule is about excused *failures toward paid* and too low. Too high keeps the reminder | |
| **A.** Too low where a payment was never on record: $100 paid, a $50 charge billed, $50 paid that BillTap never saw, $0.00, the $100 returned: $50 against $100 | A **limit**: no email or entry told of the $50, and the month still shows as owing. Named "a payment that BillTap never saw" in the deep search, with a predicate that needs such a payment | Inherent limitation |
| **B.** Reads paid: a payment recorded on October had paid November, comes back, and the user skips October | One more form of **X68** (a payment recorded on one month had paid another, and comes back), form (g) in `fix-C18/CHIPS.md`. Not repaired here. Named X68 in the deep search | Correctness defect, already mandatory before S3 closes |
| **C.** History 5 | The developer is right: rule 13 names a payment's own five days. $0 or $50 | |
| **D.** Histories 2 and 4 | As the developer has them | |
| **E.** 67-09's event | Not asserted. The reviewer says which event the text gives | |
| **F.** 73-16b | X55, marked | |
| **G.** S-78 `L-earlier-competition` | Gains its `note_credit`; Review A's list is short by one | |

**For the developer, with the review's findings:** the two names in the deep search, so that `npm run test:short-histories -- --deep` is green for the right reasons; and `npx jest` back under about four minutes if that costs no coverage (the S-85 rows are the largest part).
