# S3 close drafts (prepared during the code review; finalize after the gate passes)

## Ruling D-009 (for decisions/DECISIONS.md, written in the final merge; D-008 is the owner's review-ceiling ruling)

## D-009: FEAT-001-S3's engine choices, its oracle exceptions and its additions to C2 and C4
- Decider: coordinator, under the owner's mandate
- Authority: `AUTHORITY.md` (resolve gaps by design and record justified decisions; deviations allowed for the better, not shortcuts)
- Advice: the scenario reviews (`items/FEAT-001-S3/scenarios/REVIEW-A.md`, `REVIEW-B.md`, with Dispute 1); the independent 03 oracle (`src/engine/__tests__/oracle.ts`); the blind `review-with-risk` cycles (`items/FEAT-001-S3/build/S3-REVIEW.md`)
- Disposition: adopt
- Reach: module
- Item: FEAT-001-S3
- Supersedes: none

Slice S3 settled what C4 and C4a leave open (`items/FEAT-001-S3/build/S3-DESIGN-NOTES.md`, sections 0 to 10 and
amendments A1 to A31) and built the pure engine to them. What later slices rely on, and their obligations, is in
`context/CONTRACTS.md`. In short:

- **The outcome table reads role-typed facts.** `OUTCOME_RULES` (43 rules in 03's order) reads only `OutcomeFacts`,
  a union by role whose every dimension has a listed domain; the enumerator runs every combination (about 3.8
  million) against an oracle of 03's "All of these must hold" table written from 03's text by a hand that had not
  read the rules. Identifier meaning acts through the owner count; trash, set aside and copy are one dimension.
- **Recorded exceptions to the 03 oracle** (each a predicate in the enumerator with its 03 source): E1 a receipt
  tied to a known payment is applied to it as evidence (Auto), and confirming a scheduled or assumed payment or the
  user's entry needs the Auto row's evidence conditions; E2 a receipt kept as evidence changes nothing; E3 no owner
  is Ignore; E4 an undatable return against a statement reconciles, and so does a past due whose statement date can't
  be read, on a closed cycle or an open one holding a payment; E5 a cancellation of an accepted payment is its
  failure; E7 a credit asks only when verified by its one owner; E8 a repeated scheduled notice is kept as evidence;
  E9 disagreeing parts or BillTap's uncertainty keep an email from Auto and a hold; E10 a failure tied to a
  scheduled or assumed payment follows coverage; E11 a correction several bills could own reconciles; E12 a returned
  claim alerts on an open cycle; E13 an email no bound binding reads is Ignore; E14 an earlier sender only corrects;
  E15 rule 6's "otherwise" is Ignore, not contradicted; E16 a verified correction in spam from a binding on
  probation is Review; E17 a duplicated header is Ignore whatever the claim; E18 the backup Ask at settlement's
  end; E19 a receipt dated after its payment's failure asks; E20 a hold rests only on the owner's label or an
  eligible fresh template; E21 a correction of a payment already ended is kept as evidence; E22 a failure or
  cancellation of a payment the same email schedules is kept as evidence. Overlaps O1 to O6 are
  03's own rows holding together, each resolved by 03's order.
- **Additions to C2:** `CycleState.statementDate` (the verified statement's date that opens the window; only a
  statement or sent date, never a due date) and
  `CycleState.closedAsOf` (the date of the statement that settled a cycle per statement, so a later-dated return
  adds back), and `PaymentAttempt.noticeSentAt` (when the notice that scheduled a payment was sent; A22).
  `Decision.inputs` stays plain JSON in the record codec; the engine's `decodeDecisionInputs` checks a stored value
  before replay.
- **Additions to C4:** the `Change` kinds `attach_evidence`, `apply_statement`, `set_displaced`,
  `move_cycle_state`, `clear_closure` and `reschedule_attempt` (a changed schedule is the same attempt, A23), `linkedPaymentId` on `set_attempt_status` (DD-30), `asOf` on
  `set_closure` (a statement or sent date only), `statementDate` optional on `apply_statement`, `CardSpec.payments`
  (the user's entry a card concerns) and `DecisionContext.unitOwner` (the unit's owner as the event gave it, so
  replay rebuilds that unit), the optional `EngineState.reportedFailures` (failures read earlier that tied to no
  payment), the optional `DecideInput.observation.sentAt` and `create_attempt.noticeSentAt`; `put_card` is the
  proposal's `cards` list; `displace` returns `{ proposals, moves }` and takes `now`; the facts carry a `mismatch`
  trust value (a signature mismatch is never silent on a receipt, MN-45), and the past-due facts `dateKnown` and
  `paymentsHeld`.
- **Readings that settle 03 and 07 where they are open,** among them: a statement belongs to the first occurrence
  due on or after its date; one rule dates a statement's balance (`statementDateOf`: its statement or sent date,
  never a due date), so a claim dated only by its due date opens no window, asserts no balance and settles no
  earlier cycle, and asks where the date would decide; a receipt not tied to a known payment is assigned to the
  oldest open cycle whose window has opened, else to a cycle holding a payment whose window still holds its date
  (D+5), else early, and asks when that cycle already holds a payment (a within-5-days attach to the user's entry
  holds on any cycle); a new receipt placed on a cycle that is not open asks; a receipt on a deferred occurrence or
  one marked to cancel asks; a failure or cancellation also matches a scheduled payment of equal amount within 35
  days either side; a notice naming a scheduled payment with another usable amount or scheduled date replaces it; a
  credit is tested against the user's entries too; a failed overlay speaks for an entry whatever its position; one
  set of known payments for every relation test (A21): email attempts, the user's entries (a correction ties to an
  entry and marks it failed), the payments and failures the same email reports, and failures read earlier; an
  accepted payment, email or the user's, is tied to a failure within its watch period; a cancellation that fits a
  scheduled payment is that payment; a notice never restores a failed or cancelled payment; a return dated by when
  it was sent is read against the date the cycle's balance is as of; an ended payment is matched as it was before it
  ended, so a repeat notice of one failure is kept as evidence; a number that names no email payment rules out none
  of the user's entries; a notice sent before the one a schedule rests on never changes it (A22); a notice that
  changes a schedule reschedules the same payment, and an identifier naming a live and an ended payment names the
  live one; a return ties only to a payment whose date has come; reported failures and same-email receipts tie by
  the watch-period rule; the user's entry is matched as it stands after the user's correction (A23), read from
  whichever overlay carries it, failed or not, by the combined view and the relation tests alike; a statement-borne
  claim about a balance (a past due; a statement's expected amount, minimum due or "nothing due"; a $0.00 past due's
  settling of an earlier cycle) older than what that cycle's balance already rests on (its own statement, its balance
  assertion or its settlement) changes nothing about it, in either reading order (A24, A25, A27), and a newer statement's amount owed lifts an older one's "nothing
  due" (A28); one test for every receipt counted on a cycle, new, placing or confirming a scheduled or assumed
  payment: a cycle holding another payment the receipt does not attach to asks, and a confirmed payment below or above
  a fixed or statement-backed amount asks while on a variable bill its Auto settles at the paid amount (A28); a card
  tracked by its statement balance never takes the minimum as its expected amount (A28); a past due concerns the
  latest occurrence due before its date, so a final or one-time cycle owns one, alone or carried by a statement no
  occurrence follows (A28, A29); a variable bill settles at a confirmed amount only with the range setting on and the
  amount in range (A29); an ended or withdrawn payment is one row in all, on the cycle that last held it (A29, A30); a receipt within 5 days of a payment counted on
  one cycle whose date falls in a later open cycle's window asks (A29), as does one tied to several of the user's
  entries, standing or ended (A30, A31), and the user's entries are read in one stable order everywhere, so the
  host's order decides nothing and a credit that could refund several names them all (A31); a failed entry is no accepted payment (A29); a statement's closure, nothing due or settled per
  statement, is a $0.00 balance as of its date, so a payment returned or cancelled after it reopens the cycle, and a cancellation
  of an accepted payment is read against that date as a return is (A30, A31); a
  receipt places a scheduled payment counted on no cycle as it confirms it, with a new receipt's checks, and leaves
  a displaced one to its picker; a statement whose date can't be read never overrides a dated one (A25, A26); a
  linked email payment's failure fails the user's entry in the combined view; one rule decides whether any claim is
  about a payment already known (an identifier, or the same-payment test against email payments and the user's
  entries), and a failure or cancellation names a same-email scheduled payment only by identifier or the same
  amount on the same date; "still current" reads every claim the email gives for the bill; `end_hold` only where a hold is held;
  every Auto raises `payment_confirmed`; a Notice is result `asked`.
