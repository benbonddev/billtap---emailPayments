# C18 Slice 3 comparing review

**Disposition.** The synthetic oracles need two S-72 corrections before use. C1 does not exercise the intended C18-4c attachment control, and I offers an extra cycle. The other C18-4 through C18-7 checks stand with the details below. The blind pass missed a deduplicated option in S-74 P2, several receipt relations, and the downstream outcomes in S-73. Both S-72 discrepancies come from counting a raw host-open row whose email allocation fully pays it. No implementation or test was consulted.

All examples, identifiers, dates and amounts in this review are synthetic. O, N, K and T denote the corresponding bill-A occurrence keys in the inputs. Contract citations below refer to `items/FEAT-001-S3/fix-C18/08_HANDOFF.md` at `3a94376`, by the named case or section, read through the supplied acceptance excerpt. The multi-member rules and C7 projections are amendment-defined completions. Product 03 “How emails relate”, “Outcomes”, “Check windows”, “Watch period and corrections”, and “Credits and refunds” independently govern payment finality, outcomes and windows. Product 07 “The combined view”, subject to D-005, supplies the money arithmetic.

## S-72 — Receipt membership and outcomes

C18-4a–g and C4/C5/C6 paragraphs 1–3 resolve the blind pass's uncertainty about precedence and card kind. For the rows marked **group Ask** below, the exact result is R9.ask, relation `other_accepted`, ordinary binding owner, `another_payment_email`, zero host payment IDs, and empty changes and effects. Lists of keys are projected only when a card exists.

| Case | Final result and grounds |
| --- | --- |
| A / 4a | Live C123 on att-l at N precedes the amount-only att-w. Same-payment attachment to att-l, no extra transfer or question. |
| B / 4b | Group Ask on O, [att-l,att-w], [O,N]. Distances 4 and 2 days. Nov 6 remains first under both renamings and either array order. |
| C1 / 4c | Correction to both passes. Sole live att-l fits at distance 4 on O, but the 10000 allocation settles O. Nov 10 is inside later open N's window. Preserved T2 later-cycle rule gives R9.ask, other_accepted on N, another_payment_email naming [att-l], payments [], occurrences [O,N], no amount change. Home O is a fallback and cannot displace the dated assignment. Retain this original row as the later-cycle discrimination case. |
| C2 / 4c | Group Ask on N, [att-w], [N]. ONLY-W names the withdrawn member. A sole withdrawn match uses ordinary ownership. |
| D / 4d | Group Ask on N, [att-w], [N]. The 2-day withdrawn match cuts off host pay-user at distance 1. |
| E / 4e | Exact ended att-f alone. Nov 4 exceeds Nov 3, giving R9.ask, failed_after, receipt_after_return, existing_attempt att-f on O, [O]. |
| F / 4f | Group Ask on O, [att-f,att-w], [O,N]. Withdrawn at distance 3 and no live match adds the T3 attempt at the inclusive distance 5. Its end date does not control this group. |
| G1 / 4g | Both live MULTI members make a group Ask on O, [att-a,att-b], [O,N], in either order. |
| G2 / 4g | Exact ended/withdrawn group Ask on O, [att-f,att-w], [O,N]. The withdrawn member fixes the relation. Amount-only att-extra stays outside. |
| H1–H3 / 4g placement | H1 group Ask on N, [att-a,att-b], [N]. H2 selects the same two members but has no anchor or owner, and no lower-tier action for att-l. H3 group Ask on retained O, [att-a,att-b], [O,N]. All requested permutations preserve these values. |
| I / C3 | No paid operand, no number, no attempt/host match. Received-only display can use 10000 due cents ($100.00) and due-label. Ask with no changes, effects, named matched payments, payment creation or reminder hold. |

**Supplemental C1 attachment control (synthetic, C18-4c).** Starting from the unchanged original C1 input, move only att-l's live 10000-cent allocation and last-held key from O to N. Keep home O, the two original host rows and dates, their window starts, the Nov 6 accepted attempt date, the Nov 10 receipt date and all other fields. Nov 10 − Nov 6 = 4 days, 10000 paid cents equal the recorded amount, and neither has a conflicting number. N is the latest listed cycle; there is no later open cycle than the matched N that could trigger A29(4). The known attempt has its own key, so home O is not used. Expect R9.same_payment, same_payment, existing_attempt att-l on N, receipt evidence attached to att-l, no another_payment_email, no new attempt, allocation, transfer or settlement. Combined O/N remaining stays 10000/0 cents; existing allocation and counted amount stay 10000 on N. Replay must preserve that single financial transfer.

