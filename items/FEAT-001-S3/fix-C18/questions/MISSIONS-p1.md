# Missions: decision-engine cycle succession, selection among several records, card scope and decision identity

The pure decision engine in `src/engine/` (with `src/records/records.ts`) resolves which payment attempt and
occurrence (cycle) a claim belongs to, picks a rule outcome, computes each occurrence's paid and owed view, emits state
changes including schedule-change succession, builds cards, and replays stored decisions. These missions document how
each of those steps selects, orders, places and identifies records, and what the specs and contracts in `context/`
require of them.

Repository roots (see `CONTEXT.md`): `/home/claude/billtap---emailpayments-src/src` and
`/home/claude/billtap---emailpayments-src/context` (read-only), both at `f91b06bc17197723cd85dcfa5470a7666c38262e`.
Under the command grant, reproductions run only in a disposable copy outside the roots (for example under `/tmp`),
using `npm ci`, `npx jest <file>` and `npm run typecheck`. The existing helpers in the test tree (for example
`fixturesA.ts`) may be used to build histories.

Every answer states its reach (observed, enumerated, derived, excluded, unresolved) and ends with a coverage line. Keep
three claims apart: **specified** (the specs or contracts define it), **built** (the code at this revision contains and
exercises it) and **available** (something outside `src/engine` can reach it).

Line numbers below are entry points into the revision, not limits: behavior may also live elsewhere.

---

## Group 1: Cycle succession and the combined occurrence view

### M01 · A · path trace: schedule-change succession, from `displace` to the combined view of both occurrences

**Directive.** From `displace` (`src/engine/displace.ts`) and any other entry point that hands an occurrence's state to
a successor occurrence, trace what is read from the original occurrence, which moves are emitted (`move_cycle_state`,
reallocations, and any others), how `src/engine/state.ts` (around `:27-30`, `:184-198`) and any other applier executes
them, and what the combined view (`src/engine/combine.ts` and anything it calls) then returns for the original and for
the successor occurrence: `settled`, `remaining`, the basis, `emailPayments`, and every other field it returns.

For every allocation state the engine models (live, reversed, suspended, merged, and any other) crossed with every
attempt state (live, ended by failure or return, undone by the user, and any other), record: whether `displace` reads
it, which move it emits for it, and on which occurrence the attempt's row appears in the combined view before and after
the moves are applied.

Reproduce under the grant, and record the combined view of both occurrences before `displace` and after its moves are
applied: a $100 receipt on Oct 26 decided as `R9.auto`; a $0.00 statement on Oct 28 decided as `R7.statement`; a return
on Nov 2 decided as `R6.failed.reopen`; then a schedule change that gives the occurrence a successor. Then vary the
history: no statement; the return before the statement; a failure instead of a return; a live payment alongside.

**Sufficient evidence.** The path in order with `path:line`; the state × state table above with the emitted move and
the row's occurrence before and after; the recorded outputs of each reproduced history; the tests that pin each row of
the table (name them, or say none).

**Why it matters.** A successor occurrence's paid and owed view is computed only from what reaches it, and the move
decides what reaches it.

### M02 · D · outcome writers: everything that can change one occurrence's `settled` / `remaining` / basis

**Directive.** For one occurrence, find every record, field and operation that can change its combined `settled`,
`remaining` and basis: allocations of each state, `balanceAssertion`, `statementDate`, `closedAsOf`, `noticeSentAt`,
`set_closure`, `clear_closure`, `unclose`, succession moves, reversals, suspensions, merges, and anything else. For each,
give the operation's entry points and the records it writes for that occurrence. Then document exactly how the combined
view (`combine.ts`, including around `:151-156`, and any other site) combines them when the basis is a balance
assertion and when it is not: for each attempt state, which records its contribution is read from, and on which
occurrence each of those records sits when it is read.

**Sufficient evidence.** The list of writers with entry points and records written; the combining arithmetic with
`path:line`, per attempt state and per basis; any ordering among operations that the combined view observes.

**Why it matters.** The occurrence's owed amount and its settled flag are what a reminder decision reads; every input
to them is a way to change them.

