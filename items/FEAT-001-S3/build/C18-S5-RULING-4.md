# Slice 5: ruling on the measurements

2026-12-31, under DC-22 (points 5 and 8) and D-022. The exhaustive short-history searches were run in full on the final code (1eb6dc3), beside the approved trial. All agree but one group: **bills that print no date at all.**

**M1. A next bill with no date is not taken as "out".** Fixed bill of $100, K the older month (due Oct 15), N the next.

| Day | What happens | Built | By the text |
| --- | --- | --- | --- |
| Sep 20, Sep 22 | K's bill of $100 (dated); $100 paid | K $0 | K $0 |
| Nov 1 | N's bill: $100, $0.00 past due, **no date printed** (sent Nov 1) | K $0 | K $0 |
| Nov 2 | $100 more, recorded on K | K $0 | K $0 |
| Nov 8 | The payment of Sep 22 returned | **K $0, settled** | **K $0 or $100** |

- With a date printed on N's bill the built engine asks, rightly. It is rule 13's own example ("Paid beyond the bill after the next one was out").
- *Why the text asks here too.* Rule 9: an email that prints no date at all "is read as a statement of that day but for what it gives again", and what it gives again is read both ways: as N's bill, and as K's old bill once more. As N's bill it says that N's bill is out. One reading is enough for the higher figure. The sentence "It does not say that November's bill came out only on Oct 22" means that the bill may have been out before, not that it is not out.
- *Where money is owed:* N's second undated bill of Nov 6 says $100 again, after a new charge of $100. Then $200 is owed and BillTap says $100. The code before the slice said $200.
- *A second form:* K $100 paid Sep 22, a new charge told by an undated bill of Oct 12 for $50, $100 paid Oct 24, N's undated bill of Nov 2: $50, $0.00 past due (it had used $50), the payment of Sep 22 returned Nov 10. Built K $50. By the text $50 or $100.
- *Class:* correctness defect within supported functionality, and in some histories a regression against the code before. **Repair now.** The permanent search gets a kind in which the next month's bills print no date.

**M2. X68, form (i)** (`C18-S5-MEASURES.md`, difference 1): not here. It goes with X68's repair.
