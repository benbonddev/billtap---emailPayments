---
phase: vet2
status: needs-decision
verdict: incomplete
gate_round: 1 (of the C12-1 re-entry 3 delta)
map_source: inline-unreviewed
date: 2026-12-23
---

# Gate Verdict: FEAT-001-S3 cycle-18 repair, re-entry amendment (C10c and C10d)

No output path was supplied, so I return the verdict for you to save. I wrote nothing in either repository.

- **Scope:** I judged only the C12-1 delta, not the sections marked already cleared.
- **Evidence:** I read the source, the specs, NOTES A21–A27, and the S-77 lines on this case. I also ran your order scripts and my own prototypes in `/tmp/gate`.
- **Not opened:** DESIGN, DIAGNOSIS, VERIFICATION-10 and earlier gates. If DESIGN.md already settles a point below, APPROACH.md still needs to say so.

## Proposal (verbatim summary)
- **C10c** computes a correction's reach from an "as-paid" reading, in which payments that went out and later ended are read as they were before that. Three reads in `src/engine/owner.ts` use it; "Nothing else does", and nothing is stored.
- **C10d** states once which end date a correction gets, by kind, date meaning and sender. It applies the same rule where a receipt meets a failure already read or read beside it.

## Assumption Ledger
| # | Assumption | Status | Evidence |
|---|---|---|---|
| 1 | Reach depends on payments that still count, so ending one shortens another's | verified | `relate.ts:88-93, 140-143`; `combine.ts:127-135`. The $100/$50 case leaves $200 or $100 owed by order. |
| 2 | C10a's later end reaches stored payments only, so the three readings of one receipt and its return disagree | verified | `owner.ts:642-645` against `owner.ts:329-332`. Baseline: $100, $0, $0. |
| 3 | C10c makes two corrections agree in both orders | verified in the cases run, not proved | See "What holds". |
| 4 | The as-paid reading must also choose the cycle | verified | `allocation.ts:42-52`: a live tie picks the least id, an ended tie the greatest. |
| 5 | The reading comes from the supplied state, so replay derives the same one | verified | `replay.ts:41-71` resolves from the recorded states. |
| 6 | Three as-paid reads are enough | **wrong** | The receipt-side end (`owner.ts:329-332`) also depends on ended payments. Element 1. |
| 7 | "A receipt and its correction (same money in three readings)" | **wrong** | Fails when another payment on the cycle has already ended. Elements 1 and 2. |
| 8 | The end can be chosen by sender where a receipt meets a failure read earlier, with record shapes unchanged | **wrong** | `ReportedFailure` holds only `billId`, `claim` and `observationId` (`types.ts:71-75`). Element 3. |
| 9 | The blast summary is complete | **wrong** | C10d reverses an accepted S-77 case. Element 4. |
| 10 | B3: later decisions carry later instants | unverified here | Recorded as an S6 obligation. The as-paid reading needs it to tell which allocations a correction reversed. |

## Verdict & Reasoning
**(d) incomplete.** The direction is right. The owner is right too: the end date is computed in `owner.ts`, and a derived reading adds no durable field. C10c should stand. C10d leaves the receipt side underspecified, and as written it creates new order-dependent money, including a false "paid".

**What holds.** I prototyped C10c and C10d.

| Order sweep, 3,000 cases per run | Cases where money differs by order: before | After |
|---|---|---|
| Distinct amounts, current sender | 69 | 0 |
| Equal amounts, current sender | 50 | 0 |
| Distinct amounts, earlier sender | 32 | 0 |
| Equal amounts, earlier sender | 15 | 0 |
| Split allocations, current sender | 121 | 35 |

- A second seed gave 0, 0 and 36 for the current sender.
- I read five of the split cases left over. Two trace to pairing and closure handling, not end dates. The rest I did not trace, so do not claim split allocations are order-free.
- Problem 2's own case gives $100 in all three readings.
- Cycles closed as skipped or nothing due agreed in both orders.

