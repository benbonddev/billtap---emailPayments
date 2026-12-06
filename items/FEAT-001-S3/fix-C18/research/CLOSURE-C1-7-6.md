examined: sha256:cc93c498c63de400c47e4a528a31a496ea9f0619b55ffa27fd698457a2abe54d @ /home/claude/billtap---emailpayments-src=f91b06bc17197723cd85dcfa5470a7666c38262e, /home/claude/billtap---emailpayments-design=f91b06bc17197723cd85dcfa5470a7666c38262e

(Closure check 6 for R-C1-7, dispatch 86, investigator per `_shared/investigator-handoff.md`, plan-review form with the
rendered copy `07_CYCLES/C6.handoff.md`. The investigator returned its report as text; transcribed verbatim under
D-010.)

## Investigation Summary

**Findings received**: 1 (C1-7-6, red-team vet4, cycle C1)
**Confirmed**: 0 | **Expanded**: 0 | **Downstream risk**: 0 | **Partially correct**: 1 | **Refuted**: 0 | **Inconclusive**: 0

## Finding 1: A pending manual payment stays on the replaced key after the lineage move

**Original claim**: The lineage move re-keys allocations and cycle fields only. `PendingManualPayment.occurrence` stays on the replaced key. `cycleFacts` reads it for `manualPayments` (DD-34 `notLinkableTo`). If the host lists the recorded payment on the successor, the pairing exclusion is lost there. An email payment can then pair with the user's payment, count once and leave a false "owed". It is not named in T-X2. Check against H-03.

**Verdict**: Partially Correct. The mechanism and the safe direction are true and reproduced. "Not named in T-X2" is wrong for this plan revision. No required behavior R1 to R8 stays incorrect. One requirement outside the plan's list does (DD-34, see the answer below).

**Evidence** (candidate `f91b06b`):
- Direct observation of the code:
  - `cycleFacts` builds `manualPayments` only from `state.pending` rows with `p.occurrence === key`, `state === 'recorded'` and a `paymentId` (`src/engine/combine.ts:377-380`).
  - `heldByBilltap` reads the map from `f.manualPayments` and skips excluded pairs (`combine.ts:205-206, 228-231`).
  - The move's content is `reallocate` per allocation plus `move_cycle_state` (`displace.ts:59-71`; `types.ts:163, 199`).
  - `MOVED_FIELDS` is CycleState fields only (`state.ts:27-31`).
  - `displace` takes no `pending` (`DisplaceInput`).
  - No `Change` kind writes or moves a pending record. `applyChanges` returns `pending` untouched (`state.ts:225`).
  - The plan's C1 widens the gate and which allocations are re-keyed. It states that the `Change` vocabulary and the records are unchanged. So the plan's behavior leaves the pending record on the replaced key.
- Reproduction (disposable copy under /tmp, since removed; unchanged engine). Setup: an accepted $50 email payment `att-1` on CS2 with an expected $100; a recorded manual $50 `pay-5` with `countedEmailPayments: ['att-1']`, dated within 5 days; a lineage read listing `pay-5` on the successor O3.
  - Before the move, CS2 has `manualPayments = [{pay-5, notLinkableTo: [att-1]}]`. It reads remaining 0, settled, with both payments counted.
  - `displace` plans one move: `reallocate al-1` to O3, then `move_cycle_state`. The pending record still has `occurrence: CS2`.
  - After applying it, O3 has no `manualPayments`. It reads remaining 5000, not settled, with only `pay-5` counted. `att-1` paired with `pay-5` and was dropped from the count.
- Direction, from arithmetic: pairing only removes an accepted email payment from `countedEmail`. That never lowers `remaining`, in the balance, expected and billtap branches (`combine.ts:126-127, 145-168`). So the effect is false "owed" and never false "paid".
- Second effect the finding did not name:
  - `pairOf` reads the same pairing (`decide.ts:305-311`).
  - A later failure or return of `att-1` then sets `linkedPaymentId` and writes a failed `put_overlay` on the user's own entry (`decide.ts:314-332`).
  - That is the C9-3 harm DD-34 exists to prevent. It is also in the owed direction.
  - `owner.ts:659` reads the same pairing to keep entries out of the failure candidates.

**Assumption check**:
- "Re-keys allocations and cycle fields only": correct (above).
- "If the host carries the recorded payment to the successor": a real condition, and not decidable here.
  - H-03 only requires `replaces` lineage plus "one answer from both obligation readers on the new anchor slot" (HANDOFF `:1120`). It says nothing about payments.
  - BillTap's host contract at `e7a512b` is not reachable here (plan B4).
  - The plan's own fixture C18-1b already reads the host as listing a user's entry on the successor.
