## Investigation Summary

**Findings received:** 1  
**Confirmed:** 1 | **Expanded:** 0 | **Downstream risk:** 0 | **Partially correct:** 0 | **Refuted:** 0 | **Inconclusive:** 0

## Finding 1: A later return removes an earlier correction’s qualifying floor

**Verdict: Confirmed.**

**Required behavior, independently of the patch**

The repair includes R2: “Arrival and supply order never decide the outcome” ([08_HANDOFF.md:214](/workspace/scratch/23f000ce3682/ep/items/FEAT-001-S3/fix-C18/08_HANDOFF.md:214)), grounded in [03-Decisions-and-scheduling.md:21](/workspace/scratch/23f000ce3682/ep/context/specs/BillTap-Email-Payment-Detection/03-Decisions-and-scheduling.md:21).

C10a supplies the correction-only endpoint and expressly includes a counted-payment floor without requiring settlement ([08_HANDOFF.md:793](/workspace/scratch/23f000ce3682/ep/items/FEAT-001-S3/fix-C18/08_HANDOFF.md:793)). A uniquely matched verified return must mark that payment failed and reverse its contribution ([03-Decisions-and-scheduling.md:157](/workspace/scratch/23f000ce3682/ep/context/specs/BillTap-Email-Payment-Detection/03-Decisions-and-scheduling.md:157)).

**Evidence and execution path**

- [relate.ts:140](/workspace/scratch/23f000ce3682/ep/src/engine/relate.ts:140) derives the floor solely from the current combined `countedPayments`.
- A failed host overlay immediately excludes its payment from that collection ([combine.ts:108](/workspace/scratch/23f000ce3682/ep/src/engine/combine.ts:108), [combine.ts:125](/workspace/scratch/23f000ce3682/ep/src/engine/combine.ts:125)).
- The current-revision, payment-dated return route selects this endpoint ([owner.ts:642](/workspace/scratch/23f000ce3682/ep/src/engine/owner.ts:642)). Host matching rejects an entry outside it ([owner.ts:675](/workspace/scratch/23f000ce3682/ep/src/engine/owner.ts:675)).
- Without `link: 'one'`, `linkedCorrectionChanges` emits no failure change ([decide.ts:419](/workspace/scratch/23f000ce3682/ep/src/engine/decide.ts:419)).

I reproduced both delivery orders through `decide` and `applyChanges`, preserving the supplied host and all authority inputs:

| Delivery order | Older payment endpoint when its return is evaluated | Final remaining |
|---|---|---:|
| $100 return, then $50 return | November 2 | $200 |
| $50 return, then $100 return | October 25 | $100 |

In the second order, the November 3 return first writes a failed overlay for the November 1 payment. Evaluating the November 2 return then produces `R6.open.alert` with **no changes**. The $100 payment continues counting.

**Assumption check**

The finding correctly identifies delivery order as the cause. It does not demonstrate incorrect arithmetic for a fixed evaluation snapshot: the helper follows C10a’s literal current-combined-result calculation. The missing behavior is preserving the required effective-date interpretation across processing of the same correction evidence.

C10a’s disclaimer concerning arbitrary schedule/host/payment changes ([08_HANDOFF.md:812](/workspace/scratch/23f000ce3682/ep/items/FEAT-001-S3/fix-C18/08_HANDOFF.md:812)) does not exempt this reproduction: the host, schedule and original payments remain identical; only delivery order of the two verified corrections changes.

**Scope and coverage**

Both went-out email-attempt and host-entry amount/date routes share the vulnerable helper. The reproduced path uses host entries. Exact identifiers bypass this amount/date test. Existing floor tests at [reviewCycle18.test.ts:2444](/workspace/scratch/23f000ce3682/ep/src/engine/__tests__/reviewCycle18.test.ts:2444) test the initial counted floor, not these sequential correction permutations.

**Answer to the focused question**

Yes. Leaving this unresolved leaves the item’s R2 arrival-order requirement incorrect, and leaves a qualifying verified return unable to remove its payment’s contribution in one delivery order.

The working checkout reported HEAD `3a710966`; a successful `git diff --quiet` confirmed that all source and fixture files used in the reproduction are identical to dispatched candidate `5dd687807ab76071fce23888c1a244bf75f80a22`. No prior implementation was inspected and no files were edited.
