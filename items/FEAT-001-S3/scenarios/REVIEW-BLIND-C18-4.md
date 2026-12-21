# First blind review of FEAT-001-S3, repair slice 4

All examples, dates, payments, account data and identifiers below are **synthetic**. This is a hand calculation from S-75, S-76 and S-77 inputs only. No implementation was tested. Dates are local civil dates in 2026, sums are exact USD cents, and spending means the total of distinct counted payments. A stored host's remaining field and the combined remaining figure can differ. A statement supplies no transfer.

## S-75 — Replacement and timing

The unique current owner, signer, template, field meaning, digest, stamp, date and agreement clear the input gates. Each return names one stored accepted attempt by exact confirmation. It ends that attempt at its event date, reversing its allocation once. Earlier end dates are compared with the retained statement's date, even when the notice arrives later. In the following tables each numeric pair is **combined remaining / counted spending**. An absent addend or deduction is zero.

| Run | Retained-state calculations in delivery order |
| --- | --- |
| A, return then statement | Initially 0 / 10000. Against Oct28, Oct26 paid and Nov02 ended adds 10000, giving 10000 / 0. Replace with Nov06 due 13500. Nov02 is already past, giving 13500 / 0. |
| A, statement then return | Nov06 due 13500 includes Oct26, giving 13500 / 10000. Nov02 ends the payment before Nov06, giving 13500 / 0. |
| B, return then statement | Initially 0 / 10000. End 4000 after Oct28, giving 4000 / 6000. Nov06's 4500 already includes the 4000 and the 500 fee, giving 4500 / 6000. Nov10 ends the earlier 6000, giving 4500+6000 = 10500 / 0. |
| B, statement then return | Nov06 gives 4500 / 10000. Nov02 ends 4000 before Nov06, giving 4500 / 6000. Nov10 ends 6000 after Nov06, giving 10500 / 0. Fresh Nov06/4500 leaves 10500 / 0 in both runs. |
| C, return then statement | Initially max(0,0−10000) = 0 / 20000. Both payments already exist. Returning Oct26's payment gives max(0,0+10000−10000) = 0 / 10000 at Oct28. Nov06 includes Nov04's still-accepted payment and the Nov02 return, giving 15000 / 10000. |
| C, statement then return | Nov06 includes both payments, giving 15000 / 20000. Nov02 ends the older one before Nov06, giving 15000 / 10000. |
| D, return then statement | Initially 0 / 15000. Against Oct28, add 10000 ended Nov02 and subtract the counted 5000 paid Nov04, giving 5000 / 5000. Nov06 includes both earlier events, giving 8500 / 5000. Nov08 ends the Nov04 payment, giving 8500+5000 = 13500 / 0. |
| D, statement then return | Nov06 gives 8500 / 15000. Nov02 already precedes the balance date, giving 8500 / 5000. Nov08 follows it, giving 13500 / 0. Fresh Nov06/8500 leaves 13500 / 0 in both runs. |

The later positive statement lifts/supersedes the October zero closure in A–D. Final expected amount/window and balance date are the qualified Nov06 figure/date in each case. The balance itself remains 4500 in B and 8500 in D after the last return. No arithmetic changes the written statement amount to the combined remaining amount. Where an October intermediate remaining is positive the zero closure cannot continue to force zero. C's intermediate arithmetic nets to zero even after the first return.

| Case | Hand result |
| --- | --- |
| E | Return gives Oct28 balance 0 plus 10000 ended Nov02 = 10000 remaining, spending 0. On the fresh semantic repeat the same hypothetical gives 10000, so no zero closure is granted. Retain 0@Oct28 and 10000 / 0. |
| F | D-013 admits 5000 on the Oct28 zero closure's own date even with no prior balance field. Lift the closure. Oct26's accepted 10000 was already included, yielding 5000 / 10000, expected 5000 dated Oct28. |
| G1 | Nov05/2500 is older. Retain 8500@Nov06. Oct26 payment ended Nov08, adding 10000, so 18500 / 0. No revised balance or earlier amount/window supersedes the newer dated figure. |
| G2 | Nov09 has no amount to replace the figure. Same retained 8500@Nov06, same 18500 / 0. No minimum or positive amount can be derived. The packet pins preservation of the figure; it does not separately specify what an amountless date alone writes to window metadata. |
| H | The repeated 8000@Nov06 balance stays 8000. The card's statement balance supplies expected 8000 and the separate minimum locator supplies 2500, both with Nov06 statement metadata. Remaining/spending 8000 / 0. Neither the former expected 7000 nor minimum 2000 survives as current card amount. |
| J1 | For comparison, Nov01/2000 less j3's subsequent 1000 gives 1000. At the replacement Nov10 date, j1+j2+j3 = 5000+5000+1000 = 11000 are already included. No later payment, so 1500 / 11000. |
| J2 | Against Nov01, j3+j4 = 2000 later payments, giving 0. Against Nov10, only j4/Nov11 is later, giving 1500−1000 = 500 / 12000. Both J runs keep all payment history and d-st2's 1500@Nov10. |

