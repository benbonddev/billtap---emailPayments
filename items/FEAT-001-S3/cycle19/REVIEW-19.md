# Closing code review of FEAT-001-S3, the decision engine (outer cycle 19)

## Verdict

**Not clear. Six findings are above P3: three P1 and three P2.** None is in the balance rules. All six are about identity: which payment, or which month, an email is about, before the balance rules get it. Four of them can read "paid" in silence with money owed, each against something BillTap had been told. I found none of them in `KNOWN.md` or the limits it points to. Where one touches a known defect, I say so.

The weak spot is the user's own mark ("I paid this") beside the emails. The same facts give the right answer if the email is read before the mark, and a wrong one if it is read after, or the reverse.

| # | Severity, class | In one line | Repair now? |
| --- | --- | --- | --- |
| 1 | P1, defect | An autopay that the user also marked as paid counts as two payments: the biller says it failed, the month stays paid | Yes |
| 2 | P1, defect | The confirmation number of a receipt that confirms the user's mark is thrown away: the payment counts twice, or its return ties to nothing | Yes |
| 3 | P1, defect | A month the user deferred takes the next month's bill | Yes |
| 4 | P2, defect | One payment counts on two months, and BillTap's question about it goes away | Yes |
| 5 | P2, defect | A retry that bounces as well: BillTap asks which, and offers the one that had already failed | Yes, small |
| 6 | P2, defect | Two bills on one sender: a return that quotes a known payment's number still asks | Yes, or with X71 |
| 7 | P3, architecture | Time for one email on long accounts | No; measure at S6 |

Every history below is $100 a month on a fixed bill unless said, and was run on the real `decide` and `applyChanges`. "User marks" means an entry in BillTap. September is paid or clear.

---

### 1. [P1, defect] An autopay that the user also marked as paid counts as two payments

**Emails.** Run: `probe/t16.js`, `t15.js`.

| Day | What happens | October |
| --- | --- | --- |
| Oct 1 | Bill, $100 | $100 |
| Oct 5 | "Autopay of $100 scheduled for Oct 12", schedule S1 | $100, held |
| Oct 12 | The user marks October paid | $0 |
| Oct 13 | "Your autopay failed", schedule S1 | **$0, paid** (`R6.failed.correct`, medium: another payment still covers it) |

**Right:** October $100, reopened, high. 03:15: an attempt is "one transfer, which several claims can describe", and a mark is an attempt too. The DD-30 rule (S3 notes, A4) fails the user's entry together with its email half.

**Cause.** `heldByBilltap` (`month.ts:558`) pairs an entry only with an *accepted* email payment. A scheduled one is never paired, so `correctionChanges` ends the scheduled payment alone and the mark covers the month.

**Two more forms of it:**
- *The failure is read first,* then the user marks October with the date Oct 12: $0, in silence. Had it been a receipt that came back, rule 10 asks ($0 or $100; control in `t16.js`). `enteredAgain` (`month.ts:521`) never sees a payment whose source is `scheduled`.
- *Nothing goes wrong at all:* notice, mark, receipt. BillTap asks "same payment, or a second one?" (`R9.ask`, through `confirmChecks`, `owner.ts:443`). That is every month for a person who marks autopays. 03:35 says the receipt attaches as evidence. If the payment is then returned by its number, BillTap asks which payment came back, and the month stays paid.

**Known?** No. X71 has the notice read *after* the mark, and questions. Here BillTap has read the failure, tied it to the right payment, and says "still covered".

**How likely:** high. It needs autopay with notices, a tap on "paid", and a declined card. In my simulation of autopay homes, 660 of 3,857 read too low at some time; before I added marks and declines, about 3 in 1,000 homes did. (I drew many marks and declines, 60% and 20%, and most but not all of the 660 are this finding.) The next bill's past-due line ends it.

