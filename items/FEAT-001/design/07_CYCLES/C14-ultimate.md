# C14 — plan-review-ultimate on FEAT-001 DESIGN.md (revision 15)

Reviewer: plan-review-ultimate 0.2.4, fresh delegated lane (no nested reviewer).
Target: `items/FEAT-001/design/DESIGN.md`, revision 15.
Grounded in: the v2.13 specs (00, 01, 03, 04, 05, 06, 07), `decisions/IN-FORCE.md` (D-001..D-004), `context/SCOPE.md`, `context/HOST-REFERENCE.md`, and BillTap at `e7a512b` (read-only; no path under `src/services/email-payments/` or the two excluded test folders was opened).

## Verdict

**Good with targeted amendments.** The architecture, the store and identity model, the host-port re-derivation and the slice plan hold up against the specs and against BillTap's code. Two amendments are needed before the affected slices are built:

1. **High.** DD-42's "decided as Ask only" cap, as written, turns verified failure evidence on an `uncertain` occurrence into a question. That leaves the bill showing paid with its reminder off, which is the outcome principle 7 rules out.
2. **Medium.** The store's construction and finalizer registration are given three incompatible ways. The `EmailStore` port gives `createEmailPayments` no means to install the finalizer that every card stamp and plan revision depends on.

Overall verdict-class: `minor-local`.

## Vision and Architecture Read

FEAT-001 is the foundation stage under D-001. It designs every contract of the module. It builds the record model, the pure engine, the two-store commit, the application layer the exercises need and the test kit, and it proves the module portions of exercises 20, 21 and 22. Detection, mail, verification, the directory, the scheduler and data controls are FEAT-002's, built against C6 and C8. BillTap stays read-only, and absent host capabilities become H-01..H-17. Scope fidelity holds: the application layer and the SQLite store are what the three exercises and "the email-store commit" need, and the catalog file, the acceptance claim and the data controls are correctly deferred (D-001, DD-10).

These sound choices should be kept:

- **One queued store with identity-first commits.** Salted decision IDs carry a supersede position (DD-12, DD-40), commits go through `guardedCommit` under BillTap's locks, and no host call happens inside `transact` (C3, C5). Checked against `billService.ts:484-514`: that lock-set retry re-runs the callback, and H-04 already turns that into `already_applied`.
- **The DD-39 adapter procedure.** Checked against BillTap's lifecycle:
  - `beginBillPaymentInTransaction` replays by request ID and throws `payment_request_conflict` on a different semantic digest (`billPaymentLifecycle.ts:110-115`), so "look up first, never rebuild" is required, and the design has it.
  - `terminal` is answered before the staleness checks (`:130`, `:139-146`), as step 2 orders it.
  - Active attempts are `provisional | needs_reconciliation` (`billPaymentAttemptRepository.ts:100-118`), which matches `blockedBy`.
  - The same-transaction begin and finalize with roll-back has its precedent at `billPaymentReversal.ts:742-781`.
- **DD-38's settlement law.** A dated payment settles unless classed partial (`billPaymentTarget.ts:211-271`), and the row intent is overwritten by each payment (`paymentOrchestrationService.ts:683-711`), so per-payment intent has to come from attempts, as H-01 says.
- **The C4a transition table, DD-45's settle table, and DD-47's event keys stored on `Claim`.** A re-decided event keeps its subject chain.

## Material Findings

### High — An `uncertain` occurrence caps verified failures, returns, cancellations and past-due statements at Ask, so a bill keeps showing paid against verified evidence that it isn't

- **Severity / class / area:** blocking (High) · `minor-local` · DD-42, C5 "Host throws" paragraph, S3 outcome-table enumerator, S6.
- **Evidence (verified):**
  - The rule appears in three places. DESIGN.md:162 (DD-42: "an occurrence BillTap has a question about is decided as Ask only"). DESIGN.md:616-619 ("has its decisions capped at Ask: no Auto, no hold"). DESIGN.md:595-596 (`uncertain` comes from an open BillTap question naming the occurrence or its schedule).
  - The only test covers a receipt: DESIGN.md:1029 ("an `uncertain` occurrence's Auto-eligible receipt asks").
  - The residual-risk row calls the cap safe: DESIGN.md:1173 ("the cap is safe; a high rate costs taps, not money").
  - The S3 enumerator's dimensions do not include `uncertain`: DESIGN.md:935-941.
  - In 03, Ask is defined only for received claims and verified matching credits (03 line 64). Alert and Reopen are the outcomes that bring the reminder back (03 lines 66-67, 237). Principle 7 says "A false 'paid' can cost a late fee".
  - BillTap raises questions per occurrence (`conflicting_reconciliation`, `reconciliation_source_changed`, `debt_arrears_reconciliation_required` for each past occurrence of a debt-linked bill with no debt evidence; `openObligations.ts:219-244`). It also raises them per schedule with `occurrenceId: null` (`BILL_SCHEDULE_CHANGED_REQUIRES_RECONCILIATION`, `BILL_AMOUNT_HISTORY_REQUIRES_RECONCILIATION`, among others; `openObligations.ts:268-295`). A schedule question marks every occurrence of the bill as `uncertain`, and such a question can stay open for a long time.
