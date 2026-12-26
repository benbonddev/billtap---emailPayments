# DESIGN: FEAT-001-S3, the fix for code-review cycle 18 (F1 to F6)

## Overview

Candidate amendment for re-entry 3. **Slices 1 to 4 are built and cleared** at 9a63d7d (code reviews of each repair; Slice 4's third cleared f0685cc). **Slices 5 and 6 are the work left to build.** The integrated review of the whole repair (`../build/C18-INTEGRATED-REVIEW-1.md`) found that a $0.00 balance C10b keeps on a paid cycle makes a covered payment's return owed; the adjudicator ruled the design wrong there (`../build/C18-ADJ-5.md`). C12 is the answer (D-016), widened after closing review C30 to a second own statement and to every balance. C13 repairs X28, which the same adjudication raised. The approach of both was cleared at gate 252; C12's amendment after closing review C31 is at gate 256. A fresh closing review is pending. Every superseded approval is no authority to implement.

Six findings of a blind review of the pure decision engine (`src/engine`, commit `f91b06b`) are folded at their root,
with the defect classes they belong to:

- **Lineage loses ended payments (F1, P1).** A move to a replacement cycle (DD-09) takes only live allocations, so an
  ended payment's add-back stays on a key nobody reads and the successor shows settled while money is owed.
- **Supply order decides (F2 and its class).** The engine reads supplied collections by position; the same email and
  records give different outcomes in different orders.
- **Several possible payments are reduced to one (F2, F3).** A receipt picks one failure or an undone payment ahead of
  a live payment named by its number; a credit names its first match.
- **Cards name one cycle (F4).** A card's answer can act on cycles the card does not list, so its staleness stamp
  misses them.
- **A repeated key (F5).** Two claims of one kind in one interpretation share a decision key and replay rebuilds the
  first; two events sharing an index drop one silently.
- **Two rules for the last-held allocation (F6).** Array position and end instants disagree on which cycle an ended
  payment last sat on.

Two statement rules join the repair by ruling, because the same false "settled" reaches them: a newer statement's
amount stands as the cycle's balance as of its date (D-011, D-012, D-013), and a dated $0.00 statement closes a cycle
only when nothing is owed as of its date (D-014). A $0.00 balance cannot show that a cycle was overpaid, so where the
cycle's amount is known it never makes the cycle owe more than that amount less the payments that stand (D-016).

Every change is inside `src/engine`, but for Slice 5's: four optional fields of `CycleState`, one card kind and one action kind (`src/records/records.ts`), and two required fields of `EmailCycleView` and one action (`src/app/types.ts`). The combined view's arithmetic changes in one place, what a cycle's balance and its own statements leave owed, and gives a second, lower figure where the emails fit two (C12, Slice 5). Two change kinds are added, `note_owed` and `note_stated`. `CycleState` gains the set of figures past-due notices showed and the set of amounts its own statements gave, its expected amount and minimum due an optional date each, and `apply_statement` one (C12); other record and store shapes are unchanged. C11 changes the engine-owned DecisionInputs envelope to version 2. What the unbuilt application layer (slice S6) owes is recorded as obligations; what lies outside
this repair is ticketed.

## Scope

In scope: C1–C11, with C10d and C10e in Slice 4, in the existing four slices, and C12 in a fifth, under effective triages 4 and 10 to 22 and the owner's answers to DC-8, DC-10 and DC-14.

- Slice 1: C2 (one allocation-state rule, one last-held rule) and C1 (the lineage move carries every allocation).
- Slice 2: C3 (one canonical order; readers that choose say what they prefer; one rule for a claim's amount) and C8
  (an input that repeats a claim kind or an event index is refused), plus C11 exact replay selection/context.
- Slice 3: C4, C5, C6 (receipts and credits that could belong to several payments name them all) and C7 (cards list
  every cycle they name).
- Slice 4: C9 and C10 (the statement rules under D-012, D-013, D-014).
- Slice 5: C12 (what a cycle owes under every reading its statements allow, and the question where two figures remain; D-016, D-017), found by the repair's integrated review (adjudication 5), rewritten under Triage 23 and DC-14; X60, the low form of X56 (a), and X61.
- Slice 6: C13 (a late receipt for a returned payment does not confirm the scheduled retry, X28); adjudication 5.

## Non-goals

Each item below is outside this repair by its effective disposition (`SCOPE.md`, latest triage) or by the designer's
chip, with its ticket. None is done here, and none may be done here under this design.

- T-X2: the lineage move's cycle fields (a target holding state, redaction fields, holds after a move): ticket. Filed
  with it by the designer from the red-team (C1-7; X21): a pending manual payment recorded on the replaced key stays
  there, so DD-34's exclusion is not read on the successor if the host lists that payment there (whether it does is
  H-03's and unstated, research v1 g5 M13).
- T-X3: a scheduled notice that fits several payments: ticket.
- T-X4: several candidate bills, corrections and past due: ticket.
- T-X6: ids across S6's rename (stored contexts keep the ids their decision read; a tie broken by id resolves in replay
  as it did when decided): ticket, an S6 obligation.
- T-X7: a payment claim with two amounts of its meaning (refuse, or read as no amount): ticket, the seam's design.
- T-X8: separate host/email payments fitting a receipt or credit, versus one paired transfer: ticket, S6 linking under DD-27 (Triage 4).
- T-X9: a plain second statement with no earlier balance figure: ticket under D-012's explicit boundary (Triage 4).
- T-X10: a notice, failure or credit about a payment the user undid: ticket (due with S6's Undo).
- T-X11: a displaced key that returns or is moved back, two successors of one key, and DD-09 (6) (a suspension ending
  by a lineage that appears later): ticket.
- T-X13: the several-open-cycle output/re-decision contract: ticket. Direct `resolveOwner` input normalization is C3, not excluded by this ticket (Triage 4).
- T-X14: what "owed" shows under a statement balance: ticket.
- T-X15: one tie rule for figures of one date (a past due against an assertion; two statements of one date, but for the cycle's amount and minimum due, where C12 takes the larger; a $0.00
  statement after an amount due of the same date); a user's `skipped` closure against a $0.00 statement; a past due
  decided twice: ticket, waiting on the owner's answer to D-013.
- T-X16: an undated $0.00 statement read after a return, and a return dated only by its sent time read before a dated
  $0.00 statement: ticket, with FEAT-002's parser contract.
- X17: prospective rules/calendar/format dispatch at S6's actual Decision writer and replay boundary (Triage 10). T-X17 must preserve decision IDs/values, select the corresponding contract and prove same-version writer/codec replay plus unavailable-version handling before issuance. It is unbuilt and owed; C11 owns present engine reconstruction.
- C8 historical remediation only: P2 wrong/unreconstructable old nonunique contexts; excluded by Triage 10 because no external population is retained and built fresh guards no longer issue that malformed shape. **exposure: none held (DF-01, 2026-12-07)**. Current guards and C11's valid-producer replay remain in scope; earlier BillTap data is outside this fact.
- T-X18: what ties a credit to a payment (a conflicting number; failed or paired entries): ticket.
- T-X19: a statement's expected amount and kept minimum against the S3 notes: ticket.
- T-X20: one reader for a user entry's failure date: ticket.
- The device-clock part of F6 (X5): addressed at another layer, S6's injected instants (Contracts, Basis, B3).
- X22 and X23: scheduled suspension visibility and split-payment picker amount: ticket with T-X11 (Triage 4).
- X24: overlay writes must propagate to affected occurrence revisions at S6; other-layer and unbuilt (Triage 4).
- X25: parser one-payment-per-email versus the named multi-event scenarios: ticket to FEAT-002's parser contract (Triage 4).
- X26: undated failure under a dated assertion: ticket with T-X16 (Triage 4).
- T-X28: priority of a reported failure against live/withdrawn/numbered attempts: ticket at Triage 4; raised to P1 by adjudication 5 and repaired by C13.
- T-X29: positive past_due evidence ignored while later payments cover it; independent positive-balance admission/retention repair, P2, separate engine work then S6 preservation (Triage 10). Any demonstrated higher-severity history is investigated at that severity.
- T-X30: earlier-revision past_due can reach a cycle without its existing-payment authority; independent owner/facts/rules repair under 03:133, P2, with S6 binding-revision contract (Triage 10).

- X33: a returned payment held on two cycles at once lifts only one cycle's closure: excluded, no supported operation creates two unreversed allocations for one payment (Triage 14). **exposure: none held (DF-01, 2026-12-07)**. Severity it would have: P1. T-X11 and the CONTRACTS obligations carry the limit: nothing may place one payment on two cycles at once until a correction of it un-closes, adds back and decides coverage per cycle.
- X34: a pair hides a host entry whose own date fits a correction its email half cannot take: ticket.
- X36: a host row removed after its payment failed drops the add-back: ticket, with H-03.
- X42: a watch's end is read from the state when a correction is decided, so it can follow other payments, a statement or the payment's own receipt read earlier or later. Late corrections can then differ by delivery order, and a returned payment can stay counted. Ticket, P1, older than this repair (the same end states at f91b06b, Triages 16 and 17). **The owner made it the next piece of work after this repair and a condition of release** (2026-12-23): BillTap rechecks a bounce it could not tie when it learns of another payment. It holds what C10a's payment floor used to reach.
- X43: in one email, a claim the engine would not act on (an earlier, paused, wrong-account or probationary sender, an unsigned email) still silences the other claim inside the ordinary end. In its worst form a late copy of a recorded payment's receipt ends the alert of that payment's late return, and the payment stays counted: P1. Ticket, older than this repair, designed with X42 and before release. C10d does not widen any form, and its test for claims acted on would serve them all.
- X44 to X51 and X53, found by impact round c12, research v13 and code review 2 of Slice 4, each older than this repair: tickets (`CHIPS.md`).
- X38 to X41: differences between a stored receipt and one kept as evidence (a variable bill's amount, several open cycles, a dated balance's add-back, a known scheduled payment): tickets, of one family with X42.
- X37: a restating scheduled notice does not refresh the notice time: ticket.

X27 is **in scope**, C10/Slice 4, under D-014 and Triage 4. A statement-first correction
that misses its payment or loses the dated zero evidence cannot be left for closing
triage. Triage 10 also assigns the retained-zero cutoff X32 to this same obligation.

## Conventions

- Regression tests go in `src/engine/__tests__/reviewCycle18.test.ts` (one file, `describe` blocks per slice), built
  on the existing fixtures (`fixturesA.ts`, `fixturesB.ts`). Each test title names its case id from Contracts,
  "Cases" (for example `[C18-1a]`) and the authority it asserts.
- Every expected figure is worked from the specs, the S3 notes or a ruling, never read from the code under test. Each
  test states its figure's derivation in one comment line.
- A competing pair or a permutation is driven by building each order explicitly (two inputs, or two arrays), never by
  timing or randomness. The permutation helper enumerates orders deterministically.
- The existing suite (26 engine suites, 417 tests at `f91b06b`, plus the store and records suites) stays green after
  every slice, except where a slice names a test it changes and why (Slices, Preserve).
- Code comments cite the rule's authority as the codebase already does (spec section, NOTES item, ruling id).
- Numbers compare as numbers (kind rank, event index, revision); ids, keys, dates and kinds compare as text, as the
  engine's own sorts do today.
- The original cases in Contracts, "Cases", were built against the unchanged engine at `f91b06b` (research round p2,
  `research/REPORT-p2-g1.md` to `-g5.md`). A case the unchanged engine already satisfies is marked Negative or Guard;
  every other case fails on it, and where the difference is not obvious the row says what the unchanged engine gives.
- The unordered-input guarantee covers the enumerated keyed collections and nested membership lists below. Attempt and overlay `evidenceIds` are recorded sequences and remain fixed when testing unordered permutations. Different evidence sequences are different recorded input; they are preserved, not sorted or erased. Changes, actions, effects and proposal order keep their operation/presentation meaning.
- What the cases' words mean, at their strictest: "equal proposals" is deep equality of every field, provisional ids
  and list order included; "in both orders" for a supplied array means each array permuted alone and all together;
  "in both reading orders" for a sequence of emails means the same final combined view (remaining, settled, basis)
  and the same stored figures and closure (amounts, dates and kinds; the id of the decision that wrote a figure may
  differ), not the same intermediate proposals; "byte-identical" means the input is
  deep-frozen during the call and serializes the same after it; a replay "returns the recorded outcome and rule" and
  also the recorded facts.

## Contracts

### Assignment

- **Repository, active for this re-entry:** `/home/claude/ep-c12` at `9a63d7dda8f396226254044be333b8acb185de43`, detached and clean, limited to `src/`, `context/`, `scripts/` and the build configuration. It holds Slices 1 to 4 as built. C12's line numbers are its own. Line numbers in the repair 4 contracts are those of `baa5d7c9a2d40520cb320217923307745d285579`, at `/home/claude/ep-src`, the state before C10d was built. The work lands on `item/FEAT-001-S3`. D-014 and D-016 are at `/home/claude/ep-ref/`. The entry below is where the earlier amendments were written.
- **Repository, earlier:** `/workspace/scratch/628c0886f810/emailpayments-resume-src` at `7fede5571de0c24d696acc5c96f7fd839d2dc526`, detached and clean (the engine under `src/engine`). This source contains fix Slices 1 and 2; the amendment and remaining slices land on `item/FEAT-001-S3` in `/workspace/scratch/23f000ce3682/ep`. Earlier evidence and unqualified historical line anchors refer to `f91b06bc17197723cd85dcfa5470a7666c38262e`; the separate historical root is `/workspace/scratch/628c0886f810/emailpayments-resume-before-fix`. Current-source evidence is named explicitly below. Implementation must re-ground against the active source and carry every existing case; no old implementation is reset.
- **The owner's request, in its words** (coordinator session of 2026-12-06):
  > Run code-review cycle 16 of 27 (ruling D-008) with the same minimal blind reviewer handoff. Fold each finding at
  > its root with a regression test asserting the spec's requirement; re-ground a recurring defect class rather than
  > re-patch it. When a fold extends a rule to another path, carry over every condition the original path holds and
  > test the extension's negative cases. The gate passes when a cycle finds nothing above P3; then verification, the
  > close from build/S3-CLOSE-DRAFT.md (its ruling is D-009), the final merge, and end the slice.

  > I want you to stay with this and handle bugs from code reviews using design fix next deep skill from agent-os
- **Scope constraint** (AUTHORITY.md, item mandate FEAT-001, 2026-12-04): "Develop the emailPayments module from the
  v2.13 design. BillTap may be inspected for contracts and current behavior. BillTap modifications are the owner's
  later Phase 2 and are out of scope for this session".
- **Findings, verbatim headings and impacts** (full text, evidence and probes in `SOURCE.md:52-140`), each with its
  traceability values (Truth · Relationship · Problem(s) · Slices · Closure):
  - **F1. [P1] Moving a cycle to its replacement drops ended payments, so the new cycle can show as paid while money is
    owed.** "Take a cycle whose balance comes from a statement, with a payment that was returned after that
    statement. When a schedule change moves it to a replacement cycle (DD-09), the replacement shows settled with $0
    remaining. Before the move it owed $100. That is a false "paid": the reminder is suppressed and a late fee becomes
    possible (principle 7)." · Truth: confirmed, expanded (every reversed, suspended and merged allocation stays on the
    replaced key; a key whose only email state is an ended payment is never moved) · Relationship: owed (R1) ·
    Problem: P-1 · Slices: 1 · Closure: owed, by Slice 1's acceptance C18-1a to C18-1e.
  - **F2. [P2] When several failures are on record, the order they're supplied in decides whether a receipt is ignored
    or asked about.** "Take a $100 receipt dated Nov 10 when two earlier failures are on record that tied to no
    payment: a failure on Nov 12 and a return on Nov 8. Supplied as [Nov 12, Nov 8]: rule R9.kept_as_evidence, and the
    receipt is silently ignored. Supplied as [Nov 8, Nov 12]: rule R9.ask with a `receipt_after_return` card. So the
    same email and stored records give different outcomes depending on the order S6 hands them over (principle 3).
    One order silently drops what is probably a retry payment. Replay does not catch this because the context stores
    the same order." · Truth: confirmed, expanded to the class (other events, equal-rank claims, allocations,
    overlays, amounts, the card amount, the accepted signer) · Relationship: owed (R2, R3) · Problems: P-2, P-3 ·
    Slices: 2, 3 · Closure: owed, by C18-3a to C18-3t and C18-5a to C18-5g.
  - **F3. [P2] A payment the user undid takes priority over a live payment the receipt names by confirmation number.**
    "The user undid a $100 payment of Nov 1 that had no confirmation number. There is also a live $100 payment of Nov 4
    with confirmation C123. A verified receipt naming C123 then asks about the undone payment (`another_payment_email`
    card, attempt `att-w`). It should attach as evidence to `att-l`. The user is asked about the wrong payment. This
    breaks the cycle-9 rule that an identifier naming a live payment and an ended one names the live one
    (`owner.ts:436`)." · Truth: confirmed, expanded (with no number, an undone and a live payment tied by amount name
    only the undone one) · Relationship: owed (R3) · Problem: P-3 · Slices: 3 · Closure: owed, by C18-4a to C18-4g.
  - **F4. [P2] A failure that could belong to payments on two cycles gets a card that names only the first cycle.** "A
    failure that fits an email payment on the Oct cycle and the user's entry on the Nov cycle reconciles (R6.several)
    with a `which_payment_failed` card. That card lists `occurrences: [Oct]` only and has no `options`, even though it
    offers entry `p-1` on Nov. The proposal's `candidates` is `[]` while its `owner` lists both cycles. The Card record
    stamps the revision of each cycle it names (`records.ts:154-155`). So a change to the Nov cycle presumably won't
    make this card stale, and its answer acts on a cycle the card never named." · Truth: confirmed, expanded (receipt
    and credit cards share the shape) · Relationship: owed (R4) · Problem: P-4 · Slices: 3 · Closure: owed, by
    C18-7a to C18-7l.
  - **F5. [P2] Two claims of the same kind in one event share a decision key, and replay rebuilds the wrong one.** "An
    interpretation with two `received` claims ($100 then $40) gives two proposals that are both keyed `0:received`.
    Recorded rules are R9.auto and R9.ask, but the second one replays as `R9.same_payment`. This breaks the replay
    promise, and the duplicate key could make the store overwrite one decision with the other." · Truth: confirmed
    (every kind), with a second shape (two events sharing an index drop one) · Relationship: owed (R5), for input the
    seam is required to refuse · Problem: P-5 · Slices: 2 · Closure: owed, by C18-8a to C18-8c and C18-11a to C18-11i.
  - **F6. [P3] Two different rules for which allocation is an attempt's "latest".** "For an ended attempt with two
    reversed allocations (Oct reversed first, Nov reversed later), swapping the array order changes the decision's
    recorded `occurrence` from Nov to Oct. Meanwhile the combined view keeps the failed row on Nov in both orders. In
    the probe this changed only the recorded occurrence; the outcome stayed R6.already_ended. On the path where a live
    attempt's only allocation is suspended (from a schedule change), the wrong cycle would feed `correctionFacts` and
    `unclose`. There is also a second weakness: the ranking uses device-clock `reversedAt` (`decide.ts:325, 841`), so
    a clock that moves backwards can flip it." · Truth: confirmed, expanded (five live/held definitions; a reversed and
    suspended allocation listed as needing placing) · Relationship: owed (R6, R2); the device-clock part other-layer
    (S6) · Problem: P-6 · Slices: 1 · Closure: owed, by C18-2a to C18-2e.
- **Rulings** (excerpt · who · when · where; full text in `SOURCE.md`, "Rulings"). The original ruling commits are named below; the synchronized shared record is
  `decisions/DECISIONS.md` on `main` at 1c78edc. The current item branch carries that
  shared history. OWNER-2026-12-20.md additionally governs the active branch limits
  and checkpoint publication; no consumed counter resets.
  - D-008 · owner · 2026-12-05 · `main` (3b1a6cb): up to twenty-seven review cycles; "The gate is unchanged: it
    passes when a cycle finds nothing above P3".
  - D-010 · owner · 2026-12-06 · `main` (8311e0b): the coordinator saves deep's worker reports verbatim.
  - D-011 · coordinator under the owner's mandate · 2026-12-06 · `main` (f2ff55c): the fix
    "carries T-X1 as part of its required behavior: a newer verified statement replaces a cycle's balance assertion".
  - D-012 · coordinator under the owner's mandate · 2026-12-06 · `main` (bb0282d): "the newer statement's amount
    becomes the cycle's balance as of the newer statement's date, replacing the older figure"; proposed rule, listed
    for the owner at S3's close.
  - D-013 · coordinator under the owner's mandate · 2026-12-06 · `main` (0677e29): "The same figure read again (a
    statement of the stored figure's date and amount) changes nothing. A statement of the stored figure's date that
    states an amount due, where the stored figure is a $0.00 "nothing due" closure, is treated as a statement lifting
    that closure"; other same-date conflicts stay as built (T-X15); proposed rule.
  - D-014 · coordinator under the owner's mandate · 2026-12-06 · `main` (0677e29): a dated $0.00 statement closes a
    cycle "only when the cycle owes nothing as of that date"; otherwise "the statement records $0.00 as the cycle's
    balance as of its date and closes nothing"; "A flagged payment alone does not stop a closure"; proposed rule.
  - D-015 · coordinator under the owner's mandate · 2026-12-06 · `main` (0677e29): the fix's impact-round ceiling.
- **Required behavior and its authority:**
  - R1. No false "paid": a return dated after a statement adds its amount back (03 "Balance as of the statement"; 07
    "The combined view" step 5); with lineage "the open email state of a replaced key moves to the replacing key in
    one commit" (DD-09); principle 7.
  - R2. Arrival and supply order never decide the outcome (principle 3; 03:21).
  - R3. A receipt or credit that could belong to more than one payment asks, naming them (03 "Possible match"); an
    identifier naming a live payment and an ended one names the live one (NOTES A23 (1)).
  - R4. A card's staleness covers every cycle its answer can act on (DD-23).
  - R5. Each decision has its own key and replays as recorded (04 "Three replay promises"); the seam refuses an
    interpretation that repeats a key (C6, DD-47).
  - R6. One rule decides which allocation holds a payment: "the allocation that last held it, live if any, else the
    one reversed last" (NOTES A29 (3), A30 (3)).
  - R7. A newer statement replaces an earlier balance figure (03 "Balance as of the statement"; 05 MN-62; D-012 as
    amended by D-013).
  - R8. A dated $0.00 statement closes a cycle only when nothing is owed as of its date (D-014).

### Basis

What the implementer must verify, or must not mistake for fact.

- **B1. Proposed guarantees, owner S3, proved by the owning slice's regression tests:** completed membership canonicalization and purpose-specific amount rules (C3), group-before-anchor (C4–C6), statement-as-of/same-figure rules (C9), correction endpoint and separate zero evidence/closure rules (C10), and selection/evaluation replay context (C11). The existing C8 fresh-input guard and original C3 normalization are built at 7fede55 and preserved; their existence is not new approval for the amendments.
- **B2. Proposed rules listed for the owner at S3's close** (they rest on rulings, or on no text): C10a's correction end and its one function for three readers, for a lone pair in one email (C10d), with the results Residual Risks states; the question a receipt with a failed signature raises about a returned payment (C10e); D-016, that what a cycle owes is worked under every reading its own statements allow, with C12's limits; D-017, the question where two figures remain, which the owner approved (DC-14), with its card, its three answers and its two events, also where an overpayment may be gone (DC-15, the owner); an exception to MN-04 inside D-016: a past-due notice that a payment crossed is read by its date (03:161), so it can state as owed a bill that another payment covers, too high (C12's limits); that a statement which takes a paid cycle to owing raises `payment_reopened`, which 03:250 gives to the Reopen outcome only; that undoing a payment on a cycle that keeps a $0.00 leaves it settled; one email with a payment, its return and its retry, which can show the bill paid with nothing said until X43 is built; X42's question whether a watch reads payments as they were paid (its other question, deciding a correction again when a payment is recorded, has the owner's direction of 2026-12-23 and amends DD-26 in X42's own design); D-012 as amended
  by D-013, with C10's lifting of an older `nothing_due` closure under a newer $0.00 balance; D-014; and C3's choices
  no spec states: of a failure and a return in one interpretation the earlier-dated is decided first; a minimum-due
  card target prefers the statement balance to the amount due; a receipt's card shows its paid amount; a receipt that an
  undone payment and a failed payment both fit by amount names both and asks whether it is the same payment
  (`other_accepted`), rather than naming one. Listed beside
  them, kept as built because the texts are silent (research v1 g1 M02; spec 03:39 orders kinds only): one email's
  units of one kind rank are decided in event-index order.
- **B3. Obligations on S6 (unbuilt), relied on here, recorded for `context/CONTRACTS.md` at S3's close:** `cycleViews` gives `amountKind`, the bill's `amount.kind` from the same host read as the occurrence passed to `combineCycle` (C12; the type requires it, and it joins the list of `EmailCycleView` additions; the seam that passes both owns the one read), and `figuresShown`, worked out by the engine's function of that name, the one `cycleFacts` uses, from the cycle's two sets, never copied from the stored `shownOwed`, which holds the notices alone (gate 251); its change writer knows `note_owed`, `note_stated` and `answer_balance` (`applyChanges` ignores a kind it does not know, without a sign), and the data controls treat the two sets and the user's answer as they treat the balance: kept through Disconnect, removed by "Delete email data" (04's table; S6 and FEAT-002); what a shown figure leaves owed links to the decision that wrote it, any S6 write that ends a payment outside an email (the user's "It didn't go through", an overlay marked failed) applies C12's closure rule; a link ends when its entry leaves BillTap's read (HANDOFF; X61; the engine reads it so already); S6 gives `observation.sentOn`, the day the email was sent in the account's home zone (03:145), with every email; where `CombinedCycle` has `atLeastCents`, `remainingCents` is the higher of two figures and neither is confirmed: every surface that shows or adds up what is owed says so (07 "Who reads it": the bill list, sheet and history, the paycheck view and month budget, debt balances and payoff, Insights and forecasts, Monitoring), the reminder stays on with wording that asks to check, and no receipt line says the bill is paid; the card says that a payment made in the last few days may not show at the biller yet, and to choose Check later then, and asks what is due for this bill beyond what later bills' own statements already say; where a refund or a lower next bill raised it, it says so; a refund's own card still open for the cycle is withdrawn when `balance_check` comes; the message of a Correct on a cycle paid beyond its bill says that the bill is still covered by the other payment, and that if the biller refunded the extra or used it for a later bill it may be owed after all; `cycleViews` gives `refunds` and `laterBills` as `cycleFacts` works them out, never left out where it finds any; after a change made in BillTap, S6 applies `closuresThatFall` to the bill before it asks `balanceQuestion`, as `decide` does after an email; the answer "Not paid" to a refund's card ends the payment as of the refund's day and writes the refund's `note_credit` again with `ended`, so that the money is not counted as gone twice; its change writer knows `note_credit`, and the data controls treat `credits` as they treat the two sets; `balance_check` is one card for a cycle, replaced when its figures change and withdrawn when there is one figure again, asked also when S6 decides a cycle after a change in BillTap (`balanceQuestion` on the states before and after); its answers write `balanceAnswer`'s change as of the day of the answer, as the user's decision, `cycleViews` gives `answered` as stored, `not_yet` writes nothing, and an answer to an outdated card is `stale` (07); 07's table of answers and 03's outcome table gain the card (Phase 2); a shown figure's decision is one S6 finds among the cycle's stored decisions by its `note_owed` (the entry holds no `decisionId`, because a set has one entry for two notices of one date and amount); its `apply_statement` and move writers date the two figures as `applyChanges` does, and give each figure the decision of the statement it came from (C12); text naming the statement an amount came from uses that figure's date; an answer that records a receipt is decided with the failures known at the answer, meaning `reportedFailures` and the ended payments and failed entries on record, each tested against the end of the cycle the user picked (X39); a failure leaves `reportedFailures` when the user's answer ties it to a payment, whose own record then carries it, and stays after "None of these"; `reportedFailures` is exactly the set C10d states under "Records and replay", all of it and nothing else, with C18-10z3 (9) and (10) as its acceptance rows; "Record" on a `receipt_after_return` card that names a scheduled payment confirms that payment (C13); nothing may place one payment on two cycles at once until a correction of it un-closes, adds back and decides coverage per cycle (X33);
  every instant written into a record or a decision context canonical (`now.device`, `displace`'s `now`,
  `observation.sentAt` as stored, a future `mergedAt`); each decision a store commits carrying a `now.device` later
  than every `reversedAt`, `suspendedAt` and `mergedAt` already stored (the instants C2's last-held rule orders;
  `observation.sentAt` comes from the email, is compared only as canonical text at `owner.ts:579`, and is never
  assumed later than anything); the reported failures supplied are the set C10d states, in any order (C3, C5); the `displaced_payment` picker
  stamped as HANDOFF's per-kind table says (its attempt's `revision`; the offered occurrences' `hostFingerprints`),
  outside C7 (Slice 3); a host read's civil dates canonical; the state a
  displacement plan is applied to holds the watch read's occurrences; `put_overlay`'s persisted write mirrors
  `applyChanges`, and a payment's persisted overlays stay at most one non-failed and one failed, agreeing on amount and
  date, a user's edit included; a question card's stamps cover every occurrence it lists (`cycleRevisions` for each,
  `hostFingerprints` only for those in the host read); a card's attempts, payments and options persisted or
  recoverable after commit; the target
  `CycleState` written with moved allocations; stored contexts keep the ids their decision read (T-X6); what the seam
  answers for a repeated event index.
- **B4. External identity guarantees remain open, outside the replay proof.**
  P31/V7 did not establish that host payment or occurrence keys are unique across
  bills or that allocation joins stay within one bill. Keep this as an S6 and host
  contract question. C11 reproduces the inputs to these reads without relying on
  uniqueness, adding validation or changing their forward semantics (Triage 11).
- **B5. Reachable, not load-bearing:** two proposals of one call end two allocations of one attempt at one instant
  when two notices of one email reschedule one payment (`research/REPORT-v1-g7.md` M18, run S1b, observed: a live
  allocation remains, so no tie is read). Derived, not run: when the second notice lands in two open windows, no
  live allocation remains, and C2's tie names one of the two cycles by `id` (a provisional `@N:M` against a stored
  id, as text), not necessarily the one ended last. That payment is still scheduled and counted on no cycle, so no
  figure changes; the cycle named reaches only a later decision's recorded occurrence and card cycle about it, as in
  F6's probe. Ids across S6's rename are T-X6's.
- **B6. Source and exposure boundary:** the pinned module has no implemented proposal-to-store application or replay application consumer. Its engine and generic store can still produce/retain supported decision inputs; absence of application wiring never excuses a current producer defect. DF-01 (2026-12-07), the owner's recorded answer, establishes that this new repository has saved no payment-decision records outside repository tests. That fact covers neither earlier BillTap nor its users/data. Historical v1 layouts can decode but replay differently, throw or fail the present shallow decoder (REPORT-source-change-1-g3 and -1f-g3); no historical migration is assigned on an empty external population. Prospective format/version handling is S6's responsibility and is not built. Current unit-selection replay is C11/X31 fix-now under Triage 10, supported by recovery-r1 G4 and V6; its new proof is still owed. `displace` has no in-repository production caller, `mergedAt` has no built engine writer, and `set_hold` is an S4/S6 obligation rather than an effective S3 write. These are bounded source observations, not claims of existing protection.
- **B7. Existing pilot and amendment proof:** the original Slice 2 canonicalization is built. The recovered `7fede55` source passed typecheck, all 793 tests in 35 suites, and the repository check (`../build/RECOVERY-BASELINE.md`); this does not clear C7. The amendment preserves every previously specified assertion except the explicitly replaced no-meaning fallback expectations, which previously asserted equality alone, and one S-14 assertion. Slice 4 replaces only the August no-write assertion because C10b requires dated evidence even when the payment has already settled August. New semantic cases below specify those outcomes. Any other changed required result returns to design. Canonicalization-only changes are checked separately from the amount changes, so an amount correction cannot hide an ordering regression.

### Seams

Exact shapes; every existing one cited where it is defined.

- **Allocation state and last held (new, C2)** in `src/engine/relate.ts`, beside `occurrenceOfAttempt`
  (`relate.ts:94-98`):
  - `allocationState(a: Allocation): 'reversed' | 'merged' | 'suspended' | 'live'`: `reversed` when `reversedAt` is
    set; else `merged` when `mergedAt` is set; else `suspended` when `suspendedAt` is set; else `live`.
    (`Allocation` is `records.ts:123-126`.)
  - `lastHeldAllocation(state: EngineState, attemptId: string): Allocation | undefined`: among the attempt's
    allocations, a `live` one (several: the least by `id`); else a `suspended` one (several: the least by `id`); else
    the one with the latest of `reversedAt ?? mergedAt` (text order of canonical instants); of several with that
    latest instant, one without `suspendedAt` before one with it, then the greatest `id`.
  - `occurrenceOfAttempt(state, attemptId)` returns `lastHeldAllocation(...)?.occurrence`.
  - Readers routed through these: `cycleFacts`' last-held rank, its ended and withdrawn rows, and `needsPlacing`
    (`combine.ts:293-328, 366-376`); `displace`'s `live` (`displace.ts:37`); the receipt places test (`owner.ts:395`,
    "counted on no cycle": every allocation's state is `reversed`).
- **Lineage move (C1)** in `src/engine/displace.ts` (`displace.ts:49-106`): the gate at `:58` and the lineage branch
  at `:59-71`. The `Change` kinds stay `reallocate {allocationId, occurrence}` (`types.ts:163`) and `move_cycle_state
  {from, to, at}` (`types.ts:199`).
