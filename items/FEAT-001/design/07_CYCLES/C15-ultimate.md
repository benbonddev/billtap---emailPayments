# C15: plan-review-ultimate of FEAT-001 DESIGN.md (revision 16)

**Inputs read.** Under `items/`, only `items/FEAT-001/design/DESIGN.md` was opened. I also read the v2.13 specs: 03 and 06 in full, 07 in full, and targeted parts of 00, 02, 04 and 05. Other inputs were `decisions/IN-FORCE.md` (D-001 to D-004), `context/SCOPE.md`, `context/HOST-REFERENCE.md` and `context/SETUP.md`.

**BillTap files checked, at `e7a512b`:**

- `src/services-v2/services/billPaymentLifecycle.ts`
- `src/services-v2/services/paymentOrchestrationService.ts`
- `src/services-v2/services/billService.ts`
- `src/services-v2/services/billPaymentReversal.ts`
- `src/domain/bills/paymentAttempt.ts`
- `src/domain/bills/openObligations.ts`
- `src/utils/billPaymentTarget.ts`
- `src/types/bill.ts`

No excluded path was opened.

Labels used below: **verified** means read at the cited place, **inferred** means reasoned from verified facts, and **proposed** means an amendment for the designer to decide.

## Verdict

**Good with targeted amendments.**

The architecture holds. A pure engine sits behind one email-store commit, guarded by the host. Decision identity is derived from the subject and its position in the supersede chain. Revisions follow one write-effect table, and a store-side finalizer computes plan and card stamps. The host port was re-derived from BillTap's real payment law, and exercises 20, 21 and 22 are proved through a fake host that runs the DD-39 procedure. Earlier cycles closed most of the hard seams, and I re-verified the host facts the remaining seams lean on (see Dependency Readiness).

Four seam contracts are still not pinned, and each can change observable behavior or force a decision-altitude deviation during the build:

1. How an email whose decision commit did not land is picked up again, and how a re-verified email re-enters (C6).
2. How a downgraded outcome returns without a tap (DD-26, C4a).
3. Which identity check wins when two different commits share a decision ID (C3).
4. Which cycle the split past-due claim belongs to (DD-28 against DD-47).

Each one has a small amendment and a test that proves it. No finding calls for redesign.

## Vision and Architecture Read

**Goal.** FEAT-001 is the foundation stage under D-001. It covers:

- the whole module's architecture and every contract between components, frozen for FEAT-002;
- built and tested in this stage: the 04 record model and its stores (memory and SQLite), the pure decision engine, the guarded email-store commit, the application layer and the test kit;
- proof of the module portions of exercises 20, 21 and 22.

**Constraints the design honors:**

- BillTap is read-only, and missing host capabilities become obligations H-01 to H-17 (SCOPE).
- No earlier BillTap code is read and the handback path is not the occupied one (D-003, H-16).
- Specified, built and available claims are kept apart, and every test carries a substrate label.
- No ambient time or randomness, zero runtime dependencies, and results instead of throws.

**Load-bearing mechanisms:**

- Decision ID = `sha256(salt, subject, position)` plus a content digest (C3).
- `transact` runs identities first, then expectations, then `fn`, then the finalizer, all through one queue (C3, C3a).
- `act` steps 1 to 4, re-decision eligibility through an input digest (DD-26), and the time table C4a.
- The combined view, with BillTap's settlement law governing its side (DD-38, DD-45).
- "Yes, I paid" as a pending manual payment resumed by `operationId` (DD-21, DD-39, DD-43).

These are sound, and every amendment below keeps them.

## Material Findings

### M1. An email whose decision commit did not land has no defined way back, and the frozen evidence seam cannot express a re-verified email

