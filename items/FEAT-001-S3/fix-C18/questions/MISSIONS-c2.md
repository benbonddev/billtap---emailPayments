# Statement outcomes, stored balance assertions and the cycle balance read

A statement claim is turned into changes to one cycle's stored state (`expected`, `statementDate`, `balanceAssertion`,
closure) by `statementChanges` in `src/engine/decide.ts`, and those changes are applied by `applyChanges` in
`src/engine/state.ts`. The combined view (`combineFacts`, `src/engine/combine.ts`) and the decision's later consumers
then read that state; these missions map how each step works today, who else writes and reads the same fields, and
how decisions behave when processed again or replayed.

Repository roots and revision: see the dispatch's `CONTEXT.md`. Every statement about code is cited as `path:line`.
Report figures only as the tests or specification copies state them; never compute an expected figure from the code
under test. Each answer ends with a coverage line (directories, globs, searches, history read).

---

## Group 1: Statement outcome and the changes it emits

### M01 · A · path trace: statement claim to cycle state
**Directive.** Trace how a statement claim becomes stored cycle state, from `decide` (`src/engine/decide.ts`) through
the unit that carries it (`decideUnit`) to `statementChanges`, then through `applyChanges` (`src/engine/state.ts`) to
the resulting `CycleState`. Enumerate the changes `statementChanges` emits, in order, and the `CycleState` fields each
leaves after application, for every combination of:
- prior cycle state: no cycle state; `expected` with `statementDate`; `expected` without `statementDate`; a
  `balanceAssertion` whose `statementDate` is earlier than, the same as, or later than the statement's date; a
  closure of kind `nothing_due`; a closure of every other kind that exists; the combinations of these that the code
  allows;
- the statement: amount zero, amount above zero, no usable amount; a date returned by `statementDateOf` and none;
- the bill's tracking mode, where the code distinguishes one (for example a card tracked by its statement balance).

**Sufficient evidence.** `path:line` for every branch taken; a table (prior state × statement → emitted changes in
order → resulting `CycleState` fields); for each row, the test that pins it (`file:line`, figures as the test writes
them) or "no test"; every early return or refusal.

**Why it matters.** The change list for each input fixes the stored cycle state that every later reader and decision
sees.

### M02 · B · contract: `set_balance_assertion`, `clear_closure`, `apply_statement`
**Directive.** Document the exact shape of the change kinds `set_balance_assertion`, `clear_closure` and
`apply_statement` (`src/engine/types.ts`) and how `applyChanges` (`src/engine/state.ts`) applies each: which
`CycleState` fields each writes, overwrites, clears or leaves as they are; whether applying one reads a field that
another change earlier in the same list wrote; whether the order of these changes within one list alters the result;
whether any of them alters `cycleRevision` or another revision or fingerprint field, and under what condition (for
example, a write of a value equal to the stored one). Find every producer of each kind in `src` and the condition
under which each producer emits it.

**Sufficient evidence.** Every field with optionality and meaning, `path:line`; the producers enumerated with the
searches used; any validation or rejection of these changes; the tests that pin application of each kind.

**Why it matters.** What a change list does to stored state depends on each kind's application rule and on order
within the list.

### M03 · C · assumption: `olderThanBalance` and `statementDateOf`
**Directive.** Establish what `olderThanBalance` and `statementDateOf` take and return, and every caller of each.
For `olderThanBalance`: which cycle fields it compares the statement against (`statementDate`,
`balanceAssertion.statementDate`, closure fields, payment dates, anything else), how dates are compared (as text, as
parsed dates, with what format or time zone), its result when the dates are equal and when either side is absent.
For `statementDateOf`: which claim fields it reads, in what order, and when it returns no date. Establish whether every
path in `statementChanges` that writes `expected` passes through `olderThanBalance`, and list any that do not.

**Sufficient evidence.** `path:line` for each function and every caller; a table of inputs (equal, earlier, later,
absent on each side) → result; tests pinning each.

**Why it matters.** These two functions decide which statements may write a cycle's balance figures and with which
date.

