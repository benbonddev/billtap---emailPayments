# Engine collection order, element choice and the record keys beneath them

The engine under `src/engine` reads collections from its input, its environment, `EngineState` and stored decision
contexts, and many of its functions pick one element (an event, claim, amount, identifier, signer, overlay, allocation,
host payment) or build an output array from them. These missions document every place where collection order or element
choice shapes a result, the shapes, keys and comparability of the records involved, and how input, state and decision
contexts flow through `decide`, `replay`, `displace` and `applyChanges` to every consumer.

Repository roots and revision are in `CONTEXT.md`. Every answer ends with a coverage line (directories, globs, searches
and history read) and states its reach as observed, enumerated, derived, excluded or unresolved.

## Group 1: Record shapes, keys and comparability

### M01 (B · contract) Element keys of every engine collection

- **Directive.** Enumerate every collection-valued field (arrays, `Map`, `Set`, and objects iterated with
  `Object.keys`/`Object.entries`/`for…in`, at any nesting depth) in the engine's input, its environment, `EngineState`,
  a decision's stored context, and the outputs `decide`, `replay` and `displace` return. Look in `src/engine/types.ts`
  and wherever else these types are declared or inferred. For each element type, document these fields where they
  exist, plus any others the code treats as identifying: `id` (attempts, allocations, overlays); `occurrence` (cycles);
  `operationId` (pending manual payments); `bindingId`, `revision` (bindings, and an interpretation's binding);
  `billId` (host bills); `dueDate`, `key` (host occurrences); `paidOn`, `paymentId` (host payments); a reported
  failure's claim `effectiveDate`, `kind` and its `observationId`; `domain`, `selector` (the verdict's
  `verifiedSigners`); `eventIndex` (events); `effectiveDate`, `kind` (claims); `meaning` (amounts); `meaning`, `value`
  (identifiers). For each field give: declared type; optionality; whether it can be absent, `null`, empty or of another
  type at runtime (from what the code accepts, not only what it declares); its value format (date-only text, instant
  text, integer, provisional `@N:M` form, free text); and how two values compare under JavaScript string comparison
  (`<`, `localeCompare`, default `Array.prototype.sort`) against numeric or calendar order, across the values the code,
  fixtures and tests use. For each collection, state whether any code rejects or prevents two elements sharing these
  fields, and whether any code path, fixture or test produces such a repeat. Document where the claim "kind rank" is
  defined, its values per claim kind, and which kinds share a rank.
- **Sufficient evidence.** A table per element type with `path:line` for each field's declaration and for each place
  that validates or constrains it; a list of every collection with its origin (input, environment, state, context,
  output); observed repeats with their source.
- **Why.** Any ordering, de-duplication or uniqueness reasoning over these collections depends on the presence, type,
  comparability and uniqueness of these fields.

### M02 (B · contract) `stableStringify`

- **Directive.** Document the exact behavior of `stableStringify` (`src/core/digest.ts`) for every kind of value an
  engine record can hold: object key order, arrays, `undefined` fields and array holes, `null`, numbers (including
  `-0`, `NaN`, `Infinity`, large integers), strings with non-ASCII or escape characters, booleans, nested objects,
  `Date`, `Map`, `Set`, class instances, cycles. State whether it can throw, and whether two values the engine treats
  as different can produce identical text, or two it treats as equal can produce different text. List every caller in
  `src` and what each caller's output feeds (a digest, fingerprint, equality test, stored value, comparison).
- **Sufficient evidence.** The implementation with `path:line`, the tests that pin it, and the full caller list.
- **Why.** Whether this serialization distinguishes every distinct record, and which results already depend on its
  output, bears on any use of it to order or compare records.

### M03 (C · assumption) Allocation instants and ids