Re-reading each A–J retained state with identical inputs gives its listed pair, including B/D's additional fresh observation. The table uses the actual end and paid dates, never the order-dependent observation timestamps.

## S-76 — Permission to retain evidence and permission to close

Z20 qualifies on current owner L, agreement, signer, named and matching dated zero-past-due locator, digest, installed stamp, and amount meanings. L's own due is 8000@Oct20, with remaining 8000 and spending 0 unless the row changes the owner, amount, or qualification. K's October obligation and L's November obligation are separate.

| Representation | Why K initially qualifies for evidence only | What the correction ends |
| --- | --- | --- |
| H | h100's settled intent makes K settled despite 15000 owed and a single 10000 transfer. | The single host transfer in the combined view. Host input stays immutable. |
| E | Prior whole-bill amount 10000 minus the one 10000 email allocation = 0. | e100 and its allocation once. |
| P | One 10000 transfer, already explicitly linked. Settled host intent. | Both representations of one transfer, one financial effect. |
| I | Exact date and amount, no exclusion or conflicting number. One inferred transfer, settled host intent. | Same one transfer. A second 10000 return or an ambiguity between its halves would be wrong. |

Each of these four rows has the following five runs. Under the endpoint formula in S-77 for the same supplied dates, m=Oct10, 14-day lower bound Oct24, recurrence opening Nov15−21=Oct25, latest counted floor Oct11. With Z stored the ordinary end is Oct24; correction end is Oct25 inclusive. Without Z the supplied monthly recurrence gives Oct25. Oct23 and Oct25 both qualify.

| Run | K after first observation | Final K |
| --- | --- | --- |
| Z only | Retain 0@Oct20, no statement closure on the already payment-settled cycle. Remaining/spending 0 / 10000. | Same. |
| Z then R25 | Same Z-only state. | Oct10 ≤ Oct20 and Oct25 > Oct20. Add back 10000 once. Retain 0@Oct20, open 10000 / 0. |
| R25 then Z | Remove the single counted transfer; at this stage K has no statement balance. | On old-open K the throwaway zero gives 0+10000 = 10000. Retain dated zero, refuse closure, open 10000 / 0. |
| Z then R23 | Same Z-only state. | Oct23 > Oct20, giving 10000 / 0 with retained zero, open. |
| R23 then Z | Same return-first situation, end Oct23. | Hypothetical 0+10000 = 10000, retain zero and refuse closure, 10000 / 0. |

The 5000 difference between the original host obligation and its settled-intent payment never enters the dated balance. Before any zero is supplied a return-first host-only K would have its 15000 obligation without a counted payment; E's stored user whole-bill amount is 10000. These unasserted-balance states must not be used in place of the final dated-zero arithmetic.

### Relative-date controls

| Row | K balance and resulting remaining / spending |
| --- | --- |
| B-before | Oct20 is newer than Oct19; write the October 20 zero as evidence on settled K. 0 / 10000. |
| B-equal | Same zero/date is idempotent. Preserve evidence, no closure, 0 / 10000. |
| B-after | Oct20 is older; preserve 0@Oct21, 0 / 10000. |
| B-newer-positive | Retain 3000@Oct21. Counted payment Oct22 is later, max(0,3000−10000) = 0 / 10000. Settlement does not erase the positive stored figure. |
| B-equal-conflict | Retained 3000@Oct20 minus Oct21's 10000 floors to 0 / 10000. Newer-only evidence admission has no authority to overwrite that figure; ultimate equal-date conflict policy is expressly unresolved. |

Each P/F row ends with zero spending, since its only transfer has ended. The two columns below separately evaluate the statement-first and return-first cases. Statement-first can retain evidence without creating a closure on a payment-settled K, whereas return-first evaluates a closure on old-open K.

