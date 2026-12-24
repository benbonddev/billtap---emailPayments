# Governing review, reviewer B: S-80 and S-81

Compared: my `REVIEW-BLIND.md`, the writer's `S-80.md`, `S-81.md` and `RESULT.md`, and `ACCEPTANCE.md`. The inputs files in `in2/` are byte-identical to those I worked blind. **This file governs wherever it differs from the writer's files.** Where it is silent, the writer's figures stand.

Terms are the writer's: K = October, L = November, J = September, M = `bill88` October; W = ordinary end, C = correction end; **OE** = both index orders; "kept" = `R9.kept_as_evidence`; "L alert" = `R6.open.alert` on L with no payment tied. Money is cents still owed unless stated.

**Outcome of the comparison**
- **S-80:** no difference in any rule or figure. One row (z-num-1120, return first) was settled for the writer and open for me; it is settled below.
- **S-81:** one real difference in a decision, **08-entry @10-25**; its money agrees. The Oct 24 one-email points the writer left open are now fixed as *pinned present behavior*.
- One group of synthetic records needs `source` changed; no figure moves.

---

# 1. Agreed rows: the writer's figures stand

**S-80, all rows**
- A1: all 24 `y-st-*` stems at every listed date.
- A2: all 24 `y-un-*` stems at every listed date, XF and OE.
- A3: y-rival-email-S, y-rival-email-N, y-rival-entry-S, y-rival-12-S.
- A4: y-repeat-S, y-repeat-N, y-repeat-entry-S, y-repeat-50-S, y-repeat-50-N.
- A5: y-corr-a to y-corr-e.
- B: z-24, z-25, z-26, z-failed-25, z-failed-26, z-sent-24, z-sent-25, z-cancel-24, z-cancel-25, z-before-05, z-nostmt-25, z-nostmt-26, z-oct1, z-num-1120 (see 2.2), z-dec-14, z-dec-15, z-nonext-14, z-nonext-15.
- B2 to B4: z-six-25, z-six-26, z-3claims-25, z-3events-25, z-two-25, z-two-26.
- C: the eight `c-*` rows and the six `v-*` rows.

**S-81**
- Part 1: all six rows @10-25 and @10-26; 01-probation, 01-unaccepted, 01-twobills @10-24.
- Part 2: all seven rows @10-25 and @10-26; 02-earlier, 02-unaccepted, 02-twobills, 02-spam @10-24.
- Parts 3 to 6: every row.
- Part 7: every row and date. Part 8: 08-email both dates; 08-entry @10-26.
- Parts 9, 10, 11, 13: every row. Part 12: every row, but see 4.2.
- Part 14: every row, both dates.

Rows not listed here are in section 2.

---

# 2. Differences, one by one

