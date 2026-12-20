# Candidate recovery: proposal material, not recovered worker evidence

This document preserves the later session's proposal as described in the conversation
record. The original unpublished design amendments, reports and probes are unavailable.
This is a reconstruction by the current coordinator, not a verbatim copy, independent
report, gate result, or implementation claim. Available published evidence remains in
the existing research folder. New research begins with dispatch 122, question set r1.

The existing four-slice repair and every published acceptance/preservation obligation
remain. Fix Slice 1 is built; Fix Slice 2 needs amendment/re-review; Slices 3/4 are owed.
This is now a historical recovery note. The fresh evidence and Triage 10/V6 fold are
in DIAGNOSIS §§30–31 and the current candidate is DESIGN/CHANGE/APPROACH. This note
remains proposal provenance; it never becomes a recovered report or clearance artifact.

## C3: amounts and unordered membership

The published C3 already states most of this proposal. Keep financial selection separate
from receipt display/provenance: received uses paid, scheduled uses scheduled, credit
uses credit, past due uses past_due, statement keeps its established priority. A
correction uses paid, then scheduled, then the sole usable USD alternative, otherwise
no amount. Zero is usable. An absent amount closes only an amount route; existing
independent identifier routes retain their conditions.

Normalize nested membership lists before parent tie comparisons: calendar closures,
binding signingDomains, host replaces, redaction paymentsToCheck, pending
countedEmailPayments, and verdict reasonCodes. Preserve optional absence, duplicates,
values and ordered evidenceIds. Normalize direct resolveOwner input and applyChanges
input before positional reads as well as its output. Keep ordered changes in order.
Move the unchanged KIND_RANK table to a leaf module if needed to avoid the new
owner/canonical import cycle; this is proposed placement, not a changed priority.

The published context census has 29 paths. Any additional state captured by C11 needs
its own complete canonicalization/serialization census and independent confirmation.
The lost session's stated total of 47 paths is not fresh coverage evidence.

## C4/C5/C6: membership before placement

Collect the complete matching group at the applicable tier before selecting a placement
anchor. The anchor is the first placeable member under the canonical ordering, using
last-held occurrence or the established home fallback as applicable. Preserve every
matching member's name and date, including unplaceable members. An unplaceable first
member must not hide a later placeable member. When the whole group is unplaceable,
resolve its terminal tier outcome; do not silently fall through to a lower tier.

For receipts, keep the exact-number live route first. With no live exact-number match,
collect the exact-number ended and withdrawn group. Any withdrawn member leads to
the existing Ask relation for the whole group; an all-ended group uses C5. Do not add
an identifier-uniqueness premise. Amount tiers retain their written precedence.

C5 reads every fitting failure date, including non-anchor members. Missing endedOn
precludes the all-on-or-before evidence-only result. Reported failures add dates,
not invented payment identities. C18-5f and its number/amount conditions stay owed.

For credits, the placed exact-number group takes precedence, then the amount group
under its stated conditions. An unplaceable exact-number group must not accidentally
fall through to mismatched email candidates merely sharing an amount. The precise
terminal/host fallback contracts await the new current-source research. Preserve
T-X8's host/email identity boundary and T-X18's separate credit-conflict questions.

## C10: correction matching proposal previously called D-016

The former coordinator recorded this as a technical choice under the owner-delegated
gap-resolution mandate. Its original local ruling is unavailable. The owner did not
select the algorithm. This recovery preserves it as a proposal for current research,
scope reconciliation and the scoped gate, not as a newly recovered owner ruling.

Ordinary windows/watch behavior stays unchanged. A correction-specific endpoint is
the union of the ordinary endpoint and the following statement-independent endpoint:

1. Use the immediate next host occurrence in existing due-date/key order, including
   a canceled occurrence when supplied under that ordering contract.
2. Its provisional opening is the later of next due minus 21 days for monthly bills
   (otherwise next due minus round(0.7 * cycleDays)) and latest counted-payment date
   plus one day when there is one. No settled predicate filters that payment floor.
3. Its provisional end is min(payment mark plus 35 days,
   max(provisional opening, payment mark plus 14 days)).
4. The correction endpoint is max(ordinary endpoint, provisional endpoint).
   When the bill/key/next occurrence is missing, retain the ordinary 35-day fallback.

Apply this only to current failed/returned claims with explicit payment-date meaning
and the paid/went-out email or corrected host amount/date paths. Exact identifiers
remain first. Ordinary and added candidates form one pool; rivals Ask; existing linked
pair deduplication stays. Earlier bill revisions use their ordinary watch. Unsupported
date meanings, trust/probation conditions and cancellation behavior remain unchanged.
Do not add a host field or stored deadline. The original C18-10h–n proof requirements
included endpoints, rivals, pairing, finality, counted floors and replay; their missing
original case text must not be invented as verbatim evidence.

