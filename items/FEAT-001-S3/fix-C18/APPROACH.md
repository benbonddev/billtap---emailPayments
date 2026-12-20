# APPROACH: FEAT-001-S3 cycle-18 repair, re-entry amendment

verdict: needs-impact

## Source and authority

Active source is `/workspace/scratch/628c0886f810/emailpayments-resume-src` at
7fede5571de0c24d696acc5c96f7fd839d2dc526. It contains built fix Slices 1 and 2;
Slice 2's approval is superseded by the adjudicated C7 findings. Earlier research at
f91b06b remains history. The owner mandates deep repair, root-cause folds and meaningful
regressions, permits ordinary gap resolution under the supplied design, and on
2026-12-20 increased every applicable resource/review cap by four without resetting
consumption. BillTap is read-only reference; its old email-payment implementation/tests
are forbidden, and host implementation is later Phase 2.

Required behavior remains R1 no false paid and correct dated balance/add-back; R2
supply-order determinism and the specified statement/correction arrival-order result;
R3 Ask for several possible payments and prefer a named live payment over an unrelated
withdrawn one; R4 card stamps cover every cycle an answer can affect; R5 unique unit
identity and replay of recorded decisions; R6 one last-held allocation rule; R7 newer
statement figures under D-012/D-013; R8 D-014's dated zero and subsequent return in
both orders. Specs govern behavior. No empty-population fact excuses a supported
producer defect.

DF-01 (2026-12-07) answers the one external-retention fact: this new repository has
saved no payment-decision records outside repository tests. It covers neither earlier
BillTap nor its users/data. The generic store accepts Decision JSON; application
proposal persistence and replay UI are unbuilt. New producer correctness, historical
migration, and future S6 compatibility are separate obligations.

## Established causes and direction

The historical F1–F6 explanations and their accepted corrections remain in DESIGN.md
and DIAGNOSIS. Current-source research and premises establish these additional causes:

- Financial and display fallbacks shared one selection rule; deterministic sorting
  makes the wrong meaning repeatable. Nested input lists also survived in recorded
  contexts and parent ties (e1 A/B/C, V4/V5 P24–P26).
- Receipt/credit membership and placement are conflated. First matching unplaceable
  members can conceal later anchors, while several failure dates/identities are
  reduced too early (recovery-r1 G3 M07/M08, V5 P06–P08).
- A statement can change the next window and hence a payment's correction matching
  endpoint. Independently, earlier-cycle statement handling skips payment-settled
  cycles and loses their dated zero evidence (G1 M02/M03, G2 M05/M06). Fixing matching
  alone leaves the retained balance wrong in the unequal-host/payment control.
- Main-loop event selection is cached, but context records only the later evaluation
  state. G4 M11 derives a valid generic-statement/receipt history with cached
  statementSeen=false and recorded state true, changing replay from Auto to Ask.
  Coarse binding/revision and a first-kind fallback cannot reproduce all cached inputs.

### C1–C3: allocation and input boundaries

C1/C2 stay built: carry all allocation marks under lineage and use one allocation-state/
last-holder rule. C3 completes normalization at deciding entry points, direct ownership
and both sides of applyChanges. Normalize child membership before containing ties,
retain evidence sequence and change order. A total order does not mean unique IDs or
semantic precedence. Move only the unchanged rank constant to a leaf if needed.

Financial amount rules use each kind's required meaning, with explicit paid/scheduled/
sole-USD correction choice; only receipt display may use another usable amount. Preserve
independent identifier routes and source provenance. Keep duplicate same-meaning input
policy in T-X7 and the qualified extractor fallback at FEAT-002/S6.

### C4–C7: complete group, then anchor, then consumer projection

Collect every member of a matching tier before choosing its first placeable anchor.
Receipt live exact-number group comes first; ended+withdrawn exact group follows, with
any withdrawn member producing group Ask. Keep every original amount/date/conflict
condition. C5 considers all failure dates, including unplaceable members, and missing
endedOn cannot establish all-on-or-before. Reports have dates, not payment identities.
Credit picks exact-number group before amount group and retains all group IDs with a
usable allocation anchor. With no credit anchor, keep the existing host/home terminal
fallback without opening a different email amount tier. All-unplaceable receipt group
returns terminal null. Retained absent-host allocation keys are still anchors.

C7 carries the complete payment occurrence union, except picker occurrences equal offered
keys. No new host/email identity merge, card transport or application action is built.
Triage 10 assigns these group/placement refinements fix-now. Their current evidence
is retained; no unavailable historical verdict is being invented.

### C8: existing input refusal and version boundary

