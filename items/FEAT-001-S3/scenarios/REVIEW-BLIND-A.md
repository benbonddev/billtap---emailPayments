# REVIEW-BLIND-A: blind scenario review, group A (S-01 to S-39)

Role: scenario-reviewer, first (blind) dispatch. Slice FEAT-001-S3, branch `item/FEAT-001-S3`. Dispatch commit
d5667a3; the working tree was at 686b667, and `git diff d5667a3 HEAD` is empty for every file this review read.

**Read:** `CLAUDE.md`; `S-01.inputs.md` to `S-39.inputs.md`; `FIXTURES-A.md` (literals, notation and standing input
assumptions only); `REQUEST.md`; `08_HANDOFF.md` sections Conventions, C2, C4, C4a, C5, C7 and Slices S3; specs 00 to 07;
`decisions/IN-FORCE.md`; `context/CONTRACTS.md`. **Not opened:** any `S-nn.md`, INDEX-A/B, FIXTURES-B, any other REVIEW
file, `build/`, `src/`, `scripts/`, any other item, BillTap code.

Every figure below is worked by hand from the inputs and those passages. FIXTURES-A statements that rest on the design
notes (rule IDs, the window and watch formulas, the monitoring mapping, card priorities, "expected shapes") were **not**
taken as given. Where this review uses the same rule, it derives it again from 03, 05, 07 or the handoff and cites that
passage. Rule IDs and `Decision.result` are not asserted: the dispatch does not ask for them, and their table is in a
design note this review may not read.

**Citation shorthand.** 03 R1..R9 = 03 "Outcomes", numbered rules 1 to 9. "03 Auto row" etc. = a row of 03's outcome
table. 03 HR = "The reminder-hold rule". 03 MR = "Matching rules". 03 WHO = "Who owns a claim". 03 CW = "Check windows
and cycle assignment". 03 REL = "How emails relate". 03 WP = "Watch period and corrections". 03 OOC = "Old open cycles".
03 MON = "Monitoring events". 01 W "x" = row x of 01's Wording table. 07 BTN = 07 "Every button has one action". 07 CV n
= step n of 07 "The combined view". H-C4 etc. = handoff section. Money is in cents; `$100.00` = 10000.

---

## 0. Standing derivations

### 0.1 Auto conditions (03 Auto row), numbered for the working

| # | Condition (03's words, shortened) |
| --- | --- |
| A1 | Bound sender |
| A2 | Verified, with the signer accepted by the final owner's binding revision (06 `acceptSigner`) |
| A3 | Received claim reporting a completed payment |
| A4 | Not from spam |
| A5 | Exactly one bill and open cycle can own it, not as an early payment |
| A6 | Amount from the binding's label, an Auto-eligible directory template (or Phase 2 sources) |
| A7 | Amount matches: equal to the remaining amount for a fixed or statement-backed cycle, or within ±15% of the last paid amount for a variable bill whose binding has never produced a verified statement and whose usual-range setting is on; never above a fixed or statement amount |
| A8 | Binding has a recorded payment, or exact match on an Auto-eligible template with the amount equal to expected |
| A9 | Not demoted |
| A10 | Not a copy |
| A11 | The amount is a paid amount, never an amount due or a balance |
| A12 | The cycle has no other accepted payment |
| A13 | A fresh stamp when a directory template supplied the amount |

H-C5 adds a degraded-trust rule for `uncertain` occurrences and no money decision when `captureComplete` is false;
every input here has `uncertain false` and `captureComplete true`, so neither applies.

Standing input reading (FIXTURES-A section 3, a standing input assumption): `autoLevel auto` means the binding has a
recorded payment (A8). The default binding has no `directoryEntryId`, so it is user-captured: 01 "Wording" then names
the sender's domain, `acmepower.example`, wherever 01's example says "Xfinity email" or "Xfinity says".

### 0.2 The reminder-hold rule (03 HR), used for every scheduled claim

H1 one owner, not as an early payment; H2 enough money: the cycle's expected amount minus payments already allocated
(or the variable-bill range); H3 still current; H4 an end: autopay, end of the 3rd US banking day after S; one-time, end
of the 1st US banking day after S; H5 a backup at noon on the day after the hold ends. Plus the Pending row: bound,
verified, not from spam, a fresh stamp on a template binding. Failing any gives Notice (03 R8).

### 0.3 Windows (03 CW; H-C4 "Windows and the watch read")

A cycle's window opens at its verified statement's date; otherwise at the later of the day after the previous cycle's
paid mark and D − 21 (monthly). Before every open cycle's window has opened, a new payment belongs to the oldest open
cycle as an early payment. When the previous cycle has no paid mark (it is itself open), only D − 21 exists; this
review takes D − 21 (the only term "the later of" can read).

### 0.4 Watch period (03 WP)

"until the later of the next cycle's window opening and 14 days after the mark, but never more than 35 days":
`min(M + 35, max(nextWindowOpen, M + 14))`, with M the paid mark's date. The inputs give only the payment's
`effectiveDate`, which this review uses as M; no scenario's answer changes if the mark was recorded a few days later.

### 0.5 Monitoring (03 MON)

`payment_failed` Alert, high. `payment_reopened` Reopen, high. `payment_corrected` Correct, medium.
`payment_needs_review` Reconcile or Review, medium. `amount_changed` recorded amount differs from expected beyond
tolerance, medium. `payment_confirmed` Auto or a recorded Ask, silent. `payment_assumed` Autopay assumed, silent.
`payment_scheduled` Pending or Notice, silent. Statement, Ask and Ignore raise none.

### 0.6 Combined view (07 CV 1 to 8; H-C4 `combineCycle`)

- Counted: accepted payments (email and BillTap's); failed, cancelled and withdrawn count for nothing (07 CV 2;
  H-C2 `withdrawn`).
- Closed (`nothing_due`, `settled_per_statement`, `skipped`): owes $0, settled, adds nothing to totals (07 CV 3, 8).
- With an expected amount (statement, minimum due, whole bill, assumed from range): owed = that amount, and 07's
  arithmetic applies (H-C4).
- With a balance assertion: still owed = balance + payments dated on or before the statement that failed after it −
  counted payments dated after it (07 CV 5).
- Otherwise (H-C4): still owed = BillTap's side − counted email payments BillTap doesn't hold, floored at 0. BillTap's
  side = 0 if a BillTap payment with intent `settled` still settles (H-C4 table), else `owedCents` − BillTap payments
  that count. Owed (07 CV 4) = `owedCents` (C5 has no adjustments).
- Settled: still owed is 0 and no payment is flagged (07 CV 6). Not yet scheduled = still owed − a verified scheduled
  amount this cycle alone owns (07 CV 7).

### 0.7 Input gaps (about the inputs, not the passages)

- **G-a** No scenario states `Switches`. Taken as `autoEnabled true` and `usualRangeAvailable true`. If `autoEnabled`
  were false, each Auto below would be stored as `shadow` and the claim would become an Ask (H-C7 "Switches").
- **G-b** S-24 case B's stored state shows `att-1` still accepted. That cannot be the state after the original return
  email was processed, but the Ignore holds whatever the state.
- **G-c** S-31 case B lists no `bill-A@2026-11-07`, although H-C4's watch read always includes the next cycle (see NS-22).

### 0.8 Not-settled points used in several scenarios

Every point below is "not settled by the passages". Each scenario cites these by number, and the numbering continues
in the scenarios. The full list is in section 2.

