# Engine allocation state, collection order, owner resolution, cards, input checks and statement balance

The emailPayments engine (`src/engine/`) turns email events into resolutions, changes and cards over engine state
holding attempts, allocations, overlays, cycles and host reads, and can replay stored decisions. These missions trace
how allocations and their lifecycle fields are written and read, how collection order reaches outputs, how receipts and
credits are resolved to attempts, how cards list occurrences, how interpretations are checked, how statements set what a
cycle owes, and how stored decisions are replayed.

Repository roots and the command grant are in the dispatch's `CONTEXT.md`. Paths below are relative to the module
source repository (`src/`, `context/`) unless they name the design copies (`FEAT-001-design-08_HANDOFF.md`,
`FEAT-001-design-04_DECISIONS.md`, `FEAT-001-S3-DESIGN-NOTES.md`).

For every mission: cite each statement about code as `path:line` with what is there; say how far each claim reaches
(observed, enumerated, derived, excluded, unresolved); end with a coverage line listing the directories, globs, searches
and registrations read. A named file is a starting point, not the only place the behavior can live.

---

## Group A: Allocation records, their lifecycle fields and their readers

### A-M01 · B · contract
**Directive.** Document the exact shape of `Allocation` and every change kind that writes an allocation: every field
with optionality and meaning, in particular `occurrence`, `reversedAt`, `suspendedAt` and `mergedAt` (what event or
operation each records, and for `mergedAt`, what the allocation is merged with and whether a counterpart record exists
on another occurrence or attempt). For the `reallocate` change (`src/engine/types.ts`, applied in `applyChanges`,
`src/engine/state.ts`), record exactly what its application reads and writes: every field set, cleared or recomputed;
any cycle state, revision, index or other record it touches; any check that can reject or skip it. List every other
place a `reallocate` change is produced, interpreted, serialized, digested or validated.
**Sufficient evidence.** Field table with `path:line`; the full application code path for `reallocate` with every
write; a list of producers and interpreters with tests that pin them.
**Why.** What re-keying an allocation does beyond its `occurrence` decides what any re-key operation carries with it.

### A-M02 · D, I · outcome writers and joint consistency
**Directive.** For one allocation identity, find every operation that sets, clears or overwrites `reversedAt`,
`suspendedAt` or `mergedAt`, whatever record or path it writes, with its entry point and the source of the value
written. Establish which combinations of the three fields can coexist on one allocation and in which orders they can be
set, and whether any of them is ever cleared. For one attempt, establish how many allocations it can have at once, how
many of them can carry none of the three fields at the same time, how many can carry `suspendedAt` alone, and whether
its allocations can sit on different occurrences.
**Sufficient evidence.** Writer list with `path:line` and entry points; a combination table (each subset of the three
fields, and each multiplicity per attempt) marked producible with the operation sequence that produces it, or not
producible with the reason.
**Why.** Any rule that ranks or classifies an attempt's allocations is only as complete as the combinations that exist.

### A-M03 · C · assumption
**Directive.** Establish the source and textual format of the values written to `reversedAt`, `mergedAt` and
`suspendedAt`: system clock, injected time or input data; time zone or offset, precision and representation. Establish
whether comparing two such values as text agrees with their chronological order for every format the code can produce.
Establish whether anything in `src/` constrains the instants one store receives across calls to be non-decreasing, and
what `context/` and the design copies assign to slice S6 about injected time and record instants.
**Sufficient evidence.** Each writer's value source with `path:line`; format examples from code or tests; a
reproduction or derivation of text-versus-chronological order; the cited contract text for S6, or `trail cold`.
**Why.** Ordering by these instants as text holds only under specific format and monotonicity conditions.

### A-M04 · J · other deciders
**Directive.** Find every site that classifies an allocation by `reversedAt`, `suspendedAt` or `mergedAt`, or that
selects, ranks or filters an attempt's allocations, however named. Start from, but do not stop at, `occurrenceOfAttempt`
(`src/engine/relate.ts`), `cycleFacts` (`src/engine/combine.ts`: its ranking of an attempt's allocations, its row for an
ended or withdrawn payment, `needsPlacing`) and the test `displace` (`src/engine/displace.ts`) applies to allocations.
For each site record its exact test, its tie-break, whether its result depends on array position, and its result for
every combination A-M02 lists as producible.
**Sufficient evidence.** Site list with `path:line`; a combination × site table; where two sites give different answers
for the same allocations, the inputs that show it.
**Why.** The same fact decided in several places can disagree for some inputs.

