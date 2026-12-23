# APPROACH: FEAT-001-S3 cycle-18 repair, re-entry amendment

verdict: needs-gate

## Delta for this gate: C12-1, re-entry 3

Repository: `/home/claude/ep-src` at baa5d7c9a2d40520cb320217923307745d285579 holds the built repairs, including C10a.
The rest of this document is the approach already cleared; its source references are to 7fede55 and earlier.

**Required behavior.** R2, from 03:21: arrival order never decides what happened to the money. 03:155: a payment is
watched until the later of the next cycle's window opening and 14 days after its paid mark, never more than 35 days.
03:140: that window opens the day after the previous cycle's paid mark when that is later. 03:157: failed is final, and
a failure ties by amount when exactly one payment fits. NOTES A23 (3): a failure and a receipt tie by the rule a stored
payment gets, whichever is read first.

**Problem 1.** Reach is computed from payments that still count (`relate.ts:80-98, 135-146`; `combine.ts:125-134`).
Ending one payment shortens another's reach. $100 paid Oct 10 and $50 paid Nov 1, returned effective Nov 2 and Nov 3,
leave $200 owed in one order and $100 in the other. The same happens to an earlier sender's returns, to sent-dated
returns and to cancellations, which use the ordinary end.

**Problem 2.** C10a gave the later end to a stored payment only. One $100 receipt and its return leave $100 owed when
the receipt is read first, and $0 when the return is read first or shares the email. Before C10a all three agreed.

**Approach.** Owner of both: `src/engine/owner.ts`, the reach computation.
- C10c. Compute reach from an as-paid reading of the state: a payment that went out and later failed or was cancelled
  is read as it was before that correction. In `resolveCorrection` three reads use it: the earlier sender's filter, the
  end date of the amount route, and the cycle that end date is computed for.
- C10d. State once which end date a correction gets, by its kind, date meaning and sender. `watchedAt` uses it where a
  receipt meets a failure already read or read beside it. `watchedAt` is the fourth and last as-paid read. It reads the
  end with the receipt itself in the as-paid state, as an accepted payment on the cycle its date is assigned to in the
  current state, because a stored payment is there already and can settle the cycle that moves the ordinary end. Where
  Auto would also close a variable bill at the paid amount, the reading carries that amount, by Auto's own test
  (`variableSettlement`), stated once for both. The additions serve that comparison only. No record, identity,
  allocation or amount is created, stored or shown.
- **Guarantee.** For a receipt the engine records by itself, as a new payment or as the user's own entry, the three
  readings (receipt first, correction first, one email) agree on whether the correction reaches the payment, and so on
  whether it counts as paid.
- **Limits.** All exist at baa5d7c and before C10a. None is widened. Each is ticketed.
  1. Several open cycles could own the receipt: the engine asks and records nothing (`owner.ts:551`; 03:142). S6 decides
     the answer with what is known then.
  2. A receipt of a payment already scheduled: a scheduled payment is reached within 35 days either side (NOTES A19 (1),
     A23 (2)), an accepted one within its watch.
  3. A cycle resting on a dated balance: a sent-dated return past it asks (03:161), and a receipt kept as evidence
     stores no payment, so the balance gets no add-back for one returned later.
  4. A variable bill: a stored receipt fixes the bill's amount and survives the return, one kept as evidence does not.
     The cycle is unpaid either way, and the figure owed differs.
  5. A correction read before the receipt of a different payment that would have lengthened the window.

  Their authority: 03:21 has no exception, so 1 and 3 to 5 are known departures from its letter, and no ruling grants
  them. Their remedy is the superseding decision that new evidence produces (04:206-208). S6 owns it, and no code here
  has it. They are recorded as S6 obligations and listed for the owner at S3's close, as D-012 to D-014 are.
- Nothing else reads the as-paid state, and nothing is stored.
- **Earlier sender.** `ReportedFailure` names no sender revision, and its shape stays. An earlier sender corrects only
  payments recorded under it (03:133), so its correction that ties to none has no owner and says nothing about another
  sender's receipt. Recorded obligation on S6: `reportedFailures` never holds one.
