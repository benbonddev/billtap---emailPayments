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
| P12 | Where does `applyChanges` put a new record, and what do later decisions of the call and their stored contexts see? | C3 |
| P13 | Which code writes, reads, replaces or removes a cycle's `balanceAssertion`, and what does `apply_statement` do to it? | C9, C10 |
| P14 | Which readers choose among several amounts of one claim, overlays of one payment, verified signers, or claims of equal rank, and by what rule? | C3 |
| P15 | Can a supplied state hold two records with one id or two cycles or occurrences with one key, and what does each reader do? | C3 |
| P16 | Where are provisional ids (`@N:M`) and stored ids compared or sorted together, and how do they order as text? | C2, C3 |
| P17 | Are the record instants the engine compares (`reversedAt`, `mergedAt`) canonical, so their text order is their time order? | C2 |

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
  entry; C6's seam refusal stays S6's. A refusal: listed for triage. Extended at settle 1 to two events sharing an
  event index (one is dropped with no signal today).
- **C10 (a $0.00 statement and a return read before it).** Found at settle 1 (pair Q-A below). Necessity: R1 and R2
  stay wrong while a return read before the $0.00 statement it postdates leaves the cycle settled, where the opposite
  reading order owes the payment. Placement: the statement outcome, where the closure is written; teaching
  `combineFacts` to read every statement closure as a $0.00 balance would change every reader of `closed`. Walk (by
  rule from 03:161, not from the code): payment of $100 on Oct 26, $0.00 statement of Oct 28, return dated Nov 2;
  either reading order → the cycle owes $100.

No migration of already-issued state is part of the candidate. Deployment facts remain unknown: `SOURCE.md` quotes
AUTHORITY.md saying none were supplied. A missing in-repository application writer does not establish that no
external user or stored decision exists. Historical source claims below are bounded to the inspected source; the
source-change reconciliation and scope triage must establish any exclusion needed before the new freeze.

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

## 13. Settle 1 (impact rounds c1, c1f and c2; premise check 2)

Reports: `research/IMPACT-c1-g{A..G}.md`, `IMPACT-c1f-g{A,B,C,D,E,G}.md`, `IMPACT-c2-g{1..4}.md`, their `FOLLOWUP-*`
files, `research/VERIFICATION-2.md`. Every item those reports raise is disposed below, by the entry it bears on.
Dispositions: **holds** (the contract stays valid, with evidence), **companion** (a coordinated change elsewhere, with
its owner), **boundary** (an existing boundary prevents it), **mechanism** (the entry changes), **outside** (outside
the repair; chipped when real), **open** (with its next check).

### 13.1 Impact dispositions

**C1 (lineage move re-keys every allocation).**
- `reallocate` writes only `occurrence`; the target `CycleState` comes from `move_cycle_state` in the same list
  (c1-gA A-M01, A-M08): **holds**. Store side: a re-key raises both occurrences and needs the target's `CycleState` in
  the same commit (`kernel.ts:492-500`; CONTRACTS.md:153-155): **companion**, S6's existing write obligation, unchanged
  in kind (live allocations already do this).
- Which keys are displaced is unchanged (`holdsEmailState`; S-64 case e): **holds** (P01).
- A suspended allocation never sits on a lineage-moved key: a no-lineage displacement sets `displacedAt`, which skips
  the key forever (`displace.ts:58`): **boundary**. Merged allocations move with their user payment's cycle: **holds**.
- Chains compose hop by hop (A-M06 1): **holds**. Two successors claim one key (A-M06 2; c1-gB site 32); a key moved
  back and away again is stranded (A-M06 3); a returned key counts again (D-M05 8); the picker never lists a returned
  key (c1f-gD M4): **outside**, chipped X11. The target's own fields overwritten and `closedRedacted` lowered (A-M06 5):
  **outside**, T-X2 (filed).

**C2 (one allocation-state rule).**
- The places test (`owner.ts:395`) treats an attempt as unplaced only when every allocation is reversed; under C2's
  vocabulary that is "no allocation whose state is not `reversed`", the same set (c1-gA A-M04 site 6;
  reviewCycle12.test.ts:30-41): **holds**; the implementer routes it through the shared state function so the five
  readers and this one use one rule (C2's reader list, DESIGN).
- The reversal loops (`decide.ts:325, 841`) reverse suspended and merged allocations of a payment that fails or is
  rescheduled (A-M02 E7a, E7b). DD-09 (1)'s "never reversed" is about displacement, whose rejected alternative was
  "reversing allocations (would read as a failed payment)" (DECISIONS DD-09): a payment that does fail is reversed:
  **holds**.
- An ended payment whose last-held allocation is suspended has no row anywhere today and under C2; the built path
  reverses that allocation first (above), so the row lands on its (displaced, unread) key: **holds**, no listed cycle
  changes.
- `needsPlacing` drops reversed-and-suspended allocations (p1f-g6 M4 repro E): **mechanism**, as C2 states.
- Instants compare as text (A-M03): non-canonical forms misorder. **Premise P17** named in C2's "Relies on"
  (CONTRACTS.md:53-57; answered by c1-gA A-M03: the store canonicalizes, the engine does not check). The engine
  stores `now.device` raw in decision contexts: **companion**, S6 passes canonical instants (added to S3's close
  obligations with the non-decreasing instants of triage 1).
- A decision can name a key absent from the host read through a suspended payment's last-held allocation (A-M05 1;
  c1f-gD M2 probe B): **holds** under C7 (a card lists it; S6 stamps its `cycleRevision`, no fingerprint).
- `source === 'scheduled'` attempts give no email row (A-M04 cross 3): **outside**, not a defect (the engine creates
  that source only with lifecycle `scheduled`).

**C3 (canonical order).**
- The 38 order-dependent sites (c1-gB B-M02) against C3's collections: every one is reached, except **an event's
  interpretations**, whose order reaches `several()`'s card claim when two interpretations share (binding, revision)
  (site 27; c1-gD probes C, C2): **mechanism**, added to C3.
- Two amounts of one meaning become ordered by their serialization (B-M05 matrix): a deterministic pick; which one is
  right is T-X7 (filed): **outside**.
- Under a minimum-due target, statement balance is preferred to amount due (B-M05; c2-g1 M04; NOTES:320-322 "otherwise
  the statement balance, else the amount due"): **mechanism**, as C3 states.
- `withSigner` records the first-listed amount's locator for a statement (c2-g1 5.3): **outside**, chipped X12.
- Provisional ids sort as text (`@10:0 < @2:0`) and stored hash ids sort around them (B-M03; P16): within one call the
  order is a function of the input, and replay reads the stored canonical state: **holds**. Rename of stored-context
  ids: T-X6 (filed).
- Duplicate keys (P15 partial): C3 totals the order with the canonical serialization, so every reader is
  deterministic whatever the assembler supplies; the store keys records uniquely per kind (`records.ts:254-274`), so
  an assembler reading store lists supplies none: **holds**; occurrence-key uniqueness across bills (VERIFICATION-2
  unasked 7) is a host contract question, not load-bearing here: **open**, next check a read of BillTap at
  `e7a512b` (not reachable from this host).
- Store list order is key text order, creation order is not recoverable (c1f-gG M2): C2 and C3 never read creation
  order; overlay "latest" by id is not write order, so C3 relies on overlays agreeing (P05): **companion**, S6's
  `put_overlay` write (obligation already recorded).
- Stored contexts written before C3 need not be canonical. Earlier reports found no in-repository application
  writer (c1-gG G-M02; c2-g4 M12 framing 4); they did not establish an empty external population. Any compatibility
  exclusion is open to the current source-change reconciliation and triage. `contentDigest` over `changes` remains
  specified and unbuilt; deterministic proposals do not establish a historical migration policy.
- `decodeDecisionInputs` checks shape shallowly (c1-gG G-M01): **outside**, contexts are written by `decide`.

**C4 (number before undone payment).**
- A withdrawn attempt tied by amount and date joins the same-payment set by step 0's own test (equal amount, no
  conflicting number, within 5 calendar days), not `samePaymentAsAttempt`, whose accepted branch needs lifecycle
  `accepted` (c1-gC C-M03): **holds**, stated in DESIGN. `billAttempts` excludes withdrawn ones (`owner.ts:389`): the
  set is built with them added.
- A number naming a withdrawn and an ended attempt but no live one keeps today's outcome (step 0 names the withdrawn):
  **holds** (C4's After).
- Scheduled notices, failures and credits about an undone payment (c1-gC C-M07 1; P3, P4, P5): **outside**, chipped
  X10 (asked of the approach triage).

**C5 (receipt and every fitting failure).**
- Ended numbered attempts that share a number, cancelled before failed (c1-gC P6a): **mechanism**, C5 now collects
  them at the number step.
- Duplicates of one failure across the email and `reportedFailures` (c1-gC C-M04 P8c): identical end dates, so "on
  or before every" is unchanged: **holds**.
- The number tie of a reported failure has no date bound (c1f-gC probe 2): the supplier gives failures within 35 days
  (types.ts:61-66; S3 close draft obligation): **boundary** (S6 obligation, already recorded).
- A receipt and a failure in one email disagree on whether they tie (c1-gC C-M07 2): both ask; no change of money:
  **outside**, not chipped.
- Receipt read before a failure it postdates attaches as the same payment, read after it asks: the payment ends
  failed either way and the receipt is kept or asked about (safe side, principle 7): **outside**, not chipped.

**C6 (credit names every matching payment).**
- A first match with no allocation shadowing a later allocated one (P10): **mechanism**, C6. A number naming several
  attempts (P24): **mechanism**, C6. An email payment and an entry that both fit: T-X8 (filed). A number match with
  another amount weeks later (P10d): asks: **outside**, not chipped.

**C7 (card occurrences).**
- `several()` lists an option twice when two interpretations reach one bill's cycle (c1-gD D-M02 probe D;
  c1f-gD M5 probes C, C2): **mechanism**, added to C7.
- Duplicate host payment ids across occurrences give `payments ['p-1','p-1']` (c1-gD probe P; c1f-gD probe F):
  **mechanism**, C7's de-duplication; the double count in the combined view is the host's uniqueness question:
  **open** with P15's next check.
- The stored `Card` has no field for `attempts`, `payments` or `options` (c1-gD D-M01; c1f-gG M3; c1f-gC M3): the
  engine's card says what `act` needs; where it lives after commit is **companion**, S6 (added to S3's close
  obligations: persist or recover a card's attempts, payments and options).
- An overlay raises only its bill (effects.ts:119-121) while H:288 says its user payment's occurrence: **companion**,
  S6 (CONTRACTS.md:157, existing). One `attemptRevision` cannot stamp a card naming two attempts: their allocations'
  occurrences are now in `occurrences`, so their changes move a stamped `cycleRevision`: **holds** under C7.
- The two pickers test "open" differently (D-M02): **outside**, not chipped (the placing picker is DD-09's, by host
  state). `resolveOwner` disagrees with `decide` for one bill with several cycles: **outside**, chipped X13.
- `receipt_differs` names no attempt (c1-gC P22): the attempt is on the card's own cycle, so staleness is covered;
  the answer's target is S6's `act`: **companion** with the card-content obligation above.

**C8 (repeated key refused).**
- Two events sharing an event index: the second is dropped with no signal (c1-gE E-M01.3 (b); c1f-gE M4): **mechanism**,
  added to C8.
- Malformed dates are written into state and rejected only at the store (c1-gE E-M01.2; c1f-gE M2): the seam writes
  the claims and decisions in one commit (C6), and the `Claim` schema rejects a non-civil date (`records.ts:108`,
  `kernel.ts:347`), so nothing is committed: **boundary**.
- The seam's input shape (C6) differs from `EngineEvent` (c1-gE E-M01.1; c1f-gE M3): the conversion is S6's; C8
  checks the engine's shape: **holds**.
- Claims after the first of a single-owner event with several open cycles are never decided (c1-gE surprise): **outside**,
  chipped X13.

**C9 (newer statement as of its date).**
- Q1 (c2-g3: $0.00 statement, return, then a $70.00 statement) and P5 (assertion, then a newer $70.00 statement):
  C9 (a) gives the newer statement's figure as of its date: **mechanism** confirmed against 03:161 and D-012.
- Q3 (c2-g3: re-reading a $0.00 statement re-closes a cycle a return reopened): **mechanism**, C9 (c).
- A statement of the same date as a `nothing_due` closure lifts it, and one of the same date as an assertion writes
  `expected` beside it (c2-g1 table rows "sd == D", "A == D"; c2-g4 C4b): **mechanism**, C9 (c) now keeps the stored
  figure, as D-012 words it ("A figure of the same date as the stored one leaves the stored one in force").
- `correctionFacts.dateKnown` reads `balanceAsOf`, which C9 moves to the newer statement's date (c2-g2 R5): the rule
  ("a return dated only by when it was sent can't be placed once sent after the balance's date") now reads the date
  the balance rests on: **holds**, improved.
- `matchAmount` (c2-g2 R4), `variableSettlement` (R10), `pastDueFacts` (R9), `unclose` (R8), `move_cycle_state`
  (R16), `holdsEmailState` (R17), the store's raise (R18): each reads the assertion's presence or date by its own
  rule, which C9 feeds a newer figure: **holds**.
- `EmailCycleView.balanceAsOf` is a declaration (`app/types.ts:95`) with no wording tying it to a past due: **holds**.
- "owed" reads `expected` while "remaining" reads the assertion (c2-g2 M05; c2-g3 Q1): **outside**, chipped X14.
- Past-due same-date tie, window date moving earlier, a $0.00 statement over `skipped` (c2-g1 6.3, 6.4; c2-g2 pair 6):
  **outside**, chipped X15. Earlier cycles settled while the own cycle's statement is stale (c2-g1 2.4): each earlier
  cycle is tested against its own balance (`decide.ts:918`): **holds**.
- An `applied` statement decision that changed nothing still raises its cycle's revision in the store (c2-g4 M11):
  **outside**, S6's write; not chipped. Re-processing and the decision id (c2-g1 3.3; c2-g4): S6: **outside**.
- Replay across code versions differs and nothing records the rules version (c2-g4 M12): **outside**, chipped X17.

### 13.2 What only the impact research found (the measure of what the diagnosis missed)

The pair Q-A below (a return read before a $0.00 statement), Q3, the same-date statement over a closure, duplicate
event indexes, duplicate host payment ids, two interpretations of one bill, ended attempts sharing a number, the
stored card's missing fields, and X10-X17. The diagnosis had the statement and order classes; it had not walked the
statement outcome against every reading order.

### 13.3 Premises compared (premise check 2, and P17)

- P12 answered: new records are appended; supports C3 (state returned canonical).
- P13 answered: `apply_statement` never touches the assertion; only `set_balance_assertion` replaces it; supports C9
  and C10 (both emit it).
- P14 answered: amounts, overlays, signers and equal-rank claims are chosen by array position; every reader is in
  C3's list.
- P15 partial: what each reader does with duplicates is answered; whether an assembler can supply them is open. The
  design no longer depends on it (C3 orders duplicates too); not load-bearing.
- P16 partial: order answered; whether `decide` reaches a `lastHeld` tie is open. C2 states the tie (the greater id)
  and needs no answer.
- P17 answered by c1-gA A-M03 (canonical at every boundary is CONTRACTS.md's rule; the store canonicalizes; the engine
  does not check): S6 obligation, as above.
- Unasked by set 2: (1) is C8; (2) is C3; (3) is P16's tie, stated by C2; (4) is C9; (5) several past-due amounts:
  T-X7; (6) `update_binding` sets `statementSeen` on every revision of a binding: not load-bearing; (7) occurrence keys
  across bills: open with P15.

### 13.4 Competing pairs (the candidate in place)

The engine is pure: nothing is committed inside it, so it has no interruption point of its own. S6 commits one
email's decisions, claims and observation in one `guardedCommit` (C6; DD-08 one writer at a time); a crash before that
commit leaves nothing written, and the email is read again into the same stored state, which C3 makes decide the
same way. The pairs are therefore reading orders, across emails (arrival) and within one email (kind rank, then event
index, canonical under C3).

