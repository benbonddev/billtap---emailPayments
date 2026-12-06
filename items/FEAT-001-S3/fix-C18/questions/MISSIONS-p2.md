# Missions: outputs of the FEAT-001-S3 decision engine at `f91b06b` for a set of constructed inputs

The decision engine under `src/engine/` (with `src/records/records.ts`) is pure: its entry points (`decide`, `replay`,
`displace`, `applyChanges`, and the combined view `combinedOf` / `combineCycle`) take stored state, a host read and
email events and return proposals, plans, changed state and per-cycle views. These missions ask what those entry
points return, field by field, for a fixed list of inputs, built against the source exactly as it stands at revision
`f91b06bc17197723cd85dcfa5470a7666c38262e`.

## How every mission is worked

**Roots.** `/home/claude/billtap---emailpayments-src/src` and `/home/claude/billtap---emailpayments-src/context` at
`f91b06bc17197723cd85dcfa5470a7666c38262e`; `/home/claude/billtap---emailpayments-design` (read-only copies of design
documents). Read them; change nothing in them and leave their Git state untouched.

**Running code.** Copy the source tree to a disposable directory outside the roots (for example under `/tmp`). There,
and only there, `npm ci`, `npx jest <file>` and `npm run typecheck` may be run. Write probe test files only in that
copy. Existing test helpers in the tree (for example `fixturesA.ts`) may be used.

**What each case is.** Each case below is an input description. Build it against today's code, call the entry points
it involves, and report what comes back. No case comes with an expected result; report what the code produces.