### A-M05 · A · path trace
**Directive.** Trace every output of `occurrenceOfAttempt` (all callers) and of `cycleFacts` (the ranking, the ended or
withdrawn row, `needsPlacing`) to its final consumer: the combined view, the placing picker, cards, decision outputs or
whatever else is reached. Locate where the set of open occurrences the picker offers is determined and how
`needsPlacing` feeds it. For each consumer, record what it does with: an allocation carrying `suspendedAt` and
`reversedAt` together; an allocation carrying `suspendedAt` and `mergedAt`; an attempt whose allocations sit on
different occurrences; an attempt with no allocation free of all three fields; an attempt whose allocations appear in a
different array order.
**Sufficient evidence.** Each path in order with `path:line` to the final consumer; per-case behavior; tests pinning it.
**Why.** Which allocation is treated as holding a payment, and which are listed for placing, reaches user-visible rows and
the picker.

### A-M06 · A · path trace
**Directive.** Trace `displace` (`src/engine/displace.ts`) from its input to its returned changes when a host occurrence
lists a key in `replaces`: which cycles count as displaced; which allocations of the displaced key receive `reallocate`
and by what test; what `move_cycle_state` carries and how `applyChanges` applies it; the order of the emitted changes and
whether the applied result depends on that order; what remains stored under the displaced key afterwards (cycle state,
allocations of each lifecycle). Cover chains and conflicts: a successor key that is itself later replaced, a key listed
in `replaces` by more than one host occurrence, a replacement cycle back to an earlier key, and a displaced key that
reappears in a later host read.
**Sufficient evidence.** The path with `path:line`; a before/after state table for one displacement holding allocations
of every lifecycle combination; each chain or conflict case traced or reproduced; tests.
**Why.** What a lineage move leaves behind and where it puts each allocation decides what both keys show afterwards.

### A-M07 · A, J · path trace and other deciders
**Directive.** Find every reader that groups, counts, sums or filters allocations by `occurrence`: counted payments,
`owedCents`, any balance computed as of a statement (and how a return dated after the statement enters it, if it does), ended rows,
staleness, cards and any other. For each, record how it treats allocations carrying `reversedAt`, `suspendedAt` or
`mergedAt`, and whether it compares an allocation-derived date or amount with a field specific to the cycle it reads
(statement date, balance assertion, due date, `expected`). Follow each to its final consumer.
**Sufficient evidence.** Reader table with `path:line`, the field tests each applies and the cycle fields it compares
against; final consumer per reader.
**Why.** The occurrence an ended or suspended allocation sits on can change the figures and rows of the cycle that reads
it.

### A-M08 · D · outcome writers
**Directive.** For one allocation and for one cycle key, find every operation that writes `Allocation.occurrence` or a
`CycleState` (creation, placing, re-keying, `move_cycle_state`, merging, removal), with entry points. Within one
decision's change list, establish how the final state depends on the order of changes that touch the same allocation or
key, and whether any two such changes can appear in the same list.
**Sufficient evidence.** Writer list with `path:line`; for each pair that can co-occur, the applied result in both orders
(read or reproduced).
**Why.** Several operations competing for one allocation or key can make the result depend on emission order.

---

## Group B: Collection order, identifiers and order-sensitive readers

### B-M01 · A, H · path trace and execution model
**Directive.** Trace `decide` (`src/engine/decide.ts`), `replay` (`src/engine/replay.ts`) and `displace`
(`src/engine/displace.ts`) from their inputs to engine state and environment: every collection built, any sort, filter
or de-duplication applied, and the order in which decisions (units) run within one call. Document how `applyChanges`
(`src/engine/state.ts`) adds, replaces and removes records in each collection (position of added records; in-place or
appended replacement). Establish how the state a later decision in the same call reads, and the state stored in each
decision's context, are formed.
**Sufficient evidence.** Each path with `path:line`; per collection, the order it has at each stage; tests that pin
order.
**Why.** Every order-sensitive reader inherits whatever order these stages produce.

