# Ruling on the disputed points, reviewer B: S-80 and S-81

Ruled from the texts only. This file governs over `REVIEW.md`, `REVIEW-BLIND.md` and the writer's files where they differ. Money is cents, "owed / counted". C and W are the correction and ordinary ends; OE means both index orders.

| Point | Ruling | Effect on my rows |
| --- | --- | --- |
| 1 | **Reading B.** A payment moves the next cycle's opening only when the previous cycle is settled | Four stems change at some dates: y-st-N-entry-20000, y-st-N-email-20000, y-un-N-entry-15000, y-un-N-email-15000. No S-81 row changes |
| 2 | **The developer is right:** `R6.failed.reconcile` on K | None. The writer's file and my blind review already say this |
| Part 13 | The one-interpretation shape asserts the refusal; a replacement shape keeps its purpose | 13-25 and 13-26, that shape only |

---

# Point 1: Reading B

**Governing rule.** With no stored statement date, a cycle opens on due less lead. If the previous cycle is **settled**, it opens on the day after that cycle's latest counted payment when that is later. A previous cycle that still owes money has no paid mark, whatever payments it holds. "Settled" is the combined view's: nothing owed and nothing flagged, in the state the claim is decided in.

**What settles it**
1. **Spec 03:140** speaks of "the previous **cycle's** paid mark". Applied to a cycle or bill, the specs use "paid" for one with nothing left to pay: "a cycle the user marked paid by hand" (03:255), "mark older cycles paid" and the host states `open` and `paid` (07). A payment that leaves money owed is "partial" (03:109).
2. **`REPAIR-4-RULES.md`, "What this guarantees"**, which ranks above the notes.
   - With no statement stored, "what a stored receipt adds to that end is X42". Under Reading A a stored receipt could never add anything: its own day after (m + 1) is always inside m + 14, and other payments would count with or without it. Only under B can it matter, by settling the cycle.
   - With a statement stored, "no settlement moves the end". That is worth saying only if settlement can move the ordinary end otherwise.
3. **Text 4 (C18-10w)** gives the cause in words: "settled, **so** November opens Nov2".
4. **Text 3 (C10a)** limits its last sentence to "a cycle the $50 payment settles". Under A that limit would do nothing.

**What points the other way.** The notes (lines 266-269) gloss the paid mark as "its latest counted payment's date", with no settlement condition, and the inputs files repeat it. Both reviewers' figures followed that literally. The gloss says *which date* the mark carries. It does not say a cycle that still owes has one, and it ranks below the two texts above. 03:155 uses "paid mark" for any payment that starts a watch, so that line alone does not decide.

**Neutral.** Text 5 is about the removed floor, not the ordinary opening. Text 6 holds under both readings. Texts 3 and 4 give the same figures under both; only their wording helps.

**Correct the inputs (S-80 and S-81, "Windows").** Replace "the day after the previous cycle's paid mark (the date of its latest counted payment)" with "the day after the previous cycle's paid mark (the date of its latest counted payment, **when that cycle is settled**)".

## Rows that change

In these rows K still owes money when the claim is decided. So L opens **Oct 25**, and for the mark of Oct 10, W = C = **Oct 25** (was Nov 2).

### y-st-N-entry-20000 and y-st-N-email-20000 (receipt stored; K 5000 / 15000 before)

| Date | Governing result | K after | Before this ruling |
| --- | --- | --- | --- |
| 10-25 | ties `e100`: `R6.open.alert` on K; `e100` failed Oct 25, allocation reversed | 15000 / 5000 | the same |
| **10-26** | ties nothing: `R6.open.alert` on **L**; `e100` stays accepted | **5000 / 15000** | tied, 15000 |
| **11-02** | ties nothing: `R6.open.alert` on **L**; `e100` stays accepted | **5000 / 15000** | tied, 15000 |
| 11-03 | ties nothing: `R6.open.alert` on L | 5000 / 15000 | the same |

### y-un-N-entry-15000 and y-un-N-email-15000 (receipt not stored; K 10000 / 5000 before)

| Date | Return, XF | Return, OE | Receipt, XF and OE | K, unanswered | Before this ruling |
| --- | --- | --- | --- | --- | --- |
| **10-25** | `R6.open.alert` on **L**, nothing tied | `R6.same_email` | kept | 10000 / 5000 | XF's alert was on K |
| **10-26** | `R6.open.alert` on **L** | **`R6.open.alert` on L** | **`R9.ask`** | 10000 / 5000 | XF alert on K; OE same-email; receipt kept |
| **11-02** | `R6.open.alert` on L | **`R6.open.alert` on L** | **`R9.ask`** | 10000 / 5000 | OE same-email; receipt kept |
| 11-03 | `R6.open.alert` on L | `R6.open.alert` on L | `R9.ask` | 10000 / 5000 | the same |

The ask is `user_payment_differs` (card `receipt_differs`) for `entry`, and `other_accepted` (card `another_payment_email`) for `email`. No payment is stored or ended. XF and OE agree on money and on the receipt's decision.

