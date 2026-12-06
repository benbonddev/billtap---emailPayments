examined: sha256:f0bd97a2289db4c659b6a881b9b8c2c0a5f50cdb93200166ce77cee7c8f8f5c2 @ /home/claude/billtap---emailpayments-src=f91b06bc17197723cd85dcfa5470a7666c38262e, /home/claude/billtap---emailpayments-design=f91b06bc17197723cd85dcfa5470a7666c38262e

(Closure check 5 for R-C1-7, dispatch 84, investigator per `_shared/investigator-handoff.md`, plan-review form with the
rendered copy `07_CYCLES/C5.handoff.md`. The investigator returned its report as text; transcribed verbatim under
D-010.)

## Investigation Summary

**Findings received**: 1 (split into 3 sub-claims: mechanism; "not named in T-X2"; "check against H-03")
**Confirmed**: 1 (mechanism) | **Expanded**: 0 | **Downstream risk**: 0 | **Partially correct**: 1 (the finding as a whole, see corrections) | **Refuted**: 0 | **Inconclusive**: 1 (the H-03 sub-claim)

## Finding 1: Pending manual payment stays on the replaced key after a lineage move (C1-7 / X21)

**Original claim**: The lineage move re-keys allocations and cycle fields only. `PendingManualPayment.occurrence` is read by `cycleFacts`' `manualPayments` (DD-34 `notLinkableTo`) but stays on the replaced key. If the host carries the recorded payment to the successor, the pairing exclusion is lost there, so an email payment could pair with the user's payment, count once, and leave a false "owed" (safe direction, rare). Not named in T-X2. Check against H-03.

**Verdict**: Confirmed for the mechanism and its direction. The "not named in T-X2" sub-claim is incorrect for this plan revision. The H-03 sub-claim is Inconclusive from the roots I may read.

### Evidence (observed unless marked)
- The only engine reader of `PendingManualPayment` is `cycleFacts`: `src/engine/combine.ts:377-380` filters `state.pending` by `p.occurrence === key`, `state === 'recorded'` and a `result.paymentId`, and emits `manualPayments`. The only other mention is `decide.ts:1000`, a bill-scoped copy into the replay context. `heldByBilltap` (`combine.ts:206`) consumes `manualPayments` as `notLinkable`, and its pairing test (`combine.ts:226-233`) skips any pair the exclusion names.
- The engine has no `Change` kind that writes or moves a pending record (`engine/types.ts` kinds; `applyChanges` in `state.ts` never touches `state.pending`). The lineage branch (`displace.ts:59-71`) emits `reallocate` and `move_cycle_state`. `MOVED_FIELDS` (`state.ts:27-30`) lists cycle fields only. The plan keeps the `Change` vocabulary unchanged ("Every change is inside `src/engine`... the `Change` vocabulary... unchanged"), and C1 does not add a pending move. So the plan as written leaves it behind.
- Reproduction, run in a disposable copy at `/tmp/c17repro` (npm ci, jest, typecheck clean; roots untouched), on the unchanged engine at f91b06b. Setup: email payment `att-1` $75 (Oct 11) with a live allocation on replaced key CS2; user's `pay-1` $75 (Oct 10) listed by the host on successor O3 (`replaces: [CS2]`), owed $150; a recorded pending op with `countedEmailPayments: ['att-1']` and `result.paymentId: 'pay-1'`. Then `displace`, then `applyChanges` of the move, then `cycleFacts(O3)` and `combineFacts`:
  - pending left on CS2: `manualPayments` absent, remaining 7500, not settled, counted only `pay-1` (att-1 paired and held);
  - control, same pending re-keyed to O3: `manualPayments [{pay-1, notLinkableTo [att-1]}]`, remaining 0, settled, both counted;
  - control, no pending at all: identical to the first row.
  The repro file is kept at `/tmp/zzRepro.test.ts.keep`, not in any root.
- Direction (read from `combine.ts:98-170`): a held email payment is removed from `countedEmail` (`:115`). That only lowers the counted sum, so `remainingCents` can only rise in every basis (billtap, expected, balance). `settled` needs `remainingCents === 0`. The lost exclusion therefore cannot produce a false "paid". The finding's "safe direction" inference is correct.
- Reachability preconditions, all needed together: (a) a `recorded` manual payment on K, with its counted email payment E on K; (b) K replaced by a successor via `replaces` (H-03, which the host does not provide today); (c) the host lists that payment under the successor (unstated); (d) E accepted, unlinked, `source !== 'manual'`; (e) the payment has no amount, date or failure overlay; (f) equal amounts within 5 days. Rare, as the finding says.

