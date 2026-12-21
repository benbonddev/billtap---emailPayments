# S-72–74 supplement — independent hand calculation

Companion to `S-72-74-SUPPLEMENT.inputs.md`. Calculated from the supplied specs, C18 acceptance excerpt and the authorized §4/A design clauses, without implementation/test outputs. This records specified behavior and identified contract limits, not a claim about what is built or available. Original scenarios and every handoff requirement remain in force; corrected setup controls are named separately.

## Calculation conventions

O is bill-A@2026-10-07 and N bill-A@2026-11-07. Their monthly starts are Oct 7−21 days = Sep 16 and Nov 7−21 days = Oct 17; Sep 4+1 day = Sep 5 does not move either later. With no counted preceding payment changing a listed start, the supplied starts govern.

Generic home (§4) is the latest opened host occurrence, otherwise the earliest host occurrence. Therefore host [O,N] gives home N on Nov 4, Oct 27, Nov 6 and Nov 10, but O on Oct 5. Host [N] gives N even on Oct 5 before its window opens, by the earliest-if-none rule. Host [] gives no home. Stored cycles alone do not create host occurrences. A retained allocation is separately a valid group anchor under C18.

For group receipts, try each member in (effectiveDate,id) order: its retained key, otherwise home. Thus an allocation-free first member may still anchor at home before a later allocated member is visited. This is different from credit, which skips allocation-free group members when looking for its first last-held key. Collect membership before either placement procedure.

All non-picker occurrence lists below are sorted unique unions. Attempt-ID lists are sorted/deduplicated independently of traversal order. No reported failure supplies an attempt ID or host payment ID. Ask preserves existing money and allocations; credit Ask/Ignore additionally have explicitly empty Change/Effect arrays. No user answers are present.

## Receipt groups, calculated member by member

Each H receipt is Nov 4 with MULTI. att-a effective Nov 1 sorts before att-b effective Nov 4, regardless of input order. Both accepted members carry MULTI, so the live exact-number tier is {att-a,att-b}; no amount tier or new-payment placement replaces it. Several live exact matches give relation `other_accepted`, ordinary owner, R9.ask, `another_payment_email`, both IDs and no host payments.

| Case | First member's usable anchor | Owner key | Card attempts | Card occurrences |
| --- | --- | --- | --- | --- |
| 72-H1-R | att-a has no key; derived home N | N | [att-a,att-b] | [N] |
| 72-H1-NH | att-a has no key or home; att-b retains N | N | [att-a,att-b] | [N] |
| 72-H1-F | att-a has no key; derived home N, before att-b's O is visited | N | [att-a,att-b] | [O,N] |
| 72-H3-R | att-a retains reversed O; host absence does not invalidate it | O | [att-a,att-b] | [O,N] |
| 72-H3-NH | att-a retains O, independently of any home | O | [att-a,att-b] | [O,N] |

The first two equal results do not prove the same route: H1-R uses first-member home, H1-NH uses later-member allocation. H1-F distinguishes those routes because selecting the first allocated member alone would choose O, while the receipt anchor rule chooses N. H3's retained O is consulted before home N in the R row. Neither host N nor the live N allocation deletes retained O from H3's card union.

Original H1/H3's words “no home” are not realizable with their stated host rows under §4. The NH variants realize that missing-home condition by an actual empty host array. They are additional constructed inputs. Original H2 already has empty host/cycles and no allocations: the exact-number group still exists but has no anchor, yields its null/no-owner result, and may not be replaced by the unrelated lower-tier att-l. The supplied excerpt does not define a finer public proposal encoding for that null result; no invented card or lower-tier Auto is licensed.

All original S-72 A–G/I requirements, including live-number priority over withdrawn amount ties, number-group exclusion, withdrawn/ended amount membership, both ID permutations and paid-only financial matching, remain independently required. These H controls change none of their inputs.

## Failed groups, calculated dates and anchors

Every G receipt is Oct 5 C-G. att-a (Oct 1) precedes att-b (Oct 2). No live number member exists, so the ended exact-number group contains both. The number tier excludes the separate reported return in G3 and prevents a lower amount tier. In G1/G4, Oct 5 > att-a ended Oct 2, while Oct 5 <= att-b ended Oct 9; not every failure is on/after the receipt. In G2, att-a has no endedOn, which also prevents `failed_on_or_before`. Every placed G row therefore has `failed_after`, R9.ask, `receipt_after_return`, ordinary owner, attempts [att-a,att-b], no payments.

