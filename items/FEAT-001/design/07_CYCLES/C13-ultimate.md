# C13 — plan-review-ultimate: FEAT-001 DESIGN.md (revision 14)

Reviewer: fresh delegated lane, `plan-review-ultimate` 0.2.4 with `_shared/review-contract.md` v1.2.1 and the altitude contract.
Target: `items/FEAT-001/design/DESIGN.md` revision 14 (the only file opened under `items/`).
Grounding: v2.13 specs (`context/specs/BillTap-Email-Payment-Detection/`), `context/SCOPE.md`, `context/HOST-REFERENCE.md`, `decisions/IN-FORCE.md` (D-001..D-004), BillTap at `e7a512b` (read only in `src/services-v2`, `src/domain`, `src/utils`, `src/types`, `src/hooks`; no file under the excluded email-payments paths was opened).

## Verdict

**Good with targeted amendments.** The architecture is sound, the stage boundary matches D-001, and the host claims I checked hold at `e7a512b`. Three seam contracts frozen in this stage are still open. Each has a concrete failure path and a small fix:

1. DD-46's email-side "manual" payment has no defined public representation and no data-control fate, and it conflicts with 04's rule that manual marks stay in synced history.
2. DD-41's `seq` cursor has no continuity guarantee across erasure, so Monitoring can silently skip events.
3. DD-47's `eventKey` includes a claim kind that can differ between interpretations. When it does, one event splits into two decision subjects and bypasses the several-candidates rule.

None of them needs a redesign. Each is fixed by adding one rule to C2, C6 or C7 and one test to an existing slice.

## Vision and Architecture Read

- **Goal.** Build the foundation of the email payment module (D-001): the record model, the pure engine, the email-store commit on the memory and SQLite stores, the application layer, the test kit, and every contract FEAT-002 and BillTap's Phase 2 build against. Prove the module portions of exercises 20, 21 and 22.
- **Deliberate boundaries.** These are respected and should be kept:
  - BillTap stays read-only, and its gaps are recorded as H-01..H-17.
  - Detection, connector, verifier, directory, scheduler and data controls belong to FEAT-002.
  - Earlier email-payments code is not used (D-003).
  - The scenario catalog moves to FEAT-002 (D-001).
- **Sound choices to preserve:**
  - one store queue with identity checked before expectations (this is what makes SEQ-29 and the reruns safe);
  - the C3a write-effect table, with the store finalizer as the only writer of plan revisions and card stamps;
  - pending manual payments committed with their decision and resumed under one `operationId`;
  - `combineCycle` as one exported owner of the combined arithmetic, plus the DD-45 settle table;
  - anchored-versus-device time made explicit in C4a;
  - the slice ladder from memory store, through exercises, to the SQLite re-run.
- **Host claims spot-checked (verified at `e7a512b`):**
  - Begin replays by request ID before any staleness check, and answers `terminal` when remaining is 0 (`src/services-v2/services/billPaymentLifecycle.ts:110-115`, `:130`).
  - The `in_app` source requires `postedOn` to equal the `paidAt` date (`:139-144`). That is why DD-39 picks `reconciliation`.
  - In-app admission runs only for `in_app` (`:170-171`). Finalize turns the listed codes into `needs_reconciliation` instead of throwing (`:641-656`, `:875-885`), so DD-39's "roll back unless applied, map by failure class" is the right adapter shape.
  - Running begin and finalize in one transaction has a precedent (`billPaymentReversal.ts:742-782`).
  - DD-39's debt and cash inclusion matches BillTap's in-app defaults (`src/hooks/useBillPayment.ts:150-156`).
  - `idSchema` allows 256 characters (`src/domain/goals/planningPolicy.ts:15`), so `op:` plus 64 hex characters fits.
  - Occurrence keys are globally unique: `['bill-target:v1', rootBirthId, segmentId, rawDueDay]` (`src/domain/bills/sourceTarget.ts:24-45`).
  - The lifecycle status is `'active' | 'canceled'` (`src/types/bill.ts:31`).