**Smallest repair.** Pair a scheduled or assumed payment with a standing entry on its month, of its amount and within five days. A failure or return ends both. A *cancellation* must not: there the mark may be the payment made instead. Rule 10 should read a failed scheduled payment too, and the receipt's check should leave the paired entry out. I tried the first part on a scratch copy: the failure reopens October at $100, and no engine test that I ran changed.

**Confidence:** high.

---

### 2. [P1, defect] The number of a receipt that confirms the user's mark is thrown away

When a receipt confirms an entry, `put_overlay` keeps neither its confirmation number nor its date (`decide.ts:970`, `state.ts:304`). An email payment keeps its number. So every later email with that number is a stranger.

**Form a, counted twice, in silence.** Run: `probe/t14.js`.

| Day | What happens | October | November |
| --- | --- | --- | --- |
| Oct 20 | The user marks October paid; receipt #Q1, $100 | $0 | $100 |
| Oct 26 | "Your payment #Q1 has posted", $100 | $0 | **$0, paid** (`R9.auto`, a second payment) |

Right: November $100. CYC-06: "never counted twice or applied to the next cycle". Without the mark, the same two emails give November $100.

**Form b, a returned payment stays counted.** Run: `probe/t13.js`, C. October is $200. The user marks $100 on Oct 5, and receipt #Q1 confirms it. Oct 8: "Payment #Q1 was returned", with no amount. BillTap raises an alert and changes nothing. The other $100 is paid on Oct 12: **October reads paid, $100 is owed.** Right: $100, by SEQ-01 and 03:157 ("matched to its payment by confirmation number").

**Form c.** The same with an amount, where the user marked it later than the return's date: receipt of Oct 5, marked with the date Oct 8, returned Oct 7 (`t12.js`, history 4). On a month paid in one sum, form b asks instead, and the month stays paid meanwhile (X71's effect). With two equal marks, each confirmed by its own number, a return that quotes one of them asks which (`t2.js`).

**Known?** No. X69 is about a payment BillTap has *no record of*. Here it confirmed that very payment from an email with the same number. The stated limit on a receipt sent again is for one "that prints no date and no number". NOTES A22 (2) says entries carry no numbers, but does not weigh that a receipt had given one.

**How likely:** medium. Marking and receipts together are ordinary (SEQ-10). Form a needs a later email about the payment, dated more than five days after the mark. Form b needs a return without an amount, or a late mark.

**Smallest repair.** One optional field: the number on the overlay. A receipt or correction with that number is about that entry, before any test by amount or date. Tried on a scratch copy: all histories above come out right, and the 1,221 engine tests I ran pass.

**Confidence:** high.

---

### 3. [P1, defect] A month the user deferred takes the next month's bill

`HostOccurrence.dueDate` has the deferral applied (`ports/host.ts`). `resolveStatement` (`owner.ts:250`) gives a bill to the first month due on or after its date, and `pastDueCycle` (`owner.ts:271`) gives a past-due amount to the month before. The user's deferral moves the month in BillTap; the biller does not know of it. Once October's new date is on or after November's bill, that bill is October's, and November's past-due line is September's.

Runs: `probe/t7.js`, `t8.js`. October deferred to Nov 3 or Nov 5.

| History | BillTap says | Right |
| --- | --- | --- |
| October not paid. Nov 1: $100, and $100 past due | **September, paid, is reopened at $100 with a high alert.** $300 in all | September $0, October $100, November $100 |
| October paid Oct 25, in time. Nov 1: $100, nothing past due | October $0 or $100, and a question | October $0 |
| The bill varies, October $100 not paid. Nov 1: $30, no past-due line. The user pays the $30 shown | **October reads paid** | October still owes $70 |
| The bill varies. Nov 1: $0.00 due, $100 past due | October closed as nothing due, September reopened at $100 | October $100 |

The same histories without the deferral come out right where I ran the control (the first two). In the third, November keeps BillTap's own $100, so the sum may be right by chance while October is not.

**By which text:** 03, "Who owns a claim": a statement is matched against "the account, period and balance it names". 03 "Bill edits" gives a deferral one effect: a receipt that arrives asks.