- **severity:** contract-tightening (Medium)
- **verdict-class:** minor-local
- **area:** C6 evidence seam; C11 crash rows; DD-26 (S6, and FEAT-002's pipeline)

**Evidence, verified in the design:**

- C6 says the seam "allocates the observation's and claims' IDs inside its first transaction (`newId`)" (`DESIGN.md:686-687`).
- A decision's ID hashes its subject, and the subject carries `observationId` (`DESIGN.md:346-351`). The Observation must therefore be committed before the decision commit, so ingest uses two transactions.
- The processed mark commits with the decisions (`DESIGN.md:447-449`; 04 line 165).
- DD-26 re-decides only claims whose current decision is open (`DESIGN.md:465-470`). A claim with no decision at all is outside that set, so `resume` and `reevaluate` never pick it up.
- `ObservationInput` has no identity (`DESIGN.md:680`). Neither C6 nor C10's C6 row (`DESIGN.md:875`) says what a second `ingestEvidence` call does for a message key (account, provider message ID, location) that already has an Observation.
- C11 has no row for a crash between the two ingest transactions, although the heavy-rung gate asks for crash and restart on every persisted transition.

**Evidence, verified in the specs:**

- 02 "Completed check" (02:128): a key-unavailable observation counts as covered, its receipt goes to Ask, later runs retry, and "a late success creates a superseding decision".
- 03 (03:17): "A claim has at most one current actionable decision."

**What remains sound:** allocating IDs only inside `transact`, committing the processed mark with the decisions (MN-53), and the copy keys.

**Impact, inferred.** These paths each leave an observation stored with no decision:

- a host throw from `listOccurrences` or `guardedCommit` during ingest (`DESIGN.md:619-622`);
- a bill read with `captureComplete: false`, which is "taken up again at the next run" (`DESIGN.md:622-624`);
- twelve reruns exhausted;
- exercise 3's `failNext('commit')`, which S6 runs at the module layer (`DESIGN.md:1032-1033`).

Nothing in FEAT-001 picks these up again. Only a FEAT-002 re-ingest can, and what that re-ingest does is unspecified. It may create a second Observation with new IDs, which orphans the first. Or, if the copy test reads stored observations rather than processed ones, the email is ignored as a copy of itself and the detection is lost.

A key-unavailable observation that later verifies cannot be decided under its original subject. The 72-hour Ask and the late decision then stand as two live decisions on one email, which breaks 03:17. FEAT-002 could only fix this by a ruling, because C8 says the shapes "may extend only by ruling".

**Helpful amendment, proposed:**

- Give the Observation an identity derived from its message key, salted like decision IDs: `sha256Hex(stableStringify({ salt: identitySalt, accountId, providerMessageId, location }))`. Derive claim IDs from it and the event key.
- Write the Observation and its Claims in the same commit as the decisions and the processed mark. A `deferred` result writes the observation alone.
- State C6's rule for a repeated call on the same key:
  - a ProcessedMessage and a final verdict exist: `ignored: already_processed`;
  - no ProcessedMessage: the same IDs, decided afresh, so a retried commit derives the same decision IDs;
  - stored as deferred or `key_unavailable` and re-ingested with a new verdict: the verdict is replaced once, and the claims are decided under the same subjects, so the new decision supersedes the Ask (02:128).
- The copy test counts only observations that have a ProcessedMessage.
- Add the ingest crash row to C11.

If counter IDs stay, an equivalent fix is for ingest to look up the message key first and reuse the stored observation's IDs, under the same rules.

**Developer handoff:**

- S6 `[EX-03]` module portion: `failNext('commit', 'before_write')` during ingest, restart, then re-ingest gives one Observation, decision IDs equal to those the first attempt computed, and one payment.
- S6: a `captureComplete: false` bill decides on re-ingest once capture is complete.
- S3 or S6: the copy rule ignores an unprocessed observation.
- C8 handoff: FEAT-002's re-verification enters through this same seam and message key.

### M2. Downgraded outcomes cannot come back "without a tap": re-decision ignores the inputs that changed, and there is no anchored re-decision entry

- **severity:** contract-tightening (Medium)
- **verdict-class:** minor-local
- **area:** DD-26 input digest; DD-15/C4a entry points; DD-42 (S4, S6)

**Evidence, verified in the design:**

- The DD-26 eligibility digest covers "host fingerprints, cycle revisions, binding revision, settings and every owner-resolution input" (`DESIGN.md:465-470`). It has no freshness-stamp sequence or directory version, no `uncertain` and no `captureComplete`.
- C4a row 1 (`DESIGN.md:484`): with no anchor, a re-decision "never newly produces an outcome that needs a fresh stamp (Auto, Pending, Autopay assumed, a template statement amount)".
- The only anchored entries are ingest and `runDeadlines` (`DESIGN.md:456-459`). C4a calls itself exhaustive and has the freshness *pause* row (`DESIGN.md:492`), but no row for the outcomes coming back.
- DD-42 promises "the downgraded outcomes return at the next read where the occurrence is certain, without a tap" (`DESIGN.md:630-632`).

**Evidence, verified in the specs:** 03:75 says these outcomes "resume at the next fresh stamp without a tap". SIG-36 and SIG-37 say the same (05:209-210).

**Evidence, verified in BillTap code and design text:**

- H-02's full fingerprint covers only "the reconciliation facts naming the target" (`DESIGN.md:1157`).
- BillTap's schedule-level questions (`occurrenceId: null`) clear when every past occurrence is reconciled (`src/domain/bills/openObligations.ts:268-293`, with the `reconciled` set built at `:234`). Those facts name *other* targets.
- So `uncertain` can flip to false while the current occurrence's fingerprint, and therefore the DD-26 digest, stays the same.

**What remains sound:** downgrading protection-removing outcomes under a stale stamp or BillTap uncertainty, and never withdrawing an outcome on freshness grounds without an anchor.

**Impact, inferred:**

- A stale-stamp Ask never becomes Auto at the next fresh stamp.
- A Notice never becomes a hold again.
- DD-42's uncertain Ask stays an Ask after BillTap's question clears.
- The user pays taps, and reminders fire that a hold should have moved.

This is the safe direction: no false "paid". But 03:75 and SIG-36 are unreachable through the frozen entries, and DD-42's own promise is not met by anything S6 builds.

**Helpful amendment, proposed:**

- (a) Add to the DD-26 input digest:
  - the freshness-stamp sequence and the directory version;
  - each occurrence's `uncertain` and `captureComplete`;
  - in general, every host fact an outcome rule reads, so the digest covers DecisionInputs' host facts and not only fingerprints.
- (b) Add a C4a row: "Downgraded outcome restored (fresh stamp; occurrence certain; capture complete) | event: input digest moved | anchored | stays downgraded". Name its entry, for example: `runDeadlines(now)` also re-decides eligible open decisions under its anchor, or a named anchored sibling that FEAT-002's run calls.
- (c) Make row 1's parenthetical exact. Either every Auto or Pending in a re-decision needs an anchor, or only those resting on a directory template do. DD-42's sentence then follows from that choice.

**Developer handoff:**

- S4, engine portion of SIG-36: a stale-stamp Ask, then `t.activateStamp(...)` fresh, then `t.deadlines(anchored)` gives Auto with no tap.
- S6: an `uncertain` Ask, then the host clears the question with the fingerprint unchanged; the decision is re-decided under the anchor.
- S6: an unanchored `reevaluate` leaves the Ask as row 1 states.

### M3. A legitimate race can make `transact` throw instead of answering `email_changed`

- **severity:** contract-tightening (Medium)
- **verdict-class:** minor-local
- **area:** C3 identity check (S2 store suite); C11 displacement row; the shadow decision (S4)

**Evidence, verified in the design:**

- C3 (`DESIGN.md:311-314`) lists two identity rules side by side with no precedence:
  - "some present and some absent throws too, since a commit's decisions are always written together";
  - "any present with another digest answers `email_changed: ['identity']`".
- Decision IDs are the subject plus its position (`DESIGN.md:349-351`). Two *different* commits that both supersede the same current decision therefore compute the same ID.
- Displacement writes, in one commit, its record changes, its picker decisions and the re-decisions of claims that rested on the occurrence (`DESIGN.md:511-519`).
- C11 (`DESIGN.md:887`) expects that when the user's answer commits first, displacement then suspends its allocations.

**What remains sound:** position-based IDs. They are what turn a concurrent supersession into a detectable collision, and the single-decision case is already right.

**Impact, inferred.** In that order, displacement's commit carries:

- the answered subject's next-position ID, already present with another digest;
- picker decisions, absent.

If the partial-presence throw is checked first:

1. the commit throws, and so does `guardedCommit`;
2. the run's money decisions end on the host-throw path (`DESIGN.md:619-622`);
3. `reevaluate` rejects back to BillTap.

That contradicts C11 and 07's "Expected outcomes never throw".

The same class appears with the shadow decision. With `autoEnabled: false`, an Auto decision is stored with result `shadow` and the claim becomes an Ask (`DESIGN.md:802-804`). If both are Decision records at one subject and position, every Ask-only run throws the within-commit duplicate-ID error.

**Helpful amendment, proposed.** Order the identity outcomes:

1. a duplicate ID within one commit: throw;
2. any ID present with another digest: `email_changed: ['identity']`, because a concurrent supersession won and the commit reruns;
3. all present with the same digests: `already_applied`;
4. some present with the same digest and the others absent: throw.

Also give the shadow decision an identity distinct from the Ask's. For example, add a subject variant, or carry the shadow outcome inside the Ask decision's inputs instead of storing a second current-chain Decision.

**Developer handoff:**

- S2 store suite: commit `{X', Y}` where X is stored with another digest and Y is absent. Expect `email_changed: ['identity']`, with nothing written.
- S6: displacement racing an answered card reruns, then suspends.
- S4: one Ask-only decision with its shadow commits once.

### M4. The past-due split (DD-28) and one-owner-per-event (DD-47) disagree about which cycle owns the past-due claim

- **severity:** contract-tightening (Medium)
- **verdict-class:** minor-local
- **area:** C2/C6 `eventIndex`; C4 `resolveOwner` (S3, and FEAT-002's parser)

**Evidence, verified in the design:**

- DD-28 (`DESIGN.md:477-479`): a statement with a past due above $0.00 "arrives as two claims, a past-due claim for the previous cycle and a statement claim".
- DD-47 (`DESIGN.md:471-476`, `:243`): owner resolution runs once per `eventIndex`. A single owner is `{binding, occurrence}` (`DESIGN.md:421-425`), and its claims are "each keyed `eventIndex:kind`".
- S6's test "a statement with past-due and statement claims commits two decisions with distinct IDs (DD-47)" (`DESIGN.md:1051`) reads as one event with two kinds.
- 06's `resolveOwner(claim, …)` resolves per claim.

**What remains sound:** DD-47's purpose, that one email never records on one bill while holding another's reminder, and DD-28's split, which keeps the Statement row clean.

**Impact, inferred.** If both claims share one `eventIndex`, as the S6 test implies, one resolution yields one occurrence: the statement's own cycle, which is open.

- Decided there, the past-due claim meets 03 rule 6, "any of these on an open cycle: Alert", instead of "Reopen for that amount" on the earlier closed cycle.
- Exercise 20 fails: no $20 balance assertion on the paid cycle and no "did one not go through" card.

If FEAT-002's parser instead lists the past due as its own event, an engine rule that maps "the previous cycle" relative to the owner goes one cycle too far. The two sides of a frozen seam can each pick a reading the other doesn't share.

**Helpful amendment, proposed.** State one rule in C6, DD-28 and DD-47. Either form works:

- "Per-event resolution picks the binding. Within a statement event, the statement claim takes the cycle its period names, and the past-due claim takes the latest cycle due before the statement date."
- "The past-due part is its own event, with its own `eventIndex`, owned by the cycle due before the statement date."

Under either form, both claims stay on one binding, so DD-47's guarantee holds.

**Developer handoff.** Add an S3 engine test: one statement event dated Nov 1 with $20 past due, after two accepted $50 payments on October. Expect:

- the past-due claim owned by October: Reopen, with `balanceAssertion` of $20 at the statement date;
- the statement claim owned by November: Statement;
- one commit with distinct IDs.

`[CYC-41]` and `[EX-20]` then hold unchanged.

## Dependency Readiness

The host choices the design makes were re-checked, and all are correct owners with current behavior that fits:

- **Lifecycle replay (P-2, H-05).** Replay by request ID runs before any staleness check (`billPaymentLifecycle.ts:110`). A rebuilt request whose semantic digest differs throws `payment_request_conflict` (`:113`). DD-39 step 1's "look up first, never rebuild" is therefore necessary as well as correct.
- **Future-date check.** `billPaymentLifecycle.ts:116-121` matches C7's rule that `paidOn` and `timeZone` use the home zone.
- **Order of checks.** `terminal` is answered before the display-fingerprint check (`:130`), which matches step 2's order.
- **`reconciliation` precedent.** A `reconciliation`-source request with `undoWindowMs: 0`, begun and finalized in one transaction and refused unless applied, already exists (`billPaymentReversal.ts:742-778`).
- **Debt inclusion.** `debtInclusion: excluded` on a linked debt still writes BillTap's debt ledger (`paymentOrchestrationService.ts:715`). `not_linked` on a linked debt throws `debt_reconciliation_required` (`:657`). An amount below the remaining needs an intent (`:635`). All three match DD-39 step 3, DD-35 and H-05.
- **Lock retries (H-04).** `withBillOccurrencesLocks` reruns the whole operation up to three times when the lock set changes (`billService.ts:484-513`). H-04's reliance on `transact` answering `already_applied` on a rerun is therefore real and needed.
- **Settlement law (DD-38).** A valid payment date settles unless the row is explicitly partial (`src/utils/billPaymentTarget.ts:211-260`).

## Final Plan Assistance

**Must**, before the design freezes:

1. **M1:** a message-key identity for the Observation, written in the decision commit; C6's repeated-call and re-verification rule; the copy test reads processed observations only; an ingest crash row in C11.
2. **M2:** stamp, directory, `uncertain` and `captureComplete` in the DD-26 digest; a C4a restore row with a named anchored entry; an exact parenthetical in row 1.
3. **M3:** an ordered identity check in C3, and a distinct identity for the shadow decision.
4. **M4:** one rule for which cycle owns a split past-due claim, stated in C6, DD-28 and DD-47.

**Should:** the S2, S3, S4 and S6 test additions listed under each finding and in Proof and Coverage. Each pins a seam the M-amendments define.

**Optional:** see the first item under Open Decisions and Residual Risk.

## Proof and Coverage

| Behavior | Test | Slice |
| --- | --- | --- |
| A retried ingest derives the same IDs and records one payment | `failNext('commit','before_write')` during ingest, restart, re-ingest: one Observation, the same decision IDs, one payment | S6 (`[EX-03]` module portion) |
| A late verification supersedes the earlier Ask | A deferred observation re-ingested as verified gives one current decision on the same subject | S6 (contract for FEAT-002) |
| A fresh stamp restores outcomes with no tap | Stale-stamp Ask, then fresh stamp plus anchored `runDeadlines`, gives Auto; unanchored `reevaluate` leaves the Ask | S4, S6 |
| Uncertainty clearing restores outcomes | `uncertain` Ask, question cleared with the fingerprint unchanged, re-decided under the anchor | S6 |
| A mixed identity collision reruns instead of throwing | Store-suite case `{X', Y}` gives `email_changed: identity`, nothing written | S2 |
| Displacement after an answered card | Reruns, then suspends; no throw | S6 |
| A shadow plus its Ask commits once | Ask-only run with `autoEnabled: false` | S4 |
| Split past-due ownership | Past-due claim reopens October for $20; statement claim belongs to November; one commit | S3 |

## Open Decisions and Residual Risk

- **Note, not a finding.** `resume()` walks "every bound bill" (`DESIGN.md:700-701`). 07 says every run and cold start resumes *pending payments*. Stating that `resume` walks every `saving` PendingManualPayment, whatever its binding's status (paused, for example), would remove any doubt. It costs nothing and touches no seam shape.
- **Docs, not a finding.** The "every value this design adds to or changes in 07's types" table (`DESIGN.md:786-800`) leaves out `reminderPlans`' new return shape and `createEmailPayments`' wider dependencies. C7 defines both exactly, so S9's `CONTRACTS.md` should take them from C7 rather than from the table.
- No owner decision is needed. Every amendment above is within the designer's authority under the owner's mandate.

---

Overall verdict-class: minor-local. **Verdict: Good with targeted amendments.** Findings: High 0, Medium 4.
