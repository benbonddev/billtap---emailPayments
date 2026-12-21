# Blind working for S-78-T

I used only the supplied synthetic S-78-T inputs. This is a hand-derived oracle. No code or codec was executed. Amounts below are integer USD cents. A pair of figures is **counted spending / remaining** for that occurrence. Every occurrence owes 10000. A zero balance with no flag is settled. Host rows, their fingerprints, host ceilings and their stored open state stay exactly as supplied. The figures below are for the combined view.

## G — a whole failure with two allocations

The exact confirmation C1 names the single accepted 10000 transfer a1. Neither allocation is a separate match. Oct27 follows Oct20 by 7 days. Its watch ends Nov3 (Oct20 + 14 is Nov3, later than Nov1 and earlier than Nov24). N is the date's home, but the holder of a1 determines the proposal key. Before the failure O is 6000/4000 and N is 4000/6000. Neither is closed. Neither has another counted payment after removing a1. No pair ID is available on either key.

| Case | Least live ID and proposal key | Reversals | Sole ended-history key |
| --- | --- | --- | --- |
| G-T-O | al-01 on O | al-01 O 6000 and al-02 N 4000 | N (al-02) |
| G-T-N | al-01 on N | al-01 N 4000 and al-02 O 6000 | O (al-02) |

Both proposals have bnd-A:1, owner existing_attempt, one actual match a1, known date, R6.open.alert / applied and payment_failed/high. Mark a1 failed effective Oct27 and reverse both allocations at 2026-10-28T15:00:00Z. There is no user-entry overlay, hold or question. Both keys finish 0/10000, open, a combined decrease of 10000 across these disjoint slices. With the same reversal instant and neither suspended, the greatest ID al-02 wins the ended-row tie. Its history represents the single failed attempt (face amount 10000, contribution zero), not another spend. A later reader sees both reversals, not only the reversal at the proposal key.

## K — explicit and inferred transfer partners

The exact number K1 first identifies aK, accepted Oct30, whole amount 10000. Nov3 is four days later and within its watch (Oct30 + 35 = Dec4, Oct30 + 14 = Nov13, next window Dec1, hence end Dec1). The single actual match has owner existing_attempt, bnd-A:1, holder al-K on KN, and a known return date. KO is initially 10000/0 in all four cases. A stored link suppresses the separate accepted email count; where there is no link, the Oct30 KN entry pairs at zero date distance. KO's Oct15 entry is outside the five-day window and there is no allocation on KO.

| Case | Partner and why | KN before | KN counted by others after removing the transfer | Rule, result and effect | After KO ; KN |
| --- | --- | --- | ---: | --- | --- |
| K-link | p-old by explicit ID, on KO | 0/10000 | 0 | R6.open.alert, applied, payment_failed/high | 0/10000 ; 0/10000 |
| K-missing | p-missing by explicit ID, absent everywhere | 10000/0 | 10000 from p-near | R6.failed.correct, applied, payment_corrected/medium | 10000/0 ; 10000/0 |
| K-competitor | p-old by explicit ID, on KO | 10000/0 | 10000 from p-near | R6.failed.correct, applied, payment_corrected/medium | 0/10000 ; 10000/0 |
| K-no-link | p-near by implicit pairing on KN | 10000/0 | 0 | R6.failed.reopen, applied, payment_reopened/high | 10000/0 ; 0/10000 |

For each verified case mark aK failed, carry the selected linkedPaymentId into set_attempt_status, propose the failed overlay for that ID dated Nov3, and reverse al-K (10000, KN) at 2026-11-04T15:00:00Z. The sole ended history is on KN and counts zero. In K-missing the stored identity can be carried through the proposal, but no supplied row for p-missing can lose money or appear in the host. No near-date fallback, unlock or recreated user row follows from a missing read. DD-30 describes an actual disappearance that ends a merge; this fixture supplies neither that transition nor that ended allocation. In K-competitor, changing the status of the explicitly associated KO entry affects KO even though the decision is Correct on KN. K-no-link removes one 10000 from KN, not 20000. None produces a card or reverses an unrelated payment.

### Extra host with the same p-near identity

KX is 10000/0 before and after all four extra cases. It adds zero allocation records. Both unsigned proposals precede R6 at R5.review / reviewed, with payment_needs_review/medium. They retain the known tie to aK and its holder KN. The non-picker question is failure_unverified, medium, unverified, no link in the card, amount 10000, bill-A, options didnt_go_through and did_pay. The named attempt is aK alone. No user entry is a separate action target. Coverage includes the unit and holder KN and the nonreversed al-K key KN. The explicit partner then supplies only occurrences actually listing that partner.

