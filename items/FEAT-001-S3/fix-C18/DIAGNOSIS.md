# DIAGNOSIS: FEAT-001-S3, code-review cycle 18 (F1 to F6)

Current problem model (revised in place). Every fact cites the report it rests on: `p1-gN` = `research/REPORT-p1-gN.md`,
`p1f-gN` = `research/REPORT-p1f-gN.md`. Design texts: `HANDOFF` = the frozen FEAT-001 design, `DD-NN` its decisions,
`NOTES` = S3's design notes (the design root).

## 1. Required behavior (with authority)

- **R1. No false "paid" from a schedule change.** With lineage, "the open email state of a replaced key moves to the
  replacing key in one commit, decided again under the new cycle's facts" (DD-09, quoted in p1f-g1 M1 1a). A cycle's
  balance is the statement's balance as of its date; "a return dated after the statement adds its amount back" (03
  "Balance as of the statement"; 07 "The combined view" step 5; p1-g1 M05). Principle 7: a false "paid" can cost a late
  fee.
- **R2. Arrival and supply order never decide the outcome.** Principle 3 ("The same email, rules and stored verdict
  always give the same result"); 03:21 "Arrival order never decides what happened to the money" (p1-g6 M21;
  p1f-g3 1a-1c).
- **R3. A receipt that could belong to more than one payment asks.** 03:29 "Possible match ... Ask when it could belong
  to more than one payment"; principle 5 and 7 (p1-g3 10.5, 12.1). An identifier naming a live payment and an ended one
  names the live one (NOTES A23 (1); p1f-g3 M2).
- **R4. A card names every cycle its answer can act on, so its staleness covers them.** DD-23: cards store "the
  post-commit `cycleRevision` of each occurrence they show ... a card is stale exactly when one of those moved"; 07:351
  the commit guard covers "the owner and every other candidate" (p1f-g4 M1).
- **R5. Each decision has its own key and replays as recorded.** 04 "Three replay promises"; C6: the seam answers
  `ignored: malformed_evidence` "when one interpretation repeats a key" (HANDOFF:641-642, DD-47; p1f-g5 M1).
- **R6. One rule decides which allocation holds a payment.** The design's rule is "the allocation that last held it,
  live if any, else the one reversed last" (NOTES A29 (3), A30 (3); p1f-g1 M1 1c); principle 3 (R2).
- **R7. A newer statement replaces a balance assertion (D-011).** 03 "Balance as of the statement": "A newer statement
  replaces the assertion"; what the cycle owes then follows 07 "The combined view" step 5 without a statement balance
  (p1f-g1 Mission 2: a $0 assertion of 09-20 and a statement of 10-01 with $150 due still read settled).
- **R-FOLD (owner, 2026-12-06).** Fold at the root with a regression test asserting the spec's requirement; re-ground a
  recurring defect class rather than re-patch; carry every condition to an extended path and test its negative cases.

The strongest available strength is chosen for each: R2 as full independence from supply order for the collections
the engine selects from (not only the reported ones), R3 as "several possible payments ask, by content rule, never by
position", R1 as "the successor reads what the replaced cycle read".

## 2. Verdict on each finding