### B-M02 · J · other deciders
**Directive.** In `src/engine/` and any other `src/` consumer of engine state, find every read whose result depends on
element order: first or last element, `find`/`findIndex`, a reduce or loop where a later element overwrites an earlier
one, a Map or object built from an array with key collisions, a sort with ties, and any iteration that emits outputs in
order. Include `amountOf` and `anyAmount` (`src/engine/relate.ts`), `statementAmount`, `unitsOf` and `compareUnits`
(`src/engine/decide.ts`), `primaryClaim` (`src/engine/owner.ts`), `correctionFor` and `overlayFor`. For each record the
collection, the rule, what supplies the order, and whether the result (including the order of anything stored or
emitted) differs when the collection's order differs.
**Sufficient evidence.** A table with `path:line` for every site; the search patterns used in the coverage line.
**Why.** Any such read makes an output depend on arrival or storage order.

### B-M03 · B, C · contract and assumption
**Directive.** For each collection and key: attempts, allocations and overlays (`id`); cycles (`occurrence`); pending
manual payments (`operationId`); bindings (`bindingId`, `revision`); host bills (`billId`); host occurrences
(`dueDate`, `key`); host payments (`paidOn`, `paymentId`); reported failures; the verdict's `verifiedSigners`
(`domain`, `selector`); events (`eventIndex`); an interpretation's claims; a claim's amounts (`meaning`) and identifiers
(`meaning`, `value`). Establish whether code or contracts guarantee the key is unique within the collection, where
duplicates can enter, and what the store keys records by. Document provisional ids of the form `@N:M`: generator, how
N and M are chosen, whether the same input yields the same provisional ids within a call and in its replay, when and how
they become stored ids, and how text comparison orders provisional ids among themselves (including multi-digit N or M)
and against stored ids.
**Sufficient evidence.** Per collection: uniqueness guaranteed (with `path:line` or contract citation), not guaranteed
(with a producing input), or unresolved; provisional-id generator code; text-order examples read or reproduced.
**Why.** A total order by key exists only where keys are unique and compare consistently.

### B-M04 · B · contract
**Directive.** Document `stableStringify` (`src/core/digest.ts`): key ordering, arrays, `undefined`, `null`, numbers
(including `-0`, `NaN`, large integers), nested objects, non-plain values. Establish whether values that compare equal
always serialize identically, and list every current caller and what it serializes.
**Sufficient evidence.** The function read in full with `path:line`; cases read or reproduced; caller list.
**Why.** A serialization used as an ordering or identity key must be deterministic for every value it receives.

### B-M05 · B, A, J · contract, trace, other deciders
**Directive.** Document the shape of a claim's amounts (each `meaning`, what makes an amount usable) and which amount
combinations producers and tests emit for each claim kind, in particular statement claims carrying both a statement
balance and a minimum. List every call site of `amountOf` and `anyAmount` with the `meanings` argument it passes, in
order. Trace how a statement claim's amount becomes `expected` for a card tracked by its statement balance, and find
every other site that decides which amount a statement stands for.
**Sufficient evidence.** Shape with `path:line`; call-site table with arguments; the statement-amount path to `expected`;
producing inputs where a claim carries several amounts of one or several meanings.
**Why.** Which amount is read from a claim with several decides what a bill is expected to be.

### B-M06 · A · path trace
**Directive.** Document how `unitsOf` builds units from events, interpretations and claims, the kind rank table, how
`compareUnits` orders units within one rank, and how unit order changes outputs (which decision runs first and what
state later units see). Trace one interpretation holding a `failed` and a `returned` claim with different
`effectiveDate`s, and claims of equal rank with different `effectiveDate`s, through to their resolutions. Document the
format of `effectiveDate` and how it is compared.
**Sufficient evidence.** Code with `path:line`; traced or reproduced outputs for the named cases in each supply order.
**Why.** Unit order decides which claim sees the state another claim wrote.

### B-M07 · B, I · contract and joint consistency
**Directive.** Document overlay records, the `put_overlay` change, its application, and the rules of `correctionFor` and
`overlayFor`. Establish whether overlays of one payment can disagree on amount or date: every writer, and whether
`applyChanges` or other code keeps them agreeing. Establish what `context/` and the design copies assign to slice S6
about persisting `put_overlay`.
**Sufficient evidence.** Code with `path:line`; producing inputs for any disagreement, or the invariant that excludes it;
cited S6 text or `trail cold`.
**Why.** Rules that read "the last overlay carrying a field" depend on overlay order unless overlays agree.

