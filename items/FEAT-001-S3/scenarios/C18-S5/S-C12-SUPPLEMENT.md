# S-C12-SUPPLEMENT: built expected values that change

Worked from the rules (`SLICE-5-6-RULES.md`; "r12" = rule 12) and each built scenario's own inputs and results. Cents,
2026. "Today" is what the built scenario's results file states.

## (i) Verified credits of one bill: changes `[]` becomes one `note_credit`

**Shared working.** r12: each verified refund or credit read for the bill is kept (`note_credit`) with its day, and,
where the email gives them, its amount (else that of the one payment it names) and number; `shared` only where two bills
could own it. By itself it changes nothing: no balance, payment, closure or question; effects and cards stay as they are.
None of these rows has a payment that came back and was not made good in a way the note would move money, and the
supplement says nothing else moves.

**Today:** changes `[]`. **New:** changes `[note_credit]`, one, with the values below; none is `shared`.

**Count.** I find **52** cases in the five documents that expect no change for a verified credit of one bill, not 47. I
cannot tell from the documents which five the built tests do not pin as `[]` (they may be grouped differently there; I
did not read them). S-69 words its credit cases as "no monetary change" and does not literally say `[]`. All 52 are
listed; the rule gives the same new value to every one.

The cycle is the one the built decision names. Where a row is Ignore with no owner named, it is the home cycle, and
which cycle's record holds such a note is **not stated by the rules**. O = `bill-A@2026-10-07`, N = `bill-A@2026-11-07`.