- **Process, recorded:** the scenarios were written by two writers in parallel (two groups), each blind-reviewed and
  compared; the outcome oracle and the scenario tests were written by delegated Opus workers (figures from the
  settled scenarios only, no implementation edits); one scenario was disputed back to the scenarios step and
  re-settled there (Dispute 1). The implementation and every disposition are the build sessions': the first built
  the slice and folded review cycles 1 to 5; a successor session, after a planned handoff mid-slice, folded cycles 6
  to 12; a second successor, after another planned handoff, ran cycle 13 onward. The recurring defect class (how claims relate to known payments and dates) was re-grounded, not
  re-patched, four times (A16, A18, A20 (1), A21, the last a full pass over the relation rules), and A22 completed
  the pass's known-payment set and A23 the record model under it (one transfer, one attempt). The class of
  statement evidence read out of date order (A24 to A26) was re-grounded as one rule for what a cycle's balance rests
  on (A27, with its converse in A28), and the class of a receipt path missing a new receipt's checks (A16, A26) as one
  test for every receipt counted on a cycle (A28); A30 gave the balance rule its last reader, a "nothing due"
  closure.

## CONTRACTS.md section (for context/CONTRACTS.md, written at the close)

## C4 the decision engine (`src/engine/`, FEAT-001-S3)

