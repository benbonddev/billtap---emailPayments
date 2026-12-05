# FEAT-001 stage design: cycle 4 closing confirmation (plan-review-ultimate)

Target: `items/FEAT-001/design/DESIGN.md`, revision 5. Its sha256 on disk is
`a6548fcc0307587f36de25141accf840d281ffaca2179c667f0fc2cc40afe41b`, on branch `item/FEAT-001` at
`7cfa5e8`.

Grounding: `AUTHORITY.md` and `decisions/DECISIONS.md` on the item branch and on `main` (D-003 is
recorded on `main`), `context/SCOPE.md`, `context/HOST-REFERENCE.md`, specs 00 to 07, and three BillTap
files at the pinned `e7a512b`. Those files are `billPaymentLifecycle.ts`, `billCurrentObligations.ts` and
`keyedMutex.ts`. I opened nothing under the D-003 paths, and only `DESIGN.md` in the design folder.
Line references are `DESIGN.md:<line>` for revision 5 and `<spec>:<line>` for the spec files.

## Verdict

**Good with targeted amendments.** The architecture is sound and should be kept:

- an email-store port with one queue;
- a pure engine;
- `guardedCommit` wrapping a host-free `transact`;
- revisions and card stamps owned by a finalizer;
- derived commit identity;
- nine slices whose ship criteria each name a command.

The design serves D-001's foundation scope and the owner's boundaries (BillTap read-only, D-003 paths
untouched). Four seam contracts are still open or contradict each other. One has a safety-direction
consequence: Finding 1, which sits under the `[EX-22]` and EX-20 ship criteria. Each needs only a targeted
amendment. Three of them must land before S2 freezes the record codecs. This is not a clean closing
confirmation, so the next step is one consolidated fold, not freeze.

## Vision and architecture read

FEAT-001 designs the whole v2.13 module's contracts and builds the foundation:

- records with codecs;
- a memory store and a SQLite store behind one store contract suite;
- the pure decision engine (ownership, outcomes, money, time and cycle-level decisions);
- the application layer;
- the test kit.

It proves the module portions of exercises 20, 21 and 22 on both stores. Detection, the connector, the
verifier, the directory, the scheduler and data controls belong to FEAT-002 and are built against C6 and
C8. BillTap gaps are listed as H-01 to H-17.

The boundaries that hold the module together are all correctly placed:

- Store callbacks never call the host (P-3, non-reentrant locks, verified at `src/utils/keyedMutex.ts:13-38`).
- Identity is checked before expectations, so retries are idempotent.
- Expected figures come from the scenarios, never from code under test.

## Material findings

### F1 (High): the finalizer must recompute the reminder plan but cannot see what the plan depends on

- **Severity:** blocking. **Verdict-class:** minor-local.
- **Area:** DD-14 and DD-23. Covers the C3 finalizer, the C2 `CycleState` record and C7 `reminderPlans`.
  Slices S2 and S6, with ship criteria `[EX-22]` and the EX-20 "plan reverts" step.

**Verified in the design:**

- The finalizer "recomputes the plan of each occurrence whose `cycleRevision` rose … and raises
  `planRevision` when the plan digest differs". It also says "Nothing else writes `planRevision`"
  (`DESIGN.md:331-337`).
- No store callback, `finalize` included, may call the host or any port other than the driver
  (`DESIGN.md:338-340`).
- The `reminderPlans` revision is "raised by every commit that changes the plan" (`DESIGN.md:526-527`).
- `CycleState` keeps only `planRevision` and `planDigest`. Its `closedBy` covers only `nothing_due`,
  `settled_per_statement` and `skipped`, so nothing records "closed by payments" (`DESIGN.md:237`).

**Verified in the specs:**

- `receipt` is the plan for a cycle that has closed (`07:245-249`, `03:206-214`).
- Whether payments closed a cycle comes from the combined view. With no statement or settled amount, what
  the cycle owes is BillTap's `owedCents − adjustmentCents` (`07:377-379`).
