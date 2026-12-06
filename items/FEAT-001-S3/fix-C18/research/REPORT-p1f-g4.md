# Report for dispatch 11-plan2-p1f-g4 (missions 1 to 3)

Revision read: `/home/claude/billtap---emailpayments-src` at `f91b06bc17197723cd85dcfa5470a7666c38262e` (matches `CONTEXT.md`). No code was run. This report covers **specified** behavior only. The only code lines I touched are in a pointer under mission 1.

Abbreviations:
- HANDOFF = `/home/claude/billtap---emailpayments-design/FEAT-001-design-08_HANDOFF.md`
- DEC = `.../FEAT-001-design-04_DECISIONS.md`
- NOTES = `.../FEAT-001-S3-DESIGN-NOTES.md`
- spec 01/03/04/05/07 = `/home/claude/billtap---emailpayments-src/context/specs/BillTap-Email-Payment-Detection/0N-*.md`. These are read-only context, cited because missions 2 and 3 do not exclude them.

Status of the design files:
- HANDOFF header (HANDOFF:1-8): `design_revision: 17`, `approval: review-cleared — awaiting approval`.
- NOTES:3-5 says its choices are "not a change to a contract, unless it says 'addition' or 'exception'; those are ruled on at the slice's close."

---

## Mission 1: stored `Card` record, and the keys of `cycleRevisions` and `hostFingerprints`

### Answer

