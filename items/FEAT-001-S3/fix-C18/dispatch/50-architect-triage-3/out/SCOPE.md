## Direction

The smallest coherent repair is the ten entries as a set. All ten stay in. The ten chips stay out as tickets. Nothing here needs the owner. Three entries need a correction before the gate:

1. **C1 leaves one member of F1's class.** Only a key that `holdsEmailState` reaches the lineage branch, and that test counts live allocations only (`displace.ts:43-47, :58`). A replaced key whose only email state is an ended payment is never moved, so its row stays on a key no reader sees. Observed (probe G1, seeded records): a $100 email payment of Oct 17 returned Oct 19, the user's $40 entry of Oct 20 marked as settling the bill, and a successor listing the key in `replaces`. The replaced cycle read $60 remaining. The plan held no move. The successor read settled, $0. With the allocation re-keyed by hand it read $60. C1 says "Which cycles are displaced at all is unchanged"; for the lineage branch that is the line to change.
2. **C9 (c) applies D-012's tie-break to a different figure.** Stored: "$0.00, nothing due" as of date D. Then a verified statement of D states an amount due. Under (c) the closure stands and the cycle reads settled. D-012 gives the clause one purpose, that the same statement read again changes nothing. That needs equal date and equal amount, no more.
3. **C10 belongs, and needs a ruling.** It is 03:161 in the other reading order. It departs from the letter of 03's Statement row, so the coordinator records it as a proposed rule, as D-012 was.

One misreading drives several items, the one triage 1 named: a tie-break taken for a rule. C2 settles equal end instants by id text. C9 (c) settles equal dates by which figure was read first. Each makes the result repeatable. Neither says which answer is right, and C9 (c)'s can read settled where a verified statement says money is due. Where content cannot decide a tie, take the reading that keeps the reminder (principle 7) and record it as proposed.

The rule at its scope:
- **Statements.** A dated figure from a verified statement, $0.00 included, is the cycle's balance as of its date in whichever order it is read. It closes the cycle only when nothing is owed as of that date. The newest date governs. Two different figures of one date need one tie rule for every place a figure is stored (the expected amount, the assertion, the closure). That rule is T-X15's and is not settled here.
- **Lineage.** With a successor, everything the module holds under the replaced key moves: every allocation and the cycle's fields. A key holding any allocation holds email state for this purpose. Without a successor nothing changes; S-64 case e is that case.

Beyond the listed ids:
- **Most of the chips are S6's or the parser's, not S3's.** X10, X11, X13 (i), X14, X17 and X20 say what the unbuilt application layer must do. File each where S6's design will read it (`context/CONTRACTS.md` at S3's close, and S6's item), as T-X6 was. A chip that sits only in this fix's `CHIPS.md` will not be read there.
- **C10 does not carry two conditions of the path it extends** (A30 (1)).
  - A return dated only by its sent time. Statement first, it reconciles (pinned, `reviewCycle16.test.ts:69-72`). Return first, the statement closes today with no question; with C10 the cycle would owe the payment with no question (probe P2, the C10 state hand-edited). C10 improves that order, but the two orders still end differently, because a failed payment keeps no record that its date was a sent date (`decide.ts:321`). Name the pair in the competing pairs; chip it with T-X16 if it takes a record change.
  - An undated statement. That is X16.
- **S6's instant obligation as drafted allows equal instants.** See C2's row.

