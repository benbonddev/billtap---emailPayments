# Blind review B: S-85a to S-85d

Worked by hand from `rules/` and `in/` only. No engine code was run and no other folder was opened.

**How to read it.** Cents. `K 0` = one figure, settled. `K 0..10000` = two figures, not settled, that month asks (card `balance_check`, reminder on). `K 10000` = one figure, owed, no question. FV = same on both kinds. A listed month that is not named has nothing on it, or is settled at 0. "gone" = rule 13, "moved out" / "carried in" = rule 14, "itself" = the statement read by itself (rule 3), "far" = more than five days before. **LOW** = below what the biller is owed although an email said so. **NS** = not settled by the rules or inputs. Unless a row says otherwise, the orders it lists must agree, and every reading here is worked in date order, so they do.

General points used throughout
- A return after the user's skip leaves the skip standing (rule 14, "whichever of the skip and the return is first"). A past-due figure read after a skip reopens the month (03 rule 6; rule 9's "the user skips October again").
- A due-date-only email that repeats the amount a real reading still rests on asks nothing. The same repeat with no date at all is read both ways (rule 9).
- On kind V a payment of an older month explains nothing where no statement gave that month's amount (rule 13), so an extra on K may have gone there.

## (58)
| Row | Result | Working |
| --- | --- | --- |
| 58-01 | K 0..10000 FV, either return | S1 less the one that stands = 0. Refund held by no figure, return not made good: +10000 |
| 58-02 | K 0..10000 F | Same on BillTap's 10000. No payment is larger, so rule 6 adds nothing |
| 58-03a | K 0..10000, all runs | $0.00 of Nov 1 without the refund leaves credit 10000, with it credit 0. Return: 0 or 10000 |
| 58-03b | K 0..10000; N 0 | Same two readings; also N's statement is a later word and the credit may be gone. Not more than 10000 |
| 58-04 | K 0..10000 FV | C's decision: Ask (amount equals p2, which stands), `note_credit`, and the balance card 0/10000 **in place of** "Is K still paid?". Event: NS, `payment_needs_review` medium by "any other claim"; the list there names statement, notice, receipt, not a credit |
| 58-05 | K 0..4000 FV | C fits no payment: Ignore, `R4.credit.ignore`, `note_credit`, balance card 0/4000 beside it. Event NS as 58-04 |
| 58-06 | K 0 | No return: refund moves nothing; its own card. Truth 0 |
| 58-07 | K 0 **LOW** by 10000 | Refund alone (MN-13, accepted limit). Its own card asks |
| 58-08 | K 0 | Ignore. 20000 - 4000 still covers |
| 58-09 | K 0 | Other payment covers: Correct (MN-04). No later word |
| 58-10 | K 0..4000 | Refund 4000 on the higher figure |
| 58-11 | K 0..8000 | Two refunds |
| 58-12 | K 0..8000 | No number: each email counts |
| 58-13 | K 0..4000 | One number, one refund |
| 58-14 | K 10000..13000, with and without S1 | Nothing stands: 10000; +3000 refund. Biller 13000. Without S1 rule 6 is not used: K does not read paid |
| 58-15 | K 0 | 10000 - 20000 + 10000 = 0 |
| 58-16 | K 0 | Made good on Oct 25: paid now = most paid, refund does not count |
| 58-17 | K 0 **LOW** by 2000 | Made good before the refund, so a refund alone |
| 58-18 | K 0 (**LOW** if the unverified email is true) | Unverified credit is never kept. Accepted limit |
| 58-19 | K 0..10000; N 0 | Credit 10000 at Oct 20 may be gone to N |
| 58-20 | as 58-19 | Same figures. Read last: N's email leaves K 0..10000, `payment_needs_review` medium if new |
| 58-21 | K 10000..13000; N 7000 | Credit 3000 at Oct 20, gone or not. Biller 13000 + 7000 = 20000 |
| 58-22 | K 0..10000; N 4000 | Credit 10000 or 6000; all gone: 10000. Biller 10000 + 4000 |
| 58-23a/b/c | K 0..10000 each, either return; N 8000 / 10000 / 12000 | N's amount makes no difference (rule 13) |
| 58-24 | K 0; N 10000 | Answer $0.00. N showed no fall, so nothing carried in |
| 58-25 | K 10000; N 10000 | At the answer: credit used by p1's return, so credit 0; p2 back: 10000. Biller 20000 in all |
| 58-26 | K 10000; N 10000 | The answer is the balance |
| 58-27 | K 0; N 10000 | Exactly the answer's amount, three days later: pays it |

## (59)
| Row | Result | Working |
| --- | --- | --- |
| 59-01 | V 0..5000; F 5000 | V: far payment (7 days) in or not. F: 10000 - 5000 = 5000, what is left |
| 59-02 | V 0; F 5000 | V: only one, within five days, exact: taken as the payment of it (stated limit; may be too low). F: what is left |
| 59-03 | V 0..5000; F 5000 | V: Oct 5 repeats 5000 and leaves the payment out: in or not. F: payment already counted, 5000 accounted |
| 59-04 | K 0..3000 FV | 10000 - 10000 is not 3000; payment five days before, not exact: in or not |
| 59-05 | K 0 FV | F: own amount, no near payment in it. V: exact and near. Stated limit |
| 59-06 | K 4000 | 10000 - 6000 = 4000 = the notice: the later payment is in it |
| 59-07 | K 0..500 | Nothing accounts for 500; payment not exact, may be in already |
| 59-08 | K 0 | 10000 = notice with none in it; paid Oct 24 |
| 59-09 | K 0 | As 59-08: accounted, so the 11000 is not in it |
| 59-10 | K 6000..11000 | 11000 not accounted; 5000 comes off, or is in it already |
| 59-11 | K 10000 FV | $0.00 as of Oct 8 counts p; back Oct 12. V: bill = 10000 by rule 7 |
| 59-12 | K 0..5000 F | Rule 6: bill 10000 or 15000; 10000 stands |
| 59-13a | K 0..5000 | Bill 10000: credit 15000, return 15000: 0. Bill 15000: credit 10000: 5000 |
| 59-13b | K 0..15000; N 0 | Later word: all credit gone, then 15000 back: 15000 in either bill |
| 59-14 | K 0 in all three; N 0 | No return: rule 6 changes nothing |