**What fails.** October owes $100. Payment B, $50 paid Nov 1, was returned Nov 3 and has already been read. Receipt A is $100 dated Oct 10, with a return dated Oct 28. Under 03:140 and 03:155 A is watched through Nov 2, so the return ties and October owes $100.

| Build | A's return | Receipt first | Return first | One email |
|---|---|---|---|---|
| Today | explicit or sent-dated | $0 | $0 | $0 |
| As written (three reads only) | explicit | $100 | **$0** | **$0** |
| As written | sent-dated | $100 | **$0** | **$0** |
| Receipt side also reads as-paid | explicit | $100 | $100 | $100 |
| Receipt side also reads as-paid | sent-dated | $100 | **$0** | **$0** |
| As-paid, plus the receipt itself placed on its cycle | explicit or sent-dated | $100 | $100 | $100 |

Today's three readings agree on the wrong figure. The proposal fixes only one of them, so it adds a disagreement in this case. The stated limit, "a correction and the receipt of a third payment", does not cover it: this is A's own receipt and A's own return.

## Missing Elements
1. **The as-paid reading on the receipt side.** C10c limits it to three reads and says "Nothing else does". C10d then needs the same end at a fourth place, `watchedAt`, which serves both the reported-failure route and the same-email route. Name it as an as-paid read, or A23 (3) fails for explicit returns.
2. **The receipt itself in that reading.** The ordinary end moves only when the previous cycle is settled with counted payments (`relate.ts:87-94`). A stored receipt can settle it; an unread one cannot. So sent-dated returns still disagree after element 1, and cancellations use the same end. State that the reading treats the receipt as paid on its assigned cycle, or name this as an accepted limit and withdraw the "three readings" claim. In my prototype, placing the receipt fixed the sent-dated and explicit cases and broke no further test.
3. **The sender of a failure read earlier.** `reportedFailuresOf` filters by bill only (`owner.ts:308-314`), and the record has no binding or revision.
   - Tested case: a revision 1 return dated Oct 25 and a revision 2 receipt dated Oct 10. By 03, an earlier sender corrects only payments recorded under it.
   - Receipt first owes $0. Return first owes $0 today but $100 under C10d, if S6 supplies that return as a reported failure.
   - Choose one: S6 never supplies an earlier sender's untied corrections (a recorded obligation), or the record carries its revision. The second contradicts "record shapes unmoved".
4. **The accepted S-77 case that C10d reverses.** `S-77.md:98` says a receipt in the same email does not gain the added range. `S-77.inputs.md:16` also excludes same-email receipts and reported-failure watches. The test at `reviewCycle18.test.ts:2530-2540` asserts this and is the only one of 1,128 that fails under the prototype. A23 (3) and 03:21 support changing it, but the approach must declare the exception, as it did for S-14, and have the scenario's expected result re-derived independently.

**Proof these need:** the table above for explicit, sent-dated and cancelled corrections, with B as a host entry and as an email payment, plus the earlier-sender pair in both orders. I ran explicit and sent-dated with both kinds of B; I did not run cancellations in this setup.

## Resolution Record
[EMPTY. To be filled when the elements above are resolved. One re-gate remains after revision.]

---
**Caller notes**
- No genuine owner decision surfaced. All four elements look resolvable under the existing mandate; element 3 needs either an S6 obligation or a shape change recorded.
- `/home/claude/ep-src` is at baa5d7c and clean, and its `src` matches `/home/claude/s3/src`.
- Reproduction scripts, scratch and not durable: `/tmp/gate/three100.cjs` (the three-readings table), `/tmp/gate/early2.cjs` (the earlier-sender pair), `/tmp/gate/early-sweep.cjs` (the earlier-sender sweep), `/tmp/gate/skip.cjs` (closed cycles).
- Prototypes: `/tmp/gate/v1` (as written), `/tmp/gate/v2` (plus element 1) and `/tmp/gate/v3` (plus element 2). They are evidence, not proposed code.
