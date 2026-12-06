# Engine allocation keys, allocation state, input order, claim amounts, credit matching, evidence validation and statement balance: research missions

The emailPayments engine (`src/engine/`) decides payment outcomes from email events against stored cycles, attempts,
allocations, overlays and host reads, and records each decision's context for replay. These missions document, from
the source at the stated revision, how lineage displacement, allocation state, collection order, claim amount
selection, credit resolution, event-input validation and statement-driven balance and closure changes work today, and
who consumes each result up to what a user sees.

Conventions for every mission: cite `path:line`; name the tests that pin each behavior; say how far each claim reaches
(observed, enumerated, derived, excluded, unresolved); end with a coverage line (directories, globs, searches read).
Where a mission asks how code handles an input shape, answer for the current code whether or not that shape is
producible today, and say separately whether it is producible and by which sequence of operations.

---

## Group 1: Lineage displacement and allocation keys

### M01 · A + B · `displace` end to end
Directive: Document `displace` (`src/engine/displace.ts`) from its input to the changes it returns. Record how it
selects stored cycle keys, every condition a key must meet to reach each branch (a host occurrence listing the key in
`replaces`, the bill's host read listing or not listing the key, the due-date window, any displaced marker, the key
holding "email state"), and what counts as email state for that test, field by field, including which allocations
count (by `reversedAt`, `suspendedAt`, `mergedAt`). For each branch, list the changes emitted (`reallocate`,
`move_cycle_state`, any other), their order, and which allocations of the key each includes or leaves out. Map the
branches to any case labels the tests or comments use (for example S-64 cases).
Sufficient evidence: every condition and emitted change cited; a table of branch → conditions → emitted changes →
allocations included/excluded; the tests per branch with their inputs.
Why: which keys and which allocations move under lineage is set entirely by these conditions.

### M02 · B · `reallocate` and `move_cycle_state`
Directive: Document the change kinds `reallocate` and `move_cycle_state` (`src/engine/types.ts`) and their
application in `applyChanges` (`src/engine/state.ts`). For each, list every field and record it writes and every one
it leaves, including whether `reallocate` touches `reversedAt`, `suspendedAt`, `mergedAt`, overlays, cycles or
revisions, and what `move_cycle_state` moves to the target and leaves on the source key (displaced marker,
`balanceAssertion`, closure, `expected`, minimum due, holds, statement date). Record what each does when the target
cycle is absent, when the source was already moved, or when the target already holds state of the same kind.
Sufficient evidence: field-by-field before → after for each kind; the guards and errors; tests.
Why: the effect of a lineage move on every record depends on exactly what these two change kinds write.