| Pair (one cycle) | A then B | B then A | What makes them agree |
|---|---|---|---|
| Q-A: $0.00 statement S0 (date D) and a return R of a payment paid on or before D, dated after D | S0 closes; R reopens (`unclose`: $0.00 as of D, payment added back): owes the payment | today: R is decided on an open cycle, then S0 closes it: settled (a false "paid"). With C10: S0 finds the cycle owing as of D and records $0.00 as of D: owes the payment | C10; the combined view's add-back by dates (03:161) |
| Q-B: S0, R, S0 read again | — | — | C9 (c): the same-date statement leaves the $0.00-as-of-D figure in force |
| Q-C: statement S (date D, amount X) and a return R of a payment paid on or before D, dated after D | S writes X (as of D when C9 applies); R adds the payment back | R first; S then writes X; the payment ended after D adds back | the balance rule reads dates, not reading order |
| Q-D: statement S and an older or newer past due P | the newer figure stands (C9 (a) or the past due's own test) | the older one is stale either way (`olderThanBalance`) | date order; same-date past due: X15 |
| Q-E: two statements of one date | the first stands (D-012's tie-break, C9 (c)) | the first stands | a proposed rule, listed for the owner (D-012); reading order picks between two different figures of one date |
| Q-F: lineage move M and a return R on the replaced key | M carries every allocation and the assertion; R adds back on the successor | R first on the old key; M carries the reversed allocation and the assertion: the same add-back on the successor | C1 |
| Q-G: receipt and an undone payment (Undo is S6's `act`) | receipt recorded, then withdrawn | withdrawn first; a receipt about it asks and records nothing | C4 |
| Q-H: receipt and several failures | — | — | C5: every fitting failure considered; reading order of the failures no longer matters |
| Q-I: credit and a second matching payment | credit asks naming the payment(s) present | — | C6; the card's stamps cover each named payment's cycle (C7) |
| Q-J: units of one email | kind rank, then event index, then C3's order | — | C3; C8 refuses the inputs that would tie |

Q-A observed (the designer's probe, a disposable copy of `f91b06b`; fixture bill-A due 2026-11-15, $100.00 paid Oct
26, $0.00 statement dated Oct 28, return dated Nov 2): statement then return gives `R6.failed.reopen` with
`clear_closure` and a $0.00 assertion as of Oct 28, basis `balance`, remaining 10000, not settled; return then
statement gives `R7.statement` with `set_closure` `nothing_due` as of Oct 28, basis `closed`, settled.
The earlier-cycle closure, observed the same way (bill-A due Oct 15 and Nov 15, $100.00 paid Oct 10 on October, a
template statement for November dated Oct 20 with an eligible $0.00 past due, return dated Oct 25): return then
statement closes October `settled_per_statement` as of Oct 20, basis `closed`, settled; C10 covers it. Statement then
return gives `R6.open.alert` with October still settled, for another reason: the November statement opens November's
window on Oct 20, so the payment's watch period ends Oct 24 and the return is not tied (`watchEndsFor`,
`relate.ts:106-116`). Read in the other order the engine has not yet seen that statement and ties the return. Which
claims an earlier-unseen statement should send back for a new decision is 04's re-evaluation ("New evidence or state
produces a new decision linked to the one it supersedes"), S6's `reevaluate`: **boundary**, not this repair.

Proof triggers (`references/proof-triggers.md`): section 1 fires (C2, C4, C5, C6 select a payment or an allocation;
C7 the cycles a card covers): must-change and must-not-change pairs at the decision and the combined view. Section 2
fires (C8 refuses an input): valid inputs that survive (same kind in two events; two interpretations of one event)
and invalid ones refused at `decide` and `replay`. Section 3 fires (the pairs above): complete reading sequences in
both orders, observed in the combined view after the last decision. Section 4 does not fire: no fallible read,
durable evidence or retry changes.

### 13.5 New policy

C8 now also refuses two events that share an event index: an index is a position (HANDOFF:195), and the alternative
today is a silently dropped event; it goes to the approach triage as a refusal. C10 refuses nothing and destroys no
data; it writes the $0.00 balance the closure already stands for (A30 (1)). C9 (c) follows D-012's words. No new
product question.

### 13.6 Route

C3, C5, C6, C7, C8, C9 and C10 are new or revised in `CHANGE.md` round 3; impact questions round c3 are asked of them
(C1, C2 and C4 keep their research; C2's change is unchanged, its premise P17 answered). Verdict: `needs-impact`.

## 14. Settle 2 (impact round c3)

Reports: `research/IMPACT-c3-g1.md` to `IMPACT-c3-g6.md` and `FOLLOWUP-c3-g3.md`, `FOLLOWUP-c3-g4.md` (the follow-up
lists of g1, g2, g5 and g6 are inside their reports). Dispositions as in section 13.

### 14.1 Impact dispositions

**C2 (premise P17).** Instants the engine receives are stored as given and compared as text at two sites, the
last-held rank (`combine.ts:296-297`) and a notice's `sentAt` against `noticeSentAt` (`owner.ts:579`); `'…:00Z'` sorts
after `'…:00.500Z'` (c3-g1 M03, reproduced). CONTRACTS.md:53-57 makes canonical instants the obligation of every
boundary; no code in `src` converts `now.device`, `observation.sentAt` or `DisplaceInput.now`: **companion**, S6 (its
close obligation now names these three inputs). Allocation ids repeat across chained `decide` calls (`@0:1` twice,
c3-g1 M04): within one call they are unique, and the store keys records by id; T-X6 (filed) holds the rename:
**holds**. `lastHeld` ranks a suspended allocation as live (c3-g1 M04 surprise): **mechanism**, C2.

**C3 (canonical order).**
- A card's amount, the recorded locator and the correction matchers take the first usable amount of any meaning
  (c3-g2 M10: a receipt `[due 9999, paid 4000]` matched as paid 4000 but its card showed 9999; c3-g2 M08 item 13).
  Under canonical order the pick would follow meaning text ('due' before 'paid'), so the sort would choose:
  **mechanism**, C3 revised (round 4): one rule for the amount a claim is about, the claim's own meanings first. This
  takes in X12.
- Equal-rank claims (c3-g2 M09 P1-P3), amounts (M08 items 12-14), signers (item 36), reported failures (item 28),
  allocations and overlays (items 37, 40, 41), host payments (item 43), `needsPlacing` and `withdrawnPayments` order
  (item 47), the displacement picker's options (item 54): each is in C3's list: **holds**.
- Two zero and nonzero past-due amounts in one claim (M08 item 15): T-X7 (filed): **outside**.
- `SEVERAL_PRECEDENCE` places a several-owner unit by `KIND_RANK` of its chosen kind (M09): a deterministic order the
  S3 notes chose ("the most cautious first", NOTES:259-263): **holds**.
- Change order feeds the specified (unbuilt) content digest; tests compare changes as multisets (M12): C3 makes the
  order a function of the input: **holds**.
- The left-over loop (`decide.ts:127-133`) and replay's fallback (`replay.ts:46-57`) are unexercised (c3-g2 F1, F2);
  c1f-gB M3 reproduced the left-over loop once; neither is changed: **holds**.

**C5, C6 (receipt, credit).** The baseline is as CHANGE states (c3-g3 M13, M16); a failed attempt named by number is
not compared by amount (M13 surprise): unchanged, the number decides: **holds**. Credit ties ignore a conflicting
number and failed or paired entries (M16, M17): **outside**, chipped X18. `watchEnds` boundaries inclusive, cap 35
days (M18): **holds**.

**C7 (cards).** Confirmed: a `link several` correction card lists one occurrence while its owner names all, and
`candidates` is `[]` (c3-g4 M19 probes P3, P4); `several()` repeats an occurrence (P5); a correction's `paymentIds`
are unsorted (probe 2): **mechanism**, C7 as written. Card stamps, staleness and answers have no code in `src`
(M20, M22): **companion**, S6 (obligations already noted). One payment id under two host occurrences flips a receipt
from Auto to Ask and a failure to Reconcile (M23 probes P1-P3): asking is the safe side, and C7 de-duplicates the
lists; whether the host can list it so is the host contract's: **open**, with P15's next check (a read of BillTap at
`e7a512b`), recorded for S3's close as a host-contract question.

**C8 (refusal).** Both shapes confirmed: a repeated kind gives two decisions with one subject, and the second replays
to another rule for received, scheduled, failed and returned (c3-g6 M31 Case A); a repeated event index drops an event
with no signal, the winner chosen by kind order (Case B): **mechanism**, C8. No stored input in the repositories holds
either (M32, 1150-call enumeration): **holds**. `decodeDecisionInputs` is not on `replay`'s path, against NOTES A5
(M30): **outside**, not chipped (contexts are written by `decide`). A non-integer event index is accepted and keys
stay distinct: **holds**.

**C9, C10 (statements).** Confirmed by reproduction (c3-g5): Q3 (H1c), Q-A (H3A, H3B), the same-date lift of a
closure (B1), a same-date statement beside an assertion (A1), a newer statement under an older assertion (A4). A hold
survives a statement that does not close the cycle (M28), as 03:73 has it ("Closing a cycle by any route ends every
hold"): C10's not-settled branch ends no hold: **holds**. `correctionFacts` already applies changes to a throwaway
state and reads the combined view (M27, non-mutation reproduced): C10's reading rests on it: **holds**. A
`settled_per_statement` closure on the statement's own cycle (B6, B7) needs a statement dated after its due date,
which owner resolution never gives (`owner.ts:182-189`): **boundary**. Two positive statements of one date with no
stored figure, and a past due decided again (H2c, H2d, H1d): **outside**, added to X15.

### 14.2 Premises

No new premise. P17's scope named three inputs (above). P15 stays open with the host question of 14.1.

### 14.3 Competing pairs

Unchanged from 13.4; c3-g5 H3 and H1c reproduce Q-A and Q-B independently.

### 14.4 Route

C3 is revised (round 4); its amount rule needs impact questions (round c4, C3 only). Verdict: `needs-impact`.

## 15. Settle 3 (impact round c4)

Reports: `research/IMPACT-c4-g1.md` to `IMPACT-c4-g5.md` and `FOLLOWUP-c4-g2.md` (the follow-up lists of g1, g3, g4
and g5 are inside their reports). Dispositions as in section 13.

### 15.1 Impact dispositions

**C3, what it relies on (c4-g1 M01 to M04; c4-g4 M12, M13).**
- **Key comparison.** `eventIndex`, binding `revision` and kind rank are numbers, and the engine's own sorts compare
  them as numbers (`owner.ts:103`, `decide.ts:96`); C3 said "Ids and keys compare as text" (c4-g1 M01 F4; `"10"`
  sorts before `"9"` as text). **Contradicted claim, corrected from the evidence**: numbers compare as numbers; ids,
  keys, dates and kinds compare as text. On every reader the two give one outcome for input the store can hold
  (readers select a binding by exact (`bindingId`, `revision`) or the first `current`, and `candidatesOf` and
  `compareUnits` sort numerically again), and the corrected comparison is the built one every impact round read as
  its baseline, so it raises no impact question. `CHANGE.md` C3 corrected in place.
- **Civil dates** order as calendar dates only in `YYYY-MM-DD`; the engine checks no format, the codec does (`schema.ts:61-65`),
  and a host read has no schema (M01, F2): **companion**, beside P17: S6 and the host adapter hand the engine
  canonical civil dates (added to S3's close obligations).
- **Stored id counters** order as text (`…:10` before `…:9`; M01, c4-g5 B.2): C3 needs a total order, not creation
  order; where creation order matters (the last-held allocation) C2 ranks by instant first: **holds**.
- **Repeated keys in supplied state** (bindings, host bills, occurrences, host payments, cycles, attempts,
  allocations; M01.3): no built path produces one, and the store keys each record by its id; C3's serialization tie
  makes the pick deterministic: **holds**. A repeated occurrence key or bill id in one host read joins P15's open
  host-contract question (14.1, C7).
- **`stableStringify`** (M02): total over plain JSON data; the values it writes alike (`-0` and `0`, an `undefined`
  member and an absent one, a null-prototype object and a plain one) are read alike by every engine reader. It throws on
  non-plain values (non-finite numbers, `undefined` array elements, class instances), which no codec-decoded record
  holds and the host port's types exclude: **holds**; such input throws at the entry point, as a malformed closure list
  already does (`bankingCalendar.ts:90,107`): a case introduced.
- **Overlays of one payment** (M04; c4-g3 M10 O1, O2): from a state with at most one non-failed and one failed overlay
  per payment, agreeing on amount and date, `put_overlay` keeps them so; nothing in the engine writes an overlay's amount
  or date except that carry. A supplied state that disagrees picks by position today and by id under C3. P05 answered
  (no). **Companion**, S6: the persisted overlays of one payment stay at most one non-failed and one failed and agree on
  amount and date, a user's edit of either included (added to the close obligations beside "a `put_overlay` write that
  mirrors `applyChanges`").
- **Provisional ids** (M12, M13; c4-g5 cross 1): `replay` assigns none and reads the ids stored in the context;
  `owner.attemptId` and `context.state` hold `@N:M`. T-X6 (filed) carries the rename, with the acceptance "a tie the
  engine breaks by id resolves in replay as it did when decided": **holds** under T-X6. No test has ten or more
  proposals in one call (M12 sizes): a case introduced.
- **Stored contexts** (M13): no in-repository application `Decision` writer was found. This is not proof that
  no externally held context predates C3: the generic store accepts caller-formed records and deployment facts were
  not supplied. Historical contexts and unchanged `version: 1` are included in the current source-change research;
  X17 records the application rules-version obligation. No external-empty-population premise supports this fold.
- **`applyChanges`** keeps the extra properties of its argument, and tests rely on it (M11): **holds**; the design keeps
  that when it returns the state canonical.
- **Retention**: a stored context holds references to the caller's objects (M11 B1): S6 encodes the proposal at
  commit: **outside**, not chipped.

**C2, its named premise (c4-g1 M03).** `reversedAt` and `suspendedAt` come from injected time; nothing in the engine
stops a later write carrying an earlier instant; `mergedAt` has no writer at this revision. P17 stands as S6's
premise (non-decreasing canonical instants, already on the close obligations): **holds** as recorded. Equal instants
arise within one call (one `now.device`) and tie to the greater id (C2); within a call every correction is decided
before any receipt or schedule (kind rank), so a reversal followed by a second reversal of its replacement in one call
needs a left-over unit (`decide.ts:127-133`): **holds**, deterministic by C2's tie.

**C3, what depends on it (c4-g2 M05 to M08; c4-g3 M09, M10).**
- **Equal-rank failure and return** (M06 rows 1-8; M09 E1): supply order sets which date becomes `endedOn` and, when the
  two dates relate differently to the payment, the outcomes. C3 decides the earlier-dated first; both claims describe one
  undoing, and the earlier date is when it happened, which the add-back reads (`combine.ts:153-156`): **mechanism**, as
  C3 states.
- **Units with no claim** (`:owner`, `decide.ts:85-88`; M06 step 2) have no claim date for C3's within-rank key: a
  case C3 did not state. The unit takes the key of the first claim of its kind in its event, in canonical order (the
  kind is chosen from those claims, so one exists): C3's own key applied to a unit without a claim, recorded in
  `CHANGE.md` C3 and `APPROACH.md`.
- Several open cycles decide only the first claim (M05 A2, M06): X13 (chipped): **outside**.
- A repeated event index or claim kind (M05 A3, A7; M06; M12): C8: **holds**.
- The `now` filter (`decide.ts:118`) decides an event's undecided units together when its owner changed (M06):
  unchanged and deterministic under C3: **holds**.
- **Amount readers** (M07 D1 to D7): the card shows the paid amount (D1); the statement records the locator of the
  amount it wrote (D4); a failure carrying `[balance, paid]` matches by the paid amount (D5); the minimum-due target
  prefers the statement balance (D6); a past-due card shows the past-due amount (D7): each is C3's claim-amount rule:
  **mechanism**, as C3 states. Two paid amounts in one claim (D2): T-X7 (filed): **outside**. A receipt with no paid
  amount shows and records its other amount (D3; NOTES:75-76 "its first amount for display"); C3's fallback keeps it:
  **holds**. Which meanings each claim kind can carry is the parser's (trail cold, M07); C3's rule ends in "any usable
  amount", so it is total without that table: **holds**. HANDOFF:195 names a "failed" amount the meaning enum lacks:
  **outside**, wording only.
- **Statement amount** (M08): the minimum-due target's fallback reads `statement_balance` or `due` by position; C3's
  preference order fixes it: **mechanism**, as stated. Four differences from NOTES "Expected amount" (:320-323): with no
  card target a minimum alone becomes the expected amount; under statement-balance tracking a minimum alone is not kept
  as `minimumDue`; a minimum is kept only when the statement writes an expected amount; the generic test counts an amount
  of an unsupported currency: **outside**, chipped X19.
- Reported failures by position (M05 B14; M09 R1): C5 considers every fitting failure: **holds**.
- Two readers of an attempt's last allocation (M05 C5 and D4; M09 L1 and L2): C2: **holds**, confirmed again.
- **Two readers of an entry's failure date** (M05 B15 and D3): `entryEnded` reads the first ended email payment linked
  to the entry, `combineFacts` the last; they disagree when two ended email payments link to one entry. Whether built
  writers can link two is unresolved (an explicit `linkedPaymentId` is not limited; `heldByBilltap` is): **outside**,
  chipped X20 (one fact, two readers: C2's class on another record).
- A scheduled notice mixing two tests in one `find` (M09 A7): T-X3: **outside**.
- `displace`'s successor and option order follow host order (M09 H2, H3): C3 orders host occurrences: **holds**; two
  successors of one key: X11.
- `countedPayments`, `flaggedPayments` and `needsPlacing` order (M09 H9, L4): C3: **holds**.
- `applyChanges` (M10): appends; `put_overlay` re-appends and carries; `update_binding` marks every revision (13.3 (6));
  unknown ids are silent no-ops; C3 returns its state canonical: **holds**.
- **Sort stability** on the shipping runtime (M05; CONTRACTS H-10): C3's comparators end in the canonical
  serialization, so no reader depends on a stable sort: **holds**; C3 removes that reliance.

**Outside the engine (c4-g5 M14, M15).** Nothing outside `src/engine` reads engine output; the stored `Card` lacks
options, attempts and payments: **companion**, S6 (recorded). Reordering an array inside a guarded record raises
revisions (B.3): C3 makes the engine's arrays a function of its input: **holds**, and supports C3. No digest is
computed and `contentDigest` has no producer: **companion**, S6 (recorded). The calendar version is documented as
stored but is not: **outside**; the S3 notes settled the context's shape (NOTES:433-441).

### 15.2 Premises

- P05 answered: the engine's writes cannot leave a payment's overlays disagreeing; the persisted writes are S6's
  (companion above).
- P15 partial, unchanged; repeated host keys join its host-contract question.
- P16 answered (c4-g4 M12): ids order as text; `replay` assigns none; ties across S6's rename are T-X6's acceptance.
- P17 stands as S6's premise; its scope now names the civil dates of a host read beside the three instants.
- C3's claim "ids and keys compare as text" was contradicted for numeric keys and is corrected (15.1).

### 15.3 Competing pairs

Unchanged from 13.4, except Q-J: units of one email go by kind rank, then claim date, then kind, then canonical order
(a claimless unit by the first claim of its kind), and C8 refuses the inputs that would tie.

### 15.4 New policy

None. X19 and X20 go to the approach triage with X10 to X18.

### 15.5 Route

No entry's mechanism changed this round: C3's comparison is corrected from the evidence to the built one, and the
claimless unit takes C3's own key. Every item of round c4 is disposed; what remains open (P15's host question, D-012's
tie-break for the owner) cannot change the approach. Round c4 was the last impact round the resource policy allows;
the route does not rest on that. `APPROACH.md` written. Verdict: `ready-for-gate`, with the approach triage first
(heavy rung).

## 16. Approach triage 3 applied (`SCOPE.md`, Triage 3); settle 4

Triage 3 (dispatch 50) ran after the impact-round counter reached 4 of 4. Every change entry is `fix-now`; X10, X11
and X13 to X20 are tickets (filed in `CHIPS.md`). Its requests were met by rulings D-013 (amends D-012's same-date
clause), D-014 (C10 recorded as a proposed rule against the letter of 03's Statement row) and D-015 (two more impact
rounds; triage 3 stands as the triage of the open work), all in `SOURCE.md`, Rulings.

### 16.1 Rows applied

- **C1** (Direction (1); probe G1): a replaced key whose only email state is an ended allocation never reached the
  lineage branch, because `holdsEmailState` counts live allocations only (`displace.ts:43-47, :58`). **Mechanism**: with
  a successor, a key holding any allocation is moved; without one, unchanged (S-64 case e). Its premise is named: every
  occurrence an allocation names has a stored cycle (the store raises that occurrence on the allocation's write).
- **C2** (its row): "ties by id" decided equal end instants, and one decision writes all its end marks with one instant
  (`decide.ts:325, :841`), so a failure reversing a payment's live and suspended allocations together left the
  last-held allocation to id text. **Mechanism**: of several with the latest instant, one without `suspendedAt` comes
  before one with it, then id; the premise becomes "each decision a store commits carries an instant later than every
  instant already stored", S6's (recorded for the close). The id stays the last resort.
- **C3** (its row): (1) the entry's choices no spec states (the earlier-dated of a failure and a return decided first;
  the statement balance ahead of the amount due for a minimum-due target; the paid amount on a receipt's card; a
  claimless unit's date) are listed as proposed rules for S3's closing ruling (`NEXT.md`); (2) the serialization runs
  only on a key tie, and units take `eventIndex` before it, so it never runs on well-formed input. **Mechanism** (the
  tie's place and the unit key).
- **C6** (its row): the credit's pool joined matches by number and by amount. **Mechanism**: a number naming accepted
  payments names them alone; amount ties apply when it names none.
- **C8** (its row): the two problems are reported apart; only the repeated key carries `malformed_evidence`.
  **Mechanism** (the refusal's reasons).
- **C9** (its row; D-013): (c) now needs an equal date and an equal amount; (d) treats a same-date amount due over a
  `nothing_due` closure as (b). **Mechanism**.
- **C10** (its row; D-014): the test is a remaining amount of zero, not "settled", so a flagged payment alone does not
  stop a closure the row gives. **Mechanism**. Its two negative cases: an undated statement (T-X16) and a return dated
  only by its sent time read before the statement (competing pair Q-K below).
- **C4, C5, C7**: as drafted. C7's S6 half and C2's premise are recorded for the close.

### 16.2 Competing pairs (added)

| Pair (one cycle) | A then B | B then A | What makes them agree |
|---|---|---|---|
| Q-K: a dated $0.00 statement S0 (date D) and a return R dated only by its sent time, after D | S0 closes; R reconciles (pinned, `reviewCycle16.test.ts:69-72`) | R first; with C10, S0 records $0.00 as of D and the cycle owes the payment with no question | nothing: they differ, because a failed payment keeps no record that its date was a sent date (`decide.ts:321`); T-X16 (with the undated statement) |
| Q-L: a stored `nothing_due` closure of D and a statement of D stating an amount due | — | — | C9 (d), D-013: the closure lifts and the amount stands as of D |
| Q-M: a statement of D stating an amount due, then a $0.00 statement of D | the $0.00 closes (today's behavior) | the closure lifts (Q-L) | nothing: they differ; T-X15 (one tie rule for figures of one date), waiting on the owner's answer to D-013 |

### 16.3 Route

C1, C2, C3, C6, C8, C9 and C10 are revised (`CHANGE.md` round 5, marked new); C4, C5, C7 are carried. Impact
questions round c5 are asked of the revised entries (the fifth of six rounds under D-015). Verdict: `needs-impact`.

## 17. Settle 5 (impact round c5)

Reports: `research/IMPACT-c5-g1.md` to `IMPACT-c5-g7.md` and `FOLLOWUP-c5-g6.md` (the other groups' follow-up lists are
inside their reports). Dispositions as in section 13. Group 6 shared a disposable copy (`/tmp/ep-copy`) with group 7
for a moment and overwrote its sources with identical files; no repository root was touched.

### 17.1 Impact dispositions

**C1 (c5-g1 M01 to M06).**
- The defect is reproduced again: a balance assertion of Oct 10 and a payment that failed Oct 15 read $140.00 owed on
  the replaced key, $80.00 on the successor after a move of live allocations only, and $140.00 with the reversed
  allocation also re-keyed (M04 I4): **mechanism**, C1 as revised.
- C1's premise (every occurrence an allocation names has a stored cycle): the engine alone does not keep it
  (`allocate` writes no cycle; a receipt on a state with no cycles leaves none, M03 repro F); the store does, per commit
  (`kernel.ts:493-500` refuses a commit that raises an occurrence with no `CycleState`; cycle removal is refused while
  an allocation names it, `kernel.ts:427-438`): **holds** for stored state; S6's existing obligation (the target
  `CycleState` written with the moved allocations) covers the move.
- `displace` reads `watchRead`; `applyChanges` builds a missing target from the state's `host` and throws when it lacks
  the key (M05): **companion**, S6: the state a displacement plan is applied to holds the watch read's occurrences
  (added to the close obligations).
- The gate ignores `closedAsOf`, `closedRedacted`, `openRedacted`; a settled or canceled successor receives the move;
  two sources merge into one successor field by field; `move_cycle_state` is not idempotent; `displacedAt` is never
  cleared; a successor chosen by host read order (M01, M02, M05, M06): **outside**, T-X2 and T-X11 (filed). Under C3
  the successor is the first by (`dueDate`, `key`): repeatable, still T-X11's to decide.
- A merged allocation re-keyed by the move: no `mergedAt` writer exists (F-3): **boundary**.
- Branch E (fields only) and S-64 case e (no successor) are unchanged: **holds**.

**C2 (c5-g2 M07 to M13; c5-g1 M04).**
- In states the engine builds, an attempt has at most one unreversed allocation (I1, derived over the four `allocate`
  emitters). An equal end instant on two allocations of one attempt needs two proposals of one call acting on it after
  a new allocation; two probes found none (F1, unresolved). C2's tie by meaning covers the case that does arise from a
  failure reversing a suspended and a live allocation together: **holds**.
- seq1 (accepted, displaced, then failed): the allocation is reversed and suspended; under C2 its state is `reversed`,
  so the ended row is placed on it, on the displaced key, which the host no longer lists. The payment counted nowhere
  after displacement, and the failure's own decision alerts (`R6.open.alert`, c5-g1 D1): **holds**; what a displaced
  key's records mean is T-X11's.
- seq2 (scheduled, displaced, rescheduled, confirmed): today the payment is both a counted row and needs-placing; under
  C2 a reversed-and-suspended allocation is `reversed`, not listed: **mechanism**, as C2 states.
- The sites' disagreements (M11 table: array position, instant then id, "no field set") are C2's subject; the places
  test (`owner.ts:395`) treats suspended or merged as held, the same set under C2's states (13.1): **holds**.
- Instants are not validated or ordered by the engine; the system clock is not monotonic (M09): C2's premise is S6's
  (recorded): **companion**.
- Provisional ids repeat across calls and survive in later contexts (M10): T-X6: **holds**.

**C3 (c5-g3 M14 to M20; c5-g4 M21 to M23).**
- Every order-sensitive reader (M16, 35 sites) is reached by C3's keys, C2, C5, C7 or C8; the mitigated readers keep
  their sorts. Over the 241 existing `run()` inputs, every array reversed and shuffled gives no difference (M14): no
  existing test pins a supplied order; the regression tests are owed: **holds**.
- `replay` builds its events as [this event, ...otherEvents]; under C3 it canonicalizes them as `decide` does, so the
  reordered-`otherEvents` difference (M16 #18) goes: **mechanism**, as C3 states (DESIGN names it).
- A unit with no claim is placed by rank and event index today (M20): C3's round 5 key (the date of the first claim of
  its kind): **mechanism**, as stated.
- The claim-amount picture (c5-g4: five pickers; the card, the recorded locator and the expected amount can each rest
  on a different amount): C3's one rule: **mechanism**, as stated. A received claim with no paid amount shows and
  records its other amount (NOTES:75-76): **holds**. Negative amounts pass the schema; a negative statement balance
  reads nothing owed: **outside**, not chipped. `expected.basis` has no engine reader: **holds** (stored for the
  view).
- Two paid amounts in one claim, the kind and meaning table: T-X7 and the parser's: **outside**.
- `pairEnded` against `entryEnded` (M16 #22, #25): T-X20: **outside**.
- Overlays of one payment that disagree come only from handed-in state (M19): P05's S6 half (recorded): **companion**.
- Replay compares nothing; the helper compares outcome and rule only (M18): T-X17 and the owed regression tests:
  **outside**.

**C6 (c5-g5 M24 to M27).** The number test matches with no date, amount or watch bound, and the amount test has no
conflicting-number exclusion; the first match by (`effectiveDate`, `id`) is named alone, and a first match with no
allocation hides an allocated one (M24): C6 as revised collects every match, names a numbered payment alone and passes
over one with no occurrence: **mechanism**, as stated. Whether the watch period bounds the number tie, 03 rule 4 does
not say; C6 keeps today's reading (no bound): **holds**. Exact string comparison of numbers (no trim or case fold):
the parser's: **outside**. Entry exclusions (failed or paired entries): T-X18. The card amount: C3's rule (credit
first). Two credits naming one attempt give two cards: each asks: **holds**.

**C8 (c5-g6 M28 to M30).** Both shapes reproduced again; the store accepts two decisions with one subject; no caller
catches a throw (only test helpers): **mechanism**, C8 as revised. `rules.ts:218` and `state.ts:45` reachable from
caller-built input: unresolved, unchanged by C8: **outside**.

**C9, C10 (c5-g7 M31 to M39).**
- The reading-order pair (SEQ1 against SEQ2) and the re-read that re-closes (SEQ1b) are reproduced: **mechanism**, C10
  and C9 (c).
- `statementChanges` never writes the assertion, and the combined view ranks a closure, then an assertion, then the
  expected amount (M31, M34): C9 (a), (b), (d) write the assertion beside the expected amount: **mechanism**, as
  stated.
- An equal-date assertion and closure (unclose keeps the assertion, strict `<`), the same date with another amount
  (the later read replaces `expected`): T-X15: **outside**.
- `skipped` has no writer; a $0.00 statement overwrites it; a past-due reopen clears it (M33): T-X15 (b): **outside**.
- Holds have no writer in `src` (`set_hold` is a no-op); C10's not-settled branch ends no hold (03:73): **holds**.
- `correctionFacts`' throwaway state is copy-on-write (M35, observed on a frozen state): C10's reading rests on it:
  **holds**.
- `olderStatement` against `olderThanBalance`, `statementDate` written below an assertion's date, `closedRedacted`
  surviving `clear_closure`, `isOpen` against `isClosed` for a canceled occurrence (M38): **outside**, not chipped
  beyond T-X2 (b) and T-X15 (the window date is A27 (1)'s intent, triage 3).
- After a past-due reopen a cycle can read owed $0.00 with $50.00 remaining (M34): T-X14: **outside**.

### 17.2 Premises

- P05 unchanged (answered; S6's half recorded).
- C1's new premise (an allocation's occurrence has a stored cycle): holds for stored state by the store's commit guard.
- C2's premise as revised (each decision's instant later than every stored one): S6's; recorded.
- No premise is contradicted.

### 17.3 Competing pairs

Unchanged from 13.4 and 16.2 (Q-K and Q-M differ, each ticketed). Round c5 adds none.

### 17.4 Route

Every item of round c5 is disposed; no entry's mechanism changes. `APPROACH.md` rewritten. Verdict: `ready-for-gate`.
The approach triage has run for this lineage (triage 3); the gate (`vet2-gate`) is next.

## 18. The approach gate (`05_GATE.md`, gate round 1)

Verdict (a), fits-as-is, cleared. Its five non-blocking notes are folded without a re-gate, as it says: R2's
strength names the deciding entry points and `applyChanges`, and says what the other exported readers read (note 1);
the seam's answer for a repeated event index is on S6's list (note 2); `malformedEvidence`'s result is named field by
field (note 3); the hold wording is corrected (note 4); DD-09 (6) is filed with T-X11 (note 5). The gate read
`CHANGE.md` beside `APPROACH.md` to check entries; its ledger rests on source, not on the designer's records. Route:
the plan (`DESIGN.md`).

## 19. Research v1 on the red-team's raises; fold C1

Research round v1 (dispatches 62-68) returned seven reports (`research/REPORT-v1-g1.md` to `-g7.md`; g6 wrote its
own files, the rest transcribed verbatim under D-010). Verdicts: g1 and g7 partial, the others complete. Each raise's
three answers are in `REGISTER.md` (R-C1-1 to R-C1-12); the code facts come from the reports, the judgments against
the plan are the designer's.

### 19.1 Contradictions recorded before ruling (a report supports a raise against the design)
- C1-1: g1 M01 shows the planned key reorders same-rank units across events (built: rank, then index; probe), and
  M02 finds the texts silent on that order. The design, not the code, was wrong to move the date ahead of the index.
- C1-2: g3 M08 and g4 M11 show `CardSpec` cannot name a reported failure; C18-5a asserted what no field carries.
- C1-3: g4 M10 enumerates 18 producers; the picker lists the open options only, pinned by S-62; the plan's builder
  list omitted it.
- C1-4: g6 M14 shows an ended row reaches a no-figure cycle only through a `settled` entry's settle.
- C1-8: g7 M18 refutes B5's "not found": two reschedules of one payment in one email are reachable (S1b).
- C1-9: g6 M16 shows a $0.00 statement's closure write ignores an existing closure and the view reads closures first.

### 19.2 Rulings at this fold
- C3's unit order: option (a), (kind rank, event index, date, kind); across events as built, listed beside the
  proposed rules (B2). The claimless-unit date rule is dropped: such a unit is its event's only unit. Q1 is the
  designer's: keeping built behavior is no new policy.
- C5's owner rule: by collected attempts alone; a reported failure contributes its date only. Q2 is the designer's:
  the card keeps today's shape; naming reported failures would need a stored identity (an S6 shape change) that no
  required behavior asks for.
- C7: the picker exempt, for its HANDOFF stamps; the other unchanged producers listed with reasons (the class is
  enumerated, so the stop condition stays).
- C10: the not-settled branch lifts an older `nothing_due` closure on its own cycle (D-012 with D-014).
- C4: possible matches are email payments (X8 for entries).
- B3 and B5 corrected; the rulings' location corrected (C1-5).
- C1-7 filed with T-X2 (X21); closure check due.
- C1-11: every order-dependent reader of engine state is enumerated (g2 M06) and disposed; Verified Safe records it.

### 19.3 Direction check
The same direction, owners and governing mechanisms as the gate cleared: C3's order is narrowed back toward built
behavior, C5 and C7 are stated in full, C10 extends its own rule to a closure already present. No re-gate.

### 19.4 Footprint and impact coverage
What the fold moves or adds, each covered by a v1 report (so no new impact round):
- C3's cross-event order back to built (g1 M01, M04: the sort and every state read by unit kind enumerated).
- C5's owner for one attempt with reported failures stays `existing_attempt` as today (g3 M07, M09).
- C7's unchanged producers and the picker exemption: no behavior change (g4 M10, M11).
- C10's `clear_closure` on its own cycle: an existing change kind whose writers and readers are enumerated (g6 M16).
- C4's clarification: no behavior change.
What it relies on, newly: the picker's HANDOFF stamps and that attempt writes raise the attempt's revision (g4 M11,
probe), recorded as premises (19.6).

### 19.5 Competing pairs extended
The pair (stored `nothing_due` closure with a later payment, its return, a newer $0.00 statement) is added to the
interleaving matrix (C18-10g). No other operation or holder joined the outcome inventory.

### 19.6 Premises: contract sweep
C1-2 established that a contract the design relied on (a card naming a reported failure) does not exist, so every
contract the design relies on as existing today is listed for the premise check (`PREMISES.json`, P01 to P23; P18 to
P23 new: what a `CardSpec` can name; which writes raise an attempt's revision and which an allocation's occurrence;
HANDOFF's stamps for the picker; how an ended email row and a `settled` entry combine with no expected amount or
balance; what a $0.00 statement and `unclose` do with a closure already present; the unit sort key and what it spans).

### 19.7 Follow-up research
None dispatched: each raise's ruling rests on facts the reports established (enumerated or observed). The reports'
follow-up missions concern S6's unbuilt layer, the parser, the runtime's sort (made moot by C3's total order), or
pre-existing behavior chipped in 19.8.

### 19.8 Research discoveries outside the repair
Chipped X21 to X26 (`CHIPS.md`, "Filed from research v1"); T-X13, T-X15 and T-X10 re-observed. Not chipped (consistent
with the rules): the closed branch reads settled with a flagged payment (07 step 3; D-014); a failure after
displacement reverses the suspended allocation and the failed row sits on the displaced key, counted nowhere (DD-09
(3)); HANDOFF C4a's "anchored at ingest" against NOTES item 16's device instant for `reversedAt` (the code follows the
S3 notes; no figure depends on it).

### 19.9 Process note
Workers g1 and g7 shared the disposable copy `/tmp/ep-copy`; g1 overlaid it with root sources and restored the file
it instrumented. The roots were untouched by every worker; findings rest on each worker's own runs.

## 20. Premise check 3 (`research/VERIFICATION-3.md`, contract sweep), compared with the decisions

Verdict incomplete: 19 answered, 4 partial (P05, P11, P15, P17), eleven unasked questions. The verifier wrote its own
files. Each answer compared with the decision it supports:

- P01 to P04, P06 to P10, P12 to P14, P16, P18, P23 answered, consistent with the diagnosis and the plan (they
  describe today's behavior the slices change: P06 is F3; P07 is F2; P08, C6; P09 and P18, F4 and C5's card shape;
  P10, F5; P13, X1; P16, the Conventions' text order; P23, C3's unit order and option (a)).
- P19 answered, consistent with C7's picker exemption: allocation writes never raise the attempt's revision; every
  engine write that ends or moves a picker's suspended allocation also writes the attempt (a failure, cancellation
  or reschedule); the suspension itself is written in the commit that makes the picker, before its stamps; a later
  lineage re-key of a displaced key is T-X11's. P20 answered, consistent (the HANDOFF stamps; DD-09's "returned key
  among its choices" is T-X11's).
- P21 answered, consistent with C18-1b's derivation (an ended email payment dated on or before a `settled` entry ends
  its settle; probe: owed 10000, entry 6000, remaining 4000).
- P22 answered; it corrects two statements of the plan, folded now:
  - a statement's own cycle can hold `settled_per_statement` in a supplied or moved state, not only `nothing_due`; C10's
    lift is stated for statement closures (both kinds `unclose` reads as a $0.00 balance), a user's `skipped` closure
    excepted (`CHANGE.md` C10; Slice 4 Change). In engine-built states an own cycle's `settled_per_statement` is
    always newer than its own statement (its closing statement was dated after that cycle's due date), so the gate sets
    the statement aside before C10 runs;
  - a $0.00 statement that closes replaces a `skipped` closure today; Slice 4's Preserve now says the user's closures
    stand where C9 and C10 change a statement's writes, with that built replacement left to T-X15.
- P05 partial: the engine's writes never introduce disagreeing overlays (answered); the open half, S6's persisted
  `put_overlay` write, is stated as S6's obligation (B3), which the design does not rely on as existing.
- P11 partial: no test pinned a supply order under reversal (all 417 pass); the specific canonical order is
  covered by a pilot in Basis (B7: the existing suite under canonical order first in Slice 2; stop to design).
- P15 partial: the engine's handling of duplicates is answered; whether a host or S6 can supply them stays B4's open,
  not load-bearing host question.
- P17 partial: the store canonicalizes stored instants; the engine checks none; what S6 passes in is B3's obligation.
- Unasked questions: (1) C2's tie and B5; (2) a suspended payment that later fails (section 19.8: its row sits on
  the displaced key, counted nowhere, DD-09 (3)); (3) a receipt for a scheduled payment whose only allocation is
  suspended confirms it on the displaced key, then `needsPlacing` asks to place it: X22's territory (scheduled
  payments suspended at all), noted there; (4) occurrence keys shared across bills: B4; (5) a successor already holding
  a cycle: T-X2; (6) several successors: T-X11; (7) validation: C8 for keys and indexes, B3 for ids and instants;
  (8) the picker's options in host order and by host state: C3 canonicalizes `displace`'s input; host state as built;
  (9) signer order: C3 (C18-3g); (10) several undone payments sharing a number: the first in (`effectiveDate`, `id`)
  as today, with T-X10; (11) the link-several card: C7 (C18-7a). None changes a decision.
- Freeze standing: every premise is answered and consistent, stated as S6's or the host's and not relied on as
  existing (P05, P15, P17), or covered by a pilot (P11).

Amendment footprint: C10's lift widened from `nothing_due` to statement closures (an existing change kind; its writers
and readers enumerated in `research/REPORT-v1-g6.md` M16 and `VERIFICATION-3.md` P22); Preserve and Basis wording. No
impact round; the direction is unchanged.

## 21. The closer, review cycle C2 (`07_CYCLES/C2.closer.md`): Good as is

No High or Medium finding; F1 to F6 and D-011 to D-014 verified against the code by reading, C18-1a, C18-1b, C18-9a,
9b, 9f and C18-10a, 10b, 10g worked by hand to the stated figures. One observation and one opportunity, folded:
- C2-1: C9 (c), as worded, also matched a balance figure another email wrote (a past due of the statement's date and
  amount) and then dropped the statement's own expected amount and minimum due, a behavior change no authority asks
  for. C9 (c) now suppresses only the balance-figure writes; D-013's "changes nothing" is read as governing the
  balance figure. C18-9h added. No premise: the design no longer depends on which email wrote the figure.
- C2-2: declined: no state the engine builds distinguishes C9 (c) from its absence (`REGISTER.md` R-C2-2).

Footprint: C9 (c) narrowed toward built behavior (today's `apply_statement` writes kept); no new writer or reader;
covered by the c5 impact research on C9 and `VERIFICATION-3.md` P13 and P22. The direction is unchanged. Verdict
`amended`: a fresh closer on a newly rendered copy; R-C1-7's closure check is due again on the new digest.

## 22. The closer, review cycle C3 (`07_CYCLES/C3.closer.md`): Good with targeted amendments

One MEDIUM, C3-1: C18-2b could not observe the last-held change (an accepted attempt's rows never read the rank; the
rank's tie is decided by id, not array order). Accepted and folded: C18-2b is a withdrawn attempt in both array and id
orders (`REGISTER.md` R-C3-1). The rest of the review confirmed the diagnosis, anchors and figures (C18-1a, 1b, 9a,
9b, 9c, 9e, 10a, 10b, 10g worked by hand).

C3-1 is the third member of one class (C1-4, C2-2): an acceptance observation the unchanged engine may already give,
so a wrong repair would pass it. The method change C1-4 named was applied to its own case only. Fold step 9: research
by a method not yet used: run every case's input against the unchanged engine and report the observed fields
(`GAPS.md`, G1; round p2). Its report folds with this review; then a fresh closer on a newly rendered copy.

Direction unchanged; no new mechanism (the amendment is an acceptance case). Verdict `needs-research`.

## 23. Research round p2 (the acceptance-case audit), folded with closer C3

Five groups (`research/REPORT-p2-g1.md` to `-g5.md`; g5 wrote its own files, g2 from the runtime's saved copy, the
rest transcribed under D-010) built every case's input against the unchanged engine (about 450 cases with variants,
no throw, no argument mutated). Compared with the design's observations:
- Discriminating as written (the unchanged engine gives something else): C18-1a, 1c, 2a, 2b (as amended), 2c, 3b to
  3h, 4c's negatives as intended, 5a, 5c, 5d, 6a to 6c, 7a, 7d, 8a, 8b, 8c, 9a, 9c, 9e, 10a, 10b, 10f, 10g.
- Not discriminating or not buildable as written, now amended:
  - 4a and 4b left the receipt's date open; from six days on the unchanged engine already attaches to the live payment.
    Pinned: 4a's receipt of Nov 4; 4b's undone Nov 8, live Nov 6, receipt Nov 10.
  - 9b gave the same figures before and after (a $40 statement equals the old balance's arithmetic). Amended to a $45
    statement (a $5 fee): 4500 then 10500, today 4000 then 10000.
  - 9d was a description, not an input. Made concrete: a $50 payment of Nov 4 between the two statement dates,
    returned Nov 8: 8500 then 13500, today 5000 then 10000.
  - 9f without a payment gives 5000 either way. Amended with a $100 payment of Oct 26 before D: 5000, today 0.
  - 9h cannot be reached through the engine: a past due's assertion goes to the cycle due before its date, a
    statement to the cycle due on or after it, so they never meet on one cycle (g5 9h). Restated with a supplied stored
    assertion.
  - 3a passes today on the existing inputs (the suite never supplies two members of an array whose order matters, g2
    M07). Extended to the constructed inputs of 3b to 3h and 8c, which differ by order today.
  - 1b needed the replaced key's stored `CycleState` stated (the store requires one; without it no plan is made); 2d
    named a sequence ("seq2") that exists nowhere; 7b and 7c left their inputs open. Pinned to the inputs the audit
    built.
- Guards (the unchanged engine gives them; each catches a wrong repair): 3i, 3j, 3k, 3m, 5e; marked so. The
  negatives already marked (1d, 1e, 2e, 3l, 4c, 4d, 5b, 6d, 7e, 9g, 9h, 10c, 10d, 10e) are as intended.
- Conventions now state what the unchanged engine gives where it is not obvious, and the strictest reading of the
  cases' words (equality, both orders, byte-identical, replay), answering `questions/QUESTIONS-p2.md`'s open strengths.

Discoveries outside the repair: X27 (a statement read before a return ends the return's watch period, leaving the
earlier cycle settled by a returned payment; a false "paid" in one reading order, pre-existing, chipped and listed
first for the owner). Re-observed: X22 (displacement suspends scheduled payments), T-X2 (a successor already holding a
cycle record), the S6 obligations on cards and on the producer of `reportedFailures`.

The footprint is acceptance cases and their wording only: no mechanism, writer or reader changes; the direction is the
gate's. Verdict `amended`: a fresh closer on a newly rendered copy, and R-C1-7's closure check on the new digest.

## 24. The closer, review cycle C4 (`07_CYCLES/C4.closer.md`): Good with targeted amendments

Two MEDIUMs, both in Slice 3, both accepted (`REGISTER.md` R-C4-1, R-C4-2); the rest of the review confirmed Slices 1,
2 and 4 by hand (C18-1a, 1b, 9a to 9f, 10a, 10b, 10g in both reading orders).
- C4-1: the plan stated C4 as "a live number match first", leaving an undone amount tie ahead of an ended number match
  and of amount-tied failures. Seams now states the receipt's whole resolution order and the result of every pair of
  fits; an undone payment and a failed payment that both fit are both named (`other_accepted`), a proposed rule (B2).
  C18-4e, C18-4f.
- C4-2: C7's union would list, on a `two_cycles` picker, the cycle a placed payment was moved off. The picker class
  (cards whose options are the choices their answer picks among) lists exactly its options; C18-7f.

Both are members of classes already met (C1-10: two steps fitting one receipt; C1-3: a picker card), each closed now by
enumerating the class rather than its example. Footprint: the order of `resolveReceived`'s steps 0 to 3b (its readers and
writers enumerated in `research/REPORT-p2-g3.md` M14 and `REPORT-v1-g3.md` M07, M09) and the `occurrences` of picker
cards (every producer enumerated in `REPORT-p2-g4.md` M18): covered, no impact round; no new writer or reader; the
direction is the gate's. Closure check 4 on R-C1-7 is supportive on digest a87d71c6 and due again on the new digest.
Verdict `amended`.

## 25. The closer, review cycle C5 (`07_CYCLES/C5.closer.md`): Good with targeted amendments

One MEDIUM, in Slice 3, accepted (`REGISTER.md` R-C5-1); the rest of the review confirmed C1 to C10 against the code.
- C5-1: Seams' resolution order, written at fold C4, restated step 3b as "reported failures tied by amount and date"
  and dropped its number route (`owner.ts:468-473`), which `CHANGE.md` C5 kept ("by the tests each uses today"). Built
  from Seams, a receipt carrying a stored return's number would tie to nothing and could be recorded as a new payment,
  the false "paid" `reviewCycle7.test.ts:35-54` guards.
- The same question (the receipt's resolution order) has returned three times: C1-10, C4-1, C5-1. Step 9: a new
  discovery method. Seams now transcribes today's `resolveReceived` step by step (T0 to T5) with every test's full
  conditions and cites each, and states each plan stage as a change to named steps, every test kept "as above" unless a
  change names one. I checked the transcription clause by clause against `owner.ts:386-529`: T0's two routes and its
  fall-through, T1's live-first pick and amount-equality branch, T2's later-cycle redirect, T3's three conditions,
  T3b's two routes (the number route read without a paid amount; the amount route closed when both carry a number;
  both date tests) and its fall-through.
- The choice the closer left open: a reported failure tied by number is read where step 3b is today (stage 3, after the
  live and undone ties) and is collected with the failed attempts step 3 fits, by C5. The owner and names stay the
  attempts' (as today, where step 3 wins); the failure adds its date. The "alone" reading (the number-tied failure
  excludes the attempt) would drop an attempt the card names today and is not taken. The rank of a number-tied report
  against the other ties is today's, stated, and chipped as X28 (pre-existing; the receipt records no payment either way).
  C18-5f pins the pair, both kinds of supply, and a negative.

Footprint: `resolveReceived`'s step 3b, already in C5's footprint (`research/REPORT-p2-g3.md` M14, `REPORT-v1-g3.md`
M07, M09); no new reader or writer; covered, no impact round. Closure check 5 on R-C1-7 is supportive on digest f0bd97a2
and due again on the new digest. Verdict `amended`.

## 26. The closer, review cycle C6 (`07_CYCLES/C6.closer.md`): Good as is; freeze standing

No finding. The closer verified Slices 1 to 4 against the code at f91b06b, the T0 to T5 transcription condition by
condition, and traced C18-4a, 4e, 4f, 5c to 5f, 9e, 9f, 9h, 10a, 10b, 10g. Its one residual note is X27 in C18-10b's
other reading order (already chipped and in Non-goals; the closer adds that the return gets a card there, recorded in
`CHIPS.md`). Nothing to amend. Verdict `unchanged`.

Closure checks due: R-C1-7's check 6 on digest cc93c498, supportive (`research/CLOSURE-C1-7-6.md`); its one new detail,
the failed overlay on a later failure, is X21's text already.

Premises since premise check 3 (section 20), a contract sweep over the folds that followed: fold C2 narrowed C9 (c)
and depends on no email's identity (section 21); the audit p2 changed cases only, on observed reports (section 23);
fold C4 enumerated the resolver's pairs and the picker producers from research reports (p2 g3 M14, g4 M18); fold C5
transcribed today's resolver, the code this fix changes, checked clause by clause by the designer and by closer C6.
The obligations added in those folds (B3's instants and reported-failures supply, the card stamps) are stated as S6's
and not relied on as existing. No contract the design relies on as existing was added outside `PREMISES.json`.

Freeze needs all four, each met:
- a clean closer on the current digest: closer C6, "Good as is", on cc93c498;
- every material raise settled: R-C1-1 to R-C5-1 each closed by correction, fixed in the plan (owed by a slice's
  acceptance), filed with a ticket, or closed as an opportunity (`REGISTER.md`);
- every row closed without a correction supportive on this digest: R-C1-7, check 6;
- every premise answered and consistent (P01 to P04, P06 to P10, P12 to P14, P16, P18 to P23), no longer depended on
  (P05, P15, P17: S6's or the host's, stated as obligations), or covered by a pilot (P11: B7).

Settled without the owner: none (no scope triage row returned `settled`; `SCOPE.md`). Listed for the owner at S3's
close instead: the proposed rules in B2, X27 first among the chips.

## 27. Re-entry 1: the build's Slice 2 review, after freeze (`07_CYCLES/C7.external.md`)

The frozen pair is withdrawn (`08_HANDOFF.superseded-1.md`, `APPROVAL.superseded-1.yaml`). Two items of the build's
Slice 2 review were adjudicated "the design is wrong" by fresh adjudicators (`../build/C18-S2-ADJ-1.md`, `-ADJ-2.md`);
both are this re-entry's raises (`REGISTER.md` R-C7-1, R-C7-2). Slice 1 is built and closed; Slice 2 is built
(d9f8ca0, 7fede55) and waits on this re-entry.

Each contradicts a claim the plan made, so the theory is under test before any ruling:
- C7-1: the plan held that C3's canonical order leaves the fallback amount "unchanged in rule", and listed the
  readers that fall back as "holds". The probes show the canonical order turns the fallback into an alphabetical
  preference, with the balance first, and that it reaches readers that create and allocate a payment and hold a
  reminder. The plan's model of `anyAmount` was a model of its rule, not of its result: a rule that takes "the first"
  inherits whatever the order makes first. The same question as fold C1's acceptance audit (an observation the
  unchanged engine already gives) does not apply; this is new: a sort key that a reader consumes as a preference.
- C7-2: the plan held the recorded context canonical, and its key list does not make it so for nested arrays of
  plain values. The claim came from the key list's design, not from an enumeration of what a decision records.

Both are facts about every reader or every recorded array, which my own reads do not settle. Research round e1
(`GAPS.md` G1 to G3), on the source as built through Slice 2 (application root recreated at 7fede55). Verdict
`needs-research`.


## 28. E1 fold in progress: complete class inventories and proposed C3 amendment

Evidence: `research/REPORT-e1-gA.md` M01/M02 (all production engine amount selectors and their final built
consumers), `REPORT-e1-gB.md` M03 (written per-kind meanings, missing cases and silences), and `REPORT-e1-gC.md`
M04/M05 (29 typed array paths in claim replay context, enclosing outputs, verdict, and all built consumers).
All three returned complete and their FOLLOWUP files contain no missions. Their conclusions are source deductions,
not new runtime reproductions. The recovered implementation baseline passes 793 tests but the mixed-meaning cases
asserted equality without independent semantic expected values, which is why those green tests do not close C7-1.

### Contradictions, before the rulings

- C7-1: the prior plan labels scheduled/credit fallback readers as holds although their values feed actual attempt
  creation, rescheduling, allocation, currentness and matching. E1 A traces a missing-scheduled due/balance input to
  a 50000-cent scheduled attempt and, if the cycle owes 50000, a Pending hold. A strict meaning is a rule, while the
  alphabetical first member is an ordering artifact. E1 B expressly limits the statement-extraction due fallback;
  it does not authorize an arbitrary due/balance on an already-formed scheduled claim. Receipt display-only fallback
  is a distinct written exception, and identifier-only correction/credit routes remain valid without a number.
- C7-2: the earlier key list is not a complete representation census. E1 C identifies the additional redaction
  `paymentsToCheck` list as well as calendar, domains, lineage, counted-payment references and evidence links. Every
  preserved array remains observable in generic codec/store equality. On repeated parent keys an inherited list can
  also change the full-element tie comparator and an eventual fact, so the earlier "no decision affected" bound is
  only true for the distinct-key examples it exercised. Evidence link append order is built behavior; it is not a
  license to permute history while claiming the recorded input is unchanged.
- E1 A identifies an unnormalized exported `resolveOwner` path: the same fallback pair can change the returned
  existing-attempt versus owner result by supply order. The old S6-only boundary was specified, not built. The new
  amendment puts normalization at this exported entry; it does not absorb X13's separate several-cycle outcome rule.

### Candidate choices and footprint, awaiting scope triage

`CHANGE.md` C3 now states the proposed mechanism at the shared selectors and entry boundaries. Required kinds use
only their semantic meaning. Receipts retain the documented card-only fallback. Corrections retain the candidate's
paid/scheduled priorities and use a single remaining usable amount only when neither is present; several alternative
amounts without those meanings take the existing no-amount route, with identifier matching intact. This last rule
and the still-ticketed repeated-meaning shape X7 are sent to triage before being treated as owed. The five nested
membership-list families are sorted before their parents; evidence link sequence is preserved and explicitly outside
unordered-input permutation. No new schema, exception, store write or migration is proposed.

The existing direction remains a shared normalization boundary plus explicit selectors, with the same owners and
four repair slices. The footprint reaches matching, financial facts/writes, cards, metadata, recorded contexts,
parent tie comparisons and the direct owner entry. It takes impact research on the amended C3 rather than assuming
old impact reports cover it. A current premise check will re-establish the contracts this amendment depends on.

### Coverage and obligations retained

- Slice 1 and its acceptance remain carried; no allocation/state repair is discarded.
- Slice 2 retains C18-3a through C18-3m and C18-8a through C18-8c, with the permutation population made explicit and
  semantic no-required-meaning cases added. C18-3c (paid ahead of balance on a correction) and C18-3l (due-only
  receipt asks, not paid, due displayed) are preserved by the proposed selection split.
- Slices 3/4 and their review-derived conditions remain owed. C5's identifier route is unchanged when an amount is
  absent; the correction amount selector feeds its amount route only.
- X27 remains first on the S3 close list and requires upgraded queue triage before any S3 completion claim. A ticket
  label does not establish that known required behavior is protected.
- No closed row has yet been carried to the new source by assumption. Source-change research 93–95 compares every
  changed path. R-C1-7 will need a check on the new design digest; affected ledger exclusions return to triage.

Current route: scope triage on amended C3 and X7, plus the source-basis reconciliation when reports return; then
impact round c6 and current premise checks. The two C7 rows stay open until the grounded amended design owns their
mechanisms and discriminating acceptance. Prior approval remains superseded.

### Source reconciliation and scope request (before triage 4)

Source-change groups 1–3 establish the whole changed path footprint from f91b06b to 7fede55: allocation/lineage winners and marks, canonical input and state order, money/metadata selection, proposal/card identity, and replay acceptance/selection. Their source assertions are distinguished from test assertions; no comparison worker claimed a runtime pass. The saved 793-test recovery baseline is a separate current-source observation.

The historical no-stored-context inference is withdrawn. REPORT-source-change-1-g3 and REPORT-source-change-1f-g3 show producible version-1 contexts that today's decoder accepts while replay refuses or reconstructs differently, including otherwise valid correction evidence. Earlier version-1 layouts can also fail the present shallow decoder. Neither report establishes an external retained population; AUTHORITY explicitly leaves that unknown and permits independent module work without host migration. Triage 4 receives the reports and authority for C8/X17 rather than a designer-selected exposure answer.

Changed paths bear on the prior source bases for X2–X20 (except X12, already absorbed in C3), and on R-C1-7/X21. Their old triage prose remains history; the new rows will establish current dispositions. Existing untriaged X8/X9 and X21–X28 are included at this fold so the upgraded triage process assigns their scope before the last impact round. This is not a decision to absorb them. R-C1-7's non-ledger closure is due on the amended design/current source unless a new scope disposition supplies the basis. C7's two material rows remain open. No completed implementation gate or counter is reset.

### Current-source premise sweep requested

P01–P23 are rechecked at 7fede55 because the old checks used f91b06b and the independently researched source changes reach their existing-contract basis. The questions remain verbatim; old answers remain historical. P24 grounds the semantic/display selection boundary and every amount consumer (C3). P25 grounds the complete nested-array/evidence-history and serialization boundary (C3). P26 grounds direct exported ownership normalization (C3; X13's separate output-shape concern stays for triage). P27 grounds the current/historical replay and digest boundaries (B6 and C8/X17), without depending on an external empty population. P28 grounds all future-layer input and persistence obligations relied on by B3; a documented obligation is not claimed as an existing protector. These facts are checked independently alongside scope triage, before the final impact/review. Proposed new behaviors are acceptance obligations, not claimed existing contracts.

## 29. Recovery fold: published triage 4 and current-source premises

Date: 2026-12-20. This fold uses the saved, independently returned `SCOPE.md` Triage 4
and `research/VERIFICATION-4.md` / `VERIFICATION-5.md`, at 7fede55. It does not recover
or certify the unavailable original dispatches 100–121. Section 28 is the historical
pre-triage position, superseded by this section where it describes next work or scope.

### Scope rows applied

C3 is fix-now: semantic financial selection, receipt-only display fallback, complete
nested membership normalization, direct ownership normalization and normalization
before `applyChanges`' positional reads belong to Slice 2. The existing S6 overlay
invariant remains prospective: the generic store admits conflicting corrected values,
so canonical ID order is not a claim to select the latest correction. X7 remains a
separate FEAT-002/S6 input-meaning ticket; this repair does not invent uniqueness.

X27 is fix-now in C10/Slice 4 under D-014. Matching the correction and retaining the
balance evidence are separate required mechanisms. Calling X27 a close-only ticket
was wrong. The exact amendment is being grounded by new recovery-r1 research before
c7. C8's current malformed-input guard remains authorized; the external-retention
question is answered by DF-01 (2026-12-07), copied verbatim in SOURCE.md. That answer
covers the new module's external records only. It does not excuse any current valid
producer defect or establish a fact about the older BillTap implementation.

Triage 4 assigns X2–X26 and X28 as its rows state. Effective non-goals are their current
tickets or prospective named layers, not the older design's “not triaged” wording.
X24's overlay-to-occurrence revision propagation is owed at S6 and is not built.
R-C1-7/X21 share T-X2, with the host-following-successor condition and DD-34 exclusion
preserved. Its effective closure basis is `examined: SCOPE 4` at 7fede55; it needs no
new digest-only investigator loop. New evidence bearing on that scope call would go
to triage. No earlier register row or historical report is deleted.

### Every premise compared with its dependent choice

All P01–P28 are answered for the registered source/contract boundary by the two saved
reports; “answered” is not a claim that their proposed replacements are already built.
The following is the comparison, with each report's same-numbered section as evidence.

| Premise | Decision and disposition |
| --- | --- |
| P01 (V4) | C1 is built at 7fede55: every allocation of a moved key follows, including ended marks. Preserve the no-successor path and all Slice 1 cases. |
| P02 (V4) | C2's last-held ended row carries dated add-back; withdrawn attempts and scheduled-ended rows are distinct. C9/C10 retain combined arithmetic and use its existing date semantics. |
| P03 (V4) | The shared reversed/merged/suspended/live rule and last-held ranking are built. Keep canonical instant and ID tie obligations; do not reimplement competing local tests. |
| P04 (V4) | Outer canonical keys do not normalize inherited membership arrays. C3 normalizes children before parent ties; changes and evidence histories keep sequence. |
| P05 (V4) | Reducer overlay preservation is conditional on the starting state. Normalize direct input before its positional read; keep S6's corrected-value invariant explicit rather than interpreting ID order as recency. |
| P06 (V5) | Withdrawn currently precedes live number matches. C4 changes the tier order, and recovery-r1 G3 checks membership independently from placeability. |
| P07 (V5) | First failed attempt/report sets relation today. C5 must consider every matching date, preserve number and amount route conditions, and treat a missing endedOn as insufficient for all-on-or-before. |
| P08 (V5) | Credit currently picks the first match and can skip later placeable attempts. C6's group/placement repair needs the new G3 trace; it cannot assume allocated membership or number uniqueness. |
| P09 (V5) | Candidate, owner and card projections differ. C7 keeps the union for action-reaching non-picker cards and exactly offered keys for picker cards; no output field is assumed to stand in for another. |
| P10 (V5) | The built repeated-key guard fixes invalid same-kind input within one interpretation. Same kinds in distinct interpretations/events remain valid and need exact replay identity; C11 is a separate proposal under new research. |
| P11 (V4) | Historical equality tests can prove two equally wrong outputs. Preserve them while adding independent semantic expectations, not snapshots derived from implementation. |
| P12 (V4) | Main-loop resolution is cached at first encounter and later evaluations read accumulated state. C11 must retain actual cached selection context, not provisional ordering context; new G4 grounds the complete route. |
| P13 (V5) | Assertions, closures, apply_statement and lineage have distinct writers. C9/C10 change statement writes; arithmetic and move precedence remain, with successor-field conflicts left to T-X2. |
| P14 (V5) | Meaning priorities, equal-meaning ties, signers and overlay selection are different choices. C3 changes financial/display policy only as specified, keeps explicit claim rank and signer rules, and never treats total order as semantic uniqueness. |
| P15 (V4) | Typed direct engine inputs can repeat IDs and binding revisions even though store slots are keyed. Withdraw “serialization runs only on malformed state”; equal-parent-key cases are supported test inputs, and full child normalization is required. |
| P16 (V4) | Provisional IDs are text and can sort @10 before @2. Keep deterministic text comparisons and separate T-X6's future permanent-ID mapping from this engine's present replay context. |
| P17 (V4) | Store codecs enforce canonical instants, raw engine inputs do not, and wall time is not monotonic. B3 remains a future S6 input/commit obligation, not an already effective protector. |
| P18 (V5) | Cards can name attempt refs/payment IDs/options; a ReportedFailure has no attempt identity. C5 uses its date without inventing a payment ref. |
| P19 (V4) | Attempt/allocations affect revisions through existing store effects. Overlay-to-occurrence stamps require S6's integration, X24; the generic bill raise is not sufficient protection. |
| P20 (V5) | The displacement picker uses attempt revision and offered host fingerprints. Preserve its offered-key list and the separate later-lineage/return-of-key ticket. |
| P21 (V4) | An ended email payment affects host settlement differently in unreconciled and reconciled paths. C10 proofs distinguish host, email and paired forms and preserve count-once semantics. |
| P22 (V5) | Existing own-cycle zero can overwrite skipped closure; earlier-cycle processing requires open state. C10 must preserve user boundaries where it adds behavior, and the prior skipped/same-date question remains T-X15. New G1 checks the evidence-only expansion. |
| P23 (V5) | Provisional traversal, cached per-event units and leftovers do not form one final global sort. Keep existing scheduling; C11 records the actual resolution/evaluation states and exact event key. |
| P24 (V5) | All amount domains and consumers are enumerated. Strict semantic financial selectors and receipt-only display/provenance fallback remain C3; zero is usable, absent amount disables amount matching only, and independent identifier routes survive. |
| P25 (V4) | All 29 current context-array paths have explicit membership/sequence handling. Any new selectionState needs a fresh census and serialization/codec observation; the lost “47” claim is not evidence. |
| P26 (V5) | Public resolveOwner lacks entry normalization. Add the shared normalization there, retain its scalar/calendar contract, and leave its separate several-cycle output discrepancy to T-X13. |
| P27 (V5) | Version-1 structural acceptance is weaker than replay identity or semantic compatibility. DF-01 resolves external retention only. New G4 grounds current producer defects; C11's format/refusal proposal goes to scope triage and impact. |
| P28 (V4) | Application orchestration, permanent-ID replacement, stamps and several producer guards are unbuilt. Their ownership stays in B3/closing obligations; none is cited as present protection. |

### Questions outside the premise set

P05/P15's direct input normalization is now explicit C3 work. Receipt/credit group
placement, statement/correction lifecycle and exact replay identity are the neutral
recovery-r1 missions. Lineage target conflicts, pending exclusions, repeated host
identities, displacement-picker refresh, same-date figure conflicts and permanent-ID
mapping retain their Triage 4 boundaries. The unbuilt digest producer remains unbuilt;
hashing a substitute object is not acceptance evidence. No complete-class claim is
made from the designer's own source reads.

Current route: receive and preserve all four new research groups, take their single
follow-up round if requested, then fold the candidate and triage the newly grounded
scope choices. The seventh impact round remains authorized and unused. Existing gates
remain superseded/pending; this evidence fold clears none.

## 30. Recovery-r1 fold: independent current evidence restored

All four groups returned complete, and every FOLLOWUP is empty. Reports and results
were saved verbatim before this fold. No new test execution is claimed. Their finite
source inventories and explicit derived histories replace missing evidence where they
cover it; the unavailable reports 100–121 remain unavailable and consumed.

| Evidence | Comparison and disposition |
| --- | --- |
| G1 M01 writer/reader inventory | Holds: one combined arithmetic, existing changes/record/store boundaries. Companion: C9/C10 statement writers. Outside: target-field lineage merge conflicts T-X2, actual reminders/application S6/host unbuilt. |
| G1 M02 own/earlier partition | Mechanism: X32 needs evidence retention separate from isOpen/closure. New path excludes existing closures, cancellation/redaction and missing/older/equal-conflicting evidence, while preserving old-open cardinality/card gates. Current own-cycle skipped closure behavior remains T-X15. |
| G1 M03 paired histories | Mechanism: both arrival orders must materialize the same dated-zero/add-back. Paired email/host counted once. A lineage move transfers, not re-evaluates, this distinction. Companion cases now discriminate unequal host/payment amounts and assert basis/retained evidence. |
| G1 M03 positive covered figure | Outside proposal: a positive past-due balance can be ignored when covered, so later correction sees a different basis than correction-first. New X29 scope request, not silently absorbed in zero-only C10. |
| G2 M04 routes | Holds: current IDs bypass numeric watch, earlier revisions keep ordinary prefilter, linked host halves excluded, rivals reconcile. Companion: C7's nested/top-level/card projection. Outside: several bill ownership collapse T-X4 and later UI/act transport. |
| G2 M05 dates | Mechanism: ordinary W depends on next statement window. C10's bounded correction endpoint changes only the named explicit-date current routes; its 14/35 inclusivity, missing-next fallback and corrected host date are explicit. It does not claim arbitrary host/schedule-history invariance. |
| G2 M06 lifecycle | Holds: actual first-main resolution, then cached candidate plus per-unit refinement; no async persistence in decide. C10 preserves finality conditional on matching. C11 must save actual selection state, not the provisional schedule. |
| G3 M07 tiers | Mechanism: collect full named live or ended/withdrawn group before placement; C5 all matching dates, C6 exact group before amount. Holds: every existing date/conflict/report route; outside X8/X18/X28 cross-tier/pair/conflict issues. |
| G3 M08 producer and anchors | Corrected inference: missing host occurrence does not mean unplaceable; retained allocation keys anchor. No-allocation cases are typed/exported-primitive inputs, not demonstrated complete decide/displace histories. New group cases preserve that provenance and go to scope before being owed. |
| G4 M09 snapshots | Mechanism: cache units+first-main state; normal and leftover share capture. State arrays/changed records are replaced, not mutated by built writes; new P29 checks the load-bearing retained snapshot contract independently. |
| G4 M10 durable census | Companion: v2 context exact key and selection state, canonicalization, decoder and all current readers. Generic store JSON unchanged; new P30 checks the finite state-array population. No built digest/ID mapper/version dispatcher is invented. |
| G4 M11 current replay divergence | Contradiction of prior replay closure: valid generic statement/receipt retains false cached view but records true state and replays Auto as Ask. C11 reconstructs original inputs and exact unit, not stored facts or a coarse fallback. Identity-sensitive tests complement triple comparison. Deployment absence has no bearing on this producer defect. |

The new C10 direction is proposed for scope/gate under D-014; the old lost D-016 is
not reinstated as owner authority. The C11 version/refusal boundary and new group
placement refinements likewise go to scope. The old approach's “no stored context”
and “ties only malformed” assumptions are withdrawn. The new direction is written in
APPROACH and DESIGN; the exact changes for c7 are in CHANGE, without this rationale.

Added competing pairs: statement retention↔correction matching/add-back on host/email/
paired states; statement/evaluation binding update↔cached unit replay; matching group
membership↔anchor selection↔card occurrence projection; earlier-event mutation↔first
actual selection↔leftover evaluation. DESIGN's re-entry cases own both orders or
snapshot points and the terminal engine observations. Positive covered balances (X29)
and older-revision past-due ownership (X30, new source observation) are scope questions,
not permission to expand the mechanism.

Route: new scope triage 10 (original triages 5–9 unavailable, consumption retained), then
c7 impact and the new premise check. The new mechanism has not passed any gate.

## 31. Triage 10 and verification 6 folded; c7 entry

Both returns were saved verbatim and published before this fold. This is a current
2026-12-20 application of their evidence at 7fede55, not recovery of the lost triages.
Triage 10 did not read V6, which returned concurrently; comparison below finds no new
source fact that contradicts or widens a triaged row.

### Every effective new scope row

| ID | Applied disposition and owning obligation |
| --- | --- |
| C4 | fix-now, Slice 3: complete the winning receipt group before placement, preserve sole scheduled placement and every existing tier condition. C18-4g adds several named live/ended+withdrawn and anchor controls. |
| C5 | fix-now, Slice 3: every fitting failure date contributes, including an unplaceable member; undefined endedOn cannot establish all-on-or-before. C18-5g plus the original 5a–5f, preserving X28's tier boundary. |
| C6 | fix-now, Slice 3: exact credit group before amount group; first allocation anchor, full IDs, absent-host key allowed, whole-group unplaceable terminal fallback retained. C18-6e–6i plus 6a–6d. |
| C8 | historical remediation only is unreachable: DF-01 (2026-12-07) gives no externally retained population, and the built fresh guards no longer issue the historical nonunique shape. P2 remains the severity; no migration is added. Fresh guards stay required. |
| X17 | other-layer, still owed at S6's actual writer/replay boundary: format/rules/calendar dispatch, ID/value preservation, and unavailable-version handling. C11 does not pretend this is built. |
| C10 | fix-now, Slice 4: existing zero closure guard plus correction-only matching and separate qualified earlier-zero retention. The formula is the designer's technical choice and must clear impact/gate/pilot. |
| X27 | fix-now with C10: the return must select the earlier payment in both statement orders. One rival pool, inclusive endpoints and the named lifecycle/authority negatives are required. |
| X32 | fix-now with C10: retain zero@T for the payment-settled eligible earlier cycle; unequal host/payment figures distinguish loss. C18-10b and ordinary-watch 10o, representations 10p and eligibility 10q. |
| C11 | fix-now, Slice 2: exact original unit and selection inputs plus pre-unit evaluation state. Producer and decoder switch together to v2; no v1 producer remains while its reader refuses v1. |
| X31 | fix-now with C11: generic-statement/receipt cached false view versus current true view is a supported current-producer divergence. C18-11a and qualifying-amount control; no historical migration premise excuses it. |
| X29 | ticket, T-X29 copied into CHIPS/Non-goals: independent positive past_due admission/retention path. P2 source-derived balance/order defect; any later concrete P1 is not excused by this routing. |
| X30 | ticket, T-X30 copied into CHIPS/Non-goals: independent earlier-revision past_due authority restriction already required by 03:133. No new owner policy or C10 expansion. |

Direction adopted: membership before representative; dated evidence before closure
permission; original selection inputs before replay. These address the already-owed
outcomes in the existing four slices. Adopt all twelve dispositions. No Direction
recommendation was rejected, no owner card remains, and no missing historical ruling
is promoted into authority. C10's endpoint and C11's full selection projection are
technical choices under the mandate for the reasons/alternatives in APPROACH.

### P29 and P30 compared with their decisions

- **P29 → C11 snapshot capture:** V6 enumerates first-main cache fields and normal,
  leftover, refinement, context and replay paths. Its derived copy-on-change invariant
  covers every implemented Change handler, including nested evidence and cycle values.
  This supports holding the selection-state value during the synchronous call. It does
  not support deep freezing, arbitrary later caller mutation, proxies or future handlers.
  C11 relies only on the bounded invariant and proves nonmutation in its pilot. The
  cached candidate's binding value can differ from the latest state, so replacing
  selectionState by a fresh resolution on evaluation state remains disallowed.
- **P30 → C3/C11 normalization and envelope:** V6 independently enumerates 18 state
  paths and 29 v1 context paths, distinguishing six preserved nested membership/evidence
  paths plus two calendar paths from the current permutation visitor. C3 sorts the four
  state membership paths and both calendar lists, retains both evidence sequences, and
  also normalizes verdict reasonCodes at its input boundary. C11 adds the same 18
  state paths under selectionState: 47 typed context paths when it is nonnull. This is
  a proposed type consequence supported by the independent base census; c7 still owes
  the changed producer/reader/consumer consequences. Generic JSON extras do not widen
  the typed permutation promise. The decoder remains explicitly shallow, with named
  envelope improvements only; a cast is not recursive validation.

**V6 NQ1:** the universal proposition that current replay is equivalent for every
supported cached-view history is already disproved by the independent source-derived
G4 M11 trace, saved in RAISE-X31-recovery.md, and checked firsthand by Triage 10 X31.
A qualifying statement amount is its disconfirming control, not proof of the universal.
No further current-source question is needed to decide whether C11 is owed. P29 supplies
the finite update/cache invariant; C11's new equivalence guarantee is proposed, with
c7 consequence research and C18-11a–11f implementation proof, not an existing premise.
Do not describe V6 itself as a replay pass, or the static trace as an executed test.

S10-P1 maps to checked P13/P22/P24 and recovery G1/G2; S10-P2 to P12/P23/P27/P29
and G4; S10-P3 is the already recorded DF-01, not another question for the owner.
All P01–P30 now have current-source answers and dependent-choice comparisons. No
unanswered existing-code premise is being used to clear the design. New guarantees
remain proposed and await the scheduled research/gates.

Route: needs-impact on C3/C4/C5/C6/C10/C11, seventh targeted round. Carried C1/C2/C7/
C8/C9 and all original cases remain. No new mechanism was introduced by this fold; it
reconciles the current draft's seams/acceptance/status with its already written change
set. After impact, reconcile every consumer/outcome/pair, then scoped gate and fresh
closer/freeze. S3 remains NOT READY.

## 32. Open projection premise during c7 reconciliation

The prior B4/P15 disposition said duplicate host occurrence keys were not load-bearing
because canonical ordering makes the engine's first pick deterministic. That does
not by itself establish replay equivalence after a projection removes records.
VERIFICATION-4 P15 and c7f A F01 establish first-global-key lookup at
`src/engine/combine.ts:274–285`; c7 G M23 establishes candidate-bill filtering at
`src/engine/decide.ts:1026–1063`. A direct read confirmed those individual facts.
They challenge the unqualified combination of B4 with C11's preserved filtering;
no failure is claimed from a constructed example yet, and external uniqueness is
not inferred. P31 independently checks the finite reader/projection class before
this existing-code premise can support a gate. The C11 capture mechanism remains
proposed and unchanged pending that answer. This is an additional premise check,
not an extra impact round, and does not re-run the existing replay counterexamples.

All c7 initial reports and c7f A/B are saved. c7f G/C remain in flight. The final
consolidated evidence/consumer/pair fold will incorporate P31 and their returns.

## 33. Consolidated c7 and automatic-follow-up fold

All seven initial groups and four nonempty automatic follow-ups have returned and
are saved verbatim. A/D/E/F initial source verdicts are complete; B/C limits are
named-reference/unbuilt-producer boundaries, G's live-history limits were answered by
c7f G. The follow-up pass is complete; its own A/B/C conditional external requests do
not trigger another automatic round. V7/P31 is applied below. Original missing reports
100–121 remain unavailable; no new report is represented as their recovered copy.

### Every mission, finding and follow-up

Evidence references below are `research/IMPACT-c7-g<group>.md` and
`IMPACT-c7f-g<group>.md` at 7fede55, with exact mission/section names.

| Evidence | Disposition and consequence |
|---|---|
| A M01 fields/keys/ties/rank | Mechanism, C3 Slice 2: normalize membership children before parent-key ties and raw context capture, preserve duplicate/absent shapes and evidence sequences. Holds: unchanged numeric/text primary keys, lazy canonical tie comparisons and rank values. Dependency leaf is placement only; no caution-precedence change. C18-3r/s/t discriminate the omitted nested paths. |
| A M02 entry phases and put_overlay read | Mechanism, C3: direct resolveOwner normalizes event/email/state; applyChanges normalizes before positional reads and after ordered writes. Output sorting alone cannot repair scalar inheritance already selected from raw overlays. Add explicit same-payment correction-overlay input-permutation/control to 3r; do not introduce new overlay policy. |
| A M02 all Change arms, aliases and pairs | Holds/preserved: all changes retain supplied sequence, optionality and copy-on-change. Evidence append is add-once, confirmation first-wins, closure/clear and settled/statement differ by order, create-before-attach and move-before-write differ by order. They are now paired in Contracts and pinned by 3s/statement/lineage cases. No deep-output isolation or idempotent create guarantee. set_hold remains no-op here; future hold application is not protection today. |
| A M03 reader/export/store inventory | Companion: engine/context/order consumers stay in Slice 2. Holds: standalone codecs keep array order, store effects can observe byte reorder; no blanket no-revision claim. Boundary: lower-level exported readers retain their supplied-state contract; only named deciding entry points gain normalization. Outside: production state/digest/card/effect bridge, absent and owed at S6. |
| c7f A F01/F02 | Boundary: finite local field/validator/identity/store behavior answered, actual producer unbuilt. No assumed preprocessing, uniqueness, contentDigest preimage or provisional-ID replacement. Prospective obligations B3/T-X6/T-X17 remain. Global-key projection question becomes P31, not a claim that unknown upstream code protects it. |
| c7f A F03 | Outside observation: no deployed store registered. DF-01 (2026-12-07) independently answers this new repository's retained-payment-decision population; no data or absence claim about earlier BillTap is inferred. No second owner question. |
| B M04 structural/semantic/provenance domains | Holds: usable means USD with defined safe-integer cents at schema boundary, including zero and negative; no positivity/cardinality/source-field coupling is invented. Mechanism C3 chooses by purpose. Repeated preferred meanings keep the existing deterministic tie under T-X7; deterministic does not mean semantically adjudicated. |
| B M05 all purpose selectors and independent identifiers | Mechanism/companion: every scheduled/credit amount reader, receipt financial source/write, correction/report comparison and card/provenance reader uses the contract's proper selector. Preserve statement priority, existing received paid matching, explicit past_due operand and independent confirmation/schedule routes. No borrowed display amount creates/reschedules/allocates/holds money. Cases 3b–3e/3l/3n–3q. |
| B M06 retained money, phases, stores | Holds/preserved: allocation/corrected overlay amounts, pairing, variable settlement, currentness, pending exclusions and ordered local state transitions are distinct operands. No change to combined arithmetic or store writes; tests observe final proposals/combined results. Missing past_due's existing `0 > after` can be true for negative retained payments: preserve the existing path, do not assert it is universally false or add positivity refusal. |
| c7f B F-B1 X7 label | Boundary of blind attribution: X7 is this repair ledger's identifier, not a code symbol or enforcement rule. SCOPE 4 and CHIPS T-X7 supply its designer-side authority; B independently enumerates the full accepted amount/provenance shape. The design depends on that behavior, not on finding the ticket label in source. No repeat research or candidate exposure is required. |
| c7f B F-B2 extractor | Outside built source: the qualified due→scheduled fallback contract is specified, but no extractor emits it here. FEAT-002/S6 must implement the scheduled-meaning/provenance operand. C3 does not claim current parser correctness and must not preserve an unconstrained engine due fallback as though it were that producer. |
| C M07 predicates/number/report matrix | Holds/preserved: all T0–T5 lifecycle, numeric, ±5-day/watch, exact-number/conflict and placement tests remain except the named group collection. Report numbers equal bypass amount/date at their branch; unequal defined numbers block fallback; one/both absent permit existing amount/date tests. A report has no attempt ID. |
| C M08 full exits, anchors and observers | Mechanism C4/C7: determine tier membership before anchor; retain all identities, including unplaceable non-anchor members; retained host-absent keys can anchor. Sole live scheduled placement unchanged. Group Ask adds no money writes; null candidate still changes higher ownership count exactly as current. All Ask variants/global guards/card candidates are retained; picker offered keys stay distinct from payment union. |
| C M09 every date / report combinations | Mechanism C5: all fitting attempt/report dates, including absent endedOn and unplaceable members, determine before/after. C18-5a–5g preserve T3b number route with T3 amount peers, no invented report identity or double-counted payment. Holds: kept_as_evidence emits no attach/change/effect/card. X28 cross-tier priority remains outside. |
| C M10 lifecycle/retry/exception boundary | Holds/preserved: accepted/scheduled/ended/withdrawn, reverse/suspend/move and number learning change the next as-of group. applyChanges alone does not implement application retry identity. Sole scheduled confirmation on a host-absent key can hit the existing missing-CycleState throw when variable-settlement needs a setter; the new group Ask paths add no such setter. Preserve that explicit primitive boundary; do not silently require current-host presence for every retained anchor or add a new refusal. |
| C M10 permutation wording vs A M01/M02 | Contradiction bounded: C's broad reordered-array wording is not evidence for universal nested invariance; A independently enumerates current nested counterexamples and positional overlay overwrite. Use C only for its enumerated relation/lifecycle families. C3 covers the actual unordered-input class; operation/evidence sequences stay fixed. |
| c7f C F-C-01 C18-5f label | Boundary of blind attribution: the case is in DESIGN Contracts, not implemented in 7fede55 (Slice 3 unbuilt). Parent maps its explicit C1/C2, Oct8/10/14, amount and failed-attempt literals to C/c7f C's complete predicate partition. All equality/conflict/missing-number routes and consumers are independently answered. The case's expected revised outcome is design judgment, not a fact a blind researcher should infer from withheld design. No further label lookup. |
| D M11/M12 accepted groups and anchor | Mechanism C6/C7: complete accepted exact-number group first, else amount/watch group; first last-held anchor with all member IDs. Accepted source, revision, pairing and current-host presence are not new filters. Preserve conflicting-number amount behavior, exact number outside watch, host fallback and T-X8/T-X18 boundaries. Cases 6a–6i/7c. |
| D M12 higher-level cardinality and effects | Holds/preserved: multiple payment members within one candidate can Ask; multiple nonnull binding interpretations (even one bill/home-only competitor) still neutralize credit matchesPayment and Ignore. No new two_bills credit picker. Credit Ask/Ignore remain no-change/no-effect; action transport unbuilt. Add this discriminating 6i control, not an unsolicited behavior repair. |
| D M13 lifecycle and interruption | Holds/ordered: a new accepted payment, number learning, reschedule, allocation move/end or host disappearance changes a later credit's group. Both orders now show distinct valid as-of results rather than a blank reverse direction. Credit itself leaves state unchanged; S6 must handle stale card answers and persistence. |
| E M14 formula/input population | Holds: ordinary W, statement override, next due/key including canceled, monthly/nonmonthly rounding, 14/35 inclusive bounds, corrected host date/amount, latest-counted and missing-context behavior enumerated. Mechanism C10a supplies only the correction-specific union endpoint; no stored deadline or host field. |
| E M15 every route and consumer | Companion C10a Slice 4: exact current failed/returned payment-date went-out/host routes use the helper and one rival pool. Holds: identifier priority, earlier-revision prefilter, same-email hypothetical, cancelled, never-out, report/credit/receipt/schedule watches, paired count-once, authority/probation/finality and card projection. Cases 10r/s and existing correction regressions. |
| E M16 D-014 and prefixes | Mechanism confirmed: statement can shorten ordinary W; after a return latest counted may change again. Proposed range ensures the owed dated pair, not universal host-history invariance. Wider matching alone does not restore lost zero evidence; C10b is independently required. Both dated orders and the Oct23 retention-only control remain; no unbuilt reevaluation actor assumed. |
| F M17 gates/evidence versus closure | Mechanism C10b: separately retain qualified dated zero for payment-settled eligible earlier cycles, without expanding closure/card/hold authority. Holds: exact existing statement qualification and own-candidate certainty/agreement, earlier canceled/redaction/closure/freshness/date conditions; statement_balance stays excluded from the new path. Statement facts have no standalone probation gate; do not invent one for statements from the correction gate. |
| F M18 writers/consumers | Companion C9/C10: assertion, closure, clear, apply_statement and unclose flow through existing reducer/combined arithmetic. Existing simultaneous closure/assertion precedence means new retention cannot hide under an old closure. Every affected figure/window/settlement/card/hold consumer is in Contracts. Generic store changes remain absent. |
| F M19 both orders/retries | Mechanism C10b plus original hypothetical-zero closure test. Distinguish host, email and paired transfer; unequal host/payment amounts detect evidence loss. No-return writes evidence only; exact retry no new figure; equal conflict stays T-X15. C9 own expected/minimum/date remains even when balance is unchanged (9h). Positive-covered admission is still T-X29. |
| G M20 execution, caches, primary | Mechanism C11: preserve actual first-main selection state, all cached candidate/view/primary distinctions, both normal and leftover paths; V6 copy-on-change supports retaining value during synchronous call. Never capture provisional starting state or assume a primary always executes first. |
| G M21 exact shapes/version/codec | Companion C11: v2 producer/reader/decoder move together, 14 keys and nullable selectionState; exact shallow envelope and facts domains only. Generic Decision JSON remains generic; {} fixtures remain. Historical v1 layouts and decoder differences are evidence, not a retained population; T-X17 future version dispatch remains unbuilt. |
| G M22/M23 identity, serialization and projection | Mechanism C11 exact key+nullable-kind with original resolver inputs, no first-kind/coarse owner/placeholder fallback. Compare internal identities plus public triple and raw/codec bytes. Holds: full focal interpretations and related-event closure; P31 independently challenges record bill filtering, which remains open below. All selectionState arrays get C3 census/sequence handling. |
| c7f G G-F1 | Observed live decide output: a scheduled amount change switches fresh selected binding A→B while public credit triple stays equal. C11 keeps original identity without changing forward scheduling; 11e explicitly uses this case. This is not deployed issuance evidence. |
| c7f G G-F2 | Observed live-output delayed primary returned, primary statement and past_due enter placeholder fallback; returned and past_due change public rule, statement hides empty occurrence behind equal triple. 11b/c/d/e now include all three normal/tail routes and compare owner/occurrence/refs as well as rule/facts. The two precedence rules are preserved; changing forward order to avoid these histories is not the replay repair. |

### P31 compared with B4 and C11

V7 independently enumerates all record joins, including global attempt Map versus
first-ID reads, all-allocation attempt joins, global occurrence/cycle keys, overlay
payment IDs, pending occurrence keys and hypothetical state updates. Related
otherEvents is closed by construction; complete current-event interpretations and
same-bill records survive. This answers that finite part of the premise.

The returned conditional invariant requires identity and association coherence across
records/host bills and reserved provisional IDs. Those are not all enforced by the
public typed or decoded input boundary. A faithful store snapshot excludes equal
attempt keys, but it does not establish host key/payment identity or both allocation
endpoints; existing scope prose cannot be promoted into runtime validation. DF-01
cannot excuse a current accepted-input producer path. Source-derived interference
examples are not executed failures or observed deployment records.

**Contradiction with the previous basis:** deterministic full-state selection does not
imply invariant selection after bill filtering. Withdraw B4's unqualified
“not load-bearing” statement for replay. C11 remains open at its record projection,
without weakening R5 or inventing a caller uniqueness guard. SCOPE request C11 is
sent on this new V7 evidence; the architect weighs whether the owed current repair
needs a different capture boundary or a supported existing contract settles it.
No scope disposition or additional host implementation is preselected.

### Inventory comparison, pair completion and route

Every c7 outcome writer/holder maps to Contracts' updated outcome table and both-order
matrix. New details not explicit in the prior inventory are A's pre-write overlay
selection and noncommuting optional-field operations, D's interpretation-count
neutralization, C's missing-cycle setter boundary, and G's delayed primaries. The
related-event omission proof is gained; record omission remains open. No durable
publisher/resource holder exists inside the synchronous engine; the missing S6 commit,
card hydration/action, digest/ID mapper and effect publication are obligations, not
fences. There is no justification to spend additional research on labels or ask the
owner to guess a producer contract.

The footprint is a bounded proof/inventory completion for C3/C4–C7/C10 and new live
C11 acceptance witnesses. No mechanism is changed by those additions. P31 changes a
load-bearing dependency judgment and is triaged before choosing a new capture surface;
if that surface changes it takes impact research. Existing four-slice ownership and
all original cases survive. Route: apply SCOPE C11, then follow that result; the scoped
gate/fresh closer/freeze still precede implementation. NOT READY.

## 34. Triage 11 and the C11 record boundary

**Decision.** Apply the architect's fix-now row and take its non-lossy capture
direction. R5 requires historical reconstruction. The earlier P31 counterargument
stands. Canonical ordering preserves order within the supplied population, but a
first matching key or last Map insertion may disappear if its own bill is dropped.
A second host payment sharing an id can admit a foreign overlay even when every
store row has a distinct id (VERIFICATION-7, finite map and interference example 1,
combine.ts:333). A faithful per-kind store table prevents duplicate stored attempts
but does not prove host identity or the other joins. These cases are derived, not
claims about deployed data. The cache divergence cases remain independently owed.

**Basis.** P31 remains partial about the outside producer. Neither the accepted
input population nor any global identity lookup will change. Stop relying on
non-interference of records removed by bill. Preserve all eight typed families as
supplied, respecting optional absence, at the two existing points. Thus each
hypothetical correction sees the same arguments as forward evaluation, including
global lookup competitors. Replay of a later unit starts with its own actual state
after prior changes, without re-executing the earlier writes. No collision-free
provisional namespace becomes an assumption. The derived event filter survives:
the only other claims candidatesOf sees are selected via views on a focal bill
(owner.ts:88–100, V7 related-event argument). Use the union across both states
for the other interpretations only. P29/V6 covers cached state stability and
P30/V6 the typed census. No premise about a deployed record population is added.

**Minimum data and alternatives.** The scope is the EngineState already passed
for this email, bounded by the invocation, never a read of the user's store. The
writer projects exactly the declared state containers, separate from the email
and observation. It does not copy a DecideInput wholesale. Related-event filtering
still limits other claims. This can store more on the device per proposal.
A reachability filter would have to preserve duplicate first/last reads, historical
absent keys, both allocation endpoints and hypothetical changes through every
join in V7. No such filter is established. A new input refusal would shrink
the existing population. Neither is used. No global identity redesign, second
storage policy, new host requirement, or expansion of the engine's source reads.

**Transfer.** C11 still owns X31, current F5 reconstruction, exact unit selection,
all normal/tail paths, C18-11a–f with complete-state equality, both negative
and positive decoder cases, every C3 permutation and the existing codec contract.
New checks 11g–i cover P31 and the data cost. The old record-filter assumption
is retired, not the unrelated-event control. T-X17 and the separate S6 obligation
to supply only the appropriate per-invocation data and preserve its original
identities remain external. The change is a mechanism revision within R5.
Impact round c8 is due before the scoped gate. No new gate has passed.

## 35. C11 capture impact, c8

All six missions returned complete at 7fede55. All four follow-up files have no
missions. These are source traces of the existing implementation. The v2 proposal
has no execution result yet. Each reference below is to research/IMPACT-c8-gN.md.

| Mission and disposition | Independent result and effect on the plan |
| --- | --- |
| g1 M01, companion in Slice 2 | The provisional schedule can disagree with the first actual event resolution. The live cache can survive changes across other units, normal misses, hits and the tail. Only an actual unit produces a context. Keep the resolved candidates, view and primary with the original cache. Preserve evaluation before the unit's own changes, including in the tail. C18-11a–h exercise both instants. |
| g1 M02, holds and boundary | The complete local writer table covers all actual Change alternatives, simulated states and their later readers. Existing updates produce new state values. No mutable store writer owns that cache. Use the same input at each simulated operation and retain prior provisional IDs without applying the prior proposal again. Incoming host, bindings, pending and failure reports have no extra application producer here. C3 still governs ordered changes and purity. |
| g2 M03, companion in Slice 2 | Retain the entire typed state, all nested lists and duplicate rows after C3. Preserve optional reportedFailures absence versus an empty array, and leave evidence sequences ordered. Re-canonicalization, copies, sorting, equality, JSON and codec passes all contribute to work. Add the cost observations below to 11i. |
| g2 M04, holds | Focal binding IDs select bills across both snapshots. All views on those bills select binding IDs across both snapshots for other interpretations. This is membership, independent of revision or status, and does not expand transitively. Preserve duplicates and all focal interpretations, omit empty other events. An unscoped payment-key reader needs more state but does not read additional events. |
| g3 M05, companion in Slice 2 | An owner-keyed single-bill, several-cycle unit can carry a nonnull kind. Forward refinement can differ from the outer owner. Kind, coarse binding and the current fallback cannot distinguish all candidates. Use the cached eventKey AND nullable claimKind, with exact cardinality one. Assert actual subject, payment and occurrence on internal reconstruction even where the public triple agrees. |
| g4 M06, companion and boundary | The present producer writes v1 with 13 context keys. Historical v1 shapes, the 14 fields in past_due facts and StoreMeta version are separate. Generic JSON accepts even an empty object and cannot validate engine semantics. Change producer, decoder and replay together, reject other versions before use and retain the shallow, exact v2 boundary in C11. No generic codec or store migration. S6 still owes application version dispatch and durable identifiers. |

### Comparison, pairs and cost

The earlier seam and operation tables already cover entry points, the cache, ordered
and hypothetical updates, related events, the record codec and the store. The new
detail is the repeated observation of Decision.inputs through working-map reads,
index parsing, effects.changedFields, full text write suppression and replacement
map commit (g4, State changes and repeated serialization). These refine the existing
generic store holder. They add no producer of selection, payment or outcome.

- Capture versus any earlier state change, in either order, retains exactly the
  state on its side of that change. Later changes cannot mutate earlier captures.
  Selection and evaluation may see different states. Simulation never commits.
- Put then get/list/index on a working key sees the replacement. The reverse sees
  the prior value or absence. Consecutive writes in reverse order leave the other
  last value. At finalization, field comparison and identical-text suppression
  observe the original and final values. Neither operation selects a replay unit.
  A read before or after memory commit sees the respective map. Failure before
  commit leaves the prior map. No evidence of durable host crash recovery follows.
- Decoding before versus after a valid generic JSON round trip must give the same
  typed replay input. Preserve arrays in codec order. Canonical state comparison
  uses stable key order. Raw JSON equality for array permutation tests holds object
  construction fixed. JSON.stringify by itself is sensitive to key insertion order.
- Per unit, serialized context bytes equal the bytes of all other fields and
  framing plus evaluation-state JSON bytes and either four bytes for null or
  selection-state JSON bytes. Sum over units, even for repeated snapshots.
  The full envelope, outer record and transaction may each add work or bytes.
  Report those measured stages separately where exercised. Include repeated
  canonicalization and equality work. No source-proven native or deployed cap
  follows from the absence of a local limit. No truncation or new refusal.

P31 remains partial on actual producer coherence but that guarantee is unused.
The separate event predicate is supported. P01–P30 keep their comparisons.
No new contract premise, scope decision, changed reader population beyond C11,
or product choice was found. The approach differs from gate 1 as recorded in
APPROACH.md. Route the folded amendment to the scoped gate.

## 36. Scoped architecture gate and plan checks

Dispatch 149 on 1640f4d returned (a) fits-as-is. The first 25 entries address
the source and authority used in the amended approach. Entry 26 is unverified.
Reconstruction and cost are claims to test in Slice 2, never existing guarantees.
Neither the gate nor the seven earlier cycles authorize the amended build.

- Ownership and scope. C1/C2 stay with the closed first slice, including mark
  history. Slice 2 owns C3, C8, C11 and both C7 external raises. Slice 3 owns
  C4–C7 through final identities, cards and no-write branches. Slice 4 owns
  C9/C10 including X27/X32. The assignment, re-entry cases and individual
  acceptance lists retain the previous cases and transfer the replay population
  proofs to 11a–i. Tickets, DF-01's narrow historical exclusion and S6's actual
  responsibilities remain in Non-goals and Basis. C1-7/X21 stays SCOPE 4,
  X29/X30 and historical C8 stay SCOPE 10, all on 7fede55. No new evidence on
  those exclusions. Current C8 guards and X31 remain owed. No due closure check.
- Inventory. Checked the seam census, consumer table and both orders of competing
  operations against §§29–35. The latest generic map, index, effects and text
  observers and their order are explicit in Contracts and Verified Safe. No
  application transition is implemented. Prefix, failure and restart obligations
  stop at pure return and the existing generic boundary. Generic JSON, engine
  decoding, version refusal and reload tests stay distinct. No unassigned
  holder, admission path, operation or future-only dependency is treated as built.
- Proof. The semantic amount controls distinguish a stable wrong result, the
  complete group cases separate membership from placement, and the unequal
  amounts and inside-window control separate retention from extended matching.
  Probe acceptance includes positive and negative final consumers, exact
  reconstruction after codecs and refusals before evaluation, ordered state
  transitions, deep-frozen inputs and repeat delivery. Implementation pilots
  must return to design on a contradiction. P01–P30 retain §§29–31, P31's
  unresolved producer guarantee is unnecessary for the full-state mechanism.
- Prefix challenge. A same-kind unit can retain the same public triple while
  swapping the payment after an earlier write. Neither sorting nor recording
  the winning binding is enough. The first-main cache and subsequent pre-unit
  evaluation retain the distinct input populations before exact key matching.
  C18-11b–h inspect identities after the real transport round trip. All three
  engine format paths change together in Slice 2. Later slices preserve the
  contract by reusing the same resolvers on both paths. The full proposal
  must pass on each prefix. No new surface outside CHANGE.md.

A new closer must judge the rendered candidate independently.

## 37. C8 review and freeze

Good as is, dispatch 150. No material raises, evidence gaps or requested amendments.
The unchanged candidate passes the §36 plan checks. No other closure is due. The
ledger-supported exclusions are still grounded on the unchanged 7fede55 state.
P01–P30 keep their recorded comparisons and P31's external guarantee is unused.
No pilot has been counted as executed. The new render matched the reviewed bytes,
both source audits and reference hashes matched, and the final handoff body matched.
APPROVAL.yaml records the digest and both audits. The standing mandate gives
conditional build authority. The owner did not review this amendment.

### Settled without the owner

No question received the formal settled disposition. Ordinary design choices and
the scoped recommendations remain documented in the approach and scope ledger.

## Re-entry 2, C9-1 contradiction before disposition

C10b expressly requires an evidence-only write for the synthetic S-14 August occurrence. The exact multiset in the preserved example and the phrase “August untouched” rule it out. Both claims cannot hold. Unchanged money and unchanged state are different obligations. D-014 and the earlier-cycle evidence mechanism require the state change. An age cap or a requirement that CycleState already exist would invent a restriction. The correction endpoint in C10a does not govern evidence retention. This is a conflict within acceptance for P-8, not a new explanation of the defect.

## C10-1, P-4 split-payment coverage

Before disposition, C7's single anchor per attempt conflicts with R4 for a question that can correct the whole attempt. A single last-held key is appropriate for placement. It cannot describe all effects of a correction. C7's inclusion of every named payment does not imply inclusion of every occurrence of one payment. c7 C M08 distinguishes the identities and records the reversal of each unreversed allocation. The independent repair 3 split probe also distinguishes a correction affecting both from a refund question making no writes. It did not establish a working action handler or the set of cycles a refund answer can actually mutate. The DD-23 question stamp rule and S6 boundary remain as recorded. This does not contradict the existence of a current contract. It shows a missing member of the proposed occurrence union.

## 38. C10-1, c9 and P32

| Evidence at 7fede55 | Effect on the candidate |
| --- | --- |
| M01, M02 (c9 G1) list the question types and distinguish the placement key, an allocation key, a named attempt and an option. Simultaneous live splits are admitted by the typed state and generic allocation operation. | Triage 12 applies. R4 includes these supplied states, even though a deployed split history or a high-level originator was not observed. Keep the C7a question union at the engine producer, with C2 placement unchanged. |
| M03 (G2) traverses the pure card return, simulated state and generic store. M03-F1 reaches a declaration-only boundary for issuance and answers. | No current application action is evidence of safety or of an actual stale commit. C7a needs only the returned question contract. Persisting and recovering the members, checking revisions and host fingerprints, re-decision and applying answers remain S6 proof. No earlier BillTap code or new deployment fact is needed. |
| M04, M05 (G3) enumerate transitions and evaluation snapshots. An actual correction reverses the attempt's unreversed allocations. Later units see that change, even though the engine did not commit revisions. | Only the current evaluation prefix supplies allocation keys. Preserve the cached selection and full C11 replay state. Test secondary-only changes with anchor held constant, a later same-call question and independent prior-record controls. Do not use a revision increase as an engine membership predicate. |
| Verification 8, P32 answered. A matching attempt string joins allocations before representation as a record reference. Reversal tests only the absence of reversedAt. Merged and suspended records can still be reversed. Last-held and counted rows follow different rules. | Supports C7a's additional set. Do not derive it from combined rows, parse rendered IDs, assume permanent-ID mapping, or infer a host requirement. Deduplicate keys after collecting all matches. Keep original amount, owner and action semantics. P32 identifies no further unasked question. No reliance on an absent adapter. |

The independent verifier and the three groups agree within their boundaries. The pinned context format is v1. C11's v2 reconstruction and the current prefix contract are proposed obligations under this review, separately tested in the item build. No statement rule, host behavior or identity policy is added here. P01–P31 retain the comparisons in §§29–37. C7a has no new rollout population or durable shape. The change widens keys per question, which can increase comparisons and later revision stamps. A single representative, a live-only filter and unfiltered history each give a different, incorrect result on the cases in C18-7g–7i.

## 39. Gate 159, P-4 host target

The C7a list enumerates allocations but omits the separate overlay target reached from an attempt. The gate's synthetic probe at 7fede55 names the November attempt alone while trusted correction also affects October. V8 P32 and c9 G1 M02 identify the operation. C7a is insufficient for R4 on that state. The proof must walk from each actually modified identity back to every supplied host occurrence that consumes it. A different placement may also change the implicit pairing path. Treat current joins and eligibility as evidence questions. A question's coverage does not change whether it may be answered, or which payments its answer names.

## 40. C7b after the impact and premise comparison

Gate 159's two omissions derive from one writer and reader pair missing from the old projection. Compare the c10 inventories with §39 and the existing replay and question contracts.

| Evidence | Disposition and direction |
| --- | --- |
| G1 M01. One host payment ID can appear in more than one occurrence. The question can name the attempt alone. Stamps and an attempt identity are different records. | Mechanism. No one-to-one or bill locality premise is available or needed. Project every host occurrence listing an explicit user ID or a partner ID. Preserve the named lists without mixing namespaces. |
| G1 M02 and P33. The resolver tests the correction population at bill scope. The writer consumes one explicit link or an occurrence-local map result. Overlay membership is by payment ID. | Mechanism. Use precisely the correction lookup including precedence and eligibility. Scan the possible pair keys independently of the anchor for question coverage. The only implicit map entries come from cycleFacts email rows, which require an allocation on that key. Each result projects to all its supplied host rows. The selected correction still uses its own single placement. |
| G1 M03. New attempts, allocations, overlays and reversals can be visible to a later question in the same call. | Holds. Compare the output just before the current proposal's changes with the earlier-proposal prefix. Preserve C11 selection history and evaluation reconstruction separately. Re-run the full proposal path because the public replay triple alone cannot observe coverage. The pinned v1 filter cannot prove the proposed v2 contract. |
| G2 M04 enumerates all built card producers, including displacement, several owners, statement cards and payment rows. | Companion, repair 3. Question identity joins occur at the existing question projection. Preserve option-derived picker coverage and non-question cases. No added resolver or financial operation. A stored link without an allocation on its host key is the new regression. |
| G2 M05 and M06. Generic record and revision machinery can observe changed content. Existing sources permit producing narrower lists. There is no application implementation here establishing that a token has been issued or can be answered. | Boundary. Preserve exact keys on return. X24 and B3 remain owed at S6. Require tests of the kind-specific token, stamps, supersession, re-decision, actual writes, old-list handling and presentation there. The older DD-23 wording versus the detailed finalizer rule needs checking at the application boundary. S3 never re-stamps, authorizes or retires a card. No assumption about a shipped store or migration. |

P33 answered in verification 9. Explicit link before lookup, first matching record and canonical evaluation order, per-key map result with competing and excluded rows, unqualified overlay lookup and all repeated host rows agree with the c10 research. Preserve map behavior even when the cycle input and the correction use different internal lookups on repeated records. Project only the IDs that those rules actually return. Current combination effects from ended rows on a last-held key already have C7a coverage. A literal entry with the same spelling as an attempt gains no status by spelling alone. No additional question was reported. P01–P32 keep their prior comparisons.

The new competing reads are link/overlay versus coverage and identity selection versus payer placement. A prior write in the prefix changes the projection, a later one cannot retroactively do so. A permutation leaves canonical state and the key set unchanged. A secondary split alone can change a pair. Repeated or absent host members alter only their own contribution. These pairings share the existing C11 prefix boundary and C7 question writer. No new stores, writers, financial outcomes, policy, refusal or fixed version promise. The direction changes the C7a selector, so the amended rule and both gate discriminators return to scoped review.

F01 and F02, c10 follow-up. The authorized roots contain the pure proposal and generic persistence mechanisms, not an executable S6 action path or an issued population. Synthetic fixtures serve only as contract examples. Report this boundary in the build, require the before/after tests in S6 and keep DF-01 limited to its stated repository. No future consumer, issued population or assumption of their absence is a premise of the S3 change. Neither question requires a new engine research round.

## 41. Scoped architecture review and full plan checks

The independent gate on the C7b approach returned fits-as-is. Gate 159's incomplete direction is superseded for both missing elements. This is architecture clearance only. Compare §§36 and 38–40. No changed ownership or open in-engine premises. The only new projection reads reuse the evaluation prefix and existing pairing results. Costs and target completeness remain proof obligations.

1. C1/C2 keep their lineage, mark history and deterministic placement cases. C3/C8/C11 preserve membership, semantic amounts, input refusal and selection/evaluation identities across transport. Their statements about a full context are obligations on the candidate, not assumptions about 7fede55.
2. C4–C7b keep group selection, amounts, anchors, payment references and picker choices separate from target keys. The writer and consumer census and precedence cases in §40 cover explicit links, per-key inference and payment-ID-only overlays. Preserve correction authority and direction-specific trust. Repair 3 needs renewed proof and review including C18-7g–l.
3. C9/C10 stay with repair 4. C9-1 replaces only the contradictory no-evidence case in S-14 with the C18-10t retained-zero check, under independent scenario review. All other historical observations survive. C9/C10 and the first three repairs still require shared-prefix integration evidence.
4. The generic record boundary is unchanged. All later-only seams including recovery, issuance, token handling and stale-answer tests remain unbuilt and assigned to S6. No historical producer guarantees inferred. DF-01 and prior scope exclusions retain their exact bounds. No additional change, pilot substituted for evidence or due closure check. Every owed acceptance path and negative control remains assigned.

The independent closer must assess the complete rendered candidate.

## 42. C11 fold and freeze

C11 returned good-as-is. No material raise, closure check or new footprint. The checks of §41 stand. The source comparison covers the pinned application revision and all the parent design digests, and the same review rendering reproduced the exact closing bytes. The implementation handoff body matches. P01–P33 and the already recorded boundaries stand. No application behavior, S6 integration or deployed population inferred. No change to the previous list of questions settled without the owner in §37 or the owner decisions recorded since. The build must work against the actual item source and satisfy every acceptance check again, including the independent supplements.

## 43. C12-1 re-grounded on round v12

Sources: `research/REPORT-v12-g1.md` to `-g4.md` at baa5d7c, C12.external.md, Triage 13. Contradiction first: §§31 to 42 treated the date bounds a correction reads as facts of the schedule. They are not. They read the current projection of payments, and a correction changes that projection. The C10a contract is insufficient, and so is the unchanged "ordinary" watch beside it.

**What goes wrong.** Three inputs of correction matching are recomputed from payments that still count:

| Input | Changed by an earlier correction | Evidence |
| --- | --- | --- |
| C10a's floor, the latest counted paid date on K | the ended payment leaves the counted set | g1 M02, g2 M06 runs B and D; RAISE-C12-1 |
| The ordinary opening of the next cycle, raised by K's latest paid date only while K is settled | the first correction unsettles K | g1 M01-S2, g2 M06 run E. This reaches sent-dated returns, cancellations and earlier-revision senders, which use only the ordinary watch |
| The cycle an attempt's last allocation names, and the inferred host-email pairs that exclude a host entry | ending a split attempt changes the last-held key and dissolves a pair on a secondary cycle | g1 M01-S1 and M03; designer's sweep below |

So C12-1 is one member of a class: **the reach of one correction depends on which other corrections were already applied**. RAISE's host example is the narrowest member.

**What should happen, on whose authority.** 03:21, arrival order never decides what happened to the money. 03:140 and 03:155 raise the next window to the day after the previous cycle's *paid mark*, and run the watch from a *paid mark*. A failure is dated and final (03:16, 03:157), and it does not unmake the date on which the payment was marked paid. The texts give no rule for how two corrections interact (g4 M13, silences 1 and 2), and no text says a paid mark stops being one when its payment later fails.

**What must change.** For deciding which payment a correction reaches, read each payment that went out as it was paid. This is the principle NOTES A22 already applies to the target ("matched as it was before it ended"). It now applies to the other payments the date bounds read.

**What must be preserved.** The first correction on a state with no ended payment gives exactly today's result, so the accepted S-77 rows and the single-return case stand. Money, coverage, closure and add-back still read the current state.

**Alternatives.**
- *Floor from every retained paid date (C10a only).* Fixes the primary case. Leaves sent-dated, cancelled and earlier-revision corrections order-dependent (run E), and an inferred pair with two dates changes the floor when it ends.
- *Payments counted as of the correction's effective date.* Fails when the other payment ended earlier but its return is read later (disposition's after-B-effective-end control): the first evaluation cannot know that end.
- *Always allow 35 days.* Order-free, but contradicts the watch 03:155 states and the S-77 exclusions, and makes consecutive equal monthly payments rivals.
- *Store a deadline.* A new durable field and version, and the value would still depend on what was known when it was written.
- *Re-decide earlier corrections.* No such path exists (g2 M09), and it belongs to S6.

**Designer's experiment, not a clearance.** A throwaway patch of the candidate in a disposable copy passed the 801 engine tests and gave one balance per case in the 20 saved histories: 20000 everywhere except the return after every endpoint, 10000 in both orders. A synthetic sweep (`../evidence/v12/order-sweep.cjs`) applied two or three corrections in every order. At baa5d7c 135 of 6000 distinct-amount cases ended with different money. With the candidate none of 24000 distinct-amount and none of 24000 equal-amount cases did. In 24000 split-allocation cases 60 still did, all with a statement closure (below). Observed, not enumerated.

**Discoveries outside the mechanism.**
- D1. When a split payment is returned, only the anchor cycle's closure is lifted. Its other cycle can stay closed as nothing due with money owed. Pre-existing, not a date bound, sent to triage as X33.
- D2. A paired host entry is excluded from the amount route even when only its own date fits (g1 M01-S1). Same result in every order: a question or an alert, never a silent payment change. X34.
- D3. A changed bound function under context version 2 replays an older stored decision differently (g2 M10). DF-01 (2026-12-07): none stored. This is Triage 10's X17 and stays with S6.
- D4. `context/CONTRACTS.md` 81-82 says each decision stores the deadlines it computed. The engine stores inputs and recomputes. Reconcile at S3 close.

**Follow-ups.** All four FOLLOWUP files ask about writers and persistence that no code here has. Sent once as one assignment with the four files as written, a recorded economy on the one-per-file rule.

### Premises and the decisions they carry

| Premise | Decision |
| --- | --- |
| P34 | the as-paid reading can be derived from retained records alone |
| P35 | the reading undoes exactly what a correction wrote, and nothing a move or reschedule wrote |
| P36 | the changed reads are the only ones where another payment's end alters a correction's reach |
| P37 | the first correction on a state without ended payments is unchanged |

## 44. Round c11, V10, the v12 follow-up and Triage 14

Applied first: Triage 14. C10c is fix-now in C10a and Slice 4. X33 is unreachable: `exposure: none held (DF-01, 2026-12-07)`, severity it would have P1, Non-goals, with one line added to T-X11 and to the CONTRACTS obligations. Direction taken in full: the rule's wording; the limit that reach does not depend on endings but does depend on which payments are known; the credit watch left on the current state; C10c listed with B2 at close. Read 4 (inferred pairs) is dropped on its counsel. The sweep without it shows no money difference in 24000 distinct and equal-amount cases, and its two negative cases show harm.

| Evidence | Disposition |
| --- | --- |
| V10 P34, P35, IMPACT-c11-g2 M05 to M08: an ended attempt keeps amount, date, source, keys and marks. The correction gives all it reverses one instant, but an earlier reschedule can share or hold the latest instant | holds, with a boundary. A reschedule only reverses while the source is `scheduled`. An attempt it leaves unplaced that is then cancelled keeps source `scheduled` and is not restored. One upgraded by a receipt gets a new live allocation, whose reversal is the later one under B3. A shared instant within one call needs a schedule and a correction of one attempt in one email in the tail position (V10 P35), and the attempt is then still source `scheduled`. |
| V10 P36: nine reads change when another payment ends | 3, 4 and 7 (the end dates, including a suspended payment that unblocks settling) are mechanism, C10c. 5 (the key) is C10c. 6 is dropped as above; it differs only for a split payment (X33). 1 and 2 are identifier and cancellation precedence, R3 and NOTES A21, kept. 8 is the same-email receipt's placement, outside: the receipt's cycle is a new payment's (03:142). 9 is the cycle reported when nothing ties: no money, kept. |
| V10 P37 and IMPACT-c11-g4 M16: no test ties one payment by amount while another is ended | the new acceptance cases supply it. No existing expectation moves under C10c. |
| IMPACT-c11-g3 D11 and M13: a receipt read after its return uses a shorter end than the return read after its receipt | **mechanism. New C10d.** This repair's own C10a broke the parity NOTES A23 (3) states, so the obligation is the repair's. Sent to triage because the frozen text excludes it. |
| IMPACT-c11-g4 M13 sets 1 to 3: equal payments whose receipts arrive after corrections are asked about, or tied to another equal payment | outside: which payments are known (Triage 14's limit), receipt placement and equal-amount ambiguity. No writer of a later re-decision exists here (S6). |
| IMPACT-c11-g3 1b, g2: a host row removed after its payment failed loses the add-back | outside: a changed host read, pre-existing. X36 ticket. |
| IMPACT-c11-g1 M01 and REPORT-v12-g1 S1: a paired entry hides from a correction its twin cannot take | X34 ticket, unchanged by C10c or C10d. |
| REPORT-v12f P6: a restating notice does not refresh `noticeSentAt`, so three notices end at $80 or $100 by order | outside this repair (schedules). X37 ticket. |
| REPORT-v12f P7: overlay ids sort as text, `:10` before `:9` | outside: two overlays with corrected amounts have no producer here. Added to T-X11's id obligations for S6. |
| M14 and M15: replay recomputes, no rules version; owner cached earlier than facts | holds. X17 at S6. C10c and C10d read whichever state `resolveCorrection` and `resolveReceived` are given, so replay reads the same one. |

Compared with §43's inventory, impact research alone found D11, read 7 and the restating notice. The c11 FOLLOWUP files repeat the v12 follow-ups' questions about unbuilt writers, which REPORT-v12f answered as stated absences or left to S6. No second pass is sent.

Triage 15 applied: C10d is fix-now in C10a and Slice 4. Direction taken in full: the rule at its scope, the missing sender revision added to B3, the changed S-77 mode named, C10d listed with B2. It withdraws Triage 14's line about the same-email receipt watch, which decides money. C10d was not an entry when c11's missions were written. Its site, both callers and every other reader of the same fact are nevertheless in that round: G3 M10 to M12 (D3, D5, D7, D11, "no others" by Triage 15), G1 M02 (callers of the end dates) and G4 M13 (reading orders with reported failures). No footprint of C10d is outside those reports, so no further impact round is sent.

V10's eleven unasked questions: 1 is C11's selection snapshot. 2 and 3 are X33. 4 is read 9. 5 is C10a's disclaimer. 6 is §44's outside rows. 7 is C7b. 8 and 9 are S6 (T-X11). 10 is existing behavior, R6.already_ended. 11 is existing finality. None carries a decision.

## 45. Gate 182: incomplete, four elements

The direction and the owner stand. All four elements are accepted. The evidence was the gate's own prototypes, checked by the designer's sweep of one receipt and its correction in three readings after another payment's history (`../evidence/v12/receipt-return-sweep.cjs`, 8000 cases): 30 cases differ at baa5d7c, 61 with the end read from the as-paid state without the receipt, none with the receipt included.

1. *As-paid at the fourth read.* The design said it; the approach did not. Both now name it.
2. *The receipt itself.* New, and a member of §43's class that both research rounds missed: a stored payment counts toward the settlement that moves the ordinary end, an unread one does not. C10d now reads the end with the receipt in the state.
3. *Sender of a reported failure.* The narrowed input contract replaces the revision field Triage 15's Direction suggested. It rests on 03:133 and needs no shape change. An untied earlier-sender correction already has no owner in the engine.
4. *S-77's exclusion.* Declared in the approach, as the design already did.

No new impact round: element 2 changes only what one comparison at a site c11 G3 (D5, D7, D11) and G4 (M13) covered reads. The added payment reaches no other reader, because the derived state is local to `watchedAt`. The design's inventory, pairs and slice are unchanged.

## 46. Gate 183: incomplete, three elements

Direction and placement stand again.

- **M1, accepted.** The receipt's reading left out the amount Auto writes on a variable bill, so C10c moved one reading and not the others. C10d now carries it, by one shared test. The figure owed still differs, because a stored receipt fixes the amount: X38, a stated limit.
- **M2 and M3, accepted as limits.** Both exist before C10a. The claim "every kind and date meaning" is replaced by a guarantee with a stated scope.
- **Notes, accepted.** The third-payment limit has no ruling. It is now stated as a departure whose remedy is S6's superseding decision (04:206-208), listed for the owner. The supplement also supersedes S-77.md:107.

Before returning to a gate, the designer widened the receipt sweep to a third payment, a manual entry of the same transfer, and an expected amount, balance or closure on the cycle. On a prototype with M1 included, 12000 fixed and 12000 variable cases leave 99 and 58 differences, all on a cycle with a dated balance: sent-dated returns that ask (T-X16), and a missing add-back (X40). Without a dated balance none remain. The same prototype keeps 800 of 801 engine tests, the exception being the S-77 row the design declares.

What this says about the method: both gates found inputs the end date depends on that no question had listed (the receipt itself, the amount it fixes). The rule is now stated by what it must equal, the state recording the receipt would leave, instead of by a list of its parts.

## 47. Triage 16, not converging: the repair narrowed

Applied in full. The two incomplete gates had one cause, which §43 introduced: C10c was extended from C10a's end to the ordinary end. The ordinary end reads whether the cycle is settled. A stored receipt helps settle it, so the receipt side had to imitate storing a receipt, and each gate found another part of the imitation. C10a's end reads dates only and has no such part.

§43 was right that the ordinary end has the same shape of defect and wrong that it is this repair's. It gives the same end states at f91b06b, before any of fix-C18. It is X42, a P1 ticket.

- C10c is now the floor of `correctionWatchEnd` alone. The earlier sender's filter and the ordinary end return to the current state.
- C10d is now one function for three readers. The receipt added to the state and the settled amount (§§45, 46) are withdrawn with their reason.
- Departure from the triage's row, with its reason: the cycle the end is computed for stays on the current state. It differs only for a payment held on two cycles (X33) or for allocations sharing one reversal instant, which B3 excludes.
- B3's re-decision obligation is withdrawn (DD-26) and moved to X42 as a question.

Designer's checks on a throwaway build of this form: 800 of 801 engine tests, the exception being the declared S-77 row; no difference in 24000 orders of two or three payment-dated returns with distinct or equal amounts (271 and 387 at baa5d7c); in 24000 receipt-and-return cases only X40's 39 remain; and over 36000 mixed cases of every kind, no case that agrees at baa5d7c differs. That comparison ran the two sweeps in `../evidence/v12/` on both builds with the same seeds and compared case numbers.

Impact coverage: every read this form keeps was in round c11. No new round. The gate is still required, because the cleared approach excluded reported failures and same-email receipts.

## 48. Gate 185: incomplete, and the re-gate limit is spent

Element 1 is accepted. The correction end's floor depends on which other payments are stored, and §47's guarantee is false on that point. C10c repairs one way a stored payment leaves the floor (its end) and not the ways it was never in it (kept as evidence, or not read yet). RAISE-185-1.md holds the figures. The dependence arrived with C10a's floor.

The floor cannot be both right and order-free as a date test. With it, a late return reaches its payment in some orders. Without it, the same late return misses in every order, as before C10a. The way out of the choice is to decide the correction again, or against a state that holds the payment, which is X42's question to the owner (DD-26).

Element 2 is accepted: a correction from an earlier sender in the same email needs its revision carried in `emailClaims`. Bounded, inside `owner.ts`, no stored shape.

The scoped re-gates are 6 of 6, so no gate can clear a revised approach without the owner. Resource stop. No source has changed.

## 49. DC-8 answered: the payment floor comes out

The owner chose Drop on 2026-12-23, with X42 as the next piece of work and a condition of release (../OWNER-2026-12-23.md). Triage 17's direction is applied: C10a's third step and C10c leave, C10d stays, 185-2 joins it.

- **The floor.** `correctionWatchEnd` keeps the later of the ordinary end and the due-derived end. With no statement date on the next cycle the two are the same, so nothing there moves from before this repair. With one, the end reads no payment.
- **185-2, and its mirror.** The condition carried from the stored reader is the correction's sender. Building it showed a second need: with a current return and an *earlier* sender's receipt in one email, the later end turned `R6.open.alert` into `R6.same_email`. The receipt is not recorded (`R4.earlier_sender`), so nobody would hear of the return. In separate emails the return alerts. So `watchedAt` keeps the ordinary end when either claim is an earlier sender's. No gate or report had named this side.
- **C18-10w.** Its payment-dated pair with no November statement was this repair's under C10c. It is X42's again, and pinned.

Designer's checks on a throwaway build (`../evidence/v12/candidate-no-floor.patch`), observations and not proof. 1,124 of 1,128 tests pass, the four being the S-77 rows the design declares; both type checks pass. `case-figures.cjs` compares the hand-worked figures of C18-10u to 10z2 with the build: no difference (33 before this repair). `delivery-sweep.cjs`: 600 generated histories of two receipts and their returns in all 24 orders, none differs with later statements stored (20 differ with the floor read as paid). Stored payments with later statements stored, 8,000 histories in every order of their corrections: none differs in money (255 at baa5d7c). With no later statement, 8,000 histories: every end state equals the one before this repair. `earlier-sender.cjs`: C18-10z3's rows.

Impact round c12 covers C10a-2 and C10d as amended.

## 50. Impact round c12 folded

M01 to M11 answered (`research/IMPACT-c12-g1.md`, `-g2.md`). The formulas, the readers of `emailClaims` (three) and of the end dates, the phases and the replay path match the design. Three results changed or sharpened it.

- **M06, M09.** `emailClaims` filters by bill only. A return from a paused sender, or one whose account number the event rules out, already stops a receipt in the same email. So the sender flag of §49 was too narrow: the later end would have widened those silences and four more the designer then ran (probation, unsigned, an unaccepted signer, an event naming two bills), and the mirror cases, spam among them. §49's flag is withdrawn. C10d now asks one question of both claims: would the engine act on it, read alone? It answers with the tests the engine already applies (`trustOf`, `mailOf`, `candidatesOf`), not with a list.
- **M08.** Nothing in `src/` produces `reportedFailures`, and its contract said only "verified" and "tied to no known payment". B3 now names the decisions that may supply it.
- **M04 E and G, M01's table.** They confirm the two directions of the floor and of a next statement. Both stay with X42.

Outside this repair, each older than it: T-X30 again (an earlier sender's past due, M07), X17 again (an older build's context replays differently, M11), and X44 to X48. The follow-up missions FU-1 to FU-3 and F1 to F4 ask only about those. None is on this change's path, so none was run.

Checks on a throwaway build of the revised form (`../evidence/v12/candidate-no-floor.patch`), observations and not proof: 1,124 of 1,128 tests, the four declared S-77 rows apart; both type checks; `case-figures.cjs` no difference; the sweeps of §49 unchanged; `earlier-sender.cjs`, 17 sender combinations at three dates: for a return between the ends, all three readings leave the same money in every combination, and against baa5d7c only the combinations the engine acts on change.

No new impact round. The rule reads four existing functions, and c12 covered every caller of them on this path, the phases and replay.

## 51. Gate 190: incomplete, two elements; and a correction to the sweeps

Direction accepted again: "none of the rejected alternatives needs reopening". Both elements accepted. 05_GATE-8.md.

- **Element 1, replay.** Reproduced: with §50's form, 3 of 360 decisions replay to another rule. The test asks whether an event, read alone, has one owner; `contextOf` stored the email's other events without their readings of other bills. Fold: a related event is stored whole. Shape, version and decoder stay. It changes one S-71 expectation, declared. Alternatives are in APPROACH.md.
- **Element 2, the guarantee.** Reproduced (`../evidence/v12/receipt-cycle.cjs`): one order in six leaves November at $0, the same at f91b06b, baa5d7c and on the new form. The guarantee now says "a payment with a given mark on a given cycle", and the case joins X42.
- **Notes.** The receipt's signer must be accepted, now said. The comment at `types.ts:61-67` is reworded in the build.

**What the designer's own test then found.** A random test of one email under seven kinds of sender (`one-email-sweep.cjs`), checked first against known defects: it finds the replay defect when `contextOf` is as built, and the widened silences with §49's flag.
- Counting an event's readings was too strict: a second reading that leads nowhere made a return "ambiguous". The test now asks `resolveEvent` itself.
- One return could end an older stored payment and also stop a new receipt between the two ends. A correction now has to tie to no payment on record, which is B3's rule for `reportedFailures`. Inside the ordinary end this is X48.
- The same for a receipt: a late copy of a recorded payment's receipt could end the alert of a return that comes after that payment's own end, while the payment stays counted. A receipt now has to be about no payment on record. The random test had not found this one; the designer built it from the rule's symmetry. Inside the ordinary end it is an older form of X43, and the worst of them.

**Correction.** The generator in the earlier sweeps lost precision and repeated after 11,000 to 15,000 draws. One history takes dozens, so the counts in §§44 to 50 and RAISE-185-1 ("24000 orders", "12000 cases", "8,000 histories") are of a few hundred distinct histories run many times. The exhaustive runs do not use it: the 24-order table shown to the owner in DC-8, `case-figures.cjs` and `earlier-sender.cjs` stand. All scripts now use a full-period generator, and the reruns below replace the earlier counts.

Reruns on the form folded here (`candidate-no-floor.patch`), observations and not proof:

| Check | Before the repair | Built (baa5d7c) | This form |
|---|---|---|---|
| `floor-sweep`, later statements stored, distinct amounts, 4,000 | 0 differ by order | 163 | 0 |
| The same, equal amounts | 4 | 135 | 1, which also differs before the repair |
| `floor-sweep`, none stored, distinct and equal, 8,000 | 340 | 298 | 340, every end state equal to before the repair |
| `delivery-sweep`, 1,500 histories in 24 orders, statements stored | not run | not run | 0 (43 with the floor read as paid) |
| `receipt-return-sweep`, 8,000 | 34 | not run | 34, X40's |
| `one-email-sweep`, 60,000 emails | not run | 0 replays differ | 0 replays differ; 0 results newly differ from both separate readings; 114 no longer do; 1,253 pairs changed, each to the money of a separate reading |
| `case-figures` | 33 rows differ | not counted | 0 |
| Test suite, 1,128 | not run | 1,128 pass | 1,119 pass; the nine are the four S-77 rows and S-71's five modes, all declared |

No new impact round. Round c8 covered every producer and reader of the stored context, and c12 M06 and M11 every reader of `otherEvents` and of `emailClaims`. Kept whole, a related event adds readings that `emailClaims` filters out by bill, and that the malformed-evidence check already passed when the email was decided.

## 52. Gate 191: incomplete, one element; the re-gate limit is spent

"The engine mechanism fits, and I found no defect in it." 05_GATE-9.md. It built the delta itself, ran both negative controls and confirmed the nine declared rows.

- **M1, accepted and folded.** §51's sentence on what S6 must supply ("only failures the engine acted on ... the same rule") was wrong under either reading. Reproduced with `../evidence/v12/known-failures.cjs`: supplying alerts from the inbox only loses a return found in spam; supplying alerts only loses one decided `R6.same_email`. Each then leaves $0 in one order. With the gate's exact set, $100 in both orders at both dates. Its wording is taken verbatim in APPROACH, CHANGE, DESIGN (C10d, B3) and the `types.ts` comment, with two acceptance rows (C18-10z3 (9), (10)).
- **N1, folded.** The receipt read after a known failure must be acted on itself. Pinned, C18-10z3 (11).
- **N2, recorded.** With the receipt unread, D-014's case reads $0 in four orders of six, and in all six before the repair. X42 (g), with X40. The guarantee does not cover it, and now says so by naming the mark and cycle of a payment.
- **N3** is a note to the builder.

A design not cleared needs a gate, and the scoped re-gates are 8 of 8. Resource stop. No source has changed.

## 53. Triage 18 folded

Every open row is `fix-now` and already in the candidate, or a ticket. No card. Its four points on the known-failures sentence are all accepted: B3's older clause is deleted; the sender must still be current when the failure is supplied; the scheduled notice is named as the second reader, with one row (C18-10z3 (12)); and a known failure ties a receipt whatever the receipt's signature, replacing §52's "asks", which left $0 or $100 by order once the user answered.

Reruns on that form: 1,119 of 1,128 with the same nine declared; `case-figures`, `earlier-sender` (360 replays) and `known-failures` as stated; `delivery-sweep` none of 1,500; 60,000 one-email histories, no result newly differs, every decision replays.

**What the owner was told about X42 was too simple.** The recheck was offered as the way to the right balance in every order. It settles two of the five cases. DC-8's own example, $200 truly owed, is not one of them: the recheck leaves $100, because the return is still outside the window. X42 also has to change how a window reads other payments, and take in X40. Its acceptance is stated as results. To be said to the owner with DC-9.

## 54. Gate 193: incomplete, one element

"I would not send any of this back", except one rule. 05_GATE-10.md.

- **The receipt side, accepted.** The both-claims test exists because a pair can lose an alert, and only the correction side can. On the receipt side it made a receipt whose signer is not accepted ask, and a tap then recorded a returned payment: $0 in one email, $100 in both separate orders. The receipt side now needs the correction to be acted on, nothing more, which is also the rule for a failure read earlier. One condition fewer.
- **Why the designer's test missed it.** `one-email-sweep.cjs` left questions unanswered. It now answers Record. On the form the gate read it finds 147 cases in 60,000; on this form, none that this change moved, in 100,000. Twenty-five results newly differ from the separate readings because the separate readings got right and the one-email result did not move (X43, sixth form).
- **Note 1** (which asked-about receipts pass): stated, C18-10z3 (13). **Note 2** (an older stored payment on a cycle owing less): reproduced with `gate-193-rows.cjs`, X43's fifth form, stated as a limit. **Note 3**: the comment at `types.ts:269` is reworded in the build.

Reruns on this form: 1,119 of 1,128 with the same nine declared; both type checks; the other scripts as in §§51 to 53.

## 55. Gate 194: cleared

"(a) fits-as-is. No architectural adjustment is needed." 05_GATE.md, on APPROACH.md as dispatched. Its three notes are carried and change no rule: the equal-payments case and the late-answer condition join X42's acceptance; S6 passes `acts` to `resolveOwner` or does not compare its answer (B3). DC-8's figures assume each receipt question is answered as it arrives; to be said to the owner.

## 56. Closing review C13 folded

"Good with targeted amendments." Both findings reproduced before research (`../evidence/v12/closer-13-rows.cjs`), researched as round v13 (REPORT-v13), and accepted.

- **C13-1, High. The acted-on test named the wrong thing.** It listed receipt relations. `other_accepted` has one shape whether a payment was matched or only sits on the cycle (M01, enumerated over all fifteen return sites). So a copy of a recorded payment's receipt could end a real return's alert between the two ends, with the payment still counted, and in the user's-entry form nothing was shown. The test now asks for the route: placement, carried by one in-memory marker. Bounded: M01 enumerates every return, and only `:532` and `:534` compare nothing on record as equal.
  - Why it escaped: gate 193's note 1 asked which asked-about receipts pass, and §54 answered by relation name. The designer's test had one stored payment and never a payment on an earlier cycle.
  - `alert-sweep.cjs` now covers it: payments of every kind on two cycles. Over 60,000 emails the form C13 read newly silences 1,049 real alerts against baa5d7c, and this form none.
- **C13-2, Medium. Siblings in one interpretation disqualified each other.** Each claim is now resolved alone. Statement, return and receipt in one interpretation leave 10000, as in separate events.
- The follow-up missions ask what S6 will be built to do. B3 answers the first; the second is S6's own design. Not run.
- Chipped: X49, X50.

Direction check: the same approach gate 194 cleared, same owner, same mechanism. A bounded completion; no re-gate. The footprint (one in-memory marker, one argument) is inside M01, M05, M06 and M10; no impact round.

Reruns on this form (`candidate-no-floor.patch`): 1,119 of 1,128 with the same nine declared; both type checks; `case-figures`, `earlier-sender` (360 replays), `known-failures`, `copy-and-return` and `gate-193-rows` as before; `delivery-sweep` none of 1,500; `one-email-sweep` 60,000, nothing this change moved leaves a separate reading.

## 57. Code review 2 of Slice 4 folded

No P0 or P1, six P2. A fresh adjudicator ruled on the four that question the design (`../build/C18-S4-ADJ-3.md`) and ran each on the engine before C10a, the base, the candidate and a trial repair.

- **F2, the design was wrong, narrowly.** October owes $200, receipts of Oct 1 and Oct 8, one return of Oct 20, one email. The return fits both receipts by the correction end, so both were kept and the return was `R6.same_email`: $200 owed, nothing shown. Before, one receipt asked and the figure came right. C10d (i) is the adjudicator's rule.
- **F3, one layout worse.** An earlier failure makes the receipt ask while the later return's alert is dropped. The adjudicator's rule tests the receipt that ends the alert. The designer's sweep found a form it misses: receipts of Oct 1 and Oct 3, failure of Oct 2, return of Oct 22. The Oct 1 receipt ends the alert while the Oct 3 receipt asks. C10d (ii) therefore reads every fitted receipt.
- **F1, F6** hold as designed, and are older. X39 widened to P1; X51.
- **What stays worse** is stated in Residual Risks and in X42's acceptance: the same two payments and one return over several emails.

Runs on the designer's trial build (`../evidence/v12/candidate-no-floor.patch`): all 1,313 built tests pass; `silence-sweep.cjs`, 20,000 random emails with one to three receipts and one or two returns: the built Slice 4 drops an alert or question in 6,465 against baa5d7c, this form in 4,924, each of them one payment and its own return, or a number that settles which. Every decision replays.

Direction check: the cleared approach, same owner and mechanism. The conditions only return cases to the ordinary end. No new tie, no stored field. A bounded completion; no re-gate. No impact round: the readers, stages and replay path are those of REPORT-v13 M01 to M06, and the adjudicator ran the effects.

## 58. Closing review C15 folded

One High and two Medium findings, all on C10d (i) and (ii), researched as round v14 (REPORT-v14) on the built engine.

- **C15-1.** The return's alert is given up before the receipts are decided (M01). Route A: a second receipt of the same payment, one day out of reach, is recorded, and nothing says that payment was returned. Route B: another failure reopens September after the alert is gone, the receipt's end shortens, and it asks. Both reproduced on the trial build, and gone with the lone-pair rule in every index order (`../evidence/v12/closer-15-rows.cjs`).
- **C15-2, C15-3.** The same conditions misread two receipts of one number, and could not see a second receipt beside a supplied failure. Both now read as before this repair.
- **The common cause.** The conditions tried to predict what the rest of the email would do. M11 lists six operations that can change what a waiting receipt resolves to. The lone-pair rule removes the prediction: where anything else in the email concerns that payment or another correction, the later end does not apply.
- **The proof is of the promise.** `lone-pair-sweep.cjs`: 120,000 random emails over three cycles with stored payments, statements, past dues, scheduled notices, shared interpretations and a second reading. For the lone-pair rule, no alert ended without its receipt kept, no other email changed, every decision replayed. The built form broke the two properties 625 and 834 times in 60,000, the first repair 564 and 674.
- **Cost.** Two receipts of one payment beside its return, in one email, go back to the ordinary end: the return alerts and a receipt may be recorded, as before this repair. One accepted row changes: S-80 `z-two-25`, where the second return in one email now alerts. Its money and the receipt do not change.
- **V14-7, C10e.** REPORT-v14 found that `R9.kept_as_evidence` has no trust condition. MN-45 and NOTES A11 require a mismatched receipt to ask. C10d widened the silence, so it is owed here. One condition; no existing test changes.
- **Not run: the follow-ups.** They ask about the parser, `act` and the ingest slice, which are unbuilt. B3 carries the obligations.

Direction check: the cleared approach, same owner, narrower reach. C10e is a ruled behavior restored in one rule. A bounded completion; no re-gate, no impact round: M02, M03, M06, M11 and M13 enumerate the readers.

## 59. Closing review C16 folded

Two Medium findings, no High, folded without a research round. C16-1: the question C10e raises fell to the amount-based cards, which say nothing of the return. It now has the existing `receipt_after_return` card with its own reason, naming the ended payment (`../evidence/v12/failed-signature.cjs`). C16-2: the guarantee was stated wider than the lone-pair rule gives. The text is limited and the residue listed, with a pinned row. The closer's optional narrowing is declined. No re-gate and no impact round: one card case, text and rows.

## 60. Closing review C17 folded

One High finding, researched as round v15 (REPORT-v15). The lone-pair count left out receipts by their amount and number. A second receipt with no paid amount asks beside the dropped alert, and a $50 receipt that carries the pair's number makes the $100 receipt ask when it comes first. Both reproduced (`../evidence/v12/closer-15-rows.cjs`, C17-1).

- **Third instance of one mistake.** Each form of the rule looked at the other claims and judged which could matter. The rule now judges nothing: one receipt and one correction for the bill, or the ordinary end.
- **Proof of the promise again, on a harder population.** `lone-pair-sweep.cjs` now draws receipts with no paid amount and shares numbers often. The count by amount fails it; the count without exceptions has no violation in 180,000 emails, and every decision replays.
- **Cost.** One more accepted row changes: C18-10z3 (13), S-81 `13-25`. The return now alerts and the $100 receipt asks, as before this repair. The money, 0 owed, does not change. With S-80 `z-two-25` that is two rows, both toward telling the user more.

Direction check: narrower reach of the cleared approach. A bounded completion; no re-gate, no impact round.

## 61. Closing review C18 folded

One High finding, researched as round v16 (REPORT-v16). To answer C15-3 case A, the fold of C15 put the receipt count on failures read in an earlier email as well. There it undid X35: a $100 receipt sharing its email with a $40 receipt was recorded when the return came first, and not when it came last.

- **The rule has one reason, a dropped alert.** A failure read earlier has had its alert. So the count does not apply to it, and the built code already says so.
- **Proof.** `split-email-sweep.cjs`: one return, its receipt and one or two others, split over two or three emails in seven ways. In 12,000 cases the returned payment is counted in some orders and not in others 4,343 times before this repair and as often with the count, and never with this form. `lone-pair-sweep.cjs` holds as in §60. Every decision replays.
- **C15-3 case A** goes to X42 with its several-email form: two different payments, one return already known, both receipts kept. It errs toward owing, the alert was raised, and it is now the same however the receipts are delivered.
- What is left to build, against the built Slice 4: one count in `actedOn`, one trust condition in `rules.ts`, one card case in `decide.ts`.

Direction check: narrower than the form C18 read, and nearer to the built code. A bounded completion; no re-gate, no impact round.

## 62. Triage 19 folded

The stop assessment built the two changes itself on f982b89 and ran them. It finds the present design answers every raise since the adjudication, with nothing to add to or drop from the mechanism. Its five edits are folded.

- **A silent $0 the text denied.** "Never silent past the ordinary end" was wrong: two receipts have two ordinary ends. Run again here (`two-payments-one-return.cjs`, (3) with October owing 10000). The same before the repair. X43's eighth form, pinned.
- **C10e's card** claimed a payment was returned when only an unacted claim of the same email said so. It now needs a payment held as returned (`failed-signature.cjs`).
- **The two-payment form over several emails** is stated in full, with the two orders that read $0 until the question is answered. The owner is told.
- Two built tests are named; exception E2 is narrowed.

On the trial build with these edits: 984 of 986 engine tests, the two named. Direction check: wording, rows and one card condition. No re-gate, no impact round.

## 63. Closing review C19 folded

One High and one Medium finding, both reproduced (`../evidence/v12/closer-19-rows.cjs`) and researched as round v17 (REPORT-v17).

- **C19-1. Two readings of one fact.** The return and the receipt each asked which claims BillTap acts on, one from before the email's statement and one from after. The set is now worked again where the claim is decided. In the example all ten layouts give the same answer. In the form C19 read, two gave $0 with no alert, one $0 with an alert.
- **C19-2.** With a failed signature, the same email's return only chose the wrong card. Setting it aside gives the card the receipt has alone. This also removes the in-memory flag the last fold added.
- **Proof.** `layout-sweep.cjs`: a statement or past due, one receipt and one return over random stored payments, each in ten layouts, 70% aimed at a statement that moves the tie. In 5,000 emails the form C19 read left different money by layout in 41 and dropped an alert beside an unkept receipt in 107. This form: none and 10. The same 10 have it with the later end switched off in one email: X43's older forms. `lone-pair-sweep.cjs`, `split-email-sweep.cjs`: no violation. Every decision replays. 984 of 986 engine tests, the two named.
- What is left to build, against the built Slice 4: the count and the per-claim set in `owner.ts` and `refineUnit`; the set-aside, its boolean and one trust condition for C10e; one card case; replay's argument.

Direction check: the same rule, applied at one moment instead of two. A bounded completion; no re-gate. No impact round: M01 to M05 enumerate the readers of the kept candidate and M10 to M12 those of the email's claims.
- **Also swept:** 25,000 emails with the user's own payments on the cycles and claims grouped into events at random: no violation. REPORT-v17 is partial only where no code exists yet to apply a card's answer (M13, M14); B3 holds that.

## 64. Closing review C20 folded

Two Medium findings, no High.

- **C20-1.** The count took one event as one correction even when two bindings of the bill read it differently, while the receipt meets every reading. Now readings count apart unless they agree in full. `lone-pair-sweep.cjs` draws second readings that differ in date or amount (`SECOND=.3`): in 28,000 emails the form C20 read breaks the two properties 34 and 39 times, this form never. `04-second`, whose readings agree, still passes.
- **C20-2.** A sentence of 10z4 (13) contradicted 10z3 (3). Corrected.

No re-gate and no impact round.

## 65. Closing review C21 folded

One Medium finding, no High.

- **C21-1.** "Agree in everything read" could be taken to include the locator and template digest, which belong to one revision (02:55). Confirmed by run: `second-reading-rows.cjs` on a form comparing whole claims gives October 0 owed when an earlier revision reads the same return by another locator, and 10000 on the form comparing what the email says. C10d now lists the fields. With 35 in 100 notices read twice, `lone-pair-sweep.cjs` breaks neither property in 28,000 emails.

No re-gate and no impact round.

## 66. Closing review C22 folded

One Medium finding, no High.

- **C22-1.** "Acted on" sets the correction's siblings aside, so it did not see that the same email schedules the payment that failed. The failure was explained by the notice, and then also explained away a receipt of another payment. Confirmed by run: October $100 owed for a paid $100, nothing shown; the ordinary end records it. The stored-payment reader had the same fault: the failure ended the stored October payment.
- *Rule.* A correction that belongs to a payment its own email schedules keeps the ordinary end in all three readers that see the email. This is the rule C10d already has for a correction of a stored payment.
- *Checked.* With half the emails given a notice, `lone-pair-sweep.cjs` (`NOTICES=1`) finds 1,058 emails changed that should not be on the form C22 read, and none on this one, in 28,000.
- *Left.* Across emails (X42 (h)), and a retry notice that reads as the returned payment itself (X43).

No re-gate and no impact round.

## 67. Closing review C23 folded

One Medium finding, no High.

- **C23-1.** C22's repair covered a schedule stated in the same email, not one on record. Confirmed by run: at f91b06b the failure of a scheduled $100 raises the alert; with the later end it asked, because a $100 payment of Oct 8 fitted too.
- *Folded narrower than proposed.* The review would count every ended scheduled payment. Run, that keeps a real return of the Oct 8 payment in silence (`R6.already_ended`) whenever a scheduled payment failed in the 35 days before, as f91b06b does. Only one ended on the claim's own date counts, which is what a repeat notice carries. Otherwise BillTap asks.
- *Checked.* `scheduled-on-record-sweep.cjs`, 20,000 cases against f91b06b: of 4,820 claims it ties to such a payment, 300 changed on the form C23 read and none on this one, and no return falls silent that the form C23 read asked about.
- *Class.* What can already own a correction when the later end would reach further: a receipt or a notice in its email, a scheduled payment on record, another paid payment (10r: asks). All four are now stated.

No re-gate and no impact round.

## 68. Closing review C24 folded after research v18

One High finding and one Medium.

- **C24-1, High.** The clause added for C23 let a scheduled payment dated up to 35 days before the claim win over a paid payment that also fits. A return that was the paid payment's then leaves it counted. REPORT-v18: 03:49 and 03:158 send a claim that could belong to more than one payment to the user, and no text exempts a scheduled one (M04); the only text that ties a failure to a scheduled payment without asking, A18 (2), requires a shared identifier or the same amount on the same date (M03, site 3); a scheduled payment never expires, so an unconfirmed one of weeks ago is always there to win (M05).
- *Rule.* The scheduled payment counts when it is dated on the claim's date, or when it was ended on that date. Everything else that fits shares one pool and is asked about. Nothing else of C10a or C10d moves. This is a smaller clause than C23's fold.
- *Checked.* `scheduled-on-record-rows.cjs`; `scheduled-on-record-sweep.cjs`, 20,000 cases: where the clause applies the result is f91b06b's, elsewhere it is the form's without any clause, and none falls silent. The engine's tests: 984 of 986, the two the plan names.
- **C24-2, Medium.** The failure of a scheduled payment not yet on record reopens an older paid one. Confirmed at both revisions, with one more form: a notice of another date in the failure's own email. Pinned as X42's; Residual Risks now states three forms with one cause.

No re-gate (completion of the cleared approach) and no impact round.

## 69. Closing review C25 and Triage 20 folded

- **C25-1, High**, confirmed by run: a cancelled autopay satisfied the clause C23 added, so a returned payment stayed counted, in silence when the claim said `failed`.
- *The clause was wrong in kind, not in width.* Three reviews each found a case it missed, and C25's own amendment misses one more: an autopay fails and the older payment is returned on one day, in two emails. 03 tries its rules in order, and "could belong to more than one payment" (03:49) stands before "any of these on an open cycle" (03:52). So the question C23-1 objected to is what 03 prescribes. Triage 20 swept 1,840 pairs of histories: silent false "paid" results 192 with the clause, 96 as amended, 0 without; results that change with the next statement 252, 108, 0.
- *Also taken out:* C22's condition in the same reader for a schedule in the claim's own email. On D-014's dates, a return and its retry in one email left October at $0 with nothing shown when the statement was read first.
- *What is left of C22 to C25 in the code:* one test in the acted-on set (C22-1's one-email form). `resolveCorrection` is as built.
- *Checked* on that form: typecheck; 984 of 986 engine tests, the two the plan names; `lone-pair-sweep.cjs` 28,000, `split-email-sweep.cjs` 3,000: no violation; the fixed rows unchanged but for the scheduled ones above.

## 70. Integrated review 1 and adjudication 5: a $0.00 balance on a cycle paid beyond its amount

- **I1-1, P1, introduced by C10b.** The add-back is right for a balance that shows what is owed. $0.00 is the one figure that can hide an overpayment, because a biller prints nothing below it. The repair wrote it on cycles payments had already settled, so any second payment stopped counting.
- *Which text governs:* 05 MN-04 and 03's Correct row, over 03:161 read literally. The adjudicator's reasons: they address the case; 03:161 speaks of a past-due amount, and the $0.00 on a paid cycle is this repair's own extension; the two agree once $0.00 is read as a floor.
- *Rule.* The adjudicator prototyped a credit: what the payments standing on the statement's date paid beyond the cycle's amount, set against the add-back. Worked through, that equals the smaller of two figures the function already has: step 5, and step 4 less the counted payments. (With standing payments above the amount, add-back less credit less later payments is the amount less every counted payment.) So the rule needs no new sum, and it takes BillTap's own settle rules (DD-45) with it.
- *Checked.* 1432 tests pass unchanged. The adjudicator's sweeps: 19,192 runs with the amount known, 0 wrong, equal in every run to the credit form; the built engine 6,090 wrong. With a wrong amount on BillTap's side, 22 of 19,232 read paid; the built engine none; f91b06b 3,631.

Next: impact round c13 on C12, a scoped re-gate, a fresh closing review.

## 71. Impact round c13 folded

- **M02** listed what BillTap's side gives for every host state. With `owedCents` 0, step 4 is 0, so the smaller of the two figures read $0 for a returned $100: a false "paid". The adjudicator's prototype had the same fault. An estimate has it too when two payments make up a bill above it. So the rule needs the cycle's amount to be *known*. The host read says so (`amount.kind`), and `combineFacts` sees only the occurrence, so one optional field carries it, on the facts and on the view BillTap's reader uses (DD-06).
- **M09, M11** no reader depends on `remaining` equal to owed less counted; nothing stores the figure; the store's own "open" test reads closures and does not change.
- **M06, M08** order differences listed are older and keep their tickets (X40, X42, X55). M08: a cycle closed by its own $0.00 statement, then a failure and the next statement's $0.00 past due, is $0 or $100 by order. Same cause as X55; added to it.
- *Checked* on the amended form: 1432 tests; 19,192 runs with the amount known, 0 wrong; 19,232 with a wrong estimate on a bill that varies, identical to the engine as built, no false "paid".

## 72. Gate 225 folded (scoped re-gate 11/12: incomplete, direction right)

- **1.** The own cycle's $0.00 replaced the earlier amount, and the closure test read the state from before that write. My sweep missed it because every bill in it was fixed at the true amount, so the fallback gave the same figure. The closure test now runs on the state the statement leaves. Where the replaced amount cannot be recovered (a bill that varies), both orders owe, as built.
- **2.** `unset` is matched as fixed by 03:108, 07:343, BND-21 and the engine. The host reports it for every bill until H-06, so leaving it out would have left the defect where BillTap starts.
- **3.** The optional field let BillTap's reader and the engine disagree without a sign. It is required now: three tests that build the facts by hand failed to compile until they named it.
- *Checked:* the gate's table and the sweeps in APPROACH.md.

## 73. Gate 226 folded (scoped re-gate 12/12: incomplete, direction right)

- **1.** The rule reads the cycle's expected amount on the balance arm, which nothing did before. The engine drops that amount when the cycle's own statement is read after a newer balance (cycle 13, A27: such a statement changes nothing about the balance). So the money followed the reading order again. A27's reason is that an older statement must not settle or reopen a cycle. It does not need the amount dropped: the amount is what the bill was, not what is owed. The late statement now keeps it, with the minimum due that goes with it, and still changes no balance, closure or hold.
- *An amount the user gave* is replaced, as it is when the statement is read first. An exception for it was tried and made an order difference of its own (`evidence/v12/c12/gate226.js`).
- **2.** An amount assumed from the usual range is the first payment's figure. D-016 says an estimate errs toward owing, so it is passed over.
- *Checked:* 1432 tests with their values unchanged; the sweeps in APPROACH.md with the own statement drawn: 715 order-dependent cases before, 0 after.

The last allowed re-gate is spent. STOP-18.

## 74. Stop triage 21 folded

- The assessor built the rule from the packet and found two histories where reading order still decided the money, and did not as built: a late own **$0.00** left out of the clause, and a closure tested on BillTap's lower amount before the cycle's own statement was read (one history read paid with $50 owed in 3 of 24 orders).
- *The cause behind gates 225, 226 and this:* once the rule reads the cycle's amount, every place that writes, drops or replaces that amount decides money. The clause is now one sentence: the cycle's amount is what its newest own statement says, whenever that statement is read. Its $0.00 exception and the user exception are both gone.
- *The second change* uses the one the engine already makes when a return reopens such a cycle. No new change kind.
- *Not taken:* testing the closure on step 5 alone. It gives the same money, but leaves rows (15) and (16) settled and unclosed, and it was not run with the second change.
- *Checked:* 1432 tests, values unchanged; 526,976 runs of the assessor's histories, no order-dependent case that is not so as built; the amount itself never depends on order; its four named histories, one figure each; my own sweeps unchanged. X56 records two older forms seen in the residue.

## 75. Gate 228 folded (scoped re-gate 13/16: incomplete, direction right)

- **What it found.** An own statement with a date and no usable amount bars an older one's amount. BillTap $80, a statement of $100, a later one with no amount: $20 owed or paid, by reading order.
- **Why three folds each missed a case.** Each added a condition for the example in hand. The amount had no order of its own: its date was taken to be the cycle's statement date, which a statement without an amount also moves. The gate said a full rule needs the amount's date. It does.
- **The rule now** is a maximum over the statements: amount above $0.00, then date, then size. A maximum has no reading order, whatever the number of statements, so the guarantee follows from the form and not from the cases tried.
- **A $0.00 is not an amount.** It only says what is owed, and the balance already holds that. So it replaces neither a statement's amount nor the user's. Three limits stated before go away: a bill that varies whose own $0.00 replaced its amount, BillTap's figure above an earlier statement's, and the user's amount lost to a $0.00.
- **Found by my own run while folding:** a $0.00 written without its balance read paid; one that removed the user's amount split by order. Both repaired.
- **Cost.** One optional date on two figures, one on the change. Nothing is stored anywhere yet.
- *Checked:* 1432 tests, values unchanged; the runs in APPROACH.md.

## 76. Impact round c14 folded

- The change touches one proposer, one applier, one schema and one move. Every other holder of a cycle copies it whole.
- **A repeat.** As built, reading a statement again removes the amount the user gave since. 03:108 lets only a *later* statement do that. A statement now writes only when it ranks above what is stored, so a repeat writes nothing.
- **The minimum due.** The first form let an older minimum stand over a newer $0.00. For a minimum, $0.00 is a real figure, so it is ordered by date alone.
- *Out of reach here:* the parser's date when an email prints none; S6's commit identity. Both are S6's or FEAT-002's.
- *Checked again:* 1432 tests; 8,190 histories; the probes of gates 225 to 228.

## 77. Gate 231 folded (scoped re-gate 14/16: incomplete; the order over statements holds)

- **What it found.** The rule took the cycle's amount as all it owes. 07's own example owes $20 more. After a $0.00, the return of that $20 read paid.
- **Cause.** The biller's figures are balances, each true on its date. The cycle keeps only the last. The amount less the payments is one more reading of what is owed, not a ceiling over the others.
- **Rule.** Step 5 already says how to carry one figure forward from its date. Applied to every figure shown, it gives a floor under the amount less the payments, and no new arithmetic. The statement's own amount is such a figure too, which settles a statement that restates what is left (finding 2).
- **Why it must be stored.** A $0.00 replaces a past-due balance, and a notice read late moves nothing. So each notice's figure and date go into a set on the cycle. What is stored is what the biller said, not a sum, so later payments and failures are still read right.
- **One built expectation changes** (S-28): a notice that contradicts nothing now has one change, the record of its figure. The bill's state, cards and effects are as before.
- *Checked:* the runs in APPROACH.md. The rows of Triage 21 that put $20 past due after $250 paid on a $150 bill now owe $150: the notice says more was due than the bill. The row is replaced by one without the notice.

## 78. Impact round c15 folded

- One reader took D-016's two sentences as a cap and a floor that can disagree. They are one formula: the $0.00 balance worked forward bounds from above, and what the payments and every shown figure leave owed bounds from below, never past it. D-016 now says so.
- The "current sender" condition was wrong as written: a past due from an earlier sender is decided today as from the current one, and moves the balance. The set follows the same rules, so it holds exactly the notices that could move it.
- *Checked again:* 1432 tests; the rest as in APPROACH.md.

## 79. Gate 234 folded (scoped re-gate 15/16: incomplete, direction right)

- **1.** The statement's amount was read twice in one formula: less every payment that stands, and as a balance of its own date. The two disagree only for a payment on or before that date, and the larger won. It was added for the restated remainder (gate 231's finding 2, not blocking). It is out. That case is a limit now, and X60: its root is that the $40 statement alone already reads as paid.
- **2.** The late notice reopened a paid bill under an "ignored" decision. The fold looks at the class, not the case: any claim but a cycle's own new amount that takes a cycle from paid to owing now tells the user. That also ends the silent order of the integrated review's first finding on a bill that varies, which the money rule does not reach.
- *Found by my own run while folding:* a notice later payments answered, but which showed an older charge, still reopened in silence; and moving the balance for it made two histories depend on order. It alerts and moves no balance.
- *Checked:* 1432 tests; the runs in APPROACH.md.

## 80. Gate 235 folded (scoped re-gate 16/16: incomplete; the money rule holds)

- It ran its own build on about 150,000 histories: the overpaid case fixed, one amount in every order, every replay the same, no new false "paid" where a notice had shown the charge. Two sentences were untrue.
- **1.** The outcome was given only for a *paid* cycle. A notice whose figure raises what an owing cycle owes was still "ignored". The test is now what the notice does to the amount owed, whatever the cycle reads as; 03:52 gives the Alert.
- **2.** The $0.00 capped a figure dated after it. A newer figure replaces the balance by 03:161, whether or not payments that answer it were read first. That was older than the repair; the stored figure now makes it right.
- **Left:** one order difference this form brings, by X55's cause. X55 is to be fixed inside S3 next.
- *Checked:* 1432 tests; the checker's own generator with a wider silence test; the runs in APPROACH.md.

The re-gates are spent. STOP-19.

## 81. Stop triage 22 folded

- The assessor rebuilt the rule from the packet and drew 13,000 histories in six orders each. No new wrong figure, no order difference that was not there as built, no paid bill made to owe in silence. It asks for no mechanism.
- Its five corrections are wording: the tie between two newer figures of one date, a return dated only by its email, C12c's "Unchanged", the new alert in the owner's list, and the X60 limit's "as before".
- **X56 (a) and X60 are P1.** Both can show a paid bill with money owed, on ordinary emails, before and after this repair. Its lead for X56 (a): the newest dated figure is the balance, with or without a $0.00.
- For the next gate: C12 owes the right figure by date wherever a notice showed the charge, no new order difference, and no silence. Anything else goes to X55, X56 or X60.

## 82. Gate 237: cleared (scoped re-gate 17/24, "fits as is")

- It rebuilt the rule from the text alone: every truthful history with a $0.00 balance and every charge shown is right; no reading-order difference that is not so as built, but for X55's cause; no paid bill made to owe in silence.
- *Folded, no change of mechanism:* "late" is older than the balance, not only older than the cycle's own statement (its narrow build read $0 against $50; the trial build has the wide meaning, $50 in all 360 orders); an undated figure stays undated on a move, as the trial build does; two limits stated; two obligations on S6 named.
- The design text is brought up to date: Slices 1 to 4 are built, the active source is 9a63d7d.

## 83. Closing review C27 folded

- Good with targeted amendments; one Medium finding. C12 made a newer figure the balance where it works out what is owed, and not where it decides whether a notice is newer than the balance. An older notice then set a positive balance under it.
- One test now ranks the notice against that figure in both places. It is a bounded completion of the cleared approach: no new re-gate.
- *Checked:* 1432 tests; the finding's case and its same-date pair; 5,419 order histories, no new order difference but X55's; the truthful histories as before.

## 84. Closing review C29 and research v19 folded

- **C29-1, High.** C12 lets a cycle owe nothing because a second payment covers a returned one. A closure and a kept $0.00 balance then stop meaning the same: the balance is worked again when payments change, the closure is not. Undo, Remove and a deletion in BillTap change payments with no email read.
- *Research (v19).* Every ending the engine records has a date, and step 5 already uses it: paid on or before the statement, ended after it. Nothing else stores what a closure reflected. Correct is the only outcome that ends a payment and leaves a closure. The two forms differ only when such a payment exists (M15). Taken together, one test in two places is enough.
- *Not taken:* reading a closure as its balance wherever it is read. It would also cover changes no decision sees, but it changes what "closed" means for every reader, and the built engine has no case that needs it: S6's own endings apply the rule (B3).
- *Kept as built:* a closure whose only payment the user undoes stays settled. The biller's $0.00 stands.
- *Checked:* 1432 tests; (34) in every order; 1,146 random histories with a payment undone or deleted, each in every order: no order difference that is not so as built, and fewer of them (35 against 47); the earlier runs unchanged.

## 85. Closing review C30 and research v20: one rule for which figure is the balance

- **C30-1, High.** K's own $45, restated after a returned $40, was the balance as built. C12 let the next $0.00 replace it and then took the earlier $60 off the $45 again. $0 in 8,904 of 10,080 orders against a true $45; as built $45 in all.
- *One question under three findings.* C30-1, X60 and X56 (a) each lose a dated figure because of what was read before it. C12 had answered it for one case, a past-due figure newer than a $0.00.
- *Research (v20).* The cycle keeps one amount and one balance, no history of its statements (M10). No text says what a second own amount means after a payment (M16). The email does not say (M13). A second amount is built as the bill when no balance stands, and as a balance when one does (M03, M08).
- *The rule.* The newest figure shown is the balance. The first own statement is the bill, a repeat of it a reminder, any other a figure. It takes less code than the clause it replaces.
- *Checked on a trial build* (`evidence/v12/candidate-c12.patch`): 1432 tests, with S-28's and S-75 G's lists changed. The finding: $45 in all orders run, both forms. Histories true to a biller's ledger, with one to three own statements, notices, returns, and any last figure: no charge, 26,218 runs, all right (as built 24,279); a charge some email showed, 19,595 runs, 19,538 right and 57 too low, all the coincidence stated as a limit (as built 18,528 right). With a last $0.00: 9,905 runs, all right (as built 7,094). No history's result depends on order. None is wrong where the built engine is right. Earlier rows unchanged, but (29)'s two mixed orders, now right in all 360. 3,038 random histories, 146,380 runs: one order difference not so as built, X55's known form; replays 0 bad. 47,813 reading steps: no paid cycle comes to owe untold.

## 86. Impact round c16 folded

- Two readers tested the kept balance only: the date for a send-dated return, and whether a varying cycle is statement-backed (M03, M13). Both now read the newest figure. Without that, the order in which a notice and a payment were read still chose between asking and deciding.
- The user's "that was the whole bill" would have been overruled by a statement read before it. While the user's amount stands, the own statements add no figure; a newer statement removes it, as built.
- One date, $0.00 and a figure: the larger stands. It repairs the notice and next-statement pair of M14.
- Left: X33 (a split payment), a cycle with details removed, an undo of a payment newer than the closure. Each as built.

## 87. Gate 248 folded; X28 designed with it

- *The gate's case.* "The newest figure is the balance" also lowers. An ignored notice took an owing bill to $0.00 in silence: 05 MN-01, a must-not case. The conflict is real: read first, the notice does that as built, by way of the payment. MN-01 governs, and the order difference stays as built, toward owing.
- *The rule is now a floor:* each figure not older than the kept balance, worked forward. For the cycle's own statements only the newest later one, so that a newer statement can say less. Every row of C12 gives what it gave. Of X56 (a), what ended too low is repaired; what ended too high in one order stays (P2).
- *Checked:* 1432 tests with the two lists; the ledger histories unchanged, 45,813 runs, 57 low, all the coincidence; 47,813 mixed steps: no ignored notice changes what is owed, none takes a paid cycle to owing untold; 1,695 random histories, 82,316 runs, the one X55 difference, replays 0 bad.
- *X28 (C13).* A live tie by amount outranked a failed one on the premise that the receipt records nothing. A scheduled payment breaks the premise. The receipt asks. A number that a reported return carries is read before any amount.

## 88. Impact round c17 folded

- C13: the round's twelve orders (M03) hold three that end at $0 with the return already read. C13 changes those and no other. Relations `failed_*` lead only to asks and ignores (M04), so naming a live attempt beside failed ones is safe for every built reader.
- The floor: no reader branches on `basis` (M09). The dated sums are step 5's own (M07).
- Added to the text: a receipt whose signature is not confirmed now asks where it was ignored. It follows from the relation and is what a receipt after a return does today.

## 89. Gate 251 folded

- *A later own statement beside a newer, answered notice.* Run on the trial build: $0 in the 60 orders with the notice read before the last payment, $20 in the other 60; as built $0 in all. The bill has to have fallen by something BillTap never saw. Dropping the statement's figure when an ignored notice is read would lower what is owed (MN-01), so it is a limit, stated with its row.
- *One name for two lists.* The stored set holds notices; the list the arithmetic reads also holds a later statement's amount. A view filled from the first would say paid. The facts' and the view's field is now `figuresShown`.
- *C13.* Nothing blocking. Under the number rule the card names no scheduled payment, and says so.

## 90. Gate 252: cleared

It rebuilt both rules from the text: 144,000 runs against its own ledger with no figure wrong and none newly dependent on order beyond the two stated limits. Notes folded: C13's number rule moves the whole of stage 3; two notices, the older read last. The data-control line it asks for is in B3 already.

## 91. Closing review C31 folded

- **C31-1, High.** The cap under a $0.00 took a payment off an amount that already reflected it. $60 paid, the only statement read $40, paid, $0.00, returned: $0 in all 60 orders, $40 as built.
- *The reviewer's amendment*, less only later payments, misses the $60 returned instead: $0 against $60, as built $60. Step 5 on the statement's own date gives both.
- *The other side* (gate 234): the payment of a statement made a day early is not in it. Equal amount within five days separates it from a remainder only where the amount is known to be the whole bill; half and half ($50, a statement of $50, $50) shows why. On a bill that varies nothing tells, and the figure stays as built, toward owing.
- *The principle:* a $0.00 already tells what is owed after a return, as built. The cap may lower it only where a payment is known to cover it.
- *Checked:* 1432 tests with the two lists. The finding's histories, their counter-cases and halves, each in every order on three kinds of bill. 44,736 runs of ledger histories in two thirds of which the first statement was never read: none newly low, one newly high, no history newly dependent on order. The earlier 45,813 runs unchanged. Every earlier row unchanged but (27) on a varying bill.

## 92. Gate 254 folded

- *The exception took a remainder for the whole bill.* A reminder of $50 left, or an `owedCents` of $0.00 or below the statement, vouched for it. $0 against a true $50, as built $50.
- *What can vouch.* Only a second source with the same amount: BillTap's own, for a bill not marked as varying. A repeat cannot, because a remainder is repeated too. The gate's narrower repeat test needs two more conditions (no payment ended between, no $0.00 between) and would still guess; the rule is shorter without it. Its price, a bill that varies paid twice around its statement, is as built and toward owing.
- *Beside it:* a reminder of a remainder that crossed its payment made a paid bill owe through the floor. The figure now stands as of the first statement that gave it.
- *Checked:* 1432 tests with the two lists; the cases of C31 and gate 254 on five kinds of bill in every order; 121,869 adversarial runs: newly too low only where BillTap's amount is wrong; every earlier row but (27) and (35)'s reminder on a varying bill.

## 93. Gate 255 folded

- *Send-dated returns.* Round c16's reader is out. It asked where the engine decides, and the bill read paid until answered.
- *A statement crosses payments in the mail.* Taking a later amount to reflect every payment by its date made a paid bill owe, with a high alert. A number of days cannot separate the cases ($60 four days before a $40 statement is in it; $60 the day before a $60 one is not). The amounts do: the biller posts in order, so the statement holds the payments that bring the last amount nearest to it.
- It replaces three clauses: "but for a repeat of the first", "stands as of the first that gave it" and the two marks. One corrected-bill limit goes ($100, $80 paid, $80 stated: $0, true).
- *Bounded on both sides.* The floor never reads below as built. Under a $0.00 the cap keeps the cautious reading, so nothing newly owes less there.
- *Checked:* 1432 tests with the two lists; every earlier row but those named; 162,246 adversarial runs with statements that lag their payments; the ledger histories: 45,813 runs, 83 low, each as low or lower as built.

## 94. Gate 256 folded

- *M1.* The exception for a statement's own early payment asked only BillTap. The cycle's own statements can show that the payment is already in the amount. One function (`takenIn`) now answers for both parts of the rule.
- *M2.* An undated amount was dropped for BillTap's, though it showed that BillTap's was not the bill. It now makes the amount not known, unless the two agree.
- *M3.* "In date order" had two readings, and a run in date order fails when a mailed payment posts after a card one. Any set, with every tie settled.
- *Checked:* 1432 tests with the two lists; the gate's nine rows in every order; earlier rows unchanged; adversarial runs with payments posted zero to four days late, each on its own delay, and with an undated first statement. Newly too low only where BillTap's amount is wrong, where a charge stood only on an undated statement beside a dated one, or while a question about a return waits for its answer.

## 95. Gate 257 folded; the re-gates are spent

- *ME-1 (a paid bill reads as owing).* Once a payment has covered the amount before, every larger set is as near, and "the larger" took in a new charge's own payment. Payments of exactly the statement's amount are now left out when the rest still cover what was owed. Tried and dropped: no stop at $0.00 when measuring nearness. It also answers ME-1, but a bill paid twice and then charged reads $0.
- *ME-2 (an owing bill reads as paid).* The $0.00 arm took a payment recorded a day after a statement off an amount that already counted it. Five days after a statement are now as uncertain as five days before it, and only BillTap's own equal amount settles either. It gives back, as built and toward owing, one figure an earlier form had: a bill that varies, paid the day after its statement and again a week later, one returned. Tried and dropped: letting the set of payments a later statement has taken in reach five days past its date. It repairs one more older case, but a $50 credit on a $100 bill, the $50 then paid the next day, would newly read as owing.
- *N1 to N4* are wording and limits.
- *Checked:* 1432 tests with the two lists; earlier rows unchanged but for the two named in (27) and (35); the gate's histories in every order; about 330,000 adversarial runs over four settings: payments posted zero to four days late, recorded zero to two days late, a payment of exactly the new charge, and a first statement with no date. Newly too low only where BillTap's amount is wrong, in the limits stated, or while a question about a return waits for its answer. Newly too high in seven runs, all X55 or an `owedCents` of $0.00.

## 96. The stop assessment (Triage 23) and an outside review the owner supplied

- *Both found the same new false "paid"*, apart from each other: BillTap at $50, K's own $100, $50 paid and recorded a day after K's own $50 that already counts it, $50 paid, $0.00, that payment returned. $50 is owed; C12 as folded for gate 257 gives $0. Run again here on the trial build: $0 in all 360 orders, $50 as built, `fixed` at $50 only. The clause that lets BillTap's equal amount vouch does not look at the cycle's own $100.
- *Triage 23* adds N2, N5 (caused by the fold of 257's ME-1), N6 and N7, and gives a smaller rule: a payment dated by a statement is in it unless the records show otherwise. It is right on all five. It gives up four cases toward owing, and two false "paid" remain to be stated: a second charge of exactly the payment's amount, and an entry the user adds after the return for the returned payment itself.
- *The outside review* (the owner's upload of 2026-12-25; not kept in the repository) proposes a third outcome where the records fit two balances: the return is recorded, the reminder stays, and the user is asked what the biller shows. It also asks for a fixed table of expected results before the next check, pairs of histories with the same emails and different bills, and no nearest-sum search. Its $29/$30/$31 example was run too: $30, $0, $30.
- *Coordinator's view, not decided:* take the smaller rule, and ask in place of its errors toward owing. Keep BillTap's amount as the bill on a fixed bill unless a statement shows another (07, step 4; 03, Matching rules), which the outside review would not. The question is a new outcome the specs do not have, so it needs the owner (DC-14). Nothing is designed yet, and C12's text is not to be built.

## 97. C12 rewritten: readings, and a question

- *What was wrong with the question the rule asked.* It asked which payments a statement counts, and always answered. The emails hold that answer only where the sums meet to the cent. Gates 254 to 257, Triage 23 and the outside review are six findings of one kind.
- *The turn.* Where the sums meet to the cent, which payments are in a statement does not matter: what is owed is the bill less the payments that stand, whichever they were. So the search for the right set was never needed there. Where they do not meet, no search can find it. So the rule needs only "do they meet?", and otherwise shows both figures.
- *Triage 23's smaller rule, and what is kept of it:* a payment dated by a statement is in it unless the records show otherwise; an account to the cent; every own $0.00 and undated amounts kept. *What the question replaces:* its four "owed" results on a paid bill, and N4, a false "paid".
- *Tried on the way, and dropped.* All payments near a statement in it, or none: loses the case where one was in and one was not. The outside review's test, BillTap's amount never settling a return: asks in the plain case. A newer notice settling a question: it closed a bill twice in 47,813 steps (MN-01). Asking whenever a payment follows a changed statement within five days: asks on ordinary paid bills.
- *Escapes the harness now covers:* the date a payment is recorded apart from the date it posts; a question is right only if the truth is between its figures.

## 98. Impact round c18

- 23 missions answered (`research/IMPACT-c18.md`). No finding changes the rule. The change list was made exact on the mission writer's 23 points; the one conflict it named was real: which payments count does change, for a payment whose entry is gone (DD-30 (4)).
- Two findings looked at and left: a past due below what is owed becomes the balance, which 03:161 prescribes; `settled_per_statement` and `skipped` are not lifted by the cycle's own later statement. The first cannot be postdated by one; the second is the user's own word.
- Its follow-ups F1 to F4 are S6's supply of failures (X39, C10d), the host's rows after an edit (Phase 2), a payment on two cycles (X33) and wider order sets (the harness here runs them).

## 99. Gate 261 folded

- *ME-1.* Rule 2 allowed for a payment recorded late, and rules 1, 3 and 4 did not. A $0.00 now takes a payment dated up to five days after it where it needs it; the first statement asks where BillTap's amount less such a payment gives it to the cent; a later statement asks where the amount fell. Two forms stay limits, as built: nothing shows them (B on a bill that varies), or asking would ask of everyone who pays a changed statement in full (C).
- *ME-2.* The answer was written as a plain balance, so the statement that raised the question still outvoted it. It is now kept as itself (`answered`). Tried and dropped: the answer as one more own statement. It cannot say which payments of its day it had, and a statement of the same day read later would stand beside it.
- *ME-3.* The cap by step 5 is gone. It held only while no payment dated after a $0.00 could be in it, which ME-1 ended. An older notice is read through the $0.00 like any other amount, so a notice that a payment crossed leaves nothing.
- *ME-4* is one sentence, and what the trial build did. *ME-5* asks: a payment not posted yet is a real reading where the sums meet. Not where the statement before had plainly counted it (dated by it), or every repeated statement would ask.
- *ME-6.* A first dated statement is compared with the cycle's undated amounts too, so that history is now exact.
- *N1* as proposed: where the statement is BillTap's own amount, the bill is settled. It moves one line of the expected list from a question to a limit: BillTap's amount and the statement agree at $100, the bill was $130, and the $130 statement was never read.
- *Found by the sweeps on the way, and fixed.* The largest the bill can have been counted payments that had come back before the $0.00, so that reading fell away and one wrong figure was left. And a $0.00 beside an amount of the same date depended on which was read last.
- *Histories that go on after an answer* (new, `answer-histories`) found one defect of mine: a notice dated after the answer, with a lower amount, left the answer's figure standing. An answer now gives way to any newer balance.
- *Cost:* more questions, 5,641 against 4,571 in 318,243 drawn runs. Fewer false "paid": 1,118 against 1,365, and 8,524 as built.

## 100. Gate 262 folded

- *One cause for elements 1 and 3.* The five days were applied to some figures and with conditions to others. Now one sentence serves a statement and an answer: a payment near it may or may not be in it, unless it is dated after it and exactly its amount. The condition that the amount had fallen is gone. Exempting payments that *add up* to the amount was tried and dropped: a user who sees $75 and pays $75 makes any sum meet.
- *Element 2.* The answer now keeps every payment BillTap counted, not the day's alone, so a return of that day can be told from one the user had seen. It keeps every name a payment goes by, since an entry and an email payment may be joined later.
- *Element 4.* Rule 7 says which payments it reads, and rule 1 sends there. *Found with it:* in three of twelve orders the closure on the $0.00 hid the debt, because it lifts only for a payment dated by it. It now reaches five days past, as the rule does. That changes S-76's P-after, the third built value to change. The old value is the false "paid" of gate 261's ME-1 on another bill, so it cannot stand beside it.
- *Element 5.* An undated amount is read before the first dated one and, where larger, after it. Tried and dropped: BillTap's own amount as such an earlier reading. It would end 64 more false "paid" in 162,540 runs, and it changes what a cycle with one statement owes: two more built tests, and a question on a bill whose price rose.
- *The limits are now complete against the runs.* 846 false "paid" are left; each is sorted by program into a named limit (`ledger-adversarial` with `FPLIST=1`). 770 are one limit, as built: no statement read shows the whole bill.
- *Cost:* 8,121 questions against 5,641. What asks more is a part payment within five days of a changed statement or an answer.

## 101. Gate 263 folded

- *M1* is wording. The trial build gave all three figures; the sentence allowed another. Rule 11 now says the notice is read alone, with the three rows as examples.
- *M2 and M5 have one cause:* the answer was a special kind of figure. "Nothing due" is now an ordinary $0.00 of its day, so rule 4 keeps the credit. An amount above $0.00 can hide none and stays the start. And everything BillTap learns afterwards about that one day, a payment, a return, a statement or a notice, is read as before the look and as after it.
- *M3.* The five days after a $0.00 were for a payment marked late. One that follows a return has a better explanation. It is out of every figure older than that return; only where the $0.00 is unexplained without it does it count as possible, and BillTap asks.
- *M4.* A payment on a statement's own day, exactly its amount, pays it. The day before stays a question: nobody can pay a new amount before it is stated, so the match says less.
- *M6.* Tried and dropped: keeping refunds (X63). It makes this history ask, and changes what every refund decision writes, against MN-13's own rows. It is the first limit under which this rule reads paid and the built one did not, on a bill BillTap has right, so the owner is asked (DC-15).
- *The gate's test, "right as built and wrong now",* is now drawn for: 121,290 wider runs. None is newly too low where BillTap's amount is right or unknown. The newly too high are notices read late, which now give what date order always gave.
- *Ordinary months* (new): with one statement in the month, 0 questions in 60,000 less those with a second statement.

## 102. Gate 264 folded

- *Element 1.* A return near a statement is now like a payment near it: it may be in it already. Only where nothing accounts for the statement; where the sums meet they settle it. A return known only by its sent day, later than that, goes to Reconcile where the day matters, as 03:161 says and as built for a balance.
- *Element 2* is the mirror of late posting, and asks under the same test. Tried and dropped: the same under a $0.00. It changes a fourth built test (S-76, an older closed date), and the gate allowed a limit there.
- *Element 3.* First answered by reading an undated amount at every place it could have (before all, after all, alone): about forty lines, wide questions (up to $0 or $120 with $10 owed), and in ordinary months with an undated first statement 641 questions in 8,000 against 152 to 194. Then the plain question: why has it no date? Every email has the day it was sent. 03:21 keeps it, NOTES A20 takes it as the statement's date where no other date is printed, and only an email that also prints a due date loses it. Given that day, every case of element 3 is exact, rule 9 is one sentence, and all code for undated amounts goes. A20's bar stays: a due date stands for nothing, and such a statement still opens no window and writes no balance.
- *What it cost:* one optional input, `observation.sentOn`, kept in the stored context. The engine converts no instants, so S6 gives the day, as the parser does for a claim's own sent date.
- *Result:* false "paid" 499 in 318,243 drawn runs, from 846; truth outside the two figures 4, from 29.

## 103. Gate 265 folded, DC-15, and the false "paid" by cause

- *M1 and DC-15 are one thing.* A $0.00 keeps what was paid beyond the bill as a credit, which MN-04 needs. The credit may have left: refunded, or used by the next bill. The owner declined the refund as a limit, since BillTap holds the evidence, and allowed two gates for the change. The same standard covers the next bill.
- *One mechanism* (rule 12): a list of where a credit may have gone, and one more figure for each reading, with that much gone. It is the same as the reading's own until a payment comes back, so a refund alone changes nothing (MN-13) and a double payment with nothing against it asks nothing (MN-04).
- *How much.* Never more than was paid beyond the bill by then, so a refund told twice, or one larger than the overpayment, cannot overstate it. A later bill counts where it is $0.00, or lower by exactly what was left. Tried and dropped: any amount lower than BillTap has it. It asked after every price change, and three built tests with a next bill of $80 on a $100 bill moved.
- *Where the refund is kept.* On the cycle, by a change of its own. Tried on paper and dropped: S6 supplying it, as it supplies `reportedFailures`. No built test would change, but it lives in the evidence store, which Disconnect erases, and an open question would turn into "paid".
- *F2, F6.* A return that one statement may have had stays that way through the next. The same amount once more is a reminder, unless a payment made before both may be in both. Ordinary months with reminders ask in 1,406 of 60,000, not 9,795.
- *The breakdown.* Of the 499, 300 fell under one limit of mine, "every statement read says only what is left, as built". Most had a payment dated before the first statement read, and a statement saying that money is due. That is evidence that fits two figures, so it asks now. One case is left: the only payment, just before the statement and exactly its amount, because asking there asks every month of everyone whose autopay runs first. Found with it: 62 depended on the reading order (a $0.00 with no printed date, a payment recorded a day after a notice), and 24 passed over a notice or that date. And a payment larger than BillTap's own amount says that amount is in doubt, so BillTap no longer calls the bill paid on it alone.
- *What is left:* 133 of 318,243 drawn runs, 74 from a wrong amount in BillTap, 35 from a charge no email named, 24 from a payment on record under a later day. No order, no arithmetic.
- *Found on the way.* The first statement counted a payment that followed a return, which the rule forbids. A paid autopay bill with a reminder a week later read as owed for one version, so the reminder rule lost its special test. A notice after a $0.00 was read from an unknown bill where BillTap knew the amount.
- *Cost:* 12,635 questions in these histories, from 8,803. In ordinary months none more.

## 104. Gate 266 folded: a refund is money that went back on its own day

- *Elements 1 to 5 have one cause.* Rule 12 was built around the owner's example, an overpayment that is refunded, so a refund could only eat into an overpayment. But a refund is money that went back, on a day. It can be money the bill needed, it can be told after the return, its email may give no amount, and a statement may already show it.
- *One form for all five.* In `balance.ts` a refund is now a payment below zero. A statement may hold it like a payment near it, and never surely. Where only that accounts for the statement, it settles it: $100 refunded and $100 stated again is $100 owed, exactly, where the last form said paid. Outside a statement it counts only after a return that nothing made good, whatever the order. So a refund alone still moves nothing (MN-13).
- *Element 6.* Every own statement of a later cycle is read, not the first. On a bill that varies any next statement may have had a credit taken off it, and BillTap can't tell, so it asks there too. That was a limit; it takes a return on a bill paid beyond its amount to reach it, so no ordinary month does.
- *Element 7.* The sentence's first half goes first, with "none" among its choices, and BillTap's amount stands in where no statement was read. A notice of exactly that amount also confirms it, which keeps rule 6 from doubting it.
- *Rule 10 without a statement.* The reviewer is right: a test that pins it is no reason under the owner's standard. BillTap holds a returned payment and an entry just like it. It asks, and S-78-T's K-missing gets a supplement.
- *Tried and dropped.* (a) The overpayment as it stood on the refund's own day: right on an account with one refund of the excess, and it misses money the bill needed. (b) Two runs, with and without the refunds, joined at the end: it asked where the refund and the statement agree to the cent. (c) A newer $0.00 taking the place of an older closure (X55): four built tests pin the closure, and it touches one drawn order in ten thousand. It stays X55's. (d) Counting a refund of exactly the returned payment's amount, told just after it: a biller often tells a return as a credit, and S-71 pins it.
- *Found on the way.* A refund read after the return, on a cycle a $0.00 had closed, was hidden behind the closure: one function now lifts it after any decision (`closuresThatFall`). A payment that came back before the $0.00 was counted twice in what the bill was. BillTap's own side, which knows no refunds, capped the figure of a reading that held one. And the answer "Not paid" to a refund's own question would have counted the same money twice; the refund is marked `ended` with it.
- *What nothing had tested.* No harness kept an account across refunds of any size. `accounts` does, over two months and both bills: 14,956 accounts, 46,754 runs, none paid with money owed but where a refund is the last thing BillTap hears.

## 105. Gate 267 folded: the bill's other months, and a refund of two bills

- *M1.* The limit "a next bill that is lower by less is a new price" gave as its reason that a biller uses all of a credit. That reason proves the opposite: with $100 of credit on the account a statement of $10 is what is left of $110. Any lower statement may have used the credit, so it asks. I had tried this at gate 265 and dropped it, because three built tests moved. They move for the right cause, and a test that pins an answer is no reason to state it.
- *M2.* Rule 13 looked for the money in later months only. One $0.00 past due settles every open month before it, so an earlier month that was short may have used it as well. The $0.00 that month keeps says when, and its own payments say how much. The same line answers which of two months holds one payment for both.
- *M3* was my sentence, not the rule: "those payments and no others" said that the payments before the notice were forgotten. The trial counted them. One part of the reviewer's wording is new to the trial: where a notice is the full amount, a payment made after it is not in it.
- *M4.* The reviewer's point stands: BillTap knows that money went back on one of two bills. Noted on each and read both ways, it asks only on a bill whose own payment came back, or whose own statement fits it. No owner is given, no money moves, and the outcome stays Ignore (MN-50, DD-47).
- *One mechanism for doubt.* A refund that may be none of this bill's is read with it and without it. It serves the refund two bills could own and the refund the user answered "Still paid", which until now left no trace.
- *Rule 10* stops before the day of the return. Someone who hears of a bounce and pays again the same day is not to be asked.
- *Found by drawing more* (`accounts` with payments marked and posted late, `three-months`): a payment marked on the very day it came back was not seen as ever paid, so a refund beside it was passed over; a refund dated by a statement goes with a payment marked just after it, but only where nothing better fits; a return dated by the $0.00 a reading rests on was counted as still there when November's statement was read.
- *Not taken:* October's extra payment set against September's bounced one. It is the mirror of M2 and errs the other way: BillTap says September is owed, with the reminder on, as built. A payment stays on the month it was recorded for, and only the user moves it (X33). Stated as a limit.

## 106. Before the last gate: money that paid another month

- *Why more, with no gate's finding.* One gate is left. So one more draw of my own, `everything`: two months with late posting, late marks, notices, refunds, payments on both months, returns, a second November statement and three prices. It read 49 of some 22,000 runs as paid with money owed, beside those of two limits.
- *The history.* October is missed. November's statement shows $100 past due and $100 of its own. The user pays $100, recorded for November. The biller puts it on October, the oldest. The next statement: $0.00 past due, $100 for November. BillTap took the $100 for a reminder and said that November is paid. As built too. But BillTap holds the other half: October's past due fell from $100 to nothing and nothing was paid on October.
- *One rule for this and for M2.* What the biller showed for a month fell by more than its own payments explain. So money came from somewhere: unseen, or recorded on another month (rule 14). M2 was the case where that money came back later. Rule 13 loses its third line and keeps to the next bill.
- *It needs no new machinery.* Money that left for another month is read as a refund that may be none of this bill's: with it and without it. Nothing moves by itself, as with a refund.
- *The other way round,* found in the same draw and new with this repair: October paid twice, November's own $0.00, a payment made all the same and returned. As built $0. My rule 4 took the payment as the one that reached the $0.00, and said that $100 is owed, with an alert. October's extra explains it as well, so it asks.
- *A bound that was missing.* Two months could each be said to have used the same extra, and a bill with nothing returned then asked. By the reading's own figure no more had gone than the credit it leaves.
- *Two slips in this, found by measuring again.* The random histories: 39 that differed by reading order and did not as built, where 5 had. The new bound forgot a payment recorded just after the reading's figure, so that BillTap asked in one order and said $0 in the other. And with late marks in `everything`: money that paid the older month counted only if dated by that day, so a payment recorded three days late and then returned left one month's bill out. Both now allow the five days everything else allows (03:33), and one special case less.
- *A needless question, found by drawing payments BillTap can't see.* A month settled by a payment nobody told BillTap of is ordinary, and its $0.00 is a fall too. With the five days, this month's payment made after its own statement could then have been the money: "$100 or $200" where the bill is $100. The statement answers it: money can leave only with a payment made by then, and a statement that counts no payment says that none had. And the other month's own payment, marked a day or two late, explains its $0.00 first. `everything` now draws such payments (`UNS`). A second source of the same question went with it: where a cycle's own statement is read, its readings alone say which refunds count, and no longer the bill beside them.
- *Left as limits:* September's returned payment beside October's extra, where no figure of September shows a fall; and which of two $0.00 dates a fall, by reading order (X55).

## 107. Gate 268 (32/32, the last): the form holds, three gaps, and a stop

- *What it found,* each a false "paid", each worked by hand (05_GATE-32.md). (1) October paid twice; November's own second statement, or September's, shows that October's extra went there, and no rule reads a fall in another month's own statements. (2) November came to more than BillTap has it at, and its first statement is above BillTap's amount: BillTap takes that for a new price alone. (3) A past-due notice with a late fee in it already counts a part payment that the user marked a day late: read as not in it.
- *Run on the trial build:* (1a), (2) and (3) as the reviewer says: October $0, October $0, and $10.
- *Not folded.* The checks the owner allowed are used up. STOP-21.
- *The pattern.* Since gate 265 four checks in a row found the same thing in another place: October was paid twice, one payment comes back, and the extra had gone somewhere the rule did not look. Lower next bill (265), refund and lower bill (266), dearer bill and earlier month (267), own second statement and a higher first statement (268). Rules 13 and 14 say "the bill stays paid" unless they find where the money went. That is the wrong way round: BillTap can seldom show that the extra is still there.
- *A smaller rule, tried on a throwaway copy, for the architect and the owner.* Once the biller has sent any later statement for the bill, what was paid beyond this month's bill may be gone. So when a payment comes back after that, BillTap asks, unless a payment made after the return covers it. No comparison of amounts, no cap, no "put back". On the same draws: `three-months` 29 false "paid" become none, and all 73 questions whose figures missed the truth now hold it; `everything` 3 too low become none. More questions only where a payment came back after the next statement on a bill paid twice: `three-months` 458 to 508 of the 526 such accounts among 3,391 on a fixed bill, and none more on one that varies. A payment made again after a return, and a return before the next statement, still give $0 with no question. It takes the plain case with it: October paid twice, November's normal $100, one returned: $0 or $100, where the text says $0 (MN-04). That is the owner's to decide.

## 108. Stop triage 24 (269): replace rule 13, do not mend it

- *Advice* (SCOPE.md, Triage 24). The biller keeps one account and prints what is left of it. Once there is a later figure for another month, BillTap can't show that October's extra payment is still October's. So the rule turns round: a payment that comes back after that asks. It answers gate 268's elements 1 and 2 and those of gates 265 to 267, compares no amounts, and is smaller to build.
- *Two changes to the coordinator's wording.* One exception: a next bill's first statement of just the usual amount counts no payment near it, so a second payment made within five days of it keeps the bill paid, and so does a failed payment made again before the failure's date (05 SEQ-02). One more trigger: a later word from the user ("that was the whole bill").
- *Element 3* needs no owner (D-017): ask, $10 or $60.
- *What is the owner's:* October paid twice well before a normal next bill, one payment back after it. The text promised $0 there (MN-04). DC-16.
- *Not folded.* The rule's wording is the architect's, and its figures come from its own model. Before a check reads it: run it on the trial build with its table of histories, among them the one on rule 14's last sentence.

## 109. DC-16: ask once a later bill is in, with no exception

- *The owner's answer* (OWNER-2026-12-26.md): the smaller rule, without the exception for a payment made within five days of a usual next bill. "Payment timing is evidence of what might have happened. It doesn't establish where the biller applied the money." And a principle for the module (D-018): coverage is established from evidence, never from the absence of contrary evidence.
- *Rule 13 now holds days and no amounts.* A later word on another month, and what there was beyond the bill on that day. What the other month's figure is makes no difference, so there is nothing to compare, cap or put back. In code `OtherBill` with its two amounts becomes a list of days. A later month that has come due counts as known even where no email of it was read: by D-018 BillTap may not say "paid" only because it has read nothing.
- *Replacement payments* (condition 2). The danger is a payment the user marks after the bounce and made before it. BillTap can tell two kinds of day apart: the biller's own receipt gives one, and the user gives the other, up to five days late (03:33). A receipt dated after the later word settles it. An entry within five days after that word asks. No rule about the bounce itself is needed: what matters is whether the payment can have been there when the biller drew up the next bill.
- *Money that moved counts once.* Rule 14's "out of this month" and rule 13 are the same money seen twice: $130 paid, $30 of it on November's restated bill gave $100 to $160. Rule 14 keeps only what a statement of this month's own may hold; outside it, rule 13 speaks.
- *Two corners found working the first rows again by hand.* The user's own "nothing due" is not a later month's bill. And an entry marked as settling the bill (DD-45) covers nothing beyond itself once a later bill is in: $60 marked as settling a $100 bill, $40 more paid and returned after the next bill: $0 or $40.
- *The listed histories.* The first 26 rows had been worked under "what was paid beyond the bill covers a return". 30 lines of the list change, each worked by hand from what was paid, the bill, and what there was beyond it on the later word's day; 58 checked again on the trial build, 3,442 orders, all as worked; (62) is new, 19 histories, 1,729 orders.
- *The card* (condition 4). Nearly every question now comes after the next bill, so the biller's page shows both months. The card names the later month and what it owes, and asks before it takes an amount that could include it.
- *Element 3* (condition 5): any later payment that is not exactly the notice's amount may be in it already, where nothing accounts for it.

## 110. Gate 270 (33/36): the form holds, one more place in four forms

- *What it found,* each worked by hand (05_GATE-33.md). Three read paid with money owed. (1) A receipt that prints no payment date bears the day it was sent (02:229), and rule 13 took that day as proof that the payment came after the next bill. (2) An older month the user skipped, or answered "Nothing due", was no word: only a figure that fell was. (3) A payment for the next month was a word only where BillTap took it for the whole. (4) Rule 14's money carried into this month had no allowance for a payment recorded a day or two late, so a covered bill was stated as owed.
- *The answer, by the owner's stopping rule:* ask there too, and no new clause. Each is a condition taken out. (1) The exemption of the biller's receipts goes: any payment dated up to five days after the word may have been made by it. (2) and (3) are one sentence now: a word on another month is the day of anything BillTap read, or the user said, that shows it billed, paid or closed: also a statement with no amount or only a minimum, and the notice that schedules a payment, which no check has named yet. A later month's due date counts whether or not something was read. Older and later months are treated alike, and "a figure that fell" is no longer part of rule 13. (4) The same five days as everywhere.
- *Not taken for (1):* keep on each payment whether its date was printed. It would settle some replacement payments without a question, for one more stored field and one more case. DC-16 asks for a bounded design.
- *What it costs.* A bill paid again within five days of the next bill asks also when the biller's receipt shows it: nearly all of the new questions, some 50 in 1,000 of the drawn histories in which a payment comes back. A bill overpaid in the week the user caught up on an older month asks when the extra comes back.
- *From the notes:* the card names a month with no known amount without one (A); a notice adds back what came back since the statement before it, as the calculation always did (B); the limit on a return dated on or before a statement gains the next month's statement (C).
- *A draw of my own first* (`words-on-other-months`): three months with a skip, an answer, a part payment, paper bills, receipts with no printed day and late marks; 25,000 histories. Three read paid with money owed, all with every payment standing and one cause: money recorded on October had paid September, which the user then closed, and nothing was paid beyond October's bill. As built too. Stated as a limit: BillTap holds a payment of the whole bill for October and nothing that speaks against it, and asking would put a question about the next month on every skip.
- *Checked:* the lists before it again (270 histories, none wrong; the rows that name a receipt changed by hand first), sixteen new ones, and the built tests: the same 56 expected values.

## 111. Gate 271 (34/36): nothing missing in rule 13; one exception, the card, one limit

- *Rule 13 held,* over older and later months, refunds before and after the word, one to three payments, and a bill BillTap has too low, too high or not at all. Three things beside it (05_GATE-34.md).
- *(1) Rule 1 trusted BillTap's own amount too far.* $100 entered for Oct 1, October's first statement of Oct 10 for the whole $100: read as paid. The first bullet let a statement of BillTap's own amount settle that no payment is in it, however old. The same emails ask on a bill that varies, and in rule 1's own last case. The exception now holds only for a payment near the statement, as its last words said. No clause is added, and no built test moves.
- *Why no draw found it.* In every harness the biller gets each payment that no email says failed. A payment entered and never received needs no fault of the rule to be possible; only the statement shows it.
- *(2) The card* (condition 4). It named later months only, and checked only an amount at least as large as theirs. An older month's past due, or a page that shows less than the later bill, could still be entered twice. One rule in place of the two conditions: it names every other month that owes, and asks of any amount above $0.00 whether that includes them.
- *(3) The limit on money that paid an older month* had two conditions its cause does not have. It is stated in full, with what it can hide, for the owner to see. Asking there was weighed: it needs the day of a skip, which nothing keeps, or it asks about the next month at every skip.
- *From the notes:* a later due date the user moved keeps no day (1); a statement two bills could own is no word (2); a fee that only the return's own email names (3); the first statement's limit, one more cause (4); a payment that came back still explains a fall (5); a payment taken out counts on no day (6); an example for the bound (7).
- *Checked:* the lists again (none moved), seven new histories by hand, the card's two, and the built tests: the same 56 expected values.

## 112. Gate 272 (35/36): from when a later month may have taken it

- *What it found* (05_GATE-35.md). (1) Extra money paid after the next bill, but before the return, read as cover. (2) The card did not name a next month that is billed, unread and not yet due. (3) A payment for the next month shows that its bill was out before it, and counted only from its own day. (4) The limit on a refund alone stops short of a refund followed by the same amount again.
- *The first and the third are one thing:* rule 13 listed days, and never said that a bill, once out, stays out. It now says from when: a later month may have taken the extra from the first day its bill is known to be out until the payment came back. A payment for it, with no statement of it read, puts that day no later than its own, and no earlier than this month's due date. That bound is new, and it is what keeps the cost small: a payment that came back before this month was due asks nothing, whatever comes later.
- *A needless question of mine, taken out* (note 1). Since gate 270 any word on an older month counted. Many billers print "$0.00 past due" on every statement, so an October paid twice early in the month asked when one came back, with September plainly paid. An older month counts now only where its own payments do not explain its closing, as gate 270 had proposed.
- *An extra that itself comes back* is not counted from its own day: October was covered without it, and the biller takes it back from November. Found by an old row that moved ((61), marked long after).
- *A different test.* The draws until now compared the sum of the months. Two of these gaps were in which month owes. `month-by-month` keeps the biller's account by month: a payment goes to the oldest open bill, what is left waits for the next, and a return opens again what it had paid. 67,825 drawn accounts of three months. With the next bill read, October reads paid in four where this account has it open; in each a statement read since the return shows nothing past due for it. One more is too low, by a payment recorded late (limit). With the next bill never read, 61: 59 came back before its due date, with no payment for it (limit); in two a payment recorded for November had paid October (limit).
- *One more limit, for what is left:* which of two months owes it. Where the sum is right and the next month's reminder is on, a payment recorded late can sit on the wrong month.
- *Checked:* the lists again. Four rows changed, worked by hand first: (29), and three of gate 270's. Eleven new ones. The built tests: the same 56 expected values.
- *Then the card, answered from the biller's page* (`answers-from-the-page`): the same accounts, and while a month asks the user now and then types what the page shows, less what the card names. 11,000 accounts, some 450 answers. Naming a next month that BillTap never read (gate 272's second point) could make a user leave out October's own debt, where November's bill is not on the page yet. So the card never says that such a bill is there; it says to leave it out if it is (`unread`). With that, each answer gives the right sum, but where it already counted a payment recorded on the other month, or recorded later (limit).

## 113. Gate 273 (36/36, the last): two phrases, and a stop

- *What it found* (05_GATE-36.md). Rule 13 held. (1) Rule 14 finds money that left this month by a fall in another month's figures, and its list of figures leaves out the user's answer and a skip, which rule 13 counts. So where October's own statement asks for the whole bill, and the user skips September, October still read paid. (2) A limit says that a payment marked in BillTap as settling the bill settles it (DD-45). That is the default mark, and the words take back rules 10, 12 and 13 for the plainest double payment. In the trial build the rules already win, so (2) and the answer in (1) were wrong in the text alone; the skip was missing in both.
- *Folded,* under the owner's stopping rule (DC-16: ask there too, no new clause), with the five notes. A skip and an answer are figures of their month. The mark says what the bill was, and no more. An older month's bill was out all along, so it may have taken a payment on that payment's own day (note 2); that also drops the difference between an older month that keeps a day and one that does not. A payment for the next month that comes before every dated word of it still says the bill was out before (note 1). Two limits, by a phrase (3, 4).
- *Checked:* the lists again, four new rows, the gate's own histories with their twins (`gate-273`: 11), and the built tests. One expected value of mine was wrong and corrected by hand: with a statement of Nov 8 that shows nothing past due for October, a return of Oct 20 is in it.
- *Not checked by a fresh reviewer.* The counter is used up: 36 of 36. STOP-22.

| Gate | Found | In rule 13 | False "paid" as a fact |
| --- | ---: | ---: | ---: |
| 268 (32) | 3 | 2 | 2 |
| 270 (33) | 4 | 3 | 3 |
| 271 (34) | 3 | 0 | 1 |
| 272 (35) | 4 | 2 | 3, one of them a limit that stopped short |
| 273 (36) | 2 | 0 | 2, one of them in the words alone |

## 114. Stop triage 25 (274): four wording edits, and the owner's word on the last check

- *Its advice:* no further re-gate. Go on to impact round c19 and closing review C32, which reads the whole text cold. Only the owner can waive a cleared gate: DC-17.
- *Two histories of its own,* both in my fold of gate 273, both reading paid. A skip that counted only "from the day this month had been paid as much" passes over a month that owed more than that (H1); and a payment and "That was the whole bill" on one day fell through (H2). Run on the trial: H1 read $0, H2 asked already. Both fixed, in the words and on the trial, with their twins (`gate-273`: 18).
- *How far a skip reaches.* It left this to the designer. With no end, someone whose autopay runs before each statement would be asked every month after one skip. It ends where a later month is shown clear, by a $0.00 of the biller's or the user's answer, since the biller takes the oldest month first.
- *The counts* in APPROACH's first section are taken on this form: the draws of several months in full, and those of one month as they were, since the same small draws gave the same bytes before and after the last edits. The built tests: the same 56 expected values.
- *For the design approval,* by name: its list of eleven (SCOPE.md, Triage 25, question 4). Three need the owner's yes: the same bill again taken for a reminder; a payment of exactly the amount just before the first bill read; an older month never paid. Two are repairs put off and not limits: a fee named in the return's own email (a ticket, P2, for the email reader), and X55.

## 115. Impact round c19: one obligation, and one reading of a repeated amount

- *The round.* 11 missions (`research/IMPACT-c19.md`), 7 answered in full and 4 as far as the code goes, since reminders, the store's writer, card storage and the host adapter are not built. No built reader stands in the way: nothing outside the engine reads what a cycle owes, replay keeps the whole state a decision was taken on, no stored record of these kinds exists, and which month a payment goes to takes the higher figure, as today when the payment that came back leaves the bill owed (probe: a November receipt read while October asks is asked about, today and by the design; once October is answered "nothing due", it goes to November by itself).
- *An obligation that was missing.* Rule 13 reads the bill's other months from the months the read lists. The spec's watch read starts at the oldest payment under watch (07, "Two reads"). So September, open and unpaid, can be left out while October is decided. Probe: October's $100 stated Oct 1, paid Oct 3 and Oct 5, one returned Oct 10: with September in the read it asks, $0 or $100; without it, $0 as a fact, and the return is Correct. That is DC-16's false "paid" by another door. S6 owes a read from the oldest open month, and the month before the one decided, through the next (B3).
- *The change list's eleven points.* Answered at the end of CHANGE.md. One needed words in the rule: the question is worked out for every month of the bill, so a decision about one month can ask about another.
- *The three limits, measured for the owner's sixth point.* 76 of the 117 runs that read paid hold a later statement of the biller's own that gives the same amount again after the payment. The rule took it for a reminder. The evidence was in hand, so by DC-15 it is no limit to accept. The reason for the limit was the cost: asking at every repeat asks in 5,602 of 15,000 months where 40 in 100 have a reminder that ignores payments (337 as the rule stood). But a reminder prints the amount and the due date. A statement prints its own date, and the engine is told which it read (02 "Field meaning"; rule 9). So the two can be told apart, and the clause is narrowed: only a repeat with no statement date is a reminder. One with its own date may or may not count each payment dated before it.
  - Tried first: ask only where the payment is more than five days older than the repeat. It costs the same questions and finds 19 of the 76.
  - *Stored:* one flag, `sent`, on an amount whose day is its email's. Nothing else.
  - *One edge, found while working the rows:* a payment dated on the repeat's day or after it is not in it. Without that, two statements two days apart and one payment after both would ask.
- *The 119 overstated balances, by cause* (the owner's fourth point). Each history run again with one thing put right: 85 from BillTap's own amount being wrong; 5 from a payment that the biller posted late, so that sums met by chance; and 29 where a statement with only a due date, read after a $0.00 and a return, gave the lower and true amount, and the trial build kept the $0.00 plus the return beside it. That was the trial's mistake and not the text's: rule 9 puts such a statement's figures among the others. One of them went from $50 to $100 on reading a statement of $50. Fixed in the trial, and said in rule 9. Drawn histories, each with a statement that prints its date and again with only its due date: 5,000 of 5,000 give the same figures.
  - In one, the dated form asked where the text gives one figure: the balance a dated statement writes stood beside its readings. Fixed the same way.
- *Checked:* 25 rows worked by hand first, in every order, all as worked; in the earlier lists four rows changed, each a repeat with a date, and three in the text of C18-12, (36), (54) and (57). The built tests: the same 56 expected values.
- *Counts on this form,* every one taken again but the months with no reminder, whose small draws gave the same figures before and after. The big test: 52 read paid with money owed (117), 92 too high (119), 20,829 ask (19,655). Of the 499 of check 29, 51 still read paid; of the 20 that were not among them, 1. A returned payment in 20,000 histories: 2 read paid (3), 67 with the five-day exception (74), 411 as built. Payments the biller never got: none of 11,400 runs (137). `everything`: none (3, by reading order). Ordinary months: 1,246 of 60,000 ask, 1,409 with reminders that print no statement date, 8,864 where half of them print one.
- *One run is newly too low,* and still owed: a $5 fee no email named and a $5 payment three days before the statement meet to the cent (limit). It asked before because the trial kept a dated statement's own balance beside its readings, which the text does not say.
- *It is read by no reviewer yet.* It goes to closing review C32 with the rest, by name.
- *Escape:* I measured the false "paid" by what was wrong in the history (an amount, a charge, a late entry) and never by what BillTap held against it. The owner's third and sixth points ask the second question. The sweep now prints it.

## 116. Closing review C32: good with targeted amendments; five findings, all folded

- *The review* (`07_CYCLES/C32.closer.md`): the first cold reading of the whole text since check 36. It ran the big test itself (52, 92 and 20,829, as claimed), 28,000 accounts of its own and 420 checks of acceptance rows. Slices 1 to 4 and C13 are clear.
- *F1, High: a payment that a dated statement leaves out was taken as certain cover.* $100, $40 paid, $60 paid Oct 6 that never arrives, the biller's own $60 of Oct 8: read paid. My clause of round c19 was the example of this and not its cause: it asked where the amount was given again, and not where the statement counts one payment and leaves out the other. Rule 2 now says it for any payment left out. It asks where the payment merely crossed the statement in the mail, too: the emails are the same.
  - *One step further than the review asked:* an email that prints no statement date but gives an amount not shown before is no reminder either. The biller worked it out that day. So only a true repeat keeps the reminder's reading, and the limit covers exactly that.
- *F2, High: seven rows of C18-12 contradicted the rules,* one pair on the same history. Six were left behind by later rules (DC-16, checks 270 and 271, round c19), and one gave one figure where the answer's five days give two. Corrected as the review worked them. *Escape:* my lists are written from the rows once and then kept beside them; nothing compares them with the text again. The review wrote its own from the text. Those are kept now, with the corrected figures (`rows-of-C32`).
- *F3, Medium: a reminder of any amount but the last was stated as owed, on a paid bill, with a high alert.* Also after the user had answered. It asks now. BillTap's own amount counts as shown, on a bill not marked as varying, which the review did not ask for: its email is the same. A statement with a printed date after an answer still stands as the newer word (cost line).
- *F4, Medium: B3's reach stopped at the oldest open month.* A skipped month is closed, and October asks because of it. The read reaches the oldest skipped month with no later month shown clear.
- *F5, Medium: limit 2 told less than it does.* It holds on any bill where the payment never arrived, and for several payments on a bill BillTap has at that amount. Said in full, here and on the owner's page.
- *From its notes:* 40 is the right number of the 52 once F1 is in; the owner's page now also gives the figures that are too low while something is still owed; limit 3 is given with all its forms; goals and the reminder capture are named in B3; "no question on any built test" gains its exception. The trial never held C13: the brief said so wrongly.
- *Checked:* 24 rows changed or new, by hand first. A test of two properties (`last-word`): where the biller's newest word is a dated statement that asks for more than was paid since, BillTap never reads paid as a fact; and a reminder of an amount shown before never makes a paid bill owe as a fact. 4,500 drawn months: 0 and 0, against 85 and 209 on the text C32 read. The built tests: the same 56 expected values.

## 117. After C32: the acceptance rows written out from the text, and the spec's own example

- *Why.* C32's second finding was that nobody had compared the rows of C18-12 with the rules. So I wrote out, from their words, the clauses that no earlier list held, 138 checks, and ran them. I ran the spec's own scenarios about money (05, 07:378-383) the same way, 18 of them, on a bill of one price and on one that varies, with and without a statement before.
- *One finding, and it was in the text.* Step 5's bullet for a past-due notice said that any payment within five days after it may be in it already. The spec's own example says otherwise: two $50 payments, a statement of Nov 1 with $20 past due, $10 paid Nov 3, so $10 (07:383; 05 CYC-41). The text gave $10 or $20: a question the spec has already answered. Row (18) had the right figures all along, and nothing had run it.
- *The change.* A later payment comes off the notice, as the spec has it. It may be in the notice only where something was owed before it, and the payment either explains the notice or is more than the notice asks for. The examples that stood in that bullet stand as they were.
  - *After the user's answer* the text did not say what was owed before the notice, and the trial then asked at any payment. Everything after an answer is read against it, so it is the answer that says it. "Nothing due" on Oct 12, a notice of Oct 22 for $20, $10 paid Oct 23: $10.
  - *Tried first:* to keep asking for any payment larger than the notice, whatever was owed before. It makes row (29) ask in some reading orders and not in others, and the spec's words are plain. The cost is one line in the limits.
- *One deviation of the trial,* not of the text: on a bill that varies, after "that was the whole bill", the month's own $0.00 was taken for a later word on another month. Row (17) has $0, and so has the trial now.
- *One row reworded:* (37), BillTap at 15000. The payment of 6000 is more than the notice of 2000 asks for, so it asks.
- *What the spec's scenarios show now:* all 18 as the spec has them, but for three on a bill that varies with no statement, where a returned payment leaves BillTap's estimate owed and not what was paid. That is as built today.
- *Checked:* 138 from the text, 448 of C32's own, 26 on a notice in every order, 18 on a notice after an answer or a $0.00, and the earlier lists: all as worked, but for a notice read after the payment that answered it (limit). `last-word`: 0 and 0. The built tests: the same 56 expected values.
- *Then every example in the text,* 206 checks written from the rules, the answers, the notices and the limits as they stand. One was stale, and it was a limit: "an account to the cent can be a coincidence" still said that $40 and $20 paid on one day, with a $20 fee and $60 stated, reads as the $40 alone. Since C32's first correction it asks, $40 or $60. The limit now says only "too high".
- *Counts on this form,* every one taken again but the months with no reminder, whose small draws gave the same figures before and after. The big test: 38 read paid with money owed (52 on the form C32 read; 117 after check 36), all of them among the 499 of check 29; none of the 20 is left. 95 too high (92): three runs of one history are new, where a payment posted late makes the sums meet by chance, and it asked before. 56 more too low and still owed (212). 20,827 ask. After an answer 710 of 17,622 fewer ask, all for the notice. The rest as before: `paid-twice` 2, `lost-payments`, `accounts`, `three-months` and `everything` 0; ordinary months 1,246 of 60,000, 1,410 with reminders. 37 of 999 drawn histories depend on the order (41; 139 as built).
- *Escape:* rows were copied into lists by the rule they were about, and a row that restated the spec looked too plain to need one.

## 118. Closing review C33: good with targeted amendments; five findings, and what they led to

- *The review* (`07_CYCLES/C33.closer.md`). Slices 1 to 4 and C13 stand; the approach is right. It confirmed the 117 to 38 on the listed histories, the 20, and 212 row checks of its own. Two High findings: BillTap said "paid" while it held emails that spoke against it, outside every limit.
- *F1, High: a reminder closed an open question.* $100 stated and paid, $10 stated for a new charge, the $100 returned: $10 or $110. "$10.00 due" sent the next day: $10 as a fact, and "paid" once $10 was paid. Rule 2 took a reading that the reminder does not fit for one that falls away. *Folded one step wider than asked:* a reminder settles nothing at all. Every real reading stays as it was, and the email's day is no figure of the biller's for rules 12 and 14 either: with the day moved, a refund told before the reminder was forgotten.
- *F2, High: the older month that took this month's payment, forgotten.* (a) Rule 14 held only where the fall was the payment to the cent, so any late fee hid it. (b) A later $0.00 put the reading aside. Both folded as asked.
- *F3, Medium: the trial forgot a payment whose return the figure before may have held.* The text was right. One sentence and two rows; the trial is mended.
- *F4, F5, Medium:* row (18) gives the figures of the other reading order too; the limits and the owner's page follow.
- *From its notes:* the overview names the four change kinds and the waiver; X55 is the next repair of FEAT-001-S3; that a payment which never arrived reads paid is a limit of its own now; the fee named only in the return's email goes to the owner by name.
- *What I did before sending it back.* The two High findings have one cause. My histories drew what BillTap cannot know (a lost payment, a silent charge), and judged each month by itself. The review drew accounts in which nothing is hidden, and compared the *sum* over the months. So I did the same with everything at once: two months, returns, refunds, a late fee, notices, reminders, prepayments, and the user's answers read off the biller's page (`accounts-in-full`). There, a total that is too low is evidence passed over, or a named limit. More than 100,000 accounts over eight rounds, each round's finds folded before the next:
  - *An older month's own notice or statement can show that this month's payment went there,* after this month's last statement. Rule 14 looked for it only inside this month's own statement. $100 past due with a $10 fee, $100 paid for November, a notice of $10 for October: November read paid, and both months once the $10 was paid. This is F2 by another door. If that payment then comes back, the older month may owe it again.
  - *What was carried into this month ends when the biller shows an older month owing again.*
  - *A first statement read with an entry a week late* left out the payments made before it. The text allows both; the trial did not.
  - *The card took too much off.* Where the other month has two figures too, it took off the higher one. Later the other month proved to owe the lower, and this one was too low by the difference. Now only the lower comes off (`atLeastCents` in `otherMonthsOwe`). To take nothing off, and let the user say this month's part, was tried first: it loses money that BillTap has on neither month.
  - *Tried and not kept:* to ask about the later month too whenever an overpaid older month's payment comes back. It is the question of DC-16 asked twice, in 33 accepted rows, and adds nothing to the sum.
- *What is left there.* In the last 44,000 accounts none reads paid with money owed once both months' bills were read. In 18 the sum is too low and still owed: a price that BillTap does not know, an answer given on the day of a payment on the other month, or a fee that hides a part of a fall. In 18,000 more, each read in a random order, none reads paid, and nine are too low by such a price. X55 can read paid in date order as well, once in some 30,000 of the earlier rounds; the limit now says so with its history. It is the next repair.
- *Counts on this form.* The big test: 36 read paid (38 on the form C33 read), all among the 499 of check 29; 88 too high (95); 20,813 ask. The rest as before: `paid-twice` 2, `lost-payments`, `accounts`, `three-months` and `everything` 0, ordinary months 1,246 of 60,000, 1,410 with reminders.
- *Checked:* the new examples worked by hand first, 42 checks, in every order (`rows-of-C33`); the lists: all as before, no row moved but (18); the built tests: the same 56 expected values.
- *Escape:* I measured the design against what the histories hid. Nothing measured it against what they showed.

## 119. Closing review C34: good with targeted amendments; six findings, and what they led to

- *The review* (`07_CYCLES/C34.closer.md`). Slices 1 to 4 and C13 stand. It ran the big test in all four forms (36, 88 and 20,813, as claimed) and some 27,000 accounts of its own. Two High findings, each a "paid" with the evidence in hand; one text with three answers; one overstated sum with no limit stated; the owner's page; stale sentences.
- *F1, High: the question vanished once the older month was cleared.* The figure is worked out when read, and B3 listed open months, and closed ones only where no day was kept. September missed, October and November paid, November's statement with $0.00 past due: November asks; read again without September, it is paid. *Folded another way than asked.* The review's wording (a month cleared or shown on or after the first payment of this one) mended its example. Read back over six months, it lost others: a payment entered up to five days late, a skipped month with a later one shown clear, a month before the listed one, a month after the next. Each needed one more clause. So the list no longer says which months matter: it takes every month the email store knows anything about, and all between. `read-six-months`: 5,000 accounts, 25,000 months read back; 144 changed by the read as it stood, 72 of them to paid; none by this one.
- *F2, High: a payment on the day of the first statement was passed over.* "Dated before it" is "dated by it" now. My accounts put no payment on a statement's day: I had left those days out once, when the text took such a payment as certain, and forgot it. With them in, two more of the same cause:
  - *A later statement, on the payment's own day and for exactly its amount.* It was taken as paid by that payment. Where the statement also shows an older month clear that nothing on record paid, both are real.
  - *Under a $0.00.* October's $100 with nothing recorded on it, $100 paid Oct 4 and recorded for November, October's own $0.00. Rule 14 looked only at this month's amounts above $0.00, so when November's second payment came back, the first still covered it. It is read under this month's $0.00 as well, as far as its payments cover it, like a refund (rule 4). It asks only after a return.
  - The trial gave the first statement's reading only where no smaller one did; the text says all payments dated by it. Mended.
- *Then I looked at the cost, and found a fault that no review had named.* My tests of ordinary months draw one month alone. Five ordinary months of one bill, each paid in full (`ordinary-accounts`): on the form C34 read, a user whose autopay runs just before the bill was asked **every month**, wherever the biller prints $0.00 past due; with F2 folded as asked, so was everyone who pays on the bill's own day. The next statement clears October, and rule 14 did not let October's own payment explain that, because it is dated by October's statement and not after it. Yet rule 1 had taken it for the payment of that statement. Now it explains it, and nobody of the two is asked.
  - *But a payment can't clear two months.* September missed, and each later month paid just before its bill: September took October's payment and October takes November's. What may have gone to an older month no longer explains this one, so November asks. The question moves on by a month until the user answers once.
  - *A month skipped while it had two figures* may still have owed the higher one.
  - 1,300 accounts of six months: on the form C34 read 19 read paid with money owed; now 3, each a payment on the very day of a first statement, for another amount (limit).
  - *Four more turns of the same arithmetic,* each found by drawing accounts until nothing was left outside a stated limit, each worked by hand before it was changed: where a statement of the payment's own day gives the same amount again, the payment may be in it (rule 2), as rule 3 has it; a reading that holds money which left holds payments of as much; a payment that came back counts in full, whichever month it had paid; and an older month owes again what a later month's payment had brought it, once that comes back. No accepted row moved.
  - *Weighed and not taken:* one sentence in place of all this, "a fall is the higher figure the month had just before, less the new one". It is shorter to read. To build it, every month has to be worked again as of every earlier figure, of every other month too. The arithmetic leaves nothing outside the stated limits in the accounts drawn.
- *F3, Medium: a refund, then a reminder.* One rule said $0, another $100, and the trial both. By DC-15 it is both: two emails speak against "paid". The same for money that a skipped month may have taken. A $40 refund with a reminder of $100 stays $0, as the owner decided (MN-13).
- *A skip ends where a later month is shown clear,* in rule 13 as in rule 14. And one whose price nobody knows may have taken any amount, if nothing was paid on it (rule 14 said so; the trial did not).
- *F4, Medium: one month behind is told a month too much, and more each month.* As built. A limit with its size, a ticket of its own (X64), and a line for the owner by name. No new rule here: it changes what older months owe, which this repair does not touch.
- *F5:* the owner's page. *F6:* the overview, the residual risks, Slice 5's "Preserve" and the two sentences on credits say what the rules say.
- *Checked:* 65 checks worked by hand first (`rows-of-C34`), in every order; every earlier list: no row moved; the built tests: the same 56 expected values.
- *Accounts with everything told by email, payments on a statement's day among them.* 50,000, a fifth of them read in a random order. Of the 44,935 with both bills read 8 read paid: five by a payment on the very day of a first statement, three by a fee on no email. The form C34 read gave 13 in 5,000 by its own count.
- *Six months at a time* (`accounts-of-six-months`): 8,000 accounts, nearly one month in five not paid: five read paid by that same limit, six after a skip. 5,462 state too much; in a further draw 663 of 677 have F4's cause.
- *Counts on this form.* Every one taken again. The big test, `paid-twice`, `lost-payments`, `accounts`, `three-months`, `everything`, `last-word`, the ordinary months and the 999 histories: each number as on the form C34 read, 36 and 88 among them, so none of these tests could have shown any of this. `month-by-month`: eight accounts with a skip no longer ask, rightly. New: `read-six-months`, `accounts-of-six-months`, `ordinary-accounts`, `rows-of-C34`.
- *Escape:* a test that leaves a case out has to say so in what it reports. Mine said "none in 44,000".

## 120. Closing review C35: good with targeted amendments; two findings, both on what the user says

- *The review* (`07_CYCLES/C35.closer.md`). Slices 1 to 4 and C13 stand. It tried item 8, the new arithmetic of rule 14, hardest: its own accounts of three months, with prices that change, fees, refunds, notices and bounces, 10,726 of them without answers, and found no false "paid" outside limit 2 and no wrong sum. 720 ordinary payers: none asked.
- *F1, High: a true "Nothing due" about October made November's debt vanish.* October paid twice, November's $0.00 had used the extra, one payment back. The question sits on October; the money is owed for November. The card spoke of October alone and named November only where BillTap had it owing. *Folded in both places.*
  - *What the card asks.* Everything the biller shows but the months it names, with one line that is always there: "Count anything else it shows, for any month." It keeps DC-16's condition (no debt entered twice) and adds the other side (none left out).
  - *What an answer leaves.* As the review proposed: what had been carried into November ends on the day it came back, once the user has said what October owes. So November asks. As far as something else was left over, it does not.
  - *An answer can open another month.* November was closed by its own $0.00. So an answer is followed by `closuresThatFall` too (B3). My trial programs had left that out, and the review's own copy had it.
- *F2, Medium: limit 3 said that BillTap holds nothing against "paid".* In two forms it does. The review offered to say so, or to ask. The owner's words on DC-15 and DC-16 settle it: ask.
  - *An answer below the least that BillTap had.* October $60 or $100, and the user says nothing: at least $60 was paid by something. November's payment may have done it, so November asks. The least is kept with the answer (`least`).
  - *A skip of a month that the biller had said was past due.* The month after it asks, until one of them is shown clear. One question, since an answer ends it. A skip with no such word stays a limit, now a smaller one.
  - *The third form of the limit,* an answer that already counted another month's payment, is gone with the first two.
- *Four older rows moved,* all of the one kind, an answer about one month: after "nothing due" for October the next month asks where its bill had used October's extra (`rows-266`, twice); a $10 that two months may owe is asked on both ((63)); and after three payments, on a bill whose price is unknown, the next month asks too ((64)).
- *Weighed and not taken:* a check on the whole account, that the months together owe no less than what was billed less what stands. It would catch every fault of this kind at once, and it needs every price and every payment, which BillTap often lacks.
- *New test:* four months, and the user answers each question when it is asked, truly, as the card asks it or for the one month alone (`answers-by-month`). 5,000 accounts for each of seven settings. On this form: nobody answers, with refunds: none reads paid. The user answers what the card asks: none, nor with refunds, nor with refunds, notices and reminders; with changing prices 2, by limit 2. He answers for the one month alone: 3. With skips: 6. All by stated limits.
- *Checked:* 33 checks worked by hand first (`rows-of-C35`); every earlier list: no row moved but those four; the built tests: the same 56 expected values.
- *Found by my own accounts before the next review.* The test of answers left two accounts of 5,000 that lost a question. I then drew accounts with skips and with refunds, and no answers at all. Four ways were left in which an open question vanished and the next bill read paid. All four are in rule 14, and all four are fixed there:
  - *The month after.* November asks because of an answer about October. December's bill, with its payment made just before it, shows November clear, and only that payment can have cleared it. November's fall was not seen, since its own figure had been $0.00 all along. Now what was left over for it and came back counts as owed again.
  - *A skip in place of the answer.* October's question is open and the user skips October. The question went, and with it what November owed. Now a skip does what "Nothing due" does.
  - *An extra payment on a month whose own bill said $0.00.* All of it is left over, whatever that month cost. BillTap measured it against the month's price.
  - *A refund and a bounce, and nobody answers.* October paid twice, one $100 refunded, the other payment returned: $0 or $100. November's payment is made just before November's bill, which shows October clear. BillTap closed October's question and called November paid. This one needs no answer and no skip: two emails were in hand. *The rule now:* a figure of the biller's shows at least as large a fall as the month had open. So a question that a later bill settles goes on to the month whose money may have settled it.
- *And one where the trial, not the text, was at fault.* Accounts with notices, reminders and refunds, drawn as a last check before the review, gave one of 5,000 in which the user answered truly and in full. October asks. "Nothing due" is right, for an extra payment on November had paid it. Then that extra comes back, and BillTap said paid. Rule 13 had it: an older month may take what was paid beyond this one's bill, up to the day it was closed *or answered*. The trial looked only at the arithmetic, and the $0.00 that arithmetic needs is overwritten by the answer. So the answer keeps the question's higher figure too (`most`, beside `least`). Five rows of two kinds; every earlier row stands.
- *Why it was missed so long:* of the 50,000 accounts of two months 657 have a refund and 11,005 an answer, few of them together with a payment just before the next bill; and two months can't show the month after. A skip was drawn only on days before any question.
- *Checked:* 72 checks worked by hand first (`a-question-settled-later`). One of my rows was wrong by rule 1 and one by the rule on unknown prices; both are corrected there, not in the trial. Every earlier list: no row moved.
- *One count of mine was wrong.* I had said that both bills were read in 44,935 of the 50,000 accounts. That number was 50,000 less those that were wrong with a bill unread. The test counts them now: 33,434, and 12 of them read paid.
- *Counts on this form.* 36 of 318,243 runs read paid with money owed, 88 too high, 20,813 ask: the same as on the form C35 read, run for run. So are the ordinary months, the three-month accounts, the histories and the last-word test. In the others a few more ask: 5 of 20,000 (`paid-twice`), 7 of 50,300 runs (`everything`), 23 of 9,569 where BillTap misses payments. None reads paid that did not. `month-by-month`: 6 in place of 15. The built tests: the same 56 expected values. The new examples are in the text of rule 14.
- *One fault of the trial on the way:* what a month had open was first worked out without its own $0.00 where a later figure had taken its place. It asked 90 needless questions in 20,000 histories. Found by comparing the counts, fixed, and the counts begun again. The text was right. After the last one above (`most`), the tests that have answers in them were run again; the others can't reach it. The big test was run in full once more on the final form: the same run for run.
- *Escape:* I read the question as BillTap's, a figure for October. The user reads it with the biller's page before him.

## 121. Closing review C36, the owner's DC-18, and a check of what the engine drops: five known defects, none folded into C12

- *The review* (`07_CYCLES/C36.closer.md`). Good with targeted amendments. It tried items 9 and 10 hardest. Both hold. It found no question that the text would not ask, no figure too low outside the limits but for three findings, and the owner's sums right. I ran each finding again (STOP-23) and confirmed each.
- *F1, High (X66): a past-due amount for a month before the bill's first one is dropped.* *F2, High (X67): a past-due email without an amount is dropped.* Both as built. Both lie before C12: the claim never reaches it.
- *F3, Medium (X68): a payment recorded ahead that paid an older month and comes back,* three uncommon forms, in rule 14. The fix of its cause goes with the first-$0.00 defect, X55: both ask what cleared an older month, and when.
- *The owner's decision* (DC-18, `../OWNER-2026-12-28.md`): not limits. X66 and X67 block the release, X68 is part of X55 and due before S3 closes, and no acceptance for host integration while any of them is open (D-019).
- *Done with it.*
  - `BUG-001` and `BUG-002`, each with its history, cause, expected behavior, components and acceptance. X55's entry holds X68.
  - X66's assumption, that BillTap lists no month before a bill's first due date, read in BillTap at the pinned commit: it holds, with two exceptions (BUG-001).
  - Condition 4, whether either undermines C12, run on the trial: with a month for X66's amount, or an amount in X67's email, rules 1 to 14 give the right answer or ask. Neither does. X66 is to be designed with X64.
  - The gate: `npm run release-gate`, which reads each defect's own item. 14 tests.
- *What the text says now.* C12 has "Known defects, not limits", apart from its limits. The limit "Money recorded on this month" no longer says that BillTap has no word: it has one and drops it, X66. Rule 14 says that money carried in from more than one month is read together, as the trial does; the text had promised more than was built in the trial (form (c)). B3 says what happens where no month before is listed. No rule changed, and no count can move.
- *Why my tests never drew the first two.* Every drawn account begins with a month that is clear or that BillTap lists, and every drawn notice has an amount. Both are kinds of input that I had left out, and no count of mine can speak for them. The third needs a payment recorded on a month whose bill is not out, an older month that it cleared, and its bounce; my accounts did not bring the three together. The two found afterwards were left out in the same way: the tests in which BillTap misses payments let none of those bounce, by a condition I had written myself.
- *Escape:* I tested the rule against what reaches it. What is dropped before it I had taken as given.
- *So I went through all of it before the next review:* every row of the rule table that ends in Ignore, Alert or a question that leaves the bill as it is, and every amount that a claim carries, with one question: can it speak against "paid", and does it leave a trace? Each that could and did not was run on the trial, on both kinds of bill (`dropped-before-the-rule`, then 48 checks worked by hand, X68's forms among them; 90 since C37).
  - *Two more defects, both as built, both before C12.* X69: a bounce that fits no payment on record gives an alert on an open month, "Which payment failed?" on a closed one, or nothing where it is taken for an older bounce; none of these leaves a trace, and the next payment closes the month. X70: a "remaining balance" or "amount due" on a receipt or a bounce email is in the record, and no code reads it.
  - *Two more forms of X67:* a past-due email with an amount and only a due date (BillTap asks about the month before), and "No payment received", which the specs put under Other.
  - *None of the four undermines C12:* with the missing fact given to it, C12 is right or asks (the same program).
  - *What else ends in silence, and why it stays:* what the user or the trust rules put aside (trash, set aside, a copy, spam, an unverified or unbound sender, an earlier sender); a statement that two bills could own (a stated limit); a notice that later payments had answered (C12 keeps its figure); claims that speak for "paid". X43, one claim that silences another, and X65, the fee, are on the list already.
- *Not folded into C12.* The owner separated what lies outside it (DC-18), and asked that it stay bounded (DC-16).

## 122. Closing review C37: good with targeted amendments; the list of what is dropped was not complete

- *The review* (`07_CYCLES/C37.closer.md`, dispatch 282, digest 56f9b6d1). No High finding, three Medium, class minor-local. No rule of C12 changes. It drew about 11,500 accounts of its own, compared after every day, and each one that read paid falls under a stated limit or a known defect. It agrees that none of X66, X67, X69 and X70 undermines C12, that X66 goes with X64, and that the three limits are true and reasonable.
- *F1 (X71): while BillTap asks "Which payment failed?" or "Check this payment", the month stays paid,* also where the money is owed whichever answer is true. By the specs' letter (03; CYC-33), and against DC-15's words on the reminder.
- *F2: X67 to X70 were stated too narrowly.* A cancellation that is ignored with no card (X69); the balance on a refund's email or a scheduled notice (X70); a past-due amount under "Amount due" (X67); a fourth form of X68. Each acceptance would have passed with these open, and so would the gate.
- *F3 (X72): the amount on a verified bill is dropped where BillTap read it by its general rules, or the template's stamp is old.*
- *Each run again and confirmed.* Three more forms came with it: X69 from an earlier sender, X67 in another currency, X72 with a replaced template, parts that disagree, only "Balance", or BillTap unsure of its own read.
- *Why I missed them.* I had gone through the rule table by reading it, row by row, and named what came to mind. F1's rows I had even listed, as questions. F3's row ends in "Statement", which I had not looked at, and F2's forms are the same rows with another amount in the claim. A list made by hand can't show that it is whole.
- *So now a program makes the list* (`every-kind-of-email`). It takes each of the eight kinds of claim, with no amount, each amount the record allows, and the paid amount beside one of what is owed; each date meaning; each way an amount can have been read; the current, a new and an earlier sender, and one for two bills; the inbox and spam; five ways in which a month can be paid; with a number, another number and none. 14,888 cases with up to two circumstances away from the ordinary (2,232 of them with at most one), and 1,714 with the email before the payment. Whatever can speak against "paid" and leaves the month paid is printed, by rule. Going from one circumstance to two adds one group, the bounce whose day can't be placed, which is X71 (b). The program names the defect of each case, X67 or X69 to X72, or why it is none, and it fails if a case fits nothing. None are left over. What is no defect is of four kinds: the trust rules (spam, an earlier sender); a bill dated after the due date, which is the next month's; a notice dated before it, which is about the month before; and a bill's past-due amount, which speaks through a claim of its own. X66 needs a month that is not listed, X65 a field that does not exist; neither is an input that the program can make. It takes one claim at a time: two in one email are X43's.
- *C12 states the whole table now,* by what the email says and what BillTap does with it, in place of single examples. Each defect's acceptance asks that the program print none of its rows.
- *The gate.* C37 made it pass with a defect open in two ways and saw a third. All three are closed: the IDs that must be on the list are written down and pinned by a test, a `blocks` that names nothing is an error, and X68 has its own gate. 16 tests.
- *One figure questioned:* 3,665 questions in 20,000 histories of `paid-twice`, where C37 got 3,680. The page counts a fixed bill of $100, as it says; C37 ran half of them on a bill that varies. Run again on the final form: 2 read paid, 3,665 ask.
- *Escape:* the same as §121's, one step on. I had checked that what I listed was true, and not that the list was whole.

## 123. Closing review C38: good with targeted amendments; one High, new with C12

- *The review* (`07_CYCLES/C38.closer.md`, dispatch 283, digest c3378f28). 29,800 accounts of its own, compared after every day. It agrees that none of X65 to X72 undermines C12. Class minor-local.
- *F1, High: a mere reminder took a past-due notice's place.* $100 stated Oct 1, a payment of Oct 5 that never arrived, a notice of Oct 22 for $100, "$100.00 due Oct 15" sent Oct 25: $0, where today's code says $100. "A notice older than the newest of two or more own amounts is left out", and the reminder counted as the newest. Rule 2 says that a reminder settles nothing. *Folded:* a mere reminder is no such amount. `combineCycle` leaves the notice out now, and not `figuresShown`, since only the first knows BillTap's own amount and the answer.
- *F3, Medium: money that had paid two months counted as left over for each* (rule 14, "What was left over came back"). *Folded, and then one step wider* (below): what else was left over is taken at its least.
- *F2 and F4, Medium: forms of X71 and X72 that no text named.* A receipt for less than BillTap counts, an assumed autopay moved to a later day; a card's bill with only a minimum due. BUG-005 and BUG-006 are wider, and the program draws payments that the user entered or that BillTap assumed, and cards: 29,122 cases now, up to two circumstances away from the ordinary, and before the payment. None is without a place.
- *Its observations.* The release gate could pass in three more ways, all closed (18 tests): an item that is not this defect's own, a gate that is there twice, a gate without a result. The four reasons for "no defect" are in C12 and on the page. A skipped month whose payment bounces: the month that then reads paid is the *next* one, or an older one. The limit says so now.
- *Why I missed F1.* None of my count programs drew a reminder after that month's own notice. `accounts-in-full` and `answers-by-month` draw a notice only for the month before, and reminders only in the first eleven days.
- *New test, everything at once* (`accounts-all-in`). Four months; bills and second bills; notices before and after the due date, with a late fee; up to two reminders a month, before and after a notice; up to four payments on one month, some recorded on the month before or ahead; returns, refunds, skips, changing prices; true answers or none. Compared after every day. On the form that C38 read, 600 accounts showed F1 once. On this form 9,400 accounts: each that reads paid with money owed has limit 2, a refund with no figure after it, a skipped month, or X68. No other cause is left, among the figures that are too low (2,200 accounts) neither. It also gave X68 a fifth form.
- *Three more ways, found by that test before the next review,* all in the same sentence of rule 14, "as far as nothing else was left over". Each needs a month paid beyond its bill, a later month that used the extra, a bounce, and a skip or an answer for the one month.
  - The month's own $0.00 had counted the payment that came back. All that was paid after that $0.00 still counted as left over.
  - A payment recorded on the month before its bill was out had paid an older one. It still counted as standing for the month itself.
  - The month's first bill said what was left after a payment of its own day. It was taken for the whole bill.
  *So "nothing else was left over" is now said on the least that can have been:* what stands there, less the larger of its first statement and BillTap's amount, less what older months may have taken. What *may* have been carried is still taken at the most. My first form of this took the least for both, and three drawn accounts showed at once that it was wrong.
  - *How the search was cut down:* accounts of one price and of changing prices apart, a skip for one month in three, up to four payments on a month, nothing recorded ahead, and for each account that reads paid whether the skipped months' own payments leave as much short. On bills of one price every one is explained: the skipped month is short, or its payment had paid an older month (the limit on a skip). On bills that vary what is left is a month whose price BillTap doesn't know (limit).
  - *One expected figure of mine was wrong,* and not the trial: paid again on the month after the bounce, all is covered, and BillTap asks. A payment made later was never among what was left over by then. That is a cost, as before.
- *Checked:* 102 checks worked by hand first (`rows-of-C38`); the form C38 read fails 26 of them, this one none. `dropped-before-the-rule` 93. Every earlier list: no row moved.
- *Escape:* a rule written in one place (rule 2) and a sentence about storage in another. I had tested the rule's own examples, and not the sentence against the rule.
- *And beside today's code, day by day* (`accounts-all-in`, `AGAINST=1`): F1 was a history that today's code has right, and none of my programs asked that question of an account. Now each account is read by both. On the form that C38 read 106 of 900 accounts have a day on which today's code shows at least what is owed and the rule less, 8 of them paid. On this form none of 3,200 accounts, over 47,792 days: with and without skips, refunds, heavy overpaying, changing prices and bills that print only a due date. On 1,428 days today's code reads paid with money owed and the rule does not. This check goes with every later change of C12.

## 124. Closing review C39: good with targeted amendments; one High in rule 2

- *The review* (`07_CYCLES/C39.closer.md`, dispatch 284, digest f49c8701). 1 High, 2 Medium, class minor-local. The three limits stated truly; none of X65 to X72 undermines C12.
- *F1, High: rule 2 took a later payment into an earlier bill.* $100 stated Oct 1, paid Oct 3; a new $50 charge stated Oct 7 ($50); $50 paid Oct 8; $0.00 of Oct 12; the $50 returned Oct 14. $50 owed, today's code $50, C12 $0. $100 less the later $50 is the second bill to the cent, so the true reading fell away. *Folded* in rule 2, "A payment made on its day or after it may only seem to be in it". Wider than the reviewer's sentence in one point: the payment left out may itself be dated after the statement (then only possible).
- *F2, Medium: "at its least" was not the least* (rule 14). Money left over may have gone to a raised bill, a new charge, a refund that was told, or another fall of the same month. *Folded* as the reviewer proposes: nothing else is set against it, and BillTap asks. This is DC-16's way. The sentence had been corrected three times, each time for one more place, and C38's correction, mine, was one of them. The clause and its helper are out of the trial. On a fixed bill it now asks what a varying one asked before. One payment that came back is taken from one fall of the month, not from each: without that the higher figure was $200 where $100 can be owed.
- *F3, Medium: X71 left out a payment still to come* that the user had marked as made. *Folded:* C12's table, `BUG-005` (i), the owner's line 15. The program skipped those cases without a word; it draws them now, and a receipt for less than the user marked at any later day, (j).
- *Its observation on the gate:* an entry with both an item and a gate was judged by the item alone. An error now, and so is one item for two defects.
- *Why I missed F1, and what I changed.* All my programs drew at random, from amounts such as 100, 60 and 40, and told a new charge only by a past-due notice. F1 needs a second bill and amounts that fit by chance. **A new program goes through every small history of one month** (`every-small-history`): each order of payments, new charges, bills, a notice, returns, refunds and the next month's bill, up to five steps after the first bill, with 50 and 100 only; the biller's own account beside it after every step. On the form that C39 read it finds F1 at once, and *two more of the same family that no review had named:*
  - *A refund and a payment left out.* $100 and $50 paid on a $100 bill, the $50 refunded by email, then a new $50 charge stated: $0, with no question. Rule 2 said "may be in it or not" of a payment left out; the trial did that only where payments alone made the sum.
  - *A refund told after a bill was taken as surely in it.* $100 paid, $50 stated for a new charge, $100 paid, $50 refunded, the first payment returned: $50 against $100.
  Both are in rule 2 now, under "A refund an email told of".
- *What is left in that search* is the limit on a payment recorded after a statement that already counts it, and the one on a charge that no email showed (a $0.00 bill can hide a new charge under a credit).
- *`accounts-all-in` draws new charges by a second bill now,* and amounts that repeat (`CHG`, `EQ`).
- *And two more in rule 2, from the same tests, before the next review:*
  - *A bill and the usual reminder on one day.* $100 paid, a dated bill for a new $50 charge, and "$100.00 due Oct 15" sent that day: paid. Of one day only the larger amount was read, and that was the reminder's. The same kind as C38's F1, one sentence further. A mere reminder never stands in place of another statement of its day now. `accounts-all-in` found it once it drew second bills.
  - *A payment on the very day of a later bill.* $100 stated, $50 paid, then $50 stated and $50 paid on one day: BillTap took the payment as made after the bill. If the bill had it, $50 is owed. No limit said so; the owner's line 9 speaks of the first bill only. Either is possible, so it asks (DC-16, D-018). It costs little: 700 of 4,500 test months ask at some time in place of 649, and at their end none more. It takes a special case out of rules 2 and 3 (`onDay`), which had said the same of a payment that may have gone to another month.
- *`every-small-history` over two months* (`every-small-history-2`): payments on either month, November's own later bills, the user's true answer to what the card asks, or a skip. 10,216 histories five steps deep with true answers: none too low. With skips, only what a skipped month's own payments leave short (limit), and a month whose repeated amount hides a new charge (named in the limit on the user's word now). Several emails on one day: only a return dated on a bill's day is left, which 03:161 settles (limit). In 30 of 3,820 such histories today's code has the right total and the rule less, all of one kind: a month paid twice, its own $0.00, the next month's $0.00, and the return of that very day. Today's code reads every bounce on an overpaid month as owed. The limit and the owner's line 7 say so now.
- *The counts, every one taken again on this form.* The big test: **32** of 318,243 read paid with money owed (36 before; the four that went had a second bill of the very date for which a payment was entered late), 88 too high as before, 21,006 and 19 ask (20,794 and 19). None is newly wrong: the 32 are all among the 36. `accounts-in-full`: 12 of 33,433. `answers-by-month`: the same 11 of 35,000. Ordinary months: 1,380 of 60,000 ask at some time (1,246), 1,564 with reminders (1,410), 9,651 where half the reminders print a new date (8,865); at a month's end hardly more than before. `accounts-all-in` with new charges and equal amounts: each that reads paid with money owed has a stated limit or X68. Beside today's code: 3,726 accounts, 60,847 days; one day on which today's code has at least what is owed and the rule less, after a reminder that prints a new amount and leaves out what is past due (today $200, the rule $100, owed $160).
- *Checked:* 66 checks worked by hand first (`rows-of-C39`); the form that C39 read fails 29 of them. Rows (70) and (71) of C18-12 move where a fixed bill now asks, and (72) is new. `rows-of-C38`, `rows-of-C35`, `a-question-settled-later` and `rows-later-word` have the same new figures; no other earlier list moved but for four figures in which a payment was made on the day of a later bill: in (55), in (57), and two controls of (69). They ask now. The built tests: the same 56 expected changes of 1,432.
- *Escape:* random draws show how often something happens, and not that a kind of history is right. The search over small histories found F1 on its first right run, and it would have found it before C32.

## 125. Closing review C40: good with targeted amendments; two High; the limits are reached

- *The review* (`07_CYCLES/C40.closer.md`, dispatch 285, digest 640fbc95). The findings, what was confirmed and the direction are in `STOP-25.md`. Nothing is folded into the design text yet.
- *F1, High:* an email with no printed date at all. Rule 9 speaks only of one that prints a due date. *F2, High:* the bracket "Only possible where the one left out is itself dated on its day or after it" was mine, in item 14, to save questions; it costs a false "paid", and saves 2 questions in 3,820 histories.
- *Why I missed them.* F2 was in my own output: `every-small-history` with `PRE=1` printed it as `PAID, today low too`, and I filed the whole group under one limit without reading each. F1: none of my programs drew a bill or a reminder with no date. The field has three values, and I had drawn two.
- *Drawn since* (`every-small-history-2` with `RV` and `UND`): two more of F1's family, in the month itself and for a past-due amount.

## 126. C40 folded, on the owner's DC-20 (2026-12-29)

- *F1 (High), and two more of its family.* Rule 9 gains the owner's distinction (D-020). An email's own marks show a duplicate: the same message, or the printed date of the statement before. The same amount shows nothing by itself. What an email with no statement date gives a second time is read with it and without it. The same for the $0.00 it gives an older month beside its own bill repeated.
- *My first form was too broad.* It let no undated email clear another month, and broke five built tests of S-76, where such a bill comes for the first time. A figure not given before is the biller's word of its day, as built.
- *A third form, found by my own accounts after that.* I let `accounts-all-in` send bills again on any day. October's bill, sent once more after its due date with no date, goes to November (as built), and its "$0.00 past due" cleared October, which nobody had paid. Today's code does the same. My short histories could not hold it: I had them send a bill again only before its due date, since "later it belongs to the next month". That was true, and it was the defect. So an email with no date is now also compared with the bills of older months, by amount and past due. The search sends any earlier bill again on any day (`RO`). No built test moves.
- *An email that prints only its due date, with a month's own amount again,* stays rule 2's reminder. DC-20 read strictly would ask there too. It is line 8 of the owner's page, with what asking costs, and needs his yes by name.
- *F2 (High).* The bracket is gone from rule 2. On the first statement read, rule 1 and its limit stand.
- *F3.* The limit on a payment recorded late now covers any amount, where the statement holds a new charge. *F4.* The owner's page: line 5 takes in what went into a later month and out again; line 9 says on which bills the day's payment counts for any amount.
- *Searches on this form* (every short history, `every-small-history` and `-2`, 37 lists, 384,486 histories): each history that reads too low was sorted by a program from the history alone, not from the answer. Late entries: 244 and 157, all a payment on record after a statement that counted it, or a charge under a $0.00. Bounces dated on a bill's own day: 303, 63, 349 and 53, all of the limit of 03:161. The rest: a skipped month's own payments, or an answer for one month alone. No other.
- *Accounts on this form,* bills sent again on any day or printed without a date (`accounts-all-in`, `RESEND`, `UND`): 1,734, of which 32 read paid at some time, by limit 9 (30), a skip and X68. Beside today's code, 400: none worse.
- *Counts retaken in full* after the last change. The big test: 32 read paid, the same as before; 17 runs more ask. Cost: 17,959 of 60,000 ordinary months ask at some time where 40 in 100 bring a reminder with no date at all.
- *Two emails of one day,* one with only a due date and one with no date, both for the same amount: the first took the second's place, and a paid month did not ask. Now the second is kept.

## 127. C41 folded (2026-12-30)

- *F1 (High).* The owner's rule for an email with no date was one kind of email too narrow. An older month's past-due notice, sent again with no date after the next month's due date, goes to that month (as built) and lowered it as a fact. Rule 9 compared with bills only. Now a past-due amount is read both ways also where any email gave an older month that amount before. Rows (73). C41 tried the repair on its own copy: 12 of its 2,500 accounts read too low before, none after.
- *Why I missed it.* My searches sent *bills* again on any day, and never a notice. The kind of email was not varied, only its day. `every-small-history-2` now sends notices again (`RN`), past the next month's due date (`UPTO`), and `accounts-all-in` does so in four months (`RESENDN`).
- *Two slips of my own, found by the wider search.* The form that C41 read took an email's past due as $0.00 when it compared it with an older bill, and let a bill that showed one month past due stand as a $0.00 for the months before that one. In 13 of 18,741 histories October then read paid, each with two emails sent again after November's due date. The text said "had not shown it past due"; it now says "showed nothing past due".
- *F2 (Medium), the permanent tests.* A predicate alone would have excused C40's own history. Slice 5 now needs a reviewed list of the histories excused, and a proof that the search fails on the forms that C39 and C40 refused.
- *F3 (Medium).* A dated notice about an older month, or a first one, lowers the newer month as well. Older than this repair: X75, `BUG-009`, on the release list as proposed. Not folded into C12: which month a notice means is X64's question, and the dated notice is the biller's word of its day (03:161).
- *F4 (Medium).* The owner's page: where today's code still says that money is owed and the rule does not, one more kind is named.
- *Run again on this form* (the change touches only what an email with no date gives): every search with such an email, 296,274 histories, sorted by the same program, nothing new; `accounts-all-in` with bills and notices sent again, 2,756 accounts, 47 read paid at some time, 43 by limit 9 and four by a skip; beside today's code, 700 accounts: none worse. Every row; the built suite, 56 expected failures.
- *A limit named for the first time:* a receipt with no date and no number, sent again a month later, counts as that month's payment (as built).

## 128. C42's four corrections, on the owner's DC-21 (2026-12-30)

- *F1 (High).* Rule 9 said how such an email is read for its own month, and not that it may speak for no other. It now shows no month clear, ends no doubt (rules 13 and 14) and lifts no skip. The day on which a skip's doubt ends passes such figures over.
- *The part that nobody had tried,* a past-due notice sent again with no date after the skip: in the form that C42 read it opened the skipped month as a fact, and the next month read $0. Now the skip stands and the next month asks. With its own date, or for an amount not given before, the notice opens the month as before. A repeat before the skip leaves no two figures on the skipped month.
- *F2 (Medium).* B3 names every field that `cycleFacts` works out. Two guards hold it: a check at compile time that the view's type carries every field of the facts, which refused each of seven fields taken out in turn; and a test that hands every month over as B3 says, after every email, and compares.
- *F3 (Medium).* A payment of the skipped month that came back counts as the biller's word that it is owed, in either order. What is left of the limit on a skipped month is an older month that the payment had paid.
- *F4 (Medium).* The search skips a month that owes, before and after an email says so. After a skip the biller's account is kept by month. The excuse covers what the skipped month itself still owes, and an older one, and not the next month. On the form that C42 read it fails, as it must.
- *The last check of F4 found one more reader of F1's.* "The same history without its repeated emails never gives a higher figure": the old bill, taken for November's, also dated the day on which November's bill came out, and so ended a doubt of rule 13. The approved words cover it ("rules 13 and 14"); the trial did not follow them there. It does now. The same check found X76, which is older and outside the four corrections: `BUG-010`.
- *My own slip while doing it.* My first judge asked that the next month show all of the biller's money even where the skipped month had been opened again and the total was right. It is now judged by the total there.
- *My own correction reached one step too far, and is put right.* The repeated notice was compared with the past-due amounts of any older month. A bill that prints only its due date says which month it is for, so it is no older month's. In 1,200 accounts read beside today's code, two such first bills showed a skipped month past due and did not open it, because the month before had once been past due by the same amount. Now only an amount given for that very month counts as said again there. The rule's own words, "no date at all", covered it; an example is added. (With the past-due line dated by the due date, as BillTap may read it, it is X67's: a line in `BUG-002`.)

## 129. The targeted verification (288): verified with amendments (2026-12-30)

- *Verdict:* no correction is invalidated, nor the design. Three amendments needed, two advised, all five folded. The report is `dispatch/288-verify-c42/out/V288.verify.md`.
- *1, High: F3 stopped where a month between had been shown clear before the bounce.* September and October paid, November's bill with $0.00 past due, September's payment back on Nov 3, September skipped, $100 paid for November: all three read $0, and $100 is owed. Rule 14 ended a skip's doubt at any $0.00 of a later month, also one older than the word that the skipped month is owed. Now only a later one ends it. The verifier wrote the sentence and tried it.
- *One thing done otherwise than on the verifier's copy.* Its try switched the new condition off altogether where any returned money had already left this month. The text says "one return counts once". The trial now takes off the amount that has moved, and the condition always holds.
- *2, Low:* the trial let a repeated $0.00 count as a fall of the older month, "$0 or $200" in place of "$0 or $100". It follows rule 9's words now.
- *3, Medium:* one proof run for each correction alone, since F3's failure would have hidden that F1 was never drawn; the check on repeated emails with its two honest exceptions; a start with three months.
- *4 and 5, Low:* S6 runs the test of the view on its own hand-over; rule 9 names a past-due amount given before for that very month, in an email with only a due date.
- *Outside:* X77 (`BUG-011`), too high, never paid, as built.
- *Nobody but the coordinator has checked the five together.* The owner is told so.
