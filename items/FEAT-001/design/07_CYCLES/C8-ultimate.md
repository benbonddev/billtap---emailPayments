# C8: plan-review-ultimate on FEAT-001 DESIGN.md (revision 9)

Reviewer: `plan-review-ultimate` 0.2.4, run as a fresh delegated review. Review contract v1.2.1.

**Inputs read.** From the design folder: `DESIGN.md` only. Specs: 03, 04, 05, 06 and 07 in full; 01 and 02 where cited. Workspace: `CLAUDE.md`, `AUTHORITY.md`, `context/SCOPE.md`, `context/HOST-REFERENCE.md`, `decisions/DECISIONS.md` (D-001, D-002), `items/FEAT-001/REQUEST.md` and `ITEM.yaml`. BillTap at the pinned commit `e7a512b`: the payment lifecycle, the payment-attempt schema, the obligations reader, the occurrence locks, the writer lease, the bill types and the account-reset manifest. No BillTap email-payments path was opened (D-003). The repository has no `src/` yet, so the cited specs and host code are the grounding.

**Labels.** *Verified* means I read it at the cited path. *Inferred* means a reasoned chain that has not been run. *Proposed* means an amendment for the designer to adjudicate.

## Verdict

**Good with targeted amendments.**

Keep the core of this design. It already gets these right:

- the two-part email store committed through one `transact`, with identity checked first;
- the per-kind card stamps;
- the pure engine with an outcome table held as data;
- host calls kept outside store callbacks;
- resumable pending manual payments;
- the slice order that proves exercises 20, 21 and 22 on the memory store before SQLite.

**What needs fixing.** Three findings, none of which calls the direction into question:

| # | Severity | Finding |
| --- | --- | --- |
| 1 | High | The store finalizer is told to mint "fresh" cards it cannot correctly decide. The natural way to build it would get past `act`'s staleness guard, the guard that keeps old cards from recording money. |
| 2 | Medium | The host port carries no bill cadence. The window rule and the watch read both need one. |
| 3 | Medium | The slice graph puts shared type declarations after or beside their first consumers. |

## Vision and architecture read

**Goal (D-001, REQUEST.md "Scope ruling").** This stage freezes every contract of the whole v2.13 module and builds the foundation:

- the record model;
- the evidence store and the kept ledger;
- the pure engine;
- the store commit;
- the application layer;
- the fake host and fake mailbox, the testbed and the contract suites.

It proves the module portions of exercises 20, 21 and 22. BillTap stays read-only, and host gaps become obligations H-01 to H-17.

**Scope fidelity holds.**

- The app layer (S6) and the SQLite store (S7) sit inside "the email-store commit" and are needed to prove the exercises.
- The scenario catalog and acceptance claim move to FEAT-002, as D-001 rules.
- Detection, the connector, the verifier and the scheduler are frozen as contracts (C6, C8).

**The architecture in one picture:**

```text
evidence stand-in / FEAT-002 pipeline
        │  ingestEvidence (C6)
        ▼
  app (S6) ──decide()──► engine (S3/S4, pure)
        │                       ▲
        │ guardedCommit (C5)    │ HostBill / HostOccurrence facts
        ▼                       │
  BillTap locks ──commit()──► EmailStore.transact (C3)
                                 └─ finalize(): plan digest, card stamps   ◄── finding 1
```

**What I checked and found sound (verified):**

- **Identity is checked before expectations** (DESIGN.md:291-300, 326-335). The races in C11 therefore settle correctly: SEQ-08 (Auto vs Record), SEQ-29 (two surfaces, same tap) and SEQ-20 (a rejection then an old card). When two writers reach the same supersede position, the later one gets `email_changed: ['identity']`. It reruns, and `act` step 2 then answers `stale`.
- **Banking calendar.** The observance rule (Sunday holidays move to Monday; Saturday holidays move nothing) and the S1 vector `endOfNthBankingDayAfter('2026-11-25', 3) === '2026-12-01'` both match 03:102.
- **Salt reuse after an account reset is safe.** An email store reset by account reset gives the same `identitySalt` again, but this cannot collide with BillTap request IDs: account reset deletes `bill_payment_attempts` (`src/database/accountResetSqlDispositionManifest.ts:48`).
- **BillTap's id length limit is not a problem.** BillTap's request `id` accepts up to 256 characters (`src/domain/goals/planningPolicy.ts:15`), so `op:` plus 64 hex characters fits.
- **The past-due split (DD-28)** is recorded as a ruling against the 03 oracle (S3 ship criterion), not left as silent drift.

