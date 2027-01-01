# S-88 worked by hand, and a check of A37 to A40

Worked from `/home/claude/scn8/` alone; no engine was run. Cents. "0..10000" = two figures, not confirmed; the higher one counts and the reminder stays on. Each cell reads **M / K / N**. "–" = the row is for V only. N has no bill and nothing paid in any row, so it is BillTap's own 10000.

**LOW** = the higher figure is under what is owed though an email or the user said so.

| Row | F | V | Asks | Note |
| --- | --- | --- | --- | --- |
| 88-01 | 0 / 0..10000 / 10000 | same | **Yes:** what does the biller show for K (nothing due, enter balance, check later) | The autopay stays K's. The mark stands, K counts 1 in the lower figure and 0 in the higher. Reopens, `payment_failed`, high |
| 88-02 | 0 / 0..10000 / 10000 | same | **Yes,** as 88-01 | As 88-01 |
| 88-03 | 0 / 0..10000 / 10000 | same | **Yes,** as 88-01 | The notice of Oct 5, read second, changes no day but gives the first sent day |
| 88-04 | 0 / 0 / 10000 | same | No | Receipt confirms the autopay in silence. K counts 1, not 2 |
| 88-05 | 0 / 10000 / 10000 | same | No | The return ends both. K counts 0. Reopens, high. Too high if the mark was a payment of its own |
| 88-06 | 0 / 0 / 10000 | same | No | **LOW on K** if the mark was the autopay. K counts 1 (the mark), N 0. Alert, high, but about N. The silence about K should not be |
| 88-07 | 0 / 0 / 10000 | same | No | **LOW on K** if the mark was the autopay (A37's stated limit). K counts 1. Correct: "a payment failed, the bill stays paid", medium; so told, but the bill reads paid |
| 88-08 | 0 / 0 / 10000 | same | No | The failure alerted (K 10000 until the mark). The mark of Oct 16 is a payment of its own. K counts 1 |
| 88-21 | 10000 / 0 / 10000 | same | **Yes:** is this receipt the payment you marked for K, or a separate one | Receipt recorded nowhere. M counts 0, K 1 |
| 88-22 | 10000 / 0 / 10000 | same | No more | One payment, on K, now confirmed. M counts 0, K 1. M's reminder on |
| 88-23 | 0 / 0 / 10000 | same | No more | Two payments: M counts 1 (receipt), K 1 (mark) |
| 88-24 | 0 / 0 / 10000 | same | No | #Q0 confirms the mark; #Q1 is recorded for M in silence, rightly. M counts 1, K 1 |
| 88-25 | 0 / 0 / 10000 | same | No | 15 days, one past A38's reach: recorded for M in silence. M counts 1, K 1. Low only if it was one transfer, which nobody said |
| 88-26 | 10000 / 1000 / 10000 | same | **Yes:** which month, M or K (both open) | Not A38's question: the amounts differ. Receipt recorded nowhere. M counts 0, K 1 (9000) |
| 88-27 | 0 / 0 / 10000 | same | No | Recorded for K in silence (A38's limit). M counts 1, K 1. 10000 short if it was one transfer; see part two |
| 88-28 | 10000 / 0 / 10000 | same | No | 3 days: the receipt confirms K's mark in silence. M counts 0, K 1. M's reminder on |
| 88-41 | – | 0 / 0 / 10000 | No | The balance of 100000 is left out. K counts 1 (4000) |
| 88-42 | – | after the first email 0 / **100000** / 10000; at the end 0 / 0 / 10000 | No | K 100000, then 4000 with C, then 0. K counts 1 (4000) |
| 88-43 | – | 0 / 4500 / 10000 | No | A newer figure of the tracked meaning. K counts 0 |
| 88-44 | – | 0 / 0 / 10000 | No | Closed as nothing due, on the biller's word. K counts 0 |
| 88-45 | – | 0 / 100000 / 10000 | No | The 4000 is left out. K counts 0 |
| 88-46 | – | 0 / 100000 / 10000; receipt recorded: 0 / 96000 / 10000 | **Yes:** a card payment below the balance (paid minimum, partial, whole bill). Once recorded, no more | K counts 0, then 1 (4000) |
| 88-47 | – | 0 / 100000 / 10000 | No | K is 4000 after the first email, 100000 after C. K counts 0 |
| 88-48 | – | 0 / 100000 / 10000 | No | The $0.00 due closes nothing. K counts 0 |
| 88-61 | 0 / 0..10000 / 10000 | same | **Yes,** as 88-01 | Without A40 both figures would be 0. The mark stands. Reopens, `payment_failed`, high |
| 88-62 | 0 / 0 / 10000 | same | No | The control. K counts 1 |

26 rows. LOW: 88-06, 88-07. Figures not settled: none. Two details are not settled: which card 88-21 shows, and the meaning of "balance" in the reminders (see "Input defects").

## Workings

**Dates used.** Windows open: M Aug 25, K Oct 1 by its bill (Sep 24 without one), N Oct 25. K's due date plus five days is Oct 20. In every row N's window is closed until Oct 25, so a receipt or notice of October can only be M's or K's.

### A37 (M paid; K's bill 10000)

- **01.** Notice of Oct 5: K, Oct 12. The mark of Oct 6 settles K. The notice of Oct 8 moves #S1 to Oct 14, not past Oct 20, so it stays on K. Span of A33: from Oct 5 (first notice; five days before the scheduled day would be Oct 9) to Oct 19. Oct 6 is in it, and not after the failure of Oct 14. With the mark 0, without it 10000. *Biller:* 10000 if the mark was the autopay, 0 if it was another payment. Both are covered.
- **02.** The same dates; the mark is read third. The same.
- **03.** The notice sent Oct 5 is the older one, so Oct 14 stays (A22), and the first sent day becomes Oct 5. Without that the span would start on Oct 8 and the mark of Oct 6 would fall out: K 0, silent.
- **04.** #Q1 names nothing on record. By amount and date the receipt fits the autopay of Oct 14; the mark is 8 days off. It confirms the autopay, and A33 makes the mark the same payment. *Biller:* K 0 either way. If there were two payments, N is 10000 too high, the safe side.
- **05.** #Q1 names the confirmed autopay; its pair, the mark, ends with it (A33, first point; `RULING-S-87`, 87-09). 10000 - 0. *Biller:* 10000, or 0 if two were paid.
- **06.** Nov 10 is past Oct 20, so it is placed "as today": K is settled by the mark, N's window is open by Nov 10, so N. The failure, by #S1, alerts on N, which is open. A33 needs "the same month", so K's mark is not looked at. *Biller:* if the mark was the autopay, 20000 is open (K and N) and BillTap shows 10000. This is the last case in the handoff's X71 row ("says nothing where ... an autopay is moved to a later day, or the user had marked the month paid").
- **07.** #S1 is now 9500, still on K. The mark is 10000, so A33 doesn't tie them. The failure finds K covered by the mark: Correct. *Biller:* 10000 open if the mark was the autopay.
- **08.** Fl is read Oct 15, so its email was sent by then. Oct 16 is later than both days A33 names. Before the mark K is 10000 with an alert; after it 10000 - 10000 = 0. The result is the same wherever the mark is read.

### A38 (M not paid: 10000 past due on Oct 1)

The biller puts the first 10000 on M. BillTap may have it on K; what matters is the two together.

| Row | The receipt and the mark | BillTap, M + K | Biller, one transfer / two |
| --- | --- | --- | --- |
| 21 | 6 days apart, so not tied. M is the only open month. K's mark is later, equal, unconfirmed, within 14 days: ask | 10000 | 10000 / 0 |
| 22 | The user says one | 10000 | 10000 |
| 23 | The user says two. Recorded for M; 6 days apart, so A35 (five days) asks nothing | 0 | 0 |
| 24 | #Q0 ties to the mark (0 days) and confirms it. #Q1 is 6 days off and another number; the mark is confirmed, so A38 is out. 10000 = M's remaining: Auto | 0 | two: 0 |
| 25 | 15 days: outside A38. Auto on M. The mark is of the bill's own day; only possible that the bill has it, so K stays 0 (rule 1) | 0 | 10000 / 0 |
| 26 | K owes 10000 - 9000 = 1000 and is open, so M and K could both own it: ask which (03, "Oldest open cycle first"; CYC-05) | 11000 | 11000 if only the 9000 was paid and is this one; 1000 if two |
| 27 | M is settled by the mark, K is the only open month, 10000 = its remaining: Auto. The mark is on the older month, so A38 is out; 8 days, so A35 is out | 0 | 10000 / 0 |
| 28 | 3 days: the same payment, whatever the month (A14) | 10000 | 10000 / 0 (too high, safe) |

In 21, 22 and 28 BillTap has M open and K paid where the biller has it the other way round. The sum is right and a reminder is on, so they are not LOW.

### A39 (a card; M paid)

- **41.** Tracked: the minimum, 4000. 4000 - 4000 = 0. The reminder's balance is not a figure of the month once a minimum is there.
- **42.** Nothing of the tracked meaning yet, so 100000 stands in, and K owes 100000 (certain, though not what the user tracks). C gives 4000; the stand-in goes, though C is dated earlier. Then 4000 - 4000 = 0.
- **43.** Two minimums, 4000 (Oct 1) and 4500 (Oct 8). No payment explains the change, so the newer figure stands by itself (rule 3). One reading, no question.
- **44.** A balance of $0.00 settles by A39's second point. Every reading still leaves 4000, so the $0.00 stands by itself (rule 4). Nothing is owed as of Oct 8, so it closes (D-014).
- **45, 47, 48.** Tracked: the balance. Once 100000 is known, the "due" figure is left out, in both reading orders, at 4000 or at 0.
- **46.** 4000 is under 100000 and not under the minimum: the card question (03, "Credit cards"). Recorded as a part: 100000 - 4000 = 96000. The stand-in of 4000 would have read 0.

### A40 (K reconciled, no bill)

- **61.** The mark of Oct 12 is in the span (Oct 5 to Oct 17) and not after the failure of Oct 13. With it, BillTap's remaining is 0. Without it, 0 + 10000, not above the 10000 owed. On V BillTap's estimate stands for the bill (07, step 4), so the same.
- **62.** Nothing speaks against the mark: 0.

## Part two: are the four rules right?

None contradicts an owner's ruling in its words, and all four improve on what is built. Each does what its rows ask. **Three need a sentence more; the two marked * can read "paid" in silence in ordinary life.**

### A37: good for the move of a few days; one gap to close or name

1. **A move past the five days loses the mark** (row 88-06), and it is worse without a failure. Notice for Oct 12; the user marks K on Oct 6; the biller moves #S1 to Oct 25; the receipt of Oct 25 confirms it on N. K 0, N 0, one payment, and 10000 is owed with nothing said. This is A38's defect by another door, and A38 doesn't see it, since that receipt is tied to a payment. Likely where a user gets an extension; not common.
   *Suggested:* when a payment leaves a month for a later one and a mark there lies in A33's span, read that month with the mark and without it, as if the payment had failed there. It asks only after a move of that size. If not now, name it as a limit beside the amount limit, and add the receipt case to X71.
2. **"That month's due date" on a deferred month.** A34 has two dates. The date in force fits better: K deferred to Nov 3 and the autopay moved to Nov 3 by agreement should stay on K. By the biller's date it goes to N. Say which.
3. **Only a notice that names the payment moves it.** If the changed notice bears a new ID, it is a second payment, on N, and its failure leaves K paid in silence. With no ID at all the failure fits several and asks. I can't tell from these files how often billers issue a new ID. Name it as a limit.

No extra question in an ordinary account: receipts stay silent, and only a failure asks. Clear enough to build, but say that the first sent day is written also when the older notice is merely kept as evidence (88-03 depends on it).

### A38: right as far as it goes; * its limit is the likelier case

1. **\* The mark on the older month** (88-27). The user is a month behind, gets M's reminders, pays 10000 through the bank on Oct 6 and marks M. The biller posts it on Oct 14 and sends its receipt. K, due the next day, closes in silence, and 10000 is owed. Marking the overdue month is the natural thing to do, so this seems at least as likely as 88-21.
   - The rule's reason is that someone catching up makes two payments. But this biller sends receipts, so a real first payment would normally have brought one, which confirms the mark and ends the matter. **A mark still unconfirmed is the evidence.**
   - 03 ("Possible match: Ask when it could belong to more than one payment") makes no difference between the directions, and SEQ-21 asks about a receipt of the same amount 12 days from the mark. By D-022 a silent wrong "paid" with the evidence in hand is a defect, not a limit.
   - *Suggested:* ask in both directions. On a weekly or two-weekly bill the older-month direction would ask nearly every time of a user who marks by hand and whose marks no receipt confirms, for last week's mark is always within 14 days. So for that direction keep to bills of a month or longer. On a monthly bill paid on time the marks lie about 30 days apart and nothing is asked. Count it in the random search first, as was done for A35.
2. **"About to be recorded by itself" can be read as "by Auto".** On a varying bill whose older month has no figure, the receipt isn't automatic: BillTap asks "Record it?" without a word on the mark, and one tap pays two months. Say: whenever the receipt would be *placed* on one month, with or without a question, this question comes instead.
3. **Which question.** "The one there is for a receipt beside the user's entry" is `receipt_differs` in the notes: Update, separate, not this. Rows 88-22 and 88-23 answer "the same payment" or "a separate payment", which is `another_payment_email`. Name one. Say too that several marks that fit are all named, and that "separate" marks the entry so that A35 doesn't ask again.

Small, accepted: a mark dated more than five days *after* the receipt (the user marks late, BillTap reads late) is not seen.

### A39: right once the tracked figure is known; * open before that

1. **\* A $0.00 that stands in.** The card is tracked by its balance. The bill's email doesn't print the balance, or BillTap can't read it. The user pays the minimum, and a reminder says "amount due $0.00". No tracked figure is known, so it stands in and closes the month as nothing due; 96000 may be open. A39 itself says that such a $0.00 "may only say that the minimum is paid", and 03 ("Old open cycles") says the same of $0.00 past due. That is as true before the balance is known as after.
   *Suggested:* on a card tracked by its balance, a $0.00 that is not a balance never stands in. One condition, no question: BillTap's own amount stays.
2. **The minimum must not stand in for the balance.** "An email's figure of another meaning stands in" would let it. A28 (3) forbids it: "a minimum alone never stands for it". Say that only the amount due does.
3. **Tracked by the minimum, "amount due $0.00".** Besides the minimum itself, the text lets only a *balance* of $0.00 settle. An amount due of $0.00 is then left out, though it means that the minimum is met, and 03's Statement row closes on it. It errs to owing, but leaves a needless reminder when the payment's receipt wasn't read. Say: on such a card any $0.00 settles.

A stand-in above $0.00 that is paid before the bill is read (4000 due, 4000 paid, then a balance of 100000) reads paid until the bill comes. As built, and uncommon; when the bill reopens the month it must alert ("Never in silence"). If the user changes what they track in mid-month, a mark that says "stand-in" goes stale; keeping the figure's *meaning* in the same one field would not. Only a suggestion.

No extra question; it takes some away.

### A40: good; build it

1. **Say "any reading that leaves an entry out", not only A33's and A35's.** Rule 10 of C12 leaves one out too. K reconciled: 10000 paid Oct 10, returned Oct 14, the user's entry of Oct 12 (S-85a's 60-42). By rule 10 K is 0..10000. If the add-back is not made there, K reads 0 in silence. I can't see from these files whether it is made already.
2. "Up to what is owed": say whether that is after BillTap's own adjustments. 10000 owed, 3000 credited, a mark of 10000: 7000 is right, and 10000 if the cap is `owedCents`, as the notes have it. Too high, so safe.
3. Where two marks cover the month, remaining is 0 already, so adding one back gives 10000 though the other covers it: a needless question, rare and safe. Add back only what the other payments leave open, if that is one line.

## Input defects

- **The card kind in 88-21** is not settled by A38's words (above). Assert that it asks and records nothing.
- **"balance" in `Rem`.** EXT-19 and 02 tell a statement balance from a (current) balance. I took the statement balance, as in C. If it is another balance, the engine may not use it as the bill at all (S3 notes, `amount`): 88-42's figure after the first email would then be BillTap's own amount, and 88-44 would not close.
- **`Rem` doesn't say whether it prints a due date or no date at all.** No figure here depends on it.
- **The card's own amount in BillTap** isn't given. I took the base's 10000 for N.
- **`Fl` has no sent day.** 88-08 gives the day it was read, which is enough. In the other rows I took the day of the failure.
- **`U` doesn't say whether the mark settles the month.** In 88-26 I took the 9000 as a part, as with a bill of 10000 (CYC-21; the notes' arithmetic). If BillTap let it settle K, M would be the only open month, and the receipt would pay it in silence.
- **88-08** moves the mark to the end of the list; "88-01 with" reads as if it kept its place. The figures are the same.
- **88-06** needs its rule spelled out: "placed as today" is N only because Nov 10 is after Oct 25. A day from Oct 21 to Oct 24 would make it an early payment of N. A row with the receipt of a moved autopay (A37, point 1) is missing.
- **V and no bill (88-61, 88-62):** the row says that K owes 10000, so I used it although it is an estimate.
