NOTE ON DELIVERY: the dispatch asked for out/REPORT.md, out/FOLLOWUP.md and out/RESULT.md. My Write attempt for REPORT.md was refused with "Subagents should return findings as text, not write report files", and my standing rules say the same. So NO FILES WERE WRITTEN. The full REPORT, FOLLOWUP and RESULT content follows in this message. The coordinator can save it to /home/claude/billtap---emailpayments/items/FEAT-001-S3/fix-C18/dispatch/39-plan2-c3-g2/out/ if it wants the files.

======================== RESULT.md ========================
verdict: complete
Summary: M07 to M12 answered from source with probes in a disposable copy. Three bounded open points are unresolved and listed in FOLLOWUP.
Further-work request: see FOLLOWUP.md items F1, F2, F3 and F4.

======================== FOLLOWUP.md ========================
F1. Can the left-over loop at src/engine/decide.ts:127-133 run? Find an input where re-resolving an event after earlier units' changes gives a unit set the starting-state resolution did not. Report the inputs, or enumerate why none exists. No test reaches it (coverage).
F2. Can replay's fallback (src/engine/replay.ts:46-57) build a unit that differs from the one decide used? No test reaches it. Trace which stored contexts send replay down this path and what outcome and facts it recomputes for them.
F3. How does the S6 seam order arrays before building DecideInput? Store list() returns key order (port.ts:35-36), and keys are hash-prefixed per the handoff. S6 is not in src, so this needs the S6 code or an S6 test. Question: are allocations, overlays, reportedFailures and attempts re-sorted before decide?
F4. How does the documented decision identity (subject {eventKey, observationId}, design/08_HANDOFF.md:301-304) treat two same-kind claims in one single-owner interpretation (same eventKey, observed in probe P2)? The kernel throws on a repeated decision id in one commit (src/store/kernel.ts:201). Trace what S6 would do.

======================== REPORT.md ========================

# Research report: group 2, reading order and the decision loop (M07 to M12)

Revision read: checkout /home/claude/billtap---emailpayments-src at f91b06bc17197723cd85dcfa5470a7666c38262e. Paths are relative to that checkout unless prefixed `design/` (design copies, documentation) or `spec/` (context/specs/BillTap-Email-Payment-Detection/). `tests/` means src/engine/__tests__/.

