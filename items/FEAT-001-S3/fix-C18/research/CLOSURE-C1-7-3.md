examined: sha256:529a143af906ad0839e8b913d2e24013e0382f58da70b250247188e6350c9c56 @ /home/claude/billtap---emailpayments-src=f91b06bc17197723cd85dcfa5470a7666c38262e, /home/claude/billtap---emailpayments-design=f91b06bc17197723cd85dcfa5470a7666c38262e

(Closure check 3 for R-C1-7, dispatch 74, investigator per `_shared/investigator-handoff.md`, plan-review form with the
rendered copy `07_CYCLES/C3.handoff.md`. The investigator returned its report as text; transcribed verbatim under
D-010.)

## Investigation Summary

**Findings received**: 1 (split below into its parts)
**Confirmed**: 1 | **Expanded**: 0 | **Downstream risk**: 0 | **Partially correct**: 0 | **Refuted**: 0 | **Inconclusive**: 0

Verdict for the whole finding: **Confirmed**. Two sub-points need correcting: the plan does name it, and the effect reaches DD-34's correction path as well as the count.
Answer to the question: **none of R1 to R8 would remain incorrect** if it were left unresolved. The one place the plan's own acceptance observation could diverge is the "successor reads as the replaced cycle did" wording (see the focused answer).

## Finding 1: A pending manual payment stays on the replaced key after a lineage move

**Original claim**: The lineage move re-keys allocations and cycle fields only. `PendingManualPayment.occurrence` stays on the replaced key. `cycleFacts` reads it by occurrence for `manualPayments` (DD-34 `notLinkableTo`). If the host carries the recorded payment to the successor, the pairing exclusion is lost there. An email payment could then pair with the user's payment, count once, and leave a false "owed". The reviewer calls this the safe direction and rare, says T-X2 does not name it, and asks for a check against H-03.

**Verdict**: Confirmed.

**Evidence** (observed means read in the source or run; inferred means reasoned from it):
- Observed: the plan's C1 touches only `displace.ts`. The lineage branch emits `reallocate` for live allocations and `move_cycle_state` (`displace.ts:59-71`). The `Change` vocabulary has no kind that touches a pending record. The only kinds are `reallocate` (`types.ts:163`) and `move_cycle_state` (`types.ts:199`), and the plan keeps the vocabulary unchanged. `move_cycle_state` moves `CycleState` fields only (`state.ts:184-199`, `MOVED_FIELDS` at `state.ts:27`).
- Observed: `cycleFacts` builds `manualPayments` from `state.pending.filter(p => p.occurrence === key && p.state === 'recorded' && p.result?.paymentId !== undefined)` (`combine.ts:377-380`). `heldByBilltap` uses it as the only exclusion (`combine.ts:206, 226`).
- Reproduced (disposable copy under /tmp, repo untouched). Setup: replaced key CS2 holds an expected amount of $100, email payment att-1 of $50 (live allocation), and a recorded pending payment with `countedEmailPayments: ['att-1']` and `paymentId` pay-U. The host lists pay-U ($50, Oct 19) on CS2. A successor O3 has `replaces: [CS2]` and lists pay-U too.
  - Before the move, CS2 reads remaining 0. Both payments count, and `manualPayments = [{pay-U, notLinkableTo:[att-1]}]`.
  - After `displace` and `applyChanges` of the one move, O3 reads remaining 5000. Only pay-U counts, `manualPayments` is undefined, and `emailHeldByBilltap` gives att-1 held by pay-U (paired).
  - The pending record's `occurrence` is still CS2, and the move count is 1.
- Inferred, not run: `pairOf` (`decide.ts:305-312`) uses the same pairing. A later return of att-1 would then take pay-U as its pair, write `linkedPaymentId`, and put a failed overlay on the user's own entry (`decide.ts:318-337`). Both payments would then count for nothing. This is DD-34's stated harm ("a later return then fails the user's own entry"), and it is also in the owing direction. `owner.ts:659` also reads the pairing when it collects entry candidates for a correction.

