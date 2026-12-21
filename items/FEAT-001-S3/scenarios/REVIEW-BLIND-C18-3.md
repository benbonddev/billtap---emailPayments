# FEAT-001-S3 independent blind review

All inputs, identifiers and results below are synthetic. These are hand-derived expectations from S-72, S-73 and S-74 inputs only. O and N are the October 7 and November 7 bill-A keys. K is September 7 and T is October 5 where supplied. Braces denote sets. Attempt IDs below retain the spelling in the corresponding case. An anchor selects the unit occurrence. It does not give each member a new allocation.

## S-72 — Receipt groups

The receipt operand is 10000 paid USD cents ($100.00) except in I. Apply the first populated tier, then order its attempts by (effectiveDate,id) and scan for a retained key. For a non-picker, project the unit and all available last-held keys of the named members.

| Case | Hand calculation, tier cutoff and expected result |
| --- | --- |
| A | att-l has the exact live C123. Stop before att-w (amount fits, distance 3). Sole known accepted att-l on N, same-payment receipt evidence, keys {N}. |
| B | No number. The live att-l is 4 days away and withdrawn att-w is 2 days away. Both qualify. Nov 6 precedes Nov 8, hence unit O, IDs {att-l,att-w}, keys {O,N}. Mixed history requires resolution, with no additional payment established. Reversing the array, assigning zz to live and aa to withdrawn, or assigning aa to live and zz to withdrawn preserves the two roles and O as anchor. |
| C1 | No number. Sole accepted att-l, distance 4, equal paid cents, no conflict. Known same payment on O, {att-l}, {O}. |
| C2 | ONLY-W selects att-w on N before the amount tier. att-l carries conflicting OTHER even though it lies 1 day away. Withdrawn relation, {att-w}, {N}; no restoration. |
| D | Withdrawn att-w alone at distance 2. No T3 failed attempt. Unit N, {att-w}, {N}. pay-user is a host entry on O, not a T3 attempt. The higher group cuts off host matching. Keep the settled O payment and reversed N allocation as supplied. |
| E | Exact ended C9 picks only att-f on O; no att-w even though its amount fits at 3 days. Nov 4 is later than Nov 3: failed_after, Ask about a new transfer, {att-f}, {O}. |
| F | With no receipt number, withdrawn att-w fits at 3 days; with no live member also collect att-f, whose Oct 30 date is exactly 5 days earlier. Oct 30 precedes Nov 1, giving O, {att-f,att-w}, {O,N}. Nov 4 is later than the known end Nov 3. No restoration or new money on this evidence. |
| G1 | Exact live MULTI contains both att-a and att-b; Nov 1 precedes Nov 4. Unit O, IDs {att-a,att-b}, keys {O,N}; preserve both candidates in both orders. |
| G2 | No live exact MULTI. Exact ended/withdrawn members are att-f and att-w. Cut off the equal-amount accepted att-extra (distance 2). Oct 30 precedes Nov 1: O, {att-f,att-w}, {O,N}. The sole stated end is Nov 3, before Nov 4. |
| H1 | Both live exact IDs survive. att-a (Nov 1) lacks a key, att-b (Nov 4) has N: unit N, {att-a,att-b}, keys {N}. |
| H2 | Same exact IDs, neither has a key, no home. Return null/no owner at this tier; att-l at distance 1 cannot take over. No card occurrence, match allocation or lower-tier owner. |
| H3 | att-a now has reversed O. It sorts first and O remains usable without host O: unit O, {att-a,att-b}, keys {O,N}. No reversal is undone. |
| I | The 10000 is due, with no paid cents and no number. Both amount matches from B disappear. No matched attempt ID or matched-attempt key. N remains the supplied home for any downstream receipt handling. |

All H permutations preserve the memberships and anchors above. Multiple live IDs prevent attribution of the entire receipt to one particular transfer from these facts. The input gives the sole-live known path and the grouping rules but does not spell out the exact card/relation for multiple live matches, mixed live/withdrawn matches, or priority of a withdrawn relation over a failed relation in F/G2. The failure date comparison itself is determinate. I does not specify a terminal decision for an unnumbered amount-less receipt. A comparison must not substitute the displayed due cents.

## S-73 — Failure dates and reported evidence

Inclusive watch ends for the three receipt dates used in report matching are Oct 5 → Nov 1 (Oct 19 floor, Nov 9 cap), Oct 10 → Nov 1 (Oct 24 floor, Nov 14 cap), and Nov 10 → Dec 1 (Nov 24 floor, Dec 15 cap). For Oct 12 the floor is Oct 26, cap Nov 16, end Nov 1. Reports before the receipt can use the amount route through day 5 after failure. Reports are evidence, contributing zero attempt or host-payment IDs.