- **Declared exception.** The accepted scenario S-77 excludes a same-email receipt and a reported failure from the later
  end (`S-77.md:98`, `S-77.inputs.md:16`), and `reviewCycle18.test.ts:2530`, mode `same-email`, pins it. A23 (3) and
  03:21 govern. The general exclusion of a reported failure (`S-77.md:107`) goes with it. That one expectation is replaced through a new scenario supplement, derived and reviewed independently
  before the test changes. Every other S-77 row stands.

Necessity: the read has to change where the end date is computed. Keeping the current state there and repairing later
needs a re-decision path that does not exist, and an untied return leaves no record to repair from. Changing the date
functions themselves would move receipt placement, notices and credits.

**Blast summary.** Moved: the four date-end reads above, and the one S-77 expectation declared. Unmoved, by impact round c11: money, coverage, closure and
add-back, identifier and cancellation precedence, pairing, receipt placement, credits, displacement, cards, record
shapes. Competing pairs: two corrections (same result in both orders); a receipt and its own correction (the guarantee above, for
every kind and date meaning, also when another payment has ended); a correction and the receipt of a third payment (limit 5, orders may differ). The store, replay and
crash behavior are unchanged: the reading is derived from whichever state the resolver is given, so a replay derives the
same one. New cases introduced: a correction ties to a payment it would have missed after another one ended; a receipt
between the two ends relates to a known failure instead of being recorded as paid.

**Alternatives rejected.** A floor from all paid dates in C10a alone leaves the ordinary end order-dependent. Counting
payments as of the correction's date cannot know an earlier failure read later. A flat 35 days contradicts 03:155.
A stored deadline adds a durable field and keeps what was known when written.

**Premises.** P34 to P37 answered (`VERIFICATION-10`). B3 (later decisions carry later instants) is an S6 obligation
already recorded; the as-paid reading depends on it as C2's last-held rule does. Open: none.

**Reach of the claims.** Order independence is specified for payments held on one cycle at a time. One payment held on
two cycles at once has no producer and is excluded, with that limit recorded. The designer's sweeps are observations on
throwaway prototypes, not proof.

**Proof.** C18-10u to C18-10aa in DESIGN.md, with expected results derived independently of the code. The receipt cases
cover a payment-dated return, a sent-dated return and a cancellation, also after another payment (host entry or email
payment) has ended, and on a variable bill, in all three readings. The earlier sender is covered in both orders of two stored payments.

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

C7/C7a/C7b uses the evaluation state's complete payment occurrence union for non-picker
questions. Retain the unit key, C2 last-held key per named attempt and all named
host-entry keys. Include each distinct key of the named attempt's allocations with
no reversedAt, including suspended and merged records. Keep last-held coverage
independent of that filter and do not require host presence. Use actual named
attempt identities at this point in the prefix. A choice among payments remains a
question. Actual cycle pickers still list only the keys they offer. Keep the anchor,
option/candidate lists, amounts and actions independent. Using just the last holder
misses other allocations reversed by a correction. Using only live rows misses
suspended/merged ones. Using all history adds keys a reversal has already removed.
The pure projection has no new writer or permission. No new host/email identity merge, card transport or application action is built.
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
day after K's latest counted payment with no settled predicate, read as paid (C10c). The provisional end
is min(mark+35,max(mark+14,that opening)); correction end=max(W,provisional end), with
ordinary missing-context fallback. Only current-binding failed/returned explicitly
dated payment, in the existing went-out/host amount routes, use it. One pool combines
ordinary/extra matches; identifiers, pairs, rivals, trust, probation and finality remain.
Cancellation, older binding revision and other meanings keep the ordinary end. C10d gives a receipt the same end.

Separately retain qualified dated zero for earlier payment-settled cycles without
expanding old-open closure permission. The new path requires counted payment(s), no
closure/redaction/cancellation, eligible zero-past-due provenance and freshness, a dated
non-statement_balance target, and evidence newer than retained balance evidence. Equal
zero is no-op; equal conflicts remain outside. Emit only zero assertion: no closure,
hold end, card, payment or monitoring effect. All original open-path guards remain.
The synthetic discriminator is host owed 15000, settled-intent payment 10000 Oct10, later statement
Oct20 with zero past due and own 8000 due, return Oct25: either order owes 10000 on
zero@Oct20. An Oct23 control separates retention from watch expansion.

