# Engine ordering, receipt and credit resolution, card occurrence lists, statement balance writes, and input refusal

The engine in `src/engine` turns email events, stored state and a host read into decisions, changes, cards and stored
decision contexts, and `replay` re-runs stored inputs. These missions establish how the engine orders and reads its
collections, resolves receipts and credits, builds card occurrence lists, writes a cycle's balance figures from
statements, and handles malformed event input, each followed to the final consumer.

Every answer cites `path:line`, says how far each claim reaches (observed, enumerated, derived, excluded,
unresolved) and ends with a coverage line: the directories, globs, searches and docs actually read. Repository prose
(`context/`, the design copies) is context, never proof of behavior. Where a consumer lies outside the repositories
(the host app, the S6 seam if it is not in `src`), say so and record what the documents say it does, labeled as
documentation. Granted commands (`npm ci`, `npx jest <file>`, `npm run typecheck`) run only in a disposable copy under
`/tmp`.

---

## Group 1. Record shapes, value formats and serialization

### M01 · B · contract
**Directive.** Document the exact shape of every collection the engine reads, in `EngineState`, the environment,
`decide`'s input, the stored inputs `replay` reads, and `displace`'s input: attempts, allocations, overlays, cycles
(`CycleState`), pending manual payments, bindings, host bills with their occurrences and payments, reported failures
(`EngineState.reportedFailures`), the verdict's `verifiedSigners`, events, interpretations, claims, and each claim's
amounts and identifiers. For each record type, list every field with its type and optionality. Cover in particular
`id`, `occurrence`, `operationId`, `bindingId`, `revision`, `billId`, `dueDate`, `key`, `paidOn`, `paymentId`,
`observationId`, `effectiveDate`, `kind`, `domain`, `selector`, `eventIndex`, `meaning`, `value`. Record which can be
absent, `null`, numeric rather than string, or repeated across records of one collection, and whether an
interpretation refers to its binding by value or by id.
**Sufficient evidence.** Type definitions with `path:line`; every constructor, parser or validator that produces or
checks each record; any test fixture showing a field absent or repeated.
**Why.** Any rule that orders or keys a collection by these fields depends on each field's presence, type and
uniqueness.

### M02 · C · assumption
**Directive.** Establish what `stableStringify` in `src/core/digest.ts` produces for every value kind the engine's
records can hold: nested objects, arrays, fields set to `undefined`, `null`, numbers (including `-0`, `NaN`, large
integers), strings with non-ASCII characters, and any non-plain objects (`Date`, `Map`, class instances). Record
whether two records with the same fields in different insertion order give the same string, and whether two records
that differ in any field can give the same string. List every caller.
**Sufficient evidence.** The implementation read line by line; a granted reproduction in `/tmp` for any case the code
leaves unclear.
**Why.** Any ordering or comparison that falls back to a serialization is only total and stable if the serialization
is.

### M03 · C · assumption
**Directive.** For every date and instant field the engine compares or orders (`effectiveDate`, `dueDate`, `paidOn`,
`endedOn`, `failedOn`, `statementDate`, `closedAsOf`, `reversedAt`, `suspendedAt`, `mergedAt`, and any others found),
establish the formats that reach the engine, where each is validated or normalized, and whether two valid values of
one field can have a text order that differs from their time order (offsets, time zones, fractional seconds, date
versus instant, padding). Record what `context/CONTRACTS.md` says about canonical instants and every code site that
enforces or relies on it. For `revision` and `eventIndex`, record whether each is a number or a string and the range
of values producers emit.
**Sufficient evidence.** Validators and normalizers with `path:line`; the producers of each field; the contract text
quoted with its location.
**Why.** Comparisons of these fields as text give time order only under conditions this mission establishes.