| Case | Hand calculation, group and outcome |
| --- | --- |
| A | Nov 12 is 2 days later and within watch; Nov 8 is 2 days earlier. Include {r-early,r-late}. Nov 10 ≤ Nov 12 but exceeds Nov 8: failed_after, Ask, report-only owner at N, no payment IDs. Both orders. |
| B | Nov 10 and Nov 12 both fit. Nov 10 ≤ both, equality included: failed_on_or_before, keep receipt as evidence at N, no payment IDs. Both orders. |
| C | Exact ended group {att-a,att-b}. Oct 5 exceeds Oct 2 although ≤ Oct 9: failed_after, Ask. Oct 1 precedes Oct 2 by effective date, so ordinary unit O and non-picker keys {O,N}. Either order and either aa/zz assignment preserve both roles and O. |
| D / D2 | att-f fits by amount at distance 4. r-early fits 2 days after its Oct 3 failure. Both contribute dates; the sole named attempt gives existing_attempt att-f on O. D: Oct 5 ≤ Oct 10 but exceeds Oct 3. D2: Oct 5 exceeds both Oct 3 dates. Both failed_after, Ask, keys {O}. |
| E | Return Oct 10 against the Oct 8 live a1: same 10000 cents, 2 days later, sole linked candidate. Decide correction first, fail a1 and reverse its one O allocation (10000 live cents to 0). Receipt Oct 12 vs Oct 8 fits at distance 4; Oct 12 exceeds the Oct 10 failure. failed_after, Ask at O, named a1 stays failed. Both orderings yield one reversal, no replacement transfer. |
| F1 | C1 links r-Oct14 without an attempt. Oct 10 ≤ Oct 14: failed_on_or_before, evidence, report-only at O, zero payment IDs. |
| F2 | Return C1 is processed first; no attempt exists to reverse. Its dated Oct 14 evidence participates when deciding the Oct 10 receipt. Same on/before relation and report-only O as F1 in all four claim/event permutations. No attempt created for the report. |
| F3 / F4 | f1 fits by equal amount at distance 1, with no conflicting number. The exact C1 report remains in that same failures tier. F3: Oct 10 ≤ Oct 12 but exceeds Oct 8, so failed_after, Ask. F4: Oct 10 ≤ Oct 12 and Oct 14, so failed_on_or_before, evidence. Both use existing_attempt f1 on O, {O}, and preserve reversal. Independent supply order has no effect. |
| F5 | Report C1 conflicts with receipt C2. Equal 10000 and Oct 14 inside watch do not rescue it. No failure group, relation, or failure-owned payment. Any ordinary unmatched receipt decision is downstream. |
| G1 | Exact ended {att-a,att-b}; same Oct 2/9 split as C, thus failed_after, Ask. att-a has no key; att-b provides N. Ordinary N, keys {N} in both orders. |
| G2 | att-a's missing end defeats the all-dates test despite Oct 5 ≤ Oct 9 for att-b. Same failed_after, Ask, IDs and N as G1. Never infer Oct 2 from other dates. |
| G3 | Exact ended IDs and both dates still win; Oct 5 exceeds Oct 2. Both lack keys and there is no home. Null/no owner; exact C-G report dated Oct 9 cannot become a report-only owner. |
| G4 | Earliest att-a retains reversed O, usable with host O absent. Same two IDs, split dates and failed_after Ask, ordinary unit O and keys {O,N}. |
| H / H2 | Due 10000 and balance 7000 are two other usable meanings: no correction comparison amount. H still matches by C1, Oct 10 ≤ Oct 14, report-only O, evidence and zero payment IDs. H2 loses its number, so neither route fits. No failure-group result. |

A/B/F1/H explicitly supply a stored report observed later than the receipt's decision clock. Those results use the report set provided for the pure call. F2 instead supplies a later observation clock for both claims. No as-of filtering rule is given. The exact downstream card/financial behavior of an ordinary unmatched receipt in F5/H2 is not specified by these failure passages.

## S-74 — Credits

For Oct 20, M+14 = Nov 3 and M+35 = Nov 24, giving Nov 3 with next window Nov 1. For Oct 22 the corresponding dates are Nov 5/Nov 26, giving Nov 5. Oct 27 lies in both watches, with equal credit/payment amounts 10000. Every credit Ask and Ignore below has empty Change and Effect arrays, including the Ignore cases. “Ask” refers to whether the cycle is still paid.