### M04 · C/J · assumption and other deciders: the amount a statement writes
**Directive.** Establish how the amount a statement writes to `expected` is chosen: `statementAmount`
(`src/engine/decide.ts`) and the readers it uses (`amountOf`, `anyAmount`, `src/engine/relate.ts`), per amount
`meaning` and per bill tracking mode (statement balance, minimum due, any other); the result when no usable amount
exists. Find every other site that selects an amount from a statement claim, in the statement outcome or elsewhere
(closure decisions, cards, combined view), and whether each selects the same amount for the same claim.

**Sufficient evidence.** `path:line` for each selection site; a table (claim amounts by meaning × tracking mode →
amount selected at each site); disagreements listed; tests.

**Why it matters.** One statement's figure may be stored or compared in more than one place; each place's selection
rule determines the figure it holds.

---

## Group 2: Reading what a cycle owes

### M05 · A · path trace: the balance branch of `combineFacts`
**Directive.** In `combineFacts` and `cycleFacts` (`src/engine/combine.ts`), establish which `CycleState` fields
(`balanceAssertion`, `expected`, `statementDate`, closure, any other) select which computation of what the cycle owes,
and the exact rule of each computation: which payments are added back and which subtracted, by which date fields
(`effectiveDate`, `endedOn`, `paidOn`, `reversedAt`, others), with what boundary (on, before, after the date); how user
payments, email payment attempts in each lifecycle, and allocations in each state (`reversedAt`, `mergedAt`,
`suspendedAt`) are counted. Report the selected computation for these state combinations: assertion only; `expected`
only; both with the assertion's `statementDate` earlier than, equal to, or later than `statementDate`; both with equal
amounts and dates; any of these with a closure of kind `nothing_due` or another kind.

**Sufficient evidence.** `path:line` for each branch and term; a table (state combination → branch → terms included);
the figures the tests state for each case, cited; combinations no test covers marked.

**Why it matters.** This is where a cycle's stored statement figures become the amount the cycle is shown to owe.

### M06 · A · path trace: every reader of the cycle's balance fields, to the final consumer
**Directive.** Find every reader in `src` of `CycleState.balanceAssertion`, `expected`, `statementDate` and closure
fields, however accessed (direct field access, destructuring, spread, serialization, copying in `move_cycle_state`).
Follow each to its final consumer: the decision result `decide` returns, cards and their fields, the seam's answer, any
view, status or notification. For each reader, record how it handles each state combination listed in M05.

**Sufficient evidence.** Each reader with `path:line`, the field read, the hop chain to the final consumer, its handling
of each combination; searches used (field names, type names, string keys).

**Why it matters.** A stored field reaches users only through these readers; a reader that stops at a hop leaves the
visible effect unknown.

### M07 · J · other deciders: what a cycle owes and whether a statement is newer
**Directive.** Find every site that decides what a cycle owes, whether a cycle is paid, settled, closed, open or past
due, or whether one statement or balance figure is newer or older than another, however named or represented. For each
site, record the fields it reads and its test, and whether the sites agree for every state combination listed in M05.

**Sufficient evidence.** Each site with `path:line` and its rule; pairwise disagreements with the input that shows
them; tests.

**Why it matters.** When one fact is decided in several places, the places can disagree for some stored states.

---

## Group 3: Writers, lifecycle and joint state of one cycle

### M08 · D · outcome writers: one occurrence's balance fields
**Directive.** For one occurrence's cycle state (`balanceAssertion`, `expected`, `statementDate`, closure), find every
operation that can change any of these fields, whatever change kind or path it uses: each claim kind's outcome
(statement, past-due, failed, returned, cancellation, received, scheduled, credit), answers to cards and corrections,
host reads, `displace` and `move_cycle_state` (`src/engine/displace.ts`), `replay`, any merge, reset or clearing. Give
each operation's entry points, and how operations order when several touch the same cycle within one `decide` call or
across calls.

**Sufficient evidence.** Each operation with the change kinds it emits and the fields they write, `path:line`, entry
points; the ordering rule within a call; searches used.

**Why it matters.** The cycle's balance is the joint product of every writer; each writer can leave the fields in a
combination the others then read.

