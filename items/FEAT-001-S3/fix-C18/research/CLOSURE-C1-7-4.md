examined: sha256:a87d71c69fc6c6d8685578e0b9ab3282d9666fe2baeb87d95ca42278983d1ffa @ /home/claude/billtap---emailpayments-src=f91b06bc17197723cd85dcfa5470a7666c38262e, /home/claude/billtap---emailpayments-design=f91b06bc17197723cd85dcfa5470a7666c38262e

(Closure check 4 for R-C1-7, dispatch 82, investigator per `_shared/investigator-handoff.md`, plan-review form with the
rendered copy `07_CYCLES/C4.handoff.md`. The investigator returned its report as text; transcribed verbatim under
D-010.)

## Investigation Summary

**Findings received**: 1 (C1-7-4, split into 3 claims below) | **Confirmed**: 0 | **Partially correct**: 1 | Refuted: 0 | Inconclusive: 0

## Finding 1: PendingManualPayment.occurrence stays on the replaced key after the lineage move

**Original claim**: the lineage move re-keys allocations and cycle fields only. `PendingManualPayment.occurrence` stays on the replaced key. If the host carries the recorded payment to the successor, DD-34's pairing exclusion is lost there. An email payment can then pair with the user's recorded payment, count once and leave a false "owed". The finding adds that this is rare, that it is the safe direction and that T-X2 does not name it.

**Verdict**: Partially Correct. The mechanism is true and I reproduced it. The plan does not change it. Of the required behavior R1 to R8, none has an observable that would stay wrong. The one reading under which something stays incorrect is DD-09's "open email state moves" clause, which R1 cites.

**Evidence** (observed unless marked):
- Observed, code at f91b06b. The plan's C1 leaves `displace` emitting only `reallocate` and `move_cycle_state` (`displace.ts:59-71`). `applyChanges` has no change kind for pending records. `MOVED_FIELDS` re-keys cycle fields only (`state.ts:184-199`), and the state returned has no `pending` update (`state.ts:225`).
- Observed. `cycleFacts` fills `manualPayments` by `state.pending.filter(p => p.occurrence === key && p.state === 'recorded' && p.result?.paymentId)` (`combine.ts:377-380`). A pending record still keyed to the replaced key is therefore invisible when the successor's facts are read.
- Observed. `heldByBilltap` pairs an accepted, unlinked email payment with a host payment of equal amount within 5 days, skipping a pair only if `notLinkable` lists it (`combine.ts:206, 213-232`). `notLinkable` comes solely from `manualPayments`. With the pending record left behind, the exclusion is gone on the successor.
- Reproduced, in a disposable copy at `/tmp/inv74` (`src/engine/__tests__/inv74.test.ts`; the roots are untouched).
  - Setup: replaced key CS2 and successor O3 with `replaces: [CS2]`. Email payment att-1 of $50 on CS2. A recorded pending manual payment pay-5 of $50 with `countedEmailPayments: ['att-1']`. The host read lists pay-5 on O3. Plan: `displace`, then `applyChanges` of the moves.
  - Pending left on CS2: the successor reads remaining 5000, not settled, att-1 paired and counted once, and no `manualPayments`.
  - Control, pending re-keyed to O3: the successor reads remaining 0, settled, with `manualPayments` `[{pay-5, notLinkableTo:[att-1]}]`.
  - Two checks on the repro. When I first used paid-on dates more than 5 days apart no pairing occurred, so the repro needs the 5-day window. The repro runs on the unchanged engine and uses a live allocation, so the behavior pre-exists the plan.
- Observed. The pairing candidates are `status === 'accepted'` email payments only (`combine.ts:211-213`). C1's new work, moving ended (reversed, merged, suspended) allocations, adds nothing pairable, so the plan does not worsen this. Origin is not what decides it; this is only a check that the plan adds no new exposure.
- Observed. The store allows a re-key. `PendingManualPayment` is a persisted record with `occurrence` (`records.ts:127-134`). The kernel treats it as naming a cycle when a `CycleState` is removed (`kernel.ts:432`). But no engine `Change` can carry it, and the plan fixes the `Change` vocabulary, the records and the store as unchanged.