### B-M08 · D · outcome writers
**Directive.** Find what produces the inputs to `decide`, `replay` and `displace` in `src/` (seam, store adapters, test
fixtures) and whether any of them orders the arrays it supplies. Find any code outside the engine that relies on the
order of arrays in decision outputs or stored contexts (digests, equality checks, display).
**Sufficient evidence.** Producer and consumer list with `path:line`; for each, whether order is imposed or relied on.
**Why.** Order can be supplied or relied on outside the engine.

---

## Group C: Resolving receipts and credits to attempts

### C-M01 · A · path trace
**Directive.** Trace `resolveReceived` (`src/engine/owner.ts`) from a received claim to its resolution: every step in
order (including the undone-payment test, the confirmation-number test, the same-payment test on accepted and scheduled
attempts, the failed-attempt test and the reported-failure test), each step's tests (amount, date window, numbers and
identifiers, lifecycle), the order in which candidate attempts are scanned, tie-breaks, early exits, and the exact
resolution shape returned (relation, the fields naming attempts, owner kind).
**Sufficient evidence.** The ordered step list with `path:line`; per step, its tests and exits; the tests pinning each
step.
**Why.** Step order and first-match scans decide which attempt a receipt is tied to.

### C-M02 · B · contract
**Directive.** Document `PaymentAttempt.lifecycle`: every value, every transition and its writer, and every predicate in
`src/` that treats a value as live, ended, undone or withdrawn. Document `PaymentAttempt.endedOn`: which lifecycles set
it, optionality, format, and every reader.
**Sufficient evidence.** Value and transition table with `path:line`; predicate list; `endedOn` writers and readers.
**Why.** Tests on lifecycle and end dates decide which attempts any resolution step considers.

### C-M03 · B · contract
**Directive.** Document `samePaymentAsAttempt` and `watchEnds` (`src/engine/relate.ts`): inputs, rules, and every caller.
Establish whether either depends on the attempt's lifecycle, its allocations or its occurrence.
**Sufficient evidence.** Both functions with `path:line`; caller list.
**Why.** Resolution steps that match by amount and date rely on these helpers.

### C-M04 · A · path trace
**Directive.** Establish where `EngineState.reportedFailures` entries come from, when they are added and removed, and
their shape (including the claim `effectiveDate`). Trace how `resolveReceived` assembles fitting failures from the
candidate's own claims, the email's other events' claims and `EngineState.reportedFailures`, and whether one failure can
appear in more than one of these sources.
**Sufficient evidence.** Writers and removers with `path:line`; the assembly code; producing inputs for any duplicate.
**Why.** The set of failures a receipt is compared with depends on these sources.

### C-M05 · A · path trace
**Directive.** Trace `resolveCredit` (`src/engine/owner.ts`) from a credit claim to its resolution: the accepted-attempt
test (by number, and by amount within the watch period), scan order, how the code determines whether an attempt has an
occurrence and what an attempt without one means, the fallback to the user's entries, the resolution shape, and how the
resolution's cycle is chosen.
**Sufficient evidence.** The path with `path:line`; the occurrence test; tests.
**Why.** The credit path's scan order and occurrence test decide which payment a credit is tied to.

### C-M06 · A, B · path trace and contract
**Directive.** For every relation value `resolveReceived` and `resolveCredit` can return (including `other_accepted`,
`failed_on_or_before` and `failed_after`) and every field that names attempts (including `attemptIds`), trace every
consumer to the final card or change. For each consumer record what it does when the resolution names zero, one or
several attempts; attempts of mixed lifecycles (a withdrawn and a live one; a failed and a cancelled one); or only
reported failures and no attempt. Establish whether and how a receipt dated on or before a failure is kept as evidence during the
watch period, and whether and how the code stops a different email about an undone payment from recording that payment
again.
**Sufficient evidence.** Consumer paths with `path:line` to the final card or change; per-case behavior read or
reproduced.
**Why.** A resolution's shape is only safe where every consumer handles every value it can carry.

### C-M07 · J · other deciders
**Directive.** Find every other site in `src/` that decides which attempt or payment an email claim belongs to, or how a
receipt relates to a failure, however named (for example in `src/engine/decide.ts`, `src/engine/combine.ts`,
`src/engine/displace.ts`). Compare each site's tests with those of `resolveReceived` and `resolveCredit` for the same
inputs.
**Sufficient evidence.** Site list with `path:line`; inputs where sites disagree, if any.
**Why.** Ownership decided in several places can diverge.

---

## Group D: Cards, proposals and the occurrences they list

