# Missions: unit ordering, receipt ownership with several fits, card scope, occurrence-keyed state, combined-view arithmetic and instants in the emailPayments decision engine

The pure decision engine (`src/engine/`, `src/records/records.ts`) orders the units it decides, resolves who owns a
receipt, builds cards naming payments and cycles, moves cycle state on a schedule change, and computes what a cycle
still owes. These missions establish, from the code and the governing texts at revision `f91b06b`, how each of those
mechanisms behaves today, what the contracts say it must do, and which inputs can reach each branch.

Roots: `/home/claude/billtap---emailpayments-src/src` (code and tests), `/home/claude/billtap---emailpayments-src/context`
(specs in `specs/`, `CONTRACTS.md`, `SCOPE.md`, `HOST-REFERENCE.md`), `/home/claude/billtap---emailpayments-design`
(FEAT-001 `08_HANDOFF.md`, `04_DECISIONS.md`, S3 design notes). File names below are given as the review cited them
(`decide.ts`, `owner.ts`, `combine.ts`, `state.ts`, `displace.ts`, `relate.ts`, `replay.ts`, `effects.ts`, `rules.ts`,
`types.ts`, `records.ts`); line numbers are as cited at `f91b06b`. Where a cited line does not hold the named symbol,
locate it by symbol and say so. More than one `types.ts` may exist; report which one each type lives in.

Every answer cites `path:line`, states its reach (observed, enumerated, derived, excluded, unresolved), and ends with a
coverage line listing what was read and searched. Do not compute an expected figure from the engine's own output where
the mission asks what a governing text requires.

---

## Group 1 · Unit ordering inside one decide call

### M01 · A · path trace: from an email's events to the order its units are decided
**Directive.** Trace how one email's interpretation(s), events and claims become the units the engine decides, from
the decide entry point through the unit key (`decide.ts:79-83`), the ordering function `compareUnits`
(`decide.ts:91-97`), `provisional.sort(compareUnits)` (`decide.ts:106`) and the decide loop (`decide.ts:118-123`), to
the proposals and records produced. Establish: what a unit is (one per event, per claim, per kind?); the exact sort key
and every tie-break; whether the sort spans units of different events of one email, different interpretations, or
only one; and whether each unit is decided against the engine state the earlier units in the same call left behind.
For each unit kind, list which of its decisions read state that an earlier unit of the same call can have written
(for example receipt assignment to an attempt, a same-payment relation such as `R9.same_payment`, allocations,
closures), with `path:line`.
**Sufficient evidence.** The ordered path with `path:line`; the full sort key; the state handed from unit to unit
(returned state, mutated object, or a fresh read); an enumerated list of state reads per unit kind that depend on
earlier units; the tests that pin unit order.
**Why it matters.** Whether decision order changes outcomes depends on what one unit's decision reads from another's.

### M02 · B · contract: `eventIndex`, kind rank and claim dates
**Directive.** Document where `eventIndex` is produced (engine, parser seam, test helpers such as `fixturesA.ts`) and
what the governing texts say it denotes (`08_HANDOFF.md` near line 195, `context/CONTRACTS.md`, specs): a position in
the email, supply order, or something else, and whether it is stable across replays. Document every kind rank used by
`compareUnits`, which claim kinds share a rank, and every date field a claim or unit carries (and which of them, if
any, the engine already uses when ordering or relating claims). Then report what the governing texts say about the
order in which the events and claims of one email are decided, including spec 03 near line 39 and any rule about a
failure and a return in one interpretation. Quote the rule text; record where the texts are silent.
**Sufficient evidence.** Producer(s) of `eventIndex` with `path:line`; the rank table; the date fields per claim kind;
verbatim governing-text passages on decision order, or `silent` with the searches made.
**Why it matters.** The order contract and the meaning of `eventIndex` decide which orderings are permitted at all.

### M03 · C · assumption: which inputs carry several same-rank events or claims
**Directive.** Establish which inputs the governing texts allow to carry more than one event, or more than one claim,
of the same kind rank in one email or one interpretation. Look at the parser or interpretation contract (the review
calls it C6; find it in `context/CONTRACTS.md`, the specs, or the handoff), any templates or keyword rules that emit
several events (for example an activity digest listing several receipts, or one email carrying two notices), and the
seam types that carry events and claims into the engine. For each such input, report how its events are indexed and
whether their dates can run opposite to their index order.
**Sufficient evidence.** The governing passages and types, with `path:line`; for each input class: allowed / forbidden
/ silent, and the index-versus-date relation it permits.
**Why it matters.** It fixes which multi-event histories are reachable and therefore which orderings matter.

