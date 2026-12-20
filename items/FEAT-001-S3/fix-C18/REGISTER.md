# REGISTER: FEAT-001-S3 code-review cycle 18

Every intake finding and every later raise. Rows are updated in place and never dropped. The text column quotes the
finding's heading and impact verbatim; its evidence, probe and fix direction are verbatim in `SOURCE.md` at the lines
given. Truth, relationship and closure follow the finding-disposition covenant. Report keys as in `DIAGNOSIS.md`.

## R-F1
- Identity: F1 · source: blind review cycle 18 (`SOURCE.md:52-66`) · severity P1 · cycle 18
- Text: "[P1] Moving a cycle to its replacement drops ended payments, so the new cycle can show as paid while money is
  owed. **Impact:** Take a cycle whose balance comes from a statement, with a payment that was returned after that
  statement. When a schedule change moves it to a replacement cycle (DD-09), the replacement shows settled with $0
  remaining. Before the move it owed $100. That is a false "paid": the reminder is suppressed and a late fee becomes
  possible (principle 7)."
- Truth: confirmed, and expanded: reproduced exactly (p1-g1 H1, H4); a live payment moving with it does not prevent it
  (H5, H6); every reversed, suspended and merged allocation stays on the replaced key (p1f-g1 1c).
- Relationship: owed: R1 (DD-09 lineage move; 03 "Balance as of the statement"; principle 7), path `displace` lineage
  branch → `cycleFacts` row placement → balance add-back.
- Closure: open; owned by Slice 1 (C1), acceptance C18-1a to C18-1e (`DESIGN.md`); pending the build and the review that clears it.
- Closure state: owed.

## R-F2
- Identity: F2 · source: blind review cycle 18 (`SOURCE.md:68-84`) · severity P2 · cycle 18
- Text: "[P2] When several failures are on record, the order they're supplied in decides whether a receipt is ignored or
  asked about. **Impact:** Take a $100 receipt dated Nov 10 when two earlier failures are on record that tied to no
  payment: a failure on Nov 12 and a return on Nov 8. Supplied as [Nov 12, Nov 8]: rule R9.kept_as_evidence, and the
  receipt is silently ignored. Supplied as [Nov 8, Nov 12]: rule R9.ask with a `receipt_after_return` card. So the same
  email and stored records give different outcomes depending on the order S6 hands them over (principle 3). One order
  silently drops what is probably a retry payment. Replay does not catch this because the context stores the same
  order."
- Truth: confirmed, and expanded to the class: supply order also decides through the email's other events, claims of
  equal rank, allocations, overlays, amounts in a claim, the several-interpretations card amount and the accepted
  signer (p1-g3 M10.2; p1f-g3 1a-1c; p1-g6 M20; p1f-g6 M1).
- Relationship: owed: R2 (principle 3; 03 "Arrival order never decides what happened to the money") and R3 (03
  "Possible match"), path `resolveReceived` steps 3/3b and every positional read of a supplied collection.
- Closure: open; owned by Slices 2 and 3 (C3, C5), acceptance C18-3a to C18-3m and C18-5a to C18-5e; pending the build and the review that clears it.
- Closure state: owed.

## R-F3
- Identity: F3 · source: blind review cycle 18 (`SOURCE.md:86-95`) · severity P2 · cycle 18
- Text: "[P2] A payment the user undid takes priority over a live payment the receipt names by confirmation number.
  **Impact:** The user undid a $100 payment of Nov 1 that had no confirmation number. There is also a live $100 payment
  of Nov 4 with confirmation C123. A verified receipt naming C123 then asks about the undone payment
  (`another_payment_email` card, attempt `att-w`). It should attach as evidence to `att-l`. The user is asked about the
  wrong payment. This breaks the cycle-9 rule that an identifier naming a live payment and an ended one names the live
  one (`owner.ts:436`)."
- Truth: confirmed, and expanded: with no number, an undone and a live payment both tied by amount and date name only
  the undone one (p1-g3 M10.2 a0, a2, a4b, a4c, p4d).
- Relationship: owed: R3 (03 "Possible match"; NOTES A23 (1)), path `resolveReceived` step 0 before step 1.
- Closure: open; owned by Slice 3 (C4), acceptance C18-4a to C18-4f; pending the build and the review that clears it.
- Closure state: owed.

