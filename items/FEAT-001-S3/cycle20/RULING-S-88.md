# Ruling on S-88, and the second form of A37 to A40

The coordinator, 2027-01-01. Two people worked the 26 rows apart (`S-88.md`, `REVIEW-BLIND-S-88.md`). **25 agree. One doesn't: 88-26, where the coordinator was wrong.** The blind worker also found that two rules stop too soon. This page governs; then `S-88.md`; then `DISPOSITIONS.md`.

## Rows corrected and added

| Row | M | K | N | Asks |
| --- | --- | --- | --- | --- |
| 88-26 | 10000 | 1000 | 10000 | **which month,** since K still owes $10 and both are open |
| 88-27 | 0 | **10000** | 10000 | **the same payment, or a second one?** The mark is on September, and no email confirmed it |
| 88-29: 88-27 on a weekly bill, the mark on last week's, 8 days before the receipt | 0 | 0 | as it is | none |
| 88-30: 88-27 with the mark's own receipt, Rc(Oct6,10000,#Q0), read before Rc(Oct14,10000,#Q1) | 0 | 0 | 10000 | none |
| 88-31: 88-21 with the receipt on Oct 19, 11 days after the mark | 0 | 0 | 10000 | none |
| 88-49: a card tracked by its balance, no balance read. Rem(Oct8, due 0) | 0 | BillTap's own amount | – | none; nothing closes |
| 88-50: a card tracked by its minimum. C, Rem(Oct8, due 0) | 0 | 0 | – | none |
| 88-63: reconciled K, no bill. Rc(Oct10,10000), Rt(Oct14,10000), U(K,Oct12,10000) | 0 | 0..10000 | 10000 | still owed? (rule 10) |

- 88-22 and 88-23 hold for 88-27 too: "the same payment" leaves K at 10000; "a separate payment" pays K.
- `Rem`'s "balance" is the statement balance. In 88-08 the mark comes last.

## The rules, second form

**A37** stands, with three points made plain.
- "That month's due date" is the one in force (a deferral counts), since the biller and the user moved the payment together.
- The earliest notice day is written also when the older notice is read second and kept as evidence only.
- **Limits:** (a) a changed amount. (b) A move past the five days: the month reads paid by the mark, and the moved autopay may pay the next month too. That is X71's form (h), and its table gets the receipt. (c) A changed notice with a new ID is a second payment.

**A38 asks in both directions,** and for 10 days, not 14.
- The blind worker is right about the older month. The biller sends receipts, so a payment the user made would have brought one. A mark that no email has confirmed after six days is itself the sign that the receipt may be its own. A wrong "paid" in silence, with the evidence at hand, is a defect and no limit (D-022).
- For a mark on the *older* month it asks only on bills of 28 days or longer. On a weekly bill last week's mark is always near.
- 10 days, since a late September (Sep 20) and an early October (Oct 3) are two payments: 87-35 stays silent.
- It comes whenever the receipt would be *placed* on one month, with or without a question ("Record it?" alone would let one tap pay two months).
- The question is the one of 87-32 (A29 (4)): the same payment, or a second one? "A second one" is kept on the entry, as there, so A35 doesn't ask again.
- **Limit:** a mark more than 10 days before the receipt, or dated more than five days after it.
- The developer counts how often it asks in ordinary accounts, late payers among them, and reports it before anything is called done.

**A39** stands, with these.
- On a card tracked by its balance, an "amount due $0.00" never settles, whether the balance is known or not. Only "due" may stand in, never the minimum (A28 (3)).
- On a card tracked by its minimum, any $0.00 of the three settles.
- The kept figure holds its *meaning*, in one optional field, not a mark "stand-in": then it stays true when the user changes what he tracks.
- **Limit:** a stand-in of $40 that is paid before the bill is read reads paid until the bill comes. Then the month reopens, with its alert.

**A40** holds for every reading that leaves an entry out, rule 10 of C12 among them. What is added back is no more than what is owed after BillTap's own adjustments, and no more than the other payments leave open, if that is one line.