Keep the built duplicate-kind-within-interpretation and duplicate-event-index guards,
with their distinct diagnostics. Same kind across events/interpretations remains valid.
Triage 10 excludes historical external-record remediation on DF-01 (2026-12-07),
without excluding this guard or valid current-producer replay. S6's diagnostic response
and prospective format/rules/calendar version routing remain unbuilt and owed.

### C9/C10: dates, matching and retained evidence

C9 retains newer assertion replacement, own statement metadata and the same-figure rule
under D-012/D-013. C10's original hypothetical-zero test reads remaining, not settled,
before a dated zero closure; an after-cutoff return therefore remains owed.

C10 adds a **correction-specific** endpoint. Ordinary W is unchanged. On the immediate
next supplied occurrence use due minus 21 monthly/rounded 70% otherwise, raised to the
day after K's latest counted payment with no settled predicate. The provisional end
is min(mark+35,max(mark+14,that opening)); correction end=max(W,provisional end), with
ordinary missing-context fallback. Only current-binding failed/returned explicitly
dated payment, in the existing went-out/host amount routes, use it. One pool combines
ordinary/extra matches; identifiers, pairs, rivals, trust, probation and finality remain.
Cancellation, older binding revision, other meanings/routes and ordinary windows stay.

Separately retain qualified dated zero for earlier payment-settled cycles without
expanding old-open closure permission. The new path requires counted payment(s), no
closure/redaction/cancellation, eligible zero-past-due provenance and freshness, a dated
non-statement_balance target, and evidence newer than retained balance evidence. Equal
zero is no-op; equal conflicts remain outside. Emit only zero assertion: no closure,
hold end, card, payment or monitoring effect. All original open-path guards remain.
The discriminator is host owed 15000, settled-intent payment 10000 Oct10, later statement
Oct20 with zero past due and own 8000 due, return Oct25: either order owes 10000 on
zero@Oct20. An Oct23 control separates retention from watch expansion.

The algorithm is a proposed technical completion under the owner's mandate, not an
owner-selected D-016. Alternatives: changing every ordinary window alters unrelated
receipt/schedule/credit behavior; storing a deadline adds a new durable/host contract;
merely widening matching leaves the zero-evidence loss; unconditional earlier closure
expands settlement authority. The scoped gate must judge this direction after impact.

### C11: retain original selection inputs, then use ordinary evaluation

At actual first main resolution cache units and selectionState. Normal and leftover
units capture it alongside current pre-unit state, using the union of relevant bills/
bindings for both projections and related events. Canonicalize both; null selectionState
only when serialized values agree. Version 2 replaces unitOwner with exact eventKey and
required nullable selectionState. Rebuild units from selectionState??state, require one
exact key/nullable-kind match, and refine/evaluate against pre-unit state. Preserve cached
view/primary/candidate values; no placeholder or stored-facts-selected answer.

Keep public replay's outcome/rule/facts triple. An internal replayProposal permits
identity-sensitive regression assertions without changing the barrel API. Decode v2's
exact envelope/required containers and current facts domains; unsupported version fails
before use, and v1 decoder returns null. Generic Decision JSON remains unchanged. This
format/refusal component is fix-now under Triage 10; producer and reader switch together. Alternatives: returning stored facts
is not reconstruction; storing a chosen owner still loses cached view/primary resolution;
changing forward evaluation to reselect every unit changes forward behavior outside the
replay repair. Full selection inputs reuse the existing resolver and state boundary.

## Gate delta and proof

The earlier approach gate predates the C7 re-entry and C10/C11 mechanisms. A scoped gate
is required for C3 semantic entry completion, group-before-placement refinements, the
correction-only endpoint/evidence-retention split and exact replay selection context.
No old gate is claimed to clear these. Triage 10 and V6 P29/P30 are folded in
DIAGNOSIS §31. Its NQ1 is already answered against current equivalence by G4 M11
and the architect's direct check; new replay correctness remains a proposed guarantee.
c7 must answer every changed-mechanism consequence. P01–P28 remain mapped in §29.

Proof follows the existing four repair slices. Slice 2 owns C3/C8/C11; Slice 3 C4–C7;
Slice 4 C9/C10. Retain every original acceptance, adding the explicit re-entry cases in
DESIGN.md. Compare raw contexts/codec bytes as well as public replay values and actual
selected identities. Test both statement/return orders with discriminating amounts,
boundary dates, ambiguous pools and every extended-path negative condition. Tests are
not yet run for the amendment. A failed discriminating pilot returns to design.

Current state: NOT READY. c7 impact, the scoped gate, fresh closer and freeze precede
implementation. Scope and current-code premise reconciliation are complete; the
implementation pilot is not run. Source/tests remain unchanged by this candidate.