The algorithm is a proposed technical completion under the owner's mandate, not an
owner-selected D-016. Alternatives: changing every ordinary window alters unrelated
receipt/schedule/credit behavior; storing a deadline adds a new durable/host contract;
merely widening matching leaves the zero-evidence loss; unconditional earlier closure
expands settlement authority. The scoped gate must judge this direction after impact.

### C11: retain original selection inputs, then use ordinary evaluation

At actual first main resolution cache units and selectionState. Normal and leftover
units capture it alongside current pre-unit state. Keep the complete typed EngineState
already supplied at each point, including cross-bill competitors for global keys.
Store no additional event interpretations beyond the focal event and the related
interpretations selected via the union of focal bills and their bindings across both
states. Do not spread the entire request or fetch a broader ledger. Canonicalize both
states and store null selectionState exactly when their serialized values agree.
Version 2 replaces unitOwner with exact eventKey and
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

The scoped question is how a non-picker question covers the complete payment
target set independently of placement. Gate 3 returned incomplete on C7a. It
identified a host entry outside every allocation and required an explicit pairing
rule and discriminating proof. C7b below adds this target to C7a. Triage 12 keeps this in
F4/R4. The C9-1 exception for synthetic S-14 changes one preservation assertion
because C10b retains dated evidence even without a closure. That mechanism stands.
Prior gate 2 considered C3 semantic entry completion, group-before-placement,
the correction-only endpoint/evidence-retention split and replay selection context.
That review predates C7a. Triage 10 and V6 P29/P30 are folded in
DIAGNOSIS §31. Its NQ1 is already answered against current equivalence by G4 M11
and the architect's direct check; new replay correctness remains a proposed guarantee.
Both c7 and the c8 capture amendment are folded (§§33–35). P01–P28 remain mapped in §29.

Proof follows the existing four repair slices. Slice 2 owns C3/C8/C11; Slice 3 C4–C7;
Slice 4 C9/C10. Retain every original acceptance, adding the explicit re-entry cases in
DESIGN.md. Compare raw contexts/codec bytes as well as public replay values and actual
selected identities. Test both statement/return orders with discriminating amounts,
boundary dates, ambiguous pools and every extended-path negative condition. The new coverage proof has not run. A failed discriminating pilot returns to design.

Current state: NOT READY. Triage 11 keeps C11 in scope. The four c8 reports
cover both loops and actual/simulated writers, serialization and event membership,
exact unit identity and all current transport readers. They support preserving
the complete per-invocation state. The engine checkpoint 2c14f48 has a known S-14 preservation conflict and predates C7a.

## Impact after c7, c8 and c9

Surfaces moved: deciding-entry and nested canonicalization, purpose-specific amount
selection, complete receipt/credit groups and card coverage, correction-specific
watch endpoint, qualified zero-evidence retention, and v2 replay capture/reconstruction.
Generic record schemas, store transactions and combined arithmetic are unchanged.

