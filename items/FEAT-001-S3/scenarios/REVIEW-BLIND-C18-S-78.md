# S-78 independent working

I used the synthetic records and governing passages in S-78.inputs.md. Each row starts afresh unless it explicitly has two units. Figures below are USD cents. A pair of figures means **counted spending / remaining** on the indicated occurrence. Counted payment totals equal spending. The subtraction is from 10000 and floors at zero. An excess payment still counts in full for spending. For example, 6000 + 10000 gives 16000 / 0, not 10000 / 0. There is no adjustment or interest. An omitted host has no host projection.

## How to read the results

O, N, X, Z and Y are the full occurrence keys defined by the fixture. In every set below, the order is full-key text order: O, N, X, Z, Y, omitting nonmembers. In particular X precedes Y even though its due date is later. For K the order is KO, KN. Host ordering, evidence ordering and storage ordering do not break a tie. Both directions and every product of the independent reversals have the same membership and arithmetic. This conclusion concerns the specified deterministic rules; where an owner tie-break or wire format is missing below, reversing an input cannot supply it.

For a non-picker question I start with its unit key, add every named attempt's independently computed last holder and every non-reversed allocation key of that attempt, then add host keys listing a named or paired user ID. A recorded link takes precedence even if the ID is absent. Otherwise I ask what the *whole* correction map on each supplied allocation key gives that particular attempt. I neither extend to allocations of competing attempts nor follow an ID from one namespace to another. An inferred partner is a coverage witness, not an extra displayed member. These are S3 results before an answer.

The following conventions apply to every table:

* An attempt or host ID in a membership column denotes a reference to that actual record, of its original kind. If only attempts are named, displayed membership contains those attempts and no user entries; conversely for a direct user entry. A coverage witness is identified separately. Amount is the question/proposal amount, not a sum of membership amounts. All ordinary cases concern bill-A only, even if a repeated user ID also occurs on Y. The two-bill picker genuinely concerns bill-A and bill-B.
* **Review** on an unsigned matched failure keeps the attempt accepted and offers `didnt_go_through` and `did_pay`. **Reconcile** on several plausible payments offers `didnt_go_through` for each actual choice and `reject`. A receipt Ask for another accepted payment has type `other_accepted`, reason `another_payment_email`, medium priority and `same_payment` / `separate_payment`. A refund Ask offers `still_paid` / `not_paid`. No answer is taken, no pairing is persisted and the questions change no money. Credit Ask has empty changes and effects. These are payment choices, not occurrence choices. Coverage keys never become additional candidates, bills or options merely because they are covered.
* For a trusted correction the projection shows the failed payment and reversals/failed overlay indicated below. There is no simultaneous credit, refund expense, replacement receipt, host deletion or second negative spending line. Combined figures are after that proposal. In a question-only row figures before and after are identical. No S6 issuance or execution is part of these results.

## 7g. Split failure and competing matches

The least live ID is al-01. This puts a1's last holder at O for G-O and at N for G-N. Swapping the keys carried by the IDs does not swap the amounts on the two occurrences. On Oct 27 the Oct 20 and Oct 22 payments are within watch; for October the ends are Nov 3 and Nov 5 respectively. C1 selects a1, while the unnumbered 10000 failure can match either accepted 10000 attempt. Amount comparisons use the transfer amount, not al-01's 6000 or 4000.

| Case | Unit and ownership facts | Named members / options | Question coverage | O | N | Change and effect |
|---|---|---|---|---:|---:|---|
| G-U-O | Review, existing a1 on O | a1 | O,N | 6000 / 4000 | 4000 / 6000 | No financial change or effect |
| G-U-N | Review, existing a1 on N | a1 | O,N | 6000 / 4000 | 4000 / 6000 | Same |
| G-A | Reconcile, several payment matches, both held on O | a1,a2; proposal candidates are the owner options | O,N | 16000 / 0 | 4000 / 6000 | Both payments unchanged |
| G-A-N | Reconcile, several payment matches, a1 held on N and a2 on O | a1,a2; proposal candidates are the owner options | O,N | 16000 / 0 | 4000 / 6000 | Both payments unchanged |
| G-T-O | Trusted correction, existing a1 on O | a1, no partner | No pending question | 0 / 10000 | 0 / 10000 | Fail a1 on Oct 27; reverse al-01 O and al-02 N |
| G-T-N | Trusted correction, existing a1 on N | a1, no partner | No pending question | 0 / 10000 | 0 / 10000 | Fail a1 on Oct 27; reverse al-01 N and al-02 O |

Every claim amount is 10000. The ambiguity has one option per payment even when both holders are O. C7's additional key N does not give G-A a new owner option. In G-A-N the two matching payment/holder associations are a1/N and a2/O. The numbered trusted correction removes 6000 from O and 4000 from N, retains ended history and leaves the original Oct 20 effective date intact. Both host occurrences were already open. No trusted correction asks the user to allocate 10000 to either holder.

