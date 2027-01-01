# Ruling on S-86 (the coordinator, 2027-01-01)

Two people worked the 86 rows by hand, apart, from the text alone: `S-86.md` (writer) and `REVIEW-BLIND-S-86.md`. Neither saw the other, an engine or a trial. They agree on 79 rows to the cent. **`S-86.md` holds, but for the rows below.** This page governs over both. `../../fix-X55-X68/CHANGE.md` is corrected where a row showed that its text was wrong.

| Row | Writer | Blind | Governs | Why |
| --- | --- | --- | --- | --- |
| 80-08, V | K 10000 | K 10000..20000 | **V: K 10000..20000**, F 10000 | The blind worker saw what the writer missed: nothing says what M cost on V, so money may have gone there. As built today |
| 80-12 | N 0 | N 0..10000 | **K 0..10000, N 0** | N's own $0.00 counts n; no other month is open to take it. K asks, so the account isn't called paid |
| 80-15 | N 5000..10000 | the same | **N 5000** | Both lacked the handoff's example (rule 14, "Out of this month, in its own statement": "Dated Nov 2, the payment is taken as made for November (limits)"): a payment dated after the month's first bill is that month's. And the $0.00 of Nov 6 ends K's skip for a payment dated after it. 80-16 stays 5000..10000, for nothing ended the skip |
| 82-07 | M not settled | M 0..10000 | **M 0**, N 0..10000, K 0 | As row 71-12. The text said that a skip lifts every exception of 3.4; only the first two were meant. What stands on K pays M first. Text corrected |
| 82-08 | V: N 0..20000 | V: N not settled | the writer's: F M 0..10000, N 0..10000; V M 0..10000, N 0..20000 | As 71-10b: on V nothing says what N costs |
| 82-23 | 0..6000 | the same, orders open | 0..6000 where the notice of Nov 9 is read before P(K,Nov11); **else the lower figure is not asserted**, the higher is 6000 | MN-01, as built (X56) |
| 82-27, V | N 0..10000 | N 0..not settled | the writer's | A $0.00 first bill, with a payment of 10000 ahead of it |
| 82-33, V | N 10000..20000 | the same | **N 10000** | Rule 3.1 (c) is for a bill that a payment *before* it may have lowered. This one came three days after. Text corrected |
| 83-10 | K 0..10000 by the letter | K 0 | **K 0** | A payment recorded late counts only as far as the month was owing for certain; K had only a doubt, and paid it itself. Text corrected |

**Settled though left open by one of them:** 82-15, 82-16, 82-26: Z's figures as both give them. Rule 13 is another rule than 3.3, and each keeps its question. 81-18: 5000..10000, as both give it; the trial was silent here and was wrong.

**Rows marked LOW** each rest on a stated limit: 81-19 and 82-17 (a charge nobody told), 82-27 F (two payments ahead), 81-14, 82-11 and 82-12 (the month the user skipped), 82-03 (the user answered for one month alone), 82-25 (a payment recorded two days after the first bill is that month's).

**The kept $0.00s:** the writer's table, the same as the blind one. Each is asserted, with its marks.

**Inputs put right:** 80-14, 82-07 and 83-05 say now what was meant; 81-17 is gone (no bill of November can come on Nov 17). Y is January 15, 2027; only 80-05 needs it.

## Supplement to settled scenarios (CHANGE.md, section 5)

Derived from rule A.1 alone; no amount owed, outcome, card, closure or ended payment changes.

1. **S-76** (`reviewCycle18.test.ts`, "synthetic S-76 …"). Where the later statement with $0.00 past due is read, and it prints a statement date or no date at all, the older month K gains one change, whatever its state (open, paid, skipped, settled, closed by a statement, on probation or with nothing counted):
   `{ kind: 'note_owed', occurrence: K, amountCents: 0, statementDate: the statement's day }`, with `sent` and `undated` where no date is printed. So a list that was `[]` for K holds just this one, and each other list holds it besides what it held. K's record keeps the figure (`shownOwed`), so a test that compares K's whole record before and after compares it without that set.
   No such change: a statement that prints only its due date; a card tracked by its statement balance; a month that is canceled or whose details were removed. The same statement read again changes nothing.
2. **S-14, CYC-29** (`decideStatements.test.ts`): the list of change kinds gains one `note_owed`.
3. **C18-12 24-07 to 24-10** (`reviewCycle18c12c.test.ts`): where November's statement of Nov 5 with $0.00 past due was read, K's past-due figures are the $20.00 of Nov 1 and `{ amountCents: 0, asOf: '2026-11-05' }`.
4. **The hand-over** (`viewAndEngine.test.ts`): `zeroAgainOf` is no field any more, and its two cases go. A $0.00 that may repeat a bill is handed over in `figuresShown` with its `again` mark, as amounts above $0.00 are; the test that leaves each mark out in turn covers it.