| Outcome / operations | Consumers and disposition | Owning proof |
|---|---|---|
| Canonical input and ordered state changes: normalize, resolveOwner, decide, applyChanges, displace | Changed C3 entry paths; lower-level raw-state readers retain their contracts. Ordered evidence/Change/proposal sequences are preserved, not permuted. Store codecs remain observers with their existing byte/revision semantics (c7 A M01–03). | Slice 2 3a–3t, including parent ties, direct overlay positional read, pure inputs and noncommuting ordered operations. |
| Per-claim money and provenance: select, match, allocate, reschedule, hold, display | Changed financial/display readers C3; existing identifiers/statement priority preserved (c7 B M04–06). Real extractor, digest and ID mapping excluded from built claims, owed at FEAT-002/S6. | Slice 2 3b–3e/3l/3n–3q, semantic assertions independently of permutation equality. |
| Receipt/credit group, anchor and card identity: lifecycle/number/allocation/host changes | Changed C4–C7; all member IDs/dates retained before representative choice. Higher binding cardinality, old cross-tier/pairing policy, no-write Ask and global trust guards preserved (c7 C/D). | Slice 3 4a–4g/5a–5g/6a–6i/7a–7l; cross-binding credit Ignore control and every anchor/no-anchor route. |
| Per-cycle balance/settlement and correction pool: statements, zero assertions, returns, payments, overlays, lineage | Changed C9/C10 evidence and endpoint; ordinary watch users fenced from new helper, existing arithmetic and authority conditions preserved (c7 E/F). Positive covered-balance and earlier-revision past_due admission are T-X29/T-X30. | Slice 4 9a–9h/10a–10g/10o–10s; both orders, unequal money, host/email/paired forms, exact endpoints and negative eligibility. |
| Recorded event selection/evaluation and replay | Changed C11 normal/tail producer, v2 decoder and exact replay; code-produced counterexamples show cached identity, primary and placeholder differences (c7 G/c7f G). Generic JSON unchanged; historical migration excluded only under DF-01/SCOPE10. | Slice 2 11a–11i, public triple plus actual owner/occurrence/refs, raw/codec values, global-key competitors, capture cost and all 47 typed arrays. |
| Current allocation-state/lineage and malformed-evidence guards | Carried C1/C2/C8, current-source implemented; later slices preserve marks, last holder, ended rows and distinct diagnostics. | Closed Slice 1 1a–1e/2a–2e plus Slice 2 8a–8c; no reset or redundant new mechanism. |
| Persistence, retry identity, UI/actions, effects and deployed holders | No engine commit or async publication; generic store supplied-digest comparisons exist, actual proposal mapping does not (c7f A). S6 must supply transaction, ID/version dispatch, card recovery/stamps and effect delivery. These are excluded from current built guarantees and retained as prospective obligations. | S6 implementation/verification still owed; pure engine tests cannot clear it. |

Competing pairs are fully stated in DESIGN Contracts and derive from the independent
c7 inventories: dated statement/return and retry (equal required final balance),
statement/past_due (date precedence with ticketed admission/equal-date limits),
lineage/return (last-held marks travel), receipt/withdrawal/failure and credit/new payment
(distinct as-of group, future stale-answer guard), initial event resolution/later normal
or tail unit (saved original selection), and the intentionally noncommuting Change
pairs (attach/attach, create/attach, closure/clear, settled amount/statement, move/write,
overlay status/correction and optional omissions). Every row states both directions.
A pure call has no durable interruption point. External crash after commit, during
publication or before acknowledgement remains S6's unbuilt guarded-commit/recovery
protocol; no hypothetical atomicity is cited as existing protection.

### P31 and premise status

P01–P30 retain the decision comparisons in DIAGNOSIS §§29–31; proposed C3/C10/C11
behavior is not passed off as an existing premise. V7 establishes the finite global-
key reader map and related-otherEvents closure. It does **not** establish that dropping
foreign-bill records preserves every record lookup: host occurrence/payment identities,
allocation/attempt associations and provisional IDs would need stronger contracts than
the public arrays currently enforce. Same-bill duplicates are retained; source-derived
foreign-bill interference is not evidence of deployed malformed data.

P31 remains partial on external producer guarantees. The new proposal removes
this dependency. Global joins on attempt, allocation, occurrence and payment keys
can cross bill boundaries. Storing only the winning identity loses other readers'
inputs. Computing a smaller dependency closure would require a new argument across
every global join, including simulated changes. The complete per-invocation state
retains the original population without an identity validator. The price is larger
contexts for some inputs, with up to two state snapshots per unit. Slice 2 measures
size and work on synthetic multi-bill, multi-unit inputs and checks that event
filtering and equal-state elision still operate. No extra acquisition or storage
outside the existing decision context is authorized. See V7 and Triage 11.

### C7a proof and limits

P32 and c9 M01–M05 trace the pre-unit state, attemptId joins, optional marks,
actual correction changes and generic store revision effects at 7fede55. The direct
engine contract permits supplied splits. No deployed split population is assumed.
Compare Review, Reconcile, matching receipt/refund questions, actual single-payment
correction, and controls for picker and row. Vary supply order, ID rankings, duplicate
and missing-host keys, secondary-only reversal, merged and suspended marks, ended
fallback, in-call references and codec replay. Additional keys can increase question
width and the number of later stamps. Do not change action authority, options or
financial allocation. S6 must map IDs, keep the complete target set, stamp every
listed cycle and available host fingerprint and prove stale-answer behavior. Neither
the pure proposals nor a generic record commit establish that unbuilt application
path.

