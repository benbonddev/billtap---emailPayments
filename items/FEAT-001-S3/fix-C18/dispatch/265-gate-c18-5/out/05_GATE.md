---
phase: vet2
status: needs-decision
verdict: incomplete
gate_round: 2
map_source: inline-unreviewed
date: 2026-12-25
---

# Gate Verdict: what a cycle owes when its statements can be read two ways (C12, X61)

Scoped re-gate of the first section of `in/APPROACH.md` only. "Line n" below is a line of that file. "03:161" is
line 161 of spec 03. The approach's own evidence folders were withheld, so its counts are not checked here.

## Proposal (verbatim summary)

A cycle's own statements are read in date order. Each reading is an amount, a date and the payments that amount already
counts, and what the cycle owes is worked under every reading the statements allow. One figure is the answer; two figures
(`remainingCents` the higher, a new optional `atLeastCents` the lower) raise a `balance_check` card with three answers. A
$0.00 may stand for a credit, which stays with the reading, so a returned payment is owed only as far as the others leave
the bill uncovered. A link to an entry BillTap no longer lists is over, and the email payment counts again (X61).

## Inline Map

**inline, unreviewed.** Abbreviated grounding at `/home/claude/ep-c12`, 9a63d7d.

- `src/engine/combine.ts:97-187` (`combineFacts`): a closed cycle owes 0; else a balance assertion plus payments dated by it
  that ended after it, less counted payments after it (150-160); else the expected amount; else BillTap's side.
- `src/engine/decide.ts:1015-1030` (`zeroStatementChanges`): a $0.00 closes a cycle, or becomes its balance when something is
  still owed at that date.
- `src/engine/decide.ts:1077-1103`: a **later bill's** statement with $0.00 past due writes a $0.00 balance on every earlier
  settled cycle (1092-1099) or closes it. The same statement sets the later cycle's own amount due (1036-1077), and a
  $0.00 there closes that later cycle as "nothing due".
- A return changes only the cycle that holds the payment's allocation (03, "Who owns a claim").
- `src/engine/state.ts:28,190-196` (`MOVED_FIELDS`), `src/records/records.ts:36-37` (card actions), `src/engine/types.ts:308`
  (`CombinedCycle`): the seams the delta extends. `CombinedCycle` has no reader outside `src/engine`; the index only exports it.

## Assumption Ledger

| # | Assumption | Status | Evidence |
| --- | --- | --- | --- |
| 1 | C10b keeps a $0.00 on earlier cycles that payments settled, and $0.00 cannot show an overpayment | verified | `decide.ts:1092-1099`; built engine: two $100 on a $100 bill, $0.00, one returned: $100 owed |
| 2 | Step 5 adds back a payment dated by the balance that ended after it | verified | `combine.ts:150-160`; 07:378; 03:161 |
| 3 | A payment within five days is the spec's own tolerance | verified | 03:33 and the same-payment row |
| 4 | Without a statement amount, BillTap's amount is the bill, also when the kind was never set | verified | 07:377; 03:108 |
| 5 | Nothing outside `src/engine` reads `CombinedCycle`, so an optional field is safe | verified | search of `src`; `index.ts:5` exports only |
| 6 | A refund has no effect but its own question | verified | 03:114; 05 MN-13, ROLE-14; `decide.ts:914` |
| 7 | The rule can be built from its text | verified, with the wording points below | I wrote it out from the text alone; it gave the figure stated in all 23 worked examples I tried |
| 8 | On one cycle taken alone, every false figure falls under a stated limit | verified, but for F1, F2 and F8 below | hand ledgers, after a search over drawn ones to find candidates |
| 9 | **What was paid beyond a bill stays with that bill's cycle** (rule 4, line 39) | **wrong** in ordinary use | The $0.00 comes from the next bill, and a biller sets the excess against that bill. Spec 05 CYC-18 calls a $0.00 due "a credit balance". See M1 |
| 10 | The limits name every ordinary history that reads paid with money owed | **wrong** | M1 |
| 11 | DC-15's refund is the way an overpayment leaves the cycle | **wrong as to scope** | Its facts are right; the carried credit is the commoner twin. See M1 |
| 12 | After a question, the user can read this cycle's balance off the biller | unverified | The biller shows the account. See F3 |
| 13 | The test counts, order counts and tables under "Checks so far" | unverified | evidence withheld |

## Verdict & Reasoning

**(d) incomplete.** One element is missing. The approach is right, and it fits the code's boundaries.

**What holds.** Within one cycle the rule does what it promises. I worked parts, double payments, returns, repayments,
late fees, second statements, late posting and late recording by hand from the biller's side. With dated statements the true
figure came out, or a question with the truth inside it, or a limit already listed. The errors left were coincidences to
the cent, first statements never read, and notices taken by their date, each erring the way its limit says, but for the
gaps in F1, F2 and F8. The question's life (asked on a change of state, answered as the newest word, asked again when
something new arrives, withdrawn when one figure is left) is coherent, but for F3 and F4.

**What does not hold.** The rule treats an overpayment as money that stays in its cycle. The $0.00 it works from is
normally the "past due $0.00" on the **next** bill, and that bill's own amount due is already net of the overpayment. The
credit is then counted twice: once on the old cycle, where it covers the return, and once on the new cycle, whose amount
it has already reduced. When the payment comes back, nobody is told of the difference. This is newly too low, can read
paid on both cycles, and no limit says so.

**On the standard itself** (line 9). It is fit for one cycle. It needs one addition: a cycle's figure must not be right only
because another cycle's is wrong. The exception to MN-04 is defensible, since 03:161 read literally requires it and it errs
high; see F7.