| # | Row | Day | Amount | Number | Cycle |
| --- | --- | --- | --- | --- | --- |
| 1 | S-39 A | 10-06 | 10000 | none | O |
| 2 | S-39 B | 10-06 | 2500 | none | O (Ignore) |
| 3 | S-39 D | 10-06 | 2500 | C-100 | O |
| 4 | S-39 E | 10-20 | 10000 | none | home (Ignore; N's window opened 10-17) |
| 5 | S-69 C1 | 10-09 | none (no credit amount, names no payment) | none | O |
| 6 | S-69 C2 | 10-09 | none | none | O |
| 7 | S-69 C3 | 10-09 | 10000 (the named payment's) | CONF100 | O |
| 8 | S-69 C4 | 10-09 | 10000 (the credit amount, not the paid 7000) | none | O |
| 9 | S-69 C5 | 10-09 | none | none | O |
| 10 | S-69 C6 | 10-09 | none | none | O |
| 11 | S-74 A | 10-27 | 10000 | none | O |
| 12 | S-74 B | 10-27 | 10000 | none | N |
| 13 | S-74 C | 10-27 | 10000 | C1 (names a payment on O: counts there alone) | O |
| 14 | S-74 D1 | 10-27 | 10000 | none | O |
| 15 | S-74 D2 | 10-27 | 10000 | none | O (Ignore, home) |
| 16 | S-74 E | 10-27 | 10000 | C-G | N |
| 17 | S-74 F | 10-27 | 10000 | C-G | O (Ignore, home) |
| 18 | S-74 G1 | 10-27 | 10000 | C-G | `bill-A@2026-09-07` |
| 19 | S-74 G2 | 10-27 | 10000 | C-G | O |
| 20 | S-74 H1 | 10-27 | 10000 | C-G | O |
| 21 | S-74 H2 | 10-27 | 10000 | C1 | O |
| 22 | S-74 I | 10-27 | 10000 | C-G | O |
| 23 | S-74 J (two bindings, one bill: one note) | 10-27 | 10000 | none | O (Ignore) |
| 24 | S-74 K (amount is a `due`, not a credit) | 10-27 | none | none | O (Ignore) |
| 25 | S-74 L | 11-06 | 10000 | none | O (Ignore, home as stated) |
| 26 | S-74 P5 | 10-27 | 10000 | none | O |
| 27 | S-78 I-refund | 10-27 | 10000 | C1 | O |
| 28 | S-78 I-secondary-before | 10-27 | 10000 | C1 | O |
| 29 | S-78 I-secondary-after | 10-27 | 10000 | C1 | O |
| 30 | S-78 I-local, unit 2 | 10-27 | 10000 | C-NEW | N |
| 31 | S-78 L-secondary | 10-27 | 10000 | C1 | O |
| 32 | S-78 L-entries | 10-27 | 10000 | C1 | O |
| 33 | S-78 L-competition | 10-27 | 10000 | C1 | O |
| 34 | S-78 L-existing-link | 10-27 | 10000 | C1 | O |
| 35 | S-78 L-overlay-amount | 10-27 | 10000 | C1 | O |
| 36 | S-78 L-overlay-failed | 10-27 | 10000 | C1 | O |
| 37 | S-78 L-manual-exclusion | 10-27 | 10000 | C1 | O |
| 38 | S-78 L-manual-email | 10-27 | 10000 | C1 | O |
| 39 | S-78 L-repeat-one-key | 10-27 | 10000 | C1 | O |
| 40 | S-78 L-repeat-many-keys | 10-27 | 10000 | C1 | O |
| 41 | S-78 L-missing-key | 10-27 | 10000 | C1 | O |
| 42 | S-78 L-ended-key | 10-27 | 10000 | C1 | O |
| 43 | S-78 L-spelling | 10-27 | 10000 | C1 | O |
| 44 | S-78 L-direct-user | 10-27 | 4000 | none | N |
| 45 | S-78 L-prefix, credit alone | 10-27 | 10000 | C1 | O |
| 46 | S-78 L-prefix, ordered call, the credit's unit | 10-27 | 10000 | C1 | O |
| 47 | S-78-T L-0 | 10-27 | 10000 | C1 | O |
| 48 | S-78-T L-separate, second call | 10-27 | 10000 | C1 | O |
| 49 | S-78-T L-one, second event | 10-27 | 10000 | C1 | O |
| 50 | S-78-T P-0 | 10-27 | 10000 | C1 | O |
| 51 | S-78-T P-one, the credit | 10-27 | 10000 | C1 | O |
| 52 | S-78-T P-separate, the credit's call | 10-27 | 10000 | C1 | O |

Not on the list: S-39 C (unverified: nothing is kept), S-74 P8 and S-78 I-receipt (not credits). Codec and replay rows
(S-78 J-codec) reproduce whatever their source row now holds.

## (ii) S-76 P-after, both arrival orders

Facts: October (K) is billed at 15000 on BillTap; `h100` 10000 marked settling, paid 10-21; November's statement of
10-20 shows $0.00 past due (K's $0.00); `h100` comes back 10-25.

Working: `h100` is dated the day after the $0.00, so it may be in it (r4). No payment is dated by the $0.00, so every
reading leaves something owed and the $0.00 stands by itself; counting `h100` is only possible, and counts while K rests
on the $0.00 (r5). In it: back, 10000 owed. Not in it: 0.

| Value on K | Today | New |
| --- | --- | --- |
| owed | 0, settled | `atLeastCents` 0, `remainingCents` 10000, not settled |
| counted | 0 | 0 |
| balance kept | 0 as of 10-20 | 0 as of 10-20, in both orders |
| closure | return first: may close K `settled_per_statement` and end a hold | none, in both orders |
| question | none | one `balance_check` (0 / 10000) |

Decisions that follow (from "The question"): statement first, the return is `R6.failed.reopen` with `payment_failed`
high (today K stays covered, a Correct). Return first, the return reopens K as today and the statement then raises the
card with `payment_needs_review` medium.

## (iii) S-76 strict earlier due, two rows (`due-on`: K due 10-20; `due-after`: K due 10-21)

Here the 10-20 statement is K's own: 8000 due. 10000 was paid 10-10, ten days before it. BillTap has 15000, and
15000-10000 is not 8000, so it is not "what is left"; the payment may be in the 8000 or not, both real (r1). In it: 8000
owed. Not in it: it paid the 8000: 0.

| Row | Today | New |
| --- | --- | --- |
| due-on | 0, settled (built own-cycle arithmetic; the results file pins only that no earlier-cycle evidence is written) | **0..8000**, not settled; `balance_check`; `payment_needs_review` medium |
| due-after | the same | **0..8000**, the same |

## (iv) S-75 G (G1)

The 11-05 statement (2500) is older than the kept 8500 of 11-06.

| Value | Today | New |
| --- | --- | --- |
| amount, balance, date, card, effect | 8500 as of 11-06; owed 18500 | unchanged |
| changes | none for the older figure | one `note_stated`: K, 2500, 11-05 (the statement prints its date, so not `sent`) |

Check of the unchanged 18500: with 2500 read first, the 8500 is not accounted for, `g100` (over five days before) is in
it, and it came back after 11-06: 8500+10000. G2 (no amount) gains no `note_stated`.

## (v) S-28, the ignored notice

| Row | Today | New |
| --- | --- | --- |
| S-28 A, `0:past_due` (`R6.not_contradicted`) | changes `[]` | one `note_owed`: `bill-A@2026-10-15`, 10000, 10-19. Outcome, rule, effects, cards and the 0 owed are unchanged (the 10-20 payment comes off the notice) |

By the words of "The figures are kept" (each dated past-due amount a verified notice showed), case B's notice of 10-21
would be kept too, beside its built balance assertion. The supplement names only the ignored one.

## (vi) S-78-T K-missing, its two rows (both host orders)

KN is billed at 10000. `aK` 10000 of 10-30 came back 11-03. The user's entry `p-near` (10000, 10-30) is just like it,
dated before the return and not marked another, so it may be `aK` entered again (r10): then 10000 is owed; if it is a
second payment, 0.

| Value on KN | Today | New |
| --- | --- | --- |
| owed | 0, settled, counted 10000 | `atLeastCents` 0, `remainingCents` 10000, not settled; counted still 10000 |
| rule, outcome | `R6.failed.correct`, Correct | `R6.failed.reopen`, Reopen |
| effect | `payment_corrected` medium | `payment_failed` high |
| card | none | `balance_check` (0 / 10000); reason `balance_unconfirmed` |
| attempt, allocation, overlay changes | `aK` failed 11-03, `al-K` reversed, failed overlay on `p-missing` | unchanged |
| KO | 10000 counted, 0 owed | unchanged |

The same holds for K-missing-Q verified (extra row KX stays 0 owed); if "its two rows" means K-missing and that control,
both take these values. K-missing-Q unsigned (Review) changes no money and is unchanged.

**A point to check.** By the words of r10, `p-near` in **K-competitor** (also 10000 on KN, 10-30) is just like `aK` too.
The supplement does not name it, and I read the stored link to `p-old` as having settled which entry `aK` is. The rules
do not say so.

## (vii) S-81 C18-10z3 (7) and S-82 C18-10z4 (16) `16-40` answered

Common working (r13): November's statement is a later word on another month. By its day October had been paid beyond
10000. A payment that comes back after that day leaves: lower figure, the extra still October's; higher, the extra gone.

**S-81 rows 07-email and 07-entry** (November's statement 10-20; `e0`/`h0` 10000 of 09-20, receipt 10000 of 10-10: paid
20000 by 10-20, 10000 beyond). The new value arises wherever both transfers end up stored and the return, dated after
10-20, ends one of them. Lower 0 (the other covers), higher 10000.

| d, reading | Today, October owes | New |
| --- | --- | --- |
| 10-25 OE (OE01, OE10) | 0 | **0..10000** |
| 10-25 XF | 0 | **0..10000** |
| 10-25 RF, unanswered at the return | 10000; after Record 0 | 10000 (one transfer); after Record **0..10000** |
| 10-24 XF | 0 | **0..10000** |
| 10-24 RF, unanswered at the return | 10000; after Record 0 | 10000; after Record **0..10000** |

Unchanged: 10-24 OE (the receipt is kept as evidence; one transfer; 10000); RF answered first at 10-24 and 10-25
(`several`: no payment comes back, 0); every 10-26 reading (the return ties to nothing on October, 0). Both stored
forms give the same. Where the figure becomes 0..10000 a `balance_check` comes with the change that completes the pair
(the auto receipt, or the Record; a Record made in BillTap raises no event). Receipt rules, the return's rule and the
ended payment stay.

**S-82 `16-40` answered** (November's statement 10-12; `R1` 10000 of 10-10 and the recorded `R2` 4000 of 10-12: paid
14000, 4000 beyond). `R1`'s payment comes back 10-25: kept extra: 10000-4000 = 6000; gone: 10000.

| Sequence | Today | New |
| --- | --- | --- |
| AB (both index orders); A1,A2,B | 6000 | **6000..10000** |
| A2,A1,B | 6000 | **6000..10000** |
| A1,B,A2 | 6000 | **6000..10000** (arises at the Record) |
| A2,B,A1; BA; B,A1,A2; B,A2,A1 | 6000 | unchanged: `R1`'s money was never counted, so none came back |

The lower figure is above 0, so events stay those of today; one `balance_check` (6000 / 10000) is added.

**Not worked here.** November's stored 8000 is below BillTap's 10000, so r14 (money recorded on October may have paid
November) can bear on November's own figure after these returns, and in (ii) likewise. The supplement names October's
values only; I did not work November's.
