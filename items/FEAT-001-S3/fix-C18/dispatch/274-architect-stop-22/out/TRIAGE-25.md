## Triage 25

## Direction

**Go on to the narrow impact round and the closing review, without another scoped re-gate, once four wording edits are in. Only the owner can waive the clean check, so the card asks him.**

- *The smallest coherent repair* is C12 as it stands. Four gates in a row changed nothing in its direction. Add no rule.
- *What drives the late findings.* Each is a condition or a phrase narrower than the rule beside it. The fold of gate 273 did it once more: it took the gate's advice on a skipped month and added a condition the gate had not asked for ("counts from the day this month had been paid as much"). That condition lets one kind of history read paid (below, H1). The answer is to take it out.
- *The rule at its right scope:* where BillTap keeps no day for something, any day counts. Rule 13 already says so. Rule 14 should say it in the same words.
- *Before the closing review,* replace the old counts in the first section. The table there still says 131 false "paid", and STOP-22 says 117. The section itself says that its counts are being taken again. The owner's condition 6 needs the new ones, and a cold reader would return the gap.

**The four edits** (all wording; none is the owner's):

1. Rule 14, the list of figures. For "it counts from the day this month had been paid as much", write: "**it may be of the day of any payment of this month**".
2. Rule 13, first bullet. For "Where such a payment comes before every one of these days", write: "**Where no statement, notice or due date of it is dated by the day of such a payment**". As written, a payment and the user's "That was the whole bill" on one day fall through (H2). The rule's last example shows that asking is meant.
3. The limit "Money recorded on this month is taken for this month's bill first". For "until a statement of October's own gives its amount", write "until a statement of October's own, **dated after the payment**, gives its amount", and the same in its last bracket. Otherwise it promises a question in the most ordinary case, where the bill comes first and the payment after.
4. The limit "A bill that is covered can be asked about". Add: "**and, once the user has skipped a month, any later month whose own statement comes after its payment**". A skip keeps no day and the text sets no end to it. Someone whose autopay runs just before each statement could be asked every month (supported-inference: from the text, not run). It is a cost and not a gap. Let the impact round look at how far back a skip reaches. The designer may end it once a later month has been shown clear, since the biller takes the oldest month first. That is the designer's to decide.

## Rows

| Item | Disposition | Reason and evidence | Follow-up | decided-by |
|---|---|---|---|---|
| Gate 273, element 1 (the user's answer and a skip, rule 14) | `fix-now` | Real. Both of the gate's histories now ask, with the truth in the question. The added condition leaves out H1. | Edit 1. | existing-decision(DC-16: ask there too, no new clause) |
| Gate 273, element 2 (the mark "paid", DD-45) | `fix-now` | Real, and answered in full by one sentence. The three clashes the gate named (rules 10, 12, 13) all ask now. DD-45 keeps its purpose. | Nothing more. | existing-decision(DC-15; DC-16, conditions 1 and 3) |
| Note 1 (a payment before every dated word) | `fix-now` | The note's history asks now, $0 or $80. The same-day case falls through (H2). | Edit 2. | architect-recommendation |
| Note 2 (an older month's bill was out all along) | `fix-now` | Answered: $0 or $100, true $100. The same with a skip in place of the $0.00. | Nothing more. | architect-recommendation |
| Notes 3 and 4 (two limits) | `other-layer` (a documented limit) | Both now say what the gate asked. | Nothing more. | architect-recommendation |
| Note 5 (the first statement and a near payment) | `owner`, at design approval | It rests on day and amount. It must be named to the owner. | Question 4, line 8. | owner-pending |
| C12 as a whole | `owner` | Ready for the impact round and the closing review after the four edits. The method wants a gate that cleared it, and there is none. A resource stop is never the architect's to settle. | The card. | owner-pending |

## Decision card

**The rule for when BillTap may say "paid"**

**Status: your decision is needed**

You chose the rule: when BillTap can't tell, it asks. The rule is written and tried out. All 36 design checks are used.

The last four checks found nothing wrong with the rule itself. Each still found a few cases that its wording missed. One example: you skip September in BillTap and pay October's $100. The biller uses that $100 for September, and October's bill still asks for $100. BillTap said October was paid. Now it asks.

Those cases are fixed. No new reviewer has read the last fixes.

- **Go on.** The text goes to the final review. A new reviewer reads the whole plan and must call it good exactly as written. If anything changes, another new reviewer reads it again. No limit goes up. What you give up: this piece never had a check of its own that found nothing. A rare case could turn up later, in the final review or in testing.
- **One more check first.** A new reviewer reads only this piece, and then the final review follows. The limit goes from 36 to 38: one planned, one spare. After those we go on. It takes longer and will probably find one more small thing. The last twelve checks each found something.
- **Stop.** This piece isn't built and today's code stays. In 20,000 test histories where a payment came back, today's code said "paid" with money owed 411 times. The new rule did 3 times. This part of the project can't be finished that way.

**Recommended: Go on.** The final review reads the same words anyway, and it can't pass them while a fix is unread.

**If you do nothing:** the work waits, and the known mistakes stay in today's code. As of December 7 that code had not been used on real payments.

*Not part of this choice:* before you approve the design, you get the new test results and the list of cases where BillTap can still say "paid" with money owed. Three smaller repairs come after this piece. They need a limit of their own, and you'll get that number before they start.

## Question 1: are the two elements answered

Yes for every history the gate gave. A bill is $100 a month and BillTap has it right.

| History | True | The folded text | Result |
|---|---:|---|---|
| Element 1, A: $100 paid Sep 30 for October, October's $100 of Oct 1, September skipped | October $100 | September falls by $100, counted on Sep 30. The statement of Oct 1 may hold it, beside a payment dated before it | $0 or $100 |
| Element 1, B: $100 paid Nov 9 for November, October answered "Nothing due" Nov 10, November's $100 again Nov 12 | November $100 | October falls by $100 on Nov 10. The statement of Nov 12 may hold it, so it is no mere reminder | $0 or $100 |
| Element 2, main: $100 marked paid Oct 5, $100 by autopay Oct 12, November's $0.00 of Nov 8, the second returned Nov 12 | October $100 | $100 beyond the bill on Nov 8. The mark says only what the bill was | $0 or $100 |
| Element 2 with rule 12: the second payment refunded, then returned | $100 | The refund adds to the higher figure | $0 or $100 |
| Element 2 with rule 10: a receipt returned Oct 14, the same payment entered for Oct 9 | $100 | The higher figure leaves the entry out | $0 or $100 |
| Note 1: $100 and $80, the $80 returned Nov 10, a $20 receipt Nov 12, "the whole bill" Nov 13 | October $80 | November's bill may have been out from Oct 28 | $0 or $80 |
| Note 2: September unpaid, October paid Oct 5 and 12, one returned Oct 20, September's $0.00 of Oct 22 | October $100 | September may have taken it on Oct 12 | $0 or $100 |

Each fold is the smallest change but the first, which added a condition. Nothing in them is the owner's to decide.

**Histories that read paid with money owed and that no limit covers**

**H1. A skipped month that needed more than this month had paid by then.** The limit says that a skip counts here, so it doesn't cover this.

| Day | Event | Biller: September | Biller: October |
|---|---|---:|---:|
| Sep 28 | September due, not paid | $100 | |
| Oct 3 | Past-due notice: $110, with a $10 late fee | $110 | |
| Oct 6 | $100 paid, recorded for October | $10 | |
| Oct 10 | October's own bill: $100. The $10 carried over is in a line BillTap can't read | $10 | $100 |
| Oct 12 | The user skips September | $10 | **$100** |

- *The text:* rule 1 takes the $100 of Oct 6 as paying the bill of Oct 10. September's fall is $110. October "had been paid as much" on no day, so the skip never counts. **October $0, paid.**
- *Without a fee:* $60 paid Oct 6, $40 paid Oct 20, all else the same. October reaches $100 only on Oct 20, ten days after the bill. $0, paid, against $100.
- *With edit 1:* it asks. The first gives $0 or $100. The second gives $0 or $60: the truth is above it, as that limit already says can happen.

**H2. The user's word on the same day as the payment.** Read to the letter only; the rule's last example says ask.

| Day | Event | Account owes |
|---|---|---:|
| Oct 5, Oct 12 | $100 and $80 paid for October | -$80 |
| Nov 1 | November's $100 bill uses the $80. BillTap never reads it | $20 |
| Nov 10 | The $80 is returned | $100 |
| Nov 12 | A $20 receipt for November. The user taps "That was the whole bill" the same day | **$80** |

- *The text:* the payment is not "before" the user's word of the same day. So the first word is Nov 12, after the return, and nothing is asked. **October $0 and November $0.**
- *With edit 2:* $0 or $80.

## Question 2: another scoped re-gate, or the closing review

**The closing review.** Reasons:

- A gate is there to catch a wrong direction before the plan is worked out. Four in a row found the direction right.
- A gate that finds one phrase sends the text to another gate. Twelve in a row found something, so a 37th would most likely ask for a 38th.
- The closing review reads this section cold with the rest. The plan can't be frozen without a "Good as is" on the exact final text, and every edit needs a new reader.
- The risk is real but small: H1 came from an unread fold. This triage has read that fold, and the closing review reads it next.

*What the owner would be waiving:* the method's rule that this piece must come back from its own design check with nothing found before the final review reads it.

*What then catches what a gate would have caught:* the closing review; the hand-worked histories of gates 261 to 273, run against the built code in every reading order; the code review, the integrated review and the outer review.

*Three conditions.* Put H1 and H2 in the list of expected results. Treat C12's present direction as the cleared one: a phrase found later is folded under the owner's stopping rule and read by the next closing reviewer. If a finding needs a new rule, stop and go to the owner.

## Question 3: the counters

If the owner chooses one more check: **38**, one planned and one margin. After the margin, go on whatever wording it returns.

| Counter | Now (this one counted) | To finish C12 | Then left | Raise for C12 |
|---|---|---:|---:|---|
| Scoped re-gates | 36 of 36 | 0 | 0 | no, or 38 |
| Assignments | 274 of 285 | 6 (about 3 for c19, up to 3 reviews) | 5 | no |
| Impact rounds | 18 of 20 | 1 | 1 | no |
| Deep review cycles | 31 of 36 | 2 to 3 | 2 to 3 | no |
| Review returns | 31 of 40 | 2 to 3 | 6 to 7 | no |
| Repair 4 code review, for C12 and C13 | 3 of 14 | 4 to 6 | 5 to 7 | no |
| Integrated review | 1 of 15 | 2 | 12 | no |
| Outer S3 review | 18 of 31 | 2 to 4 | 9 to 11 | no |

*What follows* (X55 with X56's rest, X62, X58) doesn't fit in what is left, if it uses the same counters. Designed as one piece it may need 8 to 12 assignments, 1 or 2 checks and 1 spare, 1 or 2 impact rounds, and 2 or 3 review cycles. That is my judgment: nothing has been researched yet. Don't ask for it now. The method wants that work triaged first. Bring one number for all three.

## Question 4: the limits the owner must see by name

Each can say "paid" with money owed. Show this list with the new test results, before he approves the design. The bill is $100 unless said.

**BillTap can't know. These fit his words.**

1. *Money that moved with no email BillTap can use.* October is paid twice. The extra is refunded, or a paper bill for November uses it. Then one payment bounces. Paid; $100 owed. The same where the refund's email fails the signature check: the specs have BillTap ignore it.
2. *A charge no email shows.* A $10 fee is added in silence, and the bill was otherwise covered. Paid; $10 owed.
3. *A payment entered under a later day than it was made.* A $60 payment is made on the 4th and entered for the 6th. The bill of the 5th asks for $60 that already counts it. Paid; $60 owed.
4. *The user's own figure or mark.* BillTap has $50 for a $100 bill (he accepted this on December 25). Or $60 is marked as paying the $100 bill. Paid; $40 to $50 owed.

**Decided already, by him or by the specs.**

5. *A refund alone* (his decision). $100 paid, $40 refunded: stays paid; $40 owed. *New to him:* it also stays paid when the same $100 bill comes again as a reminder.
6. *A payment that bounces the day before a $0.00 bill.* The specs say that the $0.00 already has the bounce in it. If the biller was a day behind: paid; $100 owed.

**These need his yes by name. BillTap holds a sign that speaks against "paid", and his words of December 25 and 26, read strictly, say to ask.**

7. *The same bill again.* $100 billed, $100 paid the next day, $100 billed again six days later. BillTap takes it for a reminder: paid. If the payment never arrived, $100 is owed. I advise yes. There is a payment for the whole bill, and asking would trouble most people whose biller sends reminders (9,795 of 60,000 test months, against 1,406).
8. *A payment just before the first bill BillTap reads,* for exactly its amount, on a bill that varies. $50 paid on the 1st, $50 billed on the 3rd. Paid; $50 owed if the biller had already counted it. It rests on the day and the amount, the kind of evidence he refused for the next month's bill. I advise yes. Asking would ask everyone whose autopay runs just before the bill, every month.
9. *An older month that was never paid.* The user skips September and pays October's $100, and the biller uses it for September. October reads paid; the biller shows $100 due. The same where October's bill says that September is clear, gives no amount BillTap can read, and BillTap knows no payment for September. I advise yes for both.

**These don't fit his words. Show them as repairs put off, never as accepted limits.**

10. *A fee named in the bounce's own email.* "Your payment was returned, and a $29 fee has been charged." BillTap reads that email and drops the $29. If another payment covers the bill: paid; $29 owed. The evidence is in hand. It belongs to the email reader, since the specs list no fee among the amounts it reads (02:215, 02:237), so it is not C12's to build. *Ticket:* read a charged fee as an amount of its own on a failed or returned payment, and add it to what is owed, or ask. Proposed P2. Until then the message about the bounce should say that the biller may have added a fee.
11. *Two bills for one month read newest first* (X55). Paid; $10 owed in the example on record. It is the next repair in this slice.

*For information:* sometimes the wrong month of two shows as owing. The total is right and a reminder is on.

## Provenance

```yaml
status: blocked   # triage complete; C12 waits on the owner's answer
verdict: triaged
consult_mode: delegated
model: claude-opus-5-6
tree:
  - repository: /home/claude/ep-c12
    head: "HEAD 9a63d7dda8f396226254044be333b8acb185de43"
    uncommitted_paths_read: []
  - repository: /home/claude/s3
    head: "HEAD 6c4d41ff5d4c9c536f8513022a5410a85b60164b"
    uncommitted_paths_read:   # this dispatch's in/ is untracked; the load-bearing files
      - {path: in/APPROACH.md, sha256: 9b272f452aae79845fc18a6382e4f471b33d0c7ff45db653847bf444e6c0bfb0}
      - {path: in/GATE-273.md, sha256: 0cba3dae30f50f09a98aa844ea6e2246286a84b9b42ff1bd3695388ac5e9ba15}
      - {path: in/STOP-22.md, sha256: e336eea9dcef325ee2326a451d557e6ad90b6b938c950d9a7fc42d37501f4c0f}
      - {path: in/DIAGNOSIS-110-113.md, sha256: c709448e1678caa6a0b76c2dc41d7f3a07f0ffb8c222f77fa29e4b389ae84419}
      - {path: in/OWNER-2026-12-25b.md, sha256: 456b4719f9a1e86b559ccd96a0e91c4b647ea79d2aa134d5423e12eb31fe8610}
      - {path: in/OWNER-2026-12-26.md, sha256: 1f0216cc36e082210c996fc53c461e17ca6e9ccf31f268b99132cd22bb8c2a91}
  - repository: /home/claude/ep-ref   # not a Git root; read-only copies
    uncommitted_paths_read:
      - {path: D-016.md, sha256: 24453620eab5a4cc828237e58e1aed761def2ac34c91f5fd18ca0d14ab88a91f}
```

- *How it was worked:* every history by hand, from the biller's ledger and then the text. Nothing was run, and the trial build was not opened. So H1 and H2 are findings about the text; whether the trial build shares them is unverified. Run both on it.
- *Taken from the record, not checked by me:* the test counts (411, 3, 9,795, 1,406, 117, 131).
- *"Twelve in a row"* is Triage 24's eight and gates 270 to 273.
- *RESULT.md is not written:* the dispatch names this file only. Its verdict is the `verdict` line above.