### D-M01 · B · contract
**Directive.** Document every card kind (reconcile, review, and `askCard`'s kinds including `another_payment_email`,
`receipt_differs`, `receipt_after_return`, `refund_matches`), with fields `occurrences`, `options`, `cycleRevisions`,
`hostFingerprints`; the proposal and its `candidates`; owner kinds including `candidates`; link values including
`several`. Record producers, validators and serialization for each.
**Sufficient evidence.** Type definitions with `path:line`; producers and validators.
**Why.** The shape bounds what a card can carry and what readers expect.

### D-M02 · A · path trace
**Directive.** Trace card construction in `decideUnit` and `askCard` (`src/engine/decide.ts`): how `occurrences` is
computed for each card kind; how an owner of kind `candidates` and a link of `several` arise; what proposal `candidates`
and card `options` contain; ordering and duplicates. Find every other producer of an occurrence list or candidate set
shown to the user (for example the placing picker) and compare how each is built.
**Sufficient evidence.** Construction code with `path:line` per card kind; tests; the comparison.
**Why.** Which occurrences a card lists decides which cycles it is tied to.

### D-M03 · A · path trace
**Directive.** Find every reader of a card's `occurrences` and `options` and of a proposal's `candidates`: staleness
checks, answer application, display, storage. Locate where per-occurrence `cycleRevisions` and `hostFingerprints` are
stamped and compared, in `src/` or as an obligation `context/` or the design copies assign to slice S6 (cite the text
of DD-23 where it is). For each reader record behavior when `occurrences` has several entries, includes a key absent from
the current host read whose `CycleState` is still stored, or when `options` covers several occurrences.
**Sufficient evidence.** Reader paths with `path:line` to the final consumer; the stamping and comparison sites or the
cited obligation; per-case behavior.
**Why.** Staleness and answers are computed over the occurrences a card lists.

### D-M04 · C · assumption
**Directive.** Establish the shape of the host read (bills, occurrences, payments, `replaces`) and whether one user
payment can be listed under more than one occurrence, in code, contracts or tests. Establish what a host fingerprint is,
how it is produced and for which occurrences.
**Sufficient evidence.** Shape with `path:line` or contract citation; any input listing a payment twice, or the
invariant excluding it.
**Why.** Mapping a user payment to one occurrence depends on how the host read lists payments.

### D-M05 · F · container lifecycle
**Directive.** Walk one cycle key's `CycleState` through: absent → created → listed in the host read → displaced or no
longer listed → retained or removed → recreated. For each state, record what every reader (cards, allocations, combined
view, staleness, picker) sees, and whether anything removes a `CycleState` whose key the host read no longer lists.
**Sufficient evidence.** Each transition with `path:line`; reader behavior per state.
**Why.** Records can keep referring to a key after the host read stops listing it.

---

## Group E: Interpretation checks and the ignored-email seam

### E-M01 · B, A · contract and path trace
**Directive.** Document the input shape: events, `eventIndex`, interpretations, claims and claim kinds. List every
existing validation of that input in `decide`, `replay` or elsewhere in `src/`, what each rejects and how (throw, return,
skip). Document the unit key `${eventIndex}:${kind}`: every use (maps, de-duplication, decision records, card or
proposal ids, stored contexts), and what happens today when two units share a key.
**Sufficient evidence.** Shape and validations with `path:line`; unit-key uses; the shared-key case read or reproduced.
**Why.** A collision of unit keys reaches every structure keyed by them.

### E-M02 · C, B · assumption and contract
**Directive.** Locate the seam that calls `decide`, in `src/` or as specified in `context/` and the design copies.
Locate the contract (identified in the design documents as C6) that defines the answer
`{ kind: 'ignored', reason: 'malformed_evidence' }`: when it says the seam answers it, every listed reason, and what in
`src/` implements any of it.
**Sufficient evidence.** Cited contract text; implementing code with `path:line`, or `trail cold` with the searches.
**Why.** An input check must be reachable from the seam the contract names.

### E-M03 · A · path trace
**Directive.** Find every caller of `decide` and `replay` and trace how an error thrown by either propagates to its final
consumer (seam, store, background task, test harness). Record any errors `decide` and `replay` already throw, their
types and messages, and whether any caller catches them.
**Sufficient evidence.** Caller paths with `path:line`; existing throws.
**Why.** A thrown error lands wherever its callers send it.

