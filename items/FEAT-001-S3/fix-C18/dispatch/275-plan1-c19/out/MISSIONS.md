# How a bill cycle's status and amount owed are derived, read and changed over time

The engine combines stored email state with the host's read of a bill to say whether each cycle is settled and what remains. These missions document who reads that result, what can change it at any point in the cycle's life, how changes that reach other cycles are recorded and replayed, and how credits, dates and inactive cycles are handled at the revision in `CONTEXT.md`.

## For every mission

- One researcher takes all eleven, in the order given at the end. Later missions may refer back to earlier answers.
- The paths and symbols named are starting points, not limits. Search for the same fact under other names and in other places.
- Cite every statement about code as `path:line`. Mark each finding **specified** (`context/specs/` or another governing text, with the line), **built** (code at the pinned revision does it) or **available** (a consumer can reach it, and under which conditions). Say where the specs and the code differ.
- The host repository is not mounted. For host behavior use what `context/` records, and call it specified or recorded, never built.
- For every behavior documented, name the tests that pin it: file, test name, and the exact value or output asserted. Say so where none does. Include generated, property and scenario tests, and the fixtures they share.
- Where reading does not settle an outcome, run it on a disposable copy, as `CONTEXT.md` allows, and give the literal input and output.
- State how far each claim reaches: observed, enumerated, derived, excluded or unresolved. End each answer with a coverage line.

## Group 1: Status and amount owed, and their readers

### M01. How a cycle's status and amount are derived (types B, J)

Document the exact contract of the combined view of one cycle: `combineFacts` and `cycleFacts` in `src/engine/combine.ts`, `EmailCycleFacts`, `CombinedCycle`, `EmailCycleView`. Then find every other site, under `src/` or in the specs, that decides whether a cycle is open, settled, closed, covered or paid, or how much it owes, by any test.

Cover:
- each field: optionality, meaning, every value it can take, and how the output shows an amount that is absent, zero, flagged or exceeded by payments;
- each input: which come from the cycle itself, from other cycles of the bill, from other bills, from the host read, or from a clock or "today"; and what each caller holds when it calls;
- how a payment is related to a balance or statement dated before it, on the same day, or a few days either side of it, and what becomes of a payment that ends (fails, is returned or canceled) on either side of that date;
- what becomes of money paid beyond what the cycle owes;
- how an email payment and a host entry are paired, including an entry with the same amount and nearby date as an email payment that has ended, and a link to an entry that the host read does not list.

Sufficient evidence: a field table; an input table by origin; every deciding site with its literal test, and whether the tests agree for every input the contracts accept; every caller of the combined view, enumerated.

Why it matters: every other mission reads this result or a parallel decision of the same fact.

### M02. Readers inside the engine and the application layer (types A, J)

For each reader of a cycle's status or amount owed (M01), trace what it does with the result, to the outcome a user or the host sees. Include at least:
- the cycle on which a receipt, a scheduled payment, a failure, return or cancellation, and a notice is placed, including home-cycle choice and cycle windows;
- which occurrences a cycle picker offers, and in what order;
- the card and wording for a payment that covers part of what is owed;
- a statement's treatment of earlier cycles (`statementChanges`, `zeroStatementChanges`);
- a past-due notice (`pastDueFacts`, `pastDueChanges`, `R6.past_due.reopen`, `R6.open.alert`, `R6.not_contradicted`) and a correction (`correctionOutcome`);
- coverage of one payment's cycle by another payment;
- displacement (`src/engine/displace.ts`, `holdsEmailState`).

For each reader give the outcome when the cycle is open, settled by payments, settled by a balance, closed, partly paid, paid beyond what it owes, without any amount, and carrying flagged payments. Say whether it reads the state before or after the current decision's own changes.

Sufficient evidence: a reader × state table with the resulting rule, relation, changes, card and effects, each cell cited; how the reader list was enumerated.

Why it matters: the same cycle result selects placement, questions and writes.

### M03. Reminders, holds and backup times (types A, B, E)

Trace everything that decides whether, when and for which cycle a reminder is shown, held, moved to a backup time, released, restored or stopped. Start from the reminder the user sees and work back; then go forward from each effect or value the engine emits.

Cover: the inputs each step takes from a cycle's status, amount, payments, open cards and dates; the evidence and trust each step requires; what happens at the time a hold expires or a backup time is reached; what happens to an existing hold when the cycle becomes settled, stops being settled, or changes its amount; what happens to a reminder whose time has already passed when the status changes; and which component owns each step, built or only specified.

Sufficient evidence: the lifecycle of one cycle's reminder as a transition table (trigger, before → after, component, spec line, code line or "not built"); every value the engine hands over for reminders, with its consumer.

Why it matters: reminders are the last consumer of the status, and may act long after the email that set it.

### M04. Contracts and figures outside the engine (types A, B)

Find every consumer outside `src/engine` that receives, or that the specs say receives, a cycle's status, amount owed, payments or totals. Cover the engine's public exports (`src/engine/index.ts`), `src/app/` contracts and any adapter, and the bill views, calendar or history, budget, paycheck, debt and forecast figures, notifications and activity entries that `context/` describes.