### M04 · C · assumption
**Directive.** Find every writer of `reversedAt`, `suspendedAt` and `mergedAt` on an allocation, and the source of
each value (an injected clock, an input field, a constant, another record's field). Establish what the engine itself
guarantees about these values across calls on one store, and what it expects of its caller; record what `context/`
and the design copies say about the layer that injects time (S6), labeled as documentation. Establish who assigns
allocation `id`s and whether two allocations in one state can share an `id`.
**Sufficient evidence.** Each writer with `path:line` and its value source; the clock or time parameter's path from
the entry point; id assignment code.
**Why.** Rules that rank allocations by these instants or ids depend on where the values come from and whether they
can repeat or go backwards.

### M05 · B · contract
**Directive.** Document how provisional ids of the form `@N:M` are created: what `N` and `M` are derived from (unit
position, event index, change position, collection length, or other), where they are replaced by stored ids, and
whether the same input given to `decide` and to `replay` yields the same provisional ids. Establish whether any
provisional id depends on the position of a record in an input or state collection. Record the character set of
stored ids and how a provisional id and a stored id order when compared as text.
**Sufficient evidence.** Creation and replacement sites with `path:line`; tests that pin provisional id values.
**Why.** Provisional ids appear in state and stored contexts; their derivation decides whether reordering inputs or
state changes them.

### M06 · C · assumption
**Directive.** For one payment, find every writer of overlays (`put_overlay` and any other change or path that adds
or edits an overlay) and establish whether two overlays of one payment can carry different amounts or dates, in a
state `applyChanges` returns and in input supplied to `decide`, `replay` or `displace`. Document what `correctionFor`
and `overlayFor` read from overlays and how each combines several overlays of one payment, including the role of a
`failed` overlay.
**Sufficient evidence.** Writers and readers with `path:line`; any test with more than one overlay per payment.
**Why.** How several overlays of one payment combine depends on which ones can coexist and in what order they are
read.

---

## Group 2. Reading order and the decision loop

### M07 · H · producer execution model
**Directive.** Establish how `decide` (`src/engine/decide.ts`), `replay` (`src/engine/replay.ts`) and `displace`
(`src/engine/displace.ts`) execute: how input becomes engine state and environment; how units are created from
events, interpretations and claims (`unitsOf`) and in what order they are decided (`compareUnits`); where
`applyChanges` (`src/engine/state.ts`) runs between units and where the records it creates land in each collection;
what each decision stores in its context and at what moment; and what `replay` reads from a stored context, whether
it recomputes, and what it compares or reports.
**Sufficient evidence.** The ordered path with `path:line`; tests that pin unit order, record positions or stored
context contents.
**Why.** The state each decision reads, and the state stored with it, is fixed by this sequence.

### M08 · J · other deciders
**Directive.** Find every site in `src` whose result depends on the order of a collection: taking the first or last
element, `find`/`findIndex`, a loop that stops at a match, a `reduce` or keyed assignment where a later element
overwrites an earlier one, building a `Map` or object from a list, and every sort with its comparator and
tie-break. Include, without stopping at, `amountOf`, `anyAmount` (`src/engine/relate.ts`), `statementAmount`,
`unitsOf`, `compareUnits` (`src/engine/decide.ts`), `primaryClaim` (`src/engine/owner.ts`), `correctionFor`,
`overlayFor`, `occurrenceOfAttempt`, and the (`effectiveDate`, `id`) orderings in `src/engine/owner.ts`. For each:
the collection, the rule, whether ties or equal keys are possible, and whether the output differs when the same
records arrive in a different order.
**Sufficient evidence.** An enumerated table of sites with `path:line`; the searches used (for example `[0]`,
`.at(-1)`, `.find(`, `.sort(`, `break`, `reduce`, `new Map`, `Object.fromEntries`) in the coverage line.
**Why.** Each such site can make an outcome depend on supply order.

### M09 · J · other deciders
**Directive.** Find every site that defines or applies an order between claim kinds (statement, past-due, failed,
returned, cancellation, received, scheduled, credit, and any others), with its values, and establish whether the
sites agree. Record whether `failed` and `returned` share a rank. For claims of equal rank in one interpretation,
establish how they are decided relative to each other today and whether one decision's changes are visible to the
next.
**Sufficient evidence.** Each rank definition and use with `path:line`; the spec text on deciding order in
`context/specs/` quoted with its location; tests covering two claims of one rank in one interpretation.
**Why.** The relative order of equal-rank claims decides which one sees the other's effects.

### M10 · A · path trace
**Directive.** For every call of `amountOf` and `anyAmount`, record the `meanings` argument (values and their order),
the claim kinds that can reach the call, what counts as a usable amount there, and what the caller does with the
result, followed to the card, change or outcome it feeds. Trace in particular how a card's target amount is chosen
for a card tracked by statement balance and for one tracked by minimum due, and what a claim carrying both a
statement balance and an amount due yields at each step.
**Sufficient evidence.** Each call site with `path:line` and its consumer chain to the final output; tests that pin
the chosen amount.
**Why.** Which amount a claim yields decides the figure a card expects.

### M11 · G · already-issued state
**Directive.** Establish the shape of a stored decision context: which arrays it holds and in what order, where it is
persisted (in `src` or documented as the seam's), and what the next operations do with a stored context
(`replay`, digest, comparison, display). Find every stored context, golden output or fixture in the repositories and
record the order of its arrays, as observed. Read `04` "Three replay promises" in `context/specs/` and record where
code implements each promise.
**Sufficient evidence.** The context type and its writer with `path:line`; each fixture listed with its path;
whether each shape is observed in a readable store or only producible.
**Why.** Stored contexts outlive the code that wrote them, and `replay` reads them.

### M12 · A · path trace
**Directive.** For every array the engine returns (changes, cards and their lists, resolutions, proposals, stored
context arrays), trace each downstream reader in `src`, in tests and, as documented, in the seam, and record whether
any relies on position: index matching between arrays, "first" card or change, digests or equality of outputs,
snapshots.
**Sufficient evidence.** Each reader with `path:line`; snapshot or golden tests listed.
**Why.** A consumer that relies on position observes any change in output order.

---

## Group 3. Resolution of receipts and credits

### M13 · A · path trace
**Directive.** Trace `resolveReceived` in `src/engine/owner.ts` from entry to every return: each test in the order it
runs (the undone-payment test, the confirmation-number test, the same-payment test on email payments, the
failed-attempt test, the reported-failure test, the user's entries, and any others), the candidates each builds, the
order it iterates them, its stop conditions, and every result shape it can return (relation values including
`other_accepted`, `failed_on_or_before`, `failed_after`; owner kinds; attempt and payment lists; the cycle chosen).
**Sufficient evidence.** The ordered path with `path:line`; tests per branch.
**Why.** Every receipt outcome comes from this sequence.

### M14 · B · contract
**Directive.** Document `PaymentAttempt.endedOn`: type, which lifecycle transitions write it, and whether a `failed`
or `cancelled` attempt can lack it. Document reported failures in each place `resolveReceived` reads them (the
candidate's claims, the email's other events' claims, `EngineState.reportedFailures`): shape, writer, and whether one
failure can appear in more than one of these places, with the fields that identify it as the same failure.
**Sufficient evidence.** Types and writers with `path:line`; tests with a missing `endedOn` or a failure in more than
one place.
**Why.** Failure dates and failure identity determine which failures a receipt is compared with.

### M15 · A · path trace
**Directive.** For each relation value and owner shape `resolveReceived` can return, follow the resolution to its
final consumers: `askCard` and the cards it builds, changes, holds, and stored context. Record how each consumer
behaves when the resolution names more than one attempt, names attempts together with reported failures, places the
result on a cycle other than the receipt's, or has relation `failed_on_or_before` or `failed_after` with several
attempts.
**Sufficient evidence.** Each consumer with `path:line`; the card kinds involved; tests per shape.
**Why.** Consumers fix what a user sees for each resolution shape.

### M16 · A · path trace
**Directive.** Trace `resolveCredit` in `src/engine/owner.ts`: each step in order, the accepted-attempt test (match
by number, match by amount within the watch period), the order it iterates attempts, how it determines whether an
attempt has an occurrence, what happens when the matched attempt has none, the fallthrough to the user's entries,
and every result shape (owner kinds including `existing_attempt` and `owner`; fields `paymentId`, `paymentIds`,
`attemptIds`).
**Sufficient evidence.** The ordered path with `path:line`; tests per branch.
**Why.** Every credit outcome comes from this sequence.

### M17 · J · other deciders
**Directive.** Document `matchesPayment` in the credit facts of `src/engine/decide.ts` and follow every reader of it
to the final card or outcome (including `refund_matches`). Find every other site that decides whether a credit
matches a payment, under any name. For each, record how it handles an owner of kind `owner` whose `attemptIds` holds
zero, one or several ids, and one carrying both `paymentIds` and `attemptIds`.
**Sufficient evidence.** Each site with `path:line` and its test; whether the sites agree for every owner shape.
**Why.** A credit's card depends on every site that tests the match agreeing.

### M18 · C · assumption
**Directive.** Establish what `watchEnds` in `src/engine/relate.ts` computes: inputs, the date it returns, inclusivity
at the boundary, behavior for an attempt missing any input it reads, and every caller.
**Sufficient evidence.** Implementation and callers with `path:line`; boundary tests.
**Why.** Credit matching by amount is bounded by this date.

---

## Group 4. Cards, proposals and staleness

### M19 · B · contract
**Directive.** Document every card kind built in `src/engine/decide.ts` (including the reconcile and review cards,
`another_payment_email`, `receipt_differs`, `receipt_after_return`, `refund_matches`, `two_bills`,
`which_payment_failed`, `failure_unverified`) and the proposal built by `decideUnit`: fields `occurrences`, `options`,
`payments`, `candidates`, `cycleRevisions`, `hostFingerprints`, and how each is populated today (source, order,
duplicates), including `several()`. Document an owner of kind `candidates` and the `paymentIds` of a correction in
`src/engine/owner.ts`: how built, ordered and de-duplicated.
**Sufficient evidence.** Types and builders with `path:line`; tests per card kind.
**Why.** Card fields are what later stages stamp, check and show.

### M20 · A · path trace
**Directive.** Find where `cycleRevisions` and `hostFingerprints` are written for a card (in `src`, or documented as
the seam's), for which occurrences, and where a card's staleness is checked. Record how a card is treated when it
lists an occurrence that has a `CycleState` but is absent from the host read, or that has no `CycleState`. Quote
DD-23 from the design copies with its location.
**Sufficient evidence.** Writers and checkers with `path:line`, or the documentation location when outside `src`;
tests on staleness.
**Why.** Staleness is decided from the occurrences a card lists.

### M21 · F · container lifecycle
**Directive.** Walk one occurrence's `CycleState` through its lifecycle: created, `cycleRevision` advanced, moved
(`move_cycle_state`), displaced, no longer listed by the host read, removed, recreated. For each state record how it
is reached and what every reader (combined view, cards, staleness, `displace`) sees.
**Sufficient evidence.** Each transition with `path:line`; tests per transition.
**Why.** Cards and staleness can refer to an occurrence in any of these states.

### M22 · A · path trace
**Directive.** For each card kind, trace how a user's answer is applied (in `src`, or as documented): what it reads
from `options`, `occurrences`, `payments` and the proposal's `candidates`, and how it behaves with several options,
with a correction whose link is `several` carrying non-empty `candidates`, and with an occurrence absent from the host
read. Follow to the final outcome.
**Sufficient evidence.** The answer path with `path:line`, or the documentation location; tests per kind.
**Why.** The answer path is the consumer of every card field.

### M23 · J · other deciders
**Directive.** Find every site that maps a user payment to host occurrences, and establish whether one host payment
can be listed under more than one occurrence in a host read, and how each site treats that.
**Sufficient evidence.** Each site with `path:line`; host read type; tests.
**Why.** Card occurrence and payment lists draw on this mapping.

---

## Group 5. Statements, cycle balance and closures

### M24 · A · path trace
**Directive.** Trace `statementChanges` in `src/engine/decide.ts` end to end: its inputs; `olderThanBalance`;
`statementDateOf`; each change it emits (`apply_statement`, `set_balance_assertion`, `set_closure` with
`nothing_due` and `settled_per_statement`, `clear_closure`, `end_hold`, writes of `expected` and minimum due), for the
statement's own cycle and for earlier cycles, and the `earlier_open` cards. Record the branches for a statement dated
the same day as a stored assertion's `statementDate` or a closure's `closedAsOf`, for an undated statement, and for a
$0.00 statement.
**Sufficient evidence.** The ordered path with `path:line`; tests per branch.
**Why.** These branches decide every balance figure a statement writes.

### M25 · B · contract
**Directive.** Document the balance branch of `combineFacts` and how it reads closures: the exact rule combining an
assertion's amount with payments, failures and returns; which date each contributes by (`paidOn`, a failed overlay's
`failedOn`, an attempt's `endedOn`, others); inclusivity at the assertion's date; how a closure of each kind is read;
what happens when a cycle holds both an assertion and a closure; and what output marks a cycle as settled.
**Sufficient evidence.** Implementation with `path:line`; tests per case; the `03` "Balance as of the statement" text
quoted with its location.
**Why.** Every reading of what a cycle owes passes through this rule.

### M26 · D · outcome writers
**Directive.** For one occurrence, find every operation that can change what the cycle owes or whether it is closed:
writes of `balanceAssertion`, `expected`, minimum due, closures and holds, from statement outcomes, user closures,
corrections, displacement and `move_cycle_state`, and any others, with their entry points. Document how
`applyChanges` applies `set_balance_assertion`, `set_closure`, `clear_closure` and `apply_statement`: which fields
each touches and whether it overwrites or keeps.
**Sufficient evidence.** An enumerated list with `path:line`; how user closures are represented and distinguished.
**Why.** A cycle's balance and closure can be changed from several paths.

### M27 · C · assumption
**Directive.** Establish how `correctionFacts` uses `applyChanges` on a hypothetical state today: its inputs, whether
it mutates shared state, and whether `applyChanges` can be applied to a state with a closure removed and an assertion
added and then read by `combineFacts`.
**Sufficient evidence.** Code with `path:line`; any test of the hypothetical use.
**Why.** Reading a cycle under figures it does not hold depends on whether this use touches shared state.

### M28 · A · path trace
**Directive.** Trace holds: who creates them, what `end_hold` does, and who reads them through to the reminder or
notification consumer. Trace what the combined view, cards and reminders show for a cycle that holds a $0.00
assertion and no closure, and for one whose statement left `expected`, minimum due and closure untouched.
**Sufficient evidence.** The path to the final consumer with `path:line`, or the documentation location when outside
`src`; tests.
**Why.** Holds and closures decide whether the user is reminded.

### M29 · H · producer execution model
**Directive.** Establish, by code reading and, where unclear, a granted reproduction in `/tmp`, the current outcome
for each history: the same statement processed twice; two statements with the same date; a $0.00 statement read
before a return dated after it; that return read before the $0.00 statement; a statement arriving over a user's
closure; replay of a stored decision involving a statement. Record the resulting state and combined view for each.
**Sufficient evidence.** Each history with the code path and, when run, the test file used and its output.
**Why.** Statement outcomes must hold across reprocessing and arrival order.

---

## Group 6. Event input validation and error surfaces

### M30 · J · other deciders
**Directive.** Find every existing validation of input to `decide` and `replay` (and the parser or seam that
produces it, if in `src`): what each checks, how failure is signaled (throw, result kind, error type), and whether
`src` contains the seam that answers `{ kind: 'ignored', reason: ... }`. Find the contract in `context/` or the
design copies defining the seam's `ignored` answers and the reason `malformed_evidence`, and quote it with its
location.
**Sufficient evidence.** Each validator with `path:line`; the contract text and location.
**Why.** Input refusal can be decided in more than one place.

### M31 · A · path trace
**Directive.** Find every structure keyed by `eventIndex` or by a unit key (`${eventIndex}:${kind}`), and establish
what happens today when one interpretation holds two claims of one kind, and when two events carry one
`eventIndex`, through to decisions, changes, cards and stored context. Find where `eventIndex` is produced and
whether that producer can emit duplicates; quote HANDOFF line 195 with its context.
**Sufficient evidence.** Keyed structures with `path:line`; a granted reproduction in `/tmp` for each input.
**Why.** How these structures treat a repeated key decides whether every claim and every event is decided.

### M32 · G · already-issued state
**Directive.** Find every caller of `decide` and `replay` and what each does when they throw. Establish whether any
stored input, fixture or test in the repositories holds an interpretation with two claims of one kind, or two events
with one `eventIndex`, as observed, and what `replay` of such stored input does today.
**Sufficient evidence.** Callers with `path:line`; fixtures listed with paths; observed versus producible stated for
each shape.
**Why.** Stored inputs are replayed by later code.

---

## Missions that unblock the most others

- **M07** (decision loop): grounds M08, M10, M11, M12, M29, M31.
- **M01** (record shapes): grounds M03, M05, M08, M14, M19.
- **M08** (order-sensitive reads): grounds M09, M10, M12.
- **M13** and **M16** (receipt and credit resolution): ground M15, M17.
- **M19** (card shapes): grounds M20, M22.
- **M24** and **M25** (statement changes, balance branch): ground M26 to M29.
