# Repair 3 challenge 2 — trusted corrections in synthetic S-78

The independent comparison at 27e608b requires Reopen for G-T-O, G-T-N, K-link and the first L-prefix unit. C11 also preserves correction classification, placement, money and actions. The clean pre-edit source at f3eb17e32c991a9184581a4bf70251d88232644d cannot satisfy both instructions on those inputs. L-prefix also has a conflicting payment identity and financial write. These findings precede any change to question coverage.

## Controlling records

Spec 03, “Outcomes”, lists failures tied to one payment before the open-cycle Alert, and “A failure tied to a payment” requires the appropriate reversal. S3-DESIGN-NOTES.md rows 15 and 16 explicitly require a closed cycle for the single-payment Reopen and Correct rules. Row 22 gives open-cycle Alert. C11 C18-7g, 7k and 7l preserve correction permissions and amounts while expanding question coverage. REVIEW-C18-S-78.md specifies the trusted effects and resulting money. These sources and the independent input/working should govern the independent reconsideration.

## Pre-edit observations

All inputs and amounts here are synthetic. The table gives actual pure-engine evidence, with counted spending / remaining in cents. The setup contains no closure, hold or previous failure. Every output includes its recorded facts, rule ID, owner, changes, effects, and per-occurrence combined state in the local trace.

| Case | Accepted comparison | Observed on f3eb17e |
| --- | --- | --- |
| G-T-O and G-T-N | Reopen the selected placement, fail the 10000 attempt and reverse its 6000 and 4000 allocations. | Both anchors were open before the notice, O at 6000/4000 and N at 4000/6000. Both returned R6.open.alert, failed a1, reversed al-01 and al-02, and emitted payment_failed. Both end O 0/10000, N 0/10000. |
| K-link | Reopen, reverse al-K and fail p-old. | The November placement began open at 0/10000. R6.open.alert failed aK, reversed al-K and wrote the failed p-old overlay. October and November ended at 0/10000. The monitoring event was payment_failed. |
| K-missing | Correct on the absent stored p-missing target. No inference of p-near. | R6.failed.correct, reverse al-K, fail aK and write the p-missing overlay. KO and KN both remain 10000/0. |
| K-competitor | Correct, fail the stored p-old instead of p-near. | R6.failed.correct and the p-old overlay, with KO now 0/10000 and KN still 10000/0. |
| K-no-link | Reopen, fail the inferred p-near. | R6.failed.reopen and the p-near overlay. KO remains 10000/0, KN becomes 0/10000. |
| L-prefix, returned 4000 effective October 12, then C1 credit | Reopen at N, overlay p-first as failed. The subsequent credit's secondary pair switches from p-first to p-later. | Unit 1 was R6.open.alert with link none, anchored on O. It produced payment_failed, with no financial change. N stayed at 8000/2000, X and Y at 4000/6000. Unit 2 was R4.credit.ask about a1. Its evaluation state contained no failed overlay. |

S3 computes the selected occurrence's pre-change settlement in correctionFacts (decide.ts), then tests the trusted rules in rules.ts. Matching a single transfer still applies its actual correction on the Alert branch. In L-prefix the October 10 and October 20 host entries are each five days from a1's October 15 date. The independently specified greedy order picks p-first for a1's 4000 secondary allocation on N. resolveCorrection (owner.ts) excludes a host ID already paired to an email transfer from the direct host-entry amount group. The attempt's whole amount is 10000. Its 4000 allocation is not an additional whole-attempt confirmation or amount match. Thus the existing resolver cannot supply the asserted p-first failure. The two distinct donor observations in the paper calculation also require separate public calls. A single public decide input supports both ordered events under one stored verdict and observation. A separate-call control can check the corresponding independent-observation behavior.

The focused probe used the actual decide, applyChanges and combinedOf functions with original claim dates and locked TypeScript. Its source and complete JSON-lines output are in .work/c18-c11-s78/ground.cjs and pre-edit.jsonl. The previous production's one-key refund card is a separate C7 coverage defect. This challenge concerns the existing correction verdicts and the disputed L-prefix stimulus; it does not assign replacement expected values. Independent scenario and, if needed, design adjudication remain with the coordinator.