| Case | Z first, then return | Return first, then Z |
| --- | --- | --- |
| P-before | Paid Oct19, retained 0@Oct20 with 0 / 10000. End Oct25 adds 10000, final 10000 / 0. | Oct19 ≤ Oct20 < Oct25, hypothetical 10000. Retain zero, no closure, 10000 / 0. |
| P-on | Paid exactly Oct20 is included. Z gives 0 / 10000. End Oct25 adds 10000, final 10000 / 0. | Equality on the payment side qualifies; hypothetical 10000, no closure, 10000 / 0. |
| P-after | Paid Oct21, Z gives max(0,0−10000)=0 / 10000. End Oct25 removes the post-statement deduction. No add-back, final 0 / 0. | Oct21 > Oct20. No counted deduction or ended pre-statement payment, hypothetical 0; old-open closure permitted, final 0 / 0. |
| F-before | Paid Oct10. Z gives 0 / 10000. End Oct19 already precedes Z's date, final 0 / 0. | Oct19 > Oct20 is false. Hypothetical 0; old-open closure permitted, 0 / 0. |
| F-on | Z gives 0 / 10000. End Oct20 is exactly S, final 0 / 0. | Oct20 > Oct20 is false. Hypothetical 0; old-open closure permitted, 0 / 0. |
| F-after | Z gives 0 / 10000. End Oct21 strictly follows S, final 10000 / 0. | Oct10 ≤ Oct20 < Oct21. Hypothetical 10000, no closure, 10000 / 0. |

The P/F return dates are within their marks' correction watches. The P marks Oct19/20/21 have 14-day floors Nov02/03/04, all later than Oct25. F marks Oct10 include Oct19/20/21. A retained zero with no closure can give combined zero after a return; matching the same numeric remaining does not establish identical closure provenance.

### Independent admission controls

| Case | K decision and financial consequence |
| --- | --- |
| due-before | Oct15 < Oct20. Retain 0@Oct20 on settled K, no closure; 0 / 10000. |
| due-on | Oct20 < Oct20 is false. No earlier-cycle zero. Under first occurrence due on/after statement date, K itself is the own candidate and gets positive 8000@Oct20; its Oct10 payment is already reflected, yielding 8000 / 10000. |
| due-after | Oct21 < Oct20 is false. Same K-own result under the same first-occurrence reading, 8000 / 10000. |
| skip | Preserve user skip and its evidence. No zero writer on K. |
| canceled | Host canceled excludes K even with the supplied payment. Preserve the canceled state. |
| closed-redacted | Preserve closed privacy marker. No earlier zero or reconstructed closure. |
| open-redacted | Preserve the open marker and its listed h100. Its flagged 10000 contributes zero to spending. No earlier zero or new closure. |
| statement-closed | Preserve Oct18 settled_per_statement and its existing decision, no newer evidence-only zero. |
| nothing-due-closed | Preserve Oct18 nothing_due, no replacement evidence-only zero. |
| no-counted | Supplied host 0 / 0. No counted transfer, so no evidence-only assertion and no manufactured payment. |
| nonsettled-counted | Partial h100 gives 15000−10000=5000 / 10000 before Z. Old-open hypothetical 0 includes the earlier payment, yielding 0 / 10000 with old-open settled_per_statement closure; this row cannot enter the new evidence-only branch. |
| stale | Freshness false. No K zero; original H remains 0 / 10000. |
| stamp-file | Signed stamp is for a different installed file. Same exclusion and figures. |
| template-unqualified | No Auto qualification for this digest. Same exclusion and figures. |
| binding-digest | Binding rests on old digest. Same exclusion and figures. |
| claim-digest | The zero's digest mismatches. No K zero, 0 / 10000. L's due locator is separately valid as supplied. |
| locator-missing | Generic zero, no qualified past-due locator. No K zero, 0 / 10000. |
| agreement | HTML zero conflicts with authenticated text 500. No agreed zero, K 0 / 10000 unchanged. |
| certainty | Own-candidate certainty gate fails, no K assertion, 0 / 10000. |
| unverified | Unsigned, no accepted signer. No K write, 0 / 10000. |
| prior-revision | b76/0 cannot act as the current statement. No K write, 0 / 10000. |
| no-explicit-date | Sent date cannot supply S. L identified by period does not supply a missing explicit statement date; K 0 / 10000, no dated zero. |
| minimum-only | Only a minimum of zero. No qualified past-due zero, no ordinary due of 8000, no whole-bill zero. K 0 / 10000. |
| target-balance-settled | Card target excludes cross-cycle zero. K stays 0 / 10000; L own statement balance 8000, minimum 2000, dated Oct20, remaining/spending 8000 / 0. |
| target-balance-open | Same exclusion even on open K. K 15000 / 0. L own balance 8000, minimum 2000, dated Oct21, 8000 / 0. |
| probation-only | All required statement gates survive. No invented probation veto. Retain K zero without closure, 0 / 10000. |

