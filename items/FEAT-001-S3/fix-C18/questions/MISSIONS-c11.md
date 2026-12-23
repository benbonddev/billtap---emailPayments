# Payment corrections, watch periods and ended-payment records in the decision engine

A correction notice (a failure, return or cancellation of a payment) is related to a stored payment by `resolveCorrection` in `src/engine/owner.ts`, which uses date bounds, allocations, attempt lifecycles, overlays and pairings between host entries and email attempts. These missions document how those values are produced, read and combined, and what a person finally sees for one transfer.

Source: the application root and revision given in your `CONTEXT.md`. Symbols and paths below are starting points. Where behavior lives elsewhere or under another name, follow it there. If something named here does not exist as described, report what exists.

## State shapes (applies to every group)

Several missions ask what code does for each of these literal states. They are inputs to describe, not a statement that each can occur. Say which are producible, by what, and which are not.

| Shape | Attempt or overlay | Marks |
|---|---|---|
| S1 | attempt `accepted`, one allocation | no `endedOn`, no `reversedAt` |
| S2 | attempt `failed`, one allocation | `endedOn` set, `reversedAt` set |
| S3 | attempt `cancelled`, one allocation | `endedOn` set, `reversedAt` set |
| S4 | attempt `failed` or `cancelled`, several allocations on one or more occurrences | all share one `reversedAt` |
| S5 | attempt `failed` or `cancelled`, several allocations | different `reversedAt` values |
| S6 | attempt `failed` or `cancelled` | at least one allocation also has `suspendedAt` or `mergedAt` |
| S7 | attempt `failed` or `cancelled` | no allocation at all, or none with `reversedAt` |
| S8 | attempt with source `scheduled`: live, `failed`, `cancelled` | each combination of marks that exists |
| S9 | attempt withdrawn | whatever marks a withdrawal leaves |
| S10 | host payment with an overlay `confirmed` | no `failedOn` |
| S11 | host payment with an overlay `failed` | `failedOn` set |
| S12 | a host entry and an email attempt for the same transfer | explicit `linkedPaymentId`, or no link; neither, one or both halves ended |
| S13 | two payments on one occurrence, or on neighboring occurrences | neither, the earlier, the later, or both ended |

## Group 1. Date bounds and pairings used when relating a correction

### M01 · A (path trace)
**Directive.** Trace how a correction claim becomes the return value of `resolveCorrection`, from its callers' entry points to each return statement. List every read of `EngineState` on the way, in order, including reads made inside helpers. For each, give the record kind, the fields, the predicate applied, and what the value is used for: candidate membership, lifecycle class, identifier test, amount test, date bound, pairing, returned occurrence or returned owner. Record separately every place an occurrence key is derived for an attempt or host entry, and the rule used to derive it.
**Sufficient evidence.** A complete ordered table with `path:line` for each read, covering the branches for attempts that went out, attempts that never went out, already-ended payments, host entries, earlier revisions, same-email relations and a correction that ties to nothing.
**Why it matters.** One resolution combines several reads, and each may view the same payment differently.

### M02 · B (contract)
**Directive.** Document `windowOpens`, `watchEnds`, `watchEndsFor` and `correctionWatchEnd`: signatures, formulas, every state field each reads directly or through helpers, defaults when a cycle, next occurrence, mark, allocation or statement date is missing, and caps and floors. State which payments count toward any "latest counted payment" or paid mark, by which test. Include effects of closures, balance assertions, redaction and other payments on the same or the adjacent occurrence. List every caller of each function and the state object it passes.
**Sufficient evidence.** The formula of each function in terms of stored fields, the full transitive field list, and an enumerated caller list.
**Why it matters.** The date these return depends on stored fields beyond the payment being tested.

### M03 · A (path trace, by value)
**Directive.** For each of S1–S13, give the value that each function in M02 returns for each payment in the shape, and which stored field decides it. Vary one field at a time (`lifecycle`, `endedOn`, `reversedAt`, `suspendedAt`, `mergedAt`, overlay `status`, overlay `failedOn`) and record whether the returned date moves earlier, moves later or stays the same. Do this for the payment itself and for every other payment whose date also depends on that field. Cover monthly and non-monthly cadences, a missing next occurrence, a next occurrence with and without a statement date, and dates at each bound.
**Sufficient evidence.** A table of shape × function × payment with a source derivation, and a run where a command grant exists. Mark each result observed or derived.
**Why it matters.** Date comparisons admit or exclude a payment, and a change in one record can move the date of another.

### M04 · B, I (contract and joint consistency)
**Directive.** Document `emailHeldByBilltap` and every helper it uses. State what makes a host entry and an email attempt a pair, the lifecycles and overlay states considered, the amount, date and occurrence conditions, how several possible partners are handled, and whether one pair's existence affects another's. For S10–S13, give the resulting set of pairs. Include a host entry with two possible attempts, an attempt with two possible entries, and explicit links beside inferred ones. List every caller and what it does with a paired entry and with an unpaired one.
**Sufficient evidence.** The pairing rule in stored fields, the pairs per shape, and an enumerated caller list with the effect on each.
**Why it matters.** Pairing decides whether one transfer is considered once or twice.

