## Direction

**Replace rule 13 with a smaller rule. Do not mend rules 13 and 14 again. Use the coordinator's rule with one exception added and one trigger widened.** The owner decides, because it asks in a case the text has so far promised stays "paid", and because the checks are used up.

- *The one misreading behind gates 265 to 268.* BillTap keeps its books by month. A biller keeps one account and prints what is left of it. October's extra $100 is counted for October, and the biller's next figure may already have it in. Rules 13 and 14 say "still paid" unless they find where the money went, so each check finds one more place. The rule has to run the other way: once there is a later figure for another month, BillTap can't show that the extra is still October's.
- *Why not the coordinator's wording as it stands.* It asks in the two most ordinary month-end cases, where nothing speaks against "paid". One is a failed payment made again before the failure's date, just after a normal next bill (05 SEQ-02). The other is a second payment made within days of a normal next bill (adjudication 5's F1, the case this delta was written for). Rule 1 already says that a first statement at BillTap's own amount counts no payment near it. Applied to the next month's bill, that is one sentence. In my draws it halves the needless questions and adds one false figure: a next bill that rose by exactly the extra, which is already a stated limit.
- *One path neither rule 13 nor the coordinator's rule sees.* The later figure can come from the user and not from a statement. On a bill that varies, October ($100) is paid twice. The biller takes the extra off November, and $30 is paid for November with "That was the whole bill". One October payment comes back. October reads $0, November $0, and $100 is owed. As built the same (run). The wording below covers it.
- *One sentence of rule 14 can be read two ways.* It says a statement "that counts none of this month's payments says that nothing had gone". September is unpaid; $100 is paid Sep 20 and recorded on October; October's statement of Oct 1 says $100, with $0.00 past due. October owes $100. Rule 1 says that statement counts no payment, so one builder gets $0, paid. Rule 2 on refunds lets another get $0 or $100. The edit below settles it. Run this history on the trial build (supported-inference: I read the text and did not have the build).
- *What the card must say (B3, S6).* Under this rule nearly every question comes after the next bill, so the biller's page shows both months together. The card should name the other month's figure: "Not counting November's $100.00 bill, does your biller show anything due?" Otherwise a user who enters the $100 shown makes October owe it beside November's. While the question is open two months are open, so a receipt for November asks which month (05 CYC-05).
- *It is smaller to build.* `otherBills` needs days, not amounts to compare, apart from the one exception.

## Rows

| Item | Disposition | Reason and evidence | Follow-up | decided-by |
|---|---|---|---|---|
| Gate 268, element 1 (another month's own second statement) | `fix-now` | Real, and evidence in hand (OWNER-2026-12-25b, "Financial evidence available but disregarded: Fix or ask"). I worked 1a and 1b by hand: true $60 and $100, the text gives $0, and the new rule 13 asks $0 or $60 and $0 or $100. | New rule 13 answers it under a $0.00. Above a $0.00, rule 14 must read another month's own statements too: edit (a) below. | architect-recommendation |
| Gate 268, element 2 (a first statement above BillTap's amount) | `fix-now` | Real. True $100, the text gives $0, the new rule asks $0 or $100. | No clause of its own: new rule 13 compares no amounts here. | architect-recommendation |
| Gate 268, element 3 (a late fee in a notice, a part payment marked late) | `fix-now` | The gate's one clause is right. As built $10, then $0, against a true $60, then $50 (run). It asks only on a bill already past due. | Wording below. Leave out the exemption the gate offers for payments that together make the notice's amount: its own history ($50 and $10 against $60) is that case and would read paid. | existing-decision(D-017; OWNER-2026-12-25b, "Ambiguous evidence resulting in confident Paid: Ask") |
| C12 as a whole | `owner` | Mending has failed four checks running, and stopping leaves the P1 of adjudication 5 as built. The smaller rule narrows what MN-04 has been read to promise in one case (question 2), and a resource stop is never the architect's to settle. | The card below. | owner-pending |
| Question 1 (right size, exact wording) | `owner`, with the C12 row | Right direction. One exception and one trigger to add. | "The rule" and "What it gives up" below. | owner-pending |
| Question 2 (does it narrow MN-04 or a ruling) | `owner` | Yes, in one case only. See "Question 2". | The same card. | owner-pending |
| Question 3 (element 3) | `settled` | Right, and no owner needed: D-017 already says to ask where the emails fit two balances. | As the element 3 row. | existing-decision(D-017) |
| Question 4 (how many more) | `owner`, for one limit | Only the scoped re-gates need raising: 32 to 36, two planned and two margin. | "Question 4" below. | owner-pending |

## Decision card

**FEAT-001-S3, the $0.00 rule (C12)**

**Stage: design check. Status: Decision needed**

You pay October twice. The next bill comes. Then one of the two payments bounces. Is October still paid? BillTap can't tell from the emails, because the biller may have used your extra payment for the next bill, or for an older one. The last four checks each found another way for BillTap to say "paid" with money owed.

- **Ask:** once a later bill is in, BillTap says what it knows and asks what your biller shows, with October's reminder back on until you answer or a later statement settles it. It stays silent, and October stays paid, if you made the extra payment within five days of a next bill for the usual amount, or paid again after the bounce, or if the bounce came before the next bill. The cost: sometimes it asks about a bill that is covered.
- **Keep paid:** the same rule, but a next bill for the usual amount always means October is still paid. Fewer questions. If the biller had sent the extra back without an email, or the next bill had gone up by that much, October reads paid with $100 owed.
- **Stop:** no more design checks. This piece isn't built, and today's code stays: it tells some people that a bill they covered is owed, which the review ranked as must-fix, so this slice can't finish.

**Recommended: Ask.** A usual bill that comes well after an extra payment doesn't show that payment, so BillTap already has a reason to doubt it. A question costs a tap; a false "paid" can cost a late fee.

"Ask" and "Keep paid" each need the design-check limit raised from 32 to 36: two planned, two spare. No other limit moves.

If you do nothing, the work stays parked. Nobody is using this code yet (DF-01, 2026-12-07).

## The rule

**Rule 13, whole, in place of the present one.**

> 13. *What was paid beyond this month's bill may be gone once there is a later word on another month.* The biller keeps one account. It sets such money against the next bill or an older one and prints only what is left, so from then on BillTap can't show that it is still this month's.
>    - *A later word* is a figure for another month of the bill, dated no earlier than five days before the extra was paid. For a later month: an amount its own statement gives, $0.00 included; an amount shown as past due for it; the user's word on it (a payment was the whole bill, the month is settled or skipped, an answer to its question); or a payment BillTap took for its whole bill. What the figure says does not matter. For an older month: a figure that came down by more than that month's own payments explain (rule 14), dated on or after the day the extra was paid.
>    - *One such word counts less.* Where it is the first statement of a later month, for exactly the amount BillTap has for that month, and no older month has come down so by its date, only payments dated more than five days before it can have been used. It counts no payment near it (rule 1).
>    - *What there was beyond the bill* on the day of a word is what was paid on this month by then and stood, less the refunds dated by then, less the bill. A payment within five days of that day, either way, may have been there. One that follows a return was not. A return dated by that day is in it (03:161). Where the reading rests on a later $0.00 of this month, or on "Nothing due", it is the credit that figure leaves.
>    - The higher figure is what a reading leaves with all of that gone, the lower with none of it gone. Amounts are not compared, nothing is capped, and nothing is put back.
>
>    While every payment stands nothing is asked. Nothing is asked either where the return came before any later word, or where a payment dated on or after the day of the return makes it good.
>    - October, $100, paid Oct 5 and Oct 12. November's statement of Nov 8 gives $0.00, $10, $80, $100 or $120. One payment returned Nov 12: October $0 or $100. Returned Oct 16 instead: $0. Paid again on Nov 12 or later: $0.
>    - Paid Oct 5 and Oct 30, November's first statement of Nov 1 for its usual $100, one returned Nov 5: $0. With a second November statement of Nov 10, and the return on Nov 12: $0 or $100.
>    - Paid Oct 28 and again Oct 31, November's first statement of Nov 1 for its usual $100, the first payment's failure dated Nov 5: $0 (SEQ-02).
>    - Paid once with $130 on Oct 12, any November statement of Nov 8, returned Nov 12: $100 or $130.
>    - September not paid, October paid twice, November's $100 with $0.00 past due, one returned: $0 or $100. One payment of $200 for both months, returned: $100 or $200.
>    - A bill that varies, October $100 paid twice, no November statement read, $30 paid for November and "That was the whole bill", one of October's returned: $0 or $100.

**Rule 14: what stays, with two edits.** Its opening and the definition of a fall stay. "Into this month" stays word for word. "Out of this month" stays only for a month that rests on its own statement above $0.00; under a $0.00, rule 13 replaces it. In "Out of this month":

> (a) in place of its first sentence: "Another month's own statement, a past-due notice about it, or the $0.00 a later statement gave it shows such a fall."
>
> (b) in place of its last two sentences: "But what left had been paid by then. So a statement of this month, dated that day or later, says that nothing paid after that statement had gone."

These keep: a statement that repeats its amount while an older month's past due fell (November's $100 of Nov 4 and Nov 10, October's past due gone, $100 paid Nov 9: $0 or $100), and money carried into this month.

**Rule 12** stays as it is. A refund dated by a later word is taken off before the extra is worked out, so it is not counted twice. One told after it adds to it.

**Element 3**, in place of the third point on what a notice counts:

> Only where nothing accounts for it: any later payment dated in the five days after it that is not exactly its amount may be in it already, whether or not it would clear it, and several may be together. A notice of Oct 22 for $5, $100 with a date of Oct 23: $0 or $5. $100 stated, a notice of Oct 22 for $60, $50 with a date of Oct 23: $10 or $60; with $10 more paid Oct 26: $0 or $60.

**Limits to change.**
- "An overpayment that left without a trace" becomes: a refund no email told of, where there is no later word; or a next bill that rose by exactly the extra, where the extra was paid within five days of it. Both can read paid.
- "A payment recorded after a statement that already counts it, and exactly that statement's amount": add "or notice".
- Drop "none of the false 'paid' that are left depends on the order", or say that it speaks of the drawn histories (gate 268, note 1). Show X55 to the owner as a repair put off, not as an accepted limit.
- Alternative (i), "ask after every return of a bill paid twice", stays rejected: with no later word, BillTap still says paid.

**Records.** After an answer, D-017's "an overpayment the next bill used" becomes "what was paid beyond a bill, once there is a later figure for another month". Some rows of the expected list change and need a reviewed supplement. I could not count them.

## Tested by hand

Each worked from the biller's ledger: one account, oldest month first, a statement prints what is left. $100 a month, BillTap has it right, unless said. "Coordinator's" is STOP-21's wording read with the five-day allowance the other rules use. I checked the arithmetic with a small model of my own.

| History | True | Coordinator's | Mine |
|---|---:|---|---|
| 265 A: $130 paid once, next bill $70, returned | $130 | asks $100 or $130 | the same |
| 265 B: paid twice, next bill $0.00, one returned | $100 | asks $0 or $100 | the same |
| 266 (6): extra posts after the bill, second statement $0.00 | $100 | asks | asks |
| 267 M1: next bill cost $110, shows $10 | $100 | asks | asks |
| 267 M2: September unpaid, October paid twice | $100 | asks | asks |
| 267 M2: one $200 payment for both months | $200 | asks $100 or $200 | the same |
| 268 1a ($60 bill) and 1b | $60, $100 | asks | asks |
| 268 (2): next bill cost $220, shows $120 | $100 | asks | asks |
| Paid twice, one bounces before the next bill | $0 | $0 | $0 |
| Paid Oct 5 and Oct 30, usual bill Nov 1, one bounces Nov 5 | $0 | **asks, needless** | $0 |
| Paid Oct 5 and Oct 12, usual bill Nov 8, one bounces Nov 12 | $100, or $0 if the biller prints the month's charge alone | asks | asks |
| Paid again after the bounce | $0 | $0 | $0 |
| Paid once Oct 28, paid again Nov 3, failure dated Nov 5, usual bill Nov 1 | $0 | **asks, needless** | $0 |
| November's payment recorded on October by mistake (Nov 3), then it bounces, usual bill Nov 1 | $0 | **asks, needless** | $0 |
| October's payment recorded on November, November paid as well, one bounces after December's bill | $100 | asks | asks |
| Bill that varies, October known at $80, paid twice, next bill $80, one returned | $0 or $80 | asks | asks |
| $40 of the extra refunded, next bill $40, one returned | $100 | asks $0 or $100 | the same |
| Next bill $0.00, then $40 refunded, one returned | $140 | asks $0 or $140 | the same |
| A refund alone, nothing returned (DC-15) | $40 | $0, no question | the same |
| BillTap has a $100 bill at $50, two halves paid, one returned | $50 | asks $0 or $50 | the same (better than the limit accepted in DC-14) |
| "The whole bill" on November, as in Direction | $100 | **$0, reads paid** | asks $0 or $100 |

*Drawn histories.* 60,000 from my own model, each with an October payment returned and about half paid twice, on a fixed bill. There were no refunds and no second October statement in the draw. They show what can go wrong, not how often it would.

| Of 60,000 | As built | Coordinator's | Mine |
|---|---:|---:|---:|
| Asks, and the bill was covered | 0 | 5,507 | 2,768 |
| Reads paid with money owed | 284 | 18 | 18 |
| Too low, still owed | 0 | 0 | 22 |
| Too high, stated as a fact | 2,480 | 0 | 0 |

- In a separate 60,000 I classified every false figure left under my wording. Each was one of two limits already stated: a payment made before a return but marked on or after it (the 18 are of this kind), or a next bill that rose by exactly the extra (the 22 are of this kind).
- That second limit can also read paid: a bill paid twice whose next price is exactly double. The draw had no such price.
- The coordinator's own counts are unverified. My model points the same way on false "paid". It differs on one claim: under the wording in STOP-21, a payment made again before the failure's date does ask.

## What it gives up

- October paid twice well before the next bill, which then comes for its usual $100, one returned after it: $0 or $100. The text now says $0.
- $105 paid once on a $100 bill, returned after the next bill: $100 or $105. The text now says $100 where the next bill is the usual amount. The bill is owed either way.
- November restated at $100 after the return: the question stays until a statement shows October's past due or the user answers. The text now says $0.
- Three payments, one returned, with the next bill at $0.00: $0 or $100, and often $0 is true.

*How often a real user meets it.* No usage data exists, so this is a guess. If 1 month in 50 is overpaid, 1 payment in 100 bounces, and 1 bounce in 4 lands after the next bill, it is about 1 bill-month in 20,000. Among 10,000 people with ten bills each, that is about five questions a month.

## Question 2: what governs

- 05 MN-04: "A late failure notice for one payment never reopens a bill that another payment covers." 05 SEQ-02: "B still covers the cycle, so the bill stays paid." 03:68 says the same in the Correct row.
- D-017 (owner): "When a cycle's emails fit two balances (D-016), BillTap states neither as fact."
- DC-15 (owner): "We should never confidently tell the user that the bill stays paid when we have evidence that contradicts that conclusion." And: "Avoid introducing additional questions for ordinary payments where the refund cannot affect coverage."
- How DC-15 was applied: "ask where the next statement shows it, a limit where nothing does."

*Where the next figure is not the usual one, or an older month came down,* those rulings already say to ask. No new decision is needed.

*Where the next bill is exactly the usual one and the extra was paid well before it,* it is a step past what the owner was told. The design has promised $0 there, and rejected asking because of MN-04. The reminder comes back on a bill that may be covered. That narrows a "must not" row, so it is the owner's.

The coordinator's wording narrows more. It would also ask in SEQ-02 when the failure is dated after a usual next bill. I advise against that part whatever the owner answers.

If the owner chooses "Keep paid", change one phrase of rule 13. In "One such word counts less", "only payments dated more than five days before it can have been used" becomes "it says nothing was used".

## Question 4: how many more

| Counter | Used and limit | Planned | Margin | Raise |
|---|---|---:|---:|---|
| Scoped re-gates | 32 of 32 | 2 | 2 | **to 36** |
| Impact rounds | 18 of 20 | 1 (c19) | 1 | no |
| Deep review cycles | 31 of 36 | 2 (C32 and one after its fold) | 3 | no |
| Review returns | 31 of 40 | 2 | 7 | no |
| Assignments, this one counted | 269 of 285 | 7 (2 re-gates, about 3 for c19, 2 reviews) | 9 | no |
| Repair 4 code review, for the build of C12 and C13 | 3 of 14 | 4 to 6 | 5 to 7 | no |
| Integrated review | 1 of 15 | 2 | 12 | no |
| Outer S3 review | 18 of 31 | 2 to 4 | 9 to 11 | no |

- The planned numbers are my judgment, not a record. Eight checks in a row found something, so expect the first of the two to return wording at least.
- *A stopping rule for the margin.* If a check finds one more place the extra went that rule 13 does not ask about, take out "One such word counts less" and ask there too. Do not add a clause. If it finds a needless question, state it as a cost.
- Give the next check this list of histories with its expected results, and the owner's answer on MN-04, so it does not return the usual next bill as a gap.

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
    head: "HEAD bea7492132a0ccc5c2ff87deb91e0839dc564388"
    uncommitted_paths_read:   # this dispatch's in/ is untracked; the load-bearing files
      - {path: in/APPROACH.md, sha256: bbe57ae5e4b922ae7cb694187434d42ead45195afd5de27394dc1c074955a26b}
      - {path: in/GATE-268.md, sha256: db039e13374b5b3c69581afb7310408464cbfad154fe7ea8591a8a1b0d21b303}
      - {path: in/STOP-21.md, sha256: f274546b38a603b31c8001afd6fc721d515a56ea6db7aac99e388f1598d67dc8}
      - {path: in/DIAGNOSIS-107.md, sha256: 880db1daec652b05919e05a9eee06a2752918d5f8f07bc88ac164476cf710b86}
      - {path: in/OWNER-2026-12-25b.md, sha256: 456b4719f9a1e86b559ccd96a0e91c4b647ea79d2aa134d5423e12eb31fe8610}
      - {path: in/C18-ADJ-5.md, sha256: 55501d1efcfacb114fba6a96a7779cac69525387874f92e628c0c0d058588950}
  - repository: /home/claude/ep-ref   # not a Git root; read-only copies
    uncommitted_paths_read:
      - {path: D-016.md, sha256: f98086935670ff91358caf855bd7001487f8bb533f4cf873f931cc923d03976d}
```

- *Run:* the built `combineFacts` on a disposable copy, for the as-built figures of F1, SEQ-02, 268 1a and 1b, element 3 and the "whole bill" history. The rules' own figures come from reading the text and from my model, not from the trial build, which I did not look for.
- *RESULT.md is not written:* the dispatch allows this file only. Its verdict is the `verdict` line above.