## R-F4
- Identity: F4 · source: blind review cycle 18 (`SOURCE.md:97-110`) · severity P2 · cycle 18
- Text: "[P2] A failure that could belong to payments on two cycles gets a card that names only the first cycle.
  **Impact:** A failure that fits an email payment on the Oct cycle and the user's entry on the Nov cycle reconciles
  (R6.several) with a `which_payment_failed` card. That card lists `occurrences: [Oct]` only and has no `options`, even
  though it offers entry `p-1` on Nov. The proposal's `candidates` is `[]` while its `owner` lists both cycles. The Card
  record stamps the revision of each cycle it names (`records.ts:154-155`). So a change to the Nov cycle presumably
  won't make this card stale, and its answer acts on a cycle the card never named."
- Truth: confirmed, and expanded: receipt and credit cards naming several entries or attempts on several cycles have
  the same shape (p1-g4 M13.3 (e), M13.5 V1, V1e, V3, W6, W7; p1f-g3 3b).
- Relationship: owed: R4 (DD-23 card staleness; 07:351 commit guard), path `decideUnit` proposal candidates and the
  cards `askCard`/reconcile/review build.
- Closure: open; owned by Slice 3 (C7, with C6 for the credit), acceptance C18-7a to C18-7f and C18-6a to C18-6d; pending the build and the review that clears it.
- Closure state: owed.

## R-F5
- Identity: F5 · source: blind review cycle 18 (`SOURCE.md:112-125`) · severity P2 · cycle 18
- Text: "[P2] Two claims of the same kind in one event share a decision key, and replay rebuilds the wrong one.
  **Impact:** An interpretation with two `received` claims ($100 then $40) gives two proposals that are both keyed
  `0:received`. Recorded rules are R9.auto and R9.ask, but the second one replays as `R9.same_payment`. This breaks the
  replay promise, and the duplicate key could make the store overwrite one decision with the other."
- Truth: confirmed for the engine (probe J, D, A2; every kind, p1f-g5 M4); C6 places the refusal of such input at the
  seam (`ignored: malformed_evidence`, HANDOFF:641-642, DD-47; p1f-g5 M1), which is unbuilt; the shapes C6 allows are
  order-independent and replay (p1f-g5 M4).
- Relationship: owed: R5 (04 "Three replay promises"; C6), path `decide` unit keys and `replay` unit selection, for
  input the seam is required to refuse.
- Closure: open; owned by Slice 2 (C8), acceptance C18-8a to C18-8c; pending the build and the review that clears it.
- Closure state: owed.

## R-F6
- Identity: F6 · source: blind review cycle 18 (`SOURCE.md:127-140`) · severity P3 · cycle 18
- Text: "[P3] Two different rules for which allocation is an attempt's "latest". **Impact:** For an ended attempt with
  two reversed allocations (Oct reversed first, Nov reversed later), swapping the array order changes the decision's
  recorded `occurrence` from Nov to Oct. Meanwhile the combined view keeps the failed row on Nov in both orders. In the
  probe this changed only the recorded occurrence; the outcome stayed R6.already_ended. On the path where a live
  attempt's only allocation is suspended (from a schedule change), the wrong cycle would feed `correctionFacts` and
  `unclose`. There is also a second weakness: the ranking uses device-clock `reversedAt` (`decide.ts:325, 841`), so a
  clock that moves backwards can flip it."
- Truth: confirmed, and expanded: five live/held definitions over the same three flags; `needsPlacing` lists a reversed
  allocation that also carries `suspendedAt` (p1-g2 M07, reproductions 1, 1b; p1f-g6 M4, repro E). The device-clock
  part is recorded as X5 for triage.
- Relationship: owed: R6 (NOTES A29 (3), A30 (3)) and R2 (principle 3), path `occurrenceOfAttempt`, `cycleFacts`,
  `needsPlacing`, `displace`'s live test.
- Closure: open; owned by Slice 1 (C2), acceptance C18-2a to C18-2e; the device-clock part is S6's (Basis B3); pending the build and the review that clears it.
- Closure state: owed.

## Raises of review cycle C1 (red-team, `07_CYCLES/C1.redteam.md`)

Each raise's text is verbatim in its `RAISE-C1-<k>.md`; the code facts each rests on come from research round v1
(`research/REPORT-v1-g<n>.md`, mapped in `questions/QUESTIONS-v1.md`). Judged at fold C1 (`DIAGNOSIS.md` section 19).

## R-C1-1
- Identity: C1-1 (M1, MED) · source: red-team C1 · `RAISE-C1-1.md`
- Text: "Slice 2, "Unit order": the new unit order puts date ahead of event index for every event, not only inside one
  interpretation."
- Truth: confirmed. Verified: the planned key (kind rank, date, kind, event index) reorders same-rank units of
  different events; today's order is (kind rank, event index), then supply order (v1 g1 M01, probe: index, not date,
  decides). The texts order kinds only and are silent on events of one rank (g1 M02); the suite cannot see it (g1 M04:
  no call has two same-rank events; the index tie-break reversed fails nothing).