## 7h. Last holder and rank controls

All units are Review of a1 for 10000, with the same two Review actions, bill-A only, no named user payment, no correction overlay and no money change/effect. The unit is the holder shown. None of the supplied unlinked host payments has a live eligible equal-amount email on its occurrence to infer a pair with.

| Case | Holder | Question keys | O | N | Working |
|---|---|---|---:|---:|---|
| H-repeat | O | O,N | 6000 / 4000 | 4000 / 6000 | Two distinct 2000 email rows count; N is covered once |
| H-absent | O | O,N | 6000 / 4000 | absent | Retained N and its 4000 allocation survive missing host N |
| H-suspended | O | O,N | 6000 / 4000 | 0 / 10000 | 4000 needs placing; no counted N row |
| H-merged | O | O,N | 6000 / 4000 | 4000 / 6000 | Only pN counts on N |
| H-mixed | O | O,N | 6000 / 4000 | 4000 / 6000 | Merge outranks suspension; only pN counts |
| H-reversed | O | O | 6000 / 4000 | 0 / 10000 | Reversed N history has zero contribution |
| H-reversed-mixed | O | O | 6000 / 4000 | 4000 / 6000 | Reversal outranks both other marks; pN remains a counted host entry, not a named or inferred question member |
| H-only-reversed-O | O | O | 0 / 10000 | 0 / 10000 | Oct 26 O reversal is later than Oct 25 N |
| H-only-reversed-N | N | N | 0 / 10000 | 0 / 10000 | Oct 26 N reversal is later than Oct 25 O |
| H-no-live | O | O,N | 0 / 10000 | 4000 / 6000 | Suspended O is the last holder and 6000 needs placing; only pN counts on N |

## 7i. Receipt, refund and ordered local record

| Case | Unit / ownership | Named or displayed members | Question keys | Combined projection |
|---|---|---|---|---|
| I-receipt | Received Oct 23, 10000, bill-A, another-accepted Ask on O | a1,a2 are same-amount potential attachments; no host ID | O,N | O 16000 / 0; N 4000 / 6000 |
| I-refund | Credit Oct 27, 10000, single exact C1 group; existing a1, anchor O | a1 | O,N | O 6000 / 4000; N 4000 / 6000 |
| I-secondary-before | Same as I-refund | a1 | O,N | O 6000 / 4000; N 4000 / 6000 |
| I-secondary-after | Same credit, same owner a1 and O anchor | a1 | O,X | O 6000 / 4000; N 0 / 10000; X 4000 / 6000 |
| I-local unit 1 | Verified received Oct 23, C-NEW, bill-A/N, only eligible open cycle, 10000 | New call-local attempt and its new allocation | No pending question | N 10000 / 0; O has zero spending and remains user-skipped/settled |
| I-local unit 2 | Verified credit Oct 27, 10000, existing-attempt ownership on N, exact C-NEW group read from unit 1 | Original local attempt reference; its allocation supplies N | N | N 10000 / 0; O remains as above |

The two receipt candidates are three days and one day away, with no conflicting supplied receipt confirmation. The receipt does not count a third transfer or change either candidate. The credit rows ask the refund question with empty changes/effects, even when the same credit amount covers both allocations exactly. The after case relocates an input allocation, not money through a proposed user action. I-local proposes one accepted Oct 23 attempt for 10000 and one live N allocation for 10000. Its contribution meets N's 10000 obligation. The second unit neither creates another payment nor substitutes an eventual permanent ID. O's host supplies remaining/ceiling zero and its stored closure is user-skipped, with no 10000 payment to count.

## 7j. Control projections and capture

| Case | Unit, members and scope | Amount, options and effect | Combined projection |
|---|---|---|---|
| J-row | Accepted a1, owner/holder O, bill-A; email payment row is specific to a1 and the displayed allocation's occurrence | al-01 on O displays 6000; al-02 on N displays 4000 when displaying N. No expanded question or correction | O 6000 / 4000; N 4000 / 6000 |
| J-no-attempt | Unsigned failure, ordinary binding/home O, Review; no actual attempt, user ID or pair; coverage O | 10000, Review buttons, no money movement | O and N each 0 / 10000 |
| J-picker-cycles | Received for bill-A, true cycle picker; no payment member or pair; coverage exactly O,N | 10000, choose between eligible O,N; no placement before answer | O and N each 0 / 10000 |
| J-picker-bills | Received, true two-bill picker; bill-A/O and bill-B/Y; no payment member or pair; coverage exactly O,Y | 10000, choose between O,Y; no placement before answer | O and Y each 0 / 10000 |
| J-picker-displacement | Displacement of a-d revision 4, holder Z, bill-A; actual picker covers only O,N | 10000, `displaced_payment`, medium, `pick` / `reject` with offered O,N; no move before answer | O and N each 0 / 10000; absent Z has 10000 suspended |
| J-codec | Reconstruct I-refund on O with a1, keys O,N; separately reconstruct I-local credit on N with the original local attempt ref, keys N | Both credits 10000, bill-A, same refund options and empty changes/effects as original; compare complete memberships and their types | Respective I-refund and I-local unit 2 figures |
| J-secondary-guard | First capture O,N; reevaluation has O,X. O and the attempt alone cannot distinguish the targets | Same I-refund owner, amount, options, empty changes/effects. Later guard scope includes secondary membership; no S6 token or answer | Respective I-secondary-before and I-secondary-after figures |

