# Dates, senders and same-transfer matching for payment corrections

The decision engine relates failure, return, cancellation and receipt claims to payments by confirmation number, amount and date, using end dates worked from a payment's mark date and the bill's cycles. These missions document how those dates and the sender of each claim are established, every place that uses them, and what is finally observed for each result.

## For every mission

- Repository, revision and permitted reads are in `CONTEXT.md`. Paths below are under `src/`. A named symbol is a starting point, not the boundary of the search.
- "Final observation" means the outermost thing this module exposes: a card and its options, an alert, a reminder being held or released, a payment or balance write, an effect, or a recorded outcome with its rule and facts. A stored record or intermediate value that a later stage reads is a hop. Where the host would show the result, name the output it receives and stop there.
- Where a mission asks for a table, fill each cell from source (`path:line`) or from a granted reproduction, and say which. Leave a cell `unresolved` rather than infer it.
- Say how far each claim reaches (observed, enumerated, derived, excluded, unresolved). End each answer with its coverage line.

## Group 1. End dates after a mark, and what they decide

### M01 · Contract of the end-date calculations (B)

**Directive.** Document `correctionWatchEnd`, `watchEnds`, `watchEndsFor` and `windowOpens` in `engine/relate.ts`, with every helper they call. For each: its inputs, every field of a bill, cycle, payment, attempt or allocation it reads, the order in which lower bounds, upper bounds and later-of/earlier-of steps apply, and the value returned.

**Sufficient evidence.**
- A field-level read list per function, directly read or reached through a helper, including which payments count and what makes one stop counting.
- How "the next cycle" is selected, and what happens when it is canceled, closed, redacted, has no due date, or shares a due date with another.
- The result for each cadence the types accept, and for a missing bill, key, next cycle, due date or `cycleDays`.
- A table of the date each function returns when the latest counted payment on the relevant cycle is absent, before, on, and after (next due date less 21 days) for monthly, and (next due date less `round(0.7 * cycleDays)`) otherwise; include cases reaching 14 and 35 days after the mark.
- The tests that assert any of these dates, with the inputs each uses.

**Why it matters.** These dates bound which claims can be compared with a payment.

### M02 · Every use of a period after a mark (J, A)

**Directive.** Find every site in the module that decides whether a claim, payment or statement falls within a period after a payment's mark, however the period is named or computed. Include callers of the M01 functions, inline date comparisons and constants of the same length.

**Sufficient evidence.** For each site: the claim kinds and `dateMeaning` values that reach it, which calculation supplies its end, whether each end is inclusive, the sender conditions on it, and what the result feeds. State for which inputs any two sites give different answers about the same claim and payment. Quote briefly the governing text in `context/specs/` and the design references on how long a payment is watched and which claims that covers, with its location.

**Why it matters.** More than one site may answer the same date question for one payment.

### M03 · Payment-dated failure or return, from claim to observation (A)

**Directive.** Trace a `failed` and a `returned` claim whose `dateMeaning` is payment from interpretation through owner resolution and refinement to its final observation. Cover confirmation-number, email-attempt amount, and host-payment amount/date routes.

**Sufficient evidence.**
- The path in order, with each branch, fallback and the priority between routes.
- Final observation for a claim dated before the mark, between the mark and the end returned by `watchEndsFor`, between that end and the one returned by `correctionWatchEnd`, on each end, and the day after each; both for a claim with a matching number and one with only an amount.
- For a claim that relates to no payment: each later step that handles it, what is stored, what the user is told, and any condition under which nothing is shown.
- The same trace for a verified and an unverified email, and for a sender on the current and an earlier binding revision.
- Tests that pin each result.

**Why it matters.** A claim's date selects between relating it to a payment and handling it unrelated.

### M04 · How cycle state moves an end between two readings (D, I)

**Directive.** For one payment attempt, find every operation that can change any field listed in M01 between the time the payment is recorded and the time a failure or return for it is read. Consider statements, due-date changes, cycle creation and closure, email receipts, user-entered host payments, reversals, reallocations and settings changes.

**Sufficient evidence.**
- Each operation with its entry point, the field it changes, and the direction in which each M01 function's result can move.
- Which changes can come from the same event, and which combinations cannot coexist in one valid history.
- For the same set of emails and user entries read in different orders, the end in force when the failure is read and the final observation. Include orders where a statement, or a payment on the following cycle, is read before and after the failure, and where the following cycle does not exist until one of them is read.

**Why it matters.** The state an end is computed from may differ between two readings.

### M05 · Several payments within reach of one correction (D, I, A)

**Directive.** For a payment-dated failure or return, document how the engine behaves when more than one payment could be its subject: two attempts, an attempt and a host payment, or payments on the same or adjacent cycles with equal amounts.

**Sufficient evidence.**
- How the candidate pool is formed, de-duplicated and ordered, and what decides between one answer, a question and no match.
- For pools of zero, one and several payments, the final observation and every option offered.
- How the pool and observation differ when one of the payments lies outside the period used for the comparison.
- Every other operation that can change the state or allocation of the same payment in that period (cancellation, credit, replacement receipt, user action), and how it orders with the correction.

**Why it matters.** The number of payments compared may affect whether an answer is automatic, asked or absent.

## Group 2. Receipts and failures of one transfer, and the sender of each

### M06 · Claims from the email's other events (B, A)

