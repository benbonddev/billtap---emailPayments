# Cycle figures, cycle records and decision outputs in the email-payments engine

These missions document how the engine at the pinned revision works out what a billing cycle owes, which records and claims feed that figure, and what reads it. They also document the stored cycle record, the shape of a decision (outcome, rule, reasons, facts, changes, effects, cards), and what each part of the module, its documents and its tests assumes about them.

## For every mission

- **Source:** `/home/claude/ep-c12`, revision `9a63d7dda8f396226254044be333b8acb185de43`. Read `src/`, `context/` and the build configuration beside them. Paths below are relative to that root.
- **Never read:** `src/services/email-payments/**`, `__tests__/services/email-payments/**` or `__tests__/services/email-payment-detection/**` of `benbonddev/BillTap`, or anything under an `items/` folder other than your own dispatch.
- **Identifiers are starting points, not boundaries.** Search for the behavior under other names too. If a named identifier does not exist, or does something other than its name suggests, say so.
- **Keep three things apart:** what the code does, what a document in `context/` says it does, and what is only specified and not built. Where two of them disagree, report both with citations.
- **Tests are part of every mission.** Give the tests that pin the behavior (`path:line`), whether they compare whole objects or single fields, and every fixture, builder, generator or test-side model that constructs or recomputes the same thing by hand.
- **"Cycle"** means one bill's occurrence. **"Final consumer"** means where a value becomes visible to a person or leaves the module. Where the module ends before that point, name the last built hop and what the specs say reads it next.
- Small scripts and single test files may be run on a disposable copy, as `CONTEXT.md` allows, to settle a branch that reading leaves unclear.

## Group 1. Cycle figures: derivation and readers

### M01 · B, A · How a cycle's figures are derived
**Directive.** Document `CombinedCycle` and the derivation behind it in `src/engine/combine.ts` (`combineFacts`, `cycleFacts` and what they call). For every field, including `remainingCents`, `settled`, `owedCents`, `countedPayments`, `flaggedPayments` and `totalsCents`, trace the value from the stored cycle, the attempts and allocations, and the host's rows.

