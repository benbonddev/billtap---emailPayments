verdict: complete (M12, M13 answered; one deviation: out/REPORT.md could NOT be written, because the environment refused the Write call with "Subagents should return findings as text, not write report files". The full REPORT is below. out/FOLLOWUP.md and out/RESULT.md were written; RESULT.md states that REPORT.md is not on disk.)

Revision read: f91b06bc17197723cd85dcfa5470a7666c38262e (src and context; git status clean before and after). Design copies: DECISIONS = FEAT-001-design-04_DECISIONS.md, HANDOFF = FEAT-001-design-08_HANDOFF.md, NOTES = FEAT-001-S3-DESIGN-NOTES.md. Paths are under src/ unless stated. Three types.ts exist: core/types.ts (OccurrenceKey, line 18), engine/types.ts, app/types.ts. Record types live in records/records.ts. Mission line cites: state.ts:184-198 is the move_cycle_state case (184-199); combine.ts:377-380 exact; "displace.ts 60-89" is by symbol the lineage branch displace.ts:59-71 and the no-lineage branch 72-103.
Run evidence: 3 scratch jest tests in a disposable copy /tmp/m12work (npm ci --ignore-scripts; scratch.test.ts, never in the roots). "Scratch run" below = observed there.

# M12 (D) outcome writers: occurrence-keyed state and the lineage move

## The move, in order
displace (engine/displace.ts:49-106) skips a stored cycle when: bill absent/deleted/canceled in read; dueDate < today or outside window; key present in the read; displacedAt set; or no email state (holdsEmailState, displace.ts:43-47: live allocation, statementDate, minimumDue, expected, settledAmount, balanceAssertion, closedBy, holdEndsAt, backupReminderAt) (displace.ts:54-58). successor = first occurrence in read order whose replaces lists the key (displace.ts:59). here = live allocations (reversedAt, suspendedAt, mergedAt all undefined, displace.ts:37), sorted by id (60-61). With a successor it pushes one CycleMove (62-70): one reallocate per live allocation, then move_cycle_state{from,to,at}. No proposal, card, suspension, end_hold or set_displaced on this branch (test S-63 asserts no suspend/reverse, displace.test.ts:175).
applyChanges (state.ts:49): reallocate sets only Allocation.occurrence (state.ts:134-136; it does not clear suspendedAt/reversedAt/mergedAt). move_cycle_state (184-199): no-op if no cycle for from; else updateCycle(to) first: for each MOVED_FIELDS name with from[field] !== undefined, to[field] = from[field] (187-192); then updateCycle(from): delete all MOVED_FIELDS, closedRedacted=false, displacedAt=at (193-198). updateCycle (72-80) starts from cycleStateOrNew (33-46): stored cycle, else new from the host read (dueDate from host, closedRedacted false, cycleRevision 0, planRevision 0, planDigest ''); throws "no occurrence <key> in the host read" if neither (45). MOVED_FIELDS (state.ts:27-30), 11 names: statementDate, expected, minimumDue, settledAmount, closedBy, closedAsOf, balanceAssertion, closedRedacted, openRedacted, holdEndsAt, backupReminderAt. The `satisfies` clause checks names only, not coverage; by the schema (records.ts:184-202) every email-side field is listed; unlisted: occurrence, billId, dueDate, displacedAt, cycleRevision, planRevision, planDigest.
No non-test caller of displace/CycleMove/move_cycle_state exists (engine/index.ts:24 exports only; applyChanges is called at decide.ts:69,78,429). The code that would turn a plan into record writes (S6, state.ts:3) is absent: src/app has only types.ts, src/testing only storeSuite.ts.