## Material findings

### 1. [High] The finalizer's "fresh card" would get past `act`'s staleness guard

`severity: blocking (High)` · `verdict-class: minor-local` · `area: C3 Finalizer ↔ C3 act order (DD-23, DD-26); S2 finalize hook, registered in S6`

**Evidence (verified in DESIGN.md unless noted):**

- **The finalizer's job.** C3 "Finalizer" (336-343) runs inside every transaction. It "stamps every card written in the transaction with the post-commit revisions; and replaces each open card that became stale while its question still stands with a fresh card on the same subject".
- **The finalizer has no host access.** "No store callback awaits the host … nor `finalize`" (362-364). Its signature, `finalize(w, raised)`, carries no host facts and no engine call.
- **How `act` decides.** In the `act` order and stamps table (344-359), a question card reaches step 4 ("decide and commit") when four stamps all match: decision revision, `cycleRevisions`, `hostFingerprints` and binding revision. A card keeps its `decisionId` and `decisionRevision` (C2 `Card`, 231).
- **DD-26 (425-428)** says "a same-digest result writes nothing". `contentDigest` excludes the decision's inputs (332-335).
- **The S6 test** asserts "a stale Ask is replaced by a fresh card" (855-856).
- **Spec.** 03:28 (same-payment attach) and 03:34 (a receipt on a cycle that already has a payment goes to Ask). MN-16 and MN-31 (05:453, 05:468). 01:160-161 ("Saving your payment…"; a refusal shows the reason and "Try again").

**What remains sound.** All of these stay:

- the per-kind stamps;
- `cycleRevision` per occurrence, so an unrelated cycle never stales a card;
- the attempt revision as the only stamp on payment rows;
- the four-step `act` order;
- the rule that store callbacks never call the host.

**Impact (inferred).** Two things need the engine, current email state and host facts:

