# CHIPS: concerns found along the way (cycle 18 fix)

Each is a backlog ticket as drafted; the scope triage decides where it belongs. Source keys are the research reports
under `research/` (`p1-gN` = `REPORT-p1-gN.md`, `p1f-gN` = `REPORT-p1f-gN.md`). Paths are at f91b06b.

## X1. A newer statement does not replace a balance assertion
- Observed: a cycle holding a `balanceAssertion` (from a past-due claim) receives a verified statement dated after the
  assertion's statement date, with an amount due. `apply_statement` writes `expected` and keeps the assertion
  (`src/engine/state.ts:142-151`; `src/engine/decide.ts:867-893`); `combineFacts` takes the balance branch whenever an
  assertion exists (`src/engine/combine.ts:148-159`). Probe: $0 assertion as of 09-20, statement of 10-01 with $150 due
  → remaining 0, settled (p1f-g1 Mission 2 table, row 2).
- Expected: spec 03 "Balance as of the statement": "A newer statement replaces the assertion."
- Acceptance: the probe reads remaining $150 (less payments counted against `expected`), basis `expected`; a statement
  dated on or before the assertion's date leaves the assertion in force; a $0.00 statement still closes.

## X2. The lineage move overwrites a successor's own state, resets its redaction flag and carries holds unchanged
- Observed: `move_cycle_state` overwrites each successor field the source holds, with no recency test; sets the
  successor's `closedRedacted` from the source's `false` even when the successor's own closure is redacted; moves
  `holdEndsAt`/`backupReminderAt` computed for the old due date without ending them (`src/engine/state.ts:184-199`;
  `src/engine/displace.ts:62-70`; p1f-g1 Mission 1 1a probes).
- Expected: DD-09: the open email state "moves to the replacing key in one commit, decided again under the new cycle's
  facts" (re-deciding is S6's `reevaluate`, NOTES section 7 item 19); 04 redaction is set only by Delete email data.
- Acceptance: a successor holding a newer statement keeps it; a successor's redacted closure stays redacted; a moved
  hold is either ended or re-decided, per the design's answer.
- Seen again by the C18 repair's integrated review (`../build/C18-ADJ-5.md`, F4): `closedRedacted` or `openRedacted` alone does not move. No writer exists before FEAT-002's data controls. Not to be fixed alone.

## X3. A scheduled notice matching several payments takes the first; an unallocated first match shadows an allocated one
- Observed: `resolveScheduled` S0, S1, S2 and S3 take the first match by (`effectiveDate`, `id`) or (cycle, date, id),
  with no several case; when S2's first match has no allocation, the notice proceeds as new and creates a duplicate
  scheduled payment with a hold, although a later match is allocated (probe G3) (`src/engine/owner.ts:564-608`;
  p1f-g3 3a G2-G7).
- Expected: 03 "Possible match": "Ask when it could belong to more than one payment"; principle 5.
- Acceptance: G3 creates no third payment; several matches do not pick one by position.

## X4. The several-bills path drops each bill's own several-payment identities and the past-due shift
- Observed: when one bill's own result is `link: 'several'` inside a several-bills list, `several()` keeps only that
  bill's first occurrence and drops attempt and entry identities (`src/engine/decide.ts:664-692`, `:672`; probe W2);
  the several path does not shift a past-due claim to the previous cycle as the single path does (probe W10b)
  (p1-g4 items 4, W2, W10b).
- Expected: 03 "Possible match"; DD-23 (a card names each occurrence its answer can act on); the single path's
  past-due rule (03 "Statements").
- Acceptance: W2's card names bill A's Nov occurrence, `att-A` and `p-1`; W10b's options name the cycle the single path
  would name.

## X5. "Last held" ranks by device-clock instants
- Observed: `reversedAt` is written from `now.device` (`src/engine/decide.ts:325, :841`; `src/engine/types.ts:87-89`);
  ranking an attempt's allocations by it can flip if the injected device clock steps back between two decisions
  (p1-g2 M09). `06-Contracts-and-ownership.md:59` lists the instants that use anchored time; reversal is not on it.
- Expected: principle 3; 06:57 "Every timestamp on a record comes from an injected clock, so replays and tests produce
  identical records."
- Acceptance: a reschedule followed by a failure ranks the failure's allocation last whatever the device clock did.

## X6. Provisional record ids reach stored decision fields
- Observed: engine ids are `@N:M` (`src/engine/state.ts:9-11`), to be renamed by S6 to `${decisionId}:${local}`; they
  appear in proposals' `owner` and in stored `inputs` (p1f-g6 Mission 5); id tie-breaks compare provisional and
  stored ids as strings, so a tie can resolve one way within a call and another way once ids are renamed.
- Expected: 04 "Three replay promises"; S6's rename.
- Acceptance: S6's rename covers every field that can hold a provisional id, including `owner` and `inputs`.

## X7. A claim may carry two amounts of one meaning
- Observed: a claim's `amounts` may hold two entries of one `meaning`; the schema does not bound them and consumers take
  the first array match (`src/engine/relate.ts:140-142, :156-158`; `src/engine/decide.ts:676, :907`) (p1f-g6 Mission 1).
- Expected: the frozen design (HANDOFF:195): "a payment claim carries exactly one paid, scheduled, failed or credit
  amount; a statement may carry several"; C6's seam answers `malformed_evidence` for malformed input.
- Acceptance: such a claim is refused where C6 places the refusal, or the engine refuses it.

## Dispositions from scope triage 1 (`SCOPE.md`, Triage 1)

- X1: ticket T-X1, then carried by this repair as C9 by ruling D-011 (sent to triage again with the ruling).
- X2, X3, X4, X6, X7: tickets T-X2, T-X3, T-X4, T-X6, T-X7, filed as the triage drafted them (`SCOPE.md`, "Tickets",
  verbatim there); listed under the design's Non-goals. The triage corrected two drafted acceptances above: X6's (the
  replay promise, not a rename of every field) and X7's (refuse, or read as no amount so the receipt asks).
- X5: with F6's device-clock part, `other-layer` (S6 injects record instants that never run backwards); no ticket.

## X8. An email payment and a user's entry that both fit a receipt or a credit resolve to the earlier test's match
- Observed: `resolveReceived` tests email payments (steps 1 to 3b) before the user's entries (step 4), and
  `resolveCredit` tests email payments (K1) before entries (K2); when both fit, the entry is never examined
  (`src/engine/owner.ts:444-457` ahead of `:480`; `:711-714` ahead of `:717`; p1-g3 p4b to p4d; p1f-g3 F6). Raised in
  the Direction of scope triage 1 ("Chip it or take it on purpose").
- Expected: 03 "Possible match": "Ask when it could belong to more than one payment"; DD-27: an email payment and the
  user's entry of one transfer are linked and count once.
- Why chipped, not taken: their usual relation is one transfer recorded twice, which DD-27's link governs (S6, unbuilt);
  asking there would ask about the common case. What a receipt or credit does when an unlinked email payment and an
  entry both fit belongs with the link design.
- Acceptance: S6's link design states the outcome for a receipt and for a credit that fit an unlinked email payment and
  an entry, and a test pins it in both supply orders.

## Dispositions from scope triage 2 (`SCOPE.md`, Triage 2)

- X1: `fix-now` with C9; C9 revised by ruling D-012 (the newer statement's amount stands as the cycle's balance as of
  its date; the "nothing due" lift beside it, triage 2's case B, is in D-012's words and in C9 (b)). The acceptance
  line drafted under X1 above ("basis `expected`", "less payments counted against `expected`") is withdrawn; C9's
  acceptance is cases A, D, E and the late return, worked from 03 and MN-62, with the same-date and no-amount
  statements named.

## X9. A plain second statement on a cycle with an earlier statement and a payment between them
- Observed: statement of $100, the user's $60 entry of Nov 1, then a statement of Nov 8 with "$40 due": the cycle reads
  settled, because the second statement's `expected` ($40) is reduced by the $60 entry it may already reflect
  (`src/engine/combine.ts:160-163`; scope triage 2, case C, observed through `decide`).
- Expected: 05 MN-62 ("A statement's balance is never reduced again by payments it already reflects") against 07:378
  read to the letter (expected less the counted payments). The engine cannot tell a net amount due from a restated one.
- Why chipped: it needs a product decision on how a second statement's amount on a cycle with no earlier balance
  figure relates to payments before it (D-012 covers only a cycle whose balance already rests on an earlier statement
  figure).
- Acceptance: the decision recorded; the case reads what it says by rule, pinned in both arrival orders.

## Found at settle 1 (impact rounds c1, c1f and c2); listed for the approach triage

## X10. An undone payment is ignored by every resolver but the receipt's
- Observed: a `withdrawn` attempt is dropped from `resolveScheduled`, `resolveCorrection` and `resolveCredit`
  (`src/engine/owner.ts:389, 564-572, 619, 707`): a scheduled notice naming the undone payment's number creates a new
  scheduled attempt with a hold (`R8.pending`, `create_attempt`, `allocate`, `set_hold`); a failure naming it is tied
  to nothing (`R6.open.alert`); a credit naming it is ignored (research IMPACT-c1-gC C-M07 disagreement 1, probes P3,
  P4, P5). Only the receipt's step 0 names it.
- Expected: 03 "Undo and demotion": Undo "records the decision as `rejected`", and a copy inherits the rejection; the
  frozen design's undone (`withdrawn`) payment counts for nothing (HANDOFF C2); principle 7.
- Why chipped: the cycle 18 findings concern the receipt's order (F3); the other resolvers' treatment of an undone
  payment is a separate decision per claim kind (what a notice, a failure and a credit about an undone payment mean).
- Acceptance: each of the three claim kinds naming an undone payment by its number has a stated outcome, pinned by a
  test; none records the undone payment again.