## Table: record/field | lineage branch | no-successor branch (contrast) | readers by occurrence
- CycleState.statementDate (records.ts:187): MOVED | stays | windowOpens relate.ts:75-76 (feeds receiptCycle owner.ts:215-221, watch ends); decide.ts:381,882-883.
- expected (188-190): MOVED | stays, "counted nowhere" (DD-09 (3)) | combine.ts:350-357, 160-163, 171; matchAmount relate.ts:170-172; decide.ts:701-702,807,882-897. Its decisionId still names the original decision.
- minimumDue (191): MOVED | stays | decide.ts:807.
- settledAmount (192-194): MOVED | stays | combine.ts:350-354 (takes precedence over expected), relate.ts:170-172, decide.ts:701-702.
- closedBy, closedAsOf (195, 198): MOVED | stays | combine.ts:362 (facts.closed -> basis 'closed', owed 0, combine.ts:139-144); decide.ts:357-358,366-368,399-400,409-415,636-642,897,940.
- balanceAssertion (199): MOVED | stays | combine.ts:358-360; decide.ts:366-367,640-642,701-702; relate.ts:170-172.
- closedRedacted (200): MOVED including value false (guard is !== undefined, state.ts:189-190); source reset false (195) | stays | combine.ts:361. Derived: a successor already holding true is overwritten by the source's false.
- openRedacted (200): MOVED | stays | combine.ts:347 (toCheck -> flaggedPayments combine.ts:117,134,173); names PaymentIds, so relevant only for payments the successor's host occurrence lists.
- holdEndsAt, backupReminderAt (200-201): MOVED | end_hold deletes them (state.ts:173-180; emitted displace.ts:81,101) | holdsEmailState displace.ts:43-47; decide.ts:478-479.
- displacedAt (201): NOT moved; set on source (state.ts:196); a source with displacedAt is skipped later (displace.ts:58) | set by set_displaced (state.ts:181-183) | displace.ts:58 only.
- occurrence, billId, dueDate, cycleRevision, planRevision, planDigest: STAY on the source; successor's record is created from the host read (revisions 0) or keeps its own (scratch run 3). Store: cycleRevision raised by kernel (store/kernel.ts:476-504); plan fields only by finalizer (kernel.ts:332-341); cycleFloors (records.ts:289,294; kernel.ts:457-474) keyed by a removed cycle's key.
- Allocation.occurrence, LIVE: MOVED (displace.ts:60-61,66; state.ts:134-136) | SUSPENDED (suspend_allocation displace.ts:79; state.ts:131-133), one picker card per attempt | cycleFacts loop combine.ts:299-328; occurrenceOfAttempt relate.ts:94-98; store index kernel.ts:431; raisesOf effects.ts:115-118 (raises occurrence on before and after sides).
- Allocation with reversedAt: STAYS on source | stays | ended attempts show as one row on the cycle whose allocation was last held (combine.ts:288-298,305,321-326): successor gets no row (scratch run 2: successor rows [att-live]; source rows [att-fail failed, att-merged accepted linkedTo pay-9]). decide.ts:320-326 and 841 reverse every unreversed allocation when an attempt fails/cancels/reschedules, so every ended attempt's allocations are of this kind. occurrenceOfAttempt returns the source key for them (scratch run 2).
- Allocation with mergedAt (DD-27): STAYS | stays | combine.ts:317-320: a merged allocation of an attempt with linkedPaymentId is one emailPayments row with linkedTo on the source key; none on successor (scratch run 2). No engine Change kind writes mergedAt (engine/types.ts:108-209).
- Allocation with suspendedAt (earlier displacement): STAYS; not in `here` (displace.ts:60), and the source is skipped when displacedAt is set (58); reallocate would not clear it anyway | n/a | combine.ts:300 skips them for the key's own rows; combine.ts:365-376 lists them as needsPlacing on every other open occurrence of the BILL (filter by billId, not lineage). No code in src clears suspendedAt (state.ts:132 only sets it).
- PaymentAttempt: no occurrence field; untouched; occurrence derived via allocations (relate.ts:94-98).
- Overlay (records.ts:119-122): keyed paymentId/billId; untouched | cycleFacts keeps overlays whose paymentId is in found.occurrence.payments of the host occurrence for THAT key (combine.ts:330-341): on the successor only for payments its host read lists. effects.ts:119-123 raises bill only.
- PendingManualPayment.occurrence (records.ts:127-133): STAYS on source. No Change kind writes it; the engine never writes it | resumed against host (DD-09 (4)) | cycleFacts `manual` (combine.ts:377-380): p.occurrence === key && state 'recorded' && result.paymentId defined -> {paymentId, notLinkableTo: countedEmailPayments}; empty on successor key. Consumers: heldByBilltap (combine.ts:205-206,225), combineFacts (126-127), emailHeldByBilltap (187-199; callers decide.ts:311, owner.ts:659). Store: kernel.ts:432, effects.ts:129-132.
- Decision.occurrence, subject.occurrence (+attemptId), owner.occurrence, candidates[].occurrence (records.ts:63-75,134-152): STAY | picker decision created for the key | engine reads none; store kernel.ts:433, effects.ts:133-138. Moved fields keep decisionIds naming decisions whose occurrence is the source key.
- Decision.inputs (records.ts:151; DecisionContext.state engine/types.ts:260-280; decide.ts:965-1001): STAYS, embeds pre-move cycles/allocations/pending/host; replay reads them (replay.ts:77).
- Card.occurrences, cycleRevisions, hostFingerprints (records.ts:153-158): STAY; engine has no card-writing Change | picker CardSpec offers open occurrences (displace.ts:73,85-89) | engine none; store effects.ts:140-142; finalizer may only stamp a card of the same commit or mark open->stale (kernel.ts:316-331). Who stales old-key cards after a move: not in src (S6).
- MonitoringEvent.occurrence (records.ts:203-206), Effect.occurrence (engine/types.ts:217-223): STAY; engine none.
- StoreMeta.cycleFloors: only removed cycles; a move empties, not removes, the source (state.ts:193-198).
- reportedFailures (engine/types.ts:67-75): billId only.
Other occurrence-carrying shapes, not written by the move: Change kinds allocate, reallocate, set_settled_amount, apply_statement, set_balance_assertion, set_closure, clear_closure, set_hold, end_hold, set_displaced, move_cycle_state (engine/types.ts:153-199); CardSpec.occurrences/options (types.ts:228,240); DecisionProposal.occurrence/subject (243-285); CandidateResolution (owner.ts:35-38); app/types.ts declarations (EmailCycleView 67-103, pendingUserPayment 98, cycleViews/reminderPlans maps 189,191, Card.occurrences 48, CardAction.pick 28, EmailMonitoringEvent.occurrence 137).

