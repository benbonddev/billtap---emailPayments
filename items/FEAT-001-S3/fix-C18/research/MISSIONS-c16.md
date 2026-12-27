# Cycle balance, closure, statement amounts and payment endings in the email-payment engine

These missions document how the engine at revision `9a63d7dda8f396226254044be333b8acb185de43` records a cycle's closure, balance and statement amounts, works out what the cycle owes, and reacts when a payment on it ends. They also document how the resulting change lists, records and effects are applied, stored, replayed and observed.

## For every mission

- **Read** the pinned application root in `CONTEXT.md`. Use a comparison revision only where a mission says so.
- **Missing names.** If a named symbol is not at the pinned revision, say so, then report whatever does that job there under another name.
- **Terms.**
  - *Cycle*: one occurrence of one bill, by its occurrence key. An answer is about that identity, not about a row or a file.
  - *Own statement*: a statement assigned to the cycle in question. A statement assigned to a different cycle is *another cycle's statement*.
  - *Ended payment*: one that failed, was returned or was cancelled, or otherwise stopped counting.
- **Follow to the end.** A record, view type, cache or change list is a hop. Continue to where a person, a subscriber or the host observes the result. Where that lies outside this repository, give the exact contract handed over and mark the trace as ending there.
- **Reproductions** are allowed under the grant in `CONTEXT.md`. For each one give the input, the arrival order, the rule, the full change list, the card, the effects, and the cycle's facts before and after. Say which results were observed and which were read from source.
- **Close every answer** with the tests that pin the behavior and a coverage line. Mark each claim's reach: observed, enumerated, derived, excluded or unresolved.

---

## Group 1. Closure, balance and hold on a cycle

### M01 · Shape of a closure, a balance and a hold
- **Type:** B, I
- **Directive:** Document the exact shape of a cycle's closure, its balance assertion and its hold in `CycleState` and in every type derived from it. Include every place each is produced, checked and removed (`clear_closure`, `set_balance_assertion`, `end_hold` and any others). Establish which of the three can exist together on one cycle.
- **Sufficient evidence:** Every field, with optionality and meaning. For a closure: every origin it can have, how a reader tells the origins apart, and whether each origin always, sometimes or never carries a date. For a balance: its amount, date and evidence, and what an absent date means. The table of coexisting combinations, each with a producing path or the code that prevents it.
- **Why it matters:** Any code that changes one of these records depends on what identifies it and what may sit beside it.

### M02 · Everything that changes whether a cycle is closed, settled or owing
- **Type:** D
- **Directive:** For one cycle, find every operation that can change whether it reads as closed, settled or owing, or the amount it owes, whatever record it writes. Cover each kind of email event, user answers and corrections, host changes, moves to another occurrence, displacement, redaction and removal.
- **Sufficient evidence:** Each operation with its entry point, its conditions, every record kind it writes for the cycle, and the state it reads first. For each pair that can meet on one cycle: whether the order of the two changes the final observed result, with the code that decides it.
- **Why it matters:** The observed state is the combination of several records with separate writers.

### M03 · Readers of closed, settled and balance basis
- **Type:** J, A
- **Directive:** Find every site that tests or shows any of: a closure, `settled`, a remaining amount of zero, `basis`, a balance, a hold. Include engine rules, owner and candidate selection, watch windows, cards, reminders, app views and host projections. Trace each to its final consumer.
- **Sufficient evidence:** One row per site with its test and `path:line`. Columns give the site's result for each of these cycles: (a) closed; (b) not closed, settled, resting on a $0.00 balance; (c) not closed, settled by counted payments with no balance; (d) not closed, with a $0.00 balance and an amount owed; (e) resting on a balance above $0.00. State where two sites answer differently for the same cycle.
- **Why it matters:** Cycles that owe the same amount can be represented by different records, and each site picks which record it reads.

### M04 · A payment correction from email to observed result
- **Type:** A
- **Directive:** Trace a failed, returned or cancelled claim tied to one recorded payment through `correctionOutcome` and its callers to the final consumer. Cover every outcome and every `R6.failed.*` rule, together with the related reopen and alert rules.
- **Sufficient evidence:** The conditions of each outcome, in evaluation order, and the state each is evaluated on (before the payment ends, after it, or a temporary state). The full change list in order, the card and the effects of each. The result on a cycle with each closure origin from M01, with a balance at $0.00, above $0.00 and absent, with and without other payments that cover the cycle, and with the payment's dates before, on and after the date of the closure or balance.
- **Why it matters:** The outcome chosen fixes which records change and what is announced.

