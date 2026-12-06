# RAISE-C5-1

- Source: closer (`fix-plan-review-red`), review cycle C5, on `07_CYCLES/C5.handoff.md` (response verbatim in
  `07_CYCLES/C5.closer.md`)
- Section: Material findings
- Position: item 1 of the review

Verbatim:

**1. Medium (contract-tightening). Area: Slice 3, Seams "A receipt's resolution order" (C5, stage 3 / today's step 3b). verdict-class: `minor-local`**

- **The problem (verified):** Today step 3b ties a receipt to a reported failure in two ways (`src/engine/owner.ts:468-472`):
  - by matching confirmation number, or
  - by amount and date, but only when the receipt and the failure do not both carry a number (`!(claim.confirmationNumber !== undefined && f.confirmationNumber !== undefined)`).
- **What the plan says:** Stage 3 matches "reported failures tied by amount and date" (handoff lines 340, 684-686). Stage 1 (*Number*) only looks at attempts. The number tie to a reported failure appears nowhere, even though Seams says "every pair of fits stated".
- **Impact (verified):** When the receipt and the stored failure both carry the same number, the amount route is closed by today's own predicate. Implemented literally, the plan ties that receipt to nothing. It then falls through to step 5 as a new payment and can reach R9.auto. That records a payment BillTap knows was returned, which is the false "paid" principle 7 forbids.
  - `src/engine/__tests__/reviewCycle7.test.ts:46-54` pins exactly this case: receipt C1 Oct 10, stored return C1 Oct 14, expects no `create_attempt` and the cycle not settled.
  - Lines 35-44 of the same file cover the one-email variant, where the email's own return is the reported failure. On a source trace that variant also loses its tie; not run.
  - The Slice 3 "existing resolver tests pass" check would catch the regression, but only as a stop at build time. The plan itself specifies the wrong rule.
- **A choice the plan leaves open (inferred):** Different answers give different owners and names, so the designer has to decide it:
  - Does a number that names a reported failure exclude amount-tied failed attempts, the way "alone when the number names any" does for ended attempts?
  - Today step 3 (a failed attempt with no number, tied by amount) runs before 3b, so the attempt wins: owner `existing_attempt`. Under an "alone" reading, the reported failure wins: owner on the receipt's cycle, no names.
- **Smallest amendment (proposed):**
  - Add the number tie for reported failures to the resolution order, either in stage 1 or explicitly in stage 3.
  - State its precedence against amount-tied failed attempts, plus its relation (from the failure's date) and naming (none).
  - Add a case pinning it, e.g. C18-5f: the reviewCycle7 pair, both supply orders, plus a variant where an amount-tied failed attempt without a number is also present.
  - List `reviewCycle7.test.ts:35-54` under Slice 3 Preserve.