## 2.1 08-entry @10-25 (S-81): the writer is overruled
- **Writer:** the receipt is `R9.user_payment` with a confirming overlay on `h0` in OE, RF and XF.
- **Mine:** that holds in RF only. In OE and XF the receipt is **kept**.
- **Rule:** relations are checked in order. A reported failure (step 3) comes before the user's entries (step 4): design notes section 4, A21 (2), A31 (2), and the inputs' own list. The return fits nothing alone (`h0`'s C is Oct 24), so it is acted on. The receipt's mark is Sep 24 on K, so C is Oct 25 and step 3 matches. The receipt's own standing does not matter on this side (C10d, second bullet); it matters only to the return's `same_email`. The writer applies this same order to 14-entry.

**Governing result, 08-entry @10-25**

| Reading | Return | Receipt | Stored | K |
| --- | --- | --- | --- | --- |
| OE | `R6.open.alert` on L, no payment tied | `R9.kept_as_evidence`, no change, **no overlay** | `h0` stands, not failed | 0, settled, counted 10000 |
| XF | the same; then supplied as a reported failure | `R9.kept_as_evidence`, no change, **no overlay** | as above | the same |
| RF | the same (read second) | `R9.user_payment` (read first), confirming overlay on `h0` | `h0` stands | the same |

08-entry @10-26 (all readings) and 08-email (both dates, all readings) stay as the writer has them.

## 2.2 z-num-1120, XF (S-80): the writer's result stands
- **Writer:** kept, K 10000. **Mine:** open, because "within 35 days of its effective date" does not say what is measured.
- **Settled by:** `ACCEPTANCE.md` C18-10z ("the number route has no date bound", a control equal in every reading). The 35 days is read against when the failure is supplied, here the day it took effect.
- **Governing:** the test **supplies** the return in `reportedFailures`, with its confirmation number. XF: L alert; then kept by `CONF-80`; K **10000**, no payment stored. RF, OE and OI as the writer has them.

## 2.3 Oct 24 rows in one email that the writer left open
`TICKETS.md` X43 describes these. **They are pinned as present behavior, not as correct results.** Name the tests so (for example "X43, present behavior") and expect them to change when X43 is designed. Separate emails are not pinned; they follow the rules as written.

| Row @10-24, OE | Writer | Governing pin | Settled by |
| --- | --- | --- | --- |
| 01-earlier | return `R6.no_owner` or `R6.same_email`; receipt kept, 10000 | return **`R6.no_owner`**; receipt **kept**; K **10000**, no payment stored | the corrections rule (an earlier revision with no payment has no owner); X43 "the return itself has no owner" |
| 01-paused | receipt and money open | return `R4.unbound`; receipt **kept**; K **10000** | X43 "Widened": a paused sender has the same effect |
| 01-suffix | receipt and money open | return `R6.no_owner`; receipt **kept**; K **10000** | X43 "Widened": a suffix the event rules out |
| 02-paused | return open; money 10000 | receipt `R4.unbound`; return **`R6.same_email`**; K **10000** | X43 second form, widened |
| 02-suffix | return open; money 10000 | receipt `R9.no_owner`; return **`R6.same_email`**; K **10000** | the same |
| 02-otheracct | return open; money 10000 | receipt auto on M (M owes 0); return **`R6.same_email`**; K **10000** | the same (its `b77` reading is the one ruled out) |

For the last three, the money is settled by the rules and must hold. Only the return's rule rests on X43. X43 states the effect in general and does not give each of these rows, so **if a run shows another rule for the return, or another receipt decision in 01-paused or 01-suffix, bring it back for a ruling; do not edit the pin to match.**

**Also pinned as present behavior, both reviewers agreeing** (OE @10-24):

| Rows | Pin | Ticket |
| --- | --- | --- |
| 01-probation, 01-unaccepted | return `R5.review`; receipt kept; K 10000 | X43 |
| 01-twobills | return `R6.several`; receipt kept; K 10000 | X43 |
| 02-earlier, 02-unaccepted, 02-twobills, 02-spam | return `R6.same_email`; receipt `R4.earlier_sender`, kept, ask, `R2.spam` in turn; K 10000 | X43 |
| 03-unsigned | return `R5.review`; receipt kept, no question; K 10000 | X43 |
| 07-email, 07-entry | return `R6.failed.reopen` on the stored payment; receipt kept; K 10000 | X48 (and X43, fifth form) |

**Not a pin:** the Oct 24 rows of S-80 (z-24, z-sent-24, z-cancel-24) and 06-pair-24. There both claims are acted on, or the ordinary end is the rule.

## 2.4 Smaller points
- **01-probation and 01-unaccepted, RF, @10-24 and @10-25.** The writer says the review "may name K". It **does**: the return ties to the stored payment (C Oct 25), so the owner is that payment and the occurrence is K (A9). @10-26, and in OE @10-25 and in XF, it is L. The rule is `R5.review` and no money changes in any of them.
- **07 @10-26 and RF answered first.** The writer gives only what is owed. Counted totals: 20000 on K after the Record where the stored payment still stands; 10000 where the return ended it.
- **14-undone.** J owes 10000 with nothing counted. K owes 0 with nothing counted: closed as skipped, no payment.

---

# 3. Corrected inputs

Use these values. No figure in the writer's files changes because of them.

| # | Row | Problem | Value to use |
| --- | --- | --- | --- |
| 3.1 | z-before-05, OE and OI | `sentAt` is the return's date, 5 days before the email's own receipt | `sentAt 2026-10-10T13:00:00.000Z`; read, `now.device`, `now.anchored` 2026-10-10T15:00:00.000Z. Claim dates unchanged |
| 3.2 | A1 rows with K `owedCents` 15000 or 20000; y-repeat-50-S, y-repeat-50-N | `e100` is `reported`, but 10000 was never equal to what K owed, so Auto could not have recorded it | `source: recorded`. Keep `reported` where `owedCents` is 10000 |
| 3.3 | z-dec-14, z-dec-15 | the replacement's stored cycle is incomplete | occurrence `bill77@2026-12-15`; stored cycle `dueDate 2026-12-15`, `statementDate 2026-10-20`, `expected {8000, statement}`; every other field as L's |
| 3.4 | All `v-*` rows | the rules omit what Auto writes on a variable bill | Auto also writes K's settled amount: 10000, basis `assumed_from_range`, `replacedCents` 11000 (03 "Variable bills"; A3). The payment's later failure leaves it. A Record writes none |
| 3.5 | z-num-1120 | step 3 names only equal amount | a reported failure also ties by confirmation number, with no date bound (A21 (2)). Supply it in XF |
| 3.6 | 06-stored-25 | "`resolveOwner` without `acts` keeps the ordinary end" is unqualified | it applies to two claims meeting in one email. A stored payment keeps C with or without `acts` |
| 3.7 | S-81 (and S-80) relations step 2 | puts the later-cycle ask for *any* counted payment at step 2 | step 2 for an email payment; **step 4** for a user's entry, after reported failures (A29 (4), A31 (2)). Decides 14-entry and 14-twoentry @10-25 |
| 3.8 | 14-undone | `closedBy` given in words | K's stored cycle: `dueDate 2026-10-15`, revisions, digest and `closedRedacted` as L's, no `statementDate`, no `expected`, `closedBy` = the stored value whose view reason is `skipped` (07 `closed.reason`) |
| 3.9 | y-corr-* | the overlay's date field is called "date" | the corrected paid date (07 `paidOn`); `status confirmed`; no failure date |
| 3.10 | S-80 | "B3" names both the reported-failures rule and a section | "derived per B3" means the reported-failures rule |

**Pairs whose halves have different dates** (matched by the email half's date, C18-10u): no row here has such a pair. `h50` meets no email payment of 5000. In 07-entry the entry (Sep 20) and the recorded receipt (Oct 10) are 20 days apart, so they are two payments. In 08-entry no email payment is stored.

---

# 4. Not asserted

| # | Point the rules do not settle | Rows | Still assert |
| --- | --- | --- | --- |
| 4.1 | Which occurrence an `R6.same_email` decision names | every same-email return or cancellation | the rule, no change, no payment stored or ended, the money |
| 4.2 | Whether `R8.notice` after a cancellation read *earlier* records a scheduled payment (A17 says "nothing" only for the same email) | 12-current QS | Q: `R6.open.alert` on K; S: `R8.notice`; no hold; K 10000. Do not assert the scheduled amount or "not yet scheduled". In 13-sched-* **do** assert that nothing is scheduled |
| 4.3 | What recording a receipt does when its return was already read. The bare Record gives 0; re-reading is S6's (compare X39) | 02-unaccepted RF unanswered @10-24 and @10-25; 11-receipt-first unanswered | everything up to the unanswered state: ask, L alert, K 10000. **Do not pin the 0 after the late Record** |
| 4.4 | Order and keys of two received claims in one email. 02 says one email yields one payment claim, so the one-event shape is outside Phase 1 | 13-25, 13-26 | 13-25: $50 auto, $100 kept, return same-email in one email. 13-26: $50 auto, $100 ask, L alert. K 0, one payment of 5000. Not asserted: the ask's relation or card in 13-26; the event keys in the one-event shape |
| 4.5 | The relation or reason code of the ask about an undone payment | 14-undone | `R9.ask`; L alert; J 10000; K 0, closed; the undone payment stays withdrawn |
| 4.6 | The cycle a Record on an `another_payment_email` card allocates to | part 14 | the ask unanswered, the payments it names, the money |
| 4.7 | `endedOn` when two returns fit one payment: it is the first one *read* | z-two-25, stored readings | the money, one payment ended, the second return `R6.already_ended`. `endedOn` Oct 20 (F1 first) or Oct 25 (F2 first) may be asserted per order, never as equal across orders |
| 4.8 | Equal figures across readings on a variable bill (X38) | v-alone, v-alone-nostmt, v-ret-entry, v-ret-email | K is unpaid in every reading. The figures (RF 10000; XF and OE 11000) may be pinned per reading as present behavior under X38, not compared. v-stays-*: 6000 in all three |

**Settled, though I left it open blind:** `y-un-*-withdrawn-*`. A receipt is about an undone payment only when it *fits* it (C10d lists it under "fits a recorded payment"). A $100 receipt of Oct 10 does not fit a $50 payment of Nov 1. It is new, and the writer's figures stand.

---

# 5. Differences from ACCEPTANCE.md

No required money figure is wrong. These texts are **loose**, and hold only as stated here.

| Text | What holds |
| --- | --- |
| 10z2, "a $100 receipt that asks is recorded" | Applies only where the $50 still stands (`stays`). After the $50's return the receipt is auto and nothing is asked. Figures as required: 10000 and 0; 5000 and 0 |
| 10z3 opening, "receipt decision and money equal those of the same claims read in separate emails" | True of the money at Oct 25 and Oct 26 in parts 1 to 4, with 02-unaccepted receipt-first only once answered before the return. The *receipt decision* equals that of the **return-first** order. Receipt first, it can differ: 04-* @10-25 (auto, then reopened), 02-unaccepted @10-25 (ask), 07 @10-25 (ask), 08-entry, 14-entry and 14-twoentry @10-25 |
| 10z3 (2), "no payment is tied"; "10000 ... with the question answered" | Both hold unless 02-unaccepted is read receipt first. Answered before the return, the return is `R6.failed.reopen` on the recorded payment and 10000 is owed. Answered after it, see 4.3 |
| 10z3 (5), the two-bill and account rows "fail" with focal readings only | One decision in each row, at Oct 25 in one email: 01-twobills the **receipt** (auto becomes kept); 02-twobills and 02-otheracct the **return** (alert becomes same-email). Oct 24 and Oct 26 do not detect it |
| 10z3 (6), "keeps the ordinary end" | For two claims in one email only (3.6) |
| 10z3 (7), "decided as if the return were not in the email" | The receipt is not *paired* with the return, but it is decided *after* the return's reopen: auto, K 0 @10-25. If the return were really absent, the old payment would stand and the receipt would ask. @10-24 does not follow the text; it is the X48 pin |
| 10z3 (8), "the receipt is evidence for the stored payment" | Exact for the email payment (`R9.same_payment`). For the user's entry: `R9.user_payment` receipt-first and @10-26; `R9.kept_as_evidence` in one email and return-first @10-25 (2.1). `h0` stands and K owes 0 in all |
| 10z3 (10), "a copy of the receipt" | A second, different email (`copyOf null`). A true copy would be `R1.copy` |
| 10z3 (11), "the user records it, and the return then ends it" | Needs the Record before the return is read (4.3) |
| 10z3 (14), "as the user's entry it is kept as evidence" | @10-25, in one email and return-first. Receipt-first, and @10-26, it asks. The same holds for two entries |

**Not checkable from what I was given:** the four replaced S-77 rows. I read "10u's statement" as L's statement of Oct 20, and "C5" as z-two-26 (one failure inside the end, one beyond it).

---

# 6. Synthetic records against the shape and rule they stand in for

**Sound**
- Claims R and X; the statement T (dated Oct 20, so it is L's; captured statement label); the notice S and cancellation Q (one schedule ID).
- User's entries: intent `settled` where they cover what is owed, else `partial`.
- `e50`, `e0`, `e1`, `e101`, `e102`: `recorded` is reachable for each.
- Ended and withdrawn payments: allocation reversed, not deleted.
- `s100`: 10000 equals what J owed after `e50`; its hold is over by the receipt's date, so no hold instants.
- 04-probation: probation with a recorded payment is a real state (03 "Probation").

**Corrected:** `e100`'s source (3.2); the December stored cycle (3.3); the skipped cycle (3.8); the overlay's date (3.9).

**Accepted as they are, with the reason**
- **`v-*`: L has a stored statement while the binding has `statementSeen false`.** I called this impossible in the blind review; I withdraw that. Statement history belongs to a binding revision (02 "Sender changes"), so a statement read under an earlier revision leaves this state. Keep the inputs.
- **`s50`: a $50 scheduled for Nov 1 on K.** With K and L both open by Nov 1, a new notice would find two cycles and record nothing. It stands only for "a scheduled $50 on this cycle", which acceptance 10y requires. No expected result reads how it got there.
- **`b77/0` shares the current sender's domain and signer.** A real earlier sender would usually differ. That is deliberate: only `current` separates it, so the row tests the revision rule and not the signature.
- **`lastPaid` stays Sep 12 in rows holding a later user's entry.** The host would report the later one. Those bills are `fixed`, so nothing reads it. In the `v-*-entry` rows, where the range does read it, it must stay `{10000, 2026-09-12}` as stated: a `lastPaid` of 5000 would put the $100 outside the range. This is a simplification of the host's record.
- **`e0` with `CONF-14` at 9000 (14-number).** It stands for a number match with another amount, as intended.
- **Reported failures.** The supplied shape must carry kind, amount, effective date, date meaning and any confirmation number or schedule ID. z-sent-*, z-cancel-*, z-num-1120 and 12-current each need one of these. The exact record type is not in the rules I was given.

**Every row, as the inputs require:** assert that inputs are not mutated, and that every decision encodes, decodes and replays to the same outcome, rule and facts. Neither can be shown by hand.
