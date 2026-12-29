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
- Closure: addressed in the candidate by C3's purpose-specific financial selection and receipt-only display/provenance split, Slice 2; C18-3a–3t independently assert semantic results and raw context equality. Triage 4 scope and current-source evidence are applied; Impact and architectural fit checked. A closer and implementation proof remain owed.
- Closure state: owed (Slice 2; addressed means designed, not built or cleared).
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
- Closure: addressed in the candidate by C3's complete membership normalization before parent ties and preserved evidence sequences, Slice 2. E1 C and V6 P30 independently enumerate the 29 current context paths; C11 adds 18 selectionState paths. C18-3a–3t and C18-11f assert raw/codec context equality independently of correct semantic results. Impact and architectural fit checked. A closer and build proof remain owed.
- Closure state: owed (Slice 2; not built or cleared).
- Why it escaped: earliest stage impact research; the raw calendar-list fact was present but not integrated, and the
  designed key list was promoted to full recording coverage. Method change: derive the permutation population from
  the recorded type/producer census, account for nested arrays and parent tie serialization, and assert raw context
  equality separately from replay facts.

## Recovery observations, 2026-12-20

Fresh raise text follows verbatim; it is not attributed to unavailable original
reports. Triage 10 supplies the effective scope dispositions.

## R-X31-recovery

### Text, verbatim

# X31: new recovery research excerpt

Source: researcher 125, REPORT-recovery-r1-g4.md; exact section below. This is fresh evidence, not an original lost report.

### A valid current producer whose cached binding view differs from replay

**Derived, complete source trace; not executed.** Use one active current binding B revision 1, `autoLevel:'auto'`, `statementSeen:false`, `rangeIsWholeBill:true`, no template/directory binding, no demotion/probation. Its host bill has `amount.kind:'varies'`, lastPaid 10,000 cents, one open occurrence O due October 15 with owed/remaining 10,000, complete/certain host capture, and no payments. Start with no expected/settled/balance assertion or closure on O, no attempts/allocations/overlays/pending/reported failures. Verdict is verified/accepted, observation inbox, no copy/set-aside. The only event is index 0, interpretation B/1, with:

- `statement`: effectiveDate October 1, dateMeaning statement, amount 10,000 `due` from **generic** extraction, plainTextAgrees true.
- `received`: effectiveDate October 3, dateMeaning payment, 10,000 `paid` from **locator**, plainTextAgrees true, no identifiers/numbers.

These are one claim of each kind and one payment amount in the receipt, so admission permits them; statement generic amounts are an explicit fact variant, and generic extraction is a Claim amount source (`src/engine/decide.ts:128`; `src/records/records.ts:100`; `src/engine/decide.ts:353`). The binding and host fields are declared production input shapes (`src/engine/types.ts:14`; `src/ports/host.ts:34`).

| Step / identity | State and selection read | Output / visibility / retained context |
| --- | --- | --- |
| Provisional and first main slot | Event primary is statement; one candidate B/1, occurrence O. Candidate captures `view.statementSeen=false`. | Cached units `[0:statement,0:received]`, both carrying that candidate (`src/engine/owner.ts:111`, `src/engine/owner.ts:182`; `src/engine/decide.ts:174`, `src/engine/decide.ts:184`). |
| Proposal 0, `0:statement` | Primary uses cached resolution. Facts amount generic, verified owner one. | `statement/R7.statement`. Generic is not qualifying, so `sets=false`: no expected amount/settlement is installed. It still emits `apply_statement` with October 1 and `update_binding statementSeen:true` (`src/engine/rules.ts:148`; `src/engine/decide.ts:929`, `src/engine/decide.ts:955`, `src/engine/decide.ts:962`). |
| Between units | `applyChanges` changes O's statementDate and replaces the binding object in state with statementSeen true. Candidate object in cached unit remains the old false view. | Latest `state.bindings` differs from `given.owner.res.cand.view` (`src/engine/state.ts:143`, `src/engine/state.ts:220`; `src/engine/decide.ts:178`, `src/engine/decide.ts:550`). |
| Proposal 1, `0:received` | Secondary refinement uses cached Candidate B/1 with false statementSeen plus current state. Receipt resolves new to O; no known payment exists. Cycle has no expected/settled/balance assertion. Variable matching therefore passes the cached false `statementSeen`, uses lastPaid range and rangeIsWholeBill true, producing `match:'in_range_on'`. | Facts: verified_accepted/inbox/current/bound/owner one/certain/agrees; received relation new/source label/paid true/history true/demoted false/match in_range_on. Rule `R9.auto`, outcome auto, result applied; creates accepted attempt+allocation, sets variable settled amount, payment row and silent confirmed effect (`src/engine/decide.ts:558`, `src/engine/owner.ts:519`, `src/engine/decide.ts:313`; `src/engine/relate.ts:203`, `src/engine/relate.ts:227`; `src/engine/rules.ts:191`; `src/engine/decide.ts:761`, `src/engine/decide.ts:806`). |
| Receipt context/serialization | Capture is before receipt changes. It records claimKind received, unitOwner B/1 and full interpretations, **state binding true**, cycle statementDate October 1 and no expected/settled/balance assertion, no attempts yet. It does not record the cached false candidate view. | `inputs.facts.match` is in_range_on. JSON transport preserves these values; `checkFacts` accepts that domain and `decodeDecisionInputs` accepts the shape (`src/engine/decide.ts:588`, `src/engine/decide.ts:1039`, `src/engine/decide.ts:1055`; `src/records/schema.ts:174`; `src/engine/facts.ts:124`; `src/engine/replay.ts:71`). |
| Replay of the serialized receipt context | Resolves event's primary statement from context state; fresh Candidate B/1 has statementSeen true. Chooses received unit; the recorded-owner fallback is not entered because the fresh unit is already single. Secondary receipt refinement uses fresh true view. With no statement-backed amount and variable kind, matchAmount now stops at statementSeen and gives no_basis. | `ask/R9.ask`, with reconstructed facts.match no_basis. Original auto/R9.auto differs. Replay returns the new tuple without comparing stored facts.match or original proposal outputs (`src/engine/replay.ts:46`, `src/engine/replay.ts:51`, `src/engine/replay.ts:63`; `src/engine/relate.ts:213`, `src/engine/relate.ts:220`; `src/engine/rules.ts:199`). |