- **Canonical order (C3)** in `src/engine/canonical.ts` (current source `:17–136`): retain `canonicalInput`, `canonicalState`, `canonicalContext`, `canonicalDisplaceInput`, and the shared claim/event/host/verdict primitives. Preserve every other caller property and optional absence; normalization is idempotent and nonmutating. Numeric keys compare numerically, other keys as text; equal primary keys use full canonical serialization lazily on that tie.
  - Keep primary keys: attempts/allocations/overlays by `id`; cycles by `occurrence`; pending by `operationId`; bindings by (`bindingId`, `revision`); bills by `billId`; occurrences by (`dueDate`, `key`); payments by (`paidOn`, `paymentId`); reported failures by (claim `effectiveDate`, claim `kind`, `observationId`); signers by (`domain`, `selector`); events by `eventIndex`; interpretations by (binding ID, revision); claims by (rank, date, kind); amounts by meaning; identifiers by (meaning, value).
  - Normalize nested membership lists before serializing or sorting a containing object: calendar `closuresAdded`/`closuresRemoved`, binding `signingDomains`, occurrence `replaces`, cycle `openRedacted.paymentsToCheck`, and pending `countedEmailPayments`, all in text order. Keep duplicates and original values; preserve absent optional structures. `canonicalDisplaceInput` uses the same cycle and host normalization. Normalize verdict `reasonCodes` as text membership; standalone Observation persistence is unchanged.
  - Attempt and overlay `evidenceIds` retain their recorded sequence exactly. `applyChanges` still appends a new attempt evidence ID only when absent; existing IDs are neither removed nor reordered. Parent tie serialization includes this retained sequence, so changing it changes the recorded input rather than exercising the unordered-input guarantee.
  - `decide`, `replay` (including rebuilt events) and `displace` normalize before reading; `applyChanges` first normalizes its input state before positional reads, applies its ordered change list, and normalizes the resulting state. The unchanged `KIND_RANK` table moves to a leaf module shared by owner/canonical/decide if needed to avoid an import cycle; no priority changes. The exported `resolveOwner(OwnerInput)` normalizes its event, optional `email` event list, and state with these same primitives before resolution. Its supplied `BankingCalendar` and scalar arguments are retained; no new malformed-evidence refusal is added at that entry. The separately ticketed several-cycle output-shape discrepancy remains for triage.
  - An engine-produced `DecisionContext` captures the normalized arrays and the original evidence sequences. The finite typed census is the 29 paths below; generic JSON extensions accepted by the record codec are not reinterpreted by the normalizer.
- **Unit order (C3)**: `unitsOf` sorts claims by (kind rank, `effectiveDate`, `kind`) (`decide.ts:75-89`);
  `compareUnits` (`decide.ts:91-97`, used at `:107, 119, 127`) compares (kind rank, `eventIndex`, `effectiveDate`,
  `kind`), then `stableStringify` of the unit's claim on a tie. Across events the order is as built (kind rank, then
  event index); the date and kind decide only between units of one event. A unit with no claim (`claim: null`, or a
  several-cycles unit) is its event's only unit, so (kind rank, `eventIndex`) orders it. The order is total, so it no
  longer rests on `Array.prototype.sort` being stable on the production runtime (research v1 g1 M01).
- **Amount readers (C3)** in `src/engine/relate.ts` (current `:144–201`): a usable amount has USD currency and defined cents; zero is usable. `amountOf(claim, meanings)` keeps the explicit preference list, with canonical tie order within one meaning. `statementAmount` keeps its existing target-specific priority. The financial `claimAmount` selects only `paid` for received, `scheduled` for scheduled, `credit` for credit, `past_due` for past due, and `statementAmount` for a statement. A failed/returned/cancelled claim selects paid then scheduled; if neither exists, it uses the sole usable USD amount, whatever its meaning, and otherwise returns undefined. No unrestricted fallback follows the switch. Duplicate usable entries of one preferred meaning retain the existing tie rule under T-X7's separate FEAT-002/S6 scope (Triage 4).
  - **Financial consumers:** every scheduled operand in `namesScheduled`, `resolveScheduled`, `scheduledFacts` and `scheduledChanges` uses scheduled only; credit's amount matching uses credit only. Received matching, facts/source classification and automatic writes use paid only. An absent financial amount cannot create/reschedule/allocate a payment or hold a reminder by borrowing due, balance or another meaning. A qualified template's extraction-time due fallback must arrive as a scheduled-meaning operand with its required provenance; the engine does not infer qualification from a generic due amount.
  - **Corrections:** `resolveCorrection`, the correction operand of `namesScheduled`/`namesReceived`, and the reported-failure reader use the financial correction selector. Missing amount disables only amount comparison. Existing confirmation/schedule-ID routes retain their precedence, conflict, revision and date conditions.
  - **Display and recorded amount provenance:** a separate `displayAmount(claim, bill)` starts with the financial selector and falls back to the first canonical usable amount only for a received claim without paid. `amountFields`, both single-owner and ambiguous-owner card builders, and `withSigner`'s amount locator/template metadata use that display selector. For other kinds absent semantic amount means absent displayed amount/provenance. Display fallback never supplies financial facts, matching, Auto, writes, allocation, a hold or correction comparison. Signer acceptance itself is unchanged.
- **`malformedEvidence` (new, C8)**, exported from `src/engine/decide.ts` and `src/engine/index.ts`:
  `malformedEvidence(events: readonly EngineEvent[]): MalformedEvidence[]`, empty when well formed, the problems in
  canonical order, each one of:
  - `{ kind: 'repeated_key', eventIndex: number, binding: { bindingId: string, revision: number }, claimKind:
    Claim['kind'], reason: 'malformed_evidence' }`: an interpretation holding two claims of one kind;
  - `{ kind: 'repeated_event_index', eventIndex: number }`: two events with one index (no C6 reason).
  `decide` and `replay` call it first and throw an `Error` whose message names each problem; they decide nothing.
- **Resolvers (C4, C5, C6)** in `src/engine/owner.ts`: `resolveReceived` steps 0 to 3b (`owner.ts:386-529`);
  `resolveCredit` (`owner.ts:704-739`). The resolution's `attemptIds`, `paymentIds`, `relation`, `owner` fields
  (`CandidateResolution`, `owner.ts:31-50`) carry the result; `OwnerResolution` (`records.ts:63-75`) is unchanged.