The displacement stamp carries attempt revision 4 and fingerprints of the offered O/N hosts; Z's cycleRevision 9 is not a substitute. JSON reconstruction uses the captured verdict and preserved identity/reference type and does not rediscover a payment or re-resolve local identity by spelling. These are expected properties, not an actual codec or S6 run.

## 7k. Stored links and direct correction partner

The named payment in the unsigned question is the actual attempt aK, held on KN. Its amount is 10000, and Nov 3 is within the watch ending Dec 1 (Oct 30 + 35 days is Dec 4). All are bill-A. Unsigned means Review, no money changes or effects. Verified means trusted single correction of aK dated Nov 3, reversing al-K on KN and retaining Oct 30 as the original accepted effective date. A partner failure is an overlay dated Nov 3, not an erasure of its host entry. The verified variant has no pending question or Review buttons.

| Case | Partner and unsigned question keys | Unsigned KO | Unsigned KN | Verified KO | Verified KN | Partner effect of verified correction |
|---|---|---:|---:|---:|---:|---|
| K-link | Stored p-old; KO,KN | 10000 / 0 | 0 / 10000 | 0 / 10000 | 0 / 10000 | Fail p-old on KO |
| K-missing | Stored p-missing, no listing; KN | 10000 / 0 | 10000 / 0 | 10000 / 0 | 10000 / 0 | Stored partner ID p-missing; no supplied host entry changes its counted status |
| K-competitor | Stored p-old; KO,KN | 10000 / 0 | 10000 / 0 | 0 / 10000 | 10000 / 0 | Fail p-old; p-near on KN survives |
| K-no-link | Implicit p-near; KN | 10000 / 0 | 10000 / 0 | 10000 / 0 | 0 / 10000 | Fail p-near on KN; p-old survives |

In K-link the linked email does not add an independent 10000 on KN. In K-missing an absent host row supplies no occurrence and cannot trigger fallback to p-near. Applying the supplied DD-30 instruction literally gives a failed overlay addressed to the stored partner ID; it supplies no missing host key or counted row. In K-competitor p-near is the same day and amount, but the writer follows the stored cross-occurrence partner. Without the stored link, p-near is the equal-amount local match and KO's Oct 15 entry cannot claim a KN allocation. If a later action guards this scope, KO is required in the link cases even though KO has no aK allocation.

## 7l. Complete map, repeated user entries and changing prefix

Except for L-direct-user and the first L-prefix unit, every proposal is the 10000 credit Ask for the one exact C1 attempt, with existing-attempt ownership, unit/anchor O, and bill-A. Named membership and displayed choice set comprise a1 alone (the actual attempt spelled p-first in L-spelling). None explicitly names a user payment. All these questions offer the refund buttons and have empty changes and effects. Figures are per occurrence and do not suppress a host entry on X/Y merely because its ID also occurs on N. The pair column shows a1's correction-map result, not a newly written relationship.