### M05 · A $0.00 statement from email to observed result
- **Type:** A
- **Directive:** Trace a statement whose usable figure is $0.00 through `statementChanges`, `zeroStatementChanges` and every other path that handles it. Cover the statement's own cycle and any other cycle it writes to.
- **Sufficient evidence:** Every call of `zeroStatementChanges` with its arguments and the state passed, including any temporary state and how that state is built. Every gate, in order. The full change list, card and effects for each branch, naming the branches that write a closure, a balance, both or neither, and those that end a hold. Results on a cycle with one payment and with two, varying each payment between standing and ended, and varying its effective and end dates before, on and after the statement's date.
- **Why it matters:** The records left by this statement are the input to every later event on the cycle.

### M06 · The next event on each kind of paid cycle
- **Type:** A, D
- **Directive:** Establish what each later event does to a cycle that is (a) closed by a dated statement, (b) unclosed and settled on a $0.00 balance, (c) unclosed and settled by payments alone. Later events are: an own statement, another cycle's statement, a past-due notice, a receipt, a scheduled payment, a failure, return or cancellation, and each user action available on the cycle.
- **Sufficient evidence:** A table of event × state giving rule, change list, card, effects and resulting facts. For dated events, give the result for a date before, on and after the closure or balance date. Mark the cells reproduced and the cells read from source.
- **Why it matters:** Differences between these states appear only when something else arrives.

---

## Group 2. Amount owed and payment dates

### M07 · How the amount owed is worked out
- **Type:** A, J
- **Directive:** Document how `combineFacts` and `cycleFacts` turn a cycle's records into its remaining amount, `basis`, settled result and other facts, for every arm. Find any other site that works out or approximates what a cycle owes.
- **Sufficient evidence:** The arms in order, with the test that selects each. For each arm: which balance, expected amount, host amount and payments enter, which date comparisons apply, and every floor, cap and default. A table of outputs over a balance absent, $0.00 and above $0.00; an expected amount absent, assumed, given by a statement and given by the user; and a fixed and a varying host bill. Any other site that decides the amount, and whether it agrees with this one for the same inputs.
- **Why it matters:** The selected arm determines which records affect the result and which are ignored.

### M08 · When a payment took effect and when it ended
- **Type:** B, I
- **Directive:** Document how the engine represents the date a payment took effect and the date it ended, for each kind of payment (email attempt, host payment, a paired email and host payment, a payment allocated to more than one cycle) and each lifecycle state.
- **Sufficient evidence:** The field or function that gives each date, its source, its fallbacks, and what happens when it is absent, sent-dated or conflicting. Whether an ended payment always keeps both dates. Whether a payment's own state and the state of its allocation to the cycle can differ, and which of the two each reader uses. The possible orders of the effective, ended and recorded dates, including equal dates.
- **Why it matters:** Comparing a payment with a statement date requires both dates to exist and to mean the same thing everywhere.

### M09 · Who decides that a figure already reflects a payment
- **Type:** J
- **Directive:** Find every site that decides whether a payment, or a payment's ending, is already reflected in a balance, statement or closure, however that fact is named. Include the additions and subtractions in the balance calculation, statement handling, correction handling, past-due handling and owner selection.
- **Sufficient evidence:** Each site with its exact comparison, including equality, missing dates, and which payment and allocation states it admits. A table showing, for one set of payments, which sites include each one: effective before, on and after the figure's date; ended before, on and after it; never ended; date missing; host-only; paired; and split across cycles.
- **Why it matters:** Several calculations over one cycle use this fact, and each can admit a different set of payments.

### M10 · Changes to a payment after a closure or balance is recorded
- **Type:** D, H
- **Directive:** For one payment on a cycle that already has a closure or balance, find every operation that can later end it, undo its ending, end it again, change its date or amount, pair it, replace it, move it to another cycle or remove it.
- **Sufficient evidence:** Each operation, its entry points and the records it writes. For each: whether the closure, balance and hold of the cycle it leaves, and of the cycle it joins, are read or written, and the resulting facts of both. Include two payments on one cycle ending in either order, and one payment allocated to two cycles ending once.
- **Why it matters:** A closure and a balance are stored values, while the payments they were compared with can still change.