## Group 2. Records of payments that have ended

### M05 · D, B (outcome writers and contract)
**Directive.** For one payment attempt, find every operation that sets or changes `lifecycle`, `source` or `endedOn`, with the entry points that start it: email claims, user actions, deadlines, host reads, merges, withdrawals, re-decisions and any other. Give every lifecycle transition the code permits, including any out of `failed` or `cancelled`. For each way to reach `failed` or `cancelled`, state which earlier lifecycles the attempt could have had, whether it had been accepted or counted, whether `source` could have changed, and which of amount, dates and identifiers are kept, altered or removed.
**Sufficient evidence.** An enumerated transition table with writer, trigger, before → after and fields touched.
**Why it matters.** The current lifecycle, source and end date are what later reads have to go on about the payment's past.

### M06 · D, I (outcome writers and joint consistency)
**Directive.** Find every operation that creates an allocation or sets, clears or copies `reversedAt`, `suspendedAt` or `mergedAt`. For each, state which allocations of the attempt it touches and which instant it writes. Then establish:
1. whether one operation can write different instants to allocations of one attempt;
2. whether separate operations on one attempt can write equal instants;
3. for an attempt in `failed` or `cancelled`, every operation that could have written the greatest `reversedAt` present, including histories where allocations were reversed before the attempt ended, or where the attempt held nothing when it ended;
4. which allocations of one attempt, and of one occurrence, can be unreversed at the same time, and any rule on their total amount;
5. every definition of the "last-held" allocation or key, with its ranking and tie-breaks, and its answer for S1–S9.

**Sufficient evidence.** A writer table, an answer to each numbered point with its reach, and literal allocation rows for each distinct history found.
**Why it matters.** Occurrence and counting are derived from these marks.

### M07 · B, D (contract and outcome writers)
**Directive.** Document payment overlays and reported failures that concern host payments: every field, status and transition, with writers and entry points. For an overlay that reaches `failed`, state which statuses can precede it, whether an overlay can be created directly in that status, whether amount and date are always present, and which are kept or replaced. State what happens when the host row is edited, removed, moved to another occurrence or linked to an attempt after the overlay is written. Give the rule by which each reader combines an overlay with its host row.
**Sufficient evidence.** Transition and writer tables, and every reader with its combining rule.
**Why it matters.** Readers see a host payment through its overlay, and the two can change separately.

### M08 · H, I (execution model)
**Directive.** Establish where the instants written to `reversedAt`, `suspendedAt`, `mergedAt` and comparable marks come from. Follow each from its clock or input to the stored field. State their precision, whether several claims of one email, several units of one run, or a user action and a run can share an instant, whether a later-applied decision can carry an earlier or equal instant, and what re-decision, replay, retry and rebuild use. Identify any ordering or uniqueness the types, validators or callers enforce, and any that is only assumed.
**Sufficient evidence.** The path of each instant with `path:line`, and each ordering property marked enforced, conventional or absent.
**Why it matters.** Equality and order of instants are used to tell which marks belong together.

## Group 3. What becomes of a correction, and other code deciding the same facts

### M09 · A (path trace)
**Directive.** Follow every distinct return variant of `resolveCorrection` to its final consumers: relation, rule choice, state changes, allocations, overlays, cards and their options and occurrence coverage, effects, combined view and cycle amounts. Cover zero, one and several matching payments; a match that is still accepted, already `failed`, already `cancelled`, or withdrawn; a match that is a host entry, an email attempt or a pair; a match on an earlier revision; and a match whose returned occurrence differs from the occurrence used in a date test. For each, state what money figure changes and what the person is shown or asked.
**Sufficient evidence.** A table of return variant × target state → stored changes → visible result, ending at the visible result and not at an adapter or view model.
**Why it matters.** Which payments match, and how many, selects between a write, a question and no action.

### M10 · D (outcome writers)
**Directive.** For the outcome "whether one real transfer counts as paid, and on which occurrence", find every operation that can change it, whatever record it writes: corrections, receipts, credits, statements, closures, displacement, linking, user actions, host edits and deadlines. State how each orders relative to a correction for the same transfer and to a correction for a different transfer on the same or the next occurrence. State which of them read a date bound or pairing described in Group 1's functions (`watchEnds`, `watchEndsFor`, `correctionWatchEnd`, `emailHeldByBilltap`).
**Sufficient evidence.** Each operation with entry points, records written and its ordering relative to a correction.
**Why it matters.** Several operations meet in the same transfer's result.