| Finding | Verdict | Evidence |
|---|---|---|
| F1 lineage move drops ended payments (P1) | **confirmed+expanded** | Reproduced exactly (p1-g1 H1, H4: successor `settled`, remaining 0, where the replaced cycle owed $100). Expanded: a live payment that moves does not save it (H5, H6); every reversed, suspended and merged allocation stays on the replaced key (p1f-g1 1c; p1-g1 M01 table). |
| F2 reported failures decided by supply order (P2) | **confirmed+expanded** | b1/b2 (p1-g3 M10.2), probe A (p1f-g3 1a). Expanded to the class: supply order also decides via the email's other events (probe B), claims of equal rank (probe C, O10), allocations (O1), overlays (O3), amounts in a claim (O7, O8), several-interpretations card amount (C3 probe E), accepted signer (O12) (p1-g6 M20 C; p1f-g3; p1f-g6 M1). |
| F3 undone payment outranks a live payment named by number (P2) | **confirmed+expanded** | a0, a2, a4b, a4c (p1-g3 M10.2): step 0 runs before step 1 and fires even when the number names a live attempt. Expanded: with no number, an undone and a live payment both tied by amount and date name only the undone one (p4d). |
| F4 several-cycle failure card names one cycle (P2) | **confirmed+expanded** | V1, V1e, V3, W7 (p1-g4 M13.5): `occurrences` one element while `attempts`/`payments` sit on other cycles; `candidates []`. Expanded: receipt and credit cards naming several entries or attempts on several cycles have the same shape (W6; p1-g4 M13.3 (e); p1f-g3 3b F4). |
| F5 same-kind claims share a decision key (P2) | **confirmed**; scope limited by C6 | Probe J, D, A2 (p1-g5 M17; p1f-g3 C9; p1f-g6 M2); sweep (p1f-g5 M4: every kind). C6 says the seam refuses such input (p1f-g5 M1); the seam is unbuilt, and the engine has no guard. The shapes C6 allows (same kind in two events; two interpretations) are order-independent and replay (p1f-g5 M4). |
| F6 two rules for an attempt's latest allocation (P3) | **confirmed+expanded** | p1-g2 M07 (S1 vs S2: 104 differing cases; reproduction 1, 1b where the notice's tie to the payment flips); expanded: five definitions of live/held over the same three flags; `needsPlacing` lists a reversed allocation that also carries `suspendedAt` (p1f-g6 M4, repro E). |

## 3. Explanations

**F1.** `displace`'s lineage branch re-keys only live allocations and moves the cycle fields (`move_cycle_state`), the
balance assertion among them (p1f-g1 1a). The balance arithmetic adds an ended payment's amount back only from that
payment's row, and the row sits on the cycle of the allocation that last held it, a reversed allocation, which stays on
the replaced key (p1-g1 M01 mechanism; combine.ts:151-158). The successor gets the balance without the add-back, so it
reads $0 where the replaced cycle read $100. The mechanism predicts H1 exactly (balance 0 as of Oct 28, return Nov 2,
successor 0/settled). What must change: under lineage the successor must hold every allocation the replaced key held,
so each reader sees the same history; what must be preserved: S-63 (live allocations re-keyed, never suspended),
S-64 case e (a cycle with only reversed allocations and no other email state is not displaced), DD-09 without lineage
(state stays on the displaced key).

