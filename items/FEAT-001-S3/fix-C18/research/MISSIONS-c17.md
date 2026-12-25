# Receipt resolution against failed and scheduled payments, and dated amounts on a billing cycle

The engine under `src/engine/` relates each receipt to payments and failures it already knows, and works out what a billing cycle owes from dated amounts and counted payments. These missions document how both work at the pinned revision, from the input to what the user finally sees.

## For every mission

- Names below are starting points, not limits. Follow the behavior wherever it lives. If a name is not at the pinned revision, say so and report what does that job.
- "Final consumer" means the last place in the repository where the result is observed (card, event, alert, view field, stored record). Where the repository ends at a contract for a host, name the contract and what it tells the host.
- Where a table of cases is asked for, show for each row whether it was read from source, run, or already pinned by a test. `CONTEXT.md` names the commands granted on a disposable copy.
- Keep apart what `context/` documents say and what the code does, and report each difference.
- End each answer with its coverage line.

## Group 1. How a receipt finds its payment

### M01 · A, path trace · Order of the receipt tests

Trace how one `received` claim becomes a resolved owner, from `resolveEvent` through `resolveReceived` in `src/engine/owner.ts`. List every test in the order it runs, what each reads (stored attempts, `reportedFailures`, the user's host entries, claims in the same email), and which results end the search.

Then give the result (owner kind, relation, attempt ids, payment ids, occurrence, or no owner) for each combination of:
- the receipt's confirmation number: absent; carried by a stored attempt; by a reported failure; by a host entry; by more than one of these; by none;
- payments fitting by amount and date that are live: none; one scheduled; one assumed; one accepted; several;
- failures fitting by amount and date: none; a failed attempt; a returned attempt; a cancelled or withdrawn attempt; a reported failure; a failed host entry; several of these.

Include a number whose holder does not fit by amount or date, and candidates that sit on different cycles or different bills.

- **Sufficient evidence:** the ordered list with `path:line`; the table, with impossible rows explained; the exact number, amount, currency and date test used at each step; the tests that pin each order.
- **Why it matters:** the first test that ends the search fixes which payment the receipt is about.

### M02 · B + I, contract and joint consistency · The records a receipt is compared with

Document the exact shape and every producer of the three populations a receipt can be compared with: stored attempts in each lifecycle state, `reportedFailures`, and the user's host payments in each status. For each, give the date, amount, number, identity and link fields, which are optional, and what each date means.

Then establish which records can describe one real transfer at the same time (attempt and host entry, attempt and reported failure, reported failure and host entry, scheduled attempt and failed attempt), what links them, and which combinations must be separate transfers. Include a scheduled or assumed payment that already has a host entry, and a payment that was retried.

- **Sufficient evidence:** fields and producers with `path:line`; who supplies `reportedFailures` and under what conditions; the coupling rules; combinations that cannot coexist; combinations that stay indistinguishable from the stored facts.
- **Why it matters:** two records that fit one receipt may be one transfer or two, and the count of candidates depends on it.

### M03 · J, other deciders · Every place that relates a receipt, a failure and a scheduled payment

Find every site that decides either of these facts, however it is represented: (a) a receipt and a failure, return or cancellation concern the same payment; (b) a receipt is the completion of a scheduled or assumed payment. Cover the receipt read after the failure, the failure read after the receipt, both in one email (`namesReceived`, `watchedAt`, `scheduledFacts`, `resolveCorrection`), host entries, and `src/engine/replay.ts`.

For one schedule notice, one failure of another payment and one receipt that share an amount and fall within reach of each other, give the result of each of the six reading orders. Repeat with the receipt's number equal to the failure's, and with the failure stored as an attempt and as a reported failure.

- **Sufficient evidence:** each site with its test, date limit and sender or trust condition; where two sites disagree for an accepted input; the final state and the questions asked for each order.
- **Why it matters:** the same three emails can arrive in any order, and each order uses different sites.

## Group 2. What follows from a receipt's relation

### M04 · A + B, path trace and contract · From relation to card to answer

For every relation value a resolved receipt can carry, `failed_after` and `failed_on_or_before` included, trace the way to the final consumer: rule (`R9.*` and any other), outcome, changes, effects, card kind, wording inputs, occurrence keys, named payments, options, and what each option does when chosen.

For each step, state what it assumes about the attempts and payment ids the owner names. Cover: one attempt in each lifecycle state; several attempts in different states, in either order; an attempt together with host `paymentIds`; host `paymentIds` with no attempt; named payments on a different cycle from the owner's occurrence. Cover the `receipt_after_return` card in every form, and each trust result, `mismatch` and probation included.

- **Sufficient evidence:** a table from relation and trust to rule, outcome and card; every read of the owner's attempt ids or payment ids with the position or state it expects; the money effect of each option per named payment; which list order matters; pinning tests.
- **Why it matters:** a consumer that reads the first named attempt, or expects one state, behaves differently when the owner names other records.

### M05 · D, outcome writers · A scheduled or assumed payment, until it is settled

For one scheduled or assumed payment, find every operation that can change whether it counts as paid, scheduled, failed, cancelled or unconfirmed: a receipt, a later receipt, a failure, a cancellation, a statement, a past-due notice, a user's answer, a host entry, and the passing of its date.

State what holds, reminders, counted totals and follow-up questions the payment causes while it is not confirmed. Then establish what each operation does when a receipt for the same amount has been read and its question is still unanswered, and after each possible answer. Include whether the same money can be counted twice or not at all.

- **Sufficient evidence:** each operation with its entry point, precondition and writes; the time-based readers and what they show; the cycle's counted payments, remaining and settled values before and after each operation.
- **Why it matters:** the payment's state, and what the user is told about it, is the sum of these operations.

### M06 · F + H, lifecycle and execution model · A receipt's stored decision and its question

Walk the decision and question for one receipt through: first decided, stored, state changed by a later event, question shown, answered, expired or stale, same email processed again, and replayed. Cover owners that name one attempt, several attempts, host payments only, and both.

Establish what makes two questions the same question, what makes one stale, when the receipt is decided again, and how `contextOf`, `unitsOf` and replay rebuild an owner naming several records. Include what happens when a named attempt or host entry has since changed state, moved cycle or disappeared.

- **Sufficient evidence:** each state with its trigger and what every reader then sees; the identity and staleness inputs; the order of units within one event; replay's comparison and its refusal cases; pinning tests.
- **Why it matters:** the named records can change between the decision, the answer and the replay.

## Group 3. What a cycle owes

### M07 · A, path trace · From dated amounts to remaining, basis and settled

Trace how `cycleFacts` and `combineFacts` in `src/engine/combine.ts` produce `remaining`, `basis`, `owedCents`, the counted and flagged payments, the totals and the settled result for one cycle.

Document the date arithmetic: for a balance with a date, which payments are subtracted, which are added back, which date of each payment is compared, and what happens on equal dates, with missing dates, with a payment that took effect before the date and ended after it, and with a payment that ended before it. Give the result for: no balance; a balance of $0.00; a balance above $0.00; a closed cycle; an expected amount from a statement, from the user, assumed, or absent; a varying bill; and email payments paired or not paired with BillTap's own.

Also establish which parts of that arithmetic depend on the balance being the cycle's stored one, and which take only an amount and a date.

- **Sufficient evidence:** the arithmetic step by step with `path:line`; a worked table with expected figures taken from `context/specs/` where they exist and marked as such; every clamp, rounding or default; pinning tests.
- **Why it matters:** the same amount and date can give a different remaining figure depending on which payments fall on each side of the date.

### M08 · D + B, outcome writers and contract · The dated amounts a biller gives for one cycle

For one cycle of one bill, find every operation that sets, replaces, keeps or removes an amount or its date: the expected amount, the minimum due, the statement date, the balance, the closure, and an amount the user gave. Cover own statements, statements for a later cycle, past-due notices, corrections and user answers.

Establish how the engine tells a cycle's own statement from another's, which amount meanings it reads from each email, and what in the extracted facts separates a revised bill, a repeated bill, a bill showing only what is left, and a past-due amount. Then give what is stored after two and after three dated emails for one cycle, in every reading order, with: amounts rising; falling; equal; one $0.00; one absent; two on one date; one undated; one read twice; a user's amount given before, between and after them; and a past-due notice older than, the same date as, and newer than an own statement.

- **Sufficient evidence:** each writer with its precondition and comparison; the fields that record where an amount came from; a table of final stored values per order, marking where order changes the result; facts that are read but not kept; pinning tests.
- **Why it matters:** what the biller showed can be used later only where its amount, date and source survive.

### M09 · J + A, other deciders and path trace · Everyone who reads what a cycle owes

Find every reader of `remaining`, `basis`, `owedCents`, the settled result, the stored balance, the closure and the expected amount, including reads through `EmailCycleFacts` and `EmailCycleView` in `src/app/types.ts`. Follow each to its final consumer.

For each reader, state what it does for every combination the types allow of: stored balance present or absent; each `basis` value; remaining zero, below, equal to or above the expected amount less counted payments; settled or not; closed or not. Include combinations nothing produces today, and say so. Identify every place that tells whether the biller gave a balance, and whether it tests the stored record, `basis` or something else.

- **Sufficient evidence:** all readers with `path:line` and final consumer; the test each uses; pairs of readers that would disagree for one accepted input; exhaustive switches and defaults; pinning tests.
- **Why it matters:** a reader may take one of these facts from another, and each combination then has its own result.

## Group 4. Outcomes and dates on a cycle

### M10 · A + I, path trace and joint consistency · Failures and returns dated by when they were sent

Trace how the date meaning of a `failed` or `returned` claim is set, carried and used, from extraction to the final consumer. For claims dated by when the notice was sent and for claims dated by the payment, state every date each is compared with: the payment's dates, the cycle's balance date, statement date, closure date, watch ends and any other.

Give the outcome of a sent-dated return for one paid cycle when: a balance is stored, with its date before, on and after the return's; no balance is stored but an own statement's date is; neither is stored; the cycle is closed; the statement is dated before the payment took effect, between the payment and the return, and after the return; and the statement or notice is read after the return instead of before.

- **Sufficient evidence:** each comparison with its operands and behavior on equality and absence; the table of outcomes, changes and remaining; what a sent date can and cannot establish about when the payment ended, by code and by `context/specs/`; pinning tests.
- **Why it matters:** the date chosen for the comparison decides whether an amount already reflects the return.

### M11 · D + J, outcome writers and other deciders · Paid, still owing, or contradicted

Find every operation that takes a cycle from settled to owing, or from owing to settled, or that decides neither happened. Cover failures and returns (`R6.failed.correct`, `R6.failed.reopen`, `R6.open.alert`), past-due notices (`R6.past_due.reopen`, `R6.not_contradicted`), own statements, later-cycle statements, receipts and user answers.

For each, document the test that picks the outcome, whether it reads the state before or after the decision's own changes, how it ranks the incoming amount and date against what the cycle holds, and the card, alert, hold, priority and `payment_reopened` event that follow. Give the outcomes for a failure of one of two payments on a cycle where the other covers all, part or none of each dated amount the biller gave, with and without a stored balance.

- **Sufficient evidence:** a table from operation and state to rule, changes, card, event and effects; the order of the rules; any operation that changes whether the cycle owes without an event or card; the final consumer of `payment_reopened`; pinning tests.
- **Why it matters:** these outcomes are chosen from what the cycle owes, so each depends on how that figure is worked out and when.

### M12 · F + G, lifecycle and already-issued state · Dated amounts when cycle state moves, joins or is replayed

Walk one cycle's stored state through: absent; created by each kind of change; updated; moved to another occurrence (`move_cycle_state`); joined with state already there; displaced or emptied (`src/engine/displace.ts`, `holdsEmailState`); put in canonical form (`src/engine/canonical.ts`); stored in a decision context; decoded and replayed.

At each step, state what happens to every amount, its date and its source, which side wins when both occurrences hold one, how equal dates and missing dates are ranked, and whether the earliest or newest dated amount can change as a result. Establish the treatment of optional and list-valued fields: absent against empty, order and repeats. Say which stored shapes the repository itself shows to exist and which the code could only produce.

- **Sufficient evidence:** each step with its trigger, readers and resulting state; the join rules per field; what keeps a state row alive; canonical and decoder treatment per field; whether direct application and replay give equal state; pinning tests.
- **Why it matters:** any figure chosen by date order depends on the set of dated amounts that survives a move or a join.

## Missions that unblock the most others

1. **M01**, for M03, M04 and M06: it fixes which records an owner can name.
2. **M07**, for M09, M10 and M11: it fixes the arithmetic they rest on.
3. **M08**, for M10, M11 and M12: it fixes which dated amounts exist to be compared.