| Case | Hand calculation, tier cutoff and result |
| --- | --- |
| A | Amount/watch {a1,a2}. Oct 20 precedes Oct 22, hence ordinary O, matchesPayment true, Ask, keys {O,N}. |
| B | Same IDs and Ask. Skip a1's absent key; unit N, keys {N}. |
| C | C1 selects only a1; a2's C2 supplies no member of the chosen group. existing_attempt a1, O, Ask, keys {O}. |
| D1 / D2 | D1 has one equal in-watch a1: existing_attempt O, Ask, {O}. D2 has zero matches: home-only O, Ignore, no payment IDs. |
| E | Exact C-G {a1,a2}. Skip keyless a1, take N from a2; ordinary N, both IDs, Ask, keys {N}. |
| F | Exact C-G {a1,a2} has no key. Do not try email a3. No host payment; terminal home O, Ignore, no named matched payment in the terminal result. |
| G1 | Exact {a1,a2} remains eligible by accepted lifecycle. Both retained keys are K, so ordinary K, Ask, keys {K} once despite absent host K. |
| G2 | Same exact group, first key O, other key N, both reversed. Ordinary O, Ask, keys {O,N}, even with an empty host and no home. |
| H1 | F's email group is unplaceable. Host pay-h on O fits Oct 20 → Oct 27, within Nov 3 end. Ask at O, named host {pay-h}, keys {O}, no email IDs from that group or a3. |
| H2 | C's exact a1 is placed on O. Ask, named {a1}, {O}. pay-h on N never merges. |
| I | Exact {a0,a1,a2} ordered Oct 19/20/22. Skip a0, choose a1's O. Ordinary O, Ask, all three IDs, keys {O,N}. Attempt orders 012, 021, 102, 120, 201, 210 (digits are ID suffixes), each crossed with allocation orders 12 and 21: all 12 have these results. |
| J | A gives existing_attempt a1 on O, B gives home-only O. Two distinct nonnull binding interpretations despite one bill/key: several-owner Ignore in both discovery orders. |
| K | Sole 10000 due amount supplies neither credit comparison nor credit display, and no number exists. Zero matches; home O, Ignore. |
| L | Nov 6 exceeds Oct 20's Nov 3 inclusive end by 3 days. Amount alone cannot match; home O, Ignore. |

## S-74 — Projections

| Case | Membership, expected card/proposal and affected occurrences |
| --- | --- |
| P1 | Failure Nov 3 is 4 days after att-email on O, 2 after pay-user on N, equal 10000, within both watches (Dec 1 ends). Ambiguous correction, Reconcile/link-several, named attempts {att-email}, host {pay-user}; candidates equal owner options and non-picker keys {O,N}. No choice or reversal has occurred. |
| P2 | Oct 4 follows T's Sep 14 opening. The eligible 7500-cent receipt ($75.00) has two distinct binding interpretations (A,T) and (B,T). Preserve both choices/candidates, but picker keys deduplicate to {T}. No payment IDs. Discovery order cannot add a second occurrence. |
| P3 | Accepted amount matches a1 at distance 3 and a2 at distance 1. Earliest usable key O. Named attempts {a1,a2}, no host IDs; non-picker keys {O,N}. |
| P4 | Amount/date host fits pay-o at 3 days and pay-n at 1 day. Named host IDs sorted {pay-n,pay-o}, no attempt IDs; non-picker keys {O,N}. |
| P5 | Oct 14 watch ends Nov 1 (floor Oct 28, cap Nov 18); Oct 20 ends Nov 3. Both cover Oct 27 and both amounts equal 10000. Host credit Ask, named {pay-n,pay-o}, no attempts, keys {O,N}, zero changes/effects. |
| P6 | Oct 25 is 5 days after Oct 20, inside the Nov 3 watch. One distinct named host ID {pay-shared}; both host rows list it. Non-picker keys {O,N} in either order, never two named IDs or a doubled 20000-cent transfer. |
| P7 | Sole exact C-S is scheduled a-s, one effective day before receipt. Reversed K supplies no live placement; K is settled. O and N are both open on Oct 23. Two-cycle picker options {O,N}, named a-s, projected keys {O,N}; exclude K even though a-s retains it. |
| P8 | a-d has suspended K; offered keys O,N. Displacement picker names {a-d}, keys/options {O,N}. Stamp a-d revision 4 and offered fingerprints fp-O,fp-N. Exclude K, its cycleRevision 9, and O/N cycleRevisions from picker stamps. Unanswered placement leaves al-d on K suspended. |

The projection rules fix sorted ID/occurrence sets. The wording gives no full host tie-break for the unit of P4–P6, no full text or outcome code for the P3/P4 receipt cards, and no explicit outcome for a correction payable against one distinct host ID listed under two rows in P6. Those details should not be inferred from host iteration order.

**Replay and conservation.** Repeating each independent row from its original stored verdict, host read, clocks, memberships and other recorded inputs must reproduce its decision, named IDs, anchors and projections, without accumulating an extra application. Reverse the requested independent arrays in P1/P3–P6 (including P6 host order) and compare with the explicit sets above. Each placed group has one selected owner interpretation, or the explicit several-owner/picker result where stated. Preserve all supplied allocation amounts and states on unanswered Ask/Ignore/evidence paths, including reversed and suspended records; E's correction precedes its receipt and reverses the one existing live allocation. No host write, user response, fabricated payment, or new allocation follows from merely listing an ID or occurrence.