- **A receipt's resolution order (C4, C5), transcribed from today's resolver, every pair of fits stated** (the steps:
  `research/REPORT-p2-g3.md` M14; the pairs observed today: `research/REPORT-v1-g3.md` M07). Today's `resolveReceived`
  (`owner.ts:386-529`), each step with its tests' full conditions; `amount` is the receipt's paid amount
  (`amountOf(claim, ['paid'])`, possibly absent); attempts are the bill's, in (`effectiveDate`, `id`) order, an undone
  (`withdrawn`) one read only where a step names it:
  - T0 (`:424-433`), undone: the first undone attempt carrying the receipt's confirmation number, or, with `amount`
    present, of equal amount, with no conflicting number and dated within 5 days either way of the receipt; resolves
    `other_accepted` naming it, owner of kind `owner` on its last-held occurrence, else the home cycle; with neither,
    falls through.
  - T1 (`:435-443`), number, when the receipt carries one: the attempts carrying it; the first live one, else the first
    ended one. An ended one resolves by its `endedOn`; a live one by `knownRelation` (the same payment, or confirming a
    scheduled or assumed one) when the amounts are equal, else `other_accepted`.
  - T2 (`:445-457`), with `amount` present: accepted or scheduled attempts passing the same-payment test; one resolves
    by `knownRelation` (a same-payment one `other_accepted` on a later cycle when `laterCycle` finds one); several
    resolve `other_accepted` naming all, on the first's occurrence.
  - T3 (`:459-462`), with `amount` present: the first failed or cancelled attempt of equal amount, with no conflicting
    number, dated within 5 days either way; resolves by its `endedOn`.
  - T3b (`:468-479`), with or without `amount`: the first reported failure (this candidate's claims, the email's other
    claims, then the bill's stored ones; kinds `failed`, `returned`, `cancelled`) tied by confirmation number (the
    receipt's equals the failure's), or, with `amount` present and the two not both carrying a number, of equal amount
    (`anyAmount`) with the failure dated on or after the receipt and within its watch period, or the receipt dated within
    the five days after the failure. It resolves by the failure's date, owner of kind `owner` on the receipt's cycle
    (`assignReceipt`, else the home cycle), naming no attempt; with neither cycle, it falls through.
  - T4 (`:487-515`) the user's entries; T5 (`:519-528`) placement.

  The plan's order: each stage changes named steps, and every test keeps the conditions above unless a change names
  one. Each stage is reached only when the earlier ones collect nothing:
  1. *Number*: the complete live group first; a sole live match keeps T1, several ask. Otherwise the complete ended/withdrawn number group: any withdrawn member asks for the group, else C5. No amount tie or reported failure joins it. A number that only a reported failure carries goes to stage 3 at once, ahead of stage 2 (C13). Re-entry contracts state membership/placement and all-unplaceable handling precisely.
  2. *Amount, payments that went out or will* (T2 with T0's amount route): live attempts passing T2's test and undone
     attempts passing T0's amount test. One live attempt alone resolves as T2 does, but a scheduled or assumed one that a failed payment fits beside asks (C13); a set holding an undone payment, or
     several attempts, resolves `other_accepted` naming every collected attempt (C4). When this set holds an undone
     payment and no live one, the attempts T3's test fits join it, named too (B2). A reported failure adds nothing
     there: it has no id to name, and the relation is `other_accepted`.
  3. *Failures* (T3 with T3b, C5): every attempt T3's test fits and every reported failure T3b's test fits, by either of
     its routes, collected together. The relation comes from every collected date; the names and owner from the
     collected attempts alone; reported failures alone resolve as T3b does. A number naming a reported failure is
     T3b's number route, read here, after stage 1 and ahead of stage 2 (C13); it excludes no failed attempt T3 fits (C18-5f).
  4. *The user's entries* (T4), consulted only when no attempt and no reported failure fits (X8).
  5. *Placement* (T5).

  Pairs and their result:
  - A live number match with anything: the live payment (A23 (1)).
  - An ended number group with only amount-tied live/undone/failed members: the number group alone (C18-4e). An exactly numbered withdrawn member joins the number group, not an amount tier (C18-4g).
  - An ended number match with a reported failure tied by number: the ended ones alone, as today.
  - An undone-only number group with an amount-tied live payment: the number group, preserving C18-4c.
  - Live and undone amount ties: both (C18-4b).
  - An undone tie and a failed tie: both, `other_accepted` (C18-4f).
  - An accepted live tie and a failed tie, a failure reported by amount or a failed entry: the live payment, as today.
  - A scheduled or assumed live tie and any of those: both, `failed_after`, which asks (C13).
  - An undone tie and a failure reported by amount: the payment, as today.
  - Any amount tie and a failure whose number the receipt carries: the failure (C13).
  - An attempt tie and an entry: the attempt (C18-4d, X8).
  - A reported failure and an entry: the failure, as today.
  - Failed attempts and reported failures, by either route: all, by C5 (C18-5d, 5e, 5f).
- **Cards (C7, C7a and C7b)**: `CardSpec` (`types.ts:225-241`) is unchanged in shape; its `occurrences`, `options`, `attempts`,
  `payments` content changes at the builders `decide.ts:604-625` (reconcile, review), `:760-825` (`askCard`),
  `:664-692` (`several()`) and the proposal's `candidates` (`decide.ts:524`). The other producers (every one
  enumerated, research v1 g4 M10) are unchanged, each for a stated reason: `payment_row` (`decide.ts:753-756`) names
  only the attempt its own proposal allocates on the occurrence it lists; `earlier_open` (`:919-925`) and
  `past_due_after_payments` (`:942-947`) name no payment. A picker, a card whose `options` are the choices its answer
  picks among (`two_bills` and `several()`'s cards, `decide.ts:664-692`; `two_cycles`, `decide.ts:774-780`;
  `displace`'s `displaced_payment`, `displace.ts:85-89`; every producer with `options`, research p2 g4 M18), lists
  exactly its options' keys as its `occurrences` (sorted, de-duplicated), never a cycle it does not offer: the answer
  acts on the chosen option, and an attempt such a card names is the payment being placed, not a cycle the answer
  touches. So `two_cycles` naming a scheduled payment whose only allocations are reversed lists its offered cycles,
  not the cycle the payment was moved off (C18-7f), and the displacement picker never lists the displaced key (S-62,
  `displace.test.ts:98`). A link-several correction's card is not a picker: its `options` are the cycles of the
  payment anchors it offers. These are a subset of C7a/C7b coverage for split or paired payments. An added key is never an added choice. The displacement picker's stamps are its attempt's `revision` and the offered occurrences'
  `hostFingerprints` (HANDOFF's per-kind stamp table), not `cycleRevisions`; every engine write that ends or moves its
  suspended allocation also writes the attempt record (a failure or cancellation, `set_attempt_status`; a reschedule,
  `reschedule_attempt`), which raises that revision (`store/effects.ts:108-114`); the one allocation-only write, a
  later lineage re-keying an already-displaced key, is T-X11's (`displace.ts:58` skips such a key).
- **C7a, allocation coverage of a non-picker payment question (Slice 3).** Keep the
  unit occurrence, the C2 last-held key of each named attempt, and every host key
  listing each named user payment. Include also the occurrence of **every** allocation
  whose attemptId is a named attempt and whose reversedAt is absent. Do this for
  each question that names attempts, including failure Review, link-several Reconcile,
  receipt Ask and refund Ask. Use the actual attempt identifiers before conversion to
  display references, as used by the existing attempt lookup. Match by the same
  attemptId as the correction writer. Do not add a bill, current-host, amount,
  lifecycle or live-only filter. Suspended, merged and mixed marks without reversal
  are included. A reversal removes the allocation from this additional set even
  when another mark remains. Retain the independent last-held contribution in full,
  including when every allocation is ended. A missing key contributes nothing.
  Collapse duplicates and sort by C7's existing occurrence ordering at the end.
  Use the state at **evaluation** of the current unit, after earlier proposals in
  this call and before its own changes. Maintain the original reference to an
  earlier local record. No conversion to permanent IDs or new association inferred solely from
  an amount, anchor or user-payment string. Do not reinterpret a serialized reference
  to discover a new identity. No new requirement on external identity validation.
  This changes only question occurrence coverage. Keep the resolution, last-held
  ranking, candidates, options, IDs, amount, actions, bill list, changes and effects
  independently specified by C2/C4–C7. Payment rows, questions naming no attempts
  and real cycle pickers keep their earlier contracts. A split key can require a
  revision check even though the displayed action does not offer it. Listing it
  grants no new permission to change money. B3 remains the later issuance contract.
- **C7b, paired user entries (Slice 3).** Collect the unit, C2 last-held, unreversed allocation and explicitly named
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
- **Statement changes (C9, C10)** in `statementChanges` (`decide.ts:867-931`), with `balanceAsOf`, `balanceRestsOn`,
  `olderThanBalance` (`decide.ts:365-395`), `unclose` (`decide.ts:635-645`) and the throwaway-state pattern of
  `correctionFacts` (`decide.ts:429`). Emitted kinds are the existing `set_balance_assertion {occurrence, amountCents,
  statementDate}`, `set_closure`, `clear_closure`, `apply_statement`, `end_hold` (`types.ts:108-209`), applied at
  `state.ts:142-169`.

### Recorded array inventory

The independently enumerated current-source census is `REPORT-e1-gC.md`, M04/M05. All 29 typed context paths have one explicit disposition; `[]` denotes an element, not an instruction to discard duplicates.

| Context paths | Count | Proposed order and preservation |
|---|---:|---|
| `interpretations`; `interpretations[].claims`; their `amounts` and `identifiers` | 4 | Binding/revision, rank/date/kind, meaning, meaning/value; normalize children before parent ties |
| `otherEvents`; their `interpretations`; their `claims`; their `amounts` and `identifiers` | 5 | Event index and the same nested rules |
| `calendar.closuresAdded`; `calendar.closuresRemoved` | 2 | Text membership, keeping duplicates and values |
| `state.bindings`; `state.bindings[].signingDomains` | 2 | Binding/revision; nested text membership before the parent's tie |
| `state.host`; its `occurrences`; their `payments`; their optional `replaces` | 4 | Bill ID; due/key; paid date/payment ID; nested text membership before parent ties |
| `state.cycles`; `state.cycles[].openRedacted.paymentsToCheck` | 2 | Occurrence; nested text membership, optional redaction object preserved |
| `state.attempts`; `state.attempts[].evidenceIds` | 2 | Attempt ID; evidence sequence retained exactly |
| `state.allocations` | 1 | Allocation ID |
| `state.overlays`; `state.overlays[].evidenceIds` | 2 | Overlay ID; evidence sequence retained exactly |
| `state.pending`; `state.pending[].countedEmailPayments` | 2 | Operation ID; nested text membership before parent ties |
| Optional `state.reportedFailures`; its claim `amounts` and `identifiers` | 3 | Date/kind/observation ID with child claim normalization; preserve absence |

The separate verdict contains `verifiedSigners` and `reasonCodes`; both are unordered inputs and neither is copied into `context.observation`. Output proposal, change, action and effect arrays keep their designed sequence. Record codecs preserve array order, so equality of replay's three returned fields alone cannot prove recorded-context equality. Acceptance separately observes the complete proposal, raw context and codec round trip. DD-12's specified content-digest preimage excludes `inputs`; its producer and DD-26's non-clock-input digest are not built. No test may claim to verify an unbuilt digest producer by hashing a substitute object.

### Cases

One row per affected or introduced case, grouped by required behavior. "Final consumer" is the engine's returned
value: the `DecisionProposal` (outcome, rule, owner, changes, cards, candidates, facts), the combined view
(`combinedOf`/`combineCycle`: remaining, settled, rows) and `replay`'s result. Nothing outside the engine consumes
them at this revision.

**R1 · lineage (DD-09; 03:161; principle 7) · owner Slice 1**

| Case | Path | Acceptance observation |
|---|---|---|
| C18-1a The review's probe: $100 receipt Oct 26 (Auto), $0.00 statement Oct 28, return Nov 2; a host read lists a successor replacing the key | `displace` lineage → `reallocate` of the reversed allocation + `move_cycle_state` → `cycleFacts`/`combineFacts` on the successor | Before the move the replaced cycle reads remaining 10000, not settled; after applying the plan the successor reads remaining 10000, not settled, with the failed row present |
| C18-1b A replaced key whose only email state is an ended payment (triage 3 probe G1: owed 10000, no expected amount, no balance figure; a $100 email payment Oct 17 returned Oct 19; the user's $40 entry Oct 20 with intent `settled`; a successor replacing the key; the replaced key keeps a stored `CycleState` with no figures, as the store requires for an allocation's occurrence). The fixture's host read lists the $40 entry on the successor (owed 10000): whether a host carries an entry there is H-03's and unstated (research v1 g5 M13); the case asserts what the engine computes from that read | the gate now admits a key holding any allocation when a successor exists; the moved ended row reaches the settle test | The plan holds one move; the successor reads remaining 6000, not settled, as the replaced cycle did. Derivation: HANDOFF C4a's settle table, "a payment of either side dated on or before P now counts for nothing" (the Oct 17 payment, returned) ends the $40 entry's settle, so BillTap's side is 10000 less the counting $40. Left behind, the ended row would let the entry settle the successor (0, settled: the false "paid"); the unchanged engine plans no move at all here and the successor reads 0, settled (`research/REPORT-p2-g1.md` M02) |
| C18-1c Reversed, suspended and merged allocations on the replaced key beside a live one | lineage branch | Every allocation of the key is re-keyed to the successor with its marks unchanged |
| C18-1d No successor, only a reversed allocation (S-64 case e) | gate | The plan is empty (no move, no proposal); the existing S-64 tests pass unchanged |
| C18-1e No successor, a live allocation (S-62) | picker branch | Unchanged: one picker per attempt, `suspend_allocation` on live allocations only |

**R6 and R2 · the last-held allocation (NOTES A29 (3), A30 (3); principle 3) · owner Slice 1**

| Case | Path | Acceptance observation |
|---|---|---|
| C18-2a The review's probe: an ended attempt with two reversed allocations, Oct reversed first, Nov later, in both array orders | `occurrenceOfAttempt`, `cycleFacts` row | The decision's `occurrence` is Nov and the failed row is on Nov, in both orders |
| C18-2b A withdrawn attempt (supplied: a split payment partly displaced, then undone) with a live allocation L on one cycle and a suspended one S on another; both array orders and both id orders (S's `id` above and below L's) | `lastHeldAllocation`, `cycleFacts`' withdrawn row | In every order the withdrawn row (`withdrawnPayments`) is on L's cycle and `occurrenceOfAttempt` names L's cycle (NOTES A29 (3): live if any); today, with S's `id` above L's, the row is on no cycle |
| C18-2c Two allocations of one attempt reversed at one instant, one of them suspended before (a failure reversing a live and a suspended allocation together) | tie by meaning | The one without `suspendedAt` holds the row, in both array orders and both id orders |
| C18-2d A scheduled $100 payment on a cycle (notice of Nov 8); the cycle displaced with one open cycle left (its allocation suspended); a notice rescheduling it to Nov 11 (the suspended allocation reversed, a new live one on the open cycle); a receipt of Nov 11 confirming it (built so in `research/REPORT-p2-g1.md` M05) | `needsPlacing`, rows | The payment is a counted row on the new cycle and is not listed as needing placing anywhere; today the open cycle also lists it as needing placing |
| C18-2e Negative: a suspended allocation of an accepted payment (DD-09 (1)) | `needsPlacing` | Still listed on each other open occurrence until placed; the existing S-55 and displace tests pass |

**R2 · canonical order (principle 3; 03:21) · owner Slice 2**

| Case | Path | Acceptance observation |
|---|---|---|
| C18-3a Every existing `run()` input of the suite and every input of C18-3b to C18-3h and C18-8c (i, ii), each supplied array permuted (reversed and one rotation, each array alone and all together, deterministically) | `decide`, `replay` | Equal proposals (outcome, rule, owner, changes, cards, candidates, facts) and equal replays across orders. The existing inputs alone already give this today (none supplies two members of an array whose order matters, `research/REPORT-p2-g2.md` M07); the constructed inputs differ by order today in 194 of 450 variants |
| C18-3b A receipt carrying a due and a paid amount, `[due 9999, paid 4000]` and `[paid 4000, due 9999]` | `claimAmount`, `amountFields`, `withSigner` | Both orders: matched as 4000, card amount 4000, recorded locator the paid amount's |
| C18-3c A failure `[balance 20000, paid 10000]` against an accepted $100 payment | `resolveCorrection` via `claimAmount` | Tied to the $100 payment in both orders |
| C18-3d A statement under a minimum-due target with `[due, statement_balance]` and the reverse, no minimum | `statementAmount` | `expected` is the statement balance in both orders; the recorded locator is that amount's |
| C18-3e A credit `[paid X, credit Y]` matching an accepted payment of Y | `claimAmount` | Card amount Y in both orders |
| C18-3f A failed and a returned claim in one interpretation (F 10-12, R 10-14), both supply orders | `unitsOf`, `compareUnits` | The earlier-dated decides first in both orders; the payment's `endedOn` is 10-12 in both |
| C18-3g Two duplicate `current` views of one binding (supplied), both orders; two verified signers, both orders | canonical bindings, signers | Equal proposals and recorded `acceptedSigner` across orders |
| C18-3h `replay` of a stored decision with its `otherEvents` reordered | `replay` canonical events | Replay returns the recorded outcome and rule |
| C18-3i Guard (today already numeric; it catches a text comparison): event indexes 9 and 10; binding revisions 9 and 10 | numeric comparison | Event 9's units decide before event 10's of the same rank; revision order is numeric |
| C18-3m Guard (the built order, kept): two `received` events of one email, index 0 dated Oct 6 and index 1 dated Oct 5 (different numbers, one amount), both supply orders | `compareUnits` across events | Index 0's unit is decided first in both orders, whatever the dates (its proposal comes first): the cross-event order stays as built (B2) |
| C18-3j Guard (today replays match; it catches an id order that breaks replay): a call of twelve proposals | provisional ids `@N:M` | Each decision replays to its recorded outcome and rule |
| C18-3k Guard (today pure; it catches a canonicalization that sorts the caller's arrays in place): a deep-frozen input to `decide`, `replay`, `displace`, `applyChanges` | entry points | No throw; the input is byte-identical after the call; `applyChanges` keeps extra properties of its argument |
| C18-3l Negative: a receipt carrying only a due amount | receipt-only `displayAmount` fallback | It asks; `paid` is false; the card shows the due amount (NOTES:75-76) |


**Re-entry amount and recording cases (C3), against current `7fede55`.** Each amount permutation is tested separately from its required semantic result; equal wrong answers cannot pass.

| Case | Input and required final observation |
|---|---|
| C18-3n Missing scheduled meaning | A scheduled claim with due 10000 and balance 50000, first on a bill owing 10000, then on one owing 50000, in both amount orders: Notice, money `no_basis`, no created/rescheduled attempt, allocation or hold, and no amount locator borrowed from those fields. With a known schedule ID and a changed date, retain the existing identifier-only evidence behavior and leave its amount, date, allocations and hold unchanged. A correctly qualified scheduled operand remains usable. |
| C18-3o Missing credit meaning | A credit carrying paid 10000 and balance 50000 without credit: no amount match to either-sized attempt or manual entry and no refund card on amount alone. A valid confirmation-number match still asks about the named accepted payment, with no substitute amount displayed. A credit-meaning control keeps the existing correct match. |
| C18-3p Correction fallback cardinality | A correction without paid/scheduled uses one usable USD amount, including explicit zero, independent of its label; zero usable amounts and two usable alternatives give no amount tie. Unusable currency/absent cents are excluded from that count. An exact confirmation or schedule ID still follows its existing route when the amount is absent. Paid plus balance keeps C18-3c; paid plus scheduled keeps paid preference. A mixed due/balance correction must not end a payment merely matching whichever sorts first. |
| C18-3q Display cannot become payment evidence | Received claims with due alone and with due/balance: paid false, match `no_basis`, generic financial source, no Auto/payment/allocation/hold from that displayed value. The card displays the first canonical usable amount and its recorded locator/template metadata describes that displayed amount. Single and ambiguous owners use the same display rule. Paid present selects paid for display, provenance and financial facts as in C18-3b. |
| C18-3r Complete unordered nested inputs | Exercise all membership lists in the census with at least two distinct entries, reverse/rotate each independently and together. Whole proposals including `inputs.context`, raw serialized recorded contexts, and replay outcome/rule/facts agree. Include equal-parent-key contrasts for signingDomains, replaces, paymentsToCheck and countedEmailPayments so normalizing only after the parent tie fails; assert the relevant trust, uncertainty, flags or pairing result too. Include displacement and `applyChanges` returned state. Direct put_overlay starts with same-payment overlays holding distinct correction scalars, then input arrays are reversed: both orders inherit the scalar from canonical overlay order, proving normalization precedes its positional read. |
| C18-3s Evidence history and optional structure | An attempt with evidence prefix `[obs-z, obs-a]` keeps that prefix exactly; attaching/rescheduling/ending with a new observation appends it once, and attaching an existing ID changes no sequence. Existing overlay evidence sequence is retained in state and context. Optional replaces, openRedacted and reportedFailures stay absent when absent, empty when present empty; membership normalization preserves duplicates. Ordered changes/proposals/actions keep their existing sequence. Pin noncommuting attachment/creation and closure/clear controls from the interleaving matrix; optional reschedule notice retains its old value while an undated closure deletes closedAsOf. |
| C18-3t Public ownership and purity | Deep-freeze and independently permute `resolveOwner`'s event, optional email events and state collections with evidence sequences fixed. Compare its complete result and the promised ordering behavior to the same canonical inputs used by decide; do not claim the separate X13 output-shape defect is repaired. Normalize twice with identical result; all input bytes remain unchanged, including replay contexts and nested arrays. |

**R3 · several possible payments (03 "Possible match"; NOTES A23 (1)) · owner Slice 3**

| Case | Path | Acceptance observation |
|---|---|---|
| C18-4a The review's probe: undone `att-w` ($100, Nov 1, no number) and live `att-l` ($100, Nov 4, C123); a verified receipt of Nov 4 naming C123 (within five days of the undone payment) | `resolveReceived` step order | Attaches to `att-l` (same payment); no card about `att-w` (today it asks about `att-w`) |
| C18-4b An undone $100 payment of Nov 8 and a live accepted $100 payment of Nov 6, both tied by amount and date to a $100 receipt of Nov 10, no number; both id orders | step 0 joins the possible matches | R9.ask, `another_payment_email` with `attempts` naming both; owner of kind `owner` on the first's last-held cycle (today the card names the undone payment alone) |
| C18-4c Negatives: one live match, no undone payment; a number naming only an undone payment | | Attaches as today; asks about the undone payment as today |
| C18-4d Negative: an undone payment and a user's entry both tied by amount and date, no live attempt | entries are not possible matches here (X8) | Asks about the undone payment alone (`attempts` it, no `payments`), as today |
| C18-4e An undone `att-w` ($100, Nov 1, no number) and a failed `att-f` ($100, Oct 30, number C9, ended Nov 3); a verified receipt of Nov 4, $100, naming C9 | the number stage names the ended attempt alone | R9.ask, `failed_after` (the receipt is after the failure, 03:153), `receipt_after_return` naming `att-f` alone, owner `existing_attempt` `att-f`; today it asks about `att-w` |
| C18-4f The same two payments, the receipt naming no number (`att-f` within five days of it) | the undone payment's set takes the fitting failed attempt | R9.ask, `other_accepted`, `another_payment_email` naming `att-f` and `att-w` (in (`effectiveDate`, `id`) order), owner of kind `owner` on `att-f`'s last-held cycle (B2); today it names `att-w` alone |
| C18-5a The review's probe: receipt Nov 10, $100; reported failures Nov 12 and Nov 8 tied to no payment; both supply orders | `resolveReceived` steps 3/3b collect every fitting failure | Equal proposals in both orders: R9.ask, relation `failed_after` (the receipt is after Nov 8, 03:153), a `receipt_after_return` card with no `attempts` (a reported failure has no id a card can name), owner of kind `owner` on the receipt's cycle |
| C18-5b Receipt dated on or before every fitting failure | | Kept as evidence (R9.kept_as_evidence, no card, no change; as today) |
| C18-5c A failed attempt ended Oct 2 and a cancelled one ended Oct 9 sharing the receipt's number; receipt Oct 5; both supply and both id orders | step 1 collects every ended numbered attempt | R9.ask, `failed_after`, `receipt_after_return` with `attempts` naming both, owner of kind `owner` on the first's last-held cycle, in every order |
| C18-5d A failed attempt (effective Oct 1, ended Oct 10) and a reported return dated Oct 3 both fit a receipt of Oct 5 (step 3 by the attempt's date, step 3b by the return's five days); control: the attempt ended Oct 3 instead | the relation reads every fitting failure's date | Both: R9.ask, `failed_after` (the receipt is after one failure, 03:153), owner `existing_attempt` of the failed attempt, card naming it alone; today the first reads kept as evidence |
| C18-5e Guard (the unchanged engine gives it; it catches counting a reported failure as a second payment): one email: a return of accepted `a1` ($100, effective Oct 8) dated Oct 10, and a $100 receipt of Oct 12 with no number | the return decides first; the receipt fits `a1` (step 3) and the email's own return (step 3b), one failure | Owner `existing_attempt` `a1` (one collected attempt), R9.ask, `failed_after`, card naming `a1` alone: the same failure counts once |
| C18-5f A number tied to a reported failure (`reviewCycle7`'s pair): receipt C1, $100, Oct 10; a return C1, $100, Oct 14; no attempt: (i) the return stored as a reported failure; (ii) receipt and return in one email, both claim orders and both event orders; (iii) the return stored and dated Oct 8 instead, with a failed attempt `f1` carrying no number ($100, effective Oct 9, ended Oct 12), both supply orders; control: the return dated Oct 14; (iv) negative: the receipt carries C2 | stage 3: step 3b's number route (its amount route is closed when both carry a number), collected with step 3's amount tie | (i): the receipt is tied to the return: `failed_on_or_before`, kept as evidence (03 "Watch period"), owner of kind `owner` on the receipt's cycle, no attempt named; (i) and (ii): no `create_attempt` and the cycle not settled, in every order (`reviewCycle7.test.ts:35-54`); (iii): R9.ask, `failed_after` (the receipt is after the Oct 8 return, 03:153), owner `existing_attempt` `f1`, a `receipt_after_return` card naming `f1` alone, in both orders (today: kept as evidence, from `f1` alone); control: kept as evidence, owner `existing_attempt` `f1`; (iv): not tied to the return (relation `new`: a different number names a different payment, as today) |
| C18-6a A credit matching two accepted payments by amount within their watch | `resolveCredit` | Asks naming both |
| C18-6b A credit whose first match by (`effectiveDate`, `id`) has no allocation and a later match is allocated | | Tied to the allocated match, asks |
| C18-6c A credit naming one accepted payment's number while another accepted payment shares its amount | number names alone | Names only the numbered payment |
| C18-6d Negatives: one match; no match | | As today (ask; ignore) |

**R4 · cards list every cycle they name (DD-23) · owner Slice 3**

| Case | Path | Acceptance observation |
|---|---|---|
| C18-7a The review's probe: a failure fitting an email payment on Oct and the user's entry on Nov | reconcile card, `candidates` | `which_payment_failed` lists occurrences [Oct, Nov], `options` for both, proposal `candidates` equal to the owner's options |
| C18-7b Twin bindings of one bill, both reading one verified $75 receipt whose only open cycle is Oct 5 (`several()`) | | The option and occurrence appear once (today twice) |
| C18-7c (i) Two accepted $100 payments, Oct 20 on OCT and Oct 22 on NOV, and a $100 receipt of Oct 23; (ii) the user's $100 entries of Oct 20 on OCT and Oct 22 on NOV and the same receipt; (iii) a $100 credit of Oct 27 and the user's $100 entries of Oct 14 on OCT and Oct 20 on NOV | `askCard` | Each card's `occurrences` is [OCT, NOV], the sorted, de-duplicated union of the unit's cycle and each named payment's cycle (today [OCT] alone) |
| C18-7d A payment the host lists under two occurrences named by a correction | `paymentIds` | Listed once, sorted |
| C18-7f Negative: a scheduled $100 payment whose only allocation, on a cycle K now settled, is reversed (it was moved off K); a verified receipt that places it while two open cycles' windows have opened | `two_cycles`, a picker | `occurrences` equals the keys of `options` (the two open cycles) and excludes K, though K holds the payment's last-held allocation |
| C18-7e Negative: the displacement picker (S-62), whose attempt's last-held allocation is the suspended one on the displaced key | `displace.ts:85-89`, outside C7 | Its `occurrences` and `options` are the open occurrences it offers, never the displaced key; S-62 passes unchanged |
| C18-7g Split correction, synthetic S-78 | One named accepted 10000-cent attempt with 6000 and 4000 live on distinct keys O and N. Use a Review with that reference, then a verified Reconcile with a second matching payment on O. Vary allocation order and which live allocation ID sorts first. | Both keys exactly once in sorted order, for both questions. The unchanged C2 anchor may vary with ID. Keep each variant's owner, options and candidates derived from placement. No extra option when both anchors are O. Keep the claim amount, attempt and user payment identities, actions and empty financial changes. Contrast the trusted single linked correction, which reverses both allocations. |
| C18-7h Coverage independent of state rank | Repeated keys within and across attempts, missing host, live plus suspended, merged without reversal, overlapping marks, a reversed non-holder on a separate key and an entirely ended history. | Include unreversed keys once even absent from the host, plus the last-held contribution. No extra reversed-only non-holder. A wholly reversed attempt keeps its single last-held contribution. Unrelated attempts contribute no keys. Derive which rows count toward spending separately. |
| C18-7i Question paths and prefixes | Exercise the same live split through an accepted-payment receipt Ask and matching refund Ask. Change only the non-anchor allocation. Also use a same-call earlier payment then a question about that attempt, with a reference to its earlier proposal. | The affected set tracks evaluation-state membership. The additional key is visible before reversal and absent after reversal when no other contribution keeps it. Keep the anchor fixed for that comparison. The new attempt's ID, reference and coverage survive reconstruction. Preserve financial outcomes and actual choices. |
| C18-7j Negative and transport controls | A question with no attempt, a payment row, both picker exclusions 7e/7f, and a split Review or Reconcile with a secondary-only revision change. | Keep previous shapes for non-targets. For the split, observe all covered keys in the returned question and in the reconstructed proposal using stored verdict and engine context after JSON and generic Decision codec round trips. S6 must separately issue a question, change only the secondary allocation/revision or fingerprint and exercise each applicable answer, including a no-change control. Verify rejection or re-decision and exact write scope before shipping the action. This is an unbuilt S6 obligation, not a pure-engine assertion. |
| C18-7k Stored link off the allocation, S-78 | An accepted attempt allocated only to Nov 15, explicitly linked to a user payment on Oct 15. An unsigned, numbered return names only the attempt. Compare the same claim under an accepted verified verdict. | Review covers both keys once with Nov placement and no new payment choice or write. Verified correction fails the linked payment by overlay and reverses the attempt allocation. In the 10000-cent fully covered October control this makes October remaining 10000 instead of zero. Repeat the question after a JSON and Decision codec reconstruction, observing its full key list. Vary just the link, including an absent linked row and a competing eligible entry. Never fall back when a stored link is defined. |
| C18-7l Pair membership and identity controls, S-78 | No stored link. Give a split attempt an eligible partner on a secondary allocation, with that host ID also listed off the allocations. Vary host order, permutations, competing attempts and entries, existing overlay and DD-34 exclusions, missing keys, ended allocations, repeated IDs on the same and different bills, and an unrelated host ID spelled like the attempt. Compare a question explicitly naming the user payment and a same-call prefix that changes pairing. | Add exactly keys from the defined contributions. A secondary implicit partner can contribute an additional key. Do not add an unselected competitor, excluded pair, mere text match or invented key. Duplicate rows never duplicate keys. Assert the exact ordered union, anchor, named identities, options, choices, changes, amounts and replay. Keep 7e, 7f and payment rows as controls. S6 separately owes secondary-only stamp and action tests as in 7j. |

**R5 · one key per decision; refusal (04; C6; DD-47) · owner Slice 2**

| Case | Path | Acceptance observation |
|---|---|---|
| C18-8a The review's probe: two `received` claims ($100, $40) in one interpretation | `malformedEvidence`, `decide`, `replay` | `malformedEvidence` returns one `repeated_key` with `reason: 'malformed_evidence'`; `decide` throws naming it; `replay` of a context holding it throws |
| C18-8b Two events with one `eventIndex` | | One `repeated_event_index` (no `reason`); `decide` throws naming it |
| C18-8c Valid inputs that survive: one kind in two events; one kind in two interpretations of one event; both problems together | | `[]` for the first two; both problems, in order, for the third |

**R7 · a newer statement's figure (03:161; MN-62; D-012, D-013) · owner Slice 4**

Figures worked from 03:161 and MN-62 (`SCOPE.md`, Triage 2, "Newer figure held as of its date" column):

| Case | Path | Acceptance observation |
|---|---|---|
| C18-9a A: paid $100 Oct 26; $0.00 statement Oct 28; returned Nov 2; statement Nov 6, $135 due | C9 (a) or (b) | remaining 13500 |
| C18-9b D with a fee: paid $60 Oct 20 and $40 Oct 26; $0.00 statement Oct 28; the $40 returned Nov 2; statement Nov 6, $45 due (the $40 and a $5 fee) | | remaining 4500; then the $60 returned Nov 10: remaining 10500 (the $60, paid on or before Nov 6, failed after it). Today 4000 and 10000: the older figure still decides (a statement of $40 due could not tell the two apart) |
| C18-9c E: as A, then paid $100 Nov 4; statement Nov 6, $150 due | | remaining 15000 |
| C18-9d A's sequence through the return; a stored accepted $50 payment of Nov 4 on the cycle; statement Nov 6, $85 due; the Nov 4 payment returned Nov 8 | add-back under the newer figure | remaining 8500 after the statement; 13500 after the return (8500 plus the $50 paid on or before Nov 6 and failed after it). Today 5000, then 10000 |
| C18-9e The same statement read again (same date and amount) after a return reopened the cycle | C9 (c) | Nothing changes: the cycle still owes the returned payment |
| C18-9f A stored $0.00 "nothing due" closure of D (Oct 28), an accepted $100 payment of Oct 26 on the cycle, and a verified statement of D stating $50 due | C9 (d), D-013 | The closure lifts and $50 is the balance as of D: remaining 5000 (the Oct 26 payment is before D, already reflected). Today the expected arm subtracts it: 0, settled |
| C18-9g Negatives: an older statement (`reviewCycle13.test.ts:62-75`); a newer statement that sets no amount; S-42 E and F | | Unchanged: no change, assertion kept, S-42 pass |
| C18-9h Negative: on a card bill, a cycle holding a stored assertion of $80.00 as of D (supplied: an engine past due writes its assertion to the cycle due before D, so a statement of D never meets it on one cycle, `research/REPORT-p2-g5.md` 9h), then a statement dated D stating $80.00 due with a $25.00 minimum | C9 (c), a figure another email wrote | The assertion stands (8000 as of D, no new assertion or closure); `expected` 8000 and `minimumDue` 2500 are written, as today (D-013 governs the balance figure only) |

**R8 · the $0.00 statement (D-014) · owner Slice 4**

| Case | Path | Acceptance observation |
|---|---|---|
| C18-10a Q-A: receipt Oct 26 $100; $0.00 statement Oct 28; return Nov 2; both reading orders | C10 own cycle | remaining 10000, not settled, in both orders (statement first: reopen; return first: `set_balance_assertion` $0.00 as of Oct 28, no closure, no `end_hold`) |
| C18-10b Earlier-cycle statement/return, strengthened below: K due Oct15, L due Nov15; host owed 15000, paid 10000 Oct10 with settled intent; qualified zero-past-due statement Oct20; return Oct25, both orders | C10 matching and retained evidence | K ends unsettled, remaining 10000 on zero@Oct20, original transfer ended, with no statement closure masking the add-back; L retains its independently specified own figure. Re-entry proof table gives the full discriminator. |
| C18-10c A $0.00 statement on its own cycle with no ended payment (S-12 A) | | Closes `nothing_due` as today. For the distinct earlier open cycle in S-14 see C18-10t. |
| C18-10d A flagged payment alone (remaining zero, not settled) | the remaining-zero test | Closes |
| C18-10e Negative: an undated $0.00 statement after a return (T-X16) | unchanged | Closes, as today (the outcome named; T-X16 decides) |
| C18-10f Negative: a return dated only by its sent time, read before a dated $0.00 statement (Q-K) | C10 | The statement records $0.00 as of its date and the cycle owes the payment with no question; statement first, the return reconciles (pinned, `reviewCycle16.test.ts:69-72`); the two orders differ (T-X16) |
| C18-10g A cycle closed `nothing_due` as of Oct 10 by an earlier $0.00 statement (stored); a $100 payment of Oct 20 on it; its return dated Oct 28; a $0.00 statement of the cycle dated Oct 25; both reading orders of the return and the statement | C10's own cycle, an older closure present | remaining 10000, not settled, in both orders (03:161: $0.00 as of Oct 25, plus the Oct 20 payment that failed after it). Return first: it is decided covered against the Oct 10 closure, then the statement lifts that closure (`clear_closure`) and records $0.00 as of Oct 25; statement first: it closes (nothing owed as of Oct 25), then the return reopens |

### Reused mechanisms

- **The throwaway state** (`applyChanges(state, changes, -1)` read through `combinedOf`, `decide.ts:429`): C10
  reuses it for its "owes as of D" reading. What transfers: `applyChanges` is copy-on-write and never mutates its input
  (`state.ts:48-80`; observed on a frozen state, `research/IMPACT-c5-g7.md` M35); the throwaway ids `@-1:n` never
  leave the function. Its condition still holds: the host read holds the cycle's occurrence (else `cycleStateOrNew`
  throws, `state.ts:45`), which is true for the statement's own cycle and for each earlier open cycle the loop visits
  (both come from `bill.occurrences`).
- **The combined view's balance branch** (`combine.ts:146-168`): C9 and C10 write only `set_balance_assertion`,
  `clear_closure`, `set_closure`; the branch's arithmetic (assertion + add-back − payments after) is reused unchanged.
- **Sort-before-read** (`candidatesOf`, `occurrencesInOrder`, `entriesInOrder`, `billAttempts`): C3 generalizes it to
  every collection; the existing sorts keep their keys.
- **Refusal by throwing** (`bankingCalendar.ts:90,107`; `replay.ts:58`): C8 throws the same way; the seam calls the
  check first and does not catch.

### Seam closure

All source facts below are at 7fede55. Compact evidence keys refer to complete current
reports: A = `research/IMPACT-c7-gA.md`, B = `IMPACT-c7-gB.md`, C = `IMPACT-c7-gC.md`,
D = `IMPACT-c7-gD.md`, E = `IMPACT-c7-gE.md`, F = `IMPACT-c7-gF.md`, G =
`IMPACT-c7-gG.md`; their line numbers are report lines carrying executable anchors.
V6 = `research/VERIFICATION-6.md`. A new guarantee is labelled proposed; an unbuilt
application is never a current fence. V7 = research/VERIFICATION-7.md, finite lookup map and related-event argument.

| Seam | Writers | Readers | Serializer / sanitizer | Version / migration | Cache / hydration | Terminal rules | Delete / reset | Fingerprint / equality | Concurrency peers |
|---|---|---|---|---|---|---|---|---|---|
| DecisionInputs/context | Both decide loops and contextOf, G:9,55; proposed C11 v2 producer | replay/decoder/barrel, G:134,164; proposed internal replayProposal | Generic JSON unchanged, G:55,176; proposed C3 canonical states | Proposed v2 producer/reader switch; v1 decoder null/direct refusal; historical-only exclusion SCOPE 10 C8/DF-01 | Actual per-event cache G:9; proposed captured selectionState, P29/V6. proposed retain both complete typed populations, V7 global joins | Proposed exact key/nullable-kind uniqueness before ordinary evaluation; G:140 current fallback removed | No built application reset/hydrator, G:164; generic delete API remains, A:175 | Proposed canonical byte equality for snapshot elision; supplied store digest only, c7f A:69–105 | Synchronous pure calls G:9; future S6 guarded commit/version routing unbuilt, c7f A:112–129 |
| Canonical input/state and direct entry normalization | canonicalInput/State/Context/Displace, applyChanges return, A:27,71–123; proposed input and child membership normalization | All engine entry/readers, A:155; lower-level exported readers keep supplied-state API | Proposed nested-before-parent canonical text; generic codecs retain ordered arrays, A:27,175 | No record schema/version change, A:7; context envelope moves only with C11 | Copy-on-change, aliases retained A:102–151/V6 P29; no deep-detachment promise | Existing field/absence semantics A:102; no new duplicate rejection or identity policy | Existing ordered Change handlers A:102–123; no new reset | Primary keys, lazy tie text, duplicates retained A:27; proposed reason/list sorting, evidence sequence fixed | Ordered Change list A:125; unchanged KIND_RANK leaf dependency A:27; no async phase |
| Financial/display amount selectors | Proposed C3 claimAmount/displayAmount; built selectors enumerated B:77 | Ownership, facts, auto writes, holds, cards/provenance B:77–148 | Claim/schema/JSON unchanged B:9; missing/zero/source fields preserved | No record shape change B:9; future qualified extractor meaning/provenance obligation c7f B:43–76 | Selection per phase versus retained allocation/overlay B:160–209 | Proposed missing semantic value disables amount route, not independent IDs; no new positivity/cardinality refusal B:103,128 | No selector storage; existing attempt/cycle/overlay writers B:174 | Semantic comparisons B:77; canonical equal-meaning tie preserved under T-X7, B:47 | Meaning chosen before matching/write; operation order retained B:162; all money histories below |
| Receipt/credit CandidateResolution | resolveReceived/Credit, C:37, D:66; proposed full winning group before anchor | facts/rules, public owner, cards, context C:139; D:94–120 | Returned typed object, no separate codec, C:139; generic Decision writer unbuilt D:106 | Shape unchanged; proposed membership/anchor content only, C:139/D:76 | Cached resolution and later refinement G:9,25; proposed C11 reproduction | Existing receipt stages C:88; proposed C5 all dates; credit home/host fallback D:76, no new cross-binding Ask | No persisted resolver state, C:218/D:126; later lifecycle changes enumerated C:123/D:132 | Existing date/ID ordering; proposed full IDs/occurrences C18-4g/5g/6e–6i | Receipt/correction/schedule/credit/displace histories C:222/D:148; future act unbuilt D:106 |
| CardSpec and proposal candidates | Existing builders C:139/D:106; proposed C7/C7a/C7b payment union including unreversed allocation and paired host keys or picker offered keys | Engine return/replay observation; application declarations only C:139–168/D:106 | No built CardSpec persistence mapper, C:168; generic Card lacks member lists, c7f A:69 | Shape unchanged; S6 persistence/recovery obligation B3, proposed—new integration | No built actionable-card hydration, C:168/D:106; proposed S6 retains member lists | Existing actions/variants C:139–168; C7 changes coverage, not action authority | No built engine card delete/reset; app boundary C:168 | Proposed S6 stamps every listed cycle/host fingerprint B3; stored finalizer exists, not mapper | Pure proposal today; proposed S6 stale-answer/guardedCommit fences remain unbuilt |
| CycleState assertion/closure/statement metadata | statementChanges, unclose, pastDueChanges, applyChanges, generic store: F:65–81; proposed C9/C10 writes | Combined balance, isOpen/window, matching, holds, displacement, replay F:82–96 | Existing CycleState schema/codec F:65; no new field | No schema migration; proposed dated-zero evidence uses existing assertion F:30,65 | Local copied state; no built application hydration/commit bridge F:100/c7f A:112 | Closure dominates assertion F:30; proposed hypothetical-zero and evidence-only paths separate | clear_closure, move fields, generic delete F:65/A:102; existing user/redaction boundaries retained | Existing cycle/store revisions F:65; proposed equality/freshness C9/C10, equal conflicts T-X15 | Statement/correction/retry/lineage pairs F:106–152; future S6 atomic persistence unbuilt |
| Correction matching endpoint | Proposed internal helper beside ordinary watch helpers; E:26 current formulas | Proposed only current-binding failed/returned payment-date amount routes; E:60,77 | CivilDate return only; no persisted deadline E:163 | No host field/record/version change, E:163 | Recompute from supplied prefix E:118–161; do not promise arbitrary host-history invariance | Existing missing-context fallback; proposed inclusive union endpoint, same rival pool E:26,60 | No helper storage to delete, E:163; input transitions E:108–161 | Existing IDs/pairs and corrected amount/date E:44,60 | Statement affects ordinary W; payment/end/host changes affect prefixes E:118–161; C18-10r/s |
| Allocation occurrence/marks, carried C1/C2 | displace/reallocate/reverse/suspend/move, A:102/B:174; built Slice 1 | lastHeld, cycleFacts, owner/watch, C:72,123/D:27 | Existing record codec, A:7/B:174 | No shape change; marks retained by existing reallocate A:102 | Source snapshot unchanged by copied updates V6 P29; S6 hydration unbuilt | Shared allocation-state/last-held rule; C:72/D:27 | Generic delete, move/re-key and mark writes A:102/c7f A:112 | Existing store old/new occurrence raises, V4 P19; no new revision rule | Lineage/return/reschedule pairs C:242/D:148; target cycle state owed at S6 B3 |
| malformedEvidence result, carried C8 | decide checker, G:55/140; built at source | decide and replay, G:134; prospective S6 response | No stored guard state; schema-vs-engine distinction G:55 | Existing fresh guard retained; historical-only exclusion SCOPE 10 C8 | No cache/hydration for guard, G:9/55 | Repeated kind per interpretation versus repeated event index, G:140; distinct diagnostics | No deletion/reset surface for stateless guard, G:55 | Canonical diagnostic order; C18-8a–8c | Runs before decide work; source fence G:9; same kind in other events/interpretations allowed |

### Interleaving

The operation inventory is A M02/M03, B M06, C M10, D M13, E M16, F M19 and G
M20–M23. The rows include c7 and the generic observers traced by c8. Within one call the engine is
synchronous, pure, and has no durable commit, publication or acknowledgement
(A:102–151; G:9). An exception or stop before return publishes no partial proposal.
Returned values and an explicitly applied prefix are observable, so both orders are
still modelled; operation sequences are never treated as interchangeable sets.

For every row, an external stop after any prefix, after persistence but before effect
publication, during publication, or before acknowledgement is **outside the built
engine**. DD-08/S6 must supply one guarded transaction, recover committed results and
avoid reapplying them; that integration remains unbuilt. Before such a commit retry
from original inputs; after it recover its outcome. These are prospective obligations,
not results proved by pure-engine tests. Existing generic store identity behavior is
c7f A F02; it does not prove the missing producer's digest or transaction mapping.

| Op A | Op B | A → B | B → A | Stop after A | Restart / proof owner |
|---|---|---|---|---|---|
| Qualified dated zero statement S | Later-dated matching return R | Old-open path may close then R reopens; new payment-settled path retains zero then R adds back | R first, S retains zero without a dominating closure when add-back is owed | Pure A return only; externally applied prefix carries its dated figure | Same required final balance, Slice 4 C18-10a/b/o/p; S6 durable protocol above |
| S then R prefix | Exact S retry | C9 same-date/same-figure keeps the reopened amount | Repeating S before R then applying R yields that amount | Prefix records its current figure | Slice 4 C18-9e/10q; do not re-close on retry |
| Newer statement figure X@D | Return of pre-D payment after D | Assertion X, then add-back | Return first, assertion X plus dated add-back | Either supplied prefix stands | Slice 4 C18-9a–9d; same final amount |
| Statement S | Past due P with different dates | Newer eligible figure wins | Same date precedence independent of read order where admission holds | Prefix can have different temporary figure | C9 preserve; positive-covered admission remains T-X29, equal conflicts T-X15 |
| Zero closure of D | Positive statement of D | D-013 lifts to positive balance | Built reverse may close zero | Either prefix observable | Preserve explicit T-X15 difference; no false universal arrival-order claim |
| Dated zero statement | Return dated only by sent time | Return reconciles | Statement after return retains zero plus add-back without that question | Either prefix observable | T-X16 outside; preserve C18-10f difference |
| Older zero closure D0 and post-D0 payment | Return after D and later zero statement D | Return then statement lifts older closure and exposes add-back | Statement then return reopens under later date | Prefix can be closed | Slice 4 C18-10g; final figure agrees |
| Payment-dated return of A | Payment-dated return of B, same bill | B's end reads no other payment | A's end reads no other payment | Prefix carries one ended payment; a retry of either is `R6.already_ended` | Slice 4 C18-10u, 10v, 10x, 10y, 10aa. Same final payments and money in both orders where the next cycle's statement is stored. With none stored, the ordinary end applies: X42, 10w |
| Notice of a scheduled payment | Payment-dated failure of it, without a shared number, beside an older paid payment of the same amount | Both fit: asks, nothing changes | The failure ends the older payment where the correction end reaches it; the notice is not matched to it | Prefix after the failure alone owes the older payment's amount, with an alert | X42, C18-10z4 (22), (23) |
| Receipt of a payment | Payment-dated return of that payment | Stored payment, reached to the correction end | Correction ties to nothing; the receipt reads it as a reported failure to the same end. In one email both read the same end | Prefix after the correction alone is an alert with no record; S6 must supply `reportedFailures` | Slice 4 C18-10z, 10z2. Same end date; figures under X38, X40 can differ |
| Correction of a payment | Receipt of another payment on the cycle | The correction's end does not read the other payment | Same | Either prefix stands | Slice 4 C18-10u2: same money where the next cycle's statement is stored. With none stored, the other payment can lengthen the ordinary end: X42 |
| Lineage move | Return/correction on moved payment | Last-held key and all marks/figure travel; return reads successor | Return marks/figure then move preserves them | Moved or ended supplied prefix | Built Slice 1 C18-1a–1c; target-field conflicts T-X2 separate |
| Receipt | Withdrawal/Undo | Existing receipt result then later withdrawal | Withdrawn input makes receipt ask rather than recreate | Withdrawal writer is future S6, not engine proof | Preserve C4 stages/C18-4a–4g; S6 action obligations remain |
| Receipt | Failure/report evidence | Receipt evaluated before new evidence may record or ask; later failure applies its own rule | Later receipt reads all fitting dates and asks or keeps evidence by C5 | Different valid as-of prefix | C18-5a–5g; do not promise equal intermediate decisions; same-email rank retained |
| Credit | Another accepted payment / number learning / allocation move | Credit names qualifying group present then; later operation changes future read | Later credit names new group/key if it qualifies, or host/home fallback | Credit itself writes nothing | Slice 3 C18-6a–6i; stale action prevention is S6, unbuilt |
| Credit within one binding | Another candidate binding/home result | Multiple payments in one candidate ask with full IDs | A second nonnull binding interpretation makes several-owner credit ignore, irrespective of interpretation supply order | Returned proposal only | Preserve D:94–120; C18-6i cross-binding control, no new two_bills credit policy |
| First-main event selection | Same-event state updates / leftovers | Cache then-current selection; later evaluation reads accumulated state | A different preceding history captures its own selection, not provisional initial state | No durable cache | Proposed C11, C18-11a–11i; new live c7f G cases added on fold |
| Membership normalization | Parent ties / positional read | Normalize children before tie/read, yields canonical result | Raw-read then normalization may already have overwritten a scalar | No internal persistence | Slice 2 C18-3r/t plus direct overlay control; A:125 |
| Evidence append a | Evidence append b / number learning | Sequence a,b; first supplied confirmation wins | Sequence b,a; other first confirmation wins | Returned prefix retains its sequence/value | Slice 2 C18-3s preserves order and append-once; no evidence sorting |
| create_attempt | attach local ref | Creation then attachment takes effect | Attachment before absent creation is no-op; later creation has its initial evidence | Returned prefix only | Existing Change semantics A:125; C18-3s ordered-operation control |
| set_closure | clear_closure | Open at return | Closed at return | Returned prefix only | Existing ordered operations A:125; C18-3s, no change sorting |
| set_settled_amount | apply_statement expected | Statement removes settled override | Later settled override takes precedence | Returned prefix only | A:125; Slice 4 C9 metadata/figure cases preserve ordered writes |
| move X to Y | write expected on X | Old fields move, new X value stays X | New X value moves to Y | Returned prefix only | A:125; existing movement semantics, T-X2 target merge separate |
| Same-status put_overlay | Other status/correction overlay | Ordered scalar inheritance and status replacement | Reverse can select a different intentional operation value | Returned prefix only | A:102/125, C18-3r/s; input permutation canonicalized, change sequence retained |
| Optional field omitted | Field supplied in later write | reschedule omission retains; closure omission deletes as documented | Reverse obeys the last operation's distinct omission semantics | Returned prefix only | A:125; preserve in C18-3s; no generic omit-means-delete rule |
| Displacement/reschedule/correction | Next receipt/credit/statement | Next unit reads changed lifecycle, last-held key and counted rows | Earlier decision observes its earlier state; later change retains recorded context | Local prefix only | C:222–270, D:132–171, E:137–161; existing histories and new group/replay cases |
| Generic Decision put | Working get/list/index of the same key | Reads the replacement | Reads the original or absence | The working map can be discarded before commit | Reopen on original durable input. No proposal mapping assumed. IMPACT-c8-g4:105–113 |
| Working put A | Working put B on that key | Last accepted B wins | Last accepted A wins | An accepted prefix can be read within the transaction only | Existing field and text comparisons against original apply to final value. Memory commit swaps the map. IMPACT-c8-g4:105–113 |
| Generic memory commit | Read | Reads the committed map | Reads the old map | No claim of native crash durability | Re-read committed generic JSON before any engine decode. Application recovery stays with S6. IMPACT-c8-g4:105–113 |

### Consumer dispositions and outcome inventory

This reconciles the original inventories (DIAGNOSIS §§13–17) with the full current
c7 source inventories. No outside application is treated as a current protector.
Each line is also an outcome-identity entry; operation sets come from the named
independent reports. V7 identifies cross-bill reads. Retain their full invocation input.

| Outcome / identity | Operations and current consumers | Disposition / owning observation |
|---|---|---|
| Owner/unit and recorded input for one event | Binding/host selection, canonicalization, all resolvers, units/refinement, applyChanges, context/replay (A M03, G M20–23) | Changed C3/C11, Slice 2 3a–3t/11a–11i; ordered cached-unit histories. Full state at both instants (V7, Triage 11). Lower-level raw-state exports keep their current API. |
| Monetary operand/display/provenance for one claim | Every selector plus received/scheduled/credit/correction facts, matching, auto/schedule writes, card builders/withSigner (B M04–06) | Changed C3, Slice 2 3b–3e/3l/3n–3q. Preserve independent identifiers, statement priorities, zero and source metadata. Equal meanings T-X7, actual extractor FEAT-002/S6. |
| Receipt relationship/group for one interpretation | create/reschedule/attach/status/reverse/suspend/move, host/pending/report inputs, T0–T5, facts/rules/card builders (C M07–10) | Changed C4/C5/C7/C7a/C7b, Slice 3 4a–4g/5a–5g/7a–7l; every group member/date retained. Existing no-owner/global guards, sole scheduled placement and kept-evidence empty effects preserved. |
| Credit group for one interpretation | Accepted lifecycle, numbers, amounts, watch/last-held changes and host/home alternatives (D M11–13) | Changed C6/C7, Slice 3 6a–6i/7c; exact group first, all IDs before anchor. Cross-binding neutralization, paired-host separation and no writes preserved. |
| Remaining/settlement/balance date for one occurrence | Attempts/allocations, overlays/host payments, apply_statement, assertions/closures, unclose/pastDue, lineage, hold/end_hold (B M06, E M16, F M17–19) | Changed C9/C10, Slice 4 9a–9h/10a–10g/10o–10s; existing arithmetic consumed with new eligible evidence. Positive covered figure and earlier-revision past_due remain T-X29/T-X30. |
| Correction payment pool and date eligibility | Exact IDs, corrected host amount/date, ordinary watch, statement/settlement/counting/host changes (E M14–16; c11 G1 M01–M04, G3 M10–M11; V10 P36) | Changed C10a, C10d, Slice 4 10b/o/p/r/s/u–z3/aa; one pool, pairing and authority preserved. Payment-dated failures and returns from the current sender only, at three readers. Every other correction, credits, receipt placement and schedule windows keep the ordinary end on the current state (X42). |
| Allocation location and ended row for one transfer | Lineage/re-key, reversal, suspension, scheduled move, paired/withdrawn representation (A M02, C M10, D M13) | Carried built C1/C2, Slice 1 1a–1e/2a–2e; later slices preserve them. Target fields/pending lineage and scheduled-suspension visibility stay T-X2/T-X11. |
| Card target set for one question | Single/multiple receipt, correction, credit, several-owner and placement builders (C M08, D M12) | Changed C7/C7a/C7b, Slice 3 7a–7l plus group cases. Picker keys equal offered keys. Action transport, persisted member recovery and stale-answer handling are owed at S6, currently excluded from built behavior. |
| Serialized record / supplied identity / revision | Generic schema/codec/store transaction/effects and ID allocation (c7f A F02/F03) | Preserved interface and sequence semantics, no store edits. Engine raw-context/codec checks Slice 2 prove only that boundary. External contentDigest, renaming, restore and commit mapping remain unbuilt S6 obligations. |
| Invalid event identity | malformedEvidence then decide/replay (G M21–22) | Existing C8 fenced before work, Slice 2 8a–8c preserved. Context format check C11 changes v2 envelope only, not a new recursive record validator. |

Impact-only discoveries now accounted for include applyChanges' pre-normalization
scalar overwrite, operation-specific omission, current credit candidate-count behavior,
retained absent-host keys, ordinary report number bypass, every state-family alias and
cached-primary distinction. Their individual dispositions are recorded in DIAGNOSIS's
c7 fold. External bindings/host producers, extractor outputs, card actions, effect
publication, installed data populations and production digest identity are outside the
available source evidence. DF-01 resolves only the recorded new-repository retention
fact; no empty population is inferred from these source absences.

### Re-entry contracts: C10 matching and evidence retention; C11 replay

These amendments use recovery-r1 G1–G4, V6–V7 and c7–c8. Triages 10 and 11
establish their scope. They extend
the existing four slices without deleting any original acceptance. All example values
are synthetic. These are the current C4/C5/C6/C10/C11 contracts; the seam census and
slice acceptance lists above and below apply the same amended obligations.

#### C4/C5/C6. Group membership before placement (Slice 3)

The existing receipt stage predicates remain exactly those transcribed in Seams. Group
membership is computed before placement; neither “absent from host occurrences” nor
“unallocated” silently removes a matching member. Retained last-held keys are valid
anchors even when absent from the current host read (recovery-r1 G3 M08).

1. Receipt exact number: collect live matches first. A sole live member retains its
   existing known relation and scheduled-placement behavior. Several live matches ask
   `other_accepted`, naming every matching member. If no live match exists, collect
   **both ended and withdrawn** exact-number members. Any withdrawn member makes the
   whole group `other_accepted`; an all-ended group uses C5's date rule. No amount-only
   member or reported failure joins this number tier. The tier's existence prevents a
   lower email tier from replacing its members.
2. Receipt amount: keep the existing T2 live and T0 withdrawn predicates. A sole live
   match retains its relation/placement behavior. A group with a withdrawn or multiple
   members asks naming all; when it holds withdrawn and no live members, add every T3
   ended match as already required by C18-4f. C5's separate failures tier still collects
   all T3/T3b matches, including T3b's number route and absence/conflict/date conditions.
3. Receipt group anchor: first member in existing (effectiveDate,id) order whose
   last-held occurrence, else established receipt home fallback, is available. A group
   Ask/failed relation uses this anchor without pretending it is the only payment.
   Preserve all group attempt IDs and all C5 dates, including unplaceable non-anchor
   members. With no anchor, return the tier's existing null/no-owner result; never
   continue into a lower matching tier as though this group did not exist. The sole
   live scheduled special placement path remains as specified above.
4. C5 date rule: `failed_on_or_before` only if receipt date is on/before **every**
   collected failure date. A missing attempt endedOn prevents that result. Reported
   failures contribute dates, not invented attempt/payment identities. Their standalone
   owner placement remains assignReceipt then home. Original C18-5f conditions stay.
5. Credit: among accepted attempts, collect the whole exact-confirmation group if
   nonempty, otherwise the whole existing amount/watch group. Select the first member
   with a last-held allocation key; do not discard unplaceable group members from the
   IDs when any anchor exists. One member uses existing_attempt; multiple use ordinary
   binding owner at that anchor, all IDs, and `matchesPayment=true`. If the chosen email
   group has **no** anchor, proceed to the existing host-entry/home terminal path; never
   reinterpret an unplaceable exact-number group as an email amount group. The host
   tier's present filters are unchanged (including its ended-entry issue T-X18), and
   host IDs are not merged into a placed email group (T-X8). An absent host occurrence
   does not invalidate an existing allocation key. Higher-level candidate counting
   is unchanged: two nonnull binding interpretations (even for one bill, including a
   home-only result) remain several-owner credit ignore, not a new credit picker.
   Credit Ask and Ignore keep empty Change/Effect arrays (c7 D M12).

These changes add no claim of identifier uniqueness or of deployed no-allocation
records. G3 enumerates an allocation-complete invariant for decide/displace producers,
but exported applyChanges and typed engine inputs admit separate creation; group
placement is part of this resolver's accepted input contract. Multi-payment membership
must survive C7's card/occurrence projection and C11 replay.

New acceptance: C18-4g covers several live exact-number members and ended+withdrawn
number members, preserving sole named-live precedence over unrelated withdrawn amount.
C18-5g uses first unplaceable/later placeable failure members and dates on both sides
of the receipt; missing endedOn is not “before”. C18-6e covers first-unplaceable/later-
placeable credit members, C18-6f all-unplaceable exact-number with tempting different-
number email amount match, C18-6g same/different retained absent-host keys, C18-6h
exact-number precedence and unchanged host terminal fallback, C18-6i group permutation
plus complete named IDs/occurrences and replay, with a separate two-binding/home-only
control preserving several-owner ignore. Each states whether setup is an
implemented-producer history or a supported constructed input. None treats permutation
equality as proof of the required selected membership.

#### C10a. Correction-only stable matching endpoint (Slice 4)

The ordinary `windowOpens`, `watchEnds` and `watchEndsFor` semantics remain unchanged.
Introduce an internal correction endpoint beside them. For a payment mark `m`, bill
and last-held/host occurrence `K`, compute ordinary end `W` exactly as today. Find the
immediate next supplied occurrence in the existing due-date/key ordering (including a
canceled occurrence if supplied, as the present ordering does). If bill, K or next is
absent, return W, preserving its 35-day fallback. Otherwise compute:

- lead = 21 calendar days for monthly; otherwise round(0.7 * cycleDays);
- provisional opening = next.dueDate minus lead. **It reads no payment** (C12-1; the owner, 2026-12-23);
- provisional end = min(m + 35 days, max(m + 14 days, provisional opening));
- correction end = max(W, provisional end).

Use this endpoint only for **current binding revision**, kind failed/returned,
`dateMeaning: payment`, in the went-out email-attempt and corrected host-entry
amount/date routes of `resolveCorrection`. A mark must still be on/before the claim's
explicit date; both ends are inclusive. Accepted attempts and ended non-scheduled-source
attempts are the existing went-out class. Do not extend scheduled/never-out matching,
cancellation or credit watches. C10d applies the same end to the same claims where they
meet a receipt.
Earlier revisions retain their ordinary prefilter and ordinary amount watch. Exact
identifiers retain their existing precedence and conditions; no new identifier bound.

Ordinary and extra-window matches are collected in the same existing candidate pool.
One match cannot win before another is considered; multiple actual payments reconcile,
and linked host/email halves keep existing count-once deduplication. Trust, probation,
conflicting-number, correction finality, stale/balance-date and no-owner rules are
unchanged. No host field, stored deadline, persisted window snapshot or global window
policy is added. A later statement can still lengthen ordinary W; this bounded repair
does not promise invariance under arbitrary schedule/host/payment changes.

*Why no payment is read.* As built at baa5d7c, the provisional opening was raised to the day after the cycle's latest
counted payment. Another payment can have ended, can be read later, or can be kept as evidence and never recorded, and a
correction is decided once (DD-26). So the same emails left different amounts owed (C12-1). Reading ended payments as
they were paid settles only the first of the three (gate 185). An end that reads no payment settles all three.

*What this gives.* Where the next cycle has a stored statement date, the whole correction end is a function of the mark,
the cadence, the next due date and that date. With none stored, `windowOpens` starts from the same due-derived opening
and only raises it, so the correction end **is** the ordinary end, and every such result equals the one before this repair.

*What this costs.* A return later than that end does not tie. October owes $200; $100 paid Oct 10 and $50 paid Nov 1 are
returned Nov 2 and Nov 3, with November's statement of Oct 20 stored. October shows $100 owed in every order, as before
this repair, and the Nov 2 return alerts. The true figure is $200. On a cycle the $50 payment settles, a Nov 2 return
still ties only when November's statement is not yet stored, also as before. Both are X42, which release waits for.

This technical proposal fills D-014's earlier-cycle matching gap. It is not an owner-
selected algorithm or a recovered D-016 ruling. Its choice and alternatives are recorded
by the current designer after scope triage and brought forward at S3 acceptance.

**C10c** is withdrawn (the as-paid floor; the owner, 2026-12-23). Its reading is on file with X42.

**C10d. One function gives a correction its end date (X35).** C10a gave a stored payment a later end than the same payment read from a receipt, which broke NOTES A23 (3): with one $100 receipt and its return, October owed $100 when the receipt came first and $0 when the return came first or shared the email. One function now chooses the end by the correction's kind, date meaning and sender: the correction end for a payment-dated `failed` or `returned` claim from the current sender, otherwise the ordinary end. In one email, a correction that belongs to a payment the same email schedules (`namesScheduled` with any `scheduled` claim of the email for this bill; NOTES A17 (1), A18 (2)) keeps the ordinary end toward a receipt of that email, on both sides (closing review C22): it is about that payment, so the later end must not carry it to the receipt. The stored-payment reader has no such condition, for a schedule in the email or on record (closing reviews C23 to C25; Triage 20). It stays as built: an unnumbered failure or return that fits more than one payment on record, paid or scheduled, live or ended, asks. 03's rules are tried in order, and Reconcile (03:49, 03:158) stands before Alert (03:52). Each condition that picked the scheduled payment left a returned payment counted as paid, and made the result depend on whether the next statement was stored, which C10a exists to prevent. All three readers that tie a failure to a payment by amount use this one function: `resolveCorrection` for a stored payment, and `watchedAt` for `namesReceived` (a receipt in the same email) and the reported-failure branch of `resolveReceived` (a receipt read after the failure). `watchedAt` takes the correction claim for this. The cycle of a receipt that is not stored is still the one its date is assigned to in the current state. The allowance for a failure up to 5 days before a receipt is unchanged, and a match by confirmation number reads neither end nor sender.

*In one email a claim explains another only on the word of a claim the engine would act on (185-2; impact round c12; gate 193).* A stored payment is reached only after the return has passed 03's rules: a bound current sender, an accepted signature, a folder that counts, no probation. A receipt in the same email is not. If the later end applied to any pair, a return BillTap ignores could stop a real receipt from being recorded, and a receipt BillTap ignores could end the alert of a real return (`R6.same_email`), with nothing told to the user. Read in separate emails, neither happens. The two sides carry different risks, so each has its own condition; without it the ordinary end applies, as today.

- *A receipt explains a correction* (`namesReceived`, link `same_email`): the alert is given up, so the correction end applies only when **both** claims are *acted on*.
- *A correction explains a receipt* (`resolveReceived`'s reported-failure branch): the receipt is kept as evidence and the correction's own decision stands, so the correction end applies when **the correction** is acted on, whatever the receipt's own standing. Asking instead would let a tap record a payment already returned.

- *Acted on*, for each event of the email read alone: `resolveEvent({ event, state, calendar })`, without the email or `acts`, gives a single owner whose candidate is this bill's and not `earlier`; `acts(view, kind)` holds; and the claim, resolved by `resolveCandidateFor` against a candidate whose `claims` is that claim alone, **fits no payment on record**. For a correction that is `link: 'none'`, and it belongs to no payment the email schedules. For a receipt it is the route, not the relation: it reached placement (`owner.ts:525-534`, `new`, or held by a different payment on its cycle). `other_accepted` and `user_payment_differs` are also returned when the receipt fits a recorded payment (a later open cycle, several or undone payments, a number with another amount, `confirmChecks`; REPORT-v13 M01), so `CandidateResolution` gains an in-memory `unrecorded?: true`, set only by the two placement returns (`:532`, `:534`). Siblings are set aside because a return and its receipt in one interpretation would otherwise resolve each other (`same_email`, `failed_on_or_before`) and disqualify both, on a state a statement in the same email then changes (C13-2). A claim that belongs to a recorded payment says nothing about another: a return that ended an older payment must not also stop a new receipt, and a late copy of a recorded payment's receipt must not end a return's alert.
- *In one email, the later end is for a lone pair* (code review 2 of Slice 4; closing reviews C15 and C17; REPORT-v14, REPORT-v15). A receipt and a correction read in one `decide` call meet by the correction end only when the email gives the bill exactly **one** receipt and exactly **one** failure, return or cancellation. Otherwise both sides use the ordinary end, as before this repair.
  - Amounts, dates, numbers and standing are not looked at. A second receipt of another amount, with no amount, or from a sender the engine ignores, counts. So does a second correction of another payment.
  - Count what the email says of this bill, by every reading any of its bindings gives, event by event. Two readings of one event count once only when they agree in what the email says: `kind`, `effectiveDate`, `dateMeaning`, each amount's meaning, currency and cents, each identifier's meaning and value, `confirmationNumber` and `scheduleId`. How a value was read is not compared: an amount's `source`, `locatorId` and `templateDigest`, and `plainTextAgrees`. Two revisions of one sender hold their own locator (02:55), so comparing those would make two corrections of one notice (closing review C21). An earlier sender's template that reads another date or amount from the same notice makes a second correction or a second receipt (closing review C20), because the resolvers offer every reading to the other side. A return and a failure in one interpretation are two corrections.
  - A failure from `EngineState.reportedFailures` is not part of this rule. Its own decision is made, so nothing is given up on a receipt's word. (Its alert was raised, unless its own email explained it by a receipt or by a scheduled notice; the last form is X42's, Residual Risks.) It meets every receipt it fits by the correction end, whatever else their email holds (closing review C18; REPORT-v16). Counting receipts there would let a second receipt in the email decide whether a returned payment is recorded, by reading order.
  - A receipt read by a binding whose account number rules this bill out counts too. The bill still sees nothing of what it says. The only effect is the ordinary end.
  - *Why no exceptions.* A return is decided before the receipts, and its alert cannot be taken back in the call. Each version of this rule that looked at which other claims mattered missed one: a second payment, a second receipt just out of reach, a failure that reopens an earlier cycle, a receipt with no paid amount, a receipt that lends its number to a payment. In a lone pair nothing is left between the two: a statement and a past due are decided before the return, a scheduled notice and a credit after the receipt. A scheduled notice can still speak to the return, because the return's own resolution reads it. A return that belongs to a scheduled payment is therefore not acted on for this test, like one that belongs to a stored payment (closing review C22). A notice of another payment, such as the next autopay, changes nothing. So the receipt is then kept as evidence, and no question about it stands beside a dropped alert. Outside a lone pair the two same-email readers give what they gave before this repair.
  - It reads the email's claims alone, so replay repeats it with nothing new stored. It covers one call. A receipt in a later email can meet a failure that already explained another receipt, because a receipt kept as evidence stores nothing. That is X42's.
- `actsOn(env)` in `decide.ts` builds `acts` from the functions the facts already use: `mailOf(env)` is `inbox` (in spam a receipt is ignored, R2, so no pair stands there); `trustOf(verdict, [view])` is `verified_accepted`, for the receipt's view as for the correction's; and, for any kind but a receipt, the view is not on probation (R5).
- `OwnerInput` gains optional `acts`. Both `resolveEvent` calls in `decide` and the one in `replayProposal` pass it. Without it nothing is acted on and no event is resolved again, so the inner call does not recurse and the public `resolveOwner` keeps the ordinary end unless its caller supplies it. S6 passes it, or does not compare that answer with a stored decision's owner (B3).
- `Candidate` gains `acted`, the set of the email's claims that pass, worked in `candidatesOf` against the state the event is resolved in, **and worked again for each later claim of that event, against the state that claim is decided in** (closing review C19; REPORT-v17). An event is resolved once, at its first claim, and its candidate is kept. With a statement and a receipt in one event and the return in another, the statement can move which payment the return fits between the two readings, and the kept set would then give the return the later end and the receipt the ordinary one: the alert is dropped and the returned payment recorded. `refineUnit` therefore rebuilds `acted`, and nothing else of the candidate, before it calls `resolveCandidateFor`. Nothing is written between the return and the receipt of a lone pair, so both read one set. `replayProposal` reaches `refineUnit` through `decideUnit` with the same email and verdict, so replay follows. `candidatesOf` takes an `OwnerInput`. `emailClaims`, and `scheduledFacts` which reads it, do not change.
- A stored payment keeps its reader's present condition: the correction end unless the candidate is `earlier` (`owner.ts:642`). Its own decision applies the rest.
- A failure from `EngineState.reportedFailures` counts as acted on (B3). It ties a receipt read after it up to the correction end whatever the receipt's own signature or folder. The condition is the one a failure in the same email meets (Triage 18, gate 193).
- For the builder (gate 191): the set is matched by object identity, and replay builds the focal event apart from the email's list (`replay.ts:50-52`). Use the focal event's own claims, and the other events from the list.

*What this guarantees.* For a payment-dated failure or return and a receipt that the engine acts on, read in separate emails or as a lone pair in one, the three readers compute the same end **for the same mark on the same cycle** where the next cycle has a stored statement date. A receipt not yet recorded takes the cycle its date is assigned to, and another payment can change that cycle by settling an earlier one (X42). For that mark and cycle, no other payment, no payment's end and no settlement moves the end. With no statement stored, all three use the ordinary end, and what a stored receipt adds to that end is X42.

*What this does not change.* Every other correction (dated only by when it was sent, a cancellation, any other date meaning, an earlier sender) keeps the ordinary end on the current state in every reader, and so does a pair in one email that does not meet its side's condition. The guarantee is about the date, not every figure. A receipt kept as evidence stores no payment, so a dated balance gets no add-back (X40) and a variable bill's amount is not fixed by it (X38). A receipt several open cycles could own asks (X39). A payment already scheduled has its own 35 days (X41). All predate this repair and none is entered by it.

*Records and replay (gate 190).* `Candidate` and `acts` are built in memory on each call and never stored. Replay works `acts` from the stored verdict and the context's folder. It must also resolve the email's other events as `decide` did, and whether an event has one owner depends on all its readings. So `contextOf` keeps a related event whole (C11, "For related events"). Shape, version and decoder do not change. B3 states one input exactly (gate 191). `reportedFailures` is every failure, return and cancellation read earlier for the candidate bills, within 35 days of its effective date, whose own decision had one owner, that bill's current sender, who is still its current sender when the failure is supplied; a signature accepted for that sender; a sender not on probation; and no payment on record that it tied to. It counts whether it was found in the inbox or in spam, and also when it was decided `R6.same_email`. Trash, copies and set-aside mail are excluded. It is not the same-email rule: a verified return in spam counts (03:42), and one decided `R6.same_email` still answers a later copy of its receipt. Left out, either gives $0 owed in one reading order. The engine cannot check the sender: `ReportedFailure` carries no revision. The set has two readers, a receipt's relation and a scheduled notice's "still current" (`decide.ts:348-350`), and one list serves both. The reported route is built in the engine and available only once S6 supplies `reportedFailures`. The same-email route is one `decide` call.

**C10e. A receipt whose signature failed is never kept in silence (MN-45; REPORT-v14, finding 7).** `R9.kept_as_evidence` takes every receipt a failure explains, with no trust condition. NOTES A11 (1) made `mismatch` its own trust value so that a mismatched receipt about a known payment asks, and 05's MN-45 says a signature mismatch on a receipt is never silent. C10d lets a known failure explain a receipt up to 11 days longer, so this repair would add silent cases. The rule gains one condition: trust is not `mismatch`. Such a receipt falls to `R9.ask`. Its card is `receipt_after_return`, the kind a receipt after a return already has, with actions `record` and `reject`, `verified: false` and reason `receipt_of_returned_payment`; it names the ended email payments (`res.attemptIds`) or the user's entry, with C7a and C7b's coverage. `askCard` gains that one case, `failed_on_or_before`, before the amount-based cards, so the question always says the payment is held as returned. It is reached only when BillTap holds the payment as returned: an ended email payment, a failed entry, or a failure from `reportedFailures`, which names no payment, as `failed_after` does today. *The same email's own corrections are set aside.* A failed signature covers every claim of its email, and BillTap acts on none of its corrections, so they say nothing about its receipt. `reportedFailuresOf` leaves the email's own claims out when the email's signature failed, passed as one boolean on `OwnerInput` and `Candidate` by `decide` and `replayProposal` alike. The receipt is then resolved as if it were alone: several open months give `two_cycles`, another payment on the month `another_payment_email`, an early one its own card, and a plain one `ask_unverified` (closing review C19). The return in that email raises its own `failure_unverified` card, as today, so the user hears of both. Nothing about a correction's own decision changes. The reason's wording is for S7, listed for the owner (B2). Every other trust value is kept as evidence as before (03:33). *Its price.* If the user taps Record, October can show $100 or $0 by which was read first, because the receipt is asked about after the return and recorded before it. MN-45 requires the question. Nothing is recorded without the user's answer, and B3 has that answer decided with the failures then known, on record or reported.

#### C10b. Dated-zero retention without new settlement authority (Slice 4)

Keep the existing own-cycle C9/C10 qualification and hypothetical-zero arithmetic. For
an earlier cycle, first determine the existing old-open eligibility separately from
eligibility to retain evidence. The statement must pass the existing verified/current
owner admission; the zero past-due amount must pass **every** existing template,
locator, matching digest, fresh stamp, agreement and certainty condition; K must differ
from the statement's own occurrence and have due date strictly before the statement
date. A dated statement and a target other than statement_balance are required for the
new evidence path. No missing-date or minimum-only substitute creates zero evidence.

- **Existing open path:** retain the C10 hypothetical-state test before a closure.
  Set zero assertion at the statement date on a throwaway state with no closure and
  compute remaining using the existing combined arithmetic. If remaining is zero,
  close/end-hold under the existing eligibility; otherwise retain zero assertion and
  emit no closure/end-hold. Preserve C9's own-cycle statement metadata and replacement
  logic. Existing earlier-open card conditions remain on this path alone.
- **New evidence-only path:** an earlier occurrence otherwise skipped because its
  combined result is payment-settled can retain zero assertion at this date. Require
  host not canceled, no closedBy, no closedRedacted or openRedacted, settled=true and
  at least one counted payment. This path admits no existing statement/user closure.
  Require the dated evidence to be newer than `balanceRestsOn` when that is present;
  an equal retained zero is an idempotent no-op, while equal-date conflicting figures
  remain T-X15's boundary. It emits only `set_balance_assertion(0,date)` for K—no
  closure, clear_closure, end_hold, earlier-open card, payment/settlement action or
  monitoring effect. Its no-return result remains settled with zero remaining; its
  recorded balance basis becomes the dated balance, intentionally.
- **Preservation:** older/newer retained evidence, canceled/redacted/user-skipped and
  already statement-closed earlier cycles keep their existing treatment. The new path
  uses the current statement qualification as enumerated in c7 F M17; it does not add
  a separate probation rule absent from statement facts, or a new earlier-cycle
  certainty field distinct from the existing own-candidate certainty/agreement gate. Undated and
  statement_balance-target statements do not gain evidence or settlement on the new
  path. The normal old-open card path still runs where it did before. Retention does
  not change the statement's own-cycle amount/window or create a payment.

The distinction is required by X32: closure permission was used as the evidence-
retention gate. A prior payment can settle a cycle before the statement arrives, but
its later return must still read the qualified dated zero plus the return. Keeping
zero evidence must not expand permission to settle an earlier closed/user-owned state.
Current-producer positive-covered figures are a separate issue (X29); the proposal
changes no `pastDueChanges` admission rule.

#### C12. What a cycle owes is worked under every reading its statements allow; two figures ask (Slice 5)

**Required behavior.** R9, from 05 MN-04: a late failure notice for one payment never reopens a bill that another payment covers; 03's Correct row (03:48, 03:68). R2, 03:21: arrival order never decides what happened to the money. 03:161 and 07 step 5: a payment that failed after a statement is added back to that statement's balance. 05 MN-62: a payment a statement already counts never comes off it again. 05 MN-01: a past-due email never closes a bill. 00 principle 5: when rules cannot decide, BillTap asks a one-tap question; it never guesses. Principle 7: a false "paid" is the worse mistake. DC-14 (the owner, 2026-12-25): ask what the biller shows where the emails cannot settle the balance.

**Cause.** C10b writes a $0.00 balance on every earlier cycle that payments had settled, so that a later return is owed in every reading order. $0.00 cannot show an overpayment. $100 bill, $100 paid Apr 28 and May 6, $0.00 past due May 10, the first returned May 20: $100 owed as built, against a true $0 (`../build/C18-ADJ-5.md`, F1). Two older defects have the same root, that BillTap does not ask what a figure already counts: X60, where a second statement of what is left is read as the whole bill, and X56 (a), where a past-due notice read after the payment that answered it is lost when that payment is returned.

**What went wrong with the first answer.** Up to gate 257 this rule worked out which payments a statement already counted: the set whose sum came nearest, with exceptions for a payment five days either side and for one of exactly the statement's amount. Four checks in a row found a history where a clue pointed the wrong way, and Triage 23 and an outside review each found one more. The emails do not always hold the answer. So the rule now keeps to what they settle to the cent, and asks otherwise.

**The rule.** *What a cycle owes is worked under every reading its own statements allow. One figure is the answer. Two figures are a question.*

A *reading* is an amount as of a date and the payments it already counts. It leaves owed: the amount, plus the payments in it that ended after its date, less the payments not in it that stand; never below $0.00 (07 step 5). A reading is *real*, or only *possible*: nothing speaks against it and nothing for it. The cycle's own statements, with the $0.00 it keeps in its place among them, are read in date order, each against the readings before it (`src/engine/balance.ts`, new): of one date the larger amount alone, after a $0.00 of that date. A statement that prints no statement date is placed by the day its email was sent (rule 9). *Near* a figure means dated within five days of it either way, the fifth counted: a biller posts late and a user records late (03:33). A figure counts only payments that stood on its date. *A payment that follows a return is not in an older figure:* one dated on or after the day another came back makes up for that one, so no figure from before that return counts it (one exception, in rule 4).

1. *Where it starts.* The user's answer, where there is one (below). Else the first statement:
   - It says what the bill is, and counts no payment (07 step 4). Where it is BillTap's own amount, that settles the bill, and no payment near it is in it.
   - Where BillTap's amount, less payments, is its amount to the cent, it says what is left and counts those payments. They are chosen as in rule 2: every payment dated more than five days before it, and some choice of those near it. BillTap at $100, $60 paid Oct 1, $40 stated Oct 5: $40 owed. Where more than one choice fits, the one with the earlier payments counts, and what is left is the same: $40 paid Oct 3 and Oct 6, $60 stated Oct 5: $20. If the choice that counts holds a payment dated after the statement, both meanings are real: BillTap at $100, $50 paid Oct 2 and marked Oct 4, $50 stated Oct 3: $0 or $50. The same where only a payment recorded more than five days after it completes the sum (rule 3): BillTap at $100, $40 stated Oct 5, $60 entered with a date of Oct 12: $0 or $40.
   - Otherwise a payment dated before it may be in it or not, and both are real. A bill that varies, $60 paid Oct 1, $40 stated Oct 5: $0 or $40. $100 paid Oct 4, the first statement read for a new $30 charge, Oct 9: $0 or $30. One such payment is taken for the payment of it, and that it is in it is only possible: the only one of the cycle by then, within five days before it, and exactly its amount, as when autopay runs just before the statement comes. The same for any payment of its own day or after it.
   - Once the cycle rests on a later $0.00, a payment dated more than five days before the first statement is in it: the biller had posted it. Where that statement is BillTap's own amount, that it is the bill and counts none is real beside it: BillTap at $100, $100 paid Oct 1, $100 stated Oct 10, $100 paid Oct 12, $0.00 of Nov 1, the last returned: $0 or $100.
   - A first statement of $0.00 is read against the amount known for the bill (rule 6 or 8) or, where none is, by rule 7. Where none is and a statement above $0.00 follows it, it counts what was dated by it.
2. *A later statement that payments account for to the cent tells nothing new.* What a reading leaves owed then, payments in it that came back by then added, less the payments dated more than five days before the statement, less some choice of those near it, is its amount. It counts those. **One real reading that accounts for it is enough: the others fall away.**
   - $100, $60 paid Oct 1, $40 stated Oct 5: the $60 is in it. $40 owed; as built $0 (X60).
   - $100, $40 paid Oct 1, $60 paid Oct 8, $60 stated Oct 9: the $40 is in it and the $60 crossed it. $0 owed.
   - $100 stated and paid Oct 4, $110 stated Oct 5 ($10 or $110), $50 paid Oct 8, $60 stated Oct 12: $110 less $50. $60 owed.
   - *The amount of the statement before, once more, is a reminder.* Billers send them without regard to payments ("if you have paid, disregard this"). It tells nothing new, so each real reading that still leaves that amount before its payments stays as it was, and that counts as accounting for it: $100 stated Oct 1, paid Oct 2, $100 stated Oct 8: $0. $100 stated and paid Oct 4, $110 stated Oct 5 and again Oct 12: still $10 or $110. That a payment made since is in it, and as much was charged again, is only possible.
   - *But a payment made before the statement before may as well be in both,* and that is real too: a biller that has it and says twice that money is due should be asked about. A bill that varies, $50 paid Oct 1, $50 stated Oct 3: $0; stated again Oct 5: $0 or $50.
   - *And where a payment in a reading that was only possible has come back,* and the payments since bring that reading to the amount again, it is real beside the reminder. A bill that varies, $50 paid Oct 2, $50 stated Oct 3, that payment returned Oct 8 and $50 paid again the same day, $50 stated Oct 14: $0 or $50.
   - *A refund an email told of may be in a statement too* (rule 12): the other way round, and never surely. So the same is tried with the refunds dated by the statement or up to five days after it, beside payments dated by it, as many of the refunds as fit. Where that accounts for the statement and payments alone do not, it settles it: $100 stated Oct 1, $60 and $40 paid Oct 2, $100 refunded Oct 5, $100 stated Oct 8: $100, since after a refund the same amount is no mere reminder. $100 paid and $40 refunded, $40 stated: $40. Where payments alone account for it as well, both are real: $100 stated Oct 1, $30 paid Oct 2, $70 paid Oct 4 and refunded Oct 5, $70 stated Oct 8: $0 or $70. The same holds for a first statement read against BillTap's amount (rule 1); and where that statement is BillTap's own amount, or BillTap has none, payments and refunds before it that come to nothing may all be in it.
3. *A later statement that no real reading accounts for shows a charge or credit no email named.* These are then real, side by side:
   - *The statement by itself.* A payment dated more than five days before it, or that every reading before it counted, is in it, and so is every refund dated by it. Any other near it may or may not be. One is certain: a payment of its own date or after it, and exactly its amount, pays it; that it is in it is only possible.
   - *The statement by itself, with a return already in it.* A payment it surely counts that came back in the five days after it may have come back before the biller stated it, and the email said so later. Then the return adds nothing to it. $100 stated Oct 1 and paid Oct 5, returned Oct 10 with a $25 fee, $125 stated Oct 12, the return's email of Oct 13: $125 or $225. The same if $125 is stated again before that email comes.
   - *A reading that was only possible,* where payments account for the statement from it by rule 2. It is real from then on. Beside it, the only reading of the statement by itself that is real is the one in which no payment near it is in it.
   - *A payment the biller had not posted yet.* Take what a real reading leaves owed then, and take off it only some of the payments dated more than five days before the statement, or none of them, and some choice of those near it. Where that is its amount to the cent, it is a reading too: $100 stated Oct 1, $40 paid Oct 2 and $30 Oct 3, $70 stated Oct 10: $30 or $70. It is not used where a possible reading already accounts for the statement by rule 2, and the payments it had put in the statement before were all dated by that one: then nothing needs to be unposted.
   - *A payment the user recorded late.* The other way round: take off what rule 2 takes off, and one or more payments dated more than five days after the statement. Where that is its amount to the cent, it is a reading too. $100 stated Oct 1, $60 paid Oct 3, $40 stated Oct 5, the $60 entered with a date of Oct 12: $0 or $40.
   - $100 stated and paid Oct 4, $110 stated Oct 5: $10 or $110. $100 stated and paid, a new $30 charge paid Oct 8, $30 stated Oct 9: $0 or $30. $100 stated Oct 1, $30 paid Oct 9 and marked Oct 11, a $35 charge, $105 stated Oct 10: $75 or $105.
4. *A $0.00 counts what was dated by it, and may stand for a credit.* A payment dated up to five days after it is in it where the reading needs it to reach $0.00: $100 paid Oct 31 and marked Nov 2, $0.00 of Nov 1, returned: $100 owed. A reading that still leaves something owed on that date is dropped when another does not. What was paid beyond the bill stays with the reading as a credit. So $100 paid twice, $0.00, one returned leaves $0, and both returned leave $100. Where refunds are dated by the $0.00 there are two readings: without them, and with as much of them as the payments still cover, which leaves less credit. If every reading leaves something owed, a payment or credit BillTap never saw closed the gap: the $0.00 stands by itself, and that it counts a payment dated just after it, one that follows a return included, is only possible.
5. *What is only possible counts under a $0.00.* While the cycle rests on a $0.00, every reading counts, for leaving one out would let BillTap say "still paid" on a guess. They all give $0 until a payment comes back. Elsewhere only real readings count: a payment made two days after a statement asks nothing.
6. *BillTap's amount* (`owedCents`, for a bill not marked as varying: 07 step 4; 03:108) stands for the bill where no statement above $0.00 gives one. It is trusted as the owner chose (DC-14); see the limits. One payment larger than it says that it may be out of date. So where nothing else says what the bill was (an own statement above $0.00, the user's word, or a past-due notice of exactly BillTap's amount), and on BillTap's amount it would read paid, the bill may have been that payment's amount too. BillTap at $50, $100 and $50 paid, the $100 returned: $0 or $50. While the payments stand this changes nothing.
7. *Nothing says what the bill was* (it varies, `owedCents` is $0.00, or the amount was assumed from the usual range): under a $0.00 the bill was at least the largest payment dated by it or near it, and at most the sum of those of them that had not come back by that $0.00. Each is read through that $0.00 by rule 4. One payment returned is owed whole, also one marked the day after the $0.00. With two of $100, one returned: $0 or $100. $80 paid, $0.00 of Nov 1, returned Nov 2, $80 paid again Nov 3: $0, since the second follows the return.
8. *The user's whole bill* is less every payment that stands, as stated. It answers the statements read before it, as built.
9. *A statement that prints no statement date,* only a due date, gives its figures as of the day its email was sent. Every email has that day (03:21), and it is the date a claim gets today where none is printed (02:229; NOTES A20). It places the figures among the others, and a $0.00 of the cycle's own closes it as of that day, so a payment that comes back later is owed (03:161), where as built its date was unknown and the return went to Reconcile. Such a statement still opens no window, writes no balance above $0.00 and settles no earlier cycle. $100 stated Oct 8 and paid Oct 10, then "$30.00 due Oct 28" sent Oct 16 for a new charge: $30.
10. *An entry of the user's just like the payment that came back* (its amount, dated within five days of it and not after its return, not marked as another payment) may be that payment entered again. BillTap holds both facts and they fit two figures, so the higher one leaves the entry out, whether or not a statement of the cycle has been read: a receipt of Oct 10 for $100 returned Oct 14, then an entry of $100 dated Oct 12: $0 or $100.
11. *A past-due notice older than the $0.00* is a reading of its own: its amount, which counts what was dated by it. It is read through that $0.00 by rule 4 alone, never beside the statements' readings. Where the payments after it do not bring it to $0.00, the $0.00 stands by itself for it, and counts what was dated by the $0.00. Neither figure is below what it leaves: a late charge comes after the bill (07:383; 05 CYC-41).
   - $100 stated Oct 1 and paid Oct 20, a notice of Oct 21 for $110, $10 paid Oct 24, $0.00 of Nov 1: $0. The $10 returned: $10. The $100 returned instead: $100. One payment of $110 on Oct 20 in place of both, returned: $110.
   - $100 paid Oct 16, a notice of Oct 18 for $100, $0.00 of Nov 1: $0, and $100 if the payment comes back.
12. *A refund is money that went back, on its own day* (DC-15). Each verified refund or credit read for the bill is kept (`note_credit`). By itself it changes nothing: no balance, no payment, and no question but its own (03:114; MN-13). It counts in two ways, and no other.
   - *A figure of the biller's speaks for it:* rules 2 to 4. The user's answer holds the refunds dated before it too, and one of its own day or up to five days after may be in it or not. A figure that holds a refund is not raised by it again.
   - *A payment came back and was not made good.* That is: it came back after the date of the newest figure given for the cycle, by its own statements, its $0.00 or the user's answer, and less is paid now than was at some time since. Then a refund that no figure holds adds its amount to the higher figure, whether it is dated before the return or after it, and whichever email is read last. (A reading that counts payments but not a refund dated by its figure takes that refund for none of this bill's money, and adds nothing.)
     - $100 paid twice, $100 refunded, one returned: $0 or $100; $40 refunded: $0 or $40. $130 paid once, $30 refunded, returned: $100 or $130.
     - Money the bill needed counts the same: $100 paid Oct 5, $40 refunded Oct 8, $40 paid Oct 15 and returned Oct 20: $0 or $40. $60 and $40 paid, the $60 refunded, the $40 returned: $40 or $100.
     - The refund told after the return: $100 paid Oct 4 and Oct 6, the first returned Oct 10, $40 refunded by an email of Oct 12: $0 or $40.
     - Returned and paid again: nothing is asked, whatever was refunded. $100 paid Oct 5 and Oct 6, the first returned Oct 8, $100 paid Oct 9, $100 refunded Oct 12: $0. The payment of Oct 6 returned as well: $0 or $100.
     - No refund: $0, and nothing is asked (MN-04).
   - *How much.* Its amount, and no more than was paid by its day: a payment of the next five days counted, and one that came back in the five days before; all refunds together, no more than was ever paid by then. Where the email gives no amount ("Your payment was refunded.", 02:216): the payment it names, else the largest one paid by then. One number is one refund, however many emails tell of it; without a number each email counts, since they may be two: $40 told on two days: $0 to $80. One that names another cycle's payment by its number counts there alone; every cycle of the bill reads the others. Where the user answered "Not paid" to the refund's own question, the payment's end says it, and the refund no longer counts beside it (`ended`).
   - *One of exactly the amount of a payment that came back in the five days before it* is that return told again: $100 paid Oct 4, returned Oct 8, a credit of $100 on Oct 9: $100. It counts only as far as other payments stood then, or more had been paid than the bill: $60 and $40 paid, the $60 returned, a credit of $60 the next day: $60 or $100.
13. *A later bill may have used what was paid beyond this one.* The biller has it only until then. Each of a later cycle's own statements says so where it is lower than BillTap has that bill, less what was paid on that cycle by then. It took all there was beyond this bill, where it is lower by as much or more; a $0.00 took no more than what BillTap has that bill at. Where BillTap has no amount for that bill, since it varies or `owedCents` is $0.00, any amount may have a credit taken off it, so any own statement says so. A payment or refund within five days of that statement, either way, may have been there or not; a payment made because another came back was not. The statements are taken in date order, and what one used is not there for the next.
   - The higher figure is then what a reading leaves with that much gone. While every payment stands it is the same, so nothing is asked.
   - $100 a month, October paid twice, November's own statement of $0.00, one returned: October $0 or $100, November $0. The same where November's first statement said $100 and its second $0.00.
   - October paid with $130, November's $70, returned: October $100 or $130, November $70. November's $100: $100, and nothing is asked.
   - A bill that varies, October paid twice, November's $80, one returned: October $0 or $100, November $80. BillTap can't tell whether $80 is November's bill or what a credit left of it.

The two figures are the lowest and the highest that the readings which count leave.

**Two figures.** `CombinedCycle` gains one optional field, `atLeastCents`, there only when the two differ. `remainingCents` is the higher. So every reader built or planned works without knowing of the field, and errs the safe way: the cycle is not settled, its reminder stays on, and nothing closes it. A reader that shows money says it is not confirmed (B3). The field is worked out when read. Nothing is stored for it.

**The question** (`balance_check`, a new card kind; `balanceQuestion`). A proposal that leaves a cycle with two figures it did not have before adds one card: the cycle, the two figures, the payment that came back if one did, and three answers.

| Answer | Action | What it writes |
| --- | --- | --- |
| Nothing due | `still_paid` | The user's answer: $0.00, on that day |
| Enter balance | `balance_is` with an amount (new) | The user's answer: that amount, on that day |
| Check later | `not_yet` | Nothing. The card and the reminder stay |

- *What an answer is.* The user has just looked at the biller, so it is the newest word on that day. `balanceAnswer` gives one change, `answer_balance`: it lifts a closure, sets the balance the cycle keeps, and keeps the answer itself in one optional field, `CycleState.answered`: the amount, the day, the payments BillTap counted then, by every name each goes by (an entry's own, and the email payments held as it), and the amounts dated that day that it had read. Without that field the answer would be one more statement among those that raised the question. The field moves with a replaced occurrence, as the kept figures and credits do (`MOVED_FIELDS`), and all four are cleared with the cycle's email details (05 MN-70).
  - *Nothing due* is a $0.00 of that day. It is read by rule 4 after everything that came before it, so a credit it hides is kept: $100 stated and paid Oct 4, $110 stated Oct 5 ($10 or $110), $100 paid again Oct 6, nothing due on Oct 10, the second payment returned Oct 14: $10, not $100 (MN-04). Entering $0.00 is the same answer.
  - *An amount above $0.00* can hide no credit. It answers every figure dated by that day, and everything after is read against it alone. It counts the payments dated before that day, and those of the day that BillTap counted when the user answered. One of these that comes back in the five days after may have been back already, as in rule 3: both.
  - *A payment of that day that BillTap is told of afterwards, or any dated in the five days after it,* may be in an amount already: the user pays, looks, and the receipt bears the posting date. Exactly the amount, it pays it: $100 entered, $100 paid that day or the next: $0. Any other, smaller or larger, is read both ways: $100 entered, $40 dated the next day: $60 or $100; $20 entered, $80 dated the next day: $0 or $20. One dated later still may be in it only where it completes the sum from what the statements before the answer left: $100 and then $40 stated, $40 entered, $60 recorded eight days later: $0 or $40. After "Nothing due" rule 4 says all this already, and it matters only if the payment comes back.
  - *What BillTap learns afterwards of the answer's own day may have come after the look,* and is read both ways, as before it and as after it. A payment BillTap still counted when the user answered, that came back that day: nothing due in the morning, the only cover returned in the afternoon: $0 or $100. A statement or notice of that day that BillTap had not read, and that gives another amount: nothing due, then $30 stated that day for a new charge: $0 or $30. What it had read by then is answered. One dated before that day, whenever it is read, is answered too (03:161).
  - *It is about this bill.* The biller may show the whole account, so the card asks for what is due beyond what later bills' own statements already say (B3).
  - It is the newest word until something newer arrives. A notice dated after it becomes the balance as built, lower or higher: $120 entered Oct 7, a notice of Nov 5 with $80 past due: $80.
  - A payment dated later comes off it, a later return adds back, and a later statement or $0.00 is read against it like any other (rules 2 to 4): $25 entered Oct 7, $20 paid Oct 8, $5 stated Oct 12: $5.
  - It is no receipt, no whole-bill amount, and does not undo the return. The user's word on the whole bill moves it no more than it moves any balance, as built.
- The question follows from the state before and the state after (`balanceQuestion` reads only those), so it is asked whenever a change leaves two figures that were not there before it, however they arose, and a repeated email asks nothing. The same pair is asked again if an answer settled it and something new brings it back. When a figure changes, the new card replaces the old one; when the two become one, the open card is withdrawn, since it asks nothing any more (S6; B3). A change that arrives without an email, a payment entered or undone in BillTap, asks through the same function when S6 decides the cycle again (B3).
- *The return itself is never in doubt.* The payment is marked failed and its allocation reversed exactly as today, whatever the balance is. The outcome stays Reopen (`R6.failed.reopen`): the reminder comes back. When the lower figure is $0.00 the effect is `payment_failed`, high, which is true, and not `payment_reopened`, which would say the bill is owed. Any other claim that leaves two figures with $0.00 the lower, a statement, a notice or a receipt, raises `payment_needs_review`, medium, in place of `payment_reopened` where that was due. Where the lower figure is above $0.00 the bill is owed in every reading, so the events are the ones the higher figure raises today. A change made in BillTap raises no event: the card is enough. When something new settles a question at its higher figure, the card goes and no event is raised: the cycle already counted as owing that. A refund that raises the question has this card in place of its own ("Is October still paid?"), whose answers it holds; a refund's card still open is withdrawn when the question comes later (S6, B3). A second reason, `balance_unconfirmed`, records the two figures.
- Correct ("the bill stays paid") needs every reading to be covered.
- *While it is open* (impact round c18). Every built reader of what a cycle owes takes the higher figure: which cycle is open, matching, the partial payment's card, coverage, a $0.00's closure. A receipt read on it is decided as today on a cycle that owes the higher figure. A scheduled payment moves the reminder to its backup time only when it covers the higher figure; the cycle is then covered in every reading once it is paid. The question stays open through both.

**What stays from the earlier form**, each cleared at gate 252 and unchanged unless said:

- *One order over the cycle's own statements.* The cycle's amount is the one given by the newest of its own statements that gives one above $0.00; of one date, the larger (`givesFigure`). The minimum due follows the same order on its own. A $0.00 replaces no statement's amount and keeps the user's. A late statement opens no window, moves no balance or hold, and closes nothing. `CycleState.expected` and `minimumDue` keep an optional date of their own, and `apply_statement` an optional `figuresAsOf`.
- *A cycle never owes less than a figure the biller showed still leaves*, for each figure not older than the balance the cycle keeps. For a past-due notice, step 5 on its amount and date. *Changed:* first, where a statement before it, or BillTap's amount where there is none, less payments near it or less none, is its amount to the cent, it counts those payments and no others, one dated just after it included: $100 stated, a notice of Oct 22 for $40, $60 with a date of Oct 23: $40, where as built $0; a notice of Oct 22 for $100 on a $100 bill, $105 paid Oct 23: $0. Only where nothing accounts for it: a payment dated in the five days after it that would clear it and is not exactly its amount may be in it already: a notice of Oct 22 for $5, $100 with a date of Oct 23: $0 or $5. For the cycle's own statements, their readings. It raises both figures, and only raises (gate 248): an ignored notice closes nothing (MN-01) and settles no question. A cycle whose balance is its newest statement's own figure is read as that statement is.
- *The figures are kept.* `shownOwed`: each dated past-due amount above $0.00 a verified notice showed (`note_owed`). `ownStated`: what each of the cycle's own statements gave (`note_stated`). *Changed:* it now keeps every $0.00, which closes N5 and N6 of Triage 23, and the amount of a statement that prints no date, with the day its email was sent (rule 9). Both are sets, so reading order leaves no trace; both move and join with a replaced occurrence (DD-09). *New:* `credits`, each verified refund or credit read for the bill, with its day and, where the email gives them, its amount (else that of the one payment it names) and number, and `ended` once the user answered it "Not paid" (rule 12). `figuresShown` works the list out from the two; a notice older than the newest of two or more own amounts above $0.00 is left out.
- *Which notice moves the balance* (`belowShown`), and that a notice's fact `contradicts` is true when its figure raises what is owed.
- *A closure stands only while no payment it reflected has ended since* (closing review C29): the cycle then rests on the $0.00 of that date. *Changed:* a payment dated up to five days after that date is one it may have reflected (rule 4). A closure that rested on a lower amount becomes its $0.00 balance when a late figure leaves the cycle owing. *New:* and it stands only while its $0.00, read as the balance of its day, leaves nothing owed. A refund, a later bill or a payment read after the return can end that, so the check runs after every decision, over the bill's cycles (`closuresThatFall`).
- *Never in silence.* A past-due notice that makes a paid cycle owe has Reopen's card and alert. A statement that does raises `payment_reopened`, high, or asks, as above. A first statement on its own cycle is that cycle's ordinary opening.
- *The seam.* `EmailCycleFacts` and `EmailCycleView` carry the required `amountKind` and `figuresShown`. *Changed:* a figure's date is optional there. *New:* the optional `refunds` (rule 12) and `laterBills` (rule 13), which `cycleFacts` works out from the bill's cycles.

**X61, in the same function.** A link to an entry BillTap no longer lists is over, and the email payment counts again (DD-30 (4); `cycleFacts`, `linkOf`). An accepted one counts as paid, where as built neither side did. $100 held by both sides, $0.00, returned ($100 owed), then the user deletes the entry: $100, where as built $0, in silence. S6 owes the same (B3, HANDOFF); the engine no longer rests on it.

**Bounds.** A choice is looked for among at most six payments (64 choices). Beyond that only "all" and "none" are read. No search runs over a cycle's whole history.

**Limits, stated.**

- *BillTap's amount alone.* On a bill not marked as varying, with no statement that shows another amount, or with one that shows the same, BillTap's amount is taken for the bill. Where it is too low, a returned payment is owed only up to it, and a bill paid in two parts can read paid: BillTap at $50 for a $100 bill, $50 and $50 paid, $0.00, one returned: $0 against a true $50 (as built $50). Where it is too high by exactly a payment near the first statement, that statement reads as what is left: BillTap at $120 for a $100 bill, $20 paid and $100 stated: $100 against a true $80. Where it is too high and no statement shows it, a returned payment is owed up to it: BillTap at $120 for a $100 bill, $100 paid twice, $0.00, one returned: $20 against $0. The owner accepted the first (DC-14).
- *A bill with no known amount that was overpaid.* Its largest payment is taken for the bill, too high: $100 paid on a $60 bill, $0.00, returned: $100 against $60, as built.
- *The payment of the first statement.* The only payment by then, made within five days before the first statement read and exactly its amount, is taken for the payment of it (rule 1). Where that statement gave what was left, it **can read paid with money owed**, as built: a bill that varies, $50 of $100 paid Oct 1, $50 stated Oct 3: $0 against $50, until a second statement says so again. To ask at once would ask every month of everyone whose autopay runs just before the statement comes.
- *A payment recorded after a statement that already counts it, and exactly that statement's amount*, reads as the payment of it, too low, **and can read paid**: $100 stated Oct 1, $60 paid Oct 4 and marked Oct 6, a $20 charge, $60 stated Oct 5: $0 against $60, as built. To ask here would ask of everyone who pays a changed statement in full. The same after an answer. On the first statement read the same holds for a payment of any amount recorded on its day or later: a $105 bill that varies, $20 paid Oct 3 and $40 Oct 8, the first statement read gives $45 on Oct 8: $0 or $5 against $45, as built $0. To ask there would ask of everyone who rounds a payment up.
- *An overpayment that left without a trace.* BillTap can't know it: a refund no email told of, or only an email whose signature fails; a next bill BillTap has at a wrong amount. Then the return is told as "corrected" and no reminder comes back: **too low, and can read paid**. BillTap has November at $40, the biller had it at $140 and took October's extra $100 off: $0 for October against $100. The message of the return says what to check (B3).
- *A refund alone* (the owner, DC-15; MN-13). $100 paid, $40 refunded, and nothing after it: $0 against $40, **and can read paid**. Where it is a payment's amount its own card asks, and the next statement settles it (rule 2). The same where the payment that came back was made good, or came back before the biller's newest figure.
- *A refund that two bills could own* counts on neither, by the ownership rule: a credit acts only with one owner (03 "Matching", rule 4; MN-50). **It can read paid.** This one is a choice and not something BillTap can't know, so the owner sees it by name.
- *A refund told as a return is.* One of exactly the returned payment's amount, within five days after the return, adds nothing on a bill that was not paid beyond its amount: $100 paid and returned, and $100 refunded as well: $100 against $200. The bill is owed either way. S-71 pins it.
- *A refund with no amount in its email* is taken for one payment, the largest. One email for two of them gives a higher figure that is too low.
- *A payment the user takes out of BillTap because it was refunded,* and not by the refund's own question, leaves the refund counting beside it. If the other payment then comes back, BillTap asks, and the higher figure is too high by the refund. The lower one is right.
- *A next bill on a fixed amount that is lower by less than the overpayment* is read as a new price, since a biller uses all of a credit the bill has room for: October paid twice, November's $80 in place of $100, one returned: $0 for October.
- *A credit that lowered the bill* (a courtesy credit) is not taken off, since no credit proves a payment (03:114): too high by it, as built, until the next statement. After a return it is read as a refund, so BillTap asks, and both figures are too high by it or more; the answer settles it.
- *The same amount stated again is taken for a reminder.* Where it was not one the figure is too low, and **can read paid**, as built: the payment failed and no email said so ($100 stated Oct 1, paid Oct 2, $100 stated Oct 8: $0 against $100), or exactly as much was charged again ($100 stated, $40 paid, $60 stated, $40 paid, $60 stated again: $20 against $60; as built $0). To ask here would ask on every paid bill whose biller sends reminders without looking: 9,795 of 60,000 drawn months, against 1,412.
- *The answer is about one bill, and the biller may show the account.* $60 and $40 paid for October, which varies, $0.00 past due on November's bill of $100, the $40 returned: $0 or $40 for October, and the biller shows $140. A user who enters $140 makes October owe it beside November's $100: too high, until the next statement. The card asks for this bill alone (B3).
- *A payment made before a $0.00 but marked after another came back* is taken to make up for that one: on a bill with no known amount too low, and can read paid, as built. Where the bill is known it asks.
- *A charge no email showed.* $100 and a $10 fee, $100 paid twice, $0.00, one returned: $0 against a true $10: too low, by the charge, and can read paid. The next notice shows it.
- *An account to the cent can be a coincidence*, and errs either way. Too high: $100 stated, a $50 credit no email named, $50 stated, $50 paid the next day: $50 against a true $0 (as built $0). Too low, by the size of the charge, and can read paid once the rest is paid: $100 stated, $40 and $20 paid on one day, a $20 fee, $60 stated: read as the $40 alone (as built low by more).
- *A payment the biller posts, or the user records, more than five days late* asks where the sums meet, or leaves a reminder. Otherwise it is taken by its date. Posted late, too high. Recorded late, too low, and it **can read paid**, as built: $100 stated Oct 1 and paid Oct 6 but entered with a date of Oct 17, a $5 fee stated Oct 7: $0 against $5; $100 paid Oct 30 and marked Nov 8, $0.00 of Nov 1, returned Nov 10: $0 against $100.
- *A credit no email showed,* with no $0.00 yet, leaves the bill owing by that much, too high, as built: $100 stated, $20 credited, $80 paid: $20 against $0.
- *A notice counts every payment dated by it* (03:161). So a payment that crossed a notice in the mail is taken to be in it, too high: $100 paid Oct 20, a notice of Oct 22 for $100, $100 paid again Oct 24, $0.00, the first returned: $100 against $0; and so is one made on the notice's own day in answer to it. Each as built when the emails are read in date order; a notice read late now gives the same figure, where as built it was lost. One read when later payments had answered it lowers nothing, so two orders can differ: MN-01 governs.
- *A return dated on or before a statement* is in it (03:161), as built. Where the biller had not posted it yet that is too low, and can read paid: $100 paid Oct 5, returned Oct 11, a $0.00 dated Oct 12: $0 against $100. The spec settles it so ("one dated on or before it is already in the balance"), and six built tests pin it. One dated more than five days after a statement that had it already is added once more: too high. For a past-due notice that holds for any later day, since a return is not read both ways there: $100 stated Oct 1 and paid Oct 10, taken back by the biller on Oct 17, a notice of Oct 18 for $100, the return's email of Oct 19: $200 against $100, as built.
- *A notice with a fee in it, paid with a little more,* asks: $100 stated, a notice of Oct 22 for $110, $115 paid Oct 23: $0 or $110. The $10 is a charge no statement showed, so the payment may be in the notice already. It goes with the next statement.
- *A notice and then an own statement of the same amount* asks, though the notice explains the amount, since a notice never sits beside the statements' readings (rule 11): $100 stated Oct 1, a notice of Oct 8 for $110, $110 paid Oct 10, $110 stated Oct 13: $0 or $110.
- *Reading order.* The figures depend on it only where they do as built (X55: a cycle a statement closed keeps the first $0.00's date, so a later $0.00 does not settle what came back between the two; an `owedCents` of $0.00 with no payment read yet, which keeps no $0.00), and in some such histories BillTap asks in one order and says $0 in another. In 999 drawn histories 34 differ by order, 139 as built. Three differ that did not: X55's. None of the false "paid" that are left depends on the order.
- *An answer given before a payment shows at the biller* counts it as shown there, too high: $100 stated, $40 paid Oct 12, $120 stated Oct 13, the user enters the $120 still shown that day: $120 against a true $80, until the next statement or notice. The card says that a payment of the last few days may not show yet, and offers Check later (B3).
- *A part payment soon after a changed statement or an answer asks*, also where nothing is wrong: $100 stated, $110 stated Oct 5, $50 paid Oct 6: $60 or $110; $100 paid Oct 6 and $10 Oct 7: $0 or $110. Paid in one sum, exactly, that day or after, it does not ask; a larger sum does ($120: $0 or $110). The true figure is one of the two, and the question goes when a later statement settles it.
- *A return whose email shows only the day it was sent* goes to Reconcile when that day is after the balance's date (03:161), as built, and now also when it is more than five days after one of the cycle's own statements that may count the payment and that nothing accounts for: there the day decides what is owed. Read before that statement, it is taken as dated: too high, the order dependence S-76 pins for a balance.
- *A payment marked in BillTap as settling the bill does settle it* (DD-45), where BillTap's amount stands for the bill.
- *Payments split over two cycles* come back on one of them (X33): too low on the other. A figure later waived still counts: too high.

**Alternatives.** (a) The nearest set, with exceptions (the form of gates 255 to 257): answers more cases without asking, and four checks in a row found a false answer. (b) Triage 23's smaller rule, which errs toward owing wherever it cannot tell: right on every case the checks raised, but it tells a paid bill it is owed, with a high alert, and may prompt another payment. The owner chose to ask (DC-14). (c) The outside review's rule, under which BillTap's amount never settles a return: safest, but the plain case, a fixed $100 bill paid twice with no own statement, would ask although 07 step 4 names BillTap's amount as the bill and the first $100 already closed the cycle on it. (d) A balance type with a "resolved" and an "unresolved" arm in place of a number: every reader must handle it, and no reader exists yet to need it. The optional field errs the safe way when ignored; an arm that is not handled does not compile, which is its merit, so B3 names the readers. (e) A new outcome beside Reopen: Reopen's effects are exactly what is wanted, the reminder returned and the payment marked failed; only its card and its event differ. (f) Take C10b out: gives back a false "paid" when a single payment is returned. (g) For a refund: let S6 supply the refunds it has read, as it supplies `reportedFailures`. No built test would change. But those come from the evidence store, which Disconnect erases (04), and an open question would then turn into "paid" without a word. (h) For a refund: a cap at what was paid beyond the bill by its day (the form of gate 266). It misses a refund of money the bill needed, one told after the return, and one a statement already shows. (i) Ask after every return of a bill paid twice: safest, and it asks where nothing speaks against the other payment (MN-04).

#### C13. A receipt that fits a failed payment does not confirm a scheduled one by its amount alone (Slice 6)

X28, widened to P1 by adjudication 5 (`../build/C18-ADJ-5.md`, F2). Same at f91b06b.

**Cause.** $100 is paid May 2 and returned May 3; the biller schedules a retry of $100 for May 4. A receipt for the first payment, read late and with no number, fits the scheduled retry by amount and date (T2). A live tie is read before a failed one (T3) and before a reported failure (T3b), so the receipt confirms the retry: `R9.same_payment`, $0 owed, nothing shown. The true figure is $100. The premise behind that order, that such a receipt records no payment, holds for an accepted live payment, which counts already. A scheduled one does not count until a receipt makes it a paid one. The same happens where the number the receipt and the return share is known only from a reported return: the amount tie is read first.

**Rule.**
1. *It asks.* Where the receipt's amount alone (T2) ties it to one live payment, and that payment is scheduled or assumed, and a failed payment fits it too, by the test that already ties a receipt to one, BillTap asks. The failed payment is a stored failed or cancelled attempt (T3), a reported failure (T3b), or an entry of the user's own that failed (T4). 03:29 and 03 "Possible match": a claim that could belong to more than one payment asks.
2. *A number comes first.* A receipt whose number a reported failure carries, and no stored attempt does, is about that failed payment. It is read before every amount tie, by the whole of C5's stage 3, so a failed attempt that fits by amount still counts beside the report (S-73 F3/F4): kept as evidence when dated on or before the failure, asked about when dated after. 03 "Payment attempt": claims that share an identifier describe one transfer.

*The question* is the one a receipt after a return already asks: relation `failed_after`, `R9.ask`, card `receipt_after_return` with Record and Reject. It says a payment came back, which is what the user must weigh. The card names the scheduled payment first and then every failed attempt that fits; failed entries are in `paymentIds`. Its cycle is the scheduled payment's. It asks whatever the receipt's date and standing, as a receipt after a return does today: one whose signature is not confirmed asks too, where it was ignored as weak evidence for the scheduled payment. No rule, relation, card kind or stored shape is new. "Record" on a card that names a scheduled payment confirms that payment and records no second one (S6; B3). Under rule 2 the receipt is about the failed payment, so its card is today's: it names no payment where the failure is only reported, and a scheduled payment beside it is left as it is, for its own receipt.

*What stays.* A number that names the scheduled payment confirms it (T1). A failed payment whose number differs from the receipt's does not fit, so a retry's receipt with its own number confirms the retry. A live payment already accepted keeps its receipt as more evidence, whatever failed beside it: no money moves. A receipt more than five days from the failed payment does not fit it. Several live ties ask as today, with the card for another payment. A number ties a receipt to a reported failure whatever the amounts and dates, as today. The other order, the receipt before the return, is as built: the return ties to the payment the receipt confirmed, or asks which payment failed.

*Its cost.* The retry's own receipt, within five days of the first payment, now asks where it has no number, or where BillTap never read the first payment's number; so does a receipt after the user cancelled one autopay and scheduled another. One tap, against a returned payment that reads as paid (principle 7).

*Rejected.* Keeping the receipt as evidence without a word when it is dated on or before the failure: hides a genuine receipt where the scheduled payment is not a retry. Asking only when the receipt's date is not after the failure: the spec's own test takes a receipt within five days to be about the same payment, so a later date does not tell the two apart.

#### C11. Original unit and selection snapshot, DecisionInputs version 2 (Slice 2)

Keep original forward decision scheduling and refinement. At the **first actual main-
loop resolution** of each reached event, cache `{ units, selectionState }`, where
selectionState is the then-current state used by `resolveEvent`. The provisional
whole-email resolution is only an ordering schedule and never supplies this snapshot.
The state transformer produces new values; hold the selection-state value without
mutating it. Normal and leftover paths pass both that cached state and the current
pre-unit evaluation state to `decideUnit`/context capture. Direct internal callers may
default selection state to their evaluation state when they perform no earlier cache.

Preserve the **complete normalized EngineState already supplied** at each
instant. Explicitly select bindings, host, cycles, attempts, allocations, overlays,
pending and reportedFailures when present. Keep all their rows with duplicates,
including historical keys absent from host, cross-bill matches, provisional IDs,
and the full nested ordered evidence. Absence stays distinct from an empty list.
No record deduplication, winner substitution or per-bill state filter is allowed.
Do not capture the outer DecideInput, unrelated events, mail bodies or other store data.
No new read or validation rule is introduced. The application owns limiting the
invocation to the candidate data it supplies, as in the existing S3 interface.

For related events only, union all bills of all views for focal interpretation
binding IDs across both instants. A related event is one with an interpretation whose
binding ID has a view on those bills in either state. Keep it **whole**, with its
interpretations for other bills, and drop every other event. Keep all focal
interpretations. This preserves the email claims selected by owner.ts:96–100 (V7), and
what C10d reads: whether a related event, read alone, has one owner (gate 190). Until
C10d, only the related interpretations were kept, because nothing read the others. Canonicalize both states under C3. Store `selectionState: null` exactly
when the canonical serialized states agree (stableStringify after C3, including
ordered sequences), otherwise retain both complete states.
A difference outside a focal bill counts. If a later unit used a provisional record
introduced earlier, replay reads its retained value and identity directly. No
prior proposal is reapplied. Hypothetical changes within evaluation start with
the same lookup populations as in forward execution.

`DecisionInputs.version` becomes literal 2. Its three outer keys remain version,
facts, context. Context has these **14** required keys:
`eventIndex`, `eventKey`, `kind`, `interpretations`, `claimKind`, `observation`,
`otherEvents`, `copyOf`, `freshness`, `calendar`, `homeZone`, `now`, `state`,
`selectionState`. `unitOwner` is removed. `eventKey` is the original cached unit's
exact key, including `:owner`; claimKind is the original nullable claim kind, including
nonnull kinds on single-bill/multiple-cycle owner units. The state is still the
particular unit's pre-evaluation state; selectionState is required but nullable.
No field contains a previously selected answer in lieu of reproducible inputs.

Replay rebuilds environment/events exactly as before, resolves the event against
`selectionState ?? state`, and constructs its units with the ordinary unitsOf. Select
exactly one unit matching **eventKey and nullable claimKind**. Absence or nonuniqueness
throws the existing cannot-reconstruct class of error. Evaluate that original unit
against the retained pre-unit state using normal refinement and the stored verdict.
Remove first-kind selection, coarse owner matching and the placeholder-owner fallback.
Do not select a result using stored facts or the outer recorded owner. This restores
cached candidate view, revision, primary claim and original resolution before the
normal per-claim refinement; secondary claims still see evaluation-state payment facts.

Public `replay` still returns `{outcome, ruleId, facts}`. An internal-file exported
`replayProposal` returns the reconstructed proposal for direct identity assertions;
it is not exported from the engine barrel. Tests compare subject, binding/payment/
occurrence selection and relevant candidate/card identities in addition to the public
triple. No new promise of identical setAside reason wording, every reasonParams value,
or complete transport metadata is implied by that internal test seam.

`decodeDecisionInputs` accepts v2 only, exact outer/context keys, kind=claim, string
eventKey, valid nullable claim kind, numeric eventIndex, array interpretations/otherEvents,
and the existing required state-array containers in state and nonnull selectionState
(including optional reportedFailures when present), plus current `checkFacts` domains.
It remains a shallow engine-envelope decoder, not a new recursive record validator;
object-valued states cannot be null or arrays. It does not infer correctness from facts.
Version 1 returns null; direct replay explicitly rejects a non-v2 version before reading
its context. The generic Decision JSON/store shape and their `{}` fixtures remain
unchanged. Prospective S6 dispatch of format/rules/calendar versions and permanent ID
handling stays recorded and unbuilt. DF-01 justifies no historical-data migration; it
is not the reason to fix the current producer.

#### Re-entry proof obligations and counterexamples

The following add to, and do not replace, the original C18 cases. Numbers distinguish
semantically different answers; no expected result comes from running the engine.

| Case / owner | Required observation and derivation |
| --- | --- |
| C18-10b strengthened; Slice 4 | Monthly earlier K due Oct15; host owed 15000 with 10000 paid Oct10, intent settled; later L due Nov15; qualified statement Oct20 has own due 8000 and past_due 0; return Oct25 explicitly dated payment, no identifier. Both arrival orders must end K at 10000 remaining, unsettled, balance 0@Oct20, original transfer ended. Zero as-of includes the Oct10 payment; its later 10000 return adds back 10000, not host owed 15000. L keeps 8000/date Oct20. |
| C18-10o ordinary-watch control; Slice 4 | Same unequal-amount case with return Oct23 (inside both ordinary watches). Both orders still require 10000 and dated balance, isolating evidence retention from the added matching range. |
| C18-10p payment representations; Slice 4 | Repeat the dated-zero/return pair for accepted email and linked/inferred host-email forms, with supported initial states/producer provenance stated. One transfer contributes one add-back; assert retained zero/basis as well as amount when equal original/payment figures would conceal loss. |
| C18-10q eligibility controls; Slice 4 | No-return payment-settled retains zero without closure, card, monitoring or hold changes. Before/on/after cutoff, newer figure, equal conflict, user Skip, canceled, open/closed-redacted, statement-closed, stale/digest/locator/agreement/uncertainty and missing-date controls exercise every new-path condition. statement_balance target preserves its existing card-only/open eligibility and gains no settled-cycle write. |
| C18-10r endpoint and rival pool; Slice 4 | Pin ordinary W, provisional endpoint and union with literal dates: mark Oct10, next due Nov15 gives provisional Oct25; next statement Oct20 gives ordinary Oct24; Oct25 matches, Oct26 does not unless ordinary W is later. Include mark start, day before, inclusive 14/35 limits, cap+1, monthly/nonmonthly rounding, missing key/bill/next and supplied canceled next. Add two distinct fitting payments across ordinary/extra ranges: reconcile names both; explicit identifier still selects its named live payment. |
| C18-10s scope and lifecycle; Slice 4 | Earlier binding revision, cancelled, scheduled/never-out and non-payment date meanings keep ordinary behavior; a scheduled payment's own match is unchanged, and a paid one is its rival up to the correction end (10z4 (22)). Untrusted/probationary cases never apply added automatic corrections; conflicting number excludes. A later already-ended notice remains evidence-only when it still matches. A later counted payment on the cycle does not move the correction end, settled or not, paired or not. Both replay and current decide see the same retained matching inputs. |
| C18-10u two returns, both orders; Slice 4 | Statement of Oct20 stored for November (due Nov15) unless said. K due Oct15 owed 20000, $100 paid Oct10 and $50 paid Nov1, both stored; payment-dated returns. The end for Oct10 is Oct25: the later of Oct24 (14 days, against Oct20) and Nov15 less 21 days. For Nov1 it is Nov15. (1) $100 returned Oct25, $50 returned Nov3: both end, 20000 owed in both orders. (2) $100 returned Nov2, $50 returned Nov3: only the $50 ends, 10000 owed in both orders, and the $100 return is `R6.open.alert`. As host entries, email payments, linked and inferred pairs (a pair is matched by its email half's date). (3) From (2) with the $100's exact confirmation number on its return: both end, 20000, in both orders. (2) differs by order at baa5d7c. |
| C18-10u2 every delivery order; Slice 4 | From nothing stored, with 10u's statement: the receipts and returns arrive as separate emails in every order. A receipt that asks is recorded on K at once, as the user's Record; an untied return is then supplied in `reportedFailures`. (1) and (2) of 10u leave 20000 and 10000 in all 24 orders. $100 returned Nov2 and the $50 never returned: 5000 in all six. $100 returned Oct25 and the $50 never returned: 15000 in all six. Also with the $50 receipt and its return in one email, in either index order: the $50 is never recorded, and the amounts are those of (1) and (2). These hold the two classes of gate 185: the other payment recorded after the correction, and read only as evidence. The four separate-email rows differ by order at baa5d7c, and so does (1) with the shared email. |
| C18-10v dates around the end; Slice 4 | From 10u (1), both orders. $100 returned Oct26: past its end, stands, 10000 owed with the $50 ended. $50 returned Nov15: ends, 20000. $50 returned Nov16: stands, 15000 owed with the $100 ended. The end never passes 35 days after the mark (10r). |
| C18-10w unchanged: the ordinary end; Slice 4 | Pinned as X42's known differences, as C18-10f pins T-X16's; each equals the result before this repair. (1) $100 paid Oct10 and $50 paid Nov1 on a cycle whose whole amount is 10000, **no** November statement, corrections effective Nov2 and Nov3: two payment-dated returns, two sent-dated returns, two cancellations, and two returns from an earlier sender each leave 10000 owed when the $100 correction is read first (settled, so November opens Nov2) and 0 when it is read last (the $50 has ended, so November opens Oct25). (2) K owes 15000 and both payments stand; the $100 payment-dated return of Nov2 leaves 10000 owed read before November's statement, and 0 read after it. X42's design replaces this row. |
| C18-10x three payments; Slice 4 | K due Nov6, next due Dec6 with a statement dated Nov8. $100 paid Oct10, $50 paid Nov1, $30 paid Nov20. Ends: Nov14 (35 days, against Dec6 less 21 = Nov15), Nov15, Dec4. Payment-dated returns effective Nov2, Nov14, Nov21: all end. K owed 20000: 20000 owed; expected 18000: 18000. With the $50 returned Nov18 instead it stands: 15000 and 13000. Each in all six delivery orders and all six index orders of one email. |
| C18-10y what the end reads; Slice 4 | With 10u's statement, the correction end for a mark of Oct10 is Oct25 whether a $50 payment of Nov1 on the cycle counts, has ended, is absent, scheduled or withdrawn, whether the cycle is settled, and whether the $100 receipt is stored. With no statement date on the next cycle, the correction end equals the ordinary end in each of those states. Two fitting payments still Reconcile. A repeated notice stays `R6.already_ended`. A user-corrected amount and date are the ones matched. Every S-77 row stands but the four replaced (Acceptance). Inputs are not mutated, and each decision replays from its own context. |
| C18-10z one receipt and its return, three readings; Slice 4 | K due Oct15 owed 10000, next statement Oct20. Receipt $100 dated Oct10, return dated Oct25, no number, both from the current sender. Receipt first, return first (then supplied as a reported failure) and both in one email: K owes 10000, and at most one attempt is stored, ended. Dated Oct26 the return ties to nothing in any reading and K owes 0. A sent-dated or cancelled notice keeps the ordinary end, Oct24, in all three, as before. A return dated up to 5 days before the receipt keeps its present result. With the November statement delivered as a third email, all six orders owe 10000. With that statement, the return and the receipt as three claims of **one interpretation**, and as three events of one email, 10000 is owed and each decision replays. The form paid Oct1, statement Oct12, returned Oct20 owes 10000 in every reading. Controls equal in every reading: returned Oct24 owes 10000; no November statement owes 10000; `failed` behaves as `returned`; the number route has no date bound; 35 days is the limit; with no next cycle the end is 35 days after the mark; one failure inside the ordinary end and one beyond it are both read (C5): the money and the receipt agree in every reading, and in one email the later return also alerts (10z4 (12)). |
| C18-10z2 the same three readings beside another payment; Slice 4 | From 10z, with $50 paid Nov1 on October, as a host entry and as an email payment. A $100 receipt that asks is recorded on October, as the user's Record. (1) Returned effective Nov3 and read first: the $100 return of Oct25 owes 10000 in all three readings; of Nov2, 0 in all three. (2) Never returned: 5000 and 0. On a variable bill with the usual-range setting on (10z's dates), October is unpaid in all three; the two figures owed are X38's and are not asserted equal. |
| C18-10z3 claims the engine would not act on; Slice 4 | From 10z, one email, returned Oct25 (between the ends) and Oct26, in both index orders. Each row's receipt decision and money equal those of the same claims read in separate emails. (1) The return is from an earlier revision, a paused sender, a sender whose account suffix the event rules out, a sender on probation, or an unaccepted signer, or its event names two bills: the receipt is recorded, 0 owed; the return's own decision is unchanged (`R6.no_owner`, `R4.unbound`, `R6.no_owner`, `R5.review`, `R5.review`, `R6.several`). (2) The receipt is from an earlier revision, a paused or ruled-out sender or an unaccepted signer, its event names two bills, another reading of its event carries an account number that rules this bill out, or the email is in spam: the return is `R6.open.alert`, as when read alone, and no payment is tied. The receipt whose signer is not accepted is kept as evidence at Oct25 (a tap must not record it): 10000 owed in one email and in both separate orders **with the question answered**; at Oct26 it asks. (3) Unsigned email: the receipt asks and the return is reviewed. (4) The engine acts on both, from one current sender, from two current senders of the bill, with the receipt's sender on probation, or with a second reading of the return's event that leads nowhere (an earlier revision with no payment), whether that reading is the same in every field or the same facts read by another locator or template digest: returned Oct25 owes 10000, one transfer; Oct26, 0. (5) Every decision of (1) to (4), the return's and the receipt's, is encoded, decoded and replayed with its stored verdict, and gives the same outcome, rule and facts; the two-bill and account-number rows fail this when `otherEvents` keeps only the focal bills' readings. (6) `resolveOwner` without `acts` keeps the ordinary end. (7) A stored $100 payment of Sep20 that the return ties to when read alone: the return ends or asks about that payment, and the new receipt is decided as if the return were not in the email. (8) A stored $100 payment of Sep19 on October, November's statement dated Oct12, and one email with a $100 receipt of Sep24 (that payment's, within 5 days) and a $100 return of Oct25: the payment's end is Oct24 (35 days), so the return is `R6.open.alert`, as when read alone, and the receipt is evidence for the stored payment. (9) A verified return found in spam, dated Oct20 or Oct25, and the receipt in the inbox: 10000 owed in both orders, the return supplied when it is read first. (10) One email with the receipt and its return, dated Oct20 or Oct25, and a copy of the receipt dated Oct11 in a second email: 10000 owed in both orders, the return supplied although it was decided `R6.same_email`. (11) An unsigned receipt read after a known return of Oct25 is kept as evidence: 10000 owed. Read first it asks, the user records it, and the return then ends it: 10000. (12) The set's other reader, `scheduledFacts` (`decide.ts:348-350`): a verified cancellation from a sender on probation, or in an event naming two bills, is not in the set, so a scheduled notice read after it is `R8.pending`, as when the notice is read first; one from the current sender, off probation, is in it and gives `R8.notice`. (14) A receipt that fits a recorded payment by any route is about that payment. September (due Sep15) is settled by a stored $100 of Sep19, October is open, November's statement is dated Oct12; one email holds a $100 receipt of Sep24 and a $100 return of Oct25. The return is `R6.open.alert`, as when read alone, and September stays settled. As an email payment the receipt still asks (`other_accepted`); as the user's entry it is kept as evidence. Also: two recorded payments within 5 days of the receipt; a payment the user undid; a live payment its number names with another amount; and a scheduled one on a cycle holding another payment (`confirmChecks`): the return alerts in each. (13) October owes 5000; one email holds receipts of $50 and $100 of Oct10 and a $100 return of Oct25: not a lone pair, so the return alerts, the $50 is recorded and the $100 receipt asks, 0 owed. Returned Oct24, the present results of (1) to (3) and (7) are pinned under X43 and X48. A scheduled notice in the email reads the same cancellations as before. |
| C18-10z4 only a lone pair takes the later end; Slice 4 | One email, one bill, October due Oct15, November due Nov15 with a stored statement (Oct12 unless said), every claim $100 from the current sender and acted on, no numbers unless said, every index order. "Asks" is before any answer. (1) October owes 20000, receipts Oct1 and Oct8, ordinary ends Oct15 and Oct22. Returned Oct20: the Oct8 receipt is kept, the return is `R6.same_email`, the Oct1 receipt asks. Returned Oct23 or Oct25: `R6.open.alert`, both receipts ask. (2) The same with October owing 10000. Returned Oct20: the Oct1 receipt is recorded, 0 owed. Returned Oct23 or Oct25: the return alerts and one receipt is recorded. (3) October owes 20000, receipts Oct3 and Oct8, one payment. Returned Oct20: as (1). Returned Oct25: alert, both ask. With October owing 10000: returned Oct18, Oct20 or Oct22, the return is `R6.same_email`, one payment is recorded, 0 owed, nothing shown, pinned as X43's present behavior; returned Oct25, the return alerts, 0 owed, pinned as X42's. (4) October owes 20000, receipts Oct6 numbered C1 and Oct8 numbered C2, returned Oct25 without a number: alert, both ask. Returned with C1: `R6.same_email` and the C1 receipt kept, by the number, which reads no end; the C2 receipt asks. (5) A failure of Oct7, a receipt of Oct10, a return of Oct25, statement Oct20, October owing 10000: both corrections alert, the receipt asks. Returned Oct24: `R6.same_email` and the receipt asks, pinned as X43's present behavior. (6) Receipts Oct1 and Oct3, a failure of Oct2, a return of Oct22, statement Oct19: the return alerts, the Oct3 receipt asks. (7) As (1), but the second receipt is from an earlier sender, 7 days from the first; returned Oct25: the return alerts and the current receipt asks. (8) October owes 10000 and its own statement of Sep12 is stored; receipts Sep19 and Sep24, returned Oct25: the return alerts and one receipt is recorded. With October's receipt terms short of Auto, both ask and the return still alerts. (9) September, owing 7000, is settled by a stored 7000 numbered S0; one email holds a $100 return of Oct25, a failure numbered S0 of Oct5, and a $100 receipt of Oct1: the return alerts in every index order. (10) Receipts Oct1 and Oct8, both numbered C1, a return of Oct25 without a number, October owing 10000: the return alerts, and one payment is recorded. (11) October owes 20000, a return of Oct20 is supplied in `reportedFailures`, and one email holds receipts Oct1 and Oct8: both kept, 20000 owed, as in separate emails; pinned with (20) as X42's. (12) A receipt Oct10 and returns of Oct20 and Oct25: the first is `R6.same_email`, the second alerts, the receipt is kept, the whole amount is owed. (13) C10e: a receipt of Oct10 whose signature failed, read after a supplied return of Oct20 or Oct25, and one read after its stored payment of Oct10 failed: `R9.ask`, one `receipt_after_return` card, `record` and `reject`, unverified, reason `receipt_of_returned_payment`, naming the stored payment in the last form and no payment in the first two; nothing recorded, 10000 owed. With October owing 20000: the same card, not `partial`. The failed-signature receipt in one email with its return of Oct20 or Oct25: the return is `R5.review`, and the receipt gets the card it gets without the return: `ask`, reason `ask_unverified`, with October owing 10000; `another_payment_email` naming the stored payment, with October owing 20000 and holding $100 of Oct1; `two_cycles` with September and October both open. An unsigned receipt, read after a supplied return of Oct20 or Oct25 or after its stored payment failed, or in one email with a return of Oct20: kept. In one email with a return of Oct25: the receipt asks as it would alone, as in 10z3 (3). (14) Statement Oct20, a $100 receipt R1 of Oct10, a return of Oct25, and a second receipt of Oct10: with only an amount due of $100, or with no amount, October owing 10000; of $50 with R1's number C1, October owing 5000; of $50 without numbers, October owing 5000. In each, every index order: the return alerts and October shows 0 owed after what is recorded, pinned as X42's; in the last two the $50 is recorded and R1 asks; in the first two R1 is recorded and the other asks. Returned Oct24, each keeps its result from before this repair: the return is `R6.same_email`; pinned as X43's. (15) October owes 10000, statement Oct20; a receipt Oct10, its return of Oct25 and a $40 cancellation of Oct24 tied to nothing: both corrections alert, the receipt is recorded, 0 owed, pinned as X42's present behavior. Without the cancellation: a lone pair, 10000 owed. (16) October owes 10000, statement Oct20. Email A holds a $100 receipt of Oct10 and a second receipt of Oct12: of $40, with no paid amount, or from an earlier sender. Email B holds a $100 return of Oct25. A then B, and B then A with the return supplied, in both index orders of A: the $100 is not counted. With October's receipts recorded where they ask, and with the second receipt in an email of its own, the same. (17) A statement that moves the return's tie. September owes 15000, settled by $100 of Sep15 and $50 of Oct15; October owes 10000 with no stored statement; November's statement is Oct12. One email holds October's statement of Sep20 for $100, a $100 receipt of Oct1 and a $100 return of Oct16, in each layout: all in one interpretation; statement and receipt in one event, the return in another; statement and return in one, the receipt in another; receipt and return in one, the statement in another; three events; every index order. In every one the return is `R6.same_email`, the receipt is kept and October owes 10000. (18) One notice read two ways. Statement Oct20, October owing 10000, a $100 receipt of Oct10; the return's event is read `returned` of Oct25 by the current revision and `returned` of Oct8 by an earlier one: `R6.open.alert`, and the receipt asks. With the earlier reading's amount 5000, or with the same date and amount and a confirmation number in the earlier reading only: `R6.open.alert`, and the receipt is recorded, as before this repair (X43). With the receipt's event read as Oct10 and Oct3 instead: the return alerts and the receipt asks. Where the two readings agree: 10z3 (4), a lone pair. (19) Every decision replays from its stored form. (20) In separate emails, a return of Oct20 first, October owing 20000: both receipts of (1) are kept, 20000 owed, pinned as X42's. (21) A failure of a payment the same email schedules. October owes 10000; a receipt of Oct8, a `failed` claim of Oct25 with schedule ID S1, and a scheduled notice of Oct25 with S1; the same with no IDs, by equal amount and date; the same with `returned`; every index order and all in one interpretation: the failure is `R6.same_email`, the notice `R8.notice`, the receipt is recorded, 0 owed. Control: a return of Oct25 and a notice of the next autopay, Nov15, S9: a lone pair, 10000 owed. With the $100 of Oct8 stored and no receipt: the failure and notice of S1 end it, `R6.failed.reopen` with its alert, 10000 owed, as built (X42 (i)); the return beside the Nov15 notice ends it too. The receipt read after the S1 failure is supplied in `reportedFailures`: kept, 10000 owed, pinned as X42's. (22) A scheduled payment on record beside a paid one. October owes 10000, settled by a stored $100 of Oct8; no IDs; each form also with the Oct8 payment as the user's entry. A scheduled $100 on November and a `failed` or `returned` claim of Oct25: dated Oct25, Oct23, or Sep22 and never confirmed: `R6.several`, naming both, nothing changes. Ended before the claim is read: failed Oct25 (dated Oct25 or Oct23), or failed Sep25 (dated Sep25): `R6.several`, never `R6.already_ended`. A scheduled autopay of Nov15, live, cancelled Oct25 or failed Oct25: a `returned` claim of Oct25 ends the Oct8 payment, 10000 owed, and a `failed` one gives `R6.several`; for the cancellation, both reading orders. With the claim sharing the scheduled payment's ID: only that payment ends, `R6.open.alert`, 0 owed. Each result is the same with and without November's statement stored. D-014's dates: a stored $100 of Oct10, November's statement of Oct20, and one email with a return of Oct25 and a notice of its retry, dated Oct25 without IDs or Oct28 with one shared schedule ID: `R6.failed.reopen`, 10000 owed, statement read before or after. (23) The payment a failure is about is not on record, pinned as X42's present behavior: October settled by a stored $100 of Oct8. A `failed` claim of Oct25 for a $100 autopay whose notice is read later or never, or stands in the same email dated Oct23, no IDs: `R6.failed.reopen`, 10000 owed; with the notice of Oct25 read first, it asks (22). And, older than this repair: a scheduled payment of Sep25 that failed Sep25, a return of Oct25, then the Oct8 receipt: the return is `R6.already_ended`, the receipt is recorded, 0 owed. |
| C18-12 what a $0.00 balance can show; Slice 5 | A monthly bill of a fixed $100, the cycle K due May1. Unless said, the payments are email payments with their own numbers, on K, of Apr28 (A) and May6 (B); the next cycle's statement of May10 shows $0.00 past due and that bill's usual amount, with every condition of C10b met; A is returned May20 by its number. Every reading order of the emails, the payments on record first unless said. "Owes" is K's remaining after all are read. **Earlier cycle.** (1) A 10000, B 10000: 0, settled; the return is `R6.failed.correct`; the statement read after the return leaves K settled, with no card and no effect. (2) A 10000, B 5000: 5000. (3) A 10000, B 15000: 0. (4) A 10000, B 5000, B returned instead: 0, settled. (5) A 6000, B 10000, B returned: 4000. (6) One payment of 15000, returned: 10000. (7) A and B 10000 each, both returned, May20 and May22, six orders: 10000. (8) Controls: A 10000 alone: 10000; A 6000 alone, 4000 paid by someone BillTap has not seen: 6000; A 6000 and B 4000, A returned: 6000. (9) B of May10, the statement's date: 0. B of May12, after it: 0. A returned May9, before it: 0. (10) B recorded after the statement or after the return, six orders: 0. (11) Forms: B the user's entry; both the user's entries, 10000 and 6000, the 10000 returned May12: 4000; A one transfer held by both sides, linked, and paired by amount and date, with B 10000: 0, without B: 10000. (12) A cancelled May20 instead of returned: 0. (13) K's own earlier statement states 10000 as its expected amount: (1), (2) and (8) unchanged. (14) A user's entry of 8000 with intent `settled` beside A 10000 returned: entry of Apr20: 0; entry of May6, after A: 2000 (DD-45: a payment that failed on or before the entry's date takes its settling away). **The statement's own cycle.** A of Apr20, B of Apr24, K's own $0.00 statement of Apr28, A returned May3. (15) B 10000 or 15000: 0, settled on the $0.00 balance of Apr28 and not closed, in both orders; B 5000: 5000; both returned: 10000 in six orders; A alone: 10000. (16) K's own 10000 statement read before its $0.00 one: as (15). **Unchanged.** (17) Which amount is known. (1) on an `unset` bill: 0. (1) on a bill that varies, with no expected amount: asks, 0 or 10000, in both orders; with K's own earlier 10000 statement: 0. A bill that varies, BillTap's estimate 4000, payments of 6000 and 4000 for a bill of 10000, the 6000 returned: asks, 2000 or 6000, never paid. `owedCents` 0, any kind, no expected amount, A alone returned, statement first: 10000, never 0. On the statement's own cycle, each in both orders: a bill that varies, with an earlier 10000 statement or the user's whole bill of 10000: A alone, 10000; with B 10000, 0. A fixed or `unset` bill of 10000, an earlier statement of 8000, payments of 8000: A alone, 8000; with B 8000, 0. (18) A balance above $0.00: 07's example, two payments of 5000, a statement of Nov1 showing 2000 past due, 1000 paid Nov3, one 5000 returned Nov4: 6000; returned Oct28: 1000. (19) The limit, pinned: a fixed or `unset` bill, BillTap's amount 8000, A 10000, B 8000, A returned: 0. (20) (1) with a third payment flagged "Check this payment": remaining 0, not settled. (21) K's own statement among the emails reordered, dated Apr10, read before or after the $0.00 one, every order: a bill that varies, BillTap's estimate 8000, own statement 10000: (1) 0, A alone 10000, both returned 10000. A fixed bill, BillTap 8000, own statement 15000, A 10000 and B 5000, A returned: 10000. In each, K keeps the $0.00 balance of May10 and the late statement raises no card. With K's own 10000 of Apr10, its own $0.00 of Apr28, the next statement of May6 with $0.00 past due, A of Apr20 returned May9, 24 orders each: a fixed bill, BillTap 8000: 10000; with B 10000 of Apr24 standing and BillTap 12000: 0; the same on a bill that varies: 0. A closure on a lower amount: a fixed bill, BillTap 8000, K's own 15000 of Apr10, $0.00 past due of May6, payments of 10000 (Apr24) and 15000 (Apr26), the 15000 returned May9: 5000 in all six orders, never paid. The same with a minimum-due target: the expected amount and the minimum are the same in every order, also where only the older statement gives a minimum (kept), and where the newer gives $0.00 (it stands). K's own statement read twice with the user's whole bill given between the two: the user's stays. An own statement older than one that gave K an amount leaves K's amount, balance and date as they are; its own is kept (`note_stated`). A user's whole bill of 10000 given before the emails, with an own statement of 9000: the expected amount is 9000 in every order, as built when that statement is read first. *A statement that gives no amount.* A 10000 (Apr28) and B 8000 (May6), K's own 10000 of Apr20, its own statement of Apr25 with no amount, the next of May20 with $0.00 past due, A returned May22, 24 orders: a fixed or unset bill, BillTap 8000: 2000. The same with an amount whose stamp is old or whose label is generic. On a bill that varies with B 10000: 0. Three own statements of Apr15 9000, Apr20 10000 and Apr25 with none, A 10000 and B 9000: 1000 in all 120. Two of Apr20, 10000 and 12000, A and B 10000: 2000. An own statement with no readable date and 9500, beside a dated 10000: 10000 is K's amount in every order. With no $0.00: K's own 10000 read after its later statement with no amount: 10000 expected, one 5000 payment, 5000. K replaced by a new occurrence (DD-09) between two of the statements: as above. (22) An assumed amount is not known: a bill that varies, the usual-range setting on, A 8000 closes K at 8000, B 2000 recorded by the user, the $0.00 statement; B returned: asks, 0 or 2000; A returned: asks, 6000 or 8000; both orders. (23) The limit of (19) with one payment: BillTap's amount 8000, A 10000 alone, returned: 8000. (24) A late charge, K due Oct15, a fixed 10000. Payments of 5000 (Oct10) and 5000 (Oct14); a notice of Nov1 with 2000 past due; 2000 paid Nov3; the next statement of Nov5 with $0.00 past due; the 2000 returned Nov8: 2000 in every order, never paid, and the same on a bill that varies with K's own 10000 of Sep25 read anywhere. 10000 paid Nov2 after a notice of Nov1 with 11000 past due, 1000 paid Nov3, $0.00 of Nov5, the 10000 returned Nov8: 10000. Paid late and twice: a notice of Nov1 with 10000, 10000 paid Nov2 and Nov3, $0.00 of Nov5, one returned Nov8: 0. Two notices: 10000 of Nov1 and 2000 of Nov4 beside 10000 paid Nov2, 2000 paid Nov5, $0.00 of Nov8, the 2000 returned Nov10: 2000. A notice read twice is kept once. K replaced (DD-09) by an occurrence that already holds a figure: both are kept; a K that holds only a figure moves. One with no readable date, one unverified and one on probation are not kept. (25) What is left, restated: K's own 10000 of Sep25, 6000 paid Oct1, its own 4000 of Oct5, 4000 paid Oct8, $0.00 of Nov5, the 4000 returned Nov8: 4000 in every order. (26) The limit: 10000 paid twice, a charge of 1000 no notice showed, $0.00, one returned: 0. (27) A payment about its statement's date: K's own 10000 of Sep28, 10000 paid on Sep27, Sep28 or Sep29, 10000 paid Oct6, $0.00 past due of Oct20, the first returned Oct24, or the second: 0 in every order on a fixed bill. Both returned: 10000. On one that varies: asks, 0 or 10000; both returned, 10000 or 20000. The first paid Oct5, seven days after the statement: 0 on a fixed bill; on one that varies asks, 0 or 10000, since the next bill may have used the extra (rule 13). (28) Never in silence. 5000 of Oct10 and 5000 of Oct14, 2000 of Oct18, $0.00 of Oct20, the 2000 returned Oct24, then the notice of Oct17 with 2000 past due: at the return `R6.failed.correct`; at the notice `R6.past_due.reopen`, its card, `payment_reopened` high, no balance moved, 2000 owed. The same notice read first: `payment_reopened` at the return. (1) on a bill that varies with no amount, A returned first: the $0.00 statement leaves 0 or 10000, with one `balance_check` card and `payment_needs_review`, medium, for K. A late own statement that leaves a paid K owing raises it once; one that leaves it paid raises nothing; K's first own statement above what is paid raises nothing. (29) A notice newer than the $0.00: 10000 paid Oct20, $0.00 of Nov2, a notice of Nov8 with 3000 past due, 3000 paid Nov10 and returned Nov14: 3000 in every order, never paid; with another 3000 paid Nov11: 0. Two notices newer than it: 10000 paid Oct12, $0.00 of Oct18, 3000 paid Nov8, then read in this order: the notice of Nov6 with 3000, the 3000 returned Nov12 (3000), the notice of Nov3 with 2000 (still 3000, `R6.not_contradicted`, no card or effect, no balance moved), 2000 paid Nov13 (1000). The same with both notices of Nov6, the 2000 read last. In every order: 1000. (30) A notice that raises what is owed: K's own 10000 of Sep25, 5000 of Oct10, 5000 of Oct14, 2000 of Nov3, $0.00 of Nov11, the 2000 returned Nov15 and the first 5000 Nov16, then the notice of Nov1 with 2000 past due: 5000 before it, 7000 after, `R6.open.alert`, `payment_failed` high, no balance moved. A notice that raises nothing is `R6.not_contradicted`, with no card or effect. (31) Limits: a 3000 fee never shown, paid Oct20 beside 10000, $0.00, the 3000 returned: 0. 6000 marked as settling the bill, a 4000 email payment, $0.00, the 4000 returned: 0. (32) Older than the balance but newer than K's own statement: K's own 4000 of Oct5 and 10000 of Oct8, 5000 paid Oct20, 8000 paid Oct23, $0.00 of Nov6, the 8000 returned Nov13: 5000 in every order. Read last on a K that a statement closed, the 10000 turns the closure into its $0.00 balance and raises `payment_reopened`. (33) Limits, each as built: 10000 paid Oct20, a notice of Oct22 with 10000, 10000 paid Oct24, $0.00 of Nov2, the first returned Nov4: 10000. (35) A statement after the bill, once a $0.00 follows. 6000 of Oct1 and 4000 of Oct3, K's own $0.00 of Oct5, the 4000 returned Oct8, K's own 4500 of Oct11, 4500 paid Oct13, the next statement's $0.00 past due of Oct27, the 4500 returned Oct29: 4500. The same with K's own $0.00 of Oct15 in place of the next one's, and with that $0.00 read last (no event, since K owed before it). K's own 10000 of Sep25 and 8000 of Sep27, 8000 paid Oct4 and Oct8, $0.00 of Oct20, the first returned: 0 on a fixed bill; on one that varies asks, 0 or 8000 (rule 13); the first paid Oct1 instead: asks, 0 or 8000, on both. K's own 10000 of Sep25, 10000 paid Oct1, K's own 10000 again of Oct3, 10000 paid Oct6, $0.00 of Oct20, the first returned: asks, 0 or 10000, on every kind of bill. (36) With no $0.00. K's own 10000 of Sep25, 6000 paid Oct1, K's own 4000 of Oct5: 4000; 4000 paid Oct8: 0; the 6000 then returned Oct12: 6000. The 6000 paid on Oct5 itself: 4000. K's own 10000, 3000 paid, 7000, 5000 paid, 2000: 2000. 10000 paid Oct1 and K's own 10000 repeated Oct5: 0, nothing asked. K's own 8000 of Oct5 with nothing paid: 8000; 8000 paid Oct6: 0, nothing asked. K's own 10000 of Sep25 paid that day: 0, nothing asked. 8000 paid Oct1, then K's own 8000 of Oct5: asks, 0 or 8000. 6000 paid Oct1, then K's own 4500 of Oct5, a fee in it: asks, 0 or 4500. Halves: 5000 paid Oct1, K's own 5000 of Oct5: 5000. K's own 4000 of Oct5 the only one read, 6000 paid Oct1: 4000 on a fixed bill at 10000; asks, 0 or 4000, on one that varies. (37) A notice that payments answered, with no $0.00 (X56 (a)): K's 10000 paid Oct10, a notice of Nov3 with 2000 past due, 2000 paid Nov8 and returned Nov12: 2000 in every order, never paid. BillTap 15000, the notice of Nov3 with 2000, 6000 paid Nov8 and returned Nov9: 2000, but 15000 where the payment and then the notice are read before the return. K's own $0.00 of Oct3 and 9000 of Oct5, 10000 paid Oct2 and returned Oct12: 19000 in every order. (38) A later own statement that takes a paid K to owing keeps `R7.statement` and raises `payment_reopened`, high, once: K's own 10000 of Sep25, 6000 and 4000 paid Oct1 and Oct3, then K's own 4500 of Oct11: both payments were posted by then, 4500 owed. On a K that owes, none. K's own 4500 the only statement, after both payments: asks, 0 or 4500, with the card and `payment_needs_review`, medium; with no payment before it, its first, no event. K replaced (DD-09) between two own statements: the figures of (36). (39) The user's word: K's own 10000 of Sep25, 6000 paid Oct1, K's own 4000 of Oct5, then the user says the 6000 was the whole bill: 0, also when the 4000 is read again, and when the 10000 is read after it; K's own 3000 of Oct9 read next: 3000. (40) A send-dated return is decided as built (gate 255). K's own 10000 of Oct1, 4000 paid Oct3, K's own 6000 of Oct6, 6000 paid Oct8, its return sent Oct13: `R6.failed.reopen`, 6000 in every order (2000 as built). 10000 paid Oct24, the notice of Oct22 with 10000 read after it, its return sent Oct30: 10000. (41) A notice never closes a bill (MN-01), and never settles a question: 6000 paid Oct24 on 10000, then the notice of Oct22 with 5000 past due: `R6.not_contradicted`, its one `note_owed`, 4000 owed before and after, a hold kept. A card tracked by its statement balance of 100000, 30000 paid Oct24, then the notice of Oct22 with 2500: 70000. Both with the notice read first: 0, as built. A second notice newer than the first, both answered: neither lowers what the other leaves. (42) Limit: a later statement beside an answered notice: K's own 10000 of Sep25, 4000 paid Oct1, K's own 6000 of Oct12, a notice of Oct17 with 4000 past due, 4000 paid Oct21: 0 where the notice is read before that payment, 2000 where it is read after; with the next statement's $0.00 past due of Nov10 added, 0 in every order. (43) The only statement read already says what is left, once a $0.00 follows. 6000 paid Oct1, K's own 4000 of Oct5, 4000 paid Oct8, the next statement's $0.00 past due of Nov5, the 4000 returned Nov8: 4000 on a fixed bill at 10000; the 6000 returned instead: 6000. On one that varies: asks, 0 or 4000, and 0 or 6000. The 4000 dated only by its due date, its email sent Oct5: 4000 on a fixed bill at 10000; asks, 0 or 4000, on one that varies. Halves: 5000 paid Oct1, K's own 5000 of Oct3, 5000 paid Oct9, $0.00, the second returned: 5000 on a fixed bill at 10000; asks, 0 or 5000, on one that varies; 0 on a fixed bill BillTap has at 5000 (limit). A charge the size of a payment: K's own 10000 of Sep25, 2000 paid Oct1, K's own 10000 of Oct5, 10000 paid Oct8, $0.00, the 10000 returned: asks, 8000 or 10000. Two payments before one statement: 10000 paid Sep26 and Sep27, K's own 10000 of Sep28, $0.00, either returned: 0 on a fixed bill; asks, 0 or 10000, on one that varies. K's own 10000 of Sep25, 4000 paid Oct1, K's own 6000 of Oct10, 6000 paid Oct13, K's own 6000 of Oct15, no $0.00: 0, nothing asked, no card and no effect. (44) A statement that crossed a payment, with no $0.00. K's own 10000 of Sep25, 4000 paid Oct1, 6000 paid Oct8, K's own 6000 of Oct9: 0, nothing asked; the 6000 returned Oct12: 6000. Both halves of 5000 paid Oct1 and Oct4, K's own 5000 of Oct5: 0. 6000 paid Oct2, 4000 paid Oct4, K's own 6000 of Oct5: 0. Asks: 10000 paid Oct4, K's own 11000 of Oct5: 1000 or 11000; K's own 10000 of Oct1, 10000 paid Oct4, K's own 4000 of that date: 0 or 4000; 2000 paid Oct3, K's own 9500 of Oct6: 7500 or 9500. (45) A payment recorded late, on a fixed bill at 5000, one at 10000 and one that varies. K's own 10000 of Sep28, 5000 with a date of Oct4, K's own 5000 of Oct3, 5000 paid Oct8, K's own $0.00 of Oct12 or the next one's of Nov5, that payment returned Nov8: 5000. The first with its own date, Oct1: 5000. K's own 10000 of Sep24, 6000 with a date of Sep30, K's own 4000 of Sep29, 4000 paid Oct5, $0.00 of Oct28, the 4000 returned: 4000; without the first statement: asks, 0 or 4000. K's own 13000 of Sep28, 3000 with a date of Oct4, K's own 10000 of Oct3, 10000 paid Oct8, $0.00, that payment returned: 10000; without the first statement: asks, 7000 or 10000, on a bill that varies; on a fixed bill at 10000, 7000 (limit: BillTap's amount and the statement agree). (46) A new charge. K's own 10000 of Sep20, 10000 paid Oct1, 3000 paid Oct8, K's own 3000 of Oct9: asks, 0 or 3000; the 3000 returned Oct14: 3000 or 6000. The same with 10000 paid Oct1 and Oct3 and no 3000 payment: 3000. 10000 paid Oct9, K's own $0.00 of Oct11, K's own 10000 of Oct14: 10000; with 10000 paid Oct20, $0.00 of Nov5 and that payment returned: 10000; the same with K's own 10000 of Sep28 read too: 10000. As much charged again: K's own 10000 of Sep26, 10000 paid Oct7, K's own 10000 of Oct9, 10000 paid Nov2, $0.00 of Nov5, that payment returned: asks, 0 or 10000. (47) A statement that prints only a due date, its email sent Sep28. One of 13000, BillTap at 10000, 10000 paid Oct3, 3000 paid Oct8, $0.00 of Nov5, the 3000 returned: 3000; of 20000, 20000 paid once and returned: 20000. One of 13000, 13000 paid Oct2, K's own $0.00 of Oct10, the payment returned Oct14: 13000. One of 10000, BillTap at 5000, 5000 paid Oct1, K's own 5000 of Oct3, 5000 paid Oct8, $0.00, that payment returned: 5000. (48) Nothing says the bill, one that varies: 10000 paid Oct1, $0.00 of Nov5, returned: 10000; with 10000 paid Oct9 too: asks, 0 or 10000; 6000 and 4000 paid, the 6000 returned: asks, 2000 or 6000. (49) *Pairs.* Two bills, the same emails: a bill that varies, 5000 paid Oct1, K's own 5000 of Oct3, 5000 paid Oct9, $0.00 of Nov5, the second returned Nov8. The bill was 5000 (0 owed) or 10000 (5000 owed): the same question, 0 or 5000, for both. Then: the answer "nothing due": 0, settled; the answer 5000: 5000; K's own 10000 of Sep25 read too: 5000; the user's word that 5000 was the whole bill: 0. Each clears the question. (50) *The question.* The return in (49) is `R6.failed.reopen`; the payment is failed and its allocation reversed; one `balance_check` card, high, verified, naming that payment, 5000 and its date, with `still_paid`, `balance_is` and `not_yet` and the two figures; the effect is `payment_failed`, high, and no `payment_reopened`; a second reason `balance_unconfirmed`. The same return read again: `R6.already_ended`, no card. After either answer, the first payment returned Nov12: 5000 and 10000. A statement that leaves two figures, the lower 0, has the card and `payment_needs_review`, medium. (51) *Entries.* K's own 10000 of Sep25, 10000 paid Oct4, $0.00 of Nov5, returned Nov8 (10000), then the user enters 10000 dated Oct4: asks, 0 or 10000; told that it is another payment: 0; dated Nov9, after the return: 0. K's own 10000 of Oct1, 10000 of Oct10 returned Oct14, K's own 10000 of Oct15, then the user enters 10000 dated Oct12: asks, 0 or 10000; answered nothing due Oct18: 0; with no statement read: asks, 0 or 10000. One 10000 held by both sides, $0.00, returned, then the entry deleted in BillTap: 10000 in every order (X61). (52) *Recorded a day or two late* (gate 261). 10000 dated Nov2, $0.00 past due of Nov1, returned Nov6, an email payment or the user's own entry: 10000 on every kind of bill. 6000 of Oct21 and 4000 dated Nov2, $0.00 of Nov1, the 6000 returned Nov3: 6000 on a fixed bill; asks, 2000 or 6000, on one that varies. K's own 5000 of Oct3 the only statement, 5000 dated Oct4: asks, 0 or 5000, on a fixed bill at 10000; 0 on one that varies (limit). K's own 10000 of Oct1, 6000 dated Oct6, K's own 6000 of Oct5: 0 (limit). K's own 10000 of Oct1, 3000 of Oct10, 3000 dated Oct13, K's own 5000 of Oct11: asks, 0 or 5000; the first 3000 returned Oct20: asks, 2000 or 8000. K's own 10000 of Oct1 and 8000 of Oct8, 3000 paid Oct9: asks, 5000 or 8000; 8000 paid Oct9: 0. K's own 10000 and then 11000 of Oct8, 6000 paid Oct9: asks, 5000 or 11000; 11000 paid Oct9: 0. K's own 10000 of Oct1, 3000 dated Oct11, K's own 10500 of Oct10: asks, 7500 or 10500; 7500 paid Oct14 too: asks, 0 or 10500. BillTap at 10000 or a bill that varies, 5000 of Oct10 and 5000 dated Oct21, $0.00 past due of Oct20, the second returned Oct28: 5000 on the fixed bill in every order in which it is read before its return, also where the first is read last; asks, 0 or 5000, on one that varies. The second alone, on a fixed bill at 10000: asks, 0 or 5000. (53) *The answer.* The opening is K's own 10000 of Oct1, 10000 paid Oct4, K's own 11000 of Oct5: asks, 1000 or 11000. Then, read in this order: answered nothing due on Oct5: 0, settled; answered 1000 on Oct5: 1000. Answered 10000 on Oct6, then 10000 paid Oct6: 0; 4000 paid for Oct6 instead: asks, 6000 or 10000; dated Oct13: 6000. Answered 2000 on Oct9, then 8000 paid with a date of Oct9 or Oct10: asks, 0 or 2000. Answered nothing due on Oct9, then 10000 dated Oct9 or Oct10: 0; returned Oct16: 1000. A bill that varies, 10000 of Oct10 and Oct20, $0.00 of Nov1, the first returned Nov3, answered nothing due on Nov5, the second returned Nov5: asks, 0 or 10000; answered nothing due on Nov5, 10000 paid Nov6 and returned Nov12: asks, 0 or 10000; answered 10000 on Nov5 and the second returned Nov4, read after: 10000. The user's entry that later turns out to be an email payment BillTap counted at the answer is that payment. Answered 2500 on Oct7, 2000 paid Oct8, K's own 500 of Oct12: 500. Answered 1000 on Oct20, then a notice of that day with 11000 past due, not read before: asks, 1000 or 11000. Answered 1000 on Oct20, 1000 paid Oct22, $0.00 of Nov5, that payment returned: 1000. Answered nothing due on Oct6 with only the first statement and the payment read, then the 11000 of Oct5 read: 0. K's own 10000 of Oct1, 5000 of Oct6 entered, then 5000 answered that day: 5000. Answered 12000 on Oct7, then a notice of Nov5 with 8000 past due: 8000. A closed K that is answered 2500: 2500, open. Answered twice: the later answer. K replaced (DD-09) keeps its answer. (54) *One reading is enough, and late posting.* K's own 10000 of Oct1, 10000 paid Oct4, K's own 11000 of Oct5, 5000 paid Oct8, K's own 6000 of Oct12: 6000 in every order. K's own 10000 of Oct1, 10000 paid Oct2, K's own 10000 of Oct8: 0, nothing asked ((57)). An own 10000 dated only by its due date and sent Oct1, 5000 paid Oct8, K's own 5000 of Oct9: 5000 on every kind of bill. An own 10000 dated only by its due date and sent Oct1, 10000 paid Oct4, K's own 3000 of Oct9: asks, 0 or 3000, on every kind. K's own 10000 of Oct1 and 12000 dated only by its due date and sent Oct11, 6000 paid Oct12 and 5000 paid Oct14: asks, 1000 or 12000. K's own 10000 of Sep20, 4000 paid Sep21, K's own 6000 of Sep30, 4000 paid Oct1, K's own 6000 of Oct10: 2000 (limit: as much charged again). 6000 paid Oct1, an own 4000 dated only by its due date and sent Oct5, K's own 4000 of Oct9: 4000 on a fixed bill at 10000; asks, 0 or 4000, on one that varies. 10000 paid Oct16, a notice of Oct18 with 10000 past due, $0.00 of Nov1: 0; that payment returned Nov5: 10000. A fixed bill at 10000, K's own 10000 of Oct8, 6000 paid Oct12 and 10000 paid Oct14, $0.00 of Oct20, the 6000 returned Oct22: 0; on one that varies: asks, 0 or 6000. K's own $0.00 and 4500 of one date, read in either order: 4500. (55) *Gate 263.* K's own 10000 of Oct1, 10000 paid Oct20, a notice of Oct21 with 11000 past due, 1000 paid Oct24, $0.00 of Nov1, read in date order: 0; the 1000 returned Nov2: 1000; the 10000 returned instead: 10000; one payment of 11000 on Oct20 in place of both, returned Nov2: 11000 in every order. The opening of (53), 10000 paid Oct6 too, answered nothing due on Oct10, the second returned Oct14: 1000; both returned: 11000; the opening alone, answered so, that payment returned: 10000. A bill that varies, 8000 paid Oct20, $0.00 of Nov1, returned Nov2, 8000 paid Nov2 or Nov3: 0 in every order; on a fixed bill at 10000: asks, 0 or 2000. K's own 10000 of Oct1, 10000 paid Oct20, $0.00 of Nov1, returned Nov2, 10000 paid Nov3: 0. K's own 10000 of Oct1, 8000 paid Oct20, $0.00 of Nov1, returned Nov2, 8000 paid Nov3: asks, 0 or 8000. K's own 10000 of Oct1 and 11000 of Oct5, 11000 paid Oct5: 0; 12000 paid Oct6: asks, 0 or 11000. The opening of (53), answered nothing due on Oct9, then K's own 3000 of Oct9 read: asks, 0 or 3000; read before the answer: 0; K's own 3000 of Oct14 read next: 3000. Answered 2000 on Oct9, then K's own 5000 of Oct9: asks, 2000 or 5000. Answered nothing due on Oct20, then a notice of that day with 3000: asks, 0 or 3000. 10000 paid Oct10 and Oct20, a refund of 10000 on Oct25, $0.00 of Nov1, one returned Nov2: (58). (56) *Gate 264.* K's own 10000 of Sep24, 10000 paid Sep28, K's own 12500 of Oct5, the payment returned Oct6, by its printed date or by the day its email was sent: asks, 12500 or 22500, in every order; K's own 11000 in place of 12500: asks, 11000 or 21000; 6000 paid and K's own 4000 instead, returned Oct6: 10000. The 12500 and a return whose email was sent Oct12 and prints no date, read after it: `R6.date_unknown`, 12500, the payment as it was; with Oct12 printed: 22500. K's own 10000 of Oct1 and 4000 of Oct5, 6000 with a date of Oct12: asks, 0 or 4000; the 4000 the only statement read: the same on a fixed bill at 10000, 0 on one that varies (limit); 4000 answered on Oct6, then 6000 with a date of Oct14: asks, 0 or 4000. K's own 10000 of Oct1, 4000 paid Oct12: 6000; K's own 10000 and 11000 of Oct5, 11000 paid Oct14: 0. *Only a due date printed,* the sent day in brackets, on every kind of bill and in every order: K's own 10000 of Oct2, 10000 paid Oct4, an own 3000 (Oct10): 3000; an own 15000 (Oct10): 15000. 10000 (Oct5), 4000 paid Oct10, 6000 (Oct13): 6000; 2000 paid Oct14 too: 4000. 10000 (Oct5), 10000 paid Oct7, 3000 (Oct13): 3000. 10000 (Oct5) alone, 4000 paid Oct10: 6000; 10000 paid: 0. K's own 10000 of Oct1, 10000 paid Oct2, K's own $0.00 of Oct8, 3000 (Oct12): 3000. The opening of (53), answered nothing due or 1000 on Oct9, then 3000 (Oct12): 3000. Such a statement opens no window, writes no balance and settles no earlier cycle; its change is `apply_statement` with `figuresAsOf`, or `note_stated`, of the sent day; with no sent day given, its change is as built. (57) *Gate 265.* A reminder: K's own 10000 of Oct1, 10000 paid Oct2, K's own 10000 of Oct8, or an own 10000 dated only by its due date and sent Oct10: 0, no card and no effect; with $0.00 of Nov1 and that payment returned Nov3 too: 10000. K's own 10000 of Oct1, 4000 paid Oct2 and 3000 paid Oct9, K's own 10000 of Oct10: 3000. The opening of (53) with K's own 11000 of Oct12: asks, 1000 or 11000, with no second card. A payment made before both: 3000 paid Oct1, K's own 10000 of Oct3 and Oct10: asks, 7000 or 10000, on every kind. One that came back: a bill that varies, 5000 paid Oct2, K's own 5000 of Oct3, that payment returned Oct8, 5000 paid Oct8, K's own 5000 of Oct14: asks, 0 or 5000; on a fixed bill at 10000: 5000. *A return that two statements had:* K's own 10000 of Oct1, 10000 paid Oct5, K's own 12500 of Oct11 and Oct12, the payment returned Oct13: asks, 12500 or 22500. *Two equal parts:* 4000 paid Oct3 and Oct6, K's own 6000 of Oct5: 2000 on a fixed bill at 10000; asks, 0 or 2000, on one that varies. *Late posting:* K's own 10000 of Oct1, 4000 paid Oct2, 3000 paid Oct3, K's own 7000 of Oct10: asks, 3000 or 7000. *A question that settles high:* K's own 10000 of Oct1, 10000 paid Oct4, K's own 3000 of Oct9: asks, 0 or 3000; K's own 8000 of Oct14 read next: 8000, no card and no effect (S6 withdraws the open one, B3). *Limits:* K's own 10000 of Oct1, 10000 paid Oct10, a notice of Oct18 with 10000 past due, returned Oct19: 20000. K's own 10000 of Oct1, a notice of Oct8 with 11000, 11000 paid Oct10, K's own 11000 of Oct13: asks, 0 or 11000. (58) *An overpayment that may be gone* (DC-15; rule 12), in every reading order. 10000 paid Oct8 and Oct12, a verified credit of 10000 of Oct18, either returned Oct22: asks, 0 or 10000, with K's own 10000 of Oct1, or with none on a fixed bill at 10000; the credit of Oct25, $0.00 of Nov1 and the return of Nov3: the same, whichever of the two came back. At the return: `R6.failed.reopen`, `balance_check`, `payment_failed` high, and the reminder on. The credit read last: `R4.credit.ask`, `balance_check` in place of `refund_matches`, `payment_needs_review` medium; one that fits no payment, `R4.credit.ignore` with the same card. *No question from a refund alone:* both payments standing, or one payment and its refund: 0, `R4.credit.ask` with its one `refund_matches`, and its one change the `note_credit` (MN-13); no card where it fits none. No credit, one returned: 0 (MN-04). A credit of 4000: asks, 0 or 4000; told on Oct17 and Oct18, or twice on one day with no number: 0 or 8000; twice on one day with one number: 0 or 4000. 13000 paid once, a credit of 3000, returned: asks, 10000 or 13000. A third payment of 10000: 0. The returned payment made again Oct25: 0. 10000 paid Oct4, returned Oct9, 10000 paid Oct10, a credit of 2000 of Oct14: 0. An unverified credit, or one that two bills could own: no note, and 0 (limits). *The next bill:* K's own 10000 of Oct1, 10000 paid Oct8 and Oct12, the next statement of Oct20 with $0.00 past due and $0.00 due, one returned Oct23: asks, 0 or 10000, and the next cycle 0, also with that statement read last (`balance_check`, `payment_needs_review`). 13000 paid once and 7000 due on the next, returned: asks, 10000 or 13000, and the next 7000. A credit of 4000 and then 4000 due on the next: asks, 0 or 10000. Paid twice and 8000 due on the next: 0 on a fixed bill (its price; limit); on one that varies asks, 0 or 10000. Paid twice and 10000 due on the next: 0 on a fixed bill; on one that varies asks, 0 or 10000. *Answered* nothing due Oct25: 0, and the other payment returned after it: 10000; answered 10000: 10000, and 10000 paid Oct28: 0. (59) *Evidence in hand* (the owner's breakdown). On a bill that varies: 5000 paid Oct1, K's own 5000 of Oct8 the first read: asks, 0 or 5000; of Oct3: 0, the payment of it (limit); of Oct3 and again of Oct5: asks, 0 or 5000. On a fixed bill at 10000 each is 5000. 10000 paid Oct4, the first statement read K's own 3000 of Oct9: asks, 0 or 3000, on every kind; 10000 paid Oct1 and K's own 10000 of Oct3: 0, nothing asked. *Notices:* K's own 10000 of Oct1, 6000 dated Oct23, a notice of Oct22 with 4000: 4000 in every order; 10000 dated Oct23, a notice of Oct22 with 500: asks, 0 or 500. K's own 10000 of Oct1, a notice of Oct22 with 10000, then 10000 or 11000 paid Oct24: 0; a notice of 11000 and 5000 paid: 6000. *An own $0.00 with only a due date,* sent Oct8, 10000 paid Oct4 and returned Oct12: 10000, `R6.failed.reopen`, in every order. *BillTap's amount and a larger payment:* a fixed bill at 10000, 15000 paid Oct6 and 10000 paid Oct8, the 15000 returned, with $0.00 of Nov1 before it or with none: asks, 0 or 5000; both standing: 0. (60) *A refund on its own day* (gate 266), in every reading order, on a fixed bill at 10000 and one that varies unless said. K's own 10000 of Oct1 in each but where noted. *A statement after it:* 6000 and 4000 paid Oct2, a credit of 10000 of Oct5, K's own 10000 of Oct8: 10000; then 10000 paid Oct15: 0. 3000 paid Oct2, 7000 paid Oct4, a credit of 7000 of Oct5, K's own 7000 of Oct8: asks, 0 or 7000. 10000 paid Oct2 and a credit of 10000 of Oct4, K's own 10000 of Oct13: 10000. 10000 paid Oct2 or Oct4 and a credit of 4000, K's own 4000: 4000. 10000 paid Oct2, a credit of 4000 of Oct4 and nothing more, or K's own 10000 of Oct8 and then that credit of Oct9: 0. 6000 paid Oct2, refunded Oct3, 10000 paid Oct4, refunded Oct5, K's own 10000 of Oct8: 10000. With no statement of Oct1: 13000 paid Oct5, a credit of 4000 of Oct8, K's own 1000 of Oct13: 1000 on the fixed bill; asks, 0 or 1000, on the other. *Money the bill needed:* 10000 paid Oct5, a credit of 4000 of Oct8, 4000 paid Oct15, returned Oct20: asks, 0 or 4000, also with K's own $0.00 of Oct6. The credit 10000 and the second payment 10000: asks, 0 or 10000, also with $0.00 of Nov1 and the return of Nov3. 6000 paid Oct5, 4000 paid Oct6, a credit of 6000 of Oct8, the 4000 returned Oct12: asks, 4000 or 10000. *Told after the return:* 10000 paid Oct4 and Oct6, the first returned Oct10, a credit of 4000 of Oct12: asks, 0 or 4000. 13000 paid Oct4, returned Oct10, a credit of 3000 of Oct12: asks, 10000 or 13000. *Paid again:* 10000 paid Oct5 and Oct6, the first returned Oct8, 10000 paid Oct9, a credit of 10000 of Oct12, the payment of Oct6 returned Oct14: asks, 0 or 10000. 10000 paid Oct5, returned Oct8, 15000 paid Oct9, a credit of 5000 of Oct12, that payment returned Oct14: asks, 10000 or 15000. 10000 paid Oct5, returned Oct8, 10000 paid Oct9, a credit of 2000 of Oct12: 0. *No amount in the email:* 10000 paid Oct4 and Oct6, such a credit of Oct8, the first returned Oct12: asks, 0 or 10000; none returned: 0. *One number on two days:* 0 or 4000; two of 4000 on one day with none: 0 or 8000. *Figures that hold it:* 10000 paid Oct4 and Oct6, a credit of 10000 of Oct10, one returned Oct12, $0.00 of Nov1: 0. A credit of 10000 of Oct8, "nothing due" answered Oct10, one returned Oct14: asks, 0 or 10000. 6000 paid Oct4, a credit of 2000 of Oct6, K's own 6000 of Oct12: 6000, and 0 once 6000 is paid Oct13. 10000 paid Oct4, a credit of 4000 of Oct6, 4000 answered Oct10: 4000. *The return told again:* 10000 paid Oct4, returned Oct8, a credit of 10000 of Oct9: 10000 (S-71). 6000 paid Oct4 and 4000 paid Oct5, the 6000 returned Oct8, a credit of 6000 of Oct9: asks, 6000 or 10000. *Another cycle's:* 10000 paid twice on K, 10000 on the next cycle, a credit that names that one, one of K's returned: K 0 on a fixed bill. *The next bill:* 10000 paid Oct26 and Nov2, the next cycle's own 10000 of Nov1 and $0.00 of Nov10, the first payment returned Nov12: asks, 0 or 10000, and the next 0; without the second statement 0 on a fixed bill. 13000 paid, then 10000 and 7000 on the next, returned: asks, 10000 or 13000, and the next 7000. 11000 paid, 8000 due on the next, returned: asks, 10000 or 11000. *A payment long before the statement:* no statement but K's own 10000 of Oct10, 10000 paid Oct1 and Oct12, $0.00 of Nov1, the second returned: asks, 0 or 10000, on a fixed bill at 10000; 10000 on one that varies. *Notices,* on a fixed bill with no own statement: a notice of Oct22 with 10000, 10500 paid Oct23: 0; with K's own 10000 of Oct1 the same; a notice of 11000 and 11500 paid: asks, 0 or 11000 (limit). *An entry,* no statement read: 10000 of Oct10 returned Oct14, the user enters 10000 dated Oct12: asks, 0 or 10000; 9000: 1000 left; 10000 dated Oct15: 0. *The refund's own question answered:* 10000 paid Oct4 and Oct6, a credit of 10000 of Oct8, "Not paid" (that payment's end of Oct8, and the credit marked): 0; the other returned Oct14: 10000, nothing asked. (34) The covering payment stops counting. A 10000 of Oct1, B 10000 of Oct6, A returned, then B undone: K's own $0.00 of Oct9 with the return of Oct14, or the next statement's $0.00 past due of Nov5 with the return of Nov10: 10000 owed in every order in which a payment is read before its own return or undo. The same with B the user's own entry of Oct9, deleted in BillTap (K's own $0.00 of Oct10 or the next of Nov5): 10000 in every order. Controls: B standing, 0 and settled, K not closed; a payment after the closure's date returned, the closure stands; A alone, K's own $0.00, A undone with no return: 0, closed, as built. Every decision replays. |
| C18-13 a late receipt beside a retry (X28); Slice 6 | One bill of a fixed $100, K due Oct15. A 10000 of Oct2, returned Oct3; B 10000 scheduled for Oct4 on K; a receipt of 10000 on every condition of the Auto row. (1) No number on any: the receipt dated Oct2, Oct3, Oct4, Oct5 or Oct7: `R9.ask`, one card `receipt_after_return` naming B then A, 10000 owed, B still scheduled, K's hold unchanged; dated Oct8 or Oct9: `R9.same_payment`, B confirmed, 0. (2) B assumed paid, the receipt of Oct5: asks, 0 owed as before it. (3) A number on the receipt alone: asks. On A and the receipt, different: B is confirmed. The same on both: `R9.kept_as_evidence` for Oct2, 10000. On B and the receipt, the same: B is confirmed. (4) A cancelled instead of returned: asks. A of 5000: B is confirmed. No A: B is confirmed. In B's place an accepted payment: `R9.same_payment`, no card. (5) A is the user's own entry, marked failed: asks, naming B and the entry. Two such entries: both named. (6) Nothing stored: the return, the notice of B and the receipt of Oct2. No number: with the receipt last, asks and 10000 owed; in the other four orders as built. The return and the receipt with one number: 10000 in all six orders, and no payment is confirmed after the return is read. (7) A return reported with the receipt's number, dated Oct3, and an accepted payment of Oct4 that fits by amount: the receipt of Oct2 is kept as evidence; dated Oct5 it asks; the accepted payment stands in both. (8) (1) with the receipt's signature failed, or not confirmed: asks. Every decision replays. |
| C18-10aa generated orders; Slice 4 | Seeded, with a statement date stored on every later cycle. (1) Two or three stored payments of distinct amounts on three cycles, as host, email, linked and inferred forms, with optional expected amount, balance and closure, and one payment-dated failure or return each from the current sender. (2) Two receipts and their payment-dated returns from nothing stored, as 10u2, on a cycle the two do not settle (a receipt's cycle is otherwise X42's). Every delivery order gives the same remaining, settled state, totals and ended payments. (3) With no statement date on the next cycle, the correction end equals the ordinary end for every generated state and mark. (1) and (2) fail at baa5d7c. |
| C18-10t synthetic S-14, original inputs unchanged, Slice 4 | The verified October 1 statement yields exactly four changes. August 7 has a counted payment and no prior CycleState. Record only its zero balance dated 2026-10-01, without closure or hold action. Close September 7 as `settled_per_statement` as of that date, apply the October 15 statement dated October 1 with expected 10000 cents on statement basis, and mark the binding statementSeen. Keep the owner, signer, digest, outcome, rule and empty cards/effects. After applying, August uses the dated balance with 0 remaining and 10000 counted, settled. September has 0 remaining and 0 counted, settled. October has 10000 remaining and 0 counted, open. No new payment or allocation. |
| C18-11a cached view; Slice 2 | Use recovery-r1 G4 M11's valid generic statement then locator receipt for a variable bill: initial statementSeen=false, range whole-bill, lastPaid=10000. Original later receipt is Auto/in_range_on; JSON/record-round-trip replay must reproduce its outcome/rule/facts and original selection, retaining false selection view and true evaluation view. A qualifying statement-backed amount is the negative control. |
| C18-11b first actual main resolution; Slice 2 | G4 M09's earlier event changes the next event from provisional A+B owner to single A. Capture the post-earlier-event actual selection, not initial state. Exact key is 1:scheduled; replay owns A. |
| C18-11c leftovers; Slice 2 | G4 M09's gained B credit unit executes after its schedule. It carries the same first-main selection snapshot plus later evaluation state, keeps 1:credit and correct B identity, and replays. A normal and leftover path must exercise the same capture helper. Include c7f G's delayed primary returned and statement: provisional several-owner precedence schedules another claim first, then the primary runs in the tail. Reconstructed occurrence/attempt identity must remain the recorded one. |
| C18-11d identity population; Slice 2 | Ordinary claim, none/several owner, nonnull-claim :owner, same kind across events and interpretations, duplicate binding/revision values and primary/nonprimary correction units. Exact original key/selection and facts survive; repeated kind within one interpretation still refuses under C8. c7f G's statement/reopen/past_due history must retain its live alert/R6.open.alert and earlier occurrence, rather than becoming no-owner. |
| C18-11e pairing and replay observations; Slice 2 | Explicit/inferred pairs and DD-34 exclusions retain actual attempted/host identities. Two candidates returning the same public triple must not make an identity substitution invisible; compare replayProposal subject/owner/occurrence/selected refs and candidate/card identities. Do not compare only the triple. Use c7f G-F1's supported batch where old replay silently switches A/rev2 to B/rev2, plus G-F2's primary statement whose old replay keeps the triple with an empty occurrence. |
| C18-11f snapshot/format/canonicalization; Slice 2 | Equal complete canonical states elide selectionState to null; unequal values retain it. No caller/snapshot mutation. Permute every added selectionState array with evidence sequences fixed, include parent ties and optional absence, compare raw inputs and generic record codec round trip. v1/direct unsupported version and missing/wrong v2 envelope fields fail as specified; generic Decision `{}` fixtures still encode/decode. |
| C18-11g global joins, Slice 2 | Synthetic two-bill inputs. Give one bill a host payment and the other a failed overlay with the same payment ID. Add variants with equal occurrence keys, pending exclusions, equal attempt IDs (first read vs last Map entry), and cross-bill allocation/holder references on a host-absent key. Preserve each matching row, even with unique per-kind IDs where possible. After JSON and record codec replay compare original full-input selection, subject, rule, facts, candidate/card references and payment/occurrence identities. Include a linked correction whose hypothetical coverage reads the competing rows. A changed-key control separates membership from an equal amount or a coincidental equal string of another record kind. These typed-array cases do not assert deployed conflicts. |
| C18-11h sequential capture, Slice 2 | Include an earlier proposal with provisional identity and a later normal or tail unit. Distinguish selection from a changed evaluation state even if only a nonfocal record differs, using a direct capture test if needed. Assert exact snapshot membership at each instant, earlier IDs preserved, no replay of the preceding write, no mutation. Permute equal-key competitors. Events with no reading of a focal bill stay absent, and a related event is kept whole, its readings of other bills included (gate 190). |
| C18-11i capture boundary and cost, Slice 2 | On synthetic one- and multi-bill batches with equal and divergent states, report units, canonical state bytes, serialized context bytes and work per batch, separating canonical comparison, capture and any codec passes. Sum the bytes across repeated contexts. For raw JSON permutation comparisons hold object key insertion order fixed. Require one evaluation state per unit, at most one additional selection state and none when equal. No outer request, excluded event, duplicated verdict or broader read. Verify absent versus empty reportedFailures and ordered evidence round trips. A full request dump or unconditional two-copy implementation fails this check. |

New snapshot arrays duplicate the 18 EngineState array paths in the existing 29-path
context census (47 total when selectionState is present). V6 P30 independently
enumerates the 18/29 current-source base paths. The 47-path v2 layout is proposed;
c7 covered its envelope and readers. The state population delta is covered by c8. The implementation pilot must build and
run the discriminating histories above; if one proposed mechanism fails its stated
result, return to design rather than weakening the expected value. S6/UI availability
is not asserted by passing pure-engine tests.

## Slices

> These slices are a proposed route, not a leash. Each slice states the problem it
> fixes, and that problem is the slice's purpose. A slice is done when its Acceptance
> observation holds at the final consumer, not when its steps are complete. A defect
> that following this plan would produce is a plan defect to report, never a defence.
> How far you may depart from the route is the developer leg of
> `_shared/altitude-contract.md`, which this handoff does not change.

### Slice 1. One rule for the allocation that holds a payment; the lineage move carries it (F1, F6)

**Problem.**
- P-6 (F6): five sites decide an allocation's state and the allocation that last held a payment with different rules
  (array position at `relate.ts:94-98`; end instant then id at `combine.ts:293-298`; "no field set" at
  `displace.ts:37`; S ignored at `combine.ts:300` and `:366-376`). They disagree on one payment: a decision's
  occurrence flips with array order, and a reversed-and-suspended allocation is still listed as needing placing.
  NOTES A29 (3) and A30 (3) give one rule: the allocation that last held it, live if any, else the one ended last.
- P-1 (F1): the lineage move (`displace.ts:59-71`) re-keys only live allocations and only reaches a key whose email
  state includes a live allocation or cycle fields (`displace.ts:43-47, :58`). An ended payment's row sits on the
  cycle of the allocation that last held it, and the balance add-back reads only that row (`combine.ts:151-156`), so
  the successor reads the moved assertion without the add-back: settled with money owed. DD-09: "the open email state
  of a replaced key moves to the replacing key in one commit".

**Change.**
- Add `allocationState` and `lastHeldAllocation` (Contracts, Seams) and route every listed reader through them.
- In `displace`, a stored cycle's key that a host occurrence lists in `replaces` (with today's other gate conditions)
  is moved when it holds email state or any allocation; the move re-keys every allocation of the key, marks
  unchanged. With no successor, the gate and branches stay exactly as today.

**Preserve.**
- DD-09 (1): a suspended payment is listed as needing placing on each open occurrence the picker offers until placed
  (C18-2e).
- NOTES A29 (3), A30 (3): an ended payment is one row, on the cycle whose allocation last held it
  (`reviewCycle15.test.ts:68-80`, `reviewCycle16.test.ts:128-148` pass).
- S-62, S-63, S-64 (`displace.test.ts`), `reviewCycle12.test.ts:28-60` (the places test), `reviewCycle3.test.ts:107-119`
  (merged rows) pass unchanged.
- Shipped alone, this slice keeps every consumer contract: no output shape changes.

**Acceptance.**
- C18-1a to C18-1e and C18-2a to C18-2e (Contracts, Cases), each a test in `reviewCycle18.test.ts`, run with
  `npx jest src/engine/__tests__/reviewCycle18.test.ts`; then `npx jest src/engine` and `npm run typecheck`.
- The review's probe (C18-1a) reproduces through `decide` (receipt, statement, return) then `displace` and
  `applyChanges` of the plan's moves.
- Wrong repairs these catch: re-keying only reversed allocations (C18-1c catches the suspended and merged ones);
  widening the gate without a successor (C18-1d catches it); fixing `cycleFacts` but not `occurrenceOfAttempt` (C18-2a
  catches it); a last-held rank that ties live and suspended (C18-2b catches it); a tie broken only by id (C18-2c
  catches it); dropping suspended allocations from `needsPlacing` entirely (C18-2e catches it).

**Stop conditions.**
- A reader of allocation state not listed in Seams turns up: back to design.
- A test outside this slice's list changes outcome: back to design.

### Slice 2. One canonical order, one rule for a claim's amount, and refusing repeated keys (F2's class, F5)

**Problem.**
- P-2 (F2 and its class): the engine reads supplied collections by position (first match, last element, last-wins),
  so one email and one set of records give different outcomes in different orders, against principle 3 and 03:21.
  The probes: reported failures in either order (F2), two reversed allocations, a receipt `[due, paid]` matched as
  paid while its card shows the due amount, a minimum-due target taking whichever of balance and due comes first,
  equal-rank failure and return in supply order, duplicate binding views, the email's other events, and replay of a
  stored context whose `otherEvents` are reordered (`IMPACT-c5-g3.md` M16).
- P-5 (F5): two claims of one kind in one interpretation share a decision key and replay rebuilds the first; two
  events sharing an index drop one with no signal. C6 and DD-47: the seam answers `malformed_evidence` when an
  interpretation repeats a key; an event index is a position (HANDOFF:195).

**Change.**
- Canonical order (Contracts, Seams, "Canonical order", "Unit order"): `decide`, `replay` (its rebuilt events
  included), `displace`, and direct `resolveOwner` normalize their declared inputs before reading; `applyChanges` normalizes its input before positional reads and returns normalized state with evidence history retained.
- Amount readers (Seams, "Amount readers"): separate financial `claimAmount` from receipt-only `displayAmount`; every listed financial consumer uses its semantic amount, and display/provenance never feeds a financial fallback.
- `malformedEvidence` (Seams), called first by `decide` and `replay`.
- C11 in Re-entry contracts: cache selectionState at first main resolution, retain both complete typed states, emit/decode v2, reconstruct the exact unit before ordinary refinement. All C18-11a–11i belong to this slice.

**Preserve.**
- The 793-test current-source baseline and every named prior acceptance remain valid, except the previously equality-only missing-meaning cases now gain the semantic assertions C18-3n to C18-3q. The old order pilot covered its historical fixture population; complete new nested-array cases are independently required.
- 03's deciding order of claims of different kinds (statement, past due, failed or returned, cancellation, received,
  scheduled, credit).
- A28 (3): a card tracked by its statement balance expects that balance; a minimum alone never stands for it
  (`reviewCycle14.test.ts:99-118` passes).
- The replay check in `fixturesA.ts:302-318` passes for every proposal.
- Shipped after Slice 1 alone, v2 context producer/decoder/replay switch together. The public replay triple and generic Decision/store JSON stay unchanged; no live v1 producer is left behind. C8 still refuses only the repeated-key inputs C6 forbids; S6's response and prospective version dispatch remain unbuilt obligations.

**Acceptance.**
- C18-3a to C18-3t, C18-8a to C18-8c, and C18-11a to C18-11i, in `reviewCycle18.test.ts`. Extend the deterministic fixture helper to every unordered path in the census (reverse and one rotation per array), with evidence sequences held fixed. Compare complete proposals including context, separately serialized/codec-round-tripped inputs, and replay triples; use the semantic cases to distinguish wrong-but-repeatable results. Include direct ownership, nested parent ties, absence/duplicates and append-history checks.
- Commands: `npx jest src/engine/__tests__/reviewCycle18.test.ts`, `npx jest src/engine`, `npm run typecheck`.
- Wrong repairs these catch: sorting only `reportedFailures` (C18-3a catches the others); sorting amounts by meaning
  text alone (C18-3b: "due" before "paid"); text order for event indexes (C18-3i); putting the claim date ahead of
  the event index across events (C18-3m); canonicalizing `decide` but not
  `replay`'s rebuilt events (C18-3h); mutating the caller's arrays (C18-3k); refusing a kind repeated across events
  (C18-8c).

**Stop conditions.**
- A reader that chooses by position not covered by Seams or by Slices 1 and 3: back to design.
- An existing required outcome changes beyond the explicitly named amount corrections: back to design. Canonicalization alone must preserve semantic outcomes; all unordered variants must agree on the specified new result.
- A non-plain value reaches a tie in a test's input: report it (Basis B1; the throw is the designed outcome).

### Slice 3. Several possible payments ask, naming them; cards list every cycle they name (F2, F3, F4)

**Problem.**
- P-3 (F3, and F2's relation): `resolveReceived` runs the undone-payment test (step 0, `owner.ts:423-433`) before the
  confirmation-number test (`:434-443`), so an undone payment outranks a live one named by number; steps 1, 3 and 3b
  pick one failure by position and set the receipt's relation from it (`owner.ts:459-479`); `resolveCredit` names its
  first match and gives up when that match has no occurrence (`owner.ts:706-714`). 03 "Possible match": "Ask when it
  could belong to more than one payment"; NOTES A23 (1).
- P-4 (F4): reconcile, review and receipt or credit cards list only the unit's cycle while naming payments on others,
  and a link-several correction's proposal has `candidates: []` (`decide.ts:524, 607-621, 760-825`); `several()`
  repeats an option two interpretations reach (`decide.ts:672`). DD-23: a card is stale exactly when a cycle it shows
  moved, so a cycle it does not list is never checked.

**Change.**
- C4/C5/C6 follow the complete group-before-placement contract in Re-entry contracts, retaining every named original predicate and adding its discriminating C18-4g/5g/6e–6i cases. The original C18-4a–4f, 5a–5f and 6a–6d remain required. Group selection, first placeable anchor, complete IDs/dates and terminal fallbacks are separate steps.
- C7/C7a/C7b: use the complete question union in Seams. Combine the unit occurrence, each named attempt's last-held
  key and every unreversed allocation key, and all corresponding user-payment host keys including C7b pairs. Sort and deduplicate
  as before. This does not enlarge the choices. Keep the separate rule for a picker,
  whose `occurrences` are its options' keys (Seams, "Cards"); every `paymentIds` and
  `payments` list is sorted and de-duplicated; a link-several correction's `candidates` equal its owner's options and
  its card carries `options`; every card's `options` are de-duplicated by (`billId`, `occurrence`). The other card
  producers are unchanged (Seams, "Cards").

**Preserve.**
- A single match keeps its membership, placement and financial behavior (C18-4c, C18-6d). C7a and C7b coverage also apply to a single split or paired payment. The existing resolver tests pass, among them
  `reviewCycle7.test.ts:35-54` (a receipt tied by number to a return BillTap read, in one email or earlier, records no
  payment).
- C5's "kept as evidence" attaches nothing (R9.kept_as_evidence, `rules.ts:182`; `decide.ts:587`).
- `reviewCycle17.test.ts:93-98, 137-148` (host payment order changes nothing) pass.
- Shipped after Slices 1 and 2, every output keeps its shape. Relative to C7, C7a and C7b add coverage only.
  Use an independently worked S-78 supplement to the S-74 projection rule. Keep S-74's concrete cases
  and the historic split observations. Rerun the proposal coverage check using an independently derived
  union, including every unreversed allocation and all direct and paired user-entry keys. Preserve placement, amounts, choices and replay identity.
  Do not make changes to a user payment or to its allocations merely to obtain coverage.

**Acceptance.**
- C18-4a to C18-4g, C18-5a to C18-5g, C18-6a to C18-6i, C18-7a to C18-7l, in `reviewCycle18.test.ts`; commands as
  above. Each "both orders" case runs the two supply orders explicitly.
- Wrong repairs these catch: running the number test first but still letting step 0 win on amount (C18-4b); letting
  a user's entry join the undone payment (C18-4d); moving only a live number match ahead of the undone-payment test
  (C18-4e); asking about the undone payment alone when a failed payment also fits (C18-4f); sorting failures and keeping the first (C18-5a asks in both
  orders); reading the relation from the attempt alone (C18-5d); counting a reported failure as a second payment
  (C18-5e); tying a reported failure by amount alone, or letting its number exclude a failed attempt (C18-5f); naming only the first credit match (C18-6a); listing the owner's options on the card but leaving
  `candidates` empty (C18-7a); de-duplicating options but not occurrences (C18-7b); applying C7's union to a
  picker (C18-7e, C18-7f). A last-held-only projection misses C18-7g, a live-only or all-history
  projection fails 7h, and a snapshot taken before the call or after all units cannot establish 7i.
  Relying on card payments misses 7k. Pairing on only one key, lexical ID coincidence,
  an extra bill filter or a new amount-only matcher fails 7l.

**Stop conditions.**
- A resolver path that names one of several payments not covered here: back to design.
- A card kind not listed in Seams names a payment on another cycle: back to design.

### Slice 4. A newer statement's figure stands as of its date; a $0.00 statement closes only what owes nothing (D-011 to D-014)

**Problem.**
- P-7 (D-011, D-012, D-013): `apply_statement` writes `expected` and leaves a stored assertion, which the combined
  view reads first (`state.ts:142-156`; `combine.ts:148-163`), so a newer statement's amount is ignored on a cycle
  whose balance rests on an earlier figure (triage 2 cases A, D, E read 100, settled, settled where 03:161 and MN-62
  give 135, 40, 150). Lifting a "nothing due" closure reads `expected` less every payment, including those the
  statement already reflects. Re-reading the same $0.00 statement after a return reopened the cycle closes it again.
- P-8 (D-014): a $0.00 statement read after a return it predates closes the cycle (settled), while read before it the
  return reopens the cycle (owes): reading order decides (Q-A, observed; the earlier-cycle variant too). NOTES A30 (1):
  a statement's closure is a $0.00 balance as of its date.
- P-9 (C12-1, X35): the correction end's floor reads payments that still count (`relate.ts:140-143` at baa5d7c), so another
  payment that ended, is not read yet or was only kept as evidence changes a return's reach, and the same emails leave
  20000 or 10000 owed by delivery order. C10a's later end also applies only to a stored payment, so one receipt and its
  return leave 10000 or 0 owed by reading order.

**Change.**
- C10a without its payment floor, and C10d, in Re-entry contracts (C12-1, X35, 185-2; Triage 17; the owner, 2026-12-23): `correctionWatchEnd` reads no payment (`relate.ts:140-143` go); one function chooses a correction's end for `resolveCorrection` and `watchedAt`; in one email `namesReceived` takes the later end only for two claims the engine acts on, and the reported-failure branch for a correction it acts on (`Candidate.acted`, `OwnerInput.acts`); within one email the later end is for a lone pair, with the acted-on set worked for each claim as it is decided; `contextOf` keeps a related event whole, so replay repeats those tests. C10e: `R9.kept_as_evidence` in `rules.ts` excludes trust `mismatch`, and `askCard` has a case for `failed_on_or_before`. Reword the comment at `types.ts:61-67` to the set C10d states, and the one at `types.ts:269` to related events kept whole. `windowOpens`, `watchEnds` and `watchEndsFor` do not change.
- C10a/C10b in Re-entry contracts are required under Triage 10 for correction-only endpoint and evidence retention independent of closure permission. C18-10b is strengthened and C18-10o–10s are added. C18-10t applies C10b to an existing preservation case.
- C9 in `statementChanges`: (a) when the statement writes `expected` with a statement date and the stored assertion is
  dated earlier, it also emits `set_balance_assertion` (its amount, its date); (b) when it emits `clear_closure` of a
  `nothing_due` closure and has a statement date, it also emits that assertion; (c) a statement of the date and amount
  of the stored figure the balance rests on, whichever email wrote that figure, changes no balance figure for its own
  cycle: no `set_closure` (nor its `end_hold`), `clear_closure` or `set_balance_assertion`, while its `apply_statement`
  writes the statement date, `expected` and minimum due as today (D-013's "changes nothing" read as governing the
  balance figure: a statement read again writes the values already stored, and a statement after a past due of its
  date and amount keeps its own expected amount and minimum due); (d) a
  statement of that date stating an amount above $0.00 over a `nothing_due` closure is treated as (b); every other
  statement of that date is decided as today.
- C10 in `statementChanges`: for a dated statement, before the own cycle's `nothing_due` closure and each earlier
  cycle's `settled_per_statement` closure, the cycle is read on a throwaway state with a $0.00 assertion of the
  statement's date and no closure (Reused mechanisms); when its remaining amount is zero the closure and its
  `end_hold` are emitted as today; when it is above zero the statement emits `set_balance_assertion` of $0.00 as of
  its date for that cycle instead, and no `end_hold`; on its own cycle, an older statement closure (`nothing_due` or
  `settled_per_statement`, the kinds `unclose` reads as a $0.00 balance) is lifted with it (`clear_closure`), so the
  newer $0.00 balance stands in its place (D-012); a user's `skipped` closure is not lifted. Undated statements and
  the `earlier_open` cards are unchanged; where the statement closes, it replaces any closure the cycle holds, a
  `skipped` one included, as today (T-X15; `research/VERIFICATION-3.md` P22).

**Preserve.**
- An older statement changes nothing (`reviewCycle13.test.ts:62-75`); a newer statement that sets no amount leaves the
  assertion. S-12 A keeps its own zero closure and S-14 keeps its earlier open September closure. S-42 E and F
  (`items/FEAT-001-S3/scenarios/S-42.md`) pass; the user's closures stand (A28 (1)) wherever C9 and C10 change what a
  statement writes (a $0.00 statement that closes still replaces a `skipped` closure, as built: T-X15).
- In `src/engine/__tests__/decideStatements.test.ts` amend only S-14 as C18-10t directs. Retain the original `scenarios/S-14.inputs.md` and working for history. Independently derive and review an S-14-C18 supplement before editing the test. Supersede only “August untouched” and its exact three-change count. C10b needs the dated zero for a later correction even though spending and remaining are unchanged now. Assert the exact four-change multiset, target and date of the zero and the applied results. Do not relax the multiset, remove other assertions or add an age or existing-state requirement.
- `reviewCycle16.test.ts:54-59, 69-72` pass (statement first, then a dated or sent-dated return).
- Holds: C10's not-settled branch ends no hold; the return's own decision ends it (`decide.ts:957`).
- Shipped after Slices 1 to 3, the change set is complete; shipped earlier, nothing in Slices 1 to 3 depends on it.

**Acceptance.**
- C18-9a to C18-9h, C18-10a to C18-10g (including the strengthened 10b), C18-10o to C18-10s, and C18-10u to C18-10aa (10u2, 10z2, 10z3 and 10z4 included), in `reviewCycle18.test.ts`, each in both reading orders where a pair is
  named, with figures worked from 03:161, MN-62 and the rulings; commands as above.
- C18-10u to 10aa catch these wrong repairs: a floor from counted payments (10u, 10u2, 10y); a floor from payments read
  as paid, or as of the correction's date (10u2); a flat 35 days (10v, 10z's Oct26); dropping C10a (10u (1), 10z);
  extending only the stored-payment route (10z); the later end on the word of a claim the engine would not act on
  (10z3 (1)) or in place of a real return's alert (10z3 (2)); a list of excluded senders instead of the rule (10z3); counting an event's readings instead of resolving it (10z3 (4)); one claim
  speaking for two payments (10z3 (7), (8), (14)); reading the receipt's relation instead of its route (10z3 (14)); testing
  a claim with its siblings in view (10z); one return hiding two payments, an alert dropped beside a question or beside a recorded payment, a count that leaves out a receipt by its amount, number or standing, misses two readings of one notice that differ (10z4 (18)), or reaches a failure read earlier, an acted-on set kept from before the email's own statement (10z4 (17)), an unverified email's return deciding which card its receipt gets (10z4 (13)), a failed signature kept in silence (10z4); the failure of a scheduled payment hiding a receipt of another or ending a stored one, or any scheduled notice breaking a lone pair (10z4 (21)); any condition that picks a scheduled payment, live or ended, over a paid one that also fits (10z4 (22)); a stored decision that cannot repeat the test (10z3 (5)); moving the ordinary end (10w, 10z's sent-dated and cancelled notices).
- S-71's expectation of the other events a stored decision keeps (`reviewCycle18.test.ts:1217`, five modes; `S-71.inputs.md:26-28`) changes to whole related events. The same supplement derives it.
- Two built tests change with the lone-pair rule, through a supplement to S-80 and S-81 derived and reviewed before they do: `z-two-25`, its reading where both returns share an email (`reviewCycle18.test.ts:3931`), and `13-25` (`:4271`). Rows 10z and 10z3 (13) state the new results. Exception E2 of the outcome table (`outcomeTable.test.ts:26-30`) excludes trust `mismatch`, so the table itself fails without C10e.
- Four S-77 rows change, through one new independently derived and reviewed supplement, before their tests do:
  - `same-email-hypothetical` (`reviewCycle18.test.ts:2530`, mode `same-email`) states C10a's old exclusion. The
    supplement also supersedes the general exclusion in `S-77.md:107` and `S-77.inputs.md:16`, for payment-dated failures
    and returns only. Only the relation of the two claims in that email changes. Mode `reported` has no receipt and
    stays. Its 15000 ledger does not discriminate, so the money is proved on 10z's $100 form.
  - `floor-open`, `floor-settled` and `floor-pair` (`:2444`) state the floor that comes out. The supplement replaces
    `S-77.md:50-61` and the second sentence of `S-77.inputs.md:10`, and works their Nov 2 return and a tying date from
    the rule left. No other S-77 row rests on the floor: where it is mentioned it is earlier than the due-derived opening.
- C18-10t in the named S-14 test catches both dropping the zero evidence and converting it into a second closure.
- Wrong repairs these catch: deleting the assertion instead of replacing it (C18-9b reads settled); leaving the
  same-date clause as D-012 wrote it (C18-9f stays settled); dropping a statement's own expected amount and minimum due
  under D-013 (C18-9h); testing "not settled" instead of "remaining zero"
  (C18-10d does not close); gating only the own cycle's closure or widening matching without preserving zero evidence (C18-10b/10o return the wrong October amount); ending the hold in the
  not-settled branch (C18-10a's hold expectation); recording the $0.00 balance under an older closure the combined
  view reads first (C18-10g stays settled).

**Stop conditions.**
- A statement path that writes a balance figure not listed here: back to design.
- A case where C9 and C10 disagree on which figure a cycle rests on: back to design.

### Slice 5. What a cycle owes, worked under every reading its statements allow; two figures ask (D-016, D-017)

**Problem.** P-10 (integrated review 1; adjudication 5, F1): once a $0.00 balance is on a cycle that payments beyond its amount had covered, the return of one payment is added to $0.00 in full, and a paid bill reads owed. C10b put that balance on earlier paid cycles, so this repair made it. X60 and X56 (a): a statement of what is left read as the bill, and a notice lost, each a false "paid". X61: a deleted entry hides a returned payment.

**Change.** C12, in this order.
- `src/engine/balance.ts`, new: the readings of a cycle's own statements (`first`, `next`), of an amount the user entered (`fromAnswer`), the payments as they are if one came back after the look (`afterTheLook`), what a past-due notice leaves (`noticed`), what the readings leave (`leaves`), how much of an overpayment later bills may have used (`mayBeUsed`), and which payments are near a figure (`near`). A refund is a payment below zero there, never surely in a figure. Pure arithmetic over dated amounts; it imports only `core`.
- `src/engine/combine.ts`: `combineFacts` works the two figures and gives `atLeastCents`; `refundsOf` and `lessThanOnce` say how much of a refund counts and when (rule 12); `cycleFacts` fills `refunds`, `laterBills`, `amountKind` and `figuresShown` and ends a link to an entry the host no longer lists; `anyEndedSince`, which reaches a payment dated up to five days after the statement; `countedNames`, what an answer keeps.
- `src/engine/canonical.ts`: `owedOrder`, `ownStated`, `withStated`, `withCredits`, `figuresShown`. `src/engine/state.ts`: `apply_statement`, `note_owed`, `note_stated`, `note_credit`, `answer_balance`, `move_cycle_state`. `src/engine/displace.ts`: `holdsEmailState`.
- `src/engine/decide.ts`: `givesFigure`, `noteOwed`, `noteStated`, `noteCredit` (a verified credit of one bill, whatever its rule decides), `withClosureLifted`, `belowShown`, `noteRaises`, `zeroStatementChanges`, `correctionOutcome`, `pastDueFacts`, `pastDueChanges`, `statementChanges`; and the question: `balanceQuestion`, `balanceAnswer`, `closuresThatFall` (all exported from `src/engine/index.ts`) and `withBalanceCheck`; `correctionFacts` with `dayMatters` (a sent-dated return and a statement that may count it).
- `src/engine/types.ts`: `CombinedCycle.atLeastCents`, the four change kinds, and `observation.sentOn`, optional, in the input and in the stored context (`src/engine/replay.ts` hands it back). `src/app/types.ts`: `amountKind`, `figuresShown`, `answered`, `refunds`, `laterBills`, the action `balance_is`. `src/records/records.ts`: `shownOwed`, `ownStated` (its date optional), `answered`, `credits` (its amount and number optional), the two figures' dates, the card kind `balance_check`, the action kind `balance_is`.
- Tests that build the facts by hand gain the fields: `toView` in `fixturesB.ts`, `displace.test.ts:197`, `reviewCycle5.test.ts:62`, `reviewCycle10.test.ts:42`. New codec cases cover each new or optional field.
- Expected values that change, each through a supplement derived and reviewed first. (i) The 45 rows of S-39, S-69, S-74, S-78 and S-78-T that pin the changes of a verified credit with one owner as `[]`: each gains its one `note_credit`, and nothing else of them moves. (ii) S-76 P-after (`reviewCycle18.test.ts:2187`), whose payment marked the day after the $0.00 may be in it, so its return asks, 0 or 10000, keeps the $0.00 as a balance in both orders and closes nothing. (iii) S-76, strict earlier due, its two rows (`reviewCycle18.test.ts:2209`): K's own statement of 8000 after 10000 paid, on a bill BillTap has at 15000, asks, 0 or 8000. (iv) S-75 G (`reviewCycle18.test.ts:2106`), whose older statement still changes no amount, balance, date, card or effect and now has the one `note_stated`. (v) S-28 (`decideStatements.test.ts:252`), whose ignored notice now has the one `note_owed`. (vi) S-78-T, K-missing, its two rows (`reviewCycle18.test.ts:3000`): the entry just like the returned payment may be that payment, so the cycle asks, 0 or 10000, with `R6.failed.reopen` and `payment_failed`; the attempt, allocation and overlay changes stay as pinned.

**Preserve.** Every built test of C9, C10 and C10b, S-14, S-25, S-42, S-75 and S-76 as written, but for those the last bullet names. A cycle with one own statement, no payment dated before it and no $0.00 owes what it owes today. Balances above $0.00 that no own statement gave. No question on any built test.

**Acceptance.**
- C18-12 (1) to (60) in `reviewCycle18.test.ts`, each in every reading order in which a payment is read before its own return, with figures worked from the biller's ledger, 07 steps 4 and 5, 03:161, 05 MN-04 and MN-62, D-016 and D-017, through a scenario written and worked blind.
- They catch these wrong repairs: "paid" said on one reading ((27), (43), (46), (48), (49), (52)); a payment dated just after a $0.00 taken to pay something else ((52)); a settled question asked again, an answer outvoted by the statement that raised it, or a payment of the answer's own day lost ((53)); a paid bill told it is owed because a payment posted late ((54)); a credit lost with "nothing due", a payment made again taken for an older one, or a statement of the answer's day dropped ((55)); a return added to a statement that had it, a payment entered a week late taken off what it had paid, or a statement with only a due date left out or placed by that date ((56)); a question on a paid bill whose biller sent a reminder, or a reminder read where a payment came back ((57)); a refund that moves a balance by itself, is forgotten, or matters only when read before the return ((58)); a refund capped at what was paid beyond the bill, one that counts only when dated before the return, a statement after a refund read as a reminder, a refund with no amount dropped, or a later bill's second statement not read ((60)); a statement or notice that says money is due after a payment, passed over ((59)); a cautious figure stated as fact where the emails fit two ((27), (44), (46)); a question where they settle it ((35), (36), (43), (44), (45)); a question on an ordinary paid bill ((36), (43), (44)); BillTap's amount taken over a statement's ((45), (47)); a payment taken twice off a figure that counts it ((43), (45)); a credit lost, or one kept that a $0.00 does not support ((1), (7), (15), (46)); a $0.00 of the cycle's own forgotten ((46)); the $0.00 kept only when the cycle stays settled ((1), statement first); step 4 alone, which forgets the payer BillTap has not seen ((8)); the closure tested on the amount from before the statement ((17)), or kept over a returned payment ((34)); a late own statement's amount dropped, or the last read winning ((21)); an assumed amount taken as known ((22)); a late charge forgotten ((24), (29), (37)); a bill closed, lowered or a question settled by an ignored notice ((41)); a paid bill reopened in silence ((28), (30), (38)); the return left undecided because the balance is, or asked about twice ((50)); an answer taken for a receipt ((49), (50)); an entry made again taken as cover ((51)); C10b taken out ((8), A alone, return first).

**Stop conditions.** A built test that fails but those the change names, or that changes in any other way: back to design.

### Slice 6. A late receipt for a returned payment does not confirm the scheduled retry (X28)

**Problem.** A returned payment reads as paid, and the hold ends, when its own receipt is read after a retry of the same amount is scheduled (adjudication 5, F2). P1. Same before the repair.

**Change.** C13: `resolveReceived` (`src/engine/owner.ts`). The reported failures that fit are worked out before the number stage; a number one of them carries skips the amount stage; the one live scheduled or assumed tie gives way to the question where a failed payment fits. The user's entries that fit by amount and date are found by one local function, read there and in stage 4. Nothing else changes.

**Preserve.** Every built test: none pins this pair. C18-5f, C18-4b to 4g, and C10d's and C10e's rows as written.

**Acceptance.**
- C18-13 in `reviewCycle18.test.ts`, from a scenario written and worked blind.
- They catch these wrong repairs: evidence kept without a word ((1), Oct2); only a stored failure read ((5), (6)); a receipt with the retry's own number asked about ((3)); an accepted payment's receipt asked about ((4)); a shared number still ranked below an amount ((6), (7)).

**Stop conditions.** A built test that fails: back to design.

## Verified Safe Without Changes

Each reads a changed surface; the evidence shows nothing it relies on changes.

- The combined view's balance arithmetic (`combine.ts:146-168`), but for a figure of $0.00 (C12): C9 and C10 write only existing change kinds
  (`IMPACT-c5-g7.md` M34).
- `matchAmount`, `variableSettlement`, `holdMoney` (`relate.ts:161-212`, `decide.ts:699-709`): they read the combined
  view's figures; for a $0.00 balance C12 lowers them to what the payments that stand leave owed, or raises them where a newer figure stands in its place. They read what is owed either way.
- `pastDueFacts`, `pastDueChanges` (`decide.ts:444-469, 933-946`): they read `olderThanBalance`, unchanged by Slices 1 to 4. Slice 5 changes both (C12).
- `unclose` (`decide.ts:635-645`): reads the closure and assertion dates, unchanged. Slice 5 also uses it for Correct (C12).
- `correctionFacts.dateKnown` (`decide.ts:433-436`): reads the newer statement's date, the date the balance rests on.
- `watchEnds` (`relate.ts:101-116`): reads `occurrenceOfAttempt`, now the last-held allocation's occurrence
  (`IMPACT-c5-g5.md` M25).
- Working-set reads, index parsing, field comparisons and commit of generic Decision JSON consume values or text, with no branch on the engine version or state membership (IMPACT-c8-g4:72–114). More bytes can cost more work. C18-11i measures capture and serialization. Native adapter limits are unknown.
- Store revision rules (`effects.ts:74-160`) stay unchanged. The repaired unordered engine inputs converge to equal contexts/state, with evidence sequences fixed. Standalone record-array changes still have their existing byte/revision effects; no blanket promise that a reordered record never raises a revision is made (REPORT-e1-gC).
- The readers of engine state in one decide call, now handed canonical (id-text) order instead of append order by
  `applyChanges`: every reader whose result depends on a collection's order is enumerated (`research/REPORT-v1-g2.md`
  M06, table A, over `src/engine`), and none keeps a result that depends on it. `occurrenceOfAttempt` (A1) is replaced
  by C2's last-held rule; the overlay readers `correctionFor`, `overlayFor` and `put_overlay`'s copy (A2 to A4) read
  at most one non-failed and one failed overlay per payment, agreeing on amount and date (`applyChanges` keeps them so;
  S6's persisted write, B3); `pairEnded` and the card's refs (A5, A13) read rows sorted by (`paidOn`, ref)
  (`combine.ts:329`); `heldBy` (A6) changes no result; two recorded pending payments for one payment (A7) are not
  shown reachable and are ordered by `operationId`; the reported-failure test (A8) is replaced by C5; the rest (A9 to
  A12) are order-insensitive or affect only output order. No engine code compares ids as numbers (M05), so text order
  of `@10:0` against `@2:0` is a fixed order, and C18-3j pins replay with two-digit proposal indexes.
- `move_cycle_state` (`state.ts:184-199`), `holdsEmailState` for the no-successor branch (`displace.ts:43-47`): unchanged by Slices 1 to 4. Slice 5 makes the move join the two sets of shown figures and keep each figure's date, and makes that set count as email state (C12).
- The rule table (`rules.ts`): one condition changes, C10e's; no other rule does. Facts change only through the resolvers above.

## Risk Checkpoints

- After Slice 1: the full engine suite and the store suite pass; the S-62 to S-64 displacement tests pass unchanged.
- After Slice 2 amendment: the expanded unordered-input permutations agree at full proposal/context and replay observations, and C18-3n–3t independently assert correct semantic results, sequence preservation and purity. Any unexplained required-result change returns to design.
- After Slice 3: every card in the suite that names a payment lists that payment's cycle (a one-off scan of proposals
  in the test run, not a committed test).
- After Slice 4: S-42, `reviewCycle13`, `reviewCycle16` and the statement suites pass with the figures stated.

## Residual Risks Accepted

- None accepts X42. It stays in the engine after this repair, as before it: a return dated after its payment's end does
  not tie, and where no later statement is stored, any correction can tie or miss by reading order. Either way a returned
  payment can stay counted. Receipt questions answered after later emails belong to it (gate 194). P1. The owner made its repair the next piece of work and a condition of release (2026-12-23).
- X43 stays too: inside the ordinary end, a claim the engine would not act on can silence another in the same email. P1 in its worst form. X39, X42 and X43 are required before release (owner, DC-8 and DC-10).
- **Three forms are worse than before this repair, and X42 has to settle them.** They have one cause: the later end can reach an older payment, or a later receipt, when the payment a failure is really about is not on record. Each errs toward owing. The first: two different payments of one amount and one return of that amount, read in more than one email (the return in an earlier one), with a statement stored for the next cycle. Once the return is known, or has shared an email with one receipt, a receipt of the other payment read later is kept as evidence too, whether the two receipts share an email or not, up to the correction end. October owes $200, receipts of Oct 1 and Oct 8, November's statement Oct 12, returned Oct 20: $200 owed against a true $100. Before, one receipt asked. Return first, the alert is still raised; when the return shared the first receipt's email, nothing is shown. It errs toward owing when the return is read before a receipt. P2, older inside the ordinary end. With both receipts read first, both payments stand when the return is read: October reads $0 until the "which payment" question is answered. Over the six orders of that example: $100 before this repair, and now $100 in two, $200 in two, and $0 until answered in two, as already happened wherever no statement was stored. In exchange, one payment with two receipts is right in all six. In one email C10d's lone-pair rule prevents it for two receipts, and its scheduled-payment condition for a receipt beside a failure of a scheduled payment. The same error remains across emails for the second: one email gives notice of a $100 payment for Oct 25 and its failure, and a $100 receipt of Oct 8 read later is kept as evidence, $100 owed against a true $0; receipt first, the failure ends that payment, $100 owed with an alert. `ReportedFailure` does not say whose payment failed, and the scheduled reader needs the failure in the set (10z4 (21)). The third, closing review C24: October's $100 was paid Oct 8, and a $100 autopay of Oct 25 fails. If the failure is read before the autopay's notice, or the notice never comes, or it stands in the same email with another date and no shared ID, the failure ends the Oct 8 payment and $100 is owed against a true $0. The user is told, by the reopened-payment alert. Before, the alert named no payment and $0 was owed. The notice read first asks, and $0 stands until the answer. Emails read in the order sent can do it too: a notice sent before October is paid fits two open cycles and is not recorded (10z4 (22), (23)). Listed for the owner with C10d (B2).
- **A return and a retry that read as one payment.** One email holds a receipt, its return, and a retry with the same schedule ID, or for the same amount on the return's own date. The return reads as the failure of the scheduled payment (A18 (2), A21): it raises no alert, and the receipt is recorded, $0 owed. The same as before this repair. X43's ninth form. With the payment already on record the return ends it (10z4 (22)).
- **Questions where an alert or silence stood.** Past the ordinary end of a paid payment and up to its correction end, a failure without a shared number that also fits a scheduled payment asks which payment failed, at medium priority. Before, where the next statement was stored, it ended the scheduled one with a high alert, whichever had failed; where none was stored, it asked already. Until the user answers, the scheduled payment and its hold stay, so the reminder comes at its backup time. A repeat notice of a scheduled payment's failure asks too; before, it was kept in silence, and so was a real return of the paid one. Listed for the owner with C10d (B2).
- **An email that is not a lone pair keeps the older gap.** October owes $100, November's statement Oct 20; one email holds a $100 receipt of Oct 10, its return of Oct 25 and an unrelated $40 cancellation, or a second receipt of the same payment. The return alerts, the receipt can be recorded, and October shows $0 owed; receipt first in separate emails leaves $100. The same as before this repair. X42's. It can also be silent: with two receipts of one payment, one can end the return's alert inside its own ordinary end while the other is recorded. October owes $100, November's statement Oct 12, receipts of Oct 3 and Oct 8, returned Oct 18 to 22: $0 owed, no alert, no question. The same at f91b06b and baa5d7c; the built Slice 4 leaves $100, and the lone-pair rule gives that up. X43's eighth form. The count ignores no correction, because one that ties to a payment can shorten the receipt's end (10z4 (9)). Listed for the owner with C10d (B2).
- **BillTap's amount is trusted for a bill not marked as varying, unless a statement shows another (C12; the owner, DC-14).** Where that amount is below the real bill and no email shows it, a returned payment is owed only up to it, and a bill paid in parts can read paid. A payment recorded twice, 8 days apart, counts as two (MN-04), so its return reads covered, with a medium notice. An overpayment the biller moved to the next month is not followed. C12's "Limits, stated" lists the rest. Listed for the owner (B2).
- C10d is a proposed reading of NOTES A23 (3), listed with C10a for the owner at S3's close (B2). C10a without its payment floor is the owner's choice (DC-8, 2026-12-23).
- A decision stored before this change would replay with the new reach. DF-01 (2026-12-07): none is stored. X17 owns versions at S6.
- Two reading-order pairs still differ, each ticketed: a return dated only by its sent time read before a dated $0.00
  statement (T-X16), and a $0.00 statement of a date read after an amount due of that date (T-X15).
- C2 relies on S6 giving each committed decision an instant later than every stored one (B3); until S6 exists, the
  tie by meaning covers the case one decision produces.
- D-012 as amended by D-013, D-014, C3's unstated choices and the event-index order kept as built are proposed rules
  to list at S3's close (B2); they do not create another implementation permission gate.
- The host’s repeated keys in one read (B4) remain an external contract issue.
  Replay keeps their original population. The equal-instant tie across two
  proposals (B5, two reschedules of one payment in one email) keeps its stated boundary.
- C18-1b's fixture encodes one reading of what a host lists on a successor (H-03, unstated).

## Decisions

Current recovery/scope folds are DIAGNOSIS §§29–31; §§32–35 record P31, c7, Triage 11 and c8. Older gate records are history, not current approval. The approach, premises and dispositions are in `APPROACH.md` and `DIAGNOSIS.md`; the
gate's verdict is `05_GATE.md`; the scope triages are `SCOPE.md`; the rulings are on `main` in
`decisions/DECISIONS.md` (D-008 to D-015). The red-team's review is `07_CYCLES/C1.redteam.md`, its raises
`RAISE-C1-1` to `-12`, researched in round v1 (`research/REPORT-v1-g1.md` to `-g7.md`) and folded at fold C1
(`DIAGNOSIS.md` section 19; `REGISTER.md`).

## Traceability matrix

| Finding | Origin | Truth | Relationship | Problem(s) | Slices | Closure |
|---|---|---|---|---|---|---|
| F1 | blind review cycle 18 | confirmed, expanded | owed (R1) | P-1 | 1 | owed: C18-1a to C18-1e |
| F2 | blind review cycle 18 | confirmed, expanded to the class | owed (R2, R3) | P-2, P-3 | 2, 3 | owed: C18-3a to C18-3t, C18-5a to C18-5g |
| F3 | blind review cycle 18 | confirmed, expanded | owed (R3) | P-3 | 3 | owed: C18-4a to C18-4g |
| F4 | blind review cycle 18 | confirmed, expanded | owed (R4) | P-4 | 3 | owed: C18-7a to C18-7l (C18-6a to C18-6i for the credit's names) |
| F5 | blind review cycle 18 | confirmed, with a second shape | owed (R5) | P-5 | 2 | owed: C18-8a to C18-8c and C18-11a to C18-11i |
| F6 | blind review cycle 18 | confirmed, expanded | owed (R6, R2); clock part other-layer (S6) | P-6 | 1 | owed: C18-2a to C18-2e |
| X1 (D-011) | scope triage 1, by ruling | confirmed | owed (R7) | P-7 | 4 | owed: C18-9a to C18-9h |
| Q-A (settle 1) | impact research | observed | owed (R8, D-014) | P-8 | 4 | owed: C18-10a to C18-10g and C18-10o to C18-10s |
| I1-1 | integrated review 1; adjudication 5; gates 225 to 237; Triages 21 and 22 | confirmed | owed (R1, R2, 05 MN-04) | P-10 | 5 | owed: C18-12 |
| C7-1, C7-2 | independent external review | confirmed | owed (R2, R3) | P-2 | 2 | purpose-specific amounts and full membership order, C18-3a–3t and 11f |
| X31 | recovery-r1 G4 | confirmed | owed (R5) | P-5 | 2 | exact cached-unit replay, C18-11a–11i |
| C12-1 | external review C12, round v12, gate 185 | confirmed, at C10a's end; the ordinary end is X42 | owed (R2) | P-9 | 4 | owed: C18-10u, C18-10u2, C18-10v, C18-10x, C18-10y and C18-10aa |
| X35 | impact round c11 | confirmed, introduced by C10a | owed (R2) | P-9 | 4 | owed: C18-10z, C18-10z2 |
| 185-2 | gate 185 | confirmed, in the form then proposed | owed (R2, 03:133) | P-9 | 4 | owed: C18-10z3 |
| X27, X32 | Triage 4, recovery-r1 G1/G2 | confirmed | owed (R8) | P-8 | 4 | match endpoint and retention, C18-10b/10o–10s |