- Relationship: owed (R2; CLAUDE.md, a proposed rule is not an established contract).
- Closure: fixed in the plan, by the raise's option (a): `compareUnits` (kind rank, event index, date, kind); across
  events the order stays as built and is listed beside the proposed rules (B2); C18-3m pins it. Route G2.
- Closure state: owed (by Slice 2's acceptance; reviewed by the next closer).
- Why it escaped: earliest stage impact research (round c5 on C3); a later amendment introduced it (round 5 moved the
  date ahead of the index); method change: when a comparator changes, impact questions ask for every input class whose
  order changes under it, not only whether the existing tests pass.

## R-C1-2
- Identity: C1-2 (M2, MED) · source: red-team C1 · `RAISE-C1-2.md`
- Text: "Slice 3, C5: when several failures fit a receipt, the resolution's shape is unstated and C18-5a's "naming
  both" cannot be observed."
- Truth: confirmed. A reported failure carries no id a `CardSpec` can name (v1 g3 M08; g4 M11); step 3b names no
  attempt; DESIGN's C5 dropped the owner and occurrence `CHANGE.md` C5 stated; the same failure can be seen as an
  attempt and as this email's own claim (g3 M08, coupling 2, observed).
- Relationship: owed (R3; observable acceptance).
- Closure: fixed in the plan: C5's owner, occurrence and names follow the collected attempts alone (one: as today;
  several: owner of kind `owner` on the first's last-held occurrence; none: the receipt's cycle); a reported failure
  contributes its date only, so a duplicate counts once; C18-5a restated in `CardSpec` fields; C18-5c made concrete;
  C18-5d and C18-5e added. Q2 settled by the designer: the card keeps today's shape (no new identity for a reported
  failure), which needs no product decision. Route G2.
- Closure state: owed (Slice 3).
- Why it escaped: earliest stage plan; the evidence was there but not integrated (`CHANGE.md` C5 stated the cycle,
  `DESIGN.md` did not; C18-5a's observation was not checked against `CardSpec`'s fields); method change: each
  acceptance observation names the output field it reads.

## R-C1-3
- Identity: C1-3 (M3, MED) · source: red-team C1 · `RAISE-C1-3.md`
- Text: "Slice 3, C7: the picker card is outside the builder list, so the slice's own stop condition will fire."
- Truth: confirmed. Every `CardSpec` producer is in `decide.ts` and `displace.ts` (v1 g4 M10, enumerated); the picker
  lists the open options only (pinned, `displace.test.ts:98`); its HANDOFF stamps are the attempt's `revision` and the
  offered occurrences' fingerprints; allocation writes alone do not raise the attempt's revision (g4 M11, probe).