**Known?** No. Neither the handoff nor the limits speak of a deferral, and no engine test sets one. It is not X75, where the notice's date decides.

**How likely:** medium to high. Deferring is a BillTap button, used by people who are late. Where bills come 25 days ahead, a deferral of a week is enough.

**Smallest repair.** Order months for statements, past-due amounts and $0.00s by the biller's due date, not the deferred one. `CycleState.dueDate` holds it where the month was known before the deferral, but the engine never reads it. Where it was not, the host has to give it, so the port needs one field. Windows and reminders can keep the deferred date. I have not tried this one.

**Confidence:** high on the behavior; the repair needs the host's word on the field.

---

### 4. [P2, defect] One payment counts on two months, and the question goes away

**Emails.** Run: `probe/t10.js`, a and b. September's $100 is not yet marked.

| Day | What happens | September | October |
| --- | --- | --- | --- |
| Oct 1 | October's bill: $100, nothing past due | $0, closed by the bill | $100 |
| Oct 1 | Receipt: $100 paid Oct 1, goes to October | $0 | $0 or $100, BillTap asks |
| Later | The user marks **September** as paid on Oct 1, which is what they paid | $0 | **$0, paid; the question is gone** |
| Nov 1 | Bill: $100, and $100 past due | $0 | $100, reopened |

Right: October $100. If the user marks September *before* the receipt is read, October stays at $100 and BillTap asks.

**Cause: two rules for one question.** A receipt is compared with the user's entries on every month (`entriesThatFit`, `owner.ts:520`). The view pairs an entry with an email payment only inside one month (`month.ts:544`). The mark then explains September's $0.00, so the doubt about October ends.

The same after the user taps Record on the early-payment card for a receipt of Sep 29 (c), and where the email's payment went to September and the user marks October (d).

**How likely:** uncommon. It takes someone paying about a month late, and mail and mark on different months. There is no safe fallback: a true act of the user removes a right question. Hence above P3.

**Smallest repair.** When a bill's months are worked, compare an unlinked email payment with equal entries of the bill's other months within five days, unless marked as separate. Read it with and without, which asks. T-X8 leaves linking to S6, but says nothing of two months.

**Confidence:** high.

---

### 5. [P2, defect] A retry that bounces as well asks which payment, and offers the dead one

**Emails.** Run: `probe/t2.js`, first two. No numbers. $100 paid Oct 5, returned Oct 8 (reopened, right). $100 paid Oct 14, returned Oct 18. BillTap: `R6.several`, "which payment?", and **October stays paid**. The card lists the payment of Oct 5, which BillTap already holds as failed. Picking it would change nothing.

**Right:** reopen at $100. 03:157: matched "by amount and date when exactly one **accepted** payment fits". One does.

**Cause.** In `resolveCorrection` (`owner.ts:736`) a payment that has ended still counts as a match by amount, so that a second notice of one failure finds it (A22). Matching by number already prefers the live payment (cycle 9).

**Known?** In part. X71 covers the month reading paid while BillTap asks, but its reason is that the email really fits several. Here it does not, so the question would still be needless once X71 is repaired.

**How likely:** medium. An account short of money often bounces twice.

**Smallest repair.** Where exactly one standing payment fits by amount, leave out those that had gone out and ended. A scheduled one that ended must stay in: S-82 (22) pins that question. Tried, with entries likewise: both histories reopen, and no engine test I ran objects.

**Confidence:** high.

---

### 6. [P2, defect] Two bills on one sender: a number that names a payment is not heard

**Emails.** Run: `probe/t6.js`. Bill A, $100, and bill B, $60, one sender, no account number in the email. A's October was paid with #N1. "Your payment #N1 of $100 was returned": `R6.several`, "which payment?" over both bills, and **A stays paid**. The same where BillTap knows both account numbers and the email prints none. A second receipt for #N1 asks "which bill?".