- deciding whether a question "still stands";
- deciding what a fresh question card says (for example, DD-25 switches `i_paid` from the host's remaining amount to a typed one once an email payment counts).

The finalizer has neither an engine call nor host facts. The only reading its contract allows is: same decision, same old `hostFingerprints`, `cycleRevisions` re-stamped to the post-commit values. That makes all four step-3 stamps match, although the card's question was decided against the earlier state. Here is how that records money twice:

```text
R1 receipt $75 → Ask on October (card C1, cycleRev 3)
R2 "posted" email, same payment → Auto on October (cycleRev 3→4)
   per 03:28 R1 should now attach to R2's attempt: no question left
finalizer "refreshes" C1 → C1' (same decision, cycleRev 4, same host fingerprints)
user taps Record on C1' → step 3 passes → step 4 applies Record → second $75 attempt
```

Nothing in the design says step 4 re-runs owner resolution or the same-payment test. The staleness guard is what lets step 4 trust the card's question, and re-stamping removes it.

A second reading is also possible, though it depends on wording. Suppose the re-decision routine `act` step 3 uses also applies DD-26's "same-digest writes nothing" as a content-digest test. Then a host-only change that leaves the Ask unchanged writes no successor card. The old card keeps its old host fingerprints, so every tap answers `stale`.

**The replacement exists for a real reason (exercise 21, refusal half).** A refusal commit writes the `PendingManualPayment` state, which raises the occurrence's `cycleRevision` (C3a). That makes the card the user is looking at stale. Without a successor card, the first "Try again" (01:161) bounces as `stale`.

**Amendment (proposed):**

1. **State the invariant.** A card's stamps certify the state its decision was made against. Nothing re-stamps an existing decision's card. A successor card exists only as part of a new decision revision.
2. **Finalizer.** Keep the plan digest, and keep post-commit stamping for cards written by the transaction's own decisions. Replace the replacement clause with: "marks each open card whose stamps no longer match as `stale`".
3. **Successor cards.** After a commit that staled cards, the app re-decides those subjects with a host read, through the DD-26 path `reevaluate` already runs. It does this in the same run, wherever a host read is at hand: decision runs, `act` and `resume`. For a refused `i_paid`, `resume` records the refusal as a re-decision of the card's subject from its own watch read. That commits a successor card showing the reason and "Try again"; tapping it makes a new `operationId`. DD-26 must count a refused `i_paid` as open.
4. **DD-26 wording.** "Same digest" means the non-clock *input* digest. A re-decision whose input digest changed always writes a new decision revision and card, even when the outcome content is unchanged.
5. **Acceptable alternative.** If the card has to be replaced inside the transaction itself, the finalizer may re-decide with the pure engine. It uses the host facts recorded in the stale decision's `DecisionInputs`, writes a new decision revision, and stamps the successor with those facts' fingerprints. Host calls stay out. The cost is engine work inside commits that run under BillTap's global writer lock (Risk Checkpoints, 926-928).

**Developer handoff and proof (S2 hook contract, S6 tests):**

- R1/R2 above: a tap on the staled card before any re-decision answers `stale` and records nothing. Assert one attempt and one $75 allocation.
- After the commit, `attention()` and `billStatus().cards` show the successor card, whose decision revision has risen.
- A host-only fingerprint change with an unchanged Ask: the first tap answers `stale` and returns the successor; a tap on the successor applies. No stale loop.
- `[EX-21]` refusal half: the card after the refusal shows the reason, and the first "Try again" tap records once with a new `operationId`.

### 2. [Medium] The host port carries no bill cadence, but the window rule and the watch read need one

`severity: contract-tightening (Medium)` · `verdict-class: minor-local` · `area: C5 HostBill / watch read (C7 reevaluate) / S3-S4 windows / S5 fake host and suite`

**Evidence:**

- *Verified, DESIGN.md:509-510.* `HostBill` is "07's shape unchanged" apart from `replaces`. 07's shape (07:303-328) has no frequency or cycle length.
- *Verified, spec.*
  - 03:140: a window opens at D−21 for monthly bills, and at D minus 70% of the cycle length for other frequencies.
  - 03:142: a payment belongs to the oldest open cycle whose window has opened, otherwise to the oldest one as an early payment.
  - 07:340: the watch read runs "through the bill's next cycle"; 06:48 says the next one is included.
- *Verified, DESIGN.md.*
  - C7 says `reevaluate` "runs a watch read" (574-576), and no rule anywhere gives its `through`.
  - C9's fake host changes "an anchor or frequency" (657). The fake models a cadence the port does not expose.
- *Verified, BillTap.* `BillRecurrence` is `once | weekly | biweekly | monthly | quarterly | semiannually | yearly` (`src/types/bill.ts:36-43`). The host has the fact.

**What remains sound:**

- 07's `HostBill` as the base;
- `from` as a real parameter (H-01);
- the displacement guard: "an occurrence merely outside the window is never displaced" (462-463).

**Impact (inferred).** Without a cadence, the module can neither pick a `through` that reaches the next cycle nor compute a non-monthly window.

- **A short horizon** misses the next cycle of a quarterly or yearly bill. An early payment then finds no open cycle, which breaks MN-68 (05:505); CYC-19 and exercise 39's quarterly bill are cases of this.
- **D−21 for every bill** misplaces windows for weekly, biweekly and quarterly bills. That changes "early" vs "in window", and so Ask vs Auto; for short cycles it risks MN-15 (05:452).
- **Found late, it costs rework.** If this surfaces in S4 or S6, a field has to be added to C5 after S5's fake and contract suite are built.

**Amendment (proposed).**

- Add `recurrence` (BillTap's values) or a derived `cycleDays` to `HostBill` as an additive field. Extend H-01, and have the fake host expose what it already models.
- State the watch rule from it: `through` is the bill's next due date after today, plus that cycle's window; a `once` bill has only its open occurrence.
- State the window rule from it, including how 70% of a cycle is rounded to a day.

If you would rather not add the field, there is an alternative. Oblige the read to include, for every open cycle, its predecessor and the next occurrence regardless of `from`/`through`, and derive the length from adjacent due dates. Then say so in C5 and in the host suite.

**Proof.**

- Host-suite cases: a yearly bill's next cycle 11 months out appears in the watch read; a `once` bill.
- Engine cases: a quarterly window and a weekly window.
- CYC-44 and exercise 36 stay as they are, for monthly bills.

### 3. [Medium] Shared type declarations come after or beside their first consumers in the slice graph

`severity: contract-tightening (Medium)` · `verdict-class: minor-local` · `area: Slices S2, S3, S5, S6, S8 and the decomposition audit`

**Evidence (verified, DESIGN.md):**

- **S2 needs types from later slices.** S2 (738-756) builds codecs that reject unknown fields, for records that embed:
  - `CardAction['kind'][]` (C2 `Card`, 231): 07's public type, built in S6 (C7);
  - `outcome` (03's twelve) (C2 `Decision`, 230): the engine's type, built in S3;
  - the host facts a decision used (`DecisionInputs`, 246-252): C5's shapes, built in S5.
- **S3 needs S5's types.** S3 builds `combineCycle(host: HostOccurrence, …)` and `displace(watchRead: HostBill[])` (382, 459-461), but `HostBill` and `HostOccurrence` are created in S5's `src/ports/host.ts` (806).
- **S6 needs S8's types.** S6 builds `src/index.ts`, whose `createEmailPayments` takes `MailConnector`, `SignatureVerifier` and `DirectorySource` (566-571). Those come from S8 (882-883), but S6 depends only on S4 and S5 (861).
- **The audit says otherwise.** It claims "Every edge is a real ordering" and that S5 and S8 "run in parallel" (907-916).
- **Slices run as separate items.** REQUEST.md: each slice becomes its own item on its own branch.

**What remains sound:**

- the risk-early order (records, then engine, app, SQLite, handback);
- the S3/S4 split;
- S5 and S8 hanging off S1 for their behavior.

**Impact (inferred).** S2 cannot type-check without types first defined in S3, S5 and S6, and S6 cannot type-check without S8. With slices built as separate items, each early implementer declares its own `HostBill`, `CardAction` or `MailConnector`. The slice that "owns" the file later collides with that copy. The collision falls on C5, the seam the whole module and the Phase 2 adapter build against.

**Amendment (proposed).** Name one owner for the shared types, landing before every consumer. S1 (or the start of S2) lands type-only declarations of:

- C5's data shapes and port interface;
- C8's port interfaces;
- `Outcome`, `CardKind` and `CardAction`, `Verdict` and `Switches`.

S5 and S8 keep the fakes, suites and behavior. Alternatively, add the edges S2 → S5 (types) and S6 → S8, and correct the audit sentence. Either way the critical path stays the same length.

**Proof.**

- The owning slice's ship criterion includes that the shared types compile (`npm run typecheck`).
- S5, S6 and S8 import those types and do not declare them. A `check.mjs` rule enforcing this is optional.

## Dependency readiness

BillTap's payment lifecycle and locks are the right owners for H-04 and H-05. These facts about them (verified at `e7a512b`) sharpen obligations S9 writes into `context/HOST-OBLIGATIONS.md`, and the fake host should model them:

- **A retry must reproduce the original request exactly.**
  - `beginBillPaymentInTransaction` replays a known request ID only when the whole request's digest matches; otherwise it throws `payment_request_conflict` (`billPaymentLifecycle.ts:110-114`). The digest is SHA-256 over the full request (`paymentAttempt.ts:227-231`), including `paidAt`, `expectedBillFingerprint`, `expectedScope`, `accountEpoch`, `debtInclusion` and `undoWindowMs` (`paymentAttempt.ts:45-73`).
  - So DD-21's stored fields and H-05's "look up by `operationId` first" are load-bearing. Suppose an adapter rebuilds the request from a fresh read on retry. A payment that already landed comes back as `refused: conflict`, the card becomes actionable, and a retap pays again.
  - Add a host-suite case: a host throw after its own write, then a bill edit, then `resume` answers `already_applied`.
- **BillTap checks a different fingerprint.**
  - The lifecycle compares a display fingerprint of the bill row (`billPaymentLifecycle.ts:145-146`; `paymentAttempt.ts:297-325`). The obligation fingerprint exists only for targets with reconciliation facts (`billCurrentObligations.ts:168`).
  - C5's `expectedFingerprint`, the `HostOccurrence` fingerprint, cannot be passed through as `expectedBillFingerprint`.
  - H-05 should say the adapter compares it with the current occurrence fingerprint under the locks (a mismatch answers `refused: bill_changed`), then passes the current display fingerprint to the lifecycle.
  - The S5 case "a partial hand payment before resume answers `bill_changed`" is the right proof.
- **The two `terminal` rows cannot be told apart from the lifecycle alone.**
  - `begin` returns the same `{ kind: 'terminal' }` for "nothing owed" (line 130) and for "no payment basis", meaning a missing, inactive or historical root (line 137 via `resolvePaymentSubjectAndBasis`, 379).
  - C5's two rows can be distinguished only by the adapter's own pre-check. H-05 should name it: the target is present and the bill is active in `listOccurrences`, read in the same lock scope.
  - Either mapping costs a tap at most, never money. This is recorded so the table is not read as a lifecycle field.
- **Locks (P-3).**
  - `keyedMutex` is non-reentrant (`src/utils/keyedMutex.ts:13-38`).
  - `withBillOccurrencesLocks` takes a sorted root-and-sibling set and re-runs its operation up to three times on `BillOccurrenceLockSetChangedError` (`billService.ts:484-515`). So `guardedCommit`'s `commit` can run twice. Decision commits are safe because of DD-12 identity. Keep identity-less writes out of `guardedCommit`, or make them idempotent.
  - `beginBillPayment` publishes its change signal after releasing the locks (`billPaymentLifecycle.ts:195-209`). That supports H-17's `reevaluate`-after-payment-event without re-entrancy.
- **H-01 and H-07 are as cited.** H-01: `from: today` (`billCurrentObligations.ts:134`). H-07: `BillLifecycleStatus` is `'active' | 'canceled'` (`src/types/bill.ts:31`).

## Final plan assistance

**Must:**

1. Finding 1: state the card-stamp invariant, turn the finalizer's replacement clause into "mark stale", make successor cards come from a re-decision (including the `i_paid` refusal path), and define DD-26's "same digest" as the input digest. Add the four S6 tests listed above.
2. Finding 2: add cadence to `HostBill`, or the predecessor-and-next read rule. State the watch `through` and the window rule. Add the host-suite and engine cases.
3. Finding 3: name the owner of the shared types ahead of S2, or add the S2 → S5 and S6 → S8 edges, and correct the decomposition audit.

**Should** (S9's host-obligation text): fold in the three lifecycle facts under Dependency readiness: replay by exact request, the occurrence vs display fingerprint, and the two `terminal` cases. Add the "throw after write, bill edit, resume" suite case.

## Open decisions and residual risk

- **Monitoring events can be missed after a clock correction.** `monitoringEvents(since)` filters on `createdAt`, which comes from the device clock (C2 `MonitoringEvent`, 240; C7, 601-606). After a backward correction (the spec models wrong clocks, SYNC-29), a consumer that polls by `since` can skip events for good. The user's alert still arrives through `attention()`, which is why this is residual rather than a finding. Cheap guard: make `createdAt` non-decreasing within the store, or give events a commit sequence and accept it as the cursor. Test with the clock moved back.
- **`CommitIdentity` is singular.** An ingest commits one decision per claim (SEQ-40), and displacement commits one picker per suspended payment. Passing the first decision's identity works, because nothing commits partially. State which identity is passed, so S2's suite and S6 agree.
- **Observation IDs vs the identity check.** Decision IDs derive from `observationId` (DD-12), and `transact` checks identity before `fn` runs (297-299). But counter IDs come from `newId` inside `fn` (C2, 216). Either derive `Observation`'s ID from its natural key (account, message, location) or allocate it in an earlier write, and say which.

Overall verdict-class: **minor-local**. Verdict: **Good with targeted amendments**.
