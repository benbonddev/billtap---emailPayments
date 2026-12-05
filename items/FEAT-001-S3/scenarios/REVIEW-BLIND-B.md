# REVIEW-BLIND-B: blind hand-working of S-40 to S-68 (FEAT-001-S3)

Scenario-reviewer, first (blind) dispatch. Branch `item/FEAT-001-S3`, commit d5667a3.

**Read:** `S-40.inputs.md` to `S-68.inputs.md`; FIXTURES-B.md up to its "Open points" heading (literals, notation, standing
assumptions only); REQUEST.md; 08_HANDOFF.md sections Conventions, C2, C4, C4a (with `combineCycle`, its settle table,
Displacement, Linking, linked pair), C5, C7, and S3 under Slices; every file in `context/specs/BillTap-Email-Payment-Detection/`;
`decisions/IN-FORCE.md`; `context/CONTRACTS.md`.
**Not read:** any `S-nn.md`, INDEX-A/INDEX-B, FIXTURES-A, the Open points of FIXTURES-B, any REVIEW file, `build/`, `src/`,
`scripts/`, other items, BillTap code, and the FEAT-001 design notes the inputs cite as "notes section N" (outside this
dispatch). Where an input names a notes item as governing, I worked from the handoff and specs only and say so.

Every figure below is worked by hand from the inputs and the passages; none comes from code or from another reviewer.

## Conventions of this file

- Money in whole cents. Results are written `owed / rem / settled / counted / flagged / notYet / totals / basis`, as FIXTURES-B's
  notation defines. `counted` names each counted payment with its counted amount. Failed, cancelled, withdrawn, linked and
  `needsPlacing` rows are listed under "not counted" when they matter.