## What readers see on the successor
- cycleFacts(successor): moved cycle fields; live and scheduled allocation rows (combine.ts:305-327; scratch run 2 scheduled {5000, 2026-11-09}); overlays/toCheck only for payments the successor's host occurrence lists; needsPlacing from suspended allocations anywhere on the bill.
- NOT there: rows for failed/cancelled attempts reversed on the source; linked-pair rows of merged allocations; manualPayments for a pending payment recorded on the source key.
- combinedOf(successor) exists only if it is in the host read (findOccurrence combine.ts:272-277); combinedOf(source) is undefined once the source is absent, so isOpen (relate.ts:67-71) and walks over occurrencesInOrder never see the source.
- Scratch run 1 (ASSUMED input: successor host read lists user payment pay-5, $30.00, 2026-10-12; pending op-1 on source, recorded, result pay-5, countedEmailPayments [att-1]; att-1 $30.00 live on source; expected 10000): before the move manualPayments = [{pay-5, notLinkableTo:[att-1]}], emailHeldByBilltap = none, combined counted pay-5 and att-1, remaining 4000. After the move manualPayments undefined, emailHeldByBilltap = [["att-1","pay-5"]], combined counted pay-5 only, remaining 7000. The DD-34 exclusion (combine.ts:225) is not applied on the successor in that setup.
- Derived, not run: ended-attempt rows feed addBack (combine.ts:151-156) and stillSettles (256); absent on the successor.
- Scratch run 3 (successor already had a cycle: minimumDue, settledAmount, displacedAt, revisions 4/2/'nn'; source held every moved field, revisions 7/3/'dg'): successor got source's statementDate, expected, minimumDue (overwritten), closedBy, closedAsOf, balanceAssertion, closedRedacted, openRedacted, holdEndsAt, backupReminderAt; kept its own settledAmount, displacedAt, revisions. Field-level merge, nothing cleared, so a successor can hold a moved closedBy plus its own settledAmount. Source ended with occurrence, billId, dueDate, revisions/plan unchanged, closedRedacted false, displacedAt=now.
- Derived: two stored keys listed by one successor give two moves (sorted by key, displace.ts:52), later overwrites per field; a key listed by two successors goes to the first in read order (59).