This trace does not require malformed, already-issued or old-version input. Both kind identity and binding/occurrence identity survive; the unreproduced input distinction is **which binding-view value the cached candidate read**. A disconfirming case was checked: if the first statement has a qualifying amount, it installs expected state, and matchAmount takes its statement-backed branch before testing statementSeen; that case does not establish this divergence. Fixed/unset bills likewise use the remaining branch (`src/engine/decide.ts:950`; `src/engine/relate.ts:213`).

Two source histories can have the same receipt **context** here: start statementSeen false and let the generic statement set it, or start statementSeen true and process the same generic statement. Both retain the true current binding and same per-unit state; the false-view history can have in_range_on while the true-view history has no_basis. Their complete DecisionInputs are still distinguishable by recorded facts.match. Thus I do **not** claim byte-identical full inputs; replay simply ignores the distinguishing recorded fact and reconstructs from the context (`src/engine/decide.ts:962`, `src/engine/decide.ts:1039`; `src/engine/replay.ts:63`).

### Current disposition

- Truth: confirmed, source-derived valid current-producer divergence (G4 M11; Triage 10 checked the branches).
- Relationship: owed, R5 and the original reconstruction contract, with current producer independent of DF-01.
- Closure: Triage 11 keeps C11 fix-now. P31 remains partial on producer coherence. Slice 2 retains the complete supplied EngineState at both points instead of depending on that guarantee. C18-11a–11i cover generic/qualifying statement controls, actual selection and evaluation, exact identities, global-key and absent-key cases and transport. Impact c8 is folded in §35. Scoped gate cleared. A closer and executed proof remain owed.
- Closure state: owed.
- Why it escaped: earliest stage impact research; a coarse recorded-owner identity was treated as complete reconstruction input and the cached candidate value was omitted. Method change: independently enumerate cache/producer/decoder readers, preserve both snapshot points, and assert identity plus values.

## R-X32-recovery

### Text, verbatim

# X32: new recovery research excerpt

Source: researcher 123, REPORT-recovery-r1-g1.md; exact section below. This is fresh evidence, not an original lost report.

### Paired history 3: zero past due and an earlier cycle

Let an eligible template statement at T own a later cycle L and carry zero past_due about earlier K (due<T), normal/minimum target. If K's accepted payment already settles it, the statement loop skips K, so no zero closure/cutoff is retained there (`src/engine/decide.ts:978`). A later tied return E>T reopens by host/expected arithmetic instead of zero-balance coverage (`src/engine/decide.ts:489`). If that return is processed first, K becomes open; then the same statement closes K settled_per_statement/asOf T and masks the known after-T failure via closed precedence (`src/engine/decide.ts:988`, `src/engine/combine.ts:140`). These histories are reachable from an Auto receipt plus a later-cycle statement; no preconstructed invalid allocation is needed (`src/engine/decide.ts:806`, `src/engine/owner.ts:182`).

If K begins open with a partial accepted payment, statement-first writes settled_per_statement; later correction D<=T<E unclose writes zero balance and adds that partial amount back; reverse order writes failure then closes K. Before/on-T corrections converge on zero when statement closes, while first outcomes can differ by whether K was initially closed. Already statement-closed, skipped, closed-redacted and canceled earlier states do not refresh their cutoff for a newer statement because the loop excludes them; an open-redacted/flagged earlier state can be closed if target/provenance/date conditions pass, after which closed precedence returns settled regardless flags (`src/engine/decide.ts:978`, `src/engine/relate.ts:68`, `src/engine/combine.ts:140`). Statement-balance target sends earlier_open cards instead of either zero closure, so these closure histories are excluded for that branch (`src/engine/decide.ts:981`).

An older zero-past-due statement cannot close an open K whose retained R is newer; equal-date is accepted, newer is accepted only when K remains open. Tests demonstrate older zero versus newer positive past due in both orders (`src/engine/__tests__/reviewCycle13.test.ts:48`). A newer positive past-due claim with no post-T payments that cover its figure reopens a previously zero-closed K and stores its explicit balance, without failing any payment (`src/engine/decide.ts:524`, `src/engine/decide.ts:995`). That is a separate supported correction producer from a return.

### Current disposition

- Truth: confirmed, source-derived payment-settled earlier cycle drops zero evidence (G1 M03; Triage 10).
- Relationship: owed, D-014/X27, both orders must preserve the applicable zero cutoff and add-back.
- Closure: addressed by proposed C10b/Slice 4, C18-10b/10o–10s; unequal host/payment values, an ordinary-watch control, three payment representations and all new-path negatives. Impact and architectural fit checked. A closer and execution remain owed.
- Closure state: owed.
- Why it escaped: earliest stage settle; a closure-eligibility condition was reused as an evidence-retention condition, and equal values concealed the missing cutoff. Method change: distinguish matching, retention and closure with separate controls and independently derived amounts.

## R-X29-recovery

### Text, verbatim

# X29: new recovery research excerpt

Source: researcher 123, REPORT-recovery-r1-g1.md; exact section below. This is fresh evidence, not an original lost report.

### Paired history 4: positive balance and correction order

A positive past_due B@T writes a balance only if selected outcome is reopen or alert; a closed cycle not contradicted by that amount ignores it and retains no balance (`src/engine/decide.ts:524`, `src/engine/decide.ts:995`). Thus a source-derived pair of orders must distinguish **retained assertion** from merely received statement:

