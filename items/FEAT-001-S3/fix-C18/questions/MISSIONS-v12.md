# Date bounds and payment corrections in the decision engine

The engine in `src/engine/` relates a dated claim about a payment to a payment and a billing cycle, decides an outcome, and applies changes from which a combined view derives what the cycle still owes. These missions establish how date bounds are computed, what each depends on, how sequences of corrections are processed, and who consumes the results.

Paths and symbols named below are starting points, not boundaries. Follow the behavior wherever it lives. "Date bound" means any earliest or latest date, window, floor, cap, tolerance or cycle opening that decides whether a dated claim can relate to a payment or cycle, whatever the code calls it. Report facts at the revision in `CONTEXT.md`.

## Group 1: Date bounds and their inputs

### M01 · A path trace
**Directive.** Trace how a verified claim that a payment failed or was returned, carrying an amount, a payment date and an effective date, becomes (a) a matched payment or no match, (b) a rule and proposal, (c) stored changes, and (d) the cycle's remaining amount and settled state. Start at `decide` and continue through `applyChanges` to the combined view and every reader of it in the repository. Cover claims with and without a confirmation number, and with either date absent. Cover each kind of payment the engine can hold: host payment, email-derived payment, user entry.
**Sufficient evidence.** The ordered path with `path:line`; at every date comparison, which claim date and which bound are compared, and whether the comparison is inclusive; every branch, default and fallback; the result when several payments or none fit; the tests that pin each step.
**Why it matters.** It fixes which comparisons decide whether a correction reaches a payment.

### M02 · B contract
**Directive.** Document every function or expression in `src/engine/` that produces a date bound, including those in `relate.ts` and `owner.ts`. For each, give its formula, the condition that selects it over any other bound, and every caller.
**Sufficient evidence.** A complete table: symbol, `path:line`, formula with constants and units, inputs, selection condition, callers, behavior when an input is missing. For each input, say where it is stored or derived, and whether it is fixed once recorded, or can change later and through what kind of change. State the searches that make the table complete.
**Why it matters.** A bound's value over time is determined by the inputs it reads.

### M03 · B contract
**Directive.** Document how `src/engine/combine.ts` and anything it calls decides which payments count toward a cycle. For every kind of payment and every status or flag it can hold, establish whether it counts, whether it remains visible in the combined result, and whether any of its dates enters any date bound.
**Sufficient evidence.** A table over the full set of kinds × statuses/flags with `path:line` for each cell; the exact fields the combined result exposes; every reader of the counted set other than the remaining-amount arithmetic.
**Why it matters.** It shows where payment status and date computation share an input, if anywhere.

### M04 · B contract
**Directive.** Document how the opening and closing dates of a cycle, and of the cycle after it, are established: recorded values, values derived from the schedule, provisional values, and any adjustment made to them. Include the role of the schedule revision, statement dates, closures, and the presence or absence of a following cycle.
**Sufficient evidence.** Every source of each date in precedence order with `path:line`; when one source replaces another; whether the ranges of adjacent cycles can overlap or leave gaps, with a literal example of each case the code permits; what the engine does with a date that falls in an overlap or a gap.
**Why it matters.** Adjacent cycles' ranges determine whether one date can relate to one cycle, several or none.

### M05 · J other deciders
**Directive.** Find every site that decides either of these facts, however named or represented: "this dated claim is within reach of this payment or cycle" and "this correction is about this payment". Include receipts, scheduled notices, failures, returns, cancellations, statements, user answers, and reads of evidence stored earlier.
**Sufficient evidence.** Each site with its test and the bound it uses; for the inputs the types allow, whether the sites agree, with a literal input wherever they differ.
**Why it matters.** The same fact tested at several sites can have several values.

## Group 2: Sequences of corrections and state between them

### M06 · A path trace, with execution
**Directive.** On a disposable copy, using `decide` and `applyChanges`, run the history below in both delivery orders and record what each step does. Setup: one cycle owing $200 with no payment counted; a $100 host payment dated October 10; a $50 host payment dated November 1; a schedule whose date used for the following cycle's provisional opening is November 15. Correction X: a verified return of the $100 payment, effective November 2. Correction Y: a verified return of the $50 payment, effective November 3. Each correction carries its payment's amount and payment date and no confirmation number. Hold everything else equal between runs.

Then vary one dimension at a time: failed / returned / cancelled; host payment / email-derived payment / user entry; confirmation number present or absent; payment date present or absent; provisional or recorded opening of the following cycle; current or older schedule revision; a statement figure on the cycle; effective dates before, on and after each applicable bound; both corrections supplied in one event; three payments with three corrections in every order.
**Sufficient evidence.** For each run and step: rule, matched payment, value of each date bound consulted and its inputs, proposed changes, cards, evidence stored, and the resulting statuses, remaining amount and settled state. The literal setup used, including any value this mission leaves open. A statement of which combinations were run and which were not. Source lines explaining each result.
**Why it matters.** It records the engine's behavior over sequences rather than single claims.