For due-on/after the unchanged base also calls L the certain own candidate. The final instruction expressly makes owner resolution ordinary; the positive K figures above implement that instruction. If L is instead a stipulated immutable owner, it would get 8000 and K would remain 0 / 10000 in both rows. The strict earlier-cycle rejection is unconditional.

### Own-cycle Q

| Run | Calculation and outcome |
| --- | --- |
| Z28 then R02 | q100 counts 10000, paid Oct26. On Oct28 hypothetical 0 gives 0 / 10000, permitting nothing_due closure. Exact return ends Nov02. Retain 0@Oct28, lift closure and add back 10000 once, open 10000 / 0. |
| R02 then Z28 | Exact return ends q100 first. On the throwaway state Oct26 ≤ Oct28 < Nov02. Retain 0@Oct28 but refuse closure, 10000 / 0. |
| Z28 alone, no q100 | No payments on either side, 0+0−0=0 / 0. Own nothing_due closure permitted, no payment created. |
| flagged-only | Flagged host payment contributes no spending. On a hypothetical zero, arithmetic is 0; flagged payment prevents settlement. Preserve open-redacted marker; no zero closure. The excerpt does not explicitly grant a balance write through this privacy marker. |
| older-closure, Z25 then R28 | Oct20 ≤ Oct25. Hypothetical Oct25 zero has remaining 0 with the counted 10000 and supports a newer nothing_due. On Oct28 correction, Oct20 ≤ Oct25 < Oct28, reopen 10000 / 0 against 0@Oct25. |
| older-closure, R28 then Z25 | The Oct20 transfer is after the Oct10 closure. R28 ends it once. Disregard the older closure in the Oct25 hypothetical; 0+10000=10000. Retain 0@Oct25 and no masking Oct10 closure; open 10000 / 0. |
| undated | q100 is already ended. No explicit Oct28 statement date exists; Nov03 sent cannot be inserted as S in the dated-zero formula. No fresh dated balance follows. If the pre-existing ordinary undated own-zero rule closes on the qualified own amount alone, that gives undated nothing_due with 0 / 0. If a dated zero is mandatory for closure, the remaining amount from the stored whole-bill basis is 10000 / 0. The packet restricts the dated test, but does not state the ordinary undated rule. |
| sent-return-first | Exact ID identifies q100; no explicit payment date. If the ordinary ID route sets endedOn from Nov02 sent, its later comparison with Oct28 yields 10000 / 0, refusing closure. If undated corrections cannot supply an endedOn for the dated arithmetic, the add-back lacks a qualifying end date, and a retained zero would give remaining 0 and spending 0 once the payment ends. The packet does not define this fallback or its eligibility for closure lifting. |
| sent-statement-first | Dated Z28 first gives 0 / 10000 and permits closure. An exact-ID correction whose effective end is Nov02 would produce the same 10000 / 0 if allowed to lift the closure. If only explicit event dates permit lifting, the earlier closure could keep remaining at 0 with spending 0 after an accepted correction. A sent date is not itself an explicit payment date. |

For every replay, the same dated conditions reconstruct the same respective result without adding a payment or repeating a reversal. Re-presenting an equal retained zero is a fresh observation with an idempotent figure; it cannot create a second add-back or silently turn a positive hypothetical into a closure.

## S-77 — Date probes and candidate selection

For m=Oct10, m+14 is Oct24 and m+35 is Nov14. Clip the ordinary opening and the proposed opening separately, then take the later result. Latest counted date Oct10 ordinarily gives floor Oct11. The start and end are inclusive. Each successful base H correction ends one 10000 transfer, reducing spending from 10000 to 0. Before correction H's host intent settles the 15000 owed with a 10000 payment. When that sole payment is removed from combined counting, the uncovered host obligation is 15000. A failed probe leaves the original counted transfer in place. L's statement alone contributes zero spending throughout.