**Sufficient evidence.**
- Every field with its type, optionality and meaning, and what an absent value means.
- The ordered branches that choose the starting amount (a stored balance, an expected amount, a minimum due, the host's amount, a closure, none of these), with the exact condition for each.
- Every addition, subtraction, clamp and default applied afterward, in order, including what becomes of money paid beyond the amount owed and how an email payment that the host also holds is kept from counting twice.
- A table of results for: no amount known; a balance of 0; a positive balance; a closed cycle; a flagged payment; a canceled or redacted cycle.
- Where the result is computed, on which state, and whether any part of it is cached or stored instead of being recomputed.

**Why it matters.** Every later reader takes these fields as its input.

### M02 · B, C · Which payments count, and how their dates are compared
**Directive.** Establish which payments enter a cycle's figures, and document every comparison anywhere in `src/engine` between a payment's date and the date of a statement, a notice, a balance or a closure.

**Sufficient evidence.**
- The full test for a payment being counted, flagged or left out, for every lifecycle state, acceptance state, allocation state (including reversed) and trust level.
- For each date comparison: the site, the date field on each side, the operator, any tolerance in days, whether each end is inclusive, and the result for equal dates and for a missing date on either side.
- What happens to a payment that took effect and later failed, was returned or was canceled, with the ending dated before, on and after the statement or balance date.
- What `statementDateOf` returns for every input it accepts, and who calls it.
- Whether anything bounds the number of payments, allocations or statements one cycle can carry, and any test or budget on the cost of the arithmetic.

**Why it matters.** Membership and date order decide which payments are already reflected in an amount and which are taken off it.

### M03 · A, J · Every reader of what a cycle owes and of whether it is settled
**Directive.** Find every reader of `CombinedCycle`, `remainingCents`, `settled` and any value derived from them, across `src/` and its tests, and follow each to its final consumer. Cover at least matching and owner resolution, placement on a cycle, automatic recording, partial payments, reminder holds and their release, scheduled amounts, corrections, statement and past-due handling, card content and options, effects, stored facts, the contracts in `src/app`, and replay. Include re-exports and type-only imports, and state whether any reader exists outside `src/engine`.

**Sufficient evidence.**
- For each reader: the site, the field read, and the test applied (equality to a cent amount, sign, threshold, boolean, display only).
- What it does for `settled` true and false, and for `remainingCents` at 0, positive and absent, and which combinations of the two it has a branch for.
- Whether it reads the state before or after the current claim's changes.
- The outcome a person or the application sees as a result.
- The searches run, so that the reader list can be called enumerated.

**Why it matters.** It shows which behavior moves when either field takes a different value.

### M04 · J · Other places that decide the amount owed or the paid state
**Directive.** Find every site that decides how much a cycle owes, whether it is paid, or whether a payment covers it, without going through the fields in M03. Include direct reads of a stored balance, `expected`, `minimumDue`, a closure or a zero amount; direct reads of the host's payments, amounts or paid flags; and test-side models that work out the same thing.

**Sufficient evidence.**
- Each site with its exact test and its inputs.
- For each, the input states where it and `cycleFacts` give the same answer and those where they give different answers, with a concrete state for every difference.
- Which outcome each site controls.

**Why it matters.** Two deciders of one fact can disagree on the same state.

### M05 · C, B · What the host supplies for a cycle
**Directive.** Document the host rows the engine receives for a bill and its occurrences: the bill's amount and `amount.kind`, `owedCents`, the payment entries, and which occurrences are listed.

**Sufficient evidence.**
- Every field with optionality and meaning, how a bill whose amount varies is represented, and what the amount fields hold for it.
- Every reader of `amount.kind` and `owedCents`, and what each does for every kind.
- What the types, `context/` and the specs state about how complete the list is: whether every entry of a named occurrence is always present, which occurrences are named, and what a missing occurrence or entry stands for.
- Which of those statements the code checks and which it takes as given, and what it computes when they do not hold.
- Every producer built in this repository, fixtures included.

**Why it matters.** The engine cannot see anything about the host that these rows leave out.

### M06 · I, A · Links between an email payment and an entry of the user's
**Directive.** Trace the ways an email payment and a host payment entry come to be treated as one payment, both through a stored `linkedPaymentId` and through pairing worked out from the state, from creation to every reader.

**Sufficient evidence.**
- Every writer and remover of the stored link, with its trigger; every rule that pairs without a stored link; and which wins when both apply.
- Every reader of a link or pair: cycle totals, matching, corrections, card occurrence lists, displacement, moves, replay, the application contracts.
- For each reader, the result when the linked entry is listed on the same occurrence, listed on another occurrence, listed with a changed amount or date, and not listed anywhere in the supplied rows.
- What the engine can tell apart among an entry the user deleted, an entry on an occurrence that was not supplied, and an entry that never existed.
- What the specs and the governing references say happens to the email payment when the user removes the entry.

**Why it matters.** The link decides whether one transfer is counted once, twice or not at all.

## Group 2. The cycle record: writers, shape, storage and replay

### M07 · D, I · Everything that writes a cycle's balance and amounts
**Directive.** For one occurrence, find every operation that can set, replace, clear or move its stored balance, `expected`, `minimumDue` and their dates or evidence, whatever starts it: an email of any kind, an action of the user's, a host change, a move, a redaction or a reset. Then find what each reader of the stored balance assumes about where it came from.

**Sufficient evidence.**
- Each writer: the change it emits, its entry point, its preconditions, and the companion values it stores with the amount (date, evidence, source, statement identity).
- How each writer treats an existing value that is older, newer, of the same date, undated, equal, or from another kind of source.
- Which writers are built and which are only specified.
- For each reader of the balance: which companions it reads with the amount, and what it does when a companion is absent or comes from a different kind of source.
- Whether two of these fields can come from different statements, and which readers assume that they come from one.

**Why it matters.** Readers may draw conclusions from a balance's date or evidence as well as from its amount.

### M08 · B · The exact shape of `CycleState` and every place that lists its fields
**Directive.** Document `CycleState` in `src/records/records.ts` field by field, with every site that validates, constructs, copies, compares, sorts, serializes or documents it.

**Sufficient evidence.**
- Every field with its type, optionality, and the meaning of absent, `null` and empty.
- For each nested collection: whether it is treated as a set or a sequence, where it is ordered or deduplicated (`src/engine/canonical.ts` and elsewhere), and whether repeats survive.
- For each site that names fields one by one: what happens to a field it does not name (dropped, kept, rejected, a type error).
- Every equality or "nothing changed" test between two cycle records and which fields it covers.
- Where the shape is written down in `context/` and the specs, and any test that checks code and document agree.

**Why it matters.** Each site that lists fields is a place that the record's definition has to agree with.

### M09 · B, J · The changes that touch a cycle, and how they are applied
**Directive.** Document the `Change` union in `src/engine/types.ts` and its application in `src/engine/state.ts` for every kind that reads or writes a cycle, including `apply_statement` and `move_cycle_state`.

**Sufficient evidence.**
- For each kind: its payload with optionality, its preconditions, exactly what it writes, what it leaves alone, and when applying it leaves the state unchanged.
- Whether a change that would have no effect is still emitted, and by which producers.
- Every switch, map, table, schema or test that must cover every kind, and what fails when one is missing.
- What the code and `context/` state about any writer outside the engine that must apply the same changes in the same way, whether one is built, and what holds the two together.
- For a cycle that has had exactly one statement: the exact change list and the resulting stored record, and the tests that compare either one whole.

**Why it matters.** The changes are the only record of what a decision writes.

### M10 · A, F · A cycle record through moves, merges, displacement and removal
**Directive.** Walk a cycle record through its whole life: absent, created (by each operation that can create it), populated, moved to another occurrence, joined with a record already there, displaced by a change in the host's schedule, redacted, removed, and created again. Start from `move_cycle_state` and `holdsEmailState` in `src/engine/displace.ts`.

**Sufficient evidence.**
- For each transition: its trigger, and what happens to every field.
- When both source and target hold state: which value wins for each field, and by what order.
- What `holdsEmailState` counts as state, every caller, and what follows from true and from false.
- What remains of the figures read from an email once that email's evidence, its sender's binding or the user's connection is removed, and where the rule is written down.

**Why it matters.** These steps decide field by field what is carried, joined or lost.

### M11 · A, G · Cycle records inside stored decisions and replay
**Directive.** Trace how a cycle record gets into a stored decision's context, how it is serialized and decoded, and how replay uses it, through `contextOf`, the canonical context, the decoder and `src/engine/replay.ts`.

**Sufficient evidence.**
- Which cycle rows are kept, at which points in the decision they are taken, and in what form.
- What the decoder does with a cycle row that lacks a field, has an extra field, or has a field of another type.
- The version rules, and what each version accepts.
- Which parts of a decision replay reproduces (outcome, rule, reasons, facts, cards, changes, effects) and which of them something compares.
- Everything the decision reads that is not in the stored context, if anything.
- Which stored shapes the code can have produced, and what the repository says about whether any store holds such records today. Keep *observed* apart from *producible*.

**Why it matters.** A stored decision has to give its result again from what was stored.

### M12 · B, A · The cycle as shown to the application
**Directive.** Document `EmailCycleFacts` and `EmailCycleView`, and any other contract in `src/app/types.ts` that carries a cycle's amounts or paid state, from the engine's values to the last built consumer.

**Sufficient evidence.**
- Every field with optionality and meaning, its producer, and the engine value it comes from.
- Every place that constructs one of these objects, tests and fixtures included, and every place that lists the fields.
- Which are built and which are only declared.
- What the specs and `context/` say each field is shown as or used for, and by which screen or service.
- What the contracts state about who may add a field, and whether one may be absent.

**Why it matters.** This is the boundary where the engine's figures leave the module.

## Group 3. Statements, notices, closures and corrections

### M13 · A · From a statement to its changes
**Directive.** Trace a statement claim from its extracted amounts to the changes, effects and cards it produces, through `statementChanges`, `zeroStatementChanges`, `sets` and `statementDateOf` in `src/engine/decide.ts` and what they call.

**Sufficient evidence.**
- How a statement is assigned to its own cycle, and which other cycles it can change.
- Which amount kinds qualify to be stored and by what test (`sets`), and how a balance, a minimum due and a past-due amount on one statement are each handled.
- A table of what is written and what outcome results, for a statement that is: the first on the cycle; newer; older; of the same date; undated; equal in amount; different in amount; $0.00; and the same email or the same figures read again.
- The same table where the cycle has payments dated before, near and after the statement, where the cycle is settled or closed, and where the user supplied the amount.
- How a bill whose amount varies differs from one whose amount is fixed.

**Why it matters.** This path writes most of the amounts that a cycle carries.

### M14 · A, J · From a past-due notice to its outcome
**Directive.** Trace a past-due claim through every rule that can decide it, including `R6.past_due.reopen`, `R6.open.alert` and `R6.not_contradicted`, and through `pastDueFacts` and `pastDueChanges`.

**Sufficient evidence.**
- The exact condition for each rule and the order in which they are tried.
- For each rule: the outcome, reasons, facts, changes, effects and cards.
- How the notice's figure is compared with what the cycle owes, with a stored balance and with other notices, including older, newer, same-date, undated, equal, larger, smaller and zero figures.
- How the fact `contradicts` is computed, and every reader of it, documents and tests included.
- For each outcome: which of the notice's own values the state keeps afterward, and which later steps read them.

**Why it matters.** The rule chosen decides whether the notice changes the cycle, alerts, or leaves it alone.

### M15 · D, I · Closures and the balance beside them
**Directive.** For one cycle, find every operation that can write, replace or clear a closure, and document how a closure and a stored balance relate to each other.

**Sufficient evidence.**
- Every kind of closure, with what writes it, its date and evidence, and what may clear it.
- What each reader does with a closed cycle, whatever its balance and payments say.
- What happens to an existing closure of each kind when: a payment dated before it fails or is returned; a new payment arrives; a statement with an amount, with $0.00, or with an older date is read; a past-due notice is read; the user acts.
- Which state each closure test is worked on: the one before the claim or the one its other changes leave.
- Combinations of closure, balance and payments that cannot occur together, and what prevents them.

**Why it matters.** A closure can override the arithmetic, so its transitions decide when the arithmetic applies.

### M16 · A · From a failed, returned or canceled payment to its outcome
**Directive.** Trace a correction claim that names a payment on record, through `correctionOutcome` and the changes, effects and cards it produces, for a payment allocated to one cycle and to several.

**Sufficient evidence.**
- Each change made to the payment, its allocations, the cycle, its hold and its closure, and the condition for each.
- Every place where the outcome, the rule, a change, an effect or a card depends on what the cycle owes or whether it is settled, and whether that is read before or after the correction.
- The results when another payment covers the cycle, when none does, when the cycle has a balance dated before or after the payment or the failure, when the balance is $0.00, when it has no known amount, and when it is closed.
- Which cycles other than the payment's own can change.

**Why it matters.** It separates what always follows from a correction from what depends on the cycle's figures.

### M17 · I, H · Arrival order, repeats, and the specified examples
**Directive.** Establish how the engine's final state depends on the order in which the same emails are processed, and which specified statements about this have a test. Use sets that mix two or more statements of one cycle, a $0.00 statement, past-due notices, receipts and corrections.

**Sufficient evidence.**
- For each kind of email: which of its amounts and dates are still in the state after it is processed, and which are not.
- The sets where every order ends in the same figures, and concrete sets where the orders end in different states, with both results.
- What reprocessing the same email changes, for each kind of email.
- Every permutation, property or generated test, with its population and its oracle.
- Where the code carries, and which tests pin, each of these: in `context/specs/`, document 03, "Arrival order never decides what happened to the money" and "Processing the same statement again changes nothing"; document 05, MN-01 and MN-04; document 00, design principles 5 and 7; and every worked example in the specs that gives concrete statement, minimum, past-due or payment amounts, document 07 included.

**Why it matters.** The end state can only reflect what each step retains.

## Group 4. Decision outputs: assembly, cards, effects, reasons and exports

### M18 · A, H · How a finished decision is assembled
**Directive.** Trace how `src/engine/decide.ts` turns one unit of an event into a finished proposal, and an event with several units into a list of them.

**Sufficient evidence.**
- The steps in order, and at which one the outcome, rule, reasons, facts, changes, effects and cards are each set.
- Every step that runs after an outcome has been chosen, and what it may add, replace or remove.
- Where the state before and the state after a proposal's changes are both at hand, and what is worked from the pair.
- Which proposals can change a cycle, which can change more than one, and which can change a cycle other than the one they are placed on.
- How a later unit of the same event sees the changes of an earlier one, and whether any unit is worked more than once.

**Why it matters.** Output that depends on a proposal's changes depends on where in this sequence it is worked.

### M19 · B, J · Card kinds and action kinds, and everything that must agree on them
**Directive.** Document every card kind and every card action kind, and find every place that lists, switches on, validates, describes or counts them. Start from `CARD_KINDS` and `CARD_ACTION_KINDS` in `src/records/records.ts` and `CardAction` in `src/app/types.ts`.

**Sufficient evidence.**
- For each card kind: which rules raise it, its reason, the actions it offers, the payments, occurrences and amounts it carries, and its stored shape.
- For each action kind: its payload, and the cards that offer it.
- Every place that must agree on the two lists: types, constants, schemas, exhaustive switches and maps, tables in `context/` and the specs, fixtures and tests. For each, what fails, and when, if the lists differ.
- How amounts and dates reach a card's text: which fields carry them, what formats them, and what the specs say about wording.
- How many cards one decision can raise, how a card is identified, how it becomes stale, and whether a decision takes account of a card that an earlier decision raised for the same occurrence.

**Why it matters.** The lists are repeated in several places, and only some of those are held together by a check.

### M20 · A, C · What an answer to a card does
**Directive.** For every card action, establish what happens when the user chooses it: the records it writes, the code that works those writes out, and the state it is checked against. Include the actions `still_paid` and `not_yet`.

**Sufficient evidence.**
- For each action: whether its handling is built, declared or only specified, with citations.
- The changes or record writes it leads to, including any to a cycle's balance, closure or hold, or to a payment and its allocations.
- Which functions the engine exports for the application to call when an answer is given, and what each takes and returns.
- What a later email does to a record that an answer wrote, compared with one that an email wrote.
- What the specs say about answering a card whose cycle has changed since it was raised.

**Why it matters.** Answers and emails write to the same records.

### M21 · B, J · Effects and their priorities
**Directive.** Document every effect a decision can carry and every place that produces, orders, combines, describes or consumes effects.

**Sufficient evidence.**
- Each effect kind with its payload, its priority, the rules that emit it and the condition for each.
- The effects that can occur together in one decision, whether their order matters, and whether anything removes, replaces or merges one because of another.
- Whether priority is fixed for a kind or chosen by the producer, and who reads it.
- For each outcome that leaves a cycle paid, open or reopened: the effects emitted, separately for a statement, a past-due notice, and a failed, returned or canceled payment.
- The tables of effects or notifications in the specs and `context/`, compared row by row with the code, and the tests that pin them.

**Why it matters.** Effects are what reaches the user without the application being opened.

### M22 · B, J · Reasons, and the relations assumed among a decision's parts
**Directive.** Document how a decision carries its reason or reasons, and which relations among outcome, rule, reasons, facts, changes, effects and cards the producers guarantee and the readers assume.

**Sufficient evidence.**
- The type of the reason field on a decision, on a stored decision and on a card; how many values each allows; and how many the producers emit.
- How every reader, comparison, schema, table and test accesses it (a single value, the first value, the whole list, as a set), and whether order matters.
- The list of reason codes, and every place that must agree on it.
- A table by outcome (every outcome the type allows, "ignore" included) of whether changes, effects, cards and reasons can be present, with a rule for each combination that is produced.
- Every reader, type, comment, document or test that relies on a combination never occurring.

**Why it matters.** A reader may use one part of a decision to infer another.

### M23 · B, C · The engine's public surface and module boundaries
**Directive.** Establish what fixes the engine's file structure, import directions and public exports, starting from `src/engine/index.ts`.

**Sufficient evidence.**
- Everything exported, whether it is a type or a value, and who imports it in `src/` and in tests.
- Every test, lint rule, build setting or document that lists the engine's files or exports or restricts imports between them, and what fails when the lists differ.
- The import graph among `combine.ts`, `state.ts`, `decide.ts`, `owner.ts`, `canonical.ts`, `displace.ts`, `replay.ts` and `types.ts`, and any circular import in it.
- What `context/CONTRACTS.md` promises about each export.
- The checks for purity, determinism and input mutation, and which functions they cover.

**Why it matters.** Other parts of the module and its later host can rely only on what is exported and promised.

## Missions that unblock the most others

1. **M01**, the derivation that every reader of a cycle's figures rests on.
2. **M03**, the list of those readers.
3. **M07**, where the stored amounts come from.
4. **M18**, the order in which a decision's parts are set.
5. **M13**, the path that writes most stored amounts.

Within its own group, start with M01, M07, M13 and M18.