For each, establish which field it takes (`remainingCents`, `settled`, `owedCents`, `countedPayments`, `flaggedPayments`, `totalsCents`, a host field or its own computation), whether it takes the current value or a stored copy, what makes it refresh, whether it adds across cycles or bills, and what it does with zero, absent, partial, flagged and overpaid cycles. Say what the specs require of two consumers that show the same cycle at the same time.

Sufficient evidence: a consumer table with source field, refresh trigger, aggregation and value handling, each marked specified, built or available; the search that shows which consumers of `CombinedCycle` and `EmailCycleView` exist in `src/`.

Why it matters: a difference in one cycle's status or amount becomes a difference in any total built from it.

## Group 2: Changes over a cycle's life

### M05. Everything that can change a cycle's status or amount (types D, G)

For the status and amount owed of one occurrence, find every operation that can change either in either direction, at any time after it was first set, whichever record, bill or cycle the operation is about.

Cover:
- an email about the cycle itself, about an earlier or later cycle of the bill, about another bill, or with no owner: statement, notice, receipt, scheduled payment, failure, return, cancellation, credit, refund;
- actions in the application: adding, editing, deleting or undoing an entry; marking paid or unpaid; skipping and restoring; deferring; replacing an occurrence; answering or dismissing each kind of card; redaction or removal of a source email;
- the passage of time alone;
- every test that compares a statement's, notice's or other claim's date with the date of the balance held, including equal and missing dates, and a second statement for the cycle with the same or another amount;
- every writer of a closure, the evidence and date it rests on, whether it is a stored fact or a derived one, and everything that lifts one.

Apply each operation to these starting cycles: paid in full with no statement; paid and closed by a dated $0.00 statement; paid and closed by a later cycle's statement; paid beyond what it owed; partly paid; settled by a user's entry alone.

Sufficient evidence: an operation × starting-cycle table giving the changes written, the cycle or cycles they name, and status and amount before → after; the list of operations that touch a cycle other than their own subject; order-dependent results shown with both orders.

Why it matters: it sets when each reader in Group 1 can meet a different result for a cycle it has already read.

### M06. What follows a status change (types A, D, G)

For a cycle that was settled and then is not, and for a cycle that was not settled and then is, trace what happens to whatever was already issued: cards, effects, holds, notifications, recorded placements of payments, closures of other cycles, and stored decisions. Do the same where the cycle stays open and only its amount changes.

Cover:
- how an existing card is judged current, stale, replaced, withdrawn or answered; what identifies "the same question"; how many cards one decision and one cycle can carry; and what happens when an answer arrives for a card that has gone stale (DD-23);
- each card action (`CardAction`, `CARD_ACTION_KINDS`, including `still_paid` and `not_yet`): the values it can carry, how a value the user enters is validated, what it writes, and what a later statement or notice then does;
- which user-facing events, with which priority, each transition raises, which rule or claim kind selects them, and what can suppress or duplicate one;
- which of these happen when the change comes from an action in the application rather than from an email, and which component is responsible;
- whether anything placed or decided under the earlier status is looked at again.

Sufficient evidence: a transition table for each issued item (trigger, before → after, who observes it); the card identity and staleness rules with every input; the full mapping from outcome to event kinds and priorities.

Why it matters: items issued under one status remain after the status changes.

### M07. Applying, storing and replaying changes beyond the decision's own cycle (types H, I)

Establish what a decision may change besides the cycle its owner names, and how such changes are carried from proposal to stored state to replay.

Cover:
- every `Change` kind, the identity it names, and which can target another cycle of the bill, another bill, or a cycle with no host row or no stored state;
- the phases of `decide`, how units of one event see each other's changes, and the legal order of changes; how `applyChanges` applies, normalizes and refuses them;
- what else the decision stores that must agree with those changes: owner, occurrence, facts, cards, effects, revision or staleness stamps;
- `contextOf`, the stored context and `src/engine/canonical.ts`: which state rows, bills, cycles, events and observation fields are kept, with exact key checks; whether replay sees the same other cycles as the first run;
- what replay compares, and what it leaves uncompared; how repeated processing of one email is recognized;
- interruption, retry and concurrent user action between proposal and write, in what is built and in what is specified of the durable writer;
- how changes already applied to another cycle are treated when their source event is displaced, superseded, redacted or set aside.

Sufficient evidence: a table of change kinds with permitted targets and writers; an ordered account of the phases; one traced decision that changes at least two cycles, through store and replay; the exact comparison set.

Why it matters: a change to a second cycle has to survive the same storage, ordering and replay rules as a change to the first.

## Group 3: Credits, unowned claims and dates

### M08. Credits, refunds and claims without a single owner (types A, D, J)

Trace a credit or refund email from its claim to its final consumer: `resolveCredit`, candidate selection, `R4.credit.ask`, `R4.credit.ignore`, the `refund_matches` card, its answers, and what is stored. Then trace every other claim, notices included, whose decision names no bill or no occurrence, or for which two bills fit.

