# Questions map for the designer: round v20, C30-1 and the related X60 report

Not for researchers. Source: `in/RAISE-C30-1.md`. No `in/SOURCE.md` was in this dispatch, so nothing here is checked against the original assignment. No repository, plan or design file was read.

## 1. The source, sorted

### Observed (testimony; under test)

| # | Report | Conditions | Missions |
|---|---|---|---|
| O1 | Built results for K after each step of H1: 0, 4000, 4500, 0, then 4500 with `R6.failed.reopen`, high | 9a63d7d, fixed $100 bill, K due May 1 | M06.1 |
| O2 | Built: 4500 in all 10,080 orders that keep each payment before its own return | as O1 | M06.2 |
| O3 | With C12: final result 0, settled, `R6.failed.correct`, medium; 0 in 8,904 orders and 4500 in 1,176 | reviewer's prototype from the plan's text | No mission: C12 is unbuilt. M05 and M06 supply the built side |
| O4 | With C12: a $0.00 dated before the return but read after it turns the cycle to paid with no card or effect | prototype | Built side: M06.4, M05, M14 |
| O5 | K's own $0.00 of Apr 28 in place of the May 10 one gives the same result | prototype | Built side: M06.3 |
| O6 | X60: $100 statement, $60 paid, own statement of $40 → $0, paid; same at f91b06b and 9a63d7d | gates 231 and 234 | M08 (H2) |

### Requirements and their authority

| # | Requirement | Authority cited | Missions |
|---|---|---|---|
| R1 | A statement's balance is not reduced again by payments it already reflects | 05 MN-62 | M16, M04 |
| R2 | A returned payment must not leave a cycle reading as paid while money is owed | R1, R7 and principle 7, as the raise cites them | M16, M05, M06 |
| R3 | A verified statement's amount is the expected amount; every counted payment is subtracted | 03:108; 07 step 4 | M16, M01, M03 |
| R4 | Only a past-due amount is treated as a balance of its date | 03:161 | M16, M03 |
| R5 | The result does not depend on read order | implied by the raise and by the "every order" proofs; no text cited | M16, M06, M11 |

### Suspected explanation (claims under test)

| Claim | Missions |
|---|---|
| C9 makes the $45 the cycle's balance as of Apr 24 (`decide.ts:1067-1073`; D-012) | M03, M09 |
| The next $0.00 replaces that balance | M05, M09 |
| The amount owed then falls to step 4: $45 less the $60 | M01, M04, M05. That C12 *newly* reaches step 4 is a plan claim |
| Step 4 already reads the own amount: true of a whole-bill statement, false of a statement of what is left | M03, M13 |
| The $45 statement reads correctly because a balance already stands; the $40 of X60 does not because none does | M03, M07(d), M08 (H2) |
| Slice 5 alone creates the wrong result | Built side: M06. The rest compares the plan |
| No text says what a second own statement's amount means after a payment | M16 |

### Proposed remedies (claims under test)

| Remedy or its stated consequence | Missions |
|---|---|
| **Preferred:** also keep, as a shown figure, the amount above $0.00 of each dated own statement except the earliest dated one, with a $0.00 counting toward "earliest" | Facts it rests on: M09, M10, M11 |
| It needs the earliest own statement identified in any read order | M10, M11 |
| An older own statement would sometimes write a change where it writes none today | M14 |
| It broke the exact change lists of S-14 and S-75 G | M15, M14 |
| Cost: a reminder repeating the whole amount after an unposted payment can leave too much owed, as built, and never too little | M08 (H6), M07(a) |
| **Narrower:** write `note_owed` whenever C9 writes an own statement's amount as the balance; 0 remains in 7,224 orders | M09, M03, M11. The count is a prototype result: no mission |
| X60: reading the amount as a balance of its date repairs H2 and breaks a payment dated on its statement's date | M04, M08 (H5, H8) |
| X60 needs a rule that tells a restated remainder from a repeated bill | M13, M08 (H2, H3, H4, H6), M16 |

### Must stay true
- Built results for (27), (24) late charge, (32), and (21) with three own statements. Their class is covered by M07 and M15. **Their exact histories are not in my inputs**, so no mission states them.
- The exact change lists of S-14 and S-75 G, unless the design supplements them: M15.
- The four X60 acceptance results below.

## 2. Acceptance cases

The expected figures come from the source. They are withheld from researchers.

| Case | Expected | Missions |
|---|---|---|
| H1, every read order | 4500 | M06.1, M06.2 |
| H1 with K's own $0.00 in place of the next statement's | 4500 | M06.3 |
| H1 with the $0.00 read after the last return | 4500 | M06.4 |
| (25): restated amount, then a $0.00, then a return | 4000 (the plan now pins 0) | M08 (H7) is the nearest form I could write; M07(c) |
| (27), as control | 0 | M07, M15; history not in inputs |
| X60: $100, $60 paid, then $40 | $40 | M08 (H2) |
| X60: a repeated $100 after $100 paid | not stated by the source; presumably $0 | M08 (H3) |
| X60: a corrected $80 with nothing paid | not stated by the source; presumably $80 | M08 (H4) |
| X60: a payment on the statement's own date | not stated by the source | M08 (H5, H8), M04 |

H5 to H8 and the M07 variants are mine: they widen the single examples to their class. H6 comes from the raise's stated cost. H7's $60 return and dates are my choice.

## 3. No code question

- **C12's sentence on the statement's own amount, limit X60, row (25) and D-016's one-line rule must agree.** This is consistency between plan texts and rests on no code fact.
- **The stated limit does not cover the case.** This is a judgment of the plan's text. Its code premise is in M03 and M08.
- **Planned C18-12 rows would pass with the defect present.** This is a judgment of planned tests. M15 covers the built tests only.
- **`verdict-class: minor-local` and blocking severity.** This is review classification.
- **Prototype counts under C12 and under both amendments.** They describe unbuilt code. Re-establish them against the amended candidate, in a change round or a proof.

## 4. Strengths of guarantee the source leaves open

1. **Read order.** (a) The result is the same in every order that keeps a payment before its return. (b) The same in every order at all, including a return read first. (c) Only correct in date order. The raise tests (a), and the narrower form reaches only (c). M11 reports how a return read first is handled.
2. **What survives a $0.00.** (a) The newest figure above zero before it. (b) Every dated figure above zero. (c) Only figures from statements after the first.
3. **Direction of error.** (a) Never too little owed. (b) Exact. The preferred form's stated cost accepts (a).
4. **Scope of "own statement".** Dated and verified only, or also undated, unverified, same-date and re-attributed ones (M10, M07(f), M07(g)).
5. **X60.** (a) Repaired in this fix. (b) Remains a stated limit with C30-1 closed. The preferred form is reported to give 4000 for (25), so the two reports overlap without being the same.

## 5. Questions only the human can answer

Each goes through the scope triage first, and only if M16 finds no text that settles it.

1. When a second own statement gives less than the first, a payment is counted, and the email's facts cannot tell a remainder from a corrected bill, should BillTap treat it as what is left, as a new total, or ask? Principles 5 and 7 bear on this.
2. Is it acceptable to show too much owed when a reminder repeats the whole amount after a payment the biller has not posted?
3. Does any store exist outside the repositories that holds records written by an earlier revision? M12 can show only which shapes are producible.