## X11. A displaced key that returns, or is moved back, keeps `displacedAt`
- Observed: `displacedAt` is read only by `displace` (`src/engine/displace.ts:58`) and never cleared. A key that
  returns to the host read counts its stored fields again (IMPACT-c1-gD D-M05 item 8; probe L); a key moved to a
  successor and back by a later lineage read, then absent again, is never displaced again, so its email state stays
  on an absent key (IMPACT-c1-gA A-M06 conflict 3). A stored `displaced_payment` picker is never recomputed, so a
  returned key is not among its choices (IMPACT-c1f-gD M4). When two host occurrences list one key in `replaces`, one
  successor is taken by host order (with C3, by due date then key).
- Expected: DD-09 (3) "counted nowhere"; DD-09 (6) "the picker lists the returned key among its choices"; DD-09 "no
  email state is lost when an identifier disappears".
- Why chipped: what a returned key's stored state means, and which component rebuilds a picker, belong to the
  displacement design with S6's `reevaluate`; no cycle 18 finding reaches them.
- Acceptance: a returned key, a key moved back and away again, and a key claimed by two successors each have a stated
  outcome pinned by a test; the picker offers a returned key.

## X12. A statement decision records the locator of the first-listed amount, not of the amount it used (taken into C3 at settle 2)
- Observed: `withSigner` (`src/engine/decide.ts:541-545`) takes `anyAmount` for a statement, so a statement with
  `[due 40000, statement_balance 50000]` writes `expected` 50000 and records `ownerLocator` of the `due` amount
  (IMPACT-c2-g1 5.3).
- Expected: principle 3: every decision stores the evidence it rests on.
- Why chipped: no cycle 18 finding; the readers of `Decision.ownerLocator` are outside the slice (FEAT-002's template
  learning).
- Acceptance: a statement decision's recorded locator and template digest are those of the amount it wrote.

## X13. One bill with several open cycles: only the event's first claim is decided; the exported `resolveOwner` disagrees with `decide`
- Observed: when several open cycles could own a single-owner event, `unitsOf` keeps only the first claim by kind
  rank (`src/engine/decide.ts:82`), so a `credit` or `scheduled` claim beside a `received` one gets no decision and no
  record (IMPACT-c1-gE E-M01.3 surprise; probes R2-R4). The exported `resolveOwner` (`src/engine/owner.ts:117-124`)
  names the oldest cycle as owner where `decide` resolves `candidates` (IMPACT-c1-gD cross-mission 1).
- Expected: principle 5 (when rules cannot decide, ask; never guess) and principle 3; C4 (HANDOFF:365-380) declares
  `resolveOwner`.
- Why chipped: no cycle 18 finding; what the other claims of such an event become after the user picks a cycle is
  S6's re-decision.
- Acceptance: every claim of such an event is decided or recorded as waiting on the pick; `resolveOwner` and `decide`
  agree, pinned by a test.

## X14. Under a balance assertion, "owed" reads the expected amount while "remaining" reads the assertion
- Observed: `combineFacts` returns `owedCents` from `expected` (or the host) in every branch and `remainingCents` from
  the assertion when one is stored (`src/engine/combine.ts:148-171`): after a return reopens a cycle a $0.00 statement
  closed, it reads owed 0 with $100 remaining; with a past due beside a statement, owed is the statement's amount and
  remaining the past due's (IMPACT-c2-g2 M05 probe; IMPACT-c2-g3 Q1, P5).
- Expected: 07 "The combined view" defines what the cycle owes; it says nothing of "owed" beside a statement balance.
- Why chipped: a product statement of what "owed" shows under a statement balance is needed; C9 makes the two agree
  in the case it covers (a newer statement writes both).
- Acceptance: the meaning of `owedCents` under a balance assertion is stated and pinned by a test in each case above.

## X15. Same-date and older-date guards differ between the statement and past-due writers
- Observed: a past due of the same date as a stored assertion replaces it (last read wins), where D-012 keeps the
  stored figure for a statement (IMPACT-c1-gF F-M04; IMPACT-c2-g2 M07 pair 6); a statement older than the cycle's
  balance but not older than its stored `statementDate` still moves `statementDate` earlier, which opens the window
  earlier (IMPACT-c2-g1 6.4; dropped at triage 3: a statement's date opens its window unless a newer statement of the
  same cycle did, the notes' intent, A27 (1)); a $0.00 statement turns a user's `skipped` closure into `nothing_due` (IMPACT-c2-g1 6.3),
  where A28 (1) says the user's closures stand. Two positive statements of one date on a cycle with no stored balance
  figure: the later read sets `expected` ($100 then $75 gives $75, the reverse $100; IMPACT-c3-g5 H2c, H2d). The same
  past due decided again raises a second high-priority effect (`R6.past_due.reopen`, then `R6.open.alert` with
  `payment_failed`; IMPACT-c3-g5 H1d).
- Expected: D-012's tie-break for one figure of one date; A28 (1); 03 "Arrival order never decides what happened to
  the money".
- Why chipped: the past-due writer and the window date are outside cycle 18's findings; D-012's tie-break is a
  proposed rule listed for the owner at S3's close, and aligning the past-due path with it waits on that answer.
- Acceptance: one tie rule for every writer of a cycle's balance figure; the window date follows the same staleness
  test as the balance; a `skipped` closure stands against a statement; each pinned in both reading orders.

## X16. An undated $0.00 statement read after a return closes the cycle; read before it, the return asks
- Observed: an undated $0.00 statement writes `expected` 0 and a `nothing_due` closure without `asOf`; a return read
  after it finds an undated statement closure and goes to Reconcile (`R6.date_unknown`), while a return read before
  it is followed by a closure that reads settled (`src/engine/decide.ts:408-411, 433-435, 901-905`).
- Expected: 03 "Statements": "When the dates can't be read, Ask"; 03:21 "Arrival order never decides what happened to
  the money".
- Why chipped: C10 covers the dated statement; for an undated one the engine cannot tell whether the $0.00 reflects
  the return, and the outcome (ask, or leave the cycle owing) is a design choice beyond the findings.
- Acceptance: an undated $0.00 statement and a return give the same outcome in both reading orders, pinned by a test.

## X17. A decision's rules version is never written; replay runs today's rules
- Observed: `Decision.rulesVersion` is required by the schema (`src/records/records.ts:147`) and written by nothing;
  `replay` decides with the current code; a decision recorded under an earlier commit replays to a different outcome
  with nothing noting it (IMPACT-c2-g4 M12, cross-version replay `7754b57` against HEAD). `DecisionInputs.version`
  stayed 1 while the stored context grew (IMPACT-c1-gG G-M02).
- Expected: 04 "Three replay promises": "A decision's stored claim, verdict and inputs reproduce it".
- Why chipped: what a rules version is, who writes it and what replay does across versions belong with S6's decision
  writes; no store or deployed decision exists yet.
- Acceptance: each decision records a rules version that changes when the rules do; replay of a decision recorded
  under another version is reported as such, pinned by a test.

## X18. A credit matches a payment whose confirmation number conflicts, and a failed or paired entry
- Observed: `resolveCredit`'s amount test has no conflicting-number test, so a credit carrying one confirmation number
  matches an accepted payment carrying another; its entries test excludes neither a failed entry nor one already
  paired with an email payment (`src/engine/owner.ts:706-735`; IMPACT-c3-g3 M16, M17). The receipt resolver excludes a
  conflicting number (`relate.ts:119-122`) and the correction resolver a paired entry (`owner.ts:657-664`).
- Expected: one rule for what ties a claim to a payment across claim kinds (03 "Possible match").
- Why chipped: no cycle 18 finding; a credit asks in every such case (`R4.credit.ask`), so no money changes on it.
- Acceptance: the credit's ties follow the receipt's and the correction's exclusions, pinned by a test for each.

## Found at settle 3 (impact round c4); listed for the approach triage

## X19. A statement's expected amount and kept minimum differ from the S3 notes
- Observed (IMPACT-c4-g2 M08, outcome table over three tracking settings, reproduced with `decide`):
  (a) with no card target (every card bill until H-06, HANDOFF:547), a statement carrying only a minimum due sets the
  expected amount to the minimum (`src/engine/decide.ts:280-286`, third branch);
  (b) under statement-balance tracking, a statement carrying only a minimum keeps no `minimumDue` (`decide.ts:888`
  encloses `:891`), so the `card_below_balance` card cannot occur on that cycle;
  (c) a minimum is kept only when the statement writes an expected amount and the minimum qualifies;
  (d) the generic-amount test counts an amount of an unsupported currency (`decide.ts:299`).
- Expected: NOTES "Expected amount" (:320-323): "otherwise the statement balance, else the amount due (basis
  `statement`). A minimum due is kept as `minimumDue` whenever present"; A28 (3): "a minimum alone never stands for
  it".
- Why chipped: no cycle 18 finding; found by impact research on C3, which changes only the order `statementAmount`
  reads amounts in.
- Acceptance: a statement carrying only a minimum sets no expected amount under either setting short of a minimum-due
  target, and keeps the minimum wherever NOTES says; each pinned by a test asserting the notes' figure.

## X20. Two readers of a user entry's failure date
- Observed: `entryEnded` reads the first ended email payment linked to the entry (`src/engine/owner.ts:337-338`);
  `combineFacts` reads the last (`src/engine/combine.ts:98-101`). With two ended email payments linked to one entry
  they disagree, and the balance add-back follows one while owner resolution follows the other (IMPACT-c4-g2 M05 B15,
  D3, reproduced). Whether built writers can link two email payments to one entry is unresolved: `heldByBilltap`
  pairs one at a time (`combine.ts:194-195`), an explicit `linkedPaymentId` is not limited.
- Expected: principle 3; one rule per fact, as C2 gives the last-held allocation.
- Why chipped: no cycle 18 finding; its population is not shown to exist.
- Acceptance: one function gives an entry's failure date and both readers use it, pinned by a test in both orders.

## Dispositions from approach triage 3 (`SCOPE.md`, Triage 3)

- C1 to C10: `fix-now`. C1, C2, C3, C6, C8, C9 and C10 are revised by the triage's rows and rulings D-013 and D-014
  (`CHANGE.md` round 5); C4, C5 and C7 are carried as drafted.