| Item | Disposition | Reason and evidence | Follow-up | decided-by |
|---|---|---|---|---|
| C1 | `fix-now` | F1's root, the P1. The move re-keys live allocations only (`displace.ts:60-61`), while an ended payment's row and the add-back that reads it follow the allocation that last held it (`combine.ts:293-298, :151-156`). Reproduced through `decide` and `displace`: the successor reads settled, $0, where the replaced cycle owed $100 (p1-g1 H1). DD-09 has the state move "to the replacing key". As drafted it leaves the member in Direction (1): observed, probe G1. G1's records are seeded; each is a shape Auto, a correction or the host writes, and the lineage it needs is the same host obligation F1 needs (H-03). Counterexample tested: S-64 case e says such a key is not displaced. That scenario has no successor (`displace.test.ts:242-262`), where nothing can be moved, and it stays as it is. | Yours, with the gate: in the lineage branch a replaced key that holds any allocation is moved. Acceptance beyond H1: G1's successor reads what the replaced cycle read; S-64 e still plans nothing. The widened entry takes impact research as usual. | architect-recommendation |
| C2 | `fix-now` | F6's first half, and what C1 and C7 stand on: both place an ended payment by the last-held rule. Two rules exist today (`relate.ts:94-98` by array position; `combine.ts:293-298` by end instant, then id). They disagree in 30 of 128 two-allocation cases and can turn a Reopen into an Alert (c1-gA A-M04, E2, E10). The rule is the notes' own (A29 (3), A30 (3)). One gap: "ties by id" decides when two allocations of one payment carry the same end instant, and an id carries no order of creation (DD-12; ids sort as text, c4-g5). All reversals of one call share `now.device` (`decide.ts:325, :841`; VERIFICATION-2, unasked question 3), and "never run backwards" allows the same instant across calls. On such a tie the row can land on the cycle the payment left. Supported inference, not enumerated by a run: no built path gives one payment two ended allocations with equal instants inside one call. | Yours as drafted. Make the premise exact: S6 gives each end mark of one payment's allocations an instant strictly later than those already on that payment, or the rule says what breaks an equal-instant tie by meaning. The id stays only as the last resort for malformed state. Record that wording as S6's obligation at S3's close. | architect-recommendation |
| C3 | `fix-now` | Class (A): a supplied order reaches the result. The owner's request and D-008 put the class in the item, and F2 names it. Impact rounds c3 and c4 list the positional reads (c3-g2 M08; c4-g2 M05; c4-g3 M09) and reproduce outcome changes: Auto or Ask by which paid amount is listed first (c4-g2 M07 D2); a minimum-due target taking the amount due or the balance by order (c4-g2 M08); the cycle of a payment by allocation order (c1-gA E9, E10). No test pins a supplied order (VERIFICATION-1 P11). Triage 1's three cautions are answered in the entry. Two things are new. The entry makes choices no spec states (the earlier-dated of a failure and a return decided first; the statement balance ahead of the amount due for a minimum-due target; the amount paid ahead of the amount due on a receipt's card). And "Newly thrown" turns one value the serialization refuses, anywhere in the input, into no decision for the whole email. | Yours as drafted. (1) List the entry's new choices as proposed rules, with their reasons, in the ruling that closes S3. (2) Say where the new throw can be reached from stored or host data and what S6 answers; or compare by serialization only when keys tie, so it never runs on well-formed input. Proof as triage 1 gave it: every permutation of every supplied collection gives equal proposals and equal replays, with outcomes taken from 03. | architect-recommendation |
| C4 | `fix-now` | F3, which the owner's request asks to be folded at its root. The undone-payment test is a first-match shortcut ahead of every other test (`owner.ts:423-433`): with a live and an undone payment sharing a number or an amount, only the undone one is named (c1-gC C-M01 step 0, P1, P19; c3-g3 M13). The state needs an undone payment, which nothing built writes (`withdrawn` has no writer outside tests: c1-gC C-M02; grep). The assignment asks for F3's fold all the same, and Undo is 03's own feature (03:167-169). | Yours as drafted. Negative cases as triage 1 gave them: one live match with no undone one still attaches; a number naming only an undone payment still asks about it. | architect-recommendation |
| C5 | `fix-now` | F2 and the two tests beside it. Each sets one relation from one picked failure. Reproduced: two reported failures in either order give ask or kept-as-evidence (c1-gC P8d, P8e); a failed and a cancelled payment sharing a number give the relation of whichever sorts first (P6a, P20b; c3-g3 M13, M14). The widening to the number test is the same pick by position and the same harm: a likely retry payment kept silently (03:157). | Yours as drafted. | architect-recommendation |
| C6 | `fix-now` | A31 (3) already wrote this rule for this resolver's entries; the email-payment half still takes the first match (c1-gC C-M05, P10b, P24; c3-g3 M16), and an unallocated first match hides an allocated one so the credit is ignored (P10). The outcome is already an ask (03 rule 4). One condition is not carried: the entry pools matches by number and by amount, so a credit naming one payment's number would ask about another payment that only shares its amount. The paths this rule comes from test the number first (receipts after C4; corrections, `owner.ts:623-628`). | Yours as drafted, plus: a number that names an accepted payment names it alone; amount ties apply when the number names none. Add no conflicting-number exclusion here (see T-X18). | architect-recommendation |
| C7 | `fix-now` | F4's root is one construction rule: a card lists the unit's occurrence while naming payments that sit elsewhere. A stamp keyed by `Card.occurrences` misses every unlisted occurrence, and a card can name a key absent from the host read (c1-gD D-M02, D-M03; c1f-gD Missions 1, 2; c3-g4 M19, M20). The additions since triage 1 (the `several()` cards de-duplicated and sorted; every payments list sorted) follow from C3 and from "a card lists what it names once". They do not reach T-X4's questions. The stored `Card` has no field for options, attempts or payments (`records.ts:153-158`; c4-g5), so what C7 computes survives a commit only if S6 keeps it. | Yours as drafted. Record S6's half at S3's close: stamps for every listed occurrence, host fingerprints for those in the read, and a card's attempts, payments and options kept or recoverable. | architect-recommendation |
| C8 | `fix-now` | The repeated kind is DD-47's refusal with C6's answer, as triage 1 found; both shapes are reproduced (c1-gE E-M01.3; c3-g6 M30 to M32). The repeated event index is new since triage 1. It is not evidence from a biller: an index is the event's position as the parser lists events (handoff :195), so two events with one index are the seam's own grouping error, and today one of them is dropped with no signal (c3-g6 Case B). Throwing in the engine is the caller-error path, not a new policy toward users. Giving it C6's answer would be one, because C6 names only a repeated key. | Yours, with one line changed: the check reports the two problems apart, the engine throws for both, and only the repeated key carries C6's reason. What the seam answers for a repeated index is S6's to state. | architect-recommendation |
| C9 | `fix-now` | D-011 and D-012 put the rule in the item. (a) and (b) are D-012's; the defect is reproduced (c2-g1 2.5; c2-g3 Q1, P5; c2-g4 F1), and so is the re-read that (c) repairs (c3-g5 H1c; c2-g3 Q3). (c) reaches past its purpose: Direction (2). Today, on a cycle holding no payment, $0.00 of D then $50 of D reads open at $50 (c2-g4 M13 C4b; c3-g5 H2b). Under (c) it reads settled; that is derived from the entry's text, since C9 is not built. The entry follows D-012's clause, so the clause is what reaches too far. Counterexample tested: narrowing (c) leaves that pair ending by reading order, because $50 then $0.00 still closes (probe P4b). It does. That is today's behavior and T-X15's subject, not a new false "settled". | Yours, after the coordinator amends D-012's same-date clause by a later ruling. Recommended wording: the same figure read again (equal date, equal amount) changes nothing; a statement of the stored figure's date that states an amount due where the stored figure is a $0.00 closure is treated as (b); other same-date conflicts stay as built and go to T-X15. It remains a proposed rule, listed for the owner at S3's close. | architect-recommendation |
| C10 | `fix-now` | Found at settle, not by cycle 18. It belongs on three grounds. (1) D-012: with (a) in place, a newer $0.00 statement writes "$0.00 as of D" and then closes; the closure is read ahead of the balance (`combine.ts:139-144`), so a payment "that took effect on or before it and failed after it" never adds back, which D-012 requires (derived from the two entries' text). (2) The owner's fold instruction: C9 extends "a statement's figure is the balance as of its date" to the write side, and the path it comes from holds that for both closures (A30 (1)). (3) 03:161, 03:21 and principle 7. Observed at f91b06b: receipt Oct 26, return Nov 2, then the Oct 28 $0.00 statement reads settled; the other order owes $100 (probe P1; c3-g5 H3A, H3B). No cheaper layer: reading order follows deferred downloads and key retries (03:175), which S6 cannot sort away. Counterexample tested: 03's Statement row closes on an explicit $0.00 without condition. In the statement-first order the cycle already ends open, owing the payment (pinned, `reviewCycle16.test.ts:54-59`), so the row never held against a later-dated return; and a cycle with no such return still closes (S-12 A, S-14). | Yours, with: (1) a coordinator's ruling that records it as a proposed rule against the Statement row's letter, listed for the owner at S3's close; (2) the test is "owes as of its date" (remaining above zero), not "not settled", so a flagged payment alone (`combine.ts:173`) does not stop a closure the row gives; (3) the two conditions in Direction named as negative cases with their outcomes. | architect-recommendation |
| X10 | `ticket` | Real, and outside F3, which concerns the receipt's order. Observed: a notice naming an undone payment creates a new scheduled payment with a hold; a failure naming it ties to nothing; a credit naming it is ignored (c1-gC C-M07 disagreement 1, P3 to P5). Nothing built writes an undone payment, so nothing is wrong for a user until S6's Undo exists. What each claim kind should do is a decision 03 does not state (03:169 fixes only `rejected` and the copy). | T-X10. | architect-recommendation |
| X11 | `ticket` | DD-09's displacement design, not F1: C1 changes what a move carries, not when a key is displaced. `displacedAt` is read only at `displace.ts:58` and never cleared. Observed: c1-gA A-M06 conflicts 2 to 4; c1-gD D-M05; c1f-gD Mission 4. Both shapes need a host that lists a key again: lineage is a host obligation not met today (H-03, handoff :572, :1120), and a returned key is BillTap's re-projection (DD-09 (6)). | T-X11. | architect-recommendation |
| X13 | `ticket` | The first half is the design: an event with no single owner gets one `eventIndex:owner` decision (DD-47 amended, DECISIONS:185; A13 (2)), and what the other claims become after the pick is S6's re-decision. The second half is a small defect in S3's exported surface against C4: `resolveOwner` answers the oldest cycle where `decide` records candidates (`owner.ts:117-124`; `decide.ts:563`; c1-gD cross-mission 1). It has no caller. Neither is a cycle 18 finding, and neither is touched by C3 or C8. | T-X13. | architect-recommendation |
| X14 | `ticket` | As built it is 07's letter: step 4 names what is owed (the expected amount when there is one) and step 5 what is still owed (07:377-378; NOTES section 5, item 14). The odd reading, owed $0 with $100 remaining after a reopen, comes from the closing statement's $0.00 staying as the expected amount (c2-g2 M05 probe; c2-g3 Q1; probe P1). No engine decision reads `owedCents` (grep: `combine.ts:141, :171` write it and nothing reads it). It is what a surface shows, and no surface exists. | T-X14. | architect-recommendation |
| X15 | `ticket` | None is a cycle 18 finding. One observation is the notes' intent and should be dropped: a statement's date opens its cycle's window unless a newer statement of the same cycle did, whatever the balance rests on (A27 (1)). The same-date ties need one tie rule, and D-012's is still a proposed rule awaiting the owner. A `skipped` closure has no built writer (c3-g5 M26). A second alert needs one email decided twice as new, which S6's copy detection decides (`R1.copy`). C9 (c)'s part is in C9's row. | T-X15. | architect-recommendation |
| X16 | `ticket` | Real, on the money path, in the dangerous direction: return first, then an undated $0.00 statement closes with no question; the other order reconciles (probe P3; `decide.ts:901-905, :408-411, :433-435`). It is outside C10, which reads the statement's date. It cannot be absorbed: 03 gives a statement no Ask (rule 7) yet says "When the dates can't be read, Ask" (03:160), so the outcome is a decision. Whether a statement can arrive undated at all is the parser's contract: every stored observation has a sent time (`records.ts:98`) and `statementDateOf` accepts one, but FEAT-002 is unbuilt (c2-g1 section 7). | T-X16. | architect-recommendation |
| X17 | `ticket` | S6's decision write. `Decision.rulesVersion` has no writer and `replay` compares nothing (c2-g4 M12; c1-gG G-M01, G-M02; grep). No decision is stored anywhere to replay differently: nothing at f91b06b writes a `Decision` outside tests (c2-g4 M12; c4-g4 M13). That rests on source, not on a deployment fact. This repair changes rules, which makes the gap concrete for the first stored decision, not for any existing one. | T-X17. | architect-recommendation |
| X18 | `ticket` | No cycle 18 finding, and every case ends in an Ask (`R4.credit.ask`), so no money changes without the user (c3-g3 M16, M17). Half of the drafted acceptance needs a decision first; see the ticket. | T-X18. | architect-recommendation |
| X19 | `ticket` | Found by C3's impact research; C3 changes only the order `statementAmount` reads in. (a) is two texts in conflict, not plainly a defect: 03's Statement row sets the expected amount from a label "whose meaning is due, statement balance or minimum due" (03:63), while NOTES "Expected amount" gives a bill with no card target the balance, else the amount due. (b) and (c) differ from NOTES ("kept as `minimumDue` whenever present") and decide which Ask card shows. (d) changes no outcome (c2-g1 5.1). Observed: c4-g2 M08's table. | T-X19. | architect-recommendation |
| X20 | `ticket` | Two readers with two rules: the first linked ended payment (`owner.ts:337-338`) against the last (`combine.ts:98-101`); observed on seeded records (c4-g2 B15, D3). No built writer links two email payments to one entry. The only writer of `linkedPaymentId` is a failure's pairing (`state.ts:119`; `decide.ts:318-323`), which writes the entry's failed overlay with it (`decide.ts:327-331`); after that both readers take the overlay's date and the entry no longer pairs (`combine.ts:193-195, :220`). Derived from the writers read, not enumerated by a run. The first writer that could is S6's DD-27 link. | T-X20, with no severity. | architect-recommendation |

### Tickets

**T-X10. A notice, failure or credit about a payment the user undid** (S3 resolvers; due with S6's Undo, the first writer of `withdrawn`)
- Decide first, per claim kind, what a claim naming an undone payment by number or schedule ID does. 03:169 fixes only that Undo records `rejected` and a copy inherits it.
- Acceptance: each of the three has a stated outcome pinned by a test; none records the undone payment again; a notice naming it creates no second scheduled payment and no hold (P3).
- Note: C4 covers receipts.

**T-X11. A displaced key that returns or is moved back** (displacement design: S3 `displace` with S6's `reevaluate`; host lineage H-03)
- Decide: what a returned key's stored fields mean (DD-09 (3), "counted nowhere", against a key BillTap schedules again); whether `displacedAt` clears on a return or a move back; which component rebuilds a stored picker so it offers the returned key (DD-09 (6)); which successor takes a key two occurrences claim (after C3 the pick is repeatable, not decided).
- Acceptance: a returned key; a key moved to a successor, back, and away again (its state is not left on an absent key, c1-gA E4c); a key claimed by two successors. Each has a stated outcome and a test.
- Work it with T-X2 (a).

**T-X13. Several open cycles of one bill**
- (i) S6: after the user picks a cycle, every claim of the event is decided, or recorded as waiting on the pick.
- (ii) S3 engine: `resolveOwner` answers `candidates` where `decide` does (C4, handoff :365-380). Acceptance: one test over one input for both.

**T-X14. What "owed" shows under a statement balance** (S6's `cycleViews` and the host's combined reader)
- State, from 07 steps 4 and 5, what `owedCents` is when a balance assertion governs what is still owed, and after a reopen leaves the closing statement's $0.00 as the expected amount.
- Acceptance: the meaning is recorded; the two cases (reopened after a $0.00 statement; a past due beside a statement) are pinned with figures worked from 07.
- Note: no engine decision reads it.

**T-X15. One tie rule for figures of one date; a user's closure against a statement** (S3 engine; waits on the owner's answer to D-012's tie-break at S3's close)
- (a) Same date: a past due against a stored assertion; two statements on a cycle holding no assertion or closure; a $0.00 statement after an amount due of the same date, which closes today (P4b). One rule for every place a figure is stored. Direction by principle 7: of a $0.00 and an amount due of one date, never settle without asking. `CycleState.expected` holds no date of its own (c2-g3 R6), which the rule may need.
- (b) A `skipped` closure stands against a $0.00 statement (A28 (1)). Due with S6's `skip`, its first writer.
- (c) Confirm with S6's copy detection that one email is never decided twice as new (c3-g5 H1d).
- Not in the ticket: a statement's date opening its window under a newer balance. That is A27 (1).
- Acceptance: each pinned in both reading orders.

**T-X16. An undated $0.00 statement read after a return** (S3 engine with FEAT-002's parser contract)
- Decide first: either the parser gives every statement a statement date or its sent date, so the case cannot arrive; or such a statement does not close a cycle holding a payment that ended, and asks or leaves it owing.
- Acceptance: with a payment returned, the two reading orders end the same and neither settles without a question (P3); a cycle with no ended payment closes as today.
- With it: a return dated only by its sent time, read before a dated $0.00 statement (Direction).

**T-X17. Rules version and replay across versions** (S6's decision write)
- Acceptance: each decision records a rules version that changes when the rule table or a resolver changes; a replay under another version is reported as such; the calendar version is stored as DD-05 says (the context keeps closure lists only, c2-g4 M12); `DecisionInputs.version` moves when the context's shape does.

**T-X18. What ties a credit to a payment** (S3 `resolveCredit`)
- Decide first whether a different confirmation number rules a payment out for a credit. 03 rule 4 gives the amount tie and the number tie as alternatives, and a refund commonly carries its own reference, so the receipt's exclusion does not carry over by default.
- A failed entry, and an entry that is one transfer with an email payment, are not payments a credit refunds on their own (corrections exclude a paired entry, `owner.ts:657-664`).
- Acceptance: each pinned by a test; a credit still asks wherever 03 rule 4 says so.

**T-X19. A statement's expected amount and kept minimum** (S3 engine)
- Decide (a): 03's Statement row or the notes' "Expected amount", for a bill with no card target and a statement carrying only a minimum. Until H-06 every card bill has no target (handoff :547).
- (b), (c): a qualifying minimum is kept whenever the statement states one, whether or not it sets an expected amount (NOTES).
- Acceptance: each case of c4-g2 M08's table that differs from the recorded answer is pinned with 03's or the notes' figure.

**T-X20. One reader for a user entry's failure date** (S3 engine, with S6's DD-27 link)
- Either S6's link keeps at most one ended email payment linked to an entry, or `entryEnded` and `combineFacts` take the date from one function.
- Acceptance: with two ended email payments linked to one entry, both readers give one date in both orders.
- No severity: no built writer produces the state.

### Evidence and gaps

- **Verified by reading at f91b06b:** every `path:line` above. `decide.ts`, `owner.ts` and `combine.ts` were read whole, with `displace.ts`, `state.ts` and most of `relate.ts`. `replay.ts` was not read; nothing above cites it.
- **Observed:** two scratch probes in a disposable copy (`/tmp/triage3/repo`, a `git archive` of f91b06b; `npm ci --ignore-scripts`; `npx jest` on `zzTriage3.test.ts` and `zzTriage3b.test.ts`). They print and assert nothing.
  - G1 uses seeded records and `displace`.
  - P1 to P4 run through `decide` and `applyChanges`.
  - One state in P2 is hand-edited, because C10 is not built.
- **Derived, not run:** what C9 (c) and C10 would do. Neither is built; both are read from the entries' text.
- **The packet was not read end to end.** It is about 1.6 MB.
  - Read whole: the six state files, and IMPACT c1-gA, c1-gC, c2-g2, c2-g3 and c3-g5.
  - Read in the sections cited: c2-g1 (0 to 2, 5 to 7), c2-g4 (M12, M13), c1-gE (E-M01.3), c3-g3 (M16, M17), c4-g2 (M08), p1-g1 and p1f-g1 (the lineage histories).
  - For every other report I read the headings, the cross-mission discoveries and surprises, and searched for the passages my rows cite.
- **Not read:** BillTap's product and engineering visions. The app repository is not on this machine, and D-003 keeps its prior email code out of this work. The entry point's context file was read. No row rests on the visions.
- **Opened outside `in/` and the application roots:** the workspace's `roles/claude.yaml` and the opening lines of `00_ORIENT.md`, for the model binding only. The header also shows the run's counters; no disposition was chosen by them. `DIAGNOSIS.md`, `CHANGELOG.md` and the register were not opened.
- **Deployment facts:** none recorded for this workspace (AUTHORITY.md, 2026-12-04). No row is `unreachable`, and none rests on a population outside the repositories. "No stored decision" and "no built writer" rest on source.
- **Rulings:** D-011 and D-012 were read on `main` at 6f31f12; SOURCE.md's quotations match.

### Provenance

```yaml
status: complete
consult_mode: delegated
model: claude-fable-5-2   # the reference profile names Opus at xhigh; roles/claude.yaml pins this role to Fable; 00_ORIENT.md gives the designer as Opus
tree:
  - repository: /home/claude/billtap---emailpayments-src   # worktree: src/, context/, AUTHORITY.md, items/FEAT-001-S3/scenarios/
    head: "HEAD f91b06bc17197723cd85dcfa5470a7666c38262e"
    uncommitted_paths_read: []
  - repository: /home/claude/agent-os
    head: "HEAD 7956a2931a082567eda67bb1bea927310bc1b834"
    uncommitted_paths_read: []
  - repository: /home/claude/billtap---emailpayments-main   # decisions/ on main
    head: "HEAD 6f31f120e5aff55d1ab55bb3708520597d5da553"
    uncommitted_paths_read: []
  - repository: /home/claude/billtap---emailpayments   # item/FEAT-001-S3; roles/claude.yaml and items/FEAT-001-S3/fix-C18/00_ORIENT.md read, both clean at this HEAD
    head: "HEAD 3cca4fad4a542292427b49c30c3f99a6602b143a"
    uncommitted_paths_read:   # working-tree, uncommitted: items/FEAT-001-S3/fix-C18/dispatch/50-architect-triage-3/
      - {path: in/APPROACH.md, sha256: 428b594e649cfcbb1ffe4c8d99464ce7715939f1ac68740459ad8ec9901a2c58}
      - {path: in/CHANGE.md, sha256: 63cba7ee616ac74ade0f03c25bb72d56fde912b2339cd95e884e2ad7692f345f}
      - {path: in/CHIPS.md, sha256: ec5593e50b80105e65b2f40114ba88308b2824d461841f0005ce30feb692a2fb}
      - {path: in/CONTEXT.md, sha256: ee24c0ac6c5c0bea39067ed83b6299a840bf9a1478a04d06f4d006d87a883dad}
      - {path: in/IMPACT-c1-gA.md, sha256: 148f6f63c3fca8668567d2be21e11d9598f91d076af8c2ebc67cd10b6bee727d}
      - {path: in/IMPACT-c1-gB.md, sha256: b2062995f87e099269e453bae75ab9bedac8cb41f3339797c851eec71ecf6db7}
      - {path: in/IMPACT-c1-gC.md, sha256: e415cd2af09d59cd149b12881c707eec0660c03b46b5573d35a1162431d3963b}
      - {path: in/IMPACT-c1-gD.md, sha256: eabac61f9c4f67fc01e14516cf06a47805a1efe2c5b5ea0e5d31bf7b6a01cf92}
      - {path: in/IMPACT-c1-gE.md, sha256: 9bed76ffd72ca069fcfa9da34ede0053977973615928b5df5c32a081be46d16e}
      - {path: in/IMPACT-c1-gF.md, sha256: e633f92a8493b2ba9d92c0be6db5d156b53316a0c16570a4feee8ab9b335b01e}
      - {path: in/IMPACT-c1-gG.md, sha256: d8a501c943b7a4661611844a4a955fca79502a34d1bbdee3bcab6c95f891941d}
      - {path: in/IMPACT-c1f-gA.md, sha256: 554a9c5c294a8a0fbcf4ba882478d575113d17a0540f1a73375efc960d61f844}
      - {path: in/IMPACT-c1f-gB.md, sha256: 128bbdceb709fd1f672391815f5151b3d0107596a306a774aa98e24d2c782e29}
      - {path: in/IMPACT-c1f-gC.md, sha256: eed0f5cdc7cd30fb55fa5350b979384ef245f0844f43c051c6919e47f7977b3d}
      - {path: in/IMPACT-c1f-gD.md, sha256: c682e2cd7131048b8a08c228b1f022a3fdbadf3bea1711d5758706be57ad87a1}
      - {path: in/IMPACT-c1f-gE.md, sha256: 4ba9185476520ac2c54c2aae3b7596a62b14ab5f59d8b04eb8f985e6388d9c77}
      - {path: in/IMPACT-c1f-gG.md, sha256: 164607a9ccb96bb358b1b65df1b2a28aef54f5e9556287f1a1405281e0669b44}
      - {path: in/IMPACT-c2-g1.md, sha256: d5288d0b624ef59025a005e4a0fa52646a3c617ae31aade993f5ffa264726897}
      - {path: in/IMPACT-c2-g2.md, sha256: 48f24b3f43edd57ccf46574bb30268cf12dbb3681ca2bd4292defbca32cb8662}
      - {path: in/IMPACT-c2-g3.md, sha256: 15f603922f221679cde02f9d6dd574954a79a71ffc7deb0634324eed2de9a44c}
      - {path: in/IMPACT-c2-g4.md, sha256: 00447580df05d5a70c80115a1f068e704df8d501880eda7ab8ba2aebd74779f7}
      - {path: in/IMPACT-c3-g1.md, sha256: 696e32807c294e110c782b196da1139e73542aea58a7b2597a5cbdbaaf1ace8f}
      - {path: in/IMPACT-c3-g2.md, sha256: e143579056906b69a26d38d12a849c1bfdbcdabb4d8ffa82503950f624dab714}
      - {path: in/IMPACT-c3-g3.md, sha256: 172b716c3e0af53e8e3ae7967a3538ad57096db82602bc123b769672082ef0d4}
      - {path: in/IMPACT-c3-g4.md, sha256: 21c02808515dc1da4898c9f9d3e352e6920479a2521af846fbd2f139ac7633ac}
      - {path: in/IMPACT-c3-g5.md, sha256: 0abaceb1b0eb7e168872ff59b87f460214e0f02a240c9c6ebc62134daf93d41b}
      - {path: in/IMPACT-c3-g6.md, sha256: b9a077c05c704cbb9009599d255e784e517e4f9993e60e2430e5f38a607c7cbc}
      - {path: in/IMPACT-c4-g1.md, sha256: 705d16da799fe8f2f30588d7a4fee5f0d81bb3e84a670e6110747fa380f2acb7}
      - {path: in/IMPACT-c4-g2.md, sha256: bfb2d9afd98a9eaafbc0bd0a483496ac51ada99862ea5f5d3a540c11d87dabfd}
      - {path: in/IMPACT-c4-g3.md, sha256: 05bfef40bee758960d5a717122e8b138bedde2e0afb4db31707d3b08a334552f}
      - {path: in/IMPACT-c4-g4.md, sha256: a3793d36444a6a3a2406cca23356bfe1a84e1eabf2bc5503ecc0b2a1d3f48564}
      - {path: in/IMPACT-c4-g5.md, sha256: 62916da105738e2879b28bcb3690ad5e3b2af345c6536af3b3ec03eb194d7d87}
      - {path: in/REPORT-p1-g1.md, sha256: 519c70d1f28543995c6cdf1662748e0d52220608c58a7150353989d546c615f1}
      - {path: in/REPORT-p1-g2.md, sha256: 5f81c78dfdcf8fb8b4177bf93685ba1b3936f05ff204af3526d00d1a065bed7d}
      - {path: in/REPORT-p1-g3.md, sha256: 19d226dcce0d043ea444f96114bc62ca8a8a609c56e1d25305c545b6c5702d07}
      - {path: in/REPORT-p1-g4.md, sha256: d0aba617a8694cafd9f0dd0cb5726e3b1522e45cd6ad10c251a3aba59b8381a1}
      - {path: in/REPORT-p1-g5.md, sha256: afb853cc1a6ce61d38416d88d75fe51f95184426d815d9d447b996703beaaa68}
      - {path: in/REPORT-p1-g6.md, sha256: 6b568c52c2d8a06d6ef9f27f1c1c7dea926bf63b9971a938c9cd15323a278ebe}
      - {path: in/REPORT-p1f-g1.md, sha256: 61761da78c19026d442ad0d58927afaa40e53670b89f8102f1411f72939d700c}
      - {path: in/REPORT-p1f-g2.md, sha256: 8ffac1d38ea68aa4e9724971bf10deab4a78f9840e272778c64e4af4a468f711}
      - {path: in/REPORT-p1f-g3.md, sha256: 590aa6d706140938c662112e1bf07fe90ee56eb3f3cb12d77f4c2dee94ba7fce}
      - {path: in/REPORT-p1f-g4.md, sha256: 316d0aec7335978b309a45ed30e89d84a775a858e6d3816d7e9b66aed3cd2746}
      - {path: in/REPORT-p1f-g5.md, sha256: e7578c402a7209ab570d50df7f5110835dfacba5b316ea57c8e31b3fa995e998}
      - {path: in/REPORT-p1f-g6.md, sha256: 6e2da73ae39292a87b541acf52c911e1ea1aa90f55ac05665b464491ead19390}
      - {path: in/SCOPE.md, sha256: 0f3db3bb0ca9d5818b7df8323539f5a9386efe22861e44a250c653c013b2a3a2}
      - {path: in/SOURCE.md, sha256: 2e0e88cd83e6160f37e60633228164129f74c3bb848292c606efc60946366f78}
      - {path: in/TRIAGE.md, sha256: 0a8116c9555e9d1b8ae725f72a10c3aa4a96194d0e74d132228cdb420f03dccc}
      - {path: in/VERIFICATION-1.md, sha256: ca9a58d3cc8d8382357d14e3ff98ad444145057a89957592842233de6f32a656}
      - {path: in/VERIFICATION-2.md, sha256: 3695b17681a09124cdeb336c7ae08376365d32dbb0a7ecdc7cf12dc77fdb3af6}
  - repository: /home/claude/billtap---emailpayments-design   # fixed copies, not a Git repository
    head: "none"
    uncommitted_paths_read:
      - {path: FEAT-001-design-08_HANDOFF.md, sha256: 8d879455896dc7c65c4d17e1f9339bfd7473627a3122a8552c21d2d954c168e1}
      - {path: FEAT-001-design-04_DECISIONS.md, sha256: 00d86b5124b80f10e8ece5f1efac2cd35e37dc72c214f4200e774fb6b41e98df}
      - {path: FEAT-001-S3-DESIGN-NOTES.md, sha256: 818c7d54a9f043d1ce7e57f312ca27316fd459a8e419f8de5aa8e777ae6fa4f5}
# Heads and digests were rechecked before return and had not moved.
```
