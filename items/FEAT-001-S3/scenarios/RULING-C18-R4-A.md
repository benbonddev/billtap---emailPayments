# Dispute ruling, reviewer A: point 1, for S-79 and S-77-C18

Worked from the texts in `rules/`, my own folder and the passages quoted in the dispute file. No code was read or run. Dates are 2026. Money is `remaining / settled / total`, in cents. This file governs over `REVIEW.md`, `REVIEW-BLIND.md` and the writer's files where they differ. Point 2 concerns S-80 only, which is not mine; I do not rule on it.

## Ruling: Reading B

**Without a stored statement date, a cycle opens on the later of `due - lead` and the day after the previous cycle's latest counted payment, and the second date applies only while the counted payments settle that previous cycle.** While the previous cycle still owes money, the opening is `due - lead`.

For aa3-B, K owes 20000 and holds 15000, so November opens **Oct25**, not Nov2.

This corrects my own earlier answer. The writer and I both used Reading A, because the inputs restate the rule as "the day after the previous cycle's latest counted payment date" with no condition. That restatement goes further than its sources.

### Why

| Text | What it says | Weight |
|---|---|---|
| Frozen design, C18-10w (1) | "settled, **so** November opens Nov2" | Decisive. It gives settlement, not the mere presence of the $50, as the reason for the later opening. Under Reading A the word would be wrong as a reason |
| Frozen design, C10a (text 3) | the dependence on the $50 is described only "on a cycle the $50 payment **settles** ... also as before" | Supports B. Under Reading A the same dependence would exist on the unsettled $200 October without a statement, and the passage would describe only part of it |
| Spec 03:140 | "the previous **cycle's** paid mark" | Supports B, but does not settle it alone. The mark belongs to the cycle. The specs treat a paid cycle and an open one as opposites (07:341: "every open cycle ... and every paid cycle") and a payment below the amount due as "Partial", with money "still due" (07:219) |
| Notes, "Windows" (266-269) | "the previous occurrence's paid mark (its latest counted payment's date)" | Fits both. The bracket says **which date** the mark carries. It does not say that a cycle still owing money has a paid mark |
| Repair rules, C10d | another payment can change a receipt's cycle "by **settling** an earlier one (X42)" | Supports B |
| Accepted S-77, the removed floor | heading "even while unsettled"; "no settled prerequisite is permitted" | Weak support for B. It describes an added floor beside an ordinary opening that did not change. It is not a rule for the ordinary opening |
| C18-10y; "only raises it" (C10a) | correction end = ordinary end with no statement | Neutral. True under both |

**The strongest point for Reading A** is 03:155: "After any paid mark, whether Auto, assumed, recorded or manual". A recorded payment can be partial, and the notes give every payment a watch from its own mark. So "paid mark" can also mean one payment's mark. That line is about when a payment's watch starts, not when the next cycle opens, and it does not outweigh the design's stated reason.

**How firm this is.** The spec wording alone does not decide the point. The frozen design does, and it ranks above the notes. No text states Reading B as a rule in one sentence, so the notes' "Windows" paragraph should be given the condition explicitly.

**Not decided here, because no row of mine needs it:** the opening after a cycle that is closed with no payment, or closed by a statement or the user while holding only a partial payment.

---

## S-79 rows

### aa3-B: one result changes

K: 20000 owed, 10000 on Oct10, 5000 on Nov1, so 5000 / no / 15000. L: no statement date, opens **Oct25**, 20000 / no / 0.

| Payment | Ordinary end | Correction end | Was |
|---|---|---|---|
| 10000 (Oct10) | min(Nov14, max(Oct25, Oct24)) = **Oct25** | max(Oct25, Oct25) = **Oct25** | Nov2 |
| 5000 (Nov1) | min(Dec6, max(Oct25, Nov15)) = **Nov15** | **Nov15** | Nov15, unchanged |

| Run | Governing result | K | Ended | Changed? |
|---|---|---|---|---|
| 10000 on Nov2 | later than Oct25: untied; home cycle L (opened Oct25), open: `R6.open.alert` on L | **5000 / no / 15000** | **none** | **yes** (was: tied, 15000 / no / 5000) |
| 10000 on Nov3 | untied; `R6.open.alert` on L | 5000 / no / 15000 | none | result no; reason yes |
| 5000 on Nov15 | tied; `R6.open.alert` on K | 10000 / no / 10000 | the 5000 | no |
| 5000 on Nov16 | untied; `R6.open.alert` on L | 5000 / no / 15000 | none | no |