- **P** is a BillTap payment with intent `settled` (the handoff's name in the settle table).
- Passage tags:
  - **[07 s1]..[07 s8]** = 07 "The combined view", steps 1 to 8; **[07 ¶]** = its paragraph "Two accepted $50 payments and a statement
    dated Nov 1 ..."; **[ex N]** = 07 "Acceptance" exercise N.
  - **[03 Rel]** = 03 "How emails relate"; **[03 Match]** = 03 "Matching rules"; **[03 Bal]** = 03 "Watch period and corrections",
    bullet "Balance as of the statement"; **[03 Stmts]** = the bullet "Statements" there; **[03 Fail]** = the bullet "A failure tied
    to a payment"; **[03 Out]** = 03 "Outcomes" (rules 1-9 and the outcome table); **[03 Hold]** = 03 "The reminder-hold rule";
    **[03 Own]** = 03 "Who owns a claim".
  - **[04 Del]** = 04 "Mail connection", bullet "Delete email data".
  - **[C4a cc]** = handoff C4a "`combineCycle`" paragraph; **[T1]..[T6]** = the rows of its settle table in order;
    **[T-close]** = the paragraph after the table; **[D30]** = C4a "A linked pair is one transfer"; **[D27]** = C4a "Linking";
    **[Disp]** = C4a "Displacement"; **[C7 ...]** = handoff C7.
- The two branches of `combineCycle`, as the passages give them:
  - **Branch E** (an expected amount, a statement balance, or a closed state): 07's arithmetic over counted amounts stands
    [C4a cc]. owed = the expected amount [07 s4] (a settled amount replaces an expected one [03 Match]); rem = owed less counted
    payments [07 s5, second sentence], or, with a balance assertion {B, S}: rem = B + Σ(payments effective on or before S that
    failed after S) − Σ(counted payments effective after S) [07 s5]; closed: $0 and settled [07 s3]; floored at 0 [07 s6].
  - **Branch N** (none of those): rem = max(0, BillTap's side − counted email payments BillTap does not hold) [C4a cc], where
    BillTap's side = (reconciled) min(owedCents, remainingCents + amounts of BillTap payments that no longer count or were
    reduced), else 0 if some P still settles by [T1]..[T6] and [T-close], else owedCents − BillTap payments that count, at
    overlaid amounts [C4a cc]. owed = BillTap's owedCents [07 s4; C5 drops `adjustmentCents`].
  - Both: a user payment with no overlay and an accepted email payment passing the same-payment test count once [07 s1; D30];
    a linked email payment counts for nothing and the user's entry counts once [C7]; never a pair DD-34 excludes [D30; C7].
    settled iff rem = 0 and nothing flagged [07 s6]. notYet = rem − a verified scheduled amount this cycle alone owns [07 s7].
    totals = sum of counted payments; a closed cycle with no payment or with details removed adds nothing [07 s8].
- Reading recorded once: [C4a cc]'s parenthesis "(unlinked, never excluded by DD-34, ...)" lists "unlinked" as the mark of an
  email payment BillTap does not hold; read literally it would double-count an unlinked same-payment pair, which [D30] ("count
  the pair once whether or not the link is recorded yet") and [07 s1] forbid. I read "unlinked" as "neither linked nor paired".

**NS-1 (global), not settled by the passages:** the literal values of `basis` in `combineCycle`'s result. C4a lists the field and
defines no values; 07's view has `expected.basis` (statement, minimum_due, whole_bill, assumed_from_range) only. Alternatives:
`basis` = the expected amount's basis (absent otherwise), or a branch tag (expected / balance / closed / BillTap). Below,
`basis` is written descriptively.

## Standing assumptions checked against the passages

SA-2, SA-3, SA-4, SA-6, SA-7 agree with the passages as summarized above, with three exceptions: SA-3's "a payment dated
exactly S is in the balance" is NS-2; SA-5's "inclusive" and "greedily by date then ID" are NS-9 and NS-10; SA-8's sum over
several scheduled attempts and its floor are NS-5 and NS-4. SA-1 is used only where an input says "default intent" and states
`settled` anyway. SA-9 matches [D30] for a recorded link; for an unrecorded one see NS-26.

---

## S-40: 07's worked example and CYC-41's five steps

Host O1: owed 10000, not reconciled, no BillTap payments. No expected amount or closure at any step.

**Step 1** (att-1 5000 eff 10-05, att-2 5000 eff 10-10; no assertion): Branch N.
- BillTap's side: not reconciled; no P → 10000 − 0 = 10000.
- Email payments BillTap does not hold: 5000 + 5000 = 10000 (no BillTap payment to pair with).
- rem = max(0, 10000 − 10000) = 0.
- **10000 / 0 / true / [att-1 5000, att-2 5000] / [] / 0 / 10000 / BillTap side.**

**Step 2** (+ assertion {2000, 11-01}): Branch E by the balance [C4a cc; 07 s5].
- rem = 2000 + 0 (nothing failed) − 0 (no counted payment effective after 11-01) = 2000.
- owed stays 10000: the assertion is step 5's, not step 4's [07 s4].
- att-1 and att-2 stay counted (accepted, [07 s2]) and in totals, but are not subtracted again [07 s5; 03 Bal; MN-62].
- **10000 / 2000 / false / [att-1 5000, att-2 5000] / [] / 2000 / 10000 / balance as of 11-01.**

**Step 3** (+ att-3 1000 eff 11-03): 11-03 > 11-01, so subtracted: rem = 2000 − 1000 = 1000.
- **10000 / 1000 / false / [att-1 5000, att-2 5000, att-3 1000] / [] / 1000 / 11000 / balance.**

**Step 4** (same statement again, same assertion): nothing changes [03 Bal "processing the same statement again changes
nothing"]. **10000 / 1000 / false / same three / [] / 1000 / 11000 / balance.**

**Step 5** (+ att-4 1000 eff 11-05): rem = 2000 − 1000 − 1000 = 0.
- **10000 / 0 / true / [att-1 5000, att-2 5000, att-3 1000, att-4 1000] / [] / 0 / 12000 / balance.**

Owed-after-each-step (rem): 0, 2000, 1000, 1000, 0. This agrees with CYC-41 ($0.00, $20.00, $10.00, $10.00, $0.00), [07 ¶]
($20, $10, still $10) and [ex 29] ($10, $10, $0).

## S-41: one $50 payment returned (CYC-41 variants, [07 ¶], [ex 29])

Same host. att-1 = 5000 eff 10-05. Assertion {2000, 11-01}. Formula [07 s5]: rem = 2000 + (5000 if att-1 is failed with
endedOn > 11-01) − Σ(counted eff > 11-01).

| Case | att-1 | Add-back | Base X (att-3 only after S) | Base Y (att-3, att-4 after S) |
| --- | --- | --- | --- | --- |
| C1 | failed, ended 10-28 | 0: 10-28 is not after 11-01 ("already in the balance") | 2000 + 0 − 1000 = **1000** | 2000 + 0 − 2000 = **0** |
| C2 | failed, ended 11-04 | 5000: 11-04 > 11-01 | 2000 + 5000 − 1000 = **6000** | 2000 + 5000 − 2000 = **5000** |
| C3 | failed, ended 11-01 | 0: "one dated on or before it is already in the balance" [03 Bal] | **1000** | **0** |
| C4 | stays accepted (Reconcile writes nothing) | 0 | **1000** | **0** |

Full results:
- C1, C3: X **10000 / 1000 / false / [att-2 5000, att-3 1000] / [] / 1000 / 6000 / balance**; Y **10000 / 0 / true / [att-2 5000,
  att-3 1000, att-4 1000] / [] / 0 / 7000 / balance**. att-1 is in history as failed (ended 10-28 or 11-01), not counted.
- C2: X **10000 / 6000 / false / [att-2, att-3] / [] / 6000 / 6000 / balance**; Y **10000 / 5000 / false / [att-2, att-3, att-4]
  / [] / 5000 / 7000 / balance**. att-1 failed, ended 11-04.
- C4: X **10000 / 1000 / false / [att-1, att-2, att-3] / [] / 1000 / 11000**; Y **10000 / 0 / true / [att-1..att-4] / [] / 0 /
  12000**. The return itself is decided Reconcile: "sent later, its date can't be told, and it goes to Reconcile" [03 Bal];
  CYC-41 "one with no readable date goes to Reconcile"; "nothing changes until answered" [03 Out, Reconcile row].

Governing: [07 s5] (add back a payment effective on or before S "and failed after it"), [03 Bal], [07 ¶], [ex 29], CYC-41.
Note on the two bases: [07 ¶] continues from the $10 state ("If one $50 payment is then returned Nov 4, $60 is due"), which is
base X (6000). [ex 29] says "Then, separately" and "one dated Nov 4 adds $50", and CYC-41 "adds $50.00"; both hold on either
base (X: 1000 → 6000; Y: 0 → 5000). The passages agree once the base is fixed; the inputs supply both.

## S-42: MN-62 alone

Host: owed 10000, no BillTap payments. att-1 5000 eff 10-05, att-2 5000 eff 10-10 in every case.

- **A** {2000, 11-01}: rem = 2000 + 0 − 0 = 2000. **10000 / 2000 / false / [att-1, att-2] / [] / 2000 / 10000 / balance.**
- **B** + att-3 1000 eff 11-01 (= S).
  **NS-2, not settled by the passages:** whether a payment effective on the statement date is in the balance.
  - (a) In the balance, not subtracted: [07 s5] subtracts only payments effective "after" S, and its add-back clause treats
    payments "on or before" S as reflected. rem = 2000. **10000 / 2000 / false / [att-1, att-2, att-3] / [] / 2000 / 11000.**
  - (b) Subtracted: [03 Stmts] says a past-due amount "counts only against payments that took effect before the statement's
    date", so an on-date payment is not reflected. [03 Bal] covers only "earlier" and "after" payments. rem = 1000.
    **10000 / 1000 / false / same / [] / 1000 / 11000.**
- **C** + att-3 1000 eff 11-02: after S, subtracted: rem = 1000. **10000 / 1000 / false / [att-1, att-2, att-3] / [] / 1000 / 11000.**
- **D** A processed again: unchanged, rem 2000 [03 Bal]. **As A.**
- **E** newer statement {1500, 11-10} replaces it [03 Bal "A newer statement replaces the assertion"]; att-3 eff 11-03 ≤ 11-10
  is in the new balance: rem = 1500 + 0 − 0 = 1500. **10000 / 1500 / false / [att-1, att-2, att-3] / [] / 1500 / 11000 / balance
  as of 11-10.**
- **F** + att-4 1000 eff 11-11 > 11-10: rem = 1500 − 1000 = 500. **10000 / 500 / false / [att-1..att-4] / [] / 500 / 12000.**

## S-43: exercise 33, $70 before and after Disconnect

Records: att-1 5000 eff 10-05, failed, ended 11-04, reversed; att-2 5000 eff 10-10 accepted; assertion {2000, 11-01}.
- Add-back: att-1 effective 10-05 ≤ 11-01 and failed 11-04 > 11-01 → +5000 [07 s5; 03 Bal].
- Subtract: no counted payment effective after 11-01 → 0.
- rem = 2000 + 5000 − 0 = 7000.
- **Before: 10000 / 7000 / false / [att-2 5000] / [] / 7000 / 5000 / balance as of 11-01.**
- **After Disconnect:** only `evidenceIds` and `decisionId` change, and neither enters the arithmetic. The failed payment keeps
  `endedOn` 11-04 ("The failed payment keeps the return's date, so this still holds after Disconnect" [03 Bal]).
  **Same result: 10000 / 7000 / false / [att-2 5000] / [] / 7000 / 5000.**
- History: att-1 shows as failed, ended 11-04, not counted. "with no link" in [ex 33] / SYNC-35 is the EmailLink: after
  Disconnect `link` is null (07: links "given only for verified mail while connected"; 04 Disconnect "with no link"). The link
  is a view field outside `combineCycle`'s result.
- Governing: [ex 33], SYNC-35, [03 Bal], [07 s5].

## S-44: exercise 34, before Delete email data

Host: owed 10000, not reconciled; pay-1 5000 10-05 partial; pay-2 5000 10-10 settled (P). att-1 is linked to pay-2, failed
(ended 11-04), its allocation reversed and merged. Overlay ov-1 on pay-2: failed, 11-04.
- [07 s1]: pay-2 is marked failed on 11-04 by its failed overlay and counts nothing. att-1 is failed and linked, so it counts
  nothing [07 s2; C7].
- No expected amount, assertion or closure → Branch N.
- P = pay-2: [T4] "P failed or was returned (an overlay, or its linked pair)" → no, P counts for nothing. pay-1 is partial.
  So no P settles.
- BillTap's side = 10000 − pay-1 5000 = 5000. Email payments BillTap does not hold: none (att-1 failed).
- rem = 5000.
- **10000 / 5000 / false / [pay-1 5000] / [] / 5000 / 5000 / BillTap side.**
- Not counted: pay-2 (failed 11-04); att-1 (failed 11-04, linkedTo pay-2).
- Governing: [ex 34] ("a verified return reopens it for one": $50 due), [D30], [T4], SYNC-36.

## S-45: exercise 34 after Delete email data, and its variant

Host as S-44: pay-1 5000 10-05 partial; pay-2 5000 10-10 settled. The email side keeps only `openRedacted`.

- **A** toCheck [pay-2]. pay-2 is flagged and counts for nothing [07 s1, s2].
  - Branch N: no P settles. pay-2 is flagged and counts for nothing; see the handoff note below.
  - BillTap's side = 10000 − pay-1 5000 = 5000. rem = 5000.
  - [04 Del] gives the figure directly: "counts for nothing, so the cycle owes BillTap's estimate less the user's other
    payments" = 10000 − 5000.
  - **10000 / 5000 / false / [pay-1 5000] / [pay-2] / 5000 / 5000 / BillTap side.** Reads "Reopened · details removed".
- **B** toCheck [pay-1, pay-2]: rem = 10000 − 0 = 10000.
  **10000 / 10000 / false / [] / [pay-1, pay-2] / 10000 / 0.** [ex 34] variant: "$100 is due until answered".
- **C** "I did pay" clears pay-2's flag, so nothing is flagged. P = pay-2 is unchanged → [T1] yes → BillTap's side = 0. The
  arithmetic 10000 − 10000 = 0 agrees. **10000 / 0 / true / [pay-1 5000, pay-2 5000] / [] / 0 / 10000.** [ex 34]: "the cycle closes".
- **D** "It didn't go through" on pay-2 (failed overlay). P failed → [T4] no. rem = 10000 − 5000 = 5000.
  **10000 / 5000 / false / [pay-1 5000] / [] / 5000 / 5000.** pay-2 is failed, not counted. [ex 34]: "keeps $50 due".
  **NS-3, not settled by the passages:** how the user's "It didn't go through" is stored after Delete email data, and with which
  date. [04 Del] says only "marks that payment failed as the user's decision". Alternatives: a failed overlay dated on the
  answer's day, or one dated with the original return date; the latter is an email date, which [ex 34] says the store no longer
  keeps. A third alternative is a non-overlay record. No figure here depends on it, because there is no assertion.
- **Handoff gap (recorded, the figure is settled by the spec):** the settle table [T1]..[T6] has no row for a P in
  `paymentsToCheck`. Read alone, [T1] "nothing below: yes" would keep a flagged P settling and give rem 0 in A. [07 s2] ("flagged
  payments ... count for nothing") and [04 Del] settle $50. See NS-8 for the case the spec does not reach.

## S-46: exercise 37, "Update" on $100 → $90

Host: owed 10000, rem 0, not reconciled; pay-1 10000 10-10 settled (P). att-1 9000 is linked to pay-1 (merged). Overlay ov-1:
amount 9000, date 10-10, confirmed.
- [07 s1]: pay-1 takes the overlay's 9000. att-1 is linked and counts nothing [C7].
- Branch N. P: [T3] "an overlay changes P's amount ('Update', 07 exercise 37)" → no.
- BillTap's side = 10000 − 9000 = 1000. Email payments BillTap does not hold: none. rem = 1000.
- **10000 / 1000 / false / [pay-1 at 9000] / [] / 1000 / 9000 / BillTap side.**
- [ex 37]: "every surface shows one $90 payment and $10 due" ✓; the host row stays 10000 [C5 / 07 "never writes"].
- **K1** (overlay 10000, att-1 10000 linked): [T2] the overlay confirms P at the same amount, and the link merges into P → yes.
  BillTap's side 0 → rem 0. **10000 / 0 / true / [pay-1 10000] / [] / 0 / 10000.**
- **K2** (no att-1, no overlay): [T1] → P settles → rem 0. **10000 / 0 / true / [pay-1 10000] / [] / 0 / 10000.** A
  "Receipt differs" card would be open [D27; 03 Rel]; it is not part of the figures.

## S-47: a settled-short BillTap payment alone

pay-1 6000 10-10 settled; no email state. Branch N; [T1] → P settles → BillTap's side 0 → rem 0.
**10000 / 0 / true / [pay-1 6000] / [] / 0 / 6000 / BillTap side.** Governing: [C4a cc] (BillTap's settle-by-date law when no
expected amount), the C4a required test "a settled-short BillTap payment alone ($0)".

## S-48: a partial BillTap payment; not yet scheduled

Host: owed 10000, not reconciled; pay-1 4000 10-08 partial; host rem 6000. BillTap's side (Branch N, no P) = 10000 − 4000 = 6000.
Scheduled attempts never count as paid: 03 "The $10 counts toward the balance only when a receipt or the user confirms it";
[07 s2] counts accepted payments only.

- **A**: rem 6000. **10000 / 6000 / false / [pay-1 4000] / [] / 6000 / 4000 / BillTap side.**
- **B** (att-1 scheduled, verified, 6000, alone on O1): rem 6000; notYet = 6000 − 6000 = 0.
  **10000 / 6000 / false / [pay-1 4000] / [] / 0 / 4000.**
- **C** (scheduled 7000): rem 6000; notYet = 6000 − 7000.
  **NS-4, not settled by the passages:** whether "not yet scheduled" is floored. [07 s6]'s floor names "what's still owed"
  only, and [07 s7] gives no floor. Alternatives: notYet **0** (floored) or **−1000** (literal).
  Result: **10000 / 6000 / false / [pay-1 4000] / [] / 0 or −1000 / 4000.**
- **D** (scheduled 2500 eff 10-20 and 1000 eff 10-25, both alone on O1, read as verified): rem 6000.
  **NS-5, not settled by the passages:** how several verified scheduled attempts on one cycle combine. [07 s7] says "a verified
  scheduled amount" (singular), and 07's `EmailCycleView.scheduled` holds one `{amountCents, on}`. Alternatives:
  - summed, 3500 → notYet **2500**;
  - the earliest only, 2500 → notYet **3500**;
  - the latest only, 1000 → notYet **5000**.
  Result: **10000 / 6000 / false / [pay-1 4000] / [] / 2500, 3500 or 5000 / 4000.**

## S-49: a reconciled remaining

Host reconciled; owed 10000. pay-1 5000 10-05 partial; pay-2 2000 10-12 settled. Branch N, reconciled leg: BillTap's side =
min(10000, remainingCents + add-backs) [C4a cc]. The settle table is not consulted ("when reconciled ...; otherwise ...").

- **A** (host rem 3000): side = min(10000, 3000) = 3000. rem 3000.
  **10000 / 3000 / false / [pay-1 5000, pay-2 2000] / [] / 3000 / 7000.**
- **B** (+ att-1 1000, unlinked; no 1000 BillTap payment, so no pair): rem = 3000 − 1000 = 2000.
  **10000 / 2000 / false / [pay-1, pay-2, att-1 1000] / [] / 2000 / 8000.**
- **C** (pay-2 failed overlay): pay-2 no longer counts → add 2000. side = min(10000, 5000) = 5000.
  **10000 / 5000 / false / [pay-1 5000] / [] / 5000 / 5000.**
- **D** (pay-1 overlay amount 3000, reduced from 5000):
  **NS-6, not settled by the passages:** for a reduced payment, the add-back in "remainingCents plus the amounts of BillTap
  payments that no longer count or were reduced" can be read two ways:
  - the reduction, 2000: side = min(10000, 5000) = **5000**;
  - the payment's amount, 5000: side = min(10000, 8000) = **8000**.
  Result: **10000 / 5000 or 8000 / false / [pay-1 at 3000, pay-2 2000] / [] / same as rem / 5000.**
- **E** (C and D together): side = min(10000, 3000 + 2000 + 2000) = **7000**, or min(10000, 3000 + 2000 + 5000) = **10000**
  (NS-6). **10000 / 7000 or 10000 / false / [pay-1 at 3000] / [] / same / 3000.**
- **F** (host rem 9000, pay-1 failed): side = min(10000, 9000 + 5000) = 10000, so the cap governs.
  **10000 / 10000 / false / [pay-2 2000] / [] / 10000 / 2000.**

## S-50: a failed settling payment

Host: owed 10000, not reconciled.
- **A** (pay-1 10000 settled, failed overlay 10-20): [T4] → P counts for nothing. side = 10000 − 0 = 10000. rem 10000.
  **10000 / 10000 / false / [] / [] / 10000 / 0.** pay-1 is failed on 10-20.
- **B** (pay-1 6000 settled, failed; att-1 4000 eff 10-12 accepted; amounts differ, so no pair): side 10000; rem = 10000 − 4000
  = 6000. **10000 / 6000 / false / [att-1 4000] / [] / 6000 / 4000.**
- **C** (pay-1 10000 settled, toCheck [pay-1]): flagged, counts nothing [07 s2]. [04 Del] gives "BillTap's estimate less the
  user's other payments" = 10000. **10000 / 10000 / false / [] / [pay-1] / 10000 / 0.** The handoff gap is as in S-45; the
  figure is settled by [04 Del].

## S-51: an expected amount outranks BillTap's settle

Host: owed 10000, rem 0; pay-1 6000 10-10 settled. Branch E in A to D: "verified evidence of what was owed outranks BillTap's
settle-by-date default" [C4a cc].
- **A** expected 10000 (statement): rem = 10000 − 6000 = 4000.
  **10000 / 4000 / false / [pay-1 6000] / [] / 4000 / 6000 / expected (statement).**
- **B** expected 6000: rem 0. **6000 / 0 / true / [pay-1 6000] / [] / 0 / 6000 / expected (statement).**
- **C** settledAmount 9000 (user, replaced 10000) and expected 10000: "A settled amount replaces all of these" [03 Match]. owed
  9000; rem = 9000 − 6000 = 3000. **9000 / 3000 / false / [pay-1 6000] / [] / 3000 / 6000 / expected (whole_bill, from the settled
  amount).**
- **D** expected 5000 (minimum_due): rem = max(0, 5000 − 6000) = 0. **5000 / 0 / true / [pay-1 6000] / [] / 0 / 6000 /
  expected (minimum_due).**
- **E** closed nothing_due, no payments: "A closed state owes $0 with no payment and is settled" [07 s3]; totals add nothing
  [07 s8]. rem 0, settled true, counted [], notYet 0, totals 0.
  **NS-7, not settled by the passages:** `owedCents` of a closed cycle. [07 s3] "owes $0" can mean the obligation (owed **0**)
  or only what is still owed (owed stays BillTap's **10000**, rem 0). The same point applies in S-66 cases 3, 4 and 11.
  Result: **0 or 10000 / 0 / true / [] / [] / 0 / 0 / closed (nothing_due).**

## S-52: settle table rows 1 and 2

pay-1 6000 10-10 settled (P); host rem 0; Branch N.
- **R1a**: [T1] yes → side 0 → rem 0. **10000 / 0 / true / [pay-1 6000] / [] / 0 / 6000.**
- **R1b** (+ att-1 1000 eff 10-20, accepted, unchanged; amounts differ, so no pair): [T1] still applies, because att-1 has not
  changed. side 0; rem = max(0, 0 − 1000) = 0. **10000 / 0 / true / [pay-1 6000, att-1 1000] / [] / 0 / 7000.**
- **R2a** (overlay confirms at 6000): [T2] yes. **10000 / 0 / true / [pay-1 6000] / [] / 0 / 6000.**
- **R2b** (att-1 6000 linked into pay-1, overlay confirmed, no amount): [T2] yes; att-1 counts nothing [C7].
  **10000 / 0 / true / [pay-1 6000] / [] / 0 / 6000.** att-1 is a linked row, not counted.

## S-53: settle table row 4 (P failed)

pay-1 4000 10-10 settled (P); att-1 6000 eff 10-05 accepted (amounts differ, so no pair).
- **Control**: [T1] yes → side 0; rem = max(0, 0 − 6000) = 0. **10000 / 0 / true / [att-1 6000, pay-1 4000] / [] / 0 / 10000.**
- **A** (failed overlay 10-20): [T4] no, P counts for nothing. side = 10000 − 0 = 10000. rem = 10000 − 6000 = 4000.
  **10000 / 4000 / false / [att-1 6000] / [] / 4000 / 6000.** pay-1 is failed 10-20.
- **B** (linked pair att-2 failed, ended 10-20, plus failed overlay): [T4] no. att-2 is failed and linked, so it counts nothing.
  **10000 / 4000 / false / [att-1 6000] / [] / 4000 / 6000.**
- **C** (linked att-2 failed, no overlay yet): [T4] names "or its linked pair, DD-30" → P counts for nothing.
  **10000 / 4000 / false / [att-1 6000] / [] / 4000 / 6000.**
- **D** (toCheck [pay-1], with att-1 present):
  **NS-8, not settled by the passages:** whether a flagged P still settles. The handoff table has no flagged row, and [04 Del]'s
  sentence covers only the post-Delete state, where no email payment exists.
  - (a) The flagged P does not settle, the reading [07 s2] and [04 Del]'s principle give: side = 10000 − 0 = 10000;
    rem = 10000 − 6000 = **4000**.
  - (b) The table read alone, [T1]: P settles, side 0, rem **0**; still not settled, because a payment is flagged.
  Result: **10000 / 4000 or 0 / false / [att-1 6000] / [pay-1] / 4000 or 0 / 6000.**

## S-54: row 5, an earlier payment failed or withdrawn ($60 then $40 then the $60 returned or undone)

pay-1 4000 10-10 settled (P), host rem 0. att-1 6000 eff 10-05 (D: 10-10); amounts differ, so never a pair.
- **Control**: [T1] yes; side 0; rem = max(0, 0 − 6000) = 0. **10000 / 0 / true / [att-1 6000, pay-1 4000] / [] / 0 / 10000.**
- **A** (att-1 failed, ended 10-20): a payment dated on or before P now counts for nothing → [T5] no. side = 10000 − 4000 = 6000.
  No email payment counts. rem 6000. **10000 / 6000 / false / [pay-1 4000] / [] / 6000 / 4000.**
- **B** (withdrawn by Undo; in `withdrawnPayments`): [T5] "withdrawn by Undo or remove (`withdrawnPayments`)" → no. rem 6000.
  **Same as A.** att-1 is left out of `emailPayments` [C2 PaymentAttempt.withdrawnBy].
- **B2** (withdrawn by remove): **same as A.**
- **D** (att-1 eff 10-10, the same date as P, failed): "dated on or before P" includes the same date → [T5] no. rem 6000.
  **Same as A.**
- The C4a required test "(both leave $60 due)" ✓.

## S-55: row 5, the remaining kinds

pay-1 4000 10-10 settled (P).
- **A** (att-1 6000 eff 10-05 cancelled, ended 10-20): [T5] "cancelled" → no. side = 10000 − 4000 = 6000; rem 6000.
  **10000 / 6000 / false / [pay-1 4000] / [] / 6000 / 4000.**
- **B** (att-1 suspended on a displaced key; O1 carries it in `needsPlacing`): [T5] "displaced to another cycle (`needsPlacing`)"
  → no. att-1 counts on no cycle [Disp]. rem 6000. **10000 / 6000 / false / [pay-1 4000] / [] / 6000 / 4000.** needsPlacing
  [{att-1, 6000, 10-05, reported}] adds nothing.
- **C** (pay-0 6000 10-05 partial, reduced by an overlay to 4000): [T5] "reduced by an Update" → no. side = 10000 − (4000 + 4000)
  = 2000; rem 2000. **10000 / 2000 / false / [pay-0 at 4000, pay-1 4000] / [] / 2000 / 8000.**
- **C2** (pay-0 raised to 7000): [T5] names "counts for nothing or less" and does not apply; no other row names a raise of an
  earlier payment. The two readings give one figure:
  - P still settles ([T1] as the residual row; [C4a cc] "a settle declaration rests on its own amount and on the payments that
    preceded it"): side 0, rem 0;
  - P stops settling: side = max(0, 10000 − 7000 − 4000) = 0, rem 0.
  **10000 / 0 / true / [pay-0 at 7000, pay-1 4000] / [] / 0 / 11000.** Not counted as an open point, because the figures do not
  depend on the reading.

## S-56: row 6, a later payment changed in any way

pay-1 6000 10-05 settled (P). Q is dated 10-12, after P → [T6] yes in A to D, so side 0.
- **A** (att-1 4000 failed): rem 0. **10000 / 0 / true / [pay-1 6000] / [] / 0 / 6000.** att-1 is failed.
- **B** (pay-2 4000 partial, failed overlay): rem 0. **10000 / 0 / true / [pay-1 6000] / [] / 0 / 6000.** pay-2 is failed 10-20.
- **C** (att-1 withdrawn by undo): rem 0. **10000 / 0 / true / [pay-1 6000] / [] / 0 / 6000.**
- **D** (pay-2 4000 partial, reduced by an overlay to 1000): rem 0. **10000 / 0 / true / [pay-1 6000, pay-2 at 1000] / [] / 0 / 7000.**
- **E** (control, att-1 4000 accepted; amounts differ, so no pair): side 0; rem = max(0, 0 − 4000) = 0.
  **10000 / 0 / true / [pay-1 6000, att-1 4000] / [] / 0 / 10000.**

## S-57: an earlier payment that had already stopped counting when P was entered

- **A** (att-1 6000 eff 10-05, failed 10-08; P 4000 dated 10-10): [T-close] "A payment dated on or before P that had already
  stopped counting when P was entered also ends P's settle". [T5] also applies on its own wording. side = 10000 − 4000 = 6000;
  rem 6000. **10000 / 6000 / false / [pay-1 4000] / [] / 6000 / 4000.** The entry date (10-12) is not an input to
  `combineCycle` (C5 payments carry no entry date) and is not needed, because both rows give the same answer.
- **B** (att-1 eff 10-12, after P, ended 10-14): [T6] yes → side 0 → rem 0. **10000 / 0 / true / [pay-1 4000] / [] / 0 / 4000.**

## S-58: a pair counted once; the same-payment test's edges

Host owed 15000, not reconciled; pay-1 10-10 partial, so there is no P. Branch N: side = 15000 − pay-1. The test is [03 Rel]:
the same cycle and amount, effective dates within 5 days, and for a user payment "with no overlay" [07 s1].
- **A** (link recorded): att-1 is linked and counts nothing [C7]. side = 15000 − 7500 = 7500; rem 7500.
  **15000 / 7500 / false / [pay-1 7500] / [] / 7500 / 7500.**
- **B** (no link; 7500 = 7500; 1 day apart): the pair counts once [07 s1; D30]. The user's entry is the counted row, by
  [C7]'s linked case and [C4a cc]'s "BillTap's side ... less email payments BillTap does not hold". rem 7500.
  **15000 / 7500 / false / [pay-1 7500] / [] / 7500 / 7500.** att-1 is shown but not counted again.
- **C** (7000 ≠ 7500): no pair. rem = 7500 − 7000 = 500. **15000 / 500 / false / [pay-1 7500, att-1 7000] / [] / 500 / 14500.**
- **D** (6 days apart): no pair under any reading. rem = 7500 − 7500 = 0. **15000 / 0 / true / [pay-1, att-1] / [] / 0 / 15000.**
- **E** (exactly 5 days apart):
  **NS-9, not settled by the passages:** whether "within 5 days" [03 Rel] includes exactly 5, and whether the days are calendar
  days. 03's scheduled variant says "through 5 US banking days", explicit for that variant only.
  - Inclusive: pair → **15000 / 7500 / false / [pay-1 7500] / [] / 7500 / 7500**.
  - Exclusive: **15000 / 0 / true / [pay-1, att-1] / [] / 0 / 15000**.
- **F** (DD-34 exclusion): never a pair [D30; C7]. rem = 7500 − 7500 = 0. **15000 / 0 / true / [pay-1 7500, att-1 7500] / [] / 0 / 15000.**
- **G** (pay-1 5000; att-1 5000 eff 10-09, att-2 5000 eff 10-12; both pass the test):
  **NS-10, not settled by the passages:** which email payment pairs when two pass against one BillTap payment. [03 Rel]'s
  "Possible match ... Ask when it could belong to more than one payment" is about decisions, not the view.
  - (a) One pairs (att-1, by the earliest date or the nearest date: 1 day versus 2): side = 15000 − 5000 = 10000; rem =
    10000 − att-2 5000 = 5000. **15000 / 5000 / false / [pay-1 5000, att-2 5000] / [] / 5000 / 10000.**
  - (b) Neither pairs while it is ambiguous: rem = 10000 − 10000 = 0. **15000 / 0 / true / [pay-1, att-1, att-2] / [] / 0 / 15000.**
- **H** (both email payments eff 10-11): under (a), the tie breaks by the fixture's ID convention (FIXTURES-B "ties on equal
  dates break by ID ascending", a fixture convention, not a passage), so att-1 pairs: **15000 / 5000 / false / [pay-1, att-2] /
  [] / 5000 / 10000**. Under (b): **15000 / 0 / true / [pay-1, att-1, att-2] / [] / 0 / 15000.**

## S-59: CYC-21, "That was the whole bill" and estimate refreshes

The settled amount replaces expected, and "BillTap's refreshes of its own estimate never change it" [03 Match]. A statement's
expected amount is also unaffected by the host's owedCents, because [07 s4] takes the expected amount when there is one.
Branch E throughout.

| State | Route | Host row | owed | rem | settled | counted | notYet | totals |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| W | E (att-1 9000) | pre (10000) | 9000 | 9000 − 9000 = 0 | true | [att-1 9000] | 0 | 9000 |
| W | E | post (10500) | 9000 | 0 | true | [att-1 9000] | 0 | 9000 |
| W | B (pay-1 9000 partial) | pre | 9000 | 0 | true | [pay-1 9000] | 0 | 9000 |
| W | B | post | 9000 | 0 | true | [pay-1 9000] | 0 | 9000 |
| S | E | pre | 10000 | 10000 − 9000 = 1000 | false | [att-1 9000] | 1000 | 9000 |
| S | E | post | 10000 | 1000 | false | [att-1 9000] | 1000 | 9000 |
| S | B | pre | 10000 | 1000 | false | [pay-1 9000] | 1000 | 9000 |
| S | B | post | 10000 | 1000 | false | [pay-1 9000] | 1000 | 9000 |

flagged [] in every row. basis: W → expected, whole_bill from the user's settled amount (07's basis list has no `user`; "That
was the whole bill" is 07 s4's `whole_bill`); S → expected (statement). CYC-21: "one $90 payment and nothing due"; "With a
verified $100 statement, a $90 payment recorded as partial leaves $10 due" ✓. Host `remainingCents` is never read here
(Branch E).

## S-60: variable bill, ±15% of the last paid amount (decide)

Auto conditions [03 Out, Auto row] that hold in every case:
- bound sender; verified, with waterco.example accepted by bnd-A's signingDomains;
- a received claim for a completed payment; not from spam;
- one bill and one open cycle, not early: 10-06 ≥ O1's window opening 09-24;
- the amount from the binding's label (locator); a paid amount; a recorded payment (autoLevel auto); not demoted;
- not a copy; no other accepted payment; no directory template, so no stamp needed; `uncertain` false.

What remains is the amount test: "within ±15% of the last paid amount ... for a variable bill whose binding has never produced a
verified statement and whose usual-range setting is on" [03 Out; 03 Match]. Outcomes:
- in range, setting on → **Auto**: create the attempt (reported, accepted, A, eff 10-06); allocate A to O1; set the settled amount
  {A, basis assumed_from_range, replacing the estimate 10000} [03 Match "Auto closes a variable bill ... settled amount"; ex 8;
  CYC-37 "estimate kept"]; effect `payment_confirmed` (silent); the reminder becomes the passive receipt. Combined after:
  owed A, rem 0, settled.
- in range, setting off → **Ask**, "Was that the whole bill?" with "Whole bill" pre-filled [03 Match; 01 wording; MN-61]. No money.
- out of range → **Ask** (CYC-02; `amount_changed` only once recorded, not at decide).

Bounds: 85% and 115% of L, compared as 100·A against 85·L and 115·L.

| Case | L | A | 100·A vs [85·L, 115·L] | Class | on | off |
| --- | --- | --- | --- | --- | --- | --- |
| 1 | 10000 | 11300 | 1130000 in [850000, 1150000] | in | Auto (settled 11300) | Ask, pre-filled |
| 2 | 10000 | 9000 | 900000 in | in | Auto (settled 9000) | Ask, pre-filled |
| 3 | 10000 | 12100 | 1210000 > 1150000 | out | Ask | Ask |
| 4 | 10000 | 8000 | 800000 < 850000 | out | Ask | Ask |
| 5 | 10000 | 8500 | 850000 = lower bound | edge, NS-11 | Auto if inclusive, else Ask | Ask (pre-filled if inclusive) |
| 6 | 10000 | 11500 | 1150000 = upper bound | edge, NS-11 | Auto if inclusive, else Ask | Ask (pre-filled if inclusive) |
| 7 | 10000 | 8499 | 849900 < 850000 | out | Ask | Ask |
| 8 | 10000 | 11501 | 1150100 > 1150000 | out | Ask | Ask |
| 9 | 3333 | 2833 | 283300 < 283305 | out by exact comparison (NS-12) | Ask | n/a |
| 10 | 3333 | 2834 | 283400 in [283305, 383295] | in | Auto (settled 2834) | n/a |
| 11 | 3333 | 3832 | 383200 ≤ 383295 | in | Auto (settled 3832) | n/a |
| 12 | 3333 | 3833 | 383300 > 383295 | out by exact comparison (NS-12) | Ask | n/a |
| 13 | none | 10000 | no reference amount | cannot match | Ask | n/a |

- **NS-11, not settled by the passages:** whether "within ±15%" includes the bounds (cases 5 and 6). The specs never say
  "inclusive". The inputs cite design notes section 4 for it; those notes are outside this dispatch.
- **NS-12, not settled by the passages:** how a fractional bound is compared (cases 9 and 12; 85% of 3333 = 2833.05, 115% =
  3832.95).
  - Exact comparison: 9 out, 10 in, 11 in, 12 out.
  - Bounds rounded to whole cents first (2833 and 3833) with inclusive edges: 9 in and 12 in.
  - Other roundings give other splits.
- Case 13: no last paid amount and no range, so the amount condition cannot hold and Auto fails → Ask [03 Out rule 9; principle
  7]. Whether its Ask pre-fills "Whole bill" is not stated; that is not a figure.

## S-61: user's range, statement-backed amount, combined remaining, card target (decide)

**Part A** (variable, no statement, setting on; "within ±15% of the last paid amount, or within the user's range if set"
[03 Match]):

| Case | Range | A | Against the range | Against ±15% of 10000 | Outcome |
| --- | --- | --- | --- | --- | --- |
| A1 | 8000-12000 | 11800 | in | out (118%) | Auto: settled 11800, assumed_from_range |
| A2 | 9500-10500 | 9000 | out | in (90%) | NS-13 |
| A3 | 8000-12000 | 12500 | out | out | Ask |

**NS-13, not settled by the passages:** whether the user's range replaces ±15% ("or within the user's range if set" read as
"instead, when set") or adds to it (either test passes). A2 is **Ask** under replacement and **Auto** (settled 9000) under union.
A1 and A3 are the same under both readings.

**Part B** (fixed $100, expected {8000, statement}, no payments): the remaining amount = 8000 − 0 = 8000. Rules: "equal to the
remaining amount for a fixed or statement-backed cycle ... and never above a fixed or statement amount" [03 Out]; partial → Ask
with "That was the whole bill" [03 Match]; overpayment → Ask [03 Match].

| Case | A | Class | Outcome |
| --- | --- | --- | --- |
| B1 | 8000 | equal | Auto: an 8000 payment allocated to O1; combined after 8000 / 0 / settled (no settled amount written) |
| B2 | 10000 | above (overpayment) | Ask |
| B3 | 5000 | below (partial) | Ask with "That was the whole bill" |
| B4 | 7999 | below (partial) | Ask with "That was the whole bill" |
| B5 | 8001 | above (overpayment) | Ask |

**Part C** (fixed 10000, no expected). The remaining amount the claim is compared with is the combined one: [03 Hold] "the
cycle's expected amount minus payments already allocated", and 07 says every surface reads the combined view.

| Case | Combined remaining | BillTap's own remaining | A | Class against combined | Outcome |
| --- | --- | --- | --- | --- | --- |
| C1 | 10000 − 4000 (att-1) = 6000 | 10000 | 6000 | equal (partial against BillTap's) | Ask |
| C2 | 6000 | 10000 | 10000 | above (equal against BillTap's) | Ask |
| C3 | side 10000 − 2500 = 7500, less att-1 2500 = 5000 | 7500 | 5000 | equal (partial against BillTap's) | Ask |

In all three the cycle already has an accepted payment, and the claim does not pass the same-payment test with it (the amounts
differ). So: "always goes to Ask: same payment, or a second one?" [03 Rel], and the Auto condition "the cycle has no other
accepted payment" fails. The outcome is Ask whichever remaining is used; only the classification differs.

**Part D** (card, target statement_balance: expected 50000, minimum 3500). The rule is [03 Match] "Credit cards": a payment at or
above the minimum and below the statement balance → Ask with "Paid minimum".

| Case | A | Class | Outcome |
| --- | --- | --- | --- |
| D1 | 50000 | equal to expected | Auto |
| D2 | 3500 | at the minimum, below the balance | Ask, adds "Paid minimum" (card_below_balance) |
| D3 | 3499 | below the minimum | Ask, partial ("That was the whole bill"); no "Paid minimum" |
| D4 | 10000 | between the minimum and the balance | Ask, adds "Paid minimum" |
| D5 | 50001 | above expected | Ask (overpayment) |
| D6 | 3500, target minimum_due, expected 3500 | equal to expected | Auto ([ex 39]: "The card's expected amount is $35") |

## S-62: displacement without `replaces`

[Disp] criteria: due on or after `today` by the stored `dueDate`; holds email state; absent from a watch read whose window covers
the date; not a deleted or cancelled bill.
- CS1 = O1, due 10-15 < 10-20 → not a candidate (and present in the read).
- CS2 = `bill-A@2026-11-10`: 11-10 ≥ 10-20 ✓; holds live allocations, an expected amount and a hold ✓; absent ✓; inside
  09-15..11-19 ✓; bill-A active ✓ → **displaced**. No `replaces` names it → record-by-record changes and pickers.

Proposed changes, one commit [Disp]:
1. `suspend_allocation` al-1 (att-1, 6000) and al-2 (att-2, 2000): `suspendedAt` set. They are kept, never reversed, and counted on
   no cycle.
2. att-1 and att-2 stay `accepted`: no status change, no reversal.
3. CS2 keeps `expected {10000, statement, d-9}`, attached and counting nowhere.
4. CS2's hold ends: `holdEndsAt` and `backupReminderAt` cleared (end_hold), "so the new occurrence's reminder is normal".
5. CS2 is marked (`displacedAt` set; C2's DD-09 field; [Disp] "marks each occurrence").
6. **Two** cycle-picker decisions and cards, one per suspended payment [Disp; C2 Decision.subject]: subject {cycle,
   `bill-A@2026-11-10`, `displaced_payment`, attemptId att-1} and the same with att-2. Card kind `displaced_payment`. The answer
   re-allocates under the chosen cycle's matching rules, never by Auto.
7. `needsPlacing` rows {att-1, 6000, 10-18, reported} and {att-2, 2000, 10-19, reported}, each with its card, on each open
   occurrence the picker offers [C7]. They add nothing anywhere:
   - O1: **10000 / 10000 / false / [] / [] / 10000 / 0**;
   - O3: **10000 / 10000 / false / [] / [] / 10000 / 0**.
8. No pending manual payment. Open decisions that rested on CS2 are decided again with reason `cycle_changed` [Disp]. The inputs
   supply none: the decision behind CS2's hold is not given.

Open points:
- **NS-14, not settled by the passages:** which instant `suspendedAt` and `displacedAt` take. `displace` receives only `today`, a
  civil date; C4a's table gives "device date". Alternatives: the run's device instant, passed in, or a fixed instant derived from
  `today`.
- **NS-15, not settled by the passages:** which occurrences the picker offers, and so where `needsPlacing` attaches.
  - (a) Every open occurrence of bill-A in the read: O1 and O3.
  - (b) Only those the payment could belong to under the window rules: att-1 eff 10-18 fits O1, whose window opened 09-24. O3's
    window opens 10-22, so O3 is not offered.
  - (c) (a) plus the displaced key's successor only.
- **NS-16, not settled by the passages:** the picker's actions beyond `pick`, and its priority. Whether "Neither" (`reject`) is
  offered is not stated. 07's two-open-cycles card offers `pick` and `reject` by analogy only. The inputs cite design notes
  section 6 (pick, reject, medium), which is outside this dispatch.

**Case B** (CS2 key `bill-A@2026-10-20`, due 10-20 = `today`): "due on or after today" includes today → **displaced**.
- `suspend_allocation` al-1; att-1 stays accepted; the expected amount is kept; the hold ends; displacedAt is set.
- **One** picker (att-1); needsPlacing {att-1, 6000, 10-18, reported} on the offered occurrences (NS-15).

## S-63: displacement with `replaces` lineage

O3 `bill-A@2026-11-12` has `replaces [bill-A@2026-11-10]`. CS2 meets every displacement criterion (as S-62), and lineage names
it, so "it proposes the move instead" [Disp].

Settled by the passages:
- no suspension and no picker card ("instead");
- al-1 (6000) and al-2 (2000) move to `bill-A@2026-11-12`, staying live (C4's Change kind `reallocate`; [Disp] "suspension ends
  ... by lineage");
- att-1 and att-2 stay accepted.
- O3 after the move: **10000 / 2000 / false / [att-1 6000, att-2 2000] / [] / 2000 / 8000.** The figure is the same whether or not
  CS2's expected amount moves: with expected 10000, Branch E gives 10000 − 8000; without it, Branch N gives 10000 − 0 − 8000.

**NS-17, not settled by the passages:** what the move writes beyond the allocations. The handoff names the move without its
record list:
- whether CS2's `expected`, `minimumDue`, `settledAmount`, `closedBy` and `balanceAssertion` move to the new key or stay with the
  old one;
- whether the hold moves (O3 held, backup kept) or ends (normal reminder);
- whether the old key's CycleState is removed, kept, or marked `displacedAt`;
- whether the move is a decision record or a decision-less proposal.

The design notes section 7 ("a lineage move asks nothing") is outside this dispatch.

**Case B** (CS4 `bill-A@2026-11-11`: settledAmount 7000 (user), assertion {2000, 11-01}, no live allocations; lineage from
`bill-A@2026-11-13`): displaced with lineage → move, no picker, no allocation to move.
- If the fields move (NS-17): 11-13 is owed 7000 (settled amount, [07 s4]) and rem = 2000 + 0 − 0 = 2000 [07 s5].
  **7000 / 2000 / false / [] / [] / 2000 / 0 / balance with expected (whole_bill).**
- If they stay on 11-11: 11-13's figures depend on its host row, which the inputs do not give.

## S-64: cases never displaced, and repeat reads

| Case | Rule | Proposal |
| --- | --- | --- |
| a | due 10-10 < today: only "due on or after today" is displaced [Disp] | none; al-1 stays live on 10-10 |
| b | due 2027-01-10 is outside the read window: "an occurrence merely outside the window is never displaced" | none |
| c | host status deleted: "never displaced: its binding stops and its payments stay" | none from `displace` |
| d | host status canceled (C5 spelling): same | none from `displace` |
| e | only a reversed allocation; no other email state | NS-18 |
| f | dueDate only: no email state | none |
| g | bill-A absent from the read | NS-19 |
| h | key present in the read (it is O3) | none |
| i | repeat of S-62's read after its changes | no new change, no second picker; NS-20 for the return value |
| j | the key returns in a later read | nothing un-suspended [Disp]; the picker may now choose 11-10; NS-21 |

- **NS-18, not settled by the passages:** whether a reversed allocation alone counts as "holds email state". Either way no
  allocation is suspended and no picker is raised, because nothing is live.
  - (i) It does: the cycle is displaced and only marked (`displacedAt`).
  - (ii) It does not: nothing.
- **NS-19, not settled by the passages:** whether a key whose bill is missing from the read (no HostBill at all) is "absent from a
  watch read whose window covers that date".
  - (i) Displaced: al-1 is suspended and a picker raised, though no open occurrence of bill-A is in the read to offer.
  - (ii) Not displaced, because the read says nothing about bill-A. The inputs cite design notes section 7 for (ii); it is
    outside this dispatch.
- **NS-20, not settled by the passages:** what `displace` returns on a repeat read (i). The behaviour is settled: nothing new is
  written. "one cycle-picker card per suspended payment"; decision IDs are derived (DD-12), so a repeat is `already_applied`
  (07 "A repeated decision ID returns already_applied"); "A step that changes nothing writes nothing" (04). What a test can
  assert on the return value is open: an empty list, or the same proposals with the same decision IDs and no new effects.
- Case j: suspension ends only by the picker's answer, "which may choose the returned key", or by lineage [Disp]. al-1 stays
  suspended and the picker stays open; `bill-A@2026-11-10` is now an open occurrence it may offer.
  **NS-21, not settled by the passages:** whether the returned key's kept CycleState fields (expected 10000, the ended hold)
  count again now that the key is in the read, and whether `displacedAt` is cleared. While al-1 stays suspended, the returned
  key's rem is its owed amount either way: 10000 if the expected amount counts, or the host row's owed if not (not given).

## S-65: record mapping into the view, then `combineFacts`

Allocation liveness is C2's rule: live = none of `reversedAt`, `suspendedAt`, `mergedAt`.

| Record | O1 view | O2 view |
| --- | --- | --- |
| att-1 (5000, accepted; al-1a O1 3000 live, al-1b O2 2000 live) | emailPayments, accepted; counts **3000** (an allocation is "how much ... satisfies which cycle", 03 "Payments, claims and allocations") | emailPayments, accepted; counts **2000** |
| att-2 (failed, ended 10-12, al-2 reversed) | emailPayments, failed, endedOn 10-12; counts nothing [07 s1, s2] | — |
| att-3 (scheduled source, cancelled, ended 10-09, al-3 reversed) | NS-23; counts nothing either way | — |
| att-4 (withdrawn, undo) | not in emailPayments; `withdrawnPayments` {att-4, 1500, 10-07, undo} [C2; C7] | — |
| att-5 (accepted, al-5 suspended on absent O3) | `needsPlacing` {att-5, 6000, 10-02, reported} if the picker offers O1 (NS-15); counts nowhere | the same, if offered |
| att-6 (accepted, linked to pay-9, al-6 merged) | emailPayments with `linkedTo` pay-9; counts nothing; pay-9 counts once [C7] | — |
| att-7 (scheduled 2500, 10-20, al-7 live) and att-8 (scheduled 1000, 10-25, al-8 live) | `scheduled`, as this cycle alone owns them (read as verified; NS-5 for combining two) | — |
| pay-9 (4000 partial) | BillTap payment, counted | — |

- **NS-22, not settled by the passages:** the `amountCents` of att-1's emailPayments row on O1: the attempt's 5000 or the
  allocation's 3000. Counting uses 3000 either way.
- **NS-23, not settled by the passages:** whether a never-accepted scheduled attempt that was cancelled appears in
  `emailPayments` as a cancelled row. 07's row `source` is reported, recorded or assumed only, and [07 s1] adds "cancelled
  ones with the date they ended" without saying whether a scheduled one is a payment.

**O1 combined** (Branch N; pay-9 is partial, so no P):
- BillTap's side = 10000 − pay-9 4000 = 6000. Email payments BillTap does not hold: att-1's 3000; att-6 is linked to pay-9 and
  held. att-1 and pay-9 do not pair: the amounts differ, whether 3000 or 5000 against 4000.
- rem = 6000 − 3000 = 3000.
- notYet = 3000 − scheduled. Summed 3500 → −500, which is 0 or −500 (NS-4). The earliest only, 2500 → 500. The latest only,
  1000 → 2000 (NS-5).
- **10000 / 3000 / false / [pay-9 4000, att-1 3000] / [] / 0, −500, 500 or 2000 / 7000 / BillTap side.**

**O2 combined**: side = 10000 − 0 = 10000; rem = 10000 − 2000 = 8000.
**10000 / 8000 / false / [att-1 2000] / [] / 8000 / 2000 / BillTap side.**

## S-66: the rest of the view mapping, and DD-46

Host O1: owed 10000, not reconciled, no payments unless stated.

| Case | View field(s) | Combined result |
| --- | --- | --- |
| 1 | `expected` {9000, whole_bill, d-2}; the settled amount replaces the statement's 10000 [03 Match]; basis `user` maps to 07's `whole_bill`, since 07's list has no `user` | **9000 / 9000 / false / [] / [] / 9000 / 0** |
| 2 | `expected` {8000, statement, d-1} | **8000 / 8000 / false / [] / [] / 8000 / 0** |
| 3 | `closed` {nothing_due} | **0 or 10000 (NS-7) / 0 / true / [] / [] / 0 / 0** [07 s3, s8] |
| 4 | `closed` {details_removed} (04: closedRedacted "set only by Delete email data, on a closed cycle"; 07 "Closed cycles are marked details_removed") | **0 or 10000 (NS-7) / 0 / true / [] / [] / 0 / 0**; totals 0 by [07 s8] "with its details removed, adds nothing" |
| 5 | `toCheck` [pay-2] | pay-2 is flagged and partial, so no P. side = 10000 − 0 = 10000. **10000 / 10000 / false / [] / [pay-2] / 10000 / 0** |
| 6 | `balanceAsOf` {2000, 11-01, decisionRef NS-24} | rem = 2000 + 0 − 0 = 2000. **10000 / 2000 / false / [] / [] / 2000 / 0** |
| 7 | `manualPayments` [{pay-5, notLinkableTo [att-1]}]; no `pendingUserPayment`, since 07 shows only `saving` or `refused` | side = 10000 − 3000 = 7000; att-1 5000 is not held (DD-34; the amounts differ anyway); rem 2000. **10000 / 2000 / false / [pay-5 3000, att-1 5000] / [] / 2000 / 8000** |
| 8 | `pendingUserPayment` {op-2, saving}; no `manualPayments` entry, since there is no PaymentId yet | the pending payment is not a BillTap payment yet [07 s1]: side 10000; rem = 10000 − 5000 = 5000. **10000 / 5000 / false / [att-1 5000] / [] / 5000 / 5000** |
| 9 | emailPayments att-1 (linkedTo pay-1) and att-2 (source `manual`); overlay pay-1 confirmed 9000 | P = pay-1, overlay changes its amount → [T3] no. side = 10000 − 9000 = 1000. att-1 is linked, so held. att-2 is manual, not held, and counted ([C4a cc] "including DD-46's manual payments"; [C7]). It does not pair with pay-1, which has an overlay [07 s1]. rem = max(0, 1000 − 1000) = 0. **10000 / 0 / true / [pay-1 at 9000, att-2 1000] / [] / 0 / 10000** |
| 10 | `expected` {9000, assumed_from_range, d-3} | **9000 / 9000 / false / [] / [] / 9000 / 0** |
| 11 | `closed` {reason NS-25} | **0 or 10000 (NS-7) / 0 / true / [] / [] / 0 / 0** |

- **NS-24, not settled by the passages:** how `decisionId: null` (C2, after Disconnect) maps to 07's `balanceAsOf.decisionRef`,
  which is typed `string`: null, omitted, or a placeholder.
- **NS-25, not settled by the passages:** the `closed.reason` when both `closedBy skipped` and `closedRedacted` are set.
  - `details_removed`: 04's retention table says Delete email data leaves "Closed cycles, with details removed".
  - `skipped`: the user's own closure, which no email produced.

## S-67: rule 6 coverage with a linked pair (decide)

Setup: pay-1 4000 10-10 partial; att-1 4000 eff 10-11 (C-1001); att-2 6000 eff 10-12 (C-1002); case C adds att-3 4500 eff 10-14.

Closed before the claim, by the combined view:
- A: pay-1 and att-1 pass the same-payment test (4000, 1 day apart) and count once. side 6000; less att-2 6000 → 0.
- B: att-1 is linked. Same result.
- C: 0.
- D: excluded, so no pair. side 6000; less 4000 + 6000 → 0.

Claim: verified returned, 4000, eff 10-20, confirmation C-1001, inbox, bound, not probation. It is tied by confirmation number to
att-1 [03 Fail; 03 Own]. Rules 1 to 5 do not match. Rule 6 [03 Out]: tied to exactly one accepted payment; Reopen if "the
cycle no longer covered", Correct if "other payments still cover the cycle". The cycle was closed, so this is not Alert. [D30]:
a return resolved to the email side of a pair marks it failed and writes a failed overlay on the user's entry with the same
date, and "rule 6's coverage test ... count[s] the pair once whether or not the link is recorded yet (never a pair DD-34
excludes)". So the pair leaves together.

| Case | Taken out | Remaining | Covers 10000? | Outcome |
| --- | --- | --- | --- | --- |
| A (no link) | att-1 + pay-1 (one transfer) | att-2 6000 | no (short 4000) | **Reopen** |
| B (link recorded) | att-1 + pay-1 | att-2 6000 | no | **Reopen** |
| C-A | att-1 + pay-1 | 6000 + 4500 = 10500 | yes | **Correct** |
| C-B | att-1 + pay-1 | 10500 | yes | **Correct** |
| D (DD-34 excludes) | att-1 only | pay-1 4000 + att-2 6000 = 10000 | yes (exactly) | **Correct** |

Changes and effects [03 Out, Reopen and Correct rows; D30]:
- **B, C-B:** att-1 `failed`, endedOn 10-20; al-1 reversed (`reversedAt`, beside its `mergedAt`); the overlay on pay-1 becomes
  `failed`, failedOn 10-20. Reopen: `payment_reopened` (high) and the reminder returns. Correct: `payment_corrected` (medium);
  the bill stays paid and the user is told.
- **D:** att-1 failed, ended 10-20; al-1 reversed; no overlay on pay-1 (not a pair); `payment_corrected` (medium).
- **A, C-A:** the outcomes are as above.
  **NS-26, not settled by the passages:** the record changes when the pair's link is not recorded. [D30]'s overlay sentence
  describes a linked pair.
  - (i) The decision writes the failed overlay on pay-1 too, and may record the link. The combined view then agrees with the
    outcome.
  - (ii) It marks only att-1 failed. Then in A the view after commit counts pay-1 again (side 6000 − att-2 6000 = 0) and shows
    the cycle covered, contradicting the Reopen.

Combined after the decision:
- **A under (i), and B:** side = 10000 − 0 = 10000 (pay-1 failed); less att-2 6000 → rem 4000.
  **10000 / 4000 / false / [att-2 6000] / [] / 4000 / 6000.**
- **C-A under (i), and C-B:** rem = max(0, 10000 − 6000 − 4500) = 0. **10000 / 0 / true / [att-2 6000, att-3 4500] / [] / 0 / 10500.**
- **D:** side = 10000 − 4000 = 6000; less att-2 6000 → 0. **10000 / 0 / true / [pay-1 4000, att-2 6000] / [] / 0 / 10000.**

## S-68: scheduled claim; "a notice several bills could own schedules nothing"

O1: owed 10000; pay-1 4000 10-08 partial. The combined remaining is 6000 (Branch N, no P). The reminder is for this amount,
since [03 Hold] reads "expected amount minus payments already allocated".

**A** (one owner bnd-A; O1 open; 10-20 ≥ the window opening 09-24, so not early). Rule 8 [03 Out]: Pending if the hold rule
passes. [03 Hold]:
- one owner ✓;
- enough money: 6000 = 6000 ✓;
- still current ✓;
- no template, so no stamp needed.

→ **Pending.**
- Changes: create the attempt (source `scheduled`, lifecycle `scheduled`, 6000, eff 10-20); allocate 6000 to O1; set the hold.
- Effect: `payment_scheduled` (silent).
- Combined after: **10000 / 6000 / false / [pay-1 4000] / [] / 0 / 4000**; `scheduled` {6000, 10-20}; notYet = 6000 − 6000 = 0.
  Reminder plan: hold.

**NS-27, not settled by the passages:** the hold end, which depends on whether this scheduled claim is an autopay or a one-time
payment. [03 Hold] gives both rules, and the claim fields carry no autopay flag. Times are S4's, recorded only for completeness.
- One-time: the hold ends at the end of the first US banking day after S (Wed 10-21); backup at noon Thu 10-22 New York
  (2026-10-22T16:00:00.000Z).
- Autopay: the hold ends at the end of the third banking day (Fri 10-23); backup at noon Sat 10-24 (2026-10-24T16:00:00.000Z).
- The end-of-day instant (next local midnight, 04:00Z under EDT) is a further S4 representation choice.

**B** (twin bindings bnd-A and bnd-B, no suffix): several candidates.
- "a scheduled claim is one Notice, and every candidate keeps its full amount and ordinary reminder" [03 Own]; "none counts
  anything as scheduled" [03 Out, Notice row].
- One decision keyed `eventIndex:owner`, never Auto and never a hold [C4 DD-47]. No attempt allocated on either bill (MN-50).
- One Notice card on both bill sheets.
- Combined after:
  - O1: **10000 / 6000 / false / [pay-1 4000] / [] / 6000 / 4000**, no `scheduled`;
  - O1b: **10000 / 6000 / false / [pay-b1 4000] / [] / 6000 / 4000**, no `scheduled`.
- Both reminders are ordinary [07 s7; CYC-07; CYC-35; ex 6].

**NS-28, not settled by the passages:** whether this multi-candidate Notice raises `payment_scheduled` ("Pending or Notice
outcome", 03 "Monitoring events"), and for which bill(s). `MonitoringEvent` carries a single `billId`. Alternatives: one event
per candidate, one for neither, or none.

**C** (as A, amount 7000).
**NS-29, not settled by the passages:** whether 7000 against a remaining 6000 passes the hold rule.
- (i) Pending: "Enough money" in [03 Hold], and the Notice row's failure reasons name only "too small".
- (ii) Notice: [03 Hold] also says "matches the amount ... under the matching rules", and fixed-bill matching is "equal to the
  remaining amount ... never above".

In either case a single owner's verified schedule is shown on the cycle (SEQ-03 shows a single-owner Notice's scheduled amount).
- Combined after: **10000 / 6000 / false / [pay-1 4000] / [] / 0 or −1000 (NS-4) / 4000**; `scheduled` {7000, 10-20}.
- Reminder: a hold under (i); the normal reminder "for the amount not yet scheduled" under (ii).

---

## Not settled by the passages: index (29 points)

| ID | Where | Question |
| --- | --- | --- |
| NS-1 | all | literal values of `combineCycle`'s `basis` |
| NS-2 | S-42 B | a payment effective on the statement date: in the balance or subtracted |
| NS-3 | S-45 D | how and with which date the user's "It didn't go through" is stored after Delete email data |
| NS-4 | S-48 C, S-65, S-68 C | whether "not yet scheduled" is floored at 0 |
| NS-5 | S-48 D, S-65 | several verified scheduled attempts on one cycle: summed or one |
| NS-6 | S-49 D, E | reconciled add-back for a reduced payment: the reduction or the full amount |
| NS-7 | S-51 E, S-66 3, 4, 11 | `owedCents` of a closed cycle: 0 or BillTap's owed |
| NS-8 | S-53 D | whether a flagged P still settles; the handoff table has no flagged row |
| NS-9 | S-58 E | whether "within 5 days" includes 5, and whether days are calendar days |
| NS-10 | S-58 G, H | which email payment pairs when two pass against one BillTap payment, or none |
| NS-11 | S-60 5, 6 | whether the ±15% bounds are inclusive |
| NS-12 | S-60 9, 12 | exact comparison or rounded bounds for fractional ±15% limits |
| NS-13 | S-61 A2 | whether the user's range replaces ±15% or adds to it |
| NS-14 | S-62 | the instant in `suspendedAt` and `displacedAt` (`displace` receives a civil date only) |
| NS-15 | S-62, S-55, S-65 | which open occurrences the displaced-payment picker offers, and so where `needsPlacing` attaches |
| NS-16 | S-62 | the picker's actions beyond `pick`, and its priority |
| NS-17 | S-63 | what a lineage move writes beyond the allocations |
| NS-18 | S-64 e | whether a reversed allocation alone is "email state" |
| NS-19 | S-64 g | whether a key whose bill is missing from the read is displaced |
| NS-20 | S-64 i | `displace`'s return value on a repeat read |
| NS-21 | S-64 j | whether a returned key's kept fields count again; whether `displacedAt` clears |
| NS-22 | S-65 | the emailPayments row amount for a split payment: the attempt or the allocation |
| NS-23 | S-65 | whether a cancelled never-accepted scheduled attempt is an emailPayments row |
| NS-24 | S-66 6 | `balanceAsOf.decisionRef` for a null decisionId |
| NS-25 | S-66 11 | `closed.reason` with both `closedBy skipped` and `closedRedacted` |
| NS-26 | S-67 A, C-A | record changes when the return resolves to an unlinked same-payment pair |
| NS-27 | S-68 | autopay or one-time hold end for a scheduled claim with no autopay flag |
| NS-28 | S-68 B | the `payment_scheduled` event for a multi-candidate Notice |
| NS-29 | S-68 C | whether a scheduled amount above the remaining passes the hold rule |

**Recorded but not counted:**
- **Handoff gap:** the settle table has no row for a flagged P. The figures of S-45 and S-50 C are settled by [04 Del] and
  [ex 34]; S-53 D is NS-8.
- **Handoff wording:** [C4a cc]'s "(unlinked, ...)" must be read as "neither linked nor paired" to agree with [D30] (S-58 B).
- **No open point:** S-55 C2 has two readings with one figure.
- **Outside this dispatch:** several inputs cite design notes sections (2 to 7) as governing. I did not read them, so each
  answer above rests on the handoff and specs alone.