## Method and labels
- Read: all of src/engine/*.ts, records/{records,schema}.ts, ports/host.ts, app/types.ts, the ordering parts of store/* and core/*, the engine tests and fixtures, spec 03/04/05/06/07 (cited passages), the design copies (cited passages), and context/CONTRACTS.md.
- Ran, in a disposable copy at /tmp/rq/work: the engine suite (26 suites, 417 tests, all pass) with Istanbul coverage, and seven probe test files (probe1 to probe7) that call decide, replay, displace, applyChanges, combineFacts and helpers with the repo's own fixture builders. Nothing in the checkout was touched. The probe files live only in /tmp and may not persist, so each probe's input is described where it is used.
- Reach words: observed, enumerated, derived, excluded, unresolved. Specified (spec or design says it), built (code does it), and available (a consumer can reach it) are kept apart.
- The S6 application layer and the sqlite backend are NOT in src. src/app/types.ts is declarations only. No non-test file calls decide, replay, displace, decodeDecisionInputs or applyChanges outside src/engine. Every claim about the seam is documentation only.

---
# M07: producer execution model (type H)

`decide`, `replay` and `displace` are synchronous, pure functions (types.ts:1-2, replay.ts:1-3, displace.ts:1-2). Each runs to completion or throws. There is no stopping point inside a call (derived).

## M07.1 decide (src/engine/decide.ts:100-135)
1. envOf (53-64) and stateOf (66-72) copy by reference and validate nothing. `bankingCalendar` throws RangeError on a malformed date or a date both added and removed (core/bankingCalendar.ts:86-107).
2. Provisional units (104-107): for each input.events element in array order, `unitsOf(event, resolveEvent(...))` against the STARTING state. All units are concatenated and sorted by compareUnits (stable sort).
3. Owner resolution per event (owner.ts:131-141): candidatesOf sorts by (billId, bindingId, revision) (owner.ts:103). One candidate with an answer gives `single`, several give `several`, none gives `none`.
4. unitsOf (75-89):
   - single owner (76-84): claims copied and sorted by KIND_RANK (stable). Each becomes a unit with eventKey `${eventIndex}:${kind}`. If the resolution has several open cycles (res.cycles defined, line 78), the list is cut to the first unit (`.slice(0,1)`, line 82) and eventKey is `${eventIndex}:owner`. The event's other claims get NO unit and NO decision (observed, probe C).
   - several or none (85-88): one unit with claim null, eventKey `${eventIndex}:owner`, kind = first of SEVERAL_PRECEDENCE (owner.ts:73-75) that any interpretation carries. An event with no claims gives no unit (line 87, never executed by the suite).
5. compareUnits (91-97) = KIND_RANK difference, then eventIndex. The third tuple slot is constant and not compared. Equal keys keep array order.
6. Loop (111-125), for each provisional unit p in order:
   - The event is re-resolved against the CURRENT state the first time one of its units comes up (113-117), cached in a Map keyed by eventIndex, never re-resolved.
   - `now` = that event's re-resolved, not-yet-decided units (decided is keyed by eventKey) with kind equal to p.kind, or all undecided units if none has p's kind (118). It is sorted by compareUnits (119).
   - Each unit in `now` is added to `decided` (120), decided with decideUnit(unit, state, env, proposals.length) (121), pushed (122), then `state = applyChanges(state, proposal.changes, proposals.length - 1)` (123).
   - `now` is computed once before its loop, so two same-kind units of one event are both decided in that pass (observed, probe P2).
7. Left-overs (127-133): units that gained existence on re-resolution and were never decided are decided last. Statements 129-132 are uncovered by any test. Reachability is unresolved (F1).
8. One proposal per unit, not per claim. The handoff says "one per claim" (design/08_HANDOFF.md:400-402, documentation).

## M07.2 decideUnit (decide.ts:506-532) and the stored context
- refineUnit (490-503): for a single-owner unit with a claim, a statement whose cycle dueDate is before the claim date loses its owner. past_due and the claim identical to primaryClaim keep the event resolution. Any other claim is re-resolved with resolveCandidateFor(cand, claim, state) against the current state (499).
- Path: factsOf (177), then firstMatch (rules.ts:216), then buildProposal (573), then contextOf (528, built at 964-1004).
- WHEN THE CONTEXT IS TAKEN: inside decideUnit, with the state AFTER earlier units' changes and BEFORE this unit's own changes (applyChanges at 123 runs after decideUnit returns).
- Context fields (types.ts:253-280, built decide.ts:971-1003):
  - eventIndex; kind 'claim'.
  - interpretations: the event's interpretations as given (all claims, original order).
  - claimKind (null for a claim-less unit).
  - unitOwner: single with binding id and revision, or several/none, taken from the unit before refineUnit.
  - observation {id, location, setAside boolean, sentAt?}. The verdict is NOT stored, and setAsideReason is reduced to a boolean.
  - otherEvents: the email's other events filtered to candidate-bill interpretations.
  - copyOf, freshness, calendar (closure lists), homeZone, now.
  - state: arrays filtered to the candidate bills' records, in state order (inBills, line 970); reportedFailures only if the input had it.
  - NOT stored: other bills' records, the unit's own changes, the proposal index.
- Provisional ids: a record created in proposal n with local l is `@n:l` (state.ts:9-12). Later contexts contain those strings (observed, probe B: `@0:0`, `@0:1`). References are `{proposal:n, local:l}` (state.ts:14-18).

## M07.3 applyChanges (src/engine/state.ts:49-225)
It returns a new state, and the input is not modified. It rebuilds only attempts, allocations, overlays, cycles, bindings (224). host, pending and reportedFailures are NEVER changed. Changes apply in list order.

| Change | Position | state.ts |
|---|---|---|
| create_attempt | attempts.push (end), id `@proposal:local`, revision 1 | 84-95 |
| reschedule_attempt, attach_evidence, set_attempt_status | in place by id (maps every element with that id); observation id appended to evidenceIds if absent | 56-63, 96-121 |
| allocate | allocations.push (end) | 122-127 |
| reverse_allocation, suspend_allocation, reallocate | in place by id | 64-71, 128-136 |
| set_settled_amount, apply_statement, set_balance_assertion, set_closure, clear_closure, end_hold (only if a hold exists), set_displaced, move_cycle_state | updateCycle: replace in place if a CycleState exists, else push a record built from the host read (cycleStateOrNew throws if the key is not in host) | 33-46, 72-80, 137-199 |
| apply_statement with expected | also deletes settledAmount | 145-148 |
| put_overlay | overlays of the same paymentId and same failed-ness are removed, the new one is appended at the END; amountCents and effectiveDate are inherited from the existing overlays of that payment, the last-positioned one winning per field | 200-218 |
| update_binding | in place | 219-221 |
| set_hold | no state change | 170-172 |

Observed (probe 2): overlays [o1(p1), o2(p2)] after put_overlay for p1 with status confirmed give [o2, @3:0]. With status failed they give [o1, o2, @3:0(failed)].

## M07.4 Visibility of earlier units' effects
Visible through state: everything applyChanges rebuilds. Not visible: host, pending, reportedFailures, earlier proposals' effects and cards. Separately, owner and fact code reads the other claims of the same interpretation and email directly (cand.claims, cand.emailClaims, owner.ts:96-101; decide.ts:269-271; owner.ts:691-692), independent of decision order.

## M07.5 replay (src/engine/replay.ts:24-61)
- Input: (verdict, inputs). Env is built from the context (26-39): observation takes the verdict from the argument; setAsideReason is 'replayed' when the stored boolean is true. events = [current event, ...ctx.otherEvents]; calendar is rebuilt from the closure lists.
- It applies no changes. ctx.state already is the state the unit saw.
- It re-resolves: `unitsOf(event, resolveEvent({event, state: ctx.state, ...}))` (42).
- It picks the unit: `units.find(u => u.claim === null)` when claimKind is null, otherwise `units.find(u => u.kind === ctx.claimKind && u.claim !== null)` (43), the FIRST unit of the kind.
- Fallback (46-57): when unitOwner.kind is 'single', claimKind is non-null and the re-resolved unit is missing or not single, it rebuilds a unit from the candidate named by unitOwner and the FIRST claim of that kind, with placeholder owner resolution. Statements 48-52 are never executed by any test.
- It throws at line 58 when no unit is found (never executed).
- It runs decideUnit(unit, ctx.state, env, 0) and returns the recomputed {outcome, ruleId, facts}.
- It compares nothing. Stored inputs.facts is only domain-checked by decodeDecisionInputs (replay.ts:70, facts.ts:179-197) and is never compared. Changes, cards, owner and effects are never compared and no Decision row is read.
- The only comparison is the test harness expectReplays (tests/fixturesA.ts:302-314). It replays each proposal directly and after a JSON round trip through decodeDecisionInputs, comparing OUTCOME AND RULEID ONLY. It runs in an afterEach (315-318) for test files that import fixturesA, and only for inputs passed through run(). decideCombined.test.ts (54,151) and matching.test.ts (89,141) call decide directly and are not replayed. combined, displace and outcomeTable tests do not import fixturesA.
- replay cannot replay a displace proposal: DecisionContext.kind is only 'claim' (types.ts:262) and displace proposals carry no inputs (displace.ts:29-30).

## M07.6 displace (src/engine/displace.ts:49-106)
- Arguments: {cycles, allocations, attempts, watchRead, window, today, now}. Cycles are sorted by occurrence key (52). No state is carried between cycles.
- A cycle is skipped unless its bill is in the watch read (not deleted or canceled), the due date is on or after today and inside the window, the key is absent from the bill's occurrences, it is not already displaced, and it holds email state (54-58).
- Successor: `bill.occurrences.find(o => (o.replaces ?? []).includes(cs.occurrence))`, the first in HOST order (59). A move is reallocate for each live allocation sorted by id, then move_cycle_state (62-70).
- Otherwise one proposal per attempt with live allocations (a Map filled in allocation-id order, 75). Each has suspend_allocation changes and a displaced_payment card. Only the FIRST carries end_hold and set_displaced (80-83).
- A cycle with email state but no live payment is a move to itself (97-103).
- It returns {proposals, moves}. It never calls applyChanges. Tests number moves after proposals (tests/displace.test.ts:61-62).

## M07.7 Atomicity and capacity
- A throw anywhere (state.ts:45, rules.ts:218, bankingCalendar RangeError, replay.ts:58) aborts the call with no partial proposals (derived, not reproduced).
- No cap on events, claims, units, candidates or proposals exists in the engine (enumerated). The 12-rerun limit is documented as the seam's (spec/07:358).

## Tests pinning order, positions or context (observed by reading)
- Unit order: tests/decideCorrections.test.ts:372-414 (S-35: event 1's return decided before event 0's receipt; `[ret, rec] = ps`; expectRefToNewAttempt(rec, 1, ...) pins proposal index 1). decideStatements.test.ts:199,213,252 (`[st, pd]`). reviewCycle1.test.ts:172-200 (ps[1] refs contain `{proposal:0, local:0}`, none start with '@'). reviewCycle2:131 and reviewCycle3:64 (ps[0]). reviewCycle4:55-92 (return and scheduled in either claim order).
- Record positions: fixturesA.ts:400-407 (create_attempt before its referrer). displace.test.ts:127. No test asserts where an overlay, allocation or cycle lands in its array.
- Stored context contents: none. grep `inputs\.context` over src finds nothing in tests. Only p.inputs.facts is read (matching.test.ts, decideCombined.test.ts:86, decideOwners.test.ts:180).

## Probes for this mission
- Probe A: S-35 setup (received as event 0, returned as event 1), events array in both orders. Both give [1:returned reopen R6.failed.reopen, 0:received auto R9.auto]. Order is by (rank, eventIndex), not array position.
- Probe B: one interpretation [scheduled, received] with the same confirmation number. Result [0:received auto R9.auto, 0:scheduled ignore R8.same_payment]. The second context holds attempts ['@0:0'], allocations ['@0:1']. attach_evidence refers to {proposal:0, local:0}.
- Probe C: two open cycles, interpretation [scheduled, received]. One proposal, eventKey 0:owner, claimKind received, owner candidates, card two_cycles. The scheduled claim gets no decision.

Reach: execution path, change landing table and context shape are enumerated. Unit order, duplicate keys and replay are observed on the probes. The left-over loop and the replay fallback are unresolved (never executed).
Coverage: engine decide, owner, state, replay, displace, rules, types, relate, combine fully read; grep of tests for inputs.context, applyChanges, cards[, ps[; coverage run over 417 tests.
Surprises: decideUnit's 4th parameter is dead (`void index`, line 530). A unit's own changes are not in its stored context. replay compares nothing. A claim of an interpretation with several open cycles is silently dropped.

---
# M08: every order-dependent site (type J)

Searches (over src excluding __tests__, plus full reads of engine/*.ts): `\[0\]` (33 hits), `.at(-1)` (0), `.find(` (55), `.findIndex(` (4), `.findLast` (0), `.sort(` (28), `.pop(` (3), `.shift(` (0), `break` (37), `reduce` (10), `new Map` (17), `Object.fromEntries` (1), `Object.entries` (4), `length - 1` (3), indexOf/lastIndexOf (0), loops with returns inside, `new Set` (35), `.some(` (19, order-free).

Key: Ties? = can two elements compare equal or share a key. Differs? = O (observed on a probe), D (derived), N (no: order-free or a total order on unique keys).

## M08.1 Sort and lookup helpers the decision code builds on
| Site | Rule | Ties? | Differs? |
|---|---|---|---|
| relate.ts:49-51 occurrencesInOrder | occurrences sorted by (dueDate, key) | duplicate keys only | N |
| relate.ts:58-59 entriesInOrder | payments sorted by (paidOn, paymentId) | duplicate ids only | N |
| owner.ts:382-383 billAttempts | sorted by (effectiveDate, id) | duplicate ids only | N |
| owner.ts:103 | candidates sorted by (billId, bindingId, revision) | yes, two interpretations naming the same binding revision | stable. O (probe c): outcome identical in both orders, but candidates/owner.options list the pair twice |
| combine.ts:329 | emailPayments sorted by (paidOn, ref) | duplicate refs | N |
| combine.ts:216-221 | pairable email payments and BillTap candidates sorted before greedy first-fit | N | N |
| displace.ts:52, 61 | cycles by occurrence key; live allocations by id | N | N |
| decide.ts:654, owner.ts:501, 732 | payment ids `.sort()` | N | N |

## M08.2 Order-dependent sites
| # | Site | Rule | Ties? | Differs? |
|---|---|---|---|---|
| 1 | decide.ts:79-83 unitsOf single | claims sorted by KIND_RANK, stable | yes: failed and returned share rank 2; two claims of one kind | O (P1): [failed 10-05, returned 10-06] vs reverse for one accepted payment. The first listed decides (reopen, endedOn is its date) and the other is ignore R6.already_ended. Final endedOn differs |
| 2 | decide.ts:82 | slice(0,1) when res.cycles defined | yes | O (probe C): other claims have no decision |
| 3 | decide.ts:91-97 compareUnits | (KIND_RANK, eventIndex), ties keep array order | yes | O (P1, P2) for equal-rank claims; N across events (probe A) |
| 4 | decide.ts:105-107 | input.events order feeds a stable sort | only for ties | D |
| 5 | decide.ts:109, 113-117 | resolved Map keyed by eventIndex | two events with the same eventIndex share a resolution | D |
| 6 | decide.ts:118-119 | now = undecided same-kind units, sorted | as 3 | O (P2) |
| 7 | decide.ts:127-133 | left-overs, Map insertion order, sorted | as 3 | D (never executed) |
| 8 | decide.ts:85-88 | SEVERAL_PRECEDENCE.find | N | N |
| 9 | decide.ts:155-159, 248, 495, 914; owner.ts:93, 247-248, 400, 410, 526; combine.ts:274-276 | occurrences.find(key), host.find(billId), findOccurrence | duplicate keys in the host read | D |
| 10 | decide.ts:307, 427, 436, 717; owner.ts attempts by id; combine.ts:283 | attempts.find(id) | unique ids | N |
| 11 | decide.ts:324-326, 840-842 | loop over state.allocations emitting reverse_allocation | N | D: change ORDER follows allocation array, the set is the same |
| 12 | decide.ts:281-285 statementAmount | amountOf = first element of claim.amounts whose meaning is IN the set (membership, not preference) | yes | O (probe 2, see M10) |
| 13 | decide.ts:541, 659, 713, 829, 246, 265; owner.ts:282-283, 296-297, 388, 470, 557, 631, 705 | amountOf and anyAmount: first usable amount | yes | O: [paid 5000, paid 10000] gives 5000, reversed gives 10000 |
| 14 | decide.ts:446, 936 | amountOf(['past_due']), ?? 0 | yes | D |
| 15 | decide.ts:907 | any zero past_due anywhere in amounts, while 446/936 read the first past_due | yes | D: [past_due 5000, past_due 0] is "eligible" for old-cycle settlement while the balance assertion carries 5000 |
| 16 | decide.ts:524, 672-676 | candidates flatMap in sort order; billIds via Set; first claim of the unit's kind | yes | D: card amountCents and paidOn come from the first such claim |
| 17 | decide.ts:915-929 | loop over occurrencesInOrder | N | N |
| 18 | replay.ts:43 | units.find(kind and claim non-null): first unit of the kind | yes: two same-kind claims | O (P2) |
| 19 | replay.ts:48-49 | cands.find, cand.claims.find(kind) | yes | D (never executed) |
| 20 | owner.ts:113 primaryClaim | claims sorted by KIND_RANK, [0] | yes | O (P3): the equal-rank claim listed first is the primary and keeps the event-level resolution (decide.ts:498) |
| 21 | owner.ts:161-162 | cand.claims.find(past_due) | duplicates | D |
| 22 | owner.ts:185-186 resolveStatement | first sorted occurrence due on or after the date, else .pop() | ties broken by key | N |
| 23 | owner.ts:194; relate.ts:80, 110 | findIndex in sorted list | N | N |
| 24 | owner.ts:217-219, 253-257, 549 | loops where each qualifying element overwrites: latest in sorted order wins | N | N |
| 25 | owner.ts:261-270, 538-551 | opened[0]/open[0]: oldest open cycle in sorted order | N | N |
| 26 | owner.ts:424-427, 437-438, 446-456, 459, 564-565, 580-584, 706-710 | find/[0] over sorted billAttempts; several matches name same[0]'s cycle and list all ids | yes | N for supply order. O (probe d): a credit matching two accepted equal-amount attempts names att-1 in both supply orders and asks once |
| 27 | owner.ts:353-358 heldPayment | first live entry not matching, by (paidOn, paymentId) | yes | N |
| 28 | owner.ts:468-473 reported | reportedFailuresOf(...).find. List order = cand.claims, cand.emailClaims, then state.reportedFailures IN SUPPLY ORDER | yes | O (probe b): receipt 10-05 $100 with reportedFailures [A dated 10-06, B dated 09-30] gives failed_on_or_before (ignore R9.kept_as_evidence); [B, A] gives failed_after (ask R9.ask, card receipt_after_return) |
| 29 | owner.ts:488-503 | tied loop over sorted cycles and entries; first = tied[0]; several paymentIds sorted | N | N |
| 30 | owner.ts:591-601 | notice: first cycle, first entry (sorted) with equal amount within 5 days | yes | N (sorted); D: one entry chosen when several fit |
| 31 | owner.ts:623-628 | pool sorted; linked filters | yes | N |
| 32 | owner.ts:658-666 | loops over sorted cycles and entries; pairedTo Set | N | N |
| 33 | owner.ts:668-682 | one match uses linked[0]/entries[0]; several: occurrences via Set, first = occurrences[0] | yes | N (sorted inputs) |
| 34 | owner.ts:337-338 entryEnded | emailPayments.find(linkedTo === id and status !== accepted): first ended pair by (paidOn, ref) | two ended payments linked to one entry | D |
| 35 | owner.ts:719-735 | refunded entries loop (sorted) | N | N |
| 36 | relate.ts:25 acceptedSignerOf | verifiedSigners.find(accepted): first accepted signer | yes | O (probe a): recorded acceptedSigner is the first listed (acmepower.example vs mail.acmepower.example); outcome unchanged |
| 37 | relate.ts:96-97 occurrenceOfAttempt | first live allocation in array order, else the LAST element of the attempt's allocations (array position) | two live, or several reversed | O (probe 2): two reversed allocations a1 (Oct, reversed 10-08), a2 (Nov, reversed 10-09): [a1,a2] gives Nov, [a2,a1] gives Oct. cycleFacts ranks by reversal time (item 46), so the two disagree on "latest" |
| 38 | relate.ts:85 | reduce max paidOn | N | N |
| 40 | combine.ts:51-56 correctionFor | later overlay's amount/date overwrites | several overlays with an amount | O (probe 2): [100, 200] gives 200, reversed gives 100 |
| 41 | combine.ts:63-69 overlayFor | first failed overlay by position, else the last overlay | two failed overlays | O (probe 2): returns the first failed one by position |
| 42 | combine.ts:98-101 pairEnded | Map.set: later ended email payment overwrites | two ended email payments linked to one entry | O (probe 6): combineFacts with [A endedOn 10-05, B endedOn 10-20] gives remaining 15000; reversed gives 10000. In the engine path cycleFacts sorts first (329), so it is deterministic. A view passed to combineFacts or combineCycle unsorted is not |
| 43 | combine.ts:102-122, 130-134 | host.payments.map: countedPayments and flaggedPayments follow HOST payment order | N | O (probe 6): [p-2,p-1] vs [p-1,p-2]. Consumers sum, filter or take max |
| 44 | combine.ts:206-207 notLinkable | Map.set later overwrites per paymentId | duplicate manual rows | D |
| 45 | combine.ts:209-214, 222-229 | linked pairs first; unlinked sorted greedy first-fit | N | N |
| 46 | combine.ts:293-298 lastHeld | per attempt: highest (reversal rank, then id), live above all | unique ids | N |
| 47 | combine.ts:299-328, 364-376 | loop over state.allocations builds withdrawnPayments, needsPlacing, scheduledOn (max), scheduledCents (sum) | N | D: withdrawnPayments and needsPlacing follow allocation array order, not sorted |
| 48 | combine.ts:331-341, 347, 377-380 | overlays, toCheck, manualPayments in state order | N | D (feeds 40, 41) |
| 49 | combine.ts:241-263 billtapSide | .some and early-return loops | N | N |
| 50 | state.ts:33-46, 34, 76, 185 | cycles.find, findIndex, host loop | duplicate keys | D |
| 51 | state.ts:210-214 | put_overlay inheritance, later overwrites (see 40) | | D |
| 52 | state.ts:56-63, 219-221 | map by id updates every element with that id | duplicate ids | D |
| 53 | displace.ts:54, 59 | watchRead.find(billId); occurrences.find(replaces includes key): first in HOST order | two occurrences replacing one | D |
| 54 | displace.ts:73 | occurrences.filter(open) in host order gives options and card occurrences | N | O (probe h): host occurrences flipped gives ["2027-01-20","2026-12-20"]; allocation supply order does not matter |
| 55 | displace.ts:75-83 | Map in allocation-id order; first attempt's proposal carries end_hold and set_displaced | N for supply order | O (probe h): the attempt with allocation al-1 is first and carries them; ids compare as strings |
| 56 | rules.ts:216-219 firstMatch | first rule of the ordered table that holds | N | N |
| 57 | rules.ts:226 RULE_BY_ID | Map of unique ids | N | N |
| 58 | facts.ts:190-196 | Object.keys count and membership | N | N |

## M08.3 Outside the engine (no claim-order dependence found)
- records/schema.ts:113, 189: object keys sorted for dict and json; arrays keep order (180-186). A stored Decision.inputs keeps array order.
- core/digest.ts:215 stableStringify: keys sorted, arrays in order (context/CONTRACTS.md:65-67).
- store/memory.ts:21, store/kernel.ts:264: list results sorted by key (UTF-16); port.ts:35-36 documents "in key order". Arrays the seam builds from list arrive in key order. The documented ids are `${decisionId}:${localIndex}` with a SHA-256 hex decisionId (design/08_HANDOFF.md:304-305), so key order is hash order. Whether S6 re-sorts is not in the repositories (F3).
- kernel.ts:201 throws on a repeated decision id in one commit. 213-220 first mismatching bill guard breaks. 227, 232 reduce max. 485-515 sorted raise lists. zoneCalendar.ts:119-123 earliest candidate. bankingCalendar.ts:92 sort and dedupe. None depends on claim order.

## Tests exercising supply order
- decideOwners.test.ts:172-214 (S-37, two orders, compares outcome, owner, candidates, changes, effects, cards, facts) and :215-247 (S-38).
- reviewCycle17.test.ts:93-104, 122-160 (host entry order [p1,p2] vs [p2,p1]).
- reviewCycle13.test.ts:56-68 and reviewCycle14.test.ts:42-53 (statement arrival order).
- reviewCycle5.test.ts:60-64 (overlay order in combineFacts, [failed, confirmed] and reverse).
- NOT covered by any test: claim order inside an interpretation for equal ranks, claim.amounts order, verifiedSigners order, reportedFailures order, allocation or overlay array order, occurrenceOfAttempt's fallback, host occurrence order for displace.

Reach: enumerated for src/engine (every function read, every search hit either in the table or order-free); observed where marked O; derived where marked D. src/store, src/records, src/core: searched and read at hit sites. src/testing/storeSuite.ts is the test kit and was not enumerated.
Surprises: the meanings argument of amountOf is a membership set, so ['statement_balance','due'] expresses no preference. occurrenceOfAttempt and cycleFacts.lastHeld disagree on which allocation is latest. put_overlay moves a replaced overlay to the end.

---
# M09: orders between claim kinds (type J)

## Definitions and uses
| Site | Values | Applied at |
|---|---|---|
| owner.ts:68-70 KIND_RANK | statement 0, past_due 1, failed 2, returned 2, cancelled 3, received 4, scheduled 5, credit 6 | decide.ts:81 (claims in a single-owner unit list), 91-97 (unitRank, compareUnits, also claim-less units via KIND_RANK[unit.kind]), owner.ts:113 (primaryClaim) |
| owner.ts:73-75 SEVERAL_PRECEDENCE | failed, returned, cancelled, past_due, received, scheduled, statement, credit | decide.ts:86 (picks the several/none unit's kind, whose position is then KIND_RANK[kind]) |
| rules.ts:51-209 RULES | table order by role: R1-R4 gates, R5-R6 corrections, R7 statement, R8 scheduled, R9 received, RA settlement end | rules.ts:216. Orders rules, not claims |
| facts.ts:169-173 CORRECTION_ROLES | {failed, returned, cancelled, past_due} | grouping only |
| decide.ts:494-502 refineUnit | statement and past_due keep or lose the event resolution; other non-primary claims re-resolved | per claim |
| owner.ts:157-164 | the event is judged by its primaryClaim; a statement with no owner falls back to the past due | per event |
| decide.ts:118 | only same-kind units decided at each provisional entry | per unit |
| replay.ts:43 | selects the unit by claimKind | per replay |

## Do the sites agree?
- The spec text, KIND_RANK and decide.ts agree on "statement, past-due, failed or returned, cancellation, received, scheduled, credit" (observed by reading).
- SEVERAL_PRECEDENCE is a deliberately different order: cancelled before past_due, statement sixth, failed before returned. The notes call it "the most cautious first" (design/S3-DESIGN-NOTES.md:259-263 and 262).
- For a several-owner or no-owner event, the unit's kind comes from SEVERAL_PRECEDENCE but its position among units is KIND_RANK[kind] (decide.ts:86, 91). Derived, not probed: an event carrying past_due and cancelled becomes a cancelled unit at rank 3, whereas for a single owner its past_due claim would sit at rank 1.
- failed and returned share rank 2 in KIND_RANK. The spec lists them as one tier (spec/03:39). Observed: they are decided in claim-array order (below).

## Spec text, quoted with location
- spec/03-Decisions-and-scheduling.md:39: "When one email carries several claims, they are decided in this order, each against the state the earlier ones leave: statement, past-due, failed or returned, cancellation, received, scheduled, credit. A correction lands before a new payment, and a statement opens its window and sets the expected amount before its scheduled claim is read."
- spec/03:21: "Arrival order never decides what happened to the money."
- Same order elsewhere: spec/06:38, spec/07:350, design/08_HANDOFF.md:400-402, design/S3-DESIGN-NOTES.md:35.
- The spec gives no rule for how claims of the SAME rank within one interpretation are ordered or which sees the other's effects. I grepped spec/03 for "order", "rank", "first"; the only order statement is the one above.

## Two claims of equal rank in one interpretation, today (observed)
Setup: open cycle due 10-07, accepted attempts att-1 $100.00 and att-2 $50.00 allocated to it, verified verdict.
- P1: [failed $100 dated 10-05, returned $100 dated 10-06] naming att-1, then the reverse. Decided in claim-array order. The first is reopen R6.failed.reopen with set_attempt_status endedOn = its date plus reverse_allocation. The second sees att-1 already failed in its stored context and is ignore R6.already_ended with attach_evidence. Final att-1.endedOn is 10-05 in one order, 10-06 in the other. One decision's changes are visible to the next. eventKeys differ (0:failed, 0:returned) and each replays to its own outcome and rule.
- P2: [failed $100 (10-05), failed $50 (10-06)]: two proposals both with eventKey 0:failed and claimKind 'failed'. First is reopen, second is alert R6.open.alert. replay of the SECOND returns ignore R6.already_ended: it rebuilt the first claim's unit, so outcome, rule and recomputed facts differ from the stored ones. The reverse order gives correct R6.failed.correct then reopen, with the same replay mismatch on the second. The test harness (outcome and ruleId) would flag this.
- P3: [returned $77.77 (matches nothing), failed $100 (matches att-1)]. returned first gives reconcile R6.failed.reconcile (no change), then reopen. Reverse gives reopen, then alert R6.open.alert (no change). The returned claim's outcome differs by order because the first decision changed the cycle.
- Mechanism (derived, consistent with P1 to P3): unitsOf sorts stably by rank (decide.ts:79-83). In the loop a unit's kind selects only same-kind units (118), so a failed and a returned unit are each decided at their own provisional entry in array order, and two same-kind units are decided together in one pass.

## Tests with two claims of one rank in one interpretation
None. Method: a script scanned interp( and eventOf( calls and events: [...] lists in every tests/*.ts for two or more claim('kind' literals, and I checked claims built through variables by hand in decideCombined.test.ts (single claims). Interpretations with two claims: decideStatements.test.ts:179, 246 (past_due, statement); reviewCycle1.test.ts:116 (statement, scheduled), 131 (returned, received), 161 (statement, past_due); reviewCycle10:56; reviewCycle15:57; reviewCycle5:46; reviewCycle6:33 (statement, past_due) and 148 (statement, received); reviewCycle4:63 (returned, scheduled) and 85 (scheduled, returned); reviewCycle5:86 (returned, cancelled; ranks 2 and 3, asserts only that run does not throw). Multi-event emails: decideCorrections.test.ts:384, reviewCycle1:178, 192, reviewCycle4:98. No pair has equal rank.

Reach: kinds defined and used are enumerated (grep KIND_RANK|SEVERAL_PRECEDENCE|primaryClaim|unitsOf|compareUnits over src: engine only, none in tests). Equal-rank behavior is observed on three probes, not a class closure. The several-owner mismatch is derived.
Surprises: two claims of one kind in one single-owner interpretation get identical eventKeys. With several open cycles only one claim of an interpretation is decided at all.

---
# M10: amountOf and anyAmount call sites (type A)

## What a usable amount is
- amountOf(claim, meanings) (relate.ts:141-143) returns the first element of claim.amounts whose meaning is a member of meanings, with currency 'usd' and amountCents defined.
- anyAmount(claim) (156-158) returns the first element with currency 'usd' and amountCents defined, any meaning.
- 0 is usable. 'unsupported' currency or missing amountCents is not. Negative values are not excluded by the engine; the Claim schema's cents is a safe integer (records/schema.ts:50-55).
- The order of the meanings array carries no preference.

## Call sites (23 call lines: decide.ts and owner.ts only, none elsewhere in src)
| Site | Meanings | Claim kinds | Use and consumer chain |
|---|---|---|---|
| decide.ts:245-246 receivedFacts | ['paid'], else anyAmount | received | paid (boolean), source (sourceOf, 164-174), match = matchAmount(state, bill, occ, binding, paid amount) (259; relate.ts:161-183) then rules R9.auto / R9.same_payment / R9.ask (rules.ts:169-202) then askCard or autoChanges |
| 265 scheduledFacts | ['scheduled'], else anyAmount | scheduled | source; money = holdMoney(...) (275), then R8.pending / R8.notice |
| 281, 284, 285 statementAmount | see below | statement (295, 872) | target amount |
| 446 pastDueFacts | ['past_due'], ?? 0 | past_due | contradicts = amount > after, then R6.past_due.* |
| 541 withSigner | by kind: received paid, scheduled scheduled, credit credit, others none; then ?? anyAmount | every single-owner unit | templateDigest and ownerLocator on the stored proposal (records.ts:147-148); consumer outside src |
| 659 amountFields | anyAmount | received, credit (askCard), failed/returned/cancelled cards (610, 619), several-owner cards (677) | card amountCents and paidOn, then CardSpec, then public Card.amountCents (app/types.ts:50) |
| 713 autoChanges | ['paid']?.amountCents ?? anyAmount ?? 0 | received | create_attempt.amountCents, allocate.amountCents, variableSettlement (699-709) |
| 808 askCard | ['paid'] | received | with cycle.minimumDue and bill.cardTarget: card_below_balance vs partial (807-815) |
| 829 scheduledChanges | ['scheduled']?.amountCents ?? anyAmount | scheduled | reschedule_attempt, create_attempt, allocate amounts |
| 873 statementChanges | ['minimum_due'] | statement | apply_statement.minimumDueCents if qualifies (891), then cycle.minimumDue (state.ts:149) |
| 936 pastDueChanges | ['past_due'], ?? 0 | past_due | set_balance_assertion.amountCents (939), then cycle.balanceAssertion, then cycleFacts.balanceAsOf |
| owner.ts:282-283 namesScheduled | correction anyAmount; scheduled ['scheduled'] else anyAmount | correction vs scheduled | same-payment amount-and-date test |
| owner.ts:296-297 namesReceived | correction anyAmount; receipt ['paid'] | same | ties a failure to a receipt in the same email |
| owner.ts:388 resolveReceived | ['paid'] | received | relations 0-5 (424-528) |
| owner.ts:470 | anyAmount of a reported failure | failed/returned/cancelled in reportedFailures | step 3b |
| owner.ts:557 resolveScheduled | ['scheduled'] else anyAmount | scheduled | known-payment and reschedule tests (564-601) |
| owner.ts:631 resolveCorrection | anyAmount | failed/returned/cancelled | match to attempts and entries (643-666) |
| owner.ts:705 resolveCredit | ['credit'] else anyAmount | credit | match to accepted attempts and entries (706-735) |

No test calls amountOf or anyAmount directly (grep). They are exercised only through decide.

## Card target selection (statementAmount, decide.ts:280-286; bill.cardTarget from ports/host.ts:41)
| cardTarget | Choice |
|---|---|
| minimum_due | amountOf(['minimum_due']) else amountOf(['statement_balance','due']) (whichever of the two is FIRST in claim.amounts) |
| statement_balance | amountOf(['statement_balance']) else amountOf(['due']). A minimum due alone never stands for it (comment 282-283) |
| absent | amountOf(['statement_balance']) else ['due'] else ['minimum_due'] |

Chain for a statement:
1. statementFacts (293-303): chosen = statementAmount(...). amount fact is qualifying or qualifying_zero when the chosen source is a locator, or a template whose digest equals the binding's autoBasis.digest (qualifies, 288-291); generic otherwise; none when nothing chosen and no non-past-due amount exists. A generic statement_balance listed first blocks a locator due (observed below).
2. statementChanges (867-931): sets needs qualifying*, agrees, not uncertain, and a fresh stamp on a template binding. If sets and the statement is not older than what the balance rests on, apply_statement.expected = {chosen.amountCents, basis}. basis is 'minimum_due' only when cardTarget is minimum_due and chosen.meaning is minimum_due, else 'statement' (889). minimumDueCents is set separately from amountOf(['minimum_due']) when it qualifies (891), whatever the target.
3. applyChanges (state.ts:142-151): cycle.expected, cycle.minimumDue; deletes settledAmount.
4. cycleFacts (combine.ts:350-357) gives facts.expected. combineFacts (160-163): remaining = max(0, expected minus counted payments) when no balance assertion; owedCents = expected.amountCents.
5. A later receipt: matchAmount (relate.ts:161-183) compares the receipt's paid amount with remaining (statement-backed): equal, below or above. Below with cardTarget set, a stored minimumDue and paid >= minimum gives card_below_balance, else partial.
6. withSigner (541): for a statement meaning is null, so anyAmount (first usable amount of any meaning) is recorded as ownerLocator and templateDigest, which can be a different amount than the chosen one.

## Observed (probes 2 and 5)
Statement dated 09-20, bill with open cycle due 10-07, locator amounts, verified:

| cardTarget | amounts order | expected set | minimumDue | recorded ownerLocator |
|---|---|---|---|---|
| minimum_due | sb 50000, min 3500, due 52000 | 3500 basis minimum_due | 3500 | loc-sb |
| minimum_due | due 52000, sb 50000, min 3500 | 3500 minimum_due | 3500 | loc-due |
| minimum_due | due 52000, sb 50000 (no min) | 52000 statement | none | loc-due |
| minimum_due | sb 50000, due 52000 (no min) | 50000 statement | none | loc-sb |
| minimum_due | min 3500, due 52000 | 3500 minimum_due | 3500 | loc-min |
| minimum_due | generic sb 50000 then locator due 52000 | none (generic) | none | none |
| minimum_due | locator due 52000 then generic sb 50000 | 52000 statement | none | loc-due |
| minimum_due | sb 50000, sb2 51000 / reversed | 50000 / 51000 | none | loc-sb |
| statement_balance | sb 50000, min 3500, due 52000 (and reversed) | 50000 statement | 3500 | loc-sb / loc-due |
| statement_balance | min 3500, due 52000 | 52000 statement | 3500 | loc-min |
| statement_balance | min 3500 only | none (generic), window only | none | loc-min |
| absent | min 3500 only | 3500 statement | 3500 | loc-min |
| absent | min 3500, due 52000 | 52000 statement | 3500 | loc-min |

Chain for a card bill, statement [due 52000, sb 50000, min 3500], then a receipt dated 10-02 (probe 5):
- target statement_balance: expected 50000, minimumDue 3500, combined owed 50000, remaining 50000, basis expected. Receipt $35.00: ask, match below, card card_below_balance (3500). $500.00: auto R9.auto, payment_row. $520.00: ask, match above, card ask (52000).
- target minimum_due: expected 3500 basis minimum_due, owed 3500, remaining 3500. Receipt $35.00: auto R9.auto. $500.00 and $520.00: ask, match above.

Card amount vs decision amount (probe 7): a received claim [due 9999, paid 4000] gives facts paid true, match below (from 4000), and the partial card shows amountCents 9999 (first usable amount via amountFields). [paid 4000, due 9999] shows 4000. [due 9999] alone gives paid false, match no_basis, card ask 9999.

Tests pinning the chosen amount: decideStatements.test.ts card-target scenarios, and reviewCycle14.test.ts pins card outcomes. None sets two amounts of one meaning, or due before statement_balance under a minimum-due target (grep for 'due' with 'statement_balance' in one claim).

Reach: each call site enumerated (grep amountOf(|anyAmount(|statementAmount( over src). Consumer chains derived for every site; observed for the statement/receipt chain, amountFields and withSigner. Consumers past the engine (app display of Card.amountCents, Decision.ownerLocator) are outside the repositories (documentation: design/S3-DESIGN-NOTES.md:320-325 for the expected amount).
Surprises: the first-in-array rule applies to meanings that look like a preference list. The recorded ownerLocator and the card amount are not necessarily the chosen amount.

---
# M11: already-issued state, stored decision context (type G)

## Shape and writer
- DecisionInputs = {version:1, facts, context} (types.ts:253-257). Fields are in M07.2. Only producer: decideUnit (decide.ts:528, contextOf 964-1004). displace proposals have no inputs (displace.ts:29-30).
- Arrays (kept in supplied order; schema.ts:100-125, 180-190 sorts object keys, keeps array order): interpretations (all claims, input order), otherEvents (env.events order, filtered), state.bindings, host, cycles, attempts, allocations, overlays, pending, reportedFailures (filtered by candidate bills, in the state order at that unit: supply order plus applyChanges positions).
- Persisted in the Decision record's `inputs: json` field (records/records.ts:134-152, comment "stored as plain JSON until then"). The store is kernel.ts over memory.ts; the SQLite backend is S7's (context/CONTRACTS.md:155-165, documentation). The code that writes Decision rows is S6's and not in src (spec/07:351-357, design/08_HANDOFF.md:298-308, documentation).
- Documented contentDigest = sha256Hex(stableStringify({subject, outcome, ruleId, owner, changes})) with timestamps removed (design/08_HANDOFF.md:304-308, documentation). The context is NOT part of the digest; owner and changes are, in array order. Not implemented in src.
- decodeDecisionInputs (replay.ts:67-82) accepts only exactly three top-level keys, version 1, facts that fit checkFacts, a context with EXACTLY the 13 keys, state arrays bindings, host, cycles, attempts, allocations, overlays, pending (and reportedFailures an array if present), interpretations and otherEvents arrays, eventIndex a number. Its rejection paths (68, 70, 72, 75, 78-80) are never executed by any test.

## What later operations do with a stored context
| Operation | Does | Evidence |
|---|---|---|
| replay | recomputes from context and verdict, returns outcome, ruleId, recomputed facts; compares nothing | M07.5 |
| digest | nothing reads it; the documented digest excludes it; the kernel compares contentDigest strings only | store/kernel.ts:204-209, 420-424; store/port.ts:13-16; stableStringify of a decision appears nowhere in src (used only at kernel.ts:52 and bankingCalendar.ts:110) |
| comparison | the harness compares outcome and ruleId after replay | fixturesA.ts:302-314 |
| display | no reader in src; ReadLogPage entries carry reasonCode, params, verdictClass, decisionOutcome only | app/types.ts:141-151 |
| index/query | list(kind, field, value) takes dotted paths (port.ts:25-30); nothing uses inputs | read |

## Fixtures, goldens, stored contexts
- Enumerated: no *.snap, no __snapshots__, no toMatchSnapshot or toMatchInlineSnapshot, and no JSON or DB fixture holding a DecisionInputs anywhere in src, context or scripts (find and grep over the checkout excluding .git, node_modules, items/, history/, decisions/, views/).
- inputs values in the repository: `{}` in src/records/__tests__/codec.test.ts:140 and src/testing/storeSuite.ts:154 (not a valid DecisionInputs; decodeDecisionInputs({}) returns null); a hole-bearing array in src/store/__tests__/kernel.test.ts:402 (a codec rejection test).
- Contexts that exist at test time are produced in memory by decide, held in decided[] (fixturesA.ts:291-318), JSON round-tripped through decodeDecisionInputs, then discarded. No readable store holds one.

## Shapes the code history could have written (git log, read-only)
- version stayed 1. Required context keys in decodeDecisionInputs: d5667a3 (11 keys, no otherEvents, no unitOwner); 728ec58 (adds otherEvents); e69c995 (adds unitOwner; 13 keys now). Optional state.reportedFailures came in 7142561; observation.sentAt in 55b9adb and 68fbcb6.
- A context written by an earlier commit would FAIL today's decodeDecisionInputs (key count). Whether anything outside the repositories holds one is a deployment fact, unknown (the seam that persists them is not built; items/FEAT-001-S6.md exists as a plan and was not read). These shapes are producible, not observed.
- A current-valid context is told from an older one only by key count and presence (replay.ts:74-75).

## Three replay promises (spec/04:204-210)
1. Historical replay: "A decision's stored claim, verdict and inputs reproduce it, with no DNS and no email."
   - Specified: spec/04:204.
   - Built: replay(verdict, inputs) (replay.ts:24-61) reads only its arguments; contextOf writes the inputs. The stored claims are the context's interpretations. Claim rows are not read. The design notes say replay(claims, verdict, inputs) (design/S3-DESIGN-NOTES.md:438); the built signature is replay(verdict, inputs).
   - Proven only for outcome and rule ID, in tests (fixturesA.ts:302-314; spec/05:87 states the same check).
   - Counter-example observed: two claims of one kind in one interpretation (P2).
2. Repeat delivery: "Applying a committed bill change again has no further effect."
   - Not in the engine: applyChanges is not idempotent (create_attempt pushes again, state.ts:93).
   - Built as store identities: CommitIdentity {decisionId, contentDigest} (port.ts:13-16). runTransaction returns already_applied when all identities are stored with equal digests, email_changed on a digest mismatch, and throws on a partly stored set or a repeated decision id (kernel.ts:196-212, 420-424).
   - Decision ids and digests are S6's (documentation).
3. Re-evaluation: "New evidence or state produces a new decision linked to the one it supersedes; old decisions are never rewritten."
   - In src only the fields Decision.supersedes and Decision.current (records.ts:147, 151). Nothing in store enforces supersession or immutability (grep 'supersed' in src/store: none).
   - Engine side: displace proposals with reason cycle_changed. Re-deciding is S6's reevaluate (design/S3-DESIGN-NOTES.md:402-403, documentation). Not built in src.

Reach: shape enumerated; array order observed on probes; persisted shapes excluded from the repositories and otherwise unresolved (deployment fact).
Surprises: the harness replays the stored shape but the repository holds no stored shape. A context from before cycle 5 would not decode today. Two same-kind claims produce two contexts that cannot be told apart (claimKind is the only selector, replay.ts:43).

---
# M12: downstream readers of the arrays the engine returns (type A)

| Array (producer) | Readers in src | Readers in tests | Seam readers (documentation) | Position reliance |
|---|---|---|---|---|
| decide() result (decide.ts:100) | applyChanges(..., proposals.length - 1) inside decide (123, 132) | ps[0], ps[1], destructuring [ret, rec] and [st, pd] (see M07); after(i, ps) helpers `ps.forEach((p, n) => applyChanges(s, p.changes, n))` in 20 files (e.g. reviewCycle1.test.ts:19); expectReplays forEach((p, n)) | committed "together with the email's processed mark" (spec/03:39, spec/07:350-357); ids `${decisionId}:${localIndex}` (design/S3-DESIGN-NOTES.md:384) | YES: {proposal: i, local: n} refs index into this array (state.ts:9-22, decide.ts:123). Tests pin indices (decideCorrections.test.ts:401, reviewCycle1.test.ts:198) |
| proposal.changes | applyChanges loop in list order (state.ts:82-223); decide.ts:429 hypothetical applyChanges(..., -1) | expectChangeKinds compares kinds as a MULTISET (fixturesA.ts:380-382); changesOf/theChange by kind; expectRefToNewAttempt pins creation before reference (400-407); whole-array equality only against [] and between two runs (reviewCycle17.test.ts:100, 113; decideOwners.test.ts:224, 238) | S6 maps each to record writes (design/S3-DESIGN-NOTES.md:379-381); contentDigest over changes in order (design/08_HANDOFF.md:304-308) | YES within a list (put_overlay removes before it appends; create_attempt before the allocate that refers to it); YES for the documented digest |
| proposal.cards | none | p.cards[0] (displace.test.ts:95; reviewCycle1:105; reviewCycle2:40,46,61,62,73; reviewCycle5:76; reviewCycle6:129,155; reviewCycle12:56; reviewCycle16:102; reviewCycle17:90,152,158; matching.test.ts:29,107-112), only(p.cards); expectCard compares actions, billIds, occurrences AS SETS (fixturesA.ts:458-469) | put_card is the cards list (design/S3-DESIGN-NOTES.md:381-382); act(card.token, action) identifies by value (app/types.ts:28, 37) | "first card" in tests only. Every proposal builds at most one card except displace (one per picker) and earlier_open (one per earlier cycle in due order, decide.ts:915-929) |
| card.attempts, payments, options, occurrences, billIds | none | reviewCycle17.test.ts:90,152 sort before comparing; reviewCycle17:158 and reviewCycle2:62,73 single-element lists; decideCorrections:247; reviewCycle6:129; displace.test.ts:127 | not in the public Card (app/types.ts:44-56); used by S6 for act | tests sort first when more than one |
| card.billIds vs card.occurrences | none | none | stored Card keeps cycleRevisions and hostFingerprints as dicts keyed by occurrence (records.ts:153-158) | not index-aligned for several-owner cards (decide.ts:672-674: billIds deduplicated, occurrences one per option) |
| proposal.effects | none | effectsOf(p) compared with toEqual as an ordered list (fixturesA.ts:438-443; decideCorrections 11 uses, decideOutcomes 8, decideOwners 3) | effect id sha256Hex(decisionId + ':' + effectKind) (design/08_HANDOFF.md:308); MonitoringEvent.seq via nextEventSeq (port.ts:50) | ordered comparison of one- or two-element lists |
| proposal.candidates, owner.options | none | expectCandidatesOwner compares sorted (fixturesA.ts:365-368); S-37 and S-38 compare unsorted across discovery orders (decideOwners.test.ts:177-181, 238-246) | stored Decision.candidates, owner (records.ts:148); owner is in the documented digest | YES for the digest; tests rely on the engine's own sort (owner.ts:103) to make orders equal |
| proposal.reasons | none | pd.reasons.map(r => r.code) (decideStatements.test.ts:214) | read log (app/types.ts:141-151) | single element |
| proposal.inputs.context arrays | replay (M07.5) | expectReplays only | Decision.inputs | YES (.find first of a kind; arrays replayed in stored order) |
| proposal.inputs.facts | none (replay returns a recomputed copy, never compared) | toMatchObject on named fields (matching.test.ts, decideCombined.test.ts:86); whole-object equality across orders (decideOwners.test.ts:180) | none | equality in S-37 |
| Replayed (replay.ts:14-18) | none | outcome and ruleId only | | |
| DisplacementPlan.proposals, .moves (displace.ts:105) | none | filter by attemptId (displace.test.ts:67, 105-106); forEach((p, n)) applyChanges(..., n) and moves numbered after proposals (61-62) | S6 commits them | "first picker carries end_hold/set_displaced" (displace.ts:80-83) is position-defined; tests assert the count of proposals carrying them (displace.test.ts:105-106), not which |
| CombinedCycle.countedPayments, flaggedPayments (combine.ts:130-134) | windowOpens (relate.ts:83-87 max), pastDueFacts (decide.ts:452, 464 filter and sum), matchAmount (remaining only) | fixturesB.ts:188 builds a map; toHaveLength, some, filter().map(), find by id (reviewCycle9.test.ts:114); toEqual([]) | combineCycle exported for BillTap's own reader (spec/07, DD-06; documentation) | host payment order then sorted email payments (probe 6); consumers order-free |
| EmailCycleFacts.withdrawnPayments, needsPlacing | billtapSide (.some loops) | combined.test.ts | S6's cycleViews mapping (app/types.ts:100-102) | follow allocation array order (M08 item 47) |
| CandidateResolution.attemptIds | decide.ts:254, 347, 424, 587-588, 715 use attemptIds[0] | | | the confirmed attempt is placed first in asks.attemptIds (owner.ts:377, [a.id, ...]) and the same list is (date, id) sorted; [0] is used only where one attempt is meant |

- Snapshot or golden tests: none (enumerated, M11).
- Digest or equality of outputs: only the documented contentDigest (seam), the kernel's string equality (kernel.ts:204-209), and the order-independence tests (S-37, S-38, cycle 17, cycles 13 and 14).
- Consumers that observe order today: (1) {proposal, local} refs and ps[i] tests; (2) the documented digest over owner and changes; (3) replay's .find; (4) ps[0] and cards[0] tests; (5) the ordered effectsOf equality.

Reach: engine arrays enumerated (every array in DecisionProposal, DisplacementPlan, CombinedCycle, EmailCycleFacts, CandidateResolution, stored context). Test readers observed by grep over tests/*.ts for cards[, ps[, proposals[, changes[, effects[, toEqual( on these arrays, expectChangeKinds, effectsOf. Seam readers are documentation only.
Surprises: changes order is half of the documented digest but expectChangeKinds compares as a multiset, so no test pins change order. expectCard compares as sets, so no test pins card field order.

---
# Cross-mission discoveries
1. Supply order reaches places the sort helpers do not cover: claim.amounts order (M08 items 12-15, M10), verdict.verifiedSigners (item 36), arrays inside state (allocations, overlays, reportedFailures: items 28, 37, 40, 41), and claim order within an interpretation for equal ranks (item 1). The cycle 17 re-grounding sorted cycles, entries and attempts; these sites were not given that treatment and no test varies them.
2. Store list() order is key order, and the documented keys are hash-prefixed. Whatever the seam does not re-sort arrives in that order into decide. occurrenceOfAttempt (37), overlayFor and correctionFor (40, 41) read position.
3. Duplicate decision identity: two same-kind claims in one single-owner interpretation share an eventKey (M07.1, P2). The documented decision id preimage uses the subject {eventKey, observationId} (design/08_HANDOFF.md:301-304) and the kernel throws on a repeated decision id in one commit (kernel.ts:201). Whether the seam can reach this is outside the repositories.
4. Dropped claims: the slice(0,1) rule drops the other claims of an interpretation whose owner has several cycles, so their effects (a scheduled payment, a statement) are not recorded for that email.
5. replay as built compares nothing. Stored facts are validated and ignored; replay's recomputed facts are returned and ignored by every caller.
6. Documentation vs code: design notes replay(claims, verdict, inputs) vs built replay(verdict, inputs) (design/S3-DESIGN-NOTES.md:438, replay.ts:24); handoff "one per claim" vs one per unit (design/08_HANDOFF.md:400-402, decide.ts:75-89).

# Partial or trail-cold missions
None is trail cold. Open points, each with the observation that would settle it:
- Whether the left-over loop (decide.ts:127-133) can run. I read resolveEvent for an event that gains a unit between the starting state and its first unit's turn, and coverage shows no test reaches it. It would be settled by an input where re-resolution after earlier changes yields a single owner where the starting state had none, or the reverse.
- Whether replay's fallback (replay.ts:46-57) can produce a unit that differs from the one decide used. Settled by replaying a decision whose unit was resolved before an earlier same-event unit changed the state, and for which resolveEvent(ctx.state) no longer gives a single owner.
- Whether S6 re-sorts store lists, supplies reportedFailures in a fixed order, or keeps contexts that decodeDecisionInputs accepts. S6 is not in src. Settled by reading the S6 code or an S6 test that stores and re-reads a context.

# Facts that came from memory
None. Nothing in this report came from the user's memory store.

# Files written
None. The Write tool refused REPORT.md for a subagent, so REPORT.md, FOLLOWUP.md and RESULT.md exist only as the text above. Nothing was changed in the checkout. The probe files exist only under /tmp/rq/work/src/engine/__tests__/ (probe1 to probe7) and may not persist.