Revision read: src at f91b06bc17197723cd85dcfa5470a7666c38262e (src/ and context/). Design copies in /home/claude/billtap---emailpayments-design: FEAT-001-S3-DESIGN-NOTES.md, FEAT-001-design-08_HANDOFF.md, FEAT-001-design-04_DECISIONS.md.
Reproduction (granted): disposable copy at /tmp/p2g3/work (npm ci --ignore-scripts, npx jest). Throwaway probes, written only there, call decide() and replay() directly: /tmp/p2g3/work/src/engine/__tests__/probe.test.ts (labels A to E) and probe2.test.ts (F credit, G scheduled).
Consumers: nothing in src/app, src/store, src/ports, src/records or src/core imports the engine, so the final consumer of everything below is the DecisionProposal[] returned by decide() (decide.ts:100), plus replay() (replay.ts:25) and the tests. Sorts are stable, so a comparator tie keeps input order.

# REPORT.md

## Mission 1: sites that read or select by list position among EngineEvent.interpretations[].claims, DecideInput.events, EngineState.reportedFailures

### Answer
Order-independent means the result does not change if the supplied list is reordered. Order-dependent was reproduced where a probe is named.

**1a. reportedFailures**
- R1 owner.ts:307-313 reportedFailuresOf: filters by billId, keeps failure kinds, and appends them AFTER `[...cand.claims, ...cand.emailClaims]` failures. The result is an ordered list: this reading's claims, then other events' claims (events-array order), then reportedFailures order.
- R2 owner.ts:468 `.find(...)` over that list (receipt step 3b). **Order-dependent.** Only the winner's effectiveDate is used afterwards (owner.ts:477 failedRelation); the occurrence comes from the receipt (owner.ts:475).
  - Probe A: receipt $100.00 dated 11-03, two matching returns dated 11-02 and 11-05.
  - Order [11-02, 11-05] gives ask / R9.ask / card receipt_after_return.
  - Order [11-05, 11-02] gives ignore / R9.kept_as_evidence.
  - With one matching failure, position is irrelevant.