### M11 · J (other deciders)
**Directive.** Find every site that decides whether a payment is still under watch, or whether a notice's date falls in the range in which it can concern that payment. Include sites using shared helpers, flat day counts, stored deadlines, host read spans or their own comparison. For each, state which payments and lifecycles it considers and which state it reads. Compare the sites' answers for S1–S13.
**Sufficient evidence.** An enumerated site list with its test, and every shape on which two sites disagree.
**Why it matters.** Receipts, credits, corrections, coverage, reads and deadlines can each decide this for the same payment.

### M12 · J (other deciders)
**Directive.** Find every site that decides whether a host entry and an email attempt are the same transfer, whatever it is called: links, inferred pairs, deduplication, displacement, question coverage, combined view, counting. Compare their answers for S12 in all its variants, including where one half ended first, both ended, or a further attempt or entry with the same amount exists nearby.
**Sufficient evidence.** An enumerated site list with its test, and every variant on which two sites disagree, with the visible effect.
**Why it matters.** Disagreement here appears as a transfer counted twice, omitted, or offered as two choices.

## Group 4. Order of arrival, recomputation and stored decisions

### M13 · A, I (path trace across histories)
**Directive.** For fixed sets of facts, establish the engine's final state, the relation given to each notice, open cards and amounts in every arrival order. Use at least these sets:
1. two equal-amount payments on neighboring occurrences and one correction for each;
2. two equal-amount payments on one occurrence and one correction for each;
3. one payment, its correction, a replacement payment, and a correction of the replacement;
4. a host entry and an email attempt for one transfer, with one or two corrections, linked and unlinked;
5. two transfers of equal amount, one of them a host entry with an email attempt, and a correction of each;
6. sets 1 and 3 with a statement, including a $0.00 one, dated between the events;
7. a second notice of the same correction, from the same and from a different email;
8. sets 1 and 4 with a payment that was scheduled, cancelled before going out, or withdrawn.

Vary the correction date across each date bound, including the day of the bound and the days either side. Vary whether an identifier is present. Include a neighboring occurrence that is missing.
**Sufficient evidence.** Literal inputs and outputs for each order, run on a disposable copy where a command grant exists, otherwise derived from source. Report the orders that agree and those that differ. State the reach of each result: a run history is observed, not a class.
**Why it matters.** The state against which a notice is related depends on what was applied before it.

### M14 · G, H (already-issued state and execution)
**Directive.** Establish how a decision about a correction is stored and later recomputed: the decision context and its version, the states it holds, the decoder, `replay` and any comparison of recomputed with stored results. State what identifies the engine rules that produced a stored context, and what each consumer does when recomputation gives a different owner, relation, rule or facts. Establish which context shapes and versions history shows were produced, which are readable now, and whether any store in the repository holds them. Cover interruption, retry and re-decision of a correction already applied once.
**Sufficient evidence.** The stored shape, its writers and readers, version handling, and each consumer's behavior on agreement and difference. Mark shapes observed or only producible.
**Why it matters.** A stored decision can be read again by code of a later revision.

### M15 · E, B (shared state and purity)
**Directive.** Establish how `EngineState` objects are shared during one decision: who constructs them, whether they are frozen, copied or mutated, whether any cache, memo, index or identity comparison is keyed on a state object or its arrays, and what ordering or normalization readers assume. State how often correction resolution and the functions `watchEnds`, `watchEndsFor`, `correctionWatchEnd` and `emailHeldByBilltap` run per decision, and with which state (before the decision, after earlier units, at replay). Record import relations among `owner.ts`, the watch functions, the pairing functions and the canonical-ordering code, and any lint, type or test rule that constrains purity, imports or exports there.
**Sufficient evidence.** Each cache or identity dependency with its key and lifetime, or the searches showing none; the call count as a function of population; the import graph for the named modules.
**Why it matters.** Values derived from a state may be reused, compared or ordered elsewhere.

### M16 · B, C (governing text and tests)
**Directive.** From the governing references your `CONTEXT.md` permits and the specifications under `context/`, collect the rules on: the start and end of a payment's watch, which payments are eligible for an amount match with a correction, finality of a failed payment, arrival order, and entries that are one transfer. For each, state whether the text says as of when, or from which records, the rule is evaluated, and whether two texts differ. Then list the tests, fixtures and property checks that exercise corrections, watch bounds or pairings with an ended payment in state, with the values each asserts.
**Sufficient evidence.** Each rule with its location and a short paraphrase, silence recorded as silence, and an enumerated test list with asserted outcome.
**Why it matters.** Text and tests define which results are contractual and which are incidental.

## Missions that unblock the most others

1. **M02**: the fields behind every date bound (M03, M11, M13).
2. **M06**: what allocation marks establish about an ended payment (M03, M08, M13).
3. **M04**: what forms a pair (M09, M12, M13).
4. **M01**: which read serves which purpose (M09, M10, M15).

Every answer ends with a coverage line: directories, globs, searches, registrations and history actually read.