### M03 · C + I · Stored cycles and revisions for allocation occurrences
Directive: Establish whether every occurrence an `Allocation.occurrence` names always has a stored `CycleState`, and
what raises an occurrence's revision when an allocation is created or rewritten. Find the code, in the engine or any
store code in the repository (including S6's, if present), that maintains cycle revisions; list which writes raise
which occurrence's revision (for a write that changes `occurrence`, the old key, the new key, or both). List every
path that can produce an allocation naming an occurrence with no stored cycle. If no store code exists in the
repository, say so and state what the engine alone guarantees.
Sufficient evidence: the revision-raising code cited, or a `trail cold` with the three searches; each path to a
cycle-less occurrence enumerated or excluded.
Why: card staleness and the presence of a cycle for every allocation's key rest on these rules.

### M04 · A + J · Every reader of an allocation's occurrence
Directive: Find every site in `src` that reads `Allocation.occurrence` or groups allocations by occurrence: the
combined view (`src/engine/combine.ts`, including `cycleFacts`, the ended/withdrawn row, `needsPlacing`, the balance
add-back), owner resolution (`src/engine/owner.ts`), `src/engine/relate.ts`, card building in
`src/engine/decide.ts`, `displace`, `replay`, and any other. For each, state how it treats allocations carrying
`reversedAt`, `suspendedAt` or `mergedAt` (alone and in combination), followed to the final consumer output. Answer
for these inputs: a key whose only allocations carry one or more of those fields; such allocations on a key that also
holds a live allocation of another attempt; such allocations on a key that holds a `balanceAssertion` or a closure;
such allocations on a key the host read lists, does not list, or that carries a displaced marker.
Sufficient evidence: every reader cited with its test on the three fields; per input, what each reader outputs and
where it surfaces.
Why: the cycle an allocation names decides which cycle shows a payment, adds it back to a balance, or lists it.

### M05 · D + I · Changes competing with displacement in one call
Directive: Within one `decide` call (and within `replay`), find every change that can target the same allocation or
the same cycle key as a displacement (reversal, suspension, merge, placing, a `reallocate` from resolution,
`set_closure`, `clear_closure`, `set_balance_assertion`, `apply_statement`, any other). Record when `displace` runs
relative to the decisions that emit those changes, the order in which changes are applied, and what `applyChanges`
produces when two of them target one record in either order. Also establish what happens for: a successor key that is
itself displaced in the same or a later call (chains); two host occurrences that both list one key in `replaces`; a
key listed in `replaces` that the host read still lists; a successor key with no stored cycle.
Sufficient evidence: call order cited; for each pair, the resulting state in each order, observed by reading or a
granted reproduction.
Why: the final placement of an allocation depends on every operation that can write it in the same commit.

### M06 · H + G · Displacement over time
Directive: Establish every entry point that calls `displace`, how often it runs per call and in `replay`, whether
running it again on its own output changes anything, and how a moved key is marked so later calls skip it. Then
establish which stored shapes the current code can leave: allocations carrying `reversedAt`, `suspendedAt` or
`mergedAt` on a key already marked displaced; allocations of that kind on a key whose successor holds the attempt's
other allocations; and what the next `displace` call, the next decision and a `replay` of a stored decision each do
with every such shape.
Sufficient evidence: entry points cited; each shape marked producible (with sequence) or excluded (with guard); the
next operations traced per shape.
Why: data written before a behavior differs is read by later calls and by replay.

---

## Group 2: Allocation state and the allocation that last held a payment

### M07 · B + J · Writers of `reversedAt`, `suspendedAt`, `mergedAt`
Directive: Document the `Allocation` shape (`src/engine/types.ts` or wherever it is defined) and find every writer of
`reversedAt`, `suspendedAt` and `mergedAt`: change kinds, `applyChanges` branches, any direct construction. For each,
record the value written and its source (injected time, an event or claim date, another record), whether any writer
clears a field, and every combination of the three that some sequence of writes can leave on one allocation.
Sufficient evidence: every writer cited; the combinations enumerated, each with the producing sequence or the guard
that excludes it.
Why: every rule that classifies an allocation reads these three fields.

### M08 · I · Allocations of one attempt
Directive: For one `PaymentAttempt`, establish the rules relating its allocations: how many can lack all three fields
at once; how many can carry `suspendedAt` without `reversedAt` or `mergedAt`; whether two can carry the same
`reversedAt` or `mergedAt` value; whether one can carry both `reversedAt` and `mergedAt`, or `reversedAt` and
`suspendedAt`; which operations add a new allocation to an attempt and which modify an existing one; and how array
position, `id` order and creation order relate in states produced by `applyChanges` and in supplied inputs.
Sufficient evidence: coupling rules cited; combinations that cannot coexist with the guard; combinations that can.
Why: any rule choosing one allocation of an attempt depends on which sets of allocations can exist.

### M09 · C + B · Instants: source, format and comparison
Directive: Establish what `context/CONTRACTS.md` says about instants and what the code enforces: where injected time
enters `decide` and `replay` (parameters, environment), whether one decision writes all its instant fields with one
value, whether anything checks that a decision's instant is later than every stored instant, every format the code
accepts or produces for an instant (offsets, `Z`, fractional seconds, precision), any validator or normalizer, and
whether text comparison of two accepted instants always agrees with their time order.
Sufficient evidence: the contract text quoted with path; each entry point and validator cited, or their absence shown
with the searches; counter-examples to text order, if any exist among accepted formats.
Why: ordering allocations by instant as text is sound only under these conditions.

### M10 · B + C · Record ids: generation and text order
Directive: Document how ids of allocations, attempts, overlays and other created records are generated: provisional
forms (`@N:M` or others), stored forms, when and where a provisional id is replaced, uniqueness within a state and
across calls, and whether the same input yields the same provisional ids in a call and in its replay. Record how ids
compare as text, including multi-digit provisional parts (for example `@1:10` against `@1:2`) and provisional
against stored ids.
Sufficient evidence: generators cited; the replacement point cited or shown absent; uniqueness derived or a
counter-example.
Why: several tie rules and orders compare ids as text.

### M11 · J · Every site that classifies or chooses an allocation
Directive: Find every site that decides whether an allocation is live, suspended, ended, reversed, merged or
withdrawn, or that chooses one allocation of an attempt, by any name: `occurrenceOfAttempt` (`src/engine/relate.ts`),
the ranking, the ended/withdrawn row and `needsPlacing` in `cycleFacts` (`src/engine/combine.ts`), the live test in
`displace`, and any in `decide.ts`, `owner.ts`, `state.ts`, `replay.ts` or elsewhere. Record each site's exact test
and tie rule, then tabulate each site's answer for these allocation sets of one attempt: one live; live plus
suspended; suspended only; one allocation with both `reversedAt` and `suspendedAt`; two ended allocations with the
same instant, one also carrying `suspendedAt`; one reversed and one merged with different instants; any set whose
array order differs from `id` order.
Sufficient evidence: each site cited; the full table.
Why: sites that decide the same fact differently give different cycles for one payment.

### M12 · A · Consumers of the chosen allocation, the ended row and the needs-placing list
Directive: Find every caller of `occurrenceOfAttempt` and every consumer of `cycleFacts`' last-held ranking, its
ended/withdrawn row and its `needsPlacing` list: combined view output, the occurrences a picker offers, cards'
`occurrences`, `options` and `payments` (including cards built in `decideUnit`, `askCard` and `several()` in
`src/engine/decide.ts`), any `cycleRevisions` or `hostFingerprints` fields, and resolution in `src/engine/owner.ts`.
Follow each to what a user sees. For each, record how it handles: an ended payment with no row on any cycle; an
allocation carrying both `reversedAt` and `suspendedAt`; a chosen allocation whose occurrence is a displaced key or a
key the host read no longer lists.
Sufficient evidence: every consumer cited with its handling per case; the final output named.
Why: these outputs are where a payment's cycle and its needing-placing status become visible.

### M13 · A · From a suspended allocation to being placed
Directive: Trace how an allocation with `suspendedAt` becomes an item a user is asked to place: which occurrences
count as open or offered, on which of them the item appears, what a placing decision writes, and how the item stops
appearing. Include what the path does with an allocation that also carries `reversedAt` or `mergedAt`.
Sufficient evidence: the path in order with `path:line`; state changes; tests.
Why: the suspended-payment listing is a user-visible outcome of allocation state.

---

## Group 3: Collection order at entry points, in state and in stored contexts

### M14 · A + B · Entry-point inputs and order
Directive: For `decide` (`src/engine/decide.ts`), `replay` (`src/engine/replay.ts`) and `displace`
(`src/engine/displace.ts`), document the input shape, the place where input becomes engine state and environment, and
every collection it holds: attempts, allocations, overlays, cycles, pending manual payments, bindings, host bills and
their occurrences and payments, reported failures, the verdict's `verifiedSigners`, events, interpretations, claims,
claim amounts and identifiers, and any other. For each collection, record any sorting or keyed lookup applied today
and by what key, and the fields that could serve as a key (`id`, `occurrence`, `operationId`, `bindingId`, `revision`,
`billId`, `dueDate`, `key`, `paidOn`, `paymentId`, `observationId`, `domain`, `selector`, `eventIndex`, `meaning`,
`value`), with their types.
Sufficient evidence: every collection listed with path, existing order handling and candidate key fields.
Why: every order-dependent result starts from the order these collections arrive in.

### M15 · B · `applyChanges` and the stored decision context
Directive: Document `applyChanges` (`src/engine/state.ts`): for each change kind, where a created or modified record
lands in its collection, whether the input state is mutated or a new state returned, and how the next decision in the
same call reads the result. Document what a stored decision context holds (state, environment, input, outputs), when
it is captured relative to `applyChanges`, and how it is serialized.
Sufficient evidence: per change kind, placement cited; context capture point and serialization cited.
Why: records created in one decision are read by the next decision and stored in its context.

### M16 · J · Order-sensitive readers
Directive: Find every site in `src` whose output depends on the order of a collection: taking the first or last
element, `find`/`findLast`/index access, a reduce or map or object assignment where a later element overwrites an
earlier one, a stable sort that keeps input order on ties, or iteration whose output order is observable. Include
`amountOf`, `anyAmount` (`src/engine/relate.ts`), `statementAmount`, `unitsOf`, `compareUnits`, `amountFields`,
`withSigner`, `namesScheduled`, `namesReceived` (`src/engine/decide.ts`), `primaryClaim`, `resolveReceived`'s
reported-failure test, `resolveCorrection` (`src/engine/owner.ts`), `correctionFor`, `overlayFor`, and every other site
found. For each: the collection, the rule, any existing sort, and what its output would be if the collection arrived
in a different order.
Sufficient evidence: an enumerated list with `path:line`, stating the search patterns used.
Why: these sites are the ones whose results differ between orderings of the same records.

### M17 · C + B · `stableStringify` and digests
Directive: Document `stableStringify` (`src/core/digest.ts`): object-key ordering, treatment of `undefined`, `null`,
`NaN`, numbers, nested arrays, and non-plain values; whether two distinct records can serialize to the same text.
Find every caller of it and of any digest or fingerprint function (template digests, host fingerprints, context
digests), and state for each whether its input includes arrays in supply or append order.
Sufficient evidence: implementation cited; callers enumerated with the arrays each serializes.
Why: a total order or a digest built on serialization inherits these properties.

### M18 · H + G · Replay execution and stored contexts
Directive: Document how `replay` executes: what it reads from a stored decision (input, context, verdict, instant),
whether it recomputes and compares against stored outputs, what it does on a difference, and which tests pin the
replay promises (search the tests and `context/` for "replay"). Then establish which stored context shapes the current
code produces: arrays in supply order or `applyChanges` append order; owners and cards naming one attempt; receipts
and credits whose stored resolution names one attempt. Identify every replay output that depends on order (unit order,
provisional ids, change order, card fields, chosen amount) and what replay yields for each stored shape if inputs are
read in a different order than at decision time.
Sufficient evidence: replay path cited; the comparison step cited or shown absent; order-dependent outputs listed.
Why: decisions already stored are read back by replay under whatever rules the engine has at replay time.

### M19 · I · Overlays of one payment
Directive: Find every writer of overlays (`put_overlay` and any other), document the overlay shape (amount, date,
`failedOn`, status fields), whether two overlays of one payment can hold different amounts or dates, and how
`correctionFor` and `overlayFor` combine several overlays of one payment. Record which overlay writes are persisted
outside the engine (S6 or other) and whether anything outside the engine checks them.
Sufficient evidence: writers enumerated; the coupling rules cited; combinations that can and cannot coexist.
Why: readers that combine several overlays rely on how those overlays relate.

### M20 · A · From events to decided units
Directive: Trace how events, interpretations and claims become units (`unitsOf`, `compareUnits`, the kind rank, the
unit key `${eventIndex}:${kind}`), the order in which units are decided, how a unit with no claim (an event several
bills or none could own) obtains its date and position, and what downstream depends on unit order: the state each unit
reads, provisional ids, stored context per unit, card order and content. Include the kind rank table and how
`failed`, `returned` and `cancelled` claims of one interpretation are ordered.
Sufficient evidence: the path cited; the rank table; the order rule with its tie handling; tests.
Why: the deciding order of units sets which state each later unit sees.

---

## Group 4: The amount a claim is about

### M21 · B · Claim amounts and meanings
Directive: Document the claim shape: its kinds, the amounts array element (meaning, value, locator, template digest,
any usability flag), the full set of meanings, and identifiers. For each claim kind, find which producers (built-in
patterns, rules, parser output, test fixtures) can emit which meanings, which kinds can carry several amounts, and
which combinations of meanings one claim can carry. Find where "usable" is decided.
Sufficient evidence: types cited; producers enumerated per kind and meaning; the usability test cited.
Why: every amount reader chooses among the amounts a claim can carry.

### M22 · J + A · Every reader of a claim's amount
Directive: Find every reader of a claim's amount: `amountOf`, `anyAmount`, `statementAmount`, `amountFields`,
`withSigner`, `namesScheduled`, `namesReceived`, `resolveReceived`'s reported-failure test, `resolveCorrection`, and
any other. For each, record the meanings it accepts and in what order, the claim kinds it is called for, and its
output (a card's amount, the recorded locator and template digest, a match result), followed to the final consumer.
Tabulate, for each claim kind and each pair of meanings it can carry, which amount each reader picks today.
Sufficient evidence: readers enumerated with `path:line`; the full table.
Why: readers that pick different amounts from one claim show and match different figures for one email.

### M23 · A · Statement amount and its destinations
Directive: Trace how `statementAmount` chooses the amount for a statement claim per bill: which meanings it considers
(statement balance, minimum or amount due, past due, any other), how a bill's tracking setting (statement balance or
minimum) is represented and read, and where the chosen amount goes (`expected`, minimum due, the recorded locator,
cards). Include what a minimum-due target does when a claim carries both a statement balance and an amount due.
Sufficient evidence: the function and every destination cited; tests per bill setting.
Why: the statement amount feeds the cycle's balance and the recorded evidence.

---

## Group 5: Credit resolution

### M24 · A · `resolveCredit` end to end
Directive: Trace `resolveCredit` (`src/engine/owner.ts`) step by step: what "accepted" means for an attempt, the
confirmation-number test and the amount-within-watch-period test, the order attempts are tried in, what happens when a
matching attempt has no occurrence, the fallback to the user's entries, every owner kind it can return, and the cards
its result leads to.
Sufficient evidence: each step cited in order; tests per step.
Why: the credit's owner sets which payments its card names.

### M25 · C + B · `watchEnds`
Directive: Document `watchEnds` (`src/engine/relate.ts`): inputs, the period it computes, boundary inclusivity, how
dates are compared, and every caller.
Sufficient evidence: implementation and callers cited; boundary tests.
Why: credit matching by amount depends on this boundary.

### M26 · B + A · Owner kinds and their consumers
Directive: Document the owner union (`existing_attempt`, `owner`, `candidates` and any other) with all fields
(`paymentId`, `paymentIds`, `attemptIds`, `options`, occurrence). Find every producer of each kind and every consumer:
`matchesPayment` in the credit facts (`src/engine/decide.ts`), card builders (including `refund_matches` and the other
`askCard` cards), the combined view, any revision or fingerprint stamping. For each consumer, record how it handles
`attemptIds` of length 0, 1 and more than 1, and an owner of kind `owner` produced from a credit, followed to the final
consumer.
Sufficient evidence: union cited; producers and consumers enumerated with handling per case.
Why: an owner shape a consumer was not written for may be dropped, misread or shown wrongly.

### M27 · I + D · Confirmation numbers and outcomes sharing an attempt
Directive: Establish where confirmation numbers are stored on attempts and claims, whether one number can name several
attempts, and how a number match is tested (exact, normalized). Then, for one attempt, find every other outcome that
can be decided in the same event or call as a credit naming it (receipt, return, failure, correction, another credit)
and how their resolutions interact.
Sufficient evidence: fields and tests cited; interactions enumerated.
Why: which attempts a credit can name depends on how numbers and other outcomes relate.

---

## Group 6: Evidence input validation

### M28 · B + C · Event input shape and existing validation
Directive: Document the event input: `eventIndex`, interpretations, bindings, claims. Find where the shape is defined,
produced and validated (schemas, parser output types, checks in `decide`, `replay`, a seam), and whether anything
today prevents two claims of one kind in one interpretation, or two events with one `eventIndex`. Record how
per-event resolution and per-unit state are keyed (by `eventIndex`, by `${eventIndex}:${kind}`, other) and what
happens to each record when two inputs share a key.
Sufficient evidence: definitions and checks cited; per-key collision behavior traced.
Why: inputs sharing a key interact with every structure keyed by it.

### M29 · A + J · Callers of `decide` and `replay`, errors and the seam
Directive: Find every caller of `decide` and `replay` in `src` (and in test helpers), what each does when the call
throws, and every error `decide` and `replay` throw today with its type. Establish whether a seam exists that answers
`{ kind: 'ignored', reason: ... }`: where it is, its reasons, the order of its checks, and where its contract is stated
in `context/`. Find any other site that decides an email is malformed or ignorable.
Sufficient evidence: callers and error handling cited; the seam cited or its absence shown with the searches; contract
text located.
Why: a refusal reaches the user only through these callers.

### M30 · G + H · Stored inputs with repeated keys
Directive: Establish whether the current code can store a decision whose input holds two claims of one kind in one
interpretation, or two events with one `eventIndex`, and what `replay` of such a stored decision does today, including
how replay's callers handle an error.
Sufficient evidence: producibility shown by sequence or excluded by guard; replay behavior traced.
Why: stored decisions are replayed under the engine's current input rules.

---

## Group 7: Statement outcome, balance assertion and closures

### M31 · A · `statementChanges` end to end
Directive: Trace `statementChanges` (`src/engine/decide.ts`): its inputs; the gate `olderThanBalance` (exactly what it
compares: a stored assertion's `statementDate`, a closure's `closedAsOf`, `expected`'s statement date, any other, and
whether equal dates pass); `statementDateOf`; every branch that writes `expected`, minimum due, `apply_statement`,
`set_closure` (`nothing_due`, `settled_per_statement`, with or without `asOf`), `clear_closure` and `end_hold`; how
earlier open cycles are chosen and handled for a past-due amount; and how `earlier_open` cards arise. Include dated
and undated statements, $0.00 and above.
Sufficient evidence: a table of conditions → emitted changes, every row cited; tests per row.
Why: every statement-driven change to a cycle's balance and closure comes from these branches.

### M32 · B · Balance and closure change kinds
Directive: Document `set_balance_assertion`, `set_closure`, `clear_closure`, `apply_statement` and `end_hold`
(`src/engine/types.ts`) and their application in `src/engine/state.ts`: fields written and left (does
`set_balance_assertion` touch the closure, `expected`, minimum due, holds, statement date, revision; does `set_closure`
or `clear_closure` touch the assertion), and what each does when applied twice or over existing state. Find every
other emitter of each kind.
Sufficient evidence: field-by-field before → after per kind; emitters enumerated.
Why: a cycle's state after a statement is the composition of these kinds.

### M33 · D · Every writer of a cycle's balance and closure
Directive: For one cycle (occurrence), find every operation that can change what the combined view reads as owed or
closed: writers of `balanceAssertion`, of each closure type (statement, past-due, the user's own closures, any other),
of `expected` and minimum due, and of holds. Record their entry points, how a user's closure is represented, whether
any statement or past-due path can overwrite or clear it, and the order of these writes within one decision and one
call.
Sufficient evidence: writers enumerated with entry points; ordering cited.
Why: the outcome a user sees for a cycle can be changed by each of these.

### M34 · A + B · `combineFacts` balance branch
Directive: Document the balance branch of `combineFacts` (`src/engine/combine.ts`): the exact formula; which payments
it adds back and which it subtracts (by which dates: `paidOn`, an overlay's `failedOn`, an attempt's `endedOn`, any
other, and on which side of the assertion date each boundary falls); how it finds a payment's cycle (allocation
occurrence, host listing); how it reads each closure type against an assertion, and the precedence when both, either
or neither exist; and its outputs (remaining amount, status, rows) up to the user. Answer for: a closure only; an
assertion only (including $0.00); both; a return dated before, on, and after the assertion or closure date.
Sufficient evidence: formula and precedence cited; the cases tabulated; tests.
Why: whether a cycle reads as owing depends on this branch.

### M35 · C + A · Evaluating a hypothetical state
Directive: Establish how `correctionFacts` builds and reads a hypothetical state with `applyChanges` today: what it
constructs, whether `applyChanges` leaves its input unchanged, what environment and time the combined view needs, and
whether `combineFacts` can run on a state with a closure removed and an assertion added inside one decision without
affecting the decision's state or stored context.
Sufficient evidence: `correctionFacts` and `applyChanges` cited; purity shown or a mutation found.
Why: reading a cycle under an assumed change relies on this mechanism.

### M36 · A + D · Holds and reminders
Directive: Trace what `end_hold` ends, who reads holds (reminders, notifications, cards), and what the final consumer
shows or sends for: a cycle with a $0.00 assertion and no closure and no ended hold; a cycle whose closure was cleared
and which holds an assertion; a cycle closed `nothing_due` or `settled_per_statement` with an ended hold.
Sufficient evidence: the hold path cited to the final consumer; per case, the output.
Why: whether a reminder is held or sent follows the cycle's closure and holds.

### M37 · G + H · Stored cycle shapes and arrival order
Directive: Establish which stored cycle shapes the current code can leave: an assertion and a closure together; a
closure without an assertion; an assertion older than the cycle's latest statement date; a `nothing_due` closure with
and without `closedAsOf`; a `settled_per_statement` closure on an earlier cycle. For each, trace what the current code
does with: a later statement that is older, of the same date, or newer, at $0.00 or above, with the same or a
different amount; a return dated before or after a statement, read before or after that statement; and the same
statement processed again.
Sufficient evidence: each shape producible (sequence) or excluded (guard); the follow-on behavior per case, read or
reproduced.
Why: cycles already stored meet every later statement and return.

### M38 · J · Other deciders of a cycle's balance date and settled state
Directive: Find every site, by any name, that compares a statement's date with a cycle's assertion or closure, decides
the date a cycle's balance rests on, or reads a closure as settled or as a balance: `olderThanBalance` and any other.
Record each test and whether the tests agree for every combination of assertion, closure type and dates.
Sufficient evidence: sites enumerated with tests; disagreements listed.
Why: one fact decided differently in several places gives inconsistent cycle states.

### M39 · A + J · Readers of `expected`, minimum due and statement date
Directive: Find every reader of a cycle's `expected`, minimum due and statement date (and any field `apply_statement`
writes), followed to the final consumer (combined view, card targets, reminders), and record what each shows when a
statement writes `apply_statement` alone without `expected` or minimum due.
Sufficient evidence: readers enumerated with their outputs.
Why: these fields feed the amount a user is told is due.

---

## Missions that unblock the most others

- M01 (`displace`) and M02 (`reallocate`, `move_cycle_state`): the base for M04 to M06.
- M07 and M08 (allocation fields and their combinations): the base for M11 to M13 and for M04.
- M14, M15 and M16 (entry points, `applyChanges`, order-sensitive readers): the base for M17 to M20 and M22.
- M31 and M34 (`statementChanges`, the balance branch): the base for M33 and M35 to M39.
- M10 (ids) and M09 (instants): used by every tie rule in Groups 2 and 3.