- A partial payment leaves the rest due with the reminder on (`03:109`; `05:248` CYC-03; `07:533`
  exercise 8 control).

**Inferred failure chain:**

1. On a fixed bill with no statement, nothing the finalizer may read says what the cycle owes. So it
   cannot tell a $50 partial on an $89.99 bill from a full payment.
2. An email-only plan can go wrong in two ways:
   - If any accepted email payment counts as `receipt`, the reminder is replaced while $39.99 is still
     due. That is the late-fee direction principle 7 forbids.
   - If it never produces `receipt`, Undo changes no digest and `planRevision` does not rise. The
     reference engine then cannot order the paid plan and the restored plan (`[EX-22]`, SEQ-31).
3. Taking host facts from the latest `Decision.inputs` works only until Disconnect erases decisions
   (`04:216-220`). After that the kept ledger cannot reproduce the plan.
4. EX-20's "plan reverts" starts from a `receipt` for two $50 payments against BillTap's $100, which is
   the same unknown.

**Keep as they are:** the finalizer-owned revision in the same transaction, the per-occurrence
`planRevision`, drop-older in the reference engine, and host-free store callbacks.

**Amendment (proposed).** Pick one option, record it as a decision, and land it before S2:

- **(a) Recommended: the revision tracks the email-side plan inputs.**
  - `planDigest` digests the occurrence's email-side plan inputs. These are:
    - holds and the backup time;
    - live, suspended and reversed allocations, with amounts and attempt lifecycles;
    - the settled amount, expected amount and balance assertion;
    - any closure;
    - the pending manual payment;
    - the card tokens the plan carries.
  - All of these can be read inside the transaction.
  - `reminderPlans` builds the `ReminderPlan` at read time from those stored inputs plus a watch read
    (`listOccurrences` writes nothing), through `combineFacts`.
  - The C7 revision contract says that changes made only in BillTap are ordered by BillTap's
    `sourceFrontier` (H-13; `07:439` already provides it). The reference engine needs a tie rule for
    equal revisions.
  - No schema change is needed.
- **(b) Store the closure.** The commit that changes money already has its watch read. It writes the
  email-side closure, and the owed basis it used, into `CycleState`, so the plan depends on the kept
  ledger alone. This needs a C2 field. It also needs a rule for BillTap edits after the close
  (`03:267`, "Change a fixed amount").

**Developer handoff and proof (S6).** Assert through `reminderPlans`, not only `cycleViews`:

1. A $50 partial on a fixed $89.99 bill with no statement gives `normal`.
2. Completing it gives `receipt` at a higher revision.
3. Undo gives `normal` at a higher revision again.
4. Steps 1 to 3 hold after `t.restart()`.

Keep `[EX-22]` and assert EX-20's plan reversion on the revision. Under (b), add a variant with the
decisions stripped.

### F2 (Medium): a statement's second amount has no place in the claim or cycle records