| Independent probe | W from ordinary opening | P, E and final end | Candidate result by event date |
| --- | --- | --- | --- |
| M | Oct20 raised to Oct24 | Nov15−21=Oct25; max(Oct25,Oct11)=Oct25; E=Oct25; end Oct25 | Oct09 before mark, none. Oct10 same day, yes. Oct23 and Oct24 yes in ordinary watch. Oct25 yes by extension. Oct26 none. Earlier sent dates stay earlier even when observed Oct26. |
| W-later | Nov05 in bounds, W=Nov05 | P/E=Oct25, end Nov05 | Oct26 yes by W even though observed Nov05. Nov05 yes on end. Nov06 none. |
| minimum14 | Oct15 raised to Oct24 | Nov01−21=Oct11, floor Oct11, raised to E=Oct24, end Oct24 | Oct24 yes, Oct25 none. |
| cap35 | Oct20 raised to Oct24 | Dec15−21=Nov24, capped at E=Nov14, end Nov14 | Nov14 yes, Nov15 none. |
| nonmonthly-down | Oct20 raised to Oct24 | 0.7×19=13.3 rounds to 13; Nov10−13=Oct28, E/end Oct28 | Oct28 yes, Oct29 none. |
| nonmonthly-up | Oct20 raised to Oct24 | 0.7×18=12.6 rounds to 13; Nov10−13=Oct28, E/end Oct28 | Oct28 yes, Oct29 none. |
| canceled-next | X's Oct20 raised to Oct24 | X is the immediate successor despite cancellation. Nov01−21=Oct11, E/end Oct24 | Oct24 yes, Oct25 none. Choosing L here would incorrectly include Oct25. |
| no-next | 35-day fallback Nov14 | No next, end W=Nov14 | Nov14 yes on resolvable K, Nov15 none. |
| missing-K | Fallback Nov14 | No K, end Nov14 | Date probe only; no transfer correction inferred. |
| missing-bill | Fallback Nov14 | No bill, end Nov14 | Date probe only; no ownership inferred. |

M with failed in place of returned has exactly the same six eligibility results and ends the transfer on matching dates. For E, explicit pair and inferred pair, Oct25 matches one actual transfer for either kind, spending 10000→0. Oct26 matches none; spending stays 10000. E used a whole-bill basis of 10000; absent any rule invalidating that basis its uncovered amount is 10000. A pair has the 15000 host obligation. One transfer with two representations does not force reconciliation. Corrections change the combined records; the raw host remains as read. None of these conclusions relies on an additional ordinary owner after the last supplied occurrence.

### Latest counted date floor

All three rows use W=Oct24, unadjusted P=Oct25, latest counted Nov01, hence P=max(Oct25,Nov02)=Nov02, inside [Oct24,Nov14]. E=end=Nov02. The explicit Nov02 claim for 10000 therefore matches h1 on its last eligible day. h2's 5000 does not match the amount. The following figures apply equally on a replay.

| Row | Before | After matching h1 |
| --- | --- | --- |
| floor-open | Two partials 10000+5000=15000 spending, 20000−15000=5000 remaining. | Spending 5000, arithmetic remaining 20000−5000=15000. |
| floor-settled | Spending 15000; h2 settled intent supplies initial remaining 0. | Spending 5000. h2's settled intent was not the correction target and still exists. The inputs do not reproduce the combined-view precedence for another surviving settled intent versus a correction of an earlier host partial, If the surviving settled intent governs, remaining is 0; if the correction requires a full recomputation from owed and counted amount, the subtraction is 20000−5000=15000. The candidate and counted spending are identical in either reading. |
| floor-pair | h2/e2 is one 5000 payment. Same 15000 spending and 5000 remaining as floor-open. | h1 alone ends, spending 5000 and remaining 15000. |

### Rivals and identifier precedence

* Oct10's watch has W Oct24 and E Oct25. Oct11's ordinary watch has lower bound Oct25 and cap Nov15; its Oct20 ordinary opening clips to Oct25. Its P=max(Oct25,Oct12)=Oct25, so its end is also Oct25. Oct25 therefore matches **both** distinct transfers, one via the extra day and one ordinarily. Reconcile without selecting either. Spending stays 20000 and remaining 25000−20000=5000. Adding e1 merges only its Oct10 half with h1; the two distinct candidates and financial results remain the same.
* **id-extra:** CONF1001 identifies e1 directly on Oct25 despite the ordinary rival. Only e1 ends, leaving e2/10000 counted, remaining 25000−10000=15000.
* **id-outside:** Oct26 is later than Oct25 but the exact CONF1001 route has no new endpoint bound. Same e1-only outcome, remaining/spending 15000 / 10000.
* **id-no-amount:** CONF1001 still uniquely identifies e1. An amount/date candidate cannot be formed, but no amount is needed to distinguish the exact match. Same 15000 / 10000.
* **conflicting:** Both recorded numbers differ from CONF9999. No exact target or amount fallback across a conflicting number. Leave both counted, 5000 / 20000.