**Where the fields are defined.** One row: HANDOFF:201 (C2 "Records", part E, evidence store). Its field list:
- `kind` (07's card list), `decisionId`, `decisionRevision`, `billIds`, `occurrences`.
- `cycleRevisions Record<OccurrenceKey, number>`, "post-commit values, DD-23".
- `hostFingerprints Record<OccurrenceKey, string>`, "from the same host read that supplied the card's amount".
- `attemptRevision?` ("picker and payment-row cards"), `bindingRevision?`.
- `actions CardAction['kind'][]`, `state 'open'|'answered'|'stale'`, `wording {reasonCode, params}`.
- Only `attemptRevision?` and `bindingRevision?` are marked optional. No types are given for `occurrences` or `billIds`.

**Related definitions.**
- `OccurrenceKey = string`, "BillTap's opaque occurrence identifier, stored as-is (P-1)" (HANDOFF:141). P-1 (DEC:60): unchanged by amount edits, deferral and one-time reschedules. After an anchor or frequency edit, past occurrences keep theirs and upcoming ones are re-keyed with no lineage link.
- The public `Card` (HANDOFF:690-696, C7) is a different shape: `token, kind, billIds, occurrences: OccurrenceKey[], actions, amountCents?, paidOn?, verified, link, priority, wording`. It has no stamp fields.
- DD-13 (DEC:88): a token "names a card record, and the record carries the decision ID and revision, the email revision and the binding revision it showed". C2's Card row has no email-revision field.

**`cycleRevisions` keys.**
- Key: an `OccurrenceKey`. Value: the post-commit `CycleState.cycleRevision` (HANDOFF:209).
- DD-23 (DEC:98): "Cards store the decision ID and revision, the post-commit `cycleRevision` of each occurrence they show (stamped by the wrapper after revisions are computed), and the binding revision; a card is stale exactly when one of those moved".
- `cycleRevision` is raised per C3a (HANDOFF:274-293):
  - by money, holds and closures of that cycle;
  - by a binding sender change, pause or settings change, on every open occurrence of the bill.
  - Question cards do not raise it: "Decision or Card that only asks, notices or reviews | yes | no | a new question never stales another card" (HANDOFF:293).
- Writer: the store finalizer (HANDOFF:316-323). It "stamps every card written in the transaction with the post-commit revisions; and marks `stale` every open card whose stamps moved. It never creates or re-stamps a card on its own." DEC:127 (DD-26 clarified) says the same.
- Reader: `act` step 3 (HANDOFF:325-340). The stale reason is `sender_changed` if the binding revision moved, else `cycle_changed` "if a cycle revision or host fingerprint moved", else `decision_changed`.

**`hostFingerprints` keys.**
- Key: an `OccurrenceKey`. Value: the host's full occurrence fingerprint (H-02 at HANDOFF:1119; DEC:138 DD-36), "from the same host read that supplied the card's amount".
- Use: an `i_paid` amount "and its `expectedFingerprint` both come from the host read stamped on the card (DD-25)" (HANDOFF:348-349).
- Each map has one definitional sentence (HANDOFF:201). Every other mention is about when they are compared.

**Stamps compared per card kind** (HANDOFF:342-347, the only such statement):
- Questions: `ask, early_payment, receipt_after_return, two_cycles, two_bills, partial, card_below_balance, receipt_differs, another_payment_email, autopay_unconfirmed, re_ask, earlier_open, failure_unverified, reopened_after_delete, which_payment_failed, past_due_after_payments, refund_matches, catch_up_row, payment_refused` compare decision revision, `cycleRevisions`, `hostFingerprints` and binding revision.
- `passive_receipt` and `payment_row` compare the attempt's `revision` only.
- `displaced_payment` compares the attempt's `revision` and `hostFingerprints` of the offered occurrences.
- `offer_assume_autopay` and `offer_usual_range` compare binding revision only.

### Must `occurrences` and the stamp keys be equal sets?

**The design does not say, in either direction.** What the text does say:
1. DD-23's phrase "each occurrence they show" (DEC:98) points at `Card.occurrences` and suggests `cycleRevisions` keys equal the shown occurrences. This is a reading of one phrase, for the stamping kinds only (reach: derived).
2. `hostFingerprints` is described by its source (HANDOFF:201), not by a key rule. For the picker it is "`hostFingerprints` of the offered occurrences" (HANDOFF:346). "Offered" means "the bill's open occurrences" (NOTES:428-429; DEC:84: "each open occurrence of the bill that the picker offers").
3. Kinds that compare fewer stamps (`passive_receipt`, `payment_row`, the two offers) leave unstated what their stamp maps hold. Neither map is marked optional in C2.
4. The displaced picker's own occurrence is, by definition, "absent from a watch read" (DEC:84), so it cannot have a fingerprint. The design does not say whether the picker's `Card.occurrences` holds the displaced key (the subject's `occurrence`, HANDOFF:200), the offered keys, or both.
5. For multi-candidate cards (`two_bills`, `two_cycles`), spec 07:351 (context) says the commit guard covers "the owner and every other candidate". The design's stamp text does not repeat this for `Card.hostFingerprints`.
6. What a stamp holds for an occurrence with no `CycleState` is not stated.

Reach: observed. Every hit of the searched terms was read. This is not a sentence-by-sentence enumeration of three large documents.

**Pointer outside the mission boundary** (I did not trace whether the code enforces any key relation):
- `context/CONTRACTS.md:104` mentions `CardRecord`.
- `context/CONTRACTS.md:140-141`: "the finalizer may only stamp cards written in the commit, mark open cards stale, and set a cycle's plan fields".
- `src/records/records.ts:155` has `cycleRevisions: dict(int), hostFingerprints: dict(str)`.
- `src/store/kernel.ts:317-329` is where stamping is applied.

**Contradictions and disconfirming cases.**
- DD-23's original text (DEC:98) says the finalizer "supersedes any open card made stale ... with a fresh one". DD-26 clarified (DEC:127) and HANDOFF:321-323 say it never creates or re-stamps a card. The later ruling and HANDOFF agree; DEC:98 was not edited.
- DD-13 names an email-revision stamp; neither the C2 Card row nor the HANDOFF:342-347 table has one.

**Coverage line.**
- Searched `cycleRevisions|hostFingerprints|stamp|OccurrenceKey|per-occurrence|occurrences|fingerprint|Card` in the three design files; `fingerprint|card|stamp|revision` in spec 04 and in `context/{CONTRACTS,SCOPE,HOST-REFERENCE,SETUP}.md`.
- Read: HANDOFF:184-232, 274-362, 396-440, 455-500, 656-760, 1119; DEC:84-105, 123-127, 138; NOTES:371-431.
- Not read: HANDOFF C5 and C8-C11 beyond grep hits; NOTES §1-§4.

**Surprise.** The displaced picker is the one card the design says compares `hostFingerprints` without `cycleRevisions`, although the occurrence it concerns is missing from the host read.

---

## Mission 2: `displaced_payment` `pick` and `reject` (DD-09)

### Where it is specified
- Only in the design: DD-09 (DEC:84); DD-22 (DEC:97); HANDOFF:200 (Decision subject `{kind:'cycle', occurrence, prompt:'displaced_payment', attemptId}`, "one picker per suspended payment"); HANDOFF:342-347, 460-480, 751-752, 857, 1007-1008, 1038-1039, 1163, 1170; NOTES:413, 419-431 (§7), 485-488 (A6), 533-538 (A12), 685-691 (A26).
- The context spec has no `displaced_payment` card. Greps for `displaced_payment|needsPlacing|displace` over `context/` return nothing. Spec 07:225-226 defines `pick` ("bill or cycle picker") and `reject` ("Not this", "Neither", "None of these"). Its button table (07:262) has "Two open cycles; two bills" and nothing for displacement.
- DEC:107-115 lists "the `replaces` lineage, the displacement rule and the `needsPlacing` prompt | DD-09" under "Departures from the spec's suggested means".

### The card
- Actions `pick`, `reject`; priority medium (NOTES:413). Wording "Which cycle is this $X payment for?" (DEC:84).
- It offers the bill's open occurrences (NOTES:428-429), including a displaced key that has returned (DEC:84 clause 6; HANDOFF:470-472).

### State at displacement time (what the picker answers)
Per DEC:84 clauses 1-3 and HANDOFF:464-479:
- Live allocations of accepted payments are suspended (`Allocation.suspendedAt`, HANDOFF:198): kept, counted on no cycle, never reversed. The payment stays accepted and shows as `needsPlacing` on each open occurrence the picker offers.
- The displaced cycle's settled amount, balance assertion, closure and holds "stay in the kept ledger attached to that key, counted nowhere, and are never moved to another key". Holds end.
- `CycleState.displacedAt` is set (HANDOFF:209). NOTES:485-486 says the first picker of an occurrence carries `end_hold` and `set_displaced`.

### `pick`: specified writes
The design's whole statement of the answer is DD-09 clause 2 (DEC:84). The picker's "answer re-allocates it under the matching rules of the chosen cycle, never by Auto". HANDOFF:477-478 repeats it.

Clause 6 adds: "suspension ends only by the user's picker answer or by lineage" (HANDOFF:470-472 says the same, adding that the answer "may choose the returned key").

Derived consequences (reach: derived):
- **Allocations.**
  - Those of the card's `attemptId` move from suspended to counted on the chosen occurrence.
  - The record mechanics are not stated. C2's `Allocation` is `occurrence, amountCents, reversedAt?, suspendedAt?, mergedAt?`, and "a live allocation has none of the three" (HANDOFF:198).
  - Whether the suspended record is edited or a new `Allocation` is created is not stated.
  - `reallocate` is named as a `Change` kind (NOTES:380, HANDOFF:404) and defined nowhere in these files.
  - C3a's `Allocation` row says "allocate, reverse, suspend, merge" (HANDOFF:287). It has no reallocate or unsuspend.
- **Cycle state.**
  - C3a: an `Allocation` write raises the bill's `emailRevision` and "its occurrence" `cycleRevision`. A `PaymentAttempt` write raises "each occurrence it is allocated to" (HANDOFF:285-287).
  - Which `CycleState` fields change on the chosen cycle is not stated.
  - Whether `displacedAt` on the displaced key is cleared is not stated.
- "Matching rules of the chosen cycle" is not expanded for this card. Spec 03:104-112 holds the matching rules, but no sentence says a pick runs through them or what happens on a mismatch.
- The Decision outcome or `result` that the pick creates is not stated. C2 lists the `result` values (HANDOFF:200).
- Ordering against a concurrent edit: "the user's answer commits first; displacement then suspends its allocations" (HANDOFF:857).
- `Card.state` `answered` and the `close_card` Change kind exist (HANDOFF:201, 406). `close_card` is "not produced by the engine ... S6, by `act`" (NOTES:385).

### `reject`: specified writes
None are stated. Nothing beyond "pick, reject" in the NOTES:413 table row. Neighbouring statements and their scope:
- Spec 01:37 ("'Not this' records the evidence as rejected; the reminder continues") is about the receipt Ask.
- Spec 01:40 ("Neither") is about two-bill asks.
- Spec 03:169 ("Undo ... records the decision as `rejected`") is about Undo.
- DEC:84 clause 6 ("suspension ends only by the user's picker answer"): whether `reject` counts as that answer is not stated.

Unresolved: whether `reject` ends the suspension, leaves it, reverses or withdraws the attempt, closes the card, or marks the Decision `rejected`. Likewise whether it sets `EmailFingerprint.rejected` (HANDOFF:207).

### Other lifecycle statements
- Staleness: HANDOFF:325-340 and 346. An unrelated cycle change does not stale the picker; a change to an offered occurrence's host fingerprint or to the attempt's revision does.
- Two payments displaced from one occurrence get two pickers, "each placing its own payment" (HANDOFF:1038-1039).
- A suspended payment is placed "by its picker or merge, never again by a receipt" (A26 (1), NOTES:685-691).
- Not displaced again once marked (A6). Never displaced: a bill absent from the read, or a deleted or cancelled bill (HANDOFF:467-468).
- With `replaces` lineage there is no picker: a move instead (NOTES:422-427; A12).
- Residual-risk register: HANDOFF:1170 says the picker is "accepted under principle 7 until H-03 lineage lands".

Reach: observed for the above. The `reject` silence is unresolved.

### Contradictions
- NOTES:379-381 calls its Change list "exact" but lacks `set_displaced`, which NOTES:486 uses. HANDOFF:403-406 lacks both `set_displaced` and `move_cycle_state` (NOTES:538). They are not reconciled.
- DEC:98 says cards store `cycleRevisions` of each shown occurrence. HANDOFF:346 omits `cycleRevisions` for the picker.

**Coverage line.**
- Searched `displaced|displace|picker|needsPlacing|suspend|pick|reject|reallocate|set_displaced|displacedAt|move_cycle_state|answered|close_card` in the design files; `displaced_payment|needsPlacing|cycle picker|suspend|replaces|re-key` in `context/**`; `rejected|resolved_by_user` in design and specs 01-07.
- Read: DEC:84, 97, 98, 107-115; HANDOFF:196-209, 274-362, 396-406, 455-480, 745-752, 855-858, 1003-1008, 1034-1044, 1160-1172; NOTES:371-431, 485-488, 533-538, 685-691; spec 07:205-282.
- Not read: NOTES §1-§4.

**Surprise.** DD-09 clause 2 is the only sentence defining the answer. HANDOFF restates it with no record-level detail.

---

## Mission 3: `didnt_go_through` (with a payment) and `reject` on `which_payment_failed`

### Where specified
- **Spec.**
  - Reconcile row (03:69): applies to "a failed or returned claim that could belong to more than one payment, or to none on a closed cycle"; action "Ask which payment didn't go through, with 'None of these'; nothing changes until answered".
  - Spec 01:52-53 ("When it's unclear which payment failed, BillTap asks which one.") and 01:113 (the card row; the link column reads "No"). 03:158 ("An ambiguous failure").
  - Spec 07:233 (`{ kind: 'didnt_go_through'; payment?: PaymentId | EmailPaymentRef }`) and 07:271 ("Which payment failed | A payment; none of these | `didnt_go_through` with that payment; `reject`").
  - Scenarios: CYC-33 (05:278, "Reconcile, with 'None of these'; nothing changes until answered") and BND-20 (05:134).
- **Design.**
  - Card row: NOTES:410 (`which_payment_failed`, actions `didnt_go_through, reject`, medium).
  - Card contents:
    - A9 (NOTES:515-516): the card "lists the candidate payments and 'None of these' is `reject`".
    - A13 (3) (NOTES:541-543): the tied candidates, or when none is tied, the cycle's accepted email payments.
    - A18 (4) (NOTES:598-599): also the cycle's user entries.
    - A21 (1) (NOTES:635-638): entries and email payments alike.
  - Result and event: Reconcile is an `asked` result (NOTES:375-376) with a `payment_needs_review` event, medium (NOTES:390-391).
  - Producing rules: R6.several, R6.date_unknown, R6.failed.reconcile (NOTES:180-184), extended by A20, A30, A31.
  - Stamps for this kind: decision revision, `cycleRevisions`, `hostFingerprints`, binding revision (HANDOFF:344). No `attemptRevision` (HANDOFF:201 names only picker and payment-row cards).
- What a card's answer does (`act`) is assigned to S6 (NOTES §0 item 3, §10). HANDOFF C7 and S6 (986-1058) name no test of answering `which_payment_failed`. The one S6 test text mentioning a "didn't go through" card is exercise 20, the `past_due_after_payments` situation (HANDOFF:994-996).

### `didnt_go_through` with a payment: specified effect
**The record writes are not listed anywhere.** The nearest statements:
1. **The ref.** `payment?` is a `PaymentId` or an `EmailPaymentRef` (07:233). `EmailPaymentRef` is "an email PaymentAttempt id" (HANDOFF:142, 573). The card lists both kinds. With `payment` absent on this card, nothing is stated.
2. **The verified-claim analogue** (not this card).
   - A verified failure tied to one payment: the attempt gets status failed with `endedOn`, its allocations are reversed, and coverage decides Reopen or Correct (spec 03:157).
   - For the user's entry: "marked failed (a failed overlay)" with the claim's date (NOTES:635-637, A21).
   - For a linked pair: `set_attempt_status` also records `linkedPaymentId` and a `failed` overlay is written on the entry (A4, NOTES:478-481).
   - Whether the answer on this card applies the same writes is not stated.
3. **Fields such writes would touch.**
   - `PaymentAttempt.lifecycle failed` and `endedOn` (HANDOFF:196).
   - `Allocation.reversedAt` (HANDOFF:198; spec 04:126).
   - `Overlay.status 'confirmed'|'failed'` and `failedOn` (HANDOFF:197). Spec 04 says the overlay status is "from a verified email or the user's answer".
   - `CycleState` has no field written solely by a failure. Reopening is derived from closure, assertion and coverage.
4. **Revision effects if those writes happen** (derived from C3a, HANDOFF:285-293):
   - A `PaymentAttempt` write raises `emailRevision` and the `cycleRevision` of each occurrence it is allocated to, plus the attempt's own `revision`.
   - An `Overlay` write raises the occurrence of its user payment.
   - A money-changing Decision raises its occurrence.
   - The finalizer then marks open cards whose stamps moved `stale` (HANDOFF:321-322).
5. **Not stated for this card:**
   - the Decision's `result` (`resolved_by_user`?), `userAssertion` and `supersedes`. Spec 03:162 and 04's `userAssertion?` ("e.g. 'I did pay'") concern the unverified-failure Review card (`failure_unverified`), where "'It didn't go through' reopens the cycle as the user's decision";
   - whether the failure date is the claim's `effectiveDate` or the answer's time (HANDOFF:445: user answers use the device time for "record timestamps");
   - any monitoring event on answering;
   - the reminder effect beyond 03:157's "the cycle reopens only if the remaining payments no longer cover it".

### `reject`: specified effect
- The only specification is the wording: "None of these", "nothing changes until answered" (03:69; 05:278), and `reject` = "None of these" (NOTES:515-516; 07:226, 271).
- Not stated:
  - whether any attempt, overlay, allocation or cycle record changes;
  - whether the Decision becomes `rejected` or `resolved_by_user`;
  - whether the card goes to `answered`;
  - whether the failure email is remembered as rejected (`EmailFingerprint.rejected`, HANDOFF:207; spec 04:183), or how a later copy is treated (NOTES:169 `inherits_rejection`).
- Spec 01:37 ("records the evidence as rejected; the reminder continues") is for the receipt Ask.

### Other notes
- A correction tied to one payment takes "that payment's cycle" as the proposal's occurrence (NOTES:515). The occurrence of a Reconcile card tied to none or several is not defined in the text found.
- `past_due_after_payments` (NOTES:411; 07:272) also has `didnt_go_through`. Spec 07:559 (exercise 34, Delete-email-data case) says "'It didn't go through' keeps $50 due" and "I did pay" clears the flag. These are not `which_payment_failed`.

Reach: observed. The absence of write-level statements is unresolved (not stated).

### Contradictions and disconfirming cases
- Spec 03:162 and 03:160 together say the user can mark a payment failed ("only a verified return tied to a payment, or the user, marks one failed"). No sentence connects this to the which-payment card.
- No scenario in specs 05 or 07 gives the result after answering either action (searched `Reconcile`, `None of these`, `which one`).
- C3a says a Decision that "only asks" raises the email revision and no cycle revision (HANDOFF:293), which is consistent with "nothing changes" for money.

**Coverage line.**
- Searched `reconcile|which_payment_failed|didnt_go_through|didn.t go through|did_pay|resolved_by_user|userAssertion|failed overlay|user's decision|reject|None of these|which one|paymentsToCheck|toCheck` in the design files and specs 01-07.
- Read: spec 03:60-75, 104-170; spec 01:45-58, 105-130; spec 07:205-282, 345-365, 545, 559; spec 04:94-160; HANDOFF:196-209, 274-362, 396-440, 480-500, 986-1044; NOTES:371-431, 478-481, 541-543, 598-599, 609-650, 745-751.
- Not read: NOTES §1-§4; specs 02 and 06.

**Surprise.** The card's candidate list was amended four times (A9, A13, A18, A21). Its answers have no specification at all.

---

## Cross-mission discoveries
- All three missions meet the same silence. The stamps are defined by when they are compared. The answers to the two picker-type cards (`displaced_payment`, `which_payment_failed`) have no record-level write lists.
- Each answer is defined by its action name plus one sentence: DD-09 clause 2 for `pick`, and "nothing changes until answered" for Reconcile.
- NOTES:24-26 (§0 item 3) hands "what a card's answer does (`act`)" to S6, and HANDOFF C7 and S6 do not fill it.

## Partial or trail cold
None is cold. These are design silences, searched with no hit. A ruling or design sentence would settle them, not more code reading:
- Mission 1: whether `Card.occurrences` and the keys of `cycleRevisions` and `hostFingerprints` must be equal sets, per card kind.
- Mission 2: the record-level writes of `pick` (edit versus new `Allocation`; effect on `displacedAt`), and anything about `reject`.
- Mission 3: the record writes of `didnt_go_through` with a payment, and of `reject`, on `which_payment_failed`.