**Consequence, not a defect in the rows.** For K owed 15000 with the $50 counted, a stored receipt settles K and its end is Nov 2 (y-st-N-*-15000). Unstored, K still owes and the end is Oct 25 (y-un-N-*-15000). At Oct 26 and Nov 2 the two sets therefore differ. This is X42; do not assert them equal.

## Rows checked that keep their results

**S-80, no statement on L**

| Rows | State when the end is read | L opens | Result |
| --- | --- | --- | --- |
| y-st-N-entry-15000, y-st-N-email-15000 | settled by `e100` and the $50 | Nov 2 | stands: @10-25, @10-26, @11-02 tie; @11-03 does not |
| y-un-N-entry-5000, y-un-N-email-5000 | settled by the $50 | Nov 2 | stands (point 2) |
| y-st-N and y-un-N with P ended, absent, sched or withdrawn, every owed amount | no counted payment later than Oct 10 | Oct 25 | stands |
| y-rival-email-N | settled, latest payment Oct 11 | Oct 25 | stands |
| y-repeat-N | settled, then not | Oct 25 | stands |
| **y-repeat-50-N** | first notice: settled. Second: K owes 10000 | Nov 2, then **Oct 25** | results stand (`R6.failed.reopen`, then `R6.already_ended`; K 10000 / 5000). **The second notice's end is Oct 25, not Nov 2**; Oct 25 is still inside it |
| z-nostmt-25, z-nostmt-26, v-alone-nostmt | no payment, or settled Oct 10 | Oct 25 | stands |
| z-six-25, z-six-26, before the statement is read | the same | Oct 25 | stands |
| z-nonext-14, z-nonext-15 | no next occurrence | none | stands |

**S-80, statement stored on the next cycle** (every `-S-` row, A5, the rest of Parts B and C): the opening is the statement date. Nothing changes.

**S-81: nothing changes.** L always has a statement date. The only openings read without one are:
- **K in part 14:** due less lead is Sep 24. The latest J payment is Sep 20, so the paid mark could give at most Sep 21, whether J is settled or not.
- **`bill88`'s November:** M has no payment, or is settled by one of Oct 10 (02-otheracct). Due less lead, Oct 25, is later.

S-79 is not mine and is not ruled here.

---

# Point 2: `R6.failed.reconcile` on K

**The developer's working is right, and the dispute misstates the agreed result.** The writer's `S-80.md` (A2, table "XF return's home and rule", last line) and my blind review (A2, "The return's decision") both already give `R6.failed.reconcile` on K. `REVIEW.md` left those figures standing. An alert on L is the result for other rows only.

**Rule.** The $50 of Nov 1 settles K, so L opens Nov 2 under either reading of point 1. An untied return's home is the latest occurrence whose window has opened by its date (notes section 4): on Oct 25 or 26 that is K. K is closed and nothing is tied, so rule 17 applies.

**Governing result, y-un-N-entry-5000 and y-un-N-email-5000**

| Date | Return, XF | Return, OE | Receipt, XF and OE | K |
| --- | --- | --- | --- | --- |
| 10-25, 10-26 | **`R6.failed.reconcile` on K**, nothing changes; supplied as a reported failure | `R6.same_email` | kept | 0 / 5000, settled |
| 11-02 | `R6.open.alert` on L | `R6.same_email` | kept | 0 / 5000 |
| 11-03 | `R6.open.alert` on L | `R6.open.alert` on L | `R9.ask` | 0 / 5000 |

No other row has this state (K settled by the $50 alone, no statement on L).

---

# S-81 part 13: two received claims in one interpretation

I cannot see the contract, so I take it as stated: a repeated claim kind in one interpretation is refused. The specs agree with it. 02 says "One email yields one payment claim", and both receipts would share the decision key `0:received`. **So this shape has no decisions or money to assert.** My earlier results for it, and the writer's, are withdrawn for 13-25 and 13-26. The other shapes and orders stand.

**Assert instead**
1. **The refusal, once** (either date). The input with `R50`, `R` and `X` in one interpretation is refused in the way the contract already defines. No proposal is returned and the inputs are not mutated. Do not weaken the contract for this row.
2. **A replacement shape that is allowed**, which keeps what the row was for: a return and its own receipt in one interpretation, beside another receipt. One email, two events, all `b77`/1, `sentAt` the return's date. One event has one interpretation holding `R(2026-10-10)` 10000 and `X(d)`; the other event holds `R50`. Run both index orders.

| Row | Return | $100 receipt | $50 receipt | K (owed 5000) |
| --- | --- | --- | --- | --- |
| 13-25, replacement shape | `R6.same_email` | kept, not asked about | `R9.auto` | 0 / 5000, settled |
| 13-26, replacement shape | `R6.open.alert` on L | `R9.ask` | `R9.auto` | 0 / 5000, settled |

**Working.** Each claim is resolved alone. The return fits no payment, and the $100 receipt is new or held only by the $50, so both are acted on and C is Oct 25. These are the results of the three-event shapes. One payment of 5000 is stored; none is ended. In 13-26 the relation and card of the $100 ask depend on which receipt is decided first and are not asserted. Every decision replays.

Acceptance (13), "one email holds receipts of $50 and $100 ... and a $100 return", is still met by the three-event shapes.
