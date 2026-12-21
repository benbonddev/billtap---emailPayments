# C18-3 independent blind derivation

Basis: the designated S-72–74 stimulus supplement and S-72, S-73, S-74 and S-62 inputs. These are expected results of hand evaluation of synthetic, captured calls. No implementation, test, candidate or comparison answer was used. A chronology-impossible original is evaluated as a supplied set of records and identified separately from its late-observation control.

O and N are the October 7 and November 7 keys, in that order. Their windows open September 16 and October 17. Thus for October 5/10/14 the sole opened window is O. For October 23/27 and November 4/6/10 both windows have opened. The latter dates have generic home N and two eligible open-cycle choices for an untied new receipt. Removing a host row removes that choice. With sole host N before October 17, generic home is earliest N. With no host rows there is no derived home. A stored cycle alone does not create a host choice.

For receipts, a group's member order is (effective date, ID). For each member try its last-held key and then its available home, before trying the next member. Credits instead skip a keyless member when seeking a group anchor. Within either type, finding an anchor does not terminate collection. Non-picker occurrence sets below include the unit plus all retained keys of named attempts and every host key listing a named host ID. Missing keys add nothing. Every Ask stays unanswered.

## S-72 receipts

| Original | Hand result |
| --- | --- |
| A | Live exact C123 gives sole att-l, existing attempt N. Withdrawn att-w, despite a three-day amount fit, never joins. Known accepted receipt evidence, no second payment. |
| B | Equal paid 10000 fits accepted att-l (4 days) and withdrawn att-w (2). Collect both. First is att-l on O. Ordinary ambiguous group, ask, unit O, affected O,N. Naming the withdrawn aa and live zz, then exchanging names, changes the ID attached to each record, never the Nov 6 before Nov 8 ordering, anchor, or group size. Both input orders give the same memberships. |
| C1 | Sole accepted att-l, equal paid cents, 4 days, no number conflict. Known-payment amount relation on O. Nov 10 also lies in the later open N window, so retain the A29 later-cycle question rather than claiming an unconditional silent duplicate. |
| C2 | Exact ONLY-W selects only withdrawn att-w on N. OTHER conflicts and is not a member. This is a withdrawn-payment question, not acceptance of a second transfer. |
| D | Withdrawn att-w, equal cents and 2 days, on N. No live email amount member and no T3 failed/cancelled match. The lower host entry pay-user (equal, 1 day) does not join or steal the placed group. Withdrawn question on N only. |
| E | Exact ended C9 selects att-f on O alone. Nov 4 > ended Nov 3 gives failed_after, Ask on O. Amount-only att-w excluded. |
| F | No exact number. att-w fits in 3 days, no live member. Include T3 att-f (Oct 30 to Nov 4 = 5 inclusive, no conflict). Earlier att-f anchors O, both IDs survive, affected O,N. Receipt follows Nov 3 failure. Mixed withdrawn/failed evidence asks and counts nothing new. |
| G1 | Two live exact MULTI, att-a Nov 1 O then att-b Nov 4 N. Ordinary owner O with both IDs, ambiguity question, affected O,N, in either order. |
| G2 | Ended/withdrawn exact MULTI gives att-f Oct 30 O and att-w Nov 1 N. O anchors, affected O,N, ask. att-extra amount-only cannot enter. |
| H1 | Actual host O,N gives generic home N on Nov 4 despite original “no home”. att-a keyless uses N immediately, att-b holds N, exact group both, owner N, affected N. If the shorthand were independently imposed, att-b would supply N instead. |
| H2 | Exact att-a,att-b both keyless, no host/cycles. Null/no owner for selected tier, no lower unrelated att-l, no payable proposal or affected key. |
| H3 | Retained reversed O on att-a anchors both exact members before att-b's live N. Affected O,N, including host-absent O. Host N actually gives home N, unused. |
| I | Due-only 10000 supplies no receipt paid cents, no number. Neither att-l nor att-w matches in the amount tier. A16 sees open choices O and N on Nov 10, rather than an amount-derived duplicate/withdrawn group. No paid 10000 can be inferred. |