**Assumption check**:
- "The exclusion is lost on the successor": correct, reproduced above.
- "Safe direction": correct. A pair removes the email payment from the count while BillTap's payment stays counted (`combine.ts:126-127`). The count can only fall, so `remaining` can only rise or stay. `stillSettles` does not read pairing (`combine.ts:240-256`). I found no path in which the lost exclusion makes the cycle owe less.
- "Rare": plausible, not measured. It needs all of these: a lineage move; a recorded `i_paid` payment; an email payment counted at that moment; an equal amount within 5 days; no overlay; and the host listing the payment on the successor.
- "Not named in T-X2": incorrect for this plan revision. The plan's Non-goals name it under T-X2: "a pending manual payment recorded on the replaced key stays there, so DD-34's exclusion is not read on the successor if the host lists that payment there (whether it does is H-03's and unstated, research v1 g5 M13)". It is filed as C1-7 / X21 and ticketed, not designed.
- H-03: the repository does not say whether the host lists payments on the successor. H-03 (`FEAT-001-design-08_HANDOFF.md:1120`) requires the `replaces` lineage and "one answer from both obligation readers on the new anchor slot", and says nothing about payments carrying. HOST-REFERENCE and SCOPE have nothing on it. The plan's own C18-1b fixture assumes the host does list entries on the successor. I could not read research v1 g5 M13, which is outside the roots, so this stays an unstated host obligation (plan B4 and its Residual Risks).

**Scope**:
- Affected code paths: `displace` lineage branch (`displace.ts:59-71`) → `applyChanges` → `cycleFacts` → `heldByBilltap` (`combine.ts:201-232`). Its consumers are `combineFacts` (count), `pairOf` / `correctionChanges` (`decide.ts:305-337`), and `owner.ts:659` (entry candidates for a correction).
- Similar patterns elsewhere: other records keyed by occurrence are Allocation (moved), CycleState (moved) and PendingManualPayment (not moved). The no-successor branch leaves pending on the displaced key by design (DD-09 (4): resumed against the host like any other).
- Code relying on current behavior: none found. The existing displace tests (S-62 to S-64) use `pending: []` (`displace.test.ts:stateOf`).

**Downstream risk**:
- If a later fix moves pending, it needs a new `Change` kind or a store write. The plan says the `Change` vocabulary is unchanged, so this is a design change, not a slice step.
- A recorded pending record with `state: 'saving'` that is resumed against the host on the old key is a separate in-flight question (DD-09 (4) and DD-21). It is not covered by this finding.
- The kernel keeps a `CycleState` that a pending record names (`CONTRACTS.md:137`), so the old key's record stays and is inert once the host no longer lists it.

**Corrections to original finding**:
- T-X2 does name it in this plan revision (see above).
- The effect is not only "counted once". It also reaches the correction path (`pairOf`), where a later return would fail the user's entry. This is still in the owing direction.

**Additional context**:
- DD-09 (lineage): "the open email state of a replaced key moves to the replacing key in one commit". The S3 notes define that move as re-keying allocations and moving `CycleState` fields (`FEAT-001-S3-DESIGN-NOTES.md` §7 item 19; A12 (2)). DD-09 (4) treats a pending manual payment as a host-side operation resumed against the host, not as "email state". So the plan matches what the notes specify. The gap is that DD-34's rule ("never ... counted once with an email payment that was counted in the cycle when that decision was made", `FEAT-001-design-04_DECISIONS.md:136`) is not scoped to a key, and the notes' move scope does not carry it.

**Answer to the focused question**:
- The item under repair is F1: the lineage move drops ended payments, so the successor reads settled while money is owed. The required behavior is R1 (no false "paid": `FEAT-001-design-08_HANDOFF.md` DD-09, 03 "Balance as of the statement", principle 7). The related behaviors are R2 to R8 (supply order, several possible payments, card staleness, keys, last-held allocation, statement figures).
- The finding is true of the proposed behavior, and the case reproduces under it.
- None of R1 to R8 would remain incorrect:
  - R1 forbids a false "paid". This gap can only raise `remaining`, so it never produces one (`combine.ts:126-127`, `:240-256`).
  - R2 to R8 do not read a pending record's occurrence.
  - The plan's acceptance cases C18-1a to C18-1e use no pending record, so they are unaffected.
- One qualification. If DD-09's "open email state moves" is read to include the pending record, the successor would not read as the replaced cycle did (0 became 5000 in the reproduction). I do not read it that way, for the reasons above. The residual defect is against DD-34 (a standing contract, not one of R1 to R8). It is already ticketed as T-X2 and is deferred.

## Key Takeaways
- True and reproduced, but the plan already names it as T-X2 / C1-7 / X21. The reviewer's "not named" is wrong for this revision.
- The effect is the owing direction only: the count rises or stays, and `pairOf` fails the user's entry on a later return. It never yields a false "paid", so R1 holds.
- It leaves DD-34 unmet on the successor, and DD-34 is not among R1 to R8. The fix needs a pending re-key (a new `Change` kind), outside the plan's "vocabulary unchanged" boundary.
- Whether the host lists the payment on the successor is unstated in H-03, HOST-REFERENCE and SCOPE. If it does not, the pending record is inert and the gap does not arise.

**Coverage**: I read the handoff message and context, `displace.ts` in full, `combine.ts` in full, `state.ts` (`reallocate`, `move_cycle_state`), `decide.ts:296-337`, `owner.ts:640-675`, `records.ts` (`PendingManualPayment`), `types.ts` (Change kinds), `CONTRACTS.md:100-140`, `FEAT-001-design-04_DECISIONS.md` (DD-09, DD-34), `FEAT-001-design-08_HANDOFF.md` (displacement, DD-34, H-03), and `FEAT-001-S3-DESIGN-NOTES.md` §7 and A12. I ran one probe test in a throwaway copy of the source at f91b06b under /tmp/probe74 (`npm ci`, `npx jest` on one file). The roots and their Git state were not changed. Not read or run: the research files (g5 M13) and the module workspace's CHIPS/SCOPE triage, which are outside the roots; the host-side behavior; and the `pairOf` correction-path effect, which is read from code and not run.