### M09 · I · joint consistency: `balanceAssertion`, `expected`, `statementDate`, closure
**Directive.** Establish the rules relating these fields for one occurrence: which can be written by the same event or
change list; which combinations cannot coexist in any history the code can produce; whether `balanceAssertion` and
`expected` can hold different amounts or different statement dates, and which readers prefer which; which later
operations erase or replace each field; whether a closure can coexist with an assertion or an `expected` above zero.

**Sufficient evidence.** Each coupling rule with `path:line`; combinations shown unreachable with the reason; histories
that reach each reachable combination; tests.

**Why it matters.** Readers that combine these fields are correct only over the combinations that can actually be
stored.

### M10 · F · container lifecycle: a cycle's stored state
**Directive.** Walk one occurrence's `CycleState` through: absent → created (by which operations) → statement applied →
closed (`nothing_due`, other kinds) → closure cleared → moved to a successor key (`move_cycle_state`) → its key no
longer listed by the host read → removed or reset, if anything does so. For each state, record how it is reached, what
`statementChanges`, `olderThanBalance` and `combineFacts` read in it, and the path back to a valid open cycle.

**Sufficient evidence.** Each transition with `path:line`; what each named reader sees in each state; transitions not
found marked with the searches used.

**Why it matters.** A statement can arrive for a cycle in any of these states, and its outcome depends on what is
stored there.

---

## Group 4: Recorded decisions, repetition and replay

### M11 · A/B · path trace and contract: consumers of a decision's change list
**Directive.** From `decide`'s return, follow the list of changes to every consumer in `src`: the decision context that
is stored, digests (`src/core/digest.ts` `stableStringify`), `cycleRevision` and any other revision counters, card
staleness (`cycleRevisions`, `hostFingerprints`), the seam, persistence or store code, tests that snapshot or count
changes. For each consumer, record how it dispatches on change kind (exhaustive or not, unknown kinds), and whether a
change that writes a value equal to the stored one counts as a change (revision moves, card becomes stale).

**Sufficient evidence.** Each consumer with `path:line`, its handling per change kind, its effect on revisions and
staleness; tests.

**Why it matters.** The change list is itself an output: its length and kinds can move revisions and mark shown cards
stale.

### M12 · G · already-issued state: stored decisions, stored cycle states and `replay`
**Directive.** Establish which shapes of stored decision records, decision contexts and `CycleState` exist or can be
produced: with and without `balanceAssertion`; with `balanceAssertion.statementDate` earlier than, equal to or later
than `statementDate`; closed `nothing_due` with `expected` above zero. Establish what `replay` (`src/engine/replay.ts`)
recomputes and what it reads from stored records; whether it compares recomputed changes or outcomes with stored ones
and what happens on a mismatch; whether stored records carry a version of the engine or rules. For each shape, state
whether it is observed in a fixture or store the repository holds, or only producible by the code.

**Sufficient evidence.** Each shape with its producer and `path:line`; replay's read and recompute steps; mismatch
handling; fixtures found (paths) with the searches used; history of the producing code where it bears on which shapes
exist.

**Why it matters.** Records written earlier are read again by replay and by later decisions; their shapes decide what
those readers meet.

### M13 · H · producer execution model: units within a call, and the same statement again
**Directive.** Establish how `decide` executes over the events, interpretations and units of one call: the order units
are decided, whether each unit's changes are applied before the next unit reads state, and what the next unit reads.
Then trace what happens, and which mechanism acts (deduplication by observation, email or claim identity, or none),
when: the same statement email is processed again in a later call; the same statement claim appears twice in one call;
a different email carries a statement for the same cycle with the same date and the same amount; the same date and a
different amount; an earlier date. For each case, record what `statementChanges` emits and the resulting cycle state.

**Sufficient evidence.** The execution order with `path:line`; the identity used for deduplication, if any, and where it
is checked; a table (case → mechanism → emitted changes → resulting state); tests pinning each.

**Why it matters.** Whether a statement processed again or a second statement of the same date changes stored state
depends on these mechanisms and on what the second decision reads.

---

## Missions that unblock the most others

- **M01** (statement claim to cycle state): the base table that M03, M04, M10 and M13 extend.
- **M02** (change kinds and their application): needed by M08, M11 and M12 to read what each change does.
- **M05** (balance branch of `combineFacts`): defines the state combinations M06, M07 and M09 are asked about.