In B, G1–2 and H1/H3 the group ambiguity cannot authorize counting either candidate twice.

| Added placement | First usable anchor and complete result |
| --- | --- |
| 72-H1-R | No key for att-a, home N, then att-b has N. Owner N, both IDs, affected N. |
| 72-H1-NH | att-a has neither key nor home. att-b supplies retained N even though host empty. Owner N, both IDs, affected N. |
| 72-H1-F | att-a keyless with home N anchors before att-b's live O. Owner N, both IDs, affected O,N. Taking O would incorrectly skip att-a's fallback. |
| 72-H3-R | att-a reversed O, att-b live N, sole host N. Owner O, both IDs, affected O,N. |
| 72-H3-NH | Same stored keys with host empty. Owner O, both IDs, affected O,N. |

For each H case reversing attempts and each possible allocation order gives the exact identities and keys above. Zero or one allocation has only one distinct ordering.

## S-73 failure evidence

T3 uses paid-amount equality, no conflict and effective-date distance up to five. T3b uses equal number directly or the allowed amount/date route. For Nov 10 the receipt watch ends Dec 1 (min Dec 15, max Dec 1/Nov 24). For Oct 5/10 it ends Nov 1 (35-day caps Nov 9/14 exceed Nov 1 and 14-day floors Oct 19/24 precede it). The relation is failed_on_or_before only if the receipt is on/before **every** contributing failure date. It keeps evidence without a new transfer. Otherwise failed_after asks about a new payment. A report names no payment ID.

| Original | Membership, date comparison, owner and result |
| --- | --- |
| A | r-late Nov 12 is in watch, r-early Nov 8 is two days before Nov 10. Both collected. Nov 10 > Nov 8, so failed_after, Ask, ordinary owner, no payment IDs. See placement limit below. Nov 12 report postdates the original Nov 10 snapshot. |
| B | r-same Nov 10 and r-late Nov 12 both fit. Nov 10 ≤ both, so failed_on_or_before, keep evidence, ordinary owner, no payment IDs. Same placement and chronology limitations as A. |
| C | Exact C-SHARED selects att-a Oct 1 O and att-b Oct 2 N. Oct 5 > Oct 2 despite being ≤ Oct 9. failed_after, Ask, ordinary owner O, both IDs, affected O,N. Both input orders and both aa/zz assignments leave the earlier dated failed record as anchor. |
| D | att-f equal cents, 4 days, ended Oct 10. r-early Oct 3 is 2 days before receipt. Oct 5 > Oct 3, so failed_after, Ask, existing_attempt att-f O only. D2 changes endedOn to Oct 3, so both dates precede receipt, same relation/owner. No r-early payment ID. |
| E | In both current-event layouts return is processed first: Oct 10 matches the sole live 10000 Oct 8 a1 on O within watch, ends it as failed, reverses its allocation. Oct 12 receipt matches that ended transfer (4 effective-date days), and is after Oct 10. failed_after Ask, existing_attempt a1 O. Evidence/Ask never restores the allocation; counted amount from a1 falls from 10000 to zero. |
| F1 | Exact C1 return Oct 14 with receipt Oct 10. Only report, ordinary O, no payment IDs, failed_on_or_before, keep evidence. Oct 14 report postdates the original Oct 10 clock. |
| F2 | See four-layout trace below. |
| F3 | T3 f1, Oct 9 one day away, ended Oct 12. T3b C1 Oct 8 matches by number. Both dates enter; Oct 10 > Oct 8. failed_after Ask on existing_attempt f1, O only. F4 changes report to Oct 14; Oct 10 ≤ Oct 12 and Oct 14, so failed_on_or_before, evidence on same f1/O. Original F4 future report needs the supplied late clock for a realizable stored history. |
| F5 | Receipt C2 conflicts with C1. Equal 10000 cannot rescue it. No failure group. On Oct 10 O alone is open by date, no entries, normal new-receipt path on O. The Oct 14 stored report also postdates the original clock, though excluded either way. |
| G1 | Exact att-a/att-b, ended Oct 2/9, Oct 5 > Oct 2. Actual host yields home O for keyless first member, so ordinary owner O, both IDs, affected O,N, failed_after Ask. The shorthand “absent” would instead select att-b's N. |
| G2 | Same membership, first date missing. Cannot establish ≤ every date. failed_after Ask, owner O, affected O,N on actual rows. |
| G3 | Captured exact att-a/att-b both keyless, host/cycles empty. Selected group cannot place, null/no owner. Oct 9 exact-number stored report cannot supply a lower-tier placement. No card/attempt created. Original report is future relative to Oct 5. |
| G4 | First att-a has reversed O, att-b reversed N. O anchors regardless of sole host N or of whether home is available, ordinary owner, affected O,N. Oct 5 > Oct 2 gives failed_after Ask. |
| H | No paid or scheduled correction amount; two other usable USD values 10000 due and 7000 balance leave comparison amount undefined. C1 still links Oct 14, Oct 10 ≤ Oct 14, reported-only ordinary O, failed_on_or_before, evidence, no payment IDs. H2 removes report number: no amount and no exact link, ordinary new-receipt path O. Both original stored reports postdate receipt clock. |