**Directive.** Document `Candidate.emailClaims`: its type, how `candidatesOf` in `engine/owner.ts` builds it, and every reader in the module, including `scheduledFacts` in `engine/decide.ts`, `watchedAt`, `namesReceived`, and any destructuring, copying, comparison, sorting or serialization of a `Candidate`.

**Sufficient evidence.**
- Which events and interpretations contribute claims, how they are filtered by bill and binding, what is excluded, and whether order or duplicates matter.
- For each reader: the claim fields used, the decision made, and the path from it to a final observation.
- What identifying information about the source event or interpretation is available when the list is built, and what remains afterward.
- Every declared type, export, test helper and fixture that constructs or asserts the list.

**Why it matters.** A decision about one event may use claims from its sibling events.

### M07 · Which sender revision a claim came from (B, C, J)

**Directive.** Establish how the engine determines that a claim came from an earlier revision of a binding. Start with a candidate's `earlier` value and find every other site that decides the same fact.

**Sufficient evidence.**
- The exact rule and the state it compares with, including a missing binding, a removed or re-added one, several bindings for one bill, and one email whose interpretations name different bindings or revisions.
- Whether binding id and revision are present on every interpretation of every event kind and entry route (live reading, stored records, replay, tests), with optionality in the types and any validation.
- Each deciding site and any input on which two sites disagree.
- What an earlier revision's receipt, scheduled notice, failure, return and cancellation can and cannot do, for payments that sender did and did not report, with the final observation. Quote briefly the governing spec text and its location.

**Why it matters.** Sender revision may affect which payments a claim can change.

### M08 · Life of a reported failure (B, F, G)

**Directive.** Document `reportedFailures`: every producer, the exact shape of an entry, every reader, and what changes or removes an entry over its life.

**Sufficient evidence.**
- Each field with optionality and meaning, including claim kind, date, `dateMeaning`, amount, number, bill and anything identifying the sender or event.
- The conditions under which a correction that relates to a payment, and one that relates to none, does or does not produce an entry, separately for current and earlier binding revisions and for each correction kind.
- A walk through absent, empty, populated, entry consumed or matched, entry aged, bill or binding changed after the entry was made, email read again, and state reset; what each reader sees at every point.
- Which shapes are observed in stores or fixtures you can read, and which are only producible by code.

**Why it matters.** A receipt may be compared with failures recorded from other emails.

### M09 · One receipt and one failure, by route of arrival (A, J)

**Directive.** Trace how a receipt and a payment-dated failure or return for the same bill are compared in each arrival: both in one email (each event order); receipt read first; failure read first. Include `resolveReceived`, `resolveCorrection`, `namesReceived`, `watchedAt` and every other site on these paths. Then trace the same arrivals for a cancellation and for claims with other date meanings.

**Sufficient evidence.**
- For each arrival, a table over: failure date (more than 5 days before the receipt, within 5 days before, same day, up to the end from `watchEndsFor`, between it and the end from `correctionWatchEnd`, after both); sender of the receipt (current or earlier revision); sender of the correction (current or earlier revision). Each cell gives the end applied, the relation returned and the final observation.
- How each arrival identifies the receipt's cycle and mark for the calculation, including when the receipt is not yet a stored payment or falls in no cycle.
- Results with a matching number, a conflicting number and no number.
- Every input for which the arrivals end in different payment states, balances or user-visible results.
- Tests that pin each cell found.

**Why it matters.** The same two messages may take different paths depending on when each is read.

### M10 · From the receipt's relation to its observation (A, D)

**Directive.** For each relation `resolveReceived` can return, including a receipt related to a failure and a receipt recorded as a new payment, follow the result to every final observation. Do the same for each result of the same-email comparison in both events' decisions and in `scheduledFacts`.

**Sufficient evidence.**
- For each relation: attempts, allocations and balances written, cycle settlement, reminders held or released, cards and their options, alerts, effects, and stored rule and facts, each with its consumer.
- How each consumer handles a receipt whose failure is dated before, on, and after it.
- The result when several reported failures or sibling claims fit one receipt, when one failure fits several receipts, and when a genuine second payment of the same amount follows a failed first one; state what distinguishes these histories in the available data.
- Every other operation that can later change the same payment's outcome, and how it orders with the relation.

**Why it matters.** The relation determines whether money is counted, reversed or asked about.

### M11 · Evaluation phases, stored context and replay (H, G, B)

**Directive.** Establish how one email's events are evaluated and how a stored decision is later reproduced. Cover provisional and main resolution, cached and leftover units, application of earlier changes from the same email, the decision context, its decoder and replay.

**Sufficient evidence.**
- Phases in order, what state each reads, and whether candidates, sibling claims, `reportedFailures` and end dates are computed once or again in each.
- Where evaluation can stop or be repeated, and what a second reading of the same email does.
- Every stored field from which candidates, sender revision, sibling claims, reported failures and end dates are reconstructed; which computed values are themselves stored.
- What the decoder checks and what replay compares. For a context stored by an earlier build of this code, what replay reports when recomputation returns a different end date, relation or outcome, and who receives that report.
- Whether any such stored contexts are observable in what you can read, or only producible.

**Why it matters.** Values recomputed from stored state must be derivable from that state.

## Missions that unblock the most others

1. M01: supplies the dates used by M02 to M05 and M09. Group 2 may read the same functions as far as M09 needs.
2. M07: supplies the sender rule used by M08 and M09.
3. M06 and M08: supply the two sources of comparison claims used by M09 to M11.