- **Directive.** Find every place that writes `reversedAt`, `mergedAt` or `suspendedAt` on an `Allocation`, and the
  time source of each value (an injected clock or time parameter, a field of the input, a date from evidence, other).
  Establish whether these values are normalized or validated anywhere: on write, and on acceptance of a supplied state
  or input by `decide`, `replay` or `displace`. Establish whether a value written by a later decision, in the same call
  or a later call, can be earlier than one already stored, and what in the code (if anything) prevents it. Read what
  `context/CONTRACTS.md` says about canonical instants and establish which code, if any, enforces it (repository prose
  is context, not proof). Establish how allocation `id`s are generated and whether any code path, accepted input or
  fixture can yield two allocations with one `id`.
- **Sufficient evidence.** Each writer and each validation with `path:line`; for anything not found, three distinct
  searches listed; tests that pin format or uniqueness.
- **Why.** Ordering allocations by these instants as text, and breaking ties by `id`, depends on their format,
  monotonicity and uniqueness.

### M04 (I · joint consistency) Overlays of one payment

- **Directive.** Establish the rules relating the overlays of one payment. Find every writer of overlays (the
  `put_overlay` change in `applyChanges`, and any other path that adds, replaces or removes an overlay, including
  supplied state). Document which fields each overlay carries (amount, date, `failedOn`, others) and whether two
  overlays of one payment can hold different amounts or dates in a state any entry point accepts or produces. Document
  exactly how `correctionFor`, `overlayFor` and every other reader of overlays combine several overlays of one payment,
  and which of their results change with overlay array position.
- **Sufficient evidence.** Writers and readers with `path:line`; for each reader, its result for each two-overlay
  combination (same or different amount, same or different date, failed or not, both positions); tests.
- **Why.** A reader that combines several overlays can give a position-dependent result exactly when the overlays
  disagree.

## Group 2: Choices over email evidence

### M05 (J · other deciders) Position-dependent reads of evidence collections

- **Directive.** Find every site in `src/engine`, and in any `src` module the engine calls, whose result depends on the
  order of events, an event's interpretations, an interpretation's claims, a claim's amounts or identifiers, the
  verdict's `verifiedSigners`, or reported failures. Count as order-dependent: `[0]`, `at(-1)`, `find`, `findIndex`,
  loops that `break` or `return`, `reduce` or assignment where a later element overwrites an earlier one, a `Map`,
  `Set` or object built from the array and then read, a sort whose comparator returns 0 for distinct elements, and an
  output array built in iteration order. Include `amountOf`, `anyAmount`, `statementAmount`, `primaryClaim`, `unitsOf`,
  `compareUnits`, `amountFields`, `withSigner`, `namesScheduled`, `namesReceived`, `resolveReceived`,
  `resolveCorrection`, `malformedEvidence` if present, and do not stop at them. For each site: the collection and its
  origin, what is chosen or emitted, which result changes when the order changes, and the entry points that reach it.
- **Sufficient evidence.** An enumerated list with `path:line`; the search strategies used in the coverage line.
- **Why.** These are the places where the order evidence arrives in can shape a decision.

### M06 (A · path trace) Order in which an email's claims are decided

- **Directive.** Trace how one email's events, interpretations and claims become units and are decided, from `decide`
  (`src/engine/decide.ts`) through `unitsOf`, `compareUnits`, `primaryClaim`, `decideUnit` and every step between, to
  the decisions and changes returned. Document: how units are keyed and ordered (kind rank, `effectiveDate`, `kind`,
  supply position, other); what happens when two units compare equal; which later units read changes or state
  produced by earlier ones in the same call; and, for one interpretation holding claims of two kinds that share a kind
  rank (for example `failed` and `returned`), each result the code gives for each supply order and each relation of
  their `effectiveDate`s. Do the same for `replay` (`src/engine/replay.ts`).
- **Sufficient evidence.** The path in order with `path:line`; a table of outcomes for the same-rank combinations,
  from code or a reproduction under the grant; tests pinning unit order.
- **Why.** The sequence in which units are decided determines what each later unit sees.

### M07 (J · other deciders) Which amount a claim is read as