### F2, two decisions in each layout

R denotes receipt (effective Oct 10), T return (effective Oct 14). Stable IDs, sent Oct 14, observed Oct 15, same accepted signer and 10000 paid. Both dates precede N's Oct 17 opening. Generic correction home on Oct 14 is O. Receipt placement on Oct 10 has one eligible cycle O. The return has no pre-existing payment or allocation to reverse. It is a reported return with ordinary binding owner O, names no payment, and supplies failure evidence to the receipt in the same email. The receipt links that report by C1 and satisfies Oct 10 ≤ Oct 14. It is failed_on_or_before, ordinary owner O, kept evidence, with no new payment or payment ID. These are two distinct event results; the receipt disposition is not the return's disposition.

| Claim array | Event array | First decision, T | Second decision, R |
| --- | --- | --- | --- |
| R,T | R,T | Unlinked reported return, home O, no transfer to fail | C1 report, Oct 10 ≤ 14, evidence O |
| R,T | T,R | Unlinked reported return, home O, no transfer to fail | C1 report, Oct 10 ≤ 14, evidence O |
| T,R | R,T | Unlinked reported return, home O, no transfer to fail | C1 report, Oct 10 ≤ 14, evidence O |
| T,R | T,R | Unlinked reported return, home O, no transfer to fail | C1 report, Oct 10 ≤ 14, evidence O |

The enumerated input text does not supply the exact decision tag, prompt, or nonfinancial effect list for an unlinked verified return. Those fields cannot be derived merely by borrowing the receipt's evidence disposition.

### S-73 host and chronology controls

On A/B-R the generic home is N. A16's opened-cycle candidates are O and N; O is oldest, N is latest. C5/T3b requires a *single ordinary owner on the receipt's cycle*, assignReceipt then home. A16 does not specify how to collapse these two eligible receipt choices for this reported-only branch or whether their multiplicity triggers fallback. A unique key, and therefore the exact non-picker occurrence, is underdetermined on both original records and R records. Choosing N from shorthand, choosing oldest O, and emitting a new-receipt picker all require rules the supplied text has not established. Membership, relation, ordinary owner kind and zero named payments are determinate.

| Additional call | Result |
| --- | --- |
| 73-A-R / 73-B-R | Actual Nov 13 15:00Z snapshot includes both reports. A after/Ask, B on-or-before/evidence, as above. Home N, opened choices O,N, single anchor unresolved. |
| 73-A-N / 73-B-N | Only N offered/opened. assignReceipt = home = N. Ordinary N, IDs empty. A after/Ask, B on-or-before/evidence. |
| 73-A-O / 73-B-O | Only O offered/opened. assignReceipt = home = O. Ordinary O, IDs empty. A after/Ask, B on-or-before/evidence. |
| 73-G1-R / 73-G2-R | Oct 5 O home for keyless att-a. Owner O, IDs att-a,att-b, affected O,N. G1 Oct 2 violates bound; G2 lacks endedOn, both failed_after. |
| 73-G1-NH / 73-G2-NH | No home. First att-a skipped for placement only; att-b retained N anchors both. Ordinary N, both IDs, affected N. G1 Oct 2 still violates bound; G2 missing date still fails it. |
| 73-G4-R / 73-G4-NH | First reversed O anchors in host [N] and host []. Both attempts, affected O,N. Both dates contribute and yield failed_after. |
| 73-G3 late | Oct 10 observation of Oct 5 receipt makes Oct 9 report historical. Same exact group, same null anchor, no fallthrough. |
| 73-F1/F4/H/H2 late | Oct 15 15:00Z receipt observation makes Oct 14 reports historical; F1 evidence ordinary O, F4 evidence f1/O, H evidence ordinary O, H2 no report match/new on O. Effective dates and amount semantics unchanged. |

