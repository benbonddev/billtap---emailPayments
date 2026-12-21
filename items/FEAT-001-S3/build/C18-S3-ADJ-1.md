# Repair 3 adjudication 1 — trusted corrections in S-78

**Verdict: the design holds.**

The challenge correctly identifies an incompatibility between the accepted S-78 expectations and preservation of the existing correction behavior. It does not establish a defect in C7a/C7b or a reason to enlarge those changes into correction classification or payment matching. The disputed outcome expectations and L-prefix stimulus require separate scenario correction and independent comparison.

## Basis and limits

I read the challenge verbatim, the fix-C18 handoff, the controlling module context/specifications and active rulings, the parent FEAT-001 handoff, S3-DESIGN-NOTES, S-78 inputs/working and C18-ACCEPTED. Source references below are to committed module source at `f3eb17e32c991a9184581a4bf70251d88232644d`, read through `git show`. I did not inspect tests, other reviews, unpublished probes, BillTap or real data. This is independent source tracing and hand calculation, not a claim to have run the challenge's probe or to have verified application availability.

## Open-cycle classification and required financial correction

Spec 03, Outcomes rule 6, explicitly gives Alert for “any of these on an open cycle” (line 52). Its Alert row likewise specifies an open cycle (line 66). The preceding linked-payment Reopen/Correct bullets and rows omit a pre-state qualifier, so the prose has overlapping descriptions; reading those bullets alone as an unconditional instruction to Reopen would discard the explicit open-cycle clause. S3's recorded resolution of that overlap is precise: `cycle` is the **pre-change** combined state (S3-DESIGN-NOTES:142–145), rules 15/16 require closed and rule 22 handles open (182–189). A9 expressly requires Alert with one tied payment to mark that payment failed/cancelled and reverse its allocations (518–519). Thus Alert is not a refusal to correct a known transfer.

That reading preserves Spec 03's separate financial obligation, “A failure tied to a payment” (157): mark the identified payment failed and reverse its allocations. The passage does not require changing an already-open cycle into a newly reopened state. The parent handoff's DD-30 also requires the failed overlay for a resolved email/user pair (485–490). None of active D-011–D-014 changes this classification rule; they govern statement balances and closures.

The pinned source implements those contracts:

- `decide.ts:482–500` determines pre-change closure separately from hypothetical post-correction coverage.
- `rules.ts:104–110` requires closed for the single-payment Reopen/Correct rules; `139–144` selects Alert for open.
- `decide.ts:383–418` ends the matched attempt, reverses every allocation without `reversedAt`, and writes its selected partner's failed overlay. `correctionOutcome` calls this for Alert as well as Reopen/Correct (`1100–1107`). Only the Reopen route additionally clears a closure. The effect is `payment_failed` for Alert, consistent with Spec 03's Monitoring table (249–251).

The independent arithmetic distinguishes the disputed cases:

| Input | Before, counted/remaining cents | Required correction and classification under the preserved contract |
| --- | --- | --- |
| G-T-O / G-T-N | O 6000/4000; N 4000/6000. Neither cycle is closed. | C1 identifies a1. Fail a1 and reverse both allocations, totaling 10000. O and N become 0/10000. The chosen O or N anchor remains an open-cycle **Alert**, with `payment_failed`. |
| K-link | KO 10000/0; selected KN 0/10000. The explicit link suppresses the KN email contribution; it does not move placement to KO. | Fail aK, reverse al-K and fail stored p-old by overlay. KO and KN become 0/10000. KN was open, so **Alert**. |
| K-missing / K-competitor | KN 10000/0, independently covered by p-near before and after the selected stored-link correction. | **Correct**. Keep the defined p-missing/p-old selection, including a missing target's overlay; do not infer p-near. |
| K-no-link | KN 10000/0, its email row paired with p-near. | Fail aK/p-near and reverse al-K. KN becomes 0/10000: **Reopen**, because it was closed before this correction. KO stays 10000/0. |

These figures follow allocation amounts and explicit/inferred pair suppression, not the implementation's reported totals. The source paths above establish why the challenge's observations are compatible with that calculation. C18-7g requires the trusted control to reverse both allocations; it does not prescribe Reopen for a pre-existing open partial cycle. C18-7k likewise requires the stored-link overlay and reversal without replacing the preserved classifier.

## Separate L-prefix scenario issues

The first unit cannot supply the asserted p-first correction under the supplied matching contract. The input says a1 is one **10000**-cent transfer dated October 15, split 6000/4000; the October 12 return is **4000** without an identifier. An allocation's 4000 is not another 4000-cent attempt. S3 notes A21(1) counts a user entry already paired to an email transfer once, as the attempt (631–635).

On N, a1's 4000 allocation row dated October 15 is within five days of both p-first (October 10) and p-later (October 20). The existing greedy date/ID rule selects p-first. Therefore p-first is already the paired host entry, not an additional direct-payment candidate. The pinned source makes the distinctions explicit: allocation-local rows in `combine.ts:301–323`, greedy pairing in `203–233`, whole-attempt correction amount/date matching in `owner.ts:637–656`, and exclusion of paired host IDs from the independent entry group in `664–673`. The return neither matches a1's whole amount/date nor gains a separate p-first target merely because its secondary allocation matched p-first for counting. p-later is also dated after the return. No failed p-first overlay follows from these inputs, and the later credit has no legitimate overlay prefix that could switch its partner to p-later. Coverage must not invent that financial write to exercise its map invalidation test.

There is also a distinct API-shape problem. S-78.inputs:115 supplies two observations and verdicts within one ordered public call. `DecideInput` has one observation/verdict (`types.ts:92–100`); `EngineEvent` adds interpretations, not per-event observations (`44–50`). The parent C4 and S3 notes §1 describe one email's events. Separate public calls can represent distinct emails, but do not exercise the required same-call original local-reference/evaluation-prefix case. The scenario must distinguish these two obligations. The same distinct-observation wording in I-local needs this correction without dropping its genuine same-call local-reference test.

## Obligations affected

- **Scenario gate:** revisit only the disputed S-78 G-T/K-link outcome/effect expectations and L-prefix's stimulus/identity/financial prefix, with fresh independent calculation and comparison. C18-ACCEPTED expressly permits a contested fixed expectation to return with its controlling rule and hand calculation. Preserve the original records.
- **Repair 3 C18-7g–7l:** retain the complete C7a/C7b occurrence union, both-allocation trusted reversal, stored-link precedence/no fallback, full pair-map controls, evaluation-prefix freshness, picker/payment-row exclusions and reconstructed-proposal observations. Resolving these scenario errors does not clear that implementation or its coverage checks.
- **Preservation and replay:** retain correction placement, matching, money, actions, outcome classification and associated monitoring events. C11's selection/evaluation snapshots must reproduce those actual identities; replay equality is not permission to substitute the scenario's desired target.
- **Later S6:** secondary-key issuance, stamps and guarded answers remain unbuilt obligations. This adjudication proves no application action or real-host behavior.

No correction-rule redesign is authorized by this challenge. The separate current C7 coverage defect remains to be implemented and reviewed against valid, independently settled scenarios.