| State/order | Result and branch |
|---|---|
| Both orders actually retain the same B@T | For unchanged payment amount/date/link/holder, final nonclosed money is the formula matrix above, independent of whether endedOn or balance was written first. Correction-first may emit reopen/alert while statement-first emits correct/reopen based on intermediate coverage (`src/engine/combine.ts:150`, `src/engine/decide.ts:479`). |
| Payment D>T fully covers B, statement first | PastDue contradicts=false, ignores and retains no B. Correction then removes that payment; fallback expected/host owed can govern (`src/engine/decide.ts:524`, `src/engine/rules.ts:146`). |
| Same correction first, then statement | No counted payment remains after T, contradicts B>0. K is open and alert stores B@T; final remaining B plus any applicable pre-T add-back (`src/engine/rules.ts:140`, `src/engine/decide.ts:1001`). |
| Repeated B@T already retained with later counted payments | If not contradicted now, no new assertion write, existing B remains and arithmetic still subtracts later payments. Exact repeat can therefore be a money no-op without a special repeat detector (`src/engine/decide.ts:524`, `src/engine/combine.ts:159`). |
| Different B at same T | Comparison is amount > counted after T, no same-date conflict test. If it alerts/reopens it overwrites stored amount; if ignored, old amount stands (`src/engine/decide.ts:524`, `src/engine/state.ts:153`). |
| Older B | No contradiction/write against newer R (`src/engine/decide.ts:516`). Newer B is still subject to contradiction gate, not unconditional replacement (`src/engine/decide.ts:524`). |

The spec's worked $20 balance, $10 later payment, $50 return example requires retaining that dated balance (`context/specs/BillTap-Email-Payment-Detection/07-BillTap-App-Integration.md:383`). Existing tests pin a $20 assertion after two earlier $50 payments (`src/engine/__tests__/decideStatements.test.ts:227`), statement before/after paid-date contradiction (`:196`, `:210`), and duplicate-ended-allocation single add-back (`src/engine/__tests__/reviewCycle15.test.ts:69`). These do not establish unconditional retention for ignored/noncontradicted statements.

### Current disposition

- Truth: confirmed source-derived positive-covered evidence loss; no execution claim (G1 M03; Triage 10).
- Relationship: unrelated to this repair's bounded dated-zero/own-statement changes; independent positive past_due admission writer, boundary Triage 10 X29.
- Closure: inapplicable to this candidate; T-X29 filed in CHIPS and Non-goals, separate engine/S6 work, P2 unless a higher-severity history is established.
- Closure state: supportive by scope ledger.
- Basis: examined: SCOPE 10 @ application=7fede5571de0c24d696acc5c96f7fd839d2dc526. New evidence returns to scope, not a digest-only check.

## R-X30-recovery

### Text, verbatim

# X30: older-revision past-due scope observation

Source: current coordinator source read, 2026-12-20, application 7fede55; this is a new source observation, not a recovered independent report or reproduced test.

At src/engine/owner.ts:167–187, past_due resolves through resolveStatement without the earlier-revision payment/watch filter used by resolveCorrection at :618–689. At rules.ts:66–68, earlier_sender excludes only roles that are not correction roles; past_due is a correction role. At decide.ts:503–528, the selected past-due cycle's retained balance/counts determine contradiction, with no matching attempt's binding-revision/watch envelope. The written earlier-sender restriction is spec 03's earlier-sender paragraph, also compared in REPORT-recovery-r1-g2.md M05. What scope and owning contract apply to an earlier-revision past-due claim that addresses a later cycle? No repair is proposed in C10 for this path.

### Current disposition

- Truth: confirmed by individual source reads and independent architect check of the specified earlier-sender restriction and current paths; no full history or runtime claim.
- Relationship: unrelated to C10's current-binding failed/returned route; independent past_due authority defect, boundary Triage 10 X30.
- Closure: inapplicable to this candidate; T-X30 filed in CHIPS and Non-goals with the existing 03:133 authority, P2 pending any higher-severity evidence. No owner question is needed to restate that contract.
- Closure state: supportive by scope ledger.
- Basis: examined: SCOPE 10 @ application=7fede5571de0c24d696acc5c96f7fd839d2dc526.

## Historical remediation and future issuance scope reconciliation

Triage 10 C8 excludes only P2 historical external nonunique-context remediation:
exposure: none held (DF-01, 2026-12-07); current malformed-key guards prevent that
old producer shape. Truth: historical shapes are source-demonstrated; relationship:
unrelated to current repair on that population/producer boundary; closure:
inapplicable; supportive, examined: SCOPE 10 @ application=7fede5571de0c24d696acc5c96f7fd839d2dc526.
R-F5 remains owed/preserved as the built C8 fresh guard and C11 valid reconstruction.
X17 is other-layer, still owed and unbuilt at S6; no supportive closure is claimed
for a protection not yet implemented. Its owning obligations are retained in NEXT
and DESIGN B3/Non-goals for the S3 contract handoff.

## C9-1 — exact preservation of synthetic S-14

Verbatim raise: RAISE-C9-1.md, identical to 07_CYCLES/C9.external.md. Re-entry 2, P-8 / C10b.

- Truth: accepted. C8 B7 and Slice 4 preserve S-14's three-change multiset, while C10b requires a fourth write. The adjudicator verified the collision, not a wrong financial total, and proposed no new rule.
- Relationship: directly owed by the existing C10b evidence-only change, a listed assertion and consumer. G2, bounded omission in acceptance. No new mechanism, premise or scope exception.
- Closure: correction in B7, C18-10c/10t and Slice 4. Preserve three original changes and all financial and nonfinancial controls, add the exact dated zero for August and verify applied state. Owed in repair 4 through the independent scenario and test gates. No waiver or claim of implementation clearance.
- Escape: plan · the evidence was there but not integrated · compare every newly required write with exact proposal multisets and explicit no-change assertions as well as reported totals.