Both report orders, attempt orders, host orders, and reversal of independent attempt/report collections yield exactly these memberships and date tests, including the unresolved two-row A/B anchor.

## S-74 credits

For the Oct 20 mark the 14-day floor is Nov 3, next opening Nov 1, and 35-day cap Nov 24, hence end Nov 3. For Oct 22 the corresponding dates are Nov 5, Nov 1 and Nov 26, hence end Nov 5. Oct 27 is respectively 7 and 5 days after those marks and within both watches. Only credit-meaning USD cents can establish equality. A placed group is a match even when a named member lacks a live allocation. Every credit Ask and Ignore below has Change = [] and Effect = [], with no allocation, bill or host mutation.

| Original | Winning tier, owner and membership |
| --- | --- |
| A | Amount/watch, 10000 each. a1 Oct 20 O then a2 Oct 22 N. Ordinary O, matchesPayment true, Ask naming a1,a2, affected O,N. |
| B | Same members; a1 no key, a2 N. Ordinary N, matchesPayment true, Ask a1,a2, affected N. |
| C | Exact C1 a1 O only. existing_attempt a1, Ask, affected O. a2 C2 stays out despite amount/watch. |
| D1 | Sole amount/watch a1 O. existing_attempt a1, Ask O. |
| D2 | No email or host entry. Actual Oct 27 generic home N (asserted O conflicts), home-only Ignore, no IDs. |
| E | Exact C-G a1 keyless plus a2 N. Ordinary N, matchesPayment true, Ask both, affected N. Keylessness cannot shrink membership to one. |
| F | Exact C-G a1,a2 neither keyed. No placed email match, no host entry. Ignore on actual generic home N. Do not reselect a3 on N, even though 10000 within watch. No named match survives into the home-only terminal decision. |
| G1 | Exact a1,a2 with retained reversed K,K. Ordinary K, matchesPayment true, Ask both, affected K once despite host omission. |
| G2 | Exact a1,a2 with reversed O,N, host empty. Ordinary O, matchesPayment true, Ask both, affected O,N. |
| H1 | Exact a1,a2 both keyless, then host pay-h Oct 20 O equals 10000 and is 7 days before Oct 27, within 35 days. Host match on O, Ask naming only pay-h, affected O. No a3 or keyless email IDs. |
| H2 | Placed C1 a1 on O before host tier. Ask existing_attempt a1, affected O. Neither C2 a2 nor pay-h on N joins. |
| I | Exact a0,a1,a2 sorted Oct 19/20/22. Skip only a0 for placement. First retained key a1 O, ordinary O, matchesPayment true, Ask naming all three IDs, affected O,N. |
| J | With two actually bound identical interpretations, both see a1 on the bill, both exact same 10000 amount/watch match on O. Two nonnull candidates => several-owner credit Ignore, empty changes/effects. The asserted B home-only result does not follow from association with A. Discovery alone would not create B's interpretation. |
| K | Sole due 10000, no credit cents and no number. No credit amount match, including against a1/a2; home-only Ignore at actual generic home N. No payable amount inferred from due. |
| L | Nov 6 is 17 days after Oct 20 and **three days past** Nov 3 watch end. Without number/host entry: home-only Ignore at actual generic home N. |

I: attempt sequences (a0,a1,a2), (a0,a2,a1), (a1,a0,a2), (a1,a2,a0), (a2,a0,a1), (a2,a1,a0), each with allocation sequences (a1-O,a2-N) and (a2-N,a1-O), give the same exact membership {a0,a1,a2}, unit O, affected {O,N}, and zero financial effects (12 layouts).