## (60)
| Row | Result | Working |
| --- | --- | --- |
| 60-01 | K 10000 | Payments far (6 days): 0. With the refund 10000: settles it |
| 60-02 | K 0 | Oct 15 pays it |
| 60-03 | K 0..7000 | Alone: 10000 - 3000 = 7000 with the Oct 4 payment left out (in or not). With refund: 7000 counting both |
| 60-04 | K 10000 | Refund accounts, payments alone do not |
| 60-05a | K 4000 | 10000 - 10000 + 4000 |
| 60-05b | K 4000 | Same, payment near and in it |
| 60-06 | K 0 **LOW** by 4000 | Refund alone, accepted limit |
| 60-07 | K 0..10000 | Oct 8: payment far, itself 10000, or not posted yet 0. Refund told after gives 4000, does not fit |
| 60-08 | K 0 **LOW** by 4000 | Mere reminder of S1's amount; refund gives 4000, not 10000. Refund alone |
| 60-09 | K 10000 | As many refunds as fit: both. 10000 - 16000 + 16000 |
| 60-10 | K 1000 F | 10000 - 13000 + 4000 = 1000 |
| 60-11 | K 0..1000 V | No amount known: payment in or not |
| 60-12 | K 0..4000 | q back, less paid than before: +4000 |
| 60-13 | K 0..4000 | $0.00 of Oct 6 counts the first payment; refund and return both after it |
| 60-14 | K 0..10000 | As 60-12 with 10000 |
| 60-15a | K 0..10000 | $0.00 with credit 10000 or, with the refund, 0 |
| 60-15b | K 0..10000; N 0 | Same, and a later word |
| 60-16 | K 4000..10000 | 10000 - 6000; +6000 refund |
| 60-17 | K 0..4000 | Refund after the return counts the same |
| 60-18 | K 10000..13000 | 3000 is not the returned amount, so it counts |
| 60-19 | K 0..10000 | Exact amount of a's return, but 20000 stood then, so it counts |
| 60-20 | K 10000..15000 | Nothing stands; +5000 |
| 60-21 | K 0 **LOW** by 2000 | Made good before the refund: refund alone |
| 60-22 | K 0..10000 | No amount: the largest payment |
| 60-23 | K 0 | No return. 20000 - 10000 covers |
| 60-24 | K 0..4000 | Same number |
| 60-25 | K 0..8000 | Two emails, no number |
| 60-26a | K 0 | Return and refund dated by the $0.00 of Nov 1: both in it. Any open card is withdrawn |
| 60-26b | K 0; N 0 | Same; returned before the first later word |
| 60-27 | K 0..10000 | "Nothing due" with credit 10000, or 0 with the refund in it |
| 60-28 | K 6000 | 10000 - 6000 + 2000 |
| 60-29 | K 0 | Exact payment after it |
| 60-30 | K 4000 | The answer holds the refund |
| 60-31 | K 10000 | Return told again; nothing else stood |
| 60-32 | **NS**: 6000..10000 by rule 12, or 6000 | Rule 12: a refund of the returned amount counts "as far as other payments stood then": 4000 stood. The limit "A refund told as a return is" says it adds nothing where the bill was not paid beyond its amount. The two texts disagree here. I read rule 12 first |
| 60-33 | K 0..10000; N 0 (**LOW** by 10000 on N, its own card asks) | Refund is N's alone. K: n shows N's bill out once Oct 15 had passed; extra 10000 gone |
| 60-33c | K 0; N 0 (N as 60-33) | n on Oct 8, before K's due date: no later word by Oct 12 |
| 60-34 | K 0..10000; N 0 | Nov 2 is within five days of N's Nov 1 statement: extra 10000 may be in N. Biller: K 10000 |
| 60-35 | K 0..10000; N 10000 | Same without N's $0.00 |
| 60-36 | K 10000..13000; N 7000 | Extra 3000 gone. 20000 in all |
| 60-37 | K 10000..11000; N 8000 | Extra 1000 gone |
| 60-38a | F 0..10000; V 10000 | Rests on a $0.00: far payment is in the first statement, so b's return is owed. F: own amount, "counts none" is real beside it: credit 10000 |
| 60-38b | F 0..10000; V 10000; N 0 | Same; V has no credit to lose |
| 60-39 | K 0 F | Notice = BillTap's amount, none in it; 10500 pays it |
| 60-40 | K 0 F | Same from S1 |
| 60-41 | K 0..11000 F, both runs | 11000 not accounted; 11500 not exact, may be in it |
| 60-42 | K 0..10000 FV | Rule 10: may be the returned payment entered again |
| 60-43 | K 1000 FV | Other amount: a real payment |
| 60-44 | K 0 FV | Dated after the return |
| 60-45 | K 0 | a ended as of Oct 8; the refund no longer counts beside it |
| 60-46 | K 10000 | Nothing stands; refund not added again |