## Branch inputs
Lineage move: successor lists key; key not itself in read (displace.ts:57); displacedAt undefined; holds email state; today <= dueDate, inside window. No successor and no live allocation but email state (displace.ts:97-103): "move to itself" (from===to) with end_hold + set_displaced only. A cycle holding only a statement date/minimum due still moves (reviewCycle13 pins from/to only).

## Tests that pin the move
- engine/__tests__/displace.test.ts:162-239 (S-63): one move, no proposal (165-170); al-1/al-2 re-keyed, live, not suspended, needsPlacing empty, two accepted rows (172-188); expected moved (190-194); combine figures (196-208); settledAmount + balanceAssertion moved (225-239).
- reviewCycle13.test.ts:73-95: statementDate-only / minimumDue-only cycle gives move [OLD,NEW]; asserts from/to only, does not apply.
- displace.test.ts:242-299 (S-64): never-displaced cases, displaced not displaced again (281-283), returned key un-suspends nothing (285-294), repeatability.
- Store: testing/storeSuite.ts:1555-1578 (allocation occurrence change seen by index lookups); 1249-1262 (S-24 allocation ops raise bill and occurrence).
- NOT pinned (searched engine/__tests__ for move_cycle_state, MOVED, displacedAt, pending, notLinkableTo, mergedAt): applied values of statementDate, minimumDue, closedBy, closedAsOf, closedRedacted, openRedacted, holdEndsAt, backupReminderAt after a move (displace.test.ts:3 says holds on a moved cycle and moved displacedAt are not asserted); reversed/merged/suspended allocations on a lineage source; a PendingManualPayment on a lineage source (displace.test.ts:56 builds pending: []); successor already holding a cycle record; two replaced keys, one successor.

## Reach
Records/engine rows: enumerated (every record kind in records.ts:77-214 checked; grep confirms no other occurrence field). Engine reader lists: enumerated by grep (cycleOf, state.cycles, cycleFacts, combinedOf, emailHeldByBilltap, state.pending). S6/app readers: unresolved (code absent). Scratch statements: observed for the stated inputs only.

## Contradictions and disconfirming checks
- DD-09 (6) (DECISIONS:84) and HANDOFF ~470-472 say suspension ends "only by the user's picker answer or by lineage". Code: lineage branch moves only live allocations (displace.ts:60-61), skips cycles with displacedAt (58), reallocate never clears suspendedAt (state.ts:134-136); no src path ends a suspension (pick is a declaration only, app/types.ts:28). "By lineage" is specified, not built.
- DD-09 (3) "never moved to another key" is the no-lineage branch; code agrees (displace.ts:72-103). The lineage field move is NOTES A12 (2) (NOTES:535-538) and §7 item 19 (421-429).
- Withdrawn attempts are never written by the engine (reads only at owner.ts:389,424,619, combine.ts:305-307), so whether their allocation is reversed is not determinable from src.