| Added control | Hand result |
| --- | --- |
| 74-D2-R / 74-D2-O | No matches. Both windows opened by Oct 27 => home N in R. Sole O => home O in O control. Home-only Ignore, no IDs. |
| 74-F-R / 74-F-O | Keyless exact C-G group prevents selecting another email tier, host terminal empty. Home N / O respectively, home-only Ignore. a3's N allocation remains even in sole-O setup. |
| 74-K-R / 74-K-O | No credit operand despite retained cents on both attempts. Generic home N / O respectively; home-only Ignore. |
| 74-L-R / 74-L-O | Same Nov 3 watch end in both, Nov 6 too late. Generic home N / O respectively; home-only Ignore. |
| 74-J-identical | Both actual interpretations read 10000 credit, Oct 27. Candidates (bill-A,bnd-A) = existing a1 O, (bill-A,bnd-B) = existing a1 O. Distinct nonnull owners even though they name the same bill, key and attempt. Several-owner Ignore, no picker. |
| 74-J-home-companion | A reads 10000 => existing a1 O; B reads 7500, with no accepted email/host payment of 7500 => generic home N, home-only. Two nonnull candidates again yield several-owner Ignore, no picker. |

In both J controls, exchanges of A/B interpretation order, binding order and discovering search leave the same two (bill,binding) options in canonical A then B order. One attempt/allocation gives only one permutation. Per-interpretation candidates above describe matching, not two payment actions.

### Card and proposal projection

| Original | Derivation and exact projection |
| --- | --- |
| P1 | Return 10000 Nov 3 is 4 days after att-email Oct 30 O and 2 after pay-user Nov 1 N, within both watches. Ambiguous correction, Reconcile/link-several with both candidates. Non-picker: attempts {att-email}, host {pay-user}, occurrences [O,N]. No unchosen reversal. |
| P2 | Received 7500 Oct 4, sole open T since Sep 14, no prior payment. With eligible bound interpretations A and B, two distinct owner options (bill-A,bnd-A,T) and (bill-A,bnd-B,T), Reconcile/several-owner picker. Proposal candidates equal both owner options; occurrence set [T], named payment IDs empty. Discovery order cannot collapse the options. If only an active binding and no actual interpretation is furnished, it cannot supply an option. |
| P3 | 10000 Oct 23 fits a1 Oct 20 O (3 days) and a2 Oct 22 N (1). Ordinary ambiguous receipt unit O, ask with both IDs, no host IDs, non-picker [O,N]. |
| P4 | Same amounts/distances on pay-o O, pay-n N. Both user entries must survive. Earliest payment Oct 20 on O, unit O under chronological placement. Ask, host ID set sorted [pay-n,pay-o], no attempt IDs, non-picker [O,N]. |
| P5 | 10000 credit Oct 27 after pay-o Oct 14 (13 days) and pay-n Oct 20 (7 days), both within host 35-day limit. Ask naming both host IDs [pay-n,pay-o], no attempts, non-picker [O,N], Change/Effect empty. |
| P6 | Oct 25 failure is five days after the same eligible 10000 host transfer listed under O and N. Named host ID set [pay-shared] once, no attempt IDs. Every host occurrence listing it must appear: non-picker [O,N], even on reversing host row order. This projection alone does not establish precedence between two rows for any single-key host operation. |
| P7 | Exact C-S selects sole scheduled a-s (Oct 22). Its only old allocation on K is reversed and K settled. No live scheduled placement there. Receipt Oct 23 has two open candidate cycles O,N, giving two_cycles picker, named a-s, proposal options and card occurrences exactly [O,N]. Last-held K adds no picker option. No selection or new placement. |
| P8 | Already displaced past K and suspended al-d, current active readable bill. The October 28 displace call cannot originate a second displacement. See separate timing calls below. |

For P1/P3–P6 reversal of independent arrays (including host rows under P6), and P2 discovery in either direction, leaves the explicitly listed memberships unchanged. P3–P5 name all payments, whereas P6 deduplicates the *ID* and still retains both locations. Non-picker union specifies occurrence membership independently of which key is the unit.