---

## Group 3. Statement amounts and notices on a cycle

### M11 · Own statements from email to the cycle's records
- **Type:** A
- **Directive:** Trace an own statement through `statementChanges` and `apply_statement` to the cycle's `expected`, `minimumDue`, statement date, balance and closure, and on to the final consumer. Then establish the result when a cycle receives two and three own statements.
- **Sufficient evidence:** For a single statement: every condition for a usable amount and a readable date, and the full change list and stored record. For several statements, in every arrival order: later and earlier dates, one shared date, no readable date, equal amounts, larger and smaller amounts, $0.00, and no usable amount, with a payment before, between or after them. For each: the records written, the statements that write nothing, the facts, the card and the effects. State where arrival order changes the final facts.
- **Why it matters:** One cycle can receive several statements, but its records hold a limited number of figures.

### M12 · Writers and precedence of a cycle's figures
- **Type:** D, J
- **Directive:** Find every operation that writes, keeps, replaces or removes a cycle's `expected`, `minimumDue`, statement date or balance, including user input, a move to another occurrence, displacement and redaction. Find every site that decides which of two figures is newer or takes precedence.
- **Sufficient evidence:** Each writer with its entry point and precedence test. Each comparison with its result for later, earlier, equal and missing dates, and for equal, larger, smaller and $0.00 amounts. How a figure's giver (statement, past-due notice, user, assumption) is recorded and whether it affects precedence. Where two comparisons rank the same pair of figures differently.
- **Why it matters:** The figure left on the cycle depends on the comparison each writer uses.

### M13 · Readers of a cycle's figures
- **Type:** A, J
- **Directive:** Find every reader of a cycle's expected amount, minimum due, statement date and balance amount or date. Trace each to its final consumer, including the opening of cycle and watch windows, assignment of an email to a cycle, matching by amount, rules, card text, and app and host views.
- **Sufficient evidence:** Each reader, which figure it takes when the cycle has seen several (first, newest, largest or last written), and what it does when the figure is absent, $0.00 or undated. For each reader, whether it assumes that the expected amount and the balance came from the same statement. The step and section of the governing text it implements, where the code names one.
- **Why it matters:** One stored figure serves matching, dating, calculation and display.

### M14 · Past-due notices from email to observed result
- **Type:** A
- **Directive:** Trace a past-due notice to the final consumer through every rule that can decide it, including `R6.past_due.reopen`, `R6.open.alert` and `R6.not_contradicted`. Include past-due figures carried on a statement.
- **Sufficient evidence:** The rules in order with their conditions, and the state and figure each compares against. The change list, card and effects of each. Results on a cycle with no balance, a $0.00 balance, a balance above $0.00 and a closure, for a notice dated before, on and after that record, and for a notice above, equal to and below the amount then owed. Include a notice and an own statement that share a date, in both arrival orders.
- **Why it matters:** Notices and own statements both state what is owed, and they reach the cycle's records by different routes.

### M15 · What the governing text says about these figures
- **Type:** B, C
- **Directive:** Locate the text in `context/specs/` and in the references `CONTEXT.md` names that defines: a cycle's expected amount; what a second statement for one cycle means; whether a statement's amount is a total or what remains after payments; a past-due amount as a claim about a balance; the $0.00 statement; the closure of a cycle; the add-back of a payment that ended after a statement; reading the same statement twice; arrival order; and when a reopened-payment alert is due, and at what priority.
- **Sufficient evidence:** For each topic, `path:line` with a short paraphrase, its worked examples and their inputs, and either `not stated` or the places where two passages differ. Use the words "specified" and "built" separately. Do not judge which reading is right.
- **Why it matters:** The code can be compared only with what the text actually states.

---

## Group 4. Change lists, records, effects and replay

