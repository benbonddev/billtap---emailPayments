examined: sha256:8b8953edba00c7812fbf67453a50ea7460b15a2757382bb9eba92f931862b6da @ /home/claude/billtap---emailpayments-src=f91b06bc17197723cd85dcfa5470a7666c38262e, /home/claude/billtap---emailpayments-design=f91b06bc17197723cd85dcfa5470a7666c38262e

(Closure check 2 for R-C1-7, dispatch 72, investigator per `_shared/investigator-handoff.md`, plan-review form with the
rendered copy `07_CYCLES/C2.handoff.md`. The investigator returned its report as text; transcribed verbatim under
D-010.)

## Investigation Summary

**Findings received**: 1 (C1-7-2: the lineage move leaves `PendingManualPayment.occurrence` on the replaced key). **Confirmed**: 1 for the mechanism. **Impact on the item's required behavior R1 to R8**: none. **Inconclusive**: the host condition, which the repository does not settle.

## Finding 1: A pending manual payment is not carried by the lineage move

**Verdict**: Confirmed (mechanism, observed), with host-conditional, safe-direction impact. None of the item's required behavior R1 to R8 would remain incorrect if it is left unresolved.

**Evidence** (code at f91b06b; the probe used a disposable copy under /tmp, since removed, and the roots are untouched)
- Nothing in the plan's lineage path re-keys a pending payment.
  - `displace` emits only `reallocate` of allocations plus `move_cycle_state` (`src/engine/displace.ts:59-71`).
  - `move_cycle_state` copies `MOVED_FIELDS`, which are CycleState fields only (`src/engine/state.ts:27-30, 184-199`).
  - The `Change` vocabulary has no kind that touches `PendingManualPayment` (`src/engine/types.ts:150-209`). The plan says that vocabulary, the records and the store stay unchanged. C1 only widens which allocations move (all, not just live); it does not touch pending records.
- The only engine reader keys by occurrence: `cycleFacts` builds `manualPayments` from `state.pending.filter(p.occurrence === key && state === 'recorded' && result.paymentId)` (`src/engine/combine.ts:377-380`). `heldByBilltap` then skips any pair listed in `notLinkableTo` (`combine.ts:206, 232-236`).
  - Other readers are not keyed by occurrence. The context writer filters pending by bill (`decide.ts:1000`).
  - The kernel's guard against removing a CycleState that records still name is unaffected, because the move keeps the old CycleState (`store/kernel.ts:432`).
- Observed probe, using the existing fixtures:
  - Setup: owed $100; email payment att-1 $50 (Oct 18) allocated on the old key; the user's $50 payment `pay-1` (Oct 17) recorded via `i_paid` with `countedEmailPayments: ['att-1']`; the successor lists `replaces: [old]` and carries `pay-1`.
  - Before the move: remaining 0, settled.
  - After applying the plan's move with the pending still on the old key: the successor reads remaining 5000, not settled, with no `manualPayments`.
  - Control with the pending on the successor: remaining 0, settled, `notLinkableTo: ['att-1']`.
- The DD-34 pairing exclusion is therefore lost on the successor, and the pair counts once.

**Assumption check**
- "Safe direction" is correct. Pairing only reduces what counts, so the figure goes up (false "owed"), never down. A linking commit (DD-27, S6, unbuilt) would likewise leave the user's entry counted and the email payment counted nothing, and a later return would fail the user's own entry. Both effects add to what is owed.
- "Rare" is plausible but not established here. It needs all of:
  - a recorded `i_paid` payment with non-empty `countedEmailPayments`;
  - the host listing that payment on the successor;
  - an unlinked, un-overlaid accepted email payment of equal amount within 5 days, whose ref (the attempt id) moves with its allocation.
- "Not named in T-X2" is out of date. This plan's Non-goals already file it under T-X2 ("C1-7; X21"). They say the host listing the payment on the successor is H-03's and unstated.
- The host condition is not settled in the roots.
  - `context/HOST-REFERENCE.md` and `context/CONTRACTS.md` do not say whether payments follow a re-keyed occurrence.
  - H-03 requires only `replaces` lineage and one answer from both obligation readers on the new anchor slot (`FEAT-001-design-08_HANDOFF.md:1120`).
  - `HostOccurrence.replaces` is optional and absent in BillTap today (`src/ports/host.ts:31`).
  - If the host drops the payment instead, nothing on the successor can pair with it and the finding is moot.

**Which required behavior is affected**
- R1 (no false "paid") is not violated; the effect is a false "owed". The F1 acceptance cases C18-1a to C18-1e involve no pending manual payment.
- R2 to R8 are not touched.
- One reading under which something would remain incorrect: DD-09's sentence "the open email state of a replaced key moves to the replacing key in one commit". Spec 07:52 lists pending manual payments among the email store's records. DD-09 (4) treats a pending manual payment under no-lineage displacement only, and the engine's own `holdsEmailState` and `MOVED_FIELDS` exclude it.
  - Whether DD-09 covers it is a gap in the text, not a settled requirement. It is not Gap-free to call either way (confidence: medium).
  - If it does, the DD-34 rule ("never counted once with an email payment counted when the decision was made") would fail on the successor. That rule is not among R1 to R8.
- A `saving` pending on the replaced key is resumed against the host with the old key (DD-21). The design relies on the host answering `refused: target_changed`, which is spec'd for no-lineage displacement. Its lineage behavior is unstated (confidence: low, not examined further).

**Scope**
- Affected paths: `displace` lineage branch to `applyChanges` to `cycleFacts.manualPayments` to `heldByBilltap` (the pairing).
- Similar patterns: no other occurrence-keyed email record is left behind by the move. Allocations are re-keyed, and CycleState fields move through `MOVED_FIELDS`.
- Origin: pre-existing; the plan does not worsen it. The move behaved the same way before C1.
- Tests: none in the plan covers it. Existing DD-34 tests (`combined.test.ts:740-753, 960-969`) use pending on the same key only.

**Downstream risk** (if someone fixes it)
- A fix needs either a new `Change` kind or an S6 obligation to re-key the pending record. The plan keeps the `Change` vocabulary and the store unchanged, so the S6 obligation (B3) is the in-scope route, and the plan's T-X2 ticket already holds it.

**Answer to the focused question**
- Yes, the finding is true of the behavior the plan proposes, but only when the host carries the recorded payment to the successor.
- No required behavior R1 to R8 would remain incorrect if it is left unresolved. The one open point is whether DD-09's "open email state" is meant to include a recorded pending payment. That is a text gap for the owner or designer, not something the repository decides.

## Key Takeaways
- The mechanism is observed, not just inferred: remaining 0 and settled before the move, 5000 and not settled after it.
- The effect is a false "owed" only, so principle 7's safe direction holds.
- The plan's Non-goals already carry it as T-X2 (X21), so the finding's "not named" is out of date.
- Whether it can occur at all depends on H-03, which the roots leave unstated.

**Coverage**: I read the full handoff message, `displace.ts`, `combine.ts:195-260, 330-390`, `state.ts:27-30, 170-200`, `types.ts:150-209`, `ports/host.ts`, `records.ts` (PendingManualPayment), the kernel and effects pending references, and `HOST-REFERENCE.md`, `SCOPE.md`, `CONTRACTS.md` (by search). I also searched the design copies for DD-09, DD-21, DD-34 and H-03, and ran one probe test in a disposable /tmp copy. I did not read the fix's workspace dossier, and I did not examine BillTap's host behavior, which is outside the roots. Nothing in memory was used.