- **What remains sound:** Capping the outcomes that remove protection (Auto, a hold, Autopay assumed) on an occurrence whose BillTap facts are in question is right, and so is the `billtap_question` reason.
- **Impact (causal chain):**
  1. A card bill's previous cycle was closed by a verified receipt. BillTap holds a debt-arrears or schedule question for it, so H-01 reports it `uncertain`.
  2. A verified return for that payment arrives. Rule 6 would Reopen: mark the payment failed, reopen the cycle, bring the reminder back and raise `payment_reopened` at high priority.
  3. Under "Ask only", the decision becomes a question instead. The payment stays accepted, the cycle stays closed with its passive receipt, no reminder returns, and no high-priority event is raised. 03 defines no Ask card for a failure claim, so the developer has to invent one.
  4. Read literally, "decisions capped at Ask" also caps the user's own `act` answers (Record, "It didn't go through"), which would leave the user unable to settle the question at all.
  5. Because `uncertain` is not an enumerated dimension, the S3 oracle cannot catch any of this. The residual-risk row declares it safe.
- **Helpful amendment (proposed):** Restate DD-42's cap by direction, in one place (C5), and point DD-42's register line to it:
  - **(a) Outcomes that remove protection or rest on BillTap's uncertain facts are capped.**
    - Auto becomes Ask, and Pending becomes Notice.
    - Autopay assumed falls back to the backup Ask.
    - A Statement only opens its window: no expected amount and no $0.00 closure.
    - An old-cycle settle-per-statement asks.
    - Correct, whose "other payments still cover the cycle" test reads BillTap's uncertain payments, is decided as Reopen, with its card asking.
  - **(b) Outcomes that restore protection are unchanged:** Alert, Reopen, Review, Reconcile and Ignore.
  - **(c) User answers through `act` are not capped.** They still pass the fingerprint guard.
  - **(d) Residual risk.** Replace the row at :1173 with "the cap only ever adds a question or a reminder".
  - If the owner prefers Reconcile to Reopen for Correct under uncertainty, that is the one choice to record. Either way, it must not leave the cycle closed.
- **Developer handoff:**
  - S3: add `uncertain` to the enumerator's dimensions. The oracle row: under `uncertain`, no first-match outcome ends a hold, closes a cycle or keeps a cycle closed against a verified failed, returned, cancellation or past-due claim.
  - S6: add `[fake-host]` tests for three cases on an `uncertain` occurrence:
    - a verified return on an email-closed cycle reopens it with its reminder;
    - a verified past-due statement reopens it for its amount;
    - `act(record)` records.

### Medium — Store construction and finalizer registration are specified three ways, and the port lets the app install none of them

- **Severity / class / area:** contract-tightening (Medium) · `minor-local` · C3 and C3a "Finalizer", Conventions (`Random`), C7 `createEmailPayments`, C9 testbed, H-08.
- **Evidence (verified in the design):**
  - DESIGN.md:81-83 builds stores as `new MemoryEmailStore({ random })` and `new SqliteEmailStore(driver, { random })`, with no finalizer and no installation ID.
  - DESIGN.md:356-358 builds them as `createStore({ driver?, installationId, finalize })`, where "the app registers it".
  - DESIGN.md:295-303: the `EmailStore` port offers only `read`, `transact` and `close`, with no way to register a finalizer.
  - DESIGN.md:678-680: `createEmailPayments` receives an already-built `store: EmailStore` plus `secrets`, whose `installationId()` is async (DESIGN.md:208-211).
  - H-08 (DESIGN.md:1143) says BillTap supplies only a `SqlDriver`.
  - The testbed takes "a given store" or `{ store: 'sqlite' }` (DESIGN.md:838, 1075-1076).
  - The S2 suite cases (DESIGN.md:916-923) never exercise the finalizer, though S7 relies on the same suite.
- **What remains sound:** One finalizer, run inside every transaction after the C3a raises, is the right owner for plan revisions and card stamps (DD-23, DD-29). It keeps `planRevision` and the stamps atomic with the commit, and that is what exercise 22 and `act` step 3 depend on.
- **Impact:**
  - Whichever constructor BillTap (Phase 2), FEAT-002's writers or the testbed uses decides whether a store has a finalizer.
  - A store built by either `new …EmailStore` form has none, and the port gives `createEmailPayments` no way to add one. On such a store:
    - question and picker cards are written unstamped, so `act` step 3 compares nothing, and an outdated tap can apply instead of answering `stale` (07 "One token per card", SEQ-08, exercise 7);
    - `planRevision` never rises, so the drop-older protocol cannot order plans (exercise 22).
  - The installation ID is also given by two sources at creation: the factory parameter and `SecretStore.installationId()`. `StoreMeta.installationId` is a third copy, and nothing says which one wins at reopen.