| Case | First available anchor in traversal | Owner key | Card occurrences |
| --- | --- | --- | --- |
| 73-G1-R | att-a no key, home O | O | [O,N] |
| 73-G1-NH | att-a no key/home, att-b N | N | [N] |
| 73-G2-R | att-a no key, home O; missing endedOn remains part of relation | O | [O,N] |
| 73-G2-NH | att-a no key/home, att-b N; missing endedOn still retained | N | [N] |
| 73-G4-R | att-a retained O, before home N | O | [O,N] |
| 73-G4-NH | att-a retained O with no home | O | [O,N] |

An unallocated member contributes its ID and failure date, but no invented key. G1/G2-NH consequently list only N, while the R rows' unit O adds O. G4 lists both retained keys whether or not either host row is supplied. Hiding a member because it lacks a host occurrence would violate membership-before-placement and the complete ID union.

G3 remains all-unplaceable: both exact-number members lack keys, host/cycles empty, no home. Its added stored C-G report dated Oct 9 is excluded by the earlier email number tier. Preserve the null/no-owner tier result, with no lower reported-failure replacement. The excerpt does not fully specify public serialization of that null result. Its chronology-corrected repeat differs only in current processing time, not Oct 5/Oct 2/Oct 9 comparisons.

## Standalone reported failures: placement set and single anchor are distinct

A's receipt effective Nov 10 has paid 10000, no number. r-early Nov 8 fits because Nov 10−Nov 8 = 2 <=5. r-late Nov 12 fits because it is on/after Nov 10 and inside the receipt watch. With M Nov 10, M+14 = Nov 24, nextWindowOpen Dec 1, M+35 = Dec 15, so the watch ends Dec 1. Both reports are collected; Nov 10 > Nov 8 makes A `failed_after` regardless of report order.

B's Nov 10 and Nov 12 reports both fit by the on/after/watch route. Nov 10 <= Nov 10 and Nov 10 <= Nov 12, so B is `failed_on_or_before`, including same-day failure precedence. C18-5b specifies kept-as-evidence, no card, no change. Both A/B have zero attempt/payment IDs and cannot create a payment from reported evidence.

On [O,N], both windows opened by Nov 10. A16's untied-new-receipt assignment therefore offers O/N, whereas §4 generic home is N. The explicit C18-5a standalone-failure acceptance calls for **owner of kind `owner` on the receipt's cycle**, and T3b/C5 says `assignReceipt`, else home. These passages do not license replacing the specified ordinary owner with a two-cycle payment picker merely because a new receipt would have two open candidates.

The supplied material does not explicitly say how T3b interprets an `assignReceipt` result of several cycles. If “assignReceipt, else home” means use its result only when it supplies one ordinary owner, N is the fallback anchor here. That reading gives A-R R9.ask/`receipt_after_return`, owner N, occurrences [N], no attempts/payments; B-R kept-as-evidence, owner N, no card. It is consistent with the explicit C18-5a single-owner requirement and retains the original intended N result, but the several-result-to-home bridge is an interpretation rather than an independently specified fact. Do not assert O by “oldest open” or assert a failure picker as an established contract. Resolving this precise bridge requires a contractual completion, not implementation output.

The one-host controls give complete, unambiguous standalone expectations without that bridge:

| Case | A16 single receipt assignment and generic home | Relation | Outcome/card | Occurrences |
| --- | --- | --- | --- | --- |
| 73-A-N | N | failed_after | R9.ask, receipt_after_return; attempts/payments [] | [N] |
| 73-B-N | N | failed_on_or_before | kept_as_evidence; no card/change | none |
| 73-A-O | O | failed_after | R9.ask, receipt_after_return; attempts/payments [] | [O] |
| 73-B-O | O | failed_on_or_before | kept_as_evidence; no card/change | none |

A/B's late-observation clocks make both reported records already stored when the receipt is decided. The original default Nov 10 current clock cannot describe a producer history already containing a report first observed Nov 12. The correction changes chronology only; it must not move effective dates or infer money changes. The same explicitly labeled clock-only controls for F1/F4/H/H2/G3 leave their original semantic memberships and comparisons intact. The unmodified originals remain documented separately.