- R3 decide.ts:269-271 scheduledFacts: spreads the failures into `.some(...)`. Order-independent.
- R4 decide.ts:70 stateOf, decide.ts:1001 contextOf (inBills = position-preserving filter), state.ts:224 (`{...state}` keeps it unchanged). No sort, no dedupe.
- R5 replay.ts:79: only Array.isArray. R6 types.ts:61-75: `ReportedFailure = {billId, claim, observationId}`, optional, no id, no ordinal.
- Facts about the field:
  - `observationId` is never read by any engine function (grep in src/engine/*.ts finds only env.observation.id and Change.observationId at state.ts:101-118).
  - No Change kind writes reportedFailures, and applyChanges never appends to it.
  - The only populated uses are tests with one element each (reviewCycle7.test.ts:50,127; reviewCycle9.test.ts:93).
  - `ingestEvidence` (the seam) is not in src.
  - The field was introduced at commit 7142561 (cycle 7, A21).

**1b. DecideInput.events**
- E1 decide.ts:105-107 `events.flatMap(unitsOf)` then sort by compareUnits (decide.ts:91-98: [KIND_RANK, eventIndex]). Order-independent provided eventIndex values are distinct and units of one event differ in rank; ties keep array order.
- E2 decide.ts:112-116 `resolved` Map is keyed by eventIndex, so duplicate eventIndex would collide. Not run.
- E3 owner.ts:96-100 emailClaims = other events' interpretations/claims in array order. That list reaches an outcome only through R2 (order-dependent); owner.ts:691-692 and decide.ts:270 use `.some` (independent). **Probe B**: a receipt in event 0, returns in events 1 (11-02) and 2 (11-05).
  - [e0,e1,e2] gives ask / receipt_after_return.
  - [e0,e2,e1] and [e2,e1,e0] give ignore / R9.kept_as_evidence.
  - Unit order is identical in all three; only the received decision differs.
- E4 decide.ts:984-987 otherEvents: position-preserving filter, stored in the decision inputs.
- E5 replay.ts:38 `[self, ...otherEvents]`. emailClaims excludes self, so the relative order of the other events matches decide's. Derived equal.
- E6 decide.ts:127 `left`: same tie rule as E1.

**1c. interpretations[] and interpretations[].claims**
- C1 owner.ts:83-84 with relate.ts:36-41 billerSuffix: collects into a Set and uses the element only when size === 1. Order-independent.
- C2 owner.ts:87-101 builds candidates in interpretation order. The view is the FIRST state.bindings entry matching (owner.ts:88-89); that list is outside the three, noted because it is a positional pick on the same path.
- C3 owner.ts:103 sort by (billId, bindingId, view.revision). Order-independent unless keys tie. Ties occur for the same binding named at two revisions that fall back to one current view (owner.ts:89), or the same binding twice. They keep interpretation order. **Probe E**: two interpretations of bnd-A1 (rev 1 reads $100.00 received, rev 2 reads $50.00 received).
  - Result: one `0:owner` decision, owner `candidates` with the same option twice, and a two_bills card.
  - The card amount comes from the first interpretation in the array (decide.ts:676): $100.00 for [c1,c2], $50.00 for [c2,c1].
  - Pinned order-independent only for distinct bindings: decideOwners.test.ts:163-215 (S-37).
- C4 owner.ts:112-114 primaryClaim = `sort(KIND_RANK)[0]`. KIND_RANK ties failed and returned at 2 (owner.ts:68-70). Ties pick the first in the array. Consumers: owner.ts:156; decide.ts:498 (`unit.claim === primaryClaim(...)`, identity test).
- C5 owner.ts:161-162 `.find(past_due)`: order-dependent only with two past-due claims in one reading. Not run.
- C6 decide.ts:79-83 unitsOf: stable sort by KIND_RANK, then `.slice(0, severalCycles ? 1 : undefined)`. **Probe C**: one reading holds failed $100.00 (11-03) and returned $100.00 (11-04), against one accepted $100.00 payment.
  - [failed, returned] gives the payment failed with endedOn 2026-11-03.
  - [returned, failed] gives endedOn 2026-11-04.
  - In each case the second claim gets ignore / R6.already_ended. The stored payment differs.
- C7 decide.ts:85-86 Set plus the constant SEVERAL_PRECEDENCE: order-independent.
- C8 decide.ts:118-119: same tie rule as C6.
- C9 decide.ts:79-83, 118-130: eventKey is `${eventIndex}:${claim.kind}`, so two claims of one kind share a key. The `decided` check runs only when the `now` list is built, so both units are decided in claim order. **Probe D**: reading [received $100.00 (11-03), received $50.00 (11-04)].
  - Two proposals both carry subject.eventKey "0:received": auto / R9.auto, then ask / R9.ask.
  - **Replay of the second returns auto / R9.same_payment**, a mismatch. replay.ts:43 takes the FIRST unit of the kind and decides the $100.00 claim against the state the first decision left.
  - Nothing in src refuses duplicate kinds. 04_DECISIONS.md:176 (DD-47) says the seam refuses them, and the seam is not in src. The store's only guard is store/kernel.ts:200-201 (throws for a repeated decision ID in one commit).
- C10 decide.ts:192,197,200,204 (`.every(plainTextAgrees)`) and C11 decide.ts:269-271 and owner.ts:691-692 (`.some`): order-independent.
- C12 R1/R2 again, within one event. **Probe B2**: reading [received, returned(11-02), returned(11-05)] gives ask / receipt_after_return; [received, returned(11-05), returned(11-02)] gives ignore / R9.kept_as_evidence.
- C13 decide.ts:676 `list.flatMap(claims).find(kind === unit.kind)` supplies the several-candidates card's amount and date. Depends on C3 ties and on duplicate kinds.
- C14 decide.ts:974,984-987: stores interpretations verbatim.
- C15 replay.ts:42-49: `units.find(kind)`, `cands.find(bindingId && revision)`, `claims.find(kind)`. Equals the original only when kind and (bindingId, revision) are unique.
- C16 relate.ts:142 amountOf and :157 anyAmount (`claim.amounts.find`), decide.ts:907: positional within Claim.amounts, a list beneath the three named lists. Noted, not traced.
- Rule order in rules.ts (firstMatch, rules.ts:218) is data order, not input order.

### Reach
- R1-R6, E1-E6, C1-C16 are **enumerated** for src/ excluding __tests__ and testing/.
- Order-dependence for R2/E3, C3, C4/C6, C9/C15, C12 and C13 is **observed** (probes A, B, B2, C, D, E).
- Order-independence for C1, C7, C10, C11 and E1 is **derived** (Set, constant list, quantifier, total order).
- Duplicate eventIndex (E2) and two past-due claims (C5) are **unresolved**: not run.

### Evidence about pins
- Order pins that exist:
  - reviewCycle17.test.ts:93-98 and 122-157: host order of a cycle's entries.
  - decideOwners.test.ts:163-215: two interpretations of different bindings, both orders.
  - reviewCycle7.test.ts:34-46 and reviewCycle3.test.ts:40-45: one email as one event versus two events; they assert no payment is recorded and do not swap event order or reading order.
- Not found (grep for reportedFailures, `ev(1`, `ev(2`, "order"): no test passes two reportedFailures, swaps events order, swaps claim order within a reading, or has two claims of one kind in a reading.
- The notes' order statements: FEAT-001-S3-DESIGN-NOTES.md:255-257 (candidate list sorted by (billId, bindingId)), :667-668 (A23 (3): "the order the two are read in decides nothing", about a receipt versus a failure), :756-758 (A31 (3): the host's order of a cycle's entries).

### Contradictions and disconfirmation
- decide.ts:105-107 sorts units by (rank, eventIndex), which suggests the events array is order-free. It is for unit order but not for the emailClaims list (probe B).
- A23 (3)'s "order decides nothing" holds for one failure (reviewCycle9.test.ts:85-99) but not for two (probe A).
- Disconfirmed as order-dependent: attempts and entries. owner.ts:381-384 and relate.ts:48-61 are total orders; reversed input arrays gave identical output (probes F1, G2, G5b).

### Coverage line
grep `\.find\(|\[0\]|\.at\(|\.findIndex|\.indexOf|\.shift\(|\.slice\(|\.sort\(|\.some\(|\.every\(|\.filter\(|\.reduce\(` and grep `claims|interpretations|reportedFailures|\.events\b` over src/ (testing/ excluded); read in full: engine/types.ts, owner.ts, decide.ts (1-1007), replay.ts, rules.ts, facts.ts, relate.ts, state.ts:1-60 and :224. combine.ts, displace.ts, store/, app/ and ports/ were searched with no hit. Tests read: reviewCycle3/7/9/17, decideOwners. Probes A-E.

### Surprised
- The events array position matters although decide sorts units by eventIndex.
- Two claims of one kind give two decisions with one eventKey, and the second does not replay.
- ReportedFailure.observationId is unused by the engine.

## Mission 2: what S3-REVIEW.md and the S3 design notes record under A21, A30, A31, "cycle 9, P1"; whether they define an order, uniqueness or id scheme for reportedFailures

**Status: partial.**
- `items/FEAT-001-S3/build/S3-REVIEW.md` exists at /home/claude/billtap---emailpayments-src/items/FEAT-001-S3/build/S3-REVIEW.md. It is outside the roots CONTEXT.md names, and the design-copies folder has no copy (its README lists three files only).
- It is a review record, which the researcher role does not receive. **I did not open it.** Everything about its content is unresolved.

**Design notes (FEAT-001-S3-DESIGN-NOTES.md)**
- **A21** (:623-647, cycle 7). Every relation test reads the same known payments: email attempts, the user's entries, payments and failures the same email reports, and "failures read earlier that tied to no payment (`EngineState.reportedFailures`, new and optional; S6 supplies them)" (:629-630).
  - Rule (2) at :639-642: receipts tie to a reported failure (the email's own or one read earlier) by confirmation number, or by amount "dated from 35 days before it to 5 after"; on or before it, kept as evidence; after, asks.
  - Rule (3) at :643: "still current" also reads failures read earlier.
- **A23** (:659-670, cycle 9). Four numbered items and no P1/P2 labels anywhere in the notes (grep finds none).
  - (1) A changed schedule is the same payment, and an identifier naming a live and an ended payment names the live one.
  - (2) A return ties only to a payment whose date has come.
  - (3) A receipt ties to a reported failure, and a failure to a receipt of the same email, "by the watch-period rule a stored payment gets, not a flat 35 days, so the order the two are read in decides nothing" (:666-668).
  - (4) The user's entry as it stands (`entryNow`).
- **A30** (:733-744, cycle 16). (2): several standing entries that each fit a receipt are several payments it could belong to; it asks, naming them, and "an entry is never chosen by reading order" (:740-742).
- **A31** (:745-758, cycle 17).
  - (2): every entry a receipt ties to counts; several ask, naming them "(sorted, so the host's order of cycles or payments decides nothing; principle 3)".
  - (3): every reading of the user's entries goes through `entriesInOrder` (date paid, then ID), "as cycles (`occurrencesInOrder`) and email payments (`billAttempts`) already did". A credit that could refund several entries names them all.
- **"cycle 9, P1"**: the notes use A-numbers only. The label exists in code comments.
  - P1 appears at owner.ts:436 and :626 ("an identifier naming a live payment and an ended one names the live one") and owner.ts:646 (a return ties only to a payment whose date has come).
  - P2 appears at owner.ts:298 and :467 (the watch-period test for a failure/receipt pair), owner.ts:317 and state.ts:207 (the entry as it stands).
  - **By content (derived, not confirmed by any document read):** P1 matches A23 (1) last sentence and (2); P2 matches A23 (3) and (4).
  - reviewCycle9.test.ts:1 says "(build/S3-REVIEW.md; S3 notes, A23)".

**Does anything read define an order, uniqueness or id scheme for reportedFailures? No.**
- Notes: the field is named only at :630, plus the receipt/failure text at :639-643 and :666-668. Nothing on order, duplicates, an identifier, a size bound, or how one failure read in two emails is represented.
- The notes' section 1 `DecideInput` sketch (:38-50) and section 10 S6 obligations (:458-461) do not list the field.
- The "within 35 days of their effective date" supply rule is stated only in the code comment types.ts:62-66, in no design document read.
- 08_HANDOFF.md and 04_DECISIONS.md: no occurrence of reportedFailures or an equivalent. The handoff's S6 text (:986-1046) does not mention failures read earlier.
- context/: no occurrence (grep). The spec 03 was not searched beyond that grep.
- Code: types.ts:61-75 has no uniqueness check, sort or id (mission 1, R1-R6).

**Contradiction inside the notes:** A21 (2) says "35 days before it to 5 after"; A23 (3) replaces the flat 35 days with the watch-period rule. The code follows A23 (owner.ts:468-473, :328-331).

Reach: notes content and absence statements are **enumerated**; absence in the handoff, decisions and context is **enumerated** by grep; S3-REVIEW.md content is **unresolved**; the P1/P2 mapping is **derived**.
Coverage line: notes lines 33-60, 246-262, 440-470, 615-680, 725-760; greps over the three design copies and context/ for `reportedFailures|reported failure|failures read earlier|P1|P2|S6 supplies|S6 owes|at most one|one claim per|keyed`; 04_DECISIONS.md:99, 176, 185; 08_HANDOFF.md:426-434, 630-640, 930-936. Not read: S3-REVIEW.md.
Surprised: the notes have no P1/P2 vocabulary, so the labels exist only in code comments and, if used there, in S3-REVIEW.md.

## Mission 3: resolveScheduled (owner.ts:553-609) and resolveCredit (owner.ts:704-739)

### Plumbing
- The resolver yields a CandidateResolution; factsOf (decide.ts:177-218) builds the facts and firstMatch takes the first rule (rules.ts:218).
- Rules R1-R4.earlier_sender can intervene first (rules.ts:50-70).
- Lists: billAttempts sorted by (effectiveDate, id) (owner.ts:381-384); occurrencesInOrder (relate.ts:48-51); entriesInOrder (relate.ts:57-61). All are total orders, so supplied array order is irrelevant (probes F1, G2, G5b).
- Several candidate bills reach the facts as owner `several` and neutralFacts (decide.ts:207, 226-241).

### 3a. resolveScheduled
First-match unless noted.
- **S0, ended (owner.ts:564-571).** Population: a failed or cancelled attempt that `named(a)` (same schedule ID or confirmation number), when no live attempt is named.
  - Zero: continue.
  - One: if occurrenceOfAttempt is defined, owner `existing(ended)`, scheduledRelation same_payment. With no allocation at all, it falls through.
  - Several: the first by (effectiveDate, id); the rest are ignored. Probe G6: evidence is attached to the earlier of two ended attempts sharing one schedule ID.
- **S1, changed (owner.ts:578-581).** Population: a scheduled attempt that is named, not older than the notice (A22), with a different amount or date; only when the claim has an amount and dateMeaning 'scheduled'.
  - One: sets `reschedules: changed.id` on the S4 result.
  - Several: the first by (effectiveDate, id) is rescheduled; the other named scheduled attempts are untouched. Probe G7: att-1 gets reschedule_attempt, att-2 is unchanged, and the two stay live with one schedule ID.
- **S2, known (owner.ts:582-584).** Skipped if `changed` is set. Population: a scheduled or accepted attempt that is named, or has equal amount, no conflicting number, and (scheduled: same date; accepted: within 5 days).
  - Zero: continue.
  - One: if occurrenceOfAttempt is defined, owner `existing(known)`, same_payment. With no allocation it falls through to S3/S4.
  - Several: the first by (effectiveDate, id), with no ask and no card, regardless of match exactness.
    - G2: two identical scheduled attempts give att-1.
    - G4: a scheduled att-1 on the same date (11-05) and an accepted att-0 two days earlier (11-03) give att-0.
    - G3: the first match (att-1) has no allocation and the second (att-2) is allocated and also matches. `known` is att-1 with no occurrence, the notice proceeds as new (R8.pending, create_attempt of a third scheduled payment, hold set).
- **S3, entries (owner.ts:591-601).** Only with a usable amount and no `changed`. For each occurrence in order, `entriesInOrder(o).find(amount equals the entry as the user corrected it (entryNow) and date within 5 days)`; returns at the first occurrence with a hit.
  - One: owner ownerOf(o.key), same_payment, paymentId set.
  - Several: the first by (occurrence, paidOn, paymentId), silently. Probe G5: the earlier cycle's entry; G5b (host cycles reversed): same.
- **S4, new (owner.ts:602-608, newPaymentCycle owner.ts:261-270).**
  - Zero open cycles: null, candidate dropped. Probe G9: `0:owner`, owner none, R8.no_owner, ignore, no changes or card.
  - One opened cycle: scheduledRelation new.
  - Open cycles but none opened by the date: early true.
  - Several opened: `cycles` set; unitsOf keeps one `:owner` unit (decide.ts:77-83).

**Downstream**
- same_payment (S0, S2, S3): R8.same_payment (rules.ts:154-156), ignore, result `ignored`, no card or effect.
  - The only change is attach_evidence for res.attemptIds[0], and only if verified and the id is defined (decide.ts:587-589).
  - An entry match (S3) writes nothing and does not record which entry: res.paymentId is never read for scheduled claims. The decision records occurrence = the entry's cycle (G5: the 10-07 cycle).
- new, one cycle: R8.pending (rules.ts:158-163) gives pending / `held` with create_attempt, allocate, set_hold and effect payment_scheduled (G1). Otherwise R8.notice (rules.ts:164-166) gives notice / result `asked` (rules.ts:239-240), with changes only as scheduledChanges makes them (decide.ts:827-865).
- **No scheduled path builds a card** (decide.ts:597-599).
- new with `reschedules`: scheduledChanges does reschedule_attempt, reverse_allocation, end_hold of the old cycle, and allocate when owner is one cycle and the claim is current (decide.ts:834-849). G7 reached R8.notice (outcome notice, result asked) with reschedule_attempt, reverse_allocation, allocate.
- new, several open cycles: owner `several`, R8.notice, nothing created, effect payment_scheduled with occurrence null, no card (G8: candidates options are the two cycles).
- Several candidate bills: R8.notice, one payment_scheduled effect per candidate (decide.ts:667-670), no card.

### 3b. resolveCredit
- **K1, attempts (owner.ts:706-710).** Population: an `accepted` attempt with an equal confirmation number, or equal amount with attempt date <= claim date <= watchEnds. A scheduled or ended attempt with the same number is not a match (F3d).
  - Zero: continue to K2.
  - One: if occurrenceOfAttempt is defined, owner `existing(match)`. With no allocation it falls through (F3c).
  - Several: the first by (effectiveDate, id). The others are not named in the owner or the card. F1 (attempts supplied in both orders): att-a (11-01) over att-b (11-03), card attempts [att-a].
- **K2, entries (owner.ts:717-735).** Population: every entry whose corrected amount equals and paidOn <= claim date <= watchEndsFor. Reached only if K1 yielded no owner.
  - One: paymentId set, occurrence = that entry's cycle.
  - Several: all collected, `paymentIds` sorted by id, occurrence = the first collected entry's cycle in (cycle, date, id) order.
    - F4: p-1 on the 10-07 cycle and p-2 on the 11-07 cycle give `payments: [p-1, p-2]` but card `occurrences: [10-07 cycle]` only.
    - F5: two entries on one cycle give payments sorted; host order p-9, p-3 is irrelevant.
  - F6: attempt and entry both match gives the attempt only.
- **K3 (owner.ts:736-738):** homeCycle with no attempt or entry; null only with no occurrences.

**Rule and card** (rules.ts:71-74; decide.ts:216, 760-771)
- matchesPayment = owner is existing_attempt, or paymentId is defined, or paymentIds is nonempty.
- R4.credit.ask requires verified accepted trust, matchesPayment and owner === 'one'. It gives ask / `asked` and one `refund_matches` card (actions still_paid, not_paid; occurrences [res.occurrence]; attempts; payments; claim amount and date).
- Everything else is R4.credit.ignore (credit_no_match): no changes, no card.
- Zero: ignore (F2).
- One attempt: ask, card names it (F3b); the same match unverified: ignore, no card (F3).
- One entry: ask (F4b).
- Several attempts: ask, card names the first only (F1).
- Several entries: ask, card names all, sorted (F4, F5), with the first entry's cycle only.
- Several candidate bills: neutralFacts, matchesPayment false, R4.credit.ignore (derived, not run).

### Reach
- Every branch is **enumerated**. Observed at least once: G1-G9, F1-F6.
- **Derived**, not run: several candidate bills, S1 matched by confirmation number only, S2 with an accepted attempt matched by scheduleId only.
- Array-order independence for attempts and entries is **observed** and **derived** from the sorts.

### Evidence
owner.ts:381-384, 553-609, 704-739; decide.ts:177-218, 264-277, 505-531, 573-628, 587-589, 664-692, 760-771, 827-865; rules.ts:71-74, 154-167, 233-244; relate.ts:48-61.
- Tests that pin parts: reviewCycle17.test.ts:122-157 (credit and scheduled over two entries in both host orders; credit naming both; one entry only); decideOutcomes.test.ts:733-775 (S-39); reviewCycle9.test.ts:32-65 and reviewCycle5.test.ts:25-35 (reschedule).
- No test found for several matching attempts in either resolver, for the S2 fall-through when the first match has no allocation, or for several named scheduled attempts under S1.

### Contradictions and disconfirmation
- Comments (owner.ts:485-486, :716) say an entry is never chosen by order. That holds for entries in resolveCredit (all named). In resolveScheduled S3, one entry is chosen silently by stable sort order. For email attempts, both functions choose one silently by (effectiveDate, id).
- resolveReceived step 2 asks on several attempts (owner.ts:454-457); resolveScheduled S2 and resolveCredit K1 do not.

### Coverage line
owner.ts in full; decide.ts 1-1007; rules.ts and facts.ts in full; relate.ts 1-219; probes F1-F6, G1-G9; tests listed.

### Surprised
- A `notice` outcome has result `asked` but produces no card on any scheduled path.
- A scheduled notice can change state (a reschedule) under the `notice` outcome.
- S2/K1 pick by sorted position even when a later attempt is the exact match, and a first match with no allocation shadows later allocated matches (G3).

## Cross-mission discoveries
1. The single place where events order, reading order and reportedFailures order reach an outcome is the receipt's step 3b: owner.ts:468 over the list built at owner.ts:307-313.
2. A duplicated eventKey (two claims of one kind) breaks replay (probe D) and shares a Decision identity. The store guard (store/kernel.ts:200-201) throws only for a repeated decision ID within one commit. The seam DD-47 says refuses it is not in src.
3. reportedFailures is read in two places (owner.ts:311, decide.ts:269) and written by no code. A failure decided earlier in the same decide() call reaches later claims through emailClaims, not through the array.
4. A31 (3) names billAttempts as already stable; it is stable as a sort, but resolveScheduled and resolveCredit K1 still select one attempt silently from several equal matches.

## Partial missions
- **Mission 2:** S3-REVIEW.md was not provided in any named root and was not opened. Observation that would settle it: its text under the cycle 7, 9, 16 and 17 headings (A21, A23, A30, A31), and whether it uses the labels "P1" and "P2".
- Not run: duplicate eventIndex, two past-due claims in one reading, several candidate bills with credit or scheduled claims.