**Report for every case (the standard fields).** For each call made:
- the input as built (the probe's code or a literal of the arguments), and every value you chose where the case
  description leaves one open (bill kind, due dates, ids, amounts, dates, binding, signer, which event carries which
  claim); where two reasonable choices give different results, build and report both;
- what the call returned: `outcome`, `rule`, `owner` (its kind and every field), `occurrence`, each card (kind,
  `occurrences`, `options`, `attempts`, `payments`, amount, `paid`, and any other field), proposal `candidates`,
  `changes` (each change's kind and fields), `facts`, and any key or id the proposal carries; for `displace`, the
  whole plan (moves, pickers, proposals, changes); for `replay`, its whole result;
- any thrown error (type and message);
- whether any argument differs after the call from before it;
- where a cycle's money is involved: the combined view of every cycle the case touches, before and after each step
  (`remainingCents`, `settled`, the balance basis, and every row with its kind, payment or entry id and amount);
- the branch each call took through the engine, as `path:line`, from the entry point to the returned value.

Where a case names several orders or variants, report every one separately. Where a case asks for a sequence of
emails, process each email as its own `decide` call, apply that call's changes with `applyChanges` before the next
call, and report the standard fields after every step.

**When a case cannot be built.** If a function, field, record kind or value the case description needs does not
exist at the revision, or the description is missing something the code requires, say exactly what is absent or
missing. If a nearest input today's code accepts exists, you may also build and report it, labelled as a substitute
and with its differences listed.

**Evidence and reach.** Cite code as `path:line` with what is there. Mark each conclusion *observed*, *enumerated*,
*derived*, *excluded* or *unresolved*. End each mission with a coverage line: files read, searches run, tests and
probes executed.

---

## Group 1 · Schedule-change moves and allocation placement

### M01 · C and B · identifiers and input shapes for schedule-change moves and allocation placement
**Directive.** Establish whether each of these exists at the revision, where, and its exact signature or shape:
`displace`, `reallocate`, `move_cycle_state`, `suspend_allocation`, `cycleFacts`, `combineFacts`, `combinedOf`,
`combineCycle`, `occurrenceOfAttempt`, `lastHeldAllocation`, `needsPlacing`, `withdrawnPayments`, `applyChanges`,
`MOVED_FIELDS`, `balanceAssertion`, and the allocation fields `reversedAt`, `suspendedAt`, `mergedAt`. Document how
an allocation, an attempt (and its states: live, accepted, scheduled, confirmed, ended, failed, returned, withdrawn or
undone), a user's entry (and its `intent`), and a host read are shaped; how a host read states that one occurrence key
has a successor replacing it (including any `replaces` field); and how a `displace` result is applied to state.
**Sufficient evidence.** For each identifier: exists as named / exists under another name (which) / absent, with
`path:line`. For each shape: every field with optionality, its producers and its readers.
**Why it matters.** Every case in this group is built from these shapes; an absent identifier decides whether a case
can be built.

### M02 · A · a replaced key whose cycle holds ended payments, moved to its successor
**Directive.** For each case, build the state, call `displace` with a host read that lists a successor replacing the
cycle's key, apply the plan, and report the standard fields, including the combined view of the replaced cycle before
the move and of the successor (and the replaced key) after applying it.
- **C18-1a.** A bill whose cycle receives: a verified $100 receipt dated Oct 26 (processed and applied), then a
  verified $0.00 statement dated Oct 28 (processed and applied), then a return of that payment dated Nov 2 (processed
  and applied). Then a host read lists a successor replacing the cycle's key.
- **C18-1b.** A replaced key: amount owed 10000, no expected amount, no balance figure; a $100 email payment of Oct 17
  returned Oct 19; the user's $40 entry of Oct 20 with intent `settled`; a successor replacing the key. The host read
  lists the $40 entry on the successor, with the successor owing 10000.
For each case, also trace how the combined view of the successor computes `remainingCents` and `settled`, naming
every row and figure that enters it; list the replaced cycle's rows before the move beside the rows of the successor
and of the replaced key after it.
**Sufficient evidence.** The plan's moves listed one by one with the allocation each concerns and its marks; the
before and after combined views; the computing path with `path:line`.
**Why it matters.** Shows which allocations and figures a move carries and what the successor's view is built from.

### M03 · A · `displace` across allocation mixes, with and without a successor
**Directive.** Build and report the standard fields for:
- **C18-1c.** A replaced key holding a reversed, a suspended and a merged allocation beside a live one, with a
  successor replacing the key. For every allocation: whether the plan re-keys it, to which key, and each of its marks
  (`reversedAt`, `suspendedAt`, `mergedAt`, and any other) before and after applying.
- **C18-1d.** No successor; the cycle holds only a reversed allocation (S-64 case e). Report the plan. Locate the
  existing S-64 tests and run them; report each result.
- **C18-1e.** No successor; the cycle holds a live allocation (S-62). Report every picker (per attempt: how many, its
  `occurrences` and `options`) and every `suspend_allocation` change with the allocation it names. Locate the existing
  S-62 tests and run them; report each result.
Trace the branch `displace` takes for each case, from entry to the returned plan.
**Sufficient evidence.** Per-allocation before → after table; plan contents; branch path with `path:line`; named test
results.
**Why it matters.** Shows how `displace` chooses what to move or ask about for each mix of allocation states.

### M04 · A · which cycle an attempt with several allocations is placed on, across array and id orders
**Directive.** For each case, build every listed order and report: the decision's `occurrence` (for a decision made
about that attempt; state which event you used), the result of `occurrenceOfAttempt` (and `lastHeldAllocation` if it
exists), and the cycle on which the combined view places the attempt's row (failed, withdrawn or other), per cycle.
Record each allocation's `id`, cycle, `reversedAt`, `suspendedAt` and position in the array.
- **C18-2a.** An ended attempt with two reversed allocations: one on Oct, reversed first; one on Nov, reversed later.
  Both array orders.
- **C18-2b.** A withdrawn attempt (built by supplying a split payment, partly displaced, then undone) with a live
  allocation L on one cycle and a suspended allocation S on another. Both array orders × both id orders (S's `id`
  sorting above L's, and below).
- **C18-2c.** Two allocations of one attempt reversed at one instant (equal reversal time), one of which was suspended
  before (a failure reversing a live and a suspended allocation together). Both array orders × both id orders.
For every rule you find that picks one allocation of an attempt, find every other place in the engine that picks one
allocation of an attempt (however named), and report for each its ordering keys, its tie-breaks, and whether the
places agree on these cases.
**Sufficient evidence.** A table per case: order × (decision `occurrence`, `occurrenceOfAttempt` result, row's cycle
per cycle view); every allocation-picking site with `path:line` and its keys.
**Why it matters.** Shows, for each reader that picks one allocation of an attempt, how its pick reacts to input order.

### M05 · A · `needsPlacing` after suspension, rescheduling and confirmation
**Directive.** Build and report the standard fields plus, for every open occurrence, the `needsPlacing` result:
- **C18-2d.** The sequence seq2: a scheduled payment displaced (its allocation suspended), rescheduled (its suspended
  allocation reversed and a new live allocation made), then confirmed. Report after each step: each allocation's
  marks, `needsPlacing` per occurrence, and the rows per cycle in the combined view. If a sequence named seq2 exists in
  the tests, cite it and say whether your build matches it.
- **C18-2e.** A suspended allocation of an accepted payment (DD-09 (1)), not placed. Report `needsPlacing` per other
  open occurrence. Locate the existing S-55 tests and the `displace` tests and run them; report each result.
Trace how `needsPlacing` decides, with `path:line`.
**Sufficient evidence.** Step-by-step tables; decision path; named test results.
**Why it matters.** Shows when the engine lists a payment as needing placing.

---

## Group 2 · Supply order, event identity and entry-point purity

### M06 · C and B · identifiers and input shapes for ordering and decision identity
**Directive.** Establish whether each of these exists at the revision, where, and its exact signature or shape:
`decide`, `replay`, `displace`, `applyChanges`, the test helper `run()` used across the engine suites,
`claimAmount`, `amountFields`, `withSigner`, `statementAmount`, `unitsOf`, `compareUnits`, `malformedEvidence`,
`repeated_key`, `repeated_event_index`, `malformed_evidence`, `otherEvents`, `acceptedSigner`, `eventIndex`, the
decision key, and provisional ids of the form `@N:M`. Document the shapes of: an event, an interpretation, a claim
(its kinds, including `received`, `failed`, returned, credit and statement claims), a claim's amount fields
(including due, paid, balance, `statement_balance`, credit and minimum-due), a binding and its `current` view, a
signer, the stored decision context `replay` reads, and every array field of the inputs to `decide`, `replay` and
`displace`. Then find every file outside `src/engine/` that imports any engine entry point at the revision.
**Sufficient evidence.** For each identifier: exists as named / exists differently / absent, with `path:line`. Each
shape with its fields, optionality, producers and readers. The import list with the search used.
**Why it matters.** Every case in this group is built from these shapes; the import list bounds who receives the
engine's values.

### M07 · A · the existing suite's `run()` inputs under permutation
**Directive.** **C18-3a.** For every call of `run()` in the engine test suites, run its input as written and again
with each supplied array permuted: once reversed, and once rotated by one position, one array at a time and all at
once. Use a fixed, recorded permutation scheme. For each call and each permutation compare, against the unpermuted
run: `outcome`, `rule`, `owner`, `changes`, cards, `candidates`, `facts`, and the `replay` result of each stored
decision. State the comparison used (deep equality, or a stated normalisation) and report any field that differs only
in ids or ordering of lists separately from fields that differ in value.
**Sufficient evidence.** The number of `run()` calls found (enumerated, with the search), the arrays permuted per
call, and for every call and permutation that differs: the test, the array, the fields that differ, and both values.
**Why it matters.** Gives the full map of which supplied arrays change the engine's results when reordered.

### M08 · A · claims carrying more than one amount, in each order
**Directive.** Build both orders of each case and report the standard fields, plus: the amount the claim was matched
at, the payment or entry it was matched to, each card's amount and `paid`, and the recorded locator of the amount
used (whatever field records which amount was read).
- **C18-3b.** A receipt carrying a due amount 9999 and a paid amount 4000, supplied `[due 9999, paid 4000]` and
  `[paid 4000, due 9999]`. State the payments on record you chose.
- **C18-3c.** A failure carrying `[balance 20000, paid 10000]` and the reverse, with an accepted $100 payment on record.
- **C18-3d.** A statement carrying `[due, statement_balance]` and the reverse, on a bill whose target is the minimum
  due, with no minimum-due amount on the statement. Report `expected` and the recorded locator.
- **C18-3e.** A credit carrying `[paid X, credit Y]` and the reverse, with an accepted payment of amount Y on record.
- **C18-3l.** A receipt carrying only a due amount.
Trace, for each, how the engine chooses among the claim's amount fields, with `path:line`, and find every other place
in the engine that chooses an amount from a claim's amount fields; report each site's rule.
**Sufficient evidence.** A table per case and order; the amount-choosing sites with `path:line`.
**Why it matters.** Shows whether the amount read from a claim depends on the order of its fields.

### M09 · A · the order in which units of one call are decided
**Directive.** Build each case in every listed order and report the standard fields, the order in which the engine
decides units (and emits proposals), and each payment's recorded end date (`endedOn` or its equivalent) after
applying.
- **C18-3f.** One interpretation carrying a failed claim dated 10-12 and a returned claim dated 10-14 against one
  payment; both supply orders.
- **C18-3i.** Events with `eventIndex` 9 and 10 whose units would otherwise rank equally; separately, binding
  revisions 9 and 10. Report the order applied to each and how the values are compared (as numbers or as strings).
- **C18-3m.** Two `received` events of one email: index 0 dated Oct 6 and index 1 dated Oct 5, with different
  confirmation numbers and one amount; both supply orders.
Trace the ordering of units within an event and across events, with `path:line`.
**Sufficient evidence.** Decided order per case and supply order; the ordering keys and comparison functions cited.
**Why it matters.** Later units read state changed by earlier ones; the order is part of the result.

### M10 · A · duplicate binding views and several verified signers
**Directive.** **C18-3g.** Build: two duplicate `current` views of one binding, supplied in both orders; and,
separately, two verified signers, supplied in both orders. Report the standard fields and the recorded
`acceptedSigner` (or its equivalent) for each order. Trace how the engine selects a binding view and a signer, with
`path:line`, and find every other site that selects among bindings or signers.
**Sufficient evidence.** Per-order results; selection sites cited.
**Why it matters.** Shows whether the selected binding and signer depend on supply order.

### M11 · A · replay against reordered context and many proposals in one call
**Directive.**
- **C18-3h.** Take a stored decision whose context carries several `otherEvents`; call `replay` with that list as
  stored and reordered (reversed and rotated). Report the replayed outcome and rule against the recorded ones.
- **C18-3j.** Build one `decide` call that returns twelve proposals. Report every proposal's id and provisional ids
  (their exact form), and the `replay` result of each recorded decision against its recorded outcome and rule.
Trace how `replay` picks the unit it rebuilds, and how provisional ids are formed, with `path:line`.
**Sufficient evidence.** Per-call results; the id-forming and unit-picking code cited.
**Why it matters.** Replay rebuilds one decision from stored context; this shows what it keys on.

### M12 · A · frozen inputs to the entry points
**Directive.** **C18-3k.** Deep-freeze every argument (recursively, every nested object and array) and call `decide`,
`replay`, `displace` and `applyChanges` with it. Report any thrown error, and compare each argument after the call
with a serialised copy taken before (state the comparison). For `applyChanges`, also pass an argument carrying extra
properties beyond its declared type and report which of them the returned state keeps. Find every write the entry
points make to their arguments (assignment, `push`, `sort`, `splice`, `delete` or similar on an input value).
**Sufficient evidence.** Per entry point: throw or not, byte comparison, extra properties kept; every write site with
`path:line`.
**Why it matters.** Shows whether calling an entry point can change its caller's data.

### M13 · A · repeated claim kinds and repeated event indexes
**Directive.** Build each input and report what `decide` returns or throws, the key each proposal carries, the stored
context, and what `replay` returns for each stored decision:
- **C18-8a.** One interpretation with two `received` claims, $100 then $40.
- **C18-8b.** Two events sharing one `eventIndex`.
- **C18-8c.** One kind of claim in two events; one kind in two interpretations of one event; and an input with both
  of the 8a and 8b shapes together.
If `malformedEvidence` exists, call it on each input and report its return. Report whether the parser contract (C6,
under `context/`) states whether an interpretation may carry two claims of one kind, or whether events may share an
`eventIndex`; quote the line. Trace how the decision key is built and how `replay` selects the unit it rebuilds.
**Sufficient evidence.** Per input: proposals with keys, throws, replay results; key-building and selection code; the
C6 text cited.
**Why it matters.** Shows what identifies a decision and whether two decisions can share it.

---

## Group 3 · Matching receipts, failures and credits to payments

### M14 · C and B · resolvers, records on file and matching windows
**Directive.** Establish whether each of these exists at the revision, where, and its signature or shape:
`resolveReceived`, `resolveCorrection`, `resolveCredit`, `reportedFailures`, `reportedFailuresOf`, `billAttempts`,
`EngineState`, the attempt states (live, accepted, undone or withdrawn, failed, cancelled, ended), the confirmation
number field, user entries, the relation values (including `failed_after`), the card kinds `another_payment_email`
and `receipt_after_return`, and the owner kinds `owner` and `existing_attempt`. For each resolver, list in order every
step it takes and every amount tolerance and date window it applies (with `path:line`), and how each step treats more
than one match.
**Sufficient evidence.** Identifier table; each resolver's ordered steps with windows and multi-match handling cited.
**Why it matters.** The cases in this group are built from these records and resolved by these steps.

### M15 · A · a receipt where undone, live and entered payments are on record
**Directive.** Build each case and report the standard fields:
- **C18-4a.** An undone attempt `att-w` ($100, Nov 1, no confirmation number) and a live attempt `att-l` ($100, Nov 4,
  confirmation `C123`); a verified receipt naming `C123`.
- **C18-4b.** An undone and a live payment, both equal in amount to a receipt with no number and both dated close to
  it (state the dates and which windows they fall in).
- **C18-4c.** (i) One live match and no undone payment; (ii) a receipt whose number names only an undone payment.
- **C18-4d.** An undone payment and a user's entry, both equal in amount and dated close to a receipt with no number,
  and no live attempt.
Trace each through the resolver's steps, naming the step that decides and the records each step considered.
**Sufficient evidence.** Per case: standard fields and the decisive step with `path:line`.
**Why it matters.** Shows which payment a receipt is related to when several kinds are on record.

### M16 · A · a receipt where failures are on record
**Directive.** Build each case in every listed order and report the standard fields, plus the relation recorded and
every failure or attempt the engine considered and which it used:
- **C18-5a.** A $100 receipt dated Nov 10; two reported failures on record that name no payment: one dated Nov 12, one
  a return dated Nov 8. Both supply orders of the failures.
- **C18-5b.** A receipt dated on or before every failure on record that fits it (state the records built).
- **C18-5c.** A failed attempt ended Oct 2 and a cancelled attempt ended Oct 9, both carrying the receipt's
  confirmation number; the receipt dated Oct 5. Both supply orders × both id orders.
- **C18-5d.** A failed attempt (effective Oct 1, ended Oct 10) and a reported return dated Oct 3, and a receipt of
  Oct 5. Control: the same with the attempt ended Oct 3.
- **C18-5e.** One email carrying a return of accepted attempt `a1` ($100, effective Oct 8) dated Oct 10, and a $100
  receipt of Oct 12 with no number.
Trace, for each, which steps matched which records and whose date the relation was computed from.
**Sufficient evidence.** Per case and order: standard fields, the records matched by each step, the date used.
**Why it matters.** Shows how failures on record shape a receipt's decision and whether supply order enters it.

### M17 · A · a credit matching accepted payments
**Directive.** Build each case and report the standard fields:
- **C18-6a.** A credit equal in amount to two accepted payments, both within the window the credit path applies.
- **C18-6b.** A credit matching two accepted payments where the earlier by (`effectiveDate`, `id`) has no allocation
  and the later is allocated.
- **C18-6c.** A credit naming one accepted payment's confirmation number while another accepted payment has the same
  amount.
- **C18-6d.** (i) One matching accepted payment; (ii) none.
Trace each through `resolveCredit` (or whatever resolves credits), naming the decisive step.
**Sufficient evidence.** Per case: standard fields and the decisive step cited.
**Why it matters.** Shows which payment a credit is related to when several fit.

---

## Group 4 · Card and proposal contents across cycles

### M18 · J and B · every place that fills a card's cycles and choices
**Directive.** Document the shape of a card and of a proposal's `candidates`, and of an owner carrying several options
(including `options` and `cycles`). Find every site in the engine that sets a card's `occurrences`, `options`,
`attempts` or `payments`, or a proposal's `candidates` (including `askCard`, `paymentIds`, `several()`, the
`which_payment_failed` card and the `displace` picker, and any other, however named). For each, report what it reads
and whether it sorts or removes duplicates. Report how `src/records/records.ts` stamps a Card record with the
revisions of the cycles it names.
**Sufficient evidence.** The list of sites with `path:line` and their sources; the Card record's fields.
**Why it matters.** The cases in this group read these fields; the list shows every producer.

### M19 · A · a failure or interpretations reaching several cycles
**Directive.** Build and report the standard fields, plus the owner's `options` and `cycles`, and every card's
`occurrences` and `options` beside the proposal's `candidates`:
- **C18-7a.** A failure that fits an email payment allocated on the Oct cycle and the user's entry on the Nov cycle.
- **C18-7b.** A call reaching `several()` with two interpretations that reach one cycle.
**Sufficient evidence.** Per case: the values listed and the path from resolver to card, with `path:line`.
**Why it matters.** Shows which cycles a card names when its choices span cycles.

### M20 · A · receipt, credit and correction cards naming payments on several cycles
**Directive.** Build and report the standard fields:
- **C18-7c.** A receipt card, and separately a credit card, whose named attempts or entries sit on different cycles
  from the unit's own cycle.
- **C18-7d.** A correction naming a payment the host lists under two occurrences.
Report each card's `occurrences`, `attempts`, `payments` (order and duplicates included).
**Sufficient evidence.** Per case: the card fields and the code that filled them, cited.
**Why it matters.** Shows how cards list cycles and payments that span occurrences.

### M21 · A · the displacement picker's cycles
**Directive.** **C18-7e.** Build the S-62 input (a displaced key holding a live allocation, no successor) as its tests
do. Report every picker card's `occurrences` and `options`, and whether the displaced key appears in either. Report
which allocations the attempt holds, with their marks, at the point the picker's fields are computed, and trace where
those fields come from. Locate the S-62 tests, run them and report each result.
**Sufficient evidence.** Picker contents; the code that fills them (`displace.ts` and anything it calls), cited; test
results.
**Why it matters.** Shows which occurrences the picker offers.

---

## Group 5 · Statement figures, balance assertions and closures

### M22 · C, B and J · statement records and every site that writes or reads a cycle's balance figure or closure
**Directive.** Establish whether each of these exists at the revision, where, and its shape: statement claims and
their date and amount fields (statement date, amount due, `minimumDue`, past due, template statements, "eligible"
past due), `expected`, `balanceAssertion`, `set_balance_assertion`, `closedAsOf`, `set_closure`, `clear_closure`,
the closure kinds `nothing_due` and `settled_per_statement`, `end_hold`, `statementDate`, `noticeSentAt`, a return's
sent-time date, and a flagged payment. Find every site that writes, replaces or removes a balance assertion, sets or
lifts a closure, or decides whether a $0.00 statement closes a cycle (or earlier cycles), and every site the combined
view reads them from. Locate the tests for S-12 A, S-14, S-42 E and F, `reviewCycle13.test.ts:62-75` and
`reviewCycle16.test.ts:69-72`, and say what each sets up.
**Sufficient evidence.** Identifier table; every writing and deciding site with `path:line` and its conditions; the
tests located.
**Why it matters.** Every case in this group is built from these records and passes through these sites.

### M23 · A · a newer statement after a $0.00 statement and returns
**Directive.** Process each sequence as separate calls (apply each before the next) and report the standard fields
after every step, including the stored balance figure and its date, any closure, and the combined view:
- **C18-9a.** Paid $100 Oct 26; $0.00 statement Oct 28; returned Nov 2; statement Nov 6, $135 due.
- **C18-9b.** Paid $60 Oct 20 and $40 Oct 26; $0.00 statement Oct 28; the $40 returned Nov 2; statement Nov 6, $40
  due; then the $60 returned Nov 10.
- **C18-9c.** As 9a, then paid $100 Nov 4; statement Nov 6, $150 due.
- **C18-9d.** A cycle with a stored statement figure; a payment taking effect on or before that statement's date that
  fails after it (state the sequence built).
**Sufficient evidence.** Step tables per sequence; the sites each step passed through, cited.
**Why it matters.** Shows how a later statement figure combines with earlier figures and payments.

### M24 · A · a statement read again, a closure lifted, older or amount-less statements
**Directive.** As M23, for:
- **C18-9e.** The same statement (same date and amount) read again after a return reopened the cycle.
- **C18-9f.** A stored $0.00 "nothing due" closure of date D, then a verified statement of date D stating $50 due.
- **C18-9g.** (i) An older statement, as in `reviewCycle13.test.ts:62-75`; (ii) a newer statement that sets no
  amount; (iii) S-42 E and F — locate and run those tests and report each result.
- **C18-9h.** On a card bill: a verified past due dated D stating $80.00, then a statement dated D stating $80.00 due
  with a $25.00 minimum.
Report for each step the stored figure, any closure, `expected`, `minimumDue` and the combined view.
**Sufficient evidence.** Step tables; sites cited; test results.
**Why it matters.** Shows how figures of equal or older date and amount-less statements are handled.

### M25 · A · a $0.00 statement and a return, in both reading orders
**Directive.** For each case, process the emails in each listed order (apply each before the next) and report the
standard fields after every step, including closures, balance figures and `end_hold` changes:
- **C18-10a.** Receipt Oct 26 $100; $0.00 statement Oct 28; return Nov 2. Both orders of the statement and the return.
- **C18-10b.** A bill due Oct 15 and Nov 15; $100 paid Oct 10 on the Oct cycle; a template statement for Nov dated
  Oct 20 with an eligible $0.00 past due; a return of the Oct 10 payment dated Oct 25, read before the statement.
  Report the Oct cycle's closure, figure and combined view.
- **C18-10g.** A cycle closed `nothing_due` as of Oct 10 by an earlier $0.00 statement (stored); a $100 payment of Oct
  20 on it; its return dated Oct 28; a $0.00 statement of the cycle dated Oct 25. Both orders of the return and the
  statement.
**Sufficient evidence.** Step tables per order; sites cited.
**Why it matters.** Shows whether the order of reading changes what a cycle owes.

### M26 · A · $0.00 statements without a return, undated, or against a sent-time return
**Directive.** As M25, for:
- **C18-10c.** A $0.00 statement on a cycle with no ended payment; locate and run S-12 A and S-14 and report results.
- **C18-10d.** A $0.00 statement on a cycle whose only payment is flagged (combined view remaining zero, not settled).
- **C18-10e.** An undated $0.00 statement read after a return.
- **C18-10f.** A return dated only by its sent time, read before a dated $0.00 statement; and the reverse order. Report
  any card or question raised. Run `reviewCycle16.test.ts` and report what lines 69-72 assert and whether it passes.
**Sufficient evidence.** Step tables per order; sites cited; test results.
**Why it matters.** Shows how dates (present, absent or sent-time) enter the $0.00 statement path.

---

## Missions that unblock the most others

- **M01, M06, M14, M18, M22** establish the identifiers and input shapes their groups' cases are built from; each
  group's researcher works its first mission first.
- **M06** also says which `run()` inputs exist for **M07** and what lies outside the engine.
- **M22**'s list of figure and closure sites is read by **M23–M26**.
