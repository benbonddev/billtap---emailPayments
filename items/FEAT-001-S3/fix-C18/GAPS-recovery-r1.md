# Recovery question set r1

Source for every code question: the independent emailPayments module at
7fede5571de0c24d696acc5c96f7fd839d2dc526. This is new research after a workspace
reset; no earlier unpublished report is available as an input or as evidence.
SOURCE.md supplies the required behavior and authority. Cover only these gaps.

## G1. Dated statement evidence across cycle states and payment lifecycles

For every producer of a cycle's remaining amount, balance basis and settled status,
trace which statement dates/amounts and payment facts it reads. Enumerate the branches
that accept or retain a qualified zero statement or zero past-due statement for its
own cycle and for earlier cycles, including open, payment-settled, statement-closed,
user-skipped, canceled, redacted and displaced states. Trace all outcomes and emitted
side effects for statement then correction and correction then statement, across
host entries, accepted email attempts and linked host/email pairs. Identify the
boundary dates, freshness conditions, identity rules and downstream consumers.
What can be reproduced from supported current producers, and what requires a proposed
mechanism or an unbuilt consumer? Keep those claims distinct.

## G2. Correction matching and the dates that delimit it

Enumerate every entry path that selects a payment or occurrence for a failed,
returned or cancelled claim. Trace exact-identifier and amount/date routes, current
and earlier bill revisions, the stated date meaning, watch endpoints, cycle opening,
counted-payment dates, candidate aggregation and host/email pair deduplication.
For each date bound, identify its producer, all consumers and the governing written
contract. Distinguish written requirements, current implementation and unsettled
technical choices. What state can change the selected candidate when the same
claim is processed at a different point in the statement/payment lifecycle?

## G3. Candidate membership, placement and ambiguity

For receipts and credits, enumerate the matching tiers and all candidate classes
within each tier: live, ended, withdrawn, marked, allocated, unallocated, and missing
from the current host occurrence list. Trace how membership, a placement anchor,
named payments, dates, owner and cards are selected. Show which operations can
produce each state and what happens when the first matching member is not placeable
but a later member is. Trace ambiguities and fallbacks to the final observable
proposal/card without treating a first example as coverage of the class.

## G4. Decision identity and replay state capture

Enumerate all producers and readers of recorded decision contexts, event keys,
claim kinds, owner/occurrence identity and selection caches. Trace the provisional
and main-loop resolution passes, normal and leftover units, state changes between
units, context projection, canonicalization, codecs and replay selection. Compare
what each original unit selected with what replay reconstructs from current valid
producer outputs, including same-kind units, owner units, multiple interpretations,
paired host/email candidates and candidate sets changed by an earlier unit.
Which distinctions survive each boundary, and which equality/shape checks guard it?
Identify every relevant public/internal export and durable-format consumer. Separate
current producer defects from any question of historical records outside tests;
DF-01 answers only the latter population.