### C7b and the third gate's missing elements

Use the same evaluation snapshot and actual named attempt identities as C7a.
Collect the unit, C2 last-held, unreversed allocation and explicitly named
user-payment keys as above. Also collect the following host keys, even when
the question has no payments field and no allocation shares those keys.

1. Start a separate set of host payment IDs with the question's explicit user
   payment IDs. For each actual named attempt ID, use the same first attempt
   lookup and explicit-link precedence as correction's pairOf at 7fede55
   (decide.ts:365–372). If linkedPaymentId is defined, add that ID without any
   placement or eligibility test, even if a host row is absent. Do not fall back
   to implicit matching for this attempt when the explicit ID finds no row.
2. Otherwise take the union of pairOf's defined results for that attempt over
   applicable occurrence keys. Precisely, consider each distinct supplied host
   key with an allocation for this attempt. This reaches every possible implicit
   partner because cycleFacts emits an email row only from an allocation on
   that key (combine.ts:297–333). Use the same findOccurrence lookup and the
   complete emailHeldByBilltap map for the key, including competitors, existing
   links, effective overlays and manual exclusions. Use the returned ID, never
   every plausible equal-amount entry. A missing row or pair adds nothing.
   A per-question map per distinct relevant key suffices. Do not change pairing
   order or reuse a map from another evaluation prefix.
3. Include every supplied host occurrence whose payments contain any collected
   host payment ID. Match paymentId as the overlay reader does, across the
   supplied host array, without an extra bill filter. Repeated rows on one key
   contribute that key once. An ID repeated on different keys contributes all
   their keys. Do not infer an attempt from a payment ID or vice versa by string
   equality. No new key from an unresolved link. Keep keys from all independent
   contributions. Sort and deduplicate the final key union.

This is a coverage calculation for a non-picker question. It neither follows
arbitrary associations transitively nor writes a pair. It cannot change the
correction's own choice of one placement or partner. Do not put these derived
IDs in payments, attempts, bill lists, candidates, options, actions or effects.
No change to money, ownership, reconciliation or authorization. Actual pickers
and payment rows keep their earlier rules. Future S6 must preserve the target
set and guard secondary keys, including those reached solely by a link.

P33 and c10 distinguish the explicit stored field, per-key held map, question
membership and payment-ID-only overlay projection. No guarantee of host ID
uniqueness across supplied rows is required. The cost is up to one extra pairing
calculation per distinct relevant key and a scan of supplied host payments per
question. The resulting key set may be wider. No durable shape change.

For C18-7k, S-78. An accepted attempt allocated only to Nov 15, explicitly linked to a user payment on Oct 15. An unsigned, numbered return names only the attempt. Compare the same claim under an accepted verified verdict. Review covers both keys once with Nov placement and no new payment choice or write. Verified correction fails the linked payment by overlay and reverses the attempt allocation. In the 10000-cent fully covered October control this makes October remaining 10000 instead of zero. Repeat the question after a JSON and Decision codec reconstruction, observing its full key list. Vary just the link, including an absent linked row and a competing eligible entry. Never fall back when a stored link is defined.

For C18-7l, S-78. No stored link. Give a split attempt an eligible partner on a secondary allocation, with that host ID also listed off the allocations. Vary host order, permutations, competing attempts and entries, existing overlay and DD-34 exclusions, missing keys, ended allocations, repeated IDs on the same and different bills, and an unrelated host ID spelled like the attempt. Compare a question explicitly naming the user payment and a same-call prefix that changes pairing. Add exactly keys from the defined contributions. A secondary implicit partner can contribute an additional key. Do not add an unselected competitor, excluded pair, mere text match or invented key. Duplicate rows never duplicate keys. Assert the exact ordered union, anchor, named identities, options, choices, changes, amounts and replay. Keep 7e, 7f and payment rows as controls. S6 separately owes secondary-only stamp and action tests as in 7j.
