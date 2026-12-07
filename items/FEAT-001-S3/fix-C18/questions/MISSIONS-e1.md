# Amount selection and recorded decision inputs

Trace how a claim's amounts reach engine outputs and how ordered collections reach the consumers of a recorded decision at `7fede55`. Read the specifications and the three fixed design texts for the contracts governing amount meanings and the rules that consume them.

## Group A — Engine amount selection

### M01 · J · Amount selectors and callers

For each engine outcome for one claim, identify the sites that decide which member of `Claim.amounts` or its `ClaimView` representation supplies a value. Follow each selector in `src/engine`, including `anyAmount`, `claimAmount`, direct reads and equivalent operations under other names. Classify selectors by what they do with requested meanings, extra meanings and empty inputs. For every selection that can read without a named meaning or take a different meaning when all named meanings are absent, identify its callers and the claim kinds that can reach each use.

**Evidence.** Give the search boundary, representations, entry points, call chains and branch conditions with file and line references. Identify the complete population examined, including how meaning-specific reads were classified.

**Why it matters.** A shared selector can supply different values to different rules depending on its caller and the claim's contents.

### M02 · A · Amount at the consumer

For each use identified in M01, trace one claim through the comparison, rule or outcome, recorded data or proposal, payment creation/allocation/rescheduling/ending, reminder hold/ending, or card display that consumes its result. Follow indirect consumers to the last implemented observation and identify any later consumer specified only by a contract. Trace a claim containing two or more meanings outside the requested set in both supply orders, and a claim with no amount. Include a scheduled notice with `due` and `balance`, a credit with `balance` and `paid`, and a failure with `due` and `balance`. Establish reachability and selector precedence for each case.

**Evidence.** Report the exact value and meaning selected, downstream branch and observable result for each input, or the earlier condition that excludes it. Use distinct amount values to distinguish selections. Cite code and tests and, where reading leaves a case unresolved, use a permitted disposable reproduction and report its inputs and observations. Distinguish results derived by reading from results actually exercised and label remaining unknowns.

**Why it matters.** A selected amount can influence both the recorded decision and what a later consumer does with it.

## Group B — Written amount contracts

### M03 · B · Claim kinds, field meanings and rule inputs

From `context/specs/`, `08_HANDOFF.md`, `04_DECISIONS.md` and `S3-DESIGN-NOTES.md`, document how the extraction rules, field-meaning definitions and per-kind field lists describe each claim kind's required, permitted or excluded amount meanings. For each amount-consuming rule, document which amount it names and what the text says happens if that meaning is absent, including when other amounts are present. Cover 03's scheduled notices, “Enough money” and holds, receipts and the Auto row, failures, returns and cancellations, credits, statements, past-due notices and cards.

**Evidence.** Provide a claim-kind/meaning table and a rule/required meaning/missing-case table. Quote the relevant words with file and line for each determination. Identify silence and differences between texts, state the extent of the search and distinguish express provisions from inferences.

**Why it matters.** The extraction contract determines what a claim may carry, and a consuming rule may express a different requirement for its own input.

## Group C — Collections in recorded decisions

### M04 · B · Recorded input shape and ordering

Starting with one recorded proposal and its replay inputs, trace the construction of `DecisionInputs`, its `context`, and all other data the proposal records for replay. Inventory every array at any nesting depth across all shapes, including arrays inside elements and conditional variants. Locate `contextOf` and every other producer and document the order each produces, including filters, transformations, sort keys, ties, inherited order and any distinction between in-memory and stored representations.

**Evidence.** List field path and variant, producer, order provenance and source lines for each array. Account for every top-level member, variant and writer to establish the boundary of the inventory.

**Why it matters.** A nested field may retain a different ordering guarantee from the array that contains it.

### M05 · A · Collection readers and observable order

For each field in M04, trace its readers through the engine, `replay`, `src/store`, `src/records`, codecs, and digest or comparison operations on stored decisions or their inputs. Include readers of the enclosing object or serialized bytes. Determine separately whether changing only that field's order can affect a reader's interpreted result, replay result, serialized representation, digest or equality comparison.

**Evidence.** Map each field to all readers, operations and final observations with source references. For each order-sensitive operation, give a distinguishing ordering or derive its effect from the operation. For order-insensitive operations give the invariant and any limits. Record the search boundary for fields without an identified consumer.

**Why it matters.** Two recorded inputs can be treated differently by a rule, a codec and a whole-record comparison.

## Missions that unblock others

M01 supplies the caller inventory for M02. M04 supplies the field inventory for M05. M03 can proceed independently.