## C10-1 — C7 and split payment questions

**Material finding — Medium / contract-tightening**  
**Area:** Slice 3, C7 card occurrence coverage  
**verdict-class:** `minor-local`

- **Verified:** C7 includes only the **last-held occurrence** of each named attempt (`C10.handoff.md:1011–1012`). `lastHeldAllocation` returns one allocation even when several are live (`ep-src/src/engine/allocation.ts:29–60`). The allocation contract permits multiple live allocations whose sum does not exceed the payment (`context/specs/BillTap-Email-Payment-Detection/03-Decisions-and-scheduling.md:16`).
- **Verified:** A correction affects the whole attempt and reverses every unreversed allocation (`ep-src/src/engine/decide.ts:374–385`). Question cards—including `failure_unverified` and `which_payment_failed`—compare occurrence stamps, without the payment-row/picker attempt-revision fallback (`items/FEAT-001/design/08_HANDOFF.md:342–346`).
- **Inferred consequence:** For one accepted $100 attempt allocated $50 to OCT and $50 to NOV, a failure Review card naming that attempt gains only whichever cycle `lastHeldAllocation` selects. Its answer can reverse allocations on both cycles. A subsequent change confined to the omitted cycle therefore escapes the planned card coverage. This leaves R4/F4 unresolved for the accepted split-payment representation; the excluded split-picker amount and scheduled-visibility tickets do not cover this case.
- **Proposed amendment:** Keep C7’s owner and picker exception, but derive a non-picker card’s occurrence coverage from every allocation occurrence its answer can affect, retaining last-held coverage where appropriate for ended attempts. Add a split-attempt regression for Review/Reconcile: both affected cycles must appear once, independently of allocation order and IDs. Preserve C18-7e/7f’s picker exclusions.

- Truth: accepted for the missing cycle in the proposed C7 union against R4. The unguarded answer is a conditional consequence. No implemented S6 answer or actual stale payment is claimed. The fix suggestion needs impact research.
- Relationship: owed P-4/F4, R4, previous C7 fix-now scope. Separate from residual picker amounts, refund answer authority and S6 stamp issuance.
- Closure state: owed. G4 C7a, repair 3 must reopen for the affected work and be proved and reviewed again, retaining its prior counter. Original 7a–7f and group, identity, replay and no-write controls survive.
- Escape: plan · the evidence was there but not integrated · cross every question's projected occurrences with each named attempt's allocation write set, independently of anchor and option assertions.

### C10-1 disposition after Triage 12

Confirmed, owed R4. Triage 12 C7/C7a/F4/C10-1 and c9 G1–G3 with V8 distinguish a whole-attempt correction from placement of one payment. M03-F1 leaves application execution out of the observed claim. C18-7g–7j plus 7a–7f replace the narrow proof in Slice 3. The correction covers the question's occurrence list only. S6 authority, persistence and answer guards remain separate. The prior S-74 concrete assertions transfer, plus a new independently derived split supplement S-78. Closure state: owed by repair 3. C9-1 remains owed by repair 4.

## Gate 159, missing elements 1 and 2

Text verbatim in 05_GATE-3.md (gate d, previously also RETURN.md). Truth: accepted. The question’s explicit host payment list alone does not identify payment targets reached via an attempt. The confirmed discriminator is the gate's cross-key pair. Relationship: P-4, R4, Triage 12 F4/C7, within the existing question producer. Closure state: owed, repair 3. C7b must cover paired host occurrences without adding action authority and must add an independent discriminating proof. Escape: plan · the evidence was there but not integrated · compare every correction write identity including overlay targets against the question set, with an outside-allocation-key control. S6 issuance remains separate.

Gate 159 disposition. Both elements owed in the existing R4, F4, P-4 and C10-1 repair. C7b enumerates all direct and paired payment keys, including the case with no corresponding allocation. C18-7k and 7l, synthetic S-78, prove precedence, projection, implicit pairing and no action enlargement. C7a, earlier proof and outstanding S6 X24 integration survive. No issue is closed without proof.

## C12-1 — correction matching after a second return

Verbatim external review in 07_CYCLES/C12.external.md and RAISE-C12-1.md. P1, C18-S4-REVIEW-1.md F1. The adjudication changes attribution from implementation to design.

- Truth: confirmed against the C11 proposal. Deleting a counted transfer from K can retract a different payment's qualifying date. The fixed set of two returns yields different money. See C18-S4-INV-1.md, C18-S4-DISPOSITION-1.md and C18-S4-ADJ-2.md in ../build/.
- Relationship: owed under product 03, R2, the accepted S-77 counted-date floor and the current-revision amount routes of C10a. It affects repair 4. The exception for arbitrary changes to the host or schedule cannot settle a pure delivery permutation.
- Closure: open. Re-ground the correction mechanism and its consumers. Preserve single-return admission, exact identity and authority boundaries. Compare final counted amounts and remaining money in both orders for host and email payments. Do not infer an answer from a proposed algorithm or from the failing program. The other observed timing controls require discriminating expectations.
- Escape: the single-return and statement-pair tests did not vary delivery of two returns sharing the evidence that set the watch endpoint. Replay of one proposal cannot establish cross-delivery equivalence.

### C12-1, after round v12

- Truth: confirmed and wider. `DIAGNOSIS.md` §43: the class is every state read that lets one applied correction move another's reach. Members beyond the raise: sent-dated, cancelled and earlier-revision corrections through the ordinary watch, split attempts and inferred pairs.
- Closure state: owed by repair 4 through C10c.
- Escape: diagnose · an observed example was promoted to a class · the one-return acceptance cases were read as proof of a stable endpoint. Method change: every proposed rule that reads a projection is run over every order of the writers of that projection before review.

## X35 — receipt and return reading order under C10a

RAISE-X35.md verbatim.