- X10, X11, X13, X14, X15, X16, X17, X18, X19, X20: tickets T-X10, T-X11, T-X13 to T-X20, filed as the triage drafted
  them (`SCOPE.md`, Triage 3, "Tickets", verbatim there); listed under the design's Non-goals. X15's window-date
  observation is dropped (A27 (1)). X12 was taken into C3 at settle 2.
- Where each ticket is read: the obligations of T-X10, T-X11, T-X13 (i), T-X14, T-X17 and T-X20 are S6's or the
  parser's; at S3's close they are recorded in `context/CONTRACTS.md` and S6's item, with C2's premise (each decision a
  store commits carries an instant later than every instant stored) and C7's (stamps for every listed occurrence; a
  card's attempts, payments and options kept or recoverable).
- With T-X16: a return dated only by its sent time, read before a dated $0.00 statement (triage 3, Direction); the two
  reading orders still differ under C10 because a failed payment keeps no record that its date was a sent date.

## Filed from the approach gate (`05_GATE.md`, note 5)

- With T-X11 (displaced keys): DD-09 (6) says a suspension also ends "by lineage", but `displace` skips a key already
  displaced (`src/engine/displace.ts:58`), so a suspended allocation never moves when a later host read names a
  successor for its key. Pre-existing; C1 leaves the no-lineage branch and displaced keys as they are. Acceptance,
  with T-X11's: a displaced key whose successor appears later moves its suspended allocations by lineage, or the rule
  records why not.

## Filed from research v1 (the red-team's raises); chipped by the designer, not triaged

## X21. A pending manual payment on a lineage-replaced key stays on that key (with T-X2)
- Observed: the lineage move re-keys allocations and cycle fields only; `PendingManualPayment.occurrence` stays on
  the replaced key, and `cycleFacts` reads pending payments by key (`src/engine/combine.ts:377-380`), so DD-34's
  exclusion is not read on the successor. Under an assumed host read listing the recorded payment on the successor,
  an email payment then pairs with it and the successor owes more (`research/REPORT-v1-g5.md` M12, scratch run 1).
  No engine `Change` writes a pending manual payment.
- Expected: DD-09 "the open email state of a replaced key moves to the replacing key in one commit"; DD-34.
- Why chipped: raise C1-7; outside the repair (S6 writes pending payments; what a host lists on a successor is H-03's,
  unstated, g5 M13); the safe direction (owes more).