- "Safe direction, rare": the direction is confirmed. It needs a recorded (not `saving`) manual payment whose `countedEmailPayments` names a still-accepted email payment, with equal amount and date within 5 days. I did not test "rare".
- "Not named in T-X2": incorrect for this revision. The plan's Non-goals T-X2 entry already says a pending manual payment recorded on the replaced key stays there, so DD-34's exclusion is not read on the successor if the host lists the payment there. It cites H-03 and research v1 g5 M13. I could not check that ticket's disposition in `SCOPE.md`; the workspace `items/` tree is outside my roots.

**Scope**:
- Affected code paths: the `pending` read at `combine.ts:377-380` feeds `combineFacts`, `emailHeldByBilltap`, `pairOf` and `owner.ts:659`. Only a lineage move creates the condition, in the lineage branch of `displace`. The no-lineage displacement leaves the key and its pending in place by DD-09 (3), (4).
- Similar patterns: the store forbids removing a CycleState while a `PendingManualPayment` still names it (`kernel.ts:429-440`). The kept replaced CycleState satisfies that, so nothing at the store level blocks or repairs this.
- Code relying on current behavior: `combined.test.ts:960-981` (S-66 7, 8) pins `manualPayments` per key. Nothing tests it across a move.

**Downstream risk**: none from the finding itself. A fix would need a new vocabulary item (a Change to move or re-key pending), which the plan's frozen vocabulary excludes.

**Corrections to original finding**:
- The pairing loss also writes a failed overlay on the user's entry on a later failure of the email payment, not just a count-once reading.
- A `saving` pending on the replaced key is the same unmoved record, with a different consequence. DD-09 (4) and DD-21 specify the host's `target_changed` answer for displaced keys only, and lineage is silent. This is S6's resume and unbuilt; I verified nothing about it.

**Answer to the focused question**:
- Is it true of the plan's behavior? Yes, the pending record is not moved and the exclusion is not read on the successor.
- Which required behavior would remain incorrect? None of R1 to R8 as the plan states them.
  - R1 (no false "paid"; DD-09 "the open email state of a replaced key moves"): the loss produces false "owed" only.
  - DD-09's mechanics (design notes section 7 item 19, HANDOFF `:464`) define the move as re-keying allocations and moving CycleState fields. A pending record is not in that content, so by the governing text the move is complete.
  - The finding does not touch F1's defect, which is the dropped ended payment and a false "paid".
- What would remain incorrect is DD-34, a frozen design decision outside R1 to R8 and the fix's cases.
  - Requirement: a recorded manual payment is "never linked, merged, or counted once with an email payment that was counted in the cycle when that decision was made".
  - Path: lineage move, then `cycleFacts(successor)`, then `heldByBilltap` pairs the two (`combine.ts:226-233`), or `pairOf` on a later failure.
  - It also bears on DD-09's heading "no email state is lost", if a recorded pending payment counts as email state.
- Origin: pre-existing, and the plan does not worsen it. A key admitted by the widened gate only because it holds an ended payment has a pending exclusion naming an ended payment, which is never pairable.
- Disposition: this matches T-X2's ticket. It is not a defect of the plan's F1 repair. It is a plan gap only if the owner reads DD-34 across a lineage move as part of this fix's required behavior.

## Key Takeaways
- The plan leaves the pending record on the replaced key, and the unchanged engine at `f91b06b` reproduces the loss.
- The effect is only false "owed" (and, on a later failure, a failed overlay on the user's entry). Pairing never lowers `remaining`.
- The finding's "not named in T-X2" is already answered in the plan's Non-goals text.
- Whether the host lists the recorded payment on the successor is unstated (H-03, B4). I could not settle that here.
- None of R1 to R8 is affected. DD-34 across a lineage move is the only requirement left unmet.

**Coverage**: Read in full: the handoff message and CONTEXT. Read from the candidate: `src/engine/combine.ts` (the facts, `combineFacts` and `heldByBilltap` regions), `displace.ts`, `state.ts` (MOVED_FIELDS, `move_cycle_state`), `types.ts` (Change union), and the relevant parts of `decide.ts`, `owner.ts` and `store/kernel.ts, effects.ts`. Read from the design copies: DD-09, DD-21, DD-34, HANDOFF H-03 and the displacement text, and design notes section 7. Searched `context/` and the specs for lineage and pending manual payments. The only runtime check was one disposable jest repro on the unchanged engine. Not read or reachable: `SCOPE.md` triage records and the workspace `items/` tree, the BillTap host at `e7a512b`, and the plan's research files. No memory facts were used.