- Truth: confirmed at baa5d7c by three deliveries of one receipt and its return. The pre-C10a engine agreed in all three.
- Relationship: owed under R2 and NOTES A23 (3). Introduced by C10a, repair 4.
- Closure state: owed by C10d, C18-10z, subject to triage 15.
- Escape: impact research · the evidence was there but not integrated · C10a's exclusion list was carried from its own text and never compared with the sites that share the rule. Method change: a rule that moves one of several sites deciding one fact lists every site and its order pair.

## X33 — a returned payment held on two cycles

RAISE-X33.md verbatim. Truth: confirmed on a constructed state. Relationship: unrelated, boundary Triage 14. Closure: inapplicable, `supportive`, examined: SCOPE 14 @ baa5d7c. Non-goals.

## Gate raises 182 and 183, and X42

- 182-1 to 182-4 (05_GATE-5.md) and 183-M1 to M3 (05_GATE-6.md): truth confirmed for each form then proposed. 182-1, 182-3 and 182-4 are met by C10d as narrowed. 182-2 and 183-M1 no longer arise: the end they concern is unchanged (Triage 16). 183-M2 is X39 and 183-M3 is X41.
- X42, the ordinary end: confirmed at f91b06b and baa5d7c. Relationship: unrelated to this repair, boundary Triage 16's C10c row. Closure: ticket, P1, chipped.

## Gate raises 185

- 185-1, the payment floor depends on which payments are stored: confirmed by the coordinator's run. Owed under R2; the form is the owner's, DC-8. Open.
- 185-2, a same-email failure loses its sender's revision: confirmed. Owed by C10d. Open.
- C10c's closure depends on DC-8. X35 stays owed by C10d.

## After DC-8, 2026-12-23