- **NS-1. The outcome of a received claim that attaches as evidence to an existing payment** (an email attempt,
  an assumed attempt, a failed attempt, or the user's own entry), and so its Monitoring event. 03 names the effect
  ("Claims attach to one payment attempt", "kept as evidence", "upgrades the payment from assumed to reported",
  "attaches to that payment as evidence"), but none of 03's twelve outcomes is written for it. H-C4a lists "attach to a
  manual payment" as a transition beside the outcomes. Alternatives: (a) Auto, with no new money, raising
  `payment_confirmed` silent (03 MON "Auto or a recorded Ask"); (b) Ignore ("No bill change; logged"), raising none.
  An upgrade of an assumed payment changes the payment, which favours (a) there; keeping evidence on a failed payment
  changes nothing, which favours (b).
- **NS-2. Whether the attached claim's fields replace the attempt's own:** its `effectiveDate` (a 10-03 receipt
  joined by a 10-04 "posted" email; an assumed payment dated with its scheduled date 10-05 upgraded by a receipt dated
  10-08 or 10-09) and, where the attempt has none, its confirmation number. Alternatives: keep the attempt's values,
  or take the reported claim's. 05 FM ("no due or scheduled date becomes a payment date") presses for the receipt's
  date on an upgrade from assumed, but no passage says so.
- **NS-3. Owner representation for a failure or credit claim that is not tied to exactly one accepted payment**
  (S-08, S-17), for a receipt tied to a failed attempt that asks about a new payment (S-34 C), and for a credit that
  matches a payment (S-39). H-C4's `OwnerResolution` has `existing_attempt | owner | candidates | none`. Alternatives:
  `existing_attempt`, or `owner` on the cycle the payment or the date points to. The outcome is the same either way.
- **NS-4. Where a Statement records the window's new opening date.** 03 CW: "Window opens at the cycle's statement
  date when a verified statement arrived". C2's `CycleState` has no field for it (the inputs show a `statementDate` that
  C2 doesn't list). Alternatives: a new `CycleState` field, or derived from the Statement decision.
- **NS-5. Which cycle a statement belongs to.** 03 WHO: "A statement | The account, period and balance it names". C2's
  `Claim` carries no period or due date, only `effectiveDate` with meaning `statement`. H-C4 places the past-due claim on
  "the owner's occurrence immediately before it", but doesn't say how the statement's own occurrence is chosen.
  Alternatives: (i) the first **open** cycle due after the statement date; (ii) the first cycle due on or after the
  statement date, open or not; (iii) the oldest open cycle. They agree in S-12, S-32 and S-36 but disagree in S-14,
  S-15 and S-28, where both readings are worked.
- **NS-6. Card kind and actions of the variable-bill Ask with "Whole bill" pre-filled.** 01 W "Variable bill, payment
  in the usual range" gives the buttons "Whole bill" and "More is due". 07 BTN has no row for this card, and H-C7's
  `CardKind` names none. Alternatives: `whole_bill` and `record_partial` (the "Partial payment" row's actions, kind
  `partial`), or `record` with the whole-bill intent and `reject` (kind `ask`).
- **NS-7. Whether a scheduled attempt (Pending, or a single-owner Notice) gets an `Allocation`.** 03 "Allocation":
  "How much of an **accepted** payment satisfies which cycle". C2 gives `PaymentAttempt` no occurrence field, so only an
  allocation (or the hold) ties the attempt to its cycle. 05 CYC-34 ("1111 ... no allocation") implies 2222 has one.
  Alternatives: allocate the scheduled amount to the cycle (counted nowhere until accepted), or link only through
  `set_hold` or the decision.
- **NS-8. Autopay or one-time.** The hold's end depends on it (03 HR H4), but C2's `Claim` has no field saying which.
  For S = Mon 2026-10-05: autopay, end of Thu 2026-10-08 with backup at noon Fri 2026-10-09 (2026-10-09T16:00:00.000Z);
  one-time, end of Tue 2026-10-06 with backup at noon Wed 2026-10-07 (2026-10-07T16:00:00.000Z). Both are S4's fields.
- **NS-9. `payment_scheduled` for a Notice with several candidates.** 03 MON raises it for "Pending or Notice", and
  C2's `MonitoringEvent` has a single `billId`. Alternatives: one event per candidate bill, one event naming one bill,
  or none (since "none counts anything as scheduled").
- **NS-10. Whether an Ask or Notice decision writes a `CycleState` for an occurrence that has none.** The CONTRACTS.md
  obligation "a cycle's `CycleState` is written ... before or with anything that belongs to it" settles this for
  allocations and holds. For a decision whose only tie to the cycle is `Decision.occurrence` and a card's
  `cycleRevisions`, it is not settled. Alternatives: write `{occurrence, dueDate}`, or write nothing.
- **NS-11. Which record a usual-range Auto close writes.** 03 and 04 write a "Settled amount" (`settledAmount`, basis
  `assumed_from_range`, with the decision and the amount it replaced). 07 exercise 8 and 07's view call it "an expected
  amount of $70 assumed from the usual range", and C2's `CycleState.expected` also allows basis `assumed_from_range`.
  Alternatives: `settledAmount` only, `expected` only, or both.

---

## 1. Scenarios

### S-01: seasonal bill, statement-backed receipt (CYC-01)

**Working (every case)**
1. Trust: `verifiedSigners [acmepower.example]`; `bnd-A1.signingDomains [acmepower.example]`, so the signer is accepted
   (06 `acceptSigner`; 02 "Alignment"). `acceptedSigner acmepower.example`.
2. Owner (03 WHO, "A new receipt ... every active binding on the account and its open cycles"): the only binding is
   `bnd-A1`. Open cycles: `bill-A@2026-10-07` (September is settled). No existing attempt to test first.
3. Window for October (03 CW): a verified statement exists (`statementDate 2026-09-20`), so the window opens 2026-09-20.
   The claim's date 2026-09-25 ≥ 09-20, so it is not early. Owner `{bnd-A1 r1, bill-A@2026-10-07, early false}`,
   key `0:received`.
4. Rules R1 to R8 don't match (inbox; not a copy; not set aside; no duplicated header; role received). R9 tests Auto.

**Case A.** A1 ✓; A2 ✓; A3 ✓; A4 ✓; A5 ✓; A6 ✓ (`source locator`, the binding's label); A7: statement-backed, remaining
= 19420 − 0 = 19420, and the amount 19420 = 19420, not above it ✓; A8 ✓; A9 ✓ (0); A10 ✓; A11 ✓ (meaning paid);
A12 ✓; A13 not applicable. **Outcome Auto.** Reason, 03 Auto row: "amount matches ... equal to the remaining amount for
a ... statement-backed cycle". Governing passages: 03 MR "Expected amount: The amount on a verified statement for this
cycle"; 05 CYC-01.
- Records: `create_attempt{local 1; billId bill-A; amountCents 19420; effectiveDate 2026-09-25; source reported;
  lifecycle accepted; bindingRevision 1; confirmationNumber C-701; evidence [obs-1]}`;
  `allocate{attempt local 1; occurrence bill-A@2026-10-07; amountCents 19420}`. No settled amount: the cycle has a
  statement (03 Auto row closes at the paid amount only "on a variable bill without a statement"). No hold to end.
- Monitoring: `payment_confirmed`, silent. No `amount_changed`: the recorded 19420 equals the expected 19420.
- User sees: the reminder becomes the passive receipt at its original time with Undo (03 Auto row). Receipt line,
  01 W "Paid, user-captured binding": "Paid · confirmed by email from acmepower.example, Sep 25 · $194.20", with a link.
  Actions `undo` and `remove` (07 BTN "Passive receipt and receipt line").
- Combined `bill-A@2026-10-07`: owed 19420 (the expected amount replaces BillTap's 11000, 07 CV 4); counted 19420;
  still owed 19420 − 19420 = 0; settled yes; totals 19420.

**Case B (generic amount).** A6 fails (02 "Generic extraction can only lead to Ask"; MN-18). **Outcome Ask**, same owner.
Reason, 03 R9: "Auto if every Auto condition holds, otherwise Ask". No records (03 Ask row: "Actionable notification
and inline card"). Card, 01 W "Ask, verified email": "Payment found for Acme Power, $194.20 on Sep 25. Record?" Answers
"Record" → `record`, "Not this" → `reject` (07 BTN row 1); verified; "View email" on the bill screen. No Monitoring.
Combined: owed 19420, still owed 19420, settled no.

**Case C (`autoLevel ask`).** A8 fails: no recorded payment, and not a template match (MN-19; 05 BND-05). **Ask**, same
card, same combined figures.

**Case D (unqualified template).** A6 fails: the template isn't Auto-eligible (02 "until then its biller is Ask-only").
A8 fails too. 03 WHO "The final owner's rules" also fail: the binding rests on no template digest (`autoBasis` absent).
**Ask**, pre-filled from the template (03 freshness paragraph: "Templates still pre-fill the Ask"). Same card, verified,
with the link on the bill screen. Same combined figures.

**Case E (only an amount due).** A11 fails (03 Auto row: "the amount is a paid amount, never an amount due"). 02 "Field
meaning": "an email that shows only 'Amount due' ... yields no payment and leaves the reminder as it is". By 03 R9 the
**outcome is Ask**. The due amount 19420 must not appear as a paid amount (05 FM; MN-27).
- **NS-12, not settled by the passages:** what this Ask offers. 07 says `record` records "the amount and bill the card
  shows", and this card can show no paid amount. Alternatives: (a) an Ask with no amount, where Record is unavailable or
  the user types the amount; (b) an Ask offering `i_paid`; (c) reading 02's "yields no payment" as no received claim at
  all, giving Ignore. The reminder is unchanged in every alternative.
- Combined: owed 19420, still owed 19420.

### S-02: variable bill, no statement history, the usual range (CYC-02)

**Working**
1. Trust accepted (`acmepower.example`).
2. Window for October: no statement. The day after September's paid mark 2026-09-03 is 09-04; D − 21 = 2026-09-14; the
   later is 09-14. The claim's date 10-03 falls inside. Owner `{bnd-A1 r1, bill-A@2026-10-05, early false}`, key
   `0:received`.
3. Matching (03 MR "Expected amount" and "Variable bills"): amount kind `varies`; `statementSeen false`; no settled
   amount; L = 10000. Within ±15% means 100·A in [850000, 1150000], so A in [8500, 11500]. No amount lies on a bound,
   so inclusive or exclusive bounds change nothing. 11300 in, 9000 in, 12100 out, 8000 out. A7 also needs the
   usual-range setting on (`rangeIsWholeBill`, 04).

**Case A (11300, setting on).** A1 to A13 hold. **Outcome Auto.** Reason, 03 Auto row: "within ±15% of the last paid
amount ... for a variable bill whose binding has never produced a verified statement and whose usual-range setting is on".
- Records: `create_attempt{local 1; bill-A; 11300; 2026-10-03; reported; accepted; br 1; no confirmation;
  [obs-1]}`; `allocate{local 1; bill-A@2026-10-05; 11300}`; a settled amount `{amountCents 11300, basis
  assumed_from_range, decision this one, replacedCents 10000}`. Sources: 03 Auto row ("the cycle closes at the paid
  amount, as assumed from the usual range"); 03 MR ("the cycle keeps that amount with the decision that set it and the
  amount it replaced"). The replaced amount is BillTap's estimate, `owedCents` 10000 (cf. 05 CYC-37: "with the $75.00
  estimate kept"). Which field holds it: NS-11.
- Monitoring: `payment_confirmed`, silent. No `amount_changed` (the amount is within tolerance).
- User sees: 01 W "Closed as assumed from the usual range": "Paid · confirmed by email from acmepower.example, Oct 3 ·
  $113.00, counted as the whole bill", with Undo and remove. The reminder becomes the passive receipt.
- Combined `bill-A@2026-10-05`: owed 11300 (07 CV 4, "assumed from the usual range when the user has that setting on");
  counted 11300; still owed 0; settled yes; totals 11300.

**Case B (9000, setting on).** The same working: **Auto**; attempt 9000 on 2026-10-03, allocated 9000; settled amount
`{9000, assumed_from_range, replacedCents 10000}` (NS-11); `payment_confirmed` silent. Combined: owed 9000, counted 9000,
still owed 0, settled.

**Case C (11300, setting off).** A7 fails: the setting is off. **Outcome Ask, "Whole bill" pre-filled.** 03 MR "Variable
bills": "a receipt within ±15% ... is a one-tap Ask with 'Whole bill' pre-filled". Card, 01 W "Variable bill, payment in
the usual range": "Acme Power: $113.00 paid Oct 3. Was that the whole bill?" with buttons "Whole bill" (pre-filled) and
"More is due"; link on the bill screen. Actions: NS-6. After the user confirms, BillTap offers the setting once (03 MR;
01 W "Usual-range offer"); that is the answer's effect (S6), not this decision's. No records. No Monitoring: no
`amount_changed` within tolerance, and `payment_confirmed` comes only once recorded. Combined: owed 10000 (no expected
amount; BillTap's side 10000 − 0), still owed 10000, settled no.

**Case D (9000, setting off).** As C with $90.00. **Ask, pre-filled.** Combined: owed 10000, still owed 10000.

**Case E (12100, setting on).** Outside the range, so A7 fails. **Ask.** 03 MR "Overpayment": "Amount above expected →
Ask, then record the actual amount." Card, 01 W "Ask, verified email": "Payment found for Acme Power, $121.00 on Oct 3.
Record?" → `record` / `reject`; link on the bill screen. Monitoring: none at this decision. 05 CYC-02 says
"`amount_changed` once recorded" (medium), which the Record answer raises (S6). Combined: owed 10000, still owed 10000.

**Case F (8000, setting off).** Outside the range. **Ask**, the same plain card with $80.00. No partial card: 03 MR
"Partial payments" applies only to "a fixed or statement-backed cycle". `amount_changed` (medium) comes once recorded,
not here. Combined: owed 10000, still owed 10000.

### S-03: partial payment and a card payment at the minimum (CYC-03)

**Case A.** Trust accepted. The October window: the day after 2026-09-04 is 09-05; D − 21 = 09-16; it opens 09-16. The
claim's date 10-02 is inside, so the owner is `{bnd-A1 r1, bill-A@2026-10-07, early false}`, key `0:received`. A7: a
fixed bill with remaining 8999, and 5000 ≠ 8999, so Auto fails. **Outcome Ask (partial).** Reason, 03 MR "Partial
payments": "A payment below the remaining amount of a fixed or statement-backed cycle → Ask, with 'That was the whole
bill' as an option".
- Card, 01 W "Partial payment": "Paid $50.00 of $89.99?" with "Partial, $39.99 still due" (8999 − 5000 = 3999) →
  `record_partial`, and "That was the whole bill" → `whole_bill` (07 BTN). No link.
- Records: none. The October occurrence has no `CycleState`: NS-10. Monitoring: none.
- Combined `bill-A@2026-10-07`: owed 8999, still owed 8999, settled no.

**Case B (card bill, $35.00).** Trust: `acmecard.example` is in `bnd-C1.signingDomains`, so it is accepted. The window
opens at the statement, 2026-09-20; the claim's date 10-02 is inside. Owner `{bnd-C1 r1, bill-C@2026-10-10, early
false}`. A7: statement-backed, remaining 50000, and 3500 ≠ 50000, so **Ask**. 03 MR "Credit cards": "A payment at or above
the minimum due but below the statement balance → Ask, with 'Paid minimum' as an option; the comparison uses the
statement's minimum-due amount." Here 3500 ≥ `minimumDue` 3500 and 3500 < 50000.
- Card: the partial card, to which 05 CYC-03 adds "Paid minimum" (01 W "Card payment below the balance"): "Paid $35.00 of
  $500.00?" with "Partial, $465.00 still due" (50000 − 3500) → `record_partial`, "That was the whole bill" →
  `whole_bill`, and "Paid minimum" → `paid_minimum`. No link.
- Records: none. Monitoring: none.
- Combined `bill-C@2026-10-10`: owed 50000 (expected, from the statement), still owed 50000, settled no. Debt: if the
  payment is recorded later, its date 10-02 is after `balanceAsOf` 09-20, so it would lower the combined debt by 3500
  (03 MR "Bills linked to a debt"). Nothing changes at this decision.

**Case C ($20.00).** 2000 < 3500, so there is no "Paid minimum". **Ask (partial):** "Paid $20.00 of $500.00?" with
"Partial, $480.00 still due" → `record_partial` and "That was the whole bill" → `whole_bill`. Combined: owed 50000,
still owed 50000.

### S-04: a late payment for the previous cycle (CYC-05)

**Working.** Windows (section 0.3). September: the day after August's mark 08-05 is 08-06; D − 21 = 08-17; it opens
08-17. October: September has no paid mark, so only D − 21 = 09-16 exists.

**Case A (dated 10-02).** Both September (opened 08-17) and October (opened 09-16) are open cycles whose windows had
opened by 10-02. 03 CW: "A qualifying payment belongs to the oldest open cycle whose window has opened. Auto applies only
when exactly one open cycle could own it; otherwise Ask which cycle it belongs to." 05 CYC-05: "with two open cycles, Ask
which month". A5 fails, so the **outcome is Ask (which cycle)**.
- **NS-13, not settled by the passages:** the owner. 03 CW says the payment "belongs to the oldest open cycle", which
  gives the single owner `bill-A@2026-09-07`, key `0:received`, with a cycle picker. It also says "Auto applies only when
  exactly one open cycle could own it", which gives the candidates `[bill-A@2026-09-07, bill-A@2026-10-07]`, key
  `0:owner`. The card and the money are the same either way.
- Card, 01 W "Two open cycles": "Is this $100.00 payment for September or October?" A cycle → `pick{occurrence}`;
  "Neither" → `reject` (07 BTN row 2). No link. MN-15: October never closes by Auto.
- Records: none (NS-10: no `CycleState` exists). Monitoring: none.
- Combined: September owed 10000, still owed 10000; October owed 10000, still owed 10000.
- Outside this decision: September is open past D+5 (09-12) while October is open, so 03 OOC's earlier-cycle card is a
  cycle-level decision (H-C4a `decideCycles`, S4).

**Case B (dated 09-10).** Only September's window has opened (October opens 09-16), so the single owner is
`{bnd-A1 r1, bill-A@2026-09-07, early false}`, key `0:received`. A7: fixed, remaining 10000 = 10000 ✓; A12 ✓; all the
others ✓. **Outcome Auto.** Reason, 03 Auto row: "exactly one bill and open cycle can own it" and the amount equals the
remaining amount.
- Records: a `CycleState` for `bill-A@2026-09-07` with `dueDate 2026-09-07` (CONTRACTS.md C3 obligation: "a cycle's
  CycleState is written ... before or with anything that belongs to it"); `create_attempt{local 1; bill-A; 10000;
  2026-09-10; reported; accepted; br 1; [obs-1]}`; `allocate{local 1; bill-A@2026-09-07; 10000}`.
- Monitoring: `payment_confirmed`, silent. User sees: "Paid · confirmed by email from acmepower.example, Sep 10 ·
  $100.00", with Undo and remove; the passive receipt.
- Combined: September owed 10000; BillTap's side 10000 less the email's 10000 = 0; settled; totals 10000. October is
  untouched: owed 10000, still owed 10000.

### S-05: duplicate confirmations, "received" then "posted" (CYC-06)

**Working (both cases)**
1. Trust accepted.
2. Owner. 03 WHO: "Another email about an accepted payment | Existing attempts, by the same-payment test, before any new
   transfer is considered". The candidate is `att-1`: accepted, 10000, 2026-10-03, C-100, allocated to October.
3. Same-payment test (03 REL):
   - A: the confirmation numbers match (C-100 = C-100), so it is the same payment.
   - B: "a receipt or 'posted' email and an accepted receipt for the same cycle and amount, with effective dates within
     5 days ... no conflicting confirmation number". The cycle is `att-1`'s, October: the test runs against the existing
     attempt before any new transfer, so the email is never first placed in November (MN-16). Amounts 10000 = 10000.
     Dates 10-04 and 10-03 are 1 day apart, within 5. Only one side has a number, so nothing conflicts. Same payment.
4. The claim attaches to `att-1` (03 REL: "Claims attach to one payment attempt, whose status follows its latest
   effective claim"). It stays accepted, and no second payment is made (05 AL; 05 CYC-06: "never counted twice or
   applied to the next cycle").

**Decision (A and B).** Owner: the existing attempt `att-1` (H-C4 `existing_attempt`), key `0:received`. Outcome: NS-1.
- Records: `attach_evidence{att-1; obs-1}` (evidence becomes `[obs-0, obs-1]`). No `create_attempt`, no `allocate`.
  `att-1`'s `effectiveDate` stays 2026-10-03 unless NS-2 says otherwise.
- Cards: none. Monitoring: per NS-1.
- Combined: October owed 10000, counted 10000 (`att-1` once), still owed 0, settled. November owed 10000, still owed
  10000; its window opens 10-17 (the day after October's mark is 10-04; D − 21 = 10-17).

### S-06: two bindings on one sender, the same amount, no suffix (CYC-07)

**Working**
1. Trust: `acmepower.example` is accepted by both `bnd-A1` and `bnd-B1`.
2. Suffix (03 WHO "Only a biller account rules out"): identifiers `[]`, so nothing is ruled out.
3. Windows: both October 5 cycles open 09-14 (the day after 09-03 is 09-04; D − 21 = 09-14). A's date 10-03 and B's
   scheduled date 10-05 (sent 10-03) are inside.
4. Owner. 03 CW "Twin bindings": two active bindings share the account and the sender, and no captured suffix tells them
   apart, so there are several candidates: `[{bnd-A1 r1, bill-A@2026-10-05}, {bnd-B1 r1, bill-B@2026-10-05}]`, key
   `0:owner` (H-C2 `eventKey`; H-C4 "Owner resolution with interpretations"). `discoveredVia` is provenance only.

**Case A (receipt).** R9: A5 fails. **Outcome Ask with a bill picker.** Reason, 03 WHO "Several candidates": "A received
claim asks with a bill picker".
- Card, 01 W "Two bills on one sender, no suffix": "Apply $75.00 to Acme Power or Acme Water?" "Acme Power" and "Acme
  Water" → `pick{occurrence}`; "Neither" → `reject` (07 BTN row 2). Bills are listed by due date, none preselected
  (01 flow C.8). No link.
- Records: none (NS-10). Monitoring: none.
- Combined: `bill-A@2026-10-05` and `bill-B@2026-10-05` each owed 7500, still owed 7500.

**Case B (scheduled).** R8: H1 fails (no single owner). **Outcome Notice.** Reason, 03 R8 and the Notice row: "When
several bills could own it, one Notice names the candidates, each keeps its full amount and ordinary reminder, and none
counts anything as scheduled."
- Records: none (no attempt, no allocation, no hold).
- Card on each bill's sheet, 01 W "Scheduled notice that could be for either of two bills": "acmepower.example's email
  mentions $75.00 scheduled for Oct 5 but doesn't say which bill. Your reminder stays on." 01's example names the
  biller; this user-captured binding names its domain. No answers (07 BTN has no row for a Notice). No link.
- Monitoring: `payment_scheduled`, silent (03 MON "Pending or Notice outcome"). How many events, and for which bill:
  NS-9.
- Combined: each bill owed 7500, still owed 7500, nothing scheduled, not yet scheduled 7500 (07 CV 7: "a notice several
  bills could own schedules nothing"). Both reminders stay at their ordinary times.

### S-07: a verified bounce in spam after an Auto close (CYC-13)

**Working**
1. R1 no. R2: the location is spam, and the rule says "continue only for a verified failed, returned, past-due or
   cancellation claim". This is a verified returned claim, so it continues. R3 no. R4 no. R5: verified, and
   `probation false`, so no.
2. Owner. 03 WHO: "A return ... that identifies a payment | Existing payment attempts ... in any cycle". C-101 equals
   `att-1`'s C-101, so the claim is tied to exactly one accepted payment, `att-1` (03 WP: "matched to its payment by
   confirmation number"). Key `0:returned`.
3. Watch period. `att-1` was marked 2026-10-03. November's window opens at the later of 10-04 and 10-17, so 10-17. The
   watch runs until min(11-07, max(10-17, 10-17)) = 10-17. The return, dated 10-09, is inside, and spam is searched in
   watch periods (02 "Spam and trash").
4. Coverage. October is owed 10000; no counted payment besides `att-1`; so "the cycle [is] no longer covered".

**Decision.** **Reopen.** Owner `att-1` on `bill-A@2026-10-07`. Reason, 03 R6: "a failed or returned claim tied to
exactly one accepted payment, with the cycle no longer covered: Reopen". Also 05 CYC-13.
- Records (03 Reopen row; 03 WP): `set_attempt_status{att-1; failed; endedOn 2026-10-09}`;
  `reverse_allocation{alloc-1; reversedAt 2026-10-09T15:00:00.000Z}`; `attach_evidence{att-1; obs-1}`. No binding
  change. The instant: H-C4a "anchored at ingest", and device time equals anchored time here, so either gives this value.
- Monitoring: `payment_reopened`, high (03 MON; 05 CYC-13 "with high priority").
- User sees: a notification, 01 W "Alert or Reopen, verified" and "Failure, user-captured binding": "acmepower.example
  says your Oct 3 payment didn't go through. We reopened the bill." Link yes (not on probation). The reminder is
  restored (03 surfaces table: "Reopen and Alert restore the reminder"). No card answers.
- Combined October: owed 10000; `att-1` is failed and counts nothing (07 CV 2); still owed 10000; settled no. History
  shows `att-1` $100.00, failed Oct 9.

### S-08: a verified bounce in spam while autopay is Pending (CYC-14)

**Working**
1. R2: spam, and a verified failed claim, so it continues. R5 no.
2. Owner. The claim has no confirmation number and no schedule ID. 03 WP ties a failure "by confirmation number, or by
   amount and date when exactly one accepted payment fits". The bill's only attempt, `att-1`, has lifecycle
   `scheduled`, not accepted, so no accepted payment fits. NS-3 covers the representation: `existing_attempt att-1` by
   amount 10000 and date 10-06 against the scheduled 10-05, or `owner bill-A@2026-10-07`.
3. R6: "any of these on an open cycle: Alert". October is open: a Pending payment doesn't close a cycle, because only
   accepted payments count (07 CV 2) and 03 HR says a scheduled amount "counts toward the balance only when a receipt
   or the user confirms it".

**Decision.** **Alert**, on `bill-A@2026-10-07`, key `0:failed`. Reason, 03 R6 "any of these on an open cycle: Alert";
also 05 CYC-14 ("Alert: the cycle is still open").
- Records: `end_hold{bill-A@2026-10-07}` (03 Alert row: "any hold ends and the reminder returns"). This clears
  `holdEndsAt` and `backupReminderAt`.
- **NS-14, not settled by the passages:** what happens to the scheduled attempt `att-1` and its live `alloc-1`. 03's
  Alert row names only the hold. Alternatives: (a) `att-1` stays scheduled with `alloc-1` live, and only the hold ends;
  (b) `att-1` is marked failed (or cancelled) with `endedOn 2026-10-06` and `alloc-1` reversed at
  2026-10-06T15:00:00.000Z.
- Monitoring: `payment_failed`, high.
- User sees: an immediate notification (03 Alert row), worded as 01 W "Alert or Reopen, verified" for a user-captured
  binding: "acmepower.example says your Oct 5 payment didn't go through." Link yes. The reminder returns to normal.
- Combined October: owed 10000, counted 0, still owed 10000, settled no. Scheduled amount: under (a), 10000 scheduled
  for 10-05 and not yet scheduled 0; under (b), nothing scheduled and not yet scheduled 10000.
- For S4: this claim blocks Autopay assumed for the cycle (03 Autopay assumed row: "no failed, returned or cancellation
  claim").

### S-09: an unverified bounce in spam, or anything in trash (CYC-15)

**Case A (unverified, spam).** R2: from spam, and not a verified failure-type claim, so **Ignore**, reason spam (03
Ignore row: "from spam, unless a verified failed ..."). No records, cards or events. MN-07.

**Case B (verified, trash).** R1: "in trash", so **Ignore**, reason trash. No records, cards or events.
- **NS-15, not settled by the passages:** how a trashed message reaches `decide`. C2's `Observation.location` is
  `inbox|spam`, and 02 says trash is never fetched ("everything in trash, is ignored"). Alternatives: a `trash`
  location value, a set-aside reason, or never reaching `decide`. The outcome is Ignore in every one.

**Case C (unverified, inbox).** R2 doesn't apply (inbox). R5: "A failed, returned, past-due or cancellation claim that
isn't verified ...: Review." The owner, resolved first (03 Outcomes: "Each claim's owner is resolved first"), is
`att-1` through C-101. Key `0:returned`.
- Effects, 03 Review row: "'Check this payment' on the bill and a medium-priority notification with unverified or domain
  wording and no link; no change to payments or totals".
- Card, 01 W "Possible failed payment, unverified": "An email that looks like it's from acmepower.example says a payment
  didn't go through. Check your account directly, not through links in the email." "It didn't go through" →
  `didnt_go_through`; "I did pay" → `did_pay` (07 BTN). `verified false`, no link, priority medium.
- Monitoring: `payment_needs_review`, medium. Records: none.

**Case D (unverified receipt, spam).** R2 → **Ignore**, reason spam. MN-07.

**Combined (every case).** October owed 10000; counted `att-1` 10000; still owed 0; settled. In case C the Review changes
no total. In case D, November owed 10000, still owed 10000.

### S-10: a payment returned 12 days after an Auto close (CYC-16)

**Working**
1. R1 to R5 don't match.
2. Owner. There is no confirmation number, so the tie is "by amount and date when exactly one accepted payment fits"
   (03 WP). The bill's only accepted payment is `att-1` (10000, 10-03); the amounts are equal. The return, dated
   10-15, is after the payment and inside its watch period (it ends 10-17: November's window opens at the later of
   10-04 and 10-17).
   - **NS-16, not settled by the passages:** what the "date" in "by amount and date" requires. 05 CYC-16 needs it to
     admit a return 12 days later. A window of 5 days, as in the same-payment test, would leave `att-1` untied and give
     Reconcile (R6: "to none on a closed cycle") instead of Reopen. Alternatives: within the payment's watch period;
     any date after the payment; within 5 days.
   - Reading "within the watch period", the claim is tied to `att-1`.
3. Coverage: no other payment, so the cycle is no longer covered.

**Decision.** **Reopen**, owner `att-1`, key `0:returned`. Reason, 03 R6, as in S-07.
- Records: `set_attempt_status{att-1; failed; endedOn 2026-10-15}`;
  `reverse_allocation{alloc-1; reversedAt 2026-10-15T15:00:00.000Z}`; `attach_evidence{att-1; obs-1}`. No
  `update_binding`: 03 "Undo and demotion": "A verified reversal of a payment BillTap read correctly doesn't demote it",
  so `demotedCyclesLeft` stays 0 and `autoLevel` stays auto.
- Monitoring: `payment_reopened`, high.
- User sees: "acmepower.example says your Oct 3 payment didn't go through. We reopened the bill." Link yes. The reminder
  is restored.
- Combined: October owed 10000, still owed 10000. November is untouched: owed 10000, still owed 10000.

### S-11: Undo, then the same receipt moved, restored or re-imported (CYC-17)

The rule order puts R1 before R2, so every case is decided by R1.
- **A (`copyOf {rejected: true}`, inbox):** **Ignore**, reason copy. 03 R1: "is a copy of a processed email ...: Ignore,
  with its reason". 03 "Undo and demotion": "A copy of the email inherits the rejection". 03 REL "Copy of one email":
  "its effects never apply twice".
- **B (`copyOf {rejected: false}`):** **Ignore**, reason copy. The earlier result is reused; it never pays again (MN-38).
- **C (spam, rejected):** **Ignore**, reason copy, inheriting the rejection.

No records in any case: `att-1` stays withdrawn and `alloc-1` stays reversed. No cards, no events.
Combined October: `att-1` is withdrawn and counts nothing (H-C2: "a withdrawn payment counts for nothing"), so owed
10000, still owed 10000, settled no.

### S-12: a verified statement showing $0.00 due (CYC-18)

**Working (every case)**
1. Trust accepted. R1 to R6 don't match. R7: a statement claim, verified.
2. Owner. The only open cycle due after the statement date 09-20 is `bill-A@2026-10-07`, and every reading in NS-5 gives
   it. One owner, key `0:statement`, so the **outcome is Statement**. 03 R7: "Verified with one owner: Statement". The
   Statement row's "no past-due amount, or $0.00" holds: there is no past-due amount.
3. The window opens at the statement date, 2026-09-20 (03 CW). Where that is recorded: NS-4.
4. `update_binding{bnd-A1; statementSeen true}`. 04 defines `statementSeen` as "the binding has produced a verified
   statement".

**Case A (the captured label, $0.00).** The amount is 0 with meaning due, read by `loc-due`, the captured statement
label "Amount due" (meaning due, confirmed). 03 Statement row: "an explicit $0.00 from such a locator closes the cycle as
nothing due: reminders cancelled, no re-ask, and no miss counted against the binding". This is not a template binding,
so no stamp is needed.
- Records: `set_closure{bill-A@2026-10-07; closedBy nothing_due}`.
- **NS-17, not settled by the passages:** whether the Statement also records `expected {0, basis statement}`. The row
  says it "also sets the expected amount; an explicit $0.00 ... closes the cycle". Either way the closed state governs
  the figures.
- Monitoring: none. User sees: 01 W "Nothing due on the statement": "Nothing due this cycle · acmepower.example
  statement, Sep 20", with a link. The reminder is cancelled; the cycle's notification takes its closed form (03 "One
  notification per cycle").
- Combined October: closed, so it owes $0 and is settled, with totals 0 (07 CV 3, 8). MN-01.

**Case B (generic $0.00).** 02: "Generic extraction can only lead to Ask". 05 EXT-18: "Opens the window; sets no
expected amount; can't close the cycle as nothing due." Also MN-40. **Statement**, recording only the window (09-20) and
`statementSeen true`. Combined: owed 10000, still owed 10000.

**Case C (template, stale stamp).** The template digest D1 equals the binding's `autoBasis` digest, but the stamp is
stale. 03: "With an older stamp, ... a statement only opens its window." **Statement**, recording only the window and
`statementSeen true`. The bill sheet and read log say Auto is paused (03). Nothing is demoted (MN-44). Combined: owed
10000, still owed 10000.

### S-13: a variable bill with statement history and no statement this cycle (CYC-26)

**Working.** The October window: the day after 09-04 is 09-05; D − 21 = 09-16; it opens 09-16. The claim's date 10-03
is inside, so the owner is `{bnd-A1 r1, bill-A@2026-10-07, early false}`, key `0:received`. A7: the bill varies and
`statementSeen` is true, but this cycle has no statement. 03 MR "Expected amount": "when it has [produced a verified
statement], and this cycle has none, a receipt goes to Ask, pre-filled." The ±15% Auto applies "only when the binding has
never produced a verified statement", so A7 fails whatever the usual-range setting (MN-61).

**Decision.** **Ask, pre-filled.** Also 05 CYC-26.
- Card, 01 W "Variable bill, payment in the usual range": "Acme Power: $105.00 paid Oct 3. Was that the whole bill?"
  "Whole bill" (pre-filled) and "More is due"; link on the bill screen. Actions: NS-6.
- Records: none. Monitoring: none.
- Combined October: owed 10000, still owed 10000, settled no.

### S-14: an explicit $0.00 past due settles an earlier open cycle (CYC-29)

**Working**
1. Trust accepted. R7: a statement claim, verified.
2. Placement (NS-5). Reading (i), the first open cycle due after 10-01, gives `bill-A@2026-10-15`; reading (ii) does too.
   Reading (iii), the oldest open cycle, gives `bill-A@2026-09-07`. 05 CYC-29 calls this "the Oct 1 statement, dated
   after September's due date", which matches (i) and (ii). The main working uses (i) and (ii); (iii) follows at the end.
3. Statement row: the past due is $0.00 ✓, and there is one owner, `bill-A@2026-10-15`, key `0:statement`. **Statement.**
4. Expected amount. The 10000 due comes from template locator `loc-due`; the template digest D1 equals `autoBasis` D1;
   the stamp is fresh. So "it also sets the expected amount": `expected {10000, basis statement}` on October 15. The
   window opens 10-01 (NS-4). `statementSeen` becomes true.
5. 03 OOC "A later statement can settle one". Check each condition for `bill-A@2026-09-07`:
   - it is open, and its due date 09-07 is before the statement date 10-01 ✓
   - Auto-eligible template (`autoBasis {t-acme, D1}`) with a past-due locator (`loc-pastdue`) ✓
   - explicit $0.00 ✓
   - fresh stamp ✓
   - not a card bill tracking the statement balance ✓
   So it "closes that cycle as settled per statement ... No payment is created and no amount is recorded." August is
   settled already and untouched.

**Decision.** **Statement**, owner `bill-A@2026-10-15`. Reasons: 03 R7, the Statement row, and 03 OOC (the Statement row
says "An explicit $0.00 past due can also settle earlier open cycles").
- Records: `apply_statement{bill-A@2026-10-15; statementDate 2026-10-01; expected {10000, statement}}`;
  `set_closure{bill-A@2026-09-07; closedBy settled_per_statement}`; `update_binding{bnd-A1; statementSeen true}`. No
  attempt, allocation or settled amount.
- Monitoring: none.
- User sees: on September's sheet, 01 W "Settled per statement": "No past-due balance on Acme Power's Oct 1 statement",
  with a link. This is a directory binding (`dir-acme`), so the biller may be named. September's reminder takes its
  closed form. 03 OOC: "Undo applies, and a later past-due statement reopens it."
  - **NS-18, not settled by the passages:** which card or row carries that Undo, and with which action. 07 BTN's nearest
    row is "Passive receipt and receipt line | Undo; remove", but this close has no payment.
- Combined: September is closed, owes $0, is settled, and adds 0 to totals (07 CV 3, 8; 03 OOC "stays out of spending
  totals"). October 15: owed 10000 (expected), still owed 10000.
- Under reading (iii): the statement would be September's, setting `expected 10000` on September and opening its window
  at 10-01. No earlier open cycle is due before it (August is settled), so nothing closes. September would owe 10000,
  which contradicts CYC-29.

### S-15: the same statement, where September must stay open (CYC-30)

**Case A (dated 09-05, past due $0.00).** Placement (NS-5): readings (i), (ii) and (iii) all give
`bill-A@2026-09-07`, since September is due 09-07, after 09-05. 05 CYC-30 calls it "the same statement" as CYC-29,
meaning October's; the claim can't carry a period, so that reading (iv) is also shown.
- (i) to (iii): **Statement** on September, which sets `expected {10000, statement}` and moves September's window to
  09-05 (NS-4). Under OOC, no open cycle is due before 09-05 (August is settled), so nothing closes.
- (iv): **Statement** on October 15, which sets `expected 10000` there. Under OOC, September's due date 09-07 is not
  before 09-05, so September doesn't close.
- Both: `update_binding{statementSeen true}`; no Monitoring. September stays open (05 CYC-30). Combined: September
  owed 10000, still owed 10000; October 15 owed 10000 (expected, or BillTap's), still owed 10000.

**Case B (dated 10-01, no past-due amount).** Readings (i) and (ii) give October 15: **Statement**, setting
`expected {10000, statement}` with the window opening 10-01 and `statementSeen true`. 03 OOC needs "a past-due locator"
and an explicit $0.00; neither is present, so September is not settled. (Reading (iii) would put the statement on
September.) 03 OOC "Otherwise, one question" is a cycle-level card (S4). Combined: September 10000/10000; October 15
10000/10000.

**Case C (card bill, statement balance).** Trust: `acmecard.example` accepted. Readings (i) and (ii) give
`bill-C@2026-10-18` (September 10 is due before 10-01). **Statement.** The expected amount follows the card target,
the statement balance: `expected {50000, basis statement}` (02 "Field meaning": "the expected amount is the one the user
tracks"; 03 HR). This statement has no minimum, so `minimumDue` isn't set. The template D2 matches `autoBasis` D2, and the
stamp is fresh. Under OOC, September 10 is open, due 09-10 before 10-01, on a template with a past-due locator and
$0.00. But 03 OOC says: "When the user tracks a card's statement balance, $0.00 past due proves only the minimum, so
BillTap asks instead." So September is **not** closed.
- **NS-19, not settled by the passages:** what "BillTap asks instead" asks, and with which answers. 07 BTN has no row for
  it. Alternatives: the earlier-cycle card ("I paid it", "Not yet", "Skip September" → `i_paid`, `not_yet`, `skip`), or
  an Ask with "Paid" and "Not yet".
- Combined: September 10 owed 40000, still owed 40000. October 18 owed 50000, still owed 50000.

### S-16: a verified cancellation after an assumed-paid close (CYC-31)

**Working.** R1 to R5 don't match. The owner: the claim names schedule ID SCH-1, which is `att-1`'s (03 WHO; key
`0:cancelled`). `att-1` is assumed and accepted, allocated 10000 to October, so October is closed (counted 10000 against
owed 10000).

**Decision.** **Reopen.** Reason, 03 R6: "a cancellation of a scheduled or assumed payment on a closed cycle: Reopen".
Also 05 CYC-31.
- Records: `set_attempt_status{att-1; cancelled; endedOn 2026-10-12}`;
  `reverse_allocation{alloc-1; reversedAt 2026-10-12T15:00:00.000Z}`; `attach_evidence{att-1; obs-1}`. The claim's
  scheduled-meaning 10000 creates no payment (05 FM).
- Monitoring: `payment_reopened`, high.
- User sees: 01 W "Scheduled payment cancelled, verified": "acmepower.example cancelled your Oct 5 scheduled payment.
  Your reminder is back." Link yes.
- Combined October: owed 10000, counted 0, still owed 10000, settled no.

### S-17: a $75.00 return against a closed cycle paid $89.99 (CYC-33)

**Working.** R1 to R5 don't match. The owner: no confirmation number, so try amount and date. The accepted payment is
`att-1` at 8999, and 7500 ≠ 8999, so no payment fits and nothing is tied. October is closed (8999 counted against 8999
owed).

**Decision.** **Reconcile**, key `0:returned`. Reason, 03 R6: "a failed or returned claim that could belong to more than
one payment, or to none on a closed cycle: Reconcile". Owner representation: NS-3.
- Records: none (03 Reconcile row: "nothing changes until answered").
- Card, 01 W "Which payment failed": "acmepower.example says a $75.00 payment didn't go through. Which one?" listing
  `att-1` ($89.99, Oct 2). A payment → `didnt_go_through{payment}`; "None of these" → `reject` (07 BTN). No link.
- Monitoring: `payment_needs_review`, medium.
- Combined October: owed 8999, counted 8999, still owed 0, settled.

### S-18: two $75.00 bills on one sender, suffixes 1111 and 2222 (CYC-34)

**Common working.** Both October 5 windows opened 09-14. Both bindings accept `acmepower.example`.

**Case A (biller account 2222).** 03 WHO: "A biller-account suffix in the email rules out every binding whose captured
suffix differs", so `bnd-A1` (1111) is ruled out and `bnd-B1` (2222) remains. One owner
`{bnd-B1 r1, bill-B@2026-10-05, early false}` (sent 10-01 and S 10-05 are both after 09-14), key `0:scheduled`.
Hold rule:
- H1 ✓.
- H2: expected 7500 (fixed) − allocated 0 = 7500, and the scheduled 7500 equals it ✓.
- H3 ✓.
- H4 (05 CYC-34's text says autopay; NS-8): S is Mon 2026-10-05. Banking days after it: Tue 10-06, Wed 10-07, Thu 10-08.
  The hold ends at the end of Thu 2026-10-08 in America/New_York.
- H5: noon Fri 2026-10-09 in America/New_York (EDT, UTC−4), which is 2026-10-09T16:00:00.000Z.
- The Pending row: bound, verified, not spam, a label binding ✓.

**Outcome Pending.** Reason, 03 R8: "Pending if it passes the hold rule".
- Records: a `CycleState` for `bill-B@2026-10-05` with `dueDate 2026-10-05` (the CONTRACTS.md C3 obligation);
  `create_attempt{local 1; bill-B; 7500; effectiveDate 2026-10-05; source scheduled; lifecycle scheduled; br 1;
  [obs-1]}`; `allocate{local 1; bill-B@2026-10-05; 7500}`, subject to NS-7;
  `set_hold{bill-B@2026-10-05; scheduledDate 2026-10-05; attempt local 1}`. The hold carries `holdEndsAt` at the end of
  10-08 (New York) and `backupReminderAt 2026-10-09T16:00:00.000Z`; those are S4's fields (NS-8).
- `bill-A` gets nothing. 03 WHO: "A bill ruled out sees nothing of the claim: no hold, allocation, Notice or Ask".
- Monitoring: `payment_scheduled`, silent, for `bill-B`.
- User sees: on `bill-B`'s sheet, 01 W "Pending autopay, verified notice": "Autopay scheduled for Oct 5." No link.
  `bill-B`'s reminder moves to the backup time with backup wording (03 HR). `bill-A` keeps its ordinary reminder.
- Combined: `bill-B@2026-10-05` owed 7500, still owed 7500 (a scheduled payment counts nothing), 7500 scheduled for 10-05,
  not yet scheduled 0. `bill-A@2026-10-05` owed 7500, still owed 7500, not yet scheduled 7500.

**Case B (funding 1111).** 03 WHO: "A card or bank-account suffix ... rule[s] nothing out", so both bindings are
candidates. **Notice**, one decision, key `0:owner`. No records. Each sheet shows the S-06 B card. Monitoring: NS-9.
Combined: each bill owed 7500, still owed 7500, not yet scheduled 7500.

**Case C (two biller-account suffixes).** "two biller-account suffixes that conflict rule nothing out", so the result is
as in B: **Notice**.

**Case D (an unknown suffix 2222).** "an unknown suffix ... rule[s] nothing out" (MN-58), so the result is as in B:
**Notice**.

**Case E (a receipt naming 2222, after settlement).** The suffix rules out `bnd-A1`. The owner: 03 WHO, "A receipt
confirming an assumed or scheduled payment | That existing attempt", so `att-1` (`bill-B`, assumed, 7500, dated 10-05).
The same-payment test (03 REL):
- Same cycle (`bill-B@2026-10-05`) and same amount ✓.
- The window runs from 2 days before S (10-03) through the 5th US banking day after S: Tue 10-06 (1), Wed 10-07 (2),
  Thu 10-08 (3), Fri 10-09 (4), then Sat, Sun and Mon 10-12 (Columbus Day, a Federal Reserve holiday) are skipped, and
  Tue 10-13 is the 5th. The receipt's date 10-08 is inside.
- Neither side has a confirmation number, so nothing conflicts.

It is the same payment. 03 "Autopay": "A later verified receipt upgrades the payment from assumed to reported." Also
05 CYC-34: "upgrades that payment in place, and 1111 still owes $75.00".
- Records: `att-1` source changes from assumed to reported; `attach_evidence{att-1; obs-1; upgrade}`; no new attempt;
  `alloc-1` unchanged. Whether `effectiveDate` changes from 10-05 to 10-08: NS-2. Outcome and event: NS-1. Key
  `0:received`.
- User sees: `bill-B`'s line changes from "Assumed paid by autopay, Oct 5 ..." to "Paid · confirmed by email from
  acmepower.example ... · $75.00".
- Combined: `bill-B` owed 7500, counted 7500, still owed 0, settled. `bill-A` owed 7500, still owed 7500.

### S-19: the same notice with no suffix (CYC-35)

**Working.** Identifiers `[]`, so nothing is ruled out. Two active bindings share the sender, so both are candidates
(03 CW "Twin bindings"; 03 WHO). `discoveredVia bnd-B1` is provenance only (03 "Discovery isn't ownership"). R8: H1
fails.

**Decision.** **Notice**, one decision, key `0:owner`, with candidates `[bill-A@2026-10-05, bill-B@2026-10-05]`. Reason,
03 Notice row: "one Notice names the candidates, each keeps its full amount and ordinary reminder, and none counts
anything as scheduled". Also 05 CYC-35.
- Records: none. With no attempt, allocation or hold, S4 has nothing to assume (03 WHO "Carried forward": "An unresolved
  owner never becomes an assumed payment because time passed").
- Card on each bill's sheet, 01 W "Scheduled notice that could be for either of two bills": "acmepower.example's email
  mentions $75.00 scheduled for Oct 5 but doesn't say which bill. Your reminder stays on." No answers, no link.
- Monitoring: `payment_scheduled`, silent (NS-9).
- Combined: each bill owed 7500, still owed 7500, nothing scheduled, not yet scheduled 7500. Both reminders are ordinary.

### S-20: a variable bill last paid $75.00, a $70.00 receipt, with controls (CYC-37)

**Working.** The October 5 window opens 09-14 in cases A, B and D (the day after 09-03 is 09-04; D − 21 = 09-14), and at
the statement, 09-18, in case C. The claim's date 10-03 is inside in every case. Owner
`{bnd-A1 r1, bill-A@2026-10-05}`, key `0:received`. With L = 7500, ±15% means 100·A in [637500, 862500], so A in
[6375, 8625]; 7000 is inside.

**Case A (no statement history, setting off).** A7 fails: the setting is off. **Ask, "Whole bill" pre-filled** (03 MR
"Variable bills"; 05 CYC-37).
- Card, 01 W "Variable bill, payment in the usual range": "Acme Power: $70.00 paid Oct 3. Was that the whole bill?"
  "Whole bill" (pre-filled) and "More is due"; link on the bill screen. Actions: NS-6. Confirming offers the setting
  once (S6).
- Records: none. Monitoring: none.
- Combined: owed 7500, still owed 7500.

**Case B (no statement history, setting on).** **Auto.** Reason, 03 Auto row (A7, the variable-bill clause).
- Records: `create_attempt{local 1; bill-A; 7000; 2026-10-03; reported; accepted; br 1; [obs-1]}`;
  `allocate{local 1; bill-A@2026-10-05; 7000}`; a settled amount `{7000, assumed_from_range, decision this one,
  replacedCents 7500}` (NS-11).
- Monitoring: `payment_confirmed`, silent.
- User sees: "Paid · confirmed by email from acmepower.example, Oct 3 · $70.00, counted as the whole bill". The reminder
  becomes the passive receipt.
- Combined: owed 7000, counted 7000, still owed 0, settled, totals 7000. It stays this way after an estimate refresh
  (03 MR: "BillTap's estimate refreshes never change it"; MN-32).

**Case C (a $75.00 statement this cycle).** The cycle is statement-backed: expected 7500, remaining 7500, and 7000 ≠ 7500.
**Ask (partial)**, by 03 MR "Partial payments".
- Card, 01 W "Partial payment": "Paid $70.00 of $75.00?" "Partial, $5.00 still due" (7500 − 7000) → `record_partial`;
  "That was the whole bill" → `whole_bill`. No link.
- Records: none.
- Combined: owed 7500, still owed 7500. After `record_partial` (S6), 500 is still owed and the reminder stays
  (05 CYC-37).

**Case D (statement history, none this cycle, setting on).** **Ask, pre-filled.** 03 MR: "when it has, and this cycle has
none, a receipt goes to Ask, pre-filled". Also 05 CYC-26 and MN-61. The card is as in A (NS-6). Combined: owed 7500,
still owed 7500.

### S-21: a return names October's confirmation after November opens (CYC-38)

**Case A.** The owner: C-500 ties the return to `att-1` (03 WHO, "in any cycle"). Watch: `att-1` was marked 10-03;
November's window opened at its statement, 10-10; the watch runs to min(11-07, max(10-10, 10-17)) = 10-17. The return
(dated 10-15, sent 10-16) is inside. `att-1` is October's only payment, so **Reopen**, key `0:returned`. Reason, 03 R6.
Also 05 CYC-38.
- Records: `set_attempt_status{att-1; failed; endedOn 2026-10-15}`;
  `reverse_allocation{alloc-1; reversedAt 2026-10-16T15:00:00.000Z}`; `attach_evidence{att-1; obs-1}`. November is
  untouched (MN-57).
- Monitoring: `payment_reopened`, high.
- User sees: "acmepower.example says your Oct 3 payment didn't go through. We reopened the bill." Link yes.
- Combined: October owed 10000, still owed 10000. November owed 10000 (its statement set no expected amount), still owed
  10000.

**Case B (a new receipt from the old sender).** The interpretation comes from revision 1, which is no longer current.
03 WHO "An earlier sender": "Its claims can only correct those payments; they never create one."
- Existing attempts: `att-1` has C-500, which conflicts with C-600; and 10-19 is 16 days after 10-03. So it is not the
  same payment and not a correction.
- A new payment would need a current binding as candidate. Revision 2 has sender `newbill.example` and gives no
  interpretation. So there is no owner (03 WHO "No owner": "No bill could own the claim: it is logged and changes
  nothing").
- **NS-27, not settled by the passages:** the outcome of a received claim with no owner. Alternatives: Ignore ("No bill
  change; logged with its reason"), or Ask by R9's literal text. The Ask row requires "Bound sender", and revision 1 is
  not the current binding.
- In production: `att-1`'s watch ended 10-17, so on 10-20 revision 1's sender is no longer read at all (03 WHO, "until
  their watch periods end"; 02 "Sender changes").
- Records, cards and events: none. MN-51.
- Combined: October owed 10000, counted `att-1` 10000, still owed 0, settled. November 10000/10000.

### S-22: a receipt for October's autopay after it closed as assumed paid (CYC-39)

**Working.** The owner: 03 WHO, "A receipt confirming an assumed or scheduled payment | That existing attempt", so
`att-1` (assumed, 10000, S 10-05, SCH-1, October). The same-payment test:
- Same cycle and amount ✓.
- The window is 10-03 to 10-13 (as in S-18 E: Mon 10-12 is skipped). The receipt's date 10-09 is inside ✓.
- 03 REL: "A scheduled notice's schedule ID never conflicts with a receipt's transaction ID", so SCH-1 and TXN-9 don't
  conflict ✓.

It is the same payment. The test runs before any new transfer, so November (whose window opened at its 10-06 statement)
is never considered. 05 CYC-39: "November is untouched, and no second payment is created."

**Decision.** Owner `att-1`, key `0:received`. Outcome and event: NS-1.
- Records: `att-1` source changes from assumed to reported (03 "Autopay"); `attach_evidence{att-1; obs-1; upgrade}`; no
  new attempt or allocation. Whether `att-1` takes the date 10-09 and the confirmation number TXN-9: NS-2.
- User sees: October's line changes from "Assumed paid by autopay, Oct 5 · no failure notice from acmepower.example" to
  "Paid · confirmed by email from acmepower.example ...".
- Combined: October owed 10000, counted 10000, still owed 0, settled. November owed 10000, still owed 10000.

### S-23: a fixed bill paid early with no statement (CYC-44)

**Working.** October 30's window: the day after September's mark 09-28 is 09-29; D − 21 = 10-09; it opens 10-09. The
claim's date 10-06 is before that, and no open cycle's window has opened. 03 CW: "the payment belongs to the oldest open
cycle as an early payment", so the owner is `{bnd-A1 r1, bill-A@2026-10-30, early true}`. 03 checks for an earlier
cycle's payment first ("It attaches to an earlier cycle's payment by the same-payment test"): `p-sep` is the user's 8999
on 09-28, 8 days before 10-06, which is more than 5, so it doesn't attach.

**Case A (receipt).** "An early payment never reaches Auto or Pending: a receipt asks, naming that cycle." A5 fails, so
**Ask (early payment)**, key `0:received`.
- Card, 01 W "Early payment": "Payment found for Acme Power, $89.99 on Oct 6. Record it for October?" "Record" →
  `record`; "Not this" → `reject` (07 BTN row 1). Link on the bill screen.
- Records: none. Monitoring: none. MN-68 (the claim is never left without an owner); MN-15.
- Combined: owed 8999, still owed 8999. 05 CYC-44: it is "still answerable after the window opens on Oct 9".

**Case B (scheduled for 10-06).** "a scheduled claim is a Notice" (03 CW), and H1 fails ("not as an early payment"), so
**Notice**, key `0:scheduled`. Monitoring: `payment_scheduled`, silent. 05 CYC-44: "the reminder still fires".
- **NS-20, not settled by the passages:** whether this early, full-amount, single-owner, verified schedule counts as
  scheduled for October. 07 CV 7 subtracts "a verified scheduled amount that this cycle alone owns", and the Notice row
  fires the reminder "for the amount not yet scheduled". 01 has no wording row for an early notice. Alternatives:
  - (a) A scheduled attempt (8999, 10-06; allocation per NS-7) with 8999 scheduled, leaving 0 not yet scheduled and the
    reminder for $0.00. That conflicts with "the reminder still fires".
  - (b) Nothing recorded: not yet scheduled 8999, and the normal reminder.
- Combined: owed 8999, still owed 8999; not yet scheduled 0 under (a), 8999 under (b).

### S-24: receipt 123456 closes the bill, then a return of 123456 (SEQ-01)

**Case A.** R1 doesn't apply (a different email). 03 REL: "A failed, returned, past-due or cancellation claim is always
evaluated on its own, even when it names a payment already recorded." Also MN-03. The owner is `att-1`, through 123456.
No other payment covers October, so **Reopen**, key `0:returned`. Reason, 03 R6. Also 05 SEQ-01.
- Records: `set_attempt_status{att-1; failed; endedOn 2026-10-06}`;
  `reverse_allocation{alloc-1; reversedAt 2026-10-06T15:00:00.000Z}`; `attach_evidence{att-1; obs-1}`.
- Monitoring: `payment_reopened`, high.
- User sees: "acmepower.example says your Oct 3 payment didn't go through. We reopened the bill." Link yes.
- Combined: October owed 10000, still owed 10000.

**Case B (the same email again).** R1: a copy, so **Ignore**, reason copy (03 REL: "its effects never apply twice").
Records: none. Input note G-b applies. Combined on the stored state: owed 10000, counted 10000, still owed 0, settled.

### S-25: payment A fails, retry B covers the bill, then A's late failure (SEQ-02)

**Working.** The owner is `att-A`, through C-A. Coverage: the other counted payment, `att-B` (accepted, a live 10000
allocation), covers the 10000 owed. So "other payments still cover the cycle".

**Decision.** **Correct**, key `0:failed`. Reason, 03 R6: "a failed or returned claim tied to exactly one accepted
payment, with other payments still covering the cycle: Correct". Also 05 SEQ-02 and MN-04.
- Records: `set_attempt_status{att-A; failed; endedOn 2026-10-06}`;
  `reverse_allocation{alloc-A; reversedAt 2026-10-06T15:00:00.000Z}`; `attach_evidence{att-A; obs-1}`. `att-B` and
  `alloc-B` are unchanged.
- Monitoring: `payment_corrected`, medium.
- User sees: 01 W "Returned payment, bill still covered": "acmepower.example says your Oct 1 payment didn't go through.
  Your Oct 4 payment still covers October." Link yes. No answers.
- Combined October: before the decision, counted 20000 against owed 10000, still owed 0 (floored). After it: owed 10000,
  counted `att-B` 10000, still owed 0, settled. History shows `att-A` failed on Oct 6.

### S-26: a $10 payment scheduled against a $100 bill (SEQ-03)

**Case A (verified, $10.00).** October's window opens 09-16; the sent date 10-01 and S 10-05 are inside. One owner
`{bnd-A1 r1, bill-A@2026-10-07, early false}`, key `0:scheduled`. H2: expected 10000 − allocated 0 = 10000, and
1000 < 10000, so it fails. **Notice.** Reason, 03 HR: "A scheduled amount smaller than what's due is a Notice." Also
MN-05.
- Records: `create_attempt{local 1; bill-A; 1000; effectiveDate 2026-10-05; source scheduled; lifecycle scheduled; br 1;
  [obs-1]}`. 03 HR's example shows "$10 scheduled", and "the paycheck view plans the $10". 07 CV 7 counts "a verified
  scheduled amount that this cycle alone owns". Allocation: NS-7. No hold.
- Monitoring: `payment_scheduled`, silent.
- User sees: 01 W "Scheduled payment below the amount due". The bill sheet reads "$100.00 owed · $10.00 scheduled for
  Oct 5 · $90.00 not yet scheduled." The reminder reads "Acme Power: $90.00 not yet scheduled, due Oct 7." No link, no
  answers.
- Combined: owed 10000, counted 0, still owed 10000, 1000 scheduled for 10-05, not yet scheduled 10000 − 1000 = 9000.

**Case B (unverified, $100.00).** The Pending row requires "verified", so it fails: **Notice** (the Notice row lists
"unverified"). Key `0:scheduled`.
- Records: none. 05 TD: "no unverified claim changes a payment or a total"; 07 CV 7 counts only "a verified scheduled
  amount".
- Card, 01 W "Notice, unverified autopay email": "An email that looks like it's from acmepower.example says autopay is
  scheduled for Oct 5." The reminder still fires. No link, `verified false`.
- Monitoring: `payment_scheduled`, silent.
- Combined: owed 10000, still owed 10000, nothing scheduled, not yet scheduled 10000.

### S-27: the user marks the bill paid, then the matching receipt arrives (SEQ-10)

**Case A (verified).** The user's payment `p-1` (BillTap, 10000, 10-03, intent settled) is on October. 03 REL: "A verified
receipt for the same cycle and amount as a payment the user marked by hand, with an effective date within 5 days of the
mark, attaches to that payment as evidence instead of creating a second one." Same cycle ✓, same amount ✓, 10-04 is
1 day after 10-03 ✓. 03 "Synced records stay as entered": evidence about a user's entry "writes an overlay keyed to that
payment".
- Owner: the user's payment `p-1`, key `0:received`. Outcome: NS-1 (H-C4a lists "attach to a manual payment").
- Records: `put_overlay{billId bill-A; paymentId p-1; status confirmed; evidence [obs-1]}` with no amount or date, since
  the user's entry keeps its values (07 exercise 1: "The user's entry keeps its ID and values"). No attempt.
- User sees: 01 W "Receipt for a payment you marked": "Paid · recorded by you, confirmed by email from
  acmepower.example, Oct 3 · $100.00", with a link.
- Combined: owed 10000. On BillTap's side `p-1` still settles (H-C4 table: "an overlay confirms P at the same amount" →
  yes), so it is 0. No email payment is counted. Still owed 0, settled, the payment counted once (MN-16).

**Case B (unverified).**
- **NS-21, not settled by the passages:** what happens. 03 REL: "An unverified receipt is kept as evidence and changes
  nothing." 03 R9 makes a received claim that fails Auto an Ask (the Ask row includes unverified receipts, "marked as
  such"). Alternatives:
  - (a) No card; the evidence is kept (an overlay on `p-1` with no `status`, or a read-log entry only).
  - (b) An Ask, "Payment found ... Record? We couldn't verify this email.", with no link.
  Either way it never confirms `p-1` (MN-02).
- Combined (unchanged): owed 10000, still owed 0, settled.

### S-28: a past-due statement dated Monday, arriving Wednesday, after a Tuesday payment (SEQ-13)

**Working.** The claims are decided statement first, then past due (03 Outcomes order; H-C4 DD-28). The past-due claim
goes on "the owner's occurrence immediately before" the statement's (H-C4 "Cycle placement"). Which cycle the statement
is on: NS-5.
- Reading (i), the first open cycle due after the statement date, and reading (iii), the oldest open cycle, both give
  `bill-A@2026-11-25`. `bill-A@2026-10-25` is settled in BillTap, so the past-due claim goes on October 25.
- Reading (ii), the first cycle due on or after the date, gives `bill-A@2026-10-25` (for 10-19 and for 10-21), so the
  past-due claim goes on `bill-A@2026-09-25`.

**Case A (dated Mon 10-19), readings (i) and (iii).**
- Statement claim (key `0:statement`, on November 25). R7: verified, one owner, no past-due amount on this claim, so
  **Statement**. The captured label "Amount due" (meaning due) reads 10000, so `expected {10000, basis statement}` on
  November 25; the window opens 10-19 (NS-4); `statementSeen` is already true. No Monitoring.
- Past-due claim (key `0:past_due`, on October 25). R5 doesn't match. R6: October 25 is closed (BillTap's `p-1`
  settles it). The Reopen clause needs "a statement dated after its payments took effect", and the statement (Mon 10-19)
  is not after `p-1` (Tue 10-20). The cycle is not open, so it isn't Alert either. So **Ignore**, reason not
  contradicted. 03 R6: "otherwise, such as a past-due statement dated before the payments it would contradict: Ignore,
  reason not contradicted"; 03 WP "Statements": "A payment made after that date isn't contradicted, and the bill stays
  paid". This matches 05 SEQ-13. No records (Ignore row), no card, no event.
- Combined: October 25 owed 10000, still owed 0, settled. November 25 owed 10000 (expected), still owed 10000.

**Case A, reading (ii).** The statement goes on October 25 and sets `expected 10000` there. Counted `p-1` 10000 leaves 0,
so it is settled. The past-due claim goes on September 25, which is closed by `p-sep` (09-22, before 10-19), so
**Reopen** for 10000: `set_balance_assertion{bill-A@2026-09-25; 10000; statementDate 2026-10-19}`, `payment_reopened`
high, and the past-due card for September. Combined September 25: still owed 10000. This contradicts SEQ-13's "the bill
stays paid".

**Case B (dated Wed 10-21), readings (i) and (iii).**
- Statement claim on November 25: **Statement**, setting `expected {10000, statement}` with the window opening 10-21.
- Past-due claim on October 25: it is closed, and the statement (10-21) is dated after `p-1` (10-20) ✓. Contradicted:
  counted payments dated after 10-21 total 0, and 10000 > 0 ✓. **Reopen for 10000.** Reason, 03 R6: "a past-due amount for
  a closed cycle, on a statement dated after its payments took effect: Reopen for that amount".
  - Records: `set_balance_assertion{bill-A@2026-10-25; amountCents 10000; statementDate 2026-10-21}`. No payment
    changes: `p-1` stays as entered, with no overlay (03 Reopen row "every payment stays accepted"; MN-34).
  - Card, 01 W "Past-due statement after payments": "acmepower.example's Oct 21 statement shows $100.00 past due for
    October. Your payments stay recorded. Did one not go through?" "One didn't go through" → `didnt_go_through`;
    "I'll pay it" → `will_pay`. Link yes. October 25's reminder returns.
  - Monitoring: `payment_reopened`, high.
  - Where the past-due amount comes from: NS-28.
- Combined: October 25 has a balance of 10000 as of 10-21; no payments failed after it and none were counted after it,
  so still owed 10000; owed 10000; settled no. `p-1` stays in history and is never subtracted (07 CV 5; MN-62).
  November 25 owed 10000, still owed 10000.

**Case B, reading (ii).** The statement goes on October 25 (`expected 10000`; still owed 0). The past-due claim goes on
September 25 (`p-sep` 09-22 is before 10-21), so **Reopen** September 25 for 10000, with a balance assertion
`{bill-A@2026-09-25, 10000, 2026-10-21}`, the card for September, and `payment_reopened` high.

### S-29: two separate $50 payments on a $100 bill (SEQ-14)

**Case A.** Existing attempts come first. `att-1` is 5000 on 10-01 with R-1. The new receipt has no number, the same cycle
and amount, but it is 8 days later, more than 5, so it is not the same payment. As a new receipt, the only open cycle is
October (5000 counted against 10000 owed), whose window opened 09-16, so the owner is
`{bnd-A1 r1, bill-A@2026-10-07, early false}`, key `0:received`. 03 REL: "A receipt for a cycle that already has an
accepted payment, and doesn't attach to it by the same-payment test, always goes to Ask: same payment, or a second one?"
A12 fails, so **Ask** (MN-33).
- Card, 01 W "Another payment email on a cycle with a payment": "acmepower.example sent another $50.00 payment email.
  Same payment, or a second one?" → `same_payment` / `separate_payment` (07 BTN). No link.
- Records: none.
- Combined: owed 10000, counted 5000, still owed 5000, settled no.

**Case B (continued; an extra email about the first payment).** Existing attempts: R-1 equals `att-1`'s number, and the
dates 10-02 and 10-01 are within 5 days with the same amount. `att-2`'s R-2 conflicts. So the claim attaches to `att-1`,
key `0:received` (05 SEQ-14: "the extra email about the first counts once"). Records: `attach_evidence{att-1; obs-1}`.
Outcome: NS-1. Combined: counted 5000 + 5000 = 10000, still owed 0, settled.

### S-30: a $50 partial REF-1, then a "posted" email for $50 REF-9 (SEQ-19)

**Working.** The candidate is `att-1` (5000, 10-01, REF-1, recorded). Same cycle and amount, and 2 days apart, but "no
conflicting confirmation number" fails: REF-9 is not REF-1. So it is not the same payment. 03 REL: "A new confirmation
number alone doesn't prove a new transfer ... always goes to Ask". October is open (5000 against 10000), so the owner is
`bill-A@2026-10-07`, key `0:received`. A12 fails.

**Decision.** **Ask**, never Auto (05 SEQ-19). The card is the S-29 A card ("another $50.00 payment email"), with
`same_payment` / `separate_payment`. No records. Combined: owed 10000, counted 5000, still owed 5000.

### S-31: a hand-marked $100 payment, then a receipt that differs (SEQ-21)

**Case A ($90.00 on 10-03).** The user's `p-1` is 10000 on 10-01, intent settled, on October. The receipt's amount
differs, so 03 REL applies: "A receipt that differs in amount or date goes to Ask, and updating the entry changes that
payment rather than adding one." **Ask (receipt differs)**, key `0:received`.
- Card, 01 W "Receipt differs from a payment you marked": "acmepower.example says $90.00 on Oct 3. Update your $100.00
  entry?" "Update" → `update_entry`; "It's a separate payment" → `separate_payment`; "Not this" → `reject`. No link.
- Records: none.
- Combined: owed 10000; `p-1` settles, so still owed 0; settled. After "Update" (S6), an overlay sets the amount to 9000.
  The H-C4 row "an overlay changes P's amount" means P no longer settles, so 10000 − 9000 = 1000 is still owed
  (07 exercise 37).

**Case B ($100.00 dated 10-13).** The same amount, but 12 days after the mark, more than 5, so it differs in date.
**Ask (receipt differs):** "acmepower.example says $100.00 on Oct 13. Update your $100.00 entry?" with the same three
answers. Combined: owed 10000, still owed 0, settled.
- **NS-22, not settled by the passages:** what happens once the next cycle is listed. H-C4's watch read always includes
  `bill-A@2026-11-07`, whose window opens 10-17 (the later of 10-02 and 10-17). Then the 10-13 receipt could also read as
  an early payment for November (03 CW). 03 says a receipt before the oldest open window "attaches to an earlier cycle's
  payment by the same-payment test, or goes to Ask as an early payment", and the same-payment test fails here (12 days).
  Alternatives: "Receipt differs" for October (05 SEQ-21), or "Early payment" for November.

### S-32: two $50 payments, then a Nov 1 statement with $20 past due (SEQ-22, exercise 20)

**Working.** Placement: every reading in NS-5 puts the statement on `bill-A@2026-11-15`. October 15 is closed in the
combined view and is due before 11-01. H-C4 puts the past-due claim on the occurrence before it, `bill-A@2026-10-15`.
Order: the statement first, then the past-due claim.

**Decision 1, `0:statement`.** **Statement** on November 15 (03 R7, one owner; the claim carries no past-due amount). The
captured label "Amount due" (meaning due) reads 10000, so it records `apply_statement{bill-A@2026-11-15; statementDate
2026-11-01; expected {10000, statement}}` (window: NS-4) and `update_binding{bnd-A1; statementSeen true}`. No
Monitoring.

**Decision 2, `0:past_due`.** R5 doesn't match. R6: October 15 is closed (5000 + 5000 = 10000 counted against 10000
owed), and the statement (11-01) is dated after both payments (10-02, 10-05). Contradicted: payments counted after 11-01
total 0, and 2000 > 0. **Reopen for 2000.** Reason, 03 R6, "a past-due amount for a closed cycle, on a statement dated
after its payments took effect: Reopen for that amount". The 03 Reopen row: "the cycle reopens for that amount with its
reminder, every payment stays accepted, and BillTap asks whether one didn't go through".
- Records: `set_balance_assertion{bill-A@2026-10-15; amountCents 2000; statementDate 2026-11-01}`. No status change and
  no reversal on `att-1` or `att-2` (MN-34; 03 WP: "A statement never marks a payment failed").
- Card, 01 W "Past-due statement after payments": "acmepower.example's Nov 1 statement shows $20.00 past due for
  October. Your payments stay recorded. Did one not go through?" "One didn't go through" → `didnt_go_through`;
  "I'll pay it" → `will_pay`. Link yes.
- Monitoring: `payment_reopened`, high.
- Where the past-due amount comes from: NS-28.

**Combined.** October 15: a balance of 2000 as of 11-01, plus 0 failed after it, less 0 counted after it, leaves 2000
still owed; owed 10000; settled no. Both $50.00 payments stay in history as accepted (07's worked example; 05 SEQ-22;
exercise 20; MN-62: they are never subtracted again). November 15: owed 10000 (expected), still owed 10000.

### S-33: a receipt and a return for one attempt share a date, receipt last (SEQ-35)

**Working.** C-1 ties the receipt to `att-1` (failed, `endedOn 10-01`). 03 WP: "A later receipt tied to it, by its
confirmation number ..., is kept as evidence when it is dated on or before the failure". 03 WP "Same day": "the return or
failure wins, whichever arrived last". The receipt's date 10-01 ≤ 10-01, so it is kept as evidence. "Failed is final: a
failed or cancelled payment is never restored." Also MN-67.

**Decision.** Owner `att-1`, key `0:received`. Outcome: NS-1.
- Records: `attach_evidence{att-1; obs-1}`. No status change and no new attempt.
- Cards and events: none, apart from NS-1.
- Combined October: owed 10000, still owed 10000 (`att-1` counts nothing).

### S-34: a returned $89.99 payment and three late receipts (SEQ-39)

The failure date is `att-1`'s `endedOn`, 2026-10-08.
- **A (C-1, dated 10-01):** tied by confirmation number. 10-01 ≤ 10-08, so it is kept as evidence:
  `attach_evidence{att-1; obs-1}`, and the payment stays failed. Outcome: NS-1.
- **B (no number, dated 10-03):** tied "with no conflicting one, by amount and a date within 5 days of the payment":
  8999 = 8999, and 10-03 is 2 days after 10-01. 10-03 ≤ 10-08, so it is kept as evidence:
  `attach_evidence{att-1; obs-1}`. Outcome: NS-1.
- **C (C-1, dated 10-12):** tied, but 10-12 is after 10-08. 03 WP: "dated after the failure, it asks whether it is a new
  payment, because a biller may retry a returned payment". **Ask (receipt after a returned payment)**, key
  `0:received`. Owner representation: NS-3. A Record would create a new payment on October.
  - Card, 01 W "Receipt after a returned payment": "acmepower.example says a $89.99 payment went through on Oct 12,
    after your Oct 1 payment was returned. Record it as a new payment?" → `record` / `reject` (07 BTN row 1). Link on
    the bill screen.
  - Records: none.

The failed payment is never restored (MN-67). Combined October in every case: owed 8999, still owed 8999.

### S-35: one email with a return of C-1 and a new payment C-2 (SEQ-40)

**Order.** The returned claim (event 1) comes before the received claim (event 0): 03 Outcomes' order is by kind, and
"A correction lands before a new payment". All of them commit together.

**Decision 1, `1:returned`.** The owner is `att-1`, through C-1 (accepted, 8999, 10-01, October). No other payment covers
October, so **Reopen** (03 R6).
- Records: `set_attempt_status{att-1; failed; endedOn 2026-10-06}`;
  `reverse_allocation{alloc-1; reversedAt 2026-10-07T15:00:00.000Z}`; `attach_evidence{att-1; obs-1}`.
- Monitoring: `payment_reopened`, high.

**Decision 2, `0:received`, against the state decision 1 leaves.** `att-1` is failed; C-2 conflicts with C-1, so the
receipt is not tied (03 WP: "A receipt not tied to it is a new payment."). October is open, still owing 8999, and its
window opened 09-16, so the owner is `{bnd-A1 r1, bill-A@2026-10-07, early false}`. A7: 8999 = the remaining 8999.
A12: there is no other accepted payment. All the other conditions hold, so **Auto**.
- Records: `create_attempt{local 1; bill-A; 8999; 2026-10-07; reported; accepted; br 1; C-2; [obs-1]}`;
  `allocate{local 1; bill-A@2026-10-07; 8999}`.
- Monitoring: `payment_confirmed`, silent.

**User sees.** The Reopen notification (01 W "Alert or Reopen, verified") and the line "Paid · confirmed by email from
acmepower.example, Oct 7 · $89.99".

**Combined at the end.** October owed 8999, counted 8999 (the new payment), still owed 0, settled. `att-1` shows in
history as failed on Oct 6.

### S-36: a card statement with a statement balance and a minimum due (exercise 39)

**Working.** Every reading in NS-5 places the 09-20 statement on `bill-C@2026-10-10`, the only open cycle. The signer
`acmecard.example` is accepted. R7 gives **Statement**, key `0:statement`. The window opens 09-20 (NS-4).
`statementSeen` changes from false to true. The expected amount follows the card target: 02 "Field meaning": "For a card
bill, the expected amount is the one the user tracks"; 03 HR: "the statement balance or the minimum if they chose it";
07 exercise 39: "The card's expected amount is $35."
- **A (target `minimum_due`):** `expected {3500, basis minimum_due}`; `minimumDue {3500}`. Combined: owed 3500, still
  owed 3500.
- **B (target `statement_balance`):** `expected {50000, basis statement}`; `minimumDue {3500}` is kept (handoff S3
  tests: "keeps `minimumDue`"). Combined: owed 50000, still owed 50000.
- **NS-23, not settled by the passages:** the source of the minimum. The binding's captured `statementLabel` is
  "Statement balance" alone, and 03's Statement row sets an expected amount only from "a directory template locator or
  a captured statement label whose meaning is due, statement balance or minimum due". Whether `loc-min` counts as such a
  label is not settled. Alternatives: (a) as above; (b) the minimum is not from a captured label, so case A sets no
  expected amount from it (the statement balance, or none) and `minimumDue` isn't kept.
- Monitoring: none. Debt: there is no payment, so nothing changes.

### S-37: one email, two candidate interpretations, both discovery orders (BND-19)

**Case A (account 2222), orders 1 and 2.** The biller-account 2222 appears in both interpretations, which rules out
`bnd-A1` (1111). The final owner is `bnd-B1 r1` on `bill-B@2026-10-05` (window 09-14; the date 10-03 is inside).
`acceptSigner(verdict, bnd-B1)`: `verifiedSigners [mail.acmepower.example]` is not in `[acmepower.example]`, so the
signer is **not accepted**. Sources: 06, "asked for the final owner, never for the binding whose search found the
email"; 03 "The final owner's rules", "no binding inherits another's authority".
- The claim is `bnd-B1`'s reading: received, 7500, from `loc-paid-B`. R9: A2 fails, so **Ask with unverified wording**
  (05 BND-19). Key `0:received`. No `acceptedSigner`.
- Card, 01 W "Ask, unverified email": "Payment found for Acme Water, $75.00 on Oct 3. Record? We couldn't verify this
  email." → `record` / `reject`. `verified false`, no link.
- The decision is identical in both orders (03 "Discovery isn't ownership"). Records: none. Monitoring: none.
- Combined: `bill-B` owed 7500, still owed 7500. `bill-A` is untouched at 7500/7500.

**Case B (no account), orders 1 and 2.** Nothing is ruled out, so the candidates are `bnd-A1` → `bill-A@2026-10-05` and
`bnd-B1` → `bill-B@2026-10-05`. A5 fails, so **Ask with a bill picker**, key `0:owner`, the same in both orders.
- Card, 01 W "Two bills on one sender": "Apply $75.00 to Acme Power or Acme Water?" "Acme Power" or "Acme Water" →
  `pick`; "Neither" → `reject`. No link.
- **NS-24, not settled by the passages:** whether this card is built as verified. The signer is accepted by `bnd-A1`
  (`mail.acmepower.example`) but not by `bnd-B1`. Alternatives: unverified wording for the whole card (05 NL: nothing
  built from unverified evidence names the biller), or wording that differs by candidate.
- Records: none. Combined: both bills owed 7500, still owed 7500.

### S-38: one event read as received by A's binding and as scheduled by B's (DD-47)

**Working.** Both bindings accept `acmepower.example`, and neither has a suffix, so both remain candidates. H-C4: "With no
single owner (several candidates remain, whether their readings agree or differ in kind), the event is one decision
keyed `eventIndex:owner` that asks or notices per 03 and is never Auto and never a hold". The handoff S3 test list names
this exact case: "one `eventIndex:owner` decision that asks, with no payment recorded and no hold".

**Decision (A and B).** **Ask**, key `0:owner`, with candidates `[{bnd-A1 r1, bill-A@2026-10-05}, {bnd-B1 r1,
bill-B@2026-10-05}]`. In case B the readings are swapped; the decision is the same.
- Records: none (no attempt, allocation or hold). Monitoring: none.
- **NS-25, not settled by the passages:** what the card says and offers when one candidate's reading is a $75.00 payment
  on 10-03 and the other's is a $75.00 schedule for 10-05. Alternatives: the two-bills picker "Apply $75.00 to ...?"
  (`pick` / `reject`), with a pick of the scheduled reading's bill leading to a Notice there; or a picker worded per
  reading.
- Combined: both bills owed 7500, still owed 7500, nothing scheduled, not yet scheduled 7500 each.

### S-39: credits and refunds never change a bill by themselves (MN-13)

**Working.** The watch of `att-1` (marked 10-03): November's window opens at the later of 10-04 and 10-17, so 10-17. The
watch runs to min(11-07, max(10-17, 10-17)) = 10-17. 03 R4: "Its role is credit: Ask if it is verified and its amount
equals an accepted payment still in its watch period, or it names that payment's confirmation number; otherwise Ignore,
shown on the bill." 03 MR "Credits and refunds": "they never prove or undo a payment by themselves".

- **A (verified, $100.00, dated 10-06):** it equals `att-1`'s 10000, and 10-06 ≤ 10-17, so **Ask (refund matches)**, key
  `0:credit`. Owner representation: NS-3.
  - Card, 01 W "Refund matching a payment": "acmepower.example refunded $100.00 on Oct 6. Is October still paid?"
    "Still paid" → `still_paid`; "Not paid" → `not_paid` (07 BTN). Link on the bill screen.
  - Records: none. Monitoring: none.
- **B (verified, $25.00, no number):** it equals no payment and names none, so **Ignore**, shown on the bill.
- **C (unverified, $100.00):** R4's Ask needs "verified", so **Ignore**, shown on the bill.
- **D (verified, $25.00, naming C-100):** it "names that payment's confirmation number", so **Ask**: "acmepower.example
  refunded $25.00 on Oct 6. Is October still paid?", with the same answers. Whether "still in its watch period" also
  qualifies this branch makes no difference here: 10-06 is inside.
- **E (verified, $100.00, dated 10-20):** 10-20 is after the watch ended 10-17, and there is no number, so **Ignore**,
  shown on the bill.
- **NS-26, not settled by the passages:** how "shown on the bill" is shown (B, C, E). It is neither a card (H-C7's
  `CardKind` has no credit kind, and 07's `billStatus.cards` lists none) nor an `EmailCycleView` field. Alternatives: a
  read-log entry the bill sheet shows, or a new view field.

**Combined (every case).** October owed 10000, counted 10000, still owed 0, settled. November owed 10000, still owed
10000. No case changes a payment or a total (MN-13).

### S-21 B, S-28 and S-32: a further shared point

- **NS-27** is S-21 B's (above).
- **NS-28, not settled by the passages:** whether a past-due amount must come from the final owner's label or template
  to support a Reopen. 03 WHO "The final owner's rules": "Every automatic action rests on an interpretation its final
  owner accepts: ... the amount and date must come from its label or the template digest it rests on". In S-28 and S-32
  the label binding's captured statement label is "Amount due" (meaning due), while the past-due amount was read by
  `loc-pastdue`. Alternatives: (a) Reopen, as 05 SEQ-22 and exercise 20 expect, reading 02's "labeled past-due amount" as
  any label; (b) no automatic Reopen, and an Ask instead.

---

## 2. Not-settled points (count: 28)

| NS | Point | Scenarios |
| --- | --- | --- |
| NS-1 | Outcome and event of a received claim that attaches as evidence | S-05, S-18 E, S-22, S-27 A, S-29 B, S-33, S-34 A/B |
| NS-2 | Whether an attached claim's date or confirmation number replaces the attempt's | S-05, S-18 E, S-22 |
| NS-3 | Owner representation for untied failures, credits, and a receipt after a return | S-08, S-17, S-34 C, S-39 A/D |
| NS-4 | Where a Statement records the new window opening (no C2 field) | S-12, S-14, S-15, S-28, S-32, S-36 |
| NS-5 | Which cycle a statement belongs to | S-14, S-15, S-28 (worked both ways) |
| NS-6 | Kind and actions of the variable-bill "Whole bill" pre-filled Ask | S-02 C/D, S-13, S-20 A/D |
| NS-7 | Allocation of a scheduled attempt | S-18 A, S-26 A, S-23 B |
| NS-8 | Autopay or one-time: the hold's end | S-18 A |
| NS-9 | `payment_scheduled` for a Notice with several candidates | S-06 B, S-18 B-D, S-19 |
| NS-10 | `CycleState` creation by an Ask or Notice with none stored | S-03 A, S-04 A, S-06, S-37, S-38 |
| NS-11 | `settledAmount` or `expected` for a usual-range close | S-02 A/B, S-20 B |
| NS-12 | An Ask with no paid amount (only an amount due) | S-01 E |
| NS-13 | Single oldest-cycle owner with a picker, or candidates | S-04 A |
| NS-14 | The scheduled attempt and its allocation on an Alert | S-08 |
| NS-15 | How a trashed message reaches `decide` | S-09 B |
| NS-16 | The date test in "by amount and date" | S-10 |
| NS-17 | Whether a $0.00 close also records an expected amount of 0 | S-12 A |
| NS-18 | Which card or action carries the Undo of a settled-per-statement close | S-14 |
| NS-19 | What "BillTap asks instead" asks on a card tracking the statement balance | S-15 C |
| NS-20 | Whether an early full-amount verified schedule counts as scheduled | S-23 B |
| NS-21 | An unverified receipt on a hand-marked payment: Ask, or silent evidence | S-27 B |
| NS-22 | Receipt differs for October, or early payment for November, once November is listed | S-31 B |
| NS-23 | A minimum due read by a locator that isn't the captured label | S-36 |
| NS-24 | Verified flag of a picker card accepted by one candidate only | S-37 B |
| NS-25 | Card content when the candidates' readings differ in kind | S-38 |
| NS-26 | The surface for a credit "shown on the bill" | S-39 B/C/E |
| NS-27 | Outcome of a received claim with no owner | S-21 B |
| NS-28 | A past-due amount from a locator other than the owner's label, for Reopen | S-28 B, S-32 |