**I's corrected placement.** The writer counted the two host rows labeled open. On O, the inherited accepted att-l has a live 10000 allocation against 10000 owed, giving zero combined remaining, no flags and a settled combined cycle. On N, att-w's reversed allocation counts zero, leaving 10000 open. Both opening dates have passed. Under 03's open-cycle placement applied to effective bill state, the unpaid destination is N, the supplied home, and there is no two-open-cycle choice. Section 4 “New payments” of S3-DESIGN-NOTES explicitly defines open as combined not settled and host not canceled; A16(1) applies that open-cycle criterion to receipts. Therefore the result is relation new, single-owner R9.ask on N, non-picker occurrences [N], and displayed due-label only. A29(4) separately gives C1 its later-cycle question. These are data/oracle conflicts, not a policy gap.

## S-73 — Failure dates, clocks and ordinary receipt outcomes

C18-5a–g and C4/C5/C6 paragraph 4 decide the failure relation. A failed_after receipt asks with receipt_after_return and empty changes/effects. A failed_on_or_before receipt is R9.kept_as_evidence with no card, payment or settlement. Report IDs in the input distinguish pieces of evidence and never enter the payment lists.

| Case | Failure dates checked against the receipt, outcome and ownership |
| --- | --- |
| A / 5a | Nov 10 exceeds Nov 8, although on/before Nov 12. Both reports fit, failed_after, ordinary N, attempts/payments [], card [N]. |
| B / 5b | Nov 10 ≤ Nov 10 and Nov 12. Keep as evidence, ordinary N, no payment IDs. |
| C / 5c | Oct 5 exceeds Oct 2 but precedes Oct 9. Exact ended [att-a,att-b], failed_after, ordinary O, [O,N]. Effective dates Oct 1/2 fix the order under renaming. |
| D/D2 / 5d | att-f fits by 4 days; report Oct 3 fits by 2. Date lists [Oct 10,Oct 3] and [Oct 3,Oct 3] both fail the all-dates test. One existing_attempt att-f on O, [O]; no synthetic second payment. |
| E / 5e | Return first, sole accepted a1. O owed 10000, counted 10000, remaining 0 before. After set_attempt_status failed ended Oct 10 and reversal, counted 0 and remaining 10000. Reopen, payment_reopened high, no hold. Receipt Oct 12 fits failed a1 at distance 4 and the same email's return at distance 2. Both supply Oct 10; one existing_attempt a1 O, failed_after, [O], receipt changes/effects []. Stable identities and either order reproduce both decisions. |
| F1/F2 / 5f(i–ii) | Oct 10 ≤ Oct 14, number C1. Ordinary O, no attempt/payment IDs, evidence, no new attempt or settled cycle. F2's current return is available when the receipt is decided under the product's role order, in all four order combinations. As a verified unmatched return on an open cycle it takes the open-cycle Alert path under 03 outcome 6; C18 does not specify all its representation fields. |
| F3/F4 / 5f(iii) | f1 fits at distance 1 and number-linked report stays in the same tier. [Oct 12,Oct 8] gives failed_after; [Oct 12,Oct 14] gives evidence. Both existing_attempt f1 O. Only the first has a card, [O]. |
| F5 / 5f(iv) | C2 clashes with C1, blocking both report routes. Relation new. O opened Sep 16, N opens Oct 17 after the Oct 10 receipt. Sole O, eligible signer and paid locator, prior recorded binding payment, equal 10000, no other accepted payment. Under the stated eligible receipt interpretation, R9.auto creates one accepted reported C2 payment, allocates 10000 to O, silent payment_confirmed. Combined remaining O 0, N 10000. |
| G1–G4 / 5g | Both exact IDs [att-a,att-b] survive. Oct 5 exceeds the Oct 2 end in G1/G3/G4. G2's absent end independently defeats the all-dates test. G1/G2 Ask on N with [N]. G3 has no anchor/owner and excludes the report. G4 uses retained O and projects [O,N]. |
| H/H2 / C3, 5f | Due 10000 plus balance 7000 leaves the correction operand undefined. H's C1 number still links; Oct 10 ≤ Oct 14, report-only O, kept as evidence. H2 loses the number and has no amount route. Same new-receipt Auto and balances as F5, this time with receipt C1. Both lawful 10000 writes in F5/H2 use the receipt's paid amount. |

**Chronology and supporting inputs.** A/B supply a Nov 12 15:00Z observation to a call clocked Nov 10 15:00Z. F1, F4, F5, H and H2 supply an Oct 14 report to an Oct 10 clock. G3 also supplies an Oct 9 report to an Oct 5 clock, regardless of its exclusion by the earlier tier. Several ended-attempt cases have reversal audit timestamps Oct 15 later than the default decision clock. These are usable constructed pure snapshots. They are not chronological producer reproductions. For a recorded-history test the decision/replay capture must occur at or after all observations it includes. The receipt's original effective, sent and observed times can remain unchanged when later decisions use it. Do not add an as-of filter to C18 or move an effective date to make the snapshot chronological. F2 already uses a later clock (Oct 15) for the Oct 14 observation. Rule 35 in the S3 design notes establishes Auto from the supplied pure-engine facts in F5/H2. No additional synthetic provenance field needs to be invented.