Pure: every function reads only its arguments (no clock, store or host). Import from `src/engine/index.ts`.
Design notes: `items/FEAT-001-S3/build/S3-DESIGN-NOTES.md` (sections 0 to 10, amendments A1 to A31); ruling D-009.

- **`decide(input: DecideInput): DecisionProposal[]`.** `DecideInput` is the observation (`id`, `location`,
  `verdict`, `setAsideReason`), its events (per `eventIndex`, each interpretation's binding revision and claims as
  `ClaimView`), `copyOf` (identity keys matched a processed email; the caller computes it), the engine state (binding
  revision views, the host watch read, cycles, attempts, allocations, overlays, pending payments of the candidate
  bills), `freshness: { sequence, fresh } | null`, the directory's calendar closures, the home zone and both instants.
  One proposal per decision in 03's order (statement, past-due, failed or returned, cancellation, received,
  scheduled, credit), each against the state the earlier ones leave. A single owner's claims are keyed
  `eventIndex:kind`; an event with no single owner (several bills, several open cycles of one bill, or none) is one
  decision keyed `eventIndex:owner`.
- **`DecisionProposal`**: `subject`, `billId`, `occurrence`, `outcome`, `ruleId`, `result` (auto, statement, reopen,
  correct, alert → `applied`; pending → `held`; ask, reconcile, notice → `asked`; review → `reviewed`; ignore →
  `ignored`), `reasons` (the rule's own code), `owner` (`OwnerResolution`), `candidates`, `acceptedSigner`,
  `ownerLocator`, `templateDigest`, `changes`, `effects` (monitoring events with 03's kind and priority), `cards`
  (`CardSpec`) and `inputs` (`DecisionInputs`).
- **`Change`** kinds: `create_attempt`, `reschedule_attempt` (a scheduled payment's new amount and date, from a
  later notice; its allocation and hold follow as separate changes), `attach_evidence` (with `upgrade` for a confirmed scheduled or assumed
  payment), `set_attempt_status` (failed or cancelled, `endedOn`, `linkedPaymentId` for a DD-30 pair), `allocate`,
  `reverse_allocation`, `suspend_allocation`, `reallocate`, `set_settled_amount`, `apply_statement` (statement date,
  expected, minimum due; an expected amount clears a settled amount), `set_balance_assertion`, `set_closure` (with
  `asOf` for `settled_per_statement`, stored as `CycleState.closedAsOf`), `clear_closure` (a Reopen of a
  statement-settled cycle also sets a $0.00 balance assertion as of `closedAsOf`), `set_hold` (scheduled date only), `end_hold` (only for a cycle holding a hold), `set_displaced`,
  `move_cycle_state`, `put_overlay`, `update_binding` (`statementSeen`). A new record is `{ local: n }` in its
  proposal and `{ proposal: i, local: n }` from a later one; in the engine's own state it has the provisional ID
  `@<proposal>:<local>`. `applyChanges(state, changes, proposalIndex)` applies a list to an engine state.
- **`OUTCOME_RULES`, `firstMatch`, `OutcomeFacts`, `COMMON_DOMAINS`, `ROLE_DOMAINS`, `SETTLEMENT_END_DOMAINS`,
  `checkFacts`**: the table and its vocabulary. The settlement-end rows (`RA.assumed`, `RA.backup_ask`) are built
  and enumerated; S4 drives them.
- **Cards** (`CardSpec`): kind, bills, occurrences, actions, amount and date, `verified`, priority, wording, the
  email payments (`attempts`) and the user's entries (`payments`) it concerns, and a picker's `options`.
- **`resolveOwner(input: OwnerInput)`**, `assignReceipt` (the cycle a receipt not tied to a known payment is about), **`acceptSigner(verdict, revision)`** (verified and a verified signer in the
  revision's signing domains, case-insensitive), `matchAmount`, `holdMoney`, `usualRange` (inclusive; ±15% in whole
  cents), `samePaymentAsAttempt`, `windowOpens`, `watchEnds` (pure civil-date math).
- **`combineCycle(host, view: EmailDerived<EmailCycleView>): EmailDerived<CombinedCycle>`**, `combineFacts(host,
  facts)`, `cycleFacts(key, state)`, `emailHeldByBilltap`: one computation of 07's combined view with DD-38 and
  DD-45; `cycleFacts` is the record-to-view mapping S6's `cycleViews` must extend (adding cards and links), never
  re-implement. An attempt whose source is `scheduled` is never an `emailPayments` row; an allocation's amount is
  the row's amount; a BillTap payment fails with its linked email pair.
- **`displace(input): { proposals, moves }`** (DD-09) and **`replay(verdict, inputs)`**, **`decodeDecisionInputs`**:
  a stored decision decides again from its claims, verdict and inputs alone.
- **`DecisionInputs.context`** records what the decision read: the event's interpretations, the email's other events
  as the candidate bills' bindings read them (`otherEvents`), every binding of those bills, and their records; replay
  needs nothing else.
- **Obligations on later slices:**
  - **S4:** fill `set_hold`'s instants (and so make holds visible to `end_hold`), decide autopay versus one-time,
    compute `freshness.fresh` under C4a's no-anchor rule, drive the settlement-end rows, add shadow results and the
    `key_unavailable` wait, and own every deadline.
  - **S6:** supply `copyOf`, earlier revisions' views, and every candidate bill's records; map each `Change` to
    record writes (a `CycleState` written before anything that names it; provisional IDs, including any
    `allocationId` of the form `@<proposal>:<local>`, renamed `${decisionId}:${local}`); store `inputs` as given;
    build Notice display from Notice decisions (they carry no card); present an Alert as an attention item (07
    "Reminders"; C7's `CardKind` has no Alert kind); add DD-42's note; commit DD-27 links with the engine's
    same-payment pairing (`emailHeldByBilltap`); supply `EngineState.reportedFailures`: the claims of verified
    failed, returned and cancellation decisions on the candidate bills that tied to no payment, while within 35 days
    of their effective date, so a receipt or notice read after its payment's failure is decided as 03 says whatever
    the arrival order (A21); supply `DecideInput.observation.sentAt` (the observation's sent time) on every decision,
    and keep `PaymentAttempt.noticeSentAt` as the engine writes it, so notices are ordered by when they were sent (A22);
    map `reschedule_attempt` to an update of that attempt (raising its revision), and `put_overlay` so that a
    confirmation or failure keeps the user's corrected amount and date on the entry (A23); any overlay S6 writes itself
    carries the entry's correction forward the same way (A24, A25); a `same_payment` answer on an
    `another_payment_email` card naming several payments (attempts or entries) asks which one (A30, A31).
  - **FEAT-002:** the verifier writes reason code `duplicated_header` for a duplicated header; binding history keeps
    revision views for corrections from an earlier sender; the evidence seam sends twin bindings as interpretations.