**On DC-15.** The refund limit is described truly: ledger $100 charged, $200 paid, $100 refunded, the other $100 returned, so
$100 is owed; the rule gives $0, as built $100 with that $0.00. "Corrected", no reminder and the refund's own question are
also right. Accepting it is the owner's. But it shows the owner only the less common half of the problem.

## Missing Elements (verdict d only)

### M1. An overpayment the biller carried to the next bill (must change before the freeze)

A $100 bill each month, not marked as varying. October is due Oct 15. The next statement is dated Oct 20 and prints
"past due $0.00" for October and its own amount due for November.

| | History A: paid too much | History B: paid twice |
| --- | --- | --- |
| Paid for October | $130 on Oct 12 | $100 on Oct 12 and $100 on Oct 18, each with its own number |
| Biller on Oct 20 | $200 charged less $130: **$70 due** | $200 charged less $200: **$0.00 due** |
| Returned Oct 23 | the $130 | the first $100 |
| **Truly owed, both bills** | **$200** | **$100** |
| October by the rule | $100 - $130 + $130 = $100 | $100 - $200 + $100 = **$0**, told as "corrected" |
| November by the rule | $70 | **$0**, closed as nothing due |
| Total by the rule | $170, short by $30 | **$0, both read paid, short by $100** |
| Total as built (run) | $130 + $70 = $200 | $100 + $0 = $100 |

- *How ordinary.* As ordinary as the case this delta was written for: the April/May history under "Cause" (line 13) has the
  same shape. $0 is right for April there; the account owes the $100 wherever the May bill took the credit. Setting an
  excess against the next bill is a biller's usual course, more so than a refund. A needs one payment, no duplicate. The
  uncommon part is a return after the next statement, which every $0.00 history here already assumes.
- *Why no limit covers it.* Line 110 (X33) speaks of payments split over two cycles. Here each payment sits wholly on
  October. That line also does not say the error is new, or that it can read paid. Line 95 covers refunds only.
- *Direction.* Too low by the credit the next bill used, until a later notice or statement shows it. Principle 7 calls this
  the worse mistake.
- *What is needed.* A statement of what the design does here, in the limits, with both directions and "newly too low, can
  read paid", and the same decision from the owner as DC-15, since the mechanism is the same: the overpayment left the
  cycle. **Recommended:** name it and widen DC-15 to "an overpayment refunded, or used by the next bill". MN-04 keeps
  October itself at $0, so the rule's figure for October can stand.
- *The other way, if the owner does not accept it:* ask, where a return is covered only by a credit under a $0.00 that a
  later bill's statement gave. That would put a question on the plain double payment, which alternative (c) was rejected for.

### Points a designer can fold in as wording (none blocks)

- **F1. A notice sent between the biller's return and the return's email.** $100 stated Oct 1, paid Oct 10, taken back by the
  biller Oct 17, notice of Oct 18 for $100, return email dated Oct 19. True $100; the rule states **$200** as a fact, as
  built (run). With a $25 fee, $225 against $125. An own statement in the same place asks (rule 3). Fairly ordinary, too
  high, and 03:161 read literally. Line 103 says only "more than five days after a statement", which a reader takes to mean
  that anything sooner asks. By line 9's own test it needs a limit line: for a notice, any later day.
- **F2. Two own statements before the return's email.** $100 stated Oct 1 and paid Oct 5, returned with a $25 fee, $125 stated
  Oct 11 and again Oct 12, return email Oct 13: $225 as a fact against $125. After Oct 12 only the reading that counts the
  payment accounts for the figure, so the other falls away (rule 2). Rare, too high. Add it to the limits, or keep the
  "return already in it" reading through rule 2.
- **F3. The answer is about one cycle; the biller shows the account.** Most questions under a $0.00 arise after the next bill is
  out. $60 and $40 paid on October with no known amount, $0.00 on the November bill for $100, the $40 returned: $0 or $40 for
  October, while the biller shows $140. Entering $140 makes October owe $140 beside November's $100. "Nothing due" has no
  match on the screen either. Ordinary, too high. Say that the card asks for this cycle's part, not later bills, and carry it
  to B3 with a limit line.
- **F4. A question that settles at the higher figure.** $0 or $30, then a later statement makes it $30 as a fact. The card is
  withdrawn, and the cycle was already unsettled, so "a statement that makes a paid cycle owe raises `payment_reopened`"
  (line 82) can be read as firing or not. Two builders differ. One sentence should say which event, if any, is raised.
- **F5. Rule 1, several choices that fit.** "If one of them is dated after the statement, both meanings are real" (line 23) does
  not say what happens when one fitting choice is dated before the statement and another after. BillTap at $100, $40 paid
  Oct 3, $40 dated Oct 6, $60 stated Oct 5: $20 as a fact, or $0 or $20. True $20. Paying in two equal parts is ordinary;
  both readings are safe.
- **F6. A reminder that repeats the bill after it was paid.** $120 stated Oct 1, paid Oct 3, a due-date reminder of Oct 10 still
  says $120 due: $0 or $120, and the reminder comes back. The rule's own example shows it (rule 3), and rule 9 brings in
  reminders that print only a due date, but no limit names it as a cost on a paid bill. Ordinary for billers whose reminders
  do not check for payment.
- **F7. The MN-04 exception for a crossed notice** (line 102) states $100 on a covered bill in the history that most often makes
  people pay twice. The text admits it, and it errs high. An own statement in its place would ask. Since MN-04 is a "must
  never", list the exception for the owner at S3's close beside D-016.
- **F8. A notice with a fee, then an own statement of the same amount.** $100 stated Oct 1, a notice of Oct 15 for $110, $110 paid
  Oct 17, $110 stated Oct 20: asks $0 or $110, although the notice explains the $110, because notices never sit beside the
  statements' readings. Rare. Add a limit line.

## Resolution Record

