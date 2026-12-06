# APPROACH: FEAT-001-S3, code-review cycle 18 (F1 to F6)

verdict: ready-for-gate

## Repository roots

- `/home/claude/billtap---emailpayments-src/src` at `f91b06bc17197723cd85dcfa5470a7666c38262e`: the module's engine
  (`src/engine`), store, records and core. `src/app/` is declarations only; the application layer (slice S6: the
  evidence seam, record writes, card stamps, `act`) is not built, and nothing outside `src/engine` calls the engine.
- `/home/claude/billtap---emailpayments-src/context` at the same revision: the specs
  (`context/specs/BillTap-Email-Payment-Detection/00` to `07`) and `CONTRACTS.md`.
- `/home/claude/billtap---emailpayments-design`: fixed copies of the frozen FEAT-001 design (`08_HANDOFF`,
  `04_DECISIONS`) and slice S3's design notes (`NOTES`).

## Required behavior

- **R1. No false "paid".** A cycle's balance is the statement's balance as of its date; "a return dated after the
  statement adds its amount back" (03 "Balance as of the statement"; 07 "The combined view" step 5). With lineage
  "the open email state of a replaced key moves to the replacing key in one commit" (DD-09). Principle 7: a false
  "paid" can cost a late fee.
- **R2. Arrival and supply order never decide the outcome.** Principle 3: "The same email, rules and stored verdict
  always give the same result"; 03:21: "Arrival order never decides what happened to the money."
- **R3. A receipt or credit that could belong to more than one payment asks**, naming them (03 "Possible match": "Ask
  when it could belong to more than one payment"); an identifier naming a live payment and an ended one names the live
  one (NOTES A23 (1)).
- **R4. A card's staleness covers every cycle its answer can act on.** DD-23: cards store "the post-commit
  `cycleRevision` of each occurrence they show ... a card is stale exactly when one of those moved".
- **R5. Each decision has its own key and replays as recorded.** 04 "Three replay promises"; C6 and DD-47: the seam
  answers `ignored: malformed_evidence` "when one interpretation repeats a key".
- **R6. One rule decides which allocation holds a payment**: "the allocation that last held it, live if any, else the
  one reversed last" (NOTES A29 (3), A30 (3)).
- **R7. A newer statement replaces an earlier balance figure.** 03 "Balance as of the statement": "A newer statement
  replaces the assertion"; earlier payments "are never subtracted again"; "processing the same statement again changes
  nothing"; 05 MN-62. Ruling D-012 (coordinator, under the owner's mandate): the newer statement's amount becomes the
  cycle's balance as of its date. Ruling D-013 amends its same-date clause: the same figure read again (equal date,
  equal amount) changes nothing; a statement of that date stating an amount due over a $0.00 "nothing due" closure
  lifts it, its amount standing as of its date; other same-date conflicts stay as the engine decides them today (ticket
  T-X15). Both are proposed rules, listed for the owner at S3's close.