### M07 · D outcome writers
**Directive.** For the recorded outcome of one payment, and for the remaining amount of the one cycle it belongs to, find every operation that can change either, or that can change any input of a date bound later used for that payment or cycle. Consider at least: receipts, scheduled notices, failures, returns, cancellations, user entries, undo, merges, user answers to cards, statements, closures and their lifting, schedule changes, moves between cycles (`displace`), and a new host read.
**Sufficient evidence.** Each operation with its entry point, every record it writes, and the bound inputs it adds, removes or alters. For each pair of operations acting on one cycle, whether the result of the second depends on the first having been applied, with the lines that create or prevent the dependence. State whether the pair list is enumerated or only sampled.
**Why it matters.** It covers all operations sharing these inputs, not one pair.

### M08 · I joint consistency
**Directive.** Establish what is retained about a payment and its cycle after the payment's status changes to failed, returned, cancelled, undone or merged: paid date, effective date of the change, date the change was observed, prior status, allocation, cycle, source event. Establish the rules relating these records, and which later operation erases or alters each.
**Sufficient evidence.** Each retained field with writer, reader and `path:line`, separately for each kind of payment, including what a host read supplies; which facts come from the claim, the host or the device clock; combinations that cannot coexist; distinct histories whose retained records are identical, with a literal example if any exist.
**Why it matters.** Later computation can use only what the records still distinguish.

### M09 · H producer execution model
**Directive.** Establish how the engine processes several claims and several events: what one call receives, whether claims in one event see each other's changes, what order inputs are taken in and who supplies that order, and whether anything re-evaluates an earlier decision or stored evidence after a later change.
**Sufficient evidence.** Phases and state visible in each; every sort or explicit order with its key; obligations the types, comments or `context/` place on the caller regarding order; every path that reconsiders an earlier decision, or the searches that found none.
**Why it matters.** It determines which state each decision is computed from.

### M10 · G already-issued state
**Directive.** Establish what a stored decision and its replay context contain about date bounds and their inputs, and how `src/engine/replay.ts` uses them. Determine whether a bound is stored, recomputed, or both, and what version or shape checks apply.
**Sufficient evidence.** The serialized shape with producers and validators; for a decision made before and one made after another payment on the cycle changed status, what replay reads and returns; how a stored decision behaves if the function computing a bound returns a different value from the one it returned originally; shapes marked observed or only producible.
**Why it matters.** Replay relates stored inputs to whatever the current computation returns.

## Group 3: Consumers of the results

### M11 · A path trace
**Directive.** Trace what happens when a verified correction relates to no payment, to several, or to a payment only outside every applicable date bound. Follow it to every final consumer in the repository or stated in `context/`: cards, recorded evidence, reported failures, activity or audit records, reminders, late-fee handling, settled state.
**Sufficient evidence.** For each case, the rule, proposal, changes and user-visible result; whether the correction is retained and in what form; every later operation that reads the retained form and its effect; every way the user or a later event can still attach it to a payment. Mark a consumer not yet built as such, with its stated contract.
**Why it matters.** It establishes what is visible and recoverable after a non-match.

### M12 · J other deciders
**Directive.** For every date bound in the engine, find every consumer of its value or of a result derived from it, including consumers outside failure and return handling, such as receipts, statements, closures and cycle moves. For each, establish what changes in its output when the bound moves one day earlier or later.
**Sufficient evidence.** Consumer list with `path:line`, claim kinds served, and the output on each side of the bound; cases where a date becomes related to two payments or two cycles, or to none, and the resulting outcome; the final observation for each. State the searches that establish completeness.
**Why it matters.** One value may serve several decisions with different effects.

## Group 4: Stated requirements and tests

### M13 · C assumption
**Directive.** Establish what the governing texts state about: the order in which emails or events are processed and its permitted effect on results; which payment and cycle a failure, return or cancellation belongs to; how late such a correction may take effect or arrive; when a cycle opens and closes for this purpose; and what happens when attribution is uncertain. Read all of `context/`, including `03-Decisions-and-scheduling.md` around line 21, and the governing references listed in `CONTEXT.md`.
**Sufficient evidence.** Each statement with file and line, a short paraphrase, its scope and qualifiers, and whether the document presents it as a requirement, a ruling, a proposal or an example. List every exception or limit stated. List topics on which the texts are silent, and statements that conflict.
**Why it matters.** It separates stated rules from behavior that only the code defines.

### M14 · C assumption
**Directive.** Establish which tests and written scenarios exercise date bounds for corrections, provisional or recorded cycle openings, or more than one correction on a cycle, and what each asserts.
**Sufficient evidence.** Each test or scenario with `path:line`, its literal dates and amounts, the bound it exercises, and its assertion; whether it runs one order of events or several; any assertion that holds only for a particular bound value; which of these no test exercises: each correction kind (failed, returned, cancelled), each payment kind (host, email-derived, user entry), confirmation number or payment date absent, provisional and recorded openings, older schedule revisions, a statement figure on the cycle, two or more corrections in one event, and two or more corrections in each order.
**Why it matters.** It identifies the behavior currently pinned and the behavior left unpinned.

## Missions that unblock the most others

1. **M02**: the bounds and their inputs underlie M05, M07, M10 and M12.
2. **M06**: literal results over sequences give M07, M09 and M11 concrete cases.
3. **M13**: stated rules give every observed result something to be compared with.
4. **M08**: retained facts limit what any later computation can read.

Each group can be researched independently. Where a mission needs a fact from another group, establish it directly from the source.