**Assumption check**:
- "T-X2 does not name it": incorrect against the plan as given. Its Non-goals entry for T-X2 says that "Filed with it by the designer from the red-team (C1-7; X21)", a pending manual payment recorded on the replaced key stays there. It says DD-34's exclusion is then not read on the successor "if the host lists that payment there", and that whether the host does is H-03's and unstated (research v1 g5 M13). The reviewer may have seen an earlier text.
- "If the host carries the payment to the successor": a necessary precondition. The plan itself calls it unstated (H-03, DD-09 (4), B4). If the host does not list the payment on the successor, the exclusion is never needed there. I did not check BillTap's host contract (e7a512b is not reachable here), so the precondition is unverified.
- "Safe direction": correct. Pairing counts two payments once, so the remaining is overstated (reproduced: 5000 against a correct 0). Principle 7 lists this direction as costing one reminder.
- "Rare": plausible, not measured. It needs an `i_paid` entry on a cycle that is later lineage-moved, the host re-listing that payment on the successor, an email payment of equal amount within 5 days, and a state of `recorded`.
- "Inferred": the inference holds.

**Scope**:
- Affected code paths: `displace` lineage branch, `applyChanges`, `cycleFacts`' `manualPayments` and `heldByBilltap` pairing. This is one record kind in one direction.
- Similar patterns elsewhere: the displacement (no successor) path also leaves the pending record on the displaced key by design (DD-09 (3), (4)). That is not this defect.
- Code relying on current behavior: `combined.test.ts:960-982` pins `manualPayments` per key, and the S-63 tests (`displace.test.ts:162+`) have no pending record. No existing test covers pending after a move.

**Answer to the focused question** (is it true of the behavior the plan proposes, and which required behavior stays incorrect):
- It is true of the planned behavior. C1 does not move pending records, T-X2 defers it by name, and the effect is reproduced above.
- Required behavior left incorrect: none of the observables the item's required behavior (R1 to R8) states.
  - R1's observable is "no false paid". This defect gives a false "owed", the opposite direction.
  - F1's acceptance cases C18-1a to C18-1e use no pending record, so none fails.
  - R2 to R8 are unaffected: `cycleFacts` reads the same records in every order, and the defect depends on neither supply order, keys, receipts, cards nor statements.
- The only reading under which something stays incorrect: R1 cites DD-09's "the open email state of a replaced key moves to the replacing key in one commit" (the DD-09 title adds "no email state is lost"). If a recorded pending manual payment counts as open email state, that clause stays unmet for that record kind, and DD-34 (a standing rule) is unmet on the successor.
  - Two things count against that reading. Spec 07:52 lists pending manual payments among email-store records, but DD-09 (3) and (4) treat them as ledger attached to a key, not as state to move.
  - The plan's own `holdsEmailState` and C1 define moved state as cycle fields plus allocations.
  - I did not find spec text that settles it. Confidence: moderate on this reading, high on the mechanism.
- Residual-risk bookkeeping: T-X2 records this. B3's S6 obligations do not mention re-keying the pending record. If the owner wants it closed at S6, the obligation would have to be stated there. That is bookkeeping, not an R1 to R8 failure.

## Key Takeaways
- The mechanism is real and reproduced: pending left on the replaced key gives remaining 5000 instead of 0 on the successor, given the host lists the payment there.
- The plan neither fixes nor worsens it, and C1's added ended allocations are not pairable.
- It is not "unnamed": the plan's T-X2 entry already names it, with the H-03 precondition.
- None of R1 to R8's stated observables would stay incorrect. The only exposure is DD-09's "open email state moves" clause, if pending counts as email state.
- Memory note for the coordinator: nothing new learned about the user.

**Coverage**: I read the full MESSAGE.md and CONTEXT.md, `kit/skills/investigate/SKILL.md`, and the full `displace.ts`. I read the relevant parts of `combine.ts` (206-232, 355-385), `state.ts` (40-60, 125-139, 180-230), `records.ts` (120-140), `effects.ts` (120-135), `kernel.ts` (415-445) and the `fixturesB.ts` and `combined.test.ts` fixtures. I searched the design copies (DD-09, DD-21, DD-34, H-03, HANDOFF 199, 291, 745-765, 1120, 1170) and `context/`. I ran one repro test in a disposable copy under `/tmp/inv74`. I did not reach BillTap's host contract, so what a host lists on a successor is unverified. I did not run the full suite. I did not read `research/*` or `SCOPE.md`; the plan's citations of them were not checked.