| Variant | Sorted question keys | Counts before → after, KO / KN / KX (each initially 10000/0) |
| --- | --- | --- |
| K-missing-Q unsigned | [KN]; p-missing has no rows | unchanged in all three |
| K-competitor-Q unsigned | [KO, KN]; KO lists p-old | unchanged in all three |
| K-missing-Q verified | no question | all three unchanged, with aK failed and al-K reversed |
| K-competitor-Q verified | no question | KO → 0/10000; KN and KX unchanged, with aK failed and al-K reversed |

For verified -Q use the corresponding original Correct proposal and effect, Nov3 partner overlay and Nov4 reversal instant. In unsigned -Q the attempt stays accepted and al-K live; no overlay or reversal. Neither occurrence of p-near supplies coverage via aK. KN qualifies independently; KX does not.

## J — unsigned correction without a payment

Oct27 is in N's window. There is one binding owner on bill-A, no matching attempt or user entry, and no other payer or target. N is open. R5.review / reviewed wins before R6. Its payment_needs_review/medium effect accompanies a failure_unverified medium question, unverified/no link, 10000 for bill-A, with didnt_go_through and did_pay. Preserve the original local reference if present, empty actual payment membership, and sorted keys [N]. No invented attempt or picker row. O and N each stay 0/10000. No reversal, new payment, overlay or end_hold is justified.

## L and P — evaluation at the credit's own prefix

On bill-A each starting credit matches the **whole** a1 by C1 and 10000, owner one, bnd-A:1. The least live holder is al-01 on O though Oct27's date home is N. Oct27 is 12 days after Oct15; the watch ends Nov1 (later than Oct29, earlier than Nov19). The N allocation is only 4000, but that is the amount of the email row used for pairing on N. Of Oct10 p-first and Oct20 p-later both are exactly five days away. Greedy order chooses Oct10 p-first. O has no partner. The same ID can identify a host row on several supplied keys. In P, aB explicitly points to p-first, but its allocation is on Y and supplies no competing email row on N.

| Prefix at credit | O | N | X | Y | Partner of a1 at N | C7b occurrences of that ID | Sorted question coverage |
| --- | --- | --- | --- | --- | --- | --- | --- |
| L-0 | 6000/4000 | 8000/2000 | 4000/6000 | 4000/6000 | p-first | N,X | [O,N,X] |
| L-separate after unmatched return | 6000/4000 | 8000/2000 | 4000/6000 | 4000/6000 | p-first | N,X | [O,N,X] |
| L-one after unmatched return | 6000/4000 | 8000/2000 | 4000/6000 | 4000/6000 | p-first | N,X | [O,N,X] |
| P-0 (also before the P return) | 6000/4000 | 8000/2000 | 4000/6000 | 8000/2000 | p-first | N,X,Y | [O,N,X,Y] |
| P-one after matched return | 6000/4000 | 4000/6000 | 0/10000 | 4000/6000 | p-later | N,Y | [O,N,Y] |
| P-separate after matched return | 6000/4000 | 4000/6000 | 0/10000 | 4000/6000 | p-later | N,Y | [O,N,Y] |

Every credit proposal above is R4.credit.ask / asked, refund_matches medium, verified, amount 10000, bill list [bill-A], options still_paid and not_paid. The actual named attempt is [a1]; the card retains only its original credit/attempt references. There is no displayed p-first, p-later, or aB target from C7. O and N independently qualify via nonreversed allocations, O also via the current holder. Bill-B's Y can qualify solely by payment identity; it adds neither a second bill to the displayed credit nor an action on another bill. Ask has no effects or changes, so every cell is also the figure after that credit. The rows are per occurrence; sums across duplicate host IDs would not measure unique transfers.

**L first unit.** At Oct12 the date's home is O (Sep16 window; N opens Oct17). Its 6000 counted leaves 4000. The Oct15 email is a whole 10000, not a 4000 transfer, and its payment date has not come. O lists no host payment, and p-later is future. Under the home-cycle lookup for unmatched user entries, there is consequently no target; one binding owner bnd-A:1 on O, link none, R6.open.alert / applied, payment_failed/high, no question. There is a reported Oct12 4000 return/failure for the following read, but no failed attempt, reverse, overlay, or hold release. Do not mark p-first failed by looking for an equal slice elsewhere. The following credit sees a1 accepted, its original two live allocations and the original host rows and partner map.

