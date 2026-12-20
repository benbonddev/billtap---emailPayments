# Occurrence balances, payment selection and decision replay

Trace the amount owed for one occurrence, the payment or occurrence identified in a proposal or card, and the decision reconstructed for one unit of an email event. Use the pinned independent module and its governing texts to distinguish implemented behavior, supported producer outputs, written contracts, and behavior that would need another mechanism or consumer.

## Group 1 — Dated statement evidence and occurrence balances

### M01 · D · Writers and readers of the amount owed

**Directive.** From the remaining amount, balance basis and settled status for one occurrence, enumerate every operation that can change each result. Trace these operations forward to each consumer, including across replacement occurrences. Follow the paths through combined views, records, proposals and effects, including the roles of `combine.ts`, `state.ts`, `displace.ts`, `balanceAssertion`, `statementDate`, `closedAsOf`, `noticeSentAt`, `move_cycle_state`, `replaces`, `set_closure` and `clear_closure` wherever applicable.

**Sufficient evidence.** A writer/reader inventory with entry point, record fields and identities written or transferred, dates and amounts read, precedence of expected amount, statement and payment facts, resulting view, and terminal consumer at path:line. Locate reminder or other side-effect consumption to the last implemented point and identify any further behavior specified by contract.

**Why it matters.** A consumer can derive the amount owed from several records belonging to the same occurrence or its replacement.

### M02 · J · Statement qualification and cycle coverage

**Directive.** Find every decision to accept, retain, replace or disregard dated evidence from a statement. Trace how a verified, dated explicit zero amount and a zero past-due amount affect the statement’s own and earlier cycles. Cover open, payment-settled, statement-closed, user-skipped, canceled, redacted and displaced states. Trace freshness, date/amount ties and differences, provenance, scope of identity, and any flags, missing or unqualified inputs that affect these decisions.

**Sufficient evidence.** A branch table tied to code, tests and governing text, organized by own/earlier cycle, prior state, statement qualification, older/equal/newer date and same/different figure. Show retained or written balance and closure evidence, subsequent reads, and why any grouped or unreachable cases share a result.

**Why it matters.** Statement selection and retention determine which dated evidence is available when later operations read an occurrence.

### M03 · I · Statement and correction histories

**Directive.** Trace both orders of a statement and a payment correction affecting one occurrence, including a successor after displacement. Cover host entries, accepted email attempts and linked host/email pairs. Track the facts that connect an effective payment, its allocation or entry, a correction and a statement across these orders, including reversed or suspended allocations and every relevant boundary date.

**Sufficient evidence.** Source-backed paired histories from supported inputs through every emitted effect, persisted fact and resulting amount, basis and status. Give branch evidence for effective and correction dates before, on and after the applicable cutoff, repeated/changed figures, earlier-cycle closure, and reachable transitions of the states in M02. Include an accepted receipt, a later explicit-zero statement, a subsequent return and a move to a successor, with both correction/statement processing orders where supported. Distinguish constructed shapes from reachable histories and downstream contract expectations from implemented effects.

**Why it matters.** The order of writes can alter the evidence available to subsequent amount and closure decisions.

## Group 2 — Correction matching and date bounds

### M04 · A · Selection of a payment or occurrence

**Directive.** Starting from the payment, occurrence or alternatives named for a failed, returned or cancelled claim, trace every entry and routing path through exact identifiers, amount/date matching, current and earlier bill revisions, candidate aggregation, and no-match or multiple-match outcomes. Follow host entries, email attempts and linked host/email pairs through deduplication, owner selection and the final proposal/card or other consumer. Include `correctionFacts`, `unclose`, `R6.several`, `R6.already_ended`, `which_payment_failed`, and review and reconcile paths where they participate.

**Sufficient evidence.** A route table with eligible population, identity keys, filters, precedence, multiplicity, effects and emitted `owner`, `candidates`, `occurrences`, `options`, named entries/attempts and occurrence revisions. Trace paired, unpaired and cross-cycle examples and show where a consumer reads each result.

**Why it matters.** The same claim can identify a payment, a set of payments, or an occurrence depending on the candidates visible to the selector.

### M05 · B · Definitions and consumers of matching dates

**Directive.** Document the exact meaning and source of every date used to delimit a correction route, including the claim’s stated date, watch endpoints, cycle opening, counted-payment dates and dates for earlier bill revisions. Find every producer, normalization, comparison and consumer, including routes that bypass a bound. Compare each rule with its governing written contract.

**Sufficient evidence.** For each field or derived bound, give type, optionality, date source, units, start/end inclusivity, fallback when absent, producer and users at path:line. Show cases on both sides and at each boundary and distinguish explicit contract terms, implementation choices and questions the text leaves unsettled.

**Why it matters.** Different meanings or endpoints for a date can change the eligible set for one correction.

### M06 · H · Selection during the occurrence lifecycle

**Directive.** Hold the correction claim fixed and trace how its candidate set and selected occurrence are established at different points in statement, payment, allocation, correction and revision processing. Examine each selection pass, ordering guarantees and effects visible to later passes.