### M04 · C · assumption: test coverage of multi-event decide calls
**Directive.** Enumerate every test under `src/` that hands the engine more than one event, or more than one claim of
one kind, in a single decide call. Known starting points: `decideCorrections.test.ts:386`,
`reviewCycle1.test.ts:180,194`, `reviewCycle3.test.ts:40`, `reviewCycle4.test.ts:100`, `reviewCycle7.test.ts:39`;
search for others. For each, record the kinds, kind ranks, `eventIndex` values and claim dates, and whether any has two
events of one rank with different indexes, or dates whose order differs from index order. Also record any test that
permutes supply order of records or events, and what it varies.
**Sufficient evidence.** An enumerated table, with the search strategies used, and the population declared complete
or not.
**Why it matters.** It establishes which ordering changes the existing suite can and cannot observe.

---

## Group 2 · Order of records in engine state

### M05 · H · execution model: `applyChanges` and the state handed between steps
**Directive.** Establish how `applyChanges` and the state helpers (`state.ts`, around lines 48-80 and 184-198)
execute: copy-on-write behavior, where a new record is placed in each collection (appended, inserted, replaced in
place), whether any sort or canonical ordering is applied today, and what is returned. Enumerate every caller of
`applyChanges` within one decide or displace call, including throwaway states (for example inside `correctionFacts`
and statement handling), and whether later steps read the returned state. Document how record ids are formed (for
example `@10:0`, `@2:0`), how they are compared wherever they are compared (text or numeric), and every place records
are sorted by id or by any other key today (for example `billAttempts`).
**Sufficient evidence.** `path:line` for placement, return and each caller; the id format and its producers; every
existing sort of state records with its key.
**Why it matters.** Whether a reader can depend on append order depends on what order state collections hold.

### M06 · J · other deciders: readers whose result depends on collection order
**Directive.** Find every reader in `src/engine/` and `src/records/` of an engine-state collection (attempts,
allocations, reported failures, user entries, decisions, cards, cycle fields, any other array or map with iteration
order) whose output can change if the collection's element order changes: `.find`, first or last element, index
access, `reduce` with ties, sorts with incomplete keys, `Map`/object iteration. Starting points the source names:
`owner.ts:468-477` (`.find` over `reportedFailuresOf`), `relate.ts:94-98` (last element when nothing is live),
`replay.ts:43` (first unit of a kind), `combine.ts:293-298`. For each, record the collection, its order at that point
(from M05 if available, else as read), and whether two orderings that are each deterministic can give different
results.
**Sufficient evidence.** An enumerated list with `path:line`, collection, order-sensitive operation, and the input
shape that would make the order matter; coverage line with the searches.
**Why it matters.** A reader that relies on element order changes behavior if the order of the collection changes.

---

## Group 3 · Receipt ownership when several candidates fit