### E-M04 · I · joint consistency
**Directive.** Establish how several interpretations of one event are represented and decided (one chosen, or all), and
how claims of one kind in different events, and in different interpretations of one event, receive unit keys and are
decided.
**Sufficient evidence.** Code with `path:line`; traced or reproduced cases.
**Why.** Which inputs share a unit key depends on how events and interpretations are flattened.

---

## Group F: Statements and the balance a cycle owes

### F-M01 · A · path trace
**Directive.** Trace `statementChanges` (`src/engine/decide.ts`) from a statement claim to its `apply_statement` change:
`olderThanBalance` and `statementDateOf`, when `expected` is written, everything else the change carries, and the date
formats and comparisons used. Document the `apply_statement` change type (`src/engine/types.ts`) and its application
(`src/engine/state.ts`).
**Sufficient evidence.** The path with `path:line`; the change's fields and applied writes; tests.
**Why.** This path decides what a statement writes to a cycle.

### F-M02 · D · outcome writers
**Directive.** For one cycle's `balanceAssertion`, find every operation that sets, replaces or removes it, its shape
(including `statementDate`), entry points, and what `olderThanBalance` compares a statement against. Find every other
writer of the cycle's `expected` and `owedCents`.
**Sufficient evidence.** Writer list with `path:line`; the comparison inputs.
**Why.** Several writers can change what a cycle owes.

### F-M03 · A · path trace
**Directive.** Trace the combined view (in `src/engine/combine.ts` or wherever it lives) step by step, with and without
a stored `balanceAssertion`: where the owed amount comes from (`expected`, `owedCents`, counted payments, returns dated
after the statement), and every consumer of the result to its final consumer. Establish whether and where a $0.00 statement
closes a cycle.
**Sufficient evidence.** Each step with `path:line`; consumers; the closing path.
**Why.** The branch the combined view takes decides the figure a user sees.

### F-M04 · A · path trace
**Directive.** Trace what each of these produces today, from claim to applied state and combined view: the same
statement processed twice; a statement dated the same day as a stored assertion; a statement dated before it; a statement
dated after it.
**Sufficient evidence.** Read or reproduced outputs per case with `path:line`; tests.
**Why.** Repeated and out-of-order statements must reach a defined state.

---

## Group G: Decision records, replay and stored shapes

### G-M01 · H · producer execution model
**Directive.** Document how `replay` (`src/engine/replay.ts`) executes: what it reads from stored records (inputs,
contexts, changes, verdicts), whether it recomputes decisions and compares them with stored outputs, what it compares
(bytes, digest, structure) and what it does on a mismatch. Locate the "Three replay promises" in `context/specs/`
(04) and map each promise to the code that meets it, or record its absence.
**Sufficient evidence.** Replay phases with `path:line`; the promise-to-code map.
**Why.** Every change to decided outputs or stored contexts meets replay.

### G-M02 · G · already-issued state
**Directive.** For decision records, stored contexts, change lists (`reallocate`, `move_cycle_state`, `apply_statement`,
`put_overlay`), cards and `CycleState`: establish their serialized shapes, where they are persisted (in `src/` or as an
obligation of a later slice), any version or schema field, and whether stored data exists anywhere the researcher can
read (fixtures, snapshots, test data). For each shape, state whether it is observed in a readable store or only
producible. Record what current code does when it reads a record whose arrays are in a different order, an
`apply_statement` change lacking an optional field, or a card listing one occurrence.
**Sufficient evidence.** Shapes with `path:line`; observed versus producible per shape; reader behavior per case.
**Why.** Existing or producible records meet whatever readers come later.

### G-M03 · H · producer execution model
**Directive.** Find every digest or fingerprint computed over decision contexts, inputs, cards or state (callers of
`src/core/digest.ts` and any other), what each covers, whether array order or an added optional field changes it, and
who compares it.
**Sufficient evidence.** Site list with `path:line`; per digest, its inputs and comparers.
**Why.** A digest over ordered data changes when order or shape changes.

---

## Missions that unblock the most others

- **A-M01** and **A-M02**: the allocation shape and the producible field combinations are inputs to A-M04, A-M05,
  A-M06, A-M07 and D-M02.
- **B-M01** and **B-M03**: how order is formed and whether keys are unique bound every order question in Group B and the
  tie-breaks in Groups A and C.
- **C-M01** and **C-M02**: the step order and lifecycle predicates are inputs to C-M04 through C-M07 and D-M02.
- **G-M01**: replay's execution model decides how every stored-shape question in G-M02 and G-M03 matters.