### Displacement

All P8 calls use Oct 28 as today, Oct 28 15:00Z as now, Sep 1 through Nov 27 read, bill present, O,N offered, no replaces. Eligibility for first displacement includes a missing due date on or after today, inside the read window, with no prior displacement. A first displacement uses the same now for allocation suspension and cycle marker; suspension is neither a refund nor reversal. Picker options comprise both offered open keys with fingerprints fp-O and fp-N and attempt revision 4. Its stamp excludes stored K/Kf's cycleRevision 9. The named payment's former occurrence is never an option solely because it held that payment.

| Call | Derivation |
| --- | --- |
| Original P8 / 74-P8-later | Sep 7 < Oct 28, and Oct 25 suspension and displacement already recorded. Zero fresh displacement proposals from this call, no new suspension, timestamp or picker. Existing 10000 stays suspended/counts nowhere; this input cannot demonstrate creation of a picker. |
| 74-P8-origin | Missing Oct 30 Kf is in window, 2 days ahead, unmarked, al-d live. Originate one displaced_payment picker for a-d. Suspend al-d (10000) and mark Kf at 15:00Z Oct 28; first/only proposal carries occurrence end_hold/set_displaced (no financial hold exists to release). Offered [O,N], stamp (a-d revision 4, O/fp-O, N/fp-N), no Kf in affected options. Payment needs placing and counts zero pending an answer. |
| 74-P8-origin-today | Oct 28 = today meets inclusive boundary. Same first displacement/suspension, options, stamp and zero count, using Oct 28 key. |
| 74-P8-origin-past | Oct 27 < today. No first displacement or picker; al-d remains live 10000, Kf unmarked. No suspension produced merely by omitting a past occurrence. |
| 74-P8-later-future | Oct 30 still future but already marked and suspended Oct 25. No fresh displacement or picker; preserve original timestamps and zero counted payment. |
| Origin, apply once then reread | After applying the origin proposals (IDs opaque), stored Oct 30 Kf has displacedAt and al-d has suspendedAt at Oct 28 15:00Z; no user answer. Reevaluate with identical host read: zero fresh displacement proposals, no duplicate picker, existing unresolved payment counts nowhere. |
| Origin, replay initial capture | Replay from the initial unmarked Kf/live al-d and original clock, not the post-application state. Reproduces the one first-displacement proposal with the same memberships, stamps and amounts. Reversing host/attempt/allocation/cycle array orders does not change any row above. |

**S-62 independent original.** Nov 10 is on/after Oct 20 and inside Sep 15–Nov 19. CS2 is missing, present bill-A has no replacement, al-1 and al-2 are live. Suspend 6000 and 2000 at Oct 20 16:00Z, mark CS2 displaced at that instant and end its hold/backup. One picker for att-1 (6000) and one for att-2 (2000), subject displaced_payment with the corresponding attemptId, actions pick/reject, medium. Each independently offers [bill-A@2026-10-15,bill-A@2026-11-12]. Each projects needsPlacing to those open options, never the old Nov 10 key. First picker carries occurrence end_hold/set_displaced only once. Total 8000 formerly live on CS2, now zero counted for these two payments on all cycles. No user answer and no reallocation. The source does not give literal host fingerprint values or attempt revision numbers for S-62's stamps.

**S-62 boundary B.** Missing CS2 Oct 20 = today, still inside window. Suspend only al-1 for 6000 at Oct 20 16:00Z, mark displaced, end hold/backup once. One att-1 picker with exactly the same two offered keys and zero counted for this payment. No att-2 or second picker.

## Replay and evidence boundary

Each derivation is reproducible from the same event identities, captured records, row-specific clocks, calendar and stored verdict. Sorting happens after tier membership. An input permutation changes no payment, member date, operand meaning, or effect amount. Answers are absent, including for credit, reconcile, two-cycle and displacement prompts. An unanswered question creates no extra accepted transfer. The only applications described above are the specified within-email correction sequencing and first-displacement state transition. No host writes, independent implementation verification, deployed producer claims or renewed signature verdicts are part of the exercise.