- **Helpful amendment (proposed):** State one construction path in C3 and reference it from the Conventions, C7, C9 and H-08. For example:
  - The module exports `openMemoryEmailStore({ random, secrets })` and `openSqliteEmailStore(driver, { random, secrets })`.
  - Both install the module's own finalizer internally. The finalizer is module code and never a host or caller parameter.
  - Both take the installation ID from `SecretStore` when `StoreMeta` is first created, and from `StoreMeta` afterwards.
  - `createEmailPayments` accepts only a store returned by them; a branded handle makes this a type error otherwise.

  Any equivalent single path is fine, as long as no caller can build a store without the finalizer.
- **Developer handoff:** In S2, add `describeEmailStore` cases, which S7 then inherits on `better-sqlite3` and on the interleaving driver:
  - the finalizer runs once per committed `transact`, after the C3a raises, and sees post-raise revisions;
  - its writes commit with `fn`'s writes;
  - a throw inside it commits nothing;
  - `read` never runs it;
  - an `already_applied` or identity-refused `transact` does not run it.

## Dependency Readiness

- **BillTap payment lifecycle (H-05 / DD-39 base): right owner, ready as the design uses it.** Two adapter details, for S5's fake fidelity and the Phase 2 adapter:
  - `finalizeBillPaymentInTransaction` **returns** `needs_reconciliation`, with `failureReason`, for the `reconciliationErrors` set rather than throwing (`billPaymentLifecycle.ts:641-656, 864-885`). The adapter must read that reason, then throw to roll back, as `billPaymentReversal.ts:778-779` does. The fake's "per-call behaviors" should model both paths: a thrown code and a returned `needs_reconciliation` with a reason.
  - `begin` throws `payment_date_in_future` when `postedOn` is after today in the request's `timeZone` (`billPaymentLifecycle.ts:117-121`; also `paymentOrchestrationService.ts:671-678`). Under step 4 that becomes `refused: other`. The module should therefore compute `paidOn`'s default and the request's `timeZone` from the same zone (the account's home zone, per 03 "Home time zone"); otherwise a traveling user's "Yes, I paid" is refused every time.
- **BillTap occurrence locks (H-04):** checked as above. No change needed.

## Final Plan Assistance

**Must**

1. Make DD-42's cap direction-aware as described in finding 1. Add `uncertain` to the S3 enumerator, add the three S6 tests, and correct the residual-risk row.
2. Give the store one construction path that always installs the module's finalizer and has one source for the installation ID. Add the finalizer cases to `describeEmailStore` (finding 2).

**Should**

3. In C5 or DD-21, state that `paidOn`'s default and `recordUserPayment.timeZone` use the same zone (the home zone), so BillTap's future-date check cannot refuse a same-day payment (Dependency Readiness).
4. In C9, make the fake host model a finalize that returns `needs_reconciliation` with a reason, beside thrown codes, so the DD-39 mapping is exercised as BillTap behaves.

## Proof and Coverage

- **S3:** add `uncertain` as an enumerated dimension, with the direction oracle above. The ship criterion already requires zero oracle violations without a recorded decision.
- **S6 (`[fake-host]`):** add three tests on an `uncertain` occurrence: a verified return on a closed cycle reopens with its reminder; a verified past-due statement reopens it for its amount; a user `act(record)` applies.
- **S2 and S7 (`[memory-store]`, `[sqlite]`):** add the finalizer atomicity and ordering cases to the shared suite.

## Open Decisions and Residual Risk

- **Correct on an `uncertain` occurrence (finding 1):** Reopen (recommended: the reminder returns and the card asks) or Reconcile (nothing changes until answered). Either way, the cycle must not stay closed. This is a design decision under the owner's mandate, not a blocking owner question.
- **Plan digest versus its trigger (observation; premise check requested).** DD-29 puts "open question cards" in the plan digest, but the finalizer recomputes only where a `cycleRevision` rose. C3a raises no `cycleRevision` for a card that only asks, so a question opening or closing changes the digest without raising `planRevision` until the next money change. If `ReminderPlan` does not depend on cards, drop them from the digest. If it does, recompute on card writes too: `planRevision` is a separate counter, so raising it stales no card. Attention notifications carry no revision of their own, so their ordering rests on H-13.
- **For FEAT-002 (additive, no FEAT-001 change).** C1's digests are one-shot (`sha256Hex(data)`), while C8's verifier takes a streamed body under a 32 MB peak. The DKIM body hash will need an incremental SHA-256 added to `src/core/`.

Findings: High 1 · Medium 1. Overall verdict-class: minor-local.