**Sufficient evidence.** Give permissible operation sequences, snapshots read, changing fields, before/after candidate identities and final outcomes, for identifier and amount/date routes. Identify the supported entry points that produce each state, and give source invariants for cases in which timing cannot change a selection.

**Why it matters.** Later work can read records or occurrence lists that differ from those available at an earlier selection.

## Group 3 — Receipt and credit candidates and placement

### M07 · J · Matching tiers and candidate membership

**Directive.** From the payment named by a receipt or credit decision, enumerate all matching tiers and fallbacks and all classes eligible at each. Include live, ended, withdrawn, marked, allocated and unallocated candidates and candidates absent from the current host occurrence list. Trace confirmation and other identifier matching, amount/date comparisons, competing identifiers, reported failures (`reportedFailuresOf`, `EngineState.reportedFailures`), candidate ordering and cardinality.

**Sufficient evidence.** A tier-by-class matrix giving predicates, date and identity tests, ordering and selection behavior for zero, one or several matches. Include several reported failures straddling a receipt date, and a named live payment with an equal-amount withdrawn payment nearby. Compare input permutations where order may participate, showing rule, named identity and consumer. Cite code and tests for receipts and credits independently, including any classes excluded by construction.

**Why it matters.** A tier’s membership and precedence determine which payment evidence can reach a decision.

### M08 · A · Placement, alternatives and final card

**Directive.** Trace how each class in M07 is created and how each matching member gets a placement anchor, payment identity, date and owner. Follow the result through proposals and cards, including `another_payment_email` and `receipt_after_return`, to the last implemented consumer. Examine several matching members when the first is unplaceable and a later one is placeable, both input orders, same- and different-occurrence alternatives, and the cases where all or none can be placed.

**Sufficient evidence.** Reachable setup operations and traces showing membership separately from placement, selected member/anchor, alternatives carried or discarded, fallback and ambiguity behavior, and the complete emitted rule, owner, occurrences, options and named payments. Cover missing host occurrences and multiple allocations including reversal/suspension. For each reachability or completeness claim give an invariant, enumeration or stated limit.

**Why it matters.** A payment can appear among matching records before the engine determines the occurrence and alternatives a card can display.

## Group 4 — Decision identity, context capture and replay

### M09 · H · Original selection for each unit

**Directive.** Starting from the decision emitted for each original unit, trace the event and interpretation entry points, provisional and main-loop resolution, normal and leftover units, owner-only units and multiple interpretations. Enumerate every producer, reader, lifetime and scope of selection caches. Track mutable and immutable inputs and which earlier-unit effects each pass can observe.

**Sufficient evidence.** An ordered trace with producer, unit position, event key, kind, owner, occurrence, selected payment or alternatives, observed state, write visibility and context capture point. Cover same-kind units, paired host/email candidates and a candidate set changed by an earlier unit. Show whether each trace is produced by valid entry points, with contract and code evidence including C6.

**Why it matters.** An original choice belongs to a particular unit and the state its resolver saw.

### M10 · B · Decision identity and durable boundaries

**Directive.** From a replayable decision back to its issuer, enumerate all producers, readers and exports (public and internal) of recorded decision contexts, event keys, claim kinds, owner/occurrence identities and candidate selections. Trace context projection, canonicalization, codecs, `checkFacts`, `decodeDecisionInputs`, storage/transport interfaces and every other durable-format consumer. Document which distinctions each boundary preserves.

**Sufficient evidence.** A field and symbol inventory with declarations, exports, call sites, optionality, ordering, key derivation, equality, shape validation, versioning and serialization behavior. Identify all paths including owner and leftover shapes. Compare actual writers/readers, contract-only seams and example/test records at path:line. Report reachable current shapes separately from any evidence concerning records already held outside tests.

**Why it matters.** Unit identity and its selected context must pass through multiple representations before a replay reader can use them.

### M11 · I · Reconstructed and original decisions

**Directive.** Compare what replay reconstructs with what each original unit selected from valid current producer outputs. Trace selection and equality checks for ordinary and leftover units, repeated kinds in one event, owner units, multiple interpretations, host/email pairs and multiple units where an earlier effect changes later candidates. Follow reconstructed decisions to their last consumer.

**Sufficient evidence.** For each class, pair the original unit, inputs, owner/occurrence, candidate or payment identity, key and rule with the serialized context and reconstructed unit, selections, outputs and validation result. Show producer histories, the exact conditions that distinguish or equate histories, and any precise boundary beyond which an effect depends on an unbuilt consumer. Keep proof about current producers independent from deployment history.

**Why it matters.** A replay comparison depends on which unit, payment facts and state the retained values can identify together.

## Missions that unblock the most others

Within each group start with M01, M04, M07 or M09 respectively. M01 supplies identities and consumers for M02–M03, M04 supplies routes for M05–M06, M07 supplies the candidate populations for M08, and M09 supplies the original selections for M10–M11.