- Expanded by closure check 1 (`research/CLOSURE-C1-7-1.md`, reproduced: remaining 5000 against 0 with the pending
  payment re-keyed): the lost exclusion also reaches `pairOf` (`decide.ts:305-312`; a later return of the email payment
  would write a failed overlay on the user's own entry, the harm DD-34 names) and `resolveCorrection`'s `pairedTo`
  (`owner.ts:656-661`; a failure that could belong to either is tied to the email payment alone). Owed-ward only.
- Closure check 2 (`research/CLOSURE-C1-7-2.md`): the text gap is whether DD-09's "open email state" includes a
  recorded pending payment (DD-09 (4) covers one only without lineage); a pending payment still `saving` on a replaced
  key is resumed against the host with the old key, and the host's answer under lineage is unstated (DD-21; H-03). For
  the owner at S3's close, with T-X2.
- Acceptance, with T-X2's: a pending manual payment on a replaced key is read on its successor by `cycleFacts`,
  `pairOf` and `resolveCorrection`, or the rule records why not.

## X22. Displacement suspends a scheduled payment's live allocation too (with T-X11)
- Observed: `displace` suspends every live allocation on the displaced key whatever its attempt's lifecycle
  (`src/engine/displace.ts:60-61, 79`); a suspended scheduled payment then shows neither as scheduled (suspended
  allocations are skipped, `combine.ts:300`) nor as needing placing (accepted payments only, `combine.ts:367-375`)
  (`research/REPORT-v1-g4.md` M10, probe P4).
- Expected: DD-09 (1): "live allocations of accepted payments are suspended".
- Why chipped: pre-existing; no cycle 18 finding; C1 leaves the no-lineage branch as it is.
- Also (premise check 3, unasked question 3): a receipt confirming such a payment, whose only allocation is
  suspended, is tied to it on the displaced key (the places test treats a suspended allocation as counted), and the
  confirmed payment is then listed as needing placing.
- Acceptance: a scheduled payment on a displaced key is either kept visible as scheduled or placed by the rule, with a
  test.

## X23. A split payment's picker states only the displaced part's amount (with T-X11)
- Observed: the picker's `amountCents` sums the attempt's live allocations on the displaced key only
  (`src/engine/displace.ts:84`); a $40 payment split $10/$30 gave a picker for $10 while its $30 allocation stayed live
  elsewhere (g4 M10, probe P4).
- Expected: DD-09 (2): "Which cycle is this $X payment for?".
- Why chipped: pre-existing; no cycle 18 finding.
- Acceptance: the picker states the amount the user is asked to place, with the rule for a split payment recorded.

## X24. An overlay write raises its bill's revision only
- Observed: the store's write effects raise only the bill for an `Overlay` (`src/store/effects.ts:119-123`); HANDOFF's
  C3a row says it raises "the occurrence of its user payment" (g4 M11). A card listing an entry's cycle is then not made
  stale by an edit of that entry's overlay.
- Expected: HANDOFF C3a; DD-23 (a card is stale when a cycle it shows moved).
- Why chipped: the store (S2, merged) and S6's stamps; outside the engine.
- Acceptance: an overlay write raises its payment's occurrence, or the rule records how a card learns of the edit.

## X25. One payment claim per email (spec 02:239) against two active scenarios
- Observed: spec 02:239 says "One email yields one payment claim" in Phase 1, while SEQ-35 and SEQ-40 (spec 05:376,
  381) are active and need a return or failure and a receipt from one email (`research/REPORT-v1-g1.md` M03).
- Expected: one reading of the specs.
- Why chipped: a text tension for the text owner; the engine decides both shapes either way.
- Acceptance: the text owner states which.

## X26. A failure with no date under a balance assertion (with T-X16)
- Observed: an overlay failure with no `failedOn`, or an ended email row with no `endedOn`, is neither counted nor
  added back in the balance branch (`research/REPORT-v1-g6.md` M14, probe P14); the texts are silent (g6 M15, gap 4);
  03:161 sends a return dated only by its sent time to Reconcile.
- Expected: 03 "Balance as of the statement"; principle 7.
- Why chipped: pre-existing; with T-X16's undated cases.
- Acceptance, with T-X16's: the rule for an undated failure under a balance, with a test.

Also re-observed by research v1, already ticketed: T-X13 (an event resolved to several open cycles keeps only its
highest-ranked claim; g1 M01, g3 FOLLOWUP 1); T-X15 (a same-date assertion and `settled_per_statement` closure: the
closure's $0.00 is dropped when a return reopens, g6 M16 sequence F); T-X10 (an undone email payment under a balance
assertion, g6 M15 gap 3).

## Filed from research p2 (the acceptance-case audit); chipped by the designer, not triaged

## X27. A statement read before a return can end the return's watch period, leaving an earlier cycle settled by a returned payment

Current effective disposition: **fix-now**, C10/Slice 4, Triage 4 reaffirmed by Triage 10. The original chip text below is historical; its former outside-scope placement no longer applies.

- Observed: C18-10b's input in the other reading order (`research/REPORT-p2-g5.md`, C18-10b "Extra order"): a template
  statement for Nov dated Oct 20, read before the return, stores Nov's `statementDate` Oct 20; that opens Nov's window
  on Oct 20 (`relate.ts:74-91`), so the Oct 10 payment's watch period ends Oct 24 (`relate.ts:106-116`) and its return
  dated Oct 25 resolves to Nov (R6.open.alert, no changes). Oct keeps the returned payment counted and reads settled.
  Read the other way, the return is tied to the payment and Oct owes it. Observed in both builds (email payment and
  user's entry).
- Expected: principle 7 (no false "paid"); 03 "Arrival order never decides what happened to the money"; principle 3.
- Why chipped: pre-existing and outside cycle 18's findings (the watch period's window rule, not a mechanism this fix
  changes); found by the audit. Severity: a false "paid" in one reading order, so it is listed first for the owner at
  S3's close and for the next review's fold.
- Acceptance: a return of a payment, read after a statement that opens the next cycle's window, is tied to that payment
  as it is when read first (both reading orders give the same owed figure), with a test.
- Also observed (closer C6, by reading): in that order the return is routed to `R6.failed.reconcile` or
  `R6.open.alert` (`rules.ts:113`, `:140`), so the user gets a card; the earlier cycle's figure is still the one the
  return should have changed.

## X28. A reported failure the receipt's number names ranks below the receipt's other ties (P1; repaired by C13, Slice 6)
- Observed (`src/engine/owner.ts:424-479`, read at closer C5's review): a reported failure tied to a receipt by
  confirmation number is read at step 3b, after a live attempt tied by amount (step 2) and an undone one (step 0), and
  never beside an ended attempt the number names (step 1 returns first). So a receipt whose number names a stored
  return can still resolve as more evidence of a live payment carrying no number, and a stored return's date is not
  read when the number also names an ended attempt.
- Expected: unexamined. 03 "Payment attempt" (one transfer, which several claims can describe) and "Arrival order never
  decides what happened to the money" may favor reading a number-tied report as a number match; no text read settles
  its rank against an amount tie.
- Why chipped: pre-existing; the fix keeps today's rank and states it (`DESIGN.md` Seams, "A receipt's resolution
  order"); the receipt records no payment either way (the live payment already counts; an ended one resolves as a
  failure), so it is not a false "paid" made by the receipt; found by closer C5's review.
- Acceptance: a stated rank for a number-tied reported failure against the number match of ended attempts and the
  amount ties to live and undone ones, with cases in both reading orders.
- **Widened to P1 by adjudication 5** (`../build/C18-ADJ-5.md`, F2), found by the C18 repair's integrated review. When the live payment is only *scheduled* (or assumed), the receipt turns it into a paid one, so the premise "is not a false paid" is wrong. $100 paid May 2, returned May 3, a $100 retry scheduled for May 4, a receipt of May 2 to 7 without a number: `R9.same_payment`, $0 owed, nothing shown. Also a *stored* failed payment and the user's failed entry; also when the receipt and the return share a number and the return was read before any payment was stored. The same at f91b06b. True figure $100. 03:29, 03:157.
- **To be fixed inside S3, before outer cycle 19's reviewer runs.** Prototyped: ask whenever a failed payment also fits a receipt whose live match is only scheduled or assumed; no built test fails. Its design settles: the user's failed entry; a shared number with a reported return outranks an amount tie; the question mentions the return; the cost, a real retry receipt within 5 days of the first payment asks.

## X29. Triage 10 ticket draft

**T-X29 — Retain a positive dated balance that is currently covered.** Owning work: separate S3 engine statement/past-due repair, then S6 ingress/replay preservation. Problem: qualified B@T is ignored without retaining its evidence when payments after T cover B; a later tied correction can leave a different final amount than correction-first. Reproduce with B different from fallback host/expected, paid mark after T and known later return, both email and host forms. Determine and record retention separately from current outcome/effects, reconcile 03:53,160 with :161 and 07:378,383, preserve trust/date/staleness and no automatic payment failure, and test both orders, no-return/no-new-alert, repeats, newer and equal-date conflicts. Severity: P2 for the demonstrated wrong balance/order dependence; investigate any false-settled instance at its actual higher severity. List under Non-goals and send the ticket through the module queue pass; this triage does not authorize indefinite deferral of a later confirmed P1.

Scope basis: Triage 10 at 7fede55; not implementation or queue clearance. The module queue pass applies at the merge that files the bug items.

## X30. Triage 10 ticket draft

**T-X30 — Constrain earlier-revision past-due claims to their existing payment authority.** Owning work: S3 owner/facts/rules with S6 binding-revision read contract. Problem: an earlier sender's verified dated past-due claim can affect a later/unrelated cycle without a payment recorded under that revision or an applicable watch. Preserve 03:133 without treating account-level past-due as proof any payment failed. Define the revision/payment association and readable recoverable outcome, then pin old-revision/no-owned-payment, wrong revision, expired watch, current-revision control, and an actually owned earlier payment; cover standalone and statement/past-due companion events, different cycle, ambiguity, trust/probation and replay. Severity: P2 for the demonstrated authority/ownership violation; increase if a concrete higher-severity money history is established. File and queue separately from this repair; carry the restriction into S6's contract. No new refusal response is selected by this ticket.

Scope basis: Triage 10 at 7fede55; not implementation or queue clearance. The module queue pass applies at the merge that files the bug items.

## X33. A returned split payment reopens only one of its cycles
- Observed at baa5d7c in a synthetic sweep, and from `correctionChanges` and the Reopen branch: an accepted payment allocated to K and L is returned. Every allocation is reversed, but only the anchor cycle's closure is lifted. K, closed `nothing_due` by a statement dated before the return, stays settled with nothing owed. Example: $100 paid Sep 30, split $50 to K (due Oct 15) and $50 to L; K closed as of Oct 17; returned Oct 19.
- Expected: 03:161 and D-014 add the payment back to the earlier statement's balance.
- Reach: observed on constructed states. No engine producer of a split allocation was found; the record contract permits one (03:18).
- Sent to scope triage (C12-1 fold).

## X34. A pair hides a host entry whose own date fits
- Observed (`research/REPORT-v12-g1.md`, M01-S1): entry $100 paid Oct 1, its inferred email twin dated Oct 4, a failure dated Oct 2 with no number. The twin fails the date test and the entry is excluded as paired, so the claim ties to nothing. The user gets a question or an alert. The result does not depend on order.
- Expected: unexamined. One transfer should be matched by either half's date, or by a stated date.
- Why chipped: pre-existing, no automatic money change, no dependence on delivery order.

## X36. A host row removed after its payment failed drops the add-back
- Observed (`research/IMPACT-c11-g2.md`, `-g3.md`): under a dated balance, a linked and ended host entry adds its amount back. When a later host read no longer lists the row, the cycle shows 0 remaining instead of $100.
- Expected: unexamined. Needs the host's contract for removed and moved rows (H-03).
- Why chipped: pre-existing, needs a changed host read, no correction matching involved.

## X37. A restating scheduled notice does not refresh the notice time
- Observed (`research/REPORT-v12f.md`, P6): three scheduled notices for one payment end at $80 or $100 by arrival order, because a notice that restates the schedule leaves `noticeSentAt` at the older time.
- Expected: 03:21, NOTES A22.
- Why chipped: pre-existing, scheduled payments only, outside the correction and statement rules this repair changes.

## X38. A variable bill's amount depends on whether its returned receipt was stored
- Observed (gate 183, M1): $160 host amount, $100 receipt later returned. Read first, the receipt fixes the bill at $100 and that survives the return. Kept as evidence, it does not, and the host's $160 stands. Unpaid either way.
- Expected: unexamined. Whether a returned payment's assumed amount should survive its return.

## X39. A receipt that several open cycles could own ignores a known return after the user answers
- **Owner, 2026-12-24 (DC-10): required before release.**
- Observed (gate 183, M2): the question carries no known failure, and picking a cycle would record a payment already returned. T-X13 and S6's answer handling.
- Widened by code review 2 of Slice 4, F1 (`../build/C18-S4-ADJ-3.md`): September, October and November open, receipt of Oct 1, returned Oct 16, 20 or 25, or receipt of Oct 10 returned Oct 25. Return first or in one email, the return alerts and the receipt asks which month; picking October leaves $0 owed for a returned payment. **P1**, before release, with X42 (f), the same cause. At the answer the failure's end is measured on the cycle the user picked. Acceptance: October owes $100 in each. The same before this repair.

## X40. A payment kept as evidence never adds back to a dated balance
- Observed (designer's sweep): $100 paid Oct 5, a balance of $100 as of Oct 14 that already reflects it, returned Oct 18. Receipt first, $200 is owed. Return first or in one email, $100. The cycle is unpaid either way, but the figure is too low.
- Expected: 03:161 adds the amount back. Needs a stored ended payment, or an add-back from evidence.

## X41. A scheduled payment and its receipt reach a correction differently
- Observed (gate 183, M3): $100 scheduled Oct 10, receipt Oct 10, return Oct 27. Receipt first, the accepted payment's watch has ended and $0 is owed. Return first, the scheduled payment's 35 days hold and $100 is owed.
- Expected: unexamined. NOTES A19 (1) and A23 (2) state the 35 days; A23 (3) states one rule for both orders.

All four are pre-existing at baa5d7c and before C10a, and are named in C10d as outside it.

## X42. The ordinary watch end follows other payments' state (P1)
- **Owner, 2026-12-23: the next piece of work after this repair, and required before release.** Direction: when BillTap learns of another payment, it rechecks a bounce it could not tie. That amends DD-26, through the architecture's amendment path. The goal shown to the owner is the right balance in every reading order.
- Observed (Triage 16, run at f91b06b and at baa5d7c with the same results; `research/REPORT-v12-g2.md` run E): `watchEndsFor` takes the next window's opening from the previous cycle's current settled state and counted payments. (a) A sent-dated return, a cancellation of an accepted payment, or any correction from an earlier sender misses its payment once another payment on the cycle has ended or the cycle is no longer settled. $100 paid Oct 10 and $50 paid Nov 1 on a $100 cycle, corrected effective Nov 2 and Nov 3: $100 owed in one order; in the other the cycle is settled with the returned $100 still counted. (b) Read for a receipt not yet stored, the same end lacks the receipt's own settling effect, so a receipt and its correction can differ by reading order.
- Expected: 03:21. A false "paid" after a verified return.
- Severity: P1. Older than fix-C18. Reachable by supported operations. No saved decision holds it (DF-01, 2026-12-07).
- Owners: S3's engine, with S6. Not put aside: a bug item for the queue pass, and only the owner puts a reachable P1 aside.
- Questions for the owner before its design: is a watch read from payments as they were paid, and may an applied alert be decided again when a payment is recorded (DD-26 says never).
- Direction: decide the correction against a state that holds the payment, not by reproducing a receipt's effects in a date test. One family with X38 to X41.
- Cases: C18-10w's pinned pairs, and the sent-dated and cancelled forms gates 182 and 183 ran.
- After Triage 17, further forms of the same defect: a payment recorded after the correction or read only as evidence; a next statement read before the correction, on a cycle a later payment settled; a statement dated after the due-derived opening. If DC-8 drops the floor, payment-dated returns on the ordinary end belong here too.
- (f), gate 190: a receipt not yet recorded takes the cycle its date is assigned to, which depends on which cycles are open. October owes $100, November $80, November's statement Oct 20; receipts of $100 (Oct 10) and $80 (Oct 21), the $80 returned Nov 10. Five orders leave November owing $80; return, $80 receipt, $100 receipt leaves $0. The same at f91b06b and baa5d7c (`../evidence/v12/receipt-cycle.cjs`).
- (g), gate 191 N2: D-014's named case with the receipt not yet read. October owes $100, paid Oct 10; a $0.00 past-due statement of Oct 20; returned Oct 25. When the receipt is read before the other two, $100 is owed. In the other four orders of the three emails October reads $0. At f91b06b it reads $0 in all six (`../evidence/v12/known-failures.cjs`, row C). Of one family with X40.
- (h), closing review C22: one email gives notice of a $100 payment for Oct 25 and its failure; a $100 receipt of Oct 8 is read later. October owes $100, November's statement Oct 12. The receipt is kept as evidence and $100 is owed, nothing shown; receipt first, the failure ends it, $100 with an alert. P2. Deciding the failure again does not reach it: the receipt has to be reconsidered, and the record has to say the failure was explained by a schedule (Triage 20). New with this repair (`../evidence/v12/scheduled-beside-rows.cjs`, last row). Goal: $0 in both.
- (i), closing review C24, REPORT-v18 M09 to M11: October's $100 paid Oct 8 is on record; a $100 autopay of Oct 25 fails. Failure first, or no notice, or a notice of Oct 23 in the failure's own email without a shared ID: the Oct 8 payment ends and $100 is owed; notice first, it asks. Also in the order sent: a notice sent before October is paid fits two open cycles and is not recorded, even when the failure later carries its ID; and the failure and its notice in one email with the Oct 8 payment stored. P2. New with this repair where the next statement is stored. Goal: $0 or a question wherever the notice was read. Where none was ever read, 03:157 ties the failure to the one payment that fits: a limit, not a goal. Its design must ask the owner whether a payment wrongly marked failed can be restored (03:157 says failed is final) (`../evidence/v12/scheduled-beside-rows.cjs`, last rows).
- (j), closing review C24, older than this repair: a scheduled $100 of Sep 25 failed Sep 25; a return of Oct 25 is read, then the $100 receipt of Oct 8. The return is taken for a repeat notice, the receipt is recorded, $0 owed, nothing shown. Receipt first, it asks. Goal: asked, or $100 owed, in both. A false "paid", P1. So the recheck must cover returns taken for a repeat notice, not only those that tied to nothing (Triage 20).
- (k), adjudication 4 (`../build/C18-S4-ADJ-4.md`, F2.4), found by code review 3; the row "One email that is not a lone pair", widened. October owes $100, statement Oct 20, receipt Oct 10, return Oct 25, with a second receipt that shows only an amount due, or no amount: $0 owed, the return alerts; $100 is true. The receipts of Sep 19 and Sep 24 with a return of Oct 25 (one payment, 10z4 (8)): $100 is true. The $50 and $100 pairs of 10z4 (14): work the true figure first; without a shared number $0 looks right. Control: receipts of Oct 1 and Oct 8 without a number, October owing $100, return Oct 25: two payments, $0 is right and must stay, so a cure that keeps every receipt fails. Acceptance: the same figure in one email as in separate ones, and no Auto for a receipt a return of its email can reach. First candidate: the never-Auto rule under X43's ninth form. All the same at f91b06b.
- **Acceptance is results, not the presence of a recheck (Triage 18).** Deciding each untied return once more after the last email, imitated on a throwaway build:

  | What October owes, unless said | Read once | Decided again |
  | --- | --- | --- |
  | October 15000, no statement, $100 returned Nov 2 | 10000 in 2 orders, 0 in 4 | 10000 in all 6 |
  | (f), November owes | 8000 in 5, 0 in 1 | 8000 in all 6 |
  | October 15000, no statement, both returned | 15000 in 2, 5000 in 22 | unchanged |
  | DC-8's example, statement stored (true figure 20000) | 10000 in all 24 | unchanged |
  | (g), D-014 with the receipt unread | 10000 in 2, 0 in 4 | unchanged |

  The third and fourth also need the first question, how a window reads other payments. The fifth needs X40's add-back. Each row's acceptance is the true figure in every order.
- **Two more rows for the same acceptance (gate 194, notes 1 and 2).**
  - Two equal payments, one return: October owes $200, November's statement Oct 20, $100 paid Oct 3 and $100 paid Oct 10, one $100 return of Oct 24. Before C10a, $100 in all six orders. After this repair, $0 with a "which payment" question in 2, $100 in 2 and $200 in 2, which is what every build gives with no statement stored. True figure: $100. One return is counted against two receipts read after it (X48's class).
  - Questions answered late: DC-8's example leaves $100 in every order when each receipt question is answered as it arrives. Answered only after all four emails, $50 in 12 orders and $100 in 12, on every build. (f)'s one $0 order also needs the second receipt's question to be unanswered when the return is read.

- **More rows (code review 2 of Slice 4, F2; adjudication 3).** Two different payments of one amount and one return, read in several emails. This repair made these worse between the two ends, where a statement is stored. October owes $200 or $100, November's statement Oct 12, receipts Oct 1 and Oct 8, returned Oct 18 to 25.
  - Return first, then each receipt: alert, both receipts kept, $200 owed. Before, one receipt asked.
  - Both receipts first, then the return: "which payment" is asked and $0 shows until it is answered. Before, $100. True figure $100.
  - Two receipts of one number (Oct 1 and Oct 8, C1) and an unnumbered return of Oct 25 in one email: the return alerts, $0 owed, $100 is true (C18-10z4 (10)).
  - {receipt, return} in one email, then the other receipt: nothing shown, $200 owed, or $100 where $0 is true.
  - Both receipts in one email after the return: as return first.
  - One email that is not a lone pair: a $100 receipt of Oct 10, its return of Oct 25 and an unrelated $40 cancellation. The return alerts, the receipt is recorded, $0 owed; $100 is true. As before this repair (C18-10z4 (15)).
  - Acceptance: the true figure, and the user is told or asked. Needs a record that a return already explained a receipt.

## X43. In one email, a claim the engine would not act on silences the other (P1 in its fourth form)
- **Owner, 2026-12-24 (DC-10): required before release.**
- Fourth form, found after gate 190, at baa5d7c: a $100 payment of Sep 18 is on record; one email holds a $100 receipt of Sep 23 (a copy, within 5 days) and a $100 return of Oct 24, one day past that payment's end. The return gives `R6.same_email` and the receipt `R9.same_payment`: the returned payment stays counted and nobody is alerted. Read alone, the return alerts. A returned payment counted as paid with no alert is P1. Design it with X42, before release.
- Widened by impact round c12: the same from a paused sender, one whose account suffix the event rules out, one on probation, an unsigned email, an unaccepted signer and an event naming two bills. A third reader has it too: a sibling cancellation from an earlier sender makes a current scheduled notice "not current" (`decide.ts:349`). C10d's test for a claim the engine acts on would serve all of them.
- Second form, found while folding 185-2, at f91b06b and baa5d7c: in one email, a current sender's return dated inside the ordinary end beside an *earlier* sender's receipt gives `R6.same_email` and `R4.earlier_sender`. Nothing is recorded and nobody is alerted that a payment failed. Read alone, the return alerts. C10d does not widen it (C18-10z3).
- Observed (Triage 17, at f91b06b and baa5d7c): in one email, an earlier revision's return dated inside the ordinary watch makes the current revision's receipt "kept as evidence", while the return itself has no owner. Nothing is recorded or asked. Older than this repair. Beside T-X30. The mechanism 185-2 adds would also serve it.
- Fifth form, gate 193: October owes $50, a $100 payment of Oct 8 is stored, November's statement is Oct 20. One email holds a $100 receipt of Oct 21 and a $100 return of Oct 25. The return ends the stored payment and also keeps the new receipt as evidence: $50 owed, against $0 when the receipt is read first. C10a as built exposed it; before C10a the one email gave $0. Errs toward owing. With X48.
- Sixth form, the designer's sweep: a claim the engine would not act on, dated up to 5 days before the receipt, makes a receipt ask that a known failure would have kept as evidence. The one-email result is unchanged by this repair.
- Seventh form, code review 2 of Slice 4, F3: an earlier failure the engine does act on, up to 5 days before the receipt, makes the receipt ask while the receipt still ends the later return's alert. Failure Oct 7, receipt Oct 10, returned Oct 15, 20 or 24, statement Oct 20: the return is silent, and one tap records a returned payment. P1 where silent. Acceptance: a return is never `R6.same_email` beside a question about the same receipt. Past the ordinary end C10d's lone-pair rule already holds it.
- Eighth form, Triage 19: one receipt ends the return's alert inside its own ordinary end while another receipt of the same payment, with an earlier end, is recorded. October owes $100, November's statement Oct 12, receipts Oct 3 and Oct 8, returned Oct 18 to 22, one email: $0 owed, no alert, no question, in every index order. Separate emails leave $100. The same at f91b06b and baa5d7c. The same with one shared number. **P1.** Acceptance: a return is never `R6.same_email` beside a question about, or a record of, the payment it returned.
- Ninth form, Triage 20, P1: one email holds a receipt, its return, and a retry that shares the return's schedule ID, or its amount and date. The return is `R6.same_email` with the retry and the receipt is recorded: $0 owed, no alert, no question. The same at f91b06b. Acceptance: a return is never silent beside a record of the payment it returned; asking is enough. Money that has not gone out cannot come back (A23 (2)), so a return is weak evidence of a payment the same email still announces.
  - Widened by adjudication 4 (`../build/C18-S4-ADJ-4.md`, F1.4), found by code review 3. *Dates:* the silent $0 starts the day after the receipt's ordinary end and has no last day; receipt Oct 8, both claims Oct 23, 25, 26 and 28. *Kinds and shapes:* `returned` and `failed`, with and without IDs, three events and one interpretation, and with a $40 cancellation beside them.
  - *Tenth form, P1, new:* the notice is of the receipt's own payment. Notice Oct 8 with S1, receipt Oct 8, return Oct 25 with S1, one email: $0 owed, nothing shown. In separate emails $100 in all six orders. The same at f91b06b. Acceptance: $100 owed.
  - A return dated before the notice it shares an ID with (Oct 25, Oct 28) cannot be about that transfer (A23 (2)). Acceptance: $100 or a question.
  - *The opposite error, P2, older:* the same email dated Oct 20 to 22 where the autopay really failed: the receipt is kept in silence, $100 owed against $0.
  - Any question here must mention the return, or one tap records a returned payment unheard.
  - First candidate for the design, prototyped: a receipt is never recorded by Auto when a failure or return of its email that the engine acts on, and that fits no payment on record, has its amount and reaches it by the correction end; it asks. In 52,080 emails it only turned Auto into a question and dropped no alert. It leaves 768 of 863 silent forms, past the correction end. Refused: the test for `returned` only with a shared ID (hides a genuine receipt).
- Equal confirmation numbers skip the acted-on test altogether (F5, read in source, not run).

## X44. An attempt names its sender's revision but not its binding (P2)
- Observed (c12 M07): `PaymentAttempt` holds `bindingRevision` and no binding id. With two bindings on one bill, an earlier revision-1 return under one reopened a payment recorded at revision 1 under the other. 03:133 limits an earlier sender to its own payments. Older than this repair. Owner: records and S3, before S6 stores attempts.

## X45. A reschedule notice under a known failure leaves the payment on no cycle (P2)
- Observed (c12 M08): when a supplied failure names the scheduled payment, a notice that reschedules it gives `R8.notice` with `reschedule_attempt` and `reverse_allocation` and no new allocation (`decide.ts:960-975`). The attempt stays `scheduled` and unallocated. Beside T-X11 and X23.

## X46. A confirmed user payment does not end the cycle's hold (P2)
- Observed in source (c12 M10): `R9.user_payment` emits no `end_hold`, where `R9.auto` does. Which holds can exist there is not established (F3).

## X47. A failure read as a record and one read as a report use different date windows (P2)
- Observed (c12 M10): a stored failed payment meets a receipt within 5 days of the payment's date; a reported failure meets it by the watch's end, or up to 5 days after the failure. A receipt can be recorded against one and asked about against the other. Family of X38 to X42.

## X48. One return can both reopen an older payment and stop a new receipt (P2)
- Observed (c12 M09): a stored $100 payment of Sep 20, then one email with a $100 receipt of Oct 1 and a $100 return of Oct 3. The return reopens September and the receipt is also kept as evidence against it, so both cycles owe. Receipt first in separate emails: the receipt records and the return asks. No false "paid". Family of X42.

## X49. `confirmChecks` and one number branch have no test (P3)
- Observed (REPORT-v13 M02): removing any of the three effects of `confirmChecks` (`owner.ts:373-380, 403, 414`), or treating a receipt whose number names a live payment of another amount as that payment (`:445`), fails no engine test. C18-10z3 (14) reaches both routes but pins only the return's alert. Add rows that pin the receipt's own result.

## X50. A scheduled notice one day off a scheduled payment creates a second one (P2)
- Observed (REPORT-v13 M10, G): a $100 payment is scheduled for Oct 10. A scheduled notice of $100 dated Oct 11, without a number, gives a second pending payment, where a receipt of Oct 11 confirms the first. Beside T-X3. Older than this repair.

## X51. A second notice of a return kept only as a report alerts again (P3)
- Observed (code review 2 of Slice 4, F6): a return of Oct 20 is read first; then one email holds the Oct 10 receipt and a second notice of Oct 25. The second notice alerts again. No money changes. With the payment stored it would be `R6.already_ended`. The same before this repair. Family of X40.

## X52. Withdrawn, no defect (Triage 19)
- A receipt of the same amount 6 or more days after a returned payment, or with another number, is recorded as a new payment. 03:157 says so: "A receipt not tied to it is a new payment." Listed for the owner; asking there would be a change to 03.

## X53. A return already tied to a stored payment also keeps another receipt as evidence (P2)
- Observed (REPORT-v14 M18, finding 5): inside the ordinary end every failure of the email is offered to the receipts, tied or not. X48's form in one email. **Merged into X48** (Triage 19), designed with X43. Acceptance: a return that has ended one payment says nothing about another receipt.

## X54. Does an earlier revision's reading of the current sender's email own a new receipt? (P3)
- Found by the comparison of S-82 (`../scenarios/REVIEW-C18-R4-C.md` 2.1). One receipt read by the current revision (Oct 10) and an earlier one (Oct 3): two owners, so BillTap asks. 03:125 and 03:133 bar an earlier *sender* from creating a payment and do not speak of a second reading. NOTES section 4 counts both. Older than this repair, and safe: it asks. Settle the text; if the earlier reading is dropped, the receipt is recorded.

## X55. A cycle a statement closed keeps its first closing date (P1 since DC-18: due before S3 closes)
- Found by the C18 repair's integrated review; adjudication 5, F3. $100 cycle, $60 paid. $0.00 past due on May 10 and again June 10. Return dated May 20, read last: $60 owed with a high alert; the other five orders $0, which is true (03:161, NOTES A30 (1)). The same at f91b06b. S-76 pins "existing closure/date stand" and needs a reviewed supplement (4 tests).
- Same cause on a cycle closed by its own $0.00 statement (impact round c13, M08): $100 paid Oct 3 fails Oct 8; the cycle's own $0.00 of Oct 6, the next statement of Oct 25 with $0.00 past due. Failure read first: $0; statement first: $100. $0 is true.
- Two own statements of one date, one $0.00 and one above it, with a next statement's $0.00 read between them: $0 or the difference by order (gate 248, note 2).
- A form without a notice (gate 237, note 4): an own $0.00 that closes a cycle paid twice, both returned, one return read after a later $0.00: $100 or $0 with C12, $200 or $0 as built.
- Another form once C12 is built: a past-due notice dated between the two $0.00 statements reads as newer than the first one's date and can owe a charge already paid, in some orders. Same cause.
- To be fixed inside S3 (cycle 19). A prototype that tests the newer $0.00 as for an open cycle and moves the date corrects every order but breaks a case that is right today: closed May 10 with no payment known, $40 paid May 20, $0.00 again June 10, the $40 returned June 15: $0 is true. Carry that row.
- **X68, part of this repair (owner, DC-18, 2026-12-28: "Include finding 3 in X55 and resolve it before S3 closes").** Closing review C36, finding 3 (`07_CYCLES/C36.closer.md`), run again by the coordinator. A payment recorded on a month whose bill is not out yet pays an older month and comes back. The month it was recorded on shows the money as owing; the older one, which is late, reads paid until the next bill. $100 a month, everything told by email.
  - (a) *After a true answer.* October not paid. November's bill of Nov 1: $100, and $100 past due. $100 paid Nov 3 for November; its bill of Nov 8: $100, and $0.00 past due: November $0 or $100. $100 paid Nov 9, recorded for December. "Nothing due" for November on Nov 10, which is true. The payment of Nov 9 returned Nov 20. November $0; **$100 is owed for it.** Expected: November asks, $0 or $100.
  - (b) *Cleared by the bill between.* October $60 of $100 paid. Nov 1: $100, and $40 past due. $40 paid Nov 4, recorded for December. Nov 6: $100, and $0.00 past due. The $40 returned Nov 8. $100 paid for November Nov 27. October $0, November $0; **$40 is owed.** Expected: one of the two asks, $0 or $40.
  - (c) *An old overpayment beside it,* on a fixed bill. September paid twice, October's own $0.00 of Oct 1. November's bill of Nov 1, $100 paid Nov 2. $100 paid Nov 8, recorded for December. The payment of Nov 2 returned Nov 11. November's own $0.00 of Nov 14. The payment of Nov 8 returned Nov 20. November $0; **$100 is owed for it.** Expected: November asks, $0 or $100. The cause is one line: all money that may have been carried in is read as one choice, all of it or none (`combine.ts`, `sent`), so September's spent $100 hides the bounce. C36 read each source by itself, and it then asks.
  - (d) *The older month's own first word is its $0.00,* on a bill that varies. October paid $100 on Oct 3, recorded on November. October's own $0.00 of Oct 10. The payment returned Oct 20. October $0; **$100 is owed for it.** On a fixed bill it asks. Found by closing review C37, finding 2, and run again. Expected: October asks.
  - (e) *The payment had already lowered the older month's bill,* on a bill that varies. $40 paid Sep 29 and recorded on November, though November's bill is not out. The biller uses it for October: its bill of Oct 1 says $60, and BillTap knows of no other price. $60 paid Oct 9 for October. The $40 returned Oct 23: October $0; **$40 is owed for it.** (The trial asked on a bill of one price. The approved text doesn't: at that point no more had been paid on November than its bill, so rule 14 is silent. The built engine gives $0 on both kinds. X68's repair must cover both.) Found by the coordinator's accounts, 2026-12-29 (`accounts-all-in`). Near the limit "What went into a later month and out again".
  - (f) *A past-due notice about the older month had counted the payment.* October's $100; $50 recorded for November on Oct 21, before November's bill is out; a notice of Oct 30 for October, $100.00 past due, after a $50 charge; the $50 returned Nov 8, with November's bill unread. October $100, and $150 is owed for it. November shows its whole bill as owing, so the total is not too low. Found by the wider short-history search, 2026-12-30.
  - (g) *Recorded on the older month, not ahead, and the user skips that month.* The reverse of the title: X68 covers both directions. October's $100 paid Oct 5; November's bill of Nov 1 for $100; $100 paid Nov 3 and recorded on October, which the biller put on November; October's own payment returned Nov 8; November's bill of Nov 13: $0.00, and $100 past due; the payment of Nov 3 returned Nov 18; October skipped. November $0; **$100 is owed for it.** Expected: November asks. Found by Slice 5's permanent search in three months, 2026-12-31 (`../build/C18-S5-REPORT.md`, 6 B).
  - (i) *The plain one, before the month's due date.* October's $100 of Oct 1. $100 paid Oct 3 and recorded for November, whose bill is not out. October's own bill of Oct 6: $0.00. The payment returned Oct 9. October $0; **$100 is owed for it.** The same where the payment had only lowered October's own bill ($60 paid, a bill of $40). Rule 14 asks only for a figure dated after the due date. The trial asked here, and the approved text's list of silent forms doesn't name it. Found by the measurements, 2026-12-31 (`../build/C18-S5-MEASURES.md`). Expected: October asks, $0 or $100, and $40 or $100. The permanent search must draw a payment ahead beside an own bill of the older month.
  - (j) *Beside a bill with no date.* October's $100, $50 paid; October's bill again on Oct 12, printing no date, for $100 (a new charge of $50); $50 paid Oct 24 and recorded for November; a notice of Nov 2 for October, $50; that payment returned Nov 10. October $50; **$100 is owed for it.** The trial asked, $50 or $100. Found by the measurements, 2026-12-31. Expected: $50 or $100.
  - *Acceptance:* the ten histories, (h) at the end of this file among them, on both kinds of bill where the figures allow, each with its control (the same payment recorded on the older month, which asks today); no new question in accounts whose payments are all on their own month; every row of C18-12.
  - *Direction,* not a rule: when a payment recorded on a later month comes back, each older month that was cleared after it was paid, by a figure or an answer, may owe it again, unless that month's own payments explain the clearing.
  - *And a search, not only these four:* drawn accounts of three months or more, everything told by email, in which payments are often recorded a month ahead and come back, with answers and skips, on both kinds of bill. None reads paid outside the stated limits.
- *Due:* before S3 closes. S3's close checks it (`npm run release-gate -- FEAT-001-S3`; `context/release-blockers.json`), with a gate of its own for X68 (`repair-X68`).

## X56. A past-due notice, or a newer statement of the cycle's own, leaves a balance in one reading order only (form (b), and what ended too low in (a), folded into C12 after closing review C30; what is left of (a) errs toward owing, and with (c) and (d) is P2)
- Found by the assessor's histories run on C12's trial build; the same at 9a63d7d, before C12. Two forms.
- (a) A past-due notice older than a payment that later returns. A $150 cycle, $20 past due on May 3, $60 paid May 8 and returned May 9. Notice read first: the payment answers it, no balance is kept, $150 owed. Return read first: a $20 balance, $20 owed. Near X40.
- (b) The cycle's own $0.00 (Apr 25), then its own $90 (Apr 27), a payment of $100 (Apr 24) returned May 7. In order: $90 is kept as a balance and the return adds $100. The $90 read first: it is only the amount, and $90 is owed.
- (c) The same as (b) with both statements of one date (round c14, run): the amount read first closes the cycle at the $0.00; the $0.00 first leaves $100 as a balance. With the payment returned later, $100 or $200 is owed on a $100 cycle.
- (d) An undated $0.00 of the cycle's own beside a dated amount: read first it closes the cycle and the dated one lifts it with a balance; read last it does nothing (round c14, run).
- Form (a) with a positive balance set first (closing review C27, run): $100 paid Oct 12, $0.00 of Oct 18, $20 past due of Nov 3, $30 paid Nov 8, $30 past due of Nov 6, the $30 returned Nov 12, $20 paid Nov 13: $0 against a true $10 in 26 of 360 orders once C12 is built, 120 as built. Its lead covers it: the newest dated figure is the balance.
- Form (a) again in round c15 (H8): $20 past due of Oct 20, $30 paid Oct 25 and returned Nov 5: $20 or $100. Once C12 is built, the cycle keeps the notice's figure in every order, so the fix can read it.
- Which figure is right is unexamined (03:161; 03 "Past due"). Older than the repair and not made worse by it. To be ranked with X55 before cycle 19.

## X57. Among amounts of one meaning, the first in text order speaks for the statement (P3)
- Observed (impact round c14, M03, run): a statement showing a generic $100.00 and a labeled $120.00, both "due", takes the generic one, which may set nothing. `amountOf` takes the first in canonical JSON order (`relate.ts:184-190`, `canonical.ts:40-66`), so "100" comes before "90" too.
- Expected: unexamined. A labeled amount is the better evidence (03:63). Errs toward setting nothing. Same at f91b06b. Two past-due amounts in one claim are chosen the same way (round c15, M02): {90, 100} takes 100, {400, 50} takes 400, {600, 50} takes 50.

## X58. A past-due notice two bills could own offers the wrong cycles (P2)
- Observed (impact round c15, M03, run): two bills of one sender both read a $50 past due of Nov 1. The question offers bill A and bill B for Nov 7, the cycles a *statement* of that date would open, and not the October cycles the amount is past due on (`decide.ts:812`; `pastDueCycle` is used only with one owner).
- Expected: 02:201, a past due counts for the previous cycle. Same at f91b06b. To be ranked with X55 and X56 before cycle 19.

## X59. A past-due notice on a cycle whose details were removed raises a "reopened" card while $0 is owed (P3)
- Observed (round c15, M01, run): `closedRedacted` stays, so the cycle still owes $0. No writer of it is built (FEAT-002). Goes with T-X2.

## X60. A statement that restates what is left reads as paid (P1; folded into C12 after closing review C30)
- Observed (gates 231 and 234, run): a $100 statement, $60 paid, then a newer own statement of $40. BillTap takes $40 as the cycle's whole amount and subtracts the $60: $0, paid, with $40 owed. Same at f91b06b and 9a63d7d.
- Text: 03:108 makes a verified statement's amount the expected amount, and 07 step 4 subtracts every counted payment. 03:161 treats only a past-due amount as a balance of its date. No text says what a second own statement's amount means after a payment.
- Why not in C12: reading the amount as a balance of its date repairs this and breaks a payment dated on its statement's date (gate 234, element 1). It needs a rule that tells a restated remainder from a repeated bill.
- Acceptance: the case above, $40; a repeated $100 after $100 paid; a corrected $80 with nothing paid; a payment on the statement's own date.

## X61. Deleting BillTap's entry of a returned payment hides the debt under a $0.00 (P1 by Triage 23; goes with C12)
- Triage 23: on an earlier cycle closed by the next statement's $0.00, `f91b06b` gave $100 where the statement was read first, so repair 4's C10b spread it there. Direction: the engine ignores a link to an entry the host no longer lists. Tried as one line in `evidence/1b-x61-one-line.diff` of dispatch 258.
- Observed (research v19, M03, run at 9a63d7d): one transfer held by both sides, linked or paired, on a cycle with a $0.00 closure or balance. The return reopens it, $100. The user then deletes the entry in BillTap: $0, paid. The return wrote `linkedPaymentId` and a failed overlay on the entry; with the entry gone, step 5 adds back neither side. Without a $0.00 the cycle owes $100.
- Declared: HANDOFF (about line 489) ends the link when the entry disappears, an S6 duty that is unbuilt; the engine reads the stored link whether or not the entry is in the host read. Same at f91b06b by reading.
- Not C12's: no other payment covers here. To settle: whether the engine ignores a link to an entry the host no longer lists, or S6 alone ends it.

## X62. A move to a replacing occurrence overwrites newer figures of the target (P2 by Triage 23; the same as T-X2 (a), to be merged)
- Read at gate 248, and in round c14: `move_cycle_state` copies the source's fields over the target's (`state.ts:186-199`), its statement date, amount and balance included, also where the target has read a newer statement. C12 joins the two sets of figures and leaves the rest as built.

## X63. A refund, then the other payment comes back (folded into C12, rule 12; DC-15, the owner, 2026-12-25)
- $100 paid twice, a verified refund of one ("Is October still paid?", ROLE-14), $0.00 on the next bill, then the other payment returned. C12 reads $0, "stays paid"; $100 is owed. As built $100 with that $0.00, and $0 without it (03:114, MN-13: a refund changes no balance by itself).
- Tried on a throwaway build: each matched refund kept on the cycle (`note_refund`), and a credit under a $0.00 taken to be paid back by that much, so the return asks, $0 or $100. It works, and changes the stored changes of every refund decision: 35 built tests, S-39's MN-13 rows among them.
- To settle: whether the answer "Still paid" should record it instead (S6), which changes no decision. The owner is asked whether the limit stands (DC-15).
- Settled: the owner declined it (OWNER-2026-12-25b.md). Rule 12 of C12: a refund is money that went back on its own day (gate 266), kept as `note_credit`; rule 13 for the next bill.

## X64. One month behind is told a month too much, growing with each statement (P1 proposed; found by closing review C34; to the owner by name)
- $100 a month. September never paid, October's $100 paid Oct 5, November's statement of Nov 4 with $100 and $100 past due: BillTap shows $100 for each of the three months, $300. True $200. The same again in December: $400 against $200. As built at 9a63d7d, and not touched by this repair.
- Cause: a later bill's past-due amount becomes the balance of the month before that bill, and nothing lowers the months before it, though the email's amount is all that is owed from before.
- It never reads paid. The risk is a month paid twice.
- It ends when a statement shows $0.00 past due.
- To settle: whether the older open months together owe no more than that amount, oldest first; what a user's own answer on one of them then says; and what the reminders of the months it lowers do. Specs to read first: 03 "Balance as of the statement", 07 steps 4 and 5, 05 CYC-41.

## X65. A fee named only in a returned payment's own email is dropped (P2 proposed; found by triage and named by closing review C33; to the owner by name)
- "Your payment was returned, and a $29 fee has been charged" (02:215, 02:237). No field carries the fee, so the month owes the payment and not the fee, until the next statement or notice.
- To settle: the claim's amount kind, its record and codec, and whether the fee is a figure of the month or an amount added to it.

## X66. A past-due amount for a month before the bill's first one is dropped (P1, **mandatory release blocker**: owner, DC-18, 2026-12-28; found by closing review C36)
- The defect, its reproduction, expected behavior, components and acceptance criteria: `items/BUG-001-past-due-before-first-month.md`.
- The assumption behind it is verified: BillTap lists no month before a bill's first due date (`e7a512b0`, and the same at the tip `e9d0ad93`).
- It does not undermine C12. It is to be designed together with X64, or it trades a false "paid" for a false debt.

## X67. A verified past-due email with no amount changes nothing (P1, **mandatory release blocker**: owner, DC-18, 2026-12-28; found by closing review C36)
- The defect, its reproduction, expected behavior, components and acceptance criteria: `items/BUG-002-past-due-without-amount.md`.
- It does not undermine C12. One field that C12 adds, `shownOwed`, would take an optional amount.

## X68. Part of X55 since DC-18 (2026-12-28): see there

## X69. A bounce or a cancellation of a payment that BillTap has no record of leaves nothing behind (P1, release blocker **proposed**; found by the coordinator's check of what the engine drops, 2026-12-28; to the owner by name)
- The defect, five forms, expected behavior, components and acceptance criteria: `items/BUG-003-bounce-of-unknown-payment.md`.
- It does not undermine C12: with the unseen payment on record C12 gives the right figures.

## X70. What an email other than a bill or a past-due notice says is still owed is not read (P1, release blocker **proposed**; found with X69; to the owner by name)
- The defect, five forms, expected behavior, components and acceptance criteria: `items/BUG-004-balance-on-a-receipt.md`.
- It does not undermine C12: with the amount given as a figure of that day C12 asks. Neighbor of X65, where the record has no field for the fee.

## X71. While BillTap asks about a bounce, a past-due email or a smaller receipt, the bill reads paid (P1, release blocker **proposed**; found by closing review C37; to the owner by name)
- The defect, ten forms ((i) and (j) with C39), expected behavior, components and acceptance criteria: `items/BUG-005-paid-while-asking.md`. The specs say "nothing changes until answered" (03; CYC-33); DC-15 and D-018 ask for more.
- It does not undermine C12: with the bounce tied to either payment C12 is right.

## X72. A bill's amount that BillTap read but may not use is not kept (P1, release blocker **proposed**; found by closing review C37; to the owner by name)
- The defect, seven forms, expected behavior, components and acceptance criteria: `items/BUG-006-statement-amount-not-used.md`.
- It does not undermine C12: with the same figure from a fresh template C12 asks.

## X73. The release gate takes a nested or earlier "result: passed" for the gate's own (P1, **mandatory**: owner, DC-20, 2026-12-29; found by closing review C40)
- `items/BUG-007-gate-reads-a-nested-result.md`. Corrected 2026-12-29; open until an independent code review clears it. Outside C12.

## X74. One gate, or an item that only names a defect, can resolve a defect that was put off (P1, **mandatory**: owner, DC-20, 2026-12-29; found by closing review C40)
- `items/BUG-008-one-gate-for-two-defects.md`. Corrected 2026-12-29; open until an independent code review clears it. Outside C12.

## X75. A past-due notice about an older month is given to the newest month that has come due, and can lower it (P1, release blocker **proposed**; found by closing review C41, 2026-12-30; to the owner by name)
- The defect, its reproduction, expected behavior, components and acceptance criteria: `items/BUG-009-older-months-notice.md`. To be designed with X64.
- It does not undermine C12: with the notice on the right month both figures are right. The same notice sent again with no date is C12's own (rule 9, row (73)).

## X76. An older bill sent again with no date gives the next month its amount before that month's bill is out (P2, release blocker by DC-21, point 4; found 2026-12-30 while C42's fourth correction was tested)
- The defect, its reproduction, expected behavior, components and acceptance criteria: `items/BUG-010-older-bill-as-next-amount.md`.
- As built; C12's rule 9 leaves it and says so ("where the month has another one"). It ends when the month's own bill is read. It does not undermine C12.

## X77. An older bill sent again with no date overrides the next month's own $0.00 (P2, release blocker by DC-21, point 4; found 2026-12-30 by verification 288, O1)

November's own bill of Nov 1 says $0.00, since October was paid twice. October's $100 bill comes again on Nov 10 with no date: November $100, as built. Nothing is owed. Too high, never paid. `items/BUG-011-older-bill-over-a-zero.md`; to be designed with X76.

## X78. On a card tracked by its statement balance, a missed minimum is taken for all that is owed (P1, release blocker by D-022's classes; found 2026-12-30 by the check of Slice 5's expected results)

Balance $1,000, a notice of $25 past due, $25 paid: $0, settled, and $975 is owed. As built. `items/BUG-012-card-past-due-taken-for-the-balance.md`.

## Notes from the build of Slice 5 (2026-12-31)

- **X55, one more history to look at** (not traced; too high, never too low): a bill of September 1 shows $40 past due for August, and $40 is paid for August on September 5. August owes $0. Where the payment is on record before the bill is read, BillTap says $60. To be traced with X55's repair.
- **X75, a second form:** the bill itself, sent again after its own due date (`items/BUG-009-older-months-notice.md`). A trial of three lines cures it and moves no row (`build/C18-S5-REPORT-2.md`).
- **For S6 (B3):** one card for one month and one email, where its two decisions both ask (review 1, F10); a state is never changed in place, for the engine keeps what it worked out for it.
- **Two reminders, then a dated bill** (review 2, R7; usability, errs to owing): $100 of Oct 1, paid Oct 2, reminders of Oct 6 and Oct 9, a dated bill of Oct 13 for $100 gives $100 as certain. With one reminder or none it asks $0 or $100.
- **X68, form (h): recorded on the newer month once its bill is out** (review 3, T6; P2, older than C12). $100 of October unpaid; $100 paid Nov 3, recorded on November; November's bill of Nov 8 says $0.00 past due, so it had paid October. It comes back Nov 10: October $0, November $100 or $200. A notice of November for $100 (Nov 17) then leaves October $0 and November $100, no question. $200 is owed. X68's repair must cover it; its title asks for a month whose bill is not out yet, and here it is out.
- **The search's predicate for payments made ahead (X68)** should count such a payment only once it has come back (review 3, T5; test only). To be done with X68.
- **Time on a bill that asks in nearly every cycle** (review 3, T4; P2, a limit of scale). A weekly bill with a question and an answer in each of 24 weeks takes 10 s for one email, and much memory. Ordinary bills are not touched (52 weeks under 0.2 s). To settle before the release, with S6: measure on a phone, and decide how many past cycles a bill hands to the engine.
- **A card beside a failed entry** doesn't name a standing entry that the receipt also fits (review 3, T3; usability). With FEAT-003.
- **From the check of the integrated review's repairs** (both P3): a refund noted on a month that was removed with nothing in its place stays there, unread, when its email is read again (T7; with T-X2). The release gate passes over an item whose `.md` header can't be read at all, such as one never closed (T8; an item on the list is safe).
- **An undated past-due notice that goes to the next month** is not taken as a word that its bill is out (check of M1, T9; P3, older). It matters only where a payment made within five days after it comes back; no history with money owed was found. To be looked at with X68.

## Notes from the repair of X55 and X68 (2027-01-01)

- **X55 and X68 are repaired** (`../fix-X55-X68/CHANGE.md`; code reviews 9 and 10, `../build/C18-X55-REVIEW-9.md` and `-10.md`). Form (f) of X68 is a stated limit.
- **A repeated past-due amount read before the user's skip** (review 10, R1; P3, older). November's bill shows October $100 past due; the same again on Nov 13 with no date; the user skips October; then a notice of Nov 10 is read: October $0. By ruling 5 the notice opens it: $100. One line, `balanceAsOf`. With X75 and X64.
- **Parts of rule B that no row holds** (review 9, F6; tests only): the user's word on the later month since the return; the later month's bill out at an answer. With the search's next change.
- **The history with $40 past due for August** (notes of 2026-12-31): traced. It is not X55 but the stated limit "one read when later payments had answered it lowers nothing" (MN-01; the handoff's limits): $0, or $60 where the payment is on record before the bill is read. Too high, never paid. With $60 of August on record it is $0 in both orders.

## X79. Two equal halves with different confirmation numbers count as one, and a mark with its own receipt is still taken for a failed autopay (P2, ticket; found by outer cycle 20, 2027-01-01)

October is $100. A receipt of $50 (number Q1) is recorded on Oct 5. The user marks $50 on Oct 7, and its receipt (Q2) confirms that mark. October still says $50 is owed, and $100 was paid. If the second receipt is recorded before the mark is made, October is $0. In the second form a user pays by hand, its receipt confirms the mark, and the autopay then fails: BillTap asks "still owed?" needlessly. Both err toward owing or asking, and the reminder stays on: a ticket, not a blocker. **Not** to be repaired by parting pairs whose numbers differ: some billers give one payment a new number when it posts, and then one transfer counts twice (the review tried it). A question where a receipt would confirm a mark that already pairs with a payment of another number. `../cycle20/REVIEW-20.md`, findings 4 and 6. It can also read too low, rarely: 6 of 40,000 drawn histories, where one mark fits both payments and the bounce of the second is taken for the first's (`../cycle20/REPORT.md`).

## Note to X42 from outer cycle 20 (2027-01-02)

One more history that X42's repair must be held against. September and October are open. A notice says that $100 goes out on Oct 10 (ID S1); with two months open it is not kept. The user marks October paid. The biller moves S1 to Oct 12; only September is open now, so S1 is put there. Its receipt confirms it in silence: both months read paid, and $100 is owed (`../cycle20/REPORT.md`, point 2).

## X80. A mere reminder undoes "That was the whole bill", with a high alert (P3, ticket, usability; found by outer cycle 21, 2027-01-02)

$100 stated, $90 paid, and the user says "That was the whole bill". A reminder then prints "$100.00 due Oct 15": October shows $10, and "payment reopened", high. 03 lets "a later verified statement" change a settled amount, and the biller does still ask for $100, so it is safe. Whether a reminder of the same amount should be silent goes with FEAT-003. `../cycle21/REVIEW-21.md`, F5.

## Notes from outer cycle 23 (2027-01-03; all P3, tickets; `../cycle23/REVIEW-23.md`)

- **X81. The posted email read first, then the user's mark, then the first email** (H1): the next month reads paid, though one payment was made. One account in 709 at a biller that renumbers; the emails must come in reverse, with a mark between. With X71 and X42, or when A35 is opened again: what it leaves out should follow A43.
- **A posted email before the next month's window opens** asks "Record this early payment?" (H2), and one tap makes that month read paid. The card names the payment that is there: to S6.
- **"A second one" gives no choice of month** where several are open (H3): to S6.
- **A posted email five days late can confirm the next autopay** (H4): that week reads paid two days early; a failure reopens it. 03's own test (from two days before the scheduled day). No repair planned.
- **An autopay keeps its scheduled day, not its receipt's** (`../cycle22/REPORT.md`, point 3; read in the code, not run): a posted email may lie more than five days from it. With X81.

## Note to X42 and X69 from the last deep search (2027-01-03)

Weekly, $100. A receipt of Sep 18 with no number, returned Sep 22 (#R3). Paid again the same day: receipt #Q4. The next bill shows $0.00 past due. #Q4 is returned Sep 24: the week reads $0, and $100 is owed. The second receipt was kept as evidence of the first payment (`R9.kept_as_evidence`) and stored nothing, so its bounce found a payment already ended. X42's repair, and form (c) of X69, have to hold against it. Four more histories of the kind, and the other groups: `../cycle24/DIAGNOSIS.md`.

**Four more histories of the same kinds** (`../cycle24/REVIEW-24.md`, section 3): X71 with a receipt that then confirms an autopay; X71 (m) after the user left the "early payment" card; a bounce with its own number on a covered month (X69, X71); two payments that fit, with no numbers (X71).