## Material Findings

### M1. The DD-46 "manual" payment has no public shape, no data-control fate, and contradicts 04's storage rule (Medium)

`severity: contract-tightening` · `verdict-class: minor-local` · `area: C2 PaymentAttempt / C7 EmailCycleView / DD-46`

- **Evidence (verified in spec and design text):**
  - DESIGN C2 `PaymentAttempt.source` adds `'manual'` (DESIGN.md:241).
  - C7 keeps that payment as an email-side attempt "counted in the combined view and totals" (DESIGN.md:743-747).
  - C7 lists the public `EmailCycleView` additions as `needsPlacing`, `linkedTo`, `manualPayments` (DD-34's BillTap payment IDs, which are a different thing) and `withdrawnPayments` (DESIGN.md:681-686). None of them carries the DD-46 payment.
  - 07's `emailPayments[].source` is `'reported' | 'recorded' | 'assumed'` (07:179-189).
  - 04's data model says `PaymentAttempt // kept ledger: email-sourced attempts; manual marks stay in synced history` (04:108).
  - Disconnect keeps kept-ledger payments "marked as confirmed by email, with no link" (04:31; 07:471).
  - Delete email data deletes "every payment that came from email … keeping payments the user entered" (04:32; 07:472). A DD-46 payment is neither.
  - The same class appears in DD-42: `billStatus` gains "a note that BillTap needs the bill reviewed" (DESIGN.md:609-611), but no literal is added to 07's `notes` union (07:173).
- **What remains sound.** DD-46's product reasoning holds: in exercise 37 BillTap has nothing to take, the user's $10 must count, and nothing may be written to `billtap-v2.db`.
- **Impact.**
  - S6 must return the exercise-37 `manual` payment through `cycleViews` and `combineCycle`. With no defined shape, the developer has two options, and both are wrong:
    - widen a public union that is not on the design's list of additions; or
    - squeeze the payment into `'recorded'`. BillTap would then label a user's own entry as an email payment, and after Disconnect it would read "confirmed by email" when no email ever confirmed it. That breaks principle 4's presentation rule.
  - FEAT-002's Delete email data then has an undefined case:
    - If it keeps the payment as the user's entry, its overlays are removed, the user's BillTap entry returns to $100, and the kept $10 makes spending totals $110 for a $100 bill.
    - If it deletes the payment, a user-entered fact is erased, which contradicts 04:32.
  - The deviation from 04:108 is not recorded anywhere in DESIGN.md.
- **Helpful amendment (proposed).**
  1. In C7, add `'manual'` to `EmailCycleView.emailPayments[].source`, with `link` always `null`, and state that a `manual` payment is never shown as "confirmed by email", Disconnect included. Alternatively, expose it as a separate `userEntries` list. Either way, name it on the list of public additions.
  2. In C2/DD-46, state its data-control fate for FEAT-002:
     - Disconnect keeps it as the user's entry.
     - Delete email data removes it together with the overlays whose arithmetic created it, and logs it as a removed user correction (recommended). Or the designer records the opposite choice with its totals consequence.
  3. Record DD-46 as a justified deviation from 04:108.
  4. Class sweep: list every public union literal this design adds to 07's types in one delta table: `source: 'manual'`, the DD-42 note literal (name it, for example `'billtap_review_needed'`), `i_paid.paidInFull`, the extra `ActResult.refused.reason` codes, and `CardKind`.
- **Developer handoff.**
  - S2 declares the widened types.
  - S6 adds `[EX-37]` assertions that the manual row has source `manual`, has no link, and counts once in totals.
  - S9 copies the delta table into `context/CONTRACTS.md`.

### M2. `monitoringEvents(afterSeq)` has no continuity guarantee across erasure, so events can be skipped silently (Medium)

`severity: contract-tightening` · `verdict-class: minor-local` · `area: C2 MonitoringEvent / C7 monitoringEvents / DD-41 / H-12`

- **Evidence (verified in design text; the failure is inferred):**
  - `MonitoringEvent` is part **E**, the evidence store, with `seq` "store-allocated, increasing" (DESIGN.md:255).
  - `StoreMeta.idCounters` never erase (DESIGN.md:259), but nothing ties `seq` to them.
  - BillTap "keeps the last seq it read" (DESIGN.md:709-710; H-12 at :1109).
  - Disconnect erases the evidence store (04:31; 07:471). Deleting a bill "erases that bill's binding and evidence" (07:474).
- **What remains sound.** DD-41 was right to drop device time and to commit in queue order, so seq order is the same as commit order.
- **Impact.** If an implementation allocates `seq` as the table's maximum plus 1, either FEAT-002 erasure regresses it:
  - Disconnect empties the table, so the next event gets seq 1.
  - Deleting the bill that holds the highest seqs lowers the maximum.

  The next events then get a `seq` at or below BillTap's cursor. `monitoringEvents(afterSeq)` returns nothing for them, and deduplication by effect ID cannot recover a miss. Monitoring loses `payment_failed`, `payment_reopened` and similar events with no error. A second, related gap: a new email store gets a new nonce (DD-40), and nothing tells BillTap to restart its cursor at 0.
- **Helpful amendment (proposed).**
  1. In C2, allocate `seq` from `StoreMeta`'s never-erased counter inside `transact`, so it strictly increases for the store's whole lifetime, through every data control and bill erasure.
  2. In C7, have `monitoringEvents` return `{ storeId, events }`, where `storeId` is derived from `storeNonce`. Alternatively, state in H-12 that BillTap keeps the cursor in `billtap-derived.db`, which is erased whenever the email store is.
  3. In H-12, say BillTap resets its cursor to 0 when `storeId` changes.
- **Developer handoff.**
  - The S2 store suite asserts that `seq` keeps rising after a privileged erase of every `MonitoringEvent`.
  - An S6 test reads with a stale cursor after erasure and receives the new events.

### M3. DD-47's `eventKey` includes an interpretation-dependent kind, so a role disagreement splits one event and bypasses "several candidates" (Medium)

`severity: contract-tightening` · `verdict-class: minor-local` · `area: C6 evidence seam / DD-24 / DD-47 / resolveOwner`

- **Evidence (verified in spec and design text; the trigger is inferred):**
  - `eventKey = ${eventIndex}:${kind}`, "shared by interpretations of one event" (DESIGN.md:240).
  - "One event yields one decision" (DESIGN.md:460-462).
  - C6 rejects only a repeated key *within* one interpretation (DESIGN.md:660-663).
  - Role can differ by binding. Subject patterns are per binding, "taken from emails the user recorded or from the directory template" (02:46). When the subject is neutral, "the role phrase nearest the extracted amount decides" (02:198), and extraction is per binding (06:36).
  - The spec rule this must preserve: several candidates means "Neither Auto nor Pending applies" (03:131, 03:143).
- **What remains sound.** Keying on `eventIndex` plus kind correctly separates DD-28's past-due and statement claims of one event. Keep it for claims inside one interpretation.
- **Impact.** Take twin bindings A and B on one sender, where A's interpretation reads event 0 as `received` and B's reads it as `scheduled`:
  - The seam produces `0:received` and `0:scheduled`, which are two subjects.
  - For `0:received`, B's interpretation has no such claim, so `resolveOwner` can find A as the sole owner, and A may reach Auto.
  - For `0:scheduled`, B becomes the sole owner and may reach Pending, holding B's reminder.

  One email then both records a payment and holds another bill's reminder, which is what principles 5 and 7 forbid. The same split happens when one interpretation splits a statement under DD-28 and another does not. Today the developer must invent the cross-interpretation rule.
- **Helpful amendment (proposed).** Add to C6 and C4:
  - Candidacy for an event is decided per `eventIndex`, using interpretation-independent facts.
  - When the candidates' interpretations do not yield the same set of kinds at that `eventIndex`, the event resolves to `{ kind: 'candidates' }`: a received reading asks with the bill picker, and a scheduled or statement reading becomes a Notice or Ignore (ambiguous owner). It never reaches Auto, Pending or Statement.

  The existing `malformed_evidence` rule stays for repeats within one interpretation.
- **Developer handoff.**
  - S3 adds an engine test: two candidate interpretations disagree on the kind at index 0, in both discovery orders, and the result is the same Ask/Notice with no Auto and no hold.
  - The DD-28 variant (one interpretation splits, the other does not) asks or ignores and never reopens.

## Dependency Readiness

The BillTap lifecycle components DD-39 and H-05 rely on are the correct owners and behave as the design states at `e7a512b`. No repair is needed in this stage. Nothing here changes the plan.

## Better-Solution Opportunities

1. **Split S6 so the three exercise proofs arrive in two reviewable steps.**
   - The case: S6 holds the whole app layer, the testbed, the evidence stand-in, the reference reminder engine and roughly 50 test obligations behind one ship criterion. It sits at depth 4 on the critical path, and only S7 and S9 follow it.
   - The split: S6a covers the apply flow, `act` for Record and Undo, the reads, `reminderPlans` with the reference engine, and the testbed, with `[EX-20]` and `[EX-22]`. S6b covers `i_paid`, pending payments, `resume`, and DD-35/43/45/46, with `[EX-21]`.
   - Benefit: each half fits one blind slice review. The exercise-20/22 proof arrives one slice earlier, closer to SCOPE's "prove … early" and 07's "Prove three cases first". The host-write path, the riskiest surface, gets its own review.
   - Cost: one extra slice boundary. S7 depends on both halves.
   - Validation: each half's ship criterion names its exercise tests.

## Final Plan Assistance

- **Must:**
  - M1: shape and data-control fate of the manual payment, the record of the deviation from 04:108, and the public-type delta table.
  - M2: `seq` from the never-erased counter, plus a store identity or the cursor's location.
  - M3: the cross-interpretation kind rule in C6/C4, plus the S3 test.
- **Should:** add each amendment's test to the named slice's ship-criterion list, so the slice gate checks it.
- **Optional:** the S6 split above.

## Proof and Coverage

- **S2:** after a privileged erase of the E part, `seq` still rises. Codecs accept the widened `source` union.
- **S3:** the two-interpretation kind disagreement, in both discovery orders, gives no Auto, no Pending and identical decisions.
- **S6:**
  - In `[EX-37]`'s $10 manual payment, the row has source `manual` and no link, and counts once in totals.
  - `monitoringEvents` with a stale cursor after erasure returns the new events.
  - The DD-42 note appears under its named literal.

## Open Decisions and Residual Risk

- **M1 choice of fate.** The fate of the manual payment under Delete email data is a product choice. Removing it with its overlays is recommended because it keeps totals honest. If the designer keeps it instead, the totals consequence should be recorded.
- **Adjacent risk: wording conflict.** C2 says `PaymentAttempt.revision` is "raised by any change", but C3a exempts `firstShownAt` and evidence-link stripping. The S6 exercise-38 test pins C3a's reading. Changing C2's wording to "any change C3a lists" stops a developer from following the wrong one.
- **Adjacent risk: partial identity presence.** `transact` does not say what happens when some of a commit's decision IDs already exist and others do not. It is unlikely, because one commit's decisions are always written together. The store suite should still pin one answer (recommended: go on to the expectation checks, which then fail and cause a rerun).
- **Adjacent risk: labelling test results.** SCOPE asks that every module test result say whether it ran production logic, a fake adapter, a real adapter or a real device. The stage's verification report should label `[EX-20/21/22]` as "production module logic, fake host, evidence stand-in".

---

**Verdict: Good with targeted amendments** (overall verdict-class: minor-local). Findings: High 0, Medium 3.