- 185-1: answered by removing the floor. Owed by C10a as amended, C18-10u, 10u2, 10v, 10x, 10y, 10aa.
- 185-2: owed by C10d, C18-10z3 (1). Its mirror, a current return beside an earlier sender's receipt, found by the designer: owed by C10d, C18-10z3 (2).
- C12-1: owed (R2). The fixed figure of 20000 is withdrawn (Triage 17); the figure every order gives is 10000 for the raise's dates.
- C10c: withdrawn with the floor, `supportive`. Its reading and P34 to P36 go to X42.
- X42: ticket, P1, next piece of work, a condition of release (owner). X43: ticket, P2, two forms.
- 185-2 and c12 M06/M09: met by one rule, C10d's test for claims the engine acts on. Owed, C18-10z3. The earlier-revision flag is withdrawn.
- X44 to X48 (c12): confirmed, older than this repair, unrelated. Tickets, chipped.
- 190-1, a stored decision cannot repeat the acted-on test: confirmed on the designer's build, owed by C11 as amended and C10d, C18-10z3 (5). 190-2, the guarantee's cycle: confirmed, older; the statement is corrected and the case is X42 (f).
- One return for two payments between the ends, found by the designer: owed by C10d, C18-10z3 (7). Inside the ordinary end it is X48.
- 191-M1, S6's set of known failures: confirmed, owed by B3 and C10d, C18-10z3 (9) and (10). 191-N1: owed, C18-10z3 (11). 191-N2: confirmed, older, X42 (g).
- Triage 18's points 1 to 4: folded; owed by B3 and C10d, C18-10z3 (9) to (12). X42's acceptance is restated as results.
- 193-1, the receipt side of the one-email rule: confirmed, owed by C10d, C18-10z3 (2). Notes 1 and 3 folded, (13). Note 2: X43, fifth form.
- Gate 194 cleared the approach. Notes 1 and 2 to X42's acceptance; note 3 to B3.
- C13-1 (RAISE-C13-1.md): confirmed by run and REPORT-v13 M01. Owed (R1, 03:21), C10d, C18-10z3 (14). C13-2 (RAISE-C13-2.md): confirmed by run and M05, M06, M08. Owed (R2), C10d, C18-10z.
- Code review 2 of Slice 4 (`../build/C18-S4-REVIEW-2.md`), ruled by adjudication 3 (`../build/C18-S4-ADJ-3.md`). S4R2-F2: confirmed, the design was wrong; owed (R1, 03 "An ambiguous failure"), C10d (i), C18-10z4 (1) to (4), (7); its several-email forms to X42. S4R2-F3: confirmed; the one-email form past the ordinary end owed, C10d (ii), 10z4 (5), (6); the rest to X43. S4R2-F1: confirmed, older, X39 widened. S4R2-F4: X42 (a). S4R2-F5: X43. S4R2-F6: confirmed, older, X51.
- C15-1 (High), C15-2, C15-3 (RAISE-C15-1 to -3): confirmed on the trial build of C10d (i) and (ii) and by REPORT-v14 (M14, M15, M16, M17, M18). Owed (R1, R2), C10d's lone-pair rule, C18-10z4 (1) to (12). The conditions (i) and (ii) are withdrawn.
- V14-7 (REPORT-v14, finding 7), a mismatched receipt kept in silence: confirmed, older, widened by C10d. Owed (05 MN-45, NOTES A11), C10e, C18-10z4 (13).
- C16-1, C16-2 (07_CYCLES/C16.closer.md): confirmed in source. Owed: C10e's card, B3's wording, C18-10z4 (13); C10d's guarantee, Residual Risks, B2, C18-10z4 (15). C16's optional narrowing is declined: it adds a second test to the count for a rare email, and X42 owns the figure.
- C17-1 (High, RAISE-C17-1): confirmed on the trial build and by REPORT-v15. Owed (R1), C10d's lone-pair rule without exceptions, C18-10z4 (14); C18-10z3 (13) changes. The count by amount or number is withdrawn.
- C18-1 (High, RAISE-C18-1): confirmed on the trial build (split-email-sweep.cjs) and by REPORT-v16. Owed (R1, R2), C10d: the lone-pair rule does not reach `reportedFailures`, C18-10z4 (11), (16). C15-3 case A is settled as X42's, stated in Residual Risks and pinned.
- Triage 19 (SCOPE.md): every raise since the adjudication is answered by the present design or ticketed. X52 closed `supportive`, settled on 03:157. X53 merged into X48. X43 gains its eighth form, X42 the figures of C15-2, C15-3 case A, C16-2 and the two-payment form.
- C19-1 (High), C19-2 (Medium) (RAISE-C19-1, -2): confirmed by run (closer-19-rows.cjs, layout-sweep.cjs) and by REPORT-v17. Owed (R1, R2; MN-45, 03:34), C10d's per-claim set, C10e's set-aside, C18-10z4 (13), (17).
- C20-1, C20-2 (07_CYCLES/C20.closer.md): confirmed; C20-1 by run (lone-pair-sweep.cjs with SECOND=.3). Owed: C10d's count over readings, C18-10z4 (18); C18-10z4 (13) corrected.
- C21-1 (07_CYCLES/C21.closer.md): confirmed by run (second-reading-rows.cjs). Owed: C10d's compared fields; C18-10z3 (4) with another locator; C18-10z4 (18) with a number in one reading only.
- C22-1 (07_CYCLES/C22.closer.md): confirmed by run (scheduled-beside-rows.cjs). Owed: C10d's scheduled-payment condition in three readers; C18-10z4 (21); X42 (h); two Residual Risks.
- C23-1 (07_CYCLES/C23.closer.md): confirmed by run (scheduled-on-record-rows.cjs), folded narrower than proposed for ended payments. Owed: C10d's condition on record; C18-10z4 (22); one Residual Risk.
- C24-1, High (RAISE-C24-1; research/REPORT-v18.md M02, M04, M09, M10): confirmed. The C23 fold chose the scheduled payment where two fitted. Owed: C10d's condition, on the claim's own date; C18-10z4 (22).
- C24-2 (RAISE-C24-2; REPORT-v18 M09, M11): confirmed by run, and one form wider: the notice in the failure's own email with another date. Owed: C18-10z4 (23), an Interleaving row, Residual Risks, X42 (i), (j).
- C25-1, High (RAISE-C25-1), with C23-1 and C24-1: settled by Triage 20 (03 Outcomes rule 6, 03:158). No condition for a scheduled payment in the stored-payment reader; no code owed there. Owed: C18-10z4 (21), (22), (23) as rewritten.
- C22-1: its one-email form stands, C10d. Its stored form is withdrawn (Triage 20): it gave back a silent false "paid" on D-014's dates. X42 (i).
- I1-1 (P1, `../build/C18-INTEGRATED-REVIEW-1.md`; adjudication 5): the design was wrong. Owed (R1, R2; 05 MN-04): C12, Slice 5, C18-12; D-016.
- I1-2 (P1), I1-3 (P2), I1-4 (P3): the design holds. X28 widened to P1 and X55, both to be fixed inside S3 before cycle 19; T-X2 (b).
- c13 (research/IMPACT-c13.md): M02, a bill with no amount or an estimate: the rule's first form read a false "paid". Owed: C12's "known amount", C18-12 (17). M08's F-closed split is X55's cause seen from the own cycle; added there. M13 is partial (the test list by file); accepted, since the whole suite passes unchanged on the trial build.
- 225-1, 225-2, 225-3 (05_GATE-11.md): confirmed by run (evidence/v12/c12/gate13.js). Owed: C12's order for a known amount, the own statement's amount in the closure test, `unset` read as fixed, the required `amountKind`; C18-12 (17).
- 226-1, 226-2 and notes 1, 2 (05_GATE-12.md): confirmed by run (evidence/v12/c12/sweepo.js: 715 order-dependent cases on the form it read, 0 on the form folded). Owed: the late own statement's amount and minimum, an assumed amount passed over; C18-12 (21) to (23).
- Triage 21 (STOP-18): C12, 226-1, 226-2 and both notes `fix-now`, its two changes folded; owed C18-12 (21) as extended. X28 P1 and X55 P2 tickets inside S3. X56 new, P2.
- 228-1, 228-2 and its notes (05_GATE-13.md): confirmed by run (evidence/v12/c12/gate228.js). Owed: C12's order over statements and the figures' date; C18-12 (17), (21) as changed; codec cases; impact round c14.
- c14 (research/IMPACT-c14.md): M17's repeat over the user's amount: owed, C18-12 (21). M08 moves: covered by `redate`. M12, M15 attribution: S6 obligation, B3. M05, M17 same-date and undated $0.00: X56 (c), (d). M03's pick: X57, P3. The questioner's seven wording points are answered in C12's text; its two product questions: 03:108 settles the user's amount; the larger of one date is D-016's, listed for the owner.
- 231-1, 231-2, 231-3 (05_GATE-14.md): confirmed by run. Owed: `shownOwed`, `note_owed`, step 5 on each figure shown; C18-12 (24) to (26); a supplement to S-28; impact round c15.
- c15 (research/IMPACT-c15.md): M11 moves and M01's exits: folded in C12 and C12c. M18: the revision cost, stated. M13, M10: S6 obligations, B3. M09 H8: X56 (a). M03: X58, P2. M02: X57. M01, redacted: X59, P3. M09's reading of D-016 as two clauses that disagree: D-016 now states one formula. M06's split allocation: no producer builds one; left with X33's obligation.
- 234-1, 234-2 and its notes (05_GATE-15.md): confirmed by run. Owed: C12 as changed; C18-12 (25), (27), (28). The restated remainder is a stated limit and X60.
- 235-1, 235-2 and its notes (05_GATE-16.md): confirmed by run. Owed: C12 as changed; C18-12 (29) to (31). X55 gains a form.
- Triage 22 (STOP-19): 234-1, 234-2, 235-1, 235-2, C12, C12b, C12c `fix-now`, answered by the text; wording folded. X28, X56 (a) and X60 P1, inside S3 before cycle 19's reviewer. X55, X56 (b) to (d) and X58 P2, cycle 19.
- Gate 237 (05_GATE.md): cleared. Its notes 1 to 6 folded: "late" defined, C18-12 (32) and (33), B3, X55.
- C27-1 (Medium, `07_CYCLES/C27.closer.md`): confirmed by run. Owed: C12 as amended; C18-12 (29). The orders that reach a positive balance first are X56 (a).
- C28 (`07_CYCLES/C28.closer.md`): good as is on digest bc518316, which lacked C18-12 (29)'s second case. No raise. Its observation on a shown figure's decision: answered in B3.
- C29-1 (High, `07_CYCLES/C29.closer.md`; research v19): confirmed by run. Owed: C12's closure rule; C18-12 (15) as changed, (34). X61 is new.
- C30-1 (High, `07_CYCLES/C30.closer.md`; research v20): confirmed by run. Owed: C12's sentence on the newest figure, `ownStated`; C18-12 (25) and (29) as changed, (35) to (38); a supplement to S-75 G. X60, X56 (a) and (b) are answered by the same rule.
- Gate 248: incomplete, one element (MN-01), folded; notes to X62 and X55. X28: C13, C18-13, Slice 6.
- Gate 251: incomplete, two elements of text; folded. Owed: C18-12 (42). Notes: C13's card under rule 2, C13's cost, C29 in D-016.
- Gate 252: cleared. Notes folded: stage 3 read whole under C13 rule 2; two notices.
- C31-1 (High, `07_CYCLES/C31.closer.md`): confirmed by run. Owed: C12's paragraph on what a statement's amount leaves; C18-12 (27) as changed, (43).
- Gate 254: incomplete; findings 1 to 5 folded. Owed: C18-12 (43) as extended, (27) and (35) as changed.
- Gate 255: incomplete; findings 1 to 3 folded. Owed: C18-12 (40), (44), (36) and (38) as changed.
- Gate 256: incomplete; M1 to M3 folded. Owed: C18-12 (45).
- Gate 257: incomplete (24/24, the last); ME-1 and ME-2 folded, N1 to N4 folded. Owed: C18-12 (46). Not yet judged by a fresh reader: STOP-20.
- Triage 23 (258): C12 kept, in a smaller form; N1, N2, N5, N6 new and unstated in the text as folded. C12's present text is withdrawn from the next check. Waiting for DC-14.
- DC-14: C12 rewritten (D-016 rewritten, D-017 new). Owed: C18-12 (1) to (51), X61's row (51). Impact round c18, then gate 259+.
- Impact round c18: folded; no change to the rule. 23 missions, none partial.
- Gate 261: incomplete (25/30). ME-1 to ME-6 and N1 to N5 folded. Owed: C18-12 (52) to (54), and (45) and (47) as changed; impact round c19 on the stored answer before the closing review; the Experience doc's wording and 07's card table (N5: D-017, Phase 2).
- Gate 262: incomplete (26/30). Elements 1 to 5 and the wording folded; every false "paid" left in the drawn histories is matched to a named limit. Owed: C18-12 (52) to (54) as extended, (43) and (45) as changed; S-76 P-after's supplement.
- Gate 263: incomplete (27/30). M1 is the text's (the trial gave its figures); M2 to M5 folded; M6 a limit put to the owner (DC-15, X63); F1 to F9 folded. Owed: C18-12 (55), and (53) as changed.
- Gate 264: incomplete (28/30). Elements 1 to 3 and the nine wording points folded. Owed: C18-12 (56), and (43), (47) and (54) as changed; c19 with `observation.sentOn`.
- Gate 265: incomplete (29/30). One element, an overpayment the next bill used. With it the owner's answer to DC-15: ask, for a refund; and the standard for what may stay a limit (OWNER-2026-12-25b.md). Both are rule 12 now, X63 with them. F2 and F6 change the rule (a return two statements had; a repeated amount is a reminder), F1, F3 and F8 are limits, F4 and F5 wording, F7 in B2. The owner's breakdown (`FALSE-PAID-2026-12-25.md`) changed four more things: rule 1 for a payment before the first statement, rule 6 for a payment larger than BillTap's amount, rule 9 for a $0.00, and what a notice counts. Owed: C18-12 (57) to (59), and (36), (38), (53) to (56) as changed; supplements for the 45 credit rows and S-76's strict earlier due; c19 with `credits`, `note_credit` and `creditUses`.
- Gate 266: incomplete (30/32). Elements 1 to 7, both limits it disagreed with and the wording folded: rule 12 rewritten and split (12, a refund; 13, a later bill), rule 10 without its exception, rules 1, 2, 4 and 6 and the notice sentence sharpened, and a closure that falls whenever its $0.00 no longer holds. Owed: C18-12 (60), and (27), (35), (51) and (58) as changed; a sixth supplement, S-78-T's K-missing; c19 with `refunds`, `laterBills` and `closuresThatFall`.
- Gate 267: incomplete (31/32). M1 to M4 and points 1 to 4 and 6 folded: rule 13 for any lower next bill and for an earlier month, the notice sentence, a refund two bills could own, "Still paid", rule 10. Owed: C18-12 (61), and (58) and (60) as changed; supplements for 47 credit rows (S-74 J's two are new) and for S-81 (2) and S-82 (1); c19 with `otherBills`, `shared` and `answered`. For the owner at approval, by name: a return dated on or before a $0.00 is in it (03:161).
- Before gate 268, from my own draw (§106): rule 14, money recorded on one month that paid another; it takes in gate 267's M2. Owed: (61) as extended.
- Gate 268: incomplete (32/32, the last); elements 1 to 3 not folded, notes 1 to 3 open. Owed: whatever the owner chooses at STOP-21, with these three histories as rows.
- Triage 24: element 1 and 2 `fix-now` through a new rule 13, element 3 `fix-now` by one clause; C12 as a whole `owner` (DC-16). Not folded.
- DC-16: answered, Ask, without the five-day exception. Gate 268's elements 1 to 3 folded (DIAGNOSIS 109); notes 1 (X55 is the next repair, not an accepted limit), 2 and 3 fall away with the old rule 13. Owed: C18-12 (62) and the rows it changes.
- Gate 270 (33/36): incomplete, four elements, all folded by the stopping rule: three conditions taken out of rule 13, one five-day allowance added to rule 14 (DIAGNOSIS 110). Gate 271 (34/36) reads the result.
- Gate 271 (34/36): incomplete, three elements outside rule 13: an exception taken out of rule 1, the card's two conditions made one, a limit's wording. Folded with notes 1 to 7 (DIAGNOSIS 111). Gate 272 (35/36) reads the result. For the owner at approval, by name: money recorded on this month that paid an older one.
- Gate 272 (35/36): incomplete, four elements: two in rule 13 (from when), one in the card, one limit's wording. Folded with notes 1 and 3 to 8 (DIAGNOSIS 112); note 2 is answered by the rule's own words (a payment recorded). One re-gate is left (36/36).
- Gate 273 (36/36, the last): incomplete, two elements and five notes, folded (DIAGNOSIS 113). STOP-22.
- Triage 25: C12 `owner` (DC-17: go on without another re-gate, or two more, or stop). Four edits folded (DIAGNOSIS 114). New ticket to draft, proposed P2: a fee named in a failed or returned payment's own email is read and dropped (02:215, 02:237); it belongs to the email reader. File it at the merge with the other X-tickets.
- DC-17: answered, go on, with a one-time waiver for C12 of a cleared scoped gate before the final review. No limit moves. The final review answers six points by name (OWNER-2026-12-26b.md).
- Impact round c19 (275, 276): one obligation on S6 (the reach of a bill's read), one sentence (the question looks at every month), eleven points of the change list answered. From the owner's sixth point: a repeated amount is a reminder only where its email prints no statement date (DIAGNOSIS 115). Owed: C18-12 (67), and (36), (54) and (57) as changed; the counts taken again; C32 reads it by name.
- From the owner's fourth point (DIAGNOSIS 115): 29 of the 119 overstated balances came from the trial build, which kept an older $0.00 above a newer statement with only a due date. Rule 9 says so now in so many words. Owed: (67) as extended; the evidence patch and every count on the corrected trial.
- C32 (`07_CYCLES/C32.closer.md`): good with targeted amendments, minor-local. F1 (High), F2 (High), F3, F4, F5: all confirmed by run and folded (DIAGNOSIS 116). Owed: C18-12 (9), (36), (41), (43), (44), (50), (54), (60), (62), (66) and (67) as changed; the counts again; a fresh closer, C33. For later, a ticket: ask once, at a skip, whether that month was paid some other way (S6; the review's better cure for limit 3).
Own check after C32, 2026-12-27 (§117): a payment after a past-due notice comes off it, as 07:383 has it, unless something was owed before and it explains the notice or is more than it. Escape: the row that restates the spec's own example was never run.
Closing review C33 folded, 2026-12-27 (§118): a reminder settles nothing; a return counts in one figure alone; money an older month took is read whatever the fee, under a later $0.00, and by that month's own figure. Escape: my histories judged each month by itself and drew what BillTap can't know; none drew accounts with nothing hidden and compared the sum. `accounts-in-full` does.
- C34 (`07_CYCLES/C34.closer.md`): good with targeted amendments, minor-local. F1 (High), F2 (High), F3, F5, F6: confirmed by run and folded; F4 (Medium): as built, a stated limit and X64; F1 and F2 one step wider (DIAGNOSIS 119). Owed: C18-12 (69); the counts again; a fresh closer, C35 (one more, C36, is left). For the owner by name: X64 and X65, each proposed as required before release.
- C35 (`07_CYCLES/C35.closer.md`): good with targeted amendments, minor-local. F1 (High): confirmed by run and folded, in the rule and in what the card asks. F2 (Medium): both forms ask now, and the limit is narrower and said truly (DIAGNOSIS 120). Four corrections of the owner's page. The designer's own accounts then found four more ways to lose an open question; folded in rule 14 (DIAGNOSIS 120). Done: C18-12 (70), (63), (64); the counts again. Owed: a fresh closer, C36, the last.
- C36 (`07_CYCLES/C36.closer.md`): good with targeted amendments, minor-local. F1 (High), F2 (High): confirmed by run, as built, outside C12; proposed as limits by name and tickets that block the release (X66, X67). F3 (Medium): confirmed by run in all three forms; proposed for X55's repair (X68). The cycles were used up, 36 of 36, and the owner decided (STOP-23, DC-18): not limits; X66 and X67 block the release, X68 goes into X55 before S3 closes, two more cycles. Folded as words only: "Known defects, not limits" (DIAGNOSIS 121). Owed: a fresh closer, C37 (one more, C38, is left).
- C37 (`07_CYCLES/C37.closer.md`): good with targeted amendments, minor-local. F1, F2, F3 (Medium): confirmed by run, all outside C12's rules; folded as words, tickets (X71, X72; X67 to X70 wider) and the gate. The class was then listed by a program (DIAGNOSIS 122). Owed: a fresh closer, C38, the last. For the owner by name: X71 and X72 too.
- C38 (`07_CYCLES/C38.closer.md`): good with targeted amendments, minor-local. F1 (High), F2, F3, F4 (Medium): confirmed by run. F1 is new with C12; F3 is rule 14's; F2 and F4 widen X71 and X72. The cycles are used up, 38 of 38 (STOP-24). All four are folded (DIAGNOSIS 123). Owed: the counts on this form; a fresh closer, C39, if the owner raises the cycles.