## S-74 — Credits and projections

C18-6a–i and C4/C5/C6 paragraph 5 control accepted email members. With next window Nov 1, the Oct 20/22 watch ends are Nov 3/5, so both include Oct 27. Each Ask and Ignore has changes [] and effects []. Exact matches do not need the amount route. Single email members have existing_attempt ownership; multiple placed email members use ordinary ownership and matchesPayment true.

| Case | Final credit result |
| --- | --- |
| A/B / 6a–b | Ask [a1,a2]. A anchors O and projects [O,N]. B anchors N and projects [N]; keyless a1 remains named. |
| C/D1/D2 / 6c–d | C and D1 Ask only a1 on O, [O]. C cuts off a2 by number; D1 has one amount/watch fit. D2 home-only O, Ignore. |
| E/F / 6e–f | E Ask on N, both exact IDs, [N]. F's keyless exact pair exhausts the email search; no host payment, home O, Ignore. No retry against a3. |
| G1/G2 / 6g | Both Ask [a1,a2]. G1 anchors K, projects [K] once; G2 anchors O, projects [O,N]. Host omission and reversed allocations leave retained keys intact. |
| H1/H2 / 6h | H1 terminal accepted host pay-h alone on O, Ask [O]. H2 placed a1 alone on O, Ask [O], no host IDs. These say nothing about ended host entries. |
| I/J / 6i | I Ask [a0,a1,a2] on O with [O,N] in all 6 × 2 orders. J gives two nonnull binding interpretations sharing O, one home-only, hence several-owner Ignore, no picker, both orders. |
| K/L / C3, 6d | K lacks credit-meaning cents and a number, with no credit amount/provenance to display. L is three days past Nov 3. Both Ignore. |

| Case | Corrected projection and host selection |
| --- | --- |
| P1 / 7a | Nov 3 is within both Dec 1 watch ends. Reconcile, which_payment_failed, attempts [att-email], payments [pay-user], options O/N, occurrences [O,N], proposal candidates equal the owner options. A link-several correction is a non-picker. |
| P2 / 7b | **Correction to blind review** — two binding interpretations trigger the several-owner Ask, but their identical bill/cycle choice renders **one T option, one distinct candidate key and occurrences [T]**. Keeping two selectable choices was wrong. Neither a second occurrence nor Auto follows from deduplication. |
| P3 / 7c(i) | 3- and 1-day equal amount fits. Group Ask as in S-72 B, ordinary O, [a1,a2], no host payments, [O,N]. |
| P4 / 7c(ii) | 3- and 1-day equal host fits. A30(2) and A31(2) give R9.ask, other_accepted, another_payment_email, ordinary unit O, attempts [], payments [pay-n,pay-o], [O,N], no transfer, overlay or allocation. |
| P5 / 7c(iii) | Oct 14/20 watches end Nov 1/3. Credit Ask, refund_matches, unit O, attempts [], payments [pay-n,pay-o], [O,N], unchanged money. |
| P6 / 7d | One host identity [pay-shared] in both host rows, project [O,N] in both row orders. C7 states output deduplication, not how to choose an underlying host record or perform a correction to duplicated topology. |
| P7 / 7f | Sole scheduled a-s, receipt one day later, reversed K, K settled. Two-cycle picker names a-s and has option keys and occurrences [O,N]. K is outside the offer. |
| P8 / 7e | Suspended a-d on K. displaced_payment picker names a-d, offers/projects [O,N], stamps revision 4 and fp-O/fp-N. No K or cycleRevision stamp; no move until answered. |

For P4/P5 the acceptance identifies O as the prior unit. Notes A31(3) gives stable host entry order by paid date then ID, and stable occurrence order. pay-o is earlier in both cases even though the sorted named-ID projection starts with pay-n. Both entries survive; neither host order nor a lexical first ID selects a unique transfer. P6 is intentionally a projection check. Neither the exact correction/card reason there nor an ended-host matching rule is required to verify it. These are bounds of the contract, not missing host input for the tested projection.

**Replay and residuals.** With fixed captured inputs and verdict, compare full memberships, outcomes, IDs, option/occurrence sets and applicable stamps under the requested permutations. Copy-free evidence and unanswered Ask do not create money; an attachment can write evidence, and evidence-only monitoring remains unasserted as in FIXTURES-A. C18 covers typed allocation-free/retained states without claiming ordinary producers emit them. Correct S-72 C1's fixture or its expected result and I's expected placement. Distinguish constructed clocks from chronological histories when transferring the failure cases to tests. No new group, credit or projection policy is needed.