**Limit of the supplied L matching passage.** The input states the home for an unmatched correction and what date/amount qualify; it does not expressly say which host occurrences are searched for a standalone user-entry match. The L negative result above uses the indicated negative-control reading. If arbitrary future host keys were searched, X has a standalone Oct10 4000 p-first (two days before the claim) without a local email allocation. The exclusions for a1 by date/whole amount would not, on their own, exclude that user row. Defining host candidate scope is necessary to prove the negative from the quoted passages alone; CO2/C7 guard coverage is not such an eligibility rule.

**P first unit.** Event 0 belongs only to bnd-B:1. B1 identifies accepted aB for the whole 4000, effective Oct10, before Oct12. Its watch ends Nov14 (Oct10 + 35, earlier than Dec1). The tied owner is existing_attempt and the holder al-B gives Y even though its supplied window has not yet opened. Y is open before the unit (10000 − 8000 = 2000), and would have only 4000 in other money if the transfer were removed. R6.open.alert / applied emits payment_failed/high with no card. Mark aB failed effective Oct12 with explicit linkedPaymentId p-first, overlay p-first failed Oct12, reverse only al-B on Y at 2026-10-28T15:00:00Z, retain its single failed history on Y with zero counted. Carry the reported return forward. The overlay affects the same ID on N, X and Y. The next N map excludes p-first and pairs a1's live 4000 with p-later; thus N counts 4000 once. X loses its only 4000, Y keeps its unpaired 4000 p-later, O keeps 6000. No al-01 or al-02 reversal, new persisted a1 link, or host edit follows. A stale map would retain X in the credit question. The unchanged P-0 control proves the difference while keeping the same initial host rows, bindings and amounts.

**Separate observations and same observation.** For L-separate and P-separate, make a first conceptual call with obs-unit-1 (Oct12 sent) and then a new call with obs-unit-2 (Oct27 sent), both observed Oct28; use the stated separate-observation convention for P. Pass the projected changes and recorded failure, keeping each observation's verdict and provenance. For L-one/P-one there is exactly one observation obs-L-one/obs-P sent Oct27, with eventIndex 0 returned then 1 credit, one shared verified signer and one call. Keep the other event in its same-call context. L uses bnd-A:1 for each event. P uses only B for the return and only A for the credit despite discovery via A. No event is received or scheduled. The credit-only controls have no prior return or recorded failure and no such sibling event.

## Ordering, projections and replay checks by hand

The abbreviations above expand exactly to the case's supplied keys. O,N,X precede Y in whole-key text order, KO precedes KN precedes KX. Each repeated key appears once in coverage. Reversing G's allocation listing leaves the same least/greatest IDs, while *moving the ID to the other key* is precisely the G-T-N fixture change. Reversing K rows leaves each explicit or implicit partner unchanged. For L/P each independent reversal of host, attempt, allocation, payment, event, interpretation, claim and evidence arrays preserves the observed results: event indices stay attached, the dates break the N payment tie, ID ordering breaks holder ties, membership is deduplicated after identity selection, and candidate bindings come from the event interpretation. A reversal of a singleton has one outcome. No input reversal changes chronological evaluation.

For a plain-JSON question round trip, the expected projections are J [N] with no actual payments; K unsigned extra controls [KN] or [KO,KN] with [aK]; L credit-only, separate and same-call [O,N,X] with [a1]; P credit-only [O,N,X,Y] and P separate/same-call [O,N,Y], each with [a1]. In each case retain its question kind, medium severity, verdict/verified state, the same local displayed references and actions/options in their original order, amount 10000 and bill list [bill-A] as specified above. An inferred coverage-only host entry is never displayed as a new member. These are equality conditions for the complete payload before and after serialization, not permission to invent optional fields.

Independently, for a decision record round trip its plain JSON inputs must validate as version 1. Replay the saved claims and stored verdict with the same unitOwner, candidate interpretations, sibling events, original local references, observation/clock, normalized host rows (including duplicate IDs), cycle records, failures, attempts, allocations and overlays as of *before that unit*. J must replay unsigned Review; each credit must replay verified Ask with the corresponding keys in the table. Reconstruct its question from those captured inputs. For P-one the credit's capture already has the failed aB, reversed al-B and failed p-first overlay; the first unit's capture and P-0 do not. For L-one the return is recorded without changing the allocation or overlay map. The separate-call credit has its own observation and decision capture. A correct rule label cannot establish the correctness of occurrence membership, original references, event identity or card shape. Inputs are sufficient to check expected semantic projections by hand; no complete wire schema, generated local display reference literals, decision IDs, codec output or executable codec is present in the allowed input. Exact byte-level round trips, implementation-specific identifiers and unspecified question fields remain unverified. No S6 token, issuance, user answer or subsequent action result is implied.