- **Severity:** contract-tightening. **Verdict-class:** minor-local.
- **Area:** C2 `Claim` and `CycleState`, the C6 evidence seam (FEAT-002's pipeline output) and DD-28.
  Slices S2 and S3.

**Verified in the design:**

- A `Claim` has one `amountCents` with one `amountMeaning` (`DESIGN.md:223`).
- `CycleState.expected` holds one amount and basis (`DESIGN.md:237`).
- DD-28 splits a statement only when the past-due amount is above $0.00. The statement claim then
  "carr[ies] no past-due amount" (`DESIGN.md:408-410`).
- S3's ship list includes CYC-03 and CYC-29 (`DESIGN.md:685-690`).

**Verified in the specs:**

- The card variant of CYC-03 needs the minimum due beside the statement balance: "the comparison uses
  the statement's minimum-due amount" (`03:112`, `05:248`).
- The expected amount is whichever one the user tracks (`05:163` EXT-19; `07:564` exercise 39).
- An explicit $0.00 past due from a past-due locator settles earlier open cycles, while the same
  statement sets the new cycle's expected amount. 03's Statement row reads the "$0.00" from the
  statement itself (`03:63`, `03:149`; `05:274` CYC-29).

**Impact:**

- A card statement (balance and minimum) carries two meaningful amounts, and so does a $0.00-past-due
  statement (amount due and $0.00 past due). The frozen shape holds one.
- S3 cannot pass the card half of CYC-03, or CYC-29, without inventing a representation at depth 2.
  FEAT-002's pipeline is then built against C6 as it was frozen.
- The minimum due is kept nowhere once the claim is decided. After Disconnect, a later receipt between
  the minimum and the balance cannot be compared at all.
- Emitting a `past_due` claim of $0.00 instead is not a safe workaround: on an open cycle, rule 6 would
  make it an Alert (`03:52`).

**Keep as they are:** one decision per event, DD-28's ordering for amounts above $0.00, and `eventKey`
shared across interpretations.

**Amendment (proposed):**

- A statement claim carries `amounts: { cents, meaning, source, locatorId? }[]` in place of the single
  amount. This includes an explicit `past_due` of $0.00 when a past-due locator read it.
- DD-28 still splits only above $0.00.
- `CycleState.expected` keeps `minimumDueCents?` beside the tracked amount, in the kept ledger.
- Name the representation in C6 so FEAT-002 emits exactly this.

**Proof:**

- S2: codec round-trip of the new fields.
- S3: CYC-03 (card), CYC-29 and the card-target half of exercise 39 at the engine layer.
- S6: CYC-03 (card) and CYC-29 driven through `ingestEvidence` with the C6 shapes.

### F3 (Medium): C7 cites 07 for public types that 07 never defines

- **Severity:** contract-tightening. **Verdict-class:** minor-local.
- **Area:** C7 public API outputs. Slices S6 and S9 (`context/CONTRACTS.md`). Host obligations H-11 and
  H-13.

**Verified:**

- `DESIGN.md:523-524` says these types "are 07's": `CardAction`, `ActResult`, `EmailCycleView`,
  `EmailBillStatus`, `ReminderPlan`, `AttentionItem`.
- `DESIGN.md:515` adds `resume(): Promise<ResumeReport>`.
- 07 names several types it never defines anywhere in the package:
  - `AttentionItem` (`07:104`);
  - the public `Card` (`07:170`, `07:242`);
  - `ReadLogPage` (`07:106`);
  - `EmailMonitoringEvent` (`07:107`).
- `ResumeReport` is defined nowhere.
- The C2 `Card` record (`DESIGN.md:229`) is a storage shape. The public card is acted on by
  `card.token` (`07:452`), which that record does not carry.

**Impact:**

- These are the shapes that BillTap's surfaces, its reminder engine and Monitoring consume. An attention
  item carries its priority and `CardToken` (`07:429`). Monitoring reads effect IDs and priorities
  (`07:463`).
- C10 makes C7 changes "additive only" (`DESIGN.md:601`). So whatever S6 invents under test pressure, at
  depth 4, becomes the frozen public contract.
- `[EX-21]` asserts that the card reads "Saving your payment" and later shows the refusal reason. The
  public card must already say how pending and refused states appear.
- Under the review contract this is an assumed-contract finding, so the designer owes a sweep of the
  whole class.

**Amendment (proposed; the designer chooses the fields).** In C7, mark these types `proposed — new` and
define each as a projection of C2 records:

- `Card`: `{ token, kind, billIds, occurrences, actions, wording: { reasonCode, params }, verified, link,
  pending?: { state: 'saving' | 'refused'; reason? } }`
- `AttentionItem`: `{ card, billId, occurrence?, kind: 'ask' | 'alert' | 'review' | 'reconcile', priority }`
- `EmailMonitoringEvent`: `{ effectId, kind, priority, billId, occurrence?, createdAt }`
- `ReadLogPage`: `{ entries, before? }`
- `ResumeReport`: `{ recorded, alreadyPaid, refused, stillSaving }`

Then re-check every "07's" and "04's fields" citation in C2 and C7.

**Proof:**

- S6: compile-time `satisfies` checks on each read's return type.
- S9: `context/CONTRACTS.md` lists the types.

### F4 (Medium): kept cycle state holds non-nullable decision references that the residual-risk row calls nullable

- **Severity:** contract-tightening. **Verdict-class:** minor-local.
- **Area:** C2 `CycleState`, schema version 1, and FEAT-002's data controls. Slice S2.

**Verified:**

- `CycleState` carries a `decisionId` with no null in each of `expected`, `settledAmount` and
  `balanceAssertion` (`DESIGN.md:237`).
- `Overlay` and `PendingManualPayment` declare theirs as `string | null` (`DESIGN.md:225`, `:227`).
- The residual-risk row says "kept decision references are nullable in schema 1; FEAT-002 must leave
  every kept reference valid or null" (`DESIGN.md:864`).
- Disconnect erases decisions and keeps per-cycle state (`04:216-220`).

**Impact.** Under schema 1 as written, FEAT-002's Disconnect has two options, both bad:

- leave three references pointing at erased decisions, which breaks the stated invariant;
- or change a schema that S2's codecs have already frozen.

Any lookup that builds `EmailCycleView.decisionRef` or `link` from those IDs would then hit a missing
record.

**Amendment.** Either:

- make the three references `decisionId: string | null` in schema 1, and state that `decisionRef` is then
  omitted and `link` is `null`;
- or exempt them explicitly as opaque provenance strings and correct the residual-risk row.

**Proof (S2):** codec round-trip with null references.

## Dependency readiness

**Host evidence checked at `e7a512b`:**

- BillTap's lifecycle looks up a repeated request ID (`billPaymentLifecycle.ts:110`) before it checks
  the bill fingerprint (`:146`).
- It answers `terminal` both when nothing is owed (`:130`) and when no payment target resolves
  (`:137`). The design maps the second case to `refused: target_changed`, never `already_paid`
  (H-05), which is correct.

**Fake host, a handoff rather than a finding.** C9 says the fake checks `expectedFingerprint` "as
BillTap does". It should also state BillTap's order: look up the `operationId` first, then check the
fingerprint. S6's test "a host throw after its own write … the retry records it once" then gets
`already_applied` rather than `bill_changed`. The `describeBillTapEmailHost` case "a repeat after a bill
edit" proves it.

## Final plan assistance

**Must:**

1. F1: choose (a) or (b), record it as a decision, and add the S6 `reminderPlans` assertions. Before S2.
2. F2: the multi-amount statement representation in C2 and C6, plus `minimumDueCents`. Before S2.
3. F4: nullability of `CycleState`'s decision references. Before S2.
4. F3: define the C7 public types and sweep the cited contracts. Before S6.

**Should:** add the sentence on operation-ID-first ordering to C9's fake host.

## Proof and coverage

The coverage these findings need is listed under each one. Everything else in the slice tests already
ties to catalog IDs or exercises:

- the outcome-table enumerator has an independent oracle built from 03;
- replay after every exercise step;
- identity and expectation cases in the store suite;
- the three `[EX-*]` tests on both stores.

## Open decisions and residual risk

**Premise check: how Undo and "remove" are represented.**

- The `Change` vocabulary and the attempt lifecycle offer `cancelled` as the only terminal state for an
  undone email payment (`DESIGN.md:224`, `:391-394`, terminal rules at `:597`).
- If that is intended, state it. Also exclude undone payments from step 5 of the combined view, which
  adds back payments that failed after the statement (`07:378`). Otherwise an Undo after a past-due
  statement adds the payment back.
- If it is not intended, add a lifecycle value such as `rejected`. That value would be excluded from
  `emailPayments`, from counting and from the add-back.
- Either way, the kept ledger must record the undo itself, because Disconnect erases the decision that
  rejected the payment.

**Scope fidelity: checked, and the design serves the ask.**

- It builds every D-001 foundation component.
- It leaves the scenario catalog to FEAT-002, as D-001 does.
- It keeps BillTap read-only and the D-003 paths unread.
- It proves exercises 20, 21 and 22 at the module layer and again on SQLite.