Cover:
- the trust, amount, number, date and lifecycle conditions of each route, and the outcome when an amount or date is missing;
- which record holds the credit's amount, date and number afterwards, where it can be read again, and whether any later statement, notice, return, receipt or derived amount consults it;
- what a return of the same payment does after a credit, what a statement with the same or another amount does after one, and each of these in the opposite order;
- for a decision with no owner: its stored occurrence and owner values, the changes it may carry, its cards and effects, which bills or cycles show it, and what an answer writes and where;
- the governing text on what a credit or refund may do to a bill or a payment (05 MN-13, 03:114 and any other passage), quoted briefly with its location.

Sufficient evidence: a route table (conditions → rule, relation, owner, changes, card, effects, stored fields) for credits, refunds and each unowned claim kind; the readers of each stored trace, or the searches that found none; both-order results.

Why it matters: it establishes which credit facts exist after the decision and who can use them.

### M09. The dates an observation and its claims carry (types B, J)

Document every date or time attached to an email or a claim (sent, received, fetched, recorded, statement, due, payment, effective) and every clock value the engine takes. For each: type and zone, who produces and validates it, whether it can be absent, malformed or in the future, where it is stored, and every place that reads it. Follow each to the outcome it affects.

Cover:
- `statementDateOf`, claim date meanings, and every fallback from one date to another;
- what a sent date is used for today, at each step from the mail adapter through extraction, decision, stored context, replay and any view;
- a statement for its own cycle that prints no date, with an amount above zero and with $0.00: what is written, and how later dated or undated claims compare with it;
- a failure or return whose only date is its sent date, before and after a statement for the cycle, including the conditions of `R6.date_unknown`;
- conversion of an instant to a day in the home zone, who supplies the zone, and whether replay repeats the same conversion.

Sufficient evidence: a date table (producer, validator, storage, every reader, absent-value behavior); results for each undated case, with literal inputs; whether each date read during a decision can be recovered from its stored form.

Why it matters: dates decide which figure is later and which payments a figure can include.

## Group 4: Cycle states and stored shapes

### M10. Skipped, canceled, replaced, deferred, redacted and missing cycles (types B, F, I)

Establish how each of these cycles appears in the host read and in stored engine state: skipped, canceled, replaced by another occurrence, deferred, redacted, closed, deleted from the host, not yet generated, and present only in stored state.

Cover:
- the host-read contract: which occurrences and entries it names, how far back and forward it reaches, who chooses that range, its `state`, `deferred` and `replaces` fields, and whether two reads for one bill can differ in reach;
- every combination of host state, host payments and stored `CycleState` that supported operations can produce, and the ones they cannot;
- which cycles each search for a previous, next, earlier, later or home cycle includes or passes over, and what the reader then assumes about a cycle it passed over;
- redacted state, including `closedRedacted` and `openRedacted`: what remains, who reads it, and what later claims can still change;
- `move_cycle_state` and `MOVED_FIELDS`: which fields move, join, replace or stay, what happens to payments, cards and changes that name the old key, and repeated or reversed replacement.

Sufficient evidence: a state table with the literal host and stored form of each, how it is reached and left, and what every reader from M01 and M02 does with it; a field table for moves.

Why it matters: any reading that spans several cycles depends on which are listed and what an inactive one says.

### M11. Stored shapes and closed vocabularies (types B, F, G)

Document how the shapes and vocabularies involved are defined, checked and versioned: `CycleState` and its nested values, stored decisions with their context, `Change`, observation input, `CARD_KINDS`, `CARD_ACTION_KINDS`, reasons, rules, outcomes and event kinds, in `src/records/records.ts`, `src/engine/`, `src/app/types.ts` and wherever else they are listed.

Cover:
- for each shape: exact-key or tolerant decoding, optional fields, treatment of absent, null, empty, duplicate, unsorted and unknown values, and where list order carries meaning;
- for each vocabulary: every definition, exhaustive switch, map, validator, wording table and test that enumerates it, and what each does with a value it does not know;
- whether combinations are restricted (outcome with changes, rule with card, card with action, number of reasons or cards, an amount with a status), and where;
- comparisons and copies made field by field: equality, canonical form, no-op detection, `holdsEmailState`, moves, redaction, export or deletion of a user's data;
- which record shapes earlier revisions in `CONTEXT.md` could have written, how each decodes now, and whether any store of such records is observed in what you can read.

Sufficient evidence: a shape table and a vocabulary table, with every enumerating site; literal decode results for absent, unknown and older values.

Why it matters: each of these sites accepts, drops or refuses a value according to what it lists.

## Order

**M01** and **M10** unblock the most others: they define the result, the cycles it covers and their states. **M05** follows, and supplies the transitions that M03, M04 and M06 trace. **M07** and **M11** support the storage questions in M08 and M09.

Suggested order: M01, M10, M02, M05, M03, M04, M06, M07, M11, M08, M09.