## Credit terminal home controls

For Oct 27 and Nov 6, both original host windows have opened; N is generic home even though O is older. With host [O] alone, O is home. These are terminal home choices, not receipt `assignReceipt` choices.

| Case pair | Membership/fallback calculation | R home | O-control home | Financial result |
| --- | --- | --- | --- | --- |
| 74-D2-R / D2-O | No accepted email attempts, no host payments | N | O | Ignore, no match |
| 74-F-R / F-O | Exact C-G group [a1,a2]; neither has key. a3 DIFFERENT is not a second email tier. Host entries empty; terminal home only | N | O | Ignore, no anchored payment match |
| 74-K-R / K-O | Sole due 10000 is not a credit operand; no number. No email or host credit match | N | O | Ignore, no match |
| 74-L-R / L-O | a1 Oct 20: M+14 Nov 3, next window Nov 1, M+35 Nov 24; watch ends Nov 3. Nov 6 is outside | N | O | Ignore, no match |

Every row has no card, no invented attempt/payment match, Change [] and Effect []; it changes no paid status, allocation or hold. K additionally has no semantic credit amount/provenance for display: due cannot become credit by fallback. F does not name a3 merely because it could have matched an email amount tier that the exact-number group has already excluded. Retaining N's stored cycle/allocation while omitting host N in O controls does not recreate a terminal home N. Original D1's single anchored match and H1's host-entry fallback remain separate positive controls.

## Identical binding interpretations versus home-only companion

In 74-J-identical the credit is Oct 27, 10000, no number. a1 is an accepted 10000 bill-A attempt effective Oct 20, retained key O. Oct 27−Oct 20 = 7; its watch ends Nov 3 by the calculation above. Both current interpretations therefore collect the same singleton bill-level amount/watch group [a1] and anchor O, notwithstanding a1's creation under bnd-A:1. For each interpretation separately, that is existing_attempt a1 with matchesPayment true. There are two nonnull interpretations; C18 preserves several-owner credit Ignore, not a credit picker. The aggregate makes no card, Change [] and Effect []. It cannot be described as a matched A reading plus a home-only identical B reading. A binding association is provenance here, not a current-credit exclusion rule.

In 74-J-home-companion, A still reads credit 10000 and matches [a1] O. B explicitly reads credit 7500 from its own alternate-credit-label, no number. 7500 != 10000; B has no fitting email or host payment and reaches terminal home N, matchesPayment false. Both interpretations remain nonnull, one anchored at O and the other home-only N. C18 therefore still gives several-owner credit Ignore, no card, Change [] and Effect []. This supplies the required distinct home-only control without asserting that identical readings can disagree because of discovery or creation binding. It is a supported constructed interpretation input, not a claim about a deployed extractor.

The no-distinguishing-suffix rule keeps both candidates. Binding discovery order and interpretation order cannot change either membership or several-owner result. Merely obtaining equal outputs in those permutations is insufficient: confirm A/B both [a1] in J-identical, and A [a1] versus B no payment/home N in the companion.

## Displacement: first transition and later reevaluation

S-74's old P8 K is Sep 7 while today is Oct 28: Sep 7 < Oct 28. It is also already displaced Oct 25 and al-d already suspended. The added explicit watch window includes Sep 7, so absence is not confused with exclusion from the read window; the due-date and already-displaced conditions still remain. It describes retained state after a displacement, not a first displacement call. A6 expressly skips already-displaced occurrences. Thus 74-P8-later produces no fresh displacement proposals or moves, does not stamp Oct 28 over Oct 25, and does not independently regenerate a picker. This says nothing about whether a previously persisted picker is still displayed; no existing card record was supplied.

| Case | Due-date condition at Oct 28 | Initial displacement marker/allocation | Hand result |
| --- | --- | --- | --- |
| 74-P8-origin | Oct 30 >= Oct 28, inside window; Kf absent from host | unmarked, live 10000 | one first displacement picker for a-d; suspend allocation; mark Kf displaced |
| 74-P8-origin-today | Oct 28 == today, inside window; Kf absent | unmarked, live 10000 | same first-displacement obligations; equality is included |
| 74-P8-origin-past | Oct 27 < today | unmarked, live 10000 | no displacement from this call; no new picker/move |
| 74-P8-later-future | Oct 30 >= today | already displaced/suspended Oct 25 | no repeated displacement proposal/move; prior instant retained |