### M03 · B · contract: occurrence state moves and the representation of succession

**Directive.** Document the exact shape and semantics of `move_cycle_state`, `MOVED_FIELDS`, `replaces`, and any other
representation of a predecessor/successor relation between occurrences (in `src/engine/`, `src/records/records.ts`,
`src/core/types.ts`, `src/ports/host.ts`). For each occurrence field and each allocation-carried field: is it moved,
copied, left, or cleared on succession; who produces the relation; and every reader of the relation and of each moved
and unmoved field, with what each reader does with it.

**Sufficient evidence.** Field-by-field table with optionality and moved/unmoved status; producers; readers with
`path:line`; serialization or validation of these records; anything a reader would not expect.

**Why it matters.** What a successor holds, and who looks across the relation, bound what any later computation on the
successor can see.

### M04 · I · joint consistency: allocations of one attempt across occurrences

**Directive.** For one payment attempt, establish which allocation combinations can coexist: several reversed
allocations on different occurrences; reversed plus live; suspended only; merged; reversed on an occurrence that later
gains a successor. For each combination, name the operations and the event histories that produce it, which later
operations change or erase each allocation, and which combinations cannot occur in a valid history (with the evidence
that excludes them).

**Sufficient evidence.** Coupling rules with `path:line`; a reachable-history example for each reachable combination;
the excluded combinations with their exclusion evidence; histories that remain indistinguishable to the combined view.

**Why it matters.** Whatever rule places an attempt's row or picks its occurrence has to cover every combination that
can exist.

### M05 · B/C · specified behavior: schedule change, succession, and owed amount after returns

**Directive.** Document what `context/specs/` (including DD-09, S-64 with each of its cases, and any other schedule-change
scenario) and `context/CONTRACTS.md` specify for: moving an occurrence on a schedule change; what state and which
payments carry to the successor; how a payment that fails or is returned after a statement contributes to what is owed;
when an occurrence counts as settled. Then establish S-64 case e as built: does a cycle holding only a reversed
allocation get displaced, which tests pin it, and does that agree with the scenario's text.

**Sufficient evidence.** Quoted spec and contract text with file and heading; for S-64 case e, the built behavior with
`path:line` and test names; every place where spec and code disagree, or where the spec is silent.

**Why it matters.** The repair's regression tests must assert the spec's requirement, and a change to succession must
keep the specified cases true.

### M06 · F · lifecycle: an occurrence that has been succeeded

**Directive.** Walk an occurrence through: created → holds allocations of various states → gains a successor → its
state moved → later events arrive (a new receipt, a failure, a statement, a correction, a card answer, a replay of an
earlier decision). For each stage, record what every reader (combined view, owner resolution, `relate.ts`, `decide.ts`,
`replay.ts`, card building) sees on the predecessor and on the successor, and whether anything reads or writes the
predecessor again.

**Sufficient evidence.** Per stage: how it is reached, each reader's view with `path:line`, and whether any path leads
back to the predecessor.

**Why it matters.** Records left on a predecessor matter only if something reads them; records needed later matter only
if they are where the reader looks.

---

## Group 2: Choosing an attempt's occurrence

### M07 · J · other deciders: an attempt's current, latest, holding or recorded allocation and occurrence

**Directive.** Find every site that decides which allocation or occurrence belongs to a payment attempt, however named:
current, latest, holding, last-held, recorded occurrence, row placement, the occurrence fed to `correctionFacts` or
`unclose`. Start points include `src/engine/relate.ts:94-98`, `src/engine/combine.ts:288-298` and `:321-325`, and
`src/engine/decide.ts:325` and `:841`; search for others. For each site: its inputs, its ordering keys (array position,
`reversedAt`, `mergedAt`, id, anything else), its tie-breaks, and its result when the attempt has zero live
allocations, one, or several. Then compare the sites against each other for every combination M04-style histories can
produce.

Reproduce under the grant: an ended attempt with two reversed allocations, Oct reversed first and Nov reversed later,
supplied in both array orders; record each site's result and the decision's recorded `occurrence` and rule. Then a live
attempt whose only allocation is suspended by a schedule change; record each site's result and what `correctionFacts`
and `unclose` receive.