## C10/X32: the still-open dated-zero evidence amendment

The reported c6 finding is a gap in evidence retention, separate from matching. The
earlier-cycle statement loop skips an already payment-settled cycle. A subsequent
recognized return can then expose the original host amount instead of the dated zero
plus the return. Reversing arrival order admits the dated zero. The synthetic example
in ../RECOVERY-2026-12-20.md distinguishes 15000 cents from 10000 cents.

Required direction under D-014: retain qualified dated-zero evidence for eligible prior
cycles even when payment-settled, while keeping creation of a new closure conditional
on the existing earlier-open eligibility. Evidence retention alone must not emit a new
settlement effect, close a cycle, end a hold, or raise an earlier-open card. Preserve
newer evidence and independent user/canceled/redacted boundaries. The exact mechanism
and its full affected class remain open until the new research and c7 fold.

Proof owed: statement→return and return→statement on unequal host/payment amounts;
an ordinary-watch control; accepted-email and paired host/email forms, counted once;
payment before/on/after the as-of date; a newer figure; no-return payment-settled
control; user Skip, canceled/redacted cycles, minimum-only/card targets, stale and
undated statements; and replay identity. The statement's own cycle retains its own
balance and window behavior. This does not absorb the separate positive-covered-figure
or earlier-revision past-due concerns reported as T-X29/T-X30.

## C11/X31: exact replay selection context

The session described a defect in current valid producers, distinct from the absent
historical external population in DF-01. A later unit can replay against its post-
selection state and select a different subject while returning the same public triple.
The proposal retains the state at the actual first main-loop resolution of the event,
not the provisional pass used to order work.

Cache units with that event's selection state. Normal and leftover unit paths pass
both the cached selection state and the current pre-unit evaluation state. Project
the union of candidate bills/bindings needed from both; capture otherEvents once and
all focal interpretations. Canonicalize both state projections. Store selectionState
as null only when their canonical serialized values are equal; otherwise retain it.

Proposed DecisionInputs version 2: replace unitOwner in the context with exact eventKey
and required nullable selectionState (14 context keys overall). Rebuild original units
against selectionState ?? state, select exactly one matching eventKey and claimKind,
including non-claim :owner units, then run ordinary refinement/evaluation against the
pre-decision state. Preserve the selected candidate/view/revision/primary identity.
Remove the first-kind and owner-pair fallback. Facts and an outer recorded owner are
comparison evidence, never inputs chosen to force the replay answer.

Keep the public replay result triple and outer Decision/store JSON shape. An internal
replayProposal seam can make subject identity observable in tests but is not barrel-
exported. The v2 decoder checks its exact outer/context shape, required containers and
existing facts domains; it is not a new generic deep validator. Version 1 decodes to
null for this contract, and direct replay of an unsupported version throws. Prospective
S6 format dispatch, permanent identifiers, rules and calendar interpretation remain
owed. No historical migration is justified by DF-01's empty external population.

This proposal must pass new independent evidence, scope triage for its persisted-format
and refusal changes, impact research, the scoped gate and a fresh closer. A historical
claim that probes passed is not a current test result. Full metadata/reasonParams or
setAside wording equality is not silently promised beyond the required replay contract.

## Preserved scope and closing obligations

The published triage 4 is retained in full. Later triages 5-9 and their exact rows are
unavailable; their reported conclusions cannot act as recovered original reports.
X27 remains fix-now under published D-014/triage 4. The owner has now supplied the
additional resource/publication authorization. Technical gaps remain the designer's
to resolve through the existing process, not new owner questions by default.

Preserve C1/C2, the built C8 guard, C9's same-figure versus statement-metadata distinction
under D-013, all C7 card stamp/identity obligations, and tickets T-X2 through T-X28.
The lost session additionally named T-X29 (positive covered figures) and T-X30 (earlier-
revision past due); new evidence must re-establish their claims and ownership before
they become authoritative tickets. S6/parser/host protections remain future obligations,
not existing protection. D-009 remains the eventual S3 closing ruling.

## Evidence required before clearance

New r1 research establishes the missing current-code facts. The designer folds those
returns into the candidate and preserves every available obligation. New scope triage
reconciles the missing scope dispositions and the C11 change. Then c7 covers changed
mechanisms and the missing coverage needed by the amended candidate. New premises are
checked, the scoped gate runs, and a fresh closer reads the rendered current handoff.
No missing original report, historical green test total or superseded approval can
replace any of those steps.