For either first-displacement case, only one accepted payment exists, so one picker places that payment. It is `displaced_payment` for attempt a-d, options exactly [O,N], occurrences exactly [O,N]; excluded old Kf is not an option and cannot enter the occurrence list through C7's non-picker union. Stamps are a-d revision 4 and offered host fingerprints fp-O/fp-N; stored old cycleRevision 9 and the offered cycles' revisions are not displacement picker stamps. Suspension and displacedAt use now 2026-10-28T15:00:00.000Z, not effective payment date Oct 20. No hold exists, so no hold termination is needed. The 10000 suspended amount counts on no occurrence and the unresolved payment is needsPlacing on each offered open occurrence; it is not 10000 counted twice. No automatic allocation to O or N occurs without a user pick.

After applying the first origin proposal set once, Kf is already marked displaced and al-d suspended. Repeating the same read is therefore the later-future case: no second suspension or duplicate picker. Replaying the captured *original* input separately must reproduce the first proposal, including its original stamps/time; replay is not reevaluation against the post-application state. No automatic assertion is made about generated ID spelling or downstream S6 card tokens.

The S-62 original two-payment fixture remains unchanged: CS2 Nov 10 is future relative to today Oct 20, absent from host, live allocations 6000 and 2000. Its equal-today boundary is separate. Those initial histories remain the independent original displacement controls and are not replaced by old P8's already-suspended Sep 7 history.

## Coverage and limits

Original S-72 A–I, S-73 A–H/H2 and S-74 A–L/P1–P8 remain required by exact reference, including corrected semantic provenance, failed-date collection, no lower-tier reinterpretation, host fallback, complete non-picker unions, two-cycle picker exclusion, deduplicated host IDs, group permutations and captured-input replay. This supplement supplies concrete alternate setups where prose attempted to set a derived home contrary to the actual host read. It does not erase original contradictory setup descriptions or pretend the corrected controls exercised the same route.

The specific remaining underdeterminations are (1) the exact handling of a several-cycle `assignReceipt` result in standalone T3b before its home fallback, and (2) the complete public proposal serialization of an already-selected but entirely unplaceable receipt tier. Required membership, dates, absence of a lower-tier replacement and no invented payment are established independently of those encodings. No new rule is silently adopted to settle them. All other tabulated memberships, anchors, amount/date arithmetic, required card key sets and first-versus-later displacement transitions above follow the cited contracts. No implementation, candidate, review or prior expected file was consulted to obtain them.

## Original S-73 F2: the companion return has its own outcome

This calculation uses original S-73 F2 without input changes: same observation sent Oct 14 13:00Z, observed/device/anchored Oct 15 15:00Z; receipt received Oct 10, C1, paid 10000; companion returned Oct 14, C1, paid 10000; no attempts or host payments. O and N remain open. Both claim orders and both event orders are required; neither is product decision order.

Additional controlling design passage, explicitly supplied for this working: S3-DESIGN-NOTES A21(1) says corrections first tie to known payments by confirmation/schedule ID, otherwise the accepted-payment amount/watch route or scheduled route. Then a payment **this email reports**, scheduled or received, is `same_email` and kept as evidence. `namesReceived` is confirmation number, or same amount with receipt on/before failure within 35 days. A17(1) makes the candidate's claims across every event of this email available to this test. This is an amendment-defined exception to spec 03 rule 6's ordinary correction outcomes. It is not the receipt's R9 outcome.

Return calculation, in order:

1. No existing attempt or host entry exists, so no known stored payment is available to fail, reverse or cover. The receipt is not first converted into an accepted attempt merely because the input lists it before the return.
2. The email nevertheless reports a received payment C1. The return names C1, so `namesReceived` succeeds by exact number. Independently, 10000 equals 10000 and Oct 10 <= Oct 14 with four days <=35, so its amount/date route also fits; no conflicting number exists.
3. A21 therefore gives the return `same_email`, kept as evidence. It does not take the generic open-cycle Alert route, and it cannot fail a newly invented attempt. O's window Sep 16 has opened by Oct 14, N's Oct 17 has not; its available home is O. There is no ambiguous stored-payment group and no Reconcile picker.
4. Result for the return itself: evidence-only/Ignore under the `same_email` correction exception (`R6.same_email` as A17 names it), no card, no failed attempt creation, no allocation reversal, no money/hold change and no payment_failed Alert effect. It preserves the report for the companion receipt's reading.