### Assumption check
- "Pending stays on the replaced key" — correct (above).
- "Not named in T-X2" — incorrect against this plan: the Non-goals T-X2 bullet reads "Filed with it by the designer from the red-team (C1-7; X21): a pending manual payment recorded on the replaced key stays there, so DD-34's exclusion is not read on the successor if the host lists that payment there (whether it does is H-03's and unstated...)". It is ticketed, not fixed.
- "Check against host lineage, H-03" — H-03 (`FEAT-001-design-08_HANDOFF.md:1120`) requires the `replaces` field and "one answer from both obligation readers on the new anchor slot". `HostOccurrence.replaces` (`:572`) and `payments` (`:559-560`) say nothing about where a replaced occurrence's user payments are listed. DD-09 (`FEAT-001-design-04_DECISIONS.md:84`) says nothing about pending records under lineage. It treats pending only in the no-lineage case, item (4): "resumed against the host like any other (DD-21)", with the host answering `refused target_changed`. The pinned BillTap source (e7a512b) is outside my roots, so whether a real host re-attributes a replaced occurrence's payments is not established (the plan's own B4/H-03 note says the same).

### Which required behavior would remain incorrect
- R1 to R8 as the plan states them: none. R1's "no false paid" holds on this path, since the effect is a false "owed" (observed above). R2 to R8 do not read pending records. C18-1a to 1e assert allocations and cycle fields, which the plan moves.
- A governing contract outside the R list does remain incorrect on the conditional path above: DD-34 ("never linked, merged, or counted once with an email payment that was counted in the cycle when that decision was made", `FEAT-001-design-04_DECISIONS.md:136`), together with DD-09's title clause "no email state is lost when an identifier disappears". After a lineage move the successor pairs E with the user's payment (execution path: `displace` lineage branch, `applyChanges` move, `cycleFacts(successor)` with no `manualPayments`, `heldByBilltap`, `combineFacts`). Whether `countedEmailPayments` counts as "open email state" under DD-09 is not settled by the texts I read. Confidence: high that the behavior exists, medium that it violates DD-09's lineage sentence, high that it violates DD-34 if the host lists the payment on the successor, and low-to-unknown on whether a real host does.

### Scope
- Affected code paths: the lineage branch of `displace` plus `cycleFacts`' pending filter. The same class (a pending record left on a key the email state has left) also exists on the no-lineage picker path: `displace` only suspends allocations, and the picker's later re-allocation to another key leaves the pending on the displaced key. That is read from the code, not run. It is the DD-09 (4) / T-X11 area, not C1.
- Does the plan worsen it? Not on the evidence: today's engine already moves live allocations and leaves pending. C1's wider gate (a key holding any allocation) only adds keys with ended payments, and ended email payments are never pairable (`combine.ts:223-225`, accepted only). I did not consider origin as deciding the verdict.
- Code relying on current behavior: tests `combined.test.ts:743, 906-985` (S-58 F, S-66 7-8) pin the exclusion on the same key only.

### Corrections to original finding
- It is named in this plan's T-X2 bullet (see above).
- "Rare" holds, but the preconditions a to f are the precise set. The plan's C18-1b fixture already encodes the H-03 reading "host lists a user entry on the successor", so the same unstated reading is carried in the cases.
- A remedy would need either a new `Change` kind or a seam outside the engine for pending records. I list that only as a constraint: the plan's "Change vocabulary unchanged" excludes it, and DD-21's resume path is S6's.

### Key Takeaways
- True of the plan's behavior: nothing in C1 to C10 re-keys, reads, or carries `PendingManualPayment` across a lineage move, and the engine has no change kind for it. Reproduced on the unchanged engine (remaining 7500 not settled, against 0 settled with the pending re-keyed).
- The effect is only a false "owed". R1 to R8 are all satisfied. DD-34 (and arguably DD-09's "no email state is lost") would stay incorrect on the successor, but only if the host lists the user's payment there, which H-03 and the plan leave unstated.
- The plan already ticketed it as T-X2 (X21). The finding's "not named in T-X2" is stale for this revision.
- Gap to flag: no text in my roots says whether a lineage host re-attributes a replaced occurrence's payments. The pinned BillTap commit would be the check, and it is out of reach here.

**Coverage**: read the whole MESSAGE.md and CONTEXT.md; the investigate skill; `src/engine/{combine,displace,state,types}.ts` (relevant ranges), `src/records/records.ts` (PendingManualPayment, Allocation), `src/store/{kernel,effects}.ts` ranges, `src/app/types.ts` (grep), `context/{HOST-REFERENCE,SCOPE,CONTRACTS}.md`, and the three design copies (DD-09, DD-21, DD-34, H-03, `replaces` at HANDOFF:572 and 1120, notes A12 and section 7). Searched for all engine and app uses of pending and `manualPayments`. Ran one reproduction in `/tmp/c17repro`. Not covered: BillTap source (outside roots); the S6 app layer (unbuilt); the plan's cases C18-1x were not built. One slip to disclose: I listed `items/FEAT-001-S3/fix-C18/` and printed the first five lines of its `CHIPS.md`, which lies outside the roots I was given. I saw only a heading and relied on nothing from it.

Memory: nothing new to save.
