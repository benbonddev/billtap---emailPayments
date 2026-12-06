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
- Closure: open; owned by Slices 2 and 3 (C3, C5), acceptance C18-3a to C18-3l and C18-5a to C18-5c; pending the build and the review that clears it.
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
- Closure: open; owned by Slice 3 (C4), acceptance C18-4a to C18-4c; pending the build and the review that clears it.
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
- Closure: open; owned by Slice 3 (C7, with C6 for the credit), acceptance C18-7a to C18-7d and C18-6a to C18-6d; pending the build and the review that clears it.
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