- **Directive.** Find every site that takes an amount from a claim (through `amountOf`, `anyAmount`, `statementAmount`,
  or directly from the claim's amounts array), and every caller of `amountOf` with the `meanings` it passes. For each
  site, record which meanings it accepts, what it does when the claim carries several usable amounts (of one meaning or
  of several), what it does with an unusable amount, and follow its result to the final consumer: the amount a card
  shows (`amountFields`), the locator and template digest a decision records (`withSigner`), the amount matched by
  `namesScheduled`, `namesReceived`, `resolveCorrection` and `resolveReceived`'s test of a reported failure, the
  `expected` or minimum written to a cycle, and any other. For each claim kind (received, scheduled, credit, past due,
  failed, returned, cancelled, statement), list the meanings the parser or evidence model can attach to its amounts,
  and where that is defined. Note where two sites read "the amount" of the same claim and can obtain different
  amounts.
- **Sufficient evidence.** The enumerated sites with `path:line`; for each, its consumer chain to where the result is
  shown, stored or compared; the meaning table per claim kind with its source; tests.
- **Why.** Several readers decide a claim's amount independently, and their choices reach cards, matching and stored
  records.

### M08 (A · path trace) A bill's statement amount and a card's target amount

- **Directive.** Trace how `statementAmount` (`src/engine/decide.ts`) chooses an amount for a bill from a statement
  claim, and how a card's target or expected amount is set for a bill tracked by its statement balance and for one
  tracked by its minimum due. Document every input it reads (the bill's tracking setting from the host or environment,
  the claim's amounts and their meanings, others), its result for a statement claim carrying each combination of
  statement balance, amount due and minimum due, and each place its result is written, shown or compared (`expected`,
  minimum due, cards, balance assertions, closures). Read the requirement text the repository and design copies give
  for A28 as context.
- **Sufficient evidence.** The path with `path:line`; an outcome table per tracking setting and amount combination;
  tests.
- **Why.** The amount a statement stands for reaches what the cycle is expected to owe and what cards show.

## Group 3: Choices over engine state and environment

### M09 (J · other deciders) Position-dependent reads of state and environment collections

- **Directive.** Find every site in `src/engine` (including `combine.ts`, `relate.ts`, `owner.ts`, `displace.ts`,
  `decide.ts`, `state.ts`, `replay.ts`) whose result depends on the order of attempts, allocations, overlays, cycles,
  pending manual payments, bindings, host bills, host occurrences, host payments or reported failures, by the patterns
  listed in M05. For each: the collection and its origin (input, environment, state as supplied, state after
  `applyChanges`, stored context), what is chosen or emitted, which result changes when the order changes, and the
  entry points that reach it. Include sites that already sort, with their sort key and what they do on ties.
- **Sufficient evidence.** An enumerated list with `path:line`; coverage line with the searches used.
- **Why.** These are the places where the order state was supplied or appended in can shape a decision.

### M10 (B · contract) What `applyChanges` returns

- **Directive.** Document `applyChanges` (`src/engine/state.ts`) for every change kind it handles: which collection
  each change touches, whether it appends, replaces in place, removes or re-creates the array, whether it copies or
  mutates the state and arrays it receives, whether the returned state shares arrays or objects with the input, and any
  ordering, de-duplication or validation it performs. List every caller and what each does with the returned state
  (reads it for a following decision, stores it in a context, returns it, applies it to a hypothetical state as
  `correctionFacts` does).
- **Sufficient evidence.** Per-change-kind table with `path:line`; caller list; tests.
- **Why.** Every decision after the first in a call reads the state `applyChanges` produced.

## Group 4: Entry points, execution and replay

### M11 (A · path trace) From caller input to engine state and environment

- **Directive.** For each entry point, `decide` (`src/engine/decide.ts`), `replay` (`src/engine/replay.ts`) and
  `displace` (`src/engine/displace.ts`), and any other exported function a caller outside `src/engine` invokes, trace
  how the caller's input becomes the engine's state, environment and evidence: what is copied, transformed, filtered,
  validated or rejected, in what order, and the first point at which any reader of a collection runs. Document whether
  any entry point mutates or retains caller-supplied arrays or objects. Find every other place in `src` (seam,
  adapters, persistence, test builders) that constructs an `EngineState`, input or environment, or calls engine
  readers such as `combineFacts`, `cycleFacts` or `occurrenceOfAttempt` directly without an entry point.
- **Sufficient evidence.** Each entry point's path with `path:line`; the list of other constructors and direct
  callers; tests.
- **Why.** Whether every reader sees input prepared the same way depends on where input enters and who bypasses the
  entry points.

### M12 (H · producer execution model) One `decide` call, step by step

- **Directive.** Establish how one `decide` call executes: its phases; the order in which events, interpretations and
  units are processed; when `applyChanges` runs between them; which state each step reads; where it can throw and what
  has been produced by then; and how provisional ids (`@N:M`) are assigned: what `N` and `M` count, in which step, and
  in what order relative to the processing order. Establish whether `replay` of the same stored inputs assigns the same
  provisional ids, whether anything in `src` (or a documented external step) later replaces provisional ids with stored
  ids and rewrites references to them, and how provisional ids order among themselves and against stored ids under
  string comparison (including multi-digit `N` or `M`). Note collection sizes the code or tests imply and how many
  times per call each collection is rebuilt or scanned.
- **Sufficient evidence.** Phases and steps with `path:line`; the provisional id generator and every reader that
  parses or compares them; tests.
- **Why.** Reasoning about what each decision sees, and about identity across a call and its replay, depends on this
  execution model.

### M13 (G · already-issued state) Stored decision contexts and what replay does with them

- **Directive.** Establish what a decision's stored context holds (state, environment, evidence, outputs, digests),
  where it is produced and stored, and every reader of it: `replay` and any other. Document what `replay` does with a
  stored context (recompute from it, compare against it, digest it, reuse parts of it) and how each of the "three
  replay promises" the design copies name is implemented and tested. Find every stored context, golden file, snapshot
  or fixture in the repositories, the writer version (from history) that produced each, and what `replay` and the
  tests do with each today. State for each shape whether it is observed in a file you can read or only producible by
  the code; the repositories cannot show what deployed devices hold.
- **Sufficient evidence.** Producers and readers with `path:line`; the inventory of stored shapes with their origin
  commit; replay's behavior per shape, from code or a reproduction under the grant.
- **Why.** Stored contexts outlive the code that wrote them, and replay reads them back.

## Group 5: Consumers outside the engine

### M14 (A · path trace) Who reads the order of engine outputs

- **Directive.** Find every reader outside `src/engine` (seam, adapters, view or card builders, persistence, tests) of
  what the engine returns or stores: change lists, cards (`occurrences`, `options`, `payments`, `paymentIds`),
  proposals (`candidates`), decision contexts, and state arrays. For each, document whether its result depends on the
  order of those arrays (rendering order, first or last element, positional equality, snapshot or deep-equality tests,
  digests), and follow it to the final consumer: a screen, a notification, a stored record, an external API. List the
  tests that assert on array order or snapshot these outputs.
- **Sufficient evidence.** Each reader with `path:line` and its consumer chain; the order-asserting tests.
- **Why.** Output order reaches screens, stored records and tests.

### M15 (B · contract) Digests and fingerprints over engine data

- **Directive.** Find every digest, hash, fingerprint or revision computed over engine input, state, decision context
  or cards (including `cycleRevision`, `cycleRevisions`, `hostFingerprints`, a template digest, any context digest):
  what each covers, whether array order affects its value, where it is stored, and who compares it with what.
- **Sufficient evidence.** Each with its producer and comparers at `path:line`; tests.
- **Why.** A value computed over arrays changes when their order changes, and comparisons of such values decide
  staleness and identity.

## Missions that unblock the most others

1. **M01**: every ordering, tie and uniqueness question in M03 to M15 rests on the element keys and their
   comparability.
2. **M11** and **M12**: where input enters and in what sequence a call runs bound the population M05, M06, M09, M10 and
   M13 have to cover.
3. **M05** and **M09**: the enumerations of order-dependent sites are the population M07, M08, M14 and M15 follow to
   their consumers.