- **R8. A dated $0.00 statement closes a cycle only when nothing is owed as of its date** (ruling D-014, a proposed
  rule against the letter of 03's Statement row, listed for the owner at S3's close; it is 03:161 and 03:21 in the
  other reading order, and NOTES A30 (1): a statement's closure is a $0.00 balance as of its date).
- The owner's fold instruction: fold at the root with a regression test asserting the spec's requirement; re-ground a
  recurring class rather than re-patch; carry every condition to an extended path and test its negative cases.

Strengths chosen (the strongest the platform gives):
- R2 holds for (a) the order of evidence within one email and (b) the order of records within supplied state, for
  every collection the engine reads: the entry points that decide (`decide`, `replay`, `displace`) put their input in
  one canonical order, `applyChanges` returns its state canonical, and so every state a decision's readers see,
  mid-call included, is canonical. The other exported readers (`resolveOwner`, `assignReceipt`,
  `cycleFacts`/`combineCycle`, `watchEnds`, `windowOpens`, `matchAmount`, `holdMoney`) read what their caller hands
  them; inside the engine their caller is one of those three entry points, and outside it S6 builds their input from
  canonical state. `resolveOwner`'s disagreement with `decide` is T-X13 (ii); the ties left to its caller are a
  repeated claim kind (refused by C8 in `decide`) and two amounts of one meaning (T-X7). For (c) the order in which emails arrive across calls, sorting cannot help;
  the dates decide instead, and each pair of operations that compete over one cycle is shown below to end the same in
  both orders. Contexts written before this change: none exist (no store or device holds one).
- A canonical-serialization tie-break carries no meaning: it makes the order total when a key repeats, which the store
  cannot produce (it keys records uniquely per kind), so it decides only malformed state, deterministically.
- R3 as "several possible payments ask, by a content rule, never by position".
- R1 as "the successor reads what the replaced cycle read" and "a cycle reads the same balance whichever order its
  statement and a later return are read in". Two reading-order pairs still differ and are ticketed: a return dated only
  by its sent time read before a dated $0.00 statement (T-X16), and a $0.00 statement of a date read after an amount
  due of that date (T-X15).

## Confirmed problems and their explanations

1. **F1, lineage loses ended payments (P1).** `displace`'s lineage branch re-keys only live allocations and moves the
   cycle's fields, its balance assertion among them. An ended payment's add-back rests on its row, which sits on the
   cycle of the allocation that last held it, a reversed allocation left on the replaced key. The successor reads the
   balance without the add-back: $0, settled, where the replaced cycle owed $100 (reproduced).
2. **F2 and its class, supply order decides (P2).** The engine reads several supplied collections by position (first,
   last, last-wins): reported failures, allocations, overlays, claims of equal kind rank, amounts within a claim,
   verified signers, the email's other events, host payments, interpretations. Reproduced: reported failures in one
   order keep a receipt as evidence and in the other ask; two reversed allocations name different cycles by order; a
   receipt `[due 9999, paid 4000]` matches as 4000 and shows a $99.99 card. Several resolution steps reduce several
   valid candidates to the first.
3. **F3, an undone payment outranks a live one named by number (P2).** The undone-payment test runs before the
   confirmation-number test and fires even when the number names a live payment.
4. **F4, cards name one cycle (P2).** Reconcile and review cards list only the unit's cycle while their attempts and
   payments sit on others; a several-payment correction's proposal `candidates` is `[]`; receipt and credit cards
   share the shape; `several()` repeats an option that two interpretations reach.
5. **F5, a repeated key (P2).** Two claims of one kind in one interpretation get one key; both are decided and replay
   rebuilds the first for both (the second replays to another rule). Two events sharing an event index: one is
   dropped with no signal.
6. **F6, two rules for the last-held allocation (P3).** `occurrenceOfAttempt` takes the first live allocation by array
   position, else the last element; `cycleFacts` ranks by end instant then id; four other sites test the flags their
   own way (a reversed and suspended allocation is listed as needing placing).
7. **A newer statement leaves an older balance figure in force (D-011, D-012).** `apply_statement` writes `expected`
   and leaves a stored assertion, which the combined view reads first: a $0 figure of Sep 20 and a statement of Oct 1
   with $150 due read settled. A statement lifting a "nothing due" closure reads `expected` less every payment,
   including those it already reflects.
8. **Found at settle: the reading order of a $0.00 statement and a later return decides.** Read first, the statement
   closes the cycle and the return reopens it ($0.00 as of its date, the payment added back: owes $100). Read after the
   return, the statement closes the cycle: settled (reproduced twice independently, for the statement's own cycle and
   for an earlier cycle closed "settled per statement"). Re-reading the same $0.00 statement after a return reopened
   the cycle closes it again (reproduced), against "processing the same statement again changes nothing".

## Approach per problem

Each entry is `CHANGE.md`'s; the necessity line says what stays wrong without it.

- **C1. The lineage move re-keys every allocation of the replaced key**, whatever its end, suspension or merge marks,
  and a replaced key that a host occurrence lists in `replaces` is moved when it holds email state or any allocation;
  a key with no successor is treated as today (S-64 case e plans nothing). Necessity: R1 stays wrong for every ended
  payment of a moved cycle, and for a replaced key whose only email state is an ended payment (triage 3, probe G1: the
  successor read $0.00 where the replaced cycle owed $60.00).
- **C2. One allocation-state rule** (`reversed`, else `merged`, else `suspended`, else `live`) **and one last-held
  rule** (a live one; else a suspended one; else the latest end instant; of several with that instant, one without
  `suspendedAt` before one with it, then the greater id), used by
  `occurrenceOfAttempt`, the combined view's row placement, `needsPlacing`, `displace` and the places test. Necessity:
  R6 and R2 stay wrong while array position names an attempt's cycle. One decision writes all its end marks with one
  instant, so a failure reversing a payment's live and suspended allocations together ties; the allocation that was
  live when it ended is the one that last held the payment. The id remains the last resort, for malformed state.
- **C3. One canonical order for every state and input the engine reads**, applied at `decide`, `replay` and
  `displace` and kept by `applyChanges` (which keeps any other property of the state it is given); numbers (kind
  rank, event index, revision) compare as numbers, ids, keys, dates and kinds as text, and each key ends with the
  record's canonical serialization, computed only to break a tie between equal keys, so it never runs on well-formed
  input; readers that choose say what they prefer: `amountOf`'s meanings are a preference order; equal-rank claims go
  by date, then kind, and units by event index, then date and kind (fold C1: across events the order stays as built;
  a unit with no claim is its event's only unit); `replay` puts its rebuilt events (this event and the stored other events) in the
  same order as `decide`; and the amount a claim is about is one rule (its own
  meanings first: paid; scheduled; credit; past due; paid then scheduled for a failure, return or cancellation; the
  amount `statementAmount` chooses for a statement; then any usable amount), read by the card amount, the recorded
  locator and template digest, and the correction and reported-failure matchers. Necessity: R2 stays wrong for each
  collection read by position; without the amount rule the canonical order itself would choose a receipt's amount due
  over its amount paid. When a claim carries no amount of its own meaning, the fallback to any usable amount is
  today's behavior and the facts already record it (`paid: false` for a receipt). Because every comparator ends in the
  serialization, no reader depends on a stable sort on the shipping runtime.
- **C4. A number naming a live payment is tested before the undone-payment test**; an undone payment tied by amount
  and date joins the possible matches (email payments only; a user's entry as today, X8), and a set holding it or
  several attempts asks naming all. Necessity: R3 stays
  wrong at the undone-payment test.
- **C5. A receipt tied to failures considers every fitting failure** (ended attempts sharing its number; failed or
  cancelled attempts and reported failures tied by amount and date): kept as evidence only when dated on or before
  every one, else it asks naming the fitting attempts (fold C1: the owner follows the collected attempts alone, as
  `CHANGE.md` C5 states; a reported failure contributes its date only). Necessity: R2 and R3 stay wrong while the
  first failure in supply order sets the relation.
- **C6. A credit that matches several accepted email payments names them all**, passing over one with no allocation;
  a confirmation number that names accepted payments names them alone, and amount ties apply when it names none.
  Necessity: R3 stays wrong while the first match is named, or a first match with no allocation hides an allocated one;
  without the number rule a credit naming one payment would also ask about another that only shares its amount (the
  receipt and correction paths test the number first).
- **C7. A card's occurrences are the union of its unit's cycle and the cycles of every attempt and payment it names**;
  lists of payments and options are sorted and de-duplicated; a several-payment correction's proposal carries its
  owner's options as candidates; the displacement picker keeps its offered options, stamped by its attempt's
  revision and their fingerprints (fold C1, HANDOFF's per-kind stamps). Necessity: R4 stays wrong while a card names
  a payment whose cycle it does not list.
- **C8. An input that repeats a claim kind in one interpretation, or an event index, is refused** by an exported
  check `malformedEvidence(events)`, which returns an array (empty when the input is well formed) of problems in
  canonical order, each one of `{ kind: 'repeated_key', eventIndex, claimKind, reason: 'malformed_evidence' }` (an
  interpretation holding two claims of one kind; the interpretation's binding is named as `binding: { bindingId,
  revision }`) or `{ kind: 'repeated_event_index', eventIndex }` (two events with one index; no C6 reason, what the
  seam answers for it is S6's to state). `decide`
  and `replay` throw naming each problem, and the seam can call the check without catching. Necessity: R5 stays wrong
  while two decisions share a key or an event is dropped.
- **C9. A newer statement's amount replaces an earlier statement figure as the balance as of its date**: with a stored
  assertion dated earlier, or when it lifts a "nothing due" closure, the statement also writes the assertion (its
  amount, its date); a statement of the stored figure's date and amount changes nothing; one of that date stating an
  amount due over a "nothing due" closure lifts it and writes the assertion (D-013); every other statement of that date
  is decided as today. Necessity: R7 and R1 stay wrong, and the re-read of problem 8 closes a reopened cycle; read
  without D-013's condition, the same-date clause would keep a $0.00 closure in force against a statement saying money
  is due (triage 3).
- **C10. A dated $0.00 statement closes a cycle only when the cycle owes nothing as of its date** (read as a $0.00
  assertion of that date would read it, on a throwaway state as `correctionFacts` already does: a remaining amount of
  zero, so a flagged payment alone does not stop the closure); otherwise it records the $0.00 assertion and no
  closure, lifting an older `nothing_due` closure on its own cycle so the newer balance stands (fold C1; D-012). The
  earlier cycles a $0.00 past due would close are treated the same way. D-014 records it as a proposed
  rule.
  Necessity: R1 and R2 stay wrong while the reading order of a statement and a later return decides.

Placement, for the whole set: every change is inside `src/engine`. The combined view's arithmetic is unchanged; the
statement outcome, the resolvers, the card builders, the engine's entry points and `applyChanges` change.

## Blast summary

### Surfaces moved

- `displace.ts`: which keys reach the lineage branch, and that branch (C1); its live test (C2); input order (C3).
- `relate.ts`: `occurrenceOfAttempt` and a new allocation-state and last-held function (C2); `amountOf`, `anyAmount`
  and a new claim-amount function (C3).
- `combine.ts`: `cycleFacts`'s last-held rank, ended and withdrawn row, `needsPlacing` (C2).
- `decide.ts`: entry canonicalization (C3); `malformedEvidence` and its calls (C8); `unitsOf`, `compareUnits` (C3);
  `statementAmount`, `amountFields`, `withSigner` (C3); the reconcile, review and ask cards, `several()`, `candidates`
  (C7); `statementChanges` (C9, C10).
- `owner.ts`: `primaryClaim` (C3); `resolveReceived` steps 0 to 3b (C4, C5, C3's amount rule); `resolveCredit` (C6,
  its number and amount tests);
  `resolveCorrection`, `namesScheduled`, `namesReceived` (C3's amount rule; C7's `paymentIds`).
- `state.ts`: `applyChanges` returns canonical state (C3).
- `replay.ts`: entry canonicalization, its rebuilt events included (C3), and the refusal (C8).

### Consumers and dispositions

Every consumer the impact research found (rounds c1, c1f, c2, c3, c4, c5) is disposed in the design record; in
summary:
- **Holds:** the combined view's balance arithmetic; `matchAmount`; `variableSettlement`; `pastDueFacts`; `unclose`;
  `move_cycle_state`; `holdsEmailState`; the store's revision raises; `correctionFacts.dateKnown` (it now reads the
  newer statement's date, the date the balance rests on); the places test (the same set under C2's vocabulary); the
  reversal loops (a payment that fails is reversed, suspended or not); `watchEnds`; C10's not-settled branch ends no
  hold: closing a cycle ends every hold (03:73), and the engine also ends holds on a reopen, a correction, an alert, a
  past due and Auto (`decide.ts:604-605, 752, 941, 957`), so the return's own decision ends the hold in either reading
  order.
- **Companion, S6 (obligations recorded for S3's close):** record instants canonical, each decision a store commits
  carrying an instant later than every instant already stored (`now.device`, `observation.sentAt`, `displace`'s `now`;
  C2), and a host read's civil dates canonical; the state a displacement plan is applied to holds the watch read's
  occurrences (C1); what the seam answers for a repeated event index (C8); `put_overlay`'s
  persisted write mirrors `applyChanges`, and a payment's persisted overlays stay at most one non-failed and one failed,
  agreeing on amount and date (a user's edit of either included); stored contexts keep the ids their decision read
  (T-X6's replay acceptance);
  card stamps cover every listed occurrence (`hostFingerprints` only for those in the host read); a card's attempts,
  payments and options persisted or recoverable after commit; the target `CycleState` written with the moved
  allocations; reported failures supplied within 35 days.
- **Boundary:** malformed dates reach the store's `Claim` schema in the same commit and nothing is committed; a
  suspended allocation never sits on a lineage-moved key (`displacedAt` skips it); a statement never owns a cycle due
  before its date, so a "settled per statement" closure is never on its own cycle; which claims an earlier-unseen
  statement sends back for a new decision is S6's re-evaluation.
- **Outside, filed as tickets** (`CHIPS.md`): X2, X3, X4, X6, X7, X8, X9 (filed at triages 1 and 2) and X10 to X20
  (found since, for this triage). Among them: two paid amounts in one claim (T-X7); a statement's expected amount and
  kept minimum against the S3 notes (X19); two readers of a user entry's failure date (X20).
- **Holds, round c4:** stored id counters ordering as text (a total order is all C3 needs); repeated keys in supplied
  state (no built path; the store keys records by id); no stored context predates C3 (no `Decision` writer exists);
  the store's revision raises on a reordered array (C3 makes arrays a function of the input).
- **Holds, round c5:** every allocation's occurrence has a stored cycle in a store (the commit guard,
  `kernel.ts:493-500`); in engine-built state an attempt has at most one unreversed allocation; the 241 existing
  decision inputs give no difference under any permutation of any array; a displaced payment that later fails is
  alerted by its own decision; the throwaway state C10 reads is copy-on-write (observed on a frozen state).

### Outcome inventory

| Outcome (identity) | Operation | Marked |
|---|---|---|
| A cycle's remaining, settled, basis (occurrence) | `apply_statement`, `set_balance_assertion`, `set_closure` from a statement | changed (C9, C10) |
| | `set_balance_assertion`, `clear_closure` from a past due or a reopen | unaffected |
| | allocate, reverse, suspend, `move_cycle_state` | unaffected |
| | reallocate, and which keys a lineage move reaches | changed (C1) |
| | `put_overlay`, `set_settled_amount` | unaffected |
| A decision's rule, outcome, owner, occurrence, candidates (claim unit) | `resolveReceived`, `resolveCredit` | changed (C4, C5, C6) |
| | `resolveCorrection`, `resolveScheduled`, `resolveStatement` | ordered (C3) |
| | `unitsOf`, `compareUnits`, `primaryClaim` | ordered (C3) |
| | `decide` and `replay` on a repeated key or index | excluded (C8) |
| A card's occurrences, options, attempts, payments, amount (decision) | the card builders, `several()`, `displace`'s picker | changed (C7, C3's amount rule), ordered (C3) |
| A decision's key and replay (claim unit) | `unitsOf`, `contextOf`, `replay` | fenced (C8; canonical contexts, C3) |
| Where an ended payment's row sits (attempt) | `cycleFacts`, `occurrenceOfAttempt` | changed (C2) |

The engine is pure: no shared runtime resource or holder exists. S6 commits one email's decisions in one
`guardedCommit` (C6; DD-08, one writer at a time); a crash before that commit leaves nothing, and the email is read
again into the same stored state, which C3 makes decide the same way.

### Competing pairs (the candidate in place)

| Pair (one cycle) | One order | The other order | What makes them agree |
|---|---|---|---|
| $0.00 statement (date D) and a return of a payment paid on or before D, dated after D | statement closes; the return reopens: owes the payment | return first; the statement finds the cycle owing as of D and records $0.00 as of D: owes the payment | C10; the add-back by dates |
| the same $0.00 statement read again after that return | — | — | C9 (c): the same date and amount as the stored figure, which stays in force |
| a statement (D, X) and a return of a payment paid on or before D, dated after D | X as of D; the return adds back | return first; X as of D; the add-back | the balance rule reads dates |
| a statement and an older or newer past due | the newer figure stands | the older is stale | date order |
| a stored $0.00 "nothing due" closure of D and a statement of D stating an amount due | — | — | C9 (d), D-013: the closure lifts and the amount stands as of D |
| a statement of D stating an amount due, then a $0.00 statement of D | the $0.00 closes (as today) | the closure lifts (above) | they differ: T-X15, one tie rule for figures of one date, waiting on the owner's answer to D-013 |
| a dated $0.00 statement and a return dated only by its sent time, after D | statement first: the return reconciles (asks) | return first: with C10 the statement records $0.00 as of D and the cycle owes the payment, no question | they differ (a failed payment keeps no record that its date was a sent date): T-X16 |
| a lineage move and a return on the replaced key | the move carries every allocation; the return adds back on the successor | return first; the move carries the reversed allocation: the same | C1 |
| a receipt and an undone payment | recorded, then withdrawn | withdrawn first; the receipt asks and records nothing | C4 |
| a receipt and several failures | — | — | C5: every fitting failure, whatever the order |
| units of one email | kind rank, event index, then claim date and kind within one event (fold C1) | — | C3; C8 refuses the inputs that would tie |

### Cases the repair introduces

- Newly refused: an interpretation with two claims of one kind; two events with one event index (C8). The second goes
  beyond C6's words; the alternative today is a silently dropped event, and an index is a position (HANDOFF:195).
- Newly asked: a receipt tied by amount and date to an undone and a live payment; a receipt between two failures; a
  credit matching several payments (C4, C5, C6).
- Newly written by a statement: `set_balance_assertion` (C9 (a), (b), (d); C10). Newly not written: a closure while
  the cycle owes as of the statement's date (C10); any amount or closure change by a statement of the stored figure's
  date and amount (C9 (c)).
- Newly moved: a replaced key whose only email state is an ended, suspended or merged allocation, when a host
  occurrence replaces it (C1).
- Newly placed: an ended payment whose allocations ended together, on the one that was live when it ended (C2).
- Newly narrowed: a credit whose number names a payment no longer also names another that only shares its amount (C6).
- Newly reported apart: a repeated event index, without C6's reason (C8).
- Newly listed on cards: the cycles of every named payment, among them a stored key the host read no longer lists
  (C7); a card shows the amount its claim is about (C3).
- Newly ordered: of a failure and a return in one interpretation, the earlier-dated is decided first and its date
  becomes the payment's end date; units of one rank go by event index as built, then by date and kind within one
  event (C3, fold C1).
- Newly thrown, only on a key tie: two records with equal keys, one holding a value the canonical serialization refuses
  (a non-finite number, an `undefined` array element, a non-plain object), throw at the entry point, as a malformed
  closure list already does (C3). Records the codec decoded cannot hold such values.
- Owed tests beyond the regression set: a call of ten or more proposals (provisional ids order as text) replays each
  decision to its recorded rule; a frozen input is not mutated by any entry point.
- Guarantees the repair introduces, each `proposed — new`, owner S3, proof by regression tests that run each input in
  both supply and reading orders and assert the spec's figure: canonical order (C3: every permutation of every supplied
  collection gives equal proposals and equal replays); the claim-amount rule (C3); `malformedEvidence` (C8, with valid
  inputs that survive: one kind in two events, two interpretations of one event); the statement-as-of rule and its
  same-date clause (C9, D-012, D-013); the $0.00 statement rule (C10, D-014, with its negative cases: an undated
  statement and a return dated by its sent time, each with its outcome named).
- Proposed rules listed for the owner at S3's close: D-012 as amended by D-013; D-014; C3's choices no spec states (the
  earlier-dated of a failure and a return decided first; the statement balance ahead of the amount due for a
  minimum-due target; the paid amount on a receipt's card); beside them, kept as built because the texts are silent,
  one email's units of one rank in event-index order (fold C1).

### Still open

- Whether the host can list one payment id under two occurrences, or repeat an occurrence key or a bill id, in one
  read (P15's next check: BillTap at `e7a512b`, not reachable from this host). The engine asks in the first case and
  picks deterministically under C3 in the others; C7 de-duplicates the lists. Not load-bearing.
- Which claim kinds carry which amount meanings is the parser's (FEAT-002; trail cold here). C3's rule ends in "any
  usable amount", so it is total without that table.
- D-012 (as amended by D-013) and D-014 are proposed rules, listed for the owner at S3's close.
- Whether two proposals of one call can end two allocations of one attempt at one instant (c5-g2 F1): not found by
  probe; C2's tie by meaning decides it if it occurs.

## Premises

| Premise | Status |
|---|---|
| P01 lineage re-keys live allocations only | answered (supports C1) |
| P02 the ended row follows the last-reversed allocation; the add-back reads it | answered (C1, C2) |
| P03 which functions decide an allocation's state; their rules disagree | answered (C2) |
| P04 collections read by position | answered (C3) |
| P05 the engine's own writes keep a payment's overlays agreeing | answered: yes for the engine (nothing else in it writes an overlay's amount or date); the persisted writes are S6's (obligation) |
| P06 the undone-payment test runs before the number test | answered (C4) |
| P07 several fitting failures: the first by supply order | answered (C5) |
| P08 credit: the first match by order | answered (C6) |
| P09 cards list one occurrence; `candidates []` | answered (C7) |
| P10 a repeated key; replay rebuilds the first; C6 refuses | answered (C8) |
| P11 no test pins a supply order a canonical order changes | answered (417 tests pass under three permutations) |
| P12 `applyChanges` appends new records | answered (C3) |
| P13 only `set_balance_assertion` replaces an assertion; `apply_statement` never touches it | answered (C9, C10) |
| P14 the choosing readers and their rules | answered (C3) |
| P15 duplicates in supplied state | partial: readers answered; the assembler is S6's; C3 orders duplicates too, so not load-bearing |
| P16 provisional and stored ids order as text | answered: text order; `replay` assigns no ids and reads the stored ones; C2 states the tie; ties across S6's rename are T-X6's acceptance |
| P17 the instants the engine compares are canonical | answered: CONTRACTS.md's obligation at every boundary; the engine does not check (S6 obligation, now naming a host read's civil dates too) |
| C3's key comparison (round c4 claim) | contradicted for numeric keys and corrected: numbers as numbers, the rest as text |
| C1: every occurrence an allocation names has a stored cycle | answered: the store's commit guard keeps it (c5-g1 M03); the engine alone does not |
| C2: each decision a store commits carries an instant later than every stored one | S6's (obligation); the engine does not check (c5-g2 M09) |