- Relationship: owed (R4, DD-23), bounded: the class is enumerated.
- Closure: fixed in the plan: the picker is exempt from C7 with its stamp reason (every engine write ending or moving
  its suspended allocation also writes the attempt; a later lineage of a displaced key is T-X11's); `payment_row`,
  `earlier_open` and `past_due_after_payments` listed as unchanged with reasons; B3 records the picker's stamps;
  C18-7e added. Route G2.
- Closure state: owed (Slice 3).
- Why it escaped: earliest stage plan; the evidence was there but not integrated (the seam-closure table listed
  `displace.ts:85` as a writer, the Seams builder list did not); method change: the plan check compares the Seams
  writer lists with the seam-closure table's writer column.

## R-C1-4
- Identity: C1-4 (M4, MED) · source: red-team C1 · `RAISE-C1-4.md`
- Text: "Slice 1, C18-1b: the expected figure does not prove the moved ended row is read."
- Truth: confirmed. With no expected amount and no balance figure, an ended email row changes what is owed only by
  ending a `settled` entry's settle (v1 g6 M14, table; HANDOFF C4a settle table, g6 M15); what a host lists on a
  successor is unstated (g5 M13); every lineage test gives the successor no payments.
- Relationship: owed (R1; principle 7).
- Closure: fixed in the plan: C18-1b pins the entry's intent `settled`, derives 6000 from HANDOFF C4a's table (the
  ended row left behind would read 0, settled), and states the fixture's host-read reading as H-03's; listed under
  Residual Risks. Route G2.
- Closure state: owed (Slice 1).
- Why it escaped: earliest stage plan; an observed example was promoted (triage 3's probe figure used without pinning
  what makes it discriminate); method change: each acceptance figure states what the unfixed engine would give, and
  that the two differ.

## R-C1-5
- Identity: C1-5 (unverified assumption) · source: red-team C1 · `RAISE-C1-5.md`
- Text: "Rulings D-008 to D-015 are cited as being on `main` ... This workspace's `decisions/DECISIONS.md` ends at
  D-007".
- Truth: refuted as a defect, confirmed as a reading hazard: `git show origin/main:decisions/DECISIONS.md` holds
  D-008 and D-010 to D-015 (commits 3b1a6cb, 8311e0b, f2ff55c, bb0282d, 0677e29); the item branch's copy predates
  them. No code question (QUESTIONS-v1).
- Relationship: supportive (order of authority; no behavior affected).
- Closure: corrected in the plan: every ruling's location is `main` with its commit, and the Rulings bullet says the
  item branch's copy is not the record.
- Closure state: closed by correction.

## R-C1-6
- Identity: C1-6 (unverified assumption) · source: red-team C1 · `RAISE-C1-6.md`
- Text: "The B3 wording ... reads as if `observation.sentAt` must be monotonic."
- Truth: confirmed. `sentAt` is compared once, as text, at `owner.ts:579`; the only instant ordered is `reversedAt ??
  mergedAt` (v1 g7 M17, enumerated); nothing guarantees monotonic instants across calls.
- Relationship: owed (C2's premise, stated for S6).
- Closure: corrected in the plan: B3 names the instants C2 orders (`reversedAt`, `suspendedAt`, `mergedAt`) as the
  ones a committed `now.device` must exceed, and `sentAt` as canonical text only.
- Closure state: closed by correction (reviewed by the next closer).

## R-C1-7
- Identity: C1-7 (unverified assumption) · source: red-team C1 · `RAISE-C1-7.md`
- Text: "The lineage move re-keys allocations and cycle fields only. `PendingManualPayment.occurrence` ... stays on
  the replaced key."
- Truth: confirmed (v1 g5 M12, enumerated over every occurrence-keyed record; scratch run 1, under an assumed host
  read, showed DD-34's exclusion not applied on the successor). Whether a host lists that payment on the successor is
  unstated (g5 M13).
- Relationship: outside: no engine `Change` writes a pending manual payment; the lineage move's other records are
  T-X2's class.
- Closure: filed with T-X2 by the designer (X21; `DESIGN.md` Non-goals names it); its acceptance with T-X2's. Closed
  without a correction to the repair.
- Closure check 1 (`research/CLOSURE-C1-7-1.md`; examined: sha256:d8d4ee8cc7a469d6fa972e9e8f82eaa920b54b45d24c513cc30da5b84c579476
  @ /home/claude/billtap---emailpayments-src=f91b06bc17197723cd85dcfa5470a7666c38262e,
  /home/claude/billtap---emailpayments-design=f91b06bc17197723cd85dcfa5470a7666c38262e): confirmed and expanded (the
  lost exclusion also reaches `pairOf`, which would fail the user's own entry with a later return of the email
  payment, and `resolveCorrection`'s `pairedTo`, which would drop the entry from a failure's candidates); the host half
  unestablished (H-03); none of R1 to R8 left incorrect; money-safe (owed-ward only); unchanged by the plan; already
  named under T-X2. Consistent with the closure: the expansion is added to X21.
- Closure check 2 (`research/CLOSURE-C1-7-2.md`; examined: sha256:8b8953edba00c7812fbf67453a50ea7460b15a2757382bb9eba92f931862b6da
  @ /home/claude/billtap---emailpayments-src=f91b06bc17197723cd85dcfa5470a7666c38262e,
  /home/claude/billtap---emailpayments-design=f91b06bc17197723cd85dcfa5470a7666c38262e): confirmed for the mechanism
  (observed: remaining 0 before the move, 5000 after), host-conditional (H-03 unstated), owed-ward only, pre-existing
  and not worsened, already under T-X2; none of R1 to R8 left incorrect. It names one text gap: whether DD-09's "open
  email state" includes a recorded pending payment (DD-09 (4) treats one only without lineage; the S3 notes' moved
  fields exclude it). The designer's reading: not inside this repair's required behavior; listed with X21 for the
  owner at S3's close. Consistent with the closure.
- Closure check 3 (`research/CLOSURE-C1-7-3.md`; examined: sha256:529a143af906ad0839e8b913d2e24013e0382f58da70b250247188e6350c9c56
  @ /home/claude/billtap---emailpayments-src=f91b06bc17197723cd85dcfa5470a7666c38262e,
  /home/claude/billtap---emailpayments-design=f91b06bc17197723cd85dcfa5470a7666c38262e): confirmed and reproduced
  (remaining 0 before the move, 5000 after), owed-ward only, already named under T-X2, none of R1 to R8 left
  incorrect; it reads DD-09's moved state as the S3 notes define it (allocations and `CycleState` fields), so the
  residual gap is DD-34's on the successor. (It describes today's lineage branch as moving live allocations; the
  plan's C1 moves every allocation, which does not bear on the pending record.) Consistent with the closure.
- Closure check 4 (`research/CLOSURE-C1-7-4.md`; examined: sha256:a87d71c69fc6c6d8685578e0b9ab3282d9666fe2baeb87d95ca42278983d1ffa
  @ /home/claude/billtap---emailpayments-src=f91b06bc17197723cd85dcfa5470a7666c38262e,
  /home/claude/billtap---emailpayments-design=f91b06bc17197723cd85dcfa5470a7666c38262e): partially correct (mechanism
  reproduced; already named under T-X2; none of R1 to R8 left incorrect; the DD-09 reading is the owner's, X21).
  Consistent with the closure.
- Closure check 5 (`research/CLOSURE-C1-7-5.md`; examined: sha256:f0bd97a2289db4c659b6a881b9b8c2c0a5f50cdb93200166ce77cee7c8f8f5c2
  @ /home/claude/billtap---emailpayments-src=f91b06bc17197723cd85dcfa5470a7666c38262e,
  /home/claude/billtap---emailpayments-design=f91b06bc17197723cd85dcfa5470a7666c38262e): partially correct (mechanism
  reproduced, a false "owed" only; already named under T-X2; none of R1 to R8 left incorrect; DD-34, and arguably
  DD-09, stay incorrect only under the host reading H-03 leaves unstated, which is X21's). Consistent with the closure.
  The investigator disclosed reading the first five lines of `CHIPS.md`, outside its roots, and relying on nothing
  from it; the plan copy it was given names X21 in full, so the slip adds nothing it did not hold.
- Closure check 6 (`research/CLOSURE-C1-7-6.md`; examined: sha256:cc93c498c63de400c47e4a528a31a496ea9f0619b55ffa27fd698457a2abe54d
  @ /home/claude/billtap---emailpayments-src=f91b06bc17197723cd85dcfa5470a7666c38262e,
  /home/claude/billtap---emailpayments-design=f91b06bc17197723cd85dcfa5470a7666c38262e): partially correct (mechanism
  reproduced, a false "owed" only, and on a later failure a failed overlay on the user's entry, both already in X21;
  already named under T-X2; none of R1 to R8 left incorrect; DD-34 across a lineage move unmet only under the host
  reading H-03 leaves unstated, X21's). Consistent with the closure.
- Closure state: supportive on digest cc93c498 (the frozen digest).

- Current source reconciliation (2026-12-20): Triage 4 gives the effective ticket disposition with X21/T-X2, preserving DD-34 and the host-following-successor condition. Closure state: supportive by scope ledger; basis `examined: SCOPE 4 @ application=7fede5571de0c24d696acc5c96f7fd839d2dc526`. Earlier investigator digests remain history, not an additional due check. New scope-bearing evidence returns to triage.

## R-C1-8
- Identity: C1-8 (unverified assumption) · source: red-team C1 · `RAISE-C1-8.md`
- Text: "B5 ... I found no reachable path either."
- Truth: refuted by research: two notices of one email can reschedule one payment twice in one call, ending two of
  its allocations at one instant (v1 g7 M18, run S1b, observed); with no live allocation left (derived) C2's tie
  decides by id.
- Relationship: supportive of B5's "not load-bearing": the payment is scheduled and counted on no cycle, so no figure
  changes.
- Closure: corrected in the plan: B5 states the path, the tie's reach and why it is not load-bearing; Residual Risks
  updated.
- Closure state: closed by correction.

## R-C1-9
- Identity: C1-9 (edge case) · source: red-team C1 · `RAISE-C1-9.md`
- Text: "C10's not-settled branch says nothing about a `nothing_due` closure already on the statement's own cycle from
  an older $0.00 statement."
- Truth: confirmed (v1 g6 M16: a $0.00 statement's closure write checks no `closedBy`; the combined view reads a
  closure first; the path needs a return decided covered against the older closure).
- Relationship: owed (R8, D-014 with D-012: the newer $0.00 balance replaces the older figure).
- Closure: fixed in the plan: C10's not-settled branch also lifts an older `nothing_due` closure on its own cycle;
  C18-10g, both reading orders; listed beside D-012 for the owner (B2). Route G2.
- Closure state: owed (Slice 4).
- Why it escaped: earliest stage impact research (round c5 on C10); the question was never asked (the states the
  statement's target already holds); method change: impact questions for a new emission enumerate what its target may
  already hold.

## R-C1-10
- Identity: C1-10 (edge case) · source: red-team C1 · `RAISE-C1-10.md`
- Text: "C4: an undone payment tied by amount together with a user's entry tied by amount (step 4)."
- Truth: confirmed as an unstated case (v1 g3 M07: steps run as a precedence; a user's entry is never consulted
  once any attempt fits).
- Relationship: outside for entries (X8, S6's link design); the plan's statement owed (R3).
- Closure: clarified in the plan: C4's possible matches are email payments; C18-4d pins the entry's exclusion.
- Closure state: closed by correction.

## R-C1-11
- Identity: C1-11 (widener) · source: red-team C1 · `RAISE-C1-11.md`
- Text: "C3's `applyChanges` returns canonical state on every call ... every later reader in a decide call now sees
  records ordered by id text."
- Truth: confirmed as stated; no reader's result depends on it (v1 g2 M06, every order-dependent reader enumerated
  and disposed; M05, no numeric id comparison).
- Relationship: supportive (R2 holds).
- Closure: corrected in the plan: Verified Safe states the enumeration and each reader's disposition.
- Closure state: closed by correction.

## R-C1-12
- Identity: C1-12 (widener) · source: red-team C1 · `RAISE-C1-12.md`; repeats C1-1
- Text: "M1's cross-event reorder is the one behaviour change in Slice 2 that neither the permutation run nor the
  existing suite can see."
- Truth: confirmed (v1 g1 M04).
- Relationship: owed, with C1-1.
- Closure: with R-C1-1: the cross-event reorder is removed; C18-3m pins the built order.
- Closure state: owed (Slice 2).

## Items of review cycle C2 (closer, `07_CYCLES/C2.closer.md`: Good as is)

## R-C2-1
- Identity: C2-1 (observation, premise check requested) · source: closer C2 · `07_CYCLES/C2.closer.md`, "Observation"
- Text: "C9(c) "the same figure read again" may also match a past-due figure from a different email."
- Truth: confirmed against the plan as worded (the stored assertion can come from a past due of the statement's date,
  `decide.ts:939`; today a same-date statement writes its expected amount and minimum due, `decide.ts:887-892`).
- Relationship: owed: the plan as worded dropped a statement's own expected amount and minimum due, which no authority
  requires (D-013 governs the balance figure), changing a later receipt's card (`decide.ts:807-810`).
- Closure: fixed in the plan: C9 (c) suppresses only balance-figure writes; `apply_statement` writes `expected` and
  minimum due as today; C18-9h pins it. With the narrowing, both readings of "the stored figure" give the same result,
  so the design no longer depends on the premise the closer asked about: no premise added.
- Closure state: owed (Slice 4; reviewed by the next closer).

## R-C2-2
- Identity: C2-2 (opportunity) · source: closer C2 · `07_CYCLES/C2.closer.md`, "Opportunity"
- Text: "Add a test that detects C9(c) missing."
- Truth: confirmed that C18-9e passes without C9 (c); in every engine-built state found, C9 (c)'s result equals the
  gate, C9 (a) and C10 composed (an equal date does not fire (a); a closed cycle re-closes with the same closure; a
  reopened one stays reopened through C10), and `set_hold` writes nothing at S3, so no test can tell the clause from
  its absence.
- Relationship: supportive (the behavior D-013 requires is pinned by C18-9e and now C18-9h).
- Closure: declined with that reason.
- Closure state: closed (opportunity).

## Items of review cycle C3 (closer, `07_CYCLES/C3.closer.md`: Good with targeted amendments)

## R-C3-1
- Identity: C3-1 (M1, MED) · source: closer C3 · `RAISE-C3-1.md`
- Text: "Slice 1, case C18-2b (combine's last-held rank)": "One acceptance case cannot observe the change it is meant
  to prove."
- Truth: confirmed (the reviewer's trace: `combine.ts:296-300` ranks a suspended allocation with a live one and
  breaks the tie by id; an accepted attempt's rows never read the rank; array order never reaches the tie).
- Relationship: owed (R6, NOTES A29 (3); the user's instruction to test the spec's requirement).
- Closure: fixed in the plan: C18-2b is a withdrawn attempt run in both array and both id orders, its row asserted on
  the live allocation's cycle; Slice 1's wrong repairs list it. Route G2 for the example; the class (acceptance cases
  that the unchanged engine already satisfies) goes to research round p2 (`GAPS.md`, G1), a method not yet used.
- Round p2's audit (`DIAGNOSIS.md` section 23): every case run against the unchanged engine; eleven cases amended
  (4a, 4b, 9b, 9d, 9f, 9h, 3a, 1b, 2d, 7b, 7c) and five marked guards; the class is closed by enumeration, not by
  example.
- Closure state: owed (Slice 1 for C18-2b; the audited cases with their slices); reviewed by the next closer.
- Why it escaped: earliest stage plan; the evidence was there but not integrated (the case named no lifecycle, and no
  check ran each case against the unchanged engine); the same question as C1-4's (an acceptance observation that does
  not tell the fix from today's code) returning through a different example, and C2-2's opportunity is a third
  member: the method change C1-4 named was applied to its own case, not swept. Method change: an audit of every case
  against the unchanged engine, by a researcher who runs it (round p2), before the next review.

## Items of review cycle C4 (closer, `07_CYCLES/C4.closer.md`: Good with targeted amendments)

## R-C4-1
- Identity: C4-1 (MED) · source: closer C4 · `RAISE-C4-1.md`
- Text: "Slice 3, C4/C5, `resolveReceived` step order": an undone payment tied by amount still outranks a failed
  attempt the receipt names by number, and failures tied by amount.
- Truth: confirmed for the plan as stated in `DESIGN.md` (its C4 line named only a live number match first; `CHANGE.md`
  C4 said the number test runs first but did not say what an ended number match does against an undone amount tie,
  nor what a failure and an undone payment both fitting give); the step facts are `research/REPORT-p2-g3.md` M14.
- Relationship: owed (R3, 03 "Possible match"; 03:153 for the failure's relation).
- Closure: fixed in the plan: Seams states the whole order (number: live, then ended, then undone; amount: live and
  undone, with fitting failures joining an undone-only set; failures; entries; placement) and the result of every
  pair of fits; C18-4e and C18-4f added; the undone-plus-failure naming listed for the owner (B2). Route G2; the class
  (pairs of resolver steps) is closed by enumerating every pair.
- Closure state: owed (Slice 3).
- Why it escaped: earliest stage plan; the evidence was there but not integrated (the step table existed in the
  research, yet the plan stated the change step by step and never the pairs); the same question as C1-10's (two steps
  that both fit one receipt), now the second escape at plan for it. Method change: the resolver's whole order and every
  pair of fits are in the plan as one table.

## R-C4-2
- Identity: C4-2 (MED) · source: closer C4 · `RAISE-C4-2.md`
- Text: "Slice 3, C7, the `askCard` `two_cycles` picker": C7's union would list a cycle the picker does not offer.
- Truth: confirmed (`decide.ts:774-780`: `two_cycles` names the placed attempt; `owner.ts:395-400`: placed only when
  every allocation is reversed, so its last-held allocation is on the cycle it was moved off, which need not be
  offered).
- Relationship: owed (R4 and DD-23 by the answer's reach; the plan's own convention for the displacement picker).
- Closure: fixed in the plan: the picker class (every card whose options are the choices it offers: `two_bills`,
  `several()`'s cards, `two_cycles`, `displaced_payment`, enumerated from research p2 g4 M18) lists exactly its options'
  keys; C18-7f added. Route G2; the class is closed by enumeration.
- Closure state: owed (Slice 3).
- Why it escaped: earliest stage plan; an observed example was promoted (the displacement picker was exempted by name at
  fold C1, not the class of pickers); method change: an exemption names the class and its enumerated members.

## Items of review cycle C5 (closer, `07_CYCLES/C5.closer.md`: Good with targeted amendments)

## R-C5-1
- Identity: C5-1 (MED) · source: closer C5 · `RAISE-C5-1.md`
- Text: "Slice 3, Seams 'A receipt's resolution order' (C5, stage 3 / today's step 3b)": the restated order leaves out
  step 3b's number tie to a reported failure, so a receipt carrying a stored return's number would be tied to nothing
  and could be recorded as a new payment.
- Truth: confirmed (`owner.ts:468-473`: the number route, read with or without a paid amount; the amount route closed
  when both carry a number; `reviewCycle7.test.ts:35-54` pins the case). `CHANGE.md` C5 already said "by the tests
  each uses today"; the Seams restatement written at fold C4 paraphrased the test and dropped the route.
- Relationship: owed (R3, principle 7; 03 "Watch period", "Arrival order never decides").
- Closure: fixed in the plan: Seams now transcribes today's steps with every test's full conditions (T0 to T5) and
  states each stage as a change to named steps; the number route sits in stage 3 where step 3b is today, collected
  with failed attempts by C5 (the reading kept as built for owner and names; X28 chips its rank); C18-5f added;
  `reviewCycle7.test.ts:35-54` under Slice 3 Preserve; `CHANGE.md` C5 states the test in full. Route G2.
- Closure state: owed (Slice 3).
- Why it escaped: earliest stage plan; a test was paraphrased rather than transcribed (the fold that enumerated the
  pairs restated each step from the plan's own model); the same question as C1-10's and C4-1's (the receipt's
  resolution order), its third return. Method change (step 9, a new discovery method): the order is transcribed from
  the source, every condition of every step, and the plan's stages are written as changes to named steps, so nothing
  the plan does not name can drop out.

## Items of re-entry 1 (external review after freeze, `07_CYCLES/C7.external.md`: the build's Slice 2 review)

## R-C7-1
- Identity: C7-1 (P2) · source: the build's Slice 2 blind review, adjudicated "the design is wrong"
  (`../build/C18-S2-ADJ-1.md`) · `RAISE-C7-1.md`
- Text: "Sorting amounts by meaning name makes 'balance' the preferred fallback, so a scheduled notice holds the
  account balance."
- Truth: confirmed (the reviewer's probe and the adjudicator's, on 7fede55 and 8dd04d1: a scheduled notice with no
  `scheduled` amount carrying `[due 10000, balance 50000]` creates a $500 payment, no hold, in both orders; before
  Slice 2 the supply order decided). The plan's own text produces it: amounts sorted by `meaning`, and `anyAmount`
  "unchanged in rule, over canonical order"; the impact list marked the readers that fall back as "holds".
- Relationship: owed (principle 3 and C3's own aim, "readers that choose say what they prefer"; principle 7; 02 "Field
  meaning"). The fallback across meanings itself predates the fix; the alphabetical preference is the plan's.
- Closure: open. E1 A/B enumerate the amount selectors, consumers and written contracts; DIAGNOSIS section 28
  records their contradiction of the candidate before ruling. C3's proposed semantic/display split awaits scope
  triage, impact and amended acceptance; Slice 2 remains its owner.
- Closure state: open.
- Why it escaped: earliest stage impact research; evidence about positional amount consumers was present but not
  integrated into the holds dispositions. Method change: one complete selector/meaning/consumer table and semantic
  expected values for missing-meaning as well as named-meaning cases, independent of permutation equality.

## R-C7-2
- Identity: C7-2 (test gap with its residual risk) · source: the build's Slice 2 blind review, adjudicated "the design
  is wrong" (`../build/C18-S2-ADJ-2.md`) · `RAISE-C7-2.md`
- Text: "the permutation helper does not reorder nested arrays outside the design's key list ... `proposal.inputs.
  context` (calendar, binding views) still records them in the order they were supplied."
- Truth: confirmed (the adjudicator's probe: reversing calendar closures and a binding's `signingDomains` changes no
  decision but changes the recorded `inputs.context`). The plan contradicts itself: its key list names no key for
  these arrays, while Seam closure says the recorded context's arrays are canonical and the Conventions and C18-3a
  permute every supplied array.
- Relationship: owed (principle 3; the plan's own seam closure; the no-spurious-revision argument in Residual Risks).
- Closure: open. E1 C enumerates the 29 context-array paths and the enclosing/verdict arrays, with raw-byte and
  semantic readers. C3's proposed complete membership-list normalization and explicit ordered-sequence boundary
  await triage, impact and amended acceptance; Slice 2 remains its owner.
- Closure state: open.
- Why it escaped: earliest stage impact research; the raw calendar-list fact was present but not integrated, and the
  designed key list was promoted to full recording coverage. Method change: derive the permutation population from
  the recorded type/producer census, account for nested arrays and parent tie serialization, and assert raw context
  equality separately from replay facts.

## Recovery observations, 2026-12-20

The exact fresh text is retained in RAISE-X29/X30/X31/X32-recovery.md; none is attributed to an unavailable original report.

- X31: G4 M11's valid current cached-view/replay divergence. Truth: confirmed by source derivation; relationship: R5; closure: proposed C11/Slice 2, pending scope/impact/gate. Closure state: owed only if scope adopts. Escape: original context captured evaluation state without the candidate snapshot; new proof checks both snapshots and identity.
- X32: G1 M03's payment-settled earlier cycle retains no zero cutoff. Truth: confirmed by source derivation; relationship: D-014/X27; closure: proposed C10 evidence-only path/Slice 4, pending scope/impact/gate. Escape: closure eligibility was reused as retention eligibility; new paired test uses unequal host/payment values and an ordinary-watch control.
- X29: G1 M03 positive-covered balance omission. Truth: source-derived; relationship/closure: scope request, outside current zero-only proposal.
- X30: coordinator's bounded earlier-revision past-due source observation. Truth: individual route reads; complete-class/reach not claimed. Relationship/closure: scope request with exact anchors, no proposed C10 path change.