## (61)
| Row | Result | Working |
| --- | --- | --- |
| 61-01 | K 0..10000; N 1000 | Extra 10000 gone |
| 61-02a/b | K 10000..13000; N 8500 / 10000 | Extra 3000 gone |
| 61-03 | K 0..10000; N 10000 | same |
| 61-04a/b | K 0..10000; N 10000 / 2000 | N's second statement stands by itself; no past-due line, so K keeps its question |
| 61-05 | K 0..10000; M 0; N 10000 | M closed by the $0.00 past due; M or N may have the extra, 10000 at most |
| 61-06 | K 0; M 0; N 10000 | No return |
| 61-07 | K 10000..20000; M 0; N 10000 | Nothing stands. M's 10000 may be in b. Biller 20000 for M and K |
| 61-08 | F: M 10000..20000; V: M 20000; K 0; N 10000 | F: extra 10000 may have paid K. V: under the $0.00 the bill was 20000 (rule 7), if the $0.00 past due counts for M too. If it does not, V as F: that point is **NS**. K's $0.00 stands by itself |
| 61-09 | K 10000; M 0; N 10000 | No credit; M's fall is covered by nothing |
| 61-10 | K 0..10000; M 0; N 10000 | as 61-03 |
| 61-11 | K 10000 | A notice counts every payment dated by it; raises 0 to 10000 |
| 61-12 | K 0 | 10000 with nothing taken off = notice, so 10500 is not in it |
| 61-13 | K 0 | 10000 - 3000 = 7000 = notice; 7500 pays it |
| 61-14 | K 0..4000 | Refund after a return not made good |
| 61-15 | K 4000 | The notice is the newest figure and holds the refund |
| 61-16 | K 14000 | 4000 holds the refund; a back: +10000 |
| 61-17 | K 0..10000 | With the refund: 10000. Without: as 67-01, 0 or 10000 |
| 61-18 | K 0 (**LOW** if the refund was this bill's; the user said "Still paid") | No figure, no return |
| 61-19a | A 0..10000; B 10000 | `shared`: with and without on A. B had no payment, so nothing can have gone back |
| 61-19b | same | C: Ignore, `R4.credit.ignore`, `note_credit` shared on both, balance card for A 0/10000 beside it, no refund card |
| 61-20 | A 0; B 10000 | No return |
| 61-21 | A 0; B 10000 | Made good |
| 61-22 | A 0..10000; B 10000 | With: 10000. Without: 0 or 10000 |
| 61-23 | A 10000; B 10000 | A's own refund settles it |
| 61-24 | N 0..10000; K 0 | Nov 10 leaves p out: in or not; K fell 10000 with no payment of its own. Biller: N 10000 |
| 61-25 | N 10000..20000; K 0 | p back: both readings +10000. Biller 20000 |
| 61-26 | N 4000..10000; K 4000 | same with 6000 |
| 61-27 | N 10000..16000; K 4000 | Biller 20000 in all |
| 61-28 | N 10000..20000; K 0 | u within five days after Nov 10 may have paid K, then came back |
| 61-29 | N 10000..16000; K 4000 | same with 6000 |
| 61-30 | N 10000; K 0 | First statement holds the fall only with payments dated by it: p is after it |
| 61-31 | N 10000; K 0 | K's fall explained by the entry of Nov 2 |
| 61-32 | N 10000..20000; K 0 | p by the first statement: may have paid K |
| 61-33 | K 0..4000; N 7777 | p, two days after N's statement, may have been in N's bill by then. (Some doubt: this rests on rule 13's "by the figure a reading rests on", since 4000 is less than the bill) |
| 61-34 | K 0; N 7777 | Six days after, and it no longer stands |
| 61-35 | N 0..10000; K 0 | $0.00 by K's extra (n is spare), or by n |
| 61-36 | N 10000; K 0 | No extra on K: the $0.00 needs n |
| 61-37 | K 0 | Dated on the day of the return, not before it |
| 61-38 | K 0..3000 | q counts as once paid; back the same day; refund +3000 |

## (62)
| Row | Result | Working |
| --- | --- | --- |
| 62-01 | K 0..6000; N 9000 | q was extra and N fell by it. Biller 6000 + 9000 |
| 62-02 | F 0..10000; V 10000; M 0; N 10000 | Rests on a $0.00: the far Sep 20 payment is in S1, no credit: 10000. F: "counts none" is real too: 0. Biller 10000 (Sep 20 paid M) |
| 62-03 | K 0..10000; N 12000 | gone |
| 62-04 | K 0..10000, both runs; N 10000 | Nov 12 is within five days of Nov 8, so it may have been made by then: 20000 extra, 10000 stays owed |
| 62-05 | K 0; N 10000 | Nov 14 cannot: makes up for the return |
| 62-06 | K 0..10000; N 10000 | Nov 6 within five days of Nov 1 |
| 62-07 | K 0; N 10000 | Nov 8 is not |
| 62-08 | K 0; N 10000 | Returned before the first later word |
| 62-09 | K 0 | N not due yet |
| 62-10 | K 0..10000; N 10000 (unread) | N's due date Nov 15 is the later word |
| 62-11 | K 0 | Nov 21 makes up; a due date has no five days |
| 62-12 | K 0..10000; N 0 | N's bill was out once Oct 15 had passed |
| 62-13 | K 0..10000 FV; N 0 | same |
| 62-14 | K 0..10000; N 7000 | same |
| 62-15 | K 0..10000; M 0 | Far payment in or not; M fell 10000 with no payment |
| 62-16 | K 1000..6000 | 6000 not accounted; 5000 comes off or is in it. S1 is older than the notice and no longer sets a floor |
| 62-17 | K 0..6000 | Both come off: 0. Both in it (4000 left): 6000 |
| 62-18 | K 0..6000 | Same figures in this order |
| 62-19 | N 9000, read, confirmed | |
| 62-20 | N 9000 only | Z has nothing read, is not due, and is not the next month |
| 62-21 | N 9000 only | M is paid |
| 62-22 | K 0..10000. Names M and N, both `unread`, no amount | V: nothing says either bill; both have come due |
| 62-23 | Oct 14: none. Oct 20: N 10000, `unread`. K 0 | N is named once K's due date has passed |

## (63)
| Row | Result | Working |
| --- | --- | --- |
| 63-01 | K 0..10000; N 0 | The receipt has only its sent day, Nov 10: within five days of N's Nov 8, so it may have been made by it |
| 63-02 | K 0..10000; M 0 | A skip keeps no day: M may have taken the extra |
| 63-03 | K 0..1000; M 0 | M was 1000..11000; "nothing due" on Oct 7, below the least: 1000 may have come from K |
| 63-04a | K 0..10000 FV; M 0 | M open until Oct 5; the Oct 6 payment may have been made by it |
| 63-04b | F 0; V 0..10000; M 0 | F: M closed Sep 20. V: M's amount unknown, its payment explains nothing |
| 63-05 | K 0..10000 in all four; N 8000 (2000 paid) or 7000 (3000 paid) | Any payment of N shows its bill out since Oct 15 |
| 63-06 | K 0..10000; N 0 | Skip of N keeps no day: from Oct 15 |
| 63-07a | K 0..10000; N 10000, 2000 scheduled (Notice) | Notice sent Nov 8 |
| 63-07b | K 0..10000; N 2500 by 07 step 4 (**NS** whether a minimum alone stands for the bill: NOTES A28 (3) says not for a card tracked by its balance; then 10000) | Statement day counts whatever its amount |
| 63-08 | K 0; N as 63-07b | Returned before Nov 8 |
| 63-09 | K 0..10000; N 10000 | A scheduled payment answers a bill out before it: from Oct 15 |
| 63-10 | K 0; N 10000 | Before Oct 15 |
| 63-11 | **NS**; I read K 0..10000 | Rule 13 lists "the user's word that closed it" and "a skip, here or in BillTap". It does not name a cancellation. If canceled is not a later word: K 0 |
| 63-12 | K 0 | A canceled occurrence of K's own month is no other month |
| 63-13a/b | K 0..10000; N 10000 | Nov 8 payment stands and was extra on its own day |
| 63-14 | K 0; N 0..10000 | K's extra (Nov 2, within five days) may have made N's $0.00 |
| 63-15 | K 0; N 10000 | Nov 7 cannot |
| 63-16 | K 4000 | 0 + 10000 back = 10000 = the notice; 6000 comes off |

## (64)
| Row | Result | Working |
| --- | --- | --- |
| 64-01 | K 0..10000 | Far payment (9 days) in or not |
| 64-02 | K 0..10000 | Six days |
| 64-03 | K 0 | Five days: near, own amount, not in it. Stated limit |
| 64-04 | K 6000..10000 | 4000 far, in or not |
| 64-05 | K 0 | Oct 12 pays either way |
| 64-06 | K 0..10000; M 0 | Far payment in or not |
| 64-07 | After Nov 13: K 0, N 0..10000. After Nov 20: K 0..10000, N 0..10000. FV | a back and K answered: what N had from K may have ended. b back after the answer: credit at the answer 10000 or 0 |
| 64-08a | K 0..10000 | Moved due date: from Oct 15 |
| 64-08b | K 0 | N due Dec 10, no word yet |
| 64-09 | N 4000..10000; K 4000. N's card names K 4000, confirmed | as 61-26 |
| 64-10 | K 0..10000; N 10000 | Nov 3 may have been made by Nov 1: 13000 extra gone, 10000 back. Card: K, 0 / 10000, payment a; Nothing due, Enter balance, Check later; names N 10000 |

## (65)
| Row | Result | Working |
| --- | --- | --- |
| 65-01 | K 0..10000; N 10000 | b stands and was extra on its own day |
| 65-02 | K 0; N 10000 | b does not stand and was not there on Nov 8. 10000 owed in all, on N |
| 65-03 | K 0; N 10000 | b makes up for a |
| 65-04 | K 0..10000; N 10000 | c was extra on Nov 15 |
| 65-05 | K 0..8000; N 0 | e stood after Oct 15 |
| 65-06 | K 0; N 0 | Returned Oct 14 |
| 65-07 | K 0; N 0 | Never more than one stood |
| 65-08 | K 0; N 0 | First later word Nov 8, after the return |
| 65-09 | K 0; M 0 | M closed Sep 20 by its own payment, its amount known |
| 65-10 | K 0..10000; M 0 | M closed Oct 1 by nothing of its own; Oct 3 and 5 within five days |
| 65-11 | K 0..10000 (refund). Nov 11: N, `unread`, F 10000, V no amount. Oct 15: none | On Oct 15 K's due date has not passed |

## (66)
| Row | Result | Working |
| --- | --- | --- |
| 66-01 | K 0..10000, both orders; M 0 | S1 comes after the payment: it may hold it, with M's 10000 taken from it |
| 66-02 | K 0; M 0 | Payment after S1; biller never said M was owed |
| 66-03 | K 0; M 0 | M paid |
| 66-04 | N 0..10000; K 0; M 10000 | Nov 12 leaves the Nov 9 payment out |
| 66-05 | K 0..10000; N 0; M 0 | `settled` says the bill was 10000; p was extra, seven days off, so rule 13 not 10 |
| 66-06 | K 0..10000; M 10000 | Refund |
| 66-07 | K 0..10000; M 10000 | Rule 10: may be the same payment |
| 66-08 | K 0; M 10000 | Settled a little short (DD-45) |
| 66-09 | K 0..10000; M 0 | M fell 10000 on Oct 22 with no payment of its own |
| 66-10 | K 0; M 0 | Explained |
| 66-11 | K 0..8000 | N's payment of Nov 12 still shows its bill out before it |
| 66-12 | K 0..10000; M 0 | Skip of a month the biller had past due |
| 66-13 | K 0..6000; M 0 | Held only with the payments dated by Oct 10: 10000 - 4000 |
| 66-14 | K 0..10000; M 0 | None in: 0. Far one in: 4000. Moved, all in: 10000 |
| 66-15 | K 0..8000; N 0; M 10000 | M still shows as owing |
| 66-16 | K 0..10000; L, M 0 | L's skip keeps no day; M is not shown clear by the biller |
| 66-17 | K 0; M 0 | A month not listed takes its question with it (B3) |
| 66-18 | K 0..10000; N 0..10000; M 0 | Each statement comes after its payment |
| 66-19 | K 0; N 0; M 0 | K shown clear by the answer: M's skip is over |

## (67)
| Row | Result | Working |
| --- | --- | --- |
| 67-01 | K 0..10000. Card 0/10000; `payment_needs_review` medium, not `payment_reopened` | Six days: in it (10000), or not posted yet (0) |
| 67-02 | K 0..10000, same card and event | Accounted with the payment left out: in or not |
| 67-03 | K 10000, both. No second card: the first is withdrawn, no event | The reading that owes 10000 accounts for Oct 14; the others fall away |
| 67-04 | K 0, both dates | Mere reminder |
| 67-05 | K 0..10000, either order. Kept: Oct 1 10000 and Oct 8 10000 printed; the `sent` entry gives way | as 67-01 |
| 67-06 | K 0 | Same statement again |
| 67-07 | K 0; N 10000 | $0.00 drops the reading that owes |
| 67-08 | K 3000 | Neither reading fits; itself, payment far |
| 67-09 | K 10000..20000 | Both stay, +10000 |
| 67-10 | K 0 | Exact payment after it |
| 67-11 | K 0..10000 | Oct 6 in or not |
| 67-12 | K 3000..10000 | Neither posted: 3000. Both in: 10000. (6000 and 7000 between) |
| 67-13a | K 0 | |
| 67-13b | K 0 | |
| 67-14 | K 0..10000 | Payment of the statement's very day |
| 67-15a | K 0..6000 | 10000 - 4000 = 6000, Oct 6 left out |
| 67-15b | K 0..6000 | 6000 was never shown before, so no reminder |
| 67-16 | K 0..10000. Card 0/10000; `payment_needs_review` medium | An amount before the last: may be a new charge; both payments far |
| 67-17 | K 0..10000 F | Same against BillTap's amount |
| 67-18 | K 4000..10000 | |
| 67-19 | K 10000 | 4000 + 6000 = 10000 accounts |
| 67-20 | K 0..10000 | Reminder once more after the answer: no reading leaves 10000 |
| 67-21 | K 10000; `payment_reopened` high, no card | Dated after the answer: the biller's newer word |
| 67-22 | K 0 | Repeats the answer's amount: a reminder |
| 67-23 | K 0..10000 | After the $0.00 no reading leaves 10000 |
| 67-24 | K 10000 | Accounts |
| 67-25 | K 0..10000 | Itself or p in S1: 10000. Oct 6 not posted: 0 |
| 67-26a | F 5000; V 5000..10000 | V: bill 10000 to 15000 |
| 67-26b | K 5000 FV | Accounts in the 5000 reading |
| 67-27 | K 4000 | New amount, itself; the return is in it |
| 67-28 | K 4000 | 10000 - 6000 |
| 67-29a | K 3000 | Itself; t far, in it |
| 67-29b | K 13000 | +10000 |
| 67-30a | K 10000. `apply_statement` with `figuresAsOf` Oct 8, `figuresSent`, expected 10000; no window, no balance. Kept: 10000, Oct 8, `sent` (not `undated`) | rule 9 |
| 67-30b | K 10000. Expected 10000 with no `figuresAsOf`. Kept entry **NS** | The rules do not say what `note_stated` keeps with no day at all |

## (68)
| Row | Result | Working |
| --- | --- | --- |
| 68-01 | Before and after: K 1000..11000 | p (5 days) in or not; back Oct 11. The reminder settles nothing |
| 68-02 | K 0..10000 | |
| 68-03 | K 0..6000. Card from the return, 0/6000; the reminder adds none | Answer 4000 paid by the 4000. p, back within five days, may have been back already |
| 68-04 | K 4000..10000 | 4000 + 6000 = 10000. No reading leaves 4000 on Oct 10, so itself: 4000 |
| 68-05 | K 0..10000 | Refund; the reminder fits it and settles nothing |
| 68-06 | K 10000 | $0.00 of Oct 11 counts p where it stood; back Oct 13 |
| 68-07 | K 3000..13000 | p back within five days of Oct 11: may be in it already |
| 68-08 | K 0..10000 | |
| 68-09 | N 0..10000; K 1000 | K fell 9000; the first statement then holds n whole. Biller: K 1000, N 10000 |
| 68-10 | N 0..10000; K 0 | 1000 pays K's figure and explains nothing |
| 68-11 | N 0..10000; K 1000, then 0 | |
| 68-12 | N 0..10000; K 0 | n went to K or not; the reading stays under N's $0.00 |
| 68-13 | N 0..10000; K 1000 | K's own notice fell 10000 after N's figure |
| 68-14 | N 10000..20000; K 1000. N's card names K 1000, confirmed | n paid K and came back. Biller 21000 in all. (Read as "stood on the day of the fall"; if "stands" means now, N 10000, **LOW**) |
| 68-15 | N 0..10000; K 0 | |
| 68-16 | N 4000..10000; K 4000 | |
| 68-17 | N 10000..16000; K 4000 | as 68-14 |
| 68-18 | K 4000; N 4000..10000 | Notice of Nov 6: what N had from K has ended. Biller: 4000 + 10000 |
| 68-19 | N 0..4000; K 0 | Oct 30 in or not |
| 68-20 | N 10000; K 0 | Payment after the first statement |

## (69)
| Row | Result | Working |
| --- | --- | --- |
| 69-01 | N 0..10000; M, K 0 | K's payment may have paid M, so K's clearing is unexplained: N's payment |
| 69-02 | same | |
| 69-03 | N 0..10000; K 0 | Payment of the statement's own day |
| 69-04 | N 0..10000; K 1000 | |
| 69-05 | N 0; K 0 | Dated after it. Stated limit |
| 69-06 | N 0..4000; K 0 | K fell 7000 unexplained: 10000 - 13000 + 7000 = 4000; without it 0 |
| 69-07 | N 0..11000; K 0 | Itself, payment of its day in or not |
| 69-08 | N 0; K 0 | |
| 69-09 | N 0..10000 FV; K 0 | Oct 4 payment may have paid K. V: also bill 10000 to 20000 |
| 69-10 | K 0..10000 | Reminder that the refund accounts for |
| 69-11 | K 0..10000 | |
| 69-12 | K 0 **LOW** by 4000 | 4000 does not account for 10000: refund alone |
| 69-13 | K 0..10000; M 0 | M's skip accounts for the reminder |
| 69-14 | K 0..10000; M 0 | First statement: may hold it with the payment |
| 69-15 | K 0 | |
| 69-16 | K 0; M 0 | M paid by itself |
| 69-17 | N 0; K, M 0 | K shown clear Nov 4; N's payments come later |
| 69-18a/b | M, K, N 0 | Each paid by its own |
| 69-19 | Before N's statement K 0..10000. After: K 0, N 0..10000; M 0 (both variants) | The doubt moves one month on. Biller: N 10000 |
| 69-20 | K 0; N 0; M 0 | The answer ends it on Oct 3 |
| 69-21 | K 0; N 0..10000; M 0 | A skip has no day |
| 69-22 | N 0..10000; K, M 0 | M fell 10000 on Oct 9 out of K |
| 69-23 | N 0..10000; K, M 0 | K was 0..10000 after the return |
| 69-24 | N 10000..16000; K 4000 | m came back, K owed it again, q paid it and came back: 6000 once. Biller 20000 |
| 69-25a | N 0..10000; K 0 | Payment of the statement's day |
| 69-25b | N 0..10000; K 0 | same |
| 69-26 | N 0..10000; K 0 | Itself, payment of its day |
| 69-27 | N 0; K, M 0 | First statement, K explained |
| 69-28a | N 0..11000; K, M 0 | |
| 69-28b | N 0; K, M 0 | Exact, dated after |
| 69-29 | N 0; K, M 0 | K closed by its own payment; N's extra dates from Nov 1 |

## (70)
| Row | Result | Working |
| --- | --- | --- |
| 70-01 | K 0..10000; N 0 | |
| 70-02 | K 0; N 0..10000. K's card is answered; one new card for N, 0/10000 | b came back, K answered: what N had from it ended |
| 70-03 | same | Email's day stands for the date |
| 70-04 | K 10000; N 0 | The whole of b is on K |
| 70-05 | K 4000; N 0..6000 | The rest of b |
| 70-06 | K 0; N 0 | n covers it |
| 70-07 | K 0; N 0..10000 | |
| 70-08 | K 0; F: N 0..6000; V: N 0 (**LOW** by 6000 if N's bill was 10000; stated limit, no email says so) | V: no amount, 4000 is no $0.00, so no fall |
| 70-09 | K 0; N 0..10000 | The other extra is not set against it |
| 70-10 | K 0; N 10000 | No fall on N |
| 70-11 | K 6000..10000; N 6000 | Biller 16000 |
| 70-12 | K 0; N 0..6000 | Answer 6000 below the least. Biller 6000 |
| 70-13 | K 6000; N 0 | Biller 6000 |
| 70-14 | K 0..10000; M 0 | M past due on K's dated bill, then skipped |
| 70-15 | same | |
| 70-16 | same | By the notice |
| 70-17 | K 0; N 10000; M 0 | $0.00 of Nov 1 |
| 70-18 | K 0; N 0; M 0 | K answered: the skip is over |
| 70-19 | K 0; M 0 **LOW** by 10000 | M's own bill showed 10000 unpaid, but no word that it was past due. Stated limit |
| 70-20 | M 10000; K 0 | The past due after the skip reopens M (03 rule 6). In all 10000, right. If the skip were kept: M 0, K 0..10000 |
| 70-21 | K 0; N 0..10000 | |
| 70-22 | same, both runs | |
| 70-23 | K 0; N 0 | b's money counted once |
| 70-24 | K 0; N 0..10000 | |
| 70-25 | K 0; N 0 | |
| 70-26 | Z 0..10000; N, K 0 (skip and answer) | N was 0..10000, cleared Dec 1: z may have paid it |
| 70-27 | Z 10000..20000; N, K 0 | Biller 20000 |
| 70-28 | Z 0; N, K 0 (both) | N covered by n and shown clear Dec 1, after b's return |
| 70-29 | Z 0..10000; N, K 0 | |
| 70-30 | Z 0..10000; N, K 0 | |
| 70-31 | Z 0; N, K 0 | |
| 70-32 | Z 0..10000; N, K 0 | |
| 70-33 | Z 0..10000; N, K 0 | K's notice ended what N had: N 0..10000 until Dec 1. Biller: Z 10000 |
| 70-34 | Z 4000..10000; N, K 0 | N's 6000 may have come out of z. Biller: Z 10000 |
| 70-35 | Z 0; N, K 0 | N answered Nov 6, before z |
| 70-36 | Z 0..10000; N, K 0 | N answered the day after z |
| 70-37 | N 10000; Z 10000; K 0 | |
| 70-38a | K 0; N 0..10000; M 0 | k was all extra after K's $0.00 |
| 70-38b | same | |
| 70-39 | Q: K 0..10000. Then K 0, N 0..10000 | |
| 70-40 | same | Refund after the return, a stood, so it counts |
| 70-41 | K 0; N 0..10000 | Reminder fitted the refund: K was 0..10000 |
| 70-42 | K 0; N 0..10000 | |
| 70-43 | K 0; N 0 | No return |
| 70-44 | K 0; N 0 | Made good |
| 70-45 | K 0; N 0 | Answered Oct 16, before N's payment |
| 70-46 | K 0; N 0 | |
| 70-47 | K 0; N 0..6000 FV | F: 4000 + 6000 back - 4000. V: K's answer was below its higher figure, so N's extra 6000 may be gone |
| 70-48 | K 0; N 0..4000 FV | F: 10000 - 6000. V: 4000 + 6000 gone - 6000 |
| 70-49 | K 0; N 0..6000 | N's extra 6000 may have paid K by Nov 7 |
| 70-50 | K 0; N 10000 (**LOW** by 6000: C and R(b) told of it, the user answered "nothing due" for K alone) | No extra on N; the answer is not below the least |

## (71)
| Row | Result | Working |
| --- | --- | --- |
| 71-01 | K 10000, both orders | The notice; the reminder is no newer figure |
| 71-02 | K 10000 | A reminder does not retire the notice |
| 71-03 | K 0 | |
| 71-04 | K 1000 | 11000 - 10000 |
| 71-05 | K 4000 | |
| 71-06 | K 0 | Reminder |
| 71-07 | M 0..10000; K 0; N 0 | |
| 71-08 | M 0; K 0..10000; N 0..10000 (answer and skip) | Either month may have had r. Biller: one of them, N |
| 71-09 | M 10000; K 0; N 0 | r is on M |
| 71-10a | M 0; K 0..10000; N 0..10000 | The other extra is not set against it |
| 71-10b | same | |
| 71-11 | M 0; K 0; N 0..10000 | K paid by its own |
| 71-12 | K 0; M 0; N 0..10000 | |
| 71-13 | M 0; K 0..10000 | The 6000 is not set against it (biller 4000) |
| 71-14 | same | |
| 71-15 | same | biller 10000 |
| 71-16 | M 0; K 0 | |
| 71-17 | L, M, K 0; N 0..10000 | |
| 71-18 | L, M 0; K 0..10000 | m2 only; m1 was back before K's $0.00 |
| 71-19 | L, M 0; K 2000..8000 | Fall 8000, t 6000 of it. Biller 8000 |

## (34)
| Row | Result | Working |
| --- | --- | --- |
| 34-01 | K 10000 | A back; B undone counts on no day |
| 34-02 | K 10000; N 10000 | |
| 34-03 | K 10000 | |
| 34-04 | K 10000; N 10000 | |
| 34-05 | F 0, settled by B; V 0..10000. Not closed: A, which the $0.00 reflected, ended | V: bill 10000 to 20000 |
| 34-06 | K 0..10000 FV; N 10000 | gone |
| 34-07 | K 0, still closed | C is seven days after, not reflected |
| 34-08 | K 0, still closed | An undone payment is no return: the $0.00 stands by itself |

## (72)
M 0 unless said.
| Row | Result | Working |
| --- | --- | --- |
| 72-01 | K 0 | Oct 7: a in (5000, paid by b) or out (credit) |
| 72-02 | K 0..5000 | a in: 5000. a out: credit covers |
| 72-03 | K 0..5000; N 10000 | Same; all credit gone gives 5000 too |
| 72-04 | K 0..5000 | b in it with a out: credit 5000, 0 |
| 72-05 | K 0..10000 | a in: 10000. a out: 0 (or 5000 with b in it) |
| 72-06 | K 5000..15000 | a in: 15000. a out: 5000 or 10000 |
| 72-07 | K 0..2000 | |
| 72-08 | K 0..5000 | b (five days after) completes 10000 - 5000, a left out, so also itself with a in and b not |
| 72-09 | K 5000 | 10000 - 5000 = 5000 takes the later payment in, and none is left out. May be too high (stated) |
| 72-10 | K 0..5000 | Refund fits with Oct 3 alone; Oct 7 left out: in or not |
| 72-11 | K 0 | |
| 72-12 | K 0 | Every reading at most 5000; 10000 paid after |
| 72-13 | K 0..10000 F; V the same, **NS** above that | a in, refund not: 5000 - 10000 + 10000 + 5000. a out: 0. V: M's amount is unknown, so extra may be gone as well as refunded; the rules do not say whether both add (15000) |
| 72-14 | K 10000 | as 60-01 |
| 72-15 | **NS**; I read K 0..5000 | The printed 5000 stands for the day: payment in or not. The rules do not say whether the reminder of the same day is read before it (settles nothing) or after it (no reading leaves 10000: then K 0..10000) |
| 72-16 | K 0..5000 | Earlier payment counts; the one of its day in or not |
| 72-17 | K 0 | The later one is not in it |
| 72-18 | K 0..10000 | Neither posted: 0. Both in: 10000 |
| 72-19 | M 0; K 0..10000 | r may have been what K had. Biller 10000 |
| 72-20 | M 0; K 0..10000 | M's bill 20000, extra 10000 |
| 72-21 | M 0; K 0..10000 | Extra 10000 or 20000 |
| 72-22 | same | |
| 72-23 | M 0; K 0..10000 | The other extra is not set against it |
| 72-24 | M 0; F K 0; V K 0, **NS** | F: 10000 is covered by the Oct 5 payment either way. V: if the money carried in counts in rule 7's sum, the bill may be 20000 and K 0..10000 |
| 72-25 | K 0; N 0..10000 | c is taken from N's newest fall, Nov 12, only |

## (73)
M 0 unless said. All FV unless said.
| Row | Result | Working |
| --- | --- | --- |
| 73-01 | K 0..10000; N 10000 | $0.00 of Nov 1 then k back: 10000. The $0.00 again, as of Nov 8, holds the return: 0. N: 10000 with or without its repeat |
| 73-02 | K 0..10000; N 0 | N's payment comes 12 days after |
| 73-03 | K 10000; N 10000 | Sent before the return: 10000 either way |
| 73-04 | K 0..10000; N 10000 | Each may stand or fall |
| 73-05 | K 0..10000; N 10000 | Same with an undated first bill |
| 73-06 | K 10000; N 10000 | Dated past due of Nov 12 settles it |
| 73-07 | K 0; N 10000 | N's bill had shown 10000 past due and K's was 8000: the $0.00 repeats no bill, so it is new |
| 73-08 | K 0..10000; N 10000 | Nov 3 $0.00 is new. k back: 8000..10000. Nov 8 again: 0 |
| 73-09 | K 0..10000; N 10000 | Same amount as K's own bill, nothing past due: may be October's bill again. (S1 printed no past-due line; I take no line and $0.00 as the same "nothing past due", as the limit words it. If they differ, K 0) |
| 73-10 | K 0; N 15000 | New figures: the biller's word of the day |
| 73-11a | K 0; N 10000 | No older bill of K read |
| 73-11b | K 0; N 10000 | K's bill was another amount |
| 73-12 | K 0..10000; N 10000 (`unread`) | Goes to N; may be K's bill again |
| 73-13 | K 0..6000; N 10000 | |
| 73-14 | K 0..10000; N 10000 | Return is before Oct 20 |
| 73-15 | K 0; N 10000 | |
| 73-16a | K 10000; N 10000 | |
| 73-16b | K 0; N 10000 | |
| 73-12x | K 10000; N 10000 | Gives K nothing |
| 73-17 | K 6000..10000; M 6000; N 10000 | 6000 for K, or October's bill again (then it speaks of M) |
| 73-18 | N 0..10000; K 0 | May be K's $0.00 of Oct 8 again |
| 73-19 | N 10000..20000; K 0 | May be K's bill again |
| 73-20 | Names N, `unread`. F 10000. V: amount **NS** (the email's 10000, or none) | "Leave it out if your biller already shows a bill" line. M is paid, not named |
| 73-21 | N 4000..10000; K 4000 | K's notice again after N's due date |
| 73-22 | N 0..6000; K 0 | |
| 73-23 | N 4000..10000; K 0 | |
| 73-24 | N 0..6000; K 0 | |
| 73-25 | N 4000..10000; K 4000 | N's own bill had given K 4000 |
| 73-26 | K 4000; N 10000 | Still K's; same either way |
| 73-27 | N 3000; K 4000 | Never given before: the word of the day |
| 73-28 | K 0..5000; N 0..15000 | Nov 19 may be N's bill again (N 5000 or 15000); Nov 28 may be K's again (N and K 0, or not) |
| 73-29 | K 0..10000 | Oct 20 may be K's bill of Oct 12 again; the undated 6000 of that day is told from the printed $0.00 |
| 73-30 | M, K, N 0 | Every reading is covered: undated monthly bills, paid, ask nothing |
| 73-31 | K 0..10000; N 0 | Without: extra gone, 10000. With: 0 |
| 73-32a/b | K 0..10000 | A $0.00 again counts so with a due date alone too |
| 73-33 | K 0..10000 | |
| 73-34 | K 0 | |
| 73-35 | K 0 | |
| 73-36 | K 10000 | Accounted, or itself |
| 73-37 | K 0 | A printed Oct 12 is a new word that holds the return. X55 (first $0.00's date kept) can give 10000 in the order $0.00, $0.00, return: a known defect, not the rule |
| 73-38 | K 5000..10000; N 10000 | |
| 73-39 | K 0..10000; N 10000 | |
| 73-40 | K 0..10000 | With it: as a statement of Oct 12, payment seven days before |
| 73-41 | K 0 | Prints the due date: a mere reminder |
| 73-42 | K 0..10000 | The no-date one is kept |
| 73-43 | K 10000 | |
| 73-44 | K 0 | Sent before the payment |
| 73-45 | K 0..5000 | b in Oct 5's figure, a not: 0. a in it, b not: 5000 |
| 73-46 | F 0..5000; V 0..10000 | F: b in: 0; a in: 5000. V: M's amount is unknown, so the extra of Oct 13 may have gone to M |
| 73-47 | K 0 | |
| 73-48 | N 0..10000; K 0; Z 10000 | K past due Nov 1, then skipped; nothing after shown clear |
| 73-49 | N 0..10000; K 0 | |
| 73-50 | N 0..10000; K 0 | N's $0.00 may be M's again, so it does not end the skip for sure |
| 73-51 | N 0; K 0 | N shown clear Nov 12, by its own payment |
| 73-52 | K 0..10000; M 0; N 10000 | |
| 73-53 | K 0..10000; M 0; N 10000 | |
| 73-54 | K 0..10000; N 0..10000 | Notice with: K reopened at 10000. Without: K skipped, and n may have paid it. (Rests on the skip being kept for the "without" reading; the rules do not say so outright. If reopening ends it for good: K 10000, N 0) |
| 73-55 | same, same doubt | |
| 73-56 | same as 73-54 and 73-55 | N's bill had given K 10000 |
| 73-57 | same as 73-54 | |
| 73-58 | N 0..10000; K 0 | After N's due date the notice goes to N, may be K's again. Both ways 0 to 10000 |
| 73-59 | K 0..10000; N 10000 | |
| 73-60 | K 10000; N 0 (both dates) | Printed date: reopens K. 10000 in all, right |
| 73-61 | K 11000; N 0 | Never given before |
| 73-62 | N 0..10000; K 0 | The return says K is owed. Biller: N 10000 |
| 73-63 | same | Skip first makes no difference |
| 73-64a | N 0..10000; K 0 | |
| 73-64b | N 0; K 0 | $0.00 of Nov 1 is newer than the notice: nothing was owed at the skip |
| 73-65 | N 0; K 0 | j made good |
| 73-66 | K 0..10000; N 0..10000; M 0 (both orders) | M owed again from Nov 3. K was clear on Nov 1, before that word. Any later month that was paid may have lost it, also before the word. Biller: one of them |
| 73-67 | same | Biller: k paid M, m paid K |
| 73-68 | K 0; N 0; M 0 | N shown clear Nov 12, after Nov 3 |
| 73-69 | N 0; K 0..10000; M 0 | N has 10000 to spare. K's own question does not look at N's extra. (Biller: all clear) |
| 73-70 | N 0..10000; K 0 | N's $0.00 of Nov 6 is older than k's return. Biller: 10000 |
| 73-71 | same | |
| 73-72 | N 0..5000; K 0 | N's $0.00 is of the same day as the past due, not newer |
| 73-73 | N 0..10000; K 0 (both orders) | The repeated $0.00 is about K, and may be the old one |
| 73-74 | K 10000; N 10000; M 0 | The bill of Nov 1 prints its due date: K past due, skip lifted |
| 73-75 | K 10000; N 10000; M 0 | It comes again as of Nov 3: a due date is printed, so it is no older month's, and K is owed again |
| 73-76 | K 0..10000; N 5000 | The Oct 22 email may be K's bill again, so N's payment may show a bill out since Oct 15, before a's return |
| 73-77 | K 0..10000; N 5000 | |
| 73-78 | K 0; N 7000 | Dated Oct 22: the first later word is after the return |

## Defects in the inputs
1. 60-32 pins a point on which rule 12 and the limit "A refund told as a return is" disagree.
2. 63-11: no rule says whether a month canceled in BillTap is a later word.
3. 63-07b, 63-08: N's own figure needs a rule for a bill with a minimum due only.
4. 72-15: no order is given for a printed statement and a reminder of one day.
5. 61-08 V: it is not said whether N's $0.00 past due is also kept for M, two months back, when M was already paid.
6. 73-09 and 73-05: S1 prints no past-due line and the email says $0.00. "The same past due" needs to say whether these are the same. (73-05 is not affected.)
7. 73-54 to 73-57, 73-59: it is not said whether a skip survives for the reading "without" an undated notice that reopens the month.
8. 68-14, 68-17, 69-24: "what was paid on it by then and stands" (rule 14) can mean on that day or now. Only the first gives the biller's total.
9. 66-11 is built on 65-05, which lists no M, under a heading that says M is open. State whether M is listed. K does not change.
10. 58-04, 58-05: the event when a credit raises the question is not listed in "Two figures".
11. 67-30b: nothing says what is kept without a day.
12. 72-24 V, 72-13 V and 73-20 V: see the rows.
13. S-85c (71) repeats the base header of another file; S-85d's (73) heading gives H as `MP, S1, k`, while (72) gives H as `MP, S1`. Same letter, two meanings.
14. Many rule 9, 13 and 14 passages have lost the example they lean on (for example "The same where September's own second statement ..."), so what they refer to had to be read from the text around.
15. The task says 485 rows and 73 in S-85d. The files hold 488 table rows (156, 94, 131, 107), all worked here. S-85d has 25 in (72) and 82 in (73).

## Summary
- **Month figures not settled (3 rows):** 60-32, 63-11, 72-15. My reading is given with each.
- **One point of the row not settled (9 rows):** 58-04 and 58-05 (event), 61-08 V (M), 63-07b and 63-08 (N's figure), 67-30b (kept entry), 72-13 V, 72-24 V, 73-20 V (amount named).
- **Answered on a reading of an unclear text, the other result stated or doubt noted (11 rows):** 61-33, 68-14, 68-17, 69-24, 70-20, 73-09, 73-54, 73-55, 73-56, 73-57, 73-59.
- **LOW:** 58-07, 58-17, 60-06, 60-08, 60-21, 69-12 (a refund alone); 58-18 (refund unverified); 60-33 and 60-33c (month N, its refund's own card asks); 61-18 (user said "Still paid"); 70-08 V, 70-19, 70-50. Each fits a limit the rules state or a user's answer.