**F2 and its class.** The engine reads several supplied collections by position (`.find`, `[length-1]`, last-wins
maps) without first fixing their order: reported failures, allocations, overlays, claims of equal rank, amounts within
a claim, verified signers, the email's other events (p1-g6 M20 C O1-O22; p1f-g3 M1). Cycles 16 and 17 fixed one member
(the user's entries) with `entriesInOrder`; this is the remaining class. Separately, at several resolution steps
several valid candidates are reduced to the first by a stable key without asking (step 0, step 1 several live, step
3, step 3b, credit K1, scheduled S0-S3) (p1-g3 12.1 table; p1f-g3 M3). Two remedies follow, one per sub-class: a fixed
canonical order of every supplied collection at the engine's entry (R2), and "several possible payments ask" where
03:29 applies (R3).

**F3.** Step 0 (undone or removed payments) precedes the number step and matches by amount and date as well as by
number (p1-g3 10.1). A23 (1)'s live-over-ended rule is implemented at steps 1, corrections and scheduled notices, not
for undone payments (p1-g3 12.2). Fix: the number naming a live attempt decides first; an undone payment tied by amount
and date is a possible match beside the live candidates, and several ask (R3).

**F4.** The reconcile and review cards take `occurrences: [occ ?? res.occurrence]` and the proposal's `candidates` is
`[]` unless `res.cycles` is set (p1-g4 M13.2-3). The resolution's own `owner` lists every cycle (R-C). The same
one-cycle shape holds for `another_payment_email`, `refund_matches` and `receipt_differs` cards naming payments on
other cycles (p1-g4 (e); W6). Fix: a card's occurrences are the union of its unit's occurrence and the cycle of every
payment it names; link-several proposals carry the owner's options as candidates.

**F5.** `eventKey` is `${eventIndex}:${kind}` (decide.ts:83); replay selects the first unit of the kind (replay.ts:43)
(p1-g5 M16-M19). The frozen contract places the refusal at the seam (C6), which S6 builds; the engine accepts the
input silently. Fix at the engine boundary: `decide` and `replay` refuse an interpretation that repeats a claim kind,
naming C6's `malformed_evidence`, so the contract holds whoever calls the engine. (A refusal: triage.)

**F6.** `occurrenceOfAttempt` takes the first live allocation in array order, else the last array element; `cycleFacts`
ranks by end instant then id; `needsPlacing`, `displace`, the reversal filters and `places` each test the flags their
own way (p1-g2 M07; p1f-g6 M4). Fix: one allocation-state vocabulary and one "last held" function used by all.
Secondary (clock): end instants come from the injected device time (p1-g2 M09); a backward clock can misorder ends.
Not addressed by the engine (triage).

## 4. Outcome inventory

| Outcome (identity) | Operations that change it | Shared resource |
|---|---|---|
| A cycle's remaining/settled/basis (occurrence) | allocate, reverse, suspend, reallocate, move_cycle_state, apply_statement, set_balance_assertion, set_closure/clear_closure, put_overlay, set_settled_amount (p1-g1 M02) | none (pure engine) |
| A decision's rule, outcome, owner, occurrence, candidates (claim unit) | resolveReceived steps 0-5, resolveCorrection, resolveCredit, resolveScheduled, unitsOf/compareUnits, occurrenceOfAttempt (p1-g3; p1f-g3 M3; p1-g2 M08) | none |
| A card's kind, occurrences, options, attempts, payments (decision) | buildProposal, askCard, card(), several(), displace pickers (p1-g4 M13.3) | none |
| A decision's key and replay (claim unit) | unitsOf, decideUnit, contextOf, replay (p1-g5) | none |
| Where an ended payment's row sits (attempt) | cycleFacts lastHeld, occurrenceOfAttempt (p1-g2) | none |

The engine is pure; no shared runtime resource or holder exists (QUESTIONS-p1 §5; p1-g6 M21). Competing pairs are
between decisions of one `decide` call (order of units) and between a displacement and later decisions; both are
sequenced, not concurrent.

## 5. Premises (each fact a decision stands on) and their mapping

| Premise | Question | Decisions that depend on it |
|---|---|---|
| P01 | Which allocations does `displace`'s lineage branch re-key, and which stay on the replaced key? | C1 |
| P02 | From which allocation does `cycleFacts` place the row of a failed, cancelled or withdrawn payment, and which readers add its amount back? | C1, C2 |
| P03 | Which functions decide an attempt's occurrence or an allocation's live/held/suspended status, and what rule does each use? | C2 |
| P04 | Which supplied collections does the engine read by position (first, last, last-wins), and which does it sort first? | C3 |
| P05 | Can the engine's own writes leave two overlays of one payment whose amounts or dates differ? | C3 (overlay order) |
| P06 | In `resolveReceived`, in what order do the undone-payment test and the confirmation-number test run, and what does each return when both match? | C4 |
| P07 | How do steps 3 and 3b choose among several fitting failures, and what decides the relation? | C5 |
| P08 | How does `resolveCredit` choose among several matching accepted attempts? | C6 |
| P09 | Which occurrences and candidates do cards and proposals carry when the resolution names payments on several cycles? | C7 |
| P10 | What key does `decide` give two claims of one kind in one interpretation, which claim does `replay` rebuild, and does C6 refuse that input? | C8 |
| P11 | Do any existing tests decide claims of equal kind rank in a fixed supply order that a canonical order would change? | C3 |

## 6. Sufficiency

Every finding is actionable and in scope (the slice's own engine, the owner's fold instruction). Nothing material is
unexplained. Verdict: `candidate`.

## 7. The candidate

Placement and necessity (one line each; the change set is `CHANGE.md`):
- **C1 (displace, lineage branch).** Necessity: R1 stays wrong if ended allocations stay behind (H1). Narrowest
  placement leaving other surfaces alone: re-key every allocation of the replaced key in the existing move, rather than
  teaching `cycleFacts` to follow `replaces` (which would touch every reader). Failing input and nearest valid
  counterpart walked: H1 (reversed allocation + balance) → successor holds the reversed allocation, row and add-back
  there; S-63 (live allocations) unchanged; S-64 case e (only reversed, no state) still not displaced (the gate is
  unchanged).
- **C2 (one allocation vocabulary).** Necessity: R6 and R2 stay wrong while `occurrenceOfAttempt` reads array position
  (reproduction 1b flips a tie). Placement: a shared function beside `occurrenceOfAttempt`, used by the five readers.
- **C3 (canonical order at entry).** Necessity: R2 stays wrong for each unsorted collection (O1-O12). Placement: the
  engine's three entry points (`decide`, `replay`, `displace`), once, so every reader inherits the order; the
  alternative (sorting at each of ~20 read sites) re-patches the class.
- **C4, C5, C6 (several possible payments ask).** Necessity: R3 stays wrong at step 0 (F3), steps 3/3b (F2) and credit
  K1. Placement: within each resolution step, keeping the established step order.
- **C7 (card occurrences).** Necessity: R4 stays wrong while a card omits a named payment's cycle (V1).
- **C9 (newer statement, D-011).** Necessity: R7 stays wrong while `apply_statement` leaves an older assertion that the
  combined view's balance branch prefers (p1f-g1 Mission 2). Placement: the statement's own change clears it, at the
  one writer of `expected` from a statement; teaching `combineFacts` to compare dates instead would leave a stale
  assertion stored for every later reader (`unclose`, the staleness gate). Walk: assertion of 09-20, statement of
  10-01 → assertion removed, basis `expected`; same-date statement → kept; older statement → no `expected`, kept.
- **C8 (repeated key refused).** Necessity: R5 stays wrong while two units share a key (probe J). Placement: the engine
  entry; C6's seam refusal stays S6's. A refusal: listed for triage.

No entry protects already-issued or historical state: no store or deployment exists (`SOURCE.md` deployment facts;
p1-g6 M21; nothing outside `src/engine` calls the engine).

## 8. Found along the way (for triage, not yet owed)

Drafted as backlog tickets in `CHIPS.md` (same ids) and listed for the scope triage as `SCOPE: X1-X7 ← ask`.


- X1. A newer statement with an amount writes `expected` but leaves an older balance assertion in force, so `remaining`
  follows the older assertion (p1f-g1 M2: $0 assertion as of 09-20, statement of 10-01 saying $150 due → settled); 03
  "Balance as of the statement" says a newer statement replaces the assertion.
- X2. The lineage move overwrites a successor's own fields with no recency test, resets its `closedRedacted` to false,
  and carries holds without ending them (p1f-g1 1a probes).
- X3. A scheduled notice: several matching attempts reduce to the first; a first match with no allocation shadows an
  allocated later one, so the notice creates a duplicate scheduled payment (p1f-g3 M3 S2, G3).
- X4. The several-bills path drops a bill's own several-payment identities and the past-due shift (p1-g4 W2, W10b).
- X5. End instants (`reversedAt`, `mergedAt`) come from the device clock; a backward clock can misorder "last held"
  (p1-g2 M09).
- X6. Provisional record ids (`@N:M`) appear in proposals' `owner` and stored `inputs`; S6's rename must cover them
  (p1f-g6 M5).
- X7. A claim may carry two amounts of one meaning, though C2 says a payment claim carries exactly one; consumers take
  the first (p1f-g6 M2).

## 9. Contradictions recorded

- NOTES A21 (2) "35 days before to 5 after" vs A23 (3) watch-period rule: the code follows A23 (p1f-g3 M2).
- DD-22's `{kind:'claim', claimId}` subject vs C2/DD-47's `{eventKey, observationId}`; the code follows C2 (p1f-g5 M1).
- HANDOFF:346 omits `cycleRevisions` for the picker while DD-23 says cards stamp each occurrence they show (p1f-g4).

## 10. Scope triage 1 applied (`SCOPE.md`, Triage 1)

- **fix-now:** C3, C4, C5, C6, C7, C8. Register unchanged; design unchanged except as below.
- **other-layer:** F6's device-clock part and X5 (one concern): S6 injects record instants that never run backwards in
  a store. R-F6 stays owed, its clock half addressed by that layer; C2 names the premise under "Relies on"; the
  obligation and its acceptance test go to `context/CONTRACTS.md` at S3's close. C2 takes impact research with the
  rest of the change set (none has run yet).
- **ticket:** X1, X2, X3, X4, X6, X7, filed in `CHIPS.md` as drafted and listed under the design's Non-goals. X1 then
  came back in by ruling D-011 (the coordinator, 2026-12-06, after this triage): it is now required behavior R7 with
  entry C9, and goes to triage again with the ruling (`SCOPE: X1, C9 ← ruling D-011`).
- **Direction, what was taken:** (1) the sort must not become the chooser: C3 now makes `amountOf` read its meanings
  as a preference order and states the rule for equal-rank claims, overlays and amounts; (2) the order a unit reads is
  the order replay rebuilds: C3 now keeps state canonical after every change list, so a stored context is already
  canonical; (3) id tie-breaks are premises: P16. C8 is shaped as an exported check the seam can call without
  catching an error. C7 says what it lists for a key the host read no longer has. C6 passes over a match with no
  occurrence, as today. **Not taken:** the class (B) member "an email payment and a user's entry that both fit a
  receipt or credit": chipped as X8 (`CHIPS.md`), because their usual relation is one payment recorded twice, which
  DD-27's link governs (S6), and asking there would ask about the common case; the decision belongs with the link
  design.

## 11. Premise check 1 (`research/VERIFICATION-1.md`), compared with the decisions

- P01, P02, P03 support C1 and C2 as written (lineage re-keys live allocations only; the row follows the last-reversed
  allocation; two rules disagree, probe `zzProbe2`).
- P04 supports C3 and lists the positional reads C3 must reach; every one is in C3's collection list or reader list.
- P05 partial: `applyChanges` keeps a payment's overlays agreeing; the persisted `put_overlay` write is S6's. C3 relies
  on agreement and names it; S6 obligation: its write of `put_overlay` removes the superseded overlay and copies the
  amount and date as `applyChanges` does.
- P06 supports C4 (step 0 ahead of step 1, naming the undone payment even when the number names a live one).
- P07 supports C5 (both tests pick one silently; supply order changed the outcome in a probe).
- P08 supports C6 and adds a member: an earlier amount match beats a later payment named by number. C6 collects both,
  so the card names both.
- P09 supports C7; P10 supports C8 (identical subjects; replay rebuilds the first; C6's refusal unbuilt).
- P11: no test pins a supply order a canonical order would change (417 tests pass under three permutations).
- Unasked questions: (1), (2), (3) are C2 and C1's subject; (4) is T-X2; (5) is P05's S6 obligation; (6) is C8's;
  (7) the reported failure's end date is its effective date, kept by C5 (an entry's end date is step 4's, unchanged);
  (8) C6 passes over a match with no occurrence as today; the correction and scheduled paths are T-X3's; (9) is P15;
  (10) with C8 one event's interpretation holds one claim per kind, so `unitsOf` rebuilds one unit per key.

## 12. Scope triage 2 applied (`SCOPE.md`, Triage 2) and ruling D-012

- **X1, C9: fix-now.** C9 as first drafted deleted the assertion, which subtracts payments the newer statement already
  reflects (05 MN-62); the triage's cases D (a correct $40 reading turned settled) and E ($150 due read as $50) show it.
  R7 is restated by D-012 (coordinator): the newer statement's amount stands as the cycle's balance as of its date, in
  place of an earlier assertion, and when it lifts a "nothing due" closure (case B, settled today with $35 stated due).
  C9 is rewritten so (`CHANGE.md`, round 2). Walk (by rule from 03:161 and MN-62, not from the code): A → $135; D →
  $40, then $100 after the $60 is returned Nov 10; E → $150; B → $35; the same statement again → unchanged; a statement
  of the same date as the stored assertion → the assertion stands; an older statement → nothing.
- **Direction, taken:** the as-of reading; consumers to check (`EmailCycleView.balanceAsOf`'s wording, `matchAmount`,
  `unclose`'s older test, the same-date tie as a proposed tie-break) go to impact questions c2. **Not taken:** case C
  is chipped (X9), as the triage advised.
- C9 needs its impact questions asked again (round c2); C1-C8 keep round c1's.