### M07 · A · path trace: every step of `resolveReceived`
**Directive.** Trace `resolveReceived` (`owner.ts`, including steps referred to as 0, 1, 3, 3b and 4, around lines
407-480, and any other steps) from a `received` claim to the decision's rule, relation, card and recorded owner. For
each step: what it matches on (amount, date window, confirmation number, cycle), which candidate kinds it can return
(live attempt, ended or undone attempt, failed attempt, reported failure, user's entry), the `OwnerResolution` it
returns (`owner`, occurrence or cycle, `attemptIds`, `options`, `candidates`, any other field), and what happens when
more than one candidate fits within the step. Then establish what happens when candidates from different steps fit
the same receipt: an ended attempt matched by amount together with a user's entry matched by amount; a failed attempt
together with a reported failure; two failed attempts on different cycles. Include `at(failed, …)`
(`owner.ts:408-416`) and the relation derived from the chosen failure's date (`owner.ts:477`), and the rules and card
kinds that result (for example `R9.ask`, `R9.kept_as_evidence`, `receipt_after_return`, `failed_after`).
**Sufficient evidence.** Each step with `path:line`, its match test, its return shape, and its several-fit behavior;
the cross-step combinations with the outcome each produces (read or reproduced under the command grant, stating
which); the tests that pin each step.
**Why it matters.** The recorded owner, occurrence and card for several fitting candidates are persisted and replayed.

### M08 · I · joint consistency: reported failures and attempt failures
**Directive.** Document `ReportedFailure` (`types.ts:71`) and `EngineState.reportedFailures` (`types.ts:61-67`): every
field, any identity it carries, who is specified to supply it (S6 or other, per `context/CONTRACTS.md`, specs and the
handoff), and any order guarantee. Document `reportedFailuresOf` (`owner.ts:307-313`): its inputs, including
`cand.claims`. Then establish the rules relating a reported failure to an attempt's failure for one payment: can one
underlying failure appear both as a failed attempt (or a failure tied to an attempt) and as a reported failure in the
same resolution; can the current email's own failure claim appear in both; and whether any field lets the code tell
that two such items are the same event.
**Sufficient evidence.** The type shapes and producers with `path:line`; the coupling rules; the combinations that can
coexist and those that cannot; histories that remain indistinguishable.
**Why it matters.** Whether a fitting failure can be counted twice depends on these identity rules.

### M09 · J · other deciders: every "several possible matches" site
**Directive.** Find every site in `src/engine/` that decides more than one payment, attempt, entry, bill or cycle could
be the match (for example the paths settled in review cycles 16 and 17 for several possible payments, the link-several
result `owner.ts:679-687`, the several-bills path `decide.ts:672-690`, review cards with link several
`decide.ts:616-621`, the reconcile card `decide.ts:607-613`, and any others). For each, record the shape it produces:
recorded owner and occurrence, `candidates`, `options`, card kind, which ids the card names, and its `occurrences`.
Then document how `replay.ts` uses a persisted owner, occurrence and decision key to rebuild a decision, and what
replay does when several candidates were recorded.
**Sufficient evidence.** An enumerated table with `path:line` per site; the replay path with `path:line`.
**Why it matters.** It shows whether several-match outcomes share one representation or differ by path.

---

## Group 4 · Cards: what they name, and what makes them stale

### M10 · D · outcome writers: every `CardSpec` producer and the occurrences it lists
**Directive.** Enumerate every site that builds a `CardSpec` (`decide.ts`, `displace.ts`, any other file). For each card
kind: the attempts (`RecordRef`), user's entries (`PaymentId`) and options it names; the `occurrences` it lists and
where they come from; and, for each attempt or entry it names, the occurrence(s) on which that payment's allocations
sit at that moment (live, suspended, reversed or otherwise), so it is visible whether the listed occurrences include
them. Include the `displaced_payment` card (`displace.ts:85-89`) and the single-owner case at `decide.ts:524`.
**Sufficient evidence.** An enumerated table with `path:line`, declared complete or not, with the searches used.
**Why it matters.** A card's listed occurrences determine which cycles it is tied to.

### M11 · B · contract: the Card record, its revisions, and staleness
**Directive.** Document `CardSpec` (`types.ts:225-241`) and the persisted Card record (`records.ts`, around 154-155):
every field, including per-cycle revision stamps and `hostFingerprints`, how each is filled and from which occurrences.
Enumerate every operation that raises a cycle key's revision (`effects.ts:115-118` and any others) and what writes
trigger it (allocation reversal, suspension, move, closure, assertion). Then report what the governing texts
(`04_DECISIONS.md` DD-23, specs, `CONTRACTS.md`, S3 notes) say makes a card stale, which stage builds the staleness
check (S3, S6, S7), and what a card's answer is specified to act on, for the `displaced_payment` card and for cards in
general. Record which of these are built at `f91b06b` and which are only specified.
**Sufficient evidence.** Field list with producers; enumerated revision writers with `path:line`; verbatim governing
passages; specified / built split.
**Why it matters.** Whether a later change to a cycle reaches a card depends on how revisions and occurrences are tied.

---

## Group 5 · Schedule-change move and occurrence-keyed state

### M12 · D · outcome writers: occurrence-keyed state and the lineage move
**Directive.** Enumerate every record kind and field in engine state and `records.ts` that is keyed by, or carries, an
occurrence or cycle key: allocations in every status, cycle fields (including `balanceAssertion`, closures,
`closedAsOf`, `MOVED_FIELDS`), `PendingManualPayment.occurrence`, cards, decisions, and any other. Trace `displace`
(`displace.ts`, around 60-89) and `move_cycle_state` (`state.ts:184-198`) for a key that has a replacement (`replaces`,
DD-09): which records and fields move to the successor key, which stay on the replaced key, and which become
suspended. For each record that stays, list every reader that looks it up by occurrence (for example `cycleFacts`'
`manualPayments`, `combine.ts:377-380`, and `notLinkableTo`, DD-34) and what that reader then sees on the successor.
**Sufficient evidence.** An enumerated table: record or field · moved / stays / suspended · readers by occurrence, with
`path:line`; tests that pin the move.
**Why it matters.** What each reader of the successor sees depends on which state moves with the key.

### M13 · C · assumption: host lineage of a replacement occurrence
**Directive.** Establish what `src/ports/host.ts`, `context/HOST-REFERENCE.md`, the specs and the handoff (including
H-03, DD-09, DD-34) say happens on the host side when an occurrence is replaced: which items appear in the host read of
the successor occurrence (the user's recorded payments or entries, pending manual payments, expected amounts, any
other), which stay with the replaced occurrence, and which the texts leave unstated. Report how the engine receives a
host read per occurrence and how test fixtures (for example `fixturesA.ts`) model a successor's host read.
**Sufficient evidence.** Verbatim governing passages with locations; the port types with `path:line`; stated /
unstated per item; fixture behavior with `path:line`.
**Why it matters.** What the successor's host read holds decides what the engine can see after a move.

---

## Group 6 · The combined view: what a cycle still owes

### M14 · A · path trace: `remainingCents` and `settled` in the combined view
**Directive.** Trace `combineFacts`, `cycleFacts` and `billtapSide` (`combine.ts`, around 139-156, 249-261, 288-325)
from a cycle's records to `remainingCents`, `settled` and the basis. Record the order in which closures, balance
assertions, expected amounts and the no-figure case are read, and every branch. For each input, record how it
contributes in each branch: live email rows, ended (failed, returned, reversed, undone) email rows, the user's entries
by each settlement intent (`settled`, `partial`, and any others), and `stillSettles`. Give particular attention to a
cycle with no expected amount and no balance figure.
**Sufficient evidence.** The branches in order with `path:line`; a table input × branch → effect; the tests that pin
each branch.
**Why it matters.** It shows which inputs can change the owed amount in each branch.

### M15 · B · contract: what the governing texts say a cycle owes
**Directive.** From the specs (07 "The combined view", 03 glossary and Statement row, and any related passage), the
handoff and `04_DECISIONS.md`, report the rule for what a cycle owes and when it counts as settled, for: a cycle with no
expected amount and no balance figure; a user's entry of each settlement intent dated after an email payment that later
failed; ended email payments; a cycle with a "nothing due" closure; a cycle with a balance assertion. Quote the rule
text and record where the texts are silent. Do not derive figures from engine output.
**Sufficient evidence.** Verbatim passages with locations, per case, or `silent` with the searches made.
**Why it matters.** Expected figures must come from the governing texts, not from the code under test.

### M16 · I · joint consistency: closures and balance assertions on one cycle
**Directive.** Enumerate every writer of a cycle's closure (`set_closure`, `clear_closure`, "nothing due", "settled per
statement") and of its `balanceAssertion`, across `R7.statement`, failure outcomes (`R6.*`), displace and any other
path, with `path:line`. Establish which combinations can coexist on one cycle (a "nothing due" closure from one
statement together with a balance assertion from a later statement; a closure and an assertion of different dates),
which operations clear or keep each, and which one `combineFacts` reads first when both are present
(`combine.ts:139-144`). For each coexisting combination, give a sequence of inputs that reaches it, or state that none
was found and list the searches.
**Sufficient evidence.** Enumerated writers; coupling rules; reaching sequences (read or reproduced, stating which).
**Why it matters.** The precedence between two stored figures decides what the cycle shows.

---

## Group 7 · Instants and allocation endings

### M17 · J · other deciders: every instant and every comparison it enters
**Directive.** Enumerate every instant the engine reads or writes: `now.device`, `observation.sentAt`, `displace`'s
`now`, `reversedAt`, `mergedAt`, `noticeSentAt`, `closedAsOf`, `statementDate`, decision and card timestamps, and any
other. For each: its source (device clock, email header, host, derived), its format, and every comparison, sort or
window check it takes part in (for example `owner.ts:579`, `combine.ts:293-298`, `decide.ts:325`, `decide.ts:841`),
stating whether the comparison is on text or on parsed values and what property it relies on (later than every stored
instant, same-format text comparability, tie behavior). Report what the governing texts say about clock monotonicity
and instant formats.
**Sufficient evidence.** An enumerated table with `path:line`; verbatim governing passages or `silent`.
**Why it matters.** It shows which instants any ordering or obligation can rely on being monotonic.

### M18 · D · outcome writers: operations that end or move an attempt's allocations in one call
**Directive.** Within one decide call and one displace call, enumerate every operation that ends, reverses, suspends,
merges or reallocates an attempt's allocation, the instant each stamps, and the claim kinds that trigger it (failure,
return, cancellation, scheduled or rescheduled, received, others). Establish whether two such operations can act on
allocations of the same attempt in one call, given the unit order (M01 if available) and any precedence between claim
kinds in one email; and, where two allocations of one attempt end at the same instant, which one `relate.ts:94-98` and
`combine.ts:293-298` each treat as the latest. Give reaching inputs, or mark `trail cold` with the searches.
**Sufficient evidence.** Enumerated operations with `path:line`; reachable same-attempt combinations with inputs; the
"latest" rule of each reader.
**Why it matters.** Which allocation counts as an attempt's latest depends on the instants stamped and how ties are broken.

---

## Missions that unblock the most others

- **M01** (unit order and state hand-off): M04, M06 and M18 read against it.
- **M05** (state placement and id format): M06 depends on the order it establishes.
- **M07** (`resolveReceived` steps): M08 and M09 interpret its return shapes.
- **M10** (card producers): M11's staleness reading applies to its list.
- **M12** (occurrence-keyed state and the move): M13 and M14 apply to what it finds left behind.
- **M14** (combined-view branches): M15 and M16 are compared against it.