### Exclusion and lifecycle controls

E starts with accepted e1, 10000 spending and settled on its 10000 user whole-bill basis, unless expressly replaced below. Statements, captured amounts and hypothetical reports are never counted as additional existing transfers. “No match” below concerns the correction of the specified original payment; the packet does not enumerate every ordinary downstream Review/home-cycle outcome without a matching target.

| Row | Independent result |
| --- | --- |
| earlier-revision-extra | Old b77/0 ordinary W=Oct24. Oct25 outside; cannot extend an old revision. e1 remains counted, 0 / 10000. |
| earlier-revision-ordinary | Oct24 lies on the ordinary end. The original revision, verified original signer and amount/date match e1 there. On ordinary old-revision correction it ends once; spending 0. |
| canceled-kind | Oct25 outside W. Cancellation has no extension; e1 stays counted, 0 / 10000. |
| scheduled-never-out | Source/lifecycle scheduled, absent schedule ID, never went out. Oct25 outside W. No new correction; there is no counted actual transfer, spending 0 and host obligation 15000. |
| ended-scheduled | Oct12 failure and prior reversal do not convert scheduled source into actual went-out source. No Oct25 extension or second reversal. Spending 0, host obligation 15000. |
| sent-date | No explicit payment event date. No expanded match, e1 remains counted, 0 / 10000. |
| due-date | Explicit due date does not satisfy explicit payment date. Same outcome. |
| scheduled-date | Scheduled date does not satisfy explicit payment date. Same outcome. |
| unsigned | Even with amount/date proximity, no verified signer, hence Review; no automatic reversal, 0 / 10000. |
| probation | Current binding but the correction trust gate routes to Review; e1 stays counted, 0 / 10000. This differs from eligibility for a qualified statement in S-76. |
| number-conflict | CONF9999 versus e1's CONF1001 excludes an automatic correction. No amount/date override, 0 / 10000. |
| already-ended | Actual recorded source remains eligible for a later evidence match. m is original Oct10, not Oct25 failed date. Oct25 ≤ corrected end Oct25. Already failed, so later notice adds evidence only; keep endedOn Oct25 and existing reversal, spending 0 and uncovered stored basis 10000. Replay of the original correction leaves a single end/reversal. |
| credit | Credit operand and kind differ; Oct25 is outside ordinary W. No expanded correction, e1 stays counted. |
| same-email-hypothetical | No previously stored actual Oct10 transfer. The return cannot turn a same-email hypothetical receipt into an expanded-watch correction target. Its ordinary Oct24 watch has expired. No counted transfer from the correction itself; independent received-claim disposition requires the ordinary receipt rules. |
| reported-failure-watch | No h1 and no accepted/ended actual transfer. An Oct10 reported failure has its ordinary end Oct24, so no Oct25 extension. Spending 0, host remaining 15000 absent another decision. |

Re-running each row with the specified unchanged inputs and clock repeats its endpoint, candidate set, and decision. Reapplying an already committed correction retains the same financial state. No computed date is persisted to a host record.

## Limits of what the blind packets specify

1. S-76 distinguishes explicit-date evidence from ordinary undated own-zero and exact-ID processing, but gives neither the ordinary undated closure rule nor the rule specifying whether a sent-only return can set a comparable end date and lift a closure. The three final own-cycle controls should pin both the end-date provenance and the old closure's disposition if a unique answer is required from this packet alone.
2. S-76 due-on/after inherits a base identified owner L and also asks for ordinary first-occurrence resolution. The earlier-zero cutoff is clear in both readings. To make the own-cycle write unambiguous, mark the base owner L as replaced in these two rows and specify the owner rule. S-76 describes the watch rules by reference; its Oct25 match uses the actual endpoint expression supplied in S-77.
3. S-75 G2 forbids losing the monetary figure but does not explicitly resolve changing a window date with an amountless statement. S-76 does not fully enumerate which ordinary metadata, if any, may be written through a privacy marker, or the detailed writes on a rejected statement. The stated financial and qualification tests do not require inventing those writes.
4. S-77 pins the set of matches, ordinary versus expanded bounds, trust gates and failed finality. It refers to the ordinary global outcome/combined-view rules for other dispositions and surviving host settled intents. No unique secondary owner, implementation-specific status code, or unlisted host transition follows from an unmatched correction alone.