### M16 · The change contract and its consumers
- **Type:** B, J
- **Directive:** Document the `Change` union and every place a change is produced, validated, ordered, filtered, applied, serialized, displayed or counted. Cover `applyChanges` and any code outside it that switches on a change's kind or relies on which changes appear together.
- **Sufficient evidence:** Each kind with its fields and preconditions. For each consumer: how it handles a kind it does not name, whether the compiler enforces completeness, and what it does with an empty list, a list of one, two changes to one record, and a change that alters nothing. Whether a proposal's outcome (act, ask, ignore or any other) restricts the changes it may carry. Whether the result depends on the order of `clear_closure`, `set_balance_assertion`, `end_hold`, `apply_statement` and changes to a payment's state. The tests that compare whole change lists.
- **Why it matters:** A decision's result reaches the records only through these consumers.

### M17 · Life of a cycle's stored state
- **Type:** B, F, G
- **Directive:** Walk `CycleState` from absent, through created, updated, moved to another occurrence, joined with an existing state there, displaced, redacted and removed, to created again. Find every place that enumerates its fields or decides whether it holds anything, including `move_cycle_state`, `holdsEmailState`, the canonical form, record validators and decoders.
- **Sufficient evidence:** For each step: what each scalar field, each optional field and each collection becomes, and how conflicts are settled when two states join. How sorting, duplicates, an absent field and an empty collection are treated in the canonical form and in equality. What each enumerating site does with a field it does not list. Which stored shapes and versions exist, which are only producible by the code, and which writers outside this repository are expected to reproduce these rules.
- **Why it matters:** The same state is copied, compared and emptied at several sites, each with its own list of fields.

### M18 · Effects that announce a change to a cycle
- **Type:** A, D
- **Directive:** Trace `payment_reopened`, and every other effect that announces that a cycle became paid, became owing or changed amount, from its producers to the final consumer.
- **Sufficient evidence:** Each producer with its rule, event kind, priority and exact condition, and whether that condition compares the facts before and after or tests something else. How duplicates are suppressed within one decision, one email and several emails. What the consumer needs beside the effect (a card, a payment, an amount, an evidence id). Which event kinds can take a cycle from paid to owing and which effect, if any, each emits.
- **Why it matters:** A change of facts and its announcement are produced separately.

### M19 · Repeated input, arrival order and replay
- **Type:** H, G
- **Directive:** Establish what happens when an email that writes a cycle's closure, balance, statement figures or payment ending is processed again, when several such emails arrive in every order, and when a stored decision about one is replayed.
- **Sufficient evidence:** What identifies a repeated input and where it stops. The result of deciding the same event against the state it already produced: its changes, card and effects. Final state and effects for every order of a statement, a second statement, a receipt and a failure on one cycle. What a stored decision retains of the cycle's state, how replay and its decoder treat a cycle record with fields absent or added, and what replay compares. The phases of processing and where they can stop between a decision and its stored records.
- **Why it matters:** The same history can be processed more than once and in more than one order.

### M20 · Several results from one email
- **Type:** A, I
- **Directive:** Establish how an email with several claims, or one statement that writes to several cycles, is decided and applied. Include a statement paired with a receipt, with a past-due figure, and with a failure or return.
- **Sufficient evidence:** The order in which claims and cycles are decided. For each decision, which earlier changes from the same email it sees. Whether two decisions or two loops can write a closure, balance, hold or statement figure to the same cycle, and which result remains. How cards and effects from one email are merged, suppressed or kept.
- **Why it matters:** A decision made on an intermediate state can write to a record that another decision in the same email also writes.

### M21 · What makes an open question or card out of date
- **Type:** D, B
- **Directive:** Find what records the state a card or question was built from, and every change to a cycle that makes it out of date, refreshes it or withdraws it. Trace this to what happens when the user answers.
- **Sufficient evidence:** The stamp or revision, its inputs, and every place it is compared. For each change kind that writes to a cycle: whether it alters the stamp, including a change that leaves the amount owed and the paid state the same. The effect on an open card about that cycle, about a payment on it, and about another cycle that lists this one. What each kind of answer does against a changed cycle.
- **Why it matters:** An answer acts on the cycle's current records, while its card shows earlier ones.

---

## Missions that unblock the most others

1. **M01**: the record shapes that M02 to M06 and M10 vary.
2. **M07** and **M08**: the calculation and dates that M04, M05, M09, M11 and M14 rest on.
3. **M12**: the precedence tests behind M11, M13 and M14.
4. **M16**: the change contract behind M17 to M21.