Receipt calculation is separate: receipt C1 ties to the email's returned C1 by T3b's number route; Oct 10 <= Oct 14 yields `failed_on_or_before`. Only O has opened by Oct 10, so standalone placement is unambiguously O. Its result is R9.kept_as_evidence, no card or payment creation. Both proposals preserve the reported failure rather than settle O. Original host remaining stays 10000, and N likewise stays open with remaining 10000; no transfer has been counted on either.

| Supplied claim order | Supplied event order | Return decided as | Receipt decided as |
| --- | --- | --- | --- |
| receipt, return | receipt event, return event | same_email evidence, no Alert | failed_on_or_before evidence |
| receipt, return | return event, receipt event | same_email evidence, no Alert | failed_on_or_before evidence |
| return, receipt | receipt event, return event | same_email evidence, no Alert | failed_on_or_before evidence |
| return, receipt | return event, receipt event | same_email evidence, no Alert | failed_on_or_before evidence |

The receipt's effective Oct 10 date does not reorder product roles: failed/returned is processed before received under spec 03 Outcomes, with the whole same-email claim set available. Stable claim/event identities remain unchanged by a presentation permutation; if a layout uses multiple events, A17's cross-event scope supplies the same companion report. Comparing only the receipt proposal would miss an erroneous Alert or invented money write from the return. Replay must compare the return's own evidence-only outcome as well as the receipt's and the unchanged financial state.

## Appended correction — 74-L-O has no next occurrence in the read

This double-check preserves the original working above and changes no inputs. It corrects the unconditional Ignore shown there for 74-L-O.

The product watch contract is `context/specs/BillTap-Email-Payment-Detection/03-Decisions-and-scheduling.md:155`: the watch lasts until the later of the next cycle's window opening and M+14, capped at M+35. The pre-existing design explicitly completes the missing-next-occurrence case in `items/FEAT-001-S3/build/S3-DESIGN-NOTES.md:492`, A7: **“a watch period with no next occurrence in the read ends 35 days after the mark”**. This is a design-defined absence rule; it must be applied rather than silently replacing missing next-window data with M+14.

The supplement's L-R names nextWindowOpen Nov 1 in prose and retains host O/N. For a stated Nov 1 next window, min(Oct 20+35,max(Nov 1,Oct 20+14)) = min(Nov 24,Nov 3) = Nov 3; Nov 6 is outside. The actual listed N window Oct 17 is also before Nov 3, so using that opening gives the same L-R outcome. That equality does not validate transporting either next-window date into a call whose next occurrence has been removed.

74-L-O expressly replaces the host occurrence read with [O] only. Its retained stored cycle N is not a next host occurrence in that read. The inherited “nextWindowOpen Nov 1” prose is therefore insufficient to establish an available next occurrence for this concrete pure-engine call. A7 applies: M Oct 20 +35 = Nov 24. The credit date Nov 6 is 17 days after Oct 20 and is inside that watch. No default 14-day expiry is permitted here.

Consequently 74-L-O's sole accepted a1, amount 10000, key O, matches the credit amount 10000 within its watch. Its selected group is [a1], owner existing_attempt a1 on O, matchesPayment true. The corrected result is credit Ask (`refund_matches`), card attempts [a1], payments [], occurrences [O], Change [] and Effect []; no automatic money, allocation, hold or paid-status change. Home O is available but is not the anchor route once a1 matches. This differs from 74-L-R's Ignore because the O-only setup removes the next occurrence from the read, not merely because it changes home.

If a different interface independently supplies a next-window operand despite the missing host occurrence, it would be a different expressly established contract/input path. The stated-Nov-1 arithmetic above describes that conditional calculation only; this supplement supplies no such additional record or interface. For the actual L-O host [O] input, the governing A7 absence rule gives the corrected Ask. Original table text remains visible so the correction and its cause are reviewable.