**Sufficient evidence.** Enumerated list of deciding sites with `path:line` and the searches used to find them; per
site the ordering rule; a comparison table across sites by input combination; reproduced outputs.

**Why it matters.** An attempt's occurrence is used both by decisions and by the combined view; every site that
answers it has to be known before any of them can be relied on.

### M08 · A · path trace: where the chosen occurrence goes

**Directive.** From each site found in M07 (or, independently, from `relate.ts` and `combine.ts`), trace the chosen
occurrence forward to every final consumer: the occurrence recorded on a decision, `correctionFacts`, `unclose`, the
combined view's row placement, card `occurrences`, revision stamps, emitted changes. Record each branch whose outcome
depends on which occurrence was chosen.

**Sufficient evidence.** Each consumer with `path:line`; the value-dependent branches; the tests that pin them.

**Why it matters.** The consequence of choosing one occurrence over another is only visible at its consumers.

### M09 · B · contract: ordering timestamps on allocations

**Directive.** For `reversedAt`, `mergedAt`, any suspension timestamp, and any other time field used to order
allocations or attempts: document its type, which operation writes it, from what source (device clock, an injected
clock, the email's date, a statement date, an event index, anything else), whether monotonicity or uniqueness is
assumed or checked anywhere, and every reader that sorts or compares on it. Also record what the specs and contracts
say about time sources for ordering and determinism (including the design principles in
`context/specs/BillTap-Email-Payment-Detection/00-Overview.md`).

**Sufficient evidence.** Per field: writer, source, readers with `path:line`; quoted spec text; what happens when two
values are equal or out of order with the events that produced them.

**Why it matters.** An order taken from a clock is only as stable as the clock, and replay must give the same result.

---

## Group 3: Claim ownership resolution — step order and several matches

### M10 · A · path trace: owner resolution of a `received` claim, step by step

**Directive.** Trace owner resolution for a `received` claim (`src/engine/owner.ts`, including around `:423-443` and
`:459-477`, and everything it calls) from entry to the rule outcome and the card. List every step in execution order;
for each: its inputs (amount, date windows such as five days, confirmation number, verification verdict, attempt state:
live, ended, failed, returned, undone by the user; reported failures on record; user entries), what it matches, how it
handles zero, one and several matches, and whether it ends resolution or falls through.

Reproduce under the grant, recording rule, card kind and the attempts and entries the card names:
- (a) a user-undone $100 attempt of Nov 1 with no confirmation number; a live $100 attempt of Nov 4 with confirmation
  number C123; a verified receipt naming C123. Vary: the undone attempt carries a different number; carries C123; the
  receipt carries no number; the undone attempt is outside the date window.
- (b) a $100 receipt dated Nov 10, with two reported failures on record that are tied to no attempt: a failure of Nov 12
  and a return of Nov 8, supplied in both orders. Vary: only one of them; both on the same side of the receipt date.

**Sufficient evidence.** The ordered step list with `path:line`; a table of each reproduced input and its outputs;
the tests that pin each step and each step-order interaction.

**Why it matters.** Which step runs first, and what a step does with several candidates, decides which payment a
receipt is attached to or asked about.

### M11 · B · contract: `reportedFailures`

**Directive.** Document `EngineState.reportedFailures` (`src/core/types.ts:61-67`) and `reportedFailuresOf`
(`src/engine/owner.ts:307-313`): each field and its optionality; what a reported failure tied to no attempt is and how
it arises; every producer (in `src/`, `src/ports/host.ts`, and in specs or contracts for S6 or any other supplier);
whether any order, uniqueness or id scheme is specified or enforced; and every consumer, with how each selects among
several entries and which entry's fields (date, kind, amount) drive its result.

**Sufficient evidence.** Field table; producers and validators; quoted specified-order text or its absence; consumers
with `path:line` and their selection rule.

**Why it matters.** A consumer that selects among several entries depends on the order and identity the producer
supplies.

### M12 · C · assumption: the recorded rules about several candidates and about identifiers naming live and ended payments

**Directive.** Establish what the repository records about two rules referred to as (1) the cycle 16/17 (A30, A31) rule
that several possible payments are asked about rather than picked by order, and (2) the cycle 9 rule that an identifier
naming a live payment and an ended one names the live one (`src/engine/owner.ts:436`). For each: where it is stated
(tests such as `reviewCycle9`, `reviewCycle16`, `reviewCycle17`, code comments, `context/CONTRACTS.md`, specs), its
exact scope (claim kinds, record collections, attempt states including undone, which steps of owner resolution), and
every code path that implements it. Also document what the specs say about matching precedence between a confirmation
number and an amount/date match, and about how an undone attempt participates in matching.

**Sufficient evidence.** Each rule as it exists, differently, or not at all, with `path:line` and quoted text; the paths
implementing it; the paths of the same kind that do not.

**Why it matters.** A rule's recorded scope determines which paths it already governs and which it does not.

---

## Group 4: Proposals and cards built from several candidates

### M13 · A · path trace: from a several-candidate result to proposal and card

**Directive.** For every owner-resolution result that carries more than one candidate (a link with several, several
bills, and any other), trace into the proposal (`owner`, `candidates`) and into each card kind built from it: the
reconcile card for `R6.several` / `which_payment_failed` (`src/engine/decide.ts:607-613`), review cards
(`:616-621`), the several-bills path (`:672-690`), the candidates computation around `:524`, and any other. For each,
record how `occurrences`, `options`, attempts and entries are filled, and from which fields of the result (including
`res.owner.options`, `res.occurrence`, `cycles`).

Reproduce under the grant: a failure that fits an email payment on the Oct occurrence and a user entry (`p-1`) on the
Nov occurrence; record the rule, the proposal's `owner` and `candidates`, and the card's `occurrences`, `options`,
attempts and entries. Vary: both candidates on one occurrence; candidates on three occurrences; review rather than
reconcile.

**Sufficient evidence.** Per result kind × card kind: the fill rule with `path:line`; reproduced outputs; tests pinning
each.

**Why it matters.** A card records which occurrences it concerns, and its answer acts on what it offers.

### M14 · B · contract: the Card record, its revision stamps, and staleness

**Directive.** Document the Card record (`src/records/records.ts`, including `:154-155`) and anything that produces or
reads it: each field, the per-occurrence revision stamps, how answers and options are represented, and what an answer
may change. Then document what the specs and `context/CONTRACTS.md` say about card staleness, the occurrences a card
must name, options, and any S6/S7 obligations on cards. Mark each part specified, built or available.

**Sufficient evidence.** Field table with optionality; producers and readers with `path:line`; quoted spec text; the
specified / built / available split.

**Why it matters.** Whether a card can go stale depends on which occurrences' revisions it records.

### M15 · D · outcome writers: what applying a card's answer can change

**Directive.** For an answer to each card kind found in M13 (or independently), find every operation that applies it,
and which occurrences, attempts and entries it can change. Compare that set against the occurrences the card records.
If the code that applies answers is not built at this revision, say so and document what the specs say it does.

**Sufficient evidence.** Each applying operation with entry point and the records it writes; the comparison per card
kind; built or specified-only status.

**Why it matters.** An answer acts on records; the card's recorded scope governs when the answer is still valid.

---

## Group 5: Decision identity and replay

### M16 · B/G · contract: the decision key

**Directive.** Document the decision key: its shape and construction (`src/engine/decide.ts:79-83` and any other
producer), every consumer (`src/engine/replay.ts:43`, `src/records/records.ts`, the store interface in
`src/ports/host.ts`, deduplication, anything else), the uniqueness each consumer assumes, and its serialization. List
every key shape present in tests, fixtures and snapshots in the repository (observed) and every shape the code can
produce (producible); the repository cannot show what deployed devices hold. Record what the specs and contracts say
about decision identity.

**Sufficient evidence.** Construction with `path:line`; consumers and their uniqueness assumptions; observed and
producible shapes; quoted spec text or its absence.

**Why it matters.** Stores and replay locate a decision by its key; what the key distinguishes bounds what they can
tell apart.

### M17 · A · path trace: an interpretation with several claims, through decide and back through replay

**Directive.** Trace an interpretation carrying several claims through `decide` (`src/engine/decide.ts`, including
`:118-123`) into units, proposals and recorded decisions, and back through `replay` (`src/engine/replay.ts`). Reproduce
under the grant: one event with two `received` claims ($100, then $40); record each unit's key, recorded rule and
replayed rule. Vary: the claims in the other order; two claims of different kinds; three claims of one kind; two
`failed` claims.

**Sufficient evidence.** The path with `path:line`; per reproduced input, key / recorded rule / replayed rule; tests
pinning multi-claim events.

**Why it matters.** Replay is promised to rebuild each recorded decision from its stored inputs.

### M18 · B/C · contract: C6 and claims per interpretation

**Directive.** Document what the parser contract C6 and any other spec or contract text state about the claims one
interpretation may carry: how many, of which kinds, whether two of one kind may appear, and in what order. Then find
where interpretations enter the engine and whether any seam in `src/` checks these properties.

**Sufficient evidence.** Quoted C6 text with file and heading; entry points with `path:line`; validators found or the
searches that found none.

**Why it matters.** What the engine must handle depends on what its input contract allows.

### M19 · H · producer execution model: replay

**Directive.** Establish how `replay` executes: what it reads (stored decision, stored context, stored verdict, the
order of collections in stored context), how it selects the unit to rebuild for a stored decision, its phases, and
which properties of its inputs it relies on. Record whether stored context keeps the order in which collections were
supplied, and whether replay would detect a recorded decision it rebuilds differently.

**Sufficient evidence.** Phases and selection with `path:line`; what is stored and in what order; the detection
behavior with tests.

**Why it matters.** Replay can only reveal a difference that its stored inputs and selection let it reproduce.

---

## Group 6: Order dependence across the engine

### M20 · J · other deciders: every selection of one element from a collection

**Directive.** Enumerate every site in `src/engine/` and `src/records/records.ts` that selects one element or a subset
from a collection: `find`, `findIndex`, `[0]`, `at(-1)`, `[length - 1]`, first-match loops, early returns inside loops,
`reduce` picks, sort comparators and their tie-breaks. For each site: where the collection comes from (supplied through
`EngineState` or decision context, or derived inside the engine); whether the engine fixes its order before selecting,
and with which keys (is the order total, or can ties remain); how several matches are handled; and whether the result
reaches a rule, a card, a recorded field or a key. Include `billAttempts` and the first match at
`src/engine/owner.ts:459-462`.

**Sufficient evidence.** The enumerated population with `path:line`, stating the search patterns used; per site the
four properties above; the sites whose result can change with supplied order, each with a reproduced or derived case.

**Why it matters.** The same email, rules and stored verdict must give the same result whatever order records arrive
in.

### M21 · B · contract: order, uniqueness and identity of every supplied collection

**Directive.** For every collection in `EngineState` and in the decision context (the context fields counted by
`checkFacts` and `decodeDecisionInputs`, and any other): document whether the specs, contracts or `src/ports/host.ts`
specify its order, uniqueness and id scheme; whether any seam normalizes or validates them; and whether the order is
part of what is stored for replay.

**Sufficient evidence.** Per collection: specified properties with quoted text or "not specified"; normalizers and
validators with `path:line`; storage of order.

**Why it matters.** A selection rule is deterministic only against the guarantees its input actually has.

---

## Missions that unblock the most others

1. **M20** (every selection from a collection): its population feeds M07, M10, M11, M13 and M17.
2. **M07** (an attempt's occurrence deciders): M01, M02, M08 and M13 depend on which rule places rows and records
   occurrences.
3. **M10** (owner resolution step order): M11, M12 and M13 read its result kinds.
4. **M05**, **M12**, **M14**, **M18** (specified behavior): the regression tests assert these requirements.
5. **M16** (decision key): M17 and M19 depend on its consumers.