**Right:** reopen A. 03, "Who owns a claim", first row: a return that identifies a payment is matched against existing payments. SEQ-01.

**Cause.** `resolveEvent` (`owner.ts:207`) counts every bill that gives any answer. Bill B's answer is "no payment of mine, so this month", and weighs as much as A's match by number.

**Known?** X71's table lists "two bills" as a reason for asking. It does not say that the email had named the payment.

**How likely:** uncommon; it needs two bills at one biller and numbered emails.

**Smallest repair.** Where one bill alone holds a payment with the claim's number, it is the owner. Tried: right in all three. One synthetic test (S-71 I, "primary") that I take to pin the old route then needs another example. If X71's repair comes first, this is only a needless question and can wait.

**Confidence:** high.

---

### 7. [P3, architecture] Time for one email on long accounts

Slowest single email, on Node on this busy machine: 0.2 s on a monthly bill of three years, 0.8 s at five; 0.6 s on a weekly bill of one year, 1.8 s with a return every 13 weeks; 7.2 s on a monthly bill of three years with an extra payment every third month and repeated undated bills. A phone will be slower, and the list of months only grows. Not for now: measure on a device at S6, and decide there how far back a bill is read.

## What I would repair now, and what not

- **Now:** 1, 2 and 3; then 4 and 5. Findings 1, 2 and 5 are a few lines each. 3 needs one decision on the host port.
- **With X71, or now if cheap:** 6.
- **Not:** 7, and what is listed under "Dismissed".
- **Tests to add:** a user's mark before and after every kind of email about the same payment; a deferred month beside the next bill; two bills with numbered emails. The permanent short-history search puts payments on record directly and never sends a receipt or an autopay notice through `decide`, so it can't see findings 1, 2, 4 or 5.

## What I ran

- The engine and core tests on the unchanged source, without the short histories, the store and the scripts: the tail of the output showed every suite passing. The production type check passes.
- **Random homes** (`probe/sim.js`, `simb.js`, `simw.js`): each keeps the biller's own account beside BillTap's, sends receipts, autopay notices, returns, refunds and past-due notices through `decide`, and answers the payment cards as a truthful user would. About 10,900 monthly homes for too low, and 2,940 weekly and two-weekly ones; about 10,500 for too high.
- **Random nonsense** (`fuzz.js`): about 4,000 short histories and a longer batch, with two bills, cards, moves, skips, answers, spam and odd claims. No throw, no record that can't be read back, and the order of the collections handed in changed no decision. Replay gave every proposal again in full.
- **Moving a due date** to a replacing month kept every figure, in 3,000 histories (`fuzz2.js`).
- Trial repairs on a copy in `/tmp/rv19-work/fix`, against 1,221 engine tests (not the short histories, X55, view or outcome-table suites). `src` is unchanged.

The probes need `probe/build.js` run first; it compiles `src` to `/tmp/rv19-work/dist`.

## Dismissed

- *A return read before its receipt or mark, or a late return taken for an older bounce:* X69 and X42, no worse than they say.
- *$100 recorded on the bill's very day or just after it:* stated limits.
- *A failed card and a successful payment on the same day stays owed:* 03, "Same day".
- *A retry's notice read before the return goes to the next month, and its receipt asks:* errs toward owing.
- *Late weekly payments each ask which week:* 03 says so.
- *Two equal payments three days apart read as one:* the same-payment rule; errs toward owing.
- *A month cancelled in BillTap still shows its amount and can alert:* no text says what it should do. One for S6.

## Not reached

- Cards tracked by balance or minimum, and two bills on one sender, were fuzzed for throws and order, but not held against a biller's account.
- Assumed autopay and the hold's end (S4), the balance question's answers in the random homes, and the full `--deep` search.
- Whether the host lists a replaced month as cancelled beside its successor. If it does, `displace` leaves the payments on the old one, while `months.ts` ignores that month. H-03 should settle it.

**Residual risk: medium** until 1 to 5 are repaired. The balance rules held in everything I ran.