| Case | Pair; question keys | O | N | X | Y |
|---|---|---:|---:|---:|---:|
| L-secondary | p-first; O,N,X | 6000 / 4000 | 4000 / 6000 | 4000 / 6000 | — |
| L-entries | p-first; O,N,X | 6000 / 4000 | 8000 / 2000 | 4000 / 6000 | 4000 / 6000 |
| L-competition | p-first; O,N,X | 6000 / 4000 | 8000 / 2000 | 4000 / 6000 | 4000 / 6000 |
| L-existing-link | p-later; O,N,Y | 6000 / 4000 | 8000 / 2000 | 4000 / 6000 | 4000 / 6000 |
| L-overlay-amount | p-later; O,N,Y | 6000 / 4000 | 9000 / 1000 | 5000 / 5000 | 4000 / 6000 |
| L-overlay-failed | p-later; O,N,Y | 6000 / 4000 | 4000 / 6000 | 0 / 10000 | 4000 / 6000 |
| L-manual-exclusion | p-later; O,N,Y | 6000 / 4000 | 8000 / 2000 | 4000 / 6000 | 4000 / 6000 |
| L-manual-email | none; O,N | 6000 / 4000 | 8000 / 2000 | 4000 / 6000 | — |
| L-repeat-one-key | p-first; O,N,X | 6000 / 4000 | 4000 / 6000 | 8000 / 2000 | — |
| L-repeat-many-keys | p-first; O,N,X,Y | 6000 / 4000 | 4000 / 6000 | 4000 / 6000 | 4000 / 6000 |
| L-missing-key | none; O,N | 6000 / 4000 | absent | 4000 / 6000 | — |
| L-ended-key | none; O | 6000 / 4000 | 4000 / 6000 | 4000 / 6000 | — |
| L-spelling | none; O,N | 6000 / 4000 | 4000 / 6000 | 4000 / 6000 | — |
| L-direct-user | no attempt; named user p-first; N,X (see anchor note) | 0 / 10000 | 4000 / 6000 | 4000 / 6000 | — |
| L-prefix credit alone | p-first; O,N,X | 6000 / 4000 | 8000 / 2000 | 4000 / 6000 | 4000 / 6000 |
| L-prefix unit 1, after return | direct p-first correction, no pending question | 6000 / 4000 | 4000 / 6000 | 0 / 10000 | 4000 / 6000 |
| L-prefix unit 2 | p-later; O,N,Y | 6000 / 4000 | 4000 / 6000 | 0 / 10000 | 4000 / 6000 |

* On N the eligible split row is **4000**, not a1's transfer total of 10000. Oct 19 precedes Oct 20, so with two host entries and one email, p-first wins; N counts both host entries but counts no extra 4000 for the paired email. With competition, a1 Oct 20 precedes a2 Oct 21. The complete map gives a1/p-first and a2/p-later. Only a1's result propagates. When a2 has a stored p-first link, p-first is already claimed and the map gives a1/p-later. The credit still explicitly names only a1.
* A 5000 overlay changes the effective p-first amount for every listing of that ID; on N, 5000 + 4000 is 9000. A failed p-first overlay contributes zero everywhere. DD-34 excludes the p-first/a1 pair but keeps the manual host payment counted. A manual email a1 cannot pair; on N the two independent 4000 payments then sum to 8000.
* Two identical host listings on X have explicit total 8000 and host remaining 2000, but the question contains one X. With an additional listing on Y, the question gains one Y without a new bill option. Missing N prevents a map result but does not remove the retained non-reversed N allocation. Reversed N retains history, supplies no live row or map partner and has no last-holder claim against live O. In L-spelling the named attempt is literally p-first but the X entry is in the user-payment namespace; neither actual linkage nor local pairing establishes an association.
* L-direct-user is a verified 4000 credit, no confirmation. The accepted Oct 19 host entry is within watch on Oct 27. There is one distinct named user payment p-first, displayed once, zero named attempts, and two matching host keys N,X. Refund buttons, no changes/effects, bill-A. The matched payment anchors the credit (N if the first matched listing is taken in canonical full-key order). Which repeated host listing becomes the unit anchor does not change N,X provided a matched listing anchors it.
* In L-prefix the Oct 12 return for 4000 selects the Oct 10 host entry p-first. The Oct 20 host entry is in its future; the Oct 15 email has a different transfer amount and is also in its future. The first unit is a trusted direct user correction to p-first for 4000, with failed overlay dated Oct 12; no a1 reversal and no change to p-later. N and X each lose the p-first contribution. In the control, both 4000 host dates are exactly five days from a1 Oct 15, so the earlier p-first wins. After the first unit the Oct 27 C1 credit still matches a1. With failed p-first removed from eligibility the newly evaluated map returns p-later; Y replaces X in the question's coverage. Dates of the two decisions are independent of their common Oct 28 evaluation clock.

## Boundaries of the supplied oracle

The input gives semantic owners and actions for the matched-payment cases and the scope of the picker options. It references parts of Specs 03/05/07 and D-005 without reproducing their complete owner, action, projection and writer contracts. In particular it does not give the serialized form of display refs, generated IDs, exact Change/Effect variant names and fields, payment-row card action list, full picker button labels, exact closure/reopen record format or trusted-correction card schema. I have identified the actual referents and financial operations rather than assigning invented wire values. The text supplies the equality of Reconcile candidates and owner options but no complete rule for the primary unit tie-break across different holders in G-A-N or the canonical anchor of a direct user ID listed on two hosts. The full receipt membership/owner algorithm is likewise only summarized; the I-receipt entries are the two matching accepted transfers, not a claimed serialization of a card. Where a stored ID has no host, DD-30 specifies failing the partner but the excerpt does not specify whether persisting an orphan overlay has a separate existence precondition. These omissions do not affect the numeric figures or the covered host listings above.