L stays 20000 / no / 0 in every run. The two ends are still equal, so property 3 still holds here.

**Two runs to add.** Nov2 and Nov3 no longer sit on either side of the 10000's end. Keep Nov2, because it is the date that tells the two readings apart, and add:

| Run (read Nov17, as the others) | Result | K | Ended |
|---|---|---|---|
| 10000 on Oct25 | on the end: tied; `R6.open.alert` on K | 15000 / no / 5000 | the 10000 |
| 10000 on Oct26 | untied; home L (opened Oct25), open: `R6.open.alert` on L | 5000 / no / 15000 | none |

### Every other S-79 row: no result changes

| Rows | Why |
|---|---|
| aa3-A | No statement, K unsettled (10000 of 15000). The day after the payment is Oct11, before Oct25, so L opens Oct25 under both readings. Both ends stay Oct25 |
| w1-paid, w1-sent, w1-cancel, w1-old | K owes 10000. With both payments it is settled, so L opens Nov2. After P50 ends, P100 still settles it: later of Oct11 and Oct25 = Oct25. P100's end stays Nov2, then Oct25. P50's end is Nov15 under any of these openings. Both orders stand, and still disagree |
| w2-return-first | K owes 15000 and holds 15000: settled, so L opens Nov2 and the Nov2 return ties. Stands |
| w2-statement-first | L opens on its statement date, Oct20. Stands |
| U, U2, V (v-far included), X, aa1-A, aa1-B, aa2-A, aa2-B | Every next cycle has a stored statement date, so its opening reads no payment. A cycle with no next uses mark + 35. The first cycle has no previous one, so it opens at `due - lead`. Every home cycle used is one of these |

### The three properties

- **Property 1:** stands. The statement date on every later cycle is still needed, because generated payments can settle a cycle.
- **Property 2:** the result stands, but one reason I gave is withdrawn. I said that without a statement date a recorded receipt can move the other payment's end. On a cycle the two receipts **do not settle**, which the property requires, that cannot happen: the next cycle stays at `due - lead`. So the stored statement date in part 2 is the design's choice of generated states, not a condition the money result needs. Keep it, because C18-10aa asks for it. The other conditions in `REVIEW.md` 2.2 stand.
- **Property 3:** stands. The opening is never before `due - lead` under either reading, so the ordinary end is never before the provisional end. A generator that also asserts the end **dates** must use the settled condition.

---

## S-77-C18 rows: no result changes

L has a stored statement date (Oct20) in every row, so L's opening reads no payment.

| Row | Check |
|---|---|
| same-email-hypothetical | Mark Oct10: ordinary end Oct24, correction end Oct25. K has no previous occurrence and opens Sep24. Stands |
| floor-open, floor-pair | K is unsettled, but L opens by its statement. h1: ordinary end Oct24, correction end Oct25. Nov02 is untied and Oct25 ties. Stands |
| floor-settled | K is settled, and L still opens by its statement. The same ends. Stands |

Carried-over S-77 rows: the next cycle has a statement date, or there is none, in every row of `S-77.md`. None changes.

---

## Text to correct

| Place | Replace with |
|---|---|
| `S-79.inputs.md` section 2, "Window opening" | "Otherwise it opens on the later of `due - lead` and, **when the previous cycle's counted payments settle it**, the day after the latest of them." |
| `S-77-C18.inputs.md`, "Ordinary end" | "else `next.due - lead`, or, **when K's counted payments settle it**, the day after the latest of them if that is later" |
| `S-79.md`, aa3-B | the ends and the four runs above, and the two added runs |
| `S-79.md`, property 3, the reason | "the ordinary opening is `due - lead`, or later when the previous cycle is settled, and never earlier" |
| `REVIEW.md` section 1 | aa3-B is no longer an agreed row; this file governs it |
| `REVIEW.md` 2.2 and 3.2, property 2 | the stored statement date is a generator setting from C18-10aa, not a condition of the money result |

`ACCEPTANCE.md` needs no change. C18-10w and C18-10aa (3) both hold under this ruling.