## Coverage line
Read in full: engine/state.ts, displace.ts, combine.ts, engine/types.ts, records/records.ts, ports/host.ts, app/types.ts, store/effects.ts, displace.test.ts, fixturesB.ts (1-160), fixturesA.ts (20-98, 232-300). In part: decide.ts (55-140, 300-335, 355-480, 630-650, 695-705, 800-1007), owner.ts (200-330, 480-515), relate.ts (60-219), replay.ts (55-82), store/kernel.ts (290-340, 415-515), testing/storeSuite.ts (1249-1262, 1555-1578). Searches over src: occurrence|Occurrence; move_cycle_state|applyChanges|displace(|CycleMove|MOVED_FIELDS|set_displaced|displacedAt; cycle-field names; pending|notLinkableTo|manualPayments|countedEmailPayments; reverse_allocation|suspend_allocation|reallocate|mergedAt|withdrawn; 'CycleState' writes; createFakeHost|listOccurrences|editBill|replaces. Not read: core/*, rules.ts, facts.ts, most review-cycle tests, store/memory.ts, git history.

## Surprises
1. PendingManualPayment is the one record whose by-occurrence reader (combine.ts:377-380) feeds a pairing exclusion (DD-34); neither the move nor any lineage test covers it.
2. Failure reverses every allocation (decide.ts:325), so every ended attempt stays on the old key, no longer in the host read.
3. closedRedacted:false is copied like any value (guard is !== undefined).
4. displace and move_cycle_state have no non-test caller.

# M13 (C) assumption: host lineage of a replacement occurrence

## Answer
`replaces` exists as stated in the port type (ports/host.ts:30-31) and in the fixtures that pass it. The texts define the field, who must provide it, and what the module does with its own state when present. They do not say what the host's successor occurrence lists. Host behavior that fills it is a future host obligation, absent in BillTap today.

Verbatim passages (DECISIONS = design-04, HANDOFF = design-08, NOTES = S3 notes):
1. DECISIONS:84 (DD-09): "**With lineage**, the open email state of a replaced key moves to the replacing key in one commit, decided again under the new cycle's facts."
2. DECISIONS:84: "The host port gains a lineage field (`HostOccurrence.replaces?: OccurrenceKey[]`, `proposed — new`); providing it is a **required** host obligation (H-03); it is optional in the type only so the module handles BillTap as it is today and the fake can test both."
3. DECISIONS:84 (4), no-lineage: "a pending manual payment on a displaced key is resumed against the host like any other (DD-21); the host must answer `refused` with reason `target_changed` for a target it no longer has, never `already_paid` (a host obligation with a suite case); the card stays actionable".
4. DECISIONS:84 (3): "the displaced key's settled amount, balance assertion, closure and holds stay in the kept ledger attached to that key, counted nowhere, and are never moved to another key (they describe an obligation BillTap no longer schedules)".
5. DECISIONS:60 (P-1): "BillTap's occurrence identifier is an opaque string; it is unchanged by amount edits, deferral and one-time reschedules; after an anchor or frequency edit, past occurrences keep theirs and upcoming ones are re-keyed, with no lineage link" (cites M-5, M-16 and BillTap files outside the roots).
6. HANDOFF:1120 (H-03): "**Required:** `replaces` lineage for re-keyed occurrences, and one answer from both obligation readers on the new anchor slot (the module handles its absence defensively until then)".
7. HANDOFF:572 (HostOccurrence block 554-572): "replaces?: OccurrenceKey[]        // DD-09 lineage; required of the host (H-03), absent in BillTap today"; same block's payments comment: "BillTap's payments (paymentId = the request ID); a paid tuple written outside the payment lifecycle is one payment with an adapter-made stable ID".
8. HANDOFF:603 (C5 mapping step 2): "the target missing, canceled or no longer an occurrence → `refused: target_changed`".
9. HANDOFF:1170 (residual risk): "Displacement asks the user to place a suspended payment; until answered the payment shows as "needs placing" and counts for nothing, so the new occurrence reads due and its reminder fires ... accepted under principle 7 until H-03 lineage lands".
10. DECISIONS:136 (DD-34): "A payment recorded through `i_paid` is never linked, merged, or counted once with an email payment that was counted in the cycle when that decision was made. The pending payment stores those refs; `EmailCycleView.manualPayments` exposes them to `combineCycle` and BillTap's reader."
11. NOTES:421-429 (§7 item 19): "With a `replaces` lineage naming it, the result is a **move** (not a decision: a plain write that re-keys its allocations and moves its CycleState fields to the new key)"; NOTES:535-538 (A12 (2)): "A lineage move (section 7) also carries the displaced cycle's own email-side fields (statement date, expected and minimum due, settled amount, closure, balance assertion, redaction and hold fields) to the replacing occurrence, through a new `Change` kind `move_cycle_state`; the old key keeps its record, emptied of those fields and marked displaced."
12. Spec 03-Decisions-and-scheduling.md:268 ("Bill edits"): "Change the due date or frequency | Windows are recomputed for open and future cycles; evidence is kept; holds are re-evaluated". 06-Contracts-and-ownership.md:21: "BillTap's bill editor and refreshes | BillTap's own cycle fields, such as the estimate and due date | The email store".
13. context/HOST-REFERENCE.md:9: "modifications to BillTap are outside this session's scope and are the owner's later Phase 2"; :13-17 says the original document's file claims "have not yet been investigated".
Search of context/ (CONTRACTS, SCOPE, HOST-REFERENCE, specs 00-07) for replaces|lineage|re-key|displac: only unrelated uses of "replaces". Spec 07 (07-BillTap-App-Integration.md:283-336) defines HostBill/occurrence with no lineage field.

## Stated / unstated per item
- User's recorded payments/entries on the successor (HostOccurrence.payments, host.ts:22-27): UNSTATED. No text says whether a replaced occurrence's payments appear on, or stay off, the successor. P-1 says keys change; H-03 names "the new anchor slot" but not its payments.
- Pending manual payments: host read carries none (HANDOFF:759 "no `adjustmentCents`, no `pendingPayment`"; blockedBy host.ts:28 is the only in-flight signal). STATED for no-lineage (passages 3 and 8); UNSTATED for lineage.
- Expected amounts: module CycleState.expected is stated to move (passages 1, 11). Host owedCents ("the user's planned amount, else the bill amount", host.ts:12-13) and remainingCents (host.ts:14) on the successor relative to the replaced occurrence: UNSTATED.
- Successor fingerprint (host.ts:8-9) and relation to the replaced one: UNSTATED (Card.hostFingerprints keyed by occurrence, records.ts:155).
- replaces itself: STATED (optional in type, required of host, absent in BillTap today). Multiplicity (several successors for one key, or the reverse): UNSTATED.
- Whether the replaced key reappears in later reads: stated for no-lineage ("a displaced key can return", DD-09 (6)); UNSTATED for lineage.
- Which items stay with the replaced occurrence host-side: UNSTATED; module side is passage 11.

## How the engine receives a host read per occurrence
Port: listOccurrences(q:{billIds, from, through}): Promise<HostBill[]> (ports/host.ts:85); one HostBill per bill with occurrences: HostOccurrence[] (host.ts:34-56; payments 22-27; replaces 30-31). No per-occurrence call. Engine: EngineState.host: readonly HostBill[] (engine/types.ts:55; DecideInput extends EngineState, types.ts:92); lookups by key across bills via findOccurrence (combine.ts:272-277) and cycleStateOrNew (state.ts:33-46); a decision stores the candidate bills' host read in DecisionContext.state.host (decide.ts:994-995). displace takes watchRead: readonly HostBill[] plus window (displace.ts:9-19) and finds the successor from o.replaces (59). Once the replaced key is absent from the read, only stored CycleState, Allocation and PendingManualPayment name it.

## Fixtures
- fixturesA.ts: no successor modeling. occ() (39-57) builds keys <billId>@<dueDate>; OccOpts (30-36) has no replaces; the file does not contain "replaces". input() sets pending: [] (282).
- fixturesB.ts: occurrence(key,o) (34-42) spreads Partial<Omit<HostOccurrence,'key'>> after defaults (payments: [], fingerprint fp:<key>, state 'open', reconciled false), so replaces can be passed; world() (110-129) takes pending; pendingPayment() (99-108) defaults occurrence to O1.
- Successor reads: displace.test.ts:26-32 (read(): O1 and O3 of bill-A, owedCents/remainingCents 10000, payments []); S-63 passes {replaces:[CS2]} at :163; case B adds O4 replaces [CS4] at :220; reviewCycle13.test.ts:79-84. In all of them the replaced key is ABSENT from the read, the successor's payments is [], and pending is [] (displace.test.ts:56): no test models a successor read listing any entry of the replaced occurrence.
- No fake host in src (grep createFakeHost|FakeHost|editBill|listOccurrences: only host.ts:85). The fake with editBill "with or without replaces" is specified (HANDOFF:800-817; spec 07:484) but src/testing holds only storeSuite.ts; context/CONTRACTS.md:22 names [fake-host] as a describe prefix.
- In scratch run 1 I chose to list pay-5 on the successor; that is my input, not a fixture or text.

## Reach
context/: enumerated (all of CONTRACTS, SCOPE, HOST-REFERENCE, specs 00-07 searched). Design copies: searched H-03, replaces, lineage, re-key, anchor, successor, new key, displace, PendingManualPayment, target_changed, then read hits. "Unstated" = those searches/reads found nothing; the design copies cite research files (M-5, M-16, 03_RESEARCH.md) and BillTap sources outside the roots that were not read. Fixtures: enumerated for fixturesA/B and every test passing replaces (3 test call sites plus host.ts:31 and displace.ts:59).

## Contradictions / disconfirming
- No conflict between texts; the gap: DD-09 specifies module-side movement for lineage and host-side behavior only for the no-lineage target_changed case.
- HANDOFF:1170 "the new occurrence reads due" describes the no-lineage, email-only-close case, not what a successor lists in general.
- DD-30 (4) (DECISIONS:105): when a linked user entry disappears from BillTap the email payment's merge ends and it counts again. heldByBilltap holds a linked accepted email payment unconditionally, whether or not the linked entry is in the host read (combine.ts:209-214), and no engine Change ends a merge; that write belongs to reevaluate (DD-26/27, S6, not built).

## Coverage line
Read: ports/host.ts, engine/types.ts, combine.ts, displace.ts, fixturesA/B, displace.test.ts, reviewCycle13.test.ts (55-95), DECISIONS lines 41, 60, 84, 96, 97, 101, 105, 116, 127, 136, HANDOFF 190-215, 282-300, 457-482, 521-531, 553-575, 596-620, 759, 800-817, 843, 1003-1009, 1118-1122, 1168-1172, NOTES §7, A6, A12, A27 hits, HOST-REFERENCE.md, specs 03:258-272, 06:10-30, 07:283-347,480-490. Not read: BillTap repository (outside roots), decisions/ at workspace root, other NOTES sections.

## Surprises
1. replaces is the only host-side lineage content in the port; nothing describes the successor's payments relative to the replaced one.
2. All lineage tests give the successor payments: [].

# Cross-mission discoveries
1. DD-34 pairing exclusion (M12) depends on what the successor's host read lists (M13): notLinkableTo is read from PendingManualPayment rows keyed by the key being read (combine.ts:377-380), and no text says whether the entry (result.paymentId) appears on the successor. If listed, scratch run 1 shows the engine pairing it with the moved email payment.
2. "Suspension ends by lineage" (DECISIONS:84 (6); HANDOFF ~470-472) has no code path.
3. Decision.inputs embeds pre-move records and keys; replay reads them (replay.ts:77), so the source key persists in stored decisions after a move.
4. Store guard: re-keying an allocation to a key with no CycleState throws at commit (kernel.ts:492-499, "choice 9"); the engine's updateCycle(to) creates a CycleState for `to` in the same change list (state.ts:33-46,187). They agree only if S6 writes both in one commit (S6 not built).

# Partial / trail cold
None trail cold. Unresolved, with what would settle each: M13 successor contents on the BillTap side (read BillTap re-keying code and obligations reader at e7a512b0aaf8094ba3b731859a12f80146a06fd5, outside my roots, or an owner ruling on H-03 content); M12 S6 readers (cycleViews, card stamps, finalizer, reevaluate) have no code at this revision; whether a withdrawn attempt's allocation is reversed (writer not in src).

# Files
Written: /home/claude/billtap---emailpayments/items/FEAT-001-S3/fix-C18/dispatch/66-plan2-v1-g5/out/FOLLOWUP.md (F1 host re-keyed-occurrence contents at pinned BillTap commit; F2 every site deciding whether an email payment is held by a BillTap payment; F3 trace of a pending manual payment on a key the host no longer lists; F4 workspace decisions/ rulings on lineage) and out/RESULT.md (verdict: complete; states REPORT.md is not on disk). NOT written: out/REPORT.md (refused by the environment; content above). Scratch (disposable, outside roots): /tmp/m12work/src/engine/__tests__/scratch.test.ts.

Memory: nothing new worth saving from this task.
