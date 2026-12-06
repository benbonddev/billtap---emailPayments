examined: sha256:d8d4ee8cc7a469d6fa972e9e8f82eaa920b54b45d24c513cc30da5b84c579476 @ /home/claude/billtap---emailpayments-src=f91b06bc17197723cd85dcfa5470a7666c38262e, /home/claude/billtap---emailpayments-design=f91b06bc17197723cd85dcfa5470a7666c38262e

(Closure check for R-C1-7, dispatch 70, investigator per `_shared/investigator-handoff.md`, plan-review form with the
rendered copy `07_CYCLES/C2.handoff.md`. The investigator returned its report as text; transcribed verbatim under
D-010.)

## Investigation Summary

**Findings received**: 1 (split into two claims: A, the pending payment stays on the replaced key; B, so DD-34's pairing exclusion is lost on the successor)
**Confirmed**: 1 | **Expanded**: 1 | **Downstream risk**: 0 | **Partially correct**: 0 | **Refuted**: 0 | **Inconclusive**: 0 (the host-side premise is a gap, flagged below)

## Finding 1: PendingManualPayment is not carried by the lineage move

**Original claim**: The lineage move re-keys allocations and cycle fields only. `PendingManualPayment.occurrence` feeds `cycleFacts.manualPayments` (DD-34 `notLinkableTo`) and stays on the replaced key. If the host carries the recorded payment to the successor, the exclusion is lost there, an email payment pairs with it, counts once, and the cycle shows a false "owed". Not named in T-X2.

**Verdict**: Confirmed + Expanded Scope (the mechanism is true of the plan's behavior; the host premise is unestablished, see Evidence 5).

**Evidence** (code at f91b06b; tier: observed unless marked):
1. Observed: no `Change` kind touches a pending payment. The kinds are listed at `src/engine/types.ts:95-115`, and `applyChanges` never writes `pending` (`src/engine/state.ts`). The plan's C1 emits only `reallocate` and `move_cycle_state` (`displace.ts:59-71`); `MOVED_FIELDS` covers CycleState fields, not pending records. So the record stays on the old key.
2. Observed: `cycleFacts` reads the exclusion only by key: `state.pending.filter(p => p.occurrence === key && p.state === 'recorded' && p.result?.paymentId !== undefined)` (`combine.ts:377-380`). On the successor key it yields no `manualPayments`.
3. Observed: `heldByBilltap` is the only place `manualPayments` is read (`combine.ts:206, 220-228`). With no exclusion, an accepted unlinked email payment of equal amount within 5 days pairs with the user's entry.
4. Repro, run in a disposable copy at /tmp/inv-c17 (roots untouched). Setup: owed $100, statement expected $100 on the old key, email payment E $50 live on it, user's recorded payment M $50 listed on the successor, pending record (counted E) recorded.
   - Plan's `displace` output is one move: `reallocate al-E` plus `move_cycle_state`. The pending is not in it.
   - Pending left on the old key: successor `remaining 5000, settled false`, `manualPayments` undefined, `heldBy {att-E -> pay-M}`.
   - Pending re-keyed to the successor (control): `remaining 0, settled true`, `manualPayments [{pay-M, notLinkableTo [att-E]}]`, `heldBy {}`.
   - The exclusion is therefore lost exactly as the finding says. The direction is the safe one: higher remaining, never lower.
5. Gap (not established here): whether the host lists M under the successor. `HostOccurrence.payments` is per occurrence (`ports/host.ts:22`). H-03 (HANDOFF:1120) requires only `replaces` and one obligation answer on the new anchor slot, nothing about payments. The BillTap host contract at e7a512b is not reachable here. The plan's own C18-1b fixture assumes the host lists the user's entry on the successor, which is the reading the finding uses.

**Assumption check**:
- "Stays on the replaced key": correct (1, 4).
- "Pairing exclusion lost on the successor": correct, conditional on the host listing M there (5). If the host does not list M there, no engine path reads it, and the successor under-counts a real payment, which is also owed-ward and a host matter.
- "Count once, false owed, safe direction": correct for the money figure. I checked every branch of `combineFacts` (balance, expected, billtap side) and `stillSettles`. Pairing only removes E from `countedEmail`, so remaining can only rise, and no path turns a lost exclusion into a false "paid".
- "Not named in T-X2": stale for this plan revision. Non-goals T-X2 now names it: "a pending manual payment recorded on the replaced key stays there, so DD-34's exclusion is not read on the successor if the host lists that payment there (whether it does is H-03's and unstated, research v1 g5 M13)".

**Scope** (the expansion):
- The same lost exclusion reaches two other readers of `emailHeldByBilltap`, which the finding does not mention.
  - `pairOf` (`decide.ts:305-312`). A later return or failure of E gets `linkedPaymentId: M` and a `put_overlay status:'failed'` on M (`decide.ts:322-340`). The user's own entry is marked failed together with E. This is the harm DD-34's rationale names (04 DD-34, "a later return then fails the user's own entry").
  - `resolveCorrection`'s `pairedTo` (`owner.ts:656-661`). M is dropped from the entries a failure could belong to, so a failure that should ask (E or M, two candidates) resolves to E alone, automatically.
  - Both are money-safe (more owed), but they act on the user's record without asking. By inference from the code, not run.
- Same shape elsewhere: none found. `PendingManualPayment.occurrence` is read only at `combine.ts:377`, and the store keeps the old CycleState because a pending names it (`kernel.ts:429-437`; the move marks the old key displaced and does not remove it).
- Before and after the plan: unchanged. The pre-fix lineage move already leaves the pending on the old key, so C1 neither introduces nor worsens it.

**Authority check**:
- DD-09 says "the open email state of a replaced key moves to the replacing key". DD-09 (4) and HANDOFF:477 keep a pending manual payment on a displaced key, resumed against the host, as separate from email state.
- The S3 notes A12(2) list the moved CycleState fields, and pending is not among them.
- No text says a pending payment moves under lineage. The specs are silent, so the move is a design gap and not a stated requirement.

**Answer to the focused question**:
- Is the finding true of the plan's behavior? Yes, as a description of the engine: the pending stays, and the exclusion is lost on the successor if the host lists the payment there. The host half is an open premise (H-03, unstated).
- Which required behavior would remain incorrect if left unresolved? None of R1 to R8.
  - R1: F1's false "paid" is closed by C18-1a to C18-1e. The finding's effect is the opposite direction (false "owed"), and no branch of `combineFacts` turns it into a false "paid".
  - R2 to R8: none rests on DD-34 or on `manualPayments`. C3's canonical order covers `pending` by `operationId`, and nothing else reads it.
- What remains is a DD-34 obligation on a moved cycle, which sits outside R1 to R8 and is already a non-goal (T-X2). If the owner wants it inside the repair, that is a scope decision. The plan should then say whether DD-09's lineage move includes a pending manual payment. The spec is silent on that.

## Key Takeaways
- The finding is true at the engine level and was reproduced (remaining 5000 vs 0).
- It is not a false "paid" path, so it does not reopen F1 or R1.
- Its reach is wider than the finding says (failure propagation and the ask-vs-auto choice), still owed-ward, and still under T-X2. The T-X2 text already names it, so the finding's "not named" is stale.
- Gap: whether the host carries M to the successor is unestablished, since e7a512b is unreachable.

**Coverage**: Read `displace.ts`, `combine.ts` (`combineFacts`, `heldByBilltap`, `emailHeldByBilltap`, `cycleFacts`), the `Change` union and `state.ts` apply cases, `decide.ts` `pairOf` and `correctionChanges`, `owner.ts` `resolveCorrection` and `heldPayment`, `records.ts` PendingManualPayment, `store/effects.ts` and `kernel.ts` pending handling, `ports/host.ts`, and the design copies (DD-09, DD-34, HANDOFF H-03 and manual-payment text, S3 notes A12). Searched src for every reader of `pending`, `manualPayments` and `countedEmailPayments`. Ran one probe test in /tmp/inv-c17 (not committed, roots and Git state untouched). Not covered: the BillTap host (e7a512b); S6 (unbuilt); the `fix-C18` workspace files (outside my roots).

Memory-derived facts used in this report: none. Nothing new to save.
